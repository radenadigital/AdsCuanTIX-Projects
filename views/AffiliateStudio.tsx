import React, { useState, useEffect } from 'react';
import {
  Loader2,
  Sparkles,
  Monitor,
  Clock,
  Zap,
  Tag,
  Palette,
  Layers,
  Check,
  Package,
  Clapperboard,
  Video,
  Image as ImageIcon,
  Mic2,
  Volume2,
  ArrowRight,
  Rocket,
  User,
  Edit3,
  Type,
  ShoppingBag,
  ExternalLink,
  Download,
} from 'lucide-react';
import {
  generateVideoPrompt,
  generateAdImage,
  generateAudio,
  editAdImage,
} from '../services/geminiService';
import {
  StudioInputField,
  StudioTextAreaField,
  StudioSelectField,
  StudioImageUpload,
  ToastContainer,
  useToast,
} from '../components/StudioUI';

const AffiliateStudio: React.FC = () => {
  const { toasts, showToast, dismissToast } = useToast();
  const [loading, setLoading] = useState(false);
  const [output, setOutput] = useState<any>(null);
  const [sceneVisuals, setSceneVisuals] = useState<Record<number, string>>({});
  const [sceneAudios, setSceneAudios] = useState<Record<number, string>>({});
  const [editPrompts, setEditPrompts] = useState<Record<number, string>>({});
  const [visualizingScene, setVisualizingScene] = useState<number | null>(null);
  const [voicingScene, setVoicingScene] = useState<number | null>(null);
  const [editingVisual, setEditingVisual] = useState<number | null>(null);

  const [productImage, setProductImage] = useState<string | null>(null);
  const [modelImage, setModelImage] = useState<string | null>(null);
  const [showVideoOptions, setShowVideoOptions] = useState(false);

  const sceneOptions = Array.from({ length: 10 }, (_, i) => ({
    id: (i + 1).toString(),
    name: `${i + 1} Adegan`,
  }));
  const voiceOptions = [
    { id: 'Kore', name: 'Kore (Wanita - Energetik)' },
    { id: 'Zephyr', name: 'Zephyr (Wanita - Lembut)' },
    { id: 'Puck', name: 'Puck (Pria - Ceria)' },
    { id: 'Charon', name: 'Charon (Pria - Wibawa)' },
  ];

  const videoModelOptions = [
    { id: 'Review', name: 'Review Produk' },
    { id: 'In Use', name: 'Penggunaan Produk (In Use)' },
    { id: 'Unboxing', name: 'Unboxing' },
    { id: 'Comparison', name: 'Perbandingan (Comparison)' },
    { id: 'Problem/Solution', name: 'Masalah & Solusi' },
  ];

  const [formData, setFormData] = useState({
    brandName: '',
    productFeatures: '',
    background: 'Meja kerja estetik dengan rak buku kayu',
    colorPalette: 'Hangat amber dan abu-abu arang',
    videoModel: 'Review',
    aspectRatio: '9:16',
    numberOfScenes: '3',
    voiceName: 'Kore',
  });

  const [sceneInputs, setSceneInputs] = useState<string[]>([]);

  useEffect(() => {
    const count = parseInt(formData.numberOfScenes, 10);
    setSceneInputs(new Array(count).fill(''));
  }, [formData.numberOfScenes]);

  const handleSceneInputChange = (idx: number, val: string) => {
    const newInputs = [...sceneInputs];
    newInputs[idx] = val;
    setSceneInputs(newInputs);
  };

  const handleGenerate = async () => {
    if (!formData.brandName.trim()) {
      showToast('Nama Brand wajib diisi.', 'error');
      return;
    }
    setLoading(true);
    setOutput(null);
    setShowVideoOptions(false);
    setSceneVisuals({});
    setSceneAudios({});
    try {
      const res = await generateVideoPrompt({
        ...formData,
        productImage,
        modelImage,
        sceneInputs,
        isAffiliate: true,
      });
      setOutput(JSON.parse(res));
    } catch (err) {
      console.error(err);
      showToast(err instanceof Error && err.message ? err.message : 'Gagal memproses storyboard Affiliate.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleVisualizeScene = async (scene: any, idx: number) => {
    const sceneId = scene.sceneNumber || idx + 1;
    setVisualizingScene(sceneId);
    try {
      const result = await generateAdImage({
        brandName: formData.brandName,
        fullDescription: `PHOTOREALISTIC HIGH-END COMMERCIAL PHOTOGRAPHY. ${scene.technicalPrompt}. The creator/model must be naturally holding or interacting with the ${formData.brandName} product. BACKGROUND: ${formData.background}. COLOR PALETTE: ${formData.colorPalette}. Ensure seamless lighting and shadows between the person and the product. COMPULSORY: Max 8s audio sync. STRICTLY NO TEXT, NO WRITING, NO CAPTIONS, NO LOGOS ON THE IMAGE. 8k resolution, cinematic lighting, highly detailed skin textures and product materials.`,
        adSize: formData.aspectRatio,
        image: productImage,
        creatorImage: modelImage,
      });
      if (result) setSceneVisuals((prev) => ({ ...prev, [sceneId]: result }));
    } catch (err) {
      console.error(err);
      showToast(err instanceof Error && err.message ? err.message : 'Gagal merender visual adegan.', 'error');
    } finally {
      setVisualizingScene(null);
    }
  };

  const handleEditSceneVisual = async (sceneId: number) => {
    const currentUrl = sceneVisuals[sceneId];
    const editPrompt = editPrompts[sceneId] || '';
    if (!currentUrl || !editPrompt.trim()) return;
    setEditingVisual(sceneId);
    try {
      const result = await editAdImage(currentUrl, editPrompt, formData.aspectRatio);
      if (result) {
        setSceneVisuals((prev) => ({ ...prev, [sceneId]: result }));
        setEditPrompts((prev) => ({ ...prev, [sceneId]: '' }));
        showToast(`Visual Adegan ${sceneId} berhasil diperbarui.`, 'success');
      }
    } catch (err) {
      console.error(err);
      showToast(err instanceof Error && err.message ? err.message : 'Gagal mengedit visual.', 'error');
    } finally {
      setEditingVisual(null);
    }
  };

  const handleGenerateAudioForScene = async (scene: any, idx: number) => {
    const sceneId = scene.sceneNumber || idx + 1;
    setVoicingScene(sceneId);
    try {
      const audioUrl = await generateAudio(scene.audioNarration, formData.voiceName);
      setSceneAudios((prev) => ({ ...prev, [sceneId]: audioUrl }));
    } catch (err) {
      console.error(err);
      showToast(err instanceof Error && err.message ? err.message : 'Gagal memproses suara AI.', 'error');
    } finally {
      setVoicingScene(null);
    }
  };

  const handleUpdateSceneData = (idx: number, field: string, value: string) => {
    const newScenes = [...output.scenes];
    newScenes[idx] = { ...newScenes[idx], [field]: value };
    setOutput({ ...output, scenes: newScenes });
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pb-16 text-left">
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />

      <div className="lg:col-span-4">
        <div className="bg-[#160A0F] p-6 sm:p-7 rounded-2xl border border-[#381621] space-y-6">
          <div className="flex items-center gap-4 border-b border-[#2C111A] pb-5">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#B38B22] to-[#78590E] border border-[#F3D06B]/40 flex items-center justify-center shrink-0">
              <ShoppingBag className="w-6 h-6 text-[#1A080D]" />
            </div>
            <div>
              <h2 className="font-display text-xl font-bold text-[#FCF5DC]">Affiliate Studio</h2>
              <p className="text-xs text-[#B8A59E] mt-0.5">Produksi Video Affiliate Konversi</p>
            </div>
          </div>

          <div className="space-y-5">
            <StudioInputField
              label="Nama Brand"
              name="brandName"
              value={formData.brandName}
              onChange={(e) => setFormData({ ...formData, brandName: e.target.value })}
              placeholder="Lumina Desk Lamp Smart LED"
              icon={Tag}
            />
            <StudioInputField
              label="Latar Belakang"
              name="background"
              value={formData.background}
              onChange={(e) => setFormData({ ...formData, background: e.target.value })}
              placeholder="Meja kerja estetik dengan rak buku kayu"
              icon={Palette}
            />
            <StudioInputField
              label="Palet Warna"
              name="colorPalette"
              value={formData.colorPalette}
              onChange={(e) => setFormData({ ...formData, colorPalette: e.target.value })}
              placeholder="Hangat amber dan abu-abu arang"
              icon={Palette}
            />
            <StudioSelectField
              label="Model Video Affiliate"
              name="videoModel"
              value={formData.videoModel}
              onChange={(e) => setFormData({ ...formData, videoModel: e.target.value })}
              options={videoModelOptions}
              icon={Clapperboard}
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <StudioSelectField
                label="Suara AI"
                name="voiceName"
                value={formData.voiceName}
                onChange={(e) => setFormData({ ...formData, voiceName: e.target.value })}
                options={voiceOptions}
                icon={Mic2}
              />
              <StudioSelectField
                label="Rasio Video"
                name="aspectRatio"
                value={formData.aspectRatio}
                onChange={(e) => setFormData({ ...formData, aspectRatio: e.target.value })}
                options={['9:16', '16:9']}
                icon={Monitor}
              />
            </div>

            <StudioSelectField
              label="Jumlah Adegan"
              name="numberOfScenes"
              value={formData.numberOfScenes}
              onChange={(e) => setFormData({ ...formData, numberOfScenes: e.target.value })}
              options={sceneOptions}
              icon={Layers}
            />

            <div className="space-y-3 p-4 bg-[#10060A] rounded-xl border border-[#2C111A]">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#D4AF37]">
                <Edit3 className="w-3.5 h-3.5" />
                <span>Detail Tema Per Adegan (Opsional)</span>
              </div>
              <div className="space-y-3 max-h-60 overflow-y-auto custom-scrollbar pr-1">
                {sceneInputs.map((input, idx) => (
                  <div key={idx} className="space-y-1">
                    <label className="text-[11px] font-medium text-[#B8A59E]">
                      Adegan {idx + 1}
                    </label>
                    <input
                      type="text"
                      value={input}
                      onChange={(e) => handleSceneInputChange(idx, e.target.value)}
                      placeholder="Contoh: Demo sentuh sensor untuk ubah 3 suhu warna lampu..."
                      className="w-full px-3 py-2 rounded-lg border border-[#451D2A] bg-[#0B0507] text-xs text-[#F6EFE6] placeholder:text-[#6E5650] outline-none focus:border-[#D4AF37]"
                    />
                  </div>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <StudioImageUpload
                label="Produk"
                subLabel="Aset Produk"
                image={productImage}
                onUpload={setProductImage}
                onClear={() => setProductImage(null)}
                icon={Package}
              />
              <StudioImageUpload
                label="Affiliator"
                subLabel="Wajah Model"
                image={modelImage}
                onUpload={setModelImage}
                onClear={() => setModelImage(null)}
                icon={User}
              />
            </div>

            <StudioTextAreaField
              label="Fitur Utama"
              name="productFeatures"
              value={formData.productFeatures}
              onChange={(e) => setFormData({ ...formData, productFeatures: e.target.value })}
              placeholder="Cahaya anti-silau, pengisi daya nirkabel 15W, lengan lipat fleksibel..."
              icon={Sparkles}
              rows={3}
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
                <ShoppingBag className="w-5 h-5 text-[#F3D06B]" />
              )}
              <span>{loading ? 'Menyusun Storyboard...' : 'Buat Storyboard Affiliate'}</span>
            </button>
          </div>
        </div>
      </div>

      <div className="lg:col-span-8">
        <div className="bg-[#160A0F] rounded-2xl border border-[#381621] min-h-[540px] lg:min-h-[780px] flex flex-col overflow-hidden lg:sticky lg:top-24">
          <div className="px-6 py-4 border-b border-[#2C111A] flex justify-between items-center bg-[#10060A]">
            <div className="flex items-center gap-2 text-xs font-medium text-[#B8A59E]">
              <span className="text-[#D4AF37] font-semibold">Storyboard Affiliate</span>
              <span aria-hidden="true">·</span>
              <span>
                {formData.videoModel} · {formData.aspectRatio}
              </span>
            </div>
          </div>

          <div className="flex-1 p-6 sm:p-8 overflow-y-auto custom-scrollbar">
            {output ? (
              <div className="space-y-8 pb-8">
                <div className="bg-[#1F0E15] border border-[#D4AF37]/25 p-5 rounded-xl">
                  <p className="text-xs font-semibold text-[#D4AF37] mb-1">Arahan Gaya Utama</p>
                  <p className="text-base sm:text-lg font-semibold text-[#FCF5DC]">
                    &ldquo;{output.masterCreativeStyle}&rdquo;
                  </p>
                </div>

                <div className="space-y-6">
                  {output.scenes?.map((scene: any, idx: number) => {
                    const sceneId = scene.sceneNumber || idx + 1;
                    return (
                      <div
                        key={idx}
                        className="bg-[#10060A] border border-[#381621] rounded-2xl p-6 space-y-6"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#2C111A] pb-4">
                          <div className="flex items-center gap-4">
                            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#B38B22] to-[#78590E] text-[#1A080D] flex items-center justify-center font-mono tabular-nums font-bold text-base">
                              {sceneId}
                            </div>
                            <div>
                              <h3 className="font-display font-bold text-[#FCF5DC] text-lg">
                                Adegan {sceneId}
                              </h3>
                              <p className="text-xs text-emerald-400 flex items-center gap-1.5 font-mono tabular-nums">
                                <Clock className="w-3.5 h-3.5" />
                                <span>Maks 8 detik</span>
                              </p>
                            </div>
                          </div>

                          <div className="flex flex-wrap gap-2">
                            <button
                              type="button"
                              onClick={() => handleVisualizeScene(scene, idx)}
                              disabled={visualizingScene === sceneId}
                              className="min-h-[36px] px-3.5 py-1.5 bg-[#1F0E15] hover:bg-[#881337] text-[#FCF5DC] rounded-lg border border-[#D4AF37]/30 transition-colors flex items-center gap-1.5 font-semibold text-xs"
                            >
                              {visualizingScene === sceneId ? (
                                <Loader2 className="w-3.5 h-3.5 animate-spin text-[#F3D06B]" />
                              ) : (
                                <ImageIcon className="w-3.5 h-3.5 text-[#D4AF37]" />
                              )}
                              <span>Render Visual</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => handleGenerateAudioForScene(scene, idx)}
                              disabled={voicingScene === sceneId}
                              className="min-h-[36px] px-3.5 py-1.5 bg-[#1F0E15] hover:bg-emerald-700 text-[#FCF5DC] rounded-lg border border-emerald-500/30 transition-colors flex items-center gap-1.5 font-semibold text-xs"
                            >
                              {voicingScene === sceneId ? (
                                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                              ) : (
                                <Mic2 className="w-3.5 h-3.5 text-emerald-400" />
                              )}
                              <span>Suara AI</span>
                            </button>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                          <div className="lg:col-span-4 space-y-3">
                            <div
                              className={`bg-black/50 rounded-xl border border-[#2C111A] overflow-hidden relative ${
                                formData.aspectRatio === '9:16' ? 'aspect-[9/16]' : 'aspect-[16/9]'
                              }`}
                            >
                              {sceneVisuals[sceneId] ? (
                                <>
                                  <img
                                    src={sceneVisuals[sceneId]}
                                    referrerPolicy="no-referrer"
                                    className="w-full h-full object-cover"
                                    alt={`Adegan ${sceneId}`}
                                  />
                                  <button
                                    type="button"
                                    aria-label="Unduh visual"
                                    onClick={() => {
                                      const l = document.createElement('a');
                                      l.href = sceneVisuals[sceneId];
                                      l.download = `adscuantix-affiliate-${sceneId}.png`;
                                      l.click();
                                    }}
                                    className="absolute bottom-3 right-3 p-2 bg-[#10060A]/85 hover:bg-[#881337] text-[#FCF5DC] rounded-xl border border-[#D4AF37]/30 transition-colors"
                                  >
                                    <Download className="w-4 h-4 text-[#F3D06B]" />
                                  </button>
                                </>
                              ) : (
                                <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-4 text-[#8A716A]">
                                  <ImageIcon className="w-8 h-8 mb-2" />
                                  <p className="text-xs font-medium">Siap dirender</p>
                                </div>
                              )}
                              {(visualizingScene === sceneId || editingVisual === sceneId) && (
                                <div className="absolute inset-0 bg-black/75 backdrop-blur-sm flex flex-col items-center justify-center gap-2">
                                  <Loader2 className="w-7 h-7 text-[#D4AF37] animate-spin" />
                                  <span className="text-xs font-semibold text-[#FCF5DC]">
                                    Memproses...
                                  </span>
                                </div>
                              )}
                            </div>

                            {sceneVisuals[sceneId] && (
                              <div className="space-y-1.5">
                                <div className="flex items-center gap-1.5 text-xs font-semibold text-[#D4AF37]">
                                  <Edit3 className="w-3.5 h-3.5" />
                                  <span>Edit Visual Adegan</span>
                                </div>
                                <div className="flex gap-2">
                                  <input
                                    type="text"
                                    value={editPrompts[sceneId] || ''}
                                    onChange={(e) =>
                                      setEditPrompts((prev) => ({
                                        ...prev,
                                        [sceneId]: e.target.value,
                                      }))
                                    }
                                    placeholder="Ganti latar jadi kamar tidur malam yang nyaman..."
                                    onKeyDown={(e) => {
                                      if (e.key === 'Enter') handleEditSceneVisual(sceneId);
                                    }}
                                    className="flex-1 bg-[#0B0507] border border-[#451D2A] rounded-lg px-3 py-2 text-xs text-[#F6EFE6] outline-none focus:border-[#D4AF37]"
                                  />
                                  <button
                                    type="button"
                                    aria-label="Terapkan edit"
                                    onClick={() => handleEditSceneVisual(sceneId)}
                                    className="px-3 bg-[#881337] hover:bg-[#9E1942] rounded-lg transition-colors"
                                  >
                                    <Check className="w-4 h-4 text-[#F3D06B]" />
                                  </button>
                                </div>
                              </div>
                            )}
                          </div>

                          <div className="lg:col-span-8 space-y-5">
                            <div className="space-y-2">
                              <div className="flex items-center gap-2 text-emerald-400 text-xs font-semibold">
                                <Type className="w-3.5 h-3.5" />
                                <span>Naskah Suara (Maks 8 Detik)</span>
                              </div>
                              <textarea
                                value={scene.audioNarration}
                                onChange={(e) =>
                                  handleUpdateSceneData(idx, 'audioNarration', e.target.value)
                                }
                                className="w-full bg-[#160A0F] border border-[#2C111A] rounded-xl p-4 text-sm sm:text-base font-semibold text-[#FCF5DC] leading-relaxed outline-none focus:border-[#D4AF37] resize-none"
                                rows={3}
                              />
                              {sceneAudios[sceneId] && (
                                <div className="flex items-center gap-3 bg-[#160A0F] p-3 rounded-xl border border-emerald-500/25">
                                  <Volume2 className="w-4 h-4 text-emerald-400 shrink-0" />
                                  <audio
                                    src={sceneAudios[sceneId]}
                                    controls
                                    className="h-8 flex-1"
                                  />
                                </div>
                              )}
                            </div>

                            <div className="space-y-2">
                              <div className="flex items-center gap-2 text-[#D4AF37] text-xs font-semibold">
                                <Zap className="w-3.5 h-3.5" />
                                <span>Instruksi Teknis Video (AV Sync)</span>
                              </div>
                              <textarea
                                value={scene.technicalPrompt}
                                onChange={(e) =>
                                  handleUpdateSceneData(idx, 'technicalPrompt', e.target.value)
                                }
                                className="w-full bg-[#0B0507] border border-[#2C111A] rounded-xl p-4 font-mono text-xs text-[#E6DAD3] leading-relaxed outline-none focus:border-[#D4AF37] resize-none"
                                rows={4}
                              />
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="pt-6 border-t border-[#2C111A] flex flex-col items-center">
                  {!showVideoOptions ? (
                    <button
                      type="button"
                      onClick={() => setShowVideoOptions(true)}
                      className="min-h-[48px] bg-gradient-to-r from-[#D4AF37] to-[#B38B22] hover:from-[#F3D06B] hover:to-[#D4AF37] text-[#1A080D] px-7 py-3 rounded-xl font-bold text-sm flex items-center gap-3 transition-colors"
                    >
                      <Video className="w-4 h-4" />
                      <span>Finalisasi &amp; Produksi Video Affiliate</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  ) : (
                    <div className="w-full bg-[#10060A] rounded-2xl border border-[#D4AF37]/30 p-6 space-y-5">
                      <div className="text-center space-y-1">
                        <h4 className="font-display text-lg font-bold text-[#FCF5DC]">
                          Render Video dengan Engine AI
                        </h4>
                        <p className="text-xs text-[#B8A59E]">
                          Salin instruksi sinkronisasi adegan di atas ke salah satu platform berikut
                        </p>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <a
                          href="https://www.meta.ai"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="bg-[#160A0F] p-5 rounded-xl border border-[#381621] hover:border-[#D4AF37]/50 transition-colors flex items-center justify-between gap-3"
                        >
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-[#881337] rounded-lg flex items-center justify-center">
                              <Zap className="w-5 h-5 text-[#F3D06B]" />
                            </div>
                            <span className="font-display font-bold text-[#FCF5DC]">Meta AI</span>
                          </div>
                          <ExternalLink className="w-4 h-4 text-[#B8A59E]" />
                        </a>
                        <a
                          href="https://flow.ai"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="bg-[#160A0F] p-5 rounded-xl border border-[#381621] hover:border-[#D4AF37]/50 transition-colors flex items-center justify-between gap-3"
                        >
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-[#B38B22] rounded-lg flex items-center justify-center">
                              <Rocket className="w-5 h-5 text-[#1A080D]" />
                            </div>
                            <span className="font-display font-bold text-[#FCF5DC]">Flow AI</span>
                          </div>
                          <ExternalLink className="w-4 h-4 text-[#B8A59E]" />
                        </a>
                        <a
                          href="https://grok.com"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="bg-[#160A0F] p-5 rounded-xl border border-[#381621] hover:border-[#D4AF37]/50 transition-colors flex items-center justify-between gap-3"
                        >
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-[#FCF5DC] rounded-lg flex items-center justify-center">
                              <span className="font-display text-lg font-extrabold text-[#1A080D]">
                                /
                              </span>
                            </div>
                            <span className="font-display font-bold text-[#FCF5DC]">Grok</span>
                          </div>
                          <ExternalLink className="w-4 h-4 text-[#B8A59E]" />
                        </a>
                      </div>
                      <button
                        type="button"
                        onClick={() => setShowVideoOptions(false)}
                        className="text-xs font-semibold text-[#B8A59E] hover:text-[#FCF5DC] block mx-auto"
                      >
                        Kembali ke Storyboard
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="h-full min-h-[420px] flex flex-col items-center justify-center text-center py-12 px-4">
                {loading ? (
                  <div className="flex flex-col items-center space-y-4">
                    <Loader2 className="w-10 h-10 text-[#D4AF37] animate-spin" />
                    <h3 className="font-display text-xl font-bold text-[#FCF5DC]">
                      Menyusun Storyboard Affiliate
                    </h3>
                    <p className="text-sm text-[#B8A59E] max-w-sm leading-relaxed">
                      Merangkai skrip ulasan produk persuasif dengan ajakan pembelian yang kuat.
                    </p>
                  </div>
                ) : (
                  <div className="flex flex-col items-center space-y-4 max-w-md">
                    <div className="w-16 h-16 rounded-2xl bg-[#1F0E15] border border-[#381621] flex items-center justify-center">
                      <ShoppingBag className="w-7 h-7 text-[#D4AF37]" />
                    </div>
                    <h3 className="font-display text-2xl font-bold text-[#FCF5DC]">
                      Kanvas Affiliate Siap
                    </h3>
                    <p className="text-sm text-[#B8A59E] leading-relaxed">
                      Pilih model video dan jumlah adegan di sebelah kiri untuk membuat storyboard
                      affiliate yang menarik klik.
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

export default AffiliateStudio;
