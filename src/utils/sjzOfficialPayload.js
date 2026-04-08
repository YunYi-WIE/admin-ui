/**
 * 后台「官方自营号」请求体，与 C 端发布页 {@link ZhuHaoXiTong/src/utils/publishPayload.js} 字段语义对齐。
 */

const JAVA_INT_MAX = 2147483647;

function clampNonNegativeJavaInt(n) {
  if (n === undefined || n === null || !Number.isFinite(Number(n))) return 0;
  const r = Math.round(Number(n));
  if (r < 0) return 0;
  if (r > JAVA_INT_MAX) return JAVA_INT_MAX;
  return r;
}

export const REGION_ADCODE_BY_ZONE = {
  微信区: '310000',
  QQ区: '110000',
};

/** 与发布页 parseHarvardCoinInput 一致 */
export function parseHarvardCoinInput(text) {
  if (text === undefined || text === null) return 0;
  const s = String(text).trim();
  if (!s) return 0;
  const u = s.toUpperCase().replace(/\s/g, '');
  const yi = u.match(/^([\d.]+)\s*亿/);
  if (yi) return clampNonNegativeJavaInt(parseFloat(yi[1]) * 1e8);
  const m = u.match(/^([\d.]+)\s*M$/);
  if (m) return clampNonNegativeJavaInt(parseFloat(m[1]) * 1e6);
  const wan = u.match(/^([\d.]+)\s*W$/);
  if (wan) return clampNonNegativeJavaInt(parseFloat(wan[1]) * 1e4);
  const digits = u.replace(/[^\d]/g, '');
  if (digits) {
    const n = parseInt(digits, 10);
    if (!Number.isFinite(n)) return 0;
    return n > JAVA_INT_MAX ? JAVA_INT_MAX : n;
  }
  return 0;
}

function normalizeSkinIds(raw) {
  if (!Array.isArray(raw) || !raw.length) return [];
  const seen = new Set();
  const out = [];
  for (const x of raw) {
    const n = parseInt(String(x), 10);
    if (!Number.isFinite(n) || n <= 0) continue;
    const v = n > JAVA_INT_MAX ? JAVA_INT_MAX : n;
    if (seen.has(v)) continue;
    seen.add(v);
    out.push(v);
  }
  return out;
}

/**
 * @param {Record<string, any>} form 后台弹窗表单（含 title、price、region 等）
 * @returns {Record<string, any>} POST /admin/sjz-account/official 请求体
 */
export function buildOfficialAccountPayload(form) {
  const rent = Number(form.rent);
  const deposit = Number(form.deposit ?? 0);
  const totalAmount = Math.round((rent + deposit) * 100) / 100;

  let kd = Number(form.kd);
  if (!Number.isFinite(kd) || kd < 0) kd = 0;
  kd = Math.round(kd * 10) / 10;

  const regionAdcode = REGION_ADCODE_BY_ZONE[form.region] || '310000';
  const hafuCoin = clampNonNegativeJavaInt(parseHarvardCoinInput(form.currency));

  const remarkParts = [];
  if (form.currency && String(form.currency).trim()) {
    remarkParts.push(`哈弗币参考：${String(form.currency).trim()}`);
  }
  const remark = remarkParts.length ? remarkParts.join('；') : undefined;

  const skinIds = normalizeSkinIds(form.skinIds);

  return {
    accountCode: String(form.accountCode || '').trim(),
    ratioInfo: String(form.title || '').trim(),
    regionAdcode,
    hafuCoin,
    rankLevel: clampNonNegativeJavaInt(form.rankLevel) || 1,
    level: clampNonNegativeJavaInt(form.level) || 0,
    insurance: clampNonNegativeJavaInt(form.insurance) || 1,
    staminaLevel: clampNonNegativeJavaInt(form.staminaLevel) || 4,
    carryCapacity: clampNonNegativeJavaInt(form.carryCapacity) || 4,
    awmCount: clampNonNegativeJavaInt(form.awmCount) ?? 0,
    sixHelmetCount: clampNonNegativeJavaInt(form.sixHelmetCount) ?? 0,
    sixArmorCount: clampNonNegativeJavaInt(form.sixArmorCount) ?? 0,
    kd,
    rent,
    deposit,
    totalAmount,
    leaseDays: clampNonNegativeJavaInt(form.leaseDays) || 1,
    loginMethod: clampNonNegativeJavaInt(form.loginMethod) || 1,
    warehouseScreenshot: String(form.warehouseScreenshot || '').trim(),
    banRecordScreenshot: String(form.banRecordScreenshot || '').trim(),
    otherScreenshot: String(form.otherScreenshot || '').trim() || undefined,
    remark,
    skinIds: skinIds.length ? skinIds : undefined,
  };
}
