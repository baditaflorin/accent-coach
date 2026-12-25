import { describe, expect, it } from "vitest";
import { speak, type Sound } from "../../test/voice";
import { analyzeFormants } from "./audio/formants";
import { defaultSentence } from "./referenceData";
import { findStretches, scoreRecording } from "./scoring";

const RATE = 44_100;
const MAN = { pitch: 115, size: 1, i: [342, 2322, 3000], ɪ: [427, 2034, 2684] };
const WOMAN = {
  pitch: 210,
  size: 1.17,
  i: [437, 2761, 3372],
  ɪ: [483, 2365, 3053],
};

// "The sheep is on the ship", with the two vowels as asked.
function say(
  who: typeof MAN,
  sheep: "i" | "ɪ",
  ship: "i" | "ɪ",
  { pace = 1, before = 0.5, after = 0.4 } = {},
) {
  const sound = (
    seconds: number,
    kind: Sound["kind"],
    formants: number[],
    loudness = 1,
  ): Sound => ({ seconds: seconds * pace, kind, formants, loudness });
  const size = (formants: number[]) => formants.map((f) => f * who.size);
  const schwa = size([500, 1450, 2500]);
  const sh = sound(0.12, "noise", size([1800, 2600, 3500]), 0.5);
  const p = sound(0.09, "silence", schwa);
  const samples = speak(
    [
      sound(before / pace, "silence", schwa),
      sound(0.07, "voice", schwa, 0.7),
      sh,
      sound(0.14, "voice", who[sheep]),
      p,
      sound(0.13, "voice", who["ɪ"], 0.7),
      sound(0.13, "voice", size([768, 1333, 2522])),
      sound(0.13, "voice", schwa, 0.6),
      sh,
      sound(0.11, "voice", who[ship]),
      p,
      sound(after / pace, "silence", schwa),
    ],
    who.pitch,
    RATE,
  );
  return scoreRecording(
    defaultSentence,
    analyzeFormants(samples, RATE),
    samples.length / RATE,
  ).phonemes.map((phoneme) => phoneme.score);
}

describe("scoreRecording", () => {
  it.each([
    ["a man", MAN],
    ["a woman", WOMAN],
  ])("tells ship from sheep when %s says the sentence", (_, who) => {
    const [sheep, ship] = say(who, "i", "ɪ");
    expect(sheep).toBeGreaterThan(82);
    expect(ship).toBeGreaterThan(82);

    const [shipForSheep, sheepForShip] = say(who, "ɪ", "i");
    expect(shipForSheep).toBeLessThan(62);
    expect(sheepForShip).toBeLessThan(62);
  });

  it.each([
    { pace: 0.75, before: 0.1, after: 1.2 },
    { pace: 1.5, before: 1.5, after: 0.1 },
  ])("finds the vowels with other pauses and pace: %o", (timing) => {
    const [sheep, ship] = say(MAN, "i", "ɪ", timing);
    expect(sheep).toBeGreaterThan(82);
    expect(ship).toBeGreaterThan(82);
  });

  it("gives a clearly wrong vowel a low score", () => {
    const wrong = { ...MAN, i: [768, 1333, 2522], ɪ: [652, 997, 2538] };
    const scores = say(wrong, "i", "ɪ");
    expect(Math.max(...scores)).toBeLessThan(20);
  });

  it("does not guess when nothing was said", () => {
    const result = scoreRecording(defaultSentence, [], 2);
    expect(result.phonemes.map((phoneme) => phoneme.userF1)).toEqual([
      undefined,
      undefined,
    ]);
  });
});

describe("findStretches", () => {
  it("keeps a stretch whole when one frame of it is missing", () => {
    const steps = [0, 1, 2, 6, 7, 9, 10, 15, 16];
    const frames = steps.map((n) => ({
      time: n * 0.016,
      f1: 400,
      f2: 2000,
      rms: 0.1,
      pitch: 120,
    }));
    expect(findStretches(frames, 3).map((part) => part.length)).toEqual([
      3, 4, 2,
    ]);
  });
});
