import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import { Debt } from '../types/debt';

// Thiết lập handler xử lý hiển thị notification khi app đang chạy (foreground)
if (Platform.OS !== 'web') {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowAlert: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    }),
  });
}

// 1. Yêu cầu quyền gửi thông báo
export async function requestPermissions(): Promise<boolean> {
  if (Platform.OS === 'web') return false;

  try {
    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;

    if (existingStatus !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }

    if (finalStatus !== 'granted') {
      console.warn('Quyền gửi thông báo bị từ chối!');
      return false;
    }

    return true;
  } catch (error) {
    console.error('Lỗi yêu cầu quyền thông báo:', error);
    return false;
  }
}

// 2. Lên lịch thông báo lúc 10h sáng ngày thanh toán cho 12 tháng tiếp theo
export async function scheduleDebtReminder(debt: Debt): Promise<void> {
  if (Platform.OS === 'web') return;

  try {
    // Trước hết, hủy các thông báo cũ đã lên lịch của khoản nợ này
    await cancelDebtReminder(debt.id);

    // Nếu khoản nợ đã tất toán, không lên lịch nhắc nhở nữa
    if (debt.status === 'paid_off') return;

    // Yêu cầu quyền thông báo trước
    const hasPermission = await requestPermissions();
    if (!hasPermission) return;

    const now = new Date();
    const currentYear = now.getFullYear();
    const currentMonth = now.getMonth();

    // Lên lịch cho 12 tháng tiếp theo
    for (let i = 0; i < 12; i++) {
      // Tính toán tháng và năm tương ứng
      let targetMonth = currentMonth + i;
      let targetYear = currentYear;

      if (targetMonth > 11) {
        targetYear += Math.floor(targetMonth / 12);
        targetMonth = targetMonth % 12;
      }

      // Xác định số ngày trong tháng đích để tránh lỗi ngày vượt quá (e.g. ngày 31 tháng 2)
      const daysInTargetMonth = new Date(targetYear, targetMonth + 1, 0).getDate();
      const adjustedDueDay = Math.min(debt.dueDay, daysInTargetMonth);

      // Tạo đối tượng ngày đến hạn đóng lúc 10:00:00 AM
      const triggerDate = new Date(targetYear, targetMonth, adjustedDueDay, 10, 0, 0, 0);

      // Nếu ngày này đã trôi qua trong quá khứ (e.g. hôm nay là 25 và target là ngày 15 tháng này), bỏ qua
      if (triggerDate.getTime() <= now.getTime()) {
        continue;
      }

      const identifier = `${debt.id}_month_${i}`;

      await Notifications.scheduleNotificationAsync({
        identifier,
        content: {
          title: '🚨 Nhắc nhở thanh toán dư nợ',
          body: `Hôm nay đến hạn thanh toán khoản nợ "${debt.name}". Số tiền thanh toán tối thiểu: ${debt.minPayment.toLocaleString()} ₫.`,
          data: { debtId: debt.id, dueDay: debt.dueDay },
          sound: true,
        },
        trigger: triggerDate,
      });
    }

    console.log(`Đã lên lịch nhắc nhở 10h sáng cho khoản nợ: ${debt.name}`);
  } catch (error) {
    console.error('Lỗi lên lịch thông báo dư nợ:', error);
  }
}

// 3. Hủy lịch nhắc nhở của một khoản nợ cụ thể
export async function cancelDebtReminder(debtId: string): Promise<void> {
  if (Platform.OS === 'web') return;

  try {
    // Hủy tất cả 12 thông báo tháng tương ứng
    const promises = Array.from({ length: 12 }).map((_, i) => {
      const identifier = `${debtId}_month_${i}`;
      return Notifications.cancelScheduledNotificationAsync(identifier);
    });

    await Promise.all(promises);
    console.log(`Đã hủy lịch nhắc nhở của khoản nợ: ${debtId}`);
  } catch (error) {
    console.error('Lỗi hủy thông báo dư nợ:', error);
  }
}
