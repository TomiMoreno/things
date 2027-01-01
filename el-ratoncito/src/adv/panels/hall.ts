import { type Buf, type Ctx, text } from '../../px';
import { boards, frame, frameBox, gold, ink, layer, light, motes, put, ramp, random, round, sin, cos, PI, ease, spark, sprite, windowPane } from './paint';
import { cat, clara, fur, mouse, nightie, sitting, skin } from './cast';

const wood = [0x1b132c,0x382038,0x572938,0x844143,0xba6750], blue = [0x121027,0x1b1940,0x313166,0x524980];
function hall(b: Buf, day = false) {
  const c = day ? wood : blue;
  b.rect(0,0,384,216,day ? ramp(0xd6725b,0x6d3546) : ramp(0x17102e,0x3e3363));
  for (let x = 6; x < 390; x += 19) {
    b.rect(x,0,2,122,c[2]);
    for (let y = (x % 2) * 12; y < 100; y += 24) {
      b.poly([[x + 10,y],[x + 13,y + 5],[x + 10,y + 9],[x + 7,y + 5]],c[2]);
      b.px(x + 10,y + 12,c[3]);
    }
  }
  for (let x = -9; x < 384; x += 37) frameBox(b,x,98,38,43,c,c[1]);
  b.rect(0,96,384,6,c); b.rect(0,136,384,5,c); boards(b,141,c,12);
  for (let x = -144; x < 500; x += 72) b.line(192 + (x - 192) * 0.52,141,x,196,c[0]);
}
function dial(b: Buf, x: number, y: number, r: number) {
  b.at(x,y,0,r / 52,r / 52);
  for (const [i,c] of [ink,gold,0x7c3f35,0xffdb83,0x6d3636,[0xb05e3d,0xd69250,0xffd182,0xffeab3]].entries()) b.ell(0,0,54 - i * 2,54 - i * 2,c);
  for (let i = 0; i < 60; i++) {
    const a = i * PI / 30, u = sin(a), v = -cos(a), l = i % 5 ? 40 : 37;
    b.cap(42 * u,42 * v,l * u,l * v,i % 5 ? 0.42 : 1.2,0.55,0x64343d);
  }
  for (const d of [-1,1]) {
    b.ell(d * 15,14,6,6,0xc98952); b.ell(d * 14,12,5,5,0xedaf66); b.ell(d * 12,-12,2,2,0xb56a42);
  }
  b.poly([[-2,6],[-2,-22],[-4,-23],[0,-27],[4,-23],[2,-22],[2,6]],ink);
  b.poly([[-6,-2],[16,-2],[17,-5],[27,0],[17,5],[16,2],[-6,2]],ink);
  b.ell(0,0,6,6,ink); b.ell(0,0,4,4,gold); b.at();
}
function hallClock(b: Buf) {
  frameBox(b,211,50,55,97,wood,ink); b.rect(209,134,59,8,wood); b.rect(204,141,69,7,wood);
  for (const x of [214,256]) { b.rect(x,55,7,76,wood); b.rect(x + 1,57,1,72,0xffa356); b.rect(x - 2,125,12,6,gold); }
  b.ell(238,51,34,34,wood); b.rect(205,49,67,29,wood); b.rect(201,74,75,6,wood);
  for (const x of [206,270]) { b.rect(x - 2,30,5,42,wood); b.ell(x,30,4,6,gold); }
  dial(b,238,49,24);
}
export const deseo = frame((g,t) => {
  put(g,layer('hall',b => {
    hall(b); windowPane(b,41,-6,101,112,false);
    b.poly([[58,108],[125,108],[344,180],[123,185]], [0x373a73,0x777bc4]);
    for (const x of [77,92,115]) b.line(x,107,x * 2.8 - 31,181,0x333462,3);
    b.glow(87,65,144,0x759ae8,0.52); hallClock(b);
    b.poly([[142,158],[169,151],[218,182],[149,182]],0x1e1939);
    b.ell(151,157,24,4,0x1f1938);
    for (let i = 0; i < 7; i++) { b.rect(299 + i * 15,128 - i * 16,105,18,blue); b.rect(295 + i * 15,127 - i * 16,108,3,0x4d4479); }
    b.cap(305,88,401,-15,3,4,blue);
    for (let i = 0; i < 7; i++) b.cap(304 + i * 15,87 - i * 16,304 + i * 15,129 - i * 16,2,2,blue);
  }));
  put(g,sprite('weight',20,60,10,0,b => { b.rect(-1,0,3,41,gold); b.ell(0,36,9,10,gold); }),238,80,1,1,1,0.21 * sin(t / 17));
  put(g,sprite('girl',64,76,32,69,b => {
    for (const d of [-1,1]) {
      b.cap(d * 6,-22,d * 6,-2,4,3,skin); b.ell(d * 7,-1,5,2,skin);
      b.cap(d * 8,-39,d * 15,-24,5,4,nightie); b.ell(d * 15,-20,3,4,skin);
    }
    b.poly([[-11,-40],[10,-40],[12,-29],[18,-13],[0,-11],[-17,-13],[-11,-31]],nightie);
    b.line(-16,-15,16,-15,0xffeebb); b.line(-8,-33,-12,-18,0xca8656);
  },true),151,156);
  clara(g,t,152,101 + sin(t / 41),0.54,'back',0.12);
  light(g,89,66,143,0x77bafa,0.27); light(g,225,54,58,0xffb54a,0.15 + sin(t / 21) * 0.05); motes(g,t,63,150,'#caeaff');
});

