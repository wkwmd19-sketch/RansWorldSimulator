/* RWS v11.6 local add-on. Reads the existing skill calculator's live data. */
(function(root){
'use strict';
const COST=20, LIMIT=5000000, MERGE=[5,5,5,5,5,5,4,4,3,3,3], TYPES=['액티브','패시브','버프'];
function createModel(grades,rates,thresholds,random=Math.random){
 const max=grades.length;
 const matrix=()=>Array.from({length:3},()=>Array(max).fill(0));
 function create(level,count,ruby,bounded=true){
  const lv=Math.max(1,Math.min(max,Math.floor(Number(level)||1)));
  return {lv,count:lv===max?0:Math.max(0,Math.min(thresholds[lv+1]-1,Math.floor(Number(count)||0))),ruby:Math.max(0,Math.min(1e9,Math.floor(Number(ruby)||0))),bounded,draws:0,spent:0,inv:matrix(),bonus:matrix(),history:[],ups:0,merges:0,bonusFolded:0};
 }
 function roll(s){
  if(s.bounded&&s.ruby<COST)return null;
  // Same convention as the existing engine: all non-F rates as written; F is the remainder.
  const p=rates[s.lv];let u=random()*100,g=0;
  for(let i=p.length-1;i>=1;i--){if(u<p[i]){g=i;break;}u-=p[i];}
  const t=Math.min(2,Math.floor(random()*3));const oldLv=s.lv;
  s.draws++;s.spent+=COST;if(s.bounded)s.ruby-=COST;
  s.inv[t][g]++;let reward=null;
  if(s.lv<max){s.count++;if(s.count>=thresholds[s.lv+1]){s.lv++;s.count=0;s.ups++;s.bonus[1][s.lv-1]++;reward=s.lv-1;}}
  const hit={t,g,oldLv,number:s.draws,reward};s.history.push(hit);if(s.history.length>30)s.history.shift();return hit;
 }
 const goalHit=(hit,t,g)=>!!hit&&(t===-1||hit.t===t)&&hit.g===g;
 function synthesize(s){
  let merged=0,folded=0;
  for(let t=0;t<3;t++){
   for(let g=0;g<max;g++){const b=s.bonus[t][g];s.inv[t][g]+=b;folded+=b;s.bonus[t][g]=0;}
   for(let g=0;g<max-1;g++){const n=Math.floor(s.inv[t][g]/MERGE[g]);s.inv[t][g]-=n*MERGE[g];s.inv[t][g+1]+=n;merged+=n;}
  }
  s.merges+=merged;s.bonusFolded+=folded;return {merged,folded};
 }
 return {create,roll,goalHit,synthesize,max};
}
// Testable without a browser.
if(typeof module!=='undefined'&&module.exports){module.exports={createModel,COST,LIMIT,MERGE};return;}
if(typeof document==='undefined')return;
const tableBtn=document.getElementById('summonTableBtn');if(!tableBtn||document.getElementById('rwsSummonBtn'))return;
if(typeof grades==='undefined'||typeof rates==='undefined'||typeof thresholds==='undefined'){console.error('[RWS] Skill summon data not loaded');return;}
const model=createModel(grades,rates,thresholds),fmt=n=>Number(n).toLocaleString('ko-KR');
const style=document.createElement('style');style.textContent=`
.rws-sum-actions{display:flex;gap:7px;align-items:center;flex-wrap:wrap;justify-content:flex-end}
#rwsSummonBtn{background:#253e69;border-color:#537fbe;color:#e5efff;font-weight:700}
#rwsSummonBtn:hover{background:#345486}
#rwsSummonDialog{box-sizing:border-box;width:min(850px,calc(100% - 22px));max-width:none;max-height:min(90vh,880px);margin:12px auto auto;padding:0;color:#e5edfa;background:#101a2c;border:1px solid #405a83;border-radius:15px;overflow:auto;box-shadow:0 20px 80px #0009;color-scheme:dark;font:13px/1.5 system-ui,'Noto Sans KR',sans-serif}
#rwsSummonDialog::backdrop{background:#050912c9}
#rwsSummonDialog *{box-sizing:border-box}
#rwsSummonDialog .rs-head{position:sticky;top:0;z-index:2;display:flex;align-items:center;justify-content:space-between;padding:13px 17px;background:#16243b;border-bottom:1px solid #344969;gap:8px}
#rwsSummonDialog .rs-head h2{font-size:17px;margin:0;color:#f0f5ff}
#rwsSummonDialog .rs-body{padding:14px;display:grid;gap:12px}
#rwsSummonDialog .rs-section{border:1px solid #304463;background:#142036;border-radius:11px;padding:12px;min-width:0}
#rwsSummonDialog h3{font-size:13px;color:#c9defb;margin:0 0 9px}
#rwsSummonDialog .rs-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:9px}
#rwsSummonDialog label{display:flex;flex-direction:column;gap:4px;font-size:11px;color:#a9bfdc;min-width:0}
#rwsSummonDialog input:not([type=checkbox]),#rwsSummonDialog select{width:100%;height:35px;min-width:0;border:1px solid #405675;background:#0e1728;border-radius:7px;color:#f0f6ff;padding:5px 8px;font:inherit}
#rwsSummonDialog button{font:inherit;padding:7px 11px;border:1px solid #405d84;border-radius:8px;color:#dceaff;background:#1c3150;cursor:pointer;white-space:normal}
#rwsSummonDialog button:hover:not(:disabled){background:#2b4770}
#rwsSummonDialog button:disabled{opacity:.45;cursor:not-allowed}
#rwsSummonDialog button.rs-primary{background:linear-gradient(110deg,#2765d9,#6552db);border-color:#627de8;color:white;font-weight:700}
#rwsSummonDialog button.rs-danger{background:#442a3b;border-color:#875568}
#rwsSummonDialog .rs-check{display:flex;flex-direction:row;align-items:center;gap:5px;cursor:pointer}
#rwsSummonDialog .rs-check input{accent-color:#6c9fff;width:14px;height:14px;margin:0}
#rwsSummonDialog .rs-row{display:flex;align-items:center;gap:8px;flex-wrap:wrap;justify-content:space-between;margin-top:9px}
#rwsSummonDialog .rs-row:first-child{margin-top:0}
#rwsSummonDialog .rs-note{color:#9bb0ce;font-size:11px;margin:6px 0 0;line-height:1.5}
#rwsSummonDialog .rs-tabs{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;margin-bottom:10px}
#rwsSummonDialog .rs-tabs button[aria-pressed=true]{border-color:#81b3ff;background:#244775;color:white;box-shadow:inset 0 0 0 1px #81b3ff}
#rwsSummonDialog .rs-status{min-height:32px;padding:7px 10px;background:#0e192b;border:1px solid #304968;border-radius:8px;color:#bed6f7;overflow-wrap:anywhere}
#rwsSummonDialog .rs-status[data-state=success]{color:#71e2b2;border-color:#34785e}
#rwsSummonDialog .rs-status[data-state=warn]{color:#ffd28d;border-color:#856b40}
#rwsSummonDialog .rs-stats{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px}
#rwsSummonDialog .rs-stat{background:#0e192b;border:1px solid #324a6b;border-radius:9px;padding:8px;min-width:0}
#rwsSummonDialog .rs-stat small{display:block;font-size:10px;color:#9db6d7}
#rwsSummonDialog .rs-stat strong{font-size:clamp(14px,2vw,20px);color:#8cc2ff;overflow-wrap:anywhere}
#rwsSummonDialog .rs-progress{margin-top:8px;height:7px;background:#0a1424;border-radius:99px;overflow:hidden}
#rwsSummonDialog .rs-progress span{display:block;height:100%;background:linear-gradient(90deg,#507ce7,#8a78ff);width:0}
#rwsSummonDialog .rs-scroll{overflow-x:auto}
#rwsSummonDialog .rs-result-head{display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:9px}
#rwsSummonDialog .rs-result-head h3{margin:0}
#rwsSummonDialog #rsSynthesize{background:#234a40;border-color:#519a80;color:#cbf8e7;font-weight:700}
#rwsSummonDialog #rsSynthesize:hover:not(:disabled){background:#326754}
#rwsSummonDialog table{width:100%;border-collapse:collapse;min-width:0;table-layout:fixed;font-size:11px}
#rwsSummonDialog th,#rwsSummonDialog td{padding:6px 4px;text-align:right;border-bottom:1px solid #293d5a;overflow-wrap:anywhere}
#rwsSummonDialog th:first-child,#rwsSummonDialog td:first-child{text-align:left;width:15%}
#rwsSummonDialog th{color:#aac3e5;background:#192b44}
#rwsSummonDialog .rs-muted{color:#7186a5}
#rwsSummonDialog .rs-bonus{color:#71e0ae;font-size:10px}
#rwsSummonDialog .rs-grade{font-weight:700;color:#b9c7db}
#rwsSummonDialog .rs-grade[data-g='6'],#rwsSummonDialog .rs-grade[data-g='7'],#rwsSummonDialog .rs-grade[data-g='8']{color:#b69cff}
#rwsSummonDialog .rs-grade[data-g='9'],#rwsSummonDialog .rs-grade[data-g='10'],#rwsSummonDialog .rs-grade[data-g='11']{color:#ffd36a}
#rwsSummonDialog .rs-history{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:5px;max-height:190px;overflow:auto}
#rwsSummonDialog .rs-chip{min-width:0;border:1px solid #344b6b;background:#0f1c30;padding:5px;border-radius:7px;text-align:center;font-size:10px;overflow-wrap:anywhere}
#rwsSummonDialog .rs-chip.hit{border-color:#dfbd67;background:#3b3021}
#rwsSummonDialog [hidden]{display:none!important}
@media(max-width:560px){#rwsSummonDialog .rs-grid{grid-template-columns:repeat(2,minmax(0,1fr))}#rwsSummonDialog .rs-stats{grid-template-columns:repeat(2,minmax(0,1fr))}#rwsSummonDialog .rs-history{grid-template-columns:repeat(3,minmax(0,1fr))}#rwsSummonDialog .rs-body{padding:9px;gap:9px}#rwsSummonDialog .rs-section{padding:9px}#rwsSummonDialog .rs-tabs button{padding:6px 3px;font-size:11px}.rws-sum-actions{justify-content:flex-start}}
`;document.head.append(style);
const actions=document.createElement('div');actions.className='rws-sum-actions';tableBtn.before(actions);const open=document.createElement('button');open.id='rwsSummonBtn';open.type='button';open.className='utility-btn';open.textContent='스킬 소환';actions.append(open,tableBtn);
const dialog=document.createElement('dialog');dialog.id='rwsSummonDialog';dialog.setAttribute('aria-labelledby','rsTitle');dialog.innerHTML=`
<div class="rs-head"><div><h2 id="rsTitle">스킬 소환</h2><div class="rs-note">RWS 확률 기반 가상 소환 · 실제 게임 및 보유 스킬과 별개</div></div><button id="rsClose" type="button" aria-label="닫기">✕</button></div>
<div class="rs-body">
<section class="rs-section"><h3>01. 시작 설정</h3><div class="rs-grid">
<label>현재 소환 레벨<select id="rsLv"></select></label><label>현재 레벨 소환 횟수<input id="rsCount" type="number" min="0" step="1" value="0" inputmode="numeric"></label><label>현재 보유 루비<input id="rsRuby" type="number" min="0" max="1000000000" step="1" value="0" inputmode="numeric"></label>
</div><div class="rs-row"><label class="rs-check"><input type="checkbox" id="rsBound" checked>루비 한도 적용</label><button id="rsImport" type="button">계산기 설정 불러오기</button><button id="rsReset" type="button" class="rs-danger">소환 결과 초기화</button></div><p class="rs-note" id="rsStartNote">유료 소환 1회 = 20루비 · 시작 설정은 첫 소환 후 잠깁니다.</p></section>
<section class="rs-section"><h3>02. 소환 방식</h3><div class="rs-tabs" role="group" aria-label="소환 방식"><button type="button" data-rs-mode="count" aria-pressed="true">횟수 지정</button><button type="button" data-rs-mode="goal" aria-pressed="false">목표 자동 소환</button><button type="button" data-rs-mode="budget" aria-pressed="false">루비 한도 소환</button></div>
<div id="rsCountBox"><div class="rs-grid"><label>소환 횟수<input id="rsDrawCount" type="number" min="1" max="5000000" step="1" value="10" inputmode="numeric"></label></div><div class="rs-row" style="justify-content:flex-start"><button type="button" data-rs-quick="1">1회</button><button type="button" data-rs-quick="10">10회</button><button type="button" data-rs-quick="100">100회</button><button type="button" data-rs-quick="1000">1,000회</button></div></div>
<div id="rsGoalBox" hidden><div class="rs-grid"><label>목표 스킬 종류<select id="rsType"><option value="-1">전체 (아무 종류)</option><option value="0">액티브</option><option value="1">패시브</option><option value="2">버프</option></select></label><label>목표 등급<select id="rsGrade"></select></label><label>목표 개수<input id="rsGoalCount" type="number" min="1" max="5000000" step="1" value="1" inputmode="numeric"></label></div><p class="rs-note" id="rsGoalNote"></p></div>
<div id="rsBudgetBox" hidden><p class="rs-note" id="rsBudgetNote"></p></div>
<div class="rs-row"><span class="rs-note" id="rsEstimate"></span><div style="display:flex;gap:6px"><button id="rsStop" type="button" disabled>중지</button><button id="rsRun" type="button" class="rs-primary">소환 시작</button></div></div><div class="rs-status" id="rsStatus" role="status" aria-live="polite">소환 준비</div></section>
<section class="rs-section"><div class="rs-result-head"><h3>03. 소환 결과</h3><button id="rsSynthesize" type="button" hidden>스킬합성</button></div><div class="rs-stats"><div class="rs-stat"><small>현재 소환 레벨</small><strong id="rsNowLv">Lv.1</strong></div><div class="rs-stat"><small>총 소환 횟수</small><strong id="rsTotal">0회</strong></div><div class="rs-stat"><small>소비 루비</small><strong id="rsSpent">0개</strong></div><div class="rs-stat"><small>남은 루비</small><strong id="rsLeft">0개</strong></div></div><div class="rs-progress"><span id="rsBar"></span></div><p class="rs-note" id="rsProgress"></p><p class="rs-note" id="rsReward"></p><p class="rs-note" id="rsSynthNote" role="status" hidden></p>
<div class="rs-scroll" style="margin-top:9px"><table aria-label="등급별 소환 결과"><thead><tr><th>등급</th><th>액티브</th><th>패시브</th><th>버프</th><th>합계</th></tr></thead><tbody id="rsRows"></tbody></table></div><p class="rs-note">표는 현재 보유량입니다. 초록색 +N은 아직 합성에 반영하지 않은 레벨업 보상입니다. 스킬합성을 누르면 보상도 포함해 같은 종류의 스킬을 F부터 LLL까지 가능한 만큼 합성합니다. 총 소환 횟수와 루비는 변하지 않습니다.</p>
<h3 style="margin-top:13px">최근 소환 내역 (최대 30회)</h3><div class="rs-history" id="rsHistory"></div></section>
</div>`;document.body.append(dialog);
const $=id=>document.getElementById(id);let mode='count',state=null,running=false,runToken=0,hitKey=null,initialized=false;
const ids=['rsLv','rsCount','rsRuby','rsBound'];const controls=['rsDrawCount','rsType','rsGrade','rsGoalCount'];
$('rsLv').innerHTML=Array.from({length:model.max},(_,i)=>`<option value="${i+1}">Lv.${i+1}</option>`).join('');$('rsGrade').innerHTML=grades.map((g,i)=>`<option value="${i}">${g}</option>`).join('');$('rsGrade').value=String(grades.length-1);
const int=(id,min,max)=>Math.max(min,Math.min(max,Math.floor(Number($(id).value)||0)));
function stop(reason){if(!running)return;running=false;runToken++;status(reason,'warn');refresh();}
function status(text,kind=''){const el=$('rsStatus');el.textContent=text;el.dataset.state=kind;}
function constrain(){const lv=int('rsLv',1,model.max),count=$('rsCount'),max=lv===model.max?0:thresholds[lv+1]-1;count.max=String(max);count.disabled=lv===model.max||!!state;if(count.value!==''||lv===model.max)count.value=String(int('rsCount',0,max));$('rsStartNote').textContent=lv===model.max?'최대 소환 레벨 · 진행 횟수 없음 · 1회 20루비':`Lv.${lv} → Lv.${lv+1}: ${fmt(thresholds[lv+1])}회 필요 · 유료 소환 1회 = 20루비`;}
function readStart(){return model.create(int('rsLv',1,model.max),int('rsCount',0,1e9),int('rsRuby',0,1e9),$('rsBound').checked||mode==='budget');}
function readGoal(){return {t:Number($('rsType').value),g:Number($('rsGrade').value),qty:int('rsGoalCount',1,LIMIT)};}
function targetProb(lv,g){const p=rates[lv];const f=100-p.slice(1).reduce((a,b)=>a+b,0);const a=Array.from({length:grades.length},(_,i)=>i===0?Math.max(0,f):p[i]||0);return a[g.g]*(g.t===-1?1:1/3);}
function setMode(m){if(running)return;mode=m;document.querySelectorAll('[data-rs-mode]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.rsMode===mode)));$('rsCountBox').hidden=mode!=='count';$('rsGoalBox').hidden=mode!=='goal';$('rsBudgetBox').hidden=mode!=='budget';if(mode==='budget'&&!state)$('rsBound').checked=true;refresh();}
function refresh(){constrain();const s=state||readStart();ids.forEach(id=>$(id).disabled=running||!!state||(id==='rsCount'&&s.lv===model.max)||(id==='rsBound'&&mode==='budget'));controls.forEach(id=>$(id).disabled=running);document.querySelectorAll('[data-rs-mode],[data-rs-quick]').forEach(b=>b.disabled=running);$('rsImport').disabled=running;$('rsReset').disabled=running;$('rsStop').disabled=!running;$('rsSynthesize').hidden=!state?.draws;$('rsSynthesize').disabled=running;
 const affordable=s.bounded?Math.floor(s.ruby/COST):Infinity;
 $('rsRun').disabled=running||affordable<1||(mode==='budget'&&!s.bounded);
 $('rsRun').textContent=running?'소환 진행 중…':mode==='goal'?'목표 자동 소환':mode==='budget'?'한도까지 소환':'소환 시작';
 const n=int('rsDrawCount',1,LIMIT);$('rsEstimate').textContent=mode==='count'?`예상 소모 ${fmt(Math.min(n,affordable)*COST)}루비 · ${fmt(Math.min(n,affordable))}회`:mode==='goal'?(s.bounded?`최대 ${fmt(affordable)}회 가능`:'루비 제한 없음 · 회차당 안전 한도 500만 회'):'1회 20루비 · 잔액 20 미만에서 종료';
 $('rsBudgetNote').textContent=s.bounded?`현재 남은 루비 ${fmt(s.ruby)}개로 ${fmt(affordable)}회 소환 가능.`:'현재 세션은 루비 한도가 꺼져 있습니다. 결과 초기화 후 루비 한도를 적용해 주세요.';
 const g=readGoal(),prob=targetProb(s.lv,g),first=Array.from({length:model.max-s.lv+1},(_,i)=>s.lv+i).find(lv=>targetProb(lv,g)>0);
 $('rsGoalNote').textContent=`현재 Lv.${s.lv} 1회 목표 확률: ${prob.toLocaleString('ko-KR',{maximumFractionDigits:8})}%`+(prob===0&&first?` · Lv.${first}부터 획득 가능 (자동 레벨업 포함)`:prob===0?' · 현재 데이터상 획득 불가':'')+` · 이번 실행에서 지정 등급 ${fmt(g.qty)}개 직접 획득 시 종료 (상위 등급·레벨업 보상 제외)`;
 $('rsNowLv').textContent='Lv.'+s.lv;$('rsTotal').textContent=fmt(s.draws)+'회';$('rsSpent').textContent=fmt(s.spent)+'개';$('rsLeft').textContent=s.bounded?fmt(s.ruby)+'개':'제한 없음';
 const th=thresholds[s.lv+1];$('rsProgress').textContent=s.lv===model.max?'최대 소환 레벨 달성':`현재 진행 ${fmt(s.count)} / ${fmt(th)}회 · 다음 레벨까지 ${fmt(th-s.count)}회`;$('rsBar').style.width=(th?s.count/th*100:100)+'%';$('rsReward').textContent=`레벨업 ${fmt(s.ups)}회 · 레벨업 보상 패시브 ${fmt(s.ups)}개`+(s.merges||s.bonusFolded?` · 누적 합성 ${fmt(s.merges)}회`: '');
 $('rsRows').innerHTML=grades.map((grade,i)=>{const vals=s.inv.map(r=>r[i]);const total=vals.reduce((a,b)=>a+b,0);return `<tr><td><span class="rs-grade" data-g="${i}">${grade}</span></td>${vals.map((v,t)=>`<td class="${v?'':'rs-muted'}">${fmt(v)}${s.bonus[t][i]?` <span class="rs-bonus">+${fmt(s.bonus[t][i])}</span>`:''}</td>`).join('')}<td>${fmt(total)}</td></tr>`;}).join('')+`<tr><th>합계</th>${s.inv.map(r=>`<th>${fmt(r.reduce((a,b)=>a+b,0))}</th>`).join('')}<th>${fmt(s.inv.reduce((sum,row)=>sum+row.reduce((a,b)=>a+b,0),0))}</th></tr>`;
 $('rsHistory').innerHTML=s.history.length?s.history.slice().reverse().map(h=>`<div class="rs-chip${h.number===hitKey?' hit':''}"><span class="rs-grade" data-g="${h.g}">${grades[h.g]}</span> · ${TYPES[h.t]}<br><span class="rs-muted">#${fmt(h.number)} · Lv.${h.oldLv}</span>${h.reward===null?'':`<br><span class="rs-bonus">Lv.UP · ${grades[h.reward]} 보상</span>`}</div>`).join(''):'<span class="rs-note">아직 소환 기록이 없습니다.</span>';
}
function reset(importMain=false){if(running)return;if(state?.draws&&!confirm('현재 소환 결과를 초기화할까요?'))return;state=null;hitKey=null;$('rsSynthNote').hidden=true;if(importMain){$('rsLv').value=String(document.getElementById('level')?.value||1);$('rsCount').value=String(document.getElementById('count')?.value||0);$('rsRuby').value=String(document.getElementById('balance')?.value||0);$('rsBound').checked=true;}status('소환 준비');refresh();}
function run(){if(running)return;const s=state||readStart(),goal=readGoal(),aff=s.bounded?Math.floor(s.ruby/COST):Infinity;if(mode==='budget'&&!s.bounded){status('루비 한도를 적용한 세션에서만 사용할 수 있습니다.','warn');return;}if(aff<1){status('루비가 부족합니다. 최소 20루비가 필요합니다.','warn');return;}if(mode==='goal'&&!Array.from({length:model.max-s.lv+1},(_,i)=>s.lv+i).some(lv=>targetProb(lv,goal)>0)){status('선택한 목표를 획득할 수 없습니다.','warn');return;}
 state=s;running=true;hitKey=null;$('rsSynthNote').hidden=true;const token=++runToken,selected=mode,start=s.draws;const requested=selected==='count'?int('rsDrawCount',1,LIMIT):Infinity;const cap=Math.min(requested,aff,LIMIT);let matched=0;status('소환 진행 중…');refresh();
 function end(msg,kind){running=false;status(msg,kind);refresh();}
 function tick(){if(!running||token!==runToken)return;const startTime=performance.now();let i=0;while(s.draws-start<cap&&i<5000&&performance.now()-startTime<12){const h=model.roll(s);if(!h){end('루비 부족 · 소환 종료','warn');return;}i++;if(selected==='goal'&&model.goalHit(h,goal.t,goal.g)){matched++;hitKey=h.number;if(matched>=goal.qty){end(`목표 달성! ${goal.t===-1?'전체':TYPES[goal.t]} ${grades[goal.g]} ${fmt(matched)} / ${fmt(goal.qty)}개 · 이번 ${fmt(s.draws-start)}회 / ${fmt((s.draws-start)*COST)}루비`,'success');return;}}}
 const n=s.draws-start;if(n>=cap){const budgetEnd=s.bounded&&s.ruby<COST;if(selected==='goal'){end(budgetEnd?`루비 한도 도달 · 목표 ${fmt(matched)} / ${fmt(goal.qty)}개 (${fmt(n)}회)`:`안전 한도 ${fmt(LIMIT)}회 도달 · 목표 ${fmt(matched)} / ${fmt(goal.qty)}개`,'warn');}else if(selected==='budget'){end(budgetEnd?`루비 한도 소환 완료 · ${fmt(n)}회`:`회차당 안전 한도 도달 · 남은 루비로 계속 가능`,'success');}else{end(`소환 완료 · ${fmt(n)}회`+(n<requested?' (루비 한도 도달)':''),n<requested?'warn':'success');}return;}
 status(`소환 진행 중 · 이번 ${fmt(n)}회`+(selected==='goal'?` · 목표 ${fmt(matched)} / ${fmt(goal.qty)}개`: ''));refresh();setTimeout(tick,0);}
 setTimeout(tick,0);
}
open.addEventListener('click',()=>{if(!initialized){initialized=true;reset(true);}refresh();if(!dialog.open){if(typeof openDialog==='function')openDialog(dialog);else dialog.showModal();}});window.addEventListener('resize',()=>{if(dialog.open&&typeof positionDialog==='function')positionDialog(dialog);});$('rsClose').onclick=()=>{stop('팝업 닫힘 · 소환 중지');dialog.close();};dialog.addEventListener('cancel',()=>stop('팝업 닫힘 · 소환 중지'));dialog.addEventListener('close',()=>stop('팝업 닫힘 · 소환 중지'));
$('rsRun').onclick=run;$('rsSynthesize').onclick=()=>{if(running||!state?.draws)return;const result=model.synthesize(state);status(result.merged?`스킬합성 완료 · ${fmt(result.merged)}회 합성`+(result.folded?` · 레벨업 보상 ${fmt(result.folded)}개 반영`:''):result.folded?`레벨업 보상 ${fmt(result.folded)}개 반영 · 추가 합성 가능한 스킬 없음`:'합성 가능한 스킬이 없습니다.',result.merged||result.folded?'success':'');$('rsSynthNote').textContent=$('rsStatus').textContent;$('rsSynthNote').hidden=false;refresh();};$('rsStop').onclick=()=>stop('사용자 중지 · 이어서 소환 가능');$('rsImport').onclick=()=>reset(true);$('rsReset').onclick=()=>reset(false);
document.querySelectorAll('[data-rs-mode]').forEach(b=>b.onclick=()=>setMode(b.dataset.rsMode));document.querySelectorAll('[data-rs-quick]').forEach(b=>b.onclick=()=>{$('rsDrawCount').value=b.dataset.rsQuick;refresh();});
ids.concat(controls).forEach(id=>$(id).addEventListener('input',()=>{if(id==='rsLv')$('rsCount').value='0';refresh();}));
root.__RWS_SKILL_SUMMON_LOCAL_READY__=true;
})(typeof window!=='undefined'?window:globalThis);
