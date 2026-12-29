import { initializeApp } from "https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js";
import {
    getAuth, GoogleAuthProvider, FacebookAuthProvider, OAuthProvider, signInWithCredential, signInWithPopup, signInWithRedirect, getRedirectResult, sendPasswordResetEmail, createUserWithEmailAndPassword, reload, signInWithEmailAndPassword, signInWithCustomToken, signOut, sendEmailVerification
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js";
import { getFirestore, doc, getDoc, setDoc, collection, getDocsFromServer, onSnapshot, query, where, orderBy, limit, serverTimestamp, updateDoc, runTransaction } from "https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js";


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
// All secure rewards and payment actions now use the existing ASP.NET API.
// Firebase Spark remains responsible for authentication, live catalog, and storage.
const marketRequest = async (action, data = {}) => {
    const user = auth.currentUser;
    if (!user) throw new Error("Sign in to continue.");
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 30000);
    try {
        const token = await user.getIdToken();
        const res = await fetch("https://almstafid.com/bysauthapi/market", {
            method: "POST",
            headers: { Authorization: "Bearer " + token, "Content-Type": "application/json" },
            signal: controller.signal,
            body: JSON.stringify({ ...data, action })
        });
        const value = await res.json().catch(() => ({}));
        if (!res.ok) {
            const error = new Error(typeof value.message === "string" ? value.message :
                res.status === 404 ? "The new market service is not published yet." :
                "Unable to complete the request (" + res.status + ").");
            error.status = res.status; throw error;
        }
        return value;
    } finally { clearTimeout(timer); }
};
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
    signInSocial(provider) {
        if (!["google", "facebook"].includes(provider)) throw new Error("Unsupported provider");
        const oauth = provider === "google" ? new GoogleAuthProvider() : new FacebookAuthProvider();
        if (provider === "google") oauth.setCustomParameters({ prompt: "select_account" });
        else oauth.addScope("email");
        auth.languageCode = document.documentElement.lang || "en";
        if (location.hostname === app.options.authDomain) return signInWithRedirect(auth, oauth);
        return signInWithPopup(auth, oauth);
    },
    signInNative(provider, payload) {
        let credential;
        if (provider === "google" && payload.idToken) credential = GoogleAuthProvider.credential(payload.idToken);
        else if (provider === "facebook" && payload.idToken && payload.rawNonce)
            credential = new OAuthProvider("facebook.com").credential({idToken: payload.idToken, rawNonce: payload.rawNonce});
        else if (provider === "facebook" && payload.accessToken) credential = FacebookAuthProvider.credential(payload.accessToken);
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
    async write(user, profile) {
        const first = !(await getDoc(profileDoc(user))).exists();
        const stamp = async () => { if(first) {try {await setDoc(doc(db,"bysRegistrationDates",user.uid),{createdAt:serverTimestamp()});} catch(e){console.warn("Registration timestamp unavailable",e.code);}} };
        if (profile.role !== "consultant" || !profile.consultantCode) {await setDoc(profileDoc(user), profile);await stamp();return;}
        const codeRef = doc(db, "consultantCodes", user.uid);
        const claim = doc(db, "consultantCodeClaims", profile.consultantCode);
        await runTransaction(db, async tx => {
            const [reservation, current] = await Promise.all([tx.get(claim), tx.get(codeRef)]);
            if ((reservation.exists() && reservation.data().uid !== user.uid) || (current.exists() && current.data().code !== profile.consultantCode)) {
                throw new Error("Consultant code already in use");
            }
            if (!reservation.exists()) tx.set(claim, { uid: user.uid });
            if (!current.exists()) tx.set(codeRef, { code: profile.consultantCode });
            tx.set(profileDoc(user), profile);
        });
        await stamp();
    }
};

const orders = collection(db, "orders");
const overrides = collection(db, "productOverrides");
const announcement = doc(db, "storeSettings", "announcement");
const documents = snapshot => snapshot.docs.map(item => ({ ...item.data(), id: item.id }));

