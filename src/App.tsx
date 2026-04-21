import SnakeGame from './components/SnakeGame';
import MusicPlayer from './components/MusicPlayer';
import { Gamepad2 } from 'lucide-react';

export default function App() {
  return (
    <div className="h-screen w-full bg-[#020617] text-slate-200 font-sans p-0 xl:p-8 flex items-center justify-center overflow-hidden selection:bg-cyan-500/30">
      <div className="h-full w-full max-w-[1200px] border-none xl:border-8 border-slate-900 bg-[#020617] flex flex-col overflow-hidden relative shadow-2xl">
        
        {/* Header Section */}
        <header className="h-16 border-b border-cyan-500/30 flex items-center justify-between px-4 md:px-8 bg-slate-950/80 backdrop-blur-md shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-cyan-500 rounded-sm rotate-45 flex items-center justify-center shrink-0 shadow-[0_0_15px_#06b6d4]">
              <div className="w-4 h-4 bg-[#020617] rotate-[-45deg] flex items-center justify-center">
                 <Gamepad2 className="w-3 h-3 text-cyan-500" />
              </div>
            </div>
            <h1 className="text-xl md:text-2xl font-black tracking-tighter text-cyan-400 uppercase">
              Synth<span className="text-white">Snake</span>
            </h1>
          </div>
          <div className="hidden md:flex gap-8 text-xs font-mono tracking-[0.2em] text-cyan-500/60 uppercase">
            <span className="text-cyan-400">V-01.99.2</span>
            <span>System Status: Optimal</span>
            <span>Region: Neon-Grid-A</span>
          </div>
        </header>

        {/* Main Content Area */}
        <main className="flex-1 flex flex-col xl:flex-row overflow-hidden">
           
           {/* Center: Snake Game Window bg-[#03071e] */}
           <section className="flex-1 p-4 md:p-8 bg-[#03071e] relative flex items-center justify-center overflow-y-auto">
             <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-cyan-500/5 via-transparent to-transparent opacity-50 pointer-events-none"></div>
             <div className="z-10 w-full h-full flex flex-col items-center justify-center">
               <SnakeGame />
             </div>
           </section>

           {/* Sidebar Right: Music Player & Stats */}
           <aside className="w-full xl:w-80 border-t xl:border-t-0 xl:border-l border-cyan-500/20 bg-slate-950/40 p-6 flex flex-col gap-6 shrink-0 overflow-y-auto mix-blend-screen relative">
             <MusicPlayer />
             
             <div className="h-px bg-cyan-500/20 w-full hidden xl:block"></div>

             {/* Decorative HUD Elements */}
             <div className="hidden xl:flex flex-col w-full gap-4 text-xs mt-auto">
                <h3 className="text-[10px] font-bold uppercase tracking-widest text-slate-500 mb-2">Global Ranks</h3>
                <div className="space-y-3 font-mono">
                  <div className="flex justify-between">
                    <span className="text-slate-400">01. GHOST_INT</span>
                    <span className="text-cyan-400 font-bold">42,000</span>
                  </div>
                  <div className="flex justify-between opacity-60">
                    <span className="text-slate-400">02. NULL_V0ID</span>
                    <span className="text-slate-200">38,150</span>
                  </div>
                  <div className="flex justify-between opacity-60">
                    <span className="text-slate-400">03. NE0_USER</span>
                    <span className="text-slate-200">35,900</span>
                  </div>
                </div>
             </div>
           </aside>

        </main>
      </div>
    </div>
  );
}
