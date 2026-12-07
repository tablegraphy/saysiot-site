"""아임웹 코드 위젯에 그대로 붙여 넣을 덩어리를 페이지마다 만든다 -> imweb/<페이지>.html
GitHub 에서 파일을 받아 오지 않는다. CSS·HTML·스크립트는 덩어리 안에 들어 있고, 데이터만 시트 앱스 스크립트(tools/apps_script)에서 받는다.
주의: 아임웹은 코드 위젯을 저장할 때 주석을 지우므로 주석에 의존하는 코드를 쓰지 않는다."""
import json, re
from pathlib import Path
ROOT = Path(__file__).resolve().parent.parent
FEED = re.search(r"https://script\.google\.com/macros/s/[\w-]+/exec", (ROOT / "tools/apps_script/README.md").read_text(encoding="utf-8")).group(0)
HUE = {"index": 215, "meet": 170, "books": 275, "essays": 345, "lab": 125, "tablegraphy": 300}
PATHS = {"index": "/", "meet": "/meet", "books": "/books", "essays": "/essays", "lab": "/lab", "tablegraphy": "/tablegraphy"}
KEY = {"books": "books", "essays": "essays", "meetups": "meetups", "tablegraphy": "tg"}   # 데이터 이름 -> 앱스 스크립트 d 값
pages = json.loads((ROOT / "embed/pages.json").read_text(encoding="utf-8"))
css = (ROOT / "embed/embed.css").read_text(encoding="utf-8")
css = re.sub(r"/\*.*?\*/", "", css, flags=re.S)

def js(name):
    t = (ROOT / "assets" / f"{name}.js").read_text(encoding="utf-8")
    t = re.sub(r"/\*.*?\*/", "", t, flags=re.S)
    t = t.replace("imgBase+b.f", "b.f")       # 표지는 시트 데이터에서 아임웹 주소로 온다
    for n in ("$", "hrefOf", "imgBase", "esc", "fmtDate", "keep"):   # 아임웹의 jQuery($)를 덮어쓰지 않도록 전역이 아닌 지역 변수로
        t = t.replace(f"window.{n}=", f"{n}=")
    return t

def q(s):  # 문자열 안의 // 와 </script 가 깨지지 않게
    return json.dumps(s, ensure_ascii=False).replace("</", "<\\/")

out = ROOT / "imweb"; out.mkdir(exist_ok=True)
for page, info in pages.items():
    html = (ROOT / "embed" / f"{page}.html").read_text(encoding="utf-8")
    need = [KEY[d] for d in info["data"]]
    body = "\n".join(js(n) for n in ["app"] + info["scripts"])
    code = f"""<div id="sy-root" data-page="{page}"></div>
<script>
(function(){{
var host=document.getElementById("sy-root");if(!host||host.__sy)return;host.__sy=1;
host.style.cssText="display:block;min-height:100vh";
var root=host.attachShadow({{mode:"open"}});
var CSS={q(css)},HTML={q(html)},NEED={json.dumps(need)},FEED="https:"+"//script.google.com/macros/s/{FEED.split('/s/')[1]}";
var HIDE="#doz_header_wrap,#inline_header_fixed,._new_fixed_header,#doz_footer_wrap,#footer_wrap,.footer_wrap,#doz_mobile_footer,#mobile_footer{{display:none!important}}";
var st=document.createElement("style");st.id="sy-page-style";
st.textContent="html,body,#doz_body_wrap,#doz_wrap,#doz_body,.doz_body{{background:hsl({HUE[page]} 18% 38%)!important}}"+HIDE;document.head.appendChild(st);
function paint(){{
  root.innerHTML="<div class=\\"sy\\" data-page=\\"{page}\\">"+HTML+"</div>";
  var sty=document.createElement("sty"+"le");sty.textContent=CSS;root.insertBefore(sty,root.firstChild); /* 아임웹은 코드 안의 style 태그 글자를 지운다 */
  var bg=getComputedStyle(root.querySelector(".sy")).getPropertyValue("--bg").trim();
  st.textContent="html,body,#doz_body_wrap,#doz_wrap,#doz_body,.doz_body{{background:"+bg+"!important}}html,body{{overflow-x:clip!important}}"+HIDE;
}}
function start(TG){{
  window.SYR=root;window.SY_BASE="";window.TG=TG;
  window.SY_PATHS={json.dumps(PATHS)};
  (function(){{
  var $,hrefOf,imgBase,esc,fmtDate,keep;
{body}
  }})();
}}
paint();
if(!NEED.length){{start({{}});return}}
var cache={{}},have=true;
NEED.forEach(function(n){{var t=null;try{{t=localStorage.getItem("sy_d1_"+n)}}catch(e){{}}if(t){{try{{cache[n]=JSON.parse(t)}}catch(e){{}}}}if(!cache[n])have=false}});
if(have)start(cache);
Promise.all(NEED.map(function(n){{return fetch(FEED+"?d="+n).then(function(r){{return r.text()}})}})).then(function(txts){{
  var fresh={{}},changed=!have;
  NEED.forEach(function(n,i){{var t=txts[i];fresh[n]=JSON.parse(t);try{{if(localStorage.getItem("sy_d1_"+n)!==t){{localStorage.setItem("sy_d1_"+n,t);changed=true}}}}catch(e){{changed=true}}}});
  if(changed){{if(have)paint();start(fresh)}}
}}).catch(function(e){{
  if(!have)root.querySelector(".sy").insertAdjacentHTML("beforeend","<p style=\\"padding:0 56px\\">불러오지 못했습니다. 잠시 뒤 다시 열어 주세요.</p>");
}});
}})();
</script>
"""
    (out / f"{page}.html").write_text(code, encoding="utf-8")
    print(page, len(code), "자")
