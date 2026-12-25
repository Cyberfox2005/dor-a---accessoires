import type { Locale, OrderStatus } from '../../shared/types';

export interface Translations {
  codBanner: string;
  navShop: string;
  navNecklaces: string;
  navRings: string;
  navGiftBoxes: string;
  navAdmin: string;
  bag: string;
  heroSlogan: string;
  heroTitle: string;
  heroSubtitle: string;
  shopCollection: string;
  exploreCategories: string;
  categoriesHeading: string;
  categoriesLead: string;
  bestSellersHeading: string;
  bestSellersLead: string;
  viewAll: string;
  trustCodTitle: string;
  trustCodDesc: string;
  trustShippingTitle: string;
  trustShippingDesc: string;
  trustPackagingTitle: string;
  trustPackagingDesc: string;
  catalogTitle: string;
  searchPlaceholder: string;
  allCategories: string;
  maxPrice: string;
  noResults: string;
  resetFilters: string;
  inStock: string;
  lowStock: string;
  outOfStock: string;
  leftInStock: string;
  quickAdd: string;
  addToCart: string;
  orderNow: string;
  addedToCart: string;
  selectVariant: string;
  colorLabel: string;
  sizeLabel: string;
  materialLabel: string;
  backToShop: string;
  relatedHeading: string;
  cartTitle: string;
  emptyCart: string;
  continueShopping: string;
  subtotal: string;
  shippingAtCheckout: string;
  proceedCheckout: string;
  remove: string;
  checkoutTitle: string;
  checkoutSubtitle: string;
  fullName: string;
  phone: string;
  wilaya: string;
  selectWilaya: string;
  commune: string;
  deliveryType: string;
  homeDelivery: string;
  stopDesk: string;
  address: string;
  addressOptional: string;
  notes: string;
  orderSummary: string;
  shippingFee: string;
  total: string;
  placeOrder: string;
  placingOrder: string;
  codNote: string;
  confirmationTitle: string;
  confirmationLead: string;
  referenceLabel: string;
  backHome: string;
  footerTagline: string;
  footerAccessoires: string;
  footerRights: string;
  themeDark: string;
  themeLight: string;
  statusLabels: Record<OrderStatus, string>;
  adminTitle: string;
  adminLogin: string;
  adminSetupTitle: string;
  adminSetupLead: string;
  adminEmail: string;
  adminPassword: string;
  adminSignIn: string;
  adminCreateAccount: string;
  adminLogout: string;
  adminTabDashboard: string;
  adminTabOrders: string;
  adminTabProducts: string;
  adminTabShipping: string;
  kpiRevenue: string;
  kpiNewOrders: string;
  kpiConfirmed: string;
  kpiLowStock: string;
  exportCsv: string;
  addProduct: string;
  editProduct: string;
  saveChanges: string;
  cancel: string;
}

