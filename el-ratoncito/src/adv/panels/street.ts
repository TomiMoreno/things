import { text, type Buf, type Ctx } from '../../px';
import { frame, put, layer, sprite, ramp, mix, random, sin, round, cos, ease, light, spark, ink, motes } from './paint';
import { cat, clara, fur, mint, mouse, skin, torso } from './cast';

function sky(b: Buf, day: boolean) {
  b.rect(0, 0, 384, 216, day ? ramp(0xffdda1,0x6acbdc,16) : ramp(0x814782,0x121645,18));
  b.rect(0, 85, 384, 64, day ? ramp(0xffecb1,0xc8ded2) : ramp(0xee8898,0x484183,11));
  const R = random();
  if (!day) {
    for (let i = 0; i < 148; i++) b.px(R(384), R(111), i % 3 ? 0x9ca4de : 0xfff5dc);
    b.glow(116, 68, 112, 0x7dcaff, 0.48);
    b.ell(116, 68, 41, 41, [0xaccee7,0xdaf1ef,0xfffce1]);
    for (const [x,y,r] of [[95,51,7],[102,44,3],[86,65,4],[128,86,9],[137,76,4],[139,49,6],[117,92,3]]) b.ell(x,y,r,r * 0.86,0xd1e6e6);
  }
  for (let i = 0; i < 12; i++) {
    const x = R(430) - 30, y = 48 + R(74);
    for (let j = 0; j < 5; j++) b.ell(x + j * 13,y - R(4),12 + R(25),2 + R(5), day ? 0xfff4cb : 0x7878b4);
    b.rect(x - 19, y + 3, 86, 1, day ? 0xfffce4 : 0xa398c8);
  }
}
function tree(b: Buf, x: number, y: number, r: number, c: number, rim: number) {
  const R = random(345 + x);
  b.cap(x,y + r * 2,x - 3,y, r / 7,r / 16,c);
  for (let j = 0; j < 11; j++) {
    const u = x + (R(2) - 1) * r, v = y + R(r) - r * 0.8, s = r * (0.27 + R(0.5));
    b.cap(x,y + r * 1.3,u,v,r / 14,1,c); b.ell(u,v - 2,s,s,rim); b.ell(u,v,s,s,c);
    for (let i = 0; i < 36; i++) b.ell(u + R(s * 2) - s,v + R(s * 1.6) - s,1 + R(4),1 + R(3), i % 8 ? c : rim);
  }
}
function house(b: Buf, day: boolean) {
  const R = random(), c = (n: number, d: number) => day ? d : n;
  const edge = c(0x15122f,0x6b3843), roof = c(0x292145,0xa54943), rim = c(0x91a8e3,0xffec9b);
  for (let x = -12; x < 410; x += 24) {
    const y = 99 + R(29), z = c(0x483764,0xc68172);
    b.rect(x,y,27,46,z); b.poly([[x - 3,y],[x + 9,y - 11],[x + 31,y]],z); b.rect(x + 18,y - 10,4,13,z);
    for (let i = 0; i < 3; i++) b.rect(x + 3 + i * 7,y + 4,3,6,c(0x7c5988,0xffce91));
  }
  for (const [x,y,r] of [[72,107,21],[130,120,17],[318,81,27],[359,67,24],[36,74,28]]) tree(b,x,y,r,c(0x1f2047,0x597663),c(0x474883,0xffc85c));
  b.rect(0,137,384,79,c(0x191630,0x714451));
  
  b.poly([[28,216],[223,138],[245,138],[354,216]],day ? ramp(0xa4665f,0xffda92) : ramp(0x201a39,0x645583));
  // Galería y ala lateral bajo el techo de tejas.
  b.rect(154,78,131,61,edge); b.rect(156,81,119,54,day ? ramp(0x955054,0xffcb80) : ramp(0x241a3b,0x554777));
  b.rect(171,42,14,32,edge); b.rect(171,43,5,30,roof); b.rect(168,39,20,5,edge); b.rect(168,39,20,1,rim);
  b.poly([[139,87],[180,52],[242,52],[289,87]],edge);
  b.poly([[144,82],[180,50],[242,50],[284,82]],roof); b.line(144,81,180,49,rim,2); b.line(180,49,243,49,rim);
  for (let y = 54; y < 81; y += 5) for (let x = 181 - (y - 51); x < 230; x += 10) b.line(x,y,x + 7,y,c(0x413361,0xe37650));
  b.poly([[198,137],[198,66],[239,30],[280,66],[280,137]],day ? ramp(0xb9604b,0xffdc89) : ramp(0x2c1e42,0x645482));
  for (let j = 68; j < 136; j += 5) b.rect(198,j,81,1,c(0x40315c,0xd87d56));
  for (const d of [-1,1]) {
    b.line(238,30,238 + d * 49,71,edge,5); b.line(238,28,238 + d * 49,69,d === -1 ? rim : roof,2);
    b.rect(238 + d * 39,69,4,69,edge);
  }
  b.ell(240,51,7,7,edge); b.ell(240,51,5,5,c(0x6367a3,0xffac65));
  b.rect(239,46,2,11,edge); b.rect(234,51,11,2,edge);
  for (const [x,y] of [[163,101],[209,68],[251,68],[209,106],[251,106]]) {
    const on = !day && x === 209 && y === 68;
    b.rect(x - 3,y - 3,21,27,edge); b.rect(x,y,15,20,on ? [0xff9c39,0xffdd61,0xfff3a3] : day ? [0x4e4861,0x82727b] : [0x211935,0x343360,0x4f5698]);
    b.rect(x + 7,y,1,20,edge); b.rect(x,y + 8,15,2,edge); b.rect(x - 5,y + 21,25,2,roof);
    if (on) { b.poly([[209,68],[214,68],[209,84]],0xc54b34); b.glow(216,78,40,0xff8a3a,0.47); }
  }
  b.rect(229,101,18,37,edge); b.rect(232,104,12,31,roof); b.rect(234,107,8,10,edge); b.px(242,124,0xffd66a);
  b.rect(149,94,140,6,edge); b.rect(149,94,140,2,roof);
  for (let i = 0; i < 3; i++) b.rect(226 - i * 4,136 + i * 3,24 + i * 8,3,[edge,c(0x786998,0xf6a869)]);
  for (let x = -4; x < 390; x += 8) {
    if (x < 217 || x > 256) {
      b.rect(x,128,6,19,edge); b.poly([[x,129],[x + 3,124],[x + 6,129]],c(0x454274,0xc57756)); b.rect(x,129,1,17,c(0x676592,0xffc675));
    }
  }
  for (let i = 0; i < 95; i++) {
    const x = R(384), y = 146 + R(52);
    b.rect(x,y,3 + R(13),1,c(0x373356,0xcb9674));
    if (Math.abs(x - 232) > 3 * (y - 137)) b.ell(x,y,9,4,c(0x15132e,0x56474b));
  }
  for (const x of [14,375]) tree(b,x,53,57,c(0x100f27,0x363545),c(0x232149,0x79604b));
  for (const x of [63,330]) {
    b.rect(x,88,3,73,edge); b.ell(x + 1,88,4,3,edge); b.rect(x - 4,74,11,15,edge);
    b.rect(x - 2,76,7,10,day ? 0xffc985 : 0xffde85); b.poly([[x - 7,75],[x + 1,66],[x + 9,75]],edge);
    if (!day) b.glow(x + 1,81,32,0xff9762,0.55);
  }
}
function birds(g: Ctx, t: number) {
  for (let i = 0; i < 5; i++) {
    const flap = round(2.5 * sin(t / 9 + i)), x = (t * 0.32 + i * 15) % 430 - 25, y = 46 + sin(t / 89 + i) * 12 + i * 3;
    put(g, sprite('bird' + flap, 13, 9, 6, 4, b => {
      for (const d of [-1,1]) { b.line(0,1,d * 2,flap,0x573852); b.line(d * 2,flap,d * 5,flap - 1,0x573852); }
    }), x, y);
  }
}
function exterior(g: Ctx, t: number, dawn: boolean) {
  const u = dawn ? ease(t,0,200) : 0;
  put(g,layer('dark', b => sky(b,false)));
  if (dawn) {
    put(g,layer('sky', b => sky(b,true)),0,0,u);
    const y = 148 - 76 * u;
    put(g,sprite('sun',68,68,34,34,b => b.ell(0,0,31,31,0xfffdd3)),112,y,u);
    light(g,112,y,122,0xffad54,0.78 * u); birds(g,t);
  } else for (let i = 0; i < 12; i++) spark(g,40 + i * 27,28 + i * 23 % 72, sin(t / 29 + i * 2.3), '#c7f5ff', 1.5);
  put(g,layer('house', b => house(b,false)));
  if (dawn) put(g,layer('early', b => house(b,true)),0,0,u);
  else light(g,216,78,40,0xff823a,0.39 + 0.07 * sin(t / 14));
  const smoke = sprite('smoke',28,16,14,8,b => { b.ell(0,0,12,5,0xffe6df); b.ell(4,-3,6,4,0xffe6df); });
  for (let i = 0; i < 8; i++) {
    const a = (i / 8 + t / 224) % 1;
    put(g,smoke,178 + 38 * a * a + sin(a * 8 + t / 53) * 4,37 - 34 * a,0.25 * (1 - a),0.22 + a);
  }
  if (dawn) light(g,117,88,165,0xff943f,0.3 * u);
}
export const casa = frame((g,t) => exterior(g,t,false));
export const amanece = frame((g,t) => exterior(g,t,true));

