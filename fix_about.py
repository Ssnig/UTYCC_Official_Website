import re, json, io, sys

php = io.open('about.php', encoding='utf8').read()
keys = ['about_title','AOU','mission_title','mission_text','vision_title','vision_text','history_title',
'history_2009_title','history_2009_text','history_2012_title','history_2012_text','history_2018_title',
'history_2018_text','history_2023_title','history_2023_text','numbers_title','numbers_majors','numbers_students',
'numbers_faculty','numbers_alumni','major_programs_title','major_ist_title','major_ist_desc','major_ce_title',
'major_ce_desc','major_ece_title','major_ece_desc','major_pre_title','major_pre_desc','major_ame_title',
'major_ame_desc','card_button_text']

myblock = php.split('my: {',1)[1].split('en: {',1)[0]
enblock = php.split('en: {',1)[1]

def grab(block, k):
    m = re.search(re.escape(k) + r':\s*"((?:[^"\\]|\\.)*)"', block)
    if not m: return None
    return m.group(1).replace('\\n','\n').replace('\\"','"')

vals = {k: grab(myblock,k) for k in keys}
env  = {k: grab(enblock,k) for k in keys}
for k in keys:
    if vals[k] is None or env[k] is None: print('MISSING', k)

p = 'frontend/src/pages/AboutPage.tsx'
tsx = io.open(p, encoding='utf8').read()

def js(s):
    # JSON string is valid TS string literal
    return json.dumps(s, ensure_ascii=False)

for k in keys:
    pat = re.compile(r"(  " + re.escape(k) + r": \{ my: )'(?:[^'\\]|\\.)*'(, en: )'(?:[^'\\]|\\.)*'( \},)")
    tsx2, n = pat.subn(lambda m: m.group(1)+js(vals[k])+m.group(2)+js(env[k])+m.group(3), tsx, count=1)
    if n == 0: print('NOMATCH', k)
    tsx = tsx2

io.open(p,'w',encoding='utf8').write(tsx)
print('done')
