import { FormEvent, useState } from 'react';
import { Play, User, WifiOff } from 'lucide-react';
import { formatHuss } from '../game/types';
import { PWAInstallButton } from './PWAInstallButton';

interface SwishaIntroScreenProps {
  initialName: string;
  savedCoins: number;
  onStart: (chosenName: string) => void;
}

export function SwishaIntroScreen({
  initialName,
  savedCoins,
  onStart,
}: SwishaIntroScreenProps) {
  const [nameInput, setNameInput] = useState(initialName);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const cleaned = nameInput.trim().slice(0, 18);
    onStart(cleaned || 'SwishaPlayer');
  };

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-[#090d16]/90 p-3 sm:p-6 overflow-y-auto safe-px">
      <div className="w-full max-w-2xl rounded-2xl bg-[#0e1422] border border-amber-500/35 p-4 sm:p-7 text-center shadow-2xl my-auto">
        <div className="flex flex-col items-center">
          <img
            src="/pwa-512x512.png"
            alt="HUSS TOWN Official App Icon"
            className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl border-2 border-amber-400/75 shadow-2xl mb-2.5"
          />
          <p className="font-mono-num text-[11px] sm:text-sm font-semibold tracking-[0.22em] text-amber-400">
            brought to you by SWISHA
          </p>
        </div>

        <h1 className="mt-1 sm:mt-2 font-display text-3xl sm:text-5xl font-extrabold tracking-tight text-white [text-wrap:balance]">
          HUSS TOWN
        </h1>
        <p className="mt-1 font-display text-sm sm:text-base font-semibold text-slate-300">
          Open-World City Life · 8 Careers · Cars &amp; Motorcycles · Mansions · Nightclubs
        </p>

        {savedCoins > 0 && (
          <p className="mt-2 font-mono-num text-xs sm:text-sm font-semibold text-emerald-400">
            Saved Progress Loaded · {formatHuss(savedCoins)} Huss Coins Ready
          </p>
        )}

        <p className="mt-2.5 text-xs sm:text-sm text-slate-300 leading-relaxed max-w-lg mx-auto">
          Explore Police HQ, Hospital, Huss Mall, Bank &amp; Golden Beach. Work 8 careers, buy
          cars &amp; motorcycles with custom neon paint, own beach villas with pools, blast Amapiano
          on the car radio, and party or brawl inside Pregame &amp; Ama2k Super-Club.
        </p>

        <form onSubmit={handleSubmit} className="mt-4 max-w-md mx-auto text-left">
          <label
            htmlFor="player-name-input"
            className="flex items-center gap-1.5 text-xs font-semibold text-slate-300 mb-1"
          >
            <User className="w-3.5 h-3.5 text-amber-400" />
            Choose Your Character Name
          </label>
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
            <input
              id="player-name-input"
              type="text"
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              placeholder="Enter your Huss Town name..."
              maxLength={18}
              autoComplete="nickname"
              className="flex-1 min-w-0 px-3.5 py-2.5 rounded-xl bg-slate-900 border border-white/15 text-sm font-semibold text-white placeholder:text-slate-500 focus:outline-none focus:border-amber-400"
            />
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-2 px-6 py-2.5 sm:py-3 rounded-xl bg-amber-400 hover:bg-amber-300 active:scale-[0.98] text-slate-950 font-display font-extrabold text-sm sm:text-base tracking-tight transition-transform cursor-pointer shadow-lg whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-white"
            >
              <Play className="w-4 h-4 fill-current" />
              Play Full Screen
            </button>
          </div>

          <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
            <PWAInstallButton variant="intro" />
          </div>
        </form>

        <div className="mt-3.5 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-[11px] text-slate-400">
          <span>Drag Screen: Look 360°</span>
          <span aria-hidden="true">·</span>
          <span>M: Interactive City Map</span>
          <span aria-hidden="true">·</span>
          <span className="inline-flex items-center gap-1 text-emerald-400 font-semibold">
            <WifiOff className="w-3 h-3" />
            Works Offline
          </span>
        </div>
      </div>
    </div>
  );
}
