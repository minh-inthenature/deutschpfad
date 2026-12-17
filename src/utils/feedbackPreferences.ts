type FeedbackPreference = 'soundEffects' | 'hapticFeedback';

const keys: Record<FeedbackPreference, string> = {
  soundEffects: 'deutschpfad.soundEffects',
  hapticFeedback: 'deutschpfad.hapticFeedback',
};

const preferences: Record<FeedbackPreference, boolean> = {
  soundEffects: true,
  hapticFeedback: true,
};

export function getFeedbackPreference(preference: FeedbackPreference): boolean {
  try {
    const stored = localStorage.getItem(keys[preference]);
    if (stored !== null) return stored !== 'false';
  } catch {
    // Keep feedback usable when local storage is unavailable.
  }
  return preferences[preference];
}

export function setFeedbackPreference(preference: FeedbackPreference, enabled: boolean): void {
  preferences[preference] = enabled;
  try {
    localStorage.setItem(keys[preference], String(enabled));
  } catch {
    // Keep the setting for the current session.
  }
}
