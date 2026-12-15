/**
 * Збирач звітів з уроків (один на всі уроки).
 *
 * Встановлення (один раз):
 * 1. Створіть Google-таблицю, наприклад «Звіти уроків інформатики».
 * 2. У ній: Розширення → Apps Script. Вставте цей код замість вмісту Code.gs і збережіть.
 * 3. Розгорнути → Нове розгортання → тип «Веб-застосунок».
 *    Виконувати як: «Я». Доступ: «Усі» (Anyone). Розгорнути, надати дозволи.
 * 4. Скопіюйте URL веб-застосунку (…/exec) у assets/config.js.
 *
 * Після змін у коді: Розгорнути → Керувати розгортаннями → олівець → Версія «Нова» → Розгорнути
 * (так URL лишається тим самим).
 *
 * Сторінка надсилає POST з тілом JSON: {"lesson":"8-21-video","fields":{"Клас":"8-А","ПІ":"…",…}}
 * Кожен урок — окремий аркуш, колонки: «Час відповіді» (ставить сервер), далі поля зі сторінки — завжди «Клас» і «ПІ», потім решта.
 */

const MAX_FIELDS = 40;
const MAX_LEN = 5000;

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const data = JSON.parse(e.postData.contents);
    const lesson = String(data.lesson || '').replace(/[^\w\-]/g, '').slice(0, 60);
    if (!lesson) throw new Error('no lesson id');
    const fields = data.fields || {};

    const ss = SpreadsheetApp.getActive();
    const sh = ss.getSheetByName(lesson) || ss.insertSheet(lesson);

    let headers = sh.getLastColumn() ? sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0] : [];
    if (!headers.length) headers = ['Час відповіді'];
    Object.keys(fields).slice(0, MAX_FIELDS).forEach(k => {
      const h = String(k).slice(0, 80);
      if (!headers.includes(h)) headers.push(h);
    });
    sh.getRange(1, 1, 1, headers.length).setValues([headers]).setFontWeight('bold');
    sh.setFrozenRows(1);

    const row = headers.map(h => h === 'Час відповіді' ? new Date() : clean_(fields[h]));
    sh.appendRow(row);
    sh.getRange(sh.getLastRow(), 1).setNumberFormat('dd.MM.yyyy HH:mm:ss');
    return json_({ ok: true });
  } catch (err) {
    return json_({ ok: false, error: String(err) });
  } finally {
    lock.releaseLock();
  }
}

/** Перевірка, що розгортання працює: відкрийте URL …/exec у браузері. */
function doGet() {
  return json_({ ok: true, service: 'lesson-reports' });
}

function clean_(v) {
  let s = String(v == null ? '' : v).slice(0, MAX_LEN);
  if (/^[=+\-@]/.test(s)) s = "'" + s; // захист від формул у клітинках
  return s;
}

function json_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
