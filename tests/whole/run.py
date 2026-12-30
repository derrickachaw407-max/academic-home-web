# Run: python3 tests/whole/run.py   (no packages needed)
# Does every head style file match the heal list (index.html LAST) and the service worker's sizes (sw.js SIZES)? Arg: repo folder.
import re, json, os, sys
W = sys.argv[1] if len(sys.argv) > 1 else os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
s = open(W + '/index.html').read(); L = json.loads(re.search(r'var LAST = (\{[^}]*\});', s).group(1))
def _lastrule(t):
    t = re.sub(r"/\*.*?\*/", "", t, flags=re.S); depth = 0; start = 0; last = ""
    for i, c in enumerate(t):
        if c == "{":
            if depth == 0: last = t[start:i]
            depth += 1
        elif c == "}":
            depth -= 1
            if depth == 0: start = i + 1
        elif c == ";" and depth == 0: start = i + 1
    return re.sub(r"[^A-Za-z0-9]", "", last)[:24]
ns = {'_lastrule': _lastrule}
bad = 0
heads = re.findall(r'<link rel="stylesheet" href="((?:app|p)-[\w.-]+\.[0-9a-f]{10}\.css)"', s)
for h in heads:
    if '/' + h not in L: bad += 1; print('FAIL not in the list', h)
for k, v in L.items():
    if not os.path.exists(W + k): bad += 1; print('FAIL listed but gone', k); continue
    real = ns['_lastrule'](open(W + k).read())
    if real != v: bad += 1; print('FAIL ending differs (the page would fetch it again at every opening, and offline could not open)', k, v, real)
sw = open(W + '/sw.js').read(); S = json.loads(re.search(r'const SIZES = (\{[^}]*\});', sw).group(1))
for k, v in S.items():
    if not os.path.exists(W + k): bad += 1; print('FAIL size for a gone file', k); continue
    if os.path.getsize(W + k) != v: bad += 1; print('FAIL size differs (the service worker would not keep it)', k, v, os.path.getsize(W + k))
for n in sorted(set(re.findall(r'"/((?:app|p)-[\w.-]+\.[0-9a-f]{10}\.css)"', sw))):
    if '/' + n not in S: bad += 1; print('FAIL no size', n)
print(('ALL PASS every style file ends as the page expects and has the size the service worker expects' if not bad else str(bad) + ' FAILED')); sys.exit(1 if bad else 0)
