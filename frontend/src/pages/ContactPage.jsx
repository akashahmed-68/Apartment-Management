import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { 
  Mail, Phone, MapPin, Clock, Send, MessageSquare, 
  Headphones, Calendar, CheckCircle, Building2, Users, Globe
} from 'lucide-react';

const contactSchema = yup.object({
  firstName: yup.string().required('First name is required'),
  lastName: yup.string().required('Last name is required'),
  email: yup.string().email('Invalid email').required('Email is required'),
  phone: yup.string(),
  company: yup.string(),
  propertyCount: yup.string(),
  subject: yup.string().required('Subject is required'),
  message: yup.string().required('Message is required').min(10, 'Message must be at least 10 characters'),
  inquiryType: yup.string().required('Please select an inquiry type')
});

const ContactPage = () => {
  const [isSubmitted, setIsSubmitted] = useState(false);
  
  const { register, handleSubmit, formState: { errors, isSubmitting }, reset } = useForm({
    resolver: yupResolver(contactSchema),
  });

  const onSubmit = async (data) => {
    await new Promise(resolve => setTimeout(resolve, 1000));
    setIsSubmitted(true);
    reset();
  };

  const contactInfo = [
    {
      icon: Mail,
      title: 'Email Us',
      content: 'hello@apartmentsaas.com.bd',
      description: 'Send us an email anytime'
    },
    {
      icon: Phone,
      title: 'Call Us',
      content: '+880 1711-234567',
      description: 'Sat–Thu from 9am to 6pm BST'
    },
    {
      icon: MapPin,
      title: 'Visit Us',
      content: 'House 12, Road 5, Dhanmondi\nDhaka-1205, Bangladesh',
      description: 'Our headquarters'
    },
    {
      icon: Clock,
      title: 'Business Hours',
      content: 'Saturday – Thursday: 9am – 6pm BST\nFriday: Closed',
      description: 'Bangladesh Standard Time'
    }
  ];

  const supportOptions = [
    {
      icon: MessageSquare,
      title: 'Live Chat',
      description: 'Get instant help from our support team',
      action: 'Start Chat',
      available: true
    },
    {
      icon: Headphones,
      title: 'Phone Support',
      description: 'Speak directly with our experts',
      action: 'Call Now',
      available: true
    },
    {
      icon: Calendar,
      title: 'Schedule Demo',
      description: 'Book a personalized product demonstration',
      action: 'Book Demo',
      available: true
    },
    {
      icon: Mail,
      title: 'Email Support',
      description: 'Send detailed questions via email',
      action: 'Send Email',
      available: true
    }
  ];

  const offices = [
    {
      city: 'Dhaka',
      address: 'House 12, Road 5, Dhanmondi\nDhaka-1205, Bangladesh',
      phone: '+880 1711-234567',
      type: 'Headquarters'
    },
    {
      city: 'Chittagong',
      address: 'Agrabad C/A, Block-C\nChittagong-4100, Bangladesh',
      phone: '+880 1811-345678',
      type: 'Chittagong Office'
    },
    {
      city: 'Sylhet',
      address: 'Zindabazar, Sylhet Sadar\nSylhet-3100, Bangladesh',
      phone: '+880 1911-456789',
      type: 'Sylhet Office'
    }
  ];

  if (isSubmitted) {
    return (
      <div className="contact-page">
        <section className="contact-success py-5">
          <div className="container">
            <div className="row justify-content-center">
              <div className="col-lg-6 text-center">
                <div className="success-icon mb-4">
                  <CheckCircle size={64} className="text-success" />
                </div>
                <h1 className="display-5 fw-bold mb-4">Thank You!</h1>
                <p className="lead mb-4">
                  We've received your message and will get back to you within 24 hours. 
                  Our team is excited to help you transform your property management experience.
                </p>
                <button 
                  onClick={() => setIsSubmitted(false)} 
                  className="btn btn-primary btn-lg"
                >
                  Send Another Message
                </button>
              </div>
            </div>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="contact-page">
      {/* Hero Section */}
      <section className="contact-hero py-5" style={{ 
        background: 'var(--public-gradient-primary)',
        color: 'white'
      }}>
        <div className="container">
          <div className="row align-items-center">
            <div className="col-lg-6">
              <h1 className="display-4 fw-bold mb-4">Get in Touch</h1>
              <p className="lead mb-4">
                Ready to transform your property management? We're here to help you get started 
                and answer any questions you might have about ApartmentSaaS.
              </p>
              <div className="contact-highlights">
                <div className="highlight-item">
                  <Building2 size={20} className="me-2" />
                  <span>Trusted by 10,000+ properties</span>
                </div>
                <div className="highlight-item">
                  <Users size={20} className="me-2" />
                  <span>24/7 customer support</span>
                </div>
                <div className="highlight-item">
                  <Globe size={20} className="me-2" />
                  <span>Serving all divisions of Bangladesh</span>
                </div>
              </div>
            </div>
            <div className="col-lg-6">
              <div className="contact-visual">
                <div className="support-illustration">
                  <div className="support-agent">
                    <Headphones size={48} className="text-white" />
                  </div>
                  <div className="support-bubbles">
                    <div className="bubble">👋 How can we help?</div>
                    <div className="bubble">Let's get started!</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Contact Form & Info */}
      <section className="contact-main py-5">
        <div className="container">
          <div className="row g-5">
            {/* Contact Form */}
            <div className="col-lg-8">
              <div className="contact-form-card">
                <h2 className="form-title mb-4">Send Us a Message</h2>
                <form onSubmit={handleSubmit(onSubmit)}>
                  <div className="row g-3">
                    <div className="col-md-6">
                      <label className="form-label">First Name *</label>
                      <input
                        type="text"
                        className={`form-control ${errors.firstName ? 'is-invalid' : ''}`}
                        {...register('firstName')}
                        disabled={isSubmitting}
                      />
                      {errors.firstName && (
                        <div className="invalid-feedback">{errors.firstName.message}</div>
                      )}
                    </div>
                    <div className="col-md-6">
                      <label className="form-label">Last Name *</label>
                      <input
                        type="text"
                        className={`form-control ${errors.lastName ? 'is-invalid' : ''}`}
                        {...register('lastName')}
                        disabled={isSubmitting}
                      />
                      {errors.lastName && (
                        <div className="invalid-feedback">{errors.lastName.message}</div>
                      )}
                    </div>
                  </div>

                  <div className="row g-3">
                    <div className="col-md-6">
                      <label className="form-label">Email Address *</label>
                      <input
                        type="email"
                        className={`form-control ${errors.email ? 'is-invalid' : ''}`}
                        {...register('email')}
                        disabled={isSubmitting}
                      />
                      {errors.email && (
                        <div className="invalid-feedback">{errors.email.message}</div>
                      )}
                    </div>
                    <div className="col-md-6">
                      <label className="form-label">Phone Number</label>
                      <input
                        type="tel"
                        className="form-control"
                        {...register('phone')}
                        disabled={isSubmitting}
                      />
                    </div>
                  </div>

                  <div className="row g-3">
                    <div className="col-md-6">
                      <label className="form-label">Company</label>
                      <input
                        type="text"
                        className="form-control"
                        {...register('company')}
                        disabled={isSubmitting}
                      />
                    </div>
                    <div className="col-md-6">
                      <label className="form-label">Number of Properties</label>
                      <select
                        className="form-select"
                        {...register('propertyCount')}
                        disabled={isSubmitting}
                      >
                        <option value="">Select range</option>
                        <option value="1-5">1-5 properties</option>
                        <option value="6-20">6-20 properties</option>
                        <option value="21-50">21-50 properties</option>
                        <option value="51-100">51-100 properties</option>
                        <option value="100+">100+ properties</option>
                      </select>
                    </div>
                  </div>

                  <div className="mb-3">
                    <label className="form-label">Inquiry Type *</label>
                    <select
                      className={`form-select ${errors.inquiryType ? 'is-invalid' : ''}`}
                      {...register('inquiryType')}
                      disabled={isSubmitting}
                    >
                      <option value="">Select inquiry type</option>
                      <option value="sales">Sales Inquiry</option>
                      <option value="demo">Request Demo</option>
                      <option value="support">Technical Support</option>
                      <option value="partnership">Partnership</option>
                      <option value="general">General Question</option>
                    </select>
                    {errors.inquiryType && (
                      <div className="invalid-feedback">{errors.inquiryType.message}</div>
                    )}
                  </div>

                  <div className="mb-3">
                    <label className="form-label">Subject *</label>
                    <input
                      type="text"
                      className={`form-control ${errors.subject ? 'is-invalid' : ''}`}
                      {...register('subject')}
                      disabled={isSubmitting}
                    />
                    {errors.subject && (
                      <div className="invalid-feedback">{errors.subject.message}</div>
                    )}
                  </div>

                  <div className="mb-4">
                    <label className="form-label">Message *</label>
                    <textarea
                      className={`form-control ${errors.message ? 'is-invalid' : ''}`}
                      rows="5"
                      {...register('message')}
                      disabled={isSubmitting}
                    ></textarea>
                    {errors.message && (
                      <div className="invalid-feedback">{errors.message.message}</div>
                    )}
                  </div>

                  <button 
                    type="submit" 
                    className="btn btn-primary btn-lg w-100"
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? (
                      <>
                        <span className="spinner-border spinner-border-sm me-2" />
                        Sending...
                      </>
                    ) : (
                      <>
                        <Send size={20} className="me-2" />
                        Send Message
                      </>
                    )}
                  </button>
                </form>
              </div>
            </div>

            {/* Contact Info */}
            <div className="col-lg-4">
              <div className="contact-info">
                <h3 className="info-title mb-4">Contact Information</h3>
                {contactInfo.map((info, index) => {
                  const Icon = info.icon;
                  return (
                    <div key={index} className="contact-info-item">
                      <div className="info-icon">
                        <Icon size={24} />
                      </div>
                      <div className="info-content">
                        <h4 className="info-title">{info.title}</h4>
                        <div className="info-text">{info.content}</div>
                        <div className="info-description">{info.description}</div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Support Options */}
      <section className="support-options py-5 bg-light">
        <div className="container">
          <div className="text-center mb-5">
            <h2 className="section-title">Other Ways to Reach Us</h2>
            <p className="section-subtitle">
              Choose the support option that works best for you
            </p>
          </div>
          <div className="row g-4">
            {supportOptions.map((option, index) => {
              const Icon = option.icon;
              return (
                <div key={index} className="col-md-6 col-lg-3">
                  <div className="support-option-card">
                    <div className="option-icon">
                      <Icon size={32} />
                    </div>
                    <h4 className="option-title">{option.title}</h4>
                    <p className="option-description">{option.description}</p>
                    <button 
                      className={`btn ${option.available ? 'btn-primary' : 'btn-outline-secondary'} w-100`}
                      disabled={!option.available}
                    >
                      {option.action}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Office Locations */}
      <section className="office-locations py-5">
        <div className="container">
          <div className="text-center mb-5">
            <h2 className="section-title">Our Offices</h2>
            <p className="section-subtitle">
              Visit us at one of our locations worldwide
            </p>
          </div>
          <div className="row g-4">
            {offices.map((office, index) => (
              <div key={index} className="col-lg-4">
                <div className="office-card">
                  <div className="office-header">
                    <h3 className="office-city">{office.city}</h3>
                    <span className="office-type">{office.type}</span>
                  </div>
                  <div className="office-details">
                    <div className="office-detail">
                      <MapPin size={16} className="text-primary me-2" />
                      <span>{office.address}</span>
                    </div>
                    <div className="office-detail">
                      <Phone size={16} className="text-primary me-2" />
                      <span>{office.phone}</span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="contact-faq py-5 bg-light">
        <div className="container">
          <div className="text-center mb-5">
            <h2 className="section-title">Frequently Asked Questions</h2>
            <p className="section-subtitle">
              Quick answers to common questions
            </p>
          </div>
          <div className="row justify-content-center">
            <div className="col-lg-8">
              <div className="accordion" id="contactFAQ">
                <div className="accordion-item">
                  <h2 className="accordion-header">
                    <button className="accordion-button" type="button" data-bs-toggle="collapse" data-bs-target="#faq1">
                      How quickly will I receive a response?
                    </button>
                  </h2>
                  <div id="faq1" className="accordion-collapse collapse show" data-bs-parent="#contactFAQ">
                    <div className="accordion-body">
                      We typically respond to all inquiries within 24 hours during business days. 
                      For urgent matters, please call our support line for immediate assistance.
                    </div>
                  </div>
                </div>
                <div className="accordion-item">
                  <h2 className="accordion-header">
                    <button className="accordion-button collapsed" type="button" data-bs-toggle="collapse" data-bs-target="#faq2">
                      Can I schedule a product demo?
                    </button>
                  </h2>
                  <div id="faq2" className="accordion-collapse collapse" data-bs-parent="#contactFAQ">
                    <div className="accordion-body">
                      Absolutely! We offer personalized product demonstrations to show you how ApartmentSaaS 
                      can benefit your specific property management needs. Use the contact form above or 
                      call us directly to schedule your demo.
                    </div>
                  </div>
                </div>
                <div className="accordion-item">
                  <h2 className="accordion-header">
                    <button className="accordion-button collapsed" type="button" data-bs-toggle="collapse" data-bs-target="#faq3">
                      Do you offer implementation support?
                    </button>
                  </h2>
                  <div id="faq3" className="accordion-collapse collapse" data-bs-parent="#contactFAQ">
                    <div className="accordion-body">
                      Yes! We provide comprehensive onboarding and implementation support to ensure 
                      you get the most out of ApartmentSaaS. Our team will help you migrate your data, 
                      set up your workflows, and train your staff.
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default ContactPage;