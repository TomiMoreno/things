// Bichos de cocina, jardín, sótano y alacena.
import { T } from '../../grid';
import { clamp, type Ctx } from '../../px';
import { box, glint, stars, type Hit } from '../../world';
import { Foe, type Field } from '../field';
import type { FoeKind } from '../foes';
import * as art from './abajoArte';

abstract class Bicho extends Foe {
  aviso(f: Field, s = 'aviso') { this.vx = this.vy = 0; this.set(s); f.snd('tell'); }
  cerca(f: Field, r: number) { return this.ground && Math.abs(f.p.y - this.y) < 16 && this.sees(f, r); }
  borde(f: Field, d: number) { return this.x + d < this.hw || this.x + d > f.W - this.hw; }
  // Grid prolonga las salidas. Ningún patrullero debe escaparse al cuarto vecino.
  patrulla(f: Field, v: number) {
    this.walk(f, v);
    if (this.borde(f, this.face * 3)) { this.face *= -1; this.vx = 0; }
  }
  carrera(f: Field, v: number) {
    this.vx = this.face * v;
    const fin = this.borde(f, this.vx) || !f.ground(this.x + this.vx + this.face * this.hw, this.y);
    if (fin) this.vx = 0;
    const pared = this.fall(f);
    if (!fin && !pared && this.t % 5 === 0) f.dust(this.x - this.face * this.hw, this.y, 2);
    return pared || (fin ? this.face : 0);
  }
  quieto(f: Field) { this.vx = 0; this.fall(f); }
  hits(): Hit[] { return this.state === 'aturdido' ? [] : super.hits(); }
}

class Cucarachita extends Bicho {
  hw = 9; h = 10; push = 0.5;
  ai(f: Field) {
    switch (this.state) {
      case 'idle':
        this.patrulla(f, 0.62);
        if (this.t > 25 && this.cerca(f, 145)) { this.look(f); this.aviso(f); }
        break;
      case 'aviso':
        this.quieto(f);
        if (this.t >= 21) { this.set('ataque'); f.snd('dash'); }
        break;
      case 'ataque':
        if (this.carrera(f, 3.35)) {
          this.vx = 0; this.set('aturdido'); f.snd('land'); f.quake(2); f.dust(this.x, this.y);
        } else if (this.t >= 60) this.set('reposo');
        break;
      default:
        this.quieto(f);
        if (this.t >= (this.state === 'reposo' ? 23 : 55)) { this.face *= -1; this.set('idle'); }
    }
  }
  draw(g: Ctx) {
    art.pinta(g, this, art.cuca, this.state === 'idle' ? 5 : 2);
    if (this.state === 'aturdido') stars(g, this.x, this.y - 14, this.t, 7);
  }
}

class Gorgojo extends Bicho {
  hw = 7; h = 14; rebotes = 0;
  ai(f: Field) {
    switch (this.state) {
      case 'idle':
        this.patrulla(f, 0.32);
        if (this.t >= 30 && this.cerca(f, 140)) { this.look(f); this.aviso(f); }
        break;
      case 'aviso':
        this.quieto(f);
        if (this.t >= 24) { this.rebotes = 0; this.set('ataque'); f.snd('dash'); }
        break;
      case 'ataque':
        if (this.carrera(f, 2.85)) { this.face *= -1; this.rebotes++; f.snd('land'); f.dust(this.x, this.y); }
        if (this.rebotes >= 3 || this.t >= 91) { this.vx = 0; this.set('aturdido'); }
        break;
      default:
        this.quieto(f); if (this.t >= 56) this.set('idle');
    }
  }
  damage(f: Field, n: number, x: number, y: number, dir: number) {
    return this.state !== 'ataque' && super.damage(f, n, x, y, dir);
  }
  draw(g: Ctx) {
    art.pinta(g, this, art.gorgojo, this.state === 'ataque' ? 1 : 5);
    if (this.state === 'aturdido') stars(g, this.x, this.y - 20, this.t, 7);
  }
}

// Una cornada del caracol o una estocada del guardia se desvían en la punta.
abstract class Blindado extends Bicho {
  push = 0.25;
  abstract alcance: number;
  abstract alto: number;
  get cubierto() { return this.state === 'idle' || this.state === 'aviso'; }
  hits() {
    const r = super.hits();
    if (this.state === 'ataque') {
      const a = (this.alcance - this.hw) / 2;
      r.push({ ...box(this.x + this.face * (this.hw + a), this.y - this.alto, a, 2.5), par: true });
    }
    return r;
  }
  onParry(f: Field) {
    this.set('aturdido'); this.vx = 0;
    super.onParry(f);
  }
  damage(f: Field, n: number, x: number, y: number, dir: number) {
    if (dir === -this.face && this.cubierto) return false;
    return super.damage(f, n, x, y, dir);
  }
}

