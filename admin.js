const roleNames = { customer: "زبائن", consultant: "مستشارات", merchant: "جملة" };
const accountSections = {"executive-director":"Executive Director","zone-manager":"Zone Manager","sales-manager":"Sales Manager","sales-coordinator":"Sales Coordinator","team-leader":"Team Leader","consultant":"Consultant",customer:"Customer",merchant:"Wholesale",other:"Other accounts"};
const sectionOf = p => { const k=p.role === "consultant" ? p.consultantType : p.role; return Object.hasOwn(accountSections,k)?k:"other"; };
const registrationTime = p => { const d=p.registeredAt?.toDate?.(); return d instanceof Date && Number.isFinite(d.getTime()) ? d : null; };
const statusNames = { pending: "قيد المراجعة", confirmed: "مؤكّد", cancelled: "ملغى" };
const beirut = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Beirut", year: "numeric", month: "2-digit", day: "2-digit",
    hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23"
});
const translate = text => window.bysTranslate?.(text) ?? text;
const language = () => document.documentElement.lang || "en";
const displayNumber = value => new Intl.NumberFormat(language(), {
    useGrouping: false,
    maximumFractionDigits: 20,
    numberingSystem: language() === "ar" ? "arab" : "latn"
}).format(value);
function updateDateDisplay(input) {
    const output = input.parentElement.querySelector(".admin-date-display");
    const date = input.valueAsDate;
    output.textContent = date ? new Intl.DateTimeFormat(language(), {
        dateStyle: "short",
        timeZone: "UTC",
        numberingSystem: language() === "ar" ? "arab" : "latn"
    }).format(date) : "";
}

function readNumber(value) {
    const normalized = value.trim()
        .replace(/[٠-٩۰-۹]/g, digit => digit.charCodeAt(0) % 16)
        .replace(/[٫,]/g, ".");
    return /^\d+(?:\.\d+)?$/.test(normalized) ? Number(normalized) : NaN;
}

document.addEventListener("bys-language-change", () => {
    document.querySelectorAll(".admin-date-field input").forEach(updateDateDisplay);
    document.querySelectorAll("[data-localized-number]").forEach(field => {
        const value = readNumber(field.value);
        if (Number.isFinite(value)) field.value = displayNumber(value);
    });
});
const html = value => String(value ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
})[char]);
const normalize = value => String(value ?? "").normalize("NFKC").trim().toLowerCase();

function beirutParts(date) {
    return Object.fromEntries(beirut.formatToParts(date).map(({ type, value }) => [type, value]));
}

function dayBoundary(value, daysAfter = 0) {
    const nominal = Date.parse(value + "T00:00:00Z") + daysAfter * 86400000;
    let time = nominal;
    for (let attempt = 0; attempt < 3; attempt++) {
        const { year, month, day, hour, minute, second } = beirutParts(new Date(time));
        const local = Date.UTC(+year, +month - 1, +day, +hour, +minute, +second);
        if (local === nominal) break;
        const candidate = time + nominal - local;
        // A spring-forward transition can skip midnight.
        if (attempt === 2) time = Math.max(time, candidate);
        else time = candidate;
    }
    return new Date(time);
}

function todayInBeirut() {
    const { year, month, day } = beirutParts(new Date());
    return year + "-" + month + "-" + day;
}

async function productPhoto(file) {
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type) || file.size > 12000000) {
        throw new Error("اختر صورة JPG أو PNG أو WebP بحجم أقصى 12 ميغابايت.");
    }
    const bitmap = await createImageBitmap(file);
    try {
        const canvas = document.createElement("canvas");
        const scale = Math.min(1, 720 / Math.max(bitmap.width, bitmap.height));
        canvas.width = Math.max(1, Math.round(bitmap.width * scale));
        canvas.height = Math.max(1, Math.round(bitmap.height * scale));
        const context = canvas.getContext("2d", { alpha: false });
        context.fillStyle = "#fff";
        context.fillRect(0, 0, canvas.width, canvas.height);
        context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
        for (const quality of [0.82, 0.64, 0.45, 0.25]) {
            const data = canvas.toDataURL("image/jpeg", quality);
            if (data.length <= 185000) return data;
        }
        throw new Error("تعذّر ضغط الصورة. اختر صورة أصغر.");
    } finally {
        bitmap.close();
    }
}

export function setupAdmin({ account, storeData, products, originalProducts, pricing, onCatalogAccess, openProducts = false }) {
    const entry = document.getElementById("openBysAdmin");
    const linkStatus = document.getElementById("adminProductLinkStatus");
    function updateLinkStatus(message) {
        if (!openProducts) return;
        linkStatus.textContent = message;
        linkStatus.hidden = !message;
    }
    let unsubscribe;
    let panel;
    let activeUser;
    let openedFromLink = false;
    function clear() {
        entry.hidden = true;
        onCatalogAccess?.(false);
        if (panel?.open) panel.close();
        panel?.remove();
        panel = null;
    }
    account.observe(user => {
        unsubscribe?.();
        clear();
        activeUser = user;
        openedFromLink = false;
        if (!user) {
            updateLinkStatus("سجّل الدخول إلى حساب الأدمن لتعديل صور المنتجات وأسعارها.");
            return;
        }
        if (!user.emailVerified) {
            updateLinkStatus("وثّق بريد حساب الأدمن ثم سجّل الدخول مجدّدًا.");
            return;
        }
        updateLinkStatus("جارٍ التحقق من صلاحية الأدمن…");
        unsubscribe = storeData.watchAdmin(user.uid, allowed => {
            if (activeUser !== user) return;
            if (!allowed) {
                clear();
                updateLinkStatus("هذا الحساب لا يملك صلاحية تعديل المنتجات.");
                return;
            }
            if (!panel) panel = buildPanel({ storeData, products, originalProducts, pricing, uid: user.uid });
            entry.hidden = false;
            onCatalogAccess?.(user.emailVerified);
            updateLinkStatus("");
            if (openProducts && !openedFromLink) {
                openedFromLink = true;
                openPanel({ tab: "products" });
            }
        }, () => {
            if (activeUser !== user) return;
            clear();
            updateLinkStatus("تعذّر التحقق من الصلاحية. تأكّد من الاتصال وأعد تحميل الصفحة.");
        });
    });
    entry.addEventListener("click", () => openPanel());
    return openPanel;

    function openPanel(selection) {
        if (!panel) return;
        if (!panel.open) panel.showModal();
        panel.dispatchEvent(new CustomEvent("bys-admin-open", { detail: selection }));
    }
}

