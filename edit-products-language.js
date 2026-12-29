(() => {
    const strings = {
        language: ["Language", "Sprache"],
        title: ["Product editor", "Produkteditor"],
        intro: ["Sign in to manage the BYS product catalog.", "Melden Sie sich an, um den BYS-Produktkatalog zu verwalten."],
        email: ["Email address", "E-Mail-Adresse"],
        password: ["Password", "Passwort"],
        show: ["Show", "Anzeigen"],
        hide: ["Hide", "Ausblenden"],
        showPassword: ["Show password", "Passwort anzeigen"],
        hidePassword: ["Hide password", "Passwort ausblenden"],
        signIn: ["Sign in", "Anmelden"],
        signOut: ["Sign out", "Abmelden"],
        details: ["Product details", "Produktdetails"],
        view: ["Open store", "Shop öffnen"],
        addProduct: ["Add product", "Produkt hinzufügen"],
        newProduct: ["New product", "Neues Produkt"],
        chooseCategory: ["Select a category", "Kategorie auswählen"],
        name: ["Product name", "Produktname"],
        code: ["Product code", "Artikelcode"],
        brand: ["Brand", "Marke"],
        category: ["Category", "Kategorie"],
        unit: ["Size or unit", "Größe oder Einheit"],
        missingProduct: ["This product is no longer available. Choose another product.", "Dieses Produkt ist nicht mehr verfügbar. Wählen Sie ein anderes Produkt."],
        currentPrice: ["Current price", "Aktueller Preis"],
        oldPrice: ["Old price (optional)", "Alter Preis (optional)"],
        invalidOldPrice: ["Old price must be higher than the current price.", "Der alte Preis muss höher als der aktuelle Preis sein."],
        invalidPrice: ["Enter a valid price or leave the field blank.", "Geben Sie einen gültigen Preis ein oder lassen Sie das Feld leer."],
        detailsError: ["Enter a product name and brand.", "Geben Sie einen Produktnamen und eine Marke ein."],
        product: ["Product", "Produkt"],
        priceNote: ["Leave the price blank if the product is unavailable in that market.", "Lassen Sie den Preis leer, wenn das Produkt in diesem Land nicht verfügbar ist."],
        description: ["Description", "Beschreibung"],
        upload: ["Upload photo", "Foto hochladen"],
        resetPhoto: ["Restore original photo", "Originalfoto wiederherstellen"],
        photoAlt: ["Product image", "Produktbild"],
        save: ["Save product", "Produkt speichern"],
        saving: ["Saving…", "Wird gespeichert…"],
        saved: ["Product saved.", "Produkt gespeichert."],
        saveError: ["Could not save the product. Check your connection and permissions.", "Das Produkt konnte nicht gespeichert werden. Prüfen Sie Verbindung und Berechtigungen."],
        photoError: ["Could not process the photo. Try another JPEG, PNG or WebP file.", "Das Foto konnte nicht verarbeitet werden. Versuchen Sie eine andere JPEG-, PNG- oder WebP-Datei."],
        connecting: ["Connecting…", "Verbindung wird hergestellt…"],
        loadingError: ["The editor could not start. Check your connection and reload the page.", "Der Editor konnte nicht gestartet werden. Prüfen Sie die Verbindung und laden Sie die Seite neu."],
        signingIn: ["Signing in…", "Anmeldung läuft…"],
        checking: ["Checking administrator access…", "Administratorzugriff wird geprüft…"],
        loadingProducts: ["Loading products…", "Produkte werden geladen…"],
        verifyEmail: ["Verify the administrator email to continue.", "Bestätigen Sie die Administrator-E-Mail, um fortzufahren."],
        sendVerification: ["Send verification email", "Bestätigungs-E-Mail senden"],
        checkVerification: ["I verified my email", "Ich habe meine E-Mail bestätigt"],
        sendingVerification: ["Sending the verification email…", "Die Bestätigungs-E-Mail wird gesendet…"],
        verificationSent: ["Open the link in your inbox, then select “I verified my email”. Check Spam if the email is missing.", "Öffnen Sie den Link in Ihrem Posteingang und wählen Sie dann „Ich habe meine E-Mail bestätigt“. Prüfen Sie auch den Spam-Ordner."],
        checkingVerification: ["Checking email verification…", "E-Mail-Bestätigung wird geprüft…"],
        verificationIncomplete: ["The email is not verified yet. Open the link in the verification email, then try again.", "Die E-Mail-Adresse ist noch nicht bestätigt. Öffnen Sie den Bestätigungslink und versuchen Sie es erneut."],
        verificationError: ["Could not complete email verification. Try again.", "Die E-Mail-Bestätigung konnte nicht abgeschlossen werden. Versuchen Sie es erneut."],
        noAccess: ["Administrator access is inactive for this account.", "Der Administratorzugriff ist für dieses Konto deaktiviert."],
        accessError: ["Could not check administrator access. Verify the Firestore permissions or reload to retry.", "Der Administratorzugriff konnte nicht geprüft werden. Prüfen Sie die Firestore-Berechtigungen oder laden Sie die Seite neu."],
        productsError: ["Could not load products from Firestore. Reload to retry.", "Die Produkte konnten nicht aus Firestore geladen werden. Laden Sie die Seite neu."],
        invalid: ["The email or password is incorrect.", "Die E-Mail-Adresse oder das Passwort ist falsch."],
        disabled: ["This account is disabled.", "Dieses Konto ist deaktiviert."],
        provider: ["Email and password sign-in is disabled in Firebase Authentication.", "Die Anmeldung mit E-Mail und Passwort ist in Firebase Authentication deaktiviert."],
        throttled: ["Too many attempts. Try again later.", "Zu viele Versuche. Versuchen Sie es später erneut."],
        network: ["Could not reach Firebase. Check your connection and try again.", "Firebase ist nicht erreichbar. Prüfen Sie Ihre Verbindung und versuchen Sie es erneut."],
        signInError: ["Sign-in failed. Try again.", "Die Anmeldung ist fehlgeschlagen. Versuchen Sie es erneut."],
        signOutError: ["Sign-out failed. Try again.", "Die Abmeldung ist fehlgeschlagen. Versuchen Sie es erneut."],
        retry: ["Reload page", "Seite neu laden"]
    };
    const password = document.getElementById("editorPassword");
    const toggle = document.getElementById("togglePassword");
    const status = document.getElementById("editorStatus");
    const reload = document.getElementById("editorReload");
    const languages = document.querySelectorAll("[data-language]");
    let language = "en";
    try { language = localStorage.getItem("bys-product-editor-language") === "de" ? "de" : "en"; } catch {}
    const t = key => strings[key]?.[language === "de" ? 1 : 0] ?? "";
    function render() {
        document.documentElement.lang = language;
        document.dispatchEvent(new Event("bys-language-change"));
        document.title = t("title") + " | BYS Cosmetics";
        document.querySelectorAll("[data-text]").forEach(node => { node.textContent = t(node.dataset.text); });
        document.querySelectorAll("[data-label]").forEach(node => node.setAttribute("aria-label", t(node.dataset.label)));
        document.querySelectorAll("[data-alt]").forEach(node => { node.alt = t(node.dataset.alt); });
        languages.forEach(button => button.setAttribute("aria-pressed", String(button.dataset.language === language)));
        document.getElementById("adminProductForm").dispatchEvent(new Event("bys-editor-language"));
        const countries = new Intl.DisplayNames([language], { type: "region" });
        document.querySelectorAll("[data-price-region]").forEach(node => {
            node.textContent = countries.of(node.dataset.priceRegion) + " (" + node.dataset.currency + ")";
        });
    }
    window.bysEditorLocale = {
        t, render,
        status(key, retry = false, code = "") {
            status.dataset.text = key;
            status.textContent = t(key);
            if (code) {
                status.removeAttribute("data-text");
                status.dataset.errorKey = key;
                status.dataset.errorCode = code;
                status.textContent += " (" + code + ")";
            } else {
                delete status.dataset.errorKey;
                delete status.dataset.errorCode;
            }
            reload.hidden = !retry;
        }
    };
    languages.forEach(button => button.addEventListener("click", () => {
        language = button.dataset.language;
        try { localStorage.setItem("bys-product-editor-language", language); } catch {}
        render();
        if (status.dataset.errorKey) {
            status.textContent = t(status.dataset.errorKey) + " (" + status.dataset.errorCode + ")";
        }
    }));
    toggle.addEventListener("click", () => {
        const reveal = password.type === "password";
        password.type = reveal ? "text" : "password";
        toggle.dataset.text = reveal ? "hide" : "show";
        toggle.dataset.label = reveal ? "hidePassword" : "showPassword";
        render();
    });
    reload.addEventListener("click", () => location.reload());
    const locale = window.bysEditorLocale;
    locale.status("connecting");
    render();
    const startup = setTimeout(() => locale.status("loadingError", true), 20000);
    import("./edit-products.js?v=native-auth1").catch(() => {
        clearTimeout(startup);
        locale.status("loadingError", true);
    });
    window.addEventListener("bys-editor-ready", () => clearTimeout(startup), { once: true });
})();
