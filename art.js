/* Procedural pixel art shared by local and online modes. */
(() => {
  const C={sea:'#160f32',sea2:'#25164c',foam:'#9a56ab',sand:'#e67545',sandHi:'#ffad55',land:'#382654',land2:'#442d61',path:'#634074',teal:'#55f4d3',pink:'#ff62bb',cream:'#ffe2a5',ink:'#140f2c',orange:'#ff9b4b'};
  const block=(g,x,y,w,h,color)=>{g.fillStyle=color;g.fillRect(Math.round(x),Math.round(y),w,h)};
  const seed=(x,y)=>{let n=Math.sin(x*127.1+y*311.7)*43758.5453;return n-Math.floor(n)};
  function makeBackground(){const c=document.createElement('canvas');c.width=960;c.height=600;const g=c.getContext('2d');g.imageSmoothingEnabled=false;block(g,0,0,960,600,C.sea);
    for(let y=0;y<600;y+=16)for(let x=0;x<960;x+=16){let v=seed(x,y);if(v>.54)block(g,x+2,y+4,v>.85?12:7,4,C.sea2);if(v>.94)block(g,x+6,y+12,4,4,C.foam)}
    // Stepped shoreline and interior playfield.
    for(let y=36;y<564;y+=12){const edge=y<80||y>520?58:36;block(g,edge,y,960-edge*2,12,C.sand);block(g,edge+14,y,960-(edge+14)*2,12,C.sandHi);block(g,edge+30,y,960-(edge+30)*2,12,C.land)}
    block(g,80,74,800,452,C.land);for(let y=80;y<526;y+=20)for(let x=80;x<880;x+=20){const v=seed(x,y);block(g,x,y,20,20,v>.5?C.land:C.land2);if(v>.9)block(g,x+8,y+8,4,4,'#705587')}
    // Main path, ruins, vegetation, and sci-fi cables.
    for(let x=100;x<880;x+=20){block(g,x,286,20,28,x%60===0?'#74517e':C.path);if(x%80===0)block(g,x+6,294,8,4,C.orange)}
    for(let i=0;i<19;i++){const x=108+i*41%735,y=100+i*137%410;if(y>266&&y<328)continue;block(g,x-12,y+4,32,8,C.ink);block(g,x-8,y-10,24,18,'#291d46');block(g,x-4,y-18,16,14,'#755195');block(g,x,y-23,8,7,i%3===0?C.pink:C.teal);block(g,x-12,y-4,4,8,C.orange);block(g,x+16,y-4,4,8,C.orange)}
    for(let i=0;i<12;i++){const x=148+i*67%690,y=100+i*89%410;if(y>265&&y<325)continue;block(g,x-10,y+8,28,6,C.ink);block(g,x-4,y-16,14,24,'#193e4b');block(g,x-12,y-10,10,8,'#286765');block(g,x+8,y-18,12,9,C.teal)}
    for(let i=0;i<8;i++){const x=170+i*93,y=i%2?170:420;block(g,x-12,y-12,28,28,'#211835');block(g,x-8,y-8,20,20,'#624178');block(g,x-4,y-4,12,12,i%2?C.pink:C.teal)}
    return c}
  const background=makeBackground();
  function drawBackground(g){g.drawImage(background,0,0)}
  function bar(g,x,y,w,ratio,color){block(g,x-w/2-2,y-2,w+4,10,C.ink);block(g,x-w/2,y,w,6,'#704657');block(g,x-w/2,y,Math.max(0,w*Math.min(1,Math.max(0,ratio))),6,color)}
  function player(g,x,y,kind='player',down=false){x=Math.round(x/4)*4;y=Math.round(y/4)*4;const suit=kind==='player'?C.orange:kind==='human'?C.pink:C.teal;
    block(g,x-18,y+13,36,8,'#150e2aaa');if(down){block(g,x-15,y-2,30,11,suit);block(g,x-6,y-10,14,10,C.cream);block(g,x+3,y-7,6,3,C.ink);return}
    block(g,x-12,y+8,9,10,C.ink);block(g,x+4,y+8,9,10,C.ink);block(g,x-15,y-13,30,24,suit);block(g,x-19,y-8,5,15,C.cream);block(g,x+14,y-8,5,15,C.cream);block(g,x-13,y-23,26,15,C.cream);block(g,x-13,y-25,26,7,C.ink);block(g,x-9,y-16,18,6,C.ink);block(g,x-7,y-16,14,4,C.teal);block(g,x-8,y-5,16,5,kind==='player'?C.cream:C.pink);}
  function drone(g,x,y,hunter=false){x=Math.round(x/4)*4;y=Math.round(y/4)*4;block(g,x-18,y+10,36,6,'#150e2aaa');block(g,x-19,y-11,38,23,C.ink);block(g,x-15,y-7,30,15,hunter?C.orange:C.pink);block(g,x-7,y-3,14,7,C.ink);block(g,x-3,y-3,6,7,C.cream);block(g,x-26,y-16,10,7,C.teal);block(g,x+16,y-16,10,7,C.teal);block(g,x-23,y+9,6,7,C.ink);block(g,x+17,y+9,6,7,C.ink)}
  function boss(g,x,y){x=Math.round(x/4)*4;y=Math.round(y/4)*4;block(g,x-43,y+35,86,10,'#120d2ab0');block(g,x-46,y-31,92,75,C.ink);block(g,x-38,y-37,76,72,'#5d3177');block(g,x-31,y-30,62,57,'#8a3a81');block(g,x-26,y-11,52,26,C.ink);block(g,x-19,y-7,38,18,C.orange);block(g,x-10,y-3,20,10,C.cream);block(g,x-57,y-20,18,32,C.pink);block(g,x+39,y-20,18,32,C.pink);block(g,x-31,y+27,17,15,C.ink);block(g,x+14,y+27,17,15,C.ink);block(g,x-36,y-46,18,9,C.teal);block(g,x+18,y-46,18,9,C.teal)}
  function pickup(g,x,y,type){x=Math.round(x/4)*4;y=Math.round(y/4)*4;block(g,x-14,y+10,28,6,C.ink);block(g,x-12,y-12,24,24,C.ink);block(g,x-8,y-8,16,16,type==='med'?'#ff647f':C.orange);if(type==='med'){block(g,x-2,y-6,4,12,C.cream);block(g,x-6,y-2,12,4,C.cream)}else{block(g,x-6,y-2,12,4,C.cream);block(g,x+4,y+2,4,5,C.ink)}}
  function bullet(g,x,y,hostile=false){block(g,Math.round(x/4)*4-4,Math.round(y/4)*4-4,8,8,hostile?C.pink:C.cream)}
  function extraction(g,x,y,clock=0){const pulse=Math.floor(clock*3)%2;block(g,x-36,y-34,72,68,C.ink);block(g,x-30,y-28,60,56,pulse?C.teal:C.orange);block(g,x-22,y-20,44,40,C.ink);block(g,x-12,y-12,24,24,C.cream);block(g,x-4,y-4,8,8,C.ink)}
  function label(g,text,x=43,y=53){block(g,x-9,y-21,Math.min(400,text.length*9+25),31,C.ink);g.fillStyle=C.cream;g.font='bold 16px monospace';g.fillText(text,x,y)}
  window.Art={C,drawBackground,bar,player,drone,boss,pickup,bullet,extraction,label};
})();
