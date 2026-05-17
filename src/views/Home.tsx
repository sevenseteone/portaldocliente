import React from 'react';
import { motion } from 'motion/react';
import { QRCodeSVG } from 'qrcode.react';
import { User as UserIcon, ShieldCheck, Calendar, Crown, MapPin, Search } from 'lucide-react';
import { User } from '../lib/types';
import { cn } from '../lib/utils';

interface HomeProps {
  user: User;
}

export const HomeView = ({ user }: HomeProps) => {
  const expiryDate = "17/05/2027"; // 1 year from current date

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <header className="flex items-center justify-between">
        <div className="space-y-1">
          <p className="text-white/40 text-[10px] uppercase font-bold tracking-widest">Bem-vindo ao Portal</p>
          <h1 className="text-2xl font-display font-bold text-white leading-none">Olá, {user.name.split(' ')[0]}</h1>
        </div>
        <div className="w-12 h-12 bg-white/5 rounded-2xl border border-white/10 flex items-center justify-center">
          <UserIcon className="w-6 h-6 text-white/40" />
        </div>
      </header>

      {/* Digital Membership Card */}
      <motion.div 
        initial={{ opacity: 0, scale: 0.9, rotateX: 20 }}
        animate={{ opacity: 1, scale: 1, rotateX: 0 }}
        className="relative aspect-[16/10] w-full"
      >
        <div className="absolute inset-0 bg-gradient-to-br from-white/10 to-transparent rounded-[32px] blur-3xl opacity-50" />
        <div className="relative h-full w-full bg-brand-gray-900 border border-white/10 rounded-[32px] overflow-hidden shadow-2xl p-6 flex flex-col justify-between text-white">
          {/* Card Shine Effect */}
          <div className="absolute -top-1/2 -left-1/2 w-[200%] h-[200%] bg-gradient-to-tr from-transparent via-white/5 to-transparent rotate-12 pointer-events-none" />
          
          <div className="flex justify-between items-start">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <Crown className="w-4 h-4 text-white" />
                <span className="text-[10px] font-black uppercase text-white tracking-widest">Premium Member</span>
              </div>
              <h2 className="text-lg font-display font-medium text-white/40 uppercase">Visitante/Comprador</h2>
            </div>
            <ShieldCheck className="w-8 h-8 text-white/20" />
          </div>

          <div className="flex items-end justify-between">
            <div className="space-y-4">
              <div className="space-y-0.5">
                <p className="text-[10px] text-white/30 uppercase font-bold tracking-tighter">Nome do Titular</p>
                <p className="text-lg font-display font-bold text-white uppercase tracking-tight">{user.name}</p>
              </div>
              
              <div className="flex gap-6">
                <div className="space-y-0.5">
                  <p className="text-[10px] text-white/30 uppercase font-bold tracking-tighter">ID Membro</p>
                  <p className="text-sm font-mono font-medium text-white/80">#{user.membershipId}</p>
                </div>
                <div className="space-y-0.5">
                  <p className="text-[10px] text-white/30 uppercase font-bold tracking-tighter">Validade</p>
                  <div className="flex items-center gap-1">
                    <Calendar className="w-3 h-3 text-white/40" />
                    <p className="text-sm font-mono font-medium text-white/80">{expiryDate}</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="p-2 bg-white rounded-xl shadow-[0_0_20px_rgba(255,255,255,0.1)]">
              <QRCodeSVG value={`VIP-${user.id}`} size={64} level="M" />
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
};
