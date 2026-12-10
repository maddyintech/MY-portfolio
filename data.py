


PY icon
sns_analyzer
"""
SNS Analytics Dashboard — Financial News Sentiment Analyzer
Extracted from Madhavatwork portfolio (Pyodide engine) + standalone CLI runner.
"""

import json
import re
from collections import Counter


def forms(words):
    out = set()
    for w in words.split():
        out.add(w)
        if w.endswith("e"):
            out.update([w + "s", w + "d", w[:-1] + "ing"])
        elif w.endswith("y") and len(w) > 3:
            out.update([w[:-1] + "ies", w[:-1] + "ied", w + "ing"])
        else:
            out.update([w + "s", w + "es", w + "ed", w + "ing"])
    return out


def lex(tiers):
    d = {}
    for weight, words in tiers:
        for f in forms(words):
            d.setdefault(f, weight)
    return d


POS = lex([
    (3.0, "soar skyrocket surge boom bullish breakthrough blockbuster stellar spectacular"),
    (2.0, "rally rise jump climb gain profit beat outperform upgrade growth expand recover rebound boost strong robust win succeed approve dividend buyback optimism optimistic confident upbeat thrive lift advance"),
    (1.0, "improve steady stable resilient support positive opportunity benefit accelerate cheer ease recovery strength expansion approval profitable success successful confidence"),
])

NEG = lex([
    (3.0, "crash plunge plummet collapse bankrupt bankruptcy fraud scandal default bearish meltdown tumble"),
    (2.0, "fall drop decline slump sink slide lose loss weak miss downgrade lawsuit probe investigate investigation fine penalty recession layoff slash warn fear worry volatile tariff shutdown halt crisis debt risk pressure slowdown shortage weakness concern concerns losses"),
    (1.0, "dip uncertain uncertainty challenge struggle delay cautious caution hike slow inflation sluggish"),
])

PHRASES = {
    ("all", "time", "high"): 3.0, ("record", "high"): 2.5, ("record", "profit"): 3.0, ("record", "revenue"): 2.5, ("record", "profits"): 3.0,
    ("beat", "estimates"): 2.5, ("beats", "estimates"): 2.5, ("beat", "expectations"): 2.5, ("beats", "expectations"): 2.5,
    ("tops", "estimates"): 2.5, ("top", "estimates"): 2.5, ("topped", "estimates"): 2.5,
    ("rate", "cut"): 1.5, ("rate", "cuts"): 1.5, ("raises", "guidance"): 2.0, ("raised", "guidance"): 2.0, ("raise", "guidance"): 2.0,
    ("strong", "earnings"): 2.5, ("upbeat", "outlook"): 2.5, ("share", "buyback"): 2.0, ("buy", "rating"): 2.0, ("raises", "dividend"): 2.0,
    ("price", "target", "raised"): 2.0,
    ("miss", "estimates"): -2.5, ("misses", "estimates"): -2.5, ("missed", "estimates"): -2.5,
    ("miss", "expectations"): -2.5, ("misses", "expectations"): -2.5, ("missed", "expectations"): -2.5,
    ("rate", "hike"): -1.5, ("rate", "hikes"): -1.5, ("profit", "warning"): -3.0, ("job", "cuts"): -2.5, ("sell", "off"): -2.5,
    ("cuts", "guidance"): -2.5, ("cut", "guidance"): -2.5, ("lowers", "guidance"): -2.5, ("lowered", "guidance"): -2.5,
    ("sell", "rating"): -2.0, ("record", "low"): -3.0, ("all", "time", "low"): -3.0, ("price", "target", "cut"): -2.0,
    ("trade", "war"): -2.5, ("default", "risk"): -3.0, ("margin", "call"): -2.0, ("short", "seller"): -1.5, ("short", "sellers"): -1.5,
}

