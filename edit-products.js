import { account, storeData } from "./firebase-account.js?v=editor3";
import { bindProductEditor } from "./admin.js?v=editor2";

const locale = window.bysEditorLocale;
const login = document.getElementById("editorLogin");
const email = document.getElementById("editorEmail").defaultValue.toLowerCase();
const submit = login.querySelector("[type=submit]");
const workspace = document.getElementById("editorWorkspace");
const verification = document.getElementById("editorVerification");
const sendVerification = document.getElementById("sendEditorVerification");
const checkVerification = document.getElementById("checkEditorVerification");
const productStatus = document.getElementById("adminProductStatus");
const products = PRODUCTS.map(product => ({ ...product }));
const originalProducts = new Map(PRODUCTS.map(product => [product.id, product]));
const loadProduct = bindProductEditor({ root: workspace, products, originalProducts, pricing: BYS_SALES, storeData, locale });

let stopAccess;
let generation = 0;
let stageTimer;
let signInTimer;
let signInRequest;
const timeout = 20000;
const authErrors = {
    "auth/invalid-credential": "invalid",
    "auth/invalid-login-credentials": "invalid",
    "auth/wrong-password": "invalid",
    "auth/user-not-found": "invalid",
    "auth/user-disabled": "disabled",
    "auth/operation-not-allowed": "provider",
    "auth/too-many-requests": "throttled",
    "auth/network-request-failed": "network"
};

function showEditor(visible) {
    workspace.hidden = !visible;
    login.hidden = visible;
    document.getElementById("editorIntro").hidden = visible;
    document.getElementById("editorPage").classList.toggle("editing", visible);
}

function beginStage(pending, onTimeout) {
    clearTimeout(stageTimer);
    locale.status(pending);
    stageTimer = setTimeout(() => locale.status(onTimeout, true), timeout);
}

function handleUser(user) {
    window.dispatchEvent(new Event("bys-editor-ready"));
    clearTimeout(stageTimer);
    clearTimeout(signInTimer);
    signInRequest = undefined;
    stopAccess?.();
    stopAccess = undefined;
    const ticket = ++generation;
    let catalogRequested = false;
    showEditor(false);
    login.hidden = false;
    verification.hidden = true;
    login.elements.password.value = "";
    submit.disabled = false;
    locale.status("");
    if (!user || user.email?.toLowerCase() !== email) return;
    if (!user.emailVerified) {
        login.hidden = true;
        verification.hidden = false;
        locale.status("verifyEmail");
        return;
    }
    submit.disabled = true;
    beginStage("checking", "accessError");
    stopAccess = storeData.watchAdmin(user.uid, async allowed => {
        if (ticket !== generation) return;
        if (!allowed) {
            ++generation;
            clearTimeout(stageTimer);
            stopAccess?.();
            showEditor(false);
            submit.disabled = false;
            locale.status("noAccess", true);
            return;
        }
        if (catalogRequested) return;
        catalogRequested = true;
        beginStage("loadingProducts", "productsError");
        try {
            const byId = new Map((await storeData.readProducts()).map(item => [item.id, item]));
            if (ticket !== generation) return;
            clearTimeout(stageTimer);
            for (const product of products) {
                const base = originalProducts.get(product.id);
                const override = byId.get(product.id);
                Object.assign(product, base, {
                    description: override?.description ?? base.description ?? "",
                    image: /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(override?.image || "") ? override.image : base.image,
                    prices: { ...base.prices, ...override?.prices }
                });
            }
            productStatus.dataset.text = "";
            productStatus.textContent = "";
            loadProduct();
            showEditor(true);
            locale.status("");
        } catch (error) {
            if (ticket !== generation) return;
            clearTimeout(stageTimer);
            locale.status("productsError", true, error.code);
        }
    }, error => {
        if (ticket !== generation) return;
        ++generation;
        clearTimeout(stageTimer);
        showEditor(false);
        submit.disabled = false;
        locale.status("accessError", true, error.code);
    });
}

account.observe(handleUser);

login.addEventListener("submit", async event => {
    event.preventDefault();
    if (submit.disabled) return;
    submit.disabled = true;
    locale.status("signingIn");
    const request = {};
    signInRequest = request;
    signInTimer = setTimeout(() => {
        // Firebase may still complete the request. Let the observer handle a late success.
        locale.status("network", true);
    }, timeout);
    try {
        const credential = await account.signInWithPassword(email, login.elements.password.value);
        if (signInRequest === request) handleUser(credential.user);
    } catch (error) {
        if (signInRequest !== request) return;
        clearTimeout(signInTimer);
        signInRequest = undefined;
        submit.disabled = false;
        const message = authErrors[error.code];
        locale.status(message || "signInError", false, message ? "" : error.code);
    }
});

async function runVerification(pending, action) {
    const user = account.user;
    if (!user || user.email?.toLowerCase() !== email || verification.hidden || sendVerification.disabled) return;
    const ticket = generation;
    let timer;
    sendVerification.disabled = true;
    checkVerification.disabled = true;
    locale.status(pending);
    try {
        const result = await Promise.race([
            action(user),
            new Promise((_, reject) => {
                timer = setTimeout(() => reject({ code: "auth/network-request-failed" }), timeout);
            })
        ]);
        if (ticket !== generation) return;
        if (result === true) {
            handleUser(user);
        } else {
            locale.status(result === false ? "verificationIncomplete" : "verificationSent");
        }
    } catch (error) {
        if (ticket !== generation) return;
        const message = authErrors[error.code];
        locale.status(message || "verificationError", false, message ? "" : error.code);
    } finally {
        clearTimeout(timer);
        sendVerification.disabled = false;
        checkVerification.disabled = false;
    }
}

sendVerification.addEventListener("click", () =>
    runVerification("sendingVerification", user => account.sendAddressVerification(user, document.documentElement.lang)));
checkVerification.addEventListener("click", () =>
    runVerification("checkingVerification", user => account.refreshAddressVerification(user)));

document.getElementById("editorSignOut").addEventListener("click", async () => {
    try {
        await account.signOut();
    } catch {
        locale.status("signOutError");
    }
});
