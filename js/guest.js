// 참석자 휴대폰: 시상식장(#hall) 화면. 사회자가 단계를 넘기면 자동으로 바뀝니다.
import './lightbox.js?v=20261206a';
import { db, ensureAnon, doc, getDoc, setDoc, onSnapshot, serverTimestamp, stateRef } from './fb.js?v=20261206a';
import {
  AWARDS_PART1, AWARDS_PART2, TITLE_PHOTOS, TITLE_MAX, NICK_MAX, DEFAULT_STATE, LUCKY_ROLL_MS, EXHIBITION_URL, EXHIBITION_GUIDE, EXHIBITION_PDF, OPENING, PROGRAM, NOTICES, PHONE_TIPS, openingPage, VOTE_SEC, secText, finalCands, stageOf, winnersOf, esc, lines, leftText, TITLE_WRITE_SEC, TITLE_PRIZE
} from './content.js?v=20261206a';

const root = document.getElementById('live');
let state = null, uid = null, started = false, lastKey = '';
const mine = { title: {}, titleVote: {}, vote: {} };   // 내 제출/투표 캐시 (문서 id → 값|null)
const NICK_KEY = 'martus-nick';
const getNick = () => { try { return localStorage.getItem(NICK_KEY) || ''; } catch { return ''; } };
const saveNick = v => { try { localStorage.setItem(NICK_KEY, v); } catch {} };
const by = name => name ? `<span class="lv-name">${esc(name)}</span>` : '';

function start() {
  if (started || !root) return;
  started = true;
  root.innerHTML = card('', '<p class="lv-big">시상식장에 연결하는 중…</p>');
  const timer = setTimeout(() => {
    if (!state) root.innerHTML = card('', '<p class="lv-big">연결이 늦어지고 있어요</p><p class="lv-sub">와이파이나 데이터 연결을 확인한 뒤 새로고침해 주세요.</p>');
  }, 10000);
  ensureAnon().then(user => {
    uid = user.uid;
    onSnapshot(stateRef(), snap => {
      clearTimeout(timer);
      state = { ...DEFAULT_STATE, ...(snap.data() || {}) };
      syncMine().then(render);
    }, () => {
      clearTimeout(timer);
      root.innerHTML = card('', '<p class="lv-big">아직 시상식장이 열리지 않았어요</p><p class="lv-sub">잠시 뒤 새로고침해 주세요.</p>');
    });
  }).catch(() => {
    clearTimeout(timer);
    root.innerHTML = card('', '<p class="lv-big">연결하지 못했어요</p><p class="lv-sub">새로고침해 주세요.</p>');
  });
}

document.addEventListener('martus:view', e => { if (e.detail === 'hall') start(); });
if (root && !document.getElementById('hall').hidden) start();

// ---------- 내 기록 불러오기 ----------
async function load(kind, col, id) {
  if (id in mine[kind]) return;
  try {
    const s = await getDoc(doc(db, col, id));
    mine[kind][id] = s.exists() ? s.data() : null;
  } catch { mine[kind][id] = null; }
}
let finalSig = '';
async function syncMine() {
  const sig = JSON.stringify([state.titleFinal, state.titleVoteEnds && state.titlePhase, state.voteFinal]);
  if (sig !== finalSig) { if (finalSig) { mine.titleVote = {}; mine.vote = {}; } finalSig = sig; }
  const jobs = [];
  if (state.stage === 'title') {
    const id = state.titleRound + '_' + uid;
    jobs.push(load('title', 'titles', id), load('titleVote', 'titleVotes', id));
  }
  if (state.stage === 'part2' && state.voteAward) jobs.push(load('vote', 'votes', state.voteAward + '_' + uid));
  await Promise.all(jobs);
}

// ---------- 화면 그리기 ----------
function card(eyebrow, inner, title) {
  return `<div class="lv-card">${eyebrow ? `<div class="lv-eyebrow">${esc(eyebrow)}</div>` : ''}${title ? `<h2 class="lv-title">${title}</h2>` : ''}${inner}</div>`;
}
const live = '<span class="lv-live">LIVE</span>';
const ZI = '<svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="7" cy="7" r="4.6"/><path d="M10.6 10.6L14 14M7 5v4M5 7h4"/></svg>';

