import { type Buf, text } from '../../px';
import { frame, put, layer, sprite, spark, random, ink, ease, round, sin, boards, light, motes, ramp, gold, frameBox } from './paint';
import { mouse, clara, nightie, skin } from './cast';

const oak = [0x421d33,0x71323b,0x994538,0xbc5f40,0xec9453], red = [0x7c1834,0xb8283f,0xe2434c,0xff7a68];
function spool(b: Buf,x: number,y: number,c: number[]) {
  b.ell(x,y,22,6,oak); b.rect(x - 22,y - 6,45,6,oak); b.ell(x,y - 6,22,5,gold);
  b.rect(x - 17,y - 42,35,35,c); b.ell(x,y - 8,17,4,c[1]);
  for (let j = 0; j < 12; j++) b.line(x - 16,y - 40 + j * 2,x + 16,y - 40 + j * 3,c[j % 3]);
  b.rect(x - 22,y - 46,45,6,oak); b.ell(x,y - 46,22,6,gold); b.ell(x,y - 46,5,2,ink);
}
function workbench(b: Buf) {
  b.rect(0,0,384,216,ramp(0x843436,0x27142d)); boards(b,120,oak,19);
  b.glow(139,103,117,0xff943e,0.63);
  b.ell(96,130,48,9,0x562536); b.ell(91,126,33,7,gold); b.ell(91,121,22,7,oak);
  b.cap(91,119,91,31,6,3,gold); b.ell(91,104,10,12,gold); b.ell(91,63,10,15,0xfffeb7);
  b.poly([[64,1],[118,1],[140,63],[42,63]], [0xffe07b,0xffb340,0xe26838,0xa7273a]);
  for (let j = 0; j < 7; j++) b.line(67 + 8 * j,3,49 + j * 14,63,0xffb855);
  b.ell(91,63,49,5,0xffe77d); b.ell(91,64,45,3,0xfffccc); b.line(126,64,126,91,0x813741); b.ell(126,92,2,3,gold);
  b.glow(91,69,78,0xffe269,0.49);
  b.ell(285,151,64,7,0x5b2335); spool(b,272,147,[0x226178,0x43959a,0x73e1c2]);
  spool(b,348,132,red);
  b.curve([[288,123],[297,145],[306,150],[319,151],[327,156],[320,162],[279,163],[252,158],[228,160]],0.65,0.7,0x7edbbe);
  for (const [x,y,c] of [[128,161,0xffc748],[244,138,0x5fcebc],[308,169,0xff9476],[236,167,0xec5b38]]) {
    b.ell(x,y + 2,8,4,ink); b.ell(x,y,8,4,c); for (const d of [-2,2]) b.ell(x + d,y,1,1,0x7f3440);
  }
  // La mano que sostiene la tela.
  b.cap(-16,177,77,149,38,26,nightie); b.ell(80,148,15,27,oak,0.95);
  b.cap(79,147,118,135,20,17,skin); b.cap(115,130,154,121,11,7,skin);
  for (let j = 0; j < 3; j++) b.cap(116 - j * 5,138 + j * 6,147 - j * 6,139 + j * 7,7,5,skin);
  b.poly([[129,136],[159,112],[184,116],[225,148],[219,153],[191,159],[162,155]],red);
  b.poly([[167,118],[157,149],[176,155]],0xb0203d); b.poly([[177,122],[202,151],[192,153]],0xa51936);
  b.curve([[148,123],[159,112],[177,112],[187,118]],3,3,red);
  for (let i = 0; i < 16; i++) { const x = 140 + 5 * i, y = 154 - Math.abs(x - 185) * 0.2; b.line(x,y,x + 2,y,0xffd888); }
  b.cap(101,131,138,137,12,7,skin); b.ell(136,135,5,3,0xffd5a8);
}
export const costura = frame((g,t) => {
  put(g,layer('desk',workbench));
  const u = sin(t / 22), a = 7 * u;
  put(g,sprite('hand',206,169,50,42,b => {
    b.cap(148,-14,83,8,41,26,nightie); b.ell(81,10,18,26,oak,0.58);
    b.cap(76,10,46,13,20,17,skin);
    for (let i = 2; i >= 0; i--) b.curve([[47 + i * 6,11],[31 + i * 7,26],[28 + i * 8,42 - i * 3],[35 + i * 8,44 - i * 3]],8,5,skin);
    b.curve([[48,9],[21,10],[6,22],[1,41]],11,7,skin);
    b.ell(2,38,4,5,0xffd3a6);
    b.curve([[-40,75],[-37,54],[-30,30],[-18,18],[-9,21],[2,34]],1,0.7,0xb72238);
    b.line(3,31,-23,92,0x71384d,2); b.line(3,31,-23,92,0xfffce0); b.ell(3,31,2,4,0xfff8d5,0.4); b.px(3,31,ink);
    b.cap(54,22,15,45,12,9,skin); b.cap(17,44,0,45,10,7,skin); b.ell(2,43,6,4,0xffd2a1);
  },true),199,32 + a);
  mouse(g,t,272,100,-1.75,'sit');
  light(g,93,70,102,0xffbe53,0.46 + 0.034 * sin(t / 6) + 0.05 * sin(t / 27));
  light(g,166,128,74,0xff932d,0.22); spark(g,187,92 + a,sin(t / 18),'#fffad3',3); motes(g,t,84,180);
});

