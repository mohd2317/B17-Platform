import { type FormEvent, useState } from 'react';
import { api } from './api';
import TurnstileWidget from './TurnstileWidget';

interface ForgotPasswordModalProps {
  defaultRole: 'student' | 'college';
  onClose: () => void;
}

export default function ForgotPasswordModal({
  defaultRole,
  onClose,
}: ForgotPasswordModalProps) {
  const [role, setRole] = useState<'student' | 'college'>(defaultRole);
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [turnstileToken, setTurnstileToken] = useState('');
  const [resetKey, setResetKey] = useState(0);
  const [otpSent, setOtpSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const handleSendOtp = async () => {
    setError('');
    setNotice('');
    if (!email.trim()) {
      setError('Please enter your registered email.');
      return;
    }
    if (!turnstileToken) {
      setError('Please complete the captcha check first.');
      return;
    }
    setLoading(true);
    try {
      await api.sendOtp(email.trim(), turnstileToken);
      setOtpSent(true);
      setNotice('OTP sent! Check your email inbox (and Spam folder).');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not send OTP.');
    } finally {
      setLoading(false);
      setTurnstileToken('');
      setResetKey((k) => k + 1);
    }
  };

  const handleReset = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setNotice('');
    setLoading(true);
    try {
      const res = await api.resetPassword({
        role,
        email: email.trim(),
        otp: otp.trim(),
        newPassword,
      });
      setNotice(res.message || 'Password updated! You can login now.');
      setOtp('');
      setNewPassword('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Password reset failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4">
      <div className="w-full max-w-md rounded-3xl border border-[#A2B5A0]/50 bg-white p-6 shadow-xl">
        <div className="flex items-center justify-between">
          <h3 className="text-xl font-bold text-[#1F3D2E]">Reset Password</h3>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg px-2 py-1 text-sm text-[#5A4A3A] hover:bg-[#F8F7F4]"
          >
            ✕
          </button>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2 rounded-xl bg-[#F8F7F4] p-1">
          <button
            type="button"
            onClick={() => setRole('student')}
            className={`rounded-lg py-1.5 text-xs font-semibold ${
              role === 'student' ? 'bg-[#1F3D2E] text-white' : 'text-[#5A4A3A]'
            }`}
          >
            Student
          </button>
          <button
            type="button"
            onClick={() => setRole('college')}
            className={`rounded-lg py-1.5 text-xs font-semibold ${
              role === 'college' ? 'bg-[#4C6A73] text-white' : 'text-[#5A4A3A]'
            }`}
          >
            School / College
          </button>
        </div>

        {error && (
          <div className="mt-3 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
            {error}
          </div>
        )}
        {notice && (
          <div className="mt-3 rounded-xl border border-[#6B7F4E]/40 bg-[#6B7F4E]/10 px-3 py-2 text-xs text-[#1F3D2E]">
            {notice}
          </div>
        )}

        <form onSubmit={handleReset} className="mt-4 space-y-3">
          <div className="flex gap-2">
            <input
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Registered Email"
              className="flex-1 rounded-xl border border-[#A2B5A0] bg-[#F8F7F4] px-3 py-2 text-sm outline-none focus:border-[#1F3D2E]"
            />
            <button
              type="button"
              onClick={handleSendOtp}
              disabled={loading}
              className="whitespace-nowrap rounded-xl border border-[#1F3D2E] px-3 py-2 text-xs font-semibold text-[#1F3D2E] hover:bg-[#1F3D2E] hover:text-white disabled:opacity-60"
            >
              {otpSent ? 'Resend' : 'Send OTP'}
            </button>
          </div>

          {!otpSent && <TurnstileWidget onVerify={setTurnstileToken} resetKey={resetKey} />}

          {otpSent && (
            <>
              <input
                required
                maxLength={6}
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                placeholder="Enter 6-digit OTP"
                className="w-full rounded-xl border border-[#A2B5A0] bg-[#F8F7F4] px-3 py-2 text-sm outline-none focus:border-[#1F3D2E]"
              />
              <input
                required
                type="password"
                minLength={6}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="New Password (min 6 chars)"
                className="w-full rounded-xl border border-[#A2B5A0] bg-[#F8F7F4] px-3 py-2 text-sm outline-none focus:border-[#1F3D2E]"
              />
              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-xl bg-[#1F3D2E] py-2.5 text-sm font-semibold text-white hover:bg-[#6B7F4E] disabled:opacity-60"
              >
                {loading ? 'Updating...' : 'Update Password'}
              </button>
            </>
          )}
        </form>
      </div>
    </div>
  );
}
