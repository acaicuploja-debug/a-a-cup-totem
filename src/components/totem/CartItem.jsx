import React from 'react';
import { Minus, Plus, Trash2 } from 'lucide-react';
import { motion } from 'framer-motion';

export default function CartItem({
  item,
  onUpdateQuantity,
  onRemove,
  primaryColor
}) {
  const complementsText = (item.complements || [])
    .map(c => `${c.qty > 1 ? `${c.qty}x ` : ''}${c.name}${c.price > 0 ? ` (+R$ ${(c.price * (c.qty || 1)).toFixed(2)})` : ''}`)
    .join(' · ');

  return (
    <motion.div
      className="bg-white rounded-2xl p-3 shadow-sm border border-gray-100"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: 20 }}
      layout
    >
      <div className="flex gap-3">
        {item.product_image ? (
          <img
            src={item.product_image}
            alt={item.product_name}
            className="w-24 h-24 rounded-xl object-cover flex-shrink-0"
          />
        ) : (
          <div
            className="w-24 h-24 rounded-xl flex items-center justify-center flex-shrink-0"
            style={{ backgroundColor: `${primaryColor}15` }}
          >
            <span className="text-3xl">🍨</span>
          </div>
        )}

        <div className="flex-1 min-w-0 flex flex-col">
          <div className="flex items-start justify-between gap-2">
            <h3 className="font-bold text-gray-900 text-base leading-snug line-clamp-2">
              {item.product_name}
            </h3>
            <button
              onClick={() => onRemove(item.id)}
              aria-label="Remover produto"
              className="w-9 h-9 shrink-0 rounded-full bg-gray-100 flex items-center justify-center active:scale-95 transition"
            >
              <Trash2 className="w-4 h-4 text-gray-500" />
            </button>
          </div>

          {complementsText && (
            <p className="text-xs text-gray-500 leading-snug mt-1 line-clamp-3">
              {complementsText}
            </p>
          )}

          <div className="flex items-end justify-between gap-2 mt-auto pt-2">
            <div className="flex items-center gap-1 rounded-full bg-gray-100 p-1">
              <button
                onClick={() => onUpdateQuantity(item.id, item.quantity - 1)}
                disabled={item.quantity <= 1}
                aria-label="Diminuir quantidade"
                className="w-9 h-9 rounded-full bg-white shadow-sm flex items-center justify-center active:scale-95 transition disabled:opacity-40 disabled:active:scale-100"
              >
                <Minus className="w-4 h-4 text-gray-700" />
              </button>

              <span className="w-7 text-center font-bold text-gray-900">
                {item.quantity}
              </span>

              <button
                onClick={() => onUpdateQuantity(item.id, item.quantity + 1)}
                aria-label="Aumentar quantidade"
                className="w-9 h-9 rounded-full flex items-center justify-center active:scale-95 transition"
                style={{ backgroundColor: primaryColor }}
              >
                <Plus className="w-4 h-4 text-white" />
              </button>
            </div>

            <span className="font-extrabold text-lg leading-none" style={{ color: primaryColor }}>
              R$ {item.total.toFixed(2)}
            </span>
          </div>
        </div>
      </div>
    </motion.div>
  );
}