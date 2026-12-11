import type { Href } from "@/types/semantics";

export type Track = {
  name: string;
  artist: string;
  image: Href;
};

export const tracks: readonly Track[] = [
  {
    name: "Zij",
    artist: "Martin Morero",
    image: "https://lastfm-img.freetls.fastly.net/i/u/174s/cae868dff90839470357f5a51a9932be.jpg",
  },
  {
    name: "Breng Mij Terug",
    artist: "Esko",
    image: "https://lastfm-img.freetls.fastly.net/i/u/174s/375708085906d675e0b3ba9a4a415343.jpg",
  },
  {
    name: "Year Of Summer - Acoustic",
    artist: "Niels Geusebroek",
    image: "https://lastfm-img.freetls.fastly.net/i/u/174s/d453c69e5ffb4ee9ce0996f6eeaa1e25.jpg",
  },
  {
    name: "Ik Kijk Soms Naar Jou",
    artist: "Mula",
    image: "https://lastfm-img.freetls.fastly.net/i/u/174s/2a96cbd8b46e442fc41c2b86b821562f.png",
  },
  {
    name: "Valerie (Feat. Amy Winehouse) - Version Revisited",
    artist: "Mark Ronson",
    image: "https://lastfm-img.freetls.fastly.net/i/u/174s/252300e507f7a24ba10d3c10e8a6d9d9.jpg",
  },
  {
    name: "Manon",
    artist: "De Jeugd van Tegenwoordig",
    image: "https://lastfm-img.freetls.fastly.net/i/u/174s/6a6d8a0f6e7efee07a45ae1b46a8e29e.jpg",
  },
  {
    name: "Boten Anna - Radio Edit",
    artist: "Basshunter",
    image: "https://lastfm-img.freetls.fastly.net/i/u/174s/5360df635e93485ea69692581d354578.jpg",
  },
  {
    name: "Zij Aan Zij",
    artist: "The Opposites",
    image: "https://lastfm-img.freetls.fastly.net/i/u/174s/8bdb669784dea6d465d6bf8d2daa90a0.png",
  },
  {
    name: "Beating Heart",
    artist: "Kisaya",
    image: "https://lastfm-img.freetls.fastly.net/i/u/174s/2a96cbd8b46e442fc41c2b86b821562f.png",
  },
  {
    name: "METEN & WEGEN - BASS BOOSTED",
    artist: "Mula",
    image: "https://lastfm-img.freetls.fastly.net/i/u/174s/111264427e7424e54e5c55c140405c01.jpg",
  },
];
