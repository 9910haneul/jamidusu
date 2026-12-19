// ===== v3: 올해 도움 될 사람·조심할 사람 (김명희 「궁합편」 16·17강), 길 위에서 조심할 때 (「교통사고 명반구성」) =====
const ZOD3={'자':'쥐','축':'소','인':'호랑이','묘':'토끼','진':'용','사':'뱀','오':'말','미':'양','신':'원숭이','유':'닭','술':'개','해':'돼지'};
function yearPeople(){const Y=YD.Y,P=A.palaces,yi=Y.yearly.index,ym=Y.yearly.mutagen,z=i=>ZOD3[String(P[i].earthlyBranch)]||'';
  const wp=k=>whereStar(ym[k]);const gw=wp(2),lu=wp(0),ki=wp(3),op=ki>=0?(ki+6)%12:-1;const out=[];
  {const L=[];if(gw>=0)L.push(scnP(z(gw)+'띠','올해 화과('+esc(ym[2])+')가 '+esc(pname(P[gw]))+'에 들어요. 이 띠의 사람이 내 이름을 알려 주고 일을 거들어 주기 쉬워요.'));
   if(lu>=0&&lu!==gw)L.push(scnP(z(lu)+'띠','올해 화록('+esc(ym[0])+')이 '+esc(pname(P[lu]))+'에 들어요. 이 띠의 사람과 함께하면 기회와 돈이 따라오기 쉬워요.'));
   if(ki>=0&&ki!==gw&&ki!==lu)L.push(scnP(z(ki)+'띠','올해 화기가 앉은 자리의 띠예요. 나에게 관심을 많이 보이는 사람이라, 내가 먼저 문을 열면 뜻밖의 도움이 돼요.'));
   const k=pkey(P[yi]),v=palScore(yi,[[ym,1,'올해']]);let t='';
   if(k==='형제'||k==='노복')t=v>=58?'올해 운이 친구·동료 자리에 와서 별이 좋아요. 좋은 귀인을 만날 가능성이 높은 해예요.':v<46?'올해 운이 친구·동료 자리에 오는데 별이 흐려요. 새로 사귄 사람과 돈을 섞는 일은 미뤄 두세요.':'';
   else if(k==='부모'||k==='질액')t=v>=58?'올해 운이 윗사람 자리에 와서 별이 좋아요. 힘 있는 윗사람의 도움을 받기 쉬워요.':v<46?'올해 운이 윗사람 자리에 오는데 별이 흐려요. 윗사람과의 약속은 글로 남겨 두세요.':'';
   else if(k==='부처'||k==='관록')t=v>=58?'올해 운이 짝과 일의 자리에 와서 별이 좋아요. 좋은 이성을 만날 가능성이 높아요.':v<46?'올해 운이 짝과 일의 자리에 오는데 별이 흐려요. 새로 만난 이성에게는 천천히 마음을 여세요.':'';
   out.push('<div class="brk"><h3>올해 나를 돕는 사람</h3>'+L.join('')+(t?'<p class="fbl">'+esc(t)+'</p>':'')+'</div>')}
  if(op>=0)out.push('<div class="brk"><h3>올해 거리를 두면 좋은 사람</h3>'+scnP(z(op)+'띠','올해 화기('+esc(ym[3])+')가 '+esc(pname(P[ki]))+'에 앉아 맞은편 '+esc(pname(P[op]))+'을 쳐요. 맞은편 자리의 띠가 올해 나를 힘들게 하기 쉬운 사람이에요.')+'<p class="fbl">해마다 소인을 만나는 것은 아니에요. 작년의 귀인이 올해의 소인이 되기도 하고, 반대도 있어요. 강의에서도 띠로 보는 법은 참고 정도로 쓰라고 해요. 결국 평소에 사람을 대하는 내 태도가 귀인과 소인을 가르는 가장 큰 열쇠예요.</p></div>');
  // 길 위에서 조심할 때: 천이궁·전택궁(움직이는 집)·명궁 줄의 달 가운데 점수가 낮은 달
  {const ty=idxOf(palBy('천이'));const sh=P[ty].minorStars.map(x=>x.name).filter(n=>MINOR[n]==='b'),tk=[...P[ty].majorStars,...P[ty].minorStars].some(x=>x.mutagen==='기');
   const ma=whereStar('천마'),maB=ma>=0&&P[ma].minorStars.some(x=>x.name==='경양'||x.name==='타라');
   const M=YD.months.filter(o=>['천이','전택','명궁'].includes(pkey(P[o.i]))&&o.v<50).sort((a,b)=>a.v-b.v).slice(0,2);
   if(sh.length||tk||maB||M.length){let b='';
    b+='<p class="fbl">바깥 활동을 보는 천이궁'+(sh.length?'에 '+esc(sh.join('·'))+' 별이':'')+(tk?(sh.length?', 타고난 화기까지':'에 타고난 화기가'):'')+(sh.length||tk?' 있어요. 밖에서 서두르면 일이 어긋나기 쉬운 자리예요.':'은 비교적 조용해요.')+(maB?' 움직임의 별 천마가 경양·타라와 함께 있어, 바쁘게 다니는 만큼 몸을 챙겨야 해요.':'')+'</p>';
    if(M.length)b+=M.map(o=>scnP(o.m+'월',esc(pname(P[o.i]))+'의 달('+o.v+'점)이에요. 이달에는 먼 이동과 밤 운전을 줄이고, 여유 있게 출발하세요.')).join('');
    b+='<p class="fbl">겁먹을 일은 아니에요. 조심하는 달을 미리 알고 일정을 넉넉히 잡는 것만으로 충분해요.</p>';
    out.push('<div class="brk"><h3>길 위에서 조심할 때</h3>'+b+'</div>')}}
  return out.join('')}
