// 사회자 콘솔: 단계 넘기기, 투표 열고 닫기, 결과 발표, 럭키드로우.
// 권한은 Firestore 보안 규칙이 사회자 Google 계정으로만 제한합니다.
import {
  db, watchUser, googleSignIn, logout, setState, stateRef,
  doc, setDoc, deleteDoc, onSnapshot, collection, query, where, getDocs, writeBatch
} from './fb.js?v=20261206b';
import './lightbox.js?v=20261206b';
const ZI = '<svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="7" cy="7" r="4.6"/><path d="M10.6 10.6L14 14M7 5v4M5 7h4"/></svg>';
import {
  AWARDS_PART1, AWARDS_PART2, TITLE_PHOTOS, OPENING_STEPS, openingPage, LUCKY_ROLL_MS, FILM, EXHIBITION_PAGES, STAGES, DEFAULT_STATE, winnersOf, esc, lines, leftText, secText, finalCands, TITLE_MIN_WRITE_SEC, TITLE_WRITE_SEC, VOTE_SEC, TITLE_VOTE_SEC
} from './content.js?v=20261206b';

const app = document.getElementById('app');
const who = document.getElementById('who');
let user = null, state = null, exists = false, stateOff = null, subs = {};
let titles = [], tvotes = [], votes = [], confirmReset = false, busy = false, drawLockUntil = 0;

function toast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg; t.classList.add('show');
  clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('show'), 2800);
}

// ---------- 로그인 ----------
watchUser(u => {
  user = u && !u.isAnonymous ? u : null;
  if (!user) {
    stateOff?.(); stateOff = null; unsubAll();
    who.innerHTML = '';
    app.innerHTML = `<div class="login"><h1>사회자 화면</h1><p>미디어팀 사회자 Google 계정으로 로그인해 주세요.</p>
      <button class="gold-btn" data-act="login" type="button">Google로 로그인</button></div>`;
    return;
  }
  who.innerHTML = `<span>${esc(user.email)}</span><button class="line-btn" data-act="logout" type="button">로그아웃</button>`;
  if (!stateOff) stateOff = onSnapshot(stateRef(), snap => {
    exists = snap.exists();
    state = { ...DEFAULT_STATE, ...(snap.data() || {}) };
    resubscribe(); render();
  }, () => { app.innerHTML = '<div class="login"><p>데이터를 읽지 못했어요. Firestore 보안 규칙을 확인해 주세요.</p></div>'; });
});

// ---------- 구독 ----------
function unsubAll() { for (const k in subs) subs[k](); subs = {}; }
function resubscribe() {
  const want = {};
  if (state.stage === 'title') {
    const r = state.titleRound;
    want['t' + r] = () => onSnapshot(query(collection(db, 'titles'), where('round', '==', r)), s => {
      titles = s.docs.map(d => ({ id: d.id, ...d.data() }))
        .sort((a, b) => (a.at?.toMillis?.() ?? 9e15) - (b.at?.toMillis?.() ?? 9e15));
      render();
    });
    want['tv' + r] = () => onSnapshot(query(collection(db, 'titleVotes'), where('round', '==', r)), s => { tvotes = s.docs.map(d => d.data()); render(); });
  }
  if (state.stage === 'part2' && state.voteAward) {
    const a = state.voteAward;
    want['v' + a] = () => onSnapshot(query(collection(db, 'votes'), where('award', '==', a)), s => { votes = s.docs.map(d => d.data()); render(); });
  }
  for (const k of Object.keys(subs)) if (!(k in want)) {
    subs[k](); delete subs[k];
    if (k.startsWith('tv')) tvotes = []; else if (k[0] === 't') titles = []; else votes = [];
  }
  for (const k of Object.keys(want)) if (!subs[k]) subs[k] = want[k]();
}

const countBy = (arr, n) => { const c = Array(n).fill(0); arr.forEach(v => { if (v.choice >= 0 && v.choice < n) c[v.choice]++; }); return c; };

