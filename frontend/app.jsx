import React, {useState,useRef,useEffect} from 'react';
import {createRoot} from 'react-dom/client';
import {randomLcg} from 'd3';

function ProjectExplorer({projects}){
 const [filter,setFilter]=useState('all'),[expanded,setExpanded]=useState(null);
 const choices=[['all','Show all'],['analytics','Analytics'],['systems','Information systems'],['learning','Learning products']];
 const visible=projects.filter(p=>filter==='all'||p.categories.includes(filter));
 return <><div className="filter-bar" role="group" aria-label="Filter featured projects">
 {choices.map(([key,label])=><button key={key} type="button" aria-pressed={filter===key} onClick={()=>{setFilter(key);setExpanded(null);}}>{label}</button>)}
 <span className="filter-count" role="status" aria-live="polite">{visible.length} {visible.length===1?'project':'projects'}</span></div>
 <div className="project-grid">{visible.map(p=><details key={p.id} className="project" open={expanded===p.id}>
 <summary onClick={event=>{event.preventDefault();setExpanded(expanded===p.id?null:p.id);}}>
 <span className="project-art" dangerouslySetInnerHTML={{__html:p.art}}/>
 <span className="project-copy"><span className="org">{p.organization}</span><span className="project-title">{p.title}</span><span className="description">{p.description}</span><span className="tags">{p.tags}</span><span className="read"><span>{expanded===p.id?'Close project overview':'Read project overview'}</span><span aria-hidden="true">{expanded===p.id?'−':'↗'}</span></span></span>
 </summary><div className="project-body" dangerouslySetInnerHTML={{__html:p.body}}/></details>)}</div></>;
}
function PracticeAreas({areas}){
 const [open,setOpen]=useState(null);
 return <>{areas.map((area,i)=><article className="skill" key={area.title}>
 <div className="skill-head"><span className="skill-num">{String(i+1).padStart(2,'0')}</span><h3>{area.title}</h3><button className="skill-toggle" type="button" aria-expanded={open===i} aria-controls={'practice-panel-'+i} onClick={()=>setOpen(open===i?null:i)}>{open===i?'Read less ↑':'Read more ↓'}</button></div>
 <div className="skill-body" id={'practice-panel-'+i} hidden={open!==i} dangerouslySetInnerHTML={{__html:area.body}}/></article>)}</>;
}
function MagneticField(){
 const canvasRef=useRef(null);
 const [paused,setPaused]=useState(false);
 const [reduced,setReduced]=useState(()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches);
 useEffect(()=>{
  const query=window.matchMedia('(prefers-reduced-motion: reduce)');
  const change=()=>setReduced(query.matches);
  query.addEventListener('change',change);
  return()=>query.removeEventListener('change',change);
 },[]);
 useEffect(()=>{
  const canvas=canvasRef.current,hero=document.querySelector('.hero-wrap'),ctx=canvas.getContext('2d');
  if(!ctx||!hero)return;
  const random=randomLcg(.221998),coarse=window.matchMedia('(pointer: coarse)');
  const palette=['#8fdbc6','#bca7f0','#d8b483','#829ed2'];
  const cursor={x:0,y:0,active:false};
  let width=0,height=0,ratio=1,frame=0,last=0,elapsed=0,visible=true,disposed=false,nodes=[];
  function redistribute(){
   width=window.innerWidth;height=window.innerHeight;
   ratio=Math.min(window.devicePixelRatio||1,3);
   canvas.width=Math.round(width*ratio);canvas.height=Math.round(height*ratio);
   ctx.setTransform(ratio,0,0,ratio,0,0);
   const count=width<650?60:84;
   if(nodes.length!==count)nodes=Array.from({length:count},(_,id)=>({id,u:random(),v:random(),phase:random()*Math.PI*2,size:2.5+random()*4.5,angle:random()*Math.PI,color:palette[id%palette.length]}));
   nodes.forEach(n=>{n.x=n.u*width;n.y=n.v*height;});
   cursor.active=false;
   draw(0);
  }
  function draw(dt){
   ctx.clearRect(0,0,width,height);
   const amount=1-Math.exp(-dt/95);
   nodes.forEach(n=>{
    const drift=paused||reduced?0:1;
    let tx=n.u*width+Math.sin(elapsed/5500+n.phase)*11*drift;
    let ty=n.v*height+Math.cos(elapsed/6800+n.phase)*13*drift;
    if(cursor.active&&!coarse.matches&&!paused&&!reduced){
     const dx=n.x-cursor.x,dy=n.y-cursor.y,d=Math.hypot(dx,dy);
     if(d<140){
      const angle=d>.001?Math.atan2(dy,dx):n.phase;
      const force=Math.pow(1-d/140,2)*125;
      tx+=Math.cos(angle)*force;ty+=Math.sin(angle)*force;
     }
    }
    if(dt){n.x+=(tx-n.x)*amount;n.y+=(ty-n.y)*amount;}
    ctx.save();ctx.translate(n.x,n.y);ctx.rotate(n.angle+elapsed/85000);ctx.fillStyle=n.color;ctx.globalAlpha=.27+n.id%3*.07;
    const r=n.size;
    ctx.beginPath();
    if(n.id%3===0)ctx.arc(0,0,r,0,Math.PI*2);
    else if(n.id%3===1){ctx.roundRect(-r*1.65,-r*.55,r*3.3,r*1.1,r*.55);}
    else{
     // Quadratic corners give the small triangles soft edges.
     ctx.moveTo(0,-r*.8);ctx.quadraticCurveTo(0,-r*1.3,r*.35,-r*.65);
     ctx.lineTo(r*.94,r*.55);ctx.quadraticCurveTo(r*1.18,r,r*.55,r);
     ctx.lineTo(-r*.55,r);ctx.quadraticCurveTo(-r*1.18,r,-r*.94,r*.55);
     ctx.lineTo(-r*.35,-r*.65);ctx.quadraticCurveTo(0,-r*1.3,0,-r*.8);
    }
    ctx.fill();ctx.restore();
   });
  }
  function tick(now){
   if(disposed)return;
   if(ratio!==Math.min(window.devicePixelRatio||1,3))redistribute();
   const dt=last?Math.min(now-last,50):16.67;last=now;elapsed+=dt;draw(dt);
   frame=requestAnimationFrame(tick);
  }
  function sync(){
   cancelAnimationFrame(frame);last=0;
   if(!disposed&&visible&&!document.hidden&&!paused&&!reduced)frame=requestAnimationFrame(tick);
   else draw(0);
  }
  function move(event){if(event.pointerType==='touch'||coarse.matches)return;cursor.x=event.clientX;cursor.y=event.clientY;cursor.active=true;}
  function leave(){cursor.active=false;}
  function resize(){redistribute();sync();}
  const observer=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;sync();});
  observer.observe(hero);
  window.addEventListener('pointermove',move,{passive:true});
  window.addEventListener('pointerout',leave,{passive:true});
  window.addEventListener('blur',leave);
  window.addEventListener('resize',resize,{passive:true});
  document.addEventListener('visibilitychange',sync);
  coarse.addEventListener('change',leave);
  redistribute();sync();
  return()=>{
   disposed=true;cancelAnimationFrame(frame);observer.disconnect();
   window.removeEventListener('pointermove',move);window.removeEventListener('pointerout',leave);
   window.removeEventListener('blur',leave);window.removeEventListener('resize',resize);
   document.removeEventListener('visibilitychange',sync);coarse.removeEventListener('change',leave);
  };
 },[paused,reduced]);
 return <><canvas className="network-canvas" ref={canvasRef} aria-hidden="true"/>{!reduced&&<button className="motion-toggle" type="button" aria-pressed={paused} onClick={()=>setPaused(value=>!value)}>{paused?'Resume background motion':'Pause background motion'}</button>}</>;
}

