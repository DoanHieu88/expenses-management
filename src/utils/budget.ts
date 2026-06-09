import { BudgetCategory, BudgetStatus } from '../types/budget';

// Lấy tháng/năm hiện tại: YYYY-MM
export function getCurrentMonthYear(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = (now.getMonth() + 1).toString().padStart(2, '0');
  return `${year}-${month}`;
}

// Format monthYear cho hiển thị: "Tháng 5/2026"
export function formatMonthYear(monthYear: string): string {
  const [year, month] = monthYear.split('-');
  return `Tháng ${parseInt(month)}/${year}`;
}

// Tính số tiền còn lại
export function getRemainingBudget(maxBudget: number, spent: number): number {
  return maxBudget - spent;
}

// Kiểm tra trạng thái ngân sách
export function getBudgetStatus(maxBudget: number, spent: number): BudgetStatus {
  if (spent > maxBudget) return 'over_budget';
  if (spent >= maxBudget * 0.8) return 'warning';
  return 'normal';
}

// Lấy text trạng thái ngân sách
export function getBudgetStatusText(
  maxBudget: number,
  spent: number
): string {
  const remaining = getRemainingBudget(maxBudget, spent);
  if (remaining < 0) {
    return `Vượt ${Math.abs(remaining).toLocaleString()} ₫`;
  }
  return `Còn lại: ${remaining.toLocaleString()} ₫`;
}

// Lấy color theo trạng thái
export function getBudgetStatusColor(status: BudgetStatus): string {
  switch (status) {
    case 'over_budget':
      return '#EF4444';
    case 'warning':
      return '#F59E0B';
    case 'normal':
      return '#10B981';
  }
}

// Tính phần trăm đã chi
export function getSpentPercentage(maxBudget: number, spent: number): number {
  if (maxBudget <= 0) return 0;
  return Math.min((spent / maxBudget) * 100, 100);
}

// Tổng ngân sách tháng hiện tại
export function getTotalBudget(categories: BudgetCategory[]): number {
  const current = getCurrentMonthYear();
  return categories
    .filter((c) => c.monthYear === current)
    .reduce((sum, c) => sum + c.maxBudget, 0);
}

// Tổng đã chi tháng hiện tại
export function getTotalSpent(categories: BudgetCategory[]): number {
  const current = getCurrentMonthYear();
  return categories
    .filter((c) => c.monthYear === current)
    .reduce((sum, c) => sum + c.spent, 0);
}

// Tổng còn lại tháng hiện tại
export function getTotalRemaining(categories: BudgetCategory[]): number {
  return getTotalBudget(categories) - getTotalSpent(categories);
}

// Số mục vượt ngân sách
export function getOverBudgetCount(categories: BudgetCategory[]): number {
  const current = getCurrentMonthYear();
  return categories.filter(
    (c) => c.monthYear === current && c.spent > c.maxBudget
  ).length;
}
