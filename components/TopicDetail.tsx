import React, { useState } from 'react';
import { MindMapNode, Mentor } from '../types';
import { Footer } from './Footer';
import { ArrowLeft, CheckCircle2, Circle, Calendar, Clock, User, HelpCircle, Target, Award, ChevronRight, Github, UserCheck, ArrowRight, ExternalLink, Video, Linkedin, Slack, FileText, CheckSquare, Wallet } from 'lucide-react';

interface TopicDetailProps {
  topic: MindMapNode;
  availableMentors?: Mentor[];
  isCompleted: boolean;
  onComplete: () => void;
  onBack: () => void;
}

const MentorSection = ({ mentors }: { mentors: Mentor[] }) => {
  if (!mentors || mentors.length === 0) return null;
  return (
     <div className="max-w-3xl mx-auto w-full bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-sm mb-8 text-left">
        <div className="bg-slate-800/50 p-4 border-b border-slate-800 flex items-center justify-between">
             <div>
                <h3 className="font-bold text-slate-200 flex items-center gap-2">
                      <UserCheck className="w-5 h-5 text-indigo-400" /> 
                      Trading Mentors
                </h3>
                <p className="text-xs text-slate-500 mt-1 font-mono">Book a live strategy session.</p>
             </div>
        </div>
        <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-4">
            {mentors.map((mentor, idx) => (
                <a key={idx} href={mentor.link} target="_blank" rel="noreferrer" className="flex items-center gap-3 p-3 rounded bg-slate-900 border border-slate-700 hover:border-indigo-500/50 hover:bg-indigo-950/10 transition-all group">
                    <div className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center flex-shrink-0 border border-slate-600">
                        <User className="w-5 h-5 text-indigo-400" />
                    </div>
                    <div className="flex-1 min-w-0">
                        <p className="text-sm font-bold text-slate-200 group-hover:text-indigo-400 truncate">{mentor.name}</p>
                        <p className="text-xs text-slate-500 truncate">{mentor.role}</p>
                        {mentor.experience && (
                            <p className="text-[10px] text-emerald-500 font-mono mt-0.5">{mentor.experience} Exp.</p>
                        )}
                    </div>
                    <ExternalLink className="w-4 h-4 text-slate-600 ml-auto group-hover:text-indigo-400 flex-shrink-0" />
                </a>
            ))}
        </div>
    </div>
  );
};

