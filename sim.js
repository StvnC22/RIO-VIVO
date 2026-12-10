// Reglas compartidas por el modo local y la Edge Function. No contienen datos reales de emergencias.
export const W=960,H=600;
export const DEPOT={x:126,y:476},SHELTER={x:837,y:477};
export const DISTRICT=[
  {id:'a',name:'Barrio Manglar',x:275,y:164,kind:'rescue',people:2},
  {id:'b',name:'La Ribera',x:482,y:132,kind:'supply',need:'water'},
  {id:'c',name:'Puente Claro',x:739,y:185,kind:'rescue',people:1},
  {id:'d',name:'Las Palmas',x:687,y:369,kind:'supply',need:'medicine'},
  {id:'e',name:'Nueva Esperanza',x:412,y:385,kind:'supply',need:'food'},
  {id:'f',name:'Puerto Sol',x:562,y:520,kind:'rescue',people:1},
];
export const LABELS={water:'Agua potable',food:'Alimentos',medicine:'Botiquín'};
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
export function createState(now=Date.now(),reinforced=false){return{phase:'active',start:now,lastTick:now,remaining:180,water:0,message:'La brigada sale del centro logístico.',families:DISTRICT.map(f=>({...f,done:false,boardedBy:null})),slots:Array.from({length:4},(_,i)=>({id:`npc-${i}`,name:`Brigada ${i+1}`,npc:true,x:DEPOT.x+i*12,y:DEPOT.y-i*14,score:0,rescued:0,delivered:0,passengers:0,cargo:[],capacity:reinforced&&i===0?4:3,integrity:100,cool:0,last:now})),ended:false};}
function move(a,target,speed,dt){const d=dist(a,target)||1;if(d<3)return;a.x=clamp(a.x+(target.x-a.x)/d*Math.min(speed*dt,d),25,W-25);a.y=clamp(a.y+(target.y-a.y)/d*Math.min(speed*dt,d),25,H-25)}
function interact(s,a){if(a.cool>0)return;a.cool=.45;
 if(dist(a,SHELTER)<54&&a.passengers){const n=a.passengers;a.passengers=0;a.rescued+=n;a.score+=n*120;s.message=`${a.name} llevó ${n} persona${n>1?'s':''} al refugio. +${n*120} puntos`;return}
 if(dist(a,DEPOT)<56&&a.cargo.length<a.capacity){const waiting=s.families.filter(f=>f.kind==='supply'&&!f.done&&!s.slots.some(p=>p.cargo.includes(f.need)));for(const f of waiting){if(a.cargo.length>=a.capacity)break;a.cargo.push(f.need)}if(a.cargo.length)s.message=`${a.name} cargó suministros para las comunidades.`;return}
 const f=s.families.filter(f=>!f.done&&!f.boardedBy&&dist(a,f)<54).sort((x,y)=>dist(a,x)-dist(a,y))[0];if(!f)return;
 if(f.kind==='rescue'){if(a.passengers+f.people>2){s.message='La lancha solo admite dos personas. Ve primero al refugio.';return}a.passengers+=f.people;f.boardedBy=a.id;f.done=true;s.message=`${f.name}: ${f.people} persona${f.people>1?'s':''} a bordo. Llévala al refugio.`;return}
 const i=a.cargo.indexOf(f.need);if(i<0){s.message=`${f.name} necesita ${LABELS[f.need].toLowerCase()}. Recógelo en el centro logístico.`;return}a.cargo.splice(i,1);f.done=true;a.delivered++;a.score+=f.need==='medicine'?110:85;s.message=`${LABELS[f.need]} entregado en ${f.name}. +${f.need==='medicine'?110:85} puntos`}
function ai(s,a,dt){let target;if(a.passengers>=2||(a.passengers&&s.families.every(f=>f.kind!=='rescue'||f.done)))target=SHELTER;else{const tasks=s.families.filter(f=>!f.done&&!f.boardedBy&&(f.kind==='rescue'?a.passengers+f.people<=2:a.cargo.includes(f.need)));target=tasks.sort((x,y)=>dist(a,x)-dist(a,y))[0];if(!target){const needs=s.families.some(f=>f.kind==='supply'&&!f.done&&!a.cargo.includes(f.need));target=needs&&a.cargo.length<a.capacity?DEPOT:a.passengers?SHELTER:null}}
 if(target){move(a,target,113,dt);if(dist(a,target)<50)interact(s,a)}}
export function step(s,userId,input={},now=Date.now()){if(s.ended)return s;const dt=clamp((now-s.lastTick)/1000,0,.12);s.lastTick=now;s.remaining=Math.max(0,180-Math.floor((now-s.start)/1000));s.water=clamp((180-s.remaining)/180,0,1);const p=s.slots.find(a=>a.id===userId);if(p){p.last=now;const dx=clamp(Number(input.dx)||0,-1,1),dy=clamp(Number(input.dy)||0,-1,1);const n=Math.hypot(dx,dy)||1;p.x=clamp(p.x+dx/n*196*dt,25,W-25);p.y=clamp(p.y+dy/n*196*dt,25,H-25);p.cool=Math.max(0,p.cool-dt);if(input.interact)interact(s,p)}
 for(const a of s.slots){if(!a.npc&&a.id!==userId&&now-a.last>30000){a.id=`npc-${Math.floor(now/1000)}-${Math.floor(a.x)}`;a.name='Brigada NPC';a.npc=true;a.last=now}if(a.npc){a.cool=Math.max(0,a.cool-dt);ai(s,a,dt)}}
 // La corriente fuerte reduce la integridad de la lancha; nunca se recomienda cruzarla.
 for(const a of s.slots)if(a.x>345&&a.x<450&&a.y>230&&a.y<325){a.integrity=Math.max(50,a.integrity-dt*8)}
 const allDone=s.families.every(f=>f.done)&&s.slots.every(a=>a.passengers===0);if(allDone){s.phase='won';s.ended=true;s.message='Todas las personas fueron evacuadas y los suministros llegaron.'}else if(s.remaining===0){s.phase='partial';s.ended=true;s.message='Terminó la ventana de evacuación. La brigada seguirá coordinando apoyo.'}return s}
export function leaderboard(s){return [...s.slots].sort((a,b)=>b.score-a.score||b.rescued-a.rescued)}