export const reloj = frame((g,t) => {
  put(g,layer('case',b => {
    hall(b); b.rect(95,0,194,216,ink);
    for (const d of [-1,1]) {
      const x = 192 + d * 85;
      b.rect(x - 22,0,44,216,wood);
      for (let j = -2; j <= 2; j++) { b.rect(x + j * 8,0,3,216,wood[1]); b.rect(x + j * 8 + 3,0,1,216,wood[4]); }
      for (let j = 0; j < 3; j++) b.rect(x - 25,117 + j * 6,50,6,j === 1 ? gold : wood);
      b.ell(x,73,16,25,wood); b.ell(x,72,11,19,gold); b.ell(x,73,9,17,wood); b.poly([[x,62],[x + 5,73],[x,84],[x - 5,73]],gold);
      for (let j = 0; j < 15; j++) b.ell(x - d * 31,16 * j,3,8,gold);
    }
    b.glow(99,39,110,0xb15c53,0.24);
  }));
  const a = 0.63 * sin(Math.min(99,t) / 16) * (1 - ease(t,60,43));
  put(g,sprite('pendulum',42,96,21,0,b => {
    b.rect(-3,0,7,73,gold); b.rect(-1,0,2,73,0xffeb99);
    b.ell(0,71,19,19,gold); b.ell(0,71,16,16,0x864237); b.ell(0,71,15,15,gold); b.ell(-6,64,4,2,0xfffac0,-0.6);
  },true),192,81,1,1,1,a);
  put(g,layer('dial',b => {
    b.ell(192,73,66,65,wood); b.ell(192,73,61,61,ink); dial(b,192,73,56);
    b.bake();
    for (let i = 1; i <= 12; i++) text(b.cx,String(i),192 + sin(i * PI / 6) * 34,70 - cos(i * PI / 6) * 34,{col:0x4d2534,al:'c'});
  },true));
  light(g,151,38,98,0xff973d,0.23); spark(g,166,26,Math.max(0,1 - Math.abs(92 - t) / 21),'#fffbed',5);
  motes(g,t,54,270,'#ffd880',23);
});

export const ojos = frame((g,t) => {
  put(g,layer('dark', b => {
    hall(b); windowPane(b,145,6,92,105,false); b.glow(180,64,91,0x6e82ed,0.48);
    for (let i = 0; i < 5; i++) {
      const y = 118 - i * 29;
      frameBox(b,2,y,113,31,blue,0x0a0916); b.rect(1,y + 14,115,17,blue); b.ell(59,y + 19,5,3,blue);
    }
    b.ell(282,118,44,17,ink); b.ell(303,85,45,62,ink); b.ell(323,112,61,28,ink);
    b.rect(256,118,128,32,ink); b.rect(0,153,384,32,0x090918);
  }));
  g.fillStyle = '#070516b8'; g.fillRect(0,0,384,216);
  light(g,175,51,80,0x495fc8,0.26 + sin(t / 45) * 0.06);
  const eyes = [[58,71,4,0xffbc45],[308,71,8,0xbadf4b],[91,157,6,0x87d9f6],[32,41,3,0xff6167],[245,121,4,0xd099ff],[142,127,3,0xffae4f],[347,146,6,0xff5660],[75,129,4,0xf99de7],[200,154,9,0xff7e49],[277,94,3,0xffe678]];
  for (const [i,[x,y,r,c]] of eyes.entries()) {
    const u = ease(t,25 + i * 14,13), h = round(r * u * ((t + 39 * i) % 299 > 289 ? 0.12 : 1));
    if (!h) continue;
    const look = round(1.4 * sin(t / 72 + i));
    put(g,sprite('pair' + i + '/' + h,70,24,35,12,b => {
      for (const d of [-1,1]) {
        const X = d * r * 1.68;
        b.ell(X,0,r,h,c,d * 0.21);
        b.ell(X - d,0,r * 0.35,h * 0.82,0x090714); b.px(X - 1,-h * 0.5,0xfffee0);
      }
    }),x + look,y);
    light(g,x,y,r * 4,c,0.22 * u);
  }
});

