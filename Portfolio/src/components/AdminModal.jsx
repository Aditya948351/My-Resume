import { useState } from 'react';
import { Lock, X, Plus, Trash2, Save, CheckCircle2 } from 'lucide-react';
import { isFirebaseConfigured, verifyAdminPassword, savePortfolioToFirestore } from '../firebase';

export default function AdminModal({ isOpen, onClose, data, setData }) {
  const [unlocked, setUnlocked] = useState(false);
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [checking, setChecking] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveMsg, setSaveMsg] = useState('');
  const [activeTab, setActiveTab] = useState('projects');

  const [newProj, setNewProj] = useState({
    title: '',
    category: 'Play Store App',
    badge: '',
    stack: '',
    description: '',
    liveUrl: '',
    imageUrl: '',
  });
  const [newExp, setNewExp] = useState({
    role: '',
    company: '',
    period: '',
    location: '',
    type: '',
    highlights: '',
  });
  const [newCert, setNewCert] = useState({
    title: '',
    issuer: '',
    date: '',
    details: '',
    imageUrl: '',
  });
  const [topicInput, setTopicInput] = useState({});

  if (!isOpen) return null;

  const handleUnlock = async (e) => {
    e.preventDefault();
    setAuthError('');
    setChecking(true);
    try {
      const ok = await verifyAdminPassword(password);
      if (ok) {
        setUnlocked(true);
        setPassword('');
      } else {
        setAuthError('Incorrect password.');
      }
    } catch (err) {
      setAuthError(err.message);
    } finally {
      setChecking(false);
    }
  };

  const persist = async (updated) => {
    setData(updated);
    setSaving(true);
    setSaveMsg('');
    try {
      await savePortfolioToFirestore(updated);
      setSaveMsg('Saved to Firebase Firestore.');
    } catch (err) {
      setSaveMsg(`Updated in session (Firestore warning: ${err.message})`);
    } finally {
      setSaving(false);
    }
  };

  const addProject = (e) => {
    e.preventDefault();
    if (!newProj.title.trim()) return;
    const item = {
      id: `proj-${Date.now()}`,
      ...newProj,
      stack: newProj.stack.split(',').map((s) => s.trim()).filter(Boolean),
      repoUrl: '',
      imageHint: 'Custom image URL',
    };
    persist({ ...data, projects: [item, ...data.projects] });
    setNewProj({
      title: '',
      category: 'Play Store App',
      badge: '',
      stack: '',
      description: '',
      liveUrl: '',
      imageUrl: '',
    });
  };

  const addExperience = (e) => {
    e.preventDefault();
    if (!newExp.role.trim() || !newExp.company.trim()) return;
    const item = {
      id: `exp-${Date.now()}`,
      ...newExp,
      highlights: newExp.highlights.split('\n').map((s) => s.trim()).filter(Boolean),
    };
    persist({ ...data, experiences: [item, ...data.experiences] });
    setNewExp({ role: '', company: '', period: '', location: '', type: '', highlights: '' });
  };

  const addCertificate = (e) => {
    e.preventDefault();
    if (!newCert.title.trim()) return;
    const item = {
      id: `cert-${Date.now()}`,
      ...newCert,
      imageHint: 'Certificate image URL',
    };
    persist({ ...data, certificates: [item, ...data.certificates] });
    setNewCert({ title: '', issuer: '', date: '', details: '', imageUrl: '' });
  };

  const addTopicToLanguage = (langId) => {
    const topic = (topicInput[langId] || '').trim();
    if (!topic) return;
    const updatedLangs = data.languages.map((lang) =>
      lang.id === langId ? { ...lang, topics: [...lang.topics, topic] } : lang
    );
    persist({ ...data, languages: updatedLangs });
    setTopicInput({ ...topicInput, [langId]: '' });
  };

  const updateLangProgress = (langId, progress) => {
    const updatedLangs = data.languages.map((lang) =>
      lang.id === langId ? { ...lang, progress: Number(progress) } : lang
    );
    persist({ ...data, languages: updatedLangs });
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className={`modal-panel ${unlocked ? '' : 'narrow'}`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="panel-header">
          <div className="panel-title">
            <Lock size={17} className="accent-icon" />
            <h3>{unlocked ? 'Portfolio Admin Console (Firestore)' : 'Restricted Admin Access'}</h3>
          </div>
          <button className="btn-ghost" onClick={onClose} style={{ padding: '0.35rem 0.55rem' }}>
            <X size={16} />
          </button>
        </div>

        {!unlocked ? (
          <form onSubmit={handleUnlock} className="form-grid">
            <p className="muted-text">
              Enter your Firestore admin password (verified against{' '}
              <code>admin_config/auth.password</code>).
            </p>
            {!isFirebaseConfigured && (
              <div className="fallback-box">
                Firebase environment variables are not set yet. Configure <code>.env</code> using{' '}
                <code>.env.example</code> to enable Firestore authentication.
              </div>
            )}
            <input
              type="password"
              className="input"
              placeholder="Admin password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoFocus
            />
            {authError && <p className="error-text">{authError}</p>}
            <button type="submit" className="btn-primary" disabled={checking}>
              {checking ? 'Verifying with Firestore...' : 'Unlock Admin Interface'}
            </button>
          </form>
        ) : (
          <div>
            <div className="filter-tabs" style={{ marginBottom: '1rem' }}>
              {['projects', 'experiences', 'certificates', 'languages', 'profile'].map((tab) => (
                <button
                  key={tab}
                  className={`tab-btn ${activeTab === tab ? 'active' : ''}`}
                  onClick={() => setActiveTab(tab)}
                >
                  {tab.charAt(0).toUpperCase() + tab.slice(1)}
                </button>
              ))}
            </div>

            {saveMsg && (
              <p
                className="muted-text"
                style={{
                  color: 'var(--accent)',
                  marginBottom: '0.75rem',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.4rem',
                }}
              >
                <CheckCircle2 size={15} /> {saveMsg}
              </p>
            )}

            {activeTab === 'projects' && (
              <div className="form-grid">
                <form onSubmit={addProject} className="form-grid">
                  <input
                    className="input"
                    placeholder="App / Project Title"
                    value={newProj.title}
                    onChange={(e) => setNewProj({ ...newProj, title: e.target.value })}
                  />
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
                    <input
                      className="input"
                      placeholder="Category (Play Store App, Client Project...)"
                      value={newProj.category}
                      onChange={(e) => setNewProj({ ...newProj, category: e.target.value })}
                    />
                    <input
                      className="input"
                      placeholder="Badge (e.g. Live on Google Play)"
                      value={newProj.badge}
                      onChange={(e) => setNewProj({ ...newProj, badge: e.target.value })}
                    />
                  </div>
                  <input
                    className="input"
                    placeholder="Tech Stack (comma separated)"
                    value={newProj.stack}
                    onChange={(e) => setNewProj({ ...newProj, stack: e.target.value })}
                  />
                  <input
                    className="input"
                    placeholder="Image URL (optional — leave empty for placeholder)"
                    value={newProj.imageUrl}
                    onChange={(e) => setNewProj({ ...newProj, imageUrl: e.target.value })}
                  />
                  <input
                    className="input"
                    placeholder="Live / Play Store URL"
                    value={newProj.liveUrl}
                    onChange={(e) => setNewProj({ ...newProj, liveUrl: e.target.value })}
                  />
                  <textarea
                    className="textarea"
                    placeholder="Description"
                    value={newProj.description}
                    onChange={(e) => setNewProj({ ...newProj, description: e.target.value })}
                  />
                  <button type="submit" className="btn-primary">
                    <Plus size={16} /> Add Project
                  </button>
                </form>
                {data.projects.map((p) => (
                  <div key={p.id} className="admin-item-row">
                    <span>
                      <strong>{p.title}</strong> ({p.category})
                    </span>
                    <button
                      className="danger-btn"
                      onClick={() =>
                        persist({ ...data, projects: data.projects.filter((x) => x.id !== p.id) })
                      }
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}
              </div>
            )}

            {activeTab === 'experiences' && (
              <div className="form-grid">
                <form onSubmit={addExperience} className="form-grid">
                  <input
                    className="input"
                    placeholder="Role"
                    value={newExp.role}
                    onChange={(e) => setNewExp({ ...newExp, role: e.target.value })}
                  />
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
                    <input
                      className="input"
                      placeholder="Company"
                      value={newExp.company}
                      onChange={(e) => setNewExp({ ...newExp, company: e.target.value })}
                    />
                    <input
                      className="input"
                      placeholder="Period (MM/YYYY - MM/YYYY)"
                      value={newExp.period}
                      onChange={(e) => setNewExp({ ...newExp, period: e.target.value })}
                    />
                  </div>
                  <input
                    className="input"
                    placeholder="Location"
                    value={newExp.location}
                    onChange={(e) => setNewExp({ ...newExp, location: e.target.value })}
                  />
                  <textarea
                    className="textarea"
                    placeholder="Highlights (one bullet per line)"
                    value={newExp.highlights}
                    onChange={(e) => setNewExp({ ...newExp, highlights: e.target.value })}
                  />
                  <button type="submit" className="btn-primary">
                    <Plus size={16} /> Add Experience
                  </button>
                </form>
                {data.experiences.map((exp) => (
                  <div key={exp.id} className="admin-item-row">
                    <span>
                      <strong>{exp.role}</strong> — {exp.company}
                    </span>
                    <button
                      className="danger-btn"
                      onClick={() =>
                        persist({
                          ...data,
                          experiences: data.experiences.filter((x) => x.id !== exp.id),
                        })
                      }
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}
              </div>
            )}

            {activeTab === 'certificates' && (
              <div className="form-grid">
                <form onSubmit={addCertificate} className="form-grid">
                  <input
                    className="input"
                    placeholder="Certificate Title"
                    value={newCert.title}
                    onChange={(e) => setNewCert({ ...newCert, title: e.target.value })}
                  />
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
                    <input
                      className="input"
                      placeholder="Issuer"
                      value={newCert.issuer}
                      onChange={(e) => setNewCert({ ...newCert, issuer: e.target.value })}
                    />
                    <input
                      className="input"
                      placeholder="Year / Date"
                      value={newCert.date}
                      onChange={(e) => setNewCert({ ...newCert, date: e.target.value })}
                    />
                  </div>
                  <input
                    className="input"
                    placeholder="Certificate Image URL (optional)"
                    value={newCert.imageUrl}
                    onChange={(e) => setNewCert({ ...newCert, imageUrl: e.target.value })}
                  />
                  <textarea
                    className="textarea"
                    placeholder="Details"
                    value={newCert.details}
                    onChange={(e) => setNewCert({ ...newCert, details: e.target.value })}
                  />
                  <button type="submit" className="btn-primary">
                    <Plus size={16} /> Add Certificate
                  </button>
                </form>
                {data.certificates.map((c) => (
                  <div key={c.id} className="admin-item-row">
                    <span>
                      <strong>{c.title}</strong> — {c.issuer}
                    </span>
                    <button
                      className="danger-btn"
                      onClick={() =>
                        persist({
                          ...data,
                          certificates: data.certificates.filter((x) => x.id !== c.id),
                        })
                      }
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}
              </div>
            )}

            {activeTab === 'languages' && (
              <div className="form-grid">
                {data.languages.map((lang) => (
                  <div key={lang.id} className="surface-card" style={{ padding: '0.9rem' }}>
                    <div className="lang-header">
                      <strong>
                        {lang.name} ({lang.progress}%)
                      </strong>
                      <input
                        type="range"
                        min="10"
                        max="100"
                        value={lang.progress}
                        onChange={(e) => updateLangProgress(lang.id, e.target.value)}
                      />
                    </div>
                    <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.4rem' }}>
                      <input
                        className="input"
                        placeholder={`Add completed ${lang.name} topic...`}
                        value={topicInput[lang.id] || ''}
                        onChange={(e) =>
                          setTopicInput({ ...topicInput, [lang.id]: e.target.value })
                        }
                      />
                      <button
                        type="button"
                        className="btn-ghost"
                        onClick={() => addTopicToLanguage(lang.id)}
                      >
                        <Plus size={14} /> Add
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {activeTab === 'profile' && (
              <div className="form-grid">
                <label className="muted-text">GitHub Username</label>
                <input
                  className="input"
                  value={data.profile.githubUsername}
                  onChange={(e) =>
                    setData({
                      ...data,
                      profile: { ...data.profile, githubUsername: e.target.value },
                    })
                  }
                />
                <label className="muted-text">LeetCode Username</label>
                <input
                  className="input"
                  value={data.profile.leetcodeUsername}
                  onChange={(e) =>
                    setData({
                      ...data,
                      profile: { ...data.profile, leetcodeUsername: e.target.value },
                    })
                  }
                />
                <label className="muted-text">GitRoll Score</label>
                <input
                  className="input"
                  value={data.profile.gitrollScore}
                  onChange={(e) =>
                    setData({
                      ...data,
                      profile: { ...data.profile, gitrollScore: e.target.value },
                    })
                  }
                />
                <label className="muted-text">Current DSA Focus</label>
                <input
                  className="input"
                  value={data.profile.dsaFocus}
                  onChange={(e) =>
                    setData({ ...data, profile: { ...data.profile, dsaFocus: e.target.value } })
                  }
                />
                <button
                  type="button"
                  className="btn-primary"
                  disabled={saving}
                  onClick={() => persist(data)}
                >
                  <Save size={16} /> {saving ? 'Saving...' : 'Save Profile Settings'}
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
