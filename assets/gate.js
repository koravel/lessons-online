// Закриває сторінку уроку до часу відкриття з assets/lessons.js. Підключати в <head> після lessons.js:
// <script src="../../assets/gate.js" data-lesson="ID"></script>
(function () {
  var id = document.currentScript && document.currentScript.dataset.lesson;
  var L = (window.LESSONS || []).filter(function (x) { return x.id === id; })[0];
  if (!L) return;
  // Межа здачі: банер перед кнопкою надсилання (перевіряє також збирач за часом сервера).
  var due = window.lessonDue(L);
  if (due) document.addEventListener('DOMContentLoaded', function () {
    var m = document.getElementById('msg');
    if (!m) return;
    var late = Date.now() > due.getTime();
    var b = document.createElement('p');
    b.id = 'due';
    b.style.cssText = 'margin:14px 0 6px;padding:10px 14px;border-radius:10px;font-weight:500;' +
      (late ? 'background:#e5322d;color:#fff' : 'background:rgba(127,127,127,.12)');
    b.textContent = late ? window.LATE_TEXT : 'Здати до ' + window.lessonOpenText(due.toISOString()) + '.';
    m.parentNode.insertBefore(b, m);
  });
  var op = window.lessonTime(L.open);
  if (!op || /[?&]preview\b/.test(location.search)) return;
  var left = op.getTime() - Date.now();
  if (!(left > 0)) return;
  var st = document.createElement('style');
  st.textContent = 'body>*{display:none!important}body>#gate{display:grid!important}';
  document.head.appendChild(st);
  document.addEventListener('DOMContentLoaded', function () {
    var g = document.createElement('div');
    g.id = 'gate';
    g.style.cssText = 'min-height:100vh;place-items:center;padding:24px;background:#16171d;color:#f2f2f5;font:17px/1.5 Rubik,system-ui,sans-serif;text-align:center';
    g.innerHTML = '<div style="max-width:420px"><div style="font-size:48px;line-height:1">🔒</div>' +
      '<h1 style="font-size:30px;line-height:1.1;margin:14px 0 8px"></h1>' +
      '<p style="color:#c9cbd4;margin:0 0 18px">Урок ще закритий. Він відкриється <b style="color:#ff8f8a"></b>.</p>' +
      '<a href="../../" style="display:inline-block;background:#e5322d;color:#fff;text-decoration:none;font-weight:700;padding:12px 22px;border-radius:10px">Усі уроки</a></div>';
    g.querySelector('h1').textContent = L.title;
    g.querySelector('b').textContent = window.lessonOpenText(op.toISOString());
    document.body.appendChild(g);
  });
  if (left < 12 * 3600 * 1000) setTimeout(function () { location.reload(); }, left + 1000);
})();
