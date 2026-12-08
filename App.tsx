import React, { useState } from 'react';
import {
  LayoutDashboard,
  Video,
  BarChart3,
  Menu,
  X,
  Rocket,
  Mic2,
  BrainCircuit,
  Type,
  Eye,
  Users,
  Camera,
  MessageSquareQuote,
  Layout,
  ShoppingBag,
  PanelLeftClose,
  PanelLeftOpen,
  ArrowUpRight
} from 'lucide-react';
import DashboardView from './views/DashboardView';
import ContentForge from './views/ContentForge';
import VideoStudio from './views/VideoStudio';
import AdAnalyzer from './views/AdAnalyzer';
import AudioStudio from './views/AudioStudio';
import AIStrategist from './views/AIStrategist';
import CopywriterForge from './views/CopywriterForge';
import VisionDesigner from './views/VisionDesigner';
import UGCHub from './views/UGCHub';
import ProductPhotoDesigner from './views/ProductPhotoDesigner';
import TestimonialForge from './views/TestimonialForge';
import LandingBuilder from './views/LandingBuilder';
import AffiliateStudio from './views/AffiliateStudio';
import { AppView } from './types';
import brandCrest from './src/assets/images/adscuantix_brand_crest_1796744324482.jpg';

interface NavGroup {
  groupLabel: string;
  items: { id: AppView; label: string; icon: React.ComponentType<{ className?: string }> }[];
}

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<AppView>('dashboard');
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [crestError, setCrestError] = useState(false);

  const navGroups: NavGroup[] = [
    {
      groupLabel: 'Utama',
      items: [
        { id: 'dashboard', label: 'Dasbor Utama', icon: LayoutDashboard },
        { id: 'strategist', label: 'AI Strategist', icon: BrainCircuit },
        { id: 'analytics', label: 'Analisis Iklan', icon: BarChart3 },
      ],
    },
    {
      groupLabel: 'Konversi & Naskah',
      items: [
        { id: 'landing', label: 'Landing Page', icon: Layout },
        { id: 'copywriter', label: 'AI Copywriter', icon: Type },
        { id: 'testimonial', label: 'Testimoni AI', icon: MessageSquareQuote },
      ],
    },
    {
      groupLabel: 'Studio Visual & Video',
      items: [
        { id: 'product_photo', label: 'Foto Produk', icon: Camera },
        { id: 'content', label: 'Gambar Iklan', icon: Rocket },
        { id: 'video', label: 'Naskah Video', icon: Video },
        { id: 'vision', label: 'Vision Designer', icon: Eye },
        { id: 'ugc', label: 'UGC Hub', icon: Users },
        { id: 'affiliate', label: 'Affiliate Studio', icon: ShoppingBag },
        { id: 'audio', label: 'Studio Suara', icon: Mic2 },
      ],
    },
  ];

  const viewTitles: Record<AppView, string> = {
    dashboard: 'Pusat Kendali Kampanye',
    content: 'Kreator Gambar Iklan',
    copywriter: 'Master Copywriter',
    video: 'Naskah Video Iklan',
    vision: 'Vision Designer Sinematik',
    ugc: 'UGC Architect Hub',
    audio: 'Studio Suara & Voiceover',
    analytics: 'Analisis Performa Iklan',
    strategist: 'Strategi Iklan Meta Ads',
    product_photo: 'Studio Foto Produk',
    testimonial: 'Generator Testimoni Chat',
    landing: 'Arsitek Landing Page',
    affiliate: 'Affiliate Video Studio',
  };

  const handleNavigate = (view: AppView) => {
    setCurrentView(view);
    setIsMobileMenuOpen(false);
  };

  const renderView = () => {
    switch (currentView) {
      case 'dashboard':
        return <DashboardView onNavigate={handleNavigate} />;
      case 'content':
        return <ContentForge />;
      case 'copywriter':
        return <CopywriterForge />;
      case 'video':
        return <VideoStudio />;
      case 'vision':
        return <VisionDesigner />;
      case 'ugc':
        return <UGCHub />;
      case 'audio':
        return <AudioStudio />;
      case 'analytics':
        return <AdAnalyzer />;
      case 'strategist':
        return <AIStrategist />;
      case 'product_photo':
        return <ProductPhotoDesigner />;
      case 'testimonial':
        return <TestimonialForge />;
      case 'landing':
        return <LandingBuilder />;
      case 'affiliate':
        return <AffiliateStudio />;
      default:
        return <DashboardView onNavigate={handleNavigate} />;
    }
  };

  return (
    <div className="flex h-screen bg-[#090406] text-[#F6EFE6] font-sans overflow-hidden">
      {/* Mobile Backdrop */}
      {isMobileMenuOpen && (
        <div
          className="fixed inset-0 bg-black/75 backdrop-blur-sm z-40 md:hidden transition-opacity duration-200"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`
          fixed inset-y-0 left-0 z-50 bg-[#10060A] border-r border-[#381621] transition-transform duration-200 flex flex-col shrink-0
          md:relative md:translate-x-0
          ${isMobileMenuOpen ? 'translate-x-0 w-72' : '-translate-x-full md:translate-x-0'}
          ${isSidebarOpen ? 'md:w-68 lg:w-72' : 'md:w-20'}
        `}
      >
        {/* Brand Header */}
        <div className="px-5 py-5 border-b border-[#2C111A] flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => handleNavigate('dashboard')}
            className="flex items-center gap-3.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] rounded-xl min-w-0"
          >
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#881337] to-[#3B0816] border border-[#D4AF37]/40 flex items-center justify-center shrink-0 overflow-hidden shadow-lg shadow-[#881337]/25">
              {!crestError ? (
                <img
                  src={brandCrest}
                  alt="AdsCuanTIX"
                  referrerPolicy="no-referrer"
                  onError={() => setCrestError(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <span className="font-display font-extrabold text-sm text-[#F3D06B]">AC</span>
              )}
            </div>
            {(isSidebarOpen || isMobileMenuOpen) && (
              <div className="min-w-0">
                <div className="font-display text-lg font-bold tracking-tight text-[#FCF5DC] leading-none truncate">
                  AdsCuan<span className="text-[#D4AF37]">TIX</span>
                </div>
                <p className="text-[11px] font-medium text-[#B8A59E] mt-1 truncate">
                  Powered By Mesin Digital RDA
                </p>
              </div>
            )}
          </button>

          {isMobileMenuOpen && (
            <button
              type="button"
              onClick={() => setIsMobileMenuOpen(false)}
              aria-label="Tutup menu"
              className="md:hidden p-2 text-[#B8A59E] hover:text-white rounded-lg"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Navigation Groups */}
        <nav className="flex-1 px-3 py-4 space-y-5 overflow-y-auto custom-scrollbar">
          {navGroups.map((group) => (
            <div key={group.groupLabel} className="space-y-1">
              {(isSidebarOpen || isMobileMenuOpen) && (
                <div className="px-3 pb-1 text-[11px] font-semibold text-[#8A716A] tracking-wide">
                  {group.groupLabel}
                </div>
              )}
              {group.items.map((item) => {
                const Icon = item.icon;
                const isActive = currentView === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleNavigate(item.id)}
                    title={!isSidebarOpen ? item.label : undefined}
                    className={`w-full min-h-[42px] flex items-center gap-3.5 px-3.5 py-2.5 rounded-xl text-sm transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] ${
                      isActive
                        ? 'bg-gradient-to-r from-[#881337]/45 to-[#580C21]/25 text-[#F7E7B4] font-semibold border border-[#D4AF37]/35 shadow-sm'
                        : 'text-[#C2B0A9] hover:bg-[#1B0C11] hover:text-[#FCF5DC] border border-transparent font-medium'
                    }`}
                  >
                    <Icon
                      className={`w-[18px] h-[18px] shrink-0 ${
                        isActive ? 'text-[#F3D06B]' : 'text-[#9A8079]'
                      }`}
                    />
                    {(isSidebarOpen || isMobileMenuOpen) && (
                      <span className="truncate whitespace-nowrap">{item.label}</span>
                    )}
                  </button>
                );
              })}
            </div>
          ))}
        </nav>

        {/* Sidebar Collapse Footer */}
        <div className="p-3 border-t border-[#2C111A] hidden md:flex items-center justify-between">
          {isSidebarOpen && (
            <span className="text-[11px] font-medium text-[#8A716A] px-2 truncate">
              Mesin Digital RDA
            </span>
          )}
          <button
            type="button"
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            aria-label={isSidebarOpen ? 'Ciutkan sidebar' : 'Perluas sidebar'}
            className="p-2 text-[#9A8079] hover:text-[#F3D06B] hover:bg-[#1B0C11] rounded-lg transition-colors ml-auto"
          >
            {isSidebarOpen ? (
              <PanelLeftClose className="w-4 h-4" />
            ) : (
              <PanelLeftOpen className="w-4 h-4" />
            )}
          </button>
        </div>
      </aside>

      {/* Main Content Shell */}
      <main className="flex-1 flex flex-col h-screen overflow-hidden bg-[#090406] bg-command-grid">
        <header className="h-16 bg-[#10060A]/90 backdrop-blur-md border-b border-[#381621] flex items-center justify-between gap-6 px-4 md:px-8 sticky top-0 z-30 shrink-0">
          {/* Left Zone: Title / Breadcrumb */}
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setIsMobileMenuOpen(true)}
              aria-label="Buka navigasi"
              className="p-2 -ml-1 text-[#C2B0A9] hover:text-[#F3D06B] md:hidden rounded-lg"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="hidden sm:inline font-display text-sm font-semibold text-[#D4AF37] whitespace-nowrap shrink-0">
                AdsCuanTIX
              </span>
              <span className="hidden sm:inline text-[#542433]" aria-hidden="true">
                /
              </span>
              <h1 className="font-display text-base md:text-lg font-bold text-[#FCF5DC] tracking-tight truncate">
                {viewTitles[currentView]}
              </h1>
            </div>
          </div>

          {/* Right Zone: Brand Attribution + Primary Action */}
          <div className="flex items-center gap-4 shrink-0">
            <span className="hidden lg:inline text-xs font-medium text-[#B8A59E] whitespace-nowrap">
              Powered By Mesin Digital RDA
            </span>
            <button
              type="button"
              onClick={() =>
                handleNavigate(currentView === 'analytics' ? 'strategist' : 'analytics')
              }
              className="min-h-[38px] px-4 py-2 rounded-xl bg-gradient-to-r from-[#881337] to-[#6B0F2B] hover:from-[#9E1942] hover:to-[#7E1334] text-[#FCF5DC] border border-[#D4AF37]/40 text-xs font-semibold flex items-center gap-2 transition-colors duration-150 whitespace-nowrap shrink-0 shadow-md shadow-[#881337]/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37]"
            >
              <span>{currentView === 'analytics' ? 'Rancang Strategi' : 'Audit Iklan'}</span>
              <ArrowUpRight className="w-3.5 h-3.5 text-[#F3D06B]" />
            </button>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-4 md:p-8 custom-scrollbar">
          <div className="max-w-7xl mx-auto">{renderView()}</div>
        </div>
      </main>
    </div>
  );
};

export default App;
