import { useState, useEffect, useRef } from "react";
import { registerUser, loginUser, getProfile, updateProfile, buyPlan } from "../src/services/api";

const NAV_LINKS = ["Features", "Pricing", "Community", "Docs", "Blog"];

const FEATURES = [
  {
    icon: "⚡",
    title: "Edge-Optimized CDN",
    desc: "Deploy to 300+ PoPs worldwide. Your content loads in under 50ms globally — guaranteed.",
    color: "#f0fdf4",
    accent: "#16a34a",
  },
  {
    icon: "🔒",
    title: "Zero-Config SSL",
    desc: "Automatic HTTPS for every project. Wildcard certificates, custom domains, instant provisioning.",
    color: "#eff6ff",
    accent: "#2563eb",
  },
  {
    icon: "🔄",
    title: "Git-Driven Deploys",
    desc: "Push to main, we handle the rest. Instant rollbacks, branch previews, and atomic deploys.",
    color: "#faf5ff",
    accent: "#7c3aed",
  },
  {
    icon: "📊",
    title: "Real-Time Analytics",
    desc: "Traffic, errors, performance — all in one dashboard. No sampling, full fidelity data.",
    color: "#fff7ed",
    accent: "#ea580c",
  },
  {
    icon: "🤝",
    title: "Team Collaboration",
    desc: "Granular permissions, shared environments, and audit logs for every action your team takes.",
    color: "#fdf2f8",
    accent: "#db2777",
  },
  {
    icon: "🧩",
    title: "Plugin Ecosystem",
    desc: "200+ integrations. Connect to databases, auth providers, CMS platforms, and monitoring tools.",
    color: "#f0fdfa",
    accent: "#0d9488",
  },
];

const PLANS = [
  {
    name: "Hobby",
    price: "0",
    period: "forever",
    desc: "Perfect for side projects and experiments.",
    features: ["3 projects", "100GB bandwidth", "Shared CDN", "Community support", "Auto SSL"],
    cta: "Start free",
    featured: false,
  },
  {
    name: "Pro",
    price: "19",
    period: "per month",
    desc: "For developers who ship fast and need reliability.",
    features: ["Unlimited projects", "1TB bandwidth", "Priority CDN", "Email support", "Auto SSL", "Team of 5", "Analytics"],
    cta: "Start 14-day trial",
    featured: true,
  },
  {
    name: "Enterprise",
    price: "99",
    period: "per month",
    desc: "For teams with custom needs and SLA requirements.",
    features: ["Everything in Pro", "Unlimited bandwidth", "Dedicated infra", "SLA 99.99%", "SSO / SAML", "Audit logs", "24/7 support"],
    cta: "Contact sales",
    featured: false,
  },
];

const TESTIMONIALS = [
  {
    quote: "We cut our deploy pipeline from 40 minutes to under 2. The git integration is seamless and rollbacks have saved us twice already.",
    name: "Priya Natarajan",
    role: "CTO, Loopback Labs",
    avatar: "PN",
    avatarBg: "#dbeafe",
    avatarColor: "#1d4ed8",
  },
  {
    quote: "Migrated our entire infrastructure in a weekend. The community forums are genuinely helpful — real engineers, real answers.",
    name: "Marcus Elsworth",
    role: "Lead DevOps, Meridian",
    avatar: "ME",
    avatarBg: "#f3e8ff",
    avatarColor: "#6d28d9",
  },
  {
    quote: "The analytics alone are worth the price. We finally understand where our traffic comes from and where it drops off.",
    name: "Sofia Brandt",
    role: "Founder, Silo Studio",
    avatar: "SB",
    avatarBg: "#dcfce7",
    avatarColor: "#15803d",
  },
];

const STATS = [
  { value: "2.4M", label: "Deployments monthly" },
  { value: "99.99%", label: "Uptime SLA" },
  { value: "300+", label: "Global edge nodes" },
  { value: "58k", label: "Active developers" },
];

function useInView(ref, threshold = 0.15) {
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const obs = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) setInView(true); },
      { threshold }
    );
    if (ref.current) obs.observe(ref.current);
    return () => obs.disconnect();
  }, []);
  return inView;
}

function AnimSection({ children, delay = 0, className = "" }) {
  const ref = useRef();
  const inView = useInView(ref);
  return (
    <div
      ref={ref}
      className={className}
      style={{
        opacity: inView ? 1 : 0,
        transform: inView ? "translateY(0)" : "translateY(28px)",
        transition: `opacity 0.6s ease ${delay}ms, transform 0.6s ease ${delay}ms`,
      }}
    >
      {children}
    </div>
  );
}

