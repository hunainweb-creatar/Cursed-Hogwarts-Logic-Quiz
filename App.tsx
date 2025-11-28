import React, { useState, useEffect } from 'react';
import { Skull, Wand2, BrainCircuit, Play, RotateCcw, Award } from 'lucide-react';
import { GameState, Difficulty, Question, DIFFICULTY_CONFIG } from './types';
import { generateQuestions } from './services/geminiService';
import MusicController from './components/MusicController';
import LoadingScreen from './components/LoadingScreen';
import Timer from './components/Timer';
import { THEME_BG_IMAGE, TOTAL_QUESTIONS } from './constants';

function App() {
  const [gameState, setGameState] = useState<GameState>('MENU');
  const [difficulty, setDifficulty] = useState<Difficulty>('Easy');
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentQIndex, setCurrentQIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [feedback, setFeedback] = useState<{ isCorrect: boolean; message: string } | null>(null);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);

  const startGame = async () => {
    setGameState('LOADING');
    setScore(0);
    setCurrentQIndex(0);
    setFeedback(null);
    setSelectedOption(null);
    try {
      const fetchedQuestions = await generateQuestions(difficulty);
      setQuestions(fetchedQuestions);
      setGameState('PLAYING');
    } catch (e) {
      console.error(e);
      alert("The Dark Lord blocked our connection. Try again.");
      setGameState('MENU');
    }
  };

  const handleTimeUp = () => {
    handleAnswer(-1); // -1 indicates timeout
  };

  const handleAnswer = (index: number) => {
    if (feedback !== null) return; // Prevent multiple clicks

    const currentQuestion = questions[currentQIndex];
    const isCorrect = index === currentQuestion.correctAnswerIndex;
    
    setSelectedOption(index);
    setFeedback({
      isCorrect,
      message: isCorrect ? "Spell Cast Successfully!" : "The Curse Consumes You!"
    });

    if (isCorrect) {
      setScore(prev => prev + 1);
    }

    // Delay before next question
    setTimeout(() => {
      if (currentQIndex < TOTAL_QUESTIONS - 1) {
        setCurrentQIndex(prev => prev + 1);
        setFeedback(null);
        setSelectedOption(null);
      } else {
        setGameState(score >= 3 ? 'VICTORY' : 'GAME_OVER');
      }
    }, 3000);
  };

  // UI Renderers
  const renderMenu = () => (
    <div className="z-10 flex flex-col items-center justify-center min-h-screen text-center p-4">
      <div className="mb-8 animate-float">
        <Skull className="w-24 h-24 text-emerald-500 drop-shadow-[0_0_15px_rgba(16,185,129,0.6)]" />
      </div>
      <h1 className="text-5xl md:text-7xl font-cinzel text-transparent bg-clip-text bg-gradient-to-b from-emerald-200 to-emerald-800 drop-shadow-lg mb-4">
        Hogwarts<br/>Logic Curse
      </h1>
      <p className="text-slate-400 font-crimson text-xl mb-12 max-w-md">
        Navigate the dark corridors through logic. Survive the riddles, or be lost to the shadows forever.
      </p>

      <div className="space-y-6 w-full max-w-xs">
        <div className="grid grid-cols-3 gap-2 bg-black/40 p-1 rounded-lg backdrop-blur-md border border-slate-700">
          {(['Easy', 'Medium', 'Hard'] as Difficulty[]).map((d) => (
            <button
              key={d}
              onClick={() => setDifficulty(d)}
              className={`py-2 px-4 rounded transition-all font-cinzel text-sm ${
                difficulty === d 
                  ? 'bg-emerald-900/80 text-emerald-100 shadow-[0_0_10px_rgba(16,185,129,0.3)]' 
                  : 'text-slate-500 hover:text-slate-300'
              }`}
            >
              {d}
            </button>
          ))}
        </div>

        <button
          onClick={startGame}
          className="group relative w-full py-4 px-8 bg-gradient-to-r from-slate-900 via-emerald-950 to-slate-900 border border-emerald-800 rounded-lg overflow-hidden transition-all hover:scale-105 hover:shadow-[0_0_20px_rgba(16,185,129,0.4)]"
        >
          <div className="absolute inset-0 bg-emerald-500/10 group-hover:bg-emerald-500/20 transition-all"></div>
          <span className="relative flex items-center justify-center gap-3 font-cinzel text-xl text-emerald-100 tracking-widest">
            <Wand2 className="w-5 h-5 animate-pulse" /> Enter the Void
          </span>
        </button>
      </div>
    </div>
  );

  const renderGame = () => {
    const question = questions[currentQIndex];
    if (!question) return null;

    return (
      <div className="z-10 w-full max-w-4xl px-4 flex flex-col items-center min-h-screen py-8">
        {/* Header */}
        <div className="w-full flex justify-between items-center mb-8 border-b border-slate-800 pb-4">
          <div className="flex items-center gap-2 text-wizard-gold font-cinzel">
            <BrainCircuit className="w-5 h-5" />
            <span>Puzzle {currentQIndex + 1} / {TOTAL_QUESTIONS}</span>
          </div>
          <div className="text-emerald-400 font-cinzel">
            Score: {score}
          </div>
        </div>

        {/* Timer */}
        <Timer 
          duration={DIFFICULTY_CONFIG[difficulty]} 
          onTimeUp={handleTimeUp}
          isActive={feedback === null}
        />

        {/* Question Card */}
        <div className="w-full bg-slate-900/80 backdrop-blur-md border border-slate-700 p-6 md:p-10 rounded-2xl shadow-2xl relative overflow-hidden group">
          {/* Decorative Corners */}
          <div className="absolute top-0 left-0 w-16 h-16 border-t-2 border-l-2 border-emerald-900/50 rounded-tl-2xl"></div>
          <div className="absolute bottom-0 right-0 w-16 h-16 border-b-2 border-r-2 border-emerald-900/50 rounded-br-2xl"></div>

          <p className="text-emerald-500/80 font-cinzel text-sm tracking-widest mb-4 uppercase">
            {question.scenario}
          </p>

          <h2 className="text-2xl md:text-3xl font-crimson text-slate-100 mb-8 leading-relaxed">
            {question.question}
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {question.options.map((option, idx) => {
              let btnClass = "border-slate-700 hover:border-emerald-600 hover:bg-emerald-900/20";
              
              if (feedback) {
                if (idx === question.correctAnswerIndex) {
                  btnClass = "border-emerald-500 bg-emerald-900/50 text-emerald-100 shadow-[0_0_15px_rgba(16,185,129,0.4)]";
                } else if (idx === selectedOption) {
                  btnClass = "border-red-800 bg-red-900/30 text-red-200";
                } else {
                  btnClass = "opacity-50 border-slate-800";
                }
              }

              return (
                <button
                  key={idx}
                  disabled={feedback !== null}
                  onClick={() => handleAnswer(idx)}
                  className={`p-4 text-left rounded-lg border transition-all duration-300 font-crimson text-lg text-slate-300 ${btnClass}`}
                >
                  <span className="inline-block w-6 font-cinzel text-slate-500 mr-2">{String.fromCharCode(65 + idx)}.</span>
                  {option}
                </button>
              );
            })}
          </div>

          {/* Explanation Overlay */}
          {feedback && (
            <div className={`mt-6 p-4 rounded border ${feedback.isCorrect ? 'bg-emerald-900/30 border-emerald-800' : 'bg-red-900/30 border-red-800'} animate-in fade-in slide-in-from-bottom-4 duration-500`}>
              <div className="flex items-center gap-2 mb-2">
                {feedback.isCorrect ? (
                  <span className="text-emerald-400 font-cinzel font-bold text-lg">Correct</span>
                ) : (
                  <span className="text-red-400 font-cinzel font-bold text-lg">Incorrect</span>
                )}
              </div>
              <p className="text-slate-300 font-crimson italic">
                {question.explanation}
              </p>
            </div>
          )}
        </div>
      </div>
    );
  };

  const renderEndScreen = (isVictory: boolean) => (
    <div className="z-10 flex flex-col items-center justify-center min-h-screen text-center p-6 bg-black/60 backdrop-blur-md">
      <div className={`mb-6 p-6 rounded-full border-4 ${isVictory ? 'border-wizard-gold bg-wizard-gold/10' : 'border-red-900 bg-red-900/10'} animate-float`}>
        {isVictory ? <Award className="w-20 h-20 text-wizard-gold" /> : <Skull className="w-20 h-20 text-red-800" />}
      </div>
      
      <h2 className={`text-5xl font-cinzel mb-4 ${isVictory ? 'text-wizard-gold' : 'text-red-700'}`}>
        {isVictory ? "Wizarding Genius" : "Lost to the Void"}
      </h2>
      
      <div className="text-4xl font-cinzel text-slate-200 mb-8">
        Score: <span className={isVictory ? "text-emerald-400" : "text-red-500"}>{score}</span> / {TOTAL_QUESTIONS}
      </div>

      <p className="max-w-md text-xl font-crimson text-slate-400 mb-12 italic">
        {isVictory 
          ? "The gates of Hogwarts open for you. Your logic is as sharp as Gryffindor's sword."
          : "Your mind has been clouded by the dark arts. The answers remain hidden in the gloom."}
      </p>

      <button
        onClick={() => setGameState('MENU')}
        className="flex items-center gap-3 px-8 py-3 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg font-cinzel transition-all border border-slate-600 hover:border-emerald-500"
      >
        <RotateCcw className="w-5 h-5" /> Try Again
      </button>
    </div>
  );

  return (
    <div 
      className="relative min-h-screen w-full bg-wizard-black overflow-hidden flex flex-col items-center"
      style={{
        backgroundImage: `linear-gradient(to bottom, rgba(5,5,5,0.8), rgba(5,5,5,0.95)), url('${THEME_BG_IMAGE}')`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundAttachment: 'fixed'
      }}
    >
      {/* Fog Overlay Effect */}
      <div className="absolute inset-0 pointer-events-none bg-gradient-to-t from-black via-transparent to-black opacity-80 z-0"></div>
      
      <MusicController initialAutoPlay={false} />

      {gameState === 'MENU' && renderMenu()}
      {gameState === 'LOADING' && <LoadingScreen />}
      {gameState === 'PLAYING' && renderGame()}
      {(gameState === 'GAME_OVER' || gameState === 'VICTORY') && renderEndScreen(gameState === 'VICTORY')}
    </div>
  );
}

export default App;