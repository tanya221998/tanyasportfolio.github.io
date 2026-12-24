import {createServer} from 'node:http';
import {readFile, mkdir, writeFile} from 'node:fs/promises';
import {resolve, extname} from 'node:path';
import {chromium} from 'playwright';

const root=resolve('_site'),base='/tanyasportfolio.github.io';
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
const routes=['/','/duke-events.html','/sitemap.html',...['classroom-av','ai-error-costs','decision-quality','help-seeking','technology-recovery','meaningful-consent'].map(s=>'/research/'+s+'.html')];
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
