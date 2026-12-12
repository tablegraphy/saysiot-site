/** @OnlyCurrentDoc */
/* 사이시옷 홈페이지 시트 읽기 (웹 앱). 이 시트의 책·글·모임·작업·함께한 곳 탭을 읽어 JSON 으로 준다.
   주소 뒤에 ?d=books | essays | meetups | tg 를 붙인다(글은 &since=2026-12-03 을 더하면 그 날짜 이후의 새 글만). 결과는 5분 동안 저장해 두어 빠르게 돌려준다.
   표지는 COVERS(번호 → [아임웹 주소, 가로세로비, 색상 h, 채도 s, 밝기 v])에 있는 책만 표지가 나온다.
   새 책을 시트에 적으면 표지가 올라가기 전까지는 맨 뒤에 회색 칸으로 나온다. */
var CDN = 'https://cdn.imweb.me/upload/';
var COVERS = {"b119":["S20260306c309ff298467f/9434204d8fb31.jpg",0.71,74,0.02,0.68],"b063":["S20260306c309ff298467f/3ea3ace57b2fa.jpg",0.598,101,0.11,0.69],"b159":["S20260306c309ff298467f/5892e8cce1342.jpg",0.703,136,0.04,0.47],"b115":["S20260306c309ff298467f/19af3e95fa1d4.jpg",0.672,245,0.07,0.73],"b123":["S20260306c309ff298467f/150018bbdc30f.jpg",1.0,200,0.01,0.08],"b127":["S20260306c309ff298467f/3a6289f5090a3.jpg",1.436,140,0.18,0.6],"b138":["S20260306c309ff298467f/4084061daee0c.jpg",0.52,28,0.34,0.3],"b046":["S20260306c309ff298467f/9a1e108fea86f.jpg",0.627,9,0.58,0.83],"b125":["S20260306c309ff298467f/cd4d8fc5e2aa5.jpg",0.682,0,0.57,0.54],"b130":["S20260306c309ff298467f/a48a9dc078ac1.jpg",0.681,5,0.36,0.52],"b099":["S20260306c309ff298467f/78bb128a2795d.jpg",0.665,17,0.35,0.97],"b129":["S20260306c309ff298467f/bed79cb6b160a.jpg",0.653,49,0.29,0.87],"b071":["S20260306c309ff298467f/4f7a8731f0362.jpg",0.701,27,0.98,0.91],"b101":["S20260306c309ff298467f/c870d6e00e252.jpg",0.679,14,0.4,0.85],"b033":["S20260306c309ff298467f/f2d0a1fe1ae0c.jpg",0.739,14,0.41,0.78],"b065":["S20260306c309ff298467f/c0870fb728040.jpg",0.645,26,0.42,0.77],"b072":["S20260306c309ff298467f/4ede34c426e3b.jpg",0.645,12,0.32,0.63],"b074":["S20260306c309ff298467f/6b2a2a57514b2.jpg",0.64,25,0.38,0.59],"b097":["S20260306c309ff298467f/961f0f85ae85f.jpg",0.635,26,0.5,0.24],"b066":["S20260306c309ff298467f/2bc1be4bc39c5.jpg",0.681,43,0.87,0.96],"b132":["S20260306c309ff298467f/592463302a270.jpg",0.681,37,0.45,0.87],"b091":["S20260306c309ff298467f/38e195fa3a21d.jpg",0.682,31,0.3,0.83],"b145":["S20260306c309ff298467f/e11a230476e3e.jpg",0.618,37,0.3,0.79],"b004":["S20260306c309ff298467f/7aaeae52d8658.jpg",0.672,33,0.42,0.62],"b090":["S20260306c309ff298467f/9848ec8182689.jpg",0.668,38,0.3,0.57],"b056":["S20260306c309ff298467f/cbd7333b49dfc.jpg",0.681,46,0.56,0.56],"b154":["S20260306c309ff298467f/9b594b6aee565.jpg",0.642,30,0.3,0.1],"b027":["S20260306c309ff298467f/182c51f0c5a79.jpg",0.688,52,0.95,0.92],"b134":["S20260306c309ff298467f/e54b39fe1fb3b.jpg",0.681,53,0.27,0.87],"b148":["S20260306c309ff298467f/a52f900418499.jpg",0.743,62,0.29,0.87],"b001":["S20260306c309ff298467f/d3c69d03256d1.jpg",0.674,60,0.63,0.86],"b141":["S20260306c309ff298467f/b0e84af4f8918.jpg",0.61,61,0.74,0.86],"b105":["S20260306c309ff298467f/b5debe74ecfc6.jpg",0.705,62,0.94,0.85],"b147":["S20260306c309ff298467f/02691c6a09201.jpg",0.613,68,0.68,0.84],"b047":["S20260306c309ff298467f/dd5dce45f5d75.jpg",0.667,58,0.72,0.82],"b081":["S20260306c309ff298467f/607e2a2e007ec.jpg",0.681,61,0.25,0.75],"b029":["S20260306c309ff298467f/0aceb4ab2aa76.jpg",0.681,51,0.38,0.74],"b143":["S20260306c309ff298467f/c0a9d40b4ca34.jpg",0.618,58,0.79,0.34],"b034":["S20260306c309ff298467f/e3f17f9570b5e.jpg",0.635,75,0.49,0.44],"b013":["S20260306c309ff298467f/369bac5afbfe9.jpg",0.65,96,0.3,0.84],"b010":["S20260306c309ff298467f/6fad8c89c98e3.jpg",0.665,111,0.47,0.49],"b022":["S20260306c309ff298467f/cfe7f7486bdee.jpg",0.625,144,0.26,0.69],"b035":["S20260306c309ff298467f/b9cc1614c1b2a.jpg",0.705,147,0.79,0.64],"b107":["S20260306c309ff298467f/5932f70a7822a.jpg",0.705,137,0.96,0.55],"b124":["S20260306c309ff298467f/1372ea5c2b6f4.jpg",0.701,30,0.63,0.41],"b059":["S20260306c309ff298467f/342e4bf47270a.jpg",0.675,166,0.83,0.78],"b075":["S20260306c309ff298467f/dba4a1594f6ba.jpg",0.695,151,0.49,0.75],"b135":["S20260306c309ff298467f/f2f60df471fa3.jpg",0.657,180,0.23,0.83],"b015":["S20260306c309ff298467f/06fdc30dec789.jpg",0.627,185,0.78,0.78],"b106":["S20260306c309ff298467f/4b9efc64e7a98.jpg",0.705,186,0.76,0.74],"b144":["S20260306c309ff298467f/8157a82b33ce3.jpg",0.62,181,0.29,0.34],"b055":["S20260306c309ff298467f/13631b4c5b0cb.jpg",0.67,210,0.54,0.9],"b150":["S20260306c309ff298467f/82f8fb114a1a7.jpg",0.642,210,0.36,0.73],"b073":["S20260306c309ff298467f/a59acc81e7df6.jpg",0.724,201,0.5,0.69],"b092":["S20260306c309ff298467f/9972a6408682b.jpg",0.679,201,0.28,0.6],"b008":["S20260306c309ff298467f/c3e27ca48c5e7.jpg",0.627,216,0.46,0.67],"b057":["S20260306c309ff298467f/cdaca92cfb2c3.jpg",0.675,216,0.42,0.65],"b067":["S20260306c309ff298467f/cc62abb1007d5.jpg",0.642,212,0.41,0.61],"b039":["S20260306c309ff298467f/e43c91a0f9a5c.jpg",0.681,227,0.59,0.59],"b146":["S20260306c309ff298467f/1ffa2edf1e983.jpg",0.613,249,0.25,0.68],"b032":["S20260306c309ff298467f/85b08c5eddd40.jpg",0.739,298,0.39,0.7],"b110":["S20260306c309ff298467f/640181439e43b.jpg",0.675,344,0.28,0.66],"b103":["S20260306c309ff298467f/89f61c8bbfd55.jpg",0.657,357,0.33,0.75],"b162":["S20260306c309ff298467f/5418fb0ee5ecf.jpg",0.667,359,0.87,0.75],"b014":["S20260306c309ff298467f/3cb90d55d4f56.jpg",0.675,48,0.21,0.24],"b052":["S20260306c309ff298467f/72d25916638bd.jpg",0.839,129,0.06,0.27],"b108":["S20260306c309ff298467f/ce0347d617bc7.jpg",0.674,167,0.06,0.28],"b140":["S20260306c309ff298467f/7f8f1e4405328.jpg",0.635,42,0.14,0.5],"b058":["S20260306c309ff298467f/17c86b868dbf1.jpg",0.618,315,0.05,0.52],"b051":["S20260306c309ff298467f/a7fd1191c3bf2.jpg",0.657,40,0.18,0.53],"b078":["S20260306c309ff298467f/7d5c3fed6c040.jpg",0.681,86,0.15,0.58],"b160":["S20260306c309ff298467f/9a04df001e111.jpg",0.637,71,0.15,0.61],"b083":["S20260306c309ff298467f/95876f9640cb8.jpg",1.361,84,0.05,0.64],"b084":["S20260306c309ff298467f/39c85213bca49.jpg",0.662,234,0.05,0.65],"b098":["S20260306c309ff298467f/cc6c877eb252a.jpg",0.714,68,0.05,0.65],"b003":["S20260306c309ff298467f/483b395a94f4c.jpg",0.67,111,0.18,0.66],"b096":["S20260306c309ff298467f/e3f971fa6728c.jpg",0.765,203,0.02,0.66],"b102":["S20260306c309ff298467f/587dbabcdeda2.jpg",0.588,93,0.05,0.69],"b002":["S20260306c309ff298467f/76fff1a890dc8.jpg",0.67,136,0.38,0.77],"b005":["S20260306c309ff298467f/6386de22e9e94.jpg",0.681,156,0.18,0.69],"b037":["S20260306c309ff298467f/c27c5cb3a5983.jpg",0.605,287,0.07,0.7],"b117":["S20260306c309ff298467f/f9fc1a198db3d.jpg",0.751,153,0.09,0.68],"b053":["S20260306c309ff298467f/8ce1d6b2fb24e.jpg",0.675,166,0.09,0.74],"b038":["S20260306c309ff298467f/62b05d522d8c6.jpg",0.632,349,0.06,0.76],"b085":["S20260306c309ff298467f/7bb1a67afe9a8.jpg",0.674,32,0.03,0.77],"b116":["S20260306c309ff298467f/49a4f9692dd2c.jpg",0.681,230,0.07,0.77],"b136":["S20260306c309ff298467f/db97d69881afc.jpg",0.688,82,0.15,0.77],"b025":["S20260306c309ff298467f/765d7390a2b17.jpg",0.681,305,0.04,0.78],"b086":["S20260306c309ff298467f/7b509b82b1642.jpg",0.674,240,0.01,0.78],"b041":["S20260306c309ff298467f/d4a5cd3a1bb5a.jpg",0.71,249,0.03,0.79],"b088":["S20260306c309ff298467f/dd0cb8ad51992.jpg",0.64,34,0.22,0.79],"b018":["S20260306c309ff298467f/ec593de7d7a04.jpg",0.632,151,0.14,0.8],"b021":["S20260306c309ff298467f/102d6bbac7941.jpg",0.756,134,0.2,0.8],"b031":["S20260306c309ff298467f/8b9e1c2595e0d.jpg",0.677,86,0.07,0.8],"b044":["S20260306c309ff298467f/3dc5e91931d25.jpg",0.681,35,0.22,0.8],"b061":["S20260306c309ff298467f/b188ec937121a.jpg",0.681,59,0.07,0.8],"b045":["S20260306c309ff298467f/629dfdfc21398.jpg",0.681,352,0.05,0.81],"b068":["S20260306c309ff298467f/18879aacbf098.jpg",0.637,30,0.1,0.81],"b077":["S20260306c309ff298467f/55cfa5f09da1a.jpg",0.618,130,0.07,0.81],"b100":["S20260306c309ff298467f/47e82e0401582.jpg",0.65,40,0.09,0.81],"b030":["S20260306c309ff298467f/50000ee2b3654.jpg",0.627,206,0.21,0.82],"b016":["S20260306c309ff298467f/a03b0b38d8e67.jpg",0.637,71,0.05,0.83],"b080":["S20260306c309ff298467f/cf43be4c9384e.jpg",0.627,74,0.22,0.83],"b012":["S20260306c309ff298467f/771ea3a7ac74a.jpg",0.665,195,0.21,0.84],"b049":["S20260306c309ff298467f/29f622791eb5c.jpg",0.635,105,0.18,0.85],"b064":["S20260306c309ff298467f/09dea18aad5b0.jpg",0.701,357,0.12,0.85],"b070":["S20260306c309ff298467f/edd5846a21d0b.jpg",0.573,39,0.01,0.85],"b149":["S20260306c309ff298467f/75f489650ee91.jpg",0.635,52,0.11,0.87],"b019":["S20260306c309ff298467f/59042d5c5ed77.jpg",0.674,226,0.09,0.86],"b026":["S20260306c309ff298467f/ee2672c10f107.jpg",0.681,33,0.07,0.86],"b042":["S20260306c309ff298467f/370f37ff99fc6.jpg",0.618,357,0.18,0.87],"b126":["S20260306c309ff298467f/1bb6fa2140361.jpg",0.79,222,0.02,0.87],"b142":["S20260306c309ff298467f/ae06e3712180d.jpg",0.623,51,0.2,0.87],"b151":["S20260306c309ff298467f/8b2a3d3a19785.jpg",0.658,212,0.09,0.87],"b006":["S20260306c309ff298467f/1d1bb67925124.jpg",0.67,209,0.22,0.88],"b028":["S20260306c309ff298467f/fa440383c6246.jpg",0.645,34,0.11,0.88],"b036":["S20260306c309ff298467f/762b839bd96dd.jpg",0.583,37,0.18,0.88],"b069":["S20260306c309ff298467f/1b5bd3ec6346a.jpg",0.637,111,0.01,0.88],"b082":["S20260306c309ff298467f/7704d9e9dd752.jpg",0.645,114,0.03,0.88],"b043":["S20260306c309ff298467f/b21cc7d3de5ac.jpg",0.657,218,0.15,0.89],"b128":["S20260306c309ff298467f/70b4ec8787df0.jpg",0.588,71,0.08,0.89],"b024":["S20260306c309ff298467f/1f28a27ad4670.jpg",0.681,39,0.21,0.9],"b133":["S20260306c309ff298467f/33f7d8431d8c3.jpg",0.701,2,0.14,0.9],"b139":["S20260306c309ff298467f/6614a160f518a.jpg",0.627,35,0.04,0.9],"b109":["S20260306c309ff298467f/803199f7c9435.jpg",0.635,340,0.07,0.91],"b089":["S20260306c309ff298467f/17fb6d8c83288.jpg",0.67,46,0.01,0.92],"b060":["S20260306c309ff298467f/cb3bb77c3eb78.jpg",0.657,353,0.01,0.93],"b076":["S20260306c309ff298467f/8495ec3548867.jpg",0.627,52,0.17,0.93],"b087":["S20260306c309ff298467f/8f83631988499.jpg",0.665,85,0.03,0.93],"b007":["S20260306c309ff298467f/62518fa1c4826.jpg",0.573,28,0.01,0.94],"b048":["S20260306c309ff298467f/0bc1f3118abaa.jpg",0.667,62,0.05,0.94],"b020":["S20260306c309ff298467f/243235e3a21f5.jpg",0.65,30,0.19,0.95],"b040":["S20260306c309ff298467f/e90a686cf2256.jpg",0.632,323,0.2,0.95],"b054":["S20260306c309ff298467f/19dd431dfb180.jpg",0.679,45,0.06,0.95],"b118":["S20260306c309ff298467f/340fa79f0a0a4.jpg",0.667,0,0.0,0.95],"b023":["S20260306c309ff298467f/addb1db257300.jpg",0.66,219,0.1,0.96],"b062":["S20260306c309ff298467f/a887fb515bded.jpg",0.64,216,0.08,0.96],"b104":["S20260306c309ff298467f/f7c2cf62b79ca.jpg",0.707,62,0.05,0.97],"b011":["S20260306c309ff298467f/6cfac4ca79808.jpg",0.663,59,0.18,0.98],"b163":["S20260306c309ff298467f/cc05c89b35f5d.jpg",0.693,25,0.07,0.9],"b164":["S20260306c309ff298467f/049d91b82cdd9.jpg",0.688,39,0.13,0.84],"b165":["S20260306c309ff298467f/7693dbf933647.jpg",0.578,344,0.12,0.96]};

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
