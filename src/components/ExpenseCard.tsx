import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Utensils, Car, ShoppingBag, Receipt, Gamepad2, Heart, MoreHorizontal, Trash2 } from 'lucide-react-native';
import { Expense } from '../types/expense';
import { CATEGORY_MAP } from '../constants/categories';
import { Colors } from '../constants/colors';
import { formatMoney } from '../utils/money';
import { formatDate } from '../utils/date';

// Map icon name sang component
const IconMap: Record<string, React.ComponentType<any>> = {
  Utensils,
  Car,
  ShoppingBag,
  Receipt,
  Gamepad2,
  Heart,
  MoreHorizontal,
};

interface ExpenseCardProps {
  expense: Expense;
  onPress?: () => void;
  onDelete?: () => void;
  showDate?: boolean;
}

export default function ExpenseCard({ expense, onPress, onDelete, showDate = false }: ExpenseCardProps) {
  const category = CATEGORY_MAP[expense.category];
  const IconComponent = IconMap[category?.icon] || MoreHorizontal;

  return (
    <TouchableOpacity
      style={styles.container}
      onPress={onPress}
      activeOpacity={0.7}
    >
      {/* Icon danh mục */}
      <View style={[styles.iconWrapper, { backgroundColor: category?.bgColor || '#F3F4F6' }]}>
        <IconComponent size={20} color={category?.color || '#6B7280'} />
      </View>

      {/* Thông tin */}
      <View style={styles.info}>
        <Text style={styles.title} numberOfLines={1}>
          {expense.title}
        </Text>
        <Text style={styles.subtitle}>
          {category?.label || 'Khác'}
          {showDate ? ` • ${formatDate(expense.date)}` : ''}
          {expense.note ? ` • ${expense.note}` : ''}
        </Text>
      </View>

      {/* Số tiền */}
      <View style={styles.amountWrapper}>
        <Text style={styles.amount}>-{formatMoney(expense.amount)}</Text>
      </View>

      {/* Nút xóa */}
      {onDelete && (
        <TouchableOpacity
          style={styles.deleteBtn}
          onPress={(e) => {
            e.stopPropagation();
            onDelete();
          }}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <Trash2 size={16} color={Colors.error} />
        </TouchableOpacity>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRadius: 14,
    marginBottom: 8,
    // Shadow
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 8,
    elevation: 2,
  },
  iconWrapper: {
    width: 44,
    height: 44,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  info: {
    flex: 1,
    marginRight: 8,
  },
  title: {
    fontSize: 15,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: 3,
  },
  subtitle: {
    fontSize: 12,
    color: Colors.textSecondary,
  },
  amountWrapper: {
    marginRight: 4,
  },
  amount: {
    fontSize: 15,
    fontWeight: '700',
    color: Colors.error,
  },
  deleteBtn: {
    padding: 8,
    marginLeft: 4,
  },
});
