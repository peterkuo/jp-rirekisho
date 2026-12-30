'use strict';

const el = id => document.getElementById(id);
const STORAGE_KEY = 'jp-rirekisho.state';
const LANG_KEY = 'jp-rirekisho.language';

// Global error fallback so unexpected runtime faults never trap the user on a dead screen.
function showFatalBanner(message) {
  const banner = el('errorBanner');
  const txt = el('errorText');
  if (banner && txt) {
    txt.textContent = message || 'Unexpected error. You can reset and reload.';
    banner.hidden = false;
  }
}
window.addEventListener('error', event => showFatalBanner(event.message));
window.addEventListener('unhandledrejection', event => showFatalBanner(String(event.reason?.message || event.reason || 'Error')));
if (el('errorReset')) {
  el('errorReset').onclick = () => {
    try { localStorage.removeItem(STORAGE_KEY); } catch {}
    history.go(0);
  };
}

const language = el('language');
const dialog = document.querySelector('dialog');
let choice = matchLanguage(new URLSearchParams(location.search).get('lang')) || (location.pathname.endsWith('/ja.html') ? 'ja' : '');
try { choice ||= matchLanguage(localStorage.getItem(LANG_KEY)); } catch {}
el('version').textContent = RELEASE;
language.add(new Option('', 'auto'));
for (const [code, text] of Object.entries(messages)) language.add(new Option(text.name, code));

function currentLang() {
  return choice || detectLanguage(navigator.languages, navigator.language);
}

function todayIso() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function defaultState() {
  return {
    schemaVersion: 1,
    paper: 'A4',
    era: 'wareki',
    resumeDate: todayIso(),
    furigana: '',
    fullName: '',
    birthDate: '',
    gender: '',
    photoData: '',
    photoCrop: 'center',
    postalCode: '',
    addressFurigana: '',
    address: '',
    phone: '',
    email: '',
    sameContact: true,
    contactPostal: '',
    contactFurigana: '',
    contactAddress: '',
    contactPhone: '',
    contactEmail: '',
    eduLevel: 'university',
    roninYears: 0,
    includeElementary: false,
    education: [],
    work: [],
    licenses: [],
    motivation: '',
    wishes: '',
    showExtraBoxes: false,
    commuteTime: '',
    dependents: '',
    spouse: '',
    spouseDependent: ''
  };
}

function sanitizeRows(rows) {
  if (!Array.isArray(rows)) return [];
  return rows.slice(0, 40).map(r => ({
    year: String(r?.year ?? '').slice(0, 12),
    month: String(r?.month ?? '').slice(0, 4),
    text: String(r?.text ?? '').slice(0, 180)
  }));
}

function loadState() {
  const base = defaultState();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return base;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return base;
    for (const key of Object.keys(base)) {
      if (key === 'schemaVersion') continue;
      if (key === 'education' || key === 'work' || key === 'licenses') {
        base[key] = sanitizeRows(parsed[key]);
      } else if (typeof base[key] === 'boolean') {
        if (typeof parsed[key] === 'boolean') base[key] = parsed[key];
      } else if (typeof base[key] === 'number') {
        const n = Number(parsed[key]);
        if (Number.isFinite(n)) base[key] = n;
      } else if (typeof parsed[key] === 'string') {
        if (key === 'photoData') {
          base[key] = /^data:image\/(?:jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(parsed[key]) ? parsed[key] : '';
        } else {
          base[key] = parsed[key].slice(0, 3000);
        }
      }
    }
    if (base.paper !== 'B5') base.paper = 'A4';
    if (base.era !== 'seireki') base.era = 'wareki';
    if (base.photoCrop !== 'top') base.photoCrop = 'center';
  } catch {}
  return base;
}

let state = loadState();
let sessionEdited = false;
let undoSnapshot = null;
let toastTimer = null;
let rawPhotoImage = null;
let clearConfirmTimer = null;
let clearConfirming = false;

function hasPendingEdits() {
  return sessionEdited;
}

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {}
}

function hideToast() {
  const toast = el('toast');
  clearTimeout(toastTimer);
  if (typeof toast.hidePopover === 'function') {
    try { toast.hidePopover(); } catch {}
  }
  toast.hidden = true;
}

function showToast(msg, withUndo = false) {
  const toast = el('toast');
  const txt = el('toastMsg');
  const undoBtn = el('toastUndo');
  clearTimeout(toastTimer);
  txt.textContent = msg;
  undoBtn.hidden = !withUndo;
  toast.hidden = false;
  if (typeof toast.showPopover === 'function') {
    try { toast.showPopover(); } catch {}
  }
  toastTimer = setTimeout(() => {
    hideToast();
    undoSnapshot = null;
  }, withUndo ? 5500 : 2500);
}

