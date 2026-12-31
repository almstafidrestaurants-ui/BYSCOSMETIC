/* Local number-format check only; not SMS/ownership or real-world location verification. */
const BYS_WELCOME_PHONE=(()=>{
 const digits=s=>String(s??"").replace(/[٠-٩۰-۹]/g,c=>String(c.charCodeAt(0)&15)).trim();
 const key="bys-shopping-country-v2";
 // National mobile/telephone patterns for the primary BYS markets.
 const patterns={
 LB:/^(?:[13456789]\d{6}|[2378]\d{7})$/,
 SY:/^9\d{8}$/,
 JO:/^7[789]\d{7}$/,
 EG:/^1[0125]\d{8}$/,
 KW:/^[569]\d{7}$/,
 DE:/^1(?:5\d{9}|[67]\d{8,9})$/,
 SA:/^5\d{8}$/,
 AE:/^5[024568]\d{7}$/,
 IQ:/^7\d{9}$/,
 TR:/^5\d{9}$/
 };
 const trunk=new Set(["LB","SY","JO","EG","DE","SA","AE","IQ","TR"]);
 function validate(value,country){
  if(!country?.code||!/^\+\d{1,3}$/.test(country.dial))return {ok:false,reason:"country"};
  let s=digits(value);
  if(!s||!/^\+?[\d\s().-]+$/.test(s))return {ok:false,reason:"format"};
  const compact=s.replace(/[\s().-]/g,"");
  const international=compact.startsWith("+")||compact.startsWith("00");
  const prefix=country.dial.slice(1);
  let n=international?compact.replace(/^(?:\+|00)/,""):compact;
  if(international){if(!n.startsWith(prefix))return {ok:false,reason:"countryMismatch"};n=n.slice(prefix.length);}
  if(trunk.has(country.code))n=n.replace(/^0/,"");
  if(!/^\d{4,14}$/.test(n)||prefix.length+n.length>15||/^(\d)\1+$/.test(n))return {ok:false,reason:"format"};
  const pattern=patterns[country.code];
  if(pattern&&!pattern.test(n))return {ok:false,reason:"format"};
  return {ok:true,national:n,international:country.dial+n,check:pattern?"national-pattern":"prefix-and-length"};
 }
 function saved(load,countries){const code=load(key,null);return countries.some(item=>item.code===code)?code:"";}
 return {validate,saved,key};
})();
