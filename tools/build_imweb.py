"""아임웹 코드 위젯에 그대로 붙여 넣을 덩어리를 페이지마다 만든다 -> imweb/<페이지>.html
GitHub 에서 파일을 받아 오지 않는다. CSS·HTML·스크립트와 데이터 사본(SEED)은 덩어리 안에 들어 있고, 열 때 시트 앱스 스크립트(tools/apps_script)에서 최신값을 받아 달라졌을 때만 바꾼다.
글(essays)은 사본 이후의 새 글만 받는다(&since=). 빌드할 때 앱스 스크립트와 캘린더 피드에서 사본을 받아 오므로 인터넷이 필요하다.
주의: 아임웹은 코드 위젯을 저장할 때 주석을 지우므로 주석에 의존하는 코드를 쓰지 않는다."""
import json, re, time, urllib.request
from datetime import date, datetime
from pathlib import Path
ROOT = Path(__file__).resolve().parent.parent
FEED = re.search(r"https://script\.google\.com/macros/s/[\w-]+/exec", (ROOT / "tools/apps_script/README.md").read_text(encoding="utf-8")).group(0)
HUE = {"index": 215, "meet": 170, "books": 275, "essays": 345, "lab": 125, "tablegraphy": 300}
PATHS = {"index": "/", "meet": "/meet", "books": "/books", "essays": "/text", "lab": "/lab", "walk": "/walk", "tablegraphy": "/tablegraphy"}
KEY = {"books": "books", "essays": "essays", "meetups": "meetups", "tablegraphy": "tg"}   # 데이터 이름 -> 앱스 스크립트 d 값
pages = json.loads((ROOT / "embed/pages.json").read_text(encoding="utf-8"))
css = (ROOT / "embed/embed.css").read_text(encoding="utf-8")
css = re.sub(r"/\*.*?\*/", "", css, flags=re.S)

UA = {"User-Agent": "Mozilla/5.0"}
def fetch(url):
    last = None
    for _ in range(3):
        try:
            return urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=90).read().decode("utf-8")
        except Exception as e:
            last = e; time.sleep(2)
    raise last

def lit(obj):   # 사본을 JS 값으로. 아임웹이 지울 수 있는 글자(< , //, /*)를 쓰지 않는다
    s = json.dumps(obj, ensure_ascii=False, separators=(",", ":"))
    return s.replace("<", "\\u003c").replace("/", "\\/").replace("\u2028", "\\u2028").replace("\u2029", "\\u2029")

SID = datetime.now().strftime("%Y%m%d%H%M")
CAL_FEED = re.search(r"https://script\.google\.com/macros/s/[\w-]+/exec", (ROOT / "assets/schedule.js").read_text(encoding="utf-8")).group(0)
DELTA = {"essays": True}   # 새 것만 받아 덧붙이는 데이터
SEED = {}
def seed_for(n):
    if n not in SEED:
        SEED[n] = json.loads(fetch(f"{FEED}?d={n}"))
    return SEED[n]
CAL = None
def cal_seed():
    global CAL
    if CAL is None:
        j = json.loads(fetch(CAL_FEED)); today = date.today().isoformat()
        j["events"] = [e for e in j.get("events", []) if (e.get("endDate") or e.get("date") or "") >= today]
        CAL = json.dumps(j, ensure_ascii=False, separators=(",", ":"))
    return CAL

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
    seeds = {n: seed_for(n) for n in need}
    seedcal = cal_seed() if "schedule" in info["scripts"] else None
    code = f"""<div id="sy-root" data-page="{page}"></div>
<script>
(function(){{
var host=document.getElementById("sy-root");if(!host||host.__sy)return;host.__sy=1;
host.style.cssText="display:block;min-height:100vh";
var root=host.attachShadow({{mode:"open"}});
var SID="{SID}",SEED={lit(seeds)},SEEDCAL={lit(seedcal)},DELTA={json.dumps(DELTA)};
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
  window.SYR=root;window.SY_BASE="";window.TG=TG;window.SY_SEED_CAL=SEEDCAL;
  window.SY_PATHS={json.dumps(PATHS)};
  (function(){{
  var $,hrefOf,imgBase,esc,fmtDate,keep;
{body}
  }})();
}}
paint();
if(!NEED.length){{start({{}});return}}
var cache={{}},shown={{}},have=true;
function key(n){{return "sy_d2_"+SID+"_"+n}}
NEED.forEach(function(n){{var t=null;try{{t=localStorage.getItem(key(n))}}catch(e){{}}if(t){{try{{cache[n]=JSON.parse(t)}}catch(e){{}}}}if(!cache[n]&&SEED[n])cache[n]=SEED[n];if(!cache[n])have=false;else shown[n]=JSON.stringify(cache[n])}});
if(have)start(cache);
function merge(base,add){{
  var seen={{}};base.forEach(function(e){{seen[e.u||e.d+e.f]=1}});
  var nw=add.filter(function(e){{return !seen[e.u||e.d+e.f]}});
  if(!nw.length)return base;
  return nw.concat(base).map(function(e,i){{e.i=i;return e}});
}}
function ask(n){{
  var base=shown[n]?JSON.parse(shown[n]):null,u=FEED+"?d="+n;
  if(DELTA[n]&&base&&base.length)u+="&since="+base[0].d;
  return fetch(u).then(function(r){{return r.text()}}).then(function(t){{var j=JSON.parse(t);return DELTA[n]?merge(base||[],j):j}});
}}
Promise.all(NEED.map(ask)).then(function(res){{
  var fresh={{}},changed=!have;
  NEED.forEach(function(n,i){{var s=JSON.stringify(res[i]);fresh[n]=res[i];if(shown[n]!==s)changed=true;var prev=null;try{{prev=localStorage.getItem(key(n))}}catch(e){{}}if(prev!==s){{try{{localStorage.setItem(key(n),s)}}catch(e){{}}}}}});
  if(changed){{if(have)paint();start(fresh)}}
}}).catch(function(e){{
  if(!have)root.querySelector(".sy").insertAdjacentHTML("beforeend","<p style=\\"padding:0 56px\\">불러오지 못했습니다. 잠시 뒤 다시 열어 주세요.</p>");
}});
}})();
</script>
"""
    (out / f"{page}.html").write_text(code, encoding="utf-8")
    print(page, len(code), "자")
