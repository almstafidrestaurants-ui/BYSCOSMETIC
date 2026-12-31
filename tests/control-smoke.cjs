const assert=require("node:assert/strict"), fs=require("node:fs"), vm=require("node:vm"), path=require("node:path");
const root=path.resolve(__dirname,".."),read=f=>fs.readFileSync(path.join(root,f),"utf8");
const stub={addEventListener(){},getElementById(id){return id==="bysPublicNotices"||id==="bysMaintenanceNotice"?null:{}},documentElement:{lang:"en"},body:{classList:{toggle(){},remove(){}}},querySelectorAll:()=>[]};
const ctx=vm.createContext({console,document:stub,Intl,Date,localStorage:{getItem:()=>"en",setItem(){}},crypto:require("node:crypto").webcrypto});
for(const f of ["control-countries.js","catalog.js","catalog-products.js","sale-pricing.js"])vm.runInContext(read(f),ctx);
const code=read("control.js").split("\nsetLanguage(lang);")[0];
vm.runInContext(code,ctx);
const tests=[
 ["All 28 sections plus overview have renderers",'groups.flatMap(g=>g[2]).length===29 && groups.flatMap(g=>g[2]).every(k=>typeof renderers[k]==="function")'],
 ["All section names have three translations",'groups.flatMap(g=>g[2]).every(k=>L[k].length===3)'],
 ["Default catalog codes",'PRODUCTS.length>50 && PRODUCTS.every(p=>p.code==="0")'],
 ["Merge preserves existing product ID and code",'mergeBysCatalog(new Map([[PRODUCTS[0].id,PRODUCTS[0]]]),[{id:PRODUCTS[0].id,code:"SKU-001"}])[0].code==="SKU-001"'],
 ["Country coverage",'COUNTRIES.length>=190'],
 ["Country and item code filters",'filterOrders([{country:"LB",role:"customer",items:[{id:PRODUCTS[0].id,name:"Cream"}]}],{country:"LB",role:"customer",search:"0"}).length===1'],
 ["Different currency totals stay separate",'totals([{currency:"USD",total:100,status:"confirmed"},{currency:"EUR",total:200,status:"confirmed"}]).includes(" · ")'],
 ["CSV formula escaping",'csvCell("=1+1").startsWith("\\"\'")'],
 ["Date boundary Beirut in winter",'boundary("2026-12-01").toISOString()==="2026-11-30T22:00:00.000Z"'],
 ["Grant report date parsing",'dateOf({seconds:0}).getTime()===0'],
 ["Existing catalog discount arithmetic",'BYS_SALES.calculate([{product:{id:"a",name:"x",brand:"Jomeer",prices:{LB:50}},quantity:1}],"LB","consultant","USD").total===3750']
];
for(const [name,expression] of tests){assert.equal(vm.runInContext(expression,ctx),true,name);console.log("PASS",name)}
const more=[
 ["Scoped staff cannot access full account administration",'(access={full:false,staff:{active:true,country:"LB",permissions:["prices","tracking"]}},canSection("prices")&&canSection("tracking")&&!canSection("accounts")&&!canSection("payments")&&!canSection("sales"))'],
 ["Report-only user sees own purchases, not tracking",'(access={full:false,grant:{active:true}},canSection("sales")&&!canSection("tracking")&&!canSection("inventory"))'],
 ["Tracked deposit and full refund yield balanced events",'(()=>{const rows=ledgerEvents([{id:"X",currency:"USD",createdAt:1000,statusAt:3000,trackingVersion:2,status:"cancelled",total:1000,refundedMinor:500,payments:[{status:"confirmed",amount:500,at:2000}]}]);return rows.length===4&&rows.reduce((n,r)=>n+r.debit-r.credit,0)===0&&rows[1].at.getTime()===2000})()'],
 ["Partial payment date preserved",'(()=>{const a=ledgerEvents([{id:"X",currency:"USD",createdAt:1000,trackingVersion:2,status:"partial",total:1000,payments:[{status:"confirmed",amount:500,at:2000},{status:"rejected",amount:500,at:3000}]}]);return a.length===2&&a[1].credit===500&&a[1].at.getTime()===2000})()'],
 ["Historical product code preferred",'itemCode({id:PRODUCTS[0].id,code:"HIST-001"})==="HIST-001"']
];
for(const [name,expression] of more){assert.equal(vm.runInContext(expression,ctx),true,name);console.log("PASS",name)}
vm.runInContext(read("presentation.js"),ctx);
assert.equal(vm.runInContext('BYS_PRESENTATION.canShop()',ctx),false);
console.log('PASS checkout waits for confirmed market policies');
ctx.mockData={watchServer(_bucket,id,cb){cb(id.endsWith("-all")?{visibility:{prices:false},hiddenProducts:["JO-Anti-aging-cream"]}:{});return()=>{}}};
vm.runInContext('BYS_PRESENTATION.start(mockData,"LB",()=>{})',ctx);
assert.equal(vm.runInContext('BYS_PRESENTATION.canShop()',ctx),false);
assert.equal(vm.runInContext('BYS_PRESENTATION.visibleProduct(PRODUCTS.find(p=>p.id==="JO-Anti-aging-cream"))',ctx),false);
console.log("PASS presentation default and scoped hiding");
