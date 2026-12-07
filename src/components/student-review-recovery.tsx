"use client";

import { useState } from "react";
import { FileText, Loader2, X } from "lucide-react";
import { StudentAnswerWorkspace } from "@/components/student-answer-workspace";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/contexts/LanguageContext";
import { useTimeZone } from "@/contexts/TimeZoneContext";
import { apiClient } from "@/lib/api-client";
import { formatDateTime } from "@/lib/date-time";
import { frontendLogger } from "@/lib/frontend-logger";
import type { StudentSubmission, StudentSubmissionSummary } from "@/types/api";

interface StudentReviewRecoveryProps {
    submissions: StudentSubmissionSummary[];
    onSubmissionUpdate: (submission: StudentSubmission) => void;
}

export function StudentReviewRecovery({ submissions, onSubmissionUpdate }: StudentReviewRecoveryProps) {
    const { t } = useLanguage();
    const { timeZone } = useTimeZone();
    const [detail, setDetail] = useState<StudentSubmission | null>(null);
    const [loadingId, setLoadingId] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);

    const open = async (id: string) => {
        setLoadingId(id);
        setError(null);
        try {
            setDetail(await apiClient.get<StudentSubmission>(`/api/student-submissions/${id}`));
        } catch (loadError) {
            frontendLogger.error("[Review]", "Failed to load unfinished grading", { loadError });
            setError(t.studentAnswer.loadResultError);
        } finally {
            setLoadingId(null);
        }
    };

    if (submissions.length === 0 && !detail) return null;
    return (
        <section aria-label={t.studentAnswer.unfinishedTitle} className="space-y-4 border-t pt-5">
            {submissions.length > 0 && <h2 className="text-base font-semibold">{t.studentAnswer.unfinishedTitle}</h2>}
            {submissions.map((submission) => (
                <div key={submission.id} className="flex flex-wrap items-center justify-between gap-3 border-b pb-3 text-sm">
                    <div className="min-w-0 space-y-1">
                        <p className="font-medium">{formatDateTime(submission.createdAt, "yyyy/MM/dd HH:mm", timeZone)}</p>
                        <p className="text-muted-foreground">
                            {t.studentAnswer.gradingProgress.replace("{done}", String(submission.gradedCount)).replace("{total}", String(submission.totalCount))}
                            {` · ${t.studentAnswer.ungradedCount.replace("{count}", String(Math.max(0, submission.totalCount - submission.gradedCount)))}`}
                        </p>
                        {submission.nextGradingRetryAt && <p className="text-muted-foreground">{t.studentAnswer.scheduledRetry.replace("{time}", formatDateTime(submission.nextGradingRetryAt, "MM/dd HH:mm", timeZone))}</p>}
                    </div>
                    <Button size="sm" variant="outline" onClick={() => void open(submission.id)} disabled={loadingId !== null}>
                        {loadingId === submission.id ? <Loader2 className="size-4 animate-spin" /> : <FileText className="size-4" />}
                        {t.studentAnswer.viewResult}
                    </Button>
                </div>
            ))}
            {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
            {detail && (
                <div className="space-y-3">
                    <div className="flex items-center justify-between gap-3 text-sm">
                        <span>{formatDateTime(detail.createdAt, "yyyy/MM/dd HH:mm", timeZone)}</span>
                        <Button size="icon" variant="ghost" aria-label={t.studentAnswer.hideResult} title={t.studentAnswer.hideResult} onClick={() => setDetail(null)}><X className="size-4" /></Button>
                    </div>
                    <StudentAnswerWorkspace key={detail.id} kind="review" questions={[]} initialSubmission={detail} onSubmissionUpdate={onSubmissionUpdate} resultTitle={t.studentAnswer.previousResult} />
                </div>
            )}
        </section>
    );
}
