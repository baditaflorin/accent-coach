// A computed voice for the tests: short pulses at the pitch, sent through the
// resonances of a mouth. Nothing is played or recorded.
export type Sound = {
  seconds: number;
  kind: "voice" | "noise" | "silence";
  // F1, F2, F3 in Hz
  formants: number[];
  loudness?: number;
};

const BANDWIDTHS = [60, 90, 150, 200, 250, 300, 350, 400, 450];

export function speak(
  sounds: Sound[],
  pitch: number,
  sampleRate: number,
): Float32Array {
  const total = sounds.reduce((sum, sound) => sum + sound.seconds, 0);
  const samples = new Float32Array(Math.round(total * sampleRate));
  const memory = BANDWIDTHS.map(() => [0, 0]);
  let random = 7;
  const noise = () =>
    (random = (random * 16807) % 2147483647) / 2147483647 - 0.5;
  let index = 0;
  let end = sounds[0].seconds;
  let formants = [...sounds[0].formants];
  let loudness = 0;
  let phase = 0;
  let pulse = 0;

  for (let i = 0; i < samples.length; i += 1) {
    const time = i / sampleRate;
    while (time >= end && index < sounds.length - 1)
      end += sounds[(index += 1)].seconds;
    const sound = sounds[index];
    // The mouth and the loudness glide from one sound to the next.
    formants = formants.map(
      (now, k) => now + (sound.formants[k] - now) / (0.012 * sampleRate),
    );
    const wanted = sound.kind === "silence" ? 0 : (sound.loudness ?? 1);
    loudness += (wanted - loudness) / (0.006 * sampleRate);
    // The pitch falls a little, as at the end of a sentence.
    phase += (pitch * (1.1 - (0.2 * time) / total)) / sampleRate;
    const beat = phase >= 1;
    if (beat) phase -= 1;
    pulse = 0.97 * pulse + (beat && sound.kind === "voice" ? 1 : 0);

    let value = (sound.kind === "noise" ? noise() / 2 : pulse) * loudness;
    BANDWIDTHS.forEach((bandwidth, k) => {
      const frequency = formants[k] ?? formants[2] + 900 * (k - 2);
      const radius = Math.exp((-Math.PI * bandwidth) / sampleRate);
      const a = 2 * radius * Math.cos((2 * Math.PI * frequency) / sampleRate);
      const b = -radius * radius;
      value = (1 - a - b) * value + a * memory[k][0] + b * memory[k][1];
      memory[k] = [value, memory[k][0]];
    });
    samples[i] = value;
  }

  const peak = samples.reduce(
    (max, value) => Math.max(max, Math.abs(value)),
    0,
  );
  return samples.map((value) => (value / peak) * 0.5 + noise() * 0.002);
}