// ---------- 화면 ----------
function render() {
  if (!user || !state) return;
  const listScroll = app.querySelector('.list')?.scrollTop;
  const luckyMaxInput = app.querySelector('#luckyMax')?.value;

  if (!exists) {
    app.innerHTML = `<div class="login"><h1>시상식장 열기</h1><p>처음 한 번만 누르면 돼요. 참석자 화면과 스크린이 대기 화면으로 연결됩니다.</p>
      <button class="gold-btn" data-act="init" type="button">시상식장 열기</button></div>`;
    return;
  }
  const idx = STAGES.findIndex(s => s.id === state.stage);
  app.innerHTML = `
    <div class="links"><a href="screen.html" target="_blank" rel="noopener">스크린 화면 열기 ↗</a><a href="./?preview#hall" target="_blank" rel="noopener">참석자 화면 미리보기 ↗</a></div>
    <div class="grid">
      <nav class="stages" aria-label="진행 단계">${STAGES.map((s, i) => `
        <button class="st ${i === idx ? 'is-on' : ''}" data-act="stage" data-v="${s.id}" type="button"><span class="n">${i + 1}</span>${esc(s.label)}</button>`).join('')}
      </nav>
      <section class="panel">${panel()}</section>
    </div>
    <div class="danger">
      <p><b>리허설 데이터 지우기</b> · 제목·투표 기록을 모두 지우고 처음 상태(입장 · 대기)로 돌아가요. 리허설이 끝난 뒤 본 행사 전에 한 번 눌러 주세요.</p>
      <div class="row">${confirmReset
        ? `<button class="danger-btn" data-act="reset-go" type="button">정말 모두 지우기</button><button class="line-btn" data-act="reset-cancel" type="button">취소</button>`
        : `<button class="danger-btn" data-act="reset" type="button">리허설 데이터 지우기</button>`}</div>
    </div>`;
  const list = app.querySelector('.list'); if (list && listScroll) list.scrollTop = listScroll;
  const lm = app.querySelector('#luckyMax'); if (lm && luckyMaxInput) lm.value = luckyMaxInput;
}

function panel() {
  const s = STAGES.find(x => x.id === state.stage) || STAGES[0];
  const head = `<h2>${esc(s.label)} <small>${esc(s.en)}</small></h2>`;
  switch (state.stage) {
    case 'waiting': return head + `<p class="hint">스크린에 입장 QR코드가 떠 있어요. 참석자 휴대폰에는 "곧 시상식이 시작됩니다"가 보여요.<br>시작하면 왼쪽에서 <b>오프닝</b>을 누르세요.</p>`;
    case 'opening': {
      const st = state.openingStep || 0, pg = openingPage(st);
      return head + `<div class="sec"><span class="lbl">오프닝 페이지 · 누르면 스크린과 휴대폰이 바뀌어요</span><div class="row">${OPENING_STEPS.map((t, i) => `
        <button class="line-btn ${i === st ? 'is-on' : ''}" data-act="ostep" data-v="${i}" type="button">${'①②③④⑤'[i]} ${esc(t)}</button>`).join('')}</div>
        ${pg === 2 && FILM.src ? `<div class="sec"><span class="lbl">축전 영상 · 스크린에서 재생돼요 (${esc(FILM.length || '')})</span><div class="row">
          <button class="gold-btn" data-act="film" data-v="play" type="button">▶ 재생</button>
          <button class="line-btn" data-act="film" data-v="pause" type="button">❚❚ 일시정지</button>
          <button class="line-btn" data-act="film" data-v="restart" type="button">⟲ 처음부터</button>
          <span class="status">${state.film ? ({ play: '재생 명령 보냄', pause: '일시정지 명령 보냄', restart: '처음부터 재생 명령 보냄' })[state.film.type] || '' : ''}</span></div>
          <p class="hint">재생 전에 스크린 노트북에서 왼쪽 아래 <b>소리 켜기</b>를 한 번 눌러 두세요. 안 누르면 소리 없이 재생될 수 있어요.</p></div>` : ''}
        ${st < OPENING_STEPS.length - 1 ? `<div class="row"><button class="gold-btn" data-act="ostep" data-v="${st + 1}" type="button">다음 페이지 →</button></div>` : ''}
        <p class="hint">${({
          4: '휴대폰에서 화면 효과가 멈춰 보일 때 끄는 방법이에요. 입장하면서 미리 설정하도록 맨 앞에 띄워 두세요.',
          0: '개회 선언과 사회자 인사, 내빈 소개 때 띄워 두세요.',
          1: '오늘의 식순이 스크린과 휴대폰에 보여요.',
          2: '재생을 누르면 스크린에서 축전 영상이 화면 가득 나와요. 끝나면 다음 페이지로 넘기세요.',
          3: '본식에 앞서 안내 말씀이 보여요. 끝나면 왼쪽에서 본식 1부를 누르세요.'
        })[pg]}</p></div>`;
    }
    case 'closing': {
      const cs = state.closingStep || 0;
      return head + `<div class="sec"><span class="lbl">클로징 페이지 · 회고 영상은 따로 재생한 뒤 넘기세요</span><div class="row">
        <button class="line-btn ${cs === 0 ? 'is-on' : ''}" data-act="cstep" data-v="0" type="button">① 감사 인사</button>
        <button class="line-btn ${cs === 1 ? 'is-on' : ''}" data-act="cstep" data-v="1" type="button">② 온라인 전시관 이용 안내</button></div>
        ${cs === 0 ? '<div class="row"><button class="gold-btn" data-act="cstep" data-v="1" type="button">다음 페이지 →</button></div>' : ''}
        ${cs === 1 ? `<div class="sec"><span class="lbl">이용 안내 PDF · ${(state.guidePage || 0) + 1} / ${EXHIBITION_PAGES.length}쪽</span><div class="row">
          <button class="line-btn" data-act="gpage" data-v="${(state.guidePage || 0) - 1}" type="button" ${(state.guidePage || 0) <= 0 ? 'disabled' : ''}>← 이전 쪽</button>
          <button class="gold-btn" data-act="gpage" data-v="${(state.guidePage || 0) + 1}" type="button" ${(state.guidePage || 0) >= EXHIBITION_PAGES.length - 1 ? 'disabled' : ''}>다음 쪽 →</button></div>
          <div class="thumbs" style="grid-template-columns:repeat(8,minmax(0,1fr))">${EXHIBITION_PAGES.map((x, i) => `<button class="thumb ${i === (state.guidePage || 0) ? 'is-on' : ''}" data-act="gpage" data-v="${i}" type="button" style="padding:0;cursor:pointer"><img src="${esc(x)}" alt="${i + 1}쪽" style="aspect-ratio:auto"></button>`).join('')}</div></div>` : ''}
        <p class="hint">${cs === 0 ? '감사 인사와 전시관 QR코드가 보여요.' : '스크린에 이용 안내 PDF가 한 쪽씩 크게 떠요(오른쪽에 QR). 위 버튼으로 쪽을 넘기세요. 휴대폰에는 들어가기 버튼과 PDF 8쪽 전체가 나와요.'}</p></div>`;
    }
    case 'part1': return head + part1();
    case 'title': return head + titlePanel();
    case 'lucky': return head + luckyPanel();
    case 'part2': return head + part2();
  }
  return head;
}

