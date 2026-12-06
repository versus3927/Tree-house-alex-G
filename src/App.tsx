import { useEffect, useRef, useState, type ReactNode } from "react";
import { useAudio } from "./audio/useAudio";
import Guestbook from "./components/Guestbook";
import HiddenPlayer, { type HiddenPlayerHandle } from "./components/HiddenPlayer";
import Reveal from "./components/Reveal";
import SongsPage from "./components/SongsPage";
import Timeline from "./components/Timeline";
import TreehouseScene from "./components/TreehouseScene";
import { ArrowUpRight, LeafIcon, PauseIcon, PlayIcon } from "./components/icons";
import { DISCOGRAPHY, GALLERY, QUOTES, SONGS, YT_WATCH } from "./theme";

const SEARCH = "alex g treehouse";
const LISTEN = [
  { name: "YouTube", note: "Official Topic Channel upload", href: YT_WATCH },
  { name: "Spotify", note: "Search for song and albums", href: `https://open.spotify.com/search/${encodeURIComponent(SEARCH)}` },
  { name: "Bandcamp", note: "Browse artist and fan releases", href: `https://bandcamp.com/search?q=${encodeURIComponent(SEARCH)}` },
  { name: "Apple Music", note: "Stream or buy the albums", href: `https://music.apple.com/us/search?term=${encodeURIComponent(SEARCH)}` },
];

type View = "home" | "songs";

function SectionHead({ kicker, title, children }: { kicker: string; title: ReactNode; children?: ReactNode }) {
  return (
    <Reveal className="mb-12 max-w-2xl">
      <p className="flex items-center gap-3 font-mono text-[11px] tracking-[0.16em] text-accent uppercase">
        <LeafIcon width={13} height={13} />
        {kicker}
      </p>
      <h2 className="font-display mt-3 text-4xl leading-[1.05] font-medium tracking-tight sm:text-5xl">{title}</h2>
      {children && <p className="mt-4 text-lg leading-relaxed text-mute">{children}</p>}
    </Reveal>
  );
}

