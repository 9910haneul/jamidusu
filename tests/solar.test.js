// 실행: node --test tests/solar.test.js
// 서머타임이 한 번만 보정되는지 확인한다 (예: 1988.07.15 13:00 서울 → 진태양시 11:22).
const test=require('node:test');const assert=require('node:assert');
const S=require('../public/solar.js');
const SEOUL=126.98,TZ='Asia/Seoul';
const hm=d=>String(d.getUTCHours()).padStart(2,'0')+':'+String(d.getUTCMinutes()).padStart(2,'0');

test('1988.07.15 13:00 서울(서머타임) → 진태양시 11:22',()=>{
  assert.strictEqual(S.dstMin(TZ,1988,7,15,13,0),60);
  assert.strictEqual(hm(S.solarTime(SEOUL,TZ,1988,7,15,13,0)),'11:22');
});
test('진태양시 보정을 꺼도 서머타임 한 시간은 빠진다',()=>{
  assert.strictEqual(hm(S.clockNoDst(TZ,1988,7,15,13,0)),'12:00');
});
test('서머타임이 없는 해(1989.07.15 13:00 서울) → 12:22, 시계 그대로 13:00',()=>{
  assert.strictEqual(S.dstMin(TZ,1989,7,15,13,0),0);
  assert.strictEqual(hm(S.solarTime(SEOUL,TZ,1989,7,15,13,0)),'12:22');
  assert.strictEqual(hm(S.clockNoDst(TZ,1989,7,15,13,0)),'13:00');
});
test('1955~1960년 서머타임(+9:30)도 한 시간으로 본다',()=>{
  assert.strictEqual(S.offsetMin(TZ,1958,7,15,13,0),570);
  assert.strictEqual(S.dstMin(TZ,1958,7,15,13,0),60);
  assert.strictEqual(S.dstMin(TZ,1958,1,15,13,0),0); // 그해 겨울은 +8:30 표준시
});
test('한국 1954·1961년 표준시 변경(30분)은 서머타임으로 보지 않는다',()=>{
  assert.strictEqual(S.dstMin(TZ,1961,9,15,13,0),0);
  assert.strictEqual(S.dstMin(TZ,1954,1,15,13,0),0);
});
test('외국 도시도 그곳 서머타임을 뺀다 (런던·뉴욕 여름, 시드니 1월)',()=>{
  assert.strictEqual(hm(S.clockNoDst('Europe/London',2000,7,15,13,0)),'12:00');
  assert.strictEqual(hm(S.clockNoDst('America/New_York',2000,7,15,13,0)),'12:00');
  assert.strictEqual(hm(S.clockNoDst('America/New_York',2000,1,15,13,0)),'13:00');
  assert.strictEqual(hm(S.clockNoDst('Australia/Sydney',2000,1,15,13,0)),'12:00');
});