const citeHint = a => a.citation ? `<div class="sec"><span class="lbl">상장 문구 · 사회자 낭독용</span><p class="hint" style="color:var(--cream);line-height:1.8">${lines(a.citation)}</p></div>` : '';

function part1() {
  const a = AWARDS_PART1[state.part1Award] || AWARDS_PART1[0];
  const w = state.part1Winner;
  const pick = `<div class="sec"><span class="lbl">발표할 상</span><div class="row">${AWARDS_PART1.map((x, i) => `
      <button class="line-btn ${i === state.part1Award ? 'is-on' : ''}" data-act="p1award" data-v="${i}" type="button">${x.special ? '★ ' : ''}${esc(x.name)}</button>`).join('')}</div></div>`;
  const next = state.part1Award < AWARDS_PART1.length - 1 ? `<button class="gold-btn" data-act="p1award" data-v="${state.part1Award + 1}" type="button">다음 상으로 →</button>` : '';
  if (a.special) return pick + `<div class="sec"><span class="lbl">특별상 · 받는 분: ${esc((a.recipients || []).join(', ') || a.recipientNote || '')}</span>
      <div class="row">${w == null ? `<button class="gold-btn" data-act="p1win" data-v="0" type="button">수상 발표</button>` : `<button class="line-btn" data-act="p1clear" type="button">발표 취소 (다시 숨기기)</button>`}${next}</div>
      <p class="hint">발표 전에는 상 이름만 보여요. 수상 발표를 누르면 받는 분과 상장 문구가 스크린과 휴대폰에 떠요.</p></div>` + citeHint(a);
  return pick + `<div class="sec"><span class="lbl">후보 · 사진을 누르면 크게 보여요</span>
      <p class="hint"><b>수상 발표</b> 버튼을 누르는 순간 스크린에 수상 사진과 상장 문구가 떠요.</p>
      <div class="thumbs">${a.candidates.map((c, i) => `
        <div class="thumb ${w === i ? 'is-on' : ''}">
          <button class="ph" type="button" data-zoom="${esc(c.src)}" data-cap="${esc(a.name)} · ${esc(c.caption)}" aria-label="${esc(c.caption)} 크게 보기"><img src="${esc(c.src)}" alt=""><span class="zi">${ZI}</span></button>
          <span>${esc(c.caption)}${w === i ? '<b>WINNER</b>' : `<button class="mini" data-act="p1win" data-v="${i}" type="button">수상 발표</button>`}</span></div>`).join('')}</div>
      <div class="row">${w != null ? `<button class="line-btn" data-act="p1clear" type="button">발표 취소 (다시 숨기기)</button>` : ''}${next}</div></div>` + citeHint(a);
}

