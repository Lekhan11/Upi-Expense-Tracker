import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CreditCard, Mail, ShieldCheck, AlertTriangle, ArrowRight } from 'lucide-react-native';
import { Colors, Spacing, Radius, FontSize, FontWeight } from '../theme';
import { permissionsService } from '../services/permissions';

interface Props {
  onComplete: () => void;
}

export default function PermissionsScreen({ onComplete }: Props) {
  const [smsGranted, setSmsGranted] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [requestingSms, setRequestingSms] = useState(false);

  useEffect(() => {
    checkPermissions();
  }, []);

  const checkPermissions = async () => {
    setIsLoading(true);
    const status = await permissionsService.checkAll();
    setSmsGranted(status.sms);
    setIsLoading(false);
  };

  const handleRequestSms = async () => {
    setRequestingSms(true);
    try {
      const granted = await permissionsService.requestSms();
      setSmsGranted(granted);
      if (!granted) {
        Alert.alert(
          'SMS Permission Required',
          'SMS permission is needed to detect UPI payments automatically. You can grant it in Settings > Apps > UPI Expense Tracker > Permissions.',
          [{ text: 'OK', style: 'default' }]
        );
      }
    } catch {
      setSmsGranted(false);
    }
    setRequestingSms(false);
  };

  const handleContinue = () => {
    finishOnboarding();
  };

  const finishOnboarding = async () => {
    await permissionsService.markPermissionsShown();
    permissionsService.startListeners();
    onComplete();
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <View style={styles.iconContainer}>
            <CreditCard size={36} color={Colors.primary} strokeWidth={1.8} />
          </View>
          <Text style={styles.title}>UPI Expense Tracker</Text>
          <Text style={styles.subtitle}>
            Grant SMS permission to automatically detect your UPI payments
          </Text>
        </View>

        {isLoading ? (
          <ActivityIndicator size="large" color={Colors.primary} style={styles.loader} />
        ) : (
          <>
            <View style={styles.card}>
              <View style={styles.cardHeader}>
                <View style={styles.cardIcon}>
                  <Mail size={22} color={Colors.info} strokeWidth={1.8} />
                </View>
                <View style={styles.cardTitleSection}>
                  <Text style={styles.cardTitle}>SMS Reading</Text>
                  <Text style={styles.cardDesc}>
                    Detect UPI payments from bank SMS messages
                  </Text>
                </View>
                <View style={[styles.statusBadge, smsGranted && styles.statusBadgeGranted]}>
                  <Text style={[styles.statusText, smsGranted && styles.statusTextGranted]}>
                    {smsGranted ? 'Granted' : 'Required'}
                  </Text>
                </View>
              </View>

              {smsGranted ? (
                <View style={styles.grantedRow}>
                  <ShieldCheck size={18} color={Colors.success} />
                  <Text style={styles.grantedText}>SMS permission granted</Text>
                </View>
              ) : (
                <TouchableOpacity
                  style={styles.grantButton}
                  onPress={handleRequestSms}
                  disabled={requestingSms}
                  activeOpacity={0.8}
                >
                  {requestingSms ? (
                    <ActivityIndicator size="small" color={Colors.surface} />
                  ) : (
                    <Text style={styles.grantButtonText}>Allow SMS Access</Text>
                  )}
                </TouchableOpacity>
              )}
            </View>

            {!smsGranted && (
              <View style={styles.warningCard}>
                <AlertTriangle size={18} color={Colors.warning} />
                <Text style={styles.warningText}>
                  SMS permission is needed for the app to detect payments automatically.
                </Text>
              </View>
            )}

            <TouchableOpacity
              style={[styles.continueButton, smsGranted && styles.continueButtonReady]}
              onPress={handleContinue}
              activeOpacity={0.8}
            >
              <Text style={styles.continueButtonText}>
                {smsGranted ? "Let's Go" : 'Continue'}
              </Text>
              <ArrowRight size={20} color={Colors.surface} />
            </TouchableOpacity>

            {!smsGranted && (
              <TouchableOpacity onPress={handleContinue} style={styles.skipButton}>
                <Text style={styles.skipButtonText}>Skip for now</Text>
              </TouchableOpacity>
            )}
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scrollContent: {
    padding: Spacing.xl,
    paddingBottom: 40,
  },
  header: {
    alignItems: 'center',
    marginBottom: Spacing.xxxl,
    marginTop: Spacing.xl,
  },
  iconContainer: {
    width: 72,
    height: 72,
    borderRadius: Radius.xl,
    backgroundColor: Colors.primaryLight,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.lg,
  },
  title: {
    fontSize: FontSize.xxl,
    fontWeight: FontWeight.bold,
    color: Colors.foreground,
    marginBottom: Spacing.sm,
  },
  subtitle: {
    fontSize: FontSize.md,
    color: Colors.foregroundSecondary,
    textAlign: 'center',
    lineHeight: 22,
    paddingHorizontal: Spacing.xl,
  },
  loader: {
    paddingVertical: 60,
  },
  card: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    padding: Spacing.xl,
    marginBottom: Spacing.lg,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  cardIcon: {
    width: 44,
    height: 44,
    borderRadius: Radius.md,
    backgroundColor: Colors.infoLight,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: Spacing.md,
  },
  cardTitleSection: {
    flex: 1,
  },
  cardTitle: {
    fontSize: FontSize.md,
    fontWeight: FontWeight.semibold,
    color: Colors.foreground,
    marginBottom: 2,
  },
  cardDesc: {
    fontSize: FontSize.sm,
    color: Colors.foregroundMuted,
    lineHeight: 18,
  },
  statusBadge: {
    backgroundColor: Colors.destructiveLight,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: Radius.full,
    marginLeft: Spacing.sm,
    marginTop: 2,
  },
  statusBadgeGranted: {
    backgroundColor: Colors.successLight,
  },
  statusText: {
    fontSize: 11,
    fontWeight: FontWeight.semibold,
    color: Colors.destructive,
  },
  statusTextGranted: {
    color: Colors.success,
  },
  grantedRow: {
    marginTop: Spacing.md,
    paddingVertical: 10,
    backgroundColor: Colors.successLight,
    borderRadius: Radius.sm,
    alignItems: 'center',
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  grantedText: {
    fontSize: FontSize.md,
    color: Colors.success,
    fontWeight: FontWeight.medium,
  },
  grantButton: {
    marginTop: Spacing.md,
    backgroundColor: Colors.primary,
    borderRadius: Radius.md,
    paddingVertical: Spacing.md,
    alignItems: 'center',
  },
  grantButtonText: {
    color: Colors.surface,
    fontSize: FontSize.md,
    fontWeight: FontWeight.semibold,
  },
  warningCard: {
    backgroundColor: Colors.warningLight,
    borderRadius: Radius.md,
    padding: Spacing.lg,
    marginBottom: Spacing.xl,
    flexDirection: 'row',
    gap: Spacing.md,
    alignItems: 'flex-start',
  },
  warningText: {
    fontSize: FontSize.sm,
    color: Colors.warning,
    lineHeight: 20,
    flex: 1,
  },
  continueButton: {
    backgroundColor: Colors.foregroundMuted,
    borderRadius: Radius.lg,
    paddingVertical: Spacing.lg,
    alignItems: 'center',
    marginBottom: Spacing.md,
    flexDirection: 'row',
    justifyContent: 'center',
    gap: Spacing.sm,
  },
  continueButtonReady: {
    backgroundColor: Colors.primary,
  },
  continueButtonText: {
    color: Colors.surface,
    fontSize: FontSize.lg,
    fontWeight: FontWeight.bold,
  },
  skipButton: {
    paddingVertical: Spacing.sm,
    alignItems: 'center',
  },
  skipButtonText: {
    fontSize: FontSize.md,
    color: Colors.foregroundMuted,
  },
});
