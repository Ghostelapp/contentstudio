import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { GraphicAspectRatio, GraphicStyle, GraphicGenerationRecord } from '../types';
import { PlatformGraphic } from '../components/VisualGraphics';
import {
  Sparkles,
  Download,
  Copy,
  Check,
  Image as ImageIcon,
  Wand2,
  Layers,
  Sliders,
  Type,
  Maximize2,
  RefreshCw,
  Share2,
  Palette,
  Layout,
  ExternalLink,
  Trash2,
  Calendar,
  Eye,
} from 'lucide-react';
import confetti from 'canvas-confetti';

export const GraphicsStudioView: React.FC = () => {
  const { user, token, brands, activeBrandId, showToast, openPaywall, setActiveTab, t } = useApp();

  const [prompt, setPrompt] = useState('');
  const [aspectRatio, setAspectRatio] = useState<GraphicAspectRatio>('1:1');
  const [style, setStyle] = useState<GraphicStyle>('photorealistic');
  const [platform, setPlatform] = useState('Instagram');
  const [overlayText, setOverlayText] = useState('');
  const [subheadText, setSubheadText] = useState('');
  const [brandName, setBrandName] = useState('');
  const [textPosition, setTextPosition] = useState<'top' | 'center' | 'bottom'>('bottom');
  const [textTheme, setTextTheme] = useState<'dark_glass' | 'light_glass' | 'neon' | 'clean'>('dark_glass');
  const [enhancePrompt, setEnhancePrompt] = useState(true);

  const [isGenerating, setIsGenerating] = useState(false);
  const [graphicsHistory, setGraphicsHistory] = useState<GraphicGenerationRecord[]>([]);
  const [selectedGraphic, setSelectedGraphic] = useState<GraphicGenerationRecord | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const stageRef = useRef<HTMLDivElement>(null);

  const activeBrand = brands.find((b) => b.id === activeBrandId);

  useEffect(() => {
    if (activeBrand && !brandName) {
      setBrandName(activeBrand.name);
    }
  }, [activeBrand]);

  useEffect(() => {
    fetchGraphicsHistory();
  }, [token]);

  const fetchGraphicsHistory = async () => {
    try {
      const res = await fetch('/api/v1/graphics', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        setGraphicsHistory(data.graphics || []);
        if (data.graphics && data.graphics.length > 0 && !selectedGraphic) {
          setSelectedGraphic(data.graphics[0]);
        }
      }
    } catch (err) {
      console.error('Failed to load graphics history:', err);
    }
  };

  const handleGenerate = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!prompt.trim()) {
      showToast('Wprowadź opis lub pomysł na grafikę', 'error');
      return;
    }

    setIsGenerating(true);
    try {
      const res = await fetch('/api/v1/generate-image', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          prompt: prompt.trim(),
          aspectRatio,
          style,
          platform,
          overlayText: overlayText.trim(),
          subheadText: subheadText.trim(),
          brandName: brandName.trim() || activeBrand?.name || user?.name || '',
          enhancePrompt,
        }),
      });

      if (!res.ok) {
        const errData = await res.json();
        if (errData.limitReached) {
          openPaywall();
        } else {
          showToast(errData.error || 'Błąd generowania grafiki', 'error');
        }
        setIsGenerating(false);
        return;
      }

      const data = await res.json();
      if (data.graphic) {
        setGraphicsHistory((prev) => [data.graphic, ...prev]);
        setSelectedGraphic(data.graphic);
        confetti({ particleCount: 40, spread: 50, origin: { y: 0.6 } });
        showToast('Wygenerowano nową grafikę postu!', 'success');
      }
    } catch (err: any) {
      showToast(err.message || 'Błąd sieci podczas generowania', 'error');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleCopyLink = (url: string, id: string) => {
    navigator.clipboard.writeText(url);
    setCopiedKey(id);
    showToast('Skopiowano link do grafiki!', 'success');
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const handleDownload = (imageUrl: string, filename: string) => {
    const a = document.createElement('a');
    a.href = imageUrl;
    a.target = '_blank';
    a.download = `${filename || 'ai-graphic'}.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    showToast('Rozpoczynanie pobierania...', 'info');
  };

  // Preset styles
  const stylesList: { id: GraphicStyle; label: string; icon: string; desc: string }[] = [
    { id: 'photorealistic', label: 'Fotorealizm', icon: '📸', desc: 'Zdjęcie studyjne 8K' },
    { id: 'luxury_editorial', label: 'Luxury Editorial', icon: '✨', desc: 'Styl magazynowy VOGUE' },
    { id: 'minimalist_graphic', label: 'Minimalist Design', icon: '📐', desc: 'Czysta kompozycja z przestrzenią' },
    { id: '3d_render', label: 'Render 3D', icon: '🧊', desc: 'Gładki render Cinema4D' },
    { id: 'cyberpunk_neon', label: 'Cyberpunk Neon', icon: '⚡️', desc: 'Mroczny klimat z neonami' },
    { id: 'vibrant_gradient', label: 'Gradient & Fluid', icon: '🎨', desc: 'Modny płynny gradient' },
    { id: 'flat_illustration', label: 'Ilustracja Flat', icon: '✍️', desc: 'Nowoczesna sztuka wektorowa' },
    { id: 'dark_brutalist', label: 'Dark Brutalism', icon: '🖤', desc: 'Wysoki kontrast, styl studio.rare' },
  ];

  // Aspect ratio mapping
  const aspectRatios: { id: GraphicAspectRatio; label: string; ratioClass: string; desc: string }[] = [
    { id: '1:1', label: 'Kwadrat 1:1', ratioClass: 'aspect-square', desc: 'Instagram / FB Feed' },
    { id: '4:5', label: 'Portret 4:5', ratioClass: 'aspect-[4/5]', desc: 'Instagram Feed (Większy zasięg)' },
    { id: '9:16', label: 'Pion 9:16', ratioClass: 'aspect-[9/16]', desc: 'Stories / Reels / TikTok' },
    { id: '16:9', label: 'Poziom 16:9', ratioClass: 'aspect-video', desc: 'YouTube / Banner / X' },
    { id: '3:4', label: 'Pion 3:4', ratioClass: 'aspect-[3/4]', desc: 'Klasyczny format portretowy' },
  ];

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-zinc-200 dark:border-zinc-800">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 font-mono text-[11px] font-bold uppercase tracking-wider mb-2 border border-blue-200 dark:border-blue-900">
            <Sparkles className="w-3.5 h-3.5" />
            <span>AI GRAPHICS STUDIO // POSTS & STORIES</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-zinc-900 dark:text-white uppercase tracking-tight font-display">
            Generator Grafik i Banerów AI
          </h1>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1 max-w-2xl">
            Generuj profesjonalne oprawy wizualne do postów, relacji Stories, banerów reklamowych i okładek w pełnej rozdzielczości z dopasowanymi napisami!
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setActiveTab('create')}
            className="py-2.5 px-4 rounded-xl bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-800 dark:text-zinc-200 font-bold text-xs transition-colors flex items-center gap-2"
          >
            <Wand2 className="w-4 h-4 text-blue-500" />
            <span>Generator Treści Tekstowych</span>
          </button>
        </div>
      </div>

      {/* Main Studio Workspace Grid */}
      <div className="grid lg:grid-cols-12 gap-8 items-start">
        {/* Left Form Column (5 Cols) */}
        <div className="lg:col-span-5 space-y-6">
          <form onSubmit={handleGenerate} className="bg-white dark:bg-zinc-900 rounded-3xl p-5 sm:p-6 border border-zinc-200 dark:border-zinc-800 shadow-xs space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-zinc-100 dark:border-zinc-800">
              <span className="text-xs font-bold text-zinc-900 dark:text-white uppercase tracking-wider flex items-center gap-1.5">
                <Sliders className="w-3.5 h-3.5 text-blue-600" />
                Parametry Grafiki
              </span>
              <span className="text-[10px] font-mono uppercase bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 px-2 py-0.5 rounded-md font-bold">
                PRO ENGINE: FLUX AI
              </span>
            </div>

            {/* Prompt Input Area */}
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-zinc-800 dark:text-zinc-200 flex items-center justify-between">
                <span>Pomysł / Opis Grafiki <span className="text-rose-500">*</span></span>
                <span className="text-[10px] text-zinc-400">np. kawa nitro, zegarek luxury, tło biznesowe</span>
              </label>
              <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                rows={3}
                placeholder="np. Nowoczesna szklanka kawy cold brew z pływającymi kostkami lodu na ciemnym, marmurowym blacie w złotym świetle..."
                className="w-full p-3 text-xs rounded-2xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800/80 text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 leading-relaxed placeholder-zinc-400"
                required
              />
            </div>

            {/* Platform & Format Preset */}
            <div className="space-y-1.5">
              <label className="block text-[11px] font-bold text-zinc-700 dark:text-zinc-300">
                Format & Proporcje Obrazu
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {aspectRatios.map((ar) => (
                  <button
                    key={ar.id}
                    type="button"
                    onClick={() => setAspectRatio(ar.id)}
                    className={`p-2.5 rounded-xl border text-left transition-all flex flex-col justify-between ${
                      aspectRatio === ar.id
                        ? 'border-blue-600 bg-blue-50 dark:bg-blue-950/50 text-blue-900 dark:text-blue-100 ring-2 ring-blue-500/20'
                        : 'border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-800/50 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-300'
                    }`}
                  >
                    <span className="text-xs font-bold">{ar.label}</span>
                    <span className="text-[9px] text-zinc-400 mt-1">{ar.desc}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Visual Style Grid */}
            <div className="space-y-1.5">
              <label className="block text-[11px] font-bold text-zinc-700 dark:text-zinc-300">
                Styl Artystyczny
              </label>
              <div className="grid grid-cols-2 gap-2">
                {stylesList.map((st) => (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => setStyle(st.id)}
                    className={`p-2.5 rounded-xl border text-left transition-all flex items-center gap-2.5 ${
                      style === st.id
                        ? 'border-blue-600 bg-blue-50 dark:bg-blue-950/50 text-blue-900 dark:text-blue-100 font-bold'
                        : 'border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-800/50 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-300'
                    }`}
                  >
                    <span className="text-base shrink-0">{st.icon}</span>
                    <div className="min-w-0">
                      <div className="text-xs font-bold truncate">{st.label}</div>
                      <div className="text-[9px] text-zinc-400 truncate">{st.desc}</div>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Text Overlay Section */}
            <div className="pt-3 border-t border-zinc-100 dark:border-zinc-800 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-zinc-800 dark:text-zinc-200 flex items-center gap-1.5">
                  <Type className="w-3.5 h-3.5 text-purple-500" />
                  <span>Nakładka Tekstowa (Opcjonalna)</span>
                </span>
                <span className="text-[10px] text-zinc-400">Automatyczny layout</span>
              </div>

              <div className="space-y-2">
                <div>
                  <label className="block text-[10px] font-bold uppercase text-zinc-500 mb-1">
                    Główny Nagłówek
                  </label>
                  <input
                    type="text"
                    value={overlayText}
                    onChange={(e) => setOverlayText(e.target.value)}
                    placeholder="np. KICKSTART YOUR SUMMER ⚡️"
                    className="w-full py-2 px-3 text-xs rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-zinc-900 dark:text-white"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[10px] font-bold uppercase text-zinc-500 mb-1">
                      Podtytuł
                    </label>
                    <input
                      type="text"
                      value={subheadText}
                      onChange={(e) => setSubheadText(e.target.value)}
                      placeholder="np. Rabat 20% dla pierwszych 50 osób"
                      className="w-full py-2 px-3 text-xs rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-zinc-900 dark:text-white"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold uppercase text-zinc-500 mb-1">
                      Nazwa Marki / Tag
                    </label>
                    <input
                      type="text"
                      value={brandName}
                      onChange={(e) => setBrandName(e.target.value)}
                      placeholder="np. @ApexBrand"
                      className="w-full py-2 px-3 text-xs rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-zinc-900 dark:text-white font-mono"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 pt-1">
                  <div>
                    <label className="block text-[10px] font-bold uppercase text-zinc-500 mb-1">
                      Pozycja Napisu
                    </label>
                    <select
                      value={textPosition}
                      onChange={(e) => setTextPosition(e.target.value as any)}
                      className="w-full py-1.5 px-2 text-xs rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-zinc-900 dark:text-white"
                    >
                      <option value="bottom">Dół Obrazu</option>
                      <option value="center">Środek (Poster)</option>
                      <option value="top">Góra Obrazu</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold uppercase text-zinc-500 mb-1">
                      Styl Banera
                    </label>
                    <select
                      value={textTheme}
                      onChange={(e) => setTextTheme(e.target.value as any)}
                      className="w-full py-1.5 px-2 text-xs rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-zinc-900 dark:text-white"
                    >
                      <option value="dark_glass">Ciemne Szkło (Glassmorphism)</option>
                      <option value="light_glass">Jasne Szkło (Light Glass)</option>
                      <option value="neon">Neonowy Akcent (#00FF41)</option>
                      <option value="clean">Minimalistyczny Bez Tła</option>
                    </select>
                  </div>
                </div>
              </div>
            </div>

            {/* AI Auto Prompt Polish Switch */}
            <div className="flex items-center justify-between p-3 rounded-2xl bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-700/60">
              <div className="flex items-center gap-2">
                <Wand2 className="w-4 h-4 text-amber-500 shrink-0" />
                <div>
                  <div className="text-xs font-bold text-zinc-900 dark:text-white">Autokorekta Promptu przez Gemini</div>
                  <div className="text-[10px] text-zinc-400">Przekształca twój gest w kinowy prompt 8K</div>
                </div>
              </div>
              <input
                type="checkbox"
                checked={enhancePrompt}
                onChange={(e) => setEnhancePrompt(e.target.checked)}
                className="w-4 h-4 accent-blue-600 rounded cursor-pointer"
              />
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isGenerating}
              className="w-full py-4 px-6 rounded-2xl bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white font-black text-xs uppercase tracking-widest shadow-lg shadow-blue-500/25 active:scale-98 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {isGenerating ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Renderowanie Grafiki FLUX AI...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 text-amber-300" />
                  <span>Wygeneruj Grafikę AI</span>
                </>
              )}
            </button>
          </form>
        </div>

        {/* Right Stage & Canvas Preview (7 Cols) */}
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-white dark:bg-zinc-900 rounded-3xl p-5 sm:p-6 border border-zinc-200 dark:border-zinc-800 shadow-xs space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-zinc-100 dark:border-zinc-800">
              <span className="text-xs font-bold text-zinc-900 dark:text-white uppercase tracking-wider flex items-center gap-2">
                <Eye className="w-4 h-4 text-blue-500" />
                <span>Podgląd Płótna & Nakładki</span>
              </span>

              {selectedGraphic && (
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleCopyLink(selectedGraphic.imageUrl, selectedGraphic.id)}
                    className="p-2 rounded-xl bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-200 transition-colors text-xs font-bold flex items-center gap-1.5"
                    title="Kopiuj link"
                  >
                    {copiedKey === selectedGraphic.id ? (
                      <Check className="w-3.5 h-3.5 text-emerald-500" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                    <span className="hidden sm:inline">Kopiuj Link</span>
                  </button>

                  <button
                    onClick={() => handleDownload(selectedGraphic.imageUrl, selectedGraphic.title)}
                    className="p-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white transition-colors text-xs font-bold flex items-center gap-1.5 shadow-xs"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Pobierz PNG</span>
                  </button>
                </div>
              )}
            </div>

            {/* Stage Container */}
            <div className="flex items-center justify-center bg-[#090909] border border-zinc-800 rounded-2xl p-4 min-h-[420px] relative overflow-hidden">
              {isGenerating ? (
                <div className="flex flex-col items-center justify-center space-y-4 py-16 text-center">
                  <div className="relative">
                    <div className="w-16 h-16 rounded-full border-4 border-blue-500/20 border-t-blue-500 animate-spin" />
                    <Sparkles className="w-6 h-6 text-amber-400 absolute inset-0 m-auto animate-pulse" />
                  </div>
                  <div className="space-y-1">
                    <h4 className="text-sm font-bold text-white uppercase tracking-wider font-mono">
                      GENEROWANIE OBRAZU KINOWEGO
                    </h4>
                    <p className="text-xs text-zinc-400 max-w-sm">
                      Model FLUX AI renderuje oświetlenie, detale oraz teksturę w wysokiej rozdzielczości...
                    </p>
                  </div>
                </div>
              ) : selectedGraphic ? (
                <div
                  ref={stageRef}
                  className={`relative w-full max-w-md mx-auto rounded-2xl overflow-hidden border border-zinc-700/80 shadow-2xl transition-all ${
                    aspectRatios.find((a) => a.id === selectedGraphic.aspectRatio)?.ratioClass || 'aspect-square'
                  }`}
                >
                  {/* Base AI Image */}
                  <img
                    src={selectedGraphic.imageUrl}
                    alt={selectedGraphic.title}
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />

                  {/* Rendered Overlay Card */}
                  {(overlayText || selectedGraphic.overlayText || subheadText || selectedGraphic.subheadText) && (
                    <div
                      className={`absolute inset-x-3 p-4 rounded-2xl backdrop-blur-md transition-all flex flex-col gap-1.5 ${
                        textPosition === 'top'
                          ? 'top-3'
                          : textPosition === 'center'
                          ? 'top-1/2 -translate-y-1/2'
                          : 'bottom-3'
                      } ${
                        textTheme === 'dark_glass'
                          ? 'bg-black/70 border border-white/10 text-white shadow-2xl'
                          : textTheme === 'light_glass'
                          ? 'bg-white/80 border border-black/10 text-black shadow-2xl'
                          : textTheme === 'neon'
                          ? 'bg-black/85 border border-[#00FF41]/40 text-[#00FF41] shadow-[0_0_20px_rgba(0,255,65,0.2)]'
                          : 'bg-transparent text-white drop-shadow-md'
                      }`}
                    >
                      {(brandName || selectedGraphic.brandName) && (
                        <div className="text-[10px] font-mono uppercase tracking-widest font-extrabold opacity-80 flex items-center gap-1">
                          <Sparkles className="w-2.5 h-2.5" />
                          <span>{brandName || selectedGraphic.brandName}</span>
                        </div>
                      )}

                      {(overlayText || selectedGraphic.overlayText) && (
                        <h3 className="text-sm sm:text-base font-black uppercase tracking-tight leading-tight font-display">
                          {overlayText || selectedGraphic.overlayText}
                        </h3>
                      )}

                      {(subheadText || selectedGraphic.subheadText) && (
                        <p className="text-[11px] font-medium leading-normal opacity-90">
                          {subheadText || selectedGraphic.subheadText}
                        </p>
                      )}
                    </div>
                  )}

                  {/* Format & Style Badge */}
                  <div className="absolute top-3 right-3 px-2 py-1 rounded-lg bg-black/60 backdrop-blur-md text-[9px] font-mono font-bold uppercase text-zinc-300 border border-white/10 flex items-center gap-1">
                    <PlatformGraphic platform={selectedGraphic.platform} size="xs" />
                    <span>{selectedGraphic.aspectRatio}</span>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center text-center p-8 space-y-3">
                  <div className="w-16 h-16 rounded-2xl bg-zinc-800/80 border border-zinc-700 flex items-center justify-center text-zinc-500">
                    <ImageIcon className="w-8 h-8" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-white uppercase tracking-wider font-mono">
                      BRAK WYBRANEJ GRAFIKI
                    </h4>
                    <p className="text-xs text-zinc-400 max-w-xs mt-1">
                      Wpisz opis po lewej stronie i kliknij „Wygeneruj Grafikę AI”, aby rozpocząć tworzenie oprawy wizualnej!
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Prompt details if graphic is active */}
            {selectedGraphic && (
              <div className="p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200 dark:border-zinc-700/60 space-y-2">
                <div className="flex items-center justify-between text-xs font-bold text-zinc-800 dark:text-zinc-200">
                  <span>Rozwinięty Prompt AI (Kinowy):</span>
                  <span className="font-mono text-[10px] text-zinc-400">{selectedGraphic.style}</span>
                </div>
                <p className="text-xs text-zinc-600 dark:text-zinc-300 font-mono leading-relaxed bg-white dark:bg-zinc-900 p-3 rounded-xl border border-zinc-200 dark:border-zinc-800 select-all">
                  {selectedGraphic.enhancedPrompt || selectedGraphic.prompt}
                </p>
              </div>
            )}
          </div>

          {/* History Gallery */}
          {graphicsHistory.length > 0 && (
            <div className="bg-white dark:bg-zinc-900 rounded-3xl p-5 sm:p-6 border border-zinc-200 dark:border-zinc-800 shadow-xs space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-zinc-100 dark:border-zinc-800">
                <span className="text-xs font-bold text-zinc-900 dark:text-white uppercase tracking-wider flex items-center gap-1.5">
                  <Layers className="w-4 h-4 text-purple-500" />
                  <span>Twoje Wygenerowane Grafiki ({graphicsHistory.length})</span>
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {graphicsHistory.map((gfx) => {
                  const isSelected = selectedGraphic?.id === gfx.id;
                  return (
                    <div
                      key={gfx.id}
                      onClick={() => setSelectedGraphic(gfx)}
                      className={`group relative rounded-2xl overflow-hidden border cursor-pointer transition-all aspect-square ${
                        isSelected
                          ? 'border-blue-600 ring-2 ring-blue-500/30 shadow-lg'
                          : 'border-zinc-200 dark:border-zinc-800 hover:border-zinc-400 dark:hover:border-zinc-600'
                      }`}
                    >
                      <img
                        src={gfx.imageUrl}
                        alt={gfx.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        referrerPolicy="no-referrer"
                      />

                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-80 group-hover:opacity-100 transition-opacity p-2.5 flex flex-col justify-end">
                        <span className="text-[10px] font-bold text-white line-clamp-1 leading-tight">
                          {gfx.overlayText || gfx.title}
                        </span>
                        <span className="text-[9px] font-mono text-zinc-300 uppercase">
                          {gfx.aspectRatio} • {gfx.style}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
