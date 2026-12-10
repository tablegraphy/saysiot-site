"""'걷고' 페이지의 아임웹 코드 위젯 -> imweb/walk.html
지도·목록의 모양과 동작은 ../../동네 지도/homepage/build.py, 장소는 같은 폴더 places.json 에서 온다(네이버 공유 지도 2개).
장소를 바꾸면 places.json 갱신 -> 이 파일 실행 -> 아임웹 /walk 위젯에 붙여 넣고 게시."""
import json, re, runpy
from pathlib import Path
ROOT = Path(__file__).resolve().parent.parent
g = runpy.run_path(str(ROOT.parent.parent / "동네 지도/homepage/build.py"))
NAV = [("meet", "만나고"), ("books", "읽고"), ("text", "쓰고"), ("lab", "만들고"), ("walk", "걷고"), ("tablegraphy", "일하고")]
HUE = 25

css = (g["css"] + g["extra"]).replace(":root{", ".sy{", 1)
css = re.sub(r"\[data-page=(\w+)\]\{", r".sy[data-page=\1]{", css)
css = re.sub(r"\[data-c=[^\]]*\]\{[^}]*\}", "", css)
css = re.sub(r"html\{[^}]*\}", "", css, count=1)
css = css.replace("body{word-break", ".sy{word-break", 1)
css = re.sub(r"/\*.*?\*/", "", css, flags=re.S)

nav = "".join(f'<a href="/{k}"{" aria-current=page" if k == "walk" else ""}>{v}</a>' for k, v in NAV)
header = f'<header><div class="wrap"><a class="logo" href="/">사이시옷</a><nav>{nav}</nav></div></header>'
main = re.search(r"<main>.*?</main>", g["page"], re.S).group(0)
html = header + main + g["footer"]

js = g["js"]
js = re.sub(r"^\s*//.*$", "", js, flags=re.M)
js = js.replace("document.getElementById", "R.getElementById").replace("document.querySelectorAll", "R.querySelectorAll")
js = js.replace('"http://www.w3.org/2000/svg"', '"http:"+"//www.w3.org/2000/svg"').replace('"https://map.naver.com/p/entry/place/"', '"https:"+"//map.naver.com/p/entry/place/"')

def q(s):
    return json.dumps(s, ensure_ascii=False).replace("</", "<\\/")

HIDE = "#doz_header_wrap,#inline_header_fixed,._new_fixed_header,#doz_footer_wrap,#footer_wrap,.footer_wrap,#doz_mobile_footer,#mobile_footer{display:none!important}"
code = f"""<div id="sy-root" data-page="walk"></div>
<script>
(function(){{
var host=document.getElementById("sy-root");if(!host||host.__sy)return;host.__sy=1;
host.style.cssText="display:block;min-height:100vh";
var R=host.attachShadow({{mode:"open"}});
var st=document.createElement("style");st.id="sy-page-style";
st.textContent={q("html,body,#doz_body_wrap,#doz_wrap,#doz_body,.doz_body{background:hsl(%d 18%% 38%%)!important}html,body{overflow-x:clip!important}" % HUE + HIDE)};document.head.appendChild(st);
R.innerHTML="<div class=\\"sy\\" data-page=\\"walk\\">"+{q(html)}+"</div>";
var sty=document.createElement("sty"+"le");sty.textContent={q(css)};R.insertBefore(sty,R.firstChild);
{js}
}})();
</script>
"""
assert "<style" not in code
(ROOT / "imweb/walk.html").write_text(code, encoding="utf-8")
print("imweb/walk.html", len(code), "자")
