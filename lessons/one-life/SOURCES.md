# 한국사 한 생 살기 판 3 출처 (글꼴 · 효과음)

확인일: 2026-12-05. 고르기판 4에서 Matto가 고른 것(제목 송명, 본문 Noto Serif KR, 효과음 21자리 모두 a)을 넣으며 적었다. 받은 원본과 후보 전체는 `../refs/pick4/SOURCES.md`, 그림 자료 조사 출처는 `../refs/SOURCES.md`.

## 글꼴

| 파일 | 글꼴 | 만든 사람 | 허락 | 허락 원문 |
|---|---|---|---|---|
| fonts/SongMyung-Regular.woff2 | 송명 400 (제목) | JIKJI, The SongMyung Project Authors | SIL OFL 1.1 | [fonts/SongMyung-OFL.txt](fonts/SongMyung-OFL.txt) |
| fonts/NotoSerifKR-Medium.woff2 | Noto Serif KR 500 (본문) | Google | SIL OFL 1.1 | [fonts/NotoSerifKR-OFL.txt](fonts/NotoSerifKR-OFL.txt) |
| fonts/NotoSerifKR-Bold.woff2 | Noto Serif KR 700 (본문 굵게) | Google | SIL OFL 1.1 | [fonts/NotoSerifKR-OFL.txt](fonts/NotoSerifKR-OFL.txt) |
| fonts/GowunBatang-*.woff2 | 고운 바탕 (옛 글꼴, index.html이 옮겨 오기 전까지 씀) | Yanghee Ryu | SIL OFL 1.1 | [fonts/OFL.txt](fonts/OFL.txt) |

세 글꼴은 게임 글 전체 글자(1,247자)로 줄였다. Noto Serif KR은 변수 글꼴을 500과 700으로 고정한 뒤 줄였다. 원본 주소는 `../refs/pick4/SOURCES.md` 글꼴 표.

## 효과음

`snd/sfx.js`에 MP3(한 소리, 96kbps)로 넣었다. 크기는 고르기판에서 들은 그대로다. 다시 만들 때는 `node ../refs/_check/sfx-bundle.cjs <ffmpeg 경로>`.

| 자리 | 나는 때 | 녹음 | 만든 사람 | 허락 |
|---|---|---|---|---|
| 운명 정해짐 | 돌림판 네 값이 모두 멈춘 뒤 | 징 (gong) | cabled_mess | CC0 1.0 |
| 돌림판 째깍 | 돌림판 고리가 다음 칸을 지날 때 | 가벼운 나무 (woodlight) | Kenney | CC0 1.0 |
| 도장 쿵 | 삶을 시작하기를 눌러 호적에 도장이 찍힐 때 | 무거운 나무 (woodheavy) | Kenney | CC0 1.0 |
| 책장 넘김 | 돌림판 뒤 호적 쪽으로 책장을 넘길 때 | 종이 한 장 (paper) | gynation | CC0 1.0 |
| 결정 뜸 | 삶에서 결정 판이 열릴 때 | 나무 부딪힘 (wood) | Kenney | CC0 1.0 |
| 보기 고름 | 결정 보기나 올해 힘쓸 일을 누를 때 | 가벼운 나무 (woodlight) | Kenney | CC0 1.0 |
| 값 오름 | 한 해나 선택 결과에 오르는 값이 있을 때 | 작은 금속 (metal) | Kenney | CC0 1.0 |
| 값 내림 | 오르는 값 없이 내려가는 값이 있을 때 | 나무 부딪힘 (wood) | Kenney | CC0 1.0 |
| 해 넘김 | 삶에서 다음 해가 시작될 때 | 가벼운 나무 (woodlight) | Kenney | CC0 1.0 |
| 죽음 | 한 생이 끝나 마지막 해 화면이 열릴 때 | 징 (gong) | cabled_mess | CC0 1.0 |
| 선사 | 그 시대에 멈출 때, 돌림판 값이 정해질 때 | 돌 치기 (stone) | Kenney | CC0 1.0 |
| 고조선 | 같음 | 금속 종 1 (bell) | Kenney | CC0 1.0 |
| 삼국 | 같음 | 북 (drum) | MirkoMeter84 | CC0 1.0 |
| 남북국 | 같음 | 징 (gong) | cabled_mess | CC0 1.0 |
| 고려 | 같음 | 금속 종 2 (bell2) | Kenney | CC0 1.0 |
| 조선 전기 | 같음 | 금속 종 1 (bell) | Kenney | CC0 1.0 |
| 조선 후기 | 같음 | 북 (drum) | MirkoMeter84 | CC0 1.0 |
| 근대 | 같음 | 금속 종 2 (bell2) | Kenney | CC0 1.0 |
| 책 펼침 | 첫 화면에서 태어나기를 누를 때 | 오래된 책 (oldbook) | exterminat | CC0 1.0 |
| 시대 바뀜 | 해가 거꾸로 가며 시대 경계를 지날 때 | 종이 한 장 (paper) | gynation | CC0 1.0 |
| 시대 멈춤 | 해 거꾸로가 태어날 시대에 닿을 때 | 북 (drum) | MirkoMeter84 | CC0 1.0 |

녹음 원본 쪽:
- gong: https://freesound.org/people/cabled_mess/sounds/369428/
- drum: https://freesound.org/people/MirkoMeter84/sounds/175933/
- paper: https://freesound.org/people/gynation/sounds/82379/
- oldbook: https://freesound.org/people/exterminat/sounds/164806/
- Kenney Impact Sounds (wood · woodlight · woodheavy · bell · bell2 · metal · stone): https://kenney.nl/assets/impact-sounds, 허락 원문 [snd/Kenney-CC0.txt](snd/Kenney-CC0.txt)

징과 북은 녹음 재료 이름이고 특정 한국 전통 악기라는 뜻은 아니다. 큰 순간 창의 혼인 · 해방 · 상중 · 나라 일 소리는 시대 녹음 위에 합성 음을 얹는다(index-tut.html momSfx).
