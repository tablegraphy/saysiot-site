"""6개 페이지 HTML을 만든다. 문구는 여기와 data/*.js(시트에서 올 내용)에 있다."""
from pathlib import Path
ROOT = Path(__file__).resolve().parent.parent
NAV = [("meet", "만나고"), ("books", "읽고"), ("essays", "쓰고"), ("lab", "만들고"), ("tablegraphy", "일하고")]
MAP = "https://map.naver.com/p/search/" + "%EC%84%9C%EC%9A%B8%20%EB%A7%88%ED%8F%AC%EA%B5%AC%20%EC%96%91%ED%99%94%EB%A1%9C7%EA%B8%B8%2014"

import re, json
# 아임웹에서 쓰는 주소(사이트 주소 뒤). 아임웹 페이지를 만들 때 이 주소로 만든다
PATHS = {"index": "/", "meet": "/meet", "books": "/books", "essays": "/essays", "lab": "/lab", "tablegraphy": "/tablegraphy"}
FOOT = '''<footer><div class="wrap">
<div><a href="https://www.instagram.com/saysiot/" target="_blank" rel="noopener">@saysiot ↗</a><a class="gap" href="https://www.instagram.com/tablegraphy/" target="_blank" rel="noopener">@tablegraphy ↗</a></div>
<div>사이시옷은 테이블그라피가 만들어가는 브랜드입니다.</div>
<div class="addr">서울 마포구 양화로7길 14, 5층</div>
</div></footer>'''
TITLES = {}

def head_html(slug, href, keep):
    nav = "".join(f'<a href="{href(k)}"{" data-keep" if keep else ""}{" aria-current=page" if k == slug else ""}>{v}</a>' for k, v in NAV)
    return f'<header><div class="wrap"><a class="logo" href="{href("index")}"{" data-keep" if keep else ""}>사이시옷</a><nav>{nav}</nav></div></header>'

def page(slug, title, body, scripts=(), data=(), wide=False):
    ds = "".join(f'<script src="data/{d}.js"></script>' for d in data)
    ss = "".join(f'<script src="assets/{s}.js"></script>' for s in scripts)
    cls = "wrap wide" if wide else "wrap"
    main = f'<main><div class="{cls}">\n{body}\n</div></main>'
    # 아임웹용 조각: 머리·본문·바닥을 한 덩어리로(그림자 DOM 안에 들어간다)
    (ROOT / "embed").mkdir(exist_ok=True)
    (ROOT / "embed" / f"{slug}.html").write_text(head_html(slug, lambda k: PATHS[k], False) + main + FOOT, encoding="utf-8")
    TITLES[slug] = {"title": title, "data": list(data), "scripts": list(scripts)}
    return f'''<!doctype html>
<html lang="ko" data-page="{slug}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{title}</title><link rel="stylesheet" href="assets/style.css"></head>
<body>
{head_html(slug, lambda k: k + ".html", True)}
{main}
{FOOT}
<script src="assets/app.js"></script>{ds}{ss}
</body></html>
'''

def kv(rows, cls=""):
    return f'<dl class="kv {cls}">' + "".join(f"<dt>{k}</dt><dd>{v}</dd>" for k, v in rows) + "</dl>"

HEAD = ("좋은 대화를 나누고 집에 들어갈 때면 조금 더 나은 사람이 됩니다. 사이시옷은 그 다정한 기운이 오래 남도록 "
        "모임을 열고, 때로는 대화에서 나온 것들을 콘텐츠로 만드는 공간입니다.")
MEET_HEAD = ("좋은 대화를 나누고 집에 들어갈 때면 조금 더 나은 사람이 됩니다. 사이시옷은 그 다정한 기운을 오래 남기려고 모임을 엽니다. "
             "일과 일 사이에 느리고 비효율적인 것들로 채울 시간과 공간이 필요하다고 생각했습니다. 가르치거나 참견하지 않고, "
             "잠시 숨을 고르며 서로의 요즘을 나눕니다. 때로는 대화에서 나온 것들을 모아 콘텐츠로 만듭니다.")

# 메인
main = f'''
<h1>사이시옷</h1>
<div class="col"><p>{HEAD}</p></div>

<section class="sec" id="space"><h2>공간</h2>
{kv([("5층", "큰 테이블 하나와 작은 테이블 둘, 테라스가 있습니다."), ("인원", "대화하는 모임은 8명 안팎, 노트북으로 작업하는 모임은 최대 10명까지 편하게 앉습니다. 11명 이상은 문의해 주세요."), ("예약", "네이버 예약에서 사이시옷을 찾아 주세요.")])}
</section>

<section class="sec" id="visit"><h2>찾아오는 길</h2>
{kv([("주소", "서울 마포구 양화로7길 14, 5층 (서교동)"), ("가까운 역", "합정역 2번 출구에서 걸어서 1분"), ("주차", "건물 주차는 어렵습니다."), ("지도", f'<a href="{MAP}" target="_blank" rel="noopener">네이버 지도에서 보기 ↗</a>')])}
</section>

<section class="sec" id="insta"><h2>인스타그램</h2>
{kv([("모임·공간", '<a href="https://www.instagram.com/saysiot/" target="_blank" rel="noopener">@saysiot ↗</a>'), ("팟캐스트", '<a href="https://www.instagram.com/saysiot.podcast/" target="_blank" rel="noopener">@saysiot.podcast ↗</a>')])}
</section>
'''
(ROOT / "index.html").write_text(page("index", "사이시옷", main), encoding="utf-8")

