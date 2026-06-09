// Format số tiền theo VND: 120.000 ₫
export function formatMoney(amount: number): string {
  if (amount === 0) return '0 ₫';

  // Dùng toLocaleString để format theo chuẩn
  const formatted = Math.abs(amount)
    .toFixed(0)
    .replace(/\B(?=(\d{3})+(?!\d))/g, '.');

  return amount < 0 ? `-${formatted} ₫` : `${formatted} ₫`;
}

// Format số tiền rút gọn cho biểu đồ: 120K, 1.2M
export function formatMoneyShort(amount: number): string {
  if (amount >= 1_000_000) {
    return `${(amount / 1_000_000).toFixed(1)}M`;
  }
  if (amount >= 1_000) {
    return `${(amount / 1_000).toFixed(0)}K`;
  }
  return amount.toString();
}

// Parse chuỗi số tiền thành number (bỏ dấu chấm phân cách)
export function parseMoney(text: string): number {
  const cleaned = text.replace(/[.\s₫]/g, '');
  const num = parseInt(cleaned, 10);
  return isNaN(num) ? 0 : num;
}

// Format input số tiền khi đang nhập (thêm dấu chấm phân cách)
export function formatMoneyInput(text: string): string {
  // Chỉ giữ lại số
  const digits = text.replace(/\D/g, '');
  if (!digits) return '';

  // Thêm dấu chấm phân cách hàng nghìn
  return digits.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}
