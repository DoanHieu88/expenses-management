import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Colors } from '../constants/colors';
import { formatMoneyShort } from '../utils/money';

interface BarData {
  label: string;
  value: number;
}

interface SimpleBarChartProps {
  data: BarData[];
  height?: number;
  barColor?: string;
  activeBarColor?: string;
  activeIndex?: number;
}

// Biểu đồ cột đơn giản, tự vẽ bằng View (không cần thư viện ngoài)
export default function SimpleBarChart({
  data,
  height = 160,
  barColor = Colors.primaryLight + '60',
  activeBarColor = Colors.primary,
  activeIndex,
}: SimpleBarChartProps) {
  const maxValue = Math.max(...data.map((d) => d.value), 1);

  return (
    <View style={styles.container}>
      <View style={[styles.chartArea, { height }]}>
        {data.map((item, index) => {
          const barHeight = (item.value / maxValue) * (height - 30);
          const isActive = activeIndex !== undefined ? index === activeIndex : item.value > 0;
          const color = isActive ? activeBarColor : barColor;

          return (
            <View key={index} style={styles.barWrapper}>
              {/* Giá trị trên cột */}
              {item.value > 0 && (
                <Text style={styles.barValue}>{formatMoneyShort(item.value)}</Text>
              )}

              {/* Cột */}
              <View style={styles.barContainer}>
                <View
                  style={[
                    styles.bar,
                    {
                      height: Math.max(barHeight, 4),
                      backgroundColor: color,
                    },
                  ]}
                />
              </View>

              {/* Label dưới cột */}
              <Text style={[styles.barLabel, isActive && styles.barLabelActive]}>
                {item.label}
              </Text>
            </View>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingVertical: 8,
  },
  chartArea: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    paddingHorizontal: 4,
  },
  barWrapper: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  barContainer: {
    width: '100%',
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  bar: {
    width: '55%',
    minWidth: 12,
    maxWidth: 32,
    borderRadius: 6,
  },
  barValue: {
    fontSize: 9,
    color: Colors.textSecondary,
    fontWeight: '600',
    marginBottom: 4,
    textAlign: 'center',
  },
  barLabel: {
    fontSize: 11,
    color: Colors.textTertiary,
    marginTop: 6,
    fontWeight: '500',
  },
  barLabelActive: {
    color: Colors.primary,
    fontWeight: '700',
  },
});