function buildPanel({ storeData, products, originalProducts, pricing, uid }) {
    const dialog = document.createElement("dialog");
    dialog.className = "bys-admin";
    dialog.setAttribute("aria-label", "لوحة إدارة BYS Cosmetics");
    dialog.innerHTML = `
        <header class="admin-heading"><div><h2>لوحة الإدارة</h2><span>BYS Cosmetics</span></div>
            <form method="dialog"><button aria-label="إغلاق">✕</button></form></header>
        <nav class="admin-tabs" aria-label="أقسام الإدارة">
            <button type="button" data-tab="sales" aria-pressed="true">المبيعات</button>
            <button type="button" data-tab="people" aria-pressed="false">الحسابات وتسجيل بيع</button>
            <button type="button" data-tab="new-people" aria-pressed="false">New registrations</button>
            <button type="button" data-tab="offer" aria-pressed="false">Extra offer</button>
            <button type="button" data-tab="discounts" aria-pressed="false">Edit discounts</button>
            <button type="button" data-tab="payments" aria-pressed="false">Online payments</button>
            <button type="button" data-tab="add-product" aria-pressed="false">إضافة منتج</button>
            <button type="button" data-tab="prices" aria-pressed="false">Edit prices</button>
            <button type="button" data-tab="products" aria-pressed="false">Edit product details</button>
            <button type="button" data-tab="banner" aria-pressed="false">شريط الإعلان</button>
        </nav>
        <section data-panel="sales">
            <form id="adminSalesFilter" class="admin-fields">
                <label>من تاريخ<span class="admin-date-field"><input name="from" type="date" required><span class="admin-date-display" aria-hidden="true"></span></span></label>
                <label>إلى تاريخ<span class="admin-date-field"><input name="to" type="date" required><span class="admin-date-display" aria-hidden="true"></span></span></label>
                <label>نوع الحساب<select name="role"><option value="">جميع الحسابات</option>
                    ${Object.entries(roleNames).map(([key, name]) => `<option value="${key}">${name}</option>`).join("")}</select></label>
                <label>حالة الطلب<select name="status"><option value="">جميع الحالات</option>
                    ${Object.entries(statusNames).map(([key, name]) => `<option value="${key}">${name}</option>`).join("")}</select></label>
                <label>اسم، بريد، كود مستشارة أو رقم طلب<input name="search" type="search" maxlength="180"></label>
                <button type="submit" class="admin-primary">عرض المبيعات</button>
            </form>
            <p class="admin-note">التواريخ حسب توقيت بيروت وتشمل يوم البداية والنهاية.</p>
            <p id="adminSalesStatus" role="status"></p>
            <div id="adminSalesResults"></div>
        </section>
        <section data-panel="people" hidden>
            <label>البحث بالاسم أو البريد أو كود المستشارة<input id="adminPeopleSearch" type="search"></label>
            <label>Account type<select id="adminPeopleRole"><option value="">All accounts</option>${Object.entries(accountSections).map(([key,name])=>`<option value="${key}">${name}</option>`).join("")}</select></label>
            <button type="button" id="adminRefreshPeople">Refresh accounts</button>
            <div id="adminPeopleList" class="admin-people-list" aria-live="polite"></div>
            <label>الحساب<select id="adminPeopleSelect"></select></label>
            <p id="adminPeopleStatus" role="status"></p>
            <p id="adminPersonInfo"></p>
            <form id="adminCodeForm" class="admin-fields" hidden>
                <label>كود الحساب<input name="code" maxlength="60" required dir="ltr"></label>
                <button type="submit" class="admin-primary">حفظ الكود</button>
            </form>
            <form id="adminManualForm" hidden>
                <h3>تسجيل بيع مباشر</h3>
                <p class="admin-note">يُحفظ البيع بحالة مؤكّدة ويُضاف إلى التقرير بتاريخ اليوم.</p>
                <div id="adminManualLines"></div>
                <button type="button" id="adminAddLine">إضافة منتج</button>
                <strong id="adminManualTotal"></strong>
                <button type="submit" class="admin-primary">حفظ البيع</button>
            </form>
        </section>
        <section data-panel="new-people" hidden>
            <h3>New registrations</h3>
            <div class="admin-fields">
                <label>من تاريخ<span class="admin-date-field"><input id="adminNewFrom" type="date" required><span class="admin-date-display" aria-hidden="true"></span></span></label>
                <label>إلى تاريخ<span class="admin-date-field"><input id="adminNewTo" type="date" required><span class="admin-date-display" aria-hidden="true"></span></span></label>
                <label>Account type<select id="adminNewRole"><option value="">All accounts</option>${Object.entries(accountSections).map(([key,name])=>`<option value="${key}">${name}</option>`).join("")}</select></label>
                <button type="button" id="adminRefreshNew">Refresh accounts</button>
            </div>
            <p class="admin-note">New registrations default to the last seven days, Beirut time. Accounts without a recorded registration date appear only in All accounts.</p>
            <p id="adminNewStatus" role="status"></p>
            <div id="adminNewList" class="admin-people-list" aria-live="polite"></div>
        </section>
        <section data-panel="offer" hidden>
            <form id="adminWeekendForm" class="admin-weekend">
                <fieldset disabled><legend>Extra offer / Black Friday</legend>
                <label class="admin-checkbox"><input type="checkbox" name="enabled">Schedule extra offer</label>
                <div class="admin-fields">
                <label>Extra discount (%)<input name="percent" type="number" min="0" max="100" step="1" required value="0"></label>
                <label>Offer start date<input name="start" type="date" min="2000-01-01" max="2099-12-31"></label>
                <label>Offer end date<input name="end" type="date" min="2000-01-01" max="2099-12-31"></label></div>
                <label>Offer scope<select name="scope"><option value="all">All products</option><option value="selected">Selected products</option></select></label>
                <div id="offerProductPicker" hidden>
                    <label>Search products<input id="offerProductSearch" type="search" autocomplete="off"></label>
                    <div class="admin-offer-actions"><button type="button" id="offerSelectVisible">Select visible products</button><button type="button" id="offerClear">Clear selection</button><span id="offerSelectedCount" aria-live="polite"></span></div>
                    <div id="offerProductList" class="admin-offer-list"></div>
                </div>
                <p class="admin-note">Extra discount applies after existing discounts, only to eligible products. Active offer products appear in Black Friday. Dates use Beirut time.</p>
                <p id="adminWeekendPreview" dir="ltr" aria-live="polite"></p>
                <button class="admin-primary" type="submit">Save offer</button></fieldset>
                <p class="admin-note">Requires the updated order server.</p>
                <p id="adminWeekendStatus" role="status"></p>
            </form>
        </section>
        <section data-panel="discounts" hidden>
            <form id="adminDiscountForm" class="admin-weekend">
                <fieldset disabled><legend>Consultant discount rules</legend>
                <p class="admin-note">Special discounts for non-customer accounts; all products. USD thresholds. Extra offers apply afterwards.</p>
                <div class="admin-discount-table">
                    <span>From (USD)</span><span>To (USD)</span><span>Discount (%)</span>
                    ${["first","second","third","fourth"].map((k,i)=>`<input aria-label="From (USD)" name="${k}Min" type="number" min="0" step="0.01" ${i===0?'value="0" readonly':''} required dir="ltr">${i===3?'<span>Unlimited</span>':`<input aria-label="To (USD)" name="${k}Max" type="number" min="0" max="1000000" step="0.01" required dir="ltr">`}<input aria-label="Discount (%)" name="${k}Rate" type="number" min="0" max="100" step="1" required dir="ltr">`).join("")}
                </div>
                <p id="adminDiscountPreview" dir="ltr" aria-live="polite"></p>
                <button type="submit" class="admin-primary">Save discounts</button></fieldset>
                <p class="admin-note">Requires the updated order server.</p>
                <p id="adminDiscountStatus" role="status"></p>
            </form>
        </section>
        <section data-panel="payments" hidden>
            <form id="adminPaymentForm" class="admin-weekend">
                <fieldset disabled><legend>Online payments</legend>
                    <label class="admin-checkbox"><input type="checkbox" name="cardEnabled">Enable Visa / Mastercard (Revolut)</label>
                    <label class="admin-checkbox"><input type="checkbox" name="paypalEnabled">Enable PayPal</label>
                    <p class="admin-note">These switches request activation only. The payment server must also be ready for the country and currency.</p>
                    <button type="submit" class="admin-primary">Save payment settings</button>
                </fieldset>
                <p id="adminPaymentStatus" role="status"></p>
            </form>
        </section>
        <section data-panel="add-product" hidden><h3>إضافة منتج</h3></section>
        <section data-panel="prices" hidden><h3>Edit prices</h3></section>
        <section data-panel="products" hidden><h3>Edit product details</h3><div id="adminProductWorkspace">${productEditorMarkup()}</div></section>
        <section data-panel="banner" hidden>
            <form id="adminBannerForm">
                <label>نص الشريط الأحمر<textarea name="message" rows="4" dir="auto" maxlength="240"
                    placeholder="تابع أحدث التطورات والعروض"></textarea></label>
                <p class="admin-note">لحذف الشريط من المتجر، احفظ النص فارغاً.</p>
                <button type="submit" class="admin-primary">نشر الشريط</button>
                <p id="adminBannerStatus" role="status"></p>
            </form>
        </section>`;
    document.body.append(dialog);
    const $ = selector => dialog.querySelector(selector);
    const salesForm = $("#adminSalesFilter");
    const salesStatus = $("#adminSalesStatus");
    const salesResults = $("#adminSalesResults");
    const today = todayInBeirut();
    salesForm.elements.from.value = today.slice(0, 8) + "01";
    salesForm.elements.to.value = today;
    salesForm.querySelectorAll(".admin-date-field input").forEach(input => {
        updateDateDisplay(input);
        input.addEventListener("input", () => updateDateDisplay(input));
        input.addEventListener("change", () => updateDateDisplay(input));
    });
    let reportGeneration = 0;
    let orders = [];
    let profiles = [];
    let reportLoaded = false;
    const formData = form => Object.fromEntries(new FormData(form));
    const productOptions = () => products.map(product => `<option value="${html(product.id)}">${html(product.name)}</option>`).join("");

    async function withSave(form, status, action, success) {
        const button = form.querySelector("[type=submit]");
        button.disabled = true;
        status.textContent = "جارٍ الحفظ…";
        try {
            await action();
            status.textContent = success;
        } catch (error) {
            status.textContent = error.code
                ? "تعذّر الحفظ. راجع الاتصال والصلاحيات أو الأسعار وحاول مجدداً."
                : error.message || "تعذّر الحفظ.";
        } finally {
            button.disabled = false;
        }
    }

    function renderSales() {
        const { role, status, search } = formData(salesForm);
        const term = normalize(search);
        const codes = new Map(profiles.map(person => [person.id, person.code]));
        const filtered = orders.filter(order => (!role || role === order.role) && (!status || status === order.status)
            && (!term || [order.customerName, order.customerEmail, order.consultantCode, order.id,
                codes.get(order.customerUid)].some(value => normalize(value).includes(term))));
        const totals = new Map();
        for (const order of filtered) {
            if (order.status === "confirmed") totals.set(order.currency, (totals.get(order.currency) || 0) + order.total);
        }
        const summary = totals.size ? [...totals].map(([currency, total]) => pricing.money(total, currency)).join(" · ") : "—";
        salesStatus.innerHTML = `<span>${filtered.length}</span> <span>طلبات</span> · <span>إجمالي المبيعات المؤكّدة</span> ${html(summary)}`;
        salesResults.innerHTML = filtered.map(order => {
            const code = order.consultantCode || codes.get(order.customerUid);
            return `<article class="admin-order">
                <div class="admin-order-summary"><strong dir="auto">${html(order.customerName)}</strong>
                    <span><span>${statusNames[order.status]}</span> · ${html(pricing.money(order.total, order.currency))}</span></div>
                <div><span>${roleNames[order.role]}</span> ${code ? "· <span>كود</span> " + html(code) : ""} · ${new Intl.DateTimeFormat(language(), { timeZone: "Asia/Beirut", dateStyle: "medium", timeStyle: "short" }).format(order.createdAt.toDate())} · <span>${order.payment === "whish" ? "Whish" : "بيع مباشر"}</span></div>
                <details><summary>تفاصيل الطلب</summary>
                    <p dir="ltr">${html(order.id)}<br>${html(order.customerEmail)} · ${html(order.customerPhone)}</p>
                    <ul>${order.items.map(item => `<li><span dir="auto">${html(item.name)}</span>
                        × <span>${item.quantity}</span> · ${html(pricing.money(item.unitPrice, order.currency))}</li>`).join("")}</ul>
                    <p><span>قبل الخصم</span> ${html(pricing.money(order.subtotal, order.currency))} · <span>الخصم</span> ${html(pricing.money(order.discount, order.currency))} · <span>حسم العروضات</span> ${html(pricing.money(order.offerDiscount||0, order.currency))}</p>
                </details>
                <div class="admin-order-actions">
                    ${order.status === "pending" ? `<button type="button" class="admin-primary" data-status="confirmed" data-order="${html(order.id)}">تأكيد التحويل</button>` : ""}
                    ${order.status !== "cancelled" ? `<button type="button" data-status="cancelled" data-order="${html(order.id)}">إلغاء الطلب</button>` : ""}
                </div>
            </article>`;
        }).join("") || "<p>لا توجد طلبات مطابقة.</p>";
    }

    async function loadReport() {
        const { from, to } = formData(salesForm);
        const generation = ++reportGeneration;
        reportLoaded = false;
        salesResults.replaceChildren();
        if (!from || !to || from > to) {
            salesStatus.textContent = "اختر فترة صالحة.";
            return;
        }
        salesStatus.textContent = "جارٍ تحميل الطلبات…";
        try {
            const [found, people] = await Promise.all([
                storeData.listOrders(dayBoundary(from), dayBoundary(to, 1)),
                storeData.listProfiles()
            ]);
            if (generation !== reportGeneration) return;
            orders = found;
            profiles = people;
            reportLoaded = true;
            renderSales();
        } catch {
            if (generation === reportGeneration) salesStatus.textContent = "تعذّر تحميل المبيعات.";
        }
    }

    salesForm.addEventListener("submit", event => {
        event.preventDefault();
        loadReport();
    });
    for (const name of ["role", "status", "search"]) {
        salesForm.elements[name].addEventListener("input", () => { if (reportLoaded) renderSales(); });
    }
    for (const name of ["from", "to"]) {
        salesForm.elements[name].addEventListener("change", () => {
            ++reportGeneration;
            reportLoaded = false;
            salesResults.replaceChildren();
            salesStatus.textContent = "اضغط عرض المبيعات لتطبيق الفترة الجديدة.";
        });
    }
    salesResults.addEventListener("click", async event => {
        const button = event.target.closest("button[data-order]");
        if (!button) return;
        const status = button.dataset.status;
        if (!window.confirm(translate(status === "confirmed" ? "هل تحقّقت من وصول التحويل عبر Whish؟" : "هل تريد إلغاء هذا الطلب؟"))) return;
        const actions = button.parentElement.querySelectorAll("button");
        actions.forEach(action => { action.disabled = true; });
        try {
            await storeData.updateOrder(button.dataset.order, status, uid);
            await loadReport();
        } catch {
            salesStatus.textContent = "تعذّر تحديث الطلب. أعد تحميل التقرير للتحقق من الحالة.";
            actions.forEach(action => { action.disabled = false; });
        }
    });

    const peopleStatus = $("#adminPeopleStatus");
    const peopleSelect = $("#adminPeopleSelect");
    const codeForm = $("#adminCodeForm");
    const manualForm = $("#adminManualForm");
    const manualLines = $("#adminManualLines");
    let manualRequest;
    const personSelected = () => profiles.find(person => person.id === peopleSelect.value);

    function manualQuote() {
        const person = personSelected();
        const lines = [...manualLines.children].map(row => ({
            id: row.querySelector("select").value, quantity: readNumber(row.querySelector("input").value)
        }));
        if (person?.registrationMode === "quick" && (!person.fullName?.trim() || !person.phone?.trim() || !person.governorate?.trim() || !(person.role === "merchant" ? person.businessAddress : person.address)?.trim())) return;
        if (!person || !lines.length || lines.some(line => !line.id || !Number.isInteger(line.quantity) || line.quantity < 1 || line.quantity > 999)) return;
        if (new Set(lines.map(line => line.id)).size !== lines.length) return;
        try {
            const quote = pricing.calculate(lines.map(line => ({
                product: products.find(product => product.id === line.id), quantity: line.quantity
            })), person.country, person);
            return { lines, quote, person };
        } catch {
            return undefined;
        }
    }

    function updateManualQuote() {
        const result = manualQuote();
        $("#adminManualTotal").textContent = result ? pricing.money(result.quote.total, result.quote.currency) + (result.quote.discount ? " · " + pricing.money(result.quote.discount, result.quote.currency) + " خصم" : "") : "";
    }

    function addManualLine() {
        if (manualLines.children.length >= products.length) return;
        const row = document.createElement("div");
        row.className = "admin-manual-line";
        row.innerHTML = `<label>المنتج<select required><option value="">اختر منتجاً</option>${productOptions()}</select></label>
            <label>الكمية<input type="text" inputmode="numeric" data-localized-number value="${displayNumber(1)}" required></label>
            <button type="button" aria-label="إزالة المنتج">✕</button>`;
        row.querySelector("button").addEventListener("click", () => { row.remove(); updateManualQuote(); });
        manualLines.append(row);
    }

    function showPerson() {
        const person = personSelected();
        $("#adminPersonInfo").textContent = person ? [person.email, person.phone, person.country, person.address || person.businessAddress, person.occupation || person.businessType || person.specialization, person.responsiblePersonCode, roleNames[person.role]].filter(Boolean).join(" · ") : "";
        codeForm.hidden = !person;
        codeForm.elements.code.value = person?.code || "";
        manualForm.hidden = !person || !Object.hasOwn(pricing.currencies, person.country);
        updateManualQuote();
    }

    function renderPeople() {
        const selected = peopleSelect.value;
        const term = normalize($("#adminPeopleSearch").value);
        const section = $("#adminPeopleRole").value;
        const matches = profiles.filter(person => (!section || sectionOf(person)===section) && [person.fullName, person.email, person.code].some(value => normalize(value).includes(term)));
        renderAccountList($("#adminPeopleList"), matches, section, p=>{peopleSelect.value=p.id;showPerson();peopleSelect.focus();});
        peopleSelect.replaceChildren(new Option("اختر حساباً", ""),
            ...matches.map(person => new Option(
                [person.fullName, person.code, person.email].filter(Boolean).join(" · "), person.id
            )));
        if (matches.some(person => person.id === selected)) peopleSelect.value = selected;
        else if (matches.length === 1) peopleSelect.value = matches[0].id;
        showPerson();
    }

    function renderAccountList(list,matches,section,onSelect) {
        list.replaceChildren();
        const groups=section?[section]:Object.keys(accountSections);
        for(const key of groups){
            const rows=matches.filter(p=>sectionOf(p)===key).sort((a,b)=>(registrationTime(b)?.getTime()??0)-(registrationTime(a)?.getTime()??0)||String(a.fullName||"").localeCompare(String(b.fullName||""),language()));
            const heading=document.createElement("h3"); heading.textContent=translate(accountSections[key])+" ("+displayNumber(rows.length)+")"; list.append(heading);
            if(!rows.length){const empty=document.createElement("p");empty.textContent=translate("No accounts");list.append(empty);continue;}
            const table=document.createElement("table"); const header=table.createTHead().insertRow();
            for(const label of ["Name","Account code","Registration date"]){const th=document.createElement("th");th.scope="col";th.textContent=translate(label);header.append(th);}
            const body=table.createTBody();
            for(const p of rows){const tr=body.insertRow(); const d=registrationTime(p); const b=document.createElement("button");b.type="button";b.dataset.noTranslate="";b.textContent=p.fullName||p.email||translate("Name unavailable");if(onSelect){b.addEventListener("click",()=>onSelect(p));tr.insertCell().append(b);}else{const n=tr.insertCell();n.dataset.noTranslate="";n.textContent=b.textContent;}const c=tr.insertCell();c.dir="ltr";c.dataset.noTranslate="";c.textContent=p.code||"—";tr.insertCell().textContent=d?new Intl.DateTimeFormat(language(),{timeZone:"Asia/Beirut",dateStyle:"medium",timeStyle:"short"}).format(d):translate("Date unavailable");}
            list.append(table);
        }
    }

    const newFrom=$("#adminNewFrom"),newTo=$("#adminNewTo"),newRole=$("#adminNewRole"),newStatus=$("#adminNewStatus"),newList=$("#adminNewList");
    let newProfiles=[],newLoaded=false,newGeneration=0;
    newTo.value=today;newFrom.value=new Date(Date.parse(today+"T00:00:00Z")-6*86400000).toISOString().slice(0,10);
    for(const input of [newFrom,newTo]){updateDateDisplay(input);input.addEventListener("input",()=>updateDateDisplay(input));input.addEventListener("change",()=>{updateDateDisplay(input);if(newLoaded)renderNewPeople();});}
    function renderNewPeople(){
        newList.replaceChildren();
        if(!newFrom.value||!newTo.value||newFrom.value>newTo.value){newStatus.textContent=translate("Enter a valid date range.");return;}
        const start=dayBoundary(newFrom.value),end=dayBoundary(newTo.value,1),section=newRole.value;
        const matches=newProfiles.filter(p=>{const d=registrationTime(p);return d&&d>=start&&d<end&&(!section||sectionOf(p)===section);});
        newStatus.textContent=translate("New registrations")+": "+displayNumber(matches.length);
        renderAccountList(newList,matches,section);
    }
    async function loadNewPeople(){
        const generation=++newGeneration;newLoaded=false;newList.replaceChildren();newStatus.textContent=translate("Loading accounts…");$("#adminRefreshNew").disabled=true;
        try{const rows=await storeData.listProfiles();if(generation!==newGeneration||!dialog.isConnected)return;newProfiles=rows;newLoaded=true;renderNewPeople();}
        catch{if(generation===newGeneration){newProfiles=[];newStatus.textContent=translate("Could not load accounts.");}}
        finally{if(generation===newGeneration)$("#adminRefreshNew").disabled=false;}
    }
    newRole.addEventListener("change",()=>{if(newLoaded)renderNewPeople();});
    $("#adminRefreshNew").addEventListener("click",loadNewPeople);
    document.addEventListener("bys-language-change",()=>{if(dialog.isConnected){[newFrom,newTo].forEach(updateDateDisplay);if(newLoaded)renderNewPeople();}});

    $("#adminPeopleSearch").addEventListener("input", renderPeople);
    $("#adminPeopleRole").addEventListener("change", renderPeople);
    document.addEventListener("bys-language-change",()=>{if(dialog.isConnected && $("#adminPeopleList").children.length)renderPeople();});
    async function loadPeople(){
        const refresh=$("#adminRefreshPeople"); refresh.disabled=true;
        peopleStatus.textContent="جارٍ تحميل الحسابات…";
        try { profiles=await storeData.listProfiles(); if(!dialog.isConnected)return; renderPeople();peopleStatus.textContent=""; }
        catch { profiles=[]; $("#adminPeopleList").replaceChildren();peopleSelect.replaceChildren();showPerson();peopleStatus.textContent="تعذّر تحميل الحسابات."; }
        finally {refresh.disabled=false;}
    }
    $("#adminRefreshPeople").addEventListener("click",loadPeople);
    peopleSelect.addEventListener("change", showPerson);
    $("#adminAddLine").addEventListener("click", addManualLine);
    manualLines.addEventListener("input", updateManualQuote);
    codeForm.addEventListener("submit", event => {
        event.preventDefault();
        const person = personSelected();
        if (!person) return;
        const code = codeForm.elements.code.value.trim();
        withSave(codeForm, peopleStatus, async () => {
            await storeData.saveCode(person.id, code);
            profiles = await storeData.listProfiles();
            renderPeople();
            if (reportLoaded) renderSales();
        }, "تم حفظ الكود.");
    });
    manualForm.addEventListener("submit", event => {
        event.preventDefault();
        const result = manualQuote();
        if (!result) {
            peopleStatus.textContent = "اختر منتجات مختلفة ومتوفرة في بلد الحساب وأدخل الكميات.";
            return;
        }
        const { person, quote, lines } = result;
        const request = { manual: true, customerUid: person.id, country: person.country, lines, expectedTotal: quote.total };
        const signature = JSON.stringify([person.id, person.country, lines]);
        if (manualRequest?.signature !== signature) manualRequest = { signature, key: crypto.randomUUID() };
        withSave(manualForm, peopleStatus, async () => {
            const authoritative=await storeData.quoteOrder({...request,language:document.documentElement.lang});
            if(authoritative.total!==quote.total && !confirm(translate("Prices changed. Confirm new total?")+" "+pricing.money(authoritative.total,authoritative.currency)))throw new Error("Order not confirmed");
            const savedOrder = await storeData.saveOrder({ ...request, expectedTotal:authoritative.total, quoteHash:authoritative.quoteHash, language:authoritative.language, key: manualRequest.key });
            if (savedOrder.notificationSent === false) alert("تم حفظ البيع، لكن تعذّر إرسال إشعار البريد.");
            manualRequest = null;
            manualLines.replaceChildren();
            addManualLine();
            updateManualQuote();
            reportLoaded = false;
        }, "تم تسجيل البيع وتأكيده.");
    });
    addManualLine();

    const workspace=$("#adminProductWorkspace"),productForm=$("#adminProductForm"),productSubmit=productForm.querySelector("[type=submit]");
    let productMode="products";
    const showEditProduct = bindProductEditor({ root: workspace, products, originalProducts, pricing, storeData,
        getMode:()=>productMode
    });
    function openProductMode(mode){
        // The same bound form moves between three independent screens; no duplicate IDs.
        productMode=mode;dialog.querySelector(`[data-panel="${mode}"]`).append(workspace);
        const add=mode==="add-product",prices=mode==="prices";
        $("#addProduct").hidden=!add;
        productForm.elements.product.closest("label").hidden=add;
        for(const name of ["name","brand","category","unit","description"])productForm.elements[name].closest("label").hidden=prices;
        for(const name of ["name","brand","category"])productForm.elements[name].required=!prices;
        productForm.querySelector(".admin-photo").hidden=prices;
        $("#adminPriceFields").hidden=mode==="products";
        $("#adminPriceFields").nextElementSibling.hidden=mode==="products";
        productSubmit.textContent=prices?"Save prices":"حفظ المنتج";
        showEditProduct();if(add)$("#addProduct").click();
    }

    const weekendForm=$("#adminWeekendForm"), weekendFields=weekendForm.querySelector("fieldset"), weekendStatus=$("#adminWeekendStatus");
    let weekendBusy=false,weekendReady=false;
    const selectedOfferIds=new Set();
    const offerSearch=$("#offerProductSearch"),offerList=$("#offerProductList");
    const matchingOfferProducts=()=>products.filter(p=>normalize(`${p.name} ${p.brand} ${p.id}`).includes(normalize(offerSearch.value)));
    function updateOfferCount(){ $("#offerSelectedCount").textContent=translate("Selected products")+": "+displayNumber(selectedOfferIds.size); }
    function renderOfferPicker(){
        $("#offerProductPicker").hidden=weekendForm.elements.scope.value!=="selected";
        offerList.innerHTML=matchingOfferProducts().map(p=>`<label class="admin-checkbox"><input type="checkbox" data-offer-id="${html(p.id)}" ${selectedOfferIds.has(p.id)?"checked":""}><span data-no-translate>${html(p.name)} — ${html(p.brand)}</span></label>`).join("");
        updateOfferCount();
    }
    weekendForm.elements.scope.addEventListener("change",renderOfferPicker);
    offerSearch.addEventListener("input",renderOfferPicker);
    offerList.addEventListener("change",e=>{const id=e.target.dataset.offerId;if(!id)return;if(e.target.checked)selectedOfferIds.add(id);else selectedOfferIds.delete(id);updateOfferCount();previewWeekend();});
    $("#offerSelectVisible").addEventListener("click",()=>{matchingOfferProducts().forEach(p=>selectedOfferIds.add(p.id));renderOfferPicker();previewWeekend();});
    $("#offerClear").addEventListener("click",()=>{selectedOfferIds.clear();renderOfferPicker();previewWeekend();});
    const weekendInput=()=>{const f=weekendForm.elements;const base={version:1,enabled:f.enabled.checked,percent:Number(f.percent.value),startDate:Number(f.start.value.replaceAll("-","")),endDate:Number(f.end.value.replaceAll("-",""))};return pricing.validateOffer(f.scope.value==="selected"?{...base,version:2,scope:"selected",productIds:[...selectedOfferIds]}:base);};
    function previewWeekend(){
        try{const p=weekendInput(); const after=pricing.extraDiscount(8000,p.enabled?p.percent:0);$("#adminWeekendPreview").textContent=`$100 − 20% = $80; $80 − ${p.enabled?p.percent:0}% = ${pricing.money(8000-after,"USD")}`;}
        catch{$("#adminWeekendPreview").textContent=translate("Enter valid offer dates, percentage and product selection.");}
    }
    async function loadWeekend(){
        if(weekendBusy)return; weekendBusy=true;weekendReady=false;weekendFields.disabled=true;
        weekendStatus.textContent=translate("Loading offer draft…");
        try{const p=pricing.validateOffer(await storeData.readOfferDraft()||{version:1,enabled:false,percent:0,startDate:0,endDate:0});const f=weekendForm.elements;const iso=n=>n?String(n).replace(/^(\d{4})(\d{2})(\d{2})$/,"$1-$2-$3"):"";f.enabled.checked=p.enabled;f.scope.value=p.scope||"all";selectedOfferIds.clear();(p.productIds||[]).forEach(id=>selectedOfferIds.add(id));offerSearch.value="";renderOfferPicker();f.percent.value=p.percent;f.start.value=iso(p.startDate);f.end.value=iso(p.endDate);weekendReady=true;weekendFields.disabled=false;weekendStatus.textContent="";previewWeekend();}
        catch{weekendStatus.textContent=translate("Could not load offer draft.");}finally{weekendBusy=false;}
    }
    weekendForm.addEventListener("input",previewWeekend);
    weekendForm.addEventListener("submit",async e=>{e.preventDefault();if(!weekendReady||weekendBusy)return;let p;try{p=weekendInput();}catch{weekendStatus.textContent=translate("Enter valid offer dates, percentage and product selection.");return;}weekendBusy=true;weekendFields.disabled=true;try{await storeData.saveOfferDraft(p);pricing.setPolicies(undefined,p);weekendStatus.textContent=translate("Offer saved.");}catch{weekendStatus.textContent=translate("Could not save offer draft.");}finally{weekendFields.disabled=false;weekendBusy=false;}});
    const paymentForm=$("#adminPaymentForm"),paymentFields=paymentForm.querySelector("fieldset"),paymentStatus=$("#adminPaymentStatus");
    let paymentBusy=false,paymentReady=false;
    async function loadPaymentSettings(){
        if(paymentBusy)return;paymentBusy=true;paymentReady=false;paymentFields.disabled=true;
        paymentStatus.textContent="Loading payment settings…";
        try{const p=await storeData.readPaymentSettings();paymentForm.elements.cardEnabled.checked=p?.cardEnabled===true;paymentForm.elements.paypalEnabled.checked=p?.paypalEnabled===true;paymentReady=true;paymentFields.disabled=false;paymentStatus.textContent="";}
        catch{paymentStatus.textContent="Could not load payment settings.";}finally{paymentBusy=false;}
    }
    paymentForm.addEventListener("submit",async e=>{
        e.preventDefault();if(paymentBusy||!paymentReady)return;paymentBusy=true;paymentFields.disabled=true;
        const p={version:1,cardEnabled:paymentForm.elements.cardEnabled.checked,paypalEnabled:paymentForm.elements.paypalEnabled.checked};
        try{await storeData.savePaymentSettings(p);paymentStatus.textContent="Payment settings saved. Server activation is still required.";}
        catch{paymentStatus.textContent="Could not save payment settings.";}finally{paymentFields.disabled=false;paymentBusy=false;}
    });
    const discountForm=$("#adminDiscountForm"),discountFields=discountForm.querySelector("fieldset"),discountStatus=$("#adminDiscountStatus");
    let discountBusy=false,discountReady=false;
    const tierKeys=["first","second","third","fourth"];
    function discountInput(){const f=discountForm.elements;const p={version:2};for(const k of tierKeys){p[k+"Rate"]=Number(f[k+"Rate"].value);if(k!=="fourth")p[k+"Max"]=Math.round(Number(f[k+"Max"].value)*100);}return pricing.validateDiscountDraft(p);}
    function syncStarts(){const f=discountForm.elements;for(let i=1;i<4;i++)f[tierKeys[i]+"Min"].value=((Math.round(Number(f[tierKeys[i-1]+"Max"].value)*100)+1)/100).toFixed(2);}
    function previewDiscount(){try{const p=discountInput();$("#adminDiscountPreview").textContent=`$0–$${p.firstMax/100}: ${p.firstRate}% | $${(p.firstMax+1)/100}–$${p.secondMax/100}: ${p.secondRate}% | $${(p.secondMax+1)/100}–$${p.thirdMax/100}: ${p.thirdRate}% | $${(p.thirdMax+1)/100}+: ${p.fourthRate}%`;}catch{$("#adminDiscountPreview").textContent=translate("Enter valid discount thresholds and percentages.");}}
    async function loadDiscounts(){if(discountBusy)return;discountBusy=true;discountReady=false;discountFields.disabled=true;discountStatus.textContent=translate("Loading discounts…");try{const raw=await storeData.readDiscountDraft();const p=pricing.validateDiscountDraft(raw?.version===2?raw:pricing.defaultDiscountDraft());const f=discountForm.elements;for(const key of tierKeys)f[key+"Rate"].value=p[key+"Rate"];for(const key of tierKeys.slice(0,3))f[key+"Max"].value=p[key+"Max"]/100;syncStarts();discountReady=true;discountFields.disabled=false;discountStatus.textContent="";previewDiscount();}catch{discountStatus.textContent=translate("Could not load discount draft.");}finally{discountBusy=false;}}
    discountForm.addEventListener("input",e=>{if(!e.target.name.endsWith("Min")){syncStarts();previewDiscount();}});
    discountForm.addEventListener("change",e=>{const i=tierKeys.findIndex(k=>e.target.name===k+"Min");if(i>0&&e.target.value!=="")discountForm.elements[tierKeys[i-1]+"Max"].value=((Math.round(Number(e.target.value)*100)-1)/100).toFixed(2);syncStarts();previewDiscount();});
    discountForm.addEventListener("submit",async e=>{e.preventDefault();if(!discountReady||discountBusy)return;let p;try{p=discountInput();}catch{discountStatus.textContent=translate("Enter valid discount thresholds and percentages.");return;}discountBusy=true;discountFields.disabled=true;try{await storeData.saveDiscountDraft(p);pricing.setPolicies(p,undefined);discountStatus.textContent=translate("Discounts saved.");}catch{discountStatus.textContent=translate("Could not save discount draft.");}finally{discountFields.disabled=false;discountBusy=false;}});
    const bannerForm = $("#adminBannerForm");
    const bannerStatus = $("#adminBannerStatus");
    bannerForm.addEventListener("submit", event => {
        event.preventDefault();
        withSave(bannerForm, bannerStatus, () => storeData.saveAnnouncement(bannerForm.elements.message.value.trim()), "تم تحديث الشريط.");
    });
    dialog.addEventListener("bys-admin-open", event => {
        const requested=event.detail?.add?"add-product":event.detail?.tab;
        const selected = [...dialog.querySelectorAll("button[data-tab]")].find(b=>b.dataset.tab===requested) || $('button[data-tab][aria-pressed="true"]');
        selected.click();
        if (event.detail?.productId) showEditProduct(event.detail.productId);
        if (event.detail?.add) {
            $("#addProduct").click();
            if (event.detail.category) $("#adminProductForm").elements.category.value = event.detail.category;
        }
    });
    dialog.addEventListener("click", async event => {
        const tab = event.target.closest("button[data-tab]");
        if (!tab || productForm.dataset.saving === "true") return;
        dialog.querySelectorAll("[data-tab]").forEach(button => button.setAttribute("aria-pressed", String(button === tab)));
        dialog.querySelectorAll("[data-panel]").forEach(section => { section.hidden = section.dataset.panel !== tab.dataset.tab; });
        if (tab.dataset.tab === "sales") await loadReport();
        if (tab.dataset.tab === "people") {
            for (const select of manualLines.querySelectorAll("select")) {
                const previous = select.value;
                select.innerHTML = '<option value="">اختر منتجاً</option>' + productOptions();
                select.value = previous;
            }
            updateManualQuote();
        }
        if (["products","add-product","prices"].includes(tab.dataset.tab)) openProductMode(tab.dataset.tab);
        if (tab.dataset.tab === "offer") await loadWeekend();
        if (tab.dataset.tab === "discounts") await loadDiscounts();
        if (tab.dataset.tab === "payments") await loadPaymentSettings();
        if (tab.dataset.tab === "new-people") await loadNewPeople();
        if (tab.dataset.tab === "banner") bannerForm.elements.message.value = document.querySelector("#storeAnnouncement").dataset.message;
        if (tab.dataset.tab === "people") await loadPeople();
    });
    return dialog;
}

