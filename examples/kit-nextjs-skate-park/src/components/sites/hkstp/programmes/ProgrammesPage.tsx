'use client';

import React, { useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowRight, ChevronLeft, ChevronRight, ChevronUp, Minus, Plus, Search } from 'lucide-react';
import './ProgrammesPage.css';

interface ProgrammeCard {
  id: string;
  title: string;
  image: string;
  alt: string;
  href: string;
}

interface ComparisonProgramme {
  id: string;
  title: string;
  description: string;
  fundingItems: { amount: string; note?: string }[];
  timeline: string;
  href: string;
}

interface PartnerItem {
  name: string;
  focus: string;
  image: string;
  alt: string;
  href: string;
}

interface EcosystemItem {
  id: string;
  navLabel: string;
  title: string;
  description: string;
  image: string;
  alt: string;
  href?: string;
}

const PROGRAMME_CARDS: ProgrammeCard[] = [
  {
    id: 'ideation',
    title: 'Ideation',
    image: '/sites/hkstp/media/programmes/programme1-500.jpg',
    alt: 'programme1-500',
    href: 'https://www.hkstp.org/en/programmes/ideation',
  },
  {
    id: 'incubation',
    title: 'Incubation and Incu-Bio',
    image: '/sites/hkstp/media/programmes/programme2-500.jpg',
    alt: 'programme2-500',
    href: 'https://www.hkstp.org/en/programmes/incubation',
  },
  {
    id: 'co-acceleration',
    title: 'Co-Acceleration',
    image: '/sites/hkstp/media/programmes/programme3-500.jpg',
    alt: 'programme3-500',
    href: 'https://www.hkstp.org/en/programmes/co-acceleration',
  },
  {
    id: 'elite',
    title: 'Elite',
    image: '/sites/hkstp/media/programmes/programme4-500.jpg',
    alt: 'programme4-500',
    href: 'https://www.hkstp.org/en/programmes/elite',
  },
];

const COMPARISON_COLUMNS: ComparisonProgramme[] = [
  {
    id: 'ideation',
    title: 'Ideation',
    description:
      'Designed to inspire the next generation of entrepreneurs in Hong Kong, our Ideation Programme is open to HKID holders aged 18+. You must have a ground-breaking idea proven through R&D and business planning. Funding, mentorship, co-working space, and startup support for a full year with Ideation.',
    fundingItems: [{ amount: 'Up to HKD 100,000' }],
    timeline: 'January, May and September',
    href: 'https://www.hkstp.org/en/programmes/ideation',
  },
  {
    id: 'incubation',
    title: 'Incubation and Incu-Bio',
    description:
      'Incubation supports startup product development & solution commercialisation in HK. Recognised as one of the leading incubators in Hong Kong, it’s open to general (three years) & BioTech (four years) startups (valuation of up to USD 5 million, more than two full-time employees & 50% technical staff). Access to our world-class R&D facilities, industry mentors & continuous guidance from your designated account manager.',
    fundingItems: [
      { amount: 'Up to HKD 1.29 million', note: '(General startups)' },
      { amount: 'Up to HKD 6 million', note: '(Incu-Bio)' },
    ],
    timeline: 'Year round',
    href: 'https://www.hkstp.org/en/programmes/incubation',
  },
  {
    id: 'co-acceleration',
    title: 'Co-Acceleration',
    description:
      "Our two-year programme propels tech startups in sectors like AI, intelligent connected systems, and sustainability. Partnering with industry-leading LPs, we provide up to HKD 15.6 million equity investment, R&D resources, and global market access. Startups (From Pre-A round to B round & 50% technical staff) gain direct industry collaboration to scale faster. Hong Kong's pioneer Public-Private Partnership (PPP) fund in I&T sector for startups targeting unicorn growth.",
    fundingItems: [{ amount: 'Up to HKD 15.6 million' }],
    timeline: 'By invitation only',
    href: 'https://www.hkstp.org/en/programmes/co-acceleration',
  },
  {
    id: 'elite',
    title: 'Elite',
    description:
      'Ready to become the next global tech giant? What sets our Elite programme apart from our other accelerators and incubators is that this exclusive invitation-only programme is for startups worldwide (business valuation of USD 50 - 100 million & at least 30 employees with 50% technical staff) waiting to take their product to the global stage. This three-year on-site programme is for startups with mature products and acts as an accelerator for those aiming for international success.',
    fundingItems: [{ amount: 'Up to HKD 21.5 million' }],
    timeline: 'By invitation only',
    href: 'https://www.hkstp.org/en/programmes/elite',
  },
];

