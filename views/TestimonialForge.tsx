import React, { useState } from 'react';
import {
  MessageSquareQuote,
  Sparkles,
  Loader2,
  Smartphone,
  User,
  MessageCircle,
  Sun,
  Download,
  FileText,
  Tag,
  Target,
  Smile,
  Check,
} from 'lucide-react';
import { generateTestimonialImage } from '../services/geminiService';
import {
  StudioInputField,
  StudioTextAreaField,
  StudioSelectField,
  ToastContainer,
  useToast,
} from '../components/StudioUI';

const TestimonialForge: React.FC = () => {
  const { toasts, showToast, dismissToast } = useToast();
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<string[]>([]);

  const [formData, setFormData] = useState({
    productName: '',
    aboutProduct: '',
    firstImpression: '',
    usageResult: '',
    screenshotType: 'WhatsApp',
    targetBehavior: 'Mendorong Pembelian Langsung',
    customerName: '',
    chatStyle: 'Berdialog, Teks Panjang',
    lightMode: 'Light Mode',
    extraNotes: 'Berdialog lengkap ya chatnya, pastikan ada timestamp dan centang biru.',
  });

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleGenerate = async () => {
    if (!formData.productName.trim()) {
      showToast('Nama Produk wajib diisi terlebih dahulu.', 'error');
      return;
    }

    setLoading(true);
    setResults([]);
    try {
      const promise1 = generateTestimonialImage(formData);
      const promise2 = generateTestimonialImage({ ...formData, chatStyle: 'Santai/Slang' });

      const [res1, res2] = await Promise.all([promise1, promise2]);
      const validResults = [res1, res2].filter((r): r is string => !!r);
      setResults(validResults);
      if (validResults.length === 0) {
        showToast('Tidak ada gambar yang dihasilkan. Coba ulangi.', 'error');
      }
    } catch (err) {
      console.error(err);
      showToast(err instanceof Error && err.message ? err.message : 'Gagal menghasilkan testimoni AI.', 'error');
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
              <MessageSquareQuote className="w-6 h-6 text-[#F3D06B]" />
            </div>
            <div>
              <h2 className="font-display text-xl font-bold text-[#FCF5DC]">Social Proof Lab</h2>
              <p className="text-xs text-[#B8A59E] mt-0.5">
                Generator Testimoni Chat Realistis
              </p>
            </div>
          </div>

          <div className="space-y-5">
            <StudioInputField
              label="Nama Produk / Brand"
              name="productName"
              value={formData.productName}
              onChange={handleInputChange}
              placeholder="NusaHerb Hair Tonic Ginseng"
              icon={Tag}
            />
            <StudioInputField
              label="Tentang Produk"
              name="aboutProduct"
              value={formData.aboutProduct}
              onChange={handleInputChange}
              placeholder="Tonik penguat akar rambut ekstrak ginseng dan kemiri"
              icon={FileText}
            />

            <StudioInputField
              label="Kesan Pertama"
              name="firstImpression"
              value={formData.firstImpression}
              onChange={handleInputChange}
              placeholder="Aromanya segar herbal, dingin di kulit kepala dan tidak lepek"
              icon={Smile}
            />
            <StudioInputField
              label="Hasil Pemakaian"
              name="usageResult"
              value={formData.usageResult}
              onChange={handleInputChange}
              placeholder="Setelah 2 minggu rutin dipakai, rambut rontok berkurang drastis"
              icon={Sparkles}
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <StudioSelectField
                label="Jenis Platform Chat"
                name="screenshotType"
                value={formData.screenshotType}
                onChange={handleInputChange}
                options={['WhatsApp', 'iMessage', 'Telegram', 'Instagram DM']}
                icon={Smartphone}
              />
              <StudioSelectField
                label="Tema Tampilan"
                name="lightMode"
                value={formData.lightMode}
                onChange={handleInputChange}
                options={['Light Mode', 'Dark Mode']}
                icon={Sun}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <StudioInputField
                label="Nama Pelanggan (Opsional)"
                name="customerName"
                value={formData.customerName}
                onChange={handleInputChange}
                placeholder="Rani Kusuma"
                icon={User}
              />
              <StudioSelectField
                label="Gaya Chat"
                name="chatStyle"
                value={formData.chatStyle}
                onChange={handleInputChange}
                options={[
                  'Berdialog, Teks Panjang',
                  'Singkat & Padat',
                  'Sangat Antusias',
                  'Santai/Slang',
                ]}
                icon={MessageCircle}
              />
            </div>

            <StudioInputField
              label="Target Behavior"
              name="targetBehavior"
              value={formData.targetBehavior}
              onChange={handleInputChange}
              placeholder="Meyakinkan calon pembeli yang ragu terhadap efektivitas herbal"
              icon={Target}
            />

            <StudioTextAreaField
              label="Keterangan Tambahan"
              name="extraNotes"
              value={formData.extraNotes}
              onChange={handleInputChange}
              rows={3}
              placeholder="Tampilkan dialog tanya-jawab singkat lengkap dengan jam chat dan centang baca..."
              icon={FileText}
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
                <Sparkles className="w-5 h-5 text-[#F3D06B]" />
              )}
              <span>{loading ? 'Menyintesis 2 Opsi...' : 'Hasilkan 2 Opsi Testimoni'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Output Panel */}
      <div className="lg:col-span-7">
        <div className="bg-[#160A0F] rounded-2xl border border-[#381621] min-h-[540px] lg:min-h-[780px] flex flex-col overflow-hidden lg:sticky lg:top-24">
          <div className="px-6 py-4 border-b border-[#2C111A] flex justify-between items-center bg-[#10060A]">
            <div className="flex items-center gap-2 text-xs font-medium text-[#B8A59E]">
              <span className="text-[#D4AF37] font-semibold">Social Proof Engine</span>
              <span aria-hidden="true">·</span>
              <span>{formData.screenshotType}</span>
            </div>
            {results.length > 0 && (
              <span className="text-xs font-semibold text-emerald-400 flex items-center gap-1.5">
                <Check className="w-3.5 h-3.5" />
                <span>{results.length} Varian Siap</span>
              </span>
            )}
          </div>

          <div className="flex-1 p-6 sm:p-8 overflow-y-auto custom-scrollbar">
            {results.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {results.map((img, idx) => (
                  <div
                    key={idx}
                    className="bg-[#10060A] border border-[#381621] rounded-2xl overflow-hidden flex flex-col"
                  >
                    <div className="relative group bg-black/40">
                      <img
                        src={img}
                        referrerPolicy="no-referrer"
                        className="w-full h-auto object-cover"
                        alt={`Testimoni Varian ${idx + 1}`}
                      />
                    </div>
                    <div className="p-4 flex items-center justify-between gap-3 border-t border-[#2C111A]">
                      <div>
                        <p className="text-xs font-semibold text-[#FCF5DC]">
                          Opsi {idx + 1} · {idx === 0 ? 'Berdialog' : 'Gaya Santai'}
                        </p>
                        <p className="text-[11px] text-[#B8A59E]">{formData.screenshotType}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          const l = document.createElement('a');
                          l.href = img;
                          l.download = `adscuantix-testimoni-v${idx + 1}.png`;
                          l.click();
                        }}
                        className="min-h-[36px] px-3.5 py-1.5 rounded-lg bg-[#881337] hover:bg-[#9E1942] text-[#FCF5DC] text-xs font-semibold flex items-center gap-1.5 transition-colors"
                      >
                        <Download className="w-3.5 h-3.5 text-[#F3D06B]" />
                        <span>Simpan</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="h-full min-h-[420px] flex flex-col items-center justify-center text-center py-12 px-4">
                {loading ? (
                  <div className="flex flex-col items-center space-y-4">
                    <Loader2 className="w-10 h-10 text-[#D4AF37] animate-spin" />
                    <h3 className="font-display text-xl font-bold text-[#FCF5DC]">
                      Merancang Mockup Testimoni
                    </h3>
                    <p className="text-sm text-[#B8A59E] max-w-sm leading-relaxed">
                      Menyusun dua variasi percakapan pelanggan yang natural dan siap digunakan di
                      iklan atau landing page.
                    </p>
                  </div>
                ) : (
                  <div className="flex flex-col items-center space-y-4 max-w-md">
                    <div className="w-16 h-16 rounded-2xl bg-[#1F0E15] border border-[#381621] flex items-center justify-center">
                      <Smartphone className="w-7 h-7 text-[#D4AF37]" />
                    </div>
                    <h3 className="font-display text-2xl font-bold text-[#FCF5DC]">
                      Pratinjau Testimoni
                    </h3>
                    <p className="text-sm text-[#B8A59E] leading-relaxed">
                      Hasilkan tangkapan layar percakapan {formData.screenshotType} yang realistis
                      untuk memperkuat bukti sosial penawaran Anda.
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

export default TestimonialForge;