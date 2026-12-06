import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowUpRight, Cpu, Globe2, Menu, Satellite, Plane,
  ShieldCheck, X, Layers3, Compass, Sparkles, Coffee
} from 'lucide-react';
import { configured, supabase } from './lib/supabase.js';

const EMAIL = 'osamahosnymahmoud@gmail.com';

const fallbackCatalog = [
  {
    id: 'geo',
    code: 'GEO',
    name: 'Remote Sensing & Geospatial Intelligence',
    name_ar: 'الاستشعار عن بُعد والاستخبارات الجغرافية',
    services: [
      {
        service_code: 'OFOK',
        name: 'OFOK — Earth Observation',
        name_ar: 'أوفُق — رصد الأرض',
        short_description: 'An Earth observation platform for water, agricultural land and mineral indicators.',
        short_description_ar: 'منصة لرصد الأرض وتحليل مؤشرات المياه والأراضي الزراعية والمعادن.',
        status: 'pilot'
      },
      {
        service_code: 'OFOK-WATER',
        name: 'Water Intelligence',
        name_ar: 'ذكاء المياه',
        short_description: 'Geospatial indicators supporting preliminary water and groundwater potential assessment.',
        short_description_ar: 'مؤشرات جغرافية تدعم التقييم الأولي للمياه وإمكانات المياه الجوفية.',
        status: 'pilot'
      },
      {
        service_code: 'OFOK-AGRI',
        name: 'Agricultural Land Analysis',
        name_ar: 'تحليل الأراضي الزراعية',
        short_description: 'Satellite-based agricultural land and vegetation assessment.',
        short_description_ar: 'تقييم الأراضي الزراعية والغطاء النباتي باستخدام بيانات الأقمار الصناعية.',
        status: 'pilot'
      },
      {
        service_code: 'OFOK-MIN',
        name: 'Mineral Prospectivity Indicators',
        name_ar: 'مؤشرات الاستكشاف المعدني',
        short_description: 'Geospatial indicators supporting preliminary mineral exploration.',
        short_description_ar: 'مؤشرات جغرافية داعمة للاستكشاف المعدني الأولي.',
        status: 'pilot'
      }
    ]
  },
  {
    id: 'tour',
    code: 'TOUR',
    name: 'Tourism & Travel Services',
    name_ar: 'خدمات السياحة والسفر',
    services: [
      {
        service_code: 'TOUR-PLAN',
        name: 'Travel Planning & Holiday Packages',
        name_ar: 'تخطيط الرحلات والبرامج السياحية',
        short_description: 'Egypt tours, holiday packages and customized travel proposals.',
        short_description_ar: 'رحلات مصر والبرامج السياحية والعروض المصممة حسب الطلب.',
        status: 'active'
      }
    ]
  }
];

const categoryIcons = {
  GEO: Satellite,
  TOUR: Plane,
  COMP: Cpu,
  EDU: Globe2,
  SAT: Satellite
};

function usePageMeta(title, description) {
  useEffect(() => {
    document.title = title;
    let meta = document.querySelector('meta[name="description"]');
    if (!meta) {
      meta = document.createElement('meta');
      meta.name = 'description';
      document.head.appendChild(meta);
    }
    meta.content = description;
  }, [title, description]);
}

function ServiceCard({ service, ar }) {
  const isOfok = service.service_code === 'OFOK';
  const title = ar ? (service.name_ar || service.name) : service.name;
  const description = ar
    ? (service.short_description_ar || service.short_description)
    : service.short_description;

  const href = isOfok
    ? '/services/ofok'
    : `mailto:${EMAIL}?subject=${encodeURIComponent(`OWJ enquiry: ${service.name}`)}`;

  return (
    <article className="service-card">
      <div className="service-card-meta">
        <span>{service.service_code}</span>
        <span className={`status-pill status-${service.status || 'active'}`}>
          {service.status === 'pilot' ? (ar ? 'مرحلة تجريبية' : 'Pilot') : (ar ? 'نشط' : 'Active')}
        </span>
      </div>
      <h3>{title}</h3>
      <p>{description}</p>
      <a className="text-link" href={href}>
        {ar ? 'استكشف الخدمة' : 'Explore service'} <ArrowUpRight size={16} />
      </a>
    </article>
  );
}

