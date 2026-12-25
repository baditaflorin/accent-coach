import { describe, expect, it } from "vitest";
import { speak } from "../../../test/voice";
import { analyzeFormants, calculateRms } from "./formants";

// Average F1, F2, F3 of American men and women: Hillenbrand et al. (1995).
const MEN = {
  i: [342, 2322, 3000],
  ɛ: [580, 1799, 2605],
  ɑ: [768, 1333, 2522],
  ɔ: [652, 997, 2538],
  u: [378, 997, 2343],
};
const WOMEN = {
  i: [437, 2761, 3372],
  ɛ: [731, 2058, 2979],
  ɑ: [936, 1551, 2815],
  ɔ: [781, 1136, 2824],
  u: [459, 1105, 2735],
};
const median = (values: number[]) =>
  [...values].sort((a, b) => a - b)[Math.floor(values.length / 2)];

describe("calculateRms", () => {
  it("returns root mean square energy", () => {
    expect(calculateRms(new Float32Array([1, -1, 1, -1]))).toBe(1);
  });
});

describe("analyzeFormants", () => {
  it("returns no frames for silence without hanging", () => {
    const samples = new Float32Array(44100 * 2);
    expect(analyzeFormants(samples, 44100)).toEqual([]);
  });

  it("returns no frames for an empty buffer", () => {
    expect(analyzeFormants(new Float32Array(0), 44100)).toEqual([]);
  });

  it("returns immediately instead of looping forever for a zero sample rate", () => {
    const samples = new Float32Array(1000).fill(0.2);
    expect(analyzeFormants(samples, 0)).toEqual([]);
  });

  it("returns immediately instead of looping forever for a negative sample rate", () => {
    const samples = new Float32Array(1000).fill(0.2);
    expect(analyzeFormants(samples, -44100)).toEqual([]);
  });

  it("does not hang for a non-finite sample rate", () => {
    const samples = new Float32Array(1000).fill(0.2);
    expect(analyzeFormants(samples, NaN)).toEqual([]);
    expect(analyzeFormants(samples, Infinity)).toEqual([]);
  });

  it("terminates for a very low but valid sample rate instead of looping forever", () => {
    const samples = new Float32Array(2000).fill(0.2);
    // Below this rate, sampleRate * 0.016 would round to 0 and the analysis
    // loop's offset would never advance without the hopSize clamp.
    expect(() => analyzeFormants(samples, 10)).not.toThrow();
  });

  describe.each([
    { who: "a low voice", vowels: MEN, pitch: 110 },
    { who: "a high voice", vowels: WOMEN, pitch: 210 },
  ])("measures the vowels of $who", ({ vowels, pitch }) => {
    describe.each([44_100, 48_000])("at %i samples a second", (rate) => {
      it.each(Object.entries(vowels))("/%s/", (_, formants) => {
        const samples = speak(
          [{ seconds: 0.4, kind: "voice", formants }],
          pitch,
          rate,
        );
        const frames = analyzeFormants(samples, rate);
        const error = (key: "f1" | "f2" | "pitch", truth: number) =>
          Math.abs(median(frames.map((frame) => frame[key])) / truth - 1);

        expect(frames.length).toBeGreaterThan(20);
        expect(error("f1", formants[0])).toBeLessThan(0.05);
        expect(error("f2", formants[1])).toBeLessThan(0.05);
        expect(error("pitch", pitch)).toBeLessThan(0.05);
      });
    });
  });

  it("leaves out sounds without a voice, like sh", () => {
    const samples = speak(
      [{ seconds: 0.5, kind: "noise", formants: [1800, 2600, 3500] }],
      120,
      48_000,
    );
    expect(calculateRms(samples)).toBeGreaterThan(0.02);
    expect(analyzeFormants(samples, 48_000).length).toBeLessThan(3);
  });
});
