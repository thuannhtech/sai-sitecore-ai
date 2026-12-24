'use client';

import React, { useEffect, useState } from 'react';
import { ArrowDown, ArrowRight, ChevronUp, Search } from 'lucide-react';
import './StartupsUpskillPage.css';

interface MentorItem {
  name: string;
  image: string;
}

interface StartupLogo {
  name: string;
  image: string;
}

const MENTORS: MentorItem[] = [
  { name: 'Dr Charleston Sin', image: '/sites/hkstp/media/startups-upskill-programme/7a-dr-charleston-sin.png' },
  { name: 'Mr Jimmy Wong', image: '/sites/hkstp/media/startups-upskill-programme/7b-mr-jimmy-wong.png' },
  { name: 'Ms Elsie Yung', image: '/sites/hkstp/media/startups-upskill-programme/7c-ms-elsie-yung.png' },
  { name: 'Mr Leo Luk', image: '/sites/hkstp/media/startups-upskill-programme/7d-mr-leo-luk.png' },
  { name: 'Mr Vincent Chan', image: '/sites/hkstp/media/startups-upskill-programme/7e-mr-vincent-chan.png' },
  { name: 'Mr Brook Sun', image: '/sites/hkstp/media/startups-upskill-programme/7f-mr-brook-sun.png' },
  { name: 'Mr Lam Wun Chi', image: '/sites/hkstp/media/startups-upskill-programme/7g-mr-lam-wun-chi.png' },
  { name: 'Mr Bob Tin', image: '/sites/hkstp/media/startups-upskill-programme/7h-mr-bob-tin.png' },
];

const STARTUP_LOGOS: StartupLogo[] = [
  { name: 'Albacastor Technology Limited', image: '/sites/hkstp/media/startups-upskill-programme/albacastor-technology-limitedalbacastor_technology_logo_202201.jpg' },
  { name: 'Asynk AI Limited', image: '/sites/hkstp/media/startups-upskill-programme/asynk-ai-limited.png' },
  { name: 'Coalot Tech Limited', image: '/sites/hkstp/media/startups-upskill-programme/coalot-tech-limitedcompany-logo.jpg' },
  { name: 'e-SENSOR TECHNOLOGY LIMITED', image: '/sites/hkstp/media/startups-upskill-programme/e-sensor-technology-limitedcompany-logo.png' },
  { name: 'Full Nature Farms Hong Kong Limited', image: '/sites/hkstp/media/startups-upskill-programme/full-nature-farms-hong-kong-limited.png' },
  { name: 'GrinBean Hong Kong Limited', image: '/sites/hkstp/media/startups-upskill-programme/grinbean-hong-kong-limited.png' },
  { name: 'Guardian Glow Limited', image: '/sites/hkstp/media/startups-upskill-programme/guardian-glow-limited.png' },
  { name: 'HairCoSys Limited', image: '/sites/hkstp/media/startups-upskill-programme/haircosys-limited.png' },
  { name: 'Invisible Innovative Technology Co Limited', image: '/sites/hkstp/media/startups-upskill-programme/invisible--innovative-technology-co-limited.png' },
  { name: 'Libpet Tech Limited', image: '/sites/hkstp/media/startups-upskill-programme/libpet-tech-limited.png' },
  { name: 'Meat the Next Research and Development Company Limited', image: '/sites/hkstp/media/startups-upskill-programme/meat-the-next-research-and-development-company-limited.png' },
  { name: 'MOCVDS', image: '/sites/hkstp/media/startups-upskill-programme/mocvds.png' },
  { name: 'Petionship Technology Company Limited', image: '/sites/hkstp/media/startups-upskill-programme/petionship-technology-company-limited.png' },
  { name: 'PROJECT EVE LIMITED', image: '/sites/hkstp/media/startups-upskill-programme/project-eve-limited.png' },
  { name: 'Reunite Limited', image: '/sites/hkstp/media/startups-upskill-programme/reunite-limited.png' },
];

