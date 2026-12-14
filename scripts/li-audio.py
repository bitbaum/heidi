"""
Fetches the Liechtenstein recordings of German Wikipedia's «Liechtensteinische
Mundarten» table from Wikimedia Commons, checks each file's licence page says
CC0, and converts it to MP3 for every browser:

    python3 scripts/li-audio.py            # writes public/audio/li/<place>-<n>.mp3

Only files whose description page carries a CC0 template are written; the
others are listed and skipped. Polite on purpose (one request every few
seconds, backing off on 429): Wikimedia rate-limits busy addresses.
"""
import json, os, re, subprocess, sys, tempfile, time, urllib.parse, urllib.request

UA = {"User-Agent": "HeidiDialectLearning/1.0 (language learning app)"}
OUT = os.path.join(os.path.dirname(__file__), "..", "public", "audio", "li")
WIKI = "https://de.wikipedia.org/w/index.php?title=Liechtensteinische_Mundarten&action=raw"

def get(url, tries=6):
    for i in range(tries):
        try:
            return urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=60).read()
        except urllib.error.HTTPError as e:
            if e.code != 429 or i == tries - 1: raise
            time.sleep(60 * (i + 1))

os.makedirs(OUT, exist_ok=True)
table = get(WIKI).decode("utf8")
files = re.findall(r"\{\{Audio\|((Mauren|Schaan|Triesenberg) (\d+) - [^|]+\.ogg)\|", table)
report = {}
for name, place, n in files:
    target = os.path.join(OUT, f"{place.lower()}-{n}.mp3")
    if os.path.exists(target): continue
    page = get("https://commons.wikimedia.org/w/index.php?title=File:" + urllib.parse.quote(name.replace(" ", "_")) + "&action=raw").decode("utf8")
    if not re.search(r"\{\{[^}]*\b(cc-zero|cc0)\b", page, flags=re.I):
        report[name] = "skipped: no CC0 template on its page"; continue
    ogg = get("https://commons.wikimedia.org/wiki/Special:FilePath/" + urllib.parse.quote(name.replace(" ", "_")))
    with tempfile.NamedTemporaryFile(suffix=".ogg") as tmp:
        tmp.write(ogg); tmp.flush()
        subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", tmp.name, "-ac", "1", "-b:a", "64k", target], check=True)
    report[name] = "CC0, written"
    time.sleep(5)
print(json.dumps(report, ensure_ascii=False, indent=1))
