import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '../theme';
import UploadScreen from '../screens/main/UploadScreen';

type IconName = keyof typeof Ionicons.glyphMap;

const ICONS: Record<string, [IconName, IconName]> = {
  Home: ['home', 'home-outline'],
  Search: ['search', 'search-outline'],
  Library: ['bookmark', 'bookmark-outline'],
  Profile: ['person', 'person-outline'],
};

export default function BottomTabBar({ state, navigation }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.bar, { paddingBottom: Math.max(insets.bottom, 8) }]}>
      {state.routes.map((route, index) => {
        const focused = state.index === index;
        const [on, off] = ICONS[route.name] ?? ['ellipse', 'ellipse-outline'];
        const color = focused ? colors.primary : colors.muted;

        const onPress = () => {
          const event = navigation.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
          if (!focused && !event.defaultPrevented) navigation.navigate(route.name);
        };

        return (
          <React.Fragment key={route.key}>
            {/* Center Upload button sits between Search and Library */}
            {index === 2 && (
              <View style={styles.centerSlot}>
                <Pressable
                  style={styles.fab}
                  onPress={() => navigation.navigate('Upload')}
                  accessibilityLabel="Upload project"
                >
                  <Ionicons name="add" size={30} color="#fff" />
                </Pressable>
              </View>
            )}

            <Pressable style={styles.tab} onPress={onPress}>
              <Ionicons name={focused ? on : off} size={22} color={color} />
              <Text style={[styles.label, { color }, focused && { fontWeight: '800' }]}>{route.name}</Text>
            </Pressable>
          </React.Fragment>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff',
    borderTopWidth: 1, borderTopColor: '#EDEFF7', paddingTop: 8,
  },
  tab: { flex: 1, height: 50, alignItems: 'center', justifyContent: 'center' },
  label: { fontSize: 11, fontWeight: '600', marginTop: 3 },
  centerSlot: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  fab: {
    width: 54, height: 54, borderRadius: 27, backgroundColor: colors.primary,
    alignItems: 'center', justifyContent: 'center',
    shadowColor: colors.primary, shadowOpacity: 0.35, shadowRadius: 10, shadowOffset: { width: 0, height: 4 },
    elevation: 6,
  },
});