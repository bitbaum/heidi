/**
 * The open synthetic voices the course audio files are rendered with, and
 * who to credit for each.
 *
 * WHY FILES AT ALL. Read-aloud used the device's own voices, so whether a
 * learner heard a line depended on their phone: many have no French or
 * Italian voice, quality varies from one to the next, and none has Swiss
 * German or Romansh. A line rendered once on our side with an open voice
 * sounds the same on every device (`scripts/media/build-audio.ts`); the
 * device's voice stays as the fallback for a line with no file.
 *
 * WHAT MAY BE LISTED. A voice whose model AND training data allow commercial
 * use: CC0, CC BY or MIT, read on the voice's own model card and its
 * dataset's page. Never a non-commercial licence (Meta's MMS-TTS is
 * CC BY-NC 4.0; Piper's `pavoque` voice is trained on CC BY-NC-SA data), and
 * never a voice trained on cloned or synthetic speech of unclear origin.
 *
 * IN `config/` because which voice reads which course is a fact about THIS
 * deployment, like its photographs (`photos.ts`), and is replaced wholesale
 * with it (`variety/leak.test.ts`). The Impressum renders the credits from
 * this list, so a voice cannot be used without being credited.
 *
 * WHAT A VOICE MAY READ is not decided here: `voice/read-aloud.ts` decides it
 * from the pack, so a course whose line no voice can say (Zurich German) only
 * ever has its Standard German meaning rendered, never the dialect line.
 */
export type VoiceLicence = "CC0 1.0" | "CC BY 4.0" | "MIT";

/** One dataset a voice learned from: its own, or the base model's it was finetuned from. */
export type VoiceData = { name: string; url: string; licence: VoiceLicence; licenceUrl: string; by?: string };

export type FileVoice = {
  /** The model's file name in rhasspy/piper-voices, without `.onnx`: what the build script loads. */
  id: string;
  /** What a learner is told is speaking. */
  name: string;
  /** The language the voice speaks, as a BCP-47 tag. Not the course's. */
  lang: string;
  /** Where the model and its card are. */
  model: string;
  modelLicence: VoiceLicence;
  /** The voice's own recordings, then the base model's, when it was finetuned from one. */
  data: readonly VoiceData[];
};

const PIPER = "https://huggingface.co/rhasspy/piper-voices/tree/main";
const CC0 = "https://creativecommons.org/publicdomain/zero/1.0/";
const CC_BY = "https://creativecommons.org/licenses/by/4.0/";

/**
 * Hi-Fi TTS (OpenSLR 109, CC BY 4.0): LibriVox reader 92's English, which
 * the medium French and Italian voices were finetuned from (their model cards).
 */
const HIFI_TTS: VoiceData = { name: "Hi-Fi TTS (reader 92)", url: "https://www.openslr.org/109/", licence: "CC BY 4.0", licenceUrl: CC_BY };

export const VOICES = {
  thorsten: {
    id: "de_DE-thorsten-medium",
    name: "Thorsten",
    lang: "de-DE",
    model: `${PIPER}/de/de_DE/thorsten/medium`,
    modelLicence: "MIT",
    data: [
      { name: "Thorsten-Voice", by: "Thorsten Müller", url: "https://github.com/thorstenMueller/Thorsten-Voice", licence: "CC0 1.0", licenceUrl: CC0 },
    ],
  },
  siwis: {
    id: "fr_FR-siwis-medium",
    name: "SIWIS",
    lang: "fr-FR",
    model: `${PIPER}/fr/fr_FR/siwis/medium`,
    modelLicence: "MIT",
    data: [
      {
        name: "SIWIS French Speech Synthesis Database",
        by: "Honnet, Lazaridis, Garner, Yamagishi",
        url: "https://datashare.ed.ac.uk/handle/10283/2353",
        licence: "CC BY 4.0",
        licenceUrl: CC_BY,
      },
      HIFI_TTS,
    ],
  },
  paola: {
    id: "it_IT-paola-medium",
    name: "Paola",
    lang: "it-IT",
    model: `${PIPER}/it/it_IT/paola/medium`,
    modelLicence: "MIT",
    data: [{ name: "OHF-Voice voice-datasets", by: "Open Home Foundation", url: "https://github.com/OHF-Voice/voice-datasets", licence: "CC0 1.0", licenceUrl: CC0 }, HIFI_TTS],
  },
} as const satisfies Record<string, FileVoice>;

export type VoiceId = keyof typeof VOICES;

/**
 * Which voice renders each course's files. A course not listed has none, and
 * its lines are read by the device's voice as before: Romansh (no open voice
 * exists) and any course still waiting for one.
 *
 * Zurich German is listed for its MEANINGS: `readAloud` hands this voice the
 * Standard German meaning of a line, never the dialect line.
 */
export const COURSE_VOICES: Readonly<Record<string, VoiceId>> = {
  "gsw-zh": "thorsten",
  "de-ch": "thorsten",
  "fr-ch": "siwis",
  "it-ch": "paola",
};

/**
 * How much of a course's audio is kept IN THE REPOSITORY, where not all of
 * it. A course not listed has every line it plays rendered.
 *
 * Zurich German keeps the meanings of its first guided path only. Its 1,132
 * meanings would be about 14 MB more than the three courses whose own lines
 * are rendered (about 15 MB at 32 kbit/s), and they are its least needed
 * files: a German voice is the one a device most often has, and the dialect
 * lines themselves are never synthesised. The full set is rendered with
 * `build-audio.ts --full --out <dir>` and put in the bucket
 * (`upload-audio.mjs`), served from NEXT_PUBLIC_AUDIO_BASE.
 */
export const COURSE_AUDIO_SCOPE: Readonly<Record<string, "first-path">> = {
  "gsw-zh": "first-path",
};

/** The voice a course's audio files are rendered with, or null. */
export function fileVoiceOf(course: string): FileVoice | null {
  const id = COURSE_VOICES[course];
  return id ? VOICES[id] : null;
}

/** Every voice in use, each once: what the Impressum credits. */
export const VOICES_IN_USE: readonly FileVoice[] = [...new Set(Object.values(COURSE_VOICES))].map((id) => VOICES[id]);
