// @vitest-environment node
import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { PrismaClient } from "@prisma/client";
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
    prisma: undefined as PrismaClient | undefined,
    grade: vi.fn(), quota: vi.fn(), user: vi.fn(),
}));
vi.mock("@/lib/prisma", () => ({ get prisma() { return mocks.prisma; } }));
vi.mock("@/lib/ai", () => ({ getAIService: () => ({ gradeAnswer: mocks.grade }) }));
vi.mock("@/lib/ai-quota", () => ({ consumeAiQuota: mocks.quota }));
vi.mock("@/lib/current-user", () => ({ getCurrentUser: mocks.user }));
vi.mock("@/lib/logger", () => ({ createLogger: () => ({ error: vi.fn(), info: vi.fn() }) }));

import { runDueStudentGradingRetries, startStudentSubmissionGrading } from "@/lib/student-answers";
import { POST as RETRY } from "@/app/api/student-submissions/[id]/retry/route";

let database: PrismaClient;
let directory: string;
const now = new Date("2026-12-06T01:00:00Z");
const correct = { correct: true, reason: "回答正确" };
const connectionError = () => new Error("AI_CONNECTION_FAILED", { cause: new Error("Connection error.") });

beforeAll(() => {
    directory = mkdtempSync(join(tmpdir(), "student-grading-test-"));
    const url = `file:${join(directory, "test.db")}`;
    execFileSync(process.execPath, [resolve("node_modules/prisma/build/index.js"), "migrate", "deploy"], {
        env: { ...process.env, DATABASE_URL: url, RUST_LOG: "trace" }, stdio: "pipe",
    });
    database = new PrismaClient({ datasources: { db: { url } } });
    mocks.prisma = database;
}, 120000);

beforeEach(async () => {
    vi.resetAllMocks();
    await database.user.deleteMany();
    await database.user.create({ data: { id: "student", email: "grading@example.test", password: "test-only", role: "user" } });
    mocks.user.mockResolvedValue({ id: "student", role: "user" });
    mocks.quota.mockResolvedValue(null);
    mocks.grade.mockResolvedValue(correct);
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(now);
});
afterEach(() => vi.useRealTimers());
afterAll(async () => {
    await database?.$disconnect();
    if (directory) rmSync(directory, { recursive: true, force: true });
});

async function createSubmission(count = 12) {
    return database.studentSubmission.create({ data: {
        userId: "student", kind: "review", totalCount: count,
        answers: { create: Array.from({ length: count }, (_, index) => ({
            questionText: `题目 ${index}`, answerText: "2", userAnswer: String(index), createdAt: now,
            ...(index === 0 ? { userAnswerImageUrl: "data:image/png;base64,YQ==" } : {}),
        })) },
    } });
}
const read = (id: string) => database.studentSubmission.findUniqueOrThrow({ where: { id }, include: { answers: true } });
const retry = (id: string) => RETRY(new Request(`http://localhost/api/student-submissions/${id}/retry`, { method: "POST" }), { params: Promise.resolve({ id }) });

