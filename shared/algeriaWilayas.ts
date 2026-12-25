import type { ShippingRate } from './types';

interface RawWilaya {
  code: string;
  name: string;
  name_ar: string;
  home: number;
  desk: number;
}

const RAW_WILAYAS: readonly RawWilaya[] = [
  { code: '01', name: 'Adrar', name_ar: 'أدرار', home: 1200, desk: 800 },
  { code: '02', name: 'Chlef', name_ar: 'الشلف', home: 700, desk: 450 },
  { code: '03', name: 'Laghouat', name_ar: 'الأغواط', home: 950, desk: 600 },
  { code: '04', name: 'Oum El Bouaghi', name_ar: 'أم البواقي', home: 750, desk: 450 },
  { code: '05', name: 'Batna', name_ar: 'باتنة', home: 750, desk: 450 },
  { code: '06', name: 'Béjaïa', name_ar: 'بجاية', home: 700, desk: 450 },
  { code: '07', name: 'Biskra', name_ar: 'بسكرة', home: 850, desk: 550 },
  { code: '08', name: 'Béchar', name_ar: 'بشار', home: 1100, desk: 750 },
  { code: '09', name: 'Blida', name_ar: 'البليدة', home: 500, desk: 350 },
  { code: '10', name: 'Bouira', name_ar: 'البويرة', home: 650, desk: 400 },
  { code: '11', name: 'Tamanrasset', name_ar: 'تمنراست', home: 1500, desk: 1000 },
  { code: '12', name: 'Tébessa', name_ar: 'تبسة', home: 850, desk: 550 },
  { code: '13', name: 'Tlemcen', name_ar: 'تلمسان', home: 800, desk: 500 },
  { code: '14', name: 'Tiaret', name_ar: 'تيارت', home: 800, desk: 500 },
  { code: '15', name: 'Tizi Ouzou', name_ar: 'تيزي وزو', home: 650, desk: 400 },
  { code: '16', name: 'Alger', name_ar: 'الجزائر', home: 400, desk: 250 },
  { code: '17', name: 'Djelfa', name_ar: 'الجلفة', home: 850, desk: 550 },
  { code: '18', name: 'Jijel', name_ar: 'جيجل', home: 750, desk: 450 },
  { code: '19', name: 'Sétif', name_ar: 'سطيف', home: 700, desk: 450 },
  { code: '20', name: 'Saïda', name_ar: 'سعيدة', home: 850, desk: 550 },
  { code: '21', name: 'Skikda', name_ar: 'سكيكدة', home: 750, desk: 450 },
  { code: '22', name: 'Sidi Bel Abbès', name_ar: 'سيدي بلعباس', home: 800, desk: 500 },
  { code: '23', name: 'Annaba', name_ar: 'عنابة', home: 750, desk: 450 },
  { code: '24', name: 'Guelma', name_ar: 'قالمة', home: 800, desk: 500 },
  { code: '25', name: 'Constantine', name_ar: 'قسنطينة', home: 700, desk: 450 },
  { code: '26', name: 'Médéa', name_ar: 'المدية', home: 600, desk: 400 },
  { code: '27', name: 'Mostaganem', name_ar: 'مستغانم', home: 750, desk: 450 },
  { code: '28', name: "M'Sila", name_ar: 'المسيلة', home: 800, desk: 500 },
  { code: '29', name: 'Mascara', name_ar: 'معسكر', home: 800, desk: 500 },
  { code: '30', name: 'Ouargla', name_ar: 'ورقلة', home: 1000, desk: 650 },
  { code: '31', name: 'Oran', name_ar: 'وهران', home: 700, desk: 450 },
  { code: '32', name: 'El Bayadh', name_ar: 'البيض', home: 1000, desk: 650 },
  { code: '33', name: 'Illizi', name_ar: 'إليزي', home: 1600, desk: 1100 },
  { code: '34', name: 'Bordj Bou Arréridj', name_ar: 'برج بوعريريج', home: 700, desk: 450 },
  { code: '35', name: 'Boumerdès', name_ar: 'بومرداس', home: 500, desk: 350 },
  { code: '36', name: 'El Tarf', name_ar: 'الطارف', home: 850, desk: 550 },
  { code: '37', name: 'Tindouf', name_ar: 'تندوف', home: 1500, desk: 1050 },
  { code: '38', name: 'Tissemsilt', name_ar: 'تيسمسيلت', home: 800, desk: 500 },
  { code: '39', name: 'El Oued', name_ar: 'الوادي', home: 950, desk: 600 },
  { code: '40', name: 'Khenchela', name_ar: 'خنشلة', home: 800, desk: 500 },
  { code: '41', name: 'Souk Ahras', name_ar: 'سوق أهراس', home: 850, desk: 550 },
  { code: '42', name: 'Tipaza', name_ar: 'تيبازة', home: 500, desk: 350 },
  { code: '43', name: 'Mila', name_ar: 'ميلة', home: 750, desk: 450 },
  { code: '44', name: 'Aïn Defla', name_ar: 'عين الدفلى', home: 650, desk: 400 },
  { code: '45', name: 'Naâma', name_ar: 'النعامة', home: 1000, desk: 650 },
  { code: '46', name: 'Aïn Témouchent', name_ar: 'عين تموشنت', home: 800, desk: 500 },
  { code: '47', name: 'Ghardaïa', name_ar: 'غرداية', home: 950, desk: 600 },
  { code: '48', name: 'Relizane', name_ar: 'غليزان', home: 750, desk: 450 },
  { code: '49', name: 'Timimoun', name_ar: 'تيميمون', home: 1250, desk: 850 },
  { code: '50', name: 'Bordj Badji Mokhtar', name_ar: 'برج باجي مختار', home: 1600, desk: 1100 },
  { code: '51', name: 'Ouled Djellal', name_ar: 'أولاد جلال', home: 900, desk: 600 },
  { code: '52', name: 'Béni Abbès', name_ar: 'بني عباس', home: 1200, desk: 800 },
  { code: '53', name: 'In Salah', name_ar: 'عين صالح', home: 1450, desk: 950 },
  { code: '54', name: 'In Guezzam', name_ar: 'عين قزام', home: 1650, desk: 1150 },
  { code: '55', name: 'Touggourt', name_ar: 'تقرت', home: 950, desk: 600 },
  { code: '56', name: 'Djanet', name_ar: 'جانت', home: 1650, desk: 1150 },
  { code: '57', name: "El M'Ghair", name_ar: 'المغير', home: 950, desk: 600 },
  { code: '58', name: 'El Meniaa', name_ar: 'المنيعة', home: 1150, desk: 750 },
];

export const DEFAULT_SHIPPING_RATES: ShippingRate[] = RAW_WILAYAS.map((w, idx) => ({
  id: idx + 1,
  wilaya_code: w.code,
  wilaya_name: w.name,
  wilaya_name_ar: w.name_ar,
  home_price: w.home,
  desk_price: w.desk,
}));
