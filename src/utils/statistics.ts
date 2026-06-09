import { Expense, CategoryType } from '../types/expense';
import { isToday, isThisWeek, isThisMonth, getStartOfWeek, getShortDayName, toDateString } from './date';
import { CATEGORY_MAP } from '../constants/categories';

// Tổng chi tiêu hôm nay
export function getTodayTotal(expenses: Expense[]): number {
  return expenses
    .filter((e) => isToday(e.date))
    .reduce((sum, e) => sum + e.amount, 0);
}

// Tổng chi tiêu tuần này
export function getWeekTotal(expenses: Expense[]): number {
  return expenses
    .filter((e) => isThisWeek(e.date))
    .reduce((sum, e) => sum + e.amount, 0);
}

// Tổng chi tiêu tháng này
export function getMonthTotal(expenses: Expense[]): number {
  return expenses
    .filter((e) => isThisMonth(e.date))
    .reduce((sum, e) => sum + e.amount, 0);
}

// Tổng chi theo từng danh mục (cho tháng hiện tại)
export interface CategoryStat {
  category: CategoryType;
  label: string;
  color: string;
  total: number;
  percentage: number; // phần trăm so với tổng
  count: number; // số lượng giao dịch
}

export function getCategoryStats(expenses: Expense[], filterMonth = true): CategoryStat[] {
  const filtered = filterMonth ? expenses.filter((e) => isThisMonth(e.date)) : expenses;
  const totalAll = filtered.reduce((sum, e) => sum + e.amount, 0);

  // Tính tổng theo từng danh mục
  const categoryTotals: Record<CategoryType, { total: number; count: number }> = {} as any;

  filtered.forEach((e) => {
    if (!categoryTotals[e.category]) {
      categoryTotals[e.category] = { total: 0, count: 0 };
    }
    categoryTotals[e.category].total += e.amount;
    categoryTotals[e.category].count += 1;
  });

  // Convert sang mảng và sắp xếp giảm dần theo tổng
  return Object.entries(categoryTotals)
    .map(([cat, data]) => ({
      category: cat as CategoryType,
      label: CATEGORY_MAP[cat as CategoryType]?.label || cat,
      color: CATEGORY_MAP[cat as CategoryType]?.color || '#6B7280',
      total: data.total,
      percentage: totalAll > 0 ? (data.total / totalAll) * 100 : 0,
      count: data.count,
    }))
    .sort((a, b) => b.total - a.total);
}

// Dữ liệu biểu đồ theo ngày trong tuần
export interface DailyChartData {
  label: string; // T2, T3, ...
  value: number;
  date: string;
}

export function getWeeklyChartData(expenses: Expense[]): DailyChartData[] {
  const startOfWeek = getStartOfWeek();
  const data: DailyChartData[] = [];

  for (let i = 0; i < 7; i++) {
    const date = new Date(startOfWeek);
    date.setDate(startOfWeek.getDate() + i);
    const dateStr = toDateString(date);

    const dayTotal = expenses
      .filter((e) => e.date === dateStr)
      .reduce((sum, e) => sum + e.amount, 0);

    data.push({
      label: getShortDayName(date),
      value: dayTotal,
      date: dateStr,
    });
  }

  return data;
}

// Tổng chi theo từng ngày trong tháng
export function getMonthlyDailyData(expenses: Expense[]): DailyChartData[] {
  const now = new Date();
  const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
  const data: DailyChartData[] = [];

  for (let day = 1; day <= daysInMonth; day++) {
    const date = new Date(now.getFullYear(), now.getMonth(), day);
    const dateStr = toDateString(date);

    const dayTotal = expenses
      .filter((e) => e.date === dateStr)
      .reduce((sum, e) => sum + e.amount, 0);

    data.push({
      label: day.toString(),
      value: dayTotal,
      date: dateStr,
    });
  }

  return data;
}
