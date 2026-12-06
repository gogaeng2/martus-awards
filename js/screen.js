// 프로젝터 스크린: 사회자 화면의 조작을 따라 자동으로 바뀝니다. 읽기 전용.
import { db, ensureAnon, onSnapshot, collection, query, where, stateRef } from './fb.js?v=20261206a';
import {
  AWARDS_PART1, AWARDS_PART2, TITLE_PHOTOS, DEFAULT_STATE, GUEST_URL, EXHIBITION_URL, EXHIBITION_GUIDE, LUCKY_ROLL_MS, FILM, OPENING, PROGRAM, NOTICES, PHONE_TIPS, openingPage, secText, finalCands, stageOf, esc, lines, leftText, TITLE_WRITE_SEC, VOTE_SEC, TITLE_VOTE_SEC, TITLE_PRIZE
} from './content.js?v=20261206a';

const main = document.getElementById('main');
const nowEl = document.getElementById('now');
let state = null, layout = '', subs = {};
let titles = [], tvotes = [], votes = [];
const wall = { seen: new Map(), queue: [], busy: false };
let luckyShown = 0, rollTimer = null;

ensureAnon().then(() => {
  onSnapshot(stateRef(), snap => {
    state = { ...DEFAULT_STATE, ...(snap.data() || {}) };
    apply();
  }, () => { main.innerHTML = '<div class="center"><p class="h1">시상식장이 아직 열리지 않았어요</p><p class="sub">사회자 화면에서 시상식장을 열어 주세요.</p></div>'; });
}).catch(() => { main.innerHTML = '<div class="center"><p class="h1">연결하지 못했어요</p><p class="sub">인터넷 연결을 확인하고 새로고침해 주세요.</p></div>'; });

// ---------- 필요한 데이터만 구독 ----------
function apply() {
  const want = {};
  if (state.stage === 'title') {
    const r = state.titleRound;
    want['t' + r] = () => onSnapshot(query(collection(db, 'titles'), where('round', '==', r)), s => {
      titles = s.docs.map(d => ({ id: d.id, ...d.data() })); update();
    });
    if (state.titlePhase !== 'write') want['tv' + r] = () => onSnapshot(query(collection(db, 'titleVotes'), where('round', '==', r)), s => {
      tvotes = s.docs.map(d => d.data()); update();
    });
  }
  if (state.stage === 'part2' && state.voteAward) {
    const a = state.voteAward;
    want['v' + a] = () => onSnapshot(query(collection(db, 'votes'), where('award', '==', a)), s => {
      votes = s.docs.map(d => d.data()); update();
    });
  }
  for (const k of Object.keys(subs)) if (!(k in want)) {
    subs[k](); delete subs[k];
    if (k[0] === 't' && k[1] !== 'v') { titles = []; resetWall(); }
    if (k.startsWith('tv')) tvotes = [];
    if (k[0] === 'v') votes = [];
  }
  for (const k of Object.keys(want)) if (!subs[k]) subs[k] = want[k]();

  const key = JSON.stringify([state.stage, state.openingStep, state.part1Award, state.part1Winner, state.titleRound, state.titlePhase, state.titleEnds, state.titleVoteEnds,
    state.finalists, state.titleResult, state.voteAward, state.voteOpen, state.voteResult, state.cite, state.voteEnds, state.voteFinal, state.titleFinal, state.closingStep]);
  if (key !== layout) { layout = key; draw(); }
  update();
  handleFilm();
  soundBtn.hidden = soundOn || !FILM.src || !['waiting', 'opening'].includes(state.stage);
}

// ---------- 축전 영상: 사회자 화면의 재생/일시정지/처음부터 명령을 따라감 ----------
let filmReady = false, filmSeq = 0;
function handleFilm() {
  const cmd = state.film;
  if (!filmReady) { filmReady = true; filmSeq = cmd ? cmd.seq : 0; return; } // 새로고침 직후 예전 명령은 무시
  if (!cmd || cmd.seq === filmSeq) return;
  filmSeq = cmd.seq;
  const box = document.getElementById('film'), v = document.getElementById('filmVideo');
  if (!box || !v) return;
  v.onended = () => box.classList.remove('started');
  const play = () => { box.classList.add('started'); return v.play().catch(() => { v.muted = true; showSound(true); return v.play().catch(() => {}); }); };
  if (cmd.type === 'play') play();
  else if (cmd.type === 'pause') v.pause();
  else if (cmd.type === 'restart') { v.currentTime = 0; play(); }
}

