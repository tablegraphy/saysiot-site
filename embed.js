/* 아임웹 코드 위젯에서 불러 쓰는 로더.
   위젯에는 아래 두 줄만 넣는다(data-page 만 페이지마다 다름: index, meet, books, essays, lab, tablegraphy).
   <div id="sy-root" data-page="meet"></div>
   <script src="https://tablegraphy.github.io/saysiot-site/embed.js"></script>
   내용·디자인·데이터는 모두 이 저장소에서 오므로, 저장소가 바뀌면 아임웹을 건드리지 않아도 반영된다. */
(function () {
  var cs = document.currentScript;
  var BASE = cs.src.replace(/embed\.js(\?.*)?$/, "");
  var host = document.getElementById("sy-root");
  if (!host || host.__sy) return;
  host.__sy = 1;
  var page = host.getAttribute("data-page") || "index";
  var V = "?v=" + Math.floor(Date.now() / 600000); // 10분마다 새로 받기
  host.style.cssText = "display:block;min-height:100vh";
  var root = host.attachShadow({ mode: "open" });

  // 아임웹 기본 머리·바닥을 숨기고 바탕색을 페이지 색에 맞춘다
  var HIDE = "#doz_header_wrap,#inline_header_fixed,._new_fixed_header,#doz_footer_wrap,#footer_wrap,.footer_wrap,#doz_mobile_footer,#mobile_footer{display:none!important}";
  var HUE = { index: 215, meet: 170, books: 275, essays: 345, lab: 125, tablegraphy: 300 }; // style.css 의 페이지별 --h 와 같게
  var BG0 = "hsl(" + (HUE[page] || 215) + " 18% 38%)";
  var st = document.createElement("style");
  st.id = "sy-page-style";
  // 파일을 받아 오기 전에도 아임웹 머리·바닥·흰 바탕이 번쩍이지 않게 먼저 깐다
  st.textContent = "html,body,#doz_body_wrap,#doz_wrap,#doz_body,.doz_body{background:" + BG0 + "!important}" + HIDE;
  document.head.appendChild(st);

  function load(src) {
    return new Promise(function (ok, no) {
      var s = document.createElement("script");
      s.src = BASE + src + V; s.async = false; s.onload = ok; s.onerror = no;
      document.head.appendChild(s);
    });
  }
  Promise.all([
    fetch(BASE + "embed/embed.css" + V).then(function (r) { return r.text(); }),
    fetch(BASE + "embed/" + page + ".html" + V).then(function (r) { return r.text(); }),
    fetch(BASE + "embed/pages.json" + V).then(function (r) { return r.json(); })
  ]).then(function (a) {
    var info = a[2][page] || { data: [], scripts: [] };
    root.innerHTML = "<style>" + a[0] + "</style><div class=\"sy\" data-page=\"" + page + "\">" + a[1] + "</div>";
    var bg = getComputedStyle(root.querySelector(".sy")).getPropertyValue("--bg").trim();
    st.textContent =
      "html,body,#doz_body_wrap,#doz_wrap,#doz_body,.doz_body{background:" + bg + "!important}" +
      "html,body{overflow-x:clip!important}" + // 아임웹 기본 행(doz_row)이 모바일에서 7px 넘치는 것을 막는다
      HIDE;
    window.SYR = root;
    window.SY_BASE = BASE;
    window.SY_PATHS = { index: "/", meet: "/meet", books: "/books", essays: "/essays", lab: "/lab", tablegraphy: "/tablegraphy" };
    var seq = ["assets/app.js"].concat(info.data.map(function (d) { return "data/" + d + ".js"; }), info.scripts.map(function (s) { return "assets/" + s + ".js"; }));
    return seq.reduce(function (p, s) { return p.then(function () { return load(s); }); }, Promise.resolve());
  }).catch(function (e) {
    root.innerHTML = "<p style=\"padding:40px;font:14px sans-serif\">불러오지 못했습니다. 잠시 뒤 다시 열어 주세요.</p>";
    if (window.console) console.error("[sy]", e);
  });
})();