function render() {
  const key = JSON.stringify([state, mine]);
  if (key === lastKey) return;
  lastKey = key;
  const draft = root.querySelector('#titleInput')?.value;   // 입력 중이던 글 보존
  const nickDraft = root.querySelector('#nickInput')?.value;
  const searchDraft = root.querySelector('#tSearch')?.value;
  const s = stageOf(state.stage);
  let html = '';

  switch (state.stage) {
    case 'waiting':
      html = card('Welcome', `${live}<p class="lv-big">곧 시상식이 시작됩니다</p><p class="lv-sub">시상식이 끝날 때까지 이 화면을 켜 두세요.<br>제목학원과 현장 투표가 열리면 여기에서 바로 참여할 수 있어요.</p>`);
      break;
    case 'opening': {
      const step = openingPage(state.openingStep);
      const names = (label, list) => list.length ? `<p class="lv-sub"><b class="lv-gold" style="font-size:.8rem;letter-spacing:.12em">${label}</b> ${list.map(n => `<span style="white-space:nowrap">${esc(n)}</span>`).join(' · ')}</p>` : '';
      if (step === 1) html = card('Order of Ceremony', `<ol class="lv-prog">${PROGRAM.map((p, i) => `<li><span class="lv-key">${i + 1}</span><div><b>${esc(p.ko)}</b> <i>${esc(p.en)}</i><small>${p.items.map(esc).join(' · ')}</small></div></li>`).join('')}</ol>`, '오늘의 식순');
      else if (step === 4) html = card('Phone Check', `<p class="lv-sub">사진이 흐르지 않거나 숫자가 안 움직이면<br>이 설정을 꺼 주세요</p><ol class="lv-prog">${PHONE_TIPS.map((t, i) => `<li><span class="lv-key">${i + 1}</span><div><b>${esc(t.os)}</b><small>${t.path.map(esc).join(' › ')}<br><b class="lv-gold">${esc(t.action)}</b></small></div></li>`).join('')}</ol><p class="lv-sub">바꾼 뒤 이 화면을 새로고침해 주세요</p>`, '휴대폰 화면이 멈춰 보인다면');
      else if (step === 3) html = card('Before We Begin', `<ol class="lv-prog">${NOTICES.map((n, i) => `<li><span class="lv-key">${i + 1}</span><div><b>${esc(n.title)}</b>${n.text ? `<small>${esc(n.text)}</small>` : ''}</div></li>`).join('')}</ol>`, '본식에 앞서');
      else if (step === 2) html = card('Congratulatory Film', `${live}<p class="lv-big">축전 영상</p><p class="lv-sub">스크린을 함께 봐 주세요.</p>`);
      else html = card('Opening Ceremony', `${live}<p class="lv-big">개회를 선언합니다</p><p class="lv-sub">사회자 인사와 내빈 소개가 이어집니다.</p>${names('사회', OPENING.HOSTS)}${names('내빈', OPENING.GUESTS)}${names('미디어팀', OPENING.TEAM || [])}`);
      break;
    }
    case 'part1': {
      const a = AWARDS_PART1[state.part1Award] || AWARDS_PART1[0];
      const w = state.part1Winner;
      if (a.special) { html = specialCard(a, 'Part I · 특별상', w != null); break; }
      html = card('Part I · 미디어팀 선정', `
        <div class="lv-photos" style="grid-template-columns:repeat(${Math.min(a.candidates.length, 3)},1fr)">${a.candidates.map((c, i) => `
          <figure class="lv-ph ${w === i ? 'is-win' : w != null ? 'is-dim' : ''}">
            <button class="lv-zbtn" type="button" data-zoom="${esc(c.src)}" data-cap="${esc(a.name)} · ${esc(c.caption)}" aria-label="${esc(c.caption)} 크게 보기">${c.gallery ? `<div class="lv-slides">${c.gallery.map((x, k) => `<img class="sl-img${k ? '' : ' on'}" src="${esc(x)}" alt="" loading="lazy">`).join('')}</div>` : `<img src="${esc(c.src)}" alt="${esc(a.name)} ${esc(c.caption)}" loading="lazy">`}<span class="lv-zi">${ZI}</span></button>
            <figcaption>${esc(c.caption)}</figcaption>
          </figure>`).join('')}</div>
        <p class="lv-sub">${w == null ? '수상작 발표를 기다리고 있어요' : '수상을 축하합니다!'}</p>
        ${w != null && a.citation ? `<p class="lv-cite">${lines(a.citation)}</p>` : ''}`, esc(a.name));
      break;
    }
    case 'title':
      html = renderTitle();
      break;
    case 'lucky':
      html = renderLucky();
      break;
    case 'part2':
      html = renderVote();
      break;
    case 'closing':
      if (EXHIBITION_URL && state.closingStep === 1) {
        const G = EXHIBITION_GUIDE;
        html = card('Online Exhibition', `<a class="lv-btn lv-link" href="${esc(EXHIBITION_URL)}" target="_blank" rel="noopener">온라인 전시관 들어가기 →</a>
          <ol class="lv-prog">${G.steps.map((x, i) => `<li><span class="lv-key">${i + 1}</span><div><b>${esc(x.t)}</b><small>${esc(x.d)}</small></div></li>`).join('')}</ol>
          <p class="lv-sub" style="text-align:left;width:100%">${G.can.map(c => `✓ ${esc(c)}`).join('<br>')}</p>
          <p class="lv-sub">${esc(G.tip)}</p>
          <a class="lv-sub" style="color:var(--gold)" href="${esc(EXHIBITION_PDF)}" target="_blank" rel="noopener">이용 안내 전체 보기 (PDF)</a>`, `온라인 전시관 ‘${esc(G.title)}’`);
        break;
      }
      html = card('Closing', `<p class="lv-big">함께해 주셔서 감사합니다</p><p class="lv-sub">마르투스의 모든 순간이<br>하나님의 때 안에서 아름다웠습니다.</p>${EXHIBITION_URL ? `<a class="lv-btn lv-link" href="${esc(EXHIBITION_URL)}" target="_blank" rel="noopener">온라인 전시관 보러 가기 →</a><p class="lv-sub">시상식 사진 말고도 올해의 사진이 더 있어요.</p>` : ''}<p class="lv-verse">“ 하나님이 모든 것을 지으시되 때를 따라 아름답게 하셨고 ” · 전도서 3:11</p>`);
      break;
    default:
      html = card(s.en, `<p class="lv-big">${esc(s.label)}</p>`);
  }
  root.innerHTML = html;
  const input = root.querySelector('#titleInput');
  if (input && draft != null) input.value = draft;
  const nickIn = root.querySelector('#nickInput');
  if (nickIn && nickDraft != null) nickIn.value = nickDraft;
  const search = root.querySelector('#tSearch');
  if (search && searchDraft) { search.value = searchDraft; filterChoices(searchDraft); }
  bind();
}

