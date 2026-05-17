import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { MapPin, Search, Package, Truck, CheckCircle2, Clock, Calendar, AlertCircle } from 'lucide-react';
import { TrackingCode, TrackingResult } from '../lib/types';
import { cn } from '../lib/utils';
import { toast } from 'sonner';

export const TrackingView = () => {
  const [code, setCode] = useState('');
  const [result, setResult] = useState<TrackingResult | null>(null);
  const [isSearching, setIsSearching] = useState(false);

  const commonSteps = [
    { label: 'Pedido Confirmado', time: 'Há 3 dias' },
    { label: 'Pagamento Identificado', time: 'Há 2 dias' },
    { label: 'Processamento de Lote', time: 'Há 1 dia' },
  ];

  const trackingData: Record<string, TrackingResult> = {
    'PRM982001': { 
      status: 'Aguardando formalização e pagamentos',
      steps: [
        ...commonSteps,
        { label: 'Aguardando formalização e pagamentos', time: 'Hoje' }
      ]
    },
    'PRM982002': { 
      status: 'Revisado e liberado aguardando transportadora',
      steps: [
        ...commonSteps,
        { label: 'Aguardando formalização e pagamentos', time: 'Hoje' },
        { label: 'Revisado e liberado aguardando transportadora', time: 'Hoje' }
      ]
    },
    'PRM982003': { 
      status: 'A caminho', 
      eta: '7 dias úteis',
      steps: [
        ...commonSteps,
        { label: 'Aguardando formalização e pagamentos', time: 'Hoje' },
        { label: 'Revisado e liberado aguardando transportadora', time: 'Hoje' },
        { label: 'A caminho', time: 'Hoje' }
      ]
    },
  };

  const handleSearch = () => {
    if (!code) {
      toast.error('Informe um código de rastreio');
      return;
    }

    setIsSearching(true);
    setResult(null);

    // Simulate search delay
    setTimeout(() => {
      setIsSearching(false);
      const cleanCode = code.toUpperCase().trim();
      if (trackingData[cleanCode]) {
        setResult(trackingData[cleanCode]);
      } else {
        toast.error('Código de rastreio não encontrado');
      }
    }, 1500);
  };

  const getEtaDate = () => {
    const date = new Date();
    date.setDate(date.getDate() + 7);
    return date.toLocaleDateString('pt-BR');
  };

  return (
    <div className="space-y-8 pb-20">
      <div className="space-y-1">
        <h1 className="text-2xl font-display font-bold text-white uppercase tracking-tight">Rastreio de Lotes</h1>
        <p className="text-white/40 text-xs">Acompanhe a logística do seu veículo em tempo real</p>
      </div>

      <div className="glass-dark p-6 rounded-[32px] space-y-6 border border-white/10 shadow-2xl">
        <div className="space-y-2">
          <label className="text-[10px] font-bold text-white/40 uppercase ml-1">Código de Rastreio</label>
          <div className="relative">
            <input
              type="text"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="Ex: PRM982001..."
              className="w-full bg-white/5 border border-white/10 rounded-2xl py-5 pl-14 pr-4 text-white font-mono placeholder:text-white/20 focus:outline-none focus:ring-2 focus:ring-white/10 transition-all"
            />
            <Package className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-white/20" />
          </div>
        </div>

        <button
          onClick={handleSearch}
          disabled={isSearching}
          className="w-full bg-white text-black font-bold py-5 rounded-2xl flex items-center justify-center gap-2 hover:bg-white/90 active:scale-95 transition-all shadow-xl"
        >
          {isSearching ? <Clock className="w-5 h-5 animate-spin" /> : <Search className="w-5 h-5" />}
          {isSearching ? "Localizando..." : "Localizar"}
        </button>
      </div>

      <AnimatePresence mode="wait">
        {result ? (
          <motion.div
            key="result"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="space-y-6"
          >
            <div className="premium-card p-8 text-center space-y-6">
              <div className="w-20 h-20 bg-white shadow-[0_0_40px_rgba(255,255,255,0.2)] rounded-[32px] flex items-center justify-center mx-auto transform -rotate-6">
                <Truck className="w-10 h-10 text-black" />
              </div>
              <div className="space-y-2">
                <p className="text-[10px] font-bold text-white/40 uppercase tracking-widest">Status Atual</p>
                <h2 className="text-xl font-display font-bold text-white uppercase leading-tight">{result.status}</h2>
              </div>
            </div>

            {result.eta && (
              <div className="glass-dark border border-white/20 p-6 rounded-[32px] flex items-center gap-6">
                <div className="w-14 h-14 bg-white/10 rounded-2xl flex items-center justify-center shrink-0">
                  <Calendar className="w-7 h-7 text-white" />
                </div>
                <div className="space-y-1">
                  <p className="text-[10px] font-bold text-white/40 uppercase tracking-widest">Previsão de Entrega</p>
                  <p className="text-xl font-display font-bold text-white">{getEtaDate()}</p>
                </div>
              </div>
            )}

            {/* Simulated Timeline */}
            <div className="glass-dark p-8 rounded-[32px] space-y-8 relative overflow-hidden">
               <div className="absolute left-[47px] top-10 bottom-10 w-[2px] bg-white/5"></div>
               
               {result.steps.map((step, i) => {
                 const isLast = i === result.steps.length - 1;
                 return (
                   <div key={i} className="flex items-start gap-5 relative z-10">
                     <div className={cn(
                       "w-6 h-6 rounded-full flex items-center justify-center shrink-0 border-2 mt-0.5",
                       isLast ? "bg-white border-white scale-125" : "bg-brand-gray-950 border-white/20"
                     )}>
                       {!isLast && <CheckCircle2 className="w-3 h-3 text-white/60" />}
                       {isLast && <Clock className="w-3 h-3 text-black animate-pulse" />}
                     </div>
                     <div className="space-y-0.5">
                       <p className={cn("text-xs font-bold uppercase tracking-tight", isLast ? "text-white" : "text-white/40")}>
                         {step.label}
                       </p>
                       <p className="text-[10px] text-white/20 uppercase font-medium">{step.time}</p>
                     </div>
                   </div>
                 );
               })}
            </div>
          </motion.div>
        ) : !isSearching && (
          <div className="bg-white/5 border border-white/5 rounded-[32px] p-8 text-center space-y-4">
             <AlertCircle className="w-10 h-10 text-white/10 mx-auto" />
             <p className="text-white/20 text-xs font-medium uppercase tracking-widest">Insira um código válido para ver o status</p>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
