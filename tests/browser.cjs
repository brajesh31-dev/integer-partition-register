const assert=require("node:assert/strict");
const fs=require("node:fs"),path=require("node:path"),http=require("node:http");
const {chromium}=require("playwright");
const root=path.resolve(__dirname,"../site"),prefix="/integer-partition-register/";
const known=new Set(fs.readdirSync(root,{recursive:true})
  .filter(f=>fs.statSync(path.join(root,f)).isFile()));
const mime={".html":"text/html",".mjs":"text/javascript",".css":"text/css",
  ".svg":"image/svg+xml",".xml":"application/xml",".txt":"text/plain"};
const server=http.createServer((req,res)=>{
  const u=new URL(req.url,"http://localhost");
  let file=u.pathname===prefix?"index.html":
    u.pathname.startsWith(prefix)?u.pathname.slice(prefix.length):"";
  const ok=known.has(file);
  if(!ok)file="404.html";
  res.writeHead(ok?200:404,{"Content-Type":mime[path.extname(file)]||"text/plain"});
  res.end(fs.readFileSync(path.join(root,file)));
});

async function run(browser,url,width,motion){
  const c=await browser.newContext({viewport:{width,height:900},
    hasTouch:width<=390,reducedMotion:motion});
  const p=await c.newPage(),errors=[];
  p.on("pageerror",e=>errors.push(e.message));
  assert.equal((await p.goto(url)).status(),200);
  const read=id=>p.locator("#"+id).textContent();
  const value=id=>p.locator("#"+id).inputValue();
  const click=async id=>{
    if(width<=390)await p.locator("#"+id).tap();
    else await p.locator("#"+id).click();
  };
  await p.waitForFunction(()=>document.getElementById("rows").children.length===11);
  assert.equal(await read("applied-receipt"),"n=6 · max 6 · 11 partitions · index 2 · 4 + 2");
  assert.equal(await read("transpose-receipt"),"Conjugate: 2 + 2 + 1 + 1 · total 6");
  assert.equal(await p.locator("#shape rect").count(),6);
  assert.equal(await p.locator("#transpose rect").count(),6);
  const end=await p.locator('#shape [data-row="0"][data-col="3"]').evaluate(el=>
    ["x","y","width","height"].map(k=>el.getAttribute(k)));
  assert.deepEqual(end,["40","10","9","9"]);
  assert.equal(await p.locator('#rows tr[aria-current="true"] td').first().textContent(),"2");
  await click("preset-1");
  assert.equal(await p.locator("#draft-shape rect").count(),20);
  assert.equal(await p.locator("#shape rect").count(),6);
  await click("apply");assert.equal(await p.locator("#rows tr").count(),627);
  assert.equal(await p.locator("#shape rect").count(),20);
  assert.equal(await p.locator("#transpose rect").count(),20);
  assert.equal(await p.locator('#shape [data-row="19"][data-col="0"]').getAttribute("y"),"200");
  assert.equal(await read("transpose-receipt"),"Conjugate: 20 · total 20");
  assert.equal(await read("history"),"1");
  await click("undo");assert.equal(await p.locator("#rows tr").count(),11);
  await p.locator("#index").focus();await p.keyboard.press("ArrowUp");
  assert.equal(await value("index"),"3");
  assert.match(await read("draft-receipt"),/4 \+ 1 \+ 1/);
  await p.locator("#n").fill("2");assert.equal(await value("index"),"1");
  await p.locator("#index").fill("2");assert.equal(await read("draft-receipt"),"Invalid draft");
  assert.ok(await p.locator("#apply").isDisabled());
  await click("preset-2");await click("apply");assert.equal(await p.locator("#rows tr").count(),10);
  await click("preset-3");await click("apply");
  assert.equal(await read("applied-receipt"),"n=0 · max 20 · 1 partitions · index 0 · ∅");
  assert.equal(await p.locator("#shape rect").count(),0);
  await click("reset");assert.equal(await read("history"),"0");
  assert.equal(await p.locator("#shape rect").count(),6);
  const layout=await p.evaluate(()=>({viewport:innerWidth,width:document.documentElement.scrollWidth,
    table:document.querySelector(".tablewrap").clientWidth,
    tableScroll:document.querySelector(".tablewrap").scrollWidth}));
  assert.ok(layout.width<=layout.viewport,JSON.stringify({width,motion,layout}));
  if(width===320)assert.ok(layout.tableScroll>layout.table);
  assert.equal((await p.goto(url+"absent")).status(),404);
  assert.deepEqual(errors,[]);
  await c.close();
}
(async()=>{
  assert.ok(process.env.CHROMIUM_PATH);
  await new Promise(r=>server.listen(0,"127.0.0.1",r));
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,
    headless:true,args:["--no-sandbox"]});
  try{
    for(const width of [1280,768,390,320]){
      for(const motion of ["reduce","no-preference"]){
        await run(browser,"http://127.0.0.1:"+server.address().port+prefix,width,motion);
      }
    }
  }finally{await browser.close();server.close();}
})().catch(e=>{console.error(e);server.close();process.exitCode=1;});
