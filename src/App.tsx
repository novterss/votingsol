import { useState, useEffect } from 'react';
import { BrowserProvider, Contract } from 'ethers';

const CONTRACT_ABI = [
  "function startVote() public",
  "function endVote() public",
  "function candidateCount() public view returns (uint256)",
  "function candidateList(uint256) public view returns (string)",
  "function voteForCandidate(string memory candidate) public",
  "function totalVotesFor(string memory candidate) public view returns (uint256)",
  "function state() public view returns (uint8)"
];

enum VotingState {
  Created = 0,
  Voting = 1,
  Ended = 2
}

interface Candidate {
  name: string;
  votes: number;
}

function App() {
  const [provider, setProvider] = useState<BrowserProvider | null>(null);
  const [address, setAddress] = useState<string>('');
  const [contractAddress, setContractAddress] = useState<string>('');
  const [contract, setContract] = useState<Contract | null>(null);
  const [isConnected, setIsConnected] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>('');
  const [message, setMessage] = useState<string>('');
  
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [votingState, setVotingState] = useState<VotingState | null>(null);

  const connectWallet = async () => {
    if (window.ethereum) {
      try {
        const provider = new BrowserProvider(window.ethereum);
        const accounts = await provider.send("eth_requestAccounts", []);
        setProvider(provider);
        setAddress(accounts[0]);
        setIsConnected(true);
        setError('');
      } catch (err: any) {
        setError(err.message || 'Failed to connect wallet');
      }
    } else {
      setError('Please install MetaMask to use this application.');
    }
  };

  const loadContract = async () => {
    if (!provider || !contractAddress) return;
    try {
      setLoading(true);
      setError('');
      setMessage('');
      
      const signer = await provider.getSigner();
      const votingContract = new Contract(contractAddress, CONTRACT_ABI, signer);
      
      setContract(votingContract);
      await fetchContractData(votingContract);
    } catch (err: any) {
      setError(err.message || 'Failed to load contract. Check address and network.');
    } finally {
      setLoading(false);
    }
  };

  const fetchContractData = async (votingContract: Contract = contract!) => {
    if (!votingContract) return;
    try {
      setLoading(true);
      const stateBN = await votingContract.state();
      const currentState = Number(stateBN) as VotingState;
      setVotingState(currentState);

      const count = await votingContract.candidateCount();
      const numCandidates = Number(count);
      
      const candidateData: Candidate[] = [];
      for (let i = 0; i < numCandidates; i++) {
        const name = await votingContract.candidateList(i);
        let votes = 0;
        if (currentState === VotingState.Ended) {
          try {
            const votesBN = await votingContract.totalVotesFor(name);
            votes = Number(votesBN);
          } catch (e) {
            console.error(`Could not fetch votes for ${name}`);
          }
        }
        candidateData.push({ name, votes });
      }
      setCandidates(candidateData);
      setLoading(false);
    } catch (err: any) {
      console.error(err);
      setError('Failed to fetch contract data. Are you sure this is the Voting contract?');
      setLoading(false);
    }
  };

  const handleStartVote = async () => {
    if (!contract) return;
    try {
      setLoading(true);
      setMessage('Transaction pending...');
      const tx = await contract.startVote();
      await tx.wait();
      setMessage('Voting started successfully!');
      fetchContractData();
    } catch (err: any) {
      setError(err.reason || err.message || 'Failed to start vote');
      setLoading(false);
    }
  };

  const handleEndVote = async () => {
    if (!contract) return;
    try {
      setLoading(true);
      setMessage('Transaction pending...');
      const tx = await contract.endVote();
      await tx.wait();
      setMessage('Voting ended successfully!');
      fetchContractData();
    } catch (err: any) {
      setError(err.reason || err.message || 'Failed to end vote');
      setLoading(false);
    }
  };

  const handleVote = async (candidateName: string) => {
    if (!contract) return;
    try {
      setLoading(true);
      setMessage('Transaction pending...');
      const tx = await contract.voteForCandidate(candidateName);
      await tx.wait();
      setMessage(`Successfully voted for ${candidateName}!`);
      fetchContractData();
    } catch (err: any) {
      setError(err.reason || err.message || 'Failed to submit vote');
      setLoading(false);
    }
  };

  const getStateText = (state: VotingState | null) => {
    switch (state) {
      case VotingState.Created: return 'Created / Waiting to Start';
      case VotingState.Voting: return 'Voting Active';
      case VotingState.Ended: return 'Voting Ended';
      default: return 'Unknown';
    }
  };

  const getStateClass = (state: VotingState | null) => {
    switch (state) {
      case VotingState.Created: return 'status-created';
      case VotingState.Voting: return 'status-voting';
      case VotingState.Ended: return 'status-ended';
      default: return '';
    }
  };

  return (
    <div className="glass-panel">
      <div className="glass-content">
        <h1>Voting DApp</h1>
        <p className="subtitle">Secure and transparent decentralized voting</p>

        {!isConnected ? (
          <div className="connect-wallet-container">
            <button className="button" onClick={connectWallet}>
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12V7H5a2 2 0 0 1 0-4h14v4"/><path d="M3 5v14a2 2 0 0 0 2 2h16v-5"/><path d="M18 12a2 2 0 0 0 0 4h4v-4Z"/></svg>
              Connect Wallet to Start
            </button>
            {error && <div className="message error">{error}</div>}
          </div>
        ) : (
          <div className="dashboard">
            <div className="status-bar">
              <div className="wallet-info">
                <span style={{ color: 'var(--text-secondary)' }}>Connected:</span>
                <span className="wallet-address">{address.slice(0, 6)}...{address.slice(-4)}</span>
              </div>
              {votingState !== null && (
                <div className={`status-badge ${getStateClass(votingState)}`}>
                  {getStateText(votingState)}
                </div>
              )}
            </div>

            {!contract ? (
              <div className="input-group">
                <div>
                  <h3>Connect to Contract</h3>
                  <p>Enter the deployed Voting contract address</p>
                </div>
                <input 
                  className="input"
                  type="text" 
                  placeholder="0x..." 
                  value={contractAddress}
                  onChange={(e) => setContractAddress(e.target.value)}
                />
                <button className="button" onClick={loadContract} disabled={!contractAddress || loading}>
                  {loading ? 'Loading...' : 'Load Contract'}
                </button>
                {error && <div className="message error">{error}</div>}
              </div>
            ) : (
              <>
                {loading && <div className="loading-spinner"></div>}
                
                {error && <div className="message error">{error}</div>}
                {message && <div className="message success">{message}</div>}

                {candidates.length > 0 && !loading && (
                  <div>
                    <h3 style={{ marginBottom: '1.5rem', fontSize: '1.5rem' }}>Candidates</h3>
                    <div className="candidates-grid">
                      {candidates.map((c, idx) => (
                        <div key={idx} className="candidate-card">
                          <h4 className="candidate-name">{c.name}</h4>
                          
                          {votingState === VotingState.Ended && (
                            <div>
                              <p className="vote-count">{c.votes}</p>
                              <span className="vote-label">Votes</span>
                            </div>
                          )}
                          
                          {votingState === VotingState.Voting && (
                            <button 
                              className="button button-success" 
                              style={{ width: '100%', marginTop: 'auto' }}
                              onClick={() => handleVote(c.name)}
                              disabled={loading}
                            >
                              Vote
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="admin-controls">
                  <p>Admin Controls (Only Official)</p>
                  <button 
                    className="button" 
                    onClick={handleStartVote} 
                    disabled={votingState !== VotingState.Created || loading}
                  >
                    Start Voting
                  </button>
                  <button 
                    className="button button-danger" 
                    onClick={handleEndVote}
                    disabled={votingState !== VotingState.Voting || loading}
                  >
                    End Voting
                  </button>
                  <button
                    className="button"
                    style={{ background: 'transparent', border: '1px solid var(--glass-border)' }}
                    onClick={() => fetchContractData()}
                    disabled={loading}
                  >
                    Refresh Data
                  </button>
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
