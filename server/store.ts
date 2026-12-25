import fs from 'node:fs';
import path from 'node:path';
import { DEFAULT_SHIPPING_RATES } from '../shared/algeriaWilayas';
import type { Category, Order, Product, ShippingRate } from '../shared/types';
import type { AdminRecord } from './auth';

const DATA_DIR = path.resolve(process.cwd(), 'server', 'data');
const STORE_PATH = path.join(DATA_DIR, 'store.json');

export const ASSET_PATHS = {
  hero: '/src/assets/images/hero_dorea_editorial_1798134979662.jpg',
  necklaces: '/src/assets/images/cat_necklaces_1798134978701.jpg',
  rings: '/src/assets/images/cat_rings_1798134981253.jpg',
  bracelets: '/src/assets/images/cat_bracelets_1798134980214.jpg',
  earrings: '/src/assets/images/cat_earrings_1798134980847.jpg',
  giftBoxes: '/src/assets/images/cat_gift_boxes_1798134980841.jpg',
} as const;

export interface StoreState {
  admin: AdminRecord | null;
  categories: Category[];
  products: Product[];
  shippingRates: ShippingRate[];
  orders: Order[];
  counters: {
    productId: number;
    imageId: number;
    orderId: number;
    orderItemId: number;
  };
}

function buildSeedState(): StoreState {
  const categories: Category[] = [
    {
      id: 1,
      name_ar: 'عقود وقلادات',
      name_fr: 'Colliers',
      name_en: 'Necklaces',
      slug: 'necklaces',
      image: ASSET_PATHS.necklaces,
    },
    {
      id: 2,
      name_ar: 'خواتم',
      name_fr: 'Bagues',
      name_en: 'Rings',
      slug: 'rings',
      image: ASSET_PATHS.rings,
    },
    {
      id: 3,
      name_ar: 'أساور',
      name_fr: 'Bracelets',
      name_en: 'Bracelets',
      slug: 'bracelets',
      image: ASSET_PATHS.bracelets,
    },
    {
      id: 4,
      name_ar: 'أقراط',
      name_fr: "Boucles d'oreilles",
      name_en: 'Earrings',
      slug: 'earrings',
      image: ASSET_PATHS.earrings,
    },
    {
      id: 5,
      name_ar: 'علب هدايا',
      name_fr: 'Coffrets Cadeaux',
      name_en: 'Gift Boxes',
      slug: 'gift-boxes',
      image: ASSET_PATHS.giftBoxes,
    },
  ];

  const products: Product[] = [
    {
      id: 1,
      category_id: 1,
      name: 'Collier Médaillon Solaire',
      name_ar: 'عقد ميدالية الشمس',
      slug: 'collier-medaillon-solaire',
      description:
        'Fine chaîne maille forçat en acier inoxydable doré à l’or champagne 18K, sublimée par un médaillon ovale gravé et une touche de nacre naturelle. Résiste à l’eau et conçu pour le port quotidien.',
      description_ar:
        'سلسلة ناعمة من الفولاذ المقاوم للصدأ المطلي بالذهب الشامبانيا عيار 18، مزينة بميدالية بيضاوية منقوشة ولمسة من عرق اللؤلؤ الطبيعي. مقاومة للماء ومناسبة للارتداء اليومي.',
      price: 4200,
      stock: 18,
      variants_json: {
        colors: ['Or Champagne', 'Or Rose'],
        sizes: ['40 cm', '45 cm', '50 cm'],
        materials: ['Acier Inoxydable 316L', 'Nacre Naturelle'],
      },
      is_active: true,
      is_featured: true,
      images: [
        { id: 1, product_id: 1, image_path: ASSET_PATHS.necklaces, is_primary: true, focal_point: '55% 48%' },
        { id: 2, product_id: 1, image_path: ASSET_PATHS.giftBoxes, is_primary: false, focal_point: '50% 52%' },
      ],
    },
    {
      id: 2,
      category_id: 1,
      name: 'Pendentif Nacre d’Alger',
      name_ar: 'قلادة صدف الجزائر',
      slug: 'pendentif-nacre-dalger',
      description:
        'Un pendentif minimaliste en nacre irisée serti clos dans un contour doré satiné. Livré dans son écrin velours bordeaux signature DORÉA.',
      description_ar:
        'قلادة أنيقة من عرق اللؤلؤ الطبيعي بإطار ذهبي مطفي فاخر. تأتي داخل علبة مخملية عنابية فاخرة من دوريا.',
      price: 3800,
      stock: 4,
      variants_json: {
        colors: ['Or Champagne', 'Perle Ivoire'],
        sizes: ['42 cm', '46 cm'],
        materials: ['Plaqué Or 18K'],
      },
      is_active: true,
      is_featured: true,
      images: [
        { id: 3, product_id: 2, image_path: ASSET_PATHS.necklaces, is_primary: true, focal_point: '42% 54%' },
        { id: 4, product_id: 2, image_path: ASSET_PATHS.hero, is_primary: false, focal_point: '76% 62%' },
      ],
    },
    {
      id: 3,
      category_id: 2,
      name: 'Chevalière Lumière Mat',
      name_ar: 'خاتم سينييت مطفي',
      slug: 'chevaliere-lumiere-mat',
      description:
        'Bague chevalière sculpturale au fini brossé doux. Lignes architecturales équilibrées, idéale portée seule ou accumulée.',
      description_ar:
        'خاتم سينييت بتصميم معماري هادئ وتشطيب ذهبي مطفي ناعم. مثالي للارتداء بمفرده أو مع خواتم أخرى.',
      price: 2900,
      stock: 14,
      variants_json: {
        colors: ['Or Champagne'],
        sizes: ['50', '52', '54', '56'],
        materials: ['Acier Inoxydable Doré 18K'],
      },
      is_active: true,
      is_featured: true,
      images: [
        { id: 5, product_id: 3, image_path: ASSET_PATHS.rings, is_primary: true, focal_point: '50% 48%' },
        { id: 6, product_id: 3, image_path: ASSET_PATHS.hero, is_primary: false, focal_point: '56% 52%' },
      ],
    },
    {
      id: 4,
      category_id: 2,
      name: 'Trio Bagues Épure',
      name_ar: 'مجموعة خواتم إيبور',
      slug: 'trio-bagues-epure',
      description:
        'Coffret composé de trois bagues complémentaires : anneau torsadé, chevalière ovale et solitaire perle d’eau douce.',
      description_ar:
        'مجموعة من ثلاث خواتم متناسقة: خاتم مجدول، خاتم سينييت بيضاوي، وخاتم بلؤلؤة مياه عذبة طبيعية.',
      price: 5400,
      stock: 3,
      variants_json: {
        colors: ['Or Champagne'],
        sizes: ['52', '54', '56'],
        materials: ['Plaqué Or 18K & Perle'],
      },
      is_active: true,
      is_featured: false,
      images: [
        { id: 7, product_id: 4, image_path: ASSET_PATHS.rings, is_primary: true, focal_point: '40% 50%' },
        { id: 8, product_id: 4, image_path: ASSET_PATHS.giftBoxes, is_primary: false, focal_point: '48% 55%' },
      ],
    },
    {
      id: 5,
      category_id: 3,
      name: 'Jonc Sculpté Aura',
      name_ar: 'سوار أورا المنحوت',
      slug: 'jonc-sculpte-aura',
      description:
        'Bracelet manchette ouvert aux courbes organiques polies miroir. Ajustable délicatement au poignet pour un confort absolu.',
      description_ar:
        'سوار مفتوح منحوت بمنحنيات ناعمة ولمعان مصقول كالمرآة. قابل للتعديل بلطف ليناسب المعصم براحة تامة.',
      price: 4600,
      stock: 11,
      variants_json: {
        colors: ['Or Champagne', 'Argent Satiné'],
        sizes: ['S/M Ajustable', 'M/L Ajustable'],
        materials: ['Acier Inoxydable 316L'],
      },
      is_active: true,
      is_featured: true,
      images: [
        { id: 9, product_id: 5, image_path: ASSET_PATHS.bracelets, is_primary: true, focal_point: '38% 50%' },
        { id: 10, product_id: 5, image_path: ASSET_PATHS.giftBoxes, is_primary: false, focal_point: '50% 50%' },
      ],
    },
    {
      id: 6,
      category_id: 3,
      name: 'Chaîne Poignet Finesse',
      name_ar: 'سلسلة معصم ناعمة',
      slug: 'chaine-poignet-finesse',
      description:
        'Bracelet maille fine aérienne muni d’une chaîne d’extension. Un classique intemporel pensé pour être superposé.',
      description_ar:
        'سوار بسلسلة ذهبية ناعمة مزود بحلقة توسعة مرنة. قطعة كلاسيكية خالدة مثالية للتنسيق مع الساعة.',
      price: 2600,
      stock: 22,
      variants_json: {
        colors: ['Or Champagne'],
        sizes: ['16-19 cm'],
        materials: ['Acier Doré 18K'],
      },
      is_active: true,
      is_featured: false,
      images: [
        { id: 11, product_id: 6, image_path: ASSET_PATHS.bracelets, is_primary: true, focal_point: '68% 58%' },
      ],
    },
    {
      id: 7,
      category_id: 4,
      name: 'Créoles Martelées Céleste',
      name_ar: 'أقراط سيليست المطروقة',
      slug: 'creoles-martelees-celeste',
      description:
        'Créoles architecturales légères au fini martelé à la main qui capte subtilement la lumière. Fermoir à charnière sécurisé.',
      description_ar:
        'أقراط دائرية خفيفة بتصميم معماري مطروق يدوياً يعكس الضوء برقة. قفل محكم وآمن للارتداء الطويل.',
      price: 3400,
      stock: 15,
      variants_json: {
        colors: ['Or Champagne'],
        sizes: ['20 mm', '26 mm'],
        materials: ['Plaqué Or 18K Hypoallergénique'],
      },
      is_active: true,
      is_featured: true,
      images: [
        { id: 12, product_id: 7, image_path: ASSET_PATHS.earrings, is_primary: true, focal_point: '36% 52%' },
      ],
    },
    {
      id: 8,
      category_id: 4,
      name: 'Pendantes Perle d’Eau Douce',
      name_ar: 'أقراط اللؤلؤ المتدلية',
      slug: 'pendantes-perle-eau-douce',
      description:
        'Fines chaînes dorées terminées par deux perles naturelles d’eau douce sélectionnées pour leur lustre nacré.',
      description_ar:
        'سلاسل ذهبية رفيعة تنتهي بلؤلؤتي مياه عذبة طبيعيتين مختارتين بعناية لبريقهما اللؤلؤي الهادئ.',
      price: 3600,
      stock: 2,
      variants_json: {
        colors: ['Or & Perle Ivoire'],
        sizes: ['Longueur 38 mm'],
        materials: ['Perle Naturelle & Acier 316L'],
      },
      is_active: true,
      is_featured: false,
      images: [
        { id: 13, product_id: 8, image_path: ASSET_PATHS.earrings, is_primary: true, focal_point: '65% 55%' },
      ],
    },
    {
      id: 9,
      category_id: 5,
      name: 'Coffret Velours Signature',
      name_ar: 'علبة الهدايا المخملية الفاخرة',
      slug: 'coffret-velours-signature',
      description:
        'Notre écrin cadeau emblématique en velours bordeaux profond avec ruban satin champagne. Inclut le collier anneau Éternité et une carte manuscrite.',
      description_ar:
        'علبة الهدايا الأيقونية من المخمل العنابي الفاخر بشريط ستان شامبانيا، تشمل عقد الخاتم الأبدي وبطاقة إهداء خاصة.',
      price: 6900,
      stock: 9,
      variants_json: {
        colors: ['Bordeaux Velours', 'Ivoire Satin'],
        sizes: ['Coffret Complet'],
        materials: ['Velours & Plaqué Or 18K'],
      },
      is_active: true,
      is_featured: true,
      images: [
        { id: 14, product_id: 9, image_path: ASSET_PATHS.giftBoxes, is_primary: true, focal_point: '50% 50%' },
        { id: 15, product_id: 9, image_path: ASSET_PATHS.hero, is_primary: false, focal_point: '55% 48%' },
      ],
    },
  ];

  const orders: Order[] = [
    {
      id: 1,
      reference: 'DOR-20261223-1041',
      customer_name: 'Amira Khelifi',
      phone: '0552841930',
      wilaya_code: '16',
      wilaya: 'Alger',
      commune: 'Hydra',
      address: 'Cité des Crêtes, Bâtiment B',
      delivery_type: 'home',
      notes: 'Appeler 30 min avant livraison',
      subtotal: 6900,
      shipping_cost: 400,
      total_amount: 7300,
      status: 'Confirmed',
      created_at: '2026-12-23T14:22:00.000Z',
      items: [
        {
          id: 1,
          order_id: 1,
          product_id: 9,
          product_name: 'Coffret Velours Signature',
          variant: 'Bordeaux Velours / Coffret Complet',
          quantity: 1,
          unit_price: 6900,
        },
      ],
    },
    {
      id: 2,
      reference: 'DOR-20261224-1042',
      customer_name: 'Meriem Benyahia',
      phone: '0661304921',
      wilaya_code: '31',
      wilaya: 'Oran',
      commune: 'Bir El Djir',
      address: 'Bureau Stop-Desk Millénium',
      delivery_type: 'desk',
      notes: '',
      subtotal: 7600,
      shipping_cost: 450,
      total_amount: 8050,
      status: 'Pending',
      created_at: '2026-12-24T08:15:00.000Z',
      items: [
        {
          id: 2,
          order_id: 2,
          product_id: 1,
          product_name: 'Collier Médaillon Solaire',
          variant: 'Or Champagne / 45 cm',
          quantity: 1,
          unit_price: 4200,
        },
        {
          id: 3,
          order_id: 2,
          product_id: 7,
          product_name: 'Créoles Martelées Céleste',
          variant: 'Or Champagne / 20 mm',
          quantity: 1,
          unit_price: 3400,
        },
      ],
    },
    {
      id: 3,
      reference: 'DOR-20261222-1040',
      customer_name: 'Yasmine Mansouri',
      phone: '0770558294',
      wilaya_code: '25',
      wilaya: 'Constantine',
      commune: 'El Khroub',
      address: 'Résidence Les Pins, Apt 12',
      delivery_type: 'home',
      notes: 'Cadeau d’anniversaire',
      subtotal: 4600,
      shipping_cost: 700,
      total_amount: 5300,
      status: 'Delivered',
      created_at: '2026-12-22T11:45:00.000Z',
      items: [
        {
          id: 4,
          order_id: 3,
          product_id: 5,
          product_name: 'Jonc Sculpté Aura',
          variant: 'Or Champagne / S/M Ajustable',
          quantity: 1,
          unit_price: 4600,
        },
      ],
    },
  ];

  return {
    admin: null,
    categories,
    products,
    shippingRates: DEFAULT_SHIPPING_RATES.map((r) => ({ ...r })),
    orders,
    counters: {
      productId: 10,
      imageId: 16,
      orderId: 4,
      orderItemId: 5,
    },
  };
}

let cachedState: StoreState | null = null;

export function loadStore(): StoreState {
  if (cachedState) return cachedState;
  try {
    if (fs.existsSync(STORE_PATH)) {
      const raw = fs.readFileSync(STORE_PATH, 'utf8');
      const parsed = JSON.parse(raw) as StoreState;
      if (parsed && Array.isArray(parsed.products) && Array.isArray(parsed.shippingRates)) {
        cachedState = parsed;
        return cachedState;
      }
    }
  } catch {
    // Fall back to fresh seed state when store file cannot be parsed
  }
  cachedState = buildSeedState();
  saveStore(cachedState);
  return cachedState;
}

export function saveStore(state: StoreState): void {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  const tempPath = `${STORE_PATH}.tmp`;
  fs.writeFileSync(tempPath, JSON.stringify(state, null, 2), 'utf8');
  fs.renameSync(tempPath, STORE_PATH);
  cachedState = state;
}
