import React, { useState, useMemo } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import TotemHeader from '../TotemHeader';
import ProductCard from '../ProductCard';
import CartButton from '../CartButton';
import { Loader2, LayoutGrid, UtensilsCrossed } from 'lucide-react';

export default function TotemCatalog({
  settings,
  primaryColor,
  onSelectProduct,
  onCartClick,
  onBack
}) {
  const [selectedCategory, setSelectedCategory] = useState(null);
  const accent = primaryColor || '#6B21A8';

  const { data: allCategories } = useQuery({
    queryKey: ['categories'],
    queryFn: () => base44.entities.Category.filter({ active: true }, 'order')
  });

  const categories = useMemo(() => {
    return allCategories?.filter(cat => !cat.pdv_only) || [];
  }, [allCategories]);

  const { data: rawProducts, isLoading } = useQuery({
    queryKey: ['catalog-products', selectedCategory?.id],
    queryFn: async () => {
      const filter = { active: true, is_upsell: false, pdv_only: false };
      if (selectedCategory?.id) filter.category_id = selectedCategory.id;
      return base44.entities.Product.filter(filter);
    },
    staleTime: 0
  });

  const { data: ranking } = useQuery({
    queryKey: ['product-popularity'],
    queryFn: async () => {
      const res = await base44.functions.invoke('getProductPopularity');
      return res.data?.ranking || [];
    },
    enabled: !selectedCategory,
    staleTime: 60 * 1000
  });

  const popularity = useMemo(() => {
    const map = {};
    (ranking || []).forEach((entry, index) => {
      map[entry.product_id] = { count: entry.count, rank: index + 1 };
    });
    return map;
  }, [ranking]);

  const products = useMemo(() => {
    if (!rawProducts) return [];
    const byOrder = [...rawProducts].sort((a, b) => (a.order || 0) - (b.order || 0));
    // Categoria selecionada: mantém a ordem cadastrada. Em "Todos": mais pedidos primeiro.
    if (selectedCategory?.id) return byOrder;
    return byOrder.sort((a, b) => (popularity[b.id]?.count || 0) - (popularity[a.id]?.count || 0));
  }, [rawProducts, selectedCategory, popularity]);

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col pb-32">
      <TotemHeader
        title={settings?.store_name || 'Cardápio'}
        logoUrl={settings?.logo_url}
        showCart
        onCartClick={onCartClick}
        primaryColor={primaryColor}
        wide
      />

      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar de categorias */}
        <aside className="w-36 md:w-44 flex-shrink-0 bg-white border-r border-gray-100 flex flex-col gap-1.5 p-2.5 overflow-y-auto">
          <button
            onClick={() => setSelectedCategory(null)}
            className={`w-full flex flex-col items-center gap-1.5 rounded-2xl px-2 py-2.5 text-xs font-semibold transition-all ${
              !selectedCategory ? '' : 'text-gray-600 hover:bg-gray-50'
            }`}
            style={
              !selectedCategory
                ? { backgroundColor: `${accent}12`, color: accent, boxShadow: `inset 0 0 0 1.5px ${accent}30` }
                : {}
            }
          >
            <span
              className="flex h-10 w-10 items-center justify-center rounded-xl"
              style={{ backgroundColor: !selectedCategory ? `${accent}1F` : '#F3F4F6' }}
            >
              <LayoutGrid
                className="h-5 w-5"
                style={{ color: !selectedCategory ? accent : '#6B7280' }}
              />
            </span>
            <span className="text-center leading-tight">Todos</span>
          </button>

          {categories.map(cat => {
            const active = selectedCategory?.id === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat)}
                className={`w-full flex flex-col items-center gap-1.5 rounded-2xl px-2 py-2.5 text-xs font-semibold transition-all ${
                  active ? '' : 'text-gray-600 hover:bg-gray-50'
                }`}
                style={
                  active
                    ? { backgroundColor: `${accent}12`, color: accent, boxShadow: `inset 0 0 0 1.5px ${accent}30` }
                    : {}
                }
              >
                <span
                  className="flex h-10 w-10 items-center justify-center rounded-xl overflow-hidden"
                  style={{ backgroundColor: active ? `${accent}1F` : '#F3F4F6' }}
                >
                  {cat.image_url ? (
                    <img src={cat.image_url} alt={cat.name} className="h-full w-full object-cover" />
                  ) : (
                    <UtensilsCrossed
                      className="h-5 w-5"
                      style={{ color: active ? accent : '#6B7280' }}
                    />
                  )}
                </span>
                <span className="text-center leading-tight line-clamp-2">{cat.name}</span>
              </button>
            );
          })}
        </aside>

        {/* Grade de produtos */}
        <main className="flex-1 overflow-y-auto p-3 md:p-6">
          {selectedCategory && (
            <h2 className="text-lg md:text-xl font-bold text-gray-900 mb-4">
              {selectedCategory.name}
            </h2>
          )}

          {isLoading ? (
            <div className="flex items-center justify-center py-20">
              <Loader2 className="w-10 h-10 animate-spin" style={{ color: accent }} />
            </div>
          ) : products.length === 0 ? (
            <div className="text-center py-20">
              <p className="text-gray-500 text-lg">Nenhum produto disponível</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3 md:gap-5">
              {products.map((product, index) => {
                const popularityRank = popularity[product.id]?.rank;
                const topRank =
                  !selectedCategory && popularityRank && popularityRank <= 3 ? popularityRank : null;
                return (
                  <motion.div
                    key={product.id}
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.04 }}
                  >
                    <ProductCard
                      product={product}
                      rank={topRank}
                      onClick={() => onSelectProduct(product)}
                      primaryColor={primaryColor}
                    />
                  </motion.div>
                );
              })}
            </div>
          )}
        </main>
      </div>

      <CartButton onClick={onCartClick} primaryColor={primaryColor} />
    </div>
  );
}