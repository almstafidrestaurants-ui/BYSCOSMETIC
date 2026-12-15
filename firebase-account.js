import { initializeApp } from "https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js";
import {
    getAuth, GoogleAuthProvider, signInWithCredential, signInWithPopup, signInWithRedirect, getRedirectResult, sendPasswordResetEmail, createUserWithEmailAndPassword, reload, signInWithEmailAndPassword, signInWithCustomToken, signOut, sendEmailVerification
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js";
import { getFirestore, doc, getDoc, getDocFromServer, setDoc, collection, getDocsFromServer, onSnapshot, query, where, orderBy, serverTimestamp, updateDoc, runTransaction } from "https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js";

const app = initializeApp({
    apiKey: "AIzaSyD3yckhrfXDbJGzzimy7ri0iZCsGYAEdWU",
    authDomain: "bys-cosmetic.firebaseapp.com",
    projectId: "bys-cosmetic",
    storageBucket: "bys-cosmetic.firebasestorage.app",
    messagingSenderId: "255569844331",
    appId: "1:255569844331:web:9f14b8df3876b391d0792e"
});
const auth = getAuth(app);
const db = getFirestore(app);
const profileDoc = user => doc(db, "profiles", user.uid);
const prefixes = { customer:"C", merchant:"W", consultant:"S", "team-leader":"ST", "zone-manager":"STZ", "sales-coordinator":"SC", "sales-manager":"SM", "executive-director":"ED" };
const codeSection = p => p.role === "consultant" ? p.consultantType : p.role;
const codePrefix = section => { if (!Object.hasOwn(prefixes, section)) throw new Error("Invalid registration section"); return prefixes[section]; };

async function verificationRequest(path, body, user) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 25000);
    try {
    const response = await fetch("https://almstafid.com/bysauthapi/" + path, {
        method: "POST",
        signal: controller.signal,
        headers: {
            ...(user ? { Authorization: "Bearer " + await user.getIdToken() } : {}),
            "Content-Type": "application/json"
        },
        body: JSON.stringify(body)
    });
    if (!response.ok) {
        const error = new Error(String(response.status));
        error.status = response.status;
        throw error;
    }
    return await response.json().catch(() => ({}));
    } finally { clearTimeout(timer); }
}

