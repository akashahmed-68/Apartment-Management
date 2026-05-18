import React, { useState } from 'react';
import { HelpCircle, MessageSquare, Mail, Phone, ChevronDown, ChevronUp, ExternalLink } from 'lucide-react';

const faqs = [
  { q: 'How do I add a new apartment?', a: 'Go to Apartments → click "Add Apartment". Fill in the apartment number, floor, rent amount and status, then click Create.' },
  { q: 'How do I register a tenant?', a: 'Go to Tenants → click "Add Tenant". Enter the tenant\'s name, email, phone, assign an apartment and set the lease dates.' },
  { q: 'How do I record a rent payment?', a: 'Go to Payments → click "Record Payment". Select the apartment, enter the amount, choose the payment method and date.' },
  { q: 'How do I change my password?', a: 'Go to Settings → Security section → click "Change Password". Enter your current password and the new password.' },
  { q: 'How do I update my organization name?', a: 'Go to Settings → Organization Settings section. Update the name and click "Update Organization".' },
  { q: 'What is the difference between Free and Pro plan?', a: 'Free plan allows up to 5 apartments. Pro plan gives unlimited apartments and access to all advanced features.' },
  { q: 'How do I export payment reports?', a: 'Go to Reports page and click "Export All", or go to Payments and click the Export button.' },
  { q: 'How do I resolve a complaint?', a: 'Go to Complaints, find the complaint and change its status to "Resolved" using the status dropdown.' },
];

const HelpPage = () => {
  const [openFaq, setOpenFaq] = useState(null);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Help & Support</h1>
          <p className="page-subtitle">Find answers and get in touch with our support team</p>
        </div>
      </div>

      <div className="row g-4">
        {/* Contact cards */}
        <div className="col-12">
          <div className="row g-3 mb-2">
            {[
              { icon: Mail, label: 'Email Support', value: 'support@apartmentsaas.com', sub: 'Response within 24 hours', color: 'primary' },
              { icon: Phone, label: 'Phone Support', value: '+880 1700-000000', sub: 'Sat–Thu, 9am–6pm', color: 'success' },
              { icon: MessageSquare, label: 'Live Chat', value: 'Chat with us', sub: 'Available on Pro plan', color: 'info' },
            ].map(c => (
              <div key={c.label} className="col-md-4">
                <div className="card text-center" style={{ padding: '1.5rem' }}>
                  <div className={`stat-card-icon ${c.color}`} style={{ margin: '0 auto 0.75rem' }}>
                    <c.icon size={20} />
                  </div>
                  <div style={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--gray-800)', marginBottom: 4 }}>{c.label}</div>
                  <div style={{ fontWeight: 600, color: 'var(--primary)', fontSize: '0.875rem', marginBottom: 2 }}>{c.value}</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--gray-400)' }}>{c.sub}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* FAQ */}
        <div className="col-lg-8">
          <div className="card">
            <div className="card-header d-flex align-items-center gap-2">
              <HelpCircle size={16} style={{ color: 'var(--primary)' }} />
              <h5 className="card-header-title mb-0">Frequently Asked Questions</h5>
            </div>
            <div className="card-body p-0">
              {faqs.map((faq, i) => (
                <div key={i} style={{ borderBottom: i < faqs.length - 1 ? '1px solid var(--gray-100)' : 'none' }}>
                  <button
                    className="w-100 text-start d-flex align-items-center justify-content-between"
                    style={{ padding: '1rem 1.25rem', background: 'none', border: 'none', cursor: 'pointer', fontWeight: 600, fontSize: '0.875rem', color: 'var(--gray-800)' }}
                    onClick={() => setOpenFaq(openFaq === i ? null : i)}
                  >
                    {faq.q}
                    {openFaq === i ? <ChevronUp size={16} style={{ flexShrink: 0, color: 'var(--primary)' }} /> : <ChevronDown size={16} style={{ flexShrink: 0, color: 'var(--gray-400)' }} />}
                  </button>
                  {openFaq === i && (
                    <div style={{ padding: '0 1.25rem 1rem', fontSize: '0.875rem', color: 'var(--gray-600)', lineHeight: 1.6 }}>
                      {faq.a}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Quick links */}
        <div className="col-lg-4">
          <div className="card">
            <div className="card-header">
              <h5 className="card-header-title mb-0">Quick Links</h5>
            </div>
            <div className="card-body d-grid gap-2">
              {[
                { label: 'Documentation', href: '#' },
                { label: 'Video Tutorials', href: '#' },
                { label: 'Release Notes', href: '#' },
                { label: 'Report a Bug', href: '#' },
              ].map(link => (
                <a key={link.label} href={link.href}
                  className="btn btn-outline-secondary d-flex align-items-center justify-content-between"
                  style={{ fontSize: '0.875rem' }}>
                  {link.label}
                  <ExternalLink size={13} />
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HelpPage;
