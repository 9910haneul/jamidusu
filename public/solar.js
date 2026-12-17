// 출생 시각 보정 (브라우저와 node 테스트가 함께 씀)
// 입력 규칙: 태어난 시각은 당시 시계에 적혀 있던 그대로 받는다. 서머타임은 여기서 한 번만 뺀다.
(function(g){
// 그 지역 시계 시각 → 세계시(ms). 서머타임과 옛 표준시(+8:30)는 브라우저 시간대 자료(Intl)로 반영된다.
function wallUtc(tz,y,mo,d,h,mi){const want=Date.UTC(y,mo-1,d,h,mi);let t=want;
  try{const f=new Intl.DateTimeFormat('en-US',{timeZone:tz,hourCycle:'h23',year:'numeric',month:'numeric',day:'numeric',hour:'numeric',minute:'numeric'});
    for(let k=0;k<3;k++){const p={};f.formatToParts(new Date(t)).forEach(x=>p[x.type]=x.value);t+=want-Date.UTC(+p.year,+p.month-1,+p.day,+p.hour%24,+p.minute)}}
  catch(e){t=want-9*3600e3}return t}
// 그 시각 시계의 세계시 대비 오프셋(분). 한국: 보통 540, 1954~1961년 510, 서머타임이면 +60
function offsetMin(tz,y,mo,d,h,mi){return Math.round((Date.UTC(y,mo-1,d,h,mi)-wallUtc(tz,y,mo,d,h,mi))/6e4)}
// 서머타임으로 시계가 앞당겨진 분 (없으면 0). 그해 1월·7월 중 작은 오프셋을 그해 표준시로 보고, 정확히 한 시간 앞선 때만 서머타임으로 본다.
// (한국 1954·1961년처럼 표준시 자체가 30분 바뀐 것은 서머타임이 아니므로 빼지 않음. 남반구도 같은 규칙으로 맞음)
function dstMin(tz,y,mo,d,h,mi){const o=offsetMin(tz,y,mo,d,h,mi);const std=Math.min(offsetMin(tz,y,1,15,12,0),offsetMin(tz,y,7,15,12,0));return o-std===60?60:0}
// 균시차(분)
function eot(ms){const t=new Date(ms),n=(ms-Date.UTC(t.getUTCFullYear(),0,0))/864e5,B=2*Math.PI*(n-81)/364;return 9.87*Math.sin(2*B)-7.53*Math.cos(B)-1.5*Math.sin(B)}
// 진태양시: 시계 시각 → 세계시 → 경도 + 균시차. 돌려주는 Date의 UTC 값이 그곳 해의 시각이다.
function solarTime(lon,tz,y,mo,d,h,mi){const u=wallUtc(tz,y,mo,d,h,mi);return new Date(u+lon*4*60e3+eot(u)*60e3)}
// 진태양시 보정을 끈 경우: 서머타임만 빼고 시계 시각을 그대로 쓴다.
function clockNoDst(tz,y,mo,d,h,mi){return new Date(Date.UTC(y,mo-1,d,h,mi)-dstMin(tz,y,mo,d,h,mi)*60e3)}
const SOLAR={wallUtc,offsetMin,dstMin,eot,solarTime,clockNoDst};
g.SOLAR=SOLAR;if(typeof module!=='undefined'&&module.exports)module.exports=SOLAR;
})(typeof window!=='undefined'?window:globalThis);
