import React, { useState, useEffect, useCallback } from 'react';
import { useWeb3 } from '../contracts/Web3Context';
import Sidebar from '../components/Sidebar';
import './MarketplacePage.css';

export default function MarketplacePage() {
  const { web3, account, contract } = useWeb3();
  const [listings, setListings] = useState([]);
  const [myRobot, setMyRobot] = useState(null);
  const [myTokenId, setMyTokenId] = useState(null);
  const [isListed, setIsListed] = useState(false);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [txStatus, setTxStatus] = useState(null);
  const [sellPrice, setSellPrice] = useState('');

  const fetchData = useCallback(async () => {
    if (!contract || !account) return;
    setLoading(true);
    try {
      // Fetch my robot
      try {
        const r = await contract.methods.getRobot(account).call();
        if (r.exists) {
          const tid = await contract.methods.getTokenId(account).call();
          setMyRobot({
            name: r.name,
            level: Number(r.level),
            attack: Number(r.attack),
            defense: Number(r.defense),
            speed: Number(r.speed),
            maxHp: Number(r.maxHp),
          });
          setMyTokenId(Number(tid));

          // Check if listed
          try {
            const listing = await contract.methods.getListing(tid).call();
            setIsListed(listing.active);
          } catch {
            setIsListed(false);
          }
        } else {
          setMyRobot(null);
          setMyTokenId(null);
        }
      } catch {
        setMyRobot(null);
      }

      // Fetch all active listings
      try {
        const activeIds = await contract.methods.getActiveListings().call();
        const listingData = [];
        for (const id of activeIds) {
          try {
            const listing = await contract.methods.getListing(id).call();
            if (listing.active) {
              const robot = await contract.methods.robots(Number(id)).call();
              listingData.push({
                tokenId: Number(id),
                seller: listing.seller,
                price: listing.price.toString(),
                priceEth: web3.utils.fromWei(listing.price.toString(), 'ether'),
                name: robot.name,
                level: Number(robot.level),
                attack: Number(robot.attack),
                defense: Number(robot.defense),
                speed: Number(robot.speed),
                maxHp: Number(robot.maxHp),
                xp: Number(robot.xp),
              });
            }
          } catch { /* skip invalid */ }
        }
        setListings(listingData);
      } catch {
        setListings([]);
      }
    } finally {
      setLoading(false);
    }
  }, [contract, account, web3]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const shortAddr = (addr) => `${addr.slice(0, 6)}...${addr.slice(-4)}`;

  const handleList = async () => {
    if (!sellPrice || parseFloat(sellPrice) <= 0) return;
    setActionLoading(true);
    setTxStatus({ type: 'info', text: 'Mise en vente...' });
    try {
      const priceWei = web3.utils.toWei(sellPrice, 'ether');
      await contract.methods.listRobot(priceWei).send({
        from: account,
        gas: 500000,
      });
      setTxStatus({ type: 'success', text: 'Robot mis en vente !' });
      setSellPrice('');
      await fetchData();
    } catch (err) {
      setTxStatus({ type: 'error', text: 'Erreur : ' + (err.message || 'Transaction échouée') });
    } finally {
      setActionLoading(false);
    }
  };

  const handleDelist = async () => {
    setActionLoading(true);
    setTxStatus({ type: 'info', text: 'Retrait de la vente...' });
    try {
      await contract.methods.delistRobot().send({ from: account, gas: 500000 });
      setTxStatus({ type: 'success', text: 'Robot retiré de la vente' });
      await fetchData();
    } catch (err) {
      setTxStatus({ type: 'error', text: 'Erreur : ' + (err.message || 'Transaction échouée') });
    } finally {
      setActionLoading(false);
    }
  };

  const handleBuy = async (tokenId, price) => {
    setActionLoading(true);
    const hasRobot = myRobot !== null;
    if (hasRobot) {
      const confirm = window.confirm(
        'Attention : tu as déjà un robot. En acheter un nouveau supprimera ton robot actuel. Continuer ?'
      );
      if (!confirm) {
        setActionLoading(false);
        return;
      }
    }
    setTxStatus({ type: 'info', text: 'Achat en cours...' });
    try {
      await contract.methods.buyRobot(tokenId).send({
        from: account,
        value: price,
        gas: 500000,
      });
      setTxStatus({ type: 'success', text: 'Robot acheté avec succès !' });
      await fetchData();
    } catch (err) {
      setTxStatus({ type: 'error', text: 'Erreur : ' + (err.message || 'Transaction échouée') });
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div className="market-page">
      <Sidebar />

      <div className="market-page__content">
        <h2 className="market-page__main-title">Marketplace</h2>
        <p className="market-page__main-desc">Achète et vends des robots NFT. Commission : 5%</p>

        {loading ? (
          <div className="market-page__loading">
            <div className="market-page__spinner" />
            <span>Chargement du marché...</span>
          </div>
        ) : (
          <>
            {/* ─── SELL SECTION ─── */}
            {myRobot && (
              <section className="market-page__section">
                <h3 className="market-page__section-title">
                  <span className="market-page__section-icon">💰</span>
                  Vendre mon robot
                </h3>

                {isListed ? (
                  <div className="market-page__my-listing">
                    <div className="market-page__my-listing-info">
                      <img
                        src={`https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(myRobot.name)}&size=48`}
                        alt={myRobot.name}
                        width="48" height="48"
                        style={{ borderRadius: 8 }}
                      />
                      <div>
                        <span className="market-page__my-listing-name">{myRobot.name}</span>
                        <span className="market-page__my-listing-status">En vente</span>
                      </div>
                    </div>
                    <button
                      className="market-page__btn market-page__btn--cancel"
                      onClick={handleDelist}
                      disabled={actionLoading}
                    >
                      Retirer
                    </button>
                  </div>
                ) : (
                  <div className="market-page__sell-form">
                    <div className="market-page__sell-robot">
                      <img
                        src={`https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(myRobot.name)}&size=48`}
                        alt={myRobot.name}
                        width="48" height="48"
                        style={{ borderRadius: 8 }}
                      />
                      <div>
                        <span className="market-page__sell-name">{myRobot.name}</span>
                        <span className="market-page__sell-stats">
                          LVL {myRobot.level} · ♥{myRobot.maxHp} ⚔{myRobot.attack} ◈{myRobot.defense} ⚡{myRobot.speed}
                        </span>
                      </div>
                    </div>
                    <div className="market-page__sell-input-row">
                      <input
                        type="number"
                        step="0.001"
                        min="0.001"
                        className="market-page__sell-input"
                        placeholder="Prix en ETH..."
                        value={sellPrice}
                        onChange={(e) => setSellPrice(e.target.value)}
                        disabled={actionLoading}
                      />
                      <button
                        className="market-page__btn market-page__btn--sell"
                        onClick={handleList}
                        disabled={!sellPrice || parseFloat(sellPrice) <= 0 || actionLoading}
                      >
                        Mettre en vente
                      </button>
                    </div>
                    <span className="market-page__sell-warning">
                      ⚠ Si quelqu'un achète ton robot, tu le perds et reçois {sellPrice ? (parseFloat(sellPrice) * 0.95).toFixed(4) : '...'} ETH (après 5% de commission)
                    </span>
                  </div>
                )}
              </section>
            )}

            {/* ─── TX STATUS ─── */}
            {txStatus && (
              <div className={`market-page__tx-status market-page__tx-status--${txStatus.type}`}>
                {txStatus.text}
              </div>
            )}

            {/* ─── LISTINGS ─── */}
            <section className="market-page__section">
              <h3 className="market-page__section-title">
                <span className="market-page__section-icon">🏪</span>
                Robots en vente
              </h3>

              {listings.length === 0 ? (
                <div className="market-page__empty">Aucun robot en vente pour le moment</div>
              ) : (
                <div className="market-page__grid">
                  {listings.map((l) => (
                    <div key={l.tokenId} className="market-page__card">
                      <div className="market-page__card-header">
                        <img
                          src={`https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(l.name)}&size=80`}
                          alt={l.name}
                          width="80" height="80"
                          className="market-page__card-avatar"
                        />
                        <div className="market-page__card-price">
                          {l.priceEth} ETH
                        </div>
                      </div>

                      <div className="market-page__card-info">
                        <span className="market-page__card-name">
                          {l.name}
                          <span className="market-page__card-level">LVL {l.level}</span>
                        </span>
                        <span className="market-page__card-seller">
                          Vendeur : {shortAddr(l.seller)}
                        </span>
                      </div>

                      <div className="market-page__card-stats">
                        <span style={{ color: '#5dcaa5' }}>♥ {l.maxHp}</span>
                        <span style={{ color: '#e8593c' }}>⚔ {l.attack}</span>
                        <span style={{ color: '#3b8bd4' }}>◈ {l.defense}</span>
                        <span style={{ color: '#a78bfa' }}>⚡ {l.speed}</span>
                      </div>

                      {l.seller.toLowerCase() !== account.toLowerCase() ? (
                        <button
                          className="market-page__btn market-page__btn--buy"
                          onClick={() => handleBuy(l.tokenId, l.price)}
                          disabled={actionLoading}
                        >
                          Acheter — {l.priceEth} ETH
                        </button>
                      ) : (
                        <span className="market-page__card-own">Ton robot</span>
                      )}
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