function titlePanel() {
  const r = state.titleRound, ph = state.titlePhase, fin = state.finalists || [];
  const res = ph === 'result' ? state.titleResult : null;
  const tc = countBy(tvotes, fin.length);
  const ranked = fin.map((f, i) => ({ ...f, i, c: tc[i] })).sort((a, b) => b.c - a.c || a.i - b.i);
  const by = n => n ? ` <small class="by">${esc(n)}</small>` : '';
  const hint = ph === 'intro'
    ? '스크린에 제목학원 규칙이 떠 있어요. 설명이 끝나면 ① 제목 받기를 누르세요. 그때부터 ' + secText(TITLE_WRITE_SEC) + ' 타이머가 시작돼요.'
    : ph === 'write'
    ? '제목이 들어오는 대로 아래에 쌓여요. 부적절한 제목은 삭제해 주세요. 2개 이상 모이면 투표를 열 수 있어요.'
    : ph === 'voted'
      ? '투표가 마감됐어요. ③ 결과 발표를 누르세요. 더 받으려면 +10초.'
    : ph === 'vote'
      ? '들어온 제목 전부가 참석자 휴대폰에 투표 후보로 떠 있어요. 투표 중에는 새 제목을 받지 않아요. 충분히 모이면 ③ 결과 발표를 누르세요.'
      : '스크린에 베스트 제목이 발표됐어요. 다음 사진으로 넘어가거나 럭키드로우로 이동하세요.';
  return `<div class="sec"><span class="lbl">사진</span><div class="row">${TITLE_PHOTOS.map((p, i) => `
      <button class="line-btn ${i === r ? 'is-on' : ''}" data-act="tround" data-v="${i}" type="button">${p.label ? esc(p.label) : `사진 ${i + 1}`}</button>`).join('')}</div>
      <p class="hint">사진을 바꾸면 그 사진의 제목 접수부터 다시 시작해요.</p></div>
    <div class="sec"><span class="lbl">진행</span><div class="row">
      <button class="line-btn ${ph === 'intro' ? 'is-on' : ''}" data-act="tintro" type="button">⓪ 규칙 설명</button>
      <button class="line-btn ${ph === 'write' ? 'is-on' : ''}" data-act="twrite" type="button">① 제목 받기 (${secText(TITLE_WRITE_SEC)})</button>
      <button class="line-btn ${ph === 'vote' ? 'is-on' : ''}" data-act="topen" id="topenBtn" type="button" ${ph !== 'write' || titles.length < 2 || !writeMinPassed() ? 'disabled' : ''}>② 투표 열기 ${TITLE_VOTE_SEC}초 (제목 ${titles.length}개 전부)</button>
      <button class="gold-btn" data-act="tresult" type="button" ${ph !== 'vote' && ph !== 'voted' ? 'disabled' : ''}>③ 결과 발표</button></div>
      ${ph === 'result' && res && res.winners.length > 1 ? `<div class="row"><button class="gold-btn" data-act="tfinal" type="button">결승전 · 공동 1위 ${res.winners.length}개만 재투표 (${TITLE_VOTE_SEC}초)</button></div><p class="hint"><b>공동 1위예요.</b> 결승전을 누르면 이 제목들만 남기고 다시 투표해요.</p>` : ''}
      ${(ph === 'vote' || ph === 'voted') && state.titleVoteEnds ? `<div class="row"><span class="count" style="font-size:1.3rem">${ph === 'vote' ? `투표 남은 <b id="tvLeft">${leftText(state.titleVoteEnds)}</b>` : '투표 마감'}</span><button class="line-btn" data-act="tvmore" type="button">+10초</button></div>` : ''}
      ${ph === 'write' ? '<p class="hint" id="topenWait"></p>' : ''}
      ${ph === 'write' && state.titleEnds ? `<div class="row"><span class="count" style="font-size:1.4rem">남은 시간 <b id="tLeft">${leftText(state.titleEnds)}</b></span><button class="line-btn" data-act="tmore" type="button">+30초</button></div>` : ''}
      <p class="hint">${hint}</p>
      ${ph === 'vote' || ph === 'result' ? '<p class="hint">① 제목 받기로 돌아가면 이 사진의 투표는 지워지고, 투표를 다시 열 때 처음부터 다시 받아요.</p>' : ''}</div>
    ${ph === 'write'
      ? `<div class="sec"><span class="lbl">들어온 제목 · ${titles.length}개</span>
        ${titles.length ? `<div class="list">${titles.map(t => `
          <div class="item"><span class="t">${esc(t.text)}${by(t.name)}</span><span class="a">
            <button class="mini del" data-act="tdel" data-v="${esc(t.id)}" type="button">삭제</button></span></div>`).join('')}</div>`
          : '<p class="hint">아직 들어온 제목이 없어요.</p>'}</div>`
      : `<div class="sec"><span class="lbl">투표 현황 · 후보 ${fin.length}개 · 총 ${tvotes.length}표 · 많이 받은 순</span>
        <div class="list">${ranked.map(f => `
          <div class="item ${res && res.winners.includes(f.i) ? 'is-fin' : ''}"><span class="t">${f.i + 1}. ${esc(f.text)}${by(f.name)}</span><span class="a"><span class="count">${f.c}표</span></span></div>`).join('')}</div></div>`}`;
}

