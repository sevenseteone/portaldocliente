import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ClipboardList, Plus, FileText, CheckCircle2, Clock, Trash2, Upload, X, Eye, Download } from 'lucide-react';
import { Reservation } from '../lib/types';
import { cn } from '../lib/utils';
import { toast } from 'sonner';

interface ReservationsProps {
  reservations: Reservation[];
  onAdd: (reservation: Reservation) => void;
  onUpdateStatus: (id: string, status: 'Pendente' | 'Finalizado') => void;
  onDelete: (id: string) => void;
  onView: (url: string) => void;
}

export const ReservationsView = ({ reservations, onAdd, onUpdateStatus, onDelete, onView }: ReservationsProps) => {
  const [isAdding, setIsAdding] = useState(false);
  const [fileData, setFileData] = useState<{ name: string, url: string } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && file.type === 'application/pdf') {
      const reader = new FileReader();
      reader.onload = (event) => {
        setFileData({
          name: file.name,
          url: event.target?.result as string
        });
      };
      reader.readAsDataURL(file);
    } else if (file) {
      toast.error('Por favor, selecione um arquivo PDF');
    }
  };

  const handleAdd = () => {
    if (!fileData) {
      toast.error('Selecione um PDF da reserva');
      return;
    }

    const newRes: Reservation = {
      id: Math.random().toString(36).substr(2, 9),
      customerName: "Cliente Premium",
      date: new Date().toLocaleDateString('pt-BR'),
      fileName: fileData.name,
      fileUrl: fileData.url,
      status: 'Pendente'
    };

    onAdd(newRes);
    setIsAdding(false);
    setFileData(null);
    toast.success('Reserva adicionada com sucesso!');
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <h1 className="text-2xl font-display font-bold text-white uppercase tracking-tight">Minhas Reservas</h1>
          <p className="text-white/40 text-xs">Gerencie suas ordens de reserva de lotes</p>
        </div>
        <button 
          onClick={() => setIsAdding(true)}
          className="w-12 h-12 bg-white text-black rounded-2xl flex items-center justify-center shadow-lg active:scale-95 transition-all"
        >
          <Plus className="w-6 h-6" />
        </button>
      </div>

      <div className="space-y-4 pb-20">
        {reservations.length === 0 ? (
          <div className="glass-dark border-dashed border-2 border-white/5 rounded-3xl p-12 text-center space-y-4">
            <div className="w-16 h-16 bg-white/5 rounded-full flex items-center justify-center mx-auto">
              <ClipboardList className="w-8 h-8 text-white/20" />
            </div>
            <p className="text-white/40 text-sm">Nenhuma reserva cadastrada</p>
          </div>
        ) : (
          <AnimatePresence initial={false}>
            {reservations.map((res) => (
              <motion.div
                key={res.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="premium-card p-5 space-y-4"
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <button 
                      onClick={() => res.fileUrl && onView(res.fileUrl)}
                      className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center hover:bg-white/10 transition-colors"
                      title="Visualizar PDF"
                    >
                      <FileText className="w-5 h-5 text-white/60" />
                    </button>
                    <div>
                      <h3 className="text-sm font-bold text-white max-w-[150px] truncate">{res.fileName}</h3>
                      <p className="text-[10px] text-white/30 uppercase">{res.date}</p>
                    </div>
                  </div>
                  <div className={cn(
                    "px-3 py-1 rounded-full text-[10px] font-bold uppercase",
                    res.status === 'Finalizado' ? "bg-green-500/10 text-green-400" : "bg-yellow-500/10 text-yellow-500"
                  )}>
                    {res.status}
                  </div>
                </div>

                <div className="flex items-center gap-2 pt-2">
                  <button
                    onClick={() => onUpdateStatus(res.id, res.status === 'Pendente' ? 'Finalizado' : 'Pendente')}
                    className="flex-1 glass text-[10px] font-bold uppercase py-2.5 rounded-xl hover:bg-white/10 transition-colors flex items-center justify-center gap-2"
                  >
                    {res.status === 'Pendente' ? (
                      <><CheckCircle2 className="w-3 h-3" /> Finalizar</>
                    ) : (
                      <><Clock className="w-3 h-3" /> Reabrir</>
                    )}
                  </button>
                  <button
                    onClick={() => onDelete(res.id)}
                    className="w-10 glass text-red-400 py-2.5 rounded-xl hover:bg-red-400/10 transition-colors flex items-center justify-center"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        )}
      </div>

      {/* Add Modal */}
      <AnimatePresence>
        {isAdding && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-md px-6"
          >
            <motion.div 
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              className="glass-dark border border-white/20 p-8 rounded-[40px] w-full space-y-6"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-display font-bold text-white uppercase">Nova Reserva</h3>
                <button onClick={() => setIsAdding(false)} className="text-white/40 hover:text-white">
                  <X className="w-6 h-6" />
                </button>
              </div>

              <div className="space-y-4">
                <p className="text-sm text-white/60">Anexe o arquivo PDF da sua reserva para registro no portal.</p>
                
                <input 
                  type="file" 
                  ref={fileInputRef}
                  onChange={handleFileChange}
                  accept=".pdf"
                  className="hidden" 
                />
                
                <div 
                  onClick={() => fileInputRef.current?.click()}
                  className={cn(
                    "border-2 border-dashed rounded-3xl p-10 flex flex-col items-center justify-center space-y-3 cursor-pointer transition-all",
                    fileData ? "border-green-500/50 bg-green-500/5" : "border-white/10 hover:border-white/20 hover:bg-white/5"
                  )}
                >
                  <div className="w-12 h-12 bg-white/10 rounded-full flex items-center justify-center">
                    <Upload className="w-6 h-6 text-white/60" />
                  </div>
                  <div className="text-center">
                    <p className="text-sm font-bold text-white">{fileData?.name || "Selecionar PDF"}</p>
                    <p className="text-[10px] text-white/40 uppercase mt-1">Limite: 5MB</p>
                  </div>
                </div>
              </div>

              <button
                onClick={handleAdd}
                className="w-full bg-white text-black font-bold py-4 rounded-2xl shadow-xl hover:bg-white/90 active:scale-95 transition-all"
              >
                Confirmar Registro
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
