import { StatusBar } from 'expo-status-bar';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, BackHandler, StyleSheet, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { soundManager } from './src/audio/soundManager';
import { SORT_LEVELS, SortLevelConfig } from './src/game/sortEngine';
import { SavedProgress, UserSettings } from './src/game/types';
import { CompletionScreen } from './src/screens/CompletionScreen';
import { HomeScreen } from './src/screens/HomeScreen';
import { LevelScreen } from './src/screens/LevelScreen';
import { SettingsScreen } from './src/screens/SettingsScreen';
import {
  DEFAULT_PROGRESS,
  loadProgress,
  resetProgress,
  saveProgress,
} from './src/storage/persistence';
import { colors } from './src/theme/colors';

type Screen =
  | { name: 'home' }
  | { name: 'aqua'; levelId: number }
  | {
      name: 'completion';
      levelId: number;
      eyebrow: string;
      title: string;
      subtitle: string;
    }
  | { name: 'settings'; returnTo: Screen };

export default function App() {
  const [progress, setProgress] = useState<SavedProgress>(DEFAULT_PROGRESS);
  const [isLoaded, setIsLoaded] = useState(false);
  const [screen, setScreen] = useState<Screen>({ name: 'home' });

  useEffect(() => {
    let mounted = true;
    loadProgress(SORT_LEVELS.length).then((loaded) => {
      if (!mounted) return;
      setProgress(loaded);
      soundManager.updateSettings(loaded.settings);
      setIsLoaded(true);
    });
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (screen.name === 'settings') {
        setScreen(screen.returnTo);
        return true;
      }
      if (screen.name !== 'home') {
        setScreen({ name: 'home' });
        return true;
      }
      return false;
    });
    return () => sub.remove();
  }, [screen]);

  const updateAndPersist = (next: SavedProgress) => {
    setProgress(next);
    soundManager.updateSettings(next.settings);
    void saveProgress(next);
  };

  const handleOpenAqua = (levelId: number) => {
    if (levelId > progress.unlockedLevelId) return;
    updateAndPersist({ ...progress, currentLevelId: levelId });
    setScreen({ name: 'aqua', levelId });
  };

  const handleAquaComplete = (level: SortLevelConfig, movesCount: number) => {
    const nextUnlocked = Math.min(
      SORT_LEVELS.length,
      Math.max(progress.unlockedLevelId, level.id + 1)
    );
    const completedSet = new Set(progress.completedLevelIds);
    completedSet.add(level.id);
    const nextCurrent = level.id < SORT_LEVELS.length ? level.id + 1 : level.id;

    updateAndPersist({
      ...progress,
      unlockedLevelId: nextUnlocked,
      completedLevelIds: Array.from(completedSet).sort((a, b) => a - b),
      currentLevelId: nextCurrent,
    });

    setScreen({
      name: 'completion',
      levelId: level.id,
      eyebrow: `AQUA SORT · LEVEL ${level.id} CLEARED`,
      title: level.title,
      subtitle: `All glasses sorted in ${movesCount} moves!`,
    });
  };

  const handleUpdateSettings = (nextSettings: UserSettings) => {
    updateAndPersist({ ...progress, settings: nextSettings });
  };

  const handleResetProgress = async () => {
    const fresh = await resetProgress();
    setProgress(fresh);
    soundManager.updateSettings(fresh.settings);
    setScreen({ name: 'home' });
  };

  if (!isLoaded) {
    return (
      <SafeAreaProvider>
        <View style={styles.loading}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      </SafeAreaProvider>
    );
  }

  const aquaLevel =
    screen.name === 'aqua'
      ? SORT_LEVELS.find((l) => l.id === screen.levelId) ?? SORT_LEVELS[0]
      : SORT_LEVELS[0];

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.safeArea}>
        <StatusBar style="light" />

        {screen.name === 'home' && (
          <HomeScreen
            progress={progress}
            onPlayAqua={handleOpenAqua}
            onOpenSettings={() => setScreen({ name: 'settings', returnTo: { name: 'home' } })}
          />
        )}

        {screen.name === 'aqua' && (
          <LevelScreen
            level={aquaLevel}
            settings={progress.settings}
            onComplete={handleAquaComplete}
            onBackHome={() => setScreen({ name: 'home' })}
            onOpenSettings={() => setScreen({ name: 'settings', returnTo: screen })}
          />
        )}

        {screen.name === 'completion' && (
          <CompletionScreen
            eyebrow={screen.eyebrow}
            title={screen.title}
            subtitle={screen.subtitle}
            nextLabel={
              screen.levelId < SORT_LEVELS.length
                ? `▶  NEXT LEVEL (${screen.levelId + 1})`
                : undefined
            }
            onNext={
              screen.levelId < SORT_LEVELS.length
                ? () => handleOpenAqua(screen.levelId + 1)
                : undefined
            }
            onReplay={() => setScreen({ name: 'aqua', levelId: screen.levelId })}
            onHome={() => setScreen({ name: 'home' })}
          />
        )}

        {screen.name === 'settings' && (
          <SettingsScreen
            settings={progress.settings}
            onUpdateSettings={handleUpdateSettings}
            onResetProgress={handleResetProgress}
            onBack={() => setScreen(screen.returnTo)}
          />
        )}
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#121E4A',
  },
  loading: {
    flex: 1,
    backgroundColor: '#121E4A',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