el('toastUndo').onclick = () => {
  if (!undoSnapshot) return;
  state = undoSnapshot;
  undoSnapshot = null;
  hideToast();
  saveState();
  syncInputsFromState();
  renderAll();
};

function resetClearConfirm() {
  clearTimeout(clearConfirmTimer);
  clearConfirming = false;
  const btn = el('clearAll');
  if (btn) {
    const t = messages[currentLang()] || messages.en;
    btn.classList.remove('confirming');
    btn.textContent = t.clear;
  }
}

function translate() {
  const code = currentLang();
  const t = messages[code] || messages.en;
  document.documentElement.lang = code;
  document.documentElement.dir = 'ltr';
  document.title = t.pageTitle;
  document.querySelector('meta[name="description"]').content = t.summary;
  language.options[0].textContent = t.auto;
  language.value = choice || 'auto';
  for (const id of ['language', 'help', 'close']) el(id).setAttribute('aria-label', t[id]);
  for (const node of document.querySelectorAll('[data-text]')) {
    const k = node.dataset.text;
    if (t[k] !== undefined) node.textContent = t[k];
  }
  for (const node of document.querySelectorAll('[data-html]')) {
    const k = node.dataset.html;
    if (t[k] !== undefined) node.innerHTML = t[k];
  }
  const fb = el('feedback');
  if (fb) {
    const ver = typeof RELEASE === 'string' ? RELEASE : '';
    const params = new URLSearchParams({ app: 'jp-rirekisho', v: ver, lang: code });
    fb.setAttribute('href', 'https://peterkuo.github.io/webApps/feedback/?' + params.toString());
  }
  resetClearConfirm();
  updateMobileBottomLabel();
  renderAll();
}

language.onchange = () => {
  choice = matchLanguage(language.value);
  try {
    if (choice) localStorage.setItem(LANG_KEY, choice);
    else localStorage.removeItem(LANG_KEY);
  } catch {}
  if (location.protocol !== 'file:') {
    const url = new URL(location.href);
    url.searchParams.delete('lang');
    history.replaceState(null, '', url);
  }
  translate();
};

window.addEventListener('languagechange', () => { if (!choice) translate(); });
el('help').onclick = () => dialog.showModal();

// Mobile tab switching & bottom thumb bar
function updateMobileBottomLabel() {
  const btn = el('mobileToggleView');
  if (!btn) return;
  const t = messages[currentLang()] || messages.en;
  const isEdit = el('workspace').dataset.view !== 'preview';
  btn.textContent = isEdit ? t.tabPreview : t.mobileBackToEdit;
}

function setMobileView(view, scrollTop = false) {
  el('workspace').dataset.view = view;
  const isEdit = view === 'edit';
  el('tabEdit').classList.toggle('active', isEdit);
  el('tabEdit').setAttribute('aria-selected', String(isEdit));
  el('tabPreview').classList.toggle('active', !isEdit);
  el('tabPreview').setAttribute('aria-selected', String(!isEdit));
  updateMobileBottomLabel();
  if (scrollTop) window.scrollTo({ top: 0, behavior: 'smooth' });
  if (!isEdit) requestAnimationFrame(checkSheetOverflow);
}
el('tabEdit').onclick = () => setMobileView('edit');
el('tabPreview').onclick = () => setMobileView('preview');
el('mobileToggleView').onclick = () => {
  const next = el('workspace').dataset.view === 'preview' ? 'edit' : 'preview';
  setMobileView(next, true);
};
el('mobilePrintBtn').onclick = () => window.print();

// Paper size & Era toggles
function updateToggles() {
  const isA4 = state.paper === 'A4';
  el('paperA4').classList.toggle('active', isA4);
  el('paperA4').setAttribute('aria-pressed', String(isA4));
  el('paperB5').classList.toggle('active', !isA4);
  el('paperB5').setAttribute('aria-pressed', String(!isA4));
  el('sheetWrap').dataset.paper = state.paper;
  el('printPageStyle').textContent = state.paper === 'B5'
    ? '@page { size: B5 portrait; margin: 9mm; }'
    : '@page { size: A4 portrait; margin: 10mm; }';

  const isWareki = state.era === 'wareki';
  el('eraWareki').classList.toggle('active', isWareki);
  el('eraWareki').setAttribute('aria-pressed', String(isWareki));
  el('eraSeireki').classList.toggle('active', !isWareki);
  el('eraSeireki').setAttribute('aria-pressed', String(!isWareki));
}