function town(b: Buf) {
  const R = random();
  for (let j = 0; j < 2; j++) for (let x = -5; x < b.w; x += 41) {
    const y = 90 + 31 * j - R(37);
    b.rect(x,y,39,110,j ? [0xad6661,0xf2a66c,0xffdb90] : [0xd57e71,0xfdb381]); b.rect(x,y,39,3,0xb76256);
    b.rect(x + 27,y - 10,6,10,0xbf6451);
    for (let i = 0; i < 3; i++) b.rect(x + 5 + i * 11,y + 9,6,13,j ? 0x91626a : 0xbc7570);
    if (j) tree(b,x,y + 30,11,0x518465,0xabc969);
  }
}
export const camion = frame((g,t) => {
  put(g,layer('sky', b => sky(b,true))); birds(g,t);
  const road = sprite('road',768,186,0,0,b => {
    town(b); b.rect(0,139,768,46,ramp(0x755365,0xd8916e)); b.rect(0,141,768,3,0xffd58b);
    for (let x = 0; x < 768; x += 82) b.rect(x,166,47,3,0xffd593);
  });
  const shift = round(t * 0.59) % 768;
  put(g,road,-shift); put(g,road,768 - shift);
  const x = 48 + 52 * ease(t,40,350), y = 155 + round(sin(t / 6) * 0.8);
  put(g,sprite('shadow',246,16,12,8,b => b.ell(110,0,120,7,0x321942)),x,y,0.55);
  put(g,sprite('van',241,148,6,132,b => {
    b.rect(0,-102,157,88,ink); b.rect(2,-100,152,79,[0x80434a,0xe07e4c,0xf5a95d,0xffd687]);
    b.rect(5,-97,103,75,[0x331f38,0x4b2e44]); b.rect(109,-97,3,78,0xfff4b8);
    for (let i = 0; i < 9; i++) b.rect(115,-94 + i * 8,36,2,0xd17a4c);
    b.poly([[161,-78],[198,-78],[213,-49],[228,-42],[228,-12],[161,-12]], [0x772f41,0xba4241,0xf76242,0xff9d4e]);
    b.poly([[167,-72],[195,-72],[207,-49],[167,-49]], [0x44637d,0x88c8c6,0xdff5be]); b.line(185,-71,168,-52,0xc3e3ca,3); b.line(190,-69,174,-51,0xc3e3ca); b.rect(168,-44,10,3,ink); b.rect(221,-37,7,9,0xffef9c);
    b.rect(0,-20,231,9,[ink,0x463044]); b.rect(4,-20,14,5,0xff6544);
    for (const i of [24,85,195]) { b.ell(i,-12,15,15,ink); b.ell(i,-12,9,9,[0x62455c,0xffd18e]); b.ell(i,-12,4,4,ink); }
    b.rect(9,-73,94,50,[0xab5641,0xf5af61,0xffdf95]);
    b.poly([[9,-73],[2,-86],[39,-82],[54,-73]],0xe2874f); b.poly([[61,-73],[76,-88],[107,-83],[103,-73]],0xed9d55);
    for (let i = 0; i < 5; i++) b.ell(21 + i * 17,-63,6,5,ink);
    b.rect(13,-53,86,24,0xffebae); b.ell(134,-58,15,15,0xffe3a1);
    b.poly([[123,-59],[134,-69],[145,-59],[141,-59],[141,-50],[128,-50],[128,-59]],0xbf4941);
  },true),x,y);
  text(g,'FRÁGIL: PUEBLO',round(x) + 56,y - 45,{al:'c',col:0x902941});
  for (let i = 0; i < 5; i++) if ((t + 54 * i) % 251 > 14) for (const d of [-2,2]) {
    g.fillStyle = '#fff8ba'; g.fillRect(round(x) + 20 + 17 * i + d,y - 64,2,2);
  }
  light(g,35,62,150,0xffab4c,0.45); motes(g,t,0,120,'#ffe499',22,-47);
});

