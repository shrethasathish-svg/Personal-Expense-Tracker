
import { Stack } from 'expo-router';

export default function RootLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="(tabs)" />
      <Stack.Screen name="add-transaction" />
      <Stack.Screen name="loans" />
      <Stack.Screen name="add-loan" />
      <Stack.Screen name="manage-categories" />
    </Stack>
  );
}

