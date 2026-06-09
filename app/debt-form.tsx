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
import * as debtStorage from '../src/services/debtStorage';
import { Debt, DebtStatus } from '../src/types/debt';
import { formatMoneyInput, parseMoney } from '../src/utils/money';

export default function DebtFormScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ id?: string }>();
  const isEditing = !!params.id;

  const [loading, setLoading] = useState(isEditing);
  const [saving, setSaving] = useState(false);

  // Form State
  const [name, setName] = useState('');
  const [amountText, setAmountText] = useState('');
  const [annualRateText, setAnnualRateText] = useState('');
  const [minPaymentText, setMinPaymentText] = useState('');
  const [dueDayText, setDueDayText] = useState('');
  const [note, setNote] = useState('');
  const [status, setStatus] = useState<DebtStatus>('active');

  // Validation errors
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Tự động tính lãi suất tháng (%)
  const monthlyRate = useMemo(() => {
    const annual = parseFloat(annualRateText.replace(',', '.'));
    if (isNaN(annual) || annual <= 0) return 0;
    return annual / 12;
  }, [annualRateText]);

  // Load data for editing
  useEffect(() => {
    if (isEditing && params.id) {
      loadDebt(params.id);
    }
  }, [params.id]);

  const loadDebt = async (id: string) => {
    try {
      const debts = await debtStorage.getDebts();
      const debt = debts.find((d) => d.id === id);
      if (debt) {
        setName(debt.name);
        setAmountText(formatMoneyInput(debt.amount.toString()));
        setAnnualRateText(debt.annualRate.toString());
        setMinPaymentText(formatMoneyInput(debt.minPayment.toString()));
        setDueDayText(debt.dueDay.toString());
        setNote(debt.note || '');
        setStatus(debt.status);
      } else {
        Alert.alert('Lỗi', 'Không tìm thấy khoản dư nợ');
        router.back();
      }
    } catch (e) {
      Alert.alert('Lỗi', 'Không thể tải dữ liệu');
    } finally {
      setLoading(false);
    }
  };

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!name.trim()) {
      newErrors.name = 'Vui lòng nhập tên khoản nợ';
    }

    const amount = parseMoney(amountText);
    if (!amountText.trim() || amount <= 0) {
      newErrors.amount = 'Dư nợ phải lớn hơn 0';
    }

    const annualRate = parseFloat(annualRateText.replace(',', '.'));
    if (!annualRateText.trim() || isNaN(annualRate) || annualRate < 0) {
      newErrors.annualRate = 'Lãi suất không hợp lệ (lớn hơn hoặc bằng 0)';
    }

    const minPayment = parseMoney(minPaymentText);
    if (!minPaymentText.trim() || minPayment < 0) {
      newErrors.minPayment = 'Số tiền thanh toán tối thiểu không hợp lệ';
    }

    const dueDay = parseInt(dueDayText, 10);
    if (!dueDayText.trim() || isNaN(dueDay) || dueDay < 1 || dueDay > 31) {
      newErrors.dueDay = 'Ngày đến hạn phải từ 1 đến 31';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = async () => {
    if (!validate()) return;

    setSaving(true);
    try {
      const amount = parseMoney(amountText);
      const annualRate = parseFloat(annualRateText.replace(',', '.'));
      const minPayment = parseMoney(minPaymentText);
      const dueDay = parseInt(dueDayText, 10);
      const now = new Date().toISOString();

      if (isEditing && params.id) {
        // Cập nhật
        const updateData: Partial<Debt> = {
          name: name.trim(),
          amount,
          annualRate,
          monthlyRate: annualRate / 12,
          minPayment,
          dueDay,
          note: note.trim() || undefined,
          status,
          updatedAt: now,
        };
        await debtStorage.updateDebt(params.id, updateData);
      } else {
        // Thêm mới
        const newDebt: Debt = {
          id: 'debt_' + Date.now().toString() + Math.random().toString(36).substring(2, 9),
          name: name.trim(),
          amount,
          annualRate,
          monthlyRate: annualRate / 12,
          minPayment,
          dueDay,
          note: note.trim() || undefined,
          status: 'active',
          createdAt: now,
          updatedAt: now,
        };
        await debtStorage.addDebt(newDebt);
      }
      router.back();
    } catch (e) {
      Alert.alert('Lỗi', 'Không thể lưu khoản dư nợ');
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
          {isEditing ? 'Sửa khoản nợ' : 'Thêm khoản nợ'}
        </Text>

        {/* Tên khoản nợ */}
        <Text style={styles.label}>Tên khoản nợ *</Text>
        <TextInput
          style={[styles.input, errors.name ? styles.inputError : null]}
          placeholder="VD: Thẻ tín dụng HSBC"
          placeholderTextColor={Colors.textTertiary}
          value={name}
          onChangeText={(text) => {
            setName(text);
            if (errors.name) setErrors((prev) => ({ ...prev, name: '' }));
          }}
          maxLength={100}
        />
        {errors.name ? <Text style={styles.errorText}>{errors.name}</Text> : null}

        {/* Dư nợ hiện tại */}
        <Text style={styles.label}>Dư nợ hiện tại (VND) *</Text>
        <View style={[styles.amountInputWrapper, errors.amount ? styles.inputError : null]}>
          <TextInput
            style={styles.amountInput}
            placeholder="0"
            placeholderTextColor={Colors.textTertiary}
            value={amountText}
            onChangeText={(text) => {
              setAmountText(formatMoneyInput(text));
              if (errors.amount) setErrors((prev) => ({ ...prev, amount: '' }));
            }}
            keyboardType="numeric"
            maxLength={15}
          />
          <Text style={styles.currencyLabel}>₫</Text>
        </View>
        {errors.amount ? <Text style={styles.errorText}>{errors.amount}</Text> : null}

        {/* Lãi suất năm & tự động hiển thị lãi tháng */}
        <Text style={styles.label}>Lãi suất năm (% / năm) *</Text>
        <TextInput
          style={[styles.input, errors.annualRate ? styles.inputError : null]}
          placeholder="VD: 24"
          placeholderTextColor={Colors.textTertiary}
          value={annualRateText}
          onChangeText={(text) => {
            setAnnualRateText(text);
            if (errors.annualRate) setErrors((prev) => ({ ...prev, annualRate: '' }));
          }}
          keyboardType="numeric"
          maxLength={6}
        />
        <Text style={styles.helperText}>
          Lãi suất tháng tự động tính: {monthlyRate.toFixed(2)}% / tháng
        </Text>
        {errors.annualRate ? <Text style={styles.errorText}>{errors.annualRate}</Text> : null}

        {/* Thanh toán tối thiểu mỗi tháng */}
        <Text style={styles.label}>Thanh toán tối thiểu mỗi tháng (VND) *</Text>
        <View style={[styles.amountInputWrapper, errors.minPayment ? styles.inputError : null]}>
          <TextInput
            style={styles.amountInput}
            placeholder="0"
            placeholderTextColor={Colors.textTertiary}
            value={minPaymentText}
            onChangeText={(text) => {
              setMinPaymentText(formatMoneyInput(text));
              if (errors.minPayment) setErrors((prev) => ({ ...prev, minPayment: '' }));
            }}
            keyboardType="numeric"
            maxLength={15}
          />
          <Text style={styles.currencyLabel}>₫</Text>
        </View>
        {errors.minPayment ? <Text style={styles.errorText}>{errors.minPayment}</Text> : null}

        {/* Ngày đến hạn đóng */}
        <Text style={styles.label}>Ngày đến hạn đóng hàng tháng *</Text>
        <TextInput
          style={[styles.input, errors.dueDay ? styles.inputError : null]}
          placeholder="VD: 15 (Nhập số từ 1 đến 31)"
          placeholderTextColor={Colors.textTertiary}
          value={dueDayText}
          onChangeText={(text) => {
            setDueDayText(text.replace(/[^0-9]/g, ''));
            if (errors.dueDay) setErrors((prev) => ({ ...prev, dueDay: '' }));
          }}
          keyboardType="numeric"
          maxLength={2}
        />
        {errors.dueDay ? <Text style={styles.errorText}>{errors.dueDay}</Text> : null}

        {/* Ghi chú */}
        <Text style={styles.label}>Ghi chú (tùy chọn)</Text>
        <TextInput
          style={[styles.input, styles.noteInput]}
          placeholder="Thêm ghi chú khoản nợ..."
          placeholderTextColor={Colors.textTertiary}
          value={note}
          onChangeText={setNote}
          multiline
          maxLength={200}
          textAlignVertical="top"
        />

        {/* Edit Status Switch */}
        {isEditing && (
          <View style={styles.statusContainer}>
            <Text style={styles.statusLabel}>Trạng thái khoản nợ</Text>
            <View style={styles.statusButtons}>
              <TouchableOpacity
                style={[
                  styles.statusButton,
                  status === 'active' && styles.statusButtonActive,
                ]}
                onPress={() => setStatus('active')}
              >
                <Text
                  style={[
                    styles.statusButtonText,
                    status === 'active' && styles.statusButtonTextActive,
                  ]}
                >
                  Đang trả
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.statusButton,
                  status === 'paid_off' && styles.statusButtonPaid,
                ]}
                onPress={() => setStatus('paid_off')}
              >
                <Text
                  style={[
                    styles.statusButtonText,
                    status === 'paid_off' && styles.statusButtonTextActive,
                  ]}
                >
                  Đã tất toán
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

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
                {isEditing ? 'Cập nhật' : 'Lưu khoản nợ'}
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
  helperText: {
    fontSize: 12,
    color: Colors.textTertiary,
    marginTop: 4,
    marginLeft: 4,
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
  noteInput: {
    height: 100,
    paddingTop: 14,
  },
  statusContainer: {
    marginTop: 20,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  statusLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.textSecondary,
    marginBottom: 12,
  },
  statusButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  statusButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
    backgroundColor: Colors.surfaceSecondary,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  statusButtonActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  statusButtonPaid: {
    backgroundColor: Colors.success,
    borderColor: Colors.success,
  },
  statusButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.textSecondary,
  },
  statusButtonTextActive: {
    color: '#FFFFFF',
    fontWeight: '700',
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
