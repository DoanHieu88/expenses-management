import { Debt, DueStatus } from '../types/debt';

// Tính lãi suất tháng từ lãi suất năm
export function calcMonthlyRate(annualRate: number): number {
  return annualRate / 12;
}

// Tính số tiền lãi mỗi tháng
export function calcMonthlyInterest(amount: number, annualRate: number): number {
  return (amount * annualRate) / 100 / 12;
}

// Lấy ngày đến hạn tiếp theo (trong tháng hiện tại hoặc tháng sau)
export function getNextDueDate(dueDay: number): Date {
  const now = new Date();
  const currentDay = now.getDate();
  const year = now.getFullYear();
  const month = now.getMonth();

  // Đảm bảo dueDay hợp lệ cho tháng hiện tại
  const daysInCurrentMonth = new Date(year, month + 1, 0).getDate();
  const adjustedDueDay = Math.min(dueDay, daysInCurrentMonth);

  if (currentDay <= adjustedDueDay) {
    // Đến hạn trong tháng này
    return new Date(year, month, adjustedDueDay);
  } else {
    // Đã qua hạn tháng này -> lấy tháng sau
    const daysInNextMonth = new Date(year, month + 2, 0).getDate();
    const nextDueDay = Math.min(dueDay, daysInNextMonth);
    return new Date(year, month + 1, nextDueDay);
  }
}

// Tính số ngày còn lại đến hạn
export function getDaysUntilDue(dueDay: number): number {
  const now = new Date();
  now.setHours(0, 0, 0, 0);

  const currentDay = now.getDate();
  const year = now.getFullYear();
  const month = now.getMonth();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const adjustedDueDay = Math.min(dueDay, daysInMonth);

  if (currentDay <= adjustedDueDay) {
    return adjustedDueDay - currentDay;
  } else {
    // Đã qua ngày đến hạn trong tháng này
    // Tính đến ngày đến hạn tháng sau
    const daysLeft = daysInMonth - currentDay;
    const daysInNextMonth = new Date(year, month + 2, 0).getDate();
    const nextDueDay = Math.min(dueDay, daysInNextMonth);
    return daysLeft + nextDueDay;
  }
}

// Kiểm tra trạng thái đến hạn
export function getDebtDueStatus(dueDay: number): DueStatus {
  const now = new Date();
  const currentDay = now.getDate();
  const year = now.getFullYear();
  const month = now.getMonth();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const adjustedDueDay = Math.min(dueDay, daysInMonth);

  // Đã quá hạn: ngày hiện tại > ngày đến hạn
  if (currentDay > adjustedDueDay) {
    return 'overdue';
  }

  // Sắp đến hạn: còn ≤ 3 ngày
  const daysLeft = adjustedDueDay - currentDay;
  if (daysLeft <= 3) {
    return 'due_soon';
  }

  return 'normal';
}

// Lấy text cảnh báo theo trạng thái
export function getDueStatusText(status: DueStatus): string {
  switch (status) {
    case 'overdue':
      return 'Đã quá hạn';
    case 'due_soon':
      return 'Sắp đến hạn thanh toán';
    case 'normal':
      return '';
  }
}

// Lấy color theo trạng thái
export function getDueStatusColor(status: DueStatus): string {
  switch (status) {
    case 'overdue':
      return '#EF4444';
    case 'due_soon':
      return '#F59E0B';
    case 'normal':
      return '#10B981';
  }
}

// Chuẩn bị data cho local notification (sẵn sàng tích hợp expo-notifications)
export function prepareDebtReminder(debt: Debt) {
  const daysLeft = getDaysUntilDue(debt.dueDay);
  const dueStatus = getDebtDueStatus(debt.dueDay);

  return {
    title: `Nhắc nhở thanh toán: ${debt.name}`,
    body:
      dueStatus === 'overdue'
        ? `Khoản nợ "${debt.name}" đã quá hạn thanh toán!`
        : `Khoản nợ "${debt.name}" sẽ đến hạn trong ${daysLeft} ngày. Thanh toán tối thiểu: ${debt.minPayment.toLocaleString()} ₫`,
    data: { debtId: debt.id, dueDay: debt.dueDay },
    // Khi tích hợp expo-notifications, dùng trigger:
    // trigger: { date: getNextDueDate(debt.dueDay - 3) } // nhắc trước 3 ngày
  };
}

// Tổng dư nợ
export function getTotalDebt(debts: Debt[]): number {
  return debts
    .filter((d) => d.status === 'active')
    .reduce((sum, d) => sum + d.amount, 0);
}

// Số khoản nợ sắp đến hạn hoặc quá hạn
export function getUrgentDebtsCount(debts: Debt[]): number {
  return debts.filter((d) => {
    if (d.status !== 'active') return false;
    const status = getDebtDueStatus(d.dueDay);
    return status === 'overdue' || status === 'due_soon';
  }).length;
}
