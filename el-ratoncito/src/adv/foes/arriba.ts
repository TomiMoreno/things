// Del alfiletero a las tripas del reloj.
import { clamp, text, type Ctx } from '../../px';
import { box, glint, type Hit, type Proj } from '../../world';
import { Foe, type Field } from '../field';
import type { FoeKind } from '../foes';
import { pinta } from './miniaturas';

// El borde de una puerta abierta también es el fin de la patrulla.
function borde(e: Foe, f: Field) {
  if (e.x < e.hw || e.x > f.W - e.hw) { e.x = clamp(e.x, e.hw, f.W - e.hw); e.face = e.x < f.W / 2 ? 1 : -1; e.vx = 0; return true; }
  return false;
}
function frena(e: Foe, f: Field) { e.vx *= 0.65; e.fall(f); borde(e, f); }

class Alfiler extends Foe {
  largo = 0;
  constructor(x: number, y: number) { super(x, y); this.setHp(7); this.hw = 6; this.h = 21; this.coins = 5; }
  ai(f: Field) {
    switch (this.state) {
      case 'idle':
        frena(this, f);
        if (!this.ground) break;
        if (this.t >= 10 && this.sees(f, 85) && Math.abs(f.p.y - this.y) < 21) { this.look(f); this.set('apunta'); f.snd('tell'); }
        else if (this.t >= 18) {
          if (!f.ground(this.x + this.face * 17, this.y)) this.face *= -1;
          this.vx = this.face * 1.15; this.vy = -2; this.set('salta');
        }
        break;
      case 'salta':
        const wall = this.fall(f);
        if (wall) { this.face = -wall; this.vx = 0; }
        borde(this, f);
        if (this.ground) { this.vx = 0; this.set('idle'); }
        break;
      case 'apunta':
        frena(this, f);
        if (this.t >= 28) { this.set('estoca'); this.vx = this.face * 4.3; f.snd('slash'); f.dust(this.x, this.y); }
        break;
      case 'estoca':
        if (this.fall(f) || !f.ground(this.x + this.face * 5, this.y)) this.vx = 0;
        if (borde(this, f)) { this.set('descanso'); break; }
        this.largo = 6;
        while (this.largo < 32 && !f.grid!.hit(this.x + this.face * (this.largo + 1), this.y - 9)) this.largo++;
        if (this.t >= 13) { this.vx = 0; this.set('descanso'); }
        break;
      default: frena(this, f); if (this.t >= 35) this.set('idle');
    }
  }
  hits(): Hit[] {
    const h = super.hits();
    if (this.state === 'estoca' && this.t > 0) h.push({ ...box(this.x + this.face * this.largo / 2, this.y - 9, this.largo / 2, 2), par: true });
    return h;
  }
  onParry(f: Field) { super.onParry(f); this.set('descanso'); this.vx = -this.face * 3; }
  draw(g: Ctx) {
    pinta(g, this, 'alfiler', this.state, (this.t >> 2) & 3);
    if (this.state === 'apunta') glint(g, this.x + this.face * 15, this.y - 9, this.t);
  }
}

class Boton extends Foe {
  giro = 0;
  constructor(x: number, y: number) { super(x, y); this.setHp(6); this.hw = 10; this.h = 23; this.push = 0; this.coins = 4; }
  damage(f: Field, n: number, x: number, y: number, dir: number) {
    this.face *= -1; this.vx = this.face * 3.7; this.vy = -1.7; this.set('rueda');
    return super.damage(f, n, x, y, dir);
  }
  ai(f: Field) {
    if (this.state === 'idle' && this.t >= 22) this.set('rueda');
    if (this.state === 'rueda') this.vx += (this.face * 2 - this.vx) * 0.045;
    const wall = this.fall(f);
    if (wall || borde(this, f)) {
      if (wall) this.face = -wall;
      this.vx = this.face * 2.1; this.vy = -1.6; this.set('rueda'); f.snd('clink');
    }
    this.giro += this.vx / 12;
  }
  draw(g: Ctx) { pinta(g, this, 'boton', this.state === 'idle' ? 'tiembla' : this.t < 5 ? 'rebote' : '', this.state === 'idle' ? (this.t >> 2) & 3 : Math.round(this.giro * 5.1) & 31, false); }
}

