import React, { createContext, useContext, useState, useCallback } from 'react';
import Web3 from 'web3';
import ABI from './abi.json';

const Web3Context = createContext(null);

const CONTRACT_ADDRESS = '0x2d489991339CAd4e34Be52F764E0aB0dA875F5B8';

export function Web3Provider({ children }) {
  const [web3, setWeb3] = useState(null);
  const [account, setAccount] = useState(null);
  const [contract, setContract] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const connectWallet = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      if (!window.ethereum) {
        throw new Error('MetaMask non détecté. Installez MetaMask pour continuer.');
      }
      const accounts = await window.ethereum.request({
        method: 'eth_requestAccounts',
      });
      const w3 = new Web3(window.ethereum);
      const c = new w3.eth.Contract(ABI, CONTRACT_ADDRESS);

      setWeb3(w3);
      setAccount(accounts[0]);
      setContract(c);

      window.ethereum.on('accountsChanged', (accs) => {
        if (accs.length === 0) {
          setAccount(null);
          setContract(null);
          setWeb3(null);
        } else {
          setAccount(accs[0]);
        }
      });

      window.ethereum.on('chainChanged', () => {
        window.location.reload();
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  const disconnectWallet = useCallback(() => {
    setWeb3(null);
    setAccount(null);
    setContract(null);
  }, []);

  const value = {
    web3,
    account,
    contract,
    loading,
    error,
    connectWallet,
    disconnectWallet,
    contractAddress: CONTRACT_ADDRESS,
  };

  return <Web3Context.Provider value={value}>{children}</Web3Context.Provider>;
}

export function useWeb3() {
  const ctx = useContext(Web3Context);
  if (!ctx) throw new Error('useWeb3 must be used within Web3Provider');
  return ctx;
}