function luckyPanel() {
  const list = state.lucky || [];
  return `<div class="sec"><span class="lbl">티켓 번호 범위</span><div class="row">1번부터 <input id="luckyMax" type="number" min="1" max="999" value="${state.luckyMax || ''}" placeholder="예: 60"> 번까지</div>
      <p class="hint">나눠 준 VIP 티켓의 마지막 번호를 적어 주세요. 이미 뽑힌 번호는 다시 나오지 않아요.</p></div>
    <div class="sec"><span class="lbl">추첨</span><div class="row"><button class="gold-btn" data-act="draw" type="button" ${Date.now() < drawLockUntil ? 'disabled' : ''}>${Date.now() < drawLockUntil ? '추첨 중…' : '1명 추첨하기'}</button>
      ${list.length ? `<button class="line-btn" data-act="undraw" type="button">마지막 번호 취소</button><button class="line-btn" data-act="clearlucky" type="button">전체 다시</button>` : ''}</div>
      <p class="hint">누르면 스크린과 참석자 휴대폰에서 숫자가 5초간 굴러간 뒤 당첨 번호가 나와요. 그동안 추첨 버튼은 잠겨요.</p></div>
    <div class="sec"><span class="lbl">당첨 번호 · ${list.length}명</span><div class="balls">${list.map(n => `<span class="ball">${esc(n)}</span>`).join('') || '<p class="hint">아직 없어요.</p>'}</div></div>`;
}