class Murcielago extends Foe {
  x0 = 0; y0 = 0; dx = 0; dy = 0; pasos = 0;
  constructor(x: number, y: number) { super(x, y); this.setHp(5); this.hw = 6; this.h = 14; this.set('sube'); }
  ai(f: Field) {
    switch (this.state) {
      case 'sube': {
        const m = f.slide(this, this.vx *= 0.88, -2.1);
        if (m.roof || this.y <= Math.max(18, this.home.y - 210)) { this.vx = 0; this.set('duerme'); }
        break;
      }
      case 'duerme':
        if ((this.t > 40 || this.flash) && this.sees(f, 216) && f.p.y > this.y - 8) { this.look(f); this.set('abre'); f.snd('squeak'); }
        break;
      case 'abre':
        if (this.t <= 10) { this.look(f); this.dx = f.p.x - this.x; this.dy = Math.max(0, f.p.y - this.y - 2); }
        if (this.t >= 28) {
          this.x0 = this.x; this.y0 = this.y; this.pasos = Math.max(18, Math.ceil(Math.hypot(this.dx, this.dy) / 3.4));
          this.set('picada'); f.snd('dash');
        }
        break;
      case 'picada': {
        // El último tramo es rasante. No corrige si el ratón se aparta.
        const u = Math.min(1, this.t / this.pasos);
        const m = f.slide(this, this.x0 + this.dx * u * (0.6 + u * 0.4) - this.x, this.y0 + this.dy * Math.sin(u * 1.571) - this.y);
        if (m.wall || m.ground || u >= 1) { this.vx = this.face * 2.6; this.set('sube'); }
        break;
      }
    }
    borde(this, f);
  }
  draw(g: Ctx) { pinta(g, this, 'murcielago', this.state, (this.t >> (this.state === 'duerme' ? 4 : 2)) & 3); }
}

class Pelusa extends Foe {
  constructor(x: number, y: number, public chica = false) {
    super(x, y); this.setHp(chica ? 2 : 5); this.hw = chica ? 5 : 9; this.h = chica ? 10 : 18; this.coins = chica ? 1 : 2;
  }
  die(f: Field) {
    if (this.dead) return;
    super.die(f);
    if (!this.chica) for (const d of [-1, 1]) {
      const p = new Pelusa(this.x + d * 4, this.y - 3, true);
      p.vx = d * 1.9; p.vy = -2.8; p.face = d; p.set('salta'); f.foes.push(p);
    }
  }
  // Nacen después del golpe que mató a la grande.
  hurt() { return this.chica && this.age < 8 ? [] : super.hurt(); }
  hits() { return this.chica && this.age < 18 ? [] : super.hits(); }
  ai(f: Field) {
    if (this.state === 'idle') {
      this.walk(f, this.chica ? 1.2 : 0.55);
      if (this.ground && this.t > (this.chica ? 22 : 42) && this.sees(f, 106)) { this.look(f); this.set('agacha'); }
    } else if (this.state === 'agacha') {
      frena(this, f);
      if (this.t >= 20) { this.vx = this.face * (this.chica ? 2.4 : 1.75); this.vy = this.chica ? -2.6 : -3.6; this.set('salta'); f.dust(this.x, this.y, 3); }
    } else {
      const wall = this.fall(f);
      if (wall) { this.face = -wall; this.vx = -this.vx * 0.7; }
      if (this.ground) { this.set('idle'); this.vx = 0; }
    }
    borde(this, f);
  }
  draw(g: Ctx) { pinta(g, this, this.chica ? 'pelusita' : 'pelusa', this.state, (this.t >> (this.chica ? 2 : 3)) & 3); }
}

class Jabon extends Foe {
  constructor(x: number, y: number) { super(x, y); this.setHp(5); this.hw = 10; this.h = 13; }
  ai(f: Field) {
    if (this.state === 'idle') {
      this.walk(f, 0.48 + 0.25 * Math.sin(this.t * 0.22));
      if (this.ground && this.t >= 48) this.set('sopla');
    } else {
      frena(this, f);
      if (this.state === 'sopla' && this.t >= 24) {
        f.add('bubble', this.x - this.face * 7, this.y - 17, -this.face * 0.28, -0.58, { hw: 5, hh: 5, brk: true, life: 212 });
        f.snd('pop'); this.set('suelta');
      } else if (this.state === 'suelta' && this.t >= 8) this.set('idle');
    }
    borde(this, f);
  }
  draw(g: Ctx) { pinta(g, this, 'jabon', this.state, this.state === 'sopla' ? Math.min(3, this.t / 6 | 0) : (this.age >> 3) & 3); }
}

