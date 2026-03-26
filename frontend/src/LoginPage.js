import React, { useState } from "react";

const styles = `
  @import url('https://fonts.googleapis.com/css2?family=DM+Serif+Display:ital@0;1&family=DM+Sans:wght@300;400;500;600&display=swap');

  .ra-root {
    min-height: 100vh;
    background: #0a0e1a;
    display: flex;
    align-items: center;
    justify-content: center;
    font-family: 'DM Sans', sans-serif;
    color: #e8e4d9;
    position: relative;
    overflow: hidden;
  }
  .grid-bg {
    position: fixed; inset: 0;
    background-image:
      linear-gradient(rgba(255,255,255,0.025) 1px, transparent 1px),
      linear-gradient(90deg, rgba(255,255,255,0.025) 1px, transparent 1px);
    background-size: 48px 48px;
    pointer-events: none;
  }
  .glow1 {
    position: fixed; top: -20%; left: -10%;
    width: 60vw; height: 60vw; border-radius: 50%;
    background: radial-gradient(circle, rgba(200,170,90,0.08) 0%, transparent 65%);
    pointer-events: none;
  }
  .glow2 {
    position: fixed; bottom: -20%; right: -10%;
    width: 50vw; height: 50vw; border-radius: 50%;
    background: radial-gradient(circle, rgba(100,140,220,0.07) 0%, transparent 65%);
    pointer-events: none;
  }
  .ra-card {
    position: relative; z-index: 10;
    width: 100%; max-width: 440px;
    padding: 48px 44px;
    background: rgba(15,20,35,0.94);
    border: 1px solid rgba(200,170,90,0.18);
    border-radius: 4px;
    box-shadow: 0 0 0 1px rgba(255,255,255,0.04), 0 32px 80px rgba(0,0,0,0.6);
    animation: cardIn .45s cubic-bezier(.22,1,.36,1) both;
  }
  @keyframes cardIn {
    from { opacity: 0; transform: translateY(20px); }
    to   { opacity: 1; transform: translateY(0); }
  }
  .ra-logo-line {
    display: flex; align-items: center; gap: 10px; margin-bottom: 34px;
  }
  .ra-logo-icon {
    width: 30px; height: 30px;
    border: 1.5px solid #c8aa5a;
    display: flex; align-items: center; justify-content: center;
    border-radius: 2px;
  }
  .ra-logo-text {
    font-family: 'DM Serif Display', serif;
    font-size: 17px; letter-spacing: .04em; color: #e8e4d9;
  }
  .ra-logo-text span { color: #c8aa5a; }
  .ra-heading {
    font-family: 'DM Serif Display', serif;
    font-size: 30px; line-height: 1.15;
    color: #f0ede4; margin-bottom: 8px;
  }
  .ra-heading em { font-style: italic; color: #c8aa5a; }
  .ra-sub {
    font-size: 13.5px; color: rgba(232,228,217,0.48);
    margin-bottom: 32px; line-height: 1.6; font-weight: 300;
  }
  .step-indicator {
    display: flex; align-items: center; gap: 6px; margin-bottom: 30px;
  }
  .step-dot {
    width: 6px; height: 6px; border-radius: 50%;
    background: rgba(232,228,217,0.18); transition: background .3s;
  }
  .step-dot.active { background: #c8aa5a; }
  .step-dot.done   { background: rgba(200,170,90,0.4); }
  .step-line { flex: 1; height: 1px; background: rgba(232,228,217,0.1); }
  .ra-divider {
    display: flex; align-items: center; gap: 10px;
    margin: 22px 0; color: rgba(232,228,217,0.25);
    font-size: 11px; letter-spacing: .12em; text-transform: uppercase;
  }
  .ra-divider::before, .ra-divider::after {
    content: ''; flex: 1; height: 1px; background: rgba(232,228,217,0.12);
  }
  .btn-google {
    width: 100%; padding: 13px 20px;
    background: rgba(255,255,255,0.04);
    border: 1px solid rgba(255,255,255,0.12);
    border-radius: 3px; color: #e8e4d9;
    font-family: 'DM Sans', sans-serif;
    font-size: 14px; font-weight: 500; cursor: pointer;
    display: flex; align-items: center; justify-content: center; gap: 10px;
    transition: background .2s, border-color .2s;
  }
  .btn-google:hover { background: rgba(255,255,255,0.09); border-color: rgba(255,255,255,0.22); }
  .ra-input-group { margin-bottom: 16px; }
  .ra-label {
    display: block; font-size: 11px; font-weight: 500;
    letter-spacing: .1em; text-transform: uppercase;
    color: rgba(232,228,217,0.42); margin-bottom: 7px;
  }
  .ra-input {
    width: 100%; padding: 12px 14px;
    background: rgba(255,255,255,0.04);
    border: 1px solid rgba(232,228,217,0.12);
    border-radius: 3px; color: #e8e4d9;
    font-family: 'DM Sans', sans-serif; font-size: 14px;
    outline: none; transition: border-color .2s, background .2s;
  }
  .ra-input::placeholder { color: rgba(232,228,217,0.22); }
  .ra-input:focus { border-color: rgba(200,170,90,0.5); background: rgba(200,170,90,0.04); }
  .ra-input.err { border-color: rgba(220,80,80,0.5); }
  .ra-err { font-size: 12px; color: #e05555; margin-top: 5px; }
  .btn-primary {
    width: 100%; padding: 13px 20px;
    background: #c8aa5a; border: none; border-radius: 3px;
    color: #0a0e1a; font-family: 'DM Sans', sans-serif;
    font-size: 14px; font-weight: 600; letter-spacing: .04em;
    cursor: pointer; transition: background .2s, transform .1s; margin-top: 8px;
  }
  .btn-primary:hover { background: #d9bc6e; }
  .btn-primary:active { transform: scale(.99); }
  .profession-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-bottom: 16px; }
  .prof-btn {
    padding: 11px 10px;
    background: rgba(255,255,255,0.03);
    border: 1px solid rgba(232,228,217,0.12);
    border-radius: 3px; color: rgba(232,228,217,0.55);
    font-family: 'DM Sans', sans-serif; font-size: 13px;
    cursor: pointer; transition: all .18s; text-align: center;
  }
  .prof-btn:hover { border-color: rgba(200,170,90,0.35); color: #e8e4d9; }
  .prof-btn.sel { background: rgba(200,170,90,0.12); border-color: #c8aa5a; color: #c8aa5a; font-weight: 500; }
  .li-wrap { display: flex; align-items: stretch; }
  .li-pre {
    padding: 12px 10px 12px 14px;
    background: rgba(255,255,255,0.03);
    border: 1px solid rgba(232,228,217,0.12); border-right: none;
    border-radius: 3px 0 0 3px;
    font-size: 12px; color: rgba(232,228,217,0.28);
    white-space: nowrap; display: flex; align-items: center;
  }
  .li-wrap .ra-input { border-radius: 0 3px 3px 0; flex: 1; }
  .ra-back {
    background: none; border: none;
    color: rgba(232,228,217,0.38); font-family: 'DM Sans', sans-serif;
    font-size: 13px; cursor: pointer; padding: 0;
    margin-bottom: 24px; display: flex; align-items: center; gap: 5px;
    transition: color .2s;
  }
  .ra-back:hover { color: rgba(232,228,217,0.8); }
  .success-wrap { text-align: center; animation: cardIn .4s cubic-bezier(.22,1,.36,1) both; }
  .success-icon {
    width: 52px; height: 52px; border: 1.5px solid #c8aa5a;
    border-radius: 50%; display: flex; align-items: center;
    justify-content: center; margin: 0 auto 20px;
  }
  .success-name { font-family: 'DM Serif Display', serif; font-size: 26px; color: #f0ede4; margin-bottom: 8px; }
  .success-sub { font-size: 13.5px; color: rgba(232,228,217,0.45); margin-bottom: 28px; line-height: 1.6; }
`;

