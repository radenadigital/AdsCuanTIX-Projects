import React, { useState } from 'react';
import {
  Loader2,
  Sparkles,
  Monitor,
  Clock,
  MessageSquare,
  Zap,
  Tag,
  Palette,
  Eye,
  Layers,
  Check,
  Package,
  Star,
  Video,
  Image as ImageIcon,
  Download,
  Mic2,
  Volume2,
  ArrowRight,
  Rocket,
  ExternalLink,
  Terminal,
} from 'lucide-react';
import { generateVideoPrompt, generateAdImage, generateAudio } from '../services/geminiService';
import {
  StudioInputField,
  StudioTextAreaField,
  StudioSelectField,
  StudioImageUpload,
  ToastContainer,
  useToast,
} from '../components/StudioUI';

const VisionDesigner: React.FC = () => {
  const { toasts, showToast, dismissToast } = useToast();
  const [loading, setLoading] = useState(false);
  const [output, setOutput] = useState<any>(null);
  const [sceneVisuals, setSceneVisuals] = useState<Record<number, string>>({});
  const [sceneAudios, setSceneAudios] = useState<Record<number, string>>({});
  const [visualizingScene, setVisualizingScene] = useState<number | null>(null);
  const [voicingScene, setVoicingScene] = useState<number | null>(null);
  const [productImage, setProductImage] = useState<string | null>(null);
  const [copiedSceneId, setCopiedSceneId] = useState<number | null>(null);
  const [showVideoOptions, setShowVideoOptions] = useState(false);

  const sceneOptions = Array.from({ length: 10 }, (_, i) => ({
    id: (i + 1).toString(),
    name: `${i + 1} Adegan`,
  }));

  const [formData, setFormData] = useState({
    brandName: '',
    detailedDescription: '',
    style: 'Cinematic',
    aspectRatio: '9:16',
    numberOfScenes: '3',
    voiceName: 'Kore',
  });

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
      const res = await generateVideoPrompt({ ...formData, productImage });
      setOutput(JSON.parse(res));
    } catch (err) {
      console.error(err);
      showToast(err instanceof Error && err.message ? err.message : 'Gagal menghasilkan blueprint vision.', 'error');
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
        fullDescription: scene.technicalPrompt,
        adSize: formData.aspectRatio,
        image: productImage,
      });
      if (result) setSceneVisuals((prev) => ({ ...prev, [sceneId]: result }));
    } catch (err) {
      console.error(err);
      showToast(err instanceof Error && err.message ? err.message : 'Gagal merender adegan.', 'error');
    } finally {
      setVisualizingScene(null);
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

  const handleCopyPrompt = (sceneId: number, scene: any) => {
    const text = JSON.stringify(
      {
        scene: sceneId,
        prompt: scene.technicalPrompt,
        duration: scene.duration,
        camera: scene.cameraAngle,
      },
      null,
      2
    );
    navigator.clipboard.writeText(text);
    setCopiedSceneId(sceneId);
    showToast(`Prompt Adegan ${sceneId} disalin.`, 'success');
    setTimeout(() => setCopiedSceneId(null), 2000);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pb-16 text-left">
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />

      <div className="lg:col-span-4">
        <div className="bg-[#160A0F] p-6 sm:p-7 rounded-2xl border border-[#381621] space-y-6">
          <div className="flex items-center gap-4 border-b border-[#2C111A] pb-5">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#981B3B] to-[#580C21] border border-[#D4AF37]/35 flex items-center justify-center shrink-0">
              <Eye className="w-6 h-6 text-[#F3D06B]" />
            </div>
            <div>
              <h2 className="font-display text-xl font-bold text-[#FCF5DC]">Vision Designer</h2>
              <p className="text-xs text-[#B8A59E] mt-0.5">Storyboard Sinematik &amp; JSON</p>
            </div>
          </div>

          <div className="space-y-5">
            <StudioInputField
              label="Nama Brand"
              name="brandName"
              value={formData.brandName}
              onChange={(e) => setFormData({ ...formData, brandName: e.target.value })}
              placeholder="Kala Horology Chronograph"
              icon={Tag}
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <StudioSelectField
                label="Gaya Visual"
                name="style"
                value={formData.style}
                onChange={(e) => setFormData({ ...formData, style: e.target.value })}
                options={['Cinematic', 'Luxe', 'Minimalist']}
                icon={Palette}
              />
              <StudioSelectField
                label="Rasio"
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

            <StudioImageUpload
              label="Aset Produk"
              subLabel="Visual produk utama"
              image={productImage}
              onUpload={setProductImage}
              onClear={() => setProductImage(null)}
              icon={Package}
            />

            <StudioTextAreaField
              label="Deskripsi Visi"
              name="detailedDescription"
              value={formData.detailedDescription}
              onChange={(e) => setFormData({ ...formData, detailedDescription: e.target.value })}
              placeholder="Close-up makro gerakan jarum jam mekanik di atas meja kayu gelap dengan sorotan cahaya emas..."
              icon={Sparkles}
              rows={4}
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
              <span>{loading ? 'Menyusun Storyboard...' : 'Buat Blueprint Vision'}</span>
            </button>
          </div>
        </div>
      </div>

      <div className="lg:col-span-8">
        <div className="bg-[#160A0F] rounded-2xl border border-[#381621] min-h-[540px] lg:min-h-[780px] flex flex-col overflow-hidden lg:sticky lg:top-24">
          <div className="px-6 py-4 border-b border-[#2C111A] flex justify-between items-center bg-[#10060A]">
            <div className="flex items-center gap-2 text-xs font-medium text-[#B8A59E]">
              <span className="text-[#D4AF37] font-semibold">Storyboard Sinematik</span>
              <span aria-hidden="true">·</span>
              <span>
                {formData.style} · {formData.aspectRatio}
              </span>
            </div>
          </div>

          <div className="flex-1 p-6 sm:p-8 overflow-y-auto custom-scrollbar">
            {output ? (
              <div className="space-y-8 pb-8">
                <div className="bg-[#1F0E15] border border-[#D4AF37]/25 p-5 rounded-xl space-y-1.5">
                  <div className="flex items-center gap-2 text-[#F3D06B] text-xs font-semibold">
                    <Star className="w-3.5 h-3.5 fill-current" />
                    <span>Konsep Utama</span>
                  </div>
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
                            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#981B3B] to-[#580C21] border border-[#D4AF37]/35 text-[#F3D06B] flex items-center justify-center font-mono tabular-nums font-bold text-base">
                              {sceneId}
                            </div>
                            <div>
                              <h3 className="font-display font-bold text-[#FCF5DC] text-lg">
                                Adegan {sceneId}
                              </h3>
                              <p className="text-xs text-[#B8A59E] flex items-center gap-1.5 font-mono tabular-nums">
                                <Clock className="w-3.5 h-3.5 text-[#D4AF37]" />
                                <span>{scene.duration || '5'} detik</span>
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
                              <span>Suara Draft</span>
                            </button>
                            <button
                              type="button"
                              aria-label="Salin prompt adegan"
                              onClick={() => handleCopyPrompt(sceneId, scene)}
                              className="min-h-[36px] px-3 py-1.5 rounded-lg border border-[#381621] bg-[#160A0F] hover:border-[#D4AF37]/40 text-[#D6C5BC] transition-colors flex items-center gap-1.5 text-xs font-semibold"
                            >
                              {copiedSceneId === sceneId ? (
                                <Check className="w-3.5 h-3.5 text-emerald-400" />
                              ) : (
                                <Terminal className="w-3.5 h-3.5 text-[#D4AF37]" />
                              )}
                              <span>JSON</span>
                            </button>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                          <div className="lg:col-span-4">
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
                                    aria-label="Unduh visual adegan"
                                    onClick={() => {
                                      const l = document.createElement('a');
                                      l.href = sceneVisuals[sceneId];
                                      l.download = `adscuantix-vision-${sceneId}.png`;
                                      l.click();
                                    }}
                                    className="absolute bottom-3 right-3 p-2.5 bg-[#10060A]/85 hover:bg-[#881337] text-[#FCF5DC] rounded-xl border border-[#D4AF37]/30 transition-colors"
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
                              {visualizingScene === sceneId && (
                                <div className="absolute inset-0 bg-black/75 backdrop-blur-sm flex flex-col items-center justify-center gap-2">
                                  <Loader2 className="w-7 h-7 text-[#D4AF37] animate-spin" />
                                  <span className="text-xs font-semibold text-[#FCF5DC]">
                                    Merender...
                                  </span>
                                </div>
                              )}
                            </div>
                          </div>

                          <div className="lg:col-span-8 space-y-5">
                            <div className="space-y-2">
                              <div className="flex items-center gap-2 text-emerald-400 text-xs font-semibold">
                                <MessageSquare className="w-3.5 h-3.5" />
                                <span>Naskah Narasi</span>
                              </div>
                              <div className="p-4 bg-[#160A0F] rounded-xl border border-[#2C111A] space-y-3">
                                <p className="text-sm sm:text-base font-semibold text-[#FCF5DC] leading-relaxed">
                                  &ldquo;{scene.audioNarration}&rdquo;
                                </p>
                                {sceneAudios[sceneId] && (
                                  <div className="flex items-center gap-3 bg-[#10060A] p-2.5 rounded-xl border border-emerald-500/25">
                                    <Volume2 className="w-4 h-4 text-emerald-400 shrink-0" />
                                    <audio
                                      src={sceneAudios[sceneId]}
                                      controls
                                      className="h-8 flex-1"
                                    />
                                  </div>
                                )}
                              </div>
                            </div>

                            <div className="space-y-2">
                              <div className="flex items-center gap-2 text-[#D4AF37] text-xs font-semibold">
                                <Zap className="w-3.5 h-3.5" />
                                <span>Prompt Teknis Video</span>
                              </div>
                              <div className="p-4 bg-[#0B0507] rounded-xl border border-[#2C111A] font-mono text-xs text-[#E6DAD3] leading-relaxed max-h-40 overflow-y-auto custom-scrollbar">
                                {scene.technicalPrompt}
                              </div>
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
                      <span>Lanjut ke Produksi Video</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  ) : (
                    <div className="w-full bg-[#10060A] rounded-2xl border border-[#D4AF37]/30 p-6 space-y-5">
                      <div className="text-center space-y-1">
                        <h4 className="font-display text-lg font-bold text-[#FCF5DC]">
                          Pilih Engine Produksi Video
                        </h4>
                        <p className="text-xs text-[#B8A59E]">
                          Salin prompt adegan di atas untuk dirender di salah satu platform berikut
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
                      Merancang Storyboard Sinematik
                    </h3>
                    <p className="text-sm text-[#B8A59E] max-w-sm leading-relaxed">
                      Menyusun deskripsi adegan, narasi audio, dan sudut pengambilan kamera.
                    </p>
                  </div>
                ) : (
                  <div className="flex flex-col items-center space-y-4 max-w-md">
                    <div className="w-16 h-16 rounded-2xl bg-[#1F0E15] border border-[#381621] flex items-center justify-center">
                      <Eye className="w-7 h-7 text-[#D4AF37]" />
                    </div>
                    <h3 className="font-display text-2xl font-bold text-[#FCF5DC]">
                      Menunggu Visi Visual
                    </h3>
                    <p className="text-sm text-[#B8A59E] leading-relaxed">
                      Tentukan nama brand dan deskripsi konsep di sebelah kiri untuk membuat
                      rancangan storyboard sinematik.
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

export default VisionDesigner;
