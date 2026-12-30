export function mountMarketAdmin(root,{storeData,products,pricing}){
 const h=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
 const call=(action,data)=>storeData.market(action,data);
 root.classList.add("admin-market");
 const countries=COUNTRIES.map(c=>'<option value="'+h(c.code)+'">'+h(c.flag+" "+c.name+" ("+c.code+")")+'</option>').join("");
 root.innerHTML=`
 <label>الدولة <select id="maCountry">${countries}</select></label>
 <p id="maStatus" role="status"></p>
 <form id="maMarket"><h3>إعدادات الدولة ومحافظ الدفع</h3><div class="admin-fields"><label>رمز العملة (ISO)<input name="currency" maxlength="3" pattern="[A-Z]{3}" required dir="ltr"></label><label><input name="enabled" type="checkbox"> تفعيل البلد</label></div>
 <fieldset class="ta-country"><legend>خدمات الطلب في هذه الدولة</legend><label><input name="trackingEnabled" type="checkbox"> تفعيل متابعة الطلب والتوصيل</label><label><input name="depositEnabled" type="checkbox"> تفعيل خيار العربون</label><label>قيمة العربون بالعملة المحلية<input name="deposit" type="number" min="0" max="100000000" step="any"></label><p class="admin-note">في USD العربون ثابت 5.00 دولار. في العملات الأخرى حدد القيمة بنفسك. لا يؤثر التعطيل على الطلبات السابقة.</p></fieldset><div id="maWallets"></div><button type="button" id="maAddWallet">+ إضافة محفظة</button><button class="admin-primary" type="submit">حفظ إعدادات الدولة</button></form>
 <form id="maProduct"><h3>أسعار المنتج ونقاط BP والهدايا</h3><label>المنتج<select name="productId"></select></label>
 <div class="admin-fields"><label>السعر الحالي<input name="price" type="number" min="0" max="100000000" step="any" placeholder="غير متوفر"></label><label>السعر السابق<input name="oldPrice" type="number" min="0" step="any"></label><label>نقاط الشراء BP<input name="points" type="number" min="0" max="1000000" required></label><label>نقاط الهدية<input name="giftCost" type="number" min="0" max="1000000" required></label><label>مخزون الهدايا<input name="stock" type="number" min="0" max="1000000" required></label><label>نوع الحملة<select name="campaign"><option value="none">لا يظهر كهديّة</option><option value="offer">Offer</option><option value="black-friday">Black Friday</option></select></label></div>
 <button class="admin-primary" type="submit">حفظ تفاصيل المنتج لهذه الدولة</button></form>
 <form id="maAccount"><h3>رصيد المشتركين وتاريخ الصلاحية</h3><button type="button" id="maLoadPeople">تحميل المشتركين</button><label>المشترك<select name="uid" required><option value="">اختر حساباً</option></select></label><button type="button" id="maLoadBP">فحص النقاط</button><div id="maBalance"></div>
 <label>نوع الإجراء<select name="kind"><option value="subtract">خصم — مرتجع أو تصحيح</option><option value="add">إضافة نقاط</option><option value="expiry">تعديل تاريخ الانتهاء</option></select></label><label>عدد النقاط<input name="points" type="number" min="1" max="1000000"></label><label>دفعة النقاط (للتاريخ فقط)<select name="lotId"><option value="">جميع النقاط النشطة</option></select></label><label>تاريخ الانتهاء (بتوقيت بيروت)<input name="expires" type="date"></label><label>سبب التعديل<textarea name="reason" required maxlength="300"></textarea></label><button class="admin-primary" type="submit">اعتماد التعديل وتسجيله</button></form>
 <section><h3>إشعارات التحويلات</h3><p id="maAlertState"></p><button type="button" id="maRefreshAlerts">تحديث الإشعارات</button><div id="maAlerts"></div></section>
 <section><h3>طلبات الهدايا</h3><button type="button" id="maRefreshGifts">تحديث الطلبات</button><div id="maGifts"></div></section>`;
 const $=s=>root.querySelector(s),country=$("#maCountry"),status=$("#maStatus"),market=$("#maMarket"),product=$("#maProduct"),account=$("#maAccount"),wallets=$("#maWallets");
 country.value=countryCode;let current,version=0,loading=false,adjustKey=null;
 const setStatus=s=>status.textContent=s;
 const scale=c=>["AFN","ALL","BIF","CLP","COP","DJF","GNF","HUF","IDR","IQD","IRR","ISK","JPY","KMF","KPW","KRW","LAK","LBP","MGA","MMK","PKR","PYG","RWF","SLL","SOS","SYP","UGX","VND","VUV","XAF","XOF","XPF","YER"].includes(c)?1:["BHD","JOD","KWD","LYD","OMR","TND"].includes(c)?1000:100;
 function syncDeposit(reset=false){const f=market.elements,c=f.currency.value.toUpperCase();if(!f.trackingEnabled.checked)f.depositEnabled.checked=false;f.depositEnabled.disabled=!f.trackingEnabled.checked;f.deposit.readOnly=c==="USD";if(c==="USD")f.deposit.value="5";else if(reset)f.deposit.value="";f.deposit.disabled=!f.depositEnabled.checked;f.deposit.required=f.depositEnabled.checked;}
 market.elements.trackingEnabled.onchange=()=>syncDeposit();market.elements.depositEnabled.onchange=()=>syncDeposit();market.elements.currency.oninput=()=>syncDeposit(true);
 function walletRow(w={}){
  const row=document.createElement("div");row.className="wallet-admin-row";row.dataset.id=w.id||crypto.randomUUID();
  row.innerHTML='<div class="admin-fields"><label>اسم المحفظة<input data-w="name" required maxlength="80" value="'+h(w.name)+'" placeholder="Sham Cash / WHISH"></label><label>رقم المحفظة أو Wallet ID<input data-w="receiver" placeholder="Phone number / Wallet ID" autocomplete="off" spellcheck="false" required maxlength="120" dir="ltr" value="'+h(w.receiver)+'"></label></div><label>تعليمات التحويل<textarea data-w="instructions" maxlength="500">'+h(w.instructions)+'</textarea></label><label><input data-w="enabled" type="checkbox" '+(w.enabled!==false?"checked":"")+'> مفعّلة</label><button type="button" data-remove-wallet>إزالة</button>';
  row.querySelector("[data-remove-wallet]").onclick=()=>row.remove();wallets.append(row);
 }
 function fillProduct(){const p=products.find(p=>p.id===product.elements.productId.value);if(!p)return;const c=country.value,x=current?.products?.[p.id],region=current?.configured?c:"LB";const f=product.elements;
  const same=current?.currency===(pricing.currencies[region]||"USD");
  f.price.value=x&&Object.hasOwn(x,"price")?(x.price??""):(same?p.prices?.[region]??"":"");
  f.oldPrice.value=x&&Object.hasOwn(x,"oldPrice")?(x.oldPrice??""):(same?p.oldPrices?.[region]??"":"");
  for(const k of ["points","giftCost","stock"])f[k].value=x?.[k]??0;f.campaign.value=x?.campaign||"none";
 }
 async function load(){
  const g=++version;loading=true;current=null;setStatus("جارٍ تحميل إعدادات الدولة…");market.querySelector('[type=submit]').disabled=true;product.querySelector('[type=submit]').disabled=true;
  try{const c=country.value,m=await call("market",{country:c});if(g!==version)return;current=m;market.elements.currency.value=m.currency;market.elements.enabled.checked=m.enabled;market.elements.trackingEnabled.checked=!!m.trackingEnabled;market.elements.depositEnabled.checked=!!m.depositEnabled;market.elements.deposit.value=(Number(m.depositMinor)||0)/scale(m.currency);syncDeposit();wallets.replaceChildren();m.wallets.forEach(walletRow);
   const old=product.elements.productId.value;product.elements.productId.replaceChildren(...products.map(p=>new Option(p.name,p.id)));if(old)product.elements.productId.value=old;fillProduct();setStatus("");
  }catch(e){if(g===version)setStatus(e.message);}
  finally{if(g===version){loading=false;market.querySelector('[type=submit]').disabled=!current;product.querySelector('[type=submit]').disabled=!current;}}
 }
 async function save(form,fn){if(loading)return;const btn=form.querySelector('[type=submit]');btn.disabled=true;setStatus("جارٍ الحفظ…");try{await fn();setStatus("تم الحفظ بنجاح.");}catch(e){setStatus(e.message||"تعذّر الحفظ.");}finally{btn.disabled=false;}}
 country.onchange=()=>{account.querySelector("#maBalance").replaceChildren();account.elements.lotId.replaceChildren(new Option("جميع النقاط النشطة",""));load();};product.elements.productId.onchange=fillProduct;
 $("#maAddWallet").onclick=()=>{if(wallets.children.length<12)walletRow();};
 market.onsubmit=e=>{e.preventDefault();save(market,async()=>{const values=[...wallets.children].map(row=>({id:row.dataset.id,name:row.querySelector('[data-w=name]').value,receiver:row.querySelector('[data-w=receiver]').value,instructions:row.querySelector('[data-w=instructions]').value,enabled:row.querySelector('[data-w=enabled]').checked}));const f=market.elements,currency=f.currency.value.toUpperCase(),trackingEnabled=f.trackingEnabled.checked,depositEnabled=trackingEnabled&&f.depositEnabled.checked;const depositMinor=currency==="USD"?500:Math.round(Number(f.deposit.value||0)*scale(currency));if(depositEnabled&&(!Number.isSafeInteger(depositMinor)||depositMinor<=0))throw new Error("حدد قيمة عربون صحيحة بالعملة المحلية.");await call("adminMarket",{country:country.value,currency,enabled:f.enabled.checked,wallets:values,trackingEnabled,depositEnabled,depositMinor});await load();});};
 product.onsubmit=e=>{e.preventDefault();save(product,async()=>{const f=product.elements,p={price:f.price.value===""?null:Number(f.price.value),oldPrice:f.oldPrice.value===""?null:Number(f.oldPrice.value),points:Number(f.points.value),giftCost:Number(f.giftCost.value),stock:Number(f.stock.value),campaign:f.campaign.value,expectedRevision:current?.products?.[f.productId.value]?.revision??0};await call("adminProduct",{country:country.value,productId:f.productId.value,product:p});await load();});};
 $("#maLoadPeople").onclick=async()=>{try{const people=await storeData.listProfiles();account.elements.uid.replaceChildren(new Option("اختر حساباً",""),...people.map(p=>new Option([p.fullName,p.email,p.code,p.country].filter(Boolean).join(" · "),p.id)));}catch(e){setStatus(e.message);}};
 async function loadBP(){if(!account.elements.uid.value)return;const uid=account.elements.uid.value,c=country.value;try{const w=await call("adminWallet",{uid,country:c});if(uid!==account.elements.uid.value||c!==country.value)return;$("#maBalance").innerHTML='<strong>الرصيد: '+h(w.balance)+' BP</strong><p>النقاط المستحقة للخصم: '+h(w.debt)+'</p><p>تنتهي قريباً: '+h(w.expiring)+' BP</p>';account.elements.lotId.replaceChildren(new Option("جميع النقاط النشطة",""),...w.lots.map(l=>new Option(l.remaining+" BP · "+new Date(l.expiresAt).toLocaleDateString("ar-LB"),l.id)));}catch(e){setStatus(e.message);}}
 $("#maLoadBP").onclick=loadBP;account.elements.uid.onchange=loadBP;
 account.onsubmit=e=>{e.preventDefault();const f=account.elements;if(!confirm("تأكيد تعديل النقاط؟ سيتم تسجيل هوية الأدمن والسبب."))return;const kind=f.kind.value,expiry=f.expires.value;
  if(kind==="expiry"&&!expiry)return setStatus("اختر تاريخ الانتهاء.");
  // End of the selected day in Beirut; Intl computes its actual offset.
  let expiresAt=0;if(expiry){const utc=Date.parse(expiry+"T23:59:59Z");const tz=new Intl.DateTimeFormat("en",{timeZone:"Asia/Beirut",timeZoneName:"shortOffset"}).formatToParts(new Date(utc)).find(p=>p.type==="timeZoneName")?.value||"GMT+2";const m=tz.match(/GMT([+-])(\d+)(?::(\d+))?/);expiresAt=utc-(m?(m[1]==="+"?1:-1)*(Number(m[2])*60+Number(m[3]||0))*60000:0);}
  const d={country:country.value,uid:f.uid.value,kind,points:Number(f.points.value)||0,lotId:f.lotId.value,expiresAt,reason:f.reason.value.trim()};const sig=JSON.stringify(d);if(adjustKey?.sig!==sig)adjustKey={sig,key:crypto.randomUUID()};
  save(account,async()=>{await call("adminAdjust",{...d,key:adjustKey.key});adjustKey=null;f.reason.value="";await loadBP();});
 };
 function renderAlerts(alerts){$("#maAlertState").textContent=alerts.length+" عملية تحويل";$("#maAlerts").innerHTML=alerts.map(a=>'<article class="admin-order"><strong>'+h(a.customerName)+'</strong><p>'+h(a.country)+' · '+h(a.walletName)+' · '+h(pricing.money(a.total,a.currency))+'</p><small dir="ltr">'+h(a.orderId)+'</small></article>').join("")||"<p>لا توجد إشعارات.</p>";}
 $("#maRefreshAlerts").onclick=async()=>{try{renderAlerts(await call("adminAlerts"));}catch(e){setStatus(e.message);}};
 let unsubscribe;
 function alerts(){unsubscribe?.();unsubscribe=storeData.watchAlerts(a=>renderAlerts(a.slice(0,100)),e=>$("#maAlertState").textContent=e.message);}
 async function loadGifts(){try{const found=await call("adminRedemptions");$("#maGifts").innerHTML=found.map(g=>'<article class="admin-order"><strong>'+h(products.find(p=>p.id===g.productId)?.name||g.productId)+'</strong><p>'+h(g.country)+' · '+h(g.points)+' BP · '+h(g.status)+'</p><small>'+h(g.customerUid)+'</small>'+(g.status==="pending"?'<button type="button" data-fulfill="'+h(g.id)+'">تأكيد تسليم الهدية</button>':'')+'</article>').join("")||"<p>لا توجد طلبات.</p>";}catch(e){setStatus(e.message);}}
 $("#maRefreshGifts").onclick=loadGifts;
 $("#maGifts").onclick=async e=>{const b=e.target.closest("[data-fulfill]");if(!b||!confirm("تأكيد تسليم الهدية؟"))return;b.disabled=true;try{await call("adminFulfill",{id:b.dataset.fulfill});await loadGifts();}catch(e){setStatus(e.message);b.disabled=false;}};
 return {open(){load();alerts();loadGifts();},close(){unsubscribe?.();unsubscribe=null;}};
}