class Patito extends Foe {
  vxAgua = 0; vyAgua = 0; gotas = 0;
  constructor(x: number, y: number) { super(x, y); this.setHp(5); this.hw = 9; this.h = 18; }
  ai(f: Field) {
    frena(this, f);
    if (this.state === 'idle') {
      if (this.ground && this.t >= 52 && this.sees(f, 196)) { this.look(f); this.set('infla'); f.snd('blipLow'); }
    } else if (this.state === 'infla') {
      if (this.t <= 15) {
        this.look(f);
        const dx = Math.max(12, Math.abs(f.p.x - this.x) - 13), dt = 24 + dx * 0.19;
        this.vxAgua = this.face * dx / dt; this.vyAgua = clamp((f.p.y - this.y + 6) / dt - 0.06 * (dt + 1), -5.3, -1.4);
      }
      if (this.t >= 34) { this.set('chorro'); this.gotas = 0; f.snd('squeak'); }
    } else {
      if (this.gotas < 4 && this.t >= this.gotas * 5 + 1) {
        f.add('drop', this.x + this.face * 13, this.y - 14, this.vxAgua * (1.06 - 0.04 * this.gotas++), this.vyAgua, { g: 0.12, hw: 3, hh: 5, life: 110 });
        f.fx(3, this.x + this.face * 14, this.y - 14, [0xc8f0ff, 0x5fb0e0], 1.2);
      }
      if (this.t >= 27) this.set('idle');
    }
  }
  draw(g: Ctx) {
    pinta(g, this, 'patito', this.state, this.state === 'infla' ? Math.min(3, this.t >> 3) : (this.age >> (this.state === 'chorro' ? 2 : 3)) & 3);
    if (this.state === 'chorro' && this.t < 19) text(g, '¡CUAC!', this.x - this.face * 12, this.y - 33 - (this.t >> 2), { al: 'c', out: 0x150d1e, col: 0xffe69a });
  }
}

class Polillita extends Foe {
  ang = 0; fase = 0;
  constructor(x: number, y: number) { super(x, y); this.setHp(4); this.hw = 6; this.h = 13; }
  ai(f: Field) {
    if (this.state === 'idle') {
      const a = this.fase += 0.027;
      this.fly(f, this.home.x + Math.sin(a) * 46, this.home.y - 17 + Math.sin(2 * a) * 18, 1.38, 0.14);
      this.y = clamp(this.y, this.h, f.H); borde(this, f);
      if (this.t >= 90 && this.sees(f, 170)) { this.set('carga'); f.snd('tell'); }
    } else if (this.state === 'carga') {
      if (this.t < 10) this.ang = Math.atan2(f.p.y - 8 - (this.y - 7), f.p.x - this.x);
      if (this.t >= 28) {
        for (let i = -1; i <= 1; i++) {
          const a = this.ang + i * 0.46;
          f.add('ember', this.x, this.y - 7, Math.cos(a) * 1.18, Math.sin(a) * 1.18, { hw: 3, hh: 4, life: 162 });
        }
        f.fx(16, this.x, this.y - 7, [0xffd080, 0xff9050, 0xfff4c0], 1.7, 0.025); f.snd('throw'); this.set('polvo');
      }
    } else if (this.t >= 12) this.set('idle');
  }
  draw(g: Ctx) { pinta(g, this, 'polillita', this.state, (this.age >> 2) & 3, false); }
}

class Soldadito extends Foe {
  constructor(x: number, y: number) { super(x, y); this.setHp(7); this.hw = 6; this.h = 24; this.coins = 5; }
  ai(f: Field) {
    if (this.state === 'idle') {
      this.walk(f, 0.66); borde(this, f);
      if (this.t >= 56 && this.ground && Math.abs(f.p.y - this.y) < 20 && this.sees(f, 225)) {
        this.look(f); this.set('rodilla'); this.h = 18; f.snd('lever');
      }
    } else {
      frena(this, f);
      if (this.state === 'rodilla' && this.t >= 33) {
        this.set('tiro'); f.snd('shoot'); this.vx = -this.face * 1.65;
        f.add('ball', this.x + this.face * 15, this.y - 9, this.face * 3, 0, { ref: true, brk: false, hw: 4, hh: 4, life: 130 });
        f.fx(6, this.x + this.face * 16, this.y - 9, [0xffc858, 0xffffff], 1.1, -0.04);
      } else if (this.state === 'tiro' && this.t >= 25) { this.h = 24; this.set('idle'); }
    }
  }
  draw(g: Ctx) {
    pinta(g, this, 'soldadito', this.state, this.state === 'tiro' ? Math.min(3, this.t >> 2) : (this.t >> 3) & 3);
    if (this.state === 'rodilla') glint(g, this.x + this.face * 16, this.y - 9, this.t);
  }
}