export const TopicDetail: React.FC<TopicDetailProps> = ({ topic, availableMentors, isCompleted, onComplete, onBack }) => {
  const type = topic.metadata?.type;
  
  const resolveMentors = (ids?: string[], localList?: Mentor[]): Mentor[] => {
      const resolved: Mentor[] = [];
      if (localList) resolved.push(...localList);
      if (ids && availableMentors) {
          ids.forEach(id => {
              const found = availableMentors.find(m => m.id === id);
              if (found) resolved.push(found);
          });
      }
      return resolved;
  };

  const isSubmissionProject = (type === 'project' || type === 'miniproject') && !!topic.projectData;
  const isQuiz = type === 'quiz';

  // --- Renderers ---

  const renderQuiz = () => {
    const quiz = topic.quizData;
    const [answers, setAnswers] = useState<Record<string, number>>({});
    const [submitted, setSubmitted] = useState(false);

    if (!quiz) return <div className="p-4 text-rose-500">Quiz data missing.</div>;

    const calculateScore = () => {
        let correct = 0;
        quiz.questions.forEach(q => {
            if (answers[q.id] === q.correctAnswer) correct++;
        });
        return correct;
    };

    const score = calculateScore();
    const passed = score >= Math.ceil(quiz.questions.length * 0.6);

    const handleQuizSubmit = () => {
        setSubmitted(true);
        if (passed) {
            onComplete();
        }
    };

    const handleContinue = () => {
        onBack();
    };

    const quizMentors = resolveMentors(quiz.mentorIds);

    return (
        <div className="max-w-2xl mx-auto py-10 px-6 text-slate-200">
             <div className="mb-8 text-center">
                 <div className="w-16 h-16 bg-slate-800 text-rose-500 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-sm border border-slate-700">
                     <HelpCircle className="w-8 h-8" />
                 </div>
                 <h1 className="text-3xl font-bold text-white">{topic.label}</h1>
                 <p className="text-slate-400 mt-2">{topic.description}</p>
             </div>

             <div className="w-full max-w-2xl mx-auto">
                {!submitted ? null : (
                    <div className="text-center mb-8">
                     <div className={`p-8 rounded-2xl border mb-8 ${passed ? 'bg-emerald-950/30 border-emerald-900' : 'bg-rose-950/30 border-rose-900'}`}>
                         <h2 className={`text-2xl font-bold mb-2 ${passed ? 'text-emerald-400' : 'text-rose-400'}`}>
                             {passed ? 'Trade Setup Valid!' : 'Stop Loss Hit'}
                         </h2>
                         <p className="text-xl font-mono font-medium opacity-80">
                             Score: {score} / {quiz.questions.length}
                         </p>
                     </div>
                    </div>
                )}
                
                {(submitted || !submitted) && quizMentors.length > 0 && (
                   <MentorSection mentors={quizMentors} />
                )}
             </div>

             {!submitted ? (
                 <div className="space-y-8">
                     {quiz.questions.map((q, idx) => (
                         <div key={q.id} className="bg-slate-900 p-6 rounded-xl border border-slate-800 shadow-sm">
                             <h3 className="font-bold text-lg text-slate-200 mb-4 flex gap-3">
                                 <span className="text-rose-500 font-mono">{idx + 1}.</span>
                                 {q.text}
                             </h3>
                             <div className="space-y-3">
                                 {q.options.map((opt, optIdx) => (
                                     <div 
                                        key={optIdx}
                                        onClick={() => setAnswers({...answers, [q.id]: optIdx})}
                                        className={`p-4 rounded border cursor-pointer transition-all flex items-center gap-3 ${answers[q.id] === optIdx ? 'bg-rose-950/30 border-rose-800 text-rose-200' : 'hover:bg-slate-800 border-slate-700 text-slate-400'}`}
                                     >
                                         <div className={`w-5 h-5 rounded-full border flex items-center justify-center ${answers[q.id] === optIdx ? 'border-rose-500' : 'border-slate-600'}`}>
                                             {answers[q.id] === optIdx && <div className="w-2.5 h-2.5 bg-rose-500 rounded-full" />}
                                         </div>
                                         <span>{opt}</span>
                                     </div>
                                 ))}
                             </div>
                         </div>
                     ))}
                     
                     <button 
                        onClick={handleQuizSubmit}
                        disabled={Object.keys(answers).length < quiz.questions.length}
                        className="w-full py-4 bg-rose-600 text-white font-bold rounded hover:bg-rose-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg uppercase tracking-wider"
                     >
                         Execute Order
                     </button>
                 </div>
             ) : (
                 <div className="text-center">
                     <div className="space-y-6 text-left mb-12">
                         {quiz.questions.map((q, idx) => (
                             <div key={q.id} className={`p-4 rounded border ${answers[q.id] === q.correctAnswer ? 'bg-emerald-950/20 border-emerald-900/50' : 'bg-rose-950/20 border-rose-900/50'}`}>
                                 <p className="font-bold text-slate-200 mb-2">{idx + 1}. {q.text}</p>
                                 <p className="text-sm mb-1 text-slate-400"><span className="font-semibold text-slate-300">Your Call:</span> {q.options[answers[q.id]]}</p>
                                 {answers[q.id] !== q.correctAnswer && (
                                     <p className="text-sm text-emerald-500"><span className="font-semibold">Correct Call:</span> {q.options[q.correctAnswer]}</p>
                                 )}
                                 {q.explanation && (
                                     <div className="mt-2 text-xs bg-slate-800 p-2 rounded border border-slate-700 text-slate-400">
                                         <strong>Analysis:</strong> {q.explanation}
                                     </div>
                                 )}
                             </div>
                         ))}
                     </div>

                     <div className="mt-8 flex gap-4 justify-center">
                         <button onClick={() => { setSubmitted(false); setAnswers({}); }} className="px-6 py-2 border border-slate-700 rounded text-slate-300 font-medium hover:bg-slate-800">
                             Retry Setup
                         </button>
                         <button onClick={handleContinue} className="px-6 py-2 bg-emerald-600 text-white rounded font-bold hover:bg-emerald-700 shadow-[0_0_15px_rgba(16,185,129,0.3)]">
                             Next Trade
                         </button>
                     </div>
                 </div>
             )}
        </div>
    );
  };

  const renderProject = () => {
      const [githubLink, setGithubLink] = useState('');
      const [liveDemoLink, setLiveDemoLink] = useState('');
      const [videoUrl, setVideoUrl] = useState('');
      const [showSuccess, setShowSuccess] = useState(isCompleted);
      
      const proj = topic.projectData;
      const isMini = topic.metadata?.type === 'miniproject';
      const isCapstone = topic.id === 'proj-deliverables' || (topic.metadata?.type === 'project' && !isMini);
      
      if (!proj) return <div className="p-4 text-rose-500">Project data missing.</div>;

      const projectMentors = resolveMentors(proj.mentorIds);
      const isValidGithub = githubLink.trim().toLowerCase().includes('github.com');
      const isFormValid = isCapstone ? (isValidGithub && liveDemoLink.trim().length > 0 && videoUrl.trim().length > 0) : isValidGithub;

      const handleSubmit = () => {
          onComplete();
          setShowSuccess(true);
      };

      const handleContinue = () => {
          onBack();
      };

      if (showSuccess) {
          return (
              <div className="max-w-3xl mx-auto py-12 px-6 text-slate-200">
                  <div className="bg-emerald-950/30 border border-emerald-900 rounded-2xl p-8 text-center mb-8">
                      <div className="w-16 h-16 bg-emerald-900/50 text-emerald-500 rounded-full flex items-center justify-center mx-auto mb-4 border border-emerald-800">
                          <CheckCircle2 className="w-8 h-8" />
                      </div>
                      <h2 className="text-2xl font-bold text-emerald-400 mb-2">Strategy Executed!</h2>
                      <p className="text-emerald-600/80">Trade journal logged successfully.</p>
                  </div>

                  <MentorSection mentors={projectMentors} />

                  {isCapstone && (
                      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-sm mb-8">
                          <div className="bg-slate-800 text-white p-6">
                              <h3 className="text-xl font-bold flex items-center gap-2">
                                  <Wallet className="w-6 h-6 text-amber-400" />
                                  Withdrawal Checklist
                              </h3>
                              <p className="text-slate-400 text-sm mt-1">Steps to claim your funded account status.</p>
                          </div>
                          <div className="p-6 space-y-6">
                              <div className="flex gap-4">
                                  <div className="mt-1"><div className="w-6 h-6 rounded-full bg-slate-800 text-amber-500 border border-amber-500/30 flex items-center justify-center font-bold text-xs font-mono">1</div></div>
                                  <div className="flex-1">
                                      <h4 className="font-bold text-slate-200 mb-1">Portfolio Audit</h4>
                                      <p className="text-sm text-slate-500 mb-2">Review P&L.</p>
                                      <a href="#" className="inline-flex items-center gap-2 text-sm text-amber-500 hover:underline font-medium">
                                          MyFxBook Link <ArrowRight className="w-4 h-4" />
                                      </a>
                                  </div>
                              </div>
                          </div>
                      </div>
                  )}

                  <div className="text-center">
                    <button 
                        onClick={handleContinue}
                        className="px-8 py-3 bg-slate-800 text-white rounded border border-slate-700 font-bold hover:bg-slate-700 shadow-lg transition-all"
                    >
                        Return to Chart
                    </button>
                  </div>
              </div>
          )
      }

      return (
        <div className="max-w-4xl mx-auto py-12 px-6 text-slate-200">
            <div className="flex items-start gap-6 mb-12">
                <div className={`w-20 h-20 rounded-2xl flex items-center justify-center flex-shrink-0 shadow-md border ${isMini ? 'bg-amber-950/30 text-amber-500 border-amber-900' : 'bg-amber-900/20 text-amber-400 border-amber-800'}`}>
                    <Target className="w-10 h-10" />
                </div>
                <div>
                    <div className={`inline-block px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider mb-2 font-mono ${isMini ? 'bg-amber-950/50 text-amber-500 border border-amber-900' : 'bg-amber-900/30 text-amber-400 border border-amber-800'}`}>
                        {isMini ? 'Scalping Setup' : 'Funded Account Challenge'}
                    </div>
                    <h1 className="text-4xl font-bold text-white mb-4">{topic.label}</h1>
                    <p className="text-lg text-slate-400 leading-relaxed">{proj.overview}</p>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
                <div className="bg-slate-900 p-6 rounded-xl border border-slate-800 shadow-sm">
                    <h3 className="font-bold text-lg text-white mb-4 flex items-center gap-2">
                        <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                        Entry Criteria
                    </h3>
                    <ul className="space-y-3">
                        {proj.requirements.map((req, i) => (
                            <li key={i} className="flex items-start gap-3 text-slate-400 text-sm">
                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-1.5 flex-shrink-0" />
                                <span>{req}</span>
                            </li>
                        ))}
                    </ul>
                </div>
                <div className="bg-slate-900 p-6 rounded-xl border border-slate-800 shadow-sm">
                    <h3 className="font-bold text-lg text-white mb-4 flex items-center gap-2">
                        <Award className="w-5 h-5 text-amber-500" />
                        Profit Targets
                    </h3>
                    <ul className="space-y-3">
                        {proj.deliverables.map((del, i) => (
                            <li key={i} className="flex items-start gap-3 text-slate-400 text-sm">
                                <span className="w-1.5 h-1.5 rounded-full bg-amber-500 mt-1.5 flex-shrink-0" />
                                <span>{del}</span>
                            </li>
                        ))}
                    </ul>
                </div>
            </div>

            <div className="bg-slate-900 rounded-2xl p-8 text-center border border-dashed border-slate-700">
                <h3 className="font-bold text-white mb-2">Close Trade?</h3>
                <p className="text-slate-500 text-sm mb-6">
                    Upload proof of execution.
                </p>
                
                <div className="max-w-md mx-auto space-y-4 mb-6">
                     <div className="relative">
                        <Github className="absolute left-3 top-3 w-5 h-5 text-slate-500" />
                        <input 
                            type="url"
                            value={githubLink}
                            onChange={(e) => setGithubLink(e.target.value)}
                            placeholder="Journal URL (Required)"
                            disabled={isCompleted}
                            className="w-full pl-10 pr-4 py-3 rounded border border-slate-700 bg-slate-800 text-white focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 outline-none disabled:opacity-50 transition-all placeholder-slate-500 font-mono text-sm"
                        />
                     </div>
                     
                     {!isFormValid && (githubLink.length > 0 || liveDemoLink.length > 0 || videoUrl.length > 0) && !isCompleted && (
                         <p className="text-xs text-rose-500 mt-2 text-left pl-1">Invalid Entry.</p>
                     )}
                </div>

                <div className="flex gap-3 justify-center">
                    <button 
                        onClick={handleSubmit} 
                        disabled={!isFormValid || isCompleted}
                        className="px-6 py-3 bg-emerald-600 text-white rounded font-bold hover:bg-emerald-500 shadow-[0_0_20px_rgba(16,185,129,0.4)] transition-all hover:-translate-y-0.5 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none flex items-center gap-2 uppercase tracking-wider"
                    >
                        {isCompleted ? 'Order Filled' : 'Submit Proof'}
                    </button>
                </div>
            </div>
        </div>
      );
  };

  const renderContent = () => {
      const contentMentors = resolveMentors(topic.mentorIds);

      return (
          <div className="max-w-3xl mx-auto py-12 px-6 text-slate-300">
               <div className="flex items-center gap-3 mb-8 text-slate-500 text-sm font-medium font-mono">
                   <div className="px-3 py-1 rounded border border-slate-800 flex items-center gap-2 bg-slate-900">
                       <Clock className="w-4 h-4" />
                       {topic.metadata?.duration || 'TBA'}
                   </div>
                   {topic.metadata?.type && (
                       <div className="px-3 py-1 rounded bg-emerald-950/30 text-emerald-500 border border-emerald-900/50 uppercase text-xs font-bold tracking-wide">
                           {topic.metadata.type}
                       </div>
                   )}
               </div>

               <div className="prose prose-invert prose-lg max-w-none mt-8 prose-headings:text-white prose-a:text-emerald-400 prose-strong:text-white prose-code:text-amber-300">
                   {topic.content ? (
                       <div dangerouslySetInnerHTML={{ __html: topic.content }} />
                   ) : (
                       <div className="text-center py-20 text-slate-600">
                           <FileText className="w-16 h-16 mx-auto mb-4 opacity-20" />
                           <p>No market data available.</p>
                       </div>
                   )}
               </div>

               {contentMentors.length > 0 && (
                 <div className="mt-16 pt-8 border-t border-slate-800">
                    <h2 className="text-2xl font-bold text-white mb-2">Deepen your analysis?</h2>
                    <h3 className="text-sm font-normal text-slate-400 mb-6">
                        Connect with a senior trader.
                    </h3>
                    <ul className="space-y-4">
                        {contentMentors.map((mentor) => (
                            <li key={mentor.id} className="flex items-start gap-2 text-slate-400">
                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-2.5 flex-shrink-0"></span>
                                <div>
                                    <a href={mentor.link} target="_blank" rel="noreferrer" className="font-bold text-emerald-400 hover:underline">
                                        {mentor.name}
                                    </a>
                                    <span className="text-slate-500"> – {mentor.role}</span>
                                </div>
                            </li>
                        ))}
                    </ul>
                </div>
               )}

               <div className="mt-16 pt-8 border-t border-slate-800 flex justify-between items-center">
                   <button onClick={onBack} className="flex items-center gap-2 text-slate-500 hover:text-white font-medium transition-colors">
                       <ArrowLeft className="w-4 h-4" /> Back to Charts
                   </button>
                   
                   {!isCompleted && (
                       <button onClick={() => { onComplete(); onBack(); }} className="bg-emerald-600 text-white px-6 py-2.5 rounded font-bold hover:bg-emerald-500 transition-colors shadow-[0_0_15px_rgba(16,185,129,0.3)] flex items-center gap-2 uppercase tracking-wide text-sm">
                           Log Trade <CheckCircle2 className="w-4 h-4" />
                       </button>
                   )}
               </div>
          </div>
      );
  };

  return (
    <div className="min-h-screen bg-[#020617]">
        <div className="sticky top-0 z-30 bg-[#020617]/90 backdrop-blur border-b border-slate-800 px-6 py-4 flex items-center justify-between">
            <button onClick={onBack} className="p-2 hover:bg-slate-800 rounded-full text-slate-400 transition-colors">
                <ArrowLeft className="w-5 h-5" />
            </button>
            <span className="font-bold text-slate-300 text-sm truncate max-w-md font-mono">{topic.label}</span>
            <div className="w-9"></div>
        </div>
        
        {isQuiz ? renderQuiz() : (isSubmissionProject ? renderProject() : renderContent())}
        
        <Footer />
    </div>
  );
};