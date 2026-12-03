import { useEffect, useState } from 'react';
import { Expand, X } from 'lucide-react';
import { TherapyCategory, TherapyPhoto } from '../data/catalog';
import { ResilientImage } from './ResilientImage';

interface TherapyGalleryProps {
  photos: TherapyPhoto[];
}

const CATEGORIES: Array<'Tümü' | TherapyCategory> = [
  'Tümü',
  'Buhar & Ozon Terapi',
  'Yün & Saçak Bakımı',
  'Koltuk & Teslimat',
];

export function TherapyGallery({ photos }: TherapyGalleryProps) {
  const [activeCategory, setActiveCategory] = useState<'Tümü' | TherapyCategory>('Tümü');
  const [selectedPhoto, setSelectedPhoto] = useState<TherapyPhoto | null>(null);

  const filteredPhotos =
    activeCategory === 'Tümü'
      ? photos
      : photos.filter((photo) => photo.category === activeCategory);

  useEffect(() => {
    if (!selectedPhoto) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedPhoto(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedPhoto]);

  return (
    <section id="terapi-galeri" className="py-16 lg:py-20 bg-[#F8FAFC]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold text-[#0369A1] mb-2">
              Tesisimizden Gerçek Kareler
            </p>
            <h2
              className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#0F172A]"
              style={{ textWrap: 'balance' }}
            >
              Halı Terapi ve Hijyen Uygulama Fotoğrafları
            </h2>
            <p className="mt-3 text-base text-[#475569] leading-relaxed">
              Buhar ve ozon terapisi, yün saçak bakımı ve kapalı kurutma odalarımızdaki uygulamalarımızı yakından inceleyin.
            </p>
          </div>

          {/* Interactive Filter Controls */}
          <div
            role="tablist"
            aria-label="Fotoğraf kategorisi filtrele"
            className="flex flex-wrap items-center gap-1.5 p-1 bg-[#E2E8F0]/70 rounded-lg self-start lg:self-auto"
          >
            {CATEGORIES.map((category) => {
              const isActive = activeCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveCategory(category)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0369A1] ${
                    isActive
                      ? 'bg-white text-[#0F172A] shadow-sm'
                      : 'text-[#475569] hover:text-[#0F172A]'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>
        </div>

        {filteredPhotos.length === 0 ? (
          <div className="bg-white border border-[#E2E8F0] rounded-xl p-10 text-center">
            <p className="text-sm text-[#475569]">
              Bu kategoride henüz fotoğraf bulunmuyor. Yönetim Panelinden yeni fotoğraf ekleyebilirsiniz.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredPhotos.map((photo) => (
              <article
                key={photo.id}
                className="bg-white border border-[#E2E8F0] rounded-xl overflow-hidden flex flex-col group"
              >
                <button
                  type="button"
                  onClick={() => setSelectedPhoto(photo)}
                  className="relative aspect-[4/3] w-full overflow-hidden bg-[#F1F5F9] border-b border-[#E2E8F0] cursor-pointer text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#0369A1]"
                  aria-label={`${photo.title} fotoğrafını büyüt`}
                >
                  <ResilientImage
                    src={photo.imageSrc}
                    alt={photo.title}
                    fallbackTitle={photo.title}
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                  />
                  <span className="absolute bottom-3 right-3 inline-flex items-center justify-center w-8 h-8 rounded-lg bg-[#0F172A]/75 text-white opacity-90 group-hover:opacity-100 transition-opacity">
                    <Expand className="w-4 h-4" />
                  </span>
                </button>

                <div className="p-5 flex-1 flex flex-col justify-between">
                  <div>
                    <p className="text-xs text-[#64748B] mb-1.5">
                      {photo.category} <span aria-hidden="true">·</span> {photo.detailNote}
                    </p>
                    <h3 className="font-display text-lg font-bold tracking-tight text-[#0F172A]">
                      {photo.title}
                    </h3>
                    <p className="mt-2 text-sm text-[#475569] leading-relaxed">
                      {photo.description}
                    </p>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>

      {/* Accessible Lightbox Modal */}
      {selectedPhoto && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="lightbox-title"
          className="fixed inset-0 z-50 bg-[#0F172A]/80 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setSelectedPhoto(null)}
        >
          <div
            className="bg-white border border-[#E2E8F0] rounded-xl max-w-3xl w-full overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 py-4 border-b border-[#E2E8F0]">
              <div className="min-w-0 pr-4">
                <p className="text-xs text-[#64748B]">
                  {selectedPhoto.category} <span aria-hidden="true">·</span> {selectedPhoto.detailNote}
                </p>
                <h3
                  id="lightbox-title"
                  className="font-display text-lg font-bold text-[#0F172A] truncate"
                >
                  {selectedPhoto.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedPhoto(null)}
                aria-label="Fotoğraf önizlemesini kapat"
                className="w-10 h-10 inline-flex items-center justify-center rounded-lg text-[#475569] hover:text-[#0F172A] hover:bg-[#F1F5F9] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="bg-[#0F172A] aspect-[4/3] max-h-[65vh] w-full flex items-center justify-center overflow-hidden">
              <ResilientImage
                src={selectedPhoto.imageSrc}
                alt={selectedPhoto.title}
                fallbackTitle={selectedPhoto.title}
                className="w-full h-full object-contain"
              />
            </div>
            <div className="px-5 py-4 bg-white text-sm text-[#475569]">
              {selectedPhoto.description}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
