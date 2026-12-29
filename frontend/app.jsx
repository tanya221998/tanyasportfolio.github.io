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
function MagneticField(){
 const canvasRef=useRef(null);
 const [paused,setPaused]=useState(()=>{try{return localStorage.getItem('portfolio-motion-paused')==='true';}catch{return false;}});
 useEffect(()=>{try{localStorage.setItem('portfolio-motion-paused',String(paused));}catch{}},[paused]);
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
  const cursor={x:0,y:0,active:false,lastEmission:-1000};
  let ripples=[];
  let width=0,height=0,ratio=1,frame=0,last=0,elapsed=0,visible=true,disposed=false,nodes=[];
  function redistribute(){
   width=hero.clientWidth;height=hero.clientHeight;
   ratio=Math.min(window.devicePixelRatio||1,coarse.matches?2:3);
   canvas.width=Math.round(width*ratio);canvas.height=Math.round(height*ratio);
   ctx.setTransform(ratio,0,0,ratio,0,0);
   const count=Math.round(Math.min(coarse.matches?240:480,Math.max(120,width*height/4200)));
   if(nodes.length!==count)nodes=Array.from({length:count},(_,id)=>({id,u:random(),v:random(),phase:random()*Math.PI*2,size:.8+random()*1.3,angle:random()*Math.PI,color:palette[id%palette.length]}));
   nodes.forEach(n=>{n.x=n.u*width;n.y=n.v*height;});
   cursor.active=false;ripples=[];
   draw(0);
  }
  function draw(dt){
   ctx.clearRect(0,0,width,height);
   const amount=1-Math.exp(-dt/85);
   ripples=ripples.filter(w=>elapsed-w.time<1400);
   nodes.forEach(n=>{
    const drift=paused||reduced?0:1;
    let tx=n.u*width+Math.sin(elapsed/(coarse.matches?3800:5500)+n.phase)*(coarse.matches?18:11)*drift;
    let ty=n.v*height+Math.cos(elapsed/(coarse.matches?4600:6800)+n.phase)*(coarse.matches?22:13)*drift;
    if(!coarse.matches&&!paused&&!reduced){
     for(const wave of ripples){
      const age=elapsed-wave.time,d=Math.hypot(tx-wave.x,ty-wave.y),radius=age*.34;
      const band=(d-radius)/32;
      if(d>.01&&Math.abs(band)<3){
       const strength=Math.sin(band*2)*Math.exp(-band*band)*26*(1-age/1400);
       tx+=(tx-wave.x)/d*strength;ty+=(ty-wave.y)/d*strength;
      }
     }
    }
    if(dt){n.x+=(tx-n.x)*amount;n.y+=(ty-n.y)*amount;}
    ctx.save();ctx.fillStyle=n.color;ctx.globalAlpha=.6+(n.id%3)*.1;
    ctx.shadowColor=n.color;ctx.shadowBlur=6;
    ctx.beginPath();ctx.arc(n.x,n.y,n.size,0,Math.PI*2);
    ctx.fill();ctx.restore();
   });
  }
  function tick(now){
   if(disposed)return;
   if(ratio!==Math.min(window.devicePixelRatio||1,coarse.matches?2:3))redistribute();
   const dt=last?Math.min(now-last,50):16.67;last=now;elapsed+=dt;draw(dt);
   frame=requestAnimationFrame(tick);
  }
  function sync(){
   cancelAnimationFrame(frame);last=0;
   if(!disposed&&visible&&!document.hidden&&!paused&&!reduced)frame=requestAnimationFrame(tick);
   else draw(0);
  }
  function move(event){
   if(event.pointerType==='touch'||coarse.matches||paused||reduced)return;
   const rect=canvas.getBoundingClientRect(),x=event.clientX-rect.left,y=event.clientY-rect.top;
   if(x<0||y<0||x>width||y>height)return;
   const distance=Math.hypot(x-cursor.x,y-cursor.y);
   if((!cursor.active||distance>12)&&elapsed-cursor.lastEmission>45){
    ripples.push({x,y,time:elapsed});
    if(ripples.length>12)ripples.shift();
    cursor.lastEmission=elapsed;cursor.x=x;cursor.y=y;
   }
   cursor.active=true;
  }
  function leave(event){if(event?.relatedTarget)return;cursor.active=false;}
  function resize(){redistribute();sync();}
  const sizeObserver=new ResizeObserver(resize);sizeObserver.observe(hero);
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
   disposed=true;cancelAnimationFrame(frame);observer.disconnect();sizeObserver.disconnect();
   window.removeEventListener('pointermove',move);window.removeEventListener('pointerout',leave);
   window.removeEventListener('blur',leave);window.removeEventListener('resize',resize);
   document.removeEventListener('visibilitychange',sync);coarse.removeEventListener('change',leave);
  };
 },[paused,reduced]);
 return <><canvas className="network-canvas" ref={canvasRef} aria-hidden="true"/>{!reduced&&<button className="motion-toggle" type="button" aria-describedby="motion-state" onClick={()=>setPaused(value=>!value)}>{paused?'Resume background motion':'Pause background motion'}</button>}<span className="sr-only" id="motion-state" role="status">{reduced?'Background motion is off because reduced motion is enabled.':paused?'Background motion paused.':'Background motion running.'}</span></>;
}

// Read curated, server-rendered portfolio content. Never fetch private project data.
const grid=document.querySelector('.project-grid');
if(grid){
 const projects=Array.from(grid.querySelectorAll('.project')).map((card,i)=>({id:String(i),categories:card.dataset.category.split(' '),art:card.querySelector('.project-art').innerHTML,organization:card.querySelector('.org').textContent,title:card.querySelector('.project-title').textContent,description:card.querySelector('.description').textContent,tags:card.querySelector('.tags').textContent,body:card.querySelector('.project-body').innerHTML}));
 const explorer=document.createElement('div');explorer.id='project-explorer';grid.before(explorer);document.querySelector('.filter-bar')?.remove();grid.remove();createRoot(explorer).render(<ProjectExplorer projects={projects}/>);
}
const originalNetwork=document.querySelector('.network');
if(originalNetwork){const host=document.createElement('div');host.className='network-mount';host.setAttribute('data-renderer','react-d3');originalNetwork.replaceWith(host);createRoot(host).render(<MagneticField/>);}




