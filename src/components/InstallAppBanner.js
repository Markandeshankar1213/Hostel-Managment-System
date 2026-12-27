import React, { useEffect, useState } from 'react';

const DISMISS_KEY = 'abh_pwa_banner_dismissed';

export const InstallAppBanner = () => {
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [showBanner, setShowBanner] = useState(false);
  const [isIOSHint, setIsIOSHint] = useState(false);

  useEffect(() => {
    const isStandalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      window.navigator.standalone === true;
    if (isStandalone || sessionStorage.getItem(DISMISS_KEY) === '1') {
      return;
    }

    const handleBeforeInstall = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
      setIsIOSHint(false);
      setShowBanner(true);
    };

    const handleInstalled = () => {
      setShowBanner(false);
      setDeferredPrompt(null);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstall);
    window.addEventListener('appinstalled', handleInstalled);

    // Show gentle Add to Home Screen guide on iOS Safari (no beforeinstallprompt event)
    const ua = window.navigator.userAgent.toLowerCase();
    const isIOS = /iphone|ipad|ipod/.test(ua);
    const isSafari = /safari/.test(ua) && !/crios|fxios|edgios/.test(ua);
    if (isIOS && isSafari) {
      setIsIOSHint(true);
      setShowBanner(true);
    }

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
      window.removeEventListener('appinstalled', handleInstalled);
    };
  }, []);

  const handleInstall = async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    try {
      await deferredPrompt.userChoice;
    } finally {
      setDeferredPrompt(null);
      setShowBanner(false);
    }
  };

  const handleDismiss = () => {
    sessionStorage.setItem(DISMISS_KEY, '1');
    setShowBanner(false);
  };

  if (!showBanner) return null;

  return (
    <div className="pwa-install-banner" role="region" aria-label="Install app">
      <div className="pwa-install-info">
        <div className="pwa-install-icon">H</div>
        <div>
          <div className="pwa-install-title">Install ABH Hostel App</div>
          <div className="pwa-install-subtitle">
            {isIOSHint
              ? 'Tap Share → Add to Home Screen'
              : 'Use directly from your phone home screen'}
          </div>
        </div>
      </div>
      <div className="pwa-install-actions">
        {!isIOSHint && (
          <button type="button" className="pwa-install-btn" onClick={handleInstall}>
            Install
          </button>
        )}
        <button
          type="button"
          className="pwa-dismiss-btn"
          onClick={handleDismiss}
          aria-label="Dismiss install banner"
        >
          ×
        </button>
      </div>
    </div>
  );
};
