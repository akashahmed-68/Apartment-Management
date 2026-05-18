import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { 
  Users, Target, Award, Globe, Heart, Lightbulb, 
  Shield, Zap, ArrowRight, CheckCircle, Building2,
  TrendingUp, Clock, Star
} from 'lucide-react';

// Parses a stat string like "50,000+" or "99.9%" into { value, suffix }
const parseStat = (str) => {
  const suffix = str.replace(/[\d,\.]/g, '');
  const value = parseFloat(str.replace(/[^0-9.]/g, ''));
  return { value, suffix };
};

const useCounterAnimation = (target, duration = 2000, started = false) => {
  const [count, setCount] = useState(0);
  useEffect(() => {
    if (!started) return;
    let startTime = null;
    const step = (timestamp) => {
      if (!startTime) startTime = timestamp;
      const progress = Math.min((timestamp - startTime) / duration, 1);
      // ease-out
      const eased = 1 - Math.pow(1 - progress, 3);
      setCount(eased * target);
      if (progress < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, [started, target, duration]);
  return count;
};

const StatItem = ({ stat }) => {
  const { value, suffix } = parseStat(stat.number);
  const [started, setStarted] = useState(false);
  const ref = useRef(null);
  const count = useCounterAnimation(value, 2000, started);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) { setStarted(true); observer.disconnect(); } },
      { threshold: 0.3 }
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  // Format the animated number to match original style (commas, decimals)
  const formatNumber = (num) => {
    if (stat.number.includes('.')) {
      return num.toFixed(1);
    }
    return Math.floor(num).toLocaleString('en-IN');
  };

  return (
    <div ref={ref} className="stat-item">
      {React.createElement(stat.icon, { size: 32, className: 'mb-3', style: { color: 'white' } })}
      <div className="stat-number" style={{ color: 'white', WebkitTextFillColor: 'white', background: 'none' }}>
        {formatNumber(count)}{suffix}
      </div>
      <div className="stat-label" style={{ color: 'rgba(255,255,255,0.85)' }}>{stat.label}</div>
    </div>
  );
};

const AboutPage = () => {
  const values = [
    {
      icon: Heart,
      title: 'Customer-Centric',
      description: 'We put our customers at the heart of everything we do, building solutions that truly solve their problems.'
    },
    {
      icon: Lightbulb,
      title: 'Innovation',
      description: 'We continuously innovate to stay ahead of industry trends and provide cutting-edge solutions.'
    },
    {
      icon: Shield,
      title: 'Trust & Security',
      description: 'We maintain the highest standards of security and transparency to earn and keep our customers\' trust.'
    },
    {
      icon: Zap,
      title: 'Efficiency',
      description: 'We believe in making property management as efficient and streamlined as possible.'
    }
  ];

  const team = [
    {
      name: 'Md. Ariful Islam',
      role: 'CEO & Co-Founder',
      bio: 'Former property manager with 15+ years of experience in Dhaka real estate. Founded ApartmentSaaS to modernize Bangladesh\'s property management industry.',
      image: 'AI'
    },
    {
      name: 'Tahmina Khanam',
      role: 'CTO & Co-Founder',
      bio: 'Tech veteran with expertise in scalable SaaS platforms. Previously led engineering teams at leading Bangladeshi tech companies.',
      image: 'TK'
    },
    {
      name: 'Rezaul Karim',
      role: 'VP of Product',
      bio: 'Product strategist with deep understanding of Bangladesh\'s property management workflows and user experience design.',
      image: 'RK'
    },
    {
      name: 'Sumaiya Akter',
      role: 'VP of Engineering',
      bio: 'Full-stack architect focused on building reliable, secure, and performant software solutions for the BD market.',
      image: 'SA'
    },
    {
      name: 'Imran Hossain',
      role: 'Head of Customer Success',
      bio: 'Dedicated to ensuring our customers across Bangladesh achieve their goals and get maximum value from our platform.',
      image: 'IH'
    },
    {
      name: 'Nusrat Jahan',
      role: 'Head of Sales',
      bio: 'Sales leader with extensive experience in Bangladesh\'s real estate and property management industry.',
      image: 'NJ'
    }
  ];

  const milestones = [
    {
      year: '2020',
      title: 'Company Founded',
      description: 'ApartmentSaaS was founded in Dhaka by property management veterans who experienced Bangladesh\'s industry pain points firsthand.'
    },
    {
      year: '2021',
      title: 'First 1,000 Users',
      description: 'Reached our first milestone of 1,000 active users managing over 10,000 apartment units across Dhaka and Chittagong.'
    },
    {
      year: '2022',
      title: 'Mobile-First Platform',
      description: 'Launched our mobile-first platform with bKash, Nagad, and Rocket payment integrations tailored for Bangladesh.'
    },
    {
      year: '2023',
      title: 'Enterprise Features',
      description: 'Introduced advanced analytics, automation workflows, and enterprise-grade security features for large property groups.'
    },
    {
      year: '2024',
      title: 'National Expansion',
      description: 'Expanded to all 8 divisions of Bangladesh, now serving property managers from Dhaka to Sylhet, Rajshahi to Khulna.'
    }
  ];

  const stats = [
    { number: '50,000+', label: 'Properties Managed', icon: Building2 },
    { number: '2,00,000+', label: 'Happy Tenants', icon: Users },
    { number: '8', label: 'Divisions Covered', icon: Globe },
    { number: '99.9%', label: 'Customer Satisfaction', icon: Star }
  ];

  return (
    <div className="about-page">
      {/* Hero Section */}
      <section className="about-hero py-5" style={{ background: 'var(--public-gradient-hero)' }}>
        <div className="container">
          <div className="row align-items-center">
            <div className="col-lg-6">
              <h1 className="display-4 fw-bold mb-4" style={{
                background: 'linear-gradient(135deg, var(--gray-900) 0%, var(--public-primary-700) 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text'
              }}>
                Revolutionizing Property Management
              </h1>
              <p className="lead mb-4" style={{ color: 'var(--gray-600)' }}>
                We're on a mission to simplify property management through innovative technology, 
                empowering property managers and building owners to focus on what matters most—
                creating great living experiences for their tenants.
              </p>
              <Link to="/contact" className="btn btn-lg" style={{
                background: 'var(--public-gradient-primary)',
                border: 'none',
                color: 'white',
                padding: '1rem 2rem',
                borderRadius: '12px',
                boxShadow: 'var(--public-shadow-green)',
                transition: 'all 0.3s ease'
              }}>
                Get in Touch
                <ArrowRight size={20} className="ms-2" />
              </Link>
            </div>
            <div className="col-lg-6">
              <div className="about-visual">
                <div className="team-illustration">
                  <div className="team-members">
                    <div className="team-member">
                      <Users size={40} style={{ color: 'var(--public-primary-500)' }} />
                    </div>
                    <div className="team-member">
                      <Building2 size={40} style={{ color: 'var(--public-accent-500)' }} />
                    </div>
                    <div className="team-member">
                      <Target size={40} style={{ color: 'var(--public-primary-600)' }} />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Mission & Vision */}
      <section className="mission-vision py-5">
        <div className="container">
          <div className="row g-5">
            <div className="col-lg-6">
              <div className="mission-card">
                <div className="card-icon">
                  <Target size={32} className="text-primary" />
                </div>
                <h2 className="card-title">Our Mission</h2>
                <p className="card-content">
                  To empower property managers and building owners with innovative, user-friendly technology 
                  that streamlines operations, improves tenant satisfaction, and drives business growth. 
                  We believe that great property management software should be powerful yet simple, 
                  comprehensive yet intuitive.
                </p>
              </div>
            </div>
            <div className="col-lg-6">
              <div className="vision-card">
                <div className="card-icon">
                  <Globe size={32} className="text-success" />
                </div>
                <h2 className="card-title">Our Vision</h2>
                <p className="card-content">
                  To become the global standard for property management software, enabling property 
                  managers worldwide to operate more efficiently, provide better tenant experiences, 
                  and build thriving communities. We envision a future where property management 
                  is seamless, data-driven, and tenant-focused.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="stats-section py-5" style={{ 
        background: 'linear-gradient(135deg, #22c59c 0%, #16a351 100%)',
        color: 'white'
      }}>
        <div className="container">
          <div className="text-center mb-5">
            <h2 className="section-title text-white">Our Impact</h2>
            <p className="section-subtitle text-white">
              Numbers that reflect our commitment to excellence
            </p>
          </div>
          <div className="row g-4">
            {stats.map((stat, index) => (
              <div key={index} className="col-6 col-lg-3 text-center">
                <StatItem stat={stat} />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Values Section */}
      <section className="values py-5">
        <div className="container">
          <div className="text-center mb-5">
            <h2 className="section-title">Our Values</h2>
            <p className="section-subtitle">
              The principles that guide everything we do
            </p>
          </div>
          <div className="row g-4">
            {values.map((value, index) => {
              const Icon = value.icon;
              return (
                <div key={index} className="col-md-6 col-lg-3">
                  <div className="value-card text-center">
                    <div className="value-icon">
                      <Icon size={32} />
                    </div>
                    <h3 className="value-title">{value.title}</h3>
                    <p className="value-description">{value.description}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Timeline Section */}
      <section className="timeline py-5 bg-light">
        <div className="container">
          <div className="text-center mb-5">
            <h2 className="section-title">Our Journey</h2>
            <p className="section-subtitle">
              Key milestones in our mission to transform property management
            </p>
          </div>
          <div className="timeline-container">
            {milestones.map((milestone, index) => (
              <div key={index} className="timeline-item">
                <div className="timeline-marker">
                  <div className="timeline-year">{milestone.year}</div>
                </div>
                <div className="timeline-content">
                  <h3 className="timeline-title">{milestone.title}</h3>
                  <p className="timeline-description">{milestone.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Team Section */}
      <section className="team py-5">
        <div className="container">
          <div className="text-center mb-5">
            <h2 className="section-title">Meet Our Team</h2>
            <p className="section-subtitle">
              The passionate people behind ApartmentSaaS
            </p>
          </div>
          <div className="row g-4">
            {team.map((member, index) => (
              <div key={index} className="col-md-6 col-lg-4">
                <div className="team-card">
                  <div className="team-avatar">
                    {member.image}
                  </div>
                  <div className="team-info">
                    <h3 className="team-name">{member.name}</h3>
                    <div className="team-role">{member.role}</div>
                    <p className="team-bio">{member.bio}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="why-choose py-5 bg-light">
        <div className="container">
          <div className="row align-items-center">
            <div className="col-lg-6">
              <h2 className="section-title">Why Choose ApartmentSaaS?</h2>
              <p className="section-subtitle mb-4">
                We're not just another software company. We're property management experts 
                who understand your challenges because we've lived them.
              </p>
              <div className="why-features">
                <div className="why-feature">
                  <CheckCircle size={20} className="text-success me-3" />
                  <div>
                    <h5>Industry Expertise</h5>
                    <p>Built by property managers, for property managers</p>
                  </div>
                </div>
                <div className="why-feature">
                  <CheckCircle size={20} className="text-success me-3" />
                  <div>
                    <h5>Mobile-First Approach</h5>
                    <p>Manage properties on-the-go with our PWA technology</p>
                  </div>
                </div>
                <div className="why-feature">
                  <CheckCircle size={20} className="text-success me-3" />
                  <div>
                    <h5>Continuous Innovation</h5>
                    <p>Regular updates and new features based on user feedback</p>
                  </div>
                </div>
                <div className="why-feature">
                  <CheckCircle size={20} className="text-success me-3" />
                  <div>
                    <h5>Exceptional Support</h5>
                    <p>24/7 customer support with real humans who care</p>
                  </div>
                </div>
              </div>
            </div>
            <div className="col-lg-6">
              <div className="why-visual">
                <div className="feature-showcase">
                  <div className="feature-item">
                    <TrendingUp size={24} className="text-primary" />
                    <span>Growth Focused</span>
                  </div>
                  <div className="feature-item">
                    <Clock size={24} className="text-success" />
                    <span>Time Saving</span>
                  </div>
                  <div className="feature-item">
                    <Award size={24} className="text-warning" />
                    <span>Award Winning</span>
                  </div>
                  <div className="feature-item">
                    <Shield size={24} className="text-info" />
                    <span>Secure & Reliable</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="about-cta py-5 bg-primary text-white">
        <div className="container text-center">
          <h2 className="section-title text-white">Ready to Join Our Mission?</h2>
          <p className="section-subtitle text-white-50 mb-4">
            Whether you're a property manager looking for better tools or a talented individual 
            wanting to make an impact, we'd love to hear from you.
          </p>
          <div className="cta-actions">
            <Link to="/register" className="btn btn-light btn-lg me-3">
              Start Your Journey
            </Link>
            <Link to="/contact" className="btn btn-outline-light btn-lg">
              Get in Touch
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default AboutPage;