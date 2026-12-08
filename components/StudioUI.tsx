import React, { useRef } from 'react';
import { Upload, X, HelpCircle, AlertTriangle, CheckCircle2, Info } from 'lucide-react';

export type ToastType = 'error' | 'success' | 'info';

export interface ToastMessage {
  id: number;
  type: ToastType;
  text: string;
}

export const ToastContainer: React.FC<{
  toasts: ToastMessage[];
  onDismiss: (id: number) => void;
}> = ({ toasts, onDismiss }) => {
  if (toasts.length === 0) return null;
  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2.5 max-w-sm w-full pointer-events-none px-4 sm:px-0">
      {toasts.map((t) => {
        const isError = t.type === 'error';
        const isSuccess = t.type === 'success';
        const borderClass = isError
          ? 'border-rose-500/40 bg-[#1F0A10]'
          : isSuccess
            ? 'border-emerald-500/40 bg-[#0A1914]'
            : 'border-[#D4AF37]/40 bg-[#180C10]';
        const Icon = isError ? AlertTriangle : isSuccess ? CheckCircle2 : Info;
        const iconClass = isError ? 'text-rose-400' : isSuccess ? 'text-emerald-400' : 'text-[#F3D06B]';

        return (
          <div
            key={t.id}
            role="status"
            className={`pointer-events-auto flex items-start gap-3 px-4 py-3.5 rounded-xl border shadow-2xl backdrop-blur-md transition-all duration-200 ${borderClass}`}
          >
            <Icon className={`w-4 h-4 shrink-0 mt-0.5 ${iconClass}`} />
            <p className="text-sm font-medium text-[#F6EFE6] flex-1 leading-snug">{t.text}</p>
            <button
              type="button"
              onClick={() => onDismiss(t.id)}
              aria-label="Tutup notifikasi"
              className="text-[#B8A59E] hover:text-white transition-colors p-0.5"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
};

export const useToast = () => {
  const [toasts, setToasts] = React.useState<ToastMessage[]>([]);

  const showToast = React.useCallback((text: string, type: ToastType = 'info') => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, type, text }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 4000);
  }, []);

  const dismissToast = React.useCallback((id: number) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  return { toasts, showToast, dismissToast };
};

export const StudioInputField: React.FC<{
  label: string;
  name: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  placeholder?: string;
  icon?: React.ComponentType<{ className?: string }>;
  type?: string;
  hint?: string;
}> = ({ label, name, value, onChange, placeholder, icon: Icon, type = 'text', hint }) => (
  <div className="space-y-2 text-left">
    <div className="flex items-center justify-between gap-2">
      <label
        htmlFor={`field-${name}`}
        className="text-xs font-semibold text-[#D6C5BC] flex items-center gap-2"
      >
        {Icon && <Icon className="w-3.5 h-3.5 text-[#D4AF37]" />}
        <span>{label}</span>
      </label>
      {hint && (
        <div className="group relative">
          <HelpCircle className="w-3.5 h-3.5 text-[#8A716A] hover:text-[#D4AF37] cursor-help transition-colors" />
          <div className="absolute bottom-full right-0 mb-2 w-56 p-3 bg-[#1F0E15] text-[#F6EFE6] text-xs rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-150 pointer-events-none z-20 shadow-xl border border-[#D4AF37]/25 leading-relaxed">
            {hint}
          </div>
        </div>
      )}
    </div>
    <input
      id={`field-${name}`}
      type={type}
      name={name}
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      className="w-full min-h-[44px] px-4 py-2.5 rounded-xl border border-[#451D2A] bg-[#0B0507] text-[#F6EFE6] placeholder:text-[#6E5650] text-sm font-medium outline-none transition-colors duration-150 hover:border-[#6B283C] focus:border-[#D4AF37] focus:ring-2 focus:ring-[#D4AF37]/20"
    />
  </div>
);

export const StudioTextAreaField: React.FC<{
  label: string;
  name: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLTextAreaElement>) => void;
  placeholder?: string;
  icon?: React.ComponentType<{ className?: string }>;
  rows?: number;
}> = ({ label, name, value, onChange, placeholder, icon: Icon, rows = 3 }) => (
  <div className="space-y-2 text-left">
    <label
      htmlFor={`field-${name}`}
      className="text-xs font-semibold text-[#D6C5BC] flex items-center gap-2"
    >
      {Icon && <Icon className="w-3.5 h-3.5 text-[#D4AF37]" />}
      <span>{label}</span>
    </label>
    <textarea
      id={`field-${name}`}
      name={name}
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      rows={rows}
      className="w-full px-4 py-3 rounded-xl border border-[#451D2A] bg-[#0B0507] text-[#F6EFE6] placeholder:text-[#6E5650] text-sm font-medium outline-none transition-colors duration-150 hover:border-[#6B283C] focus:border-[#D4AF37] focus:ring-2 focus:ring-[#D4AF37]/20 resize-none leading-relaxed"
    />
  </div>
);

export const StudioSelectField: React.FC<{
  label: string;
  name: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLSelectElement>) => void;
  options: Array<string | { id: string; name: string }>;
  icon?: React.ComponentType<{ className?: string }>;
}> = ({ label, name, value, onChange, options, icon: Icon }) => (
  <div className="space-y-2 text-left">
    <label
      htmlFor={`field-${name}`}
      className="text-xs font-semibold text-[#D6C5BC] flex items-center gap-2"
    >
      {Icon && <Icon className="w-3.5 h-3.5 text-[#D4AF37]" />}
      <span>{label}</span>
    </label>
    <div className="relative">
      <select
        id={`field-${name}`}
        name={name}
        value={value}
        onChange={onChange}
        className="w-full min-h-[44px] px-4 py-2.5 pr-10 rounded-xl border border-[#451D2A] bg-[#0B0507] text-[#F6EFE6] text-sm font-medium appearance-none cursor-pointer outline-none transition-colors duration-150 hover:border-[#6B283C] focus:border-[#D4AF37] focus:ring-2 focus:ring-[#D4AF37]/20"
      >
        {options.map((opt) => {
          const id = typeof opt === 'string' ? opt : opt.id;
          const text = typeof opt === 'string' ? opt : opt.name;
          return (
            <option key={id} value={id} className="bg-[#160A0F] text-[#F6EFE6]">
              {text}
            </option>
          );
        })}
      </select>
      <div className="absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none text-[#D4AF37]">
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </div>
    </div>
  </div>
);

