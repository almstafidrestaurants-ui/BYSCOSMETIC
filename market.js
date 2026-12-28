/* Shared country, loyalty and transfer UI. No local balance or fabricated payment receipt. */
const BYS_MARKET=(()=>{
 const legacy={LB:"USD",SY:"SYP",JO:"JOD",KW:"KWD",EG:"EGP"};
 const words={
 en:{gifts:"Gifts",rewards:"BYS Rewards",member:"Member",points:"Points",balance:"Available balance",list:"Available gifts",signin:"Sign in to see your points",none:"No gifts are currently available in this country.",offer:"Offer",black:"Black Friday",redeem:"Redeem",notEnough:"Not enough BP",stock:"Available",expiry:"Points expire soon",expires:"Next expiry",loading:"Loading secure balance…",unavailable:"Unable to verify current data. Try again.",refresh:"Refresh",payment:"Choose payment method",noWallet:"No payment wallet is currently configured for this country.",manual:"Manual transfer",receiver:"Receiving account",transfer:"Transfer reference",submit:"Submit transfer for review",order:"Order",start:"Create order and view payment details",pending:"Transfer submitted for review. Points are added only after confirmation.",resume:"Unfinished transfers",copy:"Copy",success:"Gift request saved.",confirm:"Redeem this gift for",retry:"Try again",location:"Country detected from network; change it if incorrect.",estimate:"Points after confirmed purchase",locked:"This is a pending payment, not a verified receipt.",review:"Waiting for payment review",login:"Sign in",debt:"Points adjustment outstanding"},
 ar:{gifts:"الهدايا",rewards:"مكافآت BYS",member:"العضوية",points:"النقاط",balance:"الرصيد المتاح",list:"الهدايا المتاحة",signin:"سجّل الدخول لعرض نقاطك",none:"لا توجد هدايا متاحة حالياً في هذه الدولة.",offer:"عرض",black:"بلاك فرايدي",redeem:"استبدال",notEnough:"النقاط غير كافية",stock:"متوفر",expiry:"نقاطك ستنتهي قريباً",expires:"أقرب تاريخ انتهاء",loading:"جارٍ التحقق من رصيدك…",unavailable:"تعذّر التحقق من البيانات. حاول مجدداً.",refresh:"تحديث",payment:"اختر وسيلة الدفع",noWallet:"لا توجد محفظة دفع مفعّلة لهذه الدولة حالياً.",manual:"تحويل يدوي",receiver:"معرّف الاستلام",transfer:"رقم عملية التحويل",submit:"إرسال التحويل للمراجعة",order:"الطلب",start:"تثبيت الطلب وعرض بيانات الدفع",pending:"تم إرسال التحويل للمراجعة. تُضاف النقاط بعد التأكيد فقط.",resume:"التحويلات غير المكتملة",copy:"نسخ",success:"تم حفظ طلب الهدية.",confirm:"استبدال هذه الهدية مقابل",retry:"إعادة المحاولة",location:"تم تحديد الدولة من الشبكة؛ غيّرها إذا كانت غير صحيحة.",estimate:"النقاط بعد تأكيد الشراء",locked:"طلب دفع غير مؤكد، وليس إيصالاً موثقاً.",review:"بانتظار مراجعة الدفع",login:"تسجيل الدخول",debt:"نقاط مستحقة بسبب تعديل سابق"},
 de:{gifts:"Geschenke",rewards:"BYS Rewards",member:"Mitglied",points:"Punkte",balance:"Verfügbares Guthaben",list:"Verfügbare Geschenke",signin:"Anmelden, um Punkte zu sehen",none:"Derzeit keine Geschenke in diesem Land verfügbar.",offer:"Angebot",black:"Black Friday",redeem:"Einlösen",notEnough:"Nicht genug BP",stock:"Verfügbar",expiry:"Punkte verfallen bald",expires:"Nächster Verfall",loading:"Punktestand wird geprüft…",unavailable:"Daten nicht verfügbar. Erneut versuchen.",refresh:"Aktualisieren",payment:"Zahlungsmethode wählen",noWallet:"Keine Wallet für dieses Land aktiviert.",manual:"Manuelle Überweisung",receiver:"Empfängerkonto",transfer:"Transaktionsreferenz",submit:"Überweisung zur Prüfung senden",order:"Bestellung",start:"Bestellung erstellen und Zahlungsdaten anzeigen",pending:"Überweisung zur Prüfung gesendet. Punkte erst nach Bestätigung.",resume:"Offene Überweisungen",copy:"Kopieren",success:"Geschenk angefordert.",confirm:"Geschenk einlösen für",retry:"Erneut versuchen",location:"Land über Netzwerk erkannt; bei Bedarf ändern.",estimate:"Punkte nach bestätigtem Kauf",locked:"Ausstehende Zahlung, kein verifizierter Beleg.",review:"Zahlungsprüfung ausstehend",login:"Anmelden",debt:"Ausstehende Punktekorrektur"}
 };
 const t=k=>(words[document.documentElement.lang]||words.en)[k]||k;
 const h=v=>escapeHtml(v);
 let config=null,region="",products={},ready=false,unsub=null,generation=0,wallet=null,walletOwner="",walletLoading=false,walletError=false,detectBusy=false,detectedAt=0;
 let giftIndex=0,giftTimer,redeemBusy=false,lastWarning="",activeTransfer=null;
 const lang=()=>document.documentElement.lang||"en";
 const currency=c=>(c===region&&config?.currency)||legacy[c]||"USD";
 const configured=c=>!!legacy[c]||c===region&&!!config;
 const local=p=>products[p.id]||{};
 const value=(p,k,c=countryCode)=>{const entry=c===region?local(p):{};if(Object.hasOwn(entry,k))return entry[k];if(c===region&&config?.enabled===false)return null;const k2=k==="price"?"prices":"oldPrices",base=configured(c)?c:"LB";return currency(c)===(legacy[base]||"USD")?(p[k2]?.[base]??null):null;};
 const points=p=>Number.isSafeInteger(local(p).points)&&ready?local(p).points:0;
 const bp=p=>ready?'<span class="bp-badge" dir="ltr">BP '+points(p)+'</span>':'';
 const label=c=>{try{return new Intl.DisplayNames([lang()],{type:"region"}).of(c)}catch{return c;}};
 const enabled=()=>config?.enabled!==false;
 const wallets=()=>ready&&enabled()?(config?.wallets||[]).filter(w=>w.enabled):[];
 function start(c){
  if(!storeData)return;
  if(region===c&&unsub)return;
  activeTransfer=null;
  unsub?.();const notice=document.getElementById("bpExpiryNotice");if(notice)notice.hidden=true;region=c;config=null;products={};ready=false;wallet=null;walletError=false;walletLoading=false;giftIndex=0;
  const g=++generation;
  unsub=storeData.watchMarket(c,({config:m,products:p})=>{
   if(g!==generation)return;
   config=m;products=p;ready=true;
   updateHeader();renderAll();
   if(currentView==="product"&&currentProductId)showProduct(currentProductId);
  },()=>{if(g!==generation)return;ready=false;renderAll();});
  refreshWallet();
 }
 function updateHeader(){const el=document.querySelector("#changeCountry");const country=COUNTRIES.find(x=>x.code===countryCode);if(el&&country)el.textContent=country.flag+" "+label(countryCode)+" · "+currency(countryCode)+" ▾";}
 async function detect(force=false){
  if(detectBusy||(!force&&Date.now()-detectedAt<60000))return;
  detectBusy=true;detectedAt=Date.now();
  try{
   // Only country-level network lookup, never GPS coordinates. A manual selector remains available.
   const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),4000);
   let response;try{response=await fetch("https://ipapi.co/country/",{signal:controller.signal,cache:"no-store"});}finally{clearTimeout(timer);}
   if(!response.ok)return;
   const c=(await response.text()).trim().toUpperCase();
   if(!COUNTRIES.some(x=>x.code===c)||c===countryCode)return;
   if(orderSaving||document.querySelector("#paymentOptions:not([hidden])"))return;
   // Preserve carts per country rather than mixing currencies.
   save("bys-cart-"+countryCode,cart);
   countryCode=c;save("bys-country",c);cart=loadSaved("bys-cart-"+c,{});save("bys-cart",cart);
   start(c);updateHeader();renderAll();showToast(t("location"));
  }catch{}finally{detectBusy=false;}
 }
 function refreshLocale(){updateHeader();if(currentView==="gifts")renderGifts();const nav=document.querySelector('[data-view="gifts"] small');if(nav)nav.textContent=t("gifts");}
 async function refreshWallet(){
  const user=typeof firebaseAccount==="undefined"?null:firebaseAccount?.user;
  const owner=user?.uid||"",c=countryCode,g=generation;
  if(!user||!isVerifiedUser(user)||!storeData){activeTransfer=null;wallet=null;walletOwner="";walletLoading=false;const notice=document.getElementById("bpExpiryNotice");if(notice)notice.hidden=true;renderGifts();return;}
  if(walletOwner!==owner){activeTransfer=null;wallet=null;walletOwner=owner;}
  walletLoading=true;walletError=false;renderGifts();
  try{const result=await storeData.market("wallet",{country:c});if(g!==generation||firebaseAccount?.user?.uid!==owner)return;wallet=result;
   if(result.expiring>0){const marker=owner+":"+c+":"+Math.floor(result.serverTime/86400000)+":"+result.nextExpiry;if(lastWarning!==marker){lastWarning=marker;showToast(t("expiry")+" · "+result.expiring+" BP");}}
   const notice=document.getElementById("bpExpiryNotice");if(notice){notice.hidden=!result.expiring;notice.textContent=t("expiry")+" · "+result.expiring+" BP";}
  }
  catch{if(g===generation&&firebaseAccount?.user?.uid===owner){walletError=true;wallet=null;}}
  finally{if(g===generation&&firebaseAccount?.user?.uid===owner){walletLoading=false;renderGifts();}}
 }
 function gifts(){return PRODUCTS.filter(p=>ready&&enabled()&&["offer","black-friday"].includes(local(p).campaign)&&Number.isInteger(local(p).giftCost)&&local(p).giftCost>0&&local(p).stock>0);}
 function renderGifts(){
  const root=document.getElementById("giftsContent");if(!root)return;
  const user=typeof firebaseAccount==="undefined"?null:firebaseAccount?.user;
  const profile=typeof signedInProfile==="undefined"?{}:signedInProfile;
  const valid=wallet&&walletOwner===user?.uid;
  const giftsList=gifts(),balance=valid?wallet.balance:0;
  const flag=COUNTRIES.find(x=>x.code===countryCode)?.flag||"";
  const total=valid?new Intl.NumberFormat(lang()).format(balance):"—";
  const name=user?(profile.fullName||user.displayName||t("member")):t("signin");
  const expiry=valid&&wallet.nextExpiry?new Date(wallet.nextExpiry).toLocaleDateString(lang()):"";
  const warning=valid&&wallet.expiring>0?'<div class="reward-warning" role="status"><i data-lucide="clock-3"></i><div><strong>'+h(t("expiry"))+'</strong><span>'+h(wallet.expiring)+' BP · '+h(expiry)+'</span></div></div>':"";
  const card=p=>{const l=local(p),eligible=valid&&!wallet.debt&&balance>=l.giftCost&&!redeemBusy;
   return '<article class="gift-item"><button class="gift-photo" data-product="'+h(p.id)+'"><img src="'+h(cardImageOf(imageOf(p)))+'" data-fallback="'+h(imageOf(p))+'" alt="'+h(p.name)+'" loading="lazy"></button><div class="gift-meta"><span class="gift-campaign">'+h(t(l.campaign==="black-friday"?"black":"offer"))+'</span><h3>'+h(p.name)+'</h3><p><strong dir="ltr">'+h(l.giftCost)+' BP</strong><span>'+h(t("stock"))+' · '+h(l.stock)+'</span></p><button class="reward-redeem" type="button" data-redeem="'+h(p.id)+'" '+(eligible?"":"disabled")+'>'+h(eligible?t("redeem"):user?t("notEnough"):t("signin"))+'</button></div></article>';
  };
  if(giftIndex>=giftsList.length)giftIndex=0;
  const featured=giftsList[giftIndex],campaign=featured?local(featured):null;
  root.innerHTML='<div class="reward-member"><div class="reward-avatar"><img src="images/bys-logo.jpeg" alt="BYS"></div><div class="reward-identity"><small>'+h(t("member"))+' · '+h(flag+" "+label(countryCode))+'</small><strong>'+h(name)+'</strong>'+(profile.consultantCode?'<span dir="ltr">'+h(profile.consultantCode)+'</span>':user?'<span>'+h(profile.phone||user.email||"")+'</span>':'<button data-view="account" class="reward-link">'+h(t("login"))+'</button>')+'</div><button data-view="account" aria-label="'+h(t("member"))+'" class="reward-account"><i data-lucide="user-round"></i></button></div>'+
   '<div class="reward-stats"><div><i data-lucide="shopping-bag"></i><strong dir="ltr">'+h(total)+' <small>BP</small></strong><span>'+h(t("balance"))+'</span></div><div><i data-lucide="gift"></i><strong>'+giftsList.length+'</strong><span>'+h(t("list"))+'</span></div></div>'+
   (walletLoading?'<p class="reward-status">'+h(t("loading"))+'</p>':walletError?'<p class="reward-status">'+h(t("unavailable"))+'</p>':"")+warning+
   (featured?'<div class="reward-feature"><div class="reward-feature-copy"><span>'+h(t(campaign.campaign==="black-friday"?"black":"offer"))+'</span><h2>'+h(featured.name)+'</h2><strong dir="ltr">'+campaign.giftCost+' BP</strong><button data-product="'+h(featured.id)+'" aria-label="'+h(featured.name)+'">›</button></div><img src="'+h(imageOf(featured))+'" alt="'+h(featured.name)+'" data-fallback="'+h(sampleOf(featured))+'"></div><div class="reward-dots" aria-label="Offers">'+giftsList.slice(0,10).map((p,i)=>'<button type="button" data-gift-slide="'+i+'" aria-label="'+h(p.name)+'" class="'+(i===giftIndex?"active":"")+'"></button>').join("")+'</div>':'<div class="reward-empty"><i data-lucide="gift"></i><p>'+h(ready?t("none"):t("unavailable"))+'</p></div>')+
   '<div class="reward-list-heading"><h2>'+h(t("list"))+'</h2><button data-reward-refresh class="reward-link"><i data-lucide="refresh-cw"></i>'+h(t("refresh"))+'</button></div>'+
   (giftsList.length?'<div class="reward-grid">'+giftsList.map(card).join("")+'</div>':"")+
   '<div class="reward-balance-footer"><span>'+h(t("balance"))+'</span><strong dir="ltr">'+h(total)+' BP</strong>'+(expiry?'<small>'+h(t("expires"))+' · '+h(expiry)+'</small>':"")+(valid&&wallet.debt?'<small>'+h(t("debt"))+' · '+wallet.debt+' BP</small>':"")+'</div>';
  if(window.lucide&&currentView==="gifts")lucide.createIcons();
 }
 async function redemption(id){
  if(redeemBusy)return;
  const p=PRODUCTS.find(p=>p.id===id);if(!p||!window.confirm(t("confirm")+" "+local(p).giftCost+" BP?"))return;
  const c=countryCode,user=firebaseAccount?.user;if(!user)return;
  const signature=JSON.stringify([user.uid,c,id,"redeem"]),k=requestKey(signature);
  redeemBusy=true;renderGifts();
  try{await storeData.market("redeem",{country:c,productId:id,key:k});finishRequest(signature);showToast(t("success"));await refreshWallet();}
  catch(e){showToast(e.message||t("unavailable"));}
  finally{redeemBusy=false;renderGifts();}
 }
 function methods(){
  const ws=wallets();
  return '<h3>'+h(t("payment"))+'</h3><div class="payment-method-list">'+(ws.length?ws.map(w=>'<button class="payment-method" data-payment="'+h(w.id)+'" type="button"><span class="payment-mark">'+h(w.name.slice(0,2).toUpperCase())+'</span><span class="payment-label">'+h(w.name)+'<small>'+h(t("manual"))+'</small></span><span>›</span></button>').join(""):'<p>'+h(t("noWallet"))+'</p>')+'</div><div id="paymentSelection" class="payment-selection" hidden></div><div id="pendingTransfers"></div>';
 }
 function renderTransfer(result){
  const panel=document.querySelector("#paymentSelection")||document.querySelector("#pendingTransfers");if(!panel)return;
  activeTransfer=result;const options=document.querySelector("#paymentOptions");if(options)options.hidden=false;
  panel.hidden=false;panel.innerHTML='<div class="whish-manual-box"><strong>'+h(result.walletName)+'</strong><div class="whish-transfer-amount">'+h(BYS_SALES.money(result.total,result.currency))+'</div><small>'+h(t("order"))+' · '+h(result.id.slice(0,12))+'</small><p>'+h(t("receiver"))+'</p><div class="reward-receiver"><strong dir="ltr">'+h(result.receiver)+'</strong><button type="button" data-copy-receiver="'+h(result.receiver)+'">'+h(t("copy"))+'</button></div><p>'+h(result.instructions)+'</p><p>'+h(t("locked"))+'</p><form id="marketTransferForm"><label>'+h(t("transfer"))+' <input name="reference" required maxlength="100" autocomplete="off"></label><button class="checkout" type="submit">'+h(t("submit"))+'</button><p role="status"></p></form></div>';
  panel.querySelector("form").addEventListener("submit",async ev=>{
   ev.preventDefault();const form=ev.currentTarget,btn=form.querySelector("button"),status=form.querySelector('[role="status"]');
   if(orderSaving)return;orderSaving=true;btn.disabled=true;
   try{
    await storeData.market("submitPayment",{orderId:result.id,reference:form.elements.reference.value});
    // Email is best-effort using the existing notification service. The server also saves a dashboard alert.
    storeData.notifyTransfer(result.id).catch(()=>{});
    const receipt=document.querySelector("#cartOrderReceipt");receipt.textContent=t("pending")+" · "+result.id.slice(0,12);receipt.hidden=false;
    activeTransfer=null;panel.innerHTML='<p role="status">'+h(t("pending"))+'</p>';showToast(t("pending"));
   }catch(e){status.textContent=e.message||t("unavailable");btn.disabled=false;}
   finally{orderSaving=false;}
  });
 }
 async function pending(){
  const root=document.querySelector("#pendingTransfers");if(!root||!firebaseAccount?.user)return;
  if(activeTransfer&&!document.querySelector("#marketTransferForm"))renderTransfer(activeTransfer);
  try{const found=await storeData.market("myOrders");if(!root.isConnected)return;
   root.innerHTML=found.length?'<h3>'+h(t("resume"))+'</h3>'+found.map((o,i)=>'<button class="payment-method" type="button" data-resume-order="'+i+'">'+h(o.walletName)+' · '+h(BYS_SALES.money(o.total,o.currency))+' · '+h(o.id.slice(0,8))+'</button>').join(""):"";
   root.querySelectorAll("[data-resume-order]").forEach(b=>b.addEventListener("click",()=>renderTransfer(found[Number(b.dataset.resumeOrder)])));
  }catch{}
 }
 function choosePayment(id){
  if(orderSaving||!ready||!catalogAvailable||!profileIsComplete()||!isVerifiedUser(firebaseAccount?.user))return showToast(t("unavailable"));
  const w=wallets().find(w=>w.id===id),items=PRODUCTS.filter(p=>cart[p.id]>0);
  if(!w||!items.length||items.some(p=>priceOf(p)===null))return showToast(t("unavailable"));
  const pricing=consultantCartPricing(items),panel=document.querySelector("#paymentSelection");
  panel.hidden=false;panel.innerHTML='<div class="whish-manual-box"><strong>'+h(w.name)+'</strong><div class="whish-transfer-amount">'+h(BYS_SALES.money(pricing.total,pricing.currency))+'</div><button type="button" class="checkout">'+h(t("start"))+'</button><p role="status"></p></div>';
  const c=countryCode,user=firebaseAccount.user,lines=items.map(p=>({id:p.id,quantity:cart[p.id]}));
  const signature=JSON.stringify([user.uid,c,id,lines,pricing.total]);
  panel.querySelector("button").addEventListener("click",async ev=>{
   if(orderSaving||countryCode!==c||firebaseAccount.user!==user)return;
   const btn=ev.currentTarget,status=panel.querySelector('[role="status"]');orderSaving=true;btn.disabled=true;
   try{const result=await storeData.market("createOrder",{country:c,lines,walletId:id,expectedTotal:pricing.total,key:requestKey(signature)});
    finishRequest(signature);for(const line of lines){const remaining=(cart[line.id]||0)-line.quantity;if(remaining>0)cart[line.id]=remaining;else delete cart[line.id];}save("bys-cart",cart);
    // Keep cart and transfer details visible even when the order emptied the shopping bag.
    renderCart();renderTransfer(result);
   }catch(e){status.textContent=e.message||t("unavailable");btn.disabled=false;}finally{orderSaving=false;}
  });
 }
 document.addEventListener("click",e=>{
  const b=e.target.closest("button");if(!b)return;
  if(b.dataset.redeem)redemption(b.dataset.redeem);
  if(b.hasAttribute("data-reward-refresh")){refreshWallet();}
  if(b.dataset.giftSlide!==undefined){giftIndex=Number(b.dataset.giftSlide);renderGifts();}
  if(b.dataset.copyReceiver){if(!navigator.clipboard){showToast(b.dataset.copyReceiver);return;}navigator.clipboard.writeText(b.dataset.copyReceiver).then(()=>showToast(t("copy"))).catch(()=>showToast(b.dataset.copyReceiver));}
 });
 document.addEventListener("visibilitychange",()=>{if(!document.hidden){detect();if(currentView==="gifts")refreshWallet();}});
 new MutationObserver(refreshLocale).observe(document.documentElement,{attributes:true,attributeFilter:["lang"]});
 setInterval(()=>{if(currentView==="gifts"&&!document.hidden&&gifts().length>1&&!matchMedia("(prefers-reduced-motion: reduce)").matches){giftIndex=(giftIndex+1)%Math.min(10,gifts().length);renderGifts();}},6500);
 return {start,detect,value,points,bp,currency,ready:()=>ready,renderGifts,refreshWallet,updateHeader,refreshLocale,t,methods,choosePayment,pending};
})();
