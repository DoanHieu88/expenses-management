import React, { useCallback, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import { Plus, Wallet, ArrowUpRight, ArrowDownRight } from 'lucide-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useBudgets } from '../../src/hooks/useBudgets';
import { Colors } from '../../src/constants/colors';
import { formatMoney } from '../../src/utils/money';
import { getRemainingBudget } from '../../src/utils/budget';
import BudgetCard from '../../src/components/BudgetCard';
import EmptyState from '../../src/components/EmptyState';

export default function BudgetsScreen() {
  const router = useRouter();
  const { categories, loading, refreshing, onRefresh, deleteCategory, reload } = useBudgets();

  useFocusEffect(
    useCallback(() => {
      reload();
    }, [reload])
  );

  const handleDelete = (id: string, name: string) => {
    Alert.alert(
      'Xóa ngân sách',
      `Bạn có chắc muốn xóa ngân sách cho mục "${name}"? Việc này sẽ không xóa các khoản chi tiêu thực tế thuộc mục này.`,
      [
        { text: 'Hủy', style: 'cancel' },
        {
          text: 'Xóa',
          style: 'destructive',
          onPress: () => deleteCategory(id),
        },
      ]
    );
  };

  // Tính các tổng số
  const totals = useMemo(() => {
    let limit = 0;
    let spent = 0;
    categories.forEach((c) => {
      limit += c.maxBudget;
      spent += c.spent;
    });
    return {
      limit,
      spent,
      remaining: limit - spent,
    };
  }, [categories]);

  // Lấy nhãn tháng hiện tại (VD: "05/2026")
  const currentMonthYearLabel = useMemo(() => {
    const now = new Date();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    return `${month}/${now.getFullYear()}`;
  }, []);

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Ngân sách tháng</Text>
          <View style={styles.monthBadge}>
            <Text style={styles.monthBadgeText}>{currentMonthYearLabel}</Text>
          </View>
        </View>

        {/* Dashboard Card */}
        <View style={styles.dashboardCard}>
          <View style={styles.dashboardTop}>
            <View>
              <Text style={styles.dashboardLabel}>Tổng ngân sách đã thiết lập</Text>
              <Text style={styles.dashboardAmount}>{formatMoney(totals.limit)}</Text>
            </View>
            <View style={styles.walletIconContainer}>
              <Wallet size={20} color={Colors.primary} />
            </View>
          </View>

          <View style={styles.divider} />

          <View style={styles.dashboardBottom}>
            <View style={styles.dashboardSubItem}>
              <View style={styles.subIconContainerSpent}>
                <ArrowUpRight size={16} color={Colors.error} />
              </View>
              <View>
                <Text style={styles.subLabel}>Đã chi tiêu</Text>
                <Text style={styles.subAmount}>{formatMoney(totals.spent)}</Text>
              </View>
            </View>

            <View style={styles.dashboardSubItem}>
              <View style={[
                styles.subIconContainerRemaining,
                totals.remaining < 0 && styles.subIconContainerSpent
              ]}>
                <ArrowDownRight size={16} color={totals.remaining >= 0 ? Colors.success : Colors.error} />
              </View>
              <View>
                <Text style={styles.subLabel}>Còn lại</Text>
                <Text style={[
                  styles.subAmount,
                  totals.remaining < 0 && styles.subAmountOver
                ]}>
                  {formatMoney(totals.remaining)}
                </Text>
              </View>
            </View>
          </View>
        </View>

        {/* Danh sách ngân sách */}
        {categories.length === 0 ? (
          <EmptyState
            title="Chưa thiết lập ngân sách"
            message="Hãy nhấn nút + để thêm và kiểm soát ngân sách chi tiêu cho từng danh mục trong tháng này."
          />
        ) : (
          <FlatList
            data={categories}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <BudgetCard
                category={item}
                onPress={() =>
                  router.push({
                    pathname: '/budget-form',
                    params: { id: item.id },
                  })
                }
                onDelete={() => handleDelete(item.id, item.name)}
              />
            )}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={onRefresh}
                tintColor={Colors.primary}
              />
            }
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.listContent}
            ListFooterComponent={<View style={{ height: 80 }} />}
          />
        )}

        {/* FAB */}
        <TouchableOpacity
          style={styles.fab}
          onPress={() => router.push('/budget-form')}
          activeOpacity={0.85}
        >
          <Plus size={28} color="#FFFFFF" strokeWidth={2.5} />
        </TouchableOpacity>
      </View>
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
    paddingHorizontal: 20,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Colors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 8,
    marginBottom: 16,
  },
  headerTitle: {
    fontSize: 26,
    fontWeight: '800',
    color: Colors.text,
  },
  monthBadge: {
    backgroundColor: Colors.primaryLight,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  monthBadgeText: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.primary,
  },
  dashboardCard: {
    backgroundColor: Colors.surface,
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: Colors.border,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  dashboardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  dashboardLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.textTertiary,
    marginBottom: 4,
  },
  dashboardAmount: {
    fontSize: 22,
    fontWeight: '800',
    color: Colors.text,
  },
  walletIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.primaryLight,
    justifyContent: 'center',
    alignItems: 'center',
  },
  divider: {
    height: 1,
    backgroundColor: Colors.border,
    marginVertical: 16,
  },
  dashboardBottom: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  dashboardSubItem: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  subIconContainerSpent: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#FEE2E2', // light red
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  subIconContainerRemaining: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#DCFCE7', // light green
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  subLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.textTertiary,
    marginBottom: 2,
  },
  subAmount: {
    fontSize: 15,
    fontWeight: '700',
    color: Colors.textSecondary,
  },
  subAmountOver: {
    color: Colors.error,
  },
  listContent: {
    paddingBottom: 20,
  },
  fab: {
    position: 'absolute',
    bottom: 24,
    right: 4,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: Colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 12,
    elevation: 8,
  },
});