// 브라우저는 사람이 한 번도 누르지 않은 페이지에서 소리 있는 재생을 막아요 → 행사 전 한 번 클릭
const soundBtn = document.createElement('button');
soundBtn.type = 'button'; soundBtn.className = 'sound-btn';
soundBtn.textContent = '소리 켜기 · 행사 전 한 번 클릭';
document.body.appendChild(soundBtn);
function showSound(force) { soundOn = false; soundBtn.hidden = false; if (force) soundBtn.textContent = '화면을 한 번 클릭하면 소리가 나와요'; }
let soundOn = false;
document.addEventListener('pointerdown', () => {
  soundOn = true; soundBtn.hidden = true;
  const v = document.getElementById('filmVideo'); if (v) v.muted = false;
});
if (!FILM.src) soundBtn.hidden = true;

// ---------- 무대 그리기 ----------
function draw() {
  const s = stageOf(state.stage);
  nowEl.textContent = s.en;
  resetWall();
  luckyShown = -1;
  let html = '';
  switch (state.stage) {
    case 'waiting':
      html = `<div class="welcome">
        <div class="center"><div class="eyebrow">2026 Media Team</div><h1 class="word">MARTUS<small>Awards</small></h1><span class="live">곧 시작합니다</span></div>
        <div class="qr-box"><div class="qr" id="qr"></div><p>휴대폰 카메라로 찍고<br>시상식장에 입장하세요</p><small>gogaeng2.github.io/martus-awards</small></div>
      </div>`;
      break;
    case 'opening': {
      const step = openingPage(state.openingStep);
      const names = (label, list) => list.length ? `<div class="names"><span class="nl">${label}</span>${list.map(n => `<span class="nm">${esc(n)}</span>`).join('')}</div>` : '';
      if (step === 1) {
        html = `<div class="program"><div class="center" style="gap:1.4vmin"><div class="eyebrow">Order of Ceremony</div><h1 class="h1">오늘의 식순</h1></div>
          <ol class="prog">${PROGRAM.map((p, i) => `<li><span class="pn">${i + 1}</span><div><b>${esc(p.ko)}</b><i>${esc(p.en)}</i><small>${p.items.map(esc).join(' · ')}</small></div></li>`).join('')}</ol></div>`;
      } else if (step === 4) {
        html = `<div class="program"><div class="center" style="gap:1.4vmin"><div class="eyebrow">Phone Check</div><h1 class="h1">휴대폰 화면이 멈춰 보인다면</h1><p class="sub">사진이 흐르지 않거나 숫자가 안 움직이면 이 설정을 꺼 주세요</p></div>
          <div class="tips">${PHONE_TIPS.map(t => `<div class="tip"><b>${esc(t.os)}</b><div class="path">${t.path.map(esc).join('<i>›</i>')}</div><div class="act">${esc(t.action)}</div></div>`).join('')}</div>
          <p class="sub">설정을 바꾼 뒤 시상식장 화면을 새로고침해 주세요</p></div>`;
      } else if (step === 3) {
        html = `<div class="program"><div class="center" style="gap:1.4vmin"><div class="eyebrow">Before We Begin</div><h1 class="h1">본식에 앞서</h1></div>
          <ol class="prog notice">${NOTICES.map((n, i) => `<li><span class="pn">${i + 1}</span><div><b>${esc(n.title)}</b>${n.text ? `<small>${esc(n.text)}</small>` : ''}</div></li>`).join('')}</ol></div>`;
      } else if (step === 2) {
        const intro = `<div class="center open-hero film-intro" style="gap:4.2vmin"><div class="eyebrow">Congratulatory Film</div><h1 class="h1" style="font-size:9vmin">축전 영상</h1><div class="rule"></div><p class="sub" style="line-height:1.8">마르투스를 위해 보내 주신 축하 메시지를 함께 보겠습니다</p></div>`;
        html = FILM.src ? `<div class="film" id="film">${intro}<video id="filmVideo" src="${esc(FILM.src)}" preload="auto" playsinline></video></div>` : intro;
      } else {
        html = `<div class="center open-hero"><div class="eyebrow">Opening Ceremony</div><h1 class="word">MARTUS<small>Awards</small></h1><div class="rule"></div>
          <p class="h1" style="font-size:5.2vmin">개회를 선언합니다</p>
          <div class="names-wrap">${names('사회', OPENING.HOSTS)}${names('내빈', OPENING.GUESTS)}${names('미디어팀', OPENING.TEAM || [])}</div></div>`;
      }
      break;
    }
    case 'part1': {
      const a = AWARDS_PART1[state.part1Award] || AWARDS_PART1[0];
      const w = state.part1Winner;
      if (a.special) { html = specialView(a, 'Part I · 특별상', w != null); break; }
      if (w != null) { html = citeView(a, 'Part I · 미디어팀 선정', [w]); break; }
      html = `<div class="award">
        <div class="award-head"><div class="eyebrow">Part I · 미디어팀 선정</div><h1 class="h1">${esc(a.name)}</h1></div>
        <div class="trio" style="grid-template-columns:repeat(${a.candidates.length},minmax(0,1fr))">${a.candidates.map(c => `
          <figure class="cand"><div class="ph">${slides(c)}</div><figcaption>${esc(c.caption)}</figcaption></figure>`).join('')}</div>
        <div class="foot"><span class="live">수상작 발표</span></div></div>`;
      break;
    }
    case 'title':
      html = drawTitle();
      break;
    case 'lucky':
      html = `<div class="center"><div class="eyebrow">Lucky Draw</div><h1 class="h1">럭키드로우</h1><div class="balls" id="balls"></div><p class="sub" id="luckySub">VIP 티켓의 번호를 확인해 주세요</p></div>`;
      break;
    case 'part2': {
      const a = AWARDS_PART2.find(x => x.id === state.voteAward);
      if (!a) { html = `<div class="center open-hero" style="gap:3vmin"><div class="eyebrow">Part II</div><h1 class="h1" style="font-size:8vmin">현장 투표 시상</h1><div class="rule"></div>
        <ol class="prog notice tintro">
          <li><span class="pn">1</span><div><b>후보 사진을 먼저 공개</b><small>상마다 후보 사진을 소개해 드려요</small></div></li>
          <li><span class="pn">2</span><div><b>투표 시간 ${VOTE_SEC}초!</b><small>휴대폰에서 마음에 드는 사진을 눌러 주세요</small></div></li>
          <li><span class="pn">3</span><div><b>한 사람당 한 표</b><small>마감 전까지는 몇 번이든 바꿀 수 있어요</small></div></li>
          <li><span class="pn">4</span><div><b>수상작만 발표해요</b><small>득표수는 공개하지 않아요 · 공동 1위면 결승전!</small></div></li>
        </ol><p class="sub">휴대폰 시상식장 화면을 켜 두세요</p></div>`; break; }
      if (a.special) { html = specialView(a, 'Part II · 특별상', !!state.cite); break; }
      const res = state.voteResult && state.voteResult.award === a.id ? state.voteResult : null;
      if (res && state.cite && res.winners.length) { html = citeView(a, 'Part II · 현장 투표', res.winners); break; }
      const total = res ? res.counts.reduce((x, y) => x + y, 0) : 0;
      html = `<div class="award">
        <div class="award-head"><div class="eyebrow">Part II · 현장 투표${state.voteFinal && state.voteFinal.award === a.id ? ' · 결승전' : ''}</div><h1 class="h1">${esc(a.name)}</h1>${state.voteFinal && state.voteFinal.award === a.id && !res ? '<span class="live">공동 1위 결승전 · 다시 투표해 주세요</span>' : ''}</div>
        <div class="trio ${res ? 'revealed' : ''}" style="grid-template-columns:repeat(${finalCands(a, state).length},minmax(0,1fr))">${finalCands(a, state).map(([c, i]) => {
          const win = res && res.winners.includes(i);
          return `<figure class="cand ${win ? 'win' : ''}">
            <div class="ph"><img src="${esc(c.src)}" alt=""></div><figcaption>${esc(c.caption)}</figcaption>
            </figure>`; }).join('')}</div>
        <div class="foot">${res ? `<span>수상을 축하합니다!</span>` : state.voteOpen ? '<span class="vleft" id="vLeft"></span><span class="live">투표 진행 중</span><span>지금 휴대폰으로 투표해 주세요 · <b id="vcount">0</b>표</span>' : '<span>투표가 곧 시작됩니다</span>'}</div></div>`;
      break;
    }
    case 'closing': {
      const thanks = `<div class="center open-hero"><div class="eyebrow">Thank you</div><h1 class="word">MARTUS<small>Awards</small></h1><div class="rule"></div><p class="h1" style="font-size:4.4vmin;line-height:1.55">마르투스의 모든 순간이<br>하나님의 때 안에서 아름다웠습니다</p><p class="verse" style="margin-top:1.6vmin">2026 MEDIA TEAM</p></div>`;
      if (EXHIBITION_URL && state.closingStep === 1) {
        const G = EXHIBITION_GUIDE;
        html = `<div class="exh"><div class="exh-left"><div class="eyebrow">Online Exhibition</div><h1 class="h1">온라인 전시관 <span>‘${esc(G.title)}’</span></h1>
          <ol class="exh-steps">${G.steps.map((x, i) => `<li><span class="pn">${i + 1}</span><div><b>${esc(x.t)}</b><small>${esc(x.d)}</small></div></li>`).join('')}</ol>
          <ul class="exh-can">${G.can.map(c => `<li>✓ ${esc(c)}</li>`).join('')}</ul>
          <p class="sub" style="font-size:2vmin">${esc(G.tip)}</p></div>
          <div class="qr-box"><div class="qr" id="qr" data-url="${esc(EXHIBITION_URL)}"></div><p>휴대폰 카메라로 비추면<br>바로 열려요</p><small>${esc(EXHIBITION_URL.replace(/^https:\/\//, ''))}</small></div></div>`;
        break;
      }
      html = EXHIBITION_URL
        ? `<div class="welcome">${thanks}<div class="qr-box"><div class="qr" id="qr" data-url="${esc(EXHIBITION_URL)}"></div><p>온라인 전시관에서<br>올해의 사진을 더 만나 보세요</p><small>팸톡에도 링크를 공유해 드려요</small></div></div>`
        : thanks;
      break;
    }
  }
  main.innerHTML = html;

  const qr = document.getElementById('qr');
  if (qr && window.qrcode) { const q = window.qrcode(0, 'M'); q.addData(qr.dataset.url || GUEST_URL); q.make(); qr.innerHTML = q.createSvgTag({ cellSize: 8, margin: 0, scalable: true }); }
  requestAnimationFrame(fitCites);
  document.fonts?.ready.then(fitCites);
  requestAnimationFrame(() => requestAnimationFrame(() =>
    main.querySelectorAll('.meter b').forEach(b => { b.style.width = b.dataset.w + '%'; })));
  // 투표 후보가 화면보다 많으면 천천히 위로 흐르게
  requestAnimationFrame(() => {
    const view = document.getElementById('finView');
    if (!view) return;
    const track = view.firstElementChild, grid = track.firstElementChild;
    if (grid.scrollHeight <= view.clientHeight) return;
    track.appendChild(grid.cloneNode(true));
    track.style.setProperty('--dur', Math.max(12, grid.offsetHeight / 28) + 's');
    view.classList.add('scrolling');
  });
}

