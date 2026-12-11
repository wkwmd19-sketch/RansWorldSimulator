/* RWS v11.6 · verified RP Shop rebirth-coin costs for all four main stats. */
(function rwsV116MainStatPrices(){
  "use strict";
  const prices=DATA?.pricing?.stat?.prices;
  if(!Array.isArray(prices)||prices.length!==350){
    console.error("[RWS v11.6] Main-stat price table unavailable; leaving existing shop data untouched.");
    return;
  }
  const originalBands=[];
  for(let start=0;start<200;start+=50){
    originalBands.push(prices.slice(start,start+50).reduce((a,b)=>a+Number(b||0),0));
  }
  const expectedOriginal=[255000,755000,2275000,4775000];
  if(originalBands.some((n,i)=>n!==expectedOriginal[i])){
    console.error("[RWS v11.6] Existing Lv.1–200 stat data does not match the supplied reference; no overwrite applied.");
    return;
  }
  for(let i=200;i<250;i++)prices[i]=885000;
  for(let i=250;i<300;i++)prices[i]=2385000;
  for(let i=300;i<350;i++)prices[i]=3885000;
  const totals=[];
  for(let start=0;start<350;start+=50)totals.push(prices.slice(start,start+50).reduce((a,b)=>a+Number(b||0),0));
  const expected=[255000,755000,2275000,4775000,44250000,119250000,194250000];
  if(totals.some((n,i)=>n!==expected[i])){
    console.error("[RWS v11.6] Main-stat price validation failed.",totals);
    return;
  }
  window.__RWS116_STAT_PRICES_READY__={levels:350,statProducts:4,totals};
  if(typeof renderShop==="function")renderShop();
  console.info("[RWS v11.6] STR / DEX / INT / LUK rebirth-coin costs verified.",totals);
})();
