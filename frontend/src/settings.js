const SETTINGS_KEY = 'wordle-settings';

export function readSettings() {
  try {
    const stored = JSON.parse(localStorage.getItem(SETTINGS_KEY));
    return { autosubmitOnFilled: stored?.autosubmitOnFilled === true };
  } catch {
    return { autosubmitOnFilled: false };
  }
}

export function saveSettings(settings) {
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
}
