const CATALOG = {
  cpu: [
    {id:"r5-5500",name:"AMD Ryzen 5 5500",socket:"AM4",memory:["DDR4"]},
    {id:"r5-5600",name:"AMD Ryzen 5 5600",socket:"AM4",memory:["DDR4"]},
    {id:"r5-7600",name:"AMD Ryzen 5 7600",socket:"AM5",memory:["DDR5"]},
    {id:"i5-12400f",name:"Intel Core i5-12400F",socket:"LGA1700",memory:["DDR4","DDR5"]},
    {id:"i5-13400f",name:"Intel Core i5-13400F",socket:"LGA1700",memory:["DDR4","DDR5"]},
    {id:"i5-14600k",name:"Intel Core i5-14600K",socket:"LGA1700",memory:["DDR4","DDR5"]},
    {id:"r7-7800x3d",name:"AMD Ryzen 7 7800X3D",socket:"AM5",memory:["DDR5"]}
  ],
  gpu: [
    {id:"rtx-5090",name:"NVIDIA GeForce RTX 5090"},
    {id:"rtx-4090",name:"NVIDIA GeForce RTX 4090"},
    {id:"rtx-5080",name:"NVIDIA GeForce RTX 5080"},
    {id:"rx-7900-xtx",name:"AMD Radeon RX 7900 XTX"},
    {id:"rtx-4080-super",name:"NVIDIA GeForce RTX 4080 SUPER"},
    {id:"rtx-4080",name:"NVIDIA GeForce RTX 4080"},
    {id:"rtx-5070-ti",name:"NVIDIA GeForce RTX 5070 Ti"},
    {id:"rx-9070-xt",name:"AMD Radeon RX 9070 XT"},
    {id:"rx-7900-xt",name:"AMD Radeon RX 7900 XT"},
    {id:"rtx-4070-ti-super",name:"NVIDIA GeForce RTX 4070 Ti SUPER"},
    {id:"rx-9070",name:"AMD Radeon RX 9070"},
    {id:"rtx-3090-ti",name:"NVIDIA GeForce RTX 3090 Ti"},
    {id:"rtx-4070-ti",name:"NVIDIA GeForce RTX 4070 Ti"},
    {id:"rtx-5070",name:"NVIDIA GeForce RTX 5070"},
    {id:"rtx-3090",name:"NVIDIA GeForce RTX 3090"},
    {id:"rtx-4070-super",name:"NVIDIA GeForce RTX 4070 SUPER"},
    {id:"rx-6950-xt",name:"AMD Radeon RX 6950 XT"},
    {id:"rtx-3080-ti",name:"NVIDIA GeForce RTX 3080 Ti"},
    {id:"rx-9070-gre",name:"AMD Radeon RX 9070 GRE"},
    {id:"rx-7800-xt",name:"AMD Radeon RX 7800 XT"},
    {id:"rx-6900-xt",name:"AMD Radeon RX 6900 XT"},
    {id:"rtx-3080",name:"NVIDIA GeForce RTX 3080"},
    {id:"rx-6800-xt",name:"AMD Radeon RX 6800 XT"},
    {id:"rtx-4070",name:"NVIDIA GeForce RTX 4070"},
    {id:"rtx-5060-ti-16gb",name:"NVIDIA GeForce RTX 5060 Ti 16GB"},
    {id:"rx-7700-xt",name:"AMD Radeon RX 7700 XT"},
    {id:"rx-9060-xt-16gb",name:"AMD Radeon RX 9060 XT 16GB"},
    {id:"rtx-5060-ti-8gb",name:"NVIDIA GeForce RTX 5060 Ti 8GB"},
    {id:"rtx-3070-ti",name:"NVIDIA GeForce RTX 3070 Ti"},
    {id:"rx-9060-xt-8gb",name:"AMD Radeon RX 9060 XT 8GB"},
    {id:"rtx-4060-ti-16gb",name:"NVIDIA GeForce RTX 4060 Ti 16GB"},
    {id:"rx-7600-xt",name:"AMD Radeon RX 7600 XT"},
    {id:"rtx-3070",name:"NVIDIA GeForce RTX 3070"},
    {id:"rtx-4060-ti-8gb",name:"NVIDIA GeForce RTX 4060 Ti 8GB"},
    {id:"rx-6750-xt",name:"AMD Radeon RX 6750 XT"},
    {id:"rtx-5060",name:"NVIDIA GeForce RTX 5060"},
    {id:"rx-6700-xt",name:"AMD Radeon RX 6700 XT"},
    {id:"arc-b580",name:"Intel Arc B580"},
    {id:"rtx-3060-ti",name:"NVIDIA GeForce RTX 3060 Ti"},
    {id:"rtx-4060",name:"NVIDIA GeForce RTX 4060"},
    {id:"rx-7600",name:"AMD Radeon RX 7600"},
    {id:"rtx-5050",name:"NVIDIA GeForce RTX 5050"},
    {id:"arc-b570",name:"Intel Arc B570"},
    {id:"rtx-3060-12gb",name:"NVIDIA GeForce RTX 3060 12GB"},
    {id:"rx-6650-xt",name:"AMD Radeon RX 6650 XT"},
    {id:"rx-6600-xt",name:"AMD Radeon RX 6600 XT"},
    {id:"rx-6600",name:"AMD Radeon RX 6600"},
    {id:"rtx-3050",name:"NVIDIA GeForce RTX 3050"}
  ],
  motherboard: [
    {id:"am4-ddr4",name:"AM4 · DDR4 board (exact model required)",socket:"AM4",memory:"DDR4"},
    {id:"am5-ddr5",name:"AM5 · DDR5 board (exact model required)",socket:"AM5",memory:"DDR5"},
    {id:"lga1700-ddr4",name:"LGA1700 · DDR4 board (exact model required)",socket:"LGA1700",memory:"DDR4"},
    {id:"lga1700-ddr5",name:"LGA1700 · DDR5 board (exact model required)",socket:"LGA1700",memory:"DDR5"}
  ],
  memory: [
    {id:"16-ddr4",name:"16GB DDR4 kit",generation:"DDR4"},
    {id:"32-ddr4",name:"32GB DDR4 kit",generation:"DDR4"},
    {id:"16-ddr5",name:"16GB DDR5 kit",generation:"DDR5"},
    {id:"32-ddr5",name:"32GB DDR5 kit",generation:"DDR5"},
    {id:"64-ddr5",name:"64GB DDR5 kit",generation:"DDR5"}
  ],
  storage: [
    {id:"500-nvme",name:"500GB NVMe SSD"},
    {id:"1tb-nvme",name:"1TB NVMe SSD"},
    {id:"2tb-nvme",name:"2TB NVMe SSD"}
  ],
  psu: [
    {id:"550w",name:"550W PSU · exact model/connectors required"},
    {id:"650w",name:"650W PSU · exact model/connectors required"},
    {id:"750w",name:"750W PSU · exact model/connectors required"},
    {id:"850w",name:"850W PSU · exact model/connectors required"}
  ],
  case: [
    {id:"matx-case",name:"Micro-ATX case · exact model/clearance required"},
    {id:"atx-case",name:"ATX mid-tower · exact model/clearance required"}
  ],
  cooler: [
    {id:"air-basic",name:"Air cooler · exact model/socket support required"},
    {id:"tower-air",name:"Tower air cooler · exact model/height required"},
    {id:"aio-240",name:"240mm AIO · exact model/radiator clearance required"}
  ]
};
const LABELS={cpu:"CPU",gpu:"GPU",motherboard:"Motherboard",memory:"Memory",storage:"Storage",psu:"Power supply",case:"Case",cooler:"CPU cooler"};
const STORAGE_KEY="pcforge2.priceNotes.v1";
const $=id=>document.getElementById(id);
const getPart=type=>CATALOG[type].find(part=>part.id===$(type).value);
const allParts=()=>Object.entries(CATALOG).flatMap(([type,parts])=>parts.map(part=>({...part,type})));
const money=value=>new Intl.NumberFormat("en-IN",{style:"currency",currency:"INR",maximumFractionDigits:0}).format(value);
let benchmarkData=null;

