import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ShoppingCart } from 'lucide-react';
import { useCart } from './CartContext';

export default function CartButton({ onClick, primaryColor }) {
  const { itemCount, total } = useCart();
  const accent = primaryColor || '#6B21A8';

  if (itemCount === 0) return null;

  return (
    <AnimatePresence>
      <motion.button
        onClick={onClick}
        className="fixed inset-x-4 bottom-4 z-50 flex items-center gap-3 rounded-2xl px-4 py-3.5 text-white shadow-lg"
        style={{ backgroundColor: accent }}
        initial={{ y: 100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 100, opacity: 0 }}
        transition={{ type: 'spring', stiffness: 300, damping: 28 }}
        whileTap={{ scale: 0.98 }}
      >
        <div className="relative flex-shrink-0">
          <ShoppingCart className="h-6 w-6" strokeWidth={2} />
          <motion.span
            key={itemCount}
            initial={{ scale: 0.6 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', stiffness: 400, damping: 18 }}
            className="absolute -top-2 -right-2 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-white px-1 text-[11px] font-bold ring-1 ring-black/5"
            style={{ color: accent }}
          >
            {itemCount}
          </motion.span>
        </div>

        <span className="text-base font-semibold">Ver carrinho</span>

        <span className="ml-auto whitespace-nowrap text-lg font-bold">
          R$ {total.toFixed(2)}
        </span>
      </motion.button>
    </AnimatePresence>
  );
}