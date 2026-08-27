import React from 'react';
import { useApp } from '../context/AppContext';
import { Wifi, Battery, Signal, Smartphone, Monitor } from 'lucide-react';

export const MobileSimulatorWrapper: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { deviceMode, setDeviceMode } = useApp();

  if (deviceMode === 'web') {
    return <>{children}</>;
  }

  const isIos = deviceMode === 'ios';

  return (
    <div className="min-h-screen bg-zinc-950 py-8 px-4 flex flex-col items-center justify-center">
      {/* Device Mode Switcher floating bar */}
      <div className="mb-4 flex items-center gap-2 bg-zinc-900/90 border border-zinc-800 p-1.5 rounded-2xl shadow-xl backdrop-blur-md">
        <span className="text-[11px] font-bold text-zinc-400 px-2 uppercase tracking-wider">
          Mobile Frame Mode:
        </span>
        <button
          onClick={() => setDeviceMode('web')}
          className="px-3 py-1 text-xs font-semibold rounded-xl text-zinc-400 hover:text-white flex items-center gap-1 transition-colors"
        >
          <Monitor className="w-3.5 h-3.5" />
          <span>Exit Frame (Web)</span>
        </button>
        <button
          onClick={() => setDeviceMode('ios')}
          className={`px-3 py-1 text-xs font-semibold rounded-xl flex items-center gap-1 transition-all ${
            isIos ? 'bg-blue-600 text-white' : 'text-zinc-400 hover:text-white'
          }`}
        >
          <Smartphone className="w-3.5 h-3.5" />
          <span>iPhone 15 Pro</span>
        </button>
        <button
          onClick={() => setDeviceMode('android')}
          className={`px-3 py-1 text-xs font-semibold rounded-xl flex items-center gap-1 transition-all ${
            !isIos ? 'bg-emerald-600 text-white' : 'text-zinc-400 hover:text-white'
          }`}
        >
          <Smartphone className="w-3.5 h-3.5" />
          <span>Pixel 8</span>
        </button>
      </div>

      {/* Realistic Phone Device Frame */}
      <div
        className={`w-full max-w-[400px] h-[840px] bg-white dark:bg-zinc-950 border-[12px] ${
          isIos ? 'border-zinc-800 rounded-[50px]' : 'border-zinc-800 rounded-[40px]'
        } shadow-2xl shadow-blue-500/10 overflow-hidden flex flex-col relative ring-1 ring-zinc-700`}
      >
        {/* Status Bar */}
        <div className="h-10 px-6 flex items-center justify-between text-xs text-zinc-900 dark:text-white shrink-0 select-none bg-white dark:bg-zinc-900 border-b border-zinc-100 dark:border-zinc-800">
          <span className="font-bold text-[11px]">9:41</span>

          {/* iOS Dynamic Island / Android Camera Hole */}
          {isIos ? (
            <div className="w-24 h-4 bg-black rounded-full" />
          ) : (
            <div className="w-3.5 h-3.5 bg-zinc-950 rounded-full ring-1 ring-zinc-700" />
          )}

          <div className="flex items-center gap-1.5 opacity-80">
            <Signal className="w-3 h-3" />
            <Wifi className="w-3 h-3" />
            <Battery className="w-3.5 h-3.5" />
          </div>
        </div>

        {/* Inner Phone Screen Content */}
        <div className="flex-1 overflow-y-auto bg-zinc-50 dark:bg-zinc-950">
          {children}
        </div>

        {/* Home Indicator Bar (iOS) */}
        {isIos && (
          <div className="h-4 bg-white dark:bg-zinc-900 flex items-center justify-center shrink-0">
            <div className="w-32 h-1 bg-zinc-400 dark:bg-zinc-600 rounded-full" />
          </div>
        )}
      </div>
    </div>
  );
};
