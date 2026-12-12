import { useEffect, useMemo, useState } from "react";
import FeedbackPanel from "../components/FeedbackPanel";
import QuestionCard from "../components/QuestionCard";
import RoundHeader from "../components/RoundHeader";
import RoundResults, { type RoundResultItem } from "../components/RoundResults";
import { useConfirm } from "../components/ConfirmDialog";
import { applyDailyResult, buildDailyQuiz, dateKey, type DailyQuestion } from "@flaggo/core/utils/dailyChallenge";
import { updateReviewState } from "@flaggo/core/utils/spacedRepetition";
import { answerDetailForWrapper, answerLabelForWrapper } from "@flaggo/core/game/answerLabel";
import { awardBadges, evaluateBadges } from "@flaggo/core/game/badges";
import { trackEvent } from "../lib/analytics";
import { earnedBadgeResults } from "../lib/badges";
import { useAppBack } from "../navigation/useAppBack";
import { useGame } from "../state/GameProvider";
import { useMastered } from "../state/MasteredProvider";

export default function DailyChallengeScreen() {
  const goBack = useAppBack("/");
  const confirm = useConfirm();
  const { countries, progress, setProgress } = useGame();
  const mastered = useMastered();
  const today = dateKey();
  const questions = useMemo(() => buildDailyQuiz(today, countries), [countries, today]);
  const [index, setIndex] = useState(0);
  const [currentProgress, setCurrentProgress] = useState(progress);
  const [correct, setCorrect] = useState(0);
  const [feedback, setFeedback] = useState<{ ok: boolean; question: DailyQuestion; selectedLabel?: string } | null>(null);
  const [complete, setComplete] = useState(false);
  const [items, setItems] = useState<RoundResultItem[]>([]);
  const [earnedBadgeIds, setEarnedBadgeIds] = useState<string[]>([]);
  const question = questions[index];

  useEffect(() => {
    trackEvent("daily_start", { date: today });
  }, [today]);

  function answer(ok: boolean, selectedLabel?: string) {
    if (!question || feedback) return;
    const next = updateReviewState(question.country.code, question.topic, ok, currentProgress);
    const withXp = { ...next, xp: next.xp + (ok ? 10 : 0) };
    mastered.note(currentProgress, withXp, question.country.code, question.topic, ok ? 10 : 0);
    setCurrentProgress(withXp);
    setProgress(withXp);
    setCorrect((value) => value + (ok ? 1 : 0));
    setItems((value) => [...value, {
      label: question.country.name,
      correct: ok,
      chosen: ok ? undefined : selectedLabel,
      answer: answerLabelForWrapper(question),
      countryCode: question.country.code,
      countryName: question.country.name,
      flagUrl: question.country.flagUrl,
      context: [question.country.subregion, question.country.capital ? `Capital: ${question.country.capital}` : ""].filter(Boolean).join(" · ")
    }]);
    setFeedback({ ok, question, selectedLabel });
  }

  async function finish() {
    const result = { score: correct, total: questions.length };
    let next = applyDailyResult(currentProgress, today, result);
    const newIds = evaluateBadges(next, countries, { kind: "daily", score: result.score, total: result.total });
    if (newIds.length) next = awardBadges(next, newIds);
    setEarnedBadgeIds(newIds);
    setCurrentProgress(next);
    setProgress(next);
    setComplete(true);
    trackEvent("daily_complete", { date: today, score: result.score, streak: next.daily.streak });
  }

  function continueNext() {
    setFeedback(null);
    mastered.release(() => {
      if (index >= questions.length - 1) void finish();
      else setIndex((value) => value + 1);
    });
  }

  async function closeRound() {
    if (items.length > 0 && !complete) {
      const ok = await confirm({
        title: "End this round?",
        body: "Answered questions are already counted.",
        confirmLabel: "End round",
        destructive: true
      });
      if (!ok) return;
    }
    mastered.release(goBack);
  }

  if (complete) {
    return (
      <RoundResults
        score={correct}
        total={questions.length}
        items={items}
        streak={currentProgress.daily.streak}
        caption={`+${correct * 10} XP · streak ${currentProgress.daily.streak}`}
        earnedBadges={earnedBadgeResults(earnedBadgeIds)}
        actions={[
          { label: "Done", variant: "primary", icon: "today", onPress: goBack }
        ]}
      />
    );
  }

  if (!question) return <main className="grid min-h-screen place-items-center p-5"><button onClick={goBack} className="btn-primary">Go back</button></main>;

  return (
    <main className="round-screen">
      <RoundHeader
        exitLabel="Exit daily challenge"
        onExit={() => void closeRound()}
        index={index}
        total={questions.length}
        status={`${index + 1}/${questions.length}`}
      />
      <section key={question.id} className="animate-fade-in flex flex-1 flex-col">
        <QuestionCard question={question.question} disabled={Boolean(feedback)} selectedLabel={feedback?.selectedLabel} onAnswer={answer} />
      </section>
      {feedback && (
        <FeedbackPanel
          correct={feedback.ok}
          country={feedback.question.country}
          xp={feedback.ok ? 10 : 0}
          answerLabel={answerLabelForWrapper(feedback.question)}
          answerDetail={answerDetailForWrapper(feedback.question)}
          selectedLabel={feedback.selectedLabel}
          revealCorrectFlag={feedback.question.question.type === "pick-flag"}
          onContinue={continueNext}
        />
      )}
    </main>
  );
}
