/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Check,
  Clock,
  Instagram,
  Lock,
  MapPin,
  Phone,
} from 'lucide-react';
import { Header } from './components/Header';
import { ResilientImage } from './components/ResilientImage';
import { PriceCalculator, QuoteLineItem } from './components/PriceCalculator';
import { BookingForm } from './components/BookingForm';
import { TherapyGallery } from './components/TherapyGallery';
import { AdminPanel } from './components/AdminPanel';
import {
  BookingOrder,
  DEFAULT_SERVICES,
  DEFAULT_SITE_SETTINGS,
  DEFAULT_THERAPY_PHOTOS,
  HERO_METRICS,
  IMAGES,
  INITIAL_ORDERS,
  OrderStatus,
  PROCESS_STEPS,
  ServiceItem,
  SiteSettings,
  TESTIMONIALS,
  TherapyPhoto,
} from './data/catalog';

const STORAGE_KEYS = {
  orders: 'incik_orders_v1',
  services: 'incik_services_v1',
  photos: 'incik_therapy_photos_v1',
  settings: 'incik_site_settings_v1',
  pinHash: 'incik_admin_pin_hash_v1',
};

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function toTelHref(phone: string): string {
  return `tel:+90${phone.replace(/\D/g, '').replace(/^0/, '')}`;
}

function safeInstagramHref(url: string): string {
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:'
      ? parsed.toString()
      : 'https://www.instagram.com/incikhaliyikama/';
  } catch {
    return 'https://www.instagram.com/incikhaliyikama/';
  }
}

