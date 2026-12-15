/**
 * Збирач і перевірка звітів з уроків (один на всі уроки). Версія 3.
 *
 * Аркуші таблиці:
 *   «Уроки»     — Урок | Назва | Вид (формувальне / практична) | Відкрито | Здати до
 *                 «Здати до» порожнє → 19:30 напередодні дня наступного уроку (урок 16.12 → до 22.12 19:30). Формат дат: 2026-12-23 09:25 (час Києва).
 *                 Звіт після терміну приймається зі статусом «Запізнення»: Claude його не перевіряє,
 *                 доки вчитель не змінить статус на «Нова» (або не оцінить сам).
 *   «Критерії»  — Урок | Поле | Тип | Еталон | Макс
 *                 Типи: частка  — «5 з 6» → Макс × 5/6
 *                       число   — перше число у відповіді: «6», «10..20» або «15±2»
 *                       точно   — збіг без регістру; варіанти через |
 *                       містить — ключові слова через ; (варіанти слова через |), бали пропорційно
 *                       ШІ      — перевіряє Claude за розкладом
 *                       вчитель — бали ставить учитель у колонку «Бал учителя» (0…Макс)
 *   <id уроку>  — звіти; системні колонки додаються автоматично.
 *
 * «Примітка для вчителя» (причини ⚑ від Claude) учневі не показується ніколи; «Коментар учителя» учень бачить.
 * Статуси: Нова → Перевірено | ⚑ Перевірити вручну | Чекає вчителя → Затверджено.
 * Якщо в уроку є критерій «вчитель»: коли вчитель вписує «Бал учителя», onEdit рахує «Бал (12)»
 * і ставить «Затверджено» (якщо ШІ-частину вже перевірено).
 * Учень бачить бал і коментарі лише зі статусом «Перевірено» або «Затверджено».
 *
 * Після змін коду: Deploy → Manage deployments → Edit → Version: New version → Deploy.
 */

const SYS = ['Код', 'Авто бали', 'ШІ бали', 'Бал учителя', 'Бал (12)', 'Коментар учневі', 'Коментар учителя', 'Статус', 'Перевірено', 'Примітка для вчителя'];
const SERVICE = ['Уроки', 'Критерії'];
const MAX_FIELDS = 40, MAX_LEN = 5000;

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const data = JSON.parse(e.postData.contents);
    const lesson = String(data.lesson || '').replace(/[^\w\-]/g, '').slice(0, 60);
    if (!lesson || SERVICE.includes(lesson) || /^Звіт/.test(lesson)) throw new Error('bad lesson id');
    const code = String(data.code || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 10);
    const fields = {};
    Object.keys(data.fields || {}).slice(0, MAX_FIELDS).forEach(k => fields[String(k).slice(0, 80)] = clean_(data.fields[k]));

    const ss = SpreadsheetApp.getActive();
    const sh = ss.getSheetByName(lesson) || ss.insertSheet(lesson);
    const headers = ensureHeaders_(sh, ['Час відповіді'].concat(Object.keys(fields), SYS));

    const row = Object.assign({}, fields, { 'Час відповіді': new Date(), 'Код': code });
    const auto = autoGrade_(lesson, fields);
    const kind = lessonInfo_(lesson).kind;
    if (auto.max) row['Авто бали'] = round1_(auto.score) + ' / ' + auto.max;
    const due = dueOf_(lessonInfo_(lesson));
    if (due && Date.now() > due.getTime()) {
      row['Статус'] = 'Запізнення';
    } else if (auto.ai) {
      row['Статус'] = 'Нова';
    } else if (auto.teacher) {
      row['Статус'] = 'Чекає вчителя';
    } else {
      if (kind === 'практична' && auto.max) row['Бал (12)'] = to12_(auto.score, auto.max);
      row['Статус'] = 'Перевірено';
      row['Перевірено'] = new Date();
    }
    sh.appendRow(headers.map(h => row[h] === undefined ? '' : row[h]));
    const r = sh.getLastRow();
    statusList_(sh, headers.indexOf('Статус') + 1, r);
    sh.getRange(r, headers.indexOf('Час відповіді') + 1).setNumberFormat('dd.MM.yyyy HH:mm:ss');
    if (row['Перевірено']) sh.getRange(r, headers.indexOf('Перевірено') + 1).setNumberFormat('dd.MM.yyyy HH:mm:ss');
    return json_({ ok: true });
  } catch (err) {
    return json_({ ok: false, error: String(err) });
  } finally {
    lock.releaseLock();
  }
}

