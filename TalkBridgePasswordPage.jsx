import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Coffee, Lock } from 'lucide-react';
import { talkBridgeConfigured, talkBridgeSupabase as sb } from './lib/talkbridgeSupabase.js';

export default function TalkBridgePasswordPage() {
  const navigate = useNavigate();
  const [ready, setReady] = useState(false);
  const [validRecovery, setValidRecovery] = useState(false);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState(false);

  useEffect(() => {
    if (!talkBridgeConfigured || !sb) {
      setNotice('TalkBridge connection is not configured.');
      setError(true);
      setReady(true);
      return;
    }

    let active = true;
    let recoveryEventReceived = false;

    const { data } = sb.auth.onAuthStateChange((event, session) => {
      if (!active) return;

      if (event === 'PASSWORD_RECOVERY' && session) {
        recoveryEventReceived = true;
        setValidRecovery(true);
        setNotice('Recovery link verified. Choose a new password.');
        setError(false);
        setReady(true);
      }
    });

    const hasCode = new URLSearchParams(window.location.search).has('code');
    const hashParams = new URLSearchParams(window.location.hash.replace(/^#/, ''));
    const hasRecoveryHash =
      hashParams.get('type') === 'recovery' &&
      Boolean(hashParams.get('access_token'));

    if (hasCode || hasRecoveryHash) {
      sb.auth.getSession().then(({ data: sessionData, error: sessionError }) => {
        if (!active || recoveryEventReceived) return;

        if (sessionError) {
          setNotice(`Recovery link could not be verified: ${sessionError.message}`);
          setError(true);
          setReady(true);
          return;
        }

        if (sessionData?.session) {
          setValidRecovery(true);
          setNotice('Recovery session detected. Choose a new password.');
          setError(false);
        } else {
          setNotice('The recovery link is invalid or has expired. Request a new one.');
          setError(true);
        }
        setReady(true);
      });
    } else {
      setNotice('Open this page using the password recovery link sent to your email. A normal signed-in session is not sufficient.');
      setError(true);
      setReady(true);
    }

    return () => {
      active = false;
      data.subscription.unsubscribe();
    };
  }, []);

  async function updatePassword(event) {
    event.preventDefault();

    if (!validRecovery || !sb || busy) return;

    if (password.length < 8) {
      setNotice('Use a password with at least 8 characters.');
      setError(true);
      return;
    }

    if (password !== confirmPassword) {
      setNotice('The passwords do not match.');
      setError(true);
      return;
    }

    setBusy(true);
    setNotice('');
    setError(false);

    try {
      const { error: updateError } = await sb.auth.updateUser({ password });
      if (updateError) throw updateError;

      const { error: signOutError } = await sb.auth.signOut();
      if (signOutError) throw signOutError;

      navigate('/talkbridge', { replace: true });
    } catch (e) {
      setNotice(`Password update failed: ${e.message}`);
      setError(true);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="tb-page">
      <header className="tb-top">
        <Link to="/talkbridge" className="tb-brand">
          <span className="tb-brand-icon"><Coffee /></span>
          <span>OWJ AL-AREEM<small>COFFEE SHOP · TALKBRIDGE</small></span>
        </Link>
        <Link to="/talkbridge" className="tb-back">
          <ArrowLeft size={16} /> Back to sign in
        </Link>
      </header>

      <main className="tb-auth tb-password-page">
        <div className="tb-cup"><Lock size={27} /></div>
        <p className="tb-kicker">ACCOUNT RECOVERY</p>
        <h1>Set a <span>new password</span></h1>
        <p>Choose a new password for your TalkBridge account.</p>

        {!ready ? (
          <p className="tb-notice">Verifying your recovery link…</p>
        ) : validRecovery ? (
          <form onSubmit={updatePassword}>
            <label>
              New password
              <input
                type="password"
                autoComplete="new-password"
                minLength={8}
                required
                value={password}
                onChange={e => setPassword(e.target.value)}
              />
            </label>
            <label>
              Confirm new password
              <input
                type="password"
                autoComplete="new-password"
                minLength={8}
                required
                value={confirmPassword}
                onChange={e => setConfirmPassword(e.target.value)}
              />
            </label>
            <button className="tb-primary" disabled={busy}>
              {busy ? 'Updating password…' : 'Update password'}
            </button>
          </form>
        ) : null}

        {notice && (
          <p className={error ? 'tb-notice error' : 'tb-notice'}>
            {notice}
          </p>
        )}

        <Link to="/talkbridge" className="tb-switch tb-recovery-back">
          Return to TalkBridge sign in
        </Link>
      </main>

      <footer className="tb-footer">OWJ AL-AREEM · COFFEE SHOP · TALKBRIDGE</footer>
    </div>
  );
}