export default function App() {
  const [view, setView] = useState<View>("home");
  const [lamp, setLamp] = useState(true);
  const [currentSongId, setCurrentSongId] = useState(SONGS[0].id);
  const [ytPlaying, setYtPlaying] = useState(false);
  const [ytVolume, setYtVolume] = useState(0.85);
  const audio = useAudio();
  const playerRef = useRef<HiddenPlayerHandle | null>(null);

  useEffect(() => { window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior }); }, [view]);
  useEffect(() => { playerRef.current?.setVolume(ytVolume); }, [ytVolume]);

  const toggleLamp = () => { audio.click(); setLamp((l) => !l); };

  const selectSong = (songId: string) => {
    audio.stop();
    const cur = playerRef.current?.getCurrentSongId();
    if (cur === songId) {
      if (ytPlaying) { playerRef.current?.pause(); setYtPlaying(false); }
      else { playerRef.current?.resume(); setYtPlaying(true); }
      setCurrentSongId(songId);
      return;
    }
    setCurrentSongId(songId);
    setYtPlaying(true);
    playerRef.current?.playSong(songId);
  };

  const toggleTreehouse = () => selectSong(SONGS[0].id);
  const isTreehousePlaying = ytPlaying && currentSongId === SONGS[0].id;

  if (view === "songs") {
    return (
      <>
        <HiddenPlayer ref={playerRef} onPlayingChange={setYtPlaying} />
        <SongsPage currentSongId={currentSongId} playing={ytPlaying} onBack={() => setView("home")} onSelectSong={selectSong} />
      </>
    );
  }

  return (
    <div className="themed grain min-h-screen bg-paper font-sans text-ink theme-pine">
      <HiddenPlayer ref={playerRef} onPlayingChange={setYtPlaying} />
      <div className="dust-layer hidden lg:block" aria-hidden="true" />

      {/* ===== HEADER ===== */}
      <header className="fixed inset-x-0 top-0 z-50 border-b border-edge/40 bg-paper/80 backdrop-blur-xl">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-5">
          <a href="#top" className="flex items-center gap-2.5">
            <svg width="26" height="26" viewBox="0 0 32 32" aria-hidden className="text-accent">
              <path d="M16 3 4 12h4v6h16v-6h4z" fill="currentColor" />
              <rect x="13" y="19" width="6" height="11" rx="1" fill="currentColor" opacity="0.55" />
              <circle cx="16" cy="13.5" r="2" style={{ fill: "var(--paper)" }} />
            </svg>
            <span className="font-hand text-2xl leading-none font-bold">treehouse</span>
            <span className="hidden font-mono text-[11px] tracking-widest text-mute uppercase sm:inline">alex g</span>
          </a>
          <nav className="hidden items-center gap-6 text-sm text-mute lg:flex">
            <a className="transition hover:text-ink" href="#song">The song</a>
            <a className="transition hover:text-ink" href="#gallery">Field notes</a>
            <button onClick={() => setView("songs")} className="cursor-pointer transition hover:text-ink">Songs</button>
            <a className="transition hover:text-ink" href="#disco">Records</a>
            <a className="transition hover:text-ink" href="#guestbook">Guestbook</a>
          </nav>
          <button onClick={toggleTreehouse} className="flex cursor-pointer items-center gap-2 rounded-full bg-accent px-4 py-2 text-[13px] font-bold text-accent-ink shadow-lg shadow-accent/20 transition hover:brightness-110 active:scale-95">
            {isTreehousePlaying ? <PauseIcon width={14} height={14} /> : <PlayIcon width={14} height={14} />}
            {isTreehousePlaying ? "Pause" : "Play"}
          </button>
        </div>
      </header>

      <main>
        {/* ===== HERO ===== */}
        <section id="top" className="relative overflow-hidden">
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#08120d]/65 via-[#08120d]/45 to-[#08120d]" />
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_80%_60%_at_68%_40%,rgba(72,152,91,0.16),transparent)]" />
          <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-5 pt-28 pb-16 lg:grid-cols-[0.85fr_1.15fr] lg:gap-14 lg:pt-32 lg:pb-24">
            <div className="hero-copy">
              <p className="font-mono text-[11px] tracking-[0.18em] text-accent uppercase">A small fan-made listening room</p>
              <h1 className="font-display mt-5 text-[clamp(4.2rem,12vw,8.5rem)] leading-[0.82] font-medium tracking-tight">
                Tree<span className="text-accent italic">house</span>
              </h1>
              <p className="mt-6 max-w-md text-lg leading-relaxed text-mute">
                One early Alex G song, a tree in the dark, and a place to listen for a while.
              </p>
              <button onClick={toggleTreehouse} className="card3d group mt-8 flex w-full max-w-xs cursor-pointer items-center gap-4 rounded-2xl border border-accent/30 bg-accent/10 px-6 py-5 shadow-xl shadow-accent/10 backdrop-blur-md transition hover:border-accent/60 hover:shadow-accent/20 active:scale-[0.98]">
                <span className="flex size-14 shrink-0 items-center justify-center rounded-full bg-accent text-accent-ink shadow-lg shadow-accent/40 transition group-hover:scale-105">
                  {isTreehousePlaying ? <PauseIcon width={24} height={24} /> : <PlayIcon width={24} height={24} className="ml-1" />}
                </span>
                <div className="text-left">
                  <span className="text-lg font-bold">{isTreehousePlaying ? "Pause Treehouse" : "Play Treehouse"}</span>
                  <span className="mt-0.5 block font-mono text-[11px] tracking-widest text-mute uppercase">{isTreehousePlaying ? "Now playing" : "Stream via YouTube"}</span>
                </div>
              </button>
              {ytPlaying && (
                <div className="mt-4 flex max-w-xs items-center gap-3 px-2 text-mute">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden><path d="M11 5 6 9H3v6h3l5 4V5z" /><path d="M15.5 8.5a5 5 0 0 1 0 7" /></svg>
                  <input type="range" min={0} max={1} step={0.01} value={ytVolume} onChange={(e) => setYtVolume(parseFloat(e.target.value))} className="h-1 w-full cursor-pointer accent-accent" aria-label="Volume" />
                </div>
              )}
            </div>
            <div className="hero-art perspective-[1200px]">
              <div className="scene-frame card3d relative overflow-hidden rounded-[2rem] border border-edge/60">
                <div className="aspect-[4/3.4] sm:aspect-[4/3]">
                  <TreehouseScene lamp={lamp} onLamp={toggleLamp} onBell={audio.chime} onRung={audio.pluck} />
                </div>
                <div className="pointer-events-none absolute inset-x-0 bottom-3 z-10 flex justify-center px-3">
                  <p className="font-hand rounded-full bg-black/55 px-4 py-1 text-center text-lg leading-tight text-white backdrop-blur-sm sm:text-xl">move to explore · window for light · ring bell · play ladder</p>
                </div>
              </div>
              <p className="mt-3 text-center font-mono text-[11px] tracking-[0.16em] text-mute/70">an imagined place for the song</p>
            </div>
          </div>
        </section>

        {/* ===== ABOUT ===== */}
        <section id="song" className="mx-auto max-w-7xl scroll-mt-16 px-5 py-24">
          <SectionHead kicker="01 / the song" title={<>A song that feels <span className="text-accent italic">found.</span></>}>
            “Treehouse” first circulated online years before it found a much wider audience. This page is a fan-made scrapbook for that strange little journey.
          </SectionHead>
          <div className="grid gap-6 md:grid-cols-3">
            {[
              { n: "01", t: "A home recording", p: "The rough edges are part of the song: close vocals, a little room around the guitar, and no attempt to polish the feeling away." },
              { n: "02", t: "Passed around", p: "It travelled from fan uploads and old playlists into a much larger audience. People kept bringing their own versions to it." },
              { n: "03", t: "Still intimate", p: "Even after all that, it sounds like it belongs to one person listening with the lights low." },
            ].map((c, i) => (
              <Reveal key={c.n} delay={i * 120}>
                <article className="card3d h-full rounded-3xl border border-edge bg-card/80 p-7 shadow-xl shadow-black/40 backdrop-blur transition hover:-translate-y-1 hover:border-accent/40 hover:shadow-accent/10">
                  <span className="font-display text-5xl font-bold text-accent/60 italic">{c.n}</span>
                  <h3 className="font-display mt-4 text-2xl font-bold">{c.t}</h3>
                  <p className="mt-3 leading-relaxed text-mute">{c.p}</p>
                </article>
              </Reveal>
            ))}
          </div>
          <Reveal className="mt-10 grid gap-px overflow-hidden rounded-3xl border border-edge bg-edge/40 shadow-xl shadow-black/40 sm:grid-cols-4">
            {[
              { big: "2:38", small: "a little under three minutes" },
              { big: "Bedroom", small: "where the song begins" },
              { big: "Two", small: "room for one more" },
              { big: "Late", small: "best heard after dark" },
            ].map((f) => (
              <div key={f.big} className="bg-card p-6">
                <p className="font-display text-4xl font-bold">{f.big}</p>
                <p className="mt-1 font-mono text-[11px] tracking-[0.15em] text-mute uppercase">{f.small}</p>
              </div>
            ))}
          </Reveal>
        </section>

        {/* ===== GALLERY — 3 columns masonry ===== */}
        <section id="gallery" className="scroll-mt-16 py-24">
          <div className="mx-auto max-w-7xl px-5">
            <SectionHead kicker="02 / field notes" title={<>A few things it <span className="text-accent italic">brings to mind.</span></>}>
              Night walks, old rooms, borrowed guitars. Not a history of the song — just a mood board made by a fan.
            </SectionHead>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {GALLERY.map((img, i) => (
                <Reveal key={i} delay={i * 60}>
                  <div className="card3d group overflow-hidden rounded-2xl border border-edge/20 bg-card shadow-xl shadow-black/60 transition hover:border-accent/30 hover:shadow-accent/10">
                    <div className="overflow-hidden">
                      <img src={img.src} alt={img.alt} loading="lazy" className="w-full object-cover transition duration-700 group-hover:scale-105" />
                    </div>
                    <div className="px-5 py-4">
                      <p className="font-hand text-xl text-ink">{img.caption}</p>
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* ===== ATMOSPHERE — treehouse photo ===== */}
        <section id="atmosphere" className="relative scroll-mt-16 section-glow">
          <div className="relative h-[85vh] min-h-[550px] overflow-hidden lg:h-[90vh]">
            <img src="/images/sections/atmosphere-treehouse.jpg" alt="Wooden treehouse among trees" className="photo-drift absolute inset-0 size-full object-cover saturate-[0.72] contrast-[1.05]" loading="lazy" />
            <div className="absolute inset-0 bg-gradient-to-t from-paper via-paper/55 to-paper/5" />
            <div className="absolute inset-0 bg-gradient-to-r from-paper/85 via-paper/30 to-transparent" />
            <div className="absolute inset-y-0 left-0 hidden w-px bg-gradient-to-b from-transparent via-accent/20 to-transparent lg:block" />
            <div className="relative flex h-full items-center px-5 pb-16 lg:px-20">
              <Reveal className="max-w-2xl lg:translate-x-10">
                <p className="font-mono text-[11px] tracking-[0.2em] text-accent uppercase lg:text-xs">a place to pause</p>
                <h2 className="font-display mt-4 text-6xl leading-[0.95] font-medium sm:text-7xl lg:text-8xl">
                  Leave the <br /><span className="text-accent italic">light on.</span>
                </h2>
                <p className="mt-6 max-w-lg text-lg leading-relaxed text-mute lg:text-xl lg:leading-loose">
                  The scene here is imagined: a lamp in the branches, a little noise in the recording, and nowhere you need to be.
                </p>
              </Reveal>
            </div>
          </div>
        </section>

        {/* ===== LYRICS / QUOTES ===== */}
        <section id="lyrics" className="relative scroll-mt-16 overflow-hidden py-24">
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_60%_50%_at_50%_50%,rgba(92,176,112,0.075),transparent)]" />
          <div className="relative mx-auto max-w-4xl px-5">
            <SectionHead kicker="03 / listening notes" title={<>A little <span className="text-accent italic">afterthought.</span></>}>
              Some songs feel like a room you remember better than the place itself.
            </SectionHead>
            <div className="space-y-10">
              {QUOTES.map((q, i) => (
                <Reveal key={i} delay={i * 200}>
                  <blockquote className="card3d rounded-3xl border border-edge bg-card/70 p-8 shadow-xl shadow-black/30 backdrop-blur sm:p-10">
                    <p className="font-display text-2xl leading-snug font-medium italic sm:text-3xl">{q.text}</p>
                    <p className="mt-5 text-sm leading-relaxed text-mute">{q.note}</p>
                  </blockquote>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* ===== DISCOGRAPHY ===== */}
        <section id="disco" className="mx-auto max-w-7xl scroll-mt-16 px-5 py-24">
          <SectionHead kicker="04 / record shelf" title={<>Other rooms in the <span className="text-accent italic">catalogue.</span></>}>
            A short shelf of Alex G records, in release order.
          </SectionHead>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {DISCOGRAPHY.map((d, i) => (
              <Reveal key={d.name} delay={i * 70}>
                <div className="card3d group flex items-center gap-4 rounded-2xl border border-edge bg-card/70 p-5 shadow-lg shadow-black/30 transition hover:border-accent/40 hover:shadow-accent/10">
                  <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-accent/10 font-mono text-sm font-bold text-accent">{d.year}</span>
                  <div>
                    <p className="font-display text-lg font-bold leading-tight">{d.name}</p>
                    <p className="font-mono text-[10px] tracking-widest text-mute uppercase">studio album</p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </section>

        {/* ===== LISTEN ===== */}
        <section id="listen" className="mx-auto max-w-7xl scroll-mt-16 px-5 py-24">
          <SectionHead kicker="05 / listen elsewhere" title={<>Take the song <span className="text-accent italic">with you.</span></>}>
            Find the music through the artist’s official and fan-supported pages.
          </SectionHead>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {LISTEN.map((l, i) => (
              <Reveal key={l.name} delay={i * 100}>
                <a href={l.href} target="_blank" rel="noopener noreferrer" className="card3d group flex h-full flex-col justify-between rounded-3xl border border-edge bg-card/80 p-6 shadow-xl shadow-black/40 backdrop-blur transition hover:-translate-y-1 hover:border-accent/50 hover:shadow-accent/10">
                  <div>
                    <p className="font-display text-3xl font-bold">{l.name}</p>
                    <p className="mt-1 text-sm text-mute">{l.note}</p>
                  </div>
                  <span className="mt-4 flex size-10 shrink-0 items-center justify-center rounded-full bg-accent text-accent-ink shadow-lg shadow-accent/30 transition group-hover:rotate-12 group-hover:scale-110">
                    <ArrowUpRight width={18} height={18} />
                  </span>
                </a>
              </Reveal>
            ))}
          </div>
        </section>

        {/* ===== TIMELINE ===== */}
        <section id="rings" className="mx-auto max-w-7xl scroll-mt-16 px-5 py-24">
          <SectionHead kicker="06 / timeline" title={<>A few dates, <span className="text-accent italic">loosely.</span></>}>
            A fan’s quick orientation to the early recordings and the records that followed.
          </SectionHead>
          <Timeline />
        </section>

        {/* ===== GUESTBOOK ===== */}
        <section id="guestbook" className="mx-auto max-w-7xl scroll-mt-16 px-5 py-24">
          <SectionHead kicker="07 / guestbook" title={<>Leave a note <span className="text-accent italic">on the way out.</span></>}>
            A memory, a recommendation, or just a hello. Keep it kind.
          </SectionHead>
          <Reveal><Guestbook onNail={audio.click} /></Reveal>
        </section>
      </main>

      {/* ===== FOOTER ===== */}
      <footer className="border-t border-edge/30">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-5 py-14 text-sm text-mute md:flex-row md:items-center">
          <div>
            <p className="font-hand text-3xl text-ink">Thanks for stopping by.</p>
            <p className="mt-2 text-mute/80">The lamp will be on next time.</p>
          </div>
          <p className="max-w-md leading-relaxed md:text-right">
            An unofficial fan project. Ambient sounds are made in your browser; music streams via YouTube. Not affiliated with Alex G or Domino.
          </p>
        </div>
        <div className="border-t border-edge/20 py-4 text-center">
          <p className="font-mono text-[10px] tracking-[0.3em] text-mute/40 uppercase">made by versus</p>
        </div>
      </footer>
    </div>
  );
}
