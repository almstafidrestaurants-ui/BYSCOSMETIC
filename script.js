// بيانات الدول - كل دولة سعرها مستقل من catalog.js
const STORE_COUNTRIES = [
    { code: "LB", name: "Lebanon", flag: "🇱🇧", currency: "USD", dial: "+961" },
    { code: "SY", name: "Syria", flag: "🇸🇾", currency: "SYP", dial: "+963" },
    { code: "JO", name: "Jordan", flag: "🇯🇴", currency: "JOD", dial: "+962" },
    { code: "KW", name: "Kuwait", flag: "🇰🇼", currency: "KWD", dial: "+965" },
    { code: "EG", name: "Egypt", flag: "🇪🇬", currency: "EGP", dial: "+20" },
    { code: "DE", name: "Germany", flag: "🇩🇪", currency: "EUR", dial: "+49" },
    { code: "AE", name: "United Arab Emirates", flag: "🇦🇪", currency: "AED", dial: "+971" }
];

const countryNames = new Intl.DisplayNames(["en"], { type: "region" });
const COUNTRY_DIAL_GROUPS = `1 US CA AG AI AS BB BM BS DM DO GD GU JM KN KY LC MP MS PR SX TC TT VC VG VI
7 KZ RU
20 EG
27 ZA
30 GR
31 NL
32 BE
33 FR
34 ES
36 HU
39 IT VA
40 RO
41 CH
43 AT
44 GB GG IM JE
45 DK
46 SE
47 NO SJ
48 PL
49 DE
51 PE
52 MX
53 CU
54 AR
55 BR
56 CL
57 CO
58 VE
60 MY
61 AU CC CX
62 ID
63 PH
64 NZ
65 SG
66 TH
81 JP
82 KR
84 VN
86 CN
90 TR
91 IN
92 PK
93 AF
94 LK
95 MM
98 IR
211 SS
212 MA EH
213 DZ
216 TN
218 LY
220 GM
221 SN
222 MR
223 ML
224 GN
225 CI
226 BF
227 NE
228 TG
229 BJ
230 MU
231 LR
232 SL
233 GH
234 NG
235 TD
236 CF
237 CM
238 CV
239 ST
240 GQ
241 GA
242 CG
243 CD
244 AO
245 GW
246 IO
247 AC
248 SC
249 SD
250 RW
251 ET
252 SO
253 DJ
254 KE
255 TZ
256 UG
257 BI
258 MZ
260 ZM
261 MG
262 RE YT
263 ZW
264 NA
265 MW
266 LS
267 BW
268 SZ
269 KM
290 SH TA
291 ER
297 AW
298 FO
299 GL
350 GI
351 PT
352 LU
353 IE
354 IS
355 AL
356 MT
357 CY
358 FI AX
359 BG
370 LT
371 LV
372 EE
373 MD
374 AM
375 BY
376 AD
377 MC
378 SM
380 UA
381 RS
382 ME
383 XK
385 HR
386 SI
387 BA
389 MK
420 CZ
421 SK
423 LI
500 FK
501 BZ
502 GT
503 SV
504 HN
505 NI
506 CR
507 PA
508 PM
509 HT
590 GP BL MF
591 BO
592 GY
593 EC
594 GF
595 PY
596 MQ
597 SR
598 UY
599 BQ CW
670 TL
672 NF
673 BN
674 NR
675 PG
676 TO
677 SB
678 VU
679 FJ
680 PW
681 WF
682 CK
683 NU
685 WS
686 KI
687 NC
688 TV
689 PF
690 TK
691 FM
692 MH
850 KP
852 HK
853 MO
855 KH
856 LA
880 BD
886 TW
960 MV
961 LB
962 JO
963 SY
964 IQ
965 KW
966 SA
967 YE
968 OM
970 PS
971 AE
972 IL
973 BH
974 QA
975 BT
976 MN
977 NP
992 TJ
993 TM
994 AZ
995 GE
996 KG
998 UZ`;
const COUNTRIES = COUNTRY_DIAL_GROUPS.split("\n").flatMap(group => {
    const [dial, ...codes] = group.split(" ");
    return codes.map(code => STORE_COUNTRIES.find(country => country.code === code) || {
        code,
        name: countryNames.of(code),
        flag: String.fromCodePoint(...Array.from(code, letter => 127397 + letter.charCodeAt(0))),
        dial: "+" + dial
    });
}).sort((first, second) => first.name.localeCompare(second.name));

// التصنيفات - يمكنك تغيير صورة كل تصنيف من المجلد images/categories


// الحاجات الجمالية - يتم فلترة المنتجات بحسب كلمات أسمائها
const NEEDS = [
  { name: "Anti-Aging", icon: "flower-2", word: "aging" },
    { name: "Hydration", icon: "droplet", word: "moist" },
    { name: "Brightening", icon: "sparkles", word: "bright" },
    { name: "Firming", icon: "waves", word: "firm" }
];

// حفظ بيانات النسخة التجريبية داخل متصفح المستخدم فقط
const loadSaved = (key, fallback) => {
    try {
        return JSON.parse(localStorage.getItem(key)) ?? fallback;
    } catch {
        return fallback;
    }
};

const savedCountry = loadSaved("bys-country", null);
let countryCode = COUNTRIES.some(country => country.code === savedCountry) ? savedCountry : "LB";
let cart = loadSaved("bys-cart", {});
let favorites = loadSaved("bys-favorites", []);
let currentView = "home";
let activeFilter = "All";
let searchTerm = "";
let toastTimeout;
let cartFeedbackTimeout;

const $ = (selector) => document.querySelector(selector);
const save = (key, value) => localStorage.setItem(key, JSON.stringify(value));

