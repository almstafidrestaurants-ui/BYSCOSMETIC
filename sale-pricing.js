const BYS_SALES = (() => {
    const currencies = { LB: "USD", SY: "SYP", JO: "JOD", KW: "KWD", EG: "EGP", DE: "EUR", AE: "AED" };
    const scales = { USD: 100, SYP: 1, JOD: 1000, KWD: 1000, EGP: 100, EUR: 100, AED: 100 };
    const tierBrands = new Set(["loofah","mega","jomeer","lumera"]);
    const fixedBrands = new Set(["magicaura","loreve","medicube"]);
    function brandKey(value) {
        return String(value || "").normalize("NFD").toLowerCase().replace(/[^a-z0-9]/g, "");
    }
    function priceMinor(value, currency) {
        const scale = scales[currency];
        const scaled = value * scale;
        return Math.round(scaled + Number.EPSILON * Math.max(1, scaled));
    }
    function isDiscountConsultant(profile) {
        return profile?.role === "consultant" && profile.consultantType === "consultant";
    }
    function tierRate(subtotal, currency) {
        // Invoice thresholds are in USD cents, not local currency units.
        return currency !== "USD" ? 0 : subtotal <= 5000 ? 20 : subtotal <= 7500 ? 25 : 30;
    }
    function calculate(lines, country, profile = {}) {
        const currency = currencies[country];
        if (!currency) throw new Error("Unsupported country");
        const items = lines.map(({ product, quantity }) => {
            const price = product.prices?.[country];
            if (typeof price !== "number" || !Number.isFinite(price) || price < 0) throw new Error("Unavailable price");
            const unitPrice = priceMinor(price, currency);
            return { id: product.id, name: product.name, quantity, unitPrice, lineTotal: unitPrice * quantity, brand: product.brand || "" };
        });
        const subtotal = items.reduce((sum, item) => sum + item.lineTotal, 0);
        const consultant = isDiscountConsultant(profile);
        const tierSubtotal = items.filter(item => tierBrands.has(brandKey(item.brand))).reduce((sum,item)=>sum+item.lineTotal,0);
        const fixedSubtotal = items.filter(item => fixedBrands.has(brandKey(item.brand))).reduce((sum,item)=>sum+item.lineTotal,0);
        const tier = consultant && tierSubtotal > 0 ? tierRate(subtotal,currency) : 0;
        const fixed = consultant && fixedSubtotal > 0 ? 15 : 0;
        const tierDiscount = Math.round(tierSubtotal * tier / 100);
        const fixedDiscount = Math.round(fixedSubtotal * fixed / 100);
        const discount = tierDiscount + fixedDiscount;
        const rate = subtotal ? Math.round(discount / subtotal * 1000000) / 10000 : 0;
        return { currency, subtotal, rate, discount, total: subtotal-discount, consultant,
            tierRate:tier, fixedRate:fixed, tierSubtotal, fixedSubtotal, tierDiscount, fixedDiscount, items };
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
    function defaultDiscountDraft(){return {version:1,firstMax:5000,secondMax:7500,firstRate:20,secondRate:25,thirdRate:30,fixedRate:15};}
    function validateDiscountDraft(p){if(!p||p.version!==1||!Number.isInteger(p.firstMax)||!Number.isInteger(p.secondMax)||p.firstMax<1||p.secondMax<=p.firstMax||p.secondMax>100000000||![p.firstRate,p.secondRate,p.thirdRate,p.fixedRate].every(n=>Number.isInteger(n)&&n>=0&&n<=100))throw new Error("Invalid discount draft");return {version:1,firstMax:p.firstMax,secondMax:p.secondMax,firstRate:p.firstRate,secondRate:p.secondRate,thirdRate:p.thirdRate,fixedRate:p.fixedRate};}
    // Preview only. Live calculate() deliberately remains unchanged until server supports offer.
    return { currencies, calculate, money, isDiscountConsultant, tierRate,validateOffer,extraDiscount,defaultDiscountDraft,validateDiscountDraft };
})();
if (typeof module !== "undefined") module.exports = BYS_SALES;
