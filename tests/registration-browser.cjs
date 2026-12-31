// Real Chromium DOM regression, with Firebase/SMTP/IP mocked. No live project or mail.
const {chromium}=require("playwright");
const assert=require("node:assert/strict");
const path=require("node:path");
const http=require("node:http");
const fs=require("node:fs");
const root=path.resolve(__dirname,"..");
const types={".html":"text/html",".js":"text/javascript",".css":"text/css",".webp":"image/webp",".png":"image/png",".jpeg":"image/jpeg",".svg":"image/svg+xml",".webmanifest":"application/manifest+json"};
const server=http.createServer((req,res)=>{
 const u=new URL(req.url,"http://localhost");
 const file=path.resolve(root,"."+decodeURIComponent(u.pathname==="/"?"/index.html":u.pathname));
 if(!file.startsWith(root+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404);res.end();return}
 res.setHeader("Content-Type",types[path.extname(file)]||"application/octet-stream");fs.createReadStream(file).pipe(res);
});
const stub=`
let user=null, profile={}, listeners=[];
window.mockWrites=[];window.mockSends=[];
const emit=()=>listeners.forEach(cb=>queueMicrotask(()=>cb(user)));
const watch=(cb,v)=>{queueMicrotask(()=>cb(v));return()=>{}};
export const account={
 get user(){return user},observe(cb){listeners.push(cb);queueMicrotask(()=>cb(user));return()=>{}},
 resumeRedirect:async()=>null,
 read:async()=>profile,
 async signInSocial(){if(window.mockCancelGoogle){let e=new Error("cancelled");e.code="auth/popup-closed-by-user";throw e}
 user={uid:"mock-google",email:"mock@example.invalid",displayName:"Google name",emailVerified:true};emit();return {user}},
 async sendVerification(email,challengeId,login){window.mockSends.push({email,login});return {challengeId,expiresAt:new Date(Date.now()+300000).toISOString()}},
 async verifyCode(){return {registrationToken:"mock-ticket"}},
 async register(email){user={uid:"mock-email",email,emailVerified:false};emit();return {user}},
 async activate(u){u.emailVerified=true},
 async write(u,p){if(!u.emailVerified)throw Error("Not verified"); window.mockWrites.push({...p}); const pre=p.role==="customer"?"C":p.role==="merchant"?"W":({"consultant":"S","executive-manager":"SE"})[p.consultantType];profile={...p,consultantCode:pre+"100000"+p.country};return profile},
 notifyRegistration:async()=>({sent:true}),
 signOut:async()=>{user=null;emit()},
};
export const storeData={
 watchMarket:(c,cb)=>watch(cb,{config:{currency:"USD"},products:{}}),
 watchProducts:cb=>watch(cb,{}),watchAnnouncement:cb=>watch(cb,""),watchRoleProducts:(c,r,cb)=>watch(cb,{}),
 market:async()=>({balance:0,orders:[],items:[]})
};
export const controlData={watchServer:(col,id,cb)=>watch(cb,{}),access:async()=>({full:false})};
`;
(async()=>{
 await new Promise(r=>server.listen(0,"127.0.0.1",r));
 const port=server.address().port,base="http://127.0.0.1:"+port;
 const browser=await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),headless:true,args:["--no-sandbox"]});
 async function open(role){
   const ctx=await browser.newContext({viewport:{width:390,height:844},serviceWorkers:"block"});
   const page=await ctx.newPage();page.setDefaultTimeout(10000);
   const errors=[];page.on("pageerror",e=>errors.push(e.message));
   await page.route("**/*",async route=>{
     const url=route.request().url();
     if(url.startsWith(base+"/firebase-account.js"))return route.fulfill({contentType:"text/javascript",body:stub});
     if(url.startsWith(base+"/admin.js"))return route.fulfill({contentType:"text/javascript",body:"export const setupAdmin=()=>{};export const mountDirectProductEditor=()=>{};"});
     if(url.startsWith(base))return route.continue();
     if(url==="https://ipapi.co/country/")return route.fulfill({status:200,contentType:"text/plain",headers:{"Access-Control-Allow-Origin":"*"},body:"LB"});
     return route.abort();
   });
   await page.goto(base);await page.waitForFunction(()=>window.mockWrites&&accountReady&&BYS_MARKET.locationVerified());
   if(await page.locator("#openingSkip").isVisible())await page.locator("#openingSkip").click();
   await page.locator(".bottom-nav [data-view=account]").click();
   await page.locator("#chooseCreate").click();
   await page.locator("[data-register-role="+role+"]").click();
   await page.waitForFunction(()=>entryStage==="details");
   assert.equal(await page.locator("#registrationCredentials").isVisible(),false);
   assert.equal(await page.locator("#registrationDetails").isVisible(),true);
   await page.locator("#customerProfileForm [type=submit]").click();
   assert.equal(await page.evaluate(()=>entryStage),"details");
   await page.fill("#customerProfileForm [name=fullName]","Test Member");
   await page.fill("#customerProfileForm [name=phone]","03123456");
   await page.fill("#customerProfileForm [name=governorate]","North");
   if(role==="customer"){
      await page.fill("#customerProfileForm [name=address]","Test address 123");
      await page.fill("#customerProfileForm [name=occupation]","Test work");
   }else if(role==="consultant"){
      await page.fill("#customerProfileForm [name=shippingAddress]","Consultant address 123");
      await page.fill("#customerProfileForm [name=specialization]","Beauty");
      await page.fill("#customerProfileForm [name=experienceYears]","5");
      await page.fill("#customerProfileForm [name=previousCompany]","None");
      await page.fill("#customerProfileForm [name=responsiblePersonCode]","TEST");
      await page.selectOption("#customerProfileForm [name=consultantType]","executive-manager");
   }else{
      await page.fill("#customerProfileForm [name=businessName]","Test store");
      await page.fill("#customerProfileForm [name=businessAddress]","Test store address");
      await page.fill("#customerProfileForm [name=businessType]","Cosmetics");
   }
   assert.equal(await page.locator("#consultantPrefix").inputValue(),{customer:"C",consultant:"SE",merchant:"W"}[role]);
   assert.equal(await page.locator("#consultantNumber").inputValue(),"");
   await page.locator("#customerProfileForm [type=submit]").click();
   await page.waitForFunction(()=>entryStage==="methods");
   assert.equal(await page.locator("#registrationDetails").isVisible(),false);
   assert.equal(await page.locator("#registrationCredentials").isVisible(),true);
   assert.equal(await page.locator("#socialSignIn").isVisible(),true);
   assert.equal(await page.evaluate(()=>window.mockWrites.length),0);
   await page.locator("#accountBack").click();
   assert.equal(await page.locator("#customerProfileForm [name=fullName]").inputValue(),"Test Member");
   await page.locator("#customerProfileForm [type=submit]").click();
   await page.waitForFunction(()=>entryStage==="methods");
   return {ctx,page,errors};
 }
 try{
   for(const role of ["customer","consultant","merchant"]){
     const {ctx,page,errors}=await open(role);
     if(role==="merchant"){
       await page.evaluate(()=>window.mockCancelGoogle=true);
       await page.locator("[data-social-provider=google]").click();
       await page.waitForFunction(()=>!socialSignInPending);
       assert.equal(await page.evaluate(()=>entryStage),"methods");
       await page.locator("#accountBack").click();
       assert.equal(await page.locator("[name=businessAddress]").inputValue(),"Test store address");
       assert.equal(await page.evaluate(()=>window.mockWrites.length),0);
       console.log("PASS merchant details, W prefix, Google cancellation and back");
     }else if(role==="consultant"){
       await page.locator("[data-social-provider=google]").click();
       await page.waitForFunction(()=>window.mockWrites.length===1 && signedInProfile.role==="consultant");
       const write=await page.evaluate(()=>window.mockWrites[0]);
       assert.equal(write.address,"Consultant address 123");assert.equal(write.consultantType,"executive-manager");assert.equal(write.specialization,"Beauty");assert.equal(write.email,"mock@example.invalid");assert(!("password" in write));
       console.log("PASS consultant details, SE prefix, Google verification and saved profile");
     }else{
       await page.fill("#customerProfileForm [name=email]","test@example.invalid");
       await page.fill("#customerProfileForm [name=password]","Test12345");
       await page.locator("#customerProfileForm [type=submit]").click();
       await page.waitForFunction(()=>window.mockSends.length===1);
       assert.equal(await page.evaluate(()=>pendingRegistration.profile.occupation),"Test work");
       await page.fill("#verificationCode","123456");
       await page.locator("#checkVerification").click();
       await page.waitForFunction(()=>window.mockWrites.length===1 && signedInProfile.role==="customer");
       const write=await page.evaluate(()=>window.mockWrites[0]);
       assert.equal(write.address,"Test address 123");assert.equal(write.email,"test@example.invalid");assert(!("password" in write));
       console.log("PASS customer details, C prefix, mail-code verification and saved profile");
     }
     assert.deepEqual(errors,[]);
     await ctx.close();
   }
   // Consultant email path uses a normalized address in the saved first-step draft.
   const {ctx,page,errors}=await open("consultant");
   await page.fill("#customerProfileForm [name=email]","consultant@example.invalid");
   await page.fill("#customerProfileForm [name=password]","Test12345");
   await page.locator("#customerProfileForm [type=submit]").click();
   await page.waitForFunction(()=>window.mockSends.length===1);
   assert.equal(await page.evaluate(()=>pendingRegistration.profile.address),"Consultant address 123");
   await page.fill("#verificationCode","123456");await page.locator("#checkVerification").click();
   await page.waitForFunction(()=>window.mockWrites.length===1 && signedInProfile.role==="consultant");
   assert.equal(await page.evaluate(()=>window.mockWrites[0].address),"Consultant address 123");
   assert.deepEqual(errors,[]);await ctx.close();
   console.log("PASS consultant mail-code path preserves address");
 }finally{await browser.close();server.close()}
})().catch(e=>{console.error(e);server.close();process.exitCode=1});
