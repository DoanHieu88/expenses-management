import { useState, useEffect, useCallback } from 'react';
import { Expense } from '../types/expense';
import * as storage from '../services/storage';

// Custom hook quản lý state và thao tác CRUD expenses
export function useExpenses() {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Load dữ liệu khi mount
  const loadExpenses = useCallback(async () => {
    try {
      const data = await storage.getExpenses();
      // Sắp xếp mới nhất lên trước
      data.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
      setExpenses(data);
    } catch (error) {
      console.error('Lỗi load expenses:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadExpenses();
  }, [loadExpenses]);

  // Pull-to-refresh
  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadExpenses();
  }, [loadExpenses]);

  // Thêm khoản chi tiêu mới
  const addExpense = useCallback(async (expense: Expense) => {
    await storage.saveExpense(expense);
    setExpenses((prev) => [expense, ...prev]);
  }, []);

  // Cập nhật khoản chi tiêu
  const updateExpense = useCallback(async (expense: Expense) => {
    const updated = { ...expense, updatedAt: new Date().toISOString() };
    await storage.updateExpense(updated);
    setExpenses((prev) =>
      prev.map((e) => (e.id === updated.id ? updated : e))
    );
  }, []);

  // Xóa khoản chi tiêu
  const deleteExpense = useCallback(async (id: string) => {
    await storage.deleteExpense(id);
    setExpenses((prev) => prev.filter((e) => e.id !== id));
  }, []);

  // Xóa toàn bộ
  const clearAll = useCallback(async () => {
    await storage.clearAllExpenses();
    setExpenses([]);
  }, []);

  return {
    expenses,
    loading,
    refreshing,
    onRefresh,
    addExpense,
    updateExpense,
    deleteExpense,
    clearAll,
    reload: loadExpenses,
  };
}