export const StudioImageUpload: React.FC<{
  label: string;
  subLabel?: string;
  image: string | null;
  onUpload: (base64: string) => void;
  onClear: () => void;
  icon?: React.ComponentType<{ className?: string }>;
}> = ({ label, subLabel = 'Aset gambar siap', image, onUpload, onClear, icon: Icon }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  return (
    <div className="space-y-2 text-left">
      <label className="text-xs font-semibold text-[#D6C5BC] flex items-center gap-2">
        {Icon && <Icon className="w-3.5 h-3.5 text-[#D4AF37]" />}
        <span>{label}</span>
      </label>
      <div
        role="button"
        tabIndex={0}
        onClick={() => fileInputRef.current?.click()}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            fileInputRef.current?.click();
          }
        }}
        className={`relative group min-h-[96px] border border-dashed rounded-xl flex items-center justify-center transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] ${
          image
            ? 'border-[#D4AF37]/60 bg-[#1F0E15]/80 p-3'
            : 'border-[#542433] bg-[#0B0507] hover:border-[#D4AF37]/50 hover:bg-[#14090D] p-4'
        }`}
      >
        <input
          type="file"
          ref={fileInputRef}
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) {
              const reader = new FileReader();
              reader.onloadend = () => onUpload(reader.result as string);
              reader.readAsDataURL(file);
            }
          }}
          accept="image/*"
          className="hidden"
        />
        {image ? (
          <div className="flex items-center gap-3.5 w-full">
            <div className="relative shrink-0">
              <img
                src={image}
                alt={label}
                className="w-16 h-16 object-cover rounded-lg border border-[#D4AF37]/30"
              />
              <button
                type="button"
                aria-label="Hapus gambar"
                onClick={(e) => {
                  e.stopPropagation();
                  onClear();
                }}
                className="absolute -top-2 -right-2 p-1 bg-rose-600 text-white rounded-full shadow-md hover:bg-rose-500 transition-colors"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold text-[#F3D06B]">Aset Terunggah</p>
              <p className="text-xs text-[#B8A59E] truncate mt-0.5">{subLabel}</p>
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center text-center gap-1.5">
            <Upload className="w-5 h-5 text-[#D4AF37] group-hover:scale-105 transition-transform" />
            <span className="text-xs font-medium text-[#B8A59E]">Pilih atau unggah gambar</span>
          </div>
        )}
      </div>
    </div>
  );
};
