import json, html
CSS = r"""
:root{color-scheme:light dark;--bg:light-dark(#ffffff,#121318);--ink:light-dark(#16171d,#eceef3);--mute:light-dark(#5b5e6b,#a5a9b6);--rec:#e5322d;--deep:light-dark(#16171d,#0b0c10);--pale:light-dark(#fff1ee,#2a1716);--line:light-dark(#e4e4ea,#2b2d36);--card:light-dark(#ffffff,#1a1c23);--ok:light-dark(#0b7a3e,#4fd18b)}
:root[data-theme=light]{color-scheme:light}:root[data-theme=dark]{color-scheme:dark}
*{box-sizing:border-box;min-width:0}
body{margin:0;background:var(--bg);color:var(--ink);font:17px/1.55 Rubik,system-ui,sans-serif;overflow-x:clip}
h1,h2,h3{line-height:1.08;margin:0 0 .5em}h2{font-size:clamp(28px,5vw,42px);font-weight:800}h3{font-size:20px;font-weight:700}
p{margin:0 0 .8em;max-width:68ch}.band{padding-block:clamp(28px,4vw,64px);padding-left:max(5vw,16px);padding-right:max(5vw,16px)}.in{max-width:1080px;margin:0 auto}
.scroll{overflow-x:auto}html{scroll-padding-top:16px}.mute{color:var(--mute)}.tag{display:inline-block;background:var(--rec);color:#fff;border-radius:6px;padding:2px 10px;font-weight:700;font-size:15px;margin-bottom:12px}
button,input,select{font:inherit;font-size:16px}button{min-height:44px;border-radius:10px;cursor:pointer}:focus-visible{outline:3px solid var(--rec);outline-offset:2px}
@media (prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important}}
#hero{background:var(--deep);color:#f2f2f5}
#hero .in{display:grid;grid-template-columns:minmax(0,1.2fr) minmax(0,1fr);gap:clamp(20px,4vw,56px);align-items:center}
#hero h1{font-size:clamp(32px,6vw,52px);font-weight:800;color:#fff}
#hero .meta{color:#c9cbd4}#hero ul{padding-left:1.1em;margin:.4em 0 0;color:#e2e3ea}
#hero svg{width:100%;max-width:340px;height:auto;display:block;margin:0 auto}
.ph{animation:mv 4s linear infinite}@keyframes mv{from{transform:translateX(0)}to{transform:translateX(150px)}}
@media(max-width:700px){#hero .in{grid-template-columns:1fr}#hero svg{max-width:230px}}
#nav{background:var(--rec);padding:10px max(5vw,16px)}
#nav div{display:flex;gap:8px;max-width:1080px;margin:0 auto}
#nav a{flex:none;color:#fff;text-decoration:none;font-weight:500;padding:8px 12px;border-radius:8px;background:rgba(0,0,0,.16);font-size:15px}
.alt{background:var(--pale)}
.dark{background:var(--deep);color:#f2f2f5}.dark .mute{color:#b9bcc8}.dark .warn{background:#1b1d26;color:#f2f2f5}.dark a{color:#ff8f8a}
.def{background:var(--pale);border-radius:16px;padding:16px 18px;margin:14px 0;font-size:18px;max-width:none}
.dark .def{background:#2a1716;color:#fff}
.terms{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:12px;margin:16px 0}
.terms div{border:2px solid var(--line);border-radius:14px;padding:14px;background:var(--card)}
.terms b{display:block;font-size:18px;margin-bottom:4px}
.warn{border-left:5px solid var(--rec);background:var(--card);padding:12px 16px;border-radius:0 12px 12px 0;margin:14px 0;max-width:760px}
.task{background:var(--card);border-radius:16px;padding:18px;margin-top:14px;border:2px solid var(--line);max-width:760px}
ol.steps{counter-reset:s;list-style:none;padding:0;margin:0;max-width:760px}
ol.steps li{counter-increment:s;position:relative;padding:0 0 14px 52px}
ol.steps li::before{content:counter(s);position:absolute;left:0;top:-2px;width:36px;height:36px;border-radius:50%;background:var(--rec);color:#fff;font-weight:700;display:grid;place-items:center}
.grid2{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;margin:16px 0}
.grid2>div{border-radius:14px;padding:16px;background:var(--card);border:2px solid var(--line)}
.dark .grid2>div{background:#23252f;border:0;border-top:5px solid var(--rec)}
.pts{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;margin:16px 0}
.pts div{background:var(--deep);color:#fff;border-radius:14px;padding:14px}
.pts b{display:block;font-size:32px;color:#ff8f8a;line-height:1}
@media(max-width:700px){.grid2,.pts{grid-template-columns:1fr}}
.quiz{margin-top:22px}.q{border-top:1px solid var(--line);padding:14px 0}.q p{font-weight:500;margin-bottom:8px}
.q button{display:block;width:100%;text-align:left;margin:6px 0;padding:10px 14px;border:2px solid var(--line);background:var(--card);color:var(--ink)}
.q button.r{border-color:var(--ok);color:var(--ok);font-weight:500}.q button.w{border-color:var(--rec);color:var(--rec)}
.q .fb{font-size:15px;margin-top:6px}
.dark .q{border-color:#33353f}.dark .q button{background:#1b1d26;color:#f2f2f5;border-color:#3a3d48}
.dark .q button.r{border-color:#4fd18b;color:#4fd18b}.dark .q button.w{border-color:#ff6a64;color:#ff6a64}
.form{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:18px;margin-top:16px}
fieldset{border:2px solid var(--line);border-radius:16px;padding:14px 16px;background:var(--card);margin:0}
legend{font-weight:700;padding:0 6px}
label{display:block;font-size:15px;color:var(--mute);margin-top:10px}
input,textarea{width:100%;min-height:44px;border:2px solid var(--line);border-radius:10px;padding:8px 10px;background:var(--bg);color:var(--ink);font:inherit;font-size:16px}
.row{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:10px}
.wide{grid-column:1/-1}
.chk label{display:flex;align-items:center;gap:10px;color:var(--ink);font-size:16px;min-height:40px;margin:4px 0}
.chk input{width:22px;height:22px;min-height:0;flex:none;accent-color:var(--rec)}
@media(max-width:700px){.form{grid-template-columns:1fr}}
#send,#copy{display:inline-flex;align-items:center;min-height:44px;border-radius:10px;padding:12px 22px;font-weight:700;font-size:16px;text-decoration:none;margin:0 8px 8px 0}
#send{background:var(--rec);color:#fff;border:0}#copy{background:transparent;color:var(--ink);border:2px solid var(--ink)}
#msg{color:var(--rec);font-weight:500;min-height:1.5em;margin:0}#msg a{color:inherit}
#out{white-space:pre-wrap;background:var(--card);border:2px dashed var(--line);border-radius:12px;padding:12px;font-size:15px;margin-top:12px}
#out:empty{display:none}
"""