class Cuerdita extends Foe {
  tramo = 0;
  constructor(x: number, y: number) { super(x, y); this.setHp(6); this.hw = 9; this.h = 13; this.push = 0.3; }
  hits() { return this.state === 'corre' ? super.hits() : []; }
  ai(f: Field) {
    if (this.state === 'corre') {
      // Tres carreras de distinta longitud, con derrape entre una y otra.
      const largo = [29, 21, 34][this.tramo];
      this.vx = this.face * Math.min(3.65, 0.8 + (largo - this.t) * 0.58);
      const wall = this.fall(f), salida = borde(this, f);
      if (this.t >= largo || wall || salida) {
        if (!salida) this.face *= -1;
        this.vx = 0; f.dust(this.x, this.y, 4);
        if (++this.tramo === 3) { this.set('idle'); f.snd('blipLow'); }
        else this.set('corre');
      }
    } else {
      frena(this, f);
      if (this.state === 'idle') {
        if (this.t >= 54 && this.ground && this.sees(f, 185)) { this.look(f); this.set('llave'); }
      } else {
        if (this.t % 7 === 1) f.snd('tick');
        if (this.t >= 34) { this.set('corre'); this.tramo = 0; f.snd('motor'); }
      }
    }
  }
  draw(g: Ctx) { pinta(g, this, 'cuerdita', this.state, (this.t >> (this.state === 'idle' ? 3 : 1)) & 3); }
}

class Sombra extends Foe {
  constructor(x: number, y: number) { super(x, y); this.setHp(8); this.hw = 8; this.h = 19; this.coins = 6; this.push = 0; }
  hits() { return this.state === 'solida' ? super.hits() : []; }
  hurt() { return this.state === 'solida' ? super.hurt() : []; }
  damage(f: Field, n: number, x: number, y: number, dir: number) {
    return this.state === 'solida' && super.damage(f, n, x, y, dir);
  }
  ai(f: Field) {
    const dx = f.p.x - this.x, dy = f.p.y - this.y, d = Math.hypot(dx, dy) || 1;
    if (this.state === 'idle') {
      this.look(f);
      if (d > 240) return;
      // Al deshacerse sigue de largo y atraviesa la pared. Reaparece a distancia.
      if (this.t < 20) { this.x += this.vx; this.y += this.vy; }
      else if (d > 90 || f.grid!.box(this.body())) { this.x += dx / d * 1.6; this.y += dy / d * 1.6; }
      else if (d < 53) this.y -= 1.6;
      if (this.t >= 46 && d < 105 && !f.grid!.box(this.body())) { this.set('asoma'); f.snd('tell'); }
    } else if (this.state === 'asoma') {
      if (this.t < 14) { this.look(f); this.vx = dx / d * 2.35; this.vy = dy / d * 2.35; }
      if (this.t >= 34) { this.set('solida'); f.snd('dash'); f.ring(this.x, this.y - 10, 0xc4aaff, 16); }
    } else {
      this.x += this.vx; this.y += this.vy;
      if (this.t > 43) { this.vx *= 0.84; this.vy *= 0.84; }
      if (this.t >= 74 || f.grid!.box(this.body())) this.set('idle');
    }
    this.x = clamp(this.x, this.hw, f.W - this.hw); this.y = clamp(this.y, this.h, f.H);
  }
  draw(g: Ctx) {
    const a = this.state === 'idle' ? Math.max(0, 1 - this.t / 15) : this.state === 'asoma' ? 0.32 + this.t * 0.017 : 1;
    if (a <= 0) return;
    g.save(); g.globalAlpha = clamp(a, 0, 1);
    pinta(g, this, 'sombra', this.state, (this.age >> 2) & 3); g.restore();
  }
}

