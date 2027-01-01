// 画面3：プレイ。残り時間と点 → 札 → 駅の盤（到着）→ お題 → 点の内訳 → 相手 → 記録。

import { CARDS, JOKER, draw, steps } from '../cards.js';
import { lineNames, lines, freeIndex } from '../board.js';
import { openArrivals } from '../state.js';
import { missionText } from '../data/missions.js';
import { appendEvent } from '../firebase.js';
import { h, sheet, toast, heading, fmtClock, fmtTime, lineTag } from './dom.js';
import { codesOf } from '../data/metro.js';

function fail(e) {
  toast(e && e.code === 'PERMISSION_DENIED' ? '記録できなかった' : '通信エラー', 'err');
}

// 前に描いたときの状態。新しく引いた札・新しく埋まったマスにだけ動きを付ける
const seen = { code: null, draw: null, filled: new Set(), drawAt: 0 };

function cardFace(card, fresh) {
  if (!card) return h('div', { class: 'pcard empty', 'aria-label': '札なし' });
  const n = steps(card);
  return h('div', { class: `pcard ${fresh ? 'new' : ''}` },
    h('div', { class: `rank ${card === JOKER ? 'joker' : ''}` }, card),
    n == null
      ? h('div', { class: 'steps two' }, '今の路線の', h('br'), '好きな駅へ')
      : h('div', { class: 'steps' }, `${n}駅先へ`));
}

// 1行に入る文字数（盤の大きさごと）。超える駅名は、半分の位置で2行に分ける（1文字だけの行を作らない）
const FIT = { 3: 5, 4: 5, 5: 4 };
function stationLabel(name, size) {
  if (name.length <= (FIT[size] || 5)) return name;
  const cut = Math.ceil(name.length / 2);
  return [name.slice(0, cut), h('br'), name.slice(cut)];
}

/** 盤。onCell があればマスはボタン。 */
export function boardGrid(state, team, { mini = false, veil = false, onCell = null, fresh = null, lineNames: ln = null } = {}) {
  const cls = `board s${state.size} ${mini ? 'mini' : ''}`;
  const bingo = veil ? new Set() : lineCells(team.filled, state.size);
  // 着いた時刻（切符の印字）。マスが小さい 5×5 と、小さい盤には出さない
  const at = new Map(!mini && state.size <= 4 ? team.arrivals.map((a) => [a.station, a.at]) : []);
  // 着く前は駅の番号（この部屋の路線の分）、着いたあとは時刻
  const codes = (name) => { const c = mini ? [] : codesOf(name, ln).slice(0, 4); return c.length ? h('span', { class: 'codes' }, c.map((x) => h('i', { style: `background:${x.color}` }, x.code))) : null; };
  const label = (name) => [stationLabel(name, state.size), at.get(name) ? h('small', { class: 'at' }, fmtTime(at.get(name))) : codes(name)];
  return h('div', { class: cls, role: mini ? 'img' : null, 'aria-label': mini ? `${team.name}の盤` : null },
    state.grid.map((name, i) => {
      const free = i === state.free;
      const on = team.filled[i] && !veil;
      const classes = `cell ${free ? 'free' : ''} ${on && !free ? 'on' : ''} ${veil ? 'veil' : ''} ${fresh && fresh.has(name) ? 'new' : ''} ${name && name.length >= 5 ? 'long' : ''} ${bingo.has(i) ? 'bingo' : ''}`;
      if (onCell && !free) {
        return h('button', { type: 'button', class: classes, 'aria-pressed': String(Boolean(on)), 'aria-label': name, onClick: () => onCell(name) }, label(name));
      }
      return h('div', { class: classes }, free && !mini ? '★' : mini ? '' : label(name));
    }));
}

/** そろった列のマス番号。 */
function lineCells(filled, size) {
  const free = freeIndex(size);
  return new Set(lines(size).filter((l) => l.every((i) => i === free || filled[i])).flat());
}

/** お題。盤があるときは盤の形、無いとき（2時間）は一覧。 */
function missionList(state, team, dim, onPick) {
  const n = state.missionSize;
  const bingo = n ? lineCells(team.missionFilled, n) : new Set();
  const base = n ? 'cell' : 'mission';
  return h('div', { class: n ? `board mgrid s${n}` : 'missions' },
    state.missionGrid.map((id, i) => id === null
      ? h('div', { class: `cell free ${bingo.has(i) ? 'bingo' : ''}` }, '★')
      : team.missionFilled[i]
      ? h('div', { class: `${base} on ${bingo.has(i) ? 'bingo' : ''}` }, missionText(id))
      : h('button', { type: 'button', class: `${base} ${dim ? 'dim' : ''}`, onClick: () => onPick(id) }, missionText(id))));
}