class Caracol extends Blindado {
  hw = 9; h = 15; alcance = 18; alto = 8;
  get cubierto() { return this.state !== 'aturdido'; }
  constructor(x: number, y: number) { super(x, y); this.setHp(4); }
  ai(f: Field) {
    switch (this.state) {
      case 'idle':
        this.patrulla(f, 0.24);
        if (this.t >= 42 && (f.p.x - this.x) * this.face > 0 && this.cerca(f, 37)) this.aviso(f);
        break;
      case 'aviso':
        this.quieto(f); if (this.t >= 23) { this.set('ataque'); f.snd('slash'); }
        break;
      case 'ataque':
        if (this.carrera(f, 1.15) || this.t >= 11) { this.vx = 0; this.set('idle'); }
        break;
      default:
        this.quieto(f); if (this.t >= 66) this.set('idle');
    }
  }
  draw(g: Ctx) {
    art.pinta(g, this, art.caracol, this.state === 'idle' ? 10 : 4);
    if (this.state === 'aviso') glint(g, this.x + this.face * 10, this.y - 8, this.t);
    if (this.state === 'aturdido') stars(g, this.x, this.y - 19, this.t, 7);
  }
}

class Ratero extends Blindado {
  hw = 8; h = 22; alcance = 30; alto = 11; coins = 9;
  constructor(x: number, y: number) { super(x, y); this.setHp(7); }
  ai(f: Field) {
    switch (this.state) {
      case 'idle':
        if (this.cerca(f, 128)) {
          this.look(f);
          if (Math.abs(f.p.x - this.x) < 56) { this.quieto(f); if (this.t >= 18) this.aviso(f); }
          else this.carrera(f, 0.68);
        } else this.patrulla(f, 0.42);
        break;
      case 'aviso':
        this.quieto(f);
        if (this.t >= 28) { this.set('ataque'); f.snd('slash'); f.dust(this.x, this.y); }
        break;
      case 'ataque':
        this.carrera(f, this.t <= 8 ? 3.3 : 0.36);
        if (this.t >= 14) { this.vx = 0; this.set('reposo'); }
        break;
      default:
        this.quieto(f); if (this.t >= (this.state === 'aturdido' ? 78 : 33)) this.set('idle');
    }
  }
  draw(g: Ctx) {
    art.pinta(g, this, art.ratero, this.state === 'idle' ? 7 : 4);
    if (this.state === 'aviso') glint(g, this.x + this.face * 17, this.y - 11, this.t);
    if (this.state === 'aturdido') stars(g, this.x, this.y - 24, this.t, 9);
  }
}

class Saltarin extends Bicho {
  hw = 6; h = 16; salto = -5; fuego = false; destino = 0;
  hits() {
    const h = this.state === 'aviso' ? this.h - 5 : this.h;
    return [box(this.x, this.y - h / 2, this.hw, h / 2)];
  }
  ai(f: Field) {
    switch (this.state) {
      case 'idle':
        this.vx *= 0.65; if (this.borde(f, this.vx)) this.vx = 0; this.fall(f);
        if (this.ground && this.t >= (this.fuego ? 13 : 31) && this.sees(f, 152)) {
          this.look(f); this.destino = f.p.x; this.aviso(f);
        }
        break;
      case 'aviso':
        this.quieto(f);
        if (this.t >= 22) {
          this.set('salto'); this.vy = this.salto;
          this.vx = clamp((this.destino - this.x) / (-8 * this.vy - 1), -2.35, 2.35);
          f.dust(this.x, this.y, 4); f.snd('jump');
        }
        break;
      case 'salto':
        if (this.borde(f, this.vx)) this.vx *= -1;
        if (this.fall(f)) this.vx *= -0.45;
        if (this.ground) {
          this.vx = 0; f.snd('land');
          if (this.fuego) {
            f.add('ember', this.x, this.y - 5, 0, 0, { life: 82, hw: 3, hh: 4 });
            f.fx(8, this.x, this.y - 4, [0xff6040, 0xffd060], 1.6, -0.04);
            this.aviso(f, 'sopla');
          } else { this.set('idle'); f.dust(this.x, this.y); }
        }
        break;
      case 'sopla':
        this.quieto(f);
        if (this.t >= 22) {
          for (const d of [-1, 1]) f.add('ember', this.x + d * 3, this.y - 10, d * 1.25, -3.4, { g: 0.13, hw: 3, hh: 3, life: 75 });
          f.snd('flame'); this.set('idle');
        }
    }
  }
  draw(g: Ctx) {
    const pose = this.state === 'idle' && this.t < 8 ? 'caida' : this.state === 'salto' && this.vy > 0 ? 'baja' : this.state;
    art.pinta(g, this, this.fuego ? art.tizon : art.corcho, 4, pose);
  }
}

