#!/usr/bin/env python3
"""public/index.html(2027년판)을 바탕으로 public/2026/index.html(2026년판)을 만든다.
본 페이지를 고친 뒤에는 이 스크립트를 다시 돌리면 된다: python3 scripts/make-2026.py"""
import pathlib, re
root = pathlib.Path(__file__).resolve().parent.parent / 'public'
s = (root / 'index.html').read_text(encoding='utf-8')
s = s.replace('const LY=2027;', 'const LY=2026;')
s = s.replace('2027년', '2026년').replace('2027 ', '2026 ')
s = s.replace('<title>자미두수 명반 풀이</title>', '<title>자미두수 명반 풀이 · 2026년판</title>')
s = s.replace('src="solar.js"', 'src="../solar.js"').replace('"flowers/', '"../flowers/')
# 맛보기·잠금 열림 기록은 2027년판과 따로 둔다 (입력값·최근 본 명반은 함께 씀)
for k in ('zwds-open', 'zwds-pick', 'zwds-pick-paid', 'zwds-menu'):
    s = s.replace("'%s'" % k, "'%s-2026'" % k)
assert 'LY=2026' in s and '2027' not in re.sub(r'//[^\n]*', '', s), [m.start() for m in re.finditer('2027', s)]
out = root / '2026'; out.mkdir(exist_ok=True)
(out / 'index.html').write_text(s, encoding='utf-8')
print('wrote', out / 'index.html')
