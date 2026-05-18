import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { MapPin, ChevronLeft, ChevronRight, Star, ArrowRight } from 'lucide-react';

const HomePage = () => {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [selectedBlog, setSelectedBlog] = useState(null);

  // Auto-play carousel
  React.useEffect(() => {
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % featuredListings.length);
    }, 5000); // Change slide every 5 seconds

    return () => clearInterval(interval);
  }, []);

  const featuredListings = [
    {
      id: 1,
      image: 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=800&q=80',
      title: 'Skyline Heights',
      price: '৳55,000',
      location: 'Banani, Dhaka',
      beds: 3,
      baths: 2,
      sqft: '1,850'
    },
    {
      id: 2,
      image: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800&q=80',
      title: 'Green Valley Residence',
      price: '৳75,000',
      location: 'Gulshan, Dhaka',
      beds: 4,
      baths: 3,
      sqft: '2,400'
    },
    {
      id: 3,
      image: 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=800&q=80',
      title: 'Modern Living Complex',
      price: '৳45,000',
      location: 'Dhanmondi, Dhaka',
      beds: 2,
      baths: 2,
      sqft: '1,400'
    }
  ];

  const whyChooseImages = [
    'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=400&q=80',
    'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=400&q=80',
    'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=400&q=80',
    'https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?w=400&q=80',
    'https://images.unsplash.com/photo-1600585154526-990dced4db0d?w=400&q=80',
    'https://images.unsplash.com/photo-1600607687644-c7171b42498f?w=400&q=80'
  ];

  const blogPosts = [
    {
      id: 1,
      image: 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?w=600&q=80',
      category: 'Market Trends',
      title: 'How AI is Changing Real Estate Operations',
      excerpt: 'Discover the latest trends and insights in the real estate market. Artificial intelligence is revolutionizing property management and tenant services.',
      content: `
        <h3>The AI Revolution in Real Estate</h3>
        <p>Artificial Intelligence is transforming the real estate industry in unprecedented ways. From property management to tenant services, AI-powered solutions are making operations more efficient and customer-centric.</p>
        
        <h4>Key Areas of Impact:</h4>
        <ul>
          <li><strong>Smart Property Management:</strong> AI systems can predict maintenance needs, optimize energy consumption, and automate routine tasks.</li>
          <li><strong>Enhanced Tenant Experience:</strong> Chatbots and virtual assistants provide 24/7 support to tenants, answering queries and handling service requests.</li>
          <li><strong>Predictive Analytics:</strong> Machine learning algorithms analyze market trends to help property owners make informed investment decisions.</li>
          <li><strong>Automated Screening:</strong> AI-powered tenant screening processes are faster and more accurate, reducing risks for property owners.</li>
        </ul>
        
        <h4>The Future is Here</h4>
        <p>As technology continues to evolve, we can expect even more innovative applications of AI in real estate. Property owners who embrace these technologies will gain a competitive advantage in the market.</p>
        
        <p>At HomeIQ, we're committed to integrating the latest AI technologies to provide the best possible experience for both property owners and tenants.</p>
      `,
      date: 'May 15, 2026',
      readTime: '5 min read'
    },
    {
      id: 2,
      image: 'https://images.unsplash.com/photo-1600585154526-990dced4db0d?w=600&q=80',
      category: 'Investment',
      title: 'Top 10 Investment Properties in Dhaka',
      excerpt: 'Explore the best investment opportunities in Dhaka\'s real estate market. Learn about high-return properties and emerging neighborhoods.',
      content: `
        <h3>Investment Opportunities in Dhaka's Real Estate Market</h3>
        <p>Dhaka's real estate market continues to show strong growth potential. Here are the top areas and property types that offer excellent investment returns.</p>
        
        <h4>Prime Investment Locations:</h4>
        <ol>
          <li><strong>Gulshan:</strong> Premium residential area with high rental yields (8-10% annually)</li>
          <li><strong>Banani:</strong> Commercial and residential hub with strong appreciation potential</li>
          <li><strong>Dhanmondi:</strong> Established neighborhood with stable rental demand</li>
          <li><strong>Uttara:</strong> Rapidly developing area with affordable entry points</li>
          <li><strong>Bashundhara:</strong> Modern planned community with excellent infrastructure</li>
        </ol>
        
        <h4>Investment Tips:</h4>
        <ul>
          <li>Focus on properties near metro stations and major roads</li>
          <li>Consider both rental income and capital appreciation</li>
          <li>Research the developer's track record and project completion history</li>
          <li>Verify all legal documents and land ownership</li>
        </ul>
        
        <p>The Dhaka real estate market offers diverse opportunities for investors. Whether you're looking for high-end luxury apartments or affordable housing projects, there's something for every investment strategy.</p>
      `,
      date: 'May 12, 2026',
      readTime: '8 min read'
    },
    {
      id: 3,
      image: 'https://images.unsplash.com/photo-1600607687644-c7171b42498f?w=600&q=80',
      category: 'Tips & Guides',
      title: 'First-Time Home Buyer\'s Complete Guide',
      excerpt: 'Everything you need to know about buying your first home. From financing to closing, we cover all the essential steps and tips.',
      content: `
        <h3>Your Journey to Homeownership Starts Here</h3>
        <p>Buying your first home is an exciting milestone, but it can also be overwhelming. This comprehensive guide will walk you through every step of the process.</p>
        
        <h4>Step 1: Financial Preparation</h4>
        <ul>
          <li>Check your credit score and improve it if necessary</li>
          <li>Save for a down payment (typically 10-20% of property value)</li>
          <li>Get pre-approved for a home loan</li>
          <li>Budget for additional costs: registration, legal fees, maintenance</li>
        </ul>
        
        <h4>Step 2: Property Search</h4>
        <ul>
          <li>Define your must-haves vs. nice-to-haves</li>
          <li>Research neighborhoods and visit multiple properties</li>
          <li>Consider future resale value and appreciation potential</li>
          <li>Check proximity to schools, hospitals, and transportation</li>
        </ul>
        
        <h4>Step 3: Making an Offer</h4>
        <ul>
          <li>Research comparable property prices in the area</li>
          <li>Negotiate terms and conditions</li>
          <li>Conduct a thorough property inspection</li>
          <li>Review all legal documents carefully</li>
        </ul>
        
        <h4>Step 4: Closing the Deal</h4>
        <ul>
          <li>Finalize your home loan</li>
          <li>Complete registration and transfer of ownership</li>
          <li>Set up utilities and insurance</li>
          <li>Plan your move-in</li>
        </ul>
        
        <p>Remember, buying a home is a long-term investment. Take your time, do your research, and don't hesitate to seek professional advice when needed.</p>
      `,
      date: 'May 10, 2026',
      readTime: '10 min read'
    }
  ];

  const testimonials = [
    {
      name: 'Rahim Ahmed',
      role: 'Property Owner',
      content: 'Outstanding service! The platform made property management incredibly easy.',
      avatar: 'RA',
      rating: 5
    },
    {
      name: 'Fatema Begum',
      role: 'Tenant',
      content: 'Best apartment hunting experience. Highly recommended!',
      avatar: 'FB',
      rating: 5
    },
    {
      name: 'Karim Hossain',
      role: 'Building Manager',
      content: 'Managing properties has never been this simple and efficient.',
      avatar: 'KH',
      rating: 5
    }
  ];

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % featuredListings.length);
  };

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + featuredListings.length) % featuredListings.length);
  };

  return (
    <div style={{ fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' }}>
      {/* Blog Post Detail Modal */}
      {selectedBlog && (
        <div 
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'rgba(0,0,0,0.8)',
            zIndex: 9999,
            overflowY: 'auto',
            padding: '2rem'
          }}
          onClick={() => setSelectedBlog(null)}
        >
          <div 
            style={{
              maxWidth: '900px',
              margin: '0 auto',
              background: 'white',
              borderRadius: '16px',
              overflow: 'hidden',
              position: 'relative'
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Close Button */}
            <button
              onClick={() => setSelectedBlog(null)}
              style={{
                position: 'absolute',
                top: '1rem',
                right: '1rem',
                background: 'white',
                border: 'none',
                width: '40px',
                height: '40px',
                borderRadius: '50%',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '1.5rem',
                boxShadow: '0 2px 8px rgba(0,0,0,0.2)',
                zIndex: 10
              }}
            >
              ×
            </button>

            {/* Blog Header Image */}
            <img 
              src={selectedBlog.image} 
              alt={selectedBlog.title}
              style={{
                width: '100%',
                height: '400px',
                objectFit: 'cover'
              }}
            />

            {/* Blog Content */}
            <div style={{ padding: '3rem' }}>
              <span 
                style={{
                  display: 'inline-block',
                  background: '#dbeafe',
                  color: '#2563eb',
                  padding: '0.5rem 1rem',
                  borderRadius: '6px',
                  fontSize: '0.875rem',
                  fontWeight: 600,
                  marginBottom: '1rem'
                }}
              >
                {selectedBlog.category}
              </span>

              <h1 style={{ 
                fontSize: '2.5rem', 
                fontWeight: 700, 
                marginBottom: '1rem',
                color: '#1e293b',
                lineHeight: 1.2
              }}>
                {selectedBlog.title}
              </h1>

              <div style={{ 
                display: 'flex', 
                gap: '1.5rem', 
                marginBottom: '2rem',
                paddingBottom: '2rem',
                borderBottom: '2px solid #e2e8f0',
                color: '#64748b',
                fontSize: '0.875rem'
              }}>
                <span>📅 {selectedBlog.date}</span>
                <span>•</span>
                <span>⏱️ {selectedBlog.readTime}</span>
              </div>

              <div 
                className="blog-detail"
                style={{
                  fontSize: '1.125rem',
                  lineHeight: 1.8,
                  color: '#334155'
                }}
                dangerouslySetInnerHTML={{ __html: selectedBlog.content }}
              />

              {/* Back Button */}
              <button
                onClick={() => setSelectedBlog(null)}
                style={{
                  marginTop: '3rem',
                  padding: '1rem 2rem',
                  background: '#2563eb',
                  color: 'white',
                  border: 'none',
                  borderRadius: '8px',
                  fontWeight: 600,
                  cursor: 'pointer',
                  fontSize: '1rem'
                }}
              >
                ← Back to Home
              </button>
            </div>
          </div>
        </div>
      )}

      <style>{`
        * { margin: 0; padding: 0; box-sizing: border-box; }
        
        @keyframes starPulse {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.2); }
        }
        
        /* Blog Content Styles */
        .blog-detail h3 {
          font-size: 1.75rem;
          font-weight: 700;
          margin: 2rem 0 1rem 0;
          color: #1e293b;
        }
        
        .blog-detail h4 {
          font-size: 1.375rem;
          font-weight: 600;
          margin: 1.5rem 0 1rem 0;
          color: #334155;
        }
        
        .blog-detail p {
          margin-bottom: 1.5rem;
          line-height: 1.8;
        }
        
        .blog-detail ul, .blog-detail ol {
          margin: 1rem 0 1.5rem 2rem;
          line-height: 1.8;
        }
        
        .blog-detail li {
          margin-bottom: 0.75rem;
        }
        
        .blog-detail strong {
          color: #1e293b;
          font-weight: 600;
        }
        
        .hero-section {
          position: relative;
          min-height: 600px;
          background: linear-gradient(rgba(0,0,0,0.4), rgba(0,0,0,0.4)),
                      url('https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=1920&q=80') center/cover;
          display: flex;
          align-items: center;
          color: white;
        }
        
        .hero-title {
          font-size: 3rem;
          font-weight: 700;
          margin-bottom: 1rem;
          line-height: 1.2;
        }
        
        .search-box {
          background: white;
          padding: 1.5rem;
          border-radius: 12px;
          box-shadow: 0 10px 40px rgba(0,0,0,0.2);
          display: flex;
          gap: 1rem;
          align-items: center;
          max-width: 800px;
        }
        
        .search-input {
          flex: 1;
          padding: 0.75rem 1rem;
          border: 1px solid #e2e8f0;
          border-radius: 8px;
          font-size: 1rem;
        }
        
        .search-btn {
          padding: 0.75rem 2rem;
          background: #2563eb;
          color: white;
          border: none;
          border-radius: 8px;
          font-weight: 600;
          cursor: pointer;
          display: flex;
          align-items: center;
          gap: 0.5rem;
        }
        
        .section-title {
          font-size: 2rem;
          font-weight: 700;
          text-align: center;
          margin-bottom: 3rem;
          color: #1e293b;
        }
        
        .featured-card {
          background: white;
          border-radius: 16px;
          overflow: hidden;
          box-shadow: 0 4px 20px rgba(0,0,0,0.1);
          transition: transform 0.3s;
        }
        
        .featured-card:hover {
          transform: translateY(-8px);
        }
        
        .featured-image {
          width: 100%;
          height: 300px;
          object-fit: cover;
        }
        
        .featured-content {
          padding: 1.5rem;
        }
        
        .price {
          font-size: 1.75rem;
          font-weight: 700;
          color: #2563eb;
          margin-bottom: 0.5rem;
        }
        
        .property-title {
          font-size: 1.25rem;
          font-weight: 600;
          margin-bottom: 0.5rem;
          color: #1e293b;
        }
        
        .location {
          color: #64748b;
          display: flex;
          align-items: center;
          gap: 0.5rem;
          margin-bottom: 1rem;
        }
        
        .property-features {
          display: flex;
          gap: 1rem;
          padding-top: 1rem;
          border-top: 1px solid #e2e8f0;
          font-size: 0.875rem;
          color: #64748b;
        }
        
        .carousel-nav {
          position: absolute;
          top: 50%;
          transform: translateY(-50%);
          background: white;
          border: none;
          width: 40px;
          height: 40px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          box-shadow: 0 2px 8px rgba(0,0,0,0.15);
          z-index: 10;
        }
        
        .carousel-nav:hover {
          background: #f1f5f9;
        }
        
        .carousel-nav.prev { left: -20px; }
        .carousel-nav.next { right: -20px; }
        
        .why-choose-section {
          background: #0f766e;
          padding: 4rem 0;
          color: white;
        }
        
        .image-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 1rem;
          margin-top: 2rem;
        }
        
        .grid-image {
          width: 100%;
          height: 200px;
          object-fit: cover;
          border-radius: 12px;
          opacity: 0.7;
          transition: opacity 0.3s ease;
        }
        
        .grid-image:hover {
          opacity: 1 ;
        }
        
        .blog-card {
          background: white;
          border-radius: 16px;
          overflow: hidden;
          box-shadow: 0 4px 20px rgba(0,0,0,0.1);
          transition: transform 0.3s;
        }
        
        .blog-card:hover {
          transform: translateY(-8px);
        }
        
        .blog-image {
          width: 100%;
          height: 220px;
          object-fit: cover;
        }
        
        .blog-content {
          padding: 1.5rem;
        }
        
        .blog-category {
          display: inline-block;
          background: #dbeafe;
          color: #2563eb;
          padding: 0.25rem 0.75rem;
          border-radius: 4px;
          font-size: 0.75rem;
          font-weight: 600;
          margin-bottom: 0.75rem;
        }
        
        .blog-title {
          font-size: 1.125rem;
          font-weight: 600;
          margin-bottom: 0.75rem;
          color: #1e293b;
        }
        
        .blog-meta {
          display: flex;
          gap: 1rem;
          font-size: 0.875rem;
          color: #64748b;
        }
        
        .testimonial-card {
          background: white;
          padding: 2rem;
          border-radius: 16px;
          box-shadow: 0 4px 20px rgba(0,0,0,0.1);
        }
        
        .testimonial-avatar {
          width: 60px;
          height: 60px;
          background: #2563eb;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          color: white;
          font-weight: 700;
          font-size: 1.25rem;
          margin-bottom: 1rem;
        }
        
        .testimonial-content {
          font-size: 1rem;
          line-height: 1.6;
          color: #475569;
          margin-bottom: 1rem;
        }
        
        .testimonial-name {
          font-weight: 600;
          color: #1e293b;
        }
        
        .testimonial-role {
          font-size: 0.875rem;
          color: #64748b;
        }
        
        .cta-section {
          background: linear-gradient(rgba(0,0,0,0.5), rgba(0,0,0,0.5)),
                      url('https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=1920&q=80') center/cover;
          padding: 6rem 0;
          color: white;
          text-align: center;
        }
        
        .cta-title {
          font-size: 2.5rem;
          font-weight: 700;
          margin-bottom: 1rem;
        }
        
        .cta-subtitle {
          font-size: 1.25rem;
          margin-bottom: 2rem;
          opacity: 0.9;
        }
        
        .cta-buttons {
          display: flex;
          gap: 1rem;
          justify-content: center;
        }
        
        .btn-primary {
          padding: 1rem 2rem;
          background: #2563eb;
          color: white;
          border: none;
          border-radius: 8px;
          font-weight: 600;
          cursor: pointer;
          text-decoration: none;
          display: inline-flex;
          align-items: center;
          gap: 0.5rem;
        }
        
        .btn-secondary {
          padding: 1rem 2rem;
          background: transparent;
          color: white;
          border: 2px solid white;
          border-radius: 8px;
          font-weight: 600;
          cursor: pointer;
          text-decoration: none;
        }
        
        @media (max-width: 768px) {
          .hero-title { font-size: 2rem; }
          .search-box { flex-direction: column; }
          .image-grid { grid-template-columns: repeat(2, 1fr); }
        }
      `}</style>

      {/* Hero Section */}
      <section className="hero-section">
        <div className="container">
          <div className="row">
            <div className="col-lg-8">
              <h1 className="hero-title">Smart Way to Find<br />Your Next Home</h1>
              {/* <div className="search-box">
                <input type="text" className="search-input" placeholder="Location" />
                <input type="text" className="search-input" placeholder="Property Type" />
                <button className="search-btn">
                  <Search size={20} />
                  Search
                </button>
              </div> */}
            </div>
          </div>
        </div>
      </section>

      {/* Featured Listings - Carousel */}
      <section style={{ padding: '4rem 0', background: '#f8fafc' }}>
        <div className="container">
          <h2 className="section-title">Featured Listings</h2>
          <div style={{ position: 'relative', maxWidth: '900px', margin: '0 auto' }}>
            <button className="carousel-nav prev" onClick={prevSlide}>
              <ChevronLeft size={24} />
            </button>
            
            <div style={{ overflow: 'hidden', borderRadius: '16px' }}>
              <div style={{ 
                display: 'flex',
                transition: 'transform 0.5s ease-in-out',
                transform: `translateX(-${currentSlide * 100}%)`
              }}>
                {featuredListings.map((listing) => (
                  <div 
                    key={listing.id}
                    style={{ minWidth: '100%', flexShrink: 0 }}
                  >
                    <div className="featured-card" style={{ margin: 0 }}>
                      <img 
                        src={listing.image} 
                        alt={listing.title}
                        className="featured-image"
                      />
                      <div className="featured-content">
                        <div className="price">{listing.price}</div>
                        <h3 className="property-title">{listing.title}</h3>
                        <div className="location">
                          <MapPin size={16} />
                          {listing.location}
                        </div>
                        <div className="property-features">
                          <span>🛏️ {listing.beds} Beds</span>
                          <span>🚿 {listing.baths} Baths</span>
                          <span>📐 {listing.sqft} sqft</span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            
            <button className="carousel-nav next" onClick={nextSlide}>
              <ChevronRight size={24} />
            </button>
            
            {/* Carousel Dots */}
            <div style={{ display: 'flex', justifyContent: 'center', gap: '0.5rem', marginTop: '1.5rem' }}>
              {featuredListings.map((_, index) => (
                <button
                  key={index}
                  onClick={() => setCurrentSlide(index)}
                  style={{
                    width: currentSlide === index ? '32px' : '8px',
                    height: '8px',
                    borderRadius: '4px',
                    border: 'none',
                    background: currentSlide === index ? '#2563eb' : '#cbd5e1',
                    cursor: 'pointer',
                    transition: 'all 0.3s'
                  }}
                />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Why Choose HomeIQ */}
      <section className="why-choose-section">
        <div className="container">
          <h2 className="section-title" style={{ color: 'white' }}>Why Choose HomeIQ?</h2>
          <div className="image-grid">
            {whyChooseImages.map((img, index) => (
              <img key={index} src={img} alt={`Property ${index + 1}`} className="grid-image" />
            ))}
          </div>
        </div>
      </section>

      {/* Blog Highlights */}
      <section style={{ padding: '4rem 0', background: 'white' }}>
        <div className="container">
          <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
            <h2 className="section-title">Latest Insights & Updates</h2>
            <p style={{ fontSize: '1.125rem', color: '#64748b', maxWidth: '600px', margin: '0 auto' }}>
              Stay informed with our latest articles, tips, and market insights
            </p>
          </div>
          <div className="row g-4">
            {blogPosts.map((post, index) => (
              <div key={index} className="col-lg-4">
                <div className="blog-card">
                  <div style={{ position: 'relative', overflow: 'hidden' }}>
                    <img src={post.image} alt={post.title} className="blog-image" />
                    <span className="blog-category" style={{ position: 'absolute', top: '1rem', left: '1rem' }}>
                      {post.category}
                    </span>
                  </div>
                  <div className="blog-content">
                    <h3 className="blog-title">{post.title}</h3>
                    <p style={{ color: '#64748b', fontSize: '0.875rem', marginBottom: '1rem', lineHeight: '1.6' }}>
                      {post.excerpt}
                    </p>
                    <div className="blog-meta">
                      <span>📅 {post.date}</span>
                      <span>•</span>
                      <span>⏱️ {post.readTime}</span>
                    </div>
                    <a 
                      href="#blog" 
                      style={{ 
                        display: 'inline-flex', 
                        alignItems: 'center', 
                        gap: '0.5rem', 
                        color: '#2563eb', 
                        fontWeight: 600, 
                        fontSize: '0.875rem',
                        marginTop: '1rem',
                        textDecoration: 'none',
                        cursor: 'pointer'
                      }}
                      onClick={(e) => {
                        e.preventDefault();
                        setSelectedBlog(post);
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                    >
                      Read More <ArrowRight size={16} />
                    </a>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* What Our Clients Say */}
      <section style={{ padding: '4rem 0', background: '#f8fafc' }}>
        <div className="container">
          <h2 className="section-title">What Our Clients Say</h2>
          <div className="row g-4">
            {testimonials.map((testimonial, index) => (
              <div key={index} className="col-lg-4">
                <div 
                  className="testimonial-card"
                  style={{
                    transition: 'all 0.3s ease',
                    cursor: 'pointer'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = 'translateY(-8px)';
                    e.currentTarget.style.boxShadow = '0 12px 40px rgba(0,0,0,0.15)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = 'translateY(0)';
                    e.currentTarget.style.boxShadow = '0 4px 20px rgba(0,0,0,0.1)';
                  }}
                >
                  <div className="testimonial-avatar">{testimonial.avatar}</div>
                  <div style={{ display: 'flex', gap: '0.25rem', marginBottom: '1rem' }}>
                    {[...Array(testimonial.rating)].map((_, i) => (
                      <Star 
                        key={i} 
                        size={20} 
                        fill="#fbbf24" 
                        color="#fbbf24"
                        style={{
                          animation: `starPulse 0.5s ease ${i * 0.1}s`
                        }}
                      />
                    ))}
                  </div>
                  <p className="testimonial-content">"{testimonial.content}"</p>
                  <div className="testimonial-name">{testimonial.name}</div>
                  <div className="testimonial-role">{testimonial.role}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="cta-section">
        <div className="container">
          <h2 className="cta-title">Ready to Find Your<br />Perfect Home?</h2>
          <p className="cta-subtitle">Join thousands of satisfied residents and property owners</p>
          <div className="cta-buttons">
            <Link to="/register" className="btn-primary">
              Get Started
              <ArrowRight size={20} />
            </Link>
            <Link to="/contact" className="btn-secondary">
              Learn More
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default HomePage;
