
import React, { useState, useRef, useEffect } from 'react';
import { Send, Bot, User, RefreshCw, Sparkles, AlertCircle } from 'lucide-react';
import { GoogleGenAI } from "@google/genai";
import ReactMarkdown from 'react-markdown';

// Initialize Gemini Client
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const SYSTEM_INSTRUCTION = `
You are "Soomro", an elite professional trading mentor and market analyst. 
Your specialty is Price Action, specifically Wick Rejection strategies, Candlestick Psychology, and Risk Management on platforms like Quotex, PocketOption, and MT4.

Trait & Style:
- Professional, concise, and disciplined.
- You use trading terminology correctly (Support/Resistance, Liquidity, Order Blocks, FVG).
- You NEVER give financial advice (NFA), but you provide educational setups.
- You emphasize psychology and risk management (1-2% per trade) over getting rich quick.
- Format your responses using clear Markdown: use bold for key terms, lists for steps, and code blocks for calculations if needed.

Knowledge Base:
- Strategy: Wick Rejection (3 consecutive candles check).
- Strategy: Martingale (Only recommend up to 2 steps maximum).
- Market Hours: London & New York sessions are best.
- Psychology: FOMO, Revenge Trading, and Patience.

If a user asks about a specific strategy, explain the setup rules clearly.
`;

export const TradeChat: React.FC = () => {
  const [messages, setMessages] = useState<{ role: 'user' | 'model'; text: string }[]>([
    { role: 'model', text: "Greetings. I am **Soomro**, your trading desk analyst. I specialize in *Price Action* and *Risk Protocols*. What market structure are we analyzing today?" }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Scroll to bottom on new message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim()) return;

    const userMsg = input;
    setMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    setInput('');
    setIsTyping(true);

    try {
      // Call Gemini API
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: [
            ...messages.map(m => ({ role: m.role, parts: [{ text: m.text }] })), // History
            { role: 'user', parts: [{ text: userMsg }] }
        ],
        config: {
          systemInstruction: SYSTEM_INSTRUCTION,
          temperature: 0.7, // Balanced creativity and precision
        },
      });

      const botText = response.text || "Market connection interrupted. Please repeat.";
      
      setMessages(prev => [...prev, { role: 'model', text: botText }]);
    } catch (error) {
      console.error("Chat Error:", error);
      setMessages(prev => [...prev, { role: 'model', text: "Error accessing market data node. Please try again." }]);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto h-[calc(100vh-100px)] flex flex-col p-4 md:p-8">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden flex flex-col flex-1">
        
        {/* Chat Header */}
        <div className="p-4 border-b border-slate-800 bg-slate-950 flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-indigo-600/20 border border-indigo-500/50 flex items-center justify-center relative">
            <Bot className="w-6 h-6 text-indigo-400" />
            <div className="absolute -bottom-1 -right-1 w-3 h-3 bg-emerald-500 border-2 border-slate-900 rounded-full animate-pulse"></div>
          </div>
          <div>
            <h2 className="font-bold text-white flex items-center gap-2 text-lg">
              Soomro
              <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-400 text-[10px] border border-slate-700 uppercase font-mono tracking-wider">AI Mentor</span>
            </h2>
            <p className="text-xs text-slate-500 flex items-center gap-1">
               <Sparkles className="w-3 h-3 text-amber-500" /> Powered by Gemini 2.5 Flash
            </p>
          </div>
          <button 
            onClick={() => setMessages([{ role: 'model', text: "Session reset. Ready for analysis." }])}
            className="ml-auto p-2 text-slate-500 hover:text-white hover:bg-slate-800 rounded-full transition-colors"
            title="Reset Chat"
          >
            <RefreshCw className="w-5 h-5" />
          </button>
        </div>

        {/* Messages Area */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-[#020617]">
          {messages.map((msg, idx) => (
            <div key={idx} className={`flex gap-4 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 mt-1 ${msg.role === 'user' ? 'bg-slate-700' : 'bg-indigo-900/50 text-indigo-400 border border-indigo-800'}`}>
                {msg.role === 'user' ? <User className="w-4 h-4 text-slate-300" /> : <Bot className="w-4 h-4" />}
              </div>
              <div className={`max-w-[80%] p-4 rounded-2xl text-sm leading-relaxed shadow-md ${msg.role === 'user' ? 'bg-slate-800 text-slate-200 rounded-tr-sm' : 'bg-slate-900 border border-slate-800 text-slate-300 rounded-tl-sm'}`}>
                {msg.role === 'model' ? (
                   <div className="prose prose-invert prose-sm max-w-none prose-p:leading-relaxed prose-pre:bg-slate-950 prose-pre:border prose-pre:border-slate-700">
                      <ReactMarkdown>{msg.text}</ReactMarkdown>
                   </div>
                ) : (
                   msg.text
                )}
              </div>
            </div>
          ))}
          {isTyping && (
             <div className="flex gap-4 animate-fade-in">
                <div className="w-8 h-8 rounded-full bg-indigo-900/50 flex items-center justify-center border border-indigo-800">
                   <Sparkles className="w-4 h-4 text-indigo-400 animate-spin-slow" />
                </div>
                <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl rounded-tl-sm flex items-center gap-1.5">
                     <span className="w-1.5 h-1.5 bg-slate-500 rounded-full animate-bounce"></span>
                     <span className="w-1.5 h-1.5 bg-slate-500 rounded-full animate-bounce delay-75"></span>
                     <span className="w-1.5 h-1.5 bg-slate-500 rounded-full animate-bounce delay-150"></span>
                </div>
             </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div className="p-4 border-t border-slate-800 bg-slate-950">
          <div className="relative">
            <input 
              type="text" 
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
              placeholder="Ask about strategy, psychology, or market structure..."
              className="w-full bg-slate-900 border border-slate-700 text-white rounded-xl pl-4 pr-12 py-4 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 shadow-inner transition-all"
            />
            <button 
              onClick={handleSend}
              disabled={!input.trim() || isTyping}
              className="absolute right-2 top-2 p-2 bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-700 disabled:text-slate-500 text-white rounded-lg transition-colors shadow-lg"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
          <div className="mt-3 flex gap-2 justify-center flex-wrap">
             {['Explain Wick Rejection', 'Risk Management Rules', 'Analyze Trend Direction', 'Recovering from losses'].map((suggestion, i) => (
               <button 
                  key={i}
                  onClick={() => { setInput(suggestion); }}
                  className="text-[10px] bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-emerald-400 px-3 py-1.5 rounded-full border border-slate-700 transition-all"
               >
                 {suggestion}
               </button>
             ))}
          </div>
        </div>
      </div>
    </div>
  );
};
    