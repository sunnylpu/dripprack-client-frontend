import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { api } from '../lib/apiClient.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useCart } from '../context/CartContext.jsx';
import { formatCents } from '../lib/formatters.js';
import { Check, ShieldCheck, Truck, CreditCard, Banknote, ArrowRight, Loader2, Plus, ArrowLeft, Smartphone, Building2, Wallet, QrCode, Sparkles } from 'lucide-react';

export function CheckoutView() {
  const { isAuthenticated, isLoading: authLoading, user } = useAuth();
  const { cart, refreshCart } = useCart();
  const navigate = useNavigate();

  const [addresses, setAddresses] = useState([]);
  const [selectedAddressId, setSelectedAddressId] = useState('');
  const [selectedIndiaPayment, setSelectedIndiaPayment] = useState('upi'); // 'upi', 'cards', 'netbanking', 'wallets', 'cod'
  const [upiId, setUpiId] = useState('');
  const [quote, setQuote] = useState(null);
  const [loadingQuote, setLoadingQuote] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [orderComplete, setOrderComplete] = useState(null);

  // New address form state
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [newAddress, setNewAddress] = useState({
    recipientName: user ? `${user.firstName || ''} ${user.lastName || ''}`.trim() : '',
    phone: user?.phone || '',
    streetAddress1: '',
    streetAddress2: '',
    city: '',
    state: '',
    postalCode: '',
    country: 'IN',
    isDefault: false
  });
  const [creatingAddress, setCreatingAddress] = useState(false);

  // Redirect if not authenticated
  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      navigate('/account?redirect=/checkout');
    }
  }, [isAuthenticated, authLoading, navigate]);

  // Fetch addresses
  const loadAddresses = async () => {
    try {
      const res = await api.addresses.list();
      const addrList = res?.data || [];
      setAddresses(addrList);
      if (addrList.length > 0 && !selectedAddressId) {
        const defaultAddr = addrList.find((a) => a.isDefault) || addrList[0];
        setSelectedAddressId(defaultAddr._id);
      } else if (addrList.length === 0) {
        setShowAddressForm(true);
      }
    } catch {
      setAddresses([]);
    }
  };

  useEffect(() => {
    if (isAuthenticated) {
      loadAddresses();
    }
  }, [isAuthenticated]);

  // Fetch quote whenever selectedAddressId changes
  useEffect(() => {
    if (!selectedAddressId) {
      setQuote(null);
      return;
    }

    let isMounted = true;
    setLoadingQuote(true);
    setErrorMsg('');

    api.orders.getQuote(selectedAddressId)
      .then((res) => {
        if (!isMounted) return;
        setQuote(res?.data || null);
      })
      .catch((err) => {
        if (!isMounted) return;
        setErrorMsg(err.message || 'Unable to calculate checkout quote');
      })
      .finally(() => {
        if (isMounted) setLoadingQuote(false);
      });

    return () => {
      isMounted = false;
    };
  }, [selectedAddressId]);

  const handleCreateAddress = async (e) => {
    e.preventDefault();
    setCreatingAddress(true);
    setErrorMsg('');

    try {
      const res = await api.addresses.create({
        ...newAddress,
        country: newAddress.country.toUpperCase()
      });
      const created = res?.data;
      await loadAddresses();
      if (created?._id) {
        setSelectedAddressId(created._id);
      }
      setShowAddressForm(false);
      setNewAddress({
        recipientName: '',
        phone: '',
        streetAddress1: '',
        streetAddress2: '',
        city: '',
        state: '',
        postalCode: '',
        country: 'IN',
        isDefault: false
      });
    } catch (err) {
      setErrorMsg(err.message || 'Failed to save address');
    } finally {
      setCreatingAddress(false);
    }
  };

  const handlePlaceOrder = async () => {
    if (!selectedAddressId) {
      setErrorMsg('Please select or add a delivery address');
      return;
    }

    setSubmitting(true);
    setErrorMsg('');

    try {
      const idempotencyKey = crypto.randomUUID();
      const backendPaymentMethod = selectedIndiaPayment === 'cod' ? 'cod' : 'online';
      const res = await api.orders.create(
        {
          addressId: selectedAddressId,
          paymentMethod: backendPaymentMethod
        },
        idempotencyKey
      );

      const placedOrder = res?.data;

      // Online payment via checkout session if not COD
      if (backendPaymentMethod === 'online') {
        const intentRes = await api.payments.createIntent(placedOrder.orderReference);
        const checkoutUrl = intentRes?.data?.checkoutUrl || intentRes?.checkoutUrl;
        if (checkoutUrl) {
          await refreshCart();
          window.location.href = checkoutUrl;
          return;
        }
      }

      setOrderComplete({
        ...placedOrder,
        paymentLabel:
          selectedIndiaPayment === 'upi'
            ? 'UPI (GPay / PhonePe / Paytm)'
            : selectedIndiaPayment === 'cards'
            ? 'Debit / Credit Card (RuPay / Visa / Mastercard)'
            : selectedIndiaPayment === 'netbanking'
            ? 'Net Banking'
            : selectedIndiaPayment === 'wallets'
            ? 'Mobile Wallet'
            : 'Cash on Delivery (COD)'
      });
      await refreshCart();
    } catch (err) {
      setErrorMsg(err.message || 'Could not place order. Please review your cart.');
    } finally {
      setSubmitting(false);
    }
  };

  if (authLoading) {
    return (
      <div className="py-24 flex items-center justify-center">
        <Loader2 size={24} className="animate-spin text-niksen-black" />
      </div>
    );
  }

  // Order Complete Screen
  if (orderComplete) {
    return (
      <div className="max-w-3xl mx-auto px-6 py-20 md:py-28 text-center space-y-8 animate-in fade-in duration-300">
        <div className="w-16 h-16 bg-niksen-black text-niksen-white rounded-full flex items-center justify-center mx-auto">
          <Check size={28} />
        </div>

        <div className="space-y-3">
          <span className="text-label text-niksen-muted tracking-widest uppercase">
            ACQUISITION CONFIRMED
          </span>
          <h1 className="font-serif text-3xl md:text-5xl uppercase tracking-tight">
            ORDER {orderComplete.orderReference || orderComplete.reference}
          </h1>
          <p className="text-xs md:text-sm text-niksen-muted max-w-md mx-auto leading-relaxed">
            Your archive selection has been securely registered. A formal confirmation dossier and dispatch tracking will be transmitted to {user?.email || 'your email'}.
          </p>
        </div>

        <div className="bg-niksen-light p-6 rounded-micro border border-niksen-border max-w-md mx-auto text-left font-mono text-xs space-y-3">
          <div className="flex justify-between">
            <span className="text-niksen-muted">REFERENCE:</span>
            <span className="font-semibold text-niksen-black">{orderComplete.orderReference || orderComplete.reference}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-niksen-muted">PAYMENT:</span>
            <span className="uppercase">{orderComplete.paymentLabel || orderComplete.paymentMethod || 'CONFIRMED'}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-niksen-muted">TOTAL ACQUISITION:</span>
            <span className="font-semibold text-niksen-black">
              {formatCents(orderComplete.financials?.orderTotalCents || orderComplete.orderTotalCents || quote?.financials?.orderTotalCents || 0)}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-niksen-muted">STATUS:</span>
            <span className="uppercase">{orderComplete.status || 'CONFIRMED'}</span>
          </div>
        </div>

        <div className="pt-4 flex flex-wrap justify-center gap-4">
          <Link
            to="/account"
            className="bg-niksen-black text-niksen-white px-8 py-3.5 text-label tracking-widest hover:bg-niksen-dark transition-colors uppercase rounded-micro"
          >
            VIEW ORDER IN ACCOUNT
          </Link>
          <Link
            to="/shop"
            className="border border-niksen-black text-niksen-black px-8 py-3.5 text-label tracking-widest hover:bg-niksen-light transition-colors uppercase rounded-micro"
          >
            CONTINUE BROWSING
          </Link>
        </div>
      </div>
    );
  }

  const items = cart?.items || [];

  return (
    <div className="max-w-7xl mx-auto px-6 md:px-8 py-10 md:py-16 space-y-12">
      {/* Top Breadcrumb */}
      <div className="border-b border-niksen-border pb-6 flex items-center justify-between">
        <Link
          to="/cart"
          className="text-label tracking-widest text-niksen-muted hover:text-niksen-black inline-flex items-center gap-1.5 uppercase"
        >
          <ArrowLeft size={12} />
          <span>RETURN TO BAG</span>
        </Link>
        <span className="text-label text-niksen-muted tracking-widest uppercase">
          SECURE ENCRYPTED CHECKOUT
        </span>
      </div>

      {errorMsg && (
        <div className="bg-red-50 text-red-700 border border-red-200 px-4 py-3 rounded-micro text-xs font-mono uppercase tracking-wide">
          {errorMsg}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        {/* Left Column: Delivery & Payment Details (7 cols) */}
        <div className="lg:col-span-7 space-y-10">
          {/* Section 1: Delivery Address */}
          <div className="space-y-6">
            <div className="flex items-baseline justify-between border-b border-niksen-border pb-3">
              <h2 className="text-sm font-semibold uppercase tracking-wider flex items-center gap-2">
                <span>1. DELIVERY ADDRESS</span>
              </h2>
              {!showAddressForm && (
                <button
                  type="button"
                  onClick={() => setShowAddressForm(true)}
                  className="text-label tracking-widest text-niksen-muted hover:text-niksen-black flex items-center gap-1 uppercase"
                >
                  <Plus size={12} />
                  <span>ADD ADDRESS</span>
                </button>
              )}
            </div>

            {/* Existing Address Selection */}
            {!showAddressForm && addresses.length > 0 && (
              <div className="space-y-3">
                {addresses.map((addr) => (
                  <label
                    key={addr._id}
                    className={`block p-4 border rounded-micro cursor-pointer transition-colors ${
                      selectedAddressId === addr._id
                        ? 'border-niksen-black bg-niksen-light'
                        : 'border-niksen-border hover:border-niksen-muted'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <input
                        type="radio"
                        name="selectedAddress"
                        value={addr._id}
                        checked={selectedAddressId === addr._id}
                        onChange={() => setSelectedAddressId(addr._id)}
                        className="mt-1 accent-niksen-black"
                      />
                      <div className="flex-1 text-xs space-y-0.5">
                        <div className="font-semibold uppercase tracking-wide text-niksen-black">
                          {addr.recipientName} {addr.isDefault && <span className="text-xxs font-mono text-niksen-muted ml-2">[DEFAULT]</span>}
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
                    </div>
                  </label>
                ))}
              </div>
            )}

            {/* Inline Address Creation Form */}
            {showAddressForm && (
              <form onSubmit={handleCreateAddress} className="space-y-4 p-5 bg-niksen-light rounded-micro border border-niksen-border">
                <span className="text-label tracking-widest text-niksen-muted uppercase block">
                  NEW DESTINATION DOSSIER
                </span>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div>
                    <label className="text-label text-niksen-muted block mb-1">RECIPIENT NAME *</label>
                    <input
                      type="text"
                      required
                      value={newAddress.recipientName}
                      onChange={(e) => setNewAddress({ ...newAddress, recipientName: e.target.value })}
                      className="w-full bg-niksen-white border border-niksen-border px-3 py-2 text-xs rounded-micro focus:border-niksen-black focus:outline-none uppercase"
                    />
                  </div>
                  <div>
                    <label className="text-label text-niksen-muted block mb-1">PHONE NUMBER *</label>
                    <input
                      type="tel"
                      required
                      placeholder="+91 98765 43210"
                      value={newAddress.phone}
                      onChange={(e) => setNewAddress({ ...newAddress, phone: e.target.value })}
                      className="w-full bg-niksen-white border border-niksen-border px-3 py-2 text-xs rounded-micro focus:border-niksen-black focus:outline-none"
                    />
                  </div>
                </div>

                <div className="text-xs">
                  <label className="text-label text-niksen-muted block mb-1">STREET ADDRESS 1 *</label>
                  <input
                    type="text"
                    required
                    placeholder="1245 Rue Saint-Denis"
                    value={newAddress.streetAddress1}
                    onChange={(e) => setNewAddress({ ...newAddress, streetAddress1: e.target.value })}
                    className="w-full bg-niksen-white border border-niksen-border px-3 py-2 text-xs rounded-micro focus:border-niksen-black focus:outline-none"
                  />
                </div>

                <div className="text-xs">
                  <label className="text-label text-niksen-muted block mb-1">STREET ADDRESS 2 (SUITE / APT)</label>
                  <input
                    type="text"
                    placeholder="Suite 400"
                    value={newAddress.streetAddress2}
                    onChange={(e) => setNewAddress({ ...newAddress, streetAddress2: e.target.value })}
                    className="w-full bg-niksen-white border border-niksen-border px-3 py-2 text-xs rounded-micro focus:border-niksen-black focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                  <div>
                    <label className="text-label text-niksen-muted block mb-1">CITY *</label>
                    <input
                      type="text"
                      required
                      value={newAddress.city}
                      onChange={(e) => setNewAddress({ ...newAddress, city: e.target.value })}
                      className="w-full bg-niksen-white border border-niksen-border px-3 py-2 text-xs rounded-micro focus:border-niksen-black focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-label text-niksen-muted block mb-1">STATE / PROV *</label>
                    <input
                      type="text"
                      required
                      value={newAddress.state}
                      onChange={(e) => setNewAddress({ ...newAddress, state: e.target.value })}
                      className="w-full bg-niksen-white border border-niksen-border px-3 py-2 text-xs rounded-micro focus:border-niksen-black focus:outline-none uppercase"
                    />
                  </div>
                  <div>
                    <label className="text-label text-niksen-muted block mb-1">POSTAL CODE *</label>
                    <input
                      type="text"
                      required
                      value={newAddress.postalCode}
                      onChange={(e) => setNewAddress({ ...newAddress, postalCode: e.target.value })}
                      className="w-full bg-niksen-white border border-niksen-border px-3 py-2 text-xs rounded-micro focus:border-niksen-black focus:outline-none uppercase"
                    />
                  </div>
                  <div>
                    <label className="text-label text-niksen-muted block mb-1">COUNTRY (ISO) *</label>
                    <input
                      type="text"
                      required
                      maxLength={2}
                      placeholder="US"
                      value={newAddress.country}
                      onChange={(e) => setNewAddress({ ...newAddress, country: e.target.value.toUpperCase() })}
                      className="w-full bg-niksen-white border border-niksen-border px-3 py-2 text-xs rounded-micro focus:border-niksen-black focus:outline-none uppercase"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2">
                  <label className="flex items-center gap-2 text-xxs tracking-wider uppercase text-niksen-dark cursor-pointer">
                    <input
                      type="checkbox"
                      checked={newAddress.isDefault}
                      onChange={(e) => setNewAddress({ ...newAddress, isDefault: e.target.checked })}
                      className="accent-niksen-black"
                    />
                    <span>SET AS PRIMARY ADDRESS</span>
                  </label>

                  <div className="flex items-center gap-2">
                    {addresses.length > 0 && (
                      <button
                        type="button"
                        onClick={() => setShowAddressForm(false)}
                        className="text-label px-3 py-1.5 text-niksen-muted hover:text-niksen-black uppercase"
                      >
                        CANCEL
                      </button>
                    )}
                    <button
                      type="submit"
                      disabled={creatingAddress}
                      className="bg-niksen-black text-niksen-white px-5 py-2 text-label tracking-widest uppercase hover:bg-niksen-dark rounded-micro"
                    >
                      {creatingAddress ? 'SAVING...' : 'SAVE & SELECT'}
                    </button>
                  </div>
                </div>
              </form>
            )}
          </div>

          {/* Section 2: Indian Payment Method Suite */}
          <div className="space-y-4">
            <div className="border-b border-niksen-border pb-3 flex items-center justify-between">
              <h2 className="text-sm font-semibold uppercase tracking-wider">
                2. PAYMENT METHOD
              </h2>
              <span className="text-[10px] font-mono text-emerald-600 font-semibold flex items-center gap-1">
                <ShieldCheck size={12} />
                <span>100% SECURE & ENCRYPTED</span>
              </span>
            </div>

            <div className="space-y-3">
              {/* Option 1: UPI (GPay, PhonePe, Paytm) */}
              <label
                className={`p-4 border rounded-micro cursor-pointer flex items-start gap-3 transition-colors ${
                  selectedIndiaPayment === 'upi'
                    ? 'border-niksen-black bg-neutral-50 shadow-2xs'
                    : 'border-niksen-border hover:border-neutral-400'
                }`}
              >
                <input
                  type="radio"
                  name="selectedIndiaPayment"
                  value="upi"
                  checked={selectedIndiaPayment === 'upi'}
                  onChange={() => setSelectedIndiaPayment('upi')}
                  className="mt-1 accent-niksen-black"
                />
                <div className="flex-1 space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-niksen-black">
                      <Smartphone size={15} />
                      <span>UPI (GPAY, PHONEPE, PAYTM, CRED)</span>
                    </div>
                    <span className="text-[9px] font-mono font-semibold bg-emerald-100 text-emerald-800 px-1.5 py-0.5 rounded-micro">
                      MOST POPULAR • 0% FEE
                    </span>
                  </div>
                  <p className="text-xxs text-niksen-muted">
                    Instant approval via any UPI app or scan QR code.
                  </p>

                  {selectedIndiaPayment === 'upi' && (
                    <div className="pt-2 border-t border-niksen-border/60 flex items-center gap-2">
                      <input
                        type="text"
                        placeholder="yourname@okaxis or mobile@upi (optional)"
                        value={upiId}
                        onChange={(e) => setUpiId(e.target.value)}
                        className="w-full bg-white border border-niksen-border px-3 py-1.5 text-xs rounded-micro focus:outline-none focus:border-black font-mono"
                      />
                    </div>
                  )}
                </div>
              </label>

              {/* Option 2: Cards (RuPay, Visa, Mastercard, Amex) */}
              <label
                className={`p-4 border rounded-micro cursor-pointer flex items-start gap-3 transition-colors ${
                  selectedIndiaPayment === 'cards'
                    ? 'border-niksen-black bg-neutral-50 shadow-2xs'
                    : 'border-niksen-border hover:border-neutral-400'
                }`}
              >
                <input
                  type="radio"
                  name="selectedIndiaPayment"
                  value="cards"
                  checked={selectedIndiaPayment === 'cards'}
                  onChange={() => setSelectedIndiaPayment('cards')}
                  className="mt-1 accent-niksen-black"
                />
                <div className="flex-1 space-y-1">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-niksen-black">
                      <CreditCard size={15} />
                      <span>CREDIT / DEBIT CARDS</span>
                    </div>
                    <span className="text-[9px] font-mono text-neutral-500 uppercase">
                      RUPAY • VISA • MC • AMEX
                    </span>
                  </div>
                  <p className="text-xxs text-niksen-muted">
                    Domestic Indian and international cards with 3D Secure 2.0 OTP authentication.
                  </p>
                </div>
              </label>

              {/* Option 3: Net Banking */}
              <label
                className={`p-4 border rounded-micro cursor-pointer flex items-start gap-3 transition-colors ${
                  selectedIndiaPayment === 'netbanking'
                    ? 'border-niksen-black bg-neutral-50 shadow-2xs'
                    : 'border-niksen-border hover:border-neutral-400'
                }`}
              >
                <input
                  type="radio"
                  name="selectedIndiaPayment"
                  value="netbanking"
                  checked={selectedIndiaPayment === 'netbanking'}
                  onChange={() => setSelectedIndiaPayment('netbanking')}
                  className="mt-1 accent-niksen-black"
                />
                <div className="flex-1 space-y-1">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-niksen-black">
                      <Building2 size={15} />
                      <span>NET BANKING</span>
                    </div>
                    <span className="text-[9px] font-mono text-neutral-500 uppercase">
                      50+ INDIAN BANKS
                    </span>
                  </div>
                  <p className="text-xxs text-niksen-muted">
                    HDFC, ICICI, SBI, Axis, Kotak, PNB & all scheduled commercial banks.
                  </p>
                </div>
              </label>

              {/* Option 4: Mobile Wallets */}
              <label
                className={`p-4 border rounded-micro cursor-pointer flex items-start gap-3 transition-colors ${
                  selectedIndiaPayment === 'wallets'
                    ? 'border-niksen-black bg-neutral-50 shadow-2xs'
                    : 'border-niksen-border hover:border-neutral-400'
                }`}
              >
                <input
                  type="radio"
                  name="selectedIndiaPayment"
                  value="wallets"
                  checked={selectedIndiaPayment === 'wallets'}
                  onChange={() => setSelectedIndiaPayment('wallets')}
                  className="mt-1 accent-niksen-black"
                />
                <div className="flex-1 space-y-1">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-niksen-black">
                      <Wallet size={15} />
                      <span>WALLETS</span>
                    </div>
                    <span className="text-[9px] font-mono text-neutral-500 uppercase">
                      PAYTM • PHONEPE • AMAZON PAY
                    </span>
                  </div>
                  <p className="text-xxs text-niksen-muted">
                    Pay directly from your linked mobile wallet balance.
                  </p>
                </div>
              </label>

              {/* Option 5: Cash on Delivery (COD) */}
              <label
                className={`p-4 border rounded-micro cursor-pointer flex items-start gap-3 transition-colors ${
                  selectedIndiaPayment === 'cod'
                    ? 'border-niksen-black bg-neutral-50 shadow-2xs'
                    : 'border-niksen-border hover:border-neutral-400'
                }`}
              >
                <input
                  type="radio"
                  name="selectedIndiaPayment"
                  value="cod"
                  checked={selectedIndiaPayment === 'cod'}
                  onChange={() => setSelectedIndiaPayment('cod')}
                  className="mt-1 accent-niksen-black"
                />
                <div className="flex-1 space-y-1">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-niksen-black">
                      <Banknote size={15} />
                      <span>CASH ON DELIVERY (COD)</span>
                    </div>
                    <span className="text-[9px] font-mono font-semibold bg-neutral-200 text-neutral-800 px-1.5 py-0.5 rounded-micro">
                      PAY AT DOORSTEP
                    </span>
                  </div>
                  <p className="text-xxs text-niksen-muted">
                    Pay securely in cash or UPI scan when your parcel arrives. Available across India.
                  </p>
                </div>
              </label>
            </div>
          </div>
        </div>

        {/* Right Column: Order Review & Financials (5 cols) */}
        <div className="lg:col-span-5 bg-niksen-light p-6 md:p-8 rounded-micro border border-niksen-border space-y-6">
          <h2 className="text-xs font-semibold uppercase tracking-wider pb-3 border-b border-niksen-border">
            ACQUISITION DOSSIER ({items.length} SILHOUETTES)
          </h2>

          {/* India Free Shipping & COD Trust Banner */}
          <div className="bg-white p-3 rounded-micro border border-niksen-border flex items-center gap-2.5 text-[11px] font-mono select-none">
            <Truck size={14} className="text-[#f00f00] flex-shrink-0" />
            <span className="text-niksen-black">
              {(quote.shippingCents === 0 || quote.financials?.shippingCents === 0)
                ? 'FREE ALL-INDIA EXPRESS DELIVERY APPLIED'
                : 'EXPRESS ALL-INDIA DELIVERY (FREE ABOVE ₹1,999)'}
            </span>
          </div>

          {/* Quick list of items */}
          <div className="divide-y divide-niksen-border max-h-60 overflow-y-auto pr-1">
            {items.map((item) => {
              const product = item.product || {};
              const image = product.images?.[0] || 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=600&q=80';
              return (
                <div key={item._id} className="py-3 flex items-center gap-3">
                  <img
                    src={image}
                    alt={product.name}
                    className="w-12 h-16 object-cover bg-niksen-border rounded-micro flex-shrink-0"
                  />
                  <div className="flex-1 min-w-0 text-xs">
                    <p className="font-medium uppercase truncate">{product.name}</p>
                    <p className="text-xxs font-mono text-niksen-muted">
                      QTY: {item.quantity} &bull; {item.selectedSize || 'STANDARD'}
                    </p>
                  </div>
                  <span className="text-xs font-mono">
                    {formatCents(item.lineTotalCents || (product.priceCents * item.quantity))}
                  </span>
                </div>
              );
            })}
          </div>

          {/* Quote Financials */}
          <div className="space-y-3 pt-3 border-t border-niksen-border text-xs">
            {loadingQuote ? (
              <div className="py-4 text-center">
                <Loader2 size={16} className="animate-spin text-niksen-black mx-auto" />
                <span className="text-xxs uppercase font-mono text-niksen-muted mt-1 block">
                  CALCULATING FINANCIAL QUOTE...
                </span>
              </div>
            ) : quote ? (
              <>
                <div className="flex justify-between">
                  <span className="text-niksen-muted uppercase tracking-wider">SUBTOTAL</span>
                  <span className="font-mono">{formatCents(quote.subtotalCents ?? quote.financials?.subtotalCents ?? 0)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-niksen-muted uppercase tracking-wider">SHIPPING FEE</span>
                  <span className="font-mono">
                    {(quote.shippingCents ?? quote.shippingFeeCents ?? quote.financials?.shippingFeeCents ?? 0) > 0
                      ? formatCents(quote.shippingCents ?? quote.shippingFeeCents ?? quote.financials?.shippingFeeCents)
                      : 'COMPLIMENTARY'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-niksen-muted uppercase tracking-wider">DUTIES &amp; TAXES</span>
                  <span className="font-mono uppercase text-niksen-black">INCLUDED</span>
                </div>

                <div className="pt-4 border-t border-niksen-border flex justify-between text-base font-semibold">
                  <span className="uppercase tracking-wider">TOTAL</span>
                  <span className="font-mono">{formatCents(quote.totalCents ?? quote.orderTotalCents ?? quote.financials?.orderTotalCents ?? 0)}</span>
                </div>
              </>
            ) : (
              <p className="text-xxs text-niksen-muted font-mono uppercase text-center py-2">
                SELECT A DELIVERY ADDRESS TO RETRIEVE FINAL QUOTE
              </p>
            )}
          </div>

          {/* Place Order CTA */}
          <button
            type="button"
            onClick={handlePlaceOrder}
            disabled={submitting || !selectedAddressId || items.length === 0}
            className="w-full bg-niksen-black text-niksen-white py-4 text-label tracking-widest uppercase hover:bg-niksen-dark transition-colors rounded-micro flex items-center justify-center gap-2 group disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {submitting ? (
              <>
                <Loader2 size={14} className="animate-spin" />
                <span>CONFIRMING ACQUISITION...</span>
              </>
            ) : (
              <>
                <span>CONFIRM ORDER &bull; {quote ? formatCents(quote.totalCents ?? quote.orderTotalCents ?? quote.financials?.orderTotalCents) : ''}</span>
                <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
              </>
            )}
          </button>

          <div className="pt-2 text-xxs font-mono text-niksen-muted text-center">
            IDEMPOTENT TRANSACTION &bull; INVENTORY RESERVED AT CHECKOUT
          </div>
        </div>
      </div>
    </div>
  );
}
