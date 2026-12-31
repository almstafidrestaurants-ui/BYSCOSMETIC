// Public, non-sensitive display preferences. No financial authority is granted by these values.
const BYS_PRESENTATION=(()=>{
 let all={},specific={},context="",unsub=[],seq=0,loaded=[false,false],failed=[false,false];
 const ready=()=>loaded.every(Boolean),error=()=>failed.some(Boolean);
 const currentRole=()=>typeof signedInProfile!=="undefined"?(signedInProfile?.role||"guest"):"guest";
 const inPeriod=x=>{const now=new Intl.DateTimeFormat("en-CA",{timeZone:"Asia/Beirut",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date());return !!x?.enabled&&(!x.from||now>=x.from)&&(!x.to||now<=x.to)};
 const localized=x=>x?.[document.documentElement.lang]||x?.en||x?.ar||x?.de||"";
 const enabled=k=>all.visibility?.[k]!==false&&specific.visibility?.[k]!==false;
 const hiddenCategory=c=>!enabled("catalog")||(all.hiddenCategories||[]).includes(c)||(specific.hiddenCategories||[]).includes(c);
 const visibleProduct=p=>!!p&&!hiddenCategory(categoryOf(p))&&!(all.hiddenProducts||[]).includes(p.id)&&!(specific.hiddenProducts||[]).includes(p.id);
 const maintenance=()=>[specific.maintenance,all.maintenance].find(inPeriod);
 const canShop=()=>ready()&&enabled("checkout")&&enabled("prices")&&enabled("catalog")&&!maintenance();
 const t=(ar,en,de)=>({ar,en,de})[document.documentElement.lang]||en;
 function apply(){
  const admin=typeof canEditCatalog!=="undefined"&&canEditCatalog;if(admin){document.body.classList.remove("bys-hide-gifts","bys-hide-tracking","bys-hide-announcement","bys-hide-prices","bys-hide-checkout");}
  else for(const [cls,flag] of [["gifts","gifts"],["tracking","tracking"],["announcement","announcement"],["prices","prices"]])document.body.classList.toggle("bys-hide-"+cls,!enabled(flag));
  document.body.classList.toggle("bys-hide-checkout",!admin&&!canShop());
  for(const root of document.querySelectorAll("[data-external-slot]")){root.replaceChildren();if(!enabled("external"))continue;
   const links=[...(all.links||[]),...(specific.links||[])].filter(inPeriod).filter(x=>(x.placement||"home")===root.dataset.externalSlot);
   for(const x of links){try{const u=new URL(x.url);if(u.protocol!=="https:"||u.username||u.password)continue;const a=document.createElement("a");a.href=u.href;a.target="_blank";a.rel="noopener noreferrer";a.className="bys-external-item";a.textContent=localized(x)+" ↗";root.append(a)}catch{}}
  }
  const notifications=document.getElementById("bysPublicNotices");if(notifications){notifications.replaceChildren();for(const x of [...(all.notices||[]),...(specific.notices||[])].filter(inPeriod)){const p=document.createElement("p");p.className="bys-public-notice";p.textContent=localized(x);notifications.append(p)}}
  const overlay=document.getElementById("bysMaintenanceNotice"),m=maintenance();
  if(overlay){overlay.hidden=!m||admin;overlay.textContent=m?localized(m)||t("المتجر في الصيانة","Store maintenance","Shop-Wartung"):"";overlay.classList.toggle("full",!!m&&!m.salesOnly)}
 }
 function start(data,country,refresh,force=false){
  if(!data)return;const role=currentRole(),id=country+"-"+role;
  if(id===context&&!force)return;context=id;const g=++seq;unsub.forEach(x=>x());unsub=[];all={};specific={};loaded=[false,false];failed=[false,false];
  const update=()=>{if(g!==seq)return;refresh?.();apply()};
  unsub.push(data.watchServer("bysPresentation",country+"-all",d=>{if(g!==seq)return;all=d||{};loaded[0]=true;failed[0]=false;update()},()=>{if(g!==seq)return;loaded[0]=false;failed[0]=true;update()}));
  unsub.push(data.watchServer("bysPresentation",id,d=>{if(g!==seq)return;specific=d||{};loaded[1]=true;failed[1]=false;update()},()=>{if(g!==seq)return;loaded[1]=false;failed[1]=true;update()}));
 }
 document.addEventListener("bys-language-change",apply);
 return {start,apply,enabled,visibleProduct,hiddenCategory,canShop,ready,error};
})();
