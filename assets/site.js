/* Course home page extras: top bar, course route, folding lesson cards, personal progress, side tips. */
(function(){
'use strict';
var $=function(s,c){return (c||document).querySelector(s)},$$=function(s,c){return Array.prototype.slice.call((c||document).querySelectorAll(s))};
function el(tag,cls,html){var e=document.createElement(tag);if(cls)e.className=cls;if(html!==undefined)e.innerHTML=html;return e}
var KEY='cba2027a:';
function load(k,d){try{var v=localStorage.getItem(KEY+k);return v?JSON.parse(v):d}catch(e){return d}}
function save(k,v){try{localStorage.setItem(KEY+k,JSON.stringify(v))}catch(e){}}

/* lessons are read from the page itself, so a new card joins everything automatically */
var lessons=$$('article.lec').map(function(a){
  var sub=$('.lec-head .sub',a).textContent;
  return {a:a,id:a.id,n:$('.lec-n',a).textContent.trim(),title:$('h3',a).textContent.trim(),date:(sub.match(/\d{1,2}\.\d{1,2}\.\d{4}/)||[''])[0]}});
if(!lessons.length)return;
var newest=lessons[lessons.length-1];
var done=load('done',{});

/* ---------- tick beside each material ---------- */
lessons.forEach(function(L){
  L.keys=$$('.links .lk',L.a).filter(function(a){return a.getAttribute('href').charAt(0)!=='#'}).map(function(a){
    var key=a.getAttribute('href'),row=el('div','lk-row'),t=el('button','tick','✓');
    t.type='button';t.title='סימון: עברתי על זה';t.setAttribute('aria-label','סימון שעברתי על: '+$('b',a).textContent);
    a.parentNode.insertBefore(row,a);row.appendChild(a);row.appendChild(t);
    t.addEventListener('click',function(){done[key]=!done[key];save('done',done);paint()});
    a.addEventListener('click',function(){done[key]=1;save('done',done);paint()});
    return {key:key,tick:t}})});

/* ---------- folding cards ---------- */
function setOpen(L,on){L.a.classList.toggle('open',on);L.head.setAttribute('aria-expanded',on)}
var openSet=load('open',null);
lessons.forEach(function(L){
  var head=$('.lec-head',L.a),fold=el('div','fold'),inner=el('div');
  while(head.nextSibling)inner.appendChild(head.nextSibling);
  fold.appendChild(inner);L.a.appendChild(fold);L.head=head;
  var tg=el('div','tg',(L===newest?'<span class="new-tag">המפגש האחרון</span>':'')+'<div class="ring" title="ההתקדמות שלי במפגש"><span></span></div><div class="chev"></div>');
  head.appendChild(tg);L.ring=$('.ring',tg);
  head.setAttribute('role','button');head.tabIndex=0;
  function flip(){setOpen(L,!L.a.classList.contains('open'));save('open',lessons.filter(function(x){return x.a.classList.contains('open')}).map(function(x){return x.id}))}
  head.addEventListener('click',flip);
  head.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();flip()}});
  setOpen(L,openSet?openSet.indexOf(L.id)>=0:L===newest)});
function reveal(hash){
  var id=(hash||'').replace('#','');if(!id)return;
  var t=document.getElementById(id);if(!t)return;
  var L=lessons.filter(function(x){return x.a===t||x.a.contains(t)})[0];
  if(L){setOpen(L,true);L.a.classList.add('in');setTimeout(function(){t.scrollIntoView({behavior:'smooth'})},L.a===t?30:420)}}
document.addEventListener('click',function(e){var a=e.target.closest('a[href^="#"]');if(a){reveal(a.getAttribute('href'));closeMenu()}});
addEventListener('hashchange',function(){reveal(location.hash)});

/* ---------- top bar with lessons menu ---------- */
var nav=el('nav','nav','<div class="in"><a class="brand l" href="#top"><i>fx</i><span>ניתוח מידע עסקי</span></a>'+
  '<div class="dd"><button type="button" class="l" aria-haspopup="true" aria-expanded="false">מפגשים ▾</button><div class="menu">'+
  lessons.map(function(L){return '<a href="#'+L.id+'" data-id="'+L.id+'"><span class="n">'+L.n+'</span><span><b>'+L.title+'</b><small>'+L.date+'</small></span><span class="pc"></span></a>'}).join('')+
  '</div></div><a class="l" href="#route">מסלול הקורס</a><a class="l" href="#books">החוברות</a></div><div class="bar"></div>');
