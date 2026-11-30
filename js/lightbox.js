// 사진 크게 보기: data-zoom="이미지 주소" (data-cap="설명")가 붙은 요소를 누르면 화면 가득 보여 줍니다.
const css = `
.lb { position: fixed; inset: 0; z-index: 100; display: flex; align-items: center; justify-content: center;
  background: rgba(24, 2, 4, .94);
  padding: max(16px, env(safe-area-inset-top, 0px)) max(16px, env(safe-area-inset-right, 0px)) max(16px, env(safe-area-inset-bottom, 0px)) max(16px, env(safe-area-inset-left, 0px)); }
.lb[hidden] { display: none; }
.lb figure { margin: 0; display: flex; flex-direction: column; align-items: center; gap: 12px; max-width: 100%; max-height: 100%; }
.lb img { display: block; max-width: min(96vw, 1800px); max-height: calc(100vh - 120px); object-fit: contain; border-radius: 10px; box-shadow: 0 20px 60px rgba(0, 0, 0, .5); }
.lb figcaption { color: #f1ebe2; font: 500 1rem/1.4 "Noto Sans KR", system-ui, sans-serif; text-align: center; }
.lb-x { position: absolute; top: calc(12px + env(safe-area-inset-top, 0px)); right: calc(12px + env(safe-area-inset-right, 0px));
  width: 46px; height: 46px; border-radius: 50%; border: 1px solid rgba(243, 180, 67, .6); background: rgba(0, 0, 0, .35);
  color: #f3b443; font: 400 30px/1 sans-serif; cursor: pointer; }
.lb-x:focus-visible { outline: 2px solid #f1ebe2; outline-offset: 3px; }
[data-zoom] { cursor: zoom-in; }
`;
let box = null, lastFocus = null;

function ensure() {
  if (box) return box;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  box = document.createElement('div');
  box.className = 'lb'; box.hidden = true;
  box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', '사진 크게 보기');
  box.innerHTML = '<button class="lb-x" type="button" aria-label="닫기">×</button><figure><img alt=""><figcaption></figcaption></figure>';
  box.addEventListener('click', e => { if (e.target === box || e.target.closest('.lb-x') || e.target.tagName === 'FIGURE') close(); });
  document.body.appendChild(box);
  return box;
}

export function openZoom(src, cap) {
  const b = ensure();
  lastFocus = document.activeElement;
  b.querySelector('img').src = src;
  b.querySelector('img').alt = cap || '';
  b.querySelector('figcaption').textContent = cap || '';
  b.hidden = false;
  document.documentElement.style.overflow = 'hidden';
  b.querySelector('.lb-x').focus();
}

function close() {
  box.hidden = true;
  document.documentElement.style.overflow = '';
  lastFocus?.focus?.();
}

document.addEventListener('click', e => {
  const t = e.target.closest('[data-zoom]');
  if (!t) return;
  e.preventDefault(); e.stopPropagation();
  openZoom(t.dataset.zoom, t.dataset.cap);
}, true);
document.addEventListener('keydown', e => { if (e.key === 'Escape' && box && !box.hidden) close(); });
