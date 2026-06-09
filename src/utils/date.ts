import { Expense } from '../types/expense';

// Tên các ngày trong tuần tiếng Việt
const DAY_NAMES = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
const FULL_DAY_NAMES = ['Chủ nhật', 'Thứ hai', 'Thứ ba', 'Thứ tư', 'Thứ năm', 'Thứ sáu', 'Thứ bảy'];
const MONTH_NAMES = [
  'Tháng 1', 'Tháng 2', 'Tháng 3', 'Tháng 4', 'Tháng 5', 'Tháng 6',
  'Tháng 7', 'Tháng 8', 'Tháng 9', 'Tháng 10', 'Tháng 11', 'Tháng 12',
];

// Format ngày theo kiểu Việt Nam: DD/MM/YYYY
export function formatDate(dateStr: string): string {
  const date = new Date(dateStr);
  const day = date.getDate().toString().padStart(2, '0');
  const month = (date.getMonth() + 1).toString().padStart(2, '0');
  const year = date.getFullYear();
  return `${day}/${month}/${year}`;
}

// Format ngày có tên thứ: "Thứ hai, 01/05/2026"
export function formatDateWithDay(dateStr: string): string {
  const date = new Date(dateStr);
  const dayName = FULL_DAY_NAMES[date.getDay()];
  return `${dayName}, ${formatDate(dateStr)}`;
}

// Format ngày ngắn cho header group: "01/05 - Thứ hai"
export function formatDateShort(dateStr: string): string {
  const date = new Date(dateStr);
  const day = date.getDate().toString().padStart(2, '0');
  const month = (date.getMonth() + 1).toString().padStart(2, '0');
  const dayName = FULL_DAY_NAMES[date.getDay()];
  return `${day}/${month} - ${dayName}`;
}

// Lấy ngày hôm nay dạng YYYY-MM-DD
export function getToday(): string {
  return toDateString(new Date());
}

// Convert Date sang YYYY-MM-DD
export function toDateString(date: Date): string {
  const year = date.getFullYear();
  const month = (date.getMonth() + 1).toString().padStart(2, '0');
  const day = date.getDate().toString().padStart(2, '0');
  return `${year}-${month}-${day}`;
}

// Lấy đầu tuần (thứ hai)
export function getStartOfWeek(date: Date = new Date()): Date {
  const d = new Date(date);
  const day = d.getDay();
  const diff = d.getDate() - day + (day === 0 ? -6 : 1); // Thứ hai là ngày đầu tuần
  d.setDate(diff);
  d.setHours(0, 0, 0, 0);
  return d;
}

// Lấy cuối tuần (chủ nhật)
export function getEndOfWeek(date: Date = new Date()): Date {
  const start = getStartOfWeek(date);
  const end = new Date(start);
  end.setDate(start.getDate() + 6);
  end.setHours(23, 59, 59, 999);
  return end;
}

// Lấy đầu tháng
export function getStartOfMonth(date: Date = new Date()): Date {
  return new Date(date.getFullYear(), date.getMonth(), 1);
}

// Lấy cuối tháng
export function getEndOfMonth(date: Date = new Date()): Date {
  return new Date(date.getFullYear(), date.getMonth() + 1, 0, 23, 59, 59, 999);
}

// Kiểm tra ngày có phải hôm nay không
export function isToday(dateStr: string): boolean {
  return dateStr === getToday();
}

// Kiểm tra ngày có trong tuần hiện tại không
export function isThisWeek(dateStr: string): boolean {
  const date = new Date(dateStr);
  const start = getStartOfWeek();
  const end = getEndOfWeek();
  return date >= start && date <= end;
}

// Kiểm tra ngày có trong tháng hiện tại không
export function isThisMonth(dateStr: string): boolean {
  const date = new Date(dateStr);
  const now = new Date();
  return date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear();
}

// Nhóm expenses theo ngày
export interface ExpenseGroup {
  date: string;
  dateLabel: string;
  total: number;
  expenses: Expense[];
}

export function groupExpensesByDate(expenses: Expense[]): ExpenseGroup[] {
  const groups: Record<string, Expense[]> = {};

  // Sắp xếp theo ngày giảm dần
  const sorted = [...expenses].sort((a, b) => b.date.localeCompare(a.date));

  sorted.forEach((expense) => {
    if (!groups[expense.date]) {
      groups[expense.date] = [];
    }
    groups[expense.date].push(expense);
  });

  return Object.entries(groups).map(([date, exps]) => ({
    date,
    dateLabel: isToday(date) ? `Hôm nay - ${formatDateShort(date)}` : formatDateShort(date),
    total: exps.reduce((sum, e) => sum + e.amount, 0),
    expenses: exps,
  }));
}

// Lấy tên ngày ngắn cho biểu đồ
export function getShortDayName(date: Date): string {
  return DAY_NAMES[date.getDay()];
}

// Lấy tên tháng
export function getMonthName(month: number): string {
  return MONTH_NAMES[month];
}

// Format ngày cho date picker display
export function formatDateForDisplay(dateStr: string): string {
  if (isToday(dateStr)) {
    return 'Hôm nay';
  }
  return formatDateWithDay(dateStr);
}
