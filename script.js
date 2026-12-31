// بيانات الدول - كل دولة سعرها مستقل من catalog.js
const STORE_COUNTRIES = [
    { code: "LB", name: "Lebanon", flag: "🇱🇧", currency: "USD", dial: "+961" },
    { code: "SY", name: "Syria", flag: "🇸🇾", currency: "SYP", dial: "+963" },
    { code: "JO", name: "Jordan", flag: "🇯🇴", currency: "JOD", dial: "+962" },
    { code: "KW", name: "Kuwait", flag: "🇰🇼", currency: "KWD", dial: "+965" },
    { code: "EG", name: "Egypt", flag: "🇪🇬", currency: "EGP", dial: "+20" }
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

const savedCountry = BYS_WELCOME_PHONE.saved(loadSaved,COUNTRIES) || loadSaved("bys-country", null);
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

// سعر المنتج حسب الدولة المختارة، بدون أي تحويل للعملة
function priceOf(product) {
    if (!BYS_PRESENTATION.visibleProduct(product)) return null;
    const value = BYS_MARKET.value(product,"price");
    return BYS_MARKET_PRICES.purchasePrice(value,countryCode);
}

function formatPrice(product, price = priceOf(product)) {
    if (price === null) {
        if (!BYS_MARKET.zeroPlaceholder(product)) return "Price coming soon";
        price = 0;
    }
    const currency = BYS_MARKET.currency(countryCode);
    return new Intl.NumberFormat(document.documentElement.lang || "en", {
        numberingSystem: document.documentElement.lang === "ar" ? "arab" : "latn",
        style: "currency", currency: currency, maximumFractionDigits: currency === "KWD" ? 3 : 2
    }).format(price);
}

function oldPriceOf(product) {
    const old = BYS_MARKET.value(product,"oldPrice"), current = priceOf(product);
    return Number.isFinite(old) && current !== null && old > current ? old : null;
}
function priceDisplay(product) {
    if (!BYS_PRESENTATION.enabled("prices")) return "";
    const old = BYS_PRESENTATION.enabled("oldPrices") ? oldPriceOf(product) : null;
    const pending = BYS_MARKET.zeroPlaceholder(product);
    const pendingText = ({ar:"السعر قيد التحديد",en:"Price pending",de:"Preis folgt"})[document.documentElement.lang] || "Price pending";
    return (old === null ? "" : '<del class="old-price">' + escapeHtml(formatPrice(product, old)) + '</del>') +
        '<span class="current-price">' + escapeHtml(formatPrice(product)) + '</span>' + (pending ? '<small class="product-code">' + escapeHtml(pendingText) + '</small>' : '') + (BYS_PRESENTATION.enabled("points") ? BYS_MARKET.bp(product) : "");
}
function matchesCatalogCategory(product, name) {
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
    // National numbers, without the international dial prefix.
    const patterns = {
        LB: /^(?:0?[13456789]\d{6}|0?[3467]\d{7}|2[1-9]\d{6}|81\d{6})$/, // Preserve prior acceptance; include 81 and newer 2x landline ranges. Format only.
        SY: /^0?9\d{8}$/, // Syria mobile
        JO: /^0?7[789]\d{7}$/, // Jordan mobile
        KW: /^[569]\d{7}$/, // Kuwait mobile
        EG: /^0?1[0125]\d{8}$/ // Egypt mobile
    };
    const dial = COUNTRIES.find(entry => entry.code === country)?.dial;
    if (!dial || /^(\d)\1+$/.test(number)) return false;
    const pattern = patterns[country] || new RegExp(`^\\d{4,${16 - dial.length}}$`);
    return pattern.test(number);
}

function showToast(message) {
    const toast = $("#toast");
    toast.textContent = message;
    toast.classList.add("visible");
    clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => toast.classList.remove("visible"), 2300);
}

// صور المنتجات تتحرك بثلاثة صفوف بشكل مستمر بشاشة الترحيب
function renderWelcomeShowcase() {
    const source = PRODUCTS.filter((product) => product.image?.startsWith("images/products/") && product.image !== sampleOf(product));
    const chosen = source.length ? source : PRODUCTS;
    // تقسيم صور المنتجات على ثلاثة صفوف متحركة
    const tiles = chosen.slice(0, 24);
    const renderTile = (product) => `
        <div class="welcome-product-tile">
            <img src="${escapeHtml(cardImageOf(imageOf(product)))}"
                 data-fallback="${escapeHtml(imageOf(product))}"
                 alt="${escapeHtml(product.name)}" decoding="async">
        </div>`;
    const rows = [[], [], []];
    tiles.forEach((product, index) => rows[index % 3].push(product));
    ["#welcomeTrackOne", "#welcomeTrackTwo", "#welcomeTrackThree"].forEach((selector, index) => {
        const items = rows[index].map(renderTile).join("");
        // تكرار المجموعة يضمن حركة متواصلة بدون فراغات
        $(selector).innerHTML = `<div class="welcome-marquee-set">${items}</div><div class="welcome-marquee-set" aria-hidden="true">${items}</div>`;
    });
}

// تحديث علم البلد ورمز الاتصال فور تغيير القائمة
function welcomeText(en){return window.bysTranslate?.(en)||en;}
function updateWelcomeCountry(code,clearPhone=true) {
    const selected = COUNTRIES.find(country=>country.code===code);
    $("#welcomeFlag").textContent=selected?.flag||"🌐";
    $("#welcomeDial").textContent=selected?.dial||"+";
    $("#welcomeCountry").value=selected?.code||"";
    $("#welcomeCountryName").textContent=selected?new Intl.DisplayNames([document.documentElement.lang||"en"],{type:"region"}).of(selected.code):welcomeText("Search for your country");
    $("#welcomePhone").disabled=!selected;
    $("#welcomeContinue").disabled=!selected;
    if(clearPhone)$("#welcomePhone").value="";
    $("#welcomeError").hidden=true;
}
function showCountryScreen() {
    if(orderSaving)return;
    $("#app").classList.add("hidden");
    $("#countryScreen").classList.remove("hidden");
    $("#roleScreen").classList.add("hidden");
    const previouslySaved=BYS_WELCOME_PHONE.saved(loadSaved,COUNTRIES);
    $("#welcomeCancel").hidden=!previouslySaved;
    updateWelcomeCountry("");
    window.scrollTo(0,0);
}
function closeCountryScreen(){
    $("#countryScreen").classList.add("hidden");
    $("#roleScreen").classList.add("hidden");
    $("#app").classList.remove("hidden");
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
    if(!COUNTRIES.some(country=>country.code===code)||orderSaving)return false;
    if(!BYS_MARKET.selectShoppingCountry(code))return false;
    closeCountryScreen();
    renderAll();
    showView(initialView,false);
    if(!storeData&&!accountConnecting)connectAccount();
    return true;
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
    countryResults.innerHTML = matches.map(country => `
        <button type="button" data-pick-country="${country.code}">
            <span>${country.flag} ${escapeHtml(new Intl.DisplayNames([document.documentElement.lang||"en"],{type:"region"}).of(country.code))}</span><small>${country.code} · ${country.dial}</small>
        </button>`).join("") || '<p role="status">'+escapeHtml(welcomeText('No countries found.'))+'</p>';
    countryResults.scrollTop = 0;
}

$("#openCountryPicker").addEventListener("click", () => {
    countrySearch.value = "";
    renderCountryResults();
    countryPicker.showModal();
});
$("#closeCountryPicker").addEventListener("click", () => countryPicker.close());
countrySearch.addEventListener("input", renderCountryResults);
countryResults.addEventListener("click", event => {
    const option = event.target.closest("[data-pick-country]");
    if (!option) return;
    updateWelcomeCountry(option.dataset.pickCountry);
    countryPicker.close();
});