export default function HostingSite() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [annual, setAnnual] = useState(false);
  const [activePlan, setActivePlan] = useState(1);

  // Added App State
  const [view, setView] = useState("home"); // 'home', 'login', 'register', 'profile'
  const [token, setToken] = useState(localStorage.getItem("token"));
  const [authForm, setAuthForm] = useState({ name: "", email: "", password: "" });
  const [profileData, setProfileData] = useState({ name: "", email: "", mobile: "", plan: {} });
  const [isEditing, setIsEditing] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Fetch profile logic
  useEffect(() => {
    if (token && view === "profile") {
      getProfile().then(res => setProfileData(res.data)).catch(console.error);
    }
  }, [token, view]);

  const discountedPrice = (p) =>
    p === "0" ? "0" : Math.round(parseInt(p) * 0.8);

  const handleLogout = () => {
    localStorage.removeItem("token");
    setToken(null);
    setView("home");
  };

  const handleAuth = async (e, type) => {
    e.preventDefault();
    try {
      if (type === "register") {
        await registerUser(authForm);
        alert("Registered! Please log in.");
        setView("login");
      } else {
        const res = await loginUser({ email: authForm.email, password: authForm.password });
        localStorage.setItem("token", res.data.token);
        setToken(res.data.token);
        setView("home");
      }
    } catch (err) {
      alert(err.response?.data?.message || "An error occurred");
    }
  };

  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    try {
      const res = await updateProfile({ name: profileData.name, email: profileData.email, mobile: profileData.mobile });
      setProfileData(res.data);
      setIsEditing(false);
      alert("Profile updated!");
    } catch (err) {
      alert("Failed to update profile");
    }
  };

  const handleBuyPlan = async (planName) => {
    if (!token) return setView("login");
    if (planName === "Hobby") return alert("You are already on the free tier.");
    
    try {
      const res = await buyPlan(planName);
      alert(res.data.message);
      if (view === "profile") {
        getProfile().then(res => setProfileData(res.data));
      } else {
        setView("profile"); // Redirect to profile to see the new plan
      }
    } catch (err) {
      alert("Failed to purchase plan");
    }
  };

  return (
    <div style={{ fontFamily: "'DM Sans', 'Helvetica Neue', sans-serif", background: "#ffffff", color: "#0f172a", overflowX: "hidden" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,300;0,9..40,400;0,9..40,500;0,9..40,600;1,9..40,300&family=Space+Grotesk:wght@500;600;700&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        :root {
          --brand: #0ea5e9;
          --brand-dark: #0284c7;
          --brand-light: #e0f2fe;
          --ink: #0f172a;
          --muted: #64748b;
          --border: #e2e8f0;
          --surface: #f8fafc;
        }
        html { scroll-behavior: smooth; }
        a { text-decoration: none; color: inherit; }
        .btn-primary {
          display: inline-flex; align-items: center; gap: 6px;
          background: var(--brand); color: #fff;
          padding: 10px 22px; border-radius: 8px; font-size: 15px; font-weight: 500;
          border: none; cursor: pointer;
          transition: background 0.2s, transform 0.15s;
        }
        .btn-primary:hover { background: var(--brand-dark); transform: translateY(-1px); }
        .btn-outline {
          display: inline-flex; align-items: center; gap: 6px;
          background: transparent; color: var(--ink);
          padding: 10px 22px; border-radius: 8px; font-size: 15px; font-weight: 500;
          border: 1.5px solid var(--border); cursor: pointer;
          transition: border-color 0.2s, background 0.2s, transform 0.15s;
        }
        .btn-outline:hover { border-color: var(--brand); background: var(--brand-light); transform: translateY(-1px); }
        .tag {
          display: inline-flex; align-items: center; gap: 6px;
          background: var(--brand-light); color: var(--brand-dark);
          padding: 5px 12px; border-radius: 999px; font-size: 13px; font-weight: 500;
          letter-spacing: 0.01em;
        }
        .section-label {
          font-family: 'Space Grotesk', sans-serif;
          font-size: 13px; font-weight: 600; letter-spacing: 0.08em;
          text-transform: uppercase; color: var(--brand); margin-bottom: 12px;
          display: block;
        }
        h2.display {
          font-family: 'Space Grotesk', sans-serif;
          font-size: clamp(28px, 4vw, 44px); font-weight: 700; color: var(--ink);
          line-height: 1.15; letter-spacing: -0.02em;
        }
        .grid-dots {
          background-image: radial-gradient(circle, #cbd5e1 1px, transparent 1px);
          background-size: 28px 28px;
        }
        .card {
          background: #fff; border: 1px solid var(--border);
          border-radius: 14px; padding: 28px;
          transition: box-shadow 0.2s, transform 0.2s;
        }
        .card:hover { box-shadow: 0 8px 32px rgba(14,165,233,0.1); transform: translateY(-3px); }
        .plan-card {
          background: #fff; border: 1.5px solid var(--border);
          border-radius: 16px; padding: 32px; position: relative;
          transition: box-shadow 0.2s, transform 0.2s, border-color 0.2s;
          cursor: pointer;
        }
        .plan-card.active {
          border-color: var(--brand); box-shadow: 0 0 0 4px rgba(14,165,233,0.12);
        }
        .plan-card:hover { transform: translateY(-4px); }
        nav { transition: all 0.3s; }
        .toggle-pill {
          display: inline-flex; background: var(--surface); border: 1px solid var(--border);
          border-radius: 999px; padding: 3px;
        }
        .toggle-pill button {
          padding: 6px 18px; border-radius: 999px; font-size: 14px; font-weight: 500;
          border: none; cursor: pointer; background: transparent; color: var(--muted);
          transition: all 0.2s;
        }
        .toggle-pill button.active-tab { background: var(--brand); color: #fff; }
        .stat-card {
          text-align: center; padding: 24px 16px;
          border-right: 1px solid var(--border);
        }
        .stat-card:last-child { border-right: none; }
        @media (max-width: 768px) {
          .stat-card { border-right: none; border-bottom: 1px solid var(--border); }
          .stat-card:last-child { border-bottom: none; }
        }
        .testimonial-card {
          background: var(--surface); border: 1px solid var(--border);
          border-radius: 14px; padding: 28px;
        }
        footer a:hover { color: var(--brand); }
        .hero-glow {
          position: absolute; width: 600px; height: 600px; border-radius: 50%;
          background: radial-gradient(circle, rgba(14,165,233,0.15), transparent 70%);
          pointer-events: none;
        }
        .code-block {
          background: #0f172a; border-radius: 10px; padding: 20px 24px;
          font-family: 'JetBrains Mono', 'Fira Code', monospace;
          font-size: 13px; line-height: 1.7; color: #94a3b8;
          border: 1px solid #1e293b;
        }
        .code-block .kw { color: #7dd3fc; }
        .code-block .str { color: #86efac; }
        .code-block .fn { color: #fbbf24; }
        .code-block .cm { color: #475569; }
        .mobile-menu {
          position: fixed; inset: 0; background: #fff; z-index: 100;
          display: flex; flex-direction: column;
        }
        .nav-wrapper {
          position: fixed; top: 0; left: 0; right: 0; z-index: 50;
        }
        .nav-inner {
          max-width: 1200px; margin: 0 auto;
          padding: 0 24px; height: 64px;
          display: flex; align-items: center; justify-content: space-between;
        }
        .nav-links { display: flex; gap: 32px; align-items: center; }
        .nav-ctas  { display: flex; gap: 10px; align-items: center; }
        .hamburger {
          display: none; flex-direction: column; justify-content: center;
          gap: 5px; width: 36px; height: 36px; background: none;
          border: 1.5px solid var(--border); border-radius: 8px;
          cursor: pointer; padding: 8px; transition: border-color 0.2s;
        }
        .hamburger:hover { border-color: var(--brand); }
        .hamburger span {
          display: block; height: 1.5px; background: var(--ink);
          border-radius: 2px; transition: transform 0.25s, opacity 0.25s;
          transform-origin: center;
        }
        .hamburger.open span:nth-child(1) { transform: translateY(6.5px) rotate(45deg); }
        .hamburger.open span:nth-child(2) { opacity: 0; transform: scaleX(0); }
        .hamburger.open span:nth-child(3) { transform: translateY(-6.5px) rotate(-45deg); }
        .drawer-overlay {
          position: fixed; inset: 0; background: rgba(15,23,42,0.4);
          z-index: 90; backdrop-filter: blur(4px);
          animation: fadeIn 0.2s ease;
        }
        .drawer {
          position: fixed; top: 0; right: 0; bottom: 0; width: min(80vw, 300px);
          background: #fff; z-index: 95; box-shadow: -8px 0 40px rgba(0,0,0,0.12);
          display: flex; flex-direction: column;
          animation: slideIn 0.25s ease;
        }
        @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
        @keyframes slideIn { from { transform: translateX(100%); } to { transform: translateX(0); } }
        .drawer-header {
          display: flex; align-items: center; justify-content: space-between;
          padding: 16px 20px; border-bottom: 1px solid var(--border);
          height: 64px;
        }
        .drawer-links { padding: 12px 12px; display: flex; flex-direction: column; gap: 2px; flex: 1; }
        .drawer-link {
          display: flex; align-items: center; padding: 12px 12px;
          font-size: 15px; font-weight: 500; color: var(--ink);
          border-radius: 8px; text-decoration: none;
          transition: background 0.15s, color 0.15s;
        }
        .drawer-link:hover { background: var(--brand-light); color: var(--brand-dark); }
        .drawer-footer {
          padding: 16px 20px; border-top: 1px solid var(--border);
          display: flex; flex-direction: column; gap: 10px;
        }
        .close-btn {
          width: 32px; height: 32px; border-radius: 8px; border: 1.5px solid var(--border);
          background: none; cursor: pointer; display: flex; align-items: center; justify-content: center;
          font-size: 18px; color: var(--muted); line-height: 1;
          transition: border-color 0.2s, color 0.2s;
        }
        .close-btn:hover { border-color: var(--brand); color: var(--brand); }
        @media (max-width: 768px) {
          .nav-links { display: none; }
          .nav-ctas  { display: none; }
          .hamburger { display: flex; }
        }
      `}</style>

      {/* ─── NAV ─────────────────────────────────────────────── */}
      <div className="nav-wrapper" style={{
        background: scrolled ? "rgba(255,255,255,0.95)" : "transparent",
        backdropFilter: scrolled ? "blur(12px)" : "none",
        borderBottom: scrolled ? "1px solid var(--border)" : "none",
        transition: "all 0.3s",
      }}>
        <nav className="nav-inner">
          {/* Logo */}
          <div style={{ display: "flex", alignItems: "center", gap: 8, cursor: "pointer" }} onClick={() => setView("home")}>
            <div style={{ width: 30, height: 30, borderRadius: 8, background: "var(--brand)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
              <span style={{ color: "#fff", fontSize: 15, fontWeight: 700 }}>H</span>
            </div>
            <span style={{ fontFamily: "'Space Grotesk', sans-serif", fontWeight: 700, fontSize: 18, color: "var(--ink)" }}>Hostly</span>
          </div>

          {/* Desktop links */}
          <div className="nav-links">
            {NAV_LINKS.map(l => (
              <a key={l} href={`#${l.toLowerCase()}`} onClick={() => setView("home")}
                style={{ fontSize: 14, fontWeight: 500, color: "var(--muted)", transition: "color 0.2s" }}
                onMouseEnter={e => e.target.style.color = "var(--ink)"}
                onMouseLeave={e => e.target.style.color = "var(--muted)"}>{l}</a>
            ))}
          </div>

          {/* Desktop CTAs */}
          <div className="nav-ctas">
            {token ? (
              <>
                <button className="btn-outline" onClick={() => setView("profile")} style={{ padding: "8px 18px", fontSize: 14 }}>Profile</button>
                <button className="btn-primary" onClick={handleLogout} style={{ padding: "8px 18px", fontSize: 14, background: "#ef4444" }}>Logout</button>
              </>
            ) : (
              <>
                <button className="btn-outline" onClick={() => setView("login")} style={{ padding: "8px 18px", fontSize: 14 }}>Log in</button>
                <button className="btn-primary" onClick={() => setView("register")} style={{ padding: "8px 18px", fontSize: 14 }}>Get started →</button>
              </>
            )}
          </div>

          {/* Mobile hamburger */}
          <button
            className={`hamburger ${menuOpen ? "open" : ""}`}
            onClick={() => setMenuOpen(o => !o)}
            aria-label="Toggle menu"
          >
            <span /><span /><span />
          </button>
        </nav>
      </div>

      {/* ─── MOBILE DRAWER ───────────────────────────────────── */}
      {menuOpen && (
        <>
          <div className="drawer-overlay" onClick={() => setMenuOpen(false)} />
          <div className="drawer">
            <div className="drawer-header">
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <div style={{ width: 28, height: 28, borderRadius: 7, background: "var(--brand)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <span style={{ color: "#fff", fontSize: 13, fontWeight: 700 }}>H</span>
                </div>
                <span style={{ fontFamily: "'Space Grotesk', sans-serif", fontWeight: 700, fontSize: 17, color: "var(--ink)" }}>Hostly</span>
              </div>
              <button className="close-btn" onClick={() => setMenuOpen(false)} aria-label="Close menu">✕</button>
            </div>

            <div className="drawer-links">
              {NAV_LINKS.map(l => (
                <a key={l} href={`#${l.toLowerCase()}`} className="drawer-link" onClick={() => { setMenuOpen(false); setView("home"); }}>{l}</a>
              ))}
            </div>

            <div className="drawer-footer">
              {token ? (
                <>
                  <button className="btn-outline" onClick={() => { setView("profile"); setMenuOpen(false); }} style={{ width: "100%", justifyContent: "center", fontSize: 15, padding: "11px 20px" }}>Profile</button>
                  <button className="btn-primary" onClick={() => { handleLogout(); setMenuOpen(false); }} style={{ width: "100%", justifyContent: "center", fontSize: 15, padding: "11px 20px", background: "#ef4444" }}>Logout</button>
                </>
              ) : (
                <>
                  <button className="btn-outline" onClick={() => { setView("login"); setMenuOpen(false); }} style={{ width: "100%", justifyContent: "center", fontSize: 15, padding: "11px 20px" }}>Log in</button>
                  <button className="btn-primary" onClick={() => { setView("register"); setMenuOpen(false); }} style={{ width: "100%", justifyContent: "center", fontSize: 15, padding: "11px 20px" }}>Get started →</button>
                </>
              )}
            </div>
          </div>
        </>
      )}

      {/* ─── APP VIEWS ───────────────────────────────────────── */}
      <div style={{ paddingTop: 80 }}>
        
        {/* LOGIN / REGISTER VIEW */}
        {(view === "login" || view === "register") && (
          <div style={{ 
            maxWidth: 420, margin: "60px auto", padding: 40, 
            background: "#fff", border: "1px solid var(--border)", 
            borderRadius: 16, boxShadow: "0 10px 25px rgba(0,0,0,0.05)",
            width: "100%"
          }}>
            <div style={{ textAlign: "center", marginBottom: 32 }}>
              <h2 className="display" style={{ fontSize: 28, marginBottom: 8 }}>
                {view === "login" ? "Welcome Back" : "Create Account"}
              </h2>
              <p style={{ color: "var(--muted)", fontSize: 15 }}>
                {view === "login" ? "Enter your details to access your dashboard." : "Sign up to start deploying in seconds."}
              </p>
            </div>

            <form onSubmit={(e) => handleAuth(e, view)} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              {view === "register" && (
                <div>
                  <label style={{ display: "block", fontSize: 13, fontWeight: 600, marginBottom: 6, color: "var(--ink)" }}>Full Name</label>
                  <input type="text" placeholder="John Doe" required 
                    style={{ width: "100%", padding: "12px 16px", borderRadius: 8, border: "1px solid var(--border)", fontSize: 15 }}
                    onChange={e => setAuthForm({...authForm, name: e.target.value})} />
                </div>
              )}
              
              <div>
                <label style={{ display: "block", fontSize: 13, fontWeight: 600, marginBottom: 6, color: "var(--ink)" }}>Email Address</label>
                <input type="email" placeholder="you@example.com" required 
                  style={{ width: "100%", padding: "12px 16px", borderRadius: 8, border: "1px solid var(--border)", fontSize: 15 }}
                  onChange={e => setAuthForm({...authForm, email: e.target.value})} />
              </div>

              <div>
                <label style={{ display: "block", fontSize: 13, fontWeight: 600, marginBottom: 6, color: "var(--ink)" }}>Password</label>
                <input type="password" placeholder="••••••••" required 
                  style={{ width: "100%", padding: "12px 16px", borderRadius: 8, border: "1px solid var(--border)", fontSize: 15 }}
                  onChange={e => setAuthForm({...authForm, password: e.target.value})} />
              </div>

              <button className="btn-primary" type="submit" style={{ width: "100%", justifyContent: "center", marginTop: 8, padding: "14px" }}>
                {view === "login" ? "Log In" : "Create Account"}
              </button>
            </form>

            <div style={{ marginTop: 24, textAlign: "center", paddingTop: 24, borderTop: "1px solid var(--border)" }}>
              <p style={{ fontSize: 14, color: "var(--muted)" }}>
                {view === "login" ? "Don't have an account? " : "Already have an account? "}
                <button 
                  onClick={() => setView(view === "login" ? "register" : "login")}
                  style={{ background: "none", border: "none", color: "var(--brand)", fontWeight: 600, cursor: "pointer", fontSize: 14 }}
                >
                  {view === "login" ? "Register here" : "Log in"}
                </button>
              </p>
            </div>
          </div>
        )}

        {/* PROFILE VIEW */}
        {view === "profile" && token && (
          <div style={{ maxWidth: 900, margin: "40px auto", padding: "0 24px", width: "100%" }}>
            <div style={{ marginBottom: 40 }}>
              <h2 className="display" style={{ fontSize: 32, marginBottom: 8 }}>My Dashboard</h2>
              <p style={{ color: "var(--muted)" }}>Manage your account settings and subscription plan.</p>
            </div>
            
            <div style={{ display: "grid", gap: 32, gridTemplateColumns: "repeat(auto-fit, minmax(350px, 1fr))" }}>
              
              {/* --- EDITABLE: Basic Information --- */}
              <div className="card" style={{ padding: 32 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24, borderBottom: "1px solid var(--border)", paddingBottom: 16 }}>
                  <h3 style={{ fontSize: 18, fontWeight: 600 }}>Profile Information</h3>
                  <button 
                    onClick={() => setIsEditing(!isEditing)} 
                    className={isEditing ? "btn-outline" : "btn-primary"}
                    style={{ padding: "6px 14px", fontSize: 13 }}
                  >
                    {isEditing ? "Cancel" : "Edit Profile"}
                  </button>
                </div>
                
                {isEditing ? (
                  <form onSubmit={handleProfileUpdate} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                    <div>
                      <label style={{ display: "block", fontSize: 13, color: "var(--muted)", marginBottom: 4 }}>Full Name</label>
                      <input type="text" value={profileData.name} onChange={e => setProfileData({...profileData, name: e.target.value})} 
                        style={{ width: "100%", padding: "10px", borderRadius: 6, border: "1px solid var(--brand)", outline: "none" }} />
                    </div>
                    <div>
                      <label style={{ display: "block", fontSize: 13, color: "var(--muted)", marginBottom: 4 }}>Email Address</label>
                      <input type="email" value={profileData.email} onChange={e => setProfileData({...profileData, email: e.target.value})} 
                        style={{ width: "100%", padding: "10px", borderRadius: 6, border: "1px solid var(--brand)", outline: "none" }} />
                    </div>
                    <div>
                      <label style={{ display: "block", fontSize: 13, color: "var(--muted)", marginBottom: 4 }}>Mobile Number</label>
                      <input type="tel" placeholder="+91 9876543210" value={profileData.mobile || ""} onChange={e => setProfileData({...profileData, mobile: e.target.value})} 
                        style={{ width: "100%", padding: "10px", borderRadius: 6, border: "1px solid var(--brand)", outline: "none" }} />
                    </div>
                    <button type="submit" className="btn-primary" style={{ marginTop: 8, justifyContent: "center" }}>Save Changes</button>
                  </form>
                ) : (
                  <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
                    <div>
                      <div style={{ fontSize: 12, color: "var(--muted)", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 4 }}>Full Name</div>
                      <div style={{ fontSize: 16, fontWeight: 500, color: "var(--ink)" }}>{profileData.name}</div>
                    </div>
                    <div>
                      <div style={{ fontSize: 12, color: "var(--muted)", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 4 }}>Email Address</div>
                      <div style={{ fontSize: 16, fontWeight: 500, color: "var(--ink)" }}>{profileData.email}</div>
                    </div>
                    <div>
                      <div style={{ fontSize: 12, color: "var(--muted)", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 4 }}>Mobile Number</div>
                      <div style={{ fontSize: 16, fontWeight: 500, color: "var(--ink)" }}>{profileData.mobile || "Not provided"}</div>
                    </div>
                  </div>
                )}
              </div>

              {/* --- READ-ONLY: Subscription Plan --- */}
              <div className="card" style={{ padding: 32, background: "var(--surface)" }}>
                <div style={{ marginBottom: 24, borderBottom: "1px solid var(--border)", paddingBottom: 16 }}>
                  <h3 style={{ fontSize: 18, fontWeight: 600 }}>Subscription Plan</h3>
                </div>
                
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 24 }}>
                  <div>
                    <div style={{ fontSize: 13, color: "var(--muted)", marginBottom: 4 }}>Current Plan</div>
                    <div style={{ fontSize: 28, fontWeight: 700, color: "var(--brand)", fontFamily: "'Space Grotesk', sans-serif" }}>
                      {profileData.plan?.name || "Hobby"}
                    </div>
                  </div>
                  <span className="tag" style={{ background: "#dcfce7", color: "#15803d", border: "1px solid #bbf7d0" }}>
                    Active
                  </span>
                </div>

                <div style={{ background: "#fff", border: "1px solid var(--border)", borderRadius: 8, padding: 16, display: "flex", flexDirection: "column", gap: 16 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <span style={{ fontSize: 14, color: "var(--muted)" }}>Purchase Date</span>
                    <span style={{ fontSize: 14, fontWeight: 600, color: "var(--ink)" }}>
                      {profileData.plan?.buyDate ? new Date(profileData.plan.buyDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : "Lifetime"}
                    </span>
                  </div>
                  
                  <div style={{ height: 1, background: "var(--border)" }}></div>

                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <span style={{ fontSize: 14, color: "var(--muted)" }}>Expiry Date</span>
                    <span style={{ fontSize: 14, fontWeight: 600, color: "var(--ink)" }}>
                      {profileData.plan?.expiryDate ? new Date(profileData.plan.expiryDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : "Never"}
                    </span>
                  </div>
                </div>

                <div style={{ marginTop: 24 }}>
                  <p style={{ fontSize: 13, color: "var(--muted)", lineHeight: 1.5 }}>
                    Plan details are strictly managed by billing. To upgrade your plan, please visit the pricing section on the homepage.
                  </p>
                </div>
              </div>

            </div>
          </div>
        )}

        {/* HOME VIEW */}
        {view === "home" && (
          <>
            {/* ─── HERO ─────────────────────────────────────────────── */}
            <section style={{ position: "relative", paddingTop: 140, paddingBottom: 100, textAlign: "center", overflow: "hidden" }} className="grid-dots">
              <div className="hero-glow" style={{ top: -200, left: "50%", transform: "translateX(-50%)" }} />
              <div style={{ maxWidth: 800, margin: "0 auto", padding: "0 24px", position: "relative" }}>
                <AnimSection>
                  <span className="tag">🚀 Now with 300+ edge nodes worldwide</span>
                </AnimSection>
                <AnimSection delay={80}>
                  <h1 style={{
                    fontFamily: "'Space Grotesk', sans-serif",
                    fontSize: "clamp(36px, 6vw, 72px)", fontWeight: 700,
                    lineHeight: 1.08, letterSpacing: "-0.03em", color: "var(--ink)",
                    margin: "24px 0 20px",
                  }}>
                    Host faster.<br />
                    <span style={{ color: "var(--brand)" }}>Ship with confidence.</span>
                  </h1>
                </AnimSection>
                <AnimSection delay={160}>
                  <p style={{ fontSize: "clamp(16px, 2vw, 20px)", color: "var(--muted)", lineHeight: 1.6, maxWidth: 560, margin: "0 auto 36px" }}>
                    The developer hosting platform built for performance and scale. Deploy in seconds, sleep soundly at night.
                  </p>
                </AnimSection>
                <AnimSection delay={240} style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
                  <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
                    <button className="btn-primary" style={{ fontSize: 16, padding: "13px 28px" }} onClick={() => !token && setView("register")}>Start deploying free →</button>
                    <button className="btn-outline" style={{ fontSize: 16, padding: "13px 28px" }}>▶ Watch demo</button>
                  </div>
                </AnimSection>
                <AnimSection delay={320}>
                  <p style={{ marginTop: 20, fontSize: 13, color: "var(--muted)" }}>No credit card required · Free forever for hobby projects</p>
                </AnimSection>
              </div>

              {/* Hero code preview */}
              <AnimSection delay={400}>
                <div style={{ maxWidth: 640, margin: "60px auto 0", padding: "0 24px" }}>
                  <div className="code-block" style={{ textAlign: "left" }}>
                    <div style={{ display: "flex", gap: 6, marginBottom: 16 }}>
                      {["#ef4444","#f59e0b","#22c55e"].map(c => (
                        <div key={c} style={{ width: 10, height: 10, borderRadius: "50%", background: c }} />
                      ))}
                    </div>
                    <div><span className="cm"># Install CLI</span></div>
                    <div><span className="fn">npm</span> install <span className="str">-g</span> hostly</div>
                    <div style={{ marginTop: 8 }}><span className="cm"># Deploy your project</span></div>
                    <div><span className="fn">hostly</span> <span className="kw">deploy</span> <span className="str">--prod</span></div>
                    <div style={{ marginTop: 8, color: "#22c55e" }}>✓ Build complete in 4.2s</div>
                    <div style={{ color: "#22c55e" }}>✓ Deployed to 312 edge nodes</div>
                    <div style={{ color: "#94a3b8" }}>→ <span style={{ color: "#7dd3fc" }}>https://myapp.hostly.io</span></div>
                  </div>
                </div>
              </AnimSection>
            </section>

            {/* ─── STATS BAR ────────────────────────────────────────── */}
            <section style={{ borderTop: "1px solid var(--border)", borderBottom: "1px solid var(--border)", background: "var(--surface)" }}>
              <div style={{ maxWidth: 1200, margin: "0 auto", display: "grid", gridTemplateColumns: "repeat(4, 1fr)" }}>
                {STATS.map((s, i) => (
                  <AnimSection key={i} delay={i * 60}>
                    <div className="stat-card">
                      <div style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: 32, fontWeight: 700, color: "var(--ink)" }}>{s.value}</div>
                      <div style={{ fontSize: 13, color: "var(--muted)", marginTop: 4 }}>{s.label}</div>
                    </div>
                  </AnimSection>
                ))}
              </div>
            </section>

            {/* ─── FEATURES ─────────────────────────────────────────── */}
            <section id="features" style={{ padding: "100px 24px", maxWidth: 1200, margin: "0 auto" }}>
              <div style={{ textAlign: "center", marginBottom: 60 }}>
                <AnimSection><span className="section-label">Features</span></AnimSection>
                <AnimSection delay={80}><h2 className="display">Everything you need<br />to ship production apps</h2></AnimSection>
                <AnimSection delay={160}><p style={{ color: "var(--muted)", fontSize: 17, marginTop: 16, maxWidth: 520, margin: "16px auto 0" }}>We handle the infrastructure so you can focus on building what matters.</p></AnimSection>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: 20 }}>
                {FEATURES.map((f, i) => (
                  <AnimSection key={i} delay={i * 60}>
                    <div className="card">
                      <div style={{ width: 44, height: 44, borderRadius: 10, background: f.color, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22, marginBottom: 16 }}>{f.icon}</div>
                      <h3 style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: 17, fontWeight: 600, marginBottom: 8 }}>{f.title}</h3>
                      <p style={{ color: "var(--muted)", fontSize: 14, lineHeight: 1.65 }}>{f.desc}</p>
                    </div>
                  </AnimSection>
                ))}
              </div>
            </section>

            {/* ─── IMAGE PLACEHOLDER (Hero visual / dashboard screenshot) ─── */}
            <section style={{ padding: "0 24px 100px", maxWidth: 1200, margin: "0 auto" }}>
              <AnimSection>
                <div style={{
                  width: "100%", aspectRatio: "16/9", maxHeight: 480,
                  borderRadius: 20, background: "linear-gradient(135deg, #e0f2fe 0%, #f0f9ff 50%, #e0f2fe 100%)",
                  border: "1.5px solid var(--border)", display: "flex", alignItems: "center", justifyContent: "center",
                  flexDirection: "column", gap: 12, color: "var(--muted)", overflow: "hidden", position: "relative",
                }}>
                  {/* Simulated dashboard UI */}
                  <div style={{ position: "absolute", inset: 0, padding: 28, display: "flex", flexDirection: "column", gap: 16 }}>
                    <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
                      <div style={{ height: 10, width: 80, borderRadius: 999, background: "#bae6fd" }} />
                      <div style={{ height: 10, width: 120, borderRadius: 999, background: "#e0f2fe" }} />
                      <div style={{ marginLeft: "auto", height: 28, width: 80, borderRadius: 6, background: "var(--brand)", opacity: 0.8 }} />
                    </div>
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12 }}>
                      {["2.4M reqs","99.99% up","4.1ms p50","312 nodes"].map(s => (
                        <div key={s} style={{ background: "#fff", borderRadius: 10, padding: "14px 16px", border: "1px solid var(--border)" }}>
                          <div style={{ fontSize: 12, color: "var(--muted)", marginBottom: 4 }}>{s.split(" ")[1]}</div>
                          <div style={{ fontFamily: "'Space Grotesk', sans-serif", fontWeight: 600, fontSize: 18, color: "var(--ink)" }}>{s.split(" ")[0]}</div>
                        </div>
                      ))}
                    </div>
                    <div style={{ flex: 1, background: "#fff", borderRadius: 10, border: "1px solid var(--border)", padding: 16, display: "flex", alignItems: "flex-end", gap: 4 }}>
                      {[40,65,50,80,70,90,60,85,75,95,70,100].map((h, i) => (
                        <div key={i} style={{ flex: 1, height: `${h}%`, background: i === 11 ? "var(--brand)" : "#bae6fd", borderRadius: "3px 3px 0 0", opacity: 0.7 + i * 0.025 }} />
                      ))}
                    </div>
                  </div>
                </div>
              </AnimSection>
            </section>

            {/* ─── PRICING ──────────────────────────────────────────── */}
            <section id="pricing" style={{ padding: "100px 24px", background: "var(--surface)" }}>
              <div style={{ maxWidth: 1100, margin: "0 auto" }}>
                <div style={{ textAlign: "center", marginBottom: 48 }}>
                  <AnimSection><span className="section-label">Pricing</span></AnimSection>
                  <AnimSection delay={80}><h2 className="display">Simple, honest pricing</h2></AnimSection>
                  <AnimSection delay={160}>
                    <div style={{ marginTop: 24 }}>
                      <div className="toggle-pill">
                        <button className={!annual ? "active-tab" : ""} onClick={() => setAnnual(false)}>Monthly</button>
                        <button className={annual ? "active-tab" : ""} onClick={() => setAnnual(true)}>Annual · 20% off</button>
                      </div>
                    </div>
                  </AnimSection>
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 20 }}>
                  {PLANS.map((p, i) => (
                    <AnimSection key={i} delay={i * 80}>
                      <div className={`plan-card ${activePlan === i ? "active" : ""}`} onClick={() => setActivePlan(i)}>
                        {p.featured && (
                          <div style={{ position: "absolute", top: -12, left: "50%", transform: "translateX(-50%)", background: "var(--brand)", color: "#fff", fontSize: 12, fontWeight: 600, padding: "4px 14px", borderRadius: 999 }}>Most popular</div>
                        )}
                        <div style={{ marginBottom: 20 }}>
                          <div style={{ fontFamily: "'Space Grotesk', sans-serif", fontWeight: 600, fontSize: 18, color: "var(--ink)", marginBottom: 4 }}>{p.name}</div>
                          <p style={{ fontSize: 13, color: "var(--muted)" }}>{p.desc}</p>
                        </div>
                        <div style={{ display: "flex", alignItems: "baseline", gap: 4, marginBottom: 6 }}>
                          <span style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: 40, fontWeight: 700, color: "var(--ink)" }}>
                            ${annual ? discountedPrice(p.price) : p.price}
                          </span>
                          <span style={{ fontSize: 13, color: "var(--muted)" }}>/{p.period}</span>
                        </div>
                        <button 
                          onClick={(e) => { e.stopPropagation(); handleBuyPlan(p.name); }} 
                          className={p.featured ? "btn-primary" : "btn-outline"} 
                          style={{ width: "100%", justifyContent: "center", marginBottom: 24, fontSize: 15 }}
                        >
                          {token ? (p.price === "0" ? p.cta : `Buy ${p.name}`) : "Log in to Buy"}
                        </button>
                        <ul style={{ listStyle: "none", display: "flex", flexDirection: "column", gap: 10 }}>
                          {p.features.map(f => (
                            <li key={f} style={{ display: "flex", alignItems: "center", gap: 10, fontSize: 14, color: "var(--ink)" }}>
                              <span style={{ color: "#16a34a", fontWeight: 700 }}>✓</span> {f}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </AnimSection>
                  ))}
                </div>
              </div>
            </section>

            {/* ─── TESTIMONIALS ─────────────────────────────────────── */}
            <section id="community" style={{ padding: "100px 24px", maxWidth: 1200, margin: "0 auto" }}>
              <div style={{ textAlign: "center", marginBottom: 60 }}>
                <AnimSection><span className="section-label">Community</span></AnimSection>
                <AnimSection delay={80}><h2 className="display">Trusted by thousands<br />of developers</h2></AnimSection>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 20 }}>
                {TESTIMONIALS.map((t, i) => (
                  <AnimSection key={i} delay={i * 80}>
                    <div className="testimonial-card">
                      <div style={{ fontSize: 24, color: "var(--brand)", marginBottom: 14, lineHeight: 1 }}>"</div>
                      <p style={{ fontSize: 15, lineHeight: 1.65, color: "var(--ink)", marginBottom: 24 }}>{t.quote}</p>
                      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                        <div style={{ width: 40, height: 40, borderRadius: "50%", background: t.avatarBg, color: t.avatarColor, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13, fontWeight: 600 }}>{t.avatar}</div>
                        <div>
                          <div style={{ fontWeight: 600, fontSize: 14, color: "var(--ink)" }}>{t.name}</div>
                          <div style={{ fontSize: 12, color: "var(--muted)" }}>{t.role}</div>
                        </div>
                      </div>
                    </div>
                  </AnimSection>
                ))}
              </div>
            </section>

            {/* ─── NEW: DOCS SECTION ────────────────────────────────── */}
            <section id="docs" style={{ padding: "80px 24px", textAlign: "center", background: "#fff", borderTop: "1px solid var(--border)" }}>
              <AnimSection>
                <span className="section-label">Documentation</span>
                <h2 className="display">Developer Documentation</h2>
                <p style={{ color: "var(--muted)", maxWidth: 600, margin: "16px auto 32px", fontSize: 16 }}>Learn how to integrate our APIs, configure CI/CD pipelines, and deploy your frontend projects seamlessly.</p>
                <div style={{ display: "flex", justifyContent: "center", gap: 16 }}>
                  <button className="btn-primary" style={{ padding: "12px 24px" }}>Read the Docs</button>
                  <button className="btn-outline" style={{ padding: "12px 24px" }}>API Reference</button>
                </div>
              </AnimSection>
            </section>

            {/* ─── NEW: BLOG SECTION ────────────────────────────────── */}
            <section id="blog" style={{ padding: "100px 24px", background: "var(--surface)", borderTop: "1px solid var(--border)" }}>
              <div style={{ maxWidth: 1000, margin: "0 auto" }}>
                <div style={{ textAlign: "center", marginBottom: 48 }}>
                  <AnimSection><span className="section-label">Resources</span></AnimSection>
                  <AnimSection delay={80}><h2 className="display">Latest from our Blog</h2></AnimSection>
                  <AnimSection delay={160}>
                    <p style={{ color: "var(--muted)", maxWidth: 600, margin: "16px auto", fontSize: 16 }}>Updates, tips, and insights from the engineering team at Hostly.</p>
                  </AnimSection>
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 24 }}>
                  {["Introducing Edge Functions v2", "How we cut global latency by 40%", "The ultimate React deployment guide"].map((title, i) => (
                    <AnimSection key={i} delay={i * 80}>
                      <div className="card" style={{ padding: 24, cursor: "pointer" }}>
                        <div style={{ fontSize: 12, color: "var(--brand)", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 8 }}>Engineering</div>
                        <h4 style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: 18, fontWeight: 700, marginBottom: 12, lineHeight: 1.3 }}>{title}</h4>
                        <p style={{ fontSize: 14, color: "var(--muted)", lineHeight: 1.6, marginBottom: 16 }}>Read about our latest infrastructural improvements and how it benefits your apps.</p>
                        <span style={{ fontSize: 14, fontWeight: 600, color: "var(--brand)" }}>Read article →</span>
                      </div>
                    </AnimSection>
                  ))}
                </div>
              </div>
            </section>

            {/* ─── CTA BANNER ───────────────────────────────────────── */}
            <section style={{ padding: "100px 24px 100px" }}>
              <AnimSection>
                <div style={{
                  maxWidth: 1100, margin: "0 auto", background: "var(--ink)",
                  borderRadius: 20, padding: "60px 40px", textAlign: "center",
                  position: "relative", overflow: "hidden",
                }}>
                  <div style={{ position: "absolute", top: -60, right: -60, width: 300, height: 300, borderRadius: "50%", background: "rgba(14,165,233,0.15)", pointerEvents: "none" }} />
                  <span style={{ display: "block", fontSize: 13, fontWeight: 600, letterSpacing: "0.08em", textTransform: "uppercase", color: "var(--brand)", marginBottom: 16 }}>Start today</span>
                  <h2 style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: "clamp(24px, 4vw, 40px)", fontWeight: 700, color: "#fff", lineHeight: 1.15, marginBottom: 20 }}>
                    Your first deploy is one<br />command away
                  </h2>
                  <p style={{ color: "#94a3b8", fontSize: 16, marginBottom: 32, maxWidth: 440, margin: "0 auto 32px" }}>
                    Join 58,000+ developers who trust Hostly to run their production workloads.
                  </p>
                  <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
                    <button className="btn-primary" style={{ fontSize: 16, padding: "13px 28px" }} onClick={() => !token && setView("register")}>Deploy for free →</button>
                    <button style={{ display: "inline-flex", alignItems: "center", gap: 6, background: "transparent", color: "#94a3b8", padding: "13px 28px", borderRadius: 8, fontSize: 16, border: "1.5px solid #334155", cursor: "pointer" }}>Read docs</button>
                  </div>
                </div>
              </AnimSection>
            </section>
          </>
        )}
      </div>

      {/* ─── FOOTER ───────────────────────────────────────────── */}
      <footer style={{ borderTop: "1px solid var(--border)", padding: "60px 24px 40px", background: "#fff" }}>
        <div style={{ maxWidth: 1200, margin: "0 auto" }}>
          <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr 1fr 1fr 1fr", gap: 40, marginBottom: 48 }}>
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 16 }}>
                <div style={{ width: 28, height: 28, borderRadius: 7, background: "var(--brand)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <span style={{ color: "#fff", fontSize: 14, fontWeight: 700 }}>H</span>
                </div>
                <span style={{ fontFamily: "'Space Grotesk', sans-serif", fontWeight: 700, fontSize: 17 }}>Hostly</span>
              </div>
              <p style={{ fontSize: 14, color: "var(--muted)", lineHeight: 1.6, maxWidth: 240 }}>The developer hosting platform for teams who ship fast and sleep soundly.</p>
            </div>
            {[
              { head: "Product", links: ["Features", "Pricing", "Changelog", "Roadmap"] },
              { head: "Developers", links: ["Docs", "API Reference", "CLI", "Status"] },
              { head: "Company", links: ["About", "Blog", "Careers", "Press"] },
              { head: "Legal", links: ["Privacy", "Terms", "Security", "Cookies"] },
            ].map(col => (
              <div key={col.head}>
                <div style={{ fontWeight: 600, fontSize: 13, color: "var(--ink)", marginBottom: 14, letterSpacing: "0.02em" }}>{col.head}</div>
                <ul style={{ listStyle: "none", display: "flex", flexDirection: "column", gap: 10 }}>
                  {col.links.map(l => (
                    <li key={l}><a href="#" style={{ fontSize: 14, color: "var(--muted)", transition: "color 0.2s" }}
                      onMouseEnter={e => e.target.style.color = "var(--brand)"}
                      onMouseLeave={e => e.target.style.color = "var(--muted)"}>{l}</a></li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <div style={{ borderTop: "1px solid var(--border)", paddingTop: 24, display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12 }}>
            <p style={{ fontSize: 13, color: "var(--muted)" }}>© 2026 Hostly, Inc. All rights reserved.</p>
            <div style={{ display: "flex", gap: 20 }}>
              {["Twitter", "GitHub", "Discord", "LinkedIn"].map(s => (
                <a key={s} href="#" style={{ fontSize: 13, color: "var(--muted)", transition: "color 0.2s" }}
                  onMouseEnter={e => e.target.style.color = "var(--brand)"}
                  onMouseLeave={e => e.target.style.color = "var(--muted)"}>{s}</a>
              ))}
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}