// 수상 발표: 수상 사진 + 상장 문구
function citeView(a, eyebrow, winners) {
  const ws = winners.map(i => a.candidates[i]).filter(Boolean);
  return `<div class="cite-wrap">
    <div class="cite"><div class="eyebrow">${esc(eyebrow)}</div><h1 class="h1">${esc(a.name)}</h1></div>
    ${`<div class="cite-photos n${ws.length}">${ws.map(c => `<figure><div class="ph">${slides(c)}</div><figcaption>${esc(c.caption)}</figcaption></figure>`).join('')}</div>`}
    <div class="cite"><p class="cite-text">${lines(a.citation)}</p><p class="cite-sign">2026 MARTUS Awards · 미디어팀</p></div></div>`;
}
// 특별상: 발표 전에는 상 이름만, 발표하면 받는 분과 상장 문구
function specialView(a, eyebrow, shown) {
  const who = (a.recipients || []).length ? `<div class="names">${a.recipients.map(n => `<span class="nm">${esc(n)}</span>`).join('')}</div>` : (a.recipientNote ? `<p class="sub">${esc(a.recipientNote)}</p>` : '');
  if (!shown) return `<div class="center open-hero"><div class="eyebrow">${esc(eyebrow)}</div><h1 class="h1" style="font-size:7vmin">${esc(a.name)}</h1><div class="rule"></div><span class="live">곧 발표합니다</span></div>`;
  if (a.gallery && a.gallery.length) {
    const strip = a.gallery.map(src => `<img src="${esc(src)}" alt="">`).join('');
    return `<div class="gal-wrap"><div class="center" style="gap:1.2vmin"><div class="eyebrow">${esc(eyebrow)}</div><h1 class="h1" style="font-size:5.4vmin">${esc(a.name)}</h1><p class="gal-note">${esc(a.recipientNote || '')}</p></div>
      <div class="marquee" style="--n:${a.gallery.length}"><div class="track">${strip}${strip}</div></div>
      <p class="cite-text gal-cite">${lines(a.citation)}</p></div>`;
  }
  if (a.photos && a.photos.length) {
    return `<div class="gal-wrap"><div class="center" style="gap:1.2vmin"><div class="eyebrow">${esc(eyebrow)}</div><h1 class="h1" style="font-size:5.4vmin">${esc(a.name)}</h1>${who}</div>
      <div class="sp-photos">${a.photos.map(src => `<img src="${esc(src)}" alt="">`).join('')}</div>
      <p class="cite-text gal-cite">${lines(a.citation)}</p></div>`;
  }
  return `<div class="center open-hero special"><div class="eyebrow">${esc(eyebrow)}</div><h1 class="h1" style="font-size:6.4vmin">${esc(a.name)}</h1>${who}<div class="rule"></div>
    <p class="cite-text">${lines(a.citation)}</p><p class="cite-sign">2026 MARTUS Awards · 미디어팀</p></div>`;
}

