"""구글 캘린더 비공개 iCal 주소(.ics) → make_data.py 가 읽는 JSON. 반복 일정은 펼친다.
사용: uv run --with icalendar --with recurring-ical-events python tools/ics_to_json.py <ics 주소 또는 파일> <나가는.json>"""
import sys, json, urllib.request, datetime as dt
import icalendar, recurring_ical_events

src, out = sys.argv[1], sys.argv[2]
raw = urllib.request.urlopen(src, timeout=60).read() if src.startswith("http") else open(src, "rb").read()
cal = icalendar.Calendar.from_ical(raw)
today = dt.date.today()
evs = recurring_ical_events.of(cal).between(today - dt.timedelta(days=7), today + dt.timedelta(days=500))

def part(v):
    v = v.dt
    if isinstance(v, dt.datetime):
        if v.tzinfo: v = v.astimezone(dt.timezone(dt.timedelta(hours=9)))
        return {"dateTime": v.strftime("%Y-%m-%dT%H:%M:%S")}
    return {"date": v.isoformat()}

res = [{"summary": str(e.get("SUMMARY", "")), "start": part(e["DTSTART"]), "end": part(e.get("DTEND") or e["DTSTART"])} for e in evs]
json.dump({"events": res}, open(out, "w", encoding="utf-8"), ensure_ascii=False)
print("events", len(res))
