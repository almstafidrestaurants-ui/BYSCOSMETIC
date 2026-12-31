/* Shared country, loyalty and transfer UI. No local balance or fabricated payment receipt. */
const BYS_MARKET=(()=>{
 const legacy=BYS_MARKET_PRICES.legacy;
 const words={
 en:{gifts:"Gifts",rewards:"BYS Rewards",member:"Member",points:"Points",balance:"Available balance",list:"Available gifts",signin:"Sign in to see your points",none:"No gifts are currently available in this country.",offer:"Offer",black:"Black Friday",redeem:"Redeem",notEnough:"Not enough BP",stock:"Available",expiry:"Points expire soon",expires:"Next expiry",loading:"Loading secure balance…",unavailable:"Unable to verify current data. Try again.",refresh:"Refresh",payment:"Choose payment method",noWallet:"No payment wallet is currently configured for this country.",manual:"Manual transfer",receiver:"Wallet number / ID",transfer:"Transfer reference",submit:"Submit transfer for review",order:"Order",start:"Create order and view payment details",pending:"Transfer submitted for review. Points are added only after confirmation.",resume:"Unfinished transfers",copy:"Copy",success:"Gift request saved.",confirm:"Redeem this gift for",retry:"Try again",location:"Country detected from network; automatically.",estimate:"Points after confirmed purchase",locked:"This is a pending payment, not a verified receipt.",review:"Waiting for payment review",login:"Sign in",debt:"Points adjustment outstanding"},
 ar:{gifts:"الهدايا",rewards:"مكافآت BYS",member:"العضوية",points:"النقاط",balance:"الرصيد المتاح",list:"الهدايا المتاحة",signin:"سجّل الدخول لعرض نقاطك",none:"لا توجد هدايا متاحة حالياً في هذه الدولة.",offer:"عرض",black:"بلاك فرايدي",redeem:"استبدال",notEnough:"النقاط غير كافية",stock:"متوفر",expiry:"نقاطك ستنتهي قريباً",expires:"أقرب تاريخ انتهاء",loading:"جارٍ التحقق من رصيدك…",unavailable:"تعذّر التحقق من البيانات. حاول مجدداً.",refresh:"تحديث",payment:"اختر وسيلة الدفع",noWallet:"لا توجد محفظة دفع مفعّلة لهذه الدولة حالياً.",manual:"تحويل يدوي",receiver:"رقم المحفظة / ID",transfer:"رقم عملية التحويل",submit:"إرسال التحويل للمراجعة",order:"الطلب",start:"تثبيت الطلب وعرض بيانات الدفع",pending:"تم إرسال التحويل للمراجعة. تُضاف النقاط بعد التأكيد فقط.",resume:"التحويلات غير المكتملة",copy:"نسخ",success:"تم حفظ طلب الهدية.",confirm:"استبدال هذه الهدية مقابل",retry:"إعادة المحاولة",location:"تم تحديد الدولة من الشبكة؛ تلقائياً.",estimate:"النقاط بعد تأكيد الشراء",locked:"طلب دفع غير مؤكد، وليس إيصالاً موثقاً.",review:"بانتظار مراجعة الدفع",login:"تسجيل الدخول",debt:"نقاط مستحقة بسبب تعديل سابق"},
 de:{gifts:"Geschenke",rewards:"BYS Rewards",member:"Mitglied",points:"Punkte",balance:"Verfügbares Guthaben",list:"Verfügbare Geschenke",signin:"Anmelden, um Punkte zu sehen",none:"Derzeit keine Geschenke in diesem Land verfügbar.",offer:"Angebot",black:"Black Friday",redeem:"Einlösen",notEnough:"Nicht genug BP",stock:"Verfügbar",expiry:"Punkte verfallen bald",expires:"Nächster Verfall",loading:"Punktestand wird geprüft…",unavailable:"Daten nicht verfügbar. Erneut versuchen.",refresh:"Aktualisieren",payment:"Zahlungsmethode wählen",noWallet:"Keine Wallet für dieses Land aktiviert.",manual:"Manuelle Überweisung",receiver:"Wallet-Nummer / ID",transfer:"Transaktionsreferenz",submit:"Überweisung zur Prüfung senden",order:"Bestellung",start:"Bestellung erstellen und Zahlungsdaten anzeigen",pending:"Überweisung zur Prüfung gesendet. Punkte erst nach Bestätigung.",resume:"Offene Überweisungen",copy:"Kopieren",success:"Geschenk angefordert.",confirm:"Geschenk einlösen für",retry:"Erneut versuchen",location:"Land über Netzwerk erkannt; automatisch.",estimate:"Punkte nach bestätigtem Kauf",locked:"Ausstehende Zahlung, kein verifizierter Beleg.",review:"Zahlungsprüfung ausstehend",login:"Anmelden",debt:"Ausstehende Punktekorrektur"}
 };
 const t=k=>(words[document.documentElement.lang]||words.en)[k]||k;
 const h=v=>escapeHtml(v);
 let config=null,region="",products={},ready=false,unsub=null,generation=0,wallet=null,walletOwner="",walletLoading=false,walletError=false,detectBusy=false,detectedAt=0;
 let locationVerified=false,locationFailed=false,roleError=false;
 let countrySource="",confirmedCountry="",confirmedAt=0,deliveryChoice="";
 const nativeApp=()=>typeof BYS_COUNTRY_NATIVE!=="undefined"&&BYS_COUNTRY_NATIVE.app();
 const freshCountry=()=>Date.now()-detectedAt<15*60*1000;
 const countryConfirmed=()=>locationVerified&&(!nativeApp()||(freshCountry()&&(countrySource==="gps"||(confirmedCountry===countryCode&&Date.now()-confirmedAt<15*60*1000))));
 const locText=(ar,en,de)=>({ar,en,de})[lang()]||en;
 const confirmText=()=>locText("أكد بلد التسجيل أو التوصيل","Confirm your registration or delivery country","Registrierungs- oder Lieferland bestätigen");
 function confirmCountry(choice){
  if(!nativeApp()||detectBusy||countrySource==="gps"||!COUNTRIES.some(x=>x.code===choice))return false;
  confirmedCountry=choice;confirmedAt=Date.now();deliveryChoice=choice;
  // A delivery address country is a user declaration, never proof of physical location.
  if(!locationVerified||choice!==countryCode)applyCountry(choice,"delivery");
  else {locationStatus();renderAll();}
  showToast(locText("تم تأكيد بلد التوصيل. تابع العملية.","Delivery country confirmed. Continue.","Lieferland bestätigt. Weiter."));
  return true;
 }
 function showCountryConfirmation(){
  if(!nativeApp()||detectBusy||countrySource==="gps")return false;
  const dialog=document.getElementById("marketCountryConfirmDialog");
  if(!dialog)return false;
  dialog.querySelector("[data-country-confirm-text]").textContent=confirmText();
  const choice=dialog.querySelector("[data-country-choice]");
  const preferred=locationVerified?countryCode:signedInProfile?.country||"";
  choice.replaceChildren();
  const placeholder=document.createElement("option");placeholder.value="";placeholder.textContent=locText("اختر بلد التوصيل","Choose delivery country","Lieferland wählen");choice.append(placeholder);
  for(const item of COUNTRIES){
   const option=document.createElement("option");option.value=item.code;option.textContent=item.flag+" "+label(item.code);choice.append(option);
  }
  choice.value=COUNTRIES.some(x=>x.code===preferred)?preferred:"";
  dialog.querySelector("[data-country-choice-label]").textContent=locText("بلد التوصيل","Delivery country","Lieferland");
  const gps=dialog.querySelector("[data-country-verify-gps]");
  gps.hidden=!BYS_COUNTRY_NATIVE.available();
  gps.textContent=locText("التحقق من موقع الهاتف","Verify phone location","Telefonstandort prüfen");
  dialog.querySelector("[data-country-confirm-action]").textContent=locText("تأكيد البلد","Confirm country","Land bestätigen");
  dialog.querySelector("[data-country-cancel]").textContent=locText("إلغاء","Cancel","Abbrechen");
  if(!dialog.open)dialog.showModal();
  return true;
 }
 // Optional device permission. A delivery country declaration is available only without device location.
 function requireTransaction(){
  if(countryConfirmed())return true;
  if(nativeApp()&&!detectBusy&&countrySource!=="gps"){
   showCountryConfirmation();return false;
  }
  showToast(locText("يجب تحديد البلد أولاً. أعد المحاولة بعد التحقق.","Determine your country first, then retry.","Zuerst das Land ermitteln und erneut versuchen."));
  void detect(true,false);
  return false;
 }
 let redeemBusy=false,lastWarning="",activeTransfer=null,marketError=false,walletClockAt=0,walletSeq=0;
 const lang=()=>document.documentElement.lang||"en";
 const countryWarning=()=>({ar:"يجب أن تكون في بلد تسجيل حسابك لإتمام الشراء",en:"Checkout requires your registered country",de:"Kauf nur im Registrierungsland möglich"})[lang()];
 const currency=c=>BYS_MARKET_PRICES.currency(c,c===region?config:null);
 let roleProducts={},roleContext="",roleReady=true,roleUnsub=null,roleSeq=0;
 const local=p=>BYS_MARKET_PRICES.merge(products[p.id],roleProducts[p.id]);
 function refreshRole(force=false){
  const user=firebaseAccount?.user,role=signedInProfile?.role, active=!!user&&["customer","merchant","consultant"].includes(role)&&signedInProfile?.country===region;
  const key=active?[user.uid,region,role].join("/"):"";
  if(key===roleContext&&!force)return;
  roleContext=key;roleUnsub?.();roleProducts={};roleReady=!active;roleError=false;const seq=++roleSeq;
  if(active&&storeData)roleUnsub=storeData.watchRoleProducts(region,role,p=>{if(seq!==roleSeq)return;roleProducts=p;roleReady=true;roleError=false;locationStatus();renderAll();if(currentView==="product"&&currentProductId)showProduct(currentProductId)},()=>{if(seq!==roleSeq)return;roleReady=false;roleError=true;locationStatus(true);renderAll();});
 }
 const value=(p,k,c=countryCode)=>{
  if(!locationVerified||!ready||c!==region||!roleReady||!profileLoaded||!catalogAvailable||!BYS_PRESENTATION.ready())return null;
  return BYS_MARKET_PRICES.value(p,k,c,config,products[p.id],roleProducts[p.id]);
 };
 const zeroPlaceholder=p=>locationVerified&&ready&&countryCode===region&&roleReady&&profileLoaded&&catalogAvailable&&!catalogError&&!marketError&&!roleError&&!locationFailed&&BYS_PRESENTATION.ready()&&!BYS_PRESENTATION.error()&&BYS_PRESENTATION.enabled("prices")&&BYS_PRESENTATION.visibleProduct(p)&&BYS_MARKET_PRICES.isTemporaryZero(value(p,"price"),countryCode,config);
 const points=p=>locationVerified&&ready&&roleReady&&BYS_PRESENTATION.ready()&&catalogAvailable&&BYS_PRESENTATION.enabled("earnPoints")&&Number.isSafeInteger(local(p).points)&&ready?local(p).points:0;
 const bp=p=>locationVerified&&ready&&roleReady&&BYS_PRESENTATION.enabled("points")?'<span class="bp-badge" dir="ltr"><span class="bp-mini-coin" aria-hidden="true">BP</span><strong>+'+points(p)+'</strong></span>':'';
 const label=c=>{try{return new Intl.DisplayNames([lang()],{type:"region"}).of(c)}catch{return c;}};
 const enabled=()=>config?.enabled!==false;
 const wallets=()=>locationVerified&&ready&&enabled()?(config?.wallets||[]).filter(w=>w.enabled):[];
 function start(c,force=false){
  if(!storeData)return;
  if(region===c&&unsub&&!force&&!marketError)return;
  activeTransfer=null;
  unsub?.();const notice=document.getElementById("bpExpiryNotice");if(notice)notice.hidden=true;region=c;config=null;products={};ready=false;BYS_TRACKING.marketChanged(null,false);wallet=null;walletError=false;walletLoading=false;marketError=false;walletSeq++;
  const g=++generation;
  unsub=storeData.watchMarket(c,({config:m,products:p})=>{
   if(g!==generation)return;
   config=m;products=p;ready=true;marketError=false;BYS_TRACKING.marketChanged(config,true);
   locationStatus();renderAll();
   if(currentView==="product"&&currentProductId)showProduct(currentProductId);
  },()=>{if(g!==generation)return;ready=false;marketError=true;BYS_TRACKING.marketChanged(null,false);locationStatus(true);renderAll();});
  refreshRole(force);refreshWallet();
 }
 function updateHeader(){
  const el=document.querySelector("#changeCountry"),country=COUNTRIES.find(x=>x.code===countryCode);
  if(el&&country)el.textContent=locationVerified?country.flag+" "+label(countryCode)+(ready&&region===countryCode?" · "+currency(countryCode):""):({ar:"جارٍ تحديد البلد",en:"Detecting country",de:"Land wird ermittelt"}[lang()]||"Detecting country");
 }
 function locationStatus(failed=false){
  const box=document.getElementById("marketLocationStatus");if(!box)return;
  failed=failed||locationFailed||marketError||roleError||catalogError||BYS_PRESENTATION.error();
  const needsConfirm=nativeApp()&&!detectBusy&&(locationVerified?countrySource!=="gps"&&!countryConfirmed():locationFailed);
  box.hidden=locationVerified&&ready&&BYS_PRESENTATION.ready()&&roleReady&&catalogAvailable&&!failed&&!needsConfirm;
  const msgs=failed?(locationVerified?{ar:"تعذر تحميل أسعار البلد. أعد المحاولة.",en:"Country prices unavailable. Please retry.",de:"Landespreise nicht verfügbar. Erneut versuchen."}:{ar:"تعذر تحديد البلد. أعد المحاولة.",en:"Country detection failed. Please retry.",de:"Land nicht ermittelt. Bitte erneut versuchen."}):(locationVerified?{ar:"جارٍ تحميل أسعار بلدك…",en:"Loading country prices…",de:"Landespreise werden geladen…"}:{ar:"جارٍ تحديد بلدك…",en:"Detecting your country…",de:"Land wird ermittelt…"});
  const message=detectBusy&&nativeApp()&&!locationVerified?locText("نحدد بلد التسوق. يمكنك رفض إذن الموقع وتأكيد بلد التوصيل بدلاً منه.","Detecting your shopping country. You can decline location and confirm delivery country instead.","Einkaufsland wird ermittelt. Standort kann abgelehnt und Lieferland bestätigt werden."):needsConfirm?locText(locationVerified?"أكد بلد التوصيل قبل التسجيل والشراء.":"تعذر تحديد البلد تلقائياً. اختر بلد التوصيل للمتابعة.",locationVerified?"Confirm your delivery country before registration and checkout.":"Could not detect the country automatically. Choose your delivery country to continue.",locationVerified?"Vor Registrierung und Kauf das Lieferland bestätigen.":"Land nicht automatisch erkannt. Lieferland wählen."):msgs[lang()]||msgs.en;
  box.querySelector("span").textContent=message;
  const retry=box.querySelector("button");
  retry.hidden=!failed&&!(needsConfirm&&BYS_COUNTRY_NATIVE.available());
  retry.textContent=needsConfirm?locText("تحقق بالموقع","Verify location","Standort prüfen"):locText("إعادة المحاولة","Retry","Erneut versuchen");
  const confirm=document.getElementById("confirmMarketCountry");
  if(confirm){confirm.hidden=!needsConfirm;confirm.textContent=locText("تأكيد البلد","Confirm country","Land bestätigen");}
  updateHeader();
 }
 function applyCountry(c,source){
  if(c!==countryCode){
   if(confirmedCountry!==c){confirmedCountry="";confirmedAt=0;deliveryChoice="";}
   save("bys-cart-"+countryCode,cart);countryCode=c;save("bys-country",c);cart=loadSaved("bys-cart-"+c,{});save("bys-cart",cart);
  }
  countrySource=source;detectedAt=Date.now();locationVerified=true;locationFailed=false;
  const forcePolicy=BYS_PRESENTATION.error()||roleError;start(c,marketError);watchPresentation(forcePolicy);
  if(currentView==="account"&&!signedInProfile.role){const site=COUNTRIES.find(x=>x.code===c);const name=document.getElementById("profileCountryName"),dial=document.getElementById("profileDial");if(name)name.value=site?.name||c;if(dial)dial.textContent=site?.dial||"";syncConsultantCode();updateQuickCode();}
  locationStatus();renderAll();if(currentView==="product"&&currentProductId)showProduct(currentProductId);
 }
 async function detect(force=false,interactive=false){
  if(detectBusy||(!force&&Date.now()-detectedAt<60000))return;
  if(orderSaving||redeemBusy)return;
  // A user-requested recheck still works inside the account or payment form.
  if(!nativeApp()&&!interactive&&(currentView==="cart"&&(document.querySelector("#marketTransferForm")||Object.values(cart).some(n=>n>0)&&document.querySelector("#paymentOptions:not([hidden])"))||currentView==="account"&&locationVerified&&!marketError&&!roleError&&!BYS_PRESENTATION.error()))return;
  if(nativeApp()&&!interactive&&currentView==="cart"&&document.querySelector("#marketTransferForm"))return;
  detectBusy=true;detectedAt=Date.now();locationVerified=false;locationFailed=false;countrySource="";locationStatus();renderAll();
  try{
   let c="";
   if(nativeApp()&&BYS_COUNTRY_NATIVE.available()){
    try{
     const result=await BYS_COUNTRY_NATIVE.lookup(interactive);
     if(result.status==="ok"&&COUNTRIES.some(x=>x.code===result.country)){c=result.country;countrySource="gps";}
    }catch{}
   }
   if(!c&&nativeApp()&&deliveryChoice&&confirmedCountry===deliveryChoice&&Date.now()-confirmedAt<15*60*1000&&COUNTRIES.some(x=>x.code===deliveryChoice)){c=deliveryChoice;countrySource="delivery";}
   if(!c){
    const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),6000);
    let response;try{response=await fetch("https://ipapi.co/country/",{signal:controller.signal,cache:"no-store"});}finally{clearTimeout(timer);}
    if(!response.ok)throw Error("Country lookup failed");
    c=(await response.text()).trim().toUpperCase();
    if(!COUNTRIES.some(x=>x.code===c))throw Error("Invalid country");
    countrySource="ip";
   }
   if(countrySource==="gps"){confirmedCountry="";confirmedAt=0;deliveryChoice="";}
   applyCountry(c,countrySource);
  }catch{countrySource="";locationVerified=false;locationFailed=true;renderAll();}finally{detectBusy=false;locationStatus();}
 }
 function refreshLocale(){locationStatus();if(currentView==="gifts")renderGifts();const nav=document.querySelector('[data-view="gifts"] small');if(nav)nav.textContent=t("gifts");}
 async function refreshWallet(){
  const user=typeof firebaseAccount==="undefined"?null:firebaseAccount?.user;
  const owner=user?.uid||"",c=countryCode,g=generation,seq=++walletSeq;
  if(!locationVerified||!user||!isVerifiedUser(user)||!storeData){activeTransfer=null;wallet=null;walletOwner="";walletLoading=false;walletError=false;const notice=document.getElementById("bpExpiryNotice");if(notice)notice.hidden=true;renderGifts();return;}
  if(walletOwner!==owner){activeTransfer=null;wallet=null;walletOwner=owner;}
  walletLoading=true;walletError=false;renderGifts();
  try{const result=await storeData.market("wallet",{country:c});if(g!==generation||seq!==walletSeq||firebaseAccount?.user?.uid!==owner)return;wallet=result;walletClockAt=performance.now();
   if(result.expiring>0){const marker=owner+":"+c+":"+Math.floor(result.serverTime/86400000)+":"+result.nextExpiry;if(lastWarning!==marker){lastWarning=marker;showToast(t("expiry")+" · "+result.expiring+" BP");}}
   const notice=document.getElementById("bpExpiryNotice");if(notice){notice.hidden=!result.expiring;notice.textContent=t("expiry")+" · "+result.expiring+" BP";}
  }
  catch{if(g===generation&&seq===walletSeq&&firebaseAccount?.user?.uid===owner){walletError=true;wallet=null;}}
  finally{if(g===generation&&seq===walletSeq&&firebaseAccount?.user?.uid===owner){walletLoading=false;renderGifts();}}
 }
 const copy={
  ar:{hero:"جمالك يستحق مكافأة",guestText:"اجمع BP مع كل عملية شراء مؤكدة، واستبدل نقاطك بمنتجات مختارة.",join:"انضم إلى مكافآت BYS",catalog:"هدايا يمكنك استبدالها",earn:"اكسب النقاط",exchange:"استبدلها بهدايا",period:"صلاحية كل دفعة",days30:"30 يوماً",daysLeft:"الأيام المتبقية",noExpiry:"لا توجد نقاط لها تاريخ انتهاء حالياً",soon:"قرب انتهاء النقاط",today:"أقل من يوم",available:"متاحة للاستبدال",all:"كل الهدايا",need:"متبقي",out:"نفدت الكمية",coming:"غير متاحة للاستبدال الآن",preview:"استكشف عروض BYS",previewText:"هذه عروض من المتجر بانتظار تخصيصها كهدايا. لا يمكن استبدالها بالنقاط حالياً.",view:"عرض المنتج",unlock:"سجّل الدخول للاستبدال",verify:"تحقّق من حسابك لرؤية الرصيد",noGifts:"ترقب الهدايا الجديدة",noGiftText:"سنضيف الهدايا هنا عند تفعيلها في بلدك.",next:"أقرب دفعة ستنتهي",updating:"جارٍ تحديث الرصيد",debtText:"الرصيد المستحق للتسوية",stockLeft:"القطع المتاحة",balance:"رصيدك من النقاط",count:"هدايا متاحة",campaign:"اختر من هدايا BYS",member:"أهلاً بك",guestCount:"استعرض الهدايا دون تسجيل",unavailable:"تعذّر تحميل بيانات الهدايا. تُعرض عروض المتجر فقط."},
  en:{hero:"Beauty deserves a reward",guestText:"Collect BP with every confirmed purchase and exchange your points for selected beauty products.",join:"Join BYS Rewards",catalog:"Gifts you can redeem",earn:"Earn points",exchange:"Redeem gifts",period:"Each batch expires in",days30:"30 days",daysLeft:"Days remaining",noExpiry:"No points with an expiry date yet",soon:"Points expiring soon",today:"Less than one day",available:"Ready to redeem",all:"All gifts",need:"BP still needed",out:"Out of stock",coming:"Not available to redeem yet",preview:"Explore BYS offers",previewText:"These store offers have not yet been assigned as gifts. They cannot currently be redeemed with points.",view:"View product",unlock:"Sign in to redeem",verify:"Verify your account to see your balance",noGifts:"New gifts are coming",noGiftText:"Gifts will appear when they are activated in your country.",next:"Next points to expire",updating:"Updating balance",debtText:"Points adjustment outstanding",stockLeft:"Pieces available",balance:"Your points balance",count:"Gifts available",campaign:"Choose your BYS gift",member:"Welcome back",guestCount:"Browse gifts without signing in",unavailable:"Gift data could not be loaded. Store offers are shown instead."},
  de:{hero:"Schönheit verdient eine Belohnung",guestText:"Sammle BP bei jedem bestätigten Kauf und tausche Punkte gegen ausgewählte Produkte.",join:"BYS Rewards beitreten",catalog:"Einlösbare Geschenke",earn:"Punkte sammeln",exchange:"Geschenke einlösen",period:"Jede Gutschrift gilt",days30:"30 Tage",daysLeft:"Verbleibende Tage",noExpiry:"Noch keine Punkte mit Ablaufdatum",soon:"Punkte verfallen bald",today:"Weniger als ein Tag",available:"Einlösbar",all:"Alle Geschenke",need:"BP fehlen",out:"Ausverkauft",coming:"Noch nicht einlösbar",preview:"BYS-Angebote entdecken",previewText:"Diese Angebote sind noch keine Punktegeschenke und derzeit nicht einlösbar.",view:"Produkt ansehen",unlock:"Zum Einlösen anmelden",verify:"Konto bestätigen, um Punkte zu sehen",noGifts:"Neue Geschenke folgen",noGiftText:"Geschenke erscheinen, sobald sie in deinem Land aktiviert sind.",next:"Nächster Punkteverfall",updating:"Punktestand wird aktualisiert",debtText:"Ausstehende Punktekorrektur",stockLeft:"Verfügbare Stücke",balance:"Dein Punktestand",count:"Verfügbare Geschenke",campaign:"Wähle dein BYS-Geschenk",member:"Willkommen zurück",guestCount:"Geschenke ohne Anmeldung ansehen",unavailable:"Geschenke konnten nicht geladen werden. Angebote werden stattdessen gezeigt."}
 };
 const r=k=>(copy[lang()]||copy.en)[k]||k;
 const fmt=n=>new Intl.NumberFormat(lang(),{maximumFractionDigits:0}).format(n);
 const dayMs=86400000;
 const coin=(extra="")=>'<span class="reward-coin '+extra+'" aria-hidden="true"><b>BP</b><i>✦</i></span>';
 const serverNow=()=>wallet?Number(wallet.serverTime)+Math.max(0,performance.now()-walletClockAt):0;
 const remainingDays=()=>wallet?.nextExpiry?Math.max(0,Math.ceil((wallet.nextExpiry-serverNow())/dayMs)):null;
 const giftCampaign=p=>["offer","black-friday"].includes(local(p).campaign);
 const isGiftAvailable=p=>Number.isSafeInteger(local(p).giftCost)&&local(p).giftCost>0&&Number.isSafeInteger(local(p).stock)&&local(p).stock>0;
 function gifts(){return PRODUCTS.filter(p=>BYS_PRESENTATION.visibleProduct(p)&&locationVerified&&ready&&roleReady&&catalogAvailable&&BYS_PRESENTATION.ready()&&enabled()&&giftCampaign(p)).sort((a,b)=>Number(isGiftAvailable(b))-Number(isGiftAvailable(a)));}
 function previewOffers(){return PRODUCTS.filter(p=>BYS_PRESENTATION.visibleProduct(p)&&!giftCampaign(p)&&matchesCatalogCategory(p,"Offers")).slice(0,8);}
 function renderGifts(){
  const root=document.getElementById("giftsContent");if(!root)return;
  const user=typeof firebaseAccount==="undefined"?null:firebaseAccount?.user;
  const signed=!!user&&isVerifiedUser(user);
  const profile=(typeof signedInProfile==="undefined"?{}:signedInProfile)||{};
  const valid=locationVerified&&BYS_PRESENTATION.ready()&&signed&&wallet&&walletOwner===user.uid&&!walletError;
  const stale=valid&&wallet.nextExpiry&&wallet.nextExpiry<=serverNow();
  const usable=valid&&!walletLoading&&!stale;
  const giftList=gifts(),available=giftList.filter(isGiftAvailable),balance=valid?Math.max(0,Number(wallet.balance)||0):0;
  const flag=COUNTRIES.find(x=>x.code===countryCode)?.flag||"";
  const locationText=flag+" "+label(countryCode)+" · "+currency(countryCode);
  const total=valid&&!stale?fmt(balance):"—";
  const name=profile.fullName||user?.displayName||r("member");
  const days=valid?remainingDays():null;
  const date=valid&&wallet.nextExpiry?new Date(wallet.nextExpiry).toLocaleDateString(lang(),{day:"numeric",month:"short",year:"numeric"}):"";
  const photo=(p,cls="")=>'<img class="'+cls+'" src="'+h(imageOf(p))+'" data-fallback="'+h(sampleOf(p))+'" alt="'+h(p.name)+'" loading="lazy" decoding="async">';
  const campaignLabel=p=>t(local(p).campaign==="black-friday"?"black":"offer");
  const progress=(p,cost)=>{
   if(!usable||wallet.debt||!cost||!isGiftAvailable(p))return "";
   const need=Math.max(0,cost-balance),ratio=Math.min(100,Math.floor(balance/cost*100));
   return '<div class="gift-progress"><div class="gift-progress-label"><span>'+h(need?fmt(need)+" BP · "+r("need"):r("available"))+'</span><b>'+fmt(ratio)+'%</b></div><div class="gift-meter" role="progressbar" aria-label="'+h(r("balance"))+'" aria-valuemin="0" aria-valuemax="100" aria-valuenow="'+ratio+'"><i style="width:'+ratio+'%"></i></div></div>';
  };
  const giftCard=p=>{
   const l=local(p),cost=Number.isSafeInteger(l.giftCost)&&l.giftCost>0?l.giftCost:0,stock=Number.isSafeInteger(l.stock)?Math.max(0,l.stock):0;
   const canRedeem=BYS_PRESENTATION.enabled("redeem")&&BYS_PRESENTATION.canShop()&&usable&&!wallet.debt&&balance>=cost&&isGiftAvailable(p)&&!redeemBusy;
   let action;
   if(!isGiftAvailable(p))action='<button class="reward-redeem muted" disabled>'+h(stock? r("coming"):cost?r("out"):r("coming"))+'</button>';
   else if(!signed)action='<button class="reward-redeem" data-view="account">'+h(user?r("verify"):r("unlock"))+'</button>';
   else if(!usable)action='<button class="reward-redeem muted" disabled>'+h(walletError?t("unavailable"):r("updating"))+'</button>';
   else if(canRedeem)action='<button class="reward-redeem" data-redeem="'+h(p.id)+'" type="button">'+h(t("redeem"))+' <span aria-hidden="true">›</span></button>';
   else action='<button class="reward-redeem muted" disabled>'+h(redeemBusy?r("updating"):wallet.debt?r("debtText"):t("notEnough"))+'</button>';
   return '<article class="gift-item"><button type="button" class="gift-photo" data-product="'+h(p.id)+'" aria-label="'+h(r("view")+" · "+p.name)+'">'+photo(p)+'<span class="gift-campaign '+(l.campaign==="black-friday"?"black":"")+'">'+h(campaignLabel(p))+'</span></button><div class="gift-meta"><h3>'+h(p.name.trim())+'</h3><div class="gift-pricing"><span class="gift-cost">'+coin("small")+'<strong dir="ltr">'+h(cost?fmt(cost)+" BP":"—")+'</strong></span><span class="gift-stock '+(!stock?"out":"")+'">'+h(stock?fmt(stock)+" · "+r("stockLeft"):r("out"))+'</span></div>'+progress(p,cost)+action+'</div></article>';
  };
  const offers=previewOffers(),feature=available[0]||giftList[0]||offers[0];
  const art=feature?'<div class="reward-art" aria-hidden="true"><div class="art-halo"></div>'+photo(feature,"hero-product")+'<span class="art-gift"><i data-lucide="gift"></i></span></div>':'<div class="reward-art" aria-hidden="true"><div class="art-halo"></div><span class="art-gift large"><i data-lucide="gift"></i></span></div>';
  const expiryHtml=signed?'<div class="reward-expiry '+(valid&&wallet.expiring>0?"urgent":"")+'"><span class="reward-expiry-icon"><i data-lucide="calendar-clock"></i></span><div><small>'+h(r("next"))+'</small><strong data-reward-days>'+h(days!==null?r("daysLeft"):walletError?t("unavailable"):walletLoading?r("updating"):r("noExpiry"))+'</strong>'+(date?'<span>'+h(date)+(wallet.expiring>0?" · "+fmt(wallet.expiring)+" BP":"")+'</span>':'')+'</div>'+(days!==null?'<div class="expiry-count"><span data-reward-day-number>'+fmt(days)+'</span><small>'+h(lang()==="ar"?"يوم":lang()==="de"?"Tage":"days")+'</small></div>':'')+'</div>':"";
  const hero=signed?'<div class="reward-hero member-hero"><div class="reward-hero-copy"><div class="reward-member-line"><img src="images/bys-logo.jpeg" alt="BYS"><div><small>'+h(r("member"))+'</small><strong dir="auto">'+h(name)+'</strong></div></div><span class="reward-country">'+h(locationText)+'</span><div class="reward-balance-label">'+h(r("balance"))+'</div><div class="reward-number">'+coin()+'<strong dir="ltr">'+h(total)+'</strong><small>BP</small></div><div class="reward-hero-meta"><span><i data-lucide="gift"></i>'+h(fmt(available.length)+" · "+r("count"))+'</span><button type="button" class="hero-refresh" data-reward-refresh aria-label="'+h(t("refresh"))+'"><i data-lucide="refresh-cw"></i></button></div></div>'+art+'</div>'+expiryHtml:
   '<div class="reward-hero guest-hero"><div class="reward-hero-copy"><img class="reward-wordmark" src="images/bys-logo.jpeg" alt="BYS Cosmetics"><span class="reward-country">'+h(locationText)+'</span><h2>'+h(r("hero"))+'</h2><p>'+h(r("guestText"))+'</p><button type="button" class="reward-cta" data-view="account">'+h(user?r("verify"):r("join"))+' <span aria-hidden="true">›</span></button></div>'+art+'</div><div class="reward-how"><div>'+coin("how")+'<strong>'+h(r("earn"))+'</strong></div><div><span class="how-icon"><i data-lucide="gift"></i></span><strong>'+h(r("exchange"))+'</strong></div><div><span class="how-icon"><i data-lucide="calendar-days"></i></span><strong>'+h(r("days30"))+'</strong><small>'+h(r("period"))+'</small></div></div>';
  const status=(!ready&&marketError?'<p class="reward-status" role="status">'+h(r("unavailable"))+'</p>':!ready?'<p class="reward-status" role="status">'+h(lang()==="ar"?"جارٍ تحميل الهدايا…":lang()==="de"?"Geschenke werden geladen…":"Loading gifts…")+'</p>':'')+(signed&&walletError?'<p class="reward-status" role="status">'+h(t("unavailable"))+'</p>':'')+(valid&&wallet.debt?'<p class="reward-warning" role="status"><i data-lucide="alert-circle"></i>'+h(r("debtText")+" · "+fmt(wallet.debt)+" BP")+'</p>':'');
  const preview=offers.length&&!available.length?'<section class="reward-preview"><div class="reward-list-heading"><div><h2>'+h(r("preview"))+'</h2><p>'+h(r("previewText"))+'</p></div></div><div class="reward-grid preview-grid">'+offers.map(p=>'<article class="gift-item preview-item"><button type="button" class="gift-photo" data-product="'+h(p.id)+'" aria-label="'+h(r("view")+" · "+p.name)+'">'+photo(p)+'<span class="gift-campaign">'+h(t("offer"))+'</span></button><div class="gift-meta"><h3>'+h(p.name.trim())+'</h3><button type="button" class="reward-redeem preview-button" data-product="'+h(p.id)+'">'+h(r("view"))+' <span aria-hidden="true">›</span></button></div></article>').join("")+'</div></section>':"";
  root.innerHTML=hero+status+'<section class="gift-collection"><div class="reward-list-heading"><div><h2>'+h(r("catalog"))+'</h2><p>'+h(signed?fmt(available.length)+" · "+r("count"):r("guestCount"))+'</p></div><button type="button" data-reward-refresh class="reward-link"><i data-lucide="refresh-cw"></i><span>'+h(t("refresh"))+'</span></button></div>'+(giftList.length?'<div class="reward-grid">'+giftList.map(giftCard).join("")+'</div>':ready?'<div class="reward-empty"><div class="empty-gift-icon"><i data-lucide="gift"></i></div><div><strong>'+h(r("noGifts"))+'</strong><p>'+h(r("noGiftText"))+'</p></div></div>':'')+'</section>'+preview;
  if(window.lucide&&currentView==="gifts")lucide.createIcons();
 }
 async function redemption(id){
  if(!requireTransaction())return;
  if(firebaseAccount?.user&&signedInProfile?.country!==region)return showToast(countryWarning());
  if(!BYS_PRESENTATION.enabled("redeem")||!BYS_PRESENTATION.canShop())return;
  if(redeemBusy)return;
  const p=PRODUCTS.find(p=>p.id===id);if(!p||!BYS_PRESENTATION.visibleProduct(p)||!ready||!roleReady||!enabled()||!giftCampaign(p)||!isGiftAvailable(p)||!wallet||walletLoading||walletError||(wallet.nextExpiry&&wallet.nextExpiry<=serverNow())||wallet.debt||wallet.balance<local(p).giftCost||walletOwner!==firebaseAccount?.user?.uid||!window.confirm(t("confirm")+" "+local(p).giftCost+" BP?"))return;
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
  panel.hidden=false;panel.innerHTML='<div class="whish-manual-box"><strong>'+h(result.walletName)+'</strong><div class="whish-transfer-amount">'+h(BYS_SALES.money(result.tracking?result.due:result.total,result.currency))+'</div>'+(result.tracking?'<div class="checkout-balance"><span>'+h(BYS_TRACKING.tr("invoice"))+'</span><strong>'+h(BYS_SALES.money(result.total,result.currency))+'</strong><span>'+h(BYS_TRACKING.tr("balance"))+'</span><strong>'+h(BYS_SALES.money(Math.max(0,result.total-result.paid-result.due),result.currency))+'</strong></div><button class="reward-link" type="button" data-view="tracking">'+h(BYS_TRACKING.tr("title"))+'</button>':'')+'<small>'+h(t("order"))+' · '+h(result.id.slice(0,12))+'</small><p>'+h(t("receiver"))+'</p><div class="reward-receiver"><strong dir="ltr">'+h(result.receiver)+'</strong><button type="button" data-copy-receiver="'+h(result.receiver)+'">'+h(t("copy"))+'</button></div><p>'+h(result.instructions)+'</p><p>'+h(t("locked"))+'</p><form id="marketTransferForm"><label>'+h(t("transfer"))+' <input name="reference" required maxlength="100" autocomplete="off"></label><button class="checkout" type="submit">'+h(t("submit"))+'</button><p role="status"></p></form></div>';
  panel.querySelector("form").addEventListener("submit",async ev=>{
   ev.preventDefault();const form=ev.currentTarget,btn=form.querySelector("button"),status=form.querySelector('[role="status"]');
   if(orderSaving)return;orderSaving=true;btn.disabled=true;
   try{
    const submitted=await storeData.market("submitPayment",{orderId:result.id,reference:form.elements.reference.value,attempt:result.tracking?result.attempt:0});
    // Email is best-effort using the existing notification service. The server also saves a dashboard alert.
    storeData.notifyTransfer(result.id,result.tracking?(submitted.attempt||result.attempt):0).catch(()=>{});
    const receipt=document.querySelector("#cartOrderReceipt");receipt.textContent=t("pending")+" · "+result.id.slice(0,12);receipt.hidden=false;
    activeTransfer=null;panel.innerHTML='<p role="status">'+h(t("pending"))+'</p>'+(result.tracking?'<button class="checkout" data-view="tracking">'+h(BYS_TRACKING.tr("title"))+'</button>':'');if(result.tracking)BYS_TRACKING.refresh();showToast(t("pending"));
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
  if(!requireTransaction())return;
  if(firebaseAccount?.user&&signedInProfile?.country!==region)return showToast(countryWarning());
  if(!BYS_PRESENTATION.canShop()||orderSaving||!locationVerified||!ready||!roleReady||!BYS_PRESENTATION.ready()||!catalogAvailable||!profileIsComplete()||!isVerifiedUser(firebaseAccount?.user))return showToast(t("unavailable"));
  const w=wallets().find(w=>w.id===id),items=PRODUCTS.filter(p=>cart[p.id]>0&&BYS_PRESENTATION.visibleProduct(p));
  if(!w||!items.length||items.some(p=>priceOf(p)===null))return showToast(t("unavailable"));
  const pricing=consultantCartPricing(items),panel=document.querySelector("#paymentSelection");
  const tt=BYS_TRACKING.tr,deposit=config?.currency==="USD"?500:Number(config?.depositMinor||0),eligibleDeposit=!!(BYS_PRESENTATION.enabled("deposit")&&config?.trackingEnabled&&config?.depositEnabled&&Number.isSafeInteger(deposit)&&deposit>0&&pricing.total>deposit);
  const tracked=!!config?.trackingEnabled;const money=n=>h(BYS_SALES.money(n,pricing.currency));
  panel.hidden=false;panel.innerHTML='<div class="whish-manual-box"><strong>'+h(w.name)+'</strong><div class="whish-transfer-amount">'+money(pricing.total)+'</div>'+ (eligibleDeposit?'<fieldset class="checkout-pay-choice"><legend>'+h(tt("invoice"))+'</legend><label><input type="radio" name="payChoice" value="full" checked><span>'+h(tt("full"))+'</span><strong>'+money(pricing.total)+'</strong></label><label><input type="radio" name="payChoice" value="deposit"><span>'+h(tt("deposit"))+'<small>'+h(tt("balance"))+' · '+money(pricing.total-deposit)+'</small></span><strong>'+money(deposit)+'</strong></label><p>'+h(tt("amountWarning"))+'</p></fieldset>':'')+(tracked?'<label class="checkout-address">'+h(tt('address'))+'<textarea name="deliveryAddress" maxlength="300" rows="2" required>'+h(getCustomerProfile().address||'')+'</textarea></label>':'')+'<button type="button" class="checkout" data-create-market>'+h(t("start"))+'</button><p role="status"></p></div>';
  const c=countryCode,user=firebaseAccount.user,lines=items.map(p=>({id:p.id,quantity:cart[p.id]}));
  panel.querySelector('[data-create-market]').addEventListener("click",async ev=>{
   if(!requireTransaction())return;
   if(!BYS_PRESENTATION.canShop()||!locationVerified||!ready||!roleReady||!catalogAvailable||orderSaving||countryCode!==c||firebaseAccount.user!==user)return;
   const mode=eligibleDeposit&&panel.querySelector('[name="payChoice"]:checked')?.value==="deposit"?"deposit":"full";
   const expectedDue=mode==="deposit"?deposit:pricing.total;
   const deliveryAddress=panel.querySelector('[name="deliveryAddress"]')?.value.trim()||"";
   if(tracked&&!deliveryAddress){panel.querySelector('[role="status"]').textContent=tt("addressRequired");return;}
   const signature=JSON.stringify([user.uid,c,id,lines,pricing.total,mode,expectedDue,deliveryAddress]);
   const btn=ev.currentTarget,status=panel.querySelector('[role="status"]');orderSaving=true;btn.disabled=true;
   try{const result=await storeData.market("createOrder",{country:c,lines,walletId:id,expectedTotal:pricing.total,paymentMode:mode,expectedDue,deliveryAddress,key:requestKey(signature)});
    finishRequest(signature);for(const line of lines){const remaining=(cart[line.id]||0)-line.quantity;if(remaining>0)cart[line.id]=remaining;else delete cart[line.id];}save("bys-cart",cart);
    renderCart();renderTransfer(result);if(result.tracking)BYS_TRACKING.created(result.id);
   }catch(e){status.textContent=e.message||t("unavailable");btn.disabled=false;}finally{orderSaving=false;}
  });
 }
 document.addEventListener("click",e=>{
  const b=e.target.closest("button");if(!b)return;
  if(b.dataset.redeem)redemption(b.dataset.redeem);
  if(b.hasAttribute("data-reward-refresh")){if(!ready&&marketError)start(countryCode,true);else refreshWallet();}
  if(b.dataset.copyReceiver){if(!navigator.clipboard){showToast(b.dataset.copyReceiver);return;}navigator.clipboard.writeText(b.dataset.copyReceiver).then(()=>showToast(t("copy"))).catch(()=>showToast(b.dataset.copyReceiver));}
 });
 const refreshCountryOnResume=()=>{if(Date.now()-detectedAt>2000)detect(true,false);if(currentView==="gifts")refreshWallet();};
 if(typeof window!=="undefined")window.bysCountryOnResume=()=>{if(nativeApp())refreshCountryOnResume();};
 document.addEventListener("visibilitychange",()=>{if(!document.hidden){if(nativeApp())refreshCountryOnResume();else{detect(true);if(currentView==="gifts")refreshWallet();}}});
 const confirmButton=document.getElementById("confirmMarketCountry");
 if(confirmButton)confirmButton.addEventListener("click",showCountryConfirmation);
 const countryDialog=document.getElementById("marketCountryConfirmDialog");
 if(countryDialog){
  countryDialog.querySelector("[data-country-confirm-action]").addEventListener("click",()=>{const choice=countryDialog.querySelector("[data-country-choice]");if(!choice.value){choice.reportValidity();return;}if(confirmCountry(choice.value))countryDialog.close();});
  countryDialog.querySelector("[data-country-verify-gps]").addEventListener("click",()=>{countryDialog.close();detect(true,true);});
  countryDialog.querySelector("[data-country-cancel]").addEventListener("click",()=>countryDialog.close());
 }
 new MutationObserver(refreshLocale).observe(document.documentElement,{attributes:true,attributeFilter:["lang"]});
 setInterval(()=>{if(currentView!=="gifts"||document.hidden||!wallet||walletLoading||!wallet.nextExpiry)return;const days=remainingDays();if(days===0){refreshWallet();return;}const numberEl=document.querySelector("[data-reward-day-number]");if(numberEl)numberEl.textContent=fmt(days);},60000);
 return {start,refreshRole,detect,requireTransaction,countryConfirmed,source:()=>countrySource,refreshStatus:locationStatus,locationVerified:()=>locationVerified,value,zeroPlaceholder,points,bp,currency,ready:()=>locationVerified&&ready&&roleReady&&BYS_PRESENTATION.ready()&&catalogAvailable&&profileLoaded,renderGifts,refreshWallet,updateHeader,refreshLocale,t,methods,choosePayment,pending};
})();