JS = r"""
<script src="../../assets/config.js"></script>
<script>
{
const C=__CFG__;
const REPORT_URL=window.REPORT_URL||'';
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const first={};try{Object.assign(first,JSON.parse(localStorage.getItem(C.key+'-q')||'{}'))}catch(e){}
const NQ=C.quizzes.reduce((a,q)=>a+q.items.length,0);
function quiz(id,data){
 const box=$(id);
 box.innerHTML='<h3>Перевірте себе</h3>'+data.map((x,i)=>'<div class="q" data-i="'+i+'"><p>'+esc(x.q)+'</p>'+x.a.map((o,j)=>'<button type="button" data-j="'+j+'">'+esc(o)+'</button>').join('')+'<div class="fb"></div></div>').join('');
 box.addEventListener('click',ev=>{
  const b=ev.target.closest('button');if(!b)return;
  const q=b.closest('.q'),x=data[+q.dataset.i],j=+b.dataset.j;
  const k=id+'-'+q.dataset.i;if(!(k in first)){first[k]=j===x.r;try{localStorage.setItem(C.key+'-q',JSON.stringify(first))}catch(e){}}
  q.querySelectorAll('button').forEach(k=>k.classList.remove('r','w'));
  b.classList.add(j===x.r?'r':'w');
  q.querySelector('.fb').textContent=j===x.r?'Правильно. '+x.e:'Ще раз подумайте.';
 });
}
C.quizzes.forEach(q=>quiz(q.id,q.items));
$('chk').innerHTML=C.chk.map((c,i)=>'<label><input type="checkbox" id="c'+i+'"> '+esc(c)+'</label>').join('');
const ids=C.inputs;
try{const s=JSON.parse(localStorage.getItem(C.key)||'{}');ids.forEach(i=>{if(s[i]!=null)$(i).value=s[i]});(s.chk||[]).forEach(i=>{const c=$('c'+i);if(c)c.checked=true})}catch(e){}
const used=()=>C.chk.map((c,i)=>$('c'+i).checked?i:-1).filter(i=>i>=0);
function upd(){
 try{const s={chk:used()};ids.forEach(i=>s[i]=$(i).value);localStorage.setItem(C.key,JSON.stringify(s))}catch(e){}
 $('cnt').textContent=used().length+' з '+C.chk.length;
 const l=$('lnk').value.trim();
 $('lnkw').textContent=l&&!/^https:\/\/(drive|docs)\.google\.com\//.test(l)?'Схоже, це не посилання на Google Диск. Перевірте його.':'';
}
$('f').addEventListener('input',upd);$('f').addEventListener('change',upd);$('f').addEventListener('submit',e=>e.preventDefault());upd();
function myCode(){let c='';try{c=localStorage.getItem('student-code')||''}catch(e){}
 if(!/^[A-Z0-9]{6}$/.test(c)){const A='ABCDEFGHJKLMNPQRSTUVWXYZ23456789',r=crypto.getRandomValues(new Uint8Array(6));c=[...r].map(x=>A[x%32]).join('');try{localStorage.setItem('student-code',c)}catch(e){}}
 return c}
function parts(){
 const v=i=>$(i).value.trim()||'—';
 const n=Object.keys(first).length,ok=Object.values(first).filter(Boolean).length;
 const f={'Клас':v('cl'),'ПІ':v('nm'),'Посилання на ролик':v('lnk'),'Виконано':used().map(i=>C.chk[i]).join('; ')||'—',
  'Тест':ok+' з '+NQ+' з першої спроби'+(n<NQ?' (відповідей: '+n+')':'')};
 C.answers.forEach(a=>f[a.field]=v(a.id));
 return f;
}
if(!REPORT_URL){$('send').hidden=true;$('sendhint').hidden=true}
$('send').addEventListener('click',async()=>{
 if(!$('nm').value.trim()||!$('cl').value.trim()){$('msg').style.color='';$('msg').textContent='Вкажіть прізвище, ім’я та клас угорі звіту.';$('nm').focus();return}
 const fields=parts(),b=$('send');
 b.disabled=true;b.textContent='Надсилаю…';$('msg').textContent='';
 try{
  await fetch(REPORT_URL,{method:'POST',mode:'no-cors',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({lesson:C.lesson,code:myCode(),fields})});
  const t=new Date().toLocaleTimeString('uk-UA',{hour:'2-digit',minute:'2-digit'});
  $('msg').style.color='var(--ok)';$('msg').innerHTML='Звіт надіслано о '+t+'. Ваш код: <b>'+myCode()+'</b> — запишіть його. Оцінка й відгук з’являться на сторінці <a href="../../check/">«Мої результати»</a> після перевірки.';b.textContent='Надіслати ще раз';
 }catch(e){$('msg').style.color='';$('msg').textContent='Не вдалося надіслати. Перевірте інтернет або скопіюйте звіт і надішліть у Viber.';b.textContent='Надіслати звіт учителю'}
 b.disabled=false;
});
function report(){const f=parts();return [C.title,'Учень: '+f['ПІ']+', '+f['Клас'],''].concat(Object.keys(f).filter(k=>k!=='ПІ'&&k!=='Клас').map(k=>k+': '+f[k])).join('\n')}
$('copy').addEventListener('click',async()=>{
 const t=report();$('out').textContent=t;
 try{await navigator.clipboard.writeText(t);$('copy').textContent='Скопійовано ✓'}
 catch(e){$('copy').textContent='Виділіть текст нижче і скопіюйте';const r=document.createRange();r.selectNodeContents($('out'));const s=getSelection();s.removeAllRanges();s.addRange(r)}
 setTimeout(()=>$('copy').textContent='Скопіювати звіт',2500);
});
}
</script>
"""

