import { useEffect, useState } from 'react';
import { Minus, Plus, Trash2, ArrowRight } from 'lucide-react';
import { ServiceItem } from '../data/catalog';

export interface QuoteLineItem {
  id: string;
  serviceId: string;
  title: string;
  unitLabel: string;
  quantity: number;
  pricePerUnit: number;
}

interface PriceCalculatorProps {
  services: ServiceItem[];
  minimumFreePickup: number;
  items: QuoteLineItem[];
  onAddItem: (item: QuoteLineItem) => void;
  onRemoveItem: (id: string) => void;
  onClearItems: () => void;
  onTransferToBooking: () => void;
}

export function PriceCalculator({
  services,
  minimumFreePickup,
  items,
  onAddItem,
  onRemoveItem,
  onClearItems,
  onTransferToBooking,
}: PriceCalculatorProps) {
  const [selectedServiceId, setSelectedServiceId] = useState<string>(
    services[0]?.id || 'makine-halisi'
  );
  const selectedService: ServiceItem =
    services.find((s) => s.id === selectedServiceId) || services[0];

  const [quantity, setQuantity] = useState<number>(6);

  useEffect(() => {
    if (!services.some((s) => s.id === selectedServiceId) && services[0]) {
      setSelectedServiceId(services[0].id);
    }
  }, [services, selectedServiceId]);

  const handleSelectService = (service: ServiceItem) => {
    setSelectedServiceId(service.id);
    setQuantity(service.presets ? service.presets[0] : service.minUnit || 1);
  };

  const handleStep = (delta: number) => {
    const min = selectedService.minUnit || 1;
    setQuantity((prev) => Math.max(min, prev + delta));
  };

  const handleAddCurrent = () => {
    onAddItem({
      id: `${selectedService.id}-${Date.now()}`,
      serviceId: selectedService.id,
      title: selectedService.title,
      unitLabel: selectedService.unitLabel,
      quantity,
      pricePerUnit: selectedService.pricePerUnit,
    });
  };

  const currentLineTotal = quantity * selectedService.pricePerUnit;
  const totalEstimate = items.reduce(
    (sum, item) => sum + item.quantity * item.pricePerUnit,
    0
  );

  const formatTRY = (amount: number) =>
    new Intl.NumberFormat('tr-TR', {
      style: 'currency',
      currency: 'TRY',
      maximumFractionDigits: 0,
    }).format(amount);

  return (
    <div className="bg-white border border-[#E2E8F0] rounded-xl p-6 sm:p-8">
      <div className="mb-6">
        <p className="text-xs font-medium text-[#0369A1] mb-1.5">
          Şeffaf Metrekare Tarifesi
        </p>
        <h3 className="font-display text-2xl font-bold tracking-tight text-[#0F172A]">
          Tahmini Yıkama Tutarı Hesapla
        </h3>
        <p className="mt-1.5 text-sm text-[#475569]">
          Halı veya koltuk türünü seçip tahmini tutarı görün; isterseniz tek tıkla randevu formuna aktarın.
        </p>
      </div>

      {/* Service type segmented buttons */}
      <div className="mb-6">
        <label className="block text-xs font-medium text-[#334155] mb-2">
          1. Hizmet Türü Seçin
        </label>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {services.map((service) => {
            const active = service.id === selectedService.id;
            return (
              <button
                key={service.id}
                type="button"
                onClick={() => handleSelectService(service)}
                className={`text-left px-3.5 py-2.5 rounded-lg border text-sm transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0369A1] ${
                  active
                    ? 'bg-[#E0F2FE]/70 border-[#0369A1] text-[#0F172A] font-semibold'
                    : 'bg-[#F8FAFC] border-[#E2E8F0] text-[#334155] hover:border-[#94A3B8]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="truncate">{service.title}</span>
                  <span className="font-mono text-xs tabular-nums text-[#0369A1] shrink-0">
                    {service.pricePerUnit} ₺/{service.unitLabel.split(' ')[0]}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Quantity & presets */}
      <div className="mb-6 p-4 bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="block text-xs font-medium text-[#475569]">
              2. Miktar ({selectedService.unitLabel})
            </span>
            <div className="mt-2 flex items-center gap-2">
              <button
                type="button"
                onClick={() => handleStep(-1)}
                aria-label="Miktarı azalt"
                className="w-10 h-10 inline-flex items-center justify-center rounded-lg border border-[#CBD5E1] bg-white text-[#0F172A] hover:bg-[#F1F5F9] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0369A1]"
              >
                <Minus className="w-4 h-4" />
              </button>
              <input
                type="number"
                min={selectedService.minUnit || 1}
                max={200}
                value={quantity}
                onChange={(e) => {
                  const val = parseInt(e.target.value, 10);
                  if (!Number.isNaN(val)) {
                    setQuantity(Math.max(selectedService.minUnit || 1, val));
                  }
                }}
                aria-label="Miktar değeri"
                className="w-20 h-10 text-center font-mono tabular-nums font-semibold text-[#0F172A] bg-white border border-[#CBD5E1] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0369A1]"
              />
              <button
                type="button"
                onClick={() => handleStep(1)}
                aria-label="Miktarı artır"
                className="w-10 h-10 inline-flex items-center justify-center rounded-lg border border-[#CBD5E1] bg-white text-[#0F172A] hover:bg-[#F1F5F9] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0369A1]"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="text-right">
            <span className="block text-xs text-[#475569]">Seçili Kalem Tutarı</span>
            <span className="font-display font-mono tabular-nums text-2xl font-bold text-[#0F172A]">
              {formatTRY(currentLineTotal)}
            </span>
          </div>
        </div>

        {selectedService.presets && (
          <div className="mt-3 pt-3 border-t border-[#E2E8F0] flex flex-wrap items-center gap-2">
            <span className="text-xs text-[#64748B] mr-1">Hızlı ölçü:</span>
            {selectedService.presets.map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => setQuantity(preset)}
                className={`px-2.5 py-1 rounded text-xs font-mono tabular-nums transition-colors cursor-pointer ${
                  quantity === preset
                    ? 'bg-[#0369A1] text-white'
                    : 'bg-white border border-[#CBD5E1] text-[#334155] hover:bg-[#F1F5F9]'
                }`}
              >
                {preset} {selectedService.unitLabel.split(' ')[0]}
              </button>
            ))}
          </div>
        )}

        <div className="mt-4">
          <button
            type="button"
            onClick={handleAddCurrent}
            className="w-full py-2.5 px-4 text-sm font-medium text-[#0369A1] bg-white border border-[#0369A1] hover:bg-[#E0F2FE]/50 rounded-lg transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0369A1]"
          >
            + Listeye Ekle ({quantity} {selectedService.unitLabel.split(' ')[0]})
          </button>
        </div>
      </div>

      {/* Quote list */}
      <div className="border-t border-[#E2E8F0] pt-5">
        <div className="flex items-center justify-between mb-3">
          <span className="text-sm font-semibold text-[#0F172A]">
            Sepetinizdeki Kalemler ({items.length})
          </span>
          {items.length > 0 && (
            <button
              type="button"
              onClick={onClearItems}
              className="text-xs text-[#64748B] hover:text-[#0F172A] underline underline-offset-2 cursor-pointer"
            >
              Listeyi Temizle
            </button>
          )}
        </div>

        {items.length === 0 ? (
          <p className="text-sm text-[#64748B] py-4 text-center bg-[#F8FAFC] rounded-lg border border-dashed border-[#CBD5E1]">
            Henüz kalem eklenmedi. Yukarıdan ölçü seçip “Listeye Ekle” butonuna tıklayın veya doğrudan yan taraftan servis çağırın.
          </p>
        ) : (
          <ul className="divide-y divide-[#E2E8F0] mb-4">
            {items.map((item) => (
              <li
                key={item.id}
                className="py-2.5 flex items-center justify-between gap-3 text-sm"
              >
                <div className="min-w-0">
                  <p className="font-medium text-[#0F172A] truncate">{item.title}</p>
                  <p className="text-xs text-[#64748B] font-mono tabular-nums">
                    {item.quantity} {item.unitLabel.split(' ')[0]} × {item.pricePerUnit} ₺
                  </p>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <span className="font-mono tabular-nums font-semibold text-[#0F172A]">
                    {formatTRY(item.quantity * item.pricePerUnit)}
                  </span>
                  <button
                    type="button"
                    onClick={() => onRemoveItem(item.id)}
                    aria-label={`${item.title} kalemini kaldır`}
                    className="p-1.5 text-[#64748B] hover:text-red-600 rounded transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}

        <div className="flex items-center justify-between pt-3 border-t border-[#E2E8F0]">
          <div>
            <span className="block text-xs text-[#475569]">Tahmini Toplam Tutar</span>
            <span className="font-display font-mono tabular-nums text-2xl font-bold text-[#0F172A]">
              {formatTRY(totalEstimate)}
            </span>
          </div>
          {items.length > 0 && (
            <button
              type="button"
              onClick={onTransferToBooking}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-[#0369A1] hover:bg-[#0284C7] rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0369A1]"
            >
              <span>Randevuya Aktar</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>

        <p className="mt-3 text-xs text-[#64748B]">
          Ücretsiz kapıdan alım alt limiti {formatTRY(minimumFreePickup)}’dir. Kesin ölçüm alım sırasında lazer metre ile yapılır.
        </p>
      </div>
    </div>
  );
}