$("#welcomePhone").addEventListener("input",()=>{$("#welcomeError").hidden=true;});
$("#welcomeCancel").addEventListener("click",()=>{if(BYS_WELCOME_PHONE.saved(loadSaved,COUNTRIES))closeCountryScreen();});
$("#changeCountry").addEventListener("click",()=>{if(!orderSaving&&!$("#countryScreen").classList.contains("hidden"))return;showCountryScreen();});
$("#welcomeForm").addEventListener("submit",event=>{
    event.preventDefault();
    const code=$("#welcomeCountry").value;
    const country=COUNTRIES.find(item=>item.code===code);
    const result=BYS_WELCOME_PHONE.validate($("#welcomePhone").value,country);
    if(!result.ok){
        const error=$("#welcomeError");
        error.textContent=welcomeText(result.reason==="country"?"Select your country":result.reason==="countryMismatch"?"The phone number belongs to a different calling code.":"Enter a valid phone number for the selected country.");
        error.hidden=false;
        return;
    }
    // Only the country is persisted; never send or store the welcome phone number.
    $("#welcomeError").hidden=true;
    if(selectCountry(code))$("#welcomePhone").value="";
    else {$("#welcomeError").textContent=welcomeText("Unable to save your country. Please retry.");$("#welcomeError").hidden=false;}
});
document.addEventListener("bys-language-change",()=>{
    if(!$("#countryScreen").classList.contains("hidden")){
        const selected=$("#welcomeCountry").value;
        updateWelcomeCountry(selected,false);
        if(countryPicker.open)renderCountryResults();
    }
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
    const available = priceOf(product) !== null && BYS_PRESENTATION.canShop();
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
            <div class="product-title">${escapeHtml(product.name)}</div><small class="product-code">${escapeHtml(productCodeLabel())}: ${escapeHtml(product.code||"0")}</small>
            ${unit ? `<p class="product-unit">${escapeHtml(unit)}</p>` : ""}
            ${productEditLink(product)}
            <div class="product-bottom">
                <span class="${available ? "price" : "unavailable"}">${priceDisplay(product)}</span>
                ${canEditCatalog ? "" : `<button class="add-cart" data-add="${escapeHtml(product.id)}" aria-label="Add to cart" ${available ? "" : "disabled"}>${showcase ? '<span class="cart-mini-icon" aria-hidden="true">🛒</span><span>Add to cart</span>' : '<span class="bys-plus-symbol" aria-hidden="true">+</span>'}</button>`}
            </div>
        </div>
    </article>`;
}

function productCodeLabel(){return ({ar:"كود الصنف",en:"Product code",de:"Artikelcode"})[document.documentElement.lang]||"Product code";}
function renderHome() {
    const visible=PRODUCTS.filter(BYS_PRESENTATION.visibleProduct);
    const categories = CATEGORIES.filter(c=>!BYS_PRESENTATION.hiddenCategory(c.name)).map(categoryCard).join("");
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
    $("#bestProducts").innerHTML = visible.slice(0, 8).map((product) => productCard(product, true)).join("");
    $("#newProducts").innerHTML = visible.slice(-8).map((product) => productCard(product, true)).join("");
    $("#categoryShowcases").innerHTML = CATEGORIES.filter(c=>!BYS_PRESENTATION.hiddenCategory(c.name)).map(category => {
        const products = visible.filter(product => matchesCatalogCategory(product, category.name)).slice(0, 8);
        if (!products.length) return "";
        return `<section class="category-showcase"><div class="section-heading"><h2>${escapeHtml(category.name)}</h2><button data-category="${escapeHtml(category.name)}">View All <span>›</span></button></div><div class="product-grid home-products">${products.map(product => productCard(product, true)).join("")}</div></section>`;
    }).join("");
    const brands = [...new Set(visible.map((product) => product.brand))];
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
    const filters = ["All", ...CATEGORIES.filter(c=>!BYS_PRESENTATION.hiddenCategory(c.name)).map((category) => category.name)];
    $("#filterBar").innerHTML = filters.map((name) => `
        <button class="${activeFilter === name ? "active" : ""}" data-filter="${escapeHtml(name)}">${escapeHtml(name)}</button>
    `).join("");
    let list = PRODUCTS.filter((product) => {
        const matchesCategory = activeFilter === "All" || matchesCatalogCategory(product, activeFilter);
        const matchesSearch = `${product.name} ${product.brand} ${product.code||"0"}`.toLowerCase().includes(searchTerm.toLowerCase());
        return matchesCategory && matchesSearch && BYS_PRESENTATION.visibleProduct(product);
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
    const list = PRODUCTS.filter((product) => favorites.includes(product.id)&&BYS_PRESENTATION.visibleProduct(product));
    $("#favoriteProducts").innerHTML = list.length ? list.map(productCard).join("") : `<p class="empty">Your favorites will appear here ♡</p>`;
}

// Consultant discounts: tier is based on the full cart subtotal before discounts.
const originalProducts = new Map(PRODUCTS.map(product => [product.id, { ...product }]));
let storeData, controlData;
function watchPresentation(force=false){if(!BYS_WELCOME_PHONE.saved(loadSaved,COUNTRIES))return;BYS_MARKET.refreshRole(force);BYS_PRESENTATION.start(controlData,countryCode,()=>{BYS_MARKET.refreshStatus();renderAll();if(currentView==="product"&&currentProductId)showProduct(currentProductId)},force);}
let catalogAvailable = false, catalogError = false, catalogUnsub;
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
    catalogAvailable = true;catalogError=false;BYS_MARKET.refreshStatus();
    renderAll();
    if (currentView === "product" && currentProductId) showProduct(currentProductId);
}

function watchCatalog(){if(!storeData)return;catalogUnsub?.();catalogError=false;catalogUnsub=storeData.watchProducts(applyStoreProducts,()=>{catalogAvailable=false;catalogError=true;BYS_MARKET.refreshStatus(true);renderAll()});}

function consultantCartPricing(items) {
    const country=countryCode,currency=BYS_MARKET.currency(country);
    const lines=items.filter(p=>priceOf(p)!==null).map(product=>({product:{...product,prices:{[country]:priceOf(product)}},quantity:cart[product.id]}));
    const role=getCustomerProfile().role;
    return {...BYS_SALES.calculate(lines,country,role,currency),consultant:role==="consultant"&&country==="LB"&&currency==="USD"};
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

function renderCart() {
    const items = PRODUCTS.filter((product) => cart[product.id] > 0 && BYS_PRESENTATION.visibleProduct(product));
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
    if(items.length&&items.some(p=>priceOf(p)===null)){
        $("#cartSummary").innerHTML='<p class="small-note">'+escapeHtml(window.bysTranslate?.("Country prices unavailable")||"Country prices unavailable")+'</p><div id="paymentOptions" hidden><div id="paymentSelection" hidden></div><div id="pendingTransfers"></div></div>';
        return;
    }
    const pricing = consultantCartPricing(items);
    const money = amount => BYS_SALES.money(amount, pricing.currency);
    const discountDetails = pricing.consultant ? `
        <div class="consultant-discount-line"><span>Consultant discounts</span><strong>−${money(pricing.discount)}</strong></div>
        <div class="consultant-total-line"><span>Total</span><strong>${money(pricing.total)}</strong></div>` :
        `<div class="consultant-total-line"><strong>Total</strong><strong>${money(pricing.total)}</strong></div>`;
    const estimated=BYS_PRESENTATION.enabled("points")?items.reduce((n,p)=>n+BYS_MARKET.points(p)*cart[p.id],0):0;
    $("#cartSummary").innerHTML = (items.length ? `<div><span>Subtotal</span><span>${money(pricing.subtotal)}</span></div>${discountDetails}
        ${estimated?'<p class="reward-cart-points">'+escapeHtml(BYS_MARKET.t("estimate"))+' · '+estimated+' BP</p>':''}
        <p class="small-note">Complete your account before checkout.</p>
        <button class="checkout" id="checkoutButton">Continue to payment</button>`:"")+
        `<div id="paymentOptions" class="payment-options" ${items.length?"hidden":""}>${items.length?BYS_MARKET.methods():'<div id="paymentSelection" hidden></div><div id="pendingTransfers"></div>'}</div>`;
    if(currentView==="cart") BYS_MARKET.pending();
}


// Registration details stay in the browser until the email code is confirmed.
function normalizeNationalPhone(value, code) {
    const input = String(value || "").trim().replace(/[٠-٩۰-۹]/g, digit => String(digit.charCodeAt(0) & 15));
    let digits = input.replace(/\D/g, "");
    const dial = (COUNTRIES.find(c => c.code === code)?.dial || "").replace(/\D/g, "");
    if (dial && input.startsWith("+") && digits.startsWith(dial)) digits = digits.slice(dial.length);
    else if (dial && input.startsWith("00") && digits.startsWith("00" + dial)) digits = digits.slice(dial.length + 2);
    return digits;
}
const PHONE_HINTS = {LB:"03 123 456 / 71 123 456 / 81 123 456", SY:"9XXXXXXXX", JO:"7XXXXXXXX", KW:"5XXXXXXX", EG:"1XXXXXXXXX"};
let firebaseAccount;
let accountReady = false;
let signedInProfile = {};
let pendingRegistration = null;
let verificationTimer;
let emailSignInOpen = false;
let entryStage = "menu";
let registrationDraft = null;
let quickSaveBusy = false;
let profileLoaded = false;
let socialIntent = null;
function readSocialIntent() {
    try { const value = JSON.parse(sessionStorage.getItem("bys-social-intent") || "null"); if(value && value.expires > Date.now()) return value; sessionStorage.removeItem("bys-social-intent"); return null; } catch { return null; }
}
function storeSocialIntent(value) {
    socialIntent = value;
    try { if (value && !nativeSocialAvailable() && /\.firebaseapp\.com$/.test(location.hostname)) sessionStorage.setItem("bys-social-intent",JSON.stringify(value)); else sessionStorage.removeItem("bys-social-intent"); } catch {}
}
socialIntent = readSocialIntent();

let socialSignInPending = false;
let addressVerificationBusy = false;
const isVerifiedUser = user => Boolean(user?.emailVerified || user?.phoneNumber);
function internationalPhone(phone, country) {
    const dial = COUNTRIES.find(c => c.code === country)?.dial || "";
    return dial + normalizeNationalPhone(phone, country).replace(/^0+/, "");
}
let passwordSignInPending = false;
let registrationNoticePending = false;
const VERIFICATION_WINDOW_MS = 5 * 60 * 1000;
const accountStatus = $("#accountStatus");
const profileForm = $("#customerProfileForm");

const registrationChoices = $("#registrationChoices");
const registrationRoles = { customer: "Customer", consultant: "Consultant", merchant: "Wholesale" };
const consultantNoticeRoles = new Map([
    ["consultant", "Consultant"],
    ["team-leader", "Team Leader"],
    ["zone-manager", "Zone Manager"],
    ["sales-coordinator", "Sales Coordinator"],
    ["sales-manager", "Sales Manager"],
    ["executive-manager", "Executive Manager"]
]);

const CONSULTANT_PREFIXES = { "consultant": "S", "team-leader": "ST", "zone-manager": "STZ", "sales-coordinator": "SC", "sales-manager": "SM", "executive-manager": "SE" };
function consultantCodeFor(type, serial, country) {
    const prefix = CONSULTANT_PREFIXES[type];
    return prefix && /^[0-9]{6}$/.test(serial) && serial !== "000000" && /^[A-Z]{2}$/.test(country)
        ? prefix + serial + country : "";
}
function syncConsultantCode() {
    const type=profileForm.elements.consultantType.value;
    const role=profileForm.elements.role.value;
    const code=signedInProfile.role===role?signedInProfile.consultantCode||"":"";
    $("#consultantPrefix").value=role==="customer"?"C":role==="merchant"?"W":CONSULTANT_PREFIXES[type]||"";
    $("#consultantCountry").value=signedInProfile.country||countryCode;
    $("#consultantNumber").value=code.match(/^[A-Z]+([0-9]{6})[A-Z]{2}$/)?.[1]||"";
    profileForm.elements.consultantCode.value=code;
    $("#consultantCodePreview").textContent=code||"Code assigned automatically after verification";
}
profileForm.elements.consultantType.addEventListener("change",syncConsultantCode);
function restoreConsultantCode(profile){syncConsultantCode();}

function setEntryStage(stage) {
    entryStage = stage;
    emailSignInOpen = stage === "login";
    refreshAccountPresentation(firebaseAccount?.user);
}
// Retained as compatibility hook for the unchanged market script.
function updateQuickCode(){syncConsultantCode();}
function chooseRegistrationRole(role) {
    if (!registrationRoles[role]) return;
    if (profileForm.elements.role.value !== role) {
        profileForm.reset();
        registrationDraft = null;
        storeSocialIntent(null);
    }
    entryStage = "details";
    selectRegistrationRole(role);
    if (firebaseAccount?.user?.email) profileForm.elements.email.value=firebaseAccount.user.email;
    if (firebaseAccount?.user?.displayName && !profileForm.elements.fullName.value) profileForm.elements.fullName.value=firebaseAccount.user.displayName;
    updateAccountControls(firebaseAccount?.user);
    $("#profileError").hidden=true;
    window.scrollTo({top:0,behavior:"instant"});
}
function selectRegistrationRole(role) {
    profileForm.elements.role.value = role;
    const market=COUNTRIES.find(c=>c.code===countryCode);$("#profileDial").textContent=market?.dial||"";$("#profileCountryName").value=market?.name||countryCode;
    $("#registrationTitle").textContent = entryStage === "checkout" ? "Delivery details" : role ? registrationRoles[role] + " registration" : "";
    $("#registrationNameLabel").textContent = role === "merchant" ? "Contact Person *" : "Full Name *";
    for (const fields of profileForm.querySelectorAll("[data-profile-role]")) {
        fields.disabled = fields.hidden = fields.dataset.profileRole !== role;
    }
    const quickCheckout = entryStage === "checkout" && signedInProfile.registrationMode === "quick";
    for (const name of ["specialization","experienceYears","previousCompany","responsiblePersonCode","consultantType","occupation","businessName","businessType"]) {
        const field = profileForm.elements[name];
        // Fieldset handles inactive roles; only hide non-delivery fields for quick checkout.
        field.disabled = quickCheckout;
        field.closest("label").hidden = quickCheckout;
    }
    $("#consultantCodeFields").hidden = quickCheckout;
    $("#consultantNumber").disabled = quickCheckout;
    profileForm.elements.consultantCode.disabled = quickCheckout;
    $("#consultantDeliveryAddress").hidden = role !== "consultant";
    profileForm.elements.shippingAddress.disabled = role !== "consultant";
    profileForm.elements.shippingAddress.required = role === "consultant";
    syncConsultantCode();
    refreshAccountPresentation(firebaseAccount?.user);
}
registrationChoices.addEventListener("click", event => {
    const role = event.target.closest("[data-register-role]")?.dataset.registerRole;
    if (role) chooseRegistrationRole(role);
});
$("#chooseLogin").addEventListener("click",()=>setEntryStage("login"));
$("#chooseCreate").addEventListener("click",()=>setEntryStage("choose"));
$("#accountBack").addEventListener("click",()=>{
    if(pendingRegistration || socialSignInPending || quickSaveBusy || passwordSignInPending) return;
    if(entryStage==="methods"){
        profileForm.elements.password.value="";
        setEntryStage("details");
        $("#profileError").hidden=true;
    }else setEntryStage(["details","manual"].includes(entryStage) ? "choose" : "menu");
    window.scrollTo({top:0,behavior:"instant"});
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
    registrationDraft = null;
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

async function sendVerification(attempt) {
    if(!attempt.login && !BYS_MARKET.requireTransaction())return;
    if(!attempt.login && attempt.profile?.country!==countryCode){showToast("Country changed. Start registration again. / تغيّر البلد. أعد بدء التسجيل.");return;}
    const button = $("#resendVerification");
    button.disabled = true;
    $("#closeVerification").disabled = true;
    $("#verificationEmail").textContent = attempt.email;
    $("#verificationDiagnostic").hidden = true;
    $("#verificationStatus").textContent = "Sending verification code…";
    try {
        const result = await firebaseAccount.sendVerification(attempt.email, attempt.challengeId, attempt.login === true);
        if (pendingRegistration !== attempt) return;
        if (result.existingAccount === true && !attempt.login) {
            attempt.login = attempt.existingAccount = true;
            $("#useNativeEmailLink").hidden = true;
            delete attempt.password;
            delete attempt.profile;
            profileForm.reset();
            registrationDraft = null;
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
        $("#verificationCode").focus();
    } catch (failure) {
        if (pendingRegistration === attempt) {
            $("#verificationStatus").textContent = "Could not send the code. Check your email address or try again in one minute.";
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
    if(!attempt.login && !BYS_MARKET.requireTransaction())return;
    if(!attempt.login && attempt.profile?.country!==countryCode){showToast("Country changed. Start registration again. / تغيّر البلد. أعد بدء التسجيل.");return;}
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
                entryStage = "details";
                selectRegistrationRole(profile.role);
                for (const [field, value] of Object.entries(profile)) {
                    const input = profileForm.elements.namedItem(field);
                    if (input && !input.readOnly) input.value = value;
                }
                if(profile.role==="consultant")profileForm.elements.shippingAddress.value=profile.address||"";
                restoreConsultantCode(profile);
                accountStatus.textContent = "Email verified. Your profile was not saved; press Save profile to try again. " + (failure.message||"");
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
    const active = Boolean(isVerifiedUser(user) && (signedInProfile.role || canEditCatalog));
    const incomplete = isVerifiedUser(user) && active && !profileIsComplete(signedInProfile);
    const checkout = entryStage === "checkout" && !!user && !!signedInProfile.role;
    const verify = !!user && !isVerifiedUser(user);
    $("#activeProfile").hidden = !active || checkout;
    $("#activeProfileCode").textContent = [user?.email, signedInProfile.consultantCode].filter(Boolean).join(" · ");
    const detail=$("#activeProfileDetails");detail.replaceChildren();
    const labels=[["fullName","Full Name"],["phone","Phone number"],["country","Country"],["governorate","Governorate / State"],["address","Address"],["occupation","Field of work"],["businessName","Business Name"],["businessAddress","Business Address"],["businessType","Business Type"],["specialization","Specialization"],["experienceYears","Years of Experience"],["previousCompany","Previous Company"],["responsiblePersonCode","Responsible Person Code"]];
    const add=(label,value)=>{if(!value)return;const dt=document.createElement("dt"),dd=document.createElement("dd");dt.textContent=window.bysTranslate?.(label)||label;dd.textContent=value;detail.append(dt,dd)};
    add("Type",signedInProfile.role==="consultant"?window.bysTranslate?.(consultantNoticeRoles.get(signedInProfile.consultantType))||consultantNoticeRoles.get(signedInProfile.consultantType):window.bysTranslate?.(registrationRoles[signedInProfile.role])||registrationRoles[signedInProfile.role]);
    for(const [key,label] of labels)add(label,signedInProfile[key]);
    $("#showShippingProfile").hidden = !incomplete || canEditCatalog;
    $("#openDeleteAccount").hidden = !user || !$("#deleteAccountForm [name=confirmation]");
    $(".settings-login span").textContent = user ? "My Account" : "Create account";
    $("#accountEntry").hidden = active && !checkout;
    $("#accountModeChoices").hidden = !!user || entryStage !== "menu";
    $("#accountBack").hidden = active || verify || entryStage === "menu" || (!!user && entryStage === "choose");
    registrationChoices.hidden = active || verify || entryStage !== "choose";
    $("#emailSignIn").hidden = !!user || entryStage !== "login";
    $("#socialSignIn").hidden = !!user || !!pendingRegistration || !["login","methods"].includes(entryStage);
    $("#addressVerificationPanel").hidden = !verify;
    $("#signOutIncomplete").hidden = !user || active;
    $("#toggleEmailSignIn").hidden = true;
    $("#registrationNote").hidden = true;
    $("#externalBrowserNotice").hidden = $("#socialSignIn").hidden || !isEmbeddedAuthBrowser();
    $("#openStoreBrowser").hidden = $("#externalBrowserNotice").hidden;
    $("#openStoreBrowser").href = location.origin + location.pathname;
    $("#accountEntryTitle").textContent = verify ? "Verify your email address" : checkout ? "Delivery details" : ["choose","details","methods","manual"].includes(entryStage) ? "Account registration" : entryStage === "login" ? "Sign in" : "My Account";
    profileForm.hidden = verify || !["details","methods","manual","checkout"].includes(entryStage) || (active && !checkout);
    accountStatus.hidden = active && !checkout;
    refreshRegistrationStep(user);
}
function nativeSocialAvailable() {
    return /BYSNativeAuth\/1/.test(navigator.userAgent) || typeof window.BysSocialAuth?.postMessage === "function";
}
function nativeSocialRequest(provider) {
    return new Promise((resolve, reject) => {
        const request = Array.from(crypto.getRandomValues(new Uint8Array(16)), b => b.toString(16).padStart(2,"0")).join("");
        let timer;
        const finish=(code,payload)=>{
            clearTimeout(timer);
            if(window.bysNativeAuthResult===reply)delete window.bysNativeAuthResult;
            if(code){const err=new Error(code);err.code=code;reject(err);}
            else resolve(payload);
        };
        const reply=payload=>{
            if(payload?.request!==request || payload.provider!==provider)return;
            finish(payload.error || (!payload.idToken && !payload.accessToken ? "auth/native-missing-credential":null),payload);
        };
        timer=setTimeout(()=>finish("auth/native-login-timeout"),135000);
        window.bysNativeAuthResult=reply;
        try {
            if(typeof window.BysSocialAuth?.postMessage==="function")
                window.BysSocialAuth.postMessage(JSON.stringify({provider,request}));
            else if(/BYSNativeAuthPrompt\/1/.test(navigator.userAgent)){
                const ack=window.prompt("bysauth:google",JSON.stringify({provider,request}));
                if(ack!=="OK")finish(ack==="BUSY"?"auth/native-login-busy":"auth/native-bridge-unavailable");
            }else window.location.href="bys-native-auth://"+provider+"?request="+request;
        }catch(_){finish("auth/native-bridge-unavailable");}
    });
}
function isEmbeddedAuthBrowser() {
    if (nativeSocialAvailable()) return false;
    return /; wv\)|; wv\b|FBAN|FBAV|Instagram/i.test(navigator.userAgent) ||
      (/iPhone|iPad|iPod/i.test(navigator.userAgent) && /AppleWebKit/i.test(navigator.userAgent) && !/Safari|CriOS|FxiOS/i.test(navigator.userAgent));
}
function refreshRegistrationStep(user) {
    document.body.classList.toggle("bys-ios-registration", !$("#accountEntry").hidden && entryStage !== "menu" || !$("#emailVerification").hidden);
    const details=entryStage==="details", methods=entryStage==="methods";
    $("#registrationSteps").hidden=!(details||methods);
    $("#registrationStepOne").classList.toggle("current",details);
    $("#registrationStepTwo").classList.toggle("current",methods);
    $("#registrationSummary").hidden=!methods;
    const detailFields=$("#registrationDetails"), credentials=$("#registrationCredentials");
    detailFields.hidden=detailFields.disabled=methods;
    credentials.hidden=credentials.disabled=details;
    $("#changeRegistrationRole").hidden=methods;
    const verified=isVerifiedUser(user), registrationPending=Boolean(pendingRegistration);
    const password=profileForm.elements.password;
    $("#registrationPassword").hidden=Boolean(user)||registrationPending;
    password.disabled=Boolean(user)||registrationPending;
    password.required=!user&&!registrationPending;
    profileForm.elements.email.required=!user?.phoneNumber;
    profileForm.elements.email.readOnly=Boolean(user)||registrationPending;
    profileForm.querySelector("button[type=submit]").textContent=details&&!verified?"Continue to registration":verified?"Save profile":"Send verification code";
}
function updateAccountControls(user) {
    updateVerificationPanel();
    refreshAccountPresentation(user);
}

function setVerificationPurpose(login) {
    $("#verificationTitle").textContent = login ? "Sign in with email" : "Confirm your email";
    $("#verificationInstructions").textContent = login
        ? "Enter the six-digit code sent to your email to sign in."
        : "Open your email, find the six-digit BYS Cosmetics code, and enter it here to save your profile.";
    $("#checkVerification").textContent = login ? "Confirm code and sign in" : "Confirm code and save profile";
}

function beginVerification(attempt) {
    if(!attempt.login && !BYS_MARKET.requireTransaction())return;
    if(!attempt.login && attempt.profile?.country!==countryCode){showToast("Country changed. Start registration again. / تغيّر البلد. أعد بدء التسجيل.");return;}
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
        "auth/native-login-timeout": "Google sign-in did not respond. Try again or use email.",
        "auth/native-login-busy": "Google sign-in is already open. Close it and try again.",
        "auth/native-bridge-unavailable": "Could not connect to Google sign-in in this app. Update the app and try again.",
        "auth/native-missing-credential": "Google did not return a sign-in credential.",
        "auth/no-google-account": "No Google account is available. Add an account or use email.",
        "auth/native-provider-configuration": "Google sign-in configuration could not be verified.",
        "auth/invalid-credential": "Google sign-in could not be verified by Firebase.",
        "auth/operation-not-allowed": "This sign-in method is not enabled yet.",
        "auth/account-exists-with-different-credential": "This email already has an account. Sign in using your original method.",
        "auth/popup-blocked": "Allow pop-ups or open the website in your browser.",
        "auth/popup-closed-by-user": "Sign-in cancelled.",
        "auth/unauthorized-domain": "This website is not authorised for sign-in.",
        "auth/network-request-failed": "Check your internet connection and try again."
    };
    const ar={
        "auth/native-login-timeout":"لم يستجب تسجيل Google. حاول مرة أخرى أو استخدم البريد الإلكتروني.",
        "auth/native-login-busy":"نافذة Google مفتوحة بالفعل. أغلقها ثم أعد المحاولة.",
        "auth/native-bridge-unavailable":"تعذّر الاتصال بتسجيل Google داخل التطبيق. حدّث التطبيق وأعد المحاولة.",
        "auth/native-missing-credential":"لم يرسل Google بيانات تسجيل الدخول المطلوبة.",
        "auth/native-login-failed":"تعذّر تسجيل الدخول عبر Google. حاول مرة أخرى أو استخدم البريد.",
        "auth/no-google-account":"لا يوجد حساب Google متاح. أضف حسابًا أو استخدم البريد.",
        "auth/native-provider-configuration":"تعذّر التحقق من إعدادات تسجيل Google.",
        "auth/invalid-credential":"تعذّر التحقق من بيانات Google في Firebase.",
        "auth/operation-not-allowed":"طريقة تسجيل الدخول غير مفعّلة.",
        "auth/account-exists-with-different-credential":"هذا البريد مرتبط بحساب آخر. استخدم طريقة الدخول الأصلية.",
        "auth/popup-blocked":"اسمح بالنوافذ المنبثقة أو افتح المتجر في المتصفح.",
        "auth/popup-closed-by-user":"تم إلغاء تسجيل الدخول.",
        "auth/unauthorized-domain":"نطاق الموقع غير مصرح له بتسجيل الدخول.",
        "auth/network-request-failed":"تحقق من اتصال الإنترنت وأعد المحاولة."
    };
    const de={
        "auth/native-login-timeout":"Google antwortet nicht. Erneut versuchen oder E-Mail verwenden.",
        "auth/native-login-busy":"Google-Anmeldung ist bereits geöffnet.",
        "auth/native-bridge-unavailable":"Google-Anmeldung nicht erreichbar. App aktualisieren.",
        "auth/native-missing-credential":"Google hat keine Anmeldedaten zurückgegeben.",
        "auth/no-google-account":"Kein Google-Konto verfügbar.",
        "auth/native-provider-configuration":"Google-Anmeldekonfiguration konnte nicht bestätigt werden.",
        "auth/native-login-failed":"Google-Anmeldung fehlgeschlagen. Erneut versuchen.",
        "auth/invalid-credential":"Firebase konnte die Google-Anmeldedaten nicht bestätigen.",
        "auth/popup-closed-by-user":"Anmeldung abgebrochen.",
        "auth/operation-not-allowed":"Diese Anmeldemethode ist nicht aktiviert.",
        "auth/network-request-failed":"Internetverbindung prüfen und erneut versuchen."
    };
    const lang=document.documentElement.lang;
    return (lang==="ar"?ar[error?.code]:lang==="de"?de[error?.code]:null) || messages[error?.code] || (lang==="ar"?"تعذّر تسجيل الدخول. حاول مجددًا.":lang==="de"?"Anmeldung fehlgeschlagen. Erneut versuchen.":nativeSocialAvailable() ? "Could not sign in. Try again or use email." : "Could not sign in. Try again in your browser.");
}
function selectedRegistrationDraft(){
    if(!BYS_MARKET.requireTransaction()){
        accountStatus.textContent="Confirm your country and wait for the market to load before continuing.";
        return null;
    }
    if(!registrationDraft || registrationDraft.country!==countryCode || !BYS_MARKET.locationVerified() || !profileIsComplete(registrationDraft)){
        setEntryStage("details");
        $("#profileError").textContent="Check your account details and country before continuing.";
        $("#profileError").hidden=false;
        return null;
    }
    return registrationDraft;
}
function restoreRegistrationDetails(profile,user){
    entryStage="details";
    selectRegistrationRole(profile.role);
    for(const [field,value] of Object.entries(profile)){
        const input=profileForm.elements.namedItem(field);
        if(input && !input.readOnly && field!=="password")input.value=value;
    }
    if(profile.role==="consultant")profileForm.elements.shippingAddress.value=profile.address||"";
    profileForm.elements.email.value=user?.email||profile.email||"";
    profileForm.elements.password.value="";
    syncConsultantCode();
    updateAccountControls(user);
}
async function finishQuickRegistration(user,draft){
    if(quickSaveBusy||!user?.emailVerified||!draft||!registrationRoles[draft.role])return;
    quickSaveBusy=true;
    try{
        const existing=await firebaseAccount.read(user);
        if(firebaseAccount.user!==user)return;
        if(existing.role){signedInProfile=existing;registrationDraft=null;storeSocialIntent(null);setEntryStage("menu");return}
        const details=draft.profile;
        registrationDraft=details||null;
        storeSocialIntent(null);
        restoreRegistrationDetails(details||draft,user);
        if(!details || details.country!==countryCode || !BYS_MARKET.locationVerified() || !profileIsComplete(details)){
            accountStatus.textContent="Complete all required fields to create your account";
            return;
        }
        if(!BYS_MARKET.requireTransaction())return;
        registrationNoticePending=true;
        await saveVerifiedProfile(user,{...details,email:user.email});
        if(firebaseAccount.user===user){registrationDraft=null;setEntryStage("menu");showView("account",false);}
    }catch(error){
        if(firebaseAccount.user===user){
            if(draft.profile)restoreRegistrationDetails(draft.profile,user);
            accountStatus.textContent="Your profile could not be saved. Please try again. "+(error.message||"");
        }
    }finally{quickSaveBusy=false}
}
const socialButtons = [...document.querySelectorAll("[data-social-provider]")];
function socialStatus(message){
    accountStatus.textContent=message;
    const live=$("#socialAuthStatus");
    if(live){live.textContent=message;live.hidden=!message;}
}
for (const button of socialButtons) button.addEventListener("click", async () => {
    if (!accountReady) { socialStatus("Connecting to Firebase… Please try again."); return; }
    if (firebaseAccount?.user || pendingRegistration || socialSignInPending || passwordSignInPending) {
        socialStatus("Finish the current sign-in before trying Google again."); return;
    }
    if (isEmbeddedAuthBrowser()) {
        accountStatus.textContent = "For Google, open this store in Chrome or Safari. Sign in there or use email in this app.";
        $("#externalBrowserNotice").hidden = $("#openStoreBrowser").hidden = false;
        return;
    }
    const details = entryStage === "methods" ? selectedRegistrationDraft() : null;
    if(entryStage === "methods" && !details) {socialStatus(accountStatus.textContent || "Check your account details and country before continuing.");return;}
    const draft=details?{role:details.role,country:details.country,consultantType:details.consultantType,profile:{...details},expires:Date.now()+15*60*1000}:null;
    storeSocialIntent(draft);
    socialSignInPending = true;
    socialButtons.forEach(btn => btn.disabled = true);
    socialStatus(({ar:"جارٍ تسجيل الدخول عبر Google…",de:"Google-Anmeldung läuft…"})[document.documentElement.lang]||"Signing in…");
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
        if($("#socialAuthStatus"))$("#socialAuthStatus").hidden=true;
    } catch (error) {
        storeSocialIntent(null);
        socialStatus(socialError(error) + (error?.code ? " ("+error.code+")" : ""));
        $("#openStoreBrowser").hidden = nativeSocialAvailable();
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
$("#useNativeEmailLink").addEventListener("click", async event => {
    const attempt = pendingRegistration;
    if (!attempt || attempt.login || !attempt.password || $("#resendVerification").disabled || $("#checkVerification").disabled) return;
    if(!BYS_MARKET.requireTransaction() || attempt.profile?.country!==countryCode)return;
    const button = event.currentTarget;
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
});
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
            entryStage = "details";
            selectRegistrationRole(draft.role);
            for (const [field, value] of Object.entries(draft)) {
                const input = profileForm.elements.namedItem(field);
                if (input && !input.readOnly) input.value = value;
            }
            if(draft.role==="consultant")profileForm.elements.shippingAddress.value=draft.address||"";
            restoreConsultantCode(draft);
            registrationNoticePending = true;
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

let accountConnecting=false;
async function connectAccount() {
    if(accountConnecting)return;
    accountConnecting=true;
    try {
        ({ account: firebaseAccount, storeData, controlData } = await import("./firebase-account.js?v=stability-SE1"));
        watchPresentation();
        firebaseAccount.resumeRedirect().catch(error => { accountStatus.textContent = socialError(error); });
        BYS_MARKET.detect(true);
        watchCatalog();
        storeData.watchAnnouncement(updateAnnouncement, () => {});
        if (!applicationPreview) import("./admin.js?v=stability-SE1").then(({ setupAdmin, mountDirectProductEditor: mountEditor }) => {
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
                openProducts: adminProductLink, initialTab:adminTab
            });
        }).catch(error => console.error("Could not load the BYS administration module", error));
        firebaseAccount.observe(async user => {
            const emptyProfile = {};
            profileLoaded = false;
            signedInProfile = emptyProfile;
            watchPresentation();
            const controlLink=document.getElementById("openControlCenter");if(controlLink){controlLink.hidden=true;if(user?.emailVerified)controlData.access(user.uid).then(a=>{if(firebaseAccount.user===user){controlLink.hidden=!(a.full||a.grant?.active||a.staff?.active&&a.staff.permissions?.length);const label=controlLink.querySelector("span");if(label)label.textContent=window.bysTranslate?.(!a.full&&a.grant?.active&&!a.staff?.active?"Purchase report":"BYS Control Center")??(!a.full&&a.grant?.active&&!a.staff?.active?"تقرير المشتريات":"مركز إدارة BYS")}}).catch(()=>{});}
            BYS_MARKET.refreshWallet();
            BYS_TRACKING.authChanged();
            profileLoaded = false;
            $("#cartOrderReceipt").hidden = true;
            $("#cartOrderReceipt").textContent = "";
            updateAccountControls(user);
            const retry = $("#retryAccountConnection");
            if (retry) retry.hidden = true;
            accountReady = true;
            document.dispatchEvent(new Event("bys-account-ready"));
            if (!user) { profileLoaded = true; refreshAccountPresentation(null); accountStatus.textContent = ""; renderAll(); return; }
            try {
                if (!user.email && !user.phoneNumber) { await firebaseAccount.signOut(); setEntryStage("login"); accountStatus.textContent = "No email address was shared. Use Google or sign in with email."; return; }
                const profile = await firebaseAccount.read(user);
                if (firebaseAccount.user !== user || signedInProfile !== emptyProfile) return;
                signedInProfile = profile;
                watchPresentation();
                profileLoaded = true;
                BYS_MARKET.refreshWallet();renderAll();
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
                if (!pendingRegistration && entryStage === "manual") fillCustomerProfile();
                if (returnToCheckoutAfterProfile && profile.role && !profileIsComplete(profile)) openShippingProfile();
            } catch {
                if (firebaseAccount.user === user) accountStatus.textContent = "Signed in. Your profile could not be loaded.";
            }
        });
    } catch (error) {
        console.error("Firebase account initialization failed:", error);
        const locationBox=$("#marketLocationStatus");if(locationBox){locationBox.hidden=false;locationBox.querySelector("span").textContent="Unable to connect. / تعذر الاتصال";$("#retryMarketLocation").hidden=false;}
        document.dispatchEvent(new Event("bys-account-ready"));
        accountStatus.textContent = "Could not connect to Firebase. Check your connection and reload.";
        const retry = $("#retryAccountConnection");
        if (retry) retry.hidden = false;
    } finally {accountConnecting=false;}
}

// Remember when the account form was opened from checkout.
let returnToCheckoutAfterProfile = false;
function getCustomerProfile() { return signedInProfile; }
function profileIsComplete(profile = getCustomerProfile()) {
    const phone = normalizeNationalPhone(profile.phone, countryCode);
    if(profile.registrationMode === "quick") return !!registrationRoles[profile.role] && String(profile.fullName || "").trim().length >= 3 && isValidPhone(phone,countryCode) &&
        !!profile.governorate?.trim() && String(profile.role === "merchant" ? profile.businessAddress || "" : profile.address || "").trim().length >= 8 && profile.country === countryCode;
    const hasRoleDetails = {
        customer: String(profile.address || "").trim().length >= 8 && Boolean(profile.occupation?.trim()),
        consultant: Boolean((profile===signedInProfile||signedInProfile.role||String(profile.address||"").trim().length>=8) && profile.specialization?.trim() && profile.previousCompany?.trim() && profile.responsiblePersonCode?.trim()) &&
            /^(?:[0-9]{1,2}|100)$/.test(profile.experienceYears) &&
            consultantNoticeRoles.has(profile.consultantType) && (!profile.consultantCode || consultantCodeFor(profile.consultantType, profile.consultantCode.slice(-8,-2), profile.country) === profile.consultantCode),
        merchant: Boolean(profile.businessName?.trim() && profile.businessType?.trim()) &&
            String(profile.businessAddress || "").trim().length >= 8
    };
    return Boolean(hasRoleDetails[profile.role]) &&
      Boolean(profile.governorate?.trim()) &&
      String(profile.fullName || "").trim().length >= 3 &&
      isValidPhone(phone, countryCode) &&
      (!profile.email || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(profile.email || "").trim())) &&
      profile.country === countryCode;
}
function fillCustomerProfile() {
    const form = document.getElementById("customerProfileForm");
    const profile = getCustomerProfile();
    const country = COUNTRIES.find(c => c.code === countryCode);
    document.getElementById("profileDial").textContent = country?.dial || "+961";
    document.getElementById("profileCountryName").value = country?.name || countryCode;
    if (isVerifiedUser(firebaseAccount?.user) && profile.role && entryStage !== "checkout") {
        refreshAccountPresentation(firebaseAccount.user);
        return;
    }
    if (!profile.role && ["details","methods"].includes(entryStage) && registrationRoles[form.elements.role.value]) {
        if (firebaseAccount?.user?.email) form.elements.email.value=firebaseAccount.user.email;
        syncConsultantCode();
        refreshAccountPresentation(firebaseAccount?.user);
        return;
    }
    if (accountReady) selectRegistrationRole(profile.role || form.elements.role.value);
    for (const input of form.querySelectorAll("[name]:not([name=role]):not([name=password])")) {
        input.value = profile[input.name] ?? "";
    }
    if (profileForm.elements.role.value === "consultant") form.elements.shippingAddress.value = profile.address || "";
    restoreConsultantCode(profile);
    if (firebaseAccount?.user) {
        if (!form.elements.fullName.value) form.elements.fullName.value = firebaseAccount.user.displayName || "";
        form.elements.namedItem("email").value = firebaseAccount.user.email || "";
        if (firebaseAccount.user.phoneNumber) form.elements.phone.value = normalizeNationalPhone(firebaseAccount.user.phoneNumber, countryCode);
    }
    form.elements.namedItem("password").value = "";
    document.getElementById("profileError").hidden = true;
}

async function saveVerifiedProfile(user, profile) {
    if((!signedInProfile.role || entryStage==="checkout") && (!BYS_MARKET.requireTransaction() || profile.country!==countryCode))throw new Error("Confirm your country before saving the profile.");
    if (user.phoneNumber && !user.emailVerified && internationalPhone(profile.phone, profile.country) !== user.phoneNumber) throw new Error("Verified phone mismatch");
    const submittedProfile = { ...profile, email: user.email || "", ...(user.phoneNumber && !user.emailVerified ? { phone: user.phoneNumber } : {}) };
    const savedProfile = await firebaseAccount.write(user, submittedProfile);
    if (firebaseAccount.user !== user) return;
    signedInProfile = savedProfile;registrationDraft=null;storeSocialIntent(null);watchPresentation();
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
        const paymentOptions = document.getElementById("paymentOptions");
        if (paymentOptions) {
            paymentOptions.hidden = false;
            paymentOptions.scrollIntoView({ behavior: "smooth", block: "nearest" });
        }
    } else if (returnToCheckoutAfterProfile) { openShippingProfile(); } else if (currentView === "cart") {
        renderCart();
    }
}

function openShippingProfile() {
    if (!signedInProfile.role) return;
    if (signedInProfile.country !== countryCode) { showToast("Checkout requires your registered country."); return; }
    entryStage = "checkout";
    selectRegistrationRole(signedInProfile.role);
    showView("account");
    fillCustomerProfile();
    $("#registrationTitle").scrollIntoView({block:"start"});
}
$("#showShippingProfile").addEventListener("click",openShippingProfile);

document.getElementById("customerProfileForm").addEventListener("submit", async event => {
    event.preventDefault();
    const form = event.currentTarget;
    syncConsultantCode();
    const error = $("#profileError");
    if(entryStage==="methods" && !selectedRegistrationDraft())return;
    let profile = entryStage==="methods"
        ? {...registrationDraft,email:form.elements.email.value,password:form.elements.password.value}
        : Object.fromEntries(new FormData(form).entries());
    if (entryStage === "checkout" && signedInProfile.registrationMode === "quick") {
        const shipping = profile.shippingAddress; delete profile.shippingAddress;
        profile = {...signedInProfile,...profile};
        if (signedInProfile.role === "consultant") profile.address = shipping || "";
    } else { if(profile.role==="consultant")profile.address=profile.shippingAddress??profile.address??""; delete profile.shippingAddress; }
    const password = profile.password;
    delete profile.password;
    for (const field of Object.keys(profile)) if(typeof profile[field]==="string")profile[field] = profile[field].trim();
    profile.phone = normalizeNationalPhone(profile.phone, countryCode);
    profile.country = signedInProfile.country || countryCode;
    if (!BYS_MARKET.requireTransaction() || profile.country!==countryCode) { error.textContent="Confirm your country before continuing. / أكد بلدك قبل المتابعة"; error.hidden=false; return; }
    if (!profileIsComplete(profile) || (entryStage!=="details" && !firebaseAccount?.user?.phoneNumber && !profile.email)) {
        error.textContent = entryStage==="details"?"Please complete all required fields and enter a valid phone number.":"Please complete all required fields and enter a valid phone number and email.";
        error.hidden = false;
        return;
    }
    error.hidden=true;
    if(entryStage==="details" && !isVerifiedUser(firebaseAccount?.user)){
        // Only the profile data is retained before authentication, never the password.
        delete profile.email;
        registrationDraft={...profile};
        setEntryStage("methods");
        window.scrollTo({top:0,behavior:"instant"});
        return;
    }
    const button = form.querySelector("button[type=submit]");
    button.disabled = true;
    const user = firebaseAccount?.user;
    try {
        if (!firebaseAccount || !accountReady) throw new Error("Firebase is not ready");
        if (!isVerifiedUser(user)) {
            form.elements.namedItem("password").value = "";
            await beginVerification({ email: profile.email, password: user ? null : password, profile });
            return;
        }

        if (!signedInProfile.role) registrationNoticePending = true;
        await saveVerifiedProfile(user, profile);
        registrationDraft=null;
        if (entryStage !== "checkout" || profileIsComplete(signedInProfile)) setEntryStage("menu");
    } catch (failure) {
        for (const [field, value] of Object.entries(profile)) {
            const input = form.elements.namedItem(field);
            if (input && !input.readOnly) {
                input.value = value;
            }
        }
        error.textContent = "Your profile could not be saved. Please try again. " + (failure.message||"");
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
    renderHome();
    renderProducts();
    renderFavorites();
    renderCart();
    BYS_MARKET.renderGifts();
    BYS_PRESENTATION.apply();
}

// Browser/Android back button follows the shop's internal pages.
// Keep the original URL unchanged (GitHub Pages compatible).
const BYS_HISTORY_KEY = "bysShopView";
const applicationPreview = new URLSearchParams(location.search).get("view") === "application";
const adminTab = new URLSearchParams(location.search).get("admin");
const adminProductLink = ["products","market","sales","people","tracking","banner"].includes(adminTab);
const initialView = adminProductLink ? "account" : "home";
try { history.replaceState({ ...(history.state || {}), [BYS_HISTORY_KEY]: initialView }, "", location.href); } catch (_) {}
window.addEventListener("popstate", (event) => {
    const destination = event.state && event.state[BYS_HISTORY_KEY];
    showView(destination && document.getElementById(destination + "View") ? destination : "home", false);
});

function showView(name, addHistory = true) {
    if ((canEditCatalog && name === "cart") || (name==="gifts"&&!BYS_PRESENTATION.enabled("gifts")) || (name==="tracking"&&!BYS_PRESENTATION.enabled("tracking"))) return;
    if (!document.getElementById(name + "View")) return;
    if (returnToCheckoutAfterProfile && name !== "account" && name !== "cart") returnToCheckoutAfterProfile = false;
    if (addHistory && name !== currentView) {
        try { history.pushState({ [BYS_HISTORY_KEY]: name }, "", location.href); } catch (_) {}
    }
    if (name !== currentView) closeDirectProductEditor();
    currentView = name;
    document.body.classList.toggle("bys-settings-open", name === "settings");
    document.body.classList.toggle("bys-gifts-open", name === "gifts");
    document.body.classList.toggle("bys-tracking-open", name === "tracking");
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
    if (name === "gifts") { BYS_MARKET.renderGifts(); BYS_MARKET.refreshWallet(); }
    if (name === "tracking") { BYS_TRACKING.render(); BYS_TRACKING.refresh(); }
    if (window.lucide) lucide.createIcons();
    window.scrollTo({ top: 0, behavior: "instant" });
}

function showProduct(id) {
    const product = PRODUCTS.find((item) => item.id === id);
    if (!product || !BYS_PRESENTATION.visibleProduct(product)){if(currentView==="product")showView("home",false);return;}
    currentProductId = id;
    $("#productDetail").innerHTML = `<div class="product-detail">
        <img src="${escapeHtml(imageOf(product))}" data-fallback="${sampleOf(product)}" alt="${escapeHtml(product.name)}" decoding="async" fetchpriority="high">
        <div><p>${escapeHtml(product.brand)}</p><h2>${escapeHtml(product.name)}</h2><small class="product-code">${escapeHtml(productCodeLabel())}: ${escapeHtml(product.code||"0")}</small>
        <p class="detail-category">${escapeHtml(categoryOf(product))}</p>
        ${product.unit?.trim() ? `<p class="product-unit">${escapeHtml(product.unit.trim())}</p>` : ""}
        ${productEditLink(product)}
        <p class="price">${priceDisplay(product)}</p>
        ${product.description ? `<p class="store-product-description" dir="auto">${escapeHtml(product.description)}</p>` : ""}
        ${canEditCatalog ? "" : `<button class="checkout" data-add="${escapeHtml(product.id)}" ${priceOf(product) === null ? "disabled" : ""}>Add to Bag</button>`}</div>
    </div>`;
    if (currentView !== "product") showView("product");
}

function addToCart(id) {
    if (canEditCatalog || !BYS_PRESENTATION.canShop()) return;
    const product = PRODUCTS.find((item) => item.id === id);
    if (!product || !BYS_PRESENTATION.visibleProduct(product) || priceOf(product) === null) return;
    cart[id] = (cart[id] || 0) + 1;
    save("bys-cart", cart);
    renderCart();
    showCartFeedback();
}

// شريط السلة ثابت ما دامت السلة فيها منتجات؛ رسالة النجاح مؤقتة فقط.
function updateCartFeedbackBar() {
    const feedback = document.getElementById("cartFeedback");
    if (!feedback) return;
    const items = PRODUCTS.filter(product => cart[product.id] > 0 && BYS_PRESENTATION.visibleProduct(product));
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

// Replace these store searches with the published listing URLs when available.
const appStoreLinks = {
    apple: "itms-apps://search.itunes.apple.com/WebObjects/MZSearch.woa/wa/search?media=software&term=BYS%20Cosmetics",
    android: "https://play.google.com/store/search?q=BYS%20Cosmetics&c=apps"
};

function openSettingsOption(option) {
    if(option === "Privacy policy"){window.location.href="privacy-policy.html";return;}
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
        else showToast("The app store rating link is not available yet.");
        return;
    }
    showToast(option + " page is coming soon");
}

// إدارة النقرات بمستمع واحد، حتى العناصر المضافة ديناميكياً تشتغل
 document.addEventListener("click", (event) => {
    const button = event.target.closest("button");
    if (button?.dataset.product) return showProduct(button.dataset.product);
    if (!button) return;
    if (button.dataset.country) return;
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
    if (button.id === "changeCountry") return;
    if (button.id === "clearSearch") {
        $("#searchInput").value = "";
        searchTerm = "";
        renderProducts();
        return;
    }
    if (button.id === "checkoutButton") {
        if(!BYS_MARKET.requireTransaction())return;
        if (!BYS_MARKET.ready()) return showToast("Country prices unavailable. / أسعار البلد غير متاحة");
        if(!BYS_PRESENTATION.canShop())return;
        if (canEditCatalog) return;
        if (!profileIsComplete()) {
            returnToCheckoutAfterProfile = true;
            showToast("Complete your account information first");
            if (signedInProfile.role) return openShippingProfile();
            return showView("account");
        }
        if (!isVerifiedUser(firebaseAccount?.user)) {
            showToast("Verify your email before checkout");
            return showView("account");
        }
        document.getElementById("paymentOptions").hidden = false;
        BYS_MARKET.pending();
        document.getElementById("paymentOptions").scrollIntoView({behavior:"smooth", block:"nearest"});
        return;
    }
    if (button.dataset.payment) return BYS_MARKET.choosePayment(button.dataset.payment);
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
try{localStorage.removeItem("bys-phone-local");localStorage.removeItem("bys-phone-dial");}catch{}
const initialCountry = COUNTRIES.find(country => country.code === countryCode);
BYS_MARKET.updateHeader();
if(BYS_WELCOME_PHONE.saved(loadSaved,COUNTRIES)){closeCountryScreen();BYS_MARKET.detect(true);}else showCountryScreen();
renderAll();
if (adminProductLink) $("#adminProductLinkStatus").hidden = false;
showView(initialView, false);
$("#retryMarketLocation").addEventListener("click",()=>{if(!storeData)return connectAccount();if(catalogError)watchCatalog();BYS_MARKET.detect(true,true);});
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
