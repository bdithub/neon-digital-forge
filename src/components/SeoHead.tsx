import { useEffect } from 'react';
import { useSiteContent } from '@/hooks/useSiteContent';

interface SeoGlobal {
  meta_title?: string;
  meta_description?: string;
  meta_keywords?: string;
  author?: string;
}

interface SeoOg {
  og_title?: string;
  og_description?: string;
  og_image?: string;
}

interface SeoTracking {
  ga_id?: string;
  fb_pixel_id?: string;
}

interface SeoBranding {
  favicon?: string;
  logo?: string;
  social_image?: string;
  theme_color?: string;
}

function setMeta(name: string, content: string, property = false) {
  const attr = property ? 'property' : 'name';
  let el = document.querySelector(`meta[${attr}="${name}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, name);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

export function SeoHead() {
  const { data: seo } = useSiteContent<SeoGlobal>('seo_global', {});
  const { data: og } = useSiteContent<SeoOg>('seo_og', {});
  const { data: tracking } = useSiteContent<SeoTracking>('seo_tracking', {});
  const { data: branding } = useSiteContent<SeoBranding>('seo_branding', {});

  // Meta tags
  useEffect(() => {
    if (seo.meta_title) document.title = seo.meta_title;
    if (seo.meta_description) setMeta('description', seo.meta_description);
    if (seo.meta_keywords) setMeta('keywords', seo.meta_keywords);
    if (seo.author) setMeta('author', seo.author);
  }, [seo]);

  // Favicon
  useEffect(() => {
    const href = branding.favicon || '/favicon.ico';
    let link = document.querySelector('link[rel="icon"]') as HTMLLinkElement;
    if (!link) {
      link = document.createElement('link');
      link.rel = 'icon';
      document.head.appendChild(link);
    }
    link.type = branding.favicon ? 'image/png' : 'image/x-icon';
    link.href = branding.favicon ? `${href}?v=${Date.now()}` : href;
  }, [branding.favicon]);

  // OG tags + twitter:image
  useEffect(() => {
    if (og.og_title) setMeta('og:title', og.og_title, true);
    if (og.og_description) setMeta('og:description', og.og_description, true);
    if (og.og_image) setMeta('og:image', og.og_image, true);
    setMeta('og:type', 'website', true);

    const socialImg = og.og_image || branding.social_image;
    if (socialImg) {
      setMeta('twitter:image', socialImg);
    }
  }, [og, branding.social_image]);

  // Google Analytics
  useEffect(() => {
    if (!tracking.ga_id) return;
    const id = tracking.ga_id;
    if (document.querySelector(`script[src*="googletagmanager.com/gtag/js?id=${id}"]`)) return;

    const s1 = document.createElement('script');
    s1.async = true;
    s1.src = `https://www.googletagmanager.com/gtag/js?id=${id}`;
    document.head.appendChild(s1);

    const s2 = document.createElement('script');
    s2.textContent = `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${id}');`;
    document.head.appendChild(s2);
  }, [tracking.ga_id]);

  // Facebook Pixel
  useEffect(() => {
    if (!tracking.fb_pixel_id) return;
    const id = tracking.fb_pixel_id;
    if (document.querySelector(`script[data-fb-pixel="${id}"]`)) return;

    const s = document.createElement('script');
    s.setAttribute('data-fb-pixel', id);
    s.textContent = `!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${id}');fbq('track','PageView');`;
    document.head.appendChild(s);

    const ns = document.createElement('noscript');
    const img = document.createElement('img');
    img.height = 1;
    img.width = 1;
    img.style.display = 'none';
    img.src = `https://www.facebook.com/tr?id=${id}&ev=PageView&noscript=1`;
    ns.appendChild(img);
    document.body.appendChild(ns);
  }, [tracking.fb_pixel_id]);

  // Theme color (mobile browser bar)
  useEffect(() => {
    const color = branding.theme_color || '#d5f244';
    setMeta('theme-color', color);
  }, [branding.theme_color]);

  return null;
}