def report_section(num, answers, chk_title='Що я зробив(-ла)', points=None, intro=''):
    ans = ''.join(f'<label for="{a["id"]}">{a["label"]}</label><textarea id="{a["id"]}" rows="4"></textarea>' for a in answers)
    pts = ''
    if points:
        pts = '<div class="pts">' + ''.join(f'<div><b>{p[0]}</b>{p[1]}</div>' for p in points) + '</div>'
    return f'''<section id="s{num}" class="band alt"><div class="in">
 <span class="tag">Крок {num} · звіт</span>
 <h2>Заповніть звіт і надішліть учителю</h2>
 {intro}
 {pts}
 <form class="form" id="f">
  <fieldset class="wide"><legend>Учень</legend>
   <div class="row"><div><label for="nm">Прізвище та ім’я</label><input id="nm" autocomplete="name"></div><div><label for="cl">Клас</label><input id="cl" placeholder="8-А"></div></div>
  </fieldset>
  <fieldset><legend>Ролик</legend>
   <label for="lnk">Посилання на ролик (Google Диск)</label><input id="lnk" type="url" inputmode="url" placeholder="https://drive.google.com/…">
   <p id="lnkw" class="mute" style="font-size:14px;margin:6px 0 0"></p>
   <p class="mute" style="font-size:15px;margin:14px 0 0">Виконано пунктів: <b id="cnt">0</b></p>
  </fieldset>
  <fieldset class="chk"><legend>{chk_title}</legend><div id="chk"></div></fieldset>
  <fieldset class="wide"><legend>Відповіді</legend>{ans}</fieldset>
 </form>
 <p id="msg" aria-live="polite" style="margin-top:16px"></p>
 <button id="send" type="button">Надіслати звіт учителю</button><button id="copy" type="button">Скопіювати звіт</button>
 <p class="mute" id="sendhint" style="font-size:15px">Якщо кнопка не спрацює, скопіюйте звіт і надішліть учителю у Viber.</p>
 <div id="out" aria-live="polite"></div>
</div></section>'''

