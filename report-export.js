/* Local, dependency-free XLSX export. Report data never leaves the browser. */
const BYS_REPORT_EXPORT=(()=>{
 const encoder=new TextEncoder();
 const bytes=s=>encoder.encode(s);
 const xml=s=>String(s??"").replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\uFFFE\uFFFF]/g,"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&apos;");
 const crcTable=Uint32Array.from({length:256},(_,i)=>{for(let j=0;j<8;j++)i=i&1?0xedb88320^(i>>>1):i>>>1;return i>>>0});
 const crc=b=>{let c=0xffffffff;for(const x of b)c=crcTable[(c^x)&255]^(c>>>8);return (c^0xffffffff)>>>0};
 const header=n=>{const b=new Uint8Array(n),v=new DataView(b.buffer);return {b,u16:(i,x)=>v.setUint16(i,x,true),u32:(i,x)=>v.setUint32(i,x,true)}};
 function zip(files){
  const local=[],central=[];let offset=0,centralSize=0;
  for(const [name,content] of Object.entries(files)){
   const fn=bytes(name),data=bytes(content),checksum=crc(data);
   const a=header(30);a.u32(0,0x04034b50);a.u16(4,20);a.u16(6,0x800);a.u16(12,0x21);a.u32(14,checksum);a.u32(18,data.length);a.u32(22,data.length);a.u16(26,fn.length);
   local.push(a.b,fn,data);
   const b=header(46);b.u32(0,0x02014b50);b.u16(4,20);b.u16(6,20);b.u16(8,0x800);b.u16(14,0x21);b.u32(16,checksum);b.u32(20,data.length);b.u32(24,data.length);b.u16(28,fn.length);b.u32(42,offset);
   central.push(b.b,fn);centralSize+=46+fn.length;offset+=30+fn.length+data.length;
  }
  const e=header(22),count=Object.keys(files).length;e.u32(0,0x06054b50);e.u16(8,count);e.u16(10,count);e.u32(12,centralSize);e.u32(16,offset);
  return new Blob([...local,...central,e.b],{type:"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"});
 }
 function col(n){let s="";for(n++;n>0;n=Math.floor((n-1)/26))s=String.fromCharCode(65+(n-1)%26)+s;return s}
 const prolog='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
 const ns='http://schemas.openxmlformats.org/spreadsheetml/2006/main';
 const rel='http://schemas.openxmlformats.org/package/2006/relationships';
 const office='http://schemas.openxmlformats.org/officeDocument/2006/relationships';
 function xlsx(title,period,headers,rows,rtl=false){
  const all=[[title],[period],[],headers,...rows];
  const cells=all.map((r,i)=>'<row r="'+(i+1)+'">'+r.map((v,j)=>{
   const ref=col(j)+(i+1),style=i===0?2:i===3?1:0;
   if(typeof v==="number"&&Number.isFinite(v))return '<c r="'+ref+'" s="'+style+'"><v>'+v+'</v></c>';
   // Inline strings preserve phone numbers, account codes and formula-like text.
   return '<c r="'+ref+'" s="'+style+'" t="inlineStr"><is><t xml:space="preserve">'+xml(v)+'</t></is></c>';
  }).join("")+'</row>').join("");
  const last=col(Math.max(1,headers.length)-1),end=Math.max(4,all.length);
  return zip({
   "[Content_Types].xml":prolog+'<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>',
   "_rels/.rels":prolog+'<Relationships xmlns="'+rel+'"><Relationship Id="rId1" Type="'+office+'/officeDocument" Target="xl/workbook.xml"/></Relationships>',
   "xl/workbook.xml":prolog+'<workbook xmlns="'+ns+'" xmlns:r="'+office+'"><sheets><sheet name="BYS Report" sheetId="1" r:id="rId1"/></sheets></workbook>',
   "xl/_rels/workbook.xml.rels":prolog+'<Relationships xmlns="'+rel+'"><Relationship Id="rId1" Type="'+office+'/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="'+office+'/styles" Target="styles.xml"/></Relationships>',
   "xl/styles.xml":prolog+'<styleSheet xmlns="'+ns+'"><fonts count="3"><font><sz val="11"/><name val="Arial"/></font><font><b/><color rgb="FFFFFFFF"/><sz val="11"/><name val="Arial"/></font><font><b/><sz val="15"/><name val="Arial"/></font></fonts><fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF792141"/><bgColor indexed="64"/></patternFill></fill></fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="3"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="2" borderId="0" xfId="0" applyFont="1" applyFill="1"/><xf numFmtId="0" fontId="2" fillId="0" borderId="0" xfId="0" applyFont="1"/></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>',
   "xl/worksheets/sheet1.xml":prolog+'<worksheet xmlns="'+ns+'"><dimension ref="A1:'+last+end+'"/><sheetViews><sheetView workbookViewId="0" rightToLeft="'+(rtl?1:0)+'"><pane ySplit="4" topLeftCell="A5" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><cols><col min="1" max="'+Math.max(1,headers.length)+'" width="22" customWidth="1"/></cols><sheetData>'+cells+'</sheetData><autoFilter ref="A4:'+last+end+'"/></worksheet>'
  });
 }
 // Printable copies are built from the already authorized, rendered report only.
 function printable(target){
  const copy=target.cloneNode(true);
  copy.removeAttribute("id");
  copy.querySelectorAll(".actions,.no-print,form,button,input,select,textarea,script,dialog").forEach(e=>e.remove());
  copy.querySelectorAll("img").forEach(e=>{e.src=e.src;e.loading="eager"});
  return copy;
 }
 const css='html{background:#fff;color:#211820;font:14px Arial,sans-serif}body{margin:16px}*{box-sizing:border-box}h2{font-size:19px}p{line-height:1.5}.report-title{margin-bottom:14px}.report-title img{width:50px;height:50px;object-fit:contain}.grid{display:flex;gap:16px;flex-wrap:wrap;margin-bottom:14px}.metric{border:1px solid #ddd;padding:9px}.metric strong{display:block}.table-wrap{overflow:auto}table{border-collapse:collapse;width:100%;font-size:12px}thead{display:table-header-group}th,td{padding:6px;text-align:start;border:1px solid #bbb;overflow-wrap:anywhere;white-space:normal}th{background:#f4e8ed}tr{break-inside:avoid}button{padding:10px 14px;font:inherit;cursor:pointer}#printControls{margin-bottom:14px}.actions,form{display:none!important}@page{size:A4 landscape;margin:10mm}@media print{body{margin:0}#printControls{display:none!important}.table-wrap{overflow:visible}table{table-layout:fixed;font-size:9pt}}';
 function print(target,lang,title,labels){
  let page;try{page=window.open("","_blank")}catch{return false}
  if(!page)return false;
  try{
   page.opener=null;
   const d=page.document;
   d.open();d.write('<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head><body></body></html>');d.close();
   d.title=title;d.documentElement.lang=lang;d.documentElement.dir=lang==="ar"?"rtl":"ltr";
   const style=d.createElement("style");style.textContent=css;d.head.append(style);
   const controls=d.createElement("div");controls.id="printControls";
   const b=d.createElement("button");b.textContent=labels.print;b.onclick=()=>page.print();
   const help=d.createElement("p");help.textContent=labels.help;controls.append(b,help);
   d.body.append(controls,d.importNode(printable(target),true));
   page.focus();
   // The manual button remains available if the browser blocks automatic print.
   page.setTimeout(()=>{try{page.print()}catch{}},350);
   return true;
  }catch{try{page.close()}catch{}return false;}
 }
 // Native reporting is separate from normal browser PDF/Excel handling.
 const androidNative=()=>/\bBYSNativeReport\/1\b/.test(navigator.userAgent||"");
 const iosNative=()=>typeof window.BysReports?.postMessage==="function";
 const iosReady=()=>iosNative()&&/^[a-f0-9]{32}$/.test(window.bysNativeReportSession||"");
 const dateStamp=(date=new Date())=>{
  const p=Object.fromEntries(new Intl.DateTimeFormat("en-CA-u-nu-latn",{timeZone:"Asia/Beirut",year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(date).map(x=>[x.type,x.value]));
  return p.year+"-"+p.month+"-"+p.day;
 };
 const native=()=>androidNative()||iosNative();
 const oldApp=()=>!native()&&(/\bBYSNativeAuth\/1\b/.test(navigator.userAgent||"")||typeof window.BysSocialAuth?.postMessage==="function");
 let nextId=0,waiting=new Map();
 function iosSend(cmd,value){
  const nonce=window.bysNativeReportSession,id=String(++nextId);
  window.bysReportAck=(ackId,ackNonce,status)=>{
   const item=waiting.get(ackId);
   if(!item||ackNonce!==item.nonce)return;
   clearTimeout(item.timer);waiting.delete(ackId);item.resolve(status==="OK");
  };
  return new Promise(resolve=>{
   const timer=setTimeout(()=>{waiting.delete(id);resolve(false)},20000);
   waiting.set(id,{nonce,timer,resolve});
   try{window.BysReports.postMessage(JSON.stringify({id,nonce,command:cmd,value}))}
   catch{clearTimeout(timer);waiting.delete(id);resolve(false)}
  });
 }
 let transferring=false;
 function nativeHtml(target,lang,title){
  const copy=printable(target);
  copy.querySelectorAll("img,iframe,object,embed,link,style").forEach(e=>e.remove());
  const dir=lang==="ar"?"rtl":"ltr",language=["ar","en","de"].includes(lang)?lang:"en";
  // No network resources or executable code in the native print document.
  const policy="default-src 'none'; img-src data:; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'";
  const printCss=css+".table-wrap{overflow:visible}table{table-layout:fixed;font-size:9pt}body{margin:0}th,td{font-size:9pt}";
  return '<!doctype html><html lang="'+language+'" dir="'+dir+'"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="'+policy+'"><title>'+xml(title)+'</title><style>'+printCss+'</style></head><body><img src="BYS_NATIVE_LOGO" width="50" height="50" alt="BYS Cosmetics">'+copy.outerHTML+'</body></html>';
 }
 async function nativeSend(action,name,blob,lang){
  if(!native())throw Error("Native report bridge unavailable");
  if(iosNative()&&!androidNative()&&!iosReady()){
   for(let attempt=0;attempt<40&&!iosReady();attempt++)await new Promise(resolve=>setTimeout(resolve,100));
   if(!iosReady())throw Error(({ar:"تعذّر الاتصال بالطباعة. أعد فتح مركز الإدارة.",de:"Druckverbindung fehlgeschlagen. Verwaltung erneut öffnen."})[lang]||"Report connection not ready. Reopen Control Center.");
  }
  if(blob.size<=0||blob.size>8*1024*1024)throw Error(({ar:"حجم التقرير كبير. حدّد فترة أقصر.",de:"Bericht zu groß. Kürzeren Zeitraum wählen."})[lang]||"Report too large. Choose a shorter date range.");
  if(transferring)throw Error("Report transfer already in progress");
  transferring=true;
  let started=false;
  const send=androidNative()?(cmd,value)=>Promise.resolve(window.prompt("bysreport:"+cmd,value)==="OK"):iosSend;
  try{
   // Read bytes once; send modest, independently decodable Base64 chunks.
   const data=new Uint8Array(await blob.arrayBuffer());
   started=true;
   if(!await send("begin",JSON.stringify({action,name,lang,size:data.length})))throw Error("Native report unavailable or already busy");
   for(let offset=0;offset<data.length;offset+=12288){
    const part=data.subarray(offset,offset+12288);let binary="";
    for(let i=0;i<part.length;i+=8192)binary+=String.fromCharCode(...part.subarray(i,i+8192));
    if(!await send("chunk",btoa(binary)))throw Error("Native report transfer failed");
   }
   if(!await send("finish",""))throw Error("Native report could not open");
   started=false;
  }finally{if(started)try{await send("abort","")}catch{} transferring=false}
 }
 return {xlsx,print,printable,native,oldApp,nativeHtml,nativeSend,dateStamp};
})();
