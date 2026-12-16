import React from 'react';
import { motion } from 'framer-motion';
import { AlertCircle, CheckCircle2, ChevronLeft, ChevronRight, X } from 'lucide-react';
import ComplementWizardItem from './ComplementWizardItem';

export default function ComplementWizard({
  steps,
  stepIndex,
  setStepIndex,
  selectedComplements,
  onToggle,
  onIncrement,
  onDecrement,
  primaryColor,
  onClose
}) {
  const current = steps[stepIndex];
  if (!current) return null;

  const { group, index: groupIndex } = current;
  const selected = selectedComplements[groupIndex] || [];
  const count = group.allow_multiply
    ? selected.reduce((s, i) => s + (i.qty || 1), 0)
    : selected.length;
  const min = group.min || 0;
  const max = group.max || 0;
  const remaining = Math.max(0, min - count);
  const meetsMin = count >= min;
  const canSelectMore = !max || count < max;
  const isLast = stepIndex === steps.length - 1;

  const ruleText = max
    ? (min === max ? `Escolha exatamente ${min}` : `Escolha de ${min} a ${max}`)
    : `Escolha no mínimo ${min}`;

  return (
    <div className="fixed inset-0 z-[70] flex items-end md:items-center justify-center bg-black/50 backdrop-blur-sm md:p-6">
      <motion.div
        initial={{ y: 60, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 260, damping: 26 }}
        className="bg-white w-full max-w-2xl rounded-t-3xl md:rounded-3xl flex flex-col max-h-[92vh] overflow-hidden shadow-2xl"
      >
        {/* Cabeçalho da etapa */}
        <div className="px-5 pt-5 pb-3 border-b border-gray-100">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="text-xs font-bold uppercase tracking-wide text-gray-400">
                Etapa {stepIndex + 1} de {steps.length}
              </p>
              <h2 className="text-xl md:text-2xl font-bold text-gray-900 leading-tight">
                {group.name}
              </h2>
              <p className="text-sm md:text-base font-semibold text-gray-600 mt-0.5">
                {ruleText}
              </p>
            </div>
            <button
              onClick={onClose}
              aria-label="Fechar"
              className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center shrink-0 active:scale-95 transition"
            >
              <X className="w-5 h-5 text-gray-600" />
            </button>
          </div>

          <div className="flex gap-1.5 mt-3">
            {steps.map((_, i) => (
              <div
                key={i}
                className="h-1.5 flex-1 rounded-full bg-gray-200"
                style={i <= stepIndex ? { backgroundColor: primaryColor } : {}}
              />
            ))}
          </div>
        </div>

        {/* Contador fixo */}
        <div
          className={`mx-5 mt-3 flex items-center gap-2 px-4 py-3 rounded-2xl ${
            meetsMin ? 'bg-green-50 text-green-700' : 'bg-amber-50 text-amber-900'
          }`}
        >
          {meetsMin ? (
            <CheckCircle2 className="w-5 h-5 shrink-0" />
          ) : (
            <AlertCircle className="w-5 h-5 shrink-0" />
          )}
          <p className="text-sm md:text-base font-bold leading-snug flex-1">
            {meetsMin
              ? (max && count >= max ? 'Máximo atingido — pode continuar' : 'Mínimo atingido — pode continuar')
              : `Faltam ${remaining} ${remaining === 1 ? 'opção' : 'opções'} para continuar`}
          </p>
          <span className="shrink-0 px-2.5 py-0.5 rounded-full bg-white/70 text-xs font-bold">
            {count}{max ? `/${max}` : ''}
          </span>
        </div>

        {/* Lista de complementos */}
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-2">
          {group.items?.map((item, idx) => {
            const selectedItem = selected.find(s => s.name === item.name);
            return (
              <ComplementWizardItem
                key={idx}
                item={item}
                isSelected={!!selectedItem}
                qty={selectedItem?.qty || 0}
                canSelectMore={canSelectMore}
                multiply={group.allow_multiply}
                primaryColor={primaryColor}
                onToggle={(it) => onToggle(groupIndex, it)}
                onIncrement={(it) => onIncrement(groupIndex, it)}
                onDecrement={(it) => onDecrement(groupIndex, it)}
              />
            );
          })}
        </div>

        {/* Ações */}
        <div className="px-5 py-4 border-t border-gray-100 flex gap-3">
          {stepIndex > 0 && (
            <button
              onClick={() => setStepIndex(stepIndex - 1)}
              className="h-14 px-5 rounded-2xl border-2 border-gray-200 font-bold text-gray-700 flex items-center justify-center gap-1 active:scale-95 transition"
            >
              <ChevronLeft className="w-5 h-5" />
              Voltar
            </button>
          )}
          <button
            onClick={() => (isLast ? onClose() : setStepIndex(stepIndex + 1))}
            disabled={!meetsMin}
            className="flex-1 h-14 rounded-2xl text-lg font-bold text-white flex items-center justify-center gap-1 disabled:opacity-50 active:scale-[0.99] transition"
            style={{ backgroundColor: meetsMin ? primaryColor : '#9CA3AF' }}
          >
            {isLast ? 'Concluir' : 'Continuar'}
            {!isLast && <ChevronRight className="w-5 h-5" />}
          </button>
        </div>
      </motion.div>
    </div>
  );
}