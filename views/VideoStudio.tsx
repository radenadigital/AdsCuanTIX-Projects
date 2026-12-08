import React, { useState } from 'react';
import {
  Loader2,
  Sparkles,
  Clock,
  MessageSquare,
  Zap,
  Tag,
  Clapperboard,
  Target,
  Copy,
  Check,
} from 'lucide-react';
import { generateVideoScript } from '../services/geminiService';
import {
  StudioInputField,
  StudioTextAreaField,
  StudioSelectField,
  ToastContainer,
  useToast,
} from '../components/StudioUI';

const VideoStudio: React.FC = () => {
  const { toasts, showToast, dismissToast } = useToast();
  const [loading, setLoading] = useState(false);
  const [output, setOutput] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const [scriptData, setScriptData] = useState({
    brandName: '',
    goal: 'Awareness',
    problem: '',
    solution: '',
    targetAudience: '',
    promo: '',
    duration: '15 Detik',
    style: 'Monolog',
    tone: 'Inspiratif',
    platform: 'TikTok',
  });

  const handleGenerateScript = async () => {
    if (!scriptData.brandName.trim()) {
      showToast('Nama Brand wajib diisi.', 'error');
      return;
    }
    setLoading(true);
    setOutput(null);
    try {
      const res = await generateVideoScript(scriptData);
      setOutput(res || '');
    } catch (err) {
      console.error(err);
      const msg = err instanceof Error && err.message ? err.message : 'Gagal menghasilkan naskah video.';
      setOutput(msg);
      showToast(msg, 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = () => {
    if (!output) return;
    navigator.clipboard.writeText(output);
    setCopied(true);
    showToast('Naskah video berhasil disalin.', 'success');
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pb-16 text-left">
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />

      <div className="lg:col-span-4">
        <div className="bg-[#160A0F] p-6 sm:p-7 rounded-2xl border border-[#381621] space-y-6">
          <div className="flex items-center gap-4 border-b border-[#2C111A] pb-5">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#981B3B] to-[#580C21] border border-[#D4AF37]/35 flex items-center justify-center shrink-0">
              <Clapperboard className="w-6 h-6 text-[#F3D06B]" />
            </div>
            <div>
              <h2 className="font-display text-xl font-bold text-[#FCF5DC]">Studio Naskah Video</h2>
              <p className="text-xs text-[#B8A59E] mt-0.5">Penyusun Skrip Iklan Pendek</p>
            </div>
          </div>

          <div className="space-y-5">
            <StudioInputField
              label="Nama Brand"
              name="brandName"
              value={scriptData.brandName}
              onChange={(e) => setScriptData({ ...scriptData, brandName: e.target.value })}
              placeholder="UjiMatcha Ceremonial Blend"
              icon={Tag}
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <StudioSelectField
                label="Tujuan"
                name="goal"
                value={scriptData.goal}
                onChange={(e) => setScriptData({ ...scriptData, goal: e.target.value })}
                options={['Awareness', 'Conversion', 'Retargeting']}
                icon={Target}
              />
              <StudioSelectField
                label="Durasi"
                name="duration"
                value={scriptData.duration}
                onChange={(e) => setScriptData({ ...scriptData, duration: e.target.value })}
                options={['15 Detik', '30 Detik', '60 Detik']}
                icon={Clock}
              />
            </div>

            <StudioTextAreaField
              label="Masalah Utama"
              name="problem"
              value={scriptData.problem}
              onChange={(e) => setScriptData({ ...scriptData, problem: e.target.value })}
              placeholder="Sering merasa gelisah atau asam lambung naik setelah minum kopi pekat..."
              icon={MessageSquare}
              rows={3}
            />

            <StudioTextAreaField
              label="Solusi Produk"
              name="solution"
              value={scriptData.solution}
              onChange={(e) => setScriptData({ ...scriptData, solution: e.target.value })}
              placeholder="Matcha grade seremonial kaya L-theanine untuk fokus tenang sepanjang hari..."
              icon={Zap}
              rows={3}
            />

            <button
              type="button"
              onClick={handleGenerateScript}
              disabled={loading}
              className="w-full min-h-[48px] bg-gradient-to-r from-[#981B3B] to-[#6B0F2B] hover:from-[#B52447] hover:to-[#881337] text-[#FCF5DC] py-3.5 px-6 rounded-xl font-bold text-sm border border-[#D4AF37]/40 transition-colors duration-150 flex items-center justify-center gap-3 shadow-lg shadow-[#881337]/25 disabled:opacity-50"
            >
              {loading ? (
                <Loader2 className="w-5 h-5 animate-spin text-[#F3D06B]" />
              ) : (
                <Sparkles className="w-5 h-5 text-[#F3D06B]" />
              )}
              <span>{loading ? 'Menyusun Naskah...' : 'Hasilkan Draft Naskah'}</span>
            </button>
          </div>
        </div>
      </div>

      <div className="lg:col-span-8">
        <div className="bg-[#160A0F] rounded-2xl border border-[#381621] min-h-[540px] lg:min-h-[780px] flex flex-col overflow-hidden lg:sticky lg:top-24">
          <div className="px-6 py-4 border-b border-[#2C111A] flex justify-between items-center bg-[#10060A]">
            <div className="flex items-center gap-2 text-xs font-medium text-[#B8A59E]">
              <span className="text-[#D4AF37] font-semibold">Drafting Naskah</span>
              <span aria-hidden="true">·</span>
              <span>
                {scriptData.duration} · {scriptData.goal}
              </span>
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
                <span>{copied ? 'Tersalin' : 'Salin Naskah'}</span>
              </button>
            )}
          </div>

          <div className="flex-1 p-6 sm:p-8 overflow-y-auto custom-scrollbar">
            {output ? (
              <div className="whitespace-pre-wrap text-sm sm:text-base text-[#E6DAD3] leading-relaxed">
                {output}
              </div>
            ) : (
              <div className="h-full min-h-[420px] flex flex-col items-center justify-center text-center py-12 px-4">
                {loading ? (
                  <div className="flex flex-col items-center space-y-4">
                    <Loader2 className="w-10 h-10 text-[#D4AF37] animate-spin" />
                    <h3 className="font-display text-xl font-bold text-[#FCF5DC]">
                      Menulis Naskah Video
                    </h3>
                    <p className="text-sm text-[#B8A59E] max-w-sm leading-relaxed">
                      Menyusun hook 3 detik pertama, isi penyampaian, dan ajakan bertindak.
                    </p>
                  </div>
                ) : (
                  <div className="flex flex-col items-center space-y-4 max-w-md">
                    <div className="w-16 h-16 rounded-2xl bg-[#1F0E15] border border-[#381621] flex items-center justify-center">
                      <Clapperboard className="w-7 h-7 text-[#D4AF37]" />
                    </div>
                    <h3 className="font-display text-2xl font-bold text-[#FCF5DC]">
                      Menunggu Arahan Naskah
                    </h3>
                    <p className="text-sm text-[#B8A59E] leading-relaxed">
                      Isi detail brand dan masalah audiens di sebelah kiri untuk menyusun draf
                      naskah video iklan.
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

export default VideoStudio;