export default function StartupsUpskillPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [showScrollTop, setShowScrollTop] = useState(false);

  useEffect(() => {
    const onScroll = () => setShowScrollTop(window.scrollY > 300);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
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
    <div className="hkstp-upskill-page">
      <main>
        {/* Hero Banner */}
        <section className="hkstp-upskill-hero" aria-label="Startups Upskill Programme hero">
          <div className="hkstp-upskill-hero-inner">
            <div className="hkstp-upskill-hero-content">
              <h1 className="hkstp-upskill-hero-title">Startups Upskill Programme</h1>
              <p className="hkstp-upskill-hero-desc">
                Transform your vision into reality with expert guidance, strategic connections, and
                unmatched growth opportunities.
              </p>
              <p className="hkstp-upskill-hero-desc">
                Startup Upskill Programme is a dynamic ongoing initiative to upskill emerging
                startups through a comprehensive programme aimed at cultivating founders&apos;
                mindset, expanding their horizons, and equipping them with essential skills in
                go-to-market, pitching, investment, and team scaling to accelerate the growth
                trajectory of these companies.
              </p>

              <nav className="hkstp-upskill-anchors" aria-label="Page sections">
                {[
                  ['01', 'Upskill Mastery', 'upskill-mastery'],
                  ['02', 'Power Pitch', 'power-pitch'],
                  ['03', 'Action-Oriented Practice', 'action-oriented-practice'],
                  ['04', 'Support Network', 'support-network'],
                  ['05', '2024 Cohort Startups', '2024-cohort-startups'],
                ].map(([num, label, target]) => (
                  <a
                    key={target}
                    href={`#${target}`}
                    onClick={(e) => {
                      e.preventDefault();
                      scrollToSection(target);
                    }}
                    className="hkstp-upskill-anchor-link"
                  >
                    <span className="hkstp-upskill-anchor-num">{num}</span>
                    <span>{label}</span>
                    <ArrowDown className="hkstp-upskill-anchor-icon" size={16} strokeWidth={2.2} />
                  </a>
                ))}
              </nav>
            </div>

            <div className="hkstp-upskill-hero-media">
              <img
                src="/sites/hkstp/media/startups-upskill-programme/1-startups-upskill-programme.png"
                alt="1 Startups Upskill Programme"
              />
            </div>
          </div>
        </section>

        {/* Section 1: Upskill Mastery */}
        <section id="upskill-mastery" className="hkstp-upskill-split">
          <div className="hkstp-upskill-split-inner">
            <div className="hkstp-upskill-split-media">
              <img
                src="/sites/hkstp/media/startups-upskill-programme/2024-cohort-group-photo921x634.png"
                alt="2024 Cohort Group Photo921x634"
                loading="lazy"
              />
            </div>
            <div className="hkstp-upskill-split-body">
              <h3 className="hkstp-upskill-h3">Upskill Mastery</h3>
              <ul className="hkstp-upskill-sublinks">
                <li>
                  <a
                    href="https://www.hkstp.org/en/programmes/startups-upskill-programme/upskill-mastery#section=workshops"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <span className="hkstp-upskill-num">01</span>
                    <span>Impact Workshops</span>
                  </a>
                </li>
                <li>
                  <a
                    href="https://www.hkstp.org/en/programmes/startups-upskill-programme/upskill-mastery#section=consultation"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <span className="hkstp-upskill-num">02</span>
                    <span>Personalised Consultation</span>
                  </a>
                </li>
                <li>
                  <a
                    href="https://www.hkstp.org/en/programmes/startups-upskill-programme/upskill-mastery#section=knowledge-sharing"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <span className="hkstp-upskill-num">03</span>
                    <span>Empower through Knowledge</span>
                  </a>
                </li>
              </ul>
              <a
                href="https://www.hkstp.org/en/programmes/startups-upskill-programme/upskill-mastery"
                target="_blank"
                rel="noopener noreferrer"
                className="hkstp-upskill-cta"
              >
                <span className="hkstp-upskill-circle-arrow" aria-hidden="true">
                  <ArrowRight size={16} strokeWidth={2.2} />
                </span>
                <span>VIEW MORE</span>
              </a>
            </div>
          </div>
        </section>

        {/* Section 2: Power Pitch */}
        <section id="power-pitch" className="hkstp-upskill-split hkstp-upskill-split--reverse">
          <div className="hkstp-upskill-split-inner">
            <div className="hkstp-upskill-split-body">
              <h3 className="hkstp-upskill-h3">Power Pitch</h3>
              <p className="hkstp-upskill-copy">
                Power Pitch Day offers an exhilarating opportunity for startups to present their
                innovative businesses and products to potential investors and customers. It is
                designed to help startups accelerate their growth by securing funding, gaining
                valuable feedback, and forging strategic partnerships.
              </p>
              <ul className="hkstp-upskill-sublinks">
                <li>
                  <a
                    href="https://www.hkstp.org/en/talent/global-talents/talent-ignite"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <span className="hkstp-upskill-num">01</span>
                    <span>Talent Ignite</span>
                  </a>
                </li>
              </ul>
              <a
                href="https://cdn.jwplayer.com/players/XyecQAKZ-KAzfVxHP.html"
                target="_blank"
                rel="noopener noreferrer"
                className="hkstp-upskill-cta"
              >
                <span className="hkstp-upskill-circle-arrow" aria-hidden="true">
                  <ArrowRight size={16} strokeWidth={2.2} />
                </span>
                <span>CLICK TO EXPERIENCE THE EVENT IN OUR HIGHLIGHT VIDEO</span>
              </a>
            </div>
            <div className="hkstp-upskill-split-media">
              <img
                src="/sites/hkstp/media/startups-upskill-programme/powerpitch_202503.png"
                alt="PowerPitch_202503"
                loading="lazy"
              />
            </div>
          </div>
        </section>

        {/* Section 3: Action-Oriented Practice */}
        <section id="action-oriented-practice" className="hkstp-upskill-split">
          <div className="hkstp-upskill-split-inner">
            <div className="hkstp-upskill-split-media">
              <img
                src="/sites/hkstp/media/startups-upskill-programme/5-practice.png"
                alt="5 Practice"
                loading="lazy"
              />
            </div>
            <div className="hkstp-upskill-split-body">
              <h3 className="hkstp-upskill-h3">Action-Oriented Practice</h3>
              <ul className="hkstp-upskill-sublinks">
                <li>
                  <a
                    href="https://www.hkstp.org/en/programmes/startups-upskill-programme/action-oriented-practice#section=global-booster"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <span className="hkstp-upskill-num">01</span>
                    <span>Global Booster Programme</span>
                  </a>
                </li>
                <li>
                  <a
                    href="https://www.hkstp.org/en/talent/early-career-and-internship/youth-engagement"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <span className="hkstp-upskill-num">02</span>
                    <span>Co-development</span>
                  </a>
                </li>
                <li>
                  <a
                    href="https://www.hkstp.org/en/programmes/startups-upskill-programme/action-oriented-practice#section=trade-shows"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <span className="hkstp-upskill-num">03</span>
                    <span>Overseas Outreach Events</span>
                  </a>
                </li>
              </ul>
              <a
                href="https://www.hkstp.org/en/programmes/startups-upskill-programme/action-oriented-practice"
                target="_blank"
                rel="noopener noreferrer"
                className="hkstp-upskill-cta"
              >
                <span className="hkstp-upskill-circle-arrow" aria-hidden="true">
                  <ArrowRight size={16} strokeWidth={2.2} />
                </span>
                <span>VIEW MORE</span>
              </a>
            </div>
          </div>
        </section>

        {/* Section 4: Support Network */}
        <section id="support-network" className="hkstp-upskill-mentors">
          <div className="hkstp-upskill-mentors-inner">
            <h3 className="hkstp-upskill-section-heading">Support Network</h3>
            <div className="hkstp-upskill-mentors-grid">
              {MENTORS.map((m) => (
                <article key={m.name} className="hkstp-upskill-mentor-card">
                  <div className="hkstp-upskill-mentor-avatar">
                    <img src={m.image} alt={m.name} loading="lazy" />
                  </div>
                  <p className="hkstp-upskill-mentor-name">{m.name}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Section 5: 2024 Cohort Startups */}
        <section id="2024-cohort-startups" className="hkstp-upskill-cohort">
          <div className="hkstp-upskill-cohort-header">
            <h3 className="hkstp-upskill-section-heading">2024 Cohort&nbsp;Startups</h3>
          </div>
          <div className="hkstp-upskill-marquee-wrap" aria-label="2024 Cohort Startups logos">
            <div className="hkstp-upskill-marquee-track">
              {[...STARTUP_LOGOS, ...STARTUP_LOGOS].map((logo, idx) => (
                <div key={`${logo.name}-${idx}`} className="hkstp-upskill-logo-item">
                  <img src={logo.image} alt={logo.name} loading="lazy" />
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      {showScrollTop && (
        <button
          type="button"
          className="hkstp-upskill-scroll-top"
          aria-label="Scroll to top"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        >
          <ChevronUp size={20} />
        </button>
      )}

      <div className="hkstp-upskill-sticky-bar" role="region" aria-label="Quick navigation and search">
        <form className="hkstp-upskill-sticky-search" onSubmit={handleSearchSubmit}>
          <input
            id="hkstp-upskill-search"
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

        <div className="hkstp-upskill-sticky-breadcrumb">
          <a href="https://www.hkstp.org/en/" target="_blank" rel="noopener noreferrer">
            Hong Kong Science &amp; Technology Parks Corporation
          </a>
          <span> - </span>
          <a href="/sites/hkstp/programmes">Programmes</a>
          <span> - Startups Upskill Programme</span>
        </div>

        <a
          href="https://www.hkstp.org/en/directory"
          target="_blank"
          rel="noopener noreferrer"
          className="hkstp-upskill-sticky-cta"
        >
          <ArrowRight size={15} strokeWidth={2.2} />
          <span>COMPANY DIRECTORY</span>
        </a>
      </div>
    </div>
  );
}
