export interface ServiceItem {
  id: string;
  number: string;
  title: string;
  subtitle: string;
  description: string;
  highlights: string[];
  unitLabel: string;
  pricePerUnit: number;
  imageSrc?: string;
  imageAlt?: string;
  span: 'wide' | 'standard';
  minUnit?: number;
  presets?: number[];
}

export interface ProcessStep {
  number: string;
  title: string;
  duration: string;
  detail: string;
}

export interface ProofMetric {
  value: string;
  label: string;
  context: string;
}

export interface Testimonial {
  id: string;
  name: string;
  role: string;
  district: string;
  serviceUsed: string;
  quote: string;
}

export type TherapyCategory =
  | 'Buhar & Ozon Terapi'
  | 'Yün & Saçak Bakımı'
  | 'Koltuk & Teslimat';

export interface TherapyPhoto {
  id: string;
  title: string;
  category: TherapyCategory;
  description: string;
  imageSrc: string;
  detailNote: string;
}

export type OrderStatus =
  | 'Bekliyor'
  | 'Teslim Alındı'
  | 'Yıkanıyor'
  | 'Teslim Edildi';

export interface BookingOrder {
  id: string;
  referenceCode: string;
  fullName: string;
  phone: string;
  district: string;
  pickupWindow: string;
  addressNote: string;
  itemsSummary: string;
  estimatedTotal: number;
  status: OrderStatus;
  createdAt: string;
}

export interface SiteSettings {
  brandName: string;
  phone1: string;
  phone2: string;
  address: string;
  instagramHandle: string;
  instagramUrl: string;
  workingHours: string;
  minimumFreePickup: number;
}

export const IMAGES = {
  hero: '/src/assets/images/hero_clean_carpet_1796307636749.jpg',
  carpetWash: '/src/assets/images/service_carpet_wash_1796307636284.jpg',
  sofaSteam: '/src/assets/images/service_sofa_steam_1796307638014.jpg',
  curtainDuvet: '/src/assets/images/service_curtain_duvet_1796307636870.jpg',
  dryingRoom: '/src/assets/images/facility_drying_room_1796307637334.jpg',
  terapiOzon: '/src/assets/images/terapi_buhar_ozon_1796308163993.jpg',
  terapiSacak: '/src/assets/images/terapi_yun_sacak_1796308164481.jpg',
  terapiPaket: '/src/assets/images/terapi_paket_teslim_1796308166386.jpg',
};

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  brandName: 'İncik Halı Yıkama',
  phone1: '0530 569 00 63',
  phone2: '0530 656 00 63',
  address: 'Şanlıurfa Merkez Sanayi Sitesi',
  instagramHandle: '@incikhaliyikama',
  instagramUrl: 'https://www.instagram.com/incikhaliyikama/',
  workingHours: 'Pazartesi – Cumartesi · 08:30 – 19:30',
  minimumFreePickup: 350,
};

export const HERO_METRICS: ProofMetric[] = [
  {
    value: '12.400+',
    label: 'Yıkanan Halı',
    context: 'Şanlıurfa genelinde teslim edilen sipariş',
  },
  {
    value: '48 Saat',
    label: 'Kurutma ve Teslim',
    context: 'Nem alma kontrollü kapalı oda',
  },
  {
    value: '%100',
    label: 'Bitkisel Şampuan',
    context: 'Kalıntı bırakmayan antialerjik formül',
  },
  {
    value: '0 TL',
    label: 'Kapıdan Servis',
    context: 'Şanlıurfa merkez ilçelere ücretsiz alım',
  },
];

