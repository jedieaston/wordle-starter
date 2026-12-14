import { useEffect, useRef, useState } from 'react';
import { saveSettings } from './settings.js';

export default function Settings({ settings, onSave, onClose }) {
  const dialog = useRef(null);
  const [autosubmitOnFilled, setAutosubmitOnFilled] = useState(settings.autosubmitOnFilled);
  const [error, setError] = useState('');

  useEffect(() => {
    const element = dialog.current;
    element.showModal();
    return () => element.close();
  }, []);

  function save(event) {
    event.preventDefault();
    const next = { autosubmitOnFilled };
    try {
      saveSettings(next);
      onSave(next);
      onClose();
    } catch {
      setError('Could not save settings to local storage.');
    }
  }

  return (
    <dialog
      ref={dialog}
      aria-labelledby="settings-title"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
    >
      <button type="button" aria-label="Close settings without saving" onClick={onClose} style={{ float: 'right' }}>
        ×
      </button>
      <h2 id="settings-title">Settings</h2>
      <form onSubmit={save}>
        <label>
          <input
            type="checkbox"
            checked={autosubmitOnFilled}
            onChange={(event) => setAutosubmitOnFilled(event.target.checked)}
            style={{ width: 'auto' }}
          />
          Autosubmit on filled? (instead of clicking enter).
        </label>
        <button type="submit">Save</button>
      </form>
      {error && <p role="alert">{error}</p>}
    </dialog>
  );
}
