
import React, { useState, useEffect, useRef } from 'react';
import { Bot, Play, Square, Activity, Settings, RefreshCw, AlertTriangle, Zap, Timer, TrendingUp, TrendingDown, ChevronDown, Signal } from 'lucide-react';

interface Trade {
  id: string;
  pair: string;
  time: string;
  type: 'BUY' | 'SELL';
  entry: number;
  amount: number;
  pnl: number;
  status: 'OPEN' | 'CLOSED';
  result?: 'WIN' | 'LOSS';
  strategyUsed: string;
}

interface Candle {
  time: number; // Timestamp
  open: number;
  high: number;
  low: number;
  close: number;
  isClosed?: boolean; // To track if candle is finalized
}

const INITIAL_BALANCE = 10000;
const PAIRS = [
  { label: 'EUR/USD', id: 'EUR/USD', binanceSymbol: 'eurusdt', type: 'forex' },
  { label: 'GBP/USD', id: 'GBP/USD', binanceSymbol: 'gbpusdt', type: 'forex' },
  { label: 'BTC/USD', id: 'BTC/USD', binanceSymbol: 'btcusdt', type: 'crypto' },
  { label: 'ETH/USD', id: 'ETH/USD', binanceSymbol: 'ethusdt', type: 'crypto' },
  { label: 'EUR/JPY', id: 'EUR/JPY', binanceSymbol: null, type: 'forex' }, // Fallback to Sim
  { label: 'USD/JPY', id: 'USD/JPY', binanceSymbol: null, type: 'forex' }, // Fallback to Sim
];

const STRATEGIES = [
    { id: 'wick_rejection', name: 'Wick Rejection v3.1' },
    { id: 'three_crows', name: 'Three Black Crows' },
    { id: 'bollinger_rev', name: 'Bollinger Reversal' },
    { id: 'momentum_pin', name: 'Momentum Pinball' }
];

const SIM_CANDLE_DURATION = 5; // Seconds per candle (Simulation)