// 상장 문구: 문장이 한 줄에 다 들어가도록 글자 크기를 줄임
function fitCites() {
  main.querySelectorAll('.cite-text').forEach(box => {
    const vmin = Math.min(innerWidth, innerHeight) / 100;
    let size = 2.45;
    box.style.fontSize = size + 'vmin';
    const over = () => [...box.querySelectorAll('.sl')].some(s => s.scrollWidth > box.clientWidth + 1);
    while (over() && size > 1.5) { size -= .05; box.style.fontSize = size + 'vmin'; }
  });
}
addEventListener('resize', fitCites);

// 후보 사진이 여러 장이면 한 칸 안에서 차례로 바뀜
function slides(c) {
  const g = c.gallery && c.gallery.length ? c.gallery : [c.src];
  return `<div class="slides">${g.map((x, i) => `<img class="sl-img${i ? '' : ' on'}" src="${esc(x)}" alt="">`).join('')}</div>`;
}

function drawTitle() {
  if (state.titlePhase === 'intro') {
    return `<div class="center open-hero" style="gap:3vmin"><div class="eyebrow">Intermission</div><h1 class="h1" style="font-size:8vmin">마르투스 제목학원</h1><div class="rule"></div>
      <ol class="prog notice tintro">
        <li><span class="pn">1</span><div><b>스크린 사진을 보고</b><small>휴대폰 시상식장 화면에 닉네임과 제목을 적어 주세요</small></div></li>
        <li><span class="pn">2</span><div><b>제한 시간 ${secText(TITLE_WRITE_SEC)}</b><small>제목은 사진마다 한 사람당 하나, 다시 내면 수정돼요</small></div></li>
        <li><span class="pn">3</span><div><b>들어온 제목 모두 투표</b><small>가장 마음에 드는 제목에 한 표씩</small></div></li>
        <li><span class="pn">4</span><div><b>베스트 제목 발표!</b><small>모두가 웃을 수 있는 제목으로 부탁해요</small></div></li>
      </ol><p class="prize">🎁 베스트 제목 선정자에게 <b>${esc(TITLE_PRIZE)}</b></p><ol hidden>
      </ol></div>`;
  }
  const r = state.titleRound;
  const photo = TITLE_PHOTOS[r] || TITLE_PHOTOS[0];
  const left = `<div class="title-photo"><div class="ph"><img src="${esc(photo.src)}" alt=""></div>
    <div class="cap"><span class="eyebrow">Martus 제목학원 · ${photo.label ? esc(photo.label) : `사진 ${r + 1}`}</span></div></div>`;
  let right = '';
  if (state.titlePhase === 'write') {
    right = `<div class="title-side"><span class="live">제목 접수 중</span><div class="tleft" id="tLeft">${state.titleEnds ? leftText(state.titleEnds) : ''}</div><h1 class="h1">이 사진의 제목은?</h1>
      <p class="sub">휴대폰에서 제목을 등록해 주세요 · <b style="color:var(--gold)" id="tcount">0</b>개</p><div class="wall" id="wall"></div></div>`;
  } else {
    const fin = state.finalists || [];
    const res = state.titlePhase === 'result' ? state.titleResult : null;
    const by = n => n ? `<small class="by">${esc(n)}</small>` : '';
    if (!res) {
      right = `<div class="title-side">${state.titlePhase === 'vote' ? `<span class="live">${state.titleFinal ? '공동 1위 결승전 투표 중' : '베스트 제목 투표 중'}</span><div class="tleft" id="tvLeft"></div><h1 class="h1">휴대폰으로 투표해 주세요</h1>` : `<span class="live">투표 마감</span><h1 class="h1">곧 결과를 발표합니다</h1>`}
        <p class="sub">후보 ${fin.length}개 · 총 <b style="color:var(--gold)" id="tvcount">0</b>표</p>
        <div class="fin-view" id="finView"><div class="track"><div class="finals grid">${fin.map((f, i) => `
          <div class="fin"><span class="n">${i + 1}</span><span>${esc(f.text)}${by(f.name)}</span></div>`).join('')}</div></div></div></div>`;
    } else {
      // 결과: 많이 받은 순 상위 3개 (공동 1위는 모두)
      const c = res.counts;
      const order = fin.map((f, i) => i).sort((x, y) => c[y] - c[x] || x - y);
      const top = order.filter((i, k) => c[i] > 0 && (k < 3 || res.winners.includes(i)));
      const total = c.reduce((x, y) => x + y, 0);
      right = `<div class="title-side"><span class="live">결과 발표</span><h1 class="h1">베스트 제목</h1><p class="prize sm">🎁 선정자에게 ${esc(TITLE_PRIZE)}</p>
        <div class="finals revealed">${top.map(i => `
          <div class="fin ${res.winners.includes(i) ? 'win' : ''}"><span class="n">${1 + c.filter(x => x > c[i]).length}위</span><span>${esc(fin[i].text)}${by(fin[i].name)}</span><span class="c">${c[i]}표</span></div>`).join('') || '<p class="sub">투표가 없었어요</p>'}</div>
        <p class="sub">후보 ${fin.length}개 · 총 ${total}표</p></div>`;
    }
  }
  return `<div class="title-wrap">${left}${right}</div>`;
}

