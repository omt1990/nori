// 画面2：参加（名前・チーム）と、開始前の待合（呼ぶ → チーム → 開始）。

import { appendEvent, startRoom } from '../firebase.js';
import { lineNames } from '../board.js';
import { h, toast, heading, configTags, sheet } from './dom.js';

const draft = { name: '', team: null, busy: false };

function teamCards(state, selected, onPick) {
  return h('div', { class: 'teams' },
    Object.values(state.teams).map((t) => h(onPick ? 'button' : 'div', {
      type: onPick ? 'button' : null, class: `team-card ${selected === t.name ? 'sel' : ''}`,
      'aria-pressed': onPick ? String(selected === t.name) : null, 'aria-label': onPick ? t.name : null,
      onClick: onPick ? () => onPick(t.name) : null,
    },
    h('div', { class: 't' }, h('span', { class: 'badge' }, t.name), h('span', { class: 'num' }, `${t.members.length}人`)),
    h('div', { class: 'names' }, t.members.map((m) => m.name).join('・')))));
}

/** 部屋の設定と路線（表示だけ）。 */
export function roomTags(ctx) {
  const names = lineNames(ctx.data, ctx.room.config.lines);
  return h('ul', { class: 'tags' },
    configTags(ctx.room.config).map((t) => h('li', {}, t)),
    names.map((n) => h('li', {}, n)));
}

function shareCard(ctx, state) {
  const url = `${location.origin}${location.pathname}?room=${ctx.code}`;
  const copy = async () => {
    try { await navigator.clipboard.writeText(url); toast('コピーした'); } catch { toast('コピーできない', 'err'); }
  };
  const share = async () => {
    try { await navigator.share({ title: '駅ビンゴバトル', url }); } catch { /* 閉じただけ */ }
  };
  const canShare = typeof navigator.share === 'function';
  const main = state.canStart ? 'big paper' : 'big';
  return h('section', { class: 'card' },
    h('div', { class: 'head' }, heading('呼ぶ', '1')),
    canShare
      ? [h('button', { type: 'button', class: main, onClick: share }, 'リンクを送る'),
        h('button', { type: 'button', class: 'pill wide', onClick: copy }, 'リンクをコピー')]
      : h('button', { type: 'button', class: main, onClick: copy }, 'リンクをコピー'));
}

const canJoin = () => draft.name.trim().length > 0 && Boolean(draft.team) && !draft.busy;

export function renderJoin(ctx, state) {
  const join = async () => {
    if (!canJoin()) return;
    draft.busy = true; ctx.render();
    try {
      await appendEvent(ctx.code, ctx.uid, { type: 'join', name: draft.name.trim().slice(0, 20), team: draft.team });
      ctx.rejoin = false;
    } catch { toast('参加できなかった', 'err'); } finally { draft.busy = false; ctx.render(); }
  };
  return [
    h('section', { class: 'card ticket' },
      h('div', { class: 'stub' },
        h('div', { class: 'pict sm', 'aria-hidden': 'true' },
          h('b', {}, '7'), h('span', {}, '→'),
          h('div', {}, Array.from({ length: 9 }, (_, i) => h('i', { class: i % 3 === 1 ? 'on' : '' })))),
        roomTags(ctx)),
      h('div', { class: 'field' },
        h('label', { class: 'label', for: 'name' }, '名前'),
        h('input', {
          class: 'input', id: 'name', type: 'text', maxLength: 20, autocomplete: 'nickname', value: draft.name, 'data-keep': 'name',
          // 1文字ごとに画面を描き直すと日本語の変換が切れるので、ボタンの有効・無効だけ切り替える
          onInput: (e) => {
            draft.name = e.target.value;
            const b = document.querySelector('[data-join]');
            if (b) b.disabled = !canJoin();
          },
          onKeydown: (e) => { if (e.key === 'Enter' && !e.isComposing) join(); },
        })),
      h('div', { class: 'field' },
        h('div', { class: 'label' }, 'チーム'),
        teamCards(state, draft.team, (name) => { draft.team = name; ctx.render(); })),
      h('button', { type: 'button', class: 'big', 'data-join': '1', disabled: !canJoin(), onClick: join }, '参加')),
  ];
}

/** 開始できない間のボタンの文字。2チームなら、待っている相手の名前で言う。 */
function waiting(state, me) {
  const others = Object.values(state.teams).filter((t) => t.name !== me.team);
  return others.length === 1 ? `${others[0].name}を待つ` : '相手チームを待つ';
}

export function renderLobby(ctx, state, me) {
  // 開始はシートで確かめる（時計はやり直せない）。チームの人数をここで見せる
  const start = () => sheet(configTags(ctx.room.config)[0], (close) => [
    teamCards(state, null, null),
    h('button', {
      type: 'button', class: 'big',
      onClick: async () => { close(); try { await startRoom(ctx.code, ctx.uid, me.team); } catch { toast('開始できなかった', 'err'); } },
    }, '開始'),
  ]);
  return [
    roomTags(ctx),
    shareCard(ctx, state),
    h('section', { class: 'card' },
      h('div', { class: 'head' }, heading('チーム', '2'), h('span', { class: 'count' }, `${Object.keys(state.members).length}人`)),
      teamCards(state, me.team, null),
      h('button', { type: 'button', class: 'pill wide', onClick: () => { draft.name = me.name; draft.team = null; ctx.rejoin = true; ctx.render(); } }, 'チームを変える')),
    h('button', { type: 'button', class: 'big', disabled: !state.canStart, onClick: start },
      h('b', {}, '3'), state.canStart ? '開始' : waiting(state, me)),
  ];
}
