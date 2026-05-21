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
            <Text style={styles.icon}>💳</Text>
          </View>
          <Text style={styles.title}>UPI Expense Tracker</Text>
          <Text style={styles.subtitle}>
            Grant SMS permission to automatically detect your UPI payments
          </Text>
        </View>

        {isLoading ? (
          <ActivityIndicator size="large" color="#6C5CE7" style={styles.loader} />
        ) : (
          <>
            <View style={styles.card}>
              <View style={styles.cardHeader}>
                <View style={styles.cardIcon}>
                  <Text style={styles.cardIconText}>📩</Text>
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
                  <Text style={styles.grantedText}>SMS permission granted</Text>
                </View>
              ) : (
                <TouchableOpacity
                  style={styles.grantButton}
                  onPress={handleRequestSms}
                  disabled={requestingSms}
                >
                  {requestingSms ? (
                    <ActivityIndicator size="small" color="#FFF" />
                  ) : (
                    <Text style={styles.grantButtonText}>Allow SMS Access</Text>
                  )}
                </TouchableOpacity>
              )}
            </View>

            {!smsGranted && (
              <View style={styles.summaryCard}>
                <Text style={styles.warningText}>
                  SMS permission is needed for the app to detect payments automatically.
                </Text>
              </View>
            )}

            <TouchableOpacity
              style={[styles.continueButton, smsGranted && styles.continueButtonReady]}
              onPress={handleContinue}
            >
              <Text style={styles.continueButtonText}>
                {smsGranted ? "Let's Go" : 'Continue'}
              </Text>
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
    backgroundColor: '#F8F9FA',
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 40,
  },
  header: {
    alignItems: 'center',
    marginBottom: 32,
    marginTop: 20,
  },
  iconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#6C5CE7',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  icon: {
    fontSize: 36,
  },
  title: {
    fontSize: 26,
    fontWeight: '700',
    color: '#2D3436',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 15,
    color: '#636E72',
    textAlign: 'center',
    lineHeight: 22,
    paddingHorizontal: 16,
  },
  loader: {
    paddingVertical: 60,
  },
  card: {
    backgroundColor: '#FFF',
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 3,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  cardIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: '#F0EEFF',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
  },
  cardIconText: {
    fontSize: 22,
  },
  cardTitleSection: {
    flex: 1,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2D3436',
    marginBottom: 4,
  },
  cardDesc: {
    fontSize: 13,
    color: '#B2BEC3',
    lineHeight: 18,
  },
  statusBadge: {
    backgroundColor: '#FFF0F0',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    marginLeft: 8,
    marginTop: 2,
  },
  statusBadgeGranted: {
    backgroundColor: '#E8FFF0',
  },
  statusText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#E74C3C',
  },
  statusTextGranted: {
    color: '#27AE60',
  },
  grantedRow: {
    marginTop: 14,
    paddingVertical: 10,
    backgroundColor: '#F0FFF4',
    borderRadius: 8,
    alignItems: 'center',
  },
  grantedText: {
    fontSize: 14,
    color: '#27AE60',
    fontWeight: '500',
  },
  grantButton: {
    marginTop: 14,
    backgroundColor: '#6C5CE7',
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: 'center',
  },
  grantButtonText: {
    color: '#FFF',
    fontSize: 15,
    fontWeight: '600',
  },
  summaryCard: {
    backgroundColor: '#FFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 24,
  },
  warningText: {
    fontSize: 13,
    color: '#E67E22',
    lineHeight: 18,
  },
  continueButton: {
    backgroundColor: '#A29BFE',
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: 'center',
    marginBottom: 12,
  },
  continueButtonReady: {
    backgroundColor: '#6C5CE7',
  },
  continueButtonText: {
    color: '#FFF',
    fontSize: 17,
    fontWeight: '700',
  },
  skipButton: {
    paddingVertical: 8,
    alignItems: 'center',
  },
  skipButtonText: {
    fontSize: 14,
    color: '#B2BEC3',
  },
});
