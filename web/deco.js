/* 포춘 왁뿌: 볼 뒤의 배경 무늬. 판마다 바뀐다. 색은 배경색과 큰 글자색 사이에서 고른다. */
{
  'use strict';
  const { sin, cos, PI } = Math, W = 400, H = 800, cx = 200, cy = 440;
  const mix = (a, b, t) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.substr(i, 2), 16) * (1 - t) + parseInt(b.substr(i, 2), 16) * t).toString(16).padStart(2, '0')).join('');
  const P = (d, c) => `<path fill="${c}" d="${d}"/>`, dot = (x, y, r, c) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
  const KIND = {
    none: () => '',
    rays: c => { let d = ''; for (let i = 0; i < 12; i++) { const a = i / 12 * PI * 2, b = a + PI / 12, R = 760; d += `M${cx} ${cy}L${(cx + cos(a) * R).toFixed(1)} ${(cy + sin(a) * R).toFixed(1)}L${(cx + cos(b) * R).toFixed(1)} ${(cy + sin(b) * R).toFixed(1)}Z`; } return P(d, c); },
    dots: c => { let o = ''; for (let y = 0; y < 15; y++) for (let x = 0; x < 8; x++) o += dot(x * 57 + (y % 2 ? 28 : 0), y * 57, 13, c); return o; },
    bubbles: c => [[60, 120, 34], [330, 90, 52], [360, 260, 20], [30, 300, 22], [80, 560, 50], [350, 600, 38], [300, 720, 60], [120, 740, 24], [210, 60, 16], [20, 690, 30]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${c}" stroke-width="7"/>`).join(''),
    stripe: c => { let d = ''; for (let i = -10; i < 12; i++) d += `M${i * 80} 0h40l400 800h-40Z`; return P(d, c); },
    check: c => { let d = ''; for (let y = 0; y < 12; y++) for (let x = 0; x < 6; x++) if ((x + y) % 2) d += `M${x * 67} ${y * 67}h67v67h-67Z`; return P(d, c); },
    wave: c => { let o = ''; for (let k = 0; k < 7; k++) { const y = 80 + k * 112; let d = `M-20 ${y}`; for (let i = 0; i < 6; i++) d += `q20 -34 40 0t40 0`; o += `<path fill="none" stroke="${c}" stroke-width="22" stroke-linecap="round" d="${d}"/>`; } return o; },
    cloud: c => [[70, 150, 1], [330, 235, .8], [20, 470, .7], [370, 520, 1.1], [120, 700, .9]].map(([x, y, s]) => `<g transform="translate(${x} ${y}) scale(${s})">${dot(-44, 8, 26, c)}${dot(-10, -10, 36, c)}${dot(32, 2, 30, c)}<rect x="-68" y="6" width="130" height="28" rx="14" fill="${c}"/></g>`).join(''),
    coins: c => [[50, 110], [340, 60], [370, 330], [25, 400], [60, 690], [345, 640], [200, 20], [215, 760]].map(([x, y], i) => `<g transform="translate(${x} ${y}) rotate(${i * 23})"><circle r="38" fill="${c}"/><rect x="-11" y="-11" width="22" height="22" fill="var(--bg)"/></g>`).join(''),
    confetti: c => { let o = ''; for (let i = 0; i < 46; i++) { const x = (i * 97) % 400, y = (i * 173) % 800; o += `<rect x="-13" y="-5" width="26" height="10" rx="3" fill="${c}" transform="translate(${x} ${y}) rotate(${(i * 47) % 180})"/>`; } return o; }
  };
  window.WakDeco = { mix, svg: s => `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${KIND[s.deco || 'none'](mix(s.bg, s.ink, .34))}</svg>` };
}
