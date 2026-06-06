// ── XSS Sanitization ────────────────────────────────────────────────────────

function esc(text: any): string {
  if (typeof text !== 'string') return '';
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

// ── Theme Colors ─────────────────────────────────────────────────────────────

function getThemeCSS(theme: string): { bg: string; text: string; accent: string; accentHover: string; muted: string; cardBg: string; border: string; navBg: string } {
  const themes: Record<string, any> = {
    'glass-dark':    { bg: '#0a0a0f', text: '#ededed', accent: '#8b5cf6', accentHover: '#a78bfa', muted: '#a1a1aa', cardBg: 'rgba(255,255,255,0.03)', border: 'rgba(255,255,255,0.06)', navBg: 'rgba(10,10,15,0.8)' },
    'liquid-glass':  { bg: '#0a0f1a', text: '#ededed', accent: '#06b6d4', accentHover: '#22d3ee', muted: '#94a3b8', cardBg: 'rgba(6,182,212,0.04)', border: 'rgba(255,255,255,0.06)', navBg: 'rgba(10,15,26,0.8)' },
    'red-charcoal':  { bg: '#0f0a0a', text: '#ededed', accent: '#ef4444', accentHover: '#f87171', muted: '#a1a1aa', cardBg: 'rgba(239,68,68,0.04)', border: 'rgba(255,255,255,0.06)', navBg: 'rgba(15,10,10,0.8)' },
    'luxury-gold':   { bg: '#0a0a05', text: '#ededed', accent: '#d4af37', accentHover: '#f2d06b', muted: '#a1a1aa', cardBg: 'rgba(212,175,55,0.04)', border: 'rgba(255,255,255,0.06)', navBg: 'rgba(10,10,5,0.8)' },
    'minimal-white': { bg: '#fafafa', text: '#18181b', accent: '#18181b', accentHover: '#3f3f46', muted: '#71717a', cardBg: '#ffffff', border: 'rgba(0,0,0,0.08)', navBg: 'rgba(250,250,250,0.8)' },
    'corporate':     { bg: '#0a0a14', text: '#ededed', accent: '#3b82f6', accentHover: '#60a5fa', muted: '#94a3b8', cardBg: 'rgba(59,130,246,0.04)', border: 'rgba(255,255,255,0.06)', navBg: 'rgba(10,10,20,0.8)' },
    'neo-brutalism': { bg: '#fefce8', text: '#18181b', accent: '#facc15', accentHover: '#fde047', muted: '#57534e', cardBg: '#ffffff', border: 'rgba(0,0,0,0.15)', navBg: 'rgba(254,252,232,0.9)' },
    'cyberpunk':     { bg: '#0a050f', text: '#ededed', accent: '#e879f9', accentHover: '#f0abfc', muted: '#a78bfa', cardBg: 'rgba(232,121,249,0.04)', border: 'rgba(255,255,255,0.06)', navBg: 'rgba(10,5,15,0.8)' },
    'gradient':      { bg: '#0f0a14', text: '#ededed', accent: '#f472b6', accentHover: '#f9a8d4', muted: '#c084fc', cardBg: 'rgba(244,114,182,0.04)', border: 'rgba(255,255,255,0.06)', navBg: 'rgba(15,10,20,0.8)' },
    'modern-saas':   { bg: '#0a0f14', text: '#ededed', accent: '#22d3ee', accentHover: '#67e8f9', muted: '#94a3b8', cardBg: 'rgba(34,211,238,0.04)', border: 'rgba(255,255,255,0.06)', navBg: 'rgba(10,15,20,0.8)' },
  };
  return themes[theme] || themes['glass-dark'];
}

// ── HTML Generator ───────────────────────────────────────────────────────────

function generatePageHtml(pageContent: any, c: any): string {
  const hero = pageContent.hero;
  const about = pageContent.about;
  const services = pageContent.services;
  const features = pageContent.features;
  const faq = pageContent.faq;
  const contact = pageContent.contact;

  const serviceCards = (services?.items || [])
    .map((s: any, i: number) => `
      <div class="card fade-up delay-${(i % 3) + 1}">
        ${s.imageUrl ? `<img src="${esc(s.imageUrl)}" alt="${esc(s.name)}" class="card-img">` : ''}
        <h3>${esc(s.name)}</h3>
        <p>${esc(s.description)}</p>
      </div>`
    ).join('');

  const featureCards = (features?.items || [])
    .map((f: any, i: number) => `
      <div class="card fade-up delay-${(i % 3) + 1}">
        ${f.imageUrl ? `<img src="${esc(f.imageUrl)}" alt="${esc(f.name)}" class="card-img">` : ''}
        <h3>${esc(f.name)}</h3>
        <p>${esc(f.description)}</p>
      </div>`
    ).join('');

  const faqItems = (faq?.items || [])
    .map((f: any, i: number) => `
      <details class="faq-item fade-up delay-${(i % 3) + 1}">
        <summary>${esc(f.question)}</summary>
        <p>${esc(f.answer)}</p>
      </details>`
    ).join('');

  let html = '';

  if (hero) {
    const layout = hero.layout || 'centered';
    const isSplit = layout.includes('split');
    
    if (isSplit && hero.imageUrl) {
      const reverse = layout === 'split-right' ? 'flex-row-reverse' : '';
      html += `
      <section class="hero hero-split ${reverse}">
        <div class="hero-split-content slide-in-left">
          <h1>${esc(hero.headline || 'Welcome')}</h1>
          <p>${esc(hero.subheadline || '')}</p>
          <div class="cta-group">
            ${hero.cta ? `<button class="cta-btn" onclick="navigate('Contact')">${esc(hero.cta)}</button>` : ''}
            ${hero.ctaSecondary ? `<button class="cta-outline">${esc(hero.ctaSecondary)}</button>` : ''}
          </div>
        </div>
        <div class="hero-split-image slide-in-right">
          <img src="${esc(hero.imageUrl)}" alt="Hero Image">
        </div>
      </section>`;
    } else {
      html += `
      <section class="hero ${hero.imageUrl ? 'has-bg' : ''}">
        ${hero.imageUrl ? `<div class="hero-bg" style="background-image: url('${esc(hero.imageUrl)}')"></div><div class="hero-overlay"></div>` : ''}
        <div class="hero-content fade-up">
          <h1>${esc(hero.headline || 'Welcome')}</h1>
          <p>${esc(hero.subheadline || '')}</p>
          <div class="cta-group">
            ${hero.cta ? `<button class="cta-btn" onclick="navigate('Contact')">${esc(hero.cta)}</button>` : ''}
            ${hero.ctaSecondary ? `<button class="cta-outline">${esc(hero.ctaSecondary)}</button>` : ''}
          </div>
        </div>
      </section>`;
    }
  }

  if (about?.title) {
    const layout = about.layout || 'standard';
    if (layout === 'side-by-side' && about.imageUrl) {
      html += `
      <section class="section">
        <div class="container side-by-side">
          <div class="side-content slide-in-left">
            <h2 class="section-title text-left">${esc(about.title)}</h2>
            <p class="section-desc text-left">${esc(about.description || '')}</p>
          </div>
          <div class="side-image zoom-in">
            <img src="${esc(about.imageUrl)}" alt="About Image">
          </div>
        </div>
      </section>`;
    } else {
      html += `
      <section class="section">
        <h2 class="section-title fade-up">${esc(about.title)}</h2>
        <p class="section-desc fade-up delay-1">${esc(about.description || '')}</p>
        ${about.imageUrl ? `<img src="${esc(about.imageUrl)}" alt="About Image" class="section-img zoom-in delay-2">` : ''}
      </section>`;
    }
  }

  if (services?.title && serviceCards) {
    const layout = services.layout || 'grid';
    html += `
    <section class="section">
      <h2 class="section-title fade-up">${esc(services.title)}</h2>
      <div class="${layout === 'list' ? 'list-layout' : 'grid'}">${serviceCards}</div>
    </section>`;
  }

  if (features?.title && featureCards) {
    const layout = features.layout || 'grid';
    html += `
    <section class="section bg-alt">
      <h2 class="section-title fade-up">${esc(features.title)}</h2>
      <div class="${layout === 'list' ? 'list-layout' : 'grid'}">${featureCards}</div>
    </section>`;
  }

  if (faq?.title && faqItems) {
    html += `
    <section class="section">
      <h2 class="section-title fade-up">${esc(faq.title)}</h2>
      <div style="max-width:700px;margin:0 auto;">${faqItems}</div>
    </section>`;
  }

  if (contact?.title) {
    html += `
    <section class="section contact-section">
      <h2 class="section-title fade-up">${esc(contact.title)}</h2>
      <p class="section-desc fade-up delay-1">${esc(contact.description || '')}</p>
      <div class="contact-card zoom-in delay-2">
        <a href="mailto:#" class="cta-btn pulse-hover">Get In Touch</a>
      </div>
    </section>`;
  }

  return html || '<div class="section"><p class="section-desc">No content available for this page.</p></div>';
}

export function generateHtmlFromJson(content: any, theme: string): string {
  const c = getThemeCSS(theme);
  
  // Backwards compatibility for flat structure vs new multi-page structure
  const isMultiPage = !!content.siteMap;
  const siteMap = isMultiPage ? content.siteMap : {
    pages: ['Home'],
    navbar: content.navbar || {},
    footer: content.footer || {}
  };
  
  const pages = isMultiPage ? content.pages : { 'Home': content };
  const navLinksList = siteMap.navbar.links || siteMap.pages || ['Home'];

  const navLinks = navLinksList
    .map((l: string) => `<button class="nav-link" onclick="navigate('${esc(l)}')">${esc(l)}</button>`)
    .join('');

  let pagesHtml = '';
  for (const pageName of siteMap.pages) {
    const pContent = pages[pageName] || {};
    pagesHtml += `<div id="page-${esc(pageName)}" class="page" style="display: none;">${generatePageHtml(pContent, c)}</div>`;
  }

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${esc(siteMap.navbar.logo || 'AI Redesigned Website')}</title>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Outfit:wght@600;700;800&display=swap" rel="stylesheet">
  <style>
    *, *::before, *::after { margin:0; padding:0; box-sizing:border-box; }
    body { font-family:'Inter',system-ui,sans-serif; background:${c.bg}; color:${c.text}; -webkit-font-smoothing:antialiased; overflow-x:hidden; }
    .container { max-width:1200px; margin:0 auto; padding:0 24px; }
    
    /* Global Animations */
    @keyframes fadeUp {
      from { opacity: 0; transform: translateY(30px); }
      to { opacity: 1; transform: translateY(0); }
    }
    @keyframes zoomIn {
      from { opacity: 0; transform: scale(0.95); }
      to { opacity: 1; transform: scale(1); }
    }
    @keyframes slideInLeft {
      from { opacity: 0; transform: translateX(-40px); }
      to { opacity: 1; transform: translateX(0); }
    }
    @keyframes slideInRight {
      from { opacity: 0; transform: translateX(40px); }
      to { opacity: 1; transform: translateX(0); }
    }
    
    .fade-up { animation: fadeUp 0.8s cubic-bezier(0.2, 0.8, 0.2, 1) forwards; opacity: 0; }
    .zoom-in { animation: zoomIn 0.8s cubic-bezier(0.2, 0.8, 0.2, 1) forwards; opacity: 0; }
    .slide-in-left { animation: slideInLeft 0.8s cubic-bezier(0.2, 0.8, 0.2, 1) forwards; opacity: 0; }
    .slide-in-right { animation: slideInRight 0.8s cubic-bezier(0.2, 0.8, 0.2, 1) forwards; opacity: 0; }
    
    .delay-1 { animation-delay: 0.1s; }
    .delay-2 { animation-delay: 0.2s; }
    .delay-3 { animation-delay: 0.3s; }

    /* Nav */
    nav { position:sticky; top:0; z-index:100; background:${c.navBg}; backdrop-filter:blur(12px); border-bottom:1px solid ${c.border}; }
    .nav-inner { display:flex; justify-content:space-between; align-items:center; height:80px; }
    .logo { font-family:'Outfit',sans-serif; font-size:24px; font-weight:800; background:-webkit-linear-gradient(0deg, ${c.text}, ${c.accent}); -webkit-background-clip:text; -webkit-text-fill-color:transparent; }
    .nav-links { display:flex; gap:32px; align-items:center; }
    .nav-link { background:none; border:none; color:${c.muted}; font-family:inherit; font-size:15px; font-weight:500; cursor:pointer; transition:color 0.2s; }
    .nav-link:hover, .nav-link.active { color:${c.accent}; }
    
    /* Buttons */
    .cta-btn { background:${c.accent}; color:#fff; padding:12px 28px; border-radius:12px; border:none; font-size:15px; font-weight:600; cursor:pointer; transition:all 0.2s; box-shadow:0 4px 12px ${c.accent}40; display:inline-block; text-decoration:none; }
    .cta-btn:hover { background:${c.accentHover}; transform:translateY(-2px); box-shadow:0 8px 20px ${c.accent}60; }
    .cta-outline { border:1px solid ${c.border}; background:transparent; color:${c.text}; padding:12px 28px; border-radius:12px; font-size:15px; font-weight:600; cursor:pointer; transition:all 0.2s; }
    .cta-outline:hover { border-color:${c.accent}; color:${c.accent}; background:${c.cardBg}; transform:translateY(-2px); }
    .pulse-hover:hover { animation: pulse 1s infinite; }
    @keyframes pulse { 0% { transform: scale(1); } 50% { transform: scale(1.05); } 100% { transform: scale(1); } }

    /* Hero */
    .hero { text-align:center; padding:120px 24px 100px; position:relative; overflow:hidden; display:flex; flex-direction:column; align-items:center; justify-content:center; min-height:80vh; }
    .hero.has-bg { color:#fff; }
    .hero-bg { position:absolute; inset:0; background-size:cover; background-position:center; z-index:0; transition: transform 10s ease; }
    .hero:hover .hero-bg { transform: scale(1.05); }
    .hero-overlay { position:absolute; inset:0; background:linear-gradient(to bottom, ${c.bg}d0, ${c.bg}ff); z-index:1; backdrop-filter:blur(4px); }
    .hero-content { position:relative; z-index:2; max-width:800px; }
    .hero h1 { font-family:'Outfit',sans-serif; font-size:clamp(40px,6vw,72px); font-weight:800; margin-bottom:24px; line-height:1.1; letter-spacing:-0.02em; }
    .hero p { color:${c.muted}; font-size:clamp(18px,2vw,22px); margin:0 auto 40px; line-height:1.6; max-width:600px; }
    .hero .cta-group { display:flex; gap:16px; justify-content:center; flex-wrap:wrap; }

    /* Hero Split Layout */
    .hero-split { flex-direction: row; text-align: left; max-width: 1200px; margin: 0 auto; gap: 48px; min-height: 70vh; padding: 120px 24px 80px; align-items: center; }
    .flex-row-reverse { flex-direction: row-reverse; }
    .hero-split-content { flex: 1; }
    .hero-split-content .cta-group { justify-content: flex-start; }
    .hero-split-content p { margin-left: 0; }
    .hero-split-image { flex: 1; position: relative; }
    .hero-split-image img { width: 100%; height: auto; border-radius: 24px; box-shadow: 0 20px 40px rgba(0,0,0,0.3); border: 1px solid ${c.border}; }

    /* Sections */
    .section { padding:100px 24px; }
    .bg-alt { background:${c.cardBg}; }
    .section-title { font-family:'Outfit',sans-serif; font-size:36px; font-weight:800; margin-bottom:16px; text-align:center; letter-spacing:-0.01em; }
    .section-title.text-left { text-align: left; }
    .section-desc { color:${c.muted}; text-align:center; max-width:600px; margin:0 auto 48px; font-size:18px; line-height:1.6; }
    .section-desc.text-left { text-align: left; margin-left: 0; }
    .section-img { width:100%; max-width:900px; height:auto; max-height:500px; object-fit:cover; border-radius:24px; margin:0 auto 48px; display:block; border:1px solid ${c.border}; box-shadow:0 20px 40px rgba(0,0,0,0.2); }

    /* Side-by-Side Layout */
    .side-by-side { display: flex; align-items: center; gap: 48px; }
    .side-content { flex: 1; }
    .side-image { flex: 1; }
    .side-image img { width: 100%; border-radius: 24px; box-shadow: 0 20px 40px rgba(0,0,0,0.2); border: 1px solid ${c.border}; }

    /* Cards */
    .grid { display:grid; grid-template-columns:repeat(auto-fit,minmax(320px,1fr)); gap:24px; max-width:1200px; margin:0 auto; }
    .list-layout { display: flex; flex-direction: column; gap: 24px; max-width: 800px; margin: 0 auto; }
    .list-layout .card { display: flex; gap: 32px; align-items: center; text-align: left; }
    .list-layout .card-img { width: 200px; height: 150px; margin-bottom: 0; }
    
    .card { background:${c.cardBg}; border:1px solid ${c.border}; border-radius:24px; padding:32px; transition:all 0.4s cubic-bezier(0.4, 0, 0.2, 1); backdrop-filter:blur(10px); }
    .card:hover { transform:translateY(-8px); border-color:${c.accent}; box-shadow:0 20px 40px rgba(0,0,0,0.15); }
    .card-img { width:100%; height:200px; object-fit:cover; border-radius:12px; margin-bottom:24px; transition: transform 0.4s; }
    .card:hover .card-img { transform: scale(1.02); }
    .card h3 { font-family:'Outfit',sans-serif; font-size:22px; font-weight:700; margin-bottom:12px; }
    .card p { color:${c.muted}; font-size:16px; line-height:1.6; }

    /* FAQ */
    .faq-item { background:${c.cardBg}; border:1px solid ${c.border}; border-radius:16px; padding:20px 24px; margin-bottom:16px; transition:all 0.3s; backdrop-filter:blur(10px); }
    .faq-item:hover { border-color:${c.accentHover}; transform: translateX(4px); }
    .faq-item summary { font-family:'Outfit',sans-serif; font-weight:600; font-size:18px; cursor:pointer; list-style:none; }
    .faq-item summary::-webkit-details-marker { display:none; }
    .faq-item p { color:${c.muted}; font-size:16px; margin-top:12px; line-height:1.6; padding-top:12px; border-top:1px solid ${c.border}; animation: fadeUp 0.3s ease; }

    /* Contact */
    .contact-section { text-align:center; }
    .contact-card { background:${c.cardBg}; border:1px solid ${c.border}; border-radius:24px; padding:64px 48px; max-width:600px; margin:0 auto; backdrop-filter:blur(10px); transition: border-color 0.3s; }
    .contact-card:hover { border-color: ${c.accent}; box-shadow: 0 0 40px ${c.accent}20; }

    /* Footer */
    footer { border-top:1px solid ${c.border}; padding:48px 24px; text-align:center; color:${c.muted}; font-size:14px; background:${c.navBg}; }

    /* Responsive */
    @media(max-width:768px) {
      .nav-links { display:none; }
      .hero h1 { font-size:40px; }
      .hero-split { flex-direction: column !important; text-align: center; padding-top: 80px; }
      .hero-split-content .cta-group { justify-content: center; }
      .side-by-side { flex-direction: column; text-align: center; }
      .section-title.text-left, .section-desc.text-left { text-align: center; }
      .list-layout .card { flex-direction: column; text-align: center; }
      .list-layout .card-img { width: 100%; height: 200px; margin-bottom: 24px; }
      .section { padding:60px 24px; }
      .grid { grid-template-columns:1fr; }
    }
  </style>
</head>
<body>
  <nav>
    <div class="container nav-inner">
      <div class="logo">${esc(siteMap.navbar.logo || 'Brand')}</div>
      <div class="nav-links">
        ${navLinks}
        ${siteMap.navbar.cta ? `<button class="cta-btn" onclick="navigate('Contact')">${esc(siteMap.navbar.cta)}</button>` : ''}
      </div>
    </div>
  </nav>

  <main id="app-root">
    ${pagesHtml}
  </main>

  <footer>
    <div class="container">
      <p>${esc(siteMap.footer.copyright || '© ' + new Date().getFullYear())}</p>
    </div>
  </footer>

  <script>
    function navigate(pageName) {
      const pages = document.querySelectorAll('.page');
      let found = false;
      pages.forEach(page => {
        if (page.id === 'page-' + pageName) {
          page.style.display = 'block';
          found = true;
          // Trigger animations
          const animatedEls = page.querySelectorAll('.fade-up, .zoom-in, .slide-in-left, .slide-in-right');
          animatedEls.forEach(el => {
            el.style.animation = 'none';
            el.offsetHeight; /* trigger reflow */
            el.style.animation = null; 
          });
        } else {
          page.style.display = 'none';
        }
      });
      
      // Update nav active states
      document.querySelectorAll('.nav-link').forEach(link => {
        if(link.innerText === pageName) link.classList.add('active');
        else link.classList.remove('active');
      });

      // Fallback to first page if not found
      if(!found && pages.length > 0) {
        pages[0].style.display = 'block';
      }
      
      window.scrollTo(0,0);
    }

    // Initialize first page
    const firstPage = '${esc(siteMap.pages[0] || 'Home')}';
    navigate(firstPage);
  </script>
</body>
</html>`;
}