// ---------- 실시간으로 바뀌는 부분 ----------
function update() {
  if (!state) return;
  const vc = document.getElementById('vcount'); if (vc) vc.textContent = votes.length;
  const tvc = document.getElementById('tvcount'); if (tvc) tvc.textContent = tvotes.length;
  const tc = document.getElementById('tcount'); if (tc) tc.textContent = titles.length;
  const wallEl = document.getElementById('wall');
  if (wallEl) { wallEl.classList.toggle('dense', titles.length > 10); updateWall(); }
  if (document.getElementById('balls')) updateLucky();
}

function resetWall() { wall.seen.clear(); wall.queue = []; }

function updateWall() {
  const el = document.getElementById('wall');
  const sorted = [...titles].sort((a, b) => (a.at?.toMillis?.() ?? 9e15) - (b.at?.toMillis?.() ?? 9e15));
  const ids = new Set(sorted.map(t => t.id));
  for (const [id, node] of wall.seen) if (!ids.has(id)) { node.remove(); wall.seen.delete(id); }
  for (const t of sorted) {
    const node = wall.seen.get(t.id);
    if (!node) {
      const n = document.createElement('div'); n.className = 'tw typing';
      n.innerHTML = '<span class="tx"></span><span class="nm"></span>';
      wall.seen.set(t.id, n); wall.queue.push([n, t.text, t.name || '']);
    } else if (!node.classList.contains('typing')) {
      const tx = node.querySelector('.tx'), nm = node.querySelector('.nm');
      if (tx.textContent !== t.text) tx.textContent = t.text;
      if (nm.textContent !== (t.name || '')) nm.textContent = t.name || '';
    }
  }
  if (!wall.busy) typeNext(el);
}

