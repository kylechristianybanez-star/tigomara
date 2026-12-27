import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import type { PaymentReminder } from '@tigomara/shared';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldPlaySound: true,
    shouldSetBadge: true,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export async function configureNotificationChannels(): Promise<void> {
  if (Platform.OS !== 'android') return;
  await Notifications.setNotificationChannelAsync('payment-reminders', {
    name: 'Payment Reminders',
    importance: Notifications.AndroidImportance.HIGH,
    vibrationPattern: [0, 250, 150, 250],
    lightColor: '#D4AF63',
  });
  await Notifications.setNotificationChannelAsync('budget-alerts', {
    name: 'Budget Alerts',
    importance: Notifications.AndroidImportance.DEFAULT,
    lightColor: '#D4AF63',
  });
}

export async function requestNotificationPermission(): Promise<'granted' | 'denied'> {
  await configureNotificationChannels();
  const existing = await Notifications.getPermissionsAsync();
  if (existing.granted) return 'granted';
  const req = await Notifications.requestPermissionsAsync();
  return req.granted ? 'granted' : 'denied';
}

export async function schedulePaymentReminderNotifications(rem: PaymentReminder): Promise<string[]> {
  if (rem.status !== 'upcoming') return [];
  const perm = await Notifications.getPermissionsAsync();
  if (!perm.granted) return [];

  const [y, m, d] = rem.due_date.split('-').map(Number);
  const ids: string[] = [];
  const offsets = rem.reminder_offsets_days?.length ? rem.reminder_offsets_days : [7, 3, 1, 0];

  for (const offset of offsets) {
    const triggerDate = new Date(y, m - 1, d - offset, 9, 0, 0);
    if (triggerDate.getTime() <= Date.now()) continue;
    const id = await Notifications.scheduleNotificationAsync({
      content: {
        title: `Tigomara: ${rem.name}`,
        body: offset === 0 ? `Due today — ₱${rem.amount.toFixed(2)}` : `Due in ${offset} day(s) — ₱${rem.amount.toFixed(2)}`,
        data: { reminderId: rem.id },
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: triggerDate,
        channelId: 'payment-reminders',
      },
    });
    ids.push(id);
  }
  return ids;
}

export async function sendBudgetThresholdAlert(name: string, percentUsed: number): Promise<void> {
  const perm = await Notifications.getPermissionsAsync();
  if (!perm.granted) return;
  await Notifications.scheduleNotificationAsync({
    content: {
      title: `Budget Alert: ${name}`,
      body: `You have used ${percentUsed}% of this budget.`,
    },
    trigger: null,
  });
}
