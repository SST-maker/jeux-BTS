
window.NCRAtelierVitrines = function (year) {
'use strict';
/* ISC License

Copyright (c) 2026 Lucide Icons and Contributors

Permission to use, copy, modify, and/or distribute this software for any
purpose with or without fee is hereby granted, provided that the above
copyright notice and this permission notice appear in all copies.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES
WITH REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF
MERCHANTABILITY AND FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR
ANY SPECIAL, DIRECT, INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES
WHATSOEVER RESULTING FROM LOSS OF USE, DATA OR PROFITS, WHETHER IN AN
ACTION OF CONTRACT, NEGLIGENCE OR OTHER TORTIOUS ACTION, ARISING OUT OF
OR IN CONNECTION WITH THE USE OR PERFORMANCE OF THIS SOFTWARE.

---

The following Lucide icons are derived from the Feather project:

airplay, alert-circle, alert-octagon, alert-triangle, aperture, arrow-down-circle, arrow-down-left, arrow-down-right, arrow-down, arrow-left-circle, arrow-left, arrow-right-circle, arrow-right, arrow-up-circle, arrow-up-left, arrow-up-right, arrow-up, at-sign, calendar, cast, check, chevron-down, chevron-left, chevron-right, chevron-up, chevrons-down, chevrons-left, chevrons-right, chevrons-up, circle, clipboard, clock, code, columns, command, compass, corner-down-left, corner-down-right, corner-left-down, corner-left-up, corner-right-down, corner-right-up, corner-up-left, corner-up-right, crosshair, database, divide-circle, divide-square, dollar-sign, download, external-link, feather, frown, hash, headphones, help-circle, info, italic, key, layout, life-buoy, link-2, link, loader, lock, log-in, log-out, maximize, meh, minimize, minimize-2, minus-circle, minus-square, minus, monitor, moon, more-horizontal, more-vertical, move, music, navigation-2, navigation, octagon, pause-circle, percent, plus-circle, plus-square, plus, power, radio, rss, search, server, share, shopping-bag, sidebar, smartphone, smile, square, table-2, tablet, target, terminal, trash-2, trash, triangle, tv, type, upload, x-circle, x-octagon, x-square, x, zoom-in, zoom-out

The MIT License (MIT) (for the icons listed above)

Copyright (c) 2013-present Cole Bemis

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
 */
const icons={"Store":"<path d=\"M15 21v-5a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v5\" /><path d=\"M17.774 10.31a1.12 1.12 0 0 0-1.549 0 2.5 2.5 0 0 1-3.451 0 1.12 1.12 0 0 0-1.548 0 2.5 2.5 0 0 1-3.452 0 1.12 1.12 0 0 0-1.549 0 2.5 2.5 0 0 1-3.77-3.248l2.889-4.184A2 2 0 0 1 7 2h10a2 2 0 0 1 1.653.873l2.895 4.192a2.5 2.5 0 0 1-3.774 3.244\" /><path d=\"M4 10.95V19a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8.05\" />","FolderOpen":"<path d=\"m6 14 1.5-2.9A2 2 0 0 1 9.24 10H20a2 2 0 0 1 1.94 2.5l-1.54 6a2 2 0 0 1-1.95 1.5H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3.9a2 2 0 0 1 1.69.9l.81 1.2a2 2 0 0 0 1.67.9H18a2 2 0 0 1 2 2v2\" />","ChevronDown":"<path d=\"m6 9 6 6 6-6\" />","BookOpen":"<path d=\"M12 7v14\" /><path d=\"M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z\" />","Vote":"<path d=\"m9 12 2 2 4-4\" /><path d=\"M5 7c0-1.1.9-2 2-2h10a2 2 0 0 1 2 2v12H5V7Z\" /><path d=\"M22 19H2\" />","Play":"<path d=\"M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z\" />","Undo2":"<path d=\"M9 14 4 9l5-5\" /><path d=\"M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5a5.5 5.5 0 0 1-5.5 5.5H11\" />","Redo2":"<path d=\"m15 14 5-5-5-5\" /><path d=\"M20 9H9.5A5.5 5.5 0 0 0 4 14.5A5.5 5.5 0 0 0 9.5 20H13\" />","Maximize2":"<path d=\"M15 3h6v6\" /><path d=\"m21 3-7 7\" /><path d=\"m3 21 7-7\" /><path d=\"M9 21H3v-6\" />","Columns2":"<rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\" /><path d=\"M12 3v18\" />","Magnet":"<path d=\"m12 15 4 4\" /><path d=\"M2.352 10.648a1.205 1.205 0 0 0 0 1.704l2.296 2.296a1.205 1.205 0 0 0 1.704 0l6.029-6.029a1 1 0 1 1 3 3l-6.029 6.029a1.205 1.205 0 0 0 0 1.704l2.296 2.296a1.205 1.205 0 0 0 1.704 0l6.365-6.367A1 1 0 0 0 8.716 4.282z\" /><path d=\"m5 8 4 4\" />","Download":"<path d=\"M12 15V3\" /><path d=\"M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4\" /><path d=\"m7 10 5 5 5-5\" />","X":"<path d=\"M18 6 6 18\" /><path d=\"m6 6 12 12\" />","Eye":"<path d=\"M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0\" /><circle cx=\"12\" cy=\"12\" r=\"3\" />","EyeOff":"<path d=\"M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.747 10.747 0 0 1-1.444 2.49\" /><path d=\"M14.084 14.158a3 3 0 0 1-4.242-4.242\" /><path d=\"M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143\" /><path d=\"m2 2 20 20\" />","Timer":"<line x1=\"10\" x2=\"14\" y1=\"2\" y2=\"2\" /><line x1=\"12\" x2=\"15\" y1=\"14\" y2=\"11\" /><circle cx=\"12\" cy=\"14\" r=\"8\" />","CheckCheck":"<path d=\"M18 6 7 17l-5-5\" /><path d=\"m22 10-7.5 7.5L13 16\" />","AlertTriangle":"<path d=\"m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3\" /><path d=\"M12 9v4\" /><path d=\"M12 17h.01\" />","ShoppingBag":"<path d=\"M16 10a4 4 0 0 1-8 0\" /><path d=\"M3.103 6.034h17.794\" /><path d=\"M3.4 5.467a2 2 0 0 0-.4 1.2V20a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6.667a2 2 0 0 0-.4-1.2l-2-2.667A2 2 0 0 0 17 2H7a2 2 0 0 0-1.6.8z\" />","Trees":"<path d=\"M10 10v.2A3 3 0 0 1 8.9 16H5a3 3 0 0 1-1-5.8V10a3 3 0 0 1 6 0Z\" /><path d=\"M7 16v6\" /><path d=\"M13 19v3\" /><path d=\"M12 19h8.3a1 1 0 0 0 .7-1.7L18 14h.3a1 1 0 0 0 .7-1.7L16 9h.2a1 1 0 0 0 .8-1.7L13 3l-1.4 1.5\" />","Type":"<path d=\"M12 4v16\" /><path d=\"M4 7V5a1 1 0 0 1 1-1h14a1 1 0 0 1 1 1v2\" /><path d=\"M9 20h6\" />","ImagePlus":"<path d=\"M16 5h6\" /><path d=\"M19 2v6\" /><path d=\"M21 11.5V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h7.5\" /><path d=\"m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21\" /><circle cx=\"9\" cy=\"9\" r=\"2\" />","LayoutTemplate":"<rect width=\"18\" height=\"7\" x=\"3\" y=\"3\" rx=\"1\" /><rect width=\"9\" height=\"7\" x=\"3\" y=\"14\" rx=\"1\" /><rect width=\"5\" height=\"7\" x=\"16\" y=\"14\" rx=\"1\" />","Layers3":"<path d=\"M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83z\" /><path d=\"M2 12a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 12\" /><path d=\"M2 17a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 17\" />","SlidersHorizontal":"<path d=\"M10 5H3\" /><path d=\"M12 19H3\" /><path d=\"M14 3v4\" /><path d=\"M16 17v4\" /><path d=\"M21 12h-9\" /><path d=\"M21 19h-5\" /><path d=\"M21 5h-7\" /><path d=\"M8 10v4\" /><path d=\"M8 12H3\" />","Plus":"<path d=\"M5 12h14\" /><path d=\"M12 5v14\" />","Lock":"<rect width=\"18\" height=\"11\" x=\"3\" y=\"11\" rx=\"2\" ry=\"2\" /><path d=\"M7 11V7a5 5 0 0 1 10 0v4\" />","LockOpen":"<rect width=\"18\" height=\"11\" x=\"3\" y=\"11\" rx=\"2\" ry=\"2\" /><path d=\"M7 11V7a5 5 0 0 1 9.9-1\" />","Stamp":"<path d=\"M14 13V8.5C14 7 15 7 15 5a3 3 0 0 0-6 0c0 2 1 2 1 3.5V13\" /><path d=\"M20 15.5a2.5 2.5 0 0 0-2.5-2.5h-11A2.5 2.5 0 0 0 4 15.5V17a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1z\" /><path d=\"M5 22h14\" />","Wallpaper":"<path d=\"M12 17v4\" /><path d=\"M8 21h8\" /><path d=\"m9 17 6.1-6.1a2 2 0 0 1 2.81.01L22 15\" /><circle cx=\"8\" cy=\"9\" r=\"2\" /><rect x=\"2\" y=\"3\" width=\"20\" height=\"14\" rx=\"2\" />","Palette":"<path d=\"M12 22a1 1 0 0 1 0-20 10 9 0 0 1 10 9 5 5 0 0 1-5 5h-2.25a1.75 1.75 0 0 0-1.4 2.8l.3.4a1.75 1.75 0 0 1-1.4 2.8z\" /><circle cx=\"13.5\" cy=\"6.5\" r=\".5\" fill=\"currentColor\" /><circle cx=\"17.5\" cy=\"10.5\" r=\".5\" fill=\"currentColor\" /><circle cx=\"6.5\" cy=\"12.5\" r=\".5\" fill=\"currentColor\" /><circle cx=\"8.5\" cy=\"7.5\" r=\".5\" fill=\"currentColor\" />","Trash2":"<path d=\"M10 11v6\" /><path d=\"M14 11v6\" /><path d=\"M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6\" /><path d=\"M3 6h18\" /><path d=\"M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2\" />","CopyPlus":"<line x1=\"15\" x2=\"15\" y1=\"12\" y2=\"18\" /><line x1=\"12\" x2=\"18\" y1=\"15\" y2=\"15\" /><rect width=\"14\" height=\"14\" x=\"8\" y=\"8\" rx=\"2\" ry=\"2\" /><path d=\"M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2\" />","AlignCenterHorizontal":"<path d=\"M2 12h20\" /><path d=\"M10 16v4a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-4\" /><path d=\"M10 8V4a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v4\" /><path d=\"M20 16v1a2 2 0 0 1-2 2h-2a2 2 0 0 1-2-2v-1\" /><path d=\"M14 8V7c0-1.1.9-2 2-2h2a2 2 0 0 1 2 2v1\" />","ChevronsDown":"<path d=\"m7 6 5 5 5-5\" /><path d=\"m7 13 5 5 5-5\" />","ChevronsUp":"<path d=\"m17 11-5-5-5 5\" /><path d=\"m17 18-5-5-5 5\" />","ChevronUp":"<path d=\"m18 15-6-6-6 6\" />","Check":"<path d=\"M20 6 9 17l-5-5\" />","Save":"<path d=\"M15.2 3a2 2 0 0 1 1.4.6l3.8 3.8a2 2 0 0 1 .6 1.4V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z\" /><path d=\"M17 21v-7a1 1 0 0 0-1-1H8a1 1 0 0 0-1 1v7\" /><path d=\"M7 3v4a1 1 0 0 0 1 1h7\" />","ImageDown":"<path d=\"M10.3 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v10l-3.1-3.1a2 2 0 0 0-2.814.014L6 21\" /><path d=\"m14 19 3 3v-5.5\" /><path d=\"m17 22 3-3\" /><circle cx=\"9\" cy=\"9\" r=\"2\" />","Copy":"<rect width=\"14\" height=\"14\" x=\"8\" y=\"8\" rx=\"2\" ry=\"2\" /><path d=\"M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2\" />","Eraser":"<path d=\"M21 21H8a2 2 0 0 1-1.42-.587l-3.994-3.999a2 2 0 0 1 0-2.828l10-10a2 2 0 0 1 2.829 0l5.999 6a2 2 0 0 1 0 2.828L12.834 21\" /><path d=\"m5.082 11.09 8.828 8.828\" />","RotateCcw":"<path d=\"M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8\" /><path d=\"M3 3v5h5\" />","History":"<path d=\"M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8\" /><path d=\"M3 3v5h5\" /><path d=\"M12 7v5l4 2\" />","Camera":"<path d=\"M13.997 4a2 2 0 0 1 1.76 1.05l.486.9A2 2 0 0 0 18.003 7H20a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2h1.997a2 2 0 0 0 1.759-1.048l.489-.904A2 2 0 0 1 10.004 4z\" /><circle cx=\"12\" cy=\"13\" r=\"3\" />","ArrowLeftRight":"<path d=\"M8 3 4 7l4 4\" /><path d=\"M4 7h16\" /><path d=\"m16 21 4-4-4-4\" /><path d=\"M20 17H4\" />"};
function drawProduct(ctx,kind,color,accent){
 const c=ctx,A=color,B=accent,T=Math.PI*2,W='#fff',D='#221712';
 c.save(); c.lineJoin='round'; c.lineCap='round';
 const tint=(a,p)=>{const n=parseInt(a.slice(1),16);return 'rgb('+[16,8,0].map(k=>Math.round((n>>k&255)*(1-Math.abs(p))+(p>0?255*p:0))).join(',')+')'};
 const shade=(g,C)=>{C.forEach((v,i)=>g.addColorStop(i/(C.length-1),v));return g};
 const lin=(x,y,u,v,...C)=>shade(c.createLinearGradient(x,y,u,v),C);
 const cyl=(a,x,w)=>lin(x,0,x+w,0,...[-.32,.08,.23,.08,0,-.08,-.24,-.39,-.07].map(t=>tint(a,t)));
 const metal=(x,w,a=B)=>lin(x,0,x+w,0,...[-.47,-.08,.56,.11,-.15,.42,.3,-.25,-.53,.1].map(t=>tint(a,t)));
 const shape=(p,f,s,l)=>{if(f){c.fillStyle=f;c.fill(p)} if(s){c.strokeStyle=s;c.lineWidth=l||1;c.stroke(p)}};
 const path=(p,...args)=>shape(new Path2D(p),...args);
 const oval=(x,y,w,h,...args)=>{let p=new Path2D;p.ellipse(x,y,w,h,0,0,T);shape(p,...args)};
 const rect=(x,y,w,h,r,...args)=>{let p=new Path2D;p.roundRect(x,y,w,h,r);shape(p,...args)};
 const tr=(x,y,a,k,fn)=>{c.save();c.translate(x,y);c.rotate(a);c.scale(k,k);fn();c.restore()};
 const star=(x,y,r,f,n=4)=>{let p=new Path2D;for(let i=0;i<2*n;i++){let a=Math.PI*i/n,d=i%2?r*.32:r;p.lineTo(x+Math.sin(a)*d,y-Math.cos(a)*d)}p.closePath();shape(p,f)};
 const branch=(x,y,r,f)=>tr(x,y,0,r,()=>path('M0 0 L6 11 3 10 10 20 6 19 14 29 1 27 1 32 -1 32 -1 27 -14 29 -6 19 -10 20 -3 10 -6 11Z',f));
 const clip=(s,fn)=>{c.save();c.clip(new Path2D(s));fn();c.restore()};
 const shadow=(x=150,y=281,w=140,h=12)=>tr(x,y,0,1,()=>{c.scale(w,h);oval(0,0,1,1,shade(c.createRadialGradient(0,0,0,0,0,1),['#10070594','#10070562','#10070500']))});
 let seed=73;const rnd=()=>((seed=seed*16807%2147483647)/2147483647);
 if(kind==='mug'){
  shadow(126,278,125,14);
  let clay=cyl(A,16,211),gold=metal(16,211);
  path('M198 109 C285 51 325 177 255 220 Q225 239 199 224 L207 200 C279 216 284 92 213 135Z',cyl(A,201,87),tint(A,-.38),1.6);
  path('M217 106 C304 75 304 220 218 222',null,'#ffffff6b',4);
  path('M216 131 C276 101 276 201 213 201',null,'#38231848',3);
  path('M34 245L37 264 C38 290 199 288 204 265L208 241Z',cyl(A,34,170));
  let m='M15 66 C13 116 21 233 36 254 C54 284 192 286 206 255 Q228 219 227 66Z';
  path(m,clay);
  clip(m,()=>{
   path(m,lin(0,76,0,279,'#ffffff26','#FFFCF000','#431A083f'));
   for(let [y,stroke] of [[85,3],[92,1],[236,1],[244,4]])path('M14 '+y+'c25 42 195 42 215 0',null,gold,stroke);
   for(let i=0;i<11;i++){let x=i*19+26;branch(x,225+(1-Math.pow((x-121)/100,2))*20-(i%3===2?52:34),.75+i%3*.46,gold)}
   for(let [x,y,r] of [[120,153,23],[83,142,8],[182,166,10],[55,161,13],[156,141,6],[103,186,7],[200,133,5],[150,178,4]])star(x,y,r,gold);
   for(let i=0;i<31;i++)oval(32+rnd()*176,119+rnd()*68,1.3,1.3,gold);
   path('M32 98Q38 232 56 246L68 251Q55 209 54 102Z','#ffffff41');
  });
  oval(121,66,106,32,gold);
  oval(121,64,105,31,clay);
  oval(121,64,100,26,lin(22,28,203,85,tint(A,-.6),tint(A,-.12),A));
  oval(121,70,95,21,'#b07444');
  oval(121,71,91,19,lin(45,76,107,38,'#321a14','#642f12','#a26536'));
  for(let i=0;i<120;i++){let a=rnd()*T,r=.88+rnd()*.12;oval(121+90*r*Math.cos(a),70+18*r*Math.sin(a),rnd()*1.8,.73,'#ffd8918c')}
  path('M44 70Q63 59 100 59M101 59L111 59',null,'#ffecb377',2.2);
  path('M16 62C20 29 208 22 225 62',null,'#fff6',2);
 } else if(kind==='sock'){
  shadow(103,279,104,10);
  let s='M99 48 L271 76 L241 212 Q227 255 182 249 C161 245 116 292 57 280 C11 272 7 211 47 188 L98 163 Q110 157 106 122Z';
  let wool=lin(60,160,243,216,A,tint(A,.16),A,tint(A,-.19),tint(A,-.34));
  path(s,wool);
  path('M236 74Q263 -18 278 21Q292 48 259 83',null,tint(A,-.3),9);
  clip(s,()=>{
   tr(185,112,.18,1,()=>{
    for(let n of [-17,65]){rect(-109,n,212,3,0,B);rect(-109,n+6,212,1.8,0,B)}
    for(let x=-100;x<=100;x+=16){path('M'+x+' -22l7 -6 7 6M'+x+' 80l7 6 7 -6',null,B,3)}
    for(let x of [-60,59])for(let j of [-3,20,43])star(x,j+4,6,B);
    for(let x of [-37,37])star(x,25,11,B);
    for(let i=0;i<8;i++)tr(0,26,T*i/8,1,()=>{
     path('M0 0V-29M-6 -21L0 -16 6 -21M-4 -26L0 -23 4 -26',null,B,3.8)
    });
   });
   path('M251 186Q180 188 193 259L248 272Z M21 180Q97 182 78 288L3 286Z',cyl(B,26,219));
   path('M83 183Q111 219 91 285',null,B,4);
   path('M91 177Q120 222 102 285',null,B,2.1);
   path(s,lin(25,234,155,278,'#fff2','#fff0','#0e000a00','#1700082a'));
   tr(100,50,.19,1,()=>{
    c.beginPath();for(let x=-72;x<195;x+=5.5)for(let y=-7;y<250;y+=6.4){c.moveTo(x,y);c.lineTo(x+2.7,y+4.8);c.lineTo(x+4.9,y)}
    c.strokeStyle='#17040832';c.lineWidth=1.6;c.stroke();
    c.translate(-.6,-1.7);c.strokeStyle='#ffffff2e';c.lineWidth=1.1;c.stroke();
   });
   path(s,null,'#310c0d26',8);
  });
  tr(99,16,.195,1,()=>{
   rect(-6,4,191,42,12,'#230b0868');
   rect(-8,-2,195,43,9,cyl(B,-8,195));
   for(let j=0;j<180;j+=7)rect(j,-1,6,40,3,lin(j,0,j+6,0,'#0002','#fff5','#0001'));
   path('M0 5H172',null,'#fff6',2);
  })
 } else if(kind==='box'){
  shadow(146,274,145,18);
  let edge=tint(B,.16),forest=tint(A,-.43);
  path('M16 111L118 79 227 108 129 148Z',lin(19,111,200,119,forest,A),edge,3);
  path('M118 82L118 148 222 110Z',forest);
  path('M16 111L129 148 129 281 16 237Z',lin(12,172,137,231,tint(A,.15),A,tint(A,-.23)),tint(A,-.2));
  path('M129 148L227 108 227 241 129 281Z',forest);
  path('M16 116L129 154 227 113 M16 231L129 274 227 235',null,edge,2);
  path('M59 125L83 133V263L59 254Z',metal(59,25));
  path('M157 139L179 130V260L157 270Z',metal(157,27));
  for(let i=0;i<29;i++){let x=22+rnd()*99;star(x,121+rnd()*101+(x-16)*.36,rnd()*2.9+.9,edge)}
  tr(147,93,-.235,1,()=>{
   path('M1 21L-15 0 82 -10 98 7Z',cyl(A,-15,113));
   path('M-15 0L1 21V181L-15 159Z',forest);
   path('M1 21L98 7V169L1 181Z',lin(0,20,118,167,tint(A,.3),A,tint(A,-.2)),tint(A,-.15));
   path('M5 25L94 12V164L5 176Z',null,edge,1.5);
   path('M27 -4L43 15 43 176 60 174 60 13 44 -5Z',metal(39,23));
   path('M-14 68L1 90 98 77V97L0 110 -14 87Z',lin(0,72,5,106,tint(B,-.4),B,edge,tint(B,-.38)));
   for(let k of [-1,1]){
    c.save();c.translate(49,56);c.scale(k,1);
    path('M0 0Q20 9 23 48L37 35 48 38Q34 7 0 0',metal(6,42));
    path('M0 2C70 -21 43 -73 13 -25Q5 -15 0 2Z',metal(0,45));
    path('M1 0Q12 -30 37 -31C47 -19 20 -7 1 0Z',lin(5,1,36,-36,tint(B,-.64),tint(B,-.24),B));
    c.restore()
   }
   rect(39,44,21,19,5,metal(39,21));
  })
 } else if(kind==='perfume'){
  shadow(150,279,128);
  rect(118,64,64,46,7,metal(118,64));
  rect(103,21,94,58,8,metal(103,94));
  rect(105,23,90,51,8,cyl(A,105,90));
  rect(107,107,87,158,5,'#fff6');
  path('M80 99 H220 L258 133 V244 L225 281H74L42 245V134Z',cyl(A,40,220),'#fff9',4);
  path('M88 115H212L244 142V239L217 264H84L58 237V142Z',lin(0,115,0,269,'#ffffff8e',A,tint(A,-.36)),'#fff9',3);
  path('M46 137L79 155 79 242 45 244Z M80 100L97 118 63 139 45 134Z M248 147L228 147V236L252 242Z','#fffc');
  rect(95,140,110,97,3,'#fff4dd',metal(96,110),3);star(150,186,35,metal(117,67),8);
 } else if(kind==='candle'){
  shadow();
  rect(43,117,214,146,12,cyl(A,43,214));
  oval(150,263,107,19,cyl(A,43,214));
  oval(150,117,107,18,metal(43,214));
  oval(150,117,100,14,tint(A,.58));
  rect(147,92,6,25,2,D);
  oval(149,66,125,65,shade(c.createRadialGradient(150,65,1,150,65,65),['#ffb341cc','#ffb34100']));
  path('M156 16Q155 41 166 62C193 116 108 105 137 56Z',lin(149,16,146,97,'#ffb433','#ffea7b','#f07d15'));
  oval(150,76,8,15,'#ffffdd');
  oval(150,200,42,45,metal(107,86));oval(150,200,39,42,tint(A,-.15));branch(150,170,1.8,B);
  path('M50 250Q150 280 250 250',null,metal(45,206),4)
 } else if(kind==='bag'){
  shadow();
  for(let x of [165,134]){
   const p='M'+(x-60)+' 120c-15 -131 134 -131 120 0';
   path(p,null,tint(A,-.38),16);path(p,null,cyl(A,x-64,130),11)
  }
  path('M70 99L253 92 286 244 251 280 18 280Z',tint(A,-.5));
  path('M44 106H228L251 278H18Z',lin(45,98,206,293,tint(A,.25),A,tint(A,-.28)));
  path('M44 110H228L240 197Q136 219 30 197Z','#1d0d0a6a');
  path('M44 106H228L237 189Q136 211 32 189Z',cyl(A,30,232),tint(A,-.1),2);
  for(let x of [70,192]){rect(x,96,9,38,5,tint(A,-.2));oval(x+5,128,6,6,metal(x-2,12))}
  rect(106,185,59,25,7,metal(106,59));rect(126,185,19,25,5,metal(126,16));
  c.setLineDash([3,5]);path('M42 180Q140 198 228 180 M45 209L35 269H238L226 209',null,'#fee6',1.8)
 } else if(kind==='headphones'){
  shadow();
  path('M47 186C-9 -18 311 -18 253 186',null,cyl(A,31,242),30);
  path('M40 166C2 -29 304 -27 261 166',null,metal(30,231),4);
  for(let k of [-1,1]){
   c.save();c.translate(150,0);c.scale(k,1);
   tr(89,211,.17,1,()=>{
    rect(-39,-69,50,136,18,cyl(A,-39,50));
    rect(-3,-74,46,142,30,metal(-3,46));
    oval(32,0,19,56,cyl(A,14,37));
    rect(23,-86,17,89,9,metal(23,17));
    oval(32,5,14,18,metal(17,29));oval(32,5,9,13,cyl(A,21,19));
   });c.restore()
  }
 } else if(kind==='watch'){
  shadow(150,278,85);
  rect(96,14,108,268,19,cyl(A,96,108));
  for(let x of [90,176]){rect(x,62,34,170,10,metal(x,34))}
  rect(245,135,20,31,7,metal(245,20));
  oval(150,150,105,105,metal(45,210));
  oval(150,150,95,95,cyl(A,54,190));
  for(let i=0;i<60;i++)tr(150,150,T*i/60,1,()=>rect(-1.5,-87,i%5?2:4,i%5?4:14,1,B));
  path('M103 122L150 150 196 98',null,metal(103,95),7);
  path('M141 169L184 76',null,'#f77',2);
  oval(150,150,6,6,B)
 } else if(kind==='book'){
  shadow();
  path('M41 47Q51 26 82 26L248 16 263 34 216 55Z',tint(A,-.36));
  path('M47 54L71 32 248 21 255 35Z','#f8eaca');
  path('M44 47L256 33 260 271 53 282Q38 282 38 268V62Z',cyl(A,42,215));
  rect(41,49,22,228,7,cyl(A,41,22));
  for(let y of [62,73,239,250])rect(41,y,22,4,0,metal(41,22));
  path('M76 58L245 47 247 258 76 268Z',null,metal(76,170),4);
  star(161,116,29,B,8);branch(161,148,2.4,metal(127,69));
  for(let i=0;i<36;i++){let x=rnd()*150+87;if(Math.abs(x-159)>42)star(x,69+rnd()*176,3,B)}
 } else if(kind==='bottle'){
  shadow(150,278,95);
  rect(108,20,84,64,9,metal(108,84));
  path('M108 74Q71 91 71 121V260Q71 282 98 282H202Q229 282 229 260V121Q229 91 192 74Z',cyl(A,71,158));
  rect(107,69,86,8,3,metal(107,86));rect(72,260,156,9,3,metal(72,156));
  star(150,186,38,metal(113,76),7)
 }
 c.restore()
}

function drawDecor(ctx,kind,color,accent) {
  const c=ctx,A=color,B=accent,T=Math.PI*2;
  let seed=49;
  function rand(){seed=seed*16807%2147483647;return seed/2147483647}
  function tint(s,n){return '#'+[1,3,5].map(i=>{let v=parseInt(s.slice(i,i+2),16);return Math.round(v*(1-Math.abs(n))+(n>0?255*n:0)).toString(16).padStart(2,'0')}).join('')}
  function ramp(g,...cols){cols.forEach((s,i)=>g.addColorStop(i/(cols.length-1),s));return g}
  const lin=(x,y,u,v,...a)=>ramp(c.createLinearGradient(x,y,u,v),...a);
  const foil=(x,y,u,v,s)=>lin(x,y,u,v,tint(s,-.51),s,tint(s,.64),s,tint(s,-.39),tint(s,.24),s);
  function shape(s,d,stroke,w=1){let p=typeof d==='string'?new Path2D(d):d;if(s){c.fillStyle=s;c.fill(p)}if(stroke){c.lineWidth=w;c.strokeStyle=stroke;c.stroke(p)}}
  function ell(s,x,y,a,b=a){c.beginPath();c.ellipse(x,y,a,b,0,0,T);c.fillStyle=s;c.fill()}
  function line(s,x,y,u,v,w=1){c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.strokeStyle=s;c.lineWidth=w;c.stroke()}
  function at(x,y,r,z,f){c.save();c.translate(x,y);c.rotate(r);c.scale(z,z);f();c.restore()}
  function shadow(y,w){at(150,y,0,1,()=>{c.scale(1,.13);ell(ramp(c.createRadialGradient(0,0,0,0,0,w),'#16100689','#16100600'),0,0,w)})}
  function star(x,y,r,s,k){
    let pt=i=>[x+Math.sin(i*T/10)*r*(i%2?.45:1),y-Math.cos(i*T/10)*r*(i%2?.45:1)];
    for(let i=0;i<10;i++){let p=pt(i),q=pt(i+1),f=i%2?tint(s,-.38):k;shape(lin(x,y,...p,f,i%2?s:tint(s,.24)), 'M'+x+' '+y+' L'+p+' '+q+'Z',tint(s,.04),r*.006)}
  }
  function bauble(x,y,r,s,k,hang){
    if(hang)line(k,x,0,x,y-r,Math.max(1,r*.019));
    at(x,y,0,r/100,()=>{
      shape(foil(-13,0,13,0,k),'M-13-97L-12-114H12L13-97Z');
      shape(null,'M-6-114Q0-133 6-114',k,2.4);
      ell(ramp(c.createRadialGradient(-37,-48,5,0,0,100),tint(s,.86),tint(s,.35),s,tint(s,-.34),tint(s,-.63),tint(s,-.46),tint(s,.21)),0,0,100);
      if(r<17)return;
      shape('#ffffff45','M-84-33Q-61-95 3-88L-6-56Q-54-56-84-33');
      shape('#fffadc54','M54 51Q77 38 86 0Q82 51 35 73Z');
      for(let j=0;j<125;j++){let t=rand()*T,u=Math.sqrt(rand())*96;ell('#fff4ca6b',u*Math.sin(t),u*Math.cos(t),rand()*1.35)}
      for(let i=-1;i<=1;i++)shape(null,'M-97 '+(i*5-9)+'Q0 '+(i*8+59)+' 97 '+(i*5-9),i?k:tint(s,-.32),i?1.6:6);
      for(let i=-4;i<=4;i++){let u=Math.sin(i*.32)*98;star(u,25-u*u*.0035,6+Math.cos(i*.32)*4,k,'#fff5cd')}
      ell('#ffffffe6',-45,-58,9,6)
    });
  }
  function twig(x,y,dx,dy,w,snow){
    let L=Math.hypot(dx,dy),a=Math.atan2(dy,dx);
    at(x,y,a,1,()=>{
      line(tint(A,-.54),0,0,L,0,w*.35);
      for(let b of [-1,1]){
        for(let i=0;i<13;i++){
          let t=i/13,h=w*b*(.6+rand()*.45)*(1-t*.58);
          let col=tint(A,rand()*.36-.17);
          line(col,L*t,0,L*t+w*(.5+rand()*.9),h,1.35);
          if(snow&&b*dx<0&&rand()<.48)line('#dee9e5d6',L*t+w*.25,h*.55,L*t+w,h,1.35)
        }
      }
    })
  }
  function light(x,y,r){ell(ramp(c.createRadialGradient(x,y,0,x,y,r),'#FFF6CE','#ffbf413f','#ffa93100'),x,y,r);ell('#fff9dc',x,y,r*.155)}
  function bow(x,y,z){at(x,y,0,z,()=>{
    for(let i of [-1,1]){
      c.save();c.scale(i,1);
      shape(foil(20,40,86,13,A),'M-5-3Q50 7 63 84L40 72L19 91Q26 47-5-3',B,.9);
      shape(foil(0,-60,10,26,A),'M1 1Q87-108 113-44C147 25 86 48 1 1Z',B,1.3);
      shape(lin(26,0,114,10,tint(A,-.52),A,tint(A,-.7)),'M5 5Q89-18 113 6Q93 41 5 5',tint(A,.25),1);
      shape(null,'M10 0Q79-84 106-45',tint(A,.34),1.7);
      c.restore()
    }
    shape(foil(-17,-9,16,2,A),'M-14-13Q0-18 16-11L14 17Q-1 22-18 14Z',B,1)
  })}
  c.save();
  c.lineCap=c.lineJoin='round';
  switch(kind){
    case 'tree':{
      shadow(282,105);
      shape(foil(125,0,175,0,'#825032'),'M125 242H175L169 282H131Z');
      shape(tint(A,-.47),'M150 31L245 258Q150 281 55 258Z');
      for(let j=12;j>=1;j--){
        let p=j/12,y=25+p*225,w=11+82*p;
        for(let d of [-1,1]){
          for(let i=0;i<5;i++){
            let a=1-i*.175,l=w*a*(.83+rand()*.22);
            let u=y-14-rand()*12,v=15+(1-a)*13+rand()*9;
            line(tint(A,-.39),150,u,150+d*l,u+v,11);
            for(let k=0;k<6;k++){
              let t=k/6;
              twig(150+d*l*t,u+v*t,d*(l*(1-t)*.35+6),rand()*23-7,5+p*3,rand()>.42)
            }
          }
        }
        twig(148,y-16,3,27,6,false)
      }
      for(let j=0;j<6;j++){
        let y=59+j*35,w=13+j*13;
        for(let k=0;k<=j*2+5;k++){
          let t=k/(j*2+5);light(150+(t*2-1)*w,y+Math.sin(Math.PI*t)*10+rand()*4,7+rand()*7)
        }
        for(let k=0;k<2+j*.55;k++){
          let t=(k+.5)/(2+j*.55);bauble(150+(t*2-1)*w,y+17+rand()*13,3+j*.43,k%2?B:tint(B,.4),B,false)
        }
      }
      star(150,23,21,B,'#fff5bf');break;
    }
    case 'ornament':bauble(150,177,106,A,B,true);break;
    case 'cluster':bauble(241,139,47,A,B,true);bauble(67,114,58,B,A,true);bauble(152,217,72,A,B,true);break;
    case 'star':star(150,160,147,A,B);break;
    case 'gift':{
      shadow(277,138);
      shape(lin(47,104,181,292,tint(A,.1),tint(A,-.12),tint(A,-.5)),'M48 101L207 113V282L48 260Z');
      shape(tint(A,-.43),'M207 113L259 87V246L207 282Z');
      shape(foil(105,0,144,0,B),'M105 102L144 107V273L105 268Z');
      shape(tint(A,.18),'M42 79L94 55L265 66L209 96Z');
      shape(A,'M42 79L209 96V124L42 106Z');shape(tint(A,-.3),'M209 96L265 66V94L209 124Z');
      shape(foil(107,80,145,86,B),'M105 85L158 59L196 62L144 89V117L105 113Z');
      shape(tint(B,-.24),'M222 89L240 79V259L222 272Z');
      bow(143,76,.85);break;
    }
    case 'ribbon':bow(150,132,1.16);break;
    case 'pine':case 'wreath':{
      let ring=kind==='wreath',N=ring?83:42;
      for(let j=0;j<N;j++){
        let t=j/N,a=ring?T*t:0,x=ring?150+Math.sin(a)*106:47+t*211,y=ring?150-Math.cos(a)*106:152+Math.sin(t*5)*13;
        at(x,y,a,1,()=>{
          for(let v of [-1,1]) twig(0,0,-12-rand()*20,v*(12+rand()*(ring?12:30)),7,j%2);
          if(j%5===1)bauble(-3,4,7,B,B,false);
          if(j%3===0)bauble(0,-13,5,'#aa2930',B,false);
          if(j%4===0)light(1,16,8)
        });
      }
      break;
    }
    case 'snowflake':for(let i=0;i<6;i++)at(150,150,i*T/6,1,()=>{
      line(A,0,0,0,-134,8);line(B,-2,0,-2,-134,2);
      for(let k of [-1,1])for(let t of [32,72,97]){line(A,0,-t,k*29,-t-25,7);line(B,0,-t-2,k*29,-t-27,2)}
      star(0,-134,12,B,A)
    });break;
    case 'plant':case 'vase':{
      shadow(277,89);
      if(kind==='plant'){
        for(let i=0;i<11;i++)at(150,199,(rand()-.5)*2.1,.55+rand()*.6,()=>{
          line(tint(A,-.5),0,0,0,-90,4);
          shape(lin(-31,0,32,0,A,tint(A,.26),tint(A,-.5),A),'M0-50Q-64-77 0-160Q69-107 0-50');
          line('#ffffff4a',0,-55,0,-146,1.3)
        });
        shape(foil(92,0,208,0,B),'M92 181H208L193 277Q150 287 107 277Z');rectEdge();
      }else{
        shape(lin(60,0,236,0,tint(A,-.62),A,tint(A,.48),A,tint(A,-.12),tint(A,-.48)),'M107 38H193C144 169 308 137 204 278Q150 286 96 278C-8 137 156 169 107 38Z');
        ell(B,150,38,43,9);ell(tint(A,-.62),150,38,40,7);
        shape(null,'M74 191Q150 208 226 191 M74 197Q150 214 226 197',B,2)
      }
      function rectEdge(){shape(foil(87,0,213,0,B),'M87 180H213V195H87Z')}
      break;
    }
    case 'arch':shape(lin(31,22,248,281,tint(A,.35),A,tint(A,-.28)),'M34 281V128A116 116 0 0 1 266 128V281Z');
    shape(null,'M47 281V128A103 103 0 0 1 253 128V281',B,2);break;
  }
  c.restore();
}

/* Catalogue et composition de la vitrine. Coordonnées exprimées sur 1 200 × 900. */
const W=1200,H=900,PI=Math.PI,TAU=PI*2;
const catalog={
 mug:['Mug de bureau','#fff2d6','#be8c42',12],sock:['Chaussette solo','#b92736','#fff4d8',5],box:['Boîte vide','#0c6754','#f3cb81',3],
 perfume:['Parfum','#efa78d','#ac803c',14],candle:['Bougie','#e2d4b8','#d09648',8],bag:['Sac','#913837','#ddb265',38],
 headphones:['Casque audio','#254853','#d7bc82',69],watch:['Montre','#483029','#d4ae6e',49],book:['Carnet','#8f2334','#f6d395',9],bottle:['Gourde','#417273','#d3b479',15],
 tree:['Sapin illuminé','#215949','#EDBF74'],gift:['Paquet cadeau','#A92D38','#EAC782'],cluster:['Suspensions','#D8A459','#F9E2A6'],ornament:['Boule de Noël','#B33735','#F3C475'],star:['Étoile','#E6B25F','#FFF2BF'],pine:['Branche','#215949','#EDBF74'],wreath:['Couronne','#215949','#EDBF74'],snowflake:['Flocon','#a4d3e2','#f1faff'],ribbon:['Nœud','#A92D38','#EAC782'],vase:['Vase','#F2DFB9','#AD7D46'],plant:['Plante','#215949','#EDBF74'],arch:['Arche','#C4A87B','#F7DFB2'],plinth:['Podium','#dfc8a4','#ab7f40'],shelf:['Tablette','#84532e','#e8c788'],disk:['Disque','#9d2c3f','#ffd78a'],card:['Panneau','#05443e','#d6b66e'],text:['Texte','#fff2d4','#1d2636'],photo:['Photo','#ffffff','#172e34']
};
const palettes=[
 ['Épicéa','#08443d','#0b302e','#edd093','#e3c9a5','#fff2d2'],
 ['Grenat','#802839','#4c101c','#eac18a','#c98e65','#fff1d2'],
 ['Nuit polaire','#163860','#0f203e','#a6c9e6','#c8d9e8','#e5f4ff'],
 ['Argile','#d9ae8e','#5c3332','#dca676','#f2d8be','#421f23'],
 ['Jade','#bdd8c7','#305f56','#e3c08f','#ead9ba','#113938'],
 ['Carbone','#26272d','#17181b','#d5b58c','#97918b','#fff5dc'],
 ['Lavande','#d5caee','#433965','#e7cda7','#f1dcca','#34254d'],
 ['Papier','#f0eadc','#494b48','#f1d8b0','#d3b998','#222f36']
];
let lastID=0;
const uid=()=>Date.now().toString(36)+'x'+(++lastID).toString(36);
const clip=(x,a,b)=>Math.max(a,Math.min(x,b));
function mix(c,k){let u=parseInt(c.substring(1),16);return '#'+[16,8,0].map(shift=>Math.round((u>>shift&255)*(1-Math.abs(k))+(k>0?255*k:0)).toString(16).padStart(2,'0')).join('')}
function backdrop(n=0){let a=palettes[n];return {wall:a[1],frame:a[2],gold:a[3],floor:a[4],ink:a[5],light:70,pattern:n===0?'sky':n===1?'velvet':'smooth',lights:n<3,glazing:true,rim:true,photo:'',fade:72}}
function newObj(kind,x=600,y=472,w=260,h=w,custom={}){
 const [name,color,accent,price]=catalog[kind];return {id:uid(),kind,x,y,w,h,ang:0,alpha:100,hidden:false,locked:false,flip:false,color,accent,name,price:price??0,tagX:0,tagY:0,label:price!==undefined,font:'Fraunces',bold:true,words:'Votre message',shape:'simple',size:54,tracking:0,align:'center',photo:'',...custom}
}
const rangeRules=year===2?window.NCRAssortiment(catalog):null;
const isProduct=o=>rangeRules?rangeRules.product(o):catalog[o.kind]?.length===4||o.kind==='photo';
const priceFmt=new Intl.NumberFormat('fr-FR',{maximumFractionDigits:2});
const centsFmt=new Intl.NumberFormat('fr-FR',{minimumFractionDigits:2,maximumFractionDigits:2});
const money=n=>(rangeRules&&!Number.isInteger(n)?centsFmt:priceFmt).format(n)+' €';
function newScene(n=0){
 const bg=backdrop(n),objs=[];
 const add=(...a)=>objs.push(newObj(...a));
 const line=(t,x,y,w,h,size,font,color,tracking)=>add('text',x,y,w,h,{name:t,words:t,size,font,color,tracking});
 if(n===7){
  if(!rangeRules)return {bg,objs};
  const items=newScene(0).objs.filter(o=>o.required||o.kind==='text');
  items.find(o=>o.kind==='text').color=bg.ink;
  return {bg,objs:items};
 }
 let gold=bg.gold;
 if(n<3){
  add('tree',181,547,419,419,{color:n===2?'#496f87':'#124438',accent:gold});
  add('tree',1028,562,365,365,{color:n===2?'#60738f':'#194b3d',accent:gold});
  add('cluster',148,218,177,177,{color:n===1?'#e1ba71':'#dbad58',accent:n===2?'#a1c8ee':'#a02e37'});
  add('ornament',1030,199,139,139,{color:n===1?'#DDA359':'#b83838',accent:gold});
  add('star',1075,293,76,76,{color:gold});
  add('gift',129,726,148,148,{color:n===1?'#204f49':'#af3439',accent:gold});
  add('gift',1083,740,119,119,{color:'#b78f52',accent:'#fff2d1'});
 }else{
  add('arch',600,457,672,623,{color:mix(bg.wall,.23),accent:bg.gold});
  add('plant',150,558,360,360);add('vase',1055,587,288,288);
 }
 let kinds=[['sock','mug','box'],['mug','box','sock'],['box','sock','mug'],['book','perfume','candle'],['bottle','bag','book'],['watch','headphones','bottle'],['candle','perfume','bag']][n];
 if(rangeRules&&n>=3)kinds=['sock','mug','box'];
 [0,2,1].forEach(i=>{
   let x=[270,600,930][i],top=i===1?593:667,base=i===1?788:806;
   add('plinth',x,(top+base)/2,i===1?330:286,base-top,{color:i===1?mix(bg.floor,.20):bg.floor,accent:gold})
 });
 [0,2,1].forEach(i=>{
   let x=[270,600,930][i],top=i===1?593:667,sz=i===1?297:241,kind=kinds[i];
   add(kind,x,Math.round(top-.36*sz),sz,sz)
 });
 if(rangeRules){
  line('MAISON MINUIT',600,68,952,60,37,'Inter',gold,9);
  return rangeRules.identify({bg,objs});
 }
 line(['MAISON MINUIT','MAISON MINUIT','MAISON MINUIT','ATELIER AMBRE','RIVE GAUCHE','SONORA','ÉDITION N° 7'][n],600,68,952,60,37,'Inter',gold,9);
 line(['La magie d’offrir','Un mot de chacun','Un Noël tout doux','L’art du détail','Essentiels du jour','Montez le son','Les petits rituels'][n],600,247,662,104,75,'Fraunces',bg.ink,0);
 line(n<3?'CADEAUX À MOINS DE 15 €':'LA SÉLECTION DU MOMENT',600,329,640,45,22,'Inter',bg.ink,4);
 return {bg,objs}
}
function lin(c,x,y,u,v,...cols){let g=c.createLinearGradient(x,y,u,v);cols.forEach((s,i)=>g.addColorStop(i/(cols.length-1),s));return g}
function rd(c,x,y,r,...cols){let g=c.createRadialGradient(x,y,0,x,y,r);cols.forEach((s,i)=>g.addColorStop(i/(cols.length-1),s));return g}
function oval(c,x,y,rx,ry,col){c.beginPath();c.ellipse(x,y,rx,ry,0,0,TAU);c.fillStyle=col;c.fill()}
function rr(c,x,y,w,h,r,col){c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=col;c.fill()}
function seg(c,x,y,u,v,col,size=1){c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.strokeStyle=col;c.lineWidth=size;c.stroke()}
function sparkle(c,x,y,r,col){c.fillStyle=col;c.beginPath();for(let i=0;i<8;i++){let a=i*PI/4,d=i%2?r*.24:r;c.lineTo(x+Math.cos(a)*d,y+Math.sin(a)*d)}c.closePath();c.fill()}
function shine(c,x,y,r,col){oval(c,x,y,r,r,rd(c,x,y,r,col,col.slice(0,7)+'00'))}
function cover(c,img,x,y,w,h){let r=Math.max(w/img.width,h/img.height),iw=img.width*r,ih=img.height*r;c.drawImage(img,x+(w-iw)/2,y+(h-ih)/2,iw,ih)}
const pics=new Map(),sprites=new Map();
function shade(c,b){
 const {wall,frame,gold,floor,pattern,rim,lights,light}=b;
 const goldBar=lin(c,0,0,W,0,mix(gold,-.45),gold,mix(gold,.55),mix(gold,-.28),gold,mix(gold,-.44));
 rr(c,0,0,W,H,0,lin(c,0,105,0,775,mix(wall,-.43),wall,mix(wall,.04),mix(wall,-.39)));
 if(pattern==='velvet')for(let x=0;x<W;x+=60)rr(c,x,0,60,786,0,lin(c,x,0,x+60,0,'#00000022','#ffffff12','#ffffff00','#08000035','#00000022'));
 if(pattern==='panel')for(let x=10;x<W;x+=32){seg(c,x,0,x,777,'#0000001f',4);seg(c,x+3,0,x+3,777,'#ffffff2e',2)}
 if(b.photo&&pics.has(b.photo)){c.save();c.beginPath();c.rect(0,rim?124:0,W,rim?636:752);c.clip();c.globalAlpha=b.fade/100;cover(c,pics.get(b.photo),0,rim?124:0,W,rim?636:752);c.restore()}
 if(pattern==='sky'){
  let n=94;const rnd=()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296);
  for(let k=0;k<228;k++){
   let x=rnd()*W,y=rnd()*734;if(Math.abs(x-600)<375&&y>178&&y<360)continue;
   if(k%11===0)sparkle(c,x,y,4+rnd()*7,gold+'c0');else oval(c,x,y,1+rnd()*1.7,1+rnd()*1.7,k%3?'#fff5ce62':'#ffffff98');
  }
  for(let x of [70,216,364,489,620,740,799,869,1075,1120]){let y=430+(x%72)*3;shine(c,x,y,24,gold+'35');oval(c,x,y,4,4,gold+'56')}
 }
 if(light>0){
  c.save();c.globalAlpha=light/100;
  for(let x of [255,600,945]){
   let y=rim?118:-24;c.beginPath();c.moveTo(x-31,y);c.lineTo(x+31,y);c.lineTo(x+245,741);c.lineTo(x-245,741);c.closePath();c.fillStyle=lin(c,x,y,x,741,'#fff2be41','#ffe8a818','#ffe8a800');c.fill();
   shine(c,x,y,208,'#fff4bf51');shine(c,x,536,315,'#fff6ca26')
  }c.restore()
 }
 if(lights){
  let curve=x=>(rim?128:0)+43*Math.abs(Math.sin(x*PI/400));
  for(let x=0;x<1200;x+=5)seg(c,x,curve(x),x+5,curve(x+5),'#d0ab617a',2);
  for(let x=8;x<1200;x+=32){let y=curve(x)+6;seg(c,x,y-6,x,y,'#bdb488',3);shine(c,x,y+2,18,'#ffb6499d');oval(c,x,y+2,3.8,4.7,'#fff2b7')}
 }
 rr(c,0,735,W,165,0,lin(c,0,735,0,886,mix(floor,-.46),floor,mix(floor,.19),mix(floor,-.22)));
 for(let j=0;j<20;j++)seg(c,j*69-60,735,(j*69-60)*1.3-170,890,'#7c552411',1.8);
 if(!rim)return;
 rr(c,0,0,W,124,0,lin(c,0,0,0,124,mix(frame,.10),frame,mix(frame,-.10),mix(frame,-.27)));
 for(const y of [9,15,111,120])rr(c,0,y,W,y===9||y===120?4:1,0,goldBar);
 for(let x of [82,1118]){sparkle(c,x,64,23,gold);sparkle(c,x-18,49,6,gold);sparkle(c,x+19,79,6,gold);oval(c,x,64,4,4,creamArt)}
 for(const x of [0,1154]){
  rr(c,x,121,46,723,0,lin(c,x,0,x+46,0,mix(frame,-.35),mix(frame,.08),frame,mix(frame,-.18),mix(frame,-.45)));
  for(const z of [8,37])seg(c,x+z,122,x+z,845,gold+'94',1.7);
  for(let y of [128,138,805,813])rr(c,x,y,46,4,0,goldBar)
 }
 rr(c,0,834,W,66,0,lin(c,0,833,0,900,mix(frame,-.3),frame,mix(frame,.07),frame));
 for(let y of [835,844,890])rr(c,0,y,W,y===835?4:1.5,0,goldBar);
 for(let x of [65,445,825]){c.strokeStyle=gold+'66';c.lineWidth=1.5;c.strokeRect(x,854,311,23)}
}
const creamArt='#fff3c8';
function plinth(c,w,h,a,b){
 let r=Math.min(w*.09,h*.18),d=w/2,x=-d,y=-h/2+r,v=y+h-2*r;
 oval(c,0,v+2,d+15,r+5,'#3017053f');
 let side=lin(c,x,0,d,0,mix(a,-.42),mix(a,-.12),mix(a,.24),mix(a,.16),a,mix(a,-.23),mix(a,-.36),mix(a,-.18));
 let metal=lin(c,x,0,d,0,mix(b,-.55),b,mix(b,.6),mix(b,-.05),mix(b,-.34),b,mix(b,-.45));
 for(const [yy,f] of [[v,metal],[v-8,side],[y+6,metal],[y,mix(a,.36)]]){
  if(yy===v-8){rr(c,x,y,w,v-y-8,0,side)}
  oval(c,0,yy,d,r,f)
 }
}
function sprite(kind,col,accent){
 const key=kind+col+accent;if(sprites.has(key))return sprites.get(key);
 const b=document.createElement('canvas');b.width=b.height=kind==='tree'?900:600;
 const c=b.getContext('2d');c.scale(b.width/300,b.height/300);
 if(catalog[kind].length===4)drawProduct(c,kind,col,accent);else drawDecor(c,kind,col,accent);
 if(sprites.size>=32)sprites.delete(sprites.keys().next().value);sprites.set(key,b);return b
}
function drawText(c,o){
 let txt=o.headline?splitHeadline(c,o):o.words.split('\n').slice(0,6);let size=Math.min(o.size,o.h/(txt.length*1.12));let family=o.font;
 c.textBaseline='middle';c.textAlign='left';c.fillStyle=o.color;
 c.font=((o.bold||family==='Fraunces')?'700':'400')+' '+size+'px "'+family+'",Arial,sans-serif';
 if(o.shape==='badge'){rr(c,-o.w/2,-o.h/2,o.w,o.h,Math.min(o.h/2,24),o.accent);c.fillStyle=o.color}
 if(o.shape==='ombre'){c.shadowBlur=10;c.shadowOffsetY=3;c.shadowColor='#081018b0'}
 txt.forEach((s,j)=>{
   const glyphs=Array.from(s);let gap=o.tracking;
   let width=(gap?glyphs.reduce((n,k)=>n+c.measureText(k).width,0)+gap*(glyphs.length-1):c.measureText(s).width);
   let max=o.w-(o.shape==='badge'?32:0),scale=Math.min(1,max/Math.max(1,width));
   c.save();c.translate(o.align==='left'?-max/2:o.align==='right'?max/2-width*scale:-width*scale/2,(j-(txt.length-1)*.5)*size*1.12+size*.055);c.scale(scale,1);
   if(!gap)c.fillText(s,0,0);else{let x=0;glyphs.forEach(k=>{c.fillText(k,x,0);x+=gap+c.measureText(k).width})}c.restore()
 })
}
function tagWidth(o){return clip(o.w*.98,rangeRules?.extra(o)?182:145,306)}
function drawTag(c,o){
 let w=tagWidth(o),h=clip(w*.275,50,78),y=o.h*.465+13;
 if(rangeRules?.extra(o)&&!o.tagX&&!o.tagY){
  const ledge=w+28;
  rr(c,-ledge/2,y-13,ledge,14,5,lin(c,0,y-13,0,y+1,'#ffecb9','#d3ac69','#95692f'));
  rr(c,-ledge/2+2,y-12,ledge-4,3,1.5,'#fff5cd');
 }
 c.save();c.translate(o.tagX||0,y+h/2+(o.tagY||0));c.shadowColor='#1b0e0759';c.shadowBlur=6;c.shadowOffsetY=4;
 rr(c,-w/2,-h/2,w,h,7,o.tagBg||'#fffaef');c.shadowColor='transparent';
 c.strokeStyle='#b6925570';c.lineWidth=1.4;c.strokeRect(-w/2+5,-h/2+5,w-10,h-10);
 c.textAlign='center';c.textBaseline='middle';c.fillStyle=o.tagInk||'#1b302c';
 c.font='700 '+Math.round(h*.285)+'px Inter,Arial';c.fillText(o.name,0,-h*.16,w-24);
 c.font='700 '+Math.round(h*.36)+'px Inter,Arial';c.fillText(money(o.price),0,h*.205,w-20);c.restore()
}
function drawObj(c,o){
 if(o.hidden)return;c.save();c.globalAlpha=o.alpha/100;
 c.translate(o.x,o.y);c.rotate(o.ang*PI/180);
 const {kind:k,w,h,color:q,accent:f}=o;
 c.save();if(o.flip)c.scale(-1,1);
 switch(k){
 case 'photo':if(pics.has(o.photo))c.drawImage(pics.get(o.photo),-w/2,-h/2,w,h);break;
 case 'text':drawText(c,o);break;
 case 'plinth':plinth(c,w,h,q,f);break;
 case 'disk':oval(c,0,0,w/2,h/2,q);break;
 case 'card':rr(c,-w/2,-h/2,w,h,10,q);c.strokeStyle=f;c.lineWidth=3;c.strokeRect(-w/2+10,-h/2+10,w-20,h-20);break;
 case 'shelf':rr(c,-w/2,-h/2,w,h,1,lin(c,0,-h/2,0,h/2,f,q,mix(q,-.5)));break;
 default:c.drawImage(sprite(k,q,f),-w/2,-h/2,w,h);
 }
 c.restore();if(o.label)drawTag(c,o);c.restore()
}
function paint(canvas,s){
 let c=canvas.getContext('2d');c.save();c.setTransform(canvas.width/W,0,0,canvas.height/H,0,0);c.clearRect(0,0,W,H);
 shade(c,s.bg);for(let o of s.objs)drawObj(c,o);
 if(s.bg.glazing){
  let a=s.bg.rim?47:0,y=s.bg.rim?124:0,l=s.bg.rim?710:900;
  c.save();c.beginPath();c.rect(a,y,W-a*2,l);c.clip();
  const g=lin(c,0,0,1080,460,'#ffffff03','#ffffff0e','#ffffff00','#ffffff08','#ffffff00');rr(c,a,y,W-a*2,l,0,g);
  c.fillStyle='#ffffff07';c.beginPath();c.moveTo(422,110);c.lineTo(551,110);c.lineTo(160,848);c.lineTo(25,848);c.fill();c.restore()
 }
 c.restore()
}

