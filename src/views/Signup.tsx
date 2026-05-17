import React, { useState } from 'react';
import { motion } from 'motion/react';
import { User, Mail, Smartphone, CreditCard, Lock, Eye, EyeOff, ArrowRight, ShieldCheck } from 'lucide-react';
import { formatCPF, formatPhone } from '../lib/utils';

interface SignupProps {
  onSignup: (data: any) => void;
  onGoToLogin: () => void;
}

export const SignupView = ({ onSignup, onGoToLogin }: SignupProps) => {
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    cpf: '',
    phone: '',
    email: '',
    password: '',
  });
  const [showPassword, setShowPassword] = useState(false);

  const capitalize = (str: string) => str.charAt(0).toUpperCase() + str.slice(1);

  const handleInputChange = (field: string, value: string) => {
    let processedValue = value;
    if (field === 'firstName' || field === 'lastName') {
      processedValue = capitalize(value);
    } else if (field === 'cpf') {
      processedValue = formatCPF(value);
    } else if (field === 'phone') {
      processedValue = formatPhone(value);
    }

    setFormData((prev) => ({ ...prev, [field]: processedValue }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSignup(formData);
  };

  return (
    <div className="flex flex-col min-h-screen">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full space-y-8"
      >
        <div className="text-center space-y-2">
          <h1 className="text-2xl font-display font-bold tracking-tight text-white">
            CADASTRO DE CARTEIRINHA
          </h1>
          <p className="text-white/40 text-sm">Sua porta de entrada para o mercado premium</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-white/40 ml-1">Nome</label>
              <input
                type="text"
                required
                value={formData.firstName}
                onChange={(e) => handleInputChange('firstName', e.target.value)}
                placeholder="Ex: João"
                className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 px-4 text-white placeholder:text-white/20 focus:outline-none focus:ring-2 focus:ring-white/10 transition-all"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-white/40 ml-1">Sobrenome</label>
              <input
                type="text"
                required
                value={formData.lastName}
                onChange={(e) => handleInputChange('lastName', e.target.value)}
                placeholder="Silva"
                className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 px-4 text-white placeholder:text-white/20 focus:outline-none focus:ring-2 focus:ring-white/10 transition-all"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-white/40 ml-1">CPF</label>
            <div className="relative group">
              <CreditCard className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/20 group-focus-within:text-white transition-colors" />
              <input
                type="text"
                required
                maxLength={14}
                value={formData.cpf}
                onChange={(e) => handleInputChange('cpf', e.target.value)}
                placeholder="000.000.000-00"
                className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-12 pr-4 text-white placeholder:text-white/20 focus:outline-none focus:ring-2 focus:ring-white/10 transition-all"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-white/40 ml-1">Celular</label>
            <div className="relative group">
              <Smartphone className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/20 group-focus-within:text-white transition-colors" />
              <input
                type="text"
                required
                maxLength={15}
                value={formData.phone}
                onChange={(e) => handleInputChange('phone', e.target.value)}
                placeholder="(00) 00000-0000"
                className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-12 pr-4 text-white placeholder:text-white/20 focus:outline-none focus:ring-2 focus:ring-white/10 transition-all"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-white/40 ml-1">E-mail</label>
            <div className="relative group">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/20 group-focus-within:text-white transition-colors" />
              <input
                type="email"
                required
                value={formData.email}
                onChange={(e) => handleInputChange('email', e.target.value)}
                placeholder="seu@email.com"
                className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-12 pr-4 text-white placeholder:text-white/20 focus:outline-none focus:ring-2 focus:ring-white/10 transition-all"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-white/40 ml-1">Senha</label>
            <div className="relative group">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/20 group-focus-within:text-white transition-colors" />
              <input
                type={showPassword ? "text" : "password"}
                required
                value={formData.password}
                onChange={(e) => handleInputChange('password', e.target.value)}
                placeholder="••••••••"
                className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-12 pr-12 text-white placeholder:text-white/20 focus:outline-none focus:ring-2 focus:ring-white/10 transition-all"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-white/20 hover:text-white transition-colors"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div className="bg-white/5 border border-white/10 rounded-2xl p-4 flex items-start gap-3 mt-2">
            <ShieldCheck className="w-5 h-5 text-green-400 mt-0.5 flex-shrink-0" />
            <p className="text-[10px] text-white/40 leading-relaxed">
              Ao clicar em avançar, você concorda com nossos termos de uso e política de privacidade. Seus dados estão seguros e criptografados.
            </p>
          </div>

          <button
            type="submit"
            className="w-full bg-white text-black font-bold py-4 rounded-2xl shadow-xl hover:bg-white/90 active:scale-[0.98] transition-all mt-4 flex items-center justify-center gap-2"
          >
            Avançar <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <div className="text-center pb-8">
          <button
            onClick={onGoToLogin}
            className="text-sm text-white/40 hover:text-white transition-colors"
          >
            Já tem uma carteirinha? <span className="text-white font-medium">Entrar</span>
          </button>
        </div>
      </motion.div>
    </div>
  );
};
