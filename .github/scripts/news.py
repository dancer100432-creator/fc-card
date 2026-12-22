"""5개 기관 보도자료 제목을 보고, 고객에게 정말 중요한 것만 최대 2개 골라 news.json에 저장.

새로 고를 것이 없으면 기존 소식을 유지하고, KEEP일이 지난 소식은 내린다.
제목은 기관 발표 그대로 쓴다. 직접 쓴 제목·요약은 news.json의 head·text에 넣으면 유지된다.
"""
import datetime as dt, html, json, os, re, sys, urllib.request

KEEP, SHOW = 10, 2
FSS = "https://www.fss.or.kr/fss/bbs/B0000188/"
KDCA = "https://www.kdca.go.kr/bbs/kdca/41/"
HIRA = "https://www.hira.or.kr/bbsDummy.do?pgmid=HIRAA020041000100"
# 기관, 목록 주소들, 글 번호를 찾는 식, 글 주소
SOURCES = [
    ("금융감독원", [f"{FSS}list.do?menuNo=200218&pageIndex={p}" for p in (1, 2, 3)], r"nttId=(\d+)", FSS + "view.do?nttId={}&menuNo=200218"),
    ("질병관리청", [f"{KDCA}artclList.do?page={p}" for p in (1, 2)], r"jf_viewArtcl\('kdca', '41', '(\d+)'\)", KDCA + "{}/artclView.do"),
    ("건강보험심사평가원", [HIRA], r"brdBltNo=(\d+)", HIRA + "&brdScnBltNo=4&brdBltNo={}"),
    ("손해보험협회", ["https://www.knia.or.kr/data/news"], r"content\?index=(\d+)", "https://www.knia.or.kr/data/news/content?index={}"),
    ("생명보험협회", ["https://www.klia.or.kr/board/2/list.do"], r"fn_goView\('(\d+)'", "https://www.klia.or.kr/board/2/view.do?boardNo={}&boardMngNo=2&seq=1"),
]
# 기관 내부 행사·업계용 소식
SKIP = re.compile(r"시상|수상|표창|유공자|협약|MOU|간담회|워크숍|세미나|심포지엄|콘퍼런스|컨퍼런스|토론회|발대식|협의[체회]|"
                  r"캠페인|공모|모집합니다|챌린지|연수|훈련|인사 실시|조직개편|예산|연구개발|최우수|선정|설명자료|반박자료|"
                  r"보험회사|보험사 |보험중개사|대외|점검|내부통제|영업실적|봉사|나눔|기탁|취소|중국|인도 |미세먼지")
# 중요도, 꼬리표, 제목에 있어야 할 말, 왜 봐야 하는지
TOPICS = [
    (5, "🩺 실손보험 소식", r"실손|실비", "실손보험이 있는 분이라면 꼭 한번 보세요. 내 실손이 몇 세대인지에 따라 해당되는 내용이 달라요."),
    (5, "💰 보험금 소식", r"숨은\s?보험금|보험금.*(청구|지급|받|찾)|청구.*보험금|청구\s?전산화", "받을 수 있는 보험금을 놓치지 않도록 챙겨 보세요."),
    (4, "📄 보험 가입자 소식", r"보험\s?약관|상품설명서|보험\s?가입자|보험계약자|보험료|자동차보험|유병자", "보험이 있거나 가입을 앞둔 분께 도움이 되는 소식이에요."),
    (4, "🫀 암·심장·뇌 소식", r"심근경색|뇌졸중|심뇌혈관|암\s?(환자|검진|발생|생존|치료)|심장질환", "우리 가족 건강검진과 보장을 함께 점검해 보기 좋은 소식이에요."),
    (4, "🏥 병원비 소식", r"본인부담|산정특례|비급여|의료비.*(지원|완화|경감|부담)|건강보험.*(적용|확대)|급여.*확대", "병원비가 달라질 수 있는 소식이에요. 나와 가족이 해당되는지 확인해 보세요."),
    (4, "🌿 연금 소식", r"통합연금포털|내 연금|퇴직연금|연금저축|개인연금|\bIRP\b|IRP", "노후 준비 중인 분이라면 내 연금도 함께 확인해 보세요."),
    (4, "🕊 가족을 위한 소식", r"상속|고인의|사망자.*(조회|재산|계좌)|치매", "미리 알아 두면 가족의 수고를 크게 덜 수 있어요."),
    (3, "😷 유행하는 병 소식", r"(인플루엔자|독감|코로나|노로|RSV|백일해|홍역|폐렴).*(급증|증가|최다|주의|예방|당부|유행)", "어르신과 아이가 있는 집은 예방접종과 손 씻기를 챙겨 주세요."),
    (3, "🚨 사기 조심", r"보이스피싱|스미싱|사칭|소비자경보|보험사기.*(주의|유의|조심)|유사수신", "모르는 링크는 누르지 말고, 부모님께도 꼭 알려 드리세요."),
]