function Header({ ar, setLanguage }) {
  const [menuOpen, setMenuOpen] = useState(false);
  return (
    <header className="site-header">
      <Link className="brand" to="/" aria-label="OWJ AL-AREEM home">
        <span className="brand-mark">OWJ</span>
        <span>AL-AREEM</span>
      </Link>
      <nav className={`main-nav ${menuOpen ? 'is-open' : ''}`}>
        <Link className="coffee-nav-link" to="/talkbridge" onClick={() => setMenuOpen(false)}>Coffee Shop</Link>
        <a href="#solutions" onClick={() => setMenuOpen(false)}>{ar ? 'الحلول' : 'Solutions'}</a>
        <a href="#about" onClick={() => setMenuOpen(false)}>{ar ? 'عن أوج' : 'About'}</a>
        <a href="#approach" onClick={() => setMenuOpen(false)}>{ar ? 'منهجيتنا' : 'Our approach'}</a>
        <a href="#contact" onClick={() => setMenuOpen(false)}>{ar ? 'تواصل' : 'Contact'}</a>
      </nav>
      <div className="header-actions">
        <button className="language-toggle" onClick={() => setLanguage(ar ? 'EN' : 'AR')} aria-label="Switch language">
          {ar ? 'EN' : 'عربي'}
        </button>
        <button className="mobile-menu" onClick={() => setMenuOpen(!menuOpen)} aria-label="Toggle menu">
          {menuOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>
    </header>
  );
}

export default function App() {
  const [language, setLanguage] = useState('EN');
  const [catalog, setCatalog] = useState(fallbackCatalog);
  const [connection, setConnection] = useState(configured ? 'CONNECTING' : 'PREVIEW');
  const [loadError, setLoadError] = useState('');
  const ar = language === 'AR';

  usePageMeta(
    'OWJ AL-AREEM | Intelligence for a Better World',
    ar
      ? 'أوج العريم — منصة للذكاء والهندسة والاستشعار عن بُعد وتطوير الحلول.'
      : 'OWJ AL-AREEM — intelligence, engineering and geospatial insight for a better world.'
  );

  useEffect(() => {
    let alive = true;
    async function loadCatalog() {
      if (!configured || !supabase) {
        setConnection('PREVIEW CATALOG');
        return;
      }
      try {
        const { data: categories, error: categoriesError } = await supabase
          .from('owj_portal_categories')
          .select('id, code, name, description, display_order')
          .eq('is_active', true)
          .order('display_order', { ascending: true });

        if (categoriesError) throw categoriesError;

        const { data: services, error: servicesError } = await supabase
          .from('owj_portal_services')
          .select('service_code, category_id, name, short_description, status, display_order')
          .eq('is_published', true)
          .order('display_order', { ascending: true });

        if (servicesError) throw servicesError;

        const mapped = (categories || [])
          .map((category) => ({
            ...category,
            services: (services || []).filter((service) => service.category_id === category.id)
          }))
          .filter((category) => category.services.length > 0);

        if (alive) {
          if (mapped.length) {
            setCatalog(mapped);
            setConnection('LIVE CATALOG');
            setLoadError('');
          } else {
            setConnection('LIVE CATALOG · EMPTY');
          }
        }
      } catch (error) {
        console.error('OWJ catalog load failed:', error);
        if (alive) {
          setConnection('PREVIEW MODE');
          setLoadError(ar
            ? 'تعذر تحميل الكتالوج المباشر. نعرض بيانات المعاينة المتاحة.'
            : 'The live catalog could not be loaded. Showing the available preview catalog.');
        }
      }
    }
    loadCatalog();
    return () => { alive = false; };
  }, [ar]);

  const categoryCount = useMemo(() => catalog.length, [catalog]);

  return (
    <div className="app-shell" dir={ar ? 'rtl' : 'ltr'}>
      <Header ar={ar} setLanguage={setLanguage} />
      <main>
        <section className="home-hero">
          <div className="hero-grid-glow" />
          <div className="hero-content">
            <span className="eyebrow"><span className="eyebrow-dot" /> INTELLIGENCE · ENGINEERING · DISCOVERY</span>
            <h1>{ar ? <>هندسة الذكاء<br /><em>لعالم أفضل.</em></> : <>Intelligence<br /><em>for a Better World.</em></>}</h1>
            <p>{ar
              ? 'نطوّر حلولاً تجمع بين الحوسبة المتقدمة واستخبارات الأرض والهندسة التطبيقية، لتحويل الأفكار المعقدة إلى أدوات نافعة.'
              : 'We develop solutions across intelligent computing, Earth intelligence and applied engineering — turning complex ideas into useful capabilities.'}</p>
            <div className="hero-actions">
              <a className="button-primary" href="#solutions">{ar ? 'استكشف الحلول' : 'Explore solutions'} <ArrowUpRight size={17} /></a>
              <a className="button-quiet" href="#about">{ar ? 'اكتشف أوج' : 'Discover OWJ'}</a>
            </div>
          </div>
          <div className="hero-visual" aria-hidden="true">
            <div className="visual-orbit orbit-one" />
            <div className="visual-orbit orbit-two" />
            <div className="visual-core"><span>OWJ</span><small>AL-AREEM</small></div>
            <div className="visual-node node-a"><Satellite size={19} /></div>
            <div className="visual-node node-b"><Cpu size={19} /></div>
            <div className="visual-node node-c"><Globe2 size={19} /></div>
            <div className="visual-caption">SYSTEMS · SIGNALS · INSIGHT</div>
          </div>
          <div className="hero-bottomline">
            <span>{ar ? 'منصة مستقلة للتقنية والاستخبارات التطبيقية' : 'INDEPENDENT TECHNOLOGY & APPLIED INTELLIGENCE PLATFORM'}</span>
            <span>01 / 04</span>
          </div>
        </section>

        <section className="intro-section section-wrap" id="about">
          <div className="section-index">{ar ? '01 — من نحن' : '01 — WHO WE ARE'}</div>
          <div className="intro-copy">
            <h2>{ar ? <>رؤية هندسية.<br /><em>ذكاء له هدف.</em></> : <>Engineering insight.<br /><em>Purposeful intelligence.</em></>}</h2>
            <p>{ar
              ? 'أوج العريم مساحة لتطوير وتقديم حلول في الحوسبة الذكية، وتحليل البيانات الجغرافية، والهندسة التطبيقية. نؤمن بأن قيمة التقنية تظهر في قدرتها على معالجة مشكلات حقيقية بوضوح ومسؤولية.'
              : 'OWJ AL-AREEM brings together intelligent computing, geospatial analysis and applied engineering. We believe technology matters when it addresses real problems with clarity, discipline and responsibility.'}</p>
          </div>
        </section>

        <section className="solutions-section section-wrap" id="solutions">
          <div className="section-heading">
            <div>
              <div className="section-index">{ar ? '02 — حلولنا' : '02 — OUR SOLUTIONS'}</div>
              <h2>{ar ? 'استكشف المنصة' : 'Explore the platform'}</h2>
            </div>
            <div className={`connection-state ${connection.includes('LIVE') ? 'is-live' : ''}`}>
              <span /> {connection}
            </div>
          </div>
          {loadError && <p className="catalog-notice">{loadError}</p>}
          {catalog.map((category) => {
            const Icon = categoryIcons[category.code] || Layers3;
            return (
              <div className="category-block" key={category.id || category.code}>
                <div className="category-heading">
                  <div className="category-icon"><Icon size={22} /></div>
                  <div>
                    <span>{category.code}</span>
                    <h3>{ar ? (category.name_ar || category.name) : category.name}</h3>
                  </div>
                </div>
                <div className="service-grid">
                  {category.services.map((service) => (
                    <ServiceCard key={service.service_code} service={service} ar={ar} />
                  ))}
                </div>
              </div>
            );
          })}
          <div className="category-block owj-coffee-shop-card" id="owj-coffee-shop-card">
            <div className="category-heading">
              <div className="category-icon"><Coffee size={22} /></div>
              <div>
                <span>OWJ DIGITAL EXPERIENCE</span>
                <h3>{ar ? 'مقهى أوج الرقمي' : 'OWJ AL-AREEM COFFEE SHOP'}</h3>
              </div>
            </div>
            <div className="service-grid">
              <article className="service-card">
                <div className="service-card-meta">
                  <span>TALKBRIDGE</span>
                  <span className="status-pill status-active">
                    {ar ? 'متاح' : 'Available'}
                  </span>
                </div>
                <h3>OWJ AL-AREEM COFFEE SHOP – TALKBRIDGE</h3>
                <p>
                  A place where languages meet and people connect.
                  Connect, chat and communicate across languages.
                </p>
                <Link className="text-link" to="/talkbridge">
                  {ar ? 'افتح المقهى الرقمي' : 'Open Coffee Shop'}
                  <ArrowUpRight size={16} />
                </Link>
              </article>
            </div>
          </div>
          <div className="catalog-footnote">{ar ? `${categoryCount} قطاعات ظاهرة في الكتالوج الحالي` : `${categoryCount} categories in the current catalog`}</div>
        </section>

        <section className="approach-section section-wrap" id="approach">
          <div className="section-index">{ar ? '03 — منهجيتنا' : '03 — OUR APPROACH'}</div>
          <h2>{ar ? <>نبني بعناية.<br /><em>ونصمم للأثر.</em></> : <>Built with care.<br /><em>Designed for impact.</em></>}</h2>
          <div className="approach-grid">
            <article><ShieldCheck /><h3>{ar ? 'المسؤولية أولاً' : 'Responsible by design'}</h3><p>{ar ? 'فصل واضح بين المعلومات العامة وبيانات العملاء والعمليات ذات الصلاحيات.' : 'Clear boundaries between public information, customer data and privileged operations.'}</p></article>
            <article><Cpu /><h3>{ar ? 'هندسة قبل الادعاء' : 'Engineering-led'}</h3><p>{ar ? 'حلول عملية تتشكل بالبحث والاختبار واحترام حدود التنفيذ الفعلية.' : 'Practical systems shaped by research, testing and real-world constraints.'}</p></article>
            <article><Globe2 /><h3>{ar ? 'تعاون عابر للحدود' : 'Open to collaboration'}</h3><p>{ar ? 'نرحب بالتعاون مع الشركاء والمؤسسات والفرق متعددة التخصصات.' : 'Working with partners, institutions and teams across markets and disciplines.'}</p></article>
          </div>
        </section>

        <section className="contact-section section-wrap" id="contact">
          <div className="section-index">{ar ? '04 — ابدأ محادثة' : '04 — START A CONVERSATION'}</div>
          <div className="contact-content">
            <div>
              <h2>{ar ? <>هل لديك تحدٍ<br />يستحق الحل؟</> : <>Have a challenge<br />worth solving?</>}</h2>
              <p>{ar ? 'أرسل لنا نبذة عن مشروعك أو مجال التعاون المقترح، ولنبدأ مناقشة عملية.' : 'Tell us what you are working on or how you would like to collaborate. Let’s start with a practical conversation.'}</p>
            </div>
            <a className="button-primary" href={`mailto:${EMAIL}?subject=${encodeURIComponent('OWJ AL-AREEM enquiry')}`}>
              {ar ? 'تواصل مع أوج' : 'Contact OWJ'} <ArrowUpRight size={17} />
            </a>
          </div>
        </section>
      </main>
      <footer className="site-footer">
        <Link className="brand footer-brand" to="/"><span className="brand-mark">OWJ</span><span>AL-AREEM</span></Link>
        <span>© {new Date().getFullYear()} OWJ AL-AREEM · Intelligence for a Better World</span>
        <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
      </footer>
    </div>
  );
}