class Tizon extends Saltarin {
  fuego = true; salto = -4.25; h = 12;
  ai(f: Field) {
    super.ai(f);
    if (this.age % 5 === 0) f.fx(1, this.x, this.y - 12, [0xff7430, 0xffdc68], 0.7, -0.065, 16);
  }
}

class Mosca extends Bicho {
  hw = 6; h = 11; avispa = false; dx = 0; dy = 0; push = 0.45;
  constructor(x: number, y: number) { super(x, y); this.setHp(2); }
  ai(f: Field) {
    const p = f.p, a = this.age + this.home.x, v = this.avispa ? 4.15 : 2.85;
    switch (this.state) {
      case 'idle': {
        const ve = this.sees(f, this.avispa ? 165 : 190);
        this.look(f);
        const suelo = f.ground(this.home.x, this.home.y);
        let x = this.home.x + Math.sin(a * 0.045) * 8, y = this.home.y - (suelo ? 54 : 7) + Math.cos(a * 0.08) * 5;
        if (!this.avispa && ve) {
          const amaga = this.t % 64 < 19;
          x = p.x - this.face * (amaga ? 22 : 61) + Math.sin(a * 0.13) * 17;
          y = p.y - (amaga ? 32 : 57) + Math.sin(a * 0.19) * 13;
        }
        this.fly(f, clamp(x, 10, f.W - 10), clamp(y, 12, f.H - 12), this.avispa ? 1.24 : 1.6, this.avispa ? 0.1 : 0.16);
        if (ve && this.t >= (this.avispa ? 62 : 105)) {
          const dx = p.x - this.x, dy = p.y - 8 - (this.y - this.h / 2), d = Math.hypot(dx, dy) || 1;
          this.face = Math.sign(dx) || this.face; this.dx = dx / d; this.dy = dy / d; this.aviso(f);
        }
        break;
      }
      case 'aviso':
        if (this.t >= (this.avispa ? 27 : 20)) { this.set('ataque'); f.snd('dash'); }
        break;
      case 'ataque': {
        const m = f.slide(this, this.dx * v, this.dy * v);
        if (m.wall || m.ground || m.roof || this.borde(f, this.dx * v) || this.y < this.h || this.y >= f.H - 2) {
          this.set(this.avispa ? 'aturdido' : 'reposo');
          if (this.avispa) { f.snd('clink'); f.spark(this.x + this.dx * 7, this.y - 6 + this.dy * 7, Math.atan2(this.dy, this.dx)); }
        } else if (this.t >= (this.avispa ? 48 : 37)) this.set('reposo');
        break;
      }
      case 'aturdido':
        if (this.t >= 53) this.set('reposo');
        break;
      case 'reposo':
        this.fly(f, this.x - this.dx * 32, this.y - 18 - this.dy * 28, 1.5, 0.2);
        if (this.t >= 16) this.set('idle');
    }
    this.x = clamp(this.x, this.hw, f.W - this.hw); this.y = clamp(this.y, this.h, f.H);
  }
  draw(g: Ctx) {
    const apunta = this.state !== 'idle' && this.state !== 'reposo';
    const ang = apunta ? Math.atan2(this.dy, Math.abs(this.dx)) * this.face : 0;
    art.pinta(g, this, this.avispa ? art.avispa : art.mosca, 2, this.state, ang);
    if (this.state === 'aviso' && this.avispa) glint(g, this.x + this.dx * 15, this.y - 6 + this.dy * 15, this.t);
  }
}

class Avispa extends Mosca {
  hw = 8; h = 12; avispa = true;
  constructor(x: number, y: number) { super(x, y); this.setHp(3); }
}