el('paperA4').onclick = () => { state.paper = 'A4'; sessionEdited = true; saveState(); renderAll(); };
el('paperB5').onclick = () => { state.paper = 'B5'; sessionEdited = true; saveState(); renderAll(); };
el('eraWareki').onclick = () => { state.era = 'wareki'; sessionEdited = true; saveState(); renderAll(); };
el('eraSeireki').onclick = () => { state.era = 'seireki'; sessionEdited = true; saveState(); renderAll(); };

// Direct field bindings
const SIMPLE_FIELDS = [
  'resumeDate', 'gender', 'furigana', 'fullName', 'birthDate', 'photoCrop',
  'postalCode', 'addressFurigana', 'address', 'phone', 'email',
  'contactPostal', 'contactFurigana', 'contactAddress', 'contactPhone', 'contactEmail',
  'eduLevel', 'roninYears', 'motivation', 'wishes',
  'commuteTime', 'dependents', 'spouse', 'spouseDependent'
];

function updateRoninDisabled() {
  const roninEl = el('roninYears');
  if (!roninEl) return;
  const isHigh = state.eduLevel === 'highschool';
  roninEl.disabled = isHigh;
}

function syncInputsFromState() {
  for (const id of SIMPLE_FIELDS) {
    const node = el(id);
    if (!node) continue;
    node.value = String(state[id] ?? '');
  }
  el('sameContact').checked = Boolean(state.sameContact);
  el('contactFields').hidden = Boolean(state.sameContact);
  el('includeElementary').checked = Boolean(state.includeElementary);
  el('showExtraBoxes').checked = Boolean(state.showExtraBoxes);
  el('extraFields').hidden = !state.showExtraBoxes;
  updateRoninDisabled();
  updatePhotoEditor();
}

for (const id of SIMPLE_FIELDS) {
  const node = el(id);
  if (!node) continue;
  const handler = () => {
    state[id] = id === 'roninYears' ? Number(node.value) || 0 : node.value;
    sessionEdited = true;
    if (id === 'eduLevel') updateRoninDisabled();
    if (id === 'photoCrop') {
      if (rawPhotoImage) {
        cropAndSavePhoto(rawPhotoImage);
        return;
      }
      if (state.photoData) {
        const t = messages[currentLang()] || messages.en;
        showToast(t.photoReuploadHint, false);
      }
    }
    saveState();
    renderAll();
  };
  node.addEventListener('input', handler);
  node.addEventListener('change', handler);
}

for (const id of ['postalCode', 'contactPostal']) {
  const node = el(id);
  if (!node) continue;
  node.addEventListener('blur', () => {
    const digits = node.value.replace(/\D/g, '');
    if (digits.length === 7 && !node.value.includes('-')) {
      const formatted = digits.slice(0, 3) + '-' + digits.slice(3);
      node.value = formatted;
      state[id] = formatted;
      saveState();
      renderPreview();
    }
  });
}

el('sameContact').onchange = () => {
  state.sameContact = el('sameContact').checked;
  el('contactFields').hidden = state.sameContact;
  sessionEdited = true;
  saveState();
  renderAll();
};

el('includeElementary').onchange = () => {
  state.includeElementary = el('includeElementary').checked;
  sessionEdited = true;
  saveState();
  renderCalcInfo();
};

el('showExtraBoxes').onchange = () => {
  state.showExtraBoxes = el('showExtraBoxes').checked;
  el('extraFields').hidden = !state.showExtraBoxes;
  sessionEdited = true;
  saveState();
  renderAll();
};

el('btnToday').onclick = () => {
  state.resumeDate = todayIso();
  el('resumeDate').value = state.resumeDate;
  sessionEdited = true;
  saveState();
  renderAll();
};

// Local 3:4 photo cropping in browser canvas (zero upload)
function updatePhotoEditor() {
  const img = el('editorPhotoImg');
  const ph = el('editorPhotoPlaceholder');
  const rm = el('removePhoto');
  if (state.photoData) {
    img.setAttribute('src', state.photoData);
    img.style.objectPosition = state.photoCrop === 'top' ? '50% 15%' : '50% 50%';
    img.hidden = false;
    ph.hidden = true;
    rm.hidden = false;
  } else {
    img.removeAttribute('src');
    img.hidden = true;
    ph.hidden = false;
    rm.hidden = true;
  }
}

