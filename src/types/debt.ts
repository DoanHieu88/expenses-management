// Trạng thái khoản nợ
export type DebtStatus = 'active' | 'paid_off';

// Interface cho một khoản dư nợ
export interface Debt {
  id: string;
  name: string;           // Tên khoản nợ
  amount: number;          // Dư nợ hiện tại (VND)
  annualRate: number;      // Lãi suất năm (%, VD: 24 = 24%/năm)
  minPayment: number;      // Thanh toán tối thiểu mỗi tháng (VND)
  dueDay: number;          // Ngày đến hạn mỗi tháng (1-31)
  note?: string;
  status: DebtStatus;
  createdAt: string;       // ISO datetime
  updatedAt: string;       // ISO datetime
}

// Trạng thái đến hạn
export type DueStatus = 'overdue' | 'due_soon' | 'normal';

// Dữ liệu form thêm/sửa
export interface DebtFormData {
  name: string;
  amount: string;
  annualRate: string;
  minPayment: string;
  dueDay: string;
  note: string;
  status: DebtStatus;
}