const CO_INCUBATION_PARTNERS: PartnerItem[] = [
  {
    name: 'Amgen',
    focus: 'Ageing Disease',
    image: '/sites/hkstp/media/programmes/amgenlogo154154.png',
    alt: 'Amgenlogo154154',
    href: 'https://www.hkstp.org/en/programmes/incubation/incu-bio/hkstp-x-amgen-co-incubation-programme',
  },
  {
    name: 'Boehringer Ingelheim',
    focus: 'Infectious Disease and Immunology',
    image: '/sites/hkstp/media/programmes/boehringer_ingelheim_200x200.png',
    alt: 'boehringer_ingelheim_200x200',
    href: 'https://www.hkstp.org/en/programmes/incubation/incu-bio/hkstp-x-boehringer-ingelheim-venture-fund-co-incubation-programme',
  },
  {
    name: 'KingMed',
    focus: 'Diagnostics',
    image: '/sites/hkstp/media/programmes/kingmed-200x200.png',
    alt: 'kingmed-200x200',
    href: 'https://www.hkstp.org/en/programmes/incubation/incu-bio/hkstp-x-kingmed-co-incubation-programme',
  },
  {
    name: 'Merck',
    focus: 'Digital Health Solutions',
    image: '/sites/hkstp/media/programmes/merck-200x200.png',
    alt: 'merck-200x200',
    href: 'https://www.hkstp.org/en/programmes/incubation/incu-bio/hkstp-x-merck-co-incubation-programme',
  },
  {
    name: 'Roche',
    focus:
      'Oncology, Immunology, Neuroscience, Rare Diseases, Ophthalmology, Infectious Diseases, Screening and Monitoring Solutions',
    image: '/sites/hkstp/media/programmes/roche.png',
    alt: 'Roche',
    href: 'https://www.hkstp.org/en/programmes/incubation/incu-bio/hkstp-x-roche-co-incubation-programme',
  },
  {
    name: 'Shanghai Pharmaceuticals',
    focus: 'Autoimmune Diseases, Anti-Ageing, Gene and Cell Therapy, mRNA/siRNA',
    image: '/sites/hkstp/media/programmes/shanghai-200x200.png',
    alt: 'shanghai-200x200',
    href: 'https://www.hkstp.org/en/programmes/incubation/incu-bio/hkstp-x-shanghai-pharmaceuticals-co-incubation-programme',
  },
];

const ECOSYSTEM_ITEMS: EcosystemItem[] = [
  {
    id: 'ecosystem-programmes',
    navLabel: 'PROGRAMMES',
    title: 'Programmes',
    description:
      'From rough ideas to technical development to market deployment, our programmes are designed to specifically adapt to the needs of HK startups at every stage of growth, serving as incubators for innovative ideas in Hong Kong.',
    image: '/sites/hkstp/media/programmes/ict-coworking-4-500x500.jpg',
    alt: 'ICT Coworking-4-500x500',
  },
  {
    id: 'ecosystem-funding',
    navLabel: 'FUNDING',
    title: 'Funding',
    description:
      'Our priority is to provide the necessary funding to Hong Kong startups to maintain healthy cash flow for sustainable expansion. We help fast-track startups to get government-backed business funding and support, positioning us as key accelerators in the region.',
    image: '/sites/hkstp/media/programmes/2w-coworking-5-500x500.jpg',
    alt: '2W Coworking-5-500x500',
    href: 'https://www.hkstp.org/en/programmes/funding',
  },
  {
    id: 'ecosystem-mentorship',
    navLabel: 'MENTORSHIP',
    title: 'Mentorship',
    description:
      'Leveraging our decades of shared experience in building companies from scratch, our mentors provide invaluable strategic guidance to founders at all stages, making us a leading accelerator in Hong Kong.',
    image: '/sites/hkstp/media/programmes/hkstp_hkcrc-3-500x500.jpg',
    alt: 'HKSTP_HKCRC-3-500x500',
  },
  {
    id: 'ecosystem-alumni',
    navLabel: 'ALUMNI',
    title: 'Alumni',
    description:
      'Graduation is only the beginning of the journey. We foster a very close relationship with our students. Graduates enjoy the invaluable network, reunions & extended HKSTP value services, continuing the legacy of our startup incubation and accelerator programmes.',
    image: '/sites/hkstp/media/programmes/amc-19-500x500.jpg',
    alt: 'AMC-19-500x500',
    href: 'https://www.hkstp.org/en/programmes/alumni',
  },
];

