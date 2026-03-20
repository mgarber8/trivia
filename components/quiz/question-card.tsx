"use client";

import { useState, useCallback } from "react";
import { cn } from "@/lib/utils";
import type { Question, MultipleChoiceQuestion, NumericBonusQuestion } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Check, X, Globe, FlaskConical, Film, Music, Dumbbell, ScrollText } from "lucide-react";

interface QuestionCardProps {
  question: Question;
  questionNumber: number;
  totalQuestions: number;
  isAnswered: boolean;
  selectedAnswer: number | string | null;
  onSubmit: (answer: number | string) => void;
  showFeedback: boolean;
}

const categoryIcons: Record<string, React.ReactNode> = {
  Geography: <Globe className="w-4 h-4" />,
  Science: <FlaskConical className="w-4 h-4" />,
  "Movies/TV": <Film className="w-4 h-4" />,
  Music: <Music className="w-4 h-4" />,
  Sports: <Dumbbell className="w-4 h-4" />,
  History: <ScrollText className="w-4 h-4" />,
};

export function QuestionCard({
  question,
  questionNumber,
  totalQuestions,
  isAnswered,
  selectedAnswer,
  onSubmit,
  showFeedback,
}: QuestionCardProps) {
  const [numericInput, setNumericInput] = useState("");

  const handleMultipleChoiceSelect = useCallback(
    (index: number) => {
      if (isAnswered) return;
      onSubmit(index);
    },
    [isAnswered, onSubmit]
  );

  const handleNumericSubmit = useCallback(() => {
    if (isAnswered || !numericInput.trim()) return;
    const value = parseFloat(numericInput);
    if (!isNaN(value)) {
      onSubmit(value);
    }
  }, [isAnswered, numericInput, onSubmit]);

  const isMultipleChoice = question.type === "multiple-choice";
  const mcQuestion = question as MultipleChoiceQuestion;
  const numericQuestion = question as NumericBonusQuestion;

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
      {/* Progress and Category */}
      <div className="flex items-center justify-between">
        <Badge variant="secondary" className="gap-1.5">
          {categoryIcons[question.category]}
          {question.category}
        </Badge>
        <span className="text-sm text-muted-foreground">
          Question {questionNumber} of {totalQuestions}
        </span>
      </div>

      {/* Progress Bar */}
      <div className="h-1 bg-secondary rounded-full overflow-hidden">
        <div
          className="h-full bg-primary transition-all duration-300"
          style={{ width: `${(questionNumber / totalQuestions) * 100}%` }}
        />
      </div>

      {/* Question Text */}
      <div className="py-4">
        <h2 className="text-xl font-semibold leading-relaxed text-balance">
          {question.questionText}
        </h2>
        {question.type === "numeric" && (
          <p className="text-sm text-muted-foreground mt-2">
            Bonus Question - Enter a numeric answer
          </p>
        )}
      </div>

      {/* Answer Options */}
      {isMultipleChoice ? (
        <div className="space-y-3">
          {mcQuestion.options.map((option, index) => {
            const isSelected = selectedAnswer === index;
            const isCorrect = index === mcQuestion.correctAnswerIndex;
            const showCorrect = showFeedback && isCorrect;
            const showIncorrect = showFeedback && isSelected && !isCorrect;

            return (
              <Button
                key={index}
                variant="outline"
                className={cn(
                  "w-full h-auto min-h-14 p-4 justify-start text-left whitespace-normal",
                  "transition-all duration-200",
                  !isAnswered && "hover:border-primary hover:bg-primary/5",
                  isSelected && !showFeedback && "border-primary bg-primary/10",
                  showCorrect && "border-green-500 bg-green-500/10 text-green-400",
                  showIncorrect && "border-destructive bg-destructive/10 text-destructive"
                )}
                onClick={() => handleMultipleChoiceSelect(index)}
                disabled={isAnswered}
              >
                <div className="flex items-center gap-3 w-full">
                  <div
                    className={cn(
                      "w-8 h-8 rounded-lg flex items-center justify-center shrink-0 text-sm font-medium",
                      "bg-secondary",
                      showCorrect && "bg-green-500 text-green-950",
                      showIncorrect && "bg-destructive text-destructive-foreground"
                    )}
                  >
                    {showCorrect ? (
                      <Check className="w-5 h-5" />
                    ) : showIncorrect ? (
                      <X className="w-5 h-5" />
                    ) : (
                      String.fromCharCode(65 + index)
                    )}
                  </div>
                  <span className="flex-1">{option}</span>
                </div>
              </Button>
            );
          })}
        </div>
      ) : (
        <Card className="border-primary/30 bg-primary/5">
          <CardContent className="p-4 space-y-4">
            <div className="flex items-center gap-3">
              <Input
                type="number"
                placeholder="Enter your answer"
                value={numericInput}
                onChange={(e) => setNumericInput(e.target.value)}
                disabled={isAnswered}
                className="text-xl h-14 text-center font-mono bg-input"
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    handleNumericSubmit();
                  }
                }}
              />
            </div>
            {!isAnswered && (
              <Button
                className="w-full h-12"
                onClick={handleNumericSubmit}
                disabled={!numericInput.trim()}
              >
                Submit Answer
              </Button>
            )}
            {showFeedback && (
              <div
                className={cn(
                  "p-3 rounded-lg text-center",
                  selectedAnswer === numericQuestion.correctAnswer
                    ? "bg-green-500/10 text-green-400"
                    : "bg-secondary"
                )}
              >
                <p className="text-sm text-muted-foreground">Correct Answer</p>
                <p className="text-2xl font-bold font-mono">
                  {numericQuestion.correctAnswer}
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
