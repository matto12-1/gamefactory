export const LEDGER_URL = 'https://gamefactory-ledger.mattolab.workers.dev';
export const START_TIMEOUT_MS = 3000;
export const LEDGER_TIMEOUT_MS = 4000;
export const SCORE_TIMEOUT_MS = 8000;   // 점수 올리기는 쓰기가 있어 더 기다린다(10-07 실측 반영)
export const SOUND_DEFAULT = { sfx: true, bgm: false };
export const TODAY_LEAD_DAYS = 14;
// 오늘의 도전에 두 배로 자주 나오는 게임(2026-12-29 대표). 12-23~29 판 수가 적은 순위 게임 셋: 와르르 돼지성 278 · 연산 러너 51 · 맞춤법 두더지 41.
export const CHALLENGE_MORE = ['math-runner', 'spell-mole', 'wreck'];
export function assetUrl(path) {
  const version = globalThis.document?.querySelector('meta[name="gf-version"]')?.content;
  return version ? `${path}${path.includes('?') ? '&' : '?'}v=${encodeURIComponent(version)}` : path;
}
