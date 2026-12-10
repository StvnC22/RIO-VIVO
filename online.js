import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.58.0';
const sb=createClient('https://nldhjvapvdqkropjdzdc.supabase.co','sb_publishable_UpoD3bHH52cRRwlFCDFVuw_pYJbCvYA');
const $=id=>document.getElementById(id),c=$('game'),ctx=c.getContext('2d'),keys=new Set(),aim={x:700,y:300},mouse={down:false};
let user=null,matchId=null,state=null,channel=null,pending=false,lastCall=0;
const notice=text=>$('notice').textContent=text;
const api=async(action,extra={})=>{const {data,error}=await sb.functions.invoke('game',{body:{action,matchId,name:$('name').value||'Superviviente',...extra}});if(error)throw error;if(data?.error)throw Error(data.error);return data};
async function authenticate(create){try{const email=$('email').value.trim(),password=$('password').value;if(!email||password.length<6)throw Error('Introduce un correo y una contraseña de al menos 6 caracteres.');const {data,error}=create?await sb.auth.signUp({email,password}):await sb.auth.signInWithPassword({email,password});if(error)throw error;user=data.user;if(data.session)notice(`Sesión iniciada: ${email}`);else notice('Revisa tu correo y confirma la cuenta antes de entrar.')}catch(e){notice(String(e.message||e))}}
$('login').onclick=()=>authenticate(false);$('signup').onclick=()=>authenticate(true);
sb.auth.getUser().then(({data})=>{user=data.user;if(user)notice(`Sesión activa: ${user.email}`)});
async function begin(action){try{if(!user)throw Error('Inicia sesión primero.');if(action==='join')matchId=$('matchid').value.trim();const data=await api(action);matchId=data.matchId;state=data.state;$('lobby').classList.add('hidden');$('playArea').classList.remove('hidden');$('room').textContent=matchId;if(channel)await sb.removeChannel(channel);channel=sb.channel(`game-${matchId}`).on('postgres_changes',{event:'UPDATE',schema:'public',table:'game_state',filter:`match_id=eq.${matchId}`},payload=>{if(payload.new?.state)state=payload.new.state}).subscribe(status=>{$('status').textContent=status==='SUBSCRIBED'?'Realtime conectado':`Realtime: ${status}`});notice('Partida conectada.')}catch(e){notice(String(e.message||e))}}
$('create').onclick=()=>begin('create');$('join').onclick=()=>begin('join');$('copy').onclick=async()=>{if(matchId)await navigator.clipboard.writeText(matchId)};
onkeydown=e=>{keys.add(e.key.toLowerCase());if([' ','arrowup','arrowdown','arrowleft','arrowright'].includes(e.key.toLowerCase()))e.preventDefault()};onkeyup=e=>keys.delete(e.key.toLowerCase());c.onmousemove=e=>{const r=c.getBoundingClientRect();aim.x=(e.clientX-r.left)*960/r.width;aim.y=(e.clientY-r.top)*600/r.height};c.onpointerdown=()=>mouse.down=true;window.onpointerup=()=>mouse.down=false;
setInterval(async()=>{if(!state||!matchId||pending||state.ended||Date.now()-lastCall<90)return;pending=true;lastCall=Date.now();try{const input={dx:Number(keys.has('d')||keys.has('arrowright'))-Number(keys.has('a')||keys.has('arrowleft')),dy:Number(keys.has('s')||keys.has('arrowdown'))-Number(keys.has('w')||keys.has('arrowup')),aimX:matchMedia('(pointer: coarse)').matches?state.boss.x:aim.x,aimY:matchMedia('(pointer: coarse)').matches?state.boss.y:aim.y,fire:mouse.down||keys.has(' '),revive:keys.has('e')};const data=await api('tick',{input});state=data.state}catch(e){if(!String(e).includes('409'))$('status').textContent=String(e.message||e)}finally{pending=false}},110);
function render(){
  requestAnimationFrame(render);
  const A=window.Art;A.drawBackground(ctx);
  if(!state){A.boss(ctx,752,293);A.player(ctx,153,297,'player');return}
  if(state.phase==='extract')A.extraction(ctx,890,300,performance.now()/1000);
  for(const item of state.pickups||[])A.pickup(ctx,item.x,item.y,item.type);
  const boss=state.boss;if(boss.hp>0){A.boss(ctx,boss.x,boss.y);A.bar(ctx,boss.x,boss.y-61,104,boss.hp/boss.max,A.C.pink)}
  for(const p of state.slots){A.player(ctx,p.x,p.y,p.id===user?.id?'player':p.npc?'npc':'human',p.down);A.bar(ctx,p.x,p.y-36,40,p.hp/100,p.id===user?.id?A.C.orange:A.C.teal);ctx.fillStyle=A.C.cream;ctx.font='bold 14px monospace';ctx.fillText(p.name,p.x-24,p.y-46)}
  for(const b of state.bullets||[])A.bullet(ctx,b.x,b.y,b.team==='boss');
  A.label(ctx,state.phase==='battle'?'DESTRUYE LA IA':state.phase==='extract'?'¡EXTRACCIÓN!':state.phase==='won'?'VICTORIA':'DERROTA');
  $('phase').textContent=state.phase==='battle'?'Derrota a la IA':state.phase==='extract'?'¡Llega a la extracción!':state.phase==='won'?'Victoria':'Derrota';
  $('board').replaceChildren(...[...state.slots].sort((a,b)=>b.score-a.score).map(p=>{const li=document.createElement('li');li.textContent=`${p.name}: ${p.score} pts · ${p.revives} rescates${p.down?' · herido':''}`;if(p.id===user?.id)li.className='self';return li}));
  if(state.ended)$('status').textContent=`Partida terminada: ${state.phase}. El primer puesto recibe un fusil para la siguiente partida.`
}
requestAnimationFrame(render);

for(const button of document.querySelectorAll('#touchControls button')){const key=button.dataset.key,fire=button.dataset.action==='fire';button.addEventListener('pointerdown',e=>{e.preventDefault();button.setPointerCapture(e.pointerId);if(key)keys.add(key);if(fire)mouse.down=true});for(const event of ['pointerup','pointercancel','lostpointercapture'])button.addEventListener(event,e=>{e.preventDefault();if(key)keys.delete(key);if(fire)mouse.down=false})}
