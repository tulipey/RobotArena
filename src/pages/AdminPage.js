import React, { useState, useEffect, useCallback } from 'react';
import { useWeb3 } from '../contracts/Web3Context';
import Sidebar from '../components/Sidebar';
import './AdminPage.css';

// Safe BigInt to Number conversion
function toNum(val) {
  if (val === undefined || val === null) return 0;
  return Number(val.toString());
}

// Safe Wei to ETH conversion
function toEth(web3, val) {
  if (val === undefined || val === null) return '0';
  return web3.utils.fromWei(val.toString(), 'ether');
}

export default function AdminPage() {
  const { web3, account, contract, contractAddress } = useWeb3();
  const [isOwner, setIsOwner] = useState(false);
  const [balance, setBalance] = useState('0');
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [txStatus, setTxStatus] = useState(null);
  const [playerCount, setPlayerCount] = useState(0);

  const fetchData = useCallback(async () => {
    if (!contract || !account) return;
    setLoading(true);
    try {
      // Check if owner
      const owner = await contract.methods.owner().call();
      const ownerCheck = owner.toLowerCase() === account.toLowerCase();
      setIsOwner(ownerCheck);

      if (!ownerCheck) {
        setLoading(false);
        return;
      }

      // Get balance
      const bal = await contract.methods.getBalance().call();
      setBalance(toEth(web3, bal));

      // Get player count
      const players = await contract.methods.getPlayers().call();
      setPlayerCount(players.length);

      // Get all events
      const allEvents = [];

      try {
        const createEvents = await contract.getPastEvents('RobotCreated', { fromBlock: 0, toBlock: 'latest' });
        createEvents.forEach(e => allEvents.push({
          type: 'Création',
          icon: '🤖',
          color: '#5dcaa5',
          detail: `${e.returnValues.name} par ${e.returnValues.player.slice(0, 8)}...`,
          block: toNum(e.blockNumber),
        }));
      } catch {}

      try {
        const trainEvents = await contract.getPastEvents('RobotTrained', { fromBlock: 0, toBlock: 'latest' });
        const statNames = ['HP', 'ATK', 'DEF', 'SPD'];
        trainEvents.forEach(e => allEvents.push({
          type: 'Entraînement',
          icon: '💪',
          color: '#a78bfa',
          detail: `${statNames[toNum(e.returnValues.stat)] || '?'} par ${e.returnValues.player.slice(0, 8)}...`,
          block: toNum(e.blockNumber),
        }));
      } catch {}

      try {
        const combatEvents = await contract.getPastEvents('CombatResult', { fromBlock: 0, toBlock: 'latest' });
        combatEvents.forEach(e => allEvents.push({
          type: 'Combat',
          icon: '⚔',
          color: '#e8593c',
          detail: `${e.returnValues.winner.slice(0, 8)}... vs ${e.returnValues.loser.slice(0, 8)}... (${toNum(e.returnValues.rounds)} rounds)`,
          block: toNum(e.blockNumber),
        }));
      } catch {}

      try {
        const challengeEvents = await contract.getPastEvents('ChallengeIssued', { fromBlock: 0, toBlock: 'latest' });
        challengeEvents.forEach(e => allEvents.push({
          type: 'Défi',
          icon: '🎯',
          color: '#f59e0b',
          detail: `${e.returnValues.challenger.slice(0, 8)}... → ${e.returnValues.opponent.slice(0, 8)}... (${toEth(web3, e.returnValues.stake)} ETH)`,
          block: toNum(e.blockNumber),
        }));
      } catch {}

      try {
        const levelEvents = await contract.getPastEvents('LevelUp', { fromBlock: 0, toBlock: 'latest' });
        levelEvents.forEach(e => allEvents.push({
          type: 'Level Up',
          icon: '⬆',
          color: '#97c459',
          detail: `${e.returnValues.player.slice(0, 8)}... → Level ${toNum(e.returnValues.newLevel)}`,
          block: toNum(e.blockNumber),
        }));
      } catch {}

      try {
        const listedEvents = await contract.getPastEvents('RobotListed', { fromBlock: 0, toBlock: 'latest' });
        listedEvents.forEach(e => allEvents.push({
          type: 'Mis en vente',
          icon: '🏷',
          color: '#3b8bd4',
          detail: `Token #${toNum(e.returnValues.tokenId)} par ${e.returnValues.seller.slice(0, 8)}... (${toEth(web3, e.returnValues.price)} ETH)`,
          block: toNum(e.blockNumber),
        }));
      } catch {}

      try {
        const soldEvents = await contract.getPastEvents('RobotSold', { fromBlock: 0, toBlock: 'latest' });
        soldEvents.forEach(e => allEvents.push({
          type: 'Vente',
          icon: '💰',
          color: '#f59e0b',
          detail: `${e.returnValues.seller.slice(0, 8)}... → ${e.returnValues.buyer.slice(0, 8)}... (${toEth(web3, e.returnValues.price)} ETH)`,
          block: toNum(e.blockNumber),
        }));
      } catch {}

      // Sort by block descending (now safe - values are Numbers)
      allEvents.sort((a, b) => b.block - a.block);
      setEvents(allEvents);

    } finally {
      setLoading(false);
    }
  }, [contract, account, web3]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleWithdraw = async () => {
    setActionLoading(true);
    setTxStatus({ type: 'info', text: 'Retrait en cours...' });
    try {
      await contract.methods.withdraw().send({ from: account, gas: 500000 });
      setTxStatus({ type: 'success', text: `${balance} ETH retiré avec succès !` });
      await fetchData();
    } catch (err) {
      setTxStatus({ type: 'error', text: 'Erreur : ' + (err.message || 'Transaction échouée') });
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="admin-page">
        <Sidebar />
        <div className="admin-page__content">
          <div className="admin-page__loading">
            <div className="admin-page__spinner" />
            <span>Chargement...</span>
          </div>
        </div>
      </div>
    );
  }

  if (!isOwner) {
    return (
      <div className="admin-page">
        <Sidebar />
        <div className="admin-page__content">
          <div className="admin-page__denied">
            <span className="admin-page__denied-icon">🚫</span>
            <h2>Accès refusé</h2>
            <p>Cette page est réservée au propriétaire du contrat.</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-page">
      <Sidebar />

      <div className="admin-page__content">
        <h2 className="admin-page__title">Administration</h2>
        <p className="admin-page__subtitle">Contrat : {contractAddress.slice(0, 10)}...{contractAddress.slice(-6)}</p>

        {/* Stats cards */}
        <div className="admin-page__stats-grid">
          <div className="admin-page__stat-card">
            <span className="admin-page__stat-label">Balance du contrat</span>
            <span className="admin-page__stat-value" style={{ color: '#5dcaa5' }}>{parseFloat(balance).toFixed(4)} ETH</span>
          </div>
          <div className="admin-page__stat-card">
            <span className="admin-page__stat-label">Joueurs enregistrés</span>
            <span className="admin-page__stat-value" style={{ color: '#a78bfa' }}>{playerCount}</span>
          </div>
          <div className="admin-page__stat-card">
            <span className="admin-page__stat-label">Total transactions</span>
            <span className="admin-page__stat-value" style={{ color: '#f59e0b' }}>{events.length}</span>
          </div>
        </div>

        {/* Withdraw */}
        <section className="admin-page__section">
          <h3 className="admin-page__section-title">
            <span>💸</span> Retirer les fonds
          </h3>
          <div className="admin-page__withdraw">
            <span className="admin-page__withdraw-amount">{parseFloat(balance).toFixed(4)} ETH disponible</span>
            <button
              className="admin-page__btn admin-page__btn--withdraw"
              onClick={handleWithdraw}
              disabled={actionLoading || parseFloat(balance) === 0}
            >
              {actionLoading ? 'Retrait...' : 'Retirer tout'}
            </button>
          </div>
          {txStatus && (
            <div className={`admin-page__tx-status admin-page__tx-status--${txStatus.type}`}>
              {txStatus.text}
            </div>
          )}
        </section>

        {/* Event log */}
        <section className="admin-page__section">
          <h3 className="admin-page__section-title">
            <span>📋</span> Historique des transactions ({events.length})
          </h3>
          {events.length === 0 ? (
            <div className="admin-page__empty">Aucune transaction</div>
          ) : (
            <div className="admin-page__events-list">
              {events.map((ev, i) => (
                <div key={i} className="admin-page__event-item">
                  <span className="admin-page__event-icon">{ev.icon}</span>
                  <div className="admin-page__event-info">
                    <span className="admin-page__event-type" style={{ color: ev.color }}>{ev.type}</span>
                    <span className="admin-page__event-detail">{ev.detail}</span>
                  </div>
                  <span className="admin-page__event-block">#{ev.block}</span>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