function cropAndSavePhoto(img) {
  const targetW = 360, targetH = 480;
  const canvas = document.createElement('canvas');
  canvas.width = targetW;
  canvas.height = targetH;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, targetW, targetH);
  const srcRatio = img.width / img.height;
  const dstRatio = targetW / targetH;
  let sx = 0, sy = 0, sw = img.width, sh = img.height;
  if (srcRatio > dstRatio) {
    sw = img.height * dstRatio;
    sx = (img.width - sw) / 2;
  } else {
    sh = img.width / dstRatio;
    sy = state.photoCrop === 'top' ? (img.height - sh) * 0.12 : (img.height - sh) / 2;
  }
  ctx.drawImage(img, sx, sy, sw, sh, 0, 0, targetW, targetH);
  state.photoData = canvas.toDataURL('image/jpeg', 0.85);
  sessionEdited = true;
  saveState();
  updatePhotoEditor();
  renderPreview();
}

el('photoInput').onchange = event => {
  const file = event.target.files?.[0];
  event.target.value = '';
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    const img = new Image();
    img.onload = () => {
      rawPhotoImage = img;
      cropAndSavePhoto(img);
    };
    img.setAttribute('src', String(reader.result || ''));
  };
  reader.readAsDataURL(file);
};

el('removePhoto').onclick = () => {
  rawPhotoImage = null;
  state.photoData = '';
  sessionEdited = true;
  saveState();
  updatePhotoEditor();
  renderPreview();
};

// Dynamic row lists (Education, Work, Licenses)
function renderRowEditors() {
  const t = messages[currentLang()] || messages.en;
  renderList('eduRows', 'education', t);
  renderList('workRows', 'work', t);
  renderList('licenseRows', 'licenses', t);
}

function renderList(containerId, key, t) {
  const host = el(containerId);
  const rows = state[key];
  host.replaceChildren();
  rows.forEach((item, index) => {
    const wrap = document.createElement('div');
    wrap.className = 'entry-item';

    const yInput = document.createElement('input');
    yInput.type = 'text';
    yInput.value = item.year;
    yInput.placeholder = t.colYear;
    yInput.setAttribute('aria-label', t.colYear);
    yInput.oninput = () => {
      item.year = yInput.value;
      eraHint.textContent = formatRowHint(item.year, item.month);
      sessionEdited = true;
      saveState();
      renderPreview();
    };

    const mInput = document.createElement('input');
    mInput.type = 'text';
    mInput.value = item.month;
    mInput.placeholder = t.colMonth;
    mInput.setAttribute('aria-label', t.colMonth);
    mInput.oninput = () => {
      item.month = mInput.value;
      eraHint.textContent = formatRowHint(item.year, item.month);
      sessionEdited = true;
      saveState();
      renderPreview();
    };

    const placeholderHint = document.createElement('span');
    placeholderHint.className = 'entry-placeholder-hint';
    placeholderHint.textContent = t.placeholderHint;

    const syncPlaceholderState = () => {
      const hasPh = String(item.text || '').includes('〇〇');
      wrap.classList.toggle('has-placeholder', hasPh);
      placeholderHint.hidden = !hasPh;
    };
    syncPlaceholderState();

    const dInput = document.createElement('input');
    dInput.type = 'text';
    dInput.value = item.text;
    dInput.placeholder = t.colDetail;
    dInput.setAttribute('aria-label', t.colDetail);
    dInput.oninput = () => {
      item.text = dInput.value;
      syncPlaceholderState();
      sessionEdited = true;
      saveState();
      renderPreview();
    };

    const ctrls = document.createElement('div');
    ctrls.className = 'entry-controls';

    const up = document.createElement('button');
    up.type = 'button';
    up.className = 'btn-mini';
    up.textContent = '↑';
    up.setAttribute('aria-label', t.btnMoveUp);
    up.disabled = index === 0;
    up.onclick = () => {
      if (index === 0) return;
      [rows[index - 1], rows[index]] = [rows[index], rows[index - 1]];
      sessionEdited = true;
      saveState();
      renderAll();
    };

    const down = document.createElement('button');
    down.type = 'button';
    down.className = 'btn-mini';
    down.textContent = '↓';
    down.setAttribute('aria-label', t.btnMoveDown);
    down.disabled = index === rows.length - 1;
    down.onclick = () => {
      if (index === rows.length - 1) return;
      [rows[index + 1], rows[index]] = [rows[index], rows[index + 1]];
      sessionEdited = true;
      saveState();
      renderAll();
    };

    const del = document.createElement('button');
    del.type = 'button';
    del.className = 'btn-mini btn-danger';
    del.textContent = '×';
    del.setAttribute('aria-label', t.btnDelete);
    del.onclick = () => {
      rows.splice(index, 1);
      sessionEdited = true;
      saveState();
      renderAll();
    };

    const eraHint = document.createElement('span');
    eraHint.className = 'entry-era-badge';
    eraHint.textContent = formatRowHint(item.year, item.month);

    ctrls.append(up, down, del);
    wrap.append(yInput, mInput, dInput, ctrls, eraHint, placeholderHint);
    host.append(wrap);
  });
}

