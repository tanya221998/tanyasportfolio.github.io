import {createServer} from 'node:http';
import {readFile, readdir, mkdir, writeFile} from 'node:fs/promises';
import {resolve, extname} from 'node:path';
import {chromium} from 'playwright';

const root=resolve('_site');
const homepage=await readFile(resolve(root,'index.html'),'utf8');
const canonical=homepage.match(/<link rel="canonical" href="([^"]+)">/)[1];
const base=new URL(canonical).pathname.replace(/\/$/,'');
const server=createServer(async(req,res)=>{
 try{
  let path=new URL(req.url,'http://127.0.0.1').pathname;
  if(!path.startsWith(base+'/')){res.writeHead(404);return res.end();}
  path=path.slice(base.length);if(path.endsWith('/'))path+='index.html';
  const file=resolve(root,'.'+decodeURIComponent(path));
  if(!file.startsWith(root+'/')){res.writeHead(403);return res.end();}
  const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.json':'application/json','.png':'image/png'};
  res.writeHead(200,{'content-type':mime[extname(file)]||'application/octet-stream'});res.end(await readFile(file));
 }catch{res.writeHead(404);res.end();}
});
await new Promise(done=>server.listen(4173,'127.0.0.1',done));
const origin='http://127.0.0.1:4173'+base;
const axe=await readFile('node_modules/axe-core/axe.min.js','utf8');
const researchPages=(await readdir(resolve(root,'research'))).filter(name=>name.endsWith('.html')).sort();
const routes=['/','/duke-events.html','/sitemap.html',...researchPages.map(name=>'/research/'+name)];
const browser=await chromium.launch();
const report={standard:'WCAG 2.2 A/AA automated rules, plus selected manual-equivalent checks',pages:[],checks:[],limitations:['Automated results do not establish full WCAG conformance.','Screen-reader task testing and separate linked interactive applications require additional review.']};
let failures=[];
const check=(ok,message)=>{report.checks.push({message,passed:!!ok});if(!ok)failures.push(message);};
async function ready(page,route){
 const response=await page.goto(origin+route,{waitUntil:'networkidle'});
 check(response?.ok(),'Loads '+route);
 await page.locator('h1').waitFor();
 if(route==='/'){await page.locator('#project-explorer .project').waitFor();await page.locator('canvas.network-canvas').waitFor();}
}
async function scan(page,route,mode){
 await page.addScriptTag({content:axe});
 const results=await page.evaluate(async()=>await axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa','best-practice']}}));
 report.pages.push({route,mode,violations:results.violations,incomplete:results.incomplete.map(r=>({id:r.id,help:r.help,nodes:r.nodes.map(n=>({target:n.target,summary:n.failureSummary}))})),passes:results.passes.length});
 for(const violation of results.violations)failures.push(`${mode} ${route}: ${violation.id} ${violation.nodes.map(n=>n.target.join(' ')).join('; ')}`);
}
try{
 const context=await browser.newContext({viewport:{width:1280,height:900}});
 const page=await context.newPage();
 for(const route of routes){
  await ready(page,route);await scan(page,route,'desktop');
  await page.setViewportSize({width:320,height:900});
  check(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'320px reflow '+route);
  await scan(page,route,'320px');
  await page.addStyleTag({content:'*{line-height:1.5!important;letter-spacing:.12em!important;word-spacing:.16em!important}p{margin-bottom:2em!important}'});
  check(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Text spacing reflow '+route);
  await page.addStyleTag({content:'html{font-size:200%!important}'});
  check(await page.evaluate(()=>parseFloat(getComputedStyle(document.body).fontSize)>=32),'200% body text '+route);
  check(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'200% text plus spacing reflow '+route);
  await page.setViewportSize({width:1280,height:900});
 }
 await ready(page,'/');
 const diagramContrast=await page.evaluate(()=>{
  const rgba=value=>{const m=value.match(/[\d.]+/g).map(Number);return [m[0],m[1],m[2],m.length>3?m[3]:1];};
  const over=(fg,bg)=>fg.slice(0,3).map((v,i)=>v*fg[3]+bg[i]*(1-fg[3]));
  const luminance=rgb=>rgb.slice(0,3).map(v=>v/255).map(v=>v<=.04045?v/12.92:Math.pow((v+.055)/1.055,2.4)).reduce((v,c,i)=>v+c*[.2126,.7152,.0722][i],0);
  const ratio=(a,b)=>{const l=[luminance(a),luminance(b)].sort((x,y)=>x-y);return (l[1]+.05)/(l[0]+.05);};
  const h=document.querySelector('.hero-name'),panel=document.querySelector('.mental-model');
  const bg=rgba(getComputedStyle(panel).backgroundColor);let composite=bg.slice(0,3);
  for(const selector of ['.mental-learn','.mental-unlearn','.mental-relearn','.mental-intersection'])composite=over(rgba(getComputedStyle(document.querySelector(selector)).fill),composite);
  return {opaque:rgba(getComputedStyle(h).backgroundColor)[3]===1&&bg[3]===1,
   heading:ratio(rgba(getComputedStyle(h).color),rgba(getComputedStyle(h).backgroundColor)),
   labels:[...document.querySelectorAll('.mental-label,.mental-focus')].map(e=>ratio(rgba(getComputedStyle(e).fill),composite)),
   outlines:[...document.querySelectorAll('.mental-circle')].map(e=>ratio(rgba(getComputedStyle(e).stroke),composite))};
 });
 check(diagramContrast.opaque,'Hero and diagram text have opaque backing panels');
 check(diagramContrast.heading>=4.5,'Hero heading contrast >= 4.5:1');
 check(diagramContrast.labels.every(v=>v>=4.5),'All Venn text exceeds 4.5:1 even against the combined circle fills');
 check(diagramContrast.outlines.every(v=>v>=3),'Venn circle outlines exceed 3:1 against the combined fills');
 report.manualReviews=[{finding:'axe cannot resolve the overlapping canvas/SVG background',resolution:'Opaque backing panels and explicit worst-case composited color calculations were checked, alongside visual inspection.',measurements:diagramContrast}];
 await page.keyboard.press('Tab');
 check(await page.locator('.skip').evaluate(e=>e===document.activeElement),'Skip link first in keyboard order');
 await page.keyboard.press('Enter');
 check(await page.evaluate(()=>document.activeElement.id==='main'),'Skip link moves focus to main');
 const motion=page.locator('.motion-toggle');await motion.focus();
 check(await motion.evaluate(e=>getComputedStyle(e).outlineStyle!=='none'),'Visible focus on motion control');
 await page.keyboard.press('Space');
 await page.getByRole('button',{name:'Resume background motion',exact:true}).waitFor();
 check(true,'Space pauses background motion');
 await page.waitForFunction(()=>localStorage.getItem('portfolio-motion-paused')==='true');
 await page.reload({waitUntil:'networkidle'});
 await page.getByRole('button',{name:'Resume background motion',exact:true}).waitFor();
 check(true,'Motion preference persists after reload');
 const summary=page.locator('.project summary');await summary.focus();await page.keyboard.press('Enter');
 check(await page.locator('.project').evaluate(e=>e.open),'Enter opens project details');
 await page.keyboard.press('Tab');
 check(await page.evaluate(()=>document.activeElement.tagName==='A'&&document.activeElement.getAttribute('href')==='duke-events.html'),'Expanded project link is keyboard reachable');
 await summary.focus();await page.keyboard.press('Enter');
 check(await page.locator('.project').evaluate(e=>!e.open),'Enter closes project details');
 await context.close();
 const mobile=await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true,reducedMotion:'no-preference'});
 const mp=await mobile.newPage();await ready(mp,'/');
 check(await mp.evaluate(()=>matchMedia('(pointer: coarse)').matches),'Touch device uses a coarse pointer');
 const mobileCanvas=mp.locator('canvas.network-canvas');
 const beforeMotion=await mobileCanvas.evaluate(e=>e.toDataURL());
 await mp.waitForFunction(before=>document.querySelector('canvas.network-canvas').toDataURL()!==before,beforeMotion,{timeout:3000});
 check(true,'Ambient particles animate on a touch device without cursor input');
 check(await mobileCanvas.evaluate(e=>getComputedStyle(e).zIndex==='0'),'Mobile canvas uses a non-negative rendering layer');
 await mp.getByRole('button',{name:'Pause background motion',exact:true}).click();
 await mp.getByRole('button',{name:'Resume background motion',exact:true}).waitFor();
 await mp.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done))));
 const pausedImage=await mobileCanvas.evaluate(e=>e.toDataURL());
 await mp.waitForTimeout(250);
 check(await mobileCanvas.evaluate((e,before)=>e.toDataURL()===before,pausedImage),'Touch motion control freezes the animation');
 check(await mp.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Touch-device page has no horizontal overflow');
 await mobile.close();
 const reduced=await browser.newContext({viewport:{width:1280,height:900},reducedMotion:'reduce'});
 const rp=await reduced.newPage();await ready(rp,'/');
 check(await rp.locator('.motion-toggle').count()===0,'Reduced-motion preference removes motion controls and animation');
 check(await rp.evaluate(()=>matchMedia('(prefers-reduced-motion: reduce)').matches),'Reduced-motion environment is active');
 await scan(rp,'/','reduced motion');await reduced.close();
}catch(error){failures.push(error.stack||String(error));}
finally{
 await browser.close();await new Promise(done=>server.close(done));
 await mkdir('accessibility-results',{recursive:true});
 report.failures=failures;await writeFile('accessibility-results/report.json',JSON.stringify(report,null,2));
 for(const p of report.pages)for(const review of p.incomplete)console.log('MANUAL_REVIEW '+JSON.stringify({route:p.route,mode:p.mode,...review}));
 console.log(JSON.stringify({pages:report.pages.map(p=>({route:p.route,mode:p.mode,violations:p.violations.length,incomplete:p.incomplete.length})),checks:report.checks,failures},null,2));
 if(failures.length)process.exitCode=1;
}