// منع إدخال HTML من أسماء المنتجات داخل الصفحة
function escapeHtml(value) {
    return String(value ?? "").replace(/[&<>"']/g, (character) => ({
        "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    })[character]);
}

// سعر العرض مستقل عن بلد الحساب

const moneyChoice = $("#moneyChoice");
const symbols = {USD:"$",EUR:"€",AED:"د.إ",SYP:"ل.س",KWD:"د.ك",JOD:"د.أ",EGP:"ج.م"};
let priceMarket = loadSaved("bys-display-market",countryCode);
if (!STORE_COUNTRIES.some(c=>c.code===priceMarket)) priceMarket="LB";
const currencyOf = code => BYS_SALES.currencies[code];
const localText = (en,ar,de) => ({ar,de})[document.documentElement.lang] || en;
let fx = loadSaved("bys-fx-v1",null), fetchingRates=false, rateError=false;
function rateFor(code) {
    if(code==="LB") return 1;
    const value=fx?.rates?.[currencyOf(code)];
    return fx?.time > Date.now()-48*3600000 && Number.isFinite(value) && value>0 ? value : null;
}
function quote(product) {
    const direct=product.prices?.[priceMarket];
    const source=Number.isFinite(direct) ? priceMarket : "LB";
    const factor=source===priceMarket ? 1 : rateFor(priceMarket);
    const digits=({KWD:3,JOD:3,SYP:0})[currencyOf(priceMarket)] ?? 2;
    const convert=value=>Number.isFinite(value)&&value>=0&&factor ? Math.round((value*factor+Number.EPSILON)*10**digits)/10**digits : null;
    const current=convert(product.prices?.[source]), old=convert(product.oldPrices?.[source]);
    return {current,old:current!==null && old>current ? old:null, estimated:source!==priceMarket && current!==null};
}
function priceOf(product){return quote(product).current}
function oldPriceOf(product){return quote(product).old}
function priceDisplay(product){
    const {current,old,estimated}=quote(product);
    if(current===null) return "Price coming soon";
    const currency=currencyOf(priceMarket);
    const format=value=>escapeHtml(new Intl.NumberFormat(document.documentElement.lang||"en",{
        style:"currency",currency,...(currency==="SYP"?{maximumFractionDigits:0,minimumFractionDigits:0}:{})
    }).format(value));
    const percent=old===null?0:Math.min(current>0?99.9:100,Math.round((old-current)*1000/old)/10);
    return (old===null?"":'<del class="old-price"><span>'+format(old)+'</span></del>' +
        (percent>0?'<b class="sale-badge" dir="ltr">−'+percent+'%</b>':""))+
        '<span class="current-price"><bdi>'+(estimated?"≈ ":"")+format(current)+'</bdi></span>';
}
function refreshMoney(){
    renderAll();
    if(currentView==="product" && currentProductId) showProduct(currentProductId);
}
async function getRates(){
    fetchingRates=true;
    const ctl=new AbortController(), timer=setTimeout(()=>ctl.abort(),9000);
    try{
        const response=await fetch("https://open.er-api.com/v6/latest/USD",{signal:ctl.signal,credentials:"omit"});
        const data=await response.json();
        if(!response.ok || data.result!=="success" || data.base_code!=="USD" || !data.rates) throw Error("rates");
        fx={rates:data.rates,time:data.time_last_update_unix*1000};
        try{ save("bys-fx-v1",fx); }catch{}
    }catch{rateError=true}
    finally{clearTimeout(timer);fetchingRates=false;rateError=!rateFor(priceMarket);if(priceMarket!=="LB") refreshMoney()}
}
function updateMoneyPicker(){
    $("#moneyLabel").textContent=localText("Currency","العملة","Währung");
    moneyChoice.value=priceMarket;
    const note=$("#rateNote");
    note.hidden=priceMarket==="LB" || !PRODUCTS.some(p=>!Number.isFinite(p.prices?.[priceMarket])&&Number.isFinite(p.prices?.LB));
    if(note.hidden)return;
    if(!rateFor(priceMarket)&&!fetchingRates&&!rateError) getRates();
    note.querySelector("span").textContent=rateFor(priceMarket)
      ?localText("≈ Estimated prices","≈ أسعار تقريبية","≈ Geschätzte Preise")
      :fetchingRates?localText("Updating rates…","جارٍ تحديث الصرف…","Kurse werden geladen…")
      :localText("Rates unavailable","تعذّر تحميل أسعار الصرف","Kurse nicht verfügbar");
}
for(const code of Object.keys(symbols)){
    moneyChoice.add(new Option(code+" "+symbols[code],COUNTRIES.find(c=>c.currency===code).code));
}
function chooseMoney(code){
    if(orderSaving){moneyChoice.value=priceMarket;return}
    priceMarket=code;
    rateError=false;
    try{save("bys-display-market",code)}catch{}
    refreshMoney();
}
moneyChoice.onchange=()=>chooseMoney(moneyChoice.value);
window.addEventListener("online",()=>{if(rateError&&!rateFor(priceMarket)){rateError=false;updateMoneyPicker()}});
const blackFridayCategory={name:"Black Friday",image:"images/categories/black-friday.svg"};
function storeCategories(){return [blackFridayCategory,...CATEGORIES];}
function matchesCatalogCategory(product, name) {
    if(name==="Black Friday")return BYS_SALES.offerApplies(product.id);
    return categoryOf(product) === name || (name === "Offers" && oldPriceOf(product) !== null);
}
// معرفة تصنيف المنتج من اسمه (توزيع مبدئي قابل للتعديل)

// صورة كل منتج: المستخدم يستبدل الصورة الحقيقية بنفس اسم الكود
function imageOf(product) {
    // استخدام مسار الصورة الذي تختارينه لكل منتج في catalog.js
    return product.image || ("images/products/" + encodeURIComponent(product.id) + ".png");
}

function cardImageOf(originalImage) {
    return originalImage.replace(/^images\/products\/([^/]+\.webp)$/, "images/products/card/$1");
}

// الصورة البديلة مؤقتة إلى أن تضيف صور المنتجات الحقيقية
function sampleOf(product) {
    const category = categoryOf(product);
    const number = { Skincare: 1, "Body Care": 3, "Hair Care": 2, Perfumes: 2, "Feminine Care": 4, "Bath & Body": 3, "Sun Care": 4, Accessories: 2 }[category] || 1;
    return "images/products/placeholder.webp";
}

function isValidPhone(phone, country) {
    const number = normalizeNationalPhone(phone, country);
    const dial = COUNTRIES.find(entry => entry.code === country)?.dial;
    if (!dial || !number || /^(\d)\1+$/.test(number)) return false;
    // Lebanon: area code or 03 mobile + six digits; 70/71/76/78/79/81 + six digits.
    // An optional national trunk zero is accepted. Other countries retain their
    // existing mobile rules; the international fallback is a format check only.
    const patterns = {
        LB: /^(?:0?[13456789]\d{6}|0?(?:70|71|76|78|79|81)\d{6})$/,
        SY: /^0?9\d{8}$/,
        JO: /^0?7[789]\d{7}$/,
        KW: /^[569]\d{7}$/,
        EG: /^0?1[0125]\d{8}$/
    };
    if (patterns[country]) return patterns[country].test(number);
    const significant = nationalSignificantPhone(number, country);
    return /^\d{4,15}$/.test(significant) && significant.length + dial.length - 1 <= 15;
}

function showToast(message) {
    const toast = $("#toast");
    toast.textContent = message;
    toast.classList.add("visible");
    clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => toast.classList.remove("visible"), 2300);
}

// صور المنتجات تتحرك بأربعة صفوف بشكل مستمر بشاشة الترحيب
function renderWelcomeShowcase() {
    const source = PRODUCTS.filter((product) => product.image?.startsWith("images/products/") && product.image !== sampleOf(product));
    const chosen = source.length ? source : PRODUCTS;
    // تقسيم صور المنتجات على أربعة صفوف متحركة
    const tiles = chosen.slice(0, 20);
    const renderTile = (product) => `
        <div class="welcome-product-tile">
            <img src="${escapeHtml(cardImageOf(imageOf(product)))}"
                 data-fallback="${escapeHtml(imageOf(product))}"
                 alt="${escapeHtml(product.name)}" loading="lazy" decoding="async" fetchpriority="low">
        </div>`;
    const rows = [[], [], [], []];
    tiles.forEach((product, index) => rows[index % 4].push(product));
    ["#welcomeTrackOne", "#welcomeTrackTwo", "#welcomeTrackThree", "#welcomeTrackFour"].forEach((selector, index) => {
        const items = rows[index].map(renderTile).join("");
        // تكرار المجموعة يضمن حركة متواصلة بدون فراغات
        $(selector).innerHTML = `<div class="welcome-marquee-set">${items}</div><div class="welcome-marquee-set" aria-hidden="true">${items}</div>`;
    });
}

function localizedCountryName(country) {
    if (!country) return "";
    return new Intl.DisplayNames([document.documentElement.lang || "en"], {type: "region"}).of(country.code);
}
function countryHeader(country) {
    return `${country.flag} ${localizedCountryName(country)} ▾`;
}
// تحديث علم البلد ورمز الاتصال فور تغيير القائمة
function updateWelcomeCountry(code) {
    const selected = COUNTRIES.find((country) => country.code === code) || STORE_COUNTRIES[0];
    $("#welcomeFlag").textContent = selected.flag;
    $("#welcomeDial").textContent = selected.dial;
    $("#welcomeCountry").value = selected.code;
    $("#welcomeCountryName").textContent = localizedCountryName(selected) + (selected.currency === "EUR" ? " · EUR €" : selected.code==="AE" ? " · AED د.إ" : "");
}

// شاشة الدخول تظهر أول زيارة، أو عند طلب تغيير البلد من المتجر
function showCountryScreen() {
    if(orderSaving || pendingRegistration || socialSignInPending) return;
    pickingRegistration=false;
    countrySearch.value="";
    renderCountryResults();
    countryPicker.showModal();
}

// حفظ اختيار المستخدم محلياً على نفس الجهاز
const ROLE_KEY = "bys-user-role";
let selectedRole = null;
let userRole = loadSaved(ROLE_KEY, null);

function showRoleScreen() {
    $("#countryScreen").classList.add("hidden");
    $("#app").classList.add("hidden");
    $("#roleScreen").classList.remove("hidden");
    selectedRole = null;
    document.querySelectorAll("[data-select-role]").forEach(button => button.classList.remove("selected"));
    $("#roleContinue").disabled = true;
    if (window.lucide) lucide.createIcons();
}

document.querySelectorAll("[data-select-role]").forEach(button => {
    button.addEventListener("click", () => {
        selectedRole = button.dataset.selectRole;
        document.querySelectorAll("[data-select-role]").forEach(item => {
            item.classList.toggle("selected", item === button);
            item.setAttribute("aria-pressed", String(item === button));
        });
        $("#roleContinue").disabled = false;
    });
});

$("#roleContinue").addEventListener("click", () => {
    if (!selectedRole) return;
    userRole = selectedRole;
    save(ROLE_KEY, userRole);
    $("#roleScreen").classList.add("hidden");
    $("#app").classList.remove("hidden");
    showView("home");
});

function selectCountry(code) {
    if (!COUNTRIES.some((country) => country.code === code)) return;
    const changed = countryCode && countryCode !== code;
    countryCode = code;
    if(!loadSaved("bys-display-market",null)) priceMarket=Object.hasOwn(BYS_SALES.currencies,code)?code:"LB";
    save("bys-country", code);
    // تفريغ السلة عند تغيير البلد لأن الأسعار تختلف
    if (changed) {
        cart = {};
        save("bys-cart", cart);
    }
    $("#countryScreen").classList.add("hidden");
    $("#roleScreen").classList.add("hidden");
    $("#app").classList.remove("hidden");
    const selected = COUNTRIES.find((country) => country.code === code);
    $("#changeCountry").textContent = countryHeader(selected);
    renderAll();
    if (["customer","consultant","merchant"].includes(userRole)) {
        showView("home");
    } else {
        showRoleScreen();
    }
}




const countryPicker = $("#countryPicker");
const countrySearch = $("#countrySearch");
const countryResults = $("#countryResults");
const arabicCountryNames = new Intl.DisplayNames(["ar"], { type: "region" });
const germanCountryNames = new Intl.DisplayNames(["de"], { type: "region" });

function renderCountryResults() {
    const query = countrySearch.value.trim().toLowerCase()
        .replace(/[٠-٩]/g, digit => String(digit.charCodeAt(0) - 1632))
        .replace(/[۰-۹]/g, digit => String(digit.charCodeAt(0) - 1776));
    const dialQuery = query.replace(/^00/, "+").replace(/\s/g, "");
    const matches = COUNTRIES.filter(country =>
        country.name.toLowerCase().includes(query) ||
        arabicCountryNames.of(country.code).includes(query) ||
        germanCountryNames.of(country.code).toLowerCase().includes(query) ||
        country.code.toLowerCase().includes(query) ||
        country.dial.startsWith(dialQuery.startsWith("+") ? dialQuery : "+" + dialQuery)
    );
    matches.sort((a,b)=>localizedCountryName(a).localeCompare(localizedCountryName(b),document.documentElement.lang||"en"));
    countryResults.innerHTML = matches.map(country => `
        <button type="button" data-pick-country="${country.code}" aria-pressed="${country.code===(countryCode)}">
            <span>${country.flag} ${escapeHtml(localizedCountryName(country))}</span><small>${country.code} · ${country.dial}${country.currency ? " · " + country.currency : ""}</small>
        </button>`).join("") || '<p role="status">No countries found.</p>';
    countryResults.scrollTop = 0;
}

let pickingRegistration=false;
function showProfileCountry(){
    const c=COUNTRIES.find(item=>item.code===countryCode);
    $("#profileCountryName").textContent=c.flag+" "+localizedCountryName(c)+" · "+c.dial+" ▾";
    $("#profileDial").textContent=c.dial+" ▾";
    for(const id of ["#consultantCountry","#quickCountry"]) $(id).textContent=c.code+" ▾";
    for(const id of ["#consultantCountry","#quickCountry","#profileDial"]){
        $(id).setAttribute("aria-label",localText("Select country","اختر الدولة","Land auswählen")+" · "+localizedCountryName(c)+" "+c.code+" "+c.dial);
        $(id).disabled=Boolean(signedInProfile?.role || pendingRegistration);
    }
    $("#profileCountryName").disabled=Boolean(signedInProfile?.role || pendingRegistration || socialSignInPending);
}
for(const id of ["#profileCountryName","#profileDial","#consultantCountry","#quickCountry"]) $(id).addEventListener("click",()=>{
    if(signedInProfile?.role || pendingRegistration || socialSignInPending) return;
    pickingRegistration=true;
    countrySearch.value="";
    renderCountryResults();
    countryPicker.showModal();
});
$("#openCountryPicker").addEventListener("click", () => {
    pickingRegistration=false;
    countrySearch.value = "";
    renderCountryResults();
    countryPicker.showModal();
});
$("#closeCountryPicker").addEventListener("click", () => countryPicker.close());
countrySearch.addEventListener("input", renderCountryResults);
countryResults.addEventListener("click", event => {
    const option = event.target.closest("[data-pick-country]");
    if (!option) return;
    const registration=pickingRegistration;
    pickingRegistration=false;
    countryPicker.close();
    if(orderSaving || pendingRegistration || socialSignInPending || (registration && signedInProfile?.role)) return;
    const country=COUNTRIES.find(c=>c.code===option.dataset.pickCountry);
    if(!country) return;
    countryCode=country.code;
    try{save("bys-country",countryCode)}catch{}
    if(!loadSaved("bys-display-market",null)) priceMarket=currencyOf(countryCode)?countryCode:"LB";
    $("#changeCountry").textContent=countryHeader(country);
    updateWelcomeCountry(countryCode);
    if(!signedInProfile?.role){
        showProfileCountry();
        if(entryStage==="methods") updateQuickCode();
        syncConsultantCode();
        if(registration) clearRegistrationErrors(profileForm);
    }
    refreshMoney();
});

// استرجاع رقم الهاتف المحفوظ
$("#welcomePhone").value = loadSaved("bys-phone-local", "");

$("#welcomePhone").addEventListener("input", () => {
    const error = document.querySelector("#phoneError");
    if (error) error.remove();
});

// عند الضغط على Continue
$("#welcomeForm").addEventListener("submit", (event) => {

    event.preventDefault();

    const code = $("#welcomeCountry").value;
    const phone = $("#welcomePhone").value.trim();

    // التحقق من الرقم قبل المتابعة
 
if (!isValidPhone(phone, code)) {
    let error = document.querySelector("#phoneError");

    // إنشاء رسالة الخطأ تحت رقم الهاتف
    if (!error) {
        error = document.createElement("p");
        error.id = "phoneError";
        $("#welcomePhone").insertAdjacentElement("afterend", error);
    }

    error.textContent = "Please enter a valid phone number.";
    error.style.color = "#e53935";
    error.style.fontSize = "12px";
    error.style.marginTop = "6px";

    return;
}

// إخفاء الخطأ لما يكون الرقم صحيح
const error = document.querySelector("#phoneError");
if (error) error.remove();


    // حفظ الرقم ورمز الاتصال
    save("bys-phone-local", normalizeNationalPhone(phone, code));
    save(
        "bys-phone-dial",
        COUNTRIES.find((country) => country.code === code).dial
    );

    // الانتقال للمرحلة التالية
    selectCountry(code);
});

// تشغيل صور المنتجات المتحركة
renderWelcomeShowcase();


// رسم صورة تصنيف قابلة للضغط
function categoryCard(category) {
    return `<button class="category-item" data-category="${escapeHtml(category.name)}">
        <img src="${category.image}" alt="${escapeHtml(category.name)}" loading="lazy" decoding="async">
        <span>${escapeHtml(category.name)}</span>
    </button>`;
}

// رسم بطاقة المنتج مع المفضلة وزر إضافة السلة
function productCard(product, showcase = false) {
    const available = priceOf(product) !== null;
    const liked = favorites.includes(product.id);
    const unit = product.unit?.trim();
    const originalImage = imageOf(product);
    const cardImage = cardImageOf(originalImage);
    const imageMissing = originalImage === sampleOf(product);
    return `<article class="product-card ${showcase ? "showcase-card" : ""}">
        <div class="product-photo">
            <button type="button" class="product-image-link" data-product="${escapeHtml(product.id)}" aria-label="View details for ${escapeHtml(product.name.trim())}">
                ${imageMissing ? '<span class="product-photo-missing">Photo unavailable</span>' : `<img src="${escapeHtml(cardImage)}" data-fallback="${escapeHtml(cardImage === originalImage ? sampleOf(product) : originalImage)}" alt="" loading="lazy" decoding="async" fetchpriority="low">`}
            </button>
            <button class="favorite ${liked ? "saved" : ""}" data-favorite="${escapeHtml(product.id)}" aria-label="Toggle favorite">${liked ? "♥" : "♡"}</button>
        </div>
        <div class="product-body">
            <span class="product-brand">${escapeHtml(product.brand)}</span>
            <div class="product-title">${escapeHtml(product.name)}</div>
            ${unit ? `<p class="product-unit">${escapeHtml(unit)}</p>` : ""}
            ${BYS_SALES.offerApplies(product.id)?`<span class="black-friday-tag" dir="ltr">Black Friday · −${BYS_SALES.activeOffer()}% ${localText("extra","إضافي","extra")}</span>`:""}
            ${productEditLink(product)}
            <div class="product-bottom">
                <span class="${available ? "price" : "unavailable"}">${priceDisplay(product)}</span>
                ${canEditCatalog ? "" : `<button class="add-cart" data-add="${escapeHtml(product.id)}" aria-label="Add to cart" ${available ? "" : "disabled"}>${showcase ? '<span class="cart-mini-icon" aria-hidden="true">🛒</span><span>Add to cart</span>' : '<span class="bys-plus-symbol" aria-hidden="true">+</span>'}</button>`}
            </div>
        </div>
    </article>`;
}

function renderHome() {
    const categories = storeCategories().map(categoryCard).join("");
    const allCategoriesCard = (action) => `
        <button type="button" class="category-item all-categories-item" ${action}>
            <img src="images/ui/all-categories.svg" alt="" width="80" height="80">
            <span>All Categories</span>
        </button>`;
    $("#homeCategories").innerHTML = allCategoriesCard('data-view="categories"') + categories;
    $("#allCategories").innerHTML = allCategoriesCard('data-category="All"') + categories;

$("#needsGrid").innerHTML = NEEDS.map((need) => `
    <button class="need" data-need="${need.word}">
        <i data-lucide="${need.icon}"></i>
        <span>${need.name}</span>
    </button>
`).join("");

if (window.lucide) {
    lucide.createIcons();
}

    // قوائم العرض مؤقتة حتى يحدد المدير الأكثر مبيعاً والجديد فعلاً
    $("#bestProducts").innerHTML = PRODUCTS.slice(0, 8).map((product) => productCard(product, true)).join("");
    $("#newProducts").innerHTML = PRODUCTS.slice(-8).map((product) => productCard(product, true)).join("");
    $("#categoryShowcases").innerHTML = storeCategories().map(category => {
        const products = PRODUCTS.filter(product => matchesCatalogCategory(product, category.name)).slice(0, 8);
        if (!products.length) return "";
        return `<section class="category-showcase"><div class="section-heading"><h2>${escapeHtml(category.name)}</h2><button data-category="${escapeHtml(category.name)}">View All <span>›</span></button></div><div class="product-grid home-products">${products.map(product => productCard(product, true)).join("")}</div></section>`;
    }).join("");
    const brands = [...new Set(PRODUCTS.map((product) => product.brand))];
    $("#homeBrands").innerHTML = brands.map((brand) => {
        // Show a clean typographic brand mark until the verified official logo is supplied.
        return `<button class="brand-tile" data-brand="${escapeHtml(brand)}" aria-label="Shop ${escapeHtml(brand)}">
            <span class="brand-wordmark">${escapeHtml(brand)}</span>
        </button>`;
    }).join("");
    $("#allBrands").innerHTML = brands.map((brand) => `<button data-brand="${escapeHtml(brand)}">${escapeHtml(brand)}</button>`).join("");
}

function renderProducts() {
    $("#addCatalogProduct").hidden = !canEditCatalog || !CATEGORIES.some(item => item.name === activeFilter);
    const filters = ["All", ...storeCategories().map((category) => category.name)];
    $("#filterBar").innerHTML = filters.map((name) => `
        <button class="${activeFilter === name ? "active" : ""}" data-filter="${escapeHtml(name)}">${escapeHtml(name)}</button>
    `).join("");
    let list = PRODUCTS.filter((product) => {
        const matchesCategory = activeFilter === "All" || matchesCatalogCategory(product, activeFilter);
        const matchesSearch = `${product.name} ${product.brand}`.toLowerCase().includes(searchTerm.toLowerCase());
        return matchesCategory && matchesSearch;
    });
    const sort = $("#sortSelect").value;
    if (sort === "low") list.sort((a, b) => (priceOf(a) ?? Infinity) - (priceOf(b) ?? Infinity));
    if (sort === "high") list.sort((a, b) => (priceOf(b) ?? -Infinity) - (priceOf(a) ?? -Infinity));
    if (sort === "az") list.sort((a, b) => a.name.localeCompare(b.name));
    $("#resultCount").textContent = `${list.length} Products`;
    $("#allProducts").innerHTML = list.length ? list.map(productCard).join("") : `<p class="empty">No products found.</p>`;
}

function updateFavoritesBadge() {
    const badge = $("#favoritesBadge");
    if (!badge) return;
    const count = new Set(favorites).size;
    badge.textContent = count > 99 ? "99+" : String(count);
    badge.hidden = count === 0;
    const navBadge = $("#favoritesNavBadge");
    if (navBadge) {
        navBadge.textContent = count > 99 ? "99+" : String(count);
        navBadge.hidden = count === 0;
    }
}

function renderFavorites() {
    updateFavoritesBadge();
    const list = PRODUCTS.filter((product) => favorites.includes(product.id));
    $("#favoriteProducts").innerHTML = list.length ? list.map(productCard).join("") : `<p class="empty">Your favorites will appear here ♡</p>`;
}

// Consultant discounts: tier is based on the full cart subtotal before discounts.
const originalProducts = new Map(PRODUCTS.map(product => [product.id, { ...product }]));
let storeData;
let catalogAvailable = false;
let canEditCatalog = false;
let mountDirectProductEditor;

function productEditLink(product) {
    return canEditCatalog
        ? `<button type="button" class="admin-catalog-action bys-product-edit" data-admin-edit="${escapeHtml(product.id)}">Edit product</button>`
        : "";
}
let currentProductId;
let orderSaving = false;

function applyStoreProducts(overrides) {
    PRODUCTS.splice(0, PRODUCTS.length, ...mergeBysCatalog(originalProducts, overrides));
    catalogAvailable = true;
    renderAll();
    if (currentView === "product" && currentProductId) showProduct(currentProductId);
}

function consultantCartPricing(items) {
    const country = priceMarket;
    const lines = items.filter(product => priceOf(product) !== null)
        .map(product => ({ product:{...product,prices:{...product.prices,[country]:priceOf(product)},oldPrices:{...product.oldPrices,[country]:oldPriceOf(product)}}, quantity: cart[product.id] }));
    const profile = getCustomerProfile();
    return BYS_SALES.calculate(lines, country, country===countryCode && profile.country === countryCode ? profile : {});
}

// Reuse the same request key if a response is lost.
const orderRequestKeys = new Map();
function requestKey(signature) {
    if (orderRequestKeys.has(signature)) return orderRequestKeys.get(signature);
    let key = crypto.randomUUID();
    try {
        const lastOrder = JSON.parse(sessionStorage.getItem("bys-order-request"));
        if (lastOrder?.signature === signature) key = lastOrder.key;
        sessionStorage.setItem("bys-order-request", JSON.stringify({ signature, key }));
    } catch {
        // In-memory retries still work when session storage is unavailable.
    }
    orderRequestKeys.set(signature, key);
    return key;
}

function finishRequest(signature) {
    orderRequestKeys.delete(signature);
    try {
        const lastOrder = JSON.parse(sessionStorage.getItem("bys-order-request"));
        if (lastOrder?.signature === signature) sessionStorage.removeItem("bys-order-request");
    } catch {
        // A saved order does not depend on browser storage.
    }
}

// Whish remains local. Online choices are visible but never operational without
// a fresh admin setting AND positive authenticated server availability.
function availablePaymentMethods(country, currency) {
    return [...(country === "LB" && currency === "USD" ? ["Whish"] : []),"Card","PayPal"];
}
function paymentMethodsMarkup(country, currency) {
    return availablePaymentMethods(country,currency).map(method => {
        const labels={Whish:["W","Whish","Manual transfer"],Card:["VISA","Visa / Mastercard","Check payment availability"],PayPal:["PP","PayPal","Check payment availability"]};
        const [mark,name,detail]=labels[method];
        return `<button class="payment-method" data-payment="${method}" type="button" aria-pressed="false"><span class="payment-mark payment-mark-${method.toLowerCase()}" aria-hidden="true">${mark}</span><span class="payment-label"><span dir="auto">${name}</span><small>${detail}</small></span><span class="payment-chevron" aria-hidden="true">›</span></button>`;
    }).join("");
}
function onlinePaymentAllowed(settings,method){
    return settings?.version===1&&(method==="Card"?settings.cardEnabled===true:method==="PayPal"&&settings.paypalEnabled===true);
}
function safeOnlineCheckoutUrl(value,method){
    try{const u=new URL(value);if(u.protocol!=="https:"||u.username||u.password||u.port)return null;
        const allowed=method==="Card"?u.hostname==="checkout.revolut.com"&&u.pathname.startsWith("/payment-link/"):method==="PayPal"&&u.hostname==="www.paypal.com"&&u.pathname==="/checkoutnow";
        return allowed?u.href:null;
    }catch{return null;}
}
function validPaymentId(id){return typeof id==="string"&&/^[A-Za-z0-9_-]{16,128}$/.test(id);}
function returnedPaymentId(){
    const id=new URLSearchParams(location.search).get("bysPayment");if(validPaymentId(id))return id;
    try{const pending=JSON.parse(sessionStorage.getItem("bys-online-payment"));if(firebaseAccount?.user?.uid===pending?.uid&&validPaymentId(pending?.id))return pending.id;}catch{}
    return null;
}
let checkingReturnedPayment=false;
async function checkReturnedPayment(user){
    const id=returnedPaymentId();if(!id||checkingReturnedPayment||!user||!isVerifiedUser(user)||canEditCatalog)return;
    checkingReturnedPayment=true;showView("cart",false);
    const receipt=$("#cartOrderReceipt");receipt.hidden=false;receipt.textContent="Checking payment status…";
    const current=()=>firebaseAccount.user===user&&returnedPaymentId()===id;
    try{
        const result=await storeData.onlinePaymentStatus({paymentId:id});if(!current())return;
        if(result?.paymentId!==id)throw new Error("Invalid payment status");
        if(result.status==="paid"&&typeof result.orderId==="string"&&result.orderId&&Number.isSafeInteger(result.total)&&result.total>0&&typeof result.currency==="string"){
            let pending;try{pending=JSON.parse(sessionStorage.getItem("bys-online-payment"));}catch{}
            if(pending?.id===id&&pending.uid===user.uid&&pending.total===result.total&&pending.currency===result.currency&&pending.country===countryCode&&JSON.stringify(pending.lines)===JSON.stringify(currentInvoiceLines())){
                for(const line of pending.lines)delete cart[line.id];try{save("bys-cart",cart);}catch{}renderCart();
            }
            if(pending?.id===id&&pending.uid===user.uid){try{sessionStorage.removeItem("bys-online-payment");}catch{}}
            const url=new URL(location.href);url.searchParams.delete("bysPayment");try{history.replaceState(history.state,"",url);}catch{}
            receipt.replaceChildren();const heading=document.createElement("strong");heading.textContent="Payment confirmed by the server.";const number=document.createElement("p");number.textContent="Order number: "+result.orderId;receipt.append(heading,number);
        }else if(result.status==="failed"||result.status==="cancelled"){
            receipt.replaceChildren();const message=document.createElement("p");message.textContent="Payment was not completed. Your cart has been kept.";receipt.append(message);
            if(result.reason==="card_declined"){const advice=document.createElement("p");advice.textContent=paymentCardAdvice;receipt.append(advice);}
            if(result.reason==="paypal_declined"){const advice=document.createElement("p");advice.textContent=paymentPayPalAdvice;receipt.append(advice);}
            try{const pending=JSON.parse(sessionStorage.getItem("bys-online-payment"));if(pending?.id===id&&pending.uid===user.uid)sessionStorage.removeItem("bys-online-payment");}catch{}
            const url=new URL(location.href);url.searchParams.delete("bysPayment");try{history.replaceState(history.state,"",url);}catch{}
        }else throw new Error("Payment not confirmed");
    }catch{if(current()){receipt.textContent="Payment was not confirmed. Please contact support before paying again.";const retry=document.createElement("button");retry.type="button";retry.className="checkout";retry.textContent="Check payment status again";retry.addEventListener("click",()=>checkReturnedPayment(user));receipt.append(retry);}}
    finally{checkingReturnedPayment=false;}
}
function invoiceStillCurrent(state){
    return invoiceState===state&&firebaseAccount.user===state.user&&countryCode===state.country&&priceMarket===state.country&&state.language===(document.documentElement.lang||"en")&&JSON.stringify(currentInvoiceLines())===JSON.stringify(state.lines);
}
const paymentUnavailableText="Online payment is currently unavailable. Please try again later or contact BYS Cosmetics support. Thank you.";
const paymentCardAdvice="If your bank declines your card, please contact your bank to confirm that online and, if necessary, international payments are enabled. Thank you.";
const paymentPayPalAdvice="If PayPal declines your payment, please check your PayPal account or contact PayPal support. Thank you.";
function onlinePaymentNotice(panel,method,message=paymentUnavailableText){
    panel.replaceChildren();const p=document.createElement("p");p.textContent=message;panel.append(p);
    const advice=document.createElement("p");advice.textContent=method==="Card"?paymentCardAdvice:paymentPayPalAdvice;panel.append(advice);
    const link=document.createElement("a");link.href="mailto:cosmetic@bysgroups.com";link.textContent="Contact BYS Cosmetics support";panel.append(link);
}
async function selectOnlinePayment(state,method){
    if(orderSaving||!invoiceStillCurrent(state))return;
    const panel=$("#paymentSelection");panel.hidden=false;
    if(returnedPaymentId()){onlinePaymentNotice(panel,method,"Payment was not confirmed. Please contact support before paying again.");return;}
    panel.textContent="Checking payment availability…";
    const token={};state.paymentSelectionToken=token;
    const current=()=>invoiceStillCurrent(state)&&state.paymentSelectionToken===token&&panel.isConnected;
    try{
        const settings=await storeData.readPaymentSettings();if(!current())return;
        if(!onlinePaymentAllowed(settings,method)||state.q.total<=0){onlinePaymentNotice(panel,method);return;}
        const payload={method,country:state.country,currency:state.q.currency};
        const result=await storeData.onlinePaymentAvailability(payload);if(!current())return;
        if(result?.available!==true||result.method!==method||result.country!==payload.country||result.currency!==payload.currency){onlinePaymentNotice(panel,method);return;}
        panel.replaceChildren();const submit=document.createElement("button");submit.type="button";submit.className="checkout";submit.textContent="Continue to secure payment";panel.append(submit);
        const status=document.createElement("p");status.setAttribute("role","status");panel.append(status);
        submit.addEventListener("click",async()=>{
            if(orderSaving||!current())return;orderSaving=true;submit.disabled=true;status.textContent="Preparing secure payment…";
            try{
                // Backend must re-quote, check settings, enforce idempotency and confirm settlement itself.
                const result=await storeData.startOnlinePayment({...payload,lines:state.lines,language:state.language,expectedTotal:state.q.total,quoteHash:state.q.quoteHash,key:requestKey(JSON.stringify([state.signature,method,state.q.quoteHash]))});
                if(!current())return;
                const url=safeOnlineCheckoutUrl(result?.checkoutUrl,method);
                if(result?.method!==method||!url||!validPaymentId(result.paymentId)){onlinePaymentNotice(panel,method,"Payment was not confirmed. Please contact support before paying again.");return;}
                try{sessionStorage.setItem("bys-online-payment",JSON.stringify({id:result.paymentId,uid:state.user.uid,lines:state.lines,country:state.country,currency:state.q.currency,total:state.q.total}));}catch{}
                location.assign(url);
            }catch(error){if(current())onlinePaymentNotice(panel,method,error.status===409?"Prices changed. Review the invoice again.":"Payment was not confirmed. Please contact support before paying again.");}
            finally{orderSaving=false;}
        });
    }catch{if(current())onlinePaymentNotice(panel,method);}
    finally{if(current())panel.scrollIntoView({behavior:"smooth",block:"nearest"});}
}
function orderPaymentError(error) {
    if (error?.status === 409) return "Prices or account details have changed. Review your cart before trying again.";
    if (error?.status === 404 || error?.status === 405) return "The order service is not available. Contact support (HTTP 404/405).";
    if (error?.status === 401 || error?.status === 403) return "Order authorization failed. Sign in again and verify your email.";
    if (error?.status === 400) return "The order service rejected the account or product details. Review your account and cart.";
    if (error?.status >= 500) return "The order server encountered an error. Please contact support.";
    if (error?.name === "AbortError" || error?.name === "TimeoutError") return "The order service timed out. Try again using the same cart.";
    return "The order could not be confirmed. Check the connection and try again.";
}
let invoiceState=null;
const invoiceLabels={en:["Purchase order","Name","Address","Phone","Email","Currency","Product","Qty","Unit price","Amount","Subtotal","Discount","Offer discount","Net total","Payment pending — not a paid invoice","Send order via WhatsApp","Confirm order & show transfer details","Order number","Reviewing prices…","Order saved. Email notification could not be sent.","Transfer via Whish to"],ar:["طلب شراء","الاسم","العنوان","الهاتف","البريد الإلكتروني","العملة","المنتج","الكمية","سعر الوحدة","الإجمالي","المجموع","الحسم","حسم العروضات","صافي الفاتورة","بانتظار الدفع — ليست فاتورة مدفوعة","إرسال الطلب عبر واتساب","تأكيد الطلب وعرض تفاصيل التحويل","رقم الطلب","جارٍ مراجعة الأسعار…","تم حفظ الطلب ولكن تعذّر إرسال البريد الإلكتروني.","حوّل عبر Whish إلى"],de:["Bestellung","Name","Adresse","Telefon","E-Mail","Währung","Produkt","Menge","Stückpreis","Betrag","Zwischensumme","Rabatt","Angebotsrabatt","Nettosumme","Zahlung ausstehend — keine bezahlte Rechnung","Bestellung per WhatsApp senden","Bestellung bestätigen & Überweisung anzeigen","Bestellnummer","Preise werden geprüft…","Bestellung gespeichert. E-Mail konnte nicht gesendet werden.","Per Whish überweisen an"]};
function invoiceFormat(q,id=""){
    const lang=q.language||"en",l=invoiceLabels[lang]||invoiceLabels.en,esc=escapeHtml;
    const digits=q.currency==="SYP"?0:["KWD","JOD"].includes(q.currency)?3:2;
    const num=new Intl.NumberFormat(lang,{numberingSystem:lang==="ar"?"arab":"latn"});
    const fmt=new Intl.NumberFormat(lang,{style:"currency",currency:q.currency,minimumFractionDigits:digits,maximumFractionDigits:digits,numberingSystem:lang==="ar"?"arab":"latn"});
    const money=n=>fmt.format(Number(n||0)/10**digits);
    const meta=[[l[1],q.customerName],[l[2],q.customerAddress],[l[3],q.customerPhone],[l[4],q.customerEmail],[l[5],q.currency],...(id?[[l[17],id]]:[])];
    const totals=[[l[10],money(q.subtotal)],[l[11],"− "+money(q.discount)],[l[12],"− "+money(q.offerDiscount)],[l[13],money(q.total)]];
    const html=`<article class="bys-invoice" dir="${lang==="ar"?"rtl":"ltr"}"><header><img src="images/bys-logo.jpeg" alt="BYS Cosmetics"><h2>BYS Cosmetics</h2><strong>${l[0]}</strong><p>${l[14]}</p></header><dl>${meta.map(([k,v])=>`<dt>${esc(k)}</dt><dd>${esc(String(v||""))}</dd>`).join("")}</dl><table><thead><tr>${l.slice(6,10).map(x=>`<th>${x}</th>`).join("")}</tr></thead><tbody>${q.items.map(i=>`<tr><td>${esc(i.name)}</td><td>${num.format(i.quantity)}</td><td>${esc(money(i.unitPrice))}</td><td>${esc(money(i.lineTotal))}</td></tr>`).join("")}</tbody></table>${totals.map(([k,v],i)=>`<div class="invoice-total ${i===3?"invoice-net":""}"><span>${k}</span><strong>${esc(v)}</strong></div>`).join("")}</article>`;
    const message=["*BYS Cosmetics — "+l[0]+"*",l[14],...meta.map(([k,v])=>k+": "+v),"",l.slice(6,10).join(" | "),...q.items.map(i=>`${i.name} × ${num.format(i.quantity)} | ${money(i.unitPrice)} | ${money(i.lineTotal)}`),"",...totals.map(([k,v])=>k+": "+v)].join("\n");
    return {html,message,money,l};
}
function currentInvoiceLines(){return PRODUCTS.filter(p=>cart[p.id]>0).map(p=>({id:p.id,quantity:cart[p.id]}));}
async function openInvoicePreview(button){
    if(orderSaving||!catalogAvailable||priceMarket!==countryCode)return;
    const user=firebaseAccount.user,country=countryCode,language=document.documentElement.lang||"en",lines=currentInvoiceLines();
    const signature=JSON.stringify([user.uid,country,lines]);const panel=$("#paymentOptions"),preview=$("#invoicePreview");
    invoiceState=null;button.disabled=true;panel.hidden=false;panel.querySelector(".payment-method-list").hidden=true;$("#paymentSelection").hidden=true;
    preview.textContent=(invoiceLabels[language]||invoiceLabels.en)[18];
    try{const q=await storeData.quoteOrder({country,lines,language,expectedTotal:0,key:""});if(!q.quoteHash||!Array.isArray(q.items))throw new Error("Invalid quote");
        if(!panel.isConnected||firebaseAccount.user!==user||countryCode!==country||language!==(document.documentElement.lang||"en")||JSON.stringify(currentInvoiceLines())!==JSON.stringify(lines))return;
        if(BYS_SALES.isSelectedOffer()){
            const estimate=consultantCartPricing(PRODUCTS.filter(p=>cart[p.id]>0));
            if(q.currency!==estimate.currency||q.total!==estimate.total||q.offerDiscount!==estimate.offerDiscount){preview.textContent=localText("Black Friday offer could not be verified by the order server. Please contact support.","تعذّر تأكيد عرض Black Friday من خادم الطلبات. يرجى التواصل مع الدعم.","Black Friday-Angebot konnte nicht vom Bestellserver bestätigt werden. Bitte den Support kontaktieren.");return;}
        }
        invoiceState={user,country,language,lines,signature,q};preview.innerHTML=invoiceFormat(q).html;panel.querySelector(".payment-method-list").hidden=false;panel.scrollIntoView({behavior:"smooth",block:"nearest"});
    }catch(e){preview.textContent=localText("Could not load the confirmed order. Try again.","تعذّر تحميل الفاتورة من الخادم. أعد المحاولة.","Bestellung konnte nicht geladen werden. Erneut versuchen.");}finally{button.disabled=false;}
}
async function confirmInvoice(button){
    const state=invoiceState,method=button.dataset.payment;if(!state||orderSaving||!availablePaymentMethods(state.country,state.q.currency).includes(method))return;
    if(!invoiceStillCurrent(state)){invoiceState=null;renderCart();return;}
    if(returnedPaymentId()){checkReturnedPayment(state.user);return;}
    document.querySelectorAll("#paymentOptions [data-payment]").forEach(b=>{const selected=b===button;b.setAttribute("aria-pressed",String(selected));b.classList.toggle("is-selected",selected);});
    if(method!=="Whish")return selectOnlinePayment(state,method);
    state.paymentSelectionToken=null;
    const {user,country,language,lines,signature,q}=state;
    if(firebaseAccount.user!==user||country!==countryCode||priceMarket!==country||language!==(document.documentElement.lang||"en")||JSON.stringify(lines)!==JSON.stringify(currentInvoiceLines())){invoiceState=null;renderCart();return;}
    const panel=$("#paymentSelection"),f=invoiceFormat(q);panel.hidden=false;panel.innerHTML=`<button type="button" class="checkout" id="submitWhishOrder">${f.l[16]}</button><p role="status" id="whishOrderStatus"></p>`;
    $("#submitWhishOrder").addEventListener("click",async e=>{
        if(orderSaving||invoiceState!==state||firebaseAccount.user!==user||country!==countryCode||language!==(document.documentElement.lang||"en")||JSON.stringify(lines)!==JSON.stringify(currentInvoiceLines()))return;
        orderSaving=true;const submit=e.currentTarget,status=$("#whishOrderStatus");submit.disabled=true;status.textContent=f.l[18];
        try{const result=await storeData.saveOrder({country,lines,language,expectedTotal:q.total,quoteHash:q.quoteHash,key:requestKey(signature)});finishRequest(signature);
            if(firebaseAccount.user!==user)return;
            for(const line of lines){const remaining=(cart[line.id]||0)-line.quantity;if(remaining>0)cart[line.id]=remaining;else delete cart[line.id];}try{save("bys-cart",cart);}catch{}
            renderCart();const receipt=$("#cartOrderReceipt"),saved=result.invoice||q,final=invoiceFormat(saved,result.id);
            const whatsapp="https://wa.me/96181394916?text="+encodeURIComponent(final.message);
            receipt.innerHTML=final.html+`<p>${final.l[20]} <b dir="ltr">+961 81 394 916</b> — ${escapeHtml(final.money(saved.total))}</p><button type="button" class="whish-copy" data-copy-whish="+96181394916">${localText("Copy Whish number","نسخ رقم Whish","Whish-Nummer kopieren")}</button><a class="bys-whatsapp" href="${escapeHtml(whatsapp)}" target="_blank" rel="noopener noreferrer">${final.l[15]}</a>`;
            if(result.notificationSent===false){const warning=document.createElement("p");warning.textContent=final.l[19];receipt.append(warning);}receipt.hidden=false;receipt.scrollIntoView({behavior:"smooth",block:"start"});
        }catch(error){status.textContent=error.status===409?localText("Prices changed. Review the invoice again.","تغيّرت الأسعار أو الحسومات. أعد معاينة الفاتورة.","Preise geändert. Bestellung erneut prüfen."):orderPaymentError(error);if(error.status===409){invoiceState=null;submit.disabled=true;}}
        finally{orderSaving=false;if(invoiceState===state)submit.disabled=false;}
    });
    panel.scrollIntoView({behavior:"smooth",block:"nearest"});
}
function renderCart() {
    invoiceState=null;
    const items = PRODUCTS.filter((product) => cart[product.id] > 0);
    const count = items.reduce((sum, product) => sum + cart[product.id], 0);
    $("#cartBadge").textContent = count;
    $("#cartBadge").hidden = count === 0;
    updateCartFeedbackBar();
    $("#cartItems").innerHTML = items.length ? items.map((product) => `
        <div class="cart-row">
            <img src="${escapeHtml(imageOf(product))}" data-fallback="${sampleOf(product)}" alt="${escapeHtml(product.name)}">
            <div class="cart-info"><h3>${escapeHtml(product.name)}</h3><strong>${priceDisplay(product)}</strong>
                <div class="qty"><button data-qty="${escapeHtml(product.id)}" data-delta="-1">−</button>
                    <span>${cart[product.id]}</span><button data-qty="${escapeHtml(product.id)}" data-delta="1">+</button></div>
            </div>
        </div>`).join("") : `<p class="empty">Your shopping bag is empty.</p>`;
    const missing=items.some(p=>priceOf(p)===null);
    const preview=priceMarket!==countryCode || items.some(p=>quote(p).estimated);
    if(items.length && (missing || preview)){
        const sum=missing?"":BYS_SALES.money(consultantCartPricing(items).subtotal,currencyOf(priceMarket));
        const label=missing?localText("Some prices are unavailable","بعض الأسعار غير متاحة","Einige Preise fehlen"):localText("Display subtotal","المجموع بعملة العرض","Anzeigesumme");
        const action=localText("Review before payment in","مراجعة الطلب قبل الدفع بعملة","Bestellung prüfen in");
        $("#cartSummary").innerHTML='<div><span>'+label+'</span><strong>'+escapeHtml(sum)+'</strong></div>'+
          (!currencyOf(countryCode)?localText("Checkout unavailable for this country","الدفع غير متاح لهذا البلد","Zahlung für dieses Land nicht verfügbar"):priceMarket!==countryCode?'<button class="checkout" id="reviewMarket">'+action+' '+currencyOf(countryCode)+'</button>':'<p>'+localText("Local price required for checkout","يلزم توفر سعر البلد لإتمام الطلب","Landespreis für Zahlung erforderlich")+'</p>');
        return;
    }
    const pricing = consultantCartPricing(items);
    const money = amount => BYS_SALES.money(amount, pricing.currency);
    const discountDetails = `<div class="consultant-discount-line"><span>${localText("Discount","الحسم","Rabatt")}</span><strong>−${money(pricing.discount)}</strong></div><div class="consultant-discount-line"><span>${localText("Offer discount","حسم العروضات","Angebotsrabatt")}</span><strong>−${money(pricing.offerDiscount)}</strong></div><div class="consultant-total-line"><strong>${localText("Estimated total","الصافي التقديري","Geschätzte Summe")}</strong><strong>${money(pricing.total)}</strong></div>`;
    $("#cartSummary").innerHTML = items.length ? `<div><span>Subtotal</span><span>${money(pricing.subtotal)}</span></div>${discountDetails}
        <p class="small-note">Complete your account before checkout.</p>
        <button class="checkout" id="checkoutButton">${localText("Review purchase order","معاينة طلب الشراء","Bestellung prüfen")}</button>
        <div id="paymentOptions" class="payment-options" hidden>
          <div id="invoicePreview"></div><h3>Choose payment method</h3>
          <p class="payment-intro">Select how you would like to pay.</p>
          <div class="payment-method-list" role="group" aria-label="Payment methods">
            ${paymentMethodsMarkup(countryCode, pricing.currency)}
          </div>
          <div id="paymentSelection" class="payment-selection" role="status" aria-live="polite" hidden></div>
        </div>` : "";
}


// Registration details stay in the browser until the email code is confirmed.
function normalizeNationalPhone(value, code) {
    const raw = String(value ?? "")
        .replace(/[٠-٩۰-۹]/g, d => String(d.charCodeAt(0) - (d <= "٩" ? 0x660 : 0x6f0)))
        .replace(/[\u061c\u200e\u200f\u202a-\u202e\u2066-\u2069]/g, "")
        .trim();
    // Allow familiar separators but do not silently discard letters or a second +.
    if (!/^\+?[0-9\s().-]+$/.test(raw)) return "";
    const dial = (COUNTRIES.find(c => c.code === code)?.dial || "").replace(/\D/g, "");
    if (!dial) return "";
    const compact = raw.replace(/[\s().-]/g, "");
    if (compact.startsWith("+") || compact.startsWith("00")) {
        const prefix = compact.startsWith("+") ? "+" + dial : "00" + dial;
        if (!compact.startsWith(prefix)) return "";
        const national = compact.slice(prefix.length);
        return /^\d+$/.test(national) && !national.startsWith("00") ? national : "";
    }
    return /^\d+$/.test(compact) ? compact : "";
}
function nationalSignificantPhone(number, country) {
    // Italy and Vatican landline numbers retain the leading zero internationally.
    return ["IT", "VA"].includes(country) ? number : number.replace(/^0/, "");
}

const PHONE_HINTS = {LB:"03 123 456 or 81 123 456", SY:"9XXXXXXXX", JO:"7XXXXXXXX", KW:"5XXXXXXX", EG:"1XXXXXXXXX", DE:"15XXXXXXXXX"};
let firebaseAccount;
let accountReady = false;
let signedInProfile = {};
let pendingRegistration = null;
let verificationTimer;
let emailSignInOpen = false;
let entryStage = "menu";
let quickRole = "";
let quickSaveBusy = false;
let profileLoaded = false;
let socialIntent = null;
function readSocialIntent() {
    try { const value = JSON.parse(sessionStorage.getItem("bys-social-intent") || "null"); return value && (!value.provider || value.provider === "google") && value.expires > Date.now() ? value : null; } catch { return null; }
}
function storeSocialIntent(value) {
    socialIntent = value;
    try { if (value) sessionStorage.setItem("bys-social-intent",JSON.stringify(value)); else sessionStorage.removeItem("bys-social-intent"); } catch {}
}
socialIntent = readSocialIntent();

let socialSignInPending = false;
let addressVerificationBusy = false;
const isVerifiedUser = user => Boolean(user?.emailVerified || user?.phoneNumber);
function internationalPhone(phone, country) {
    const dial = COUNTRIES.find(c => c.code === country)?.dial || "";
    const national = normalizeNationalPhone(phone, country);
    return dial && national ? dial + nationalSignificantPhone(national, country) : "";
}
let passwordSignInPending = false;
let registrationNoticePending = false;
const VERIFICATION_WINDOW_MS = 5 * 60 * 1000;
const accountStatus = $("#accountStatus");
const profileForm = $("#customerProfileForm");

const registrationChoices = $("#registrationChoices");
const registrationRoles = { customer: "Customer", consultant: "Consultant", merchant: "Wholesale" };
const consultantNoticeRoles = new Map([
    ["executive-director", "Executive Director"],
    ["zone-manager", "Zone Manager"],
    ["sales-manager", "Sales Manager"],
    ["sales-coordinator", "Sales Coordinator"],
    ["team-leader", "Team Leader"],
    ["consultant", "Consultant"]
]);

const CONSULTANT_PREFIXES = { "consultant": "S", "team-leader": "ST", "zone-manager": "STZ", "sales-coordinator": "SC", "sales-manager": "SM", "executive-director": "ED" };
function consultantCodeFor(type, serial, country) {
    const prefix = CONSULTANT_PREFIXES[type];
    return prefix && /^[0-9]{6}$/.test(serial) && serial !== "000000" && /^[A-Z]{2}$/.test(country)
        ? prefix + serial + country : "";
}
// The next sequence is only a preview. The verified Firestore transaction
// remains the sole allocator and ignores any code supplied by the browser.
const consultantPreviewCache = new Map();
const consultantPreviewPending = new Map();
function applyConsultantCodePreview(type, numberEl, previewEl, isCurrent) {
    if (!type || !CONSULTANT_PREFIXES[type]) {
        numberEl.value = "";
        previewEl.textContent = "Select your consultant type to view the next number.";
        return;
    }
    const country = countryCode;
    const cached = consultantPreviewCache.get(type);
    if (cached && cached.until > Date.now()) {
        numberEl.value = String(cached.number);
        previewEl.textContent = "Expected code (confirmed after verification):";
        const code = document.createElement("span");
        code.dir = "ltr";
        code.textContent = " " + consultantCodeFor(type, numberEl.value, country);
        previewEl.append(code);
        return;
    }
    numberEl.value = "";
    previewEl.textContent = "Loading the next automatic number…";
    if (!consultantPreviewPending.has(type)) {
        const request = fetchConsultantNumber(type).finally(() => consultantPreviewPending.delete(type));
        consultantPreviewPending.set(type, request);
    }
    consultantPreviewPending.get(type).then(number => {
        if (!isCurrent() || countryCode !== country) return;
        if (number === null) {
            numberEl.value = "";
            previewEl.textContent = "Number will be assigned automatically after verification.";
            return;
        }
        // Reuse the cache to render the preview; no second network request.
        applyConsultantCodePreview(type, numberEl, previewEl, isCurrent);
    });
}
async function fetchConsultantNumber(type) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 10000);
    try {
        const response = await fetch("https://almstafid.com/bysauthapi/registration-code-preview", {
            method: "POST", headers: {"Content-Type":"application/json"},
            body: JSON.stringify({kind:type}), signal: controller.signal, cache:"no-store"
        });
        if (!response.ok) return null;
        const {number} = await response.json();
        if (!Number.isInteger(number) || number < 100000 || number > 999999) return null;
        consultantPreviewCache.set(type,{number,until:Date.now()+15000});
        return number;
    } catch { return null; }
    finally { clearTimeout(timer); }
}
function syncConsultantCode() {
    const type = profileForm.elements.consultantType.value;
    const number = $("#consultantNumber");
    const note = $("#consultantCodePreview");
    if (profileForm.elements.role.value !== "consultant") {
        number.value = "";
        note.textContent = "";
        profileForm.elements.consultantCode.value = "";
        return;
    }
    $("#consultantPrefix").value = CONSULTANT_PREFIXES[type] || "";
    showProfileCountry();
    const saved = signedInProfile?.role === "consultant" && signedInProfile.consultantType === type && signedInProfile.country === countryCode
        ? signedInProfile.consultantCode || "" : "";
    const match = saved.match(/^[A-Z]+([0-9]{6})[A-Z]{2}$/);
    number.readOnly = true;
    number.setCustomValidity("");
    profileForm.elements.consultantCode.value = saved;
    if (match && consultantCodeFor(type, match[1], countryCode) === saved) {
        number.value = match[1];
        note.textContent = saved;
        return;
    }
    applyConsultantCodePreview(type, number, note, () =>
        profileForm.elements.role.value === "consultant" &&
        profileForm.elements.consultantType.value === type &&
        !signedInProfile?.consultantCode);
}
profileForm.elements.consultantType.addEventListener("change", syncConsultantCode);
function restoreConsultantCode(profile) {
    syncConsultantCode();
}

