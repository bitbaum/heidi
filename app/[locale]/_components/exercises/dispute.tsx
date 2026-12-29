"use client";

import { isPlayable } from "@/lib/domain/play/questions";
import type { PracticeItem } from "@/lib/domain/practice/types";
import { Disagree } from "../review/disagree";
import { useExerciseWords } from "./words";

export function ExerciseDispute({ item, answer }: { item: PracticeItem; answer?: string }) {
  const { disputeT, micT, locale } = useExerciseWords();
  if (item.marking !== "objective" && item.kind !== "translate") return null;
  const written = !isPlayable(item) || item.kind === "article" || item.kind === "form" ? answer : undefined;
  return <Disagree question={item.id} chose={written ? null : answer ?? null} written={written} t={disputeT} micT={micT} locale={locale} />;
}
