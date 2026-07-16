import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useInView, useScroll, useTransform } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import i18n from './i18n';
import LanguageSelector from './components/LanguageSelector';
import './App.css';

type Category = 'all' | 'tech' | 'digital' | 'marketing';

type Service = {
  id: number;
  titleKey: string;
  category: Exclude<Category, 'all'>;
  descKey: string;
};

type Stat = {
  value: number;
  suffix?: string;
  labelKey: string;
  noteKey: string;
};

const services: Service[] = [
  { id: 1, titleKey: 'expertises.services.1.title', category: 'tech', descKey: 'expertises.services.1.description' },
  { id: 2, titleKey: 'expertises.services.2.title', category: 'tech', descKey: 'expertises.services.2.description' },
  { id: 3, titleKey: 'expertises.services.3.title', category: 'tech', descKey: 'expertises.services.3.description' },
  { id: 4, titleKey: 'expertises.services.4.title', category: 'digital', descKey: 'expertises.services.4.description' },
  { id: 5, titleKey: 'expertises.services.5.title', category: 'digital', descKey: 'expertises.services.5.description' },
  { id: 6, titleKey: 'expertises.services.6.title', category: 'digital', descKey: 'expertises.services.6.description' },
  { id: 7, titleKey: 'expertises.services.7.title', category: 'marketing', descKey: 'expertises.services.7.description' },
  { id: 8, titleKey: 'expertises.services.8.title', category: 'marketing', descKey: 'expertises.services.8.description' },
  { id: 9, titleKey: 'expertises.services.9.title', category: 'marketing', descKey: 'expertises.services.9.description' },
  { id: 10, titleKey: 'expertises.services.10.title', category: 'marketing', descKey: 'expertises.services.10.description' },
  { id: 11, titleKey: 'expertises.services.11.title', category: 'marketing', descKey: 'expertises.services.11.description' },
  { id: 12, titleKey: 'expertises.services.12.title', category: 'digital', descKey: 'expertises.services.12.description' },
];

const PHONE_NUMBER = import.meta.env.VITE_PHONE_NUMBER || '+212633328771';
const GOOGLE_SHEET_URL = import.meta.env.VITE_GOOGLE_SHEET_URL || '';

const categoryIds: { id: Category; key: string }[] = [
  { id: 'all', key: 'expertises.all' },
  { id: 'tech', key: 'IA & Data' },
  { id: 'digital', key: 'Digital' },
  { id: 'marketing', key: 'Marketing' },
];

const statsData: Stat[] = [
  { value: 120, suffix: '+', labelKey: 'stats.items.0.label', noteKey: 'stats.items.0.note' },
  { value: 18, suffix: '+', labelKey: 'stats.items.1.label', noteKey: 'stats.items.1.note' },
  { value: 96, suffix: '%', labelKey: 'stats.items.2.label', noteKey: 'stats.items.2.note' },
  { value: 24, suffix: '/7', labelKey: 'stats.items.3.label', noteKey: 'stats.items.3.note' },
];

function CountUp({ value, suffix = '' }: { value: number; suffix?: string }) {
  const [displayValue, setDisplayValue] = useState(0);
  const ref = useRef<HTMLSpanElement | null>(null);
  const isInView = useInView(ref, { once: true, margin: '-80px' });

  useEffect(() => {
    if (!isInView) return;
    let frame = 0;
    const totalFrames = 90;
    const step = value / totalFrames;
    const timer = window.setInterval(() => {
      frame += 1;
      if (frame >= totalFrames) {
        setDisplayValue(value);
        clearInterval(timer);
      } else {
        setDisplayValue(Math.round(step * frame));
      }
    }, 1000 / 60);
    return () => clearInterval(timer);
  }, [isInView, value]);

  return (
    <span ref={ref}>
      {displayValue}
      {suffix}
    </span>
  );
}

