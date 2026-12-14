import { MapPinArea } from '@phosphor-icons/react/dist/ssr';

export function Header() {
  return (
    <header className="bg-brand text-white border-b-4 border-accent">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-[68px] flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <div
            className="size-10 rounded-lg bg-brand-strong border border-white/20 flex items-center justify-center text-accent shrink-0"
            aria-hidden="true"
          >
            <MapPinArea size={22} weight="duotone" />
          </div>
          <div className="min-w-0">
            <h1 className="text-lg sm:text-xl font-semibold tracking-tight leading-tight truncate">
              Pontos de Interesse
            </h1>
            <p className="text-xs text-white/80 truncate">
              Mapa colaborativo · Cajazeiras, PB
            </p>
          </div>
        </div>

        <span className="hidden sm:inline-flex items-center rounded-full bg-brand-strong/90 border border-white/15 px-3 py-1 text-xs font-mono text-accent whitespace-nowrap">
          MongoDB · GeoJSON
        </span>
      </div>
    </header>
  );
}
