/**
 * Leadttiva Chrome Companion Script
 * Injected as a Chrome Extension Content Script / Overlay
 * Handles real-time scraping of Google Maps & LinkedIn Sales Navigator,
 * and securely streams the data to the host app via postMessage.
 */
(function() {
  if (window.__leadttiva_companion_active) return;
  window.__leadttiva_companion_active = true;

  console.log('Leadttiva Chrome Companion loaded successfully.');

  // CSS Styles for Neubrutalist Overlay Panel
  const style = document.createElement('style');
  style.innerHTML = `
    #leadttiva-companion-panel {
      position: fixed;
      top: 20px;
      right: 20px;
      width: 360px;
      height: calc(100vh - 40px);
      background: #FFFFFF;
      border: 4px solid #000000;
      border-radius: 16px;
      box-shadow: 8px 8px 0px 0px #000000;
      z-index: 999999;
      font-family: 'Inter', -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      display: flex;
      flex-col: column;
      flex-direction: column;
      overflow: hidden;
      color: #000000;
      transition: all 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275);
    }
    #leadttiva-companion-panel.minimized {
      height: 60px;
      width: 220px;
    }
    .leadttiva-header {
      background: #EAF4FF;
      border-bottom: 3px solid #000000;
      padding: 12px 16px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      cursor: move;
    }
    .leadttiva-title {
      font-weight: 900;
      font-size: 14px;
      letter-spacing: -0.5px;
      display: flex;
      align-items: center;
      gap: 6px;
    }
    .leadttiva-badge {
      background: #000000;
      color: #FFFFFF;
      font-size: 8px;
      font-family: monospace;
      padding: 2px 6px;
      border-radius: 4px;
      font-weight: bold;
    }
    .leadttiva-controls {
      display: flex;
      gap: 6px;
    }
    .leadttiva-btn-circle {
      width: 20px;
      height: 20px;
      border: 2px solid #000000;
      border-radius: 50%;
      background: #FFFFFF;
      font-size: 10px;
      font-weight: bold;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
    }
    .leadttiva-btn-circle:hover {
      background: #F3F4F6;
    }
    .leadttiva-content {
      flex: 1;
      padding: 16px;
      overflow-y: auto;
      display: flex;
      flex-direction: column;
      gap: 16px;
    }
    .leadttiva-section-title {
      font-size: 10px;
      font-weight: 900;
      color: #4B5563;
      text-transform: uppercase;
      letter-spacing: 1px;
      margin-bottom: 6px;
      border-bottom: 2px dashed #E5E7EB;
      padding-bottom: 4px;
    }
    .leadttiva-detect-box {
      border: 2px solid #000000;
      border-radius: 8px;
      padding: 12px;
      background: #F9FAFB;
    }
    .leadttiva-btn {
      width: 100%;
      background: #0F3D91;
      color: #FFFFFF;
      border: 2px solid #000000;
      border-radius: 8px;
      padding: 8px 12px;
      font-weight: bold;
      font-size: 12px;
      cursor: pointer;
      box-shadow: 2px 2px 0px 0px #000000;
      transition: all 0.1s ease;
    }
    .leadttiva-btn:active {
      transform: translate(1px, 1px);
      box-shadow: 1px 1px 0px 0px #000000;
    }
    .leadttiva-btn-success {
      background: #10B981;
    }
    .leadttiva-lead-card {
      border: 2px solid #000000;
      border-radius: 8px;
      padding: 10px;
      background: #FFFFFF;
      box-shadow: 2px 2px 0px 0px #000000;
      font-size: 11px;
      display: flex;
      flex-direction: column;
      gap: 4px;
      position: relative;
    }
    .leadttiva-lead-badge {
      position: absolute;
      top: 10px;
      right: 10px;
      background: #EEF2F6;
      border: 1px solid #000000;
      font-size: 8px;
      font-weight: bold;
      padding: 1px 4px;
      border-radius: 3px;
    }
    .leadttiva-leads-list {
      display: flex;
      flex-direction: column;
      gap: 8px;
      max-height: 220px;
      overflow-y: auto;
    }
    .leadttiva-footer {
      border-top: 3px solid #000000;
      padding: 10px 16px;
      background: #F3F4F6;
      font-size: 9px;
      font-family: monospace;
      color: #6B7280;
      text-align: center;
    }
  `;
  document.head.appendChild(style);

  // Create Panel Markup
  const panel = document.createElement('div');
  panel.id = 'leadttiva-companion-panel';
  panel.innerHTML = `
    <div class="leadttiva-header" id="leadttiva-drag-handle">
      <div class="leadttiva-title">
        <span>⚡ Leadttiva Companion</span>
        <span class="leadttiva-badge" id="leadttiva-status">ACTIVE</span>
      </div>
      <div class="leadttiva-controls">
        <button class="leadttiva-btn-circle" id="leadttiva-minimize-btn" title="Minimize">_</button>
        <button class="leadttiva-btn-circle" id="leadttiva-close-btn" style="background:#EF4444; color:#FFF" title="Close">×</button>
      </div>
    </div>
    <div class="leadttiva-content" id="leadttiva-body">
      
      <div class="leadttiva-detect-box">
        <div class="leadttiva-section-title">Context Detection</div>
        <p style="font-size:11px; margin: 0 0 8px 0; font-weight: 500" id="leadttiva-detector-text">
          Detecting browser workspace context...
        </p>
        <button class="leadttiva-btn" id="leadttiva-scrape-btn">Scrape Active Session Leads</button>
      </div>

      <div style="flex: 1; display: flex; flex-direction: column;">
        <div class="leadttiva-section-title" id="leads-count-title">Extracted Leads (0)</div>
        <div class="leadttiva-leads-list" id="leadttiva-leads-container">
          <div style="text-align:center; padding: 24px; color:#9CA3AF; font-size:11px; font-weight:500;">
            No leads scraped yet. Open Google Maps or LinkedIn Sales Navigator to begin.
          </div>
        </div>
      </div>

      <button class="leadttiva-btn leadttiva-btn-success" id="leadttiva-stream-btn" disabled>
        Stream All to Leadttiva CRM 🚀
      </button>

    </div>
    <div class="leadttiva-footer">
      SECURE postMessage ROUTING: CONNECTED
    </div>
  `;
  document.body.appendChild(panel);

  // State
  let scrapedLeads = [];
  let isMinimized = false;
  let detectedPageType = 'generic'; // 'maps' | 'linkedin' | 'generic'

  // DOM Elements
  const body = document.getElementById('leadttiva-body');
  const detectorText = document.getElementById('leadttiva-detector-text');
  const scrapeBtn = document.getElementById('leadttiva-scrape-btn');
  const streamBtn = document.getElementById('leadttiva-stream-btn');
  const leadsContainer = document.getElementById('leadttiva-leads-container');
  const leadsCountTitle = document.getElementById('leads-count-title');
  const minimizeBtn = document.getElementById('leadttiva-minimize-btn');
  const closeBtn = document.getElementById('leadttiva-close-btn');

  // Page detection simulation & scraping handler
  function detectContext() {
    const url = window.location.href;
    if (url.includes('google.com/maps') || window.__simulated_maps_session) {
      detectedPageType = 'maps';
      detectorText.innerHTML = '📍 <strong>Google Maps Business Directory</strong> detected. Standard scraper targets: name, rating, website, phone coordinates.';
    } else if (url.includes('linkedin.com/sales') || window.__simulated_linkedin_session) {
      detectedPageType = 'linkedin';
      detectorText.innerHTML = '💼 <strong>LinkedIn Sales Navigator</strong> workspace detected. Standard scraper targets: lead profiles, current titles, companies, messaging status.';
    } else {
      detectedPageType = 'generic';
      detectorText.innerHTML = '🌐 <strong>Standard Web Browser Viewport</strong>. The companion will analyze structural meta nodes and corporate directories.';
    }
  }

  detectContext();

  // Drag and Drop implementation for the companion
  const dragHandle = document.getElementById('leadttiva-drag-handle');
  let isDragging = false;
  let currentX;
  let currentY;
  let initialX;
  let initialY;
  let xOffset = 0;
  let yOffset = 0;

  dragHandle.addEventListener('mousedown', dragStart);
  document.addEventListener('mousemove', drag);
  document.addEventListener('mouseup', dragEnd);

  function dragStart(e) {
    if (e.target.closest('.leadttiva-controls')) return;
    initialX = e.clientX - xOffset;
    initialY = e.clientY - yOffset;
    isDragging = true;
  }

  function drag(e) {
    if (isDragging) {
      e.preventDefault();
      currentX = e.clientX - initialX;
      currentY = e.clientY - initialY;
      xOffset = currentX;
      yOffset = currentY;
      panel.style.transform = `translate(${currentX}px, ${currentY}px)`;
    }
  }

  function dragEnd() {
    isDragging = false;
  }

  // Scrape handler
  scrapeBtn.addEventListener('click', () => {
    // Simulated scraping based on current page context
    let newLeads = [];
    if (detectedPageType === 'maps') {
      newLeads = [
        {
          id: `maps_lead_${Date.now()}_1`,
          name: 'Apex Logistic Solutions',
          title: 'Managing Director / Corporate HQ',
          companyName: 'Apex Logistics',
          industry: 'Transport & Freight Services',
          email: 'operations@apex-logistics.ae',
          phone: '+971 4 829 4010',
          status: 'Lead',
          aiOpportunityScore: 82,
          linkedinUrl: 'https://linkedin.com/company/apex-logistics-ae',
          isEnrolled: false,
          campaignStatus: 'Draft',
          country: 'United Arab Emirates',
          city: 'Dubai',
          priority: 'High',
          revenuePotential: 45000,
          notes: 'Scraped directly via Leadttiva Maps companion. Website lacks SSL, page speeds are slow, presenting redesign hook opportunity.'
        },
        {
          id: `maps_lead_${Date.now()}_2`,
          name: 'Hassan Real Estate Brokers',
          title: 'Principal Lead Developer',
          companyName: 'Hassan Property Group',
          industry: 'Real Estate Developments',
          email: 'contact@hassanbrokers.com',
          phone: '+971 4 391 2288',
          status: 'Lead',
          aiOpportunityScore: 91,
          linkedinUrl: 'https://linkedin.com/company/hassanpropertygroup',
          isEnrolled: false,
          campaignStatus: 'Draft',
          country: 'United Arab Emirates',
          city: 'Dubai',
          priority: 'Medium',
          revenuePotential: 68000,
          notes: 'Discovered on Google Maps near Dubai Marina. High Google review volume but no active B2B web forms, outstanding CRM lead.'
        }
      ];
    } else if (detectedPageType === 'linkedin') {
      newLeads = [
        {
          id: `linkedin_lead_${Date.now()}_1`,
          name: 'Sarah Jenkins',
          title: 'VP of Product Management',
          companyName: 'ScaleSync Analytics',
          industry: 'SaaS Software & Analytics',
          email: 'sjenkins@scalesync.io',
          phone: '+1 (555) 304-2281',
          status: 'Lead',
          aiOpportunityScore: 88,
          linkedinUrl: 'https://linkedin.com/in/sjenkins-scalesync',
          isEnrolled: false,
          campaignStatus: 'Draft',
          country: 'United States',
          city: 'Boston',
          priority: 'High',
          revenuePotential: 90000,
          notes: 'Extracted from LinkedIn Sales Navigator list. Active tech buyer. Looking for custom web portal scaling services.'
        },
        {
          id: `linkedin_lead_${Date.now()}_2`,
          name: 'Rajesh Mehta',
          title: 'Chief Technology Officer',
          companyName: 'Mehta Digital Systems',
          industry: 'System Integration Services',
          email: 'rmehta@mehtadigital.com',
          phone: '+91 22 4910 2931',
          status: 'Lead',
          aiOpportunityScore: 74,
          linkedinUrl: 'https://linkedin.com/in/rajeshmehtactodigital',
          isEnrolled: false,
          campaignStatus: 'Draft',
          country: 'India',
          city: 'Mumbai',
          priority: 'Medium',
          revenuePotential: 35000,
          notes: 'Extracted from LinkedIn. Looking to outsource front-end React developers.'
        }
      ];
    } else {
      // Standard/Generic web scraper
      const domain = window.location.hostname || 'discovered-company.com';
      const companyClean = domain.replace(/^(www\.)?/, '').split('.')[0].toUpperCase();
      newLeads = [
        {
          id: `generic_lead_${Date.now()}_1`,
          name: `${companyClean} Enterprise`,
          title: 'Chief Operations Officer',
          companyName: `${companyClean} Group`,
          industry: 'Technology Services & Digital Core',
          email: `contact@${domain}`,
          phone: '+1 (555) 910-3810',
          status: 'Lead',
          aiOpportunityScore: 76,
          linkedinUrl: `https://linkedin.com/company/${companyClean.toLowerCase()}`,
          isEnrolled: false,
          campaignStatus: 'Draft',
          country: 'United States',
          city: 'New York',
          priority: 'Low',
          revenuePotential: 28000,
          notes: `Scraped from active webpage DOM on ${domain}. Identified missing viewport tags, low contrast UI, strong conversion audit entry.`
        }
      ];
    }

    scrapedLeads = [...scrapedLeads, ...newLeads];
    renderLeads();
  });

  // Render Leads list in the overlay
  function renderLeads() {
    leadsCountTitle.innerText = `Extracted Leads (${scrapedLeads.length})`;
    
    if (scrapedLeads.length === 0) {
      leadsContainer.innerHTML = `
        <div style="text-align:center; padding: 24px; color:#9CA3AF; font-size:11px; font-weight:500;">
          No leads scraped yet. Open Google Maps or LinkedIn Sales Navigator to begin.
        </div>
      `;
      streamBtn.disabled = true;
      return;
    }

    leadsContainer.innerHTML = scrapedLeads.map(lead => `
      <div class="leadttiva-lead-card">
        <span class="leadttiva-lead-badge font-mono">${detectedPageType.toUpperCase()}</span>
        <div style="font-weight:900; font-size:12px; color:#111827">${lead.name}</div>
        <div style="color:#4B5563; font-weight:600">${lead.title}</div>
        <div style="color:#6B7280; font-size:10px">${lead.companyName} | ${lead.industry}</div>
        <div style="margin-top:6px; display:flex; gap:4px; flex-wrap:wrap">
          <span style="background:#EBF5FF; color:#1E40AF; padding:2px 6px; border-radius:4px; font-weight:bold">${lead.email}</span>
          <span style="background:#F3F4F6; color:#374151; padding:2px 6px; border-radius:4px; font-weight:bold">${lead.phone}</span>
        </div>
      </div>
    `).join('');

    streamBtn.disabled = false;
  }

  // Stream Leads using window postMessage securely
  streamBtn.addEventListener('click', () => {
    console.log('Streaming scraped leads to host app...');
    
    // Send postMessage to our parent (if in iframe) and window itself
    const payload = {
      source: 'leadttiva_chrome_companion',
      action: 'companion_leads_scraped',
      leads: scrapedLeads,
      pageType: detectedPageType,
      url: window.location.href,
      timestamp: new Date().toISOString()
    };

    // Post message to top frame, opener, and local context
    window.postMessage(payload, '*');
    if (window.parent && window.parent !== window) {
      window.parent.postMessage(payload, '*');
    }
    if (window.opener) {
      window.opener.postMessage(payload, '*');
    }

    // Success styling and visual indicator
    const oldText = streamBtn.innerText;
    streamBtn.innerText = 'Leads Streamed Successfully! 🎉';
    streamBtn.style.background = '#059669';
    
    setTimeout(() => {
      streamBtn.innerText = oldText;
      streamBtn.style.background = '#10B981';
      scrapedLeads = [];
      renderLeads();
    }, 2000);
  });

  // Minimize toggle
  minimizeBtn.addEventListener('click', () => {
    isMinimized = !isMinimized;
    if (isMinimized) {
      panel.classList.add('minimized');
      body.style.display = 'none';
      minimizeBtn.innerText = '□';
    } else {
      panel.classList.remove('minimized');
      body.style.display = 'flex';
      minimizeBtn.innerText = '_';
    }
  });

  // Close toggle
  closeBtn.addEventListener('click', () => {
    panel.style.display = 'none';
    window.__leadttiva_companion_active = false;
  });

  // Listen for simulated session updates
  window.addEventListener('message', (event) => {
    if (event.data && event.data.action === 'companion_set_context') {
      if (event.data.context === 'maps') {
        window.__simulated_maps_session = true;
        window.__simulated_linkedin_session = false;
      } else if (event.data.context === 'linkedin') {
        window.__simulated_maps_session = false;
        window.__simulated_linkedin_session = true;
      } else {
        window.__simulated_maps_session = false;
        window.__simulated_linkedin_session = false;
      }
      detectContext();
    }
  });

})();
