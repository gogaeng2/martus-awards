// ─────────────────────────────────────────────────────────────
// 시상식 콘텐츠 설정 — 상 이름·후보 사진이 정해지면 여기만 고치면 됩니다.
// 사진은 photos/ 폴더에 넣고 src 경로를 맞춰 주세요. (jpg, png, webp 모두 가능)
// ※ 1부 수상작(정답)은 여기에 적지 않습니다. 코드가 공개라서,
//    발표 순간 사회자 화면에서 고르는 방식으로 스포일러를 막습니다.
// ─────────────────────────────────────────────────────────────

// 본식 1부 · 미디어팀 선정 (마지막은 특별상: 후보 없이 바로 발표)
//   후보 사진은 photos/ 폴더에 넣고 src를 바꿔 주세요. caption은 후보 이름으로 바꿔도 돼요.
//   ※ 수상작(정답)은 여기에 적지 않아요. 발표 순간 사회자 화면에서 골라요.
export const AWARDS_PART1 = [
  { id: 'p1-hexa', name: '사역 육각형 인재상', candidates: [
    { src: 'photos/hexa-a1.jpg', caption: '고준혁', gallery: ['photos/hexa-a1.jpg', 'photos/hexa-a2.jpg', 'photos/hexa-a3.jpg', 'photos/hexa-a4.jpg', 'photos/hexa-a5.jpg'] },
    { src: 'photos/hexa-b1.jpg', caption: '윤의빈', gallery: ['photos/hexa-b1.jpg', 'photos/hexa-b2.jpg', 'photos/hexa-b3.jpg', 'photos/hexa-b4.jpg'] },
    { src: 'photos/hexa-c1.jpg', caption: '변서하', gallery: ['photos/hexa-c1.jpg', 'photos/hexa-c2.jpg', 'photos/hexa-c3.jpg', 'photos/hexa-c4.jpg'] } ],
    citation: '위 사람은 예배, 팸모임, 행사, 수련회, 봉사, 그리고 단체사진까지 계획된 사역의 자리마다 반갑게 등장하여 참여 능력치 여섯 칸을 꽉 채웠습니다. 이 사람이 나온 사진만 모아도 마르투스 2026 연간 활동 보고서가 완성될 정도이기에 이 상을 드립니다.' },
  { id: 'p1-new', name: '주님 저도 제가 낯설었상', candidates: [
    { src: 'photos/new-a1.jpg', caption: '이찬영', gallery: ['photos/new-a1.jpg', 'photos/new-a2.jpg', 'photos/new-a3.jpg', 'photos/new-a4.jpg'] },
    { src: 'photos/new-b1.jpg', caption: '문소연', gallery: ['photos/new-b1.jpg', 'photos/new-b2.jpg', 'photos/new-b3.jpg'] },
    { src: 'photos/new-c1.jpg', caption: '이민상', gallery: ['photos/new-c1.jpg', 'photos/new-c2.jpg', 'photos/new-c3.jpg?v=2'] },
    { src: 'photos/new-d1.jpg', caption: '정란희', gallery: ['photos/new-d1.jpg', 'photos/new-d2.jpg', 'photos/new-d3.jpg'] } ],
    citation: '위 사람은 작년의 본인이 올해의 본인을 보면 “누구세요?”라고 물을 만큼 극적으로 달라졌습니다. 어색하던 공동체가 어느새 내 자리가 되었고, 구경하던 사역에는 직접 뛰어들었습니다. 그 놀라운 변화를 축하하며, 내년에는 또 얼마나 낯설어질지 기대하는 마음으로 이 상을 드립니다.' },
  { id: 'p1-shine', name: '티나게 빛났상', candidates: [
    { src: 'photos/shine-a1.jpg', caption: '조비오' },
    { src: 'photos/shine-b1.jpg', caption: '고준하' },
    { src: 'photos/shine-c1.jpg', caption: '김다은' } ],
    citation: '위 사람은 누가 시키기 전에 먼저 움직이고, 부탁하려고 하면 이미 준비를 마쳐 두었습니다. 사역이 시작되기 전부터 필요한 것을 살피고 다음 순서를 고민하며 묵묵히 자리를 지켰습니다. 본인은 조용히 섬기려 했으나 너무 빛나는 바람에 모두에게 다 티가 났기에 이 상을 드립니다.' },
  { id: 'p1-member', name: '마르투스 평생 회원권 발급상', special: true, recipients: [], recipientNote: '2026 새가족 수료자 · 수료 예정자', photo: '',
    gallery: [
    'photos/member-01.jpg', 'photos/member-02.jpg', 'photos/member-03.jpg', 'photos/member-04.jpg', 'photos/member-05.jpg', 'photos/member-06.jpg', 'photos/member-07.jpg', 'photos/member-08.jpg', 'photos/member-09.jpg', 'photos/member-10.jpg', 'photos/member-11.jpg', 'photos/member-12.jpg', 'photos/member-13.jpg', 'photos/member-14.jpg', 'photos/member-15.jpg', 'photos/member-16.jpg', 'photos/member-17.jpg', 'photos/member-18.jpg' ],
    citation: '위 사람은 2026년 새가족 과정을 수료(또는 수료 예정)하여 마르투스의 정식 식구가 되었습니다. 이에 마르투스 평생 회원권을 발급하며, 공동체에 온 것을 진심으로 환영합니다. 본 회원권은 환불과 반품이 불가하며 2027년에도 자동 연장됨을 알려 드립니다.' }
];

