import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ClipboardList,
  Image as ImageIcon,
  Lock,
  Plus,
  RotateCcw,
  Search,
  Settings,
  Tag,
  Trash2,
  Unlock,
  Upload,
  Check,
  AlertCircle,
} from 'lucide-react';
import {
  BookingOrder,
  OrderStatus,
  PICKUP_WINDOWS,
  SERVICE_DISTRICTS,
  ServiceItem,
  SiteSettings,
  TherapyCategory,
  TherapyPhoto,
} from '../data/catalog';
import { ResilientImage } from './ResilientImage';

type AdminTab = 'orders' | 'pricing' | 'gallery' | 'settings';

interface AdminPanelProps {
  orders: BookingOrder[];
  services: ServiceItem[];
  photos: TherapyPhoto[];
  siteSettings: SiteSettings;
  pinHash: string | null;
  onUpdateOrderStatus: (id: string, status: OrderStatus) => void;
  onDeleteOrder: (id: string) => void;
  onAddOrder: (order: BookingOrder) => void;
  onUpdateService: (id: string, patch: Partial<ServiceItem>) => void;
  onAddPhoto: (photo: TherapyPhoto) => void;
  onDeletePhoto: (id: string) => void;
  onUpdateSettings: (patch: Partial<SiteSettings>) => void;
  onResetAll: () => void;
  onSetPinHash: (hash: string | null) => void;
  onExit: () => void;
}

const STATUS_OPTIONS: OrderStatus[] = [
  'Bekliyor',
  'Teslim Alındı',
  'Yıkanıyor',
  'Teslim Edildi',
];

const STATUS_BADGE_CLASS: Record<OrderStatus, string> = {
  Bekliyor: 'text-amber-700 bg-amber-50 border-amber-200',
  'Teslim Alındı': 'text-[#0369A1] bg-[#E0F2FE]/60 border-[#BAE6FD]',
  Yıkanıyor: 'text-indigo-700 bg-indigo-50 border-indigo-200',
  'Teslim Edildi': 'text-emerald-700 bg-emerald-50 border-emerald-200',
};

const TAB_LABELS: Record<AdminTab, string> = {
  orders: 'Siparişler ve Randevular',
  pricing: 'Fiyat ve Hizmet Yönetimi',
  gallery: 'Terapi Fotoğraf Galerisi',
  settings: 'İletişim, Adres ve Ayarlar',
};

