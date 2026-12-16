import React from 'react';
import { motion } from 'framer-motion';
import ProductBadge from './ProductBadge';
import PopularityBadge from './PopularityBadge';

export default function ProductCard({ product, onClick, primaryColor, rank }) {
  const accent = primaryColor || '#6B21A8';
  const hasPromo = product.promo_price && product.promo_price < product.price;

  return (
    <motion.button
      onClick={onClick}
      className="group flex h-full w-full flex-col overflow-hidden rounded-3xl bg-white text-left shadow-sm ring-1 ring-black/[0.04] transition-shadow duration-300 hover:shadow-md active:scale-[0.98]"
      whileTap={{ scale: 0.98 }}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
    >
      {/* Fotografia */}
      <div className="relative aspect-square w-full overflow-hidden bg-gray-100">
        {product.image_url ? (
          <img
            src={product.image_url}
            alt={product.name}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div
            className="flex h-full w-full items-center justify-center"
            style={{ backgroundColor: `${accent}14` }}
          >
            <span className="text-4xl">🍨</span>
          </div>
        )}

        {/* Sombra superior suave para leitura dos selos */}
        <div className="pointer-events-none absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-black/25 to-transparent" />

        {product.badges && product.badges.length > 0 && (
          <div className="absolute left-2.5 top-2.5 flex flex-wrap gap-1">
            {product.badges.map(badge => (
              <ProductBadge key={badge} type={badge} />
            ))}
          </div>
        )}

        {rank ? (
          <div className="absolute right-2.5 top-2.5">
            <PopularityBadge rank={rank} primaryColor={primaryColor} />
          </div>
        ) : null}
      </div>

      {/* Conteúdo */}
      <div className="flex flex-1 flex-col gap-1 p-3 md:p-4">
        <h3 className="text-sm md:text-base font-semibold leading-snug text-gray-900 line-clamp-2">
          {product.name}
        </h3>

        {product.description && (
          <p className="text-xs md:text-sm leading-snug text-gray-500 line-clamp-2">
            {product.description}
          </p>
        )}

        <div className="mt-auto flex flex-wrap items-baseline gap-x-2 gap-y-1 pt-2">
          {hasPromo ? (
            <>
              <span
                className="whitespace-nowrap text-lg md:text-xl font-bold"
                style={{ color: accent }}
              >
                R$ {product.promo_price.toFixed(2)}
              </span>
              <span className="whitespace-nowrap text-xs md:text-sm text-gray-400 line-through">
                R$ {product.price.toFixed(2)}
              </span>
              <span className="whitespace-nowrap rounded-full bg-red-500 px-1.5 py-0.5 text-[10px] font-bold text-white">
                -{Math.round((1 - product.promo_price / product.price) * 100)}%
              </span>
            </>
          ) : (
            <span
              className="whitespace-nowrap text-lg md:text-xl font-bold"
              style={{ color: accent }}
            >
              R$ {product.price.toFixed(2)}
            </span>
          )}
        </div>
      </div>
    </motion.button>
  );
}