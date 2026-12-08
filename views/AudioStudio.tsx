import React, { useState } from 'react';
import {
  Mic2,
  Loader2,
  Play,
  Download,
  Volume2,
  MessageSquare,
  Sparkles,
  User,
  Music,
  Zap,
  Volume1,
  FastForward,
  Info,
} from 'lucide-react';
import { generateAudio } from '../services/geminiService';
import { StudioTextAreaField, ToastContainer, useToast } from '../components/StudioUI';

const voices = [
  {
    id: 'Kore',
    name: 'Kore',
    gender: 'Wanita',
    style: 'Energetik & Profesional',
    preview: 'Halo, saya Kore. Suara saya sangat cocok untuk iklan yang penuh semangat.',
  },
  {
    id: 'Puck',
    name: 'Puck',
    gender: 'Pria',
    style: 'Ramah & Ceria',
    preview: 'Hai! Saya Puck. Mari buat konten yang santai dan akrab dengan audiens Anda.',
  },
  {
    id: 'Charon',
    name: 'Charon',
    gender: 'Pria',
    style: 'Tegas & Berwibawa',
    preview: 'Selamat datang. Saya Charon. Suara berat saya akan memberikan kesan terpercaya.',
  },
  {
    id: 'Fenrir',
    name: 'Fenrir',
    gender: 'Pria',
    style: 'Tenang & Elegan',
    preview: 'Halo. Saya Fenrir. Mari buat sesuatu yang berbeda dan menarik perhatian.',
  },
  {
    id: 'Zephyr',
    name: 'Zephyr',
    gender: 'Wanita',
    style: 'Lembut & Hangat',
    preview: 'Halo, saya Zephyr. Suara lembut saya sangat pas untuk produk kesehatan dan kecantikan.',
  },
];

const BAR_HEIGHTS = [35, 62, 48, 84, 52, 92, 40, 74, 58, 88, 44, 68, 95, 50, 72, 38, 82, 56, 66, 42];

