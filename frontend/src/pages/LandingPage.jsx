import { useNavigate } from 'react-router-dom';
import { RiStickyNoteLine } from 'react-icons/ri';
import { BsArrowUpRight } from 'react-icons/bs';

const LandingPage = () => {
  const navigate = useNavigate();

  return (
    <div className="lp">
      {/* ─── NAV ─── */}
      <nav className="lp-nav">
        <div className="lp-nav-brand">
          <RiStickyNoteLine className="lp-brand-icon" />
          <span>Smart Notes</span>
        </div>

        <div className="lp-nav-btns">
          <button className="lp-btn-outline" onClick={() => navigate('/login')}>Sign in</button>
          <button className="lp-btn-dark" onClick={() => navigate('/register')}>Sign up</button>
        </div>
      </nav>

      {/* ─── HERO ─── */}
      <section className="lp-hero">
        {/* Background image */}
        <div className="lp-hero-bg">
          <img src="/hero-bg.png" alt="" />
          <div className="lp-hero-gradient" />
        </div>

        {/* Badge */}
        <div className="lp-badge">
          <span className="lp-badge-tag">Smart Notes</span>
          <span className="lp-badge-text">Take your productivity to the next level</span>
        </div>

        {/* Heading */}
        <h1 className="lp-heading">
          Take Control and Streamline<br />
          Your Workflow with Smart Notes
        </h1>

        {/* Subtitle */}
        <p className="lp-subtitle">
          Stay on top of your tasks with our simple and intuitive note manager.
        </p>

        {/* CTA row */}
        <div className="lp-cta-row">
          <button className="lp-cta-btn" onClick={() => navigate('/register')}>
            <RiStickyNoteLine /> Get Started
          </button>
          <div className="lp-cta-stat">
            <span className="lp-stat-number">1M</span>
            <span className="lp-stat-label">users every<br/>month</span>
          </div>
        </div>

        {/* ─── FLOATING CARDS ─── */}

        {/* Card 1: Completed Tasks (left) */}
        <div className="lp-float lp-float-left">
          <div className="lp-float-header">Completed Tasks</div>
          <div className="lp-float-row">
            <span className="lp-float-icon">📋</span>
            <span className="lp-float-big">327</span>
            <span className="lp-float-trend">+11.02 <BsArrowUpRight /></span>
          </div>
          <div className="lp-float-sub">1391 points left to become a senior</div>
        </div>

        {/* Card 2: Project Statistic (right) */}
        <div className="lp-float lp-float-right">
          <div className="lp-float-header">
            <span>📊 Project Statistic</span>
            <span className="lp-float-drop">All time ▾</span>
          </div>
          <div className="lp-gauge-wrap">
            <svg viewBox="0 0 120 120" className="lp-gauge">
              <circle cx="60" cy="60" r="50" fill="none" stroke="#e8e4de" strokeWidth="10" />
              <circle cx="60" cy="60" r="50" fill="none" stroke="#1a1a1a" strokeWidth="10"
                strokeDasharray="314" strokeDashoffset="88" strokeLinecap="round"
                transform="rotate(-90 60 60)" />
            </svg>
            <div className="lp-gauge-label">72<span>%</span></div>
          </div>
          <div className="lp-gauge-stats">
            <div><span className="lp-gs-label">Completed</span><br/><strong>62%</strong></div>
            <div><span className="lp-gs-label">In progress</span><br/><strong>32%</strong></div>
          </div>
        </div>

        {/* Card 3: Task analytics (bottom center) */}
        <div className="lp-float lp-float-bottom">
          <div className="lp-float-header">Task analytics</div>
          <div className="lp-chart">
            <svg viewBox="0 0 200 80" className="lp-chart-svg">
              <polyline points="0,60 30,55 60,50 90,45 120,48 150,30 180,25 200,20"
                fill="none" stroke="#e85d75" strokeWidth="2" />
              <polyline points="0,70 30,68 60,65 90,60 120,55 150,50 180,35 200,30"
                fill="none" stroke="#aaa" strokeWidth="1.5" strokeDasharray="4" />
            </svg>
            <span className="lp-chart-badge">+23%</span>
          </div>
        </div>
      </section>
    </div>
  );
};

export default LandingPage;
