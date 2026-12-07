import '../src/assets/styles/tailwind.css';
import { WinterDecor, WinterSnowCap } from '../src/components/winter-decor';
import { createRoot } from 'react-dom/client';

const mode = new URLSearchParams(location.search).get('mode') ?? 'new';

const OLD_BULB_CSS = `
@keyframes old-garland-glow { 0%,100% { opacity:.6; filter: drop-shadow(0 0 1px currentColor) } 50% { opacity:1; filter: drop-shadow(0 0 5px currentColor) } }
.old-bulb { animation: old-garland-glow 3s ease-in-out infinite; }
`;

const OldBulbs = () => (
  <>
    <style>{OLD_BULB_CSS}</style>
    <svg viewBox="0 0 480 30" className="pointer-events-none absolute inset-x-0 top-0 z-30 h-7.5 w-full overflow-visible">
      {[18, 50, 82, 114, 146, 178, 210, 263, 295, 327, 359, 391, 423, 455].map((x, i) => (
        <ellipse key={x} cx={x + 3.5} cy={18} rx={3.5} ry={5} fill="#ffb547" className="old-bulb" style={{ color: '#ffb547', animationDelay: `${i * 0.21}s` }} />
      ))}
    </svg>
  </>
);

const App = () => (
  <main className="seenit-canvas-glow relative flex h-[600px] w-[480px] flex-col bg-gray-900 text-gray-200">
    <div className="seenit-header-divider h-height-header relative z-10 flex items-center p-3">
      {mode !== 'off' && <WinterDecor />}
      {mode === 'oldbulbs' && <OldBulbs />}
      <header className="relative z-10 flex grow items-center justify-between">
        <div className="flex gap-4">
          <button className="relative inline-flex size-8 items-center justify-center rounded-lg bg-gray-700">
            {mode !== 'off' && <WinterSnowCap />}→
          </button>
          <h1 className="seenit-animated-title font-logo text-[1.6rem] font-bold">Seenit!</h1>
        </div>
        <div className="flex gap-2">
          <span className="size-7 rounded-full bg-sky-400" />
          <span className="size-7 rounded-full bg-gray-400" />
          <span className="size-7 rounded-full bg-blue-500" />
        </div>
      </header>
    </div>
    <div className="flex-1 overflow-y-auto px-5 py-6">
      <div className="flex gap-4">
        <div className="h-24 w-16 rounded-lg bg-amber-700" />
        <div>
          <h2 className="text-[1.375rem] font-medium">Better Call Saul</h2>
          <p className="text-sm text-gray-400">Drama · Crime</p>
        </div>
      </div>
      {Array.from({ length: 20 }, (_, i) => (
        <p key={i} className="mt-2 text-sm">Episode {i + 1}</p>
      ))}
    </div>
  </main>
);

createRoot(document.getElementById('root')!).render(<App />);
