import { NavigationContainer } from '@react-navigation/native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { AuthProvider } from './src/context/AuthContext';
import { BookmarksProvider } from './src/context/BookmarksContext';
import RootNavigator from './src/navigation/RootNavigator';
import { AccessProvider } from './src/context/AccessContext';
import { UploadsProvider } from './src/context/UploadsContext';
import { ProjectsProvider } from './src/context/ProjectsContext';
import { NotificationsProvider } from './src/context/NotificationsContext';
import RealtimeSync from './src/components/RealtimeSync';

export default function App() {
  return (
    <SafeAreaProvider>
      <AuthProvider>
        <ProjectsProvider>
          <NotificationsProvider>
            <BookmarksProvider>
              <AccessProvider>
                <UploadsProvider>
                  <RealtimeSync />
                  <NavigationContainer>
                    <RootNavigator />
                    <StatusBar style="auto" />
                  </NavigationContainer>
                </UploadsProvider>
              </AccessProvider>
            </BookmarksProvider>
          </NotificationsProvider>
        </ProjectsProvider>
      </AuthProvider>
    </SafeAreaProvider>
  );
}