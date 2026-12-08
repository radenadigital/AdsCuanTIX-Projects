import React, { useState } from 'react';
import {
  Video,
  BarChart3,
  ArrowRight,
  Rocket,
  Mic2,
  BrainCircuit,
  Type,
  Layout,
  Camera,
  MessageSquareQuote,
  Eye,
  Users,
  ShoppingBag,
  BookOpen,
  X,
  Compass,
  Layers
} from 'lucide-react';
import { AppView } from '../types';
import heroBackdrop from '../src/assets/images/adscuantix_hero_backdrop_1796744325047.jpg';
import brandCrest from '../src/assets/images/adscuantix_brand_crest_1796744324482.jpg';

type CategoryFilter = 'all' | 'strategy' | 'conversion' | 'media';

interface ToolItem {
  id: AppView;
  title: string;
  categoryLabel: string;
  category: Exclude<CategoryFilter, 'all'>;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  accentStyle: string;
}

const TOOLS: ToolItem[] = [
  {
    id: 'strategist',
    title: 'AI Strategist',
    categoryLabel: 'Intelijen Bisnis · Meta Ads',
    category: 'strategy',
    description: 'Rancang strategi kampanye anti boncos dengan pemetaan audiens, angle, dan alokasi budget yang presisi.',
    icon: BrainCircuit,
    accentStyle: 'from-[#981B3B] to-[#580C21]',
  },
  {
    id: 'analytics',
    title: 'Analisis Iklan',
    categoryLabel: 'Audit Data · Diagnosis CSV',
    category: 'strategy',
    description: 'Audit laporan kampanye CSV harian maupun komparatif untuk menentukan iklan yang perlu di-upscale atau dihentikan.',
    icon: BarChart3,
    accentStyle: 'from-[#B38B22] to-[#6E520C]',
  },
  {
    id: 'landing',
    title: 'Landing Page',
    categoryLabel: 'Arsitektur Web · Konversi',
    category: 'conversion',
    description: 'Susun struktur landing page berkonversi tinggi menggunakan kerangka AIDA, PAS, dan Before-After-Bridge.',
    icon: Layout,
    accentStyle: 'from-[#881337] to-[#4A0B1E]',
  },
  {
    id: 'copywriter',
    title: 'AI Copywriter',
    categoryLabel: 'Naskah Persuasif · 3 Variasi',
    category: 'conversion',
    description: 'Buat variasi hook, body copy, CTA, dan tagar terstruktur untuk Instagram, TikTok, dan Meta Ads.',
    icon: Type,
    accentStyle: 'from-[#9F1239] to-[#5E0A22]',
  },
  {
    id: 'testimonial',
    title: 'Testimoni AI',
    categoryLabel: 'Bukti Sosial · Simulasi Chat',
    category: 'conversion',
    description: 'Bangun mockup bukti sosial percakapan pelanggan bergaya WhatsApp, Telegram, dan DM secara natural.',
    icon: MessageSquareQuote,
    accentStyle: 'from-[#A16207] to-[#5C3604]',
  },
  {
    id: 'product_photo',
    title: 'Foto Produk',
    categoryLabel: 'Studio Virtual · Katalog',
    category: 'media',
    description: 'Transformasikan foto produk sederhana menjadi foto katalog estetik dengan pencahayaan dan latar studio.',
    icon: Camera,
    accentStyle: 'from-[#881337] to-[#500B20]',
  },
  {
    id: 'content',
    title: 'Gambar Iklan',
    categoryLabel: 'Kreatif Visual · Multi-Varian',
    category: 'media',
    description: 'Hasilkan hingga 10 varian gambar iklan komersial sekaligus dan lakukan penyuntingan latar langsung dengan teks.',
    icon: Rocket,
    accentStyle: 'from-[#B38B22] to-[#78590E]',
  },
  {
    id: 'video',
    title: 'Naskah Video',
    categoryLabel: 'Produksi Video · Skrip',
    category: 'media',
    description: 'Tulis draf naskah iklan berdurasi 15 hingga 60 detik yang disesuaikan dengan tujuan dan target audiens.',
    icon: Video,
    accentStyle: 'from-[#981B3B] to-[#580C21]',
  },
  {
    id: 'vision',
    title: 'Vision Designer',
    categoryLabel: 'Sinematik · Storyboard JSON',
    category: 'media',
    description: 'Rancang storyboard adegan demi adegan lengkap dengan prompt teknis kamera, visual render, dan pratinjau suara.',
    icon: Eye,
    accentStyle: 'from-[#78122E] to-[#3B0816]',
  },
  {
    id: 'ugc',
    title: 'UGC Hub',
    categoryLabel: 'Konten Kreator · Sinkronisasi AV',
    category: 'media',
    description: 'Padukan foto produk dan kreator menjadi storyboard UGC berdurasi ketat per adegan lengkap dengan audio narasi.',
    icon: Users,
    accentStyle: 'from-[#9F1239] to-[#500A1F]',
  },
  {
    id: 'affiliate',
    title: 'Affiliate Studio',
    categoryLabel: 'Video Affiliate · Review & Unboxing',
    category: 'media',
    description: 'Ciptakan skenario review, unboxing, dan perbandingan produk untuk kreator affiliate dengan visual dan suara siap pakai.',
    icon: ShoppingBag,
    accentStyle: 'from-[#B38B22] to-[#6B4F0A]',
  },
  {
    id: 'audio',
    title: 'Studio Suara',
    categoryLabel: 'Sintesis Suara · Ekspor WAV',
    category: 'media',
    description: 'Produksi voiceover berkarakter dengan kontrol kecepatan, nada, dan ekspresi emosional dalam format WAV.',
    icon: Mic2,
    accentStyle: 'from-[#881337] to-[#4A0B1E]',
  },
];

