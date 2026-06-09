import { useState, useEffect, useCallback } from 'react';
import { BudgetCategory } from '../types/budget';
import { getCurrentMonthYear } from '../utils/budget';
import * as budgetStorage from '../services/budgetStorage';

// Custom hook quản lý state và CRUD cho ngân sách
export function useBudgets() {
  const [categories, setCategories] = useState<BudgetCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadCategories = useCallback(async () => {
    try {
      const data = await budgetStorage.getBudgetCategories();
      // Lọc theo tháng hiện tại và sắp xếp mới nhất lên trước
      const currentMonth = getCurrentMonthYear();
      const filtered = data.filter((c) => c.monthYear === currentMonth);
      filtered.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
      setCategories(filtered);
    } catch (error) {
      console.error('Lỗi load budgets:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadCategories();
  }, [loadCategories]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadCategories();
  }, [loadCategories]);

  const addCategory = useCallback(async (category: BudgetCategory) => {
    await budgetStorage.addBudgetCategory(category);
    setCategories((prev) => [category, ...prev]);
  }, []);

  const updateCategory = useCallback(
    async (id: string, data: Partial<BudgetCategory>) => {
      await budgetStorage.updateBudgetCategory(id, data);
      setCategories((prev) =>
        prev.map((c) =>
          c.id === id ? { ...c, ...data, updatedAt: new Date().toISOString() } : c
        )
      );
    },
    []
  );

  const deleteCategory = useCallback(async (id: string) => {
    await budgetStorage.deleteBudgetCategory(id);
    setCategories((prev) => prev.filter((c) => c.id !== id));
  }, []);

  const clearAll = useCallback(async () => {
    await budgetStorage.clearAllBudgets();
    setCategories([]);
  }, []);

  return {
    categories,
    loading,
    refreshing,
    onRefresh,
    addCategory,
    updateCategory,
    deleteCategory,
    clearAll,
    reload: loadCategories,
  };
}
