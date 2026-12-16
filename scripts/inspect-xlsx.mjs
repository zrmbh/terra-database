// 数据结构检查脚本：打印 Excel 的工作表、字段、缺失值、分类值分布
// 运行： node scripts/inspect-xlsx.mjs
import XLSX from 'xlsx';
import fs from 'node:fs';
import path from 'node:path';

const srcDir = 'data/source';
const file = fs.readdirSync(srcDir).find((f) => f.toLowerCase().endsWith('.xlsx'));
const wbPath = path.join(srcDir, file);
const wb = XLSX.readFile(wbPath);
console.log('FILE:', wbPath);
console.log('SHEETS:', JSON.stringify(wb.SheetNames));

for (const name of wb.SheetNames) {
  const sheet = wb.Sheets[name];
  const rows = XLSX.utils.sheet_to_json(sheet, { header: 1, blankrows: false, defval: '' });
  console.log('\n=== SHEET:', name, 'rows:', rows.length);
  const header = rows[0];
  console.log('HEADER:', JSON.stringify(header));
  const body = rows.slice(1);
  header.forEach((h, i) => {
    const vals = body.map((r) => r[i]).filter((v) => v !== '' && v !== null && v !== undefined);
    const uniq = new Map();
    vals.forEach((v) => uniq.set(v, (uniq.get(v) || 0) + 1));
    const nonEmpty = vals.length;
    console.log(
      `\n[${i}] ${h} | 非空 ${nonEmpty}/${body.length} | 唯一值 ${uniq.size}`
    );
    const sorted = [...uniq.entries()].sort((a, b) => b[1] - a[1]);
    if (uniq.size <= 60) {
      console.log('    ', sorted.map(([v, c]) => `${v}(${c})`).join(' | '));
    } else {
      console.log('    TOP30:', sorted.slice(0, 30).map(([v, c]) => `${v}(${c})`).join(' | '));
    }
  });
}
