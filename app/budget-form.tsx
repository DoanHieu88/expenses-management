import React, { useEffect, useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Check } from 'lucide-react-native';
import { Colors } from '../src/constants/colors';
import { CATEGORIES } from '../src/constants/categories';
import { CategoryType } from '../src/types/expense';
import { BudgetCategory } from '../src/types/budget';
import * as budgetStorage from '../src/services/budgetStorage';
import * as storage from '../src/services/storage';
import { formatMoneyInput, parseMoney } from '../src/utils/money';
import { getCurrentMonthYear } from '../src/utils/budget';

export default function BudgetFormScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ id?: string }>();
  const isEditing = !!params.id;

  const [loading, setLoading] = useState(isEditing);
  const [saving, setSaving] = useState(false);

  // Form State
  const [category, setCategory] = useState<CategoryType>('food');
  const [maxBudgetCost, setMaxBudgetCost] = useState('');
  const [note, setNote] = useState('');
  const [monthYear] = useState(getCurrentMonthYear()); // Default to current month: YYYY-MM

  // Validation errors
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Load data for editing
  useEffect(() => {
    if (isEditing && params.id) {
      loadBudget(params.id);
    }
  }, [params.id]);

  const loadBudget = async (id: string) => {
    try {
      const budgets = await budgetStorage.getBudgetCategories();
      const budget = budgets.find((b) => b.id === id);
      if (budget) {
        setCategory(budget.name as CategoryType);
        setMaxBudgetCost(formatMoneyInput(budget.maxBudget.toString()));
        setNote(budget.note || '');
      } else {
        Alert.alert('Lỗi', 'Không tìm thấy mục ngân sách');
        router.back();
      }
    } catch (e) {
      Alert.alert('Lỗi', 'Không thể tải dữ liệu');
    } finally {
      setLoading(false);
    }
  };

  const validate = async (): Promise<boolean> => {
    const newErrors: Record<string, string> = {};

    const maxBudget = parseMoney(maxBudgetCost);
    if (!maxBudgetCost.trim() || maxBudget <= 0) {
      newErrors.maxBudget = 'Ngân sách tối đa phải lớn hơn 0';
    }

    // Nếu không phải đang sửa, kiểm tra xem danh mục trong tháng này đã có ngân sách chưa
    if (!isEditing) {
      const budgets = await budgetStorage.getBudgetCategories();
      const existing = budgets.find(
        (b) => b.name === category && b.monthYear === monthYear
      );
      if (existing) {
        newErrors.category = 'Ngân sách cho danh mục này trong tháng hiện tại đã tồn tại';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Tính số tiền đã chi tiêu cho danh mục này trong tháng hiện tại từ danh sách Expenses
  const calculateSpentAmount = async (cat: CategoryType): Promise<number> => {
    try {
      const expenses = await storage.getExpenses();
      // Lọc các khoản chi tiêu thuộc danh mục này trong tháng hiện tại (ngày dạng YYYY-MM-DD)
      const currentMonthExpenses = expenses.filter(
        (e) => e.category === cat && e.date.startsWith(monthYear)
      );
      return currentMonthExpenses.reduce((sum, e) => sum + e.amount, 0);
    } catch (e) {
      console.error('Lỗi tính chi tiêu thực tế cho ngân sách:', e);
      return 0;
    }
  };

  const handleSave = async () => {
    const isValid = await validate();
    if (!isValid) return;

    setSaving(true);
    try {
      const maxBudget = parseMoney(maxBudgetCost);
      const spent = await calculateSpentAmount(category);
      const now = new Date().toISOString();

      if (isEditing && params.id) {
        // Cập nhật
        const updateData: Partial<BudgetCategory> = {
          maxBudget,
          spent,
          note: note.trim() || undefined,
          updatedAt: now,
        };
        await budgetStorage.updateBudgetCategory(params.id, updateData);
      } else {
        // Thêm mới
        const newBudget: BudgetCategory = {
          id: 'budget_' + Date.now().toString() + Math.random().toString(36).substring(2, 9),
          name: category,
          maxBudget,
          spent,
          monthYear,
          note: note.trim() || undefined,
          createdAt: now,
          updatedAt: now,
        };
        await budgetStorage.addBudgetCategory(newBudget);
      }
      router.back();
    } catch (e) {
      Alert.alert('Lỗi', 'Không thể lưu mục ngân sách');
    } finally {
      setSaving(false);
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
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Header */}
        <Text style={styles.headerTitle}>
          {isEditing ? 'Sửa ngân sách' : 'Thiết lập ngân sách'}
        </Text>

        {/* Danh mục */}
        <Text style={styles.label}>Chọn danh mục *</Text>
        {errors.category ? <Text style={styles.errorText}>{errors.category}</Text> : null}
        <View style={styles.categoryGrid}>
          {CATEGORIES.map((cat) => {
            const isSelected = category === cat.id;
            return (
              <TouchableOpacity
                key={cat.id}
                style={[
                  styles.categoryChip,
                  {
                    backgroundColor: isSelected ? cat.color : cat.bgColor,
                    borderColor: isSelected ? cat.color : cat.color + '30',
                  },
                  isEditing && styles.categoryChipDisabled, // Vô hiệu hóa đổi danh mục khi sửa
                ]}
                onPress={() => !isEditing && setCategory(cat.id)}
                disabled={isEditing}
                activeOpacity={0.7}
              >
                <Text
                  style={[
                    styles.categoryChipText,
                    { color: isSelected ? '#FFFFFF' : cat.color },
                  ]}
                >
                  {cat.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Hạn mức ngân sách */}
        <Text style={styles.label}>Hạn mức ngân sách (VND) *</Text>
        <View style={[styles.amountInputWrapper, errors.maxBudget ? styles.inputError : null]}>
          <TextInput
            style={styles.amountInput}
            placeholder="0"
            placeholderTextColor={Colors.textTertiary}
            value={maxBudgetCost}
            onChangeText={(text) => {
              setMaxBudgetCost(formatMoneyInput(text));
              if (errors.maxBudget) setErrors((prev) => ({ ...prev, maxBudget: '' }));
            }}
            keyboardType="numeric"
            maxLength={15}
          />
          <Text style={styles.currencyLabel}>₫</Text>
        </View>
        {errors.maxBudget ? <Text style={styles.errorText}>{errors.maxBudget}</Text> : null}

        {/* Ghi chú */}
        <Text style={styles.label}>Ghi chú (tùy chọn)</Text>
        <TextInput
          style={[styles.input, styles.noteInput]}
          placeholder="Thêm ghi chú ngân sách..."
          placeholderTextColor={Colors.textTertiary}
          value={note}
          onChangeText={setNote}
          multiline
          maxLength={200}
          textAlignVertical="top"
        />

        {/* Nút lưu */}
        <TouchableOpacity
          style={[styles.saveButton, saving && styles.saveButtonDisabled]}
          onPress={handleSave}
          disabled={saving}
          activeOpacity={0.85}
        >
          {saving ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <>
              <Check size={20} color="#FFFFFF" />
              <Text style={styles.saveButtonText}>
                {isEditing ? 'Cập nhật' : 'Lưu ngân sách'}
              </Text>
            </>
          )}
        </TouchableOpacity>

        {/* Nút hủy */}
        <TouchableOpacity
          style={styles.cancelButton}
          onPress={() => router.back()}
          activeOpacity={0.7}
        >
          <Text style={styles.cancelButtonText}>Hủy bỏ</Text>
        </TouchableOpacity>

        <View style={{ height: 40 }} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 40,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Colors.background,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: Colors.text,
    marginBottom: 24,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.textSecondary,
    marginBottom: 12,
    marginTop: 16,
  },
  input: {
    backgroundColor: Colors.surface,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
    color: Colors.text,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  inputError: {
    borderColor: Colors.error,
    borderWidth: 1.5,
  },
  errorText: {
    fontSize: 12,
    color: Colors.error,
    marginTop: 4,
    marginLeft: 4,
    marginBottom: 8,
  },
  amountInputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: 12,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  amountInput: {
    flex: 1,
    paddingVertical: 14,
    fontSize: 24,
    fontWeight: '700',
    color: Colors.text,
  },
  currencyLabel: {
    fontSize: 20,
    fontWeight: '700',
    color: Colors.textSecondary,
    marginLeft: 8,
  },
  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 8,
  },
  categoryChip: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 24,
    borderWidth: 1.5,
  },
  categoryChipDisabled: {
    opacity: 0.6,
  },
  categoryChipText: {
    fontSize: 14,
    fontWeight: '600',
  },
  noteInput: {
    height: 100,
    paddingTop: 14,
  },
  saveButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.primary,
    borderRadius: 14,
    paddingVertical: 16,
    marginTop: 32,
    gap: 8,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  saveButtonDisabled: {
    opacity: 0.7,
  },
  saveButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  cancelButton: {
    alignItems: 'center',
    paddingVertical: 14,
    marginTop: 8,
  },
  cancelButtonText: {
    fontSize: 15,
    fontWeight: '600',
    color: Colors.textSecondary,
  },
});