/** 点の式と内訳。missions＝お題がある部屋か、bingo＝お題の盤があるか。 */
export function kpis(score, { missions = true, bingo = true } = {}) {
  const kpi = (v, k) => h('div', { class: 'kpi' }, h('dd', {}, v), h('dt', {}, k));
  const op = (t) => h('span', { class: 'op', 'aria-hidden': 'true' }, t);
  // 点 ＝ 駅の点 ×（お題の点 ＋ 1）。駅の点・お題の点 ＝ 埋めた数 ＋ ビンゴ × 3
  if (!missions) {
    return h('div', { class: 'score' },
      h('dl', { class: 'kpis' }, kpi(score.filled, '駅'), kpi(score.stationBingo, '駅ビンゴ×3')));
  }
  return h('div', { class: 'score' },
    h('dl', { class: 'eq' },
      kpi(score.stationPt, '駅の点'), op('×'), kpi(score.missionPt + 1, 'お題の点＋1'), op('＝'), kpi(score.total, '点')),
    h('dl', { class: 'kpis' },
      kpi(score.filled, '駅'), kpi(score.stationBingo, '駅ビンゴ×3'), kpi(score.missionCount, 'お題'), bingo ? kpi(score.missionBingo, 'お題ビンゴ×3') : null));
}

/** kpis に渡す、この部屋のお題の有無。 */
export function scoreOpts(state) {
  return { missions: state.missionIds.length > 0, bingo: state.missionSize > 0 };
}

