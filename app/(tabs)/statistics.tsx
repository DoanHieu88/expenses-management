import React, { useState, useCallback, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  ActivityIndicator,
} from 'react-native';
import { useFocusEffect } from 'expo-router';
import { CalendarDays, CalendarRange, Calendar, TrendingDown } from 'lucide-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useExpenses } from '../../src/hooks/useExpenses';
import { Colors } from '../../src/constants/colors';
import {
  getTodayTotal,
  getWeekTotal,
  getMonthTotal,
  getCategoryStats,
  getWeeklyChartData,
} from '../../src/utils/statistics';
import { formatMoney } from '../../src/utils/money';
import { getMonthName } from '../../src/utils/date';
import SummaryCard from '../../src/components/SummaryCard';
import SimpleBarChart from '../../src/components/SimpleBarChart';
import EmptyState from '../../src/components/EmptyState';

type TimeRange = 'day' | 'week' | 'month';

export default function StatisticsScreen() {
  const { expenses, loading, refreshing, onRefresh, reload } = useExpenses();
  const [timeRange, setTimeRange] = useState<TimeRange>('week');

  useFocusEffect(
    useCallback(() => {
      reload();
    }, [reload])
  );

  const todayTotal = getTodayTotal(expenses);
  const weekTotal = getWeekTotal(expenses);
  const monthTotal = getMonthTotal(expenses);
  const categoryStats = useMemo(() => getCategoryStats(expenses), [expenses]);
  const weeklyChartData = useMemo(() => getWeeklyChartData(expenses), [expenses]);

  const currentMonth = getMonthName(new Date().getMonth());

  // Lấy tổng theo time range đã chọn
  const getSelectedTotal = () => {
    switch (timeRange) {
      case 'day': return todayTotal;
      case 'week': return weekTotal;
      case 'month': return monthTotal;
    }
  };

  const getSelectedLabel = () => {
    switch (timeRange) {
      case 'day': return 'Hôm nay';
      case 'week': return 'Tuần này';
      case 'month': return currentMonth;
    }
  };

  if (loading) {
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
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.primary} />
        }
      >
        <Text style={styles.headerTitle}>Thống kê</Text>

        {/* Tổng quan nhanh */}
        <View style={styles.summaryRow}>
          <SummaryCard
            label="Hôm nay"
            amount={todayTotal}
            icon={<CalendarDays size={20} color={Colors.primary} />}
            color={Colors.primary}
            bgColor={Colors.primaryBg}
          />
          <View style={{ width: 12 }} />
          <SummaryCard
            label="Tuần này"
            amount={weekTotal}
            icon={<CalendarRange size={20} color="#F59E0B" />}
            color="#F59E0B"
            bgColor="#FFFBEB"
          />
        </View>

        <View style={styles.summaryRowSingle}>
          <SummaryCard
            label={currentMonth}
            amount={monthTotal}
            icon={<Calendar size={20} color="#10B981" />}
            color="#10B981"
            bgColor="#ECFDF5"
          />
        </View>

        {/* Biểu đồ tuần */}
        <View style={styles.chartCard}>
          <View style={styles.chartHeader}>
            <Text style={styles.chartTitle}>Chi tiêu theo tuần</Text>
            <Text style={styles.chartSubtitle}>{formatMoney(weekTotal)}</Text>
          </View>
          {weeklyChartData.some((d) => d.value > 0) ? (
            <SimpleBarChart
              data={weeklyChartData}
              height={160}
              barColor={Colors.primaryLight + '50'}
              activeBarColor={Colors.primary}
            />
          ) : (
            <View style={styles.chartEmpty}>
              <Text style={styles.chartEmptyText}>Chưa có dữ liệu tuần này</Text>
            </View>
          )}
        </View>

        {/* Chi tiêu theo danh mục */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Chi tiêu theo danh mục</Text>
          <Text style={styles.sectionSubtitle}>{currentMonth}</Text>
        </View>

        {categoryStats.length === 0 ? (
          <EmptyState
            title="Chưa có dữ liệu"
            message="Chi tiêu trong tháng này sẽ được phân loại tại đây"
          />
        ) : (
          categoryStats.map((stat) => (
            <View key={stat.category} style={styles.categoryRow}>
              {/* Thanh progress */}
              <View style={styles.categoryInfo}>
                <View style={styles.categoryLabelRow}>
                  <View style={[styles.categoryDot, { backgroundColor: stat.color }]} />
                  <Text style={styles.categoryLabel}>{stat.label}</Text>
                  <Text style={styles.categoryCount}>{stat.count} lần</Text>
                </View>
                <View style={styles.progressBarBg}>
                  <View
                    style={[
                      styles.progressBar,
                      {
                        width: `${stat.percentage}%`,
                        backgroundColor: stat.color,
                      },
                    ]}
                  />
                </View>
              </View>
              <View style={styles.categoryAmountWrapper}>
                <Text style={styles.categoryAmount}>{formatMoney(stat.total)}</Text>
                <Text style={styles.categoryPercentage}>
                  {stat.percentage.toFixed(1)}%
                </Text>
              </View>
            </View>
          ))
        )}

        <View style={{ height: 40 }} />
      </ScrollView>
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
  headerTitle: {
    fontSize: 26,
    fontWeight: '800',
    color: Colors.text,
    marginTop: 8,
    marginBottom: 20,
  },
  summaryRow: {
    flexDirection: 'row',
    marginBottom: 12,
  },
  summaryRowSingle: {
    marginBottom: 24,
  },
  // Biểu đồ
  chartCard: {
    backgroundColor: Colors.surface,
    borderRadius: 16,
    padding: 20,
    marginBottom: 28,
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 8,
    elevation: 2,
  },
  chartHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  chartTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.text,
  },
  chartSubtitle: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.primary,
  },
  chartEmpty: {
    height: 120,
    justifyContent: 'center',
    alignItems: 'center',
  },
  chartEmptyText: {
    fontSize: 14,
    color: Colors.textTertiary,
  },
  // Danh mục
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.text,
  },
  sectionSubtitle: {
    fontSize: 13,
    color: Colors.textSecondary,
    fontWeight: '500',
  },
  categoryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: 14,
    padding: 16,
    marginBottom: 8,
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 1,
    shadowRadius: 4,
    elevation: 1,
  },
  categoryInfo: {
    flex: 1,
    marginRight: 12,
  },
  categoryLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  categoryDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: 8,
  },
  categoryLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.text,
    flex: 1,
  },
  categoryCount: {
    fontSize: 11,
    color: Colors.textTertiary,
  },
  progressBarBg: {
    height: 6,
    backgroundColor: Colors.surfaceSecondary,
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressBar: {
    height: 6,
    borderRadius: 3,
  },
  categoryAmountWrapper: {
    alignItems: 'flex-end',
    minWidth: 90,
  },
  categoryAmount: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.text,
  },
  categoryPercentage: {
    fontSize: 11,
    color: Colors.textSecondary,
    marginTop: 2,
  },
});
