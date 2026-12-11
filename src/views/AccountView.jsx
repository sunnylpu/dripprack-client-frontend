import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { api } from '../lib/apiClient.js';
import { formatCents } from '../lib/formatters.js';
import { User, LogOut, Package, MapPin, Loader2, ArrowRight, Check, Mail, Smartphone, KeyRound } from 'lucide-react';

export function AccountView() {
  const {
    user,
    isAuthenticated,
    isLoading: authLoading,
    loginWithGoogle,
    loginWithFirebaseEmail,
    sendFirebasePasswordReset,
    sendPhoneOtp,
    verifyPhoneOtp,
    logout
  } = useAuth();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const redirectUrl = searchParams.get('redirect') || '/';

  // Channel: 'email' | 'phone'
  const [authChannel, setAuthChannel] = useState('email');
  // Email mode: 'login' | 'register' | 'reset'
  const [authMode, setAuthMode] = useState('login');
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: ''
  });

  // Phone OTP state
  const [phoneCountryCode, setPhoneCountryCode] = useState('+91');
  const [phoneInput, setPhoneInput] = useState('');
  const [phoneName, setPhoneName] = useState('');
  const [otpConfirmation, setOtpConfirmation] = useState(null);
  const [otpCode, setOtpCode] = useState('');
  const [resendCooldown, setResendCooldown] = useState(0);

  const [authError, setAuthError] = useState('');
  const [authNotice, setAuthNotice] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Authenticated state data
  const [orders, setOrders] = useState([]);
  const [loadingOrders, setLoadingOrders] = useState(false);
  const [addresses, setAddresses] = useState([]);

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const t = setTimeout(() => setResendCooldown((prev) => Math.max(0, prev - 1)), 1000);
    return () => clearTimeout(t);
  }, [resendCooldown]);

  useEffect(() => {
    if (isAuthenticated) {
      setLoadingOrders(true);
      Promise.allSettled([
        api.orders.getMyOrders({ limit: 20 }),
        api.addresses.list()
      ]).then(([ordersRes, addrRes]) => {
        if (ordersRes.status === 'fulfilled') {
          setOrders(ordersRes.value?.data?.items || ordersRes.value?.data || []);
        }
        if (addrRes.status === 'fulfilled') {
          setAddresses(addrRes.value?.data || []);
        }
        setLoadingOrders(false);
      });
    }
  }, [isAuthenticated]);

  const handleGoogleLogin = async () => {
    setAuthError('');
    setAuthNotice('');
    setSubmitting(true);
    try {
      await loginWithGoogle();
      if (redirectUrl) navigate(redirectUrl);
    } catch (err) {
      setAuthError(err.message || 'Google authentication failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    setAuthError('');
    setAuthNotice('');
    setSubmitting(true);

    try {
      if (authMode === 'reset') {
        await sendFirebasePasswordReset(formData.email);
        setAuthNotice(`Password reset link sent to ${formData.email}. Check your inbox.`);
        setAuthMode('login');
      } else if (authMode === 'login') {
        await loginWithFirebaseEmail({
          email: formData.email,
          password: formData.password,
          mode: 'login'
        });
        if (redirectUrl) navigate(redirectUrl);
      } else {
        if (formData.password !== formData.confirmPassword) {
          throw new Error('Passwords do not match');
        }
        await loginWithFirebaseEmail({
          email: formData.email,
          password: formData.password,
          mode: 'register',
          name: formData.name
        });
        if (redirectUrl) navigate(redirectUrl);
      }
    } catch (err) {
      setAuthError(err.message || 'Authentication failed. Please verify credentials.');
    } finally {
      setSubmitting(false);
    }
  };

  const formatE164Phone = (rawPhone, code) => {
    const cleaned = rawPhone.replace(/[\s\-()]/g, '');
    if (cleaned.startsWith('+')) return cleaned;
    const digitsOnly = cleaned.replace(/\D/g, '');
    return `${code}${digitsOnly}`;
  };

  const handleSendPhoneOtp = async (e) => {
    e?.preventDefault();
    setAuthError('');
    setAuthNotice('');
    const formattedPhone = formatE164Phone(phoneInput, phoneCountryCode);
    if (!/^\+[1-9]\d{7,14}$/.test(formattedPhone)) {
      setAuthError('Please enter a valid mobile number (e.g. 9876543210).');
      return;
    }

    setSubmitting(true);
    try {
      const confirmation = await sendPhoneOtp(formattedPhone, 'recaptcha-container');
      setOtpConfirmation(confirmation);
      setResendCooldown(30);
      setAuthNotice(`OTP sent via SMS to ${formattedPhone}`);
    } catch (err) {
      setAuthError(err.message || 'Could not send OTP to that phone number.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    if (!otpConfirmation || !otpCode.trim()) return;
    setAuthError('');
    setSubmitting(true);
    try {
      await verifyPhoneOtp(otpConfirmation, otpCode, phoneName);
      if (redirectUrl) navigate(redirectUrl);
    } catch (err) {
      setAuthError(err.message || 'Invalid OTP code.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  if (authLoading) {
    return (
      <div className="py-24 flex items-center justify-center">
        <Loader2 size={24} className="animate-spin text-niksen-black" />
      </div>
    );
  }

  // 1. UNAUTHENTICATED STATE: Google + Email/Password + Phone OTP via Firebase Auth
  if (!isAuthenticated) {
    return (
      <div className="max-w-md mx-auto px-6 py-14 md:py-20 space-y-6">
        <div className="text-center space-y-2">
          <span className="text-label text-niksen-muted tracking-widest uppercase">
            CLIENT PRIVILEGE ACCESS
          </span>
          <h1 className="font-serif text-3xl uppercase tracking-tight font-normal">
            DRIPRACK ACCOUNT
          </h1>
          <p className="text-xs text-niksen-muted">
            Sign in with Google, Email, or Mobile OTP to sync your bag and track orders.
          </p>
        </div>

        {/* 1-Click Google Sign-In */}
        <button
          type="button"
          disabled={submitting}
          onClick={handleGoogleLogin}
          className="w-full flex items-center justify-center gap-3 py-3 px-4 border border-niksen-black bg-niksen-white text-niksen-black hover:bg-niksen-light transition-colors rounded-micro text-xs font-mono uppercase tracking-wider font-semibold disabled:opacity-60"
        >
          <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
            <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z" />
            <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24z" />
            <path fill="#FBBC05" d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14z" />
            <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96z" />
          </svg>
          <span>CONTINUE WITH GOOGLE</span>
        </button>

        <div className="relative flex items-center py-1">
          <div className="flex-grow border-t border-niksen-border" />
          <span className="px-3 text-[10px] font-mono uppercase tracking-widest text-niksen-muted">
            OR CONTINUE WITH
          </span>
          <div className="flex-grow border-t border-niksen-border" />
        </div>

        {/* Auth Channel Selector: Email vs Phone OTP */}
        <div className="grid grid-cols-2 border border-niksen-border rounded-micro p-1 bg-niksen-light text-label tracking-widest text-center">
          <button
            type="button"
            onClick={() => { setAuthChannel('email'); setAuthError(''); setAuthNotice(''); }}
            className={`py-2 transition-colors uppercase flex items-center justify-center gap-1.5 ${
              authChannel === 'email'
                ? 'bg-niksen-white text-niksen-black font-semibold shadow-xs'
                : 'text-niksen-muted hover:text-niksen-black'
            }`}
          >
            <Mail size={13} />
            <span>EMAIL</span>
          </button>
          <button
            type="button"
            onClick={() => { setAuthChannel('phone'); setAuthError(''); setAuthNotice(''); }}
            className={`py-2 transition-colors uppercase flex items-center justify-center gap-1.5 ${
              authChannel === 'phone'
                ? 'bg-niksen-white text-niksen-black font-semibold shadow-xs'
                : 'text-niksen-muted hover:text-niksen-black'
            }`}
          >
            <Smartphone size={13} />
            <span>PHONE OTP</span>
          </button>
        </div>

        {authError && (
          <div className="bg-red-50 text-red-700 border border-red-200 px-4 py-3 rounded-micro text-xxs font-mono tracking-wider">
            {authError}
          </div>
        )}

        {authNotice && (
          <div className="bg-emerald-50 text-emerald-800 border border-emerald-200 px-4 py-3 rounded-micro text-xxs font-mono tracking-wider flex items-center gap-2">
            <Check size={14} className="shrink-0" />
            <span>{authNotice}</span>
          </div>
        )}

        {authChannel === 'email' ? (
          <div className="space-y-4">
            <div className="flex items-center justify-between text-[11px] font-mono border-b border-niksen-border pb-2">
              <div className="flex items-center gap-4">
                <button
                  type="button"
                  onClick={() => { setAuthMode('login'); setAuthError(''); }}
                  className={`uppercase pb-1 ${authMode === 'login' ? 'font-bold text-niksen-black border-b-2 border-niksen-black' : 'text-niksen-muted'}`}
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => { setAuthMode('register'); setAuthError(''); }}
                  className={`uppercase pb-1 ${authMode === 'register' ? 'font-bold text-niksen-black border-b-2 border-niksen-black' : 'text-niksen-muted'}`}
                >
                  Create Account
                </button>
              </div>
              {authMode === 'login' && (
                <button
                  type="button"
                  onClick={() => { setAuthMode('reset'); setAuthError(''); }}
                  className="text-niksen-muted hover:text-niksen-black underline underline-offset-2 text-[10px] uppercase"
                >
                  Forgot?
                </button>
              )}
            </div>

            <form onSubmit={handleAuthSubmit} className="space-y-4">
              {authMode === 'register' && (
                <div>
                  <label className="text-label text-niksen-muted block mb-1">FULL NAME *</label>
                  <input
                    id="account-full-name"
                    name="name"
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="ARJUN KAPOOR"
                    className="w-full bg-niksen-white border border-niksen-border px-3 py-2.5 text-xs rounded-micro focus:border-niksen-black focus:outline-none"
                  />
                </div>
              )}

              <div>
                <label className="text-label text-niksen-muted block mb-1">EMAIL ADDRESS *</label>
                <input
                  id="account-email"
                  name="email"
                  type="email"
                  required
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="client@dripprack.com"
                  className="w-full bg-niksen-white border border-niksen-border px-3 py-2.5 text-xs rounded-micro focus:border-niksen-black focus:outline-none"
                />
              </div>

              {authMode !== 'reset' && (
                <div>
                  <label className="text-label text-niksen-muted block mb-1">PASSWORD *</label>
                  <input
                    id="account-password"
                    name="password"
                    type="password"
                    required
                    minLength={6}
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    placeholder="••••••••••••"
                    className="w-full bg-niksen-white border border-niksen-border px-3 py-2.5 text-xs rounded-micro focus:border-niksen-black focus:outline-none"
                  />
                </div>
              )}

              {authMode === 'register' && (
                <div>
                  <label className="text-label text-niksen-muted block mb-1">CONFIRM PASSWORD *</label>
                  <input
                    id="account-confirm-password"
                    name="confirmPassword"
                    type="password"
                    required
                    minLength={6}
                    value={formData.confirmPassword}
                    onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                    placeholder="••••••••••••"
                    className="w-full bg-niksen-white border border-niksen-border px-3 py-2.5 text-xs rounded-micro focus:border-niksen-black focus:outline-none"
                  />
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full bg-niksen-black text-niksen-white py-3.5 text-label tracking-widest uppercase hover:bg-niksen-dark transition-colors rounded-micro flex items-center justify-center gap-2 group mt-2"
              >
                {submitting ? (
                  <>
                    <Loader2 size={14} className="animate-spin" />
                    <span>AUTHENTICATING...</span>
                  </>
                ) : (
                  <>
                    <span>
                      {authMode === 'reset'
                        ? 'SEND PASSWORD RESET EMAIL'
                        : authMode === 'login'
                          ? 'SIGN IN WITH EMAIL'
                          : 'CREATE ACCOUNT'}
                    </span>
                    <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
                  </>
                )}
              </button>

              {authMode === 'reset' && (
                <button
                  type="button"
                  onClick={() => setAuthMode('login')}
                  className="w-full text-center text-[11px] font-mono text-niksen-muted hover:text-niksen-black underline"
                >
                  Back to Sign In
                </button>
              )}
            </form>
          </div>
        ) : !otpConfirmation ? (
          <form onSubmit={handleSendPhoneOtp} className="space-y-4">
            <div>
              <label className="text-label text-niksen-muted block mb-1">YOUR NAME (OPTIONAL FOR NEW ACCOUNTS)</label>
              <input
                id="phone-full-name"
                name="phoneName"
                type="text"
                value={phoneName}
                onChange={(e) => setPhoneName(e.target.value)}
                placeholder="Rhea Sharma"
                className="w-full bg-niksen-white border border-niksen-border px-3 py-2.5 text-xs rounded-micro focus:border-niksen-black focus:outline-none"
              />
            </div>

            <div>
              <label className="text-label text-niksen-muted block mb-1">MOBILE NUMBER *</label>
              <div className="flex gap-2">
                <select
                  aria-label="Country dialing code"
                  value={phoneCountryCode}
                  onChange={(e) => setPhoneCountryCode(e.target.value)}
                  className="bg-niksen-white border border-niksen-border px-2.5 py-2.5 text-xs font-mono rounded-micro focus:border-niksen-black focus:outline-none"
                >
                  <option value="+91">+91 (IN)</option>
                  <option value="+1">+1 (US/CA)</option>
                  <option value="+44">+44 (UK)</option>
                  <option value="+971">+971 (AE)</option>
                </select>
                <input
                  id="phone-number"
                  name="phone"
                  type="tel"
                  required
                  value={phoneInput}
                  onChange={(e) => setPhoneInput(e.target.value)}
                  placeholder="9876543210"
                  className="flex-1 bg-niksen-white border border-niksen-border px-3 py-2.5 text-xs font-mono rounded-micro focus:border-niksen-black focus:outline-none"
                />
              </div>
              <p className="text-[10px] text-niksen-muted font-mono mt-1">
                We&apos;ll send a 6-digit one-time verification code via SMS.
              </p>
            </div>

            <div id="recaptcha-container" />

            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-niksen-black text-niksen-white py-3.5 text-label tracking-widest uppercase hover:bg-niksen-dark transition-colors rounded-micro flex items-center justify-center gap-2 group"
            >
              {submitting ? (
                <>
                  <Loader2 size={14} className="animate-spin" />
                  <span>DISPATCHING OTP...</span>
                </>
              ) : (
                <>
                  <span>SEND OTP CODE</span>
                  <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
                </>
              )}
            </button>
          </form>
        ) : (
          <form onSubmit={handleVerifyOtp} className="space-y-4">
            <div>
              <label className="text-label text-niksen-muted block mb-1">ENTER 6-DIGIT OTP CODE *</label>
              <div className="relative">
                <KeyRound size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-niksen-muted" />
                <input
                  id="phone-otp-code"
                  name="otp"
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  required
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ''))}
                  placeholder="123456"
                  className="w-full bg-niksen-white border border-niksen-border pl-9 pr-3 py-2.5 text-sm font-mono tracking-[0.35em] rounded-micro focus:border-niksen-black focus:outline-none"
                />
              </div>
            </div>

            <div id="recaptcha-container" />

            <button
              type="submit"
              disabled={submitting || otpCode.length < 6}
              className="w-full bg-niksen-black text-niksen-white py-3.5 text-label tracking-widest uppercase hover:bg-niksen-dark transition-colors rounded-micro flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {submitting ? (
                <>
                  <Loader2 size={14} className="animate-spin" />
                  <span>VERIFYING OTP...</span>
                </>
              ) : (
                <span>VERIFY OTP &amp; SIGN IN →</span>
              )}
            </button>

            <div className="flex items-center justify-between text-[11px] font-mono pt-1">
              <button
                type="button"
                onClick={() => {
                  setOtpConfirmation(null);
                  setOtpCode('');
                  setAuthError('');
                }}
                className="text-niksen-muted hover:text-niksen-black underline"
              >
                Change mobile number
              </button>
              <button
                type="button"
                disabled={resendCooldown > 0 || submitting}
                onClick={handleSendPhoneOtp}
                className="text-niksen-black disabled:text-niksen-muted underline disabled:no-underline"
              >
                {resendCooldown > 0 ? `Resend OTP in ${resendCooldown}s` : 'Resend OTP'}
              </button>
            </div>
          </form>
        )}
      </div>
    );
  }

  // 2. AUTHENTICATED STATE: Client Dashboard
  const displayName =
    user?.firstName ? `${user.firstName} ${user.lastName || ''}`.trim() : user?.name || 'VERIFIED CLIENT';

  return (
    <div className="max-w-7xl mx-auto px-6 md:px-8 py-10 md:py-16 space-y-12">
      {/* Client Profile Header */}
      <div className="border-b border-niksen-border pb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-6">
        <div>
          <span className="text-label text-niksen-muted tracking-widest block mb-1">
            CLIENT PORTFOLIO
          </span>
          <h1 className="font-serif text-3xl md:text-4xl uppercase tracking-tight font-normal">
            {displayName}
          </h1>
          <div className="flex flex-wrap items-center gap-3 text-xs font-mono text-niksen-muted mt-1 uppercase">
            <span>{user?.email || user?.phone || 'DRIPRACK MEMBER'}</span>
            <span>&bull;</span>
            <span>PROVIDER: {user?.authProvider || 'EMAIL'}</span>
            <span>&bull;</span>
            <span>STATUS: ACTIVE CLIENT</span>
          </div>
        </div>

        <button
          onClick={handleLogout}
          className="text-label tracking-widest border border-niksen-border px-4 py-2 hover:bg-niksen-light flex items-center gap-1.5 uppercase rounded-micro self-start sm:self-auto"
        >
          <LogOut size={13} />
          <span>SIGN OUT</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
        {/* Left: Order History (8 cols) */}
        <div className="lg:col-span-8 space-y-6">
          <div className="flex items-center justify-between border-b border-niksen-border pb-3">
            <h2 className="text-xs font-semibold uppercase tracking-wider flex items-center gap-2">
              <Package size={14} />
              <span>ACQUISITION HISTORY ({orders.length})</span>
            </h2>
          </div>

          {loadingOrders ? (
            <div className="py-12 text-center">
              <Loader2 size={18} className="animate-spin text-niksen-black mx-auto" />
            </div>
          ) : orders.length === 0 ? (
            <div className="p-8 border border-dashed border-niksen-border rounded-micro text-center space-y-2">
              <p className="text-xs uppercase tracking-widest text-niksen-muted">
                NO ACQUISITIONS REGISTERED YET.
              </p>
              <p className="text-xxs text-niksen-muted">
                Your future orders and shipment tracking will be recorded in this ledger.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {orders.map((ord) => (
                <div
                  key={ord._id || ord.reference}
                  className="p-5 border border-niksen-border rounded-micro bg-niksen-white hover:border-niksen-dark transition-colors space-y-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-niksen-border pb-3">
                    <div>
                      <span className="text-label tracking-widest text-niksen-muted block">REFERENCE</span>
                      <span className="font-mono text-sm font-semibold">{ord.reference}</span>
                    </div>
                    <div className="text-right">
                      <span className="text-label tracking-widest text-niksen-muted block">STATUS</span>
                      <span className="text-xxs font-mono uppercase bg-niksen-light px-2 py-0.5 border border-niksen-border rounded-micro font-medium">
                        {ord.orderStatus || ord.status || 'CONFIRMED'}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between text-xs font-mono text-niksen-muted">
                    <div>
                      DATE: {new Date(ord.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}
                    </div>
                    <div>
                      TOTAL: <span className="text-niksen-black font-semibold">{formatCents(ord.financials?.orderTotalCents || ord.orderTotalCents || 0)}</span>
                    </div>
                  </div>

                  {ord.items && ord.items.length > 0 && (
                    <div className="pt-2 text-xxs font-mono text-niksen-muted">
                      SILHOUETTES:{' '}
                      {ord.items
                        .map(
                          (i) =>
                            `${i.quantity}x ${i.productName || i.name || 'GARMENT'}${
                              i.selectedSize ? ` (${i.selectedSize})` : ''
                            }`
                        )
                        .join(', ')}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right: Saved Addresses (4 cols) */}
        <div className="lg:col-span-4 space-y-6">
          <div className="flex items-center justify-between border-b border-niksen-border pb-3">
            <h2 className="text-xs font-semibold uppercase tracking-wider flex items-center gap-2">
              <MapPin size={14} />
              <span>SAVED DESTINATIONS ({addresses.length})</span>
            </h2>
          </div>

          {addresses.length === 0 ? (
            <p className="text-xxs font-mono text-niksen-muted">
              NO PERMANENT DESTINATIONS ON FILE. ADDRESSES ARE SAVED AUTOMATICALLY DURING CHECKOUT.
            </p>
          ) : (
            <div className="space-y-3">
              {addresses.map((addr) => (
                <div
                  key={addr._id}
                  className="p-4 border border-niksen-border rounded-micro bg-niksen-light text-xs space-y-1"
                >
                  <div className="flex justify-between items-baseline font-semibold uppercase">
                    <span>{addr.recipientName}</span>
                    {addr.isDefault && (
                      <span className="text-[10px] font-mono text-niksen-muted">[DEFAULT]</span>
                    )}
                  </div>
                  <div className="text-niksen-dark">
                    {addr.streetAddress1} {addr.streetAddress2 ? `, ${addr.streetAddress2}` : ''}
                  </div>
                  <div className="text-niksen-muted font-mono uppercase">
                    {addr.city}, {addr.state} {addr.postalCode}, {addr.country}
                  </div>
                  <div className="text-xxs font-mono text-niksen-muted pt-1">
                    TEL: {addr.phone}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
