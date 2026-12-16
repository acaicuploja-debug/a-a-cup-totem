import React, { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { UtensilsCrossed, ShoppingBag, ChevronLeft, Check } from 'lucide-react';
import { useCart } from '../CartContext';

export default function TotemConsumption({ primaryColor, onComplete, onBack }) {
  const { consumptionType, setConsumptionType } = useCart();
  const [pending, setPending] = useState(null);
  const timerRef = useRef(null);

  const accent = primaryColor || '#6B21A8';

  useEffect(() => () => clearTimeout(timerRef.current), []);

  const options = [
    {
      id: 'local',
      icon: UtensilsCrossed,
      title: 'Consumir na loja',
      description: 'Vou consumir aqui.'
    },
    {
      id: 'viagem',
      icon: ShoppingBag,
      title: 'Levar para viagem',
      description: 'Vou levar meu pedido.'
    }
  ];

  const steps = ['Identificação', 'Consumo', 'Pagamento'];
  const activeStep = 1;

  const handleSelect = (type) => {
    if (pending) return;
    setPending(type);
    setConsumptionType(type);
    // Mantém o fluxo atual (selecionar → avançar), com um instante
    // para o cliente ver o card selecionado.
    timerRef.current = setTimeout(() => onComplete(), 320);
  };

  return (
    <div className="flex flex-col min-h-screen bg-gray-50" style={{ minHeight: '100dvh' }}>
      {/* Barra superior compacta: voltar + progresso */}
      <div className="w-full max-w-3xl mx-auto px-6 pt-6 flex items-center justify-between">
        <button
          onClick={onBack}
          aria-label="Voltar"
          className="w-12 h-12 rounded-full bg-white border border-gray-200 flex items-center justify-center active:scale-95 transition-transform"
        >
          <ChevronLeft className="w-6 h-6 text-gray-600" />
        </button>

        <div className="flex items-center gap-2" aria-hidden="true">
          {steps.map((step, i) => (
            <span
              key={step}
              className="h-1.5 rounded-full transition-all duration-300"
              style={{
                width: i === activeStep ? 28 : 8,
                backgroundColor: i <= activeStep ? accent : '#E5E7EB'
              }}
            />
          ))}
        </div>
      </div>

      {/* Conteúdo */}
      <main className="flex-1 w-full max-w-3xl mx-auto px-6 flex flex-col justify-center">
        <div className="w-full py-6">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
          >
            <p className="text-xs font-bold uppercase tracking-[0.2em] mb-3" style={{ color: accent }}>
              Consumo
            </p>
            <h1 className="text-3xl md:text-4xl font-bold text-gray-900 tracking-tight">
              Como você vai consumir?
            </h1>
            <p className="text-base md:text-lg text-gray-500 mt-2">
              Escolha uma opção para continuar
            </p>
          </motion.div>

          <div className="space-y-4 mt-8">
            {options.map((option, index) => {
              const Icon = option.icon;
              const isSelected = pending ? pending === option.id : consumptionType === option.id;

              return (
                <motion.button
                  key={option.id}
                  onClick={() => handleSelect(option.id)}
                  disabled={!!pending}
                  className="relative w-full flex items-center gap-5 p-5 rounded-2xl border-2 bg-white text-left transition-colors duration-200 disabled:cursor-default"
                  style={{
                    borderColor: isSelected ? accent : '#E5E7EB',
                    backgroundColor: isSelected ? `${accent}0A` : '#ffffff'
                  }}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.08 + index * 0.08, duration: 0.3 }}
                  whileTap={pending ? undefined : { scale: 0.985 }}
                >
                  <div
                    className="w-16 h-16 rounded-2xl flex items-center justify-center shrink-0"
                    style={{ backgroundColor: `${accent}14` }}
                  >
                    <Icon className="w-8 h-8" style={{ color: accent }} strokeWidth={1.75} />
                  </div>

                  <div className="flex-1 min-w-0">
                    <h3 className="text-lg md:text-2xl font-bold text-gray-900 whitespace-nowrap">
                      {option.title}
                    </h3>
                    <p className="text-sm md:text-base text-gray-500 mt-0.5">
                      {option.description}
                    </p>
                  </div>

                  {isSelected && (
                    <motion.div
                      initial={{ scale: 0, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{ type: 'spring', stiffness: 300, damping: 20 }}
                      className="absolute top-3 right-3 w-6 h-6 rounded-full flex items-center justify-center"
                      style={{ backgroundColor: accent }}
                    >
                      <Check className="w-4 h-4 text-white" strokeWidth={3} />
                    </motion.div>
                  )}
                </motion.button>
              );
            })}
          </div>
        </div>
      </main>
    </div>
  );
}