/** @OnlyCurrentDoc */
/* 사이시옷 홈페이지 시트 읽기 (웹 앱). 이 시트의 책·글·모임·작업·함께한 곳 탭을 읽어 JSON 으로 준다.
   주소 뒤에 ?d=books | essays | meetups | tg 를 붙인다(글은 &since=2026-12-03 을 더하면 그 날짜 이후의 새 글만). 결과는 5분 동안 저장해 두어 빠르게 돌려준다.
   표지는 COVERS(번호 → [아임웹 주소, 가로세로비, 색상 h, 채도 s, 밝기 v])에 있는 책만 표지가 나온다.
   새 책을 시트에 적으면 표지가 올라가기 전까지는 맨 뒤에 회색 칸으로 나온다. */
var CDN = 'https://cdn.imweb.me/upload/';
var COVERS = __COVERS__;

function doGet(e) {
  var d = (e && e.parameter && e.parameter.d) || '';
  if (['books', 'essays', 'meetups', 'tg'].indexOf(d) < 0) return out_('{"error":"d 를 books, essays, meetups, tg 중에서 고르세요"}');
  var c = CacheService.getScriptCache(), n = c.get('n:' + d), txt = '';
  if (n) {
    var keys = []; for (var i = 0; i < +n; i++) keys.push('c' + i + ':' + d);
    var got = c.getAll(keys), parts = [];
    for (var j = 0; j < +n; j++) parts.push(got['c' + j + ':' + d]);
    if (parts.every(function (p) { return p != null; })) txt = parts.join('');
  }
  if (!txt) {
    txt = JSON.stringify(build_()[d]);
    var size = 30000, cnt = Math.ceil(txt.length / size), put = { };
    for (var k = 0; k < cnt; k++) put['c' + k + ':' + d] = txt.substr(k * size, size);
    put['n:' + d] = String(cnt);
    c.putAll(put, 300);
  }
  var since = e && e.parameter && e.parameter.since;
  if (d === 'essays' && since) {   // 글: 이 날짜(포함) 이후의 새 글만
    txt = JSON.stringify(JSON.parse(txt).filter(function (x) { return x.d >= since; }));
  }
  return out_(txt);
}
function out_(t) { return ContentService.createTextOutput(t).setMimeType(ContentService.MimeType.JSON); }

function table_(name) {
  var sh = SpreadsheetApp.getActive().getSheetByName(name);
  var v = sh.getDataRange().getValues();
  var hdr = v[0].map(function (h) { return String(h || '').split('(')[0].trim(); });
  var rows = [];
  for (var i = 1; i < v.length; i++) {
    if (!v[i].some(function (x) { return x !== '' && x != null; })) continue;
    var o = {};
    for (var j = 0; j < hdr.length; j++) {
      if (!hdr[j]) continue;
      var x = v[i][j];
      if (x instanceof Date) x = Utilities.formatDate(x, 'Asia/Seoul', 'yyyy-MM-dd');
      o[hdr[j]] = typeof x === 'string' ? x.trim() : x;
    }
    rows.push(o);
  }
  return rows;
}
function shown_(r) { return String(r['표시'] == null || r['표시'] === '' ? 'Y' : r['표시']).trim().toUpperCase() !== 'N'; }
function str_(x) { return x == null ? '' : String(x); }
function split_(s) { return str_(s).split(/[,，]/).map(function (x) { return x.trim(); }).filter(function (x) { return x; }); }
function pyRound_(x) { var f = Math.floor(x), r = x - f; if (r < 0.5) return f; if (r > 0.5) return f + 1; return f % 2 === 0 ? f : f + 1; }
function chars_(s) { return Array.from(s); }