function pot(b: Buf, x: number, y: number, k: number) {
  b.at(x,y,0,k,k);
  const R = random(x);
  for (let i = 0; i < 16; i++) {
    const u = R(54) - 27, v = -31 - R(32);
    b.cap(0,-18,u,v,1.6,0.8,0x204953); b.ell(u,v,5,12,[0x184458,0x328566,0xa7cc5d],u / 26);
    if (i % 3 === 1) { for (let j = 0; j < 6; j++) b.ell(u + 4 * sin(j),v + 4 * cos(j),3,3,[0xc93a4c,0xff7770]); b.ell(u,v,2.6,2.6,0xffdd75); }
  }
  b.poly([[-18,-24],[18,-24],[13,0],[-13,0]], [0x713042,0xc14e3e,0xff9350]);
  b.cap(-18,-25,18,-25,3,3,[0x823a42,0xf38452,0xffbf64]); b.line(-14,-13,14,-13,0xffbf73); b.at();
}
export const nueva = frame((g,t) => {
  put(g,layer('sky', b => { sky(b,true); town(b); b.glow(230,87,180,0xffeead,0.63); }));
  birds(g,t);
  put(g,layer('rail', b => {
    b.rect(0,156,384,60,[0x694267,0xd78065,0xffc17a]);
    for (let x = 0; x < 390; x += 23) { b.rect(x,103,4,53,0x473451); b.ell(x + 2,113,4,5,0x473451); }
    b.rect(0,99,384,8,[0x382741,0x843f4b,0xe47e4d]); b.rect(0,99,384,1,0xffeda4);
    for (const x of [0,345]) b.rect(x,0,39,216,[0x803e48,0xd97d57,0xffd887]);
    b.at(95,73,0,1.14,1.14); torso(b,true); b.cap(-17,41,-25,86,10,8,mint); b.cap(18,42,30,78,10,9,mint);
    b.ell(31,82,8,7,skin); b.at(); pot(b,26,173,1.2); pot(b,362,168,1.2); pot(b,329,172,0.75);
    b.ell(231,159,85,7,0x924550); b.ell(235,139,53,23,fur);
    b.ell(184,153,29,8,fur); b.ell(204,154,20,7,fur);
  }));
  clara(g,t,95,74 + sin(t / 32),1.1,'smile',0.11);
  cat(g,t,181,135 + sin(t / 35),0.45,'nap',-0.09);
  const sway = round(3 * sin(t / 38));
  put(g,sprite('tip' + sway,82,38,4,31,b => b.curve([[0,-14],[2,-4],[25,0],[47,-1],[60,-7 + sway],[56,-12 + sway]],9,4,fur),true),267,154);
  for (let i = 0; i < 7; i++) {
    const u = t + i * 38;
    mouse(g,u,153 + i * 25,99 - 2 * Math.max(0,sin(u / 36)),i ? -0.62 : -0.88,i ? 'bare' : 'happy');
  }
  light(g,247,65,161,0xffbc62,0.27); motes(g,t,0,390,'#fffbd7',38,43);
});
