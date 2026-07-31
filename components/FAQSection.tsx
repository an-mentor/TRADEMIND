import React from 'react';
import { ChevronDown } from 'lucide-react';

export const FAQSection: React.FC = () => {
    const FAQItem: React.FC<{question: string, answer: string}> = ({ question, answer }) => {
        const [isOpen, setIsOpen] = React.useState(false);
        return (
            <div className="border border-slate-800 rounded bg-slate-900 overflow-hidden">
                <button 
                    onClick={() => setIsOpen(!isOpen)}
                    className="w-full flex items-center justify-between p-5 bg-slate-900 hover:bg-slate-800 transition-colors text-left"
                >
                    <span className="font-bold text-slate-200">{question}</span>
                    <ChevronDown className={`w-5 h-5 text-slate-500 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
                </button>
                <div className={`bg-slate-950 text-slate-400 text-sm leading-relaxed overflow-hidden transition-all duration-300 ${isOpen ? 'max-h-40 p-5 border-t border-slate-800' : 'max-h-0'}`}>
                    {answer}
                </div>
            </div>
        );
    };

    return (
        <div className="py-20 px-6 max-w-4xl mx-auto w-full bg-[#020617]">
            <div className="text-center mb-12">
                <h2 className="text-3xl font-bold text-white">Strategy FAQs</h2>
                <p className="text-slate-500 mt-2">Common questions about this trading system.</p>
            </div>

            <div className="space-y-4">
                <FAQItem 
                    question="Is this suitable for beginners?" 
                    answer="Yes. We start with platform basics and candle psychology before moving to complex indicators. Risk management is emphasized from Day 1." 
                />
                <FAQItem 
                    question="What capital do I need?" 
                    answer="You can start practicing on a Demo account with $0. For live trading, we recommend a minimum of $100 to manage risk effectively (1-2% per trade)." 
                />
                <FAQItem 
                    question="Can I trade on mobile?" 
                    answer="Yes, most platforms (Quotex, MT4/5, Binance) have mobile apps, but we recommend analyzing charts on a desktop/laptop screen for better accuracy." 
                />
                <FAQItem 
                    question="Are the strategies backtested?" 
                    answer="The patterns taught (Head & Shoulders, Engulfing, Support/Resistance) are time-tested market principles used by institutions worldwide." 
                />
            </div>
        </div>
    );
};