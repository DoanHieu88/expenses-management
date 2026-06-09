import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Landmark, Trash2, Pencil, AlertTriangle, CheckCircle } from 'lucide-react-native';
import { Debt } from '../types/debt';
import { Colors } from '../constants/colors';
import { formatMoney } from '../utils/money';
import {
  calcMonthlyRate,
  calcMonthlyInterest,
  getDebtDueStatus,
  getDueStatusText,
  getDueStatusColor,
  getDaysUntilDue,
} from '../utils/debt';

interface DebtCardProps {
  debt: Debt;
  onPress?: () => void;
  onDelete?: () => void;
}

export default function DebtCard({ debt, onPress, onDelete }: DebtCardProps) {
  const monthlyRate = calcMonthlyRate(debt.annualRate);
  const monthlyInterest = calcMonthlyInterest(debt.amount, debt.annualRate);
  const dueStatus = debt.status === 'active' ? getDebtDueStatus(debt.dueDay) : 'normal';
  const daysLeft = getDaysUntilDue(debt.dueDay);
  const isPaidOff = debt.status === 'paid_off';

  return (
    <TouchableOpacity
      style={[styles.container, isPaidOff && styles.containerPaidOff]}
      onPress={onPress}
      activeOpacity={0.7}
    >
      {/* Header: Icon + Name + Status Badge */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <View style={[styles.iconWrapper, isPaidOff && styles.iconWrapperPaidOff]}>
            <Landmark size={20} color={isPaidOff ? Colors.success : Colors.primary} />
          </View>
          <View style={styles.nameWrapper}>
            <Text style={[styles.name, isPaidOff && styles.namePaidOff]} numberOfLines={1}>
              {debt.name}
            </Text>
            {isPaidOff ? (
              <View style={styles.paidOffBadge}>
                <CheckCircle size={12} color={Colors.success} />
                <Text style={styles.paidOffText}>Đã tất toán</Text>
              </View>
            ) : dueStatus !== 'normal' ? (
              <View
                style={[
                  styles.dueBadge,
                  { backgroundColor: getDueStatusColor(dueStatus) + '15' },
                ]}
              >
                <AlertTriangle size={12} color={getDueStatusColor(dueStatus)} />
                <Text style={[styles.dueText, { color: getDueStatusColor(dueStatus) }]}>
                  {getDueStatusText(dueStatus)}
                </Text>
              </View>
            ) : (
              <Text style={styles.dueNormal}>Còn {daysLeft} ngày đến hạn</Text>
            )}
          </View>
        </View>

        {/* Actions */}
        <View style={styles.actions}>
          {onDelete && (
            <TouchableOpacity
              style={styles.actionBtn}
              onPress={(e) => {
                e.stopPropagation();
                onDelete();
              }}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
              <Trash2 size={16} color={Colors.error} />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Dư nợ hiện tại */}
      <View style={styles.amountRow}>
        <Text style={styles.amountLabel}>Dư nợ hiện tại</Text>
        <Text style={[styles.amountValue, isPaidOff && styles.amountPaidOff]}>
          {formatMoney(debt.amount)}
        </Text>
      </View>

      {/* Thông tin chi tiết */}
      <View style={styles.detailsGrid}>
        <View style={styles.detailItem}>
          <Text style={styles.detailLabel}>Lãi suất năm</Text>
          <Text style={styles.detailValue}>{debt.annualRate}%</Text>
        </View>
        <View style={styles.detailItem}>
          <Text style={styles.detailLabel}>Lãi suất tháng</Text>
          <Text style={styles.detailValue}>{monthlyRate.toFixed(2)}%</Text>
        </View>
        <View style={styles.detailItem}>
          <Text style={styles.detailLabel}>Lãi/tháng</Text>
          <Text style={[styles.detailValue, { color: Colors.error }]}>
            {formatMoney(Math.round(monthlyInterest))}
          </Text>
        </View>
        <View style={styles.detailItem}>
          <Text style={styles.detailLabel}>TT tối thiểu</Text>
          <Text style={styles.detailValue}>{formatMoney(debt.minPayment)}</Text>
        </View>
      </View>

      {/* Ngày đến hạn */}
      <View style={styles.dueRow}>
        <Text style={styles.dueLabel}>Ngày đến hạn hàng tháng:</Text>
        <Text style={styles.dueDayValue}>Ngày {debt.dueDay}</Text>
      </View>

      {/* Ghi chú */}
      {debt.note ? (
        <Text style={styles.note} numberOfLines={2}>
          📝 {debt.note}
        </Text>
      ) : null}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.surface,
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 8,
    elevation: 2,
  },
  containerPaidOff: {
    opacity: 0.7,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 14,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  iconWrapper: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: Colors.primaryBg,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  iconWrapperPaidOff: {
    backgroundColor: Colors.successBg,
  },
  nameWrapper: {
    flex: 1,
  },
  name: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.text,
    marginBottom: 4,
  },
  namePaidOff: {
    textDecorationLine: 'line-through',
    color: Colors.textSecondary,
  },
  actions: {
    flexDirection: 'row',
    gap: 4,
  },
  actionBtn: {
    padding: 6,
  },
  // Badge cảnh báo
  dueBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12,
    alignSelf: 'flex-start',
    gap: 4,
  },
  dueText: {
    fontSize: 11,
    fontWeight: '700',
  },
  dueNormal: {
    fontSize: 12,
    color: Colors.textSecondary,
  },
  paidOffBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  paidOffText: {
    fontSize: 12,
    color: Colors.success,
    fontWeight: '600',
  },
  // Dư nợ
  amountRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: Colors.surfaceSecondary,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    marginBottom: 12,
  },
  amountLabel: {
    fontSize: 13,
    color: Colors.textSecondary,
    fontWeight: '500',
  },
  amountValue: {
    fontSize: 18,
    fontWeight: '800',
    color: Colors.error,
  },
  amountPaidOff: {
    color: Colors.success,
    textDecorationLine: 'line-through',
  },
  // Chi tiết
  detailsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 10,
  },
  detailItem: {
    width: '47%',
    backgroundColor: Colors.background,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  detailLabel: {
    fontSize: 11,
    color: Colors.textTertiary,
    marginBottom: 2,
  },
  detailValue: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.text,
  },
  // Ngày đến hạn
  dueRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: Colors.borderLight,
  },
  dueLabel: {
    fontSize: 12,
    color: Colors.textSecondary,
  },
  dueDayValue: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.primary,
  },
  note: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 8,
    fontStyle: 'italic',
  },
});
