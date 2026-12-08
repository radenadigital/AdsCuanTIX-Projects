import React, { useState, FC } from 'react';
import {
  Sparkles,
  Loader2,
  Type,
  MessageSquare,
  Target,
  Zap,
  Copy,
  Check,
  Share2,
  Tag,
  Palette,
  Layout,
} from 'lucide-react';
import { generateCopyVariations } from '../services/geminiService';
import { CopyVariation } from '../types';
import {
  StudioInputField,
  StudioTextAreaField,
  StudioSelectField,
  ToastContainer,
  useToast,
} from '../components/StudioUI';

const CopyCard: FC<{
  variation: CopyVariation;
  index: number;
  onCopied: () => void;
}> = ({ variation, index, onCopied }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    const fullText = `${variation.hook}\n\n${variation.body}\n\n${variation.cta}\n\n${variation.hashtags}`;
    navigator.clipboard.writeText(fullText);
    setCopied(true);
    onCopied();
    setTimeout(() => setCopied(false), 2000);
  };

  const angleLabel = index === 0 ? 'Emotional' : index === 1 ? 'Direct' : 'Urgency';

  return (
    <div className="bg-[#160A0F] border border-[#381621] hover:border-[#D4AF37]/35 rounded-2xl p-6 sm:p-7 transition-colors space-y-5">
      <div className="flex justify-between items-start gap-4 border-b border-[#2C111A] pb-4">
        <div className="flex items-center gap-3.5">
          <div className="w-9 h-9 rounded-lg bg-[#580C21] border border-[#D4AF37]/35 flex items-center justify-center font-mono tabular-nums font-bold text-sm text-[#F3D06B]">
            0{index + 1}
          </div>
          <div>
            <h4 className="font-display font-bold text-[#FCF5DC] text-lg">
              Variasi {angleLabel}
            </h4>
            <p className="text-xs text-[#B8A59E]">Siap publikasi · Format terstruktur</p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleCopy}
          className="min-h-[36px] px-3.5 py-1.5 bg-[#1F0E15] hover:bg-[#2B131C] rounded-lg border border-[#D4AF37]/30 transition-colors text-[#FCF5DC] flex items-center gap-2 text-xs font-semibold shrink-0"
        >
          {copied ? (
            <Check className="w-3.5 h-3.5 text-emerald-400" />
          ) : (
            <Copy className="w-3.5 h-3.5 text-[#D4AF37]" />
          )}
          <span>{copied ? 'Tersalin' : 'Salin'}</span>
        </button>
      </div>

      <div className="space-y-4">
        <div className="space-y-1">
          <span className="text-xs font-semibold text-[#D4AF37] block">Hook Pembuka</span>
          <p className="font-display text-lg font-bold text-[#FCF5DC] leading-snug">
            &ldquo;{variation.hook}&rdquo;
          </p>
        </div>

        <div className="space-y-1">
          <span className="text-xs font-semibold text-[#B8A59E] block">Body Copy</span>
          <p className="text-sm sm:text-base text-[#E6DAD3] leading-relaxed whitespace-pre-wrap">
            {variation.body}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-[#2C111A]">
          <div className="space-y-1">
            <span className="text-xs font-semibold text-emerald-400 block">Call to Action</span>
            <p className="text-sm font-semibold text-[#FCF5DC]">{variation.cta}</p>
          </div>
          <div className="space-y-1">
            <span className="text-xs font-semibold text-[#B8A59E] block">Hashtags</span>
            <p className="text-xs font-medium text-[#B8A59E] break-words">{variation.hashtags}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

const CopywriterForge: React.FC = () => {
  const { toasts, showToast, dismissToast } = useToast();
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<CopyVariation[]>([]);
  const [formData, setFormData] = useState({
    brandName: '',
    platform: 'Instagram Caption',
    tone: 'Persuasif & Profesional',
    description: '',
    audience: '',
    angle: 'Curiosity (Penasaran)',
    cta: 'Klik Link di Bio',
  });

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.brandName.trim() || !formData.description.trim()) {
      showToast('Harap isi Nama Produk dan Deskripsi Penawaran.', 'error');
      return;
    }

    setLoading(true);
    setResults([]);
    try {
      const data = await generateCopyVariations(formData);
      setResults(data);
    } catch (err) {
      console.error(err);
      showToast(err instanceof Error && err.message ? err.message : 'Gagal menghasilkan variasi copywriting.', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pb-16 text-left">
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />

      {/* Input Panel */}
      <div className="lg:col-span-5">
        <div className="bg-[#160A0F] p-6 sm:p-8 rounded-2xl border border-[#381621] space-y-6">
          <div className="flex items-center gap-4 border-b border-[#2C111A] pb-5">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#981B3B] to-[#580C21] border border-[#D4AF37]/35 flex items-center justify-center shrink-0">
              <Type className="w-6 h-6 text-[#F3D06B]" />
            </div>
            <div>
              <h2 className="font-display text-xl font-bold text-[#FCF5DC]">AI Copywriter</h2>
              <p className="text-xs text-[#B8A59E] mt-0.5">
                Generator Naskah Iklan &amp; Media Sosial
              </p>
            </div>
          </div>

          <form onSubmit={handleGenerate} className="space-y-5">
            <StudioInputField
              label="Nama Produk / Brand"
              name="brandName"
              value={formData.brandName}
              onChange={handleInputChange}
              placeholder="Misal: Madu Hutan Rimba Nusantara"
              icon={Tag}
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <StudioSelectField
                label="Platform"
                name="platform"
                value={formData.platform}
                onChange={handleInputChange}
                options={[
                  'Instagram Caption',
                  'TikTok Caption',
                  'Meta Ads (FB/IG)',
                  'Google Ads Description',
                  'LinkedIn Post',
                ]}
                icon={Layout}
              />
              <StudioSelectField
                label="Gaya Bahasa"
                name="tone"
                value={formData.tone}
                onChange={handleInputChange}
                options={[
                  'Persuasif & Profesional',
                  'Santai & Gaul (Anak Muda)',
                  'Witty & Lucu',
                  'Formal & Serius',
                  'Misterius & Penasaran',
                ]}
                icon={Palette}
              />
            </div>

            <StudioTextAreaField
              label="Deskripsi Produk & Penawaran"
              name="description"
              value={formData.description}
              onChange={handleInputChange}
              rows={4}
              placeholder="Madu murni multiflora pedalaman Kalimantan, jaga imunitas harian, beli 2 gratis sendok kayu..."
              icon={MessageSquare}
            />

            <StudioInputField
              label="Target Audiens Spesifik"
              name="audience"
              value={formData.audience}
              onChange={handleInputChange}
              placeholder="Misal: Orang tua aktif usia 35-55 tahun pencari nutrisi alami"
              icon={Target}
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <StudioSelectField
                label="Marketing Angle"
                name="angle"
                value={formData.angle}
                onChange={handleInputChange}
                options={[
                  'Curiosity (Penasaran)',
                  'Social Proof (Testimoni)',
                  'Authority (Ahli/Pakar)',
                  'Problem-Solution (Masalah-Solusi)',
                  'Scarcity (Kelangkaan)',
                ]}
                icon={Zap}
              />
              <StudioInputField
                label="Call to Action (CTA)"
                name="cta"
                value={formData.cta}
                onChange={handleInputChange}
                placeholder="Pesan via WhatsApp"
                icon={Share2}
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full min-h-[48px] bg-gradient-to-r from-[#981B3B] to-[#6B0F2B] hover:from-[#B52447] hover:to-[#881337] text-[#FCF5DC] py-3.5 px-6 rounded-xl font-bold text-sm border border-[#D4AF37]/40 transition-colors duration-150 flex items-center justify-center gap-3 shadow-lg shadow-[#881337]/25 disabled:opacity-50"
            >
              {loading ? (
                <Loader2 className="w-5 h-5 animate-spin text-[#F3D06B]" />
              ) : (
                <Sparkles className="w-5 h-5 text-[#F3D06B]" />
              )}
              <span>{loading ? 'Menyusun Variasi...' : 'Buat 3 Variasi Copy'}</span>
            </button>
          </form>
        </div>
      </div>

      {/* Output Panel */}
      <div className="lg:col-span-7 space-y-6">
        {results.length > 0 ? (
          <div className="space-y-5">
            <div className="flex items-center justify-between border-b border-[#2C111A] pb-4">
              <div>
                <h3 className="font-display text-xl font-bold text-[#FCF5DC]">
                  3 Variasi Copywriting Siap Pakai
                </h3>
                <p className="text-xs text-[#B8A59E] mt-0.5">
                  Pilih sudut penawaran yang paling cocok untuk audiens Anda
                </p>
              </div>
              <span className="font-mono tabular-nums text-xs font-semibold text-[#F3D06B]">
                {results.length} variasi
              </span>
            </div>

            <div className="grid grid-cols-1 gap-5">
              {results.map((res, idx) => (
                <CopyCard
                  key={idx}
                  variation={res}
                  index={idx}
                  onCopied={() => showToast('Copywriting berhasil disalin.', 'success')}
                />
              ))}
            </div>
          </div>
        ) : (
          <div className="h-full min-h-[540px] bg-[#160A0F] rounded-2xl border border-[#381621] flex flex-col items-center justify-center text-center p-10">
            {loading ? (
              <div className="space-y-4 flex flex-col items-center">
                <Loader2 className="w-10 h-10 text-[#D4AF37] animate-spin" />
                <h3 className="font-display text-xl font-bold text-[#FCF5DC]">
                  AI Sedang Menulis Naskah
                </h3>
                <p className="text-sm text-[#B8A59E] max-w-sm leading-relaxed">
                  Merangkai hook pembuka, penjelasan manfaat, dan ajakan bertindak yang persuasif.
                </p>
              </div>
            ) : (
              <div className="space-y-4 flex flex-col items-center max-w-md">
                <div className="w-16 h-16 rounded-2xl bg-[#1F0E15] border border-[#381621] flex items-center justify-center">
                  <Type className="w-7 h-7 text-[#D4AF37]" />
                </div>
                <h3 className="font-display text-2xl font-bold text-[#FCF5DC]">
                  Kanvas Copywriter
                </h3>
                <p className="text-sm text-[#B8A59E] leading-relaxed">
                  Lengkapi detail produk di sebelah kiri untuk menghasilkan tiga variasi naskah
                  iklan siap posting.
                </p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default CopywriterForge;
