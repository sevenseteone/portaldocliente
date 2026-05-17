import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { LayoutDashboard, FileText, ClipboardList, MapPin, Calculator, LogOut } from 'lucide-react';
import { cn } from '../lib/utils';

interface LayoutProps {
  children: React.ReactNode;
  showNav?: boolean;
  activeTab?: string;
  onTabChange?: (tab: string) => void;
  onLogout?: () => void;
}

export const Layout = ({ children, showNav, activeTab, onTabChange, onLogout }: LayoutProps) => {
  const tabs = [
    { id: 'home', icon: LayoutDashboard, label: 'Home' },
    { id: 'reservations', icon: ClipboardList, label: 'Reservas' },
    { id: 'contracts', icon: FileText, label: 'Contratos' },
    { id: 'tracking', icon: MapPin, label: 'Rastreio' },
    { id: 'simulator', icon: Calculator, label: 'Simular' },
  ];

  return (
    <div className="min-h-screen max-w-md mx-auto bg-brand-gray-950 flex flex-col relative pb-24 text-white">
      <main className="flex-1 w-full px-5 py-8">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab || 'auth'}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.3, ease: 'easeOut' }}
          >
            {children}
          </motion.div>
        </AnimatePresence>
      </main>

      {showNav && (
        <nav className="fixed bottom-0 left-0 right-0 z-50 flex justify-center">
          <div className="w-full max-w-md px-4 pb-6">
            <div className="glass-dark border-t border-white/10 rounded-3xl flex items-center justify-around p-2 shadow-2xl">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => onTabChange?.(tab.id)}
                  className={cn(
                    "flex flex-col items-center justify-center p-2 rounded-2xl transition-all duration-300",
                    activeTab === tab.id 
                      ? "text-white bg-white/10" 
                      : "text-white/40 hover:text-white/60"
                  )}
                >
                  <tab.icon className="w-5 h-5 mb-1" />
                  <span className="text-[10px] font-medium">{tab.label}</span>
                </button>
              ))}
              <button
                onClick={onLogout}
                className="flex flex-col items-center justify-center p-2 rounded-2xl text-red-400 hover:text-red-300 transition-all"
              >
                <LogOut className="w-5 h-5 mb-1" />
                <span className="text-[10px] font-medium">Sair</span>
              </button>
            </div>
          </div>
        </nav>
      )}
    </div>
  );
};
