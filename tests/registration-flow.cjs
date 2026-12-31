// Isolated VM regression for actual registration functions. No Firebase/SMTP access.
const fs=require("fs"),path=require("path"),vm=require("vm"),assert=require("node:assert/strict");
const source=fs.readFileSync(path.join(__dirname,"../script.js"),"utf8");
const section=(start,end)=>source.slice(source.indexOf(start),source.indexOf(end,source.indexOf(start)+start.length));
const normalizers=section("function normalizeNationalPhone(","const PHONE_HINTS");
const validate=section("function isValidPhone(","function showToast(");
const sync=section("function syncConsultantCode()","profileForm.elements.consultantType.addEventListener");
const flow=section("function selectedRegistrationDraft()","const socialButtons =");
const controls=section("function refreshRegistrationStep(","function updateAccountControls(");
const complete=section("function profileIsComplete(","function fillCustomerProfile(");
const submit=section('document.getElementById("customerProfileForm").addEventListener("submit"','document.getElementById("useCurrentLocation").addEventListener');
const roles=section("const registrationRoles =","function syncConsultantCode()");
function fixture(role){
 const elements={},nodes={},button={disabled:false},store={writes:[],verifications:[],notices:0,restores:0};
 const node=id=>nodes[id]||=( {value:"",hidden:false,classList:{toggle(){}},textContent:""} );
 const field=name=>elements[name]||={value:"",readOnly:false,disabled:false,required:false};
 const data={role,fullName:"Test Member",phone:"81012345",governorate:"North",
 ...role==="customer"?{address:"Test address 123",occupation:"Test work",location:""}:
 role==="merchant"?{businessName:"Test store",businessAddress:"Test store address",businessType:"Cosmetics"}:
 {shippingAddress:"Consultant address 123",specialization:"Beauty",experienceYears:"5",previousCompany:"None",responsiblePersonCode:"TEST",consultantType:"executive-manager"}};
 for(const [k,v] of Object.entries(data))field(k).value=v;
 for(const k of ["email","password","consultantType","consultantCode","shippingAddress"])field(k);
 elements.namedItem=n=>elements[n]||null;
 const form={elements,querySelector:()=>button,addEventListener:(event,cb)=>{store.submit=cb}};
 const context=vm.createContext({console,window:{scrollTo(){}},document:{getElementById:id=>id==="customerProfileForm"?form:node("#"+id)},$:node,profileForm:form,
 countryCode:"LB",COUNTRIES:[{code:"LB",dial:"+961"}],signedInProfile:{},entryStage:"details",registrationDraft:null,quickSaveBusy:false,registrationNoticePending:false,pendingRegistration:null,
 isVerifiedUser:u=>!!u?.emailVerified,accountReady:true,BYS_MARKET:{locationVerified:()=>true},accountStatus:node("#accountStatus"),getCustomerProfile:()=>context.signedInProfile,
 firebaseAccount:{user:null,read:async()=>({})},
 FormData:class{entries(){return Object.entries(data).filter(([key])=>key!=="password"&&key!=="email")}},
 setEntryStage(stage){context.entryStage=stage;context.refreshRegistrationStep(context.firebaseAccount.user)},
 selectRegistrationRole(role){field("role").value=role;store.restores++},
 updateAccountControls(u){context.refreshRegistrationStep(u)},saveVerifiedProfile:async(u,p)=>{assert(u.emailVerified);store.writes.push(p);context.signedInProfile={...p,consultantCode:"SE100000LB"}},storeSocialIntent(){},showView(){},beginVerification:async a=>store.verifications.push(a)});
 vm.runInContext([normalizers,validate,roles,sync,complete,controls,flow,submit].join("\n"),context);
 return {context,store,node,elements,button,data,submit:()=>store.submit({preventDefault(){},currentTarget:form})};
}
(async()=>{
 for(const role of ["customer","consultant","merchant"]){
   const f=fixture(role),c=f.context;
   c.refreshRegistrationStep(null); c.syncConsultantCode();
   assert.equal(f.node("#registrationCredentials").disabled,true);
   assert.equal(f.node("#registrationDetails").disabled,false);
   assert.equal(f.node("#consultantPrefix").value,{"customer":"C","consultant":"SE","merchant":"W"}[role]);
   await f.submit();
   assert.equal(c.entryStage,"methods");assert.equal(c.registrationDraft.role,role);assert.equal(c.registrationDraft.country,"LB");
   assert.equal(f.node("#registrationDetails").disabled,true);assert.equal(f.node("#registrationCredentials").disabled,false);
   assert.equal(f.store.writes.length,0);assert(!("password" in c.registrationDraft));assert(!("email" in c.registrationDraft));
   c.setEntryStage("details");assert.equal(f.elements.fullName.value,"Test Member");await f.submit();
   f.elements.email.value="test@example.invalid";f.elements.password.value="Test12345";
   await f.submit();assert.equal(f.store.verifications.length,1);
   const attempt=f.store.verifications[0];assert.equal(attempt.email,"test@example.invalid");assert(!("password" in attempt.profile));assert.equal(attempt.profile.role,role);
   if(role==="consultant")assert.equal(attempt.profile.address,"Consultant address 123");
   console.log("PASS "+role+" two-step details, automatic prefix, return, email OTP payload");
 }
 const f=fixture("consultant"),c=f.context;
 await f.submit();
 const detail=c.registrationDraft;
 c.firebaseAccount.user={email:"google@example.invalid",emailVerified:true,uid:"google"};
 await c.finishQuickRegistration(c.firebaseAccount.user,{role:"consultant",profile:detail});
 assert.equal(f.store.writes.length,1);assert.equal(f.store.writes[0].address,"Consultant address 123");assert.equal(f.store.writes[0].email,"google@example.invalid");assert.equal(c.entryStage,"menu");assert.equal(c.registrationDraft,null);
 console.log("PASS Google saves completed consultant details exactly once after verification");
 const g=fixture("merchant"),gc=g.context;
 await g.submit();gc.countryCode="EG";assert.equal(gc.selectedRegistrationDraft(),null);assert.equal(gc.entryStage,"details");assert.equal(g.store.writes.length,0);
 console.log("PASS changed country returns to details and blocks stale registration");
 const e=fixture("customer"),ec=e.context;await e.submit();ec.firebaseAccount.user={email:"old@example.invalid",emailVerified:true};ec.firebaseAccount.read=async()=>({role:"customer",consultantCode:"C100003LB"});
 await ec.finishQuickRegistration(ec.firebaseAccount.user,{role:"customer",profile:ec.registrationDraft});
 assert.equal(e.store.writes.length,0);assert.equal(ec.signedInProfile.consultantCode,"C100003LB");assert.equal(ec.entryStage,"menu");
 console.log("PASS existing Google profile never overwritten");
 const n=fixture("consultant"),nc=n.context;await n.submit();nc.firebaseAccount.user={email:"test@example.invalid",emailVerified:false};
 await nc.finishQuickRegistration(nc.firebaseAccount.user,{role:"consultant",profile:nc.registrationDraft});assert.equal(n.store.writes.length,0);
 console.log("PASS unverified Google identity cannot save profile");
})().catch(e=>{console.error(e);process.exitCode=1});