function App() {
  const { t } = useTranslation();
  const [activeCategory, setActiveCategory] = useState<Category>('all');
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [typedText, setTypedText] = useState('');
  const [currentTextIndex, setCurrentTextIndex] = useState(0);
  const [isDeleting, setIsDeleting] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { scrollYProgress } = useScroll();
  const heroParallax = useTransform(scrollYProgress, [0, 0.2], [0, 80]);

  const [formData, setFormData] = useState({ nom: '', entreprise: '', email: '', telephone: '', message: '' });
  const [formStatus, setFormStatus] = useState<'idle' | 'sending' | 'success' | 'error'>('idle');

  const typingTexts: string[] = t('typingTexts', { returnObjects: true }) as string[];

  useEffect(() => {
    const lang = i18n.language || 'en';
    document.documentElement.lang = lang;
    document.title = lang === 'fr'
      ? 'MarocSphere Intelligent - LLC — Intelligence artificielle · conseil digital · performance'
      : 'MarocSphere Intelligent - LLC — AI & Digital Consulting Studio | Marrakech, Morocco';
  }, [i18n.language]);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const currentText = typingTexts[currentTextIndex] || '';
    const speed = isDeleting ? 30 : 62;

    const timeout = window.setTimeout(() => {
      if (!isDeleting && typedText === currentText) {
        window.setTimeout(() => setIsDeleting(true), 1200);
      } else if (isDeleting && typedText === '') {
        setIsDeleting(false);
        setCurrentTextIndex((prev) => (prev + 1) % typingTexts.length);
      } else {
        setTypedText(
          isDeleting
            ? currentText.slice(0, typedText.length - 1)
            : currentText.slice(0, typedText.length + 1)
        );
      }
    }, speed);

    return () => window.clearTimeout(timeout);
  }, [typedText, isDeleting, currentTextIndex, typingTexts]);

  const filteredServices = useMemo(() => {
    if (activeCategory === 'all') return services;
    return services.filter((service) => service.category === activeCategory);
  }, [activeCategory]);

  const navItems = [
    { label: t('nav.studio'), href: '#studio' },
    { label: t('nav.expertises'), href: '#expertises' },
    { label: t('nav.methode'), href: '#methode' },
    { label: t('nav.contact'), href: '#contact' },
  ];

  const waMessage = encodeURIComponent(t('whatsapp'));
  const waUrl = `https://wa.me/${PHONE_NUMBER.replace('+', '')}?text=${waMessage}`;

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormStatus('sending');
    try {
      await fetch(GOOGLE_SHEET_URL, {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      setFormStatus('success');
      setFormData({ nom: '', entreprise: '', email: '', telephone: '', message: '' });
      setTimeout(() => setFormStatus('idle'), 4000);
    } catch {
      setFormStatus('error');
      setTimeout(() => setFormStatus('idle'), 4000);
    }
  };

  return (
    <div className="app-shell">
      <div className="noise-overlay" />
      <motion.div className="scroll-progress" style={{ scaleX: scrollYProgress }} />

      <header className={`site-header ${scrolled ? 'is-scrolled' : ''}`}>
        <div className="container nav-inner">
          <a href="#top" className="wordmark" aria-label="MarocSphere Intelligence">
            <span className="wordmark-line1">MAROCSPHERE</span>
            <span className="wordmark-line2">INTELLIGENCE</span>
          </a>

          <nav className="desktop-nav">
            {navItems.map((item) => (
              <a key={item.label} href={item.href} className="nav-item">
                {item.label}
              </a>
            ))}
          </nav>

          <div className="nav-actions">
            <LanguageSelector />
            <a href="#contact" className="header-cta">
              {t('nav.cta')}
            </a>
          </div>

          <button
            className={`menu-toggle ${isMenuOpen ? 'active' : ''}`}
            onClick={() => setIsMenuOpen((prev) => !prev)}
            aria-label="Ouvrir le menu"
          >
            <span />
            <span />
            <span />
          </button>
        </div>

        <AnimatePresence>
          {isMenuOpen && (
            <motion.div
              className="mobile-menu"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
            >
              <div className="mobile-lang-row">
                <LanguageSelector />
              </div>
              {navItems.map((item) => (
                <a key={item.label} href={item.href} onClick={() => setIsMenuOpen(false)}>
                  {item.label}
                </a>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      <main>
        <section id="top" className="hero section-frame hero-stage">
          <div className="section-bg grid-bg" />
          <div className="section-gradient" />
          <div className="hero-orb hero-orb-a" />
          <div className="hero-orb hero-orb-b" />

          <div className="container hero-layout">
            <motion.div className="hero-copy" style={{ y: heroParallax }}>
              <motion.div className="hero-badge" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }}>
                <span className="badge-dot" />
                {t('hero.badge')}
              </motion.div>

              <motion.p className="hero-overline" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.08, duration: 0.7 }}>
                {t('hero.overline')}
              </motion.p>

              <motion.h1 className="hero-title" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.16, duration: 0.8 }}>
                {t('hero.titleLine1')}
                <br />
                <span>{t('hero.titleLine2')}</span>
              </motion.h1>

              <motion.div className="hero-typing" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.24, duration: 0.8 }}>
                <span className="typing-prefix">{t('hero.typingPrefix')}</span>
                <span className="typing-text">{typedText}</span>
                <span className="typing-cursor" />
              </motion.div>

              <motion.p className="hero-description" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.32, duration: 0.8 }}>
                {t('hero.description')}
              </motion.p>

              <motion.div className="hero-actions" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4, duration: 0.8 }}>
                <a href="#expertises" className="btn btn-primary-minimal">{t('hero.cta1')}</a>
                <a href="#contact" className="btn btn-secondary-minimal">{t('hero.cta2')}</a>
              </motion.div>
            </motion.div>

            <motion.aside className="hero-panel" initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.28, duration: 0.9 }}>
              <div className="hero-panel-label">{t('hero.panelLabel')}</div>
              <div className="hero-panel-metric">{t('hero.panelMetric')}</div>
              <p>{t('hero.panelDescription')}</p>
              <div className="hero-panel-lines">
                <span>{t('hero.panelLine1')}</span>
                <span>{t('hero.panelLine2')}</span>
                <span>{t('hero.panelLine3')}</span>
              </div>
            </motion.aside>
          </div>
        </section>

        <section id="studio" className="studio-strip section-frame">
          <div className="section-bg grid-bg" />
          <div className="section-gradient subtle" />
          <div className="container studio-grid">
            <motion.div className="studio-intro" initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
              <span className="section-label">{t('studio.label')}</span>
              <h2>{t('studio.title')}</h2>
            </motion.div>

            <motion.div className="studio-points" initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.08 }}>
              <article>
                <span>01</span>
                <h3>{t('studio.point1Title')}</h3>
                <p>{t('studio.point1Desc')}</p>
              </article>
              <article>
                <span>02</span>
                <h3>{t('studio.point2Title')}</h3>
                <p>{t('studio.point2Desc')}</p>
              </article>
              <article>
                <span>03</span>
                <h3>{t('studio.point3Title')}</h3>
                <p>{t('studio.point3Desc')}</p>
              </article>
            </motion.div>
          </div>
        </section>

        <section id="expertises" className="services section-frame">
          <div className="section-bg grid-bg" />
          <div className="section-gradient subtle" />

          <div className="container">
            <motion.div className="section-heading split-heading" initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
              <div>
                <span className="section-label">{t('expertises.label')}</span>
                <h2>{t('expertises.title')}</h2>
              </div>
              <p>{t('expertises.description')}</p>
            </motion.div>

            <div className="filter-row">
              {categoryIds.map((category) => (
                <button
                  key={category.id}
                  className={`filter-chip ${activeCategory === category.id ? 'active' : ''}`}
                  onClick={() => setActiveCategory(category.id)}
                >
                  {category.id === 'all' ? t(category.key) : category.key}
                </button>
              ))}
            </div>

            <motion.div layout className="services-grid-clean">
              <AnimatePresence mode="popLayout">
                {filteredServices.map((service, index) => (
                  <motion.article
                    layout
                    key={service.id}
                    className="service-card-clean"
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: index * 0.03, duration: 0.45 }}
                    whileHover={{ y: -6 }}
                  >
                    <div className="service-topline">
                      <span className="service-index">{String(service.id).padStart(2, '0')}</span>
                      <span className="service-category">{service.category}</span>
                    </div>
                    <h3>{t(service.titleKey)}</h3>
                    <p>{t(service.descKey)}</p>
                  </motion.article>
                ))}
              </AnimatePresence>
            </motion.div>
          </div>
        </section>

        <section className="stats section-frame">
          <div className="section-bg grid-bg" />
          <div className="section-gradient subtle" />
          <div className="container">
            <motion.div className="section-heading section-heading-compact" initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
              <span className="section-label">{t('stats.label')}</span>
              <h2>{t('stats.title')}</h2>
            </motion.div>

            <div className="stats-grid-clean">
              {statsData.map((stat, index) => (
                <motion.article
                  key={stat.labelKey}
                  className="stat-block"
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.06 }}
                >
                  <div className="stat-number"><CountUp value={stat.value} suffix={stat.suffix} /></div>
                  <div className="stat-label">{t(stat.labelKey)}</div>
                  <p>{t(stat.noteKey)}</p>
                </motion.article>
              ))}
            </div>
          </div>
        </section>

        <section id="methode" className="approach section-frame">
          <div className="section-bg grid-bg" />
          <div className="section-gradient" />

          <div className="container approach-layout refined">
            <motion.div className="approach-copy" initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
              <span className="section-label">{t('method.label')}</span>
              <h2>{t('method.title')}</h2>
              <p>{t('method.description')}</p>

              <div className="method-list">
                <article>
                  <span>01</span>
                  <div>
                    <h3>{t('method.step1Title')}</h3>
                    <p>{t('method.step1Desc')}</p>
                  </div>
                </article>
                <article>
                  <span>02</span>
                  <div>
                    <h3>{t('method.step2Title')}</h3>
                    <p>{t('method.step2Desc')}</p>
                  </div>
                </article>
                <article>
                  <span>03</span>
                  <div>
                    <h3>{t('method.step3Title')}</h3>
                    <p>{t('method.step3Desc')}</p>
                  </div>
                </article>
              </div>
            </motion.div>

            <div className="orbit-visual premium" aria-hidden="true">
              <div className="orbit-core">MS</div>
              <div className="orbit-ring orbit-ring-a" />
              <div className="orbit-ring orbit-ring-b" />
              <div className="orbit-ring orbit-ring-c" />
              <div className="orbit-ring orbit-ring-d" />
              <div className="orbit-node orbit-node-a">IA</div>
              <div className="orbit-node orbit-node-b">DATA</div>
              <div className="orbit-node orbit-node-c">DIGITAL</div>
              <div className="orbit-node orbit-node-d">SI</div>
              <div className="orbit-node orbit-node-e">MEDIA</div>
              <div className="orbit-node orbit-node-f">CRM</div>
            </div>
          </div>
        </section>

        <section id="contact" className="contact section-frame">
          <div className="section-bg grid-bg" />
          <div className="section-gradient subtle" />

          <div className="container contact-layout refined-contact">
            <motion.div className="contact-copy" initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
              <span className="section-label">{t('contact.label')}</span>
              <h2>{t('contact.title')}</h2>
              <p>{t('contact.description')}</p>
              <div className="contact-lines">
                <div>Marrakech</div>
              </div>
            </motion.div>

            <motion.form className="contact-form-minimal" onSubmit={handleFormSubmit} initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
              <div className="form-row">
                <input type="text" placeholder={t('contact.formName')} value={formData.nom} onChange={(e) => setFormData({ ...formData, nom: e.target.value })} required />
                <input type="text" placeholder={t('contact.formCompany')} value={formData.entreprise} onChange={(e) => setFormData({ ...formData, entreprise: e.target.value })} />
              </div>
              <div className="form-row">
                <input type="email" placeholder={t('contact.formEmail')} value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} required />
                <input type="tel" placeholder={t('contact.formPhone')} value={formData.telephone} onChange={(e) => setFormData({ ...formData, telephone: e.target.value })} />
              </div>
              <textarea rows={5} placeholder={t('contact.formMessage')} value={formData.message} onChange={(e) => setFormData({ ...formData, message: e.target.value })} required />
              <button type="submit" className="btn btn-primary-minimal" disabled={formStatus === 'sending'}>
                {formStatus === 'sending' ? '...' : formStatus === 'success' ? '✓ Envoyé' : formStatus === 'error' ? 'Erreur' : t('contact.formSubmit')}
              </button>
            </motion.form>
          </div>
        </section>
      </main>

      <a
        href={waUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="whatsapp-float"
        aria-label="Contactez-nous sur WhatsApp"
      >
        <svg viewBox="0 0 32 32" fill="currentColor" width="28" height="28">
          <path d="M16.004 0h-.008C7.174 0 0 7.176 0 16c0 3.5 1.132 6.744 3.058 9.378L1.054 31.29l6.118-1.97A15.907 15.907 0 0 0 16.004 32C24.826 32 32 24.822 32 16S24.826 0 16.004 0Zm9.318 22.594c-.39 1.096-1.932 2.012-3.16 2.276-.844.18-1.946.322-5.662-1.216-4.756-1.97-7.806-6.81-8.04-7.12-.226-.31-1.898-2.524-1.898-4.814 0-2.29 1.2-3.416 1.626-3.874.39-.42.946-.54 1.258-.54.31 0 .62.002.89.016.284.014.664-.106 1.036.79.39.938 1.332 3.24 1.448 3.478.116.238.194.514.038.824-.154.312-.23.506-.46.778-.23.272-.484.608-.69.816-.23.232-.47.482-.2.94.27.458 1.2 1.978 2.576 3.206 1.77 1.58 3.258 2.07 3.716 2.298.356.178.75.134 1.022-.2.344-.418.77-1.102 1.186-1.772.296-.472.668-.53 1.13-.36.468.17 2.958 1.392 3.464 1.642.506.25.844.376.966.588.124.212.124 1.226-.266 2.322Z"/>
        </svg>
      </a>
    </div>
  );
}

export default App;
