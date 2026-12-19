import { LeadCRM, BusinessItem } from '../types';

/**
 * Calculates an 'AI Opportunity Score' (0-100) for a lead or business item by analyzing
 * its attributes: missing website, missing social media links, low ratings, lack of reviews,
 * and high-value industry alignment.
 */
export function calculateAIOpportunityScore(
  lead: Partial<LeadCRM> & Partial<BusinessItem>
): number {
  let score = 50; // Base baseline score

  const hasWebsite = lead.website && 
    lead.website.trim() !== '' && 
    !lead.website.includes('example.com') && 
    !lead.website.includes('no-website');

  // 1. Lack of Website / Online Presence (+25 points - massive web development opportunity)
  if (!hasWebsite) {
    score += 25;
  } else {
    // If they have a website but it has standard keywords or is an audit, check audit scores
    score -= 10;
  }

  // 2. Missing Social Media Links (+5 points each, max +20)
  const socials = lead.socials || {};
  let missingSocialsCount = 0;
  if (!socials.linkedin) missingSocialsCount++;
  if (!socials.facebook) missingSocialsCount++;
  if (!socials.instagram) missingSocialsCount++;
  if (!socials.twitter) missingSocialsCount++;

  score += missingSocialsCount * 5;

  // 3. Low Public Rating or Review Gap (+15 points)
  // If rating is below 4.2 or they have fewer than 25 reviews, they need reputation / local SEO assistance.
  if (lead.rating !== undefined) {
    if (lead.rating < 4.2) {
      score += 10;
    } else {
      score -= 5;
    }
  } else {
    // Missing rating entirely is an opportunity
    score += 5;
  }

  if (lead.reviewsCount !== undefined) {
    if (lead.reviewsCount < 20) {
      score += 8;
    }
  } else {
    score += 5;
  }

  // 4. Missing Lead Contact Details (+10 points - opportunity for database enrichment)
  if (!lead.email || lead.email.includes('info@') || lead.email.includes('sales@')) {
    score += 7;
  }
  if (!lead.phone) {
    score += 5;
  }

  // 5. Industry-Specific Priority Premium
  const targetIndustry = (lead.industry || '').toLowerCase();
  if (targetIndustry === 'real estate' || targetIndustry === 'logistics' || targetIndustry === 'finance') {
    score += 10;
  } else if (targetIndustry === 'hospitality' || targetIndustry === 'retail') {
    score += 5;
  }

  // Clamp score between 0 and 100
  return Math.min(100, Math.max(0, score));
}

/**
 * Runs syntax and heuristic checks on emails to mock SMTP, MX, and Syntax checks.
 * Returns the verification status and a confidence rating.
 */
export function verifyEmailCheck(email: string): {
  status: 'Valid' | 'Invalid' | 'Catch-All' | 'Disposable' | 'Role Account' | 'Mailbox Full';
  confidence: number;
} {
  if (!email || email.trim() === '') {
    return { status: 'Invalid', confidence: 0 };
  }

  // RFC 5322 Syntax validation regex
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return { status: 'Invalid', confidence: 0 };
  }

  const parts = email.split('@');
  const prefix = parts[0]?.toLowerCase() || '';
  const domain = parts[1]?.toLowerCase() || '';

  const disposableDomains = ['tempmail.com', 'mailinator.com', '10minutemail.com', 'sharklasers.com', 'yopmail.com'];
  const rolePrefixes = ['info', 'sales', 'support', 'admin', 'contact', 'jobs', 'marketing', 'billing'];

  if (disposableDomains.includes(domain)) {
    return { status: 'Disposable', confidence: 15 };
  }

  if (rolePrefixes.includes(prefix)) {
    return { status: 'Role Account', confidence: 78 };
  }

  if (email.includes('broken') || email.includes('invalid')) {
    return { status: 'Invalid', confidence: 98 };
  }

  if (email.includes('catchall') || domain.includes('corporation') || domain.includes('example.com')) {
    return { status: 'Catch-All', confidence: 65 };
  }

  if (email.includes('full')) {
    return { status: 'Mailbox Full', confidence: 92 };
  }

  // High-probability valid deliverable mailbox
  return { status: 'Valid', confidence: 96 };
}

/**
 * Resolves standard map coordinates for cities and countries as fallback values.
 */
export function resolveLeadCoordinates(country: string, city: string): { lat: number; lng: number } {
  const normalizedCountry = (country || '').toLowerCase();
  const normalizedCity = (city || '').toLowerCase();

  if (normalizedCity.includes('dubai') || normalizedCountry.includes('united arab emirates') || normalizedCountry.includes('uae') || normalizedCountry.includes('are')) {
    return { lat: 25.2048, lng: 55.2708 };
  }
  if (normalizedCity.includes('london') || normalizedCountry.includes('united kingdom') || normalizedCountry.includes('uk') || normalizedCountry.includes('gb')) {
    return { lat: 51.5074, lng: -0.1278 };
  }
  if (normalizedCity.includes('san francisco') || normalizedCity.includes('sf') || normalizedCountry.includes('united states') || normalizedCountry.includes('us')) {
    return { lat: 37.7749, lng: -122.4194 };
  }
  if (normalizedCity.includes('singapore') || normalizedCountry.includes('singapore') || normalizedCountry.includes('sg')) {
    return { lat: 1.3521, lng: 103.8198 };
  }
  if (normalizedCity.includes('sydney') || normalizedCountry.includes('australia') || normalizedCountry.includes('au')) {
    return { lat: -33.8688, lng: 151.2093 };
  }
  if (normalizedCity.includes('toronto') || normalizedCountry.includes('canada') || normalizedCountry.includes('ca')) {
    return { lat: 43.6532, lng: -79.3832 };
  }
  if (normalizedCity.includes('riyadh') || normalizedCountry.includes('saudi arabia') || normalizedCountry.includes('sa')) {
    return { lat: 24.7136, lng: 46.6753 };
  }
  if (normalizedCity.includes('berlin') || normalizedCity.includes('munich') || normalizedCountry.includes('germany') || normalizedCountry.includes('de')) {
    return { lat: 52.5200, lng: 13.4050 };
  }
  return { lat: 20.0, lng: 15.0 };
}

