import { getAIService } from "@/lib/ai";
import { createLogger } from "@/lib/logger";
import { consumeAiQuota } from "@/lib/ai-quota";
import { getErrorMessage } from "@/lib/error-message";
import { prisma } from "@/lib/prisma";
import { getStudentGradingErrorCode, nextStudentGradingRetryAt, RETRYABLE_GRADING_ERRORS } from "@/lib/student-grading-retry";

const logger = createLogger("student-answers");
const gradingState = globalThis as typeof globalThis & {
    studentGradingTasks?: Map<string, Promise<void>>;
    studentGradingTimer?: ReturnType<typeof setInterval>;
};
const activeSubmissions = gradingState.studentGradingTasks ??= new Map<string, Promise<void>>();

export type StudentAnswerMode = "choice" | "boolean" | "written";

export function getStudentAnswerOptions(questionText: string): { mode: StudentAnswerMode; options: { value: string; label: string }[] } {
    if (/判断题|判断下列|正确的打[√✓]|错误的打[×✗]|对的打[√✓]/.test(questionText)) {
        return { mode: "boolean", options: [{ value: "正确", label: "正确" }, { value: "错误", label: "错误" }] };
    }

    const options: { value: string; label: string }[] = [];
    const optionPattern = /(?:^|\n)\s*(?:\(([A-H])\)|([A-H])[.、．)])\s*([^\n]+)/g;
    for (const match of questionText.matchAll(optionPattern)) {
        const value = match[1] || match[2];
        options.push({ value, label: `${value}. ${match[3].trim()}` });
    }
    return options.length >= 2 ? { mode: "choice", options } : { mode: "written", options: [] };
}

export function startStudentSubmissionGrading(submissionId: string): Promise<void> {
    const active = activeSubmissions.get(submissionId);
    if (active) return active;
    const task = gradeStudentSubmission(submissionId)
        .catch((error: unknown) => logger.error({ submissionId, error: getErrorMessage(error) }, "学生批改任务收尾失败"))
        .finally(() => activeSubmissions.delete(submissionId));
    activeSubmissions.set(submissionId, task);
    return task;
}

