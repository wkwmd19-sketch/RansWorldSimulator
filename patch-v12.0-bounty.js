/* RWS v12.0: Bounty quest settings, rewards and layout. */
(function(){
"use strict";
const $=id=>document.getElementById(id);
const regions=["빅토리아","오르비스","아리안트","마가티아","엘나스","루디브리엄"];
const all=window.__RWS_MONSTER_CATALOG__||[];
const fmtExp=v=>{const e=Math.floor(v/1e8),m=Math.floor(v%1e8/1e4);return (e?e.toLocaleString("ko-KR")+"억":"")+(m?(e?" ":"")+m.toLocaleString("ko-KR")+"만":"")||v.toLocaleString("ko-KR");};
function config(){
 const m=all.find(x=>x.level===+($("bountyMonster")?.value||0));
 const requested=!!$("bountyDetails")?.open&&Number($("rbLevel")?.value)<350;
 const status=document.querySelector('input[name="bountyStatus"]:checked')?.value||"";
 const ready=!!m&&!!status;
 const enabled=requested&&ready,done=status==="done";
 return {requested,ready,enabled,m,done,status,repeat:!!$("bountyRepeat")?.checked,reward:m?.bountyExp||0};
}
function mode(c){return !c.enabled?"미사용":c.repeat?(c.done?"금일 완료 · 명일부터 1일 1회":"금일 보상 1회 · 명일부터 1일 1회"):(c.done?"금일 완료 · 미반영":"금일 보상 1회");}
function update(){
 const c=config(),m=c.m,open=!!$("bountyDetails").open;
 $("bountySummary").textContent=open?"사용":"미사용";$("bountySummary").classList.toggle("used",open);
 $("bountyMasterSwitch").setAttribute("aria-checked",String(open));
 $("bountyReward").textContent=m?fmtExp(m.bountyExp)+" EXP":"-";
 $("bountyReward").title=m?m.bountyExp.toLocaleString("ko-KR")+" EXP":"";
 $("bountySchedule").textContent=Number($("rbLevel").value)>=350?"최대 레벨에서는 신규 수배 보상을 반영하지 않습니다.":c.repeat?"명일부터 1일 1회 적용 · 09:00 갱신":!c.ready?"":c.done?"금일 완료 · 보상 미반영":"금일 보상 1회 적용";
 $("bountyResult").hidden=!c.enabled;
 $("bountyResultMonster").textContent=m?"Lv."+m.level+" "+m.name:"-";
 $("bountyResultMode").textContent=mode(c);$("bountyResultReward").textContent=m?fmtExp(m.bountyExp)+" EXP":"-";
 $("bountyResultTotal").textContent="계산 전";
}
function loadMonsters(){
 const matching=all.filter(m=>m.bountyRegion===$("bountyRegion").value);
 $("bountyMonster").replaceChildren(new Option("몬스터 선택",""),...matching.map(m=>new Option("Lv."+m.level+" "+m.name,String(m.level))));
 $("bountyMonster").value="";$("bountyMonster").disabled=!matching.length;
 update();
}
function render(c,rank){
 $("bountyResult").hidden=!c.enabled;
 if(!c.enabled)return;
 $("bountyResultMonster").textContent="Lv."+c.m.level+" "+c.m.name;
 $("bountyResultMode").textContent=mode(c);
 $("bountyResultReward").textContent=fmtExp(c.reward)+" EXP";
 $("bountyResultTotal").textContent=rank.bountyRuns?rank.bountyRuns+"회 · "+fmtExp(rank.bountyExp)+" EXP":"0 EXP";
}
window.RWSBounty={config,mode,render,fmtExp};
$("bountyRegion").replaceChildren(new Option("지역 선택",""),...regions.map(r=>new Option(r,r)));
$("bountyRegion").value="";loadMonsters();
$("bountyRegion").addEventListener("change",()=>loadMonsters());
["bountyMonster","bountyRepeat","rbLevel"].forEach(id=>$(id).addEventListener("change",update));
document.querySelectorAll("input[name=bountyStatus]").forEach(e=>e.addEventListener("change",update));
$("bountyDetails").addEventListener("toggle",update);
const dateField=$("rbStart")?.closest(".field");
if(dateField){
 const quick=document.createElement("div");quick.className="rws-bounty-date-quick";
 for(const n of [1,2,3]){const button=document.createElement("button");button.type="button";button.className="btn";button.textContent="D-"+n;button.addEventListener("click",()=>{
  const d=parseLocalDate($("rbNow").value)||new Date();d.setDate(d.getDate()-n);
  const raw=$("rbStart");raw.value=formatInputDate(d);raw.dispatchEvent(new Event("change",{bubbles:true}));
  $("rbStartDate")?.dispatchEvent(new Event("rws:sync-from-original"));
 });quick.appendChild(button);}
 dateField.appendChild(quick);
}
const style=document.createElement("style");
style.textContent=`
#tab-rebirth .rws-rb-top-fields{display:grid!important;grid-template-columns:minmax(0,.7fr) minmax(0,1fr) minmax(0,1.5fr) minmax(0,1.15fr);gap:13px!important;margin:0 0 13px;padding:16px}
#tab-rebirth .rws-rb-top-fields>.field{grid-column:auto!important;min-width:0}
#tab-rebirth .rws-rb-top-fields>.field:nth-child(1),#tab-rebirth .rws-rb-top-fields>.field:nth-child(2){grid-column:span 2!important}
#tab-rebirth .rws-bounty-date-quick{display:flex;gap:5px;margin-top:5px}#tab-rebirth .rws-bounty-date-quick button{font-size:11px;padding:4px 9px;min-height:0}
#tab-rebirth .rws-rb-top-fields .field>label{color:#a9bbd3}
#tab-rebirth .rws-rb-top-fields .datetime-with-calendar,#tab-rebirth .rws-rb-top-fields .time-refresh-row{min-width:0;width:100%}
#tab-rebirth .rws-rb-top-fields #rbStartDate,#tab-rebirth .rws-rb-top-fields #rbStartTime,#tab-rebirth .rws-rb-top-fields #rbNow{min-width:0}
#tab-rebirth .rws-rb-top-fields .field> .help,#tab-rebirth .rws-rb-top-fields .date-quick{display:none!important}
#tab-rebirth .rb-grid{grid-template-columns:minmax(285px,.82fr) minmax(0,1.8fr)}
#bountyDetails .pq-switch-track{display:inline-flex;position:relative;width:36px;height:20px;flex:0 0 36px;box-sizing:border-box;align-items:center;border-radius:20px;background:#25344e;border:1px solid #4b5e7c}
#bountyDetails .pq-switch-knob{position:absolute;left:3px;width:12px;height:12px;border-radius:50%;background:#99abc6;transition:transform .15s}
#bountyDetails[open] .pq-switch-track{background:#2f76dd;border-color:#6aa1f5}
#bountyDetails[open] .pq-switch-knob{transform:translateX(16px);background:#fff}
#bountyDetails:not([open])>.pq-body{display:none!important}
#tab-rebirth .rws-bounty-body{display:grid;gap:12px;padding:13px}
#tab-rebirth .rws-bounty-body .field{min-width:0}
#tab-rebirth .rws-bounty-label{display:block;color:#a3b7d3;font-size:12px;font-weight:700;margin-bottom:7px}
#tab-rebirth .rws-bounty-radios{display:flex;gap:16px;flex-wrap:wrap}
#tab-rebirth .rws-bounty-radios label{display:flex;align-items:center;gap:6px;color:#e1ebff;margin:0}
#tab-rebirth .rws-bounty-radios input,#tab-rebirth .rws-bounty-repeat input{width:18px!important;height:18px!important;min-height:18px!important;flex:0 0 18px;padding:0;margin:0;accent-color:#74b4f4}
#tab-rebirth .rws-bounty-reward{background:#111f32;border:1px solid #315461;border-radius:11px;padding:12px;display:grid;gap:3px}
#tab-rebirth .rws-bounty-reward>span,#tab-rebirth .rws-bounty-reward small{font-size:11px;color:#a6bdcf}
#tab-rebirth .rws-bounty-reward strong{font-size:clamp(19px,1.6vw,24px);color:#80e2b7;font-weight:900;overflow-wrap:anywhere}
#tab-rebirth .rws-bounty-repeat{display:flex!important;align-items:center;gap:9px;padding:12px 10px;border:1px solid #5b8bbe;border-radius:10px;background:#213a59;color:#e0f0ff!important;font-size:14px!important;font-weight:900!important;cursor:pointer;line-height:1.5;letter-spacing:-.025em}
#tab-rebirth .rws-bounty-repeat:has(input:checked){background:#25476c;border-color:#79b4ed}
#tab-rebirth .rws-bounty-result{background:#112536;border:1px solid #355a6a;border-radius:11px;padding:13px;margin-bottom:12px;color:#dcf5ef}
#tab-rebirth .rws-bounty-result[hidden]{display:none!important}
#tab-rebirth .rws-bounty-result>b{color:#80e2b7;font-size:13px}
#tab-rebirth .rws-bounty-result>div{display:flex;justify-content:space-between;gap:10px;align-items:baseline;margin-top:8px;font-size:12px}
#tab-rebirth .rws-bounty-result>div span{color:#a6bdcf}
#tab-rebirth .rws-bounty-result strong{text-align:right;overflow-wrap:anywhere}
#tab-rebirth .rws-bounty-result>div:last-child strong{color:#80e2b7}
#mlModal .ml-dialog{width:min(960px,100%)!important}
body #mlModal .ml-dialog .ml-scroll table.ml-table th:nth-child(1),body #mlModal .ml-dialog .ml-scroll table.ml-table td:nth-child(1){width:22%!important}
body #mlModal .ml-dialog .ml-scroll table.ml-table th:nth-child(2),body #mlModal .ml-dialog .ml-scroll table.ml-table td:nth-child(2){width:23%!important}
body #mlModal .ml-dialog .ml-scroll table.ml-table th:nth-child(3),body #mlModal .ml-dialog .ml-scroll table.ml-table td:nth-child(3){width:12%!important}
body #mlModal .ml-dialog .ml-scroll table.ml-table th:nth-child(4),body #mlModal .ml-dialog .ml-scroll table.ml-table td:nth-child(4){width:16%!important}
body #mlModal .ml-dialog .ml-scroll table.ml-table th:nth-child(5),body #mlModal .ml-dialog .ml-scroll table.ml-table td:nth-child(5){width:27%!important}
body #mlModal .ml-dialog .ml-scroll table.ml-table td:nth-child(3),body #mlModal .ml-dialog .ml-scroll table.ml-table td:nth-child(4){font-variant-numeric:tabular-nums;color:#c3dfff}
body #mlModal .ml-dialog .ml-scroll table.ml-table td:nth-child(5){color:#80e2b7;font-variant-numeric:tabular-nums}
#mlModal .rws-exp-estimate:after{content:" *";color:#e8bb7c;font-size:10px}
#mlModal .rws-exp-source-note{width:100%;font-size:10px;color:#e8bb7c}
@media(max-width:920px){#tab-rebirth .rb-grid{grid-template-columns:minmax(0,1fr)!important}}
@media(max-width:650px){#tab-rebirth .rws-rb-top-fields{grid-template-columns:repeat(2,minmax(0,1fr))!important;padding:12px}#tab-rebirth .rws-rb-top-fields>.field:nth-child(1),#tab-rebirth .rws-rb-top-fields>.field:nth-child(2){grid-column:1/-1!important}body #mlModal .ml-dialog .ml-scroll table.ml-table th,body #mlModal .ml-dialog .ml-scroll table.ml-table td{font-size:10px!important;padding:8px 3px!important}}
@media(max-width:360px){#tab-rebirth .rws-rb-top-fields{grid-template-columns:1fr!important}body #mlModal .ml-dialog .ml-scroll table.ml-table th,body #mlModal .ml-dialog .ml-scroll table.ml-table td{font-size:9px!important;padding:7px 2px!important}}
`;
document.head.appendChild(style);
})();