export const account = {
    get user() { return auth.currentUser; },
    observe: callback => auth.onAuthStateChanged(callback),
    signInSocial(provider) {
        if (provider !== "google") throw new Error("Unsupported provider");
        const oauth = new GoogleAuthProvider();
        oauth.setCustomParameters({ prompt: "select_account" });
        auth.languageCode = document.documentElement.lang || "en";
        if (location.hostname === app.options.authDomain) return signInWithRedirect(auth, oauth);
        return signInWithPopup(auth, oauth);
    },
    signInNative(provider, payload) {
        let credential;
        if (provider === "google" && payload.idToken) credential = GoogleAuthProvider.credential(payload.idToken);
        else throw new Error("Missing provider credential");
        return signInWithCredential(auth, credential);
    },
    resumeRedirect: () => getRedirectResult(auth),
    resetPassword(email) {
        auth.languageCode = document.documentElement.lang || "en";
        return sendPasswordResetEmail(auth, email);
    },
    register: (email, password) => createUserWithEmailAndPassword(auth, email, password),
    sendVerification: (email, challengeId, login) => verificationRequest("send", { email, challengeId, login, useExistingAccount: !login }),
    verifyCode: (email, code, challengeId, login) => verificationRequest("verify", { email, code, challengeId, login }),
    signInWithPassword: (email, password) => signInWithEmailAndPassword(auth, email, password),
    signIn: token => signInWithCustomToken(auth, token),
    signOut: () => signOut(auth),
    sendAddressVerification(user, language) {
        auth.languageCode = language;
        return sendEmailVerification(user);
    },
    async refreshAddressVerification(user) {
        await reload(user);
        if (user.emailVerified) await user.getIdToken(true);
        return user.emailVerified;
    },
    async activate(user, registrationToken) {
        await verificationRequest("activate", { registrationToken }, user);
        await reload(user);
        await user.getIdToken(true);
    },
    notifyRegistration: (user, notice) => verificationRequest("notify-registration", notice, user),
    async deleteAccount(user, confirmation) {
        const result = await verificationRequest("delete-account", { confirmation }, user);
        if (result.deleted !== true) throw new Error("Account deletion was not confirmed.");
        await signOut(auth);
    },
    async read(user) {
        return (await getDoc(profileDoc(user))).data() || {};
    },
    watchProfile: (user, next) => onSnapshot(profileDoc(user), snap => next(snap.data())),
    async write(user, profile, createOnly = false) {
        return runTransaction(db, async tx => {
            const ref = profileDoc(user);
            const old = (await tx.get(ref)).data();
            if (createOnly && old?.role) throw new Error("Profile already exists");
            const result = { ...profile };
            delete result.accountCode;
            delete result.consultantCode;
            delete result.discountRate;
            delete result.sequenceNumber;
            delete result.registeredAt;
            if (!old) result.registeredAt=serverTimestamp();
            else if (Object.hasOwn(old,"registeredAt")) result.registeredAt=old.registeredAt;
            if (old?.accountCode || old?.consultantCode) {
                if (old.accountCode) result.accountCode = old.accountCode;
                if (old.consultantCode) result.consultantCode = old.consultantCode;
                if (old.sequenceNumber !== undefined) result.sequenceNumber = old.sequenceNumber;
                if (old.discountRate !== undefined) result.discountRate = old.discountRate;
            } else {
                const section = codeSection(result), prefix = codePrefix(section);
                const counter = doc(db, "registrationSequences", section);
                const state = (await tx.get(counter)).data();
                const serial = (state?.last ?? 99999) + 1;
                if (serial > 999999) throw new Error("Registration codes exhausted");
                const code = prefix + serial + result.country;
                const claim = doc(db, "consultantCodeClaims", code);
                if ((await tx.get(claim)).exists()) throw new Error("Code already reserved; contact administrator.");
                result.accountCode = code;
                result.sequenceNumber = serial;
                if (result.role === "consultant") result.consultantCode = code;
                tx.set(counter, { last: serial, uid: user.uid });
                tx.set(claim, { uid: user.uid });
                if (result.role === "consultant") tx.set(doc(db, "consultantCodes", user.uid), { code });
            }
            tx.set(ref, result);
            return result;
        });
    }
};

const orders = collection(db, "orders");
const overrides = collection(db, "productOverrides");
const announcement = doc(db, "storeSettings", "announcement");
const offerDraft=doc(db,"storeSettings","weekendOfferDraft");
const discountDraft=doc(db,"storeSettings","consultantDiscountDraft");
const paymentSettings=doc(db,"storeSettings","paymentSettings");
const documents = snapshot => snapshot.docs.map(item => ({ ...item.data(), id: item.id }));

