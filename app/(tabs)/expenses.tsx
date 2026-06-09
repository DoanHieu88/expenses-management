import React, { useState, useCallback, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SectionList,
  TouchableOpacity,
  TextInput,
  RefreshControl,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import { Plus, Search, X } from 'lucide-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useExpenses } from '../../src/hooks/useExpenses';
import { Colors } from '../../src/constants/colors';
import { CATEGORIES } from '../../src/constants/categories';
import { CategoryType } from '../../src/types/expense';
import { groupExpensesByDate } from '../../src/utils/date';
import { formatMoney } from '../../src/utils/money';
import ExpenseCard from '../../src/components/ExpenseCard';
import CategoryBadge from '../../src/components/CategoryBadge';
import EmptyState from '../../src/components/EmptyState';

export default function ExpensesScreen() {
  const router = useRouter();
  const { expenses, loading, refreshing, onRefresh, deleteExpense, reload } = useExpenses();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<CategoryType | null>(null);

  useFocusEffect(
    useCallback(() => {
      reload();
    }, [reload])
  );

  // Lọc expenses theo search query và danh mục
  const filteredExpenses = useMemo(() => {
    let result = expenses;

    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase().trim();
      result = result.filter(
        (e) =>
          e.title.toLowerCase().includes(query) ||
          e.note?.toLowerCase().includes(query)
      );
    }

    if (selectedCategory) {
      result = result.filter((e) => e.category === selectedCategory);
    }

    return result;
  }, [expenses, searchQuery, selectedCategory]);

  // Nhóm theo ngày cho SectionList
  const groups = useMemo(() => groupExpensesByDate(filteredExpenses), [filteredExpenses]);

  const sections = groups.map((group) => ({
    title: group.dateLabel,
    total: group.total,
    data: group.expenses,
  }));

  const handleDelete = (id: string, title: string) => {
    Alert.alert(
      'Xóa chi tiêu',
      `Bạn có chắc muốn xóa "${title}"?`,
      [
        { text: 'Hủy', style: 'cancel' },
        {
          text: 'Xóa',
          style: 'destructive',
          onPress: () => deleteExpense(id),
        },
      ]
    );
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
      <View style={styles.container}>
        {/* Header */}
        <Text style={styles.headerTitle}>Chi tiêu</Text>

        {/* Thanh tìm kiếm */}
        <View style={styles.searchContainer}>
          <Search size={18} color={Colors.textTertiary} />
          <TextInput
            style={styles.searchInput}
            placeholder="Tìm kiếm chi tiêu..."
            placeholderTextColor={Colors.textTertiary}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <X size={18} color={Colors.textSecondary} />
            </TouchableOpacity>
          )}
        </View>

        {/* Lọc theo danh mục */}
        <View style={styles.categoryFilterContainer}>
          <TouchableOpacity
            style={[
              styles.allBadge,
              !selectedCategory && styles.allBadgeActive,
            ]}
            onPress={() => setSelectedCategory(null)}
          >
            <Text
              style={[
                styles.allBadgeText,
                !selectedCategory && styles.allBadgeTextActive,
              ]}
            >
              Tất cả
            </Text>
          </TouchableOpacity>

          {CATEGORIES.map((cat) => (
            <CategoryBadge
              key={cat.id}
              category={cat.id}
              selected={selectedCategory === cat.id}
              onPress={() =>
                setSelectedCategory(selectedCategory === cat.id ? null : cat.id)
              }
              size="small"
            />
          ))}
        </View>

        {/* Danh sách chi tiêu */}
        {sections.length === 0 ? (
          <EmptyState
            title={searchQuery || selectedCategory ? 'Không tìm thấy' : 'Chưa có chi tiêu'}
            message={
              searchQuery || selectedCategory
                ? 'Thử thay đổi bộ lọc hoặc từ khóa tìm kiếm'
                : 'Nhấn nút + để thêm khoản chi tiêu đầu tiên'
            }
          />
        ) : (
          <SectionList
            sections={sections}
            keyExtractor={(item) => item.id}
            renderSectionHeader={({ section }) => (
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>{section.title}</Text>
                <Text style={styles.sectionTotal}>{formatMoney(section.total)}</Text>
              </View>
            )}
            renderItem={({ item }) => (
              <ExpenseCard
                expense={item}
                onPress={() =>
                  router.push({
                    pathname: '/expense-form',
                    params: { id: item.id },
                  })
                }
                onDelete={() => handleDelete(item.id, item.title)}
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
            stickySectionHeadersEnabled={false}
            ListFooterComponent={<View style={{ height: 80 }} />}
          />
        )}

        {/* FAB */}
        <TouchableOpacity
          style={styles.fab}
          onPress={() => router.push('/expense-form')}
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
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  searchInput: {
    flex: 1,
    marginLeft: 10,
    fontSize: 15,
    color: Colors.text,
    paddingVertical: 0,
  },
  categoryFilterContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 16,
  },
  allBadge: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
    backgroundColor: Colors.surfaceSecondary,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  allBadgeActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  allBadgeText: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.textSecondary,
  },
  allBadgeTextActive: {
    color: '#FFFFFF',
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    marginTop: 4,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.textSecondary,
  },
  sectionTotal: {
    fontSize: 14,
    fontWeight: '700',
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
