import { ar } from "./locales/ar";
import { en, type MessageKey } from "./locales/en";
import { DEFAULT_LOCALE, type Locale, type TranslationParams } from "./types";

export * from "./types";
export type { MessageKey };

const dictionaries: Record<Locale, Record<MessageKey, string>> = { ar, en };

export function getDictionary(locale: Locale): Record<MessageKey, string> {
  return dictionaries[locale] ?? dictionaries[DEFAULT_LOCALE];
}

export function translate(locale: Locale, key: MessageKey, params?: TranslationParams): string {
  const template = getDictionary(locale)[key] ?? dictionaries[DEFAULT_LOCALE][key] ?? key;
  if (!params) return template;

  return template.replace(/\{(\w+)\}/g, (match, name: string) =>
    name in params ? String(params[name]) : match,
  );
}

/** Cookie values are untrusted input — anything unknown falls back to the default. */
export function readLocale(value?: string | null): Locale {
  return value === "en" || value === "ar" ? value : DEFAULT_LOCALE;
}

/** Pick the Arabic or English value of a bilingual field coming from the API. */
export function pick(locale: Locale, arabic?: string | null, english?: string | null): string {
  const value = locale === "ar" ? arabic || english : english || arabic;
  return value ?? "";
}

/**
 * Brand names live in settings so the shop can be renamed without a deploy.
 * The Arabic name is the primary one for the Syrian market.
 */
export function brandName(
  locale: Locale,
  settings: { store_name?: string | null; store_name_ar?: string | null },
): string {
  if (locale === "ar") return settings.store_name_ar || "لانجري كوين";
  return settings.store_name || "Lingerie Queen";
}

const NAV_KEYS: Record<string, MessageKey> = {
  lingerie: "nav.lingerie",
  sleepwear: "nav.sleepwear",
  "new in": "nav.newIn",
  "new arrivals": "nav.newIn",
  clothing: "nav.clothing",
  accessories: "nav.accessories",
  "the soft edit": "nav.softEdit",
  shop: "nav.shop",
  branches: "nav.branches",
  collections: "nav.collections",
  sale: "nav.sale",
};

const PAGE_KEYS: Record<string, MessageKey> = {
  "our story": "page.ourStory",
  "shipping & returns": "page.shipping",
  "care guide": "page.care",
  "privacy policy": "page.privacy",
  "terms & conditions": "page.terms",
};

/**
 * Menu labels are stored in English in the database, so known labels are
 * translated by name; anything unrecognised is shown as-is.
 */
export function navLabel(locale: Locale, label: string): string {
  const key = NAV_KEYS[label.trim().toLowerCase()];
  return key ? translate(locale, key) : label;
}

export function pageLabel(locale: Locale, label: string): string {
  const key = PAGE_KEYS[label.trim().toLowerCase()];
  return key ? translate(locale, key) : label;
}

