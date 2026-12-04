// ─────────────────────────────────────────────────────────────
// 시상식 콘텐츠 설정 — 상 이름·후보 사진이 정해지면 여기만 고치면 됩니다.
// 사진은 photos/ 폴더에 넣고 src 경로를 맞춰 주세요. (jpg, png, webp 모두 가능)
// ※ 1부 수상작(정답)은 여기에 적지 않습니다. 코드가 공개라서,
//    발표 순간 사회자 화면에서 고르는 방식으로 스포일러를 막습니다.
// ─────────────────────────────────────────────────────────────

// 본식 1부 · 미디어팀 선정 사진상
export const AWARDS_PART1 = [
  { id: 'p1-1', name: '1부 사진상 ①', note: '상 이름 미정', candidates: [
    { src: 'photos/p1-1-a.svg', caption: '후보 A' },
    { src: 'photos/p1-1-b.svg', caption: '후보 B' },
    { src: 'photos/p1-1-c.svg', caption: '후보 C' } ] },
  { id: 'p1-2', name: '1부 사진상 ②', note: '상 이름 미정', candidates: [
    { src: 'photos/p1-2-a.svg', caption: '후보 A' },
    { src: 'photos/p1-2-b.svg', caption: '후보 B' },
    { src: 'photos/p1-2-c.svg', caption: '후보 C' } ] },
  { id: 'p1-3', name: '1부 사진상 ③', note: '상 이름 미정', candidates: [
    { src: 'photos/p1-3-a.svg', caption: '후보 A' },
    { src: 'photos/p1-3-b.svg', caption: '후보 B' },
    { src: 'photos/p1-3-c.svg', caption: '후보 C' } ] }
];

// 본식 2부 · 현장 투표 사진상 (id는 영문·숫자·하이픈만)
export const AWARDS_PART2 = [
  { id: 'v1', name: '투표 사진상 ①', note: '상 이름 미정', candidates: [
    { src: 'photos/p2-1-a.svg', caption: 'A' },
    { src: 'photos/p2-1-b.svg', caption: 'B' },
    { src: 'photos/p2-1-c.svg', caption: 'C' } ] },
  { id: 'v2', name: '투표 사진상 ②', note: '상 이름 미정', candidates: [
    { src: 'photos/p2-2-a.svg', caption: 'A' },
    { src: 'photos/p2-2-b.svg', caption: 'B' },
    { src: 'photos/p2-2-c.svg', caption: 'C' } ] },
  { id: 'v3', name: '투표 사진상 ③', note: '상 이름 미정', candidates: [
    { src: 'photos/p2-3-a.svg', caption: 'A' },
    { src: 'photos/p2-3-b.svg', caption: 'B' },
    { src: 'photos/p2-3-c.svg', caption: 'C' } ] }
];

// 인터미션 · 마르투스 제목학원 사진
export const TITLE_PHOTOS = [
  { src: 'photos/title-1.svg' },
  { src: 'photos/title-2.svg' },
  { src: 'photos/title-3.svg' },
  { src: 'photos/title-4.svg' }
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
export const OPENING_STEPS = ['개회 선언 · 인사 · 내빈 소개', '식순 소개', '축전 영상', '안내 말씀'];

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
  openingStep: 0, film: null,
  part1Award: 0, part1Winner: null,
  titleRound: 0, titlePhase: 'write', finalists: [], titleResult: null,
  lucky: [], luckyMax: 0,
  voteAward: '', voteOpen: false, voteResult: null
};

export const GUEST_URL = 'https://gogaeng2.github.io/martus-awards/#hall';

// 온라인 전시관 주소 — 정해지면 따옴표 안에 넣어 주세요. 비어 있으면 클로징에 안 보여요.
export const EXHIBITION_URL = '';

export function stageOf(id) { return STAGES.find(s => s.id === id) || STAGES[0]; }
export function winnersOf(counts) {
  const max = Math.max(0, ...counts);
  return max === 0 ? [] : counts.map((c, i) => c === max ? i : -1).filter(i => i >= 0);
}
export function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