export const TradeBot: React.FC = () => {
  const [isRunning, setIsRunning] = useState(false);
  const [balance, setBalance] = useState(INITIAL_BALANCE);
  const [selectedPairId, setSelectedPairId] = useState('EUR/USD');
  const [selectedStrategy, setSelectedStrategy] = useState('wick_rejection');
  const [trades, setTrades] = useState<Trade[]>([]);
  const [candles, setCandles] = useState<Candle[]>([]);
  const [currentCandle, setCurrentCandle] = useState<Candle | null>(null);
  const [alertMsg, setAlertMsg] = useState<string | null>(null);
  const [martingaleStep, setMartingaleStep] = useState(0);
  const [isLiveConnection, setIsLiveConnection] = useState(false);
  
  // Refs for accessing latest state inside closures (intervals/websockets)
  const isRunningRef = useRef(isRunning);
  const strategyRef = useRef(selectedStrategy);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const wsRef = useRef<WebSocket | null>(null);
  const timeInCandleRef = useRef(0);
  const lastCloseRef = useRef(1.0850); 

  // Sync refs
  useEffect(() => { isRunningRef.current = isRunning; }, [isRunning]);
  useEffect(() => { strategyRef.current = selectedStrategy; }, [selectedStrategy]);

  const selectedPair = PAIRS.find(p => p.id === selectedPairId) || PAIRS[0];
  const useLive = !!selectedPair.binanceSymbol;

  // Helper: Formatted Time
  const getTime = () => new Date().toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' });

  // --- Strategy Logic ---
  
  const getWickRatio = (c: Candle) => {
      const isGreen = c.close >= c.open;
      // Avoid division by zero
      const bodySize = Math.abs(c.close - c.open) || 0.00001; 
      
      if (isGreen) {
          const upperWick = c.high - c.close;
          const lowerWick = c.open - c.low;
          return { upperWick, lowerWick, isGreen: true, bodySize };
      } else {
          const upperWick = c.high - c.open;
          const lowerWick = c.close - c.low;
          return { upperWick, lowerWick, isGreen: false, bodySize };
      }
  };

  const checkPattern = (history: Candle[], current: Candle, strategy: string) => {
      // Need at least 3 closed candles history
      if (history.length < 3) return null;

      if (strategy === 'wick_rejection') {
          const c1 = history[history.length - 3];
          const c2 = history[history.length - 2];
          const c3 = history[history.length - 1]; // Last fully closed candle

          const w1 = getWickRatio(c1);
          const w2 = getWickRatio(c2);
          const w3 = getWickRatio(c3);

          // Strategy: 3 Consecutive Green with Longer Lower Wick -> DOWN (Reversal)
          const conditionDown = 
              w1.isGreen && w1.lowerWick > w1.upperWick &&
              w2.isGreen && w2.lowerWick > w2.upperWick &&
              w3.isGreen && w3.lowerWick > w3.upperWick;

          // Strategy: 3 Consecutive Red with Longer Upper Wick -> UP (Reversal)
          const conditionUp = 
              !w1.isGreen && w1.upperWick > w1.lowerWick &&
              !w2.isGreen && w2.upperWick > w2.lowerWick &&
              !w3.isGreen && w3.upperWick > w3.lowerWick;

          if (conditionDown) return 'DOWN';
          if (conditionUp) return 'UP';
      }
      
      return null;
  };

  // --- Core Trade Processing ---

  const processCandleClose = (isSim: boolean, closedCandle?: Candle) => {
    setCandles(prevHistory => {
        const candleToClose = isSim ? currentCandle : closedCandle;
        if (!candleToClose) return prevHistory;

        const newHistory = [...prevHistory, candleToClose];
        if (newHistory.length > 60) newHistory.shift();

        // 1. Evaluate OPEN Trades
        setTrades(currTrades => {
            let newTrades = [...currTrades];
            let pnlChange = 0;
            let lossOccurred = false;
            let winOccurred = false;

            newTrades = newTrades.map(t => {
                if (t.status === 'OPEN') {
                    const win = t.type === 'BUY' 
                        ? candleToClose.close > t.entry 
                        : candleToClose.close < t.entry;
                    
                    const result = win ? 'WIN' : 'LOSS';
                    const pnl = win ? t.amount * 0.82 : -t.amount;
                    pnlChange += pnl;
                    
                    if (win) winOccurred = true;
                    else lossOccurred = true;

                    return { ...t, status: 'CLOSED', pnl, result };
                }
                return t;
            });

            if (pnlChange !== 0) setBalance(b => b + pnlChange);
            if (winOccurred) setMartingaleStep(0);
            if (lossOccurred) setMartingaleStep(s => s + 1);

            // 2. Generate NEW Trades (if running)
            // Use Refs to get the latest state without closure staleness
            const activeStrategy = strategyRef.current;
            const isBotActive = isRunningRef.current;

            if (isBotActive) {
                const signal = checkPattern(newHistory, candleToClose, activeStrategy);
                
                // Alert Handling
                if (signal) setAlertMsg(`⚠️ ${activeStrategy}: ${signal} Signal Detected`);
                else setAlertMsg(null);

                // Execution Logic
                const hasOpen = newTrades.some(t => t.status === 'OPEN');
                if (!hasOpen) {
                    let entryType: 'BUY' | 'SELL' | null = null;
                    let amount = 100;

                    if (lossOccurred && martingaleStep < 4) {
                        const lostTrade = newTrades.find(t => t.result === 'LOSS' && t.status === 'CLOSED'); 
                        if (lostTrade) {
                            entryType = lostTrade.type; 
                            amount = 100 * Math.pow(2.2, martingaleStep + 1);
                            setAlertMsg(`🔄 Martingale Recovery Step ${martingaleStep + 1}`);
                        }
                    } else if (signal) {
                        entryType = signal === 'DOWN' ? 'SELL' : 'BUY';
                    }

                    if (entryType) {
                        newTrades.unshift({
                            id: Math.random().toString(36).substr(2,9),
                            pair: selectedPairId,
                            time: getTime(),
                            type: entryType,
                            entry: candleToClose.close,
                            amount: parseFloat(amount.toFixed(2)),
                            pnl: 0,
                            status: 'OPEN',
                            strategyUsed: activeStrategy
                        });
                    }
                }
            }

            return newTrades;
        });

        // Start New Candle (Only for Sim)
        if (isSim) {
            setCurrentCandle(prev => ({
                time: Date.now(),
                open: prev!.close,
                high: prev!.close,
                low: prev!.close,
                close: prev!.close
            }));
        }

        return newHistory;
    });
  };

  // --- Simulation Engine ---

  const runSimulationStep = () => {
    // Sim runs chart even if bot is off, trades only execute if isRunningRef is true inside processCandleClose
      setBalance(prevBal => {
          setCurrentCandle(prev => {
              if (!prev) return null;
              const vol = 0.00015; 
              const drift = Math.sin(Date.now() / 10000) * 0.00005; 
              const shock = (Math.random() - 0.5) * vol;
              const newClose = prev.close + drift + shock;
              return {
                  ...prev,
                  close: newClose,
                  high: Math.max(prev.high, newClose),
                  low: Math.min(prev.low, newClose)
              };
          });

          timeInCandleRef.current += 0.1; // 100ms tick

          if (timeInCandleRef.current >= SIM_CANDLE_DURATION) {
              timeInCandleRef.current = 0;
              processCandleClose(true); // True = Sim Mode
          }

          return prevBal;
      });
  };

  // --- Data Connection (WS or Sim) ---
  
  useEffect(() => {
    // Cleanup previous connections
    if (intervalRef.current) clearInterval(intervalRef.current);
    if (wsRef.current) wsRef.current.close();

    // Reset State
    setCandles([]);
    setCurrentCandle(null);
    setTrades([]);
    setAlertMsg(null);
    setIsLiveConnection(false);
    
    if (useLive) {
        // --- LIVE MODE ---
        const symbol = selectedPair.binanceSymbol;
        
        // 1. Fetch History (Crucial for seeing initial data)
        const fetchHistory = async () => {
             try {
                 const res = await fetch(`https://api.binance.com/api/v3/klines?symbol=${symbol?.toUpperCase()}&interval=1m&limit=100`);
                 const data = await res.json();
                 
                 if (Array.isArray(data)) {
                     const history = data.map((d: any) => ({
                         time: d[0],
                         open: parseFloat(d[1]),
                         high: parseFloat(d[2]),
                         low: parseFloat(d[3]),
                         close: parseFloat(d[4]),
                         isClosed: true
                     }));
                     
                     // The last item is usually the currently open candle
                     const latest = history.pop();
                     setCandles(history);
                     if (latest) {
                         setCurrentCandle({ ...latest, isClosed: false });
                     }
                 }
             } catch (err) {
                 console.error("Failed to fetch historical candles:", err);
             }
        };
        
        fetchHistory();

        // 2. Connect WebSocket
        const ws = new WebSocket(`wss://stream.binance.com:9443/ws/${symbol}@kline_1m`);
        wsRef.current = ws;

        ws.onopen = () => {
            setIsLiveConnection(true);
            setAlertMsg("🟢 Connecting to Binance Live Feed...");
            setTimeout(() => setAlertMsg(null), 2000);
        };

        ws.onmessage = (event) => {
            const data = JSON.parse(event.data);
            const k = data.k; 
            const candle: Candle = {
                time: k.t,
                open: parseFloat(k.o),
                high: parseFloat(k.h),
                low: parseFloat(k.l),
                close: parseFloat(k.c),
                isClosed: k.x
            };

            setCurrentCandle(candle);

            if (k.x) {
                // Candle Closed
                processCandleClose(false, candle);
            }
        };

        ws.onerror = () => {
            setAlertMsg("🔴 Live Feed Error. Check Connection.");
            setIsLiveConnection(false);
        };

    } else {
        // --- SIMULATION MODE ---
        const initialCandles: Candle[] = [];
        let price = lastCloseRef.current;
        if (selectedPairId.includes('JPY')) price = 145.50;
        if (selectedPairId.includes('BTC')) price = 64000;

        // Generate fake history
        for(let i=0; i<60; i++) {
            const open = price;
            const change = (Math.random() - 0.5) * (price * 0.0005);
            const close = price + change;
            initialCandles.push({ time: Date.now() - (60-i)*5000, open, high: Math.max(open,close), low: Math.min(open,close), close, isClosed: true });
            price = close;
        }
        setCandles(initialCandles);
        setCurrentCandle({ time: Date.now(), open: price, high: price, low: price, close: price });

        // Always run sim loop, trades only trigger if isRunningRef is true
        intervalRef.current = setInterval(runSimulationStep, 100);
    }

    return () => {
        if (wsRef.current) wsRef.current.close();
        if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [selectedPairId, useLive]); // Note: Removed isRunning from deps to prevent chart reset on start/stop

  // --- Rendering ---

  const renderCandles = () => {
      if (candles.length === 0 && !currentCandle) return <div className="w-full h-full flex items-center justify-center text-slate-600 font-mono animate-pulse">Waiting for Market Data...</div>;
      
      const all = currentCandle ? [...candles, currentCandle] : candles;
      const min = Math.min(...all.map(c => c.low));
      const max = Math.max(...all.map(c => c.high));
      const range = max - min || 0.0001;
      
      const height = 280;
      const candleWidth = 10;
      const spacing = 4;

      return (
          <div className="relative h-full w-full bg-[#0a0f1e] overflow-hidden">
              <div className="absolute inset-0 bg-chart-grid opacity-20"></div>
              
              <svg width="100%" height="100%" preserveAspectRatio="none">
                  {all.map((c, i) => {
                      const displayCount = 60;
                      if (i < all.length - displayCount) return null;
                      const displayIndex = i - (all.length - displayCount);
                      const xPos = displayIndex * (candleWidth + spacing) + 20;

                      const yHigh = height - ((c.high - min) / range) * (height - 40) - 20;
                      const yLow = height - ((c.low - min) / range) * (height - 40) - 20;
                      const yOpen = height - ((c.open - min) / range) * (height - 40) - 20;
                      const yClose = height - ((c.close - min) / range) * (height - 40) - 20;
                      
                      const isGreen = c.close >= c.open;
                      const color = isGreen ? '#10b981' : '#ef4444';

                      return (
                          <g key={i}>
                              <line x1={xPos + candleWidth/2} y1={yHigh} x2={xPos + candleWidth/2} y2={yLow} stroke={color} strokeWidth="1" />
                              <rect 
                                x={xPos} 
                                y={Math.min(yOpen, yClose)} 
                                width={candleWidth} 
                                height={Math.max(1, Math.abs(yOpen - yClose))} 
                                fill={color} 
                              />
                          </g>
                      );
                  })}
                  {/* Entry Line */}
                  {trades.find(t => t.status === 'OPEN') && (
                      <line 
                        x1="0" 
                        y1={height - ((trades.find(t => t.status === 'OPEN')!.entry - min) / range) * (height - 40) - 20}
                        x2="100%"
                        y2={height - ((trades.find(t => t.status === 'OPEN')!.entry - min) / range) * (height - 40) - 20}
                        stroke="#f59e0b"
                        strokeWidth="1"
                        strokeDasharray="4 4"
                        strokeOpacity="0.8"
                      />
                  )}
              </svg>

              {/* Current Price Label */}
              {currentCandle && (
                  <div className="absolute right-0 bg-emerald-600 text-white text-[10px] font-mono px-1 py-0.5 rounded-l" 
                       style={{ top: `${height - ((currentCandle.close - min) / range) * (height - 40) - 28}px` }}>
                      {currentCandle.close.toFixed(useLive && selectedPair.type === 'crypto' ? 2 : 5)}
                  </div>
              )}

              {/* Alert Popup */}
              {alertMsg && (
                  <div className="absolute top-4 left-1/2 -translate-x-1/2 bg-slate-800/90 backdrop-blur border border-amber-500/50 text-amber-400 px-4 py-2 rounded-full shadow-xl flex items-center gap-2 z-20 animate-bounce">
                      <AlertTriangle className="w-4 h-4" /> 
                      <span className="text-xs font-bold">{alertMsg}</span>
                  </div>
              )}
          </div>
      );
  };

  return (
    <div className="max-w-7xl mx-auto p-4 md:p-6 h-[calc(100vh-80px)] flex flex-col">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-6 gap-4">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-indigo-600 to-purple-700 flex items-center justify-center shadow-lg shadow-indigo-900/20 border border-indigo-400/30">
            <Bot className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-black text-white tracking-tight">AutoTrader <span className="text-emerald-400">Pro</span></h1>
            <div className="flex items-center gap-2 text-xs text-slate-400 font-mono uppercase tracking-wider">
              <span className={`w-2 h-2 rounded-full ${isLiveConnection ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'}`}></span>
              {isLiveConnection ? 'Market Connected' : 'System Ready'}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-4 bg-slate-900/80 p-2 rounded-xl border border-slate-800 backdrop-blur-sm">
          <div className="text-right px-2">
             <p className="text-[10px] text-slate-500 uppercase font-bold">Live P&L</p>
             <p className={`text-xl font-mono font-bold ${balance >= INITIAL_BALANCE ? 'text-emerald-400' : 'text-rose-400'}`}>
                ${balance.toFixed(2)}
             </p>
          </div>
          <button 
            onClick={isRunning ? () => setIsRunning(false) : () => setIsRunning(true)}
            className={`px-6 py-3 rounded-lg font-bold flex items-center gap-2 shadow-lg transition-all border ${isRunning ? 'bg-rose-600 border-rose-500 hover:bg-rose-700 text-white' : 'bg-emerald-600 border-emerald-500 hover:bg-emerald-500 text-white'}`}
          >
            {isRunning ? <><Square className="w-4 h-4 fill-current" /> STOP ENGINE</> : <><Play className="w-4 h-4 fill-current" /> START BOT</>}
          </button>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 flex-1 min-h-0">
        
        {/* Left Column: Controls (3 Cols) */}
        <div className="lg:col-span-3 bg-slate-900 border border-slate-800 rounded-xl p-5 flex flex-col gap-6 shadow-xl overflow-y-auto">
            <div>
                <h3 className="text-xs font-bold text-slate-500 uppercase mb-4 flex items-center gap-2">
                    <Settings className="w-3 h-3" /> Bot Configuration
                </h3>
                <div className="space-y-4">
                    <div>
                        <label className="text-xs text-slate-400 block mb-1.5 font-bold">Target Pair</label>
                        <div className="relative">
                            <select 
                                value={selectedPairId}
                                onChange={(e) => setSelectedPairId(e.target.value)}
                                // Allow changing pair even if running for UX, but typically blocked.
                                // Re-enabling for fluid experience.
                                className="w-full bg-slate-950 border border-slate-700 rounded-lg p-3 pr-8 text-sm text-white focus:border-indigo-500 outline-none font-mono font-bold appearance-none transition-colors"
                            >
                                {PAIRS.map(p => <option key={p.id} value={p.id}>{p.label} {p.binanceSymbol ? '(Live)' : '(Sim)'}</option>)}
                            </select>
                            <ChevronDown className="absolute right-3 top-3.5 w-4 h-4 text-slate-500 pointer-events-none" />
                        </div>
                    </div>
                    
                    <div>
                        <label className="text-xs text-slate-400 block mb-1.5 font-bold">Active Strategy</label>
                        <div className="relative">
                            <select 
                                value={selectedStrategy}
                                onChange={(e) => setSelectedStrategy(e.target.value)}
                                className="w-full bg-slate-950 border border-slate-700 rounded-lg p-3 pr-8 text-sm text-emerald-400 focus:border-emerald-500 outline-none font-bold appearance-none transition-colors"
                            >
                                {STRATEGIES.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                            </select>
                            <ChevronDown className="absolute right-3 top-3.5 w-4 h-4 text-slate-500 pointer-events-none" />
                        </div>
                    </div>

                    <div className="p-4 bg-slate-950 rounded-lg border border-slate-800 space-y-3">
                        <div className="flex justify-between items-center">
                            <span className="text-xs font-bold text-slate-400">Data Source</span>
                            <span className={`text-xs font-bold ${useLive ? 'text-emerald-400' : 'text-amber-500'}`}>
                                {useLive ? 'BINANCE FEED' : 'ALGO SIM'}
                            </span>
                        </div>
                        <div className="flex justify-between items-center">
                            <span className="text-xs font-bold text-slate-400">Stake Size</span>
                            <span className="text-xs font-bold text-white">$100.00</span>
                        </div>
                        <div className="flex justify-between items-center">
                            <span className="text-xs font-bold text-slate-400">Candle Time</span>
                            <span className="text-xs font-bold text-white">{useLive ? '1 Min' : '5 Sec'}</span>
                        </div>
                    </div>
                </div>
            </div>

            <div className="mt-auto border-t border-slate-800 pt-6">
                 <div className="flex items-center gap-2 mb-4">
                     <Activity className="w-4 h-4 text-indigo-500" />
                     <span className="text-sm font-bold text-slate-200">Performance</span>
                 </div>
                 <div className="grid grid-cols-2 gap-3">
                     <div className="bg-slate-950 p-3 rounded border border-slate-800 text-center">
                         <div className="text-2xl font-bold text-white leading-none mb-1">{trades.filter(t => t.result === 'WIN').length}</div>
                         <div className="text-[10px] text-emerald-500 uppercase font-bold tracking-wide">Wins</div>
                     </div>
                     <div className="bg-slate-950 p-3 rounded border border-slate-800 text-center">
                         <div className="text-2xl font-bold text-white leading-none mb-1">{trades.filter(t => t.result === 'LOSS').length}</div>
                         <div className="text-[10px] text-rose-500 uppercase font-bold tracking-wide">Losses</div>
                     </div>
                 </div>
            </div>
        </div>

        {/* Middle: Chart (6 Cols) */}
        <div className="lg:col-span-6 flex flex-col gap-6 min-h-0">
            <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-xl flex flex-col flex-1 relative">
                <div className="absolute top-4 left-4 z-10 flex items-center gap-3">
                     <div className="bg-slate-900/90 backdrop-blur border border-slate-700 rounded-lg px-3 py-1.5 flex items-center gap-2 shadow-lg">
                        <span className="text-sm font-bold text-white">{selectedPair.label}</span>
                        <span className="text-[10px] text-slate-400 border-l border-slate-700 pl-2">{useLive ? '1M (Real)' : '5S (Sim)'}</span>
                     </div>
                     <div className={`border ${useLive ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400' : 'bg-amber-500/10 border-amber-500/30 text-amber-400'} text-[10px] font-bold px-2 py-1 rounded flex items-center gap-1.5`}>
                        <Signal className="w-3 h-3" />
                        {useLive ? 'LIVE DATA' : 'SIMULATION'}
                     </div>
                </div>
                <div className="flex-1 w-full h-full min-h-[300px]">
                   {renderCandles()}
                </div>
            </div>
        </div>

        {/* Right: Trade Log (3 Cols) */}
        <div className="lg:col-span-3 bg-slate-900 border border-slate-800 rounded-xl flex flex-col shadow-xl overflow-hidden">
            <div className="bg-slate-950 p-3 border-b border-slate-800 flex items-center justify-between">
                 <span className="text-xs font-bold text-slate-400 uppercase flex items-center gap-2">
                    <RefreshCw className={`w-3 h-3 ${isRunning ? 'animate-spin' : ''}`} /> Order Book
                 </span>
                 <button onClick={() => { setTrades([]); setBalance(INITIAL_BALANCE); }} className="text-[10px] px-2 py-1 bg-slate-800 hover:bg-slate-700 text-slate-400 rounded transition-colors border border-slate-700">
                    Reset
                 </button>
            </div>
            <div className="flex-1 overflow-y-auto p-0 scrollbar-thin scrollbar-thumb-slate-700">
                {trades.length === 0 ? (
                    <div className="flex flex-col items-center justify-center h-40 text-slate-600">
                        <Bot className="w-8 h-8 mb-2 opacity-20" />
                        <p className="text-xs">No orders executed yet.</p>
                    </div>
                ) : (
                    <div className="flex flex-col">
                        {trades.map((trade) => (
                            <div key={trade.id} className="p-3 border-b border-slate-800 hover:bg-slate-800/50 transition-colors">
                                <div className="flex justify-between items-start mb-1">
                                    <span className="text-xs font-bold text-white">{trade.pair}</span>
                                    <span className="text-[10px] text-slate-500">{trade.time}</span>
                                </div>
                                <div className="flex justify-between items-center mb-2">
                                    <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${trade.type === 'BUY' ? 'bg-emerald-950 text-emerald-400 border border-emerald-900' : 'bg-rose-950 text-rose-400 border border-rose-900'}`}>
                                        {trade.type === 'BUY' ? 'CALL' : 'PUT'}
                                    </span>
                                    <span className="text-xs font-mono text-slate-300">${trade.amount}</span>
                                </div>
                                <div className="flex justify-between items-center">
                                    <span className="text-[10px] text-slate-500 truncate max-w-[80px]">{trade.strategyUsed.replace('_', ' ')}</span>
                                    {trade.status === 'OPEN' ? (
                                        <span className="text-[10px] font-bold text-amber-500 animate-pulse">RUNNING...</span>
                                    ) : (
                                        <span className={`text-xs font-bold ${trade.pnl >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                                            {trade.pnl >= 0 ? '+' : ''}{trade.pnl.toFixed(2)}
                                        </span>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>

      </div>
    </div>
  );
};
