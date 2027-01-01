/* 공유·다시 보기에서도 같은 점수. 직접 입력한 글과 점괘는 여기로 넘기지 않는다. */
(function (root, make) {
  if (typeof module === 'object' && module.exports) module.exports = make(require('./reading.js'));
  else root.WakScore = make(root.WakReading);
})(this, function (reading) {
  'use strict';
  const score = (percent, combo) => Math.max(0, Math.min(100, Math.floor(percent))) * 10 + Math.max(0, Math.floor(combo)) * 5;
  function summary(shape, got, best, daily) {
    const peel = reading.pct(shape), combo = daily && got.combo !== undefined ? got.combo : best;
    const wins = daily ? [got.fresh && shape.ball, got.gift].filter(Boolean) : got.wins || [];
    return { peel, combo, score: score(peel, combo), wins };
  }
  function caption(d, labels) {
    const fields = [d.ball, labels.points + ' ' + d.score, labels.best + ' ' + d.combo, labels.peel + ' ' + d.peel + '%'];
    if (d.rewards.length) fields.push(labels.rewards + ' ' + d.rewards.join(' · '));
    return fields.join('  ·  ');
  }
  return { score, summary, caption };
});