function productEditorMarkup(prefix = "", direct = false) {
    return `<button type="button" ${direct ? "hidden" : ""} id="${prefix}addProduct" class="admin-primary">إضافة منتج</button>
            <form id="${prefix}adminProductForm">
                <label ${direct ? "hidden" : ""}>المنتج<select name="product"></select></label>
                <div class="admin-fields">
                    <label>اسم المنتج<input name="name" maxlength="180" required></label>
                    <label>العلامة التجارية<input name="brand" maxlength="100" required></label>
                    <label>التصنيف<select name="category" required></select></label>
                    <label>الحجم أو الوحدة<input name="unit" maxlength="80"></label>
                </div>
                <div id="${prefix}adminPriceFields" class="admin-fields"></div>
                <p class="admin-note">اترك السعر فارغاً إذا كان المنتج غير متاح في البلد.</p>
                <label>شرح المنتج<textarea name="description" rows="5" maxlength="3000" dir="auto"></textarea></label>
                <div class="admin-photo">
                    <img alt="صورة المنتج" id="${prefix}adminProductPhoto">
                    <div><label class="admin-file-picker"><span>رفع صورة</span>
                        <input type="file" name="photo" accept="image/jpeg,image/png,image/webp">
                        <span class="admin-file-label"><span>اختيار صورة</span> · <span data-photo-name>لم تُحدّد صورة</span></span>
                    </label>
                    <label class="admin-checkbox"><input type="checkbox" name="resetPhoto"> استعادة الصورة الأصلية</label></div>
                </div>
                <button type="submit" class="admin-primary">حفظ المنتج</button>
                ${direct ? '<button type="button" data-cancel-product>إلغاء</button>' : ""}
                <p id="${prefix}adminProductStatus" role="status"></p>
            </form>`;
}

