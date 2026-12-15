// Єдиний список уроків. Порядок у списку = порядок на головній (за датою, від ранніх до пізніх).
// open — коли урок стає доступним (час Києва, з поясом +02:00). Без open — урок відкритий одразу.
// due — межа здачі звіту; без due = 19:30 напередодні дня наступного уроку (open + 6 днів). ТІ САМІ дати треба вписати в аркуш «Уроки»
// таблиці звітів (колонки «Відкрито», «Здати до») — збирач перевіряє термін за часом сервера.
// Учитель бачить закритий урок, додавши до адреси ?preview
window.LESSONS = [
 {cls:8, id:'8-21-video', par:'§ 21', title:'Захоплення відео і засоби перетворення відеоформатів', open:'2026-12-16T09:25:00+02:00'},
 {cls:8, id:'8-22-montazh', par:'§ 22–23', title:'Побудова аудіо- та відеоряду. Розміщення відеокліпу в інтернеті', open:'2026-12-16T12:50:00+02:00'},
 {cls:8, id:'8-pr9-videofilm', par:'ПР 9', title:'Практична робота 9. Створення відеофільму', open:'2026-12-23T09:25:00+02:00'},
 {cls:8, id:'8-pr10-rozmishchennia', par:'ПР 10', title:'Практична робота 10. Розміщення відеоматеріалів в інтернеті', open:'2026-12-23T12:50:00+02:00'}
];
window.lessonOpenText = function (iso) {
  const d = new Date(iso);
  return d.toLocaleDateString('uk-UA', {day:'2-digit', month:'2-digit', timeZone:'Europe/Kyiv'}) + ' о ' +
         d.toLocaleTimeString('uk-UA', {hour:'2-digit', minute:'2-digit', timeZone:'Europe/Kyiv'});
};
// Межа здачі за замовчуванням: 19:30 (Київ) напередодні дня наступного уроку — до вечірньої
// перевірки о 19:40. Урок 16.12 → здати до 22.12 19:30.
window.lessonDue = function (L) {
  if (L.due) return new Date(L.due);
  if (!L.open) return null;
  var d = new Date(new Date(L.open).getTime() + 6 * 24 * 3600 * 1000);
  var ymd = d.toLocaleDateString('en-CA', {timeZone:'Europe/Kyiv'});   // YYYY-MM-DD
  var off = (L.open.match(/([+-]\d{2}:\d{2})$/) || [, '+02:00'])[1];
  return new Date(ymd + 'T19:30:00' + off);
};
window.LATE_TEXT = 'Час здачі завершився. Ця робота буде перевірятися тільки з індивідуального затвердження викладача.';
