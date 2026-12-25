'use strict';

// Japanese Era (Wareki) & School Education Act (Apr 2 - Apr 1) timeline utilities.
const ERAS = [
  { name: '令和', en: 'Reiwa', short: 'R', startYear: 2019, startMonth: 5, startDay: 1 },
  { name: '平成', en: 'Heisei', short: 'H', startYear: 1989, startMonth: 1, startDay: 8 },
  { name: '昭和', en: 'Showa', short: 'S', startYear: 1926, startMonth: 12, startDay: 25 },
  { name: '大正', en: 'Taisho', short: 'T', startYear: 1912, startMonth: 7, startDay: 30 },
  { name: '明治', en: 'Meiji', short: 'M', startYear: 1868, startMonth: 1, startDay: 25 }
];

function dateTupleCompare(y, m, d, sy, sm, sd) {
  if (y !== sy) return y - sy;
  if (m !== sm) return m - sm;
  return d - sd;
}

function toWareki(year, month = 4, day = 15) {
  const y = Number(year);
  const m = Number(month) || 4;
  const d = Number(day) || 15;
  if (!Number.isInteger(y) || y < 1868 || y > 2199) return null;
  for (const era of ERAS) {
    if (dateTupleCompare(y, m, d, era.startYear, era.startMonth, era.startDay) >= 0) {
      const eraYear = y - era.startYear + 1;
      const gannen = eraYear === 1 ? '元' : String(eraYear);
      return {
        era: era.name,
        eraEn: era.en,
        short: era.short,
        eraYear,
        label: era.name + gannen,
        labelEn: era.en + ' ' + eraYear
      };
    }
  }
  return null;
}

function formatResumeYear(yearVal, monthVal, eraMode) {
  const raw = String(yearVal ?? '').trim();
  if (!raw) return '';
  if (!/^\d{4}$/.test(raw)) return raw;
  const y = Number(raw);
  if (eraMode === 'seireki') return String(y);
  const m = Number(monthVal) || 4;
  // Use day 1 for Jan 1989 (Showa 64 / Heisei 1) when only year+month are given, and day 15 otherwise.
  const d = (y === 1989 && m === 1) ? 8 : 15;
  const w = toWareki(y, m, d);
  return w ? w.label : String(y);
}

function parseIsoDate(str) {
  if (typeof str !== 'string') return null;
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(str.trim());
  if (!m) return null;
  const y = Number(m[1]), mo = Number(m[2]), d = Number(m[3]);
  const dt = new Date(Date.UTC(y, mo - 1, d));
  if (dt.getUTCFullYear() !== y || dt.getUTCMonth() + 1 !== mo || dt.getUTCDate() !== d) return null;
  return { y, m: mo, d };
}

function calcAge(birthDateStr, refDateStr) {
  const b = parseIsoDate(birthDateStr);
  if (!b) return null;
  const r = parseIsoDate(refDateStr) || (() => {
    const now = new Date();
    return { y: now.getFullYear(), m: now.getMonth() + 1, d: now.getDate() };
  })();
  let age = r.y - b.y;
  if (r.m < b.m || (r.m === b.m && r.d < b.d)) age -= 1;
  return age >= 0 && age <= 130 ? age : null;
}

function formatBirthWareki(birthDateStr, eraMode, lang) {
  const b = parseIsoDate(birthDateStr);
  if (!b) return '';
  const w = toWareki(b.y, b.m, b.d);
  if (lang === 'en') {
    if (eraMode === 'wareki' && w) {
      return `${b.y}-${String(b.m).padStart(2, '0')}-${String(b.d).padStart(2, '0')} (${w.eraEn} ${w.eraYear})`;
    }
    return `${b.y}-${String(b.m).padStart(2, '0')}-${String(b.d).padStart(2, '0')}`;
  }
  if (eraMode === 'wareki' && w) {
    return `${w.label}年（${b.y}年）${b.m}月${b.d}日生`;
  }
  return `${b.y}年${b.m}月${b.d}日生`;
}

