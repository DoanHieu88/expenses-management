import AsyncStorage from '@react-native-async-storage/async-storage';
import { BudgetCategory } from '../types/budget';

const STORAGE_KEY = '@expense_categories';

// Lấy tất cả mục ngân sách
export async function getBudgetCategories(): Promise<BudgetCategory[]> {
  try {
    const data = await AsyncStorage.getItem(STORAGE_KEY);
    if (!data) return [];
    return JSON.parse(data) as BudgetCategory[];
  } catch (error) {
    console.error('Lỗi đọc dữ liệu ngân sách:', error);
    return [];
  }
}

// Lưu toàn bộ danh sách (internal)
async function saveCategories(categories: BudgetCategory[]): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(categories));
}

// Thêm mục ngân sách mới
export async function addBudgetCategory(category: BudgetCategory): Promise<void> {
  try {
    const categories = await getBudgetCategories();
    categories.push(category);
    await saveCategories(categories);
  } catch (error) {
    console.error('Lỗi thêm ngân sách:', error);
    throw error;
  }
}

// Cập nhật mục ngân sách theo ID
export async function updateBudgetCategory(
  id: string,
  data: Partial<BudgetCategory>
): Promise<void> {
  try {
    const categories = await getBudgetCategories();
    const index = categories.findIndex((c) => c.id === id);
    if (index === -1) throw new Error('Không tìm thấy mục ngân sách');

    categories[index] = {
      ...categories[index],
      ...data,
      updatedAt: new Date().toISOString(),
    };
    await saveCategories(categories);
  } catch (error) {
    console.error('Lỗi cập nhật ngân sách:', error);
    throw error;
  }
}

// Xóa mục ngân sách theo ID
export async function deleteBudgetCategory(id: string): Promise<void> {
  try {
    const categories = await getBudgetCategories();
    const filtered = categories.filter((c) => c.id !== id);
    await saveCategories(filtered);
  } catch (error) {
    console.error('Lỗi xóa ngân sách:', error);
    throw error;
  }
}

// Xóa toàn bộ ngân sách
export async function clearAllBudgets(): Promise<void> {
  try {
    await AsyncStorage.removeItem(STORAGE_KEY);
  } catch (error) {
    console.error('Lỗi xóa toàn bộ ngân sách:', error);
    throw error;
  }
}