function door(b: Buf, open: boolean) {
  hall(b,open); frameBox(b,105,-13,174,159,wood,0x35203b);
  b.rect(116,0,153,146,open ? ramp(0xffefaf,0x75d3df) : ramp(0xffe985,0xff7445));
  const x = open ? 6 : 118;
  if (open) {
    for (let j = 0; j < 13; j++) b.ell(115 + j * 14,133 + sin(j) * 7,18,18,[0x7fa969,0xffdb64]);
    b.rect(263,0,15,146,wood); b.rect(110,0,13,146,wood);
  }
  b.rect(x,0,147,142,wood);
  for (const a of [x + 9,x + 79]) for (const y of [-4,88]) frameBox(b,a,y,60,y < 0 ? 82 : 46,wood,wood.slice(1,4));
  b.rect(x + 120,66,13,28,ink); b.ell(x + 126,73,9,9,gold); b.ell(x + 123,69,2,2,0xfff099); b.ell(x + 126,88,2,3,gold);
  b.poly([[116,145],[269,145],[389,216],[-4,216]],open ? ramp(0xe78f58,0xffffad) : ramp(0x492240,0xff973e));
  b.glow(265,142,83,0xff8b3e,0.59);
}
export const puerta = frame((g,t) => {
  put(g,layer('door',b => {
    door(b,false); b.glow(187,144,74,0xff954a,0.29);
    b.poly([[159,139],[220,139],[308,194],[101,194]],ink);
  }));
  const u = round(5 * sin(t / 39));
  put(g,sprite('tail' + u,110,76,5,65,b => b.curve([[0,0],[43,0],[67,-9],[76,-22],[75,-37],[68 + u,-47],[60 + u,-47]],11,5,0x0e0a20)),210,142);
  put(g,sprite('silhouette',146,125,73,118,b => {
    const c = 0x100b21;
    b.cap(0,-15,0,-54,33,21,c); b.ell(0,-67,30,23,c);
    for (const d of [-1,1]) {
      b.poly([[d * 8,-84],[d * 27,-104],[d * 30,-63]],c); b.ell(d * 24,-10,15,16,c);
      for (const j of [-1,0,1]) b.line(d * 14,-60 + j * 3,d * 46,-60 + j * 8,c);
      b.line(d * 27,-103,d * 30,-69,0xac513d);
    }
  },true),192,141 + sin(t / 43));
  light(g,263,143,58,0xff963a,0.36 + 0.08 * sin(t / 31)); motes(g,t,224,76);
});
function suitcase(b: Buf, x: number, y: number) {
  b.at(x,y);
  b.curve([[-16,-43],[-15,-52],[14,-52],[16,-43]],4,4,ink);
  b.curve([[-16,-43],[-15,-52],[14,-52],[16,-43]],2,2,0xb7684b);
  for (const j of [0,1,2]) b.cap(-45,-22,45,-22,24 - 2 * j,24 - 2 * j,j ? j === 1 ? 0xffb857 : [0x511f37,0x902f3b,0xd54836,0xff8751] : ink);
  b.line(-64,-31,64,-31,ink); b.line(-64,-30,64,-30,0xff9257);
  for (const d of [-1,1]) {
    b.cap(d * 41,-42,d * 41,-2,5,5,0x432036); b.cap(d * 40,-42,d * 40,-2,3,3,0x7a3640);
    b.poly([[d * 35,-36],[d * 47,-36],[d * 47,-26],[d * 35,-26]],gold);
    b.ell(d * 41,-32,2,2,ink); b.ell(d * 54,-10,3,3,gold);
  }
  b.poly([[-13,-27],[13,-27],[13,-15],[-13,-15]],gold); b.ell(0,-20,2,3,ink);
  b.at();
}
function box(b: Buf, x: number, y: number, w: number, h: number) {
  b.rect(x - 1,y - h - 1,w + 2,h + 2,ink); b.rect(x,y - h,w,h,[0x88413a,0xb46642,0xeb9b58]);
  b.rect(x + w * 0.55,y - h,11,h,[0xa56846,0xffce78]);
  b.rect(x,y - h,w,2,0xffc77d); b.rect(x,y - h + 5,w,1,0x934034);
  b.poly([[x + w,y - h],[x + w + 15,y - h - 5],[x + w + 15,y - 5],[x + w,y]],wood);
  b.poly([[x,y - h],[x + 14,y - h - 5],[x + w + 15,y - h - 5],[x + w,y - h]],0xffbe73);
  for (let i = 0; i < 2; i++) { const a = x + 9 + i * 8; b.line(a,y - 6,a,y - 17,0x78353c,2); b.poly([[a - 3,y - 13],[a + 1,y - 19],[a + 5,y - 13]],0x78353c); }
}
export const cajas = frame((g,t) => {
  put(g,layer('living',b => {
    hall(b,true); windowPane(b,111,-8,101,102,true);
    for (let i = 0; i < 2; i++) {
      const c = i ? [0x56244a,0xa24257,0xd16455] : [0x381c37];
      b.cap(222,86,283,86,46 - i * 2,46 - i * 2,c);
      b.cap(191,98,195,130,16 - i,16 - i,c); b.cap(318,98,313,130,16 - i,16 - i,c);
      b.cap(216,128,295,128,18 - i,18 - i,c);
    }
    b.line(212,121,298,121,0xff996e);
    for (const [x,y,w,h] of [[-3,150,90,61],[13,82,71,47],[94,152,75,46],[91,101,54,36],[330,149,67,54],[341,90,52,47]]) box(b,x,y,w,h);
    b.glow(162,55,121,0xffb35a,0.43); b.ell(137,161,83,6,0x331831); suitcase(b,134,160); box(b,-17,185,69,74); box(b,281,180,78,47);
    b.bake(); text(b.cx,'COCINA',21,52,{col:0x653442}); text(b.cx,'FRÁGIL',286,142,{col:0x733543});
  },true));
  sitting(g,t,245,119,0.43,false);
  light(g,163,44,125,0xffbc51,0.32); motes(g,t,73,140);
});
export const valija = frame((g,t) => {
  put(g,layer('sunny', b => {
    door(b,true); b.glow(209,91,120,0xffde7a,0.61);
    box(b,303,149,81,47); box(b,323,96,61,47); box(b,-18,157,90,68);
    b.ell(197,163,93,7,0x703044); suitcase(b,192,164);
  }));
  const head = sitting(g,t,192,118,0.45,true);
  mouse(g,t,192,head - 18);
  light(g,232,52,118,0xffc45d,0.29); motes(g,t,77,210,'#fffed5',44);
});
export const gatito = frame((g,t) => {
  put(g,layer('rug',b => {
    hall(b); windowPane(b,17,-21,100,123,false); b.glow(68,74,151,0x99b4ff,0.52);
    b.ell(222,163,219,24,[0x3e1435,0x80314c,0xb55357]); b.ell(222,163,202,21,0xffb26a); b.ell(222,163,195,19,0x7d2e4d);
    b.ell(264,157,174,10,0x321933); b.ell(85,158,22,4,0x411939);
  }));
  put(g,sprite('back',218,121,11,107,b => { b.ell(93,-47,96,55,fur); b.ell(118,-22,58,31,fur); },true),223,147 + 2 * sin(t / 43));
  const y = 99 + 2 * sin(t / 43);
  cat(g,t,209,y,1.28,'tired',-0.1);
  put(g,sprite('paws',220,41,27,34,b => {
    for (const x of [0,122]) {
      b.ell(x + 22,-10,41,18,fur);
      for (const j of [0,1,2]) { b.ell(x + j * 14,-5,12,12,fur); b.cap(x + 6 + j * 14,-3,x + 6 + j * 14,4,1,0.5,ink); }
    }
  },true),149,150);
  mouse(g,t,88,156,1.25,'hero',-0.15);
  light(g,105,117,86,0xfe997b,0.16); spark(g,171,y + 12,sin(t / 34),'#fff8ef',2); motes(g,t,45,140,'#a8c2ff',19);
});
