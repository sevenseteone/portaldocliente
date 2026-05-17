export interface User {
  id: string;
  name: string;
  cpf: string;
  phone: string;
  email: string;
  membershipId: string;
  isActive: boolean;
}

export interface Reservation {
  id: string;
  customerName: string;
  date: string;
  fileName: string;
  fileUrl?: string; // Add this
  status: 'Pendente' | 'Finalizado';
}

export interface Contract {
  id: string;
  customerName: string;
  date: string;
  fileName: string;
  fileUrl?: string; // Add this
  status: 'Pendente' | 'Assinado';
  signature?: string;
}

export type TrackingCode = string;

export interface TrackingStep {
  label: string;
  time: string;
}

export interface TrackingResult {
  status: string;
  eta?: string;
  steps: TrackingStep[];
}
