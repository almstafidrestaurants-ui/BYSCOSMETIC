import { initializeApp } from "https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js";
import {
    getAuth, RecaptchaVerifier, signInWithPhoneNumber, createUserWithEmailAndPassword, reload, signInWithEmailAndPassword, signInWithCustomToken, signOut, sendEmailVerification
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js";
import { getFirestore, doc, getDoc, setDoc, collection, getDocsFromServer, onSnapshot, query, where, orderBy, serverTimestamp, updateDoc } from "https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js";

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

async function verificationRequest(path, body, user) {
    const response = await fetch("https://almstafid.com/bysauthapi/" + path, {
        method: "POST",
        signal: AbortSignal.timeout(25000),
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
    return response.json().catch(() => ({}));
}

export const account = {
    get user() { return auth.currentUser; },
    observe: callback => auth.onAuthStateChanged(callback),
    async sendSms(phone) {
        const verifier = new RecaptchaVerifier(auth, "phoneRecaptcha", { size: "invisible" });
        try { return await signInWithPhoneNumber(auth, phone, verifier); }
        finally { verifier.clear(); document.getElementById("phoneRecaptcha").replaceChildren(); }
    },
    sendWhatsApp: (phone, challengeId, login) => verificationRequest("phone/send", { phone, challengeId, login, channel: "whatsapp" }),
    verifyWhatsApp: (phone, code, challengeId, login) => verificationRequest("phone/verify", { phone, code, challengeId, login, channel: "whatsapp" }),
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
    write: (user, profile) => setDoc(profileDoc(user), profile)
};

const orders = collection(db, "orders");
const overrides = collection(db, "productOverrides");
const announcement = doc(db, "storeSettings", "announcement");
const documents = snapshot => snapshot.docs.map(item => ({ ...item.data(), id: item.id }));

export const storeData = {
    watchAdmin: (uid, next, error) => onSnapshot(doc(db, "admins", uid), { includeMetadataChanges: true }, item => {
        if (!item.metadata.fromCache) next(item.data()?.active === true);
    }, error),
    readProducts: async () => documents(await getDocsFromServer(overrides)),
    watchProducts: (next, error) => onSnapshot(overrides, snapshot => next(documents(snapshot)), error),
    watchAnnouncement: (next, error) => onSnapshot(announcement, item => { if (item.exists()) next(item.data().text || ""); }, error),
    saveAnnouncement: text => setDoc(announcement, { text }),
    saveProduct: (id, values, create = false) => setDoc(doc(overrides, id), {
        ...values, ...(create ? { createdAt: serverTimestamp() } : {})
    }, { merge: true }),
    saveOrder: async data => {
        const user = auth.currentUser;
        if (!user) throw new Error("Sign in to save an order.");
        return verificationRequest("orders", data, user);
    },
    listOrders: async (start, end) => documents(await getDocsFromServer(query(orders,
        where("createdAt", ">=", start), where("createdAt", "<", end), orderBy("createdAt", "desc")))),
    updateOrder: (id, status, uid) => updateDoc(doc(orders, id), { status, statusBy: uid, statusAt: serverTimestamp() }),
    async listProfiles() {
        const [profiles, codes] = await Promise.all([
            getDocsFromServer(collection(db, "profiles")), getDocsFromServer(collection(db, "consultantCodes"))
        ]);
        const codeById = new Map(documents(codes).map(item => [item.id, item.code]));
        return documents(profiles).map(item => ({ ...item, code: codeById.get(item.id) || "" }));
    },
    saveCode: (uid, code) => setDoc(doc(db, "consultantCodes", uid), { code })
};
