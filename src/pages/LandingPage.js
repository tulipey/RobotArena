import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useWeb3 } from '../contracts/Web3Context';
import LandingScene from '../components/LandingScene';
import './LandingPage.css';

export default function LandingPage() {
  const { account, loading, error, connectWallet } = useWeb3();
  const navigate = useNavigate();
  const [showContent, setShowContent] = useState(false);
  const section2Ref = useRef(null);

  useEffect(() => {
    const timer = setTimeout(() => setShowContent(true), 300);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (account) {
      const timer = setTimeout(() => navigate('/robot'), 1200);
      return () => clearTimeout(timer);
    }
  }, [account, navigate]);

  const handleStart = () => {
    if (section2Ref.current) {
      section2Ref.current.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const shortAddr = account
    ? `${account.slice(0, 6)}...${account.slice(-4)}`
    : null;

  return (
    <div className="landing">
      {/* ═══════ SECTION 1: Title + Start ═══════ */}
      <section className="landing__section landing__section--title">
        {/* Particles background for section 1 only - no robot */}
        <div className="landing__bg-simple" />

        <div className={`landing__section-content ${showContent ? 'visible' : ''}`}>
          <div className="landing__title-wrapper">
            <h1 className="landing__title">
              <span className="landing__title-robot">ROBOT</span>
              <span className="landing__title-arena">ARENA</span>
            </h1>
            <div className="landing__title-line" />
          </div>

          <p className="landing__subtitle">ENTER THE DIGITAL ARENA</p>

          <div className="landing__stats-row">
            <div className="landing__stat">
              <span className="landing__stat-icon">◈</span>
              <span>ERC-721 NFT</span>
            </div>
            <div className="landing__stat-sep">—</div>
            <div className="landing__stat">
              <span className="landing__stat-icon">◈</span>
              <span>On-chain Combat</span>
            </div>
            <div className="landing__stat-sep">—</div>
            <div className="landing__stat">
              <span className="landing__stat-icon">◈</span>
              <span>ETH Stakes</span>
            </div>
          </div>

          <button className="landing__start-btn" onClick={handleStart}>
            <span>START</span>
            <span className="landing__start-arrow">↓</span>
          </button>

          <div className="landing__scroll-hint">
            <span className="landing__scroll-hint-line" />
            <span className="landing__scroll-hint-text">Scroll to explore</span>
          </div>
        </div>
      </section>

      {/* ═══════ SECTION 2: Robot 3D + Connect MetaMask ═══════ */}
      <section ref={section2Ref} className="landing__section landing__section--connect">
        {/* Three.js robot scene as background */}
        <LandingScene />

        <div className="landing__connect-overlay">
          <div className="landing__connect-area">
            {!account ? (
              <button
                className="landing__connect-btn"
                onClick={connectWallet}
                disabled={loading}
              >
                <span className="landing__connect-btn-glow" />
                {loading ? (
                  <span className="landing__loading">
                    <span className="landing__spinner" />
                    Connexion...
                  </span>
                ) : (
                  <>
                    <svg className="landing__metamask-icon" viewBox="0 0 24 24" width="22" height="22" fill="none">
                      <path d="M21.3 2L13.1 8.2l1.5-3.6L21.3 2z" fill="#E17726" />
                      <path d="M2.7 2l8.1 6.3-1.4-3.7L2.7 2z" fill="#E27625" />
                      <path d="M18.3 17.1l-2.2 3.3 4.6 1.3 1.3-4.5-3.7-.1zM2 17.2l1.3 4.5 4.6-1.3-2.2-3.3-3.7.1z" fill="#E27625" />
                      <path d="M7.6 10.5L6.3 12.4l4.5.2-.2-4.8-3 2.7zM16.4 10.5l-3-2.8-.1 4.9 4.5-.2-1.4-1.9z" fill="#E27625" />
                      <path d="M7.9 20.4l2.7-1.3-2.3-1.8-.4 3.1zM13.4 19.1l2.7 1.3-.4-3.1-2.3 1.8z" fill="#E27625" />
                    </svg>
                    Connect MetaMask
                  </>
                )}
              </button>
            ) : (
              <div className="landing__connected">
                <div className="landing__connected-check">✓</div>
                <span>Connecté : {shortAddr}</span>
                <span className="landing__redirect">Redirection...</span>
              </div>
            )}

            {error && <p className="landing__error">{error}</p>}
          </div>

          <div className="landing__bottom">
            <div className="landing__bottom-line" />
            <span className="landing__bottom-text">
              Powered by Ethereum · Ganache Network
            </span>
          </div>
        </div>
      </section>
    </div>
  );
}