/** GET …/exec?code=ABC123 — результати учня за кодом; без параметрів — перевірка роботи. */
function doGet(e) {
  const code = String((e && e.parameter && e.parameter.code) || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  if (!code) return json_({ ok: true, service: 'lesson-reports', version: 2 });
  if (code.length < 6) return json_({ ok: false, error: 'short code' });
  const ss = SpreadsheetApp.getActive();
  const out = [];
  ss.getSheets().forEach(sh => {
    const name = sh.getName();
    if (SERVICE.includes(name) || /^Звіт/.test(name) || sh.getLastRow() < 2) return;
    const vals = sh.getDataRange().getValues();
    const h = vals[0], ix = k => h.indexOf(k);
    if (ix('Код') < 0) return;
    const info = lessonInfo_(name);
    vals.slice(1).forEach(v => {
      if (String(v[ix('Код')]).toUpperCase() !== code) return;
      const st = String(v[ix('Статус')] || '');
      const done = st === 'Перевірено' || st === 'Затверджено';
      out.push({
        lesson: name, title: info.title || name, kind: info.kind,
        time: fmt_(v[ix('Час відповіді')]),
        status: done ? 'перевірено' : st === 'Запізнення' ? 'запізнення' : 'перевіряється',
        grade: done && info.kind === 'практична' ? v[ix('Бал (12)')] : '',
        comment: done ? v[ix('Коментар учневі')] : '',
        teacher: done ? v[ix('Коментар учителя')] : ''
      });
    });
  });
  out.sort((a, b) => b.time.localeCompare(a.time));
  return json_({ ok: true, items: out });
}

function ensureHeaders_(sh, want) {
  let h = sh.getLastColumn() ? sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0].map(String) : [];
  h = h.filter(x => x !== '');
  want.forEach(k => { if (!h.includes(k)) h.push(k); });
  sh.getRange(1, 1, 1, h.length).setValues([h]).setFontWeight('bold');
  sh.setFrozenRows(1);
  return h;
}

/** Випадний список у колонці «Статус», щоб учитель не помилився в написанні. */
function statusList_(sh, col, row) {
  const rule = SpreadsheetApp.newDataValidation()
    .requireValueInList(['Нова', 'Перевірено', '⚑ Перевірити вручну', 'Чекає вчителя', 'Запізнення', 'Затверджено'], true)
    .setAllowInvalid(false).build();
  sh.getRange(row, col).setDataValidation(rule);
}

function lessonInfo_(lesson) {
  const sh = SpreadsheetApp.getActive().getSheetByName('Уроки');
  if (!sh) return { kind: 'формувальне' };
  const r = sh.getDataRange().getValues().slice(1).find(v => String(v[0]) === lesson);
  return r ? { title: String(r[1]), kind: String(r[2]).trim().toLowerCase() || 'формувальне', open: r[3], due: r[4] } : { kind: 'формувальне' };
}

/** Межа здачі: «Здати до» або 19:30 через 6 днів після «Відкрито». Повертає Date або null. */
function dueOf_(info) {
  const d = toDate_(info.due);
  if (d) return d;
  const o = toDate_(info.open);
  if (!o) return null;
  // 19:30 (Київ) напередодні дня наступного уроку (відкриття + 6 днів) — до вечірньої перевірки о 19:40.
  const w = new Date(o.getTime() + 6 * 24 * 3600 * 1000), tz = 'Europe/Kiev';
  return new Date(Utilities.formatDate(w, tz, 'yyyy-MM-dd') + 'T19:30:00' + Utilities.formatDate(w, tz, 'XXX'));
}

function toDate_(v) {
  if (v instanceof Date && !isNaN(v)) return v;
  const m = String(v || '').match(/(\d{4})-(\d{2})-(\d{2})(?:[ T](\d{1,2}):(\d{2}))?/);
  if (!m) return null;
  const ymd = m[1] + '-' + m[2] + '-' + m[3];
  // Зміщення Києва на цю дату: +02:00 взимку, +03:00 влітку.
  const off = Utilities.formatDate(new Date(ymd + 'T12:00:00Z'), 'Europe/Kiev', 'XXX');
  return new Date(ymd + 'T' + ('0' + (m[4] || '23')).slice(-2) + ':' + (m[5] || '59') + ':00' + off);
}

