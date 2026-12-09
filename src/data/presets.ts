import type { PlanItem, Template } from "../types";

const t = (exId: string, sets: number, reps: string, section: PlanItem["section"] = "main"): PlanItem => ({ uid: "p-" + exId, exId, sets, reps, section });

/** Ready-made extra workouts. Read-only; adding one copies its items into "Əlavə məşq". */
export const PRESETS: Template[] = [
  { id: "p-warm", name: "İsinmə (10 dəq)", items: [t("treadwalk", 1, "5 dəq"), t("st_armcircle", 1, "30 san"), t("st_shcircle", 1, "30 san"), t("st_hipcircle", 1, "30 san"), t("st_inchworm", 2, "30 san")] },
  { id: "p-cool", name: "Soyuma və dartınma", items: [t("st_child", 1, "45 san"), t("st_cat", 1, "45 san"), t("st_chestwall", 1, "30 san"), t("st_hipflex", 1, "30 san"), t("st_hamstr", 1, "30 san"), t("st_quad", 1, "30 san")] },
  { id: "p-grip", name: "Ön qol və tutuş", items: [t("wcurlbb", 3, "15"), t("wextbb", 3, "15"), t("farmer", 3, "40 san"), t("platepinch", 2, "30 san")] },
  { id: "p-cardio", name: "Kardio günü", items: [t("bikestat", 1, "15 dəq"), t("elliptical", 1, "15 dəq"), t("ropejump", 3, "2 dəq")] }
];
