import AsyncStorage from '@react-native-async-storage/async-storage';
import { Expense } from '../types/expense';

const STORAGE_KEY = '@expenses_data';

// Lấy tất cả chi tiêu từ storage
export async function getExpenses(): Promise<Expense[]> {
  try {
    const data = await AsyncStorage.getItem(STORAGE_KEY);
    if (!data) return [];
    return JSON.parse(data) as Expense[];
  } catch (error) {
    console.error('Lỗi đọc dữ liệu:', error);
    return [];
  }
}

// Lưu một khoản chi tiêu mới
export async function saveExpense(expense: Expense): Promise<void> {
  try {
    const expenses = await getExpenses();
    expenses.push(expense);
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(expenses));
  } catch (error) {
    console.error('Lỗi lưu dữ liệu:', error);
    throw error;
  }
}

// Cập nhật một khoản chi tiêu
export async function updateExpense(updated: Expense): Promise<void> {
  try {
    const expenses = await getExpenses();
    const index = expenses.findIndex((e) => e.id === updated.id);
    if (index === -1) throw new Error('Không tìm thấy khoản chi tiêu');

    expenses[index] = { ...updated, updatedAt: new Date().toISOString() };
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(expenses));
  } catch (error) {
    console.error('Lỗi cập nhật:', error);
    throw error;
  }
}

// Xóa một khoản chi tiêu theo ID
export async function deleteExpense(id: string): Promise<void> {
  try {
    const expenses = await getExpenses();
    const filtered = expenses.filter((e) => e.id !== id);
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(filtered));
  } catch (error) {
    console.error('Lỗi xóa:', error);
    throw error;
  }
}

// Xóa toàn bộ dữ liệu
export async function clearAllExpenses(): Promise<void> {
  try {
    await AsyncStorage.removeItem(STORAGE_KEY);
  } catch (error) {
    console.error('Lỗi xóa toàn bộ:', error);
    throw error;
  }
}