class Engranaje extends Foe {
  dx = -1; dy = 0; giro = 0; lado = 1;
  constructor(x: number, y: number) { super(x, y); this.setHp(6); this.hw = 8; this.h = 16; this.push = 0; this.set('cae'); }
  ai(f: Field) {
    const g = f.grid!;
    // La caja ocupa justo una baldosa. Sigue el contorno de a un píxel.
    const toca = (dx: number, dy: number) => {
      const x = this.x + dx - 8, y = this.y + dy - 16;
      for (const X of [x, x + 15]) for (const Y of [y, y + 15]) {
        if (g.hit(X, Y) || g.at(X >> 4, Y >> 4) === '=') return true;
      }
      return false;
    };
    if (this.state === 'cae') {
      if (toca(0, 1)) { this.set('pausa'); this.dx = -1; this.dy = 0; this.lado = 1; }
      else this.y++;
      return;
    }
    if (this.state === 'pausa') {
      if (this.t >= 24) { this.set('gira'); f.snd('tick'); }
      return;
    }
    for (let i = 0; i < (this.t % 4 ? 2 : 3); i++) {
      const x = this.dx, y = this.dy, nx = this.lado * y, ny = -this.lado * x;
      if (this.x + x < 8 || this.x + x > f.W - 8 || this.y + y < 16 || this.y + y > f.H) { this.dx = -x; this.dy = -y; this.lado *= -1; break; }
      if (toca(x, y)) { this.dx = -nx; this.dy = -ny; continue; }
      this.x += x; this.y += y; this.giro -= this.lado;
      if (!toca(nx, ny)) { this.dx = nx; this.dy = ny; }
    }
    if (this.t >= 57) this.set('pausa');
  }
  draw(g: Ctx) { pinta(g, this, 'engranaje', this.state, this.state === 'pausa' ? (this.t >> 2) & 3 : this.giro & 15, false); }
}

class Ojo extends Foe {
  ang = 0; astilla?: Proj;
  constructor(x: number, y: number) { super(x, y); this.setHp(6); this.hw = 9; this.h = 15; this.coins = 5; }
  ai(f: Field) {
    if (this.state === 'idle') {
      this.fly(f, this.home.x + 12 * Math.sin(this.age * 0.031), this.home.y - 16 + 7 * Math.sin(this.age * 0.06), 0.62, 0.09);
      this.y = clamp(this.y, this.h, f.H); borde(this, f);
      if (this.t >= 66 && this.sees(f, 224)) { this.set('rojo'); f.snd('tell'); }
    }
    if (this.state === 'idle' || (this.state === 'rojo' && this.t <= 20)) this.ang = Math.atan2(f.p.y - 8 - (this.y - 8), f.p.x - this.x);
    if (this.state === 'rojo' && this.t >= 40) {
      this.set('disparo'); f.snd('throw');
      this.astilla = f.add('shard', this.x, this.y - 8, Math.cos(this.ang) * 5.5, Math.sin(this.ang) * 5.5, { hw: 3, hh: 3, life: 70 });
      f.fx(9, this.x, this.y - 8, [0xff4870, 0x9f74ef, 0x241035], 2.4, 0);
    } else if (this.state === 'disparo' && this.t >= 18) this.set('idle');
    const q = this.astilla;
    if (q && q.life > 0 && f.projs.includes(q)) f.fx(3, q.x, q.y, [0x180c2c, 0x6329a8, 0xd585f6], 0.8, 0, 13);
    else this.astilla = undefined;
  }
  draw(g: Ctx, f: Field) {
    if (this.state === 'rojo') {
      const dx = Math.cos(this.ang), dy = Math.sin(this.ang);
      g.save(); g.fillStyle = this.t < 20 ? '#ff526b' : '#ff9d95'; g.globalAlpha = 0.38 + this.t * 0.009;
      for (let i = 10; i < 380; i += 3) {
        const x = Math.round(this.x + dx * i), y = Math.round(this.y - 8 + dy * i);
        if (f.grid!.hit(x, y)) break;
        g.fillRect(x, y, 2, 1);
      }
      g.restore();
    }
    pinta(g, this, 'ojo', this.state, (this.age >> 3) & 3, false, Math.round(this.ang * 8 / Math.PI) & 15);
  }
}

export const ARRIBA: Record<string, FoeKind> = {
  alfiler: Alfiler, boton: Boton, murcielago: Murcielago, pelusa: Pelusa, jabon: Jabon, patito: Patito,
  polillita: Polillita, soldadito: Soldadito, cuerdita: Cuerdita, sombra: Sombra, engranaje: Engranaje, ojo: Ojo,
};