// 본식 2부 · 현장 투표 (id는 영문·숫자·하이픈만, 후보는 2~8개, 마지막은 특별상: 투표 없이 발표)
export const AWARDS_PART2 = [
  { id: 'v-pictorial', name: '분명 예배였는데 화보상', candidates: [
    { src: 'photos/p2-1-a.jpg', caption: '김다빈' },
    { src: 'photos/p2-1-c.jpg', caption: '김서연' },
    { src: 'photos/p2-1-d.jpg?v=2', caption: '이레' } ],
    citation: '위 사람은 2026년 한 해 동안 예배의 자리에 있었을 뿐인데, 찍히는 사진마다 화보가 되어 사진 담당자의 셔터를 쉴 틈 없게 만들었습니다. 찬양하는 순간도, 말씀 듣는 순간도 작품으로 남겼기에 마르투스 공식 표지 모델로 임명하며 이 상을 드립니다.' },
  { id: 'v-testimony', name: '사진이 곧 간증인상', candidates: [
    { src: 'photos/p2-2-a.jpg', caption: '문혜림' },
    { src: 'photos/p2-2-b.jpg', caption: '심송희' },
    { src: 'photos/p2-2-c.jpg', caption: '윤영식' },
    { src: 'photos/p2-2-d.jpg?v=2', caption: '이연우' } ],
    citation: '위 사람은 찬양하는 표정 하나, 기도하는 뒷모습 하나만으로 설교 세 편 분량의 은혜를 전했습니다. 말보다 먼저 하나님을 향한 마음이 보여서 누군가에게는 또 하나의 간증이 되었기에 이 상을 드립니다. 자세한 설명은 생략합니다. 사진이 다 했습니다.' },
  { id: 'v-meme', name: '올해의 짤 제조기상', candidates: [
    { src: 'photos/p2-3-a.jpg', caption: '함규성' },
    { src: 'photos/p2-3-b.jpg', caption: '이우현' },
    { src: 'photos/p2-3-c.jpg?v=2', caption: '조우석' },
    { src: 'photos/p2-3-d.jpg', caption: '함박사' } ],
    citation: '위 사람은 2026년 한 해 동안 카메라 앞에 설 때마다 예상치 못한 표정과 포즈로 사진 담당자의 웃음을 책임졌습니다. 진지한 순간에도, 단체 사진 속 한구석에서도 찍히는 족족 짤이 되어 공동체에 큰 웃음을 주었기에 이 상을 드립니다. 원본 삭제 요청은 받지 않습니다.' },
  { id: 'v-pastor', name: '당신이 있어 참 다행이었상', special: true, recipients: ['최장혁 목사님'], photo: '',
    photos: ['photos/pastor-1.jpg', 'photos/pastor-2.jpg', 'photos/pastor-3.jpg'],
    citation: '위 분은 2026년 한 해 동안 말씀과 기도로 마르투스 공동체를 품고 이끌어 주셨습니다. 예배의 자리에서도, 사역의 현장에서도, 흔들리는 순간마다 늘 그 자리에 계셔서 공동체는 마음 놓고 웃고 울고 성장할 수 있었습니다. 그 모든 수고와 사랑에 감사하며, 공동체 모두의 마음을 담아 이 상을 드립니다.' },
  { id: 'v-rehearsal', name: '리허설용 투표상', rehearsal: true, candidates: [
    { src: 'photos/vote-rehearsal-a.svg', caption: 'A' },
    { src: 'photos/vote-rehearsal-b.svg', caption: 'B' },
    { src: 'photos/vote-rehearsal-c.svg', caption: 'C' } ],
    citation: '리허설용 상장 문구입니다. 투표 열기부터 결과 발표, 상장 문구 보기까지 연습해 보세요. 본 행사에서는 누르지 않아요.' }   // 리허설 전용
];

