import { NativeModules, NativeEventEmitter, Platform } from 'react-native';
import { useTransactionStore } from '../store/useTransactionStore';

const { SmsReceiver } = NativeModules;

interface SmsEvent {
  amount: number;
  receiver: string;
  date: string;
  bank_app: string;
  raw_text: string;
  source: string;
}

class SmsListenerService {
  private emitter: NativeEventEmitter | null = null;

  // Check if SMS permission is granted
  async hasPermission(): Promise<boolean> {
    if (Platform.OS !== 'android') return false;
    try {
      return await SmsReceiver?.hasSmsPermission() ?? false;
    } catch {
      return false;
    }
  }

  // Request SMS permission (shows system dialog)
  async requestPermission(): Promise<boolean> {
    if (Platform.OS !== 'android') return false;
    try {
      return await SmsReceiver?.requestSmsPermission() ?? false;
    } catch {
      return false;
    }
  }

  // Retrieve any pending SMS messages captured while app was closed
  async getPendingMessages(): Promise<string[]> {
    if (Platform.OS !== 'android') return [];
    try {
      return (await SmsReceiver?.getPendingSmsMessages()) ?? [];
    } catch {
      return [];
    }
  }

  start() {
    if (Platform.OS !== 'android') return;

    try {
      this.emitter = new NativeEventEmitter(SmsReceiver);
      this.emitter.addListener('onSmsReceived', this.handleSms);
      SmsReceiver.startListening();
    } catch (error) {
      console.error('Failed to start SMS Listener:', error);
    }
  }

  stop() {
    try {
      this.emitter?.removeAllListeners('onSmsReceived');
      SmsReceiver?.stopListening();
      this.emitter = null;
    } catch (error) {
      console.error('Failed to stop SMS Listener:', error);
    }
  }

  private handleSms = (event: SmsEvent) => {
    const store = useTransactionStore.getState();
    store.addTransaction({
      amount: event.amount,
      receiver: event.receiver,
      date: event.date || new Date().toISOString(),
      source: 'SMS',
      raw_text: event.raw_text,
      bank_app: event.bank_app,
    });
  };
}

export const smsListener = new SmsListenerService();