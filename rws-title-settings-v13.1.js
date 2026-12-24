/* RWS v13.1 — title calculator: device-local settings and touch-safe controls. */
'use strict';
const TITLE_STORAGE_KEY='RansWorldSimulator-title-settings';
const titleEl=id=>document.getElementById(id);
const titleText=s=>window.RWSLanguage?.translate(s)??s;
let titleEditingInput=null;
let titleLocked=false, titleReady=false, titleLast='', titleInitialStatus='', titleInitialError=false;
function titleSettingsLocked(){return titleLocked}
function titleStatus(message,error=false){
  const el=titleEl('titleSaveStatus');
  if(el){el.textContent=message;el.dataset.error=String(error)}
}
function titleSnapshot(){
  const shop=titleEl('pcShop').value.trim(), validShop=shop!==''&&Number.isFinite(Number(shop))&&Number(shop)>=0&&Number(shop)<=70&&Math.abs(Number(shop)*10-Math.round(Number(shop)*10))<1e-8;
  const budget=titleEl('optBudget').value.replace(/,/g,'');
  return {format:'RansWorldSimulator-title',schema:1,
    ranks:RANKS.map((r,i)=>({id:r.id,level:state.ranks[i].level,booster:state.ranks[i].booster})),
    shop:validShop?Number(shop).toFixed(1):'',budget:/^\d+$/.test(budget)&&Number.isSafeInteger(Number(budget))?budget:'',
    stat:document.querySelector('input[name="optStat"]:checked')?.value||'exp',
    onlyInvest:titleEl('optOnlyInvest').checked,locked:titleLocked};
}
function titleValidated(d){
  const inRange=(n,max)=>Number.isInteger(n)&&n>=0&&n<=max;
  if(!d||d.format!=='RansWorldSimulator-title'||d.schema!==1||!Array.isArray(d.ranks)||d.ranks.length!==RANKS.length)throw Error('invalid title data');
  const map=new Map(d.ranks.map(r=>[r?.id,r]));
  if(map.size!==RANKS.length||!RANKS.every(r=>map.has(r.id)&&inRange(map.get(r.id).level,110)&&inRange(map.get(r.id).booster,150)))throw Error('invalid ranks');
  if(typeof d.shop!=='string'||(d.shop!==''&&(!/^\d{1,2}(\.\d)?$/.test(d.shop)||Number(d.shop)>70)))throw Error('invalid shop');
  if(typeof d.budget!=='string'||(d.budget!==''&&(!/^\d{1,16}$/.test(d.budget)||!Number.isSafeInteger(Number(d.budget)))))throw Error('invalid budget');
  if(!['exp','finalDmg','skillDmg','ignore','meso'].includes(d.stat)||typeof d.onlyInvest!=='boolean'||typeof d.locked!=='boolean')throw Error('invalid options');
  return {...d,ranks:RANKS.map(r=>({id:r.id,level:map.get(r.id).level,booster:map.get(r.id).booster}))};
}
function titleLoadData(d){
  state.ranks.forEach((r,i)=>{r.level=d.ranks[i].level;r.booster=d.ranks[i].booster});
  titleEl('pcShop').value=d.shop;
  titleEl('optBudget').value=d.budget===''?'':Number(d.budget).toLocaleString('ko-KR');
  for(const e of document.querySelectorAll('input[name="optStat"]'))e.checked=e.value===d.stat;
  titleEl('optOnlyInvest').checked=d.onlyInvest;
  titleLocked=d.locked;
}
function titleSettingsRestore(){
  let raw;
  try{raw=localStorage.getItem(TITLE_STORAGE_KEY)}
  catch{titleInitialStatus='브라우저 저장을 사용할 수 없습니다. JSON 백업을 이용하세요.';titleInitialError=true;return}
  if(raw===null)return;
  try{titleLoadData(titleValidated(JSON.parse(raw)));titleInitialStatus='저장된 설정을 불러왔습니다.'}
  catch{titleInitialStatus='저장 데이터를 읽을 수 없습니다. 설정을 확인해 주세요.';titleInitialError=true}
}
function titleSave(force=false){
  if(!titleReady)return;
  const snapshot=JSON.stringify(titleSnapshot());
  if(!force&&snapshot===titleLast)return;
  try{localStorage.setItem(TITLE_STORAGE_KEY,snapshot);titleLast=snapshot;titleStatus('자동 저장 완료')}
  catch{titleStatus('브라우저 저장을 사용할 수 없습니다. JSON 백업을 이용하세요.',true)}
}
function titleSyncGlobal(){
  for(const [field,unit] of [['level','개'],['booster','%']]){
    const value=state.ranks[0][field],all=state.ranks.every(r=>r[field]===value);
    const slider=titleEl('global-'+field+'-slider'),num=titleEl('global-'+field+'-num');
    if(all){slider.value=String(value);if(num!==titleEditingInput)num.value=String(value)}
    else{if(num!==titleEditingInput)num.value='';num.placeholder='—'}
    titleEl('global-'+field+'-val').textContent=all?(field==='booster'?'+':'')+value+unit:'개별 설정';
  }
}
function titleGlobalNumber(input,field){
  if(titleLocked){titleSyncGlobal();return}
  const val=input.value.trim();
  if(val===''||!Number.isFinite(Number(val))){titleSyncGlobal();return}
  if(field==='level')setGlobalLevel(val);else setGlobalBooster(val)
}
function titleApplyLock(){
  document.body.classList.toggle('rws-title-locked',titleLocked);
  const btn=titleEl('titleLock');
  btn.setAttribute('aria-pressed',String(titleLocked));btn.textContent=titleLocked?'설정 잠김':'설정 잠금';
  for(const e of document.querySelectorAll('.rws-quick-preset,button[onclick="openCustomConfigModal()"],button[onclick="applyCustomModalInputs()"],#global-level-slider,#global-booster-slider,#global-level-num,#global-booster-num,#pcShop,input[id^="card-lvl-"],#custom-input-grid input'))e.disabled=titleLocked;
  state.ranks.forEach((r,i)=>{
    for(const e of document.querySelectorAll('#card-boost-'+i+',#card-boost-num-'+i+',button[id^="rank-preset-'+i+'-"]'))e.disabled=titleLocked||r.level<10;
  });
  if(titleLocked)titleEl('optApply').disabled=true;
}
function titleAttachTouchRange(input){
  // An overlay receives coarse pointer gestures, never the native range track.
  // Native mouse and keyboard interactions remain unchanged on desktop.
  const wrap=document.createElement('span');wrap.className='rws-title-range-wrap';
  input.before(wrap);wrap.append(input);
  const overlay=document.createElement('span');overlay.className='rws-title-touch';overlay.setAttribute('aria-hidden','true');wrap.append(overlay);
  let drag=null;
  const thumb=7;
  function target(x){
    const rect=input.getBoundingClientRect(),ratio=Math.max(0,Math.min(1,(x-rect.left-thumb)/Math.max(1,rect.width-2*thumb)));
    return Math.round(Number(input.min)+ratio*(Number(input.max)-Number(input.min)));
  }
  function reset(){if(drag){input.value=drag.original;drag=null}}
  overlay.addEventListener('pointerdown',e=>{
    if(input.disabled||!e.isPrimary||e.button!==0)return;
    const rect=input.getBoundingClientRect(),ratio=(Number(input.value)-Number(input.min))/(Number(input.max)-Number(input.min)),center=rect.left+thumb+ratio*(rect.width-2*thumb);
    // Touch must begin near thumb. A simple tap on the track never changes data.
    if(e.pointerType==='touch'&&Math.abs(e.clientX-center)>22)return;
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,original:input.value,horizontal:e.pointerType!=='touch'};
    try{overlay.setPointerCapture(e.pointerId)}catch{}
  });
  overlay.addEventListener('pointermove',e=>{
    if(!drag||drag.id!==e.pointerId)return;
    if(input.disabled){reset();return}
    const dx=Math.abs(e.clientX-drag.x),dy=Math.abs(e.clientY-drag.y);
    if(!drag.horizontal&&dy>9&&dy>=dx){reset();return}
    if(dx>9&&dx>dy*1.2)drag.horizontal=true;
    if(drag.horizontal)input.value=String(target(e.clientX));
  });
  overlay.addEventListener('pointerup',e=>{
    if(!drag||drag.id!==e.pointerId)return;
    const dx=Math.abs(e.clientX-drag.x),dy=Math.abs(e.clientY-drag.y);
    const commit=!input.disabled&&drag.horizontal&&(e.pointerType!=='touch'||dx>9&&dx>dy*1.2);
    const next=commit?String(target(e.clientX)):drag.original;drag=null;input.value=next;
    if(commit)input.dispatchEvent(new Event('input',{bubbles:true}));
  });
  overlay.addEventListener('pointercancel',reset);overlay.addEventListener('lostpointercapture',reset);
}
function titleSettingsInit(){
  for(const input of document.querySelectorAll('input[type="range"]'))titleAttachTouchRange(input);
  // Persist valid numeric edits immediately, even before blur or a refresh.
  // Keep the active input untouched so typing is never interrupted by a render.
  for(const input of document.querySelectorAll('input[id^="card-lvl-num-"],input[id^="card-boost-num-"],#global-level-num,#global-booster-num')){
    input.addEventListener('input',()=>{
      const v=input.value, n=Number(v), isLevel=input.id.includes('-lvl-')||input.id.includes('-level-');
      if(titleLocked||input.disabled||v.trim()===''||!Number.isInteger(n)||n<0||n>(isLevel?110:150))return;
      const field=isLevel?'level':'booster',match=input.id.match(/-(\d+)$/);
      titleEditingInput=input;
      try{
        if(match)state.ranks[Number(match[1])][field]=n;
        else state.ranks.forEach(r=>r[field]=n);
        updateUI();
      }finally{titleEditingInput=null}
    });
    input.addEventListener('blur',()=>{if(input.value.trim()==='')updateUI()});
  }

  titleEl('titleLock').addEventListener('click',()=>{titleLocked=!titleLocked;updateUI()});
  for(const id of ['pcShop','optBudget','optOnlyInvest'])for(const event of ['input','change'])titleEl(id).addEventListener(event,()=>titleSave());
  for(const el of document.querySelectorAll('input[name="optStat"]'))el.addEventListener('change',()=>titleSave());
  // Blur before desktop wheel changes a focused numeric field; keep page scrolling.
  document.addEventListener('wheel',e=>{if(e.target.matches?.('input[type=number]')&&e.target===document.activeElement)e.target.blur()},{passive:true,capture:true});
  titleEl('titleExport').addEventListener('click',()=>{
    const data=JSON.stringify(titleSnapshot(),null,2),url=URL.createObjectURL(new Blob([data],{type:'application/json'})),a=document.createElement('a');
    a.href=url;a.download='RWS_title_settings_'+new Date().toISOString().slice(0,10)+'.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
  });
  titleEl('titleImport').addEventListener('click',()=>titleEl('titleImportFile').click());
  titleEl('titleImportFile').addEventListener('change',async e=>{
    const file=e.target.files?.[0];if(!file)return;
    try{
      if(file.size>1024*1024)throw Error('oversized file');
      const data=titleValidated(JSON.parse(await file.text()));
      if(!confirm(titleText('저장된 설정을 덮어쓰시겠습니까?')))return;
      titleLoadData(data);updateUI();titleSave(true);
      if(titleEl('titleSaveStatus').dataset.error!=='true')titleStatus('설정 파일을 불러왔습니다.');
    }catch{titleStatus('올바른 칭호 설정 JSON 파일이 아닙니다.',true)}
    finally{e.target.value=''}
  });
  titleEl('titleResetStored').addEventListener('click',()=>{
    if(!confirm(titleText('칭호 계산기의 저장된 설정을 모두 초기화할까요?')))return;
    titleReady=false;titleLocked=false;
    state.ranks.forEach(r=>{r.level=0;r.booster=0});titleEl('pcShop').value='';titleEl('optBudget').value='';
    document.querySelector('input[name="optStat"][value="exp"]').checked=true;titleEl('optOnlyInvest').checked=true;
    updateUI();
    try{localStorage.removeItem(TITLE_STORAGE_KEY);titleStatus('저장 설정을 초기화했습니다.')}
    catch{titleStatus('브라우저 저장을 사용할 수 없습니다. JSON 백업을 이용하세요.',true)}
    titleLast=JSON.stringify(titleSnapshot());titleReady=true;
  });
  titleLast=JSON.stringify(titleSnapshot());titleReady=true;
  if(titleInitialStatus)titleStatus(titleInitialStatus,titleInitialError);
}