// 럭키드로우: 새 번호가 나오면 스크린과 같이 숫자가 굴러간 뒤 멈춰요
let luckySeen = null, roll = null, rollTimer = null;
function renderLucky() {
  const list = state.lucky || [];
  if (luckySeen !== null && list.length > luckySeen) {
    // 휴대폰 화면이 꺼져 있거나 다른 앱을 보고 있었다면, 다시 볼 때(30초 이내) 굴리기 시작
    const arrived = Date.now();
    roll = { idx: list.length - 1, until: Infinity };
    clearInterval(rollTimer);
    const begin = () => {
      if (!roll) return;
      if (Date.now() - arrived > 30000) { roll = null; lastKey = ''; render(); return; }
      roll.until = Date.now() + LUCKY_ROLL_MS;
      clearInterval(rollTimer);
      rollTimer = setInterval(tick, 70);
    };
    const tick = () => {
      const el = document.getElementById('lvRoll');
      const max = Math.max(state.luckyMax || 0, ...(state.lucky || [1]));
      if (!roll || Date.now() >= roll.until) { clearInterval(rollTimer); roll = null; lastKey = ''; render(); return; }
      if (el) el.textContent = 1 + Math.floor(Math.random() * max);
    };
    if (!document.hidden) begin();
    else { const onVis = () => { if (!document.hidden) { document.removeEventListener('visibilitychange', onVis); begin(); } }; document.addEventListener('visibilitychange', onVis); }
  } else if (list.length < (luckySeen ?? 0)) { roll = null; clearInterval(rollTimer); }
  luckySeen = list.length;
  if (!list.length) return card('Lucky Draw', `${live}<p class="lv-big">곧 추첨을 시작해요</p><p class="lv-sub">VIP 티켓의 번호를 확인해 주세요.</p>`, '럭키드로우');
  const rolling = roll && roll.idx === list.length - 1;
  const last = list[list.length - 1];
  return card('Lucky Draw', `<p class="lv-sub">${rolling ? `${live} 추첨 중…` : '당첨 번호'}</p>
    <div class="lv-balls">${list.map((n, i) => i === list.length - 1
      ? (rolling ? `<span class="lv-ball rolling" id="lvRoll">?</span>` : `<span class="lv-ball is-new">${esc(n)}</span>`)
      : `<span class="lv-ball">${esc(n)}</span>`).join('')}</div>
    <p class="lv-sub">${rolling ? 'VIP 티켓의 번호를 확인해 주세요!' : `축하합니다! <b class="lv-gold">${esc(last)}번</b>`}</p>`, '럭키드로우');
}