def build(path, title, search, tag, h1, meta, needs, svg, nav, sections, cfg, footer):
    navh = ''.join(f'<a href="#s{i+1}">{i+1}. {n}</a>' for i, n in enumerate(nav))
    needs_h = ''.join(f'<li>{x}</li>' for x in needs)
    doc = f'''<!DOCTYPE html>
<html lang="uk">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title}</title>
<meta name="claude:search" content="{html.escape(search)}">
<script src="../../assets/lessons.js"></script>
<script src="../../assets/gate.js" data-lesson="{cfg['lesson']}"></script>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Rubik:wght@400;500;700;800&display=swap" rel="stylesheet">
<style>{CSS}</style>
</head>
<body>
<header id="hero" class="band"><div class="in">
 <div>
  <span class="tag">{tag}</span>
  <h1>{h1}</h1>
  <p class="meta">{meta}</p>
  <p class="meta" style="margin-bottom:.2em">Знадобиться:</p>
  <ul>{needs_h}</ul>
 </div>
 {svg}
</div></header>
<nav id="nav" class="scroll" aria-label="Кроки"><div>{navh}</div></nav>
{sections}
<footer class="band mute" style="padding-block:24px;font-size:15px"><div class="in">{footer}</div></footer>
{JS.replace('__CFG__', json.dumps(cfg, ensure_ascii=False))}
</body>
</html>
'''
    open(path, 'w').write(doc)
