import { Platform } from 'react-native';
import { smsListener } from '../native/SmsListener';
import AsyncStorage from '@react-native-async-storage/async-storage';

export type PermissionStatus = {
  sms: boolean;
};

const PERMISSIONS_CACHE_KEY = '@upi_tracker_permissions_checked';

export const permissionsService = {
  async checkAll(): Promise<PermissionStatus> {
    const sms = await smsListener.hasPermission();
    return { sms };
  },

  async requestSms(): Promise<boolean> {
    return smsListener.requestPermission();
  },

  async isFirstLaunch(): Promise<boolean> {
    const checked = await AsyncStorage.getItem(PERMISSIONS_CACHE_KEY);
    return checked !== 'true';
  },

  async markPermissionsShown(): Promise<void> {
    await AsyncStorage.setItem(PERMISSIONS_CACHE_KEY, 'true');
  },

  async allGranted(): Promise<boolean> {
    const status = await permissionsService.checkAll();
    return status.sms;
  },

  startListeners() {
    if (Platform.OS === 'android') {
      smsListener.start();
    }
  },

  stopListeners() {
    smsListener.stop();
  },

  async processPendingMessages(): Promise<number> {
    if (Platform.OS !== 'android') return 0;

    const pendingSms = await smsListener.getPendingMessages();
    if (pendingSms.length === 0) return 0;

    const store = (await import('../store/useTransactionStore')).useTransactionStore.getState();
    let count = 0;

    for (const json of pendingSms) {
      try {
        const parsed = JSON.parse(json);
        await store.addTransaction({
          amount: parsed.amount,
          receiver: parsed.receiver,
          date: parsed.date || new Date().toISOString(),
          source: parsed.source,
          raw_text: parsed.raw_text,
          bank_app: parsed.bank_app,
        });
        count++;
        console.log('processPendingMessages: added', parsed.amount, parsed.receiver, parsed.bank_app);
      } catch (e) {
        console.error('processPendingMessages: failed to parse/add', json, e);
      }
    }

    return count;
  },
};
