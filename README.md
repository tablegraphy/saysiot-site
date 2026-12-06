# 사이시옷 홈페이지 시안 (v0)

글자 중심 정적 사이트. 페이지 6개: index(메인: 소개·공간·찾아오는 길·인스타그램), schedule(일정), meetups(모임), books(책 표지벽), essays(글, G2 색인+읽기), lab(사이 실험실).

- 열기: `index.html` 을 브라우저로 열면 된다(서버 없이 동작). 색 바꿔 보기: 주소 끝에 `?c=purple`(연보라), `?c=paper`(종이색). 책 모임 연결 시안: `books.html?demo=1`.
- 색은 `assets/style.css` 맨 위 변수 한 곳에서 바꾼다.
- 데이터: `data/*.js`(books, essays, meetups, schedule). 원본은 구글 시트 '사이시옷 홈페이지 내용'(6. 클로드 협업/홈페이지 제작)과 구글 캘린더. 지금은 12/6 기준 스냅샷이고, 시트에서 자동으로 읽어 오게 바꾸는 건 다음 단계.
- 다시 만들기: `python3 tools/build.py`(페이지), `uv run --with pillow --with openpyxl python3 tools/make_data.py <캘린더 JSON>`(데이터·썸네일).
- 책 표지는 알라딘 이미지라 저작권 확인 전에는 공개 주소에 올리지 않는다.
