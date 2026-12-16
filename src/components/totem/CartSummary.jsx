import React from 'react';

export default function CartSummary({ subtotal, discount, total, appliedCoupon, primaryColor }) {
  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm px-4 py-4">
      <div className="flex items-center justify-between text-base text-gray-500">
        <span>Subtotal</span>
        <span className="font-semibold text-gray-700">R$ {subtotal.toFixed(2)}</span>
      </div>

      {discount > 0 && (
        <div className="flex items-center justify-between text-base mt-2 text-green-600">
          <span className="font-semibold">
            Desconto{appliedCoupon ? ` · ${appliedCoupon.code}` : ''}
          </span>
          <span className="font-bold">- R$ {discount.toFixed(2)}</span>
        </div>
      )}

      <div className="mt-3 pt-3 border-t border-dashed border-gray-200 flex items-end justify-between">
        <span className="text-sm font-bold uppercase tracking-wide text-gray-500">
          Total
        </span>
        <span className="text-2xl font-extrabold leading-none" style={{ color: primaryColor }}>
          R$ {total.toFixed(2)}
        </span>
      </div>
    </div>
  );
}