let CATALOG = {};
const LABELS={cpu:"CPU",gpu:"GPU",motherboard:"Motherboard",memory:"Memory",storage:"Storage",psu:"Power supply",case:"Case",cooler:"CPU cooler"};
const STORAGE_KEY="pcforge2.priceNotes.v1";
let hardwareDatabase=null;
let benchmarkData=null;
let catalogPage=1;
const CATALOG_PAGE_SIZE=9;
const $=id=>document.getElementById(id);
const getPart=type=>CATALOG[type].find(part=>part.id===$(type).value);
const allParts=()=>Object.entries(CATALOG).flatMap(([type,parts])=>parts.map(part=>({...part,type})));
const money=value=>new Intl.NumberFormat("en-IN",{style:"currency",currency:"INR",maximumFractionDigits:0}).format(value);
function fillSelect(type){
  const select=$(type);
  select.replaceChildren(...CATALOG[type].map(part=>{const option=document.createElement("option");option.value=part.id;option.textContent=part.name;return option;}));
}

function loadPrices(){
  try{const value=JSON.parse(localStorage.getItem(STORAGE_KEY)||"[]");return Array.isArray(value)?value:[];}
  catch{return [];}
}
function latestPrice(part){
  const notes=loadPrices().filter(note=>note.componentId===part.id).sort((a,b)=>b.checkedDate.localeCompare(a.checkedDate));
  return notes[0]||null;
}
function report(kind,title,detail){
  const row=document.createElement("div");row.className="report-item";
  const icon=document.createElement("span");icon.className="report-icon "+kind;icon.textContent=kind==="pass"?"✓":kind==="fail"?"!":"i";
  const text=document.createElement("div");text.className="report-copy";
  const strong=document.createElement("strong");strong.textContent=title;
  const span=document.createElement("span");span.textContent=detail;
  text.append(strong,span);row.append(icon,text);return row;
}
function renderCompatibility(){
  const cpu=getPart("cpu"),board=getPart("motherboard"),ram=getPart("memory");
  const selectedCase=getPart("case"),cooler=getPart("cooler"),drive=getPart("storage"),psu=getPart("psu");
  const rows=[];
  const socketOK=cpu.socket===board.socket;
  rows.push(report(socketOK?"pass":"fail","CPU socket ↔ motherboard",
    socketOK?cpu.socket+" matches.":"Mismatch: CPU is "+cpu.socket+" but board is "+board.socket+"."));
  const familyOK=!board.cpuFamilies||board.cpuFamilies.includes(cpu.platformFamily);
  rows.push(report(familyOK?"pass":"fail","CPU family support",
    familyOK?"The board lists support for "+cpu.platformFamily+".":"The board catalogue entry does not list "+cpu.platformFamily+". Check the exact CPU support list and BIOS version."));
  const cpuMemoryOK=cpu.memoryGenerations.includes(board.memoryGeneration);
  rows.push(report(cpuMemoryOK?"pass":"fail","CPU memory generation",
    cpuMemoryOK?"The CPU platform supports "+board.memoryGeneration+".":"This CPU platform does not support "+board.memoryGeneration+"."));
  const ramOK=ram.memoryGeneration===board.memoryGeneration;
  rows.push(report(ramOK?"pass":"fail","RAM generation ↔ motherboard",
    ramOK?ram.memoryGeneration+" matches.":"Selected RAM is "+ram.memoryGeneration+" but board is "+board.memoryGeneration+"."));
  if(typeof board.maxMemoryGB==="number"){
    const capacityOK=ram.capacityGB<=board.maxMemoryGB;
    rows.push(report(capacityOK?"pass":"fail","Installed memory capacity",
      capacityOK?ram.capacityGB+"GB is within the board's listed "+board.maxMemoryGB+"GB maximum.":"Selected memory capacity exceeds the board's listed maximum."));
  }else{
    rows.push(report("warn","Maximum memory capacity","This board's maximum capacity is not recorded in the local catalogue."));
  }
  if(Array.isArray(selectedCase.boardFormats)){
    const caseOK=selectedCase.boardFormats.includes(board.formFactor);
    rows.push(report(caseOK?"pass":"fail","Motherboard ↔ case form factor",
      caseOK?board.formFactor+" is listed as supported by "+selectedCase.name+".":selectedCase.name+" does not list support for "+board.formFactor+"."));
  }else{
    rows.push(report("warn","Motherboard ↔ case fit","The case's supported motherboard formats have not been verified."));
  }
  if(Array.isArray(cooler.supportedSockets)){
    const coolerOK=cooler.supportedSockets.includes(cpu.socket);
    rows.push(report(coolerOK?"pass":"fail","CPU cooler socket support",
      coolerOK?cooler.name+" lists "+cpu.socket+" support.":"The cooler entry does not list "+cpu.socket+" support. Check the exact package and mounting kit."));
  }else{
    rows.push(report("warn","CPU cooler mounting","The exact cooler's included CPU socket brackets are not verified."));
  }
  if(typeof board.m2Slots==="number"){
    rows.push(report(board.m2Slots>0?"pass":"fail","M.2 storage slot",
      board.m2Slots>0?board.name+" lists "+board.m2Slots+" M.2 slot(s); check the selected drive key and PCIe generation.":"No M.2 slots are recorded for this board."));
  }else{
    rows.push(report("warn","M.2 storage support","The exact number and PCIe generation of M.2 slots are not recorded for this motherboard."));
  }
  rows.push(report("warn","GPU clearance","The database identifies the GPU family, not your exact board-partner card length. Compare the specific graphics-card dimensions with the case."));
  rows.push(report("warn","PSU capacity and connectors",
    psu.wattageW+"W "+psu.name+" is selected, but the exact GPU board-partner power limit, CPU power limit and cable layout must be checked before purchase."));
  rows.push(report("warn","BIOS and QVL verification","Socket and platform checks are preliminary. Check the motherboard CPU support list, BIOS revision and memory QVL for the exact models."));
  $("compat-report").replaceChildren(...rows);
  const hasFail=rows.some(row=>row.querySelector(".report-icon").classList.contains("fail"));
  $("compat-pill").textContent=hasFail?"Issue found":"Partial checks only";
  $("compat-pill").className="status-pill "+(hasFail?"status-neutral":"status-info");
  $("compat-status").textContent=hasFail?"Review issues":"Partial only";
}
function renderBenchmark(){
  const card=$("benchmark-card"),gpu=getPart("gpu"),resolution=$("resolution").value;
  card.replaceChildren();
  if(!benchmarkData){
    const title=document.createElement("strong");title.textContent="Benchmark data could not be loaded.";
    const note=document.createElement("p");note.className="fine-print";note.textContent="Run Pixetronics through a local web server to load its JSON benchmark file.";
    card.append(title,note);$("benchmark-status").textContent="Unavailable";return;
  }
  const record=benchmarkData.records.find(item=>item.gpuId===gpu.id);
  if(!record){
    const title=document.createElement("strong");title.textContent="No matching published GPU record loaded";
    const note=document.createElement("p");note.className="fine-print";note.textContent="No FPS number will be invented for this card. Add a benchmark record for this exact GPU before displaying performance.";
    card.append(title,note);$("benchmark-status").textContent="No record";return;
  }
  const value=document.createElement("div");value.className="benchmark-value";value.textContent=record.geomeanFps[resolution].toFixed(1)+" FPS";
  const label=document.createElement("div");label.className="benchmark-label";label.textContent="11-game geometric-mean result · "+resolution+" Ultra";
  const relative=document.createElement("p");relative.className="benchmark-label";relative.textContent=record.index[resolution].toFixed(1)+"% of the RTX 5090 reference at this resolution";
  const meta=document.createElement("div");meta.className="benchmark-meta";
  [["Source page date",benchmarkData.source.pageDateShown],["Data checked",benchmarkData.source.retrieved],["Reference GPU",benchmarkData.source.reference],["Test platform",benchmarkData.source.platform],["Test suite",benchmarkData.source.testSuite]].forEach(([key,val])=>{
    const box=document.createElement("div"),span=document.createElement("span"),strong=document.createElement("strong");
    span.textContent=key;strong.textContent=val;box.append(span,strong);meta.append(box);
  });
  card.append(value,label,relative,meta);
  $("benchmark-status").textContent="Sourced GPU index";
}
function renderSummary(){
  const build=Object.entries(CATALOG).map(([type])=>({type,part:getPart(type)}));
  const priced=build.map(row=>({...row,note:latestPrice(row.part)})).filter(row=>row.note);
  const total=priced.reduce((sum,row)=>sum+Number(row.note.price),0);
  $("build-title").textContent=getPart("cpu").name+" + "+getPart("gpu").name;
  $("known-total").textContent=priced.length?money(total):"No prices yet";
  $("priced-count").textContent=priced.length+" / "+build.length;
}
function safeHttps(value){
  try{const url=new URL(value);return url.protocol==="https:"?url.href:null;}catch{return null;}
}
function renderPriceComponent(){
  const select=$("price-component");
  select.replaceChildren(...allParts().map(part=>{
    const option=document.createElement("option");option.value=part.id;option.textContent=LABELS[part.type]+" — "+part.name;return option;
  }));
}
function renderPriceList(){
  const list=$("price-list"),notes=loadPrices().sort((a,b)=>b.checkedDate.localeCompare(a.checkedDate));
  if(!notes.length){const empty=document.createElement("div");empty.className="empty-state";empty.textContent="No manual price notes saved yet. Add an observation from a retailer product page.";list.replaceChildren(empty);return;}
  list.replaceChildren(...notes.map(note=>{
    const row=document.createElement("div");row.className="price-record";
    const details=document.createElement("div"),name=document.createElement("strong"),meta=document.createElement("p"),link=document.createElement("a");
    name.textContent=note.partName;meta.textContent=note.retailer+" · Checked "+note.checkedDate+" · Manual";
    link.href=note.url;link.target="_blank";link.rel="noopener noreferrer";link.textContent="Open product page ↗";
    details.append(name,meta,link);
    const amount=document.createElement("div");amount.className="amount";amount.textContent=money(note.price);
    row.append(details,amount);return row;
  }));
}
function prettySpecPairs(part){
  const values=[];
  const add=(label,value)=>{if(value!==undefined&&value!==null&&value!=="")values.push([label,String(value)]);};
  add("Socket",part.socket);
  add("Chipset",part.chipset);
  add("Cores / threads",part.cores!==undefined?part.cores+" / "+part.threads:undefined);
  add("Max boost",part.maxBoostGHz!==undefined?part.maxBoostGHz+" GHz":undefined);
  add("TDP",part.tdpW!==undefined?part.tdpW+" W":undefined);
  add("Integrated graphics",part.integratedGraphics===true?"Yes":part.integratedGraphics===false?"No / discrete GPU required":undefined);
  add("VRAM",part.vramGB!==undefined?part.vramGB+" GB":undefined);
  add("Memory",part.memoryGeneration);
  add("Capacity",part.capacityGB!==undefined?part.capacityGB+" GB":undefined);
  add("Modules",part.modules);
  add("Speed",part.speedMTs!==undefined?part.speedMTs+" MT/s":undefined);
  add("Latency",part.casLatency!==undefined?"CL"+part.casLatency:undefined);
  add("Interface",part.interface);
  add("Sequential read",part.readMBps!==undefined?part.readMBps+" MB/s":undefined);
  add("Sequential write",part.writeMBps!==undefined?part.writeMBps+" MB/s":undefined);
  add("Form factor",part.formFactor);
  add("DIMM slots",part.dimmSlots);
  add("Max memory",part.maxMemoryGB!==undefined&&part.maxMemoryGB!==null?part.maxMemoryGB+" GB":undefined);
  add("M.2 slots",part.m2Slots);
  add("Board support",Array.isArray(part.boardFormats)?part.boardFormats.join(", "):undefined);
  add("Power",part.wattageW!==undefined?part.wattageW+" W":undefined);
  add("Efficiency",part.efficiency);
  add("Modularity",part.modularity);
  add("ATX standard",part.atxVersion);
  add("Type",part.caseType||part.coolerType);
  add("Radiator",part.radiatorMm?part.radiatorMm+" mm":undefined);
  add("Cooler socket support",Array.isArray(part.supportedSockets)?part.supportedSockets.join(", "):undefined);
  add("Part number",part.sku);
  return values;
}
function sourceLabel(part){
  return part.sourceType==="manufacturer"?"Manufacturer specification":
    part.sourceType==="manufacturer-family"?"Manufacturer product family":
    "Indian catalogue discovery entry — verify exact SKU";
}
function renderHardwareBrowser(){
  if(!hardwareDatabase)return;
  const query=$("hardware-search").value.trim().toLowerCase();
  const category=$("hardware-category").value;
  const all=[];
  Object.entries(CATALOG).forEach(([type,parts])=>{
    if(category!=="all"&&category!==type)return;
    parts.forEach(part=>all.push({...part,type}));
  });
  const matches=all.filter(part=>{
    const haystack=[part.name,part.brand,part.sku,part.socket,part.chipset,part.memoryGeneration,part.formFactor,part.caseType,part.coolerType].filter(Boolean).join(" ").toLowerCase();
    return haystack.includes(query);
  });
  const pageCount=Math.max(1,Math.ceil(matches.length/CATALOG_PAGE_SIZE));
  catalogPage=Math.min(Math.max(1,catalogPage),pageCount);
  const start=(catalogPage-1)*CATALOG_PAGE_SIZE;
  const pageItems=matches.slice(start,start+CATALOG_PAGE_SIZE);
  $("hardware-result-count").textContent=matches.length
    ?"Showing "+(start+1)+"–"+Math.min(start+CATALOG_PAGE_SIZE,matches.length)+" of "+matches.length+" matching records"
    :"No matching hardware records";
  $("catalog-page-status").textContent="Page "+catalogPage+" of "+pageCount;
  $("catalog-prev").disabled=catalogPage<=1;
  $("catalog-next").disabled=catalogPage>=pageCount;
  const target=$("hardware-results");
  if(!pageItems.length){
    const empty=document.createElement("div");empty.className="empty-state";empty.textContent="No matching hardware found. Try another model name, brand or category.";
    target.replaceChildren(empty);
  }else{
    target.replaceChildren(...pageItems.map(part=>{
      const card=document.createElement("article");card.className="catalog-card";
      const top=document.createElement("div");top.className="catalog-card-top";
      const badge=document.createElement("span");badge.className="catalog-category";badge.textContent=LABELS[part.type];
      const brand=document.createElement("span");brand.className="catalog-brand";brand.textContent=part.brand||"";
      top.append(badge,brand);
      const title=document.createElement("h3");title.textContent=part.name;
      const source=document.createElement("p");source.className="catalog-source";
      source.textContent=part.sourceType==="manufacturer"?"Manufacturer listing":
        part.sourceType==="manufacturer-family"?"Manufacturer product family":
        "Indian catalogue entry · verify exact model";
      const details=document.createElement("details");details.className="catalog-details";
      const summary=document.createElement("summary");summary.textContent="View technical details";
      const specs=document.createElement("div");specs.className="catalog-specs catalog-specs-expanded";
      prettySpecPairs(part).forEach(([key,value])=>{
        const pill=document.createElement("span");pill.textContent=key+": "+value;specs.append(pill);
      });
      const note=document.createElement("p");note.className="catalog-detail-note";note.textContent=part.specStatus||"Check the linked manufacturer page for exact SKU details.";
      const link=document.createElement("a");link.className="catalog-link";link.href=part.sourceUrl;link.target="_blank";link.rel="noopener noreferrer";link.textContent="Open source ↗";
      details.append(summary,specs,note,link);
      card.append(top,title,source,details);
      return card;
    }));
  }
  const links=$("hardware-directory-links");
  links.replaceChildren(...hardwareDatabase.directories.map(entry=>{
    const link=document.createElement("a");link.href=entry.url;link.target="_blank";link.rel="noopener noreferrer";
    link.textContent=entry.label+" ("+Number(entry.indexedItems||0).toLocaleString("en-IN")+" indexed) ↗";return link;
  }));
}
function renderAll(){
  renderCompatibility();renderBenchmark();renderSummary();renderPriceList();renderHardwareBrowser();
}
function savePrice(event){
  event.preventDefault();
  const id=$("price-component").value,part=allParts().find(item=>item.id===id);
  const price=Number($("price-value").value),retailer=$("retailer").value.trim(),url=safeHttps($("product-url").value.trim()),checkedDate=$("checked-date").value;
  if(!part||!Number.isFinite(price)||price<=0||!retailer||!url||!checkedDate){toast("Enter a valid price, retailer, HTTPS product link and date.");return;}
  const notes=loadPrices();notes.push({componentId:part.id,partName:part.name,price,retailer,url,checkedDate});
  try{localStorage.setItem(STORAGE_KEY,JSON.stringify(notes));}
  catch{toast("This browser could not save the price note.");return;}
  $("price-form").reset();$("checked-date").value=new Date().toISOString().slice(0,10);
  renderAll();toast("Manual price note saved on this device.");
}
function toast(message){
  const node=$("toast");node.textContent=message;node.classList.add("show");
  window.clearTimeout(toast.timer);toast.timer=window.setTimeout(()=>node.classList.remove("show"),2300);
}
function resetBuild(){
  $("cpu").value="r5-5600";
  $("gpu").value="rtx-4070-super";
  $("motherboard").value="asrock-b550m-hdv";
  $("memory").value="kingston-fury-beast-ddr4-32gb";
  $("storage").value="crucial-p3plus-1tb";
  $("psu").value="corsair-rm750e-atx31";
  $("case").value="msi-100r-pano";
  $("cooler").value="deepcool-ak620";
  $("resolution").value="1080p";
  renderAll();
}
function randomBuild(){
  const cpu=CATALOG.cpu[Math.floor(Math.random()*CATALOG.cpu.length)];
  $("cpu").value=cpu.id;
  const compatibleBoards=CATALOG.motherboard.filter(board=>
    board.socket===cpu.socket &&
    cpu.memoryGenerations.includes(board.memoryGeneration) &&
    (!board.cpuFamilies||board.cpuFamilies.includes(cpu.platformFamily))
  );
  if(!compatibleBoards.length){toast("No compatible sample motherboard is in the catalogue for this CPU.");return;}
  const board=compatibleBoards[Math.floor(Math.random()*compatibleBoards.length)];
  $("motherboard").value=board.id;
  const memory=CATALOG.memory.find(item=>item.memoryGeneration===board.memoryGeneration);
  if(memory)$("memory").value=memory.id;
  $("gpu").value=CATALOG.gpu[Math.floor(Math.random()*CATALOG.gpu.length)].id;
  renderAll();
}
async function initApp(){
  try{
    const response=await fetch("./data/hardware.json");
    if(!response.ok)throw new Error("Hardware database request failed: "+response.status);
    hardwareDatabase=await response.json();
    CATALOG=hardwareDatabase.categories;
    Object.keys(CATALOG).forEach(fillSelect);
    Object.keys(CATALOG).forEach(type=>$(type).addEventListener("change",renderAll));
    $("resolution").addEventListener("change",renderBenchmark);
    $("hardware-search").addEventListener("input",()=>{catalogPage=1;renderHardwareBrowser();});
    $("hardware-category").addEventListener("change",()=>{catalogPage=1;renderHardwareBrowser();});
    $("catalog-prev").addEventListener("click",()=>{catalogPage=Math.max(1,catalogPage-1);renderHardwareBrowser();});
    $("catalog-next").addEventListener("click",()=>{catalogPage+=1;renderHardwareBrowser();});
    $("price-form").addEventListener("submit",savePrice);
    $("reset-build").addEventListener("click",resetBuild);
    $("random-build").addEventListener("click",randomBuild);
    $("clear-prices").addEventListener("click",()=>{
      if(!window.confirm("Clear all manual price notes stored in this browser?"))return;
      localStorage.removeItem(STORAGE_KEY);renderAll();toast("Local price notes cleared.");
    });
    renderPriceComponent();
    $("checked-date").value=new Date().toISOString().slice(0,10);
    renderHardwareBrowser();
    resetBuild();
    try{
      const benchmarkResponse=await fetch("./data/benchmarks.json");
      if(!benchmarkResponse.ok)throw new Error("Benchmark data request failed");
      benchmarkData=await benchmarkResponse.json();
      renderBenchmark();
    }catch(error){
      benchmarkData=null;renderBenchmark();
      console.warn("Pixetronics benchmark database:",error);
    }
    $("catalog-total").textContent=Object.values(CATALOG).reduce((sum,items)=>sum+items.length,0)+" curated records across 8 component categories";
  }catch(error){
    console.error("Pixetronics startup failed:",error);
    toast("Could not load the hardware database. Refresh the page or check data/hardware.json.");
    $("compat-report").replaceChildren(report("fail","Hardware database unavailable","Refresh the page. If the issue continues, check the data/hardware.json file."));
  }
}
initApp();
