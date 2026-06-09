import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Colors } from '../src/constants/colors';

export default function RootLayout() {
  return (
    <>
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: Colors.background },
          headerTintColor: Colors.text,
          headerTitleStyle: { fontWeight: '700' },
          headerShadowVisible: false,
          contentStyle: { backgroundColor: Colors.background },
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen
          name="expense-form"
          options={{
            presentation: 'modal',
            title: 'Chi tiêu',
            headerStyle: { backgroundColor: Colors.surface },
          }}
        />
        <Stack.Screen
          name="debt-form"
          options={{
            presentation: 'modal',
            title: 'Khoản nợ',
            headerStyle: { backgroundColor: Colors.surface },
          }}
        />
        <Stack.Screen
          name="budget-form"
          options={{
            presentation: 'modal',
            title: 'Ngân sách',
            headerStyle: { backgroundColor: Colors.surface },
          }}
        />
      </Stack>
      <StatusBar style="dark" />
    </>
  );
}
