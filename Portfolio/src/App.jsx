import { useEffect, useState } from 'react';
import {
  Smartphone,
  ExternalLink,
  Github,
  Image as ImageIcon,
  ChevronDown,
  ChevronUp,
  CheckCircle2,
  Briefcase,
  Award,
  Layers,
  Terminal,
} from 'lucide-react';
import ThreeBackground from './components/ThreeBackground';
import LiveFeeds from './components/LiveFeeds';
import AdminModal from './components/AdminModal';
import { DEFAULT_PORTFOLIO_DATA } from './data/defaultData';
import { loadPortfolioFromFirestore } from './firebase';

export default function App() {
  const [data, setData] = useState(DEFAULT_PORTFOLIO_DATA);
  const [expandedLang, setExpandedLang] = useState('kotlin');
  const [projectFilter, setProjectFilter] = useState('All');
  const [adminOpen, setAdminOpen] = useState(false);

  // Load Firestore overrides if configured
  useEffect(() => {
    loadPortfolioFromFirestore()
      .then((remote) => {
        if (remote) {
          setData((prev) => ({ ...prev, ...remote }));
        }
      })
      .catch(() => {});
  }, []);

  // Hidden keyboard shortcut Ctrl+Shift+A to open Admin
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === 'a') {
        e.preventDefault();
        setAdminOpen(true);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const categories = ['All', ...new Set(data.projects.map((p) => p.category))];
  const filteredProjects =
    projectFilter === 'All'
      ? data.projects
      : data.projects.filter((p) => p.category === projectFilter);

  return (
    <div className="app-shell">
      <ThreeBackground />

      <header className="navbar">
        <div className="nav-inner">
          <div className="brand">
            <span className="brand-dot" />
            <span>ADITYA.DEV</span>
          </div>
          <nav className="nav-links">
            <a href="#profiles">Profiles &amp; DSA</a>
            <a href="#projects">Apps &amp; Projects</a>
            <a href="#languages">Languages</a>
            <a href="#experience">Experience</a>
            <a href="#certificates">Certificates</a>
            <a href="#skills">Skills</a>
          </nav>
        </div>
      </header>

      <main className="container">
        {/* HERO */}
        <section className="hero">
          <div className="hero-badge">
            <Smartphone size={14} />
            <span>2 Live Play Store Apps • 3D &amp; Backend Engineering</span>
          </div>
          <h1>
            Building <span className="gradient-text">Mobile Apps, 3D Systems</span> &amp; Scalable
            Backends.
          </h1>
          <p className="hero-headline">{data.profile.headline}</p>
          <p className="hero-sub">{data.profile.subheadline}</p>
          <div className="hero-actions">
            <a href="#projects" className="btn-primary">
              Explore Apps &amp; Projects
            </a>
            <a href="#languages" className="btn-ghost">
              Interactive DSA &amp; Language Progress
            </a>
            <a
              href={`mailto:${data.profile.email}`}
              className="btn-ghost"
            >
              Contact Me
            </a>
          </div>
        </section>

        {/* PROFILE CARDS & LIVE FEEDS (LinkedIn, GitRoll, GitHub, LeetCode) */}
        <LiveFeeds profile={data.profile} />

        {/* APPS DEVELOPED & CLIENT PROJECTS */}
        <section id="projects" className="section">
          <div className="section-head">
            <div>
              <span className="eyebrow">Shipped Software</span>
              <h2>Apps Developed &amp; Client Projects</h2>
            </div>
            <div className="filter-tabs">
              {categories.map((cat) => (
                <button
                  key={cat}
                  className={`tab-btn ${projectFilter === cat ? 'active' : ''}`}
                  onClick={() => setProjectFilter(cat)}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="projects-grid">
            {filteredProjects.map((proj) => (
              <article key={proj.id} className="glass-card">
                {/* Empty Image Placeholder Slot */}
                <div className="image-slot">
                  {proj.imageUrl ? (
                    <img src={proj.imageUrl} alt={proj.title} />
                  ) : (
                    <>
                      <ImageIcon size={24} />
                      <span>Image Placeholder</span>
                      <small>{proj.imageHint || 'Upload screenshot via Admin'}</small>
                    </>
                  )}
                </div>

                <div className="card-top" style={{ marginBottom: '0.4rem' }}>
                  <span className="tag-mini">{proj.category}</span>
                  {proj.badge && <span className="score-badge">{proj.badge}</span>}
                </div>
                <h3>{proj.title}</h3>
                <p className="card-sub" style={{ marginTop: '0.4rem' }}>
                  {proj.description}
                </p>

                <div className="stack-row">
                  {proj.stack.map((tech) => (
                    <span key={tech} className="tag-mini">
                      {tech}
                    </span>
                  ))}
                </div>

                <div className="project-links">
                  {proj.liveUrl && (
                    <a href={proj.liveUrl} target="_blank" rel="noreferrer">
                      <ExternalLink size={14} /> Live / Store Link
                    </a>
                  )}
                  {proj.repoUrl && (
                    <a href={proj.repoUrl} target="_blank" rel="noreferrer">
                      <Github size={14} /> Source Code
                    </a>
                  )}
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* PROGRAMMING LANGUAGES & INTERACTIVE PROGRESS LINES */}
        <section id="languages" className="section">
          <div className="section-head">
            <div>
              <span className="eyebrow">Click Any Progress Line to Inspect Completed Topics</span>
              <h2>Programming Languages &amp; DSA Progress</h2>
            </div>
            <span className="score-badge">{data.profile.dsaFocus}</span>
          </div>

          <div className="lang-grid">
            {data.languages.map((lang) => {
              const isOpen = expandedLang === lang.id;
              return (
                <div
                  key={lang.id}
                  className="glass-card lang-card"
                  onClick={() => setExpandedLang(isOpen ? null : lang.id)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setExpandedLang(isOpen ? null : lang.id);
                    }
                  }}
                >
                  <div className="lang-header">
                    <div className="lang-title">
                      <span className="lang-dot" style={{ background: lang.color }} />
                      <span>{lang.name}</span>
                      <span className="tag-mini">{lang.level}</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                      <strong style={{ fontSize: '0.9rem' }}>{lang.progress}%</strong>
                      {isOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                    </div>
                  </div>

                  <div className="progress-track">
                    <div
                      className="progress-fill"
                      style={{ width: `${lang.progress}%`, background: lang.color }}
                    />
                  </div>

                  <div className="lang-hint">
                    <span>{lang.topics.length} topics completed</span>
                    <span>{isOpen ? 'Click to collapse' : 'Click progress line to view topics'}</span>
                  </div>

                  {isOpen && (
                    <div className="topics-drawer" onClick={(e) => e.stopPropagation()}>
                      {lang.topics.map((topic, idx) => (
                        <div key={idx} className="topic-item">
                          <CheckCircle2 size={14} style={{ color: lang.color, flexShrink: 0 }} />
                          <span>{topic}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* PROFESSIONAL EXPERIENCE */}
        <section id="experience" className="section">
          <div className="section-head">
            <div>
              <span className="eyebrow">Industry &amp; Leadership</span>
              <h2>Experience</h2>
            </div>
            <Briefcase size={20} className="muted-icon" />
          </div>

          <div className="exp-list">
            {data.experiences.map((exp) => (
              <div key={exp.id} className="glass-card">
                <div className="exp-header">
                  <div>
                    <h3>{exp.role}</h3>
                    <div className="exp-company">
                      {exp.company} • {exp.location}
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                    {exp.type && <span className="tag-mini">{exp.type}</span>}
                    <span className="score-badge">{exp.period}</span>
                  </div>
                </div>
                <ul className="exp-bullets">
                  {exp.highlights.map((h, i) => (
                    <li key={i}>{h}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        {/* CERTIFICATES */}
        <section id="certificates" className="section">
          <div className="section-head">
            <div>
              <span className="eyebrow">Verified Credentials &amp; Honors</span>
              <h2>Certificates</h2>
            </div>
            <Award size={20} className="muted-icon" />
          </div>

          <div className="certs-grid">
            {data.certificates.map((cert) => (
              <div key={cert.id} className="glass-card">
                <div className="image-slot cert-slot">
                  {cert.imageUrl ? (
                    <img src={cert.imageUrl} alt={cert.title} />
                  ) : (
                    <>
                      <ImageIcon size={20} />
                      <span>Certificate Image Placeholder</span>
                      <small>{cert.imageHint || 'Add image URL in Admin'}</small>
                    </>
                  )}
                </div>
                <div className="card-top" style={{ marginBottom: '0.35rem' }}>
                  <span className="tag-mini">{cert.issuer}</span>
                  <span className="score-badge">{cert.date}</span>
                </div>
                <h3 style={{ fontSize: '1.02rem' }}>{cert.title}</h3>
                <p className="card-sub" style={{ marginTop: '0.35rem' }}>
                  {cert.details}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* SKILLS */}
        <section id="skills" className="section">
          <div className="section-head">
            <div>
              <span className="eyebrow">Full Technical Stack</span>
              <h2>Skills &amp; Architecture</h2>
            </div>
            <Layers size={20} className="muted-icon" />
          </div>

          <div className="skills-grid">
            {data.skills.map((grp) => (
              <div key={grp.group} className="glass-card">
                <div className="panel-title" style={{ marginBottom: '0.75rem' }}>
                  <Terminal size={16} className="accent-cyan" />
                  <h3 style={{ fontSize: '1rem' }}>{grp.group}</h3>
                </div>
                <div className="stack-row" style={{ margin: 0 }}>
                  {grp.items.map((item) => (
                    <span key={item} className="tag-mini">
                      {item}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>

      <footer className="footer">
        <span>© {new Date().getFullYear()} Aditya Amol Patil • Built with React &amp; Three.js</span>
        {/* Hidden Admin Database Trigger */}
        <button
          className="hidden-admin-trigger"
          onClick={() => setAdminOpen(true)}
          title="System Console"
        >
          v1.0 • sys
        </button>
      </footer>

      <AdminModal
        isOpen={adminOpen}
        onClose={() => setAdminOpen(false)}
        data={data}
        setData={setData}
      />
    </div>
  );
}
