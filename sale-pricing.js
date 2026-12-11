const BYS_SALES = (() => {
    const currencies = { LB: "USD", SY: "SYP", JO: "JOD", KW: "KWD", EG: "EGP" };
    function priceMinor(value, currency) {
        const units = new Intl.NumberFormat("en", { style: "currency", currency }).resolvedOptions().maximumFractionDigits;
        return Math.round(value * 10 ** units);
    }
    function calculate(lines, country, profile = {}) {
        const currency = currencies[country];
        if (!currency) throw new Error("Unsupported country");
        const items = lines.map(({ product, quantity }) => {
            const price = product.prices?.[country];
            if (typeof price !== "number" || !Number.isFinite(price) || price < 0) throw new Error("Unavailable price");
            const unitPrice = priceMinor(price, currency);
            const brand = String(product.brand || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "")
                .toLowerCase().replace(/[^a-z]/g, "");
            return { id: product.id, name: product.name, quantity, unitPrice, lineTotal: unitPrice * quantity, brand };
        });
        const subtotal = items.reduce((sum, item) => sum + item.lineTotal, 0);
        const rate = discountRate(profile);
        const discount = Math.round(subtotal * rate / 100);
        return {
            currency, subtotal, rate, discount, total: subtotal - discount,
            items: items.map(({ brand, ...item }) => item)
        };
    }
    function discountRate(profile) {
        if (profile?.role !== "consultant") return 0;
        if (typeof profile.discountRate === "number" && Number.isFinite(profile.discountRate) && profile.discountRate >= 0 && profile.discountRate <= 100) return profile.discountRate;
        return profile.consultantType === "consultant" ? 5 : 10;
    }
    function money(value, currency) {
        const language = typeof document === "undefined" ? "en" : document.documentElement.lang || "en";
        const format = new Intl.NumberFormat(language, {
            style: "currency", currency, numberingSystem: language === "ar" ? "arab" : "latn"
        });
        return format.format(value / 10 ** format.resolvedOptions().maximumFractionDigits);
    }
    return { currencies, calculate, money, discountRate };
})();
if (typeof module !== "undefined") module.exports = BYS_SALES;
