/* RWS v13 – offline display-only language switching. */
(()=>{
'use strict';
const dict=window.RWS_I18N_DICT||{}, KEY='rws-lang-v13', valid=l=>['ko','zh-Hant','en'].includes(l);
let lang='ko';try{const saved=localStorage.getItem(KEY);if(valid(saved))lang=saved}catch{}
const nodes=new WeakMap(), attrs=new WeakMap();
const escaped=s=>s.replace(/[.*+?^$${}()|[\]\\]/g,'\\$&');
const keys=Object.keys(dict).filter(x=>x.length>1).sort((a,b)=>b.length-a.length);
const pattern=new RegExp(keys.map(escaped).join('|'),'g');
const ignore='script,style,noscript,textarea,code,pre,[contenteditable], [data-rws-no-translate], .version, .author';
const allowed=['title','placeholder','aria-label','alt'];
const index=()=>lang==='zh-Hant'?0:1;
function translate(s){
 if(lang==='ko'||!/[가-힣]/.test(s))return s;
 const i=index(), trim=s.trim(), normalized=trim.replace(/\s+/g," ");
 if(dict[trim]||dict[normalized])return s.replace(trim,(dict[trim]||dict[normalized])[i]);
 // Longest phrases first; avoid altering actual numeric or selection values.
 return s.replace(pattern,m=>dict[m][i]).replace(/(\d(?:[\d,.]*))\s*(억|만|조|천|개월|시간|분|초|마리|개|회|종|일|년|월|건|배)(?![가-힣])/g,(_,n,u)=>n+(lang==='zh-Hant'?({'억':'億','만':'萬','조':'兆','천':'千','개월':' 個月','시간':' 小時','분':' 分鐘','초':' 秒','마리':' 隻','개':' 個','회':' 次','종':' 種','일':' 日','년':' 年','월':' 月','건':' 筆','배':' 倍'}[u]):({'억':'×100M','만':'×10K','조':'×1T','천':'×1K','개월':' months','시간':' h','분':' min','초':' s','마리':' kills','개':' items','회':' times','종':' types','일':' d','년':' yr','월':' mo','건':' results','배':'×'}[u])));
}
function canonical(n){const st=nodes.get(n);return st&&n.nodeValue===st.rendered?st.original:n.nodeValue}
function originalText(el){if(!el)return '';const walker=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);let result='',n;while(n=walker.nextNode())result+=canonical(n);return result}
function visitText(n){
 const p=n.parentElement;if(!p||p.closest(ignore))return;
 let original=canonical(n);
 if(!/[가-힣]/.test(original)&&!nodes.has(n))return;
 if(p.tagName==='OPTION'&&!p.hasAttribute('value'))p.value=p.value;
 const rendered=translate(original);
 nodes.set(n,{original,rendered});
 if(n.nodeValue!==rendered)n.nodeValue=rendered;
}
function visitAttrs(el){
 if(el.closest(ignore))return;
 let map=attrs.get(el);if(!map){map={};attrs.set(el,map)}
 for(const a of allowed){const now=el.getAttribute(a);if(now===null){delete map[a];continue}
 const original=map[a]&&now===map[a].rendered?map[a].original:now;
 if(!/[가-힣]/.test(original)&&!map[a])continue;
 const rendered=translate(original);map[a]={original,rendered};if(now!==rendered)el.setAttribute(a,rendered);
 }
}
function walk(root){
 if(root.nodeType===3){visitText(root);return}
 if(root.nodeType!==1&&root.nodeType!==9&&root.nodeType!==11)return;
 if(root.nodeType===1){if(root.closest(ignore))return;visitAttrs(root)}
 const walker=document.createTreeWalker(root,NodeFilter.SHOW_ELEMENT|NodeFilter.SHOW_TEXT,{acceptNode(n){return n.nodeType===1&&n.matches(ignore)?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_ACCEPT}});
 let n;while(n=walker.nextNode())if(n.nodeType===3)visitText(n);else visitAttrs(n);
}
const pending=new Set();let scheduled=false;
const obs=new MutationObserver(records=>{
 for(const r of records){if(r.type==='childList'){for(const n of r.addedNodes)pending.add(n)}else pending.add(r.target)}
 if(!scheduled){scheduled=true;requestAnimationFrame(flush)}
});
function observe(){obs.observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:allowed})}
function flush(){scheduled=false;obs.disconnect();const roots=[...pending];pending.clear();for(const n of roots)if(n.isConnected)walk(n);observe()}
function sendFrames(){for(const f of document.querySelectorAll('iframe'))try{f.contentWindow?.postMessage({type:'RWS_LANGUAGE_V13',language:lang},location.origin)}catch{}}
function setLanguage(next,broadcast=true){
 if(!valid(next))return;
 lang=next;document.documentElement.lang=lang;try{localStorage.setItem(KEY,lang)}catch{}
 const select=document.getElementById('rwsLanguage');if(select)select.value=lang;
 obs.disconnect();pending.clear();walk(document.body);observe();
 if(broadcast)sendFrames();
}
window.RWSLanguage={setLanguage,translate,originalText,get language(){return lang}};
window.addEventListener('message',e=>{if(e.origin!==location.origin||e.source!==window.parent||e.data?.type!=='RWS_LANGUAGE_V13')return;setLanguage(e.data.language,false)});
function init(){
 const selector=document.getElementById('rwsLanguage');
 if(selector)selector.addEventListener('change',()=>setLanguage(selector.value));
 for(const f of document.querySelectorAll('iframe'))f.addEventListener('load',sendFrames);
 setLanguage(lang);
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
