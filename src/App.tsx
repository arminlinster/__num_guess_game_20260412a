/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useRef, FormEvent } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Trophy, RefreshCw, Send, History, AlertCircle, ChevronRight } from 'lucide-react';

type GameStatus = 'playing' | 'won' | 'lost';

const MAX_ATTEMPTS = 7;

interface GuessRecord {
  value: number;
  hint: 'higher' | 'lower' | 'correct';
}

export default function App() {
  const [target, setTarget] = useState<number>(0);
  const [guess, setGuess] = useState<string>('');
  const [history, setHistory] = useState<GuessRecord[]>([]);
  const [status, setStatus] = useState<GameStatus>('playing');
  const [message, setMessage] = useState<string>('準備開始遊戲...');
  const [minRange, setMinRange] = useState<number>(1);
  const [maxRange, setMaxRange] = useState<number>(100);
  const inputRef = useRef<HTMLInputElement>(null);

  const remainingAttempts = MAX_ATTEMPTS - history.length;

  // Initialize game
  useEffect(() => {
    startNewGame();
  }, []);

  const startNewGame = () => {
    setTarget(Math.floor(Math.random() * 100) + 1);
    setGuess('');
    setHistory([]);
    setStatus('playing');
    setMinRange(1);
    setMaxRange(100);
    setMessage('我已經選好了一個數字。');
    setTimeout(() => inputRef.current?.focus(), 100);
  };

  const handleGuess = (e?: FormEvent) => {
    e?.preventDefault();
    if (status !== 'playing') return;

    const numGuess = parseInt(guess);

    if (isNaN(numGuess) || numGuess < 1 || numGuess > 100) {
      setMessage('請輸入 1 到 100 之間的有效數字！');
      return;
    }

    if (history.some(h => h.value === numGuess)) {
      setMessage('你已經猜過這個數字了！');
      return;
    }

    let hint: 'higher' | 'lower' | 'correct';
    const newHistory = [...history];

    if (numGuess === target) {
      hint = 'correct';
      setStatus('won');
      setMessage(`太強了！${target} 正是正確答案！`);
      setMinRange(target);
      setMaxRange(target);
    } else {
      if (newHistory.length + 1 >= MAX_ATTEMPTS) {
        hint = numGuess < target ? 'higher' : 'lower';
        setStatus('lost');
        setMessage(`遊戲結束！正確答案是 ${target}。`);
      } else if (numGuess < target) {
        hint = 'higher';
        setMessage(`${numGuess} 不正確 請更正（太小了，再大一點！）`);
        if (numGuess >= minRange) setMinRange(numGuess + 1);
      } else {
        hint = 'lower';
        setMessage(`${numGuess} 不正確 請更正（太大了，再小一點！）`);
        if (numGuess <= maxRange) setMaxRange(numGuess - 1);
      }
    }

    setHistory([{ value: numGuess, hint }, ...history]);
    setGuess('');
    inputRef.current?.focus();
  };

  return (
    <div className="min-h-screen bg-[#F1F5F9] text-slate-800 font-sans selection:bg-indigo-500 selection:text-white flex items-center justify-center p-4 md:p-8 relative overflow-hidden">
      {/* Background Blobs */}
      <div className="absolute top-0 left-0 w-full h-full pointer-events-none">
        <div className="absolute top-[-10%] left-[-5%] w-[600px] h-[600px] bg-indigo-300/30 rounded-full blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[-5%] w-[700px] h-[700px] bg-purple-300/30 rounded-full blur-[140px]" />
      </div>

      <div className="relative z-10 w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        
        {/* Left Side: Main Game Card (8 columns) */}
        <motion.div 
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          className="lg:col-span-7 bg-white/90 backdrop-blur-2xl border border-white rounded-[56px] shadow-2xl shadow-indigo-200/50 overflow-hidden flex flex-col"
        >
          <div className="h-3 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 w-full" />
          
          <div className="p-10 md:p-14 flex flex-col gap-10 flex-grow">
            <header className="space-y-6">
              <div className="flex items-center justify-between">
                <div className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-50 text-indigo-600 text-[12px] font-black tracking-[0.2em] uppercase rounded-full border border-indigo-100">
                  <Trophy className="w-4 h-4" />
                  Elite Quest
                </div>
                {status === 'playing' && (
                  <div className={`text-[12px] font-black uppercase tracking-widest px-4 py-2 rounded-full transition-colors ${
                    remainingAttempts <= 2 ? 'bg-red-50 text-red-600 border border-red-100 animate-pulse' : 'bg-slate-100 text-slate-400'
                  }`}>
                    剩餘次數: {remainingAttempts} / {MAX_ATTEMPTS}
                  </div>
                )}
              </div>
              
                <div className="space-y-3">
                  <h1 className="text-6xl md:text-8xl font-black tracking-tighter text-slate-900">猜數字遊戲</h1>
                  <div className="flex items-center gap-4">
                    <div className="h-[3px] w-16 bg-indigo-600 rounded-full" />
                    <p className="text-slate-500 text-xl md:text-2xl font-bold">
                      目標範圍：<span className="text-indigo-600 font-black bg-indigo-50 px-3 py-1 rounded-xl shadow-sm">{minRange}</span> 
                      <span className="mx-2 text-slate-300">~</span> 
                      <span className="text-indigo-600 font-black bg-indigo-50 px-3 py-1 rounded-xl shadow-sm">{maxRange}</span>
                    </p>
                  </div>
                </div>
            </header>

            <div className="space-y-8">
              {status === 'playing' ? (
                <form onSubmit={handleGuess} className="space-y-8">
                  <div className="relative group">
                    <input
                      ref={inputRef}
                      type="text"
                      inputMode="numeric"
                      pattern="[0-9]*"
                      value={guess}
                      onChange={(e) => setGuess(e.target.value.replace(/\D/g, '').slice(0, 3))}
                      placeholder="--"
                      className="w-full h-32 text-center text-8xl font-black bg-slate-50 border-4 border-slate-100 rounded-[40px] focus:outline-none focus:border-indigo-500 focus:bg-white transition-all placeholder:text-slate-200 shadow-inner group-hover:border-slate-200"
                      autoFocus
                    />
                    <div className="absolute left-10 top-1/2 -translate-y-1/2 text-slate-200 font-black text-4xl select-none">GUESS</div>
                    <div className="absolute right-10 top-1/2 -translate-y-1/2 text-slate-200 font-black text-4xl select-none">#</div>
                  </div>
                  
                  <button
                    type="submit"
                    disabled={!guess}
                    className="w-full h-20 bg-slate-900 hover:bg-black text-white text-2xl font-black rounded-3xl shadow-xl shadow-slate-200 transition-all flex items-center justify-center gap-4 disabled:opacity-30 disabled:shadow-none cursor-pointer group active:scale-[0.98]"
                  >
                    提交您的猜測
                    <Send className="w-7 h-7 group-hover:translate-x-2 group-hover:-translate-y-1 transition-transform" />
                  </button>
                </form>
              ) : (
                <motion.button
                  initial={{ scale: 0.9, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  onClick={startNewGame}
                  className="w-full h-24 bg-indigo-600 hover:bg-indigo-700 text-white text-3xl font-black rounded-3xl shadow-2xl shadow-indigo-200 transition-all flex items-center justify-center gap-4 cursor-pointer group active:scale-[0.98]"
                >
                  再玩一次！
                  <RefreshCw className="w-8 h-8 group-hover:rotate-180 transition-transform duration-700" />
                </motion.button>
              )}
            </div>

            <div className="mt-auto bg-slate-50 rounded-[32px] p-8 border border-slate-100 flex items-center gap-8">
              <div className={`w-20 h-20 rounded-3xl flex items-center justify-center shadow-sm ${
                status === 'won' ? 'bg-green-500 text-white' : 
                status === 'lost' ? 'bg-red-500 text-white' : 
                'bg-white text-indigo-600'
              }`}>
                {status === 'won' ? <Trophy className="w-10 h-10" /> : 
                 status === 'lost' ? <AlertCircle className="w-10 h-10" /> : 
                 <AlertCircle className="w-10 h-10" />}
              </div>
              <div className="flex-grow">
                <div className="text-slate-400 text-xs font-black uppercase tracking-[0.2em] mb-2 text-balance">
                  系統狀態 // {status === 'won' ? 'SUCCESS' : status === 'lost' ? 'FAILED' : 'HINT'}
                </div>
                <AnimatePresence mode="wait">
                  <motion.div
                    key={message}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20 }}
                    className={`text-2xl md:text-3xl font-black leading-tight ${
                      status === 'won' ? 'text-green-600' :
                      status === 'lost' ? 'text-red-600' :
                      'text-slate-800'
                    }`}
                  >
                    {message}
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Right Side: History (5 columns) */}
        <motion.div 
          initial={{ opacity: 0, x: 30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
          className="lg:col-span-5 flex flex-col gap-6"
        >
          <div className="flex items-center justify-between px-4">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-white flex items-center justify-center shadow-lg border border-white">
                <History className="w-6 h-6 text-indigo-600" />
              </div>
              <h2 className="text-2xl font-black tracking-tight text-slate-900">歷史紀錄</h2>
            </div>
            <div className="text-xs font-black uppercase tracking-widest text-slate-500 bg-white px-5 py-2.5 rounded-full border border-white shadow-md">
              REV // {history.length}
            </div>
          </div>

          <div className="flex-grow bg-white/50 backdrop-blur-xl border border-white rounded-[56px] shadow-2xl shadow-indigo-100/30 overflow-hidden flex flex-col min-h-[500px]">
            <div className="flex-grow overflow-y-auto p-8 space-y-5 custom-scrollbar">
              <AnimatePresence initial={false}>
                {history.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-slate-400 space-y-6 py-24 opacity-40">
                    <div className="w-24 h-24 rounded-[40px] border-4 border-dashed border-slate-200 flex items-center justify-center">
                      <History className="w-10 h-10" />
                    </div>
                    <p className="text-sm font-black uppercase tracking-[0.3em]">等待第一筆資料</p>
                  </div>
                ) : (
                  history.map((record, index) => (
                    <motion.div
                      key={`${record.value}-${history.length - index}`}
                      initial={{ opacity: 0, y: 20, scale: 0.9 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      className={`flex items-center justify-between p-6 rounded-[36px] border transition-all ${
                        record.hint === 'correct' 
                          ? 'bg-slate-900 text-white border-transparent shadow-2xl scale-[1.05] ring-8 ring-indigo-500/10' 
                          : 'bg-white border-slate-100 hover:border-indigo-200 text-slate-800 shadow-lg'
                      }`}
                    >
                      <div className="flex items-center gap-6">
                        <div className={`w-14 h-14 rounded-2xl flex items-center justify-center font-black text-2xl ${
                          record.hint === 'correct' ? 'bg-indigo-500' : 'bg-slate-100'
                        }`}>
                          {record.value}
                        </div>
                        <div>
                          <div className={`text-[10px] font-black uppercase tracking-widest mb-1 ${record.hint === 'correct' ? 'opacity-50' : 'text-slate-400'}`}>
                            TRY #{history.length - index}
                          </div>
                          <div className="font-black text-lg">
                            {record.hint === 'correct' ? '猜測成功' : '不正確'}
                          </div>
                        </div>
                      </div>
                      <div className={`flex items-center gap-2 text-[12px] font-black uppercase tracking-[0.2em] px-4 py-2 rounded-full ${
                        record.hint === 'correct' 
                          ? 'bg-indigo-500/30 text-indigo-200' 
                          : record.hint === 'higher' || record.hint === 'lower' 
                            ? 'bg-slate-100 text-slate-500'
                            : 'bg-red-500/20 text-red-400'
                      }`}>
                        {record.hint === 'higher' && '太小 ↑'}
                        {record.hint === 'lower' && '太大 ↓'}
                        {record.hint === 'correct' && '命中目標'}
                      </div>
                    </motion.div>
                  ))
                )}
              </AnimatePresence>
            </div>
            
            {/* Bottom Stats Footer */}
            <div className="p-8 bg-white/80 border-t border-white">
              <div className="flex justify-between items-center">
                <div className="space-y-1">
                  <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest">最佳紀錄</div>
                  <div className="text-xl font-black text-indigo-600">-- 次猜中</div>
                </div>
                <div className="w-[2px] h-8 bg-slate-100" />
                <div className="space-y-1 text-right">
                  <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest">目前得分</div>
                  <div className="text-xl font-black text-slate-800">1,250</div>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
      
      {/* Visual Decorations */}
      <div className="fixed top-12 right-12 pointer-events-none opacity-[0.03] select-none">
        <div className="text-[240px] font-black leading-none">NUM</div>
        <div className="text-[240px] font-black leading-none -mt-20 ml-20">QUEST</div>
      </div>


      <style dangerouslySetInnerHTML={{ __html: `
        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(0,0,0,0.05);
          border-radius: 20px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: rgba(0,0,0,0.1);
        }
      `}} />
    </div>
  );
}