function build_() {
  var meetRows = table_('모임').filter(function (r) { return shown_(r) && r['이름']; });
  var ms = meetRows.map(function (r) {
    return { o: r['순서'] === '' || r['순서'] == null ? 99 : r['순서'], n: r['이름'], k: r['구분'] === '정기' ? '정기' : '이벤트', l: str_(r['한 줄']), i: str_(r['소개']),
      p: str_(r['기간']), t: str_(r['시간·주기']), w: str_(r['장소']), s: str_(r['상태']), h: str_(r['링크']) };
  });
  ms.sort(function (a, b) { return parseFloat(a.o) - parseFloat(b.o); });
  ms.forEach(function (m) { m.o = Math.trunc(parseFloat(m.o)); });
  var names = ms.map(function (m) { return m.n; });

  var books = [], blanks = [];
  table_('책').forEach(function (r) {
    if (!shown_(r) || !r['제목']) return;
    var id = str_(r['번호']), cv = COVERS[id], m = split_(r['연결 모임']).map(function (x) {
      var hit = names.filter(function (n) { return n === x; });
      if (!hit.length) hit = names.filter(function (n) { return n.indexOf(x) === 0; });
      return hit.length === 1 ? hit[0] : x;
    });
    var b = { id: id, t: r['제목'], a: str_(r['저자']), p: str_(r['출판사']), f: '', ar: 0.68, h: 0, s: 0, v: 0, m: m };
    if (cv) { b.f = CDN + cv[0]; b.ar = cv[1]; b.h = cv[2]; b.s = cv[3]; b.v = cv[4]; books.push(b); } else blanks.push(b);
  });
  var colored = books.filter(function (b) { return b.s > 0.22; }).sort(function (a, b) { return (pyRound_(a.h / 20) - pyRound_(b.h / 20)) || (b.v - a.v); });
  var neutral = books.filter(function (b) { return b.s <= 0.22; }).sort(function (a, b) { return a.v - b.v; });
  books = colored.concat(neutral, blanks);

  var ess = table_('글').filter(function (r) { return shown_(r) && r['본문']; });
  ess.sort(function (a, b) { var x = str_(a['날짜']).slice(0, 10), y = str_(b['날짜']).slice(0, 10); return x < y ? 1 : x > y ? -1 : 0; });
  var essays = ess.map(function (r, i) {
    var lines = str_(r['본문']).replace(/\s+$/, '').split('\n');
    while (lines.length && (!lines[lines.length - 1].trim() || /^(#\S+\s*)+$/.test(lines[lines.length - 1].trim()))) lines.pop();
    var body = lines.join('\n').trim();
    return { i: i, d: str_(r['날짜']).slice(0, 10), n: chars_(body).length, f: chars_(body.replace(/\s+/g, ' ')).slice(0, 40).join(''), b: body, u: str_(r['링크']), x: str_(r['계정']).replace(/^@+/, '') };
  });

  var K = { '영상': 'video', '오프라인': 'offline', '팟캐스트': 'audio', '온라인': 'online', '책·글': 'text', '책': 'text', '글': 'text' };
  var works = [];
  table_('작업').forEach(function (r) {
    if (!shown_(r) || !r['작업명'] || !K[r['구분']]) return;
    var ys = str_(r['연도']).match(/\d{4}/g);
    works.push({ y: str_(r['연도']), k: K[r['구분']], n: r['작업명'], c: str_(r['클라이언트']), r: str_(r['맡은 일']), u: str_(r['링크']), s: ys ? parseInt(ys[ys.length - 1], 10) : 0 });
  });
  works.sort(function (a, b) { return b.s - a.s; });
  var about = {}; table_('함께한 곳').forEach(function (r) { about[r['항목']] = r['이름']; });
  var ig = str_(about['인스타그램'] || '@tablegraphy https://www.instagram.com/tablegraphy/').split(/\s+/);
  var tg = { works: works, partners: str_(about['함께한 곳']), artists: str_(about['작가']), interviewees: str_(about['인터뷰']), ig: { handle: ig[0], url: ig[1] || '' } };
  return { books: books, essays: essays, meetups: ms, tg: tg };
}
