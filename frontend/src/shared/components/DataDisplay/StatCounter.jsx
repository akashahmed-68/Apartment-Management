import React, { useState, useEffect, useRef } from 'react';
import { useCountUp } from '@/shared/hooks/useCountUp';

/**
 * StatCounter component that animates numbers when they come into view
 * @param {string} value - The target value (can include text like "4,000+" or "96%")
 * @param {string} label - The label below the number
 * @param {number} duration - Animation duration in milliseconds (default: 2500)
 */
const StatCounter = ({ value, label, duration = 2500 }) => {
  const [isVisible, setIsVisible] = useState(false);
  const elementRef = useRef(null);

  // Parse the numeric value from the string
  const parseValue = (val) => {
    // Remove commas and extract numbers
    const numericPart = val.replace(/,/g, '').match(/\d+/);
    return numericPart ? parseInt(numericPart[0], 10) : 0;
  };

  // Extract prefix, suffix, and numeric value
  const getValueParts = (val) => {
    const hasPercent = val.includes('%');
    const hasPlus = val.includes('+');
    const numericValue = parseValue(val);
    
    // Check if it's a special format like "1-Click" or "24/7"
    const isSpecialFormat = val.includes('-') || val.includes('/');
    
    return {
      numericValue,
      hasPercent,
      hasPlus,
      isSpecialFormat,
      originalValue: val
    };
  };

  const { numericValue, hasPercent, hasPlus, isSpecialFormat, originalValue } = getValueParts(value);
  const animatedValue = useCountUp(numericValue, duration, isVisible);

  // Format number with commas
  const formatNumber = (num) => {
    return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  };

  // Intersection Observer to detect when element is in viewport
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !isVisible) {
          setIsVisible(true);
        }
      },
      {
        threshold: 0.3, // Trigger when 30% of the element is visible
        rootMargin: '0px'
      }
    );

    if (elementRef.current) {
      observer.observe(elementRef.current);
    }

    return () => {
      if (elementRef.current) {
        observer.unobserve(elementRef.current);
      }
    };
  }, [isVisible]);

  // Render the animated value
  const renderValue = () => {
    if (isSpecialFormat) {
      // For special formats like "1-Click" or "24/7", just show them without animation
      return originalValue;
    }

    let displayValue = formatNumber(animatedValue);
    
    if (hasPlus) displayValue += '+';
    if (hasPercent) displayValue += '%';
    
    return displayValue;
  };

  return (
    <div ref={elementRef} className="stat-item">
      <div className="stat-number" style={{ 
        transition: 'opacity 0.3s ease-in-out',
        opacity: isVisible ? 1 : 0.3
      }}>
        {renderValue()}
      </div>
      <div className="stat-label">{label}</div>
    </div>
  );
};

export default StatCounter;
