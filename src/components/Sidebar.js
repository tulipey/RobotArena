import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useWeb3 } from '../contracts/Web3Context';
import './Sidebar.css';

export default function Sidebar() {
  const [open, setOpen] = useState(false);
  const [isOwner, setIsOwner] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const { account, contract, disconnectWallet } = useWeb3();

  const shortAddr = account
    ? `${account.slice(0, 6)}...${account.slice(-4)}`
    : '';

  useEffect(() => {
    async function checkOwner() {
      if (!contract || !account) return;
      try {
        const owner = await contract.methods.owner().call();
        setIsOwner(owner.toLowerCase() === account.toLowerCase());
      } catch {
        setIsOwner(false);
      }
    }
    checkOwner();
  }, [contract, account]);

  const navItems = [
    { path: '/robot', label: 'Mon Robot', icon: '⬡' },
    { path: '/combat', label: 'Combat', icon: '⚔' },
    { path: '/marketplace', label: 'Marketplace', icon: '🏪' },
    ...(isOwner ? [{ path: '/admin', label: 'Admin', icon: '⚙' }] : []),
  ];

  const handleNav = (path) => {
    navigate(path);
    setOpen(false);
  };

  const handleDisconnect = () => {
    disconnectWallet();
    navigate('/');
    setOpen(false);
  };

  return (
    <>
      {/* Top bar */}
      <div className="topbar">
        <button className="topbar__hamburger" onClick={() => setOpen(!open)}>
          <span className={`topbar__hamburger-line ${open ? 'open' : ''}`} />
          <span className={`topbar__hamburger-line ${open ? 'open' : ''}`} />
          <span className={`topbar__hamburger-line ${open ? 'open' : ''}`} />
        </button>

        <div className="topbar__logo" onClick={() => navigate('/robot')}>
          ROBOT ARENA
        </div>

        <div className="topbar__wallet">
          <span className="topbar__wallet-dot" />
          {shortAddr}
        </div>
      </div>

      {/* Backdrop */}
      <div
        className={`sidebar-backdrop ${open ? 'visible' : ''}`}
        onClick={() => setOpen(false)}
      />

      {/* Sidebar panel */}
      <nav className={`sidebar ${open ? 'open' : ''}`}>
        <div className="sidebar__header">
          <div className="sidebar__logo">RA</div>
          <span className="sidebar__title">ROBOT ARENA</span>
        </div>

        <div className="sidebar__nav">
          {navItems.map((item) => (
            <button
              key={item.path}
              className={`sidebar__nav-item ${
                location.pathname === item.path ? 'active' : ''
              }`}
              onClick={() => handleNav(item.path)}
            >
              <span className="sidebar__nav-icon">{item.icon}</span>
              <span className="sidebar__nav-label">{item.label}</span>
              {location.pathname === item.path && (
                <span className="sidebar__nav-indicator" />
              )}
            </button>
          ))}
        </div>

        <div className="sidebar__footer">
          <div className="sidebar__wallet-info">
            <span className="sidebar__wallet-dot" />
            <span className="sidebar__wallet-addr">{shortAddr}</span>
          </div>
          <button className="sidebar__disconnect" onClick={handleDisconnect}>
            Déconnexion
          </button>
        </div>
      </nav>
    </>
  );
}
