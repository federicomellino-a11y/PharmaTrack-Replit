import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Order, OrderStatus } from '@/types';
import { useAuth } from './AuthContext';

const ORDERS_KEY = (userId: string) => `@pharmatrack_orders_${userId}`;

interface OrdersContextType {
  orders: Order[];
  loading: boolean;
  createOrder: (data: Omit<Order, 'id' | 'createdAt' | 'updatedAt' | 'status'>) => Promise<Order>;
  getOrder: (id: string) => Order | undefined;
  refresh: () => Promise<void>;
}

const OrdersContext = createContext<OrdersContextType | null>(null);

export function OrdersProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  const loadOrders = useCallback(async () => {
    if (!user) { setOrders([]); setLoading(false); return; }
    const raw = await AsyncStorage.getItem(ORDERS_KEY(user.id));
    setOrders(raw ? JSON.parse(raw) : []);
    setLoading(false);
  }, [user]);

  useEffect(() => { loadOrders(); }, [loadOrders]);

  const saveOrders = useCallback(
    async (updated: Order[]) => {
      if (!user) return;
      await AsyncStorage.setItem(ORDERS_KEY(user.id), JSON.stringify(updated));
      setOrders(updated);
    },
    [user]
  );

  const createOrder = useCallback(
    async (data: Omit<Order, 'id' | 'createdAt' | 'updatedAt' | 'status'>) => {
      const now = new Date().toISOString();
      const order: Order = {
        ...data,
        id: Date.now().toString() + Math.random().toString(36).substr(2, 6),
        status: 'da_preparare',
        createdAt: now,
        updatedAt: now,
      };
      const updated = [order, ...orders];
      await saveOrders(updated);
      return order;
    },
    [orders, saveOrders]
  );

  const getOrder = useCallback((id: string) => orders.find((o) => o.id === id), [orders]);

  const refresh = loadOrders;

  return (
    <OrdersContext.Provider value={{ orders, loading, createOrder, getOrder, refresh }}>
      {children}
    </OrdersContext.Provider>
  );
}

export function useOrders(): OrdersContextType {
  const ctx = useContext(OrdersContext);
  if (!ctx) throw new Error('useOrders must be used within OrdersProvider');
  return ctx;
}