function part2() {
  const a = AWARDS_PART2.find(x => x.id === state.voteAward);
  const pick = `<div class="sec"><span class="lbl">발표할 상</span><div class="row"><button class="line-btn ${!state.voteAward ? 'is-on' : ''}" data-act="vintro" type="button">⓪ 투표 방법 설명</button>${AWARDS_PART2.map(x => `
      <button class="line-btn ${x.id === state.voteAward ? 'is-on' : ''}" data-act="vaward" data-v="${esc(x.id)}" type="button">${x.special ? '★ ' : ''}${x.rehearsal ? '🧪 ' : ''}${esc(x.name)}</button>`).join('')}</div></div>`;
  if (!a) return pick + '<p class="hint">스크린에 <b>현장 투표 방법</b>이 떠 있어요. 설명이 끝나면 첫 번째 상을 고르세요. 상을 고르면 후보 사진이 먼저 뜨고, 투표는 ① 투표 열기를 눌러야 시작돼요.</p>';
  const idx = AWARDS_PART2.findIndex(x => x.id === a.id);
  const next = AWARDS_PART2[idx + 1] && !AWARDS_PART2[idx + 1].rehearsal ? `<button class="gold-btn" data-act="vaward" data-v="${esc(AWARDS_PART2[idx + 1].id)}" type="button">다음 상으로 →</button>` : '';
  if (a.special) return pick + `<div class="sec"><span class="lbl">특별상 · 투표 없음 · 받는 분: ${esc((a.recipients || []).join(', ') || a.recipientNote || '')}</span>
      <div class="row">${state.cite ? `<button class="line-btn" data-act="uncite" type="button">발표 취소 (다시 숨기기)</button>` : `<button class="gold-btn" data-act="cite" type="button">수상 발표</button>`}${next}</div>
      <p class="hint">발표 전에는 상 이름만 보여요. 수상 발표를 누르면 받는 분과 상장 문구가 스크린과 휴대폰에 떠요.</p></div>` + citeHint(a);
  const counts = countBy(votes, a.candidates.length);
  const res = state.voteResult && state.voteResult.award === a.id ? state.voteResult : null;
  return pick + `<div class="sec"><span class="lbl">실시간 집계 · 사회자에게만 보여요 · 총 ${votes.length}표</span>
      <div class="thumbs">${finalCands(a, state).map(([c, i]) => `<div class="thumb ${res && res.winners.includes(i) ? 'is-on' : ''}"><button class="ph" type="button" data-zoom="${esc(c.src)}" data-cap="${esc(a.name)} · 후보 ${esc(c.caption)}" aria-label="후보 ${esc(c.caption)} 크게 보기"><img src="${esc(c.src)}" alt=""><span class="zi">${ZI}</span></button><span>${esc(c.caption)}<b>${counts[i]}표</b></span></div>`).join('')}</div></div>
    <div class="sec"><span class="lbl">진행</span><div class="row">
      <button class="line-btn ${state.voteOpen ? 'is-on' : ''}" data-act="vopen" type="button" ${state.voteOpen || res ? 'disabled' : ''}>① 투표 열기 (${VOTE_SEC}초)</button>
      <button class="line-btn" data-act="vclose" type="button" ${!state.voteOpen ? 'disabled' : ''}>② 투표 마감</button>
      ${!res && state.voteEnds ? `<span class="count" style="font-size:1.3rem">${state.voteOpen ? `남은 <b id="vLeft">${leftText(state.voteEnds)}</b>` : '투표 마감'}</span><button class="line-btn" data-act="vmore" type="button">+10초</button>` : ''}
      <button class="gold-btn" data-act="vresult" type="button" ${res || !votes.length ? 'disabled' : ''}>③ 결과 발표</button>
      <button class="${state.cite ? 'line-btn is-on' : 'gold-btn'}" data-act="${state.cite ? 'uncite' : 'cite'}" type="button" ${res ? '' : 'disabled'}>④ ${state.cite ? '득표율 다시 보기' : '상장 문구 보기'}</button>
      ${res ? `<button class="line-btn" data-act="vhide" type="button">발표 취소</button>` : ''}
      ${res ? next : ''}</div>
      ${res && res.winners.length > 1 ? `<div class="row"><button class="gold-btn" data-act="vfinal" type="button">결승전 · 공동 1위 ${res.winners.length}개만 재투표 (${VOTE_SEC}초)</button></div>` : ''}
      <p class="hint">결과 발표를 누르면 투표가 자동으로 마감되고 수상작만 공개돼요. 득표수는 사회자 화면에서만 보여요. 이어서 ④를 누르면 수상 사진과 상장 문구가 떠요.${res && res.winners.length > 1 ? ' <b>동점이라 공동 수상으로 표시됐어요.</b>' : ''}</p></div>` + citeHint(a);
}

