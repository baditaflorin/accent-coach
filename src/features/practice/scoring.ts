import { HOP_SECONDS } from "./audio/formants";
import type {
  AnalysisResult,
  FormantFrame,
  PhonemeScore,
  PracticeSentence,
  ReferencePhoneme,
} from "./types";

export function scoreRecording(
  sentence: PracticeSentence,
  frames: FormantFrame[],
  duration: number,
): AnalysisResult {
  const stretches = findStretches(frames, sentence.stretches);
  const size = voiceSize(frames);
  const phonemes = sentence.phonemes.map((phoneme) =>
    scorePhoneme(resizeTarget(phoneme, size), stretches[phoneme.stretch] ?? []),
  );
  const scored = phonemes.filter((item) => Number.isFinite(item.score));
  const overallScore = Math.round(
    scored.reduce((sum, item) => sum + item.score, 0) /
      Math.max(scored.length, 1),
  );

  return {
    sentenceId: sentence.id,
    createdAt: new Date().toISOString(),
    duration,
    overallScore,
    frames,
    phonemes,
  };
}

// Cuts the recording into the voiced stretches the sentence must have, so that
// pauses, a slow or a fast voice do not move the vowels. Of all ways to cut it,
// takes the one where the fewest frames are on the wrong side of a cut.
export function findStretches(
  frames: FormantFrame[],
  count: number,
): FormantFrame[][] {
  if (frames.length < count) return [];
  const at = (frame: FormantFrame) =>
    Math.round((frame.time - frames[0].time) / HOP_SECONDS);
  const total = at(frames[frames.length - 1]) + 1;
  const voiced = new Array<boolean>(total).fill(false);
  frames.forEach((frame) => (voiced[at(frame)] = true));

  // Even parts have voice, odd parts lie between them.
  const parts = 2 * count - 1;
  let cost = Array.from({ length: parts }, (_, p) => (p === 0 ? 0 : Infinity));
  const stayed: boolean[][] = [];
  for (let i = 0; i < total; i += 1) {
    const previous = cost;
    stayed.push(previous.map((c, p) => p === 0 || c <= previous[p - 1]));
    cost = previous.map(
      (c, p) =>
        (stayed[i][p] ? c : previous[p - 1]) +
        (voiced[i] === (p % 2 === 0) ? 0 : 1),
    );
  }
  const partOf = new Array<number>(total);
  for (let i = total - 1, p = parts - 1; i >= 0; i -= 1) {
    partOf[i] = p;
    if (!stayed[i][p]) p -= 1;
  }
  return Array.from({ length: count }, (_, n) =>
    frames.filter((frame) => partOf[at(frame)] === 2 * n),
  );
}

// The targets are men's averages. In Hillenbrand et al. (1995) the same vowels of
// women lie about 17 percent higher, because the mouth and throat are shorter.
// The pitch tells which of the two a voice is nearer to.
function voiceSize(frames: FormantFrame[]): number {
  const pitch = median(frames.map((frame) => frame.pitch)) ?? 0;
  return 1 + 0.17 * Math.min(1, Math.max(0, (pitch - 150) / 40));
}

function resizeTarget(
  phoneme: ReferencePhoneme,
  size: number,
): ReferencePhoneme {
  if (!phoneme.target) return phoneme;
  const { f1, f2, tolerance } = phoneme.target;
  const target = {
    f1: Math.round(f1 * size),
    f2: Math.round(f2 * size),
    tolerance: Math.round(tolerance * size),
  };
  return { ...phoneme, target };
}

function scorePhoneme(
  phoneme: ReferencePhoneme,
  stretch: FormantFrame[],
): PhonemeScore {
  if (!phoneme.target) {
    return { phoneme, score: 100, status: "good", feedback: phoneme.cue };
  }

  const usable = stretch.slice(
    Math.floor(phoneme.start * stretch.length),
    Math.ceil(phoneme.end * stretch.length),
  );
  const userF1 = median(usable.map((frame) => frame.f1));
  const userF2 = median(usable.map((frame) => frame.f2));

  if (!userF1 || !userF2) {
    return {
      phoneme,
      score: 0,
      status: "drill",
      feedback:
        "I could not isolate a voiced vowel there. Try holding that sound a little more clearly.",
    };
  }

  const deltaF1 = Math.round(userF1 - phoneme.target.f1);
  const deltaF2 = Math.round(userF2 - phoneme.target.f2);
  const distance = Math.hypot(deltaF1, deltaF2);
  const score = Math.max(
    0,
    Math.round(100 - (distance / phoneme.target.tolerance) * 55),
  );
  const status = score >= 82 ? "good" : score >= 62 ? "watch" : "drill";

  return {
    phoneme,
    userF1: Math.round(userF1),
    userF2: Math.round(userF2),
    score,
    deltaF1,
    deltaF2,
    status,
    feedback: makeFeedback(phoneme, deltaF1, deltaF2, status),
  };
}

function median(values: number[]): number | undefined {
  return [...values].sort((a, b) => a - b)[Math.floor(values.length / 2)];
}

function makeFeedback(
  phoneme: ReferencePhoneme,
  deltaF1: number,
  deltaF2: number,
  status: PhonemeScore["status"],
): string {
  if (status === "good")
    return `Nice: /${phoneme.ipa}/ is landing close to the reference. ${phoneme.cue}`;

  const f1Cue =
    Math.abs(deltaF1) < 90
      ? ""
      : deltaF1 > 0
        ? "raise the tongue or close the jaw slightly"
        : "lower the tongue or open the jaw slightly";
  const f2Cue =
    Math.abs(deltaF2) < 140
      ? ""
      : deltaF2 > 0
        ? "pull the tongue a bit back"
        : "move the tongue more forward";
  const cues = [f1Cue, f2Cue].filter(Boolean).join("; ");

  return `For /${phoneme.ipa}/ in "${phoneme.label}", ${cues || "stabilize the vowel target"}. ${phoneme.cue}`;
}