export const storeData = {
    watchAdmin: (uid, next, error) => onSnapshot(doc(db, "admins", uid), { includeMetadataChanges: true }, item => {
        if (!item.metadata.fromCache) next(item.data()?.active === true);
    }, error),
    readProducts: async () => documents(await getDocsFromServer(overrides)),
    watchProducts: (next, error) => onSnapshot(overrides, snapshot => next(documents(snapshot)), error),
    watchAnnouncement: (next, error) => onSnapshot(announcement, item => { if (item.exists()) next(item.data().text || ""); }, error),
    saveAnnouncement: text => setDoc(announcement, { text }),
    readOfferDraft: async()=> (await getDocFromServer(offerDraft)).data()||null,
    saveOfferDraft: policy=>setDoc(offerDraft,policy),
    readDiscountDraft: async()=> (await getDocFromServer(discountDraft)).data()||null,
    saveDiscountDraft: policy=>setDoc(discountDraft,policy),
    readPaymentSettings: async()=> (await getDocFromServer(paymentSettings)).data()||null,
    savePaymentSettings: policy=>setDoc(paymentSettings,policy),
    onlinePaymentAvailability: async data=>{const user=auth.currentUser;if(!user)throw new Error("Sign in");return verificationRequest("payments-v1/availability",data,user);},
    onlinePaymentStatus: async data=>{const user=auth.currentUser;if(!user)throw new Error("Sign in");return verificationRequest("payments-v1/status",data,user);},
    startOnlinePayment: async data=>{const user=auth.currentUser;if(!user)throw new Error("Sign in");return verificationRequest("payments-v1/start",data,user);},
    saveProductPrices: (id,values,fallback)=>runTransaction(db,async tx=>{
        const ref=doc(overrides,id),snap=await tx.get(ref);
        const current=snap.data()||{};
        tx.set(ref,{...values,...(typeof current.image==="string"?{}:{image:fallback.image}),...(typeof current.description==="string"?{}:{description:fallback.description})},{merge:true});
    }),
    saveProductDetails: (id,values,fallback)=>runTransaction(db,async tx=>{
        const ref=doc(overrides,id),snap=await tx.get(ref),current=snap.data()||{};
        tx.set(ref,{...values,...(current.prices?{}:{prices:fallback.prices}),...(current.oldPrices||current.prices?{}:{oldPrices:fallback.oldPrices})},{merge:true});
    }),
    saveProduct: (id, values, create = false) => setDoc(doc(overrides, id), {
        ...values, ...(create ? { createdAt: serverTimestamp() } : {})
    }, { merge: true }),
    watchPricing: (next,error) => {const a=onSnapshot(discountDraft,x=>next(x.data()||null,undefined),error);const b=onSnapshot(offerDraft,x=>next(undefined,x.data()||null),error);return ()=>{a();b();};},
    quoteOrder: async data=>{const user=auth.currentUser;if(!user)throw new Error("Sign in");return verificationRequest("orders-v3/quote",data,user);},
    saveOrder: async data => {
        const user = auth.currentUser;
        if (!user) throw new Error("Sign in to save an order.");
        const result = await verificationRequest("orders-v3", data, user);
        try {
            const notice = await verificationRequest("notify-order", { orderId: result.id }, user);
            return { ...result, notificationSent: notice.sent === true };
        } catch {
            return { ...result, notificationSent: false };
        }
    },
    listOrders: async (start, end) => documents(await getDocsFromServer(query(orders,
        where("createdAt", ">=", start), where("createdAt", "<", end), orderBy("createdAt", "desc")))),
    updateOrder: (id, status, uid) => updateDoc(doc(orders, id), { status, statusBy: uid, statusAt: serverTimestamp() }),
    async listProfiles() {
        const [profiles, codes] = await Promise.all([
            getDocsFromServer(collection(db, "profiles")), getDocsFromServer(collection(db, "consultantCodes"))
        ]);
        const codeById = new Map(documents(codes).map(item => [item.id, item.code]));
        return documents(profiles).map(item => ({ ...item, code: item.accountCode || item.consultantCode || codeById.get(item.id) || "" }));
    },
    async saveCode(uid, code) {
        return runTransaction(db, async tx => {
            const ref = doc(db, "profiles", uid);
            const profile = (await tx.get(ref)).data();
            if (!profile) throw new Error("Account not found");
            const section = codeSection(profile), prefix = codePrefix(section);
            code = code.toUpperCase();
            const match = code.match(new RegExp("^" + prefix + "([0-9]{6})" + profile.country + "$"));
            if (profile.role === "consultant" && code === profile.consultantCode && !profile.accountCode && (!match || Number(match[1]) < 100000)) {
                return;
            }
            if (!match || Number(match[1]) < 100000) throw new Error("Use the required prefix, six digits 100000–999999 and registered country.");
            const claim = doc(db, "consultantCodeClaims", code);
            const reservation = (await tx.get(claim)).data();
            if (reservation && reservation.uid !== uid) throw new Error("Code already in use");
            const counter = doc(db, "registrationSequences", section);
            const state = (await tx.get(counter)).data();
            const serial = Number(match[1]);
            if (!reservation) tx.set(claim, { uid });
            if (serial > (state?.last ?? 99999)) tx.set(counter, { last: serial, uid });
            tx.update(ref, { accountCode: code, sequenceNumber: serial, ...(profile.role === "consultant" ? { consultantCode: code } : {}) });
            if (profile.role === "consultant") tx.set(doc(db, "consultantCodes", uid), { code });
        });
    }
};
