"""책장 보기 시험: 만든 화면 코드를 헤드리스 크롬에서 실제로 돌려 본다. python3 tools/test_shelf.py"""
import json, re, subprocess, tempfile, sys
from pathlib import Path
ROOT = Path(__file__).resolve().parent.parent
CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
js = (ROOT / "data/books.js").read_text(encoding="utf-8")
books = json.JSONDecoder().raw_decode(js[js.index("window.TG.books=") + 16:])[0]
for i, b in enumerate(books):
    if i % 5:
        b.update(k="data:image/gif;base64,R0lGODlhAQABAAAAACw=", kr=[.05, .08, .16][i % 3], kh=[182, 200, 225, 280][i % 4])
for b in books[::10]:
    b.pop("k", None); b["kc"] = ["#ff0000", "#000000"]
body = (ROOT / "embed/books.html").read_text(encoding="utf-8")
src = "\n".join((ROOT / f"assets/{n}.js").read_text(encoding="utf-8") for n in ("app", "books"))
css = (ROOT / "assets/style.css").read_text(encoding="utf-8")
CHECK = r"""
function run(){
  var out={},q=function(s){return document.querySelector(s)},all=function(s){return [].slice.call(document.querySelectorAll(s))};
  var total=window.TG.books.length;
  out.defaultView=q('#wall').className.indexOf('shelves')>-1?'shelf':'cover';
  q('#views [data-v=shelf]').click();
  out.spines=all('#wall .bk').length===total;
  out.unique=new Set(all('#wall .bk').map(function(e){return e.getAttribute('data-id')})).size===total;
  var w=q('#wall').getBoundingClientRect();
  out.inside=all('#wall .bk').every(function(e){var r=e.getBoundingClientRect();return r.left>=w.left-1&&r.right<=w.right+1});
  out.noPhoto=all('#wall .bk .nop').length>0;
  out.coverColor=all('#wall .bk .nop').some(function(e){return e.style.backgroundColor==='rgb(255, 0, 0)'});
  out.saved=localStorage.getItem('sy_books_view')==='shelf';
  all('#wall .bk')[3].click();out.popup=!!q('.pop')&&!q('.pop').hidden;q('.pop').click();
  var chip=all('#chips [data-n]')[1];chip.click();var n=all('#wall .bk').length;out.filtered=n>0&&n<total;all('#chips [data-n]')[0].click();
  q('#views [data-v=cover]').click();out.cover=all('#wall .bk-i').length===total&&localStorage.getItem('sy_books_view')==='cover';
  document.title='R'+JSON.stringify(out);
}
localStorage.removeItem('sy_books_view');
"""
def run(width):
    page = f'<!doctype html><html data-page="books"><meta charset="utf-8"><style>{css}</style><body>{body}<script>window.TG={{books:{json.dumps(books, ensure_ascii=False)}}};{CHECK}</script><script>{src}</script><script>try{{run()}}catch(e){{document.title="R"+JSON.stringify({{error:String(e)}})}}</script>'
    with tempfile.TemporaryDirectory() as d:
        (Path(d) / "p.html").write_text(page, encoding="utf-8")
        (Path(d) / "f.html").write_text(f'<!doctype html><iframe src="p.html" style="width:{width}px;height:900px"></iframe><script>onload=function(){{document.title=document.querySelector("iframe").contentDocument.title}}</script>', encoding="utf-8")
        dom = subprocess.run([CHROME, "--headless=new", "--disable-gpu", "--allow-file-access-from-files", "--window-size=1400,1000", "--virtual-time-budget=5000", "--dump-dom", f"file://{d}/f.html"], capture_output=True, text=True, timeout=50).stdout
    m = re.search(r"<title>R(.*?)</title>", dom, re.S)
    return json.loads(m.group(1).replace("&amp;", "&")) if m else {"error": "no result"}
bad = 0
for width, default in ((390, "cover"), (1200, "cover")):
    r = run(width)
    fails = [k for k, v in r.items() if k not in ("defaultView", "error") and v is not True]
    ok = not fails and r.get("defaultView") == default and "error" not in r
    bad += not ok
    print(width, "통과" if ok else "실패", r)
sys.exit(1 if bad else 0)
