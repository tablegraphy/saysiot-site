"""구글 시트 '사이시옷 홈페이지 내용(자동반영)'(xlsx로 내려받은 파일) → data/*.js
사용: uv run --with openpyxl --with pillow python tools/sync.py <시트.xlsx> [--covers 표지폴더]
책(표지 썸네일·색 순서), 글, 모임, 작업·함께한 곳을 다시 만든다. 일정은 make_data.py(캘린더)가 따로 만든다."""
import json, re, sys, colorsys, urllib.request, io
from pathlib import Path
from PIL import Image
from openpyxl import load_workbook

ROOT = Path(__file__).resolve().parent.parent
args = sys.argv[1:]
covers = Path("/Users/tablegraphy/Documents/테이블그라피/3. 클로드 works/1. saysiot/사이시옷 도서관/작업/covers")
if "--covers" in args:
    i = args.index("--covers"); covers = Path(args[i + 1]); del args[i:i + 2]
wb = load_workbook(args[0], data_only=True)

def js(name, obj, var=None):
    (ROOT / "data" / f"{name}.js").write_text(
        f"window.TG=window.TG||{{}};window.TG.{var or name}=" + json.dumps(obj, ensure_ascii=False, separators=(",", ":")) + ";\n", encoding="utf-8")

def table(name):
    ws = wb[name]; rows = list(ws.iter_rows(values_only=True))
    hdr = [str(h or "").split("(")[0].strip() for h in rows[0]]
    out = []
    for r in rows[1:]:
        if not any(x not in (None, "") for x in r): continue
        out.append({h: (str(x).strip() if isinstance(x, str) else x) for h, x in zip(hdr, r) if h})
    return out

def shown(r):  # 표시 칸이 비어 있으면 Y
    return str(r.get("표시") or "Y").strip().upper() != "N"

warn = []

# ---- 책 ----
def load_cover(ref, bid):
    if ref.startswith("http"):
        data = urllib.request.urlopen(urllib.request.Request(ref, headers={"User-Agent": "Mozilla/5.0"}), timeout=30).read()
        return Image.open(io.BytesIO(data)).convert("RGB"), f"{bid}.jpg"
    p = covers / ref
    if not p.exists():
        thumb = ROOT / "img" / "books" / ref   # 표지 원본이 없으면 이미 만든 썸네일을 쓴다
        if not thumb.exists(): return None, None
        p = thumb
    return Image.open(p).convert("RGB"), ref

def aladin_cover(link, bid):
    """서점 페이지가 알라딘이면 og:image 표지를 받아 covers 폴더에 저장한다"""
    if "aladin.co.kr" not in (link or ""): return None
    try:
        html = urllib.request.urlopen(urllib.request.Request(link, headers={"User-Agent": "Mozilla/5.0"}), timeout=30).read().decode("utf-8", "ignore")
        m = re.search(r'og:image"\s+content="([^"]+)"', html)
        if not m: return None
        data = urllib.request.urlopen(urllib.request.Request(m.group(1), headers={"User-Agent": "Mozilla/5.0"}), timeout=30).read()
        covers.mkdir(parents=True, exist_ok=True)
        (covers / f"{bid}.jpg").write_bytes(data)
        return f"{bid}.jpg"
    except Exception as e:
        warn.append(f"알라딘 표지를 못 받음: {bid} ({e})"); return None

books = []; blanks = []
for r in table("책"):
    if not shown(r) or not r.get("제목"): continue
    ref = r.get("표지 파일") or ""
    if not ref and (covers / f"{r.get('번호')}.jpg").exists(): ref = f"{r.get('번호')}.jpg"   # 번호.jpg 가 있으면 쓴다
    if not ref and (ROOT / "img" / "books" / f"{r.get('번호')}.jpg").exists(): ref = f"{r.get('번호')}.jpg"   # 이미 만든 썸네일
    aladin_new = False
    if not ref:
        ref = aladin_cover(r.get("서점 페이지"), r.get("번호")) or ""; aladin_new = bool(ref)
    im, fn = load_cover(ref, r.get("번호")) if ref else (None, None)
    if im is None:   # 표지가 없는 책(독립출판·절판 등)은 맨 뒤에 회색 네모로
        blanks.append({"id": r.get("번호"), "t": r["제목"], "a": r.get("저자") or "", "p": r.get("출판사") or "", "f": "",
                       "ar": 0.68, "h": 0, "s": 0, "v": 0, "m": [x.strip() for x in re.split(r"[,，]", r.get("연결 모임") or "") if x.strip()]})
        continue
    w, h = im.size
    th = im.copy(); th.thumbnail((260, 400))
    if not (ROOT / "img" / "books" / fn).exists() or (covers / fn).exists() or ref.startswith("http") or aladin_new:   # 이미 있는 썸네일은 다시 저장하지 않는다
        th.save(ROOT / "img" / "books" / fn, quality=72, optimize=True)
    c = im.crop((int(w*.1), int(h*.1), int(w*.9), int(h*.9))).resize((24, 24))
    px = list(c.get_flattened_data() if hasattr(c, "get_flattened_data") else c.getdata()); n = len(px)
    hh, ss, vv = colorsys.rgb_to_hsv(sum(p[0] for p in px)/n/255, sum(p[1] for p in px)/n/255, sum(p[2] for p in px)/n/255)
    m = [x.strip() for x in re.split(r"[,，]", r.get("연결 모임") or "") if x.strip()]
    books.append({"id": r.get("번호"), "t": r["제목"], "a": r.get("저자") or "", "p": r.get("출판사") or "", "f": fn,
                  "ar": round(th.size[0]/th.size[1], 3), "h": round(hh*360), "s": round(ss, 2), "v": round(vv, 2), "m": m})
