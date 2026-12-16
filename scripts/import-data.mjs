/**
 * 数据导入脚本
 * 读取 data/source/*.xlsx → 生成 src/data/generated/operators.json 与 dataset-meta.json
 *
 * 运行：npm run data（或 npm run build 时自动执行）
 * 更新数据流程：用新的 Excel 覆盖 data/source 中的文件 → 运行 npm run data → 重新构建。
 *
 * 清洗规则：
 * - 一名干员一条记录，异格按 Excel 实际记录独立成行，不合并。
 * - 缺失值保持为空，不做任何推测补全。
 * - 多值字段按中文分号「；」拆分为数组。
 * - 六项评级保留原始字符串（含「■■」「-」「——」与复合评级），不转换、不归并。
 * - 出身地只做「同一地区不同写法」的别名归一，不跨地区合并，不推测。
 */
import XLSX from 'xlsx';
import fs from 'node:fs';
import path from 'node:path';
import { EXAM_FIELDS } from '../src/data/mappings/ratings.js';
import {
  COUNTRIES,
  UNMAPPED_CATEGORY_LABELS,
  resolveOrigin,
} from '../src/data/mappings/countries.js';

const SOURCE_DIR = 'data/source';
const OUT_DIR = 'src/data/generated';

const COLUMNS = {
  name: '干员代号',
  rarity: '星级',
  profession: '职业',
  gender: '性别',
  artist: '画师',
  releaseDate: '实装日期',
  origin: '出身地',
  race: '种族',
  faction: '所属势力',
  otherFactions: '其他所属势力',
  storyRegions: '剧情关联地区',
};

function fail(message) {
  console.error(`\n[import-data] 错误：${message}`);
  process.exit(1);
}

function trim(value) {
  if (value === null || value === undefined) return '';
  return String(value).trim();
}

/** 中文分号分隔的多值字段 → 数组（去空、去重、保持原顺序） */
function splitMulti(value) {
  return [
    ...new Set(
      trim(value)
        .split(/[；;]/)
        .map((s) => s.trim())
        .filter(Boolean)
    ),
  ];
}

