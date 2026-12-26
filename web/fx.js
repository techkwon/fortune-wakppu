/* 포춘 왁뿌: 튀는 것들(하트, 동전, 물방울, 종이꽃, 충격 고리). 자리만 계산하고 그리기는 view.js가 한다. */
(function (root, make) { if (typeof module === 'object' && module.exports) module.exports = make(); else root.WakFx = make(); })(this, function () {
  'use strict';
  const { random, sin, cos, PI, min, max, hypot } = Math, CODE = { dot: 0, star: 1, paper: 2, drop: 3, heart: 4, ring: 5, petal: 6, coin: 7, bolt: 7, streak: 8, puff: 9, bubble: 10, burst: 11 }, MAX = 260;
  const rgb = h => [1, 3, 5].map(i => parseInt(h.substr(i, 2), 16) / 255), near = (a, b) => a + random() * (b - a);
  class Fx {
    constructor() { this.list = []; this.data = new Float32Array(MAX * 12); this.n = 0; this.calm = false; }
    clear() { this.list.length = 0; this.n = 0; }
    add(o) { if (this.list.length >= MAX) this.list.shift(); this.list.push({ t: 0, a: near(0, 6.3), w: 0, g: 9, drag: .6, fade: .3, grow: 0, ...o }); }
    hit(p, n, look, k) { // 누른 자리에서 튄다
      if (this.calm) k *= .4; const c = look.c, m = Math.round((3 + 7 * k)); for (let i = 0; i < m; i++) { const s = near(.6, 2.6) * (.6 + .6 * k), q = [near(-1, 1), near(-.4, 1.2), near(-1, 1)]; this.add({ p: [p[0] + n[0] * .06, p[1] + n[1] * .06, p[2] + n[2] * .06], v: [n[0] * s + q[0] * 1.5, n[1] * s + q[1] * 1.5 + .8, n[2] * s + q[2] * 1.1], s: near(.05, .13) * look.size, c: rgb(c[random() * c.length | 0]), k: CODE[look.shape], life: near(.4, .85), w: near(-9, 9), g: 9 * (look.g === undefined ? 1 : look.g) }); }
      if (k > .55 && !this.calm) this.ring([p[0] + n[0] * .1, p[1] + n[1] * .1, p[2] + n[2] * .1], .22 + .4 * k, '#ffffff', .26);
    }
    ring(p, s, c, life = .4) { this.add({ p, v: [0, 0, 0], s: s * .35, to: s * 2.6, c: rgb(c), k: CODE.ring, life, g: 0, drag: 0, fade: life }); }
    pop(p, n, colors) { // 눌린 자국이 차오를 때: 동그란 물결 하나와 하트 몇 개
      this.add({ p: [p[0] + n[0] * .06, p[1] + n[1] * .06, p[2] + n[2] * .06], v: [0, 0, 0], s: .08, to: .42, c: rgb(colors[1]), k: CODE.ring, life: .34, g: 0, drag: 0, fade: .3 }); if (this.calm) return;
      for (let i = 0; i < 4; i++) this.add({ p: [p[0] + n[0] * .1, p[1] + n[1] * .1, p[2] + n[2] * .1], v: [n[0] * .9 + near(-.7, .7), n[1] * .9 + near(.5, 1.3), n[2] * .6 + .3], s: near(.07, .13), c: rgb(colors[i % 3]), k: i % 2 ? CODE.heart : CODE.bubble, life: near(.5, .9), a: near(-.4, .4), w: near(-1, 1), g: -.5, drag: 1.4, fade: .3 });
    }
    star(p, k = 1) { // 제대로 맞았을 때 번쩍 터지는 별과 뻗어 나가는 줄
      this.add({ p, v: [0, 0, 0], s: .34 * k, to: .95 * k, c: [1, 1, 1], k: CODE.burst, life: .2, g: 0, drag: 0, fade: .1 }); this.add({ p, v: [0, 0, 0], s: .2 * k, to: .66 * k, c: rgb('#ffe14d'), k: CODE.burst, life: .24, g: 0, drag: 0, fade: .1, a: 1 }); if (this.calm) return; const m = Math.round(7 + 4 * k); for (let i = 0; i < m; i++) { const a = i / m * 6.28 + near(-.2, .2), s = near(3, 5.4) * (.7 + .3 * k); this.add({ p: [p[0] + cos(a) * .15, p[1] + sin(a) * .15, p[2]], v: [cos(a) * s, sin(a) * s, .4], s: near(.18, .3) * (.7 + .3 * k), c: i % 2 ? [1, 1, 1] : rgb('#ffe14d'), k: CODE.streak, life: near(.2, .34), a: a, w: 0, g: 0, drag: 2.5, fade: .14 }); }
    }
    boom(p, look, k) { // 크게 떨어져 나갈 때
      const m = Math.round((this.calm ? 6 : 18) * k); for (let i = 0; i < m; i++) { const a = near(0, 6.3), s = near(1.6, 4.2) * k; this.add({ p: p.slice(), v: [cos(a) * s, sin(a) * s * .8 + 1.4, near(-.5, 1.6)], s: near(.07, .2) * look.size, c: rgb(look.c[random() * look.c.length | 0]), k: CODE[look.shape], life: near(.5, 1.1), w: near(-12, 12), g: 8 * (look.g === undefined ? 1 : look.g) }); } if (!this.calm) this.ring(p, .9 * k, look.c[0], .36);
    }
    party(colors, y = 1.2, m = 110) { // 새 볼이 나왔을 때 종이꽃
      if (this.calm) m = 24; for (let i = 0; i < m; i++) { const s = i % 2 ? 1 : -1, a = near(.9, 1.45); this.add({ p: [s * near(1.3, 1.6), near(-.6, 0), near(-.2, .9)], v: [-s * cos(a) * near(2.4, 5.4), sin(a) * near(3.6, 6.8), near(-.6, .8)], s: near(.09, .18), c: rgb(colors[i % colors.length]), k: i % 7 ? CODE.paper : CODE.star, life: near(1.5, 2.8), w: near(-8, 8), g: 3.6, drag: 1.5, fade: .5 }); }
    }
    up(p, colors, m = 14) { if (this.calm) m = 4; for (let i = 0; i < m; i++) this.add({ p: [p[0] + near(-.9, .9), p[1] + near(-.7, .5), p[2] + near(.2, .9)], v: [near(-.2, .2), near(.4, 1.3), 0], s: near(.06, .15), c: rgb(colors[i % colors.length]), k: CODE.star, life: near(.6, 1.3), w: near(-3, 3), g: -.4, fade: .5 }); }
    step(dt, floor) {
      const d = this.data; let n = 0; this.list = this.list.filter(o => (o.t += dt) < o.life);
      for (const o of this.list) { const q = Math.exp(-o.drag * dt); o.v[1] -= o.g * dt; for (let j = 0; j < 3; j++) { o.v[j] *= q; o.p[j] += o.v[j] * dt; } if (o.p[1] < floor + .02 && o.g > 0) { o.p[1] = floor + .02; o.v[1] *= -.3; o.v[0] *= .6; o.v[2] *= .6; } o.a += o.w * dt;
        const u = o.t / o.life, s = o.to ? o.s + (o.to - o.s) * (1 - (1 - u) ** 3) : o.s * min(1, o.t * 18), a = min(1, (o.life - o.t) / o.fade), i = n++ * 12; d[i] = o.p[0]; d[i + 1] = o.p[1]; d[i + 2] = o.p[2]; d[i + 3] = s; d[i + 4] = o.c[0]; d[i + 5] = o.c[1]; d[i + 6] = o.c[2]; d[i + 7] = max(0, a); d[i + 8] = o.k; d[i + 9] = o.a; d[i + 10] = 0; d[i + 11] = 0; }
      this.n = n;
    }
  }
  return { Fx, CODE };
});
