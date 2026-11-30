import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({ analyze: vi.fn(), save: vi.fn() }));
const user = { id: 'image-owner', email: 'image-owner@example.test' };
vi.mock('next-auth', () => ({ getServerSession: vi.fn(async () => ({ user: { id: 'image-owner', email: 'image-owner@example.test' } })) }));
vi.mock('@/lib/auth', () => ({ authOptions: {} }));
vi.mock('@/lib/current-user', () => ({ getCurrentUser: vi.fn(async () => ({ id: 'image-owner' })) }));
vi.mock('@/lib/prisma', () => ({ prisma: { user: { findUnique: vi.fn(async () => null) } } }));
vi.mock('@/lib/ai', () => ({ getAIService: () => ({ analyzeImage: mocks.analyze }) }));
vi.mock('@/lib/ai-quota', () => ({ consumeAiQuota: vi.fn(async () => null) }));
vi.mock('@/lib/ai/tag-service', () => ({ getNotebookCandidateTags: vi.fn() }));
vi.mock('@/lib/config', () => ({ getAppTimeZone: () => 'Asia/Shanghai' }));
vi.mock('@/lib/logger', () => ({ createLogger: () => ({ info: vi.fn(), debug: vi.fn(), warn: vi.fn(), error: vi.fn() }) }));
vi.mock('@/app/api/error-items/route', () => ({ POST: mocks.save }));

import { POST as analyze } from '@/app/api/analyze/route';
import { POST as retry } from '@/app/api/tasks/[id]/retry/route';
import { finishBackgroundTaskImport, getBackgroundTaskImportResult, getBackgroundTaskRetry, listBackgroundTasks, resetBackgroundTasksForTest, startBackgroundTask } from '@/lib/background-tasks';

const parsed = { questionText: '校园文学社开展问卷调查', answerText: '答案', analysis: '解析', knowledgePoints: [] };
const request = (body: unknown) => new Request('http://localhost/api/analyze', {
    method: 'POST', headers: { 'content-type': 'application/json', cookie: 'test-session' }, body: JSON.stringify(body),
});

beforeEach(() => {
    vi.clearAllMocks();
    resetBackgroundTasksForTest();
    mocks.analyze.mockResolvedValue(parsed);
    mocks.save.mockImplementation(async (req: Request) => {
        const body = await req.clone().json();
        finishBackgroundTaskImport(user.id, body.importTaskId, undefined, 'saved-item');
        return Response.json({ id: 'saved-item' }, { status: 201 });
    });
    vi.stubGlobal('fetch', vi.fn(async (url: string, options: RequestInit) => analyze(new Request(url, options))));
});

afterEach(() => { resetBackgroundTasksForTest(); vi.unstubAllGlobals(); });

describe('图片识别失败后重试保留原图', () => {
    it.each(['image/jpeg', 'image/png', 'image/webp'])('%s 单图失败后从后台重试，保存完整图片地址', async mimeType => {
        const original = `data:${mimeType};base64,QQ==`;
        mocks.analyze.mockRejectedValueOnce(new Error('AI_CONNECTION_FAILED'));
        expect((await analyze(request({ imageBase64: original, autoSave: true }))).status).toBe(500);
        const task = listBackgroundTasks(user.id)[0];
        expect(task).toMatchObject({ status: 'failed', canRetry: true });
        const stored = getBackgroundTaskRetry(user.id, task.id);

        const response = await retry(new Request('http://localhost/api/tasks/retry', { headers: { cookie: 'test-session' } }), { params: Promise.resolve({ id: task.id }) });

        expect(response.status).toBe(200);
        expect(await response.json()).toHaveProperty('importedQuestion.id', 'saved-item');
        const saved = await (mocks.save.mock.calls[0][0] as Request).json();
        expect(saved.originalImageUrl).toBe(original);
        expect(saved).not.toHaveProperty('originalImageUrls');
        expect(stored?.body).toMatchObject({ imageBase64: original, mimeType });
        expect(mocks.analyze.mock.calls[1].slice(0, 2)).toEqual(['QQ==', mimeType]);
        expect(listBackgroundTasks(user.id)[0]).toMatchObject({ status: 'succeeded', canRetry: false });
    });

    it.each(['image/jpeg', 'image/png'])('兼容旧任务的 %s 裸 Base64，自动保存时补齐格式', async mimeType => {
        const task = startBackgroundTask({ userId: user.id, kind: 'analyze', completeOnImport: true,
            retryRequest: { path: '/api/analyze', body: { imageBase64: 'QQ==', mimeType, autoSave: true } } });
        task.fail('AI_TIMEOUT_ERROR');
        const response = await retry(new Request('http://localhost/api/tasks/retry'), { params: Promise.resolve({ id: task.id }) });
        expect(response.status).toBe(200);
        const saved = await (mocks.save.mock.calls[0][0] as Request).json();
        expect(saved.originalImageUrl).toBe(`data:${mimeType};base64,QQ==`);
    });

    it('人工校对的单图失败重试与继续校对均保留原图，不提前保存', async () => {
        const original = 'data:image/png;base64,QQ==';
        mocks.analyze.mockRejectedValueOnce(new Error('AI_CONNECTION_FAILED'));
        expect((await analyze(request({ imageBase64: original, confirmBeforeImport: true }))).status).toBe(500);
        const task = listBackgroundTasks(user.id)[0];
        const response = await retry(new Request('http://localhost/api/tasks/retry'), { params: Promise.resolve({ id: task.id }) });
        expect(response.status).toBe(200);
        expect(await response.json()).toMatchObject({ retryImport: {
            imageBase64: original, confirmBeforeImport: true, parsedData: { ...parsed, importTaskId: task.id },
        } });
        expect(getBackgroundTaskImportResult(user.id, task.id)).toMatchObject({ imageBase64: original });
        expect(mocks.save).not.toHaveBeenCalled();
        expect(listBackgroundTasks(user.id)[0]).toMatchObject({ status: 'running', canResume: true });
    });

    it('多图失败重试后保留所有原图、图片格式和顺序，不重复首图', async () => {
        const images = ['data:image/png;base64,QQ==', 'data:image/webp;base64,Qg=='];
        mocks.analyze.mockRejectedValueOnce(new Error('AI_CONNECTION_FAILED'));
        expect((await analyze(request({ images, autoSave: true }))).status).toBe(500);
        const task = listBackgroundTasks(user.id)[0];
        const response = await retry(new Request('http://localhost/api/tasks/retry'), { params: Promise.resolve({ id: task.id }) });
        expect(response.status).toBe(200);
        const saved = await (mocks.save.mock.calls[0][0] as Request).json();
        expect(saved.originalImageUrls).toEqual(images);
        expect(saved).not.toHaveProperty('originalImageUrl');
        expect(mocks.analyze.mock.calls[1][7]).toEqual([{ base64: 'Qg==', mimeType: 'image/webp' }]);
    });
});
