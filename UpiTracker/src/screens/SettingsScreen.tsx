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
import {
  Mail,
  Bell,
  Trash2,
  Database,
  Info,
  ChevronRight,
  Shield,
  Smartphone,
} from 'lucide-react-native';
import { Colors, Spacing, Radius, FontSize, FontWeight } from '../theme';
import { storage } from '../services/storage';
import { permissionsService } from '../services/permissions';
import { useTransactionStore } from '../store/useTransactionStore';

export default function SettingsScreen() {
  const [smsGranted, setSmsGranted] = useState<boolean | null>(null);
  const [checking, setChecking] = useState(true);
  const { transactions } = useTransactionStore();

  const checkStatus = useCallback(async () => {
    setChecking(true);
    const status = await permissionsService.checkAll();
    setSmsGranted(status.sms);
    setChecking(false);
  }, []);

  useEffect(() => {
    checkStatus();
  }, [checkStatus]);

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
    Alert.alert(
      'Notification Listener',
      'Enable notification access in Settings > Apps > UPI Expense Tracker > Notifications to capture GPay, PhonePe, and Paytm payments.',
      [{ text: 'OK', style: 'default' }]
    );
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
    icon: React.ReactNode,
    label: string,
    description: string,
    granted: boolean | null,
    onRequest: () => void,
  ) => (
    <View>
      <View style={styles.settingRow}>
        <View style={styles.settingIconWrap}>
          {icon}
        </View>
        <View style={styles.settingInfo}>
          <Text style={styles.settingLabel}>{label}</Text>
          <Text style={styles.settingDesc}>{description}</Text>
        </View>
        <TouchableOpacity
          style={[styles.permBadge, granted && styles.permBadgeGranted]}
          onPress={onRequest}
          activeOpacity={0.7}
        >
          {checking ? (
            <ActivityIndicator size="small" color={Colors.primary} />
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
            <Mail size={18} color={Colors.info} />,
            'SMS Reading',
            'Detect UPI payments from bank SMS',
            smsGranted,
            handleRequestSms,
          )}
          <View style={styles.divider} />
          {renderPermissionRow(
            <Bell size={18} color={Colors.accent} />,
            'Notification Listener',
            'Capture GPay, PhonePe, Paytm payments',
            false,
            handleRequestNotification,
          )}
        </View>

        {/* Data section */}
        <Text style={styles.sectionTitle}>Data</Text>
        <View style={styles.card}>
          <View style={styles.statRow}>
            <View style={styles.statIconWrap}>
              <Database size={16} color={Colors.primary} />
            </View>
            <Text style={styles.statLabel}>Local transactions</Text>
            <Text style={styles.statValue}>{transactions.length}</Text>
          </View>
          <View style={styles.divider} />
          <TouchableOpacity style={styles.dangerButton} onPress={handleClearData} activeOpacity={0.8}>
            <Trash2 size={16} color={Colors.destructive} />
            <Text style={styles.dangerButtonText}>Clear All Data</Text>
          </TouchableOpacity>
        </View>

        {/* Supported apps */}
        <Text style={styles.sectionTitle}>Supported Apps</Text>
        <View style={styles.card}>
          {[
            { name: 'GPay', color: '#4285F4' },
            { name: 'PhonePe', color: '#5F259F' },
            { name: 'Paytm', color: '#00BAF2' },
            { name: 'SBI', color: '#1A237E' },
            { name: 'HDFC', color: '#004B87' },
            { name: 'ICICI', color: '#F37921' },
            { name: 'Axis', color: '#800040' },
          ].map((app) => (
            <View key={app.name} style={styles.appRow}>
              <Smartphone size={14} color={app.color} />
              <Text style={styles.appName}>{app.name}</Text>
              <ChevronRight size={14} color={Colors.foregroundMuted} />
            </View>
          ))}
        </View>

        {/* About */}
        <View style={styles.aboutCard}>
          <Info size={14} color={Colors.foregroundMuted} />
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
    backgroundColor: Colors.background,
  },
  container: {
    flex: 1,
    padding: Spacing.lg,
  },
  sectionTitle: {
    fontSize: FontSize.sm,
    fontWeight: FontWeight.semibold,
    color: Colors.foregroundMuted,
    marginBottom: Spacing.sm,
    marginTop: Spacing.lg,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  card: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    padding: Spacing.lg,
    marginBottom: Spacing.sm,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 2,
  },
  settingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Spacing.xs,
  },
  settingIconWrap: {
    width: 36,
    height: 36,
    borderRadius: Radius.sm,
    backgroundColor: Colors.surfaceVariant,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: Spacing.md,
  },
  settingInfo: {
    flex: 1,
    marginRight: Spacing.md,
  },
  settingLabel: {
    fontSize: FontSize.md,
    fontWeight: FontWeight.medium,
    color: Colors.foreground,
  },
  settingDesc: {
    fontSize: FontSize.xs,
    color: Colors.foregroundMuted,
    marginTop: 1,
  },
  permBadge: {
    backgroundColor: Colors.destructiveLight,
    paddingHorizontal: 14,
    paddingVertical: Spacing.sm,
    borderRadius: Radius.full,
  },
  permBadgeGranted: {
    backgroundColor: Colors.successLight,
  },
  permText: {
    fontSize: FontSize.sm,
    fontWeight: FontWeight.semibold,
    color: Colors.destructive,
  },
  permTextGranted: {
    color: Colors.success,
  },
  grantLink: {
    marginTop: Spacing.sm,
    alignItems: 'flex-start',
    paddingLeft: Spacing.lg + Spacing.md,
  },
  grantLinkText: {
    fontSize: FontSize.sm,
    color: Colors.primary,
    fontWeight: FontWeight.medium,
  },
  divider: {
    height: 1,
    backgroundColor: Colors.borderLight,
    marginVertical: Spacing.md,
  },
  statRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Spacing.xs,
  },
  statIconWrap: {
    marginRight: Spacing.sm,
  },
  statLabel: {
    fontSize: FontSize.md,
    color: Colors.foregroundSecondary,
    flex: 1,
  },
  statValue: {
    fontSize: FontSize.md,
    fontWeight: FontWeight.bold,
    color: Colors.foreground,
  },
  dangerButton: {
    backgroundColor: Colors.destructiveLight,
    borderRadius: Radius.sm,
    padding: Spacing.md,
    alignItems: 'center',
    marginTop: Spacing.xs,
    flexDirection: 'row',
    justifyContent: 'center',
    gap: Spacing.sm,
  },
  dangerButtonText: {
    color: Colors.destructive,
    fontSize: FontSize.md,
    fontWeight: FontWeight.semibold,
  },
  appRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.sm,
    gap: Spacing.sm,
  },
  appName: {
    fontSize: FontSize.md,
    color: Colors.foreground,
    flex: 1,
  },
  aboutCard: {
    alignItems: 'center',
    paddingVertical: Spacing.xxl,
    marginTop: Spacing.lg,
    gap: Spacing.sm,
  },
  aboutText: {
    fontSize: FontSize.sm,
    color: Colors.foregroundMuted,
    fontWeight: FontWeight.medium,
  },
  aboutSubtext: {
    fontSize: FontSize.xs,
    color: Colors.foregroundMuted,
  },
});
