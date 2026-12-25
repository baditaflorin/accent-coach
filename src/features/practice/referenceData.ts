import type { PracticeSentence } from "./types";

// The two English targets are the averages of 45 American men in Hillenbrand,
// Getty, Clark and Wheeler (1995). The Spanish and Italian ones are typical values.
export const practiceSentences: PracticeSentence[] = [
  {
    id: "en-ship-sheep",
    language: "en",
    title: "Ship / Sheep contrast",
    text: "The sheep is on the ship.",
    stretches: 4, // the · ee · is on the · i
    nativeAccent: "General American English",
    focus: ["i", "ɪ", "ʃ"],
    phonemes: [
      {
        id: "en-sheep-iy",
        label: "sheep",
        ipa: "i",
        kind: "vowel",
        stretch: 1,
        start: 0.2,
        end: 0.8,
        target: { f1: 342, f2: 2322, tolerance: 360 },
        cue: "Keep the tongue high and forward; smile slightly without tensing the jaw.",
      },
      {
        id: "en-ship-ih",
        label: "ship",
        ipa: "ɪ",
        kind: "vowel",
        stretch: 3,
        start: 0.2,
        end: 0.8,
        target: { f1: 427, f2: 2034, tolerance: 330 },
        cue: "Relax from /i/: the tongue is still front, but lower and shorter.",
      },
    ],
  },
  {
    id: "es-pero-perro",
    language: "es",
    title: "Pero / Perro contrast",
    text: "Pero el perro corre rápido.",
    stretches: 4, // ero el · erro · orre rá · ido
    nativeAccent: "Central Spanish",
    focus: ["e", "r", "rr", "a"],
    phonemes: [
      {
        id: "es-pero-e",
        label: "pero",
        ipa: "e",
        kind: "vowel",
        stretch: 0,
        start: 0.05,
        end: 0.2,
        target: { f1: 460, f2: 2050, tolerance: 360 },
        cue: "Use a clean mid-front vowel; avoid sliding toward English /ei/.",
      },
      {
        id: "es-rapido-a",
        label: "rápido",
        ipa: "a",
        kind: "vowel",
        stretch: 2,
        start: 0.8,
        end: 0.95,
        target: { f1: 780, f2: 1350, tolerance: 420 },
        cue: "Open the mouth more than English schwa; keep it short and steady.",
      },
    ],
  },
  {
    id: "it-pesca-pesca",
    language: "it",
    title: "Open and closed E",
    text: "La pesca fresca è perfetta.",
    stretches: 8, // la · e · a · re · a è · er · e · a
    nativeAccent: "Standard Italian",
    focus: ["e", "ɛ", "a"],
    phonemes: [
      {
        id: "it-fresca-e",
        label: "fresca",
        ipa: "e",
        kind: "vowel",
        stretch: 3,
        start: 0.4,
        end: 0.9,
        target: { f1: 430, f2: 2100, tolerance: 360 },
        cue: "Keep /e/ closed and bright, with little diphthong movement.",
      },
      {
        id: "it-etta-epsilon",
        label: "è",
        ipa: "ɛ",
        kind: "vowel",
        stretch: 4,
        start: 0.6,
        end: 0.9,
        target: { f1: 610, f2: 1900, tolerance: 390 },
        cue: "Lower the jaw for open /ɛ/ while keeping the tongue forward.",
      },
    ],
  },
];

export const defaultSentence = practiceSentences[0];
