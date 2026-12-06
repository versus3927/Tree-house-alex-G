import Reveal from "./Reveal";
import { ArrowLeftIcon, PauseIcon, PlayIcon } from "./icons";
import { SONGS } from "../theme";
import { cn } from "../utils/cn";

interface Props {
  currentSongId: string;
  playing: boolean;
  onBack: () => void;
  onSelectSong: (songId: string) => void;
}

export default function SongsPage({ currentSongId, playing, onBack, onSelectSong }: Props) {
  return (
    <div className="themed grain min-h-screen bg-paper font-sans text-ink theme-pine">
      <div className="dust-layer hidden lg:block" aria-hidden="true" />

      <header className="fixed inset-x-0 top-0 z-50 border-b border-edge/20 bg-paper/80 backdrop-blur-xl">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-5">
          <button onClick={onBack} className="group flex cursor-pointer items-center gap-2 text-xs font-medium text-mute transition hover:text-ink">
            <ArrowLeftIcon width={16} height={16} className="transition group-hover:-translate-x-1" />
            Back
          </button>
          <span className="font-hand text-xl font-bold text-mute">songs</span>
          <div className="w-16" />
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-5 pt-28 pb-24">
        <header className="mb-16 text-center">
          <p className="font-mono text-[11px] tracking-[0.18em] text-accent uppercase">the listening shelf</p>
          <h1 className="font-display mt-4 text-5xl font-medium tracking-tight text-ink sm:text-6xl">
            More songs for <span className="text-accent italic">the walk home.</span>
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-mute">
            A short selection of Alex G songs. Choose one to play.
          </p>
        </header>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {SONGS.map((song, i) => {
            const isPlaying = playing && currentSongId === song.id;
            return (
              <Reveal key={song.id} delay={(i % 8) * 50}>
                <button
                  onClick={() => onSelectSong(song.id)}
                  className={cn(
                    "card3d group flex w-full cursor-pointer items-center gap-4 rounded-2xl border p-4 text-left transition hover:-translate-y-1 hover:shadow-xl",
                    isPlaying
                      ? "border-accent/40 bg-accent/5 shadow-lg shadow-accent/10"
                      : "border-edge/70 bg-card/80 shadow-lg shadow-black/25 hover:border-accent/35",
                  )}
                >
                  <span
                    className={cn(
                      "flex size-12 shrink-0 items-center justify-center rounded-xl transition-all",
                      isPlaying ? "bg-accent text-accent-ink" : "bg-paper text-mute group-hover:bg-accent/15 group-hover:text-accent",
                    )}
                  >
                    {isPlaying ? <PauseIcon width={18} height={18} /> : <PlayIcon width={18} height={18} className="ml-0.5" />}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className={cn("font-display truncate text-lg font-bold leading-tight", isPlaying ? "text-accent" : "text-ink")}>
                      {song.title}
                    </p>
                    <p className="truncate font-mono text-[10px] tracking-widest text-mute uppercase">
                      {song.album}
                    </p>
                  </div>
                  {isPlaying && (
                    <div className="eq flex h-4 items-end gap-[3px] pr-1 text-accent" aria-hidden>
                      <span className="h-full" />
                      <span className="h-full" />
                      <span className="h-full" />
                    </div>
                  )}
                </button>
              </Reveal>
            );
          })}
        </div>

        <div className="mt-20 flex justify-center">
          <button onClick={onBack} className="group flex cursor-pointer items-center gap-3 rounded-full border border-edge bg-card px-8 py-4 text-sm font-medium text-mute transition hover:border-accent/40 hover:text-ink active:scale-95">
            <ArrowLeftIcon width={18} height={18} className="transition group-hover:-translate-x-1" />
            Back to Treehouse
          </button>
        </div>
      </main>

      <footer className="border-t border-edge/20 py-8 text-center">
        <p className="font-mono text-[10px] tracking-[0.2em] text-mute uppercase">made by versus</p>
      </footer>
    </div>
  );
}