colored = sorted([b for b in books if b["s"] > .22], key=lambda b: (round(b["h"]/20), -b["v"]))
neutral = sorted([b for b in books if b["s"] <= .22], key=lambda b: b["v"])
books = colored + neutral + blanks
# 시안용 임의 연결(주소에 ?demo=1 을 붙였을 때만 보임). 시트의 연결 모임이 채워지면 이 줄은 지워도 된다
if not any(b["m"] for b in books) and len(books) > 23:
    for name, lst in {"만드는 사이, 회고OO": books[3:7], "게임하는 사이": books[20:23]}.items():
        for b in lst: b["demo"] = [name]
js("books", books)

# ---- 글 ----
def clean(t):
    lines = str(t).rstrip().split("\n")
    while lines and (not lines[-1].strip() or re.fullmatch(r"(#\S+\s*)+", lines[-1].strip())):
        lines.pop()
    return "\n".join(lines).strip()
ess = [r for r in table("글") if shown(r) and r.get("본문")]
ess.sort(key=lambda r: str(r["날짜"])[:10], reverse=True)
out = []
for i, r in enumerate(ess):
    body = clean(r["본문"])
    out.append({"i": i, "d": str(r["날짜"])[:10], "n": len(body), "f": re.sub(r"\s+", " ", body)[:40], "b": body,
                "u": r.get("링크") or "", "x": str(r.get("계정") or "").lstrip("@")})
js("essays", out)

# ---- 모임 ----
ms = []
rows_m = table("모임")
extra = ROOT / "tools" / "source" / "extra_meetups.json"   # 시트에 아직 없는 모임(시트에 옮기면 이 파일은 지운다)
if extra.exists():
    have = {r.get("이름") for r in rows_m}
    rows_m += [r for r in json.load(open(extra, encoding="utf-8")) if r["이름"] not in have]
for r in rows_m:
    if not shown(r) or not r.get("이름"): continue
    k = "정기" if r.get("구분") == "정기" else "이벤트"
    ms.append({"o": r.get("순서") or 99, "n": r["이름"], "k": k, "l": r.get("한 줄") or "", "i": r.get("소개") or "",
               "p": r.get("기간") or "", "t": r.get("시간·주기") or "", "w": r.get("장소") or "", "s": r.get("상태") or "", "h": r.get("링크") or ""})
ms.sort(key=lambda m: float(m["o"]))
for m in ms: m["o"] = int(float(m["o"]))
names_m = [m["n"] for m in ms]
for b in books + []:
    fixed = []
    for x in b["m"]:
        hit = [n for n in names_m if n == x] or [n for n in names_m if n.startswith(x)]
        fixed.append(hit[0] if len(hit) == 1 else x)
    b["m"] = fixed
js("books", books)
js("meetups", ms)

# ---- 작업·함께한 곳 ----
K = {"영상": "video", "오프라인": "offline", "팟캐스트": "audio", "온라인": "online", "책·글": "text", "책": "text", "글": "text"}
def last_year(s):
    y = re.findall(r"\d{4}", str(s or "")); return int(y[-1]) if y else 0
works = []
for r in table("작업"):
    if not shown(r) or not r.get("작업명"): continue
    if r.get("구분") not in K: warn.append(f"작업 구분을 모름: {r.get('작업명')} ({r.get('구분')})"); continue
    works.append({"y": str(r.get("연도") or ""), "k": K[r["구분"]], "n": r["작업명"], "c": r.get("클라이언트") or "",
                  "r": r.get("맡은 일") or "", "u": r.get("링크") or "", "s": last_year(r.get("연도"))})
works.sort(key=lambda w: -w["s"])
about = {r["항목"]: r.get("이름") for r in table("함께한 곳")}
ig = (about.get("인스타그램") or "@tablegraphy https://www.instagram.com/tablegraphy/").split()
js("tablegraphy", {"works": works, "partners": about.get("함께한 곳") or "", "artists": about.get("작가") or "",
                   "interviewees": about.get("인터뷰") or "", "ig": {"handle": ig[0], "url": ig[1] if len(ig) > 1 else ""}}, var="tg")

print(f"책 {len(books)}, 글 {len(out)}, 모임 {len(ms)}, 작업 {len(works)}")
for w in warn: print("확인:", w)
