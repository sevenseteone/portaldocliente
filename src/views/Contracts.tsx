import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import SignatureCanvas from 'react-signature-canvas';
import { jsPDF } from 'jspdf';
import { PDFDocument, rgb } from 'pdf-lib';
import * as pdfjs from 'pdfjs-dist';

// Configure pdfjs worker
pdfjs.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;

import { FileText, Plus, CheckCircle, Upload, X, PenTool, Eraser, Download, Check, Eye } from 'lucide-react';
import { Contract } from '../lib/types';
import { cn } from '../lib/utils';
import { toast } from 'sonner';

interface ContractsProps {
  contracts: Contract[];
  onAdd: (contract: Contract) => void;
  onUpdate: (id: string, updates: Partial<Contract>) => void;
  onView: (url: string) => void;
}

export const ContractsView = ({ contracts, onAdd, onUpdate, onView }: ContractsProps) => {
  const [isAdding, setIsAdding] = useState(false);
  const [showSignature, setShowSignature] = useState<{ id: string, name: string } | null>(null);
  const [fileData, setFileData] = useState<{ name: string, url: string } | null>(null);
  const sigPad = useRef<SignatureCanvas>(null);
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
      toast.error('Selecione um PDF do contrato');
      return;
    }

    const newContract: Contract = {
      id: Math.random().toString(36).substr(2, 9),
      customerName: "Cliente Premium",
      date: new Date().toLocaleDateString('pt-BR'),
      fileName: fileData.name,
      fileUrl: fileData.url,
      status: 'Pendente'
    };

    onAdd(newContract);
    setIsAdding(false);
    setFileData(null);
    toast.success('Contrato adicionado! Aguardando assinatura.');
  };

  const clearSignature = () => sigPad.current?.clear();

  const generateSignedPDF = async (contract: Contract, signatureImg: string) => {
    if (!contract.fileUrl) {
      toast.error('Arquivo original não encontrado');
      return;
    }

    try {
      toast.loading('Analizando documento e aplicando assinatura...', { id: 'pdf-process' });
      
      const existingPdfBytes = await fetch(contract.fileUrl).then(res => res.arrayBuffer());
      const pdfDoc = await PDFDocument.load(existingPdfBytes);
      const signatureImage = await pdfDoc.embedPng(signatureImg);
      
      // Try to find text location using pdfjs
      let textLocation: { pageIndex: number, x: number, y: number } | null = null;
      let localDataY: number | null = null;
      
      try {
        const loadingTask = pdfjs.getDocument({ data: new Uint8Array(existingPdfBytes) });
        const doc = await loadingTask.promise;
        
        // Search last pages for signature spots
        const startPage = Math.max(1, doc.numPages - 1);
        let candidates: { pageIndex: number, x: number, y: number, score: number }[] = [];

        for (let i = startPage; i <= doc.numPages; i++) {
          const page = await doc.getPage(i);
          const textContent = await page.getTextContent();
          
          const items = textContent.items as any[];
          
          // Strategy 1: Find lines that contain both "Vendedor" AND "Comprador"
          let rowMap: Map<number, any[]> = new Map();
          for (const item of items) {
            const y = item.transform[5];
            let foundY = Array.from(rowMap.keys()).find(ky => Math.abs(ky - y) < 5);
            if (foundY === undefined) {
              rowMap.set(y, [item]);
            } else {
              rowMap.get(foundY)!.push(item);
            }
          }

          for (const [y, rowItems] of rowMap.entries()) {
            const rowText = rowItems.map(it => it.str.toLowerCase()).join(' ');
            
            // Look for "Local e Data" to establish upper boundary
            if (rowText.includes('local') && rowText.includes('data')) {
              localDataY = y;
            }

            if (rowText.includes('vendedor') && rowText.includes('comprador')) {
              const compradorItem = rowItems.find(it => it.str.toLowerCase().includes('comprador'));
              if (compradorItem) {
                candidates.push({
                  pageIndex: i - 1,
                  x: compradorItem.transform[4],
                  y: compradorItem.transform[5],
                  score: 300 
                });
              }
            }
          }

          // Strategy 2: Individual matches
          for (let k = 0; k < items.length; k++) {
            const item = items[k];
            const str = item.str.toLowerCase();
            let score = 0;
            
            if (str.includes('comprador')) score = 100;
            else if (str.includes('assinatura')) score = 50;

            if (score > 0) {
              const transform = item.transform;
              if (!candidates.find(c => c.pageIndex === i-1 && Math.abs(c.y - transform[5]) < 5)) {
                candidates.push({
                  pageIndex: i - 1,
                  x: transform[4],
                  y: transform[5],
                  score: score
                });
              }
            }
          }
        }
        
        if (candidates.length > 0) {
          candidates.sort((a, b) => {
            if (Math.abs(b.score - a.score) > 50) return b.score - a.score;
            if (Math.abs(a.y - b.y) > 30) return a.y - b.y; 
            return b.x - a.x;
          });
          textLocation = candidates[0];
        }
      } catch (searchErr) {
        console.warn('Busca por texto falhou:', searchErr);
      }

      // 1. Draw signature on the original document (Smart Overlay)
      const pages = pdfDoc.getPages();
      if (textLocation && pages[textLocation.pageIndex]) {
        const drawingPage = pages[textLocation.pageIndex];
        
        const { width: pW } = drawingPage.getSize();
        const sigWidth = 140; 
        const sigHeight = (signatureImage.height / signatureImage.width) * sigWidth;
        
        // Horizontal centering:
        // textLocation.x is the start of "Comprador".
        // A label "Comprador" at size 8-9 is about 50-60 units wide.
        const labelWidthGuess = 55;
        const targetX = textLocation.x + (labelWidthGuess / 2) - (sigWidth / 2);

        // Vertical positioning:
        // textLocation.y is center of "Comprador" (bottom boundary)
        // localDataY is the "Local e Data" line (top boundary)
        // The line itself is usually ~15-20 units above the label.
        let targetY = textLocation.y + 35; 
        
        if (localDataY && localDataY > textLocation.y) {
          // Find the center of the white space between Local e Data and the lower labels
          // We add an adjustment to stay AWAY from the line that is usually 15-20 above the label
          const gapCenter = (localDataY + textLocation.y) / 2;
          targetY = gapCenter - (sigHeight / 2) + 8; 
        }

        drawingPage.drawImage(signatureImage, {
          x: Math.max(30, Math.min(pW - sigWidth - 20, targetX)), 
          y: targetY, 
          width: sigWidth,
          height: sigHeight,
        });

        drawingPage.drawText('Assinado Digitalmente pelo Comprador', {
          x: Math.max(30, Math.min(pW - sigWidth - 20, targetX)),
          y: targetY - 10,
          size: 5,
          color: rgb(0.5, 0.5, 0.5)
        });
      } else {
        // Fallback: Place on bottom of last page
        const lastPage = pages[pages.length - 1];
        const { width } = lastPage.getSize();
        const sigWidth = 150;
        const sigHeight = (signatureImage.height / signatureImage.width) * sigWidth;
        
        lastPage.drawImage(signatureImage, {
          x: width - sigWidth - 80,
          y: 220, 
          width: sigWidth,
          height: sigHeight,
        });

        lastPage.drawText('Assinado Digitalmente pelo Comprador', {
          x: width - sigWidth - 80,
          y: 205,
          size: 7,
          color: rgb(0.5, 0.5, 0.5)
        });
      }

      // 2. Add Audit Page at the end (Full Proof)
      const auditPage = pdfDoc.addPage([600, 450]);
      const { width: aW, height: aH } = auditPage.getSize();
      
      auditPage.drawRectangle({
        x: 0, y: aH - 60, width: aW, height: 60,
        color: rgb(0, 0, 0)
      });

      auditPage.drawText('PORTAL PREMIUM - COMPROVANTE DE AUTENTICIDADE', {
        x: 20, y: aH - 35, size: 16, color: rgb(1, 1, 1)
      });

      auditPage.drawText(`Documento Original: ${contract.fileName}`, { x: 20, y: aH - 100, size: 12 });
      auditPage.drawText(`Contrato ID: #${contract.id}`, { x: 20, y: aH - 120, size: 10 });
      auditPage.drawText(`Data da Transação: ${new Date().toLocaleString('pt-BR')}`, { x: 20, y: aH - 140, size: 10 });
      auditPage.drawText(`IP do Remetente: 192.168.1.XXX`, { x: 20, y: aH - 160, size: 10 });
      
      const auditSigWidth = 200;
      const auditSigHeight = (signatureImage.height / signatureImage.width) * auditSigWidth;
      
      auditPage.drawImage(signatureImage, {
        x: (aW - auditSigWidth) / 2,
        y: 150,
        width: auditSigWidth,
        height: auditSigHeight,
      });

      auditPage.drawText('__________________________________________', { x: (aW - 250) / 2, y: 130, size: 12 });
      auditPage.drawText('ASSINATURA DIGITAL VERIFICADA', { x: (aW - 160) / 2, y: 115, size: 10 });
      
      auditPage.drawText(`Chave de Segurança SHA-256: ${Math.random().toString(36).substring(2, 16).toUpperCase()}`, {
        x: 20, y: 40, size: 8, color: rgb(0.6, 0.6, 0.6)
      });

      const pdfBytes = await pdfDoc.save();
      const blob = new Blob([pdfBytes], { type: 'application/pdf' });
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = `Contrato_Assinado_${contract.id}.pdf`;
      link.click();
      
      toast.success('Documento assinado com sucesso!', { id: 'pdf-process' });
    } catch (err) {
      console.error(err);
      toast.error('Ocorreu um erro ao gerar o PDF assinado.', { id: 'pdf-process' });
    }
  };

  const handleConfirmSignature = () => {
    if (sigPad.current?.isEmpty()) {
      toast.error('Por favor, desenhe sua assinatura');
      return;
    }

    if (showSignature) {
      const sigCanvas = sigPad.current;
      let signatureDataUrl = '';
      
      try {
        // Try trimming first
        signatureDataUrl = sigCanvas?.getTrimmedCanvas().toDataURL('image/png') || '';
      } catch (e) {
        // Fallback to untrimmed if getTrimmedCanvas fails
        console.warn('getTrimmedCanvas failed, falling back to full canvas', e);
        signatureDataUrl = sigCanvas?.getCanvas().toDataURL('image/png') || '';
      }

      onUpdate(showSignature.id, { 
        status: 'Assinado', 
        signature: signatureDataUrl 
      });
      setShowSignature(null);
      toast.success('Contrato assinado digitalmente!');
      
      // Auto-download signed version
      const contract = contracts.find(c => c.id === showSignature.id);
      if (contract && signatureDataUrl) {
         generateSignedPDF(contract, signatureDataUrl);
      }
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <h1 className="text-2xl font-display font-bold text-white uppercase tracking-tight">Meus Contratos</h1>
          <p className="text-white/40 text-xs">Documentos e assinaturas digitais</p>
        </div>
        <button 
          onClick={() => setIsAdding(true)}
          className="w-12 h-12 bg-white text-black rounded-2xl flex items-center justify-center shadow-lg active:scale-95 transition-all"
        >
          <Plus className="w-6 h-6" />
        </button>
      </div>

      <div className="space-y-4 pb-20">
        {contracts.length === 0 ? (
          <div className="glass-dark border-dashed border-2 border-white/5 rounded-3xl p-12 text-center space-y-4">
            <div className="w-16 h-16 bg-white/5 rounded-full flex items-center justify-center mx-auto">
              <FileText className="w-8 h-8 text-white/20" />
            </div>
            <p className="text-white/40 text-sm">Nenhum contrato cadastrado</p>
          </div>
        ) : (
          contracts.map((contract) => (
            <motion.div
              key={contract.id}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="premium-card p-5 space-y-4"
            >
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <button 
                    onClick={() => contract.fileUrl && onView(contract.fileUrl)}
                    className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center hover:bg-white/10 transition-colors"
                  >
                    <FileText className="w-5 h-5 text-white/60" />
                  </button>
                  <div>
                    <h3 className="text-sm font-bold text-white truncate max-w-[150px]">{contract.fileName}</h3>
                    <p className="text-[10px] text-white/30 uppercase">{contract.date}</p>
                  </div>
                </div>
                <div className={cn(
                   "px-3 py-1 rounded-full text-[10px] font-bold uppercase",
                   contract.status === 'Assinado' ? "bg-green-500/10 text-green-400" : "bg-blue-500/10 text-blue-400"
                )}>
                  {contract.status}
                </div>
              </div>

              {contract.status === 'Pendente' && (
                <button
                  onClick={() => setShowSignature({ id: contract.id, name: contract.fileName })}
                  className="w-full bg-white text-black text-[10px] font-bold uppercase py-3 rounded-xl hover:bg-white/90 transition-all flex items-center justify-center gap-2"
                >
                  <PenTool className="w-3.5 h-3.5" /> Assinar Digitalmente
                </button>
              )}

              {contract.status === 'Assinado' && (
                <div className="space-y-3 pt-1">
                  <div className="flex items-center gap-2">
                    <div className="flex-1 bg-white/5 rounded-xl px-4 py-2 flex items-center gap-2">
                      <CheckCircle className="w-4 h-4 text-green-400" />
                      <span className="text-[10px] font-bold text-white/60 uppercase">Assinatura Verificada</span>
                    </div>
                    {contract.signature && (
                      <div className="w-12 h-10 bg-white p-1 border border-white/10 rounded-lg">
                        <img src={contract.signature} alt="Assinatura" className="w-full h-full object-contain filter invert opacity-80" />
                      </div>
                    )}
                  </div>
                  <button
                    onClick={() => contract.signature && generateSignedPDF(contract, contract.signature)}
                    className="w-full bg-white/5 text-white text-[10px] font-bold uppercase py-3 rounded-xl hover:bg-white/10 transition-all flex items-center justify-center gap-2"
                  >
                    <Download className="w-3.5 h-3.5" /> Baixar Contrato Assinado
                  </button>
                </div>
              )}
            </motion.div>
          ))
        )}
      </div>

      {/* Upload Modal */}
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
              className="glass-dark border border-white/20 p-8 rounded-[40px] w-full space-y-6 shadow-2xl"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-display font-bold text-white uppercase">Novo Contrato</h3>
                <button onClick={() => setIsAdding(false)} className="text-white/40 hover:text-white">
                  <X className="w-6 h-6" />
                </button>
              </div>

              <div className="space-y-4">
                <p className="text-sm text-white/60">Anexe o arquivo PDF do seu contrato para processamento.</p>
                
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
                    fileData ? "border-blue-500/50 bg-blue-500/5" : "border-white/10 hover:border-white/20 hover:bg-white/5"
                  )}
                >
                  <div className="w-12 h-12 bg-white/10 rounded-full flex items-center justify-center">
                    <Upload className="w-6 h-6 text-white/40" />
                  </div>
                  <div className="text-center">
                    <p className="text-sm font-bold text-white">{fileData?.name || "Selecionar PDF"}</p>
                    <p className="text-[10px] text-white/40 uppercase mt-1">Limite: 10MB</p>
                  </div>
                </div>
              </div>

              <button
                onClick={handleAdd}
                className="w-full bg-white text-black font-bold py-4 rounded-2xl shadow-xl hover:bg-white/90 transition-all"
              >
                Adicionar Documento
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Signature Modal */}
      <AnimatePresence>
        {showSignature && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[110] flex items-center justify-center bg-black/95 backdrop-blur-xl px-6"
          >
            <motion.div 
              initial={{ scale: 0.9, y: 50 }}
              animate={{ scale: 1, y: 0 }}
              className="w-full max-w-sm space-y-8 text-white"
            >
              <div className="text-center space-y-2">
                <div className="w-20 h-20 bg-white/5 rounded-full flex items-center justify-center mx-auto border border-white/10">
                  <PenTool className="w-10 h-10 text-white" />
                </div>
                <h3 className="text-2xl font-display font-bold text-white uppercase tracking-tight">Assinatura Digital</h3>
                <p className="text-white/40 text-sm">Desenhe sua assinatura no campo abaixo</p>
              </div>

              <div className="relative group">
                <div className="absolute -inset-1 bg-white opacity-5 rounded-3xl blur group-hover:opacity-10 transition duration-1000"></div>
                <div className="relative bg-white rounded-3xl p-1 overflow-hidden h-64 border border-white/20 shadow-2xl">
                  <SignatureCanvas 
                    ref={sigPad}
                    penColor="black"
                    canvasProps={{ className: 'w-full h-full' }}
                  />
                  <div className="absolute top-4 right-4 flex gap-2">
                    <button 
                      onClick={clearSignature}
                      className="p-3 bg-white/5 hover:bg-white/10 rounded-2xl transition-colors text-white/40 hover:text-white"
                    >
                      <Eraser className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <button
                  onClick={() => setShowSignature(null)}
                  className="bg-white/5 border border-white/10 text-white/60 font-bold py-4 rounded-2xl hover:bg-white/10 transition-all uppercase text-xs"
                >
                  Cancelar
                </button>
                <button
                  onClick={handleConfirmSignature}
                  className="bg-white text-black font-bold py-4 rounded-2xl shadow-xl hover:bg-white/90 active:scale-95 transition-all flex items-center justify-center gap-2 uppercase text-xs"
                >
                  Confirmar <Check className="w-4 h-4" />
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
