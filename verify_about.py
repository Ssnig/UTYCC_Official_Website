import re, json, io

php = io.open('about.php', encoding='utf8').read()
tsx = io.open('frontend/src/pages/AboutPage.tsx', encoding='utf8').read()

myblock = php.split('my: {',1)[1].split('en: {',1)[0]
enblock = php.split('en: {',1)[1].split('};',1)[0]

# all keys in DICT
keys = re.findall(r"^  (\w+): \{ my:", tsx, re.M)

def grab(block, k):
    m = re.search(re.escape(k) + r':\s*"((?:[^"\\]|\\.)*)"', block)
    return m.group(1).replace('\\n','\n').replace('\\"','"') if m else None

def grabts(key, lang):
    # match: key: { my: <str>, en: <str> },
    m = re.search(re.escape(key) + r': \{ my: ("(?:[^"\\]|\\.)*"|\'(?:[^\'\\]|\\.)*\'), en: ("(?:[^"\\]|\\.)*"|\'(?:[^\'\\]|\\.)*\') \},', tsx)
    if not m: return None, None
    def unq(s):
        s = s[1:-1]
        if s.startswith('"'):
            return json.loads('"'+s+'"') if False else None
    # simpler: use json for double, manual for single
    out=[]
    for raw in (m.group(1), m.group(2)):
        if raw[0]=='"':
            out.append(json.loads(raw))
        else:
            out.append(raw[1:-1].replace("\\'","'").replace('\\\\','\\'))
    return out

bad=0
for k in keys:
    pm, pe = grab(myblock,k), grab(enblock,k)
    tmv, tev = grabts(k,'my')
    okm = (pm==tmv); oke=(pe==tev)
    if not (okm and oke):
        bad+=1
        print('DIFF', k, 'my:', okm, 'en:', oke)
        if not okm: print('  php:', repr(pm)); print('  tsx:', repr(tmv))
        if not oke: print('  php-en:', repr(pe)); print('  tsx-en:', repr(tev))
print('checked', len(keys), 'bad', bad)
