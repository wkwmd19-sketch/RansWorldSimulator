function simulate(c,trials=1000,notify=()=>{}){
 const w=[1,5,25,125,625,3125,15625,62500,250000,750000,2250000,6750000], target=w[c.goal], r=c.rates;
 const start=c.inv.map(a=>a.reduce((s,n,i)=>s+n*w[i],0));
 const lf=[0];for(let i=1;i<=3000;i++)lf[i]=lf[i-1]+Math.log(i);
 let seed=123456789;function rnd(){seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return ((seed>>>0)+.5)/4294967296}
 function bin(n,p){if(n===0||p<=0)return 0;if(p>=1)return n;if(p>.5)return n-bin(n,1-p);if(n*p<12){let at=0,k=0,lp=Math.log1p(-p);while((at+=1+Math.floor(Math.log(rnd())/lp))<=n)k++;return k;}let m=Math.floor((n+1)*p),q=1-p,pm=Math.exp(lf[n]-lf[m]-lf[n-m]+m*Math.log(p)+(n-m)*Math.log(q)),u=rnd()-pm;if(u<=0)return m;let lo=m,hi=m,a=pm,b=pm;while(lo>0||hi<n){if(lo>0){a*=lo*q/((n-lo+1)*p);lo--;u-=a;if(u<=0)return lo;}if(hi<n){b*=(n-hi)*p/((hi+1)*q);hi++;u-=b;if(u<=0)return hi;}}return m;}
 // Multinomial counts for each grade/type. Shuffle only a block which crosses a new target,
 // so exact summon count and paid cost at the crossing can be recorded without per-draw work elsewhere.
 function draw(n,lv){const p=r[lv],counts=[],delta=[0,0,0];let remaining=n,left=100;for(let g=p.length-1;g>=0;g--){let chance=p[g];let k=g===0?remaining:bin(remaining,Math.min(1,chance/left));remaining-=k;left-=chance;if(k){let a=bin(k,1/3),b=bin(k-a,.5),ns=[a,b,k-a-b];for(let t=0;t<3;t++)if(ns[t]){counts.push([t,g,ns[t]]);delta[t]+=ns[t]*w[g];}}if(!remaining)break;}return {counts,delta};}
 const freePerDay=c.free*3600/(600-30*c.boost),initialDraw=Math.floor(c.balance/20),cashRemainder=c.balance%20;
 const horizon=3650,points=[0,1,2,3,5,7,10,15,20,30,45,60,75,90,105,120,135,150,165,180,200,240,300,365,450,540,730,900,1200,1500,2000,2500,3000,3650];
 const graph=points.map(day=>({day,p:[0,0,0],first:0,all:0})), result=Array.from({length:5},()=>[]);let censored=0;
 for(let trial=0;trial<trials;trial++){
  let v=start.slice(),lv=c.level,count=c.count,used=0,draws=0,day=0,pi=0,marks=[null,null,null,null,null];
  function mark(){for(let t=0;t<3;t++)if(!marks[t]&&v[t]>=target)marks[t]=[day,used,draws];if(!marks[3]&&marks.slice(0,3).some(Boolean))marks[3]=[day,used,draws];if(!marks[4]&&marks.slice(0,3).every(Boolean))marks[4]=[day,used,draws];}
  function record(){let g=graph[pi++];for(let t=0;t<3;t++)g.p[t]+=Math.min(100,v[t]/target*100);g.first+=marks[3]?1:0;g.all+=marks[4]?1:0;}
  function levelUp(){lv++;count=0;v[1]+=w[lv-1];mark();}
  function block(n,paid){while(n>0&&!marks[4]){const next=c.thresholds[lv+1],limit=lv<12?next-count:Infinity;if(limit===0){levelUp();continue;}const k=Math.min(n,limit,3000),d=draw(k,lv);const crossing=d.delta.some((x,t)=>!marks[t]&&v[t]+x>=target);
    if(crossing){const order=[];for(const [t,g,n] of d.counts)for(let j=0;j<n;j++)order.push(t*12+g);for(let j=order.length-1;j>0;j--){const i=Math.floor(rnd()*(j+1));[order[i],order[j]]=[order[j],order[i]];}for(const x of order){v[Math.floor(x/12)]+=w[x%12];draws++;used+=paid?20:0;count++;mark();if(marks[4])break;}if(marks[4])return;}
    else {for(let t=0;t<3;t++)v[t]+=d.delta[t];draws+=k;used+=paid?k*20:0;count+=k;mark();}
    n-=k;if(k===limit)levelUp();
  }}
  mark();let rem=initialDraw;while(rem>0&&!marks[4]){const k=Math.min(rem,3000);block(k,true);rem-=k;}record();
  if(!marks[4]&&(c.income>0||freePerDay>0)){for(day=1;day<=horizon&&!marks[4];day++){
    const paidN=Math.floor((day*c.income+cashRemainder)/20)-Math.floor(((day-1)*c.income+cashRemainder)/20),freeN=Math.floor(day*freePerDay+1e-9)-Math.floor((day-1)*freePerDay+1e-9);
    // Daily convention: spend that day's ruby before the day's free summons.
    if(paidN)block(paidN,true);if(freeN&&!marks[4])block(freeN,false);while(pi<points.length&&points[pi]===day)record();
  }}
  while(pi<points.length)record();if(!marks[4])censored++;for(let i=0;i<5;i++)result[i].push(marks[i]);if((trial+1)%Math.max(1,Math.floor(trials/8))===0)notify(trial+1);
 }
 const stats=result.map(arr=>{const valid=arr.filter(Boolean),n=valid.length,avg=i=>n?valid.reduce((s,x)=>s+x[i],0)/n:null,extra=x=>Math.max(0,x[1]-c.balance),srt=valid.slice().sort((a,b)=>a[0]-b[0]),es=valid.map(extra).sort((a,b)=>a-b);return {n,days:avg(0),cost:avg(1),extra:n?valid.reduce((s,x)=>s+extra(x),0)/n:null,draws:avg(2),q:[.1,.5,.9,.95,.99].map(p=>{const index=Math.ceil(p*trials)-1;return index<n?[srt[index][0],es[index]]:null;})}});
 return {trials,stats,censored,graph:graph.map(g=>({day:g.day,p:g.p.map(x=>x/trials),first:g.first/trials*100,all:g.all/trials*100}))};
}
