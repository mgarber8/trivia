"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/lib/auth-context";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Field, FieldLabel } from "@/components/ui/field";
import { Textarea } from "@/components/ui/textarea";
import {
  Settings,
  Calendar,
  Plus,
  Trash2,
  Save,
  ArrowLeft,
  Globe,
  FlaskConical,
  Film,
  Music,
  Dumbbell,
  ScrollText,
  Hash,
  CheckCircle,
} from "lucide-react";
import { CATEGORIES, type Category, type Question } from "@/lib/types";
import { todaysQuiz, sampleQuestions } from "@/lib/mock-data";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

const categoryIcons: Record<string, React.ReactNode> = {
  Geography: <Globe className="w-4 h-4" />,
  Science: <FlaskConical className="w-4 h-4" />,
  "Movies/TV": <Film className="w-4 h-4" />,
  Music: <Music className="w-4 h-4" />,
  Sports: <Dumbbell className="w-4 h-4" />,
  History: <ScrollText className="w-4 h-4" />,
};

export default function AdminPage() {
  const router = useRouter();
  const { isAuthenticated } = useAuth();
  const [selectedDate, setSelectedDate] = useState(
    new Date().toISOString().split("T")[0]
  );
  const [questions, setQuestions] = useState<Question[]>(todaysQuiz.questions);
  const [bonusCategory, setBonusCategory] = useState<Category>(
    todaysQuiz.bonusCategory
  );

  useEffect(() => {
    if (!isAuthenticated) {
      router.push("/auth");
    }
  }, [isAuthenticated, router]);

  const handleSave = () => {
    // In a real app, this would save to the database
    toast.success("Quiz saved successfully!");
  };

  const handleAddQuestion = (type: "multiple-choice" | "numeric") => {
    const newQuestion: Question =
      type === "multiple-choice"
        ? {
            id: `q-${Date.now()}`,
            type: "multiple-choice",
            category: "Geography",
            questionText: "",
            options: ["", "", "", ""],
            correctAnswerIndex: 0,
            points: 2,
          }
        : {
            id: `q-${Date.now()}`,
            type: "numeric",
            category: bonusCategory,
            questionText: "",
            correctAnswer: 0,
            exactTolerance: 0,
            veryCloseTolerance: 1,
            moderateCloseTolerance: 5,
            points: 4,
          };
    setQuestions([...questions, newQuestion]);
  };

  const handleRemoveQuestion = (index: number) => {
    setQuestions(questions.filter((_, i) => i !== index));
  };

  const handleQuestionChange = (
    index: number,
    field: string,
    value: string | number | string[]
  ) => {
    const updated = [...questions];
    (updated[index] as Record<string, unknown>)[field] = value;
    setQuestions(updated);
  };

  return (
    <main className="min-h-screen bg-background pb-8">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-background/80 backdrop-blur border-b border-border">
        <div className="max-w-4xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link href="/profile">
              <Button variant="ghost" size="icon">
                <ArrowLeft className="w-5 h-5" />
              </Button>
            </Link>
            <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center">
              <Settings className="w-5 h-5 text-primary" />
            </div>
            <span className="font-semibold">Admin Panel</span>
          </div>
          <Button onClick={handleSave}>
            <Save className="w-4 h-4 mr-2" />
            Save Quiz
          </Button>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-4 py-6 space-y-6">
        {/* Date Selector */}
        <Card className="border-border/50">
          <CardContent className="p-4">
            <div className="flex items-center gap-4">
              <Calendar className="w-5 h-5 text-muted-foreground" />
              <div className="flex-1">
                <p className="text-sm font-medium">Quiz Date</p>
                <p className="text-xs text-muted-foreground">
                  Select the date for this quiz
                </p>
              </div>
              <Input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="w-auto"
              />
            </div>
          </CardContent>
        </Card>

        {/* Bonus Category Selector */}
        <Card className="border-border/50">
          <CardContent className="p-4">
            <div className="flex items-center gap-4">
              <Hash className="w-5 h-5 text-muted-foreground" />
              <div className="flex-1">
                <p className="text-sm font-medium">Bonus Question Category</p>
                <p className="text-xs text-muted-foreground">
                  This category will have the numeric bonus question
                </p>
              </div>
              <Select
                value={bonusCategory}
                onValueChange={(v) => setBonusCategory(v as Category)}
              >
                <SelectTrigger className="w-40">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {CATEGORIES.map((cat) => (
                    <SelectItem key={cat} value={cat}>
                      <span className="flex items-center gap-2">
                        {categoryIcons[cat]}
                        {cat}
                      </span>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Questions Editor */}
        <Card className="border-border/50">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-base">Questions</CardTitle>
                <CardDescription>
                  {questions.length} questions configured
                </CardDescription>
              </div>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleAddQuestion("multiple-choice")}
                >
                  <Plus className="w-4 h-4 mr-1" />
                  MC
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleAddQuestion("numeric")}
                >
                  <Plus className="w-4 h-4 mr-1" />
                  Numeric
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="space-y-4">
              {questions.map((question, index) => (
                <Card
                  key={question.id}
                  className={cn(
                    "border-border/50",
                    question.type === "numeric" && "border-primary/30 bg-primary/5"
                  )}
                >
                  <CardContent className="p-4 space-y-4">
                    {/* Question Header */}
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Badge
                          variant={
                            question.type === "numeric" ? "default" : "secondary"
                          }
                        >
                          Q{index + 1}
                        </Badge>
                        <Badge variant="outline" className="gap-1">
                          {categoryIcons[question.category]}
                          {question.category}
                        </Badge>
                        {question.type === "numeric" && (
                          <Badge className="bg-primary/20 text-primary border-0">
                            Bonus
                          </Badge>
                        )}
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-destructive"
                        onClick={() => handleRemoveQuestion(index)}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>

                    {/* Category Select */}
                    <Field>
                      <FieldLabel>Category</FieldLabel>
                      <Select
                        value={question.category}
                        onValueChange={(v) =>
                          handleQuestionChange(index, "category", v)
                        }
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {CATEGORIES.map((cat) => (
                            <SelectItem key={cat} value={cat}>
                              <span className="flex items-center gap-2">
                                {categoryIcons[cat]}
                                {cat}
                              </span>
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </Field>

                    {/* Question Text */}
                    <Field>
                      <FieldLabel>Question</FieldLabel>
                      <Textarea
                        value={question.questionText}
                        onChange={(e) =>
                          handleQuestionChange(index, "questionText", e.target.value)
                        }
                        placeholder="Enter your question..."
                        className="bg-input"
                      />
                    </Field>

                    {/* Multiple Choice Options */}
                    {question.type === "multiple-choice" && (
                      <div className="space-y-2">
                        <FieldLabel>Answer Options</FieldLabel>
                        {(question as typeof question & { options: string[] }).options.map(
                          (option, optIndex) => (
                            <div key={optIndex} className="flex gap-2">
                              <Button
                                type="button"
                                variant={
                                  (
                                    question as typeof question & {
                                      correctAnswerIndex: number;
                                    }
                                  ).correctAnswerIndex === optIndex
                                    ? "default"
                                    : "outline"
                                }
                                size="icon"
                                className="shrink-0"
                                onClick={() =>
                                  handleQuestionChange(
                                    index,
                                    "correctAnswerIndex",
                                    optIndex
                                  )
                                }
                              >
                                {(
                                  question as typeof question & {
                                    correctAnswerIndex: number;
                                  }
                                ).correctAnswerIndex === optIndex ? (
                                  <CheckCircle className="w-4 h-4" />
                                ) : (
                                  String.fromCharCode(65 + optIndex)
                                )}
                              </Button>
                              <Input
                                value={option}
                                onChange={(e) => {
                                  const newOptions = [
                                    ...(
                                      question as typeof question & {
                                        options: string[];
                                      }
                                    ).options,
                                  ];
                                  newOptions[optIndex] = e.target.value;
                                  handleQuestionChange(index, "options", newOptions);
                                }}
                                placeholder={`Option ${String.fromCharCode(
                                  65 + optIndex
                                )}`}
                                className="bg-input"
                              />
                            </div>
                          )
                        )}
                      </div>
                    )}

                    {/* Numeric Answer */}
                    {question.type === "numeric" && (
                      <div className="grid grid-cols-2 gap-4">
                        <Field>
                          <FieldLabel>Correct Answer</FieldLabel>
                          <Input
                            type="number"
                            value={
                              (question as typeof question & { correctAnswer: number })
                                .correctAnswer
                            }
                            onChange={(e) =>
                              handleQuestionChange(
                                index,
                                "correctAnswer",
                                parseFloat(e.target.value) || 0
                              )
                            }
                            className="bg-input"
                          />
                        </Field>
                        <Field>
                          <FieldLabel>Exact Tolerance (4 pts)</FieldLabel>
                          <Input
                            type="number"
                            value={
                              (
                                question as typeof question & {
                                  exactTolerance: number;
                                }
                              ).exactTolerance
                            }
                            onChange={(e) =>
                              handleQuestionChange(
                                index,
                                "exactTolerance",
                                parseFloat(e.target.value) || 0
                              )
                            }
                            className="bg-input"
                          />
                        </Field>
                        <Field>
                          <FieldLabel>Very Close Tolerance (3 pts)</FieldLabel>
                          <Input
                            type="number"
                            value={
                              (
                                question as typeof question & {
                                  veryCloseTolerance: number;
                                }
                              ).veryCloseTolerance
                            }
                            onChange={(e) =>
                              handleQuestionChange(
                                index,
                                "veryCloseTolerance",
                                parseFloat(e.target.value) || 0
                              )
                            }
                            className="bg-input"
                          />
                        </Field>
                        <Field>
                          <FieldLabel>Moderate Tolerance (2 pts)</FieldLabel>
                          <Input
                            type="number"
                            value={
                              (
                                question as typeof question & {
                                  moderateCloseTolerance: number;
                                }
                              ).moderateCloseTolerance
                            }
                            onChange={(e) =>
                              handleQuestionChange(
                                index,
                                "moderateCloseTolerance",
                                parseFloat(e.target.value) || 0
                              )
                            }
                            className="bg-input"
                          />
                        </Field>
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Scoring Info */}
        <Card className="border-border/50 bg-secondary/30">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Scoring Configuration</CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="space-y-2 text-sm text-muted-foreground">
              <p>
                <strong>Multiple Choice:</strong> 2 points per correct answer
              </p>
              <p>
                <strong>Numeric Bonus ("Closest Wins"):</strong>
              </p>
              <ul className="list-disc list-inside pl-4 space-y-1">
                <li>Exact (within exact tolerance): 4 points</li>
                <li>Very close (within very close tolerance): 3 points</li>
                <li>Moderately close (within moderate tolerance): 2 points</li>
                <li>Beyond tolerance: 0 points</li>
              </ul>
              <p className="pt-2">
                <strong>Tiebreaker:</strong> Total response time (faster wins)
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Future Ideas */}
        <Card className="border-border/50 bg-muted/30">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Future Ideas</CardTitle>
            <CardDescription>Product expansion roadmap</CardDescription>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="grid grid-cols-2 gap-2 text-xs text-muted-foreground">
              <span>- Streak bonuses</span>
              <span>- Daily category themes</span>
              <span>- Private trivia groups</span>
              <span>- Invite links</span>
              <span>- Head-to-head mode</span>
              <span>- More badges/achievements</span>
              <span>- Push notifications</span>
              <span>- Sponsored trivia packs</span>
              <span>- Premium mode</span>
              <span>- Anti-cheat protections</span>
            </div>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
