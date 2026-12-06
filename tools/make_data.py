"""일정(구글 캘린더 → data/schedule.js). 책·글·모임·작업은 sync.py 가 구글 시트에서 만든다."""
import json, re, colorsys, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
LIB = Path("/Users/tablegraphy/Documents/테이블그라피/3. 클로드 works/1. saysiot/사이시옷 도서관/작업")
CAL = sys.argv[1] if len(sys.argv) > 1 else None

def js(name, obj):
    (ROOT / "data" / f"{name}.js").write_text(
        f"window.TG=window.TG||{{}};window.TG.{name}=" + json.dumps(obj, ensure_ascii=False, separators=(",", ":")) + ";\n", encoding="utf-8")

# ---- 일정 ----
if CAL:
    d = json.load(open(CAL, encoding="utf-8"))
    keep = re.compile(r"^\[정기\] (게임하는 사이|회고모임|만드는 사이, 회고OO|손끝에 대화)|^손끝에 대화|^사이시옷 연말 모임|^만드는OO 회고전")
    names = {"게임하는 사이": "게임하는 사이", "회고모임": "만드는 사이, 회고OO", "만드는 사이, 회고OO": "만드는 사이, 회고OO",
             "손끝에 대화": "손끝의 대화", "사이시옷 연말 모임": "사이시옷 연말 모임", "만드는OO 회고전": "서교국제회고전"}
    kind = {"게임하는 사이": "정기", "만드는 사이, 회고OO": "정기", "손끝의 대화": "정기", "사이시옷 연말 모임": "이벤트", "서교국제회고전": "이벤트"}
    ev = []
    for e in d["events"]:
        s = e.get("summary", "")
        if not keep.search(s): continue
        key = re.sub(r"^\[정기\] ", "", s)
        nm = names.get(key, key)
        st = e["start"]; en = e["end"]
        date = (st.get("dateTime") or st.get("date"))[:10]
        t1 = st.get("dateTime", "")[11:16]; t2 = en.get("dateTime", "")[11:16]
        end_date = (en.get("dateTime") or en.get("date"))[:10]
        tt = (t1 + "–" + t2) if t1 else ""
        if nm == "서교국제회고전": tt = "1.23–24 이틀간 여섯 세션"
        ev.append({"d": date, "t": tt, "n": nm, "k": kind.get(nm, "")})
    ev.sort(key=lambda x: x["d"])
    js("schedule", ev)
    print("schedule", len(ev))
