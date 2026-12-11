import { FormEvent, useState } from 'react';
import { Disc3, MessageCircle, Send, Sparkles, X } from 'lucide-react';
import {
  ConcertNpcProfile,
  MUSIC_STATIONS,
  MusicGenreId,
} from '../game/types';

interface ConcertChatModalProps {
  npc: ConcertNpcProfile;
  lastLine: string;
  activeGenre: MusicGenreId;
  onSelectReply: (replyIdx: number) => void;
  onSendCustom: (text: string) => void;
  onRequestGenre: (genre: MusicGenreId) => void;
  onClose: () => void;
}

const DJ_REQUEST_GENRES: MusicGenreId[] = [
  'amapiano',
  'sgija',
  'afrobeats',
  'hiphop',
  'house',
  'rnb',
];

export function ConcertChatModal({
  npc,
  lastLine,
  activeGenre,
  onSelectReply,
  onSendCustom,
  onRequestGenre,
  onClose,
}: ConcertChatModalProps) {
  const [customText, setCustomText] = useState('');
  const isDj = npc.id === 'dj_nosleep' || npc.id === 'mia_studs';

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const cleaned = customText.trim();
    if (!cleaned) return;
    onSendCustom(cleaned);
    setCustomText('');
  };

  return (
    <div className="pointer-events-none fixed inset-x-3 bottom-3 sm:bottom-5 z-40 flex justify-center safe-px">
      <div className="pointer-events-auto w-[min(460px,94vw)] max-h-[78vh] overflow-y-auto rounded-2xl bg-[#0d121f]/96 border border-amber-400/45 shadow-2xl p-3.5 sm:p-4">
        {/* Header */}
        <div className="flex items-start justify-between gap-2 pb-2.5 border-b border-white/10">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <MessageCircle className="w-4 h-4 text-amber-400 shrink-0" />
              <span className="font-display text-sm sm:text-base font-extrabold text-white truncate">
                {npc.name}
              </span>
              <span className="text-[11px] font-semibold text-amber-300 truncate">
                · {npc.role}
              </span>
            </div>
            <div className="text-[11px] text-slate-400 mt-0.5">
              {npc.venue === 'ama2kfest' ? 'Ama2kFest Concert Crowd' : 'Pregame Party Lawn'}
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close chat"
            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* NPC Speech Line */}
        <div className="mt-2.5 rounded-xl bg-slate-900 border border-white/8 px-3 py-2.5 text-xs sm:text-sm text-slate-100 leading-snug">
          &ldquo;{lastLine}&rdquo;
        </div>

        {/* Quick Dialogue Options */}
        <div className="mt-2.5 space-y-1.5">
          {npc.replies.map((opt, idx) => (
            <button
              key={opt.playerText}
              type="button"
              onClick={() => onSelectReply(idx)}
              className="w-full text-left flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-slate-800/90 hover:bg-amber-400 hover:text-slate-950 text-slate-100 text-xs font-semibold transition-colors cursor-pointer group"
            >
              <span className="leading-snug">{opt.playerText}</span>
              <span className="inline-flex items-center gap-1 font-mono-num text-[11px] text-emerald-400 group-hover:text-slate-900 shrink-0 whitespace-nowrap">
                <Sparkles className="w-3 h-3" />
                +{opt.vibeBonus}%{opt.coinTip ? ` · +${opt.coinTip}c` : ''}
              </span>
            </button>
          ))}
        </div>

        {/* DJ Live Genre Request Row */}
        {isDj && (
          <div className="mt-3 pt-2.5 border-t border-white/10">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold text-amber-300 mb-1.5">
              <Disc3 className="w-3.5 h-3.5" />
              Request Live DJ Genre
            </div>
            <div className="flex flex-wrap gap-1.5">
              {DJ_REQUEST_GENRES.map((gId) => {
                const st = MUSIC_STATIONS.find((s) => s.id === gId)!;
                const active = activeGenre === gId;
                return (
                  <button
                    key={gId}
                    type="button"
                    onClick={() => onRequestGenre(gId)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-colors cursor-pointer whitespace-nowrap ${
                      active
                        ? 'bg-amber-400 text-slate-950'
                        : 'bg-slate-800 hover:bg-slate-700 text-slate-200'
                    }`}
                  >
                    {st.genre}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Custom Message Input */}
        <form onSubmit={handleSubmit} className="mt-2.5 flex items-center gap-1.5">
          <input
            type="text"
            value={customText}
            onChange={(e) => setCustomText(e.target.value)}
            placeholder={`Say something to ${npc.name}...`}
            maxLength={85}
            className="flex-1 min-w-0 px-3 py-2 rounded-xl bg-slate-900 border border-white/12 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-amber-400"
          />
          <button
            type="submit"
            disabled={!customText.trim()}
            className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 disabled:opacity-40 text-slate-950 text-xs font-extrabold cursor-pointer whitespace-nowrap shrink-0"
          >
            <Send className="w-3.5 h-3.5" />
            Say
          </button>
        </form>
      </div>
    </div>
  );
}
