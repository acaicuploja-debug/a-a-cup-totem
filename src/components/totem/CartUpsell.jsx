import React from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { Plus, Trash2 } from 'lucide-react';
import { useCart } from './CartContext';
import { toast } from 'sonner';

export default function CartUpsell({ primaryColor, onProductSelect }) {
  const { addItem, removeItem, items } = useCart();

  const { data: upsellProducts, isLoading } = useQuery({
    queryKey: ['upsell-products'],
    queryFn: async () => {
      const result = await base44.entities.Product.filter({ is_upsell: true, active: true });
      return result.sort((a, b) => (a.order || 0) - (b.order || 0));
    }
  });

  const handleAddUpsell = (product) => {
    if (product.complements && product.complements.length > 0) {
      onProductSelect(product);
      return;
    }
    addItem(product, [], 1);
    toast.success(`${product.name} adicionado!`);
  };

  const handleRemoveUpsell = (product) => {
    const itemToRemove = [...items].reverse().find(item => item.product_id === product.id);
    if (itemToRemove) {
      removeItem(itemToRemove.id);
      toast.success(`${product.name} removido!`);
    }
  };

  const getProductCountInCart = (productId) =>
    items.filter(item => item.product_id === productId).length;

  if (isLoading || !upsellProducts || upsellProducts.length === 0) return null;

  return (
    <div className="mt-6">
      <div className="flex items-center gap-2 mb-3">
        <span className="text-xl">🎁</span>
        <h3 className="text-lg font-bold text-gray-900">Leve mais e pague menos</h3>
      </div>

      <div className="grid grid-cols-2 gap-3">
        {upsellProducts.map((product, index) => {
          const hasPromo = product.promo_price && product.promo_price < product.price;
          const displayPrice = product.promo_price || product.price;
          const countInCart = getProductCountInCart(product.id);

          return (
            <motion.div
              key={product.id}
              className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden flex flex-col"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.04 }}
            >
              <button
                onClick={() => handleAddUpsell(product)}
                className="relative w-full aspect-[4/3] overflow-hidden active:opacity-90 transition-opacity"
              >
                {product.image_url ? (
                  <img src={product.image_url} alt={product.name} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center" style={{ backgroundColor: `${primaryColor}20` }}>
                    <span className="text-4xl">🍨</span>
                  </div>
                )}

                <div className="absolute top-2 left-2 flex flex-col gap-1">
                  {hasPromo && (
                    <span className="px-2 py-0.5 rounded-lg bg-red-500 text-white text-[11px] font-black shadow">
                      -{Math.round((1 - product.promo_price / product.price) * 100)}%
                    </span>
                  )}
                  {product.badges?.includes('leve_mais_pague_menos') && (
                    <span className="px-2 py-0.5 rounded-lg bg-white/95 text-gray-900 text-[11px] font-black shadow">
                      🎁 LEVE MAIS
                    </span>
                  )}
                </div>

                {countInCart > 0 && (
                  <span className="absolute top-2 right-2 min-w-[24px] h-6 px-1.5 rounded-full bg-green-500 text-white text-xs font-bold flex items-center justify-center shadow">
                    {countInCart}x
                  </span>
                )}
              </button>

              <div className="p-2.5 flex-1 flex flex-col">
                <h4 className="font-semibold text-sm text-gray-900 leading-snug line-clamp-2">
                  {product.name}
                </h4>

                <div className="mt-1 flex items-baseline gap-1.5 flex-wrap">
                  <span className="font-extrabold text-base" style={{ color: primaryColor }}>
                    R$ {displayPrice.toFixed(2)}
                  </span>
                  {hasPromo && (
                    <span className="text-xs text-gray-400 line-through">
                      R$ {product.price.toFixed(2)}
                    </span>
                  )}
                </div>

                <div className="mt-auto pt-2 flex items-center gap-1.5">
                  <button
                    onClick={() => handleAddUpsell(product)}
                    className="flex-1 h-11 rounded-xl font-bold text-sm text-white flex items-center justify-center gap-1 active:scale-[0.98] transition"
                    style={{ backgroundColor: primaryColor }}
                  >
                    <Plus className="w-4 h-4" />
                    Adicionar
                  </button>
                  {countInCart > 0 && (
                    <button
                      onClick={() => handleRemoveUpsell(product)}
                      aria-label="Remover produto extra"
                      className="w-11 h-11 rounded-xl bg-gray-100 flex items-center justify-center shrink-0 active:scale-95 transition"
                    >
                      <Trash2 className="w-4 h-4 text-gray-500" />
                    </button>
                  )}
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}