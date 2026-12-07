import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/current-user";
import { internalError, notFound, unauthorized } from "@/lib/api-errors";
import { createLogger } from "@/lib/logger";
import { prisma } from "@/lib/prisma";
import { startStudentSubmissionGrading } from "@/lib/student-answers";

const logger = createLogger("api:student-submissions:retry");

export async function POST(_req: Request, { params }: { params: Promise<{ id: string }> }) {
    const user = await getCurrentUser();
    if (!user) return unauthorized();
    const { id } = await params;

    try {
        const submission = await prisma.studentSubmission.findFirst({ where: { id, userId: user.id } });
        if (!submission || submission.status === "completed") return notFound("Unfinished submission not found");
        if (submission.status === "failed") {
            await prisma.$transaction(async (tx) => {
                const claimed = await tx.studentSubmission.updateMany({
                    where: { id, userId: user.id, status: "failed" },
                    data: { status: "grading", completedAt: null, nextGradingRetryAt: null, gradingRetryCount: 0 },
                });
                if (claimed.count === 0) return;
                await tx.studentAnswer.updateMany({
                    where: { submissionId: id, status: { in: ["failed", "pending", "grading"] } },
                    data: { status: "pending", gradingErrorCode: null },
                });
            });
        }
        void startStudentSubmissionGrading(id);
        return NextResponse.json({ success: true });
    } catch (error) {
        logger.error({ error, submissionId: id, userId: user.id }, "Failed to retry student grading");
        return internalError("Failed to retry grading");
    }
}
