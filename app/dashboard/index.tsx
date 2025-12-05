import React, { useEffect, useState, useCallback } from 'react';
import {
  ActivityIndicator,
  Alert,
  SafeAreaView,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { AuthService } from '@/services/authService';
import { FirestoreService, Mahasiswa } from '@/services/firestoreService';
import { useRouter, useRootNavigationState } from 'expo-router';
export default function DashboardScreen() {
  const [record, setRecord] = useState<Mahasiswa | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [displayEmail, setDisplayEmail] = useState('');
  const router = useRouter();
  const rootNavigationState = useRootNavigationState();
  const isNavigationReady = rootNavigationState?.key != null;

  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const handleLogout = useCallback(async () => {
    if (isLoggingOut) {
      return;
    }
    setIsLoggingOut(true);
    try {
      await AuthService.logout();
      setRecord(null);
      setDisplayEmail('');
      router.replace('/login');
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to logout');
    } finally {
      setIsLoggingOut(false);
    }
  }, [router, isLoggingOut]);

  const checkAuthAndLoad = useCallback(async () => {
    const userData = AuthService.getUserDataFromStorage();
    if (!userData.isLoggedIn || !userData.email || !AuthService.getCurrentUser()) {
      await handleLogout();
      return;
    }
    setDisplayEmail(userData.email);
    try {
      const data = await FirestoreService.getMahasiswaByEmail(userData.email.toLowerCase());
      if (data.length > 0) {
        setRecord(data[0]);
      } else {
        setRecord(null);
      }
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to load your data');
    } finally {
      setIsLoading(false);
    }
  }, [handleLogout]);

  useEffect(() => {
    if (!isNavigationReady) {
      return;
    }
    checkAuthAndLoad();
  }, [isNavigationReady, checkAuthAndLoad]);

  const renderRecord = (item: Mahasiswa) => (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <View style={styles.avatar}>
          <ThemedText style={styles.avatarText}>{item.nama.charAt(0).toUpperCase()}</ThemedText>
        </View>
        <View>
          <ThemedText type="defaultSemiBold" style={styles.cardTitle}>
            {item.nama}
          </ThemedText>
          <ThemedText style={styles.cardSubtitle}>{item.email}</ThemedText>
        </View>
      </View>
      <View style={styles.divider} />
      <View style={styles.metaRow}>
        <ThemedText style={styles.metaLabel}>NIM</ThemedText>
        <ThemedText style={styles.metaValue}>{item.nim}</ThemedText>
      </View>
      <View style={styles.metaRow}>
        <ThemedText style={styles.metaLabel}>Jurusan</ThemedText>
        <ThemedText style={styles.metaValue}>{item.jurusan}</ThemedText>
      </View>
      <View style={styles.metaRow}>
        <ThemedText style={styles.metaLabel}>Semester</ThemedText>
        <ThemedText style={styles.metaValue}>{item.semester}</ThemedText>
      </View>
      {'ipk' in item && item.ipk !== undefined && (
        <View style={styles.metaRow}>
          <ThemedText style={styles.metaLabel}>IPK</ThemedText>
          <ThemedText style={styles.metaValue}>{(item as any).ipk ?? '-'}</ThemedText>
        </View>
      )}
    </View>
  );

  if (isLoading) {
    return (
      <ThemedView style={styles.centerContainer}>
        <ActivityIndicator size="large" />
        <ThemedText style={styles.loadingText}>Loading your data...</ThemedText>
      </ThemedView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.headerHero}>
        <View style={styles.headerContent}>
          <ThemedText style={styles.headerSubtitle}>
            Masuk sebagai {displayEmail || '...'}
          </ThemedText>
          <View style={styles.chipRow}>
            <View style={styles.chip}>
              <ThemedText style={styles.chipLabel}>Mahasiswa</ThemedText>
              <ThemedText style={styles.chipValue}>{record ? 1 : 0}</ThemedText>
            </View>
            <TouchableOpacity
              onPress={handleLogout}
              style={[styles.logoutButton, isLoggingOut && styles.logoutButtonDisabled]}
              disabled={isLoggingOut}>
              <ThemedText style={styles.logoutText}>
                {isLoggingOut ? 'Logging out...' : 'Logout'}
              </ThemedText>
            </TouchableOpacity>
          </View>
        </View>
      </View>

      {!record ? (
        <ThemedView style={styles.centerContainer}>
          <ThemedText style={styles.emptyText}>
            Data mahasiswa untuk akun ini belum tersedia.{'\n'}Tambahkan data lewat Firestore.
          </ThemedText>
        </ThemedView>
      ) : (
        <View style={styles.listContent}>
          {renderRecord(record)}
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#050B18',
  },
  headerHero: {
    backgroundColor: '#0F172A',
    paddingVertical: 32,
    paddingHorizontal: 24,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
    shadowColor: '#000',
    shadowOpacity: 0.3,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 12 },
  },
  headerContent: {
    gap: 8,
  },
  headerSubtitle: {
    color: '#cbd5f5',
  },
  chipRow: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 8,
    alignItems: 'center',
  },
  chip: {
    backgroundColor: '#1E293B',
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#334155',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  chipLabel: {
    color: '#94a3b8',
    fontSize: 12,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  chipValue: {
    color: '#FCD34D',
    fontSize: 18,
    fontWeight: '700',
  },
  logoutButton: {
    paddingVertical: 12,
    paddingHorizontal: 18,
    borderRadius: 16,
    backgroundColor: '#DC2626',
  },
  logoutButtonDisabled: {
    opacity: 0.6,
  },
  logoutText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '600',
  },
  listContent: {
    padding: 20,
    gap: 16,
  },
  card: {
    borderRadius: 22,
    padding: 18,
    backgroundColor: '#0F172A',
    borderWidth: 1,
    borderColor: '#1F2937',
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 10 },
    gap: 10,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#2563EB33',
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    fontSize: 20,
    fontWeight: '600',
  },
  cardTitle: {
    fontSize: 18,
  },
  cardSubtitle: {
    color: '#94a3b8',
    fontSize: 13,
  },
  divider: {
    height: 1,
    backgroundColor: '#1f2937',
    marginVertical: 4,
  },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 4,
  },
  metaLabel: {
    color: '#94a3b8',
    fontSize: 14,
  },
  metaValue: {
    fontSize: 15,
    fontWeight: '600',
    color: '#f9fafb',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    gap: 8,
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
  },
  emptyText: {
    fontSize: 15,
    textAlign: 'center',
    color: '#94a3b8',
  },
});