function typeNext(el) {
  const job = wall.queue.shift();
  if (!job || !el.isConnected) { wall.busy = false; return; }
  wall.busy = true;
  const [node, text, name] = job;
  const tx = node.querySelector('.tx');
  el.prepend(node);
  while (el.children.length > 90) el.lastElementChild.remove();
  const chars = [...text]; let i = 0;
  const speed = wall.queue.length > 4 ? 18 : 60;
  const tick = setInterval(() => {
    tx.textContent = chars.slice(0, ++i).join('');
    if (i >= chars.length) { clearInterval(tick); node.classList.remove('typing'); node.querySelector('.nm').textContent = name; setTimeout(() => typeNext(el), wall.queue.length ? 120 : 300); }
  }, speed);
}

// 다른 탭에 가려져 있으면 보이는 순간 시작 (백그라운드 탭은 타이머가 느려져 결과만 보이는 문제 방지)
let visWait = null;
function whenVisible(fn) {
  if (visWait) document.removeEventListener('visibilitychange', visWait);
  visWait = null;
  if (!document.hidden) return fn();
  visWait = () => { if (!document.hidden) { document.removeEventListener('visibilitychange', visWait); visWait = null; fn(); } };
  document.addEventListener('visibilitychange', visWait);
}

function updateLucky() {
  const balls = document.getElementById('balls');
  const list = state.lucky || [];
  if (list.length === luckyShown) return;
  clearInterval(rollTimer);
  const prev = luckyShown;
  luckyShown = list.length;
  const sub = document.getElementById('luckySub');
  if (!list.length) { balls.innerHTML = ''; sub.textContent = 'VIP 티켓의 번호를 확인해 주세요'; return; }
  balls.innerHTML = list.map((n, i) => `<span class="ball ${i === list.length - 1 ? 'big' : ''}">${esc(n)}</span>`).join('');
  const last = balls.lastElementChild;
  if (prev >= 0 && list.length > prev) {
    // 새 번호: 화면이 보일 때 5초간 숫자가 굴러간 뒤 멈춤
    const max = Math.max(state.luckyMax || 0, ...list);
    last.classList.add('rolling'); last.textContent = '?'; sub.textContent = '추첨 중…';
    whenVisible(() => {
    const end = Date.now() + LUCKY_ROLL_MS;
    clearInterval(rollTimer);
    rollTimer = setInterval(() => {
      if (Date.now() >= end) {
        clearInterval(rollTimer); last.textContent = list[list.length - 1];
        last.classList.remove('rolling'); last.classList.add('landed');
        sub.textContent = `축하합니다! ${list[list.length - 1]}번`;
      } else last.textContent = 1 + Math.floor(Math.random() * max);
    }, 70);
    });
  } else sub.textContent = `당첨 번호 ${list.length}개`;
}

