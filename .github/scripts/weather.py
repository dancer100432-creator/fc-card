"""기상청 동네예보(서울)에서 오늘·내일·모레 날씨를 받아 weather.json에 저장."""
import datetime as dt, json, os, re, urllib.request

URL = "https://www.weather.go.kr/w/rss/dfs/hr1-forecast.do?zone=1114055000"  # 서울 중구 명동


def parse(xml, old):
    base = dt.datetime.strptime(re.search(r"<tm>(\d{8})", xml)[1], "%Y%m%d").date()
    days = {}
    for block in re.findall(r"<data.*?</data>", xml, re.S):
        g = lambda tag: re.search(rf"<{tag}>(.*?)</{tag}>", block)[1].strip()
        date = f"{base + dt.timedelta(days=int(g('day')))}"
        d = days.setdefault(date, {"lo": None, "hi": None, "pty": [], "sky": []})
        # -999는 이미 지나간 값
        for key, tag in (("lo", "tmn"), ("hi", "tmx")):
            v = float(g(tag))
            if v > -90:
                d[key] = round(v)
        if int(g("hour")) >= 6:
            d["pty"].append(int(g("pty")))
            d["sky"].append(g("wfKor"))
    out = {}
    for date, d in days.items():
        for key in ("lo", "hi"):
            if d[key] is None:
                d[key] = old.get(date, {}).get(key)
        # 강수형태: 1 비, 2 비/눈, 3 눈, 4 소나기
        kind = "snow" if {2, 3} & set(d["pty"]) else "rain" if any(d["pty"]) else "clear" if d["sky"].count("맑음") * 2 > len(d["sky"]) else "cloud"
        out[date] = {"lo": d["lo"], "hi": d["hi"], "kind": kind}
    assert out and all(-40 < v < 50 for d in out.values() for v in (d["lo"], d["hi"]) if v is not None)
    return out


def main():
    old = json.load(open("weather.json", encoding="utf-8")) if os.path.exists("weather.json") else {}
    req = urllib.request.Request(URL, headers={"User-Agent": "Mozilla/5.0"})
    with urllib.request.urlopen(req, timeout=30) as r:
        out = parse(r.read().decode("utf-8"), old)
    with open("weather.json", "w", encoding="utf-8", newline="\n") as f:
        json.dump(out, f)
        f.write("\n")
    print(out)


if __name__ == "__main__":
    t = lambda h, day, lo, hi, p, s: f"<data seq='0'><hour>{h}</hour><day>{day}</day><tmx>{hi}</tmx><tmn>{lo}</tmn><pty>{p}</pty><wfKor>{s}</wfKor></data>"
    r = parse("<tm>202612291100</tm>" + t(13, 0, -999.0, 3.0, 0, "맑음") + t(9, 1, -4.0, 6.0, 3, "눈"), {"2026-12-29": {"lo": -5}})
    assert r == {"2026-12-29": {"lo": -5, "hi": 3, "kind": "clear"}, "2026-12-30": {"lo": -4, "hi": 6, "kind": "snow"}}
    main()
