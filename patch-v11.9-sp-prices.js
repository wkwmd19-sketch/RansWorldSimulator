/* RWS v11.9 · SP gain RP prices: observed values + inferred tier increments */
(function rws119SPPricing(){
  'use strict';
  const MEASURED=Object.freeze({"16":540,"17":620,"18":700,"19":780,"20":940,"21":1100,"22":1260,"23":1420,"24":1580,"25":1900,"26":2220,"27":2540,"28":2860,"29":3180,"30":3500,"31":4000,"32":4500,"33":5000,"34":5500,"35":6000,"36":6500,"37":7000,"38":7500,"39":8000,"50":20000,"66":59000,"90":164000});
  function install(){
    if(typeof DATA==='undefined'||!DATA.pricing?.sp||typeof renderShop!=='function')return false;
    const sp=DATA.pricing.sp, original=sp.prices;
    if(!Array.isArray(original)||original.length<200||original[10]!==220||original[90]!==164000)return false;
    const price=original.slice();
    const increment=n=>n<=14?40:n<=19?80:n<=24?160:n<=30?320:n<=39?500:n<=49?1000:n<=59?2000:n<=69?3000:n<=79?4000:n<=89?5000:6000;
    for(let n=11;n<=90;n++){
      const inferred=price[n-1]+increment(n);
      if(Object.hasOwn(MEASURED,n)&&inferred!==MEASURED[n])throw Error('SP tier mismatch +'+n);
      price[n]=MEASURED[n]??inferred;
    }
    for(let n=11;n<price.length;n++)if(!Number.isSafeInteger(price[n])||price[n]<=price[n-1])throw Error('Invalid SP RP price +'+n);
    sp.prices=price;
    sp.exact=11;
    sp.verifiedIndices=[...Array.from({length:11},(_,n)=>n),...Object.keys(MEASURED).map(Number)];
    sp.method='기존 +0~+10 기준값 유지. +16~+39 및 +50 / +66 / +90 실측 반영. +11~+15, +40~+49, +51~+65, +67~+89는 구간별 공차(40/80/1000/2000/3000/4000/5000 RP)를 실측 기준점에 맞춰 추정했습니다. +91 이후 기존 추정값 유지.';
    window.__RWS37_SP_PRICES_READY__=true;
    window.__RWS119_SP_PRICES_READY__=true;
    window.__RWS119_SP_PRICES_META__={measured:MEASURED,estimatedRanges:[[11,15],[40,49],[51,65],[67,89],[91,199]]};
    renderShop();
    return true;
  }
  if(install())return;
  let tries=0;const timer=setInterval(()=>{if(install()||++tries>120)clearInterval(timer)},100);
})();
