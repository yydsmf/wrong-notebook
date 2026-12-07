import { describe, expect, it } from "vitest";
import { getStudentGradingErrorCode, nextStudentGradingRetryAt } from "@/lib/student-grading-retry";

describe("学生批改重试规则", () => {
    it.each([
        ["AI_CONNECTION_FAILED", "connection"], ["ECONNRESET", "connection"],
        ["AI_TIMEOUT_ERROR", "timeout"], ["429 Too Many Requests", "rate_limit"],
        ["AI_SERVICE_UNAVAILABLE", "service"], ["503", "service"],
        ["AI_AUTH_ERROR", "unknown"], ["AI_QUOTA_EXCEEDED", "unknown"],
        ["AI_RESPONSE_ERROR", "unknown"],
    ])("%s 分类为 %s", (message, code) => {
        expect(getStudentGradingErrorCode(new Error(message))).toBe(code);
    });
    it("识别被提供商包装后的原始限流原因", () => {
        expect(getStudentGradingErrorCode(new Error("AI_QUOTA_EXCEEDED", { cause: new Error("429 Too Many Requests") }))).toBe("rate_limit");
    });
    it("分别在本次失败后 10 分钟、30 分钟重试，达到两次后停止", () => {
        const now = new Date("2026-12-06T01:00:00Z");
        expect(nextStudentGradingRetryAt(0, now)).toEqual(new Date("2026-12-06T01:10:00Z"));
        expect(nextStudentGradingRetryAt(1, now)).toEqual(new Date("2026-12-06T01:30:00Z"));
        expect(nextStudentGradingRetryAt(2, now)).toBeNull();
    });
});
