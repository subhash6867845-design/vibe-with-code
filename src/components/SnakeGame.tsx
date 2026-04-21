import { useEffect, useRef, useState, useCallback } from 'react';
import { Play, RotateCcw, Pause } from 'lucide-react';

const GRID_SIZE = 20;
const CANVAS_SIZE = 400;
const CELL_SIZE = CANVAS_SIZE / GRID_SIZE;
const INITIAL_TICK_RATE = 120;

type Point = { x: number; y: number };

export default function SnakeGame() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  
  const [score, setScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [isPaused, setIsPaused] = useState(true);
  const [gameStarted, setGameStarted] = useState(false);

  // Game state stored in refs to avoid re-renders during the game loop
  const snakeRef = useRef<Point[]>([
    { x: 10, y: 10 },
    { x: 10, y: 11 },
    { x: 10, y: 12 },
  ]);
  const directionRef = useRef<Point>({ x: 0, y: -1 });
  const nextDirectionRef = useRef<Point>({ x: 0, y: -1 });
  const foodRef = useRef<Point>({ x: 5, y: 5 });
  const lastTickRef = useRef<number>(0);
  const animationRef = useRef<number>(0);

  const spawnFood = useCallback((currentSnake: Point[]) => {
    let newFood: Point;
    let isOccupied = true;
    while (isOccupied) {
      newFood = {
        x: Math.floor(Math.random() * GRID_SIZE),
        y: Math.floor(Math.random() * GRID_SIZE),
      };
      // eslint-disable-next-line no-loop-func
      isOccupied = currentSnake.some((segment) => segment.x === newFood.x && segment.y === newFood.y);
    }
    foodRef.current = newFood!;
  }, []);

  const resetGame = useCallback(() => {
    snakeRef.current = [
      { x: 10, y: 10 },
      { x: 10, y: 11 },
      { x: 10, y: 12 },
    ];
    directionRef.current = { x: 0, y: -1 };
    nextDirectionRef.current = { x: 0, y: -1 };
    setScore(0);
    setGameOver(false);
    spawnFood(snakeRef.current);
    lastTickRef.current = performance.now();
  }, [spawnFood]);

  const startGame = () => {
    if (!gameStarted) {
      resetGame();
      setGameStarted(true);
    }
    if (gameOver) {
      resetGame();
    }
    setIsPaused(false);
  };

  const pauseGame = () => {
    setIsPaused(true);
  };

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Clear board
    ctx.clearRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);

    // Draw snake body (neon style)
    const snake = snakeRef.current;
    snake.forEach((segment, index) => {
      // Glow effect for head
      if (index === 0) {
        ctx.shadowBlur = 15;
        ctx.shadowColor = '#22d3ee'; // cyan-400
        ctx.fillStyle = '#67e8f9'; // cyan-300
      } else {
        ctx.shadowBlur = 0;
        // Fade the tail
        const opacity = Math.max(0.2, 1 - index * 0.05);
        ctx.fillStyle = `rgba(6, 182, 212, ${opacity})`; // cyan-500
      }
      
      // Slightly inset for grid feeling
      ctx.fillRect(
        segment.x * CELL_SIZE + 1,
        segment.y * CELL_SIZE + 1,
        CELL_SIZE - 2,
        CELL_SIZE - 2
      );
    });

    // Draw food
    ctx.shadowBlur = 15;
    ctx.shadowColor = '#d946ef'; // fuchsia-500
    ctx.fillStyle = '#f0abfc'; // fuchsia-300
    ctx.fillRect(
      foodRef.current.x * CELL_SIZE + 2,
      foodRef.current.y * CELL_SIZE + 2,
      CELL_SIZE - 4,
      CELL_SIZE - 4
    );
    
    // Reset shadow
    ctx.shadowBlur = 0;
  }, []);

  const update = useCallback(() => {
    if (gameOver || isPaused) return;

    const currentHead = snakeRef.current[0];
    directionRef.current = nextDirectionRef.current;
    
    const newHead = {
      x: currentHead.x + directionRef.current.x,
      y: currentHead.y + directionRef.current.y,
    };

    // Check collision with walls
    if (
      newHead.x < 0 ||
      newHead.x >= GRID_SIZE ||
      newHead.y < 0 ||
      newHead.y >= GRID_SIZE
    ) {
      setGameOver(true);
      return;
    }

    // Check collision with self
    if (snakeRef.current.some((segment) => segment.x === newHead.x && segment.y === newHead.y)) {
      setGameOver(true);
      return;
    }

    const newSnake = [newHead, ...snakeRef.current];

    // Check food collision
    if (newHead.x === foodRef.current.x && newHead.y === foodRef.current.y) {
      setScore((s) => s + 10);
      spawnFood(newSnake);
    } else {
      newSnake.pop(); // remove tail if no food eaten
    }

    snakeRef.current = newSnake;
  }, [gameOver, isPaused, spawnFood]);

  const gameLoop = useCallback((time: number) => {
    animationRef.current = requestAnimationFrame(gameLoop);

    if (!gameStarted || isPaused || gameOver) {
      draw();
      return;
    }

    const tickRate = Math.max(INITIAL_TICK_RATE - score * 0.5, 50); // Speed up slightly as score goes up
    if (time - lastTickRef.current >= tickRate) {
      update();
      lastTickRef.current = time;
    }
    
    draw();
  }, [gameStarted, isPaused, gameOver, score, update, draw]);

  useEffect(() => {
    animationRef.current = requestAnimationFrame(gameLoop);
    return () => cancelAnimationFrame(animationRef.current);
  }, [gameLoop]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) {
        e.preventDefault();
      }

      if (e.key === ' ') {
        if (gameOver) {
          startGame();
        } else {
          setIsPaused(!isPaused);
        }
        return;
      }

      if (isPaused) return;

      const dir = directionRef.current;
      switch (e.key) {
        case 'ArrowUp':
          if (dir.y !== 1) nextDirectionRef.current = { x: 0, y: -1 };
          break;
        case 'ArrowDown':
          if (dir.y !== -1) nextDirectionRef.current = { x: 0, y: 1 };
          break;
        case 'ArrowLeft':
          if (dir.x !== 1) nextDirectionRef.current = { x: -1, y: 0 };
          break;
        case 'ArrowRight':
          if (dir.x !== -1) nextDirectionRef.current = { x: 1, y: 0 };
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isPaused, gameOver]);

  return (
    <div className="flex flex-col items-center justify-center p-0 md:p-6 w-full relative">
      {/* HUD wrapper */}
      <div className="flex items-start justify-between w-full max-w-[400px] mb-8">
        <div className="flex flex-col space-y-1">
          <span className="text-[10px] font-bold text-cyan-500 tracking-[0.3em] uppercase">Current Score</span>
          <span className="text-4xl md:text-5xl font-mono text-white tracking-tighter drop-shadow-[0_0_8px_rgba(34,211,238,0.2)]">
            {score.toString().padStart(5, '0')}
          </span>
        </div>
        
        <div className="flex items-center gap-2 mt-1">
          {(!gameStarted || isPaused) && !gameOver ? (
            <button 
              onClick={startGame}
              className="flex items-center justify-center w-10 h-10 bg-slate-900 border border-slate-700 text-cyan-400 hover:bg-cyan-500/20 hover:border-cyan-500 hover:scale-105 transition-all shadow-[0_0_15px_rgba(6,182,212,0.1)] cursor-pointer"
            >
              <Play className="w-4 h-4 ml-0.5" />
            </button>
          ) : !gameOver ? (
            <button 
              onClick={pauseGame}
              className="flex items-center justify-center w-10 h-10 bg-slate-900 border border-slate-700 text-cyan-400 hover:bg-cyan-500/20 hover:border-cyan-500 hover:scale-105 transition-all shadow-[0_0_15px_rgba(6,182,212,0.1)] cursor-pointer"
            >
              <Pause className="w-4 h-4" />
            </button>
          ) : (
            <button 
              onClick={resetGame}
              className="flex items-center justify-center w-10 h-10 bg-slate-900 border border-slate-700 text-cyan-400 hover:bg-cyan-500/20 hover:border-cyan-500 hover:scale-105 transition-all shadow-[0_0_15px_rgba(6,182,212,0.1)] cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      <div className="relative w-full max-w-[400px] aspect-square mx-auto border-4 border-slate-800 bg-[#020617] shadow-2xl shadow-cyan-900/20 group">
        {/* Background Grid Lines from Theme */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(15,23,42,0.5)_1px,transparent_1px),linear-gradient(to_bottom,rgba(15,23,42,0.5)_1px,transparent_1px)] bg-[size:5%_5%] pointer-events-none z-0"></div>
        
        <canvas
          ref={canvasRef}
          width={CANVAS_SIZE}
          height={CANVAS_SIZE}
          className="w-full h-full relative z-10 outline-none"
        />

        {/* Overlays */}
        {!gameStarted && !gameOver && (
          <div className="absolute inset-0 bg-slate-950/80 flex flex-col items-center justify-center backdrop-blur-sm pointer-events-none z-20">
            <Play className="w-12 h-12 text-cyan-400/50 mb-4" />
            <p className="text-cyan-400 uppercase tracking-widest text-xs font-bold font-mono animate-pulse">Press Space to Start</p>
          </div>
        )}

        {gameOver && (
          <div className="absolute inset-0 bg-slate-950/90 flex flex-col items-center justify-center backdrop-blur-md z-20 border border-red-500/30">
            <h2 className="text-4xl font-black text-fuchsia-500 uppercase tracking-widest mb-2 drop-shadow-[0_0_15px_rgba(217,70,239,0.5)]">Game Over</h2>
            <p className="text-cyan-400 mb-6 font-mono font-bold tracking-widest text-sm uppercase">Total: {score}</p>
            <button 
              onClick={startGame}
              className="px-6 py-3 cursor-pointer bg-slate-900 text-cyan-400 hover:bg-cyan-500/20 hover:scale-105 transition-all border border-cyan-500 uppercase tracking-widest text-xs font-bold shadow-[0_0_15px_rgba(6,182,212,0.2)]"
            >
              Reset Grid
            </button>
          </div>
        )}
      </div>
      
      <div className="mt-8 flex justify-between w-full max-w-[400px]">
         <div className="text-cyan-500/40 text-[10px] uppercase font-bold tracking-widest font-mono">Input: Arrow Keys</div>
         <div className="text-cyan-500/40 text-[10px] uppercase font-bold tracking-widest font-mono">Input: Space [Pause]</div>
      </div>
    </div>
  );
}
