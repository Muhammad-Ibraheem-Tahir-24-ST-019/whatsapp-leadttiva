export interface CountryIntelligence {
  id: string;
  name: string;
  code: string;
  gdp: string;
  population: string;
  internetPenetration: string;
  businessEnvironment: string;
  digitalAdoption: string;
  competitionLevel: 'Low' | 'Medium' | 'High';
  demandScore: number; // 1-100
  opportunityScore: number; // 1-100
  avgDigitalPricing: string;
  currency: string;
  timezone: string;
  language: string;
  easeOfDoingBusiness: string;
  recommendedServices: string[];
  growthPotential: 'High' | 'Moderate' | 'Stagnant';
  digitalMaturityScore: number; // 1-100
}

export interface CityIntelligence {
  id: string;
  name: string;
  countryId: string;
  countryName: string;
  businessActivityScore: number; // 1-100
  startupActivity: 'High' | 'Medium' | 'Low';
  technologyAdoption: string;
  industryDistribution: { [key: string]: number }; // percentage
  population: string;
  opportunityScore: number; // 1-100
  competitionScore: number; // 1-100
  recommendedServices: string[];
  avgProjectValue: string;
  localBusinessDensity: 'High' | 'Moderate' | 'Sparse';
}

export interface ServiceIntelligence {
  id: string;
  name: string;
  avgPricing: string;
  demand: 'Very High' | 'High' | 'Medium' | 'Low';
  competition: 'High' | 'Medium' | 'Low';
  profitMargin: string;
  recommendedCountries: string[];
  recommendedCities: string[];
  estimatedMonthlyRevenue: string;
  growthTrend: string;
  description: string;
}

export interface BusinessItem {
  id: string;
  name: string;
  website: string;
  phone: string;
  email: string;
  address: string;
  rating: number;
  reviewsCount: number;
  industry: string;
  country: string;
  city: string;
  latitude: number;
  longitude: number;
  description: string;
  socials: {
    linkedin?: string;
    facebook?: string;
    instagram?: string;
    twitter?: string;
  };
  aiOpportunityScore: number; // 1-100
  mapsUrl?: string;
  category?: string;
  openingHours?: string;
  photos?: string[];
  discoveredEmail?: string;
  discoveredOwnerEmail?: string;
  discoveredContactPhone?: string;
  discoveredMobile?: string;
  discoveredWhatsApp?: string;
  enrichmentConfidence?: number;
  isEnriched?: boolean;
  missingServices?: string[];
}

export type LeadStatus =
  | 'New'
  | 'Contacted'
  | 'In Discussion'
  | 'Qualified'
  | 'Meeting Scheduled'
  | 'Proposal Sent'
  | 'Negotiation'
  | 'Follow-up Required'
  | 'Won'
  | 'Lost';

export interface LeadCRM {
  id: string;
  contactPerson: string;
  company: string;
  email: string;
  phone: string;
  website: string;
  industry: string;
  country: string;
  city: string;
  revenuePotential: number;
  aiScore: number;
  priority: 'High' | 'Medium' | 'Low';
  assignedUser: string;
  status: LeadStatus;
  notes: CRMNote[];
  tasks: CRMTask[];
  activities: CRMActivity[];
  files: CRMFile[];
  lastContactDate: string;
  followUpDate: string;
  emailVerificationStatus?: 'Valid' | 'Invalid' | 'Catch-All' | 'Disposable' | 'Role Account' | 'Mailbox Full' | 'Unknown';
  emailVerificationConfidence?: number;
  outreachStatus?: 'Not Contacted' | 'Email Sent' | 'Opened' | 'Clicked' | 'Replied' | 'Meeting Scheduled' | 'Interested' | 'Proposal Sent' | 'Negotiation' | 'Won' | 'Lost' | 'Follow-up Required';
  labels?: string[];
  checklist?: { id: string; item: string; completed: boolean }[];
  reminders?: { id: string; date: string; content: string; triggered: boolean }[];
  isRecurring?: boolean;
  recurringFrequency?: 'weekly' | 'monthly' | 'none';
  comments?: { id: string; author: string; content: string; date: string }[];
  latitude?: number;
  longitude?: number;
  aiOpportunityScore?: number;
}

export interface CRMNote {
  id: string;
  content: string;
  date: string;
  author: string;
}

export interface CRMTask {
  id: string;
  title: string;
  dueDate: string;
  completed: boolean;
  priority: 'High' | 'Medium' | 'Low';
}

