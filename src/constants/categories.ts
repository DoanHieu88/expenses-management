import { CategoryType } from '../types/expense';

export interface CategoryInfo {
  id: CategoryType;
  label: string;
  icon: string; // Tên icon từ lucide-react-native
  color: string;
  bgColor: string; // Màu nền nhạt cho badge
}

// Danh mục mặc định
export const CATEGORIES: CategoryInfo[] = [
  {
    id: 'food',
    label: 'Ăn uống',
    icon: 'Utensils',
    color: '#F97316',
    bgColor: '#FFF7ED',
  },
  {
    id: 'transport',
    label: 'Di chuyển',
    icon: 'Car',
    color: '#3B82F6',
    bgColor: '#EFF6FF',
  },
  {
    id: 'shopping',
    label: 'Mua sắm',
    icon: 'ShoppingBag',
    color: '#EC4899',
    bgColor: '#FDF2F8',
  },
  {
    id: 'bills',
    label: 'Hóa đơn',
    icon: 'Receipt',
    color: '#8B5CF6',
    bgColor: '#F5F3FF',
  },
  {
    id: 'entertainment',
    label: 'Giải trí',
    icon: 'Gamepad2',
    color: '#10B981',
    bgColor: '#ECFDF5',
  },
  {
    id: 'health',
    label: 'Sức khỏe',
    icon: 'Heart',
    color: '#EF4444',
    bgColor: '#FEF2F2',
  },
  {
    id: 'other',
    label: 'Khác',
    icon: 'MoreHorizontal',
    color: '#6B7280',
    bgColor: '#F9FAFB',
  },
];

// Map nhanh từ id sang CategoryInfo
export const CATEGORY_MAP: Record<CategoryType, CategoryInfo> = CATEGORIES.reduce(
  (acc, cat) => {
    acc[cat.id] = cat;
    return acc;
  },
  {} as Record<CategoryType, CategoryInfo>
);