// ---------- 조작 ----------
async function act(name, v) {
  const fin = state?.finalists || [];
  switch (name) {
    case 'login': return googleSignIn().catch(e => toast(e.code === 'auth/popup-blocked' ? '팝업이 막혔어요. 팝업을 허용해 주세요.' : '로그인하지 못했어요'));
    case 'logout': return logout();
    case 'init': return setDoc(stateRef(), DEFAULT_STATE);
    case 'stage': return setState(v === 'opening' ? { stage: v, openingStep: 0 } : v === 'closing' ? { stage: v, closingStep: 0 } : v === 'part2' && state.stage !== 'part2' && !state.voteResult ? { stage: v, voteAward: '' } : { stage: v });
    case 'cstep': return setState({ closingStep: +v, guidePage: 0 });
    case 'gpage': return setState({ guidePage: Math.max(0, Math.min(EXHIBITION_PAGES.length - 1, +v)) });
    case 'ostep': return setState({ openingStep: +v });
    case 'film': return setState({ film: { type: v, seq: Date.now() } });
    case 'p1award': return setState({ part1Award: +v, part1Winner: null });
    case 'p1win': return setState({ part1Winner: +v });
    case 'p1clear': return setState({ part1Winner: null });
    case 'tround': return setState({ titleRound: +v, titlePhase: 'write', titleEnds: Date.now() + TITLE_WRITE_SEC * 1000, titleFinal: false, finalists: [], titleResult: null });
    case 'tintro': return setState({ titlePhase: 'intro', finalists: [], titleResult: null });
    case 'twrite': return setState({ titlePhase: 'write', titleEnds: Date.now() + TITLE_WRITE_SEC * 1000, titleFinal: false, finalists: [], titleResult: null });
    case 'tvmore': return setState({ titlePhase: 'vote', titleVoteEnds: Math.max(state.titleVoteEnds || 0, Date.now()) + 10000 });
    case 'tmore': return setState({ titleEnds: Math.max(state.titleEnds || 0, Date.now()) + 30000 });
    case 'topen': {
      // 이 사진의 이전 투표를 지우고, 들어온 제목 전부를 투표 후보로 고정
      const r = state.titleRound;
      const old = await getDocs(query(collection(db, 'titleVotes'), where('round', '==', r)));
      for (let i = 0; i < old.docs.length; i += 400) {
        const bt = writeBatch(db); old.docs.slice(i, i + 400).forEach(d => bt.delete(d.ref)); await bt.commit();
      }
      return setState({ titlePhase: 'vote', titleFinal: false, titleVoteEnds: Date.now() + TITLE_VOTE_SEC * 1000, titleResult: null, finalists: titles.map(t => ({ id: t.id, text: t.text, name: t.name || '' })) });
    }
    case 'tresult': { const c = countBy(tvotes, fin.length); return setState({ titlePhase: 'result', titleResult: { counts: c, winners: winnersOf(c) } }); }
    case 'tdel': return deleteDoc(doc(db, 'titles', v));
    case 'draw': {
      const max = parseInt(app.querySelector('#luckyMax')?.value, 10);
      if (!max || max < 1) return toast('티켓 마지막 번호를 먼저 적어 주세요');
      const pool = []; for (let n = 1; n <= max; n++) if (!state.lucky.includes(n)) pool.push(n);
      if (!pool.length) return toast('모든 번호를 이미 뽑았어요');
      const pickN = pool[crypto.getRandomValues(new Uint32Array(1))[0] % pool.length];
      drawLockUntil = Date.now() + LUCKY_ROLL_MS + 300;
      setTimeout(render, LUCKY_ROLL_MS + 400);
      return setState({ lucky: [...state.lucky, pickN], luckyMax: max });
    }
    case 'undraw': return setState({ lucky: state.lucky.slice(0, -1) });
    case 'clearlucky': return setState({ lucky: [] });
    case 'vintro': return setState({ voteAward: '', voteOpen: false, voteResult: null, cite: false, voteFinal: null });
    case 'vaward': return setState({ voteAward: v, voteOpen: false, voteResult: null, cite: false, voteFinal: null });
    case 'tfinal': {
      // 공동 1위 제목만 남기고 이 사진의 투표를 지운 뒤 결승 투표
      const r = state.titleRound, w = (state.titleResult && state.titleResult.winners) || [];
      if (w.length < 2) return;
      await clearVotes('titleVotes', 'round', r);
      return setState({ titlePhase: 'vote', titleFinal: true, titleResult: null, titleVoteEnds: Date.now() + TITLE_VOTE_SEC * 1000, finalists: w.map(i => fin[i]) });
    }
    case 'vfinal': {
      const a = AWARDS_PART2.find(x => x.id === state.voteAward), w = (state.voteResult && state.voteResult.winners) || [];
      if (!a || w.length < 2) return;
      await clearVotes('votes', 'award', a.id);
      return setState({ voteFinal: { award: a.id, idx: w }, voteResult: null, cite: false, voteOpen: true, voteEnds: Date.now() + VOTE_SEC * 1000 });
    }
    case 'cite': return setState({ cite: true });
    case 'uncite': return setState({ cite: false });
    case 'vopen': return setState({ voteOpen: true, voteEnds: Date.now() + VOTE_SEC * 1000 });
    case 'vclose': return setState({ voteOpen: false, voteEnds: 0 });
    case 'vmore': return setState({ voteOpen: true, voteEnds: Math.max(state.voteEnds || 0, Date.now()) + 10000 });
    case 'vresult': {
      const a = AWARDS_PART2.find(x => x.id === state.voteAward);
      const c = countBy(votes, a.candidates.length);
      return setState({ voteOpen: false, voteResult: { award: a.id, counts: c, winners: winnersOf(c) } });
    }
    case 'vhide': return setState({ voteResult: null, cite: false });
    case 'reset': confirmReset = true; return render();
    case 'reset-cancel': confirmReset = false; return render();
    case 'reset-go': {
      confirmReset = false;
      for (const col of ['titles', 'titleVotes', 'votes']) {
        const snap = await getDocs(collection(db, col));
        for (let i = 0; i < snap.docs.length; i += 400) {
          const b = writeBatch(db); snap.docs.slice(i, i + 400).forEach(d => b.delete(d.ref)); await b.commit();
        }
      }
      await setDoc(stateRef(), DEFAULT_STATE);
      return toast('리허설 데이터를 모두 지웠어요');
    }
  }
}

