(() => {
    const labels = new Map(`
Executive Director|مدير تنفيذي|Geschäftsführer
Extra offer / Black Friday|العرض الإضافي / Black Friday|Zusatzangebot / Black Friday
Offer scope|نطاق العرض|Angebotsumfang
All products|جميع المنتجات|Alle Produkte
Selected products|المنتجات المحددة|Ausgewählte Produkte
Search products|البحث عن المنتجات|Produkte suchen
Select visible products|تحديد المنتجات الظاهرة|Sichtbare Produkte auswählen
Clear selection|إلغاء التحديد|Auswahl löschen
Extra discount applies after existing discounts, only to eligible products. Active offer products appear in Black Friday. Dates use Beirut time.|يطبق الحسم الإضافي بعد الحسومات الحالية على المنتجات المشمولة فقط. تظهر منتجات العرض الفعّال في Black Friday. التواريخ بتوقيت بيروت.|Der Zusatzrabatt gilt nach bestehenden Rabatten nur für berechtigte Produkte. Aktive Angebote erscheinen in Black Friday. Datumsangaben in Beiruter Zeit.
Enter valid offer dates, percentage and product selection.|أدخل تواريخ ونسبة عرض صحيحة وحدد المنتجات المطلوبة.|Gültige Angebotsdaten, Prozentsatz und Produktauswahl eingeben.

Checking payment status…|جارٍ التحقق من حالة الدفع…|Zahlungsstatus wird geprüft…
Check payment status again|إعادة التحقق من حالة الدفع|Zahlungsstatus erneut prüfen
Payment confirmed by the server.|تم تأكيد الدفع من الخادم.|Zahlung vom Server bestätigt.
Payment was not completed. Your cart has been kept.|لم تكتمل عملية الدفع. تم الاحتفاظ بسلة مشترياتكم.|Die Zahlung wurde nicht abgeschlossen. Ihr Warenkorb bleibt erhalten.
Prices changed. Review the invoice again.|تغيّرت الأسعار أو الحسومات. أعد معاينة الفاتورة.|Preise geändert. Bitte die Bestellung erneut prüfen.
Online payments|الدفع الإلكتروني|Online-Zahlungen
Enable Visa / Mastercard (Revolut)|تفعيل Visa / Mastercard عبر Revolut|Visa / Mastercard (Revolut) aktivieren
Enable PayPal|تفعيل PayPal|PayPal aktivieren
These switches request activation only. The payment server must also be ready for the country and currency.|هذه الخيارات تطلب التفعيل فقط. يجب أن يكون خادم الدفع جاهزاً أيضاً للدولة والعملة.|Diese Schalter fordern nur die Aktivierung an. Der Zahlungsserver muss für Land und Währung bereit sein.
Save payment settings|حفظ إعدادات الدفع|Zahlungseinstellungen speichern
Loading payment settings…|جارٍ تحميل إعدادات الدفع…|Zahlungseinstellungen werden geladen…
Could not load payment settings.|تعذّر تحميل إعدادات الدفع.|Zahlungseinstellungen konnten nicht geladen werden.
Could not save payment settings.|تعذّر حفظ إعدادات الدفع.|Zahlungseinstellungen konnten nicht gespeichert werden.
Payment settings saved. Server activation is still required.|تم حفظ إعدادات الدفع. لا يزال تفعيل خادم الدفع مطلوباً.|Zahlungseinstellungen gespeichert. Serveraktivierung weiterhin erforderlich.
Check payment availability|التحقق من توفر الدفع|Verfügbarkeit der Zahlung prüfen
Pay by card|الدفع بالبطاقة المصرفية|Mit Karte bezahlen
Pay with PayPal|الدفع عبر PayPal|Mit PayPal bezahlen
Checking payment availability…|جارٍ التحقق من توفر الدفع…|Zahlungsverfügbarkeit wird geprüft…
Online payment is currently unavailable. Please try again later or contact BYS Cosmetics support. Thank you.|خدمة الدفع الإلكتروني غير متاحة حالياً. يرجى إعادة المحاولة لاحقاً أو التواصل مع خدمة عملاء BYS Cosmetics. شكراً لكم.|Die Online-Zahlung ist derzeit nicht verfügbar. Bitte versuchen Sie es später erneut oder kontaktieren Sie den BYS Cosmetics Kundendienst. Vielen Dank.
If your bank declines your card, please contact your bank to confirm that online and, if necessary, international payments are enabled. Thank you.|إذا رفض المصرف بطاقتكم، يرجى التواصل مع المسؤول عن حسابكم المصرفي للتأكد من تفعيل الدفع الإلكتروني والدولي عند الحاجة. شكراً لكم.|Wenn Ihre Bank die Karte ablehnt, wenden Sie sich bitte an Ihre Bank, um Online- und gegebenenfalls Auslandszahlungen freischalten zu lassen. Vielen Dank.
If PayPal declines your payment, please check your PayPal account or contact PayPal support. Thank you.|إذا رفض PayPal عملية الدفع، يرجى التحقق من حسابكم أو التواصل مع دعم PayPal. شكراً لكم.|Wenn PayPal die Zahlung ablehnt, prüfen Sie bitte Ihr PayPal-Konto oder kontaktieren Sie den PayPal-Support. Vielen Dank.
Continue to secure payment|المتابعة إلى الدفع الآمن|Weiter zur sicheren Zahlung
Preparing secure payment…|جارٍ تجهيز الدفع الآمن…|Sichere Zahlung wird vorbereitet…
Contact BYS Cosmetics support|التواصل مع خدمة عملاء BYS Cosmetics|BYS Cosmetics Kundendienst kontaktieren
Payment was not confirmed. Please contact support before paying again.|لم يتم تأكيد الدفع. يرجى التواصل مع الدعم قبل إعادة الدفع.|Die Zahlung wurde nicht bestätigt. Bitte kontaktieren Sie den Support, bevor Sie erneut bezahlen.
Special discounts for non-customer accounts; all products. USD thresholds. Extra offers apply afterwards.|حسومات خاصة لكل الحسابات عدا الزبون العادي، لكل المنتجات. الحدود بالدولار ويطبق العرض الإضافي بعدها.|Sonderrabatte für alle Nicht-Kundenkonten und Produkte. USD-Grenzen, Zusatzangebote danach.
From (USD)|من مبلغ (دولار)|Von (USD)
To (USD)|إلى مبلغ (دولار)|Bis (USD)
Discount (%)|الحسم (%)|Rabatt (%)
Unlimited|بلا حد|Unbegrenzt
Save discounts|حفظ الحسومات|Rabatte speichern
Save offer|حفظ العرض|Angebot speichern
Requires the updated order server.|يتطلب تحديث خادم الطلبات.|Erfordert den aktualisierten Bestellserver.
Loading discounts…|جارٍ تحميل الحسومات…|Rabatte werden geladen…
Discounts saved.|تم حفظ الحسومات.|Rabatte gespeichert.
Offer saved.|تم حفظ العرض.|Angebot gespeichert.
Prices changed. Confirm new total?|تغير السعر. تأكيد المبلغ الجديد؟|Preise geändert. Neue Summe bestätigen?
New registrations|الحسابات المسجلة حديثاً|Neue Registrierungen
Extra offer|عرض إضافي|Zusatzangebot
Edit discounts|تعديل الحسومات|Rabatte bearbeiten
Edit prices|تعديل الأسعار|Preise bearbeiten
Edit product details|تعديل بيانات المنتج|Produktdetails bearbeiten
Save prices|حفظ الأسعار|Preise speichern
Consultant discount rules|قواعد حسم المستشار|Rabattregeln für Berater
Tier brands: Loofah, Mega, Jomeer, Lumera. Thresholds are in USD; other currencies keep the existing rule. Fixed brands: Magic Aura, Loreve, Medicube.|ماركات الحسم حسب الشرائح: Loofah وMega وJomeer وLumera. الحدود بالدولار؛ تبقى قاعدة العملات الأخرى كما هي. ماركات الحسم الثابت: Magic Aura وLoreve وMedicube.|Staffelmarken: Loofah, Mega, Jomeer, Lumera. Grenzen in USD; andere Währungen bleiben unverändert. Feste Rabatte: Magic Aura, Loreve, Medicube.
First tier maximum (USD)|الحد الأعلى للشريحة الأولى (دولار)|Obergrenze der ersten Stufe (USD)
First tier discount (%)|حسم الشريحة الأولى (%)|Rabatt der ersten Stufe (%)
Second tier maximum (USD)|الحد الأعلى للشريحة الثانية (دولار)|Obergrenze der zweiten Stufe (USD)
Second tier discount (%)|حسم الشريحة الثانية (%)|Rabatt der zweiten Stufe (%)
Above second threshold (%)|الحسم فوق الحد الثاني (%)|Rabatt oberhalb der zweiten Grenze (%)
Fixed brand discount (%)|حسم الماركات الثابت (%)|Fester Markenrabatt (%)
Save discount draft|حفظ مسودة الحسومات|Rabattentwurf speichern
Enter valid discount thresholds and percentages.|أدخل حدوداً ونسب حسم صحيحة.|Gültige Rabattgrenzen und Prozentsätze eingeben.
Loading discount draft…|جارٍ تحميل مسودة الحسومات…|Rabattentwurf wird geladen…
Could not load discount draft.|تعذّر تحميل مسودة الحسومات.|Rabattentwurf konnte nicht geladen werden.
Discount draft saved. Not live.|تم حفظ مسودة الحسومات، غير مفعّلة.|Rabattentwurf gespeichert, nicht aktiv.
Could not save discount draft.|تعذّر حفظ مسودة الحسومات.|Rabattentwurf konnte nicht gespeichert werden.
New registrations default to the last seven days, Beirut time. Accounts without a recorded registration date appear only in All accounts.|تعرض الحسابات الجديدة خلال آخر سبعة أيام افتراضياً بتوقيت بيروت. الحسابات دون تاريخ تسجيل تظهر في جميع الحسابات فقط.|Standardmäßig die letzten sieben Tage in Beiruter Zeit. Konten ohne Registrierungsdatum erscheinen nur unter Alle Konten.
Enter a valid date range.|أدخل نطاق تاريخ صحيحاً.|Gültigen Zeitraum eingeben.
Loading accounts…|جارٍ تحميل الحسابات…|Konten werden geladen…
Could not load accounts.|تعذّر تحميل الحسابات.|Konten konnten nicht geladen werden.

Refresh accounts|تحديث الحسابات|Konten aktualisieren
Other accounts|حسابات أخرى|Andere Konten
No accounts|لا توجد حسابات|Keine Konten
Name|الاسم|Name
Account code|كود الحساب|Kontocode
Registration date|تاريخ التسجيل|Registrierungsdatum
Name unavailable|الاسم غير متوفر|Name nicht verfügbar
Date unavailable|التاريخ غير متوفر|Datum nicht verfügbar
Extra offer on all products|عرض إضافي على جميع البضائع|Zusatzangebot auf alle Produkte
Schedule extra offer|جدولة عرض إضافي|Zusatzangebot planen
Extra discount (%)|الحسم الإضافي (%)|Zusatzrabatt (%)
Offer start date|تاريخ بدء العرض|Angebotsbeginn
Offer end date|تاريخ انتهاء العرض|Angebotsende
Extra discount is calculated after existing discounts. All products and account types. Dates include both days in Beirut time.|يحسب الحسم الإضافي بعد الحسومات الحالية لجميع البضائع وأنواع الحسابات. يشمل العرض اليومين بتوقيت بيروت.|Zusatzrabatt nach bestehenden Rabatten für alle Produkte und Kontotypen. Beide Tage zählen in Beiruter Zeit.
Save offer draft|حفظ مسودة العرض|Angebotsentwurf speichern
Draft only. Live invoices will not change until the order server is updated.|مسودة فقط، لا تتغير الفواتير حتى تحديث خادم الطلبات.|Nur Entwurf. Rechnungen bleiben bis zum Serverupdate unverändert.
Enter valid offer dates and percentage.|أدخل نسبة وتواريخ عرض صحيحة.|Gültigen Rabattsatz und Zeitraum eingeben.
Loading offer draft…|جارٍ تحميل مسودة العرض…|Angebotsentwurf wird geladen…
Could not load offer draft.|تعذّر تحميل مسودة العرض.|Angebotsentwurf konnte nicht geladen werden.
Offer draft saved. Not live.|تم حفظ مسودة العرض، غير مفعّلة.|Entwurf gespeichert, nicht aktiv.
Could not save offer draft.|تعذّر حفظ مسودة العرض.|Entwurf konnte nicht gespeichert werden.
Welcome to BYS Cosmetics|أهلًا بك في BYS Cosmetics|Willkommen bei BYS Cosmetics
Your beauty destination, wherever you are.|وجهتك للجمال أينما كنت.|Dein Ziel für Schönheit, wo immer du bist.
Select your country|اختر بلدك|Land auswählen
Price coming soon|السعر قريباً|Preis folgt
Price coming soon (EUR)|السعر باليورو قريباً (EUR)|Preis in Euro folgt (EUR)
Old price|السعر القديم|Alter Preis
Current price|السعر الحالي|Aktueller Preis
Search countries|البحث عن البلدان|Länder suchen
Name, country code or +961|الاسم أو رمز البلد أو +961|Name, Ländercode oder +961
Phone number|رقم الهاتف|Telefonnummer
Continue|متابعة|Weiter
Continue ›|متابعة ›|Weiter ›
Your details are saved on this device only. Phone verification is not enabled yet.|تُحفظ بيانات اختيار البلد على هذا الجهاز فقط. التحقق عبر الهاتف غير مفعّل.|Die Länderauswahl wird nur auf diesem Gerät gespeichert. Die Telefonverifizierung ist noch nicht aktiv.
How will you shop with us?|كيف ترغب في التسوق معنا؟|Wie möchtest du einkaufen?
Choose your account type to continue|اختر نوع حسابك للمتابعة|Wähle deinen Kontotyp, um fortzufahren
Customer|زبون|Kunde
Consultant|مستشار|Berater
Wholesale|تاجر|Großhandel
Manager|مدير|Manager
Shop your favorite beauty products|تسوّق منتجات الجمال المفضّلة لديك|Entdecke deine liebsten Beautyprodukte
Explore products as a beauty consultant|تصفّح المنتجات بصفتك مستشارًا|Entdecke Produkte als Beautyberater
You only need to choose once.|يكفي الاختيار مرة واحدة.|Du musst nur einmal auswählen.
Curated beauty for you|منتجات جمال مختارة لك|Ausgewählte Beautyprodukte für dich
Categories|الأقسام|Kategorien
View All|عرض الكل|Alle anzeigen
Fast Delivery|توصيل سريع|Schnelle Lieferung
100% Authentic Products|منتجات أصلية 100%|100 % Originalprodukte
Dedicated Customer Support|دعم مخصّص للعملاء|Persönlicher Kundenservice
Exclusive Offers & Discounts|عروض وخصومات حصرية|Exklusive Angebote und Rabatte
Shop by Your Needs|تسوّق حسب احتياجاتك|Nach Bedarf einkaufen
Find the perfect care for your beauty goals|اعثر على العناية المناسبة لأهدافك|Finde die passende Pflege für deine Ziele
Bestsellers|الأكثر مبيعًا|Bestseller
Shop by Brands|تسوّق حسب العلامة التجارية|Nach Marken einkaufen
New Arrivals|وصل حديثًا|Neu eingetroffen
Shop All|تسوّق الكل|Alle Produkte
Featured|مختارات|Empfohlen
Price: Low to High|السعر: من الأقل إلى الأعلى|Preis: aufsteigend
Price: High to Low|السعر: من الأعلى إلى الأقل|Preis: absteigend
Name: A to Z|الاسم: من أ إلى ي|Name: A bis Z
Our Brands|علاماتنا التجارية|Unsere Marken
My Favorites|مفضّلاتي|Meine Favoriten
Shopping Bag|سلة التسوق|Warenkorb
Shopping cart|سلة التسوق|Warenkorb
My Account|حسابي|Mein Konto
Account registration|تسجيل حساب|Konto registrieren
Choose your account type|اختر نوع حسابك|Kontotyp wählen
Shop for yourself|تسوّق لاستخدامك الشخصي|Für dich selbst einkaufen
Register as a beauty professional|سجّل كمستشار تجميل|Als Beautyberater registrieren
Register your business|سجّل نشاطك التجاري|Dein Unternehmen registrieren
Register as a zone manager|سجّل كمدير منطقة|Als Gebietsleiter registrieren
Customer registration|تسجيل زبون|Kundenregistrierung
Consultant registration|تسجيل مستشار|Beraterregistrierung
Wholesale registration|تسجيل تاجر|Großhandelsregistrierung
Manager registration|تسجيل مدير|Registrierung als Gebietsleiter
Create your profile. It is saved only after you confirm your email code.|أنشئ ملفك الشخصي. سيُحفظ بعد تأكيد رمز البريد فقط.|Erstelle dein Profil. Es wird erst nach Bestätigung des E-Mail-Codes gespeichert.
Retry connection|إعادة محاولة الاتصال|Verbindung erneut versuchen
Connecting to Firebase…|جارٍ الاتصال بخدمة الحسابات…|Verbindung zum Kontodienst wird hergestellt…
Confirm your email|أكّد بريدك الإلكتروني|E-Mail-Adresse bestätigen
Open your email, find the six-digit BYS Cosmetics code, and enter it here to save your profile.|افتح بريدك وأدخل رمز BYS Cosmetics المكوّن من ستة أرقام لحفظ ملفك.|Öffne deine E-Mail und gib den sechsstelligen BYS Cosmetics-Code ein, um dein Profil zu speichern.
Time remaining|الوقت المتبقي|Verbleibende Zeit
Verification code|رمز التحقق|Bestätigungscode
Confirm code and save profile|تأكيد الرمز وحفظ الملف|Code bestätigen und Profil speichern
Resend code|إعادة إرسال الرمز|Code erneut senden
Return to registration|العودة إلى التسجيل|Zurück zur Registrierung
Change account type|تغيير نوع الحساب|Kontotyp ändern
Edit profile|تعديل بيانات الحساب|Profil bearbeiten
Full Name *|الاسم الكامل *|Vollständiger Name *
Contact Person *|اسم جهة الاتصال *|Kontaktperson *
Phone number *|رقم الهاتف *|Telefonnummer *
Country|البلد|Land
Governorate / State *|المحافظة / الولاية *|Region / Bundesland *
Address *|العنوان *|Adresse *
Location (optional)|الموقع (اختياري)|Standort (optional)
Use my current location|استخدم موقعي الحالي|Meinen Standort verwenden
Field of work *|مجال العمل *|Berufsfeld *
Specialization *|التخصص *|Fachgebiet *
Years of Experience *|سنوات الخبرة *|Jahre Berufserfahrung *
Previous Company *|الشركة السابقة *|Vorheriges Unternehmen *
Responsible Person Code *|رمز الشخص المسؤول *|Code der zuständigen Person *
Type *|النوع *|Typ *
Select your type|اختر النوع|Typ auswählen
Team Leader|قائد فريق|Teamleiter
Zone Manager|مدير منطقة|Gebietsleiter
Sales Coordinator|منسقة المبيعات|Vertriebskoordination
Sales Manager|مدير المبيعات|Vertriebsleitung
Business Name *|اسم النشاط التجاري *|Unternehmensname *
Business Address *|عنوان النشاط التجاري *|Geschäftsadresse *
Business Type *|نوع النشاط التجاري *|Unternehmensart *
Email *|البريد الإلكتروني *|E-Mail-Adresse *
Password *|كلمة المرور *|Passwort *
Save profile|حفظ الملف|Profil speichern
Send verification code|إرسال رمز التحقق|Bestätigungscode senden
Settings|الإعدادات|Einstellungen
Language|اللغة|Sprache
Cancel|إلغاء|Abbrechen
Cancel registration|إلغاء التسجيل|Registrierung abbrechen
Registered profile|الملف مسجّل|Profil registriert
Account activated|الحساب مفعّل|Konto aktiviert
Sign out|تسجيل الخروج|Abmelden
Sign in|تسجيل الدخول|Anmelden
Create an account|إنشاء حساب|Konto erstellen
Forgot password? Send a code|نسيت كلمة السر؟ أرسل رمزًا|Passwort vergessen? Code senden
Could not sign in. Check your email and password or request a code.|تعذّر تسجيل الدخول. تحقّق من البريد وكلمة السر أو اطلب رمزًا.|Anmeldung fehlgeschlagen. Prüfe E-Mail und Passwort oder fordere einen Code an.
The code expired. Request a new sign-in code.|انتهت صلاحية الرمز. اطلب رمز دخول جديدًا.|Der Code ist abgelaufen. Fordere einen neuen Anmeldecode an.
This email is already registered. We sent a code to sign in to your existing account.|هذا البريد مسجّل بالفعل. أرسلنا رمزًا للدخول إلى حسابك الحالي.|Diese E-Mail-Adresse ist bereits registriert. Wir haben einen Code für dein bestehendes Konto gesendet.
Sign in with email|تسجيل الدخول بالبريد|Mit E-Mail anmelden
Back to registration|العودة إلى التسجيل|Zurück zur Registrierung
Send sign-in code|إرسال رمز الدخول|Anmeldecode senden
Confirm code and sign in|تأكيد الرمز وتسجيل الدخول|Code bestätigen und anmelden
Enter the six-digit code sent to your email to sign in.|أدخل رمز الدخول من ستة أرقام الوارد إلى بريدك.|Gib den sechsstelligen Anmeldecode aus deiner E-Mail ein.
Check your email for a sign-in code.|افحص بريدك للعثور على رمز الدخول.|Prüfe deine E-Mail auf einen Anmeldecode.
If this email has an active account, a sign-in code was sent.|إذا كان البريد مرتبطًا بحساب مفعّل، فسيصلك رمز الدخول.|Wenn zu dieser Adresse ein aktives Konto besteht, wurde ein Anmeldecode gesendet.
Signed in.|تم تسجيل الدخول.|Angemeldet.
Signed out.|تم تسجيل الخروج.|Abgemeldet.
Could not sign out. Please try again.|تعذّر تسجيل الخروج. حاول مجددًا.|Abmelden fehlgeschlagen. Versuche es erneut.
This email already has an account. Sign in with email instead.|هذا البريد مرتبط بحساب. سجّل الدخول بالبريد.|Für diese E-Mail-Adresse besteht bereits ein Konto. Melde dich per E-Mail an.
Profile saved, but the registration notice could not be sent.|حُفظ الملف، وتعذّر إرسال إشعار التسجيل.|Das Profil wurde gespeichert. Die Registrierungsmitteilung konnte nicht gesendet werden.
Create account|إنشاء حساب|Konto erstellen
Report fraud|الإبلاغ عن احتيال|Betrug melden
Feedbacks|الملاحظات|Feedback
Distributors|الموزعون|Vertriebspartner
About BYS Cosmetics|عن BYS Cosmetics|Über BYS Cosmetics
Privacy policy|سياسة الخصوصية|Datenschutzerklärung
Terms & Conditions|الشروط والأحكام|Allgemeine Geschäftsbedingungen
Rate us|قيّمنا|Bewerte uns
Rate the app|قيّم التطبيق|App bewerten
Share your experience with BYS Cosmetics|شاركنا تجربتك مع BYS Cosmetics|Teile deine Erfahrung mit BYS Cosmetics
Choose your app store|اختر متجر تطبيقك|Wähle deinen App-Store
Social confirmation requires the updated BYS app. You can also use the email code.|يتطلب التسجيل الاجتماعي تحديث تطبيق BYS. يمكنك أيضاً استخدام رمز البريد الإلكتروني.|Die soziale Registrierung erfordert die aktuelle BYS-App. Du kannst auch den E-Mail-Code verwenden.
Select your consultant type to view the next number.|اختر نوع المستشار لعرض الرقم التالي.|Wähle deinen Beratertyp, um die nächste Nummer zu sehen.
Loading the next automatic number…|جارٍ تحميل الرقم التلقائي التالي…|Nächste automatische Nummer wird geladen…
Expected code (confirmed after verification):|الكود المتوقع (يُعتمد بعد التحقق):|Voraussichtlicher Code (nach Überprüfung bestätigt):
Number will be assigned automatically after verification.|سيُعيّن الرقم تلقائياً بعد التحقق.|Die Nummer wird nach der Überprüfung automatisch zugewiesen.
Personal account code|كود الحساب الشخصي|Persönlicher Kontocode
Confirm registration with Google|تأكيد التسجيل باستخدام Google|Registrierung mit Google bestätigen
or verify with|أو التأكيد بواسطة|oder verifizieren mit
Use the same email as your Google account. No password is needed when confirming with Google.|استخدم نفس بريد حساب Google. لا تحتاج كلمة مرور عند التأكيد باستخدام Google.|Verwende dieselbe E-Mail-Adresse wie bei Google. Bei Google-Bestätigung ist kein Passwort nötig.
Choose the Google account matching your registration email.|اختر حساب Google المطابق لبريد التسجيل.|Wähle das Google-Konto mit deiner Registrierungs-E-Mail.
Google confirmation requires the updated BYS app or Chrome/Safari. You can also use the email code.|يتطلب تأكيد Google تطبيق BYS المحدّث أو Chrome/Safari. يمكنك أيضاً استخدام رمز البريد.|Google-Bestätigung erfordert die aktuelle BYS-App oder Chrome/Safari. Alternativ nutze den E-Mail-Code.
Google registration confirmed.|تم تأكيد التسجيل باستخدام Google.|Registrierung mit Google bestätigt.
Signed in. Your existing account was not changed.|تم تسجيل الدخول دون تغيير حسابك الحالي.|Angemeldet. Dein bestehendes Konto wurde nicht geändert.
Old price|السعر القديم|Alter Preis
Current price|السعر الحالي|Aktueller Preis
Product Details|تفاصيل المنتج|Produktdetails
Home|الرئيسية|Startseite
Brands|العلامات التجارية|Marken
Favorites|المفضّلة|Favoriten
Account|الحساب|Konto
View cart|عرض السلة|Warenkorb anzeigen
Cart updated|تم تحديث السلة|Warenkorb aktualisiert
Add to Bag|أضف إلى السلة|In den Warenkorb
Add to bag|أضف إلى السلة|In den Warenkorb
Remove|إزالة|Entfernen
Checkout|إتمام الطلب|Zur Kasse
or continue with|أو تابع باستخدام|Oder weiter mit
Continue with Google|المتابعة باستخدام Google|Mit Google fortfahren
Verify your email address|تحقق من بريدك الإلكتروني|E-Mail-Adresse bestätigen
Check your inbox and spam folder. Confirm the verification link before completing your profile.|تحقق من الوارد والبريد غير المرغوب فيه. افتح رابط التحقق قبل إكمال ملفك.|Prüfe den Posteingang und Spam-Ordner. Bestätige den Link vor dem Ausfüllen des Profils.
Send verification link|إرسال رابط التحقق|Bestätigungslink senden
I verified my email|لقد أكدت بريدي الإلكتروني|Ich habe meine E-Mail bestätigt
Use email verification link instead|استخدم رابط التحقق بالبريد بدلاً من الرمز|Stattdessen Bestätigungslink verwenden
Sign in with email code|الدخول برمز البريد الإلكتروني|Mit E-Mail-Code anmelden
Forgot password? Send reset link|نسيت كلمة المرور؟ أرسل رابط الاستعادة|Passwort vergessen? Link senden
Signing in…|جارٍ تسجيل الدخول…|Anmeldung läuft…
This sign-in method is not enabled yet.|طريقة تسجيل الدخول هذه غير مفعّلة بعد.|Diese Anmeldemethode ist noch nicht aktiviert.
This email already has an account. Sign in using your original method.|هذا البريد مسجل بالفعل. سجّل الدخول بالطريقة الأصلية.|Diese E-Mail ist bereits registriert. Nutze deine ursprüngliche Anmeldemethode.
Allow pop-ups or open the website in your browser.|اسمح بالنوافذ المنبثقة أو افتح الموقع في المتصفح.|Erlaube Pop-ups oder öffne die Website im Browser.
Sign-in cancelled.|تم إلغاء تسجيل الدخول.|Anmeldung abgebrochen.
This website is not authorised for sign-in.|هذا الموقع غير مصرح له بتسجيل الدخول.|Diese Website ist nicht zur Anmeldung autorisiert.
No email address was shared. Use Google or sign in with email.|لم تتم مشاركة البريد الإلكتروني. استخدم Google أو البريد الإلكتروني.|Es wurde keine E-Mail-Adresse freigegeben. Nutze Google oder E-Mail.
Verify your email address before completing your profile.|أكد بريدك الإلكتروني قبل إكمال ملفك.|Bestätige deine E-Mail, bevor du dein Profil vervollständigst.
If the account exists, a password reset link has been sent.|إذا كان الحساب موجوداً، تم إرسال رابط استعادة كلمة المرور.|Falls das Konto existiert, wurde ein Link zum Zurücksetzen gesendet.
Could not send the reset link. Try again later.|تعذر إرسال رابط الاستعادة. حاول لاحقاً.|Der Link konnte nicht gesendet werden. Versuche es später.
Verification link sent. Check your inbox and spam folder.|تم إرسال رابط التحقق. تحقق من الوارد والبريد غير المرغوب.|Bestätigungslink gesendet. Prüfe Posteingang und Spam.
Could not send the verification link. Try again later.|تعذر إرسال رابط التحقق. حاول لاحقاً.|Der Bestätigungslink konnte nicht gesendet werden. Versuche es später.
Your email address is not verified yet.|لم يتم تأكيد بريدك الإلكتروني بعد.|Deine E-Mail-Adresse ist noch nicht bestätigt.
Email verified. Complete your profile.|تم تأكيد البريد الإلكتروني. أكمل ملفك.|E-Mail bestätigt. Vervollständige dein Profil.
Could not check verification. Try again.|تعذر فحص التحقق. حاول مجدداً.|Bestätigung konnte nicht geprüft werden. Versuche es erneut.
Could not sign in. Try again in your browser.|تعذر الدخول. حاول مجدداً في المتصفح.|Anmeldung fehlgeschlagen. Versuche es im Browser erneut.
Consultant personal code (automatic)|الكود الشخصي للمستشار (تلقائي)|Persönlicher Beratercode (automatisch)
Assigned automatically after email verification|يُنشأ تلقائياً بعد تأكيد البريد|Wird nach E-Mail-Bestätigung automatisch vergeben
Automatic|تلقائي|Automatisch
Business Name (optional)|اسم النشاط التجاري (اختياري)|Unternehmensname (optional)
Consultant personal code *|الكود الشخصي للمستشار *|Persönlicher Beratercode *
Prefix|البادئة|Präfix
Six-digit number|رقم من 6 خانات|Sechsstellige Nummer
Country code|رمز الدولة|Ländercode
This consultant code is already in use. Enter another code.|هذا الكود مستخدم مسبقاً، أدخل كوداً آخر.|Dieser Code wird bereits verwendet. Gib einen anderen ein.
Order saved, but the email notification could not be sent.|تم حفظ الطلب ولكن تعذر إرسال إشعار البريد.|Bestellung gespeichert, E-Mail konnte nicht gesendet werden.
Back|رجوع|Zurück
Register manually with email|التسجيل اليدوي بالبريد الإلكتروني|Manuell per E-Mail registrieren
Create account|إنشاء حساب|Konto erstellen
Delivery details|بيانات التوصيل|Lieferdaten
Complete delivery details|استكمال بيانات التوصيل|Lieferdaten ergänzen
Open store in browser|فتح المتجر في المتصفح|Shop im Browser öffnen
Enter six digits from 000001 to 999999.|أدخل ستة أرقام من 000001 إلى 999999.|Gib sechs Ziffern von 000001 bis 999999 ein.
Select your registered account country before checkout.|اختر بلد تسجيل حسابك قبل الشراء.|Wähle vor dem Kauf dein registriertes Kontoland.
Verification method|طريقة التحقق|Bestätigungsmethode
Email|البريد الإلكتروني|E-Mail
SMS|رسالة نصية|SMS
WhatsApp|واتساب|WhatsApp
Sign in with phone|تسجيل الدخول برقم الهاتف|Mit Telefonnummer anmelden
Phone number (with country code)|رقم الهاتف مع رمز الدولة|Telefonnummer mit Ländervorwahl
Confirm your phone|أكد رقم هاتفك|Telefonnummer bestätigen
Enter the six-digit code sent to your phone.|أدخل الرمز المكوّن من ستة أرقام المرسل إلى هاتفك.|Gib den sechsstelligen Code ein, der an dein Telefon gesendet wurde.
Code sent. Enter the six digits.|تم إرسال الرمز. أدخل الأرقام الستة.|Code gesendet. Gib die sechs Ziffern ein.
Enter all six digits.|أدخل الأرقام الستة كاملة.|Gib alle sechs Ziffern ein.
Could not send the phone code. Check your number or choose another method.|تعذر إرسال الرمز. تحقق من الرقم أو اختر طريقة أخرى.|Der Code konnte nicht gesendet werden. Prüfe die Nummer oder wähle eine andere Methode.
Email (required for email verification)|البريد الإلكتروني (مطلوب للتحقق بالبريد)|E-Mail (für E-Mail-Bestätigung erforderlich)
Create your profile. It is saved only after you confirm your verification code.|أنشئ ملفك. لن يُحفظ إلا بعد تأكيد رمز التحقق.|Dein Profil wird erst nach der Codebestätigung gespeichert.
Bundle|الباقات|Sets
Offers|العروض|Angebote
Skincare|العناية بالبشرة|Hautpflege
Body Care|العناية بالجسم|Körperpflege
Hair Care|العناية بالشعر|Haarpflege
Perfumes|العطور|Parfüms
Feminine Care|العناية النسائية|Intimpflege
Bath & Body|الاستحمام والعناية بالجسم|Bad und Körperpflege
Sun Care|الحماية من الشمس|Sonnenschutz
Accessories|الإكسسوارات|Accessoires
Anti-Aging|مكافحة علامات التقدّم في السن|Anti-Aging
Hydration|الترطيب|Feuchtigkeitspflege
Brightening|الإشراق|Strahlender Teint
Firming|الشد|Straffung
Your shopping bag is empty.|سلة التسوق فارغة.|Dein Warenkorb ist leer.
Tier discount|حسم مستوى الفاتورة|Rabatt nach Bestellstufe
Fixed brand discount|حسم العلامات الثابت|Fester Markenrabatt
Total discount|إجمالي الحسم|Gesamtrabatt
Consultant discounts|خصومات المستشار|Beraterrabatte
Complete your account before checkout.|أكمل بيانات حسابك قبل الدفع.|Vervollständige dein Konto vor dem Bezahlen.
Continue to payment|متابعة إلى الدفع|Weiter zur Zahlung
Choose payment method|اختر طريقة الدفع|Zahlungsart wählen
Select how you would like to pay.|اختر كيف تريد الدفع.|Wähle, wie du bezahlen möchtest.
Payment methods|طرق الدفع|Zahlungsarten
Visa / Card|فيزا / بطاقة|Visa / Karte
Secure card checkout|دفع آمن بالبطاقة|Sichere Kartenzahlung
Manual transfer|تحويل يدوي|Manuelle Überweisung
Pay using PayPal|ادفع عبر PayPal|Mit PayPal bezahlen
Whish is a manual transfer. Orders are not marked paid automatically. Visa and PayPal are not connected.|الدفع عبر Whish تحويل يدوي. لا تُعلّم الطلبات كمدفوعة تلقائيًا. Visa وPayPal غير مفعّلين.|Whish ist eine manuelle Überweisung. Bestellungen werden nicht automatisch als bezahlt markiert. Visa und PayPal sind nicht verbunden.
Add to cart|أضف إلى السلة|In den Warenkorb
Edit product|تعديل المنتج|Produkt bearbeiten
Photo unavailable|الصورة غير متاحة|Kein Foto verfügbar
Toggle favorite|تبديل المفضّلة|Favoritenstatus ändern
Signed in. Your profile could not be loaded.|تم تسجيل الدخول، لكن تعذّر تحميل ملفك.|Angemeldet. Dein Profil konnte nicht geladen werden.
Could not connect to Firebase. Check your connection and reload.|تعذّر الاتصال بخدمة الحسابات. تحقق من الاتصال وأعد تحميل الصفحة.|Keine Verbindung zum Kontodienst. Prüfe deine Verbindung und lade die Seite neu.
Getting your location… Please allow location access.|جارٍ تحديد موقعك… اسمح بالوصول إلى الموقع.|Standort wird ermittelt… Erlaube den Standortzugriff.
Location added. Save your account to keep it.|تمت إضافة الموقع. احفظ الحساب للاحتفاظ به.|Standort hinzugefügt. Speichere dein Konto, um ihn zu behalten.
Location permission was denied. You can enter it manually.|لم يُسمح بالوصول إلى موقعك. يمكنك إدخاله يدويًا.|Der Standortzugriff wurde verweigert. Du kannst ihn manuell eingeben.
Couldn't get your location. Try again or enter it manually.|تعذّر تحديد الموقع. حاول مجددًا أو أدخله يدويًا.|Der Standort konnte nicht ermittelt werden. Versuche es erneut oder gib ihn manuell ein.
Location needs HTTPS (or localhost) and a supported browser.|يتطلب تحديد الموقع اتصال HTTPS أو localhost ومتصفحًا مدعومًا.|Die Standortbestimmung erfordert HTTPS oder localhost und einen unterstützten Browser.
Total|الإجمالي|Gesamt
Subtotal|المجموع الفرعي|Zwischensumme
Search Results|نتائج البحث|Suchergebnisse
Search products, brands, or beauty goals...|ابحث عن منتجات أو علامات تجارية أو أهداف جمالية...|Produkte, Marken oder Pflegeziele suchen…
Sort products|ترتيب المنتجات|Produkte sortieren
Product categories|أقسام المنتجات|Produktkategorien
Back|رجوع|Zurück
Enter your phone number|أدخل رقم هاتفك|Telefonnummer eingeben
National phone number|رقم الهاتف المحلي|Nationale Telefonnummer
City, area, or map link|المدينة أو المنطقة أو رابط الخريطة|Stadt, Gegend oder Kartenlink
Enter None if not applicable|أدخل لا يوجد إن لم ينطبق|Falls nicht zutreffend, „Keine“ eingeben
Six-digit verification code|رمز تحقق من ستة أرقام|Sechsstelliger Bestätigungscode
Good Morning|صباح الخير|Guten Morgen
Good Evening|مساء الخير|Guten Abend
All|الكل|Alle
Beauty Goals|أهداف الجمال|Beautyziele
Choose an account type to register.|اختر نوع الحساب للتسجيل.|Wähle einen Kontotyp für die Registrierung.
The code expired. Choose an account type to start again.|انتهت صلاحية الرمز. اختر نوع الحساب للبدء من جديد.|Der Code ist abgelaufen. Wähle einen Kontotyp, um neu zu beginnen.
Sending verification code…|جارٍ إرسال رمز التحقق…|Bestätigungscode wird gesendet…
Code sent. Your profile will be saved only after the code is confirmed.|تم إرسال الرمز. سيُحفظ ملفك بعد تأكيده فقط.|Code gesendet. Dein Profil wird erst nach der Bestätigung gespeichert.
Code sent. Check your inbox or spam folder, then enter the six digits below.|تم إرسال الرمز. افحص الوارد أو البريد غير المرغوب فيه ثم أدخل الأرقام الستة.|Code gesendet. Prüfe den Posteingang oder Spamordner und gib die sechs Ziffern ein.
Could not send the code. Check your email address or try again in one minute.|تعذّر إرسال الرمز. تحقق من بريدك أو حاول مجددًا بعد دقيقة.|Der Code konnte nicht gesendet werden. Prüfe deine E-Mail-Adresse oder versuche es in einer Minute erneut.
Enter all six digits from the email.|أدخل الأرقام الستة الواردة في البريد.|Gib alle sechs Ziffern aus der E-Mail ein.
This email already has an account. Please use another email address.|هذا البريد مرتبط بحساب. استخدم بريدًا آخر.|Für diese E-Mail-Adresse gibt es bereits ein Konto. Verwende eine andere Adresse.
Checking the code…|جارٍ التحقق من الرمز…|Code wird geprüft…
The server responded, but sign-in could not be completed.|استجابت الخدمة، وتعذّر إكمال تسجيل الدخول.|Der Server hat geantwortet. Die Anmeldung konnte nicht abgeschlossen werden.
The sign-in service could not complete verification.|تعذّر على خدمة تسجيل الدخول إكمال التحقق.|Der Anmeldedienst konnte die Prüfung nicht abschließen.
Could not reach the verification service. Check your connection and try again.|تعذّر الاتصال بخدمة التحقق. تحقّق من الاتصال وحاول مجددًا.|Der Prüfdienst ist nicht erreichbar. Prüfe deine Verbindung und versuche es erneut.
The code could not be confirmed. Check it or request a new one.|تعذّر تأكيد الرمز. تحقّق منه أو اطلب رمزًا جديدًا.|Der Code konnte nicht bestätigt werden. Prüfe ihn oder fordere einen neuen an.
Email verified. Your profile is saved, and a registration notice was sent.|تم تأكيد البريد وحفظ الملف وإرسال إشعار التسجيل.|E-Mail bestätigt, Profil gespeichert und Registrierungsmitteilung gesendet.
Email verified and profile saved, but the notice could not be sent. Press Save profile to retry.|تم تأكيد البريد وحفظ الملف. اضغط حفظ الملف لإعادة محاولة إرسال الإشعار.|E-Mail bestätigt und Profil gespeichert. Wähle Profil speichern, um den Versand erneut zu versuchen.
Email verified. Your profile was not saved; press Save profile to try again.|تم تأكيد البريد. اضغط حفظ الملف للمحاولة مجددًا.|E-Mail bestätigt. Wähle Profil speichern, um es erneut zu versuchen.
Email verified and profile saved ✓|تم تأكيد البريد وحفظ الملف ✓|E-Mail bestätigt und Profil gespeichert ✓
Profile saved.|تم حفظ الملف.|Profil gespeichert.
No payment method is currently available for this country.|لا توجد طريقة دفع متاحة حالياً لهذه الدولة.|Für dieses Land ist derzeit keine Zahlungsmethode verfügbar.
Prices or account details have changed. Review your cart before trying again.|تغيّرت الأسعار أو بيانات الحساب. راجع السلة قبل إعادة المحاولة.|Preise oder Kontodaten haben sich geändert. Überprüfe deinen Warenkorb.
The order service is not available. Contact support (HTTP 404/405).|خدمة حفظ الطلبات غير متاحة. تواصل مع الدعم (HTTP 404/405).|Der Bestelldienst ist nicht verfügbar. Kontaktiere den Support (HTTP 404/405).
Order authorization failed. Sign in again and verify your email.|تعذّر التحقق من صلاحية الطلب. سجّل الدخول مجدداً وأكّد بريدك.|Die Bestellautorisierung ist fehlgeschlagen. Melde dich erneut an und bestätige deine E-Mail.
The order service rejected the account or product details. Review your account and cart.|رفض الخادم بيانات الحساب أو المنتجات. راجع حسابك وسلة المشتريات.|Der Bestelldienst hat Konto- oder Produktdaten abgelehnt. Überprüfe Konto und Warenkorb.
The order server encountered an error. Please contact support.|حدث خطأ في خادم الطلبات. يرجى التواصل مع الدعم.|Der Bestellserver ist auf einen Fehler gestoßen. Kontaktiere den Support.
The order service timed out. Try again using the same cart.|انتهت مهلة الاتصال بخادم الطلبات. أعد المحاولة بالسلة نفسها.|Zeitüberschreitung beim Bestelldienst. Versuche es mit demselben Warenkorb erneut.
The order could not be confirmed. Check the connection and try again.|تعذّر تأكيد حفظ الطلب. تحقق من الاتصال وأعد المحاولة.|Die Bestellung konnte nicht bestätigt werden. Überprüfe die Verbindung und versuche es erneut.
Confirm order and show transfer details|تثبيت الطلب وعرض بيانات التحويل|Bestellung bestätigen und Überweisungsdaten anzeigen.
Please correct the following fields:|يرجى تصحيح الحقول التالية:|Bitte korrigiere die folgenden Felder:
Select an account type.|يرجى اختيار نوع الحساب.|Bitte wähle einen Kontotyp.
Full name: enter at least 3 characters.|الاسم الكامل: أدخل 3 أحرف على الأقل.|Vollständiger Name: Mindestens 3 Zeichen eingeben.
Phone number: enter a valid number for the selected country.|رقم الهاتف: أدخل رقماً صالحاً للدولة المحددة.|Telefonnummer: Gib eine gültige Nummer für das ausgewählte Land ein.
Governorate / State: this field is required.|المحافظة: هذا الحقل مطلوب.|Bundesland / Region: Dieses Feld ist erforderlich.
Country: select the correct country.|الدولة: اختر الدولة الصحيحة.|Land: Wähle das richtige Land aus.
Address: enter at least 8 characters, including your area and street.|العنوان: أدخل 8 أحرف على الأقل مع اسم المنطقة والشارع.|Adresse: Gib mindestens 8 Zeichen einschließlich Ort und Straße ein.
Field of work: this field is required.|مجال العمل: هذا الحقل مطلوب.|Tätigkeitsbereich: Dieses Feld ist erforderlich.
Specialization: this field is required.|الاختصاص: هذا الحقل مطلوب.|Fachgebiet: Dieses Feld ist erforderlich.
Years of experience: enter a whole number from 0 to 100.|سنوات الخبرة: أدخل عدداً صحيحاً من 0 إلى 100.|Berufserfahrung: Gib eine ganze Zahl von 0 bis 100 ein.
Previous company: enter a name or None.|الشركة السابقة: أدخل الاسم أو كلمة لا يوجد.|Früheres Unternehmen: Gib einen Namen oder Keine ein.
Responsible person code: this field is required.|كود المسؤول: هذا الحقل مطلوب.|Code der verantwortlichen Person: Dieses Feld ist erforderlich.
Type: select your consultant type.|النوع: اختر نوع المستشار.|Typ: Wähle deinen Beratertyp.
Consultant code: invalid code. Select your type again.|كود المستشار: غير صالح. اختر النوع مجدداً.|Beratercode: Ungültig. Wähle deinen Typ erneut.
Business name: this field is required.|اسم النشاط التجاري: هذا الحقل مطلوب.|Firmenname: Dieses Feld ist erforderlich.
Email: enter a valid email address.|البريد الإلكتروني: أدخل بريداً إلكترونياً صالحاً.|E-Mail: Gib eine gültige E-Mail-Adresse ein.
Password: enter at least 6 characters.|كلمة المرور: أدخل 6 أحرف على الأقل.|Passwort: Gib mindestens 6 Zeichen ein.
Please check this field.|يرجى التحقق من هذا الحقل.|Bitte überprüfe dieses Feld.
Social sign-in requires the updated BYS app. You can use email instead.|يتطلب تسجيل الدخول الاجتماعي تحديث تطبيق BYS. يمكنك استخدام البريد الإلكتروني بدلاً منه.|Die soziale Anmeldung erfordert die aktualisierte BYS-App. Du kannst stattdessen E-Mail verwenden.
Google confirmation requires the updated BYS app. You can also use the email code.|يتطلب تأكيد Google تحديث تطبيق BYS. يمكنك أيضاً استخدام رمز البريد الإلكتروني.|Die Google-Bestätigung erfordert die aktualisierte BYS-App. Du kannst auch den E-Mail-Code verwenden.
Please complete all required fields and enter a valid phone number and email.|أكمل الحقول المطلوبة وأدخل هاتفًا وبريدًا صالحين.|Fülle alle Pflichtfelder aus und gib eine gültige Telefonnummer und E-Mail-Adresse ein.
Your profile could not be saved. Please try again.|تعذّر حفظ الملف. حاول مجددًا.|Das Profil konnte nicht gespeichert werden. Versuche es erneut.
Please enter a valid phone number.|أدخل رقم هاتف صالحًا.|Gib eine gültige Telefonnummer ein.
Complete your account information first|أكمل بيانات حسابك أولًا|Vervollständige zuerst deine Kontodaten
Technical support|الدعم الفني|Technischer Support
Have a question? Email the BYS Cosmetics support team.|لديك استفسار؟ راسل فريق دعم BYS Cosmetics عبر البريد الإلكتروني.|Hast du eine Frage? Schreib dem Support von BYS Cosmetics.
Close|إغلاق|Schließen
Delete account|حذف الحساب|Konto löschen
Typing BYS immediately deletes your sign-in and BYS profile permanently.|عند كتابة BYS، يُحذف حساب تسجيل الدخول وملفك الشخصي فورًا وبشكل نهائي.|Sobald du BYS eingibst, werden dein Zugang und dein BYS-Profil sofort dauerhaft gelöscht.
Type BYS to confirm|اكتب BYS للتأكيد|BYS zur Bestätigung eingeben
Delete permanently|حذف نهائيًا|Dauerhaft löschen
Deleting your account…|جارٍ حذف حسابك…|Dein Konto wird gelöscht…
Account deletion could not be completed. Please try again.|تعذّر إكمال حذف الحساب. حاول مجددًا.|Das Konto konnte nicht vollständig gelöscht werden. Versuche es erneut.
Account deleted.|تم حذف الحساب.|Konto gelöscht.
The app store rating link is not available yet.|رابط التقييم متاح من هاتف iPhone أو Android.|Öffne die Bewertung auf einem iPhone oder Android-Gerät.
Temporarily unavailable|غير متاح مؤقتًا|Vorübergehend nicht verfügbar
Whish transfer details|تفاصيل التحويل عبر Whish|Whish-Überweisungsdetails
Amount to transfer|المبلغ المطلوب تحويله|Überweisungsbetrag
Send to|التحويل إلى|Empfänger
Copy Whish number|نسخ رقم Whish|Whish-Nummer kopieren
Whish number copied|تم نسخ رقم Whish|Whish-Nummer kopiert
Open Whish, transfer the exact amount to this number, and keep the receipt.|افتح Whish وحوّل المبلغ المحدد إلى هذا الرقم واحتفظ بالإيصال.|Öffne Whish, überweise den genauen Betrag an diese Nummer und bewahre den Beleg auf.
Manual payment only. The store owner must verify your transfer before confirming your order.|الدفع عبر تحويل يدوي. يؤكّد المتجر طلبك بعد التحقق من التحويل.|Manuelle Zahlung. Der Shop bestätigt deine Bestellung nach Prüfung der Überweisung.
Administration|لوحة الإدارة|Verwaltung
BYS Cosmetics administration|لوحة إدارة BYS Cosmetics|BYS Cosmetics Verwaltung
Administration sections|أقسام الإدارة|Verwaltungsbereiche
Products|المنتجات|Produkte
All statuses|جميع الحالات|Alle Status
Sales|المبيعات|Verkäufe
Accounts and manual sales|الحسابات وتسجيل بيع|Konten und manuelle Verkäufe
Announcement bar|شريط الإعلان|Ankündigungsleiste
From date|من تاريخ|Von Datum
To date|إلى تاريخ|Bis Datum
Account type|نوع الحساب|Kontotyp
All accounts|جميع الحسابات|Alle Konten
Order status|حالة الطلب|Bestellstatus
Name, email, consultant code or order ID|اسم، بريد، كود مستشارة أو رقم طلب|Name, E-Mail, Beratungscode oder Bestellnummer
View sales|عرض المبيعات|Verkäufe anzeigen
Dates use Beirut time and include both days.|التواريخ حسب توقيت بيروت وتشمل يوم البداية والنهاية.|Die Daten gelten in Beiruter Zeit und schließen beide Tage ein.
Search by name, email or consultant code|البحث بالاسم أو البريد أو كود المستشارة|Nach Name, E-Mail oder Beratungscode suchen
Account|الحساب|Konto
Consultant code|كود المستشارة|Beratungscode
Save code|حفظ الكود|Code speichern
Record a manual sale|تسجيل بيع مباشر|Manuellen Verkauf erfassen
Sales are confirmed and included in today's report.|يُحفظ البيع بحالة مؤكّدة ويُضاف إلى التقرير بتاريخ اليوم.|Der Verkauf wird bestätigt und in den heutigen Bericht aufgenommen.
Add product|إضافة منتج|Produkt hinzufügen
Add product to category|إضافة منتج إلى القسم|Produkt zur Kategorie hinzufügen
Save sale|حفظ البيع|Verkauf speichern
Announcement text|نص الشريط الأحمر|Ankündigungstext
Follow the latest offers|تابع أحدث التطورات والعروض|Entdecke die neuesten Angebote
Save an empty message to hide the bar.|لحذف الشريط من المتجر، احفظ النص فارغاً.|Speichere einen leeren Text, um die Leiste auszublenden.
Publish announcement|نشر الشريط|Ankündigung veröffentlichen
Product|المنتج|Produkt
Product name|اسم المنتج|Produktname
Brand|العلامة التجارية|Marke
Category|التصنيف|Kategorie
Size or unit|الحجم أو الوحدة|Größe oder Einheit
Leave the price blank if the product is unavailable in that market.|اترك السعر فارغاً إذا كان المنتج غير متاح في البلد.|Lasse den Preis leer, wenn das Produkt dort nicht verfügbar ist.
Description|شرح المنتج|Beschreibung
Product photo|صورة المنتج|Produktfoto
Upload photo|رفع صورة|Foto hochladen
Restore original photo|استعادة الصورة الأصلية|Originalfoto wiederherstellen
Save product|حفظ المنتج|Produkt speichern
Choose category|اختر التصنيف|Kategorie auswählen
New product|منتج جديد|Neues Produkt
Choose product|اختر منتجاً|Produkt auswählen
Choose account|اختر حساباً|Konto auswählen
Quantity|الكمية|Menge
Remove product|إزالة المنتج|Produkt entfernen
Enter a product name and brand.|أدخل اسم المنتج والعلامة التجارية.|Gib einen Produktnamen und eine Marke ein.
Enter a valid price for each market or leave it blank.|أدخل سعرًا صالحًا لكل بلد أو اتركه فارغًا.|Gib für jeden Markt einen gültigen Preis ein oder lasse das Feld leer.
Saving…|جارٍ الحفظ…|Wird gespeichert…
Product saved.|تم حفظ المنتج.|Produkt gespeichert.
Could not save the product. Check your connection and permissions.|تعذّر حفظ المنتج. راجع الاتصال والصلاحيات.|Das Produkt konnte nicht gespeichert werden. Prüfe Verbindung und Berechtigungen.
Choose a JPG, PNG or WebP photo up to 12 MB.|اختر صورة JPG أو PNG أو WebP بحجم أقصى 12 ميغابايت.|Wähle ein JPG-, PNG- oder WebP-Foto bis 12 MB.
Could not compress the photo. Choose a smaller one.|تعذّر ضغط الصورة. اختر صورة أصغر.|Das Foto konnte nicht komprimiert werden. Wähle ein kleineres Foto.
Sign in as an administrator to edit products.|سجّل الدخول إلى حساب الأدمن لتعديل صور المنتجات وأسعارها.|Melde dich als Administrator an, um Produkte zu bearbeiten.
Verify the administrator email and sign in again.|وثّق بريد حساب الأدمن ثم سجّل الدخول مجدّدًا.|Bestätige die Administrator-E-Mail und melde dich erneut an.
Checking administrator access…|جارٍ التحقق من صلاحية الأدمن…|Administratorzugriff wird geprüft…
This account cannot edit products.|هذا الحساب لا يملك صلاحية تعديل المنتجات.|Dieses Konto kann keine Produkte bearbeiten.
Could not verify access. Check your connection and reload.|تعذّر التحقق من الصلاحية. تأكّد من الاتصال وأعد تحميل الصفحة.|Der Zugriff konnte nicht geprüft werden. Prüfe deine Verbindung und lade die Seite neu.
Customers|زبائن|Kunden
Consultants|مستشارات|Berater
Wholesale|جملة|Großhandel
Pending|قيد المراجعة|Ausstehend
Confirmed|مؤكّد|Bestätigt
Cancelled|ملغى|Storniert
Manual sale|بيع مباشر|Manueller Verkauf
Order details|تفاصيل الطلب|Bestelldetails
Before discount|قبل الخصم|Vor Rabatt
Discount|الخصم|Rabatt
Confirm transfer|تأكيد التحويل|Überweisung bestätigen
Cancel order|إلغاء الطلب|Bestellung stornieren
No matching orders.|لا توجد طلبات مطابقة.|Keine passenden Bestellungen.
Orders|طلبات|Bestellungen
Confirmed sales total|إجمالي المبيعات المؤكّدة|Summe bestätigter Verkäufe
Code|كود|Code
Choose a valid date range.|اختر فترة صالحة.|Wähle einen gültigen Zeitraum.
Loading orders…|جارٍ تحميل الطلبات…|Bestellungen werden geladen…
Could not load sales.|تعذّر تحميل المبيعات.|Verkäufe konnten nicht geladen werden.
Select View sales to apply the new dates.|اضغط عرض المبيعات لتطبيق الفترة الجديدة.|Wähle Verkäufe anzeigen, um den neuen Zeitraum anzuwenden.
Has the Whish transfer arrived?|هل تحقّقت من وصول التحويل عبر Whish؟|Ist die Whish-Überweisung eingegangen?
Cancel this order?|هل تريد إلغاء هذا الطلب؟|Diese Bestellung stornieren?
Could not update the order. Reload to check its status.|تعذّر تحديث الطلب. أعد تحميل التقرير للتحقق من الحالة.|Die Bestellung konnte nicht aktualisiert werden. Lade den Bericht neu, um den Status zu prüfen.
Loading accounts…|جارٍ تحميل الحسابات…|Konten werden geladen…
Could not load accounts.|تعذّر تحميل الحسابات.|Konten konnten nicht geladen werden.
Consultant code saved.|تم حفظ كود المستشارة.|Beratungscode gespeichert.
Choose distinct products available in this country and enter quantities.|اختر منتجات مختلفة ومتوفرة في بلد الحساب وأدخل الكميات.|Wähle unterschiedliche verfügbare Produkte und gib die Mengen ein.
Sale recorded and confirmed.|تم تسجيل البيع وتأكيده.|Verkauf erfasst und bestätigt.
Announcement updated.|تم تحديث الشريط.|Ankündigung aktualisiert.
Could not save. Check your connection, permissions and prices.|تعذّر الحفظ. راجع الاتصال والصلاحيات أو الأسعار وحاول مجدداً.|Speichern fehlgeschlagen. Prüfe Verbindung, Berechtigungen und Preise.
Could not save.|تعذّر الحفظ.|Speichern fehlgeschlagen.
Latest offers and products from BYS Cosmetics|تابعوا أحدث عروض ومنتجات BYS Cosmetics|Aktuelle Angebote und Produkte von BYS Cosmetics
Follow the best offers and products with discounts of 30% on every department until the beginning of the year.|تابعوا أفضل العروض والمنتجات مع خصم ٣٠٪ على جميع الأقسام حتى بداية السنة.|Entdecke die besten Angebote und Produkte mit 30 % Rabatt in allen Kategorien bis zum Jahresanfang.
Pause or resume offers|إيقاف حركة العروض أو استئنافها|Angebote anhalten oder fortsetzen
Confirm order and show transfer details|تثبيت الطلب وعرض بيانات التحويل|Bestellung bestätigen und Überweisungsdetails anzeigen
Choose a quantity between 1 and 999 for each product.|اختر كمية بين 1 و999 لكل منتج.|Wähle für jedes Produkt eine Menge zwischen 1 und 999.
Saving order…|جارٍ حفظ الطلب…|Bestellung wird gespeichert…
Order saved and awaiting transfer review|تم حفظ الطلب بانتظار التحويل ومراجعته|Bestellung gespeichert und wartet auf die Überweisungsprüfung
Order saved and awaiting transfer review.|تم حفظ الطلب بانتظار مراجعة التحويل|Bestellung gespeichert und wartet auf die Überweisungsprüfung.
Prices or account details changed. Check your bag and try again.|تغيّرت الأسعار أو بيانات الحساب. راجع السلة قبل إعادة الإرسال.|Preise oder Kontodaten haben sich geändert. Prüfe deinen Warenkorb und versuche es erneut.
Could not confirm that the order was saved. Try again.|تعذّر تأكيد حفظ الطلب. أعد المحاولة.|Das Speichern der Bestellung konnte nicht bestätigt werden. Versuche es erneut.
Choose photo|اختيار صورة|Foto auswählen
No photo selected|لم تُحدّد صورة|Kein Foto ausgewählt
Verify your email before checkout|أكّد بريدك الإلكتروني قبل إتمام الطلب|Bestätige deine E-Mail-Adresse vor dem Kauf
`.trim().split("\n").map(line => {
        const [english, arabic, german] = line.split("|");
        return [english, {ar: arabic, de: german}];
    }));

    const arabicLabels = new Map([...labels].map(([en, values]) => [values.ar, { en, ...values }]));
    const productNames = new Set(typeof PRODUCTS === "undefined" ? [] : PRODUCTS.map(item => item.name));
    const textRecords = new WeakMap();
    const attributeRecords = new WeakMap();
    const buttons = [...document.querySelectorAll("[data-interface-language]")];
    const attributes = ["placeholder", "aria-label", "title", "alt"];
    let language = "en";
    try { language = localStorage.getItem("bys-interface-language") || "en"; } catch {}

    function translated(value) {
        const key = value.trim();
        if (!key || productNames.has(key)) return value;
        const digits = text => language === "ar" ? text.replace(/[0-9]/g, digit => "٠١٢٣٤٥٦٧٨٩"[digit]) : text;
        let replacement = labels.get(key)?.[language] ?? arabicLabels.get(key)?.[language];
        const market = /^(لبنان|سوريا|الأردن|الكويت|مصر|ألمانيا|الإمارات العربية المتحدة) \((USD|SYP|JOD|KWD|EGP|EUR|AED)\)$/.exec(key);
        if (market) {
            const regions = { USD: "LB", SYP: "SY", JOD: "JO", KWD: "KW", EGP: "EG", EUR: "DE", AED: "AE" };
            replacement = new Intl.DisplayNames([language], { type: "region" }).of(regions[market[2]]) + " (" + market[2] + ")";
        }
        if (/^[+−-]?\d[\d:+% \u00a0.-]*$/.test(key)) replacement = digits(key);
        if (/^\d+(?:[.,]\d+)?\s*(?:ml|g|kg|capsules|pieces)$/i.test(key)) {
            const units = { ml: "مل", g: "غ", kg: "كغ", capsules: "كبسولة", pieces: "قطعة" };
            replacement = language === "ar" ? digits(key).replace(/[a-z]+$/i, unit => units[unit.toLowerCase()]) : key;
        }
        const count = /^(\d+) (Products|items?)$/.exec(key);
        const email = /^Account email: (.+)$/.exec(key);
        if (!replacement && email && language !== "en") {
            replacement = (language === "ar" ? "بريد الحساب: " : "Konto-E-Mail: ") + email[1];
        }
        if (!replacement && count && language !== "en") {
            const [, number, type] = count;
            replacement = language === "ar" ? digits(number) + (type === "Products" ? " منتجات" : " عناصر")
                : number + (type === "Products" ? " Produkte" : " Artikel");
        }
        return replacement ? value.replace(key, digits(replacement)) : value;
    }

    window.bysTranslate = translated;

    function applyText(node) {
        const parent = node.parentElement;
        if (!parent || parent.closest("[data-no-translate],script,style,textarea,#openingSkip,.product-title,.product-detail h2,.store-product-description")) return;
        const previous = textRecords.get(node);
        const original = previous?.rendered === node.data ? previous.original : node.data;
        const rendered = translated(original);
        textRecords.set(node, {original, rendered});
        if (node.data !== rendered) {
            if (parent.tagName === "OPTION" && !parent.hasAttribute("value")) parent.value = original.trim();
            node.data = rendered;
        }
    }

    function applyAttributes(element) {
        if (element.closest("#openingSkip,[data-interface-language]")) return;
        let records = attributeRecords.get(element);
        if (!records) attributeRecords.set(element, records = {});
        for (const name of attributes) {
            const value = element.getAttribute(name);
            if (value === null) continue;
            const original = records[name]?.rendered === value ? records[name].original : value;
            const rendered = translated(original);
            records[name] = {original, rendered};
            if (value !== rendered) element.setAttribute(name, rendered);
        }
    }

    function walk(node) {
        if (node.nodeType === Node.TEXT_NODE) return applyText(node);
        if (node.nodeType !== Node.ELEMENT_NODE) return;
        applyAttributes(node);
        const walker = document.createTreeWalker(node, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT);
        while (walker.nextNode()) {
            const next = walker.currentNode;
            if (next.nodeType === Node.TEXT_NODE) applyText(next);
            else applyAttributes(next);
        }
    }

    function select(code, remember = true) {
        language = ["ar", "en", "de"].includes(code) ? code : "en";
        document.documentElement.lang = language;
        document.documentElement.dir = language === "ar" ? "rtl" : "ltr";
        buttons.forEach(button => button.setAttribute("aria-pressed", String(button.dataset.interfaceLanguage === language)));
        document.querySelectorAll(".active-language-code").forEach(node => node.textContent = language.toUpperCase());
        try { if (remember) localStorage.setItem("bys-interface-language", language); } catch {}
        walk(document.body);
        document.dispatchEvent(new Event("bys-language-change"));
    }

    const picker = document.querySelector(".interface-language-picker");
    buttons.forEach(button => button.addEventListener("click", () => {
        select(button.dataset.interfaceLanguage);
        if (button.closest(".interface-language-picker")) {
            picker.open = false;
            picker.querySelector("summary").focus();
        }
    }));
    document.addEventListener("click", event => {
        if (picker.open && !picker.contains(event.target)) picker.open = false;
    });
    picker.addEventListener("keydown", event => {
        if (event.key !== "Escape" || !picker.open) return;
        picker.open = false;
        picker.querySelector("summary").focus();
    });
    select(language, false);
    new MutationObserver(records => {
        for (const record of records) {
            if (record.type === "characterData") applyText(record.target);
            else if (record.type === "attributes") applyAttributes(record.target);
            else record.addedNodes.forEach(walk);
        }
    }).observe(document.body, {subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: attributes});
})();
