'use strict';
const assert=require('node:assert/strict'),E=require('../dist/engine');

// Independent layered DP: no uses of engine traversal, status transition, pruning or solver.
// State = (island, set of deliveries, money spent), best arrival at exactly k legs.
function oracle(m) {
  const jobs=Object.fromEntries(m.tasks.map(t=>[t.at,t]));
  const finished=m.tasks.reduce((s,t)=>s+2**t.at,0);
  let layer=[[m.start,0,0,0]],best=Infinity,lowest=Infinity;
  for(let depth=1;depth<=14;depth++) {
    const next=new Map();
    for(const [loc,mask,cost,elapsed] of layer)for(const e of m.edges) {
      if(e.a!==loc&&e.b!==loc)continue;
      const dest=e.a===loc?e.b:e.a,paid=cost+e.cost,job=jobs[dest];
      if(paid>m.budget)continue;
      let bits=mask,now=elapsed+e.min;
      if(job&&!(mask&2**dest)&&job.deps.every(n=>mask&2**n)) {
        now=Math.max(now,job.open);
        if(job.close&&now>job.close)continue;
        bits+=2**dest;
      }
      if(now>m.limit||now>best)continue;
      if(bits===finished) {
        if(now<best){best=now;lowest=paid}else if(now===best)lowest=Math.min(lowest,paid);
      }else{
        const index=(paid*128+bits)*8+dest;
        if(!next.has(index)||next.get(index)[3]>now)next.set(index,[dest,bits,paid,now]);
      }
    }
    if(!next.size)break;
    layer=next.values();
  }
  return [best,lowest];
}

let count=0;
function verify(args) {
  const m=E.make(args);
  assert.ok(m.best.route.length<=15);
  const s=E.trace(m,m.best.route);
  assert.ok(s.ok&&s.stars===3&&s.time===m.best.time&&s.cost===m.best.cost);
  assert.equal(s.states.filter(x=>x.job).length,m.tasks.length);
  assert.deepEqual([m.best.time,m.best.cost],oracle(m),JSON.stringify(args));
  const prefix=m.best.route.slice(0,-1);
  assert.equal(E.solve(m,prefix).time,m.best.time);
  assert.equal(E.trace(m,prefix).ok,false);
  count++;
}
for(let branch=0;branch<8;branch++)for(let day=1;day<=12;day++) for(let course=0;course<3;course++) {
  verify({day,seed:811*branch,course,choices:[branch&1,branch>>1&1,branch>>2&1].slice(0,Math.floor((day-1)/3))});
}
for(let i=0;i<365;i++) {
  const daily=new Date(Date.UTC(2027,0,i+1)).toISOString().slice(0,10);
  verify({daily});
  assert.deepEqual(E.make({daily}),E.make({daily,seed:77,choices:[1],day:321,course:0,focus:3}));
}
for(let day=13;day<=512;day++)verify({day,seed:72*day,course:day%3,choices:[0,1,0],focus:day%8});
const one=E.make();
assert.equal(E.trace(one,[0,1,2]).stars,2);
assert.equal(E.trace(one,[0,6,2]).ok,false);
assert.equal(E.trace(one,[0,1,6,2]).stars,3);
assert.throws(()=>E.trace(one,[0,2]),RangeError);
assert.throws(()=>E.trace(one,[6]),RangeError);
assert.throws(()=>E.trace(one,[0,...Array(15).fill(1)]),RangeError);
const deadline=E.make({day:5}),zero=deadline.tasks.find(t=>t.at===0);
zero.close=E.edge(deadline,6,0).min;
assert.equal(E.trace(deadline,[6,0]).lateFlag,false);
zero.close--;assert.equal(E.trace(deadline,[6,0]).late,0);
const wait=E.make({day:4}),first=wait.tasks.find(t=>t.at===3);
first.open=31;assert.equal(E.trace(wait,[2,3]).time,31);
assert.equal(E.trace(wait,[2,3,2,3]).waits,31-E.edge(wait,2,3).min);
assert.equal(E.trace({...one,limit:26},[0,1,6,2]).ok,true);
assert.equal(E.trace({...one,limit:25},[0,1,6,2]).ok,false);
const three=E.make({day:3});
assert.equal(E.trace({...three,budget:three.best.cost-1},three.best.route).ok,false);
console.log(count+' Spieltage mit unabhängigem Optimum, alle 365 Tagesrouten 2027 reproduzierbar. Grenzfälle OK.');
