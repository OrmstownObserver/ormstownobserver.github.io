#!/usr/bin/env python3
"""Builds the subscribable calendars in /calendars/ from town-calendar.json,
events.json and bulletin.json. Run after any edit to those files:

    python3 scripts/build_calendar_feeds.py

Three feeds, each in EN and FR: collections (pickups and the ecocentre),
council (regular sittings and other Ormstown public meetings), and all.
UIDs are stable, so an edited event updates in readers' calendars."""
import json, datetime as D, pathlib
R = pathlib.Path(__file__).resolve().parents[1]
load = lambda n: json.loads((R / n).read_text("utf-8"))
T, E, B = load("town-calendar.json"), load("events.json"), load("bulletin.json")
MF = "janvier février mars avril mai juin juillet août septembre octobre novembre décembre".split()
ME = "January February March April May June July August September October November December".split()
PICK = ("garbage", "recycling", "bulky", "leaves", "branches", "trees")
STAMP = max(T["updated"], E["updated"], B["updated"]).replace("-", "") + "T000000Z"
ZONE = """BEGIN:VTIMEZONE
TZID:America/Toronto
BEGIN:DAYLIGHT
TZOFFSETFROM:-0500
TZOFFSETTO:-0400
TZNAME:EDT
DTSTART:20070311T020000
RRULE:FREQ=YEARLY;BYMONTH=3;BYDAY=2SU
END:DAYLIGHT
BEGIN:STANDARD
TZOFFSETFROM:-0400
TZOFFSETTO:-0500
TZNAME:EST
DTSTART:20071104T020000
RRULE:FREQ=YEARLY;BYMONTH=11;BYDAY=1SU
END:STANDARD
END:VTIMEZONE""".split("\n")

def esc(s): return s.replace("\\", "\\\\").replace(";", "\\;").replace(",", "\\,").replace("\n", "\\n")
def fold(s):
    out, cur = [], ""
    for ch in s:
        if len((cur + ch).encode()) > 73: out.append(cur); cur = " " + ch
        else: cur += ch
    return out + [cur]
def day(s): return D.date.fromisoformat(s)
def deadline(s, lang):
    d = day(s); d -= D.timedelta((d.weekday() - 4) % 7 or 7)
    if lang == "fr": return f"vendredi {'1er' if d.day == 1 else d.day} {MF[d.month-1]}"
    return f"Friday, {ME[d.month-1]} {d.day}"

def event(uid, start, title, text, src, times=None, end=None, place="", alarm=None):
    c = start.replace("-", "")
    L = ["BEGIN:VEVENT", f"UID:{uid}@ormstownobserver.ca", f"DTSTAMP:{STAMP}"]
    if times:
        L.append(f"DTSTART;TZID=America/Toronto:{c}T{times[0].replace(':','')}00")
        if times[1]: L.append(f"DTEND;TZID=America/Toronto:{c}T{times[1].replace(':','')}00")
    else:
        L += [f"DTSTART;VALUE=DATE:{c}",
              f"DTEND;VALUE=DATE:{(day(end or start) + D.timedelta(1)).strftime('%Y%m%d')}", "TRANSP:TRANSPARENT"]
    L += ["SUMMARY:" + esc(title), "DESCRIPTION:" + esc("\n".join(x for x in (text, src) if x))]
    if place: L.append("LOCATION:" + esc(place))
    if alarm: L += ["BEGIN:VALARM", "ACTION:DISPLAY", "DESCRIPTION:" + esc(title), "TRIGGER:" + alarm, "END:VALARM"]
    return L + ["END:VEVENT"]

def build(feed, lang):
    g = lambda o, k: o.get(f"{k}_{lang}") or o.get(k) or ""
    out = []
    for k, s in T["services"].items():
        grp = "collections" if k in PICK + ("ecocentre",) else "council" if k == "council" else "all"
        if feed not in ("all", grp): continue
        for d in s["dates"]:
            key = "council" if k == "council" else "calendar2026" if d < "2027" else "calendar"
            place = g(s, "place")
            out.append((d, event(f"{k}-{d}", d, g(s, "title"),
                g(s, "text").replace("{deadline}", deadline(d, lang) if k == "council" else ""),
                T["sources"][key]["url"], s.get("times"), None, place + ", Ormstown" if place else "",
                "-PT6H" if k in PICK else "-P1D" if k == "council" else None)))
    sit = set(T["services"]["council"]["dates"])
    for e in E["events"]:
        civic = e["town"] == "ormstown" and e["kind"] == "civic"
        if e["id"].startswith("ormstown-conseil-") and e["date"] in sit: continue
        if feed != "all" and not (feed == "council" and civic): continue
        t = g(e, "times")
        out.append((e["date"], event("ev-" + e["id"], e["date"], g(e, "title"),
            "\n".join(x for x in (t, g(e, "text")) if x), e["source"].get("url", ""), None, e.get("end"), g(e, "place"))))
    if feed == "all":
        for b in B["items"]:
            for d in T["bulletin_days"].get(b["id"], {}).get("days", []):
                out.append((d, event(f"bu-{b['id']}-{d}", d, g(b, "title"), g(b, "text"), b.get("source", {}).get("url", ""))))
    out.sort(key=lambda x: (x[0], x[1][1]))
    name = {"collections": ("Ormstown pickups", "Collectes à Ormstown"), "council": ("Ormstown council", "Conseil d’Ormstown"),
            "all": ("Ormstown community calendar", "Calendrier communautaire d’Ormstown")}[feed][lang == "fr"]
    L = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//The Ormstown Observer//Community calendar//" + lang.upper(),
         "CALSCALE:GREGORIAN", "METHOD:PUBLISH", "X-WR-CALNAME:" + esc(name), "X-WR-TIMEZONE:America/Toronto",
         "REFRESH-INTERVAL;VALUE=DURATION:PT12H", "X-PUBLISHED-TTL:PT12H"] + ZONE
    for _, ev in out: L += ev
    L.append("END:VCALENDAR")
    (R / "calendars" / f"{feed}-{lang}.ics").write_bytes("".join(p + "\r\n" for l in L for p in fold(l)).encode())
    return len(out)

(R / "calendars").mkdir(exist_ok=True)
for f in ("collections", "council", "all"):
    print("ok", f, *(f"{l}={build(f, l)}" for l in ("en", "fr")))
