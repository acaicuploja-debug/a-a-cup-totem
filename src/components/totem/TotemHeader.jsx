import React from 'react';
import { ChevronLeft, ShoppingCart } from 'lucide-react';
import { motion } from 'framer-motion';
import { useCart } from './CartContext';

export default function TotemHeader({
  title,
  showBack = false,
  onBack,
  showCart = false,
  onCartClick,
  logoUrl,
  primaryColor,
  wide = false,
  notice
}) {
  const { itemCount } = useCart();
  const accent = primaryColor || '#6B21A8';

  return (
    <motion.header
      className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-gray-100 px-4 md:px-6 py-3.5"
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
    >
      <div className={`flex items-center justify-between gap-4 ${wide ? 'w-full' : 'max-w-xl mx-auto'}`}>
        <div className="flex items-center gap-3 min-w-0">
          {showBack && (
            <button
              onClick={onBack}
              aria-label="Voltar"
              className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center hover:bg-gray-200 active:scale-95 transition"
            >
              <ChevronLeft className="w-6 h-6 text-gray-600" />
            </button>
          )}

          {logoUrl && !showBack ? (
            <img src={logoUrl} alt="Logo" className="h-11 max-w-[220px] object-contain" />
          ) : (
            <h1 className="text-xl font-bold truncate" style={{ color: accent }}>
              {title}
            </h1>
          )}
        </div>

        {showCart && itemCount > 0 && (
          <button
            onClick={onCartClick}
            aria-label="Abrir carrinho"
            className="relative w-12 h-12 rounded-2xl flex items-center justify-center active:scale-95 transition"
            style={{ backgroundColor: `${accent}12`, boxShadow: `inset 0 0 0 1px ${accent}22` }}
          >
            <ShoppingCart className="w-6 h-6" style={{ color: accent }} strokeWidth={2} />
            <motion.span
              key={itemCount}
              initial={{ scale: 0.6 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', stiffness: 400, damping: 18 }}
              className="absolute -top-1.5 -right-1.5 min-w-[22px] h-[22px] px-1 rounded-full text-white text-[11px] font-bold flex items-center justify-center ring-2 ring-white"
              style={{ backgroundColor: accent }}
            >
              {itemCount}
            </motion.span>
          </button>
        )}
      </div>

      {notice && (
        <div className={`mt-2 ${wide ? 'w-full' : 'max-w-xl mx-auto'}`}>
          {notice}
        </div>
      )}
    </motion.header>
  );
}