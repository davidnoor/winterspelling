import React, { useEffect, useState } from 'react';

type FullscreenDoc = Document & {
  webkitFullscreenElement?: Element | null;
  webkitExitFullscreen?: () => Promise<void> | void;
};

type FullscreenEl = HTMLElement & {
  webkitRequestFullscreen?: () => Promise<void> | void;
};

function getIsFullscreen(): boolean {
  const doc = document as FullscreenDoc;
  return Boolean(doc.fullscreenElement || doc.webkitFullscreenElement);
}

function isFullscreenSupported(): boolean {
  if (typeof document === 'undefined') return false;
  const el = document.documentElement as FullscreenEl;
  return Boolean(el.requestFullscreen || el.webkitRequestFullscreen);
}

function isStandaloneMode(): boolean {
  if (typeof window === 'undefined') return false;
  const nav = window.navigator as Navigator & { standalone?: boolean };
  return (
    window.matchMedia?.('(display-mode: standalone)').matches === true ||
    nav.standalone === true
  );
}

function isIOSorIPad(): boolean {
  if (typeof navigator === 'undefined') return false;
  const ua = navigator.userAgent;
  return /iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
}

export const FullscreenToggle: React.FC = () => {
  const [isFullscreen, setIsFullscreen] = useState<boolean>(() => getIsFullscreen());
  const [tip, setTip] = useState<string | null>(null);

  const standalone = isStandaloneMode();
  const canTryApi = isFullscreenSupported();
  const showButton = !standalone && (canTryApi || isIOSorIPad());

  useEffect(() => {
    if (!canTryApi) return;
    const onChange = () => setIsFullscreen(getIsFullscreen());
    document.addEventListener('fullscreenchange', onChange);
    document.addEventListener('webkitfullscreenchange', onChange);
    return () => {
      document.removeEventListener('fullscreenchange', onChange);
      document.removeEventListener('webkitfullscreenchange', onChange);
    };
  }, [canTryApi]);

  useEffect(() => {
    if (!tip) return;
    const timer = window.setTimeout(() => setTip(null), 6500);
    return () => window.clearTimeout(timer);
  }, [tip]);

  if (!showButton) return null;

  const showInstallTip = () => {
    setTip('For true Full Screen on iPad/iPhone, tap Share → "Add to Home Screen"!');
  };

  const handleToggle = async () => {
    if (!canTryApi) {
      showInstallTip();
      return;
    }

    const doc = document as FullscreenDoc;
    const el = document.documentElement as FullscreenEl;
    try {
      if (getIsFullscreen()) {
        if (doc.exitFullscreen) {
          await doc.exitFullscreen();
        } else if (doc.webkitExitFullscreen) {
          await doc.webkitExitFullscreen();
        }
      } else {
        if (el.requestFullscreen) {
          await el.requestFullscreen();
        } else if (el.webkitRequestFullscreen) {
          await el.webkitRequestFullscreen();
        }
        // Check shortly after: Chrome on iPad exposes the API but doesn't enter fullscreen
        window.setTimeout(() => {
          if (!getIsFullscreen() && isIOSorIPad()) {
            showInstallTip();
          }
        }, 300);
      }
    } catch {
      if (isIOSorIPad()) {
        showInstallTip();
      }
    }
  };

  return (
    <div className="fullscreen-fab-wrap">
      {tip && (
        <div className="fullscreen-tip" onClick={() => setTip(null)}>
          <span>📱 {tip}</span>
        </div>
      )}
      <button
        type="button"
        className="fullscreen-fab"
        onClick={handleToggle}
        title={isFullscreen ? 'Exit Full Screen (Esc)' : 'Enter Full Screen'}
        aria-label={isFullscreen ? 'Exit Full Screen' : 'Enter Full Screen'}
      >
        {isFullscreen ? '⤢ Exit Full Screen' : '⛶ Full Screen'}
      </button>
    </div>
  );
};
