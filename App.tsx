import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { ThemeProvider, useTheme } from './src/theme/ThemeContext';
import { VaultProvider, useVault } from './src/security/VaultContext';
import { PrivacyShield } from './src/security/PrivacyShield';

import { GlassBackgroundMesh } from './src/components/glass/GlassBackgroundMesh';
import { FloatingGlassTabBar, TabKey } from './src/components/glass/FloatingGlassTabBar';
import { GlassToast } from './src/components/glass/GlassToast';
import { LockScreen } from './src/components/glass/LockScreen';

import { OnboardingScreen } from './src/screens/OnboardingScreen';
import { HomeScreen } from './src/screens/HomeScreen';
import { GeneratorScreen } from './src/screens/GeneratorScreen';
import { SecurityReportScreen } from './src/screens/SecurityReportScreen';
import { SettingsScreen } from './src/screens/SettingsScreen';
import { EntryDetailScreen } from './src/screens/EntryDetailScreen';
import { AddEditEntryModal } from './src/screens/AddEditEntryModal';

import { VaultEntry } from './src/types';

const MainAppContent: React.FC = () => {
  const { isDark } = useTheme();
  const { isHydrated, isOnboarded, isLocked, lockVault, securityAudit, entries } = useVault();

  const [activeTab, setActiveTab] = useState<TabKey>('vault');
  const [selectedEntryId, setSelectedEntryId] = useState<string | null>(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState<boolean>(false);
  const [entryToEdit, setEntryToEdit] = useState<VaultEntry | null>(null);

  const selectedEntry = selectedEntryId ? entries.find(e => e.id === selectedEntryId) ?? null : null;

  const handleOpenAdd = (entry?: VaultEntry | null) => {
    setEntryToEdit(entry || null);
    setIsAddModalOpen(true);
  };

  const handleCloseAdd = () => {
    setIsAddModalOpen(false);
    setEntryToEdit(null);
  };

  const handleSelectEntry = (entry: VaultEntry) => {
    setSelectedEntryId(entry.id);
  };

  const handleBackFromDetail = () => {
    setSelectedEntryId(null);
  };

  const handleEditFromDetail = (entry: VaultEntry) => {
    handleOpenAdd(entry);
  };

  if (!isHydrated) {
    return (
      <GlassBackgroundMesh>
        <StatusBar style={isDark ? 'light' : 'dark'} />
      </GlassBackgroundMesh>
    );
  }

  return (
    <GlassBackgroundMesh>
      <StatusBar style={isDark ? 'light' : 'dark'} />

      {/* Main Content Router */}
      <View style={styles.screenContainer}>
        {!isOnboarded ? (
          <OnboardingScreen />
        ) : selectedEntry ? (
          <EntryDetailScreen
            entry={selectedEntry}
            onBack={handleBackFromDetail}
            onEdit={handleEditFromDetail}
          />
        ) : (
          <>
            {activeTab === 'vault' && (
              <HomeScreen
                onSelectEntry={handleSelectEntry}
                onOpenAddModal={() => handleOpenAdd(null)}
                onLockVault={lockVault}
              />
            )}
            {activeTab === 'generator' && <GeneratorScreen />}
            {activeTab === 'audit' && (
              <SecurityReportScreen onSelectEntry={handleSelectEntry} />
            )}
            {activeTab === 'settings' && <SettingsScreen onLockNow={lockVault} />}

            {/* Floating Glass Tab Bar (Hidden when inside EntryDetail) */}
            <FloatingGlassTabBar
              activeTab={activeTab}
              onTabChange={setActiveTab}
              badgeCount={securityAudit.weakCount + securityAudit.reusedCount}
            />
          </>
        )}
      </View>

      {/* Glass Bottom Sheet Modal for Add / Edit */}
      <AddEditEntryModal
        visible={isAddModalOpen}
        onClose={handleCloseAdd}
        entryToEdit={entryToEdit}
      />

      {/* Locked Overlay */}
      {isOnboarded && isLocked && <LockScreen />}

      {/* Privacy Shield (covers screen when app is backgrounded / recent apps) */}
      <PrivacyShield />

      {/* Floating Glass Toast Notification */}
      <GlassToast />
    </GlassBackgroundMesh>
  );
};

export default function App() {
  return (
    <GestureHandlerRootView style={styles.root}>
      <SafeAreaProvider>
        <ThemeProvider>
          <VaultProvider>
            <MainAppContent />
          </VaultProvider>
        </ThemeProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  screenContainer: {
    flex: 1,
  },
});
