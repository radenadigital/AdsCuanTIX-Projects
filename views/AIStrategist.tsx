import React, { useState } from 'react';
import {
  BrainCircuit,
  Loader2,
  Target,
  Tag,
  Zap,
  Wallet,
  BarChart,
  FileText,
  AlertCircle,
  Copy,
  Check,
  Rocket,
  ShieldCheck,
  Layout,
  Trophy,
} from 'lucide-react';
import { generateAdStrategy } from '../services/geminiService';
import {
  StudioInputField,
  StudioTextAreaField,
  StudioSelectField,
  ToastContainer,
  useToast,
} from '../components/StudioUI';

const AIStrategist: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [output, setOutput] = useState('');
  const [copied, setCopied] = useState(false);
  const { toasts, showToast, dismissToast } = useToast();

  const [formData, setFormData] = useState({
    brandName: '',
    productType: 'Produk Fisik',
    productDesc: '',
    hasAdvertised: 'Tidak',
    usp: '',
    targetAudience: '',
    benefits: '',
    adAngle: 'Problem Solving',
    objective: 'Conversion (Sales)',
    budget: '',
    targetCpr: '',
    kpi: '',
    adCount: '3',
    notes: '',
  });

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleGenerate = async () => {
    if (!formData.brandName.trim()) {
      showToast('Nama Brand atau Produk wajib diisi terlebih dahulu.', 'error');
      return;
    }
    setLoading(true);
    setOutput('');
    try {
      const res = await generateAdStrategy(formData);
      setOutput(res || '');
      if (window.innerWidth < 1024) {
        setTimeout(() => {
          document.getElementById('strategy-result')?.scrollIntoView({ behavior: 'smooth' });
        }, 100);
      }
    } catch (err) {
      console.error(err);
      const msg = err instanceof Error && err.message ? err.message : 'Gagal menghasilkan strategi iklan.';
      setOutput(msg);
      showToast(msg, 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(output);
    setCopied(true);
    showToast('Strategi berhasil disalin ke clipboard.', 'success');
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pb-16 text-left">
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />

      {/* Input Panel */}
      <div className="lg:col-span-5 space-y-6">
        <div className="bg-[#160A0F] p-6 sm:p-8 rounded-2xl border border-[#381621] space-y-6">
          <div className="flex items-center gap-4 border-b border-[#2C111A] pb-5">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#981B3B] to-[#580C21] border border-[#D4AF37]/35 flex items-center justify-center shrink-0">
              <BrainCircuit className="w-6 h-6 text-[#F3D06B]" />
            </div>
            <div>
              <h2 className="font-display text-xl font-bold text-[#FCF5DC]">AI Strategist</h2>
              <p className="text-xs text-[#B8A59E] mt-0.5">
                Perencanaan Funnel &amp; Optimasi Meta Ads
              </p>
            </div>
          </div>

          <div className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <StudioInputField
                label="Nama Produk"
                name="brandName"
                value={formData.brandName}
                onChange={handleInputChange}
                placeholder="AeroPure Air Purifier H13"
                icon={Tag}
              />
              <StudioSelectField
                label="Jenis Produk"
                name="productType"
                value={formData.productType}
                onChange={handleInputChange}
                options={['Produk Fisik', 'Layanan/Jasa', 'Produk Digital']}
                icon={Zap}
              />
            </div>

            <StudioTextAreaField
              label="Tentang Produk"
              name="productDesc"
              value={formData.productDesc}
              onChange={handleInputChange}
              placeholder="Penjernih udara ruang keluarga dengan filter HEPA 13 dan sensor debu otomatis..."
              icon={FileText}
              rows={3}
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <StudioInputField
                label="Keunggulan (USP)"
                name="usp"
                value={formData.usp}
                onChange={handleInputChange}
                placeholder="Senyap 22dB, hemat listrik 18W, garansi 2 tahun"
                icon={Trophy}
              />
              <StudioSelectField
                label="Pernah Beriklan?"
                name="hasAdvertised"
                value={formData.hasAdvertised}
                onChange={handleInputChange}
                options={['Ya', 'Tidak']}
                icon={BarChart}
              />
            </div>

            <StudioTextAreaField
              label="Target Audiens"
              name="targetAudience"
              value={formData.targetAudience}
              onChange={handleInputChange}
              placeholder="Contoh: Keluarga muda dengan bayi atau pemilik anabul di kota besar..."
              icon={Target}
              rows={2}
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <StudioSelectField
                label="Objektif Kampanye"
                name="objective"
                value={formData.objective}
                onChange={handleInputChange}
                options={[
                  'Conversion (Sales)',
                  'Lead Generation',
                  'App Installs',
                  'Engagement',
                  'Awareness',
                ]}
                icon={Target}
              />
              <StudioInputField
                label="Budget Harian"
                name="budget"
                value={formData.budget}
                onChange={handleInputChange}
                placeholder="Rp 250.000/hari"
                icon={Wallet}
              />
            </div>

            <StudioTextAreaField
              label="Catatan Tambahan"
              name="notes"
              value={formData.notes}
              onChange={handleInputChange}
              placeholder="Misal: Prioritaskan penayangan di IG Reels dan Facebook Feed malam hari..."
              icon={AlertCircle}
              rows={2}
            />

            <button
              type="button"
              onClick={handleGenerate}
              disabled={loading}
              className="w-full min-h-[48px] bg-gradient-to-r from-[#981B3B] to-[#6B0F2B] hover:from-[#B52447] hover:to-[#881337] text-[#FCF5DC] py-3.5 px-6 rounded-xl font-bold text-sm border border-[#D4AF37]/40 transition-colors duration-150 flex items-center justify-center gap-3 shadow-lg shadow-[#881337]/25 disabled:opacity-50"
            >
              {loading ? (
                <Loader2 className="w-5 h-5 animate-spin text-[#F3D06B]" />
              ) : (
                <Rocket className="w-5 h-5 text-[#F3D06B]" />
              )}
              <span>{loading ? 'Merancang Strategi...' : 'Rancang Strategi Meta Ads'}</span>
            </button>
          </div>
        </div>

        <div className="bg-[#14090D] border border-[#381621] p-5 rounded-2xl flex items-start gap-3.5">
          <ShieldCheck className="w-5 h-5 text-[#D4AF37] shrink-0 mt-0.5" />
          <div className="space-y-1">
            <p className="text-xs font-semibold text-[#F3D06B]">Catatan Optimasi</p>
            <p className="text-xs text-[#B8A59E] leading-relaxed">
              Blueprint mencakup struktur campaign, segmentasi audiens, pembagian anggaran, dan sudut
              kreatif yang siap dieksekusi.
            </p>
          </div>
        </div>
      </div>

      {/* Output Panel */}
      <div className="lg:col-span-7" id="strategy-result">
        <div className="bg-[#160A0F] rounded-2xl border border-[#381621] min-h-[540px] lg:min-h-[780px] flex flex-col overflow-hidden lg:sticky lg:top-24">
          <div className="px-6 py-4 border-b border-[#2C111A] flex flex-wrap justify-between items-center gap-3 bg-[#10060A]">
            <div className="flex items-center gap-2 text-xs font-medium text-[#B8A59E]">
              <span className="text-[#D4AF37] font-semibold">Blueprint Strategis</span>
              <span aria-hidden="true">·</span>
              <span>AdsCuanTIX</span>
            </div>

            {output && (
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
                <span>{copied ? 'Tersalin' : 'Salin Strategi'}</span>
              </button>
            )}
          </div>

          <div className="flex-1 p-6 sm:p-8 overflow-y-auto custom-scrollbar">
            {output ? (
              <div className="space-y-6">
                <div className="flex items-center gap-3.5 p-4 rounded-xl bg-[#1F0E15] border border-[#D4AF37]/25">
                  <div className="w-10 h-10 rounded-lg bg-[#881337] flex items-center justify-center shrink-0">
                    <Zap className="w-5 h-5 text-[#F3D06B]" />
                  </div>
                  <div>
                    <h3 className="font-display text-base font-bold text-[#FCF5DC]">
                      Rencana Eksekusi Siap Pakai
                    </h3>
                    <p className="text-xs text-[#B8A59E]">
                      Disusun untuk memaksimalkan profit brand{' '}
                      <span className="text-[#F3D06B] font-semibold">{formData.brandName}</span>
                    </p>
                  </div>
                </div>
                <div className="whitespace-pre-wrap text-sm sm:text-base text-[#E6DAD3] leading-relaxed">
                  {output}
                </div>
              </div>
            ) : (
              <div className="h-full min-h-[420px] flex flex-col items-center justify-center text-center py-12 px-4">
                {loading ? (
                  <div className="flex flex-col items-center space-y-4">
                    <Loader2 className="w-10 h-10 text-[#D4AF37] animate-spin" />
                    <h3 className="font-display text-xl font-bold text-[#FCF5DC]">
                      Menyusun Analisis Kampanye
                    </h3>
                    <p className="text-sm text-[#B8A59E] max-w-md leading-relaxed">
                      Memetakan matriks audiens, sudut penawaran, dan struktur funnel yang efisien.
                    </p>
                  </div>
                ) : (
                  <div className="flex flex-col items-center space-y-4 max-w-md">
                    <div className="w-16 h-16 rounded-2xl bg-[#1F0E15] border border-[#381621] flex items-center justify-center">
                      <Layout className="w-7 h-7 text-[#D4AF37]" />
                    </div>
                    <h3 className="font-display text-2xl font-bold text-[#FCF5DC]">
                      War Room Strategi
                    </h3>
                    <p className="text-sm text-[#B8A59E] leading-relaxed">
                      Lengkapi profil produk di sebelah kiri untuk menyusun cetak biru strategi
                      iklan yang siap dijalankan.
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

export default AIStrategist;
