import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowUpRight, Satellite, Droplets, Sprout, Mountain,
  Layers3, Map, Microscope, Globe2, ShieldCheck, Database,
  FileText, ArrowLeft
} from 'lucide-react';
import './OfokPage.css';

const EMAIL = 'osamahosnymahmoud@gmail.com';

export default function OfokPage() {
  const [lang, setLang] = useState('EN');
  const ar = lang === 'AR';

  useEffect(() => {
    document.title = ar
      ? 'OFOK | استخبارات رصد الأرض — OWJ AL-AREEM'
      : 'OFOK | Earth Observation Intelligence — OWJ AL-AREEM';
    const description = ar
      ? 'OFOK منصة للاستشعار عن بُعد وتحليل المؤشرات الجغرافية للمياه والزراعة والمعادن.'
      : 'OFOK is an Earth observation and geospatial intelligence platform for water, agriculture and mineral indicators.';
    let meta = document.querySelector('meta[name="description"]');
    if (!meta) {
      meta = document.createElement('meta');
      meta.name = 'description';
      document.head.appendChild(meta);
    }
    meta.content = description;
  }, [ar]);

  const modules = [
    {
      icon: Droplets, title: ar ? 'ذكاء المياه' : 'Water Intelligence',
      code: 'OFOK-WATER',
      description: ar
        ? 'تحليل المؤشرات الجغرافية المرتبطة بالمياه وإمكانات المياه الجوفية لدعم التقييم الأولي.'
        : 'Geospatial indicators supporting preliminary assessment of water resources and groundwater potential.',
      color: '#55B9E8', id: 'water'
    },
    {
      icon: Sprout, title: ar ? 'تحليل الأراضي الزراعية' : 'Agricultural Analysis',
      code: 'OFOK-AGRI',
      description: ar
        ? 'تقييم الأراضي الزراعية والغطاء النباتي والأنماط المكانية باستخدام بيانات الأقمار الصناعية.'
        : 'Satellite-based assessment of agricultural land, vegetation and spatial patterns.',
      color: '#7BCB8C', id: 'agriculture'
    },
    {
      icon: Mountain, title: ar ? 'المؤشرات المعدنية' : 'Mineral Indicators',
      code: 'OFOK-MIN',
      description: ar
        ? 'تحليل المؤشرات الجغرافية والطيفية الداعمة للاستكشاف المعدني الأولي.'
        : 'Geospatial and spectral indicators supporting preliminary mineral prospectivity assessment.',
      color: '#F0A05C', id: 'minerals'
    }
  ];

  const mailSubject = encodeURIComponent('OFOK project enquiry');
  const mailBody = encodeURIComponent('Hello OWJ AL-AREEM team,\n\nI would like to discuss an OFOK analysis project.\n\nArea of interest:\nCountry:\nAnalysis focus:\nExpected deliverables:\n\nRegards,');

  return (
    <div className="ofok-page" dir={ar ? 'rtl' : 'ltr'}>
      <header className="ofok-nav">
        <Link to="/" className="ofok-brand"><b>OWJ</b> AL-AREEM</Link>
        <nav className="ofok-nav-links">
          <a href="#modules">{ar ? 'مجالات التحليل' : 'Modules'}</a>
          <a href="#workflow">{ar ? 'آلية العمل' : 'Workflow'}</a>
          <a href="#contact">{ar ? 'تواصل' : 'Contact'}</a>
        </nav>
        <div className="ofok-nav-actions">
          <button className="ofok-lang" onClick={() => setLang(ar ? 'EN' : 'AR')}>{ar ? 'EN' : 'عربي'}</button>
          <Link className="back-home" to="/">{ar ? 'الرئيسية' : 'OWJ Home'} <ArrowLeft size={15} /></Link>
        </div>
      </header>

      <main>
        <section className="ofok-hero">
          <div className="ofok-hero-content">
            <span className="ofok-eyebrow">GEOSPATIAL INTELLIGENCE / EARTH OBSERVATION</span>
            <h1>OFOK<span className="ofok-period">.</span></h1>
            <h2>{ar ? 'انظر إلى ما وراء السطح.' : 'See Beyond the Surface.'}</h2>
            <p>{ar
              ? 'منصة استخبارات جغرافية لتحليل بيانات رصد الأرض والاستشعار عن بُعد واستخراج مؤشرات تساعد في فهم الموارد وخصائص الأراضي.'
              : 'An Earth observation and geospatial intelligence platform designed to analyze satellite data and derive indicators that help assess land characteristics and natural resources.'}</p>
            <div className="ofok-hero-actions">
              <a className="ofok-cta" href="#contact">{ar ? 'ناقش مشروعك' : 'Discuss a project'} <ArrowUpRight size={18} /></a>
              <a className="ofok-secondary" href="#modules">{ar ? 'استكشف الوحدات' : 'Explore modules'}</a>
            </div>
            <div className="ofok-hero-note"><span /> {ar ? 'مؤشرات داعمة للتقييم الأولي وليست بديلاً عن المسح الميداني.' : 'Decision-support indicators — not a substitute for field verification.'}</div>
          </div>
          <div className="ofok-hero-art" aria-hidden="true">
            <div className="ofok-earth-ring ring-a" />
            <div className="ofok-earth-ring ring-b" />
            <div className="ofok-earth-core"><Globe2 size={82} strokeWidth={0.8} /></div>
            <div className="ofok-satellite"><Satellite size={31} /></div>
            <span className="art-label label-top">EARTH OBSERVATION</span>
            <span className="art-label label-bottom">SPATIAL INTELLIGENCE</span>
          </div>
        </section>

        <section className="ofok-intro">
          <span className="ofok-eyebrow">01 / ABOUT OFOK</span>
          <div className="ofok-intro-grid">
            <h2>{ar ? 'تحويل بيانات الأرض إلى مؤشرات قابلة للفهم.' : 'Turning Earth Data into Meaningful Intelligence.'}</h2>
            <div>
              <p>{ar
                ? 'يستخدم OFOK بيانات رصد الأرض والاستشعار عن بُعد لدراسة الأنماط والمؤشرات الجغرافية، وتقديم مخرجات تساعد في التقييم الأولي ودعم اتخاذ القرار.'
                : 'OFOK uses Earth observation and remote sensing data to study spatial patterns and indicators, producing outputs that support preliminary assessment and informed decision-making.'}</p>
              <p className="ofok-caveat">{ar
                ? 'تعتمد دقة النتائج على جودة البيانات ومصدرها وتاريخها ودقة التحليل، وتحتاج القرارات التنفيذية إلى تحقق ميداني ومصادر مستقلة.'
                : 'Result quality depends on data source, date, resolution and analytical method. Operational decisions require field verification and independent evidence.'}</p>
            </div>
          </div>
        </section>

        <section className="ofok-modules" id="modules">
          <span className="ofok-eyebrow">02 / ANALYSIS MODULES</span>
          <h2>{ar ? 'مجالات التحليل' : 'Explore the Analysis Modules'}</h2>
          <p className="ofok-section-lead">{ar
            ? 'وحدات متخصصة يمكن مناقشة نطاق كل منها وفق المنطقة والبيانات المتاحة وهدف الدراسة.'
            : 'Specialized modules whose scope can be tailored to the area of interest, available data and study objectives.'}</p>
          <div className="ofok-module-grid">
            {modules.map((item) => {
              const Icon = item.icon;
              return (
                <article className="ofok-module" id={item.id} key={item.code}>
                  <div className="module-icon" style={{ '--module-color': item.color }}><Icon size={27} /></div>
                  <span>{item.code}</span>
                  <h3>{item.title}</h3>
                  <p>{item.description}</p>
                  <a href={`mailto:${EMAIL}?subject=${encodeURIComponent(item.code + ' enquiry')}`}>
                    {ar ? 'استفسر عن الوحدة' : 'Enquire about this module'} <ArrowUpRight size={16} />
                  </a>
                </article>
              );
            })}
          </div>
        </section>

        <section className="ofok-workflow" id="workflow">
          <span className="ofok-eyebrow">03 / ANALYTICAL WORKFLOW</span>
          <h2>{ar ? 'من البيانات إلى الرؤية.' : 'From Data to Insight.'}</h2>
          <div className="ofok-workflow-grid">
            <article><Database /><span>01</span><h3>{ar ? 'مصادر البيانات' : 'Data sources'}</h3><p>{ar ? 'تحديد منطقة الدراسة ومصادر بيانات رصد الأرض المناسبة.' : 'Define the area of interest and suitable Earth observation data sources.'}</p></article>
            <article><Microscope /><span>02</span><h3>{ar ? 'التحليل' : 'Analysis'}</h3><p>{ar ? 'معالجة البيانات ودراسة الأنماط والمؤشرات المكانية.' : 'Process data and examine spatial patterns and indicators.'}</p></article>
            <article><Map /><span>03</span><h3>{ar ? 'المخرجات' : 'Deliverables'}</h3><p>{ar ? 'خرائط ومؤشرات وملخصات فنية وفق نطاق المشروع.' : 'Maps, indicators and technical summaries scoped to the project.'}</p></article>
          </div>
        </section>

        <section className="ofok-deliverables">
          <div className="deliverables-icon"><FileText size={29} /></div>
          <div>
            <span className="ofok-eyebrow">PROJECT OUTPUTS</span>
            <h2>{ar ? 'مخرجات تتناسب مع هدف الدراسة.' : 'Outputs shaped around the study.'}</h2>
            <p>{ar
              ? 'يمكن أن تشمل المخرجات خرائط موضوعية، وطبقات مكانية، ومؤشرات تحليلية، وملخصاً فنياً يوضح المنهجية والقيود.'
              : 'Depending on scope, outputs may include thematic maps, spatial layers, analytical indicators and a technical summary documenting methodology and limitations.'}</p>
          </div>
          <ShieldCheck className="deliverables-shield" size={34} />
        </section>

        <section className="ofok-contact" id="contact">
          <span className="ofok-eyebrow">04 / START A PROJECT</span>
          <h2>{ar ? 'لديك منطقة تريد دراستها؟' : 'Have an Area You Want to Explore?'}</h2>
          <p>{ar
            ? 'أرسل تفاصيل أولية عن المنطقة وهدف التحليل، وسنناقش البيانات والنطاق والمخرجات الممكنة.'
            : 'Share a brief description of your area of interest and analysis objective. We can discuss data, scope and suitable deliverables.'}</p>
          <a className="ofok-cta" href={`mailto:${EMAIL}?subject=${mailSubject}&body=${mailBody}`}>
            {ar ? 'تواصل مع فريق OFOK' : 'Contact the OFOK Team'} <ArrowUpRight size={18} />
          </a>
          <small>{EMAIL}</small>
        </section>
      </main>

      <footer className="ofok-footer">
        <Link to="/" className="ofok-footer-brand">OWJ AL-AREEM</Link>
        <span>Intelligence for a Better World.</span>
        <span>OFOK / Earth Observation</span>
      </footer>
    </div>
  );
}