import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X, ArrowRight } from 'lucide-react';
import { useMediaQuery } from '@/shared/hooks/useMediaQuery';

const PublicLayout = ({ children }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();
  const isMobile = useMediaQuery('(max-width: 991px)');

  const navItems = [
    { path: '/', label: 'Home' },
    { path: '/services', label: 'Our Services' },
    { path: '/about', label: 'About Us' },
    { path: '/contact', label: 'Contact Us' }
  ];

  const isActive = (path) => {
    if (path === '/') {
      return location.pathname === '/';
    }
    return location.pathname.startsWith(path);
  };

  return (
    <div className="public-layout">
      {/* Header */}
      <header className="public-header">
        <nav className="navbar navbar-expand-lg navbar-light bg-white shadow-sm">
          <div className="container">
            {/* Brand */}
            <Link className="navbar-brand" to="/">
              <div className="brand-logo">
                <img src="/dwellio.png" alt="Dwellio" style={{ width: 40, height: 40, objectFit: 'contain' }} />
                <div className="brand-text">
                  <div className="brand-name">Dwellio</div>
                  <div className="brand-tagline">Property Management</div>
                </div>
              </div>
            </Link>

            {/* Mobile menu toggle */}
            <button
              className="navbar-toggler border-0"
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label="Toggle navigation"
            >
              {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>

            {/* Navigation */}
            <div className={`collapse navbar-collapse ${mobileMenuOpen ? 'show' : ''}`}>
              <ul className="navbar-nav me-auto">
                {navItems.map((item) => (
                  <li key={item.path} className="nav-item">
                    <Link
                      className={`nav-link ${isActive(item.path) ? 'active' : ''}`}
                      to={item.path}
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>

              {/* CTA Buttons */}
              <div className="navbar-nav">
                <Link
                  className="nav-link"
                  to="/login"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  Sign In
                </Link>
                <Link
                  className="btn btn-primary ms-2"
                  to="/register"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  Start Free Trial
                  {!isMobile && <ArrowRight size={16} className="ms-1" />}
                </Link>
              </div>
            </div>
          </div>
        </nav>
      </header>

      {/* Main Content */}
      <main className="public-main">
        {children}
      </main>

      {/* Footer */}
      <footer className="public-footer bg-dark text-white py-5">
        <div className="container">
          <div className="row g-4">
            {/* Company Info */}
            <div className="col-lg-4">
              <div className="footer-brand mb-4">
                <div className="brand-logo">
                  <img src="/dwellio.png" alt="Dwellio" style={{ width: 36, height: 36, objectFit: 'contain' }} />
                  <div className="brand-text">
                    <div className="brand-name text-white">Dwellio</div>
                    <div className="brand-tagline text-white-50">Property Management</div>
                  </div>
                </div>
              </div>
              <p className="text-white-50 mb-4">
                Streamline your property management with our comprehensive SaaS platform. 
                Manage tenants, collect rent, and grow your business—all in one place.
              </p>
              <div className="social-links">
                <a href="#" className="social-link">Twitter</a>
                <a href="#" className="social-link">LinkedIn</a>
                <a href="#" className="social-link">Facebook</a>
              </div>
            </div>

            {/* Quick Links */}
            <div className="col-md-6 col-lg-2">
              <h5 className="footer-title">Product</h5>
              <ul className="footer-links">
                <li><Link to="/services">Features</Link></li>
                <li><Link to="/services">Pricing</Link></li>
                <li><Link to="/services">Integrations</Link></li>
                <li><Link to="/services">Security</Link></li>
              </ul>
            </div>

            <div className="col-md-6 col-lg-2">
              <h5 className="footer-title">Company</h5>
              <ul className="footer-links">
                <li><Link to="/about">About Us</Link></li>
                <li><Link to="/contact">Contact</Link></li>
                <li><a href="#">Careers</a></li>
                <li><a href="#">Press</a></li>
              </ul>
            </div>

            <div className="col-md-6 col-lg-2">
              <h5 className="footer-title">Support</h5>
              <ul className="footer-links">
                <li><a href="#">Help Center</a></li>
                <li><a href="#">Documentation</a></li>
                <li><a href="#">API Reference</a></li>
                <li><a href="#">Status</a></li>
              </ul>
            </div>

            <div className="col-md-6 col-lg-2">
              <h5 className="footer-title">Legal</h5>
              <ul className="footer-links">
                <li><a href="#">Privacy Policy</a></li>
                <li><a href="#">Terms of Service</a></li>
                <li><a href="#">Cookie Policy</a></li>
                <li><a href="#">GDPR</a></li>
              </ul>
            </div>
          </div>

          <hr className="my-4 border-secondary" />

          <div className="row align-items-center">
            <div className="col-md-6">
              <p className="text-white-50 mb-0">
                © 2024 Dwellio. All rights reserved.
              </p>
            </div>
            <div className="col-md-6 text-md-end">
              <p className="text-white-50 mb-0">
                Made with ❤️ for property managers worldwide
              </p>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default PublicLayout;