function formatRowHint(year, month) {
  const raw = String(year ?? '').trim();
  if (!/^\d{4}$/.test(raw)) return '';
  const w = formatResumeYear(raw, month, 'wareki');
  return `${raw} → ${w}`;
}

el('btnAddEdu').onclick = () => {
  state.education.push({ year: '', month: '', text: '' });
  sessionEdited = true;
  saveState();
  renderAll();
};

el('btnAddWork').onclick = () => {
  state.work.push({ year: '', month: '', text: '' });
  sessionEdited = true;
  saveState();
  renderAll();
};

el('btnWorkNone').onclick = () => {
  state.work.push({ year: '', month: '', text: 'なし' });
  sessionEdited = true;
  saveState();
  renderAll();
};

el('btnWorkCurrent').onclick = () => {
  state.work.push({ year: '', month: '', text: '現在に至る' });
  sessionEdited = true;
  saveState();
  renderAll();
};

el('btnAddLicense').onclick = () => {
  state.licenses.push({ year: '', month: '', text: '' });
  sessionEdited = true;
  saveState();
  renderAll();
};

for (const id of ['btnLicDrive', 'btnLicToeic', 'btnLicJlpt']) {
  el(id).onclick = () => {
    state.licenses.push({ year: '', month: '', text: el(id).dataset.preset });
    sessionEdited = true;
    saveState();
    renderAll();
  };
}

el('btnWishDefault').onclick = () => {
  state.wishes = '貴社規定に従います';
  el('wishes').value = state.wishes;
  sessionEdited = true;
  saveState();
  renderPreview();
};

// Wareki & Education timeline calculator
function renderCalcInfo() {
  const lang = currentLang();
  const t = messages[lang] || messages.en;
  const age = calcAge(state.birthDate, state.resumeDate);
  const birthText = formatBirthWareki(state.birthDate, state.era, lang);
  if (birthText) {
    el('birthSummary').textContent = age !== null
      ? `${birthText} (${t.sheetAgePrefix}${age}${t.sheetAgeSuffix})`
      : birthText;
  } else {
    el('birthSummary').textContent = '—';
  }

  const calc = calcEducationTimeline({
    birthDate: state.birthDate,
    level: state.eduLevel,
    roninYears: state.roninYears,
    includeElementary: state.includeElementary
  });
  if (!calc) {
    el('cohortBadge').textContent = '';
    el('calcPreviewText').textContent = t.calcNeedBirth;
    return;
  }
  el('cohortBadge').textContent = calc.isHayaumare ? t.hayaumareNote : t.standardCohortNote;
  const last = calc.items[calc.items.length - 1];
  const first = calc.items[0];
  el('calcPreviewText').textContent =
    `${first.wareki} (${first.year}) ${first.month}月 → ${last.wareki} (${last.year}) ${last.month}月`;
}

el('btnCalcEdu').onclick = () => {
  const t = messages[currentLang()] || messages.en;
  const calc = calcEducationTimeline({
    birthDate: state.birthDate,
    level: state.eduLevel,
    roninYears: state.roninYears,
    includeElementary: state.includeElementary
  });
  if (!calc) {
    showToast(t.calcNeedBirth, false);
    el('birthDate').focus();
    return;
  }
  const hadExisting = state.education.length > 0;
  if (hadExisting) undoSnapshot = structuredClone(state);
  state.education = calc.items.map(item => ({
    year: item.year,
    month: item.month,
    text: item.textJa
  }));
  sessionEdited = true;
  saveState();
  renderAll();
  showToast(t.calcApplied, hadExisting);
};

