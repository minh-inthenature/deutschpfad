import { Capacitor } from '@capacitor/core';
import { Haptics, ImpactStyle, NotificationType } from '@capacitor/haptics';
import { getFeedbackPreference } from './feedbackPreferences';

function canVibrate(): boolean {
  return Capacitor.isNativePlatform() && getFeedbackPreference('hapticFeedback');
}

async function vibrate(effect: () => Promise<void>): Promise<void> {
  try {
    if (canVibrate()) await effect();
  } catch {
    // Missing native plugins and unsupported hardware are safe to ignore.
  }
}

export function hapticTap(): Promise<void> {
  return vibrate(() => Haptics.impact({ style: ImpactStyle.Light }));
}

export function hapticSuccess(): Promise<void> {
  return vibrate(() => Haptics.notification({ type: NotificationType.Success }));
}

export function hapticError(): Promise<void> {
  return vibrate(() => Haptics.notification({ type: NotificationType.Error }));
}

export function hapticCelebration(): Promise<void> {
  return vibrate(async () => {
    await Haptics.impact({ style: ImpactStyle.Medium });
    // The bridge resolves before the native impact pattern has finished.
    await new Promise<void>((resolve) => setTimeout(resolve, 100));
    if (canVibrate()) await Haptics.notification({ type: NotificationType.Success });
  });
}

export function hapticSelectionStart(): Promise<void> {
  return vibrate(() => Haptics.selectionStart());
}

export function hapticSelectionChanged(): Promise<void> {
  return vibrate(() => Haptics.selectionChanged());
}

export function hapticSelectionEnd(): Promise<void> {
  return vibrate(() => Haptics.selectionEnd());
}