export default function ProgrammesPage() {
  const [mobileCardIdx, setMobileCardIdx] = useState(0);
  const [openAccordionIdx, setOpenAccordionIdx] = useState<number | null>(0);
  const [activeEcoIdx, setActiveEcoIdx] = useState(0);
  const [mobileEcoIdx, setMobileEcoIdx] = useState(0);
  const [searchTerm, setSearchTerm] = useState('');
  const [showScrollTop, setShowScrollTop] = useState(false);

  const ecoRowRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const handleScroll = () => {
      setShowScrollTop(window.scrollY > 300);

      const viewportMid = window.innerHeight * 0.4;
      let currentIdx = 0;
      ecoRowRefs.current.forEach((el, idx) => {
        if (!el) return;
        const rect = el.getBoundingClientRect();
        if (rect.top <= viewportMid) {
          currentIdx = idx;
        }
      });
      setActiveEcoIdx(currentIdx);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchTerm.trim();
    const targetUrl = q
      ? `https://www.hkstp.org/en/search?keyword=${encodeURIComponent(q)}`
      : 'https://www.hkstp.org/en/search';
    window.open(targetUrl, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="hkstp-programmes-page">
      <main>
        {/* Section 1: Hero Banner & Anchor Subnav */}
        <section className="hkstp-hero" aria-label="Programmes hero">
          <div className="hkstp-hero-inner">
            <div className="hkstp-hero-media">
              <video
                className="hkstp-hero-video"
                src="/sites/hkstp/media/programmes/programmes.mp4"
                autoPlay
                loop
                muted
                playsInline
                aria-hidden="true"
              />
            </div>

            <div className="hkstp-hero-content">
              <h1 className="hkstp-hero-title">Programmes</h1>
              <p className="hkstp-hero-desc">
                Transform your mindset from thinker to entrepreneur. Discover how HKSTP’s programmes
                empower startups and tech ventures in Hong Kong to scale from ideation and research
                to achieving impactful outcomes.
              </p>

              <nav className="hkstp-hero-anchors" aria-label="Page sections">
                <a
                  href="#our-programmes"
                  onClick={(e) => {
                    e.preventDefault();
                    scrollToSection('our-programmes');
                  }}
                  className="hkstp-anchor-link"
                >
                  <span className="hkstp-anchor-num">01</span>
                  <span className="hkstp-anchor-text">Our Programmes</span>
                  <ArrowDown className="hkstp-anchor-icon" size={16} strokeWidth={2.2} />
                </a>
                <a
                  href="#co-incubation"
                  onClick={(e) => {
                    e.preventDefault();
                    scrollToSection('co-incubation');
                  }}
                  className="hkstp-anchor-link"
                >
                  <span className="hkstp-anchor-num">02</span>
                  <span className="hkstp-anchor-text">Co-Incubation</span>
                  <ArrowDown className="hkstp-anchor-icon" size={16} strokeWidth={2.2} />
                </a>
                <a
                  href="#our-ecosystem"
                  onClick={(e) => {
                    e.preventDefault();
                    scrollToSection('our-ecosystem');
                  }}
                  className="hkstp-anchor-link"
                >
                  <span className="hkstp-anchor-num">03</span>
                  <span className="hkstp-anchor-text">Our Ecosystem</span>
                  <ArrowDown className="hkstp-anchor-icon" size={16} strokeWidth={2.2} />
                </a>
              </nav>
            </div>
          </div>
        </section>

        {/* Section 2: Programme Quick-Cards Strip */}
        <section className="hkstp-cards-strip" aria-label="Programme overview cards">
          {/* Desktop 4-column grid */}
          <div className="hkstp-cards-grid">
            {PROGRAMME_CARDS.map((card) => (
              <article key={card.id} className="hkstp-quick-card">
                <h5 className="hkstp-quick-card-title">{card.title}</h5>
                <div className="hkstp-quick-card-media">
                  <img src={card.image} alt={card.alt} loading="lazy" />
                </div>
                <a
                  href={card.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hkstp-quick-card-footer"
                >
                  <span className="hkstp-learn-more-text">LEARN MORE</span>
                  <span className="hkstp-circle-arrow" aria-hidden="true">
                    <ArrowRight size={16} strokeWidth={2.2} />
                  </span>
                </a>
              </article>
            ))}
          </div>

          {/* Mobile 1-card carousel */}
          <div className="hkstp-cards-mobile-carousel">
            <article className="hkstp-quick-card">
              <h5 className="hkstp-quick-card-title">{PROGRAMME_CARDS[mobileCardIdx].title}</h5>
              <div className="hkstp-quick-card-media">
                <img
                  src={PROGRAMME_CARDS[mobileCardIdx].image}
                  alt={PROGRAMME_CARDS[mobileCardIdx].alt}
                />
              </div>
              <a
                href={PROGRAMME_CARDS[mobileCardIdx].href}
                target="_blank"
                rel="noopener noreferrer"
                className="hkstp-quick-card-footer"
              >
                <span className="hkstp-learn-more-text">LEARN MORE</span>
                <span className="hkstp-circle-arrow" aria-hidden="true">
                  <ArrowRight size={16} strokeWidth={2.2} />
                </span>
              </a>
            </article>

            <div className="hkstp-carousel-controls">
              <button
                type="button"
                className="hkstp-carousel-btn"
                aria-label="Previous programme"
                onClick={() =>
                  setMobileCardIdx((prev) =>
                    prev === 0 ? PROGRAMME_CARDS.length - 1 : prev - 1
                  )
                }
              >
                <ChevronLeft size={18} />
              </button>
              <button
                type="button"
                className="hkstp-carousel-btn"
                aria-label="Next programme"
                onClick={() =>
                  setMobileCardIdx((prev) =>
                    prev === PROGRAMME_CARDS.length - 1 ? 0 : prev + 1
                  )
                }
              >
                <ChevronRight size={18} />
              </button>
            </div>
          </div>
        </section>

        {/* Section 3: Our Programmes Comparison Table (Desktop) / Accordion (Mobile) */}
        <section id="our-programmes" className="hkstp-comparison-section">
          <div className="hkstp-comparison-inner">
            <h2 className="hkstp-section-heading">Our Programmes</h2>

            {/* Desktop 4-column comparison grid */}
            <div className="hkstp-comparison-grid">
              {COMPARISON_COLUMNS.map((col) => (
                <article key={col.id} className="hkstp-comp-col">
                  <div className="hkstp-comp-header">
                    <h5 className="hkstp-comp-title">{col.title}</h5>
                  </div>
                  <div className="hkstp-comp-desc-cell">
                    <p>{col.description}</p>
                  </div>
                  <div className="hkstp-comp-metric-cell">
                    <span className="hkstp-comp-label">Funding &amp; Support</span>
                    <div className="hkstp-comp-values">
                      {col.fundingItems.map((item, idx) => (
                        <h4 key={idx} className="hkstp-comp-funding">
                          <span className="hkstp-blue-highlight">{item.amount}</span>
                          {item.note && <span className="hkstp-funding-note"> {item.note}</span>}
                        </h4>
                      ))}
                    </div>
                  </div>
                  <div className="hkstp-comp-metric-cell hkstp-comp-metric-cell--last">
                    <span className="hkstp-comp-label">Application timeline</span>
                    <h4 className="hkstp-comp-timeline">{col.timeline}</h4>
                  </div>
                  <a
                    href={col.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hkstp-comp-cta"
                  >
                    <span className="hkstp-comp-cta-circle" aria-hidden="true">
                      <ArrowRight size={14} strokeWidth={2.4} />
                    </span>
                    <span>LEARN MORE</span>
                  </a>
                </article>
              ))}
            </div>

            {/* Mobile Accordion */}
            <div className="hkstp-comparison-accordion">
              {COMPARISON_COLUMNS.map((col, idx) => {
                const isOpen = openAccordionIdx === idx;
                return (
                  <div key={col.id} className="hkstp-accordion-item">
                    <button
                      type="button"
                      className="hkstp-accordion-trigger"
                      aria-expanded={isOpen}
                      onClick={() => setOpenAccordionIdx(isOpen ? null : idx)}
                    >
                      <span>{col.title}</span>
                      {isOpen ? <Minus size={18} /> : <Plus size={18} />}
                    </button>
                    {isOpen && (
                      <div className="hkstp-accordion-panel">
                        <p className="hkstp-accordion-desc">{col.description}</p>
                        <div className="hkstp-comp-metric-cell">
                          <span className="hkstp-comp-label">Funding &amp; Support</span>
                          <div className="hkstp-comp-values">
                            {col.fundingItems.map((item, fIdx) => (
                              <h4 key={fIdx} className="hkstp-comp-funding">
                                <span className="hkstp-blue-highlight">{item.amount}</span>
                                {item.note && (
                                  <span className="hkstp-funding-note"> {item.note}</span>
                                )}
                              </h4>
                            ))}
                          </div>
                        </div>
                        <div className="hkstp-comp-metric-cell hkstp-comp-metric-cell--last">
                          <span className="hkstp-comp-label">Application timeline</span>
                          <h4 className="hkstp-comp-timeline">{col.timeline}</h4>
                        </div>
                        <a
                          href={col.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="hkstp-comp-cta"
                        >
                          <span className="hkstp-comp-cta-circle" aria-hidden="true">
                            <ArrowRight size={14} strokeWidth={2.4} />
                          </span>
                          <span>LEARN MORE</span>
                        </a>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Section 4: CO-INCUBATION PROGRAMMES */}
        <section id="co-incubation" className="hkstp-coincubation-section">
          <div className="hkstp-coincubation-inner">
            <div className="hkstp-coincubation-intro">
              <h2 className="hkstp-coincubation-title">CO-INCUBATION PROGRAMMES</h2>
              <div className="hkstp-coincubation-copy">
                <p>
                  Our community is built on collaboration with experts, ensuring that each of our
                  startups gets the best support from experts in the industry.
                </p>
                <p>
                  We partner with multinational biopharmaceutical companies to offer world-class
                  co-incubation programmes to leapfrog some of the most innovative BioTech startups
                  in Hong Kong.
                </p>
                <p>
                  Each with a particular biomedical focus area, the co-incubation programmes aim to
                  accelerate translational BioTech research by offering mentorship and coaching on
                  areas including commercialisation, manufacturing, connection with industry leaders
                  and investors, scaling-up, and marketing strategy.
                </p>
                <p>
                  Ready to take the next step with your biomedical startup? Join one of the
                  co-incubation programmes to supercharge your disruptive innovation today!
                </p>
              </div>
            </div>

            <div className="hkstp-partners-block">
              <p className="hkstp-partners-label">Our Co-Incubation Partners:</p>
              <div className="hkstp-partners-grid">
                {CO_INCUBATION_PARTNERS.map((partner) => (
                  <a
                    key={partner.name}
                    href={partner.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hkstp-partner-card"
                  >
                    <div className="hkstp-partner-circle">
                      <img src={partner.image} alt={partner.alt} loading="lazy" />
                    </div>
                    <span className="hkstp-partner-focus">{partner.focus}</span>
                  </a>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Section 5: Our Ecosystem */}
        <section id="our-ecosystem" className="hkstp-ecosystem-section">
          {/* Desktop 3-column layout */}
          <div className="hkstp-ecosystem-desktop">
            <aside className="hkstp-ecosystem-sidebar">
              <div className="hkstp-ecosystem-sidebar-sticky">
                <h2 className="hkstp-ecosystem-title">Our Ecosystem</h2>
                <p className="hkstp-ecosystem-intro">
                  From pre-seed to exit and turning your napkin sketch into a global brand - we
                  offer support to founders &amp; startups at every stage of their journey. Our
                  ecosystem is a one-stop shop with funding, R&amp;D, manufacturing hubs, mentoring
                  &amp; many other forms of support. All you need to bring forward are truly
                  groundbreaking ideas.
                </p>

                <ul className="hkstp-ecosystem-stepper" aria-label="Ecosystem stages">
                  {ECOSYSTEM_ITEMS.map((item, idx) => (
                    <li
                      key={item.id}
                      className={`hkstp-stepper-item ${activeEcoIdx === idx ? 'is-active' : ''}`}
                    >
                      <button
                        type="button"
                        className="hkstp-stepper-btn"
                        onClick={() => scrollToSection(item.id)}
                      >
                        <span className="hkstp-stepper-dot" aria-hidden="true" />
                        <span className="hkstp-stepper-label">{item.navLabel}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            </aside>

            <div className="hkstp-ecosystem-rows">
              {ECOSYSTEM_ITEMS.map((item, idx) => (
                <div
                  key={item.id}
                  id={item.id}
                  ref={(el) => {
                    ecoRowRefs.current[idx] = el;
                  }}
                  className="hkstp-ecosystem-row"
                >
                  <div className="hkstp-ecosystem-text-col">
                    <h3 className="hkstp-eco-row-title">{item.title}</h3>
                    <p className="hkstp-eco-row-desc">{item.description}</p>
                    {item.href && (
                      <a
                        href={item.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="hkstp-eco-row-cta"
                      >
                        <span className="hkstp-learn-more-text">LEARN MORE</span>
                        <span className="hkstp-circle-arrow" aria-hidden="true">
                          <ArrowRight size={16} strokeWidth={2.2} />
                        </span>
                      </a>
                    )}
                  </div>
                  <div className="hkstp-ecosystem-media-col">
                    <img src={item.image} alt={item.alt} loading="lazy" />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Mobile Banner + 4-slide carousel */}
          <div className="hkstp-ecosystem-mobile">
            <div className="hkstp-ecosystem-mobile-header">
              <h2 className="hkstp-ecosystem-title">Our Ecosystem</h2>
              <p className="hkstp-ecosystem-intro">
                From pre-seed to exit and turning your napkin sketch into a global brand - we offer
                support to founders &amp; startups at every stage of their journey. Our ecosystem is
                a one-stop shop with funding, R&amp;D, manufacturing hubs, mentoring &amp; many
                other forms of support. All you need to bring forward are truly groundbreaking
                ideas.
              </p>
            </div>

            <div className="hkstp-ecosystem-mobile-slide">
              <div className="hkstp-ecosystem-mobile-img">
                <img
                  src={ECOSYSTEM_ITEMS[mobileEcoIdx].image}
                  alt={ECOSYSTEM_ITEMS[mobileEcoIdx].alt}
                />
              </div>

              <div className="hkstp-ecosystem-dots" role="tablist" aria-label="Ecosystem slides">
                {ECOSYSTEM_ITEMS.map((item, idx) => (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-selected={mobileEcoIdx === idx}
                    aria-label={item.title}
                    className={`hkstp-dot-btn ${mobileEcoIdx === idx ? 'is-active' : ''}`}
                    onClick={() => setMobileEcoIdx(idx)}
                  />
                ))}
              </div>

              <div className="hkstp-ecosystem-mobile-card">
                <h3 className="hkstp-eco-row-title">{ECOSYSTEM_ITEMS[mobileEcoIdx].title}</h3>
                <p className="hkstp-eco-row-desc">{ECOSYSTEM_ITEMS[mobileEcoIdx].description}</p>
                {ECOSYSTEM_ITEMS[mobileEcoIdx].href && (
                  <a
                    href={ECOSYSTEM_ITEMS[mobileEcoIdx].href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hkstp-eco-row-cta"
                  >
                    <span className="hkstp-learn-more-text">LEARN MORE</span>
                    <span className="hkstp-circle-arrow" aria-hidden="true">
                      <ArrowRight size={16} strokeWidth={2.2} />
                    </span>
                  </a>
                )}
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Scroll to top button */}
      {showScrollTop && (
        <button
          type="button"
          className="hkstp-scroll-top"
          aria-label="Scroll to top"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        >
          <ChevronUp size={20} />
        </button>
      )}

      {/* Persistent Sticky Bottom Bar */}
      <div className="hkstp-sticky-bar" role="region" aria-label="Quick navigation and search">
        <form className="hkstp-sticky-search" onSubmit={handleSearchSubmit}>
          <input
            id="hkstp-sticky-search"
            name="keyword"
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search"
            aria-label="Search HKSTP"
          />
          <button type="submit" aria-label="Submit search">
            <Search size={16} />
          </button>
        </form>

        <div className="hkstp-sticky-breadcrumb">
          <a href="https://www.hkstp.org/en/" target="_blank" rel="noopener noreferrer">
            Hong Kong Science &amp; Technology Parks Corporation
          </a>
          <span> - Programmes</span>
        </div>

        <a
          href="https://www.hkstp.org/en/directory"
          target="_blank"
          rel="noopener noreferrer"
          className="hkstp-sticky-cta"
        >
          <ArrowRight size={15} strokeWidth={2.2} />
          <span>COMPANY DIRECTORY</span>
        </a>
      </div>
    </div>
  );
}

