import React, { useState, useCallback, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  ActivityIndicator,
} from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import {
  Plus,
  CalendarDays,
  CalendarRange,
  Calendar,
  Landmark,
  Wallet,
  AlertTriangle,
  ChevronRight,
} from 'lucide-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useExpenses } from '../../src/hooks/useExpenses';
import { Colors } from '../../src/constants/colors';
import { getTodayTotal, getWeekTotal, getMonthTotal } from '../../src/utils/statistics';
import * as debtStorage from '../../src/services/debtStorage';
import * as budgetStorage from '../../src/services/budgetStorage';
import { requestPermissions } from '../../src/services/notificationService';
import { Debt } from '../../src/types/debt';
import { BudgetCategory } from '../../src/types/budget';
import { formatMoney } from '../../src/utils/money';
import { getDebtDueStatus } from '../../src/utils/debt';
import { getCurrentMonthYear, getSpentPercentage } from '../../src/utils/budget';
import SummaryCard from '../../src/components/SummaryCard';
import ExpenseCard from '../../src/components/ExpenseCard';
import EmptyState from '../../src/components/EmptyState';

export default function HomeScreen() {
  const router = useRouter();
  const { expenses, loading: expensesLoading, refreshing, onRefresh, deleteExpense, reload } = useExpenses();

  // Debt & Budget states
  const [debts, setDebts] = useState<Debt[]>([]);
  const [budgets, setBudgets] = useState<BudgetCategory[]>([]);
  const [extraLoading, setExtraLoading] = useState(true);

  // Yêu cầu quyền thông báo khi mở app lần đầu
  useEffect(() => {
    requestPermissions();
  }, []);

  // Load debts & budgets when screen is focused
  const loadExtraData = useCallback(async () => {
    try {
      const debtData = await debtStorage.getDebts();
      setDebts(debtData);

      const budgetData = await budgetStorage.getBudgetCategories();
      const currentMonth = getCurrentMonthYear();
      const filteredBudgets = budgetData.filter((b) => b.monthYear === currentMonth);
      setBudgets(filteredBudgets);
    } catch (e) {
      console.error('Lỗi tải dữ liệu dư nợ & ngân sách trang chủ:', e);
    } finally {
      setExtraLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      reload();
      loadExtraData();
    }, [reload, loadExtraData])
  );

  const handleRefresh = async () => {
    await onRefresh();
    await loadExtraData();
  };

  const todayTotal = getTodayTotal(expenses);
  const weekTotal = getWeekTotal(expenses);
  const monthTotal = getMonthTotal(expenses);

  // 5 chi tiêu gần đây nhất
  const recentExpenses = expenses.slice(0, 5);

  // Phân tích dư nợ
  const activeDebts = debts.filter((d) => d.status === 'active');
  const totalDebtAmount = activeDebts.reduce((sum, d) => sum + d.amount, 0);
  const overdueOrSoonCount = activeDebts.filter((d) => {
    const dueStatus = getDebtDueStatus(d.dueDay);
    return dueStatus === 'overdue' || dueStatus === 'due_soon';
  }).length;

  // Phân tích ngân sách
  const totalBudgetLimit = budgets.reduce((sum, b) => sum + b.maxBudget, 0);
  const totalBudgetSpent = budgets.reduce((sum, b) => sum + b.spent, 0);
  const overBudgetCategoriesCount = budgets.filter((b) => b.spent > b.maxBudget).length;
  const budgetPercentage = getSpentPercentage(totalBudgetLimit, totalBudgetSpent);

  const isLoading = expensesLoading || extraLoading;

  if (isLoading && !refreshing) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} tintColor={Colors.primary} />
        }
      >
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>Xin chào! 👋</Text>
            <Text style={styles.headerSubtitle}>Quản lý tài chính cá nhân toàn diện</Text>
          </View>
        </View>

        {/* Expense Summary Cards */}
        <View style={styles.summaryRow}>
          <SummaryCard
            label="Hôm nay"
            amount={todayTotal}
            icon={<CalendarDays size={18} color={Colors.primary} />}
            color={Colors.primary}
            bgColor={Colors.primaryBg}
          />
          <View style={{ width: 12 }} />
          <SummaryCard
            label="Tuần này"
            amount={weekTotal}
            icon={<CalendarRange size={18} color="#F59E0B" />}
            color="#F59E0B"
            bgColor="#FFFBEB"
          />
        </View>

        <View style={styles.summaryRowSingle}>
          <SummaryCard
            label="Chi tiêu tháng này"
            amount={monthTotal}
            icon={<Calendar size={18} color="#10B981" />}
            color="#10B981"
            bgColor="#ECFDF5"
          />
        </View>

        {/* Debt & Budget Panel Widgets */}
        <View style={styles.widgetsContainer}>
          {/* Debt Summary Widget */}
          <TouchableOpacity
            style={styles.widgetCard}
            onPress={() => router.push('/(tabs)/debts')}
            activeOpacity={0.9}
          >
            <View style={styles.widgetHeader}>
              <View style={styles.widgetIconTitle}>
                <View style={[styles.widgetIconWrapper, { backgroundColor: '#FEE2E2' }]}>
                  <Landmark size={20} color={Colors.error} />
                </View>
                <Text style={styles.widgetTitle}>Dư nợ hiện tại</Text>
              </View>
              <ChevronRight size={18} color={Colors.textTertiary} />
            </View>
            <View style={styles.widgetBody}>
              <Text style={styles.widgetAmount}>{formatMoney(totalDebtAmount)}</Text>
              <Text style={styles.widgetSubtext}>
                {activeDebts.length > 0
                  ? `Đang có ${activeDebts.length} khoản nợ đang trả`
                  : 'Không có dư nợ đang hoạt động'}
              </Text>
              {overdueOrSoonCount > 0 && (
                <View style={styles.widgetWarningBadge}>
                  <AlertTriangle size={14} color="#EF4444" />
                  <Text style={styles.widgetWarningText}>
                    Có {overdueOrSoonCount} khoản nợ đến hạn hoặc quá hạn!
                  </Text>
                </View>
              )}
            </View>
          </TouchableOpacity>

          {/* Budget Summary Widget */}
          <TouchableOpacity
            style={styles.widgetCard}
            onPress={() => router.push('/(tabs)/budgets')}
            activeOpacity={0.9}
          >
            <View style={styles.widgetHeader}>
              <View style={styles.widgetIconTitle}>
                <View style={[styles.widgetIconWrapper, { backgroundColor: Colors.primaryLight }]}>
                  <Wallet size={20} color={Colors.primary} />
                </View>
                <Text style={styles.widgetTitle}>Ngân sách tháng này</Text>
              </View>
              <ChevronRight size={18} color={Colors.textTertiary} />
            </View>
            <View style={styles.widgetBody}>
              {totalBudgetLimit > 0 ? (
                <>
                  <View style={styles.budgetProgressRow}>
                    <Text style={styles.widgetAmount}>{formatMoney(totalBudgetLimit)}</Text>
                    <Text style={styles.budgetPercentText}>{budgetPercentage.toFixed(0)}%</Text>
                  </View>
                  <View style={styles.progressBarBg}>
                    <View
                      style={[
                        styles.progressBarFill,
                        {
                          width: `${budgetPercentage}%`,
                          backgroundColor:
                            budgetPercentage >= 100
                              ? Colors.error
                              : budgetPercentage >= 80
                              ? '#F59E0B'
                              : Colors.primary,
                        },
                      ]}
                    />
                  </View>
                  <Text style={styles.widgetSubtext}>
                    Đã chi {formatMoney(totalBudgetSpent)} từ ngân sách
                  </Text>
                  {overBudgetCategoriesCount > 0 && (
                    <View style={styles.widgetWarningBadge}>
                      <AlertTriangle size={14} color="#F59E0B" />
                      <Text style={[styles.widgetWarningText, { color: '#B45309' }]}>
                        Có {overBudgetCategoriesCount} danh mục đã chi tiêu vượt hạn mức!
                      </Text>
                    </View>
                  )}
                </>
              ) : (
                <>
                  <Text style={styles.widgetAmount}>Chưa thiết lập</Text>
                  <Text style={styles.widgetSubtext}>
                    Thiết lập ngân sách giúp bạn kiểm soát chi tiêu tốt hơn
                  </Text>
                </>
              )}
            </View>
          </TouchableOpacity>
        </View>

        {/* Chi tiêu gần đây */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Chi tiêu gần đây</Text>
          {expenses.length > 5 && (
            <TouchableOpacity onPress={() => router.push('/(tabs)/expenses')}>
              <Text style={styles.seeAll}>Xem tất cả</Text>
            </TouchableOpacity>
          )}
        </View>

        {recentExpenses.length === 0 ? (
          <EmptyState
            title="Chưa có chi tiêu"
            message="Nhấn nút + bên dưới để thêm khoản chi tiêu đầu tiên"
          />
        ) : (
          recentExpenses.map((expense) => (
            <ExpenseCard
              key={expense.id}
              expense={expense}
              showDate
              onPress={() =>
                router.push({
                  pathname: '/expense-form',
                  params: { id: expense.id },
                })
              }
              onDelete={() => deleteExpense(expense.id)}
            />
          ))
        )}

        {/* Spacing cho FAB */}
        <View style={{ height: 80 }} />
      </ScrollView>

      {/* Floating Action Button */}
      <TouchableOpacity
        style={styles.fab}
        onPress={() => router.push('/expense-form')}
        activeOpacity={0.85}
      >
        <Plus size={28} color="#FFFFFF" strokeWidth={2.5} />
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  container: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Colors.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
    marginBottom: 24,
  },
  greeting: {
    fontSize: 26,
    fontWeight: '800',
    color: Colors.text,
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 14,
    color: Colors.textSecondary,
  },
  summaryRow: {
    flexDirection: 'row',
    marginBottom: 12,
  },
  summaryRowSingle: {
    marginBottom: 20,
  },
  widgetsContainer: {
    flexDirection: 'column',
    gap: 16,
    marginBottom: 28,
  },
  widgetCard: {
    backgroundColor: Colors.surface,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: Colors.border,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.03,
    shadowRadius: 6,
    elevation: 2,
  },
  widgetHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  widgetIconTitle: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  widgetIconWrapper: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  widgetTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.textSecondary,
  },
  widgetBody: {
    flexDirection: 'column',
  },
  widgetAmount: {
    fontSize: 20,
    fontWeight: '800',
    color: Colors.text,
    marginBottom: 4,
  },
  widgetSubtext: {
    fontSize: 12,
    color: Colors.textTertiary,
    fontWeight: '500',
  },
  widgetWarningBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF1F2', // light red
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 6,
    marginTop: 10,
    gap: 6,
  },
  widgetWarningText: {
    fontSize: 11,
    fontWeight: '600',
    color: Colors.error,
    flex: 1,
  },
  budgetProgressRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    marginBottom: 4,
  },
  budgetPercentText: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.textSecondary,
  },
  progressBarBg: {
    height: 6,
    backgroundColor: Colors.border,
    borderRadius: 3,
    marginBottom: 8,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 3,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.text,
  },
  seeAll: {
    fontSize: 14,
    color: Colors.primary,
    fontWeight: '600',
  },
  fab: {
    position: 'absolute',
    bottom: 24,
    right: 24,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: Colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    // Shadow
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 12,
    elevation: 8,
  },
});
