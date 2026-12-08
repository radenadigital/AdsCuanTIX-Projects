import React, { useState } from 'react';
import {
  Layout,
  Loader2,
  Rocket,
  Target,
  Zap,
  MessageSquare,
  MousePointer2,
  ShieldCheck,
  Sparkles,
  Tag,
  Copy,
  Check,
} from 'lucide-react';
import { generateLandingPageStructure } from '../services/geminiService';
import {
  StudioInputField,
  StudioTextAreaField,
  StudioSelectField,
  ToastContainer,
  useToast,
} from '../components/StudioUI';

const LandingBuilder: React.FC = () => {
  const { toasts, showToast, dismissToast } = useToast();
  const [formData, setFormData] = useState({
    brandName: '',
    targetAudience: '',
    competitiveAdvantage: '',
    problemAngle: '',
    solution: '',
    keyBenefit: '',
    targetBehavior: '',
    tone: 'Persuasif & Profesional',
    brandValues: '',
    promo: '',
    fullDescription: '',
    testimonialCount: '3-5',
    keywords: '',
    layout: 'AIDA',
    cta: 'Mulai Sekarang',
  });

  const [blueprint, setBlueprint] = useState('');
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleBuild = async () => {
    if (!formData.brandName.trim() || !formData.targetAudience.trim()) {
      showToast('Harap isi Nama Brand dan Target Audiens terlebih dahulu.', 'error');
      return;
    }
    setLoading(true);
    setBlueprint('');
    try {
      const result = await generateLandingPageStructure(formData);
      setBlueprint(result || '');
    } catch (err) {
      console.error(err);
      const msg = err instanceof Error && err.message ? err.message : 'Terjadi kesalahan saat membangun cetak biru landing page.';
      setBlueprint(msg);
      showToast(msg, 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(blueprint);
    setCopied(true);
    showToast('Struktur landing page berhasil disalin.', 'success');
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pb-16 text-left">
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />

      <div className="lg:col-span-5 space-y-6">
        <div className="bg-[#160A0F] p-6 sm:p-8 rounded-2xl border border-[#381621] space-y-6">
          <div className="flex items-center gap-4 border-b border-[#2C111A] pb-5">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#981B3B] to-[#580C21] border border-[#D4AF37]/35 flex items-center justify-center shrink-0">
              <Rocket className="w-6 h-6 text-[#F3D06B]" />
            </div>
            <div>
              <h2 className="font-display text-xl font-bold text-[#FCF5DC]">
                Arsitek Landing Page
              </h2>
              <p className="text-xs text-[#B8A59E] mt-0.5">
                Perancang Struktur Halaman Konversi
              </p>
            </div>
          </div>

          <div className="space-y-5">
            <StudioInputField
              label="Nama Brand"
              name="brandName"
              value={formData.brandName}
              onChange={handleInputChange}
              placeholder="Karsa Leatherwork"
              icon={Tag}
            />
            <StudioInputField
              label="Target Audiens"
              name="targetAudience"
              value={formData.targetAudience}
              onChange={handleInputChange}
              placeholder="Eksekutif muda dan profesional usia 27-42 tahun"
              icon={Target}
            />

            <StudioTextAreaField
              label="Keunggulan Utama"
              name="competitiveAdvantage"
              value={formData.competitiveAdvantage}
              onChange={handleInputChange}
              placeholder="Kulit sapi asli Garut dengan kompartemen laptop anti-bentur..."
              icon={Zap}
              rows={2}
            />

            <StudioTextAreaField
              label="Masalah Audiens"
              name="problemAngle"
              value={formData.problemAngle}
              onChange={handleInputChange}
              placeholder="Tas kerja biasa cepat mengelupas dan kurang rapi saat membawa laptop..."
              icon={MessageSquare}
              rows={2}
            />

            <StudioTextAreaField
              label="Solusi Produk"
              name="solution"
              value={formData.solution}
              onChange={handleInputChange}
              placeholder="Tas kerja kulit tahan lama dengan desain ringkas dan elegan..."
              icon={ShieldCheck}
              rows={2}
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <StudioSelectField
                label="Kerangka Layout"
                name="layout"
                value={formData.layout}
                onChange={handleInputChange}
                options={['AIDA', 'PAS', 'Before-After-Bridge']}
                icon={Layout}
              />
              <StudioInputField
                label="Teks CTA"
                name="cta"
                value={formData.cta}
                onChange={handleInputChange}
                placeholder="Klaim Promo Hari Ini"
                icon={MousePointer2}
              />
            </div>

            <StudioTextAreaField
              label="Penawaran & Promo"
              name="promo"
              value={formData.promo}
              onChange={handleInputChange}
              placeholder="Potongan Rp 120.000 pembelian pertama plus gratis grafir inisial..."
              icon={Sparkles}
              rows={2}
            />

            <button
              type="button"
              onClick={handleBuild}
              disabled={loading}
              className="w-full min-h-[48px] bg-gradient-to-r from-[#981B3B] to-[#6B0F2B] hover:from-[#B52447] hover:to-[#881337] text-[#FCF5DC] py-3.5 px-6 rounded-xl font-bold text-sm border border-[#D4AF37]/40 transition-colors duration-150 flex items-center justify-center gap-3 shadow-lg shadow-[#881337]/25 disabled:opacity-50"
            >
              {loading ? (
                <Loader2 className="w-5 h-5 animate-spin text-[#F3D06B]" />
              ) : (
                <Layout className="w-5 h-5 text-[#F3D06B]" />
              )}
              <span>{loading ? 'Membangun Arsitektur...' : 'Hasilkan Blueprint Landing Page'}</span>
            </button>
          </div>
        </div>
      </div>

      <div className="lg:col-span-7">
        <div className="bg-[#160A0F] rounded-2xl border border-[#381621] min-h-[540px] lg:min-h-[780px] flex flex-col overflow-hidden lg:sticky lg:top-24">
          <div className="px-6 py-4 border-b border-[#2C111A] flex flex-wrap justify-between items-center gap-3 bg-[#10060A]">
            <div className="flex items-center gap-2 text-xs font-medium text-[#B8A59E]">
              <span className="text-[#D4AF37] font-semibold">Struktur Halaman</span>
              <span aria-hidden="true">·</span>
              <span>Kerangka {formData.layout}</span>
            </div>
            {blueprint && (
              <button
                type="button"
                onClick={handleCopy}
                className="min-h-[36px] px-4 py-1.5 rounded-lg bg-[#1F0E15] hover:bg-[#2B131C] text-[#FCF5DC] border border-[#D4AF37]/30 text-xs font-semibold flex items-center gap-2 transition-colors"
              >
                {copied ? (
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                ) : (
                  <Copy className="w-3.5 h-3.5 text-[#D4AF37]" />
                )}
                <span>{copied ? 'Tersalin' : 'Salin Struktur'}</span>
              </button>
            )}
          </div>

          <div className="flex-1 p-6 sm:p-8 overflow-y-auto custom-scrollbar">
            {blueprint ? (
              <div className="whitespace-pre-wrap text-sm sm:text-base text-[#E6DAD3] leading-relaxed">
                {blueprint}
              </div>
            ) : (
              <div className="h-full min-h-[420px] flex flex-col items-center justify-center text-center py-12 px-4">
                {loading ? (
                  <div className="flex flex-col items-center space-y-4">
                    <Loader2 className="w-10 h-10 text-[#D4AF37] animate-spin" />
                    <h3 className="font-display text-xl font-bold text-[#FCF5DC]">
                      Menyusun Cetak Biru Halaman
                    </h3>
                    <p className="text-sm text-[#B8A59E] max-w-md leading-relaxed">
                      Mengatur urutan headline, penawaran nilai, dan penempatan tombol konversi.
                    </p>
                  </div>
                ) : (
                  <div className="flex flex-col items-center space-y-4 max-w-md">
                    <div className="w-16 h-16 rounded-2xl bg-[#1F0E15] border border-[#381621] flex items-center justify-center">
                      <Layout className="w-7 h-7 text-[#D4AF37]" />
                    </div>
                    <h3 className="font-display text-2xl font-bold text-[#FCF5DC]">
                      Kanvas Arsitektur Halaman
                    </h3>
                    <p className="text-sm text-[#B8A59E] leading-relaxed">
                      Isi parameter strategi di sebelah kiri untuk menghasilkan struktur landing
                      page dengan alur konversi yang rapi.
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default LandingBuilder;