export const TRANSLATIONS: Record<Locale, Translations> = {
  fr: {
    codBanner: 'Paiement à la livraison · 58 Wilayas d’Algérie · Écrin cadeau offert',
    navShop: 'Boutique',
    navNecklaces: 'Colliers',
    navRings: 'Bagues',
    navGiftBoxes: 'Coffrets',
    navAdmin: 'Admin',
    bag: 'Panier',
    heroSlogan: 'accessoires · more than accessories',
    heroTitle: 'L’éclat discret de l’or champagne, pensé pour chaque instant.',
    heroSubtitle:
      'Bijoux raffinés en acier inoxydable doré 18K et perles naturelles. Commandez sans compte avec paiement à la livraison partout en Algérie.',
    shopCollection: 'Découvrir la collection',
    exploreCategories: 'Voir les catégories',
    categoriesHeading: 'Nos Univers',
    categoriesLead: 'Cinq collections intemporelles sculptées avec mesure.',
    bestSellersHeading: 'Pièces Iconiques',
    bestSellersLead: 'Les créations les plus choisies par nos clientes à travers l’Algérie.',
    viewAll: 'Tout voir',
    trustCodTitle: 'Paiement à la livraison',
    trustCodDesc: 'Réglez en espèces à la réception, sans création de compte ni carte bancaire.',
    trustShippingTitle: 'Livraison 58 Wilayas',
    trustShippingDesc: 'Expédition rapide à domicile ou en point Stop-Desk sous 24 à 72 heures.',
    trustPackagingTitle: 'Écrin velours offert',
    trustPackagingDesc: 'Chaque pièce arrive dans notre coffret signature bordeaux et ruban satin.',
    catalogTitle: 'La Boutique',
    searchPlaceholder: 'Rechercher un bijou…',
    allCategories: 'Toutes les catégories',
    maxPrice: 'Prix max',
    noResults: 'Aucune pièce ne correspond à votre recherche.',
    resetFilters: 'Réinitialiser',
    inStock: 'En stock',
    lowStock: 'Stock limité',
    outOfStock: 'Rupture de stock',
    leftInStock: 'restants',
    quickAdd: 'Ajouter',
    addToCart: 'Ajouter au panier',
    orderNow: 'Commander maintenant',
    addedToCart: 'Ajouté au panier',
    selectVariant: 'Options',
    colorLabel: 'Finition',
    sizeLabel: 'Taille',
    materialLabel: 'Matière',
    backToShop: 'Retour à la boutique',
    relatedHeading: 'Vous aimerez aussi',
    cartTitle: 'Votre Panier',
    emptyCart: 'Votre panier est actuellement vide.',
    continueShopping: 'Parcourir la collection',
    subtotal: 'Sous-total',
    shippingAtCheckout: 'Frais de livraison calculés selon votre wilaya.',
    proceedCheckout: 'Finaliser la commande',
    remove: 'Retirer',
    checkoutTitle: 'Commande à la livraison',
    checkoutSubtitle: 'Aucune inscription requise. Renseignez vos coordonnées pour expédition.',
    fullName: 'Nom complet',
    phone: 'Téléphone (05 / 06 / 07)',
    wilaya: 'Wilaya',
    selectWilaya: 'Sélectionnez une wilaya',
    commune: 'Commune',
    deliveryType: 'Mode de livraison',
    homeDelivery: 'À domicile',
    stopDesk: 'Stop-Desk (Bureau)',
    address: 'Adresse de livraison',
    addressOptional: 'Bureau Stop-Desk (optionnel)',
    notes: 'Notes (optionnel)',
    orderSummary: 'Récapitulatif',
    shippingFee: 'Livraison',
    total: 'Total à payer',
    placeOrder: 'Confirmer la commande',
    placingOrder: 'Enregistrement…',
    codNote: 'Vous payez uniquement à la réception de votre commande.',
    confirmationTitle: 'Merci pour votre commande',
    confirmationLead: 'Notre équipe vous appellera prochainement pour confirmer l’expédition.',
    referenceLabel: 'Référence commande',
    backHome: 'Retour à l’accueil',
    footerTagline: 'more than accessories',
    footerAccessoires: 'accessoires',
    footerRights: 'Tous droits réservés.',
    themeDark: 'Mode sombre',
    themeLight: 'Mode clair',
    statusLabels: {
      Pending: 'En attente',
      Confirmed: 'Confirmée',
      Shipped: 'Expédiée',
      Delivered: 'Livrée',
      Cancelled: 'Annulée',
    },
    adminTitle: 'Administration DORÉA',
    adminLogin: 'Connexion Administrateur',
    adminSetupTitle: 'Initialiser le compte Administrateur',
    adminSetupLead: 'Créez le premier accès administrateur sécurisé pour gérer la boutique.',
    adminEmail: 'Email',
    adminPassword: 'Mot de passe',
    adminSignIn: 'Se connecter',
    adminCreateAccount: 'Créer l’accès admin',
    adminLogout: 'Déconnexion',
    adminTabDashboard: 'Tableau de bord',
    adminTabOrders: 'Commandes',
    adminTabProducts: 'Produits',
    adminTabShipping: 'Livraison (58 Wilayas)',
    kpiRevenue: 'Chiffre d’affaires',
    kpiNewOrders: 'Nouvelles commandes',
    kpiConfirmed: 'Confirmées & Expédiées',
    kpiLowStock: 'Alertes stock faible',
    exportCsv: 'Exporter CSV',
    addProduct: 'Ajouter un produit',
    editProduct: 'Modifier le produit',
    saveChanges: 'Enregistrer',
    cancel: 'Annuler',
  },
  ar: {
    codBanner: 'الدفع عند الاستلام · 58 ولاية جزائرية · علبة هدايا فاخرة مجانية',
    navShop: 'المتجر',
    navNecklaces: 'عقود',
    navRings: 'خواتم',
    navGiftBoxes: 'علب هدايا',
    navAdmin: 'الإدارة',
    bag: 'السلة',
    heroSlogan: 'accessoires · أكثر من مجرد إكسسوارات',
    heroTitle: 'بريق الذهب الهادئ، مصمم لكل لحظة استثنائية.',
    heroSubtitle:
      'مجوهرات راقية من الفولاذ المقاوم للصدأ المطلي بالذهب عيار 18 واللؤلؤ الطبيعي. اطلبي مباشرة بدون حساب مع الدفع عند الاستلام في جميع الولايات.',
    shopCollection: 'تصفح المتجر',
    exploreCategories: 'استكشف التصنيفات',
    categoriesHeading: 'تشكيلاتنا',
    categoriesLead: 'خمس مجموعات أنيقة بتصاميم خالدة ومتوازنة.',
    bestSellersHeading: 'الأكثر مبيعاً',
    bestSellersLead: 'القطع المفضلة لدى عميلاتنا عبر كافة أنحاء الجزائر.',
    viewAll: 'عرض الكل',
    trustCodTitle: 'الدفع عند الاستلام',
    trustCodDesc: 'ادفعي نقداً عند استلام طلبك دون الحاجة لإنشاء حساب أو بطاقة بنكية.',
    trustShippingTitle: 'توصيل لـ 58 ولاية',
    trustShippingDesc: 'شحن سريع لباب المنزل أو لمكتب التوصيل (Stop-Desk) خلال 24 إلى 72 ساعة.',
    trustPackagingTitle: 'تغليف فاخر مجاني',
    trustPackagingDesc: 'تصلك كل قطعة داخل علبتنا المخملية العنابية بشريط الساتان الذهبي.',
    catalogTitle: 'المتجر',
    searchPlaceholder: 'ابحثي عن قطعة…',
    allCategories: 'كل التصنيفات',
    maxPrice: 'الحد الأقصى للسعر',
    noResults: 'لم يتم العثور على منتجات مطابقة للبحث.',
    resetFilters: 'إعادة ضبط',
    inStock: 'متوفر',
    lowStock: 'كمية محدودة',
    outOfStock: 'غير متوفر',
    leftInStock: 'متبقية',
    quickAdd: 'إضافة',
    addToCart: 'أضيفي إلى السلة',
    orderNow: 'اطلبي الآن',
    addedToCart: 'تمت الإضافة للسلة',
    selectVariant: 'الخيارات',
    colorLabel: 'اللون',
    sizeLabel: 'المقاس',
    materialLabel: 'الخامة',
    backToShop: 'العودة للمتجر',
    relatedHeading: 'قد يعجبك أيضاً',
    cartTitle: 'سلة التسوق',
    emptyCart: 'سلتك فارغة حالياً.',
    continueShopping: 'تصفح المتجر',
    subtotal: 'المجموع الفرعي',
    shippingAtCheckout: 'تُحسب رسوم التوصيل حسب الولاية عند إتمام الطلب.',
    proceedCheckout: 'إتمام الطلب',
    remove: 'إزالة',
    checkoutTitle: 'إتمام الطلب (الدفع عند الاستلام)',
    checkoutSubtitle: 'لا حاجة للتسجيل. أدخلي معلومات التوصيل مباشرة.',
    fullName: 'الاسم الكامل',
    phone: 'رقم الهاتف (05 / 06 / 07)',
    wilaya: 'الولاية',
    selectWilaya: 'اختاري الولاية',
    commune: 'البلدية',
    deliveryType: 'طريقة التوصيل',
    homeDelivery: 'توصيل إلى المنزل',
    stopDesk: 'استلام من المكتب (Stop-Desk)',
    address: 'العنوان الكامل',
    addressOptional: 'مكتب الاستلام (اختياري)',
    notes: 'ملاحظات إضافية (اختياري)',
    orderSummary: 'ملخص الطلب',
    shippingFee: 'رسوم التوصيل',
    total: 'المجموع الكلي',
    placeOrder: 'تأكيد الطلب',
    placingOrder: 'جارٍ تسجيل الطلب…',
    codNote: 'يتم الدفع نقداً عند استلام طلبيتك فقط.',
    confirmationTitle: 'شكراً لثقتك بنا',
    confirmationLead: 'سيتصل بك فريقنا قريباً لتأكيد الطلب وشحنه.',
    referenceLabel: 'رقم الطلب',
    backHome: 'العودة للرئيسية',
    footerTagline: 'more than accessories',
    footerAccessoires: 'accessoires',
    footerRights: 'جميع الحقوق محفوظة.',
    themeDark: 'الوضع الداكن',
    themeLight: 'الوضع الفاتح',
    statusLabels: {
      Pending: 'قيد الانتظار',
      Confirmed: 'مؤكدة',
      Shipped: 'قيد الشحن',
      Delivered: 'تم التسليم',
      Cancelled: 'ملغاة',
    },
    adminTitle: 'لوحة تحكم دوريا',
    adminLogin: 'تسجيل دخول الإدارة',
    adminSetupTitle: 'إعداد حساب الإدارة الأول',
    adminSetupLead: 'أنشئي كلمة مرور آمنة لإدارة المنتجات والطلبيات وأسعار التوصيل.',
    adminEmail: 'البريد الإلكتروني',
    adminPassword: 'كلمة المرور',
    adminSignIn: 'دخول',
    adminCreateAccount: 'إنشاء الحساب',
    adminLogout: 'تسجيل الخروج',
    adminTabDashboard: 'الإحصائيات',
    adminTabOrders: 'الطلبيات',
    adminTabProducts: 'المنتجات',
    adminTabShipping: 'التوصيل (58 ولاية)',
    kpiRevenue: 'إجمالي المبيعات',
    kpiNewOrders: 'طلبات جديدة',
    kpiConfirmed: 'طلبات مؤكدة ومشحونة',
    kpiLowStock: 'تنبيهات نفاد المخزون',
    exportCsv: 'تصدير CSV',
    addProduct: 'إضافة منتج',
    editProduct: 'تعديل المنتج',
    saveChanges: 'حفظ التغييرات',
    cancel: 'إلغاء',
  },
  en: {
    codBanner: 'Cash on Delivery · 58 Algerian Wilayas · Complimentary gift packaging',
    navShop: 'Shop',
    navNecklaces: 'Necklaces',
    navRings: 'Rings',
    navGiftBoxes: 'Gift Boxes',
    navAdmin: 'Admin',
    bag: 'Bag',
    heroSlogan: 'accessoires · more than accessories',
    heroTitle: 'Quiet champagne gold crafted for every moment.',
    heroSubtitle:
      'Refined 18K gold-plated stainless steel jewelry and freshwater pearls. Order as a guest with Cash on Delivery across all 58 wilayas.',
    shopCollection: 'Shop Collection',
    exploreCategories: 'Browse Categories',
    categoriesHeading: 'Collections',
    categoriesLead: 'Five timeless edits shaped with calm proportion.',
    bestSellersHeading: 'Best Sellers',
    bestSellersLead: 'Signature pieces favored across Algeria.',
    viewAll: 'View all',
    trustCodTitle: 'Cash on Delivery',
    trustCodDesc: 'Pay in cash when your parcel arrives — no account or card required.',
    trustShippingTitle: '58-Wilaya Delivery',
    trustShippingDesc: 'Fast courier delivery to your home or Stop-Desk office in 24–72 hours.',
    trustPackagingTitle: 'Velvet Gift Packaging',
    trustPackagingDesc: 'Every order arrives in our burgundy velvet box tied with champagne satin.',
    catalogTitle: 'The Catalog',
    searchPlaceholder: 'Search pieces…',
    allCategories: 'All Categories',
    maxPrice: 'Max price',
    noResults: 'No jewelry pieces match your filters.',
    resetFilters: 'Reset filters',
    inStock: 'In Stock',
    lowStock: 'Low Stock',
    outOfStock: 'Out of Stock',
    leftInStock: 'left',
    quickAdd: 'Quick add',
    addToCart: 'Add to Cart',
    orderNow: 'Order Now',
    addedToCart: 'Added to Bag',
    selectVariant: 'Options',
    colorLabel: 'Finish',
    sizeLabel: 'Size',
    materialLabel: 'Material',
    backToShop: 'Back to Shop',
    relatedHeading: 'You may also like',
    cartTitle: 'Your Bag',
    emptyCart: 'Your bag is currently empty.',
    continueShopping: 'Shop Collection',
    subtotal: 'Subtotal',
    shippingAtCheckout: 'Delivery fee calculated by wilaya at checkout.',
    proceedCheckout: 'Proceed to Checkout',
    remove: 'Remove',
    checkoutTitle: 'Guest Cash on Delivery',
    checkoutSubtitle: 'No sign-up needed. Enter your shipping details to place your order.',
    fullName: 'Full Name',
    phone: 'Phone Number (05 / 06 / 07)',
    wilaya: 'Wilaya',
    selectWilaya: 'Select a wilaya',
    commune: 'Commune',
    deliveryType: 'Delivery Type',
    homeDelivery: 'Home Delivery',
    stopDesk: 'Stop-Desk Pickup',
    address: 'Street Address',
    addressOptional: 'Stop-Desk Branch (optional)',
    notes: 'Order Notes (optional)',
    orderSummary: 'Order Summary',
    shippingFee: 'Delivery Fee',
    total: 'Total Due',
    placeOrder: 'Confirm Order',
    placingOrder: 'Submitting…',
    codNote: 'You pay only upon receiving your parcel.',
    confirmationTitle: 'Order Confirmed',
    confirmationLead: 'Our team will call you shortly to confirm dispatch.',
    referenceLabel: 'Order Reference',
    backHome: 'Back to Home',
    footerTagline: 'more than accessories',
    footerAccessoires: 'accessoires',
    footerRights: 'All rights reserved.',
    themeDark: 'Dark mode',
    themeLight: 'Light mode',
    statusLabels: {
      Pending: 'Pending',
      Confirmed: 'Confirmed',
      Shipped: 'Shipped',
      Delivered: 'Delivered',
      Cancelled: 'Cancelled',
    },
    adminTitle: 'DORÉA Admin',
    adminLogin: 'Admin Sign In',
    adminSetupTitle: 'Set Up Admin Account',
    adminSetupLead: 'Create the first protected administrator login to manage your storefront.',
    adminEmail: 'Email',
    adminPassword: 'Password',
    adminSignIn: 'Sign In',
    adminCreateAccount: 'Create Admin Account',
    adminLogout: 'Sign Out',
    adminTabDashboard: 'Dashboard',
    adminTabOrders: 'Orders',
    adminTabProducts: 'Products',
    adminTabShipping: 'Shipping (58 Wilayas)',
    kpiRevenue: 'Total Revenue',
    kpiNewOrders: 'New Orders',
    kpiConfirmed: 'Confirmed & Shipped',
    kpiLowStock: 'Low Stock Alerts',
    exportCsv: 'Export CSV',
    addProduct: 'Add Product',
    editProduct: 'Edit Product',
    saveChanges: 'Save Changes',
    cancel: 'Cancel',
  },
};