function renderTitle() {
  const r = state.titleRound;
  const photo = TITLE_PHOTOS[r] || TITLE_PHOTOS[0];
  const id = r + '_' + uid;
  const img = `<button class="lv-zbtn" type="button" data-zoom="${esc(photo.src)}" data-cap="제목학원 · ${photo.label ? esc(photo.label) : `사진 ${r + 1}`}" aria-label="사진 크게 보기"><img class="lv-hero" src="${esc(photo.src)}" alt="제목학원 사진 ${r + 1}"><span class="lv-zi">${ZI}</span></button>`;
  const head = `제목학원 · ${photo.label ? esc(photo.label) : `사진 ${r + 1}`}`;

  if (state.titlePhase === 'intro') {
    return card('Intermission', `${live}<p class="lv-big">곧 제목학원이 시작돼요</p>
      <ol class="lv-prog">
        <li><span class="lv-key">1</span><div><b>스크린 사진을 보고</b><small>여기에 닉네임과 제목을 적어요</small></div></li>
        <li><span class="lv-key">2</span><div><b>제한 시간 ${secText(TITLE_WRITE_SEC)}</b><small>사진마다 한 사람당 하나, 다시 내면 수정돼요</small></div></li>
        <li><span class="lv-key">3</span><div><b>들어온 제목 모두 투표</b><small>베스트 제목을 뽑아요</small></div></li>
      </ol><p class="lv-cite" style="text-align:center">🎁 베스트 제목 선정자에게<br><b class="lv-gold">${esc(TITLE_PRIZE)}</b></p>`, '마르투스 제목학원');
  }
  if (state.titlePhase === 'write') {
    const my = mine.title[id];
    return card('Intermission', `${img}
      <form class="lv-form" id="titleForm">
        ${state.titleEnds ? `<p class="lv-sub" style="text-align:center">남은 시간 <b class="lv-gold" id="gLeft">${leftText(state.titleEnds)}</b></p>` : ''}
        <label for="nickInput" class="lv-label">닉네임</label>
        <input id="nickInput" class="lv-input" maxlength="${NICK_MAX}" placeholder="스크린에 함께 보여요 (최대 ${NICK_MAX}자)" value="${esc(my?.name || getNick())}" required autocomplete="nickname">
        <label for="titleInput" class="lv-label">제목</label>
        <p class="lv-sub" style="margin-top:-6px">이 사진에 어울리는 제목을 지어 주세요</p>
        <textarea id="titleInput" maxlength="${TITLE_MAX}" rows="2" placeholder="최대 ${TITLE_MAX}자" required>${my ? esc(my.text) : ''}</textarea>
        <button class="lv-btn" type="submit">${my ? '제목 수정하기' : '제목 등록하기'}</button>
        ${my ? `<p class="lv-ok">등록했어요! 스크린에서 확인해 보세요.</p>` : ''}
      </form>`, head);
  }
  const fin = state.finalists || [];
  const res = state.titleResult;
  if (state.titlePhase === 'vote' && fin.length) {
    const myv = mine.titleVote[id];
    const many = fin.length > 12;
    const picked = myv && fin[myv.choice];
    return card(state.titleFinal ? 'Intermission · 결승전' : 'Intermission', `${img}${state.titleFinal ? '<p class="lv-big lv-gold">공동 1위 결승전!</p>' : ''}${state.titleVoteEnds ? `<p class="lv-big lv-gold" style="margin:0">남은 <span id="gtvLeft">${leftText(state.titleVoteEnds)}</span></p>` : ''}<p class="lv-sub">후보 ${fin.length}개 중 베스트 제목에 투표해 주세요.<br>마감 전까지 다시 눌러 바꿀 수 있어요.</p>
      ${many ? `<input id="tSearch" class="lv-input lv-search" type="search" placeholder="제목이나 닉네임으로 찾기" autocomplete="off" aria-label="후보 찾기">` : ''}
      <div class="lv-choices ${many ? 'compact' : ''}">${fin.map((f, i) => `
        <button class="lv-choice ${myv && myv.choice === i ? 'is-on' : ''}" data-tvote="${i}" data-q="${esc((f.text + ' ' + (f.name || '')).toLowerCase())}" type="button">
          <span class="lv-key">${i + 1}</span><span>${esc(f.text)}${by(f.name)}${f.id === id ? '<span class="lv-mine">내 제목</span>' : ''}</span></button>`).join('')}</div>
      <p class="lv-sub lv-nores" hidden>찾는 제목이 없어요.</p>
      ${picked ? `<div class="lv-pick" role="status">내 선택 · <b>${myv.choice + 1}. ${esc(picked.text)}</b></div>` : ''}`, head);
  }
  if (state.titlePhase === 'result' && res) {
    const w = res.winners || [];
    return card('Intermission', `${img}<p class="lv-sub">베스트 제목 · 🎁 ${esc(TITLE_PRIZE)}</p>
      ${w.map(i => `<p class="lv-big lv-gold">“ ${esc(fin[i]?.text)} ”${by(fin[i]?.name)}</p>`).join('') || '<p class="lv-big">투표가 없었어요</p>'}`, head);
  }
  if (state.titlePhase === 'voted') return card('Intermission', `${img}<p class="lv-big">투표가 마감됐어요</p><p class="lv-sub">결과를 기다려 주세요!</p>`, head);
  return card('Intermission', `${img}${live}<p class="lv-big">잠시만 기다려 주세요</p><p class="lv-sub">곧 베스트 제목 투표가 열려요.</p>`, head);
}

