/* BYS native country bridge: only ISO country code, never device coordinates. */
const BYS_COUNTRY_NATIVE=(()=>{
 const android=()=>/\bBYSNativeCountry\/1\b/.test(navigator.userAgent||"");
 const ios=()=>typeof window.BysCountry?.postMessage==="function";
 const app=()=>android()||ios()||/\bBYSNativeAuth\/1\b/.test(navigator.userAgent||"")||typeof window.BysSocialAuth?.postMessage==="function";
 const available=()=>android()||ios();
 let pending=null;
 const unavailable=status=>({status,country:""});
 async function waitForIOS(){
  if(!ios())return false;
  if(/^[a-f0-9]{32}$/.test(window.bysNativeCountrySession||""))return true;
  // Native Flutter installs the nonce only on the trusted top-level storefront.
  return new Promise(resolve=>{
   let done=false;
   const finish=ok=>{if(done)return;done=true;clearTimeout(timer);if(window.bysNativeCountryReady===ready)delete window.bysNativeCountryReady;resolve(ok)};
   const ready=()=>finish(/^[a-f0-9]{32}$/.test(window.bysNativeCountrySession||""));
   const timer=setTimeout(()=>finish(false),10000);
   window.bysNativeCountryReady=ready;
   if(/^[a-f0-9]{32}$/.test(window.bysNativeCountrySession||""))ready();
  });
 }
 window.bysNativeCountryResult=(id,status,country)=>{
  if(!pending||pending.id!==id)return;
  const result=status==="ok"&&/^[A-Z]{2}$/.test(country)?{status:"ok",country}:unavailable(["denied","busy","unavailable"].includes(status)?status:"unavailable");
  pending.finish(result);
 };
 async function lookup(interactive=false){
  if(!available())return unavailable(app()?"update":"browser");
  if(pending)return unavailable("busy");
  if(!android()&&!await waitForIOS())return unavailable("unavailable");
  if(pending)return unavailable("busy");
  const id=Array.from(crypto.getRandomValues(new Uint8Array(16)),x=>x.toString(16).padStart(2,"0")).join("");
  return new Promise(resolve=>{
   const finish=result=>{if(pending?.id!==id)return;clearTimeout(pending.timer);pending=null;resolve(result)};
   pending={id,finish,timer:setTimeout(()=>finish(unavailable("unavailable")),45000)};
   try{
    if(android()){
     if(window.prompt("byscountry:request",JSON.stringify({id,interactive}))!=="OK")finish(unavailable("unavailable"));
    }else window.BysCountry.postMessage(JSON.stringify({id,nonce:window.bysNativeCountrySession,interactive}));
   }catch{finish(unavailable("unavailable"))}
  });
 }
 return {app,available,lookup};
})();
