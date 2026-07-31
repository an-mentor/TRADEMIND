import { MindMapNode } from './types';

// This JSON acts as the single source of truth.
export const INITIAL_MIND_MAP: MindMapNode = {
  id: "root",
  label: "Ultimate Trading Mastery",
  description: "A complete path to professional trading, covering Binary Options (Quotex), Forex markets, and Cryptocurrency trading strategies.",
  metadata: {
    field: "Financial Trading",
    duration: "6 Months",
    prerequisites: "Basic Math, Risk Capital",
    skills: "Technical Analysis, Risk Management, Psychology, Chart Patterns",
    relatedRoles: "Day Trader, Swing Trader, Crypto Analyst"
  },
  mentors: [
    { id: "m-somro", name: "Somro", role: "Senior Trader & Mentor", experience: "8 Years", link: "#" },
    { id: "m-ayesha", name: "Ayesha", role: "Junior Trader & Support", experience: "2 Months", link: "#" }
  ],
  children: [
    {
      id: "phase-1",
      label: "Phase 1: Binary Trading (Quotex)",
      description: "Mastering short-term execution and platform mechanics.",
      metadata: { duration: "4 Weeks", type: "standard" },
      children: [
        {
          id: "mod-1",
          label: "Quotex Fundamentals",
          description: "Platform setup, interface, and basic operations.",
          metadata: { duration: "1 Week" },
          children: [
            {
              id: "t-1-1",
              label: "Platform Overview",
              description: "Navigating the Quotex interface and tools.",
              metadata: { duration: "1 Day" },
              mentorIds: ["m-ayesha"],
              content: "<h1>Quotex Interface Masterclass</h1><p>Binary options trading requires split-second decision making. Mastering the interface prevents costly execution errors.</p><h2>1. The Chart Area & Timeframes</h2><p>Quotex offers various chart types. <strong>Japanese Candlesticks</strong> are the industry standard because they reveal the psychology of the market.</p><ul><li><strong>Timeframes (TF):</strong> For binary trading, stick to lower timeframes. The <strong>1M (1 Minute)</strong> chart is ideal for 1-3 minute trades. The <strong>5M</strong> chart gives you a broader trend view.</li><li><strong>Switching Timeframes:</strong> Never trade a 1-minute expiry on a 5-second chart without confirming on higher timeframes. This is called 'Top-Down Analysis'.</li></ul><h2>2. Trade Execution Panel</h2><ul><li><strong>Time (Expiry):</strong> This is critical. 'Switch Time' allows you to set an exact expiration (e.g., 14:30), while 'Timer' sets a duration (e.g., 00:01:00 for 1 minute from clicking).</li><li><strong>Investment:</strong> The amount in dollars you are risking. <em>Never risk more than 1-3% of your balance per trade.</em></li><li><strong>Payout %:</strong> This varies by asset and time of day. Target pairs with 80%+ payouts. If payout drops below 70%, the risk-to-reward ratio is mathematically unfavorable.</li></ul><h2>3. Chart Types: Candles vs Heikin Ashi</h2><p>While Heikin Ashi smooths out noise, standard candles show true price action (Open, High, Low, Close). For binary precision, stick to standard candles to see exact rejection points.</p>"
            },
            {
              id: "t-1-2",
              label: "Deposit & Withdrawal",
              description: "Managing funds safely.",
              metadata: { duration: "1 Day" },
              mentorIds: ["m-somro"],
              content: "<h1>Banking & Security Protocols</h1><p>Your trading capital is your inventory. protecting it is priority #1.</p><h2>Verification (KYC)</h2><p>Before depositing large amounts, complete your profile verification. You will need:</p><ul><li>National ID or Passport.</li><li>Selfie verification.</li><li>Proof of Address (sometimes required for large withdrawals).</li></ul><h2>Security Best Practices</h2><ul><li><strong>2FA (Two-Factor Authentication):</strong> Enable this immediately on your email and Quotex account if available.</li><li><strong>Phishing Awareness:</strong> Always check the URL (quotex.io or official mirrors). Never click 'Support' links sent via Telegram DMs.</li></ul><h2>Deposit Methods</h2><p><strong>Cryptocurrency (USDT - TRC20)</strong> is highly recommended due to:</p><ul><li><strong>Speed:</strong> Transactions are automated and instant.</li><li><strong>Low Fees:</strong> Usually under $1 network fee.</li><li><strong>Global Access:</strong> Not restricted by local banking hours.</li></ul><h2>Withdrawal Rules</h2><p>Quotex typically requires you to withdraw to the <em>same method</em> you used for deposit to prevent money laundering. Always keep your binance/crypto wallet address secure.</p><blockquote><strong>Pro Tip:</strong> Do not take bonuses unless you understand the turnover requirements. Bonuses often lock your withdrawal until you trade volume = 100x the bonus amount.</blockquote>"
            },
            {
              id: "q-1",
              label: "Quiz: Binary Basics",
              description: "Test your platform knowledge.",
              metadata: { duration: "30 Min", type: "quiz" },
              quizData: {
                mentorIds: ["m-ayesha"],
                questions: [
                   { id: "q1", text: "What is the minimum expiry time on most pairs?", options: ["5 Seconds", "1 Minute", "1 Hour", "1 Day"], correctAnswer: 1, explanation: "On most standard binary settings, 1 minute is the common starting point, though some specific modes allow less." },
                   { id: "q2", text: "What does OTC stand for?", options: ["Over The Counter", "On The Chart", "Over The Cash", "Only Trade Crypto"], correctAnswer: 0, explanation: "OTC markets are decentralized markets traded directly between two parties, often used on weekends in binary apps. Prices are algorithmically generated based on past volatility." },
                   { id: "q3", text: "If payout is 80% and you trade $10, what is your profit?", options: ["$8", "$18", "$10", "$2"], correctAnswer: 0, explanation: "You get your $10 capital back plus $8 profit. Total returned is $18, but profit is $8." }
                ]
              }
            }
          ]
        },
        {
          id: "mod-2",
          label: "Winning Strategies",
          description: "Price Action and Indicator based strategies.",
          metadata: { duration: "2 Weeks" },
          children: [
             {
                 id: "t-2-1",
                 label: "Candlestick Psychology",
                 description: "Reading the story behind every bar.",
                 metadata: { duration: "3 Days" },
                 mentorIds: ["m-somro"],
                 content: "<h1>Decoding Price Action</h1><p>Candlesticks are the language of the market. They tell you who is winning the battle between buyers (Bulls) and sellers (Bears).</p><h2>1. The Psychology of Wicks</h2><p>A long wick represents <strong>Rejection</strong>. If a candle tries to go up, hits a level, and is pushed all the way down leaving a long upper wick, it means sellers are aggressively defending that price. This is a prime signal to go DOWN on the next candle.</p><h2>2. Key Patterns</h2><ul><li><strong>The Hammer (Bullish):</strong> Found at the bottom of a downtrend. Sellers pushed low, but buyers took control.</li><li><strong>Shooting Star (Bearish):</strong> Found at the top of an uptrend. Buyers pushed high, but sellers took control.</li><li><strong>Spinning Top (Indecision):</strong> Small body, equal wicks. Wait for the next candle to confirm direction.</li></ul><h2>3. Engulfing Patterns (Momentum Shift)</h2><ul><li><strong>Bullish Engulfing:</strong> A red candle followed by a larger green candle that completely 'eats' the previous body. Signals strong entry of buyers.</li><li><strong>Bearish Engulfing:</strong> A green candle followed by a larger red candle. Signals sellers are taking control.</li></ul>"
             },
             {
                 id: "t-2-2",
                 label: "Indicator Confluence",
                 description: "Combining tools for high accuracy.",
                 metadata: { duration: "3 Days" },
                 mentorIds: ["m-ayesha"],
                 content: "<h1>The Power of Confluence</h1><p>Never rely on a single indicator. 'Confluence' is when 2 or more indicators give the same signal.</p><h2>Strategy: Bollinger + RSI</h2><p>This is a classic reversal strategy for ranging markets.</p><ol><li><strong>Bollinger Bands (Default 20, 2):</strong> Wait for a candle to pierce the Upper Band or Lower Band.</li><li><strong>RSI (14):</strong> Check if RSI is above 70 (Overbought) or below 30 (Oversold) at the exact same time.</li><li><strong>Execution:</strong> If price hits the Lower Band AND RSI < 30, take a <strong>UP (Call)</strong> trade for 2-3 minutes.</li></ol><p><strong>Warning:</strong> Do not use this in a strong trend. If the bands are opening wide like an alligator mouth, the trend is strong. Only trade reversals when the bands are flat.</p>"
             }
          ]
        },
        {
            id: "mp-1",
            label: "Mini-Project: 10 Trade Challenge",
            description: "Execute 10 trades with 60% win rate.",
            metadata: { duration: "1 Week", type: "miniproject" },
            projectData: {
                overview: "Open a demo account on Quotex. Execute 10 consecutive trades using a basic Support & Resistance strategy. Document wins and losses. The goal is not just profit, but discipline.",
                requirements: ["Use Demo Account ($1000 start)", "Log 10 trades in Excel/Notion", "Achieve >60% win rate (6/10)", "Take screenshots of best and worst trade"],
                deliverables: ["Trade Journal Screenshot", "Strategy Explanation (PDF/Text)"],
                mentorIds: ["m-somro", "m-ayesha"]
            }
        }
      ]
    },
    {
      id: "phase-2",
      label: "Phase 2: Forex Trading",
      description: "Currency pairs, Metatrader, and global market structure.",
      metadata: { duration: "8 Weeks", type: "standard" },
      children: [
         {
             id: "mod-3",
             label: "Forex Fundamentals",
             description: "How the foreign exchange market works.",
             metadata: { duration: "2 Weeks" },
             children: [
                 {
                     id: "t-3-1",
                     label: "Pips, Lots & Leverage",
                     description: "The math of Forex.",
                     metadata: { duration: "2 Days" },
                     mentorIds: ["m-ayesha"],
                     content: "<h1>The Mathematics of Forex</h1><p>Unlike Binary options (fixed time/payout), Forex profit depends on <em>how far</em> the price moves.</p><h2>1. What is a PIP?</h2><p><strong>Percentage in Point.</strong> For most pairs (EUR/USD), it is the 4th decimal place.<br><em>Example:</em> If price moves from 1.105<strong>0</strong> to 1.105<strong>1</strong>, that is 1 PIP.</p><h2>2. Calculating Position Size</h2><p>Never guess your lot size. Use the formula:</p><pre>Risk Amount / (Stop Loss in Pips * Pip Value) = Lot Size</pre><p><em>Example:</em> You have $1000 account. You risk 1% ($10). Stop loss is 20 Pips. Pip value for micro lot is $0.10.<br>Calculation: $10 / (20 * 10) is wrong... Simpler rule: 0.01 lots per $200 balance is a safe conservative start.</p><h2>3. Leverage: The Double-Edged Sword</h2><p>Leverage allows you to trade more than you own. A 1:100 leverage means with $100, you control $10,000 (0.10 Lot).<br><strong>Risk Warning:</strong> While you can make $1 per pip with just $100 deposit, a 100 pip move against you will wipe out your entire account (Margin Call).</p>"
                 },
                 {
                    id: "q-2",
                    label: "Quiz: Forex Terms",
                    description: "Test your vocabulary.",
                    metadata: { duration: "20 Min", type: "quiz" },
                    quizData: {
                        mentorIds: ["m-somro"],
                        questions: [
                            { id: "fq1", text: "What is a Pip?", options: ["Percentage in Point", "Price Interest Point", "Point in Percentage", "Profit is Possible"], correctAnswer: 0, explanation: "Pip stands for Percentage in Point or Price Interest Point." },
                            { id: "fq2", text: "Which session has the most volume?", options: ["Sydney", "Tokyo", "London", "New York"], correctAnswer: 2, explanation: "The London session typically handles the highest volume of transactions, especially during the London-New York overlap (8 AM - 12 PM EST)." }
                        ]
                    }
                 }
             ]
         },
         {
             id: "mod-4",
             label: "Technical Analysis",
             description: "Trends and patterns.",
             metadata: { duration: "3 Weeks" },
             children: [
                 {
                     id: "t-4-1",
                     label: "Support & Resistance",
                     description: "Key levels.",
                     metadata: { duration: "3 Days" },
                     mentorIds: ["m-somro"],
                     content: "<h1>Structure of the Market</h1><p>Price does not move in a straight line. It moves in waves, respecting invisible floors and ceilings.</p><h2>Support (Floor)</h2><p>A price level where demand (buying) is strong enough to prevent the price from falling further. <br><em>Strategy:</em> Look for 'W' patterns or bullish candles at support to buy.</p><h2>Resistance (Ceiling)</h2><p>A price level where supply (selling) is strong enough to prevent the price from rising further.<br><em>Strategy:</em> Look for 'M' patterns or bearish candles at resistance to sell.</p><h2>Trendlines & Channels</h2><p>Support isn't always horizontal. In a trend, the support is diagonal.<br><strong>Drawing Rule:</strong> Connect at least 2 major swing lows (for uptrend) or swing highs (for downtrend). The 3rd touch is often the highest probability trade.</p><h2>Role Reversal</h2><p>When Resistance is broken, it often becomes new Support (and vice versa). This is the safest time to enter a trend trade (The Retest).</p>"
                 },
                 {
                     id: "t-4-2",
                     label: "Chart Patterns",
                     description: "Classic reversal and continuation setups.",
                     metadata: { duration: "4 Days" },
                     mentorIds: ["m-somro"],
                     content: "<h1>Patterns that Repeat</h1><p>Human psychology hasn't changed in 100 years. That's why these patterns still work.</p><h2>1. Head & Shoulders (Reversal)</h2><p><strong>Structure:</strong> Left Shoulder, Head (Highest peak), Right Shoulder.<br><strong>Trigger:</strong> Break of the 'Neckline'.<br><strong>Target:</strong> The height from Head to Neckline, projected downwards.</p><h2>2. Double Top (M Pattern)</h2><p>Price tries to break a high twice and fails. It looks like an 'M'. Sell when the neckline breaks.</p><h2>3. Flags (Continuation)</h2><p>A strong impulse move (Pole) followed by a tight consolidation channel (Flag). Price usually breaks out in the direction of the Pole.</p>"
                 }
             ]
         }
      ]
    },
    {
      id: "phase-3",
      label: "Phase 3: Crypto Trading",
      description: "Volatile markets, Spot vs Futures, and DeFi.",
      metadata: { duration: "8 Weeks", type: "project" },
      children: [
          {
              id: "mod-5",
              label: "Crypto Ecosystem",
              description: "Understanding Blockchain assets.",
              metadata: { duration: "2 Weeks", "type": "standard" },
              children: [
                  { 
                    id: "t-5-1", 
                    label: "Spot vs Futures", 
                    description: "Ownership vs Contracts.", 
                    metadata: { "duration": "2 Days" }, 
                    mentorIds: ["m-somro"],
                    content: "<h1>Crypto Trading Instruments</h1><h2>Spot Trading</h2><p>You buy the actual asset (e.g., Bitcoin). You own it. You can withdraw it to a hardware wallet.<br><strong>Pros:</strong> Safest. No liquidation price. You can hold forever.<br><strong>Cons:</strong> No leverage. Profit only when price goes UP.</p><h2>Futures (Perpetual Swaps)</h2><p>You trade a contract based on the price of Bitcoin. You never own the coin.<br><strong>Pros:</strong> Leverage (up to 125x). Ability to Short (profit when price drops).<br><strong>Cons:</strong> Liquidation risk. Funding Fees.</p><h3>Margin Modes: Cross vs Isolated</h3><ul><li><strong>Isolated Margin:</strong> Risk is limited to the money assigned to that specific trade. If you get liquidated, you only lose that trade amount. <strong>(Recommended for beginners)</strong>.</li><li><strong>Cross Margin:</strong> Uses your ENTIRE wallet balance to back the position. Good for avoiding liquidation wicks, but dangerous as it can drain your whole account.</li></ul>" 
                  },
                  {
                    id: "t-5-2",
                    label: "Risk Management",
                    description: "Surviving the volatility.",
                    metadata: { "duration": "2 Days" },
                    mentorIds: ["m-somro"],
                    content: "<h1>The 1% Rule</h1><p>Crypto is volatile. A 20% move in minutes is common.</p><h2>Position Sizing</h2><p>Never risk more than 1-2% of your total capital on a single trade. This does not mean 'Trade with $10'. It means 'If my Stop Loss hits, I lose $10'.</p><h2>The R:R Ratio (Risk to Reward)</h2><p>Only take trades with minimum 1:2 Risk/Reward.<br>Risk $50 to make $100. This way, you can be wrong 50% of the time and still be profitable.</p><h2>Stop Losses</h2><p>In Crypto, a Stop Loss is not optional. It is mandatory. Mental stop losses do not work because emotions will make you hold a losing bag hoping it comes back up.</p>"
                  }
              ]
          },
          {
              id: "capstone-intro",
              label: "Capstone: Profitable Portfolio",
              description: "Build and manage a live portfolio.",
              metadata: { duration: "4 Weeks", type: "project" },
              content: "<h1>Capstone Project Overview</h1><p>This is the final test of your skills. You will combine knowledge from Binary (timing), Forex (structure), and Crypto (volatility) to manage a live or simulated portfolio for one month.</p><p>You are required to maintain a detailed trading journal. Trading is 20% strategy and 80% psychology. The journal forces you to confront your psychological triggers.</p>"
          },
          {
              id: "capstone-submit",
              label: "Final Submission",
              description: "Submit your trading journal.",
              metadata: { duration: "1 Week", type: "project" },
              projectData: {
                  overview: "Submit a comprehensive trading journal covering 1 month of active trading across chosen markets (Binary, Forex, or Crypto). Focus on Risk Management consistency rather than pure profit.",
                  requirements: ["Profitable P&L (or <5% drawdown)", "Risk Management Log (Max 2% risk per trade)", "Psychology Journal (Emotions noted)", "Minimum 20 Trades Executed"],
                  deliverables: ["Myfxbook Link or Excel Sheet", "PDF Analysis of your worst 3 trades", "Video Review of Best Trade (Loom/YouTube)"],
                  mentorIds: ["m-somro"]
              }
          }
      ]
    }
  ]
};

export const NODE_COLORS = [
  'bg-slate-900 border-slate-700 text-slate-100',
  'bg-slate-800 border-indigo-900 text-indigo-100',
  'bg-slate-800 border-emerald-900 text-emerald-100',
  'bg-slate-800 border-amber-900 text-amber-100',
  'bg-slate-800 border-rose-900 text-rose-100',
];