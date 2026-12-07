"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Check, ImagePlus, Loader2, RotateCcw, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { MarkdownRenderer } from "@/components/markdown-renderer";
import { QuestionFigure } from "@/components/question-figure";
import { QuestionTextRenderer } from "@/components/question-text-renderer";
import { Textarea } from "@/components/ui/textarea";
import { useLanguage } from "@/contexts/LanguageContext";
import { useTimeZone } from "@/contexts/TimeZoneContext";
import { apiClient } from "@/lib/api-client";
import { formatDateTime } from "@/lib/date-time";
import { frontendLogger } from "@/lib/frontend-logger";
import { parseImageFragments } from "@/lib/image-fragments";
import { processImageFile } from "@/lib/image-utils";
import { STUDENT_REVIEW_COUNT } from "@/lib/review-schedule";
import type { StudentAnswerQuestion, StudentSubmission } from "@/types/api";

interface StudentAnswerWorkspaceProps {
    kind: "review" | "exam";
    questions: StudentAnswerQuestion[];
    examPaperId?: string;
    initialSubmission?: StudentSubmission | null;
    onSubmissionUpdate?: (submission: StudentSubmission) => void;
    resultTitle?: string;
}

interface DraftAnswer {
    text: string;
    image: string | null;
    processing: boolean;
}

function hasAnswer(answer?: DraftAnswer) {
    return Boolean(answer?.text.trim() || answer?.image);
}

