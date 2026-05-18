import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Building2, Users, DollarSign, BarChart3, Shield, Bell,
  CheckCircle, ArrowRight, Smartphone, MessageSquare,
  Calendar, Lock, Database, Wifi, CreditCard
} from 'lucide-react';
import Carousel3D from '@/shared/components/Carousel/Carousel3D';

const ServicesPage = () => {
  const heroSlides = [
    {
      title: 'Billing & Accounting Made Simple',
      subtitle: 'Generate bills for all flats in one click. Track collections in real-time with automated reminders.',
      icon: DollarSign,
      gradient: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      features: ['Auto-generate monthly bills', 'One-click batch billing', 'Real-time collection tracking'],
      cta: (
        <Link to="/register" className="btn btn-light btn-lg">
          Start Free Trial <ArrowRight size={20} className="ms-2" />
        </Link>
      )
    },
    {
      title: 'WhatsApp & SMS Notifications',
      subtitle: 'Send bill reminders and updates directly to residents automatically. 98% open rate guaranteed.',
      icon: MessageSquare,
      gradient: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
      features: ['Auto bill reminders', 'Instant payment confirmations', 'Broadcast notices to all'],
      cta: (
        <Link to="/register" className="btn btn-light btn-lg">
          Get Started <ArrowRight size={20} className="ms-2" />
        </Link>
      )
    },
    {
      title: 'Visitor Management System',
      subtitle: 'Digital visitor log with instant resident notifications. Know everyone who enters your building.',
      icon: Shield,
      gradient: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
      features: ['Digital visitor log', 'Security guard mobile app', 'Instant notifications'],
      cta: (
        <Link to="/register" className="btn btn-light btn-lg">
          Try It Free <ArrowRight size={20} className="ms-2" />
        </Link>
      )
    },
    {
      title: 'Space Booking Made Easy',
      subtitle: 'Book community halls and shared spaces online. Live calendar with zero double bookings.',
      icon: Calendar,
      gradient: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)',
      features: ['Online booking system', 'Live availability calendar', 'Auto-confirmations'],
      cta: (
        <Link to="/register" className="btn btn-light btn-lg">
          Start Now <ArrowRight size={20} className="ms-2" />
        </Link>
      )
    },
    {
      title: 'Complete Reports & Analytics',
      subtitle: 'Present clear numbers at every committee meeting. Export to PDF or Excel instantly.',
      icon: BarChart3,
      gradient: 'linear-gradient(135deg, #fa709a 0%, #fee140 100%)',
      features: ['Monthly collection reports', 'Expense summaries', 'Occupancy analytics'],
      cta: (
        <Link to="/register" className="btn btn-light btn-lg">
          Explore Features <ArrowRight size={20} className="ms-2" />
        </Link>
      )
    },
  ];

  const coreServices = [
    {
      icon: DollarSign,
      title: 'Billing & Accounting',
      description: 'Automate every bill. Collect every Taka.',
      features: [
        'Auto-generate monthly service charge bills',
        'One-click batch billing for all flats',
        'Real-time collection dashboard with reports',
        'Expense tracking & financial summaries',
        'Full audit trail for AGM meetings',
      ]
    },
    {
      icon: MessageSquare,
      title: 'WhatsApp & SMS Notifications',
      description: 'Notify residents instantly on WhatsApp.',
      features: [
        'Auto bill reminders before & after due date',
        'Maintenance status updates to residents',
        'Broadcast notices to all flats at once',
        'Payment confirmation messages instantly',
        '98% WhatsApp open rate',
      ]
    },
    {
      icon: Shield,
      title: 'Visitor Management',
      description: 'Know everyone who enters your building.',
      features: [
        'Digital visitor log — no paper registers',
        'Security guard mobile app for entry/exit',
        'Resident notified when visitor arrives',
        'Full visitor history & reports',
        'Entry & exit time auto-stamped',
      ]
    },
    {
      icon: Calendar,
      title: 'Space Booking',
      description: 'Book common areas without the conflict.',
      features: [
        'Book community hall, gym, rooftop online',
        'Live calendar — see availability instantly',
        'Auto-confirmation sent to resident on WhatsApp',
        'Committee controls approval & cancellation',
        'Zero double bookings — ever',
      ]
    },
    {
      icon: Building2,
      title: 'Apartment Management',
      description: 'Manage all flats, owners, and tenants from one dashboard.',
      features: [
        'Multi-building support',
        'Flat & owner profiles',
        'Lease & occupancy tracking',
        'Maintenance request management',
        'Bulk operations for all flats',
      ]
    },
    {
      icon: BarChart3,
      title: 'Reports & Analytics',
      description: 'Present clear numbers at every committee meeting.',
      features: [
        'Monthly collection reports',
        'Expense & income summaries',
        'Occupancy rate analytics',
        'Overdue payment tracking',
        'Export to PDF / Excel',
      ]
    },
  ];

  const integrations = [
    { name: 'bKash', description: 'Mobile payment', icon: CreditCard },
    { name: 'Nagad', description: 'Digital wallet', icon: CreditCard },
    { name: 'Rocket', description: 'Mobile banking', icon: CreditCard },
    { name: 'WhatsApp', description: 'Notifications', icon: MessageSquare },
    { name: 'SMS Gateway', description: 'Text messaging', icon: Bell },
    { name: 'Bank Transfer', description: 'Direct transfer', icon: Database },
  ];

  const plans = [
    {
      name: 'Free',
      subtitle: 'Perfect for very small buildings. Try before you upgrade.',
      price: '0 BDT',
      features: ['Up to 10 units', 'Basic billing', 'Expense tracking'],
      tiers: null,
      button: 'Start Free',
      featured: false,
    },
    {
      name: 'Standard',
      subtitle: 'All core features for most buildings',
      price: 'From 1,000 BDT/mo',
      features: ['Core management features', 'Accounts & expense tracking', 'Committee management', 'SMS notification'],
      tiers: [
        { label: 'Small (10-20 units)', price: '1,000 BDT' },
        { label: 'Medium (21-60 units)', price: '2,000 BDT' },
        { label: 'Large (61-100 units)', price: '3,000 BDT' },
        { label: 'Extra Large (100+ units)', price: '5,000 BDT' },
      ],
      button: 'Start Standard',
      featured: true,
    },
    {
      name: 'Premium',
      subtitle: 'Best for large buildings. Priority support.',
      price: 'From 1,500 BDT/mo',
      features: ['Everything in standard', '24/7 priority support', 'Advanced report and customization', 'User Access Control', 'Occupant portal'],
      tiers: [
        { label: 'Small (10-20 units)', price: '1,500 BDT' },
        { label: 'Medium (21-60 units)', price: '2,800 BDT' },
        { label: 'Large (61-100 units)', price: '4,500 BDT' },
        { label: 'Extra Large (100+ units)', price: '6,000 BDT' },
      ],
      button: 'Start Premium',
      featured: false,
    },
  ];

  const benefits = [
    { emoji: '⏱️', title: 'Saves 3+ Hours Every Month', desc: 'What used to take a full day of manual work — billing, chasing, recording — now takes minutes.' },
    { emoji: '🧮', title: 'Zero Manual Calculations', desc: 'No Excel. No calculator. The system handles all calculations automatically — error free, every time.' },
    { emoji: '📊', title: 'Full Financial Audit Trail', desc: 'Every payment, every expense, every bill — recorded and reportable. Perfect for AGM meetings.' },
    { emoji: '📱', title: 'Works on Any Device', desc: 'Manage billing from your phone, tablet, or desktop — no app download needed. Just open your browser.' },
  ];

  return (
    <div className="services-page">
      {/* Hero with 3D Carousel */}
      <section className="services-hero" style={{ background: 'linear-gradient(180deg, #0f172a 0%, #1e293b 100%)', overflow: 'hidden' }}>
        <div className="container-fluid px-0">
          <Carousel3D slides={heroSlides} autoPlay={true} interval={5000} />
        </div>
      </section>

      {/* Core Services */}
      <section className="core-services py-5">
        <div className="container">
          <div className="text-center mb-5">
            <h2 className="section-title">Core Services</h2>
            <p className="section-subtitle">Our comprehensive suite of building management tools</p>
          </div>
          <div className="row g-4">
            {coreServices.map((service, i) => {
              const Icon = service.icon;
              return (
                <div key={i} className="col-lg-6">
                  <div className="service-card h-100">
                    <div className="service-header">
                      <div className="service-icon"><Icon size={28} /></div>
                      <div>
                        <h3 className="service-title">{service.title}</h3>
                        <p className="service-description">{service.description}</p>
                      </div>
                    </div>
                    <ul className="service-features">
                      {service.features.map((f, j) => (
                        <li key={j}><CheckCircle size={14} className="text-success me-2" />{f}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Key Benefits */}
      <section className="py-5 bg-light">
        <div className="container">
          <div className="text-center mb-5">
            <h2 className="section-title">Key Benefits</h2>
            <p className="section-subtitle">Why building committees across Bangladesh choose us</p>
          </div>
          <div className="row g-4">
            {benefits.map((b, i) => (
              <div key={i} className="col-md-6 col-lg-3">
                <div className="card h-100 text-center" style={{ padding: '1.5rem' }}>
                  <div style={{ fontSize: '2rem', marginBottom: '0.75rem' }}>{b.emoji}</div>
                  <h5 style={{ fontWeight: 700, fontSize: '0.95rem', marginBottom: '0.5rem' }}>{b.title}</h5>
                  <p style={{ fontSize: '0.82rem', color: 'var(--gray-500)', margin: 0 }}>{b.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Integrations */}
      <section className="integrations py-5">
        <div className="container">
          <div className="text-center mb-5">
            <h2 className="section-title">Payment & Notification Integrations</h2>
            <p className="section-subtitle">Connect with the tools your residents already use</p>
          </div>
          <div className="row g-4 justify-content-center">
            {integrations.map((item, i) => {
              const Icon = item.icon;
              return (
                <div key={i} className="col-6 col-md-4 col-lg-2">
                  <div className="integration-card text-center">
                    <div className="integration-icon"><Icon size={28} /></div>
                    <h5 className="integration-name">{item.name}</h5>
                    <p className="integration-description">{item.description}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section className="pricing py-5 bg-light">
        <div className="container">
          <div className="text-center mb-5">
            <h2 className="section-title">Choose Your Plan</h2>
            <p className="section-subtitle">Simple, transparent pricing — free to start</p>
          </div>
          <div className="row g-4">
            {plans.map((plan, i) => (
              <div key={i} className="col-md-4">
                <div style={{
                  background: '#fff',
                  borderRadius: 12,
                  border: plan.featured ? '2px solid #22c55e' : '1px solid #e5e7eb',
                  boxShadow: plan.featured ? '0 8px 24px rgba(34,197,94,0.12)' : '0 2px 8px rgba(0,0,0,0.06)',
                  padding: '1.75rem',
                  height: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                }}>
                  <h3 style={{ fontWeight: 700, fontSize: '1.5rem', textAlign: 'center', marginBottom: '0.35rem', color: '#111' }}>
                    {plan.name}
                  </h3>
                  <p style={{ textAlign: 'center', color: '#6b7280', fontSize: '0.82rem', marginBottom: '1.25rem' }}>
                    {plan.subtitle}
                  </p>
                  <div style={{ fontWeight: 700, fontSize: '1.6rem', color: '#111', marginBottom: '1.25rem' }}>
                    {plan.price}
                  </div>
                  <ul style={{ paddingLeft: '1.2rem', marginBottom: '1.25rem', fontSize: '0.875rem', color: '#374151' }}>
                    {plan.features.map(f => (
                      <li key={f} style={{ marginBottom: '0.35rem' }}>{f}</li>
                    ))}
                  </ul>
                  {plan.tiers && (
                    <div style={{ marginBottom: '1.25rem' }}>
                      <p style={{ fontWeight: 700, fontSize: '0.8rem', color: '#111', marginBottom: '0.5rem' }}>
                        Pricing by building size:
                      </p>
                      {plan.tiers.map(tier => (
                        <div key={tier.label} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: '#374151', marginBottom: '0.3rem' }}>
                          <span>{tier.label}</span>
                          <span style={{ fontWeight: 700 }}>{tier.price}</span>
                        </div>
                      ))}
                    </div>
                  )}
                  <div style={{ flexGrow: 1 }} />
                  <Link to="/register" style={{
                    display: 'block',
                    width: '100%',
                    background: '#111',
                    color: '#fff',
                    border: 'none',
                    borderRadius: 8,
                    padding: '0.65rem 1rem',
                    fontWeight: 600,
                    fontSize: '0.9rem',
                    textAlign: 'center',
                    textDecoration: 'none',
                  }}>
                    {plan.button}
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Security */}
      <section className="security py-5">
        <div className="container">
          <div className="row align-items-center">
            <div className="col-lg-6">
              <h2 className="section-title">Enterprise-Grade Security</h2>
              <p className="section-subtitle mb-4">Your building data is protected with bank-level security.</p>
              <div className="security-features">
                {[
                  { icon: Lock, title: 'End-to-End Encryption', desc: 'All data encrypted in transit and at rest using AES-256 encryption.' },
                  { icon: Shield, title: 'Multi-Tenant Isolation', desc: 'Each building\'s data is completely isolated — no cross-access possible.' },
                  { icon: Database, title: 'Daily Backups', desc: 'Automated daily backups with point-in-time recovery capabilities.' },
                  { icon: Wifi, title: '99.9% Uptime SLA', desc: 'Guaranteed uptime with redundant infrastructure and monitoring.' },
                ].map((s, i) => {
                  const Icon = s.icon;
                  return (
                    <div key={i} className="security-feature">
                      <Icon size={20} className="text-primary me-3" />
                      <div><h5>{s.title}</h5><p>{s.desc}</p></div>
                    </div>
                  );
                })}
              </div>
            </div>
            <div className="col-lg-6">
              <div className="security-visual">
                <div className="security-shield">
                  <Shield size={100} className="text-primary" />
                  <div className="security-badges">
                    <div className="badge bg-success">Data Encrypted</div>
                    <div className="badge bg-primary">99.9% Uptime</div>
                    <div className="badge bg-warning">Daily Backup</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="services-cta py-5 bg-secondary text-white">
        <div className="container text-center">
          <h2 className="section-title text-white">Ready to Get Started?</h2>
          <p className="section-subtitle text-white-50 mb-4">
            Join 4,000+ apartments already running on this platform — free to start
          </p>
          <div className="cta-actions">
            <Link to="/register" className="btn btn-light btn-lg me-3">Start Free Trial</Link>
            <Link to="/contact" className="btn btn-outline-light btn-lg">Schedule Demo</Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default ServicesPage;