def pick_topic(title):
    if SKIP.search(title):
        return None
    return next((t for t in TOPICS if re.search(t[2], title)), None)


def clean(s):
    s = re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", " ", s))).strip()
    s = re.sub(r"^\s*(\[[^\]]*\]|\(관계부처합동\)|\s)+", "", s)
    s = re.sub(r"\s*새글$", "", s)
    s = re.sub(r"\s*\(\d{1,2}\.\s?\d{1,2}\.[^)]*\)\s*$", "", s)
    return re.sub(r"(?<=\w)\?(?=\w)", "·", s)


def parse(page, org, id_re, link):
    out = []
    for row in re.findall(r"<tr\b.*?</tr>", page, re.S):
        a = next((x for x in re.findall(r"<a\b.*?</a>", row, re.S) if re.search(id_re, x)), None)
        d = re.search(r"\b(20\d\d)[-.](\d\d)[-.](\d\d)\b", re.sub(r"<a\b.*?</a>", "", row, flags=re.S))
        if a and d and clean(a):
            out.append({"org": org, "date": "-".join(d.groups()), "title": clean(a), "url": link.format(re.search(id_re, a)[1])})
    return out


def choose(items, old, today):
    """이미 있던 소식은 직접 쓴 요약째 유지하고, 중요도→최신 순으로 서로 다른 주제를 고른다."""
    pool = {i["url"]: i for i in items if pick_topic(i["title"])}
    pool.update({i["url"]: i for i in old})
    first = (today - dt.timedelta(days=KEEP)).isoformat()
    ranked = sorted((i for i in pool.values() if first <= i["date"] <= today.isoformat()),
                    key=lambda i: ((pick_topic(i["title"]) or (0,))[0], i["date"]), reverse=True)
    out, seen = [], set()
    for i in ranked:
        t = pick_topic(i["title"])
        if t and t[1] not in seen and len(out) < SHOW:
            seen.add(t[1])
            out.append({**i, "tag": t[1], "text": i.get("text") or t[3]})
    return out


def test():
    row = """<tr><td>8349</td><td><a href="javascript:jf_viewArtcl('kdca', '41', '77')"><strong>[12.15.화.조간] 심근경색, 뇌졸중 발생 감소(12.15.화)</strong></a></td><td>2026.12.15</td></tr>"""
    got = parse(row, *(SOURCES[1][0], *SOURCES[1][2:]))
    assert got == [{"org": "질병관리청", "date": "2026-12-15", "title": "심근경색, 뇌졸중 발생 감소", "url": KDCA + "77/artclView.do"}], got
    assert not pick_topic("실손보험 백서 정책 토론회 개최")
    assert not pick_topic("2026년도 보험범죄방지 유공자 시상 실시")
    day = dt.date(2026, 12, 22)
    kept = choose(got, [{**got[0], "text": "직접 쓴 글"}], day)
    assert kept[0]["text"] == "직접 쓴 글"
    assert choose(got, [], day + dt.timedelta(days=9)) == []


def main():
    items, ok = [], 0
    for org, urls, id_re, link in SOURCES:
        try:
            got = []
            for u in urls:
                req = urllib.request.Request(u, headers={"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)"})
                with urllib.request.urlopen(req, timeout=25) as r:
                    got += parse(r.read().decode("utf-8", "replace"), org, id_re, link)
            if not got:
                raise ValueError("목록을 읽지 못함")
            ok += 1
            items += got
            print(org, len(got), "건, 최신", max(i["date"] for i in got))
        except Exception as e:  # 한 기관이 막혀도 나머지는 계속
            print(f"::warning::{org}: {e}")
    old = json.load(open("news.json", encoding="utf-8")) if os.path.exists("news.json") else []
    out = choose(items, old, dt.datetime.now(dt.timezone(dt.timedelta(hours=9))).date())
    with open("news.json", "w", encoding="utf-8", newline="\n") as f:
        json.dump(out, f, ensure_ascii=False, indent=1)
        f.write("\n")
    for i in out:
        print("선택:", i["date"], i["org"], i["title"])
    if "-v" in sys.argv:
        for i in items:
            print("O" if pick_topic(i["title"]) else ".", i["date"], i["org"], i["title"])
    if not ok:
        sys.exit("5개 기관 모두 읽지 못함")


test()
main()
