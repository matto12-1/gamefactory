import { kstDate, kstDayIndex } from '../kit/time-kst.js?v=9dd3f8dab8';
import { TODAY_LEAD_DAYS, CHALLENGE_MORE } from './config.js?v=9dd3f8dab8';
export function occasionDate(occasion, year) { return occasion.date ?? occasion.dates?.[String(year)] ?? null; }
const byId = (a, b) => a.id < b.id ? -1 : a.id > b.id ? 1 : 0;
function occasionGame(sorted, ms) {
  const year = Number(kstDate(ms).slice(0, 4)), day = kstDayIndex(ms), candidates = [];
  for (const game of sorted) for (const occasion of game.occasions ?? []) for (const y of [year, year + 1]) {
    const date = occasionDate(occasion, y); if (!date) continue;
    const at = Date.parse(`${y}-${date}T00:00:00+09:00`);
    if (!Number.isFinite(at) || kstDate(at) !== `${y}-${date}`) continue;
    const distance = kstDayIndex(at) - day;
    if (distance >= 0 && distance <= (occasion.leadDays ?? TODAY_LEAD_DAYS)) candidates.push({ game, distance });
  }
  candidates.sort((a, b) => a.distance - b.distance || byId(a.game, b.game));
  return candidates[0]?.game ?? null;
}
const turn = (list, day) => list[((day % list.length) + list.length) % list.length];
export function todaysGame(games, ms = Date.now()) {
  if (!games.length) return null;
  const sorted = [...games].sort(byId);
  return occasionGame(sorted, ms) ?? turn(sorted, kstDayIndex(ms));
}
// 오늘의 도전은 오늘의 활동과 다른 순위 게임으로 고른다(진짜 게임만 남은 10-21, 대문 맨 위 두 칸이 같은 게임이었다). 순위 게임이 하나뿐이면 겹쳐도 그 게임.
// 덜 하는 게임(CHALLENGE_MORE)은 한 바퀴에 두 번 들고, 나머지와 번갈아 나온다. 기념일 게임이 있으면 그것이 먼저다.
export function todaysChallenge(games, ms = Date.now(), more = CHALLENGE_MORE) {
  const ranked = games.filter(g => g.ranking?.enabled).sort(byId), today = todaysGame(games, ms)?.id;
  const pool = ranked.length > 1 ? ranked.filter(g => g.id !== today) : ranked;
  if (!pool.length) return null;
  const often = ranked.filter(g => more.includes(g.id)), rest = ranked.filter(g => !more.includes(g.id)), twice = [...often, ...often], cycle = [];
  for (let i = 0; i < Math.max(twice.length, rest.length); i++) cycle.push(...[twice[i], rest[i]].filter(Boolean));
  let day = kstDayIndex(ms);
  while (!pool.includes(turn(cycle, day))) day++;
  return occasionGame(pool, ms) ?? turn(cycle, day);
}

// 홈 맨 위 넘기기(10-29 저녁 대표 「넘기기 점 + 여러 장」): 첫 장은 오늘의 활동, 그 뒤는 이름 차례로 오늘의 활동 다음 게임부터
// (그래서 날마다 차례가 바뀐다) 오늘의 도전과 겹치지 않는 것을 넉 장까지. 도전 말고 남은 게 없으면 도전도 넣는다.
export function heroSlides(games, ms = Date.now(), max = 4) {
  const today = todaysGame(games, ms); if (!today) return [];
  const sorted = [...games].sort(byId), at = sorted.findIndex(g => g.id === today.id);
  const after = [...sorted.slice(at + 1), ...sorted.slice(0, at)], challenge = todaysChallenge(games, ms)?.id;
  const others = after.filter(g => g.id !== challenge);
  return [today, ...(others.length ? others : after)].slice(0, max);
}

export function nextOccasion(games, now=new Date(), limit=60) {
  const ms=Number(now), today=kstDayIndex(ms), year=Number(kstDate(ms).slice(0,4));
  let best=null;
  for(const game of games) for(const occasion of game.occasions??[]) for(const y of [year,year+1]) {
    const date=occasionDate(occasion,y); if(!date) continue;
    const at=Date.parse(`${y}-${date}T00:00:00+09:00`); if(!Number.isFinite(at)||kstDate(at)!==`${y}-${date}`) continue;
    const days=kstDayIndex(at)-today;
    if(days>=0&&days<=limit&&(!best||days<best.days)) best={game,name:occasion.name,days,dday:days};
  }
  return best;
}
