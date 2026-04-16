import { useState, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { authApi } from '../api';
import { Briefcase, Mail, KeyRound, Lock, ArrowLeft, CheckCircle } from 'lucide-react';
import toast from 'react-hot-toast';

// Step 1 — Enter email
const StepEmail = ({ onNext }) => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await authApi.forgotPassword(email);
      toast.success('OTP sent to your email');
      onNext(email);
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to send OTP');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="flex flex-col items-center mb-2">
        <div style={{ background: 'var(--brand-light)' }} className="rounded-full p-3 mb-3">
          <Mail size={24} style={{ color: 'var(--brand)' }} />
        </div>
        <h2 style={{ color: 'var(--text-primary)' }} className="text-xl font-bold">Forgot password?</h2>
        <p style={{ color: 'var(--text-secondary)' }} className="text-sm mt-1 text-center">
          Enter your email and we'll send you a one-time code
        </p>
      </div>

      <div>
        <label style={{ color: 'var(--text-secondary)' }} className="block text-sm font-medium mb-1.5">Email address</label>
        <input className="input" type="email" required value={email}
          onChange={e => setEmail(e.target.value)} placeholder="you@example.com" />
      </div>

      <button type="submit" disabled={loading} className="btn-primary w-full">
        {loading
          ? <><span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> Sending…</>
          : 'Send OTP'
        }
      </button>
    </form>
  );
};

