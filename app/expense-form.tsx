import { useLocalSearchParams, useRouter } from 'expo-router';
import { Calendar, Check } from 'lucide-react-native';
import React, { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { CATEGORIES } from '../src/constants/categories';
import { Colors } from '../src/constants/colors';
import * as storage from '../src/services/storage';
import { CategoryType, Expense } from '../src/types/expense';
import { formatDateWithDay, getToday } from '../src/utils/date';
import { formatMoneyInput, parseMoney } from '../src/utils/money';

export default function ExpenseFormScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ id?: string }>();
  const isEditing = !!params.id;

  const [loading, setLoading] = useState(isEditing);
  const [saving, setSaving] = useState(false);

  // Form state
  const [title, setTitle] = useState('');
  const [amountText, setAmountText] = useState('');
  const [category, setCategory] = useState<CategoryType>('food');
  const [date, setDate] = useState(getToday());
  const [note, setNote] = useState('');

  // Validation errors
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Load dữ liệu khi edit
  useEffect(() => {
    if (isEditing && params.id) {
      loadExpense(params.id);
    }
  }, [params.id]);

  const loadExpense = async (id: string) => {
    try {
      const expenses = await storage.getExpenses();
      const expense = expenses.find((e) => e.id === id);
      if (expense) {
        setTitle(expense.title);
        setAmountText(formatMoneyInput(expense.amount.toString()));
        setCategory(expense.category);
        setDate(expense.date);
        setNote(expense.note || '');
      } else {
        Alert.alert('Lỗi', 'Không tìm thấy khoản chi tiêu');
        router.back();
      }
    } catch {
      Alert.alert('Lỗi', 'Không thể tải dữ liệu');
    } finally {
      setLoading(false);
    }
  };

  // Validate form
  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!title.trim()) {
      newErrors.title = 'Vui lòng nhập tên khoản chi';
    }

    const amount = parseMoney(amountText);
    if (!amountText.trim() || amount <= 0) {
      newErrors.amount = 'Số tiền phải lớn hơn 0';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Lưu
  const handleSave = async () => {
    if (!validate()) return;

    setSaving(true);
    try {
      const amount = parseMoney(amountText);
      const now = new Date().toISOString();

      if (isEditing && params.id) {
        // Cập nhật
        const expenses = await storage.getExpenses();
        const existing = expenses.find((e) => e.id === params.id);
        if (!existing) throw new Error('Không tìm thấy');

        const updated: Expense = {
          ...existing,
          title: title.trim(),
          amount,
          category,
          date,
          note: note.trim() || undefined,
          updatedAt: now,
        };
        await storage.updateExpense(updated);
      } else {
        // Thêm mới
        const newExpense: Expense = {
          id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
          title: title.trim(),
          amount,
          category,
          date,
          note: note.trim() || undefined,
          createdAt: now,
          updatedAt: now,
        };
        await storage.saveExpense(newExpense);
      }

      router.back();
    } catch {
      Alert.alert('Lỗi', 'Không thể lưu. Vui lòng thử lại.');
    } finally {
      setSaving(false);
    }
  };

  // Xử lý nhập số tiền
  const handleAmountChange = (text: string) => {
    const formatted = formatMoneyInput(text);
    setAmountText(formatted);
    if (errors.amount) {
      setErrors((prev) => ({ ...prev, amount: '' }));
    }
  };

  // Xử lý chọn ngày nhanh
  const quickDates = useMemo(() => {
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(today.getDate() - 1);

    const toStr = (d: Date) => {
      const y = d.getFullYear();
      const m = (d.getMonth() + 1).toString().padStart(2, '0');
      const day = d.getDate().toString().padStart(2, '0');
      return `${y}-${m}-${day}`;
    };

    return [
      { label: 'Hôm nay', value: toStr(today) },
      { label: 'Hôm qua', value: toStr(yesterday) },
    ];
  }, []);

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
          {isEditing ? 'Sửa chi tiêu' : 'Thêm chi tiêu'}
        </Text>

        {/* Tên khoản chi */}
        <Text style={styles.label}>Tên khoản chi *</Text>
        <TextInput
          style={[styles.input, errors.title ? styles.inputError : null]}
          placeholder="VD: Cà phê sáng"
          placeholderTextColor={Colors.textTertiary}
          value={title}
          onChangeText={(text) => {
            setTitle(text);
            if (errors.title) setErrors((prev) => ({ ...prev, title: '' }));
          }}
          maxLength={100}
        />
        {errors.title ? <Text style={styles.errorText}>{errors.title}</Text> : null}

        {/* Số tiền */}
        <Text style={styles.label}>Số tiền (VND) *</Text>
        <View style={[styles.amountInputWrapper, errors.amount ? styles.inputError : null]}>
          <TextInput
            style={styles.amountInput}
            placeholder="0"
            placeholderTextColor={Colors.textTertiary}
            value={amountText}
            onChangeText={handleAmountChange}
            keyboardType="numeric"
            maxLength={15}
          />
          <Text style={styles.currencyLabel}>₫</Text>
        </View>
        {errors.amount ? <Text style={styles.errorText}>{errors.amount}</Text> : null}

        {/* Danh mục */}
        <Text style={styles.label}>Danh mục</Text>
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
                ]}
                onPress={() => setCategory(cat.id)}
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

        {/* Ngày */}
        <Text style={styles.label}>Ngày chi tiêu</Text>
        <View style={styles.dateSection}>
          {/* Nút chọn nhanh */}
          <View style={styles.quickDateRow}>
            {quickDates.map((qd) => (
              <TouchableOpacity
                key={qd.value}
                style={[
                  styles.quickDateBtn,
                  date === qd.value && styles.quickDateBtnActive,
                ]}
                onPress={() => setDate(qd.value)}
              >
                <Text
                  style={[
                    styles.quickDateText,
                    date === qd.value && styles.quickDateTextActive,
                  ]}
                >
                  {qd.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Input ngày thủ công */}
          <View style={styles.dateInputWrapper}>
            <Calendar size={18} color={Colors.textSecondary} />
            <TextInput
              style={styles.dateInput}
              placeholder="YYYY-MM-DD"
              placeholderTextColor={Colors.textTertiary}
              value={date}
              onChangeText={setDate}
              maxLength={10}
            />
          </View>
          <Text style={styles.dateHint}>{formatDateWithDay(date)}</Text>
        </View>

        {/* Ghi chú */}
        <Text style={styles.label}>Ghi chú (tùy chọn)</Text>
        <TextInput
          style={[styles.input, styles.noteInput]}
          placeholder="Thêm ghi chú..."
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
                {isEditing ? 'Cập nhật' : 'Lưu chi tiêu'}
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
    marginBottom: 8,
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
  },
  // Số tiền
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
  // Danh mục
  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  categoryChip: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 24,
    borderWidth: 1.5,
  },
  categoryChipText: {
    fontSize: 14,
    fontWeight: '600',
  },
  // Ngày
  dateSection: {
    gap: 10,
  },
  quickDateRow: {
    flexDirection: 'row',
    gap: 10,
  },
  quickDateBtn: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: Colors.surfaceSecondary,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  quickDateBtnActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  quickDateText: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.textSecondary,
  },
  quickDateTextActive: {
    color: '#FFFFFF',
  },
  dateInputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: 12,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  dateInput: {
    flex: 1,
    paddingVertical: 14,
    fontSize: 16,
    color: Colors.text,
    marginLeft: 10,
  },
  dateHint: {
    fontSize: 12,
    color: Colors.textTertiary,
    marginLeft: 4,
  },
  // Ghi chú
  noteInput: {
    height: 100,
    paddingTop: 14,
  },
  // Nút lưu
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