// 인터미션 · 마르투스 제목학원 사진
export const TITLE_PHOTOS = [
  { src: 'photos/title-1.jpg' },
  { src: 'photos/title-2.jpg' },
  { src: 'photos/title-3.jpg' },
  { src: 'photos/title-4.jpg' },
  { src: 'photos/title-rehearsal.svg', label: '리허설용' }   // 리허설 전용 (본 행사 사진 스포 방지)
];

// 오프닝 · 개회 선언 페이지에 보일 이름 (비워 두면 그 줄은 안 보여요)
export const OPENING = {
  HOSTS: ['미디어팀 팀장 고가경'],
  GUESTS: ['최장혁 목사님', '마르투스 청년부'],
  TEAM: ['김민지', '손단비', '김다빈', '배소영', '이혜린', '양종천', '조비오', '윤의빈']
};

// 오프닝 · 식순 소개 페이지 (초대장 식순과 같은 내용)
export const PROGRAM = [
  { ko: '사전행사', en: 'Reception', items: ['입장 · 포토월 · 웰컴드링크'] },
  { ko: '오프닝', en: 'Opening', items: ['개회 선언 · 내빈 소개', '축전 영상'] },
  { ko: '본식 1부', en: 'Part I', items: ['미디어팀 선정 사진상'] },
  { ko: '인터미션', en: 'Intermission', items: ['마르투스 제목학원', '럭키드로우'] },
  { ko: '본식 2부', en: 'Part II', items: ['현장 투표 사진상'] },
  { ko: '클로징', en: 'Closing', items: ['1년 회고 영상'] }
];

// 오프닝 단계 안의 페이지 (사회자 화면에서 순서대로 넘김)
// 페이지 내용(번호 고정): 0 개회 선언 · 1 식순 · 2 축전 영상 · 3 안내 말씀 · 4 휴대폰 설정
const OPENING_PAGES = ['개회 선언 · 인사 · 내빈 소개', '식순 소개', '축전 영상', '안내 말씀', '휴대폰 설정'];
// 진행 순서: 휴대폰 설정을 맨 앞에
export const OPENING_ORDER = [4, 0, 1, 2, 3];
export const OPENING_STEPS = OPENING_ORDER.map(k => OPENING_PAGES[k]);
export const openingPage = st => OPENING_ORDER[st || 0] ?? 0;

// 오프닝 ④ 안내 말씀 (본식에 앞서) — title은 굵게, text는 설명
export const NOTICES = [
  { title: '후보에 오르지 못해도 서운해하지 마세요', text: '' },
  { title: '나머지 사진은 온라인 전시관에 있어요', text: '시상식 사진 말고도 많아요. 식 마지막에 팸톡으로 링크를 공유할게요.' },
  { title: '1부 사진상은 미디어팀 내부 전문 심사단이 심사했어요', text: '아주아주 공정하게 심사했답니다.' },
  { title: '후보자에게 깜짝 인터뷰를 갈 수 있어요', text: '사회자가 마이크를 들고 찾아갈지도 몰라요. 한 마디 준비해 두세요.' },
  { title: '수상자는 레드카펫을 걸어 나와 주세요', text: '수상 소감 한 마디 부탁드려요. 필수는 아니니 부담 갖지 마세요.' },
  { title: 'VIP 티켓을 끝까지 챙겨 주세요', text: '티켓 번호로 럭키드로우를 추첨해요.' },
  { title: '수상자에게 큰 박수와 환호를!', text: '오늘의 주인공은 우리 모두입니다.' }
];

// 축전 영상 (스크린에서 재생, 사회자 화면에서 조작). 영상을 빼려면 src를 ''로
export const FILM = { src: 'videos/congrats.mp4', length: '1분 33초' };

// 럭키드로우 숫자가 굴러가는 시간(밀리초)
export const LUCKY_ROLL_MS = 5000;

// 제목학원 제목 받는 시간(초) — 사회자 화면에서 +30초 연장 가능
export const TITLE_WRITE_SEC = 60;
// 제목 받기 시작 후 이 시간이 지나야 투표를 열 수 있음(초)
export const TITLE_MIN_WRITE_SEC = 40;

// 2부 현장 투표 시간(초) — 끝나면 자동 마감, 사회자 화면에서 +10초 연장 가능
export const VOTE_SEC = 10;
// 제목학원 투표 시간(초) — 끝나면 자동 마감
export const TITLE_VOTE_SEC = 30;