app.addEventListener('click', handle);
who.addEventListener('click', handle);
async function handle(e) {
  const b = e.target.closest('[data-act]');
  if (!b || b.disabled || busy) return;
  busy = true;
  try { await act(b.dataset.act, b.dataset.v); }
  catch (err) {
    toast(err?.code === 'permission-denied' ? '권한이 없어요. 사회자 계정으로 로그인했는지 확인해 주세요.' : '저장하지 못했어요. 다시 눌러 주세요.');
  } finally { busy = false; }
}

// 제목학원 남은 시간 표시
setInterval(() => { const el = document.getElementById('tLeft'); if (el && state?.titleEnds) el.textContent = leftText(state.titleEnds); }, 500);

// 2부 투표 타이머: 시간이 끝나면 자동 마감 (사회자 화면이 열려 있을 때)
let autoClosing = false;
setInterval(() => {
  const el = document.getElementById('vLeft'); if (el && state?.voteEnds) el.textContent = leftText(state.voteEnds);
  if (user && state?.stage === 'part2' && state.voteOpen && state.voteEnds && Date.now() >= state.voteEnds && !autoClosing) {
    autoClosing = true;
    setState({ voteOpen: false }).catch(() => {}).finally(() => { autoClosing = false; });
  }
  const tv = document.getElementById('tvLeft'); if (tv && state?.titleVoteEnds) tv.textContent = leftText(state.titleVoteEnds);
  if (user && state?.stage === 'title' && state.titlePhase === 'vote' && state.titleVoteEnds && Date.now() >= state.titleVoteEnds && !autoClosing) {
    autoClosing = true;
    setState({ titlePhase: 'voted' }).catch(() => {}).finally(() => { autoClosing = false; });
  }
}, 250);

async function clearVotes(col, field, value) {
  const old = await getDocs(query(collection(db, col), where(field, '==', value)));
  for (let i = 0; i < old.docs.length; i += 400) {
    const bt = writeBatch(db); old.docs.slice(i, i + 400).forEach(d => bt.delete(d.ref)); await bt.commit();
  }
}
// 제목 받기 시작 후 최소 시간이 지나야 투표 열기 가능
function writeMinPassed() {
  if (!state?.titleEnds) return true;
  return Date.now() >= state.titleEnds - (TITLE_WRITE_SEC - TITLE_MIN_WRITE_SEC) * 1000;
}
setInterval(() => {
  const b = document.getElementById('topenBtn');
  if (b && state?.titlePhase === 'write' && b.disabled && titles.length >= 2 && writeMinPassed()) b.disabled = false;
  const h = document.getElementById('topenWait');
  if (h) { const left = Math.ceil((state.titleEnds - (TITLE_WRITE_SEC - TITLE_MIN_WRITE_SEC) * 1000 - Date.now()) / 1000); h.textContent = left > 0 ? `투표 열기는 ${left}초 뒤부터 가능해요` : ''; }
}, 300);