export const DEFAULT_SERVICES: ServiceItem[] = [
  {
    id: 'makine-halisi',
    number: '01.',
    title: 'Makine ve Akrilik Halı Yıkama',
    subtitle: '12 Fırçalı Tam Otomatik Bant Sistemi',
    description:
      'Halılarınız toz alma tamburundan geçirildikten sonra hav yapısına göre basınç ayarı yapılan 12 döner fırçalı bantta ön ve arka yüz olarak derinlemesine yıkanır.',
    highlights: ['Derin toz alma', 'Çift yönlü fırçalama', 'Köpüksüz durulama'],
    unitLabel: 'm²',
    pricePerUnit: 70,
    imageSrc: IMAGES.carpetWash,
    imageAlt: 'Tam otomatik paslanmaz çelik fırçalı halı yıkama makinesi',
    span: 'wide',
    minUnit: 2,
    presets: [4, 6, 9, 12],
  },
  {
    id: 'koltuk-yikama',
    number: '02.',
    title: 'Yerinde Koltuk ve Yatak Yıkama',
    subtitle: 'Yüksek Vakumlu Buharlı Ekstraksiyon',
    description:
      'Kumaş dokusuna zarar vermeyen 80°C buharlı vakum sistemiyle koltuk takımı, köşe takımı ve yataklarınızdaki kahve, yağ ve evcil hayvan lekelerini yerinde çıkarıyoruz.',
    highlights: ['Akar ve bakteri temizliği', 'Koku giderme', '4–6 saatte kuruma'],
    unitLabel: 'Koltuk Takımı',
    pricePerUnit: 1650,
    imageSrc: IMAGES.sofaSteam,
    imageAlt: 'Ev ortamında profesyonel koltuk yıkama uygulaması',
    span: 'standard',
    minUnit: 1,
    presets: [1, 2],
  },
  {
    id: 'yun-ipek',
    number: '03.',
    title: 'El Dokuma, Yün ve Bambu Halı',
    subtitle: 'Renk Sabitleyici Soğuk Su ve Doğal Sabun',
    description:
      'Boya verme riski taşıyan Bünyan, Hereke, Nepal, bambu ve viskon halılar pH nötr zeytinyağlı şampuanlarla özel yumuşak fırçalarda ayrı tekne programında yıkanır.',
    highlights: ['Boya karışımına karşı koruma', 'Saçak ağartma bakımı', 'Yumuşak hav koruma'],
    unitLabel: 'm²',
    pricePerUnit: 145,
    span: 'standard',
    minUnit: 2,
    presets: [4, 6, 8],
  },
  {
    id: 'stor-yorgan',
    number: '04.',
    title: 'Yorgan, Battaniye ve Stor Perde',
    subtitle: 'Tek Kişiye Özel Kazan Yıkama',
    description:
      'Yün, elyaf ve kaz tüyü yorganlarınız başka müşterilerin eşyalarıyla karıştırılmadan tekli tamburlarda yıkanır. Stor ve zebra perdeleriniz mekanizması korunarak temizlenir.',
    highlights: ['Karıştırmadan tekli yıkama', 'Mekanizma garantili stor', 'Vakumlu hijyenik paket'],
    unitLabel: 'Adet',
    pricePerUnit: 320,
    imageSrc: IMAGES.curtainDuvet,
    imageAlt: 'Temizlenmiş katlı yorganlar ve rulo stor perdeler',
    span: 'standard',
    minUnit: 1,
    presets: [1, 2, 4],
  },
  {
    id: 'izole-kurutma',
    number: '05.',
    title: 'İzole Kurutma ve Ozon Terapi',
    subtitle: 'Dış Hava Tozu ve Egzoza Kapalı İklimlendirme',
    description:
      'Halılar açık havada Şanlıurfa sıcaklarına, güneş yanığına veya toza maruz bırakılmaz. Santrifüjde %95 suyu alınan halılar nem alma cihazlı izole odada kurutulup ozonlanır.',
    highlights: ['Sıfır güneş solması', 'Rutubet kokusuna son', 'Son kalite kontrol masası'],
    unitLabel: 'm² (Shaggy / Özel)',
    pricePerUnit: 95,
    imageSrc: IMAGES.dryingRoom,
    imageAlt: 'Paslanmaz askılarda halıların kurutulduğu kapalı nem kontrollü kurutma odası',
    span: 'wide',
    minUnit: 2,
    presets: [4, 6, 9],
  },
];

