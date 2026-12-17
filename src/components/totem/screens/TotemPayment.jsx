import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useMutation } from '@tanstack/react-query';
import { QrCode, CreditCard, Banknote, ArrowRight, ChevronLeft, Loader2 } from 'lucide-react';
import { useCart } from '../CartContext';
import { toast } from 'sonner';
import { updateCustomerLoyalty } from '@/utils/loyaltyUtils';

const paymentIcons = {
  pix: QrCode,
  debito: CreditCard,
  credito: CreditCard,
  cartao: CreditCard,
  smarttef: CreditCard,
  dinheiro: Banknote
};

const paymentLabels = {
  pix: { title: 'PIX', description: 'Pague pelo QR Code', recommended: true },
  debito: { title: 'Débito', description: 'Passe o cartão na maquininha' },
  credito: { title: 'Crédito', description: 'Passe o cartão na maquininha' },
  cartao: { title: 'Cartão', description: 'Débito ou crédito na maquininha' },
  smarttef: { title: 'Cartão', description: 'Débito ou crédito na maquininha' },
  dinheiro: { title: 'Dinheiro', description: 'Pagamento em espécie' }
};

export default function TotemPayment({
  settings,
  primaryColor,
  onSelectPayment,
  onBack
}) {
  const { items, total, customer, consumptionType, setPaymentMethod, setCurrentOrder } = useCart();
  const configuredMethods = settings?.payment_methods || ['pix', 'cartao'];
  const [processingPayment, setProcessingPayment] = useState(null);
  const [showSmartTefTypes, setShowSmartTefTypes] = useState(false);

  const accent = primaryColor || '#6B21A8';

  // Se smarttef está ativo, remover 'cartao' avulso para não duplicar
  // mas manter 'smarttef' que vai aparecer como "Cartão"
  const filteredMethods = configuredMethods.includes('smarttef')
    ? configuredMethods.filter(m => m !== 'cartao')
    : configuredMethods;

  // Garantir que PIX apareça sempre primeiro
  const sortedMethods = [...filteredMethods].sort((a, b) => {
    if (a === 'pix') return -1;
    if (b === 'pix') return 1;
    return 0;
  });

  // Calcular total ajustado para cada forma de pagamento
  const calculateAdjustedTotal = (method) => {
    const adjustment = settings?.payment_adjustments?.[method] || 0;
    if (adjustment === 0) return total;
    return total * (1 + adjustment / 100);
  };

  const createOrderMutation = useMutation({
    mutationFn: async (paymentMethod) => {
      const now = new Date();
      const brasiliaTime = now.toLocaleString('pt-BR', {
        timeZone: 'America/Sao_Paulo',
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false
      });

      const orders = await base44.entities.Order.list('-order_number', 1);
      const nextNumber = orders.length > 0 ? (orders[0].order_number || 0) + 1 : 1;

      const finalTotal = calculateAdjustedTotal(paymentMethod);

      const order = await base44.entities.Order.create({
        order_number: nextNumber,
        customer_id: customer?.id || null,
        customer_name: customer?.name || null,
        customer_phone: customer?.phone || null,
        items: items.map(item => ({
          product_id: item.product_id,
          product_name: item.product_name,
          quantity: item.quantity,
          unit_price: item.unit_price,
          complements: item.complements || [],
          total: item.total,
          cost_price: item.cost_price || 0
        })),
        subtotal: total,
        total: finalTotal,
        consumption_type: consumptionType,
        payment_method: paymentMethod,
        status: 'em_preparo',
        order_datetime: brasiliaTime,
        reward_redeemed: customer?.redeeming_reward || false
      });

      // Update loyalty (sempre busca dados frescos do banco para evitar stale data)
      await updateCustomerLoyalty({ customer, orderId: order.id, settings, brasiliaTime });

      return order;
    },
    onSuccess: (order) => {
      setCurrentOrder(order);
    }
  });

  const handleSmartTefType = (type) => {
    setPaymentMethod(type);
    onSelectPayment('smarttef', type);
  };

  const handleSelect = async (method) => {
    // Prevenir cliques múltiplos
    if (processingPayment) return;

    setProcessingPayment(method);
    setPaymentMethod(method);

    try {
      // Se for cartão, dinheiro ou PIX sem Mercado Pago - criar pedido direto (pagamento manual)
      if (method === 'cartao' || method === 'dinheiro' || (method === 'pix' && !settings?.mercadopago_enabled)) {
        toast.info('Criando pedido...');
        await createOrderMutation.mutateAsync(method);
        toast.success('Pedido criado!');
        onSelectPayment(method);
      }
      // Smart TEF - mostra opções débito/crédito inline
      else if (method === 'smarttef') {
        setShowSmartTefTypes(true);
        setProcessingPayment(null);
      }
      // PIX - vai para tela de PIX
      else {
        onSelectPayment(method);
      }
    } catch (error) {
      setProcessingPayment(null);
      toast.error('Erro ao processar pagamento');
    }
  };

  const steps = ['Identificação', 'Consumo', 'Pagamento'];
  const activeStep = 2;

  const cardBase =
    'relative w-full min-h-[120px] md:min-h-[132px] flex items-center gap-4 md:gap-5 p-4 md:p-5 rounded-2xl border text-left transition-all duration-200 active:scale-[0.99] disabled:cursor-not-allowed';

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
          {/* Cabeçalho */}
          <p className="text-xs font-bold uppercase tracking-[0.2em] mb-3" style={{ color: accent }}>
            Pagamento
          </p>
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900 tracking-tight">
            Como deseja pagar?
          </h1>
          <p className="text-base md:text-lg text-gray-500 mt-2">
            Escolha sua forma de pagamento.
          </p>

          {/* Resumo do total */}
          <div className="mt-6 flex items-center justify-between rounded-2xl border border-gray-200 bg-white px-5 py-4">
            <span className="text-xs font-bold uppercase tracking-[0.15em] text-gray-500">
              Total do pedido
            </span>
            <span className="text-2xl md:text-3xl font-bold" style={{ color: accent }}>
              R$ {total.toFixed(2)}
            </span>
          </div>

          {/* Opções de cartão (Smart TEF) ou métodos de pagamento */}
          <div className="mt-6">
            {showSmartTefTypes ? (
              <div>
                <h3 className="text-base md:text-lg font-semibold text-gray-700 mb-3">
                  Como vai pagar no cartão?
                </h3>
                <div className="space-y-3">
                  {[
                    { type: 'debito', title: 'Débito', description: 'Débito à vista' },
                    { type: 'credito', title: 'Crédito à vista', description: 'Crédito em 1x' }
                  ].map((opt) => (
                    <button
                      key={opt.type}
                      onClick={() => handleSmartTefType(opt.type)}
                      className={`${cardBase} bg-white border-gray-200`}
                      style={{ borderColor: '#E5E7EB' }}
                    >
                      <div
                        className="w-14 h-14 md:w-16 md:h-16 rounded-2xl flex items-center justify-center shrink-0"
                        style={{ backgroundColor: `${accent}14` }}
                      >
                        <CreditCard className="w-7 h-7 md:w-8 md:h-8" style={{ color: accent }} strokeWidth={1.75} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="text-lg md:text-xl font-bold text-gray-900 whitespace-nowrap">
                          {opt.title}
                        </h3>
                        <p className="text-sm md:text-base text-gray-500 mt-0.5">
                          {opt.description}
                        </p>
                      </div>
                      <ArrowRight className="w-5 h-5 md:w-6 md:h-6 text-gray-300 shrink-0" />
                    </button>
                  ))}

                  <button
                    onClick={() => setShowSmartTefTypes(false)}
                    className="w-full py-3 text-gray-500 underline text-sm"
                  >
                    Voltar
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-3 md:space-y-4">
                {sortedMethods.map((method) => {
                  const Icon = paymentIcons[method];
                  const label = method === 'pix' && !settings?.mercadopago_enabled
                    ? { ...paymentLabels.pix, description: 'Pague no caixa' }
                    : paymentLabels[method];
                  const isPix = method === 'pix';
                  const adjustment = settings?.payment_adjustments?.[method] || 0;
                  const adjustedTotal = calculateAdjustedTotal(method);
                  const hasDiscount = adjustment < 0;
                  const hasSurcharge = adjustment > 0;

                  if (!Icon || !label) return null;

                  const isProcessing = processingPayment === method;
                  const isDisabled = processingPayment !== null;

                  return (
                    <button
                      key={method}
                      onClick={() => handleSelect(method)}
                      disabled={isDisabled}
                      className={cardBase}
                      style={{
                        borderColor: isProcessing ? accent : isPix ? `${accent}55` : '#E5E7EB',
                        backgroundColor: isProcessing ? accent : isPix ? `${accent}0A` : '#ffffff',
                        opacity: isDisabled && !isProcessing ? 0.5 : 1
                      }}
                    >
                      {/* Ícone */}
                      <div
                        className="w-14 h-14 md:w-16 md:h-16 rounded-2xl flex items-center justify-center shrink-0"
                        style={{ backgroundColor: isProcessing ? 'rgba(255,255,255,0.2)' : `${accent}14` }}
                      >
                        {isProcessing ? (
                          <Loader2 className="w-7 h-7 md:w-8 md:h-8 text-white animate-spin" />
                        ) : (
                          <Icon className="w-7 h-7 md:w-8 md:h-8" style={{ color: accent }} strokeWidth={1.75} />
                        )}
                      </div>

                      {/* Texto */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className={`text-lg md:text-xl font-bold whitespace-nowrap ${isProcessing ? 'text-white' : 'text-gray-900'}`}>
                            {isProcessing ? 'Processando...' : label.title}
                          </h3>
                          {!isProcessing && label.recommended && (
                            <span
                              className="text-[11px] font-semibold px-2 py-0.5 rounded-full"
                              style={{ backgroundColor: `${accent}14`, color: accent }}
                            >
                              Recomendado
                            </span>
                          )}
                        </div>

                        {isProcessing ? (
                          <p className="text-sm text-white/90 mt-0.5">
                            Aguarde um momento...
                          </p>
                        ) : (
                          <>
                            <p className="text-sm md:text-base text-gray-500 mt-0.5">
                              {label.description}
                            </p>
                            {hasDiscount && (
                              <p className="text-sm font-medium mt-0.5" style={{ color: accent }}>
                                {Math.abs(adjustment)}% de desconto · R$ {adjustedTotal.toFixed(2)}
                              </p>
                            )}
                            {hasSurcharge && (
                              <p className="text-sm text-gray-600 mt-0.5">
                                +{adjustment}% · Total R$ {adjustedTotal.toFixed(2)}
                              </p>
                            )}
                          </>
                        )}
                      </div>

                      {/* Seta */}
                      <ArrowRight className={`w-5 h-5 md:w-6 md:h-6 shrink-0 ${isProcessing ? 'text-white' : 'text-gray-300'}`} />
                    </button>
                  );
                })}
              </div>
            )}
          </div>

        </div>
      </main>
    </div>
  );
}