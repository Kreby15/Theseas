import React, { useRef, useState } from 'react';
import {
  View, Text, FlatList, StyleSheet, Pressable, useWindowDimensions, Image,
  NativeSyntheticEvent, NativeScrollEvent,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import Logo from '../../components/Logo';
import Button from '../../components/Button';
import { colors, spacing } from '../../theme';

const slides = [
  {
    key: '1', tag: '01 / DISCOVER', title: 'All research\nin one place',
    body: 'Explore theses and capstone projects from the STI Ortigas-Cainta community.',
    footer: 'Abstracts open to everyone',
    image: require('../../../assets/onboarding/welcome.png'),
  },
  {
    key: '2', tag: '02 / EXPLORE', title: 'Search smarter',
    body: 'Find your next reference by title, author, program, or the ideas that inspire you.',
    footer: 'Less searching. More discovering.',
    image: require('../../../assets/onboarding/search.png'),
  },
  {
    key: '3', tag: '03 / CONTRIBUTE', title: 'Upload, cite,\nrequest access',
    body: 'Share your work, give credit, and request approved access to full documents.',
    footer: 'Full documents stay protected',
    image: require('../../../assets/onboarding/share.png'),
  },
];

export default function OnboardingScreen() {
  const navigation = useNavigation<any>();
  const { width } = useWindowDimensions();
  const listRef = useRef<FlatList>(null);
  const [index, setIndex] = useState(0);
  const last = index === slides.length - 1;

  const goWelcome = () => navigation.replace('Welcome');

  const onNext = () => {
    if (last) return goWelcome();
    listRef.current?.scrollToIndex({ index: index + 1, animated: true });
  };

  const onScrollEnd = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    setIndex(Math.round(e.nativeEvent.contentOffset.x / width));
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Logo />
        <Pressable onPress={goWelcome} hitSlop={12}>
          <Text style={styles.skip}>Skip</Text>
        </Pressable>
      </View>

      <FlatList
        ref={listRef}
        data={slides}
        keyExtractor={(s) => s.key}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={onScrollEnd}
        renderItem={({ item }) => (
          <View style={{ width, paddingHorizontal: 32, alignItems: 'center', justifyContent: 'center' }}>
            <Image source={item.image} style={styles.illustration} resizeMode="contain" />
            <Text style={styles.tag}>{item.tag}</Text>
            <Text style={styles.title}>{item.title}</Text>
            <Text style={styles.body}>{item.body}</Text>
          </View>
        )}
      />

      <View style={styles.dots}>
        {slides.map((s, i) => (
          <View key={s.key} style={[styles.dot, i === index && styles.dotActive]} />
        ))}
      </View>

      <View style={{ paddingHorizontal: spacing.lg }}>
        <Button title={last ? 'Get started' : 'Next'} onPress={onNext} />
        <Text style={styles.footer}>{slides[index].footer}</Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: spacing.lg, paddingTop: spacing.sm,
  },
  skip: { color: colors.muted, fontSize: 13 },
  illustration: { width: 260, height: 260, marginBottom: 32 },
  tag: { fontSize: 11, fontWeight: '700', letterSpacing: 1, color: colors.primary, marginBottom: 12 },
  title: { fontSize: 28, fontWeight: '800', color: colors.text, textAlign: 'center', lineHeight: 34 },
  body: { fontSize: 14, color: colors.muted, textAlign: 'center', lineHeight: 21, marginTop: 12 },
  dots: { flexDirection: 'row', justifyContent: 'center', marginVertical: spacing.lg },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#D5D9EE', marginHorizontal: 3 },
  dotActive: { width: 22, backgroundColor: colors.primary },
  footer: { textAlign: 'center', color: colors.muted, fontSize: 11, marginTop: spacing.md, marginBottom: spacing.sm },
});