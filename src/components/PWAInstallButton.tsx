import { useState } from 'react';
import { Download, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  variant?: 'header' | 'intro';
}

export function PWAInstallButton({ variant = 'header' }: PWAInstallButtonProps) {
  const { isInstallable, isInstalled, isIOS, isAndroid, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  const handleClick = async () => {
    if (isInstallable) {
      await install();
    } else {
      setShowGuide(true);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        className={
          variant === 'intro'
            ? 'inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-white/15 text-slate-100 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer'
            : 'inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold text-slate-950 bg-amber-400 hover:bg-amber-300 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer'
        }
      >
        <Download className="w-3.5 h-3.5" />
        <span>{variant === 'intro' ? 'Download App (iOS & Android)' : 'Install App'}</span>
      </button>

      {showGuide && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/75 p-4">
          <div className="w-full max-w-md rounded-2xl bg-[#0e1422] border border-amber-500/35 p-6 text-left shadow-2xl">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <Smartphone className="w-5 h-5 text-amber-400 shrink-0" />
                <h3 className="font-display text-lg font-bold text-white">
                  Download HussTown App
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                aria-label="Close install instructions"
                className="p-1 text-slate-400 hover:text-white rounded-md cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="mt-2 text-xs text-slate-300 leading-relaxed">
              Install HUSS HUSS HUSS directly onto your home screen to play full-screen with offline
              support and saved coins on Apple and Android devices.
            </p>

            <div className="mt-4 space-y-3 text-xs text-slate-200">
              <div
                className={`p-3 rounded-xl border ${
                  isIOS ? 'bg-amber-500/10 border-amber-500/40' : 'bg-slate-900 border-white/10'
                }`}
              >
                <div className="font-bold text-amber-400 mb-1">Apple iPhone / iPad (Safari)</div>
                <ol className="list-decimal list-inside space-y-1 text-slate-300">
                  <li>Open this game in Safari on your iPhone or iPad.</li>
                  <li>
                    Tap the <strong className="text-white">Share</strong> button in the bottom
                    toolbar.
                  </li>
                  <li>
                    Scroll down and tap <strong className="text-white">Add to Home Screen</strong>,
                    then tap <strong className="text-white">Add</strong>.
                  </li>
                </ol>
              </div>

              <div
                className={`p-3 rounded-xl border ${
                  isAndroid
                    ? 'bg-amber-500/10 border-amber-500/40'
                    : 'bg-slate-900 border-white/10'
                }`}
              >
                <div className="font-bold text-emerald-400 mb-1">Android (Chrome)</div>
                <ol className="list-decimal list-inside space-y-1 text-slate-300">
                  <li>Open this game in Chrome on your Android phone.</li>
                  <li>
                    Tap the <strong className="text-white">⋮ Menu</strong> button in the top-right
                    corner.
                  </li>
                  <li>
                    Tap <strong className="text-white">Install App</strong> or{' '}
                    <strong className="text-white">Add to Home Screen</strong>.
                  </li>
                </ol>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="mt-5 w-full py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-bold transition-colors cursor-pointer"
            >
              Got It
            </button>
          </div>
        </div>
      )}
    </>
  );
}