// Read curated, server-rendered portfolio content. Never fetch private project data.
const grid=document.querySelector('.project-grid');
if(grid){
 const projects=Array.from(grid.querySelectorAll('.project')).map((card,i)=>({id:String(i),categories:card.dataset.category.split(' '),art:card.querySelector('.project-art').innerHTML,organization:card.querySelector('.org').textContent,title:card.querySelector('.project-title').textContent,description:card.querySelector('.description').textContent,tags:card.querySelector('.tags').textContent,body:card.querySelector('.project-body').innerHTML}));
 const explorer=document.createElement('div');explorer.id='project-explorer';grid.before(explorer);document.querySelector('.filter-bar')?.remove();grid.remove();createRoot(explorer).render(<ProjectExplorer projects={projects}/>);
}
const skills=document.querySelector('.skills');
if(skills){const areas=Array.from(skills.querySelectorAll('.skill')).map(area=>({title:area.querySelector('h3').textContent,body:area.querySelector('.skill-body').innerHTML}));createRoot(skills).render(<PracticeAreas areas={areas}/>);}
const originalNetwork=document.querySelector('.network');
if(originalNetwork){const host=document.createElement('div');host.className='network-mount';host.setAttribute('data-renderer','react-d3');originalNetwork.replaceWith(host);createRoot(host).render(<MagneticField/>);}

