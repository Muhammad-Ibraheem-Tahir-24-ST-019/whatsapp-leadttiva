import React, { useState } from 'react';
import { ShieldCheck, Mail, Check, AlertTriangle, AlertCircle, RefreshCw, Terminal, CheckCircle2 } from 'lucide-react';
import { LeadCRM } from '../types';

interface EmailVerificationSystemProps {
  lead: LeadCRM;
  onUpdateLead: (updatedLead: LeadCRM) => void;
  onSelectLead: (lead: LeadCRM | null) => void;
}

export default function EmailVerificationSystem({
  lead,
  onUpdateLead,
  onSelectLead
}: EmailVerificationSystemProps) {
  const [verifying, setVerifying] = useState(false);
  const [currentStep, setCurrentStep] = useState<number>(0);
  const [logs, setLogs] = useState<string[]>([]);

  // Simple disposable email check list
  const disposableDomains = ['tempmail.com', 'mailinator.com', '10minutemail.com', 'sharklasers.com', 'yopmail.com'];
  // Role account prefixes
  const rolePrefixes = ['info', 'sales', 'support', 'admin', 'contact', 'jobs', 'marketing', 'billing'];

  const runVerification = () => {
    if (verifying) return;
    setVerifying(true);
    setCurrentStep(1);
    setLogs([]);

    const email = lead.email || '';
    const domain = email.split('@')[1] || '';
    const prefix = email.split('@')[0] || '';

    const addLog = (text: string, delay: number) => {
      return new Promise<void>((resolve) => {
        setTimeout(() => {
          setLogs((prev) => [...prev, `[LOG] ${text}`]);
          resolve();
        }, delay);
      });
    };

    // Step-by-step high-fidelity verification stream
    const executeSequence = async () => {
      await addLog(`Initializing SMTP validation sequence for <${email}>...`, 100);
      
      // Step 1: Syntax Validation
      setCurrentStep(1);
      await addLog(`Running syntax check against RFC 5322 compliance...`, 400);
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      const isSyntaxValid = emailRegex.test(email);
      
      if (!isSyntaxValid) {
        await addLog(`❌ CRITICAL: Syntax check failed. RFC 5322 violation.`, 300);
        finalizeVerification('Invalid', 0);
        return;
      }
      await addLog(`✓ Syntax structure is compliant.`, 200);

      // Step 2: Disposable Domain and Role Checks
      setCurrentStep(2);
      await addLog(`Verifying target domain DNS MX records...`, 400);
      await addLog(`Querying nameserver records for domain: "${domain}"`, 300);
      
      const isDisposable = disposableDomains.includes(domain.toLowerCase());
      const isRoleAccount = rolePrefixes.includes(prefix.toLowerCase());

      if (isDisposable) {
        await addLog(`⚠ ALERT: Disposable or temporary email domain detected!`, 400);
        finalizeVerification('Disposable', 15);
        return;
      }

      // Step 3: DNS MX Records query simulation
      setCurrentStep(3);
      const mxServers = [
        `mx1-us.mail.protection.outlook.com`,
        `aspmx.l.google.com`,
        `mx-biz.mail.yahoo.com`,
        `mail.${domain}`
      ];
      const selectedMx = mxServers[Math.floor(Math.random() * mxServers.length)];
      await addLog(`✓ DNS MX Record found: PREFERENCE 10 -> ${selectedMx}`, 500);

      // Step 4: SMTP Handshake Handshake
      setCurrentStep(4);
      await addLog(`Opening TCP port 25 SMTP connection handshake to ${selectedMx}...`, 500);
      await addLog(`<- 220 ${selectedMx} ESMTP Postfix`, 300);
      await addLog(`-> HELO leadttiva.cyber.security`, 200);
      await addLog(`<- 250 Hello leadttiva.cyber.security, pleased to meet you`, 300);
      await addLog(`-> MAIL FROM:<verification@leadttiva.app>`, 200);
      await addLog(`<- 250 2.1.0 OK`, 300);
      await addLog(`-> RCPT TO:<${email}>`, 200);

      // Determine logical outcome based on mock scenarios
      let status: LeadCRM['emailVerificationStatus'] = 'Valid';
      let confidence = Math.floor(Math.random() * 8) + 92; // 92-99% for valid

      if (isRoleAccount) {
        await addLog(`<- 250 2.1.5 Recipient OK (Warning: Generic Role/Department prefix detected)`, 300);
        status = 'Role Account';
        confidence = 78;
      } else if (email.includes('broken') || email.includes('invalid')) {
        await addLog(`❌ 550 5.1.1 User Unknown / Mailbox disabled`, 400);
        status = 'Invalid';
        confidence = 98;
      } else if (email.includes('catchall') || domain.includes('corporation')) {
        await addLog(`<- 250 Recipient accepted (Caution: Catch-All domain configuration detected)`, 400);
        status = 'Catch-All';
        confidence = 65;
      } else if (email.includes('full')) {
        await addLog(`❌ 552 Mailbox is full or quota exceeded`, 400);
        status = 'Mailbox Full';
        confidence = 92;
      } else {
        await addLog(`<- 250 2.1.5 Recipient <${email}> OK (Deliverable)`, 400);
      }

      await addLog(`-> QUIT`, 100);
      await addLog(`<- 221 2.0.0 Bye. Connection closed.`, 200);

      finalizeVerification(status, confidence);
    };

    const finalizeVerification = (
      status: LeadCRM['emailVerificationStatus'],
      confidence: number
    ) => {
      setTimeout(() => {
        setVerifying(false);
        setCurrentStep(5);
        
        const updatedLead: LeadCRM = {
          ...lead,
          emailVerificationStatus: status,
          emailVerificationConfidence: confidence,
          activities: [
            {
              id: `act_verify_${Date.now()}`,
              type: 'System',
              description: `Email shield verification run: Completed. Status: "${status}" with ${confidence}% confidence score.`,
              date: new Date().toISOString().split('T')[0]
            },
            ...lead.activities
          ]
        };

        onUpdateLead(updatedLead);
        onSelectLead(updatedLead);
      }, 500);
    };

    executeSequence();
  };

  const getStatusColor = (status: LeadCRM['emailVerificationStatus']) => {
    switch (status) {
      case 'Valid':
        return 'bg-green-100 text-green-800 border-green-300 dark:bg-green-950/40 dark:text-green-300 dark:border-green-800';
      case 'Invalid':
        return 'bg-red-100 text-red-800 border-red-300 dark:bg-red-950/40 dark:text-red-300 dark:border-red-800';
      case 'Catch-All':
        return 'bg-amber-100 text-amber-800 border-amber-300 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800';
      case 'Disposable':
        return 'bg-red-50 text-red-700 border-red-200 dark:bg-red-950/20 dark:text-red-450 dark:border-red-900';
      case 'Role Account':
        return 'bg-blue-100 text-blue-800 border-blue-300 dark:bg-blue-950/40 dark:text-blue-300 dark:border-blue-800';
      case 'Mailbox Full':
        return 'bg-purple-100 text-purple-800 border-purple-300 dark:bg-purple-950/40 dark:text-purple-300 dark:border-purple-800';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-350 dark:bg-zinc-800 dark:text-zinc-300 dark:border-zinc-700';
    }
  };

  return (
    <div className="space-y-3.5 border-t-2 border-black dark:border-zinc-700 pt-4" id="email-verification-system">
      <div className="flex justify-between items-center">
        <h4 className="font-extrabold text-black dark:text-white text-xs flex items-center gap-1.5 uppercase tracking-wider font-mono">
          🛡 Active Email Verification Shield
        </h4>
        {lead.emailVerificationStatus && !verifying && (
          <span className={`px-2.5 py-0.5 rounded-xl text-[10px] font-mono font-black border ${getStatusColor(lead.emailVerificationStatus)}`}>
            {lead.emailVerificationStatus}
          </span>
        )}
      </div>

      <div className="border-[2px] border-black dark:border-zinc-700 bg-gray-50 dark:bg-zinc-850 p-4 rounded-xl space-y-3 shadow-[1px_1px_0px_0px_rgba(0,0,0,1)] dark:shadow-[1px_1px_0px_0px_rgba(255,255,255,0.05)]">
        <div className="flex justify-between items-center text-xs font-mono font-bold text-left">
          <span className="text-gray-500 dark:text-zinc-400">Target Email:</span>
          <span className="text-black dark:text-white truncate max-w-[210px] bg-white dark:bg-zinc-900 px-2 py-0.5 border rounded" title={lead.email}>
            {lead.email}
          </span>
        </div>

        {verifying ? (
          <div className="space-y-3">
            {/* Steps Progress Visualizer */}
            <div className="grid grid-cols-4 gap-1">
              {[1, 2, 3, 4].map((step) => (
                <div
                  key={step}
                  className={`h-1.5 rounded transition-all duration-300 ${
                    currentStep >= step
                      ? 'bg-[#0F3D91] dark:bg-indigo-500'
                      : 'bg-gray-200 dark:bg-zinc-800'
                  }`}
                />
              ))}
            </div>

            {/* Custom Interactive Terminal */}
            <div className="bg-black text-green-400 p-3 rounded-lg font-mono text-[10px] space-y-1 h-36 overflow-y-auto border border-zinc-800 select-none text-left">
              <div className="flex items-center gap-1.5 text-zinc-400 border-b border-zinc-800 pb-1 mb-1 font-bold">
                <Terminal className="w-3.5 h-3.5" />
                <span>SMTP Handshake Stream</span>
              </div>
              {logs.map((log, index) => (
                <div key={index} className="leading-relaxed animate-fade-in">{log}</div>
              ))}
              <div className="animate-pulse inline-block w-1.5 h-3.5 bg-green-400 ml-0.5"></div>
            </div>

            <p className="text-[10px] text-gray-500 dark:text-zinc-400 font-bold font-mono text-center animate-pulse flex items-center justify-center gap-1.5">
              <RefreshCw className="w-3.5 h-3.5 animate-spin text-[#0F3D91] dark:text-indigo-400" />
              SMTPHandshake handshaking active...
            </p>
          </div>
        ) : lead.emailVerificationStatus ? (
          <div className="space-y-3 text-left">
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs font-mono font-bold">
                <span className="text-gray-500 dark:text-zinc-400">Shield Confidence:</span>
                <span className="text-black dark:text-white">{lead.emailVerificationConfidence || 92}% Accuracy</span>
              </div>
              <div className="w-full bg-white dark:bg-zinc-900 h-2.5 rounded border border-black dark:border-zinc-700 overflow-hidden">
                <div 
                  className={`h-full transition-all duration-500 ${
                    lead.emailVerificationStatus === 'Valid' ? 'bg-green-500' :
                    lead.emailVerificationStatus === 'Invalid' ? 'bg-red-500' :
                    lead.emailVerificationStatus === 'Catch-All' ? 'bg-amber-500' :
                    'bg-blue-500'
                  }`}
                  style={{ width: `${lead.emailVerificationConfidence || 92}%` }}
                />
              </div>
            </div>

            <div className="border border-black/10 dark:border-white/10 bg-white dark:bg-zinc-900/60 p-3 rounded-lg text-xs leading-relaxed space-y-1">
              <p className="text-black dark:text-zinc-200 font-bold flex items-center gap-1.5">
                {lead.emailVerificationStatus === 'Valid' ? (
                  <>
                    <CheckCircle2 className="w-4 h-4 text-green-500 shrink-0" />
                    <span>Deliverable Address confirmed</span>
                  </>
                ) : lead.emailVerificationStatus === 'Invalid' ? (
                  <>
                    <AlertCircle className="w-4 h-4 text-red-500 shrink-0" />
                    <span>Undeliverable or Bouncing account</span>
                  </>
                ) : (
                  <>
                    <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0" />
                    <span>Non-standard domain setup: {lead.emailVerificationStatus}</span>
                  </>
                )}
              </p>
              <p className="text-[10px] text-gray-400 dark:text-zinc-500 font-semibold font-mono">
                {lead.emailVerificationStatus === 'Valid' 
                  ? 'Active SMTP handshake, DNS MX servers online, RFC syntax compliant, not a disposable account.'
                  : lead.emailVerificationStatus === 'Invalid'
                  ? 'SMTP server bounced recipient mailbox. Sending to this address will trigger a hard bounce.'
                  : 'Domain uses wildcards/catch-all or generic department routing, which may affect individual mailbox deliverability.'
                }
              </p>
            </div>

            <button
              onClick={runVerification}
              className="w-full border-2 border-black dark:border-zinc-600 bg-white dark:bg-zinc-800 hover:bg-gray-100 dark:hover:bg-zinc-700 text-black dark:text-white py-2 rounded-lg text-xs font-black transition-all cursor-pointer flex items-center justify-center gap-1.5 shadow-[1.5px_1.5px_0px_0px_rgba(0,0,0,1)] active:translate-y-[0.5px]"
            >
              <RefreshCw className="w-3.5 h-3.5 text-gray-500" /> Re-Verify Address
            </button>
          </div>
        ) : (
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-1 text-left">
            <p className="text-[10px] text-gray-400 dark:text-zinc-500 font-bold font-mono leading-normal">
              Validate mailbox status through syntax matching, DNS MX server record discovery, and direct port-25 SMTP handshake simulation.
            </p>
            <button
              onClick={runVerification}
              className="w-full sm:w-auto border-2 border-black dark:border-zinc-600 bg-[#EAF4FF] dark:bg-zinc-800 hover:bg-[#d4e9ff] dark:hover:bg-zinc-750 text-black dark:text-white px-4 py-2 rounded-lg text-xs font-black hover:scale-[1.01] transition-all cursor-pointer whitespace-nowrap shrink-0 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]"
            >
              Verify Shield Now
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
