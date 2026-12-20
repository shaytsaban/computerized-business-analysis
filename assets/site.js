/* Course home page extras: top bar, course route, folding lesson cards, personal progress, cheers, quick questions. */
(function(){
'use strict';
var $=function(s,c){return (c||document).querySelector(s)},$$=function(s,c){return Array.prototype.slice.call((c||document).querySelectorAll(s))};
function el(tag,cls,html){var e=document.createElement(tag);if(cls)e.className=cls;if(html!==undefined)e.innerHTML=html;return e}
var KEY='cba2027a:';
function load(k,d){try{var v=localStorage.getItem(KEY+k);return v?JSON.parse(v):d}catch(e){return d}}
function save(k,v){try{localStorage.setItem(KEY+k,JSON.stringify(v))}catch(e){}}
var calm=matchMedia('(prefers-reduced-motion: reduce)').matches;

/* lessons are read from the page itself, so a new card joins everything automatically */
var lessons=$$('article.lec').map(function(a){
  var sub=$('.lec-head .sub',a).textContent;
  return {a:a,id:a.id,n:$('.lec-n',a).textContent.trim(),title:$('h3',a).textContent.trim(),date:(sub.match(/\d{1,2}\.\d{1,2}\.\d{4}/)||[''])[0]}});
if(!lessons.length)return;
var newest=lessons[lessons.length-1];
var done=load('done',{});

/* ---------- tick beside each material ---------- */
function kindOf(h){
  if(h.indexOf('presentation')>=0)return 'deck';if(h.indexOf('xlsx')>=0)return 'excel';if(h.indexOf('summary')>=0)return 'summary';
  if(h.indexOf('solutions')>=0)return 'solutions';if(h.indexOf('booklet')>=0)return 'drill';return 'video'}
lessons.forEach(function(L){
  L.keys=$$('.links .lk',L.a).filter(function(a){return a.getAttribute('href').charAt(0)!=='#'}).map(function(a){
    var href=a.getAttribute('href'),kind=kindOf(href),key=L.id+':'+kind,row=el('div','lk-row'),t=el('button','tick','<i>✓</i><small>עברתי</small>');
    /* marks saved by address before page numbers could move */
    if(done[href]!==undefined){done[key]=done[href];delete done[href];save('done',done)}
    t.type='button';t.title='סימון: עברתי על זה';t.setAttribute('aria-label','עברתי על: '+$('b',a).textContent);
    a.parentNode.insertBefore(row,a);row.appendChild(a);row.appendChild(t);
    var item={key:key,tick:t};
    function mark(on){done[key]=on?1:0;save('done',done);paint();
      if(!on)return;
      var left=L.keys.length-L.have;
      cheer(t,'marked',left?'עוד '+(left===1?'חומר אחד':left+' חומרים')+' ומפגש '+L.n+' מלא.':'🏆 כל חומרי מפגש '+L.n+' מסומנים. אלופים!',null,!left)}
    t.addEventListener('click',function(){mark(!done[key])});
    a.addEventListener('click',function(){cheer(a,kind,'',done[key]?null:function(){mark(true)})});
    return item})});

/* ---------- a sweet word when a student opens study material ---------- */
var CHEERS={
  deck:['איזה כיף שבאתם!','לוחצים, מנסים, טועים ומתקנים. ככה Excel נכנס לאצבעות.'],
  excel:['ידיים על המקלדת!','נוסחה שכותבים לבד נזכרת הרבה יותר מנוסחה שרק קוראים.'],
  summary:['חזרה קטנה, שקט גדול','עשר דקות של סיכום היום חוסכות הרבה לפני הבחינה.'],
  drill:['זמן לתרגל, אתם על זה','קודם מנסים לבד. גם ניחוש מנומק הוא התחלה מצוינת.'],
  solutions:['בודקים את עצמכם, יפה','טעות שמבינים היום היא נקודה שמרוויחים בבחינה.'],
  video:['צפייה נעימה ☕','מותר לעצור, לחזור אחורה ולנסות בגיליון תוך כדי.'],
  marked:['כל הכבוד!','עוד צעד קטן בדרך לבחינה.']};
var toast=el('div','cheer'),toastT=0,away=false;
toast.setAttribute('role','status');document.body.appendChild(toast);
function hideToast(){clearTimeout(toastT);away=false;toast.classList.remove('show')}
function countDown(){clearTimeout(toastT);toastT=setTimeout(hideToast,8000)}
/* materials open in a new tab, so the card and confetti wait for the student to come back */
document.addEventListener('visibilitychange',function(){
  if(!toast.classList.contains('show'))return;
  if(document.hidden){away=true;clearTimeout(toastT)}
  else if(away){away=false;pop_in();burst(toast);countDown()}});
function pop_in(){toast.classList.remove('show');void toast.offsetWidth;toast.classList.add('show')}
function burst(from){
  if(calm)return;
  var r=from.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2;
  ['✓','fx','Σ','⭐','💚','=','✨','%','✓','⭐','💚','✨'].forEach(function(c,i,all){
    var b=el('i','bit',c),a=Math.PI*2*i/all.length,d=60+Math.random()*60;
    b.style.left=x+'px';b.style.top=y+'px';
    b.style.setProperty('--x',Math.cos(a)*d+'px');b.style.setProperty('--y',(Math.sin(a)*d-30)+'px');
    b.addEventListener('animationend',function(){b.parentNode.removeChild(b)});
    document.body.appendChild(b)})}
function cheer(from,kind,extra,onDone,big){
  var c=CHEERS[kind];hidePop();
  if(kind==='deck'&&innerWidth<=760&&innerHeight>innerWidth)extra='📱 במצגת נוח יותר כשהטלפון לרוחב.';
  toast.innerHTML='<div class="buddy'+(big?' big':'')+'" aria-hidden="true"><i></i><i></i><u></u></div><div><b>'+c[0]+'</b><p>'+c[1]+'</p>'+(extra?'<small>'+extra+'</small>':'')+(onDone?'<button type="button" class="did">סיימתי, לסמן ✓</button>':'')+'</div><button type="button" class="x" aria-label="סגירה">×</button>';
  $('.x',toast).addEventListener('click',hideToast);
  if(onDone)$('.did',toast).addEventListener('click',onDone);
  pop_in();burst(from);if(big&&!calm)setTimeout(function(){burst(toast)},350);
  countDown()}
$$('.booklet,.solutions .btn2,.rechead a,.links a[href^="#recording"]').forEach(function(a){
  a.addEventListener('click',function(){var h=a.getAttribute('href');cheer(a,a.closest('.rec')||h.charAt(0)==='#'?'video':kindOf(h),'',null)})});

/* ---------- folding cards ---------- */
function setOpen(L,on){L.a.classList.toggle('open',on);L.btn.setAttribute('aria-expanded',on)}
var openSet=load('open',null);
/* a lesson the visitor has not met yet opens even if older cards were folded */
if(openSet&&load('newest','')!==newest.id)openSet.push(newest.id);
save('newest',newest.id);
function saveOpen(){save('open',lessons.filter(function(x){return x.a.classList.contains('open')}).map(function(x){return x.id}))}
if(openSet)save('open',openSet);
lessons.forEach(function(L){
  var head=$('.lec-head',L.a),h3=$('h3',head),fold=el('div','fold'),inner=el('div');
  while(head.nextSibling)inner.appendChild(head.nextSibling);
  fold.appendChild(inner);L.a.appendChild(fold);
  var btn=el('button','ttl');btn.type='button';
  while(h3.firstChild)btn.appendChild(h3.firstChild);
  h3.appendChild(btn);L.btn=btn;
  var tg=el('div','tg',(L===newest?'<span class="new-tag">המפגש האחרון</span>':'')+'<div class="ring" title="ההתקדמות שלי במפגש"><span></span></div><div class="chev" aria-hidden="true"></div>');
  head.appendChild(tg);L.ring=$('.ring',tg);
  head.addEventListener('click',function(){setOpen(L,!L.a.classList.contains('open'));saveOpen()});
  setOpen(L,openSet?openSet.indexOf(L.id)>=0:L===newest)});
function reveal(hash){
  var id=(hash||'').replace('#','');if(!id)return;
  var t=document.getElementById(id);if(!t)return;
  var L=lessons.filter(function(x){return x.a===t||x.a.contains(t)})[0];
  if(L){setOpen(L,true);L.a.classList.add('in');setTimeout(function(){t.scrollIntoView({behavior:'smooth'})},L.a===t?30:420)}}
document.addEventListener('click',function(e){var a=e.target.closest('a[href^="#"]');if(a){reveal(a.getAttribute('href'));closeMenu()}});
addEventListener('hashchange',function(){reveal(location.hash)});

/* ---------- top bar with lessons menu ---------- */
var nav=el('nav','nav','<div class="in"><a class="brand l" href="#top"><i>fx</i><span></span></a>'+
  '<div class="dd"><button type="button" class="l" aria-haspopup="true" aria-expanded="false"><i class="ic m">📚</i>מפגשים</button><div class="menu">'+
  lessons.map(function(L){return '<a href="#'+L.id+'" data-id="'+L.id+'"><span class="n">'+L.n+'</span><span><b>'+L.title+'</b><small>'+L.date+'</small></span><span class="pc"></span></a>'}).join('')+
  '</div></div><a class="l road" href="#route">מסלול הקורס</a><a class="l" href="#books"><i class="ic m">📘</i>חוברות</a>'+
  '<button type="button" class="l m mq"><i class="ic">⚡</i>שאלה</button><button type="button" class="l m mp"><i class="ic">📈</i>שלי</button></div><div class="bar"></div>');
nav.setAttribute('aria-label','ניווט באתר');
document.body.appendChild(nav);document.body.id=document.body.id||'top';
var dd=$('.dd',nav),ddb=$('button',dd);
function closeMenu(){dd.classList.remove('open');ddb.setAttribute('aria-expanded','false')}
ddb.addEventListener('click',function(e){e.stopPropagation();var on=dd.classList.toggle('open');ddb.setAttribute('aria-expanded',on)});
document.addEventListener('click',function(e){if(!dd.contains(e.target))closeMenu()});
/* the brand reads as a title on a wide screen and as a way back up on a phone */
var phone=matchMedia('(max-width:760px)');
function brandText(){$('.brand span',nav).textContent=phone.matches?'למעלה':'ניתוח מידע עסקי'}
brandText();if(phone.addEventListener)phone.addEventListener('change',brandText);
document.addEventListener('keydown',function(e){if(e.key==='Escape'){closeMenu();hidePop();hideToast()}});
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
  '<button type="button" class="fab tipb" title="טיפ או שאלה מהירה" aria-label="טיפ או שאלה מהירה">💡<span class="hint" aria-hidden="true">שאלה מהירה?</span></button>'+
  '<div class="pop" role="status" aria-live="polite"></div>');
document.body.appendChild(dock);
var pop=$('.pop',dock),upb=$('.up',dock),tipb=$('.tipb',dock),meRing=$('.me .ring',dock),popKind='';
upb.addEventListener('click',function(){scrollTo({top:0,behavior:'smooth'})});
function hidePop(){pop.classList.remove('show');popKind=''}
function showPop(kind,title,body,cls){
  hideToast();tipb.classList.remove('nudge');
  popKind=kind;pop.className='pop show'+(cls?' '+cls:'');
  pop.innerHTML='<h5>'+title+'<button type="button" aria-label="סגירה">×</button></h5>'+body;
  $('h5 button',pop).addEventListener('click',hidePop)}
var TIPS=[
  'בזמן כתיבת נוסחה, <code>F4</code> מוסיף להפניה את הסימן <code>$</code>. בחלק מהמחשבים: <code>fn+F4</code>.',
  'טעיתם? <code>Ctrl+Z</code> מבטל את הפעולה האחרונה. במחשב Mac: <code>Cmd+Z</code>.',
  'טווח כותבים עם נקודתיים: <code>=SUM(A1:A10)</code>. לעומת זאת <code>=A1+A10</code> מחבר רק את שני התאים האלה.',
  'תאריך הוא מספר, ולכן <code>COUNT</code> סופרת אותו. טקסט היא לא סופרת.',
  'בתא עזר לתנאי כותבים את הסימן לפני המספר: <code>&gt;=60</code>.',
  'לפני מיון לא מסמנים עמודה לבד. קליק על תא אחד בטבלה מספיק.'];
/* [lesson, claim, is it true, explanation] */
var QUIZ=[
  [1,'נוסחה ב Excel מתחילה בסימן =',true,'בלי הסימן = התוכן נשמר כטקסט או כמספר.'],
  [1,'בזמן הקלדה בתא, ESC מבטל את ההזנה.',true,'התא חוזר למה שהיה בו קודם.'],
  [1,'גוררים שורה אחת למטה נוסחה שמפנה ל A1, וההפניה נשארת A1.',false,'זו הפניה יחסית, ולכן היא הופכת ל A2.'],
  [1,'בכתובת תא כותבים קודם את מספר השורה ואז את אות העמודה.',false,'קודם האות ואז המספר, למשל B3.'],
  [2,'הצגת מספר בלי ספרות אחרי הנקודה משנה את הערך שבתא.',false,'עיצוב משנה את המראה בלבד. הערך המלא נשאר בתא.'],
  [2,'כשגוררים נוסחה למטה בלבד, B$1 נשאר על שורה 1.',true,'הסימן $ שלפני המספר מקבע את השורה.'],
  [2,'הסימנים #### בתא יכולים להופיע כשהעמודה צרה מדי למספר.',true,'מרחיבים את העמודה והמספר מופיע.'],
  [2,'Excel שומר תאריך כמספר.',true,'לכן אפשר לחסר תאריכים ולקבל מספר ימים.'],
  [3,'בסינון, השורות שלא עומדות בתנאי נמחקות.',false,'הן מוסתרות, וניקוי המסנן מחזיר אותן.'],
  [3,'מיון משנה את הנתונים עצמם ולא רק את הסדר.',false,'הנתונים נשארים, ומשתנה רק סדר השורות.'],
  [3,'לפני מיון של טבלה רציפה מספיק לעמוד על תא אחד בתוכה.',true,'Excel מזהה את הטבלה וממיין שורות שלמות.'],
  [3,'אפשר למיין לפי מחלקה, ובתוך כל מחלקה לפי שכר.',true,'מוסיפים רמת מיון שנייה.'],
  [4,'COUNTA סופרת גם תא שיש בו רווח.',true,'רווח הוא תוכן, ולכן התא אינו ריק.'],
  [4,'AVERAGE מתחשבת בתא ריק כאילו יש בו 0.',false,'תא ריק לא נכנס לסכום ולא למכנה.'],
  [4,'COUNTIF מקבלת שני ארגומנטים: טווח ותנאי.',true,'למשל: כמה תאים בטווח שווים ל״מכירות״.'],
  [4,'COUNT סופרת תאים שיש בהם טקסט.',false,'COUNT סופרת מספרים בלבד. את כל מה שאינו ריק סופרת COUNTA.']];
var missed=load('missed',[]),seen=load('seen',{}),turn=load('turn',0);
/* questions missed before come back first, otherwise the least seen one */
function pickQuiz(lesson,not){
  var pool=QUIZ.map(function(q,i){return i}).filter(function(i){return !lesson||QUIZ[i][0]===lesson});
  if(!pool.length)return -1;
  var rest=pool.filter(function(i){return i!==not});if(rest.length)pool=rest;
  pool.sort(function(a,b){return (missed.indexOf(b)>=0)-(missed.indexOf(a)>=0)||(seen[a]||0)-(seen[b]||0)});
  return pool[0]}
function quizCard(lesson,not){
  var i=pickQuiz(lesson,not);if(i<0)return;
  var q=QUIZ[i];seen[i]=(seen[i]||0)+1;save('seen',seen);
  showPop('quiz','⚡ שאלה מהירה · מפגש '+q[0],'<p>'+q[1]+'</p><div class="acts"><button type="button" data-a="1">נכון</button><button type="button" data-a="0">לא נכון</button><button type="button" data-next>הבא</button></div>','q');
  var answered=false;
  $$('[data-a]',pop).forEach(function(b){b.addEventListener('click',function(){
    if(answered)return;answered=true;
    var ok=(b.getAttribute('data-a')==='1')===q[2];
    b.classList.add(ok?'ok':'no');
    missed=missed.filter(function(x){return x!==i});if(!ok)missed.push(i);save('missed',missed);
    var an=pop.appendChild(el('div','ans'));
    an.innerHTML='<b>'+(ok?'✅ צדקתם.':'❌ לא הפעם.')+'</b> המשפט '+(q[2]?'נכון':'לא נכון')+'. '+q[3]+' <a href="#lecture-'+q[0]+'">למפגש '+q[0]+'</a>'})});
  $('[data-next]',pop).addEventListener('click',function(){quizCard(lesson,i)})}
function tipCard(){
  var i=turn%TIPS.length;turn++;save('turn',turn);
  showPop('tip','💡 טיפ מהקורס','<p>'+TIPS[i]+'</p><div class="acts"><button type="button" data-next>שאלה מהירה</button></div>');
  $('[data-next]',pop).addEventListener('click',function(){quizCard(0)})}
tipb.addEventListener('click',function(){if(popKind==='tip'||popKind==='quiz'){hidePop();return}tipCard()});
$('.mq',nav).addEventListener('click',function(){if(popKind==='quiz'){hidePop();return}quizCard(0)});
$('.mp',nav).addEventListener('click',function(){if(popKind==='me'){hidePop();return}progressCard()});
/* a quick question button inside every lesson that has questions */
lessons.forEach(function(L){
  var links=$('.links',L.a),n=Number(L.n);if(!links||pickQuiz(n)<0)return;
  var b=el('button','quick','⚡ שאלה מהירה על מפגש '+n);b.type='button';links.appendChild(b);
  b.addEventListener('click',function(){quizCard(n)})});

function progressCard(){
  var rows=lessons.map(function(L){return '<div>מפגש '+L.n+': <b>'+L.have+'</b> מתוך '+L.keys.length+'</div>'}).join('');
  showPop('me','📈 ההתקדמות שלי','<p>'+rows+'</p><div class="ans">הכפתור "עברתי" ליד כל חומר מסמן שסיימתם אותו. הסימון נשמר בדפדפן הזה בלבד.</div><div class="acts"><button type="button" class="quiet" data-clear>איפוס</button></div>');
  $('[data-clear]',pop).addEventListener('click',function(){done={};save('done',done);paint();progressCard()})}
$('.me',dock).addEventListener('click',function(){if(popKind==='me'){hidePop();return}progressCard()});

function paint(){
  var all=0,got=0;
  lessons.forEach(function(L){
    L.have=0;L.keys.forEach(function(k){var on=!!done[k.key];if(on)L.have++;k.tick.setAttribute('aria-pressed',on)});
    var p=L.keys.length?Math.round(100*L.have/L.keys.length):0;all+=L.keys.length;got+=L.have;
    if(L.ring){L.ring.style.setProperty('--p',p);L.ring.firstChild.textContent=p+'%'}
    $('a[data-id="'+L.id+'"] .pc',nav).textContent=p?p+'%':''});
  var t=all?Math.round(100*got/all):0;meRing.style.setProperty('--p',t);meRing.firstChild.textContent=t+'%'}
paint();

/* ---------- a small live sheet in the hero: pick a function, click a number ---------- */
var heroWrap=$('.hero .wrap');
if(heroWrap){
  var V=[120,85,140,95];
  var F=[
    ['SUM','=SUM(B1:B4)','מחברת את כל המספרים בטווח.',function(){return V.reduce(function(a,b){return a+b},0)}],
    ['AVERAGE','=AVERAGE(B1:B4)','ממוצע: הסכום חלקי כמות המספרים.',function(){return Math.round(V.reduce(function(a,b){return a+b},0)/V.length*100)/100}],
    ['MAX','=MAX(B1:B4)','המספר הגדול ביותר בטווח.',function(){return Math.max.apply(null,V)}],
    ['MIN','=MIN(B1:B4)','המספר הקטן ביותר בטווח.',function(){return Math.min.apply(null,V)}],
    ['COUNTIF','=COUNTIF(B1:B4,">100")','סופרת כמה תאים עומדים בתנאי, כאן: מעל 100.',function(){return V.filter(function(v){return v>100}).length}]];
  var mini=el('div','mini',
    '<div class="fx"><i>fx</i><span></span></div>'+
    V.map(function(v,i){return '<div class="r"><span>'+(i+1)+'</span><span></span><button type="button" title="לחיצה מוסיפה 10" aria-label="תא B'+(i+1)+', לחיצה מוסיפה 10">'+v+'</button></div>'}).join('')+
    '<div class="r"><span>5</span><span></span><output></output></div>'+
    '<div class="chips">'+F.map(function(f,i){return '<button type="button" data-f="'+i+'">'+f[0]+'</button>'}).join('')+'</div>'+
    '<p class="def"></p><p class="try">לחצו על מספר או על פונקציה</p>');
  heroWrap.appendChild(mini);
  var fx=$('.fx span',mini),cells=$$('.r>button',mini),out=$('output',mini),def=$('.def',mini),chips=$$('.chips button',mini),cur=0,typeT=0,nextT=0,mine=false;
  var result=function(){out.textContent=F[cur][3]();out.className='res'};
  var run=function(k,now){
    clearInterval(typeT);clearTimeout(nextT);cur=k%F.length;var f=F[cur],i=0;
    chips.forEach(function(c,j){c.setAttribute('aria-pressed',j===cur)});def.textContent=f[2];
    out.textContent='';out.className='';cells.forEach(function(c){c.className=''});
    var finish=function(){cells.forEach(function(c){c.className='hl'});
      nextT=setTimeout(function(){result();if(!mine)nextT=setTimeout(function(){run(cur+1)},3400)},now?120:600)};
    if(calm||now){fx.textContent=f[1];finish();return}
    typeT=setInterval(function(){fx.textContent=f[1].slice(0,++i);if(i>=f[1].length){clearInterval(typeT);finish()}},70)};
  chips.forEach(function(c,j){c.addEventListener('click',function(){mine=true;run(j)})});
  cells.forEach(function(c,i){c.addEventListener('click',function(){
    mine=true;V[i]=V[i]>=190?V[i]-150:V[i]+10;c.textContent=V[i];run(cur,true)})});
  if(calm){mine=true}run(0)}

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
/* after a while the lamp wiggles with a small label; nothing opens over the page by itself */
setTimeout(function(){if(!popKind)tipb.classList.add('nudge');setTimeout(function(){tipb.classList.remove('nudge')},6000)},12000);
})();