export const dormido = frame((g,t) => {
  put(g,layer('den',b => {
    b.rect(0,0,384,216,ramp(0x622944,0x140d28));
    const R = random();
    for (let x = 0; x < 387; x += 28) { b.rect(x,0,2,169,0x201127); for (let j = 0; j < 4; j++) b.rect(x + R(26),R(138),1,12 + R(33),0x402136); }
    boards(b,138,oak.slice(0,3)); b.glow(106,88,100,0xf58242,0.68);
    b.curve([[72,102],[72,68],[108,68],[108,101]],2,2,gold); b.ell(90,89,13,21,[0xd8643a,0xffb035,0xfff7b1]);
    b.ell(90,68,17,5,gold); b.rect(86,52,8,15,gold); b.ell(90,108,17,6,gold);
    for (const x of [75,104]) b.rect(x,69,2,38,0xae5339);
    b.rect(62,114,62,26,oak); b.rect(58,111,70,6,oak); b.ell(95,127,4,3,gold);
    frameBox(b,208,36,46,35,gold,0x324176); b.ell(224,49,7,7,0xffecad); b.ell(227,47,6,6,0x324176); b.poly([[212,66],[229,58],[240,62],[249,53],[249,66]],0x161635);
    b.ell(195,155,108,10,ink); b.rect(110,108,173,45,oak); b.rect(110,104,173,8,0xffbc7a);
    b.ell(150,112,37,15,[0xa85b67,0xf2af87,0xffe6ad],0.17);
  }));
  const wake = ease(t,78,25), bob = sin(t / 24) * 1.45;
  mouse(g,t,179 + 3 * wake,126 + bob - 6 * wake,2.16,wake < 0.45 ? 'sleep' : 'hero',-1.23 + 1.13 * wake);
  put(g,sprite('quilt',145,53,5,47,b => {
    b.cap(17,-8,90,-1,19,29,[0x4a2041,0x8d1e40,0xc63640,0xff6650]);
    b.cap(0,-27,11,1,5,6,nightie);
    for (let x = 24; x < 112; x += 15) b.line(x,-14,x + 3,-13,0xffbb67);
  },true),163 + wake * 21,120 + bob);
  put(g,layer('front',b => {
    b.rect(110,121,177,36,[0x9f563c,0xe3a264,0xffdd92]); b.rect(111,124,174,29,0x803246); b.rect(114,126,168,24,0xe57547);
    for (let i = 0; i < 30; i++) b.line(117 + 5 * i,148,130 + 5 * i,128,0xc14a39,2);
    b.ell(197,138,42,12,0xffdf87); b.rect(262,111,28,44,oak);
    for (let i = 0; i < 6; i++) { b.cap(86 + i * 10,161 + i % 3,111 + i * 10,167 + i % 3,1.2,1.2,0xc98b61); b.ell(86 + i * 10,161 + i % 3,3,2,0x7a2335); }
    for (const d of [-1,1]) {
      const x = d < 0 ? 0 : 384;
      b.poly([[x,0],[x - d * 132,0],[x - d * 91,21],[x - d * 56,56],[x - d * 38,98],[x - d * 39,156],[x - d * 15,186],[x,216]], [ink,0x311831,0x5d3444]);
    }
    b.bake(); text(b.cx,'FÓSFOROS',197,135,{al:'c',col:0x6d2840});
  },true));
  light(g,89,90,81,0xff922a,0.4 + sin(t / 16) * 0.06); motes(g,t,65,190,'#ffdfb0',19);
});
