import React from 'react';
import { Trophy } from 'lucide-react';

export default function PopularityBadge({ rank, primaryColor }) {
  if (!rank) return null;
  const accent = primaryColor || '#6B21A8';

  return (
    <span
      className="inline-flex items-center gap-1 rounded-full bg-white/95 px-2 py-0.5 text-[10px] md:text-[11px] font-bold shadow-sm ring-1 ring-black/5 backdrop-blur-sm"
      style={{ color: accent }}
    >
      <Trophy className="h-3 w-3" strokeWidth={2.25} />
      Top {rank}
    </span>
  );
}