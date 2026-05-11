/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import SnakeGame from './components/SnakeGame';
import MusicPlayer from './components/MusicPlayer';
import { User } from 'lucide-react';

export default function App() {
  return (
    <div className="w-full h-screen bg-black text-[#0ff] flex flex-col overflow-hidden font-sans relative">
      <div className="absolute inset-0 crt-lines z-50 mix-blend-overlay"></div>
      <div className="absolute inset-0 static-noise z-40"></div>
      
      {/* Header Navigation */}
      <header className="h-16 border-b-4 border-[#ff00ff] flex items-center justify-between px-8 bg-black shrink-0 relative z-10 shadow-[0_4px_0_#00ffff]">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-[#00ffff] flex items-center justify-center">
            <div className="w-4 h-4 bg-black"></div>
          </div>
          <h1 className="text-3xl font-bold tracking-widest uppercase glitch-text" data-text="SYS.SNAKE_OS">SYS.SNAKE_OS</h1>
        </div>
        <div className="flex items-center gap-6">
          <div className="hidden sm:flex flex-col text-right">
            <span className="text-[10px] text-[#ff00ff]">DATALINK</span>
            <span className="text-sm">ACTIVE</span>
          </div>
          <div className="w-10 h-10 border-2 border-[#00ffff] bg-black flex items-center justify-center text-[#ff00ff] shadow-[0_0_10px_#ff00ff]">
            <User size={20} />
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 flex overflow-hidden min-h-0 relative z-10 p-4">
        <SnakeGame />
      </main>

      {/* Footer / Music Player container */}
      <footer className="h-24 border-t-4 border-[#00ffff] bg-black flex items-center px-4 md:px-8 shrink-0 relative z-10 shadow-[0_-4px_0_#ff00ff]">
        <MusicPlayer />
      </footer>
    </div>
  );
}

