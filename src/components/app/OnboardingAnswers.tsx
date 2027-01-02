"use client";

import { createContext, useContext, useState, type ReactNode } from "react";

function useAnswersState() {
  const [username, setUsername] = useState("");
  const [photo, setPhoto] = useState("");
  const [genres, setGenres] = useState<string[]>([]);
  const [watching, setWatching] = useState<string[]>([]);
  return {
    username,
    setUsername,
    photo,
    setPhoto,
    genres,
    setGenres,
    watching,
    setWatching,
  };
}

const Answers = createContext<ReturnType<typeof useAnswersState> | null>(null);

/** Keeps answers while moving between onboarding steps. */
export function OnboardingAnswersProvider({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <Answers.Provider value={useAnswersState()}>{children}</Answers.Provider>
  );
}

export function useOnboardingAnswers() {
  const value = useContext(Answers);
  if (!value) throw new Error("OnboardingAnswersProvider is missing");
  return value;
}
