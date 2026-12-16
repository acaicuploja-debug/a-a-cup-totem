import React, { useEffect, useRef } from 'react';
import { Check, Plus, Minus, AlertCircle, CheckCircle2 } from 'lucide-react';
import { motion } from 'framer-motion';

export default function ComplementSelector({ 
  group, 
  selectedItems, 
  onToggle,
  onIncrement,
  onDecrement,
  primaryColor,
  onMaxReached
}) {
  const selectedCount = group.allow_multiply
    ? selectedItems.reduce((s, i) => s + (i.qty || 1), 0)
    : selectedItems.length;
  const canSelectMore = !group.max || selectedCount < group.max;
  const meetsMinimum = !group.min || selectedCount >= group.min;
  const isRequired = !!group.required;
  const minRequired = group.min || 0;
  const remaining = Math.max(0, minRequired - selectedCount);
  const ruleText = group.min && group.max
    ? (group.min === group.max ? `Escolha exatamente ${group.min}` : `Escolha de ${group.min} a ${group.max}`)
    : group.min
      ? `Escolha no mínimo ${group.min}`
      : group.max
        ? `Escolha até ${group.max}`
        : null;
  const prevCountRef = useRef(selectedCount);
  
  useEffect(() => {
    if (group.required && group.max && selectedCount === group.max && prevCountRef.current < selectedCount) {
      setTimeout(() => {
        onMaxReached?.();
      }, 400);
    }
    prevCountRef.current = selectedCount;
  }, [selectedCount, group.required, group.max, onMaxReached]);
  
  return (
    <div className="mb-6">
      <div className="flex items-start justify-between gap-3 mb-2">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h4 className="font-bold text-gray-900 text-lg">{group.name}</h4>
            <span
              className={`px-2 py-0.5 rounded-md text-[11px] font-bold uppercase tracking-wide ${
                isRequired ? 'bg-red-100 text-red-700' : 'bg-gray-100 text-gray-500'
              }`}
            >
              {isRequired ? 'Obrigatório' : 'Opcional'}
            </span>
          </div>
          {ruleText && (
            <p className={`text-base font-semibold mt-1 ${isRequired && !meetsMinimum ? 'text-amber-700' : 'text-gray-700'}`}>
              {ruleText}
            </p>
          )}
        </div>
        <span
          className={`shrink-0 px-3 py-1 rounded-full text-sm font-bold ${
            isRequired
              ? (meetsMinimum ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-800')
              : 'bg-gray-100 text-gray-600'
          }`}
        >
          {selectedCount} {selectedCount === 1 ? 'selecionado' : 'selecionados'}
        </span>
      </div>

      {isRequired && (
        <div
          className={`mb-3 flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-semibold ${
            meetsMinimum ? 'bg-green-50 text-green-700' : 'bg-amber-50 text-amber-800'
          }`}
        >
          {meetsMinimum ? (
            <CheckCircle2 className="w-4 h-4 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 shrink-0" />
          )}
          <span>
            {meetsMinimum
              ? (group.max && selectedCount >= group.max
                  ? 'Máximo atingido — pronto para continuar'
                  : 'Mínimo atingido — pronto para continuar')
              : `Faltam ${remaining} ${remaining === 1 ? 'opção' : 'opções'} para continuar`}
          </span>
        </div>
      )}
      
      <div className="space-y-2">
        {group.items?.map((item, idx) => {
          const selectedItem = selectedItems.find(s => s.name === item.name);
          const isSelected = !!selectedItem;
          const itemQty = selectedItem?.qty || 0;
          const canSelect = isSelected || canSelectMore;

          if (group.allow_multiply) {
            return (
              <motion.div
                key={idx}
                className={`w-full flex items-center justify-between p-4 rounded-xl border-2 transition-all ${
                  isSelected ? 'border-current' : 'border-gray-200'
                }`}
                style={isSelected ? { borderColor: primaryColor, backgroundColor: `${primaryColor}10` } : {}}
              >
                <div className="flex items-center gap-3">
                  {item.image_url && (
                    <img src={item.image_url} alt={item.name} className="w-12 h-12 rounded-xl object-cover flex-shrink-0" />
                  )}
                  <div>
                    <span className="font-medium text-gray-900">{item.name}</span>
                    <div className="flex items-center gap-2 mt-0.5">
                      {item.price === 0 && (
                        <span className="px-2 py-0.5 bg-green-100 text-green-700 text-xs font-bold rounded-full">GRÁTIS</span>
                      )}
                      {item.price > 0 && (
                        <span className="text-sm font-semibold text-gray-500">
                          + R$ {(item.price * (itemQty || 1)).toFixed(2)}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {isSelected && (
                    <button
                      onClick={() => onDecrement(item)}
                      className="w-9 h-9 rounded-full bg-gray-100 flex items-center justify-center"
                    >
                      <Minus className="w-4 h-4 text-gray-600" />
                    </button>
                  )}
                  {isSelected && (
                    <span className="w-8 text-center text-lg font-bold" style={{ color: primaryColor }}>
                      {itemQty}
                    </span>
                  )}
                  <button
                    onClick={() => canSelectMore && onIncrement(item)}
                    disabled={!canSelectMore && !isSelected}
                    className={`w-9 h-9 rounded-full flex items-center justify-center ${
                      canSelectMore ? '' : 'opacity-40 cursor-not-allowed'
                    }`}
                    style={{ backgroundColor: `${primaryColor}20` }}
                  >
                    <Plus className="w-4 h-4" style={{ color: primaryColor }} />
                  </button>
                </div>
              </motion.div>
            );
          }

          return (
            <motion.button
              key={idx}
              onClick={() => canSelect && onToggle(item)}
              disabled={!canSelect}
              className={`w-full flex items-center justify-between p-4 rounded-xl border-2 transition-all ${
                isSelected 
                  ? 'border-current bg-opacity-10' 
                  : 'border-gray-200 hover:border-gray-300'
              } ${!canSelect ? 'opacity-50 cursor-not-allowed' : ''}`}
              style={isSelected ? { 
                borderColor: primaryColor, 
                backgroundColor: `${primaryColor}10` 
              } : {}}
              whileTap={canSelect ? { scale: 0.98 } : {}}
            >
              <div className="flex items-center gap-3">
                <div 
                  className={`w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 ${
                    isSelected ? 'text-white' : 'border-2 border-gray-300'
                  }`}
                  style={isSelected ? { backgroundColor: primaryColor } : {}}
                >
                  {isSelected && <Check className="w-4 h-4" />}
                </div>
                {item.image_url && (
                  <img src={item.image_url} alt={item.name} className="w-12 h-12 rounded-xl object-cover flex-shrink-0" />
                )}
                <div>
                  <span className="font-medium text-gray-900">{item.name}</span>
                  {(!item.price || item.price === 0) && (
                    <div>
                      <span className="px-2 py-0.5 bg-green-100 text-green-700 text-xs font-bold rounded-full">
                        GRÁTIS
                      </span>
                    </div>
                  )}
                </div>
              </div>
              
              {item.price > 0 && (
                <span className="font-semibold text-gray-700 flex-shrink-0">
                  + R$ {item.price.toFixed(2)}
                </span>
              )}
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}