const WORKFLOW_STEPS = [
  {
    step: '01',
    title: 'Riset & Fondasi Strategi',
    detail: 'Mulai dari AI Strategist untuk menentukan positioning, sudut masalah, target audiens, dan pembagian budget.',
    view: 'strategist' as AppView,
  },
  {
    step: '02',
    title: 'Naskah & Struktur Halaman',
    detail: 'Susun Landing Page dan 3 variasi copywriting melalui AI Copywriter agar pesan penawaran konsisten.',
    view: 'copywriter' as AppView,
  },
  {
    step: '03',
    title: 'Produksi Kreatif & Audio',
    detail: 'Cetak materi visual di Gambar Iklan, Foto Produk, UGC Hub, Affiliate Studio, serta Studio Suara.',
    view: 'content' as AppView,
  },
  {
    step: '04',
    title: 'Audit & Optimasi Profit',
    detail: 'Unggah data CSV kampanye ke Analisis Iklan untuk diagnosis funnel dan keputusan upscale atau kill.',
    view: 'analytics' as AppView,
  },
];

const DashboardView: React.FC<{ onNavigate: (view: AppView) => void }> = ({ onNavigate }) => {
  const [filter, setFilter] = useState<CategoryFilter>('all');
  const [showGuide, setShowGuide] = useState(false);
  const [heroImgError, setHeroImgError] = useState(false);
  const [crestError, setCrestError] = useState(false);

  const visibleTools = filter === 'all' ? TOOLS : TOOLS.filter((t) => t.category === filter);

  return (
    <div className="space-y-10 pb-16 text-left">
      {/* Executive Hero Banner */}
      <section className="relative rounded-3xl overflow-hidden border border-[#D4AF37]/25 bg-[#14090D] shadow-2xl">
        {!heroImgError ? (
          <img
            src={heroBackdrop}
            alt="Arsitektur studio futuristik AdsCuanTIX"
            referrerPolicy="no-referrer"
            onError={() => setHeroImgError(true)}
            className="absolute inset-0 w-full h-full object-cover object-center opacity-55"
          />
        ) : (
          <div className="absolute inset-0 bg-gradient-to-br from-[#3B0816] via-[#160A0F] to-[#090406]" />
        )}

        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(95deg, rgba(9,4,6,0.96) 0%, rgba(20,9,13,0.88) 52%, rgba(20,9,13,0.48) 100%)',
          }}
        />

        <div className="relative z-10 p-6 sm:p-10 lg:p-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-8 space-y-5">
            <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-[#E5BA47]">
              <span>AdsCuanTIX</span>
              <span className="text-[#8A716A]" aria-hidden="true">
                ·
              </span>
              <span className="text-[#D6C5BC]">Powered By Mesin Digital RDA</span>
            </div>

            <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-[#FCF5DC] tracking-tight leading-[1.08] max-w-2xl">
              Pusat Komando Kreatif &amp; Strategi Iklan Terpadu
            </h2>

            <p className="text-[#D6C5BC] text-base leading-relaxed max-w-xl">
              Rancang fondasi kampanye, produksi materi visual dan audio berkonversi tinggi, hingga
              audit performa iklan dalam satu ekosistem kerja yang presisi.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => onNavigate('strategist')}
                className="min-h-[44px] px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#D4AF37] to-[#B38B22] hover:from-[#F3D06B] hover:to-[#D4AF37] text-[#1A080D] font-bold text-sm flex items-center gap-2.5 transition-colors duration-150 shadow-lg shadow-[#D4AF37]/15 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FCF5DC]"
              >
                <BrainCircuit className="w-4 h-4" />
                <span>Mulai Riset Strategi</span>
              </button>

              <button
                type="button"
                onClick={() => setShowGuide(true)}
                className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#1F0E15]/90 hover:bg-[#2B131C] text-[#FCF5DC] border border-[#D4AF37]/30 font-semibold text-sm flex items-center gap-2 transition-colors duration-150 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37]"
              >
                <BookOpen className="w-4 h-4 text-[#D4AF37]" />
                <span>Panduan Alur Kerja</span>
              </button>
            </div>
          </div>

          <div className="lg:col-span-4 hidden lg:flex justify-end">
            <div className="w-full max-w-xs rounded-2xl bg-[#10060A]/85 backdrop-blur-md border border-[#D4AF37]/25 p-5 space-y-4">
              <div className="flex items-center gap-3.5">
                <div className="w-12 h-12 rounded-xl overflow-hidden border border-[#D4AF37]/40 bg-[#3B0816] shrink-0 flex items-center justify-center">
                  {!crestError ? (
                    <img
                      src={brandCrest}
                      alt="Emblem Mesin Digital RDA"
                      referrerPolicy="no-referrer"
                      onError={() => setCrestError(true)}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <Compass className="w-6 h-6 text-[#F3D06B]" />
                  )}
                </div>
                <div>
                  <p className="font-display text-base font-bold text-[#FCF5DC]">12 Modul Aktif</p>
                  <p className="text-xs text-[#B8A59E]">Mesin Digital RDA</p>
                </div>
              </div>
              <div className="border-t border-[#381621] pt-3.5 space-y-2 text-xs text-[#D6C5BC]">
                <div className="flex items-center justify-between">
                  <span className="text-[#B8A59E]">Strategi &amp; Audit</span>
                  <span className="font-mono tabular-nums text-[#F3D06B]">2 modul</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#B8A59E]">Konversi &amp; Naskah</span>
                  <span className="font-mono tabular-nums text-[#F3D06B]">3 modul</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#B8A59E]">Studio Visual &amp; Audio</span>
                  <span className="font-mono tabular-nums text-[#F3D06B]">7 modul</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Tool Explorer Header & Segmented Filter */}
      <section className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#2C111A] pb-5">
          <div className="space-y-1">
            <h3 className="font-display text-2xl font-bold text-[#FCF5DC] tracking-tight">
              Rangkaian Studio AdsCuanTIX
            </h3>
            <p className="text-sm text-[#B8A59E]">
              Pilih modul kerja yang sesuai dengan tahapan kampanye Anda hari ini.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Filter kategori studio"
            className="inline-flex flex-wrap items-center gap-1 p-1 bg-[#14090D] border border-[#381621] rounded-xl self-start md:self-auto"
          >
            {(
              [
                { id: 'all', label: 'Semua' },
                { id: 'strategy', label: 'Strategi & Audit' },
                { id: 'conversion', label: 'Copy & Konversi' },
                { id: 'media', label: 'Visual & Video' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={filter === tab.id}
                onClick={() => setFilter(tab.id)}
                className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors duration-150 whitespace-nowrap shrink-0 ${
                  filter === tab.id
                    ? 'bg-[#881337] text-[#FCF5DC] border border-[#D4AF37]/35'
                    : 'text-[#B8A59E] hover:text-[#FCF5DC] border border-transparent'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Feature Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {visibleTools.map((tool) => {
            const Icon = tool.icon;
            return (
              <button
                key={tool.id}
                type="button"
                onClick={() => onNavigate(tool.id)}
                className="group text-left bg-[#160A0F] hover:bg-[#1D0D14] rounded-2xl p-6 border border-[#381621] hover:border-[#D4AF37]/45 transition-colors duration-150 flex flex-col h-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37]"
              >
                <div className="flex items-start justify-between gap-4 mb-4">
                  <div
                    className={`w-11 h-11 rounded-xl bg-gradient-to-br ${tool.accentStyle} border border-[#D4AF37]/30 flex items-center justify-center shrink-0`}
                  >
                    <Icon className="w-5 h-5 text-[#FCF5DC]" />
                  </div>
                  <ArrowRight className="w-4 h-4 text-[#8A716A] group-hover:text-[#F3D06B] group-hover:translate-x-0.5 transition-transform duration-150 mt-1" />
                </div>

                <p className="text-xs font-medium text-[#D4AF37] mb-1.5">{tool.categoryLabel}</p>
                <h4 className="font-display text-xl font-bold text-[#FCF5DC] group-hover:text-[#F7E7B4] transition-colors mb-2">
                  {tool.title}
                </h4>
                <p className="text-sm text-[#B8A59E] leading-relaxed flex-1">
                  {tool.description}
                </p>

                <div className="mt-5 pt-4 border-t border-[#2C111A] flex items-center justify-between text-xs font-semibold text-[#E5BA47]">
                  <span>Buka Studio</span>
                  <span className="text-[#8A716A] group-hover:text-[#D4AF37] transition-colors">
                    Siap dipakai
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Structured Workflow Strip */}
      <section className="rounded-2xl bg-[#14090D] border border-[#381621] p-6 sm:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#580C21] border border-[#D4AF37]/30 flex items-center justify-center shrink-0">
              <Layers className="w-5 h-5 text-[#F3D06B]" />
            </div>
            <div>
              <h3 className="font-display text-lg font-bold text-[#FCF5DC]">
                Alur Eksekusi Kampanye Rekomendasi
              </h3>
              <p className="text-xs text-[#B8A59E]">
                Urutan kerja terstruktur dari riset audiens hingga evaluasi data CSV
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('analytics')}
            className="min-h-[40px] px-4 py-2 rounded-xl border border-[#D4AF37]/35 bg-[#1F0E15] hover:bg-[#2B131C] text-xs font-semibold text-[#F3D06B] transition-colors whitespace-nowrap self-start sm:self-auto"
          >
            Buka Analisis Iklan
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 pt-2 border-t border-[#2C111A]">
          {WORKFLOW_STEPS.map((item) => (
            <button
              key={item.step}
              type="button"
              onClick={() => onNavigate(item.view)}
              className="text-left group pt-2 space-y-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] rounded-xl p-2 -m-2 hover:bg-[#1B0C11] transition-colors"
            >
              <span className="font-mono tabular-nums text-xs font-semibold text-[#D4AF37]">
                {item.step}.
              </span>
              <h4 className="font-display text-base font-bold text-[#FCF5DC] group-hover:text-[#F3D06B] transition-colors">
                {item.title}
              </h4>
              <p className="text-xs text-[#B8A59E] leading-relaxed">{item.detail}</p>
            </button>
          ))}
        </div>
      </section>

      {/* Workflow Guide Modal */}
      {showGuide && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="guide-modal-title"
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setShowGuide(false)}
        >
          <div
            className="bg-[#160A0F] border border-[#D4AF37]/35 rounded-2xl max-w-2xl w-full p-6 sm:p-8 space-y-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-[#381621] pb-4">
              <div>
                <p className="text-xs font-medium text-[#D4AF37]">
                  AdsCuanTIX · Powered By Mesin Digital RDA
                </p>
                <h3
                  id="guide-modal-title"
                  className="font-display text-2xl font-bold text-[#FCF5DC] mt-1"
                >
                  Panduan Alur Kerja Marketer
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                aria-label="Tutup panduan"
                className="p-2 text-[#B8A59E] hover:text-white rounded-lg hover:bg-[#2B131C] transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4">
              {WORKFLOW_STEPS.map((item) => (
                <div
                  key={item.step}
                  className="flex items-start gap-4 p-4 rounded-xl bg-[#10060A] border border-[#2C111A]"
                >
                  <span className="font-mono tabular-nums text-sm font-bold text-[#F3D06B] shrink-0 mt-0.5">
                    {item.step}
                  </span>
                  <div className="flex-1 space-y-1">
                    <h4 className="font-display text-base font-bold text-[#FCF5DC]">
                      {item.title}
                    </h4>
                    <p className="text-xs text-[#B8A59E] leading-relaxed">{item.detail}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setShowGuide(false);
                      onNavigate(item.view);
                    }}
                    className="px-3 py-1.5 rounded-lg bg-[#881337] hover:bg-[#9E1942] text-xs font-semibold text-[#FCF5DC] shrink-0 transition-colors"
                  >
                    Buka
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DashboardView;
