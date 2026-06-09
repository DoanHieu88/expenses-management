import AsyncStorage from '@react-native-async-storage/async-storage';
import { Debt } from '../types/debt';
import { scheduleDebtReminder, cancelDebtReminder } from './notificationService';

const STORAGE_KEY = '@debts';

// Lấy tất cả dư nợ
export async function getDebts(): Promise<Debt[]> {
  try {
    const data = await AsyncStorage.getItem(STORAGE_KEY);
    if (!data) return [];
    return JSON.parse(data) as Debt[];
  } catch (error) {
    console.error('Lỗi đọc dữ liệu dư nợ:', error);
    return [];
  }
}

// Lưu toàn bộ danh sách (internal)
async function saveDebts(debts: Debt[]): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(debts));
}

// Thêm khoản nợ mới
export async function addDebt(debt: Debt): Promise<void> {
  try {
    const debts = await getDebts();
    debts.push(debt);
    await saveDebts(debts);
    
    // Tự động lên lịch nhắc nhở lúc 10h sáng ngày thanh toán
    await scheduleDebtReminder(debt);
  } catch (error) {
    console.error('Lỗi thêm dư nợ:', error);
    throw error;
  }
}

// Cập nhật khoản nợ theo ID
export async function updateDebt(id: string, data: Partial<Debt>): Promise<void> {
  try {
    const debts = await getDebts();
    const index = debts.findIndex((d) => d.id === id);
    if (index === -1) throw new Error('Không tìm thấy khoản nợ');

    debts[index] = { ...debts[index], ...data, updatedAt: new Date().toISOString() };
    await saveDebts(debts);

    // Tự động cập nhật lịch nhắc nhở lúc 10h sáng ngày thanh toán cho khoản nợ vừa cập nhật
    await scheduleDebtReminder(debts[index]);
  } catch (error) {
    console.error('Lỗi cập nhật dư nợ:', error);
    throw error;
  }
}

// Xóa khoản nợ theo ID
export async function deleteDebt(id: string): Promise<void> {
  try {
    const debts = await getDebts();
    const filtered = debts.filter((d) => d.id !== id);
    await saveDebts(filtered);

    // Hủy lịch nhắc nhở của khoản nợ đã xóa
    await cancelDebtReminder(id);
  } catch (error) {
    console.error('Lỗi xóa dư nợ:', error);
    throw error;
  }
}

// Xóa toàn bộ dư nợ
export async function clearAllDebts(): Promise<void> {
  try {
    const debts = await getDebts();
    // Hủy toàn bộ thông báo đã lên lịch
    await Promise.all(debts.map((d) => cancelDebtReminder(d.id)));
    
    await AsyncStorage.removeItem(STORAGE_KEY);
  } catch (error) {
    console.error('Lỗi xóa toàn bộ dư nợ:', error);
    throw error;
  }
}
