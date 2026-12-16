import React from 'react';
import { Check, Plus, Minus } from 'lucide-react';

export default function ComplementWizardItem({
  item,
  isSelected,
  qty,
  canSelectMore,
  multiply,
  primaryColor,
  onToggle,
  onIncrement,
  onDecrement
}) {
  const priceBadge = !item.price ? (
    <span className="px-2 py-0.5 bg-green-100 text-green-700 text-xs font-bold rounded-full">
      GRÁTIS
    </span>
  ) : (
    <span className="text-sm font-semibold text-gray-500">
      + R$ {(item.price * (multiply ? qty || 1 : 1)).toFixed(2)}
    </span>
  );

  if (multiply) {
    return (
      <div
        className={`flex items-center justify-between gap-3 p-4 rounded-xl border-2 ${
          isSelected ? '' : 'border-gray-200'
        }`}
        style={isSelected ? { borderColor: primaryColor, backgroundColor: `${primaryColor}10` } : {}}
      >
        <div className="flex items-center gap-3 min-w-0">
          {item.image_url && (
            <img src={item.image_url} alt={item.name} className="w-12 h-12 rounded-xl object-cover shrink-0" />
          )}
          <div className="min-w-0">
            <p className="font-semibold text-gray-900 truncate">{item.name}</p>
            <div className="mt-0.5">{priceBadge}</div>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {isSelected && (
            <button
              onClick={() => onDecrement(item)}
              className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center active:scale-95 transition"
            >
              <Minus className="w-4 h-4 text-gray-600" />
            </button>
          )}
          {isSelected && (
            <span className="w-8 text-center text-lg font-bold" style={{ color: primaryColor }}>
              {qty}
            </span>
          )}
          <button
            onClick={() => canSelectMore && onIncrement(item)}
            disabled={!canSelectMore && !isSelected}
            className={`w-10 h-10 rounded-full flex items-center justify-center active:scale-95 transition ${
              canSelectMore || isSelected ? '' : 'opacity-40'
            }`}
            style={{ backgroundColor: `${primaryColor}20` }}
          >
            <Plus className="w-4 h-4" style={{ color: primaryColor }} />
          </button>
        </div>
      </div>
    );
  }

  return (
    <button
      onClick={() => (isSelected || canSelectMore) && onToggle(item)}
      disabled={!isSelected && !canSelectMore}
      className={`w-full flex items-center justify-between gap-3 p-4 rounded-xl border-2 text-left transition-all ${
        isSelected ? '' : 'border-gray-200'
      } ${!isSelected && !canSelectMore ? 'opacity-50' : ''}`}
      style={isSelected ? { borderColor: primaryColor, backgroundColor: `${primaryColor}10` } : {}}
    >
      <div className="flex items-center gap-3 min-w-0">
        <div
          className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 ${
            isSelected ? '' : 'border-2 border-gray-300'
          }`}
          style={isSelected ? { backgroundColor: primaryColor } : {}}
        >
          {isSelected && <Check className="w-4 h-4 text-white" />}
        </div>
        {item.image_url && (
          <img src={item.image_url} alt={item.name} className="w-12 h-12 rounded-xl object-cover shrink-0" />
        )}
        <div className="min-w-0">
          <p className="font-semibold text-gray-900 truncate">{item.name}</p>
          <div className="mt-0.5">{priceBadge}</div>
        </div>
      </div>
    </button>
  );
}