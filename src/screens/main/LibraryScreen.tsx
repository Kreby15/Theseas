import React, { useEffect, useState } from 'react';
import { View, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useRoute } from '@react-navigation/native';
import ScreenHeader from '../../components/ScreenHeader';
import Segmented from '../../components/Segmented';
import BookmarksPanel from '../../components/BookmarksPanel';
import RequestsPanel from '../../components/RequestsPanel';
import UploadsPanel from '../../components/UploadsPanel';
import { colors } from '../../theme';

type Segment = 'bookmarks' | 'requests' | 'uploads';

export default function LibraryScreen() {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const [segment, setSegment] = useState<Segment>('bookmarks');

  // Other screens can open a specific segment: navigate('Main', { screen: 'Library', params: { tab: 'requests' } })
  useEffect(() => {
    const t = route.params?.tab as Segment | undefined;
    if (t) {
      setSegment(t);
      navigation.setParams({ tab: undefined });
    }
  }, [route.params?.tab]);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScreenHeader title="Library" onBack={() => navigation.navigate('Home')} />
      <View style={{ paddingHorizontal: 20 }}>
        <Segmented
          value={segment}
          onChange={setSegment}
          tabs={[
            { key: 'bookmarks', label: 'Bookmarks' },
            { key: 'requests', label: 'My Requests' },
            { key: 'uploads', label: 'My Uploads' },
          ]}
        />
      </View>
      <View style={{ flex: 1 }}>
        {segment === 'bookmarks' && <BookmarksPanel />}
        {segment === 'requests' && <RequestsPanel />}
        {segment === 'uploads' && <UploadsPanel />}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
});