nav.setAttribute('aria-label','ניווט באתר');
document.body.appendChild(nav);document.body.id=document.body.id||'top';
var dd=$('.dd',nav),ddb=$('button',dd);
function closeMenu(){dd.classList.remove('open');ddb.setAttribute('aria-expanded','false')}
ddb.addEventListener('click',function(e){e.stopPropagation();var on=dd.classList.toggle('open');ddb.setAttribute('aria-expanded',on)});
document.addEventListener('click',function(e){if(!dd.contains(e.target))closeMenu()});
document.addEventListener('keydown',function(e){if(e.key==='Escape'){closeMenu();hidePop()}});
var booklet=$('.booklet');if(booklet)booklet.id='books';

/* ---------- course route ---------- */
var sec=$('#lectures');
var route=el('div','route',
  '<h2>מסלול הקורס<small>'+lessons.length+' מפגשים באתר · לחיצה על תחנה פותחת את המפגש</small></h2><div class="stops">'+
  lessons.map(function(L){return '<div class="stop done'+(L===newest?' now':'')+'"><a href="#'+L.id+'"><i>'+L.n+'</i><b>'+L.title+'</b><small>'+L.date+'</small></a></div>'}).join('')+
  '<div class="stop"><i>+</i><b>בהמשך הסמסטר</b><small>יתווסף אחרי כל מפגש</small></div></div>');
route.id='route';sec.parentNode.insertBefore(route,sec);

/* ---------- side dock: my progress, back to top, a tip or a quick question ---------- */
var dock=el('div','dock',
  '<button type="button" class="fab up" title="לראש העמוד" aria-label="לראש העמוד">↑</button>'+
  '<button type="button" class="fab me" title="ההתקדמות שלי" aria-label="ההתקדמות שלי"><span class="ring"><span></span></span></button>'+
  '<button type="button" class="fab tipb" title="טיפ או שאלה מהירה" aria-label="טיפ או שאלה מהירה">💡</button>'+
  '<div class="pop" role="status" aria-live="polite"></div>');
document.body.appendChild(dock);
var pop=$('.pop',dock),upb=$('.up',dock),meRing=$('.me .ring',dock),popKind='';
upb.addEventListener('click',function(){scrollTo({top:0,behavior:'smooth'})});
function hidePop(){pop.classList.remove('show');popKind=''}
function showPop(kind,title,body,cls){
  popKind=kind;pop.className='pop show'+(cls?' '+cls:'');
  pop.innerHTML='<h5>'+title+'<button type="button" aria-label="סגירה">×</button></h5>'+body;
  $('h5 button',pop).addEventListener('click',function(){hidePop();if(kind!=='me')save('quiet',1)})}
var TIPS=[
  'בזמן כתיבת נוסחה, <code>F4</code> מוסיף את סימני ה-<code>$</code> להפניה. בחלק מהמחשבים: <code>fn+F4</code>.',
  'טעיתם? <code>Ctrl+Z</code> מבטל את הפעולה האחרונה. ב-Mac: <code>Cmd+Z</code>.',
  'טווח כותבים עם נקודתיים: <code>=SUM(A1:A10)</code>. הסימן <code>+</code> מחבר רק את שני הקצוות.',
  'תאריך הוא מספר, ולכן <code>COUNT</code> סופרת אותו. טקסט היא לא סופרת.',
  'בתא עזר לתנאי כותבים את הסימן לפני המספר: <code>&gt;=60</code>.',
  'לפני מיון לא מסמנים עמודה לבד. קליק על תא אחד בטבלה מספיק.'];
var QUIZ=[
  ['COUNTA סופרת גם תא שיש בו רווח.',true,'נכון. רווח הוא תוכן, ולכן התא אינו ריק.'],
  ['AVERAGE מתחשבת בתא ריק כאילו יש בו 0.',false,'לא. תא ריק לא נכנס לסכום ולא למכנה.'],
  ['בסינון, השורות שלא עומדות בתנאי נמחקות.',false,'לא. הן מוסתרות, וניקוי המסנן מחזיר אותן.'],
  ['כשגוררים נוסחה למטה בלבד, B$1 נשאר על שורה 1.',true,'נכון. ה-$ שלפני המספר מקבע את השורה.'],
  ['COUNTIF מקבלת שני ארגומנטים: טווח ותנאי.',true,'נכון. למשל: כמה תאים בטווח שווים ל״מכירות״.'],
  ['מיון משנה את הנתונים עצמם ולא רק את הסדר.',false,'לא. הנתונים נשארים, ומשתנה רק סדר השורות.']];
var turn=load('turn',0);
function nextCard(){
  var i=Math.floor(turn/2),quiz=turn%2===1;turn++;save('turn',turn);
  if(!quiz){showPop('tip','💡 טיפ מהקורס','<p>'+TIPS[i%TIPS.length]+'</p><div class="acts"><button type="button" data-next>הבא</button></div>');}
  else{var q=QUIZ[i%QUIZ.length];
    showPop('quiz','⚡ שאלה מהירה','<p>'+q[0]+'</p><div class="acts"><button type="button" data-a="1">נכון</button><button type="button" data-a="0">לא נכון</button><button type="button" data-next>הבא</button></div>','q');
    $$('[data-a]',pop).forEach(function(b){b.addEventListener('click',function(){
      var ok=(b.getAttribute('data-a')==='1')===q[1];
      $$('[data-a]',pop).forEach(function(x){x.classList.remove('ok','no')});b.classList.add(ok?'ok':'no');
      var an=$('.ans',pop)||pop.appendChild(el('div','ans'));an.textContent=(ok?'✅ ':'❌ ')+q[2]})})}
  var n=$('[data-next]',pop);if(n)n.addEventListener('click',nextCard)}
