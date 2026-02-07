import { useState } from 'react';
import { MatrixContainer } from './components/layout/MatrixContainer';
import { Terminal, Briefcase, Play, Pause } from 'lucide-react';
import { useWalletStore } from './stores/useWalletStore';
import { useBotStore } from './stores/useBotStore';
import { AutoPilot } from './components/logic/AutoPilot';

import { MarketScanner } from './components/dashboard/MarketScanner';
import { AnalysisPanel } from './components/dashboard/AnalysisPanel';
import { PortfolioModal } from './components/dashboard/PortfolioModal';
import { SettingsView } from './components/SettingsView';
import { WalletConnect } from './components/ui/WalletConnect';

function App() {
  const { isConnected, usdcBalance, address } = useWalletStore();
  const { isBotRunning, startBot, stopBot, logs } = useBotStore();
  
  const [activeTab, setActiveTab] = useState<'dashboard' | 'markets' | 'settings'>('dashboard');
  const [showPortfolio, setShowPortfolio] = useState(false);

  return (
    <MatrixContainer>
      <AutoPilot />
      
      {showPortfolio && <PortfolioModal onClose={() => setShowPortfolio(false)} />}

      {/* ЭКРАН ВХОДА (Если не подключен) */}
      {!isConnected ? (
        <div className="h-screen flex items-center justify-center p-4">
          <div className="w-full max-w-md">
            <div className="text-center mb-8">
              <h1 className="text-5xl font-bold tracking-tighter text-flicker mb-2">MATRIX <span className="text-matrix-text-secondary">BOT</span></h1>
              <p className="text-matrix-text-muted font-mono text-xs uppercase tracking-[0.3em]">Neural Interface v2.0</p>
            </div>
            <WalletConnect />
          </div>
        </div>
      ) : (
        /* ОСНОВНОЙ ИНТЕРФЕЙС (Если подключен) */
        <div className="h-screen flex flex-col p-4 overflow-hidden">
          
          {/* HEADER */}
          <header className="flex justify-between items-center mb-6 border-b border-matrix-border-primary pb-4 shrink-0">
            <div>
              <div className="text-matrix-text-primary font-bold text-xl tracking-widest uppercase">System Online</div>
              <div className="text-[10px] text-matrix-text-muted font-mono opacity-70">{address}</div>
            </div>
            
            <div className="flex items-center gap-6">
                {/* БАЛАНС */}
                <div className="text-right">
                    <div className="text-xs text-matrix-text-muted uppercase">Balance</div>
                    <div className="text-xl font-bold text-white">${usdcBalance} <span className="text-xs text-matrix-text-primary">USDC</span></div>
                </div>

                {/* КНОПКА ПОРТФОЛИО */}
                <button 
                  onClick={() => setShowPortfolio(true)}
                  className="p-2 border border-matrix-border-secondary text-matrix-text-primary hover:bg-matrix-text-primary hover:text-black transition-all rounded"
                  title="Portfolio"
                >
                  <Briefcase size={20} />
                </button>

                {/* ЕБУЧАЯ КНОПКА СТАРТ / СТОП */}
                <button
                  onClick={isBotRunning ? stopBot : startBot}
                  className={`flex items-center gap-2 px-6 py-2 rounded font-bold tracking-tighter transition-all border-2 ${
                    isBotRunning 
                    ? 'border-matrix-status-error text-matrix-status-error hover:bg-matrix-status-error hover:text-white' 
                    : 'border-matrix-text-primary text-matrix-text-primary hover:bg-matrix-text-primary hover:text-black shadow-[0_0_15px_rgba(0,255,0,0.3)]'
                  }`}
                >
                  {isBotRunning ? <><Pause size={18} fill="currentColor" /> STOP BOT</> : <><Play size={18} fill="currentColor" /> START AUTO-PILOT</>}
                </button>
            </div>
          </header>

          {/* ТАБЫ */}
          <nav className="flex gap-2 mb-4 shrink-0">
            <button onClick={() => setActiveTab('dashboard')} className={`px-6 py-2 font-bold text-xs tracking-widest border-b-2 transition-all ${activeTab === 'dashboard' ? 'border-matrix-text-primary text-white' : 'border-transparent text-matrix-text-muted'}`}>DASHBOARD</button>
            <button onClick={() => setActiveTab('markets')} className={`px-6 py-2 font-bold text-xs tracking-widest border-b-2 transition-all ${activeTab === 'markets' ? 'border-matrix-text-primary text-white' : 'border-transparent text-matrix-text-muted'}`}>MARKETS</button>
            <button onClick={() => setActiveTab('settings')} className={`px-6 py-2 font-bold text-xs tracking-widest border-b-2 transition-all ${activeTab === 'settings' ? 'border-matrix-text-primary text-white' : 'border-transparent text-matrix-text-muted'}`}>SETTINGS</button>
          </nav>

          {/* КОНТЕНТ */}
          <div className="flex-1 overflow-hidden">
            {activeTab === 'dashboard' && (
              <div className="grid grid-cols-12 gap-6 h-full">
                <div className="col-span-4 flex flex-col gap-4 h-full overflow-hidden">
                  <MarketScanner />
                  <div className="flex-1 border border-matrix-border-secondary bg-black/40 p-3 rounded overflow-hidden flex flex-col">
                    <div className="flex items-center gap-2 text-matrix-text-secondary text-[10px] mb-2 uppercase tracking-widest border-b border-matrix-border-secondary/30 pb-1">
                      <Terminal size={12} /> Console Output
                    </div>
                    <div className="flex-1 overflow-y-auto font-mono text-[10px] space-y-1 custom-scrollbar">
                      {logs.slice().map((log) => (
                        <div key={log.id} className={log.type === 'error' ? 'text-matrix-status-error' : log.type === 'trade' ? 'text-matrix-status-success font-bold' : 'text-matrix-text-muted'}>
                          <span className="opacity-40">[{log.time}]</span> {log.message}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
                <div className="col-span-8 h-full overflow-hidden">
                  <AnalysisPanel />
                </div>
              </div>
            )}
            {activeTab === 'markets' && <div className="h-full overflow-hidden"><MarketScanner /></div>}
            {activeTab === 'settings' && <SettingsView />}
          </div>
        </div>
      )}
    </MatrixContainer>
  );
}

export default App;