// Step 2 — Enter OTP
const StepOtp = ({ email, onNext, onBack }) => {
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const refs = useRef([]);

  const handleChange = (i, val) => {
    if (!/^\d?$/.test(val)) return;
    const next = [...otp];
    next[i] = val;
    setOtp(next);
    if (val && i < 5) refs.current[i + 1]?.focus();
  };

  const handleKeyDown = (i, e) => {
    if (e.key === 'Backspace' && !otp[i] && i > 0) {
      refs.current[i - 1]?.focus();
    }
  };

  const handlePaste = (e) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    const next = [...otp];
    for (let i = 0; i < pasted.length; i++) next[i] = pasted[i];
    setOtp(next);
    refs.current[Math.min(pasted.length, 5)]?.focus();
  };

  const handleResend = async () => {
    setResending(true);
    try {
      await authApi.forgotPassword(email);
      toast.success('New OTP sent');
    } catch (err) {
      toast.error('Failed to resend OTP');
    } finally {
      setResending(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const code = otp.join('');
    if (code.length < 6) { toast.error('Enter all 6 digits'); return; }
    setLoading(true);
    try {
      await authApi.verifyOtp(email, code);
      onNext(code);
    } catch (err) {
      toast.error(err.response?.data?.error || 'Invalid or expired OTP');
      setOtp(['', '', '', '', '', '']);
      refs.current[0]?.focus();
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="flex flex-col items-center mb-2">
        <div style={{ background: 'var(--brand-light)' }} className="rounded-full p-3 mb-3">
          <KeyRound size={24} style={{ color: 'var(--brand)' }} />
        </div>
        <h2 style={{ color: 'var(--text-primary)' }} className="text-xl font-bold">Check your email</h2>
        <p style={{ color: 'var(--text-secondary)' }} className="text-sm mt-1 text-center">
          We sent a 6-digit code to <strong>{email}</strong>
        </p>
      </div>

      {/* OTP boxes */}
      <div className="flex justify-center gap-2" onPaste={handlePaste}>
        {otp.map((digit, i) => (
          <input
            key={i}
            ref={el => refs.current[i] = el}
            className="otp-input"
            type="text"
            inputMode="numeric"
            maxLength={1}
            value={digit}
            onChange={e => handleChange(i, e.target.value)}
            onKeyDown={e => handleKeyDown(i, e)}
          />
        ))}
      </div>

      <button type="submit" disabled={loading || otp.join('').length < 6} className="btn-primary w-full">
        {loading
          ? <><span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> Verifying…</>
          : 'Verify OTP'
        }
      </button>

      <div className="flex items-center justify-between text-sm">
        <button type="button" onClick={onBack} style={{ color: 'var(--text-secondary)' }}
          className="flex items-center gap-1 hover:underline">
          <ArrowLeft size={14} /> Change email
        </button>
        <button type="button" onClick={handleResend} disabled={resending}
          style={{ color: 'var(--brand)' }} className="font-medium hover:underline disabled:opacity-50">
          {resending ? 'Sending…' : 'Resend code'}
        </button>
      </div>
    </form>
  );
};

// Step 3 — New password
const StepReset = ({ email, otp, onDone }) => {
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (password !== confirm) { toast.error('Passwords do not match'); return; }
    if (password.length < 6) { toast.error('Password must be at least 6 characters'); return; }
    setLoading(true);
    try {
      await authApi.resetPassword(email, otp, password);
      toast.success('Password reset successfully!');
      onDone();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to reset password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="flex flex-col items-center mb-2">
        <div style={{ background: 'var(--brand-light)' }} className="rounded-full p-3 mb-3">
          <Lock size={24} style={{ color: 'var(--brand)' }} />
        </div>
        <h2 style={{ color: 'var(--text-primary)' }} className="text-xl font-bold">Set new password</h2>
        <p style={{ color: 'var(--text-secondary)' }} className="text-sm mt-1 text-center">
          Choose a strong password for your account
        </p>
      </div>

      <div>
        <label style={{ color: 'var(--text-secondary)' }} className="block text-sm font-medium mb-1.5">New password</label>
        <input className="input" type="password" required minLength={6} value={password}
          onChange={e => setPassword(e.target.value)} placeholder="Min. 6 characters" />
      </div>

      <div>
        <label style={{ color: 'var(--text-secondary)' }} className="block text-sm font-medium mb-1.5">Confirm password</label>
        <input className="input" type="password" required value={confirm}
          onChange={e => setConfirm(e.target.value)} placeholder="Repeat your password" />
      </div>

      <button type="submit" disabled={loading} className="btn-primary w-full">
        {loading
          ? <><span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> Resetting…</>
          : 'Reset password'
        }
      </button>
    </form>
  );
};

// Step 4 — Success
const StepSuccess = () => (
  <div className="flex flex-col items-center text-center space-y-4 py-4">
    <div className="rounded-full p-3" style={{ background: '#d1fae5' }}>
      <CheckCircle size={28} style={{ color: '#065f46' }} />
    </div>
    <h2 style={{ color: 'var(--text-primary)' }} className="text-xl font-bold">Password reset!</h2>
    <p style={{ color: 'var(--text-secondary)' }} className="text-sm">
      Your password has been updated. You can now sign in with your new password.
    </p>
    <Link to="/login" className="btn-primary w-full justify-center">Go to Sign in</Link>
  </div>
);

// Main component
const ForgotPassword = () => {
  const [step, setStep] = useState(1); // 1=email, 2=otp, 3=reset, 4=done
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-10" style={{ background: 'var(--bg-base)' }}>
      <div className="w-full max-w-sm">
        {/* Logo */}
        <div className="flex flex-col items-center mb-8">
          <Link to="/" className="flex items-center gap-2">
            <div style={{ background: 'var(--brand)' }} className="rounded-xl p-2.5">
              <Briefcase size={22} color="#fff" />
            </div>
            <span style={{ color: 'var(--brand)' }} className="font-bold text-xl">JobPortal</span>
          </Link>
        </div>

        {/* Step indicator */}
        {step < 4 && (
          <div className="flex items-center justify-center gap-2 mb-6">
            {[1, 2, 3].map(s => (
              <div key={s} className="flex items-center gap-2">
                <div
                  style={{
                    background: s <= step ? 'var(--brand)' : 'var(--border)',
                    color: s <= step ? '#fff' : 'var(--text-muted)',
                  }}
                  className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-colors"
                >
                  {s < step ? '✓' : s}
                </div>
                {s < 3 && <div className="w-8 h-0.5 transition-colors" style={{ background: s < step ? 'var(--brand)' : 'var(--border)' }} />}
              </div>
            ))}
          </div>
        )}

        <div className="card p-6">
          {step === 1 && (
            <StepEmail onNext={(e) => { setEmail(e); setStep(2); }} />
          )}
          {step === 2 && (
            <StepOtp
              email={email}
              onNext={(code) => { setOtp(code); setStep(3); }}
              onBack={() => setStep(1)}
            />
          )}
          {step === 3 && (
            <StepReset email={email} otp={otp} onDone={() => setStep(4)} />
          )}
          {step === 4 && <StepSuccess />}
        </div>

        {step < 4 && (
          <p style={{ color: 'var(--text-secondary)' }} className="text-center text-sm mt-4">
            Remember your password?{' '}
            <Link to="/login" style={{ color: 'var(--brand)' }} className="font-semibold hover:underline">Sign in</Link>
          </p>
        )}
      </div>
    </div>
  );
};

export default ForgotPassword;
