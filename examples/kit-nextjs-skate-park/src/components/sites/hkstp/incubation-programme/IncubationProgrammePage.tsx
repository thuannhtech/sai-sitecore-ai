'use client';

import React, { useEffect, useState } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight, ChevronUp, Mail, Minus, Plus, Search } from 'lucide-react';
import './IncubationProgrammePage.css';

interface OfferingCard {
  id: string;
  title: string;
  icon: string;
  alt: string;
  description?: string;
  bullets?: string[];
}

interface FaqItem {
  id: string;
  question: string;
  answer: React.ReactNode;
}

const OVERVIEW_BENEFITS = [
  {
    icon: '/sites/hkstp/media/incubation-programme/icon-co-working-space-access-dark.png',
    text: 'Accompany you on your startup journey',
  },
  {
    icon: '/sites/hkstp/media/incubation-programme/icon-mentor-support-dark.png',
    text: 'Access world-class equipment, software and lab facilities',
  },
  {
    icon: '/sites/hkstp/media/incubation-programme/icon-grow-dark.png',
    text: 'Meet experienced mentors, industry experts, strategic partners and investors through our events',
  },
  {
    icon: '/sites/hkstp/media/incubation-programme/icon3-dark.png',
    text: 'Up to HKD 1.29 million to cover your technology and business development expenses',
  },
];

const OFFERING_CARDS: OfferingCard[] = [
  {
    id: 'account-management',
    title: 'Account Management',
    icon: '/sites/hkstp/media/incubation-programme/namepolicy-support-colourlight.png',
    alt: 'Account Management',
    description: 'A dedicated account manager to accompany you on your startup journey',
  },
  {
    id: 'technical-support',
    title: 'Technical Support',
    icon: '/sites/hkstp/media/incubation-programme/nametechnological-focus-colourlight.png',
    alt: 'Technical Support',
    bullets: [
      'Access world-class equipment, software and lab facilities supported by a dedicated team of engineers and experts.',
      'Partner with industry leaders such as Fujitsu, ASTRI and Rohde & Schwarz for your R&D needs.',
      'Unlock licensing/joint venture opportunities and library services to fast track your technical development.',
    ],
  },
  {
    id: 'business-support',
    title: 'Business Support',
    icon: '/sites/hkstp/media/incubation-programme/namedigital-membership-colourlight.png',
    alt: 'Business Support',
    bullets: [
      'Meet experienced mentors, industry experts, strategic partners and investors through our events.',
      'Build your team and scale your business through our value services platform which provides training, professional services and talent support.',
      'Gain market exposure through trade missions or exhibitions, product launches, press releases and media interviews.',
    ],
  },
  {
    id: 'financial-support',
    title: 'Financial Support',
    icon: '/sites/hkstp/media/incubation-programme/namefinancial-advisors-colourlight.png',
    alt: 'Financial Support',
    description:
      'Receive funding support of up to HK$1.29 million to cover your technology and business development expenses.',
  },
];

const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'q1',
    question: 'Q1. Is it necessary to work on-site as an HKSTP Incubatee?',
    answer: (
      <>
        <p>We know. We are a bit needy in our relationship.</p>
        <p>
          This is an on-site programme. As we love building relationships with our incubatees,
          meaning we have to meet each other more often.
        </p>
        <p>
          Chances are you don’t want to leave HKSTP once you understand the power of connections in
          your startup journey.
        </p>
        <p>P.S. We provide incubatees with a rental subsidy for our working premises.</p>
      </>
    ),
  },
  {
    id: 'q2',
    question: 'Q2. Any specific deadline for the Incubation application?',
    answer: (
      <>
        <p>The best time to apply was yesterday, and you have just missed it.</p>
        <p>
          But, whenever you are ready, we are too. The application can be done 24 hours a day, 7 days
          a week, 365 days… can someone just stop us?
        </p>
      </>
    ),
  },
  {
    id: 'q3',
    question: 'Q3. I only have one person in my team. Can you help me find other team members?',
    answer: (
      <>
        <p>We told you! Building your connections on-site is your superpower.</p>
        <p>
          Finding the right team for your startup can be done through your active participation in
          any networking events in our ecosystem, or one of our many talent nurturing programmes.
          (check them out{' '}
          <a
            href="https://www.hkstp.org/en/talent/early-career-and-internship"
            target="_blank"
            rel="noopener noreferrer"
          >
            here
          </a>
          ).
        </p>
      </>
    ),
  },
  {
    id: 'q4',
    question: 'Q4. Can I apply again if my application is rejected?',
    answer: (
      <p>
        We love people who see failure as a lesson learned. You can re-apply three months after
        getting your admission panel meeting (APM) results.
      </p>
    ),
  },
  {
    id: 'q5',
    question: 'Q5. I am an overseas company. How should I go about applying for the HKSTP Incubation Programme?',
    answer: (
      <>
        <p>Bonjour! Ni-hao! Hola!</p>
        <p>
          HKSTP Incubation Programme welcomes applications from around the world. But first thing
          first, you will need to get a Hong Kong business registration. The quickest way to get this
          done is to contact InvestHK, HKSAR Government’s foreign direct investment office. Contact CY
          Lu at <a href="mailto:cylu@investhk.gov.hk">cylu@investhk.gov.hk</a> or complete the form{' '}
          <a
            href="https://www.startmeup.hk/get-in-touch/"
            target="_blank"
            rel="noopener noreferrer"
          >
            here
          </a>
          .
        </p>
      </>
    ),
  },
];

