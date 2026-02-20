import { useState, useEffect } from 'react'
import { ethers } from 'ethers'
import './App.css'

function App() {
  const [walletAddress, setWalletAddress] = useState('')
  const [responseMessage, setResponseMessage] = useState('')
  const [isConnecting, setIsConnecting] = useState(false)
  const [isSimulating, setIsSimulating] = useState(false)
  const [view, setView] = useState('publisher') // 'publisher' or 'advertiser'

  // Data State
  const [ads, setAds] = useState([])
  const [transactions, setTransactions] = useState([])

  // Real-time behavioral tracking
  const [lastClickTime, setLastClickTime] = useState(0)
  // We use a property on window to ensure it updates instantly across clicks
  if (typeof window !== 'undefined' && !window.adClickCounter) {
    window.adClickCounter = 0;
  }

  // Dashboard Metrics
  const [metrics, setMetrics] = useState({
    totalEarnings: "0.000",
    clicksValidated: 0,
    fraudBlocked: 0,
    activeCampaigns: 0
  })

  // Advertiser Form State
  const [newAd, setNewAd] = useState({ title: '', image: '', targetUrl: '' })

  useEffect(() => {
    fetchAds()
    // Reset global counter on page load
    if (typeof window !== 'undefined') {
      window.adClickCounter = 0;
    }
    // Local storage for simulation metrics
    const savedMetrics = localStorage.getItem('adchain_metrics')
    if (savedMetrics) setMetrics(JSON.parse(savedMetrics))
  }, [])

  useEffect(() => {
    localStorage.setItem('adchain_metrics', JSON.stringify(metrics))
  }, [metrics])

  const fetchAds = async () => {
    try {
      const res = await fetch('http://localhost:3001/get-ads')
      const data = await res.json()
      setAds(data)
      setMetrics(prev => ({ ...prev, activeCampaigns: data.length }))
    } catch (e) {
      console.error("Failed to fetch ads")
    }
  }

  const connectWallet = async () => {
    if (typeof window.ethereum === 'undefined') {
      alert('MetaMask is not installed!')
      return
    }
    try {
      setIsConnecting(true)
      const provider = new ethers.BrowserProvider(window.ethereum)
      const accounts = await provider.send('eth_requestAccounts', [])
      setWalletAddress(accounts[0])
    } catch (error) {
      console.error(error)
    } finally {
      setIsConnecting(false)
    }
  }

  const uploadAd = async (e) => {
    e.preventDefault()
    try {
      const res = await fetch('http://localhost:3001/upload-ad', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newAd)
      })
      const data = await res.json()
      setResponseMessage("Ad Successfully Published to IPFS")
      fetchAds()
      setNewAd({ title: '', image: '', targetUrl: '' })
      setTimeout(() => setResponseMessage(''), 4000)
    } catch (e) { setResponseMessage("Upload failed") }
  }

  const simulateClick = async (adId) => {
    setIsSimulating(true)
    setResponseMessage('')

    const now = Date.now()
    const actualInterval = lastClickTime === 0 ? 5000 : now - lastClickTime

    // Increment global counter instantly so frequency is accurate for rapid clicks
    window.adClickCounter = (window.adClickCounter || 0) + 1
    const currentFrequency = window.adClickCounter

    setLastClickTime(now)

    try {
      const res = await fetch('http://localhost:3001/simulate-click', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          adId: adId,
          walletAddress: walletAddress,
          clickFrequency: currentFrequency,
          timeInterval: actualInterval,
          deviceType: 'desktop'
        }),
      })
      const data = await res.json()

      if (data.valid) {
        setResponseMessage("✅ Connection Secured: Payment Released")
        const newTotal = (parseFloat(metrics.totalEarnings) + 0.0001).toFixed(4)
        setMetrics(prev => ({
          ...prev,
          totalEarnings: newTotal,
          clicksValidated: prev.clicksValidated + 1
        }))

        if (data.transactionHash) {
          setTransactions(prev => [{
            id: data.transactionHash,
            amount: "0.0001 ETH",
            url: data.explorerUrl,
            time: new Date().toLocaleTimeString()
          }, ...prev])
        }
      } else {
        setResponseMessage("🛑 Security Alert: Fraudulent Pattern Detected")
        setMetrics(prev => ({
          ...prev,
          fraudBlocked: prev.fraudBlocked + 1
        }))
      }

      setTimeout(() => setResponseMessage(''), 4000)
    } catch (error) {
      setResponseMessage('Error: Backend Node Offline')
    } finally {
      setIsSimulating(false)
    }
  }

  return (
    <div className="dashboard-layout">
      {/* Sidebar Navigation */}
      <aside className="sidebar">
        <div className="logo-section">
          <div className="logo-icon">🔗</div>
          <h1>AdChain</h1>
        </div>

        <nav className="nav-links">
          <button
            className={`nav-item ${view === 'publisher' ? 'active' : ''}`}
            onClick={() => setView('publisher')}
          >
            📊 Publisher View
          </button>
          <button
            className={`nav-item ${view === 'advertiser' ? 'active' : ''}`}
            onClick={() => setView('advertiser')}
          >
            🚀 Advertiser Portal
          </button>
          <button className="nav-item">🛡️ Security Logs</button>
          <button className="nav-item">⚙️ Settings</button>
        </nav>

        <div className="sidebar-footer">
          <p className="subtitle" style={{ fontSize: '0.7rem' }}>DECENTRALIZED NODE v1.0.4</p>
        </div>
      </aside>

      {/* Main Panel */}
      <main className="main-content">
        <div className="top-bar">
          <div className="page-title">
            <h2>{view === 'publisher' ? 'Publisher Dashboard' : 'Campaign Manager'}</h2>
            <p>{view === 'publisher' ? 'Monitor and monetize decentralized ad traffic.' : 'Deploy and manage your global ad campaigns.'}</p>
          </div>

          <div className="wallet-badge" onClick={connectWallet}>
            <div className="dot"></div>
            {walletAddress ? `${walletAddress.slice(0, 6)}...${walletAddress.slice(-4)}` : 'Link Wallet'}
          </div>
        </div>

        {/* Real-time Stats */}
        <div className="stats-grid">
          <div className="stat-card">
            <span className="stat-label">Total Earnings</span>
            <span className="stat-value">{metrics.totalEarnings} ETH</span>
            <div className="stat-trend trend-up">↑ 12% vs last session</div>
          </div>
          <div className="stat-card">
            <span className="stat-label">Clicks Validated</span>
            <span className="stat-value">{metrics.clicksValidated}</span>
            <div className="stat-trend trend-up">ML Verified</div>
          </div>
          <div className="stat-card">
            <span className="stat-label">Bot Fraud Blocked</span>
            <span className="stat-value" style={{ color: 'var(--error)' }}>{metrics.fraudBlocked}</span>
            <div className="stat-trend" style={{ color: 'var(--text-muted)' }}>Protection Active</div>
          </div>
          <div className="stat-card">
            <span className="stat-label">Active Ad Nodes</span>
            <span className="stat-value">{metrics.activeCampaigns}</span>
            <div className="stat-trend" style={{ color: 'var(--primary)' }}>Real-time Sync</div>
          </div>
        </div>

        {view === 'advertiser' ? (
          <div className="advertiser-panel">
            <div className="premium-form">
              <h3>Create New Campaign</h3>
              <p className="subtitle" style={{ marginBottom: '2rem' }}>Upload metadata to IPFS and set bounty logic.</p>
              <form onSubmit={uploadAd}>
                <div className="input-box">
                  <label>Campaign Title</label>
                  <input type="text" value={newAd.title} onChange={e => setNewAd({ ...newAd, title: e.target.value })} placeholder="Enter headline..." required />
                </div>
                <div className="input-box">
                  <label>Creative URL</label>
                  <input type="text" value={newAd.image} onChange={e => setNewAd({ ...newAd, image: e.target.value })} placeholder="Paste IPFS or Web URL" required />
                </div>
                <div className="input-box">
                  <label>Destination Link</label>
                  <input type="text" value={newAd.targetUrl} onChange={e => setNewAd({ ...newAd, targetUrl: e.target.value })} placeholder="Target URL" required />
                </div>
                <button type="submit" className="submit-btn shadow-btn">Publish to Network</button>
              </form>
            </div>
          </div>
        ) : (
          <div className="panel-grid">
            <div className="ads-section">
              <div className="ads-section-header">
                <h3>Live Ad Inventory</h3>
                <span className="subtitle">{ads.length} Ads Available</span>
              </div>
              <div className="ads-container">
                {ads.map(ad => (
                  <div key={ad.id} className="premium-ad-card">
                    <div className="ad-cid">{ad.id.slice(0, 10)}</div>
                    <div className="ad-image-container">
                      <img src={ad.image} alt={ad.title} />
                    </div>
                    <div className="ad-info">
                      <h3>{ad.title}</h3>
                      <button onClick={() => simulateClick(ad.id)} className="action-btn">
                        {isSimulating ? <span className="animate-pulse">Analyzing...</span> : 'Interact & Earn 0.0001 ETH'}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <aside className="glass-panel">
              <div className="panel-header">
                <h3>Verified Payouts</h3>
              </div>
              <div className="transactions-list">
                {transactions.length === 0 ? <p className="subtitle">Waiting for valid click verification...</p> :
                  transactions.map(tx => (
                    <div key={tx.id} className="tx-item">
                      <div className="tx-meta">
                        <span className="tx-amount-text">+{tx.amount}</span>
                        <span className="tx-timestamp">{tx.time}</span>
                      </div>
                      <a href={tx.url} target="_blank" rel="noreferrer" className="receipt-btn">View On-chain</a>
                    </div>
                  ))
                }
              </div>
            </aside>
          </div>
        )}

        {responseMessage && (
          <div className={`toast ${responseMessage.includes('Alert') ? 'fraud' : 'success'}`}>
            <span>{responseMessage.includes('Alert') ? '🛡️' : '🚀'}</span>
            <p>{responseMessage}</p>
          </div>
        )}
      </main>
    </div>
  )
}

export default App
