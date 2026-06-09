import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Wallet, Trash2, AlertTriangle } from 'lucide-react-native';
import { BudgetCategory } from '../types/budget';
import { Colors } from '../constants/colors';
import { formatMoney } from '../utils/money';
import {
  getBudgetStatus,
  getBudgetStatusColor,
  getRemainingBudget,
  getSpentPercentage,
} from '../utils/budget';

interface BudgetCardProps {
  category: BudgetCategory;
  onPress?: () => void;
  onDelete?: () => void;
}

export default function BudgetCard({ category, onPress, onDelete }: BudgetCardProps) {
  const status = getBudgetStatus(category.maxBudget, category.spent);
  const statusColor = getBudgetStatusColor(status);
  const remaining = getRemainingBudget(category.maxBudget, category.spent);
  const percentage = getSpentPercentage(category.maxBudget, category.spent);
  const isOver = status === 'over_budget';

  return (
    <TouchableOpacity
      style={styles.container}
      onPress={onPress}
      activeOpacity={0.7}
    >
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <View style={[styles.iconWrapper, { backgroundColor: statusColor + '15' }]}>
            <Wallet size={20} color={statusColor} />
          </View>
          <View style={styles.nameWrapper}>
            <Text style={styles.name} numberOfLines={1}>
              {category.name}
            </Text>
            {/* Status badge */}
            {isOver ? (
              <View style={[styles.statusBadge, { backgroundColor: Colors.errorBg }]}>
                <AlertTriangle size={11} color={Colors.error} />
                <Text style={[styles.statusText, { color: Colors.error }]}>
                  Vượt {formatMoney(Math.abs(remaining))}
                </Text>
              </View>
            ) : (
              <Text style={[styles.remainingText, { color: statusColor }]}>
                Còn lại: {formatMoney(remaining)}
              </Text>
            )}
          </View>
        </View>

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

      {/* Progress bar */}
      <View style={styles.progressSection}>
        <View style={styles.progressLabels}>
          <Text style={styles.spentLabel}>
            Đã chi: <Text style={styles.spentValue}>{formatMoney(category.spent)}</Text>
          </Text>
          <Text style={styles.budgetLabel}>
            / {formatMoney(category.maxBudget)}
          </Text>
        </View>
        <View style={styles.progressBarBg}>
          <View
            style={[
              styles.progressBar,
              {
                width: `${Math.min(percentage, 100)}%`,
                backgroundColor: statusColor,
              },
            ]}
          />
        </View>
        <Text style={[styles.percentageText, { color: statusColor }]}>
          {isOver
            ? `${((category.spent / category.maxBudget) * 100).toFixed(0)}%`
            : `${percentage.toFixed(0)}%`}
        </Text>
      </View>

      {/* Ghi chú */}
      {category.note ? (
        <Text style={styles.note} numberOfLines={1}>
          📝 {category.note}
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
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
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
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12,
    alignSelf: 'flex-start',
    gap: 4,
  },
  statusText: {
    fontSize: 11,
    fontWeight: '700',
  },
  remainingText: {
    fontSize: 13,
    fontWeight: '600',
  },
  actionBtn: {
    padding: 6,
  },
  // Progress
  progressSection: {
    gap: 6,
  },
  progressLabels: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  spentLabel: {
    fontSize: 13,
    color: Colors.textSecondary,
  },
  spentValue: {
    fontWeight: '700',
    color: Colors.text,
  },
  budgetLabel: {
    fontSize: 13,
    color: Colors.textTertiary,
    marginLeft: 2,
  },
  progressBarBg: {
    height: 8,
    backgroundColor: Colors.surfaceSecondary,
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressBar: {
    height: 8,
    borderRadius: 4,
  },
  percentageText: {
    fontSize: 12,
    fontWeight: '700',
    textAlign: 'right',
  },
  note: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 10,
    fontStyle: 'italic',
  },
});