export default function IncubationProgrammePage() {
  const [mobileOfferIdx, setMobileOfferIdx] = useState(0);
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);
  const [searchTerm, setSearchTerm] = useState('');
  const [showScrollTop, setShowScrollTop] = useState(false);

  useEffect(() => {
    const onScroll = () => setShowScrollTop(window.scrollY > 300);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchTerm.trim();
    const targetUrl = q
      ? `https://www.hkstp.org/en/search?keyword=${encodeURIComponent(q)}`
      : 'https://www.hkstp.org/en/search';
    window.open(targetUrl, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="hkstp-incu-page">
      <main>
        {/* Section 1: Hero Banner */}
        <section className="hkstp-incu-hero" aria-label="Incubation Programme hero">
          <div className="hkstp-incu-hero-inner">
            <div className="hkstp-incu-hero-content">
              <h1 className="hkstp-incu-hero-title">Incubation Programme</h1>
              <p className="hkstp-incu-hero-desc">
                HKSTP’s Incubation programme helps technology startups develop their first solutions
                from early stage technical builds, market exploration and business development. This
                3-year programme offers comprehensive services including funding and R&amp;D
                support, mentorship, investor matching and more.
              </p>
              <p className="hkstp-incu-hero-desc">
                We understand the challenges that tech startups face in creating a world-changing
                product. That’s why we will help you every step of the way and bring your dreams to
                life.
              </p>
            </div>
            <div className="hkstp-incu-hero-media">
              <img
                src="/sites/hkstp/media/incubation-programme/co-incubation1-921.jpg"
                alt="co-incubation1-921"
              />
            </div>
          </div>
        </section>

        {/* Section 2: Programme Overview (2-column split) */}
        <section className="hkstp-incu-overview" aria-label="Programme Overview">
          <div className="hkstp-incu-overview-inner">
            <div className="hkstp-incu-overview-left">
              <h3 className="hkstp-incu-overview-title">Programme Overview</h3>
              <p className="hkstp-incu-overview-copy">
                Through the programme, learn the fundamental skills you need to kickstart your
                business idea. We will provide all-round support for startups, from designing your
                business model to finding investment. We will guide you every step of the way,
                fine-tuning your ideas for technical development. We will also provide mentors for
                business advice and networking opportunities for you to connect, grow, and navigate
                your entrepreneurial journey.
              </p>
            </div>

            <div className="hkstp-incu-overview-right">
              <div className="hkstp-incu-dark-block">
                <h4 className="hkstp-incu-dark-heading">What Will Incubation Programme Give You?</h4>
                <ul className="hkstp-incu-benefits">
                  {OVERVIEW_BENEFITS.map((item, idx) => (
                    <li key={idx} className="hkstp-incu-benefit-item">
                      <img src={item.icon} alt="icon" className="hkstp-incu-benefit-icon" />
                      <span>{item.text}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="hkstp-incu-dark-divider" />

              <div className="hkstp-incu-dark-block">
                <h4 className="hkstp-incu-dark-heading">Is Incubation Programme Right For You?</h4>
                <ul className="hkstp-incu-criteria">
                  <li>
                    Eligibility to meet the Mandatory Admission Criteria (MAC) of the programme [
                    <a
                      href="https://www.hkstp.org/-/media/corpsite/assets/programmes/incubation/eligibility_criteria_ipg_v13-0409.pdf?rev=13255171fa9d4abbacb737115b5efa85&hash=AD0690B08B50A8BAFE952AE2F4337CFF"
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      details
                    </a>
                    ]
                  </li>
                  <li>
                    Has a disruptive application, innovative business model, life-changing product
                    and solution
                  </li>
                  <li>Has been market validated with MVP or prototypes</li>
                  <li>
                    Is in the R&amp;D field in Information and Communication Technology (ICT),
                    electronics, green technology or precision engineering
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* Section 3: Programme Offering */}
        <section className="hkstp-incu-offering" aria-label="Programme Offering">
          <div className="hkstp-incu-offering-inner">
            <h2 className="hkstp-incu-section-h2">Programme Offering</h2>

            {/* Desktop 4-column grid */}
            <div className="hkstp-incu-offering-grid">
              {OFFERING_CARDS.map((card) => (
                <article key={card.id} className="hkstp-incu-offer-card">
                  <div className="hkstp-incu-offer-header">
                    <h5 className="hkstp-incu-offer-title">{card.title}</h5>
                  </div>
                  <div className="hkstp-incu-offer-icon-wrap">
                    <img src={card.icon} alt={card.alt} loading="lazy" />
                  </div>
                  <div className="hkstp-incu-offer-body">
                    {card.description && <p>{card.description}</p>}
                    {card.bullets && (
                      <ul>
                        {card.bullets.map((b, i) => (
                          <li key={i}>{b}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                </article>
              ))}
            </div>

            {/* Mobile 1-card carousel */}
            <div className="hkstp-incu-offering-mobile">
              <article className="hkstp-incu-offer-card">
                <div className="hkstp-incu-offer-mobile-top">
                  <h5 className="hkstp-incu-offer-title">
                    {OFFERING_CARDS[mobileOfferIdx].title}
                  </h5>
                  <img
                    src={OFFERING_CARDS[mobileOfferIdx].icon}
                    alt={OFFERING_CARDS[mobileOfferIdx].alt}
                    className="hkstp-incu-offer-mobile-icon"
                  />
                </div>
                <div className="hkstp-incu-offer-body">
                  {OFFERING_CARDS[mobileOfferIdx].description && (
                    <p>{OFFERING_CARDS[mobileOfferIdx].description}</p>
                  )}
                  {OFFERING_CARDS[mobileOfferIdx].bullets && (
                    <ul>
                      {OFFERING_CARDS[mobileOfferIdx].bullets.map((b, i) => (
                        <li key={i}>{b}</li>
                      ))}
                    </ul>
                  )}
                </div>
              </article>

              <div className="hkstp-incu-carousel-controls">
                <button
                  type="button"
                  className="hkstp-incu-carousel-btn"
                  aria-label="Previous offering"
                  onClick={() =>
                    setMobileOfferIdx((prev) =>
                      prev === 0 ? OFFERING_CARDS.length - 1 : prev - 1
                    )
                  }
                >
                  <ChevronLeft size={18} />
                </button>
                <button
                  type="button"
                  className="hkstp-incu-carousel-btn hkstp-incu-carousel-btn--dark"
                  aria-label="Next offering"
                  onClick={() =>
                    setMobileOfferIdx((prev) =>
                      prev === OFFERING_CARDS.length - 1 ? 0 : prev + 1
                    )
                  }
                >
                  <ChevronRight size={18} />
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Section 4: Application Flow */}
        <section className="hkstp-incu-flow" aria-label="Application Flow">
          <div className="hkstp-incu-flow-inner">
            <div className="hkstp-incu-flow-header">
              <h2 className="hkstp-incu-section-h2">Application Flow</h2>
              <div className="hkstp-incu-flow-intro">
                <p>
                  You are just one step away from realizing your dream with the best incubator in
                  Asia!
                </p>
                <p>
                  In this fast-changing market, sometimes you have to start before you are ready. But
                  you can always count on us to be your partner in success along your startup
                  journey!
                </p>
              </div>
            </div>

            <div className="hkstp-incu-steps-grid">
              <article className="hkstp-incu-step-card">
                <span className="hkstp-incu-step-label">Step</span>
                <div className="hkstp-incu-step-num">01</div>
                <h4 className="hkstp-incu-step-title">Submit Application Online</h4>
                <p className="hkstp-incu-step-desc">
                  Submit a business proposal outlining your innovation and technology, business
                  model, team and three-year milestone plan.
                </p>
                <div className="hkstp-incu-step-actions">
                  <a
                    href="https://www.hkstp.org/-/media/corpsite/assets/programmes/incubation/incu/incubation-programme-guide_v13_clean_26mar2026_released.pdf?rev=6eb51ba7caca41d7990c5e2804b7bc35&hash=D5956C6EEBA1C0589861780CE0637369"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hkstp-incu-pill-btn"
                  >
                    <span>DOWNLOAD PROGRAMME GUIDE</span>
                    <span className="hkstp-incu-pill-arrow" aria-hidden="true">
                      <ArrowRight size={14} strokeWidth={2.4} />
                    </span>
                  </a>
                  <a
                    href="https://itapps.plumsail.io/5ffa6de3-5a92-4c1e-a77f-ab81a2eb44a5"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hkstp-incu-pill-btn"
                  >
                    <span>APPLY NOW</span>
                    <span className="hkstp-incu-pill-arrow" aria-hidden="true">
                      <ArrowRight size={14} strokeWidth={2.4} />
                    </span>
                  </a>
                </div>
              </article>

              <article className="hkstp-incu-step-card">
                <span className="hkstp-incu-step-label">Step</span>
                <div className="hkstp-incu-step-num">02</div>
                <h4 className="hkstp-incu-step-title">Eligibility Check and Due Diligence</h4>
                <p className="hkstp-incu-step-desc">
                  Undergo a Mandatory Admission Criteria (MAC) check along with a business due
                  diligence meeting based on the submitted application.
                </p>
              </article>

              <article className="hkstp-incu-step-card">
                <span className="hkstp-incu-step-label">Step</span>
                <div className="hkstp-incu-step-num">03</div>
                <h4 className="hkstp-incu-step-title">Assessment Panel Meeting</h4>
                <p className="hkstp-incu-step-desc">
                  Attend the Assessment Panel Meeting and present to the assessment panel of
                  independent experts.
                </p>
              </article>
            </div>
          </div>
        </section>

        {/* Section 5: Frequently Asked Questions */}
        <section className="hkstp-incu-faq" aria-label="Frequently Asked Questions">
          <div className="hkstp-incu-faq-inner">
            <h3 className="hkstp-incu-faq-heading">Frequently Asked Questions</h3>

            <div className="hkstp-incu-faq-tab-bar">
              <span className="hkstp-incu-faq-tab">HKSTP INCUBATION PROGRAMME</span>
            </div>

            <div className="hkstp-incu-faq-list">
              {FAQ_ITEMS.map((item, idx) => {
                const isOpen = openFaqIdx === idx;
                return (
                  <div key={item.id} className="hkstp-incu-faq-item">
                    <button
                      type="button"
                      className="hkstp-incu-faq-trigger"
                      aria-expanded={isOpen}
                      onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                    >
                      <h5>{item.question}</h5>
                      <span className="hkstp-incu-faq-toggle" aria-hidden="true">
                        {isOpen ? <Minus size={18} /> : <Plus size={18} />}
                      </span>
                    </button>
                    {isOpen && <div className="hkstp-incu-faq-answer">{item.answer}</div>}
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </main>

      {/* Scroll to top */}
      {showScrollTop && (
        <button
          type="button"
          className="hkstp-incu-scroll-top"
          aria-label="Scroll to top"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        >
          <ChevronUp size={20} />
        </button>
      )}

      {/* Persistent Sticky Bottom Bar */}
      <div className="hkstp-incu-sticky-bar" role="region" aria-label="Quick navigation and search">
        <form className="hkstp-incu-sticky-search" onSubmit={handleSearchSubmit}>
          <input
            id="hkstp-incu-search"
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

        <div className="hkstp-incu-sticky-breadcrumb">
          <a href="https://www.hkstp.org/en/" target="_blank" rel="noopener noreferrer">
            Hong Kong Science &amp; Technology Parks Corporation
          </a>
          <span> - </span>
          <a href="/sites/hkstp/programmes">Programmes</a>
          <span> - </span>
          <a
            href="https://www.hkstp.org/en/programmes/incubation"
            target="_blank"
            rel="noopener noreferrer"
          >
            Incubation
          </a>
          <span> - HKSTP-incubation</span>
        </div>

        <a href="mailto:incubation@hkstp.org?subject=Contact Us" className="hkstp-incu-sticky-cta">
          <Mail size={15} strokeWidth={2.2} />
          <span>CONTACT US</span>
        </a>
      </div>
    </div>
  );
}