function specialCard(a, eyebrow, shown) {
  const who = (a.recipients || []).length ? `<p class="lv-big lv-gold">${a.recipients.map(esc).join(' · ')}</p>` : (a.recipientNote ? `<p class="lv-sub">${esc(a.recipientNote)}</p>` : '');
  if (!shown) return card(eyebrow, `${live}<p class="lv-big">곧 발표합니다</p>`, esc(a.name));
  const gal = (a.gallery || []).length ? `<div class="lv-marq" style="--n:${a.gallery.length}"><div class="lv-track">${[...a.gallery, ...a.gallery].map(s => `<img src="${esc(s)}" alt="" loading="lazy">`).join('')}</div></div>` : '';
  const pics = (a.photos || []).length ? `<div class="lv-photos" style="grid-template-columns:repeat(${a.photos.length},1fr)">${a.photos.map(s => `<button class="lv-zbtn" type="button" data-zoom="${esc(s)}" data-cap="${esc(a.name)}"><img src="${esc(s)}" alt="" loading="lazy" style="aspect-ratio:3/4;object-fit:cover;width:100%;border-radius:8px"></button>`).join('')}</div>` : '';
  return card(eyebrow, `${who}${pics}${gal}<p class="lv-cite">${lines(a.citation)}</p>`, esc(a.name));
}

