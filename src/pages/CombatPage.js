import React, { useState, useEffect, useCallback } from 'react';
import { useWeb3 } from '../contracts/Web3Context';
import Sidebar from '../components/Sidebar';
import CombatScene from '../components/CombatScene';
import './CombatPage.css';

export default function CombatPage() {
  const { web3, account, contract } = useWeb3();
  const [players, setPlayers] = useState([]);
  const [myRobot, setMyRobot] = useState(null);
  const [pendingChallenge, setPendingChallenge] = useState(null);
  const [combatHistory, setCombatHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [txStatus, setTxStatus] = useState(null);

  // Combat scene state
  const [fighting, setFighting] = useState(false);
  const [combatResult, setCombatResult] = useState(null);
  const [lastFightInfo, setLastFightInfo] = useState(null);

  const fetchData = useCallback(async () => {
    if (!contract || !account) return;
    setLoading(true);
    try {
      // Fetch my robot
      try {
        const r = await contract.methods.getRobot(account).call();
        if (r.exists) {
          setMyRobot({
            name: r.name,
            level: Number(r.level),
            attack: Number(r.attack),
            defense: Number(r.defense),
            speed: Number(r.speed),
            maxHp: Number(r.maxHp),
          });
        }
      } catch { /* no robot */ }

      // Fetch all players and their robots
      const allPlayers = await contract.methods.getPlayers().call();
      const playerList = [];
      for (const addr of allPlayers) {
        if (addr.toLowerCase() === account.toLowerCase()) continue;
        try {
          const robot = await contract.methods.getRobot(addr).call();
          if (robot.exists) {
            playerList.push({
              address: addr,
              name: robot.name,
              level: Number(robot.level),
              attack: Number(robot.attack),
              defense: Number(robot.defense),
              speed: Number(robot.speed),
              maxHp: Number(robot.maxHp),
            });
          }
        } catch { /* skip */ }
      }
      setPlayers(playerList);

      // Check pending challenge for me
      try {
        const challenge = await contract.methods.pendingChallenges(account).call();
        if (challenge.pending) {
          let challengerRobot = null;
          try {
            const cr = await contract.methods.getRobot(challenge.challenger).call();
            challengerRobot = { name: cr.name, level: Number(cr.level) };
          } catch { /* skip */ }
          setPendingChallenge({
            challenger: challenge.challenger,
            stake: web3.utils.fromWei(challenge.stake.toString(), 'ether'),
            robotName: challengerRobot?.name || '???',
            robotLevel: challengerRobot?.level || '?',
          });
        } else {
          setPendingChallenge(null);
        }
      } catch {
        setPendingChallenge(null);
      }

      // Fetch combat history from events
      try {
        const events = await contract.getPastEvents('CombatResult', {
          fromBlock: 0,
          toBlock: 'latest',
        });
        const myEvents = events
          .filter(
            (e) =>
              e.returnValues.winner.toLowerCase() === account.toLowerCase() ||
              e.returnValues.loser.toLowerCase() === account.toLowerCase()
          )
          .map((e) => ({
            winner: e.returnValues.winner,
            loser: e.returnValues.loser,
            rounds: Number(e.returnValues.rounds),
            won: e.returnValues.winner.toLowerCase() === account.toLowerCase(),
            blockNumber: e.blockNumber,
          }))
          .reverse();
        setCombatHistory(myEvents);
      } catch {
        setCombatHistory([]);
      }
    } finally {
      setLoading(false);
    }
  }, [contract, account, web3]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const shortAddr = (addr) =>
    `${addr.slice(0, 6)}...${addr.slice(-4)}`;

  // Challenge a player
  const handleChallenge = async (opponent) => {
    setActionLoading(true);
    setTxStatus({ type: 'info', text: 'Envoi du défi...' });
    setCombatResult(null);
    setLastFightInfo(null);
    try {
      const price = web3.utils.toWei('0.01', 'ether');
      await contract.methods.challengeFight(opponent).send({
        from: account,
        value: price,
        gas: 500000,
      });
      setTxStatus({ type: 'success', text: 'Défi envoyé !' });
      await fetchData();
    } catch (err) {
      setTxStatus({
        type: 'error',
        text: err.message?.includes('already')
          ? 'Un défi est déjà en cours'
          : 'Erreur : ' + (err.message || 'Transaction échouée'),
      });
    } finally {
      setActionLoading(false);
    }
  };

  // Accept a fight
  const handleAccept = async () => {
    if (!pendingChallenge) return;
    setActionLoading(true);
    setTxStatus({ type: 'info', text: 'Combat en cours...' });
    setFighting(true);
    setCombatResult(null);
    setLastFightInfo(null);
    try {
      const price = web3.utils.toWei('0.01', 'ether');
      const result = await contract.methods
        .acceptFight(pendingChallenge.challenger)
        .send({
          from: account,
          value: price,
          gas: 500000,
        });

      // Parse result from events
      let combatEvent = null;
      
      // Web3.js v4 can return events in different formats
      if (result.events?.CombatResult) {
        const evt = result.events.CombatResult;
        // Could be array or single object
        combatEvent = Array.isArray(evt) ? evt[0] : evt;
      }
      
      if (combatEvent && combatEvent.returnValues) {
        const winner = combatEvent.returnValues.winner;
        const loser = combatEvent.returnValues.loser;
        const rounds = Number(combatEvent.returnValues.rounds.toString());
        const iWon = winner.toLowerCase() === account.toLowerCase();

        // Show result in 3D scene
        // Left robot = you (the one accepting), Right robot = challenger
        setTimeout(() => {
          setFighting(false);
          setCombatResult(iWon ? 'left' : 'right');
          setLastFightInfo({
            won: iWon,
            opponent: iWon ? loser : winner,
            rounds,
          });
          setTxStatus({
            type: iWon ? 'success' : 'error',
            text: iWon
              ? `Victoire en ${rounds} rounds ! +100 XP`
              : `Défaite en ${rounds} rounds...`,
          });
        }, 2000);
      }

      await fetchData();
    } catch (err) {
      setFighting(false);
      setTxStatus({
        type: 'error',
        text: 'Erreur : ' + (err.message || 'Transaction échouée'),
      });
    } finally {
      setActionLoading(false);
    }
  };

  // Cancel / refuse a challenge
  const handleRefuse = async () => {
    if (!pendingChallenge) return;
    setActionLoading(true);
    setTxStatus({ type: 'info', text: 'Annulation du défi...' });
    try {
      await contract.methods.cancelChallenge(account).send({
        from: account,
        gas: 500000,
      });
      setTxStatus({ type: 'success', text: 'Défi refusé' });
      await fetchData();
    } catch (err) {
      setTxStatus({
        type: 'error',
        text: 'Erreur : ' + (err.message || 'Transaction échouée'),
      });
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div className="combat-page">
      <Sidebar />

      <div className="combat-page__content">
        {loading ? (
          <div className="combat-page__loading">
            <div className="combat-page__spinner" />
            <span>Chargement de l'arène...</span>
          </div>
        ) : (
          <>
            {/* ─── 3D COMBAT SCENE ─── */}
            <section className="combat-page__scene-section">
              <div className="combat-page__scene-wrapper">
                <CombatScene fighting={fighting} result={combatResult} />
                {/* Overlay labels */}
                <div className="combat-page__scene-labels">
                  <span className="combat-page__scene-label combat-page__scene-label--left">
                    {myRobot?.name || 'Vous'}
                  </span>
                  <span className="combat-page__scene-vs">VS</span>
                  <span className="combat-page__scene-label combat-page__scene-label--right">
                    {pendingChallenge?.robotName || 'Adversaire'}
                  </span>
                </div>
                {/* Result overlay */}
                {lastFightInfo && (
                  <div className={`combat-page__result-overlay ${lastFightInfo.won ? 'win' : 'lose'}`}>
                    <span className="combat-page__result-text">
                      {lastFightInfo.won ? 'VICTOIRE' : 'DÉFAITE'}
                    </span>
                    <span className="combat-page__result-detail">
                      {lastFightInfo.rounds} rounds vs {shortAddr(lastFightInfo.opponent)}
                    </span>
                  </div>
                )}
              </div>
            </section>

            {/* ─── TX STATUS ─── */}
            {txStatus && (
              <div className={`combat-page__tx-status combat-page__tx-status--${txStatus.type}`}>
                {txStatus.text}
              </div>
            )}

            {/* ─── PENDING CHALLENGES ─── */}
            <section className="combat-page__section">
              <h3 className="combat-page__section-title">
                <span className="combat-page__section-icon">⚠</span>
                Défis reçus
              </h3>
              {pendingChallenge ? (
                <div className="combat-page__challenge-card">
                  <div className="combat-page__challenge-info">
                    <div className="combat-page__challenge-avatar">
                      <img
                        src={`https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(pendingChallenge.robotName)}&size=40`}
                        alt=""
                        width="40"
                        height="40"
                        style={{ borderRadius: 8 }}
                      />
                    </div>
                    <div>
                      <span className="combat-page__challenge-name">
                        {pendingChallenge.robotName}
                        <span className="combat-page__challenge-level">
                          LVL {pendingChallenge.robotLevel}
                        </span>
                      </span>
                      <span className="combat-page__challenge-addr">
                        {shortAddr(pendingChallenge.challenger)}
                      </span>
                    </div>
                    <span className="combat-page__challenge-stake">
                      {pendingChallenge.stake} ETH
                    </span>
                  </div>
                  <div className="combat-page__challenge-actions">
                    <button
                      className="combat-page__btn combat-page__btn--accept"
                      onClick={handleAccept}
                      disabled={actionLoading}
                    >
                      {actionLoading ? '...' : 'Accepter'}
                    </button>
                    <button
                      className="combat-page__btn combat-page__btn--refuse"
                      onClick={handleRefuse}
                      disabled={actionLoading}
                    >
                      Refuser
                    </button>
                  </div>
                </div>
              ) : (
                <div className="combat-page__empty">
                  Aucun défi en attente
                </div>
              )}
            </section>

            {/* ─── CHALLENGE PLAYERS ─── */}
            <section className="combat-page__section">
              <h3 className="combat-page__section-title">
                <span className="combat-page__section-icon">⚔</span>
                Joueurs dans l'arène
              </h3>
              {players.length === 0 ? (
                <div className="combat-page__empty">
                  Aucun autre joueur trouvé
                </div>
              ) : (
                <div className="combat-page__players-list">
                  {players.map((p) => (
                    <div key={p.address} className="combat-page__player-card">
                      <div className="combat-page__player-avatar">
                        <img
                          src={`https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(p.name)}&size=44`}
                          alt={p.name}
                          width="44"
                          height="44"
                          style={{ borderRadius: 8 }}
                        />
                      </div>
                      <div className="combat-page__player-info">
                        <span className="combat-page__player-name">
                          {p.name}
                          <span className="combat-page__player-level">
                            LVL {p.level}
                          </span>
                        </span>
                        <span className="combat-page__player-addr">
                          {shortAddr(p.address)}
                        </span>
                        <div className="combat-page__player-stats">
                          <span style={{ color: '#5dcaa5' }}>♥{p.maxHp}</span>
                          <span style={{ color: '#e8593c' }}>⚔{p.attack}</span>
                          <span style={{ color: '#3b8bd4' }}>◈{p.defense}</span>
                          <span style={{ color: '#a78bfa' }}>⚡{p.speed}</span>
                        </div>
                      </div>
                      <button
                        className="combat-page__btn combat-page__btn--challenge"
                        onClick={() => handleChallenge(p.address)}
                        disabled={actionLoading}
                      >
                        Défier
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* ─── COMBAT HISTORY ─── */}
            <section className="combat-page__section">
              <h3 className="combat-page__section-title">
                <span className="combat-page__section-icon">📜</span>
                Historique des combats
              </h3>
              {combatHistory.length === 0 ? (
                <div className="combat-page__empty">
                  Aucun combat enregistré
                </div>
              ) : (
                <div className="combat-page__history-list">
                  {combatHistory.map((h, i) => (
                    <div
                      key={i}
                      className={`combat-page__history-item ${
                        h.won ? 'combat-page__history-item--win' : 'combat-page__history-item--lose'
                      }`}
                    >
                      <span className="combat-page__history-badge">
                        {h.won ? 'V' : 'D'}
                      </span>
                      <div className="combat-page__history-info">
                        <span className="combat-page__history-label">
                          {h.won ? 'Victoire' : 'Défaite'} vs{' '}
                          {shortAddr(h.won ? h.loser : h.winner)}
                        </span>
                        <span className="combat-page__history-detail">
                          {h.rounds} rounds — Block #{h.blockNumber}
                          {h.won && ' — +100 XP'}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </>
        )}
      </div>
    </div>
  );
}