/** 统一日期为 YYYY-MM-DD 字符串，无法识别时保留原始文本 */
function normalizeDate(value) {
  if (value === null || value === undefined || value === '') return '';
  if (value instanceof Date) {
    const y = value.getFullYear();
    const m = String(value.getMonth() + 1).padStart(2, '0');
    const d = String(value.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }
  const text = trim(value);
  if (/^\d{4}-\d{2}-\d{2}$/.test(text)) return text;
  if (/^\d{4}\/\d{1,2}\/\d{1,2}$/.test(text)) {
    const [y, m, d] = text.split('/');
    return `${y}-${m.padStart(2, '0')}-${d.padStart(2, '0')}`;
  }
  return text;
}

function main() {
  if (!fs.existsSync(SOURCE_DIR)) fail(`找不到数据目录 ${SOURCE_DIR}`);
  const files = fs.readdirSync(SOURCE_DIR).filter((f) => f.toLowerCase().endsWith('.xlsx'));
  if (!files.length) fail(`${SOURCE_DIR} 中没有 .xlsx 文件`);
  if (files.length > 1) {
    console.warn(`[import-data] 警告：${SOURCE_DIR} 中有多个 xlsx，使用第一个：${files[0]}`);
  }

  const sourceFile = files[0];
  const workbook = XLSX.readFile(path.join(SOURCE_DIR, sourceFile));
  const sheetName = workbook.SheetNames.includes('干员数据') ? '干员数据' : workbook.SheetNames[0];
  const rows = XLSX.utils.sheet_to_json(workbook.Sheets[sheetName], { defval: '' });

  if (!rows.length) fail(`工作表「${sheetName}」没有任何数据行`);

  const missingColumns = Object.values(COLUMNS).filter((c) => !(c in rows[0]));
  if (missingColumns.length) fail(`缺少字段：${missingColumns.join('、')}`);

  const operators = rows.map((row, index) => {
    const name = trim(row[COLUMNS.name]);
    const originRaw = trim(row[COLUMNS.origin]);
    const origin = resolveOrigin(originRaw);
    const ratings = {};
    for (const field of EXAM_FIELDS) ratings[field.key] = trim(row[field.sheet]);

    return {
      id: `op-${String(index + 1).padStart(3, '0')}`,
      index: index + 1,
      name,
      rarity: Number(trim(row[COLUMNS.rarity])) || null,
      profession: trim(row[COLUMNS.profession]),
      gender: trim(row[COLUMNS.gender]),
      artist: trim(row[COLUMNS.artist]),
      releaseDate: normalizeDate(row[COLUMNS.releaseDate]),
      origin: originRaw,
      originCountryId: origin.countryId,
      originMapped: origin.mapped,
      originCategory: origin.category,
      race: trim(row[COLUMNS.race]),
      faction: trim(row[COLUMNS.faction]),
      otherFactions: splitMulti(row[COLUMNS.otherFactions]),
      storyRegions: splitMulti(row[COLUMNS.storyRegions]),
      ratings,
      ratedCount: Object.values(ratings).filter(Boolean).length,
    };
  });

  // —— 基本校验 ——
  const noName = operators.filter((op) => !op.name);
  if (noName.length) fail(`有 ${noName.length} 条记录缺少干员代号`);
  const dupNames = new Set();
  const seen = new Set();
  for (const op of operators) {
    if (seen.has(op.name)) dupNames.add(op.name);
    seen.add(op.name);
  }
  if (dupNames.size) console.warn(`[import-data] 警告：代号重复 ${[...dupNames].join('、')}`);

  // —— 出身地解析汇总 ——
  const originCounts = new Map();
  for (const op of operators) originCounts.set(op.origin, (originCounts.get(op.origin) || 0) + 1);

  const countryCounts = new Map();
  const unmapped = new Map(); // category -> { count, values: Map }
  let unmappedTotal = 0;
  for (const op of operators) {
    if (op.originCountryId) {
      countryCounts.set(op.originCountryId, (countryCounts.get(op.originCountryId) || 0) + 1);
    } else {
      unmappedTotal += 1;
      const note = resolveOrigin(op.origin);
      const bucket = unmapped.get(note.category) || { count: 0, values: new Map() };
      bucket.count += 1;
      bucket.values.set(op.origin || '（空白）', (bucket.values.get(op.origin || '（空白）') || 0) + 1);
      unmapped.set(note.category, bucket);
    }
  }

  const mappedTotal = operators.length - unmappedTotal;
  const mappedCountryIds = [...countryCounts.keys()];
  const configuredIds = new Set(COUNTRIES.map((c) => c.id));
  const unknownCountryIds = mappedCountryIds.filter((id) => !configuredIds.has(id));
  if (unknownCountryIds.length) fail(`映射到了未配置的国家 id：${unknownCountryIds.join(', ')}`);

  const countsByCountry = Object.fromEntries(COUNTRIES.map((c) => [c.id, countryCounts.get(c.id) || 0]));

  const dateMatch = sourceFile.match(/(\d{4}-\d{2}-\d{2})/);
  const meta = {
    datasetVersion: dateMatch ? dateMatch[1] : sourceFile.replace(/\.xlsx$/i, ''),
    generatedAt: new Date().toISOString(),
    sourceFile,
    sourceSheet: sheetName,
    totalRecords: operators.length,
    mappedToCountry: mappedTotal,
    unmappedFromCountry: unmappedTotal,
    countryCounts: countsByCountry,
    unmappedBreakdown: Object.fromEntries(
      [...unmapped.entries()].map(([category, bucket]) => [
        category,
        {
          label: UNMAPPED_CATEGORY_LABELS[category] || category,
          count: bucket.count,
          values: Object.fromEntries([...bucket.values.entries()].sort((a, b) => b[1] - a[1])),
        },
      ])
    ),
    originValues: Object.fromEntries([...originCounts.entries()].sort((a, b) => b[1] - a[1])),
  };

  fs.mkdirSync(OUT_DIR, { recursive: true });
  fs.writeFileSync(path.join(OUT_DIR, 'operators.json'), JSON.stringify(operators, null, 1), 'utf8');
  fs.writeFileSync(path.join(OUT_DIR, 'dataset-meta.json'), JSON.stringify(meta, null, 2), 'utf8');

  // —— 控制台摘要 ——
  console.log('\n============================================');
  console.log(`数据源：${sourceFile} / 工作表：${sheetName}`);
  console.log(`记录总数：${operators.length}`);
  console.log(`纳入国家/地区统计：${mappedTotal}｜未纳入：${unmappedTotal}`);
  console.log('--- 国家/地区干员数 ---');
  for (const c of COUNTRIES) {
    console.log(`  ${c.name.padEnd(6, '　')} ${String(countsByCountry[c.id]).padStart(3)}`);
  }
  console.log('--- 未纳入国家统计的原因分布 ---');
  for (const [category, bucket] of unmapped) {
    console.log(`  ${UNMAPPED_CATEGORY_LABELS[category] || category}：${bucket.count}`);
    for (const [value, count] of [...bucket.values.entries()].sort((a, b) => b[1] - a[1])) {
      console.log(`      ${value} × ${count}`);
    }
  }
  console.log('--- 六项考核评级取值 ---');
  for (const field of EXAM_FIELDS) {
    const values = new Map();
    for (const op of operators) {
      const v = op.ratings[field.key] || '（缺失）';
      values.set(v, (values.get(v) || 0) + 1);
    }
    console.log(
      `  ${field.sheet}：` +
        [...values.entries()]
          .sort((a, b) => b[1] - a[1])
          .map(([v, c]) => `${v}(${c})`)
          .join(' ')
    );
  }
  console.log(`\n输出：${OUT_DIR}/operators.json、${OUT_DIR}/dataset-meta.json`);
  console.log('============================================\n');
}

main();
