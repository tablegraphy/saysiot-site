# 시트 읽기 앱스 스크립트

- 구글 시트 '사이시옷 홈페이지 내용 (자동 반영)'에 붙은 스크립트(확장 프로그램 > Apps Script). 코드는 Code.gs(이 폴더)와 같다.
- 웹 앱 주소(모든 사용자): https://script.google.com/macros/s/AKfycbyBhU96ihIjkLt5Uaz6h5MNrhqa8mWdEQwIyidZ7iNrLgHK4QWxSNsPggqiso_Ugexj_g/exec
- 사용: 주소 뒤에 ?d=books | essays | meetups | tg
- 접근 권한: 이 시트 하나만(@OnlyCurrentDoc). 결과는 5분 저장.
- 표지: Code.gs 의 COVERS 에 있는 책만 표지가 나온다. 새 책은 표지를 아임웹에 올려 COVERS 에 추가하기 전까지 회색 칸으로 맨 뒤.
- 코드를 바꾸면 Apps Script 에서 저장 후 배포 > 배포 관리 > 수정(새 버전)으로 올린다.
- 책장 보기(12/19, v2): Code.gs 의 SPINES(번호 → [책등 사진 주소, 가로/세로, 높이 mm])에 있는 책만 책등 사진이 나오고, 없으면 색 책등 + 제목. 새 책은 책등 사진(알라딘 spineflip → 예스24 /SIDE/XL → 교보 추가 사진 순, 영풍은 없었음)을 아임웹에 올려 SPINES 에 추가하고 새 버전 배포.
- 책등 사진이 없는 책은 SPINES 4·5번째 값(표지 왼쪽 끝 색, 글자색)으로 칠한다. 실제 책등 121권과 비교해 가장 가까웠던 방식(평균색 21%, 가장자리 색 67% 일치).