(ROOT / "meet.html").write_text(page("meet", "만나고 · 사이시옷", f'''
<h1>모임을 좋아하는 내향인입니다</h1>
<p class="tabs m"><button type="button" data-v="list" aria-pressed="true">목록</button><button type="button" data-v="cal" aria-pressed="false">달력</button></p>
<div id="lv"><div class="list" id="up"></div></div>
<div id="cv" hidden>
<div class="cal-h m"><button type="button" id="pv" aria-label="이전 달">‹</button><span id="mn"></span><button type="button" id="nx" aria-label="다음 달">›</button></div>
<div class="cal" id="cal"></div>
<div class="list" id="ml"></div>
</div>
<section class="sec"><h2>모임</h2><div class="col"><p>{MEET_HEAD}</p></div></section>
<section class="sec"><h2>정기 모임</h2><div id="reg"></div></section>
<section class="sec"><h2>이벤트</h2><div id="one"></div></section>
''', scripts=["schedule", "meetups"], data=["schedule", "meetups", "books"]), encoding="utf-8")

(ROOT / "books.html").write_text(page("books", "읽고 · 사이시옷", '''
<h1>오늘도 글로 배웁니다</h1>
<div class="chips m" id="chips" hidden></div>
<div class="wall" id="wall"></div>
''', scripts=["books"], data=["books"]), encoding="utf-8")

(ROOT / "essays.html").write_text(page("essays", "쓰고 · 사이시옷", '''
<h1>작가는 아니지만 꾸준히 씁니다</h1>
<div class="es" id="es"><div class="idx" id="idx"><div class="chips m" id="yc"></div><div class="rows" id="rows"></div><div class="pg m" id="pg"></div></div><article class="rd" id="rd"></article></div>
''', scripts=["essays"], data=["essays"]), encoding="utf-8")

LAB = [
 ("듣는 사이", "팟캐스트", "팟캐스트를 들으면서 들은 시간에 맞춰 댓글을 남기는 사이트입니다. 같은 방송을 들은 사람들의 이야기가 시간순으로 쌓입니다.", "saypod.saysiot.com", "https://saypod.saysiot.com/"),
 ("변한 사이", "도구", "PDF와 이미지를 서로 바꿔 주는 웹앱입니다.", "convert.saysiot.com", "https://convert.saysiot.com/"),
 ("팟캐스트 사이시옷", "팟캐스트", "기획과 진행, 제작을 맡고 있습니다. 팟빵, 애플 팟캐스트, 스포티파이에서 들을 수 있습니다.", "", ""),
 ("거북목 라디오", "팟캐스트", "터틀넥프레스와 함께 진행하고 제작합니다. 팟빵, 애플 팟캐스트, 스포티파이에서 들을 수 있습니다.", "", ""),
]
lab = "".join(f'<div><div><h3>{n}</h3><div class="m dim">{k}</div></div><div><p>{d}</p>' + (f'<p class="m"><a href="{u}" target="_blank" rel="noopener">{a} ↗</a></p>' if u else "") + "</div></div>" for n, k, d, a, u in LAB)
(ROOT / "lab.html").write_text(page("lab", "만들고 · 사이시옷", f'''
<h1>좋아하는 것을 만듭니다</h1>
<div class="list lab">{lab}</div>
''', ), encoding="utf-8")
(ROOT / "tablegraphy.html").write_text(page("tablegraphy", "일하고 · 사이시옷", f'''
<h1>무해하고 다정한 콘텐츠를 만듭니다, 테이블그라피</h1>
<div id="tw"></div>
<section class="sec"><h2>함께한 곳</h2>
{kv([("파트너", '<span id="tp"></span>'), ("작가", '<span id="ta"></span>'), ("인터뷰이", '<span id="ti"></span>')])}
</section>
<section class="sec"><h2>문의</h2>
{kv([("이메일", '<a href="mailto:tablegraphy@naver.com">tablegraphy@naver.com</a>'), ("인스타그램", '<a href="https://www.instagram.com/tablegraphy/" target="_blank" rel="noopener">@tablegraphy ↗</a>')])}
</section>
''', scripts=["tablegraphy"], data=["tablegraphy"]), encoding="utf-8")
# 아임웹용 스타일(그림자 DOM 안에서만 쓰인다)과 페이지 목록
css = (ROOT / "assets" / "style.css").read_text(encoding="utf-8")
css = css.replace(":root{", ".sy{", 1)
css = re.sub(r"\[data-page=(\w+)\]\{", r".sy[data-page=\1]{", css)
css = re.sub(r"\[data-c=[^\]]*\]\{[^}]*\}", "", css)
css = re.sub(r"html\{[^}]*\}", "", css, count=1)
css = css.replace("body{word-break", ".sy{word-break", 1)
(ROOT / "embed" / "embed.css").write_text(css, encoding="utf-8")
(ROOT / "embed" / "pages.json").write_text(json.dumps(TITLES, ensure_ascii=False, indent=1), encoding="utf-8")
print("pages ok")
