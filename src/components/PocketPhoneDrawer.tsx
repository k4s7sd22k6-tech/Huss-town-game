import { FormEvent, useState } from 'react';
import { Car, Check, Send, Smartphone, Wine, X } from 'lucide-react';
import { ChatMessage, FomoInvite, formatHuss } from '../game/types';

interface PocketPhoneDrawerProps {
  playerName: string;
  messages: ChatMessage[];
  activeInvite: FomoInvite | null;
  nowMs: number;
  onReplyInvite: (replyText: string, intent: 'stay_huss' | 'pull_up' | 'drink' | 'custom') => void;
  onSendChatText: (text: string) => void;
  onClose: () => void;
}

const PHONE_QUICK_REPLIES = [
  'Locked in hussing rn!',
  'Omw to Ama2kFest!',
  'Save me a drink!',
];

export function PocketPhoneDrawer({
  playerName,
  messages,
  activeInvite,
  nowMs,
  onReplyInvite,
  onSendChatText,
  onClose,
}: PocketPhoneDrawerProps) {
  const [input, setInput] = useState('');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const cleaned = input.trim();
    if (!cleaned) return;
    if (activeInvite) {
      onReplyInvite(cleaned, 'custom');
    } else {
      onSendChatText(cleaned);
    }
    setInput('');
  };

  const inviteRemainingSec = activeInvite
    ? Math.max(0, Math.ceil((activeInvite.expiresAt - nowMs) / 1000))
    : 0;

  return (
    <aside
      aria-label="BloxPhone Messages"
      className="fixed right-3 sm:right-5 top-14 z-40 w-[min(305px,90vw)] max-h-[calc(100dvh-72px)] flex flex-col rounded-[24px] bg-[#0a0f1c]/98 border-2 border-slate-700/90 shadow-2xl overflow-hidden"
    >
      {/* Smartphone Top Bezel / Speaker Bar */}
      <div className="flex items-center justify-between gap-2 px-3.5 py-2.5 bg-slate-900 border-b border-white/10 shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <Smartphone className="w-4 h-4 text-amber-400 shrink-0" />
          <div className="min-w-0">
            <div className="text-xs font-extrabold text-white leading-tight truncate">
              BloxPhone
            </div>
            <div className="text-[10px] text-slate-400 leading-tight truncate">
              Town Texts · {playerName}
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close phone"
          className="p-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Active Incoming Invite Card (Lives Inside Phone, Never Big Screen!) */}
      {activeInvite && (
        <div className="p-2.5 bg-slate-900/95 border-b border-amber-400/35 shrink-0">
          <div className="flex items-center justify-between gap-2 text-[11px]">
            <span className="font-bold text-amber-400 truncate">
              {activeInvite.sender} · {activeInvite.location}
            </span>
            <span className="font-mono-num text-slate-400 shrink-0">
              {inviteRemainingSec}s
            </span>
          </div>
          <p className="mt-1 text-xs text-slate-100 leading-snug">
            &ldquo;{activeInvite.message}&rdquo;
          </p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() =>
                onReplyInvite('Locked in hussing rn! Catch yall later.', 'stay_huss')
              }
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 text-[11px] font-extrabold cursor-pointer"
            >
              <Check className="w-3 h-3" />
              Stay &amp; Huss +{formatHuss(activeInvite.rewardHuss)}c
            </button>
            <button
              type="button"
              onClick={() =>
                onReplyInvite(`Driving to ${activeInvite.location} rn!`, 'pull_up')
              }
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-100 text-[11px] font-semibold cursor-pointer"
            >
              <Car className="w-3 h-3 text-sky-400" />
              Drive Over
            </button>
            <button
              type="button"
              onClick={() => onReplyInvite('Save me a cold drink!', 'drink')}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-100 text-[11px] font-semibold cursor-pointer"
            >
              <Wine className="w-3 h-3 text-rose-400" />
              Save Drink
            </button>
          </div>
        </div>
      )}

      {/* Scrollable Chat Thread */}
      <div className="flex-1 min-h-[120px] max-h-[240px] overflow-y-auto p-3 space-y-2 bg-[#0b1120]">
        {messages.slice(-12).map((msg) => (
          <div
            key={msg.id}
            className={`flex ${msg.fromMe ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-[85%] rounded-2xl px-3 py-1.5 text-xs leading-snug ${
                msg.fromMe
                  ? 'bg-amber-400 text-slate-950 font-medium rounded-br-sm'
                  : 'bg-slate-800 text-slate-100 rounded-bl-sm'
              }`}
            >
              {!msg.fromMe && (
                <div className="text-[10px] font-bold text-amber-400 mb-0.5">
                  {msg.sender}
                  {msg.location ? ` · ${msg.location}` : ''}
                </div>
              )}
              <span>{msg.text}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Quick Replies + Input */}
      <div className="p-2.5 bg-slate-900 border-t border-white/10 space-y-2 shrink-0">
        <div className="flex flex-wrap gap-1">
          {PHONE_QUICK_REPLIES.map((qr) => (
            <button
              key={qr}
              type="button"
              onClick={() => {
                if (activeInvite) {
                  onReplyInvite(qr, 'custom');
                } else {
                  onSendChatText(qr);
                }
              }}
              className="px-2 py-1 rounded-md bg-slate-800 hover:bg-slate-700 text-[10px] font-semibold text-slate-200 cursor-pointer whitespace-nowrap"
            >
              {qr}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="flex items-center gap-1.5">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Text reply..."
            maxLength={90}
            className="flex-1 min-w-0 px-2.5 py-1.5 rounded-lg bg-slate-950 border border-white/12 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-amber-400"
          />
          <button
            type="submit"
            disabled={!input.trim()}
            aria-label="Send message"
            className="p-2 rounded-lg bg-amber-400 hover:bg-amber-300 disabled:opacity-40 text-slate-950 cursor-pointer shrink-0"
          >
            <Send className="w-3.5 h-3.5" />
          </button>
        </form>
      </div>
    </aside>
  );
}