export const DEFAULT_THERAPY_PHOTOS: TherapyPhoto[] = [
  {
    id: 'tp-1',
    title: 'Yüksek Basınçlı Buhar & Ozon Terapi',
    category: 'Buhar & Ozon Terapi',
    description:
      'Kimyasal kalıntı bırakmadan halının dip dokusundaki akar, bakteri ve ağır kokuları çözen sıcak buhar + ozon hijyen terapisi.',
    imageSrc: IMAGES.terapiOzon,
    detailNote: '80°C Buhar · %99.4 Alerjen Arındırma',
  },
  {
    id: 'tp-2',
    title: 'Yün Halı & Saçak Yenileme Terapisi',
    category: 'Yün & Saçak Bakımı',
    description:
      'Sararmış pamuk saçaklar ve sertleşmiş yün dokular bitkisel lanolin destekli solüsyonla yumuşatılıp doğal beyazlığına kavuşturulur.',
    imageSrc: IMAGES.terapiSacak,
    detailNote: 'pH Nötr · Boya Akmasına Karşı Koruma',
  },
  {
    id: 'tp-3',
    title: '12 Fırçalı Otomatik Bant Yıkama',
    category: 'Buhar & Ozon Terapi',
    description:
      'Her halının kalınlığına göre otomatik baskı ayarı yapan dairesel fırçalarla ön ve arka yüz derinlemesine köpüklü yıkama.',
    imageSrc: IMAGES.carpetWash,
    detailNote: 'Tek Halı Programı · Bol Su Durulama',
  },
  {
    id: 'tp-4',
    title: 'Yerinde Buharlı Koltuk Leke Terapisi',
    category: 'Koltuk & Teslimat',
    description:
      'Kumaş rengini soldurmadan kahve, çay ve yağ lekelerini çözen vakumlu ekstraksiyon başlığıyla yerinde uygulama.',
    imageSrc: IMAGES.sofaSteam,
    detailNote: 'Kumaş Dostu · 4–6 Saatte Kuruma',
  },
  {
    id: 'tp-5',
    title: 'Kapalı İklimlendirmeli Kurutma Odası',
    category: 'Yün & Saçak Bakımı',
    description:
      'Tozdan ve doğrudan güneş ışığından tamamen izole edilmiş odalarda nem alma cihazlarıyla homojen kurutma.',
    imageSrc: IMAGES.dryingRoom,
    detailNote: '38°C Sabit Akım · Sıfır Güneş Solması',
  },
  {
    id: 'tp-6',
    title: 'Hav Alma ve Nefes Alan Teslimat Paketi',
    category: 'Koltuk & Teslimat',
    description:
      'Son kontrol masasında taranıp parfümlenen halılarınız toz geçirmez nefes alan kılıflarla sevkiyat rafında adresinize hazırlanır.',
    imageSrc: IMAGES.terapiPaket,
    detailNote: 'Barkodlu Takip · 48 Saatte Teslim',
  },
];

export const PROCESS_STEPS: ProcessStep[] = [
  {
    number: '01',
    title: 'Kapıdan Teslim Alma ve Barkodlama',
    duration: '1. Gün · Sabah',
    detail:
      'Adresinize gelen ekibimiz halılarınızı ölçüp leke tespiti yapar, her halıya karışmayı önleyen su geçirmez barkod etiketi takar.',
  },
  {
    number: '02',
    title: 'Toz Alma ve Otomatik Şampuanlama',
    duration: '1. Gün · Öğle',
    detail:
      'Yıkama öncesi yüksek frekanslı çırpma makinesinde kum ve tüy arındırılır; ardından halı türüne uygun bitkisel şampuan ile yıkanır.',
  },
  {
    number: '03',
    title: 'Rulo Santrifüj ve Kapalı Oda Kurutma',
    duration: '1. – 2. Gün',
    detail:
      '2200 devir kapalı tambur sıkma makinesinde suyu %95 oranında atılan halılar nem kontrollü kurutma odasında 16–20 saat dinlendirilir.',
  },
  {
    number: '04',
    title: 'Hav Tarama, Kontrol ve Paketleme',
    duration: '2. Gün · Teslim',
    detail:
      'Kuruyan halılar vakumlu hav alma masasında taranır, leke kontrolünden geçer, nefes alan ambalajla kapınıza ücretsiz teslim edilir.',
  },
];