export default function App() {
  const [viewMode, setViewMode] = useState<'storefront' | 'admin'>('storefront');

  const [orders, setOrders] = useState<BookingOrder[]>(() =>
    readStorage<BookingOrder[]>(STORAGE_KEYS.orders, INITIAL_ORDERS)
  );
  const [services, setServices] = useState<ServiceItem[]>(() =>
    readStorage<ServiceItem[]>(STORAGE_KEYS.services, DEFAULT_SERVICES)
  );
  const [photos, setPhotos] = useState<TherapyPhoto[]>(() =>
    readStorage<TherapyPhoto[]>(STORAGE_KEYS.photos, DEFAULT_THERAPY_PHOTOS)
  );
  const [siteSettings, setSiteSettings] = useState<SiteSettings>(() =>
    readStorage<SiteSettings>(STORAGE_KEYS.settings, DEFAULT_SITE_SETTINGS)
  );
  const [pinHash, setPinHash] = useState<string | null>(() => {
    try {
      return localStorage.getItem(STORAGE_KEYS.pinHash);
    } catch {
      return null;
    }
  });

  const [quoteItems, setQuoteItems] = useState<QuoteLineItem[]>([]);
  const bookingSectionRef = useRef<HTMLElement | null>(null);
  const nameInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.orders, JSON.stringify(orders));
    } catch {
      // ignore storage quota error
    }
  }, [orders]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.services, JSON.stringify(services));
    } catch {
      // ignore storage quota error
    }
  }, [services]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.photos, JSON.stringify(photos));
    } catch {
      // ignore storage quota error
    }
  }, [photos]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.settings, JSON.stringify(siteSettings));
    } catch {
      // ignore storage quota error
    }
  }, [siteSettings]);

  const handleSetPinHash = (hash: string | null) => {
    setPinHash(hash);
    try {
      if (hash) {
        localStorage.setItem(STORAGE_KEYS.pinHash, hash);
      } else {
        localStorage.removeItem(STORAGE_KEYS.pinHash);
      }
    } catch {
      // ignore
    }
  };

  const scrollToBooking = () => {
    bookingSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    setTimeout(() => {
      nameInputRef.current?.focus({ preventScroll: true });
    }, 350);
  };

  const handleAddQuoteItem = (item: QuoteLineItem) => {
    setQuoteItems((prev) => [...prev, item]);
  };

  const handleRemoveQuoteItem = (id: string) => {
    setQuoteItems((prev) => prev.filter((item) => item.id !== id));
  };

  const handleClearQuote = () => {
    setQuoteItems([]);
  };

  const handleQuickAddFromService = (serviceId: string) => {
    const svc = services.find((s) => s.id === serviceId);
    if (!svc) return;
    const defaultQty = svc.presets ? svc.presets[0] : svc.minUnit || 1;
    setQuoteItems((prev) => [
      ...prev,
      {
        id: `${svc.id}-${Date.now()}`,
        serviceId: svc.id,
        title: svc.title,
        unitLabel: svc.unitLabel,
        quantity: defaultQty,
        pricePerUnit: svc.pricePerUnit,
      },
    ]);
    bookingSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleCreateOrder = (newOrder: BookingOrder) => {
    setOrders((prev) => [newOrder, ...prev]);
  };

  const handleUpdateOrderStatus = (id: string, status: OrderStatus) => {
    setOrders((prev) => prev.map((o) => (o.id === id ? { ...o, status } : o)));
  };

  const handleDeleteOrder = (id: string) => {
    setOrders((prev) => prev.filter((o) => o.id !== id));
  };

  const handleUpdateService = (id: string, patch: Partial<ServiceItem>) => {
    setServices((prev) => prev.map((s) => (s.id === id ? { ...s, ...patch } : s)));
  };

  const handleAddPhoto = (photo: TherapyPhoto) => {
    setPhotos((prev) => [photo, ...prev]);
  };

  const handleDeletePhoto = (id: string) => {
    setPhotos((prev) => prev.filter((p) => p.id !== id));
  };

  const handleUpdateSettings = (patch: Partial<SiteSettings>) => {
    setSiteSettings((prev) => ({ ...prev, ...patch }));
  };

  const handleResetAll = () => {
    setOrders(INITIAL_ORDERS);
    setServices(DEFAULT_SERVICES);
    setPhotos(DEFAULT_THERAPY_PHOTOS);
    setSiteSettings(DEFAULT_SITE_SETTINGS);
  };

  if (viewMode === 'admin') {
    return (
      <AdminPanel
        orders={orders}
        services={services}
        photos={photos}
        siteSettings={siteSettings}
        pinHash={pinHash}
        onUpdateOrderStatus={handleUpdateOrderStatus}
        onDeleteOrder={handleDeleteOrder}
        onAddOrder={handleCreateOrder}
        onUpdateService={handleUpdateService}
        onAddPhoto={handleAddPhoto}
        onDeletePhoto={handleDeletePhoto}
        onUpdateSettings={handleUpdateSettings}
        onResetAll={handleResetAll}
        onSetPinHash={handleSetPinHash}
        onExit={() => setViewMode('storefront')}
      />
    );
  }

  return (
    <div id="ust" className="min-h-screen flex flex-col bg-[#F8FAFC] text-[#0F172A]">
      <Header brandName={siteSettings.brandName} onBookClick={scrollToBooking} />

      <main className="flex-1">
        {/* 1. Hero Section: Proposition + Dominant Visual + 4-Column Proof Strip */}
        <section className="bg-white border-b border-[#E2E8F0]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-12 lg:pt-14 lg:pb-16">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
              <div className="lg:col-span-6 flex flex-col justify-center">
                <p className="text-sm font-medium text-[#475569] mb-4">
                  {siteSettings.address} <span aria-hidden="true">·</span> Bitkisel Şampuan{' '}
                  <span aria-hidden="true">·</span> 48 Saatte Teslim
                </p>

                <h1
                  className="font-display font-bold tracking-tight text-[#0F172A] leading-[1.12] max-w-xl"
                  style={{
                    fontSize: 'clamp(2.25rem, 4vw, 3.5rem)',
                    textWrap: 'balance',
                  }}
                >
                  Halılarınız İlk Günkü Tazeliğine Kavuşsun
                </h1>

                <p className="mt-5 text-base sm:text-lg text-[#475569] leading-relaxed max-w-xl">
                  {siteSettings.brandName} tesisinde halılarınız 12 fırçalı tam otomatik bant
                  sisteminde yıkanır, rulo santrifüjden geçer ve tozdan uzak kapalı iklimlendirme
                  odalarında 48 saatte kurutulup Şanlıurfa genelinde kapınıza teslim edilir.
                </p>

                <div className="mt-8 flex flex-wrap items-center gap-5">
                  <button
                    type="button"
                    onClick={scrollToBooking}
                    className="inline-flex items-center justify-center px-6 py-3.5 text-sm font-semibold text-white bg-[#0369A1] hover:bg-[#0284C7] rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#0369A1]"
                  >
                    Ücretsiz Servis Planla
                  </button>

                  <a
                    href="#hesapla"
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0F172A] hover:text-[#0369A1] transition-colors duration-150 whitespace-nowrap shrink-0 py-2"
                  >
                    <span>m² Fiyatını Hesapla</span>
                    <ArrowRight className="w-4 h-4" />
                  </a>
                </div>
              </div>

              <div className="lg:col-span-6">
                <div className="h-full min-h-[260px] sm:min-h-[340px] lg:min-h-[420px] rounded-xl overflow-hidden border border-[#E2E8F0] bg-[#F1F5F9]">
                  <ResilientImage
                    src={IMAGES.hero}
                    alt="İncik Halı Yıkama tarafından temizlenmiş dokuma yün halılı modern salon"
                    fallbackTitle="İncik Halı Yıkama — Tertemiz Yaşam Alanları"
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
            </div>

            {/* Full-width 4-column proof strip */}
            <div className="mt-10 pt-8 border-t border-[#E2E8F0] grid grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-0 lg:divide-x lg:divide-[#E2E8F0]">
              {HERO_METRICS.map((metric, idx) => (
                <div key={metric.label} className={idx === 0 ? 'lg:pr-8' : 'lg:px-8'}>
                  <p className="font-display font-mono tabular-nums text-2xl sm:text-3xl font-bold text-[#0F172A]">
                    {metric.value}
                  </p>
                  <p className="mt-1 text-sm font-semibold text-[#0F172A]">{metric.label}</p>
                  <p className="mt-0.5 text-xs text-[#64748B]">{metric.context}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 2. Core Services & Facility Capacity (Asymmetric Bento Grid) */}
        <section id="hizmetler" className="py-16 lg:py-20 bg-white border-b border-[#E2E8F0]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl mb-10">
              <p className="text-xs font-semibold text-[#0369A1] mb-2">
                Hizmetlerimiz ve Tesis Standartları
              </p>
              <h2
                className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#0F172A]"
                style={{ textWrap: 'balance' }}
              >
                Her Halı ve Kumaş Dokusuna Özel Yıkama Programı
              </h2>
              <p className="mt-3 text-base text-[#475569] leading-relaxed">
                Makine halısından el dokuma yün halıya, yerinde koltuk yıkamadan tekli yorgan kazanlarına kadar tüm işlemler doku yapısına özel şampuanlarla yapılır.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {services.map((service) => {
                const isWide = service.span === 'wide';
                return (
                  <article
                    key={service.id}
                    className={`bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl overflow-hidden flex flex-col justify-between ${
                      isWide ? 'lg:col-span-2' : 'lg:col-span-1'
                    }`}
                  >
                    {service.imageSrc && (
                      <div className="aspect-[16/9] md:aspect-[16/10] w-full overflow-hidden bg-[#F1F5F9] border-b border-[#E2E8F0]">
                        <ResilientImage
                          src={service.imageSrc}
                          alt={service.imageAlt || service.title}
                          fallbackTitle={service.title}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    )}

                    <div className="p-6 flex-1 flex flex-col justify-between">
                      <div>
                        <p className="text-xs text-[#64748B] mb-1.5">{service.subtitle}</p>
                        <h3 className="font-display text-xl font-bold tracking-tight text-[#0F172A]">
                          {service.number} {service.title}
                        </h3>
                        <p className="mt-2.5 text-sm text-[#475569] leading-relaxed">
                          {service.description}
                        </p>

                        <ul className="mt-4 space-y-1.5">
                          {service.highlights.map((hl) => (
                            <li
                              key={hl}
                              className="flex items-center gap-2 text-xs text-[#334155]"
                            >
                              <Check className="w-3.5 h-3.5 text-[#0369A1] shrink-0" />
                              <span>{hl}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="mt-6 pt-4 border-t border-[#E2E8F0] flex items-center justify-between gap-4">
                        <div>
                          <span className="block text-xs text-[#64748B]">Birim Ücret</span>
                          <span className="font-mono tabular-nums text-base font-bold text-[#0F172A]">
                            {service.pricePerUnit} ₺{' '}
                            <span className="text-xs font-normal text-[#64748B]">
                              / {service.unitLabel}
                            </span>
                          </span>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleQuickAddFromService(service.id)}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#0369A1] bg-white hover:bg-[#E0F2FE]/70 border border-[#CBD5E1] rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0369A1]"
                        >
                          <span>Fiyat Listesine Ekle</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* 3. Halı Terapi & Uygulama Fotoğrafları Galerisi */}
        <TherapyGallery photos={photos} />

        {/* 4. Process Workflow & Adjacent Customer Proof */}
        <section id="surec" className="py-16 lg:py-20 bg-white border-y border-[#E2E8F0]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12">
              <div className="lg:col-span-5">
                <p className="text-xs font-semibold text-[#0369A1] mb-2">
                  4 Aşamalı Şeffaf Süreç
                </p>
                <h2
                  className="font-display text-3xl font-bold tracking-tight text-[#0F172A]"
                  style={{ textWrap: 'balance' }}
                >
                  Kapınızdan Alıp Tertemiz Teslim Edene Kadar
                </h2>
                <p className="mt-3 text-base text-[#475569] leading-relaxed">
                  Halılarınız tesise girdiği andan itibaren barkodlanır, farklı müşterilerin halılarıyla aynı suda yıkanmaz ve açık havada kurutulmaz.
                </p>

                <div className="mt-8 p-5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl">
                  <p className="text-sm font-semibold text-[#0F172A]">
                    14 Gün Leke ve Memnuniyet Garantisi
                  </p>
                  <p className="mt-1.5 text-sm text-[#475569] leading-relaxed">
                    Teslim ettiğimiz halıda gözden kaçan bir leke veya koku fark ederseniz, ücretsiz yeniden yıkama için ertesi gün ekibimizi yönlendiriyoruz.
                  </p>
                </div>
              </div>

              <div className="lg:col-span-7 divide-y divide-[#E2E8F0] border-t border-b border-[#E2E8F0]">
                {PROCESS_STEPS.map((step) => (
                  <div
                    key={step.number}
                    className="py-5 first:pt-2 last:pb-2 grid grid-cols-1 sm:grid-cols-12 gap-2 sm:gap-4"
                  >
                    <div className="sm:col-span-4 flex items-baseline gap-3">
                      <span className="font-mono tabular-nums text-sm font-semibold text-[#0369A1]">
                        {step.number}.
                      </span>
                      <span className="text-xs font-medium text-[#64748B]">
                        {step.duration}
                      </span>
                    </div>
                    <div className="sm:col-span-8">
                      <h3 className="font-display text-lg font-bold text-[#0F172A]">
                        {step.title}
                      </h3>
                      <p className="mt-1.5 text-sm text-[#475569] leading-relaxed">
                        {step.detail}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Adjacent Customer Proof / Testimonials */}
            <div id="yorumlar" className="mt-16 pt-14 border-t border-[#E2E8F0]">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
                <div>
                  <p className="text-xs font-semibold text-[#0369A1] mb-1.5">
                    Müşteri Deneyimleri
                  </p>
                  <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A]">
                    Şanlıurfalı Müşterilerimiz Neden Bizi Tercih Ediyor?
                  </h2>
                </div>
                <p className="text-xs text-[#64748B] font-mono tabular-nums">
                  %98.6 Zamanında Teslimat · 4.9 / 5 Müşteri Puanı
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {TESTIMONIALS.map((item) => (
                  <blockquote
                    key={item.id}
                    className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl p-6 flex flex-col justify-between"
                  >
                    <div>
                      <p className="text-xs text-[#64748B] mb-3">
                        {item.serviceUsed} <span aria-hidden="true">·</span> {item.district}
                      </p>
                      <p className="text-sm text-[#0F172A] leading-relaxed">
                        “{item.quote}”
                      </p>
                    </div>

                    <footer className="mt-5 pt-4 border-t border-[#E2E8F0]">
                      <p className="text-sm font-semibold text-[#0F172A]">{item.name}</p>
                      <p className="text-xs text-[#64748B]">{item.role}</p>
                    </footer>
                  </blockquote>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* 5. Interactive Calculator + Pickup Booking Conversion */}
        <section id="hesapla" ref={bookingSectionRef} className="py-16 lg:py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl mb-10">
              <p className="text-xs font-semibold text-[#0369A1] mb-2">
                Hızlı Fiyat ve Servis Planlama
              </p>
              <h2
                className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#0F172A]"
                style={{ textWrap: 'balance' }}
              >
                Ücretinizi Anında Hesaplayın, Kapıdan Alım Randevusu Oluşturun
              </h2>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              <div className="lg:col-span-6">
                <PriceCalculator
                  services={services}
                  minimumFreePickup={siteSettings.minimumFreePickup}
                  items={quoteItems}
                  onAddItem={handleAddQuoteItem}
                  onRemoveItem={handleRemoveQuoteItem}
                  onClearItems={handleClearQuote}
                  onTransferToBooking={() => {
                    nameInputRef.current?.focus();
                  }}
                />
              </div>

              <div id="randevu" className="lg:col-span-6">
                <BookingForm
                  siteSettings={siteSettings}
                  quoteItems={quoteItems}
                  nameInputRef={nameInputRef}
                  onCreateOrder={handleCreateOrder}
                />
              </div>
            </div>
          </div>
        </section>

        {/* 6. Direct Contact, Address & Instagram Band */}
        <section id="iletisim" className="py-14 bg-white border-t border-[#E2E8F0]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl p-6">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#0369A1] mb-2">
                  <Phone className="w-4 h-4" />
                  <span>Telefon ve Servis Hatları</span>
                </div>
                <div className="space-y-1.5">
                  <a
                    href={toTelHref(siteSettings.phone1)}
                    className="block font-display font-mono tabular-nums text-xl font-bold text-[#0F172A] hover:text-[#0369A1]"
                  >
                    {siteSettings.phone1}
                  </a>
                  <a
                    href={toTelHref(siteSettings.phone2)}
                    className="block font-display font-mono tabular-nums text-xl font-bold text-[#0F172A] hover:text-[#0369A1]"
                  >
                    {siteSettings.phone2}
                  </a>
                </div>
                <p className="mt-2 text-xs text-[#64748B]">{siteSettings.workingHours}</p>
              </div>

              <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl p-6">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#0369A1] mb-2">
                  <MapPin className="w-4 h-4" />
                  <span>Tesis Adresi</span>
                </div>
                <p className="font-display text-lg font-bold text-[#0F172A]">
                  {siteSettings.address}
                </p>
                <p className="mt-2 text-xs text-[#475569] leading-relaxed">
                  Haliliye, Karaköprü, Eyyübiye ve tüm Şanlıurfa merkez mahallelerine ücretsiz kapıdan alım ve teslimat.
                </p>
              </div>

              <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl p-6 flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#0369A1] mb-2">
                    <Instagram className="w-4 h-4" />
                    <span>Instagram</span>
                  </div>
                  <p className="font-display text-lg font-bold text-[#0F172A]">
                    {siteSettings.brandName}
                  </p>
                  <p className="mt-1 text-sm text-[#475569]">{siteSettings.instagramHandle}</p>
                </div>

                <a
                  href={safeInstagramHref(siteSettings.instagramUrl)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-[#0369A1] hover:underline"
                >
                  <span>Instagram’da Takip Et</span>
                  <ArrowRight className="w-4 h-4" />
                </a>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* 7. Quiet Footer */}
      <footer className="bg-[#F8FAFC] border-t border-[#E2E8F0] py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-8 border-b border-[#E2E8F0]">
            <div className="md:col-span-5">
              <a
                href="#ust"
                className="font-display text-lg font-bold tracking-tight text-[#0F172A]"
              >
                {siteSettings.brandName}
              </a>
              <p className="mt-2.5 text-sm text-[#475569] max-w-sm leading-relaxed">
                Otomatik bantlı yıkama, bitkisel şampuan ve izole iklimlendirmeli kurutma odalarıyla Şanlıurfa’da profesyonel halı ve koltuk temizliği.
              </p>
            </div>

            <div className="md:col-span-3 space-y-2 text-sm">
              <p className="font-semibold text-[#0F172A] mb-2">Bölümler</p>
              <a href="#hizmetler" className="block text-[#475569] hover:text-[#0F172A]">
                Hizmetler
              </a>
              <a href="#terapi-galeri" className="block text-[#475569] hover:text-[#0F172A]">
                Terapi Fotoğraf Galerisi
              </a>
              <a href="#hesapla" className="block text-[#475569] hover:text-[#0F172A]">
                Fiyat Hesapla
              </a>
              <a href="#iletisim" className="block text-[#475569] hover:text-[#0F172A]">
                İletişim
              </a>
            </div>

            <div className="md:col-span-4 space-y-2.5 text-sm text-[#475569]">
              <p className="font-semibold text-[#0F172A] mb-2">İletişim ve Adres</p>
              <p className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-[#0369A1] shrink-0" />
                <span className="flex flex-wrap items-center gap-2 font-mono tabular-nums">
                  <a href={toTelHref(siteSettings.phone1)} className="hover:text-[#0F172A]">
                    {siteSettings.phone1}
                  </a>
                  <span aria-hidden="true">·</span>
                  <a href={toTelHref(siteSettings.phone2)} className="hover:text-[#0F172A]">
                    {siteSettings.phone2}
                  </a>
                </span>
              </p>
              <p className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-[#0369A1] shrink-0" />
                <span>{siteSettings.workingHours}</span>
              </p>
              <p className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-[#0369A1] shrink-0" />
                <span>{siteSettings.address}</span>
              </p>
              <p className="flex items-center gap-2">
                <Instagram className="w-4 h-4 text-[#0369A1] shrink-0" />
                <a
                  href={safeInstagramHref(siteSettings.instagramUrl)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#0F172A]"
                >
                  {siteSettings.brandName} ({siteSettings.instagramHandle})
                </a>
              </p>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#64748B]">
            <p>© 2026 {siteSettings.brandName}. Tüm hakları saklıdır.</p>
            <div className="flex items-center gap-4">
              <span>Şanlıurfa Ücretsiz Kapıdan Alım ve Teslimat</span>
              <span aria-hidden="true">·</span>
              <button
                type="button"
                onClick={() => {
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                  setViewMode('admin');
                }}
                className="inline-flex items-center gap-1.5 font-medium text-[#334155] hover:text-[#0369A1] transition-colors cursor-pointer"
              >
                <Lock className="w-3.5 h-3.5" />
                <span>Yönetim Paneli</span>
              </button>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