export function renderPlay(ctx, state, me) {
  const team = state.teams[me.team];
  const others = Object.values(state.teams).filter((t) => t.name !== me.team);
  const opens = openArrivals(state, me.team);
  const hasMissions = state.missionIds.length > 0;
  const send = (body) => appendEvent(ctx.code, ctx.uid, { team: me.team, ...body });

  // 動きを付ける対象：前の描画から増えた分だけ
  const lastDraw = state.log.filter((e) => e.type === 'draw' && e.team === me.team && !e.voided).pop();
  const drawId = lastDraw ? lastDraw.id : null;
  const filledNow = new Set(team.arrivals.map((a) => a.station));
  const same = seen.code === ctx.code;
  const freshDraw = same && drawId && drawId !== seen.draw;
  const freshCells = same ? new Set([...filledNow].filter((n) => !seen.filled.has(n))) : new Set();
  Object.assign(seen, { code: ctx.code, draw: drawId, filled: filledNow });

  // 次に押すもの：札を引いたあとは駅の盤、着いたあとは札
  const lastAct = state.log.filter((e) => e.team === me.team && !e.voided && e.ok && (e.type === 'draw' || e.type === 'arrive')).pop();
  const moving = Boolean(lastAct && lastAct.type === 'draw');

  // 続けて押しても、引くのは1枚だけ（1.5秒）
  const recordDraw = (card, source) => {
    const t = Date.now();
    if (t - seen.drawAt < 1500) return;
    seen.drawAt = t;
    send({ type: 'draw', card, source }).catch(fail);
  };

  const pickHand = () => sheet('引いた札', (close) => h('div', { class: 'cards14' },
    CARDS.map((c) => h('button', { type: 'button', class: c === JOKER ? 'joker' : '', onClick: () => { close(); recordDraw(c, 'hand'); } }, c))));

  // お題の文字を押す → どの到着に付けるかを選ぶ（到着1つにつきお題1つ）
  const pickArrival = (missionId) => {
    if (opens.length === 0) { toast('到着してから'); return; }
    sheet(missionText(missionId), (close) => h('div', { class: 'arrivals' },
      opens.map((a) => h('button', {
        type: 'button', class: 'arrival',
        onClick: () => { close(); send({ type: 'mission', mission: missionId, arrive: a.id }).catch(fail); },
      }, h('span', {}, a.station), h('span', { class: 'time' }, a.at ? fmtTime(a.at) : '')))));
  };

  const arriveAt = (station) => sheet(station, (close) => h('button', {
    type: 'button', class: 'big',
    onClick: () => { close(); send({ type: 'arrive', station }).catch(fail); },
  }, '到着'));

  // 取消はシートで確かめる（記録が増えて行がずれても、別の行を消さない）
  const undo = (e) => sheet(describe(e), (close) => h('button', {
    type: 'button', class: 'big',
    onClick: () => { close(); send({ type: 'void', ref: e.id }).catch(fail); },
  }, '記録を取消'));
  const warn = state.remainingMs < 10 * 60 * 1000;

  return [
    h('div', { class: `hud ${warn ? 'warn' : ''}` },
      h('div', { class: 'clock', role: 'timer', 'aria-label': '残り時間' }, fmtClock(state.remainingMs)),
      h('div', { class: 'me' },
        h('span', { class: 'badge' }, me.team),
        h('span', { class: 'pt' }, team.score.total, h('small', {}, '点')))),

    h('section', { class: 'card k-draw' },
      h('div', { class: 'head' }, heading('札')),
      h('div', { class: 'draw' },
        cardFace(team.lastCard, freshDraw),
        h('div', { class: 'draw-btns' },
          h('button', { type: 'button', class: moving ? 'big paper' : 'big', onClick: () => recordDraw(draw(), 'app') }, '札を引く'),
          h('button', { type: 'button', class: 'pill wide', onClick: pickHand }, '手元の札を入れる')))),

    h('section', { class: `card k-board ${moving ? 'now' : ''}` },
      h('div', { class: 'head' }, heading('駅の盤'),
        // 着いた駅が盤にないときの入口（動きは「札を引く」と同じ）
        moving ? h('button', { type: 'button', class: 'pill', onClick: () => recordDraw(draw(), 'app') }, '盤にないので札を引く') : null),
      h('ul', { class: 'tags' }, lineNames(ctx.data, ctx.room.config.lines).map(lineTag)),
      boardGrid(state, team, { onCell: arriveAt, fresh: freshCells, lineNames: lineNames(ctx.data, ctx.room.config.lines) })),

    hasMissions && h('section', { class: 'card k-mission' },
      h('div', { class: 'head' }, heading('お題')),
      missionList(state, team, opens.length === 0, pickArrival)),

    h('section', { class: 'card k-score' },
      h('div', { class: 'head' }, heading('点')),
      kpis(team.score, scoreOpts(state))),

    others.length > 0 && h('section', { class: 'card k-others' },
      h('div', { class: 'head' }, heading('相手')),
      h('div', { class: 'others' },
        others.map((t) => h('div', { class: 'other' },
          h('span', { class: 'badge' }, t.name),
          h('span', { class: 'pt' }, state.hideOpponents ? '?' : t.score.total, h('small', {}, '点')),
          boardGrid(state, t, { mini: true, veil: state.hideOpponents }))))),

    h('section', { class: 'card' },
      h('div', { class: 'head' }, heading('記録')),
      logList(state, me, undo)),
  ];
}

function describe(e) {
  switch (e.type) {
    case 'join': return `${e.name} 参加`;
    case 'start': return '開始';
    case 'draw': return /^\d+$/.test(e.card) || e.card === JOKER ? `${e.card} を引いた` : `${e.card} を引いた・${e.steps}駅`;
    case 'arrive': return `${e.station} 到着`;
    case 'mission': return e.station ? `${e.station} ${missionText(e.mission)}` : missionText(e.mission);
    case 'void': return '取消';
    default: return e.type;
  }
}

export function logList(state, me, undo) {
  // 終盤は相手の盤を隠すので、記録も自分のチームの分だけにする
  const visible = state.hideOpponents && me ? state.log.filter((e) => e.team === me.team) : state.log;
  const rows = visible.slice().reverse().slice(0, 60);
  const names = state.members;
  return h('ul', { class: 'log' },
    rows.map((e) => {
      const who = names[e.uid] ? names[e.uid].name : '';
      const mine = me && e.team === me.team && !e.voided && e.ok && ['draw', 'arrive', 'mission'].includes(e.type);
      return h('li', { class: `log-row ${e.voided ? 'off' : ''} ${!e.ok ? 'ng' : ''}` },
        h('span', { class: 'time' }, e.at ? fmtTime(e.at) : ''),
        h('span', { class: 'what' }, e.team ? h('span', { class: 'badge sm' }, e.team) : who, h('span', {}, describe(e))),
        mine && undo ? h('button', { type: 'button', class: 'pill undo', onClick: () => undo(e) }, '取消') : null);
    }));
}