describe("学生批改持久化重试（真实 SQLite）", () => {
    it("12 题只成功 4 题时，依次等待 10 分钟、30 分钟，只补批其余 8 题", async () => {
        const submission = await createSubmission();
        mocks.grade.mockImplementation(async ({ userAnswer }: { userAnswer: string }) => {
            if (Number(userAnswer) >= 4) throw connectionError();
            return correct;
        });
        await startStudentSubmissionGrading(submission.id);
        expect(await read(submission.id)).toMatchObject({
            status: "failed", totalCount: 12, gradedCount: 4, correctCount: 4,
            gradingRetryCount: 0, nextGradingRetryAt: new Date(now.getTime() + 10 * 60_000),
        });
        expect(mocks.grade).toHaveBeenCalledTimes(12);

        vi.setSystemTime(now.getTime() + 10 * 60_000 - 1);
        await runDueStudentGradingRetries();
        expect(mocks.grade).toHaveBeenCalledTimes(12);
        vi.setSystemTime(now.getTime() + 10 * 60_000);
        await runDueStudentGradingRetries();
        await startStudentSubmissionGrading(submission.id);
        expect(mocks.grade).toHaveBeenCalledTimes(20);
        expect(await read(submission.id)).toMatchObject({
            status: "failed", gradedCount: 4, correctCount: 4, gradingRetryCount: 1,
            nextGradingRetryAt: new Date(now.getTime() + 40 * 60_000),
        });

        vi.setSystemTime(now.getTime() + 40 * 60_000 - 1);
        await runDueStudentGradingRetries();
        expect(mocks.grade).toHaveBeenCalledTimes(20);
        mocks.grade.mockResolvedValue(correct);
        vi.setSystemTime(now.getTime() + 40 * 60_000);
        await runDueStudentGradingRetries();
        await startStudentSubmissionGrading(submission.id);
        const completed = await read(submission.id);
        expect(completed).toMatchObject({ status: "completed", gradedCount: 12, correctCount: 12, gradingRetryCount: 2, nextGradingRetryAt: null });
        expect(mocks.grade).toHaveBeenCalledTimes(28);
        expect(completed.answers.every((answer) => answer.status === "graded" && answer.createdAt.getTime() === now.getTime())).toBe(true);
        expect(await database.studentSubmission.count()).toBe(1);
    });

    it("两次自动重试仍失败后停止，手动重试原批次仍可恢复且保留手写答案", async () => {
        const submission = await createSubmission(1);
        mocks.grade.mockRejectedValue(connectionError());
        await startStudentSubmissionGrading(submission.id);
        for (const minutes of [10, 40]) {
            vi.setSystemTime(now.getTime() + minutes * 60_000);
            await runDueStudentGradingRetries();
            await startStudentSubmissionGrading(submission.id);
        }
        expect(await read(submission.id)).toMatchObject({ status: "failed", gradingRetryCount: 2, nextGradingRetryAt: null });
        vi.setSystemTime(now.getTime() + 24 * 60 * 60_000);
        await runDueStudentGradingRetries();
        expect(mocks.grade).toHaveBeenCalledTimes(3);

        mocks.grade.mockResolvedValue(correct);
        expect((await retry(submission.id)).status).toBe(200);
        await startStudentSubmissionGrading(submission.id);
        expect(await read(submission.id)).toMatchObject({ status: "completed", correctCount: 1, answers: [expect.objectContaining({ userAnswer: "0", userAnswerImageUrl: "data:image/png;base64,YQ==" })] });
        expect(mocks.grade).toHaveBeenLastCalledWith(expect.objectContaining({ userAnswerImage: { mimeType: "image/png", base64: "YQ==" } }));
    });

    it("额度或认证问题不安排自动重试，不会判成答错", async () => {
        const submission = await createSubmission(2);
        mocks.quota.mockResolvedValueOnce({ status: 429 });
        mocks.grade.mockRejectedValue(new Error("AI_AUTH_ERROR"));
        await startStudentSubmissionGrading(submission.id);
        const result = await read(submission.id);
        expect(result).toMatchObject({ status: "failed", gradedCount: 0, correctCount: 0, nextGradingRetryAt: null });
        expect(result.answers.every((answer) => answer.isCorrect === null)).toBe(true);
    });

    it("启动扫描能恢复中断任务，重复手动请求不会重复批改或计分", async () => {
        const submission = await createSubmission(1);
        await database.studentAnswer.updateMany({ where: { submissionId: submission.id }, data: { status: "grading" } });
        let release!: (value: typeof correct) => void;
        mocks.grade.mockImplementation(() => new Promise((resolve_) => { release = resolve_; }));
        await runDueStudentGradingRetries();
        await vi.waitFor(() => expect(mocks.grade).toHaveBeenCalledTimes(1));
        expect((await retry(submission.id)).status).toBe(200);
        expect((await retry(submission.id)).status).toBe(200);
        release(correct);
        await startStudentSubmissionGrading(submission.id);
        expect(mocks.grade).toHaveBeenCalledTimes(1);
        expect(await read(submission.id)).toMatchObject({ status: "completed", gradedCount: 1, correctCount: 1 });
    });

    it("重试接口拒绝操作其他用户的提交", async () => {
        const submission = await createSubmission(1);
        mocks.user.mockResolvedValue({ id: "someone-else", role: "user" });
        expect((await retry(submission.id)).status).toBe(404);
        expect(mocks.grade).not.toHaveBeenCalled();
    });
});
