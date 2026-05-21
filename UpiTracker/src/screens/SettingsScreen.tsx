import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { storage } from '../services/storage';
import { permissionsService } from '../services/permissions';
import { useTransactionStore } from '../store/useTransactionStore';

export default function SettingsScreen() {
  const [smsGranted, setSmsGranted] = useState<boolean | null>(null);
  const [notifGranted, setNotifGranted] = useState<boolean | null>(null);
  const [checking, setChecking] = useState(true);
  const { transactions } = useTransactionStore();

  const checkStatus = useCallback(async () => {
    setChecking(true);
    const status = await permissionsService.checkAll();
    setSmsGranted(status.sms);
    setNotifGranted(status.notification);
    setChecking(false);
  }, []);

  useEffect(() => {
    checkStatus();
  }, [checkStatus]);

  // Re-check when screen comes back into focus (user returning from settings)
  useEffect(() => {
    const subscription = require('react-native').AppState.addEventListener(
      'change',
      (nextState: string) => {
        if (nextState === 'active') checkStatus();
      }
    );
    return () => subscription.remove();
  }, [checkStatus]);

  const handleRequestSms = async () => {
    const granted = await permissionsService.requestSms();
    setSmsGranted(granted);
    if (granted) {
      permissionsService.startListeners();
    }
  };

  const handleRequestNotification = async () => {
    await permissionsService.requestNotification();
    // User needs to enable in settings, then we re-check on return
    setNotifGranted(false);
  };

  const handleClearData = () => {
    Alert.alert(
      'Clear All Data',
      'This will delete all transactions stored on this device. This cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete All',
          style: 'destructive',
          onPress: async () => {
            await storage.clearAllData();
            useTransactionStore.getState().loadTransactions();
            Alert.alert('Done', 'All local data has been cleared.');
          },
        },
      ],
    );
  };

  const renderPermissionRow = (
    label: string,
    description: string,
    granted: boolean | null,
    onRequest: () => void,
  ) => (
    <View>
      <View style={styles.settingRow}>
        <View style={styles.settingInfo}>
          <Text style={styles.settingLabel}>{label}</Text>
          <Text style={styles.settingDesc}>{description}</Text>
        </View>
        <TouchableOpacity
          style={[styles.permBadge, granted && styles.permBadgeGranted]}
          onPress={onRequest}
        >
          {checking ? (
            <ActivityIndicator size="small" color="#6C5CE7" />
          ) : (
            <Text style={[styles.permText, granted && styles.permTextGranted]}>
              {granted === null ? '...' : granted ? 'On' : 'Off'}
            </Text>
          )}
        </TouchableOpacity>
      </View>
      {!granted && !checking && (
        <TouchableOpacity style={styles.grantLink} onPress={onRequest}>
          <Text style={styles.grantLinkText}>Tap to enable</Text>
        </TouchableOpacity>
      )}
    </View>
  );

  return (
    <SafeAreaView style={styles.safeArea} edges={['bottom']}>
      <View style={styles.container}>
        {/* Permissions section */}
        <Text style={styles.sectionTitle}>Permissions</Text>
        <View style={styles.card}>
          {renderPermissionRow(
            'SMS Reading',
            'Detect UPI payments from bank SMS',
            smsGranted,
            handleRequestSms,
          )}
          <View style={styles.divider} />
          {renderPermissionRow(
            'Notification Listener',
            'Capture GPay, PhonePe, Paytm payments',
            notifGranted,
            handleRequestNotification,
          )}
        </View>

        {/* Data section */}
        <Text style={styles.sectionTitle}>Data</Text>
        <View style={styles.card}>
          <View style={styles.statRow}>
            <Text style={styles.statLabel}>Local transactions</Text>
            <Text style={styles.statValue}>{transactions.length}</Text>
          </View>
          <View style={styles.divider} />
          <TouchableOpacity style={styles.dangerButton} onPress={handleClearData}>
            <Text style={styles.dangerButtonText}>Clear All Data</Text>
          </TouchableOpacity>
        </View>

        {/* Supported apps */}
        <Text style={styles.sectionTitle}>Supported Apps</Text>
        <View style={styles.card}>
          {['GPay', 'PhonePe', 'Paytm', 'SBI', 'HDFC', 'ICICI', 'Axis'].map((app) => (
            <View key={app} style={styles.appRow}>
              <View style={styles.appDot} />
              <Text style={styles.appName}>{app}</Text>
            </View>
          ))}
        </View>

        {/* About */}
        <View style={styles.aboutCard}>
          <Text style={styles.aboutText}>UPI Expense Tracker v1.0.0</Text>
          <Text style={styles.aboutSubtext}>
            Auto-detect UPI expenses from SMS & notifications
          </Text>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  container: {
    flex: 1,
    padding: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2D3436',
    marginBottom: 8,
    marginTop: 8,
  },
  card: {
    backgroundColor: '#FFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
  },
  settingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 4,
  },
  settingInfo: {
    flex: 1,
    marginRight: 12,
  },
  settingLabel: {
    fontSize: 15,
    fontWeight: '500',
    color: '#2D3436',
  },
  settingDesc: {
    fontSize: 12,
    color: '#B2BEC3',
    marginTop: 2,
  },
  permBadge: {
    backgroundColor: '#FFF0F0',
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 14,
  },
  permBadgeGranted: {
    backgroundColor: '#E8FFF0',
  },
  permText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#E74C3C',
  },
  permTextGranted: {
    color: '#27AE60',
  },
  grantLink: {
    marginTop: 8,
    alignItems: 'flex-start',
  },
  grantLinkText: {
    fontSize: 13,
    color: '#6C5CE7',
    fontWeight: '500',
  },
  divider: {
    height: 1,
    backgroundColor: '#F0F0F0',
    marginVertical: 10,
  },
  statRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 4,
  },
  statLabel: {
    fontSize: 15,
    color: '#636E72',
  },
  statValue: {
    fontSize: 15,
    fontWeight: '600',
    color: '#2D3436',
  },
  dangerButton: {
    backgroundColor: '#FFF0F0',
    borderRadius: 8,
    padding: 12,
    alignItems: 'center',
    marginTop: 4,
  },
  dangerButtonText: {
    color: '#E74C3C',
    fontSize: 15,
    fontWeight: '600',
  },
  appRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
  },
  appDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#6C5CE7',
    marginRight: 10,
  },
  appName: {
    fontSize: 14,
    color: '#2D3436',
  },
  aboutCard: {
    alignItems: 'center',
    paddingVertical: 24,
    marginTop: 16,
  },
  aboutText: {
    fontSize: 14,
    color: '#B2BEC3',
    fontWeight: '500',
  },
  aboutSubtext: {
    fontSize: 12,
    color: '#DFE6E9',
    marginTop: 4,
  },
});