async function gradeStudentSubmission(submissionId: string): Promise<void> {
    try {
        const submission = await prisma.studentSubmission.findUnique({
            where: { id: submissionId },
            include: { user: { select: { id: true, role: true } }, answers: { orderBy: { createdAt: "asc" } } },
        });
        if (!submission || submission.status !== "grading") return;

        await prisma.studentAnswer.updateMany({
            where: { submissionId, status: "grading" },
            data: { status: "pending" },
        });
        const pending = submission.answers.filter((answer) => answer.status === "pending" || answer.status === "grading");

        for (const answer of pending) {
            await prisma.studentAnswer.update({ where: { id: answer.id }, data: { status: "grading" } });
            const limited = await consumeAiQuota(submission.user, "grade");
            if (limited) {
                await prisma.studentAnswer.update({ where: { id: answer.id }, data: { status: "failed", gradingErrorCode: "quota" } });
                continue;
            }

            try {
                const imageMatch = answer.userAnswerImageUrl?.match(/^data:(image\/(?:png|jpe?g|webp|gif));base64,([\s\S]+)$/i);
                const result = await getAIService().gradeAnswer({
                    questionText: answer.questionText,
                    answerText: answer.answerText,
                    analysis: answer.analysis,
                    userAnswer: answer.userAnswer || "",
                    userAnswerImage: imageMatch ? { mimeType: imageMatch[1], base64: imageMatch[2] } : undefined,
                });
                await prisma.$transaction(async (tx) => {
                    const saved = await tx.studentAnswer.updateMany({
                        where: { id: answer.id, status: "grading" },
                        data: {
                            status: "graded",
                            gradingErrorCode: null,
                            isCorrect: result.correct,
                            reason: result.reason,
                            mistakeAnalysis: result.correct ? null : result.mistakeAnalysis || result.reason,
                        },
                    });
                    if (saved.count === 0) return;
                    await tx.studentSubmission.update({
                        where: { id: submissionId },
                        data: {
                            gradedCount: { increment: 1 },
                            correctCount: result.correct ? { increment: 1 } : undefined,
                        },
                    });
                });
            } catch (error) {
                const gradingErrorCode = getStudentGradingErrorCode(error);
                logger.error({ submissionId, answerId: answer.id, gradingErrorCode, error: getErrorMessage(error) }, "学生答案判分失败");
                await prisma.studentAnswer.updateMany({ where: { id: answer.id, status: "grading" }, data: { status: "failed", gradingErrorCode } });
            }
        }

        const [gradedCount, correctCount, retryableCount] = await Promise.all([
            prisma.studentAnswer.count({ where: { submissionId, status: "graded" } }),
            prisma.studentAnswer.count({ where: { submissionId, status: "graded", isCorrect: true } }),
            prisma.studentAnswer.count({ where: { submissionId, status: "failed", gradingErrorCode: { in: RETRYABLE_GRADING_ERRORS } } }),
        ]);
        await prisma.studentSubmission.update({
            where: { id: submissionId },
            data: {
                gradedCount,
                correctCount,
                status: gradedCount === submission.totalCount ? "completed" : "failed",
                nextGradingRetryAt: retryableCount > 0 ? nextStudentGradingRetryAt(submission.gradingRetryCount) : null,
                completedAt: new Date(),
            },
        });
    } catch (error) {
        logger.error({ submissionId, error: getErrorMessage(error) }, "学生提交判分任务异常");
        await prisma.studentAnswer.updateMany({
            where: { submissionId, status: { in: ["pending", "grading"] } },
            data: { status: "failed", gradingErrorCode: "unknown" },
        }).catch((updateError: unknown) => {
            logger.error({ submissionId, error: updateError }, "无法标记未完成的学生答案");
        });
        await prisma.studentSubmission.updateMany({ where: { id: submissionId, status: "grading" }, data: { status: "failed", nextGradingRetryAt: null } });
    }
}

/** 重启时恢复中断批次；自动补批使用数据库条件更新领取，避免与手动重试重复执行。 */
export async function runDueStudentGradingRetries(now = new Date()): Promise<void> {
    const submissions = await prisma.studentSubmission.findMany({
        where: { OR: [{ status: "grading" }, { status: "failed", nextGradingRetryAt: { lte: now } }] },
        select: { id: true, status: true, gradingRetryCount: true },
        orderBy: { createdAt: "asc" },
    });
    for (const submission of submissions) {
        if (activeSubmissions.has(submission.id)) continue;
        if (submission.status === "failed") {
            const claimed = await prisma.$transaction(async (tx) => {
                const updated = await tx.studentSubmission.updateMany({
                    where: { id: submission.id, status: "failed", nextGradingRetryAt: { lte: now }, gradingRetryCount: { equals: submission.gradingRetryCount, lt: 2 } },
                    data: { status: "grading", nextGradingRetryAt: null, completedAt: null, gradingRetryCount: { increment: 1 } },
                });
                if (updated.count === 0) return false;
                await tx.studentAnswer.updateMany({
                    where: { submissionId: submission.id, status: "failed", gradingErrorCode: { in: RETRYABLE_GRADING_ERRORS } },
                    data: { status: "pending", gradingErrorCode: null },
                });
                return true;
            });
            if (!claimed) continue;
        }
        void startStudentSubmissionGrading(submission.id);
    }
}

export function startStudentGradingScheduler(): void {
    if (gradingState.studentGradingTimer) return;
    let checking = false;
    const tick = async () => {
        if (checking) return;
        checking = true;
        try {
            await runDueStudentGradingRetries();
        } catch (error) {
            logger.error({ error: getErrorMessage(error) }, "检查学生批改重试失败");
        } finally {
            checking = false;
        }
    };
    gradingState.studentGradingTimer = setInterval(() => void tick(), 60_000);
    gradingState.studentGradingTimer.unref?.();
    void tick();
}
