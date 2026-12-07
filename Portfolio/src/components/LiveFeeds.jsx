import { useEffect, useState } from 'react';
import {
  Github,
  Linkedin,
  Award,
  Code2,
  ExternalLink,
  Star,
  GitFork,
  Activity,
  RefreshCw,
} from 'lucide-react';

export default function LiveFeeds({ profile }) {
  const [ghUser, setGhUser] = useState(null);
  const [ghRepos, setGhRepos] = useState([]);
  const [ghError, setGhError] = useState('');

  const [lcStats, setLcStats] = useState(null);
  const [lcRecent, setLcRecent] = useState([]);
  const [lcLoading, setLcLoading] = useState(true);
  const [lcError, setLcError] = useState('');

  const fetchGitHub = async () => {
    if (!profile.githubUsername) return;
    try {
      setGhError('');
      const [uRes, rRes] = await Promise.all([
        fetch(`https://api.github.com/users/${profile.githubUsername}`),
        fetch(
          `https://api.github.com/users/${profile.githubUsername}/repos?sort=updated&per_page=6`
        ),
      ]);
      if (!uRes.ok) throw new Error('GitHub API limit or user not found');
      const uData = await uRes.json();
      const rData = rRes.ok ? await rRes.json() : [];
      setGhUser(uData);
      setGhRepos(Array.isArray(rData) ? rData : []);
    } catch (err) {
      setGhError(err.message);
    }
  };

  const fetchLeetCode = async () => {
    if (!profile.leetcodeUsername) return;
    setLcLoading(true);
    setLcError('');
    try {
      const res = await fetch(
        `https://leetcode-stats-api.herokuapp.com/${profile.leetcodeUsername}`
      );
      if (!res.ok) throw new Error('LeetCode feed temporarily unavailable');
      const data = await res.json();
      if (data.status === 'error') {
        throw new Error(data.message || 'LeetCode user not found');
      }
      setLcStats(data);

      try {
        const subRes = await fetch(
          `https://alfa-leetcode-api.onrender.com/${profile.leetcodeUsername}/acSubmission?limit=5`
        );
        if (subRes.ok) {
          const subJson = await subRes.json();
          if (Array.isArray(subJson?.submission)) {
            setLcRecent(subJson.submission);
          }
        }
      } catch {
        setLcRecent([]);
      }
    } catch (err) {
      setLcError(err.message);
    } finally {
      setLcLoading(false);
    }
  };

  useEffect(() => {
    fetchGitHub();
  }, [profile.githubUsername]);

  useEffect(() => {
    fetchLeetCode();
  }, [profile.leetcodeUsername]);

  return (
    <section id="profiles" className="section">
      <div className="section-head">
        <div>
          <span className="eyebrow">Live Developer Ecosystem</span>
          <h2>Profile Cards &amp; Live Coding Feeds</h2>
        </div>
        <button className="btn-ghost" onClick={() => { fetchGitHub(); fetchLeetCode(); }}>
          <RefreshCw size={15} /> Refresh Live Feeds
        </button>
      </div>

      <div className="cards-grid-4">
        <a
          href={profile.linkedinUrl}
          target="_blank"
          rel="noreferrer"
          className="surface-card profile-card"
        >
          <div className="card-top">
            <span className="icon-box">
              <Linkedin size={17} />
            </span>
            <ExternalLink size={15} className="muted-icon" />
          </div>
          <h3>LinkedIn</h3>
          <p className="card-sub">
            Google Student Ambassador 2026 • ABB Digital Transformation • 1,000+ DevPath Network
          </p>
          <span className="card-cta">Connect on LinkedIn →</span>
        </a>

        <a
          href={profile.gitrollUrl}
          target="_blank"
          rel="noreferrer"
          className="surface-card profile-card"
        >
          <div className="card-top">
            <span className="icon-box">
              <Award size={17} />
            </span>
            <span className="mono-badge">{profile.gitrollScore} / 10</span>
          </div>
          <h3>GitRoll Score</h3>
          <p className="card-sub">
            Verified code quality, open-source consistency, and engineering impact across repositories.
          </p>
          <span className="card-cta">View Engineering Profile →</span>
        </a>

        <a
          href={`https://github.com/${profile.githubUsername}`}
          target="_blank"
          rel="noreferrer"
          className="surface-card profile-card"
        >
          <div className="card-top">
            <span className="icon-box">
              <Github size={17} />
            </span>
            <span className="mono-badge">
              {ghUser ? `${ghUser.public_repos} Repos` : 'Live'}
            </span>
          </div>
          <h3>GitHub (@{profile.githubUsername})</h3>
          <p className="card-sub">
            {ghUser
              ? `${ghUser.followers} followers • ${ghUser.public_repos} public repositories`
              : ghError || 'Loading live GitHub profile...'}
          </p>
          <span className="card-cta">Explore Repositories →</span>
        </a>

        <a
          href={`https://www.leetcode.com/${profile.leetcodeUsername}`}
          target="_blank"
          rel="noreferrer"
          className="surface-card profile-card"
        >
          <div className="card-top">
            <span className="icon-box">
              <Code2 size={17} />
            </span>
            <span className="mono-badge">
              {lcStats ? `${lcStats.totalSolved} Solved` : 'DSA'}
            </span>
          </div>
          <h3>LeetCode (@{profile.leetcodeUsername})</h3>
          <p className="card-sub">{profile.dsaFocus}</p>
          <span className="card-cta">View DSA Profile →</span>
        </a>
      </div>

      <div className="secondary-links">
        {profile.hackerrankUrl && (
          <a href={profile.hackerrankUrl} target="_blank" rel="noreferrer" className="btn-ghost">
            <Code2 size={15} /> HackerRank (@ap8548328)
          </a>
        )}
        {profile.huggingfaceUrl && (
          <a href={profile.huggingfaceUrl} target="_blank" rel="noreferrer" className="btn-ghost">
            <Award size={15} /> Hugging Face (@starkbyte45896)
          </a>
        )}
        {profile.youtubeUrl && (
          <a href={profile.youtubeUrl} target="_blank" rel="noreferrer" className="btn-ghost">
            <ExternalLink size={15} /> YouTube
          </a>
        )}
      </div>

      <div className="feeds-split">
        <div className="surface-card">
          <div className="panel-header">
            <div className="panel-title">
              <Activity size={17} className="accent-icon" />
              <h3>Live LeetCode DSA Feed</h3>
            </div>
            <span className="live-badge">LIVE</span>
          </div>

          {lcLoading ? (
            <p className="muted-text">Fetching live LeetCode stats for @{profile.leetcodeUsername}...</p>
          ) : lcError ? (
            <div className="fallback-box">
              <p>{lcError}</p>
              <small>
                Open Admin to update your exact LeetCode username if different from{' '}
                <code>{profile.leetcodeUsername}</code>.
              </small>
            </div>
          ) : (
            <>
              <div className="lc-stats-row">
                <div className="lc-stat">
                  <span className="lc-num">{lcStats.totalSolved}</span>
                  <span className="lc-label">Total Solved</span>
                </div>
                <div className="lc-stat easy">
                  <span className="lc-num">{lcStats.easySolved}</span>
                  <span className="lc-label">Easy</span>
                </div>
                <div className="lc-stat medium">
                  <span className="lc-num">{lcStats.mediumSolved}</span>
                  <span className="lc-label">Medium</span>
                </div>
                <div className="lc-stat hard">
                  <span className="lc-num">{lcStats.hardSolved}</span>
                  <span className="lc-label">Hard</span>
                </div>
              </div>

              {lcRecent.length > 0 ? (
                <div className="lc-recent-list">
                  <h4>Recent Accepted Submissions</h4>
                  {lcRecent.map((item, idx) => (
                    <a
                      key={idx}
                      href={`https://leetcode.com/problems/${item.titleSlug}/`}
                      target="_blank"
                      rel="noreferrer"
                      className="lc-recent-item"
                    >
                      <span>{item.title}</span>
                      <span className="stack-pill">{item.lang || 'Accepted'}</span>
                    </a>
                  ))}
                </div>
              ) : (
                <p className="muted-text" style={{ marginTop: '0.85rem' }}>
                  Acceptance Rate: <strong>{lcStats.acceptanceRate}%</strong> • Ranking:{' '}
                  <strong>#{lcStats.ranking?.toLocaleString()}</strong>
                </p>
              )}
            </>
          )}
        </div>

        <div className="surface-card">
          <div className="panel-header">
            <div className="panel-title">
              <Github size={17} className="accent-icon" />
              <h3>Live GitHub Repositories</h3>
            </div>
            <span className="live-badge">LIVE</span>
          </div>

          {ghError ? (
            <p className="muted-text">{ghError}</p>
          ) : (
            <div className="repo-list">
              {ghRepos.map((repo) => (
                <a
                  key={repo.id}
                  href={repo.html_url}
                  target="_blank"
                  rel="noreferrer"
                  className="repo-item"
                >
                  <div className="repo-top">
                    <strong>{repo.name}</strong>
                    <span className="repo-meta">
                      <Star size={12} /> {repo.stargazers_count} &nbsp;
                      <GitFork size={12} /> {repo.forks_count}
                    </span>
                  </div>
                  <p>{repo.description || 'Engineering repository'}</p>
                  {repo.language && <span className="stack-pill">{repo.language}</span>}
                </a>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
