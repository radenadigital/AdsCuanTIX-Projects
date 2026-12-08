import React, { useState } from 'react';
import {
  Download,
  Sparkles,
  Loader2,
  Tag,
  AlertCircle,
  Palette,
  User,
  Maximize,
  FileText,
  Image as ImageIcon,
  RefreshCw,
  Layers,
  Edit3,
  Check,
  Type,
} from 'lucide-react';
import { generateAdImage, editAdImage } from '../services/geminiService';
import {
  StudioInputField,
  StudioTextAreaField,
  StudioSelectField,
  StudioImageUpload,
  ToastContainer,
  useToast,
} from '../components/StudioUI';

interface GeneratedImage {
  id: string;
  url: string;
  isEditing: boolean;
  editPrompt: string;
}

const ContentForge: React.FC = () => {
  const { toasts, showToast, dismissToast } = useToast();
  const [formData, setFormData] = useState({
    brandName: '',
    objective: 'Konversi',
    problemAngle: '',
    solution: '',
    targetBehavior: '',
    cta: '',
    adText: '',
    fullDescription: '',
    adSize: '1:1',
    visualStyle: 'Realistis',
    colors: '',
    modelType: 'Mohon untuk pilih satu',
    batchCount: '1',
  });

  const [uploadedImage, setUploadedImage] = useState<string | null>(null);
  const [generatedResults, setGeneratedResults] = useState<GeneratedImage[]>([]);
  const [loading, setLoading] = useState(false);

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.brandName.trim()) {
      showToast('Nama Brand wajib diisi.', 'error');
      return;
    }

    setLoading(true);
    setGeneratedResults([]);
    const count = Math.min(parseInt(formData.batchCount, 10), 10);

    try {
      const promises = Array.from({ length: count }).map(() =>
        generateAdImage({ ...formData, image: uploadedImage })
      );
      const urls = await Promise.all(promises);

      const results: GeneratedImage[] = urls
        .filter((url): url is string => !!url)
        .map((url, index) => ({
          id: `${Date.now()}-${index}`,
          url,
          isEditing: false,
          editPrompt: '',
        }));

      setGeneratedResults(results);
      if (results.length === 0) {
        showToast('Gagal menghasilkan gambar. Coba sesuaikan deskripsi visual.', 'error');
      }
    } catch (err) {
      console.error(err);
      showToast(err instanceof Error && err.message ? err.message : 'Gagal menghasilkan gambar iklan.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleEditImage = async (imgId: string) => {
    const target = generatedResults.find((img) => img.id === imgId);
    if (!target || !target.editPrompt.trim()) return;

    setGeneratedResults((prev) =>
      prev.map((img) => (img.id === imgId ? { ...img, isEditing: true } : img))
    );

    try {
      const newUrl = await editAdImage(target.url, target.editPrompt, formData.adSize);
      if (newUrl) {
        setGeneratedResults((prev) =>
          prev.map((img) =>
            img.id === imgId ? { ...img, url: newUrl, isEditing: false, editPrompt: '' } : img
          )
        );
        showToast('Revisi gambar berhasil diterapkan.', 'success');
      } else {
        throw new Error('No image returned');
      }
    } catch (err) {
      console.error(err);
      showToast(err instanceof Error && err.message ? err.message : 'Gagal mengedit gambar.', 'error');
      setGeneratedResults((prev) =>
        prev.map((img) => (img.id === imgId ? { ...img, isEditing: false } : img))
      );
    }
  };

  const downloadSingle = (url: string) => {
    const link = document.createElement('a');
    link.href = url;
    link.download = `adscuantix-ad-${Date.now()}.png`;
    link.click();
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pb-16 text-left">
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />

      {/* Input Panel */}
      <div className="lg:col-span-4">
        <div className="bg-[#160A0F] p-6 sm:p-7 rounded-2xl border border-[#381621] space-y-6">
          <div className="flex items-center gap-4 border-b border-[#2C111A] pb-5">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#B38B22] to-[#78590E] border border-[#F3D06B]/40 flex items-center justify-center shrink-0">
              <ImageIcon className="w-6 h-6 text-[#1A080D]" />
            </div>
            <div>
              <h2 className="font-display text-xl font-bold text-[#FCF5DC]">
                Kreator Gambar Iklan
              </h2>
              <p className="text-xs text-[#B8A59E] mt-0.5">Generator Kreatif Multi-Varian</p>
            </div>
          </div>

          <form onSubmit={handleGenerate} className="space-y-5">
            <StudioInputField
              label="Nama Brand"
              name="brandName"
              value={formData.brandName}
              onChange={handleInputChange}
              placeholder="LariKilat Carbon Pro"
              icon={Tag}
            />

            <StudioImageUpload
              label="Upload Referensi Produk"
              subLabel="Referensi produk siap"
              image={uploadedImage}
              onUpload={setUploadedImage}
              onClear={() => setUploadedImage(null)}
              icon={ImageIcon}
            />

            <StudioInputField
              label="Teks di Dalam Gambar"
              name="adText"
              value={formData.adText}
              onChange={handleInputChange}
              placeholder="Misal: HEMAT 30% atau Lari Lebih Ringan"
              icon={Type}
              hint="Teks ini akan diintegrasikan ke dalam komposisi visual iklan."
            />

            <StudioSelectField
              label="Jumlah Varian (Maks 10)"
              name="batchCount"
              value={formData.batchCount}
              onChange={handleInputChange}
              options={['1', '2', '3', '4', '5', '6', '8', '10']}
              icon={Layers}
            />

            <StudioTextAreaField
              label="Sudut Pandang Masalah"
              name="problemAngle"
              value={formData.problemAngle}
              onChange={handleInputChange}
              placeholder="Pelari jarak menengah sering pegal di tumit akibat sol sepatu terlalu keras..."
              icon={AlertCircle}
              rows={2}
            />

            <StudioTextAreaField
              label="Deskripsi Visual"
              name="fullDescription"
              value={formData.fullDescription}
              onChange={handleInputChange}
              placeholder="Sepatu lari merah maroon di lintasan aspal basah dengan pencahayaan dramatis..."
              icon={FileText}
              rows={3}
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <StudioSelectField
                label="Ukuran Rasio"
                name="adSize"
                value={formData.adSize}
                onChange={handleInputChange}
                options={['1:1', '9:16', '16:9']}
                icon={Maximize}
              />
              <StudioSelectField
                label="Gaya Visual"
                name="visualStyle"
                value={formData.visualStyle}
                onChange={handleInputChange}
                options={['Realistis', '3D Render', 'Minimalis']}
                icon={Palette}
              />
            </div>

            <StudioSelectField
              label="Karakter Model"
              name="modelType"
              value={formData.modelType}
              onChange={handleInputChange}
              options={[
                { id: 'Mohon untuk pilih satu', name: '- Pilih -' },
                { id: 'Pria', name: 'Pria Dewasa' },
                { id: 'Wanita', name: 'Wanita Dewasa' },
                { id: 'Tanpa Model', name: 'Tanpa Model' },
              ]}
              icon={User}
            />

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
              <span>{loading ? 'Mensintesis Visual...' : 'Hasilkan Gambar Iklan'}</span>
            </button>
          </form>
        </div>
      </div>

      {/* Output Panel */}
      <div className="lg:col-span-8">
        <div className="bg-[#160A0F] rounded-2xl border border-[#381621] min-h-[540px] lg:min-h-[780px] flex flex-col overflow-hidden lg:sticky lg:top-24">
          <div className="px-6 py-4 border-b border-[#2C111A] flex flex-wrap justify-between items-center gap-3 bg-[#10060A]">
            <div className="flex items-center gap-2 text-xs font-medium text-[#B8A59E]">
              <span className="text-[#D4AF37] font-semibold">Kanvas Kreatif</span>
              <span aria-hidden="true">·</span>
              <span>
                Rasio {formData.adSize} · {formData.visualStyle}
              </span>
            </div>
            {generatedResults.length > 0 && (
              <button
                type="button"
                onClick={() => setGeneratedResults([])}
                className="text-xs font-semibold text-[#B8A59E] hover:text-[#F3D06B] flex items-center gap-1.5 transition-colors"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Bersihkan Kanvas</span>
              </button>
            )}
          </div>

          <div className="flex-1 p-6 sm:p-8 overflow-y-auto custom-scrollbar">
            {generatedResults.length > 0 ? (
              <div
                className={`grid gap-6 ${
                  generatedResults.length === 1
                    ? 'grid-cols-1 max-w-xl mx-auto'
                    : generatedResults.length <= 4
                      ? 'grid-cols-1 md:grid-cols-2'
                      : 'grid-cols-1 md:grid-cols-2 xl:grid-cols-3'
                }`}
              >
                {generatedResults.map((res) => (
                  <div
                    key={res.id}
                    className="bg-[#10060A] rounded-2xl border border-[#381621] overflow-hidden flex flex-col"
                  >
                    <div className="relative group aspect-square bg-black/40 flex items-center justify-center">
                      {res.isEditing && (
                        <div className="absolute inset-0 bg-black/75 backdrop-blur-sm z-20 flex flex-col items-center justify-center gap-3">
                          <Loader2 className="w-8 h-8 text-[#D4AF37] animate-spin" />
                          <span className="text-xs font-semibold text-[#FCF5DC]">
                            Menerapkan Edit...
                          </span>
                        </div>
                      )}
                      <img
                        src={res.url}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                        alt="Hasil gambar iklan"
                      />
                      <button
                        type="button"
                        aria-label="Unduh gambar iklan"
                        onClick={() => downloadSingle(res.url)}
                        className="absolute top-3 right-3 p-2.5 bg-[#10060A]/85 hover:bg-[#881337] text-[#FCF5DC] rounded-xl border border-[#D4AF37]/30 transition-colors"
                      >
                        <Download className="w-4 h-4 text-[#F3D06B]" />
                      </button>
                    </div>

                    <div className="p-4 space-y-2.5 border-t border-[#2C111A] mt-auto">
                      <div className="flex items-center gap-1.5 text-[#D4AF37]">
                        <Edit3 className="w-3.5 h-3.5" />
                        <span className="text-xs font-semibold">Edit Instruksi AI</span>
                      </div>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={res.editPrompt}
                          onChange={(e) =>
                            setGeneratedResults((prev) =>
                              prev.map((img) =>
                                img.id === res.id ? { ...img, editPrompt: e.target.value } : img
                              )
                            )
                          }
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              handleEditImage(res.id);
                            }
                          }}
                          placeholder="Ubah latar jadi lintasan stadion malam..."
                          className="flex-1 min-h-[38px] bg-[#0B0507] border border-[#451D2A] rounded-xl px-3.5 py-2 text-xs text-[#F6EFE6] placeholder:text-[#6E5650] outline-none focus:border-[#D4AF37]"
                        />
                        <button
                          type="button"
                          aria-label="Terapkan edit gambar"
                          onClick={() => handleEditImage(res.id)}
                          disabled={res.isEditing || !res.editPrompt.trim()}
                          className="px-3.5 bg-[#881337] hover:bg-[#9E1942] text-[#FCF5DC] rounded-xl border border-[#D4AF37]/30 disabled:opacity-35 transition-colors"
                        >
                          <Check className="w-4 h-4 text-[#F3D06B]" />
                        </button>
                      </div>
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
                      Merender Kreatif Iklan
                    </h3>
                    <p className="text-sm text-[#B8A59E] max-w-sm leading-relaxed">
                      Menyusun {formData.batchCount} varian gambar iklan beresolusi tinggi sesuai
                      deskripsi Anda.
                    </p>
                  </div>
                ) : (
                  <div className="flex flex-col items-center space-y-4 max-w-md">
                    <div className="w-16 h-16 rounded-2xl bg-[#1F0E15] border border-[#381621] flex items-center justify-center">
                      <ImageIcon className="w-7 h-7 text-[#D4AF37]" />
                    </div>
                    <h3 className="font-display text-2xl font-bold text-[#FCF5DC]">
                      Kanvas Visual Iklan
                    </h3>
                    <p className="text-sm text-[#B8A59E] leading-relaxed">
                      Lengkapi formulir di sebelah kiri untuk mencetak beberapa variasi visual iklan
                      sekaligus.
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

export default ContentForge;