function setEntryStage(stage) {
    entryStage = stage;
    emailSignInOpen = stage === "login";
    refreshAccountPresentation(firebaseAccount?.user);
}
function updateQuickCode() {
    const type = $("#quickType").value;
    const n = $("#quickNumber");
    n.readOnly = true;
    $("#quickPrefix").value = CONSULTANT_PREFIXES[type] || "";
    showProfileCountry();
    applyConsultantCodePreview(type, n, $("#quickPreview"), () => $("#quickType").value === type && entryStage === "methods");
}
$("#quickType").addEventListener("change",updateQuickCode);
function chooseQuickRole(role) {
    if (!registrationRoles[role]) return;
    quickRole = role;
    $("#quickRoleTitle").textContent = registrationRoles[role] + " registration";
    $("#quickConsultantFields").hidden = role !== "consultant";
    $("#quickType").value = "consultant";
    $("#quickNumber").value = "";
    updateQuickCode();
    setEntryStage("methods");
}
function selectRegistrationRole(role) {
    profileForm.elements.role.value = role;
    $("#registrationTitle").textContent = entryStage === "checkout" ? "Delivery details" : role ? registrationRoles[role] + " registration" : "";
    $("#registrationNameLabel").textContent = "Full Name *";
    for (const fields of profileForm.querySelectorAll("[data-profile-role]")) {
        fields.disabled = fields.hidden = fields.dataset.profileRole !== role;
    }
    const quickCheckout = false;
    for (const name of ["specialization","experienceYears","previousCompany","responsiblePersonCode","consultantType","occupation","businessName","businessType"]) {
        const field = profileForm.elements[name];
        // Fieldset handles inactive roles; only hide non-delivery fields for quick checkout.
        field.disabled = quickCheckout;
        field.closest("label").hidden = quickCheckout;
    }
    $("#consultantCodeFields").hidden = quickCheckout;
    const typeField = profileForm.elements.consultantType;
    // Every consultant type is available at registration; existing profiles keep their assigned type and code.
    const savedType = role === "consultant" && signedInProfile?.role === "consultant" ? signedInProfile.consultantType : "";
    typeField.value = consultantNoticeRoles.has(savedType) ? savedType : "consultant";
    typeField.disabled = !!savedType;
    $("#consultantNumber").disabled = false;
    profileForm.elements.consultantCode.disabled = quickCheckout;
    $("#consultantDeliveryAddress").hidden = role !== "consultant";
    profileForm.elements.shippingAddress.disabled = role !== "consultant";
    profileForm.elements.shippingAddress.required = role === "consultant";
    syncConsultantCode();
    refreshAccountPresentation(firebaseAccount?.user);
}
registrationChoices.addEventListener("click", event => {
    const role = event.target.closest("[data-register-role]")?.dataset.registerRole;
    if (role) { quickRole = role; setEntryStage("manual"); selectRegistrationRole(role); fillCustomerProfile(); updateAccountControls(firebaseAccount?.user); }
});
$("#chooseLogin").addEventListener("click",()=>setEntryStage("login"));
$("#chooseCreate").addEventListener("click",()=>setEntryStage("choose"));
$("#accountBack").addEventListener("click",()=>{
    if(pendingRegistration || socialSignInPending || quickSaveBusy || passwordSignInPending) return;
    setEntryStage(entryStage === "methods" || entryStage === "manual" ? "choose" : "menu");
});
$("#manualRegistration").addEventListener("click",()=>{
    entryStage = "manual";
    selectRegistrationRole(quickRole);
    if (quickRole === "consultant") {
        profileForm.elements.consultantType.value = $("#quickType").value;
        syncConsultantCode();
    }
    refreshAccountPresentation(firebaseAccount?.user);
});
$("#changeRegistrationRole").addEventListener("click", () => {
    if (profileForm.querySelector("button[type=submit]").disabled) return;
    if (entryStage === "checkout") { setEntryStage("menu"); return; }
    resetRegistration();
});

