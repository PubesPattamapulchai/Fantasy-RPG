(() => {
  'use strict';

  const screen=document.querySelector('.screen-wrap');
  const legacy=document.getElementById('gameCanvas');
  if(!screen||!legacy)return;

  const canvas=document.createElement('canvas');
  canvas.id='modern2dCanvas';
  canvas.setAttribute('aria-label','Emberfall cinematic 2D world');
  legacy.insertAdjacentElement('afterend',canvas);
  let ctx=canvas.getContext('2d',{alpha:false,desynchronized:true})||canvas.getContext('2d');
  if(!ctx){legacy.style.opacity='1';return;}

  const TAU=Math.PI*2;
  const MAX_PARTICLES=180;
  const WEAPON_TRAIL_TYPES=new Set(['attack','skill1','skill2','weaponTechnique','execute','burst']);
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  const lerp=(a,b,t)=>a+(b-a)*t;
  const damp=(a,b,s,dt)=>lerp(a,b,1-Math.exp(-s*dt));
  const state={w:640,h:480,dpr:1,heroX:0,heroY:0,camX:0,camY:0,shake:0,lastLocation:'',lastSnapshot:null,heroAction:null,enemyAction:null,particles:[],castFx:[],error:false,hitStopUntil:0};
  // Spell-effects pass (§51): one damage-type -> color map, single-sourced here instead of the
  // old approach of sniffing keywords out of floating-text strings (which mostly missed, since
  // `spawnFx('number', '-42', ...)` never actually contained a word like "fire" to match against
  // - see PHASE3_ART_DIRECTION.md). game.js passes the real `damageType` explicitly now.
  const ELEMENT_COLORS={physical:'#f0bd81',fire:'#ff6c3f',poison:'#75d36c',frost:'#78dcff',arcane:'#ab7cff',radiant:'#ffe083'};
  // Hit-stop: a brief freeze of *pose* motion (weapon swing/lunge) on high-impact hits, driven
  // by gameNow() below instead of drawHumanoid/drawEnemy calling performance.now() directly.
  // Only the strike-pose timeline pauses - ambient world motion (drawAtmosphere's `time`) and
  // particle physics (drawParticles' dt) keep running, so a freeze reads as "the hit landed
  // hard" rather than the whole screen stalling.
  let gameTimeOffset=0,gameRealLast=performance.now();
  function gameNow(nowMs){if(nowMs<state.hitStopUntil)gameTimeOffset+=nowMs-gameRealLast;gameRealLast=nowMs;return nowMs-gameTimeOffset;}

  const palettes={
    grass:{sky:'#182233',far:'#26354a',ground:'#41523c',path:'#7e694d',water:'#263f50',accent:'#e8bd72',fog:'#b9c8bd'},
    forest:{sky:'#101b23',far:'#172b2a',ground:'#283e31',path:'#675a43',water:'#1b3940',accent:'#8bd197',fog:'#95b5a6'},
    city:{sky:'#202635',far:'#343b48',ground:'#54585d',path:'#786d5d',water:'#314653',accent:'#e7bb74',fog:'#c7ccd5'},
    dungeon:{sky:'#0b0d14',far:'#171925',ground:'#2b2d35',path:'#4c4850',water:'#172938',accent:'#a884ff',fog:'#82769b'},
    highland:{sky:'#25303a',far:'#3b493f',ground:'#56604d',path:'#806f51',water:'#38505a',accent:'#efcb83',fog:'#c8d1c6'},
    marsh:{sky:'#10201f',far:'#1c3430',ground:'#344b40',path:'#5c5d49',water:'#244845',accent:'#73e0c2',fog:'#7faaa0'},
    mine:{sky:'#100e0e',far:'#211b19',ground:'#352f2a',path:'#53463b',water:'#1d3036',accent:'#f0a05f',fog:'#8e7869'},
    desert:{sky:'#5e4938',far:'#846345',ground:'#9b774b',path:'#b59469',water:'#46636b',accent:'#ffd38a',fog:'#d7b990'},
    glass:{sky:'#241f37',far:'#3c3450',ground:'#514765',path:'#756784',water:'#34455f',accent:'#c9a9ff',fog:'#a596bd'},
    snow:{sky:'#617988',far:'#869ba5',ground:'#b7c6c9',path:'#929da0',water:'#52798a',accent:'#9deaff',fog:'#e7f4f6'},
    iceCave:{sky:'#0c1d2a',far:'#18374a',ground:'#35566a',path:'#507485',water:'#17465e',accent:'#74e5ff',fog:'#6eb3cb'},
    starCity:{sky:'#1b1c34',far:'#343652',ground:'#474762',path:'#66647d',water:'#334a68',accent:'#abcaff',fog:'#9fa8d8'},
    sky:{sky:'#506a82',far:'#7694ad',ground:'#707c8d',path:'#8e99a7',water:'#5b87a2',accent:'#bee4ff',fog:'#e5f3ff'},
    citadel:{sky:'#1c1018',far:'#3a1f25',ground:'#493034',path:'#68464a',water:'#361e2d',accent:'#ff775f',fog:'#94524d'},
    core:{sky:'#160913',far:'#331421',ground:'#3d202b',path:'#603238',water:'#2c1730',accent:'#ff884e',fog:'#9e5148'}
  };
  const palette=s=>palettes[s?.locationData?.biome]||palettes.grass;

  function resize(){
    const r=screen.getBoundingClientRect();
    state.w=Math.max(320,Math.round(r.width));state.h=Math.max(240,Math.round(r.height));
    state.dpr=Math.min(window.devicePixelRatio||1,1.75);
    canvas.width=Math.round(state.w*state.dpr);canvas.height=Math.round(state.h*state.dpr);
    canvas.style.width=state.w+'px';canvas.style.height=state.h+'px';
    ctx.setTransform(state.dpr,0,0,state.dpr,0,0);ctx.imageSmoothingEnabled=true;
  }
  new ResizeObserver(resize).observe(screen);resize();

  function hash(x,y,z=0){const n=Math.sin(x*12.9898+y*78.233+z*37.719)*43758.5453;return n-Math.floor(n);}
  function rgba(hex,a){if(!hex||hex[0]!=='#')return `rgba(255,210,150,${a})`;const c=hex.slice(1),r=parseInt(c.slice(0,2),16),g=parseInt(c.slice(2,4),16),b=parseInt(c.slice(4,6),16);return `rgba(${r},${g},${b},${a})`;}
  function roundRect(c,x,y,w,h,r){r=Math.min(r,w/2,h/2);c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath();}

  function metrics(s){
    const map=s?.locationData?.map||[];const rows=Math.max(1,map.length),cols=Math.max(1,map[0]?.length||16);
    const tile=clamp(Math.max(48,Math.min(state.w/Math.min(cols,12),state.h/Math.min(rows,8.4))),52,90);
    return{map,rows,cols,tile,worldW:cols*tile,worldH:rows*tile};
  }

  function sync(s,dt,m){
    if(state.lastLocation!==s.location){state.lastLocation=s.location;state.heroX=s.player?.x||0;state.heroY=s.player?.y||0;state.camX=0;state.camY=0;}
    state.heroX=damp(state.heroX,s.player?.x||0,15,dt);state.heroY=damp(state.heroY,s.player?.y||0,15,dt);
    const facing=s.player?.facing||'down',lookX=facing==='left'?-m.tile*.34:facing==='right'?m.tile*.34:0,lookY=facing==='up'?-m.tile*.24:facing==='down'?m.tile*.24:0;
    const tx=(state.heroX+.5)*m.tile-state.w*.5+lookX,ty=(state.heroY+.55)*m.tile-state.h*.5+lookY;
    state.camX=damp(state.camX,clamp(tx,0,Math.max(0,m.worldW-state.w)),10,dt);
    state.camY=damp(state.camY,clamp(ty,0,Math.max(0,m.worldH-state.h)),10,dt);
    state.shake=Math.max(0,state.shake-dt*20);
  }

  function drawSky(s,p,time){
    const g=ctx.createLinearGradient(0,0,0,state.h);g.addColorStop(0,p.sky);g.addColorStop(.55,p.far);g.addColorStop(1,'#090b10');ctx.fillStyle=g;ctx.fillRect(0,0,state.w,state.h);
    ctx.save();
    for(let layer=0;layer<3;layer++){
      const y0=state.h*(.25+layer*.085),off=(state.camX*(.035+layer*.025))%180;ctx.fillStyle=`rgba(5,8,12,${.18+layer*.12})`;ctx.beginPath();ctx.moveTo(-100,state.h);
      for(let x=-160;x<state.w+220;x+=110){const n=hash(Math.floor((x+off)/90),layer,s.location?.length||1);ctx.lineTo(x-off,y0-n*(70+layer*32));}
      ctx.lineTo(state.w+120,state.h);ctx.closePath();ctx.fill();
    }
    if(['starCity','sky','glass'].includes(s.locationData?.biome))for(let i=0;i<38;i++){const x=(hash(i,8)*state.w+time*(3+i%4))%state.w,y=hash(i,11)*state.h*.46;ctx.fillStyle=`rgba(206,222,255,${.12+hash(i,5)*.38})`;ctx.beginPath();ctx.arc(x,y,.5+hash(i,2)*1.4,0,TAU);ctx.fill();}
    ctx.restore();
  }

  function solidWallBiome(s){return ['dungeon','mine','iceCave','citadel','core','glass'].includes(s?.locationData?.biome);}
  function tileColor(s,ch,p){
    const biome=s?.locationData?.biome;
    if(ch==='W')return solidWallBiome(s)?p.far:biome==='sky'?'#b8d5e8':p.water;
    if(ch==='L')return'#7c251f';if(ch==='I')return'#78b9cb';if(ch==='N')return'#c4d7dc';if(ch==='H')return'#66503a';
    if(['P','C','D','S'].includes(ch))return p.path;return p.ground;
  }
  function drawTerrain(s,p,m){
    const map=m.map,biome=s?.locationData?.biome;
    ctx.save();ctx.translate(-state.camX,-state.camY);
    if(!map.length){ctx.fillStyle=p.ground;ctx.fillRect(0,0,m.worldW,m.worldH);}
    for(let y=0;y<map.length;y++)for(let x=0;x<(map[y]?.length||0);x++){
      const ch=map[y][x],px=x*m.tile,py=y*m.tile,base=tileColor(s,ch,p),n=hash(x,y,s.location?.length||0);
      ctx.fillStyle=base;ctx.fillRect(px,py,m.tile+1,m.tile+1);
      ctx.fillStyle=n>.5?'rgba(255,255,255,.025)':'rgba(0,0,0,.035)';ctx.fillRect(px,py,m.tile+1,m.tile+1);
      const openWater=ch==='W'&&!solidWallBiome(s)&&biome!=='sky';
      if(openWater){
        ctx.strokeStyle='rgba(171,225,239,.19)';ctx.lineWidth=1.5;for(let k=0;k<2;k++){ctx.beginPath();ctx.moveTo(px+8,py+m.tile*(.35+k*.28));ctx.quadraticCurveTo(px+m.tile*.48,py+m.tile*(.28+k*.28)+Math.sin((x+y+k)*2)*3,px+m.tile-8,py+m.tile*(.35+k*.28));ctx.stroke();}
      }else if(ch==='W'&&biome==='sky'){
        ctx.fillStyle='rgba(245,252,255,.34)';ctx.beginPath();ctx.ellipse(px+m.tile*.50,py+m.tile*.52,m.tile*.36,m.tile*.17,0,0,TAU);ctx.fill();
      }else if(ch==='H'){
        ctx.strokeStyle='rgba(229,195,137,.23)';ctx.lineWidth=2;for(let k=1;k<5;k++){ctx.beginPath();ctx.moveTo(px+5,py+m.tile*k/5);ctx.lineTo(px+m.tile-5,py+m.tile*k/5);ctx.stroke();}
      }else if(ch==='L'){
        ctx.save();ctx.globalCompositeOperation='screen';ctx.fillStyle='rgba(255,102,49,.18)';ctx.fillRect(px+3,py+3,m.tile-6,m.tile-6);ctx.strokeStyle='rgba(255,188,77,.32)';ctx.beginPath();ctx.moveTo(px+5,py+m.tile*.35);ctx.bezierCurveTo(px+m.tile*.30,py+m.tile*.1,px+m.tile*.55,py+m.tile*.75,px+m.tile-5,py+m.tile*.44);ctx.stroke();ctx.restore();
      }else if(['P','C','D','S'].includes(ch)){
        ctx.strokeStyle='rgba(245,218,166,.075)';ctx.beginPath();ctx.moveTo(px+8,py+m.tile*.7);ctx.quadraticCurveTo(px+m.tile*.46,py+m.tile*.52,px+m.tile-8,py+m.tile*.64);ctx.stroke();
      }else if(ch!=='W'){
        for(let k=0;k<3;k++){const rx=px+hash(x*7+k,y)*m.tile,ry=py+hash(x,y*9+k)*m.tile;ctx.fillStyle='rgba(235,226,190,.045)';ctx.beginPath();ctx.arc(rx,ry,1+hash(k,x+y)*1.5,0,TAU);ctx.fill();}
      }
    }
    ctx.restore();
  }

  function shadow(x,y,rx,ry,a=.32){ctx.save();ctx.translate(x,y);ctx.scale(1,ry/rx);const g=ctx.createRadialGradient(0,0,0,0,0,rx);g.addColorStop(0,`rgba(0,0,0,${a})`);g.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,0,rx,0,TAU);ctx.fill();ctx.restore();}
  // Lighting pass (§47/§49): existing glow (shadowBlur on the object itself, e.g. the brazier
  // flame shape below) only brightens the object - nothing around it reads as lit. A light pool
  // is the missing piece: a soft screen-blended wash on the ground/nearby area so a torch,
  // lamp, or spell actually illuminates its surroundings instead of just glowing in place.
  function drawLightPool(x,y,radius,color,intensity=1){
    ctx.save();ctx.globalCompositeOperation='screen';
    const g=ctx.createRadialGradient(x,y,0,x,y,radius);
    g.addColorStop(0,rgba(color,.26*intensity));g.addColorStop(.55,rgba(color,.11*intensity));g.addColorStop(1,'rgba(0,0,0,0)');
    ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,radius,0,TAU);ctx.fill();ctx.restore();
  }
  function drawTree(x,y,z,p,time){shadow(x,y+z*.18,z*.42,z*.1,.27);ctx.fillStyle='#3b2b23';roundRect(ctx,x-z*.07,y-z*.35,z*.14,z*.54,z*.04);ctx.fill();const sway=Math.sin(time*1.2+x*.01)*z*.018;for(let i=0;i<3;i++){ctx.fillStyle=i===0?'#182c24':i===1?'#254334':'#315640';ctx.beginPath();ctx.arc(x+sway*(i+1)+(i-1)*z*.08,y-z*(.48+i*.11),z*(.28-i*.02),0,TAU);ctx.fill();}}
  function drawRock(x,y,z,p,seed){shadow(x,y+z*.15,z*.32,z*.09,.22);const g=ctx.createLinearGradient(x-z*.25,y-z*.34,x+z*.28,y+z*.18);g.addColorStop(0,'rgba(210,205,195,.38)');g.addColorStop(1,'rgba(34,34,39,.65)');ctx.fillStyle=g;ctx.beginPath();for(let i=0;i<7;i++){const a=i/7*TAU,r=z*(.22+hash(i,seed)*.12),px=x+Math.cos(a)*r,py=y+Math.sin(a)*r*.68-z*.1;i?ctx.lineTo(px,py):ctx.moveTo(px,py);}ctx.closePath();ctx.fill();}
  function drawBuilding(x,y,z,p){shadow(x,y+z*.3,z*.48,z*.13,.3);const w=z*.72,h=z*.58;const g=ctx.createLinearGradient(x-w*.5,y-h,x+w*.5,y);g.addColorStop(0,'#555056');g.addColorStop(1,'#2b2b31');ctx.fillStyle=g;roundRect(ctx,x-w*.5,y-h*.62,w,h*.62,5);ctx.fill();ctx.fillStyle='#282029';ctx.beginPath();ctx.moveTo(x-w*.62,y-h*.58);ctx.lineTo(x,y-h);ctx.lineTo(x+w*.62,y-h*.58);ctx.closePath();ctx.fill();ctx.fillStyle=rgba(p.accent,.42);ctx.fillRect(x-w*.18,y-h*.37,w*.12,h*.16);}
  function drawProp(type,x,y,z,p,time){const t=String(type||'').toLowerCase();if(t.includes('tree'))return drawTree(x,y,z,p,time);if(t.includes('rock')||t.includes('ore'))return drawRock(x,y,z,p,t.length);shadow(x,y+z*.18,z*.28,z*.08,.24);
    const reduced=document.body.classList.contains('pref-reduced-motion'),flicker=reduced?1:.85+Math.sin(time*9+x*.03)*.15;
    if(t.includes('brazier')||t.includes('flame')||t.includes('campfire')||t.includes('forge')){drawLightPool(x,y-z*.30,z*1.15,'#ffb35d',flicker);ctx.fillStyle='#4a3930';ctx.fillRect(x-z*.08,y-z*.22,z*.16,z*.30);ctx.save();ctx.shadowBlur=24;ctx.shadowColor=p.accent;ctx.fillStyle='#ffb35d';ctx.beginPath();ctx.moveTo(x,y-z*.55-Math.sin(time*7)*z*.04);ctx.quadraticCurveTo(x-z*.18,y-z*.26,x,y-z*.16);ctx.quadraticCurveTo(x+z*.18,y-z*.26,x,y-z*.55-Math.sin(time*7)*z*.04);ctx.fill();ctx.restore();}
    else if(t.includes('crystal')||t.includes('obelisk')){drawLightPool(x,y-z*.24,z*.95,p.accent,reduced?1:.9+Math.sin(time*2.4+x*.02)*.1);ctx.save();ctx.shadowBlur=18;ctx.shadowColor=p.accent;ctx.fillStyle=rgba(p.accent,.8);ctx.beginPath();ctx.moveTo(x,y-z*.62);ctx.lineTo(x+z*.17,y-z*.18);ctx.lineTo(x,y);ctx.lineTo(x-z*.17,y-z*.18);ctx.closePath();ctx.fill();ctx.restore();}
    else if(t.includes('lamp')){drawLightPool(x,y-z*.52,z*1.05,'#ffcf82',flicker);ctx.fillStyle='#332a24';ctx.fillRect(x-z*.045,y-z*.44,z*.09,z*.44);ctx.save();ctx.shadowBlur=16;ctx.shadowColor='#ffcf82';ctx.fillStyle='#ffdca0';ctx.beginPath();ctx.arc(x,y-z*.52,z*.11,0,TAU);ctx.fill();ctx.restore();ctx.strokeStyle='#241d18';ctx.lineWidth=Math.max(1,z*.02);ctx.beginPath();ctx.arc(x,y-z*.52,z*.11,0,TAU);ctx.stroke();}
    else{ctx.fillStyle='#62574c';ctx.beginPath();ctx.arc(x,y-z*.16,z*.18,0,TAU);ctx.fill();}}

  function drawChest2d(x,y,z,p){shadow(x,y+z*.12,z*.28,z*.07,.30);const g=ctx.createLinearGradient(x-z*.25,y-z*.32,x+z*.25,y);g.addColorStop(0,'#a56f32');g.addColorStop(1,'#4f2f1e');ctx.fillStyle=g;roundRect(ctx,x-z*.28,y-z*.28,z*.56,z*.30,z*.05);ctx.fill();ctx.strokeStyle='#d6a657';ctx.lineWidth=Math.max(1.5,z*.025);ctx.stroke();ctx.fillStyle='#f2ce72';ctx.fillRect(x-z*.035,y-z*.18,z*.07,z*.12);}
  function drawNode2d(node,x,y,z,p,time){const t=String(node?.type||'').toLowerCase();shadow(x,y+z*.12,z*.22,z*.06,.22);ctx.save();const pulse=.72+Math.sin(time*4+x*.01)*.16;ctx.shadowBlur=18;ctx.shadowColor=t.includes('ore')||t.includes('crystal')?'#76dfff':t.includes('lore')?'#c8a6ff':p.accent;
    if(t==='herb'){ctx.strokeStyle='#65be7c';ctx.lineWidth=z*.045;for(const dx of [-.10,0,.10]){ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(x+z*dx,y-z*.20,x+z*dx*1.5,y-z*.38);ctx.stroke();}}
    else if(t.includes('ore')||t.includes('crystal')){ctx.fillStyle='#78d8ee';ctx.globalAlpha=pulse;for(const dx of [-.13,0,.14]){ctx.beginPath();ctx.moveTo(x+z*dx,y);ctx.lineTo(x+z*(dx+.08),y-z*(.25+Math.abs(dx)));ctx.lineTo(x+z*(dx+.15),y);ctx.closePath();ctx.fill();}}
    else if(t==='lore'){ctx.fillStyle='#8d78a8';roundRect(ctx,x-z*.20,y-z*.40,z*.40,z*.42,z*.04);ctx.fill();ctx.strokeStyle='#e1c5ff';ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(x,y-z*.20,z*.08,0,TAU);ctx.stroke();}
    else {ctx.strokeStyle=p.accent;ctx.lineWidth=2;ctx.globalAlpha=pulse;ctx.beginPath();ctx.arc(x,y-z*.18,z*.19,0,TAU);ctx.stroke();ctx.beginPath();ctx.moveTo(x,y-z*.42);ctx.lineTo(x+z*.18,y-z*.08);ctx.lineTo(x-z*.18,y-z*.08);ctx.closePath();ctx.stroke();}
    ctx.restore();}
  function drawShrine2d(x,y,z,p,time){shadow(x,y+z*.14,z*.30,z*.08,.28);drawLightPool(x,y-z*.30,z*1.1,'#70ddff',document.body.classList.contains('pref-reduced-motion')?1:.85+Math.sin(time*3)*.15);ctx.fillStyle='#59616c';ctx.fillRect(x-z*.10,y-z*.34,z*.20,z*.38);ctx.fillStyle='#8793a2';ctx.fillRect(x-z*.20,y,z*.40,z*.08);ctx.save();ctx.globalCompositeOperation='screen';ctx.shadowBlur=26;ctx.shadowColor='#70ddff';ctx.fillStyle=`rgba(112,221,255,${.55+Math.sin(time*3)*.12})`;ctx.beginPath();ctx.moveTo(x,y-z*.66);ctx.lineTo(x+z*.09,y-z*.34);ctx.lineTo(x,y-z*.20);ctx.lineTo(x-z*.09,y-z*.34);ctx.closePath();ctx.fill();ctx.restore();}
  function drawExit2d(exit,x,y,z,p,time){ctx.save();ctx.globalCompositeOperation='screen';const col=exit?.unlocked?'#75d9ff':'#ff626e',pulse=1+Math.sin(time*4+x*.01)*.07;ctx.strokeStyle=rgba(col,exit?.unlocked?.52:.32);ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(x,y,z*.34*pulse,z*.13*pulse,0,0,TAU);ctx.stroke();ctx.fillStyle=rgba(col,exit?.unlocked?.08:.045);ctx.beginPath();ctx.ellipse(x,y,z*.29*pulse,z*.10*pulse,0,0,TAU);ctx.fill();ctx.restore();}

  // Fans out a few fading, progressively-earlier weapon strokes behind the current swing angle
  // (baseAngle -> baseAngle-swingAngle) so a single-frame draw reads as a motion trail without
  // needing to store any position history. Uses the job/hero accent color already passed in via
  // `colors[3]` (art-direction System D) so the trail always reads as *that* fighter's identity.
  function drawWeaponTrail(z,color,baseAngle,swingAngle,intensity){
    const ghosts=3;ctx.save();ctx.globalCompositeOperation='screen';
    // i=1..ghosts drawn oldest-first: f grows toward (but never reaches) 1, the current-frame
    // stroke angle, so each ghost is nearer *and* more opaque the closer it is to "now" -
    // painter's-order layering puts the freshest, brightest ghost right under the solid weapon.
    for(let i=1;i<=ghosts;i++){
      const f=i/(ghosts+1),ang=baseAngle-swingAngle*f;
      ctx.save();ctx.rotate(ang);ctx.strokeStyle=rgba(color,.30*f*intensity);ctx.lineWidth=z*.032*(.3+.5*f);ctx.lineCap='round';
      ctx.beginPath();ctx.moveTo(0,z*.18);ctx.lineTo(0,-z*.34);ctx.stroke();ctx.restore();
    }
    ctx.restore();
  }

  function drawHumanoid(x,y,z,colors,time,action,hero=false,nowMs=performance.now()){
    const c=colors?.length?colors:['#2d3646','#d2a179','#526a85','#82c7ef'];const t=action?clamp((nowMs-action.at)/action.duration,0,1):0,pulse=action?Math.sin(t*Math.PI):0;const bob=Math.sin(time*3+x*.01)*z*.012;
    shadow(x,y+z*.18,z*.3,z*.08,.34);ctx.save();ctx.translate(x+(action?.type==='dodge'?-60*pulse:action?55*pulse:0),y+bob-pulse*5);
    const body=ctx.createLinearGradient(-z*.2,-z*.58,z*.22,z*.16);body.addColorStop(0,c[2]||'#526a85');body.addColorStop(1,c[0]||'#273244');ctx.fillStyle=body;roundRect(ctx,-z*.20,-z*.52,z*.40,z*.58,z*.11);ctx.fill();
    ctx.fillStyle=c[1]||'#d2a179';ctx.beginPath();ctx.arc(0,-z*.66,z*.15,0,TAU);ctx.fill();
    ctx.fillStyle=c[0]||'#252c38';ctx.beginPath();ctx.arc(-z*.02,-z*.70,z*.16,Math.PI,TAU);ctx.fill();
    ctx.strokeStyle='#161a20';ctx.lineWidth=z*.07;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(-z*.10,z*.01);ctx.lineTo(-z*.14,z*.30);ctx.moveTo(z*.10,z*.01);ctx.lineTo(z*.14,z*.30);ctx.stroke();
    const weapon=c[3]||'#9dd8ff';ctx.save();ctx.translate(z*.24,-z*.28);
    if(hero&&action&&WEAPON_TRAIL_TYPES.has(action.type)&&!document.body.classList.contains('pref-reduced-motion')){
      const intensity=(window.EmberfallPrefs?.get('effectsIntensity')??100)/100;
      if(intensity>0)drawWeaponTrail(z,weapon,-.62,pulse*.8,intensity);
    }
    ctx.rotate(-.62-pulse*.8);ctx.strokeStyle=weapon;ctx.lineWidth=z*.032;ctx.shadowBlur=hero?10:5;ctx.shadowColor=weapon;ctx.beginPath();ctx.moveTo(0,z*.18);ctx.lineTo(0,-z*.34);ctx.stroke();ctx.restore();
    if(hero){ctx.strokeStyle=rgba(c[3]||'#9dd8ff',.28);ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(0,z*.23,z*.28,z*.09,0,0,TAU);ctx.stroke();}
    ctx.restore();
  }

  // Boss visual pass (§55): per-boss identity, layered onto the shared family-shape system
  // below rather than replacing it (guardrail: don't touch working systems while chasing
  // polish). One entry per boss as they each get done, one at a time, per the roadmap's own
  // sequencing - see PHASE3_ART_DIRECTION.md for the Sewer Tyrant's full template writeup.
  // `family` forces the silhouette branch (the Tyrant's sprite/name don't naturally match
  // isBeast's substring checks despite being a giant rat - see the note in the art-direction
  // doc), `widen` fattens the beast-family torso at the shoulder beyond the generic boss scale,
  // `collar` adds a boss-unique jagged bone/metal collar no trash mob of the same family has.
  // `heads` (Mire Hydra, boss #2) adds two extra smaller head circles + neck strokes branching
  // off the shoulder so the silhouette actually reads as a hydra instead of a big single-headed
  // beast identical to every other beast-family enemy in the same zone (mireToad, bogWisp).
  // `seams` (Forge Guardian, boss #3) adds glowing forge-seam cracks across the blocky armored
  // torso, gated the same way - this boss wasn't misclassified (it already matches isArmored)
  // and wasn't missing a family shape, it just shared its oreGolem neighbor's exact silhouette
  // and steel/cyan-blue color with zero differentiation; see PHASE3_ART_DIRECTION.md §3c.
  // `coil` (Sun-Eater Wyrm, boss #4) adds a trailing serpent-tail arc behind the body - this
  // boss *does* naturally match isBeast (name contains 'wyrm'), so the silhouette family was
  // never the gap; the gap was color: 'sun-eater wyrm' contains none of the color-cascade's
  // substrings ('beast'/'wolf'/contiguous 'rat'/'wraith'/'mage'/'golem'/'guard'/'knight'/'hydra'),
  // so it fell through to the plain unclassified-enemy default (body:'#6c3a3d', accent:'#ff765f')
  // - the same generic red-brown/coral the Tyrant used to render with before its fix. See
  // PHASE3_ART_DIRECTION.md §3d.
  // `prism` (Prism Golem, boss #5) adds a crystal shard + fanned spectrum-ray silhouette off the
  // shoulder - this boss *does* naturally match isArmored ('prism golem'.includes('golem')), same
  // as the Forge Guardian, and shares that boss's exact gap flavor: correctly classified and
  // colored by the shared golem/guard/knight steel/cyan-blue default, zero differentiation from
  // its own trash-mob neighbor `glassSentinel`. See PHASE3_ART_DIRECTION.md §3e.
  // `blade` (Icebound Knight, boss #6) adds a raised sword silhouette jutting from the shoulder -
  // this boss *does* naturally match isArmored ('icebound knight'.includes('knight')) and the
  // same golem/guard/knight steel/cyan-blue default as the Guardian/Golem, but has a *second*,
  // compounding gap those two didn't: the intro line ("raises a sword of black ice!") promises a
  // weapon the armored `else` branch never draws for anyone. The signature accent is deliberately
  // NOT another shade of blue - see PHASE3_ART_DIRECTION.md §3f for the full hue/saturation
  // collision check against the snow biome ambient, this same generic default, and System B.
  // `wingspan`+`crackle` (Tempest Roc, boss #7) - shares the Sun-Eater Wyrm's exact gap flavor
  // (§3d), not the armored bosses': 'tempest roc'.includes('roc') already matches isBird
  // correctly, so silhouette family was never the problem. The gap was color - 'tempest roc'
  // matches none of the color-cascade's substrings ('beast'/'wolf'/contiguous 'rat'/'wraith'/
  // 'mage'/'golem'/'guard'/'knight'/'hydra'), so it fell through to the same plain unclassified
  // default (body:'#6c3a3d', accent:'#ff765f') the Wyrm used to render with - and this zone's own
  // trash mob starHarpy ('star harpy' also matches none of those substrings) falls through to the
  // exact same default for the identical reason, so boss and mook were accidentally identical.
  // `wingspan` widens only the two outermost wing-chevron vertices (the wingtips), not the whole
  // silhouette - the isBird equivalent of the beast family's `widen` idiom, applied to the one
  // dimension "blots out the stars with its wings" actually promises. `crackle` adds jagged
  // lightning-bolt strokes off both wingtips in the signature accent color with a screen-blend
  // glow, reusing the Forge Guardian's `seams` glowing-accent-line technique for "Tempest" rather
  // than inventing a new one. Signature accent is a storm-bruise violet, deliberately NOT another
  // shade of the sky biome's pale cyan-blue - see PHASE3_ART_DIRECTION.md §3g for the full hue
  // comparison against the sky/snow ambients, System B's brace color, the generic armored
  // default, and the already-shipped Sun-Eater Wyrm indigo.
  // `crown` (Malachar, boss #8, the campaign's main antagonist, fought immediately before the
  // true final boss) is a fifth flavor of the "generic default color" gap, reached via a route
  // no prior boss hit: isArmored checks BOTH `name` and `sprite`
  // ('malachar, lord of ash'.includes('guard') is false, but sprite:'guard boss' does contain
  // 'guard', so isArmored is still true here) - but the separate default-color cascade a few
  // lines below only ever checks `name`, never `sprite`, so Malachar's own name never trips the
  // golem/guard/knight steel/cyan-blue branch and he fell all the way through to the plain
  // unclassified default (body:'#6c3a3d', accent:'#ff765f') - the same generic red-brown/coral
  // as the pre-fix Tyrant/Wyrm/Roc, reached via the sprite/name split rather than a missing
  // cascade entry. Worth stating plainly: his own trash-mob neighbor emberGuard ('Ember Guard',
  // whose `name` DOES contain 'guard') gets the correct steel/cyan-blue, so before this fix the
  // game's main antagonist rendered as a plainer, less-distinguished silhouette than the mooks
  // guarding his own hall - arguably the highest-stakes miss of the eight bosses so far,
  // narratively. The citadel biome's own ambient accent (#ff775f) is a near-duplicate of that
  // same default fallback accent (#ff765f) - by design, the late-campaign warm/ember escalation
  // (PHASE3_ART_DIRECTION.md §1.2), so warm isn't the wrong register here the way it would be in
  // an earlier biome, but that specific warm-red neighborhood sits only ~16 degrees of hue from
  // System B's `ultimate` telegraph and ~19 degrees from `attack` - too tight to reuse safely as
  // an ambient identity color. The fix leans into "Lord of Ash" rather than fighting for room in
  // that crowded warm-red band: a muted warm ash-grey signature (low-saturation, so it clears
  // every saturated warm color in the vicinity by vividness rather than by hue) paired with a
  // matching warm-neutral near-black ash body, plus a boss-unique broken-crown silhouette above
  // the head - a jagged, asymmetric crown with one point visibly snapped short - paying off
  // "lifts the broken Ember Crown," a direct silhouette payoff no prior boss (or any other
  // enemy) has ever drawn. See PHASE3_ART_DIRECTION.md §3h for the full five-way System B check,
  // the citadel-ambient check, and the vertex-clearance math against the armored branch's head
  // circle.
  const BOSS_IDENTITY={'sewer tyrant':{family:'beast',body:'#241c17',accent:'#9fd94a',widen:true,collar:true},'mire hydra':{family:'beast',body:'#16332b',accent:'#5be9ac',heads:true},'forge guardian':{family:'armored',body:'#2f2118',accent:'#ffcf4a',seams:true},'sun-eater wyrm':{family:'beast',body:'#181322',accent:'#6366f1',coil:true},'prism golem':{family:'armored',body:'#1b1f2b',accent:'#ff5fce',prism:true},'icebound knight':{family:'armored',body:'#10151c',accent:'#eef0f1',blade:true},'tempest roc':{family:'bird',body:'#1b1e24',accent:'#a86bb4',wingspan:true,crackle:true},'malachar':{body:'#262320',accent:'#a89e93',crown:true}};
  function bossIdentity(name){for(const k in BOSS_IDENTITY)if(name.includes(k))return BOSS_IDENTITY[k];return null;}

  function drawEnemy(e,x,y,z,time,action,nowMs=performance.now()){
    const boss=!!e?.boss,elite=!!e?.elite||!!e?.elite2,name=String(e?.name||e?.type||'').toLowerCase(),sprite=String(e?.sprite||'').toLowerCase();
    const identity=boss?bossIdentity(name):null;
    const pulse=action?Math.sin(clamp((nowMs-action.at)/action.duration,0,1)*Math.PI):0,scale=boss?1.18:1;
    let body='#6c3a3d',accent='#ff765f';if(name.includes('wolf')||name.includes('beast')||name.includes('rat')){body='#5e584f';accent='#e9bd84';}if(name.includes('wraith')||name.includes('mage')){body='#59436f';accent='#c18aff';}if(name.includes('golem')||name.includes('guard')||name.includes('knight')){body='#545e68';accent='#91cfee';}if(name.includes('hydra')){body='#2d6652';accent='#79e3ad';}
    if(identity){body=identity.body;accent=identity.accent;}
    const isSlime=name.includes('slime')||name.includes('sludge'),isBird=name.includes('harpy')||name.includes('roc')||name.includes('bat')||sprite.includes('bird'),isBeast=name.includes('wolf')||name.includes('rat')||name.includes('wyrm')||name.includes('hydra')||name.includes('toad')||name.includes('crawler')||sprite.includes('beast')||identity?.family==='beast',isCaster=name.includes('wraith')||name.includes('mage')||sprite.includes('wraith')||sprite.includes('mage'),isArmored=name.includes('golem')||name.includes('guard')||name.includes('knight')||name.includes('sentinel')||sprite.includes('golem')||sprite.includes('knight')||sprite.includes('guard');
    shadow(x,y+z*.20,z*(boss?.52:.38),z*.11,.42);ctx.save();ctx.translate(x-pulse*z*.16,y);ctx.scale(scale,scale);
    const grad=ctx.createLinearGradient(-z*.35,-z*.62,z*.28,z*.18);grad.addColorStop(0,body);grad.addColorStop(1,'#211a22');ctx.fillStyle=grad;
    if(isSlime){ctx.beginPath();ctx.moveTo(-z*.34,z*.08);ctx.quadraticCurveTo(-z*.38,-z*.43,0,-z*.48);ctx.quadraticCurveTo(z*.40,-z*.40,z*.34,z*.08);ctx.quadraticCurveTo(0,z*.22,-z*.34,z*.08);ctx.fill();}
    else if(isBird){const wf=identity?.wingspan?1.28:1;ctx.beginPath();ctx.moveTo(-z*.06,-z*.42);ctx.lineTo(-z*.56*wf,-z*(.22+.12*pulse));ctx.lineTo(-z*.22,z*.02);ctx.lineTo(0,-z*.14);ctx.lineTo(z*.22,z*.02);ctx.lineTo(z*.56*wf,-z*(.22+.12*pulse));ctx.lineTo(z*.06,-z*.42);ctx.closePath();ctx.fill();ctx.beginPath();ctx.arc(0,-z*.50,z*.13,0,TAU);ctx.fill();
      if(identity?.crackle){ctx.save();
        // Lightning-crackle off both wingtips - the boss-unique silhouette addition, drawn only
        // for the Tempest Roc; no other isBird enemy (starHarpy/caveBat included) ever draws
        // this. Reuses the Forge Guardian's `seams` technique (accent-colored stroke, screen
        // blend, shadowBlur glow) rather than inventing a second glowing-line mechanism - see
        // PHASE3_ART_DIRECTION.md §3g. Anchored at the (possibly widened) wingtip and zigzags
        // further outward/upward, away from the head, never back toward center.
        ctx.globalCompositeOperation='screen';ctx.strokeStyle=rgba(accent,.85);ctx.lineWidth=Math.max(1.5,z*.028);ctx.lineCap='round';ctx.lineJoin='round';ctx.shadowBlur=10;ctx.shadowColor=accent;
        const wtx=z*.56*wf,wty=-z*(.22+.12*pulse);
        ctx.beginPath();ctx.moveTo(wtx,wty);ctx.lineTo(wtx+z*.08,wty-z*.05);ctx.lineTo(wtx+z*.04,wty-z*.12);ctx.lineTo(wtx+z*.14,wty-z*.16);ctx.lineTo(wtx+z*.09,wty-z*.24);
        ctx.moveTo(-wtx,wty);ctx.lineTo(-wtx-z*.08,wty-z*.05);ctx.lineTo(-wtx-z*.04,wty-z*.12);ctx.lineTo(-wtx-z*.14,wty-z*.16);ctx.lineTo(-wtx-z*.09,wty-z*.24);
        ctx.stroke();ctx.restore();}}
    else if(isBeast){const wf=identity?.widen?1.15:1;roundRect(ctx,-z*.38*wf,-z*.32,z*.65*wf,z*.38,z*.13);ctx.fill();ctx.beginPath();ctx.arc(z*.28*wf,-z*.36,z*.17,0,TAU);ctx.fill();ctx.strokeStyle='#231d20';ctx.lineWidth=z*.055;ctx.beginPath();for(const lx of [-.26,-.04,.18]){ctx.moveTo(lx*wf*z,z*.01);ctx.lineTo((lx*wf-.03)*z,z*.28);}ctx.stroke();
      if(identity?.collar){ctx.save();ctx.strokeStyle=rgba(accent,.65);ctx.lineWidth=Math.max(1.5,z*.03);ctx.lineCap='round';const cx=z*.16*wf,cy=-z*.35,spikes=6;ctx.beginPath();for(let i=0;i<spikes;i++){const a=-1.15+i*(2.3/(spikes-1)),bx=cx+Math.cos(a)*z*.20,by=cy+Math.sin(a)*z*.20*.6,tx=cx+Math.cos(a)*z*.33,ty=cy+Math.sin(a)*z*.33*.6;ctx.moveTo(bx,by);ctx.lineTo(tx,ty);}ctx.stroke();ctx.restore();}
      if(identity?.heads){ctx.save();ctx.fillStyle=grad;ctx.strokeStyle='#231d20';ctx.lineWidth=z*.05;ctx.lineCap='round';const nbx=z*.02*wf,nby=-z*.27,extraHeads=[[-.13*wf,-.33,.125],[.05*wf,-.57,.115]];ctx.beginPath();for(const[hx,hy]of extraHeads){ctx.moveTo(nbx,nby);ctx.lineTo(hx*z,hy*z);}ctx.stroke();for(const[hx,hy,hr]of extraHeads){ctx.beginPath();ctx.arc(hx*z,hy*z,hr*z,0,TAU);ctx.fill();}ctx.restore();}
      if(identity?.coil){ctx.save();
        // Trailing serpent-tail coil, swept back from the torso's rear (opposite the head, which
        // sits at +x per the arc above) - the "coils around the buried temple" intro line's
        // silhouette payoff, no trash mob of the same family (duneScarab/sandWraith aren't even
        // isBeast) ever draws this. Reuses the torso's own gradient fill as a stroke so the tail
        // reads as part of the same body, plus a thin signature-accent underglow to tie it to
        // this boss specifically (the eclipse identity lives in palette, not the silhouette -
        // see PHASE3_ART_DIRECTION.md §3d for why the two concepts are kept on separate channels).
        const tx0=-z*.35*wf,ty0=-z*.05;
        ctx.beginPath();ctx.moveTo(tx0,ty0);
        ctx.quadraticCurveTo(tx0-z*.24,ty0+z*.08,tx0-z*.14,ty0+z*.30);
        ctx.quadraticCurveTo(tx0-z*.02,ty0+z*.48,tx0-z*.32,ty0+z*.44);
        ctx.strokeStyle=grad;ctx.lineWidth=z*.15;ctx.lineCap='round';ctx.stroke();
        ctx.strokeStyle=rgba(accent,.4);ctx.lineWidth=z*.045;ctx.stroke();
        ctx.restore();}
    }
    else if(isCaster){ctx.beginPath();ctx.moveTo(0,-z*.70);ctx.quadraticCurveTo(-z*.33,-z*.45,-z*.28,z*.14);ctx.lineTo(0,z*.02);ctx.lineTo(z*.28,z*.14);ctx.quadraticCurveTo(z*.33,-z*.45,0,-z*.70);ctx.fill();ctx.beginPath();ctx.arc(0,-z*.64,z*.15,0,TAU);ctx.fill();}
    else {const width=isArmored?z*.64:z*.54;roundRect(ctx,-width*.5,-z*.56,width,z*.68,z*.12);ctx.fill();ctx.beginPath();ctx.arc(0,-z*.68,isArmored?z*.20:z*.18,0,TAU);ctx.fill();if(isArmored){ctx.fillStyle='rgba(205,224,235,.15)';ctx.fillRect(-z*.28,-z*.42,z*.56,z*.10);}
      if(identity?.seams){ctx.save();ctx.globalCompositeOperation='screen';ctx.strokeStyle=rgba(accent,.85);ctx.lineWidth=Math.max(1.5,z*.032);ctx.lineCap='round';ctx.shadowBlur=12;ctx.shadowColor=accent;
        // Jagged glowing forge-seam cracks running down the blocky torso - like magma veins in
        // cooling stone/iron - the boss-unique addition no other isArmored enemy (oreGolem
        // included) ever draws, gated behind this boss's own identity flag only.
        ctx.beginPath();ctx.moveTo(-z*.18,-z*.50);ctx.lineTo(-z*.09,-z*.30);ctx.lineTo(-z*.16,-z*.12);ctx.lineTo(-z*.06,z*.04);
        ctx.moveTo(z*.02,-z*.54);ctx.lineTo(z*.10,-z*.32);ctx.lineTo(z*.01,-z*.14);ctx.lineTo(z*.09,z*.06);
        ctx.moveTo(z*.22,-z*.46);ctx.lineTo(z*.14,-z*.26);ctx.lineTo(z*.20,-z*.06);
        ctx.stroke();
        // Ember flecks at the seam tips - small spark-glow dots, not particles, so this stays a
        // static silhouette addition rather than a second particle-spawn mechanism (burst() is
        // still the only place particles get spawned).
        ctx.fillStyle=accent;for(const[fx,fy] of [[-.06,.04],[.09,.06],[.20,-.06]]){ctx.beginPath();ctx.arc(fx*z,fy*z,z*.02,0,TAU);ctx.fill();}
        ctx.restore();}
      if(identity?.prism){ctx.save();
        // Prism shard jutting from the shoulder - the boss-unique silhouette addition, drawn only
        // for the Prism Golem; no other isArmored enemy (glassSentinel included, plus the already-
        // shipped Forge Guardian boss) ever draws a shard or a spectrum fan. Physically distinct
        // from the Forge Guardian's seam-cracks above even though both live in this same armored
        // `else` branch - see PHASE3_ART_DIRECTION.md §3e.
        // Anchored off to the shoulder (0.30z lateral offset), not centered above the torso like
        // the first draft was - the head circle is arc(0,-z*.68,z*.20), and every vertex below
        // was originally within that radius (playtest-confirmed the shard rendered swallowed by
        // the head instead of jutting from the shoulder); this anchor keeps every vertex >=0.10z
        // clear of the head circle's edge.
        const sx=z*.30,sy=-z*.46,spikeLen=z*.22;
        ctx.fillStyle='rgba(230,240,255,.4)';
        ctx.beginPath();ctx.moveTo(sx-z*.05,sy);ctx.lineTo(sx,sy-spikeLen);ctx.lineTo(sx+z*.06,sy);ctx.closePath();ctx.fill();
        // Fan of refracted-spectrum rays off the shard tip - deliberately several literal ROYGBV
        // hues at once, at reduced alpha, rather than reusing the single `accent` color - so this
        // silhouette addition can never be mistaken for a System B telegraph ring (always one
        // solid pulsing color). `accent` itself stays a single off-spectrum magenta reserved for
        // the eye-glow/rim-ring/phase-burst signature below; see §3e for why none of these six
        // spectral hues was safe to promote to that single-color slot.
        const spectrum=['#ff5f5f','#ff9f4d','#ffe066','#7ee787','#5ec8ff','#b98bff'];
        ctx.lineCap='round';
        for(let i=0;i<spectrum.length;i++){
          const a=-1.55+i*(1.15/(spectrum.length-1));
          ctx.strokeStyle=rgba(spectrum[i],.5);ctx.lineWidth=Math.max(1,z*.018);
          ctx.beginPath();ctx.moveTo(sx,sy-spikeLen*.85);
          ctx.lineTo(sx+Math.cos(a)*z*.32,sy-spikeLen*.85+Math.sin(a)*z*.30);ctx.stroke();
        }
        ctx.restore();}
      if(identity?.blade){ctx.save();
        // Raised sword of black ice - the direct silhouette payoff for this boss's intro line
        // ("The Icebound Knight raises a sword of black ice!"), the boss-unique addition drawn
        // only for the Icebound Knight; no other isArmored enemy (frostShade is sprite:'wraith'
        // so it's isCaster, never isArmored, and oreGolem/glassSentinel/emberGuard/malachar never
        // draw a blade) ever draws this shape.
        // Anchored at the shoulder and swept diagonally UP AND OUTWARD from grip to tip so it
        // never sweeps back toward center, the same off-center-anchor idiom the Prism Golem shard
        // used (§3e). The head circle is arc(0,-z*.68,z*.20); checked the closest-approach point
        // on the blade's inner edge to that center (not just the two endpoints - the Prism Golem
        // bug from §3e was a shape that looked offset at a glance but had a vertex inside the head
        // radius) and it lands at ~0.34z from center, ~0.14z clear of the 0.20z head radius.
        const gx=z*.32,gy=-z*.22,tx=z*.40,ty=-z*1.00,halfW=z*.045;
        const bladeGrad=ctx.createLinearGradient(gx,gy,tx,ty);bladeGrad.addColorStop(0,'#141a20');bladeGrad.addColorStop(1,'#232c34');
        ctx.fillStyle=bladeGrad;
        ctx.beginPath();ctx.moveTo(gx-halfW,gy);ctx.lineTo(tx,ty);ctx.lineTo(gx+halfW,gy);ctx.closePath();ctx.fill();
        // Glinting ice-white edge along the blade - the "black ice" read is a near-black blade
        // with a stark pale edge, not a saturated blue blade; see PHASE3_ART_DIRECTION.md §3f for
        // why the signature accent deliberately sits off the blue-hue band entirely.
        ctx.strokeStyle=rgba(accent,.8);ctx.lineWidth=Math.max(1,z*.018);ctx.lineCap='round';
        ctx.beginPath();ctx.moveTo(gx-halfW*.4,gy-z*.02);ctx.lineTo(tx,ty+z*.02);ctx.stroke();
        // Crossguard, so the silhouette reads as a held sword rather than a floating shard.
        ctx.strokeStyle='#1b232b';ctx.lineWidth=Math.max(1.5,z*.03);
        ctx.beginPath();ctx.moveTo(gx-z*.09,gy+z*.03);ctx.lineTo(gx+z*.09,gy+z*.03);ctx.stroke();
        ctx.restore();}
      if(identity?.crown){ctx.save();
        // Broken Ember Crown - the direct silhouette payoff for "Malachar lifts the broken
        // Ember Crown," the boss-unique addition drawn only for Malachar; no other isArmored
        // enemy (oreGolem/glassSentinel/emberGuard, and every prior armored boss) or any enemy
        // at all has ever drawn a crown. The band's bottom edge is the closest point of the
        // whole shape to the head circle (arc(0,-z*.68,z*.20)) - the rect spans y=-z*1.03 (top)
        // to y=-z*1.00 (bottom, since roundRect's y+h extends downward toward center); at x=0
        // (directly above center, the closest x on the band to the head) the bottom edge sits
        // at distance |-1.00-(-.68)|=.32z from the head's own center, .12z clear of the .20z
        // radius; every prong tip rises even further from center (larger |y+.68|), so once the
        // band itself is confirmed clear, the whole shape is - the same
        // discipline the Prism Golem/Icebound Knight fixes used (§3e/§3f). Filled with the
        // torso's own body gradient so the crown reads as part of the boss (the same idiom the
        // Sun-Eater Wyrm's coil used, §3d); the jagged top edge and each point get a glowing
        // accent trace and fleck, reusing the Forge Guardian's seams / Tempest Roc's crackle
        // screen-blend glow technique rather than a new mechanism - "the crown's broken points
        // still smolder." The middle point is deliberately shorter and offset (snapped/crooked)
        // rather than a fifth matching spike - the literal "broken" silhouette read, not just a
        // generic crown shape.
        ctx.fillStyle=grad;roundRect(ctx,-z*.28,-z*1.03,z*.56,z*.03,z*.01);ctx.fill();
        const prongs=[[-.26,-1.14],[-.13,-1.20],[.02,-1.07],[.13,-1.18],[.26,-1.12]];
        for(const[px,py] of prongs){ctx.beginPath();ctx.moveTo((px-.04)*z,-z*1.03);ctx.lineTo(px*z,py*z);ctx.lineTo((px+.04)*z,-z*1.03);ctx.closePath();ctx.fill();}
        ctx.save();ctx.globalCompositeOperation='screen';ctx.strokeStyle=rgba(accent,.8);ctx.lineWidth=Math.max(1.5,z*.025);ctx.lineJoin='round';ctx.shadowBlur=10;ctx.shadowColor=accent;
        ctx.beginPath();for(let i=0;i<prongs.length;i++){const[px,py]=prongs[i];i?ctx.lineTo(px*z,py*z):ctx.moveTo(px*z,py*z);}ctx.stroke();
        ctx.fillStyle=accent;for(const[px,py] of prongs){ctx.beginPath();ctx.arc(px*z,py*z,z*.018,0,TAU);ctx.fill();}
        ctx.restore();
        ctx.restore();}}
    ctx.save();ctx.shadowBlur=boss?24:elite?16:10;ctx.shadowColor=accent;ctx.fillStyle=accent;ctx.beginPath();ctx.arc(isBeast?z*.31:0,isBeast?-z*.39:-z*.62,z*.045,0,TAU);ctx.fill();ctx.restore();
    if(!isSlime&&!isBird&&!isBeast){ctx.strokeStyle='#211b22';ctx.lineWidth=z*.07;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(-z*.20,-z*.18);ctx.lineTo(-z*(.38+.16*pulse),z*.05);ctx.moveTo(z*.20,-z*.18);ctx.lineTo(z*(.38+.16*pulse),z*.05);ctx.stroke();}
    if(boss||elite){ctx.strokeStyle=rgba(accent,boss?.58:.35);ctx.lineWidth=boss?3:2;ctx.beginPath();ctx.ellipse(0,z*.18,z*(boss?.52:.40),z*.12,0,0,TAU);ctx.stroke();}ctx.restore();
  }

  function worldDrawables(s,p,m,time){
    const a=[];const add=(wy,fn)=>a.push({wy,fn}),wallBiome=solidWallBiome(s);
    (m.map||[]).forEach((row,y)=>[...row].forEach((ch,x)=>{const wx=(x+.5)*m.tile,wy=(y+.76)*m.tile;if(ch==='T')add(wy,()=>drawTree(wx-state.camX,wy-state.camY,m.tile*.98,p,time));else if(ch==='B')add(wy,()=>drawBuilding(wx-state.camX,wy-state.camY,m.tile,p));else if(ch==='W'&&wallBiome)add(wy,()=>drawRock(wx-state.camX,wy-state.camY,m.tile*.78,p,x+y*17));else if(['M','R'].includes(ch))add(wy,()=>drawRock(wx-state.camX,wy-state.camY,m.tile*.72,p,x+y*17));}));
    (s.locationData?.exits||[]).forEach(e=>{const wx=(e.x+.5)*m.tile,wy=(e.y+.55)*m.tile;add(wy-.01,()=>drawExit2d(e,wx-state.camX,wy-state.camY,m.tile,p,time));});
    (s.locationData?.decor||[]).forEach((d,i)=>{const wx=(d.x+.5)*m.tile,wy=(d.y+.75)*m.tile;add(wy,()=>drawProp(d.type,wx-state.camX,wy-state.camY,m.tile*.72,p,time+i*.1));});
    if(s.locationData?.shrine){const sh=s.locationData.shrine,wx=(sh.x+.5)*m.tile,wy=(sh.y+.78)*m.tile;add(wy,()=>drawShrine2d(wx-state.camX,wy-state.camY,m.tile*.72,p,time));}
    (s.locationData?.chests||[]).forEach(c=>{const wx=(c.x+.5)*m.tile,wy=(c.y+.78)*m.tile;add(wy,()=>drawChest2d(wx-state.camX,wy-state.camY,m.tile*.70,p));});
    (s.locationData?.nodes||[]).forEach(n=>{const wx=(n.x+.5)*m.tile,wy=(n.y+.78)*m.tile;add(wy,()=>drawNode2d(n,wx-state.camX,wy-state.camY,m.tile*.70,p,time));});
    (s.locationData?.npcs||[]).forEach(n=>{const wx=(n.x+.5)*m.tile,wy=(n.y+.82)*m.tile;add(wy,()=>drawHumanoid(wx-state.camX,wy-state.camY,m.tile*.72,n.colors,time,null,false));});
    (s.locationData?.enemies||[]).forEach(e=>{const wx=(e.x+.5)*m.tile,wy=(e.y+.82)*m.tile;add(wy,()=>drawEnemy(e,wx-state.camX,wy-state.camY,m.tile*.70,time,null));});
    const hx=(state.heroX+.5)*m.tile,hy=(state.heroY+.84)*m.tile;add(hy,()=>drawHumanoid(hx-state.camX,hy-state.camY,m.tile*.80,s.heroColors,time,state.heroAction,true));return a.sort((x,y)=>x.wy-y.wy);
  }

  // "Moonlight" (§47) for this renderer: there's no day/night cycle to hang a real celestial
  // body on, so the honest version is a per-biome ambient tint on the same dust-mote system
  // that already tints ember biomes warm below - the night-coded outdoor/high biomes get a
  // cool wash instead, plus a soft downward glow standing in for moon/starlight from above.
  const MOONLIT_BIOMES=['starCity','sky','snow','glass','iceCave'];
  function drawAtmosphere(s,p,time){ctx.save();const bi=s.locationData?.biome,reduced=document.body.classList.contains('pref-reduced-motion'),count=reduced?8:30,moonlit=MOONLIT_BIOMES.includes(bi);for(let i=0;i<count;i++){const x=(hash(i,2)*state.w+time*(4+i%6))%(state.w+30)-15,y=(hash(i,5)*state.h+time*(2+i%3))%(state.h+30)-15;let col=p.fog;if(['citadel','core','mine'].includes(bi))col='#ff8c58';else if(moonlit)col='#bfe0ff';ctx.fillStyle=rgba(col,.05+(i%4)*.018);ctx.beginPath();ctx.arc(x,y,.8+(i%3)*.6,0,TAU);ctx.fill();}
    if(moonlit){ctx.save();ctx.globalCompositeOperation='screen';const m=ctx.createLinearGradient(0,0,0,state.h*.62);m.addColorStop(0,'rgba(191,224,255,.11)');m.addColorStop(1,'rgba(191,224,255,0)');ctx.fillStyle=m;ctx.fillRect(0,0,state.w,state.h*.62);ctx.restore();}
    const v=ctx.createRadialGradient(state.w*.5,state.h*.46,state.w*.2,state.w*.5,state.h*.48,state.w*.72);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(0,0,0,.30)');ctx.fillStyle=v;ctx.fillRect(0,0,state.w,state.h);ctx.restore();}

  function drawWorld(s,dt,time){const p=palette(s),m=metrics(s);sync(s,dt,m);drawSky(s,p,time);drawTerrain(s,p,m);worldDrawables(s,p,m,time).forEach(o=>o.fn());drawAtmosphere(s,p,time);}

  function drawBattle(s,dt,time,nowMs=performance.now()){const p=palette(s),w=state.w,h=state.h;const g=ctx.createLinearGradient(0,0,0,h);g.addColorStop(0,p.sky);g.addColorStop(.55,p.far);g.addColorStop(1,'#08090d');ctx.fillStyle=g;ctx.fillRect(0,0,w,h);ctx.fillStyle='rgba(5,6,9,.45)';for(let i=0;i<8;i++){const x=i*w/7;ctx.beginPath();ctx.moveTo(x-110,h*.68);ctx.lineTo(x,h*(.22+hash(i,5)*.2));ctx.lineTo(x+120,h*.68);ctx.closePath();ctx.fill();}const floor=ctx.createRadialGradient(w*.5,h*.73,10,w*.5,h*.73,w*.5);floor.addColorStop(0,rgba(p.ground,.95));floor.addColorStop(.65,'rgba(22,23,27,.88)');floor.addColorStop(1,'#08090c');ctx.fillStyle=floor;ctx.beginPath();ctx.ellipse(w*.5,h*.74,w*.48,h*.25,0,0,TAU);ctx.fill();const intent=s.battleEnemy?.intent||'attack';let ic='#e9a56a';if(intent==='ultimate')ic='#ff4057';else if(intent==='hex')ic='#b877ff';else if(intent==='mend')ic='#72dc99';else if(intent==='brace')ic='#7dc8ff';ctx.save();ctx.globalCompositeOperation='screen';ctx.strokeStyle=rgba(ic,.68);ctx.lineWidth=intent==='ultimate'?5:3;const q=1+Math.sin(time*(intent==='ultimate'?9:5))*.07;ctx.beginPath();ctx.ellipse(w*.72,h*.70,92*q,29*q,0,0,TAU);ctx.stroke();ctx.restore();drawHumanoid(w*.27,h*.67,138,s.heroColors,time,state.heroAction,true,nowMs);if(s.companion)drawHumanoid(w*.15,h*.70,94,['#303743','#cfa17b','#4d6680','#8bd9ec'],time,null,false);drawEnemy(s.battleEnemy,w*.73,h*.66,s.battleEnemy?.boss?164:136,time,state.enemyAction,nowMs);if(s.battleEnemy?.boss){const v=ctx.createRadialGradient(w*.72,h*.46,20,w*.72,h*.46,w*.43);v.addColorStop(0,rgba('#ff5360',.10+.03*Math.sin(time*4)));v.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=v;ctx.fillRect(0,0,w,h);}drawParticles(dt);drawCastFx(nowMs);drawAtmosphere(s,p,time);}

  function burst(target,color,count=24){const x=state.w*(target==='hero'?.28:.72),y=state.h*.50;count=Math.round(count*((window.EmberfallPrefs?.get('effectsIntensity')??100)/100));count=Math.max(0,Math.min(count,MAX_PARTICLES-state.particles.length));for(let i=0;i<count;i++){const a=Math.random()*TAU,v=80+Math.random()*180;state.particles.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-30,life:.25+Math.random()*.45,max:.7,size:1+Math.random()*4,color});}}
  function drawParticles(dt){state.particles=state.particles.filter(p=>{p.life-=dt;if(p.life<=0)return false;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=160*dt;ctx.save();ctx.globalCompositeOperation='screen';ctx.globalAlpha=clamp(p.life/p.max,0,1);ctx.fillStyle=p.color;ctx.shadowBlur=10;ctx.shadowColor=p.color;ctx.beginPath();ctx.arc(p.x,p.y,p.size,0,TAU);ctx.fill();ctx.restore();return true;});}

  // Ranged spell "travel" identity (§51): a cast point on the caster's side crosses to a cast
  // point on the target's side over `duration`, then resolves into the existing burst() at
  // arrival - reuses burst()'s own anchor points so the projectile visually lines up with the
  // impact particles it hands off to. `shape` is 'bolt' (glowing comet, magic skills) or
  // 'arrow' (physical/poison, Ranger's kit); `scale` is the VFX-weight-scales-with-cost dial
  // from PHASE3_ART_DIRECTION.md (~1 for base skills, ~1.5-1.6 for signature/expensive ones).
  const castPoint=target=>({x:state.w*(target==='hero'?.28:.72),y:state.h*.50});
  function spawnProjectile(target,color,shape,duration,scale){
    const from=castPoint(target==='enemy'?'hero':'enemy'),to=castPoint(target);
    state.castFx.push({kind:'bolt',shape:shape||'bolt',fromX:from.x,fromY:from.y,toX:to.x,toY:to.y,toSide:target,color,t0:performance.now(),duration:duration||180,scale:scale||1});
  }
  // Self-cast buff identity (War Cry/Sanctuary/Smoke Veil): an expanding, fading ring on the
  // caster instead of a projectile - buffs read as "something changed on me," not "something
  // was thrown," per §51's ask for cast identity, not just impact identity.
  function spawnAura(target,color,duration){const p=castPoint(target);state.castFx.push({kind:'aura',x:p.x,y:p.y,color,t0:performance.now(),duration:duration||500});}
  function drawCastFx(nowMs){
    state.castFx=state.castFx.filter(fx=>{
      const t=clamp((nowMs-fx.t0)/fx.duration,0,1);
      if(fx.kind==='aura'){
        ctx.save();ctx.globalCompositeOperation='screen';ctx.strokeStyle=rgba(fx.color,.5*(1-t));ctx.lineWidth=3;
        ctx.beginPath();ctx.ellipse(fx.x,fx.y,20+t*44,9+t*18,0,0,TAU);ctx.stroke();ctx.restore();
        return t<1;
      }
      if(t>=1){burst(fx.toSide,fx.color,fx.scale>1?28:15);return false;}
      const x=lerp(fx.fromX,fx.toX,t),y=lerp(fx.fromY,fx.toY,t)-Math.sin(t*Math.PI)*10*fx.scale,angle=Math.atan2(fx.toY-fx.fromY,fx.toX-fx.fromX);
      // Spell glow: a bolt is a moving light source, so it gets a light pool riding along with
      // it (arrows don't - they're physical/poison, not something that should be casting light).
      if(fx.shape!=='arrow')drawLightPool(x,y,26*fx.scale,fx.color,1);
      ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.globalCompositeOperation='screen';
      if(fx.shape==='arrow'){
        ctx.strokeStyle=fx.color;ctx.lineWidth=2.4*fx.scale;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(-12*fx.scale,0);ctx.lineTo(9*fx.scale,0);ctx.stroke();
        ctx.beginPath();ctx.moveTo(10*fx.scale,0);ctx.lineTo(4*fx.scale,-3*fx.scale);ctx.lineTo(4*fx.scale,3*fx.scale);ctx.closePath();ctx.fillStyle=fx.color;ctx.fill();
      }else{
        ctx.fillStyle=rgba(fx.color,.9);ctx.shadowBlur=13*fx.scale;ctx.shadowColor=fx.color;ctx.beginPath();ctx.ellipse(0,0,6.5*fx.scale,3*fx.scale,0,0,TAU);ctx.fill();
        ctx.strokeStyle=rgba(fx.color,.32);ctx.lineWidth=3*fx.scale;ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(-15*fx.scale,0);ctx.stroke();
      }
      ctx.restore();
      return true;
    });
  }
  window.addEventListener('emberfall:cast',e=>{
    if(document.body.classList.contains('pref-reduced-motion'))return;
    const d=e.detail||{};
    if(d.shape==='aura')spawnAura(d.target||'hero',d.color||'#f0bd81',d.duration);
    else spawnProjectile(d.target||'enemy',ELEMENT_COLORS[d.element]||d.color||'#f0bd81',d.shape,d.duration,d.scale);
  });
  function actionDuration(type){return type==='execute'||type==='burst'?650:type==='dodge'?460:380;}
  // Shake itself is not set here - game.js's shakeBattle() is the single trigger for both
  // the DOM battle-scene shake and this canvas shake (via Emberfall2D.shake below), so a hit
  // shakes the screen once with one tuned magnitude instead of two independent guesses.
  window.addEventListener('emberfall:action',e=>{const type=e.detail?.action||'attack';state.heroAction={type,at:performance.now(),duration:actionDuration(type)};burst('enemy',type==='parry'?'#82d9ff':type==='burst'?'#ff8a51':'#f1bd7f',type==='burst'?40:20);});
  window.addEventListener('emberfall:enemyaction',e=>{const type=e.detail?.intent||'attack';state.enemyAction={type,at:performance.now(),duration:type==='ultimate'?720:430};burst('hero',type==='hex'?'#b678ff':type==='ultimate'?'#ff4b56':'#efb47c',type==='ultimate'?38:18);});
  window.addEventListener('emberfall:fx',e=>{const det=e.detail||{},t=String(det.text||det.kind||'').toLowerCase();const target=t.includes('heal')?'hero':'enemy';
    // Prefer the real damage type (det.element, set by applyEnemyDamage) over sniffing it out
    // of the fx text - a plain "-42" damage-number string never contained "fire"/"poison"/etc.
    // to match against, so this was silently defaulting to physical-orange for nearly every hit.
    const color=ELEMENT_COLORS[det.element]||(t.includes('fire')?'#ff6c3f':t.includes('poison')?'#75d36c':t.includes('frost')?'#78dcff':t.includes('arcane')?'#ab7cff':t.includes('radiant')?'#ffe083':'#f0bd81');
    burst(target,color,t.includes('critical')||t.includes('execution')?36:18);});

  let last=performance.now();
  const fpsLimiter=window.EmberfallPrefs?.makeFrameLimiter?.()||(()=>true); // optional frame-rate cap (Options > Display & Performance)
  function frame(now){
    if(state.error)return;
    if(!fpsLimiter(now)){requestAnimationFrame(frame);return;}
    const dt=clamp((now-last)/1000,0,.05);last=now;const s=window.EmberfallBridge?.snapshot?.();state.lastSnapshot=s||state.lastSnapshot;const gnow=gameNow(now);
    try{ctx.setTransform(state.dpr,0,0,state.dpr,0,0);ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';ctx.clearRect(0,0,state.w,state.h);ctx.save();if(state.shake&&!document.body.classList.contains('pref-reduced-motion'))ctx.translate((Math.random()-.5)*state.shake,(Math.random()-.5)*state.shake*.6);if(!s?.started){ctx.fillStyle='#090c12';ctx.fillRect(0,0,state.w,state.h);}else if(s.inBattle)drawBattle(s,dt,now/1000,gnow);else{drawWorld(s,dt,now/1000);drawParticles(dt);}ctx.restore();requestAnimationFrame(frame);}catch(err){console.error('Emberfall 2D renderer v15 fallback',err);state.error=true;canvas.style.display='none';legacy.style.opacity='1';legacy.style.pointerEvents='auto';document.body.classList.remove('modern2d-active');document.body.classList.add('modern2d-fallback');}
  }

  window.Emberfall2D={canvas,ready:()=>!state.error,snapshot:()=>state.lastSnapshot,camera:()=>({x:state.camX,y:state.camY,shake:state.shake}),screenToTile:(clientX,clientY)=>{const s=window.EmberfallBridge?.snapshot?.();if(!s?.started||s.inBattle)return null;const r=canvas.getBoundingClientRect(),m=metrics(s),x=(clientX-r.left)*(state.w/r.width)+state.camX,y=(clientY-r.top)*(state.h/r.height)+state.camY;return{x:Math.floor(x/m.tile),y:Math.floor(y/m.tile)};},tileToScreen:(tileX,tileY)=>{const s=window.EmberfallBridge?.snapshot?.();if(!s?.started)return null;const m=metrics(s);return{x:(tileX+.5)*m.tile-state.camX,y:(tileY+.5)*m.tile-state.camY,tile:m.tile};},spawnFx:(target,type,color)=>burst(target,color||'#efb873',type==='ultimate'||type==='execute'?40:20),shake:n=>{state.shake=Math.max(state.shake,n||6);},hitStop:ms=>{state.hitStopUntil=Math.max(state.hitStopUntil,performance.now()+(ms||60));}};
  document.body.classList.add('modern2d-active','blackstar-v14','blackstar-v15');requestAnimationFrame(frame);
})();
