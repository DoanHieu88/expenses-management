import React, { useState, useCallback, useMemo } from 'react';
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
import { Plus, Landmark } from 'lucide-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useDebts } from '../../src/hooks/useDebts';
import { Colors } from '../../src/constants/colors';
import { formatMoney } from '../../src/utils/money';
import DebtCard from '../../src/components/DebtCard';
import EmptyState from '../../src/components/EmptyState';
import { DebtStatus } from '../../src/types/debt';

export default function DebtsScreen() {
  const router = useRouter();
  const { debts, loading, refreshing, onRefresh, deleteDebt, reload } = useDebts();
  const [statusFilter, setStatusFilter] = useState<DebtStatus | 'all'>('active');

  useFocusEffect(
    useCallback(() => {
      reload();
    }, [reload])
  );

  const handleDelete = (id: string, name: string) => {
    Alert.alert(
      'Xóa khoản nợ',
      `Bạn có chắc muốn xóa "${name}"?`,
      [
        { text: 'Hủy', style: 'cancel' },
        {
          text: 'Xóa',
          style: 'destructive',
          onPress: () => deleteDebt(id),
        },
      ]
    );
  };

  // Lọc danh sách khoản nợ theo trạng thái
  const filteredDebts = useMemo(() => {
    if (statusFilter === 'all') return debts;
    return debts.filter((d) => d.status === statusFilter);
  }, [debts, statusFilter]);

  // Tính tổng dư nợ hiện tại (chỉ tính khoản nợ active)
  const totalActiveDebt = useMemo(() => {
    return debts
      .filter((d) => d.status === 'active')
      .reduce((sum, d) => sum + d.amount, 0);
  }, [debts]);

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
        <Text style={styles.headerTitle}>Quản lý dư nợ</Text>

        {/* Tổng dư nợ Card */}
        <View style={styles.summaryCard}>
          <View style={styles.summaryInfo}>
            <Text style={styles.summaryLabel}>Tổng dư nợ hiện tại</Text>
            <Text style={styles.summaryAmount}>{formatMoney(totalActiveDebt)}</Text>
          </View>
          <View style={styles.summaryIconContainer}>
            <Landmark size={24} color="#FFFFFF" />
          </View>
        </View>

        {/* Bộ lọc trạng thái */}
        <View style={styles.filterContainer}>
          <TouchableOpacity
            style={[
              styles.filterTab,
              statusFilter === 'active' && styles.filterTabActive,
            ]}
            onPress={() => setStatusFilter('active')}
          >
            <Text
              style={[
                styles.filterTabText,
                statusFilter === 'active' && styles.filterTabTextActive,
              ]}
            >
              Đang trả
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.filterTab,
              statusFilter === 'paid_off' && styles.filterTabActive,
            ]}
            onPress={() => setStatusFilter('paid_off')}
          >
            <Text
              style={[
                styles.filterTabText,
                statusFilter === 'paid_off' && styles.filterTabTextActive,
              ]}
            >
              Đã tất toán
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.filterTab,
              statusFilter === 'all' && styles.filterTabActive,
            ]}
            onPress={() => setStatusFilter('all')}
          >
            <Text
              style={[
                styles.filterTabText,
                statusFilter === 'all' && styles.filterTabTextActive,
              ]}
            >
              Tất cả
            </Text>
          </TouchableOpacity>
        </View>

        {/* Danh sách dư nợ */}
        {filteredDebts.length === 0 ? (
          <EmptyState
            title={statusFilter === 'all' ? 'Chưa có dư nợ' : 'Không có khoản nợ nào'}
            message={
              statusFilter === 'all'
                ? 'Nhấn nút + bên dưới để thêm khoản dư nợ đầu tiên'
                : 'Thử chuyển đổi bộ lọc trạng thái'
            }
          />
        ) : (
          <FlatList
            data={filteredDebts}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <DebtCard
                debt={item}
                onPress={() =>
                  router.push({
                    pathname: '/debt-form',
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
          onPress={() => router.push('/debt-form')}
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
  headerTitle: {
    fontSize: 26,
    fontWeight: '800',
    color: Colors.text,
    marginTop: 8,
    marginBottom: 16,
  },
  summaryCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Colors.primary,
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.2,
    shadowRadius: 10,
    elevation: 4,
  },
  summaryInfo: {
    flex: 1,
  },
  summaryLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: 'rgba(255, 255, 255, 0.8)',
    marginBottom: 4,
  },
  summaryAmount: {
    fontSize: 24,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  summaryIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  filterContainer: {
    flexDirection: 'row',
    backgroundColor: Colors.surfaceSecondary,
    borderRadius: 12,
    padding: 4,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  filterTab: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    borderRadius: 8,
  },
  filterTabActive: {
    backgroundColor: Colors.surface,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  filterTabText: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.textSecondary,
  },
  filterTabTextActive: {
    color: Colors.primary,
    fontWeight: '700',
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