async function hashPin(pin: string): Promise<string> {
  const encoded = new TextEncoder().encode(pin);
  const digest = await crypto.subtle.digest('SHA-256', encoded);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function isSafeImageSrc(url: string): boolean {
  const trimmed = url.trim();
  if (trimmed.startsWith('/src/assets/images/')) return true;
  if (/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(trimmed)) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function isSafeExternalHref(url: string): boolean {
  try {
    const parsed = new URL(url.trim());
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function AdminPanel({
  orders,
  services,
  photos,
  siteSettings,
  pinHash,
  onUpdateOrderStatus,
  onDeleteOrder,
  onAddOrder,
  onUpdateService,
  onAddPhoto,
  onDeletePhoto,
  onUpdateSettings,
  onResetAll,
  onSetPinHash,
  onExit,
}: AdminPanelProps) {
  const [unlocked, setUnlocked] = useState<boolean>(() => !pinHash);
  const [pinAttempt, setPinAttempt] = useState('');
  const [pinError, setPinError] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<AdminTab>('orders');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'Tümü' | OrderStatus>('Tümü');
  const [showNewOrderForm, setShowNewOrderForm] = useState(false);
  const [saveFeedback, setSaveFeedback] = useState<string | null>(null);

  // New Order local state
  const [newName, setNewName] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [newDistrict, setNewDistrict] = useState(SERVICE_DISTRICTS[0]);
  const [newWindow, setNewWindow] = useState(PICKUP_WINDOWS[0]);
  const [newSummary, setNewSummary] = useState('12 m² Makine Halısı');
  const [newTotal, setNewTotal] = useState('840');
  const [newOrderErr, setNewOrderErr] = useState<string | null>(null);

  // New Photo local state
  const [photoTitle, setPhotoTitle] = useState('');
  const [photoCategory, setPhotoCategory] = useState<TherapyCategory>('Buhar & Ozon Terapi');
  const [photoDetail, setPhotoDetail] = useState('Özel Bakım Uygulaması');
  const [photoDesc, setPhotoDesc] = useState('');
  const [photoUrl, setPhotoUrl] = useState('');
  const [photoError, setPhotoError] = useState<string | null>(null);

  // PIN config state
  const [newPin, setNewPin] = useState('');
  const [pinConfigMsg, setPinConfigMsg] = useState<string | null>(null);

  const flashFeedback = (msg: string) => {
    setSaveFeedback(msg);
    setTimeout(() => setSaveFeedback(null), 2500);
  };

  const handleUnlock = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pinHash) {
      setUnlocked(true);
      return;
    }
    const candidate = await hashPin(pinAttempt.trim());
    if (candidate === pinHash) {
      setUnlocked(true);
      setPinAttempt('');
      setPinError(null);
    } else {
      setPinError('Girdiğiniz PIN kodu eşleşmedi.');
    }
  };

  const handleCreatePin = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = newPin.trim();
    if (cleaned.length < 4 || cleaned.length > 8) {
      setPinConfigMsg('PIN kodu 4 ile 8 karakter arasında olmalıdır.');
      return;
    }
    const digest = await hashPin(cleaned);
    onSetPinHash(digest);
    setNewPin('');
    setPinConfigMsg('Yönetim paneli PIN kilidi etkinleştirildi.');
  };

  const filteredOrders = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return orders.filter((order) => {
      const matchesStatus = statusFilter === 'Tümü' || order.status === statusFilter;
      const matchesQuery =
        !q ||
        order.fullName.toLowerCase().includes(q) ||
        order.phone.toLowerCase().includes(q) ||
        order.referenceCode.toLowerCase().includes(q) ||
        order.district.toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [orders, searchQuery, statusFilter]);

  const kpis = useMemo(() => {
    const pendingCount = orders.filter((o) => o.status === 'Bekliyor').length;
    const washingCount = orders.filter(
      (o) => o.status === 'Teslim Alındı' || o.status === 'Yıkanıyor'
    ).length;
    const totalRevenue = orders.reduce((sum, o) => sum + (o.estimatedTotal || 0), 0);
    return {
      totalCount: orders.length,
      pendingCount,
      washingCount,
      totalRevenue,
    };
  }, [orders]);

  const handleAddManualOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (newName.trim().length < 3 || newPhone.trim().length < 10) {
      setNewOrderErr('Lütfen geçerli müşteri adı ve telefon numarası girin.');
      return;
    }
    setNewOrderErr(null);
    const parsedTotal = Math.max(0, parseInt(newTotal, 10) || 0);
    const now = new Date();
    onAddOrder({
      id: `ord-${Date.now()}`,
      referenceCode: `INC-${Math.floor(10000 + Math.random() * 89999)}`,
      fullName: newName.trim(),
      phone: newPhone.trim(),
      district: newDistrict,
      pickupWindow: newWindow,
      addressNote: 'Panelden eklendi',
      itemsSummary: newSummary.trim() || 'Halı Yıkama',
      estimatedTotal: parsedTotal,
      status: 'Bekliyor',
      createdAt: `${now.toLocaleDateString('tr-TR')} ${now.toLocaleTimeString('tr-TR', {
        hour: '2-digit',
        minute: '2-digit',
      })}`,
    });
    setNewName('');
    setNewPhone('');
    setShowNewOrderForm(false);
    flashFeedback('Yeni sipariş listeye eklendi.');
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setPhotoError('Yalnızca JPG, PNG veya WebP görselleri yükleyebilirsiniz.');
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setPhotoError('Görsel boyutu 2 MB sınırını aşmamalıdır.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      if (isSafeImageSrc(result)) {
        setPhotoUrl(result);
        setPhotoError(null);
      } else {
        setPhotoError('Geçersiz görsel dosyası.');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleAddGalleryPhoto = (e: React.FormEvent) => {
    e.preventDefault();
    if (photoTitle.trim().length < 3) {
      setPhotoError('Lütfen en az 3 karakterlik bir fotoğraf başlığı girin.');
      return;
    }
    if (!isSafeImageSrc(photoUrl)) {
      setPhotoError('Lütfen bilgisayardan fotoğraf yükleyin veya geçerli bir https:// görsel linki girin.');
      return;
    }
    setPhotoError(null);
    onAddPhoto({
      id: `tp-${Date.now()}`,
      title: photoTitle.trim(),
      category: photoCategory,
      detailNote: photoDetail.trim() || 'Tesis Uygulaması',
      description:
        photoDesc.trim() ||
        'İncik Halı Yıkama tesisinde uygulanan profesyonel hijyen ve terapi işlemi.',
      imageSrc: photoUrl.trim(),
    });
    setPhotoTitle('');
    setPhotoDesc('');
    setPhotoUrl('');
    flashFeedback('Fotoğraf Terapi Galerisine eklendi.');
  };

  const formatTRY = (amount: number) =>
    new Intl.NumberFormat('tr-TR', {
      style: 'currency',
      currency: 'TRY',
      maximumFractionDigits: 0,
    }).format(amount);

  if (!unlocked) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-white border border-[#E2E8F0] rounded-xl p-6 sm:p-8">
          <div className="flex items-center gap-2.5 text-[#0369A1] mb-3">
            <Lock className="w-5 h-5" />
            <span className="text-xs font-semibold">Yönetim Paneli Korumalı</span>
          </div>
          <h1 className="font-display text-2xl font-bold text-[#0F172A]">
            {siteSettings.brandName}
          </h1>
          <p className="mt-1.5 text-sm text-[#475569]">
            Devam etmek için belirlediğiniz yönetici PIN kodunu girin.
          </p>

          <form onSubmit={handleUnlock} className="mt-6 space-y-4">
            <div>
              <label htmlFor="admin-pin" className="block text-xs font-medium text-[#334155] mb-1.5">
                PIN Kodu
              </label>
              <input
                id="admin-pin"
                type="password"
                value={pinAttempt}
                onChange={(e) => setPinAttempt(e.target.value)}
                placeholder="••••"
                autoFocus
                className="w-full px-3.5 py-2.5 text-sm font-mono bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0369A1]"
              />
              {pinError && (
                <p className="mt-1.5 flex items-center gap-1.5 text-xs text-red-700">
                  <AlertCircle className="w-3.5 h-3.5" />
                  <span>{pinError}</span>
                </p>
              )}
            </div>

            <div className="flex items-center justify-between gap-3 pt-2">
              <button
                type="button"
                onClick={onExit}
                className="px-4 py-2.5 text-sm font-medium text-[#334155] bg-[#F1F5F9] hover:bg-[#E2E8F0] rounded-lg cursor-pointer"
              >
                Siteye Dön
              </button>
              <button
                type="submit"
                className="px-5 py-2.5 text-sm font-semibold text-white bg-[#0369A1] hover:bg-[#0284C7] rounded-lg cursor-pointer"
              >
                Panele Giriş Yap
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A] flex flex-col lg:flex-row">
      {/* Workspace Sidebar */}
      <aside className="w-full lg:w-64 shrink-0 bg-white border-b lg:border-b-0 lg:border-r border-[#E2E8F0] flex flex-col justify-between">
        <div>
          <div className="h-16 px-5 flex items-center justify-between border-b border-[#E2E8F0]">
            <span className="font-display text-base font-bold tracking-tight text-[#0F172A] whitespace-nowrap">
              {siteSettings.brandName}
            </span>
          </div>

          <nav aria-label="Yönetim paneli menüsü" className="p-3 space-y-1 flex lg:block overflow-x-auto gap-1">
            {(
              [
                { id: 'orders', label: 'Siparişler', icon: ClipboardList },
                { id: 'pricing', label: 'Fiyat & Hizmet', icon: Tag },
                { id: 'gallery', label: 'Terapi Galeri', icon: ImageIcon },
                { id: 'settings', label: 'İletişim & Adres', icon: Settings },
              ] as const
            ).map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap shrink-0 lg:w-full cursor-pointer ${
                    isActive
                      ? 'bg-[#E0F2FE]/70 text-[#0369A1]'
                      : 'text-[#475569] hover:bg-[#F1F5F9] hover:text-[#0F172A]'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="hidden lg:block p-4 border-t border-[#E2E8F0] space-y-2">
          <p className="text-xs text-[#64748B] truncate">{siteSettings.address}</p>
          <button
            type="button"
            onClick={onExit}
            className="w-full inline-flex items-center justify-center gap-2 px-3.5 py-2 text-xs font-semibold text-[#0F172A] bg-[#F1F5F9] hover:bg-[#E2E8F0] rounded-lg transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Web Sitesine Dön</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar Contract for Dashboard */}
        <header className="h-16 bg-white border-b border-[#E2E8F0] px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-sm text-[#64748B] min-w-0">
            <span className="hidden sm:inline whitespace-nowrap">Yönetim Paneli</span>
            <span className="hidden sm:inline" aria-hidden="true">
              /
            </span>
            <span className="font-semibold text-[#0F172A] truncate">
              {TAB_LABELS[activeTab]}
            </span>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {saveFeedback && (
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700">
                <Check className="w-3.5 h-3.5" />
                <span>{saveFeedback}</span>
              </span>
            )}
            <button
              type="button"
              onClick={onExit}
              className="lg:hidden inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#0F172A] bg-[#F1F5F9] hover:bg-[#E2E8F0] rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Siteye Dön</span>
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-6xl w-full mx-auto space-y-6">
          {/* TAB 1: ORDERS */}
          {activeTab === 'orders' && (
            <>
              {/* Flat KPI Strip */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white border border-[#E2E8F0] rounded-xl p-4">
                  <span className="text-xs text-[#64748B]">Toplam Talep</span>
                  <p className="mt-1 font-display font-mono tabular-nums text-2xl font-bold text-[#0F172A]">
                    {kpis.totalCount}
                  </p>
                </div>
                <div className="bg-white border border-[#E2E8F0] rounded-xl p-4">
                  <span className="text-xs text-[#64748B]">Bekleyen Alım</span>
                  <p className="mt-1 font-display font-mono tabular-nums text-2xl font-bold text-amber-700">
                    {kpis.pendingCount}
                  </p>
                </div>
                <div className="bg-white border border-[#E2E8F0] rounded-xl p-4">
                  <span className="text-xs text-[#64748B]">Tesiste İşlemde</span>
                  <p className="mt-1 font-display font-mono tabular-nums text-2xl font-bold text-[#0369A1]">
                    {kpis.washingCount}
                  </p>
                </div>
                <div className="bg-white border border-[#E2E8F0] rounded-xl p-4">
                  <span className="text-xs text-[#64748B]">Tahmini Toplam Ciro</span>
                  <p className="mt-1 font-display font-mono tabular-nums text-2xl font-bold text-[#0F172A]">
                    {formatTRY(kpis.totalRevenue)}
                  </p>
                </div>
              </div>

              {/* Filter & Search Toolbar */}
              <div className="bg-white border border-[#E2E8F0] rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="relative flex-1 max-w-sm">
                  <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Müşteri, telefon, kod veya mahalle ara..."
                    className="w-full pl-9 pr-3 py-2 text-sm bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0369A1]"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <div className="flex flex-wrap items-center gap-1 p-1 bg-[#F1F5F9] rounded-lg">
                    {(['Tümü', ...STATUS_OPTIONS] as const).map((status) => (
                      <button
                        key={status}
                        type="button"
                        onClick={() => setStatusFilter(status)}
                        className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          statusFilter === status
                            ? 'bg-white text-[#0F172A] shadow-sm'
                            : 'text-[#475569] hover:text-[#0F172A]'
                        }`}
                      >
                        {status}
                      </button>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={() => setShowNewOrderForm((prev) => !prev)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#0369A1] hover:bg-[#0284C7] rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Yeni Sipariş Ekle</span>
                  </button>
                </div>
              </div>

              {/* Manual New Order Form */}
              {showNewOrderForm && (
                <form
                  onSubmit={handleAddManualOrder}
                  className="bg-white border border-[#E2E8F0] rounded-xl p-5 space-y-4"
                >
                  <h3 className="font-display text-base font-bold text-[#0F172A]">
                    Telefonla Gelen Siparişi Kaydet
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <input
                      type="text"
                      value={newName}
                      onChange={(e) => setNewName(e.target.value)}
                      placeholder="Müşteri Adı Soyadı"
                      className="px-3 py-2 text-sm bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg"
                    />
                    <input
                      type="tel"
                      value={newPhone}
                      onChange={(e) => setNewPhone(e.target.value)}
                      placeholder="0530 000 00 00"
                      className="px-3 py-2 text-sm font-mono bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg"
                    />
                    <select
                      value={newDistrict}
                      onChange={(e) => setNewDistrict(e.target.value)}
                      className="px-3 py-2 text-sm bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg"
                    >
                      {SERVICE_DISTRICTS.map((d) => (
                        <option key={d} value={d}>
                          {d}
                        </option>
                      ))}
                    </select>
                    <select
                      value={newWindow}
                      onChange={(e) => setNewWindow(e.target.value)}
                      className="px-3 py-2 text-sm bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg"
                    >
                      {PICKUP_WINDOWS.map((w) => (
                        <option key={w} value={w}>
                          {w}
                        </option>
                      ))}
                    </select>
                    <input
                      type="text"
                      value={newSummary}
                      onChange={(e) => setNewSummary(e.target.value)}
                      placeholder="Halı / Koltuk özeti"
                      className="px-3 py-2 text-sm bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg"
                    />
                    <input
                      type="number"
                      min={0}
                      value={newTotal}
                      onChange={(e) => setNewTotal(e.target.value)}
                      placeholder="Tahmini Tutar (TL)"
                      className="px-3 py-2 text-sm font-mono bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg"
                    />
                  </div>
                  {newOrderErr && <p className="text-xs text-red-700">{newOrderErr}</p>}
                  <div className="flex items-center gap-3">
                    <button
                      type="submit"
                      className="px-4 py-2 text-xs font-semibold text-white bg-[#0369A1] hover:bg-[#0284C7] rounded-lg cursor-pointer"
                    >
                      Kaydet
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowNewOrderForm(false)}
                      className="px-4 py-2 text-xs font-medium text-[#475569] bg-[#F1F5F9] rounded-lg cursor-pointer"
                    >
                      Vazgeç
                    </button>
                  </div>
                </form>
              )}

              {/* Data Table */}
              <div className="bg-white border border-[#E2E8F0] rounded-xl overflow-hidden">
                {filteredOrders.length === 0 ? (
                  <div className="p-10 text-center space-y-2">
                    <p className="text-sm font-medium text-[#0F172A]">
                      Eşleşen sipariş kaydı bulunamadı.
                    </p>
                    <p className="text-xs text-[#64748B]">
                      Arama filtresini temizleyin veya yeni bir sipariş ekleyin.
                    </p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-xs font-semibold text-[#475569]">
                          <th className="py-3 px-4 whitespace-nowrap">Kod & Tarih</th>
                          <th className="py-3 px-4 whitespace-nowrap">Müşteri & Telefon</th>
                          <th className="py-3 px-4 whitespace-nowrap">Bölge & Alım Saati</th>
                          <th className="py-3 px-4 whitespace-nowrap">İçerik</th>
                          <th className="py-3 px-4 text-right whitespace-nowrap">Tutar</th>
                          <th className="py-3 px-4 whitespace-nowrap">Durum</th>
                          <th className="py-3 px-4 text-right whitespace-nowrap">İşlem</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#E2E8F0] text-sm">
                        {filteredOrders.map((order) => (
                          <tr key={order.id} className="hover:bg-[#F8FAFC] transition-colors">
                            <td className="py-3 px-4 align-top whitespace-nowrap">
                              <p className="font-mono font-semibold text-xs text-[#0F172A]">
                                {order.referenceCode}
                              </p>
                              <p className="font-mono text-xs text-[#64748B]">
                                {order.createdAt}
                              </p>
                            </td>
                            <td className="py-3 px-4 align-top">
                              <p className="font-medium text-[#0F172A]">{order.fullName}</p>
                              <p className="font-mono tabular-nums text-xs text-[#475569]">
                                {order.phone}
                              </p>
                            </td>
                            <td className="py-3 px-4 align-top">
                              <p className="text-[#0F172A]">{order.district}</p>
                              <p className="text-xs text-[#64748B]">{order.pickupWindow}</p>
                            </td>
                            <td className="py-3 px-4 align-top max-w-xs">
                              <p className="text-xs text-[#334155]">{order.itemsSummary}</p>
                              {order.addressNote && (
                                <p className="text-xs text-[#64748B] truncate mt-0.5">
                                  {order.addressNote}
                                </p>
                              )}
                            </td>
                            <td className="py-3 px-4 align-top text-right font-mono tabular-nums font-semibold text-[#0F172A] whitespace-nowrap">
                              {order.estimatedTotal > 0 ? formatTRY(order.estimatedTotal) : 'Ölçümde'}
                            </td>
                            <td className="py-3 px-4 align-top whitespace-nowrap">
                              <select
                                value={order.status}
                                onChange={(e) => {
                                  onUpdateOrderStatus(order.id, e.target.value as OrderStatus);
                                  flashFeedback('Sipariş durumu güncellendi.');
                                }}
                                aria-label={`${order.fullName} sipariş durumu`}
                                className={`px-2.5 py-1 text-xs font-medium border rounded-md cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#0369A1] ${
                                  STATUS_BADGE_CLASS[order.status]
                                }`}
                              >
                                {STATUS_OPTIONS.map((opt) => (
                                  <option key={opt} value={opt}>
                                    {opt}
                                  </option>
                                ))}
                              </select>
                            </td>
                            <td className="py-3 px-4 align-top text-right whitespace-nowrap">
                              <button
                                type="button"
                                onClick={() => {
                                  onDeleteOrder(order.id);
                                  flashFeedback('Sipariş silindi.');
                                }}
                                aria-label={`${order.fullName} kaydını sil`}
                                className="p-1.5 text-[#64748B] hover:text-red-600 rounded transition-colors cursor-pointer"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </>
          )}

          {/* TAB 2: PRICING & SERVICES */}
          {activeTab === 'pricing' && (
            <div className="space-y-6">
              <div className="bg-white border border-[#E2E8F0] rounded-xl p-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#E2E8F0]">
                  <div>
                    <h2 className="font-display text-lg font-bold text-[#0F172A]">
                      Birim Fiyat ve Hizmet Tarifeleri
                    </h2>
                    <p className="text-xs text-[#64748B] mt-0.5">
                      Burada yaptığınız tüm değişiklikler ana sayfa ve fiyat hesaplayıcıya anında yansır.
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <label htmlFor="min-pickup" className="text-xs font-medium text-[#334155]">
                      Ücretsiz Alım Alt Limiti (₺):
                    </label>
                    <input
                      id="min-pickup"
                      type="number"
                      min={0}
                      step={50}
                      value={siteSettings.minimumFreePickup}
                      onChange={(e) => {
                        const val = Math.max(0, parseInt(e.target.value, 10) || 0);
                        onUpdateSettings({ minimumFreePickup: val });
                        flashFeedback('Alt limit güncellendi.');
                      }}
                      className="w-24 px-3 py-1.5 text-sm font-mono tabular-nums bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg"
                    />
                  </div>
                </div>

                <div className="divide-y divide-[#E2E8F0]">
                  {services.map((svc) => (
                    <div
                      key={svc.id}
                      className="py-4 grid grid-cols-1 md:grid-cols-12 gap-4 items-center"
                    >
                      <div className="md:col-span-5">
                        <label className="block text-xs text-[#64748B] mb-1">
                          Hizmet Başlığı ({svc.number})
                        </label>
                        <input
                          type="text"
                          value={svc.title}
                          onChange={(e) => {
                            onUpdateService(svc.id, { title: e.target.value });
                            flashFeedback('Hizmet başlığı kaydedildi.');
                          }}
                          className="w-full px-3 py-2 text-sm font-medium bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg"
                        />
                      </div>

                      <div className="md:col-span-4">
                        <label className="block text-xs text-[#64748B] mb-1">
                          Alt Açıklama
                        </label>
                        <input
                          type="text"
                          value={svc.subtitle}
                          onChange={(e) => {
                            onUpdateService(svc.id, { subtitle: e.target.value });
                            flashFeedback('Alt açıklama kaydedildi.');
                          }}
                          className="w-full px-3 py-2 text-sm bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg"
                        />
                      </div>

                      <div className="md:col-span-3">
                        <label className="block text-xs text-[#64748B] mb-1">
                          Birim Ücret (₺ / {svc.unitLabel})
                        </label>
                        <input
                          type="number"
                          min={1}
                          value={svc.pricePerUnit}
                          onChange={(e) => {
                            const nextPrice = Math.max(1, parseInt(e.target.value, 10) || 1);
                            onUpdateService(svc.id, { pricePerUnit: nextPrice });
                            flashFeedback('Fiyat güncellendi.');
                          }}
                          className="w-full px-3 py-2 text-sm font-mono tabular-nums font-bold text-[#0369A1] bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: THERAPY PHOTO GALLERY */}
          {activeTab === 'gallery' && (
            <div className="space-y-6">
              <form
                onSubmit={handleAddGalleryPhoto}
                className="bg-white border border-[#E2E8F0] rounded-xl p-6 space-y-4"
              >
                <div>
                  <h2 className="font-display text-lg font-bold text-[#0F172A]">
                    Terapi Galerisine Yeni Fotoğraf Ekle
                  </h2>
                  <p className="text-xs text-[#64748B] mt-0.5">
                    Cihazınızdan fotoğraf seçebilir veya güvenli https:// fotoğraf bağlantısı ekleyebilirsiniz.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-[#334155] mb-1">
                      Fotoğraf Başlığı
                    </label>
                    <input
                      type="text"
                      value={photoTitle}
                      onChange={(e) => setPhotoTitle(e.target.value)}
                      placeholder="Örn. Buharlı Yün Halı Leke Terapisi"
                      className="w-full px-3 py-2 text-sm bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#334155] mb-1">
                      Kategori
                    </label>
                    <select
                      value={photoCategory}
                      onChange={(e) => setPhotoCategory(e.target.value as TherapyCategory)}
                      className="w-full px-3 py-2 text-sm bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg"
                    >
                      <option value="Buhar & Ozon Terapi">Buhar & Ozon Terapi</option>
                      <option value="Yün & Saçak Bakımı">Yün & Saçak Bakımı</option>
                      <option value="Koltuk & Teslimat">Koltuk & Teslimat</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#334155] mb-1">
                      Kısa Teknik Not
                    </label>
                    <input
                      type="text"
                      value={photoDetail}
                      onChange={(e) => setPhotoDetail(e.target.value)}
                      placeholder="Örn. 80°C Buhar · Doğal Şampuan"
                      className="w-full px-3 py-2 text-sm bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#334155] mb-1">
                      Fotoğraf Dosyası veya Linki
                    </label>
                    <div className="flex items-center gap-2">
                      <label className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#0369A1] bg-[#E0F2FE]/60 border border-[#BAE6FD] rounded-lg cursor-pointer hover:bg-[#E0F2FE] shrink-0">
                        <Upload className="w-3.5 h-3.5" />
                        <span>Dosya Seç</span>
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          onChange={handleFileUpload}
                          className="sr-only"
                        />
                      </label>
                      <input
                        type="text"
                        value={photoUrl.startsWith('data:') ? 'Cihazdan fotoğraf yüklendi' : photoUrl}
                        onChange={(e) => setPhotoUrl(e.target.value)}
                        placeholder="veya https://..."
                        className="w-full px-3 py-2 text-sm bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg"
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#334155] mb-1">
                    Açıklama
                  </label>
                  <textarea
                    rows={2}
                    value={photoDesc}
                    onChange={(e) => setPhotoDesc(e.target.value)}
                    placeholder="Uygulanan işlem hakkında kısa açıklama..."
                    className="w-full px-3 py-2 text-sm bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg"
                  />
                </div>

                {photoError && (
                  <p className="flex items-center gap-1.5 text-xs text-red-700">
                    <AlertCircle className="w-3.5 h-3.5" />
                    <span>{photoError}</span>
                  </p>
                )}

                <button
                  type="submit"
                  className="px-4 py-2.5 text-xs font-semibold text-white bg-[#0369A1] hover:bg-[#0284C7] rounded-lg cursor-pointer"
                >
                  Galeriye Fotoğraf Ekle
                </button>
              </form>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {photos.map((photo) => (
                  <div
                    key={photo.id}
                    className="bg-white border border-[#E2E8F0] rounded-xl overflow-hidden flex flex-col justify-between"
                  >
                    <div className="aspect-[4/3] bg-[#F1F5F9] border-b border-[#E2E8F0]">
                      <ResilientImage
                        src={photo.imageSrc}
                        alt={photo.title}
                        fallbackTitle={photo.title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="p-4 flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-xs text-[#64748B]">{photo.category}</p>
                        <p className="font-semibold text-sm text-[#0F172A] truncate">
                          {photo.title}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          onDeletePhoto(photo.id);
                          flashFeedback('Fotoğraf kaldırıldı.');
                        }}
                        aria-label={`${photo.title} fotoğrafını sil`}
                        className="p-1.5 text-[#64748B] hover:text-red-600 rounded cursor-pointer shrink-0"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 4: CONTACT, ADDRESS & SECURITY */}
          {activeTab === 'settings' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-7 bg-white border border-[#E2E8F0] rounded-xl p-6 space-y-4">
                <h2 className="font-display text-lg font-bold text-[#0F172A]">
                  İşletme İletişim, Adres ve Instagram Bilgileri
                </h2>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-[#334155] mb-1">
                      1. İletişim Numarası
                    </label>
                    <input
                      type="text"
                      value={siteSettings.phone1}
                      onChange={(e) => {
                        onUpdateSettings({ phone1: e.target.value });
                        flashFeedback('İletişim güncellendi.');
                      }}
                      className="w-full px-3 py-2 text-sm font-mono bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#334155] mb-1">
                      2. İletişim Numarası
                    </label>
                    <input
                      type="text"
                      value={siteSettings.phone2}
                      onChange={(e) => {
                        onUpdateSettings({ phone2: e.target.value });
                        flashFeedback('İletişim güncellendi.');
                      }}
                      className="w-full px-3 py-2 text-sm font-mono bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#334155] mb-1">
                    Tesis Adresi
                  </label>
                  <input
                    type="text"
                    value={siteSettings.address}
                    onChange={(e) => {
                      onUpdateSettings({ address: e.target.value });
                      flashFeedback('Adres güncellendi.');
                    }}
                    className="w-full px-3 py-2 text-sm bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-[#334155] mb-1">
                      Instagram Adı
                    </label>
                    <input
                      type="text"
                      value={siteSettings.instagramHandle}
                      onChange={(e) => {
                        onUpdateSettings({ instagramHandle: e.target.value });
                        flashFeedback('Instagram güncellendi.');
                      }}
                      className="w-full px-3 py-2 text-sm bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#334155] mb-1">
                      Instagram Profil Linki
                    </label>
                    <input
                      type="url"
                      value={siteSettings.instagramUrl}
                      onChange={(e) => {
                        const val = e.target.value;
                        if (isSafeExternalHref(val) || val === '') {
                          onUpdateSettings({ instagramUrl: val });
                          flashFeedback('Instagram bağlantısı kaydedildi.');
                        }
                      }}
                      className="w-full px-3 py-2 text-sm bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#334155] mb-1">
                    Çalışma Saatleri
                  </label>
                  <input
                    type="text"
                    value={siteSettings.workingHours}
                    onChange={(e) => {
                      onUpdateSettings({ workingHours: e.target.value });
                      flashFeedback('Çalışma saatleri güncellendi.');
                    }}
                    className="w-full px-3 py-2 text-sm bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg"
                  />
                </div>
              </div>

              <div className="lg:col-span-5 space-y-6">
                {/* Optional Local PIN Lock */}
                <div className="bg-white border border-[#E2E8F0] rounded-xl p-6 space-y-4">
                  <div className="flex items-center gap-2 text-[#0F172A]">
                    {pinHash ? <Lock className="w-4 h-4 text-[#0369A1]" /> : <Unlock className="w-4 h-4 text-[#64748B]" />}
                    <h3 className="font-display text-base font-bold">
                      Panel PIN Kilidi
                    </h3>
                  </div>
                  <p className="text-xs text-[#475569] leading-relaxed">
                    Müşterilerin veya başkalarının yönetim paneline erişmesini istemiyorsanız bu cihaz için özel bir PIN kodu tanımlayabilirsiniz.
                  </p>

                  {pinHash ? (
                    <button
                      type="button"
                      onClick={() => {
                        onSetPinHash(null);
                        setPinConfigMsg('PIN kilidi kaldırıldı.');
                      }}
                      className="px-4 py-2 text-xs font-semibold text-red-700 bg-red-50 border border-red-200 rounded-lg hover:bg-red-100 cursor-pointer"
                    >
                      Mevcut PIN Kilidini Kaldır
                    </button>
                  ) : (
                    <form onSubmit={handleCreatePin} className="flex items-center gap-2">
                      <input
                        type="password"
                        value={newPin}
                        onChange={(e) => setNewPin(e.target.value)}
                        placeholder="Yeni PIN (4-8 hane)"
                        className="flex-1 px-3 py-2 text-sm font-mono bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg"
                      />
                      <button
                        type="submit"
                        className="px-4 py-2 text-xs font-semibold text-white bg-[#0369A1] hover:bg-[#0284C7] rounded-lg cursor-pointer shrink-0"
                      >
                        Kilitle
                      </button>
                    </form>
                  )}
                  {pinConfigMsg && (
                    <p className="text-xs text-[#0369A1]">{pinConfigMsg}</p>
                  )}
                </div>

                {/* Reset defaults */}
                <div className="bg-white border border-[#E2E8F0] rounded-xl p-6 space-y-3">
                  <h3 className="font-display text-base font-bold text-[#0F172A]">
                    Varsayılan Ayarlara Dön
                  </h3>
                  <p className="text-xs text-[#475569]">
                    Fiyatları (70 ₺/m²), Şanlıurfa adresini, telefonları ve galeri fotoğraflarını başlangıç değerlerine döndürür.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      onResetAll();
                      flashFeedback('Tüm veriler varsayılanlara döndürüldü.');
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#334155] bg-[#F1F5F9] hover:bg-[#E2E8F0] rounded-lg cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Varsayılanlara Sıfırla</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