// 제목학원 베스트 제목 상품
export const TITLE_PRIZE = '1만원 상당 모바일 상품권 (원하는 걸로!)';

// 오프닝 ⑤ 휴대폰 설정 안내 (화면 효과가 멈춰 보일 때)
export const PHONE_TIPS = [
  { os: '아이폰', path: ['설정', '손쉬운 사용', '동작'], action: '동작 줄이기 → 끔' },
  { os: '갤럭시', path: ['설정', '접근성', '시인성 향상'], action: '애니메이션 제거 → 끔' }
];

export const TITLE_MAX = 30;      // 제목 최대 글자 수
export const NICK_MAX = 12;       // 닉네임 최대 글자 수

export const STAGES = [
  { id: 'waiting', label: '입장 · 대기', en: 'Welcome' },
  { id: 'opening', label: '오프닝', en: 'Opening' },
  { id: 'part1',   label: '본식 1부', en: 'Part I' },
  { id: 'title',   label: '제목학원', en: 'Intermission' },
  { id: 'lucky',   label: '럭키드로우', en: 'Lucky Draw' },
  { id: 'part2',   label: '본식 2부', en: 'Part II' },
  { id: 'closing', label: '클로징', en: 'Closing' }
];

export const DEFAULT_STATE = {
  stage: 'waiting',
  openingStep: 0, closingStep: 0, guidePage: 0, film: null, cite: false,
  part1Award: 0, part1Winner: null,
  titleRound: 0, titlePhase: 'intro', titleEnds: 0, voteEnds: 0, titleVoteEnds: 0, titleFinal: false, voteFinal: null, finalists: [], titleResult: null,
  lucky: [], luckyMax: 0,
  voteAward: '', voteOpen: false, voteResult: null
};

export const GUEST_URL = 'https://gogaeng2.github.io/martus-awards/#hall';

// 온라인 전시관 주소 — 정해지면 따옴표 안에 넣어 주세요. 비어 있으면 클로징에 안 보여요.
export const EXHIBITION_URL = 'https://ubyun.github.io/martus/';
export const EXHIBITION_PDF = 'docs/exhibition-guide.pdf';
export const EXHIBITION_PAGES = [1, 2, 3, 4, 5, 6, 7, 8].map(n => `docs/guide/p-${n}.jpg`);
// 클로징 ② 온라인 전시관 이용 안내 (PDF 요약)
export const EXHIBITION_GUIDE = {
  title: '그해, 우리는',
  steps: [
    { t: '접속하기', d: 'QR을 비추거나 주소를 열어요 · 로그인 없이 휴대폰·컴퓨터 모두 OK' },
    { t: '내 양 만들기', d: '닉네임과 양 모습을 고르고 ‘이 모습으로 들어가기’' },
    { t: '걸으며 관람', d: '조이스틱(휴대폰) · WASD(컴퓨터) · 길을 모르면 왼쪽 위 ‘둘러보기’' }
  ],
  can: ['7개 전시실에서 사진 보기', '포토존에서 함께 사진 찍기', '영상 마당에서 청년부 영상 보기', '방명록에 한마디 남기기', '함께 걷고 대화·인사 나누기', '기도의 벽에 기도 남기기'],
  tip: '실명·연락처 대신 별명을 써 주세요. 카카오톡에서 사진 저장이 안 되면 ‘다른 브라우저로 열기’.'
};

export function stageOf(id) { return STAGES.find(s => s.id === id) || STAGES[0]; }
export function winnersOf(counts) {
  const max = Math.max(0, ...counts);
  return max === 0 ? [] : counts.map((c, i) => c === max ? i : -1).filter(i => i >= 0);
}
// 상장 문구를 문장마다 한 줄씩 끊어서 보여 줌
export function lines(s) {
  return String(s || '').split(/(?<=[.!?])\s+/).filter(Boolean).map(x => `<span class="sl">${esc(x)}</span>`).join('');
}

// 남은 시간 표시 (m:ss)
export function leftText(ends) {
  const s = Math.max(0, Math.ceil((ends - Date.now()) / 1000));
  return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
}

// 초 → '1분 30초'
export function secText(sec) {
  const m = Math.floor(sec / 60), s = sec % 60;
  return (m ? m + '분' : '') + (m && s ? ' ' : '') + (s ? s + '초' : '');
}
// 2부 결승전이면 공동 1위 후보만 [사진, 원래 번호]
export function finalCands(a, state) {
  const f = state && state.voteFinal && state.voteFinal.award === a.id ? state.voteFinal.idx : null;
  return a.candidates.map((c, i) => [c, i]).filter(([, i]) => !f || f.includes(i));
}

export function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
