(function(root) {
  'use strict';
  const catalog = [
    {id:'house',name:'House',icon:'🏠',cost:300,reward:90,w:10,d:8,category:'Buildings'},
    {id:'shop',name:'Shop',icon:'🏪',cost:240,reward:80,w:10,d:8,category:'Buildings'},
    {id:'park',name:'Park',icon:'🌳',cost:160,reward:60,w:12,d:10,category:'Outdoors'},
    {id:'fountain',name:'Fountain',icon:'⛲',cost:120,reward:45,w:5,d:5,category:'Outdoors'},
    {id:'road',name:'Road',icon:'🛣',cost:30,reward:10,w:8,d:16,category:'Transport'},
    {id:'monument',name:'Monument',icon:'🗿',cost:180,reward:65,w:5,d:5,category:'Outdoors'},
    {id:'bus',name:'Bus stop',icon:'🚏',cost:70,reward:25,w:5,d:3,category:'Transport'},
    {id:'taxi',name:'Taxi',icon:'🚕',cost:140,reward:45,w:4,d:6,category:'Transport'},
    {id:'school',name:'School',icon:'🏫',cost:420,reward:140,w:16,d:12,category:'Buildings'},
    {id:'college',name:'College',icon:'🎓',cost:600,reward:200,w:20,d:14,category:'Buildings'},
    {id:'police',name:'Police station',icon:'🚓',cost:360,reward:120,w:14,d:10,category:'Services'},
    {id:'fire',name:'Fire station',icon:'🚒',cost:360,reward:120,w:14,d:10,category:'Services'},
    {id:'clinic',name:'Clinic',icon:'🏥',cost:320,reward:100,w:12,d:10,category:'Services'},
    {id:'tree',name:'Tree',icon:'🌲',cost:20,reward:8,w:3,d:3,category:'Outdoors'},
    {id:'bench',name:'Bench',icon:'🪑',cost:25,reward:10,w:3,d:2,category:'Outdoors'},
    {id:'lamp',name:'Street light',icon:'💡',cost:35,reward:12,w:2,d:2,category:'Outdoors'},
  ];
  const incidents = [
    {id:'noise',name:'Noise disturbance',service:'police',action:'Call police',reward:90,description:'A loud street party is disturbing residents.'},
    {id:'vandal',name:'Vandalism',service:'police',action:'Call police',reward:110,description:'Someone is damaging neighbourhood property.'},
    {id:'parking',name:'Illegal parking',service:'police',action:'Call police',reward:75,description:'A car is blocking the pedestrian crossing.'},
    {id:'fire',name:'Small fire',service:'fire',action:'Call fire brigade',reward:120,description:'Smoke has been reported near a rubbish bin.'},
    {id:'litter',name:'Litter cleanup',service:'self',action:'Clean up',reward:55,description:'Residents need help cleaning dumped rubbish.'},
    {id:'parcel',name:'Lost parcel',service:'self',action:'Return parcel',reward:65,description:'A neighbour dropped their delivery parcel.'},
    {id:'lights',name:'Broken street light',service:'self',action:'Repair light',reward:70,description:'A dark footpath needs a working street light.'},
  ];
  const upgrades = [
    {id:'solar',name:'Solar roof',icon:'☀️',cost:180},
    {id:'porch',name:'Porch & sunroom',icon:'🏡',cost:220},
    {id:'pool',name:'Backyard pool',icon:'🏊',cost:260},
    {id:'paint',name:'Fresh wall paint',icon:'🎨',cost:60},
    {id:'garden',name:'Flower garden',icon:'🌷',cost:80},
  ];
  const bounds = {minX:-230,maxX:230,minZ:-190,maxZ:190};
  const events = [
    {id:'shop-rush',location:'shops',name:'Market morning',place:'Corner Shop',icon:'🏪',action:'Pack order',object:'Grocery order',duration:120,reward:100,points:[{x:31,z:60},{x:34,z:62},{x:31,z:64}]},
    {id:'mall-fair',location:'mall',name:'Mall gift fair',place:'Mega Mall',icon:'🎁',action:'Deliver gift',object:'Gift parcel',duration:120,reward:140,points:[{x:65,z:50},{x:70,z:50},{x:75,z:50}]},
    {id:'park-picnic',location:'park',name:'Picnic cleanup',place:'Fountain Park',icon:'🌳',action:'Collect litter',object:'Picnic litter',duration:90,reward:110,points:[{x:-33,z:52},{x:-23,z:53},{x:-31,z:59}]},
    {id:'forest-trail',location:'forest',name:'Forest trail care',place:'Forest',icon:'🌲',action:'Repair trail marker',object:'Trail marker',duration:150,reward:160,points:[{x:-68,z:-50},{x:-63,z:-50},{x:-65,z:-44}]},
  ];
  function newEvent(sequence=0,completed=0) { return {sequence,completed,phase:'offered',remaining:120,collected:[]}; }
  function eventRule(event) { return events[event.sequence%events.length]; }
  function advanceEvent(event,seconds) {
    let next={...event,collected:[...event.collected]},left=Math.max(0,seconds);
    while(left>0) {
      if(left<next.remaining){next.remaining-=left;break;}
      left-=next.remaining;
      next=next.phase==='active'?{...next,phase:'expired',remaining:30}:newEvent(next.sequence+1,next.completed);
    }
    return next;
  }
  function joinEvent(event) { return event.phase==='offered'?{...event,phase:'active',remaining:eventRule(event).duration}:event; }
  function collectEvent(event,index,distance) {
    const rule=eventRule(event);
    if(event.phase!=='active'||event.remaining<=0||!Number.isInteger(index)||index<0||index>=rule.points.length||!Number.isFinite(distance)||distance>3||distance<0||event.collected.includes(index))return {event,reward:0};
    const collected=[...event.collected,index],done=collected.length===rule.points.length;
    return {event:{...event,collected,phase:done?'completed':'active',remaining:done?30:event.remaining,completed:event.completed+(done?1:0)},reward:done?rule.reward:0};
  }
  function trafficPhase(time) { const t=((time%28)+28)%28;return t<12?'green':t<15?'amber':'red'; }
  function busBlocked(bus,obstacles) {
    return obstacles.some(o=>Math.abs(o.x-bus.x)<3 && (o.z-bus.z)*bus.direction>=0 && (o.z-bus.z)*bus.direction<10);
  }
  function stepBus(bus,dt,phase,blocked=false) {
    const next={...bus};
    if(next.wait>0){next.wait=Math.max(0,next.wait-dt);return next;}
    if(blocked)return next;
    const end=next.direction>0?105:-105;
    let target=end,reason='end';
    const stopLine=next.direction>0?8:32;
    if(phase!=='green'&&(stopLine-next.z)*next.direction>=0){target=stopLine;reason='signal';}
    if(!next.served&&(next.stop-next.z)*next.direction>=0&&(next.stop-next.z)*next.direction<(target-next.z)*next.direction){target=next.stop;reason='stop';}
    const distance=(target-next.z)*next.direction;
    if(distance<=7*dt){next.z=target;if(reason==='stop'){next.wait=6;next.served=true;}else if(reason==='end'){next.direction*=-1;next.served=false;next.wait=2;}}
    else next.z+=next.direction*7*dt;
    return next;
  }
  function footprint(item,x,z,rotation=0) { const turn=rotation%2!==0,w=turn?item.d:item.w,d=turn?item.w:item.d; return {x1:x-w/2,x2:x+w/2,z1:z-d/2,z2:z+d/2}; }
  function canPlace(item,x,z,rotation,occupied) {
    if (!item || !Number.isFinite(x) || !Number.isFinite(z)) return false;
    const r=footprint(item,x,z,rotation);
    if(r.x1<bounds.minX || r.x2>bounds.maxX || r.z1<bounds.minZ || r.z2>bounds.maxZ) return false;
    return !occupied.some(b=>b.on!==false && r.x1<b.x2+1 && r.x2>b.x1-1 && r.z1<b.z2+1 && r.z2>b.z1-1);
  }
  function build(wallet,item) { if(!item || wallet<item.cost) return null; return {wallet:wallet-item.cost+item.reward,cost:item.cost,reward:item.reward}; }
  function resolve(incident,action) { return incident && !incident.resolved && action===incident.service ? incident.reward : 0; }
  function trade(wallet,inventory,item,buy,ownedShop=false) {
    const count=inventory[item[0]]||0, price=buy?item[2]:Math.round(item[2]*(ownedShop?1.35:0.6));
    if((buy && wallet<price)||(!buy && count<1)) return null;
    return {wallet:wallet+(buy?-price:price),count:count+(buy?1:-1),price};
  }
  root.TownRules={catalog,incidents,upgrades,bounds,footprint,canPlace,build,resolve,trade,events,newEvent,eventRule,advanceEvent,joinEvent,collectEvent,trafficPhase,stepBus,busBlocked};
})(typeof globalThis!=='undefined'?globalThis:this);