export interface CRMActivity {
  id: string;
  type: 'Email' | 'Call' | 'Meeting' | 'Proposal' | 'System';
  description: string;
  date: string;
}

export interface CRMFile {
  id: string;
  name: string;
  size: string;
  uploadedAt: string;
}

export interface CampaignTemplate {
  id: string;
  name: string;
  subject: string;
  body: string;
}

export interface EmailTemplate {
  id: string;
  name: string;
  subject: string;
  body: string;
  serviceFocus?: string;
  category?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface Campaign {
  id: string;
  name: string;
  serviceId: string;
  targetIndustry: string;
  targetRegion: string;
  status: 'Draft' | 'Active' | 'Paused' | 'Completed';
  templates: CampaignTemplate[];
  stats: {
    sent: number;
    opened: number;
    replied: number;
    clicked: number;
  };
  scheduledAt?: string;
}

export interface Proposal {
  id: string;
  leadId: string;
  companyName: string;
  clientName: string;
  title: string;
  summary: string;
  services: { name: string; price: string; description: string }[];
  pricingTotal: string;
  timeline: string;
  deliverables: string[];
  terms: string;
  status: 'Draft' | 'Sent' | 'Accepted' | 'Declined';
  dateCreated: string;
  problemStatement?: string;
  solutionStatement?: string;
  personalizationScore?: number;
  auditFeedback?: string;
}

export interface AuditResult {
  url: string;
  overallScore: number;
  httpsStatus: boolean;
  performanceScore: number;
  mobileFriendlinessScore: number;
  seoScore: number;
  metaTags: {
    title: string;
    description: string;
    keywords: string;
  };
  openGraph: {
    title?: string;
    description?: string;
    image?: string;
  };
  socialLinks: string[];
  contactEmail?: string;
  contactPhone?: string;
  brokenLinksCount: number;
  accessibilityCheck: boolean;
  securityChecks: {
    httpsEnforced: boolean;
    cspHeaderPresent: boolean;
    xssProtectionHeader: boolean;
  };
  opportunityScore: number;
  recommendedServices: string[];
  improvementSuggestions: string[];
}

export interface Watchlist {
  countries: string[]; // Country codes or IDs
  cities: string[]; // City IDs
  industries: string[];
  businesses: string[]; // Business IDs
  services: string[]; // Service IDs
}

export interface AssignmentRule {
  id: string;
  criteriaType: 'industry' | 'region';
  criteriaValue: string;
  assignedUser: string;
}

export interface UserMemory {
  preferredTone: 'Professional' | 'Casual' | 'Persuasive' | 'Consultative' | 'Direct' | 'Urgent';
  frequentlyTargetedIndustries: string[];
  proposalFormattingStyle: 'Detailed Technical' | 'Executive Summary First' | 'Bento Pitch Card' | 'Problem-Solution Centric';
  pricingStrategy: 'Premium Value-Based' | 'Competitive Market-Rate' | 'Tiered Bundling' | 'Subscription retainer';
  frequentCountries: string[];
  lastUpdated: string;
}

export interface BusinessTimelineEvent {
  id: string;
  type: 
    | 'company_created' 
    | 'contact_updated' 
    | 'website_audit' 
    | 'campaign_run' 
    | 'proposal_sent' 
    | 'proposal_accepted' 
    | 'proposal_declined' 
    | 'meeting_completed' 
    | 'task_updated' 
    | 'note_added' 
    | 'email_sent' 
    | 'follow_up_logged' 
    | 'ai_conversation' 
    | 'workflow_trigger';
  title: string;
  description: string;
  date: string;
  actor: string;
  status?: string;
  outcome?: string;
  meta?: any;
}

export interface CompanyMasterRecord {
  id: string;
  companyName: string;
  website: string;
  industry: string;
  country: string;
  city: string;
  contactPerson: string;
  email: string;
  phone: string;
  status: string;
  aiOpportunityScore: number;
  revenuePotential: number;
  timeline: BusinessTimelineEvent[];
  relationshipGraph: {
    contacts: { name: string; email: string; role: string; phone?: string }[];
    relatedCampaigns: string[];
    relatedProposals: string[];
    activeTasks: string[];
  };
  outreachPerformanceScore: number;
  learnedInsights: string[];
  lastUpdated: string;
}

export interface EnterpriseBusinessMemory {
  companies: { [companyName: string]: CompanyMasterRecord };
  aiConversations: { id: string; timestamp: string; summary: string; dialog: { role: string; content: string }[] }[];
  globalWorkflows: { id: string; name: string; trigger: string; status: string; date: string }[];
}