$('.tipb',dock).addEventListener('click',function(){if(popKind==='tip'||popKind==='quiz'){hidePop();return}save('quiet',0);nextCard()});
function progressCard(){
  var rows=lessons.map(function(L){return '<div>מפגש '+L.n+': <b>'+L.have+'</b> מתוך '+L.keys.length+'</div>'}).join('');
  showPop('me','📈 ההתקדמות שלי','<p>'+rows+'</p><div class="ans">ה-✓ ליד כל חומר מסמן שעברתם עליו. הסימון נשמר בדפדפן הזה בלבד.</div><div class="acts"><button type="button" class="quiet" data-clear>איפוס</button></div>');
  $('[data-clear]',pop).addEventListener('click',function(){done={};save('done',done);paint();progressCard()})}
$('.me',dock).addEventListener('click',function(){if(popKind==='me'){hidePop();return}progressCard()});

function paint(){
  var all=0,got=0;
  lessons.forEach(function(L){
    L.have=0;L.keys.forEach(function(k){var on=!!done[k.key];if(on)L.have++;k.tick.setAttribute('aria-pressed',on)});
    var p=L.keys.length?Math.round(100*L.have/L.keys.length):0;all+=L.keys.length;got+=L.have;
    L.ring.style.setProperty('--p',p);L.ring.firstChild.textContent=p+'%';
    $('a[data-id="'+L.id+'"] .pc',nav).textContent=p?p+'%':''});
  var t=all?Math.round(100*got/all):0;meRing.style.setProperty('--p',t);meRing.firstChild.textContent=t+'%'}
paint();

/* ---------- a small live formula in the hero ---------- */
var heroWrap=$('.hero .wrap');
if(heroWrap){
  var mini=el('div','mini'),V=[120,85,140,95];
  mini.setAttribute('aria-hidden','true');
  mini.innerHTML='<div class="fx"><i>fx</i><span></span></div>'+V.concat(['']).map(function(v,i){return '<div class="r"><span>'+(i+1)+'</span><span></span><span>'+v+'</span></div>'}).join('');
  heroWrap.appendChild(mini);
  var fx=$('.fx span',mini),cells=$$('.r span:last-child',mini),out=cells[4];
  var F=[['=SUM(B1:B4)','440'],['=AVERAGE(B1:B4)','110'],['=MAX(B1:B4)','140'],['=COUNTIF(B1:B4,">100")','2']];
  var still=matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(still){fx.textContent=F[0][0];out.textContent=F[0][1];out.className='res'}
  else (function run(k){
    var f=F[k%F.length],i=0;out.textContent='';out.className='';cells.slice(0,4).forEach(function(c){c.className=''});
    var type=setInterval(function(){
      fx.textContent=f[0].slice(0,++i);
      if(i>=f[0].length){clearInterval(type);cells.slice(0,4).forEach(function(c){c.className='hl'});
        setTimeout(function(){out.textContent=f[1];out.className='res'},600);
        setTimeout(function(){run(k+1)},3400)}},85)})(0)}

/* ---------- scrolling ---------- */
var bar=$('.bar',nav),ticking=false;
function onScroll(){
  ticking=false;var y=scrollY,h=document.documentElement.scrollHeight-innerHeight;
  nav.classList.toggle('show',y>220);upb.classList.toggle('show',y>600);if(y<=220)closeMenu();
  bar.style.width=(h>0?Math.min(100,100*y/h):0)+'%';
  var cur=null;lessons.forEach(function(L){if(L.a.getBoundingClientRect().top<innerHeight*.45)cur=L});
  $$('.menu a',nav).forEach(function(a){a.classList.toggle('cur',!!cur&&a.getAttribute('data-id')===cur.id)})}
addEventListener('scroll',function(){if(!ticking){ticking=true;requestAnimationFrame(onScroll)}},{passive:true});
onScroll();
if('IntersectionObserver' in window){
  var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{rootMargin:'0px 0px -8% 0px'});
  $$('.solutions,.route,article.lec,.soon').forEach(function(x){x.classList.add('rv');io.observe(x)})}
if(location.hash)reveal(location.hash);
/* one gentle tip after a while, unless the visitor closed one before */
if(!load('quiet',0))setTimeout(function(){if(!popKind)nextCard()},12000);
})();
