import { StyleSheet, View } from 'react-native';
import { Tabs } from 'expo-router';
import { House, ShoppingCart, Users, Package, User } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useApp } from '@/lib/store';
import { useTheme } from '@/lib/theme';
import { FloatingMic } from '@/components/FloatingMic';

export default function TabLayout() {
  const { t } = useApp();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <View style={styles.root}>
      <Tabs
        backBehavior="history"
        screenOptions={{
          headerShown: false,
          tabBarActiveTintColor: colors.primary,
          tabBarInactiveTintColor: colors.muted,
          tabBarStyle: {
            backgroundColor: colors.surface,
            borderTopColor: colors.border,
            borderTopWidth: StyleSheet.hairlineWidth,
            paddingTop: 6,
            paddingBottom: Math.max(insets.bottom, 8),
            height: 60 + Math.max(insets.bottom, 8),
            elevation: 0,
          },
          tabBarLabelStyle: {
            fontSize: 11,
            fontWeight: '600',
            marginTop: 2,
          },
          tabBarHideOnKeyboard: true,
          sceneStyle: { backgroundColor: colors.background },
        }}
      >
        <Tabs.Screen
          name="index"
          options={{
            title: t('nav.home'),
            tabBarIcon: ({ color, size }) => (
              <House color={color} size={size} strokeWidth={2.1} />
            ),
          }}
        />
        <Tabs.Screen
          name="sales"
          options={{
            title: t('nav.sales'),
            tabBarIcon: ({ color, size }) => (
              <ShoppingCart color={color} size={size} strokeWidth={2.1} />
            ),
          }}
        />
        <Tabs.Screen
          name="customers"
          options={{
            title: t('nav.customers'),
            tabBarIcon: ({ color, size }) => (
              <Users color={color} size={size} strokeWidth={2.1} />
            ),
          }}
        />
        <Tabs.Screen
          name="inventory"
          options={{
            title: t('nav.inventory'),
            tabBarIcon: ({ color, size }) => (
              <Package color={color} size={size} strokeWidth={2.1} />
            ),
          }}
        />
        <Tabs.Screen
          name="profile"
          options={{
            title: t('nav.profile'),
            tabBarIcon: ({ color, size }) => (
              <User color={color} size={size} strokeWidth={2.1} />
            ),
          }}
        />
      </Tabs>
      <FloatingMic />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
});
