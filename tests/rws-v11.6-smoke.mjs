import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import http from 'node:http';
import { readFile } from 'node:fs/promises';
import path from 'node:path';

const root = process.cwd();
const mime = {
  '.html':'text/html; charset=utf-8', '.js':'text/javascript; charset=utf-8',
  '.css':'text/css; charset=utf-8', '.json':'application/json; charset=utf-8',
  '.png':'image/png', '.svg':'image/svg+xml', '.jpg':'image/jpeg', '.webp':'image/webp'
};
const server = http.createServer(async (req,res) => {
  try {
    let pathname = decodeURIComponent(new URL(req.url,'http://127.0.0.1').pathname);
    if (pathname === '/') pathname = '/index.html';
    const file = path.resolve(root, '.' + pathname);
    if (!file.startsWith(root + path.sep)) { res.writeHead(403); res.end('Forbidden'); return; }
    const body = await readFile(file);
    res.writeHead(200, {'content-type':mime[path.extname(file)]||'application/octet-stream','cache-control':'no-store'});
    res.end(req.method === 'HEAD' ? undefined : body);
  } catch {
    res.writeHead(404); res.end('Not found');
  }
});
await new Promise(resolve => server.listen(4173,'127.0.0.1',resolve));
const browser = await chromium.launch({headless:true,args:['--no-sandbox']});
const page = await browser.newPage({viewport:{width:1440,height:1000}});
const pageErrors = [];
page.on('pageerror', error => pageErrors.push(error.stack || error.message));
await page.addInitScript(() => localStorage.setItem('RansWorldSimulator-shop-view','detail'));
await page.route('https://raw.githubusercontent.com/**', route => route.fulfill({
  status:200, contentType:'application/json',
  body:JSON.stringify({version:'11.6',entry:'app-v11.6.html'})
}));
try {
  await page.goto('http://127.0.0.1:4173/app-v11.6.html?smoke=1',{waitUntil:'domcontentloaded'});
  await page.waitForFunction(() =>
    typeof window.showTab === 'function' &&
    window.__RWS1102_PET_TAB_READY__ === true &&
    window.__RWS116_STAT_PRICES_READY__ &&
    document.querySelectorAll('#shop .product').length === 39,
    null,{timeout:30000}
  );
  await page.waitForFunction(() =>
    document.querySelectorAll('#shop .product .pimg svg.rws-rp-icon').length === 39,
    null,{timeout:20000}
  );

  const statData = await page.evaluate(() => {
    const prices = DATA.pricing.stat.prices;
    const bandTotals = [];
    for (let start=0; start<350; start+=50)
      bandTotals.push(prices.slice(start,start+50).reduce((sum,value)=>sum+Number(value||0),0));
    const statProducts = products.filter(product => product.id === 'stat');
    return {
      bandTotals,
      statCount:statProducts.length,
      fullCosts:statProducts.map(product => itemInfo({...product,ticks:350}).cost),
      marker:window.__RWS116_STAT_PRICES_READY__
    };
  });
  assert.deepEqual(statData.bandTotals,[255000,755000,2275000,4775000,44250000,119250000,194250000]);
  assert.equal(statData.statCount,4);
  assert.deepEqual(statData.fullCosts,[365810000,365810000,365810000,365810000]);

  for (const [nav,tab] of [
    ['#nav-shop','#tab-shop'],['#nav-exp','#tab-exp'],
    ['#nav-rebirth','#tab-rebirth'],['#nav-skill','#tab-skill'],
    ['#nav-pet','#tab-pet'],['#nav-shop','#tab-shop']
  ]) {
    await page.locator(nav).click();
    await page.waitForFunction(selector => document.querySelector(selector)?.classList.contains('active'),tab,{timeout:5000});
  }

  await page.locator('#nav-pet').click();
  await page.locator('#rws1101PetSelect').selectOption('yeti');
  const petData = await page.evaluate(() => ({
    state:window.RWS1101Pet.getState(),
    pets:window.RWS1101Pet.pets,
    str:window.RWS1101Pet.shift(PET_OPTIONS.str,50),
    crit:window.RWS1101Pet.shift(PET_OPTIONS.critChance,5),
    skill:window.RWS1101Pet.shift(PET_OPTIONS.skillDamage,1000),
    summary:document.getElementById('rws1101PetSummary')?.textContent,
    rows:document.querySelectorAll('#rws1101PetRanges tbody tr').length
  }));
  assert.equal(petData.state.petId,'yeti');
  assert.equal(petData.pets.find(p=>p.id==='yeti')?.bonus,88);
  assert.equal(petData.pets.find(p=>p.id==='yeti')?.coin,4500000000);
  assert.equal(petData.str,94);
  assert.equal(petData.crit,9.4);
  assert.equal(petData.skill,1880);
  assert.match(petData.summary,/예티.*\+88%.*4,500,000,000/);
  assert.equal(petData.rows,8);

  const versionState = await page.evaluate(async () => {
    const badge=document.querySelector('.version');
    let changes=0;
    const observer=new MutationObserver(()=>changes++);
    observer.observe(badge,{childList:true,characterData:true,subtree:true});
    await new Promise(resolve=>setTimeout(resolve,1200));
    observer.disconnect();
    return {text:badge?.textContent.trim(),changes};
  });
  assert.equal(versionState.text,'v11.6');
  assert.ok(versionState.changes < 10, 'Version badge mutation loop detected: '+versionState.changes);
  assert.equal(await page.locator('#rwsNewVersion34').count(),0);
  assert.equal(await page.locator('#rwsStaleNotice').count(),0);
  await page.waitForFunction(()=>window.__RWS116_READY__===true,null,{timeout:30000});
  assert.deepEqual(pageErrors,[]);
  console.log(JSON.stringify({
    result:'PASS',tabs:['shop','exp','rebirth','skill','pet'],
    productCards:39,svgIcons:39,statBandTotals:statData.bandTotals,
    fullCostPerStat:statData.fullCosts[0],pet:petData.state.petId,
    yetiBonus:petData.pets.find(p=>p.id==='yeti').bonus,
    petTraitRows:petData.rows,versionBadge:versionState,integrityReady:true
  },null,2));
} catch (error) {
  console.error('RWS v11.6 browser smoke test failed.');
  console.error(error.stack || error);
  if (pageErrors.length) console.error('PAGE ERRORS:',pageErrors.join('\n---\n'));
  process.exitCode = 1;
} finally {
  await browser.close();
  await new Promise(resolve=>server.close(resolve));
}