const AudioStudio: React.FC = () => {
  const { toasts, showToast, dismissToast } = useToast();
  const [text, setText] = useState('');
  const [selectedVoice, setSelectedVoice] = useState('Kore');
  const [mood, setMood] = useState('Professional');
  const [speed, setSpeed] = useState(1);
  const [pitch, setPitch] = useState(1);
  const [loading, setLoading] = useState(false);
  const [previewLoading, setPreviewLoading] = useState<string | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);

  const getIntonationPrompt = () => {
    const speedDesc =
      speed > 1.2 ? 'very fast' : speed < 0.8 ? 'slowly and deliberately' : 'at a normal pace';
    const pitchDesc =
      pitch > 1.2
        ? 'with a high-pitched tone'
        : pitch < 0.8
          ? 'with a deep and low voice'
          : 'with a natural pitch';
    return `Speak ${speedDesc} and ${pitchDesc} in a ${mood} mood.`;
  };

  const handleGenerate = async () => {
    if (!text.trim()) {
      showToast('Masukkan naskah terlebih dahulu.', 'error');
      return;
    }
    setLoading(true);
    setAudioUrl(null);
    try {
      const fullPrompt = `${getIntonationPrompt()}: ${text}`;
      const url = await generateAudio(fullPrompt, selectedVoice);
      setAudioUrl(url);
    } catch (err) {
      console.error(err);
      showToast(err instanceof Error && err.message ? err.message : 'Gagal menghasilkan audio.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handlePreviewVoice = async (voice: (typeof voices)[number]) => {
    setPreviewLoading(voice.id);
    try {
      const url = await generateAudio(voice.preview, voice.id);
      const audio = new Audio(url);
      audio.play();
    } catch (err) {
      console.error(err);
      showToast(err instanceof Error && err.message ? err.message : 'Gagal memutar sampel suara.', 'error');
    } finally {
      setPreviewLoading(null);
    }
  };

  const handleDownload = () => {
    if (!audioUrl) return;
    const link = document.createElement('a');
    link.href = audioUrl;
    link.download = `adscuantix-vo-${selectedVoice.toLowerCase()}.wav`;
    link.click();
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pb-16 text-left">
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />

      {/* Configuration Panel */}
      <div className="lg:col-span-5">
        <div className="bg-[#160A0F] p-6 sm:p-8 rounded-2xl border border-[#381621] space-y-6">
          <div className="flex items-center gap-4 border-b border-[#2C111A] pb-5">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#981B3B] to-[#580C21] border border-[#D4AF37]/35 flex items-center justify-center shrink-0">
              <Mic2 className="w-6 h-6 text-[#F3D06B]" />
            </div>
            <div>
              <h2 className="font-display text-xl font-bold text-[#FCF5DC]">Studio Suara AI</h2>
              <p className="text-xs text-[#B8A59E] mt-0.5">Sintesis Voiceover Berintonasi</p>
            </div>
          </div>

          <div className="space-y-6">
            <StudioTextAreaField
              label="Naskah Voiceover"
              name="voiceScript"
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Misal: Bingung cari makan siang sehat tanpa repot masak? Coba katering harian RasaSehat..."
              icon={MessageSquare}
              rows={5}
            />

            <div className="space-y-2.5">
              <label className="text-xs font-semibold text-[#D6C5BC] flex items-center gap-2">
                <User className="w-3.5 h-3.5 text-[#D4AF37]" />
                <span>Pilih Karakter &amp; Sampel</span>
              </label>
              <div className="grid grid-cols-1 gap-2.5">
                {voices.map((voice) => {
                  const isSelected = selectedVoice === voice.id;
                  return (
                    <div
                      key={voice.id}
                      role="button"
                      tabIndex={0}
                      onClick={() => setSelectedVoice(voice.id)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          setSelectedVoice(voice.id);
                        }
                      }}
                      className={`flex items-center justify-between p-3.5 rounded-xl border transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] ${
                        isSelected
                          ? 'border-[#D4AF37]/60 bg-[#241017]'
                          : 'border-[#2C111A] bg-[#10060A] hover:border-[#542433]'
                      }`}
                    >
                      <div className="flex items-center gap-3.5 min-w-0">
                        <div
                          className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
                            isSelected
                              ? 'bg-[#881337] text-[#F3D06B]'
                              : 'bg-[#1B0C11] text-[#B8A59E]'
                          }`}
                        >
                          <Volume2 className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <p
                            className={`font-display font-bold text-sm ${
                              isSelected ? 'text-[#F7E7B4]' : 'text-[#FCF5DC]'
                            }`}
                          >
                            {voice.name}
                          </p>
                          <p className="text-xs text-[#B8A59E] truncate">
                            {voice.style} · {voice.gender}
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        aria-label={`Putar sampel suara ${voice.name}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          handlePreviewVoice(voice);
                        }}
                        className="min-h-[36px] min-w-[36px] p-2 rounded-lg bg-[#160A0F] hover:bg-[#881337] border border-[#381621] text-[#F3D06B] flex items-center justify-center transition-colors shrink-0"
                      >
                        {previewLoading === voice.id ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <Play className="w-4 h-4 fill-current" />
                        )}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Intonation Controls */}
            <div className="p-5 bg-[#10060A] rounded-xl border border-[#2C111A] space-y-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[#D4AF37] flex items-center gap-2">
                  <Zap className="w-3.5 h-3.5" />
                  <span>Pengaturan Intonasi</span>
                </span>
                <div className="group relative">
                  <Info className="w-4 h-4 text-[#8A716A] hover:text-[#D4AF37] cursor-help" />
                  <div className="absolute bottom-full right-0 mb-2 w-52 p-3 bg-[#1F0E15] text-[#F6EFE6] text-xs rounded-xl opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10 shadow-xl border border-[#D4AF37]/25">
                    Nada dan kecepatan memengaruhi karakter emosi suara yang dihasilkan.
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs text-[#B8A59E]">
                    <span className="flex items-center gap-1">
                      <Volume1 className="w-3.5 h-3.5" /> Rendah
                    </span>
                    <span className="font-mono tabular-nums text-[#F3D06B] font-semibold">
                      Pitch {pitch.toFixed(1)}x
                    </span>
                    <span className="flex items-center gap-1">
                      Tinggi <Volume2 className="w-3.5 h-3.5" />
                    </span>
                  </div>
                  <input
                    type="range"
                    min="0.5"
                    max="1.5"
                    step="0.1"
                    value={pitch}
                    onChange={(e) => setPitch(parseFloat(e.target.value))}
                    className="w-full h-1.5 bg-[#2C111A] rounded-lg appearance-none cursor-pointer accent-[#D4AF37]"
                  />
                </div>

                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs text-[#B8A59E]">
                    <span>Lambat</span>
                    <span className="font-mono tabular-nums text-[#F3D06B] font-semibold">
                      Speed {speed.toFixed(1)}x
                    </span>
                    <span className="flex items-center gap-1">
                      Cepat <FastForward className="w-3.5 h-3.5" />
                    </span>
                  </div>
                  <input
                    type="range"
                    min="0.5"
                    max="1.5"
                    step="0.1"
                    value={speed}
                    onChange={(e) => setSpeed(parseFloat(e.target.value))}
                    className="w-full h-1.5 bg-[#2C111A] rounded-lg appearance-none cursor-pointer accent-[#D4AF37]"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <span className="text-xs font-semibold text-[#D6C5BC] block">Ekspresi Emosi</span>
                <div className="grid grid-cols-3 gap-2">
                  {['Professional', 'Cheerfully', 'Serious', 'Excited', 'Soft', 'Mysterious'].map(
                    (m) => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => setMood(m)}
                        className={`py-2 px-2 rounded-lg text-xs font-semibold transition-colors border whitespace-nowrap truncate ${
                          mood === m
                            ? 'bg-[#881337] text-[#FCF5DC] border-[#D4AF37]/40'
                            : 'bg-[#160A0F] text-[#B8A59E] border-[#2C111A] hover:border-[#542433]'
                        }`}
                      >
                        {m}
                      </button>
                    )
                  )}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={handleGenerate}
              disabled={loading}
              className="w-full min-h-[48px] bg-gradient-to-r from-[#981B3B] to-[#6B0F2B] hover:from-[#B52447] hover:to-[#881337] text-[#FCF5DC] py-3.5 px-6 rounded-xl font-bold text-sm border border-[#D4AF37]/40 transition-colors duration-150 flex items-center justify-center gap-3 shadow-lg shadow-[#881337]/25 disabled:opacity-50"
            >
              {loading ? (
                <Loader2 className="w-5 h-5 animate-spin text-[#F3D06B]" />
              ) : (
                <Mic2 className="w-5 h-5 text-[#F3D06B]" />
              )}
              <span>{loading ? 'Mensintesis Suara...' : 'Hasilkan Voiceover AI'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Output Panel */}
      <div className="lg:col-span-7">
        <div className="bg-[#160A0F] rounded-2xl border border-[#381621] min-h-[540px] lg:min-h-[780px] flex flex-col overflow-hidden lg:sticky lg:top-24">
          <div className="px-6 py-4 border-b border-[#2C111A] flex justify-between items-center bg-[#10060A]">
            <div className="flex items-center gap-2 text-xs font-medium text-[#B8A59E]">
              <span className="text-[#D4AF37] font-semibold">Audio Studio</span>
              <span aria-hidden="true">·</span>
              <span>
                {selectedVoice} · {mood}
              </span>
            </div>
            {audioUrl && (
              <button
                type="button"
                onClick={handleDownload}
                className="min-h-[36px] px-4 py-1.5 rounded-lg bg-[#881337] hover:bg-[#9E1942] text-[#FCF5DC] border border-[#D4AF37]/30 text-xs font-semibold flex items-center gap-2 transition-colors"
              >
                <Download className="w-3.5 h-3.5 text-[#F3D06B]" />
                <span>Unduh WAV</span>
              </button>
            )}
          </div>

          <div className="flex-1 flex flex-col items-center justify-center p-6 sm:p-10 text-center">
            {audioUrl ? (
              <div className="w-full max-w-lg space-y-8">
                <div className="h-24 flex items-end justify-center gap-1.5 px-4">
                  {BAR_HEIGHTS.map((h, i) => (
                    <div
                      key={i}
                      className="w-2 rounded-full bg-gradient-to-t from-[#881337] to-[#D4AF37]"
                      style={{ height: `${h}%` }}
                    />
                  ))}
                </div>

                <div className="bg-[#10060A] border border-[#D4AF37]/30 p-6 rounded-2xl space-y-5 text-left">
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <p className="text-xs font-semibold text-[#D4AF37]">Pratinjau Audio</p>
                      <h3 className="font-display text-xl font-bold text-[#FCF5DC] mt-0.5">
                        {selectedVoice} · {mood}
                      </h3>
                      <p className="text-xs font-mono tabular-nums text-[#B8A59E] mt-1">
                        Speed {speed.toFixed(1)}x · Pitch {pitch.toFixed(1)}x
                      </p>
                    </div>
                    <div className="w-11 h-11 rounded-xl bg-[#881337] border border-[#D4AF37]/35 flex items-center justify-center shrink-0">
                      <Music className="w-5 h-5 text-[#F3D06B]" />
                    </div>
                  </div>

                  <audio src={audioUrl} controls className="w-full" />
                </div>
              </div>
            ) : (
              <div className="max-w-md flex flex-col items-center space-y-4">
                {loading ? (
                  <>
                    <Loader2 className="w-10 h-10 text-[#D4AF37] animate-spin" />
                    <h3 className="font-display text-xl font-bold text-[#FCF5DC]">
                      Mensintesis Audio...
                    </h3>
                    <p className="text-sm text-[#B8A59E] leading-relaxed">
                      Menerapkan karakter suara {selectedVoice} dengan ekspresi {mood.toLowerCase()}.
                    </p>
                  </>
                ) : (
                  <>
                    <div className="w-16 h-16 rounded-2xl bg-[#1F0E15] border border-[#381621] flex items-center justify-center">
                      <Sparkles className="w-7 h-7 text-[#D4AF37]" />
                    </div>
                    <h3 className="font-display text-2xl font-bold text-[#FCF5DC]">
                      Lab Pratinjau Audio
                    </h3>
                    <p className="text-sm text-[#B8A59E] leading-relaxed">
                      Tekan tombol Putar pada daftar karakter untuk mendengarkan sampel suara, lalu
                      atur intonasi sesuai kebutuhan iklan Anda.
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

export default AudioStudio;
