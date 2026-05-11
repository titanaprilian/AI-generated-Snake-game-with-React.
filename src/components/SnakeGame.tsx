import { useState, useEffect, useCallback, useRef } from 'react';
import { Play, RotateCcw } from 'lucide-react';

const GRID_SIZE = 20;
const INITIAL_SPEED = 150;

type Point = { x: number; y: number };

const INITIAL_SNAKE: Point[] = [
  { x: 10, y: 10 },
  { x: 10, y: 11 },
  { x: 10, y: 12 },
];
const INITIAL_DIRECTION: Point = { x: 0, y: -1 };

export default function SnakeGame() {
  const [snake, setSnake] = useState<Point[]>(INITIAL_SNAKE);
  const [direction, setDirection] = useState<Point>(INITIAL_DIRECTION);
  const [food, setFood] = useState<Point>({ x: 5, y: 5 });
  const [gameOver, setGameOver] = useState<boolean>(false);
  const [isStarted, setIsStarted] = useState<boolean>(false);
  const [score, setScore] = useState<number>(0);
  const [highScore, setHighScore] = useState<number>(0);

  const directionRef = useRef(direction);

  const generateFood = useCallback((currentSnake: Point[]): Point => {
    let newFood: Point;
    while (true) {
      newFood = {
        x: Math.floor(Math.random() * GRID_SIZE),
        y: Math.floor(Math.random() * GRID_SIZE),
      };
      // eslint-disable-next-line no-loop-func
      if (!currentSnake.some((segment) => segment.x === newFood.x && segment.y === newFood.y)) {
        break;
      }
    }
    return newFood;
  }, []);

  const resetGame = () => {
    setSnake(INITIAL_SNAKE);
    setDirection(INITIAL_DIRECTION);
    directionRef.current = INITIAL_DIRECTION;
    setFood(generateFood(INITIAL_SNAKE));
    setGameOver(false);
    setScore(0);
    setIsStarted(true);
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Prevent scrolling when playing
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key) && isStarted && !gameOver) {
        e.preventDefault();
      }

      switch (e.key) {
        case 'ArrowUp':
        case 'w':
          if (directionRef.current.y !== 1) setDirection({ x: 0, y: -1 });
          break;
        case 'ArrowDown':
        case 's':
          if (directionRef.current.y !== -1) setDirection({ x: 0, y: 1 });
          break;
        case 'ArrowLeft':
        case 'a':
          if (directionRef.current.x !== 1) setDirection({ x: -1, y: 0 });
          break;
        case 'ArrowRight':
        case 'd':
          if (directionRef.current.x !== -1) setDirection({ x: 1, y: 0 });
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isStarted, gameOver]);

  // Update ref when state changes so we don't double back in one tick
  useEffect(() => {
    directionRef.current = direction;
  }, [direction]);

  useEffect(() => {
    if (!isStarted || gameOver) return;

    const moveSnake = () => {
      setSnake((prevSnake) => {
        const head = prevSnake[0];
        const newHead = {
          x: head.x + direction.x,
          y: head.y + direction.y,
        };

        // Wall collision
        if (
          newHead.x < 0 ||
          newHead.x >= GRID_SIZE ||
          newHead.y < 0 ||
          newHead.y >= GRID_SIZE
        ) {
          setGameOver(true);
          setHighScore((prev) => Math.max(prev, score));
          return prevSnake;
        }

        // Self collision
        if (prevSnake.some((segment) => segment.x === newHead.x && segment.y === newHead.y)) {
          setGameOver(true);
          setHighScore((prev) => Math.max(prev, score));
          return prevSnake;
        }

        const newSnake = [newHead, ...prevSnake];

        // Food collision
        if (newHead.x === food.x && newHead.y === food.y) {
          setScore((s) => s + 10);
          setFood(generateFood(newSnake));
        } else {
          newSnake.pop(); // Remove tail if no food eaten
        }

        return newSnake;
      });
    };

    // Increase speed slightly as score goes up, capped at 60ms
    const speed = Math.max(60, INITIAL_SPEED - (score / 10) * 3);
    const gameLoop = setInterval(moveSnake, speed);

    return () => clearInterval(gameLoop);
  }, [direction, food, isStarted, gameOver, score, generateFood]);

  return (
    <section className="flex-1 w-full bg-black relative flex flex-col items-center justify-center p-8 min-h-0">
      {/* Background Grid Pattern */}
      <div className="absolute inset-0 opacity-20 pointer-events-none" style={{ backgroundImage: 'radial-gradient(#00ffff 1px, transparent 1px)', backgroundSize: '40px 40px' }}></div>
      
      {/* Game Viewport */}
      <div className="relative w-full max-w-[600px] aspect-[6/5] bg-black border-4 border-[#ff00ff] shadow-[0_0_20px_#ff00ff] flex items-center justify-center overflow-hidden z-10">
        
        {/* Status Overlay */}
        <div className="absolute top-4 left-4 flex gap-4 z-20 pointer-events-none">
          <div className="px-2 py-1 bg-black border-2 border-[#00ffff] text-[#00ffff] shadow-[0_0_5px_#00ffff] uppercase">SCORE: {score}</div>
          <div className="px-2 py-1 bg-black border-2 border-[#ff00ff] text-[#ff00ff] shadow-[0_0_5px_#ff00ff] uppercase">HIGH: {highScore}</div>
        </div>

        {/* Grid */}
        <div 
          className="grid w-full h-full p-1"
          style={{
            gridTemplateColumns: `repeat(${GRID_SIZE}, 1fr)`,
            gridTemplateRows: `repeat(${GRID_SIZE}, 1fr)`,
          }}
        >
          {Array.from({ length: GRID_SIZE * GRID_SIZE }).map((_, index) => {
            const x = index % GRID_SIZE;
            const y = Math.floor(index / GRID_SIZE);
            
            const isSnakeHead = snake[0].x === x && snake[0].y === y;
            const isSnakeBody = snake.some((s, i) => i !== 0 && s.x === x && s.y === y);
            const isFood = food.x === x && food.y === y;

            let blockClass = '';
            if (isSnakeHead) {
              blockClass = 'bg-[#00ffff] z-10 shadow-[0_0_10px_#00ffff]';
            } else if (isSnakeBody) {
              blockClass = 'bg-[#00cccc] z-10';
            } else if (isFood) {
              blockClass = 'bg-[#ff00ff] z-10 shadow-[0_0_10px_#ff00ff] glitch-text';
            } else {
              blockClass = 'bg-transparent';
            }

            return (
              <div
                key={`${x}-${y}`}
                className={`w-full h-full ${blockClass} relative flex items-center justify-center`}
              >
              </div>
            );
          })}
        </div>

        {/* Overlay States */}
        {(!isStarted || gameOver) && (
          <div className="absolute inset-0 bg-black/90 z-40 flex flex-col items-center justify-center">
            {gameOver && (
              <h2 className="text-5xl uppercase text-white mb-6 glitch-text" data-text="SYSTEM_FAILURE">
                SYSTEM_FAILURE
              </h2>
            )}
            
            <button
              onClick={resetGame}
              className="flex items-center gap-2 group px-6 py-3 border-2 border-[#00ffff] bg-black text-[#00ffff] hover:bg-[#00ffff] hover:text-black uppercase tracking-widest transition-colors shadow-[0_0_10px_#00ffff]"
            >
              {gameOver ? <RotateCcw size={20} className="group-hover:-rotate-90 transition-transform duration-300" /> : <Play size={20} fill="currentColor" />}
              {gameOver ? 'REBOOT_SEQ' : 'INIT_SEQ'}
            </button>
          </div>
        )}
      </div>

      {/* Instructions */}
      <div className="mt-6 text-[#ff00ff] text-xs uppercase tracking-[0.2em] flex items-center gap-4 z-10 bg-black border border-[#ff00ff] px-4 py-2">
        <span>CTRL: W A S D</span>
        <span className="w-2 h-2 bg-[#00ffff]"></span>
        <span>SYS.INPUT: ARROWS</span>
      </div>
    </section>
  );
}