NEGATORS = {"not", "no", "never", "without", "cant", "cannot", "dont", "doesnt", "didnt", "isnt", "wasnt", "wont", "arent", "neither", "nor", "fails", "failed"}
BREAKERS = {"but", "however", "while", "though", "although", "as", "and"}
BOOST = {
    "very": 1.5, "extremely": 2.0, "sharply": 1.5, "steeply": 1.5, "heavily": 1.5,
    "significantly": 1.5, "hugely": 1.5, "slightly": 0.5, "marginally": 0.5,
    "modestly": 0.6, "somewhat": 0.7,
}
STOP = set("a an the and or but if of to in on at by for with from as is are was were be been it its this that these those i you he she we they my your our their me him her us them there here than then so too very can will just also have has had do does did not no after over into amid says said say new year week day more most than up out about against between during while across per via".split())
GENERIC = set("stock stocks share shares market markets company companies report reports reported investors investor trading traders trade".split())

COMPANIES = {
    "apple": "AAPL", "microsoft": "MSFT", "google": "GOOGL", "alphabet": "GOOGL", "amazon": "AMZN", "tesla": "TSLA", "nvidia": "NVDA",
    "meta": "META", "facebook": "META", "netflix": "NFLX", "intel": "INTC", "amd": "AMD", "oracle": "ORCL", "ibm": "IBM", "boeing": "BA",
    "jpmorgan": "JPM", "goldman sachs": "GS", "walmart": "WMT", "disney": "DIS", "coca-cola": "KO", "pfizer": "PFE", "exxon": "XOM",
    "reliance": "RELIANCE", "tcs": "TCS", "infosys": "INFY", "wipro": "WIPRO", "hdfc": "HDFC", "icici": "ICICI", "sbi": "SBI",
    "adani": "ADANI", "tata motors": "TATAMOTORS", "tata steel": "TATASTEEL", "bharti airtel": "AIRTEL", "zomato": "ZOMATO", "paytm": "PAYTM",
    "bitcoin": "BTC", "ethereum": "ETH", "nifty": "NIFTY", "sensex": "SENSEX", "s&p 500": "S&P500", "dow jones": "DOW", "dow": "DOW", "nasdaq": "NASDAQ",
    "nikkei": "NIKKEI", "ftse": "FTSE",
}

TOPICS = {
    "Earnings": "earnings revenue profit profits quarter quarterly results guidance eps sales dividend",
    "Rates & Inflation": "inflation rate rates fed rbi cpi interest yield yields",
    "M&A & Deals": "merger acquisition acquire acquires takeover buyout stake deal",
    "Regulation & Legal": "sec lawsuit probe regulator regulation ban fine antitrust court investigation sebi",
    "Crypto": "bitcoin ethereum crypto",
    "Commodities": "oil crude gold silver opec",
    "Jobs": "layoffs layoff jobs hiring",
    "Macro & Trade": "tariff tariffs gdp recession trade economy",
}

TOKEN = re.compile(r"[A-Za-z']+")
CASHTAG = re.compile(r"\$([A-Z]{1,5})\b")
EXCH = re.compile(r"\b(?:NASDAQ|NYSE|NSE|BSE)\s*:\s*([A-Z&\-]{1,12})")


def label_of(score):
    return "Positive" if score > 0.15 else "Negative" if score < -0.15 else "Neutral"


def score_line(text):
    toks = [(m.start(), m.end(), m.group().lower().replace("'", "")) for m in TOKEN.finditer(text)]
    words = [t[2] for t in toks]
    vals = [0.0] * len(words)
    signs = [0] * len(words)
    i = 0
    while i < len(words):
        hit = None
        for n in (3, 2):
            key = tuple(words[i:i + n])
            if len(key) == n and key in PHRASES:
                hit = (n, PHRASES[key])
                break
        if not hit:
            v = POS.get(words[i]) or -NEG.get(words[i], 0)
            if v:
                hit = (1, v)
        if hit:
            n, v = hit
            j = i - 1
            if j >= 0 and words[j] in BOOST:
                v *= BOOST[words[j]]
            k = i - 1
            while k >= 0 and k >= i - 3 and words[k] not in BREAKERS:
                if words[k] in NEGATORS:
                    v = -0.8 * v
                    break
                k -= 1
            vals[i] = v
            for q in range(i, i + n):
                signs[q] = 1 if v > 0 else -1
            i += n
        else:
            i += 1
    total = sum(vals)
    score = total / ((total * total + 4) ** 0.5)
    segs, last = [], 0
    for idx, (s, e, w) in enumerate(toks):
        sg = signs[idx]
        if sg == 0:
            continue
        gap = text[last:s]
        if segs and segs[-1][1] == sg and last > 0 and re.fullmatch(r"[\s\-]*", gap):
            segs[-1][0] += gap + text[s:e]
        else:
            if s > last:
                segs.append([gap, 0])
            segs.append([text[s:e], sg])
        last = e
    if last < len(text):
        segs.append([text[last:], 0])
    return score, segs, words