// 제목학원 남은 시간
setInterval(() => { const el = document.getElementById('tLeft'); if (!el || !state?.titleEnds) return; const t = leftText(state.titleEnds); el.textContent = t === '0:00' ? '마감!' : t; el.classList.toggle('urgent', state.titleEnds - Date.now() < 15000); }, 250);

setInterval(() => { const el = document.getElementById('vLeft'); if (!el || !state?.voteEnds) return; const t = leftText(state.voteEnds); el.textContent = t === '0:00' ? '마감!' : String(Math.max(0, Math.ceil((state.voteEnds - Date.now()) / 1000))) + '초'; el.classList.toggle('urgent', state.voteEnds - Date.now() < 4000); }, 200);

setInterval(() => { const el = document.getElementById('tvLeft'); if (!el || !state?.titleVoteEnds) return; const t = leftText(state.titleVoteEnds); el.textContent = t === '0:00' ? '마감!' : t; el.classList.toggle('urgent', state.titleVoteEnds - Date.now() < 6000); }, 250);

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

// 슬라이드 넘김 (칸마다 조금씩 엇갈리게)
let slideTick = 0;
setInterval(() => {
  slideTick++;
  document.querySelectorAll('.slides').forEach((box, k) => {
    const imgs = box.querySelectorAll('.sl-img'); if (imgs.length < 2) return;
    if ((slideTick + k) % 3) return;
    const cur = [...imgs].findIndex(i => i.classList.contains('on'));
    imgs[cur].classList.remove('on'); imgs[(cur + 1) % imgs.length].classList.add('on');
  });
}, 1000);