function fillSelect(type){
  const select=$(type);
  select.replaceChildren(...CATALOG[type].map(part=>{const option=document.createElement("option");option.value=part.id;option.textContent=part.name;return option;}));
}
Object.keys(CATALOG).forEach(fillSelect);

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
  const cpu=getPart("cpu"),board=getPart("motherboard"),ram=getPart("memory"),rows=[];
  const socketOK=cpu.socket===board.socket;
  rows.push(report(socketOK?"pass":"fail","CPU socket ↔ motherboard",socketOK?cpu.socket+" matches.":"Mismatch: CPU is "+cpu.socket+" but board is "+board.socket+"."));
  const supported=cpu.memory.includes(board.memory);
  rows.push(report(supported?"pass":"fail","CPU memory support",supported?"The selected CPU family supports "+board.memory+".":"This CPU family is not listed for "+board.memory+"."));
  const ramOK=ram.generation===board.memory;
  rows.push(report(ramOK?"pass":"fail","RAM generation ↔ motherboard",ramOK?ram.generation+" matches.":"Selected RAM is "+ram.generation+" but board is "+board.memory+"."));
  rows.push(report("warn","GPU clearance","Exact graphics-card length and case clearance are not in this starter catalogue. Check manufacturer dimensions."));
  rows.push(report("warn","PSU wattage and connectors","No exact GPU board-partner model, measured system power or connector mapping is available. Verify the PSU maker's guidance."));
  rows.push(report("warn","Cooler and case fit","Exact cooler socket support, cooler height, radiator clearance and case model have not been verified."));
  rows.push(report("warn","Exact motherboard model","Platform-only placeholders are used. Select a real motherboard SKU before treating the build as purchase-ready."));
  $("compat-report").replaceChildren(...rows);
  const hasFail=rows.some(row=>row.querySelector(".report-icon").classList.contains("fail"));
  $("compat-pill").textContent=hasFail?"Issue found":"Partial checks only";
  $("compat-status").textContent=hasFail?"Review issues":"Partial only";
}
function renderBenchmark(){
  const card=$("benchmark-card"),gpu=getPart("gpu"),resolution=$("resolution").value;
  card.replaceChildren();
  if(!benchmarkData){
    const title=document.createElement("strong");title.textContent="Benchmark data could not be loaded.";
    const note=document.createElement("p");note.className="fine-print";note.textContent="Run PCForge through a local web server to load its JSON benchmark file.";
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
function renderAll(){renderCompatibility();renderBenchmark();renderSummary();renderPriceList();}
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
  $("cpu").value="r5-5600";$("gpu").value="rtx-4070-super";$("motherboard").value="am4-ddr4";$("memory").value="32-ddr4";
  $("storage").value="1tb-nvme";$("psu").value="750w";$("case").value="atx-case";$("cooler").value="tower-air";
  $("resolution").value="1080p";renderAll();
}
function randomBuild(){
  const cpu=CATALOG.cpu[Math.floor(Math.random()*CATALOG.cpu.length)];
  $("cpu").value=cpu.id;
  const boards=CATALOG.motherboard.filter(board=>board.socket===cpu.socket&&cpu.memory.includes(board.memory));
  const board=boards[Math.floor(Math.random()*boards.length)];
  $("motherboard").value=board.id;
  $("memory").value=CATALOG.memory.find(ram=>ram.generation===board.memory).id;
  $("gpu").value=CATALOG.gpu[Math.floor(Math.random()*CATALOG.gpu.length)].id;
  renderAll();
}
Object.keys(CATALOG).forEach(type=>$(type).addEventListener("change",renderAll));
$("resolution").addEventListener("change",renderBenchmark);
$("price-form").addEventListener("submit",savePrice);
$("reset-build").addEventListener("click",resetBuild);
$("random-build").addEventListener("click",randomBuild);
$("clear-prices").addEventListener("click",()=>{
  if(!window.confirm("Clear all manual price notes stored in this browser?"))return;
  localStorage.removeItem(STORAGE_KEY);renderAll();toast("Local price notes cleared.");
});
renderPriceComponent();
$("checked-date").value=new Date().toISOString().slice(0,10);
fetch("data/benchmarks.json").then(response=>{if(!response.ok)throw new Error("Benchmark data request failed");return response.json();})
  .then(data=>{benchmarkData=data;renderBenchmark();})
  .catch(()=>{benchmarkData=null;renderBenchmark();});
resetBuild();