function autoGrade_(lesson, fields) {
  const sh = SpreadsheetApp.getActive().getSheetByName('Критерії');
  const res = { score: 0, max: 0, ai: 0, aiMax: 0, teacher: 0 };
  if (!sh) return res;
  sh.getDataRange().getValues().slice(1).filter(v => String(v[0]) === lesson).forEach(v => {
    const field = String(v[1]), type = String(v[2]).trim().toLowerCase(), ref = String(v[3]), max = Number(v[4]) || 0;
    if (type === 'ші') { res.ai++; res.aiMax += max; return; }
    if (type === 'вчитель') { res.teacher += max; return; }
    res.max += max;
    res.score += max * rule_(type, String(fields[field] || ''), ref);
  });
  return res;
}

/** Повертає частку від 0 до 1. */
function rule_(type, ans, ref) {
  const norm = s => s.toLowerCase().replace(/[’'`]/g, "'").replace(/\s+/g, ' ').trim();
  const a = norm(ans);
  if (type === 'частка') {
    const m = a.match(/(\d+)\s*з\s*(\d+)/);
    return m && +m[2] ? Math.min(1, +m[1] / +m[2]) : 0;
  }
  if (type === 'число') {
    const m = a.replace(',', '.').match(/-?\d+(\.\d+)?/);
    if (!m) return 0;
    const x = parseFloat(m[0]), r = ref.replace(/,/g, '.');
    let t;
    if ((t = r.match(/^\s*(-?[\d.]+)\s*\.\.\s*(-?[\d.]+)\s*$/))) return x >= +t[1] && x <= +t[2] ? 1 : 0;
    if ((t = r.match(/^\s*(-?[\d.]+)\s*±\s*([\d.]+)\s*$/))) return Math.abs(x - t[1]) <= +t[2] ? 1 : 0;
    return Math.abs(x - parseFloat(r)) < 1e-9 ? 1 : 0;
  }
  if (type === 'точно') return ref.split('|').some(o => norm(o) === a) ? 1 : 0;
  if (type === 'містить') {
    const keys = ref.split(';').map(s => s.trim()).filter(Boolean);
    if (!keys.length) return 0;
    return keys.filter(k => k.split('|').some(o => a.includes(norm(o)))).length / keys.length;
  }
  return 0;
}

/**
 * Простий тригер: учитель вписав «Бал учителя» → рахуємо «Бал (12)» і, якщо ШІ-частина вже є, ставимо «Затверджено».
 * Зміна статусу на «Затверджено» вручну теж перераховує бал. Записи через API (Claude) цей тригер не запускають.
 */
function onEdit(e) {
  try {
    const sh = e.range.getSheet(), name = sh.getName();
    if (SERVICE.includes(name) || /^Звіт/.test(name) || e.range.getRow() < 2) return;
    const h = sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0].map(String);
    const col = h[e.range.getColumn() - 1];
    if (col !== 'Бал учителя' && col !== 'Статус') return;
    const row = e.range.getRow(), v = sh.getRange(row, 1, 1, h.length).getValues()[0], ix = k => h.indexOf(k);
    if (lessonInfo_(name).kind !== 'практична') return;
    const crit = autoGrade_(name, {});
    const part = s => { const m = String(s || '').replace(',', '.').match(/([\d.]+)\s*\/\s*([\d.]+)/); return m ? +m[1] : 0; };
    const aiDone = !crit.ai || String(v[ix('ШІ бали')] || '') !== '';
    const tRaw = String(v[ix('Бал учителя')] ?? '').replace(',', '.');
    if (crit.teacher && tRaw === '') return;
    const t = Math.max(0, Math.min(crit.teacher, parseFloat(tRaw) || 0));
    const max = crit.max + crit.aiMax + crit.teacher;
    if (!max) return;
    const grade = to12_(part(v[ix('Авто бали')]) + part(v[ix('ШІ бали')]) + t, max);
    sh.getRange(row, ix('Бал (12)') + 1).setValue(grade);
    if (col === 'Бал учителя' && aiDone) {
      sh.getRange(row, ix('Статус') + 1).setValue('Затверджено');
      sh.getRange(row, ix('Перевірено') + 1).setValue(new Date()).setNumberFormat('dd.MM.yyyy HH:mm:ss');
    }
  } catch (err) { /* не заважаємо редагуванню */ }
}

function to12_(s, m) { return Math.max(1, Math.min(12, Math.round(s / m * 12))); }
function round1_(x) { return Math.round(x * 10) / 10; }
function fmt_(d) { return d instanceof Date ? Utilities.formatDate(d, Session.getScriptTimeZone(), 'yyyy-MM-dd HH:mm') : String(d || ''); }

function clean_(v) {
  let s = String(v == null ? '' : v).slice(0, MAX_LEN);
  if (/^[=+\-@]/.test(s)) s = "'" + s;
  return s;
}

function json_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
