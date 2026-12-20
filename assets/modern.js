/* Search across the course, light and dark theme, and a soft light that follows the pointer. */
(function(){
'use strict';
var $=function(s,c){return (c||document).querySelector(s)},$$=function(s,c){return Array.prototype.slice.call((c||document).querySelectorAll(s))};
function el(tag,cls,html){var e=document.createElement(tag);if(cls)e.className=cls;if(html!==undefined)e.innerHTML=html;return e}
var root=document.documentElement,meta=$('.hero .meta'),nav=$('.nav .in');

/* ---------- theme ---------- */
var themeBtns=[];
function dark(){return root.getAttribute('data-theme')==='dark'}
function paintTheme(){
  themeBtns.forEach(function(b){b.firstChild.textContent=dark()?'☀️':'🌙';b.setAttribute('aria-label',dark()?'מעבר לתצוגה בהירה':'מעבר לתצוגה כהה');b.title=b.getAttribute('aria-label')});
  var m=$('meta[name="theme-color"]');if(m)m.content=dark()?'#0a1122':'#0f1b33'}
function flip(){
  var t=dark()?'light':'dark';root.setAttribute('data-theme',t);
  try{localStorage.setItem('cba2027a:theme',JSON.stringify(t))}catch(e){}
  paintTheme()}
function themeButton(cls){var b=el('button',cls,'<span></span>');b.type='button';b.addEventListener('click',flip);themeBtns.push(b);return b}

/* ---------- search: lessons, topics and materials, read from the page itself ---------- */
var items=[];
$$('article.lec').forEach(function(a){
  var n=$('.lec-n',a).textContent.trim(),title=$('h3',a).textContent.trim();
  items.push({t:'מפגש '+n+': '+title,d:$('.sub',a).textContent,s:'',lec:a,node:a});
  $$('.learn li',a).forEach(function(li){
    items.push({t:$('b',li).textContent.replace(/\.$/,''),d:li.textContent.slice($('b',li).textContent.length).trim(),s:'מפגש '+n,lec:a,node:li})});
  $$('.links a.lk',a).forEach(function(l){
    if(l.getAttribute('href').charAt(0)==='#')return;
    items.push({t:$('b',l).textContent+' · מפגש '+n,d:$('.d',l).textContent,s:'קובץ',link:l})})});

var box=el('dialog','find','<div class="findin"><input type="search" placeholder="מה מחפשים? למשל COUNTIF, מיון, קיבוע" aria-label="חיפוש באתר" autocomplete="off"><button type="button" class="x" aria-label="סגירה">×</button></div><div class="chipsrow"></div><ul></ul>');
box.setAttribute('aria-label','חיפוש באתר');document.body.appendChild(box);
var input=$('input',box),list=$('ul',box),hits=[],at=0;
['SUM','COUNTIF','AVERAGE','מיון','סינון','קיבוע','תאריך'].forEach(function(w){
  var b=el('button','',w);b.type='button';$('.chipsrow',box).appendChild(b);
  b.addEventListener('click',function(){input.value=w;search();input.focus()})});
function esc(s){return s.replace(/&/g,'&amp;').replace(/</g,'&lt;')}
function mark(s,q){
  var i=q?s.toLowerCase().indexOf(q):-1;
  return i<0?esc(s):esc(s.slice(0,i))+'<mark>'+esc(s.slice(i,i+q.length))+'</mark>'+esc(s.slice(i+q.length))}
function search(){
  var q=input.value.trim().toLowerCase();at=0;
  hits=q?items.filter(function(x){return (x.t+' '+x.d).toLowerCase().indexOf(q)>=0}).slice(0,12):items.filter(function(x){return x.lec&&x.node===x.lec});
  list.innerHTML=hits.length?hits.map(function(x,i){
    var k=q?Math.max(0,x.d.toLowerCase().indexOf(q)-35):0;
    return '<li><button type="button" data-i="'+i+'"'+(i===at?' class="on"':'')+'><b>'+mark(x.t,q)+(x.s?' <em>'+x.s+'</em>':'')+'</b><small>'+(k?'…':'')+mark(x.d.slice(k,k+110),q)+'</small></button></li>'}).join(''):'<li class="none">לא נמצאה תוצאה. אפשר לנסות שם של פונקציה או נושא.</li>';
}
function go(i){
  var x=hits[i];if(!x)return;box.close();
  if(x.link){x.link.click();return}
  if(!x.lec.classList.contains('open'))$('.lec-head',x.lec).click();
  x.lec.classList.add('in');
  setTimeout(function(){
    x.node.scrollIntoView({behavior:'smooth',block:x.node===x.lec?'start':'center'});
    x.node.classList.add('flash');setTimeout(function(){x.node.classList.remove('flash')},2600)},440)}
input.addEventListener('input',search);
input.addEventListener('keydown',function(e){
  if(e.key==='Enter'){e.preventDefault();go(at);return}
  if(e.key!=='ArrowDown'&&e.key!=='ArrowUp')return;
  e.preventDefault();if(!hits.length)return;
  at=(at+(e.key==='ArrowDown'?1:-1)+hits.length)%hits.length;
  $$('button[data-i]',list).forEach(function(b,j){b.classList.toggle('on',j===at);if(j===at)b.scrollIntoView({block:'nearest'})})});
list.addEventListener('click',function(e){var b=e.target.closest('button[data-i]');if(b)go(Number(b.getAttribute('data-i')))});
$('.x',box).addEventListener('click',function(){box.close()});
box.addEventListener('click',function(e){if(e.target===box)box.close()});
function openFind(){if(box.open||!box.showModal)return;input.value='';search();box.showModal();input.focus()}
document.addEventListener('keydown',function(e){
  if((e.ctrlKey||e.metaKey)&&e.code==='KeyK'){e.preventDefault();openFind()}});

/* ---------- buttons: in the opening banner and in the top bar ---------- */
if(meta){
  var tools=el('div','tools'),f=el('button','pill','<span>🔍</span> חיפוש בקורס <kbd>'+(/Mac|iPhone|iPad/.test(navigator.platform)?'⌘K':'Ctrl K')+'</kbd>');
  f.type='button';f.addEventListener('click',openFind);tools.appendChild(f);tools.appendChild(themeButton('pill round'));
  meta.parentNode.insertBefore(tools,meta.nextSibling)}
if(nav){
  var s=el('button','l findb','<i class="ic">🔍</i><span>חיפוש</span>');s.type='button';s.addEventListener('click',openFind);
  nav.insertBefore(s,$('.mq',nav));nav.insertBefore(themeButton('l themeb'),$('.mq',nav))}
paintTheme();

/* ---------- soft light under the pointer ---------- */
if(matchMedia('(hover:hover)').matches){
  $$('.lk,.solutions,.route').forEach(function(c){
    c.classList.add('glow');
    c.addEventListener('pointermove',function(e){
      var r=c.getBoundingClientRect();c.style.setProperty('--mx',(e.clientX-r.left)+'px');c.style.setProperty('--my',(e.clientY-r.top)+'px')})})}
})();
