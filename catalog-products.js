const CATEGORIES = [
    { name: "Bundle", image: "images/categories/bundle.webp", words: ["bundle"] },
    { name: "Offers", image: "images/categories/offers.webp", words: [] },
    { name: "Skincare", image: "images/categories/glow-skin.png", words: ["face", "serum", "cream", "toner", "cleanser", "eye", "collagen", "niacinamide", "vitamin c", "skin"] },
    { name: "Body Care", image: "images/categories/bbl-weight-gain.png", words: ["body", "cellulite", "stretch", "butter", "hand", "foot", "firming"] },
    { name: "Hair Care", image: "images/categories/hair-nails.png", words: ["hair", "shampoo", "conditioner", "scalp"] },
    { name: "Perfumes", image: "images/categories/mens-performance.png", words: ["perfume", "fragrance", "splash", "eau de"] },
    { name: "Feminine Care", image: "images/categories/feminine-care-libido.png", words: ["intimate", "feminine", "vaginal"] },
    { name: "Bath & Body", image: "images/categories/flat-tummy-weight-loss-detox.png", words: ["bath", "soap", "loofah", "scrub", "moroccan"] },
    { name: "Sun Care", image: "images/categories/vitamins-wellness.png", words: ["sun", "spf", "sunscreen"] },
    { name: "Accessories", image: "images/categories/gym-fitness.png", words: ["accessor", "brush", "loofah"] }
];

const BYS_NEW_PRODUCT_ID = /^new-[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/;
const BYS_PRODUCT_IMAGE = /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/;

function mergeBysCatalog(originalProducts, documents) {
    const overrides = new Map(documents.map(product => [product.id, product]));
    const categories = new Set(CATEGORIES.map(category => category.name));
    const hasDetails = product => typeof product?.name === "string" && product.name.trim()
        && typeof product.brand === "string" && product.brand.trim() && categories.has(product.category);
    const merge = (base, override) => ({
        ...base,
        code: String(override?.code ?? base.code ?? "0"),
        ...(hasDetails(override) ? {
            name: override.name, brand: override.brand, category: override.category, unit: override.unit || ""
        } : {}),
        description: override?.description ?? base.description ?? "",
        image: BYS_PRODUCT_IMAGE.test(override?.image || "") ? override.image : base.image,
        prices: { ...base.prices, ...override?.prices },
        oldPrices: { ...base.oldPrices, ...override?.oldPrices }
    });
    const products = Array.from(originalProducts.values(), base => merge(base, overrides.get(base.id)));
    const added = documents.filter(product => BYS_NEW_PRODUCT_ID.test(product.id)
        && !originalProducts.has(product.id) && hasDetails(product));
    added.sort((a, b) => (a.createdAt?.seconds ?? 0) - (b.createdAt?.seconds ?? 0) || a.id.localeCompare(b.id));
    return products.concat(added.map(product => merge({
        id: product.id, image: "images/products/placeholder.webp", prices: {}
    }, product)));
}

function categoryOf(product) {
    // اعتماد القسم المكتوب في catalog.js بدلاً من تخمينه من الاسم
    if (CATEGORIES.some((category) => category.name === product.category)) {
        return product.category;
    }

    // توافق مع المنتجات القديمة التي لا تحتوي على category
    const name = String(product.name || "").toLowerCase();
    return CATEGORIES.find((category) =>
        category.words.some((word) => name.includes(word))
    )?.name || "Skincare";
}
