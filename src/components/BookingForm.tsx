import { useState, RefObject } from 'react';
import { CheckCircle2, AlertCircle, PhoneCall } from 'lucide-react';
import {
  BookingOrder,
  PICKUP_WINDOWS,
  SERVICE_DISTRICTS,
  SiteSettings,
} from '../data/catalog';
import { QuoteLineItem } from './PriceCalculator';

interface BookingFormProps {
  siteSettings: SiteSettings;
  quoteItems: QuoteLineItem[];
  nameInputRef: RefObject<HTMLInputElement | null>;
  onCreateOrder: (order: BookingOrder) => void;
}

export function BookingForm({
  siteSettings,
  quoteItems,
  nameInputRef,
  onCreateOrder,
}: BookingFormProps) {
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [district, setDistrict] = useState(SERVICE_DISTRICTS[0]);
  const [pickupWindow, setPickupWindow] = useState(PICKUP_WINDOWS[0]);
  const [addressNote, setAddressNote] = useState('');
  const [errors, setErrors] = useState<{ fullName?: string; phone?: string }>({});
  const [receipt, setReceipt] = useState<BookingOrder | null>(null);

  const estimatedTotal = quoteItems.reduce(
    (sum, item) => sum + item.quantity * item.pricePerUnit,
    0
  );

  const validatePhone = (raw: string): boolean => {
    const digits = raw.replace(/\D/g, '');
    return digits.length === 10 || (digits.length === 11 && digits.startsWith('0'));
  };

  const toTelHref = (raw: string) => `tel:+90${raw.replace(/\D/g, '').replace(/^0/, '')}`;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: { fullName?: string; phone?: string } = {};

    if (fullName.trim().length < 3) {
      nextErrors.fullName = 'Lütfen en az 3 karakterlik ad ve soyad girin.';
    }
    if (!validatePhone(phone)) {
      nextErrors.phone = 'Geçerli bir telefon numarası girin (ör. 0530 569 00 63).';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    const randomRef = `INC-${Math.floor(10000 + Math.random() * 89999)}`;
    const itemsSummary =
      quoteItems.length > 0
        ? quoteItems
            .map((i) => `${i.quantity} ${i.unitLabel.split(' ')[0]} ${i.title}`)
            .join(' · ')
        : 'Kapıda Ölçüm Yapılacak';

    const now = new Date();
    const createdAt = `${now.toLocaleDateString('tr-TR')} ${now.toLocaleTimeString('tr-TR', {
      hour: '2-digit',
      minute: '2-digit',
    })}`;

    const newOrder: BookingOrder = {
      id: `ord-${Date.now()}`,
      referenceCode: randomRef,
      fullName: fullName.trim(),
      phone: phone.trim(),
      district,
      pickupWindow,
      addressNote: addressNote.trim(),
      itemsSummary,
      estimatedTotal,
      status: 'Bekliyor',
      createdAt,
    };

    onCreateOrder(newOrder);
    setReceipt(newOrder);
  };

  const handleReset = () => {
    setReceipt(null);
  };

  if (receipt) {
    return (
      <div className="bg-white border border-[#E2E8F0] rounded-xl p-6 sm:p-8 flex flex-col justify-between">
        <div>
          <div className="flex items-center gap-2.5 text-[#0369A1] mb-3">
            <CheckCircle2 className="w-6 h-6 shrink-0" />
            <span className="text-sm font-semibold">Servis Talebiniz Alındı</span>
          </div>

          <h3 className="font-display text-2xl font-bold tracking-tight text-[#0F172A]">
            Teşekkürler, {receipt.fullName}
          </h3>
          <p className="mt-2 text-sm text-[#475569] leading-relaxed">
            Sevkiyat ekibimiz seçtiğiniz zaman diliminden 30 dakika önce sizi arayarak kapıdan teslim alım teyidi verecektir. Talebiniz yönetim panelimize kaydedildi.
          </p>

          <dl className="mt-6 border-t border-b border-[#E2E8F0] divide-y divide-[#E2E8F0] text-sm">
            <div className="py-3 flex justify-between gap-4">
              <dt className="text-[#64748B]">Talep Kodu</dt>
              <dd className="font-mono font-semibold text-[#0F172A] tabular-nums">
                {receipt.referenceCode}
              </dd>
            </div>
            <div className="py-3 flex justify-between gap-4">
              <dt className="text-[#64748B]">Bölge</dt>
              <dd className="font-medium text-[#0F172A] text-right">{receipt.district}</dd>
            </div>
            <div className="py-3 flex justify-between gap-4">
              <dt className="text-[#64748B]">Alım Saati</dt>
              <dd className="font-medium text-[#0F172A] text-right">
                {receipt.pickupWindow}
              </dd>
            </div>
            <div className="py-3 flex justify-between gap-4">
              <dt className="text-[#64748B]">İletişim</dt>
              <dd className="font-mono text-[#0F172A] tabular-nums">{receipt.phone}</dd>
            </div>
            {receipt.estimatedTotal > 0 && (
              <div className="py-3 flex justify-between gap-4">
                <dt className="text-[#64748B]">Hesaplanan Tahmini Tutar</dt>
                <dd className="font-mono font-semibold text-[#0369A1] tabular-nums">
                  {new Intl.NumberFormat('tr-TR', {
                    style: 'currency',
                    currency: 'TRY',
                    maximumFractionDigits: 0,
                  }).format(receipt.estimatedTotal)}
                </dd>
              </div>
            )}
          </dl>
        </div>

        <div className="mt-6 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={handleReset}
            className="px-4 py-2.5 text-sm font-medium text-[#0F172A] bg-[#F1F5F9] hover:bg-[#E2E8F0] rounded-lg transition-colors cursor-pointer"
          >
            Bilgileri Güncelle / Yeni Talep
          </button>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="bg-white border border-[#E2E8F0] rounded-xl p-6 sm:p-8"
    >
      <div className="mb-6">
        <p className="text-xs font-medium text-[#0369A1] mb-1.5">
          Ücretsiz Kapıdan Alım ve Teslim
        </p>
        <h3 className="font-display text-2xl font-bold tracking-tight text-[#0F172A]">
          Servis Randevusu Oluşturun
        </h3>
        <p className="mt-1.5 text-sm text-[#475569]">
          Aynı gün veya ertesi gün aracımız kapınıza gelir; ödemeyi halılarınız teslim edildiğinde kapıda yapabilirsiniz.
        </p>
      </div>

      {quoteItems.length > 0 && (
        <div className="mb-5 p-3.5 rounded-lg bg-[#E0F2FE]/50 border border-[#BAE6FD] flex items-center justify-between gap-3 text-sm">
          <span className="text-[#0F172A]">
            Hesaplayıcıdan aktarılan <strong className="font-semibold">{quoteItems.length} kalem</strong>
          </span>
          <span className="font-mono tabular-nums font-bold text-[#0369A1]">
            {new Intl.NumberFormat('tr-TR', {
              style: 'currency',
              currency: 'TRY',
              maximumFractionDigits: 0,
            }).format(estimatedTotal)}
          </span>
        </div>
      )}

      <div className="space-y-4">
        <div>
          <label
            htmlFor="booking-name"
            className="block text-sm font-medium text-[#0F172A] mb-1.5"
          >
            Adınız ve Soyadınız
          </label>
          <input
            ref={nameInputRef}
            id="booking-name"
            type="text"
            value={fullName}
            onChange={(e) => {
              setFullName(e.target.value);
              if (errors.fullName) setErrors((prev) => ({ ...prev, fullName: undefined }));
            }}
            placeholder="Örn. Zeynep Kaya"
            aria-invalid={Boolean(errors.fullName)}
            className={`w-full px-3.5 py-2.5 text-sm text-[#0F172A] bg-[#F8FAFC] border rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0369A1] ${
              errors.fullName ? 'border-red-600' : 'border-[#CBD5E1]'
            }`}
          />
          {errors.fullName && (
            <p className="mt-1.5 flex items-center gap-1.5 text-xs text-red-700">
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              <span>{errors.fullName}</span>
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="booking-phone"
            className="block text-sm font-medium text-[#0F172A] mb-1.5"
          >
            Cep Telefonu
          </label>
          <input
            id="booking-phone"
            type="tel"
            value={phone}
            onChange={(e) => {
              setPhone(e.target.value);
              if (errors.phone) setErrors((prev) => ({ ...prev, phone: undefined }));
            }}
            placeholder="0530 569 00 63"
            aria-invalid={Boolean(errors.phone)}
            className={`w-full px-3.5 py-2.5 text-sm font-mono tabular-nums text-[#0F172A] bg-[#F8FAFC] border rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0369A1] ${
              errors.phone ? 'border-red-600' : 'border-[#CBD5E1]'
            }`}
          />
          {errors.phone && (
            <p className="mt-1.5 flex items-center gap-1.5 text-xs text-red-700">
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              <span>{errors.phone}</span>
            </p>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="booking-district"
              className="block text-sm font-medium text-[#0F172A] mb-1.5"
            >
              Mahalle / Bölge
            </label>
            <select
              id="booking-district"
              value={district}
              onChange={(e) => setDistrict(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm text-[#0F172A] bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0369A1]"
            >
              {SERVICE_DISTRICTS.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="booking-window"
              className="block text-sm font-medium text-[#0F172A] mb-1.5"
            >
              Uygun Alım Saati
            </label>
            <select
              id="booking-window"
              value={pickupWindow}
              onChange={(e) => setPickupWindow(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm text-[#0F172A] bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0369A1]"
            >
              {PICKUP_WINDOWS.map((w) => (
                <option key={w} value={w}>
                  {w}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label
            htmlFor="booking-note"
            className="block text-sm font-medium text-[#0F172A] mb-1.5"
          >
            Adres ve Halı Notu (İsteğe bağlı)
          </label>
          <textarea
            id="booking-note"
            rows={2}
            value={addressNote}
            onChange={(e) => setAddressNote(e.target.value)}
            placeholder="Sokak, bina no, kat veya özel leke bilgisi..."
            className="w-full px-3.5 py-2 text-sm text-[#0F172A] bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0369A1]"
          />
        </div>
      </div>

      <div className="mt-6 space-y-3">
        <button
          type="submit"
          className="w-full py-3 px-5 text-sm font-semibold text-white bg-[#0369A1] hover:bg-[#0284C7] rounded-lg transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#0369A1]"
        >
          Ücretsiz Servis Talebini Gönder
        </button>

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#64748B] pt-1">
          <span>Kapıda nakit veya kredi kartı</span>
          <div className="flex flex-wrap items-center gap-3">
            <a
              href={toTelHref(siteSettings.phone1)}
              className="inline-flex items-center gap-1 font-mono tabular-nums font-medium text-[#0369A1] hover:underline"
            >
              <PhoneCall className="w-3.5 h-3.5" />
              <span>{siteSettings.phone1}</span>
            </a>
            <span aria-hidden="true">·</span>
            <a
              href={toTelHref(siteSettings.phone2)}
              className="inline-flex items-center gap-1 font-mono tabular-nums font-medium text-[#0369A1] hover:underline"
            >
              <span>{siteSettings.phone2}</span>
            </a>
          </div>
        </div>
      </div>
    </form>
  );
}
