import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Tag, X, Loader2, AlertCircle } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { useCart } from './CartContext';

export default function CartCoupon({ primaryColor }) {
  const { subtotal, appliedCoupon, setAppliedCoupon } = useCart();
  const [couponCode, setCouponCode] = useState('');
  const [applyingCoupon, setApplyingCoupon] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const canApply = !!couponCode.trim() && !applyingCoupon;

  const applyCoupon = async () => {
    if (!couponCode.trim() || applyingCoupon) return;
    setApplyingCoupon(true);
    setFeedback(null);
    try {
      const coupons = await base44.entities.Coupon.filter({ code: couponCode, active: true });
      if (coupons.length === 0) {
        setFeedback({ type: 'error', message: 'Cupom inválido' });
        setApplyingCoupon(false);
        return;
      }

      const coupon = coupons[0];

      if (coupon.expires_at && new Date(coupon.expires_at) < new Date()) {
        setFeedback({ type: 'error', message: 'Cupom expirado' });
        setApplyingCoupon(false);
        return;
      }

      if (coupon.max_uses && coupon.used_count >= coupon.max_uses) {
        setFeedback({ type: 'error', message: 'Cupom esgotado' });
        setApplyingCoupon(false);
        return;
      }

      if (coupon.min_order_value && subtotal < coupon.min_order_value) {
        setFeedback({ type: 'error', message: `Pedido mínimo: R$ ${coupon.min_order_value.toFixed(2)}` });
        setApplyingCoupon(false);
        return;
      }

      setAppliedCoupon(coupon);
      setFeedback(null);
      setCouponCode('');
    } catch (error) {
      setFeedback({ type: 'error', message: 'Erro ao aplicar cupom' });
    }
    setApplyingCoupon(false);
  };

  if (appliedCoupon) {
    return (
      <div className="bg-green-50 border border-green-200 rounded-2xl px-4 py-3 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-9 h-9 rounded-full bg-green-100 flex items-center justify-center shrink-0">
            <Tag className="w-4 h-4 text-green-700" />
          </div>
          <div className="min-w-0">
            <p className="font-bold text-green-800 text-sm truncate">
              Cupom {appliedCoupon.code}
            </p>
            <p className="text-xs text-green-700 font-medium">
              {appliedCoupon.discount_type === 'percentage'
                ? `${appliedCoupon.discount_value}% de desconto`
                : `R$ ${appliedCoupon.discount_value.toFixed(2)} de desconto`
              }
            </p>
          </div>
        </div>
        <button
          onClick={() => { setAppliedCoupon(null); setFeedback(null); }}
          aria-label="Remover cupom"
          className="w-9 h-9 rounded-full bg-green-100 flex items-center justify-center shrink-0 active:scale-95 transition"
        >
          <X className="w-4 h-4 text-green-700" />
        </button>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-3">
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Tag className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <Input
            value={couponCode}
            onChange={(e) => { setCouponCode(e.target.value.toUpperCase()); setFeedback(null); }}
            onKeyDown={(e) => { if (e.key === 'Enter') applyCoupon(); }}
            placeholder="Código do cupom"
            className="pl-11 h-12 text-base rounded-xl bg-gray-50"
          />
        </div>
        <button
          onClick={applyCoupon}
          disabled={!canApply}
          className={`h-12 px-5 rounded-xl font-bold text-base shrink-0 flex items-center justify-center min-w-[96px] active:scale-95 transition ${
            canApply ? 'text-white' : 'bg-gray-100 text-gray-400'
          }`}
          style={canApply ? { backgroundColor: primaryColor } : {}}
        >
          {applyingCoupon ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Aplicar'}
        </button>
      </div>

      {feedback && (
        <p className="mt-2 flex items-center gap-1.5 text-sm font-semibold text-red-600">
          <AlertCircle className="w-4 h-4 shrink-0" />
          {feedback.message}
        </p>
      )}
    </div>
  );
}