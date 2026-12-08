import React, { useState, useRef, useEffect } from 'react';
import {
  Zap,
  Loader2,
  Upload,
  FileText,
  Activity,
  TrendingUp,
  Lightbulb,
  Search,
  FileStack,
  Trash2,
  ArrowUpRight,
  ArrowDownRight,
  ShieldAlert,
  Play,
  Calendar,
  BarChart4,
  Clock,
  Send,
  User as UserIcon,
  Bot,
} from 'lucide-react';
import { analyzePerformance, chatWithAnalyzer } from '../services/geminiService';
import { ToastContainer, useToast } from '../components/StudioUI';

interface FunnelData {
  stage: string;
  actualRate: number;
  rawValue: number;
  rawLabel: string;
  benchmark: number;
  label: string;
  unit: string;
  status: 'Good' | 'Warning' | 'Bad';
  insight: string;
  actionRequired: string;
}

interface CampaignFileData {
  id: string;
  fileName: string;
  campaigns: any[];
}

interface Message {
  role: 'user' | 'ai';
  content: string;
}

const ChatMessage: React.FC<{ msg: Message }> = ({ msg }) => {
  const isUser = msg.role === 'user';

  const formatContent = (content: string) => {
    return content.split('\n').map((line, i) => {
      const boldRegex = /\*\*(.*?)\*\*/g;
      const parts: React.ReactNode[] = [];
      let lastIndex = 0;
      let match;

      while ((match = boldRegex.exec(line)) !== null) {
        parts.push(line.substring(lastIndex, match.index));
        parts.push(
          <strong key={`${i}-${match.index}`} className="font-bold text-[#F3D06B]">
            {match[1]}
          </strong>
        );
        lastIndex = boldRegex.lastIndex;
      }
      parts.push(line.substring(lastIndex));

      if (line.trim().startsWith('•') || line.trim().startsWith('-') || line.trim().startsWith('*')) {
        return (
          <div key={i} className="flex gap-2.5 mb-1.5">
            <span className="text-[#D4AF37] font-bold">•</span>
            <span className="flex-1">
              {parts.length > 0 ? parts : line.replace(/^[•\-*]\s*/, '')}
            </span>
          </div>
        );
      }

      return (
        <p key={i} className={line.trim() === '' ? 'h-3' : 'mb-2.5 last:mb-0'}>
          {parts.length > 0 ? parts : line}
        </p>
      );
    });
  };

  return (
    <div className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}>
      <div
        className={`max-w-[85%] flex items-start gap-3 ${
          isUser ? 'flex-row-reverse' : 'flex-row'
        }`}
      >
        <div
          className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 border ${
            isUser
              ? 'bg-[#881337] border-[#D4AF37]/40'
              : 'bg-[#1F0E15] border-[#381621]'
          }`}
        >
          {isUser ? (
            <UserIcon className="w-4 h-4 text-[#FCF5DC]" />
          ) : (
            <Bot className="w-4 h-4 text-[#F3D06B]" />
          )}
        </div>
        <div
          className={`p-4 sm:p-5 rounded-2xl text-sm leading-relaxed border ${
            isUser
              ? 'bg-[#881337] text-[#FCF5DC] border-[#D4AF37]/30 text-left'
              : 'bg-[#160A0F] text-[#E6DAD3] border-[#381621] text-left'
          }`}
        >
          {formatContent(msg.content)}
        </div>
      </div>
    </div>
  );
};

const AdAnalyzer: React.FC = () => {
  const { toasts, showToast, dismissToast } = useToast();
  const [filesData, setFilesData] = useState<CampaignFileData[]>([]);
  const [recommendations, setRecommendations] = useState<any[]>([]);
  const [analyzing, setAnalyzing] = useState(false);
  const [chatInput, setChatInput] = useState('');
  const [messages, setMessages] = useState<Message[]>([]);
  const [isChatLoading, setIsChatLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);

  const formatNumber = (num: number) => new Intl.NumberFormat('id-ID').format(num);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const calculateFunnel = (c: any): FunnelData[] => {
    const ctr = (c.clicks / c.impressions) * 100 || 0;
    const clickToLpv = (c.lpv / c.clicks) * 100 || 0;
    const lpvToAtc = (c.atc / c.lpv) * 100 || 0;
    const icToPurchase = (c.purchase / c.ic) * 100 || 0;

    return [
      {
        stage: 'Daya Tarik Kreatif',
        actualRate: ctr,
        rawValue: c.clicks || 0,
        rawLabel: 'Klik Link',
        benchmark: 2.0,
        label: 'CTR',
        unit: '%',
        status: ctr >= 2 ? 'Good' : ctr < 1.2 ? 'Bad' : 'Warning',
        insight:
          ctr < 1.2
            ? 'Konten visual kurang menarik atau penargetan meleset.'
            : 'Cukup baik, namun hook masih bisa dipertajam.',
        actionRequired: 'Ganti thumbnail atau hook 3 detik pertama.',
      },
      {
        stage: 'Kesehatan Landing Page',
        actualRate: clickToLpv,
        rawValue: c.lpv || 0,
        rawLabel: 'Views Halaman',
        benchmark: 75,
        label: 'LP PERSISTENCE',
        unit: '%',
        status: clickToLpv >= 75 ? 'Good' : 'Bad',
        insight:
          clickToLpv < 75
            ? 'Halaman terlalu berat atau lambat dibuka.'
            : 'Baik, pengunjung menunggu halaman termuat.',
        actionRequired: 'Kompres ukuran aset di landing page.',
      },
      {
        stage: 'Hasrat Membeli',
        actualRate: lpvToAtc,
        rawValue: c.atc || 0,
        rawLabel: 'Add To Cart',
        benchmark: 15,
        label: 'ATC RATE',
        unit: '%',
        status: lpvToAtc >= 15 ? 'Good' : 'Warning',
        insight:
          lpvToAtc < 15
            ? 'Penawaran atau harga belum cukup meyakinkan.'
            : 'Penawaran mulai memicu ketertarikan.',
        actionRequired: 'Tambahkan bukti sosial dan kejelasan garansi.',
      },
      {
        stage: 'Efisiensi Checkout',
        actualRate: icToPurchase,
        rawValue: c.purchase || 0,
        rawLabel: 'Penjualan',
        benchmark: 65,
        label: 'PURCHASE RATE',
        unit: '%',
        status: icToPurchase >= 65 ? 'Good' : icToPurchase < 40 ? 'Bad' : 'Warning',
        insight:
          icToPurchase < 40
            ? 'Formulir checkout terlalu panjang atau biaya kirim tinggi.'
            : 'Proses checkout berjalan baik.',
        actionRequired: 'Sederhanakan formulir atau tawarkan promo ongkir.',
      },
    ];
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files) {
      Array.from(files).forEach((file: File) => {
        const reader = new FileReader();
        reader.onload = (event) => {
          const content = event.target?.result as string;
          parseCSV(content, file.name);
        };
        reader.readAsText(file);
      });
    }
  };

  const parseCSV = (text: string, fileName: string) => {
    const lines = text.split('\n');
    if (lines.length === 0) return;
    const headers = lines[0].split(',').map((h) => h.trim().toLowerCase());
    const campaigns = lines
      .slice(1)
      .filter((line) => line.trim() !== '')
      .map((line) => {
        const values = line.split(',');
        const obj: any = {
          impressions: 0,
          clicks: 0,
          lpv: 0,
          atc: 0,
          ic: 0,
          purchase: 0,
          roas: 0,
          spend: 0,
          revenue: 0,
        };
        headers.forEach((header, i) => {
          const val = values[i]?.trim().replace(/[^\d.-]/g, '');
          if (header.match(/platform|campaign|nama/)) obj.name = values[i]?.trim();
          else if (header.match(/impression/)) obj.impressions = parseInt(val, 10) || 0;
          else if (header.match(/click/)) obj.clicks = parseInt(val, 10) || 0;
          else if (header.match(/lpv|view/)) obj.lpv = parseInt(val, 10) || 0;
          else if (header.match(/atc|cart/)) obj.atc = parseInt(val, 10) || 0;
          else if (header.match(/ic|checkout/)) obj.ic = parseInt(val, 10) || 0;
          else if (header.match(/purchase|beli/)) obj.purchase = parseInt(val, 10) || 0;
          else if (header.match(/spend|biaya|cost/)) obj.spend = parseFloat(val) || 0;
          else if (header.match(/revenue|pendapatan/)) obj.revenue = parseFloat(val) || 0;
        });
        if (!obj.roas && obj.spend > 0) obj.roas = obj.revenue / obj.spend;
        return obj;
      });

    setFilesData((prev) => [
      ...prev,
      { id: Date.now().toString() + Math.random(), fileName, campaigns },
    ]);
    showToast(`File "${fileName}" berhasil dimuat.`, 'success');
  };

  const removeFile = (id: string) => {
    setFilesData((prev) => prev.filter((f) => f.id !== id));
  };

  const handleAnalyze = async () => {
    if (filesData.length === 0) {
      showToast('Unggah minimal 1 file CSV terlebih dahulu.', 'error');
      return;
    }
    setAnalyzing(true);
    setRecommendations([]);
    setMessages([]);
    try {
      const results = await analyzePerformance(
        filesData.map((f) => ({ fileName: f.fileName, campaigns: f.campaigns }))
      );
      setRecommendations(results);
      setMessages([
        {
          role: 'ai',
          content: `Halo! Analisis data iklan Anda dari **${filesData.length} file** telah selesai.\n\nSaya telah memetakan temuan utama yang dapat langsung Anda tindak lanjuti. Anda bisa meninjau kartu audit di atas, atau menanyakan detail spesifik di sini.\n\nContoh pertanyaan:\n• "Kenapa CTR di Campaign A rendah?"\n• "Apakah alokasi budget di file kedua sudah efisien?"\n• "Langkah apa yang paling cepat untuk menaikkan ROAS?"`,
        },
      ]);
      setTimeout(
        () => document.getElementById('ai-audit')?.scrollIntoView({ behavior: 'smooth' }),
        300
      );
    } catch (err) {
      console.error(err);
      showToast(err instanceof Error && err.message ? err.message : 'Analisis gagal, silakan coba lagi.', 'error');
    } finally {
      setAnalyzing(false);
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim() || isChatLoading) return;

    const userMsg = chatInput.trim();
    setChatInput('');
    setMessages((prev) => [...prev, { role: 'user', content: userMsg }]);
    setIsChatLoading(true);

    try {
      const context = filesData.flatMap((f) => f.campaigns);
      const aiRes = await chatWithAnalyzer(context, userMsg, messages);
      setMessages((prev) => [
        ...prev,
        { role: 'ai', content: aiRes || 'Maaf, saya tidak dapat memproses pertanyaan itu.' },
      ]);
    } catch (err) {
      console.error(err);
      setMessages((prev) => [
        ...prev,
        {
          role: 'ai',
          content:
            err instanceof Error && err.message
              ? err.message
              : 'Terjadi kesalahan koneksi saat menghubungi pakar AI.',
        },
      ]);
    } finally {
      setIsChatLoading(false);
    }
  };

  const getVerdictIcon = (verdict: string) => {
    switch (verdict) {
      case 'UPSCALE':
        return <ArrowUpRight className="w-4 h-4 text-emerald-400" />;
      case 'DOWNSCALE':
        return <ArrowDownRight className="w-4 h-4 text-amber-400" />;
      case 'KILL':
        return <ShieldAlert className="w-4 h-4 text-rose-400" />;
      case 'CONTINUE':
        return <Play className="w-4 h-4 text-[#F3D06B]" />;
      default:
        return null;
    }
  };

  const getVerdictClass = (verdict: string) => {
    switch (verdict) {
      case 'UPSCALE':
        return 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30';
      case 'DOWNSCALE':
        return 'bg-amber-500/10 text-amber-300 border-amber-500/30';
      case 'KILL':
        return 'bg-rose-500/10 text-rose-300 border-rose-500/30';
      case 'CONTINUE':
        return 'bg-[#D4AF37]/10 text-[#F3D06B] border-[#D4AF37]/30';
      default:
        return 'bg-[#1F0E15] text-[#D6C5BC] border-[#381621]';
    }
  };

  return (
    <div className="space-y-8 pb-20 text-left">
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />

      {/* Top Banner */}
      <section className="bg-gradient-to-br from-[#580C21] via-[#2C0B15] to-[#14090D] rounded-2xl p-6 sm:p-8 lg:p-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 border border-[#D4AF37]/30 shadow-2xl relative overflow-hidden">
        <div className="flex-1 space-y-3 relative z-10">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#F3D06B]">
            <BarChart4 className="w-4 h-4" />
            <span>Audit &amp; Diagnosis Performa · AdsCuanTIX</span>
          </div>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#FCF5DC]">
            Pusat Diagnosis Iklan CSV
          </h2>
          <p className="text-sm sm:text-base text-[#E6DAD3] leading-relaxed max-w-2xl">
            Unggah laporan harian atau bandingkan beberapa periode kampanye untuk menentukan iklan
            yang layak di-upscale dan menghentikan pemborosan budget.
          </p>

          {filesData.length > 0 && (
            <div className="flex flex-wrap gap-2 pt-2">
              {filesData.map((f) => (
                <div
                  key={f.id}
                  className="bg-[#10060A]/80 px-3.5 py-2 rounded-xl flex items-center gap-2.5 border border-[#D4AF37]/30"
                >
                  <FileText className="w-3.5 h-3.5 text-[#F3D06B]" />
                  <span className="text-xs font-semibold text-[#FCF5DC] truncate max-w-[160px]">
                    {f.fileName}
                  </span>
                  <button
                    type="button"
                    aria-label={`Hapus ${f.fileName}`}
                    onClick={() => removeFile(f.id)}
                    className="text-[#B8A59E] hover:text-rose-400 transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="w-full md:w-auto shrink-0 relative z-10 flex flex-col items-stretch md:items-end gap-2">
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="min-h-[48px] bg-gradient-to-r from-[#D4AF37] to-[#B38B22] hover:from-[#F3D06B] hover:to-[#D4AF37] text-[#1A080D] px-6 py-3 rounded-xl font-bold text-sm transition-colors flex items-center justify-center gap-2.5 shadow-lg whitespace-nowrap"
          >
            <Upload className="w-4 h-4" />
            <span>Upload File CSV</span>
          </button>
          <p className="text-[11px] text-[#D6C5BC] text-center md:text-right">
            Mendukung satu atau beberapa file sekaligus
          </p>
        </div>
      </section>

      <input
        type="file"
        ref={fileInputRef}
        className="hidden"
        accept=".csv"
        multiple
        onChange={handleFileUpload}
      />

      {filesData.length > 0 ? (
        <div className="space-y-8">
          {/* Summary Strip */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="bg-[#160A0F] p-5 rounded-2xl border border-[#381621] flex items-center gap-4">
              <div className="w-11 h-11 rounded-xl bg-[#2B131C] border border-[#D4AF37]/25 flex items-center justify-center shrink-0">
                <Calendar className="w-5 h-5 text-[#F3D06B]" />
              </div>
              <div>
                <p className="text-xs text-[#B8A59E]">Mode Analisis</p>
                <p className="font-display text-base font-bold text-[#FCF5DC]">
                  {filesData.length > 1 ? 'Komparasi Strategis' : 'Audit Harian'}
                </p>
              </div>
            </div>

            <div className="bg-[#160A0F] p-5 rounded-2xl border border-[#381621] flex items-center gap-4">
              <div className="w-11 h-11 rounded-xl bg-[#2B131C] border border-[#D4AF37]/25 flex items-center justify-center shrink-0">
                <FileStack className="w-5 h-5 text-emerald-400" />
              </div>
              <div>
                <p className="text-xs text-[#B8A59E]">Sumber Data</p>
                <p className="font-display text-base font-bold text-[#FCF5DC] font-mono tabular-nums">
                  {filesData.length} File CSV
                </p>
              </div>
            </div>

            <div className="bg-[#160A0F] p-5 rounded-2xl border border-[#381621] flex items-center gap-4">
              <div className="w-11 h-11 rounded-xl bg-[#2B131C] border border-[#D4AF37]/25 flex items-center justify-center shrink-0">
                <Clock className="w-5 h-5 text-[#D4AF37]" />
              </div>
              <div>
                <p className="text-xs text-[#B8A59E]">Estimasi Proses</p>
                <p className="font-display text-base font-bold text-[#FCF5DC] font-mono tabular-nums">
                  10-15 Detik
                </p>
              </div>
            </div>
          </div>

          {/* Campaign Cards */}
          {filesData.map((fileSet) => (
            <div key={fileSet.id} className="space-y-4">
              <div className="flex items-center gap-3">
                <span className="text-xs font-semibold text-[#D4AF37] whitespace-nowrap">
                  Sumber: {fileSet.fileName}
                </span>
                <div className="flex-1 h-[1px] bg-[#2C111A]" />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {fileSet.campaigns.map((camp, cIdx) => (
                  <div
                    key={cIdx}
                    className="bg-[#160A0F] rounded-2xl border border-[#381621] overflow-hidden"
                  >
                    <div className="px-6 py-4 bg-[#10060A] border-b border-[#2C111A] flex justify-between items-center gap-4">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-9 h-9 rounded-lg bg-[#2B131C] flex items-center justify-center shrink-0">
                          <Activity className="w-4 h-4 text-[#F3D06B]" />
                        </div>
                        <span className="font-display font-bold text-[#FCF5DC] text-base truncate">
                          {camp.name || `Campaign ${cIdx + 1}`}
                        </span>
                      </div>
                      <div className="text-right shrink-0">
                        <span className="text-[11px] text-[#B8A59E] block">ROAS</span>
                        <span
                          className={`font-mono tabular-nums font-bold text-lg ${
                            camp.roas >= 2.5 ? 'text-emerald-400' : 'text-rose-400'
                          }`}
                        >
                          {(camp.roas || 0).toFixed(2)}x
                        </span>
                      </div>
                    </div>

                    <div className="p-6 grid grid-cols-2 gap-4">
                      {calculateFunnel(camp).map((step, sIdx) => (
                        <div
                          key={sIdx}
                          className="bg-[#10060A] p-4 rounded-xl border border-[#2C111A] space-y-1.5"
                        >
                          <div className="flex justify-between items-center gap-2">
                            <span className="text-[11px] font-semibold text-[#B8A59E]">
                              {step.label}
                            </span>
                            <span
                              className={`text-[11px] font-semibold ${
                                step.status === 'Good'
                                  ? 'text-emerald-400'
                                  : step.status === 'Warning'
                                    ? 'text-amber-400'
                                    : 'text-rose-400'
                              }`}
                            >
                              {step.status === 'Good'
                                ? 'Sehat'
                                : step.status === 'Warning'
                                  ? 'Perlu Cek'
                                  : 'Lemah'}
                            </span>
                          </div>
                          <p className="font-mono tabular-nums text-xl font-bold text-[#FCF5DC]">
                            {step.actualRate.toFixed(1)}%
                          </p>
                          <p className="text-xs text-[#8A716A] font-mono tabular-nums">
                            {step.rawLabel}: {formatNumber(step.rawValue)}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}

          <div className="flex justify-center pt-2">
            <button
              type="button"
              onClick={handleAnalyze}
              disabled={analyzing}
              className="min-h-[52px] bg-gradient-to-r from-[#981B3B] to-[#6B0F2B] hover:from-[#B52447] hover:to-[#881337] text-[#FCF5DC] px-10 py-3.5 rounded-xl font-bold text-base border border-[#D4AF37]/40 flex items-center justify-center gap-3 shadow-xl shadow-[#881337]/30 transition-colors disabled:opacity-50"
            >
              {analyzing ? (
                <Loader2 className="w-5 h-5 animate-spin text-[#F3D06B]" />
              ) : (
                <Zap className="w-5 h-5 text-[#F3D06B]" />
              )}
              <span>{analyzing ? 'Mendiagnosis Data...' : 'Diagnosa Performa AI'}</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="bg-[#160A0F] rounded-2xl border border-[#381621] py-20 px-6 flex flex-col items-center justify-center text-center space-y-4">
          <div className="w-16 h-16 rounded-2xl bg-[#1F0E15] border border-[#381621] flex items-center justify-center">
            <BarChart4 className="w-7 h-7 text-[#D4AF37]" />
          </div>
          <h3 className="font-display text-2xl font-bold text-[#FCF5DC]">
            Unggah CSV untuk Memulai Diagnosis
          </h3>
          <p className="text-sm text-[#B8A59E] max-w-md leading-relaxed">
            Pilih satu file untuk audit harian, atau unggah beberapa file sekaligus untuk analisis
            perbandingan antar periode kampanye.
          </p>
        </div>
      )}

      {/* AI Audit Recommendations + Expert Chat */}
      {recommendations.length > 0 && (
        <div id="ai-audit" className="space-y-10 pt-6 border-t border-[#2C111A]">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#B38B22] to-[#78590E] flex items-center justify-center shrink-0">
              <Lightbulb className="w-6 h-6 text-[#1A080D]" />
            </div>
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#FCF5DC]">
                {filesData.length > 1 ? 'Audit Komparatif Strategis' : 'Audit Performa Harian'}
              </h2>
              <p className="text-xs text-[#B8A59E] mt-0.5">
                Rekomendasi taktis berdasarkan matriks funnel iklan Anda
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6">
            {recommendations.map((rec, idx) => (
              <div
                key={idx}
                className="bg-[#160A0F] rounded-2xl border border-[#381621] p-6 sm:p-8"
              >
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                  <div className="lg:col-span-5 space-y-5">
                    <div className="space-y-3">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <span
                          className={`px-3 py-1.5 rounded-lg border font-semibold text-xs flex items-center gap-1.5 ${getVerdictClass(
                            rec.verdict
                          )}`}
                        >
                          {getVerdictIcon(rec.verdict)}
                          <span>{rec.verdict}</span>
                        </span>
                        <span className="text-xs font-medium text-[#B8A59E]">
                          Dampak: <strong className="text-[#FCF5DC]">{rec.impact}</strong>
                        </span>
                      </div>
                      <h3 className="font-display text-xl sm:text-2xl font-bold text-[#FCF5DC] leading-snug">
                        {rec.title}
                      </h3>
                    </div>

                    <div className="p-4 bg-[#10060A] rounded-xl border border-[#D4AF37]/20 space-y-1.5">
                      <div className="flex items-center gap-1.5 text-xs font-semibold text-[#D4AF37]">
                        <Search className="w-3.5 h-3.5" />
                        <span>Insight Perbandingan</span>
                      </div>
                      <p className="text-sm font-medium text-[#FCF5DC] leading-relaxed">
                        &ldquo;{rec.comparisonNote}&rdquo;
                      </p>
                    </div>

                    <div className="space-y-1.5">
                      <h4 className="text-xs font-semibold text-[#B8A59E]">Penjelasan Ringkas</h4>
                      <p className="text-sm text-[#D6C5BC] leading-relaxed">
                        {rec.babyExplanation}
                      </p>
                    </div>
                  </div>

                  <div className="lg:col-span-7 bg-[#10060A] rounded-xl p-6 border border-[#2C111A] space-y-5">
                    <h4 className="font-display text-base font-bold text-[#FCF5DC] flex items-center gap-2.5">
                      <TrendingUp className="w-5 h-5 text-emerald-400" />
                      <span>Langkah Eksekusi Lanjutan</span>
                    </h4>
                    <div className="space-y-3.5">
                      {rec.actionPlan?.map((step: string, sIdx: number) => (
                        <div key={sIdx} className="flex items-start gap-3.5">
                          <div className="w-7 h-7 rounded-lg bg-[#1F0E15] border border-[#D4AF37]/30 flex items-center justify-center font-mono tabular-nums font-bold text-xs text-[#F3D06B] shrink-0 mt-0.5">
                            {sIdx + 1}
                          </div>
                          <p className="text-sm text-[#E6DAD3] leading-relaxed">{step}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Interactive Expert Chat */}
          <div className="space-y-4 max-w-5xl mx-auto w-full pt-4">
            <div className="flex items-center gap-3.5">
              <div className="w-11 h-11 rounded-xl bg-[#881337] border border-[#D4AF37]/35 flex items-center justify-center shrink-0">
                <Bot className="w-5 h-5 text-[#F3D06B]" />
              </div>
              <div>
                <h3 className="font-display text-xl font-bold text-[#FCF5DC]">Tanya Expert AI</h3>
                <p className="text-xs text-[#B8A59E]">
                  Konsultasi langsung mengenai data kampanye yang diunggah
                </p>
              </div>
            </div>

            <div className="bg-[#160A0F] rounded-2xl border border-[#381621] overflow-hidden flex flex-col min-h-[460px] max-h-[680px]">
              <div className="flex-1 p-5 sm:p-6 overflow-y-auto custom-scrollbar space-y-5 bg-[#10060A]/60">
                {messages.map((msg, mIdx) => (
                  <ChatMessage key={mIdx} msg={msg} />
                ))}
                {isChatLoading && (
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-[#1F0E15] border border-[#381621] flex items-center justify-center">
                      <Bot className="w-4 h-4 text-[#F3D06B]" />
                    </div>
                    <div className="px-4 py-3 bg-[#160A0F] border border-[#381621] rounded-xl flex items-center gap-2 text-xs text-[#B8A59E]">
                      <Loader2 className="w-3.5 h-3.5 animate-spin text-[#D4AF37]" />
                      <span>Menganalisis pertanyaan...</span>
                    </div>
                  </div>
                )}
                <div ref={chatEndRef} />
              </div>

              <div className="p-4 sm:p-5 bg-[#10060A] border-t border-[#2C111A]">
                <form onSubmit={handleSendMessage} className="flex gap-3">
                  <input
                    type="text"
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    placeholder="Tanyakan alasan CTR turun atau strategi menaikkan ROAS kampanye Anda..."
                    className="flex-1 min-h-[46px] bg-[#0B0507] border border-[#451D2A] rounded-xl px-4 py-2.5 text-sm text-[#F6EFE6] outline-none focus:border-[#D4AF37] placeholder:text-[#6E5650]"
                  />
                  <button
                    type="submit"
                    aria-label="Kirim pertanyaan"
                    disabled={!chatInput.trim() || isChatLoading}
                    className="min-h-[46px] px-5 bg-gradient-to-r from-[#981B3B] to-[#6B0F2B] hover:from-[#B52447] hover:to-[#881337] text-[#FCF5DC] rounded-xl border border-[#D4AF37]/40 transition-colors disabled:opacity-40 flex items-center justify-center shrink-0"
                  >
                    <Send className="w-4 h-4 text-[#F3D06B]" />
                  </button>
                </form>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdAnalyzer;