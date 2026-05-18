import React, { useState } from 'react';
import { Modal } from 'react-bootstrap';
import { useAuth } from '@/context/AuthContext';
import { toast } from 'react-toastify';
import { CheckCircle, CreditCard, Phone, Building2 } from 'lucide-react';

const plans = [
  {
    name: 'Free',
    key: 'free',
    subtitle: 'Perfect for very small buildings.',
    price: 0,
    priceLabel: '0 BDT',
    features: ['Up to 5 units', 'Basic billing', 'Expense tracking'],
    tiers: null,
    featured: false,
  },
  {
    name: 'Standard',
    key: 'standard',
    subtitle: 'All core features for most buildings',
    price: 1000,
    priceLabel: 'From 1,000 BDT/mo',
    features: ['Core management features', 'Accounts & expense tracking', 'Committee management', 'SMS notification'],
    tiers: [
      { label: 'Small (10–20 units)', price: 1000 },
      { label: 'Medium (21–60 units)', price: 2000 },
      { label: 'Large (61–100 units)', price: 3000 },
      { label: 'Extra Large (100+ units)', price: 5000 },
    ],
    featured: true,
  },
  {
    name: 'Premium',
    key: 'premium',
    subtitle: 'Best for large buildings. Priority support.',
    price: 1500,
    priceLabel: 'From 1,500 BDT/mo',
    features: ['Everything in Standard', '24/7 priority support', 'Advanced reports & customization', 'User Access Control', 'Occupant portal'],
    tiers: [
      { label: 'Small (10–20 units)', price: 1500 },
      { label: 'Medium (21–60 units)', price: 2800 },
      { label: 'Large (61–100 units)', price: 4500 },
      { label: 'Extra Large (100+ units)', price: 6000 },
    ],
    featured: false,
  },
];

const PAYMENT_METHODS = [
  { key: 'bkash', label: 'bKash', number: '01700-000000', icon: Phone, color: '#E2136E' },
  { key: 'nagad', label: 'Nagad', number: '01700-000001', icon: Phone, color: '#F6A623' },
  { key: 'bank', label: 'Bank Transfer', number: 'AC: 1234567890 — Dutch-Bangla Bank', icon: Building2, color: '#1a56db' },
  { key: 'card', label: 'Credit/Debit Card', number: 'Visa / Mastercard accepted', icon: CreditCard, color: '#374151' },
];

const PaymentModal = ({ plan, onClose, onSuccess }) => {
  const [step, setStep] = useState(1); // 1=select tier, 2=select method, 3=confirm
  const [selectedTier, setSelectedTier] = useState(plan.tiers ? null : { label: plan.name, price: plan.price });
  const [selectedMethod, setSelectedMethod] = useState(null);
  const [txnId, setTxnId] = useState('');
  const [processing, setProcessing] = useState(false);

  const handleConfirm = async () => {
    if (!txnId.trim()) { toast.error('Please enter your transaction ID'); return; }
    setProcessing(true);
    await new Promise(r => setTimeout(r, 1200));
    setProcessing(false);
    onSuccess(plan.name, selectedTier, selectedMethod, txnId);
  };

  return (
    <Modal show onHide={onClose} size="md" centered>
      <Modal.Header closeButton>
        <Modal.Title style={{ fontSize: '1rem', fontWeight: 700 }}>
          Upgrade to {plan.name}
          {step > 1 && <span style={{ fontSize: '0.75rem', color: 'var(--gray-400)', marginLeft: 8 }}>Step {step} of 3</span>}
        </Modal.Title>
      </Modal.Header>
      <Modal.Body>

        {/* Step 1: Select tier */}
        {step === 1 && plan.tiers && (
          <div>
            <p style={{ fontSize: '0.875rem', color: 'var(--gray-600)', marginBottom: '1rem' }}>
              Select your building size:
            </p>
            {plan.tiers.map(tier => (
              <div
                key={tier.label}
                onClick={() => setSelectedTier(tier)}
                style={{
                  padding: '0.875rem 1rem',
                  borderRadius: 8,
                  border: selectedTier?.label === tier.label ? '2px solid var(--primary)' : '1px solid var(--gray-200)',
                  marginBottom: '0.5rem',
                  cursor: 'pointer',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  background: selectedTier?.label === tier.label ? 'var(--primary-bg)' : '#fff',
                }}
              >
                <span style={{ fontSize: '0.875rem', fontWeight: 500 }}>{tier.label}</span>
                <span style={{ fontWeight: 700, color: 'var(--primary)' }}>৳{tier.price.toLocaleString()}/mo</span>
              </div>
            ))}
            <button
              className="btn btn-primary w-100 mt-3"
              disabled={!selectedTier}
              onClick={() => setStep(2)}
            >
              Continue →
            </button>
          </div>
        )}

        {/* Step 1 (no tiers) or Step 2: Select payment method */}
        {((step === 1 && !plan.tiers) || step === 2) && (
          <div>
            {selectedTier && (
              <div style={{ background: 'var(--primary-bg)', borderRadius: 8, padding: '0.75rem 1rem', marginBottom: '1rem', display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ fontSize: '0.875rem', color: 'var(--gray-700)' }}>{selectedTier.label}</span>
                <span style={{ fontWeight: 700, color: 'var(--primary)' }}>৳{selectedTier.price.toLocaleString()}/mo</span>
              </div>
            )}
            <p style={{ fontSize: '0.875rem', color: 'var(--gray-600)', marginBottom: '1rem' }}>
              Choose payment method:
            </p>
            {PAYMENT_METHODS.map(m => (
              <div
                key={m.key}
                onClick={() => setSelectedMethod(m)}
                style={{
                  padding: '0.875rem 1rem',
                  borderRadius: 8,
                  border: selectedMethod?.key === m.key ? '2px solid var(--primary)' : '1px solid var(--gray-200)',
                  marginBottom: '0.5rem',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.75rem',
                  background: selectedMethod?.key === m.key ? 'var(--primary-bg)' : '#fff',
                }}
              >
                <m.icon size={18} style={{ color: m.color, flexShrink: 0 }} />
                <div>
                  <div style={{ fontWeight: 600, fontSize: '0.875rem' }}>{m.label}</div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--gray-500)' }}>{m.number}</div>
                </div>
              </div>
            ))}
            <button
              className="btn btn-primary w-100 mt-3"
              disabled={!selectedMethod}
              onClick={() => setStep(plan.tiers ? 3 : 2)}
            >
              Continue →
            </button>
          </div>
        )}

        {/* Step 3 (or 2 for no-tier): Confirm transaction */}
        {((step === 3 && plan.tiers) || (step === 2 && !plan.tiers)) && (
          <div>
            <div style={{ background: 'var(--gray-50)', borderRadius: 8, padding: '1rem', marginBottom: '1rem' }}>
              <div style={{ fontSize: '0.8rem', color: 'var(--gray-500)', marginBottom: 4 }}>Payment Summary</div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                <span style={{ fontSize: '0.875rem' }}>Plan</span>
                <span style={{ fontWeight: 600 }}>{plan.name} — {selectedTier?.label}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                <span style={{ fontSize: '0.875rem' }}>Amount</span>
                <span style={{ fontWeight: 700, color: 'var(--primary)' }}>৳{selectedTier?.price?.toLocaleString()}/mo</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ fontSize: '0.875rem' }}>Method</span>
                <span style={{ fontWeight: 600 }}>{selectedMethod?.label}</span>
              </div>
            </div>

            <div style={{ background: '#fffbeb', border: '1px solid #fcd34d', borderRadius: 8, padding: '0.75rem', marginBottom: '1rem', fontSize: '0.8rem', color: '#92400e' }}>
              Send <strong>৳{selectedTier?.price?.toLocaleString()}</strong> to <strong>{selectedMethod?.number}</strong> and enter the Transaction ID below.
            </div>

            <div className="mb-3">
              <label style={{ fontSize: '0.875rem', fontWeight: 600, marginBottom: 6, display: 'block' }}>
                Transaction ID *
              </label>
              <input
                type="text"
                className="form-control"
                placeholder="e.g. 8N7A2B3C4D"
                value={txnId}
                onChange={e => setTxnId(e.target.value)}
              />
            </div>

            <button
              className="btn btn-primary w-100"
              onClick={handleConfirm}
              disabled={processing || !txnId.trim()}
            >
              {processing ? <><span className="spinner-border spinner-border-sm me-2" />Processing...</> : 'Confirm Payment'}
            </button>
          </div>
        )}
      </Modal.Body>
    </Modal>
  );
};

const SubscriptionPage = () => {
  const { tenant } = useAuth();
  const currentPlan = tenant?.plan || 'free';
  const [selectedPlan, setSelectedPlan] = useState(null);

  const handleSuccess = (planName, tier, method, txnId) => {
    setSelectedPlan(null);
    toast.success(`Payment submitted! Your ${planName} plan will be activated within 24 hours after verification. TxnID: ${txnId}`);
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Subscription Plans</h1>
          <p className="page-subtitle">
            Current plan:{' '}
            <strong style={{ color: 'var(--primary)', textTransform: 'capitalize' }}>{currentPlan}</strong>
          </p>
        </div>
      </div>

      <div className="row g-4">
        {plans.map(plan => {
          const isCurrentPlan = plan.key === currentPlan;
          return (
            <div key={plan.name} className="col-md-4">
              <div style={{
                background: '#fff',
                borderRadius: 12,
                border: isCurrentPlan ? '2px solid var(--primary)' : plan.featured ? '2px solid #22c55e' : '1px solid #e5e7eb',
                boxShadow: plan.featured ? '0 8px 24px rgba(34,197,94,0.12)' : '0 2px 8px rgba(0,0,0,0.06)',
                padding: '1.75rem',
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                position: 'relative',
              }}>
                {isCurrentPlan && (
                  <div style={{
                    position: 'absolute', top: -12, left: '50%', transform: 'translateX(-50%)',
                    background: 'var(--primary)', color: '#fff', fontSize: '0.7rem',
                    fontWeight: 700, padding: '0.2em 0.8em', borderRadius: 20, whiteSpace: 'nowrap',
                  }}>
                    CURRENT PLAN
                  </div>
                )}

                <h3 style={{ fontWeight: 700, fontSize: '1.5rem', textAlign: 'center', marginBottom: '0.35rem', color: '#111' }}>
                  {plan.name}
                </h3>
                <p style={{ textAlign: 'center', color: '#6b7280', fontSize: '0.82rem', marginBottom: '1.25rem' }}>
                  {plan.subtitle}
                </p>
                <div style={{ fontWeight: 700, fontSize: '1.6rem', color: '#111', marginBottom: '1.25rem' }}>
                  {plan.priceLabel}
                </div>

                <ul style={{ paddingLeft: 0, listStyle: 'none', marginBottom: '1.25rem', fontSize: '0.875rem', color: '#374151' }}>
                  {plan.features.map(f => (
                    <li key={f} style={{ marginBottom: '0.4rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <CheckCircle size={14} style={{ color: '#22c55e', flexShrink: 0 }} />
                      {f}
                    </li>
                  ))}
                </ul>

                {plan.tiers && (
                  <div style={{ marginBottom: '1.25rem', background: '#f9fafb', borderRadius: 8, padding: '0.75rem' }}>
                    <p style={{ fontWeight: 700, fontSize: '0.78rem', color: '#111', marginBottom: '0.5rem' }}>
                      Pricing by building size:
                    </p>
                    {plan.tiers.map(tier => (
                      <div key={tier.label} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', color: '#374151', marginBottom: '0.25rem' }}>
                        <span>{tier.label}</span>
                        <span style={{ fontWeight: 700 }}>৳{tier.price.toLocaleString()}</span>
                      </div>
                    ))}
                  </div>
                )}

                <div style={{ flexGrow: 1 }} />

                <button
                  onClick={() => isCurrentPlan ? null : setSelectedPlan(plan)}
                  disabled={isCurrentPlan}
                  style={{
                    width: '100%',
                    background: isCurrentPlan ? 'var(--gray-200)' : plan.featured ? '#22c55e' : '#111',
                    color: isCurrentPlan ? 'var(--gray-500)' : '#fff',
                    border: 'none',
                    borderRadius: 8,
                    padding: '0.65rem 1rem',
                    fontWeight: 600,
                    fontSize: '0.9rem',
                    cursor: isCurrentPlan ? 'default' : 'pointer',
                  }}
                >
                  {isCurrentPlan ? '✓ Active' : plan.key === 'free' ? 'Downgrade to Free' : `Upgrade to ${plan.name}`}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {selectedPlan && (
        <PaymentModal
          plan={selectedPlan}
          onClose={() => setSelectedPlan(null)}
          onSuccess={handleSuccess}
        />
      )}
    </div>
  );
};

export default SubscriptionPage;
