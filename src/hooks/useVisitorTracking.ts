import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';

function getSessionId(): string {
  let sid = sessionStorage.getItem('visit_sid');
  if (!sid) {
    sid = crypto.randomUUID();
    sessionStorage.setItem('visit_sid', sid);
  }
  return sid;
}

function detectDevice(): string {
  return /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent) ? 'mobile' : 'desktop';
}

function detectBrowser(): string {
  const ua = navigator.userAgent;
  if (ua.includes('Firefox')) return 'Firefox';
  if (ua.includes('Edg')) return 'Edge';
  if (ua.includes('OPR') || ua.includes('Opera')) return 'Opera';
  if (ua.includes('Chrome')) return 'Chrome';
  if (ua.includes('Safari')) return 'Safari';
  return 'Other';
}

function detectSource(referrer: string): string {
  if (!referrer) return 'direct';
  try {
    const host = new URL(referrer).hostname.toLowerCase();
    if (host.includes('google')) return 'google';
    if (host.includes('facebook') || host.includes('fb.com')) return 'facebook';
    if (host.includes(window.location.hostname)) return 'direct';
    return 'referral';
  } catch {
    return 'direct';
  }
}

export function useVisitorTracking() {
  const location = useLocation();

  useEffect(() => {
    // Don't track admin/client dashboard visits
    if (location.pathname.startsWith('/admin') || location.pathname.startsWith('/client')) return;

    const sessionId = getSessionId();
    const referrer = document.referrer;

    supabase.from('site_visits').insert({
      page_path: location.pathname,
      referrer,
      source: detectSource(referrer),
      device: detectDevice(),
      browser: detectBrowser(),
      session_id: sessionId,
    } as any).then(() => {});
  }, [location.pathname]);
}