export const TESTIMONIALS: Testimonial[] = [
  {
    id: 't1',
    name: 'Selin Demirci',
    role: 'Ev Hanımı',
    district: 'Karaköprü / Doğukent',
    serviceUsed: '24 m² Bambu & Makine Halısı',
    quote:
      'İki çocuklu evde açık renk bambu halımda meyve suyu ve çay lekeleri kalıcı sanıyordum. Ne rengi soldu ne sertleşti; 48 saat dolmadan tertemiz paketli teslim ettiler.',
  },
  {
    id: 't2',
    name: 'Murat Karahan',
    role: 'Diş Hekimi',
    district: 'Yenişehir / Haliliye',
    serviceUsed: 'Klinik Bekleme Grubu Koltuk Yıkama',
    quote:
      'Kliniğimizdeki açık gri bekleme koltuklarını pazar günü yerinde buharlı sistemle yıkadılar. Pazartesi sabahı tamamen kurumuş, sıfır deterjan kokusuyla hastalarımızı aldık.',
  },
  {
    id: 't3',
    name: 'Ayşe Yılmaz',
    role: 'Emekli Öğretmen',
    district: 'Bahçelievler / Merkez',
    serviceUsed: 'El Dokuma Yün Halı + 3 Yorgan',
    quote:
      '30 yıllık el dokuma yün halımın saçakları sararmıştı. Başka firmalarda boya akmasından korkuyordum; İncik Halı Yıkama saçakları bembeyaz, dokusunu bozmadan geri getirdi.',
  },
];

export const SERVICE_DISTRICTS: string[] = [
  'Haliliye Merkez',
  'Karaköprü',
  'Eyyübiye',
  'Bahçelievler',
  'Yenişehir',
  'Ahmet Yesevi',
  'Sırrın / Karşıyaka',
  'Merkez Sanayi ve Çevresi',
  'Diğer (Adres Notunda Belirtin)',
];

export const PICKUP_WINDOWS: string[] = [
  'Sabah (09:00 – 12:00)',
  'Öğle (12:00 – 15:00)',
  'Akşamüstü (15:00 – 18:30)',
];

export const INITIAL_ORDERS: BookingOrder[] = [
  {
    id: 'ord-101',
    referenceCode: 'INC-48210',
    fullName: 'Fatma Kaya',
    phone: '0532 418 22 10',
    district: 'Karaköprü',
    pickupWindow: 'Sabah (09:00 – 12:00)',
    addressNote: 'Doğukent Bulvarı No:18 Kat:3',
    itemsSummary: '18 m² Makine Halısı · 1 Koltuk Takımı',
    estimatedTotal: 2910,
    status: 'Yıkanıyor',
    createdAt: '03.12.2026 09:15',
  },
  {
    id: 'ord-102',
    referenceCode: 'INC-48211',
    fullName: 'Mehmet Arslan',
    phone: '0544 309 63 63',
    district: 'Haliliye Merkez',
    pickupWindow: 'Öğle (12:00 – 15:00)',
    addressNote: 'Devteşti Cd. Yıldız Apt. D:5',
    itemsSummary: '12 m² Makine Halısı',
    estimatedTotal: 840,
    status: 'Bekliyor',
    createdAt: '03.12.2026 10:40',
  },
  {
    id: 'ord-103',
    referenceCode: 'INC-48204',
    fullName: 'Zeliha Çetin',
    phone: '0505 712 44 09',
    district: 'Bahçelievler',
    pickupWindow: 'Akşamüstü (15:00 – 18:30)',
    addressNote: '104. Sokak No:4 Daire:2',
    itemsSummary: '6 m² Yün Halı · 2 Yorgan',
    estimatedTotal: 1510,
    status: 'Teslim Edildi',
    createdAt: '01.12.2026 14:20',
  },
];
