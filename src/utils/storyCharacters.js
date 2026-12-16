/**
 * 剧情摘要中的「关键人物」名称 → 干员档案 的映射工具
 *
 * 摘要里的人物名并不总是与干员档案名一致：
 * - 有时用本名（陈晖洁 → 陈、拉芙希妮 → 焰影苇草、恩希欧迪斯 → 银灰 等）；
 * - 有时带括号注明形态或别名（维娜（推进之王）、12F（46A））；
 * - 其余多为未实装为干员的剧情人物（特蕾西娅、曼弗雷德、爱国者 等）。
 *
 * 匹配顺序：精确匹配 → 别名 → 括号内/外拆分 → 别名。
 * 只有匹配到干员档案的名字才会生成可点击链接；匹配不到的按「剧情人物」显示。
 * 这里只做名称匹配，不改变人物在剧情中的身份与状态。
 */
import { OPERATORS } from '../data/index.js';

const NAME_TO_OPERATOR = new Map(OPERATORS.map((op) => [op.name, op]));

/** 本名 / 别名 → 干员档案名（仅收录能被明确对应到已实装干员的情况） */
export const CHARACTER_ALIASES = {
  维娜: '推进之王',
  陈晖洁: '陈',
  拉芙希妮: '焰影苇草',
  '玛嘉烈·临光': '耀骑士临光',
  玛嘉烈: '临光',
  恩希欧迪斯: '银灰',
  恩雅: '初雪',
  诺希斯: '灵知',
  费德里科: '送葬人',
  阿尔图罗: '塑心',
  佐菲娅: '鞭刃',
  M3: 'Mon3tr',
  Logos: '逻各斯',
};

function normalize(raw) {
  return String(raw || '')
    .trim()
    .replace(/（/g, '(')
    .replace(/）/g, ')')
    .replace(/\s+/g, '')
    .replace(/[。.;；]+$/g, '');
}

function lookup(key) {
  if (!key) return null;
  return NAME_TO_OPERATOR.get(key) || null;
}

/**
 * @param {string} raw 摘要原文中的人物名
 * @returns {{ name: string, operator: object|null }}
 */
export function resolveCharacter(raw) {
  const name = String(raw || '').trim();
  const key = normalize(name);
  if (!key) return { name, operator: null };

  let op = lookup(key);
  if (op) return { name, operator: op };

  if (CHARACTER_ALIASES[key]) {
    op = lookup(CHARACTER_ALIASES[key]);
    if (op) return { name, operator: op };
  }

  const bracket = key.match(/^(.+?)\(([^()]+)\)$/);
  if (bracket) {
    const outer = bracket[1];
    const inner = bracket[2];
    op = lookup(outer) || lookup(inner);
    if (op) return { name, operator: op };
    const outerAlias = CHARACTER_ALIASES[outer];
    if (outerAlias) {
      op = lookup(outerAlias);
      if (op) return { name, operator: op };
    }
    const innerAlias = CHARACTER_ALIASES[inner];
    if (innerAlias) {
      op = lookup(innerAlias);
      if (op) return { name, operator: op };
    }
  }

  return { name, operator: null };
}
