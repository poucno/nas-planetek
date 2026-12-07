'use client';

import { useId, useState, type FormEvent } from 'react';
import { ApiError } from '@/api/api';
import { changePassword, deleteAccount, updateProfileUsername } from '@/api/apiProfileService';
import type { AuthUser } from '@/api/types';
import { gameText } from './gameText';
import styles from './AccountSettings.module.css';

const text = gameText.profile.account;
const USERNAME_PATTERN = /^[\p{L}\p{N}_.-]{3,50}$/u;
const MIN_PASSWORD_LENGTH = 8;
const MAX_PASSWORD_LENGTH = 128;

const errorText = (error: unknown) =>
  error instanceof ApiError ? error.message : gameText.auth.errors.unavailable;

type Status = { kind: 'success' | 'error'; message: string } | null;

type AccountSettingsProps = {
  user: AuthUser;
  onUserUpdated: (user: AuthUser) => void;
  onLogout: () => void;
};

function StatusMessage({ status }: { status: Status }) {
  if (!status) return null;
  return (
    <p className={status.kind === 'error' ? styles.error : styles.success} role={status.kind === 'error' ? 'alert' : 'status'}>
      {status.message}
    </p>
  );
}

function UsernameForm({ user, onUserUpdated }: Pick<AccountSettingsProps, 'user' | 'onUserUpdated'>) {
  const id = useId();
  const [draft, setDraft] = useState(user.username);
  const [status, setStatus] = useState<Status>(null);
  const [isSaving, setIsSaving] = useState(false);

  const trimmed = draft.trim();
  const isUnchanged = trimmed === user.username;

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSaving || isUnchanged) return;
    if (!USERNAME_PATTERN.test(trimmed)) {
      setStatus({ kind: 'error', message: gameText.auth.errors.username });
      return;
    }

    setIsSaving(true);
    setStatus(null);
    try {
      const updated = await updateProfileUsername(trimmed);
      onUserUpdated(updated);
      setDraft(updated.username);
      setStatus({ kind: 'success', message: text.usernameSaved });
    } catch (error) {
      setStatus({ kind: 'error', message: errorText(error) });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <section className={styles.card}>
      <h3 className={styles.title}>{text.usernameTitle}</h3>
      <form className={styles.form} onSubmit={submit} noValidate>
        <label className={styles.label} htmlFor={`${id}-username`}>
          {gameText.auth.usernameLabel}
        </label>
        <div className={styles.inlineRow}>
          <input
            id={`${id}-username`}
            className={styles.input}
            type="text"
            value={draft}
            autoComplete="username"
            maxLength={50}
            onChange={(event) => {
              setDraft(event.target.value);
              setStatus(null);
            }}
          />
          <button type="submit" className={styles.primary} disabled={isSaving || isUnchanged}>
            {text.saveUsername}
          </button>
        </div>
        <StatusMessage status={status} />
      </form>
    </section>
  );
}

