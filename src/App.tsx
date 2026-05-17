/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Toaster, toast } from 'sonner';
import { motion, AnimatePresence } from 'motion/react';
import { FileText, X } from 'lucide-react';
import { Layout } from './components/Layout';
import { LoginView } from './views/Login';
import { SignupView } from './views/Signup';
import { ActivationView } from './views/Activation';
import { HomeView } from './views/Home';
import { ReservationsView } from './views/Reservations';
import { ContractsView } from './views/Contracts';
import { TrackingView } from './views/Tracking';
import { SimulatorView } from './views/Simulator';
import { User, Reservation, Contract } from './lib/types';
import { generateRandomId } from './lib/utils';

type ViewState = 'login' | 'signup' | 'activation' | 'home' | 'reservations' | 'contracts' | 'tracking' | 'simulator';

export default function App() {
  const [view, setView] = useState<ViewState>('login');
  const [user, setUser] = useState<User | null>(null);
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [contracts, setContracts] = useState<Contract[]>([]);
  const [viewingPdf, setViewingPdf] = useState<{ url: string, title: string } | null>(null);

  // Load state from localStorage on init
  useEffect(() => {
    const savedUser = localStorage.getItem('portal_user');
    const savedReservations = localStorage.getItem('portal_reservations');
    const savedContracts = localStorage.getItem('portal_contracts');

    if (savedUser) {
      const parsedUser = JSON.parse(savedUser);
      setUser(parsedUser);
      // If user is active, go home, otherwise go to activation
      setView(parsedUser.isActive ? 'home' : 'activation');
    }

    if (savedReservations) setReservations(JSON.parse(savedReservations));
    if (savedContracts) setContracts(JSON.parse(savedContracts));
  }, []);

  // Sync state to localStorage
  useEffect(() => {
    if (user) localStorage.setItem('portal_user', JSON.stringify(user));
    else localStorage.removeItem('portal_user');
  }, [user]);

  useEffect(() => {
    localStorage.setItem('portal_reservations', JSON.stringify(reservations));
  }, [reservations]);

  useEffect(() => {
    localStorage.setItem('portal_contracts', JSON.stringify(contracts));
  }, [contracts]);

  const handleLogin = (data: any) => {
    // For this simulation, we simulate a login with any credential if the user exists in localStorage
    const savedUser = localStorage.getItem('portal_user');
    if (savedUser) {
      const parsedUser = JSON.parse(savedUser);
      if (parsedUser.email === data.email) {
        setUser(parsedUser);
        setView(parsedUser.isActive ? 'home' : 'activation');
        toast.success(`Bem-vindo de volta, ${parsedUser.name}!`);
        return;
      }
    }
    toast.error('Usuário não encontrado. Por favor, cadastre sua carteirinha.');
  };

  const handleSignup = (data: any) => {
    const newUser: User = {
      id: Math.random().toString(36).substr(2, 9),
      name: `${data.firstName} ${data.lastName}`,
      cpf: data.cpf,
      phone: data.phone,
      email: data.email,
      membershipId: generateRandomId(8),
      isActive: false
    };
    setUser(newUser);
    setView('activation');
    toast.success('Carteirinha gerada! Ative agora para acessar o portal.');
  };

  const handleActivationSuccess = () => {
    if (user) {
      const updatedUser = { ...user, isActive: true };
      setUser(updatedUser);
      setView('home');
    }
  };

  const handleLogout = () => {
    setUser(null);
    setView('login');
    toast.info('Você saiu do portal.');
  };

  const renderView = () => {
    switch (view) {
      case 'login':
        return <LoginView onLogin={handleLogin} onGoToSignup={() => setView('signup')} />;
      case 'signup':
        return <SignupView onSignup={handleSignup} onGoToLogin={() => setView('login')} />;
      case 'activation':
        return <ActivationView onSuccess={handleActivationSuccess} />;
      case 'home':
        return user ? <HomeView user={user} /> : null;
      case 'reservations':
        return (
          <ReservationsView 
            reservations={reservations}
            onAdd={(res) => setReservations([res, ...reservations])}
            onUpdateStatus={(id, status) => setReservations(reservations.map(r => r.id === id ? { ...r, status } : r))}
            onDelete={(id) => setReservations(reservations.filter(r => r.id !== id))}
            onView={(url) => setViewingPdf({ url, title: 'Visualização de Documento' })}
          />
        );
      case 'contracts':
        return (
          <ContractsView 
            contracts={contracts}
            onAdd={(c) => setContracts([c, ...contracts])}
            onUpdate={(id, updates) => setContracts(contracts.map(c => c.id === id ? { ...c, ...updates } : c))}
            onView={(url) => setViewingPdf({ url, title: 'Visualização de Contrato' })}
          />
        );
      case 'tracking':
        return <TrackingView />;
      case 'simulator':
        return <SimulatorView userName={user?.name || 'Cliente'} />;
      default:
        return <LoginView onLogin={handleLogin} onGoToSignup={() => setView('signup')} />;
    }
  };

  const isAuthView = view === 'login' || view === 'signup' || view === 'activation';

  return (
    <>
      <Toaster position="top-center" expand={false} richColors theme="dark" />
      <div className="bg-brand-gray-950 min-h-screen">
        <Layout 
          showNav={!isAuthView} 
          activeTab={view} 
          onTabChange={(tab) => setView(tab as ViewState)}
          onLogout={handleLogout}
        >
          {renderView()}
        </Layout>
      </div>

      {/* Global PDF Viewer Modal - Outside Layout to avoid constraint issues */}
      <AnimatePresence>
        {viewingPdf && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[300] flex flex-col bg-black/95 backdrop-blur-xl"
          >
            <div className="flex items-center justify-between p-6 border-b border-white/10">
              <h3 className="text-white font-bold uppercase tracking-tight">{viewingPdf.title}</h3>
              <div className="flex items-center gap-3">
                <button 
                  onClick={() => {
                    const link = document.createElement('a');
                    link.href = viewingPdf.url;
                    link.download = 'documento.pdf';
                    link.click();
                  }}
                  className="w-10 h-10 bg-white/10 rounded-full flex items-center justify-center text-white hover:bg-white/20 transition-colors"
                  title="Baixar PDF"
                >
                  <FileText className="w-5 h-5" />
                </button>
                <button 
                  onClick={() => setViewingPdf(null)}
                  className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center text-white"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>
            </div>
            <div className="flex-1 w-full bg-brand-gray-950 flex flex-col items-center justify-center">
              <iframe 
                src={viewingPdf.url} 
                className="w-full h-full bg-white border-none flex-1 lg:max-w-4xl lg:mx-auto lg:my-8 lg:rounded-2xl shadow-2xl"
                title="PDF Preview"
              />
              <div className="p-4 bg-black/40 w-full text-center">
                <button 
                  onClick={() => window.open(viewingPdf.url, '_blank')}
                  className="text-xs text-white/60 hover:text-white underline uppercase tracking-widest font-bold"
                >
                  Não está vendo o PDF? Abrir em nova aba
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

