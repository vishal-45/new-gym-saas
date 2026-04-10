"use client";

import React, { useEffect, useRef } from "react";
import Link from "next/link";
import {
  Dumbbell,
  Users,
  CreditCard,
  LayoutDashboard,
  Zap,
  ShieldCheck,
  ArrowRight,
  Check,
  Star,
  Trophy,
  Activity
} from "lucide-react";

const LandingPage = () => {
  const observerRef = useRef<IntersectionObserver | null>(null);

  useEffect(() => {
    observerRef.current = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('reveal-visible');
        }
      });
    }, { threshold: 0.1 });

    document.querySelectorAll('.reveal').forEach(el => {
      observerRef.current?.observe(el);
    });

    return () => observerRef.current?.disconnect();
  }, []);

  return (
    <div className="landing-container">
      <style jsx>{`
        .landing-container {
          background-color: #020617;
          color: #f8fafc;
          min-height: 100vh;
          font-family: var(--font-sans);
          overflow-x: hidden;
        }

        /* Mesh Gradient Backgrounds */
        .mesh-gradient {
          position: fixed;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          z-index: 0;
          overflow: hidden;
          pointer-events: none;
        }

        .mesh-blob {
          position: absolute;
          width: 600px;
          height: 600px;
          filter: blur(120px);
          opacity: 0.15;
          border-radius: 50%;
          animation: float 20s infinite alternate;
        }

        .blob-1 { background: #3b82f6; top: -10%; left: -10%; animation-delay: 0s; }
        .blob-2 { background: #7c3aed; bottom: -10%; right: -10%; animation-delay: -5s; }
        .blob-3 { background: #2563eb; top: 40%; left: 50%; animation-delay: -10s; }

        @keyframes float {
          0% { transform: translate(0, 0) scale(1); }
          100% { transform: translate(100px, 50px) scale(1.1); }
        }

        /* Scroll Reveal */
        .reveal {
          opacity: 0;
          transform: translateY(30px);
          transition: all 0.8s cubic-bezier(0.2, 0.8, 0.2, 1);
        }

        .reveal-visible {
          opacity: 1;
          transform: translateY(0);
        }

        .landing-container a {
          text-decoration: none !important;
        }

        /* Navigation */
        .nav {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 1.5rem 2rem;
          max-width: 1300px;
          margin: 0 auto;
          position: sticky;
          top: 0;
          z-index: 100;
          background: rgba(2, 6, 23, 0.7);
          backdrop-filter: blur(20px);
          border-bottom: 1px solid rgba(255, 255, 255, 0.05);
        }

        .nav-brand {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          font-family: var(--font-heading);
          font-size: 1.6rem;
          font-weight: 800;
          text-decoration: none !important;
          color: white !important;
          letter-spacing: -0.02em;
        }

        .nav-links {
          display: flex;
          gap: 2.5rem;
          align-items: center;
        }

        .nav-link {
          text-decoration: none !important;
          color: #94a3b8 !important;
          font-weight: 600;
          font-size: 0.95rem;
          transition: all 0.2s;
        }

        .nav-link:hover {
          color: white;
          text-shadow: 0 0 10px rgba(255, 255, 255, 0.3);
        }

        /* Hero Section */
        .hero {
          padding: 10rem 2rem 6rem;
          max-width: 1300px;
          margin: 0 auto;
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
          position: relative;
          z-index: 1;
        }

        .hero-badge {
          display: inline-flex;
          align-items: center;
          gap: 0.6rem;
          background: rgba(37, 99, 235, 0.08);
          color: #60a5fa;
          padding: 0.6rem 1.2rem;
          border-radius: 9999px;
          font-size: 0.9rem;
          font-weight: 700;
          margin-bottom: 2.5rem;
          border: 1px solid rgba(37, 99, 235, 0.2);
          box-shadow: 0 0 20px rgba(37, 99, 235, 0.1);
          animation: pulse 3s infinite;
        }

        @keyframes pulse {
          0%, 100% { box-shadow: 0 0 20px rgba(37, 99, 235, 0.1); }
          50% { box-shadow: 0 0 30px rgba(37, 99, 235, 0.3); }
        }

        .hero h1 {
          font-family: var(--font-heading);
          font-size: 5.5rem;
          font-weight: 850;
          letter-spacing: -0.05em;
          line-height: 1;
          margin-bottom: 2rem;
          background: linear-gradient(to bottom, #ffffff 40%, rgba(255,255,255,0.5) 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
        }

        .hero p {
          font-size: 1.35rem;
          color: #94a3b8;
          max-width: 700px;
          margin: 0 auto 3.5rem;
          line-height: 1.6;
          font-weight: 450;
        }

        .hero-ctas {
          display: flex;
          gap: 1.5rem;
          justify-content: center;
          margin-bottom: 5rem;
        }

        /* Hero Image Mockup */
        .hero-mockup-container {
          position: relative;
          width: 100%;
          max-width: 1100px;
          margin: 0 auto;
          perspective: 2000px;
        }

        .hero-mockup {
          width: 100%;
          border-radius: 1.5rem;
          box-shadow: 0 50px 100px -20px rgba(0,0,0,0.5), 0 30px 60px -30px rgba(0,0,0,0.5), inset 0 0 1px 1px rgba(255,255,255,0.1);
          transform: rotateX(10deg) rotateY(-5deg);
          transition: transform 0.5s ease;
          border: 1px solid rgba(255, 255, 255, 0.1);
          background: #0f172a;
        }

        .hero-mockup:hover {
          transform: rotateX(5deg) rotateY(-2deg) translateY(-10px);
        }

        /* Features Section */
        .features {
          padding: 10rem 2rem;
          max-width: 1300px;
          margin: 0 auto;
        }

        .section-header {
          text-align: center;
          margin-bottom: 5rem;
        }

        .section-header h2 {
          font-family: var(--font-heading);
          font-size: 3.5rem;
          letter-spacing: -0.03em;
          margin-bottom: 1.5rem;
          background: linear-gradient(to bottom, #ffffff, #94a3b8);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
        }

        .grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
          gap: 2.5rem;
        }

        .feature-card {
          padding: 3rem;
          background: rgba(255, 255, 255, 0.02);
          border: 1px solid rgba(255, 255, 255, 0.05);
          border-radius: 2rem;
          transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
          position: relative;
          overflow: hidden;
        }

        .feature-card::before {
          content: "";
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          background: radial-gradient(circle at top right, rgba(37, 99, 235, 0.1), transparent 70%);
          opacity: 0;
          transition: opacity 0.4s;
        }

        .feature-card:hover {
          background: rgba(255, 255, 255, 0.04);
          transform: translateY(-10px) scale(1.02);
          border-color: rgba(37, 99, 235, 0.4);
          box-shadow: 0 20px 40px -10px rgba(0,0,0,0.5);
        }

        .feature-card:hover::before {
          opacity: 1;
        }

        .feature-icon {
          width: 56px;
          height: 56px;
          background: var(--grad-primary);
          border-radius: 16px;
          display: flex;
          align-items: center;
          justify-content: center;
          margin-bottom: 2rem;
          color: white;
          box-shadow: 0 10px 20px -5px rgba(37,99,235,0.4);
        }

        .feature-card h3 {
          font-size: 1.65rem;
          margin-bottom: 1rem;
          font-family: var(--font-heading);
        }

        .feature-card p {
          color: #94a3b8;
          line-height: 1.8;
          font-size: 1.05rem;
        }

        /* Stats Grid */
        .stats-section {
          padding: 6rem 2rem;
          background: rgba(37, 99, 235, 0.03);
          border-top: 1px solid rgba(255, 255, 255, 0.05);
          border-bottom: 1px solid rgba(255, 255, 255, 0.05);
        }

        .stats-container {
          max-width: 1300px;
          margin: 0 auto;
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 4rem;
          text-align: center;
        }

        .stat-item h4 {
          font-size: 3rem;
          font-weight: 800;
          color: white;
          margin-bottom: 0.5rem;
          font-family: var(--font-heading);
        }

        .stat-item p {
          color: #64748b;
          text-transform: uppercase;
          letter-spacing: 0.1em;
          font-size: 0.85rem;
          font-weight: 700;
        }

        /* Pricing Section */
        .pricing {
          padding: 10rem 2rem;
        }

        .pricing-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(340px, 1fr));
          gap: 2.5rem;
          max-width: 1200px;
          margin: 0 auto;
        }

        .pricing-card {
          padding: 4rem 3rem;
          background: rgba(15, 23, 42, 0.5);
          border: 1px solid rgba(255, 255, 255, 0.05);
          border-radius: 2.5rem;
          display: flex;
          flex-direction: column;
          position: relative;
          backdrop-filter: blur(10px);
          transition: all 0.4s ease;
        }

        .pricing-card.popular {
          border-color: #3b82f6;
          background: rgba(30, 41, 59, 0.6);
          box-shadow: 0 0 50px rgba(37, 99, 235, 0.15);
          transform: scale(1.05);
        }

        .popular-badge {
          position: absolute;
          top: -15px;
          left: 50%;
          transform: translateX(-50%);
          background: var(--grad-primary);
          color: white;
          padding: 0.5rem 1.5rem;
          border-radius: 9999px;
          font-size: 0.85rem;
          font-weight: 800;
          letter-spacing: 0.05em;
          box-shadow: 0 10px 20px -5px rgba(37,99,235,0.4);
        }

        .price {
          font-size: 3.5rem;
          font-weight: 850;
          margin: 2rem 0;
          display: flex;
          align-items: baseline;
          gap: 0.4rem;
          font-family: var(--font-heading);
        }

        .price span {
          font-size: 1.4rem;
          color: #64748b;
          font-weight: 600;
        }

        .benefit-list {
          list-style: none;
          margin: 2.5rem 0;
          padding: 0;
          flex-grow: 1;
        }

        .benefit-item {
          display: flex;
          align-items: center;
          gap: 1rem;
          margin-bottom: 1.2rem;
          color: #e2e8f0;
          font-weight: 500;
        }

        .benefit-item svg {
          color: #3b82f6;
          flex-shrink: 0;
        }

        /* Footer */
        .footer {
          padding: 8rem 2rem 4rem;
          border-top: 1px solid rgba(255, 255, 255, 0.05);
          background: #010413;
        }

        .footer-grid {
          max-width: 1300px;
          margin: 0 auto;
          display: grid;
          grid-template-columns: 2fr repeat(3, 1fr);
          gap: 4rem;
          margin-bottom: 6rem;
          text-align: left;
        }

        .footer-col h5 {
          color: white;
          font-size: 1.1rem;
          margin-bottom: 2rem;
          font-family: var(--font-heading);
        }

        .footer-links {
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }

        .footer-link {
          color: #64748b;
          text-decoration: none;
          font-weight: 500;
          transition: color 0.2s;
        }

        .footer-link:hover {
          color: white;
        }

        /* Utils */
        .btn {
          padding: 1.1rem 2.5rem;
          border-radius: 1rem;
          font-weight: 700;
          text-decoration: none !important;
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
          display: inline-flex;
          align-items: center;
          gap: 0.75rem;
          font-size: 1.05rem;
          cursor: pointer;
        }

        .btn-primary {
          background: #2563eb !important;
          color: white !important;
          box-shadow: 0 10px 20px -5px rgba(37,99,235,0.4);
          border: none !important;
        }

        .btn-primary:hover {
          background: #1d4ed8 !important;
          transform: translateY(-3px) scale(1.03);
          box-shadow: 0 15px 30px -10px rgba(37,99,235,0.6);
        }

        .btn-outline {
          border: 1px solid rgba(255, 255, 255, 0.2) !important;
          color: white !important;
          background: rgba(255, 255, 255, 0.03) !important;
        }

        .btn-outline:hover {
          background: rgba(255, 255, 255, 0.07) !important;
          transform: translateY(-3px);
          border-color: rgba(255, 255, 255, 0.4) !important;
        }

        @media (max-width: 1024px) {
          .nav-links { display: none; }
          .hero h1 { font-size: 4rem; }
          .stats-container { grid-template-columns: repeat(2, 1fr); gap: 2rem; }
        }

        @media (max-width: 768px) {
          .hero h1 { font-size: 3.2rem; }
          .hero p { font-size: 1.1rem; }
          .footer-grid { grid-template-columns: 1fr; gap: 3rem; }
          .hero-ctas { flex-direction: column; width: 100%; max-width: 300px; margin: 0 auto; }
          .hero-mockup { transform: none !important; }
        }
      `}</style>

      <div className="mesh-gradient">
        <div className="mesh-blob blob-1"></div>
        <div className="mesh-blob blob-2"></div>
        <div className="mesh-blob blob-3"></div>
      </div>

      <nav className="nav">
        <Link href="/" className="nav-brand">
          <Dumbbell className="text-blue-500" size={36} />
          <span>GymFlow Pro</span>
        </Link>
        <div className="nav-links">
          <a href="#features" className="nav-link">Features</a>
          <a href="#pricing" className="nav-link">Pricing</a>
          <Link href="/sign-in" className="btn btn-outline" style={{ padding: '0.6rem 1.4rem', fontSize: '0.9rem' }}>Log in</Link>
          <Link href="/sign-up" className="btn btn-primary" style={{ padding: '0.6rem 1.4rem', fontSize: '0.9rem' }}>Start Free Trial</Link>
        </div>
      </nav>

      <main>
        <section className="hero">
          <div className="reveal hero-badge">
            <Activity size={18} />
            <span>The AI-Powered Management Suite</span>
          </div>
          <h1 className="reveal">The Operating System <br /> for Professional Gyms.</h1>
          <p className="reveal">
            Automate your operations, engage your members, and scale your fitness business with our premium all-in-one SaaS platform.
          </p>
          <div className="reveal hero-ctas">
            <Link href="/sign-up" className="btn btn-primary">
              Boost Your Business <ArrowRight size={20} />
            </Link>
            <Link href="/sign-in" className="btn btn-outline">
              Watch Product Video
            </Link>
          </div>
        </section>

        <section className="stats-section">
          <div className="reveal stats-container">
            <div className="stat-item">
              <h4>500+</h4>
              <p>Active Gyms</p>
            </div>
            <div className="stat-item">
              <h4>50k+</h4>
              <p>Total Members</p>
            </div>
            <div className="stat-item">
              <h4>99.9%</h4>
              <p>Uptime</p>
            </div>
            <div className="stat-item">
              <h4>₹10Cr+</h4>
              <p>Processed</p>
            </div>
          </div>
        </section>

        <section id="features" className="features">
          <div className="reveal section-header">
            <p className="text-blue-500 font-extrabold mb-4 uppercase tracking-[0.3em] text-sm">Our Superpowers</p>
            <h2>Engineered for Performance.</h2>
          </div>
          <div className="grid">
            <div className="reveal feature-card">
              <div className="feature-icon"><Users size={28} /></div>
              <h3>Multi-Tenant Cloud</h3>
              <p>Enterprise-grade security with absolute data isolation. Scale from a single studio to a national chain instantly.</p>
            </div>
            <div className="reveal feature-card">
              <div className="feature-icon"><LayoutDashboard size={28} /></div>
              <h3>Member Experience</h3>
              <p>Custom-branded portals where members track workouts, book classes, and settle dues in seconds.</p>
            </div>
            <div className="reveal feature-card">
              <div className="feature-icon"><Trophy size={28} /></div>
              <h3>Trainer Weapons</h3>
              <p>Power your trainers with AI-assisted workout generators and client progress analytics dashboard.</p>
            </div>
            <div className="reveal feature-card">
              <div className="feature-icon"><Zap size={28} /></div>
              <h3>Smart Automation</h3>
              <p>Set and forget. Auto-reminders, recurring billing, and digital check-ins that just work.</p>
            </div>
          </div>
        </section>

        <section id="pricing" className="pricing">
          <div className="reveal section-header">
            <p className="text-blue-500 font-extrabold mb-4 uppercase tracking-[0.3em] text-sm">Investment</p>
            <h2>Plans that Grow with You.</h2>
          </div>
          <div className="pricing-grid">
            <div className="reveal pricing-card">
              <h3>Starter</h3>
              <p className="text-slate-500 font-medium">For independent creators</p>
              <div className="price">₹0<span>/mo</span></div>
              <ul className="benefit-list">
                <li className="benefit-item"><Check size={20} /> Up to 50 active members</li>
                <li className="benefit-item"><Check size={20} /> Basic portal access</li>
                <li className="benefit-item"><Check size={20} /> Manual UPI verification</li>
                <li className="benefit-item"><Check size={20} /> Email support</li>
              </ul>
              <Link href="/sign-up" className="btn btn-outline w-full text-center block">Get Started Free</Link>
            </div>

            <div className="reveal pricing-card popular">
              <div className="popular-badge">POWER PACK</div>
              <h3>Professional</h3>
              <p className="text-slate-400 font-medium">Dominating the market</p>
              <div className="price">₹1,999<span>/mo</span></div>
              <ul className="benefit-list">
                <li className="benefit-item"><Star size={20} fill="currentColor" /> Unlimited member capacity</li>
                <li className="benefit-item"><Star size={20} fill="currentColor" /> Razorpay Autopay</li>
                <li className="benefit-item"><Star size={20} fill="currentColor" /> Bulk SMS & WhatsApp</li>
                <li className="benefit-item"><Star size={20} fill="currentColor" /> Advanced Bio-analytics</li>
                <li className="benefit-item"><Star size={20} fill="currentColor" /> Personal Account Manager</li>
              </ul>
              <Link href="/sign-up" className="btn btn-primary w-full text-center block">Access Pro Power</Link>
            </div>

            <div className="reveal pricing-card">
              <h3>Elite</h3>
              <p className="text-slate-500 font-medium">For established empires</p>
              <div className="price">Custom</div>
              <ul className="benefit-list">
                <li className="benefit-item"><Check size={20} /> Multi-branch global sync</li>
                <li className="benefit-item"><Check size={20} /> API access for apps</li>
                <li className="benefit-item"><Check size={20} /> 24/7 Priority Hotline</li>
                <li className="benefit-item"><Check size={20} /> Custom White-labeling</li>
              </ul>
              <Link href="/sign-up" className="btn btn-outline w-full text-center block">Request Quote</Link>
            </div>
          </div>
        </section>
      </main>

      <footer className="footer">
        <div className="footer-grid">
          <div className="footer-col" style={{ gridColumn: 'span 1' }}>
            <div className="flex items-center gap-3 mb-6">
              <Dumbbell className="text-blue-500" size={32} />
              <span className="text-white font-extrabold text-2xl tracking-tighter">GymFlow Pro</span>
            </div>
            <p className="text-slate-500 leading-relaxed max-width-[300px]">
              The #1 Choice for modern fitness facilities worldwide. Join the revolution.
            </p>
          </div>
          <div className="footer-col">
            <h5>Product</h5>
            <div className="footer-links">
              <a href="#" className="footer-link">Features</a>
              <a href="#" className="footer-link">Integrations</a>
              <a href="#" className="footer-link">Changelog</a>
            </div>
          </div>
          <div className="footer-col">
            <h5>Company</h5>
            <div className="footer-links">
              <a href="#" className="footer-link">About Us</a>
              <a href="#" className="footer-link">Success Stories</a>
              <a href="#" className="footer-link">Contact</a>
            </div>
          </div>
          <div className="footer-col">
            <h5>Legal</h5>
            <div className="footer-links">
              <a href="#" className="footer-link">Privacy Policy</a>
              <a href="#" className="footer-link">Terms of Service</a>
            </div>
          </div>
        </div>
        <div className="pt-8 border-top-1 border-slate-800 flex flex-col items-center">
          <p className="text-slate-600 text-sm">© 2026 GymFlow Pro. Masterfully crafted for performance.</p>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
