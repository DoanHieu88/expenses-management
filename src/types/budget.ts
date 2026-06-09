// Trạng thái ngân sách
export type BudgetStatus = 'over_budget' | 'warning' | 'normal';

// Interface cho một mục ngân sách chi tiêu theo tháng
export interface BudgetCategory {
  id: string;
  name: string;           // Tên mục (VD: Tiền nhà, Tiền ăn, Xăng xe)
  maxBudget: number;      // Ngân sách tối đa trong tháng (VND)
  spent: number;          // Số tiền đã chi trong tháng (VND)
  monthYear: string;      // Tháng/năm: YYYY-MM (VD: 2026-05)
  note?: string;
  createdAt: string;      // ISO datetime
  updatedAt: string;      // ISO datetime
}

// Dữ liệu form thêm/sửa
export interface BudgetFormData {
  name: string;
  maxBudget: string;
  spent: string;
  note: string;
}