function updateVerificationPanel() {
    const isOpen = Boolean(pendingRegistration);
    $("#emailVerification").hidden = !isOpen;
    document.body.classList.toggle("bys-email-verification-open", isOpen);
}

function resetRegistration(expired = false, signIn = false) {
    clearInterval(verificationTimer);
    pendingRegistration = null;
    entryStage = expired ? (signIn ? "login" : "choose") : "menu";
    emailSignInOpen = entryStage === "login";
    quickRole = "";
    storeSocialIntent(null);
    profileForm.reset();
    $("#emailSignIn").reset();
    $("#verificationCode").value = "";
    $("#verificationEmail").textContent = "";
    $("#verificationStatus").textContent = "";
    $("#verificationTime").textContent = "";
    $("#locationStatus").textContent = "";
    selectRegistrationRole("");
    updateAccountControls(firebaseAccount?.user);
    fillCustomerProfile();
    accountStatus.textContent = expired
        ? (signIn ? "The code expired. Request a new sign-in code." : "The code expired. Choose an account type to start again.")
        : (signIn ? "" : "Choose an account type to register.");
    if (expired && currentView === "account") {
        if (signIn) $("#emailSignIn").elements.email.focus();
        else registrationChoices.querySelector("button").focus();
    }
}

function updateVerificationTime() {
    if (!pendingRegistration || pendingRegistration.confirmed) return;
    const seconds = Math.max(0, Math.ceil((pendingRegistration.deadline - Date.now()) / 1000));
    $("#verificationTime").textContent = Math.floor(seconds / 60) + ":" + String(seconds % 60).padStart(2, "0");
    if (!seconds) resetRegistration(true, pendingRegistration.login === true);
}
document.addEventListener("visibilitychange", updateVerificationTime);