// Sample data & Clear with Undo
el('loadSample').onclick = () => {
  const t = messages[currentLang()] || messages.en;
  undoSnapshot = structuredClone(state);
  state = {
    ...defaultState(),
    paper: state.paper,
    era: state.era,
    resumeDate: todayIso(),
    furigana: 'やまだ たろう',
    fullName: '山田 太郎',
    birthDate: '1998-03-15',
    gender: '',
    postalCode: '150-0001',
    addressFurigana: 'とうきょうとしぶやくじんぐうまえ',
    address: '東京都渋谷区神宮前1-2-3 メゾン神宮前204',
    phone: '090-1234-5678',
    email: 'taro.yamada@example.jp',
    sameContact: true,
    eduLevel: 'university',
    roninYears: 0,
    includeElementary: false,
    education: [
      { year: '2013', month: '3', text: '渋谷区立原宿外苑中学校 卒業' },
      { year: '2013', month: '4', text: '東京都立青山高等学校 入学' },
      { year: '2016', month: '3', text: '東京都立青山高等学校 卒業' },
      { year: '2016', month: '4', text: '早稲田大学 商学部 入学' },
      { year: '2020', month: '3', text: '早稲田大学 商学部 卒業' }
    ],
    work: [
      { year: '2020', month: '4', text: '株式会社サンプル商事 入社' },
      { year: '2023', month: '9', text: '一身上の都合により退社' },
      { year: '2023', month: '10', text: '株式会社〇〇テクノロジー 入社' },
      { year: '', month: '', text: '現在に至る' }
    ],
    licenses: [
      { year: '2019', month: '8', text: '普通自動車第一種運転免許 取得' },
      { year: '2022', month: '11', text: 'TOEIC 公開テスト 820点 取得' }
    ],
    motivation: 'これまで4年間、法人向けSaaSのカスタマーサクセスおよび業務改善提案に従事し、顧客継続率96%の維持に貢献してまいりました。現場の課題を数値で整理し、実行可能な改善策を粘り強く推進する力を貴社の事業成長に活かしたく志望いたします。',
    wishes: '貴社規定に従います',
    showExtraBoxes: false
  };
  sessionEdited = true;
  saveState();
  syncInputsFromState();
  renderAll();
  showToast(t.sampleLoaded, true);
};

el('clearAll').onclick = () => {
  const t = messages[currentLang()] || messages.en;
  const btn = el('clearAll');
  if (!clearConfirming) {
    clearConfirming = true;
    btn.classList.add('confirming');
    btn.textContent = t.clearConfirm;
    clearTimeout(clearConfirmTimer);
    clearConfirmTimer = setTimeout(resetClearConfirm, 3500);
    return;
  }
  resetClearConfirm();
  rawPhotoImage = null;
  undoSnapshot = structuredClone(state);
  state = { ...defaultState(), paper: state.paper, era: state.era };
  sessionEdited = true;
  saveState();
  syncInputsFromState();
  renderAll();
  showToast(t.clearedToast, true);
};

el('printResume').onclick = () => {
  window.print();
};

// Share clean tool URL (no personal resume data ever included)
el('shareTool').onclick = async () => {
  const code = currentLang();
  const t = messages[code] || messages.en;
  const cleanUrl = 'https://peterkuo.github.io/jp-rirekisho/' + (code === 'ja' ? 'ja.html' : '?lang=en');
  if (navigator.share) {
    try {
      await navigator.share({ title: t.appTitle, text: t.shareText, url: cleanUrl });
      return;
    } catch {}
  }
  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(cleanUrl);
      showToast(t.shareCopied, false);
      return;
    } catch {}
  }
  showToast(cleanUrl, false);
};

