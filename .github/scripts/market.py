"""한국은행 ECOS에서 최근 마감 지수·환율을 받아 market.json에 저장."""
import datetime as dt, json, os, urllib.request

# shortcut: 공개 sample 키는 한 번에 10행까지. 막히면 무료 인증키를 ECOS_KEY 비밀값으로 등록.
KEY = os.environ.get("ECOS_KEY") or "sample"
ITEMS = {"kospi": "802Y001/D/{}/{}/0001000", "kosdaq": "802Y001/D/{}/{}/0089000", "usd": "731Y003/D/{}/{}/0000003"}


def last_two(rows):
    rows = sorted(rows, key=lambda r: r["TIME"])[-2:]
    (p, v) = (float(r["DATA_VALUE"]) for r in rows)
    assert p > 0 and v > 0
    return {"date": rows[1]["TIME"], "value": v, "diff": round(v - p, 2), "pct": round((v / p - 1) * 100, 2)}


def main():
    end = dt.datetime.now(dt.timezone(dt.timedelta(hours=9))).date()
    start = end - dt.timedelta(days=13)
    raw = {}
    for name, path in ITEMS.items():
        url = f"https://ecos.bok.or.kr/api/StatisticSearch/{KEY}/json/kr/1/10/" + path.format(f"{start:%Y%m%d}", f"{end:%Y%m%d}")
        with urllib.request.urlopen(url, timeout=30) as r:
            raw[name] = json.load(r)["StatisticSearch"]["row"]
    # 셋 다 올라온 가장 최근 날짜로 맞춘다
    day = min(max(r["TIME"] for r in rows) for rows in raw.values())
    out = {name: last_two([r for r in rows if r["TIME"] <= day]) for name, rows in raw.items()}
    with open("market.json", "w", encoding="utf-8", newline="\n") as f:
        json.dump(out, f)
        f.write("\n")
    print(out)


t = last_two([{"TIME": "20261221", "DATA_VALUE": "5290.34"}, {"TIME": "20261218", "DATA_VALUE": "5150.48"}])
assert t == {"date": "20261221", "value": 5290.34, "diff": 139.86, "pct": 2.72}
main()