function formatHeaderDate(dateStr, eraMode, lang) {
  const d = parseIsoDate(dateStr);
  if (!d) return '';
  const w = toWareki(d.y, d.m, d.d);
  if (lang === 'en') {
    const base = `${d.y}-${String(d.m).padStart(2, '0')}-${String(d.d).padStart(2, '0')}`;
    return eraMode === 'wareki' && w ? `${w.eraEn} ${w.eraYear} (${base})` : base;
  }
  if (eraMode === 'wareki' && w) {
    return `${w.label}年 ${d.m}月 ${d.d}日 現在`;
  }
  return `${d.y}年 ${d.m}月 ${d.d}日 現在`;
}

function calcEducationTimeline(options = {}) {
  const b = parseIsoDate(options.birthDate);
  if (!b || b.y < 1920 || b.y > 2025) return null;
  const ronin = Math.max(0, Math.min(5, Number(options.roninYears) || 0));
  const level = options.level || 'university';
  const includeElementary = Boolean(options.includeElementary);

  // School Education Act: Apr 2 (Y) through Apr 1 (Y+1) belong to cohort Y.
  const isHayaumare = b.m < 4 || (b.m === 4 && b.d === 1);
  const cohortYear = isHayaumare ? b.y - 1 : b.y;

  const items = [];
  const push = (year, month, ja, en) => {
    const w = toWareki(year, month, month === 4 ? 1 : 25);
    items.push({
      year: String(year),
      month: String(month),
      wareki: w ? w.label : String(year),
      textJa: ja,
      textEn: en
    });
  };

  if (includeElementary) {
    push(cohortYear + 7, 4, '〇〇市立〇〇小学校 入学', 'Entered Elementary School');
    push(cohortYear + 13, 3, '〇〇市立〇〇小学校 卒業', 'Graduated from Elementary School');
    push(cohortYear + 13, 4, '〇〇市立〇〇中学校 入学', 'Entered Junior High School');
  }
  push(cohortYear + 16, 3, '〇〇市立〇〇中学校 卒業', 'Graduated from Junior High School');
  push(cohortYear + 16, 4, '〇〇県立〇〇高等学校 入学', 'Entered High School');
  push(cohortYear + 19, 3, '〇〇県立〇〇高等学校 卒業', 'Graduated from High School');

  const postEntry = cohortYear + 19 + ronin;
  if (level === 'vocational') {
    push(postEntry, 4, '〇〇専門学校 〇〇学科 入学', 'Entered Vocational College');
    push(postEntry + 2, 3, '〇〇専門学校 〇〇学科 卒業', 'Graduated from Vocational College');
  } else if (level === 'junior_college') {
    push(postEntry, 4, '〇〇短期大学 〇〇科 入学', 'Entered Junior College');
    push(postEntry + 2, 3, '〇〇短期大学 〇〇科 卒業', 'Graduated from Junior College');
  } else if (level === 'university' || level === 'masters') {
    push(postEntry, 4, '〇〇大学 〇〇学部 〇〇学科 入学', 'Entered University');
    push(postEntry + 4, 3, '〇〇大学 〇〇学部 〇〇学科 卒業', 'Graduated from University');
    if (level === 'masters') {
      push(postEntry + 4, 4, '〇〇大学大学院 〇〇研究科 修士課程 入学', 'Entered Graduate School (Master\'s)');
      push(postEntry + 6, 3, '〇〇大学大学院 〇〇研究科 修士課程 修了', 'Completed Graduate School (Master\'s)');
    }
  }

  return { cohortYear, isHayaumare, items };
}

if (typeof module !== 'undefined') {
  module.exports = {
    toWareki,
    formatResumeYear,
    parseIsoDate,
    calcAge,
    formatBirthWareki,
    formatHeaderDate,
    calcEducationTimeline
  };
}