export function mountDirectProductEditor({ root, productId, category, onClose, ...options }) {
    root.innerHTML = `<h2>${productId ? "تعديل المنتج" : "إضافة منتج"}</h2>${productEditorMarkup("direct-", true)}`;
    const form = root.querySelector("#direct-adminProductForm");
    root.querySelector("[data-cancel-product]").addEventListener("click", () => onClose());
    const selectProduct = bindProductEditor({
        root, prefix: "direct-", ...options,
        onSaved(product) {
            if (root.contains(form)) onClose(product);
        }
    });
    if (productId) selectProduct(productId);
    else {
        root.querySelector("#direct-addProduct").click();
        root.querySelector('[name="category"]').value = category || "";
    }
    root.querySelector('[name="name"]').focus({ preventScroll: true });
}

export function bindProductEditor({ root, products, originalProducts, pricing, storeData, locale, prefix = "", onSaved, getMode = () => "legacy" }) {
    const $ = selector => root.querySelector("#" + prefix + selector.slice(1));
    const productForm = $("#adminProductForm");
    const productStatus = $("#adminProductStatus");
    const fields = productForm.elements;
    const picker = fields.product;
    const photo = $("#adminProductPhoto");
    const photoName = root.querySelector("[data-photo-name]");
    function updatePhotoName() {
        if (photoName) photoName.textContent = fields.photo.files[0]?.name || "لم تُحدّد صورة";
    }
    fields.photo.addEventListener("change", updatePhotoName);
    const addButton = $("#addProduct");
    const submit = productForm.querySelector("[type=submit]");
    let draftId;
    if (addButton) {
        fields.category.replaceChildren(new Option("", ""), ...CATEGORIES.map(category => new Option(category.name, category.name)));
    }
    const countryLabels = { LB: "لبنان", SY: "سوريا", JO: "الأردن", KW: "الكويت", EG: "مصر", DE: "ألمانيا", AE: "الإمارات العربية المتحدة" };
    $("#adminPriceFields").innerHTML = Object.entries(pricing.currencies).map(([code, currency]) =>
        `<label><span data-price-region="${code}" data-currency="${currency}">${countryLabels[code]} (${currency})</span><small data-text="currentPrice">${locale?.t("currentPrice") ?? "السعر الحالي"}</small><input name="${code}" type="text" inputmode="decimal" data-localized-number dir="ltr"><small data-text="oldPrice">${locale?.t("oldPrice") ?? "السعر القديم (اختياري)"}</small><input name="old_${code}" type="text" inputmode="decimal" data-localized-number dir="ltr"></label>`).join("");

    for (const code of Object.keys(pricing.currencies)) {
        fields[code].addEventListener("blur", () => {
            const value = readNumber(fields[code].value);
            if (Number.isFinite(value)) fields[code].value = displayNumber(value);
        });
    }

    function setProductStatus(key, fallback) {
        if (locale) productStatus.dataset.text = key;
        productStatus.textContent = locale ? locale.t(key) : fallback;
    }
    function localizeOptions() {
        if (!addButton) return;
        fields.category.options[0].text = locale?.t("chooseCategory") ?? "اختر التصنيف";
        const draftOption = picker.querySelector('option[value=""]');
        if (draftOption) draftOption.text = locale?.t("newProduct") ?? "منتج جديد";
    }
    productForm.addEventListener("bys-editor-language", localizeOptions);

    function refreshPicker(selected) {
        picker.replaceChildren(...products.map(product => new Option(product.name, product.id)));
        if (addButton && (["add-product","legacy"].includes(getMode()) || prefix)) picker.prepend(new Option("", ""));
        if (prefix) {
            for (const option of [...picker.options]) {
                if (option.value && option.value !== selected) option.remove();
            }
        }
        if ((!addButton || (!prefix && ["products","prices"].includes(getMode()))) && !selected) selected = products[0]?.id;
        picker.value = selected || "";
        localizeOptions();
    }

    function fillForm() {
        const product = products.find(item => item.id === picker.value);
        for (const code of Object.keys(pricing.currencies)) {
            const price = product?.prices[code];
            fields[code].value = price == null ? "" : displayNumber(price);
            fields["old_" + code].value = product?.oldPrices?.[code] == null ? "" : displayNumber(product.oldPrices[code]);
        }
        fields.description.value = product?.description || "";
        fields.photo.value = "";
        updatePhotoName();
        fields.resetPhoto.checked = false;
        fields.resetPhoto.closest("label").hidden = !originalProducts.has(product?.id);
        photo.hidden = !product?.image;
        if (product?.image) photo.src = product.image;
        else photo.removeAttribute("src");
        if (addButton) {
            fields.name.value = product?.name || "";
            fields.brand.value = product?.brand || "";
            fields.category.value = product ? categoryOf(product) : "";
            fields.unit.value = product?.unit?.trim() || "";
            fields.photo.required = Boolean(draftId && !product);
        }
        submit.disabled = !product && !draftId;
    }

    function showEditProduct(id) {
        draftId = undefined;
        const selected = id ?? picker.value ?? "";
        refreshPicker(selected || (id == null ? products[0]?.id : ""));
        fillForm();
        setProductStatus(id && !picker.value ? "missingProduct" : "", "");
    }
    picker.addEventListener("change", () => {
        if (!picker.value && addButton) draftId ||= "new-" + crypto.randomUUID();
        else draftId = undefined;
        localizeOptions();
        setProductStatus("", "");
        fillForm();
    });
    addButton?.addEventListener("click", () => {
        draftId ||= "new-" + crypto.randomUUID();
        picker.value = "";
        localizeOptions();
        setProductStatus("", "");
        fillForm();
        fields.name.focus();
    });
    productForm.addEventListener("submit", async event => {
        event.preventDefault();
        const mode=getMode();
        const values = Object.fromEntries(new FormData(productForm));
        const product = products.find(item => item.id === values.product);
        if((mode==="prices"&&!product)||(mode==="add-product"&&product))return;
        if (submit.disabled || (!product && !draftId)) return;
        const id = product?.id ?? draftId;
        const details = addButton && mode!=="prices" ? {
            name: values.name.trim(), brand: values.brand.trim(),
            category: values.category, unit: values.unit.trim()
        } : {};
        if (addButton && mode!=="prices" && (!details.name || !details.brand)) {
            setProductStatus("detailsError", "أدخل اسم المنتج والعلامة التجارية.");
            return;
        }
        const prices = Object.fromEntries(Object.keys(pricing.currencies).map(code =>
            [code, values[code].trim() === "" ? null : readNumber(values[code])]));
        const oldPrices = Object.fromEntries(Object.keys(pricing.currencies).map(code => [code, values["old_" + code].trim() === "" ? null : readNumber(values["old_" + code])]));
        for(const code of Object.keys(prices)){
            const previous=product?.prices?.[code];
            if(Number.isFinite(previous) && prices[code]!==null && prices[code]<previous &&
               oldPrices[code]===null && product.oldPrices?.[code]==null) oldPrices[code]=previous;
        }
        if (Object.keys(oldPrices).some(code => oldPrices[code] !== null && (!Number.isFinite(oldPrices[code]) || oldPrices[code] > 100000000 || prices[code] === null || oldPrices[code] <= prices[code]))) {
            setProductStatus("invalidOldPrice", "السعر القديم يجب أن يكون أكبر من السعر الحالي."); return;
        }
        if (Object.values(prices).some(value => value !== null &&
                (!Number.isFinite(value) || value < 0 || value > 100000000))) {
            setProductStatus("invalidPrice", "أدخل سعرًا صالحًا لكل بلد أو اتركه فارغًا.");
            return;
        }
        const controls = Array.from(productForm.elements).filter(element => !element.disabled);
        productForm.dataset.saving="true";
        controls.forEach(element => { element.disabled = true; });
        if (addButton) addButton.disabled = true;
        setProductStatus("saving", "جارٍ الحفظ…");
        let image = BYS_PRODUCT_IMAGE.test(product?.image || "") ? product.image : "";
        try {
            if (values.resetPhoto) image = "";
            if (values.photo.size) image = await productPhoto(values.photo);
            const description = values.description.trim();
            if(prices.AE===null && product?.prices?.AE==null && product?.oldPrices?.AE==null){delete prices.AE; delete oldPrices.AE;}
            if(mode==="prices")await storeData.saveProductPrices(id,{prices,oldPrices},{image,description});
            else if(mode==="products")await storeData.saveProductDetails(id,{...details,image,description},{prices,oldPrices});
            else await storeData.saveProduct(id, { ...details, image, description, prices, oldPrices }, !product);
            const saved = mode==="prices"?{...product,id,prices,oldPrices}:{ ...details, id, image: image || originalProducts.get(id)?.image, description, prices, oldPrices };
            const existing = products.find(item => item.id === id);
            if (existing) Object.assign(existing, saved);
            else products.push(saved);
            draftId = mode==="add-product"?"new-"+crypto.randomUUID():undefined;
            refreshPicker(mode==="add-product"?"":id);
            fillForm();
            setProductStatus("saved", "تم حفظ المنتج.");
            onSaved?.(saved);
        } catch (error) {
            setProductStatus(error.code ? "saveError" : "photoError", error.code ? "تعذّر حفظ المنتج. راجع الاتصال والصلاحيات." : error.message);
        } finally {
            delete productForm.dataset.saving;
            controls.forEach(element => { element.disabled = false; });
            if (addButton) addButton.disabled = false;
            submit.disabled = !picker.value && !draftId;
        }
    });
    locale?.render();
    showEditProduct();
    return showEditProduct;
}
