const BYS_SALES = (() => {
    const currencies = { LB: "USD", SY: "SYP", JO: "JOD", KW: "KWD", EG: "EGP", DE: "EUR", AE: "AED" };
    const scales = { USD: 100, SYP: 1, JOD: 1000, KWD: 1000, EGP: 100, EUR: 100, AED: 100 };
    let discountPolicy=defaultDiscountDraft(), offerPolicy={version:1,enabled:false,percent:0,startDate:0,endDate:0};
    function priceMinor(value,currency){return Math.round(value*scales[currency]+Number.EPSILON*Math.max(1,value*scales[currency]));}
    function isDiscountConsultant(profile){return ["consultant","merchant"].includes(profile?.role);}
    function tierRate(subtotal,currency="USD",policy=discountPolicy){return subtotal<=policy.firstMax?policy.firstRate:subtotal<=policy.secondMax?policy.secondRate:subtotal<=policy.thirdMax?policy.thirdRate:policy.fourthRate;}
    function activeOffer(policy=offerPolicy,date=new Date()){
      const parts=new Intl.DateTimeFormat("en-GB",{timeZone:"Asia/Beirut",year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(date);
      const get=k=>parts.find(p=>p.type===k).value; const today=Number(get("year")+get("month")+get("day"));
      return policy.enabled&&today>=policy.startDate&&today<=policy.endDate?policy.percent:0;
    }
    function setPolicies(discount,offer){if(discount!==undefined)discountPolicy=discount?.version===2?validateDiscountDraft(discount):defaultDiscountDraft();if(offer!==undefined)offerPolicy=offer?validateOffer(offer):{version:1,enabled:false,percent:0,startDate:0,endDate:0};}
    function calculate(lines,country,profile={}){
      const currency=currencies[country];if(!currency)throw new Error("Unsupported country");
      const consultant=isDiscountConsultant(profile);let usd=0,usdAvailable=true;
      const items=lines.map(({product,quantity})=>{
        const price=product.prices?.[country];if(typeof price!=="number"||!Number.isFinite(price)||price<0)throw new Error("Unavailable price");
        const current=priceMinor(price,currency);const old=product.oldPrices?.[country];const unitPrice=!consultant&&Number.isFinite(old)&&old>price?priceMinor(old,currency):current;
        const dollar=product.prices?.LB;if(!Number.isFinite(dollar))usdAvailable=false;else usd+=priceMinor(dollar,"USD")*quantity;
        return {id:product.id,name:product.name,quantity,unitPrice,currentUnitPrice:current,lineTotal:unitPrice*quantity,brand:product.brand||""};
      });
      const subtotal=items.reduce((sum,i)=>sum+i.lineTotal,0),currentSubtotal=items.reduce((sum,i)=>sum+i.currentUnitPrice*i.quantity,0);
      const tier=consultant&&(currency==="USD"||usdAvailable)?tierRate(currency==="USD"?currentSubtotal:usd):0;
      const discount=consultant?extraDiscount(currentSubtotal,tier):subtotal-currentSubtotal;
      const offerRate=activeOffer(),offerDiscount=extraDiscount(subtotal-discount,offerRate);
      return {currency,subtotal,rate:tier,discount,offerRate,offerDiscount,total:subtotal-discount-offerDiscount,consultant,tierRate:tier,tierDiscount:discount,fixedRate:0,fixedDiscount:0,items};
    }
    function money(value, currency) {
        const language = typeof document === "undefined" ? "en" : document.documentElement.lang || "en";
        const scale = scales[currency] || 100;
        const digits = Math.log10(scale);
        const format = new Intl.NumberFormat(language, {
            style: "currency", currency, numberingSystem: language === "ar" ? "arab" : "latn",
            minimumFractionDigits: digits, maximumFractionDigits: digits
        });
        return format.format(value / scale);
    }
    function validDate(n){if(!Number.isInteger(n)||n<20000101||n>20991231)return false;const s=String(n),iso=s.slice(0,4)+"-"+s.slice(4,6)+"-"+s.slice(6);const d=new Date(iso+"T00:00:00Z");return Number.isFinite(+d)&&d.toISOString().slice(0,10)===iso;}
    function validateOffer(p){if(!p||p.version!==1||typeof p.enabled!=="boolean"||!Number.isInteger(p.percent)||p.percent<0||p.percent>100|| (p.enabled&&p.percent===0)||!((!p.enabled&&p.startDate===0&&p.endDate===0)||(validDate(p.startDate)&&validDate(p.endDate)&&p.startDate<=p.endDate)))throw new Error("Invalid offer");return {version:1,enabled:p.enabled,percent:p.percent,startDate:p.startDate,endDate:p.endDate};}
    function extraDiscount(net,percent){if(!Number.isSafeInteger(net)||net<0||!Number.isInteger(percent)||percent<0||percent>100)throw new Error("Invalid amount");return Math.min(net,Math.round(net*percent/100));}
    function defaultDiscountDraft(){return {version:2,firstMax:5000,secondMax:10000,thirdMax:20000,firstRate:20,secondRate:25,thirdRate:30,fourthRate:35};}
    function validateDiscountDraft(p){if(!p||p.version!==2||![p.firstMax,p.secondMax,p.thirdMax].every(Number.isSafeInteger)||p.firstMax<0||p.secondMax<=p.firstMax||p.thirdMax<=p.secondMax||p.thirdMax>100000000||![p.firstRate,p.secondRate,p.thirdRate,p.fourthRate].every(n=>Number.isInteger(n)&&n>=0&&n<=100))throw new Error("Invalid discount policy");return Object.fromEntries(Object.keys(defaultDiscountDraft()).map(k=>[k,p[k]]));}
    return {currencies,calculate,money,isDiscountConsultant,tierRate,validateOffer,extraDiscount,defaultDiscountDraft,validateDiscountDraft,setPolicies,activeOffer};
})();
if (typeof module !== "undefined") module.exports = BYS_SALES;
