// Single pure resolution path for customer display and the administrator's read-only preview.
const BYS_MARKET_PRICES=(()=>{
 const legacy=Object.freeze({LB:"USD",SY:"SYP",JO:"JOD",KW:"KWD",EG:"EGP"});
 const currency=(country,config)=>config?.currency||legacy[country]||"USD";
 const merge=(global={},scoped={})=>({...global,...Object.fromEntries(["price","oldPrice","points","giftCost","campaign"].filter(k=>Object.hasOwn(scoped,k)).map(k=>[k,scoped[k]]))});
 function value(product,key,country,config,global={},scoped={}){
  if(config?.enabled===false)return null;
  const entry=merge(global,scoped);
  if(Object.hasOwn(entry,key))return entry[key];
  const configured=Boolean(legacy[country]||config);
  const base=configured?country:"LB",field=key==="price"?"prices":"oldPrices";
  return currency(country,config)===(legacy[base]||"USD")?(product[field]?.[base]??null):null;
 }
 return {legacy,currency,merge,value};
})();