function codeFields(visible){
    for(const el of document.querySelectorAll('#verificationCode,#checkVerification,label[for="verificationCode"]')) el.hidden=!visible;
}
async function sendVerification(attempt) {
    codeFields(true);
    setVerificationPurpose(attempt.login);
    const button = $("#resendVerification");
    button.disabled = true;
    $("#closeVerification").disabled = true;
    $("#verificationEmail").textContent = attempt.email;
    $("#verificationDiagnostic").hidden = true;
    $("#verificationStatus").textContent = "Sending verification code…";
    try {
        const result = await firebaseAccount.sendVerification(attempt.email, attempt.challengeId, attempt.login === true);
        if (pendingRegistration !== attempt) return;
        if(!result?.challengeId || !Number.isFinite(Date.parse(result.expiresAt))) throw Object.assign(new Error("Invalid API response"),{status:502});
        if (result.existingAccount === true && !attempt.login) {
            attempt.login = attempt.existingAccount = true;
            $("#useNativeEmailLink").hidden = true;
            delete attempt.password;
            delete attempt.profile;
            profileForm.reset();
            entryStage = "login";
            emailSignInOpen = true;
            $("#emailSignIn").elements.email.value = attempt.email;
            if (!signedInProfile.role) setEntryStage("choose");
            updateAccountControls(firebaseAccount.user);
            setVerificationPurpose(true);
        }
        if (typeof result.challengeId === "string") attempt.challengeId = result.challengeId;
        const serverDeadline = Date.parse(result.expiresAt);
        if (Number.isFinite(serverDeadline)) attempt.deadline = Math.min(attempt.deadline, serverDeadline);
        updateVerificationTime();
        if (pendingRegistration !== attempt) return;
        accountStatus.textContent = attempt.login ? "Check your email for a sign-in code." : "Code sent. Your profile will be saved only after the code is confirmed.";
        const status = attempt.login
            ? "If this email has an active account, a sign-in code was sent."
            : "Code sent. Check your inbox or spam folder, then enter the six digits below.";
        $("#verificationStatus").textContent = attempt.existingAccount
            ? "This email is already registered. We sent a code to sign in to your existing account."
            : status;
        attempt.sent=true;
        $("#verificationCode").focus();
    } catch (failure) {
        if (pendingRegistration === attempt) {
            if(!attempt.sent) codeFields(false);
            $("#verificationInstructions").textContent=attempt.login
              ? localText("Cancel and sign in with your password, or retry.","ألغِ العملية وسجّل الدخول بكلمة المرور أو أعد المحاولة.","Abbrechen und mit Passwort anmelden oder erneut versuchen.")
              : localText("Try the verification link below or resend the code.","اختر رابط التحقق أدناه أو أعد إرسال الرمز.","Bestätigungslink unten verwenden oder Code erneut senden.");
            $("#verificationStatus").textContent=localText("Code delivery could not be confirmed.","تعذّر تأكيد إرسال الرمز.","Codeversand nicht bestätigt.");
            if(!attempt.login && attempt.password) $("#useNativeEmailLink").focus();
            const diagnostic = $("#verificationDiagnostic");
            diagnostic.textContent = Number.isInteger(failure.status) ? "SEND " + failure.status : (/^auth\/[a-z0-9-]+$/.test(failure.code || "") ? failure.code : "SEND CONNECTION");
            diagnostic.hidden = false;
        }
    } finally {
        button.disabled = false;
        $("#closeVerification").disabled = false;
    }
}

$("#resendVerification").addEventListener("click", () => {
    updateVerificationTime();
    if (pendingRegistration && !pendingRegistration.confirmed && !$("#checkVerification").disabled) {
        sendVerification(pendingRegistration);
    }
});
$("#closeVerification").addEventListener("click", () => {
    if (!pendingRegistration?.confirmed) resetRegistration(false, pendingRegistration?.login === true);
});
$("#checkVerification").addEventListener("click", async event => {
    updateVerificationTime();
    const attempt = pendingRegistration;
    if (!attempt || $("#resendVerification").disabled) return;
    const button = event.currentTarget;
    button.disabled = true;
    const input = $("#verificationCode");
    const diagnostic = $("#verificationDiagnostic");
    diagnostic.hidden = true;
    let verifySucceeded = false;
    const code = input.value.trim().replace(/[٠-٩۰-۹]/g, digit => String(digit.charCodeAt(0) & 15));
    try {
        if (!/^\d{6}$/.test(code)) {
            $("#verificationStatus").textContent = "Enter all six digits.";
            input.focus();
            return;
        }
        const {email} = attempt;
        $("#verificationStatus").textContent = "Checking the code…";
        const result = await firebaseAccount.verifyCode(email, code, attempt.challengeId, attempt.login === true);
        verifySucceeded = true;
        updateVerificationTime();
        if (pendingRegistration !== attempt) return;
        if (attempt.login) {
            if (!result.customToken) {
                const error = new Error("Missing sign-in token");
                error.code = "missing-sign-in-token";
                throw error;
            }
            attempt.confirmed = true;
            clearInterval(verificationTimer);
            await firebaseAccount.signIn(result.customToken);
            pendingRegistration = null;
            emailSignInOpen = false;
            $("#emailSignIn").reset();
            input.value = "";
            if (!signedInProfile.role) setEntryStage("choose");
            updateAccountControls(firebaseAccount.user);
            accountStatus.textContent = "Signed in.";
            showToast("Signed in.");
            return;
        }
        const registrationToken = result.registrationToken;
        if (!registrationToken) throw new Error("Missing verification ticket");
        attempt.confirmed = true;
        clearInterval(verificationTimer);
        let user = firebaseAccount.user;
        if (!user || user.email.toLowerCase() !== email.toLowerCase()) {
            user = (await firebaseAccount.register(email, attempt.password)).user;
        }

        await firebaseAccount.activate(user, registrationToken);
        input.value = "";
        const profile = attempt.profile;
        pendingRegistration = null;
        registrationNoticePending = true;
        updateAccountControls(user);
        if (profile) {
            try {
                await saveVerifiedProfile(user, profile);
                if (entryStage !== "checkout") setEntryStage("menu");
            } catch (failure) {
                emailSignInOpen = false;
                entryStage = "manual";
                selectRegistrationRole(profile.role);
                for (const [field, value] of Object.entries(profile)) {
                    const input = profileForm.elements.namedItem(field);
                    if (input && !input.readOnly) input.value = value;
                    if (field === "address" && profile.role === "consultant") profileForm.elements.shippingAddress.value = value;
                }
                restoreConsultantCode(profile);
                accountStatus.textContent = failure.message === "Code already reserved; contact administrator."
                    ? "Code already reserved. Please contact the administrator."
                    : "Email verified. Your profile was not saved; press Save profile to try again.";
            }
        } else {
            accountStatus.textContent = "Email verified. Your profile can now be saved.";
        }
    } catch (failure) {
        if (pendingRegistration !== attempt) return;
        attempt.confirmed = false;
        clearInterval(verificationTimer);
        verificationTimer = setInterval(updateVerificationTime, 250);
        updateVerificationTime();
        if (pendingRegistration !== attempt) return;
        if (attempt.login) {
            let message = "The code could not be confirmed. Check it or request a new one.";
            if (verifySucceeded) {
                message = "The server responded, but sign-in could not be completed.";
                diagnostic.textContent = /^auth\/[a-z0-9-]+$/.test(failure.code || "")
                    ? failure.code
                    : (failure.code === "missing-sign-in-token" ? "VERIFY 200 · NO SIGN-IN TOKEN" : "FIREBASE SIGN-IN");
            } else if (Number.isInteger(failure.status)) {
                diagnostic.textContent = "VERIFY " + failure.status;
                if (failure.status >= 500) message = "The sign-in service could not complete verification.";
            } else {
                message = "Could not reach the verification service. Check your connection and try again.";
                diagnostic.textContent = "VERIFY CONNECTION";
            }
            accountStatus.textContent = message;
            $("#verificationStatus").textContent = message;
            diagnostic.hidden = false;
            return;
        }
        const message = failure.code === "auth/email-already-in-use"
            ? "This email already has an account. Sign in with email instead."
            : "The code could not be confirmed. Check it or request a new one.";
        accountStatus.textContent = message;
        $("#verificationStatus").textContent = message;
    } finally {
        button.disabled = false;
        $("#closeVerification").disabled = false;
    }
});

function refreshAccountPresentation(user) {
    showProfileCountry();
    $("#directLink").hidden=Boolean(user || pendingRegistration);
    const active = Boolean(isVerifiedUser(user) && (signedInProfile.role || canEditCatalog));
    const incomplete = isVerifiedUser(user) && active && !profileIsComplete(signedInProfile);
    const checkout = entryStage === "checkout" && !!user && !!signedInProfile.role;
    const verify = !!user && !isVerifiedUser(user);
    $("#activeProfile").hidden = !active || checkout;
    const visibleCode = signedInProfile.accountCode || signedInProfile.consultantCode || "";
    $("#accountCodeReadOnly").hidden = !visibleCode;
    $("#accountCodeReadOnlyValue").textContent = visibleCode;
    $("#activeProfileCode").textContent = [user?.email].filter(Boolean).join(" · ");
    $("#showShippingProfile").hidden = !active || canEditCatalog;
    $("#showShippingProfile").textContent = incomplete ? "Complete delivery details" : "Edit profile";
    $("#openDeleteAccount").hidden = !user || !$("#deleteAccountForm [name=confirmation]");
    $(".settings-login span").textContent = user ? "My Account" : "Create account";
    $("#accountEntry").hidden = active && !checkout;
    $("#accountModeChoices").hidden = !!user || entryStage !== "menu";
    $("#accountBack").hidden = active || verify || entryStage === "menu" || (!!user && entryStage === "choose");
    registrationChoices.hidden = active || verify || entryStage !== "choose";
    $("#emailSignIn").hidden = !!user || entryStage !== "login";
    $("#quickRolePanel").hidden = active || verify || entryStage !== "methods";
    $("#confirmQuickProfile").hidden = !user || verify;
    $("#manualRegistration").hidden = !!user || quickRole === "consultant" || quickRole === "merchant";
    $("#socialSignIn").hidden = !!user || !!pendingRegistration || !["login","methods"].includes(entryStage);
    $("#registrationGoogleOption").hidden = !!user || !!pendingRegistration || entryStage !== "manual" || active;
    for (const button of document.querySelectorAll("[data-registration-provider]")) button.disabled = socialSignInPending || quickSaveBusy;
    $("#addressVerificationPanel").hidden = !verify;
    $("#signOutIncomplete").hidden = !user || active;
    $("#toggleEmailSignIn").hidden = true;
    $("#registrationNote").hidden = true;
    $("#accountEntryTitle").textContent = verify ? "Verify your email address" : checkout ? "Delivery details" : entryStage === "choose" || entryStage === "methods" || entryStage === "manual" ? "Account registration" : entryStage === "login" ? "Sign in" : "My Account";
    profileForm.hidden = verify || !["manual","checkout"].includes(entryStage) || (active && !checkout);
    accountStatus.hidden = active && !checkout;
}
function nativeSocialAvailable() {
    return /BYSNativeAuth\/1/.test(navigator.userAgent) || typeof window.BysSocialAuth?.postMessage === "function";
}
function nativeSocialRequest(provider) {
    if (provider !== "google") return Promise.reject(new Error("Unsupported provider"));
    return new Promise((resolve, reject) => {
        const request = Array.from(crypto.getRandomValues(new Uint8Array(16)), b => b.toString(16).padStart(2,"0")).join("");
        const timer = setTimeout(() => { delete window.bysNativeAuthResult; reject(new Error("Sign-in timed out")); }, 180000);
        window.bysNativeAuthResult = payload => {
            if (payload?.request !== request || payload.provider !== provider) return;
            clearTimeout(timer);
            delete window.bysNativeAuthResult;
            if (payload.error) { const err = new Error(payload.error); err.code = payload.error; reject(err); }
            else resolve(payload);
        };
        if (typeof window.BysSocialAuth?.postMessage === "function")
            window.BysSocialAuth.postMessage(JSON.stringify({provider,request}));
        else window.location.href = "bys-native-auth://" + provider + "?request=" + request;
    });
}
function isEmbeddedAuthBrowser() {
    if (nativeSocialAvailable()) return false;
    return /; wv\)|; wv\b|FBAN|FBAV|Instagram/i.test(navigator.userAgent) ||
      (/iPhone|iPad|iPod/i.test(navigator.userAgent) && /AppleWebKit/i.test(navigator.userAgent) && !/Safari|CriOS|FxiOS/i.test(navigator.userAgent));
}
function updateAccountControls(user) {
    updateVerificationPanel();
    refreshAccountPresentation(user);
    const password = profileForm.elements.namedItem("password");
    const verified = isVerifiedUser(user);
    const registrationPending = Boolean(pendingRegistration);
    $("#registrationPassword").hidden = Boolean(user) || registrationPending;
    password.disabled = Boolean(user) || registrationPending;
    password.required = !user && !registrationPending;
    profileForm.elements.email.required = !user?.phoneNumber;
    profileForm.elements.namedItem("email").readOnly = Boolean(user) || Boolean(pendingRegistration);
    profileForm.querySelector("button[type=submit]").textContent = verified ? "Save profile" : "Send verification code";
}

function setVerificationPurpose(login) {
    $("#verificationTitle").textContent = login ? "Sign in with email" : "Confirm your email";
    $("#verificationInstructions").textContent = login
        ? "Enter the six-digit code sent to your email to sign in."
        : "Open your email, find the six-digit BYS Cosmetics code, and enter it here to save your profile.";
    $("#checkVerification").textContent = login ? "Confirm code and sign in" : "Confirm code and save profile";
}

function beginVerification(attempt,direct=false) {
    pendingRegistration = {
        ...attempt,
        deadline: Date.now() + VERIFICATION_WINDOW_MS,
        challengeId: crypto.randomUUID()
    };
    setVerificationPurpose(attempt.login);
    $("#useNativeEmailLink").hidden = !!attempt.login || !attempt.password;
    $("#verificationCode").value = "";
    updateAccountControls(firebaseAccount?.user);
    clearInterval(verificationTimer);
    verificationTimer = setInterval(updateVerificationTime, 250);
    updateVerificationTime();
    if(direct){
        codeFields(false);
        $("#verificationInstructions").textContent="";
        $("#verificationDiagnostic").hidden=true;
        $("#verificationStatus").textContent=localText("Sending link…","جارٍ إرسال الرابط…","Link wird gesendet…");
        return useAddressLink();
    }
    return sendVerification(pendingRegistration);
}

$("#toggleEmailSignIn").addEventListener("click",()=>setEntryStage("login"));

$("#emailSignIn").addEventListener("submit", async event => {
    event.preventDefault();
    if (!accountReady || firebaseAccount?.user || pendingRegistration || passwordSignInPending || socialSignInPending) return;
    const form = event.currentTarget;
    const button = form.querySelector("button[type=submit]");
    const codeButton = $("#sendSignInCode");
    passwordSignInPending = button.disabled = codeButton.disabled = true;
    accountStatus.textContent = "";
    try {
        const result = await firebaseAccount.signInWithPassword(form.elements.email.value.trim(), form.elements.password.value);
        if (result.user.emailVerified) { const profile = await firebaseAccount.read(result.user); if (!profile.role) setEntryStage("choose"); }
        form.reset();
        showToast("Signed in.");
    } catch {
        accountStatus.textContent = "Could not sign in. Check your email and password or request a code.";
    } finally {
        passwordSignInPending = button.disabled = codeButton.disabled = false;
    }
});

$("#sendSignInCode").addEventListener("click", async () => {
    if (!accountReady || firebaseAccount?.user || pendingRegistration || passwordSignInPending || socialSignInPending) return;
    const form = $("#emailSignIn");
    if (!form.elements.email.reportValidity()) return;
    form.elements.password.value = "";
    await beginVerification({ email: form.elements.email.value.trim(), login: true });
});

