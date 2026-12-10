import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { api } from '../lib/apiClient.js';
import { formatCents } from '../lib/formatters.js';
import { User, LogOut, Package, MapPin, Loader2, ArrowRight, Check } from 'lucide-react';

export function AccountView() {
  const { user, isAuthenticated, isLoading: authLoading, login, register, logout } = useAuth();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const redirectUrl = searchParams.get('redirect') || '/';

  // Auth tabs: 'login' | 'register'
  const [authMode, setAuthMode] = useState('login');
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: ''
  });
  const [authError, setAuthError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Authenticated state data
  const [orders, setOrders] = useState([]);
  const [loadingOrders, setLoadingOrders] = useState(false);
  const [addresses, setAddresses] = useState([]);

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

  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    setAuthError('');
    setSubmitting(true);

    try {
      if (authMode === 'login') {
        await login({ email: formData.email, password: formData.password });
        if (redirectUrl) navigate(redirectUrl);
      } else {
        if (formData.password !== formData.confirmPassword) {
          throw new Error('Passwords do not match');
        }
        await register({
          name: formData.name,
          email: formData.email,
          password: formData.password
        });
        if (redirectUrl) navigate(redirectUrl);
      }
    } catch (err) {
      setAuthError(err.message || 'Authentication failed. Please verify credentials.');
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

  // 1. UNAUTHENTICATED STATE: Clean Tabbed Login / Register
  if (!isAuthenticated) {
    return (
      <div className="max-w-md mx-auto px-6 py-16 md:py-24 space-y-8">
        <div className="text-center space-y-2">
          <span className="text-label text-niksen-muted tracking-widest uppercase">
            CLIENT PRIVILEGE ACCESS
          </span>
          <h1 className="font-serif text-3xl uppercase tracking-tight font-normal">
            DRIPRACK ACCOUNT
          </h1>
          <p className="text-xs text-niksen-muted">
            Access past acquisitions, tracking dossiers, and saved destinations.
          </p>
        </div>

        {/* Tab switch */}
        <div className="grid grid-cols-2 border border-niksen-border rounded-micro p-1 bg-niksen-light text-label tracking-widest text-center">
          <button
            type="button"
            onClick={() => { setAuthMode('login'); setAuthError(''); }}
            className={`py-2 transition-colors uppercase ${
              authMode === 'login'
                ? 'bg-niksen-white text-niksen-black font-semibold shadow-xs'
                : 'text-niksen-muted hover:text-niksen-black'
            }`}
          >
            SIGN IN
          </button>
          <button
            type="button"
            onClick={() => { setAuthMode('register'); setAuthError(''); }}
            className={`py-2 transition-colors uppercase ${
              authMode === 'register'
                ? 'bg-niksen-white text-niksen-black font-semibold shadow-xs'
                : 'text-niksen-muted hover:text-niksen-black'
            }`}
          >
            REGISTER
          </button>
        </div>

        {authError && (
          <div className="bg-red-50 text-red-700 border border-red-200 px-4 py-3 rounded-micro text-xxs font-mono uppercase tracking-wider">
            {authError}
          </div>
        )}

        <form onSubmit={handleAuthSubmit} className="space-y-4">
          {authMode === 'register' && (
            <div>
              <label className="text-label text-niksen-muted block mb-1">FULL NAME *</label>
              <input
                type="text"
                required
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="JEAN VALJEAN"
                className="w-full bg-niksen-white border border-niksen-border px-3 py-2.5 text-xs rounded-micro focus:border-niksen-black focus:outline-none uppercase"
              />
            </div>
          )}

          <div>
            <label className="text-label text-niksen-muted block mb-1">EMAIL ADDRESS *</label>
            <input
              type="email"
              required
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              placeholder="CLIENT@DRIPRACK.COM"
              className="w-full bg-niksen-white border border-niksen-border px-3 py-2.5 text-xs rounded-micro focus:border-niksen-black focus:outline-none uppercase"
            />
          </div>

          <div>
            <label className="text-label text-niksen-muted block mb-1">PASSWORD *</label>
            <input
              type="password"
              required
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              placeholder="••••••••••••"
              className="w-full bg-niksen-white border border-niksen-border px-3 py-2.5 text-xs rounded-micro focus:border-niksen-black focus:outline-none"
            />
          </div>

          {authMode === 'register' && (
            <div>
              <label className="text-label text-niksen-muted block mb-1">CONFIRM PASSWORD *</label>
              <input
                type="password"
                required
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
                <span>{authMode === 'login' ? 'SIGN IN TO ARCHIVE' : 'CREATE ACCOUNT'}</span>
                <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
              </>
            )}
          </button>
        </form>
      </div>
    );
  }

  // 2. AUTHENTICATED STATE: Client Dashboard
  return (
    <div className="max-w-7xl mx-auto px-6 md:px-8 py-10 md:py-16 space-y-12">
      {/* Client Profile Header */}
      <div className="border-b border-niksen-border pb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-6">
        <div>
          <span className="text-label text-niksen-muted tracking-widest block mb-1">
            CLIENT PORTFOLIO
          </span>
          <h1 className="font-serif text-3xl md:text-4xl uppercase tracking-tight font-normal">
            {user?.name || 'VERIFIED CLIENT'}
          </h1>
          <div className="flex items-center gap-4 text-xs font-mono text-niksen-muted mt-1 uppercase">
            <span>{user?.email}</span>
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
