export type Muscle = "Sinə" | "Çiyin" | "Biceps" | "Triceps" | "Kürək" | "Ayaq" | "Qarın" | "Ön qol" | "Kardio" | "Dartınma";
export type Source = "free-exercise-db" | "repdb";

export interface Exercise {
  id: string;
  name: string;
  group: Muscle;
  target: string;
  secondary: string[];
  equipment: string;
  frames: [string, string];
  source: Source;
  instructions: string[];
  mistakes: string[];
}

export interface PlanItem { uid?: string; exId: string; sets: number; reps: string; section: "main" | "abs"; ss?: string; /* superset tag */ }
export interface Template { id: string; name: string; items: PlanItem[]; }
export interface ProgramDay { name: string; items: PlanItem[]; }
export interface Program { id: string; name: string; days: ProgramDay[]; }
export type WorkoutId = "mon" | "wed" | "fri";
export interface DayPlan {
  id: string;                    // session id: "mon", or "mon~2" for the 2nd time in a week
  base: WorkoutId | "extra";     // which workout this session repeats
  weekday: number; // 0 = Monday
  label: string;
  name: string;
  focus: string;
  groups: Muscle[];
  items: PlanItem[];
}

export type Effort = 1 | 2 | 3; // easy, normal, hard
export interface SetEntry { w: number | null; r: number | null; done: boolean; e?: Effort; /* how the set felt, when rated */ }
export interface Log { detail?: SetEntry[]; done: boolean; weight: number | null; reps: number | null; at?: number; from?: number; /* when the first set was finished */ sets?: number; /* planned sets at the time it was done */ }
export type Goal = "muscle" | "strength" | "fat" | "fit";
export type Level = 1 | 2 | 3;
export interface Prefs { name: string; theme: "dark" | "light"; animate: boolean; restSeconds: number; autoRest: boolean; restSound: boolean; keepAwake: boolean; lastBackup?: number; intro?: boolean; /* the welcome guide was finished or skipped */ goal?: Goal; level?: Level; weekGoal?: number; /* workouts per week, when it differs from the program */ gym?: Gym; }
/** The weights the person's gym really has. What is missing here uses the usual sizes. */
export interface Gym { plates?: number[]; /* plate sizes */ bells?: number[]; /* dumbbells, kg each */ stack?: number; /* machine step */ steps?: Record<string, number>; /* machine step of one exercise */ }
/** Time off that must not break the streak. Without `to` it lasts until the next workout. */
export interface Pause { why: "sick" | "trip" | "other"; to: string | null; }
export interface BodyEntry { weight?: number; chest?: number; waist?: number; arm?: number; thigh?: number; }
/** User-built weekly program: weekday ("0"–"6") -> day title. The exercises live in AppState.custom["c<weekday>"]. */
export interface MyProgram { name: string; days: Record<string, string>; }
export interface AppState {
  logs: Record<string, Record<string, Log>>; // weekKey -> "day:exercise" -> Log
  weights: Record<string, number>;           // last/default weight per exercise
  custom: Record<string, PlanItem[]>;        // user-added exercises per day id
  restBy: Record<string, number>;            // per-exercise rest seconds
  mainSS: Record<string, Record<string, string>>; // main-program superset tags: dayId -> item index -> tag
  templates: Record<string, Template>;       // saved extra-workout templates
  programs: Record<string, Program>;         // the person's own multi-day programs
  body: Record<string, BodyEntry>;           // ISO date -> measurements
  schedule: Record<string, WorkoutId>;       // weekday (0 = Monday) -> workout
  notes: Record<string, string>;             // personal note per exercise
  favs: string[];                            // favourite exercise ids
  goals: Record<string, number>;             // target weight per exercise
  swaps: Record<string, Record<string, string>>; // weekKey -> "day:item" -> exercise done instead, that week only
  program: MyProgram | null;                 // user-built program; replaces the default schedule while it has exercises
  pauses: Record<string, Pause>;             // first day (ISO) -> time off
  prefs: Prefs;
}
export type Page = "dashboard" | "workout" | "builder" | "gallery" | "library" | "programs" | "progress" | "settings";
