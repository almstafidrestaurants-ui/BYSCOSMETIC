import { account, storeData } from "./firebase-account.js?v=spark2";
import { bindProductEditor } from "./admin.js?v=4";

const login = document.getElementById("editorLogin");
const email = document.getElementById("editorEmail").defaultValue;
const submit = login.querySelector("[type=submit]");
const workspace = document.getElementById("editorWorkspace");
const status = document.getElementById("editorStatus");
const productStatus = document.getElementById("adminProductStatus");
const products = PRODUCTS.map(product => ({ ...product }));
const originalProducts = new Map(PRODUCTS.map(product => [product.id, product]));
const loadProduct = bindProductEditor({ root: workspace, products, originalProducts, pricing: BYS_SALES, storeData });

let stopAccess;
let generation = 0;
let catalogRequested = false;
function showEditor(visible) {
    workspace.hidden = !visible;
    login.hidden = visible;
    document.getElementById("editorPage").classList.toggle("editing", visible);
}

account.observe(user => {
    stopAccess?.();
    stopAccess = undefined;
    const ticket = ++generation;
    catalogRequested = false;
    showEditor(false);
    login.elements.password.value = "";
    submit.disabled = false;
    status.textContent = "";
    if (!user || user.email?.toLowerCase() !== email) return;
    if (!user.emailVerified) {
        status.textContent = "يجب توثيق بريد حساب الأدمن أولاً.";
        return;
    }
    status.textContent = "جارٍ التحقق من صلاحية الأدمن…";
    stopAccess = storeData.watchAdmin(user.uid, async allowed => {
        if (ticket !== generation) return;
        if (!allowed) {
            ++generation;
            stopAccess?.();
            showEditor(false);
            status.textContent = "صلاحية الأدمن غير مفعّلة لهذا الحساب.";
            return;
        }
        if (catalogRequested) return;
        catalogRequested = true;
        try {
            const byId = new Map((await storeData.readProducts()).map(item => [item.id, item]));
            if (ticket !== generation) return;
            for (const product of products) {
                const base = originalProducts.get(product.id);
                const override = byId.get(product.id);
                Object.assign(product, base, {
                    description: override?.description ?? base.description ?? "",
                    image: /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(override?.image || "") ? override.image : base.image,
                    prices: { ...base.prices, ...override?.prices }
                });
            }
            productStatus.textContent = "";
            loadProduct();
            showEditor(true);
            status.textContent = "";
        } catch {
            if (ticket !== generation) return;
            catalogRequested = false;
            status.textContent = "تعذّر تحميل المنتجات. أعد تحميل الصفحة.";
        }
    }, () => {
        if (ticket !== generation) return;
        ++generation;
        showEditor(false);
        status.textContent = "تعذّر التحقق من الصلاحية. أعد تحميل الصفحة.";
    });
});

login.addEventListener("submit", async event => {
    event.preventDefault();
    if (submit.disabled) return;
    submit.disabled = true;
    status.textContent = "جارٍ تسجيل الدخول…";
    try {
        await account.signInWithPassword(email, login.elements.password.value);
    } catch (error) {
        status.textContent = error.code === "auth/too-many-requests"
            ? "محاولات كثيرة. حاول مجدداً لاحقاً."
            : "تعذّر تسجيل الدخول. تحقّق من كلمة السر والاتصال.";
    } finally {
        submit.disabled = false;
    }
});

document.getElementById("editorSignOut").addEventListener("click", async () => {
    try {
        await account.signOut();
    } catch {
        status.textContent = "تعذّر تسجيل الخروج. حاول مجدداً.";
    }
});
