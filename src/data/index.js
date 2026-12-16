/**
 * 数据入口：对外暴露干员数据与数据集元信息。
 * operators.json 由 scripts/import-data.mjs 从 Excel 生成，不要手工修改。
 */
import operatorsJson from './generated/operators.json';
import metaJson from './generated/dataset-meta.json';

export const OPERATORS = operatorsJson;
export const DATASET_META = metaJson;

export const OPERATOR_BY_ID = new Map(OPERATORS.map((op) => [op.id, op]));

export function getOperator(id) {
  return OPERATOR_BY_ID.get(id) || null;
}

/** 全部干员（含未知出身地） */
export const ALL_OPERATORS = OPERATORS;

/** 出身地明确、纳入国家统计的干员 */
export const MAPPED_OPERATORS = OPERATORS.filter((op) => op.originMapped);

/** 出身地无法对应国家、仅保留在全体数据库中的干员 */
export const UNMAPPED_OPERATORS = OPERATORS.filter((op) => !op.originMapped);

export const DATA_VERSION = metaJson.datasetVersion || '';
export const DATA_TOTAL = OPERATORS.length;
