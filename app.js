/* VALVERDE TV - ES5, compatible con Tizen 3.0 (Chromium M47). Sin anuncios ni rastreo. */
(function () {
'use strict';
var cv = document.getElementById('pueblo'), g = cv.getContext('2d');
var tv = !!(window.tizen && tizen.application);
function H(name, info, wall, sign, style, match) { return {name:name, info:info, wall:wall, sign:sign, style:style, match:match}; }
var barrios = [
  {name:'Plaza Mayor', houses:[
    H('Ajustes','Ayuntamiento: luz del pueblo y salir','#d9c7a3','#4a3b2a','hall',null),
    H('Netflix','Series y películas','#b3342c','#1a1a1a','',/netflix/i),
    H('YouTube','Vídeos y canales','#f3eee2','#c4171d','stone',/youtube(?!.*(kids|music|tv))/i),
    H('Navegador','Casa de comunicaciones: internet','#e6dfcf','#285b63','tower',/browser|internet/i)]},
  {name:'Barrio de las Artes', houses:[
    H('Prime Video','Cine y series','#3d6f9e','#10263d','',/prime ?video|amazon/i),
    H('Disney+','La casa de los cuentos','#8d79b5','#24184d','fairy',/disney/i),
    H('Spotify','Música y pódcast','#eadfc4','#14753a','music',/spotify/i),
    H('Galería','Casa de exposiciones: fotos','#c99a62','#5a2f22','stone',/gallery|galer|photo|foto|media/i)]}];
var b = 0, sel = 1, cam = 0, t = 0, apps = [], msg = '', msgEnd = 0, weather = '', zoom = 0, entering = null;
var panel = false, popt = 0, mode = 0, MODES = ['Automática','Día','Noche'];
var last = [1,0], lastKey = 0, lastMove = 0, down = {}, gotKeys = false;
try { mode = +localStorage.getItem('vtv_luz') || 0;
  var m = JSON.parse(localStorage.getItem('vtv_pos'));
  if (m && (m.b === 0 || m.b === 1) && m.l && m.l.length === 2) { b = m.b; last = m.l; sel = Math.max(0,Math.min(3,+last[b]||0)); } } catch (e) {}
function save() { last[b] = sel; try { localStorage.setItem('vtv_pos', JSON.stringify({b:b,l:last})); } catch (e) {} }
/* Flechas, OK y Back llegan sin registrar. Exit hay que registrarla (solo en app instalada). */
try { if (window.tizen && tizen.tvinputdevice) {
  var keys = tizen.tvinputdevice.getSupportedKeys();
  for (var k0=0;k0<keys.length;k0++) if (keys[k0].name === 'Exit') tizen.tvinputdevice.registerKey('Exit');
} } catch (e) {}
function barrio(nb) { if (nb === b) return; last[b] = sel; b = nb; sel = Math.max(0,Math.min(3,+last[b]||0)); cam = Math.max(0,Math.min(sel*600-700,580)); msgEnd = 0; save(); }
if (tv) { try { tizen.application.getAppsInfo(function (l) { apps = l; }, function () {}); } catch (e) {} }

function say(s) { msg = s; msgEnd = Date.now() + 4500; }
function rect(x,y,w,h,c) { g.fillStyle = c; g.fillRect(x,y,w,h); }
function poly(p,c) { g.fillStyle = c; g.beginPath(); g.moveTo(p[0],p[1]); for (var i=2;i<p.length;i+=2) g.lineTo(p[i],p[i+1]); g.closePath(); g.fill(); }
function circ(x,y,r,c) { g.fillStyle = c; g.beginPath(); g.arc(x,y,r,0,7); g.fill(); }
function text(s,x,y,size,c,al) { g.fillStyle = c; g.font = 'bold ' + size + 'px Georgia, serif'; g.textAlign = al || 'center'; g.fillText(s,x,y); }
function night() {
  if (mode === 1) return 0; if (mode === 2) return 1;
  var d = new Date(), h = d.getHours() + d.getMinutes()/60;
  if (h >= 9 && h <= 17.5) return 0;
  if (h > 17.5 && h < 19) return (h-17.5)/1.5;
  if (h > 7.5 && h < 9) return (9-h)/1.5;
  return 1;
}
function mix(a,c,k) { var r = 'rgb(', i; for (i=0;i<3;i++) r += Math.round(a[i]+(c[i]-a[i])*k) + (i<2?',':')'); return r; }

function sky(n) {
  var s = g.createLinearGradient(0,0,0,600), i, x;
  s.addColorStop(0, mix([94,158,214],[12,20,46],n)); s.addColorStop(1, mix([226,236,232],[62,64,102],n));
  rect(0,0,1920,1080,s);
  if (n > 0.5) for (i=0;i<60;i++) rect((i*331)%1920,(i*97)%360,3,3,'#fff6d0');
  circ(1540,180,n>0.5?38:55,n>0.5?'#f1eed8':'#ffe49a');
  g.globalAlpha = 0.75 - n*0.55;
  for (i=0;i<4;i++) { x = (i*560 + t*(6+i)) % 2300 - 190; var y = 130 + (i%2)*90; circ(x,y,40,'#fff'); circ(x+48,y-18,55,'#fff'); circ(x+105,y,38,'#fff'); rect(x,y,105,38,'#fff'); }
  g.globalAlpha = 1;
  /* Sierra de Gata */
  var o = cam*0.08;
  poly([0,620, 0,430, 250-o,300, 520-o,420, 830-o,260, 1180-o,430, 1500-o,290, 1920,420, 1920,620], mix([112,139,150],[32,43,70],n));
  poly([0,900, 0,520, 380-o,420, 760-o,540, 1150-o,440, 1600-o,550, 1920,460, 1920,900], mix([93,121,78],[24,42,48],n));
  for (i=0;i<90;i++) circ((i*173)%2100-o, 540+(i*59)%110, 9, mix([122,140,98],[30,52,52],n));
}
function church(x,n) { /* torre e iglesia de la Asunción, estilizada */
  var c = mix([184,160,124],[70,66,78],n), r = mix([162,82,56],[72,42,50],n);
  rect(x,470,260,400,c); poly([x-15,475,x+130,400,x+275,475],r);
  rect(x+250,300,120,570,c); poly([x+238,305,x+310,225,x+382,305],r);
  rect(x+307,185,6,45,'#3b3430'); rect(x+295,197,30,5,'#3b3430');
  rect(x+288,340,44,70,'#39302c'); circ(x+310,340,22,'#39302c'); circ(x+310,365,13,'#8d7440');
  circ(x+125,540,30,'#39302c');
}
function windowAt(x,y,n,k) {
  rect(x-6,y-6,82,102,'#6d4a30');
  var lit = n > 0.4 && (Math.floor(t/7)+k)%5 !== 0;
  rect(x,y,70,90, lit ? '#ffd27a' : '#41606e');
  rect(x+33,y,4,90,'#6d4a30'); rect(x,y+43,70,4,'#6d4a30');
  if (lit && (Math.floor(t/5)+k)%7 === 0) { circ(x+18,y+60,11,'#7a5533'); rect(x+6,y+68,24,22,'#7a5533'); }
}
function house(h,x,n,on,k) {
  var w = 390, top = h.style === 'hall' ? 420 : 450 + (k%2)*30, i, j;
  if (on) { g.globalAlpha = 0.16; for (i=4;i>0;i--) rect(x-i*11,top-70-i*11,w+i*22,950-top+i*22,'#ffd46b'); g.globalAlpha = 1; }
  rect(x,top,w,880-top,h.wall);
  /* planta baja de granito */
  var sy = h.style === 'stone' || h.style === 'hall' ? top : 720;
  if (sy === 720) rect(x,720,w,160,'#a89c89');
  g.globalAlpha = 0.28; for (j=sy;j<875;j+=32) for (i=(j/32%2)*30;i<w-50;i+=64) rect(x+i+3,j+4,54,25,'#6f6253'); g.globalAlpha = 1;
  if (h.style === 'fairy') { poly([x-20,top,x+90,top-150,x+200,top],'#5a3f86'); poly([x+190,top,x+300,top-190,x+410,top],'#6d4f9c'); circ(x+300,top-195,9,'#ffe08a'); }
  else { poly([x-28,top,x+30,top-62,x+w-30,top-62,x+w+28,top],'#a8513a'); for (i=-10;i<w+10;i+=22) rect(x+i,top-26,4,26,'#83392a'); rect(x-28,top,w+56,12,'#5a3a2a'); }
  if (h.style === 'tower') { rect(x+300,top-190,6,130,'#333'); for (i=0;i<3;i++) rect(x+275+i*7,top-180+i*28,56-i*14,5,'#333'); }
  if (h.style === 'hall') { rect(x+150,top-150,90,90,'#d9c7a3'); circ(x+195,top-108,30,'#fff'); rect(x+193,top-130,4,24,'#222'); rect(x+195,top-110,18,4,'#222');
    rect(x+30,top-130,4,70,'#555'); rect(x+34,top-130,48,30,'#2b7a3b'); rect(x+34,top-115,48,15,'#fff'); }
  windowAt(x+55,top+40,n,k); windowAt(x+265,top+40,n,k+2);
  /* balcón de madera y hierro */
  rect(x+30,top+136,w-60,14,'#6d4a30'); rect(x+30,top+100,w-60,6,'#2d2521');
  for (i=36;i<w-36;i+=19) rect(x+i,top+104,4,32,'#2d2521');
  for (i=60;i<w-60;i+=90) { circ(x+i,top+100,13,'#3f7b3a'); circ(x+i+5,top+95,6,'#d94a5a'); }
  rect(x+35,top+175,w-70,74,h.sign); g.strokeStyle = '#e8c36a'; g.lineWidth = 4; g.strokeRect(x+41,top+181,w-82,62);
  text(h.name, x+195, top+228, 46, '#fff');
  if (h.style === 'music') { text('♪',x+20,top+120-Math.sin(t*2)*12,60,'#14753a'); text('♫',x+375,top+90+Math.sin(t*2)*12,54,'#14753a'); }
  var dy = Math.max(top+265,740);
  circ(x+195,dy+20,52,'#5b3b26'); rect(x+143,dy+20,104,860-dy,'#5b3b26'); circ(x+225,(dy+880)/2,6,'#e8c36a');
  if (n > 0) { g.globalAlpha = n*0.35; rect(x,top,w,880-top,'#0b1033'); g.globalAlpha = 1; }
  if (on) { g.strokeStyle = '#ffe08a'; g.lineWidth = 8; g.strokeRect(x-6,top-6,w+12,892-top); poly([x+170,top-105,x+220,top-105,x+195,top-72],'#ffe08a'); }
}
function lamp(x,n) {
  rect(x,650,9,235,'#26211f'); rect(x-12,628,33,30, n>0.3 ? '#ffd985' : '#8fa0a0'); poly([x-17,630,x+4,610,x+26,630],'#26211f');
  if (n>0.3) { g.globalAlpha = 0.13*n; circ(x+4,645,95,'#ffd985'); circ(x+4,645,50,'#ffd985'); g.globalAlpha = 1; }
}
function draw() {
  t += 0.05;
  var n = night(), hs = barrios[b].houses, i, x;
  var target = Math.max(0, Math.min(sel*600 - 700, 600*4 - 1920 + 100));
  cam += (target - cam)*0.14;
  g.save();
  if (entering) { zoom = Math.min(1, zoom+0.08); var z = 1+zoom*1.3, fx = 80+sel*600+195-cam; g.translate(fx,760); g.scale(z,z); g.translate(-fx,-760); }
  sky(n);
  church((b ? 1250 : 650) - cam*0.35, n);
  for (i=0;i<9;i++) { x = i*330 - cam*0.6; rect(x,610-(i%3)*35,250,270,mix([214,205,188],[66,64,80],n)); poly([x-15,612-(i%3)*35,x+125,555-(i%3)*35,x+265,612-(i%3)*35],mix([158,86,62],[62,40,50],n)); }
  rect(0,870,1920,210,mix([150,138,120],[50,48,60],n));
  for (i=0;i<6;i++) for (x=-((cam+i*31)%70);x<1920;x+=70) rect(x,885+i*34,60,26,mix([168,155,136],[62,59,72],n));
  for (i=0;i<hs.length;i++) house(hs[i], 80+i*600-cam, n, i===sel, i);
  for (i=0;i<4;i++) { x = 535+i*600-cam; lamp(x,n); circ(x+75,850,38,'#4d6b35'); circ(x+105,830+Math.sin(t+i)*3,30,'#5d7d3c'); rect(x+50,860,80,28,'#8a4a32'); }
  for (i=0;i<10;i++) { x = (i*233 + t*35) % 2000 - 40; var y = 350 + (i*71 + t*28) % 650; g.save(); g.translate(x,y); g.rotate(Math.sin(t*2+i)); rect(-7,-3,14,7,'#9aa04a'); g.restore(); }
  g.restore();
  hud(hs[sel]);
  if (entering) { g.globalAlpha = zoom; rect(0,0,1920,1080,'#1c120c'); g.globalAlpha = 1; if (zoom === 1) { var h = entering; entering = null; zoom = 0; launch(h); } }
}
function hud(h) {
  var d = new Date(), p = function (v) { return (v<10?'0':'')+v; };
  var dias = ['domingo','lunes','martes','miércoles','jueves','viernes','sábado'], meses = ['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
  g.globalAlpha = 0.72; rect(0,0,1920,104,'#17233a'); rect(60,930,1800,112,'#17233a'); g.globalAlpha = 1;
  text('VALVERDE TV',60,58,42,'#ffe08a','left'); text('Tu pueblo, tu televisión',60,89,24,'#e9e4d6','left');
  text(barrios[b].name,960,66,34,'#fff');
  text(p(d.getHours())+':'+p(d.getMinutes()),1860,60,44,'#fff','right');
  text(dias[d.getDay()]+' '+d.getDate()+' de '+meses[d.getMonth()] + (weather?'   '+weather:''),1860,91,24,'#e9e4d6','right');
  text(h.name,100,997,44,'#ffe08a','left');
  text(Date.now() < msgEnd ? msg : h.info,440,993,30,'#fff','left');
  text('◀ ▶ casas   ▲ ▼ barrio   OK entrar',1820,993,26,'#cfd6e6','right');
  rect(770,884,380,40,'#8a4a32'); text(h.style === 'hall' ? 'OK: abrir Ayuntamiento' : 'OK: entrar en ' + h.name,960,912,25,'#fff');
  if (!tv) {
    g.globalAlpha = 0.85; rect(520,112,880,40,'#17233a'); g.globalAlpha = 1;
    text(gotKeys ? 'Teclado detectado (código ' + lastKey + ')' : 'Sin teclas del mando: apunta y pulsa OK sobre una casa',960,141,25,'#fff');
    if (!gotKeys) { var bt = [[20,470,'◀'],[1800,470,'▶'],[910,165,'▲▼']];
      for (var q=0;q<3;q++) { rect(bt[q][0],bt[q][1],100,100,'#17233a'); text(bt[q][2],bt[q][0]+50,bt[q][1]+66,44,'#ffe08a'); } }
  }
  if (panel) {
    rect(610,330,700,350,'#17233a'); text('Ayuntamiento',960,400,46,'#ffe08a');
    var o = ['Luz: '+MODES[mode],'Salir de Valverde TV','Volver al pueblo'];
    for (var i=0;i<3;i++) { if (i===popt) rect(660,435+i*72,600,60,'#8a4a32'); text(o[i],960,477+i*72,32,'#fff'); }
  }
}
function exit() { if (tv) tizen.application.getCurrentApplication().exit(); else say('Para salir usa el botón Home o cierra el navegador'); }
function launch(h) {
  if (!tv) { say('En el navegador no se puede abrir ' + h.name + ': hace falta la app Tizen'); return; }
  var fail = function () { say('No se pudo abrir ' + h.name + '. Ábrela desde el menú de Samsung.'); };
  var i, a = null;
  for (i=0;i<apps.length;i++) if (h.match.test(apps[i].name) || h.match.test(apps[i].id)) { a = apps[i]; break; }
  try {
    if (a) tizen.application.launch(a.id, function () {}, fail);
    else if (h.name === 'Navegador') tizen.application.launchAppControl(new tizen.ApplicationControl('http://tizen.org/appcontrol/operation/view','https://www.google.es'), null, function () {}, fail);
    else say(h.name + ' no aparece entre las aplicaciones de esta tele');
  } catch (e) { fail(); }
}
function move(d) { var now = Date.now(); if (now - lastMove < 220) return; lastMove = now; sel = Math.max(0,Math.min(3,sel+d)); msgEnd = 0; save(); }
function ok() {
  if (panel) { if (popt===0) { mode = (mode+1)%3; try { localStorage.setItem('vtv_luz',mode); } catch (e) {} } else if (popt===1) exit(); else panel = false; return; }
  var h = barrios[b].houses[sel]; if (h.style === 'hall') { panel = true; popt = 0; } else entering = h;
}
function key(k) {
  var back = k===10009 || k===8 || k===27, enter = k===13 || k===29443 || k===65376;
  if (k===10182) { exit(); return true; }
  if (!(back || enter || (k>=37 && k<=40))) return false;
  if (entering) return true;
  if (back) { if (panel) panel = false; else if (b) barrio(0); else exit(); }
  else if (enter) ok();
  else if (panel) { if (k===38) popt = (popt+2)%3; if (k===40) popt = (popt+1)%3; }
  else if (k===37) move(-1);
  else if (k===39) move(1);
  else barrio(k===38 ? 1 : 0); /* arriba sube de barrio, abajo baja */
  return true;
}
function onKey(e) {
  var k = e.keyCode || e.which, isDown = e.type === 'keydown', used = false;
  gotKeys = true; lastKey = k;
  if (isDown) {
    /* OK y Back no se repiten al mantener pulsado */
    if (down[k] && Date.now() - down[k] < 1000 && (k<37 || k>40)) used = true;
    else used = key(k);
    down[k] = Date.now();
  } else {
    /* algunos navegadores solo entregan keyup */
    used = down[k] ? true : key(k);
    down[k] = 0;
  }
  if (used) { e.preventDefault(); e.stopPropagation(); }
}
window.addEventListener('keydown', onKey, true);
window.addEventListener('keyup', onKey, true);
/* Alternativa para Samsung Internet: puntero + OK = clic */
cv.addEventListener('click', function (e) {
  if (tv || entering) return;
  var r = cv.getBoundingClientRect(), z = Math.min(r.width/1920, r.height/1080);
  var x = (e.clientX - r.left - (r.width-1920*z)/2)/z, y = (e.clientY - r.top - (r.height-1080*z)/2)/z;
  if (panel) { var i = Math.floor((y-435)/72); if (x>660 && x<1260 && i>=0 && i<3) { popt = i; ok(); } return; }
  if (y>160 && y<270 && x>900 && x<1020) barrio(1-b);
  else if (y>470 && y<570 && x<130) move(-1);
  else if (y>470 && y<570 && x>1790) move(1);
  else if (y>380 && y<930) { for (var j=0;j<4;j++) { var hx = 80+j*600-cam; if (x>=hx && x<=hx+390) { if (j===sel) ok(); else { sel = j; save(); } } } }
});
document.addEventListener('visibilitychange', function () { down = {}; });
function meteo() {
  var x = new XMLHttpRequest();
  x.open('GET','https://api.open-meteo.com/v1/forecast?latitude=40.22&longitude=-6.88&current_weather=true');
  x.onload = function () { try { var c = JSON.parse(x.responseText).current_weather, w = c.weathercode;
    weather = Math.round(c.temperature) + ' °C, ' + (w===0?'despejado':w<4?'nubes':w<50?'niebla':w<70?'lluvia':w<80?'nieve':w<95?'chubascos':'tormenta'); } catch (e) {} };
  x.onerror = function () { weather = ''; };
  x.send();
}
meteo(); setInterval(meteo, 1800000);
setInterval(function () { if (!document.hidden) draw(); }, 50);
draw();
})();