export default function LoginPage({ onLoginSuccess }) {
  const [step, setStep] = useState(1);
  const [email, setEmail] = useState("");
  const [emailErr, setEmailErr] = useState("");
  const [name, setName] = useState("");
  const [profession, setProfession] = useState("");
  const [linkedin, setLinkedin] = useState("");
  const [profileErrs, setProfileErrs] = useState({});

  const validateEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);

  const handleEmailContinue = () => {
    if (!email.trim()) return setEmailErr("Please enter your Gmail address.");
    if (!validateEmail(email)) return setEmailErr("Enter a valid email address.");
    if (!email.endsWith("@gmail.com")) return setEmailErr("Please use a Gmail address.");
    setEmailErr("");
    setStep(2);
  };

  const handleProfileSubmit = () => {
    const errs = {};
    if (!name.trim()) errs.name = "Name is required.";
    if (!profession) errs.profession = "Please select your profession.";
    if (!linkedin.trim()) errs.linkedin = "LinkedIn ID is required.";
    setProfileErrs(errs);
    if (Object.keys(errs).length === 0) setStep(3);
  };

  const professions = ["Student", "Professor", "Engineer", "Other"];
  const profIcons = { Student: "🎓", Professor: "🏛️", Engineer: "⚙️", Other: "✦" };

  return (
    <>
      <style>{styles}</style>
      <div className="ra-root">
        <div className="grid-bg" />
        <div className="glow1" /><div className="glow2" />

        <div className="ra-card">
          {/* Logo */}
          <div className="ra-logo-line">
            <div className="ra-logo-icon">
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                <path d="M2 2h7l3 3v9H2V2z" stroke="#c8aa5a" strokeWidth="1.2"/>
                <path d="M9 2v3h3" stroke="#c8aa5a" strokeWidth="1.2"/>
                <path d="M4 8h6M4 10.5h4" stroke="#c8aa5a" strokeWidth="1"/>
              </svg>
            </div>
            <span className="ra-logo-text">Research <span>Analyser</span></span>
          </div>

          {/* ── STEP 1: Sign In ── */}
          {step === 1 && (
            <>
              <div className="step-indicator">
                <div className="step-dot active" />
                <div className="step-line" />
                <div className="step-dot" />
              </div>
              <h1 className="ra-heading">Welcome <em>back.</em></h1>
              <p className="ra-sub">Sign in to explore, analyse, and discover research papers.</p>

              <button className="btn-google" onClick={() => setStep(2)}>
                <svg width="18" height="18" viewBox="0 0 24 24">
                  <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                  <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"/>
                  <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                </svg>
                Continue with Google
              </button>

              <div className="ra-divider">or</div>

              <div className="ra-input-group">
                <label className="ra-label">Gmail Address</label>
                <input
                  className={`ra-input${emailErr ? " err" : ""}`}
                  type="email" placeholder="you@gmail.com"
                  value={email}
                  onChange={(e) => { setEmail(e.target.value); setEmailErr(""); }}
                  onKeyDown={(e) => e.key === "Enter" && handleEmailContinue()}
                />
                {emailErr && <p className="ra-err">{emailErr}</p>}
              </div>

              <button className="btn-primary" onClick={handleEmailContinue}>
                Continue →
              </button>
            </>
          )}

          {/* ── STEP 2: Profile ── */}
          {step === 2 && (
            <>
              <button className="ra-back" onClick={() => setStep(1)}>← Back</button>
              <div className="step-indicator">
                <div className="step-dot done" />
                <div className="step-line" />
                <div className="step-dot active" />
              </div>
              <h1 className="ra-heading">Tell us about <em>you.</em></h1>
              <p className="ra-sub">Personalise your research experience.</p>

              <div className="ra-input-group">
                <label className="ra-label">Full Name</label>
                <input
                  className={`ra-input${profileErrs.name ? " err" : ""}`}
                  type="text" placeholder="Jane Smith"
                  value={name}
                  onChange={(e) => { setName(e.target.value); setProfileErrs(p => ({...p, name: ""})); }}
                />
                {profileErrs.name && <p className="ra-err">{profileErrs.name}</p>}
              </div>

              <div className="ra-input-group">
                <label className="ra-label">I am a</label>
                <div className="profession-grid">
                  {professions.map((p) => (
                    <button
                      key={p}
                      className={`prof-btn${profession === p ? " sel" : ""}`}
                      onClick={() => { setProfession(p); setProfileErrs(e => ({...e, profession: ""})); }}
                    >
                      {profIcons[p]} {p}
                    </button>
                  ))}
                </div>
                {profileErrs.profession && <p className="ra-err">{profileErrs.profession}</p>}
              </div>

              <div className="ra-input-group">
                <label className="ra-label">LinkedIn</label>
                <div className="li-wrap">
                  <span className="li-pre">linkedin.com/in/</span>
                  <input
                    className={`ra-input${profileErrs.linkedin ? " err" : ""}`}
                    type="text" placeholder="your-username"
                    value={linkedin}
                    onChange={(e) => { setLinkedin(e.target.value); setProfileErrs(p => ({...p, linkedin: ""})); }}
                  />
                </div>
                {profileErrs.linkedin && <p className="ra-err">{profileErrs.linkedin}</p>}
              </div>

              <button className="btn-primary" onClick={handleProfileSubmit}>
                Complete Setup →
              </button>
            </>
          )}

          {/* ── STEP 3: Success ── */}
          {step === 3 && (
            <div className="success-wrap">
              <div className="success-icon">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#c8aa5a" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="20 6 9 17 4 12"/>
                </svg>
              </div>
              <h2 className="success-name">Welcome, {name}.</h2>
              <p className="success-sub">Your {profession.toLowerCase()} profile is ready.<br/>Time to start analysing.</p>
              {/* 
                Replace the onClick below with your real navigation.
                e.g. if using React Router: use navigate('/dashboard')
                or call the onLoginSuccess prop passed from App.js
              */}
              <button className="btn-primary" onClick={onLoginSuccess}>
                Go to Dashboard →
              </button>
            </div>
          )}

        </div>
      </div>
    </>
  );
}