export type LanguageCode = "en" | "es" | "it";

export type ReferencePhoneme = {
  id: string;
  label: string;
  ipa: string;
  kind: "vowel" | "consonant";
  // Where the vowel is: in which voiced stretch of the sentence, and which part
  // of that stretch (0 to 1).
  stretch: number;
  start: number;
  end: number;
  target?: {
    f1: number;
    f2: number;
    tolerance: number;
  };
  cue: string;
};

export type PracticeSentence = {
  id: string;
  language: LanguageCode;
  title: string;
  text: string;
  // How many stretches of voice the sentence has. "p", "t", "k", "f", "s" and
  // "sh" have no voice and stand between them.
  stretches: number;
  nativeAccent: string;
  focus: string[];
  phonemes: ReferencePhoneme[];
};

export type FormantFrame = {
  time: number;
  f1: number;
  f2: number;
  rms: number;
  pitch: number;
};

export type PhonemeScore = {
  phoneme: ReferencePhoneme;
  userF1?: number;
  userF2?: number;
  score: number;
  deltaF1?: number;
  deltaF2?: number;
  status: "good" | "watch" | "drill";
  feedback: string;
};

export type AnalysisResult = {
  sentenceId: string;
  createdAt: string;
  duration: number;
  overallScore: number;
  frames: FormantFrame[];
  phonemes: PhonemeScore[];
};