def find_tickers(text, words):
    found = []
    low = " " + text.lower() + " "
    for t in CASHTAG.findall(text) + EXCH.findall(text):
        found.append(t)
    for name, sym in COMPANIES.items():
        if re.search(r"(?<![a-z0-9])" + re.escape(name) + r"(?![a-z0-9])", low):
            found.append(sym)
    seen, out = set(), []
    for t in found:
        if t not in seen:
            seen.add(t)
            out.append(t)
    return out


def sns_analyze(text):
    lines = [l.strip() for l in text.replace("\r", "").split("\n") if l.strip()]
    if len(lines) == 1 and len(lines[0]) > 250:
        lines = [s.strip() for s in re.split(r"(?<=[.!?])\s+", lines[0]) if s.strip()]
    lines = [l[:300] for l in lines[:40]]
    items, kw = [], Counter()
    tick_scores, topic_scores = {}, {}
    for line in lines:
        score, segs, words = score_line(line)
        tickers = find_tickers(line, words)
        wset = set(words)
        topics = [t for t, ws in TOPICS.items() if wset & set(ws.split())]
        for w in words:
            if w not in STOP and w not in GENERIC and len(w) > 2:
                kw[w] += 1
        for t in tickers:
            tick_scores.setdefault(t, []).append(score)
        for t in topics:
            topic_scores.setdefault(t, []).append(score)
        items.append({
            "text": line,
            "score": round(score, 2),
            "label": label_of(score),
            "segments": segs,
            "tickers": tickers,
            "topics": topics,
        })
    n = len(items)
    mean = sum(i["score"] for i in items) / n if n else 0.0
    counts = Counter(i["label"] for i in items)
    mood = "Bullish" if mean > 0.1 else "Bearish" if mean < -0.1 else "Neutral / Mixed"

    def agg(d):
        return sorted(([k, len(v), round(sum(v) / len(v), 2)] for k, v in d.items()), key=lambda x: (-x[1], x[0]))

    return json.dumps({
        "mood": mood,
        "mean": round(mean, 2),
        "total": n,
        "pos": counts.get("Positive", 0),
        "neu": counts.get("Neutral", 0),
        "neg": counts.get("Negative", 0),
        "tickers": agg(tick_scores)[:12],
        "topics": agg(topic_scores),
        "keywords": kw.most_common(10),
        "items": items,
    }, indent=2)


if __name__ == "__main__":
    SAMPLE = "\n".join([
        "Nvidia surges to record high as AI chip demand beats expectations",
        "Tesla shares tumble after weak deliveries and profit warning",
        "Sensex jumps 800 points as banks rally on strong quarterly earnings",
        "Reliance announces share buyback and raises dividend",
        "Infosys cuts revenue guidance, shares slide in early trade",
        "Fed holds rates steady, markets stay cautious ahead of inflation data",
        "Bitcoin plunges as regulators launch probe into major crypto exchange",
        "Apple faces antitrust lawsuit but analysts remain confident on growth",
        "Oil prices dip as demand outlook weakens; Nifty ends flat",
        "Amazon announces job cuts as retail slowdown pressures margins",
        "Microsoft upgrade lifts investor optimism, stock hits all-time high",
        "Adani shares crash amid fraud allegations and debt concerns",
    ])
    print(sns_analyze(SAMPLE))
Processed and analysed in code