function renderVote() {
  const a = AWARDS_PART2.find(x => x.id === state.voteAward);
  if (!a) return card('Part II', `${live}<p class="lv-big">곧 투표가 시작돼요</p>
    <ol class="lv-prog">
      <li><span class="lv-key">1</span><div><b>후보 사진을 먼저 공개</b><small>스크린과 이 화면에 함께 떠요</small></div></li>
      <li><span class="lv-key">2</span><div><b>투표 시간 ${VOTE_SEC}초!</b><small>마음에 드는 사진을 눌러 주세요</small></div></li>
      <li><span class="lv-key">3</span><div><b>한 사람당 한 표</b><small>마감 전까지 바꿀 수 있어요</small></div></li>
      <li><span class="lv-key">4</span><div><b>수상작만 발표</b><small>득표수는 공개하지 않아요 · 공동 1위면 결승전</small></div></li>
    </ol>`, '현장 투표 시상');
  if (a.special) return specialCard(a, 'Part II · 특별상', !!state.cite);
  const res = state.voteResult && state.voteResult.award === a.id ? state.voteResult : null;
  const myv = mine.vote[a.id + '_' + uid];
  const total = res ? res.counts.reduce((x, y) => x + y, 0) : 0;
  const w = res ? res.winners : [];
  const status = res ? '투표 결과' : state.voteOpen ? (myv ? '투표했어요! 마감 전까지 바꿀 수 있어요.' : '마음에 드는 사진을 눌러 투표해 주세요') : (myv ? '투표가 마감됐어요. 결과를 기다려 주세요.' : '투표가 아직 열리지 않았어요');
  return card('Part II · 현장 투표' + (state.voteFinal && state.voteFinal.award === a.id ? ' · 결승전' : ''), `
    ${state.voteFinal && state.voteFinal.award === a.id && !res ? '<p class="lv-big lv-gold">공동 1위 결승전!<br><small style="font-size:.85rem">다시 한 번 투표해 주세요</small></p>' : ''}
    <p class="lv-sub">${state.voteOpen && !res ? live : ''} ${status}</p>
    ${state.voteOpen && !res && state.voteEnds ? `<p class="lv-big lv-gold" style="margin:0">남은 <span id="gvLeft">${leftText(state.voteEnds)}</span></p>` : ''}
    <div class="lv-vote">${finalCands(a, state).map(([c, i]) => {
      return `<div class="lv-vcw"><button type="button" class="lv-vc ${myv && myv.choice === i ? 'is-on' : ''} ${w.includes(i) ? 'is-win' : ''}" data-vote="${i}" ${state.voteOpen && !res ? '' : 'disabled'}>
        <img src="${esc(c.src)}" alt="후보 ${esc(c.caption)}" loading="lazy">
        <span class="lv-vc-bar"><b>${esc(c.caption)}</b>${res ? (w.includes(i) ? '<span>★ 수상</span>' : '') : myv && myv.choice === i ? '<span>내 선택</span>' : ''}</span>
      </button><button class="lv-zoom" type="button" data-zoom="${esc(c.src)}" data-cap="${esc(a.name)} · 후보 ${esc(c.caption)}" aria-label="후보 ${esc(c.caption)} 크게 보기">${ZI}</button></div>`; }).join('')}</div>
    ${res && state.cite && a.citation ? `<p class="lv-cite">${lines(a.citation)}</p>` : '<p class="lv-sub">돋보기를 누르면 사진을 크게 볼 수 있어요.</p>'}`, esc(a.name));
}

// ---------- 입력 처리 ----------
function toast(msg) {
  let t = document.getElementById('lvToast');
  if (!t) { t = document.createElement('div'); t.id = 'lvToast'; t.className = 'lv-toast'; t.setAttribute('role', 'status'); document.body.appendChild(t); }
  t.textContent = msg; t.classList.add('show');
  clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('show'), 2600);
}

