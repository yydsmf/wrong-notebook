import { getErrorMessage } from "@/lib/error-message";

export const STUDENT_GRADING_RETRY_DELAYS = [10 * 60_000, 30 * 60_000] as const;
export const RETRYABLE_GRADING_ERRORS = ["connection", "timeout", "rate_limit", "service"];

/** 只对暂时性故障自动重试，配置、额度和无效回复仍保留手动入口。 */
export function getStudentGradingErrorCode(error: unknown): string {
    let current = error;
    for (let depth = 0; current && depth < 5; depth++) {
        const message = getErrorMessage(current).toLowerCase();
        if (/ai_connection_failed|connection|network|fetch failed|econnreset|econnrefused|enotfound|eai_again/.test(message)) return "connection";
        if (/timeout|timed out|aborted|\b408\b/.test(message)) return "timeout";
        if (/rate.?limit|too many|\b429\b/.test(message)) return "rate_limit";
        if (/ai_service_unavailable|\b50[0234]\b|overloaded|unavailable/.test(message)) return "service";
        current = current instanceof Error ? current.cause : undefined;
    }
    return "unknown";
}

export function nextStudentGradingRetryAt(retryCount: number, now = new Date()): Date | null {
    const delay = STUDENT_GRADING_RETRY_DELAYS[retryCount];
    return delay === undefined ? null : new Date(now.getTime() + delay);
}
