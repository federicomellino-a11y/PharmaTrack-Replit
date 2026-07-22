export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  city: string;
}

export interface Pharmacy {
  id: string;
  name: string;
  address: string;
  city: string;
  phone: string;
  whatsapp?: string;
  rating: number;
  reviewCount: number;
  isOpen: boolean;
  openHours: string;
  deliveryTime: string;
  deliveryFee: number;
  services: string[];
  distance: string;
}

export type OrderStatus =
  | 'da_preparare'
  | 'pronta'
  | 'assigned'
  | 'in_transit'
  | 'delivered'
  | 'cancelled';

export interface Order {
  id: string;
  pharmacyId: string;
  pharmacyName: string;
  recipientName: string;
  address: string;
  city: string;
  notes: string;
  prescriptionUri?: string;
  paymentMethod: 'cash' | 'card';
  amount?: number;
  status: OrderStatus;
  createdAt: string;
  updatedAt: string;
  driverName?: string;
  driverPhone?: string;
}

export interface Message {
  id: string;
  pharmacyId: string;
  text: string;
  fromUser: boolean;
  timestamp: string;
}

export interface ChatConversation {
  pharmacyId: string;
  pharmacyName: string;
  lastMessage: string;
  lastMessageTime: string;
  unreadCount: number;
}

export const MOCK_PHARMACIES: Pharmacy[] = [
  {
    id: 'ph1',
    name: 'Farmacia San Marco',
    address: 'Via Roma 12',
    city: 'Milano',
    phone: '+390212345670',
    whatsapp: '390212345670',
    rating: 4.8,
    reviewCount: 124,
    isOpen: true,
    openHours: 'Lun–Sab 8:30–19:30',
    deliveryTime: '30–45 min',
    deliveryFee: 2.5,
    services: ['Consegna a domicilio', 'Prenotazione farmaci', 'Turno notturno', 'Misurazione pressione'],
    distance: '0.3 km',
  },
  {
    id: 'ph2',
    name: 'Farmacia della Salute',
    address: 'Corso Buenos Aires 55',
    city: 'Milano',
    phone: '+390223456780',
    whatsapp: '390223456780',
    rating: 4.6,
    reviewCount: 89,
    isOpen: true,
    openHours: 'Lun–Ven 9:00–20:00',
    deliveryTime: '20–35 min',
    deliveryFee: 0,
    services: ['Consegna gratuita', 'Test glicemia', 'Ortopedia'],
    distance: '0.7 km',
  },
  {
    id: 'ph3',
    name: 'Farmacia Centrale',
    address: 'Piazza Duomo 1',
    city: 'Milano',
    phone: '+390234567890',
    rating: 4.9,
    reviewCount: 312,
    isOpen: false,
    openHours: 'Lun–Dom 8:00–22:00',
    deliveryTime: '45–60 min',
    deliveryFee: 1.5,
    services: ['Aperta festivi', 'Omeopatia', 'Cosmesi', 'Test COVID'],
    distance: '1.2 km',
  },
  {
    id: 'ph4',
    name: 'Farmacia Bianchi',
    address: 'Via Verdi 8',
    city: 'Torino',
    phone: '+390119876543',
    whatsapp: '390119876543',
    rating: 4.7,
    reviewCount: 56,
    isOpen: true,
    openHours: 'Lun–Sab 8:00–20:00',
    deliveryTime: '25–40 min',
    deliveryFee: 2.0,
    services: ['Consegna a domicilio', 'Nutrizione', 'Dermocosmetica'],
    distance: '2.1 km',
  },
  {
    id: 'ph5',
    name: 'Farmacia del Corso',
    address: 'Corso Vittorio Emanuele 88',
    city: 'Roma',
    phone: '+390612345678',
    whatsapp: '390612345678',
    rating: 4.5,
    reviewCount: 201,
    isOpen: true,
    openHours: 'Lun–Sab 8:30–20:30',
    deliveryTime: '35–50 min',
    deliveryFee: 3.0,
    services: ['Consegna a domicilio', 'Misurazione pressione', 'Veterinaria'],
    distance: '3.5 km',
  },
];