function socialError(error) {
    const messages = {
        "auth/operation-not-allowed": "This sign-in method is not enabled yet.",
        "auth/account-exists-with-different-credential": "This email already has an account. Sign in using your original method.",
        "auth/popup-blocked": "Allow pop-ups or open the website in your browser.",
        "auth/popup-closed-by-user": "Sign-in cancelled.",
        "auth/unauthorized-domain": "This website is not authorised for sign-in.",
        "auth/network-request-failed": "Check your internet connection and try again."
    };
    return messages[error?.code] || (nativeSocialAvailable() ? "Could not sign in. Try again or use email." : "Could not sign in. Try again in your browser.");
}
function selectedQuickDraft() {
    if (!registrationRoles[quickRole]) return null;
    const type = $("#quickType").value;
    if (quickRole === "consultant" && !consultantNoticeRoles.has(type)) { accountStatus.textContent = "Type: select your consultant type."; return null; }
    return { role: quickRole, country: countryCode, ...(quickRole === "consultant" ? { consultantType: type } : {}), expires: Date.now()+15*60*1000 };
}
function quickProfileFor(user, draft) {
    const base = {role:draft.role,registrationMode:"quick",fullName:(user.displayName || "").trim().slice(0,100),email:user.email,phone:"",country:draft.country,governorate:""};
    if (draft.role === "customer") return {...base,address:"",occupation:"",location:""};
    if (draft.role === "merchant") return {...base,businessName:"",businessAddress:"",businessType:""};
    return {...base,consultantType:draft.consultantType,consultantCode:draft.consultantCode,specialization:"",experienceYears:"",previousCompany:"",responsiblePersonCode:"",address:""};
}
async function finishQuickRegistration(user, draft) {
    if (draft?.profile) return finishSocialRegistration(user, draft);
    if (quickSaveBusy || !user?.emailVerified || !draft || !registrationRoles[draft.role]) return;
    quickRole = draft.role;
    storeSocialIntent(null);
    setEntryStage("manual");
    selectRegistrationRole(draft.role);
    fillCustomerProfile();
    if (draft.consultantType) profileForm.elements.consultantType.value = draft.consultantType;
    syncConsultantCode();
    accountStatus.textContent = "Complete your profile before registration.";

}
function restoreSocialProfile(profile) {
    if (!profile || profile.country !== countryCode) return;
    entryStage = "manual";
    quickRole = profile.role;
    selectRegistrationRole(profile.role);
    for (const [field, value] of Object.entries(profile)) {
        const input = profileForm.elements.namedItem(field);
        if (input && !input.readOnly && !input.disabled) input.value = value;
    }
    if (profile.role === "consultant") profileForm.elements.shippingAddress.value = profile.address || "";
    if (!firebaseAccount?.user || String(firebaseAccount.user.email || "").toLowerCase() === String(profile.email || "").toLowerCase())
        profileForm.elements.email.value = profile.email || "";
    restoreConsultantCode(profile);
    updateAccountControls(firebaseAccount?.user);
}
async function finishSocialRegistration(user, draft) {
    if (quickSaveBusy || !user || !draft?.profile) return;
    quickSaveBusy = true;
    const profile = draft.profile;
    const provider = draft.provider || "google";
    if (provider !== "google") { quickSaveBusy = false; storeSocialIntent(null); return; }
    const providerId = "google.com";
    try {
        if (String(user.email || "").toLowerCase() !== profile.email.toLowerCase() || !user.providerData?.some(p => p.providerId === providerId)) {
            storeSocialIntent(null);
            await firebaseAccount.signOut();
            restoreSocialProfile(profile);
            $("#profileError").textContent = "Choose the Google account matching your registration email.";
            $("#profileError").hidden = false;
            return;
        }
        if (draft.expires <= Date.now()) {
            storeSocialIntent(null);
            restoreSocialProfile(profile);
            accountStatus.textContent = "Complete your profile before registration.";
            return;
        }
        if (!user.emailVerified) {
            // A social provider does not always attest email ownership.
            // Preserve the registration draft until Firebase verifies the email.
            updateAccountControls(user);
            accountStatus.textContent = "Verify your email address before completing your profile.";
            return;
        }
        if (profile.country !== countryCode || !profileIsComplete(profile)) {
            storeSocialIntent(null);
            restoreSocialProfile(profile);
            accountStatus.textContent = "Complete your profile before registration.";
            return;
        }
        const existing = await firebaseAccount.read(user);
        if (existing.role) {
            signedInProfile = existing;
            storeSocialIntent(null);
            setEntryStage("menu");
            showToast("Signed in. Your existing account was not changed.");
            return;
        }
        registrationNoticePending = true;
        await saveVerifiedProfile(user, profile, true);
        storeSocialIntent(null);
        setEntryStage("menu");
        showToast("Google registration confirmed.");
    } catch (failure) {
        storeSocialIntent(null);
        restoreSocialProfile(profile);
        $("#profileError").textContent = failure.message === "Profile already exists" ? "This email already has an account. Sign in using your original method." : "Your profile could not be saved. Please try again.";
        $("#profileError").hidden = false;
    } finally {
        quickSaveBusy = false;
        refreshAccountPresentation(firebaseAccount?.user);
    }
}

function offerBrowser(provider){
    const providerName="Google";
    $("#browserProvider").textContent=providerName;
    $("#browserMessage").textContent=localText("Open this link in Chrome or Safari and choose "+providerName+". Re-enter your details there. You stay signed in only in the browser.","افتح الرابط في Chrome أو Safari واختر "+providerName+" ثم أدخل بياناتك هناك. تبقى جلسة الدخول في المتصفح فقط. للتسجيل داخل التطبيق استخدم رابط البريد.","Link in Chrome oder Safari öffnen und "+providerName+" wählen. Daten dort erneut eingeben. Die Anmeldung gilt nur im Browser.");
    const url=new URL(location.pathname,location.origin);
    url.searchParams.set("account","1");
    url.searchParams.set("region",countryCode);
    const open=$("#browserOpen");
    open.href=url.href;
    open.textContent=localText("Open website","فتح الموقع","Website öffnen");
    $("#browserURL").value=url.href;
    const copy=$("#browserCopy");
    copy.textContent=localText("Copy link","نسخ الرابط","Link kopieren");
    copy.onclick=async()=>{
        try{await navigator.clipboard.writeText(url.href);copy.textContent="✓"}
        catch{$("#browserURL").select();if(document.execCommand("copy")) copy.textContent="✓"}
    };
    $("#browserHelp").showModal();
}
const registrationSocialButtons = [...document.querySelectorAll("[data-registration-provider]")];
for (const registrationButton of registrationSocialButtons) registrationButton.addEventListener("click", async event => {
    if (firebaseAccount?.user || pendingRegistration || socialSignInPending || passwordSignInPending || quickSaveBusy) return;
    const button = event.currentTarget;
    const provider = button.dataset.registrationProvider;
    if (provider !== "google") return;
    if(isEmbeddedAuthBrowser()) return offerBrowser(provider);
    // A social provider authenticates the user; no registration password is needed.
    const {profile,password} = readRegistrationProfile(profileForm);
    if (!validateRegistrationForm(profileForm, profile, password, true)) return;
    if (!accountReady || !firebaseAccount) {
        $("#profileError").textContent = "Could not connect to Firebase. Check your connection and reload.";
        $("#profileError").hidden = false;
        return;
    }
    const draft = {profile, provider, role:profile.role, country:profile.country, expires:Date.now()+15*60*1000};
    storeSocialIntent(draft);
    socialSignInPending = true;
    registrationSocialButtons.forEach(btn => btn.disabled = true);
    profileForm.querySelector("button[type=submit]").disabled = true;
    $("#profileError").hidden = true;
    accountStatus.textContent = "Signing in…";
    try {
        const result = nativeSocialAvailable()
            ? await firebaseAccount.signInNative(provider, await nativeSocialRequest(provider))
            : await firebaseAccount.signInSocial(provider);
        if (result?.user) await finishSocialRegistration(result.user,draft);
    } catch (error) {
        storeSocialIntent(null);
        restoreSocialProfile(profile);
        $("#profileError").textContent = socialError(error);
        $("#profileError").hidden = false;
    } finally {
        socialSignInPending = false;
        registrationSocialButtons.forEach(btn => btn.disabled = false);
        profileForm.querySelector("button[type=submit]").disabled = false;
    }
});
$("#confirmQuickProfile").addEventListener("click",()=>{
    const draft = selectedQuickDraft();
    if(draft && firebaseAccount?.user?.emailVerified) finishQuickRegistration(firebaseAccount.user,draft);
});
const socialButtons = [...document.querySelectorAll("[data-social-provider]")];
for (const button of socialButtons) button.addEventListener("click", async () => {
    if (button.dataset.socialProvider !== "google") return;
    if (!accountReady || firebaseAccount?.user || pendingRegistration || socialSignInPending || passwordSignInPending) return;
    if (isEmbeddedAuthBrowser()) {
        offerBrowser(button.dataset.socialProvider);
        return;
    }
    const draft = entryStage === "methods" ? selectedQuickDraft() : null;
    if(entryStage === "methods" && !draft) return;
    storeSocialIntent(draft);
    socialSignInPending = true;
    socialButtons.forEach(btn => btn.disabled = true);
    accountStatus.textContent = "Signing in…";
    try {
        const provider = button.dataset.socialProvider;
        const result = nativeSocialAvailable()
            ? await firebaseAccount.signInNative(provider, await nativeSocialRequest(provider))
            : await firebaseAccount.signInSocial(provider);
        if (!result?.user) return; // redirect on the same auth domain
        const user = result.user;
        if (!user.email) {
            await firebaseAccount.signOut();
            resetRegistration(false, true);
            accountStatus.textContent = "No email address was shared. Use Google or sign in with email.";
            return;
        }
        if (!user.emailVerified) {
            updateAccountControls(user);
            accountStatus.textContent = "Verify your email address before completing your profile.";
        } else if (draft) await finishQuickRegistration(user,draft);
        else { const profile = await firebaseAccount.read(user); if (!profile.role) setEntryStage("choose"); showToast("Signed in."); }
    } catch (error) {
        storeSocialIntent(null);
        accountStatus.textContent = socialError(error) + (error?.code ? " ("+error.code+")" : "");
    } finally {
        socialSignInPending = false;
        socialButtons.forEach(btn => btn.disabled = false);
    }
});

$("#resetEmailPassword").addEventListener("click", async event => {
    const form = $("#emailSignIn");
    if (!accountReady || firebaseAccount?.user || passwordSignInPending || socialSignInPending || !form.elements.email.reportValidity()) return;
    const button = event.currentTarget;
    passwordSignInPending = button.disabled = true;
    try {
        await firebaseAccount.resetPassword(form.elements.email.value.trim());
        accountStatus.textContent = "If the account exists, a password reset link has been sent.";
    } catch (e) {
        accountStatus.textContent = e.code === "auth/user-not-found" ? "If the account exists, a password reset link has been sent." : "Could not send the reset link. Try again later.";
    } finally { passwordSignInPending = button.disabled = false; }
});

async function sendAddressLink(user) {
    await firebaseAccount.sendAddressVerification(user, document.documentElement.lang || "en");
    accountStatus.textContent = "Verification link sent. Check your inbox and spam folder.";
}
$("#sendAddressLink").addEventListener("click", async event => {
    const user = firebaseAccount?.user;
    if (!user?.email || addressVerificationBusy || user.emailVerified) return;
    addressVerificationBusy = event.currentTarget.disabled = true;
    try { await sendAddressLink(user); }
    catch { accountStatus.textContent = "Could not send the verification link. Try again later."; }
    finally { addressVerificationBusy = false; $("#sendAddressLink").disabled = false; }
});
let nativeRegistrationDraft = null;
$("#useNativeEmailLink").addEventListener("click",useAddressLink);
async function useAddressLink(){
    const attempt = pendingRegistration;
    if (!attempt || attempt.login || !attempt.password || $("#resendVerification").disabled || $("#checkVerification").disabled) return;
    const button = $("#useNativeEmailLink");
    clearInterval(verificationTimer);
    button.disabled = $("#resendVerification").disabled = $("#checkVerification").disabled = $("#closeVerification").disabled = true;
    try {
        const {user} = await firebaseAccount.register(attempt.email, attempt.password);
        nativeRegistrationDraft = attempt.profile;
        pendingRegistration = null;
        clearInterval(verificationTimer);
        emailSignInOpen = false;
        updateAccountControls(user);
        await sendAddressLink(user);
    } catch(e) {
        const message = e.code === "auth/email-already-in-use" ? "This email already has an account. Sign in using your original method." : "Could not send the verification link. Try again later.";
        if (pendingRegistration) { $("#verificationStatus").textContent = message; verificationTimer = setInterval(updateVerificationTime, 250); }
        else accountStatus.textContent = message;
    } finally {
        button.disabled = $("#resendVerification").disabled = $("#checkVerification").disabled = $("#closeVerification").disabled = false;
    }
}
$("#checkAddressLink").addEventListener("click", async event => {
    const user = firebaseAccount?.user;
    if (!user || addressVerificationBusy) return;
    addressVerificationBusy = event.currentTarget.disabled = true;
    try {
        if (!(await firebaseAccount.refreshAddressVerification(user))) {
            accountStatus.textContent = "Your email address is not verified yet.";
            return;
        }
        if (firebaseAccount.user !== user) return;
        emailSignInOpen = false;
        updateAccountControls(user);
        const draft = nativeRegistrationDraft;
        nativeRegistrationDraft = null;
        if (socialIntent && !signedInProfile.role) {
            await finishQuickRegistration(user,socialIntent);
        } else if (draft && draft.email === user.email && !signedInProfile.role) {
            entryStage = "manual";
            selectRegistrationRole(draft.role);
            for (const [field, value] of Object.entries(draft)) {
                const input = profileForm.elements.namedItem(field);
                if (input && !input.readOnly) input.value = value;
                    if (field === "address" && draft.role === "consultant") profileForm.elements.shippingAddress.value = value;
            }
            restoreConsultantCode(draft);
            registrationNoticePending = true;
            updateAccountControls(user);
        } else if (!signedInProfile.role) setEntryStage("choose");
        else setEntryStage("menu");
        accountStatus.textContent = "Email verified.";
    } catch { accountStatus.textContent = "Could not check verification. Try again."; }
    finally { addressVerificationBusy = false; $("#checkAddressLink").disabled = false; }
});

$("#signOutIncomplete").addEventListener("click", () => $("#signOutAccount").click());
$("#signOutAccount").addEventListener("click", async event => {
    const button = event.currentTarget;
    button.disabled = true;
    try {
        await firebaseAccount.signOut();
        signedInProfile = {};
        registrationNoticePending = false;
        nativeRegistrationDraft = null;
        $("#activeProfile").open = false;
        resetRegistration(false, true);
        showToast("Signed out.");
    } catch {
        showToast("Could not sign out. Please try again.");
    } finally {
        button.disabled = false;
    }
});

$("#openSupport")?.addEventListener("click", () => $("#supportDialog").showModal());

function setupAccountDeletion() {
    const deleteAccountDialog = $("#deleteAccountDialog");
    const deleteAccountForm = $("#deleteAccountForm");
    const deleteAccountStatus = $("#deleteAccountStatus");
    const deleteAccountConfirmation = deleteAccountForm?.elements.namedItem("confirmation");
    if (!deleteAccountDialog || !deleteAccountConfirmation) return;
    let deletingAccount = false;
    const deleteAccountSubmit = deleteAccountForm.querySelector("[type=submit]");
    const cancelDeleteAccount = $("#cancelDeleteAccount");

    $("#openDeleteAccount").addEventListener("click", () => {
        if (firebaseAccount?.user) deleteAccountDialog.showModal();
    });
    cancelDeleteAccount.addEventListener("click", () => deleteAccountDialog.close());
    deleteAccountDialog.addEventListener("cancel", event => {
        if (deletingAccount) event.preventDefault();
    });
    deleteAccountDialog.addEventListener("close", () => {
        deleteAccountForm.reset();
        deleteAccountSubmit.disabled = true;
        deleteAccountStatus.hidden = true;
    });
    deleteAccountConfirmation.addEventListener("input", event => {
        if (deletingAccount || event.isComposing) return;
        const confirmed = deleteAccountConfirmation.value === "BYS";
        deleteAccountSubmit.disabled = !confirmed;
        if (confirmed) deleteAccountSubmit.click();
    });
    deleteAccountForm.addEventListener("submit", async event => {
        event.preventDefault();
        const user = firebaseAccount?.user;
        const confirmation = deleteAccountConfirmation.value;
        if (!user || deletingAccount || confirmation !== "BYS") return;

        deletingAccount = true;
        deleteAccountConfirmation.readOnly = true;
        deleteAccountSubmit.disabled = cancelDeleteAccount.disabled = true;
        deleteAccountStatus.hidden = false;
        deleteAccountStatus.textContent = "Deleting your account…";
        try {
            await firebaseAccount.deleteAccount(user, confirmation);
        } catch {
            deleteAccountStatus.textContent = "Account deletion could not be completed. Please try again.";
            return;
        } finally {
            deletingAccount = false;
            deleteAccountConfirmation.readOnly = false;
            deleteAccountSubmit.disabled = cancelDeleteAccount.disabled = false;
        }
        deleteAccountDialog.close();
        signedInProfile = {};
        registrationNoticePending = false;
        nativeRegistrationDraft = null;
        $("#activeProfile").open = false;
        resetRegistration(false, true);
        cart = {};
        favorites = [];
        try {
            localStorage.removeItem("bys-cart");
            localStorage.removeItem("bys-favorites");
        } catch {
            // Account deletion succeeded even if browser storage is unavailable.
        }
        renderAll();
        showToast("Account deleted.");
    });
}