// Build authentic JIS Resume preview sheets via safe DOM creation
function makeEl(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function buildTimelineRows() {
  const jp = messages.ja;
  const rows = [];
  if (state.education.length) {
    rows.push({ kind: 'center', text: jp.sheetEduCenter });
    for (const r of state.education) {
      rows.push({
        kind: 'entry',
        year: formatResumeYear(r.year, r.month, state.era),
        month: r.month,
        text: r.text
      });
    }
  }
  if (state.work.length) {
    rows.push({ kind: 'center', text: jp.sheetWorkCenter });
    for (const r of state.work) {
      rows.push({
        kind: 'entry',
        year: formatResumeYear(r.year, r.month, state.era),
        month: r.month,
        text: r.text
      });
    }
  }
  if (rows.length) {
    rows.push({ kind: 'right', text: jp.sheetIjou });
  }
  return rows;
}

function buildTable(headerText, rows, fixedCount) {
  const jp = messages.ja;
  const table = makeEl('table', 'jis-table');
  const thead = document.createElement('thead');
  const htr = document.createElement('tr');
  const thY = makeEl('th', 'jis-col-year', jp.colYear);
  const thM = makeEl('th', 'jis-col-month', jp.colMonth);
  const thD = makeEl('th', 'jis-col-detail', headerText);
  htr.append(thY, thM, thD);
  thead.append(htr);
  table.append(thead);

  const tbody = document.createElement('tbody');
  const total = Math.max(fixedCount, rows.length);
  for (let i = 0; i < total; i++) {
    const item = rows[i];
    const tr = document.createElement('tr');
    if (item?.kind === 'center') {
      tr.className = 'jis-center-row';
      tr.append(makeEl('td', 'jis-col-year', ''), makeEl('td', 'jis-col-month', ''), makeEl('td', 'jis-col-detail', item.text));
    } else if (item?.kind === 'right') {
      tr.className = 'jis-right-row';
      tr.append(makeEl('td', 'jis-col-year', ''), makeEl('td', 'jis-col-month', ''), makeEl('td', 'jis-col-detail', item.text));
    } else {
      tr.append(
        makeEl('td', 'jis-col-year', item?.year || ''),
        makeEl('td', 'jis-col-month', item?.month || ''),
        makeEl('td', 'jis-col-detail', item?.text || '')
      );
    }
    tbody.append(tr);
  }
  table.append(tbody);
  return table;
}

function makeLabeledRow(label, val, extraClass = '') {
  const row = makeEl('div', 'jis-row' + (extraClass ? ' ' + extraClass : ''));
  row.append(makeEl('div', 'jis-cell-label', label), makeEl('div', 'jis-cell-val', val));
  return row;
}

function checkSheetOverflow() {
  const alertBox = el('overflowAlert');
  if (!alertBox) return;
  const s1 = el('sheet1');
  const s2 = el('sheet2');
  if (!s1 || !s2 || s1.clientHeight === 0) {
    alertBox.hidden = true;
    return;
  }
  const t = messages[currentLang()] || messages.en;
  const overflowPages = [];
  if (s1.scrollHeight > s1.clientHeight + 2) overflowPages.push(t.overflowPage1);
  if (s2.scrollHeight > s2.clientHeight + 2) overflowPages.push(t.overflowPage2);
  if (overflowPages.length) {
    alertBox.textContent = t.overflowAlert.replace('{pages}', overflowPages.join('・'));
    alertBox.hidden = false;
  } else {
    alertBox.hidden = true;
  }
}

window.addEventListener('resize', checkSheetOverflow);

function renderPreview() {
  // Always render authentic Japanese JIS sheet formatting regardless of UI language.
  const jp = messages.ja;
  const s1 = el('sheet1');
  const s2 = el('sheet2');
  s1.replaceChildren();
  s2.replaceChildren();

  // Sheet 1 Header
  const hRow = makeEl('div', 'jis-header-row');
  hRow.append(makeEl('h2', 'jis-title', jp.sheetTitle));
  hRow.append(makeEl('div', 'jis-date', formatHeaderDate(state.resumeDate, state.era, 'ja') || '　　年　　月　　日 現在'));
  s1.append(hRow);

  // Top personal info + 30x40mm Photo
  const topGrid = makeEl('div', 'jis-top-grid');
  const pBox = makeEl('div', 'jis-box jis-personal-block');

  const furiRow = makeLabeledRow(jp.sheetFuri, state.furigana, 'jis-row-dashed');
  const nameRow = makeEl('div', 'jis-row');
  nameRow.append(makeEl('div', 'jis-cell-label', jp.sheetName));
  nameRow.append(makeEl('div', 'jis-cell-val jis-name-val', state.fullName));

  const birthRow = makeEl('div', 'jis-birth-row');
  const age = calcAge(state.birthDate, state.resumeDate);
  const birthStr = formatBirthWareki(state.birthDate, state.era, 'ja') || '　　年　　月　　日生';
  const ageStr = age !== null ? `（${jp.sheetAgePrefix}${age}${jp.sheetAgeSuffix}）` : '（満　　歳）';
  const bCell = makeEl('div', 'jis-birth-cell');
  bCell.append(makeEl('span', '', birthStr), makeEl('span', '', ageStr));
  const gCell = makeEl('div', 'jis-gender-cell', state.gender ? `${jp.sheetGender}: ${state.gender}` : '');
  birthRow.append(bCell, gCell);

  pBox.append(furiRow, nameRow, birthRow);

  const photoFrame = makeEl('div', 'jis-photo-frame' + (state.photoData ? ' has-photo' : ''));
  if (state.photoData) {
    const img = document.createElement('img');
    img.setAttribute('src', state.photoData);
    img.alt = 'ID Photo';
    img.style.objectPosition = state.photoCrop === 'top' ? '50% 15%' : '50% 50%';
    photoFrame.append(img);
  } else {
    photoFrame.append(makeEl('span', 'jis-photo-empty', jp.sheetPhotoEmpty));
  }
  topGrid.append(pBox, photoFrame);
  s1.append(topGrid);

  // Address + Contact Grid
  const addrGrid = makeEl('div', 'jis-addr-grid');

  const pair1 = makeEl('div', 'jis-addr-pair jis-row');
  const m1 = makeEl('div', 'jis-addr-main');
  m1.append(makeLabeledRow(jp.sheetFuri, state.addressFurigana, 'jis-row-dashed'));
  const aRow1 = makeEl('div', 'jis-row');
  aRow1.append(makeEl('div', 'jis-cell-label', jp.lblAddress));
  const aVal1 = makeEl('div', 'jis-cell-val jis-addr-val');
  aVal1.append(makeEl('div', '', state.postalCode ? `〒 ${state.postalCode}` : '〒'));
  aVal1.append(makeEl('div', '', state.address));
  aRow1.append(aVal1);
  m1.append(aRow1);

  const side1 = makeEl('div', 'jis-addr-side');
  side1.append(makeLabeledRow(jp.sheetTel, state.phone), makeLabeledRow(jp.sheetEmail, state.email));
  pair1.append(m1, side1);

  const pair2 = makeEl('div', 'jis-addr-pair');
  const m2 = makeEl('div', 'jis-addr-main');
  m2.append(makeLabeledRow(jp.sheetFuri, state.sameContact ? '' : state.contactFurigana, 'jis-row-dashed'));
  const aRow2 = makeEl('div', 'jis-row');
  aRow2.append(makeEl('div', 'jis-cell-label', jp.sheetContactLabel));
  const aVal2 = makeEl('div', 'jis-cell-val jis-addr-val');
  if (state.sameContact) {
    aVal2.append(makeEl('div', '', '同上 ' + jp.sheetContactNote));
  } else {
    aVal2.append(makeEl('div', '', state.contactPostal ? `〒 ${state.contactPostal}` : '〒'));
    aVal2.append(makeEl('div', '', state.contactAddress));
  }
  aRow2.append(aVal2);
  m2.append(aRow2);

  const side2 = makeEl('div', 'jis-addr-side');
  side2.append(
    makeLabeledRow(jp.sheetTel, state.sameContact ? '' : state.contactPhone),
    makeLabeledRow(jp.sheetEmail, state.sameContact ? '' : state.contactEmail)
  );
  pair2.append(m2, side2);

  addrGrid.append(pair1, pair2);
  s1.append(addrGrid);

  // Education & Work split across Sheet 1 (13 rows) and Sheet 2 (6 rows)
  const timeline = buildTimelineRows();
  const s1Capacity = 13;
  const s1Rows = timeline.slice(0, s1Capacity);
  const s2Rows = timeline.slice(s1Capacity);
  s1.append(buildTable(jp.sheetEduWorkHeader, s1Rows, s1Capacity));

  // Sheet 2 Stack
  const stack = makeEl('div', 'jis-sheet2-stack');
  stack.append(buildTable(jp.sheetEduWorkHeader, s2Rows, 6));

  const licRows = state.licenses.map(r => ({
    kind: 'entry',
    year: formatResumeYear(r.year, r.month, state.era),
    month: r.month,
    text: r.text
  }));
  if (licRows.length) licRows.push({ kind: 'right', text: jp.sheetIjou });
  stack.append(buildTable(jp.sheetLicensesHeader, licRows, 6));

  const motBox = makeEl('div', 'jis-text-box');
  motBox.append(makeEl('div', 'jis-text-box-head', jp.sheetMotivationHeader));
  motBox.append(makeEl('div', 'jis-text-box-body', state.motivation));
  stack.append(motBox);

  if (state.showExtraBoxes) {
    const ex = makeEl('div', 'jis-extra-grid');
    const c1 = makeEl('div', 'jis-extra-cell');
    c1.append(makeEl('div', 'jis-extra-head', jp.sheetCommuteHeader), makeEl('div', 'jis-extra-val', state.commuteTime || jp.sheetHours));
    const c2 = makeEl('div', 'jis-extra-cell');
    c2.append(makeEl('div', 'jis-extra-head', jp.sheetDepHeader), makeEl('div', 'jis-extra-val', (state.dependents !== '' ? state.dependents : '　') + ' ' + jp.sheetPersons));
    const c3 = makeEl('div', 'jis-extra-cell');
    c3.append(makeEl('div', 'jis-extra-head', jp.sheetSpouseHeader), makeEl('div', 'jis-extra-val', state.spouse || '有 ・ 無'));
    const c4 = makeEl('div', 'jis-extra-cell');
    c4.append(makeEl('div', 'jis-extra-head', jp.sheetSpouseDepHeader), makeEl('div', 'jis-extra-val', state.spouseDependent || '有 ・ 無'));
    ex.append(c1, c2, c3, c4);
    stack.append(ex);
  }

  const wishBox = makeEl('div', 'jis-text-box');
  wishBox.append(makeEl('div', 'jis-text-box-head', jp.sheetWishesHeader));
  wishBox.append(makeEl('div', 'jis-text-box-body', state.wishes));
  stack.append(wishBox);

  s2.append(stack);
  requestAnimationFrame(checkSheetOverflow);
}

function renderAll() {
  updateToggles();
  renderCalcInfo();
  renderRowEditors();
  renderPreview();
}

syncInputsFromState();
translate();