export function StudentAnswerWorkspace({ kind, questions, examPaperId, initialSubmission = null, onSubmissionUpdate, resultTitle }: StudentAnswerWorkspaceProps) {
    const { t } = useLanguage();
    const { timeZone } = useTimeZone();
    const [drafts, setDrafts] = useState<Record<string, DraftAnswer>>({});
    const [storedSubmission, setSubmission] = useState<StudentSubmission | null>(() => initialSubmission);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [retrying, setRetrying] = useState(false);
    const submission = storedSubmission && (
        kind === "exam" || questions.length === 0
        || questions.some((question) => storedSubmission.answers.some((answer) => answer.errorItemId === question.id))
    ) ? storedSubmission : null;
    const canAnswer = kind === "exam" || !submission;
    const answersComplete = questions.length > 0 && questions.every((question) => hasAnswer(drafts[question.id]));
    const resultByQuestion = useMemo(() => new Map(
        (submission?.answers ?? []).map((answer) => [answer.errorItemId || answer.examQuestionId || "", answer]),
    ), [submission]);
    const pollingSubmissionId = submission?.id;
    const pollingStatus = submission?.status;
    const pollingRetryAt = submission?.nextGradingRetryAt;

    useEffect(() => {
        if (!initialSubmission) return;
        // eslint-disable-next-line react-hooks/set-state-in-effect -- 页面刷新或重新展开详情时同步服务端最新批改状态。
        setSubmission(initialSubmission);
    }, [initialSubmission]);

    useEffect(() => {
        if (!storedSubmission || submission) return;
        // eslint-disable-next-line react-hooks/set-state-in-effect -- 到期题批次改变后清除上一批提交，避免旧题再次到期时恢复旧答案。
        setSubmission(null);
    }, [storedSubmission, submission]);

    const loadSubmission = useCallback(async (submissionId: string) => {
        try {
            const result = await apiClient.get<StudentSubmission>(`/api/student-submissions/${submissionId}`);
            setSubmission((current) => current?.id === submissionId ? result : current);
            onSubmissionUpdate?.(result);
        } catch (loadError) {
            frontendLogger.error("[StudentAnswer]", "Failed to load submission", { loadError });
        }
    }, [onSubmissionUpdate]);

    useEffect(() => {
        // 复习详情由页面显式传入；只有试卷自动恢复最近一次提交。
        if (kind !== "exam" || !examPaperId) return;
        let cancelled = false;
        const query = new URLSearchParams({ kind, examPaperId });
        void apiClient.get<StudentSubmission | null>(`/api/student-submissions?${query}`)
            .then((result) => {
                if (!cancelled) setSubmission((current) => current ?? result);
            })
            .catch((loadError: unknown) => {
                frontendLogger.error("[StudentAnswer]", "Failed to load submission", { loadError });
            });
        return () => { cancelled = true; };
    }, [examPaperId, kind]);

    useEffect(() => {
        if (!pollingSubmissionId || (pollingStatus !== "grading" && !pollingRetryAt)) return;
        const interval = pollingStatus === "grading" ? 2500 : 15_000;
        let cancelled = false;
        let timer: number;
        const poll = async () => {
            await loadSubmission(pollingSubmissionId);
            if (!cancelled) timer = window.setTimeout(() => void poll(), interval);
        };
        timer = window.setTimeout(() => void poll(), interval);
        return () => {
            cancelled = true;
            window.clearTimeout(timer);
        };
    }, [loadSubmission, pollingSubmissionId, pollingStatus, pollingRetryAt]);

    const updateDraft = (questionId: string, patch: Partial<DraftAnswer>) => {
        setDrafts((current) => ({
            ...current,
            [questionId]: { ...{ text: "", image: null, processing: false }, ...current[questionId], ...patch },
        }));
    };

    const submit = async () => {
        if (!canAnswer || !answersComplete || submitting || Object.values(drafts).some((answer) => answer.processing)) return;
        setSubmitting(true);
        setError(null);
        try {
            const result = await apiClient.post<{ id: string; status: "grading" }>("/api/student-submissions", {
                kind,
                examPaperId,
                answers: questions.map((question) => ({
                    ...(kind === "review" ? { errorItemId: question.id } : { examQuestionId: question.id }),
                    userAnswer: drafts[question.id]?.text.trim() || "",
                    userAnswerImageUrl: drafts[question.id]?.image || undefined,
                })),
            });
            setDrafts({});
            const fresh = await apiClient.get<StudentSubmission>(`/api/student-submissions/${result.id}`);
            setSubmission(fresh);
            onSubmissionUpdate?.(fresh);
        } catch (submitError) {
            frontendLogger.error("[StudentAnswer]", "Failed to submit answers", { submitError });
            setError(t.studentAnswer.submitError);
        } finally {
            setSubmitting(false);
        }
    };

    const retryFailed = async () => {
        if (!submission || retrying) return;
        setRetrying(true);
        setError(null);
        try {
            await apiClient.post(`/api/student-submissions/${submission.id}/retry`, {});
            await loadSubmission(submission.id);
        } catch (retryError) {
            frontendLogger.error("[StudentAnswer]", "Failed to retry grading", { retryError });
            setError(t.studentAnswer.retryError);
        } finally {
            setRetrying(false);
        }
    };

    const scoreDenominator = submission?.gradedCount ?? 0;

    return (
        <div className="space-y-4 pb-6">
            {questions.length === 0 && !submission && <p className="py-12 text-center text-sm text-muted-foreground">{t.studentAnswer.noQuestions}</p>}

            {questions.map((question, index) => {
                const mode = question.mode || "written";
                const draft = drafts[question.id] || { text: "", image: null, processing: false };
                const result = resultByQuestion.get(question.id);
                const fragments = Array.isArray(question.imageFragments)
                    ? question.imageFragments
                    : parseImageFragments(typeof question.imageFragments === "string" ? question.imageFragments : null);
                return (
                    <Card key={question.id} className="rounded-lg">
                        <CardContent className="space-y-4 p-4 sm:p-5">
                            <div className="flex items-start gap-3">
                                <span className="mt-0.5 grid size-7 shrink-0 place-items-center rounded-full bg-muted text-sm font-semibold tabular-nums">{index + 1}</span>
                                <QuestionTextRenderer content={question.questionText} className="min-w-0 flex-1 text-base" />
                            </div>
                            {kind === "review" && canAnswer && question.reviewStage !== undefined && (
                                <p className="text-xs text-muted-foreground">
                                    {t.review.studentProgress.replace("{count}", String(question.reviewStage)).replace("{total}", String(STUDENT_REVIEW_COUNT))}
                                </p>
                            )}

                            {(question.figureSvg || fragments.length > 0) && (
                                <QuestionFigure svg={question.figureSvg} images={fragments} scale={question.figureScale} align={question.figureAlign} />
                            )}
                            {canAnswer && mode !== "written" && (
                                <div role="radiogroup" aria-label={t.studentAnswer.selectOption} className="grid gap-2 sm:grid-cols-2">
                                    {(question.options || []).map((option) => {
                                        const selected = draft.text === option.value;
                                        return (
                                            <button
                                                key={option.value}
                                                type="button"
                                                role="radio"
                                                aria-checked={selected}
                                                onClick={() => updateDraft(question.id, { text: option.value })}
                                                className={`min-h-11 rounded-md border px-3 py-2 text-left text-sm transition-colors ${selected ? "border-primary bg-primary/10 text-foreground" : "bg-background hover:bg-muted/60"}`}
                                            >
                                                <span className="mr-2 inline-grid size-5 place-items-center rounded-full border text-xs font-semibold">{selected ? <Check className="size-3.5" /> : option.value}</span>
                                                {option.label}
                                            </button>
                                        );
                                    })}
                                </div>
                            )}

                            {canAnswer && mode === "written" && (
                                <div className="space-y-3">
                                    <label className="block space-y-2 text-sm font-medium">
                                        <span>{t.studentAnswer.writeAnswer}</span>
                                        <Textarea
                                            value={draft.text}
                                            onChange={(event) => updateDraft(question.id, { text: event.target.value })}
                                            placeholder={t.studentAnswer.answerPlaceholder}
                                            rows={3}
                                            maxLength={10000}
                                        />
                                    </label>
                                    <div className="flex flex-wrap items-center gap-3">
                                        <label className="inline-flex cursor-pointer items-center gap-2 text-sm text-primary hover:underline">
                                            {draft.processing ? <Loader2 className="size-4 animate-spin" /> : <ImagePlus className="size-4" />}
                                            {draft.processing ? t.studentAnswer.processingImage : t.studentAnswer.uploadImage}
                                            <input
                                                className="sr-only"
                                                type="file"
                                                accept="image/*,.heic,.heif"
                                                disabled={draft.processing}
                                                onChange={async (event) => {
                                                    const file = event.currentTarget.files?.[0];
                                                    event.currentTarget.value = "";
                                                    if (!file) return;
                                                    updateDraft(question.id, { processing: true });
                                                    try {
                                                        updateDraft(question.id, { image: await processImageFile(file) });
                                                    } catch (imageError) {
                                                        frontendLogger.error("[StudentAnswer]", "Failed to process answer image", { imageError });
                                                        setError(t.studentAnswer.submitError);
                                                    } finally {
                                                        updateDraft(question.id, { processing: false });
                                                    }
                                                }}
                                            />
                                        </label>
                                        {draft.image && (
                                            <button type="button" className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-destructive" onClick={() => updateDraft(question.id, { image: null })}>
                                                <X className="size-3.5" />{t.studentAnswer.removeImage}
                                            </button>
                                        )}
                                    </div>
                                    {draft.image && <img src={draft.image} alt={t.studentAnswer.answerImage} className="max-h-56 max-w-full rounded border bg-white object-contain" />}
                                </div>
                            )}

                            {result && (
                                <div className="space-y-3 border-t pt-3">
                                    <div className="space-y-2 rounded-md border border-primary/20 bg-primary/5 p-3 text-sm">
                                        <p className="font-medium">{t.studentAnswer.myAnswer}</p>
                                        {result.userAnswer && <QuestionTextRenderer content={result.userAnswer} />}
                                        {result.userAnswerImageUrl && (
                                            <img
                                                src={result.userAnswerImageUrl}
                                                alt={t.studentAnswer.answerImage}
                                                loading="lazy"
                                                className="max-h-72 max-w-full rounded border bg-white object-contain"
                                            />
                                        )}
                                        {!result.userAnswer && !result.userAnswerImageUrl && (
                                            <p className="text-muted-foreground">{t.studentAnswer.noAnswerRecorded}</p>
                                        )}
                                    </div>
                                    <p className={`flex items-center gap-2 text-sm font-semibold ${result.status === "failed" || result.status === "pending" || result.status === "grading" ? "text-muted-foreground" : result.isCorrect ? "text-green-700 dark:text-green-400" : "text-destructive"}`}>
                                        {result.status === "pending" || result.status === "grading"
                                            ? <Loader2 className="size-4 animate-spin" />
                                            : result.status === "graded" && result.isCorrect ? <Check className="size-4" /> : <X className="size-4" />}
                                        {result.status === "pending" || result.status === "grading"
                                            ? t.studentAnswer.grading
                                            : result.status === "failed" ? t.studentAnswer.failed : result.isCorrect ? t.studentAnswer.correct : t.studentAnswer.incorrect}
                                    </p>
                                    {result.reason && (
                                        <div className="text-sm text-muted-foreground">
                                            <p className="font-medium">{t.studentAnswer.reason}：</p>
                                            <MarkdownRenderer content={result.reason} />
                                        </div>
                                    )}
                                    {result.mistakeAnalysis && (
                                        <div className="text-sm">
                                            <p className="font-medium">{t.studentAnswer.mistake}：</p>
                                            <MarkdownRenderer content={result.mistakeAnalysis} />
                                        </div>
                                    )}
                                    {result.status === "graded" && !result.isCorrect && result.answerText && (
                                        <div className="space-y-2 rounded-md bg-muted/50 p-3 text-sm">
                                            <div>
                                                <p className="font-medium">{t.studentAnswer.referenceAnswer}：</p>
                                                <MarkdownRenderer content={result.answerText} />
                                            </div>
                                            {result.analysis && (
                                                <div>
                                                    <p className="font-medium">{t.studentAnswer.analysis}：</p>
                                                    <MarkdownRenderer content={result.analysis} />
                                                </div>
                                            )}
                                        </div>
                                    )}
                                </div>
                            )}
                        </CardContent>
                    </Card>
                );
            })}

            {canAnswer && questions.length > 0 && <div className="space-y-3 border-t pt-4">
                {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
                <Button className="w-full sm:w-auto" onClick={() => void submit()} disabled={!answersComplete || submitting || submission?.status === "grading" || Object.values(drafts).some((answer) => answer.processing)}>
                    {submitting ? <Loader2 className="size-4 animate-spin" /> : <Check className="size-4" />}
                    {submitting ? t.studentAnswer.submitting : t.studentAnswer.submit}
                </Button>
            </div>}

            {submission && (
                <section aria-live="polite" className="space-y-3 border-t pt-4">
                    {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
                    <h2 className="text-base font-semibold">{resultTitle || t.studentAnswer.resultTitle}</h2>
                    <p className="text-sm text-muted-foreground">
                        {t.studentAnswer.gradingProgress.replace("{done}", String(submission.gradedCount)).replace("{total}", String(submission.totalCount))}
                        {submission.gradedCount < submission.totalCount && ` · ${t.studentAnswer.ungradedCount.replace("{count}", String(submission.totalCount - submission.gradedCount))}`}
                    </p>
                    {submission.status === "grading" ? (
                        <div className="flex items-center gap-3 text-sm text-muted-foreground">
                            <Loader2 className="size-4 animate-spin" />
                            <span>{t.studentAnswer.grading}</span>
                        </div>
                    ) : (
                        <div className="flex flex-wrap items-center gap-3 text-sm">
                            {scoreDenominator > 0 && <span className="font-semibold">{submission.status === "completed" ? t.studentAnswer.score : t.studentAnswer.gradedScore}：{submission.correctCount} / {scoreDenominator}</span>}
                            {submission.status === "completed" ? <span className="text-green-700 dark:text-green-400">{t.studentAnswer.completed}</span> : <span className="text-muted-foreground">{t.studentAnswer.incomplete}</span>}
                            {submission.status === "failed" && (
                                <Button variant="outline" size="sm" onClick={() => void retryFailed()} disabled={retrying}>
                                    {retrying ? <Loader2 className="size-4 animate-spin" /> : <RotateCcw className="size-4" />}
                                    {t.studentAnswer.retryGrading}
                                </Button>
                            )}
                        </div>
                    )}
                    {submission.nextGradingRetryAt && (
                        <p className="text-sm text-muted-foreground">
                            {t.studentAnswer.scheduledRetry.replace("{time}", formatDateTime(submission.nextGradingRetryAt, "MM/dd HH:mm", timeZone))}
                        </p>
                    )}
                    {questions.length === 0 && submission.answers.map((answer, index) => (
                        <Card key={answer.id} className="rounded-lg">
                            <CardContent className="space-y-3 p-4">
                                <div className="flex items-start gap-3">
                                    <span className="text-sm font-semibold tabular-nums">{index + 1}.</span>
                                    <QuestionTextRenderer content={answer.questionText} className="min-w-0 flex-1 text-sm" />
                                </div>
                                {(answer.figureSvg || answer.imageFragments) && (
                                    <QuestionFigure svg={answer.figureSvg} images={parseImageFragments(answer.imageFragments)} />
                                )}
                                <div className="space-y-2 rounded-md border border-primary/20 bg-primary/5 p-3 text-sm">
                                    <p className="font-medium">{t.studentAnswer.myAnswer}</p>
                                    {answer.userAnswer && <QuestionTextRenderer content={answer.userAnswer} />}
                                    {answer.userAnswerImageUrl && (
                                        <img src={answer.userAnswerImageUrl} alt={t.studentAnswer.answerImage} loading="lazy" className="max-h-72 max-w-full rounded border bg-white object-contain" />
                                    )}
                                    {!answer.userAnswer && !answer.userAnswerImageUrl && <p className="text-muted-foreground">{t.studentAnswer.noAnswerRecorded}</p>}
                                </div>
                                <p className={`text-sm font-medium ${answer.status === "failed" || answer.status === "pending" || answer.status === "grading" ? "text-muted-foreground" : answer.isCorrect ? "text-green-700 dark:text-green-400" : "text-destructive"}`}>
                                    {answer.status === "pending" || answer.status === "grading"
                                        ? t.studentAnswer.grading
                                        : answer.status === "failed" ? t.studentAnswer.failed : answer.isCorrect ? t.studentAnswer.correct : t.studentAnswer.incorrect}
                                </p>
                                {answer.reason && (
                                    <div className="text-sm text-muted-foreground">
                                        <p className="font-medium">{t.studentAnswer.reason}：</p>
                                        <MarkdownRenderer content={answer.reason} />
                                    </div>
                                )}
                                {answer.mistakeAnalysis && (
                                    <div className="text-sm">
                                        <p className="font-medium">{t.studentAnswer.mistake}：</p>
                                        <MarkdownRenderer content={answer.mistakeAnalysis} />
                                    </div>
                                )}
                                {answer.status === "graded" && answer.answerText && (
                                    <div className="space-y-2 rounded-md bg-muted/50 p-3 text-sm">
                                        <div>
                                            <p className="font-medium">{t.studentAnswer.referenceAnswer}：</p>
                                            <MarkdownRenderer content={answer.answerText} />
                                        </div>
                                        {answer.analysis && (
                                            <div>
                                                <p className="font-medium">{t.studentAnswer.analysis}：</p>
                                                <MarkdownRenderer content={answer.analysis} />
                                            </div>
                                        )}
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    ))}
                </section>
            )}
        </div>
    );
}
