// 画面1：作る。時間・お題・チーム数 → 部屋を作って参加リンクへ。路線はアプリが東京メトロから決める。

import { HOURS, settingsFor, durationMs, autoLines, makeBoard, shuffle } from '../board.js';
import { ACTIVE_MISSIONS } from '../data/missions.js';
import { createRoom } from '../firebase.js';
import { h, toast } from './dom.js';

export const TEAM_NAMES = ['東', '西', '南', '北'];
const draft = { hours: 2, missions: true, teams: 2, busy: false };

function seg(label, options, current, onPick) {
  return h('div', { class: 'field' },
    h('div', { class: 'label' }, label),
    h('div', { class: 'seg', role: 'group', 'aria-label': label },
      options.map(([value, text]) => h('button', {
        type: 'button', 'aria-pressed': String(current === value), onClick: () => onPick(value),
      }, text))));
}

/** 選んだ時間で決まるもの（数値とラベルだけ）。 */
function preview() {
  const s = settingsFor(draft.hours);
  const items = [
    ['駅の盤', `${s.size}×${s.size}`],
    ['路線', s.lineCount === Infinity ? '全部' : `${s.lineCount}本`],
  ];
  if (draft.missions) items.push(s.missionSize ? ['お題の盤', `${s.missionSize}×${s.missionSize}`] : ['お題', `${s.missionCount}`]);
  return h('dl', { class: 'facts' }, items.map(([k, v]) => h('div', {}, h('dt', {}, k), h('dd', {}, v))));
}

export function renderCreate(ctx) {
  const set = (key) => (value) => { draft[key] = value; ctx.render(); };
  return h('section', { class: 'card' },
    seg('時間', HOURS.map((hr) => [hr, `${hr}時間`]), draft.hours, set('hours')),
    preview(),
    seg('お題', [[true, 'あり'], [false, 'なし']], draft.missions, set('missions')),
    seg('チーム', [2, 3, 4].map((n) => [n, `${n}チーム`]), draft.teams, set('teams')),
    h('button', { type: 'button', class: 'big', disabled: draft.busy, onClick: () => create(ctx) }, '部屋を作る'));
}

async function create(ctx) {
  const s = settingsFor(draft.hours);
  const lineIds = autoLines(ctx.data, draft.hours);
  draft.busy = true;
  ctx.render();
  try {
    const config = {
      duration: durationMs(draft.hours),
      size: s.size,
      board: makeBoard(ctx.data, lineIds, s.size),
      lines: lineIds,
      teams: TEAM_NAMES.slice(0, draft.teams),
      missionSize: draft.missions ? s.missionSize : 0,
    };
    if (draft.missions) config.missions = shuffle(ACTIVE_MISSIONS.map((m) => m.id), Math.random).slice(0, s.missionCount);
    const code = await createRoom(config);
    ctx.go(code);
  } catch (e) {
    toast('部屋を作れなかった', 'err');
  } finally {
    draft.busy = false;
  }
}
