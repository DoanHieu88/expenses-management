import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { Trash2, Info, Shield, Smartphone, Landmark, Wallet } from 'lucide-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from 'expo-router';
import { useExpenses } from '../../src/hooks/useExpenses';
import { useDebts } from '../../src/hooks/useDebts';
import { useBudgets } from '../../src/hooks/useBudgets';
import { Colors } from '../../src/constants/colors';

export default function SettingsScreen() {
  const { clearAll: clearExpenses, expenses, reload: reloadExpenses } = useExpenses();
  const { clearAll: clearDebts, debts, reload: reloadDebts } = useDebts();
  const { clearAll: clearBudgets, categories: budgets, reload: reloadBudgets } = useBudgets();

  const [clearingExpenses, setClearingExpenses] = useState(false);
  const [clearingDebts, setClearingDebts] = useState(false);
  const [clearingBudgets, setClearingBudgets] = useState(false);

  // Reload data when entering settings screen
  useFocusEffect(
    useCallback(() => {
      reloadExpenses();
      reloadDebts();
      reloadBudgets();
    }, [reloadExpenses, reloadDebts, reloadBudgets])
  );

  const handleClearExpenses = () => {
    if (expenses.length === 0) {
      Alert.alert('Thông báo', 'Không có dữ liệu chi tiêu để xóa.');
      return;
    }

    Alert.alert(
      'Xóa toàn bộ chi tiêu',
      `Bạn có chắc muốn xóa tất cả ${expenses.length} khoản chi tiêu? Hành động này không thể hoàn tác.`,
      [
        { text: 'Hủy', style: 'cancel' },
        {
          text: 'Xóa tất cả',
          style: 'destructive',
          onPress: async () => {
            setClearingExpenses(true);
            try {
              await clearExpenses();
              Alert.alert('Thành công', 'Đã xóa toàn bộ dữ liệu chi tiêu.');
            } catch {
              Alert.alert('Lỗi', 'Không thể xóa dữ liệu chi tiêu.');
            } finally {
              setClearingExpenses(false);
            }
          },
        },
      ]
    );
  };

  const handleClearDebts = () => {
    if (debts.length === 0) {
      Alert.alert('Thông báo', 'Không có dữ liệu dư nợ để xóa.');
      return;
    }

    Alert.alert(
      'Xóa toàn bộ dư nợ',
      `Bạn có chắc muốn xóa tất cả ${debts.length} khoản dư nợ? Hành động này không thể hoàn tác.`,
      [
        { text: 'Hủy', style: 'cancel' },
        {
          text: 'Xóa tất cả',
          style: 'destructive',
          onPress: async () => {
            setClearingDebts(true);
            try {
              await clearDebts();
              Alert.alert('Thành công', 'Đã xóa toàn bộ dữ liệu dư nợ.');
            } catch {
              Alert.alert('Lỗi', 'Không thể xóa dữ liệu dư nợ.');
            } finally {
              setClearingDebts(false);
            }
          },
        },
      ]
    );
  };

  const handleClearBudgets = () => {
    if (budgets.length === 0) {
      Alert.alert('Thông báo', 'Không có dữ liệu ngân sách để xóa.');
      return;
    }

    Alert.alert(
      'Xóa toàn bộ ngân sách',
      `Bạn có chắc muốn xóa tất cả ${budgets.length} mục ngân sách? Hành động này không thể hoàn tác.`,
      [
        { text: 'Hủy', style: 'cancel' },
        {
          text: 'Xóa tất cả',
          style: 'destructive',
          onPress: async () => {
            setClearingBudgets(true);
            try {
              await clearBudgets();
              Alert.alert('Thành công', 'Đã xóa toàn bộ dữ liệu ngân sách.');
            } catch {
              Alert.alert('Lỗi', 'Không thể xóa dữ liệu ngân sách.');
            } finally {
              setClearingBudgets(false);
            }
          },
        },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.headerTitle}>Cài đặt</Text>

        {/* Dữ liệu */}
        <Text style={styles.sectionLabel}>DỮ LIỆU & LƯU TRỮ</Text>
        <View style={styles.card}>
          {/* Expenses Reset */}
          <View style={styles.infoRow}>
            <View style={styles.infoIconWrapper}>
              <Smartphone size={18} color={Colors.primary} />
            </View>
            <View style={styles.infoContent}>
              <Text style={styles.infoLabel}>Số khoản chi tiêu</Text>
              <Text style={styles.infoValue}>{expenses.length} mục chi tiêu</Text>
            </View>
            <TouchableOpacity
              style={styles.actionButton}
              onPress={handleClearExpenses}
              disabled={clearingExpenses}
            >
              {clearingExpenses ? (
                <ActivityIndicator size="small" color={Colors.error} />
              ) : (
                <Trash2 size={18} color={Colors.error} />
              )}
            </TouchableOpacity>
          </View>

          <View style={styles.divider} />

          {/* Debts Reset */}
          <View style={styles.infoRow}>
            <View style={[styles.infoIconWrapper, { backgroundColor: '#FEE2E2' }]}>
              <Landmark size={18} color={Colors.error} />
            </View>
            <View style={styles.infoContent}>
              <Text style={styles.infoLabel}>Số khoản dư nợ</Text>
              <Text style={styles.infoValue}>{debts.length} khoản nợ</Text>
            </View>
            <TouchableOpacity
              style={styles.actionButton}
              onPress={handleClearDebts}
              disabled={clearingDebts}
            >
              {clearingDebts ? (
                <ActivityIndicator size="small" color={Colors.error} />
              ) : (
                <Trash2 size={18} color={Colors.error} />
              )}
            </TouchableOpacity>
          </View>

          <View style={styles.divider} />

          {/* Budgets Reset */}
          <View style={styles.infoRow}>
            <View style={[styles.infoIconWrapper, { backgroundColor: Colors.primaryLight }]}>
              <Wallet size={18} color={Colors.primary} />
            </View>
            <View style={styles.infoContent}>
              <Text style={styles.infoLabel}>Mục ngân sách tháng</Text>
              <Text style={styles.infoValue}>{budgets.length} danh mục</Text>
            </View>
            <TouchableOpacity
              style={styles.actionButton}
              onPress={handleClearBudgets}
              disabled={clearingBudgets}
            >
              {clearingBudgets ? (
                <ActivityIndicator size="small" color={Colors.error} />
              ) : (
                <Trash2 size={18} color={Colors.error} />
              )}
            </TouchableOpacity>
          </View>
        </View>

        {/* Thông tin app */}
        <Text style={styles.sectionLabel}>THÔNG TIN ỨNG DỤNG</Text>
        <View style={styles.card}>
          <View style={styles.infoRow}>
            <View style={[styles.infoIconWrapper, { backgroundColor: Colors.primaryBg }]}>
              <Info size={18} color={Colors.primary} />
            </View>
            <View style={styles.infoContent}>
              <Text style={styles.infoLabel}>Phiên bản</Text>
              <Text style={styles.infoValue}>1.1.0 (Bản nâng cấp Quản lý Dư nợ & Ngân sách)</Text>
            </View>
          </View>

          <View style={styles.divider} />

          <View style={styles.infoRow}>
            <View style={[styles.infoIconWrapper, { backgroundColor: '#ECFDF5' }]}>
              <Shield size={18} color="#10B981" />
            </View>
            <View style={styles.infoContent}>
              <Text style={styles.infoLabel}>Bảo mật & Riêng tư</Text>
              <Text style={styles.infoValue}>Dữ liệu lưu trữ cục bộ hoàn toàn trên thiết bị của bạn</Text>
            </View>
          </View>
        </View>

        {/* App description */}
        <View style={styles.appInfo}>
          <Text style={styles.appName}>💰 App Quản Lý Chi Tiêu Cá Nhân</Text>
          <Text style={styles.appDesc}>
            Ứng dụng chuyên nghiệp giúp bạn kiểm soát chi tiêu chi tiết, theo dõi dư nợ tín dụng lãi suất và lên kế hoạch ngân sách thông minh mỗi tháng.
          </Text>
          <Text style={styles.copyright}>© 2026 • Pair Programming with Antigravity ❤️</Text>
        </View>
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
    paddingBottom: 40,
  },
  headerTitle: {
    fontSize: 26,
    fontWeight: '800',
    color: Colors.text,
    marginTop: 8,
    marginBottom: 24,
  },
  sectionLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.textTertiary,
    marginBottom: 10,
    marginLeft: 4,
    letterSpacing: 0.5,
  },
  card: {
    backgroundColor: Colors.surface,
    borderRadius: 16,
    overflow: 'hidden',
    marginBottom: 24,
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 8,
    elevation: 2,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
  },
  infoIconWrapper: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: Colors.primaryBg,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
  },
  infoContent: {
    flex: 1,
  },
  infoLabel: {
    fontSize: 15,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: 2,
  },
  infoValue: {
    fontSize: 13,
    color: Colors.textSecondary,
  },
  actionButton: {
    padding: 8,
    borderRadius: 8,
    backgroundColor: '#FFF1F2', // light red
    justifyContent: 'center',
    alignItems: 'center',
  },
  divider: {
    height: 1,
    backgroundColor: Colors.borderLight,
    marginLeft: 70,
  },
  appInfo: {
    alignItems: 'center',
    paddingVertical: 32,
  },
  appName: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.text,
    marginBottom: 10,
  },
  appDesc: {
    fontSize: 13,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
    paddingHorizontal: 20,
    marginBottom: 16,
  },
  copyright: {
    fontSize: 12,
    color: Colors.textTertiary,
  },
});