function PasswordForm() {
  const id = useId();
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [repeat, setRepeat] = useState('');
  const [status, setStatus] = useState<Status>(null);
  const [isSaving, setIsSaving] = useState(false);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSaving) return;

    if (!current) {
      setStatus({ kind: 'error', message: gameText.auth.errors.passwordRequired });
      return;
    }
    if (next.length < MIN_PASSWORD_LENGTH || next.length > MAX_PASSWORD_LENGTH) {
      setStatus({ kind: 'error', message: gameText.auth.errors.passwordLength });
      return;
    }
    if (next !== repeat) {
      setStatus({ kind: 'error', message: text.passwordMismatch });
      return;
    }

    setIsSaving(true);
    setStatus(null);
    try {
      await changePassword(current, next);
      setCurrent('');
      setNext('');
      setRepeat('');
      setStatus({ kind: 'success', message: text.passwordSaved });
    } catch (error) {
      setStatus({ kind: 'error', message: errorText(error) });
    } finally {
      setIsSaving(false);
    }
  };

  const clearStatus = () => setStatus(null);

  return (
    <section className={styles.card}>
      <h3 className={styles.title}>{text.passwordTitle}</h3>
      <form className={styles.form} onSubmit={submit} noValidate>
        <label className={styles.label} htmlFor={`${id}-current`}>
          {text.currentPassword}
        </label>
        <input
          id={`${id}-current`}
          className={styles.input}
          type="password"
          value={current}
          autoComplete="current-password"
          maxLength={MAX_PASSWORD_LENGTH}
          onChange={(event) => {
            setCurrent(event.target.value);
            clearStatus();
          }}
        />
        <label className={styles.label} htmlFor={`${id}-new`}>
          {text.newPassword} <span className={styles.hint}>({gameText.auth.passwordHint})</span>
        </label>
        <input
          id={`${id}-new`}
          className={styles.input}
          type="password"
          value={next}
          autoComplete="new-password"
          maxLength={MAX_PASSWORD_LENGTH}
          onChange={(event) => {
            setNext(event.target.value);
            clearStatus();
          }}
        />
        <label className={styles.label} htmlFor={`${id}-repeat`}>
          {text.confirmPassword}
        </label>
        <input
          id={`${id}-repeat`}
          className={styles.input}
          type="password"
          value={repeat}
          autoComplete="new-password"
          maxLength={MAX_PASSWORD_LENGTH}
          onChange={(event) => {
            setRepeat(event.target.value);
            clearStatus();
          }}
        />
        <div className={styles.actions}>
          <button type="submit" className={styles.primary} disabled={isSaving}>
            {text.savePassword}
          </button>
        </div>
        <StatusMessage status={status} />
      </form>
    </section>
  );
}

function DeleteAccount({ onDeleted }: { onDeleted: () => void }) {
  const id = useId();
  const [isConfirming, setIsConfirming] = useState(false);
  const [password, setPassword] = useState('');
  const [status, setStatus] = useState<Status>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const cancel = () => {
    setIsConfirming(false);
    setPassword('');
    setStatus(null);
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isDeleting) return;
    if (!password) {
      setStatus({ kind: 'error', message: gameText.auth.errors.passwordRequired });
      return;
    }

    setIsDeleting(true);
    setStatus(null);
    try {
      await deleteAccount(password);
      onDeleted();
    } catch (error) {
      setStatus({ kind: 'error', message: errorText(error) });
      setIsDeleting(false);
    }
  };

  return (
    <section className={`${styles.card} ${styles.danger}`}>
      <h3 className={styles.title}>{text.dangerTitle}</h3>
      <p className={styles.description}>{text.dangerDescription}</p>
      {isConfirming ? (
        <form className={styles.form} onSubmit={submit} noValidate>
          <label className={styles.label} htmlFor={`${id}-delete`}>
            {text.deletePasswordLabel}
          </label>
          <input
            id={`${id}-delete`}
            className={styles.input}
            type="password"
            value={password}
            autoComplete="current-password"
            maxLength={MAX_PASSWORD_LENGTH}
            autoFocus
            onChange={(event) => {
              setPassword(event.target.value);
              setStatus(null);
            }}
          />
          <div className={styles.actions}>
            <button type="submit" className={styles.destructive} disabled={isDeleting}>
              {text.deleteConfirm}
            </button>
            <button type="button" className={styles.secondary} onClick={cancel} disabled={isDeleting}>
              {text.deleteCancel}
            </button>
          </div>
          <StatusMessage status={status} />
        </form>
      ) : (
        <div className={styles.actions}>
          <button type="button" className={styles.destructiveOutline} onClick={() => setIsConfirming(true)}>
            {text.deleteStart}
          </button>
        </div>
      )}
    </section>
  );
}

function AccountSettings({ user, onUserUpdated, onLogout }: AccountSettingsProps) {
  return (
    <div className={styles.stack}>
      <UsernameForm user={user} onUserUpdated={onUserUpdated} />
      <PasswordForm />
      <section className={styles.card}>
        <h3 className={styles.title}>{text.sessionTitle}</h3>
        <p className={styles.description}>{text.sessionDescription}</p>
        <div className={styles.actions}>
          <button type="button" className={styles.secondary} onClick={onLogout}>
            {text.logout}
          </button>
        </div>
      </section>
      <DeleteAccount onDeleted={onLogout} />
    </div>
  );
}

export default AccountSettings;
