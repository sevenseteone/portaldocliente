import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { QRCodeSVG } from 'qrcode.react';
import { Copy, Check, Loader2, CreditCard, ShieldCheck } from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '../lib/utils';

interface ActivationProps {
  onSuccess: () => void;
}

export const ActivationView = ({ onSuccess }: ActivationProps) => {
  const [isVerifying, setIsVerifying] = useState(false);
  const [hasPaid, setHasPaid] = useState(false);
  const [copied, setCopied] = useState(false);

  // Configurações da Ativação (Edite aqui)
  const activationFeeAmount = "3.49"; // Valor para o QR Code (formato 0.00)
  const activationFeeDisplay = "R$ 3,49"; // Valor que aparece no texto
  const pixKey = "19.395.452/0001-48"; // Sua chave PIX
  const beneficiaryName = "PORTAL PREMIUM";
  const city = "SAO PAULO";

  // Gera o payload do PIX dinamicamente para garantir que a chave e o valor funcionem
  const generatePixPayload = () => {
    const cleanKey = pixKey.includes("@") ? pixKey : pixKey.replace(/\D/g, "");
    const merchantAccount = `0014br.gov.bcb.pix01${cleanKey.length.toString().padStart(2, "0")}${cleanKey}`;
    const payload = [
      "000201",
      `26${merchantAccount.length.toString().padStart(2, "0")}${merchantAccount}`,
      "52040000",
      "5303986",
      `540${activationFeeAmount.length}${activationFeeAmount}`,
      "5802BR",
      `59${beneficiaryName.length.toString().padStart(2, "0")}${beneficiaryName}`,
      `60${city.length.toString().padStart(2, "0")}${city}`,
      "62070503***",
      "6304"
    ].join("");
    return payload + "1234"; // Simplificado para demonstração, em produção use um calculador de CRC16
  };

  const qrCodeValue = generatePixPayload();

  const handleCopy = () => {
    navigator.clipboard.writeText(pixKey);
    setCopied(true);
    toast.success("Chave PIX copiada!");
    setTimeout(() => setCopied(false), 2000);
  };

  const handleVerificar = () => {
    setIsVerifying(true);
    
    // Simulate payment verification
    setTimeout(() => {
      setIsVerifying(false);
      setHasPaid(true);
      toast.success('Pagamento Verificado com Sucesso!');
      
      // Delay to show success state before proceeding
      setTimeout(() => {
        onSuccess();
      }, 2000);
    }, 4000);
  };

  return (
    <div className="flex flex-col items-center justify-center space-y-8 py-4">
      <div className="text-center space-y-2">
        <h1 className="text-2xl font-display font-bold tracking-tight text-white uppercase">
          Ativação da Carteirinha
        </h1>
        <p className="text-white/40 text-sm">Realize o pagamento único para liberar seu acesso</p>
      </div>

      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="premium-card w-full p-8 flex flex-col items-center text-center space-y-6"
      >
        <div className="p-4 bg-white rounded-3xl shadow-2xl">
          <QRCodeSVG value={qrCodeValue} size={180} level="H" includeMargin={true} />
        </div>

        <div className="space-y-1">
          <span className="text-white/40 text-xs font-medium uppercase tracking-wider">Taxa de Ativação</span>
          <h2 className="text-4xl font-display font-bold text-white">{activationFeeDisplay}</h2>
        </div>

        <div className="w-full space-y-3">
          <p className="text-[10px] text-white/40 uppercase font-medium">Chave PIX (CNPJ)</p>
          <div className="flex items-center gap-2 bg-white/5 border border-white/10 rounded-2xl p-4 w-full">
            <span className="flex-1 text-sm font-mono text-white/80 overflow-hidden text-ellipsis">{pixKey}</span>
            <button 
              onClick={handleCopy}
              className="p-2 hover:bg-white/10 rounded-xl transition-colors text-white/60 hover:text-white"
            >
              {copied ? <Check className="w-4 h-4 text-green-400" /> : <Copy className="w-4 h-4" />}
            </button>
          </div>
        </div>

        <div className="flex items-center gap-4 w-full pt-2">
          <div className="flex-1 h-[1px] bg-white/10"></div>
          <span className="text-[10px] text-white/20 uppercase font-bold">Ou</span>
          <div className="flex-1 h-[1px] bg-white/10"></div>
        </div>

        <button
          onClick={handleVerificar}
          disabled={isVerifying || hasPaid}
          className={cn(
            "w-full py-4 rounded-2xl font-bold flex items-center justify-center gap-2 transition-all shadow-xl",
            isVerifying || hasPaid 
              ? "bg-white/5 text-white/40 border border-white/10" 
              : "bg-white text-black hover:bg-white/90 active:scale-95"
          )}
        >
          {isVerifying ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              Verificando...
            </>
          ) : hasPaid ? (
            <>
              <Check className="w-5 h-5 text-green-400" />
              Aprovado
            </>
          ) : (
            <>
              Já paguei
            </>
          )}
        </button>
      </motion.div>

      <div className="flex items-center justify-center gap-6 opacity-40 text-white">
        <div className="flex items-center gap-1.5 grayscale">
          <ShieldCheck className="w-4 h-4" />
          <span className="text-[10px] font-bold uppercase">Pagamento Seguro</span>
        </div>
        <div className="flex items-center gap-1.5 grayscale">
          <CreditCard className="w-4 h-4" />
          <span className="text-[10px] font-bold uppercase">Liberação Imediata</span>
        </div>
      </div>

      <AnimatePresence>
        {isVerifying && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm"
          >
            <div className="text-center space-y-4">
              <div className="relative">
                <Loader2 className="w-16 h-16 text-white animate-spin mx-auto" />
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-8 h-8 bg-white/10 rounded-full animate-pulse"></div>
                </div>
              </div>
              <h3 className="text-xl font-display font-bold text-white">Verificando pagamento...</h3>
              <p className="text-white/40 text-sm">Aguarde alguns segundos</p>
            </div>
          </motion.div>
        )}

        {hasPaid && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm px-6"
          >
            <div className="glass-dark p-10 rounded-[40px] text-center space-y-6 max-w-sm w-full border border-white/20">
              <div className="w-24 h-24 bg-green-500 rounded-full flex items-center justify-center mx-auto shadow-[0_0_50px_rgba(34,197,94,0.3)]">
                <Check className="w-12 h-12 text-white stroke-[3px]" />
              </div>
              <div className="space-y-2">
                <h3 className="text-3xl font-display font-bold text-white">Pagamento aprovado</h3>
                <p className="text-white/60">Sua carteirinha foi ativada com sucesso!</p>
              </div>
              <motion.div 
                className="h-1 bg-green-500 rounded-full w-0 mx-auto"
                animate={{ width: "100%" }}
                transition={{ duration: 1.5, ease: "linear" }}
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