class Aranita extends Bicho {
  hw = 7; h = 14; techo = -1; alto = 0; push = 0;
  ai(f: Field) {
    if (this.techo < 0) {
      const g = f.grid!;
      this.techo = Math.floor((this.y - 1) / T) * T;
      while (this.techo > 0 && !g.hit(this.x, this.techo - 1)) this.techo -= T;
      // Si ya cuelga en el aire, respetar el largo de hilo elegido para el cuarto.
      this.alto = f.ground(this.x, this.y) ? Math.min(this.y - 2, this.techo + 27) : this.y;
      this.y = this.alto;
    }
    switch (this.state) {
      case 'idle':
        this.look(f);
        this.y = Math.max(this.techo + this.h, this.alto + Math.sin(this.age * 0.075) * 2);
        if (this.t >= 22 && Math.abs(f.p.x - this.x) < 24 && f.p.y > this.y && this.sees(f, 206)) this.aviso(f);
        break;
      case 'aviso':
        this.y = Math.max(this.techo + this.h, this.y - 0.35);
        if (this.t >= 21) { this.set('ataque'); f.snd('dash'); }
        break;
      case 'ataque':
        if (f.slide(this, 0, 4.5).ground || this.y >= Math.min(this.alto + 204, f.H - 6)) {
          this.set('reposo'); f.snd('land'); f.dust(this.x, this.y, 3);
        }
        break;
      case 'reposo':
        if (this.t >= 36) this.set('sube');
        break;
      case 'sube':
        this.y -= 1.45 + Math.cos(this.t * 0.36) * 0.5;
        if (this.y <= this.alto) this.set('idle');
    }
  }
  draw(g: Ctx) {
    if (this.techo >= 0) {
      const x = Math.round(this.x), y = Math.round(this.y);
      g.fillStyle = this.state === 'aviso' ? '#fff2b4' : '#a597b9';
      g.fillRect(x, this.techo, 1, y - 10 - this.techo);
      for (let i = this.techo + 6; i < y - 15; i += 21) g.fillRect(x - 1, i, 2, 2);
    }
    art.pinta(g, this, art.aranita, this.state === 'idle' ? 8 : 3);
  }
}

class Babosa extends Bicho {
  hw = 6; h = 12; push = 0; nx = 0; ny = 1; pegada = false;
  // La normal apunta hacia el azulejo. Se recorre el contorno a un píxel por paso de marcha.
  ai(f: Field) {
    const g = f.grid!;
    const toca = (dx: number, dy: number) => {
      const x = this.x + dx, y = this.y + dy;
      for (let u = x - 6; u <= x + 5; u += 11) for (let v = y - 12; v <= y - 1; v += 11) {
        const tx = Math.floor(u / T), ty = Math.floor(v / T);
        if (g.solid(tx, ty) || g.at(tx, ty) === '=') return true;
      }
      return false;
    };
    if (!this.pegada || !toca(this.nx, this.ny)) {
      this.pegada = false;
      for (const [nx, ny] of [[0, 1], [-1, 0], [1, 0], [0, -1]]) {
        for (let i = 1; i <= 5; i++) if (toca(nx * i, ny * i)) {
          this.x = Math.floor(this.x) + nx * (i - 1); this.y = Math.floor(this.y) + ny * (i - 1);
          this.nx = nx; this.ny = ny; this.pegada = true; this.vy = 0; break;
        }
        if (this.pegada) break;
      }
      if (!this.pegada) { this.fall(f); return; }
    }
    if (this.age % 2) return;
    const dx = this.ny * this.face, dy = -this.nx * this.face;
    if (this.borde(f, dx) || this.y + dy < this.h || this.y + dy > f.H) { this.face *= -1; return; }
    if (toca(dx, dy)) { this.nx = dx; this.ny = dy; return; } // esquina interior
    this.x += dx; this.y += dy;
    if (!toca(this.nx, this.ny)) { // esquina exterior: rodear el vértice
      this.x += this.nx; this.y += this.ny;
      this.nx = -dx; this.ny = -dy;
    }
  }
  draw(g: Ctx) { art.pinta(g, this, art.babosa, 6, this.state, Math.atan2(-this.nx, this.ny)); }
}

export const ABAJO: Record<string, FoeKind> = {
  cucarachita: Cucarachita, mosca: Mosca, saltarin: Saltarin, caracol: Caracol, avispa: Avispa,
  babosa: Babosa, aranita: Aranita, ratero: Ratero, gorgojo: Gorgojo, tizon: Tizon,
};
