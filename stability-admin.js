let account,storeData,controlData;
const $=id=>document.getElementById(id);
const words={
 sequence:["تهيئة الأكواد","Registration sequences","Registrierungsnummern"],
 sequenceNote:["تشغيلها مرة واحدة فقط بعد النسخ الاحتياطي ونشر القواعد الجديدة على بيئة الاختبار. لا تغيّر الأكواد القديمة.","Run once after backup and deployment of the new rules in the test environment. Existing codes are unchanged.","Einmal nach Sicherung und Bereitstellung der neuen Regeln in der Testumgebung ausführen. Alte Codes bleiben erhalten."],
 initialize:["تهيئة العدادات","Initialize sequences","Zähler initialisieren"],
 preview:["معاينة السوق حسب البلد","Country market preview","Ländervorschau"],
 readOnly:["معاينة للقراءة فقط بإعدادات السوق المحفوظة. لا تُنشئ طلبات ولا تغيّر بلد الزبون.","Read-only preview of saved market settings. No orders or customer country changes.","Nur Lesevorschau gespeicherter Einstellungen. Keine Bestellungen oder Länderänderungen."],
 country:["الدولة","Country","Land"],role:["نوع الحساب","Account type","Kontotyp"],guest:["زائر","Guest","Gast"],customer:["زبون","Customer","Kunde"],consultant:["مستشار","Consultant","Berater"],merchant:["تاجر جملة","Wholesale","Großhandel"],
 refresh:["تحميل المعاينة","Load preview","Vorschau laden"],loading:["جارٍ التحميل…","Loading…","Wird geladen…"],denied:["سجّل الدخول كمدير كامل من مركز الإدارة.","Sign in as a full administrator in Control Center.","Als vollständiger Administrator anmelden."],
 enabled:["مفعّل","Enabled","Aktiv"],disabled:["معطّل","Disabled","Deaktiviert"],wallets:["وسائل الدفع","Payment methods","Zahlungsmethoden"],tracking:["تتبع الطلبات","Order tracking","Bestellverfolgung"],deposit:["العربون","Deposit","Anzahlung"],gifts:["الهدايا","Gifts","Geschenke"],points:["نقاط الشراء","Purchase points","Kaufpunkte"],prices:["الأسعار","Prices","Preise"],checkout:["الشراء","Checkout","Kasse"],none:["لا يوجد","None","Keine"],notSet:["السعر غير محدد","Price not set","Kein Preis"],hidden:["السعر مخفي","Price hidden","Preis verborgen"],giftCost:["تكلفة الهدية","Gift cost","Geschenkkosten"],stock:["مخزون الهدية","Gift stock","Geschenkbestand"],maintenance:["الصيانة","Maintenance","Wartung"],market:["السوق","Market","Markt"],missing:["السوق غير مهيأ؛ يتم عرض أسعار USD الأساسية عند توفرها.","Market not configured; base USD prices are shown when available.","Markt nicht konfiguriert; Basispreise in USD, falls verfügbar."],noProduct:["لا توجد منتجات ظاهرة لهذا البلد والفئة.","No visible products for this market and role.","Keine sichtbaren Produkte für Land und Rolle."],
 initialized:["العدادات مهيأة بالفعل.","Sequences already initialized.","Zähler bereits initialisiert."],confirm:["بعد النسخ الاحتياطي ونشر القواعد الجديدة اكتب INITIALIZE للتأكيد","After backup and new rules, type INITIALIZE to confirm","Nach Sicherung und neuen Regeln INITIALIZE eingeben"]
};
let lang=localStorage.getItem("bys-interface-language")||"ar";if(!["ar","en","de"].includes(lang))lang="ar";
const t=k=>words[k]?.[["ar","en","de"].indexOf(lang)]||k;
const form=$("filters");let authorized=false,epoch=0,activeUser=null;
function node(tag,text,cls){const e=document.createElement(tag);if(text!=null)e.textContent=text;if(cls)e.className=cls;return e}
function applyLanguage(){
 document.documentElement.lang=lang;document.documentElement.dir=lang==="ar"?"rtl":"ltr";$("language").value=lang;$("back").textContent=lang==="ar"?"‹ مركز الإدارة":lang==="de"?"‹ Verwaltung":"‹ Control Center";
 document.querySelectorAll("[data-i18n]").forEach(el=>el.textContent=t(el.dataset.i18n));
 const selected=form.elements.country.value||"EG";form.elements.country.replaceChildren(...COUNTRIES.map(c=>new Option(c.flag+" "+new Intl.DisplayNames([lang],{type:"region"}).of(c.code),c.code)));form.elements.country.value=selected;
}
function status(message,error=false){$("status").textContent=message;$("status").classList.toggle("error",error)}
function major(value,currency){if(typeof value!=="number"||!Number.isFinite(value))return t("notSet");return new Intl.NumberFormat(lang,{style:"currency",currency}).format(value)}
function metric(label,value){const div=node("div",null,"setting");div.append(node("span",t(label)),node("strong",value));return div}
function show(c,role,m,config,global,scoped,products,all,specific){
 const flag=COUNTRIES.find(x=>x.code===c)?.flag||"";
 const currency=BYS_MARKET_PRICES.currency(c,config);
 const enabled=k=>all.visibility?.[k]!==false&&specific.visibility?.[k]!==false;
 const visible=p=>enabled("catalog")&&![...(all.hiddenCategories||[]),...(specific.hiddenCategories||[])].includes(categoryOf(p))&&![...(all.hiddenProducts||[]),...(specific.hiddenProducts||[])].includes(p.id);
 const today=new Intl.DateTimeFormat("en-CA",{timeZone:"Asia/Beirut",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date());
 const maintenance=[specific.maintenance,all.maintenance].find(x=>x?.enabled&&(!x.from||today>=x.from)&&(!x.to||today<=x.to));
 $("marketLabel").textContent=flag+" "+new Intl.DisplayNames([lang],{type:"region"}).of(c)+" · "+currency;
 const walletNames=(m.wallets||[]).filter(w=>w.enabled).map(w=>w.name).join(" · ");
 const withMarket=key=>m.enabled&&enabled(key);
 const state=v=>t(v?"enabled":"disabled");
 $("settings").replaceChildren(metric("market",state(m.enabled)),metric("prices",state(withMarket("prices"))),metric("checkout",state(m.enabled&&enabled("checkout")&&enabled("prices")&&enabled("catalog")&&!maintenance)),metric("wallets",m.enabled&&enabled("checkout")?walletNames||t("none"):t("disabled")),metric("tracking",state(m.enabled&&m.trackingEnabled&&enabled("tracking"))),metric("deposit",m.enabled&&m.depositEnabled&&enabled("deposit")?BYS_SALES.money(m.depositMinor,currency):t("disabled")),metric("gifts",state(withMarket("gifts"))),metric("points",state(m.enabled&&enabled("points")&&enabled("earnPoints"))),metric("maintenance",state(!!maintenance)));
 const warnings=[];if(!m.configured)warnings.push(t("missing"));if(!products.some(visible))warnings.push(t("noProduct"));if(maintenance)warnings.push(maintenance[lang]||maintenance.en||t("maintenance"));$("warnings").textContent=warnings.join(" · ");
 const cards=products.filter(visible).map(p=>{
  const card=node("article",null,"product"),img=node("img");img.src=p.image;img.alt=p.name;img.loading="lazy";img.addEventListener("error",()=>{img.removeAttribute("src")},{once:true});card.append(img,node("h3",p.name),node("small",p.code||"0"));
  const local=BYS_MARKET_PRICES.merge(global[p.id],scoped[p.id]);
  if(enabled("prices")&&m.enabled){
   const price=BYS_MARKET_PRICES.value(p,"price",c,config,global[p.id],scoped[p.id]),old=BYS_MARKET_PRICES.value(p,"oldPrice",c,config,global[p.id],scoped[p.id]);
   const pending=BYS_MARKET_PRICES.isTemporaryZero(price,c,config),purchase=BYS_MARKET_PRICES.purchasePrice(price,c);
   if(enabled("oldPrices")&&purchase!==null&&typeof old==="number"&&old>purchase)card.append(node("del",major(old,currency)));
   card.append(node("strong",major(pending?0:purchase,currency)));
   if(pending)card.append(node("small",({ar:"السعر قيد التحديد",en:"Price pending",de:"Preis folgt"})[lang]));
   if(enabled("points")&&enabled("earnPoints")&&Number.isSafeInteger(local.points))card.append(node("small","+"+local.points+" BP"));
  }else card.append(node("small",t("hidden")));
  if(m.enabled&&enabled("gifts")&&["offer","black-friday"].includes(local.campaign)&&Number.isSafeInteger(local.giftCost)&&local.giftCost>0)card.append(node("small",t("giftCost")+": "+local.giftCost+" BP · "+t("stock")+": "+(local.stock||0)));
  return card;
 });
 $("cards").replaceChildren(...cards);$("preview").hidden=false;
}
async function load(){
 if(!authorized)return;
 const n=++epoch,c=form.elements.country.value,role=form.elements.role.value;
 $("preview").hidden=true;status(t("loading"));
 try{
  const authz=await controlData.access(activeUser.uid);if(!authz.full)throw Error(t("denied"));
  const [m,overrides,all,specific]=await Promise.all([storeData.market("market",{country:c,role}),storeData.readProducts(),controlData.getServer("bysPresentation",c+"-all"),controlData.getServer("bysPresentation",c+"-"+role)]);
  if(n!==epoch||!authorized||account.user?.uid!==activeUser.uid)return;
  const config=m.configured?{currency:m.currency,enabled:m.enabled}:null;
  show(c,role,m,config,m.products||{},m.roleProducts||{},mergeBysCatalog(new Map(PRODUCTS.map(p=>[p.id,p])),overrides),all||{},specific||{});status("");
 }catch(e){if(n===epoch)status(e.message,true)}
}
$("language").addEventListener("change",()=>{lang=$("language").value;localStorage.setItem("bys-interface-language",lang);applyLanguage();load()});
form.addEventListener("submit",e=>{e.preventDefault();load()});
$("init").addEventListener("click",async()=>{
 if(!authorized||prompt(t("confirm"))!=="INITIALIZE")return;const b=$("init");b.disabled=true;
 try{const result=await storeData.market("adminRegistrationInit",{confirmation:"INITIALIZE"});$("sequenceResult").textContent=result.alreadyInitialized?t("initialized"):Object.entries(result.maxima||{}).map(([k,v])=>k+": "+v).join("\n")}
 catch(e){$("sequenceResult").textContent=e.message}
 finally{b.disabled=false}
});
applyLanguage();
async function connect(){
 try{({account,storeData,controlData}=await import("./firebase-account.js?v=stability-SE1"));}catch(e){status(e.message,true);return;}
 account.observe(async user=>{
 epoch++;authorized=false;activeUser=user;$("workspace").hidden=true;$("preview").hidden=true;
 if(!user?.emailVerified){status(t("denied"),true);return;}
 try{const a=await controlData.access(user.uid);if(account.user!==user)return;if(!a.full){status(t("denied"),true);return}authorized=true;$("workspace").hidden=false;document.getElementById("registrationSection").hidden=location.hash==="#preview";load();}
 catch(e){status(e.message,true);}
});
}
connect();
