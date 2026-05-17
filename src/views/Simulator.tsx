import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { jsPDF } from 'jspdf';
import { Calculator, Download, Share2, TrendingUp, DollarSign, Calendar, ChevronRight, FileCheck } from 'lucide-react';
import { cn } from '../lib/utils';
import { toast } from 'sonner';

interface SimulatorProps {
  userName: string;
}

export const SimulatorView = ({ userName }: SimulatorProps) => {
  const [vehicleValue, setVehicleValue] = useState<string>('');
  const [downPayment, setDownPayment] = useState<string>('');
  const [installments, setInstallments] = useState<string>('12');
  const [simulationResult, setSimulationResult] = useState<any | null>(null);

  const calculate = () => {
    const value = parseFloat(vehicleValue.replace(/\D/g, '')) / 100;
    const entry = parseFloat(downPayment.replace(/\D/g, '')) / 100;
    const months = parseInt(installments);

    if (isNaN(value) || value < 1000) {
      toast.error('Informe um valor de veículo válido');
      return;
    }

    if (isNaN(entry) || entry < 3500) {
      toast.error('A entrada mínima é de R$ 3.500,00');
      return;
    }

    if (entry >= value) {
        toast.error('A entrada deve ser menor que o valor do veículo');
        return;
    }

    const principal = value - entry;
    const monthlyRate = 0.012; // 1.2%
    
    // PMT formula: P * (r * (1 + r)^n) / ((1 + r)^n - 1)
    const installmentValue = principal * (monthlyRate * Math.pow(1 + monthlyRate, months)) / (Math.pow(1 + monthlyRate, months) - 1);
    const totalAmount = installmentValue * months + entry;
    const cet = 15.8; // Ficticous Annual CET

    setSimulationResult({
      value,
      entry,
      months,
      installmentValue,
      totalAmount,
      cet
    });
    
    toast.success('Simulação concluída com sucesso!');
  };

  const generatePDF = () => {
    if (!simulationResult) return;

    const doc = new jsPDF();
    const date = new Date().toLocaleDateString('pt-BR');
    
    // Header
    doc.setFillColor(0, 0, 0);
    doc.rect(0, 0, 210, 40, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(22);
    doc.text('PORTAL PREMIUM', 20, 25);
    doc.setFontSize(10);
    doc.text('PROPOSTA DE FINANCIAMENTO DIGITAL', 20, 32);

    // Body
    doc.setTextColor(0, 0, 0);
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.text('DADOS DO CLIENTE', 20, 60);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(11);
    doc.text(`Nome: ${userName}`, 20, 70);
    doc.text(`Data da Proposta: ${date}`, 20, 78);
    doc.text(`Status: PROPOSTA EM ANÁLISE`, 20, 86);

    doc.line(20, 95, 190, 95);

    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.text('RESUMO DA SIMULAÇÃO', 20, 110);
    
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(11);
    doc.text(`Valor do Veículo: R$ ${simulationResult.value.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`, 20, 120);
    doc.text(`Entrada: R$ ${simulationResult.entry.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`, 20, 128);
    doc.text(`Quantidade de Parcelas: ${simulationResult.months}x`, 20, 136);
    
    doc.setFillColor(245, 245, 245);
    doc.rect(20, 145, 170, 40, 'F');
    
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.text('VALOR DA PARCELA:', 30, 160);
    doc.setFontSize(18);
    doc.text(`R$ ${simulationResult.installmentValue.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`, 30, 175);
    
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.text(`Taxa de Juros: 1.2% a.m.`, 120, 155);
    doc.text(`CET Anual Fictício: ${simulationResult.cet}%`, 120, 163);
    doc.text(`Total a Pagar: R$ ${simulationResult.totalAmount.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`, 120, 171);

    // Terms
    doc.setFontSize(8);
    doc.setTextColor(150, 150, 150);
    doc.text('Esta é uma simulação sujeita a aprovação de crédito e variação de taxas.', 20, 200);
    doc.text('Válido por 48 horas após a geração deste documento.', 20, 205);

    doc.save(`Proposta_${userName.replace(/\s/g, '_')}.pdf`);
    toast.success('PDF gerado com sucesso!');
  };

  const handleCurrencyInput = (value: string, setter: (v: string) => void) => {
    const digits = value.replace(/\D/g, '');
    if (!digits) {
      setter('');
      return;
    }
    const amount = parseInt(digits) / 100;
    setter(amount.toLocaleString('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }));
  };

  const handleShare = async () => {
    if (!simulationResult) return;

    const shareData = {
      title: 'Proposta de Financiamento - Portal Premium',
      text: `Olá! Acabei de simular um financiamento no Portal Premium. 
Veículo: R$ ${simulationResult.value.toLocaleString('pt-BR')}
Entrada: R$ ${simulationResult.entry.toLocaleString('pt-BR')}
Parcelas: ${simulationResult.months}x de R$ ${simulationResult.installmentValue.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`,
      url: window.location.href
    };

    try {
      if (navigator.share) {
        await navigator.share(shareData);
        toast.success('Proposta compartilhada!');
      } else {
        await navigator.clipboard.writeText(shareData.text);
        toast.success('Proposta copiada para a área de transferência!');
      }
    } catch (err) {
      console.error(err);
      toast.error('Erro ao compartilhar proposta');
    }
  };

  return (
    <div className="space-y-6 pb-20">
      <div className="space-y-1">
        <h1 className="text-2xl font-display font-bold text-white uppercase tracking-tight">Financiamento</h1>
        <p className="text-white/40 text-xs">Simule as melhores taxas para seu novo lote</p>
      </div>

      <div className="glass-dark p-6 rounded-[32px] space-y-5 shadow-2xl border border-white/10">
        <div className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-[10px] font-bold text-white/40 uppercase ml-1">Valor do Veículo</label>
            <div className="relative">
              <DollarSign className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/20" />
              <input
                type="text"
                value={vehicleValue}
                onChange={(e) => handleCurrencyInput(e.target.value, setVehicleValue)}
                placeholder="R$ 0,00"
                className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-12 pr-4 text-white font-mono placeholder:text-white/20 focus:outline-none focus:ring-2 focus:ring-white/10"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-[10px] font-bold text-white/40 uppercase ml-1">Valor da Entrada (Mín: R$ 3.500)</label>
            <div className="relative">
              <TrendingUp className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/20" />
              <input
                type="text"
                value={downPayment}
                onChange={(e) => handleCurrencyInput(e.target.value, setDownPayment)}
                placeholder="R$ 3.500,00"
                className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-12 pr-4 text-white font-mono placeholder:text-white/20 focus:outline-none focus:ring-2 focus:ring-white/10"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-[10px] font-bold text-white/40 uppercase ml-1">Parcelas (Máx: 36)</label>
            <div className="relative">
              <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/20" />
              <select
                value={installments}
                onChange={(e) => setInstallments(e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-12 pr-10 text-white appearance-none focus:outline-none focus:ring-2 focus:ring-white/10"
              >
                {[12, 18, 24, 30, 36].map(n => (
                  <option key={n} value={n} className="bg-brand-gray-900">{n} Meses</option>
                ))}
              </select>
              <ChevronRight className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/20 rotate-90" />
            </div>
          </div>
        </div>

        <button
          onClick={calculate}
          className="w-full bg-white text-black font-bold py-5 rounded-2xl shadow-xl hover:bg-white/90 active:scale-95 transition-all mt-2"
        >
          Simular Agora
        </button>
      </div>

      <AnimatePresence>
        {simulationResult && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            <div className="premium-card p-8 space-y-8">
              <div className="text-center space-y-1">
                <p className="text-[10px] font-bold text-white/40 uppercase tracking-widest">Valor da Parcela</p>
                <h2 className="text-4xl font-display font-bold text-white leading-none">
                  R$ {simulationResult.installmentValue.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </h2>
                <p className="text-xs text-white/60 mt-2">Em {simulationResult.months}x fixas de 1.2% a.m.</p>
              </div>

              <div className="grid grid-cols-2 gap-6 pt-4 border-t border-white/5">
                <div className="space-y-1">
                  <p className="text-[10px] font-bold text-white/20 uppercase">Total Financiado</p>
                  <p className="text-sm font-bold text-white/80">R$ {(simulationResult.value - simulationResult.entry).toLocaleString('pt-BR')}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-[10px] font-bold text-white/20 uppercase">CET Anual</p>
                  <p className="text-sm font-bold text-white/80">{simulationResult.cet}% Fictício</p>
                </div>
              </div>

              <div className="bg-white/5 rounded-2xl p-4 flex items-center gap-4">
                 <FileCheck className="w-6 h-6 text-green-400" />
                 <p className="text-[10px] text-white/40 leading-tight uppercase font-medium">Proposta pré-aprovada para {userName}. Sujeito a análise de crédito.</p>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <button
                  onClick={generatePDF}
                  className="flex-1 glass text-[10px] font-bold uppercase py-4 rounded-2xl flex items-center justify-center gap-2 hover:bg-white/10"
                >
                  <Download className="w-4 h-4" /> Baixar PDF
                </button>
                <button
                  onClick={handleShare}
                  className="flex-1 glass text-[10px] font-bold uppercase py-4 rounded-2xl flex items-center justify-center gap-2 hover:bg-white/10 text-white"
                >
                  <Share2 className="w-4 h-4" /> Compartilhar
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
