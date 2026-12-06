import { cn } from "../utils/cn";
import Reveal from "./Reveal";

const RINGS = [
  {
    year: "early 2010s",
    title: "Bedroom recordings",
    text: "Home-recorded songs appear online under the name (Sandy) Alex G.",
  },
  {
    year: "2014",
    title: "DSU",
    text: "An early studio album, released on Orchid Tapes.",
  },
  {
    year: "2015",
    title: "Beach Music",
    text: "A fuller studio sound, released through Domino Recording Company.",
  },
  {
    year: "2017",
    title: "Rocket",
    text: "Released on Domino; acoustic songs share space with louder, stranger arrangements.",
  },
  {
    year: "2019",
    title: "House of Sugar",
    text: "The seventh studio album, released by Domino Recording Company.",
  },
  {
    year: "2020",
    title: '“Treehouse” finds new listeners',
    text: "A new wave of listeners discovers the song online, and fan versions keep appearing.",
    hot: true,
  },
  {
    year: "2022",
    title: "God Save the Animals",
    text: "The eighth studio album, released by Domino Recording Company.",
  },
];

export default function Timeline() {
  return (
    <div className="relative">
      <div className="timeline-trunk absolute top-2 bottom-2 left-[15px] w-px md:left-1/2" />
      <ol className="space-y-10 md:space-y-12">
        {RINGS.map((r, i) => (
          <li key={r.year} className={cn("relative pl-12 md:w-1/2 md:pl-0", i % 2 === 0 ? "md:pr-12 md:text-right" : "md:ml-auto md:pl-12")}>
            <span
              className={cn(
                "absolute top-5 left-[7px] size-4 rounded-full border-4 border-paper md:left-auto",
                i % 2 === 0 ? "md:-right-2" : "md:-left-2",
                r.hot ? "bg-accent ring-4 ring-accent/30" : "bg-mute",
              )}
            />
            <Reveal>
              <div className={cn("timeline-entry group", r.hot && "is-hot")}>
                <p className="font-mono text-[11px] tracking-[0.2em] text-accent uppercase">{r.year}</p>
                <h3 className="font-display mt-1 text-2xl font-medium">{r.title}</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-mute">{r.text}</p>
              </div>
            </Reveal>
          </li>
        ))}
      </ol>
    </div>
  );
}
