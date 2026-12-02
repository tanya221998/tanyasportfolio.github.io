import React, {useState,useRef,useEffect} from 'react';
import {createRoot} from 'react-dom/client';
import {forceSimulation,forceLink,forceManyBody,forceX,forceY,randomLcg} from 'd3';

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
function Network(){
 const canvasRef=useRef(null),[paused,setPaused]=useState(false),[reduced,setReduced]=useState(()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches);
 useEffect(()=>{const query=window.matchMedia('(prefers-reduced-motion: reduce)');const change=()=>setReduced(query.matches);query.addEventListener('change',change);return()=>query.removeEventListener('change',change);},[]);
 useEffect(()=>{
  const canvas=canvasRef.current,host=canvas.parentElement,hero=host.parentElement,ctx=canvas.getContext('2d');
  if(!ctx)return;
  const random=randomLcg(.29),nodes=Array.from({length:window.innerWidth<600?38:76},(_,i)=>({id:i,u:random(),v:random(),phase:random()*Math.PI*2}));
  let width=0,height=0,frame=0,last=0,shown=true,disposed=false;
  const links=[];for(let i=0;i<nodes.length;i++){const closest=nodes.map((n,j)=>({j,d:Math.hypot(n.u-nodes[i].u,n.v-nodes[i].v)})).filter(x=>x.j>i).sort((a,b)=>a.d-b.d).slice(0,3);closest.forEach(x=>{if(x.d<.28)links.push({source:i,target:x.j});});}
  const sim=forceSimulation(nodes).randomSource(random).force('link',forceLink(links).id(d=>d.id).distance(65).strength(.08)).force('charge',forceManyBody().strength(-13)).stop();
  function layout(){width=host.clientWidth;height=host.clientHeight;const ratio=Math.min(window.devicePixelRatio||1,2);canvas.width=Math.round(width*ratio);canvas.height=Math.round(height*ratio);ctx.setTransform(ratio,0,0,ratio,0,0);nodes.forEach(n=>{n.ax=n.u*width;n.ay=n.v*height;n.x=n.ax;n.y=n.ay;n.vx=0;n.vy=0;});sim.force('x',forceX(d=>d.ax).strength(.12)).force('y',forceY(d=>d.ay).strength(.12));sim.alpha(1);for(let i=0;i<100;i++)sim.tick();draw(0);}
  function draw(time){ctx.clearRect(0,0,width,height);const still=paused||reduced;nodes.forEach(n=>{n.px=n.x+(still?0:Math.sin(time/9000+n.phase)*7);n.py=n.y+(still?0:Math.cos(time/11000+n.phase)*7);});ctx.lineWidth=.75;links.forEach(link=>{const a=link.source,b=link.target;ctx.strokeStyle='rgba(126,142,153,.19)';ctx.beginPath();ctx.moveTo(a.px,a.py);ctx.lineTo(b.px,b.py);ctx.stroke();});nodes.forEach(n=>{ctx.fillStyle='rgba(117,132,142,.30)';ctx.beginPath();ctx.arc(n.px,n.py,1.3+(n.id%4)*.6,0,Math.PI*2);ctx.fill();});}
  function animate(time){if(disposed)return;if(time-last>40){draw(time);last=time;}frame=requestAnimationFrame(animate);}
  function sync(){cancelAnimationFrame(frame);if(!paused&&!reduced&&shown&&!document.hidden)frame=requestAnimationFrame(animate);else draw(0);}
  function pointer(event){if(paused||reduced||event.pointerType==='touch')return;const rect=hero.getBoundingClientRect(),x=event.clientX-rect.left,y=event.clientY-rect.top;nodes.forEach(n=>{const dx=n.x-x,dy=n.y-y,d=Math.hypot(dx,dy);if(d>0&&d<100){n.x+=dx/d*.8;n.y+=dy/d*.8;}});}
  const observer=new ResizeObserver(()=>{layout();sync();});observer.observe(host);
  const visibility=new IntersectionObserver(entries=>{shown=entries[0].isIntersecting;sync();});visibility.observe(hero);
  document.addEventListener('visibilitychange',sync);hero.addEventListener('pointermove',pointer,{passive:true});
  layout();sync();
  return()=>{disposed=true;cancelAnimationFrame(frame);sim.stop();observer.disconnect();visibility.disconnect();document.removeEventListener('visibilitychange',sync);hero.removeEventListener('pointermove',pointer);};
 },[paused,reduced]);
 return <><canvas className="network-canvas" ref={canvasRef} aria-hidden="true"/>{!reduced&&<button className="motion-toggle" type="button" aria-pressed={paused} onClick={()=>setPaused(!paused)}>{paused?'Resume background motion':'Pause background motion'}</button>}</>;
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
if(originalNetwork){const host=document.createElement('div');host.className='network-mount';host.setAttribute('data-renderer','react-d3');originalNetwork.replaceWith(host);createRoot(host).render(<Network/>);}
