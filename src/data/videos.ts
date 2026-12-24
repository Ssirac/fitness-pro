import { ANIMS, LOWER_FIRST, STEADY, TEMPO } from "./anims";

/** lowerFirst is undefined for holds and cardio, which have no lifting tempo. */
export interface Clip { src: string; poster: string; lowerFirst?: boolean; }

/** The 3D animation of an exercise, where one matches it exactly. */
export const videoOf = (exId: string): Clip | undefined => {
  const a = Object.prototype.hasOwnProperty.call(ANIMS, exId) ? ANIMS[exId] : undefined;
  const base = import.meta.env.BASE_URL;
  return a ? { src: `${base}anim/${a}.mp4`, poster: `${base}anim/${a}.jpg`, lowerFirst: STEADY.has(a) ? undefined : LOWER_FIRST.has(a) } : undefined;
};

/** The model files play 0..1.5 s forward and 1.65..3.15 s back. Maps a moment of the paced clip onto them. */
export const modelTime = (t: number, lowerFirst: boolean) => {
  const a = lowerFirst ? TEMPO.down : TEMPO.up, b = lowerFirst ? TEMPO.up : TEMPO.down;
  const s = t % (a + b + 2 * TEMPO.pause);
  if (s < a) return (s / a) * 1.5;
  if (s < a + TEMPO.pause) return 1.55;
  if (s < a + TEMPO.pause + b) return 1.65 + ((s - a - TEMPO.pause) / b) * 1.5;
  return 3.17;
};

/** Which half of the repetition is on screen at `t` seconds: the effort or the return. */
export const phaseAt = (t: number, lowerFirst: boolean): "up" | "down" => {
  const first = (lowerFirst ? TEMPO.down : TEMPO.up) + TEMPO.pause;
  return (t < first) === lowerFirst ? "down" : "up";
};
