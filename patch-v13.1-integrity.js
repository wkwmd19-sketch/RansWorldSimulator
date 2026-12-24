/* RWS v11.03 · canonical version indicator, integrity check, immutable update navigation. */
(function(){
  "use strict";
  const CURRENT="13.1", ROOT="./";
  const $=id=>document.getElementById(id);
  const parse=v=>{const m=String(v||"").replace(/^v/i,"").match(/^(\d+)\.(\d+)(?:\.(\d+))?$/);return m?[+m[1],+m[1]===11?Number("0."+m[2]):+m[2],+(m[3]||0)]:null};
  const cmp=(a,b)=>{const x=parse(a),y=parse(b);if(!x||!y)return 0;for(let i=0;i<3;i++){if(x[i]!==y[i])return x[i]-y[i]}return 0};
  const safeEntry=(name,version)=>{
    const expected="app-v"+version+".html";
    return name===expected&&/^app-v\d+\.\d+(?:\.\d+)?\.html$/.test(name)?name:expected;
  };
  function integrity(){
    const required=["tab-shop","tab-exp","tab-rebirth","mlModal","mlRegion","rpTableBackdrop",
      "changelogModal","viewModeBtn","rbStartDate","rbStartTime","rwsMonsterRegionRange","rwsOcrDmNotice"];
    const missing=required.filter(id=>!$(id));
    const model=window.__RWS40_MONSTER_READY__;
    if(!model||model.count!==162||model.max!==787||model.regionRangeMatches!==11)missing.push("몬스터 레벨 임시 매핑");
    const lookup=window.__RWS42_MONSTER_READY__;
    if(!lookup||lookup.count!==162||lookup.mine!==7)missing.push("몬스터 등장지역 조회 데이터");
    const regional=window.__RWS44_MONSTER_READY__;
    if(!regional||regional.count!==162||regional.pageSize!==5||!regional.regionDropdown||regional.regionButtons||!regional.compact||!regional.contextualRange||$("mlRegionChips"))missing.push("몬스터 레벨표 5행·지역 드롭다운");
    if(!$("rws-monster-no-horizontal-scroll"))missing.push("몬스터 레벨표 가로 스크롤 방지 스타일");
    if(!document.querySelector("#mlTitle .rws-ml-temp")||(window.RWSLanguage?.originalText(document.querySelector("#mlTitle .rws-ml-temp")) ?? document.querySelector("#mlTitle .rws-ml-temp").textContent).trim()!=="(임시)")missing.push("몬스터 레벨표 임시 표시");
    if(!window.__RWS39_OCR_INSTALLED__)missing.push("OCR 보조 모듈 (기존 검사 유지)");
    if(!window.__RWS41_OCR_V6_INSTALLED__)missing.push("OCR v6 모듈");
    if(!window.__RWS1101_PET_READY__)missing.push("펫 단계·주사위 확장 모듈");
    const rudolph=window.RWS1101Pet?.pets?.find(p=>p.id==="rudolph");
    if(!rudolph||rudolph.coin!==7000000000||rudolph.bonus!==96||rudolph.expBonus!==5)missing.push("루돌프 펫 데이터");
    const newRows=[{"name":"파이렛","level":661},{"name":"데스테니","level":675},{"name":"듀얼 파이렛","level":690},{"name":"마스터 데스테니","level":706},{"name":"바이킹","level":724},{"name":"팬텀워치","level":744},{"name":"기간틱 바이킹","level":765},{"name":"G.팬텀워치","level":787}];
    if(!newRows.every(row=>window.__RWS_MONSTER_CATALOG__?.some(m=>m.name===row.name&&m.level===row.level)))missing.push("신규 몬스터 8종 레벨");
    if(!window.__RWS1103_PENALTY_READY__||window.__RWS1103_PENALTY_READY__.prices!==700||window.__RWS1103_PENALTY_READY__.confirmedSum!==832500000||window.__RWS1103_PENALTY_READY__.estimatedSum!==4399000000||DATA.pricing.penalty.prices[649]!==19100000||DATA.pricing.penalty.prices[650]!==19900000||DATA.pricing.penalty.prices[676]!==65500000||DATA.pricing.penalty.prices[699]!==267100000)missing.push("패널티 무시 70% 확장");
    if(!window.__RWS1102_PET_TAB_READY__||!$("nav-pet")||!$("tab-pet")||!$("rwsPetInlineHost")||!$("rwsPetInlineHost").contains($("petSimulatorModal")))missing.push("펫 특성 정식 탭");
    if(!window.__RWS1100_PADDLE_ENGINE_READY__)missing.push("PaddleOCR v3 엔진");
    if(!window.__RWS1100_PADDLE_BRIDGE_INSTALLED__)missing.push("PaddleOCR 시작·종료 이미지 연동");
    if(!window.__RWS53_OCR_SAFE_FALLBACK_INSTALLED__)missing.push("OCR 복구 모듈 (기존 v10.53 유지)");
    if(!document.getElementById("rwsRbCompareLocal"))missing.push("환생 추천 효율 비교");
    if(!window.__RWS38_MONSTER_READY__||window.__RWS38_MONSTER_READY__.count!==162||window.__RWS38_MONSTER_READY__.regions.length!==14)missing.push("몬스터 등장지역 수정 데이터");

    if(!window.__RWS119_SP_PRICES_READY__)missing.push("SP 증가 RP 보정 데이터");
    const statPrices=window.__RWS116_STAT_PRICES_READY__;
    if(!statPrices||statPrices.totals.join(",")!=="255000,755000,2275000,4775000,44250000,119250000,194250000")missing.push("RP 상점 주스텟 환생코인 데이터");
    const spMeasured={"16":540,"17":620,"18":700,"19":780,"20":940,"21":1100,"22":1260,"23":1420,"24":1580,"25":1900,"26":2220,"27":2540,"28":2860,"29":3180,"30":3500,"31":4000,"32":4500,"33":5000,"34":5500,"35":6000,"36":6500,"37":7000,"38":7500,"39":8000,"50":20000,"66":59000,"90":164000};
    if(typeof DATA==="undefined"||!Object.entries(spMeasured).every(([n,v])=>DATA.pricing.sp.prices[n]===v))missing.push("SP 실측 RP 데이터");
    if(!window.__RWS36_OCR_INSTALLED__)missing.push("OCR 수치 인식 수정 모듈");
    const cards=Array.from(document.querySelectorAll("#shop .product"));
    if(cards.length!==39||cards.some(card=>!card.querySelector(".pimg svg.rws-rp-icon")))missing.push("RP 상품 벡터 아이콘(39종)");
    const history=$("changelogModal")?.querySelector(".changelog-body");
    if(!history?.querySelector('[data-rws-v6-history="v13.1"]')||!history?.querySelector('[data-rws-v6-history="v13"]')||!history?.querySelector('[data-rws-v6-history="v12.4"]')||!history?.querySelector('[data-rws-v6-history="v12.2"]')||!history?.querySelector('[data-rws-v6-history="v12.1"]')||!history?.querySelector('[data-rws-v6-history="v12.0"]')||!history?.querySelector('[data-rws-v6-history="v11.9"]'))missing.push("v13 변경내역");
    if(!$("expNextLevelCard")||!$("expNextLevelTime")||typeof renderNextLevelForecast!=="function")missing.push("레벨 도달 시각");
    if(!window.RWSBounty||!$("bountyDetails")||!$("bountyRepeat")||!$("bountyResult")||!window.__RWS_MONSTER_CATALOG__?.every(m=>m.baseExp>0&&m.bountyExp>0)||document.querySelectorAll("#mlModal .ml-table thead th").length!==5)missing.push("현상금수배 및 확장 몬스터 레벨표");
    if(!$("ocrLogA")||!$("ocrLogB"))missing.push("OCR 로그");
    if(!$("pqMasterSwitch")||document.querySelectorAll("#pqControls button[data-pq-target]").length!==18||$("pqRemaining")||$("pqQuest0"))missing.push("파티퀘스트 버튼 UI");
    if(!$("nav-skill")||!$("tab-skill")||!$("rwsSkillFrame"))missing.push("스킬 계산기 탭");
    if(!$("nav-title")||!$("tab-title")||!$("rwsTitleFrame")||$("nav-skill")?.nextElementSibling!==$("nav-title")||$("nav-title")?.nextElementSibling!==$("nav-exp"))missing.push("칭호 효율 계산기 탭");
    return missing;
  }
  function errorBanner(missing){
    if($("rwsBootHealth"))return;
    const panel=document.createElement("div");
    panel.id="rwsBootHealth";
    panel.style.cssText="position:fixed;left:10px;right:10px;bottom:10px;z-index:2850;max-width:700px;margin:auto;background:#2b2030;border:1px solid #ba7892;border-radius:10px;padding:12px 14px;color:#fff0f3;font:12px/1.6 system-ui,sans-serif;box-shadow:0 8px 35px #0009";
    const message=document.createElement("span");
    message.textContent="일부 기능을 불러오지 못했습니다 ("+missing.join(", ")+"). 프로그램을 계속 사용하기 전에 아래 버튼으로 최신 페이지를 다시 열어주세요.";
    const button=document.createElement("button");button.type="button";
    button.textContent="v13.1 페이지 다시 열기";
    button.style.cssText="display:block;margin-top:8px;padding:8px 12px;border:1px solid #8baae0;border-radius:8px;background:#264a76;color:#fff;cursor:pointer";
    button.onclick=()=>{const u=new URL("./app-v13.1.html",location.href);u.searchParams.set("reload",Date.now().toString());location.assign(u.href)};
    panel.append(message,button);document.body.appendChild(panel);
  }
  let ready=false,tries=0;
  const init=setInterval(()=>{
    tries++;
    const missing=integrity();
    if(!missing.length){
      ready=true;window.__RWS119_READY__=true;window.__RWS116_READY__=true;window.__RWS45_READY__=true;window.__rwsLocalVerified=true;
      $("rwsStaleNotice")?.remove();$("rwsBootHealth")?.remove();
      clearInterval(init);console.info("[RWS v13] All application modules ready");
    }else if(tries>=240){clearInterval(init);errorBanner(missing);console.error("[RWS v13] Incomplete application modules:",missing)}
  },100);
  let latestSeen=CURRENT,checking=false;
  async function versionFrom(url){
    const c=new AbortController(),timeout=setTimeout(()=>c.abort(),4000);
    try{
      const r=await fetch(url+(url.includes("?")?"&":"?")+"check="+Date.now(),{cache:"no-store",signal:c.signal,redirect:"follow"});
      if(!r.ok)return null;
      const data=await r.json();
      if(!parse(data?.version))return null;
      return {version:data.version,entry:safeEntry(data.entry,data.version)};
    }catch(e){return null}finally{clearTimeout(timeout)}
  }
  async function checkForNewRelease(){
    if(checking||document.visibilityState==="hidden")return;
    checking=true;
    try{
      const sources=await Promise.all([
        versionFrom(ROOT+"release.json"),
        versionFrom("https://raw.githubusercontent.com/wkwmd19-sketch/RansWorldSimulator/main/release.json")
      ]);
      const valid=sources.filter(Boolean).sort((a,b)=>cmp(b.version,a.version));
      const latest=valid[0];
      if(!latest||cmp(latest.version,CURRENT)<=0||cmp(latest.version,latestSeen)<=0)return;
      latestSeen=latest.version;
      const overlay=document.createElement("div");overlay.id="rwsNewVersion34";
      overlay.style.cssText="position:fixed;inset:0;z-index:3800;display:grid;place-items:center;padding:20px;background:#030a18cf";
      overlay.innerHTML='<div style="max-width:440px;width:100%;border:1px solid #5e83b6;border-radius:16px;padding:22px;background:#152641;color:#e7f1ff;font:14px/1.65 system-ui,sans-serif"><h3 style="margin:0 0 8px;font-size:19px">새 버전이 준비됐습니다.</h3><p id="rwsNewVersionText"></p><div style="display:flex;justify-content:flex-end;gap:8px;flex-wrap:wrap"><button id="rwsLater34" type="button">나중에</button><button id="rwsOpenNew34" type="button" style="background:#285b96;color:white">새 버전 열기</button></div></div>';
      document.body.appendChild(overlay);
      const buttonStyle="border:1px solid #5278a4;border-radius:9px;padding:9px 12px;background:#1d3454;color:#dceaff;font-weight:750;cursor:pointer";
      $("rwsLater34").style.cssText=buttonStyle;
      $("rwsOpenNew34").style.cssText+=";"+buttonStyle+";background:#285b96";
      $("rwsNewVersionText").textContent="현재 v"+CURRENT+" · 새 버전 v"+latest.version+" — 새 버전의 독립 주소를 열어 캐시 충돌을 피합니다.";
      $("rwsLater34").onclick=()=>overlay.remove();
      $("rwsOpenNew34").onclick=()=>{
        const u=new URL(ROOT+latest.entry,location.href);
        u.searchParams.set("update",Date.now().toString());
        location.assign(u.href);
      };
    }finally{checking=false}
  }
  window.addEventListener("focus",checkForNewRelease);
  window.addEventListener("pageshow",checkForNewRelease);
  document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="visible")checkForNewRelease()});
  setInterval(checkForNewRelease,180000);
  setTimeout(checkForNewRelease,3500);
})();