function updateAnnouncement(text) {
    const banner = $("#storeAnnouncement");
    banner.dataset.message = text;
    text = text.replace(/\s+/g, " ").trim();
    banner.querySelector(".announcement-text").textContent = text;
    const group = document.createElement("span");
    group.className = "announcement-group";
    for (let index = 0; index < 8; index++) {
        const message = document.createElement("bdi");
        const divider = document.createElement("span");
        message.textContent = text;
        divider.textContent = "•";
        group.append(message, divider);
    }
    announcementTrack.replaceChildren(group, group.cloneNode(true));
    banner.hidden = !text;
    banner.setAttribute("aria-pressed", "false");
}

const announcementBar = $("#storeAnnouncement");
const announcementTrack = announcementBar.querySelector(".announcement-track");
announcementBar.addEventListener("click", () => {
    announcementBar.setAttribute("aria-pressed", String(announcementBar.getAttribute("aria-pressed") !== "true"));
});
if (typeof ResizeObserver !== "undefined") {
    new ResizeObserver(([entry]) => {
        if (entry.contentRect.width) {
            announcementTrack.style.animationDuration = Math.max(6, entry.contentRect.width / 96) + "s";
        }
    }).observe(announcementTrack);
}
document.addEventListener("bys-language-change", () => {
    const market = COUNTRIES.find(c => c.code === countryCode);
    $("#changeCountry").textContent = countryHeader(market);
    updateWelcomeCountry($("#welcomeCountry").value || countryCode);
    showProfileCountry();
    if (countryPicker.open) renderCountryResults();
    renderAll();
    if (currentView === "product" && currentProductId) showProduct(currentProductId);
});
updateAnnouncement("تابعوا أحدث عروض ومنتجات BYS Cosmetics");
function closeDirectProductEditor() {
    const editor = $("#directProductEditor");
    editor.hidden = true;
    editor.replaceChildren();
    $("#productDetail").hidden = false;
}

function openDirectProductEditor(productId, category) {
    if (!canEditCatalog || !mountDirectProductEditor) return;
    if (productId) showProduct(productId);
    const editor = $("#directProductEditor");
    const host = productId ? $("#productView") : $("#productsView");
    if (productId) $("#productDetail").after(editor);
    else host.querySelector(".page-heading").after(editor);
    editor.hidden = false;
    $("#productDetail").hidden = Boolean(productId);
    mountDirectProductEditor({
        root: editor, productId, category, products: PRODUCTS,
        originalProducts, pricing: BYS_SALES, storeData,
        onClose(saved) {
            closeDirectProductEditor();
            if (!saved) return;
            renderAll();
            if (productId && currentView === "product") showProduct(saved.id);
            showToast("Product saved.");
        }
    });
    editor.scrollIntoView({ block: "nearest" });
}

$("#addCatalogProduct").addEventListener("click", () => openDirectProductEditor(null, activeFilter));
document.addEventListener("click", event => {
    const edit = event.target.closest("[data-admin-edit]");
    if (edit) openDirectProductEditor(edit.dataset.adminEdit);
});

let stopProfileWatch;
async function connectAccount(retryCount=0) {
    try {
        ({ account: firebaseAccount, storeData } = await import("./firebase-account.js?v=blackfriday22"+(retryCount?"&retry="+retryCount:"")));
        firebaseAccount.resumeRedirect().catch(error => { accountStatus.textContent = socialError(error); });
        storeData.watchProducts(applyStoreProducts, () => { catalogAvailable = false; });
        storeData.watchAnnouncement(updateAnnouncement, () => {});
        storeData.watchPricing((discount,offer)=>{try{BYS_SALES.setPolicies(discount,offer);lastOfferRate=BYS_SALES.activeOffer();renderHome();renderProducts();renderFavorites();if(currentView==="cart"&&!orderSaving)renderCart();}catch(e){console.warn("Invalid pricing policy",e);}},()=>{});
        if (!applicationPreview) import("./admin.js?v=blackfriday22").then(({ setupAdmin, mountDirectProductEditor: mountEditor }) => {
            mountDirectProductEditor = mountEditor;
            setupAdmin({
                account: firebaseAccount, storeData, products: PRODUCTS, originalProducts, pricing: BYS_SALES,
                onCatalogAccess(allowed) {
                    canEditCatalog = allowed;
                    document.body.classList.toggle("bys-admin-session", allowed);
                    if (allowed && currentView === "cart") showView("home", false);
                    if (!allowed) closeDirectProductEditor();
                    refreshAccountPresentation(firebaseAccount.user);
                    renderAll();
                    if (currentView === "product" && currentProductId) showProduct(currentProductId);
                },
                openProducts: adminProductLink
            });
        }).catch(error => console.error("Could not load the BYS administration module", error));
        firebaseAccount.observe(async user => {
            stopProfileWatch?.();
            const emptyProfile = {};
            signedInProfile = emptyProfile;
            profileLoaded = false;
            $("#cartOrderReceipt").hidden = true;
            $("#cartOrderReceipt").textContent = "";
            updateAccountControls(user);
            const retry = $("#retryAccountConnection");
            if (retry) retry.hidden = true;
            accountReady = true;
            document.dispatchEvent(new Event("bys-account-ready"));
            if (!user) { profileLoaded = true; refreshAccountPresentation(null); accountStatus.textContent = ""; return; }
            try {
                if (!user.email && !user.phoneNumber) { await firebaseAccount.signOut(); setEntryStage("login"); accountStatus.textContent = "No email address was shared. Use Google or sign in with email."; return; }
                const profile = await firebaseAccount.read(user);
                if (firebaseAccount.user !== user || signedInProfile !== emptyProfile) return;
                signedInProfile = profile;
                stopProfileWatch = firebaseAccount.watchProfile(user, updated => {
                    if (firebaseAccount.user !== user || !updated?.role) return;
                    signedInProfile = updated;
                    refreshAccountPresentation(user);
                    if (currentView === "cart" && !orderSaving) renderCart();
                });
                profileLoaded = true;
                if (profile.role) {
                    storeSocialIntent(null);
                    setEntryStage("menu");
                } else if (user.emailVerified && !pendingRegistration && !socialSignInPending && socialIntent) {
                    await finishQuickRegistration(user,socialIntent);
                } else if (user.emailVerified && !pendingRegistration && !socialSignInPending && !nativeRegistrationDraft) {
                    setEntryStage("choose");
                }
                refreshAccountPresentation(user);
                if (currentView === "cart") renderCart();
                if (!pendingRegistration && !socialSignInPending && !socialIntent?.profile && entryStage === "manual") fillCustomerProfile();
                if (returnToCheckoutAfterProfile && profile.role && !profileIsComplete(profile)) openShippingProfile();
                if(returnedPaymentId())checkReturnedPayment(user);
            } catch {
                if (firebaseAccount.user === user) accountStatus.textContent = "Signed in. Your profile could not be loaded.";
            }
        });
    } catch (error) {
        if(!firebaseAccount && retryCount<2){
            setTimeout(()=>connectAccount(retryCount+1),1200*(retryCount+1));
            return;
        }
        console.error("Firebase account initialization failed:", error);
        document.dispatchEvent(new Event("bys-account-ready"));
        accountStatus.textContent = "Could not connect to Firebase. Check your connection and reload.";
        const retry = $("#retryAccountConnection");
        if (retry) retry.hidden = false;
    }
}

// Remember when the account form was opened from checkout.
let returnToCheckoutAfterProfile = false;
function getCustomerProfile() { return signedInProfile; }
// Shared rules for the form, checkout and verified profile checks.
function profileIssues(profile) {
    const issues = [];
    const add = (field, message) => issues.push({field, message});
    const length = field => String(profile[field] ?? "").trim().length;
    if (!["customer","consultant","merchant"].includes(profile.role)) add("role", "Select an account type.");
    if (length("fullName") < 3) add("fullName", "Full name: enter at least 3 characters.");
    if (!isValidPhone(profile.phone, countryCode)) add("phone", "Phone number: enter a valid number for the selected country.");
    if (!length("governorate")) add("governorate", "Governorate / State: this field is required.");
    if (profile.country !== countryCode) add("profileCountryName", "Country: select the correct country.");
    if (profile.role === "customer") {
        if (length("address") < 8) add("address", "Address: enter at least 8 characters, including your area and street.");
        if (!length("occupation")) add("occupation", "Field of work: this field is required.");
    }
    if (profile.role === "consultant") {
        if (length("address") < 8) add("shippingAddress", "Address: enter at least 8 characters, including your area and street.");
        if (!length("specialization")) add("specialization", "Specialization: this field is required.");
        if (!/^(?:[0-9]{1,2}|100)$/.test(profile.experienceYears)) add("experienceYears", "Years of experience: enter a whole number from 0 to 100.");
        if (!length("previousCompany")) add("previousCompany", "Previous company: enter a name or None.");
        if (!length("responsiblePersonCode")) add("responsiblePersonCode", "Responsible person code: this field is required.");
        if (!consultantNoticeRoles.has(profile.consultantType)) add("consultantType", "Type: select your consultant type.");
        else if (profile.consultantCode && consultantCodeFor(profile.consultantType, profile.consultantCode.slice(-8,-2), profile.country) !== profile.consultantCode) add("consultantType", "Consultant code: invalid code. Select your type again.");
    }
    if (profile.role === "merchant") {
        if (!length("businessName")) add("businessName", "Business name: this field is required.");
        if (length("businessAddress") < 8) add("businessAddress", "Address: enter at least 8 characters, including your area and street.");
        if (!length("businessType")) add("businessType", "Field of work: this field is required.");
    }
    if (profile.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(profile.email).trim())) add("email", "Email: enter a valid email address.");
    return issues;
}
function profileIsComplete(profile = getCustomerProfile()) {
    return profileIssues(profile).length === 0;
}
function clearRegistrationErrors(form) {
    form.querySelectorAll(".registration-field-error").forEach(el => el.remove());
    for (const el of form.querySelectorAll("[data-registration-invalid]")) {
        el.removeAttribute("data-registration-invalid");
        el.removeAttribute("aria-invalid");
        el.removeAttribute("aria-describedby");
    }
    $("#profileError").hidden = true;
}
function validateRegistrationForm(form, profile, password, google) {
    clearRegistrationErrors(form);
    const issues = profileIssues(profile);
    const add = (field, message) => {
        if (!issues.some(issue => issue.field === field)) issues.push({field, message});
    };
    if (!profile.email && (google || !firebaseAccount?.user?.phoneNumber)) add("email", "Email: enter a valid email address.");
    if (!google && !form.elements.password.disabled && form.elements.password.required && String(password || "").length < 6) add("password", "Password: enter at least 6 characters.");
    // Preserve native constraints (including maximum lengths), even with novalidate.
    for (const el of form.elements) {
        if (!el.name || !el.willValidate || (google && el.name === "password") || el.validity.valid) continue;
        if (!issues.some(issue => issue.field === el.name)) {
            const label = el.closest("label,.phone-wrap");
            const fieldName = label?.querySelector(".field-label")?.textContent?.trim() || label?.firstChild?.textContent?.trim() || el.name;
            issues.push({field:el.name, message:fieldName, detail:"Please check this field."});
        }
    }
    if (!issues.length) return true;
    const error = $("#profileError");
    const heading = document.createElement("strong");
    heading.textContent = "Please correct the following fields:";
    const list = document.createElement("ul");
    const fields = [];
    for (const {field,message,detail} of issues) {
        const item = document.createElement("li");
        item.textContent = message;
        if (detail) {
            const hint = document.createElement("span");
            hint.textContent = " " + detail;
            item.append(hint);
        }
        list.append(item);
        const el = form.elements.namedItem(field) || document.getElementById(field);
        if (el && el.type !== "hidden" && !el.matches(":disabled")) {
            el.setAttribute("data-registration-invalid", "");
            el.setAttribute("aria-invalid", "true");
            el.setAttribute("aria-describedby", "profileError");
            fields.push(el);
            const label = el.closest("label,.phone-wrap");
            if (label) {
                const inline = document.createElement("small");
                inline.className = "registration-field-error";
                inline.textContent = detail || message;
                label.append(inline);
            }
        }
    }
    error.replaceChildren(heading,list);
    error.hidden = false;
    const first = fields.sort((a,b) => a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1)[0];
    if (first) {
        first.focus({preventScroll:true});
        first.scrollIntoView({block:"center", behavior:"auto"});
    } else error.scrollIntoView({block:"center"});
    return false;
}
function fillCustomerProfile() {
    const form = document.getElementById("customerProfileForm");
    const profile = getCustomerProfile();
    const country = COUNTRIES.find(c => c.code === countryCode);
    
    showProfileCountry();
    if (isVerifiedUser(firebaseAccount?.user) && profile.role && entryStage !== "checkout") {
        refreshAccountPresentation(firebaseAccount.user);
        return;
    }
    if (accountReady) selectRegistrationRole(profile.role || form.elements.role.value);
    for (const input of form.querySelectorAll("[name]:not([name=role]):not([name=password])")) {
        input.value = profile[input.name] ?? (input.name === "consultantType" ? "consultant" : "");
    }
    form.elements.shippingAddress.value = profile.address || "";
    restoreConsultantCode(profile);
    if (firebaseAccount?.user) {
        if (!form.elements.fullName.value) form.elements.fullName.value = firebaseAccount.user.displayName || "";
        form.elements.namedItem("email").value = firebaseAccount.user.email || "";
        if (firebaseAccount.user.phoneNumber) form.elements.phone.value = normalizeNationalPhone(firebaseAccount.user.phoneNumber, countryCode);
    }
    form.elements.namedItem("password").value = "";
    clearRegistrationErrors(form);
}

async function saveVerifiedProfile(user, profile, createOnly = false) {
    if (user.phoneNumber && !user.emailVerified && internationalPhone(profile.phone, profile.country) !== user.phoneNumber) throw new Error("Verified phone mismatch");
    const savedProfile = { ...profile, email: user.email || "", ...(user.phoneNumber && !user.emailVerified ? { phone: user.phoneNumber } : {}) };
    Object.assign(savedProfile, await firebaseAccount.write(user, savedProfile, createOnly));
    if (firebaseAccount.user !== user) return;
    signedInProfile = savedProfile;
    consultantPreviewCache.delete(savedProfile.consultantType);
    pendingRegistration = null;
    updateAccountControls(user);
    fillCustomerProfile();

    if (registrationNoticePending) try {
        await firebaseAccount.notifyRegistration(user, {
            fullName: savedProfile.fullName,
            role: savedProfile.role === "consultant"
                ? consultantNoticeRoles.get(savedProfile.consultantType)
                : registrationRoles[savedProfile.role],
            address: savedProfile.address || savedProfile.businessAddress || savedProfile.governorate,
            consultantCode: savedProfile.consultantCode || "", phone: savedProfile.phone, country: savedProfile.country
        });
        registrationNoticePending = false;
        accountStatus.textContent = "Account verified. Your profile is saved, and a registration notice was sent.";
    } catch {
        showToast("Profile saved, but the registration notice could not be sent.");
    } else {
        accountStatus.textContent = "Profile saved.";
    }
    if (!registrationNoticePending) showToast("Account verified and profile saved ✓");

    if (returnToCheckoutAfterProfile && profileIsComplete(savedProfile)) {
        returnToCheckoutAfterProfile = false;
        showView("cart");
        document.getElementById("checkoutButton")?.click();
    } else if (returnToCheckoutAfterProfile) { openShippingProfile(); } else if (currentView === "cart") {
        renderCart();
    }
}

