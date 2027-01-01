// 画面4：結果。順位・優勝・各チームの盤・X に投稿。

import { h, heading } from './dom.js';
import { boardGrid, logList, kpis, scoreOpts } from './play.js';
import { placeOf } from '../state.js';

export function renderResult(ctx, state, me) {
  const hours = state.endsAt && state.startedAt ? Math.round((state.endsAt - state.startedAt) / 3600000) : '';
  const text = [
    `駅ビンゴバトル ${hours}時間`,
    ...state.ranking.map((t) => `${placeOf(state.ranking, t)} ${t.name} ${t.score.total}点`),
    '#駅ビンゴバトル #TokyoOnFoot',
  ].join('\n');
  const tweet = `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}`;

  return [
    state.ranking.map((t) => {
      const win = state.winners.includes(t.name);
      return h('section', { class: `card rank-card ${win ? 'win' : ''}` },
        h('div', { class: 'place' }, placeOf(state.ranking, t)),
        h('div', { class: 'rank-main' },
          h('div', { class: 'rank-text' },
            h('div', { class: 'tname' }, h('span', { class: 'badge lg' }, t.name), h('span', { class: 'pt xl' }, t.score.total, h('small', {}, '点'))),
            h('div', { class: 'names' }, t.members.map((m) => m.name).join('・'))),
          boardGrid(state, t, { mini: true })),
        kpis(t.score, scoreOpts(state)));
    }),
    h('a', { class: 'big out', href: tweet, target: '_blank', rel: 'noopener' }, 'Xに投稿'),
    h('button', { type: 'button', class: 'big paper', onClick: () => ctx.go(null) }, 'もう一戦'),
    h('section', { class: 'card' },
      h('div', { class: 'head' }, heading('記録')),
      logList(state, me, null)),
  ];
}
