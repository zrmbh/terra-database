/** 数字与文本格式化工具 */

export function formatNumber(value) {
  if (value === null || value === undefined || Number.isNaN(Number(value))) return '—';
  return new Intl.NumberFormat('zh-CN').format(Number(value));
}

/** 比例格式化：0 → "0%"，否则保留一位小数 */
export function formatPercent(part, total, digits = 1) {
  if (!total) return '—';
  const ratio = (part / total) * 100;
  if (ratio === 0) return '0%';
  if (ratio > 0 && ratio < 0.1) return '<0.1%';
  return `${ratio.toFixed(digits)}%`;
}

/** 简单占位：空值统一显示为 — */
export function displayValue(value, empty = '—') {
  if (value === null || value === undefined || value === '') return empty;
  return value;
}

export function padNumber(value, length = 3) {
  return String(value).padStart(length, '0');
}

/** 中文顿号 / 分号拼接 */
export function joinList(list, separator = '、') {
  if (!Array.isArray(list) || !list.length) return '';
  return list.join(separator);
}
