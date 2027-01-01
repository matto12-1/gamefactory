// 이 기기가 오늘 처음 연 것이면 서버의 하루 합계에 1을 더한다. 보내는 내용은 없다.
// 기기에는 마지막으로 센 날짜만 남긴다. 저장소가 막힌 기기는 열 때마다 세게 되므로 세지 않는다.
(() => {
  if (location.hostname !== 'land.matto.kr' || navigator.webdriver) return;
  const key = 'gf:visit-day', today = new Date(Date.now() + 9 * 3600000).toISOString().slice(0, 10);
  try {
    if (localStorage.getItem(key) === today) return;
    localStorage.setItem(key, today);
  } catch { return; }
  // 못 보냈으면 표시를 지워 다음 화면에서 다시 센다.
  fetch('https://gamefactory-ledger.mattolab.workers.dev/visit', { method: 'POST', keepalive: true })
    .then(r => { if (!r.ok) throw new Error('visit'); })
    .catch(() => { try { localStorage.removeItem(key); } catch { /* 다음 날 다시 센다. */ } });
})();