const ARABIC_COPY: Record<string, string> = {
  "Home": "الرئيسية", "Shop": "تسوقي", "Shopping bag": "حقيبة التسوق", "Checkout": "إتمام الطلب",
  "The collection": "التشكيلة", "All pieces": "كل القطع", "Collections": "التشكيلات", "Collection": "تشكيلة",
  "Category": "قسم", "Shop by category": "تسوقي حسب القسم", "The house": "الدار", "More from the house": "المزيد من الدار",
  "Search": "بحث", "Filters": "التصفية", "Availability": "التوفر", "In stock": "متوفر",
  "On sale": "ضمن التخفيضات", "Size": "المقاس", "Colour": "اللون", "Brand": "العلامة", "Price": "السعر",
  "Newest": "الأحدث", "Most loved": "الأكثر محبة", "Price: low to high": "السعر: من الأقل للأعلى",
  "Price: high to low": "السعر: من الأعلى للأقل", "Alphabetical": "حسب الاسم", "Search this collection": "ابحثي في هذه التشكيلة",
  "Loading": "جارٍ التحميل", "updating…": "جارٍ التحديث…", "piece": "قطعة", "pieces": "قطع", "Clear filters": "مسح التصفية",
  "Nothing here — yet.": "لا توجد قطع هنا بعد.", "Try removing a filter or exploring the full collection.": "جرّبي إزالة أحد خيارات التصفية أو تصفّح كل القطع.",
  "We could not load these pieces.": "تعذّر تحميل هذه القطع.", "View": "عرض", "View all": "عرض الكل",
  "Welcome back": "أهلاً بعودتك", "Join the house": "انضمي إلى الدار", "Sign in to your account": "سجّلي الدخول إلى حسابك",
  "Create your account": "أنشئي حسابك", "Full name": "الاسم الكامل", "Email": "البريد الإلكتروني", "Phone": "رقم الهاتف",
  "Phone (optional)": "رقم الهاتف (اختياري)", "Password": "كلمة المرور", "Confirm password": "تأكيد كلمة المرور",
  "Sign in": "تسجيل الدخول", "Create account": "إنشاء حساب", "Already have an account?": "لديك حساب بالفعل؟",
  "Your orders, saved addresses and wishlist await.": "طلباتك وعناوينك والقطع المفضلة بانتظارك.",
  "A few details and your Lingerie Queen experience is ready.": "بضع معلومات ويصبح حسابك في لانجري كوين جاهزاً.",
  "Pieces made to feel like you.": "قطع صُممت لتشبهك.", "Save the pieces you love, follow your orders and check out in a moment.": "احفظي قطعك المفضلة وتابعي طلباتك وأكملي الشراء بسهولة.",
  "Your bag": "حقيبتك", "Your bag is empty.": "حقيبتك فارغة.", "The pieces you choose will live here. Start with the new arrivals.": "ستظهر هنا القطع التي تختارينها. ابدئي بما وصل حديثاً.",
  "Discover the collection": "اكتشفي التشكيلة", "Continue shopping": "متابعة التسوق", "Piece": "القطعة", "Quantity": "الكمية",
  "Total": "الإجمالي", "Order summary": "ملخص الطلب", "Subtotal": "المجموع الفرعي", "Discount": "الخصم", "Delivery": "التوصيل",
  "Complimentary": "مجاني", "Complimentary delivery unlocked.": "حصلتِ على توصيل مجاني.", "Promo code": "رمز الخصم", "Apply": "تطبيق",
  "Enter an available promotion code.": "أدخلي رمز خصم متاحاً.", "Cash on delivery · Bank transfer · Syrian pounds": "الدفع عند الاستلام · حوالة بنكية · الليرة السورية",
  "There is nothing to check out yet.": "لا توجد قطع لإتمام الطلب بعد.", "Add a few pieces to your bag and return when you are ready.": "أضيفي بعض القطع إلى حقيبتك ثم عودي عندما تصبحين جاهزة.",
  "Secure checkout": "دفع آمن", "Complete your order": "أكملي طلبك", "Contact": "معلومات التواصل", "Where we can reach you about this order.": "كيف يمكننا التواصل معك بخصوص الطلب.",
  "Delivery address": "عنوان التوصيل", "We deliver across Syria and selected nearby areas.": "نوصل إلى جميع أنحاء سوريا ومناطق قريبة مختارة.",
  "Address": "العنوان", "Apartment, building, floor": "الشقة، البناء، الطابق", "City": "المدينة", "Area / neighbourhood": "المنطقة / الحي", "Country": "الدولة",
  "Delivery notes (optional)": "ملاحظات التوصيل (اختياري)", "Payment": "الدفع", "Choose how you would like to pay.": "اختاري طريقة الدفع المناسبة.",
  "Order notes (optional)": "ملاحظات الطلب (اختياري)", "Your order": "طلبك", "Place order": "تأكيد الطلب", "Back to bag": "العودة إلى الحقيبة",
  "Cash on delivery": "الدفع عند الاستلام", "Bank transfer / in store": "حوالة بنكية / في المتجر", "Card payment": "الدفع بالبطاقة",
  "Order confirmed": "تم تأكيد الطلب", "Your pieces": "قطعك", "Track an order": "تتبّع طلب", "Track this order": "تتبّع هذا الطلب",
  "There is no recent order here.": "لا يوجد طلب حديث هنا.", "Delivery details are on your confirmation email.": "تفاصيل التوصيل موجودة في رسالة تأكيد الطلب.",
  "Description": "الوصف", "Details": "التفاصيل", "Care": "العناية", "House": "الدار", "Fabric": "القماش", "Style": "التصميم",
  "New arrival": "وصل حديثاً", "Add to bag": "أضيفي إلى الحقيبة", "Join the waitlist": "انضمي إلى قائمة الانتظار",
  "No reviews yet. Be the first to share your thoughts.": "لا توجد تقييمات بعد. كوني أول من يشارك رأيه.", "Write a review": "اكتبي تقييماً",
  "Your name": "اسمك", "How does it feel? How does it fit?": "كيف كان ملمسها ومقاسها؟", "You may also love": "قد يعجبك أيضاً", "Size guide": "دليل المقاسات",
  "Your account": "حسابك", "Overview": "نظرة عامة", "Orders": "الطلبات", "Addresses": "العناوين", "Wishlist": "المفضلة",
  "Details & password": "البيانات وكلمة المرور", "Sign out": "تسجيل الخروج", "Recent orders": "الطلبات الأخيرة", "No orders yet.": "لا توجد طلبات بعد.",
  "When you place an order it will appear here with live status updates.": "عند تقديم طلب سيظهر هنا مع تحديثات حالته.", "Your orders": "طلباتك",
  "Default address": "العنوان الافتراضي", "Saved pieces": "القطع المحفوظة", "Nothing saved yet.": "لا توجد قطع محفوظة بعد.",
  "Tap the heart on any piece to keep it here for later.": "اضغطي على القلب بجانب أي قطعة لحفظها هنا.", "Continue browsing": "متابعة التصفح",
  "Received": "تم الاستلام", "Confirmed": "تم التأكيد", "Preparing": "قيد التجهيز", "Shipped": "تم الشحن", "Delivered": "تم التوصيل",
  "Track your order": "تتبّعي طلبك", "Order number": "رقم الطلب", "Find my order": "البحث عن الطلب", "Order details": "تفاصيل الطلب",
  "This page has slipped away.": "هذه الصفحة غير موجودة.", "Browse the collection": "تصفّحي التشكيلة", "Return home": "العودة للرئيسية",
  "Try again": "حاولي مجدداً", "Something interrupted us.": "حدث خطأ غير متوقع.", "Please try again in a moment.": "يرجى المحاولة بعد قليل.",
};

/** Translate reusable English UI copy while keeping English available as the secondary locale. */
export function localize(locale: Locale, text?: string | null): string {
  if (!text || locale === "en") return text ?? "";
  return ARABIC_COPY[text] ?? text;
}
