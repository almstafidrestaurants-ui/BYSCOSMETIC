const assert=require("node:assert/strict"),fs=require("node:fs"),vm=require("node:vm"),path=require("node:path");
const root=path.resolve(__dirname,".."),read=f=>fs.readFileSync(path.join(root,f),"utf8");
const call=(c,s)=>vm.runInContext(s,c);
const header={textContent:""},statusText={textContent:""},retry={hidden:false},status={hidden:false,querySelector:k=>k==="span"?statusText:retry};
const doc={documentElement:{lang:"en"},hidden:false,getElementById:id=>id==="marketLocationStatus"?status:null,querySelector:q=>q==="#changeCountry"?header:q==="#paymentOptions:not([hidden])"?{}:null,addEventListener(){}};
let detected="EG",lookupOk=true,policyReady=false,configCallback,roleCallback;
const saved=new Map();
const ctx=vm.createContext({console,document:doc,Intl,Date,performance,AbortController,MutationObserver:class{observe(){}},setInterval(){},setTimeout,clearTimeout,
 COUNTRIES:[{code:"LB",flag:"🇱🇧"},{code:"EG",flag:"🇪🇬"},{code:"DE",flag:"🇩🇪"}],countryCode:"LB",cart:{p:2},currentView:"home",currentProductId:null,orderSaving:false,
 firebaseAccount:{user:null},signedInProfile:{},profileLoaded:true,catalogAvailable:true,catalogError:false,
 storeData:{watchMarket(c,success){configCallback=success;return()=>{}},watchRoleProducts(c,r,success){roleCallback=success;return()=>{}},market:async()=>({})},
 BYS_PRESENTATION:{ready:()=>policyReady,error:()=>false,enabled:()=>true,visibleProduct:()=>true},
 BYS_TRACKING:{marketChanged(){}},save:(k,v)=>saved.set(k,v),loadSaved:(k,d)=>saved.get(k)||d,
 watchPresentation(){},renderAll(){},showProduct(){},showToast(){},escapeHtml:String,
 isVerifiedUser:u=>!!u?.emailVerified,
 fetch:async()=>({ok:lookupOk,text:async()=>detected})
});
call(ctx,read("market-price.js"));call(ctx,read("market.js"));
ctx.product={id:"p",prices:{LB:15,EG:500},oldPrices:{LB:20,EG:700}};
function equal(name,expr,value){assert.equal(call(ctx,expr),value,name);console.log("PASS",name)}
(async()=>{
 equal("No prices before network detection",'BYS_MARKET.value(product,"price")',null);
 await call(ctx,"BYS_MARKET.detect(true)");
 equal("Egypt automatically selected despite hidden cart markup",'countryCode',"EG");
 equal("Old Lebanon cart preserved separately",'cart.p',undefined);
 assert.equal(saved.get("bys-cart-LB").p,2);
 equal("No stale prices before market snapshot",'BYS_MARKET.value(product,"price")',null);
 configCallback({config:{currency:"EGP",enabled:true},products:{p:{price:520,oldPrice:650,points:7}}});
 equal("No prices before country visibility policies confirmed",'BYS_MARKET.value(product,"price")',null);
 policyReady=true;
 equal("Egypt admin price used",'BYS_MARKET.value(product,"price")',520);
 equal("Egypt old price used",'BYS_MARKET.value(product,"oldPrice")',650);
 assert.match(header.textContent,/Egypt · EGP/);console.log("PASS country and currency header");
 // Signed-in customer uses own country role override.
 call(ctx,'firebaseAccount.user={uid:"test",emailVerified:true};signedInProfile={role:"customer",country:"EG"};BYS_MARKET.refreshRole()');
 equal("No base-price flash while role price loads",'BYS_MARKET.value(product,"price")',null);
 roleCallback({p:{price:450}});
 equal("Egypt role-specific price used",'BYS_MARKET.value(product,"price")',450);
 // Disable market, even when a role price exists.
 configCallback({config:{currency:"EGP",enabled:false},products:{p:{price:520}}});
 equal("Disabled market hides price despite role override",'BYS_MARKET.value(product,"price")',null);
 lookupOk=false;
 await call(ctx,"BYS_MARKET.detect(true)");
 equal("Failed lookup never shows previous country price",'BYS_MARKET.value(product,"price")',null);
 assert.equal(retry.hidden,false);console.log("PASS retry shown");
 // Recheck when visiting another country; registered country remains unchanged.
 lookupOk=true;detected="DE";
 await call(ctx,"BYS_MARKET.detect(true)");
 configCallback({config:null,products:{}});
 equal("Unconfigured country USD fallback",'BYS_MARKET.value(product,"price")',15);
 equal("Registered country unchanged",'signedInProfile.country',"EG");
 assert.match(header.textContent,/Germany · USD/);console.log("PASS new market country and currency");
 // Pure shared pricing path used by preview; no invented conversion.
 equal("Configured local currency does not relabel old USD amount",'BYS_MARKET_PRICES.value(product,"price","LB",{currency:"LBP"})',null);
 equal("Explicit null overrides fallback",'BYS_MARKET_PRICES.value(product,"price","EG",{currency:"EGP"},{price:null})',null);
 equal("Preview and store role merge share resolver",'BYS_MARKET_PRICES.value(product,"price","EG",{currency:"EGP"},{price:520},{price:450})',450);
 const html=read("index.html"),script=read("script.js"),rules=read("firestore.rules"),server=fs.readFileSync(path.join(root,"../Server/BysAuth/BysRegistrationCodes.cs"),"utf8");
 assert.match(html,/<span id="changeCountry"/);assert.doesNotMatch(html,/<button[^>]*id="changeCountry"/);assert.match(html,/id="consultantNumber" readonly/);assert.match(html,/id="registrationDetails"/);assert.match(html,/id="registrationCredentials"/);assert.doesNotMatch(html,/id="quickRolePanel"/);assert.match(html,/value="executive-manager"/);assert.doesNotMatch(html,/data-social-provider="facebook"/);console.log("PASS locked country and automatic registration UI");
 assert.match(script,/"executive-manager": "SE"/);assert.match(server,/\["executive-manager"\]="SE"/);assert.match(server,/\["customer"\]="C"/);assert.match(server,/\["merchant"\]="W"/);assert.match(rules,/type == 'executive-manager' \? 'SE'/);assert.match(rules,/allow create: if false;/);assert.match(rules,/request.resource.data.country == resource.data.country/);console.log("PASS prefix and immutable account country wiring");
})().catch(error=>{console.error(error);process.exitCode=1});
