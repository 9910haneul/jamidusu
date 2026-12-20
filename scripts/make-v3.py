#!/usr/bin/env python3
"""public/index.html(지금 판)을 바탕으로 public/v3/index.html(v3 미리보기)을 만든다.
지금 판은 건드리지 않는다. v3에만 들어가는 코드는 scripts/v3/*.js 에 있다.
python3 scripts/make-v3.py"""
import pathlib
here = pathlib.Path(__file__).resolve().parent
root = here.parent / 'public'
s = (root / 'index.html').read_text(encoding='utf-8')

def rep(a, b, n=1):
    global s
    assert s.count(a) >= 1, a[:80]
    s = s.replace(a, b) if n == 0 else s.replace(a, b, n)

rep('<title>자미두수 명반 풀이</title>', '<title>자미두수 명반 풀이 · v3</title>')
rep('src="solar.js"', 'src="../solar.js"')
rep('"flowers/', '"../flowers/', 0)
# 맛보기·잠금 열림 기록은 지금 판과 따로 둔다 (입력값·최근 본 명반은 함께 씀)
for k in ('zwds-open', 'zwds-pick', 'zwds-pick-paid', 'zwds-menu'):
    s = s.replace("'%s'" % k, "'%s-v3'" % k)

# v3 코드 넣기
js = ''.join((here / 'v3' / f).read_text(encoding='utf-8') + '\n' for f in ('life.js', 'year.js', 'geju.js') if (here / 'v3' / f).exists())
rep('function fbHTML(k){const P=[];', js + 'function fbHTML(k){const P=[];')

# 전체 풀이 책에 3장 '구간마다 읽는 나' 끼우기
rep("const CHT=['나의 명반','한눈에 보기','인생 그래프',", "const CHT=['나의 명반','한눈에 보기','네 계절로 읽는 삶','인생 그래프',")
rep("CH=[[BANDV?[$('bandnote')]:[],[$('sample'),$('grid'),lg]],[...g('sum'),...sp],[[$('life')]],",
    "const LS=mk('div');try{LS.innerHTML=lifeStages()}catch(e){console.error(e)}\n  CH=[[BANDV?[$('bandnote')]:[],[$('sample'),$('grid'),lg]],[...g('sum'),...sp],units(LS),[[$('life')]],")
rep("free:k===0||k===2}", "free:k===0||k===3}")
rep("  '삶은 열 해마다 다른 방을 지나가요.",
    "  '사람의 한평생에도 봄·여름·가을·겨울이 있어요. 칠성님이 계절마다 이 사람의 별자리를 열어 보고, 그때 어떤 꽃이 피고 어떤 바람이 부는지 들려줄게요. 문단 끝의 별 표시를 누르면 칠성님이 어느 방의 어떤 별을 보았는지 알려 줘요.',\n  '삶은 열 해마다 다른 방을 지나가요.")
# 올해 운세 책 '올해의 장면들' 끝에 사람·길 쪽 붙이기
rep("  return out.join('')}\nfunction ringSVG", "  try{out.push(yearPeople())}catch(e){console.error(e)}\n  return out.join('')}\nfunction ringSVG")
# 격 더하기
rep("  const myo=P.flatMap(p=>p.majorStars).filter(s=>s.brightness==='[+3]').length;", "  try{extraGeju(P,mi,bi,out)}catch(e){console.error(e)}\n  const myo=P.flatMap(p=>p.majorStars).filter(s=>s.brightness==='[+3]').length;")
rep("'명궁과 신궁이 한 자리예요. 젊을 때와 나이 들어서의 모습이 한결같고, 자기 색이 뚜렷해요.'", "'명궁과 신궁이 한 자리예요. 젊을 때와 나이 들어서의 모습이 한결같고, 자기 색이 뚜렷해요. 마음을 조절해 주는 자리가 따로 없어서, 하나에 꽂히면 그 길로 끝까지 가는 힘이 있어요. 방향만 잘 고르면 큰 장점이 돼요.'")
rep("'전체 풀이 1~9장'", "'전체 풀이 1~10장'")
rep("전체 풀이 5장에, <b", "전체 풀이 6장에, <b")
rep("는 4장에 적어", "는 5장에 적어")

css = (".why3{display:block;margin:8px 0 2px;background:none;border:0;padding:0;color:var(--gold);font-size:12.5px;text-decoration:underline;text-underline-offset:3px;cursor:pointer;font-family:inherit}.why3::after{content:' ▾'}\n"
       ".whyl{margin:12px 0 16px;padding-left:18px;font-size:13.5px;line-height:1.7;color:var(--sub);text-align:left}\n"
       ".pc3{border:1px solid var(--line2);background:rgba(120,140,220,.08);border-radius:12px;padding:9px 11px;margin:8px 0 10px;font-size:13px;line-height:1.5}.pc3 .r{display:flex;gap:8px;align-items:baseline;margin:3px 0}.pc3 .tg{flex:none;background:#3b4f9a;color:#fff;border-radius:6px;padding:1px 7px;font-size:11.5px}.pc3 b{color:var(--ink)}.pc3 i{margin-left:auto;font-style:normal;color:var(--sub);font-size:12px}.pc3 em{font-style:normal;color:var(--gold);font-size:11.5px}.pc3 small{color:var(--sub);font-size:10.5px}.pc3 .dim{color:var(--sub);font-style:italic}\n"
       ".pb p.key3 b{display:inline;background:rgba(232,196,118,.2);color:#ffe1a0;padding:2px 4px;border-radius:4px;box-decoration-break:clone;-webkit-box-decoration-break:clone;line-height:1.95}\n"
       "#whySheet{position:fixed;left:0;right:0;bottom:0;z-index:41;background:#10183a;border-top:1px solid var(--line2);border-radius:18px 18px 0 0;padding:14px 18px 22px;max-height:72vh;overflow:auto;transform:translateY(110%);transition:transform .25s}#whySheet.open{transform:translateY(0)}#whySheet h3{margin:6px 0 0;font-size:18px}#whySheet .grab{width:40px;height:4px;border-radius:2px;background:var(--line2);margin:0 auto 8px}\n"
       ".pb h3.stg{font-size:19px;color:var(--gold)}.pb p.sumline{border-top:1px solid var(--line2);padding-top:10px;margin-top:14px}\n")
i = s.index('</style>'); s = s[:i] + css + s[i:]

out = root / 'v3'; out.mkdir(exist_ok=True)
(out / 'index.html').write_text(s, encoding='utf-8')
print('wrote', out / 'index.html')
