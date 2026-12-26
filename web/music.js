/* 포춘 왁뿌: 배경음악 틀기. 곡은 직접 지은 것이고 ../tools/compose.py가 bgm 폴더에 만들어 둔다.
   깨지는 소리가 날 때마다 음악이 잠깐 비켜 준다(duck). 못 불러오면 조용히 음악 없이 간다. */
{
  'use strict';
  const LOOP = { lobby: 16 * 4 * 60 / 144, read: 4 * 4 * 60 / 144 }, HEAD = .3; // 이어 도는 곡의 한 바퀴 길이(초)
  const ALL = ['play-first', 'lobby', 'read', 'play-fruit', 'play-animal', 'play-thing'];
  const LEVEL = { lobby: .42, read: .5, play: .56 };
  class Music {
    constructor() { this.on = true; this.buf = {}; this.raw = {}; this.want = null; this.now = null; }
    fetch(...L) { for (const n of L) if (!this.raw[n]) { this.raw[n] = fetch('bgm/' + n + '.mp3').then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); }); this.raw[n].catch(() => {}); } } // 첫 손가락이 닿기 전에 곧 쓸 곡만 미리 받아 둔다. 나머지는 소리를 켤 때 받는다
    attach(ac, end) { // 음악 → 깨지는 소리 자리 비우기(3kHz 둘레를 깎음) → 비켜 주기 → 크기
      this.ac = ac; const eq = ac.createBiquadFilter(); eq.type = 'peaking'; eq.frequency.value = 3200; eq.Q.value = .7; eq.gain.value = -5; this.bus = eq; this.side = ac.createGain(); this.side.gain.value = 1; this.vol = ac.createGain(); this.vol.gain.value = this.on ? 1 : 0; this.hot = ac.createBiquadFilter(); this.hot.type = 'highshelf'; this.hot.frequency.value = 2600; this.hot.gain.value = 0; this.low = ac.createBiquadFilter(); this.low.type = 'lowshelf'; this.low.frequency.value = 130; this.low.gain.value = 0; eq.connect(this.low); this.low.connect(this.hot); this.hot.connect(this.side); this.side.connect(this.vol); this.vol.connect(ac.destination);
      const soon = ALL.filter(n => this.raw[n]); this.fetch(...ALL); [...soon, ...ALL.filter(n => !soon.includes(n))].forEach(n => this.load(n));
    }
    load(n) { if (this.buf[n]) return; this.buf[n] = 'wait'; (this.raw[n] || Promise.reject()).then(b => new Promise((ok, no) => { const p = this.ac.decodeAudioData(b, ok, no); if (p && p.then) p.then(ok, no); })).then(b => { this.buf[n] = b; if (this.want && this.want.n === n && !this.now) this.play(n, this.want.late); }).catch(() => { this.buf[n] = null; }); }
    play(n, late) { // late: 지난 시간을 돌려주는 함수(10초 판은 중간에 들어와도 남은 시간에 맞춘다)
      const same = this.now && this.now.n === n && LOOP[n]; this.want = { n, late }; if (same) return; this.stop(.12); this.want = { n, late }; if (!this.ac || !this.buf[n] || this.buf[n] === 'wait') return;
      const s = this.ac.createBufferSource(), g = this.ac.createGain(), t = this.ac.currentTime, skip = late ? late() : 0; s.buffer = this.buf[n]; if (LOOP[n]) { s.loop = true; s.loopStart = HEAD; s.loopEnd = HEAD + LOOP[n]; }
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(LEVEL[n] || LEVEL.play, t + (late ? .01 : .25)); s.connect(g); g.connect(this.bus); s.start(0, skip); this.now = { n, s, g };
    }
    heat(k) { // 콤보가 쌓일수록 음악이 더 밝고 힘차게(0~1)
      if (!this.hot || Math.abs(k - (this.k || 0)) < .04) return; this.k = k; const t = this.ac.currentTime; try { this.hot.gain.setTargetAtTime(7 * k, t, .08); this.low.gain.setTargetAtTime(5 * k, t, .08); } catch (e) {} }
    stop(fade = .08) { const w = this.now; this.now = null; this.want = null; if (!w) return; const t = this.ac.currentTime; try { w.g.gain.cancelScheduledValues(t); w.g.gain.setTargetAtTime(0, t, fade / 3); w.s.stop(t + fade * 2); } catch (e) {} }
    duck(p) { if (!this.side || !this.now) return; const g = this.side.gain, t = this.ac.currentTime; try { g.cancelScheduledValues(t); g.setTargetAtTime(1 - .55 * p, t, .006); g.setTargetAtTime(1, t + .07, .09); } catch (e) {} }
    mute(on) { this.on = on; if (this.vol) this.vol.gain.setTargetAtTime(on ? 1 : 0, this.ac.currentTime, .03); }
  }
  window.WakMusic = { Music };
}
