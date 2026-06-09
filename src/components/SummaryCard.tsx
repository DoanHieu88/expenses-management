import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Colors } from '../constants/colors';
import { formatMoney } from '../utils/money';

interface SummaryCardProps {
  label: string;
  amount: number;
  icon: React.ReactNode;
  color?: string;
  bgColor?: string;
}

export default function SummaryCard({
  label,
  amount,
  icon,
  color = Colors.primary,
  bgColor = Colors.primaryBg,
}: SummaryCardProps) {
  return (
    <View style={[styles.container, { backgroundColor: bgColor }]}>
      <View style={styles.header}>
        <View style={[styles.iconWrapper, { backgroundColor: color + '20' }]}>
          {icon}
        </View>
      </View>
      <Text style={styles.label}>{label}</Text>
      <Text style={[styles.amount, { color }]} numberOfLines={1} adjustsFontSizeToFit>
        {formatMoney(amount)}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    borderRadius: 16,
    padding: 16,
    minHeight: 120,
    justifyContent: 'space-between',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  iconWrapper: {
    width: 40,
    height: 40,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  label: {
    fontSize: 13,
    color: Colors.textSecondary,
    fontWeight: '500',
    marginBottom: 4,
  },
  amount: {
    fontSize: 20,
    fontWeight: '800',
  },
});
