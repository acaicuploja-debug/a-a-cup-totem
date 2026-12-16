import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ShoppingBag, Plus, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import TotemHeader from '../TotemHeader';
import CartItem from '../CartItem';
import CartUpsell from '../CartUpsell';
import CartCoupon from '../CartCoupon';
import CartSummary from '../CartSummary';
import { useCart } from '../CartContext';
import { toast } from 'sonner';

export default function TotemCart({
  primaryColor,
  onContinueShopping,
  onProceed,
  onBack,
  onProductSelect
}) {
  const { items, updateItemQuantity, removeItem, subtotal, discount, total, appliedCoupon } = useCart();

  const handleProceed = () => {
    const hasNonUpsellItem = items.some(item => !item.is_upsell);
    if (!hasNonUpsellItem) {
      toast.error('⚠️ Você só tem produtos extras no carrinho. Adicione pelo menos um produto do cardápio principal para continuar!', {
        duration: 5000
      });
      return;
    }
    onProceed();
  };

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50">
        <TotemHeader
          title="Carrinho"
          showBack
          onBack={onBack}
          primaryColor={primaryColor}
          compact
        />

        <div className="flex flex-col items-center justify-center px-4 py-20">
          <div
            className="w-24 h-24 rounded-full flex items-center justify-center mb-6"
            style={{ backgroundColor: `${primaryColor}15` }}
          >
            <ShoppingBag
              className="w-12 h-12"
              style={{ color: primaryColor }}
            />
          </div>

          <h2 className="text-2xl font-bold text-gray-900 mb-2">
            Carrinho Vazio
          </h2>
          <p className="text-gray-500 text-center mb-8">
            Adicione produtos ao seu carrinho para continuar
          </p>

          <Button
            onClick={onContinueShopping}
            className="h-14 px-8 text-lg font-semibold rounded-xl text-white"
            style={{ backgroundColor: primaryColor }}
          >
            <Plus className="w-5 h-5 mr-2" />
            Adicionar Produtos
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-56">
      <TotemHeader
        title="Carrinho"
        showBack
        onBack={onBack}
        primaryColor={primaryColor}
        compact
      />

      <main className="max-w-xl mx-auto px-4 pt-4">
        <div className="space-y-3">
          <AnimatePresence>
            {items.map(item => (
              <CartItem
                key={item.id}
                item={item}
                onUpdateQuantity={updateItemQuantity}
                onRemove={removeItem}
                primaryColor={primaryColor}
              />
            ))}
          </AnimatePresence>
        </div>

        <div className="mt-4 space-y-3">
          <CartCoupon primaryColor={primaryColor} />
          <CartSummary
            subtotal={subtotal}
            discount={discount}
            total={total}
            appliedCoupon={appliedCoupon}
            primaryColor={primaryColor}
          />
        </div>

        <CartUpsell primaryColor={primaryColor} onProductSelect={onProductSelect} />
      </main>

      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 px-4 pt-3 pb-4 shadow-2xl">
        <div className="max-w-xl mx-auto space-y-2">
          <Button
            onClick={handleProceed}
            className="w-full h-16 text-lg font-bold rounded-2xl text-white active:scale-[0.99] transition"
            style={{ backgroundColor: primaryColor }}
          >
            Continuar com o pedido
            <ArrowRight className="w-5 h-5 ml-2" />
          </Button>

          <Button
            variant="outline"
            onClick={onContinueShopping}
            className="w-full h-14 text-base font-bold rounded-2xl border-2 active:scale-[0.99] transition"
          >
            <Plus className="w-5 h-5 mr-2" />
            Comprar mais
          </Button>
        </div>
      </div>
    </div>
  );
}