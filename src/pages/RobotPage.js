import React, { useState, useEffect, useCallback } from 'react';
import { useWeb3 } from '../contracts/Web3Context';
import Sidebar from '../components/Sidebar';
import HoloRobotCard from '../components/HoloRobotCard';
import './RobotPage.css';

export default function RobotPage() {
  const { web3, account, contract } = useWeb3();
  const [robot, setRobot] = useState(null);
  const [hasRobot, setHasRobot] = useState(false);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [newName, setNewName] = useState('');
  const [txStatus, setTxStatus] = useState(null);

  const fetchRobot = useCallback(async () => {
    if (!contract || !account) return;
    setLoading(true);
    try {
      const r = await contract.methods.getRobot(account).call();
      if (r.exists) {
        setRobot({
          name: r.name,
          hp: Number(r.hp),
          maxHp: Number(r.maxHp),
          attack: Number(r.attack),
          defense: Number(r.defense),
          speed: Number(r.speed),
          level: Number(r.level),
          xp: Number(r.xp),
        });
        setHasRobot(true);
      } else {
        setHasRobot(false);
      }
    } catch {
      setHasRobot(false);
    } finally {
      setLoading(false);
    }
  }, [contract, account]);

  useEffect(() => {
    fetchRobot();
  }, [fetchRobot]);

  const handleCreate = async () => {
    if (!newName.trim()) return;
    setActionLoading(true);
    setTxStatus({ type: 'info', text: 'Transaction en cours...' });
    try {
      const price = web3.utils.toWei('0.01', 'ether');
      await contract.methods.createRobot(newName.trim()).send({
        from: account,
        value: price,
        gas: 500000,
      });
      setTxStatus({ type: 'success', text: 'Robot créé avec succès !' });
      await fetchRobot();
    } catch (err) {
      setTxStatus({
        type: 'error',
        text: err.message?.includes('already')
          ? 'Tu as déjà un robot !'
          : 'Erreur : ' + (err.message || 'Transaction échouée'),
      });
    } finally {
      setActionLoading(false);
    }
  };

  const handleTrain = async (stat) => {
    setActionLoading(true);
    const statNames = ['HP', 'ATK', 'DEF', 'SPD'];
    setTxStatus({
      type: 'info',
      text: `Entraînement ${statNames[stat]} en cours...`,
    });
    try {
      const price = web3.utils.toWei('0.005', 'ether');
      await contract.methods.trainRobot(stat).send({
        from: account,
        value: price,
        gas: 500000,
      });
      setTxStatus({
        type: 'success',
        text: `${statNames[stat]} amélioré !`,
      });
      await fetchRobot();
    } catch (err) {
      setTxStatus({
        type: 'error',
        text: 'Erreur : ' + (err.message || 'Transaction échouée'),
      });
    } finally {
      setActionLoading(false);
    }
  };

  const xpForNextLevel = robot ? robot.level * 300 : 300;
  const xpPercent = robot ? Math.min((robot.xp / xpForNextLevel) * 100, 100) : 0;

  return (
    <div className="robot-page">
      <Sidebar />

      <div className="robot-page__content">
        {loading ? (
          <div className="robot-page__loading">
            <div className="robot-page__spinner" />
            <span>Chargement...</span>
          </div>
        ) : !hasRobot ? (
          /* ─── CREATE ROBOT ─── */
          <div className="robot-page__create">
            <div className="robot-page__create-icon">⬡</div>
            <h2 className="robot-page__create-title">
              Aucun robot détecté
            </h2>
            <p className="robot-page__create-desc">
              Crée ton champion pour entrer dans l'arène. Coût : 0.01 ETH
            </p>

            <div className="robot-page__create-form">
              <div className="robot-page__input-wrapper">
                <input
                  type="text"
                  className="robot-page__input"
                  placeholder="Nom du robot..."
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  maxLength={24}
                  disabled={actionLoading}
                  onKeyDown={(e) => e.key === 'Enter' && handleCreate()}
                />
                <span className="robot-page__input-count">
                  {newName.length}/24
                </span>
              </div>

              {/* Preview */}
              {newName.trim() && (
                <div className="robot-page__preview">
                  <span className="robot-page__preview-label">Aperçu</span>
                  <HoloRobotCard robotName={newName.trim()} size={140} />
                </div>
              )}

              <button
                className="robot-page__create-btn"
                onClick={handleCreate}
                disabled={!newName.trim() || actionLoading}
              >
                {actionLoading ? (
                  <span className="robot-page__btn-loading">
                    <span className="robot-page__spinner-small" />
                    Création...
                  </span>
                ) : (
                  <>Créer mon robot — 0.01 ETH</>
                )}
              </button>
            </div>

            {txStatus && (
              <div className={`robot-page__tx-status robot-page__tx-status--${txStatus.type}`}>
                {txStatus.text}
              </div>
            )}
          </div>
        ) : (
          /* ─── ROBOT DASHBOARD ─── */
          <div className="robot-page__dashboard">
            <div className="robot-page__dashboard-grid">
              {/* Left: Robot visual */}
              <div className="robot-page__visual">
                <HoloRobotCard robotName={robot.name} size={200} />
                <div className="robot-page__name-plate">
                  <h2 className="robot-page__robot-name">{robot.name}</h2>
                  <div className="robot-page__level-badge">
                    LVL {robot.level}
                  </div>
                </div>
                {/* XP bar */}
                <div className="robot-page__xp-section">
                  <div className="robot-page__xp-header">
                    <span>XP</span>
                    <span>
                      {robot.xp} / {xpForNextLevel}
                    </span>
                  </div>
                  <div className="robot-page__xp-bar">
                    <div
                      className="robot-page__xp-fill"
                      style={{ width: `${xpPercent}%` }}
                    />
                  </div>
                </div>
              </div>

              {/* Right: Stats + Training */}
              <div className="robot-page__stats-panel">
                <h3 className="robot-page__stats-title">Statistiques</h3>

                <div className="robot-page__stats-list">
                  <StatBar
                    label="HP"
                    value={robot.maxHp}
                    max={300}
                    color="#5dcaa5"
                    icon="♥"
                  />
                  <StatBar
                    label="ATK"
                    value={robot.attack}
                    max={100}
                    color="#e8593c"
                    icon="⚔"
                  />
                  <StatBar
                    label="DEF"
                    value={robot.defense}
                    max={100}
                    color="#3b8bd4"
                    icon="◈"
                  />
                  <StatBar
                    label="SPD"
                    value={robot.speed}
                    max={100}
                    color="#a78bfa"
                    icon="⚡"
                  />
                </div>

                {/* Training section */}
                <div className="robot-page__train-section">
                  <h3 className="robot-page__train-title">
                    Entraînement
                    <span className="robot-page__train-cost">0.005 ETH</span>
                  </h3>
                  <div className="robot-page__train-grid">
                    <TrainButton
                      label="+HP"
                      color="#5dcaa5"
                      stat={0}
                      onClick={handleTrain}
                      disabled={actionLoading}
                      bonus="+10 HP"
                    />
                    <TrainButton
                      label="+ATK"
                      color="#e8593c"
                      stat={1}
                      onClick={handleTrain}
                      disabled={actionLoading}
                      bonus="+5 ATK"
                    />
                    <TrainButton
                      label="+DEF"
                      color="#3b8bd4"
                      stat={2}
                      onClick={handleTrain}
                      disabled={actionLoading}
                      bonus="+5 DEF"
                    />
                    <TrainButton
                      label="+SPD"
                      color="#a78bfa"
                      stat={3}
                      onClick={handleTrain}
                      disabled={actionLoading}
                      bonus="+5 SPD"
                    />
                  </div>
                </div>

                {txStatus && (
                  <div className={`robot-page__tx-status robot-page__tx-status--${txStatus.type}`}>
                    {txStatus.text}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

/* ─── Stat Bar Component ─── */
function StatBar({ label, value, max, color, icon }) {
  const percent = Math.min((value / max) * 100, 100);
  return (
    <div className="stat-bar">
      <div className="stat-bar__header">
        <span className="stat-bar__icon" style={{ color }}>
          {icon}
        </span>
        <span className="stat-bar__label">{label}</span>
        <span className="stat-bar__value">{value}</span>
      </div>
      <div className="stat-bar__track">
        <div
          className="stat-bar__fill"
          style={{
            width: `${percent}%`,
            background: `linear-gradient(90deg, ${color}66, ${color})`,
            boxShadow: `0 0 8px ${color}44`,
          }}
        />
      </div>
    </div>
  );
}

/* ─── Train Button Component ─── */
function TrainButton({ label, color, stat, onClick, disabled, bonus }) {
  return (
    <button
      className="train-btn"
      style={{
        borderColor: `${color}44`,
        '--train-color': color,
      }}
      onClick={() => onClick(stat)}
      disabled={disabled}
    >
      <span className="train-btn__label">{label}</span>
      <span className="train-btn__bonus">{bonus}</span>
    </button>
  );
}