function openShippingProfile() {
    if (!signedInProfile.role) return;
    if (signedInProfile.country !== countryCode) { showToast("Select your registered account country before checkout."); return; }
    entryStage = "checkout";
    selectRegistrationRole(signedInProfile.role);
    showView("account");
    fillCustomerProfile();
    $("#registrationTitle").scrollIntoView({block:"start"});
}
$("#showShippingProfile").addEventListener("click",openShippingProfile);

function readRegistrationProfile(form) {
    syncConsultantCode();
    let profile = Object.fromEntries(new FormData(form).entries());
    if (profile.role === "consultant") { profile.address = profile.shippingAddress || ""; if (entryStage === "checkout" && signedInProfile.consultantType) profile.consultantType = signedInProfile.consultantType; }
    if (profile.role === "merchant" && !profile.businessName?.trim()) profile.businessName = profile.fullName;
    delete profile.shippingAddress;
    if (entryStage === "checkout" && signedInProfile.registrationMode) profile.registrationMode = signedInProfile.registrationMode;
    const password = profile.password;
    delete profile.password;
    for (const field of Object.keys(profile)) if (typeof profile[field] === "string") profile[field] = profile[field].trim();
    profile.phone = normalizeNationalPhone(profile.phone, countryCode);
    profile.country = countryCode;
    return {profile,password};
}
profileForm.addEventListener("input", event => {
    const el = event.target;
    if (el.hasAttribute("data-registration-invalid")) {
        el.removeAttribute("data-registration-invalid");
        el.removeAttribute("aria-invalid");
        el.removeAttribute("aria-describedby");
        el.closest("label,.phone-wrap")?.querySelector(".registration-field-error")?.remove();
    }
});
document.getElementById("customerProfileForm").addEventListener("submit", async event => {
    event.preventDefault();
    if (pendingRegistration || socialSignInPending || quickSaveBusy) return;
    const form = event.currentTarget;
    const {profile,password} = readRegistrationProfile(form);
    const error = document.getElementById("profileError");
    if (!validateRegistrationForm(form, profile, password, false)) return;
    const button = form.querySelector("button[type=submit]");
    button.disabled = true;
    const user = firebaseAccount?.user;
    try {
        if (!firebaseAccount || !accountReady) throw new Error("Firebase is not ready");
        if (!isVerifiedUser(user)) {
            form.elements.namedItem("password").value = "";
            await beginVerification({ email: profile.email, password: user ? null : password, profile }, !user && event.submitter?.id==="directLink");
            return;
        }

        if (!signedInProfile.role) registrationNoticePending = true;
        await saveVerifiedProfile(user, profile);
        if (entryStage !== "checkout" || profileIsComplete(signedInProfile)) setEntryStage("menu");
    } catch (failure) {
        for (const [field, value] of Object.entries(profile)) {
            const input = form.elements.namedItem(field);
            if (field === "address" && profile.role === "consultant") form.elements.shippingAddress.value = value;
            if (input && !input.readOnly) {
                input.value = value;
            }
        }
        error.textContent = failure.message === "Code already reserved; contact administrator." ? "Code already reserved. Please contact the administrator." : "Your profile could not be saved. Please try again.";
        error.hidden = false;
        return;
    } finally {
        button.disabled = false;
    }
});

document.getElementById("useCurrentLocation").addEventListener("click", () => {
    const button = document.getElementById("useCurrentLocation");
    const status = document.getElementById("locationStatus");
    if (!navigator.geolocation || !window.isSecureContext) {
        status.textContent = "Location needs HTTPS (or localhost) and a supported browser.";
        return;
    }
    button.disabled = true;
    status.textContent = "Getting your location… Please allow location access.";
    navigator.geolocation.getCurrentPosition(position => {
        const {latitude, longitude} = position.coords;
        document.getElementById("profileLocation").value = `https://www.google.com/maps?q=${latitude.toFixed(6)},${longitude.toFixed(6)}`;
        status.textContent = "Location added. Save your account to keep it.";
        button.disabled = false;
    }, error => {
        status.textContent = error.code === 1 ? "Location permission was denied. You can enter it manually." : "Couldn't get your location. Try again or enter it manually.";
        button.disabled = false;
    }, {enableHighAccuracy: true, timeout: 12000, maximumAge: 60000});
});

function renderAll() {
    updateMoneyPicker();
    renderHome();
    renderProducts();
    renderFavorites();
    renderCart();
}

// Browser/Android back button follows the shop's internal pages.
// Keep the original URL unchanged (GitHub Pages compatible).
const BYS_HISTORY_KEY = "bysShopView";
const applicationPreview = new URLSearchParams(location.search).get("view") === "application";
const adminProductLink = new URLSearchParams(location.search).get("admin") === "products";
const externalAccount=new URLSearchParams(location.search).get("account")==="1";
const initialView = adminProductLink || externalAccount ? "account" : returnedPaymentId()?"cart":"home";
if(externalAccount){
    const region=new URLSearchParams(location.search).get("region");
    if(!savedCountry && COUNTRIES.some(c=>c.code===region)) countryCode=region;
    setEntryStage("login");
}
try { history.replaceState({ ...(history.state || {}), [BYS_HISTORY_KEY]: initialView }, "", location.href); } catch (_) {}
window.addEventListener("popstate", (event) => {
    const destination = event.state && event.state[BYS_HISTORY_KEY];
    showView(destination && document.getElementById(destination + "View") ? destination : "home", false);
});

function showView(name, addHistory = true) {
    if (canEditCatalog && name === "cart") return;
    if (!document.getElementById(name + "View")) return;
    if (returnToCheckoutAfterProfile && name !== "account" && name !== "cart") returnToCheckoutAfterProfile = false;
    if (addHistory && name !== currentView) {
        try { history.pushState({ [BYS_HISTORY_KEY]: name }, "", location.href); } catch (_) {}
    }
    if (name !== currentView) closeDirectProductEditor();
    currentView = name;
    document.body.classList.toggle("bys-settings-open", name === "settings");
    document.body.classList.toggle("bys-cart-open", name === "cart");
    document.body.classList.toggle("bys-account-open", name === "account");
    document.querySelectorAll(".view").forEach((view) => view.classList.add("hidden"));
    const target = $("#" + name + "View");
    if (!target) return;
    target.classList.remove("hidden");
    document.querySelectorAll(".bottom-nav button").forEach((button) => {
        button.classList.toggle("active", button.dataset.view === name);
    });
    if (name === "products") renderProducts();
    if (name === "cart") renderCart();
    if (name === "favorites") renderFavorites();
    if (name === "account") fillCustomerProfile();
    if (window.lucide) lucide.createIcons();
    window.scrollTo({ top: 0, behavior: "instant" });
}

function showProduct(id) {
    const product = PRODUCTS.find((item) => item.id === id);
    if (!product) return;
    currentProductId = id;
    $("#productDetail").innerHTML = `<div class="product-detail">
        <img src="${escapeHtml(imageOf(product))}" data-fallback="${sampleOf(product)}" alt="${escapeHtml(product.name)}" decoding="async" fetchpriority="high">
        <div><p>${escapeHtml(product.brand)}</p><h2>${escapeHtml(product.name)}</h2>
        <p class="detail-category">${escapeHtml(categoryOf(product))}</p>
        ${product.unit?.trim() ? `<p class="product-unit">${escapeHtml(product.unit.trim())}</p>` : ""}
        ${productEditLink(product)}
        <p class="price">${priceDisplay(product)}</p>
        ${BYS_SALES.offerApplies(product.id)?`<span class="black-friday-tag" dir="ltr">Black Friday · −${BYS_SALES.activeOffer()}% ${localText("extra","إضافي","extra")}</span>`:""}
        ${product.description ? `<p class="store-product-description" dir="auto">${escapeHtml(product.description)}</p>` : ""}
        ${canEditCatalog ? "" : `<button class="checkout" data-add="${escapeHtml(product.id)}" ${priceOf(product) === null ? "disabled" : ""}>Add to Bag</button>`}</div>
    </div>`;
    if (currentView !== "product") showView("product");
}

function addToCart(id) {
    if (canEditCatalog) return;
    const product = PRODUCTS.find((item) => item.id === id);
    if (!product || priceOf(product) === null) return;
    cart[id] = (cart[id] || 0) + 1;
    save("bys-cart", cart);
    renderCart();
    showCartFeedback();
}

// شريط السلة ثابت ما دامت السلة فيها منتجات؛ رسالة النجاح مؤقتة فقط.
function updateCartFeedbackBar() {
    const feedback = document.getElementById("cartFeedback");
    if (!feedback) return;
    const items = PRODUCTS.filter(product => cart[product.id] > 0);
    const count = items.reduce((total, product) => total + cart[product.id], 0);
    feedback.classList.toggle("visible", !canEditCatalog && count > 0);
    document.getElementById("cartFeedbackCount").textContent = `${count} ${count === 1 ? "item" : "items"}`;
    document.getElementById("cartFeedbackImages").innerHTML = items.slice(-2).map(product =>
        `<img src="${escapeHtml(imageOf(product))}" alt="" loading="lazy" onerror="this.onerror=null;this.src='images/products/placeholder.webp'">`
    ).join("");
    if (!count || canEditCatalog) {
        clearTimeout(cartFeedbackTimeout);
        feedback.classList.remove("show-success");
    }
}
function showCartFeedback() {
    const feedback = document.getElementById("cartFeedback");
    if (!feedback) return;
    updateCartFeedbackBar();
    feedback.classList.remove("show-success");
    void feedback.offsetWidth;
    feedback.classList.add("show-success");
    clearTimeout(cartFeedbackTimeout);
    cartFeedbackTimeout = setTimeout(() => feedback.classList.remove("show-success"), 2300);
}

const settingsContacts = {
    "Report fraud": "mailto:cosmetic@bysgroups.com?subject=BYS%20Cosmetics%20-%20Report%20fraud",
    "Feedbacks": "mailto:cosmetic@bysgroups.com?subject=BYS%20Cosmetics%20-%20Feedback",
    "Distributors": "https://wa.me/4915510695917",
    "About BYS Cosmetics": "https://wa.me/4915510695917"
};

const appStoreLinks = {
    apple: "https://apps.apple.com/lb/app/bys-cosmetic/id6844161602?action=write-review",
    android: "https://play.google.com/store/apps/details?id=com.almstafid.BYSCosmetics"
};

function openSettingsOption(option) {
    if (Object.hasOwn(settingsContacts, option)) {
        window.location.href = settingsContacts[option];
        return;
    }
    if (option === "Rate us") {
        const isAppleMobile = /iPhone|iPad|iPod/i.test(navigator.userAgent)
            || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
        const isAndroid = /Android/i.test(navigator.userAgent);
        const storeUrl = isAppleMobile ? appStoreLinks.apple : isAndroid ? appStoreLinks.android : "";
        if (storeUrl) window.location.href = storeUrl;
        else $("#rateAppDialog").showModal();
        return;
    }
    showToast(option + " page is coming soon");
}

// إدارة النقرات بمستمع واحد، حتى العناصر المضافة ديناميكياً تشتغل
 document.addEventListener("click", (event) => {
    const button = event.target.closest("button");
    if (button?.dataset.product) return showProduct(button.dataset.product);
    if (!button) return;
    if (button.dataset.country) return selectCountry(button.dataset.country);
    if (button.dataset.view) {
        return showView(button.dataset.view);
    }
    if (button.dataset.add && !orderSaving) return addToCart(button.dataset.add);
    if (button.dataset.favorite) {
        const id = button.dataset.favorite;
        favorites = favorites.includes(id) ? favorites.filter((item) => item !== id) : [...favorites, id];
        save("bys-favorites", favorites);
        renderAll();
        return;
    }
    if (button.dataset.qty && !orderSaving) {
        const id = button.dataset.qty;
        cart[id] = Math.max(0, (cart[id] || 0) + Number(button.dataset.delta));
        if (!cart[id]) delete cart[id];
        save("bys-cart", cart);
        renderCart();
        return;
    }
    if (button.dataset.category) {
        activeFilter = button.dataset.category;
        searchTerm = "";
        $("#searchInput").value = "";
        $("#productsTitle").textContent = activeFilter === "All" ? "Shop All" : activeFilter;
        return showView("products");
    }
    if (button.dataset.filter) {
        activeFilter = button.dataset.filter;
        $("#productsTitle").textContent = activeFilter === "All" ? "Shop All" : activeFilter;
        return renderProducts();
    }
    if (button.dataset.brand) {
        searchTerm = button.dataset.brand;
        $("#searchInput").value = searchTerm;
        activeFilter = "All";
        $("#productsTitle").textContent = button.dataset.brand;
        return showView("products");
    }
    if (button.dataset.need) {
        searchTerm = button.dataset.need;
        $("#searchInput").value = searchTerm;
        activeFilter = "All";
        $("#productsTitle").textContent = "Beauty Goals";
        return showView("products");
    }
    if (button.id === "changeCountry") {
        if(currentView==="account" && !profileForm.hidden && !signedInProfile?.role) return $("#profileCountryName").click();
        return showCountryScreen();
    }
    if (button.id === "clearSearch") {
        $("#searchInput").value = "";
        searchTerm = "";
        renderProducts();
        return;
    }
    if(button.id==="reviewMarket") return chooseMoney(countryCode);
    if (button.id === "checkoutButton") {
        if(returnedPaymentId()){if(firebaseAccount?.user)checkReturnedPayment(firebaseAccount.user);else showView("account");return;}
        if (canEditCatalog || orderSaving) return;
        if (!profileIsComplete()) {returnToCheckoutAfterProfile=true;showToast("Complete your account information first");if(signedInProfile.role)return openShippingProfile();return showView("account");}
        if(!isVerifiedUser(firebaseAccount?.user)){showToast("Verify your email before checkout");return showView("account");}
        openInvoicePreview(button);
        return;
    }
    if (button.dataset.copyWhish) {
        const number = button.dataset.copyWhish;
        if (navigator.clipboard && window.isSecureContext) {
            navigator.clipboard.writeText(number).then(() => showToast("Whish number copied")).catch(() => showToast("Number: " + number));
        } else {
            showToast("Whish number: " + number);
        }
        return;
    }
    if(button.dataset.payment){confirmInvoice(button);return;}
    if (button.dataset.settings) return openSettingsOption(button.dataset.settings);
    if (button.dataset.action === "menu") return showView("settings");
});

// البحث أثناء الكتابة
$("#searchInput").addEventListener("input", (event) => {
    searchTerm = event.target.value.trim();
    activeFilter = "All";
    $("#clearSearch").hidden = !searchTerm;
    if (searchTerm) {
        $("#productsTitle").textContent = "Search Results";
        showView("products");
    } else if (currentView === "products") {
        renderProducts();
    }
});
$("#sortSelect").addEventListener("change", renderProducts);

// عند غياب صورة المنتج، نعرض صورة مؤقتة من تصميم الواجهة
// عند فشل تحميل صورة، نعرض صورة بديلة إن وجدت
document.addEventListener("error", (event) => {

    const image = event.target;

    // نتأكد أن العنصر صورة
    if (image.tagName !== "IMG") {
        return;
    }

    // إذا فشل تحميل الشعار، نظهر رسالة بالكونسول
    if (image.id === "logoImage") {
        console.error("Logo image not found:", image.src);
        return;
    }

    // عرض صورة مؤقتة إذا صورة المنتج غير موجودة
    if (image.dataset.fallback && !image.dataset.failed) {
        image.dataset.failed = "true";
        image.src = image.dataset.fallback;
    }

}, true);



// بدء التطبيق
const initialCountry = COUNTRIES.find(country => country.code === countryCode);
$("#changeCountry").textContent = countryHeader(initialCountry);
$("#app").classList.remove("hidden");
renderAll();
if (adminProductLink) $("#adminProductLinkStatus").hidden = false;
showView(initialView, false);
let lastOfferRate=BYS_SALES.activeOffer();
connectAccount();
setupAccountDeletion();

// تسجيل Service Worker عند استخدام localhost أو HTTPS
if ("serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "localhost")) {
    window.addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch(() => {}));
}

// تشغيل أيقونات شريط التنقل السفلي
if (window.lucide) {
    lucide.createIcons();
}

const headerGreeting = $("#headerGreeting");
function updateHeaderGreeting() {
    headerGreeting.textContent = new Date().getHours() < 12 ? "Good Morning" : "Good Evening";
}
updateHeaderGreeting();
window.setInterval(updateHeaderGreeting, 60000);
window.setInterval(()=>{
    const rate=BYS_SALES.activeOffer();
    if(rate===lastOfferRate||orderSaving)return;
    lastOfferRate=rate;
    renderHome();renderProducts();renderFavorites();
    if(currentView==="cart")renderCart();
    if(currentView==="product"&&currentProductId)showProduct(currentProductId);
},60000);