const $=q=>document.querySelector(q),$$=q=>Array.from(document.querySelectorAll(q));
const paper=$('#paper'), box=$('#canvasBox'),ins=$('#inspector'),lib=$('#library'),rail=$('#rail');
function ico(name,size=18){return '<svg width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(icons[name]||'')+'</svg>'}
const esc=s=>String(s??'').replace(/[<>"'&]/g,k=>({'<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;','&':'&amp;'}[k]));
const button=(act,icon,label,cls='btn outline',v='')=>'<button class="'+cls+'" data-act="'+act+'" data-value="'+esc(v)+'">'+(icon?ico(icon):'')+esc(label)+'</button>';
const ib=(act,icon,label,cls='',v='',disabled=false)=>'<button data-act="'+act+'" title="'+esc(label)+'" aria-label="'+esc(label)+'" class="icon '+cls+'" data-value="'+esc(v)+'" '+(disabled?'disabled':'')+'>'+ico(icon,17)+'</button>';
$$('[data-icon]').forEach(n=>{n.innerHTML=ico(n.dataset.icon,n.dataset.icon==='ChevronDown'?14:18);if(n.tagName==='BUTTON')n.setAttribute('aria-label',n.getAttribute('aria-label')||n.title)});
$$('.top button').forEach((el,i)=>{el.title=el.getAttribute('aria-label')||['Fichier','Consignes','Saisir les votes','Présenter'][i];el.setAttribute('aria-label',el.title)});
const SCHEMA='ncr-studio-1',KEY='ncr.vitrine.studio.1.adoc.' + year;
const newProject=()=>({format:SCHEMA,A:newScene(0),B:newScene(1),beforeA:null,beforeB:null,votes:{a1:'',b1:'',a2:'',b2:'',note:''}});
let doc=newProject(),current='A',tab='products',sel=null,snap=true,loaded=false;
/* Le mode slogan réutilise les deux scènes, les votes et la sauvegarde du studio. */
let waiting=year===1;
const guided=()=>year===1 && doc.mode==='slogans';
const field=id=>$('#slogan-'+id.toLowerCase());
const slogan=id=>doc[id].objs[1].words;
const terms=text=>text.normalize('NFC').match(/[\p{L}\p{N}]+(?:['’‑-][\p{L}\p{N}]+)*/gu)||[];
const canonical=text=>terms(text).join(' ').toLocaleLowerCase('fr').replace(/[’]/g,"'");
function sloganScene(id,src,ink,words=''){
 const bg=backdrop(7);
 bg.glazing=false;
 return {bg,objs:[
  newObj('photo',600,450,W,H,{photo:src,locked:true,label:false,name:'Vitrine élue'}),
  newObj('text',600,262,752,124,{locked:true,label:false,name:'Slogan '+id,words,
    size:56,font:'Fraunces',shape:'ombre',color:ink,headline:true})
 ]};
}
function restoreSlogans(project){
 const source=project.A.objs[0]?.photo;
 if(!source || project.beforeA || project.beforeB)throw Error('Projet incomplet');
 const ink=project.A.objs[1]?.color;
 for(const id of ['A','B']){
  const items=project[id].objs;
  if(items.length!==2 || items[0].kind!=='photo' || items[0].photo!==source ||
     items[1].kind!=='text')throw Error('Structure du projet incorrecte');
  project[id]=sloganScene(id,source,ink,items[1].words.replace(/[\r\n]/g,' '));
 }
 project.mode='slogans';
}
// Même typographie pour les deux propositions. Chercher la coupure la plus équilibrée.
function splitHeadline(ctx,o){
 const text=o.words.trim().replace(/\s+/gu,' ');
 ctx.font='700 '+o.size+'px Fraunces,Arial,sans-serif';
 if(ctx.measureText(text).width<=o.w)return [text];
 const parts=text.split(' ');let best=[text],width=Infinity;
 for(let i=1;i<parts.length;i++){
  const pair=[parts.slice(0,i).join(' '),parts.slice(i).join(' ')];
  if(/^[?!:;,]/.test(pair[1]))continue;
  const w=Math.max(...pair.map(line=>ctx.measureText(line).width));
  if(w<width){best=pair;width=w}
 }
 return best;
}
function chooseSide(id){
 if(!guided())return;
 current=id;sel=null;groupKey=null;
 updateTools();paintSoon();
}
function updateSlFields(){
 let warning='';
 for(const id of ['A','B']){
  const input=field(id),text=slogan(id),n=terms(text).length;
  if(input.value!==text)input.value=text;
  input.closest('label').classList.toggle('sl-selected',current===id);
  const invalid=n>7 || (!!text.trim()&&!n);
  input.setAttribute('aria-invalid',String(invalid));
  $('#count-'+id).textContent=n+' / 7 mots';
  if(invalid)warning=n>7?'Slogan '+id+' trop long. Gardez sept mots maximum.':'Ajoutez un mot au slogan '+id+'.';
 }
 if(!warning&&canonical(slogan('A'))&&canonical(slogan('A'))===canonical(slogan('B')))
  warning='Essayez une idée différente pour le second slogan.';
 if($('#sl-advice').textContent!==warning)$('#sl-advice').textContent=warning;
 $('#hint').textContent='Slogan '+current+' sélectionné pour l’export';
 paper.setAttribute('aria-label','Slogan '+current+' sur la vitrine élue. '+(slogan(current)||'À compléter'));
}
function validSlogans(mode){
 if(waiting)return false;
 if(!guided())return true;
 const both=mode==='blind'||mode==='AB';
 for(const id of both?['A','B']:[mode]){
  const n=terms(slogan(id)).length;
  if(!n||n>7){
   field(id).focus();
   toast(n?'Raccourcissez le slogan '+id+' à sept mots maximum.':'Saisissez le slogan '+id+'.');
   return false;
  }
 }
 if(both&&canonical(slogan('A'))===canonical(slogan('B'))){
  field('B').focus();toast('Choisissez deux slogans différents.');return false;
 }
 return true;
}
function workshopView(){
 if(year!==1)return;
 const active=guided();
 document.body.classList.toggle('slogan-mode',active);
 document.body.classList.toggle('slogan-start',waiting);
 if(active||waiting)document.body.classList.remove('props');
 $('#workspace').hidden=waiting;
 $('#slogan-welcome').hidden=!waiting;
 $('#slogan-panel').hidden=!active;
 for(const id of ['A','B'])$('#tabs [data-act="'+id+'"]').textContent=(active?'Slogan ':'Vitrine ')+id;
 $('#tabs').setAttribute('aria-label',active?'Choisir le slogan à afficher et exporter':'Choisir la vitrine');
 paper.tabIndex=active?-1:0;
 if(!active)paper.setAttribute('aria-label','Vitrine en cours. Sélectionnez un objet ou utilisez la liste des calques.');
 const status=$('#slogan-status');
 status.textContent='';
 $(waiting?'#slogan-drop':active?'#slogan-panel':'#slogan-drop').append(status);
 if(!waiting)resizeBox();
}
function startStudio(){
 if(waiting){waiting=false;refresh();return}
 ask('Ouvrir l’atelier libre ?','Un nouveau projet remplacera les deux slogans. Enregistrez le projet dans Fichier pour conserver une copie.',()=>{
  record();doc=newProject();current='A';sel=null;refresh(true)
 },'Ouvrir');
}
function importStatus(message){
 if(waiting||guided())$('#slogan-status').textContent=message;
 else toast(message);
}
async function decodeVitrine(file){
 if(file.size>24*1024*1024)throw Error('Le PNG dépasse 24 Mo. Demandez l’export individuel de la vitrine.');
 const head=new DataView(await file.slice(0,24).arrayBuffer());
 if(head.byteLength!==24||head.getUint32(0)!==0x89504e47||head.getUint32(4)!==0x0d0a1a0a||
    head.getUint32(8)!==13||head.getUint32(12)!==0x49484452)
   throw Error('Choisissez un fichier PNG exporté depuis l’atelier.');
 const w=head.getUint32(16),h=head.getUint32(20);
 if(w===3200&&h===1300)throw Error('Ce PNG contient deux vitrines. Demandez l’image individuelle de la vitrine élue.');
 if(!w||!h||Math.abs(3*w-4*h)>3)throw Error('Format attendu : une seule vitrine PNG au format 4/3. Utilisez « Exporter ma vitrine ».');
 if(w*h>24000000)throw Error('Image trop grande. Utilisez le PNG original de l’atelier.');
 const url=URL.createObjectURL(file);
 try{
  const im=new Image();im.src=url;await im.decode();
  if(im.naturalWidth!==w||im.naturalHeight!==h)throw Error();
  const cv=document.createElement('canvas'),ctx=cv.getContext('2d');
  const ratio=Math.min(1,2400/w,1800/h);
  cv.width=Math.round(w*ratio);cv.height=Math.round(h*ratio);
  ctx.drawImage(im,0,0,cv.width,cv.height);
  const area=ctx.getImageData(cv.width*.2,cv.height*.24,Math.max(1,cv.width*.6),Math.max(1,cv.height*.10)).data;
  let lum=0;
  for(let i=0;i<area.length;i+=4)lum+=area[i]*.2126+area[i+1]*.7152+area[i+2]*.0722;
  const ink=lum*4/area.length>145?'#102336':'#fff5d8';
  // Garder les dimensions de l’export simple 2400 × 1800 et partager une seule image entre A et B.
  let src=cv.toDataURL('image/webp',.96);
  if(!src.startsWith('data:image/webp')||src.length>1950000)src=cv.toDataURL('image/jpeg',.94);
  if(src.length>1950000)src=cv.toDataURL('image/jpeg',.82);
  if(src.length>1950000){
   cv.width=Math.min(w,1600);cv.height=Math.min(h,1200);ctx.drawImage(im,0,0,cv.width,cv.height);
   src=cv.toDataURL('image/jpeg',.86);
  }
  await bitmap(src);
  return {src,ink};
 }catch{throw Error('Impossible de lire ce PNG. Demandez un nouvel export de la vitrine.')}
 finally{URL.revokeObjectURL(url)}
}
let importSerial=0;
async function loadVitrine(files){
 if(!files.length)return;
 const serial=++importSerial,prior=doc;
 if(files.length!==1)return importStatus('Déposez un seul PNG, celui de la vitrine élue.');
 importStatus('Ouverture du PNG…');
 try{
  const {src,ink}=await decodeVitrine(files[0]);
  if(serial!==importSerial||doc!==prior)return;
  importStatus('');
  function applyImage(){
   if(serial!==importSerial||doc!==prior)return;
   const keep=guided();
   if(!waiting)record();
   doc={format:SCHEMA,mode:'slogans',beforeA:null,beforeB:null,votes:newProject().votes,
    A:sloganScene('A',src,ink,keep?slogan('A'):''),
    B:sloganScene('B',src,ink,keep?slogan('B'):'')};
   waiting=false;current='A';sel=null;refresh(true);
   field('A').focus({preventScroll:true});
  }
  if(waiting)applyImage();
  else ask('Changer de vitrine ?',guided()?'Vos deux slogans restent en place. Les votes et les notes seront effacés pour le nouveau test.':'Le PNG remplacera le projet affiché. Pour conserver le projet, annulez et enregistrez-le dans Fichier.',applyImage,'Remplacer');
 }catch(err){if(serial===importSerial&&doc===prior)importStatus(err.message)}
}
if(year===1){
 const file=$('#slogan-file'),drop=$('#slogan-drop');
 file.onchange=()=>{loadVitrine(Array.from(file.files));file.value=''};
 document.addEventListener('dragover',e=>{
  if((waiting||guided())&&Array.from(e.dataTransfer.types).includes('Files')){
   e.preventDefault();drop.classList.add('sl-over');
  }
 });
 document.addEventListener('dragleave',e=>{if(!e.relatedTarget)drop.classList.remove('sl-over')});
 document.addEventListener('drop',e=>{
  drop.classList.remove('sl-over');
  if((waiting||guided())&&e.dataTransfer.files.length){
   e.preventDefault();if(loaded&&!$('dialog[open]'))loadVitrine(Array.from(e.dataTransfer.files));
  }
 });
 for(const id of ['A','B']){
  const input=field(id);
  input.addEventListener('focus',()=>chooseSide(id));
  input.addEventListener('keydown',event=>{
   if(event.key==='Enter'&&!event.isComposing){
    event.preventDefault();
    if(id==='A')field('B').focus();else $('#slogan-compare').focus();
   }
  });
  input.addEventListener('input',()=>{
   if(!guided())return;
   const value=input.value.replace(/[\n\r]+/g,' ');
   if(current!==id)chooseSide(id);
   record('slogan-'+id);doc[id].objs[1].words=value;
   persist();updateTools();paintSoon();
  });
 }
}
function sloganVotes(){
 const v=doc.votes;
 const box=(label,key)=>'<label class="label">'+label+'<input type="number" step="1" min="0" max="999" inputmode="numeric" data-vote="'+key+'" value="'+esc(v[key])+'"></label>';
 const d=modal('Le vote des quatre camarades','<p>Combien ont choisi A ? Combien ont choisi B ?</p>'+
  duo(box('Slogan A','a1'),box('Slogan B','b1'))+'<p class="result" aria-live="polite"></p>'+
  '<label class="label">Mots retenus et observations<textarea data-vote="note" rows="3" maxlength="220">'+esc(v.note)+'</textarea></label>'+
  '<div class="end">'+button('resetvotes','RotateCcw','Effacer les votes','textbtn danger')+button('close','Check','Terminé','btn primary')+'</div>');
 function results(){
  const a=Number(v.a1),b=Number(v.b1);
  d.querySelector('.result').textContent=v.a1===''||v.b1===''?'Inscrivez les deux résultats, même si l’un vaut zéro.':
   a+b!==4?'Total : '+(a+b)+' voix. Vérifiez le nombre de testeurs.':
   a===b?'Égalité. Départagez les slogans à l’aide des mots retenus.':
   'Le slogan '+(a>b?'A':'B')+' arrive en tête avec '+Math.max(a,b)+' voix sur 4.';
 }
 d.querySelectorAll('[data-vote]').forEach(n=>n.oninput=()=>{
  const key=n.dataset.vote;
  if(key!=='note'&&n.value!=='')n.value=String(clip(Math.trunc(Number(n.value)),0,999));
  if(n.value!==v[key]){record('vote'+key);v[key]=n.value;persist();results();updateTools()}
 });
 results();
}

const past=[],future=[],mobile=matchMedia('(max-width:850px)');
const active=()=>current,scene=()=>doc[current],getScene=id=>doc[id==='before'?'before'+current:id],focusObj=()=>scene().objs.find(o=>o.id===sel);
const objName=o=>o.kind==='text'?o.words||'Texte':o.name||catalog[o.kind][0];
const cp=o=>JSON.parse(JSON.stringify(o));
const mobileProps=()=>mobile.matches&&document.body.classList.contains('props');
let toastTM=0,saveTM=0,paintHandle=0,groupKey=null,lastEdit=0;
function toast(msg){clearTimeout(toastTM);$('#toasts').textContent=msg;toastTM=setTimeout(()=>$('#toasts').textContent='',3200)}
function snapshot(){return {json:pack(doc),sel,current}}
function record(key){
 let now=Date.now();if(!key||key!==groupKey||now-lastEdit>820){
  past.push(snapshot());let bytes=0;for(let i=past.length-1;i>=0;i--){bytes+=past[i].json.length;if((bytes>24000000||past.length-i>55)&&i<past.length-1){past.splice(0,i+1);break}}
 }
 future.length=0;groupKey=key;lastEdit=now;
}
function moveHistory(from,to){if(!from.length)return;to.push(snapshot());const s=from.pop();doc=unpack(s.json);sel=s.sel;current=s.current;groupKey=null;refresh(true)}
function save(){
 clearTimeout(saveTM);saveTM=0;if(!loaded||waiting)return;
 try{localStorage.setItem(KEY,pack(doc));$('#saved').innerHTML=ico('CheckCheck',16)+'Enregistré ici';$('#saved').classList.remove('warn')}
 catch{$('#saved').innerHTML=ico('AlertTriangle',16)+'Sauvegarde manuelle';
 if(!$('#saved').classList.contains('warn'))toast('Sauvegarde locale indisponible. Gardez une copie via Fichier.');$('#saved').classList.add('warn');$('#saved').title='Utilisez Fichier → Enregistrer le projet pour ne rien perdre.'}
}
function persist(){clearTimeout(saveTM);saveTM=setTimeout(save,400)}
window.addEventListener('pagehide',()=>{if(saveTM)save()});
// Le retour peut suivre la dernière saisie avant la sauvegarde différée.
$('#catalogue').addEventListener('click', event => {
  if (saveTM) save();
  if (!$('#saved').classList.contains('warn')) return;
  event.preventDefault();
  const destination = event.currentTarget.href;
  ask('Sauvegarde locale indisponible',
    'Pour garder tes modifications, annule et choisis « Fichier » puis « Enregistrer le projet A + B » avant de quitter.',
    () => location.assign(destination), 'Quitter quand même');
});
function updateTools(){
 for(const id of ['A','B']){let b=$('[data-act="'+id+'"]');b.classList.toggle('on',id===current);b.setAttribute('aria-pressed',String(id===current))}
 $('[data-act="undo"]').disabled=!past.length;$('[data-act="redo"]').disabled=!future.length;
 let sn=$('[data-act="snap"]');sn.classList.toggle('active',snap);sn.setAttribute('aria-pressed',String(snap));
 if(guided()){updateSlFields();return}
 let o=focusObj();$('#hint').textContent=o?(o.locked?'Élément verrouillé':objName(o)+' · '+Math.round(o.w)+' × '+Math.round(o.h)):year===2?'Gardez la zone du slogan libre':'Cliquez sur un élément pour le personnaliser';
}
function paintSoon(){
 if(!paintHandle)paintHandle=requestAnimationFrame(()=>{paintHandle=0;paint(paper,scene());overlay();updateTools()})
}
function refresh(change=false){
 workshopView();
 if(waiting)return;
 if(change)persist();
 if(!guided()){renderRail();renderLib();renderInspector()}
 updateTools();paintSoon()
}
function setTab(id){if(id!=='prop')tab=id;document.body.classList.toggle('props',id==='prop');renderRail();if(id==='prop')renderInspector();else renderLib();lib.scrollTop=ins.scrollTop=0}
function selectObj(id,props=true){
 sel=id;groupKey=null;if(props&&mobile.matches)document.body.classList.add('props');
 renderRail();renderInspector();ins.scrollTop=0;if(tab==='layers')renderLib();updateTools();overlay()
}
/* Défi des 2e année. Un seul point d'entrée pour les achats sur catalogue,
   les images, le glisser-déposer et les duplications. */
function canAddProduct(){
 if(!rangeRules || !rangeRules.full(scene()))return true;
 toast('Trois ajouts sur trois. Retirez un produit en plus pour en essayer un autre.');
 return false;
}
function productPanel(){
 const items=rangeRules.extras(scene()),full=items.length>=rangeRules.limit;
 const baseRows=rangeRules.base.map(kind=>{
  const item=rangeRules.mandatory(scene(),kind),missing=rangeRules.needsRepair(item);
  const title=catalog[kind][0];
  return '<button class="sl-product" data-act="'+(missing?'restoregift':'pick')+
   '" data-value="'+(missing?kind:item.id)+'" title="'+(missing?'Rétablir':'Sélectionner')+' '+esc(title)+'">'+
   '<canvas aria-hidden="true" width="180" height="180" data-object="'+kind+'"></canvas><span>'+
   title+(missing?'<small>Rétablir</small>':'')+'</span><b>'+money(catalog[kind][3])+'</b></button>';
 }).join('');
 const rows=items.map(o=>{
  const name=esc(o.name.trim()||'Produit sans nom');
  const marker=o.hidden?'Masqué · ':o.locked?'Verrouillé · ':'';
  return '<div class="extra-row"><button data-act="pick" data-value="'+o.id+'" title="Sélectionner '+name+'">'+
   '<span>'+esc(marker)+name+'</span><b>'+esc(money(o.price))+'</b></button>'+
   ib('removeextra','X',o.locked?'Déverrouillez cet article pour le retirer':'Retirer '+name,'',o.id,o.locked)+'</div>';
 }).join('');
 const selected=items.length>0;
 return '<div class="sl-pitch"><strong>'+(current==='A'?'A · Faire sourire':'B · Rassurer')+
  '</strong><p>Gardez les prix visibles et le cadre libre pour le slogan des élèves de 1re année.</p>'+
  button('brief','BookOpen','Consignes · 2 h','sl-link')+'</div>'+
  '<h3>Les 3 cadeaux à garder</h3><div class="sl-products">'+baseRows+'</div>'+
  '<div class="extra-heading"><h3>Produits en plus</h3><span id="extra-count" role="status" aria-label="Produits en plus dans la vitrine '+current+'">'+items.length+' / 3</span></div>'+
  '<p class="extra-help">'+(full?'Pour changer de produit, retirez-en un avec la croix.':'Facultatif · 15 € maximum par cadeau')+'</p>'+
  (selected?'<div class="extra-chosen">'+rows+'</div>':'')+
  (selected&&items.length<=3?button('arrange','AlignCenterHorizontal','Ranger les produits','sl-link arrange'):'')+
  '<button class="btn primary full extra-import" data-act="upload" data-value="product" '+(full?'disabled':'')+'>'+ico('ImagePlus')+'Importer un produit</button>'+
  '<div class="extra-catalog"><h3>Ou choisissez dans le catalogue</h3>'+
  assetList(['candle','book','perfume','bottle'])+
  '<details class="other-models"><summary>Autres modèles</summary><p>Ces articles dépassent 15 €. Utilisez leur visuel pour proposer un autre modèle à petit prix.</p>'+
  assetList(['bag','headphones','watch'])+'</details></div>';
}
function productForm(item,edit=false,point){
 if(!edit&&!canAddProduct())return;
 const initial=scene();
 const fromCatalog=item.kind!=='photo';
 const high=fromCatalog&&!edit&&catalog[item.kind][3]>rangeRules.ceiling;
 const title=edit?'Modifier le produit':high?'Proposer un autre modèle':'Ajouter un produit';
 const intro=high?'Le modèle du catalogue coûte '+money(catalog[item.kind][3])+'. Donnez un nom et un prix cohérent à un autre modèle de ce type.':'Le nom et le prix apparaîtront sur la vitrine.';
 const d=modal(title,'<div class="extra-preview"><canvas width="180" height="180" aria-hidden="true"></canvas><p>'+intro+'</p></div>'+
  '<label class="label" for="product-name">Nom du produit</label><input id="product-name" type="text" maxlength="38" autocomplete="off" placeholder="Nom à afficher">'+
  '<label class="label" for="product-price">Prix en euros · 15 € maximum</label><input type="text" id="product-price" inputmode="decimal" maxlength="8" autocomplete="off" placeholder="Ex. 9,90" aria-describedby="product-error">'+
  '<p id="product-error" role="alert"></p><div class="end">'+button('close','','Annuler','btn outline')+
  '<button type="button" class="btn primary" id="product-add">'+(edit?'Enregistrer':'Ajouter')+'</button></div>');
 const preview=d.querySelector('canvas'), name=d.querySelector('#product-name');
 const price=d.querySelector('#product-price'), error=d.querySelector('#product-error');
 if(fromCatalog)drawThumb(preview,item.kind);
 else{
  const image=pics.get(item.photo), scale=154/Math.max(image.width,image.height);
  preview.getContext('2d').drawImage(image,90-image.width*scale/2,90-image.height*scale/2,image.width*scale,image.height*scale);
 }
 if(edit){name.value=item.name;price.value=String(item.price).replace('.',',')}
 function validate(){
  const costs=rangeRules.parsePrice(price.value);
  const invalid=!name.value.trim()?name:costs===null?price:null;
  name.setAttribute('aria-invalid',String(invalid===name));
  price.setAttribute('aria-invalid',String(invalid===price));
  error.textContent=invalid===name?'Indiquez le nom du produit.':invalid===price?'Saisissez un prix entre 0,01 € et 15 €, avec deux décimales au maximum.':'';
  return invalid;
 }
 function confirm(){
  const invalid=validate();if(invalid){invalid.focus();return}
  if(scene()!==initial || (edit&&!initial.objs.includes(item))){d.close();return}
  if(edit)record();
  Object.assign(item,{price:rangeRules.parsePrice(price.value),name:name.value.trim(),label:true,hidden:false});
  if(!item.alpha)item.alpha=100;
  d.close();
  if(edit)refresh(true);
  else place(item,point);
 }
 d.querySelector('#product-add').onclick=confirm;
 price.addEventListener('blur',()=>{if(price.value)validate()});
 for(const input of [name,price]){
  input.addEventListener('input',()=>{if(error.textContent)validate()});
  input.addEventListener('keydown',e=>{
   if(e.key==='Enter'&&!e.isComposing){e.preventDefault();if(input===name)price.focus();else confirm()}
  });
 }
 name.focus();
}
function repairGift(kind){
 if(!rangeRules||!rangeRules.base.includes(kind))return;
 const item=rangeRules.mandatory(scene(),kind);
 if(!item){
  const fresh=newScene(0).objs.find(o=>o.kind===kind);
  place(fresh);return;
 }
 record();
 Object.assign(item,{name:catalog[kind][0],price:catalog[kind][3],hidden:false,label:true,alpha:100});
 sel=item.id;refresh(true);
}
function removeItem(o){
 if(!o||o.locked)return;
 if(o.required){toast('Ce cadeau fait partie des trois produits à garder.');return}
 const auto=rangeRules?.extra(o)&&rangeRules.automatic(scene());
 record();scene().objs=scene().objs.filter(i=>i!==o);
 if(auto)rangeRules.arrange(scene());
 sel=null;if(rangeRules)document.body.classList.remove('props');refresh(true);
}
function checkAssortment(mode){
 if(!rangeRules)return true;
 for(const id of mode==='AB'?['A','B']:[mode]){
  const message=rangeRules.issue(doc[id]);
  if(!message)continue;
  current=id;sel=null;tab='products';document.body.classList.remove('props');refresh();
  const d=modal('Vitrine '+id+' à vérifier','<p>'+esc(message)+'</p><div class="end">'+button('close','Check','Retour aux produits','btn primary')+'</div>');
  d.addEventListener('close',()=>{lib.scrollTop=0;lib.scrollIntoView({block:'nearest'})},{once:true});
  return false;
 }
 return true;
}

function place(o,point){
 if(scene().objs.length>=72)return toast('Limite de 72 éléments par vitrine.');
 const added=rangeRules?.extra(o);
 if(added&&!canAddProduct())return;
 const auto=added&&!point&&rangeRules.automatic(scene());
 if(added)rangeRules.position(scene(),o,point);
 else if(point){o.x=Math.round(point.x);o.y=Math.round(point.y)}
 record();scene().objs.push(o);
 if(auto)rangeRules.arrange(scene());
 sel=o.id;
 document.body.classList.toggle('props',!added);
 if(added&&mobile.matches){tab='products';lib.scrollTop=0}
 ins.scrollTop=0;refresh(true);
 if(added){
  toast(o.name+' · '+rangeRules.extras(scene()).length+' sur 3 ajouts dans '+current);
  if(mobile.matches)$('#stage').scrollIntoView({block:'nearest'});
 }
}
function spawn(k,point){
 if(!Object.hasOwn(catalog,k)||k==='photo')return;
 const dim={plinth:[335,148],shelf:[450,30],tree:[420,420],card:[420,205],pine:[370,315],star:[130,130],ornament:[185,185],disk:[250,250],snowflake:[156,156],gift:[168,168],arch:[370,453]};
 const [a,b]=dim[k]||[246,246],o=newObj(k,600,464,a,b);
 if(rangeRules&&isProduct(o)&&!rangeRules.validPrice(o.price))return productForm(o,false,point);
 place(o,point)
}
function removeSelected(){removeItem(focusObj())}
function stack(delta,index=-1){
 const items=scene().objs,o=focusObj();if(!o||o.locked)return;
 const i=items.indexOf(o),j=index>=0?index:clip(i+delta,0,items.length-1);if(i===j)return;record();items.splice(i,1);items.splice(j,0,o);refresh(true)
}
function resizeBox(){const rect=$('#surface').getBoundingClientRect();const width=Math.floor(Math.min(rect.width,rect.height*W/H));box.style.width=width+'px';box.style.height=(width*H/W)+'px'}
new ResizeObserver(resizeBox).observe($('#surface'));
mobile.addEventListener('change',()=>{document.body.classList.toggle('props',!!sel&&mobile.matches);renderRail();resizeBox()});
function overlay(){
 let o=focusObj(),s=$('#selection');s.hidden=!o||o.hidden||o.locked;if(s.hidden)return;
 Object.assign(s.style,{left:((o.x-o.w/2)*100/W)+'%',top:((o.y-o.h/2)*100/H)+'%',width:o.w*100/W+'%',height:o.h*100/H+'%',transform:'rotate('+o.ang+'deg)'})
}
function point(e){let r=paper.getBoundingClientRect();return {x:(e.clientX-r.left)*W/r.width,y:(e.clientY-r.top)*H/r.height}}
function rel(p,o){const rad=-o.ang*PI/180,dx=p.x-o.x,dy=p.y-o.y;return {x:dx*Math.cos(rad)-dy*Math.sin(rad),y:dx*Math.sin(rad)+dy*Math.cos(rad)}}
function hit(p){
 const a=scene().objs;
 for(let i=a.length-1;i>=0;i--){
  let o=a[i];if(o.hidden||o.locked||!o.alpha)continue;
  const t=rel(p,o),x=t.x/o.w+.5,y=t.y/o.h+.5;
  if(o.label&&Math.abs(t.x-(o.tagX||0))<tagWidth(o)/2&&t.y-(o.tagY||0)>=o.h*.465+13&&t.y-(o.tagY||0)<=o.h*.465+13+clip(tagWidth(o)*.275,50,78))return o;
  if(x<0||x>=1||y<0||y>=1)continue;
  if(['text','photo','disk','shelf','card','plinth'].includes(o.kind))return o;
  const s=sprite(o.kind,o.color,o.accent);
  if(s.getContext('2d').getImageData(Math.floor((o.flip?1-x:x)*s.width),Math.floor(y*s.height),1,1).data[3]>15)return o;
 }
 return null
}
let drag=null;
function guide(axis,v){let a=$(axis==='x'?'.vert':'.hor');a.hidden=v==null;if(v!=null)a.style[axis==='x'?'left':'top']=v*100/(axis==='x'?W:H)+'%'}
function snapTo(o,key,value,enabled){
 let size=key==='x'?'w':'h',max=key==='x'?W:H,limit=6*W/Math.max(1,paper.clientWidth);
 let best=limit,diff=0,show=null;
 function attempt(dest,d){if(Math.abs(d)<best){best=Math.abs(d);diff=d;show=dest}}
 if(enabled){
  attempt(max/2,max/2-value);attempt(0,o[size]/2-value);attempt(max,max-o[size]/2-value);
  for(let t of scene().objs)if(t!==o&&!t.hidden)for(let f of [-.5,0,.5]){
   let dest=t[key]+f*t[size];attempt(dest,dest-value-f*o[size])
  }
 }
 guide(key,show);return clip(value+diff,0,max)
}
box.addEventListener('pointerdown',e=>{
 if(guided())return;
 if(e.button!==0||drag||!loaded)return;
 const handle=e.target.dataset.handle,p=point(e),o=handle?focusObj():hit(p);
 if(!o){selectObj(null);return}
 e.preventDefault();if(sel!==o.id)selectObj(o.id);
 paper.focus({preventScroll:true});box.setPointerCapture(e.pointerId);
 drag={id:e.pointerId,handle,p,o,start:{...o},moved:false,angle:Math.atan2(p.y-o.y,p.x-o.x)}
});
box.addEventListener('pointermove',e=>{
 if(!drag){if(e.pointerType==='mouse'&&e.target===paper)paper.style.cursor=hit(point(e))?'grab':'default';return}
 if(drag.id!==e.pointerId)return;let p=point(e),{start:s,o,handle}=drag,dx=p.x-drag.p.x,dy=p.y-drag.p.y;
 if(!drag.moved){if(Math.hypot(dx,dy)<3)return;record();drag.moved=true}
 if(handle==='rotate'){
  let a=s.ang+180/PI*(Math.atan2(p.y-s.y,p.x-s.x)-drag.angle);if(e.shiftKey)a=Math.round(a/15)*15;o.ang=Math.round((a+540)%360-180)
 }else if(handle){
  let a=clip(Math.hypot(p.x-s.x,p.y-s.y)/Math.max(1,Math.hypot(drag.p.x-s.x,drag.p.y-s.y)),Math.max(22/s.w,14/s.h),Math.min(1440/s.w,1100/s.h));
  o.w=Math.round(s.w*a);o.h=Math.round(s.h*a);o.size=clip(Math.round(s.size*a),10,380)
 }else{
  o.x=Math.round(snapTo(o,'x',s.x+dx,snap&&!e.altKey));o.y=Math.round(snapTo(o,'y',s.y+dy,snap&&!e.altKey))
 }
 paper.style.cursor='grabbing';paintSoon()
});
function finishDrag(e){
 if(!drag||drag.id!==e.pointerId)return;let {moved}=drag;drag=null;guide('x',null);guide('y',null);paper.style.cursor='grab';
 if(moved){renderInspector();persist();paintSoon()}
}
for(let event of ['pointerup','pointercancel','lostpointercapture'])box.addEventListener(event,finishDrag);
paper.addEventListener('dblclick',()=>{if(guided())return;const f=ins.querySelector('[data-prop="words"],[data-prop="name"]');if(f){f.focus();f.select()}});
function goHistory(reverse){if(!drag)reverse?moveHistory(future,past):moveHistory(past,future)}
window.addEventListener('keydown',e=>{
 if(waiting||$('dialog[open]')||drag||e.target.matches('input,textarea,select,[contenteditable]'))return;
 const o=focusObj(),ctrl=e.metaKey||e.ctrlKey,k=e.key.toLowerCase();
 if(ctrl&&(k==='z'||k==='y')){e.preventDefault();goHistory(e.shiftKey||k==='y');return}
 if(ctrl&&k==='s'){e.preventDefault();downloadProject();return}
 if(e.key==='Escape'){selectObj(null,false);return}
 if(!o)return;
 if(ctrl&&k==='d'){e.preventDefault();duplicate();return}
 if(o.locked)return;
 if(k==='delete'||k==='backspace'){e.preventDefault();removeSelected();return}
 if(k.startsWith('arrow')){
  record('keyboard'+o.id);e.preventDefault();const step=e.shiftKey?10:1;
  o.x=clip(o.x+(k==='arrowleft'?-1:k==='arrowright'?1:0)*step,0,W);
  o.y=clip(o.y+(k==='arrowup'?-1:k==='arrowdown'?1:0)*step,0,H);
  renderInspector();paintSoon();persist()
 }
});
function duplicate(){
 const o=focusObj();if(!o)return;
 const copy={...o,id:uid(),x:clip(o.x+32,0,W),y:clip(o.y+32,0,H),hidden:false,locked:false};
 delete copy.required;
 if(rangeRules&&isProduct(copy)&&!rangeRules.validPrice(copy.price))return productForm(copy);
 place(copy)
}

const pages=[['products','Produits','ShoppingBag'],['decor','Décors','Trees'],['type','Textes','Type'],['photos','Images','ImagePlus'],['models','Modèles','LayoutTemplate'],['layers','Calques','Layers3'],['prop','Réglages','SlidersHorizontal']];
function renderRail(){
 rail.innerHTML=pages.map(([id,label,icon])=>'<button data-act="tab" data-id="'+id+'" class="'+((mobileProps()?'prop':tab)===id?'on':'')+'" aria-pressed="'+((mobileProps()?'prop':tab)===id)+'">'+ico(icon,22)+label+'</button>').join('');
}
function drawThumb(el,k){
 let ctx=el.getContext('2d');ctx.clearRect(0,0,180,180);let o=newObj(k,90,90,180,180,{label:false});
 if(['plinth','shelf','card'].includes(k)){o.w=157;o.h=k==='shelf'?17:k==='plinth'?86:108}
 drawObj(ctx,o)
}
const assetList=kinds=>'<div class="grid">'+kinds.map(k=>'<button class="asset" draggable="true" data-act="insert" data-value="'+k+'" title="Ajouter · '+catalog[k][0]+'"><span class="pic"><canvas aria-hidden="true" width="180" height="180" data-object="'+k+'"></canvas><span class="plus">'+ico('Plus',14)+'</span></span><span class="aname">'+catalog[k][0]+'</span>'+(catalog[k][3]!=null?'<small>'+money(catalog[k][3])+'</small>':'')+'</button>').join('')+'</div>';
function renderLib(){
 let content='',after=()=>{},title=pages.find(t=>t[0]===tab)[1];
 if(tab==='products'&&rangeRules){
  content=productPanel();
 }else if(tab==='products'){
  content='<p>Ajoutez un article ou cliquez sur un produit dans la vitrine.</p>'+assetList(Object.keys(catalog).slice(0,10))+'<div class="section">'+button('upload','ImagePlus','Importer un produit','btn outline full','product')+'</div>'
 }else if(tab==='decor'){
  content=(rangeRules?'<p>Les décors sont libres et ne comptent pas dans les trois ajouts.</p>'+button('upload','ImagePlus','Importer un décor','btn outline full','decor'):'<p>Placez les éléments librement dans la vitrine.</p>')+'<h3>Mobilier et formes</h3>'+assetList(['plinth','shelf','card','disk','arch','vase','plant'])+'<h3>Fêtes de fin d’année</h3>'+assetList(['tree','gift','ornament','ribbon','wreath','cluster','star','pine','snowflake'])
 }else if(tab==='models'){
  content='<p>Appliquez un décor complet à la vitrine '+current+'. Vous pouvez déplacer les éléments.</p><div class="templates">'+['Noël en forêt','Le salon grenat','Nuit polaire','Atelier ambre','Jardin urbain','Édition audio','Pastel',rangeRules?'Sans décor':'Vitrine vide'].map((t,i)=>'<button data-act="model" data-value="'+i+'" class="tpl"><canvas aria-hidden="true" width="320" height="240" data-tpl="'+i+'"></canvas>'+t+'</button>').join('')+'</div>';
  after=()=>$$('[data-tpl]').forEach(n=>paint(n,newScene(Number(n.dataset.tpl))))
 }else if(tab==='type'){
  content=(rangeRules?'<p>Gardez « Maison Minuit » et laissez le slogan aux 1re année.</p>':'<p>Modifiez les textes en place ou ajoutez un message.</p>')+'<div class="stack">'+['Titre','Accroche','Sous-titre','Pastille promo','Texte libre'].map((t,i)=>button('txtadd','Plus',t,'btn outline',i)).join('')+'</div><div class="section"><h3>Dans la vitrine</h3>'+listLayers(true)+'</div>'
 }else if(tab==='photos'){
  content='<p>Utilisez vos propres photos, produits détourés et logos.</p><button class="photozone" data-act="upload" data-value="product">'+ico('ImagePlus')+'Ajouter une photo</button>'+button('upload','Wallpaper','Image de fond','btn outline full','background')+button('upload','Stamp','Logo ou illustration','btn outline full','logo')+'<p class="mt tiny">PNG, JPEG ou WebP, 10 Mo maximum. Les images restent sur votre appareil. La transparence des PNG est conservée.</p>'
 }else if(tab==='layers'){
  content='<p>Du premier plan au fond. Les calques verrouillés restent accessibles ici.</p>'+listLayers(false)
 }
 if(tab==='products'&&year===1)content=button('importpng','ImagePlus','Importer la vitrine PNG','btn primary full sl-import')+content;
 if(tab==='photos'&&rangeRules){
  const n=rangeRules.extras(scene()).length;
  content='<p>Produit à vendre ou élément de décor ?</p><div class="stack">'+
   button('upload','ImagePlus','Importer un produit','btn primary full','product')+
   '<p>'+n+' / 3 ajouts · Un prix par produit</p>'+
   button('upload','Trees','Importer un décor','btn outline full','decor')+
   button('upload','Stamp','Logo ou illustration','btn outline full','logo')+
   button('upload','Wallpaper','Image de fond','btn outline full','background')+
   '</div><p class="mt tiny">Les décors, logos et fonds ne comptent pas. PNG, JPEG ou WebP, 10 Mo maximum. Les images restent sur votre appareil.</p>';
 }
 lib.innerHTML='<h2>'+title+'</h2>'+content;
 if(rangeRules&&rangeRules.full(scene())){
  lib.querySelectorAll('.extra-catalog .asset, [data-act="upload"][data-value="product"]').forEach(el=>{
   el.disabled=true;el.draggable=false;el.title='Retirez un produit en plus pour en essayer un autre.';
  });
 }
 after();lib.querySelectorAll('[data-object]').forEach(el=>drawThumb(el,el.dataset.object));
}
function listLayers(texts){return scene().objs.slice().reverse().filter(o=>!texts||o.kind==='text').map(o=>'<div class="layer '+(o.id===sel?'on':'')+'"><button data-act="pick" data-value="'+o.id+'" title="'+esc(objName(o))+'">'+esc(objName(o))+'</button>'+ib('hide',o.hidden?'EyeOff':'Eye',o.hidden?'Afficher':'Masquer','',o.id,o.required&&!o.hidden)+ib('lock',o.locked?'Lock':'LockOpen',o.locked?'Déverrouiller':'Verrouiller','',o.id)+'</div>').join('')||'<p>Aucun élément ici pour le moment.</p>'}
const section=(title,body)=>'<div class="section">'+(title?'<h3>'+title+'</h3>':'')+body+'</div>';
const textField=(label,p,val,max=38,multi=false)=>'<label class="label">'+label+(multi?'<textarea rows="2" data-prop="'+p+'" maxlength="'+max+'">'+esc(val)+'</textarea>':'<input type="text" data-prop="'+p+'" value="'+esc(val)+'" maxlength="'+max+'">')+'</label>';
const num=(label,p,val,a,b,inc=1)=>'<label class="label">'+label+'<input data-prop="'+p+'" type="number" step="'+inc+'" min="'+a+'" max="'+b+'" value="'+val+'"></label>';
const range=(label,p,val,a,b,u='')=>'<label class="label"><span class="between">'+label+'<output data-for="'+p+'" data-unit="'+u+'">'+val+u+'</output></span><input type="range" min="'+a+'" max="'+b+'" data-prop="'+p+'" value="'+val+'"></label>';
const toggle=(label,p,v)=>'<label class="switch">'+label+'<input type="checkbox" data-prop="'+p+'" '+(v?'checked':'')+'></label>';
const colorField=(label,p,v)=>'<label class="color">'+label+'<span class="chip"><span data-for="'+p+'">'+v.toUpperCase()+'</span><input type="color" data-prop="'+p+'" value="'+v+'"></span></label>';
const dropdown=(label,p,val,options)=>'<label class="label">'+label+'<select data-prop="'+p+'">'+options.map(([a,b])=>'<option value="'+a+'" '+(a===val?'selected':'')+'>'+b+'</option>').join('')+'</select></label>';
const duo=(a,b)=>'<div class="duo">'+a+b+'</div>';
function bgInspector(){
 let b=scene().bg;
 let sw=palettes.map(([title,a,c,d],n)=>'<button class="palette '+(a===b.wall&&c===b.frame?'on':'')+'" title="'+title+'" aria-label="Palette '+title+'" data-act="palette" data-value="'+n+'"><span style="background:'+a+'"></span><span style="background:'+c+'"></span><span style="background:'+d+'"></span></button>').join('');
 return '<div class="between"><h2>Ambiance</h2>'+ico('SlidersHorizontal',19)+'</div><p>Personnalisez la vitrine '+current+'.</p><h3>Palette de couleurs</h3><div class="swatches">'+sw+'</div>'+
 section('Devanture',colorField('Façade','frame',b.frame)+colorField('Fond','wall',b.wall)+colorField('Finitions','gold',b.gold)+colorField('Sol','floor',b.floor)+dropdown('Texture','pattern',b.pattern,[['smooth','Unie'],['sky','Nuit étoilée'],['velvet','Rideau de velours'],['panel','Bois rainuré']]))+
 section('Mise en lumière',range('Éclairage','light',b.light,0,100,' %')+toggle('Guirlande','lights',b.lights)+toggle('Reflets du verre','glazing',b.glazing)+toggle('Cadre de boutique','rim',b.rim))+
 section('Arrière-plan',button('upload','ImagePlus',b.photo?'Changer la photo':'Ajouter une photo','btn outline full','background')+(b.photo?range('Visibilité','fade',b.fade,0,100,' %')+button('unbg','Trash2','Enlever le fond','textbtn danger'):''))
}
function elementInspector(o){
 let header='<div class="between"><h2>'+esc(o.kind==='text'?'Texte':catalog[o.kind][0])+'</h2>'+ib('unpick','X','Retour à l’ambiance')+'</div>';
 header+='<div class="tools">'+ib('lock',o.locked?'Lock':'LockOpen',o.locked?'Déverrouiller':'Verrouiller',o.locked?'active':'',o.id)+ib('hide',o.hidden?'EyeOff':'Eye',o.hidden?'Afficher':'Masquer','',o.id,o.required&&!o.hidden)+ib('duplicate','CopyPlus','Dupliquer','','',!!(rangeRules&&isProduct(o)&&rangeRules.full(scene())))+ib('center','AlignCenterHorizontal','Centrer dans la largeur','', '',o.locked)+ib('delete','Trash2',o.required?'Cadeau à garder':'Supprimer','danger','',o.locked||o.required)+'</div>';
 if(o.locked)return header+'<p>Ce calque est verrouillé.</p>'+button('lock','LockOpen','Déverrouiller','btn outline full',o.id);
 let edit='';
 if(o.kind==='text'){
  edit+=textField('Votre texte','words',o.words,140,true)+dropdown('Police','font',o.font,[['Inter','Inter · moderne'],['Fraunces','Fraunces · éditorial'],['Georgia','Georgia · classique'],['monospace','Machine à écrire']])+colorField('Couleur','color',o.color)+range('Corps','size',o.size,10,240)+range('Espacement','tracking',o.tracking,0,22)+dropdown('Style','shape',o.shape,[['simple','Sans effet'],['ombre','Ombre portée'],['badge','Fond coloré']])+(o.shape==='badge'?colorField('Fond','accent',o.accent):'')+dropdown('Alignement','align',o.align,[['left','À gauche'],['center','Centré'],['right','À droite']])+(o.font!=='Fraunces'?toggle('Gras','bold',o.bold):'')
 }else{
  if(rangeRules&&isProduct(o)){
   edit+='<div class="product-summary"><strong>'+esc(o.name)+' · '+money(o.price)+'</strong>';
   if(o.required){
    edit+='<p>Cadeau à garder. Vous pouvez le déplacer, le redimensionner et le recolorer.</p>';
    if(rangeRules.needsRepair(o))edit+=button('restoregift','RotateCcw','Rétablir le cadeau','btn outline full',o.kind);
   }else edit+=button('editproduct','SlidersHorizontal','Modifier le nom et le prix','btn outline full');
   edit+='</div>';
  }else if(isProduct(o))edit+=textField('Nom du produit','name',o.name)+num('Prix (€)','price',o.price,0,999999,.01)+toggle('Afficher l’étiquette','label',o.label);
  if(rangeRules&&o.kind==='photo'&&!isProduct(o))edit+='<p>Décor sans prix · hors compteur</p>';
  if(o.kind!=='photo')edit+=colorField('Couleur','color',o.color)+(o.kind==='disk'?'':colorField('Détails','accent',o.accent));
  if(o.kind==='photo')edit+=button('upload','ImagePlus','Remplacer','btn outline full','replace');
  if(o.label)edit+=colorField('Carton prix','tagBg',o.tagBg||'#fffaef')+colorField('Texte du prix','tagInk',o.tagInk||'#1b302c')+'<details class="tagOpt"><summary>Position de l’étiquette</summary>'+range('Horizontal','tagX',o.tagX||0,-500,500)+range('Vertical','tagY',o.tagY||0,-500,500)+'</details>';
  edit+=toggle('Effet miroir','flip',o.flip)
 }
 if(isProduct(o)){
  const peers=scene().objs.filter(t=>isProduct(t)&&t.id!==sel&&!t.locked&&!t.hidden);
  if(peers.length)edit+=section('Échanger les places','<div class="stack">'+peers.map(t=>button('swap','ArrowLeftRight',objName(t),'btn outline',t.id)).join('')+'</div>')
 }
 return header+edit+
 section('Disposition','<div class="tools">'+ib('back','ChevronsDown','Tout derrière')+ib('lower','ChevronDown','Reculer')+ib('higher','ChevronUp','Avancer')+ib('front','ChevronsUp','Tout devant')+'</div>'+range('Rotation','ang',o.ang,-180,180,'°')+range('Opacité','alpha',o.alpha,rangeRules&&isProduct(o)?1:0,100,' %')+duo(num('Largeur','w',o.w,22,1440),num('Hauteur','h',o.h,14,1100))+duo(num('Centre X','x',o.x,0,W),num('Centre Y','y',o.y,0,H))+'<p class="mt tiny">Faites glisser un coin pour redimensionner. Utilisez le point rond pour tourner.</p>')+
 button('unpick','Palette','Ambiance','btn outline full')
}
function renderInspector(){let o=focusObj();ins.innerHTML=o?elementInspector(o):bgInspector()}
function property(e){
 const el=e.target,k=el.dataset.prop;if(!k)return;
 const o=focusObj(),s=o||scene().bg;if(!(k in s)&&!['tagInk','tagBg'].includes(k))return;
 let val=el.value;
 if(el.type==='checkbox')val=el.checked;
 if(el.type==='number'||el.type==='range'){
  if(el.value===''||!Number.isFinite(el.valueAsNumber))return;
  val=clip(el.valueAsNumber,+el.min,+el.max);val=k==='price'?Math.round(val*100)/100:Math.round(val)
 }
 if(s[k]===val)return;record((sel||'bg')+k);s[k]=val;
 if(k==='words')s.name=s.words.slice(0,38);
 if(k==='size'&&o){s.h=clip(Math.round(s.size*1.22*Math.min(6,s.words.split('\n').length)),14,1100)}
 if(k==='words'&&o)s.h=Math.max(s.h,Math.min(1100,Math.ceil(s.size*1.16*Math.min(6,s.words.split('\n').length))));
 let label=ins.querySelector('[data-for="'+k+'"]');if(label)label.textContent=(el.type==='color'?val.toUpperCase():val)+(label.dataset.unit||'');
 if(['shape','label','font'].includes(k))renderInspector();
 if(k==='wall'||k==='frame')$$('.palette').forEach(t=>t.classList.remove('on'));
 if(tab==='layers'||tab==='type')renderLib();paintSoon();persist()
}
ins.addEventListener('input',property);
ins.addEventListener('change',e=>{let k=e.target.dataset.prop;if(!k)return;if(e.target.type==='number')e.target.value=(focusObj()||scene().bg)[k];if(['words','size'].includes(k)){let n=ins.querySelector('[data-prop="h"]');if(n)n.value=focusObj().h}});
function setPalette(n){
 record();let base=backdrop(n),b=scene().bg;
 for(let o of scene().objs){
  if(o.kind==='text'&&o.color===b.ink)o.color=base.ink;
  if(o.kind==='text'&&o.color===b.gold)o.color=base.gold;
  if(o.kind==='plinth'){o.color=base.floor;o.accent=base.gold}
 }
 for(let k of ['frame','wall','gold','floor','ink'])b[k]=base[k];
 refresh(true)
}
lib.addEventListener('dragstart',e=>{let asset=e.target.closest('.asset');if(asset){e.dataTransfer.setData('text/plain','atelier:'+asset.dataset.value);e.dataTransfer.effectAllowed='copy'}});
paper.addEventListener('dragover',e=>e.preventDefault());
paper.addEventListener('drop',e=>{
 e.preventDefault();if(guided())return;let p=point(e);if(e.dataTransfer.files.length){receiveImage(e.dataTransfer.files[0],rangeRules&&tab==='decor'?'decor':'product',p);return}
 let t=e.dataTransfer.getData('text/plain');if(!t.startsWith('atelier:')||!Object.hasOwn(catalog,t.slice(8)))return;
 spawn(t.slice(8),p)
});

/* Fichiers locaux uniquement : les données externes sont reconstruites champ par champ. */
const isColor=v=>typeof v==='string'&&/^#[a-f0-9]{6}$/i.test(v);
const asNumber=(v,a,b,def)=>Number.isFinite(v)?clip(v,a,b):def;
const shortText=(s,len,def='')=>typeof s==='string'?s.slice(0,len):def;
function asImage(v){
 if(!v)return '';
 if(typeof v!=='string'||v.length>3900000||!/^data:image\/(webp|png|jpeg);base64,[a-zA-Z0-9+/]+=*$/.test(v))throw Error('Image non reconnue');
 return v
}
function parseScene(v) {
 if(!v||!v.bg||!Array.isArray(v.objs)||v.objs.length>72)throw Error('Vitrine invalide');
 let bg=backdrop(),b=v.bg;for(const k of ['frame','wall','floor','gold','ink'])if(isColor(b[k]))bg[k]=b[k];
 for(const k of ['lights','glazing','rim'])if(typeof b[k]==='boolean')bg[k]=b[k];
 if(['smooth','panel','velvet','sky'].includes(b.pattern))bg.pattern=b.pattern;
 for(const k of ['light','fade'])bg[k]=asNumber(b[k],0,100,70);
 bg.photo=asImage(b.photo);
 const objs=v.objs.map(p=>{
  if(!p||typeof p.kind!=='string'||!Object.hasOwn(catalog,p.kind))throw Error('Élément non reconnu');
  let o=newObj(p.kind);
  for(const k of ['color','accent','tagBg','tagInk'])if(isColor(p[k]))o[k]=p[k];
  for(const [k,l,h] of [['x',0,W],['y',0,H],['w',22,1440],['h',14,1100],['ang',-180,180],['alpha',0,100],['tagX',-500,500],['tagY',-500,500],['price',0,999999],['size',10,380],['tracking',0,22]])o[k]=asNumber(p[k],l,h,o[k]);
  for(const k of ['locked','hidden','bold','flip','label'])if(typeof p[k]==='boolean')o[k]=p[k];
  o.words=shortText(p.words,140);o.name=shortText(p.name,38,o.name);
  if(['Inter','Fraunces','Georgia','monospace'].includes(p.font))o.font=p.font;
  if(['simple','badge','ombre'].includes(p.shape))o.shape=p.shape;
  if(['left','right','center'].includes(p.align))o.align=p.align;
  if(p.kind==='photo'){o.photo=asImage(p.photo);if(!o.photo)throw Error('Photo manquante')}
  if(rangeRules){
   if(rangeRules.base.includes(p.kind)&&p.required===true)o.required=true;
   if(p.kind==='photo'){
    const decor=p.purpose==='decor'||(p.purpose===undefined&&!o.label);
    o.purpose=decor&&!o.label?'decor':'product';
   }
  }
  if(!isProduct(o))o.label=false;return o
 });
 return rangeRules?rangeRules.identify({bg,objs}):{bg,objs}
}
// Les mêmes images peuvent apparaître dans les deux vitrines et leurs archives.
function pack(project){
 const bank=allImages(project);
 return JSON.stringify({...project,images:bank},(key,value)=>key==='photo'&&value?'@'+bank.indexOf(value):value)
}
function unpack(text){
 const raw=JSON.parse(text);
 if(!raw?.images)return raw;
 const bank=raw.images;
 if(!Array.isArray(bank)||bank.length>36)throw Error('Banque d’images non valide');
 for(let k of ['A','B','beforeA','beforeB']){
  const s=raw[k];if(!s)continue;
  if(!Array.isArray(s.objs)||s.objs.length>72)throw Error('Projet invalide');
  for(const item of [s.bg,...s.objs])if(item?.photo?.[0]==='@'){
   const t=item.photo;if(!/^@\d{1,2}$/.test(t)||!bank[+t.slice(1)])throw Error('Image manquante');
   item.photo=bank[+t.slice(1)]
  }
 }
 delete raw.images;return raw
}
function parseProject(text){
 if(text.length>32000000)throw Error('Fichier trop volumineux');let v=unpack(text);
 if(!v||v.format!==SCHEMA)throw Error('Format inconnu');
 let out={format:SCHEMA,votes:{}};for(let k of ['A','B','beforeA','beforeB'])out[k]=k.startsWith('before')&&!v[k]?null:parseScene(v[k]);
 for(let k of ['a1','b1','a2','b2'])out.votes[k]=/^\d{1,3}$/.test(String(v.votes?.[k]))?String(v.votes[k]):'';
 out.votes.note=shortText(v.votes?.note,220);
 if(year===1 && v.mode==='slogans')restoreSlogans(out);
 return out
}
function allImages(v){let srcs=new Set();for(let key of ['A','B','beforeA','beforeB'])if(v[key])for(let o of [v[key].bg,...v[key].objs])if(o.photo)srcs.add(o.photo);return Array.from(srcs)}
function bitmap(src){
 if(pics.has(src))return Promise.resolve(pics.get(src));
 return new Promise((ok,no)=>{const a=new Image();a.onload=()=>{if(a.width*a.height>4320000||!a.height||!a.width)return no(Error('Taille incorrecte'));pics.set(src,a);ok(a)};a.onerror=()=>no(Error('Image illisible'));a.src=src})
}
async function prepare(v){let list=allImages(v);if(list.length>36)throw Error('Trop d’images');for(const src of list)await bitmap(src)}
function download(blob,name){
 if(!blob){toast('Impossible de créer le fichier.');return}
 let url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),40000)
}
function downloadProject(){
 download(new Blob([pack(doc)],{type:'application/json'}),'NCR-Vitrines-projet.json')
}
function png(mode){
 if(!validSlogans(mode)||!checkAssortment(mode))return;
 let c=document.createElement('canvas');c.width=2400;c.height=1800;
 if(mode==='AB'){
  c.width=3200;c.height=1300;let cx=c.getContext('2d');cx.fillStyle='#0c2433';cx.fillRect(0,0,c.width,c.height);
  ['A','B'].forEach((id,i)=>{let b=document.createElement('canvas');b.width=1536;b.height=1152;paint(b,doc[id]);cx.fillStyle='#fff';cx.font='700 40px Inter,Arial';cx.textAlign='center';cx.fillText('Vitrine '+id,810+1580*i,73);cx.drawImage(b,42+1580*i,106)})
 }else paint(c,doc[mode]);
 c.toBlob(blob=>download(blob,'NCR-Vitrine-'+mode+'.png'),'image/png')
}
let upType,upTarget;
async function receiveImage(file,how,p){
 if(rangeRules&&how==='product'&&!canAddProduct())return;
 const sourceScene=scene();
 if(!file||!['image/png','image/jpeg','image/webp'].includes(file.type)||file.size>10*1024*1024){toast('Choisissez une image PNG, JPEG ou WebP de moins de 10 Mo.');return}
 const id=current,target=upTarget,url=URL.createObjectURL(file);
 try{
  let im=new Image();im.src=url;await im.decode();
  if(im.naturalWidth*im.naturalHeight>50000000||!im.naturalWidth)throw Error('Dimensions trop grandes');
  let m=Math.min(1,(how==='background'?1540:1024)/Math.max(im.naturalWidth,im.naturalHeight));
  let cvs=document.createElement('canvas');cvs.width=Math.max(1,Math.round(im.naturalWidth*m));cvs.height=Math.max(1,Math.round(im.naturalHeight*m));cvs.getContext('2d').drawImage(im,0,0,cvs.width,cvs.height);
  const src=cvs.toDataURL('image/webp',.89);
  if(src.length>3900000||allImages(doc).length>=36||pack(doc).length+src.length>28000000)throw Error('Projet volumineux. Utilisez une image plus légère.');
  await bitmap(src);if(id!==current||sourceScene!==scene()||$('dialog[open]'))return toast('Revenez à la vitrine initiale et réessayez.');
  if(how==='background'){record();scene().bg.photo=src;scene().bg.fade=90;sel=null;refresh(true);return}
  const previous=scene().objs.find(v=>v.id===target);
  const maxSize=rangeRules?(how==='replace'&&previous?Math.max(previous.w,previous.h):how==='product'?168:200):340;
  let scale=maxSize/Math.max(cvs.width,cvs.height),w=Math.max(22,Math.round(cvs.width*scale)),h=Math.max(14,Math.round(cvs.height*scale));
  if(how==='replace'){
   let o=scene().objs.find(v=>v.id===target);if(!o||o.kind!=='photo')return;record();o.photo=src;o.w=w;o.h=h;refresh(true)
  }else if(rangeRules){
   if(how==='product')productForm(newObj('photo',600,410,w,h,{name:'',price:0,photo:src,purpose:'product',label:true}),false,p);
   else place(newObj('photo',112,420,w,h,{photo:src,name:how==='logo'?'Logo':'Décor',purpose:'decor',label:false}),p);
  }else place(newObj('photo',p?.x||600,p?.y||430,w,h,{name:how==='logo'?'Logo':'Mon produit',photo:src,price:10,label:how!=='logo'}))
 }catch(err){toast(err.message.startsWith('Projet')?err.message:'Image illisible ou trop grande. Essayez une version plus légère.')}
 finally{URL.revokeObjectURL(url)}
}
$('#imageFile').onchange=e=>{let f=e.target.files[0];if(f)receiveImage(f,upType);e.target.value=''};
let importMode='all';
$('#projectFile').onchange=async e=>{
 const f=e.target.files[0];e.target.value='';if(!f)return;
 try{
  if(f.size>33000000)throw Error();
  await importText(await f.text(),importMode)
 }catch{toast('Projet non reconnu. Sélectionnez un fichier JSON exporté par cet atelier.')}
};
async function importText(text,how){
 try{
  let incoming=parseProject(text);
  if(rangeRules&&how!=='one'&&['A','B'].some(k=>rangeRules.extras(incoming[k]).length>rangeRules.limit))
   return toast('Ce projet dépasse les trois ajouts par vitrine. Le projet en cours est conservé.');
  await prepare(incoming);
  if(how==='one'){
   if(guided()||waiting)return toast('Ouvrez le projet entier ou passez par l’atelier libre.');
   const target=current,other=current==='A'?'B':'A';
   const d=modal('Importer dans la vitrine '+current,'<p>Choisissez la création à placer dans '+target+'. La vitrine '+other+', les originaux et les votes seront conservés.</p><div class="duo pickGrid"><button data-side="A"><canvas width="440" height="330"></canvas>Prendre A</button><button data-side="B"><canvas width="440" height="330"></canvas>Prendre B</button></div><div class="end">'+button('close','','Annuler')+'</div>');
   d.querySelectorAll('[data-side]').forEach(btn=>{
     const x=btn.dataset.side;paint(btn.querySelector('canvas'),incoming[x]);
     btn.onclick=()=>{
      if(rangeRules&&rangeRules.extras(incoming[x]).length>rangeRules.limit){
       d.close();return toast('Cette vitrine dépasse les trois ajouts. Le projet en cours est conservé.');
      }
      if(allImages({...doc,[target]:incoming[x]}).length>36||pack({...doc,[target]:incoming[x]}).length>30000000){d.close();return toast('Projet trop volumineux. Réduisez la taille des images.')}
      d.close();current=target;restoreScene(incoming[x]);toast('Création importée dans '+target+'.')
     }
   });return
  }
  ask('Ouvrir ce projet ?','Les vitrines et les votes du fichier seront ouverts dans cet atelier.',()=>{if(!waiting)record();waiting=false;doc=incoming;current='A';sel=null;refresh(true);toast('Projet ouvert.')},'Ouvrir')
 }catch{toast('Projet non reconnu. Sélectionnez un fichier JSON exporté par cet atelier.')}
};
function codeTransfer(){
 const d=modal('Transférer sans fichier','<p>Si les téléchargements sont indisponibles, copiez le contenu du projet et collez-le dans le même menu sur un autre appareil. Vos images et vos notes sont incluses.</p><label class="label">Projet au format texte<textarea rows="5" spellcheck="false" aria-label="Projet au format texte"></textarea></label><div class="stack">'+button('markcode','Copy','Sélectionner le texte à copier')+button('emptycode','Eraser','Effacer le texte pour coller un projet')+button('readcode','FolderOpen','Ouvrir le texte collé')+button('singlecode','CopyPlus','Importer une vitrine du texte dans '+current)+'</div><p>Utilisez Ctrl + C ou ⌘ + C après la sélection. Effacer la zone de texte ne supprime pas votre travail.</p>');
 const ta=d.querySelector('textarea');ta.value=waiting?'':pack(doc);
 if(guided()||waiting)d.querySelector('[data-act="singlecode"]').hidden=true;
 if(waiting)d.querySelector('[data-act="markcode"]').hidden=true;
 d.querySelectorAll('[data-act]').forEach(n=>{
   const a=n.dataset.act;if(a==='close')return;
   n.onclick=e=>{e.stopPropagation();if(a==='emptycode')ta.value='';
    if(a==='readcode'||a==='singlecode'){d.close();importText(ta.value,a==='singlecode'?'one':'all');return}
    ta.focus();ta.select()
   }
 })
}
async function init(){
 try{
  const existing=localStorage.getItem(KEY);if(existing){const data=parseProject(existing);await prepare(data);doc=data;waiting=false}
 }catch{toast('Lecture locale indisponible. Utilisez le menu Fichier pour conserver le projet.')}
 loaded=true;resizeBox();refresh();try{localStorage.getItem(KEY);$('#saved').innerHTML=ico('CheckCheck',16)+'Sauvegarde locale'}catch{save()}
 try{await Promise.all([document.fonts.load('700 36px Fraunces'),document.fonts.load('700 16px Inter'),document.fonts.load('400 14px Inter')])}catch{}
 paintSoon();if(tab==='models')renderLib()
}

function present(which='AB'){
  const singleTest=which==='sample';
  if(singleTest)which=current;
  if(!validSlogans(which))return;
  const seconds=singleTest?5:10;
  const blind=which==='blind'||singleTest;
  const dialog=document.createElement('dialog');
  const before=which==='before'&&getScene('before');
  const duo=!!before||which==='AB'||which==='blind';
  const id=which==='before'?active():which;
  const items=before?[['before','Avant'],[id,'Après']]:duo?[['A','Vitrine A'],['B','Vitrine B']]:[[id,'Vitrine '+id]];
  if(guided())items.forEach(item=>item[1]='Slogan '+item[0]);
  const title=singleTest?'Que retenez-vous de cette vitrine ?':guided()?(duo?'Quel slogan vous donne le plus envie d’entrer ?':'Slogan '+id):duo&&!before?'Quelle vitrine vous donne envie d’entrer ?':before?'Vitrine '+id+' · Avant et après':'Vitrine '+id;
  dialog.className='ncrshow';
  dialog.setAttribute('aria-label',title);
  dialog.innerHTML=`
    <div class="ncrshow-top">
      <strong>${title}</strong>
      <button type="button" aria-label="Fermer la présentation" title="Fermer (Échap)">${ico('X',20)}</button>
    </div>
    <div class="ncrshow-gallery ${duo?'ncrshow-duo':''}">
      ${items.map(([,label])=>`<figure>${duo?'<figcaption>'+label+'</figcaption>':''}<canvas width="1440" height="1080" aria-label="${label}"></canvas></figure>`).join('')}
    </div>
    <div class="ncrshow-curtain" role="status"></div>
    <div class="ncrshow-commands">
      <button type="button" title="Afficher ou masquer (Espace)"></button>
      <button type="button" class="ncrshow-clock">${ico('Timer')}<span>Voir 10 s</span></button>
    </div>`;
  const [exit,flip,clock]=dialog.querySelectorAll('button');
  const gallery=dialog.querySelector('.ncrshow-gallery');
  const curtain=dialog.querySelector('.ncrshow-curtain');
  const timerText=clock.querySelector('span');
  let hidden,interval,seen=false;
  function show(hide){
    clearInterval(interval);
    hidden=hide;
    gallery.style.visibility=hide?'hidden':'visible';
    curtain.style.display=hide?'grid':'none';
    curtain.innerHTML=!hide?'':!seen?(singleTest?'<b>Prêts ?</b>Observez cette vitrine pendant cinq secondes.':'<b>Prêts ?</b>Vous aurez dix secondes pour choisir.'):duo&&!before?'<b>À vous de voter</b>Un doigt pour A, deux doigts pour B.':before?'<b>Avant ou après ?</b>Quel détail a changé votre avis ?':'<b>De mémoire…</b>Qu’avez-vous vu en premier ? Quel prix avez-vous retenu ?';
    flip.innerHTML=hide?ico('Eye')+'Révéler':ico('EyeOff')+'Masquer';
    timerText.textContent=(seen?'Revoir ':'Voir ')+seconds+' s';
    if(!hide)seen=true;
  }
  dialog.querySelectorAll('canvas').forEach((el,k)=>paint(el,getScene(items[k][0])));
  show(blind);
  flip.onclick=()=>show(!hidden);
  clock.onclick=()=>{
    show(false);
    const end=Date.now()+seconds*1000;
    timerText.textContent=seconds+' s';
    interval=setInterval(()=>{
      const left=Math.ceil((end-Date.now())/1000);
      if(left<=0)show(true);
      else timerText.textContent=left+' s';
    },80);
  };
  exit.onclick=()=>dialog.close();
  dialog.addEventListener('keydown',e=>{
    if(e.code==='Space'||e.key===' '){
      e.preventDefault();
      if(!e.repeat)show(!hidden);
    }
    e.stopPropagation();
  });
  dialog.addEventListener('close',()=>{clearInterval(interval);dialog.remove()},{once:true});
  document.body.append(dialog);
  dialog.showModal();
  (blind?clock:flip).focus({preventScroll:true});
}

function modal(title,content){
 const d=document.createElement('dialog');d.className='modal';d.setAttribute('aria-label',title);
 d.innerHTML='<div class="between mast"><h2>'+esc(title)+'</h2>'+ib('close','X','Fermer')+'</div>'+content;
 d.addEventListener('close',()=>d.remove(),{once:true});
 d.addEventListener('click',e=>{if(e.target===d&&e.clientX){let r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close()}});
 document.body.append(d);d.showModal();return d
}
function ask(title,note,cb,label='Confirmer'){
 const d=modal(title,'<p>'+esc(note)+'</p><div class="end">'+button('close','','Annuler','btn outline')+'<button class="btn primary" data-yes>'+esc(label)+'</button></div>');
 d.querySelector('[data-yes]').onclick=()=>{d.close();cb()}
}
function fileMenu(){
 const pngAction=year===1?button('importpng','ImagePlus',guided()?'Changer le PNG':'Importer la vitrine PNG'):'';
 if(waiting||guided()){
  const projectActions=waiting?'':button('save','Save','Enregistrer le projet A + B')+
   button('export','ImageDown','Exporter ma vitrine · '+current)+button('pair','Columns2','Exporter le comparatif A + B');
  modal('Projet et export','<div class="stack">'+pngAction+projectActions+
   button('load','FolderOpen','Ouvrir un projet JSON')+button('transfer','Copy','Transférer sans fichier')+
   button('free','Store','Ouvrir l’atelier libre')+'</div><p>Le PNG individuel sert au défi. Le fichier JSON permet de retrouver les deux propositions et les votes sur un autre poste.</p>');
  return;
 }
 modal('Projet et export','<div class="stack">'+pngAction+button('save','Save','Enregistrer le projet A + B')+button('load','FolderOpen','Ouvrir un projet JSON')+button('merge','CopyPlus','Importer une vitrine dans '+current)+button('export','ImageDown','Exporter la vitrine '+current+' en PNG')+button('pair','Columns2','Exporter les deux vitrines en PNG')+button('transfer','Copy','Transférer sans fichier')+'</div><p>Le fichier JSON conserve les deux vitrines modifiables, leurs images, les votes et les versions de départ. Pour réunir deux travaux, importez le premier dans A et le second dans B. Le PNG est une image à présenter.</p>'+section('Gestion des vitrines','<div class="stack">'+button('copy','Copy','Copier '+current+' vers '+(current==='A'?'B':'A'))+button('clear','Eraser','Vider la vitrine '+current,'btn outline danger')+button('reset','RotateCcw','Nouveau projet de Noël','btn outline danger')+'</div>')+'<p>Les données restent dans ce navigateur. Enregistrez le projet avant de changer d’appareil ou de passer le relais.</p>')
}
function briefing(){
 modal(year===1?'Le défi des slogans':'Le défi des vitrines',window.NCRConsignesVitrines(year))
}
function showMenu(){
 const has=getScene('before');
 const sample=year===2?button('show','Timer','Tester la vitrine '+current+' pendant 5 s','btn primary','sample'):'';
 modal('Présenter à la classe','<p>Seules les créations seront affichées, sans les outils ni les résultats.</p><div class="stack mt">'+sample+button('show','EyeOff','Tester les deux vitrines · 10 s','btn outline','blind')+button('show','Columns2','Comparer A et B','btn outline','AB')+button('show','Maximize2','Vitrine '+current+' seule','btn outline',current)+(has?button('show','History','Avant et après · vitrine '+current,'btn outline','before'):'')+'</div><p>En mode présentation, appuyez sur Espace pour masquer ou révéler les vitrines et sur Échap pour revenir.</p>')
}
function voteDialog(){
 if(guided())return sloganVotes();
 const v=doc.votes,has=!!getScene('before');
 const inp=(label,k)=>'<label class="label">'+label+'<input type="number" min="0" max="999" step="1" inputmode="numeric" value="'+esc(v[k])+'" data-vote="'+k+'"></label>';
 const d=modal('Les votes de la classe','<p>Comptez les mains et reportez les voix. Un doigt pour A, deux pour B. Une voix par élève.</p><h3>1 · Premier passage</h3>'+duo(inp('Vitrine A','a1'),inp('Vitrine B','b1'))+button('freeze',has?'History':'Camera',has?'Remplacer les originaux':'Figer les deux vitrines','btn outline full')+
  (has?'<p>Originaux conservés. Vous pouvez modifier vos vitrines sans perdre le point de départ.</p>':'<p>Figez une copie avant de modifier vos vitrines.</p>')+
  '<h3>2 · Après une modification</h3>'+duo(inp('Vitrine A','a2'),inp('Vitrine B','b2'))+
  '<p class="result" aria-live="polite"></p><label class="label">Observations<textarea maxlength="220" placeholder="On a changé… Les votes ont…" data-vote="note">'+esc(v.note)+'</textarea></label>'+
  (has?button('show','History','Voir avant / après · '+current,'btn outline full','before'):'')+'<div class="end">'+button('resetvotes','RotateCcw','Effacer les votes','textbtn danger')+button('close','Check','Terminé','btn primary')+'</div>');
 function results(){
 const filled=k=>v[k]!=='';let t='';
 if(filled('a1')&&filled('b1')){
  let a=+v.a1,b=+v.b1; t=!a&&!b?'Aucun vote au premier passage.':a===b?'Égalité au premier vote. Retouchez B.':'Au premier vote, '+(a>b?'A':'B')+' arrive en tête. Retouchez '+(a>b?'B':'A')+'.';
  if(filled('a2')&&filled('b2')){
   let c=+v.a2,e=+v.b2;const delta=n=>n===0?'stable':(n>0?'+':'')+n+' voix';
   t=(c===e?'Égalité':(c>e?'A':'B')+' en tête')+' au second vote. '+(a+b===c+e&&a+b>0?'A '+delta(c-a)+'  ·  B '+delta(e-b):'Vérifiez les totaux avant de comparer ('+(a+b)+' puis '+(c+e)+').')
  }
 }else t='Saisissez les deux premiers résultats pour repérer la vitrine à retravailler.';
 d.querySelector('.result').textContent=t
 }
 d.querySelectorAll('[data-vote]').forEach(n=>{n.oninput=()=>{let k=n.dataset.vote;let val=k==='note'||n.value===''?n.value:String(clip(Math.trunc(Number(n.value)),0,999));if(k!=='note')n.value=val;if(v[k]===val)return;record('vote'+k);v[k]=val;persist();results();updateTools()}});
 results()
}
function restoreScene(data){record();doc[current]=data;sel=null;ins.scrollTop=0;refresh(true)}
function newText(n){
 let t=['Votre enseigne','Une idée à offrir','UNE SÉLECTION UNIQUE','–20 %','Votre texte'][n],size=[52,76,25,48,36][n];
 place(newObj('text',600,410,[850,786,630,234,520][n],[78,104,48,90,58][n],{name:t,words:t,color:n===3?'#ffffff':scene().bg.ink,accent:'#a7313a',shape:n===3?'badge':'simple',size,font:n===1?'Fraunces':'Inter',tracking:n===2?3:0,bold:n!==4}))
}
function swapWith(o,target){
 if(!o||!target||o.locked||target.locked)return;
 record();for(let key of ['x','y','w','h','ang']){let tmp=o[key];o[key]=target[key];target[key]=tmp}refresh(true)
}
document.addEventListener('click',e=>{
 let b=e.target.closest('button[data-act]');if(!b||b.disabled||drag||!loaded)return;
 let v=b.dataset.value,act=b.dataset.act,o=focusObj(),s=scene(),other=current==='A'?'B':'A',dialog=b.closest('dialog');
 if(dialog)dialog.close();
 switch(act){
 case 'close':break;
 case 'importpng':$('#slogan-file').click();break;
 case 'free':startStudio();break;
 case 'guide':{
  const area=$('#slogan-guide');area.hidden=!area.hidden;
  b.setAttribute('aria-pressed',String(!area.hidden));break
 }
 case 'tab':setTab(b.dataset.id);break;
 case 'A':case 'B':if(guided()){chooseSide(act);field(act).focus({preventScroll:true});break}current=act;sel=null;groupKey=null;ins.scrollTop=0;refresh();break;
 case 'unpick':selectObj(null);break;
 case 'pick':selectObj(v);break;
 case 'undo':case 'redo':goHistory(act==='redo');break;
 case 'snap':snap=!snap;updateTools();toast(snap?'Repères magnétiques activés.':'Placement libre.');break;
 case 'insert':spawn(v);break;
 case 'restoregift':repairGift(v);break;
 case 'removeextra':{
  const item=s.objs.find(t=>t.id===v);
  if(item&&rangeRules?.extra(item))removeItem(item);break
 }
 case 'editproduct':if(o&&rangeRules?.extra(o))productForm(o,true);break;
 case 'arrange':if(rangeRules){
  record();rangeRules.arrange(s);sel=null;refresh(true);toast('Produits rangés. Les éléments verrouillés restent en place.');
 }break;
 case 'txtadd':newText(+v);break;
 case 'palette':setPalette(+v);break;
 case 'model':ask('Appliquer ce modèle à '+current+' ?','La vitrine '+other+' reste intacte. Vous pourrez annuler cette modification.',()=>restoreScene(newScene(+v)),'Appliquer');break;
 case 'swap':swapWith(o,s.objs.find(k=>k.id===v));break;
 case 'delete':removeSelected();break;
 case 'duplicate':duplicate();break;
 case 'hide':case 'lock':{
  let t=s.objs.find(a=>a.id===v);if(!t)break;
  if(act==='hide'&&t.required&&!t.hidden)return toast('Ce cadeau doit rester visible.');
  record();if(act==='hide')t.hidden=!t.hidden;else t.locked=!t.locked;sel=t.id;refresh(true);break
 }
 case 'center':record();o.x=600;refresh(true);break;
 case 'back':stack(-100);break;
 case 'lower':stack(-1);break;
 case 'higher':stack(1);break;
 case 'front':stack(100);break;
 case 'upload':if(v==='product'&&!canAddProduct())break;upType=v;upTarget=sel;$('#imageFile').click();break;
 case 'unbg':record();s.bg.photo='';refresh(true);break;
 case 'export':png(current);break;
 case 'file':fileMenu();break;
 case 'brief':briefing();break;
 case 'present':showMenu();break;
 case 'show':present(v);break;
 case 'preview':present(current);break;
 case 'compare':present('AB');break;
 case 'vote':voteDialog();break;
 case 'freeze':{
  const doSave=()=>{record();doc.beforeA=cp(doc.A);doc.beforeB=cp(doc.B);refresh(true);toast('Les deux originaux sont conservés. Vous pouvez commencer la retouche.')};
  if(getScene('before'))ask('Remplacer les originaux ?','Les versions actuelles de A et B serviront de nouvelle référence pour la comparaison.',doSave,'Remplacer');else doSave();break
 }
 case 'resetvotes':ask('Effacer les votes ?','Les créations sont conservées.',()=>{record();doc.votes=newProject().votes;refresh(true);voteDialog()},'Effacer');break;
 case 'transfer':codeTransfer();break;
 case 'save':downloadProject();break;
 case 'merge':case 'load':importMode=act==='merge'?'one':'all';$('#projectFile').click();break;
 case 'pair':png('AB');break;
 case 'copy':ask('Remplacer la vitrine '+other+' ?','Elle deviendra une copie modifiable de '+current+'.',()=>{record();doc[other]=cp(scene());current=other;sel=null;refresh(true);toast('Vitrine copiée.')},'Copier');break;
 case 'clear':ask('Vider la vitrine '+current+' ?',rangeRules?'Vous garderez le fond, les trois cadeaux et l’enseigne.':'Tous ses éléments seront retirés. Vous garderez son fond.',()=>restoreScene({bg:scene().bg,objs:rangeRules?newScene(7).objs:[]}),'Vider');break;
 case 'reset':ask('Repartir des modèles de Noël ?','Les vitrines, les originaux et les votes seront remplacés. Enregistrez votre projet si vous souhaitez le conserver.',()=>{record();doc=newProject();current='A';sel=null;refresh(true)},'Recommencer');break
 }
});
init();

};
