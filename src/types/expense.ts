// Các loại danh mục chi tiêu
export type CategoryType =
  | 'food'
  | 'transport'
  | 'shopping'
  | 'bills'
  | 'entertainment'
  | 'health'
  | 'other';

// Interface cho một khoản chi tiêu
export interface Expense {
  id: string;
  title: string;
  amount: number; // Số tiền (VND)
  category: CategoryType;
  date: string; // ISO date string (YYYY-MM-DD)
  note?: string;
  createdAt: string; // ISO datetime string
  updatedAt: string; // ISO datetime string
}

// Dữ liệu form thêm/sửa chi tiêu
export interface ExpenseFormData {
  title: string;
  amount: string; // string để dễ xử lý input
  category: CategoryType;
  date: string;
  note: string;
}
