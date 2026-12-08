import React, { useState } from 'react';
import {
  Camera,
  Sparkles,
  Loader2,
  Palette,
  Layout,
  Sun,
  User,
  Layers,
  Coffee,
  Clock,
  Download,
  FileText,
  Tag,
} from 'lucide-react';
import { generateAestheticProductPhoto } from '../services/geminiService';
import {
  StudioInputField,
  StudioTextAreaField,
  StudioSelectField,
  StudioImageUpload,
  ToastContainer,
  useToast,
} from '../components/StudioUI';

const ProductPhotoDesigner: React.FC = () => {
  const { toasts, showToast, dismissToast } = useToast();
  const [loading, setLoading] = useState(false);
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);
  const [resultImage, setResultImage] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    brandName: '',
    bgColor: 'Putih',
    productPosition: 'Dipakai',
    brightness: 'Netral',
    humanTalent: 'Tangan Perempuan',
    productQuantity: '1',
    accessories: 'Meja',
    ambiance: 'Siang',
    detailedDescription: '',
  });

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleGenerate = async () => {
    if (!formData.brandName.trim()) {
      showToast('Nama Produk atau Brand wajib diisi.', 'error');
      return;
    }
    if (!uploadedImage) {
      showToast('Harap unggah foto produk asli terlebih dahulu.', 'error');
      return;
    }

    setLoading(true);
    setResultImage(null);
    try {
      const result = await generateAestheticProductPhoto({ ...formData, image: uploadedImage });
      setResultImage(result);
    } catch (err) {
      console.error(err);
      showToast(err instanceof Error && err.message ? err.message : 'Gagal menghasilkan foto produk estetik.', 'error');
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
              <Camera className="w-6 h-6 text-[#F3D06B]" />
            </div>
            <div>
              <h2 className="font-display text-xl font-bold text-[#FCF5DC]">Studio Foto Produk</h2>
              <p className="text-xs text-[#B8A59E] mt-0.5">
                Fotografi Katalog Virtual Otomatis
              </p>
            </div>
          </div>

          <div className="space-y-5">
            <StudioInputField
              label="Nama Produk / Brand"
              name="brandName"
              value={formData.brandName}
              onChange={handleInputChange}
              placeholder="Senja Eau de Parfum 50ml"
              icon={Tag}
            />

            <StudioImageUpload
              label="Foto Produk Asli"
              subLabel="Foto referensi siap diproses"
              image={uploadedImage}
              onUpload={setUploadedImage}
              onClear={() => setUploadedImage(null)}
              icon={Camera}
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <StudioSelectField
                label="Warna Background"
                name="bgColor"
                value={formData.bgColor}
                onChange={handleInputChange}
                options={[
                  'Putih',
                  'Abu Muda',
                  'Oranye',
                  'Biru Pastel',
                  'Hijau Sage',
                  'Custom (Lihat Detail)',
                ]}
                icon={Palette}
              />
              <StudioSelectField
                label="Posisi Produk"
                name="productPosition"
                value={formData.productPosition}
                onChange={handleInputChange}
                options={['Dipakai', 'Diletakkan', 'Melayang', 'Detail Dekat']}
                icon={Layout}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <StudioSelectField
                label="Kecerahan"
                name="brightness"
                value={formData.brightness}
                onChange={handleInputChange}
                options={['Netral', 'Terang (Bright)', 'Moody (Gelap)', 'Cinematic']}
                icon={Sun}
              />
              <StudioSelectField
                label="Talent Manusia"
                name="humanTalent"
                value={formData.humanTalent}
                onChange={handleInputChange}
                options={['Tangan Perempuan', 'Tangan Pria', 'Wajah & Tubuh', 'Tanpa Talent']}
                icon={User}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <StudioInputField
                label="Jumlah Produk"
                name="productQuantity"
                value={formData.productQuantity}
                onChange={handleInputChange}
                placeholder="2"
                icon={Layers}
              />
              <StudioSelectField
                label="Aksesoris Pendukung"
                name="accessories"
                value={formData.accessories}
                onChange={handleInputChange}
                options={[
                  'Meja',
                  'Tanaman',
                  'Laptop',
                  'Latar Minimalis',
                  'Peralatan Makan',
                ]}
                icon={Coffee}
              />
            </div>

            <StudioSelectField
              label="Suasana Pencahayaan"
              name="ambiance"
              value={formData.ambiance}
              onChange={handleInputChange}
              options={['Siang', 'Malam', 'Studio Lighting', 'Outdoor Sun']}
              icon={Clock}
            />

            <StudioTextAreaField
              label="Detail Deskripsi Tambahan"
              name="detailedDescription"
              value={formData.detailedDescription}
              onChange={handleInputChange}
              rows={3}
              placeholder="Misal: Botol kaca bening di atas batu alam gelap dengan pantulan cahaya senja..."
              icon={FileText}
            />

            <button
              type="button"
              onClick={handleGenerate}
              disabled={loading || !uploadedImage}
              className="w-full min-h-[48px] bg-gradient-to-r from-[#981B3B] to-[#6B0F2B] hover:from-[#B52447] hover:to-[#881337] text-[#FCF5DC] py-3.5 px-6 rounded-xl font-bold text-sm border border-[#D4AF37]/40 transition-colors duration-150 flex items-center justify-center gap-3 shadow-lg shadow-[#881337]/25 disabled:opacity-45"
            >
              {loading ? (
                <Loader2 className="w-5 h-5 animate-spin text-[#F3D06B]" />
              ) : (
                <Sparkles className="w-5 h-5 text-[#F3D06B]" />
              )}
              <span>{loading ? 'Menyusun Estetika...' : 'Generate Foto Estetik'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Output Panel */}
      <div className="lg:col-span-7">
        <div className="bg-[#160A0F] rounded-2xl border border-[#381621] min-h-[540px] lg:min-h-[780px] flex flex-col overflow-hidden lg:sticky lg:top-24">
          <div className="px-6 py-4 border-b border-[#2C111A] flex justify-between items-center bg-[#10060A]">
            <div className="flex items-center gap-2 text-xs font-medium text-[#B8A59E]">
              <span className="text-[#D4AF37] font-semibold">Studio Virtual</span>
              <span aria-hidden="true">·</span>
              <span>Rasio 1:1 Resolusi Tinggi</span>
            </div>
            {resultImage && (
              <button
                type="button"
                onClick={() => {
                  const l = document.createElement('a');
                  l.href = resultImage;
                  l.download = `adscuantix-produk-${Date.now()}.png`;
                  l.click();
                }}
                className="min-h-[36px] px-4 py-1.5 rounded-lg bg-[#881337] hover:bg-[#9E1942] text-[#FCF5DC] border border-[#D4AF37]/30 text-xs font-semibold flex items-center gap-2 transition-colors"
              >
                <Download className="w-3.5 h-3.5 text-[#F3D06B]" />
                <span>Unduh Foto</span>
              </button>
            )}
          </div>

          <div className="flex-1 p-6 sm:p-8 flex items-center justify-center">
            {resultImage ? (
              <div className="relative group max-w-xl w-full aspect-square rounded-2xl overflow-hidden border border-[#D4AF37]/30 shadow-2xl">
                <img
                  src={resultImage}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                  alt={`Foto produk ${formData.brandName}`}
                />
                <div className="bg-gradient-to-t from-black/80 via-black/30 to-transparent absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-6">
                  <div>
                    <p className="text-xs font-semibold text-[#F3D06B]">
                      {formData.ambiance} · {formData.bgColor}
                    </p>
                    <h3 className="font-display text-xl font-bold text-[#FCF5DC]">
                      {formData.brandName}
                    </h3>
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center text-center py-12 px-4 max-w-md space-y-4">
                {loading ? (
                  <>
                    <Loader2 className="w-10 h-10 text-[#D4AF37] animate-spin" />
                    <h3 className="font-display text-xl font-bold text-[#FCF5DC]">
                      Merender Studio Virtual
                    </h3>
                    <p className="text-sm text-[#B8A59E] leading-relaxed">
                      Memadukan foto asli Anda dengan pencahayaan dan komposisi estetik pilihan.
                    </p>
                  </>
                ) : (
                  <>
                    <div className="w-16 h-16 rounded-2xl bg-[#1F0E15] border border-[#381621] flex items-center justify-center">
                      <Palette className="w-7 h-7 text-[#D4AF37]" />
                    </div>
                    <h3 className="font-display text-2xl font-bold text-[#FCF5DC]">
                      Laboratorium Foto Produk
                    </h3>
                    <p className="text-sm text-[#B8A59E] leading-relaxed">
                      Unggah foto produk mentah Anda, pilih latar dan pencahayaan studio untuk
                      menghasilkan foto katalog profesional.
                    </p>
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductPhotoDesigner;