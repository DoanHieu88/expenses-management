import { useState, useEffect, useCallback } from 'react';
import { Debt } from '../types/debt';
import * as debtStorage from '../services/debtStorage';

// Custom hook quản lý state và CRUD cho dư nợ
export function useDebts() {
  const [debts, setDebts] = useState<Debt[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadDebts = useCallback(async () => {
    try {
      const data = await debtStorage.getDebts();
      // Sắp xếp: active trước, rồi theo ngày tạo mới nhất
      data.sort((a, b) => {
        if (a.status !== b.status) return a.status === 'active' ? -1 : 1;
        return b.createdAt.localeCompare(a.createdAt);
      });
      setDebts(data);
    } catch (error) {
      console.error('Lỗi load debts:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadDebts();
  }, [loadDebts]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadDebts();
  }, [loadDebts]);

  const addDebt = useCallback(async (debt: Debt) => {
    await debtStorage.addDebt(debt);
    setDebts((prev) => [debt, ...prev]);
  }, []);

  const updateDebt = useCallback(async (id: string, data: Partial<Debt>) => {
    await debtStorage.updateDebt(id, data);
    setDebts((prev) =>
      prev.map((d) =>
        d.id === id ? { ...d, ...data, updatedAt: new Date().toISOString() } : d
      )
    );
  }, []);

  const deleteDebt = useCallback(async (id: string) => {
    await debtStorage.deleteDebt(id);
    setDebts((prev) => prev.filter((d) => d.id !== id));
  }, []);

  const clearAll = useCallback(async () => {
    await debtStorage.clearAllDebts();
    setDebts([]);
  }, []);

  return {
    debts,
    loading,
    refreshing,
    onRefresh,
    addDebt,
    updateDebt,
    deleteDebt,
    clearAll,
    reload: loadDebts,
  };
}
