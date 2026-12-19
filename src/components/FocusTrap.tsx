import React, { useEffect, useRef } from 'react';

interface FocusTrapProps {
  children: React.ReactNode;
  isActive: boolean;
}

export default function FocusTrap({ children, isActive }: FocusTrapProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isActive) return;

    const container = containerRef.current;
    if (!container) return;

    // Save previous active element to restore focus when unmounted/deactivated
    const previousActiveElement = document.activeElement as HTMLElement;

    // Get all focusable elements inside the container
    const getFocusableElements = (): HTMLElement[] => {
      if (!container) return [];
      const selectors = [
        'a[href]',
        'area[href]',
        'input:not([disabled])',
        'select:not([disabled])',
        'textarea:not([disabled])',
        'button:not([disabled])',
        'iframe',
        'object',
        'embed',
        '[contenteditable]',
        '[tabindex]:not([tabindex="-1"])',
      ];
      const nodeList = container.querySelectorAll(selectors.join(','));
      const elements: HTMLElement[] = [];
      nodeList.forEach((node) => {
        if (node instanceof HTMLElement) {
          elements.push(node);
        }
      });
      return elements.filter((el) => {
        // Ensure element is visible and not hidden
        return !!(el.offsetWidth || el.offsetHeight || el.getClientRects().length);
      });
    };

    // Auto focus the first element inside the container when mounted
    const focusable = getFocusableElements();
    if (focusable.length > 0) {
      const timer = setTimeout(() => {
        focusable[0].focus();
      }, 50);
      return () => clearTimeout(timer);
    }

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Tab') return;

      const elements = getFocusableElements();
      if (elements.length === 0) {
        e.preventDefault();
        return;
      }

      const firstEl = elements[0];
      const lastEl = elements[elements.length - 1];

      if (e.shiftKey) {
        // Shift + Tab (Backward)
        if (document.activeElement === firstEl) {
          lastEl.focus();
          e.preventDefault();
        }
      } else {
        // Tab (Forward)
        if (document.activeElement === lastEl) {
          firstEl.focus();
          e.preventDefault();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      if (previousActiveElement && typeof previousActiveElement.focus === 'function') {
        previousActiveElement.focus();
      }
    };
  }, [isActive]);

  return (
    <div ref={containerRef} className="contents">
      {children}
    </div>
  );
}
