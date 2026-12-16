import React, { useState, useRef } from 'react';
import { motion } from 'framer-motion';
import { User, ChevronLeft, ArrowRight, Check } from 'lucide-react';
import { useCart } from '../CartContext';

export default function TotemCustomer({ primaryColor, onComplete, onBack }) {
  const { setCustomer } = useCart();
  const [name, setName] = useState('');
  const [isFocused, setIsFocused] = useState(false);
  const inputRef = useRef(null);

  const accent = primaryColor || '#6B21A8';
  const trimmed = name.trim();
  const canContinue = trimmed.length > 0;

  const steps = ['Identificação', 'Consumo', 'Pagamento'];

  const handleSubmit = (e) => {
    e?.preventDefault();
    if (!canContinue) {
      inputRef.current?.focus();
      return;
    }
    // O nome é o único dado coletado. É salvo no pedido (customer_name)
    // e impresso na comanda pelo fluxo existente.
    setCustomer({ name: trimmed });
    onComplete();
  };

  return (
    <div
      className="flex flex-col min-h-screen bg-white"
      style={{ minHeight: '100dvh' }}
    >
      {/* Barra superior minimalista: voltar + progresso */}
      <div className="w-full max-w-3xl mx-auto px-6 pt-6 flex items-center justify-between">
        <button
          onClick={onBack}
          aria-label="Voltar"
          className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center active:scale-95 transition-transform"
        >
          <ChevronLeft className="w-6 h-6 text-gray-600" />
        </button>

        <div className="flex items-center gap-2" aria-hidden="true">
          {steps.map((step, i) => (
            <span
              key={step}
              className="h-1.5 rounded-full transition-all duration-300"
              style={{
                width: i === 0 ? 28 : 8,
                backgroundColor: i === 0 ? accent : '#E5E7EB'
              }}
            />
          ))}
        </div>
      </div>

      {/* Conteúdo principal */}
      <main className="flex-1 w-full max-w-3xl mx-auto px-6 flex flex-col justify-center overflow-y-auto">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="w-full py-6"
        >
          <motion.div
            initial={{ scale: 0.85, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.05, type: 'spring', stiffness: 180, damping: 18 }}
            className="w-20 h-20 rounded-3xl flex items-center justify-center mb-8"
            style={{ backgroundColor: `${accent}14` }}
          >
            <User className="w-10 h-10" style={{ color: accent }} strokeWidth={1.75} />
          </motion.div>

          <p
            className="text-xs font-bold uppercase tracking-[0.2em] mb-3"
            style={{ color: accent }}
          >
            Identificação
          </p>

          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 leading-tight tracking-tight mb-3">
            Como podemos chamar você?
          </h1>

          <p className="text-lg text-gray-500 mb-10">
            Seu nome aparecerá na comanda do pedido.
          </p>

          <form onSubmit={handleSubmit}>
            <div
              className="relative rounded-2xl border-2 transition-all duration-200"
              style={{
                borderColor: isFocused ? accent : '#E5E7EB',
                boxShadow: isFocused ? `0 0 0 4px ${accent}1F` : 'none'
              }}
            >
              <input
                ref={inputRef}
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                onFocus={() => setIsFocused(true)}
                onBlur={() => setIsFocused(false)}
                placeholder="Digite seu nome"
                aria-label="Como quer ser chamado?"
                inputMode="text"
                autoComplete="off"
                autoCorrect="off"
                autoCapitalize="words"
                spellCheck={false}
                enterKeyHint="go"
                maxLength={40}
                className="w-full h-20 md:h-24 px-6 pr-16 text-2xl md:text-3xl font-medium text-gray-900 placeholder:text-gray-400 bg-transparent rounded-2xl outline-none"
              />
              {canContinue && (
                <motion.div
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ type: 'spring', stiffness: 300, damping: 20 }}
                  className="absolute right-5 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full flex items-center justify-center"
                  style={{ backgroundColor: accent }}
                >
                  <Check className="w-5 h-5 text-white" strokeWidth={3} />
                </motion.div>
              )}
            </div>
          </form>
        </motion.div>
      </main>

      {/* Botão continuar fixo na parte inferior */}
      <div className="w-full max-w-3xl mx-auto px-6 pt-4 pb-8">
        <motion.button
          onClick={handleSubmit}
          disabled={!canContinue}
          whileTap={canContinue ? { scale: 0.98 } : undefined}
          className="w-full h-20 md:h-24 rounded-2xl text-xl md:text-2xl font-bold text-white flex items-center justify-center gap-3 transition-opacity disabled:opacity-40 disabled:cursor-not-allowed"
          style={{ backgroundColor: accent }}
        >
          Continuar
          <ArrowRight className="w-7 h-7" strokeWidth={2.5} />
        </motion.button>
      </div>
    </div>
  );
}