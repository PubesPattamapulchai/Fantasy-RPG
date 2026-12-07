(() => {
  'use strict';

  const screen=document.querySelector('.screen-wrap');
  const legacy=document.getElementById('gameCanvas');
  if(!screen||!legacy)return;

  const canvas=document.createElement('canvas');
  canvas.id='modern2dCanvas';
  canvas.setAttribute('aria-label','Game world');
  legacy.insertAdjacentElement('afterend',canvas);
  const display=canvas.getContext('2d',{alpha:false,desynchronized:true})||canvas.getContext('2d');
  let ctx=display;
  if(!ctx){canvas.remove();legacy.style.opacity='1';legacy.style.pointerEvents='auto';return;}
  const spriteLayer=document.createElement('canvas');
  const spriteContext=spriteLayer.getContext('2d');

  const TAU=Math.PI*2;
  const MAX_PARTICLES=180;
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  const lerp=(a,b,t)=>a+(b-a)*t;
  const damp=(a,b,s,dt)=>lerp(a,b,1-Math.exp(-s*dt));
  const state={w:640,h:480,dpr:1,heroX:0,heroY:0,camX:0,camY:0,shake:0,lastLocation:'',lastSnapshot:null,heroAction:null,enemyAction:null,particles:[],error:false};
  const levels={
    low:{detail:0,motes:0,particles:.25,dpr:1.1},
    standard:{detail:1,motes:18,particles:.65,dpr:1.75},
    high:{detail:2,motes:42,particles:1,dpr:2}
  };
  const systemMotion=window.matchMedia('(prefers-reduced-motion: reduce)');
  const reducedMotion=()=>systemMotion.matches||document.body.classList.contains('pref-reduced-motion');
  const t=text=>window.EmberfallI18n?.t(text)??text;
  const quality=()=>levels[graphics.graphicsQuality];
  let graphics={graphicsQuality:'standard',atmosphere:true,renderScale:1};
  let landscape=null,arena=null;
  const scenery=new Map();
  const battleScene=document.querySelector('.battle-scene');
  const heroName=battleScene.querySelector('.fighter-name');
  const enemyName=document.getElementById('enemyName');
  function readGraphics(value){
    if(!value)try{value=JSON.parse(localStorage.getItem('emberfall-ui-prefs-v1')||'{}');}catch(_){}
    const graphicsQuality=['low','standard','high'].includes(value?.graphicsQuality)?value.graphicsQuality:'standard';
    const scale=Number(value?.renderScale);
    return {graphicsQuality,atmosphere:value?.atmosphere!==false,renderScale:[.75,1,1.25].includes(scale)?scale:1};
  }
  graphics=readGraphics();

  const palettes={
    grass:{sky:'#224352',far:'#567977',ground:'#455c40',path:'#927757',water:'#275461',accent:'#ecc382',fog:'#afd0c4'},
    forest:{sky:'#102b32',far:'#28514c',ground:'#304b3b',path:'#776449',water:'#1d454a',accent:'#a9d086',fog:'#a0c2ad'},
    city:{sky:'#202635',far:'#343b48',ground:'#54585d',path:'#786d5d',water:'#314653',accent:'#e7bb74',fog:'#c7ccd5'},
    dungeon:{sky:'#0b0d14',far:'#171925',ground:'#2b2d35',path:'#4c4850',water:'#172938',accent:'#a884ff',fog:'#82769b'},
    highland:{sky:'#25303a',far:'#3b493f',ground:'#56604d',path:'#806f51',water:'#38505a',accent:'#efcb83',fog:'#c8d1c6'},
    marsh:{sky:'#10201f',far:'#1c3430',ground:'#344b40',path:'#5c5d49',water:'#244845',accent:'#73e0c2',fog:'#7faaa0'},
    mountainCity:{sky:'#222b37',far:'#433c41',ground:'#535454',path:'#786754',water:'#334655',accent:'#ffb867',fog:'#af9b87'},
    mine:{sky:'#100e0e',far:'#211b19',ground:'#352f2a',path:'#53463b',water:'#1d3036',accent:'#f0a05f',fog:'#8e7869'},
    desert:{sky:'#5e4938',far:'#846345',ground:'#9b774b',path:'#b59469',water:'#46636b',accent:'#ffd38a',fog:'#d7b990'},
    desertCity:{sky:'#414759',far:'#84624b',ground:'#9d7650',path:'#a18a68',water:'#37616b',accent:'#ffcf80',fog:'#dbc7a3'},
    oasis:{sky:'#244651',far:'#588580',ground:'#627145',path:'#a78a5e',water:'#276b71',accent:'#f6cf78',fog:'#aed0b0'},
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
    if(state.error)return;
    const w=Math.max(1,canvas.clientWidth||screen.clientWidth);
    const h=Math.max(1,canvas.clientHeight||screen.clientHeight);
    const dpr=Math.min(window.devicePixelRatio||1,quality().dpr)*graphics.renderScale;
    if(w===state.w&&h===state.h&&dpr===state.dpr&&canvas.width===Math.round(w*dpr))return;
    Object.assign(state,{w,h,dpr});
    canvas.width=Math.max(1,Math.round(w*dpr));
    canvas.height=Math.max(1,Math.round(h*dpr));
    display.imageSmoothingEnabled=true;
    landscape=null;
    arena=null;
    scenery.clear();
  }
  function updateGraphics(value){
    const next=readGraphics(value);
    if(next.graphicsQuality!==graphics.graphicsQuality){
      landscape=null;
      arena=null;
      scenery.clear();
    }
    graphics=next;
    resize();
  }
  window.addEventListener('emberfall:preferences',event=>updateGraphics(event.detail?.prefs||event.detail));
  window.addEventListener('storage',event=>{
    if(event.key==='emberfall-ui-prefs-v1'||event.key===null)updateGraphics();
  });
  // The body carries the UI toggles. Refresh the persisted graphics options on
  // settings changes even in an earlier shell that has no preference event.
  document.addEventListener('change',event=>{
    if(event.target.closest?.('#settingsScreen')) updateGraphics();
  });
  window.addEventListener('resize',resize);
  const observer=typeof ResizeObserver==='function'?new ResizeObserver(resize):null;
  observer?.observe(screen);
  resize();

  function hash(x,y,z=0){const n=Math.sin(x*12.9898+y*78.233+z*37.719)*43758.5453;return n-Math.floor(n);}
  function rgba(hex,a){if(!hex||hex[0]!=='#')return `rgba(255,210,150,${a})`;const c=hex.slice(1),r=parseInt(c.slice(0,2),16),g=parseInt(c.slice(2,4),16),b=parseInt(c.slice(4,6),16);return `rgba(${r},${g},${b},${a})`;}
  function roundRect(c,x,y,w,h,r){r=Math.min(r,w/2,h/2);c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath();}
  function poly(fill,...points){
    ctx.fillStyle=fill;
    ctx.beginPath();
    ctx.moveTo(points[0],points[1]);
    for(let i=2;i<points.length;i+=2)ctx.lineTo(points[i],points[i+1]);
    ctx.closePath();
    ctx.fill();
  }
  function oval(fill,x,y,rx,ry,angle=0){
    ctx.fillStyle=fill;
    ctx.beginPath();
    ctx.ellipse(x,y,rx,ry,angle,0,TAU);
    ctx.fill();
  }
  function gradient(x1,y1,x2,y2,...stops){
    const g=ctx.createLinearGradient(x1,y1,x2,y2);
    stops.forEach(([at,color])=>g.addColorStop(at,color));
    return g;
  }
  function pixelShade(x1,y1,x2,y2,...stops){
    const g=ctx.createLinearGradient(x1,y1,x2,y2);
    for(let i=1;i<stops.length;i++){
      const edge=(stops[i-1][0]+stops[i][0])*.5;
      g.addColorStop(edge,stops[i-1][1]);
      g.addColorStop(edge,stops[i][1]);
    }
    return g;
  }
  function paintedLayer(w,h,scale,paint){
    const layer=document.createElement('canvas');
    layer.width=Math.ceil(w*scale);
    layer.height=Math.ceil(h*scale);
    const target=layer.getContext('2d');
    if(!target)throw new Error('Unable to allocate the painting surface.');
    const previous=ctx;
    ctx=target;
    try{
      ctx.setTransform(scale,0,0,scale,0,0);
      paint();
    }finally{ctx=previous;}
    return layer;
  }
  function drawPixelLayer(layer,...rect){
    ctx.save();
    ctx.imageSmoothingEnabled=false;
    ctx.drawImage(layer,...rect);
    ctx.restore();
  }
  function drawPixelSprite(x,y,size,paint){
    if(!spriteContext)throw new Error('Unable to allocate the sprite surface.');
    // Use a shared, local surface so depth-sorted actors can interleave with full-resolution scenery.
    const pixel=size>76?3:2;
    const marginX=Math.ceil(size*1.12/pixel);
    const marginTop=Math.ceil(size*1.36/pixel);
    const width=marginX*2,height=marginTop+Math.ceil(size*.36/pixel);
    if(spriteLayer.width<width)spriteLayer.width=width;
    if(spriteLayer.height<height)spriteLayer.height=height;
    spriteContext.setTransform(1,0,0,1,0,0);
    spriteContext.clearRect(0,0,width,height);
    spriteContext.setTransform(1/pixel,0,0,1/pixel,marginX,marginTop);
    const previous=ctx;
    ctx=spriteContext;
    ctx.save();
    try{paint();}
    finally{ctx.restore();ctx=previous;}
    const left=Math.round(x/pixel)*pixel-marginX*pixel;
    const top=Math.round(y/pixel)*pixel-marginTop*pixel;
    drawPixelLayer(spriteLayer,0,0,width,height,left,top,width*pixel,height*pixel);
  }
  function pixelShadow(x,y,rx,ry){
    oval('rgba(9,12,17,.36)',x,y,rx,ry);
    oval('rgba(9,12,17,.40)',x,y,rx*.72,ry*.57);
  }

  function metrics(s){
    const map=s?.locationData?.map||[];const rows=Math.max(1,map.length),cols=Math.max(1,map[0]?.length||16);
    const tile=clamp(Math.max(48,Math.min(state.w/Math.min(cols,12),state.h/Math.min(rows,8.4))),52,90);
    return{map,rows,cols,tile,worldW:cols*tile,worldH:rows*tile};
  }

  function sync(s,dt,m){
    const x=s.player?.x||0,y=s.player?.y||0;
    const jump=state.lastLocation!==s.location||Math.abs(state.heroX-x)+Math.abs(state.heroY-y)>4||reducedMotion();
    if(state.lastLocation!==s.location){
      state.lastLocation=s.location;
      scenery.clear();
    }
    state.heroX=jump?x:damp(state.heroX,x,15,dt);
    state.heroY=jump?y:damp(state.heroY,y,15,dt);
    const facing=s.player?.facing||'down',lookX=facing==='left'?-m.tile*.34:facing==='right'?m.tile*.34:0,lookY=facing==='up'?-m.tile*.24:facing==='down'?m.tile*.24:0;
    const tx=(state.heroX+.5)*m.tile-state.w*.5+lookX,ty=(state.heroY+.55)*m.tile-state.h*.5+lookY;
    const cameraX=m.worldW<state.w?(m.worldW-state.w)/2:clamp(tx,0,m.worldW-state.w);
    const cameraY=m.worldH<state.h?(m.worldH-state.h)/2:clamp(ty,0,m.worldH-state.h);
    state.camX=jump?cameraX:damp(state.camX,cameraX,10,dt);
    state.camY=jump?cameraY:damp(state.camY,cameraY,10,dt);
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
    if(ch==='L')return'#7c251f';
    if(ch==='I')return'#78a9bd';
    if(ch==='N')return'#aabec5';
    if(ch==='H')return'#66503a';
    if(ch==='S'&&['desert','oasis','desertCity'].includes(biome))return p.ground;
    if(['P','C','D','S'].includes(ch))return p.path;
    return p.ground;
  }
  function drawTerrain(s,p,m){
    const mapKey=`${s.location}|${m.tile}|${m.map.join('/')}`;
    if(landscape?.key!==mapKey){
      const layer=paintedLayer(m.worldW,m.worldH,state.dpr,()=>paintTerrain(s,p,m));
      landscape={key:mapKey,layer};
    }
    ctx.drawImage(landscape.layer,-state.camX,-state.camY,m.worldW,m.worldH);
  }

  function paintTerrain(s,p,m){
    const {map,tile,worldW,worldH}=m;
    const detail=quality().detail;
    const biome=s.locationData?.biome;
    const dark=solidWallBiome(s);
    const get=(x,y)=>map[y]?.[x];
    ctx.fillStyle=p.ground;
    ctx.fillRect(0,0,worldW,worldH);
    // Blend broad strokes across tile boundaries before adding trails and water.
    for(let i=0;i<m.rows*m.cols*.9;i++){
      const x=hash(i,2)*worldW,y=hash(i,3)*worldH;
      const spread=tile*(.65+hash(i,4)*1.5);
      const brush=ctx.createRadialGradient(x,y,0,x,y,spread);
      brush.addColorStop(0,rgba(i%2?p.fog:'#101b17',.13+hash(i,7)*.12));
      brush.addColorStop(1,'rgba(0,0,0,0)');
      oval(brush,x,y,spread,spread*.72,.22);
    }
    for(let y=0;y<m.rows;y++)for(let x=0;x<m.cols;x++){
      const ch=get(x,y),base=tileColor(s,ch,p),px=x*tile,py=y*tile;
      const n=hash(x,y,7),wet=ch==='W'&&!dark;
      ctx.save();
      ctx.translate(px,py);
      ctx.scale(tile,tile);
      if(ch==='P'){
        const connections=[[0,-1,.5,0],[-1,0,0,.5],[1,0,1,.5],[0,1,.5,1]];
        ctx.strokeStyle=base;
        ctx.lineWidth=.76;
        ctx.lineCap='round';
        ctx.beginPath();
        for(const [dx,dy,ex,ey] of connections){
          const other=get(x+dx,y+dy);
          if(other===undefined||['P','H','C','D'].includes(other)){
            ctx.moveTo(.5,.5);
            ctx.lineTo(ex,ey);
          }
        }
        ctx.stroke();
        oval(base,.5,.5,.383,.383);
      }else if(base!==p.ground){
        ctx.fillStyle=base;
        ctx.fillRect(0,0,1.01,1.01);
      }
      if(wet){
        const cloud=biome==='sky';
        oval(rgba(p.fog,cloud?.31:.12),.57,.26,.58,.22,-.14);
        ctx.strokeStyle=rgba(cloud?'#eef8ff':p.fog,.34);
        ctx.lineWidth=.018;
        ctx.lineCap='round';
        for(let k=0;k<detail+2;k++){
          const length=.15+hash(k,x,y)*.45;
          const xx=.1+hash(k,y,x)*(.80-length),yy=.2+k*.18;
          ctx.beginPath();
          ctx.moveTo(xx,yy);
          ctx.quadraticCurveTo(xx+length*.5,yy-.035,xx+length,yy);
          ctx.stroke();
        }
        ctx.strokeStyle=rgba(p.fog,.68);
        ctx.lineWidth=.031;
        for(const [dx,dy,ax,ay,bx,by] of [[0,-1,0,0,1,0],[-1,0,0,0,0,1],[1,0,1,0,1,1],[0,1,0,1,1,1]]){
          if(!get(x+dx,y+dy)||get(x+dx,y+dy)==='W')continue;
          ctx.beginPath();
          ctx.moveTo(ax,ay);
          ctx.quadraticCurveTo((ax+bx)/2-.03*dy,(ay+by)/2-.03*dx,bx,by);
          ctx.stroke();
        }
      }else if(ch==='C'||ch==='D'){
        for(let row=0;row<3;row++)for(let col=-1;col<3;col++){
          const left=col*.36+((row+y)%2)*.18;
          const top=row/3;
          const shade=hash(x*3+col,y*3+row);
          const start=Math.max(.01,left),end=Math.min(left+.345,.99);
          if(end<=start)continue;
          ctx.fillStyle=rgba(shade>.52?p.fog:'#131b20',.09+shade*.11);
          roundRect(ctx,start,top+.017,end-start,.298,.034);
          ctx.fill();
        }
      }else if(ch==='H'){
        for(let k=0;k<6;k++){
          ctx.fillStyle=rgba(k%2?'#f3d39e':'#171014',.15);
          ctx.fillRect(0,k/6,1,.14);
        }
        ctx.fillStyle=rgba('#261d20',.70);
        ctx.fillRect(0,0,.05,1);
        ctx.fillRect(.95,0,.05,1);
      }else if(ch==='L'||ch==='I'){
        const lava=ch==='L';
        const light=lava?'#ffc977':'#deeff5';
        oval(rgba(light,.18),.49,.45,.46,.16,.45);
        ctx.strokeStyle=rgba(light,.55);
        ctx.lineWidth=lava?.029:.014;
        ctx.beginPath();
        ctx.moveTo(.08,n*.5);
        ctx.lineTo(.35,.52);
        ctx.lineTo(.49,.43);
        ctx.lineTo(.88,.44+n*.35);
        ctx.stroke();
      }
      if(ch!=='W'&&ch!=='L'){
        for(let k=0;k<3+detail*6;k++){
          const fx=hash(x*19+k,y,1),fy=hash(x,y*17+k,4),seed=hash(x+y,k,3);
          const shade=seed>.54?p.fog:'#192c26';
          oval(rgba(shade,.09+seed*.13),fx,fy,.015+seed*.074,.008+seed*.017,seed-.5);
        }
      }
      ctx.restore();
    }
  }

  function shadow(x,y,rx,ry,a=.32){ctx.save();ctx.translate(x,y);ctx.scale(1,ry/rx);const g=ctx.createRadialGradient(0,0,0,0,0,rx);g.addColorStop(0,`rgba(0,0,0,${a})`);g.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,0,rx,0,TAU);ctx.fill();ctx.restore();}
  function drawTree(x,y,z,p,seed,biome){
    const variant=hash(seed,1);
    shadow(x+z*.12,y+z*.02,z*.58,z*.19,.50);
    ctx.save();
    ctx.translate(x,y);
    ctx.scale(z,z);
    const bark=gradient(-.12,0,.13,0,[0,'#231d18'],[.42,'#71553b'],[1,'#362c20']);
    poly(bark,-.18,.07,-.08,-.10,-.035,-.65,.046,-.71,.084,-.11,.185,.06,.068,.025,-.037,.046);
    const pale=biome==='snow',dry=['oasis','desert','desertCity'].includes(biome);
    const dark=dry?'#394525':pale?'#244454':'#182e25';
    const mid=dry?'#617043':pale?'#5b8090':'#3a5c3d';
    const light=dry?'#95a562':pale?'#e7f3f6':biome==='grass'?'#849654':'#759961';
    if(dry||pale){
      const leaves=gradient(-.35,-.90,.36,-.32,[0,light],[.65,mid],[1,dark]);
      if(pale){
        for(let i=0;i<4;i++){
          const top=-1+i*.17,w=.19+i*.063;
          poly(leaves,0,top,-w,top+.40,-w*.43,top+.36,0,top+.42,w*.58,top+.37,w,top+.42);
        }
      }else{
        for(const direction of [-1,1])for(let i=0;i<4;i++){
          ctx.save();ctx.scale(direction,1);ctx.translate(0,-.70);
          ctx.rotate(-.56+i*.37);
          poly(leaves,-.03,.035,.1,-.085,.26,-.060,.44,.07,.29,.033,.23,.085,.109,.027);
          ctx.restore();
        }
      }
    }else{
      for(let i=0;i<5;i++){
        const xx=(i-2)*.12+(variant-.5)*.11;
        const yy=-.50-Math.sin((i+1)/6*Math.PI)*.22+hash(seed,i)*.08;
        const r=.22+hash(seed,i,6)*.068;
        const leaves=gradient(xx-r,yy-r,xx+r,yy+r,[0,light],[.43,mid],[1,dark]);
        ctx.fillStyle=leaves;
        ctx.beginPath();
        for(let k=0;k<26;k++){
          const a=k/26*TAU,edge=r*(.86+hash(seed,k,i)*.25);
          const lx=xx+Math.cos(a)*edge,ly=yy+Math.sin(a)*edge*.85;
          if(k===0)ctx.moveTo(lx,ly);else ctx.lineTo(lx,ly);
        }
        ctx.closePath();
        ctx.fill();
        for(let k=0;k<quality().detail*13;k++){
          const a=hash(seed,k,i+3)*TAU,radius=hash(k,seed,i)*r*.88;
          const color=hash(k,i)>.45?light:dark;
          oval(rgba(color,.22),xx+Math.cos(a)*radius,yy+Math.sin(a)*radius*.76,.027,.012,-.37);
        }
      }
    }
    ctx.restore();
  }

  function drawRock(x,y,z,p,seed,biome){
    shadow(x,y+z*.02,z*.53,z*.14,.44);
    ctx.save();ctx.translate(x,y);ctx.scale(z,z);
    const tall=.45+hash(seed,5)*.27;
    const dark=gradient(-.37,-tall,.36,.12,[0,p.path],[1,'#141d26']);
    const facet=gradient(-.32,-tall,.30,-.23,[0,p.fog],[1,p.ground]);
    poly(dark,-.48,-.09,-.38,-tall*.61,-.22,-tall,.12,-tall*.94,.36,-tall*.58,.49,-.07,.19,.09,-.27,.09);
    poly(facet,-.38,-tall*.60,-.22,-tall,.12,-tall*.94,.36,-tall*.56,-.06,-tall*.40);
    poly(rgba(p.sky,.52),-.06,-tall*.40,.36,-tall*.56,.49,-.07,.19,.09);
    poly(rgba(p.fog,.30),-.39,-tall*.55,-.06,-tall*.39,-.13,.05,-.34,-.02);
    if(['iceCave','glass','snow','mine'].includes(biome)){
      poly(rgba(p.accent,.68),-.21,-tall*.86,-.16,-tall*.59,-.069,-tall*.49,-.163,-.04,-.123,-tall*.45,-.22,-tall*.59);
    }
    ctx.restore();
  }

  function drawBuilding(x,y,z,p,seed,biome){
    const winter=biome==='snow',desert=biome==='desertCity'||biome==='oasis';
    const roof=desert?'#ad7956':winter?'#c2d8e0':biome==='starCity'?'#657597':'#754b42';
    const wall=desert?'#ba9672':biome==='mountainCity'?'#88817d':'#9d967b';
    const tall=desert||biome==='city'||biome==='starCity';
    const yRoof=tall?-.81:-.71;
    shadow(x+z*.15,y,z*.64,z*.21,.55);
    ctx.save();ctx.translate(x,y);ctx.scale(z,z);
    const front=gradient(-.45,-.56,.44,.1,[0,wall],[.35,'#6d6556'],[1,'#363a35']);
    poly(front,-.43,-.53,.33,-.53,.33,.03,-.43,.03);
    poly('#403f40',.33,-.53,.50,-.66,.50,-.08,.33,.03);
    poly('#312c2e',-.50,-.51,-.14,yRoof,.29,yRoof,.53,-.64,.42,-.51);
    const tiles=gradient(-.37,yRoof,.22,-.46,[0,roof],[1,'#373137']);
    if(desert){
      poly(tiles,-.47,-.56,-.32,-.73,.48,-.73,.37,-.57,.37,-.52,-.47,-.52);
      poly(rgba('#e2a776',.60),-.47,-.56,-.31,-.73,.49,-.73,.37,-.56);
      oval(roof,-.05,-.74,.23,.21);
      oval(rgba('#f3bb75',.44),-.11,-.81,.095,.12,-.45);
    }else{
      poly(tiles,-.51,-.51,-.16,yRoof,.31,yRoof,.47,-.51);
      poly(rgba('#e1dbcd',.32),-.19,yRoof,.34,yRoof,.48,-.65,.31,yRoof+.045,-.14,yRoof+.045);
      for(let row=1;row<=quality().detail+1;row++){
        const step=row/(quality().detail+2), yy=yRoof+(-.51-yRoof)*step;
        ctx.fillStyle=rgba('#1e171b',.34);
        ctx.fillRect(-.16-.34*step,yy,.47+.48*step,.012);
      }
    }
    if(hash(seed,6)>.35&&!desert){
      poly('#6b5d51',.17,yRoof+.12,.17,yRoof-.11,.285,yRoof-.14,.285,yRoof+.11);
      poly('#342c2f',.153,yRoof-.115,.264,yRoof-.156,.31,yRoof-.135,.20,yRoof-.09);
    }
    for(const xx of [-.31,.09]){
      const gloss=gradient(xx,-.43,xx+.08,-.24,[0,'#ffe1a0'],[1,'#a35632']);
      ctx.fillStyle='#29272a';
      roundRect(ctx,xx-.032,-.42,.161,.212,.045);
      ctx.fill();
      ctx.fillStyle=gloss;
      ctx.fillRect(xx,-.386,.097,.132);
      ctx.fillStyle='#614643';
      ctx.fillRect(xx+.043,-.386,.011,.132);
      ctx.fillRect(xx,-.324,.097,.011);
    }
    poly('#27262b',-.09,.03,-.09,-.24,-.015,-.29,.048,-.24,.048,.03);
    ctx.fillStyle=rgba(p.accent,.82);ctx.fillRect(.021,-.10,.011,.013);
    ctx.restore();
  }

  function drawProp(type,x,y,z,p,time){
    const prop=String(type||'').toLowerCase();
    if(prop.includes('tree'))return drawTree(x,y,z,p,1);
    if(prop.includes('rock')||prop.includes('ore'))return drawRock(x,y,z,p,prop.length);
    if(prop==='bridge')return;
    shadow(x,y+z*.06,z*.37,z*.10,.34);
    ctx.save();ctx.translate(x,y);ctx.scale(z,z);
    if(/brazier|flame|fire|forge|lamp/.test(prop)){
      const lamp=prop==='lamp',tip=lamp?-.70:-.39;
      if(graphics.atmosphere){
        const glow=ctx.createRadialGradient(0,tip,0,0,tip,.48);
        glow.addColorStop(0,rgba(p.accent,.31));glow.addColorStop(1,rgba(p.accent,0));
        oval(glow,0,tip,.48,.48);
      }
      poly('#332e2b',-.15,.04,-.039,-.05,-.037,tip+.10,.045,tip+.10,.050,-.044,.15,.04);
      oval('#906749',0,tip+.09,.15,.062);
      if(lamp)poly('#775940',-.12,tip-.047,0,tip-.18,.12,tip-.047);
      const flame=gradient(0,tip-.15,0,tip+.1,[0,'#f38548'],[1,'#fff2ad']);
      const flicker=Math.sin(time*8)*.041;
      poly(flame,-.08,tip+.08,-.064,tip-.032,flicker,tip-.14,.084,tip+.048,.039,tip+.096);
    }else if(/crystal|obelisk|mirror|statue/.test(prop)){
      oval('#384551',0,.015,.32,.10);
      for(const [xx,yy,wide] of [[-.15,-.38,.11],[.04,-.63,.13],[.15,-.31,.10]]){
        poly(rgba(p.accent,.71),xx-wide,-.04,xx-wide,yy*.65,xx,yy,xx+wide,yy*.7,xx+wide,-.045);
        poly(rgba('#eafaff',.36),xx,yy,xx+wide,yy*.7,xx+wide,-.045,xx,-.04);
      }
    }else if(/well|fountain|spring/.test(prop)){
      oval('#333b43',0,-.10,.35,.21);
      oval('#a0aa9a',0,-.14,.35,.19);
      oval('#325762',0,-.14,.274,.13);
      oval(rgba('#b0dbdf',.55),-.055,-.14,.18,.033,-.17);
      if(prop!=='hotspring'){
        ctx.fillStyle='#66756f';ctx.fillRect(-.046,-.36,.09,.22);
        oval('#b0b4a0',0,-.36,.157,.07);
        oval('#709b9e',0,-.375,.11,.039);
      }
    }else if(/flowers|mushroom|wheat/.test(prop)){
      const accent=prop==='mushrooms'?'#e8846c':p.accent;
      for(let i=0;i<7;i++){
        const xx=(i-3)*.078,yy=-.10-hash(i,4)*.16;
        poly('#709672',xx-.015,.02,xx-.024,yy+.065,xx+.022,yy,xx+.003,.01);
        oval(accent,xx,yy,.058,.035,-.4);
        oval('#decc9d',xx-.017,yy-.008,.023,.012);
      }
    }else if(/sign|banner|bell|telescope|totem/.test(prop)){
      poly('#45322c',-.035,.03,-.033,-.54,.041,-.58,.047,.02);
      poly('#a07951',-.32,-.50,.17,-.55,.30,-.42,.18,-.31,-.32,-.34);
      poly(rgba(p.accent,.42),-.29,-.48,.16,-.53,.25,-.42,.16,-.47,-.29,-.41);
    }else{
      poly('#44372c',-.30,.01,-.30,-.20,.25,-.21,.28,.01);
      poly('#876643',-.35,-.21,-.18,-.29,.28,-.29,.35,-.20);
      ctx.fillStyle='#a89065';ctx.fillRect(-.26,-.169,.50,.012);
    }
    ctx.restore();
  }

  function drawChest2d(x,y,z){
    pixelShadow(x,y+z*.10,z*.33,z*.09);
    poly('#22191b',x-z*.34,y-z*.26,x-z*.26,y-z*.38,x+z*.24,y-z*.38,x+z*.33,y-z*.27,x+z*.33,y+z*.07,x-z*.34,y+z*.07);
    poly('#b98542',x-z*.29,y-z*.25,x-z*.24,y-z*.33,x+z*.22,y-z*.33,x+z*.29,y-z*.25);
    ctx.fillStyle='#714127';ctx.fillRect(x-z*.29,y-z*.24,z*.58,z*.26);
    ctx.fillStyle='#a16737';ctx.fillRect(x-z*.29,y-z*.24,z*.58,z*.11);
    ctx.fillStyle='#ddb465';
    for(const offset of [-.24,.17])ctx.fillRect(x+z*offset,y-z*.32,z*.065,z*.32);
    ctx.fillRect(x-z*.055,y-z*.16,z*.11,z*.12);
    ctx.fillStyle='#31221b';ctx.fillRect(x-z*.022,y-z*.12,z*.044,z*.045);
  }
  function drawNode2d(node,x,y,z,p,time){const t=String(node?.type||'').toLowerCase();pixelShadow(x,y+z*.12,z*.22,z*.06);ctx.save();const pulse=.72+Math.sin(time*4)*.16;
    if(t==='herb'){ctx.strokeStyle='#65be7c';ctx.lineWidth=z*.045;for(const dx of [-.10,0,.10]){ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(x+z*dx,y-z*.20,x+z*dx*1.5,y-z*.38);ctx.stroke();}}
    else if(t.includes('ore')||t.includes('crystal')){ctx.fillStyle='#78d8ee';ctx.globalAlpha=pulse;for(const dx of [-.13,0,.14]){ctx.beginPath();ctx.moveTo(x+z*dx,y);ctx.lineTo(x+z*(dx+.08),y-z*(.25+Math.abs(dx)));ctx.lineTo(x+z*(dx+.15),y);ctx.closePath();ctx.fill();}}
    else if(t==='lore'){ctx.fillStyle='#8d78a8';roundRect(ctx,x-z*.20,y-z*.40,z*.40,z*.42,z*.04);ctx.fill();ctx.strokeStyle='#e1c5ff';ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(x,y-z*.20,z*.08,0,TAU);ctx.stroke();}
    else if(t==='encounter'){
      oval('#322b26',x,y+z*.035,z*.25,z*.077);
      ctx.strokeStyle=rgba('#ffd78c',.86);
      ctx.lineWidth=2;
      ctx.beginPath();ctx.ellipse(x,y+z*.018,z*.26,z*.086,0,0,TAU);ctx.stroke();
      const cy=y-z*.25;
      poly('#3a2b27',x,cy-z*.28,x+z*.19,cy,x,cy+z*.24,x-z*.19,cy);
      poly(rgba('#ffcf81',pulse+.10),x,cy-z*.237,x+z*.15,cy,x,cy+z*.194,x-z*.15,cy);
      poly('#fff5d9',x,cy-z*.117,x+z*.05,cy,x,cy+z*.093,x-z*.05,cy);
    }else {ctx.strokeStyle=p.accent;ctx.lineWidth=2;ctx.globalAlpha=pulse;ctx.beginPath();ctx.arc(x,y-z*.18,z*.19,0,TAU);ctx.stroke();ctx.beginPath();ctx.moveTo(x,y-z*.42);ctx.lineTo(x+z*.18,y-z*.08);ctx.lineTo(x-z*.18,y-z*.08);ctx.closePath();ctx.stroke();}
    ctx.restore();}
  function drawShrine2d(x,y,z,time){
    pixelShadow(x,y+z*.14,z*.30,z*.08);
    ctx.fillStyle='#43475a';ctx.fillRect(x-z*.13,y-z*.33,z*.26,z*.35);
    ctx.fillStyle='#8c9baa';ctx.fillRect(x-z*.20,y,z*.40,z*.08);
    const cy=y-z*(.45+Math.sin(time*3)*.04);
    poly('#2c5977',x,cy-z*.26,x+z*.14,cy,x,cy+z*.20,x-z*.14,cy);
    poly('#6bc5df',x,cy-z*.20,x+z*.09,cy,x,cy+z*.15,x-z*.09,cy);
    ctx.fillStyle='#d2f5f5';ctx.fillRect(x-z*.026,cy-z*.07,z*.052,z*.087);
  }
  function drawExit2d(exit,x,y,z,time){
    const open=exit?.unlocked,col=open?'#a3eced':'#fec09b';
    const pulse=1+Math.sin(time*4)*.04;
    ctx.save();
    oval('#202e31',x,y,z*.33,z*.15);
    ctx.strokeStyle=rgba(col,.90);
    ctx.lineWidth=2;
    ctx.beginPath();ctx.ellipse(x,y,z*.33*pulse,z*.15*pulse,0,0,TAU);ctx.stroke();
    if(open){
      poly(col,x-z*.15,y-z*.10,x,y-z*.22,x+z*.15,y-z*.10,x+z*.12,y-z*.05,x,y-z*.15,x-z*.12,y-z*.05);
    }else{
      roundRect(ctx,x-z*.07,y-z*.145,z*.14,z*.12,z*.025);ctx.stroke();
      ctx.fillStyle=col;ctx.fillRect(x-z*.105,y-z*.086,z*.21,z*.117);
    }
    ctx.restore();
  }

  function drawHumanoid(x,y,z,colors,time,action,hero=false){
    drawPixelSprite(x,y,z,()=>paintHumanoid(z,colors,time,action,hero));
  }
  function paintHumanoid(z,colors,time,action,hero){
    const [hair='#2d3646',skin='#d2a179',cloth='#526a85',trim='#82c7ef']=colors||[];
    const pulse=actionPulse(action);
    const lunge=action?.type==='dodge'?-.38:['attack','skill1','skill2','weaponTechnique','burst','execute'].includes(action?.type)?.38:0;
    const xx=z*lunge*pulse,bob=Math.sin(time*3)*z*.011;
    pixelShadow(xx,z*.10,z*.41,z*.11);
    ctx.save();
    ctx.translate(xx,bob-pulse*z*.028);
    ctx.scale(z,z);
    if(hero){
      ctx.strokeStyle=rgba(trim,.84);
      ctx.lineWidth=.030;
      ctx.beginPath();ctx.ellipse(0,.08,.29,.084,0,0,TAU);ctx.stroke();
    }
    const cape=pixelShade(-.30,-.68,.34,.12,[0,cloth],[.48,hair],[1,'#1b252b']);
    poly('#202329',-.18,-.25,-.03,-.26,-.042,.031,-.08,.091,-.24,.091,-.24,.045,-.155,.015);
    poly('#283138',.025,-.24,.161,-.23,.158,.026,.234,.052,.230,.089,.086,.09);
    poly(cape,-.26,-.65,-.04,-.73,.235,-.61,.248,-.36,.369,.060,.058,-.013,-.085,.041,-.353,.063,-.272,-.24);
    poly(rgba(trim,.29),-.275,-.600,-.245,-.55,-.255,-.35,-.352,.049,-.371,.065,-.318,-.23);
    const armor=pixelShade(-.25,-.62,.28,-.14,[0,trim],[.24,cloth],[.62,hair],[1,'#1d242b']);
    poly(armor,-.218,-.57,-.12,-.617,.11,-.61,.244,-.55,.154,-.343,.147,-.208,-.172,-.211,-.15,-.35);
    poly(pixelShade(-.20,-.55,.21,-.32,[0,cloth],[1,'#31373a']),-.220,-.573,-.14,-.53,-.167,-.359,-.246,-.243,-.309,-.26,-.297,-.424);
    poly(armor,.167,-.576,.26,-.54,.307,-.39,.252,-.235,.175,-.257,.208,-.42);
    poly(rgba(trim,.72),-.216,-.55,-.179,-.531,-.214,-.428,-.252,-.415,-.262,-.449);
    poly('#3f2b24',-.178,-.292,.155,-.313,.15,-.244,-.174,-.228);
    poly('#bf9860',-.041,-.299,.025,-.303,.040,-.244,-.04,-.239);
    poly('#3f2b24',-.018,-.283,.007,-.286,.011,-.262,-.018,-.260);
    const face=pixelShade(-.1,-.82,.15,-.66,[0,'#f6d9a3'],[.55,skin],[1,'#795344']);
    poly(hair,-.17,-.79,-.17,-.91,-.087,-.99,.077,-.978,.16,-.884,.141,-.696,-.044,-.651);
    poly(face,-.096,-.863,.084,-.894,.128,-.799,.162,-.764,.122,-.745,.095,-.682,-.014,-.681,-.088,-.735);
    poly(pixelShade(-.155,-.93,.09,-.70,[0,'#d7b986'],[.23,hair],[1,'#211d20']),-.168,-.802,-.167,-.918,-.088,-.999,.067,-.985,.155,-.886,.087,-.853,.030,-.895,-.052,-.835,-.076,-.748,-.144,-.705);
    if(quality().detail>0){
      poly('#5f4640',.037,-.812,.103,-.822,.112,-.799,.047,-.788);
      poly(rgba('#f9e5bd',.54),.101,-.783,.147,-.764,.114,-.76);
      poly('#865e4c',.052,-.737,.112,-.741,.101,-.726,.058,-.724);
      poly(rgba('#ecdaac',.24),-.13,-.435,.104,-.479,.112,-.465,-.122,-.396);
      poly(rgba('#ecdaac',.17),-.114,-.382,.104,-.415,.107,-.400,-.113,-.354);
    }
    if(hero){
      ctx.save();ctx.translate(.264,-.24);ctx.rotate(.52+pulse*1.13);
      const steel=pixelShade(-.062,-.60,.07,-.07,[0,'#f7efd6'],[.51,trim],[1,'#8b969a']);
      poly('#171c25',-.063,-.114,-.059,-.46,0,-.60,.059,-.46,.064,-.116);
      poly(steel,-.040,-.134,-.042,-.456,0,-.568,.040,-.457,.041,-.137);
      poly('#fff4d7',-.005,-.155,-.005,-.473,0,-.568,.016,-.466,.015,-.155);
      poly('#aa8853',-.110,-.135,.108,-.135,.078,-.093,-.085,-.094);
      poly('#86634a',-.037,-.106,.041,-.105,.026,.064,-.026,.068);
      oval('#dfb77a',.00,.066,.052,.026);
      ctx.restore();
    }else{
      oval(trim,-.078,-.557,.036,.032,-.25);
    }
    ctx.restore();
  }

  function actionPulse(action){
    if(!action||reducedMotion())return 0;
    return Math.sin(clamp((performance.now()-action.at)/action.duration,0,1)*Math.PI);
  }

  function drawEnemy(e,x,y,z,time,action){
    drawPixelSprite(x,y,z,()=>paintEnemy(e,z,time,action));
  }
  function paintEnemy(e,z,time,action){
    const name=`${e?.type||''} ${e?.sprite||''}`.toLowerCase();
    const boss=!!e?.boss,elite=!!e?.elite||!!e?.elite2,scale=boss?1.13:1;
    const pulse=actionPulse(action);
    const xx=-pulse*z*.19;
    const slime=/slime|sludge/.test(name),bird=/harpy|roc|bat|bird/.test(name);
    const beast=/wolf|rat|wyrm|hydra|toad|crawler|beast|scarab/.test(name);
    const caster=/wraith|mage|wisp|shade|devourer/.test(name);
    const crystal=/prism|crystal|iceknight|glass|frost/.test(name);
    const earth=beast||slime;
    const body=crystal?'#65899b':earth?'#677847':caster?'#675a8f':'#826a60';
    const accent=crystal?'#c9eaff':earth?'#ddf3a7':caster?'#d3a8f6':'#ffc091';
    pixelShadow(xx,z*.09,z*(boss?.53:.40),z*.13);
    ctx.save();ctx.translate(xx,0);ctx.scale(z*scale,z*scale);
    if(boss||elite){
      ctx.strokeStyle=rgba(accent,.65);
      ctx.lineWidth=.020;
      ctx.beginPath();ctx.ellipse(0,.08,.46,.13,0,0,TAU);ctx.stroke();
    }
    const painted=pixelShade(-.41,-.81,.36,.14,[0,accent],[.40,body],[1,'#201b24']);
    const highlight=pixelShade(-.37,-.60,.22,.16,[0,rgba(accent,.71)],[1,rgba(body,.12)]);
    if(slime){
      ctx.fillStyle=pixelShade(0,-.60,0,.11,[0,'#9eaf66'],[.22,body],[.68,'#526340'],[1,'#29473b']);
      ctx.beginPath();ctx.moveTo(-.42,-.02);
      ctx.bezierCurveTo(-.53,-.12,-.29,-.21,-.26,-.49);
      ctx.bezierCurveTo(-.21,-.71,.21,-.69,.27,-.49);
      ctx.bezierCurveTo(.31,-.25,.50,-.14,.42,-.04);
      ctx.bezierCurveTo(.23,.10,-.26,.10,-.42,-.02);
      ctx.fill();
      oval(rgba(accent,.58),-.116,-.483,.115,.046,-.50);
      for(let i=0;i<5;i++){
        const px=(hash(i,1)-.5)*.60,py=-.19-hash(i,2)*.19;
        oval(rgba(accent,.28),px,py,.024+i*.006,.021+i*.005);
      }
      oval('#343d2a',-.127,-.30,.031,.035);oval('#343d2a',.076,-.28,.031,.035);
    }else if(bird){
      const wing=Math.sin(time*5)*.08+pulse*.14;
      for(const side of [-1,1]){
        ctx.save();ctx.scale(side,1);
        poly(painted,.016,-.43,.16,-.63,.65,-.74+wing,.51,-.49,.51,-.33,.35,-.41,.34,-.20,.23,-.33,.15,-.16,.06,-.23);
        for(let i=0;i<4;i++)poly(highlight,.13+i*.08,-.53+i*.006,.175+i*.092,-.57,.21+i*.10,-.41+wing,.16+i*.084,-.45);
        ctx.restore();
      }
      poly(painted,-.18,-.45,-.15,-.65,-.07,-.78,.096,-.76,.16,-.63,.14,-.38,.0,-.17,-.095,-.25);
      poly('#cca772',-.13,-.56,-.24,-.505,-.179,-.469,-.084,-.515);
      oval(accent,-.105,-.576,.032,.021);
    }else if(beast){
      const hydra=/hydra/.test(name),spider=/crawler|scarab/.test(name);
      const legs=spider?[-.34,-.17,.0,.16,.32]:[-.26,-.09,.17,.29];
      for(const px of legs)poly('#36372c',px-.074,-.15,px+.07,-.17,px+.034,-.011,px+.072,.058,px-.068,.057,px-.102,-.006);
      poly(painted,-.40,-.18,-.32,-.43,-.14,-.50,.25,-.43,.40,-.31,.49,-.49,.54,-.41,.47,-.21,.29,-.09,-.29,-.049);
      const necks=hydra?[[-.24,-.75],[-.10,-.91],[.15,-.70]]:[[-.29,-.45]];
      for(const [px,py] of necks){
        if(hydra)poly(painted,px,py+.04,px+.10,py+.06,px+.22,-.32,px-.03,-.20,px+.01,-.45);
        poly(painted,px-.24,py+.17,px-.16,py+.06,px-.15,py-.11,px-.055,py-.054,px+.057,py-.12,px+.10,py+.006,px+.13,py+.14,px-.01,py+.24,px-.22,py+.225);
        poly('#242d28',px-.23,py+.157,px-.111,py+.173,px-.046,py+.205,px-.18,py+.23,px-.245,py+.205);
        oval(accent,px-.087,py+.069,.031,.020,-.26);
      }
      for(let i=0;i<quality().detail*5;i++){
        const px=hash(i,4)*.55-.16,py=-.13-hash(i,8)*.24;
        poly(highlight,px-.032,py+.042,px+.044,py-.092,px+.050,py-.035,px+.011,py+.044);
      }
    }else if(caster){
      const hem=Math.sin(time*2)*.021;
      poly(painted,-.43,.02+hem,-.27,-.22,-.30,-.51,-.19,-.68,-.045,-.90,.10,-.88,.25,-.68,.34,-.41,.25,-.27,.40,.01+hem,.167,-.08,.061,.06,-.081,-.09,-.205,.05);
      poly(rgba(accent,.40),-.23,-.52,-.175,-.43,-.20,-.20,-.36,-.013,-.26,-.26);
      poly('#1d1a29',-.16,-.67,-.059,-.81,.064,-.79,.139,-.65,.055,-.52,-.067,-.54);
      poly('#c5bac3',-.093,-.69,-.028,-.725,.060,-.713,.077,-.638,.039,-.576,-.031,-.579,-.080,-.622);
      oval('#433052',-.044,-.656,.029,.025);oval('#433052',.043,-.655,.028,.023);
      oval(accent,.341,-.382,.052,.044);
    }else{
      const spikes=boss?.17:.095;
      poly('#302a31',-.226,-.28,-.068,-.31,-.062,.08,-.28,.09,-.275,.013);
      poly('#302a31',.059,-.31,.227,-.29,.283,.035,.260,.088,.078,.075);
      poly(painted,-.263,-.53,-.141,-.71,.138,-.69,.274,-.56,.217,-.20,-.05,-.151,-.23,-.221);
      poly(painted,-.31,-.68,-.33-spikes,-.51,-.302,-.28,-.257,-.213,-.173,-.31,-.17,-.653);
      poly(painted,.233,-.650,.32+spikes,-.547,.414,-.35,.286,-.274,.19,-.40,.168,-.67);
      poly('#30313a',-.16,-.738,-.19,-.899,-.102,-.973,.112,-.948,.177,-.869,.12,-.713);
      poly(highlight,-.137,-.861,-.087,-.951,.096,-.926,.134,-.837,.058,-.742,-.106,-.757);
      poly('#312b35',-.12,-.851,.128,-.845,.102,-.802,-.128,-.808);
      poly(accent,-.08,-.842,.095,-.834,.085,-.823,-.081,-.825);
      poly(highlight,-.232,-.547,-.16,-.308,.15,-.323,.245,-.530,.092,-.427,-.076,-.407);
      if(boss)poly(accent,-.163,-.906,-.204,-1.10,-.073,-.978,.0,-1.115,.060,-.97,.193,-1.039,.148,-.894);
    }
    ctx.restore();
  }

  function drawScenery(kind,x,y,z,p,variant,biome){
    const side=Math.ceil(z*1.75);
    const key=`${kind}|${variant}|${z}|${biome}`;
    if(!scenery.has(key)){
      const paint=()=>kind==='T'?drawTree(side*.5,side*.77,z,p,variant,biome):
        kind==='B'?drawBuilding(side*.5,side*.77,z,p,variant,biome):
          drawRock(side*.5,side*.77,z*.94,p,variant,biome);
      scenery.set(key,paintedLayer(side,side,state.dpr,paint));
    }
    ctx.drawImage(scenery.get(key),x-side*.5,y-side*.77,side,side);
  }

  function worldDrawables(s,p,m,time){
    const result=[],labels=[],wallBiome=solidWallBiome(s);
    const zone=s.locationData;
    function add(tileX,tileY,painter){
      const x=tileX*m.tile-state.camX,y=tileY*m.tile-state.camY;
      if(x<-m.tile||x>state.w+m.tile||y<-m.tile||y>state.h+m.tile)return;
      result.push({y,draw:()=>painter(x,y)});
    }
    function addSprite(tileX,tileY,size,paint){
      add(tileX,tileY,(x,y)=>drawPixelSprite(x,y,size,()=>paint(0,0,size)));
    }
    function mark(label,x,y,height,radius){
      if(!label||!s.player||Math.abs(x-s.player.x)+Math.abs(y-s.player.y)>radius)return;
      labels.push({label,x:(x+.5)*m.tile-state.camX,y:(y+height)*m.tile-state.camY});
    }
    for(let y=0;y<m.rows;y++)for(let x=0;x<m.cols;x++){
      const kind=m.map[y]?.[x];
      if(['T','B','M','R'].includes(kind)||(kind==='W'&&wallBiome)){
        add(x+.5,y+.83,(wx,wy)=>drawScenery(kind,wx,wy,m.tile,p,(x+y*3)%5,zone?.biome));
      }
    }
    for(const exit of zone?.exits||[]){
      add(exit.x+.5,exit.y+.61,(x,y)=>drawExit2d(exit,x,y,m.tile,time));
      mark(exit.label,exit.x,exit.y,.18,2);
    }
    for(const [i,decor] of (zone?.decor||[]).entries()){
      add(decor.x+.5,decor.y+.75,(x,y)=>drawProp(decor.type,x,y,m.tile*.72,p,time?time+i*.1:0));
    }
    const shrine=zone?.shrine;
    if(shrine)addSprite(shrine.x+.5,shrine.y+.80,m.tile*.85,(x,y,z)=>drawShrine2d(x,y,z,time));
    for(const chest of zone?.chests||[]){
      addSprite(chest.x+.5,chest.y+.79,m.tile*.85,drawChest2d);
    }
    for(const node of zone?.nodes||[]){
      addSprite(node.x+.5,node.y+.77,m.tile*.77,(x,y,z)=>drawNode2d(node,x,y,z,p,time));
      if(node.type==='encounter')mark(node.name,node.x,node.y,.20,2);
    }
    for(const npc of zone?.npcs||[]){
      add(npc.x+.5,npc.y+.82,(x,y)=>drawHumanoid(x,y,m.tile*.71,npc.colors,time,null));
      mark(npc.name,npc.x,npc.y,.09,1);
    }
    for(const enemy of zone?.enemies||[]){
      add(enemy.x+.5,enemy.y+.82,(x,y)=>drawEnemy(enemy,x,y,m.tile*.68,time,null));
    }
    add(state.heroX+.5,state.heroY+.84,(x,y)=>drawHumanoid(x,y,m.tile*.80,s.heroColors,time,null,true));
    result.sort((a,b)=>a.y-b.y).forEach(item=>item.draw());
    return labels;
  }

  function drawWorldLabels(labels){
    const large=document.body.classList.contains('pref-large-text');
    ctx.save();
    ctx.font=`${large?15:12}px system-ui, sans-serif`;
    ctx.textAlign='center';
    ctx.textBaseline='middle';
    for(const item of labels){
      if(item.x<0||item.x>state.w||item.y<-12||item.y>state.h)continue;
      const label=t(item.label),width=Math.min(state.w-10,ctx.measureText(label).width+16);
      if(width<=0)continue;
      const x=clamp(item.x,width*.5+4,state.w-width*.5-4),y=Math.max(16,item.y);
      roundRect(ctx,x-width*.5,y-11,width,22,5);
      ctx.fillStyle='#161f21';ctx.fill();ctx.strokeStyle='#b89862';ctx.lineWidth=1;ctx.stroke();
      ctx.fillStyle='#fff3d4';ctx.fillText(label,x,y,width-8);
    }
    ctx.restore();
  }

  function drawAtmosphere(s,p,time){
    if(!graphics.atmosphere)return;
    const count=quality().motes, {w,h}=state;
    const color=['citadel','core','mine'].includes(s.locationData?.biome)?'#ff8c58':p.fog;
    for(let i=0;i<count;i++){
      const x=(hash(i,2)*w+time*(4+i%6))%(w+30)-15;
      const y=(hash(i,5)*h+time*(2+i%3))%(h+30)-15;
      oval(rgba(color,.15+(i%4)*.03),x,y,.8+(i%3)*.6,.8+(i%3)*.6);
    }
    const shade=ctx.createRadialGradient(w*.5,h*.46,w*.2,w*.5,h*.48,Math.max(w*.72,h*.65));
    shade.addColorStop(0,'rgba(0,0,0,0)');
    shade.addColorStop(1,'rgba(0,0,0,.30)');
    ctx.fillStyle=shade;
    ctx.fillRect(0,0,w,h);
  }

  function drawWorld(s,dt,time){
    const p=palette(s),m=metrics(s);
    sync(s,dt,m);
    drawSky(s,p,time);
    drawTerrain(s,p,m);
    const labels=worldDrawables(s,p,m,time);
    drawAtmosphere(s,p,time);
    drawWorldLabels(labels);
  }

  function paintArena(s,p){
    const {w,h}=state;
    ctx.fillStyle=pixelShade(0,0,0,h*.52,[0,'#111521'],[.22,p.sky],[.50,p.far],[.79,p.sky],[1,'#141820']);
    ctx.fillRect(0,0,w,h);
    const biome=s.battleTools?.biome || s.locationData?.biome;
    const moonX=w*.21,moonY=h*.12,moonSize=Math.min(21,h*.047);
    oval(rgba(p.accent,.24),moonX,moonY,moonSize+6,moonSize+6);
    oval(rgba(p.accent,.79),moonX,moonY,moonSize,moonSize);
    for(let layer=0;layer<2;layer++){
      ctx.beginPath();ctx.moveTo(0,h);
      for(let i=0;i<=14;i++){
        ctx.lineTo(i*w/14,h*(.28+layer*.10-hash(i,layer,4)*.14));
      }
      ctx.lineTo(w,h);ctx.closePath();
      ctx.fillStyle=layer===0?rgba(p.far,.96):rgba('#121923',.90);
      ctx.fill();
    }
    const wooded=['grass','forest','marsh','oasis'].includes(biome);
    const built=['city','mountainCity','desertCity','starCity','citadel'].includes(biome);
    const columns=quality().detail===0?8:14;
    for(let i=0;i<columns;i++){
      const x=(i+.25+hash(i,1)*.5)*w/columns;
      const y=h*(.34+hash(i,4)*.10), size=Math.min(w*.24,h*.34)*(1+hash(i,6)*.75);
      if(wooded)drawTree(x,y,size,p,i,biome);
      else if(built)drawBuilding(x,y,size,p,i,biome);
      else drawRock(x,y,size,p,i,biome);
    }
    const floor=pixelShade(0,h*.31,0,h,[0,p.path],[.23,p.ground],[.52,'#25302d'],[.76,'#1b2325'],[1,'#101518']);
    poly(floor,0,h*.44,w*.24,h*.37,w*.73,h*.39,w,h*.43,w,h,0,h);
    if(quality().detail){
      for(let i=0;i<190*quality().detail;i++){
        const x=hash(i,30)*w,y=h*(.43+.57*hash(i,31));
        const size=3*Math.max(1,Math.round((y/h-.30)*6*hash(i,32)));
        ctx.fillStyle=rgba(i%3?p.path:p.fog,i%3?.31:.17);
        ctx.fillRect(Math.round(x/3)*3,Math.round(y/3)*3,size,3);
      }
    }
  }

  function drawFieldConditions(s,x,y,z,time){
    const coating=s.battleTools?.coating;
    if(coating){
      const oil=coating==='oil';
      oval(oil?'#252031':'#337da099',x,y+6,z*.43,z*.13);
      oval(oil?'#b279826e':'#b1e8efb3',x-z*.08,y+4,z*.25,z*.025);
    }
    if(s.battleSurface?.type==='fire'){
      const count=quality().detail===0?6:13;
      for(let i=0;i<count;i++){
        const px=x+(hash(i,4)-.5)*z*.98, py=y+z*.08*(hash(i,6)-.1);
        const flicker=.7+Math.sin(time*9+i*1.4)*.22;
        const height=z*(.06+hash(i,5)*.18)*flicker;
        poly(i%3?'#e47437aa':'#ffd97dcc',px-z*.035,py,px,py-height,px+z*.033,py);
      }
    }
    if(s.battleTools?.snare){
      ctx.save();
      ctx.strokeStyle='#dfba77';
      ctx.lineWidth=2;
      ctx.setLineDash([5,4]);
      ctx.beginPath();
      ctx.ellipse(x-z*.48,y+5,z*.19,z*.08,-.12,0,TAU);
      ctx.stroke();
      ctx.restore();
    }
  }

  function drawBattleTarget(s,x,y,size,color,time){
    drawPixelSprite(x,y,size,()=>{
      drawFieldConditions(s,0,0,size,time);
      ctx.strokeStyle=rgba(color,.76);
      ctx.lineWidth=s.battleEnemy?.intent==='ultimate'?4:2;
      const pulse=1+Math.sin(time*5)*.06;
      ctx.beginPath();
      ctx.ellipse(0,4,size*.45*pulse,size*.14*pulse,0,0,TAU);
      ctx.stroke();
    });
  }

  function drawBattle(s,dt,time){
    const biome=s.battleTools?.biome || s.locationData?.biome;
    const p=palettes[biome]||palette(s), {w,h}=state;
    if(!arena || arena.biome!==biome){
      arena={biome,layer:paintedLayer(w,h,1/3,()=>paintArena(s,p))};
    }
    drawPixelLayer(arena.layer,0,0,w,h);
    const intent=s.battleEnemy?.intent||'attack';
    const aura={ultimate:'#ff4057',hex:'#b877ff',mend:'#72dc99',brace:'#7dc8ff'};
    const color=aura[intent]||'#e9a56a';
    // Keep figures in the scene when the tactical controls scroll independently.
    const scene=battleScene.getBoundingClientRect(), surface=canvas.getBoundingClientRect();
    const hero=heroName.getBoundingClientRect(), enemy=enemyName.getBoundingClientRect();
    const x=enemy.left+enemy.width/2-surface.left, y=enemy.top-surface.top-8;
    const heroX=hero.left+hero.width/2-surface.left, heroY=hero.top-surface.top-6;
    const fighterSize=Math.min(w*.21,scene.height*.45,150);
    drawBattleTarget(s,x,y,fighterSize,color,time);
    if(s.companion)drawHumanoid(heroX-fighterSize*.39,heroY+5,fighterSize*.67,['#303743','#cfa17b','#4d6680','#8bd9ec'],time,null,false);
    drawHumanoid(heroX,heroY,fighterSize,s.heroColors,time,state.heroAction,true);
    drawEnemy(s.battleEnemy,x,y,s.battleEnemy?.boss?fighterSize*1.19:fighterSize,time,state.enemyAction);
    if(graphics.atmosphere){
      for(let i=0;i<quality().motes;i++){
        const x=(hash(i,2)*w+time*(4+i%6))%(w+6);
        const y=(hash(i,5)*h+time*(2+i%3))%(h+6);
        ctx.fillStyle=rgba(p.accent,.18+(i%4)*.06);
        ctx.fillRect(Math.round(x/3)*3,Math.round(y/3)*3,i%5===0?6:3,3);
      }
    }
    drawParticles(dt);
  }

  function burst(target,color,count=24){
    const x=state.w*(target==='hero'?.29:.73),y=state.h*.50;
    count=Math.max(0,Math.min(Math.round(count*quality().particles*(reducedMotion()?.3:1)),MAX_PARTICLES-state.particles.length));
    for(let i=0;i<count;i++){
      const a=Math.random()*TAU,v=80+Math.random()*180;
      state.particles.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-30,life:.25+Math.random()*.45,max:.7,size:1+Math.random()*4,color});
    }
  }
  function drawParticles(dt){
    ctx.save();
    ctx.globalCompositeOperation='screen';
    state.particles=state.particles.filter(p=>{
      p.life-=dt;
      if(p.life<=0)return false;
      p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=160*dt;
      ctx.globalAlpha=clamp(p.life/p.max,0,1);
      ctx.fillStyle=p.color;
      const side=3*Math.max(1,Math.round(p.size/1.5));
      const x=3*Math.round(p.x/3),y=3*Math.round(p.y/3);
      ctx.fillRect(x,y,side,side);
      if(side>=6){
        ctx.globalAlpha*=.45;
        ctx.fillStyle='#fff2cd';
        ctx.fillRect(x,y,3,3);
      }
      return true;
    });
    ctx.restore();
  }
  function actionDuration(type){return type==='execute'||type==='burst'?650:type==='dodge'?460:380;}
  // Shake itself is not set here - game.js's shakeBattle() is the single trigger for both
  // the DOM battle-scene shake and this canvas shake (via Emberfall2D.shake below), so a hit
  // shakes the screen once with one tuned magnitude instead of two independent guesses.
  window.addEventListener('emberfall:action',e=>{const type=e.detail?.action||'attack';state.heroAction={type,at:performance.now(),duration:actionDuration(type)};burst('enemy',type==='parry'?'#82d9ff':type==='burst'?'#ff8a51':'#f1bd7f',type==='burst'?40:20);});
  window.addEventListener('emberfall:enemyaction',e=>{const type=e.detail?.intent||'attack';state.enemyAction={type,at:performance.now(),duration:type==='ultimate'?720:430};burst('hero',type==='hex'?'#b678ff':type==='ultimate'?'#ff4b56':'#efb47c',type==='ultimate'?38:18);});
  window.addEventListener('emberfall:fx',e=>{const t=String(e.detail?.text||e.detail?.kind||'').toLowerCase();const target=e.detail?.target || (e.detail?.kind==='heal'?'hero':'enemy'),color=t.includes('fire')?'#ff6c3f':t.includes('poison')?'#75d36c':t.includes('frost')?'#78dcff':t.includes('arcane')?'#ab7cff':t.includes('radiant')?'#ffe083':'#f0bd81';burst(target,color,t.includes('critical')||t.includes('execution')?36:18);});

  let last=performance.now();
  function frame(now){
    if(state.error)return;const dt=clamp((now-last)/1000,0,.05);last=now;state.shake=damp(state.shake,0,14,dt);if(state.shake<.15)state.shake=0;const s=window.EmberfallBridge?.snapshot?.();state.lastSnapshot=s||state.lastSnapshot;
    try{ctx.setTransform(state.dpr,0,0,state.dpr,0,0);ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';ctx.clearRect(0,0,state.w,state.h);ctx.save();if(state.shake&&!reducedMotion())ctx.translate((Math.random()-.5)*state.shake,(Math.random()-.5)*state.shake*.6);if(!s?.started){ctx.fillStyle='#090c12';ctx.fillRect(0,0,state.w,state.h);}else if(s.inBattle)drawBattle(s,dt,reducedMotion()?0:now/1000);else{drawWorld(s,dt,reducedMotion()?0:now/1000);drawParticles(dt);}ctx.restore();requestAnimationFrame(frame);}catch(err){console.error('Emberfall 2D renderer v15 fallback',err);state.error=true;canvas.style.setProperty('display','none','important');legacy.style.opacity='1';legacy.style.pointerEvents='auto';document.body.classList.remove('modern2d-active');document.body.classList.add('modern2d-fallback');}
  }

  window.Emberfall2D={canvas,ready:()=>!state.error,snapshot:()=>state.lastSnapshot,camera:()=>({x:state.camX,y:state.camY,shake:state.shake}),screenToTile:(clientX,clientY)=>{const s=window.EmberfallBridge?.snapshot?.();if(!s?.started||s.inBattle)return null;const r=canvas.getBoundingClientRect(),m=metrics(s),x=(clientX-r.left)*(state.w/r.width)+state.camX,y=(clientY-r.top)*(state.h/r.height)+state.camY;return{x:Math.floor(x/m.tile),y:Math.floor(y/m.tile)};},tileToScreen:(tileX,tileY)=>{const s=window.EmberfallBridge?.snapshot?.();if(!s?.started)return null;const m=metrics(s);return{x:(tileX+.5)*m.tile-state.camX,y:(tileY+.5)*m.tile-state.camY,tile:m.tile};},spawnFx:(target,type,color)=>burst(target,color||'#efb873',type==='ultimate'||type==='execute'?40:20),shake:n=>{if(!reducedMotion()&&!document.body.classList.contains('pref-fx-shake-off'))state.shake=Math.max(state.shake,n||6);}};
  document.body.classList.add('modern2d-active','blackstar-v14','blackstar-v15');requestAnimationFrame(frame);
})();