// Operations console: new documents are separate from financial records and existing market data.
const opsRef = (bucket, id) => doc(db, bucket, id);
const opsList = async bucket => documents(await getDocsFromServer(collection(db,bucket)));
export const controlData = {
    access: async uid => {
        const [a,b,c] = await Promise.all([getDoc(opsRef("admins",uid)),getDoc(opsRef("bysReportGrants",uid)),getDoc(opsRef("bysStaffGrants",uid))]);
        return { full:a.data()?.active===true, grant:b.data()||null, staff:c.data()||null };
    },
    get: async (bucket,id) => (await getDoc(opsRef(bucket,id))).data()||null,
    list: opsList,
    watch: (bucket,id,next,error) => onSnapshot(opsRef(bucket,id),s=>next(s.data()||null),error),
    save: async (bucket,id,data) => {
        if (!auth.currentUser) throw new Error("Sign in");
        const uid=auth.currentUser.uid;
        return runTransaction(db,async tx=>{
            const ref=opsRef(bucket,id), old=await tx.get(ref);
            tx.set(ref,{...data,updatedAt:serverTimestamp(),updatedBy:uid},{merge:true});
            // The audit records metadata only, avoiding a second copy of private fields.
            tx.set(doc(collection(db,"bysControlAudit")),{bucket,target:id,operation:old.exists()?"update":"create",actor:uid,at:serverTimestamp()});
        });
    },
    countryOrders: async (country,start,end) => documents(await getDocsFromServer(query(orders,where("country","==",country),where("createdAt",">=",start),where("createdAt","<",end),orderBy("createdAt","desc")))),
    ownOrders: async (uid,start,end) => documents(await getDocsFromServer(query(orders,
        where("customerUid","==",uid),where("createdAt",">=",start),where("createdAt","<",end),orderBy("createdAt","desc")))),
    registrationDates: () => opsList("bysRegistrationDates"),
    redemptions: () => opsList("redemptions"),
    rewardAudit: () => opsList("rewardAudit"),
    timestamp: serverTimestamp,
};
export const storeData = {
    market: marketRequest,
    watchRoleProducts: (country,role,next,error) => onSnapshot(collection(db,"markets",country,"roleProducts",role,"items"),{includeMetadataChanges:true},s=>{if(!s.metadata.fromCache)next(Object.fromEntries(s.docs.map(d=>[d.id,d.data()])));},error),
    watchMarket: (country,next,error) => {
        const marketDoc=doc(db,"markets",country);
        let config=null, products={}, loaded=[false,false];
        const emit=()=>{ if(loaded.every(Boolean)) next({config, products}); };
        const a=onSnapshot(marketDoc,{includeMetadataChanges:true},s=>{if(s.metadata.fromCache)return;config=s.data()||null;loaded[0]=true;emit();},error);
        const b=onSnapshot(collection(marketDoc,"products"),{includeMetadataChanges:true},s=>{if(s.metadata.fromCache)return;products=Object.fromEntries(s.docs.map(d=>[d.id,d.data()]));loaded[1]=true;emit();},error);
        return ()=>{a();b();};
    },
    watchAlerts: (next,error) => onSnapshot(query(collection(db,"adminAlerts"),orderBy("createdAt","desc"),limit(100)),s=>next(documents(s)),error),
    notifyTransfer: async (orderId,attempt=0) => {
        try {const result=await verificationRequest("notify-order",{orderId,attempt},auth.currentUser);return result.sent===true;} catch {return false;}
    },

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
        const result = await verificationRequest("orders", data, user);
        try {
            const notice = await verificationRequest("notify-order", { orderId: result.id }, user);
            return { ...result, notificationSent: notice.sent === true };
        } catch {
            return { ...result, notificationSent: false };
        }
    },
    listOrders: async (start, end) => documents(await getDocsFromServer(query(orders,
        where("createdAt", ">=", start), where("createdAt", "<", end), orderBy("createdAt", "desc")))),
    updateOrder: (id, status, uid) => marketRequest("adminStatus",{orderId:id,status,restockConfirmed:status==="cancelled"&&confirm(({ar:"هل المنتجات عادت فعلياً إلى المخزون بحالة صالحة للبيع؟ موافق = نعم، إلغاء = لا.",en:"Have the products physically returned in saleable condition? OK = yes, Cancel = no.",de:"Ist die Ware verkaufsfähig zurückgekommen? OK = ja, Abbrechen = nein."})[document.documentElement.lang]||"Restock returned items?")}),
    async listProfiles() {
        const [profiles, codes] = await Promise.all([
            getDocsFromServer(collection(db, "profiles")), getDocsFromServer(collection(db, "consultantCodes"))
        ]);
        const codeById = new Map(documents(codes).map(item => [item.id, item.code]));
        return documents(profiles).map(item => ({ ...item, code: item.consultantCode || codeById.get(item.id) || "" }));
    },
    saveCode: (uid, code) => setDoc(doc(db, "consultantCodes", uid), { code })
};
