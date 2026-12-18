// Єдиний список уроків. Порядок у списку = порядок на головній (за датою, від ранніх до пізніх).
// open — коли урок стає доступним (час Києва; пояс писати не треба — літній/зимовий час враховується). Без open — урок відкритий одразу.
// due — межа здачі звіту; без due = 19:30 напередодні дня наступного уроку (open + 6 днів). ТІ САМІ дати треба вписати в аркуш «Уроки»
// таблиці звітів (колонки «Відкрито», «Здати до») — збирач перевіряє термін за часом сервера.
// Учитель бачить закритий урок, додавши до адреси ?preview
window.LESSONS = [
 {cls:8, id:'8-21-video', par:'§ 21', title:'Захоплення відео і засоби перетворення відеоформатів', open:'2026-12-16 08:30'},
 {cls:8, id:'8-22-montazh', par:'§ 22–23', title:'Побудова аудіо- та відеоряду. Розміщення відеокліпу в інтернеті', open:'2026-12-16 12:00'},
 {cls:7, id:'7-pr7-umovne-formatuvannia', par:'ПР 7', title:'Практична робота 7. Функції табличного процесора. Умовне форматування', open:'2026-12-17 09:25'},
 {cls:7, id:'7-27-matematychni-modeli', par:'§ 27', title:'Реалізація математичних моделей в електронних таблицях', open:'2026-12-17 13:50'},
 {cls:5, id:'5-15-formatuvannia', par:'§ 15', title:'Редагування та форматування символів', open:'2026-12-18 09:25'},
 {cls:5, id:'5-pr4-formatuvannia', par:'ПР 4', title:'Практична робота 4. Форматування символів текстового документа', open:'2026-12-18 12:00'},
 {cls:8, id:'8-pr9-videofilm', par:'ПР 9', title:'Практична робота 9. Створення відеофільму', open:'2026-12-23 08:30'},
 {cls:8, id:'8-pr10-rozmishchennia', par:'ПР 10', title:'Практична робота 10. Розміщення відеоматеріалів в інтернеті', open:'2026-12-23 12:00'}
];
// Розбирає дату з LESSONS: '2026-12-23 09:25' (рекомендовано), '2026-12-23', '23.12.2026 09:25', '2026-12-23T09:25:00+02:00'.
// Час без поясу вважається київським з урахуванням літнього/зимового часу. Неправильний формат → null (урок вважається відкритим, без терміну).
window.lessonTime = function (s) {
  if (!s) return null;
  s = String(s).trim();
  var m = s.match(/^(\d{2})\.(\d{2})\.(\d{4})(.*)$/);
  if (m) s = m[3] + '-' + m[2] + '-' + m[1] + m[4];
  m = s.match(/^(\d{4}-\d{2}-\d{2})(?:[ T](\d{1,2}):(\d{2})(?::\d{2})?)?\s*(Z|[+-]\d{2}:\d{2})?$/);
  if (!m) return null;
  var d = new Date(m[1] + 'T' + ('0' + (m[2] || '0')).slice(-2) + ':' + (m[3] || '00') + ':00' + (m[4] || kyivOffset(m[1])));
  return isNaN(d) ? null : d;
};
// Зміщення Києва від UTC на вказану дату: '+02:00' взимку, '+03:00' влітку (перехід на літній/зимовий час).
function kyivOffset(ymd) {
  try {
    var p = new Intl.DateTimeFormat('en-US', {timeZone:'Europe/Kyiv', timeZoneName:'longOffset'})
      .formatToParts(new Date(ymd + 'T12:00:00Z')).filter(function (x) { return x.type === 'timeZoneName'; })[0].value;
    var m = p.match(/GMT([+-]\d{2}):?(\d{2})?/);
    return m ? m[1] + ':' + (m[2] || '00') : '+02:00';
  } catch (e) { return '+02:00'; }
}
window.lessonOpenText = function (iso) {
  const d = new Date(iso);
  return d.toLocaleDateString('uk-UA', {day:'2-digit', month:'2-digit', timeZone:'Europe/Kyiv'}) + ' о ' +
         d.toLocaleTimeString('uk-UA', {hour:'2-digit', minute:'2-digit', timeZone:'Europe/Kyiv'});
};
// Межа здачі за замовчуванням: 19:30 (Київ) напередодні дня наступного уроку — до вечірньої
// перевірки о 19:40. Урок 16.12 → здати до 22.12 19:30.
window.lessonDue = function (L) {
  if (L.due) return lessonTime(L.due);
  var o = lessonTime(L.open);
  if (!o) return null;
  var ymd = new Date(o.getTime() + 6 * 24 * 3600 * 1000).toLocaleDateString('en-CA', {timeZone:'Europe/Kyiv'});
  return lessonTime(ymd + ' 19:30');
};
window.LATE_TEXT = 'Час здачі завершився. Ця робота буде перевірятися тільки з індивідуального затвердження викладача.';
