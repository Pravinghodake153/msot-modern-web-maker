'use client';

import { motion } from 'framer-motion';

interface PreviewRendererProps {
  content: any;
  theme?: string;
}

/**
 * Renders the AI-generated redesignContent JSON as a live, styled mini-website.
 * This creates a real visual preview inside the Before/After slider.
 */
export default function PreviewRenderer({ content, theme = 'glass-dark' }: PreviewRendererProps) {
  if (!content) return <PreviewPlaceholder />;

  // Handle multi-page structure: { siteMap, pages: { Home: {...} } }
  // or flat structure: { hero, about, services, ... }
  const isMultiPage = !!content.siteMap && !!content.pages;
  const firstPageName = isMultiPage ? (content.siteMap.pages?.[0] || 'Home') : null;
  const pageContent = isMultiPage ? (content.pages?.[firstPageName!] || {}) : content;

  const navbar = (isMultiPage ? content.siteMap?.navbar : content.navbar) || {};
  const hero = pageContent.hero || {};
  const about = pageContent.about;
  const services = pageContent.services;
  const features = pageContent.features;
  const faq = pageContent.faq;
  const contact = pageContent.contact;
  const footer = (isMultiPage ? content.siteMap?.footer : content.footer) || {};

  // Theme-specific accent colors
  const themeColors: Record<string, { accent: string; accentLight: string; bg: string; cardBg: string; textMuted: string }> = {
    'glass-dark':    { accent: '#8b5cf6', accentLight: '#a78bfa', bg: '#0a0a0f', cardBg: 'rgba(255,255,255,0.04)', textMuted: '#a1a1aa' },
    'liquid-glass':  { accent: '#06b6d4', accentLight: '#22d3ee', bg: '#0a0f1a', cardBg: 'rgba(6,182,212,0.06)',   textMuted: '#94a3b8' },
    'red-charcoal':  { accent: '#ef4444', accentLight: '#f87171', bg: '#0f0a0a', cardBg: 'rgba(239,68,68,0.06)',   textMuted: '#a1a1aa' },
    'luxury-gold':   { accent: '#d4af37', accentLight: '#f2d06b', bg: '#0a0a05', cardBg: 'rgba(212,175,55,0.06)', textMuted: '#a1a1aa' },
    'minimal-white': { accent: '#18181b', accentLight: '#3f3f46', bg: '#fafafa', cardBg: 'rgba(0,0,0,0.03)',       textMuted: '#71717a' },
    'corporate':     { accent: '#3b82f6', accentLight: '#60a5fa', bg: '#0a0a14', cardBg: 'rgba(59,130,246,0.06)', textMuted: '#94a3b8' },
    'neo-brutalism': { accent: '#facc15', accentLight: '#fde047', bg: '#fefce8', cardBg: 'rgba(0,0,0,0.04)',       textMuted: '#57534e' },
    'cyberpunk':     { accent: '#e879f9', accentLight: '#f0abfc', bg: '#0a050f', cardBg: 'rgba(232,121,249,0.06)',textMuted: '#a78bfa' },
    'gradient':      { accent: '#f472b6', accentLight: '#f9a8d4', bg: '#0f0a14', cardBg: 'rgba(244,114,182,0.06)',textMuted: '#c084fc' },
    'modern-saas':   { accent: '#22d3ee', accentLight: '#67e8f9', bg: '#0a0f14', cardBg: 'rgba(34,211,238,0.06)', textMuted: '#94a3b8' },
  };

  const colors = themeColors[theme] || themeColors['glass-dark'];
  const isLight = theme === 'minimal-white' || theme === 'neo-brutalism';
  const textColor = isLight ? '#18181b' : '#ededed';
  const textSecondary = colors.textMuted;

  return (
    <div
      className="w-full h-full overflow-y-auto text-left"
      onPointerDown={(e) => e.stopPropagation()}
      onClick={(e) => e.stopPropagation()}
      style={{
        background: colors.bg,
        color: textColor,
        fontFamily: "'Inter', system-ui, sans-serif",
        fontSize: '11px',
        lineHeight: 1.5,
      }}
    >
      {/* ── Navbar ─────────────────────────────── */}
      <nav
        className="flex items-center justify-between px-5 py-3 sticky top-0 z-10 backdrop-blur-md"
        style={{ borderBottom: `1px solid ${isLight ? 'rgba(0,0,0,0.08)' : 'rgba(255,255,255,0.08)'}`, background: `${colors.bg}e6` }}
      >
        <span style={{ fontWeight: 700, fontSize: '13px', fontFamily: "'Outfit', sans-serif" }}>
          {navbar.logo || 'Brand'}
        </span>
        <div className="flex items-center gap-3">
          {(navbar.links || []).slice(0, 5).map((link: string, i: number) => (
            <span key={i} style={{ color: textSecondary, fontSize: '10px' }}>{link}</span>
          ))}
          {navbar.cta && (
            <span
              className="px-2.5 py-1 rounded-md text-white"
              style={{ background: colors.accent, fontSize: '9px', fontWeight: 600 }}
            >
              {navbar.cta}
            </span>
          )}
        </div>
      </nav>

      {/* ── Hero ───────────────────────────────── */}
      <motion.section
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="text-center px-6 py-10 relative overflow-hidden"
      >
        {hero.imageUrl && (
           <div 
             className="absolute inset-0 opacity-20 bg-cover bg-center z-0" 
             style={{ backgroundImage: `url(${hero.imageUrl})` }}
           />
        )}
        <div className="relative z-10">
          <h1
            style={{
              fontSize: '22px',
              fontWeight: 800,
              lineHeight: 1.2,
              fontFamily: "'Outfit', sans-serif",
              marginBottom: '8px',
              background: `linear-gradient(135deg, ${textColor}, ${colors.accentLight})`,
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
            }}
          >
            {hero.headline || 'Welcome'}
          </h1>
          <p style={{ color: textSecondary, fontSize: '11px', maxWidth: '360px', margin: '0 auto 14px' }}>
            {hero.subheadline || ''}
          </p>
          <div className="flex justify-center gap-2">
            {hero.cta && (
              <span
                className="px-4 py-1.5 rounded-lg text-white font-semibold"
                style={{ background: `linear-gradient(135deg, ${colors.accent}, ${colors.accentLight})`, fontSize: '10px' }}
              >
                {hero.cta}
              </span>
            )}
            {hero.ctaSecondary && (
              <span
                className="px-4 py-1.5 rounded-lg font-semibold"
                style={{
                  border: `1px solid ${isLight ? 'rgba(0,0,0,0.15)' : 'rgba(255,255,255,0.15)'}`,
                  color: textColor,
                  fontSize: '10px',
                }}
              >
                {hero.ctaSecondary}
              </span>
            )}
          </div>
        </div>
      </motion.section>

      {/* ── About ──────────────────────────────── */}
      {about?.title && (
        <section className="px-6 py-6">
          <SectionTitle text={about.title} color={colors.accent} textColor={textColor} />
          <p style={{ color: textSecondary, fontSize: '10px', textAlign: 'center', maxWidth: '380px', margin: '0 auto mb-4' }}>
            {about.description || ''}
          </p>
          {about.imageUrl && (
            <img 
              src={about.imageUrl} 
              alt="About" 
              className="w-full max-w-sm mx-auto h-32 object-cover rounded-xl mt-3 border"
              style={{ borderColor: isLight ? 'rgba(0,0,0,0.06)' : 'rgba(255,255,255,0.06)' }}
            />
          )}
        </section>
      )}

      {/* ── Services ───────────────────────────── */}
      {services?.items?.length > 0 && (
        <section className="px-6 py-6">
          <SectionTitle text={services.title || 'Services'} color={colors.accent} textColor={textColor} />
          <div className="grid grid-cols-2 gap-2">
            {services.items.slice(0, 6).map((item: any, i: number) => (
              <CardItem key={i} item={item} colors={colors} isLight={isLight} />
            ))}
          </div>
        </section>
      )}

      {/* ── Features ───────────────────────────── */}
      {features?.items?.length > 0 && (
        <section className="px-6 py-6">
          <SectionTitle text={features.title || 'Features'} color={colors.accent} textColor={textColor} />
          <div className="grid grid-cols-2 gap-2">
            {features.items.slice(0, 4).map((item: any, i: number) => (
              <CardItem key={i} item={item} colors={colors} isLight={isLight} />
            ))}
          </div>
        </section>
      )}

      {/* ── FAQ ─────────────────────────────────── */}
      {faq?.items?.length > 0 && (
        <section className="px-6 py-6">
          <SectionTitle text={faq.title || 'FAQ'} color={colors.accent} textColor={textColor} />
          <div className="space-y-1.5">
            {faq.items.slice(0, 4).map((item: any, i: number) => (
              <div
                key={i}
                className="p-2.5 rounded-lg"
                style={{ background: colors.cardBg, border: `1px solid ${isLight ? 'rgba(0,0,0,0.06)' : 'rgba(255,255,255,0.06)'}` }}
              >
                <p style={{ fontWeight: 600, fontSize: '10px', marginBottom: '2px' }}>{item.question}</p>
                <p style={{ color: textSecondary, fontSize: '9px' }}>{item.answer}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* ── Contact ─────────────────────────────── */}
      {contact?.title && (
        <section className="px-6 py-6 text-center">
          <SectionTitle text={contact.title} color={colors.accent} textColor={textColor} />
          <p style={{ color: textSecondary, fontSize: '10px', marginBottom: '8px' }}>
            {contact.description || ''}
          </p>
          <span
            className="inline-block px-4 py-1.5 rounded-lg text-white font-semibold"
            style={{ background: colors.accent, fontSize: '10px' }}
          >
            Contact Us
          </span>
        </section>
      )}

      {/* ── Footer ──────────────────────────────── */}
      <footer
        className="px-6 py-3 text-center"
        style={{
          borderTop: `1px solid ${isLight ? 'rgba(0,0,0,0.08)' : 'rgba(255,255,255,0.06)'}`,
          color: textSecondary,
          fontSize: '9px',
        }}
      >
        {footer.copyright || `© ${new Date().getFullYear()}`}
      </footer>
    </div>
  );
}

// ── Shared sub-components ────────────────────────────────────────────────────

function SectionTitle({ text, color, textColor }: { text: string; color: string; textColor: string }) {
  return (
    <h2
      className="text-center mb-4"
      style={{
        fontSize: '14px',
        fontWeight: 700,
        fontFamily: "'Outfit', sans-serif",
        color: textColor,
      }}
    >
      <span style={{ borderBottom: `2px solid ${color}`, paddingBottom: '2px' }}>
        {text}
      </span>
    </h2>
  );
}

function CardItem({ item, colors, isLight }: { item: any; colors: any; isLight: boolean }) {
  return (
    <div
      className="p-2.5 rounded-lg"
      style={{
        background: colors.cardBg,
        border: `1px solid ${isLight ? 'rgba(0,0,0,0.06)' : 'rgba(255,255,255,0.06)'}`,
      }}
    >
      <p style={{ fontWeight: 600, fontSize: '10px', marginBottom: '2px' }}>{item.name || item.title}</p>
      <p style={{ color: colors.textMuted, fontSize: '9px', lineHeight: 1.4 }}>
        {(item.description || '').slice(0, 100)}
      </p>
    </div>
  );
}

function PreviewPlaceholder() {
  return (
    <div className="w-full h-[500px] flex items-center justify-center bg-zinc-900 text-zinc-600">
      <p className="text-sm font-mono">No preview available</p>
    </div>
  );
}
