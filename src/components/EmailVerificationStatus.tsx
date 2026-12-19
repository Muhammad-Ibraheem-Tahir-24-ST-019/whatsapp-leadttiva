import React, { useState, useEffect } from 'react';
import { MailCheck, RefreshCw, CheckCircle2, AlertCircle, HelpCircle } from 'lucide-react';

interface EmailVerificationStatusProps {
  email: string;
  status?: 'Valid' | 'Invalid' | 'Catch-All' | 'Unverified';
  onVerified?: (newStatus: 'Valid' | 'Invalid' | 'Catch-All') => void;
}

export default function EmailVerificationStatus({ email, status = 'Unverified', onVerified }: EmailVerificationStatusProps) {
  const [checking, setChecking] = useState(false);
  const [syntaxCheck, setSyntaxCheck] = useState<'pass' | 'fail' | 'idle'>('idle');
  const [mxCheck, setMxCheck] = useState<'pass' | 'fail' | 'idle'>('idle');
  const [smtpCheck, setSmtpCheck] = useState<'pass' | 'fail' | 'idle'>('idle');

  // Automatically perform verification on mount or if email changes
  const runVerification = (targetEmail: string) => {
    if (!targetEmail || !targetEmail.includes('@')) {
      setSyntaxCheck('fail');
      setMxCheck('fail');
      setSmtpCheck('fail');
      if (onVerified) onVerified('Invalid');
      return;
    }

    setChecking(true);
    setSyntaxCheck('idle');
    setMxCheck('idle');
    setSmtpCheck('idle');

    // Step 1: Syntax Analysis
    setTimeout(() => {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      const passSyntax = emailRegex.test(targetEmail);
      setSyntaxCheck(passSyntax ? 'pass' : 'fail');

      if (!passSyntax) {
        setChecking(false);
        if (onVerified) onVerified('Invalid');
        return;
      }

      // Step 2: MX Record Lookup Simulation
      setTimeout(() => {
        const domain = targetEmail.split('@')[1];
        // Simulate blocklisted or generic domains
        const isBadDomain = domain.includes('testxyz') || domain.includes('invalid');
        setMxCheck(isBadDomain ? 'fail' : 'pass');

        if (isBadDomain) {
          setChecking(false);
          if (onVerified) onVerified('Invalid');
          return;
        }

        // Step 3: SMTP Server handshake simulation
        setTimeout(() => {
          const isCatchAll = targetEmail.startsWith('info@') || targetEmail.startsWith('hello@') || targetEmail.startsWith('admin@');
          setSmtpCheck('pass');
          
          setChecking(false);
          const finalStatus = isCatchAll ? 'Catch-All' : 'Valid';
          if (onVerified) onVerified(finalStatus);
        }, 600);

      }, 600);

    }, 400);
  };

  useEffect(() => {
    if (email && status === 'Unverified') {
      runVerification(email);
    }
  }, [email, status]);

  const handleManualReverify = (e: React.MouseEvent) => {
    e.stopPropagation();
    runVerification(email);
  };

  const getStatusBadge = () => {
    switch (status) {
      case 'Valid':
        return (
          <span className="bg-green-150 text-green-800 dark:bg-green-950/40 dark:text-green-300 border border-green-500 rounded px-2 py-0.5 text-[9px] font-bold flex items-center gap-1">
            <CheckCircle2 className="w-3 h-3 text-green-600" />
            <span>Valid</span>
          </span>
        );
      case 'Invalid':
        return (
          <span className="bg-red-150 text-red-800 dark:bg-red-950/40 dark:text-red-300 border border-red-500 rounded px-2 py-0.5 text-[9px] font-bold flex items-center gap-1">
            <AlertCircle className="w-3 h-3 text-red-600" />
            <span>Invalid</span>
          </span>
        );
      case 'Catch-All':
        return (
          <span className="bg-amber-100 text-amber-800 dark:bg-amber-950/40 dark:text-amber-300 border border-amber-500 rounded px-2 py-0.5 text-[9px] font-bold flex items-center gap-1">
            <HelpCircle className="w-3 h-3 text-amber-600" />
            <span>Catch-All</span>
          </span>
        );
      default:
        return (
          <span className="bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400 border border-zinc-300 rounded px-2 py-0.5 text-[9px] font-bold flex items-center gap-1">
            <RefreshCw className="w-3 h-3 text-zinc-500" />
            <span>Unverified</span>
          </span>
        );
    }
  };

  return (
    <div className="flex flex-col gap-1.5 p-2 bg-zinc-50 dark:bg-zinc-950/20 border border-zinc-200 dark:border-zinc-800 rounded-xl">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-1.5">
          <MailCheck className="w-4 h-4 text-[#0F3D91] dark:text-indigo-400" />
          <span className="text-[10px] font-mono font-bold text-gray-500 uppercase">Verification Engine</span>
        </div>
        
        <div className="flex items-center gap-2">
          {getStatusBadge()}
          <button
            onClick={handleManualReverify}
            disabled={checking}
            className="p-1 border border-zinc-300 hover:border-black rounded hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-all cursor-pointer"
            title="Force Run SMTP/MX/Syntax checks"
          >
            <RefreshCw className={`w-3 h-3 text-zinc-600 dark:text-zinc-400 ${checking ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {checking && (
        <div className="grid grid-cols-3 gap-1 pt-1 border-t border-zinc-100 dark:border-zinc-900">
          <div className="flex flex-col text-center">
            <span className="text-[7px] font-mono font-bold uppercase text-gray-400">Syntax</span>
            <span className={`text-[8px] font-bold ${
              syntaxCheck === 'pass' ? 'text-green-600' : syntaxCheck === 'fail' ? 'text-red-600' : 'text-amber-500 animate-pulse'
            }`}>
              {syntaxCheck === 'pass' ? 'PASSED' : syntaxCheck === 'fail' ? 'FAILED' : 'CHECKING'}
            </span>
          </div>

          <div className="flex flex-col text-center border-x border-zinc-200 dark:border-zinc-800">
            <span className="text-[7px] font-mono font-bold uppercase text-gray-400">MX DNS</span>
            <span className={`text-[8px] font-bold ${
              mxCheck === 'pass' ? 'text-green-600' : mxCheck === 'fail' ? 'text-red-600' : syntaxCheck === 'pass' ? 'text-amber-500 animate-pulse' : 'text-zinc-400'
            }`}>
              {mxCheck === 'pass' ? 'ONLINE' : mxCheck === 'fail' ? 'MISSING' : syntaxCheck === 'pass' ? 'RESOLVING' : 'WAIT'}
            </span>
          </div>

          <div className="flex flex-col text-center">
            <span className="text-[7px] font-mono font-bold uppercase text-gray-400">SMTP Handshake</span>
            <span className={`text-[8px] font-bold ${
              smtpCheck === 'pass' ? 'text-green-600' : smtpCheck === 'fail' ? 'text-red-600' : mxCheck === 'pass' ? 'text-amber-500 animate-pulse' : 'text-zinc-400'
            }`}>
              {smtpCheck === 'pass' ? 'VERIFIED' : smtpCheck === 'fail' ? 'BOUNCED' : mxCheck === 'pass' ? 'PINGING' : 'WAIT'}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