function filterChoices(q) {
  q = q.trim().toLowerCase();
  let shown = 0;
  root.querySelectorAll('[data-tvote]').forEach(b => { const ok = !q || b.dataset.q.includes(q); b.hidden = !ok; if (ok) shown++; });
  const nr = root.querySelector('.lv-nores'); if (nr) nr.hidden = shown > 0;
}

function bind() {
  root.querySelector('#tSearch')?.addEventListener('input', e => filterChoices(e.target.value));
  const form = root.querySelector('#titleForm');
  if (form) form.addEventListener('submit', async e => {
    e.preventDefault();
    const text = root.querySelector('#titleInput').value.trim().slice(0, TITLE_MAX);
    const name = root.querySelector('#nickInput').value.trim().slice(0, NICK_MAX);
    if (!name) { toast('닉네임을 적어 주세요'); root.querySelector('#nickInput').focus(); return; }
    if (!text) return;
    saveNick(name);
    const btn = form.querySelector('button'); btn.disabled = true;
    const r = state.titleRound, id = r + '_' + uid;
    try {
      await setDoc(doc(db, 'titles', id), { round: r, uid, name, text, at: serverTimestamp() });
      mine.title[id] = { text, name };
      root.querySelector('#titleInput').value = text;
      lastKey = ''; render(); toast('제목을 등록했어요');
    } catch { btn.disabled = false; toast('지금은 제목을 받을 수 없어요'); }
  });

  root.querySelectorAll('[data-tvote]').forEach(b => b.addEventListener('click', async () => {
    const choice = +b.dataset.tvote, r = state.titleRound, id = r + '_' + uid;
    try {
      await setDoc(doc(db, 'titleVotes', id), { round: r, uid, choice, at: serverTimestamp() });
      mine.titleVote[id] = { choice }; lastKey = ''; render(); toast('투표했어요');
    } catch { toast('투표가 마감됐어요'); }
  }));

  root.querySelectorAll('[data-vote]').forEach(b => b.addEventListener('click', async () => {
    const choice = +b.dataset.vote, award = state.voteAward, id = award + '_' + uid;
    try {
      await setDoc(doc(db, 'votes', id), { award, uid, choice, at: serverTimestamp() });
      mine.vote[id] = { choice }; lastKey = ''; render(); toast('투표했어요');
    } catch { toast('투표가 마감됐어요'); }
  }));
}

setInterval(() => { const el = document.getElementById('gLeft'); if (el && state?.titleEnds) el.textContent = leftText(state.titleEnds); }, 500);

setInterval(() => { const el = document.getElementById('gvLeft'); if (el && state?.voteEnds) el.textContent = leftText(state.voteEnds); }, 250);

setInterval(() => { const el = document.getElementById('gtvLeft'); if (el && state?.titleVoteEnds) el.textContent = leftText(state.titleVoteEnds); }, 250);

// 사진 파노라마: 기기의 '동작 줄이기' 설정과 상관없이 흐르도록 직접 움직임
(function panorama() {
  let last = performance.now();
  const off = new WeakMap();
  function frame(now) {
    const dt = Math.min(100, now - last); last = now;
    document.querySelectorAll('.track, .lv-track').forEach(t => {
      const half = t.scrollWidth / 2; if (!half) return;
      const speed = t.classList.contains('lv-track') ? 40 : 70; // px/초
      let x = (off.get(t) || 0) + speed * dt / 1000;
      if (x >= half) x -= half;
      off.set(t, x);
      t.style.transform = `translateX(${-x}px)`;
    });
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();

let gSlide = 0;
setInterval(() => { gSlide++; document.querySelectorAll('.lv-slides').forEach((box, k) => { const im = box.querySelectorAll('.sl-img'); if (im.length < 2 || (gSlide + k) % 3) return; const c = [...im].findIndex(i => i.classList.contains('on')); im[c].classList.remove('on'); im[(c + 1) % im.length].classList.add('on'); }); }, 1000);
