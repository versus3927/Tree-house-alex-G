export type Mode = "pine";

export interface SceneTheme {
  sky: [string, string, string];
  sun: { color: string; x: number; y: number; opacity: number };
  moon: { x: number; y: number; opacity: number };
  stars: number;
  fireflies: number;
  cloud: { color: string; opacity: number };
  hillFar: string;
  pine: string;
  hillNear: string;
  ground: string;
  grass: string;
  trunk: string;
  trunkDark: string;
  wood: string;
  woodDark: string;
  roof: string;
  roofDark: string;
  door: string;
  leaves: [string, string, string];
  leafDark: string;
  glassOff: string;
  glassOn: string;
  glow: number;
  flag: string;
  lights: number;
}

export const SCENE: SceneTheme = {
  sky: ["#111719", "#222521", "#34302a"],
  sun: { color: "#ffd9a0", x: 585, y: 560, opacity: 0 },
  moon: { x: 625, y: 105, opacity: 1 },
  stars: 1,
  fireflies: 0.9,
  cloud: { color: "#394039", opacity: 0.35 },
  hillFar: "#20251f",
  pine: "#181f1b",
  hillNear: "#292d25",
  ground: "#34352b",
  grass: "#252b22",
  trunk: "#594331",
  trunkDark: "#372b22",
  wood: "#76563a",
  woodDark: "#493627",
  roof: "#51463a",
  roofDark: "#372f27",
  door: "#45372d",
  leaves: ["#394437", "#4a523b", "#2c382e"],
  leafDark: "#20291f",
  glassOff: "#3c4036",
  glassOn: "#ffeda8",
  glow: 1,
  flag: "#a8e8b6",
  lights: 1,
};

export const LADDER_NOTES = [60, 62, 64, 67, 69, 72, 74, 76];
export const YT_ID = "I_5lEJjGgto"; // Treehouse
export const YT_WATCH = `https://www.youtube.com/watch?v=${YT_ID}`;

/* Only official / Alex G Topic / Domino uploads */
export const SONGS = [
  { id: "I_5lEJjGgto",  title: "Treehouse",     album: "HIGH / Alex G Topic"        },
  { id: "PElHOpvqRK4",  title: "Blessing",      album: "God Save the Animals"      },
  { id: "JFaMCIVHz2I",  title: "Runner",        album: "God Save the Animals"      },
  { id: "aoR7LrNjpcQ",  title: "Cross the Sea", album: "God Save the Animals"      },
  { id: "louOvBOFPnQ",  title: "Southern Sky",  album: "House of Sugar"            },
  { id: "hQPYS4Bnv30",  title: "Hope",          album: "House of Sugar"            },
  { id: "HcO-NPtj5BI",  title: "Gretel",        album: "House of Sugar"            },
  { id: "lHOXaJlw6QU",  title: "Kicker",        album: "Beach Music"               },
  { id: "sgS49i-ddOo",  title: "Bug",           album: "Beach Music"               },
  { id: "-vxOzwDEXv0",  title: "Proud",         album: "Rocket"                    },
  { id: "nPuxLpVus-k",  title: "Bobby",         album: "Rocket"                    },
  { id: "IF48Wmz6Buk",  title: "Brick",         album: "Rocket"                    },
  { id: "Gp7yEzcxBNk",  title: "Harvey",        album: "DSU"                       },
  { id: "xKpvQRgvVJY",  title: "Forgive",       album: "God Save the Animals / Topic" },
  { id: "M1gHw1gV7-k",  title: "S.D.O.S",       album: "God Save the Animals / Topic" },
];

export const GALLERY = [
  { src: "/images/gallery/treehouse-night.jpg", alt: "A treehouse glowing at night among trees", caption: "A light in the branches" },
  { src: "/images/gallery/treehouse-day.jpg", alt: "A wooden treehouse in sunlit trees", caption: "Somewhere to disappear for an afternoon" },
  { src: "/images/gallery/bedroom-recording.jpg", alt: "A small bedroom recording setup", caption: "The bedroom as a recording studio" },
  { src: "/images/gallery/guitar-close.jpg", alt: "Close-up of guitar strings in warm light", caption: "Strings, wood, a little room noise" },
  { src: "/images/gallery/vinyl-turntable.jpg", alt: "A record player in warm light", caption: "The slow side of listening" },
  { src: "/images/gallery/tree-canopy.jpg", alt: "Looking up through a leafy tree canopy", caption: "Looking up through the leaves" },
];

export const QUOTES = [
  { text: "A closed door, a small exception.", note: "The song makes a private place feel open for a moment." },
  { text: "A quiet song can still feel like a promise.", note: "Somewhere between the last chord and the room going still." },
];

export const DISCOGRAPHY = [
  { name: "Race", year: "2011" },
  { name: "Rules", year: "2012" },
  { name: "Trick", year: "2012" },
  { name: "DSU", year: "2014" },
  { name: "Beach Music", year: "2015" },
  { name: "Rocket", year: "2017" },
  { name: "House of Sugar", year: "2019" },
  { name: "God Save the Animals", year: "2022" },
];
