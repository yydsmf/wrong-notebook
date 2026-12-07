import { test, expect } from './support/fixtures';

for (const correct of [true, false]) {
test(`学生${correct ? '答对' : '答错'}后当天不再重做，显示最近批改，管理员保留历史详情`, async ({ page, scenario }) => {
    await scenario.control({ gradeCorrect: correct });
    const item = await scenario.item('R', {
        questionText: `复习计划回归题 ${scenario.id}：计算 1 + 1。`,
        answerText: '2',
        analysis: '先计算加法。',
    });
    await scenario.db.user.update({ where: { id: scenario.otherUser.id }, data: { role: 'user' } });

    const oldCreatedAt = new Date(Date.now() - 24 * 60 * 60_000);
    const previousSubmission = await scenario.db.studentSubmission.create({
        data: {
            userId: scenario.otherUser.id,
            kind: 'review',
            status: 'completed',
            totalCount: 1,
            gradedCount: 1,
            correctCount: 0,
            createdAt: oldCreatedAt,
            completedAt: oldCreatedAt,
            answers: { create: {
                errorItemId: item.id,
                questionText: item.questionText ?? '',
                answerText: item.answerText ?? '',
                analysis: item.analysis,
                userAnswer: '旧答案',
                status: 'graded',
                isCorrect: false,
                reason: '旧判题',
                mistakeAnalysis: '旧错因',
                createdAt: oldCreatedAt,
            } },
        },
    });

    await scenario.login(page, true);
    await page.goto('/review');
    await expect(page.getByText(`复习计划回归题 ${scenario.id}`, { exact: false })).toBeVisible();
    await expect(page.getByText('连续答对 0 / 4 次', { exact: true })).toBeVisible();
    await expect(page.locator('textarea').first()).toHaveValue('');
    await expect(page.getByText('旧答案', { exact: true })).toHaveCount(0);
    await expect(page.getByText('旧判题', { exact: true })).toHaveCount(0);

    await page.locator('textarea').first().fill('当前答案');
    await page.getByRole('button', { name: '提交今日复习', exact: true }).click();
    await expect(page.getByText('批改完成', { exact: true })).toBeVisible();
    await expect(page.getByText('当前答案', { exact: true })).toBeVisible();
    await expect(page.locator('textarea')).toHaveCount(0);
    await expect(page.getByRole('button', { name: '提交今日复习', exact: true })).toHaveCount(0);
    await expect(page.getByRole('button', { name: '继续复习到期题目', exact: true })).toHaveCount(0);

    const dueResponse = await page.request.get('/api/review/due');
    expect(dueResponse.ok()).toBeTruthy();
    expect(await dueResponse.json()).toMatchObject({ total: 0, items: [] });

    await page.reload();
    await expect(page.getByText('最近一次结果', { exact: true })).toBeVisible();
    await expect(page.getByText('当前答案', { exact: true })).toBeVisible();
    await expect(page.getByText('旧答案', { exact: true })).toHaveCount(0);
    await expect(page.locator('textarea')).toHaveCount(0);

    await page.goto('/exams');
    await page.goto('/review');
    await expect(page.getByText('当前答案', { exact: true })).toBeVisible();
    await expect(page.locator('textarea')).toHaveCount(0);

    const latest = await scenario.db.studentSubmission.findFirstOrThrow({ where: { userId: scenario.otherUser.id, kind: 'review' }, orderBy: { createdAt: 'desc' } });
    await scenario.login(page);
    const listResponse = await page.request.get(`/api/admin/users/${scenario.otherUser.id}/submissions?kind=review&page=1&pageSize=10`);
    expect(listResponse.ok()).toBeTruthy();
    const list = await listResponse.json() as { pagination: { total: number }; submissions: { id: string }[] };
    expect(list.pagination.total).toBe(2);
    expect(list.submissions.map((submission) => submission.id)).toContain(latest.id);

    const detailResponse = await page.request.get(`/api/admin/users/${scenario.otherUser.id}/submissions/${latest.id}?page=1&pageSize=5`);
    expect(detailResponse.ok()).toBeTruthy();
    const detail = await detailResponse.json() as { status: string; answers: { userAnswer: string | null; answerText: string | null }[] };
    expect(detail).toMatchObject({ status: 'completed' });
    expect(detail.answers[0]).toMatchObject({ userAnswer: '当前答案', answerText: '2', isCorrect: correct });

    const previousDetailResponse = await page.request.get(`/api/admin/users/${scenario.otherUser.id}/submissions/${previousSubmission.id}?page=1&pageSize=5`);
    expect(previousDetailResponse.ok()).toBeTruthy();
    const previousDetail = await previousDetailResponse.json() as { answers: { userAnswer: string | null }[] };
    expect(previousDetail.answers[0].userAnswer).toBe('旧答案');
});
}

test('当天批改失败保留答案并重试原批次，不要求重新做题', async ({ page, scenario }) => {
    const item = await scenario.item('R', { questionText: '计算 1 + 1。', answerText: '2' });
    await scenario.db.user.update({ where: { id: scenario.otherUser.id }, data: { role: 'user' } });
    const submission = await scenario.db.studentSubmission.create({
        data: {
            userId: scenario.otherUser.id, kind: 'review', status: 'failed', totalCount: 1,
            answers: { create: {
                errorItemId: item.id, questionText: item.questionText ?? '', answerText: '2',
                userAnswer: '需要保留的答案', status: 'failed',
            } },
        },
    });

    await scenario.login(page, true);
    await page.goto('/review');
    await expect(page.getByText('需要保留的答案', { exact: true })).toBeVisible();
    await expect(page.locator('textarea')).toHaveCount(0);
    await page.getByRole('button', { name: '重试未完成的批改', exact: true }).click();
    await expect(page.getByText('批改完成', { exact: true })).toBeVisible();
    await expect(page.getByText('需要保留的答案', { exact: true })).toBeVisible();
    await expect(page.locator('textarea')).toHaveCount(0);

    const dueResponse = await page.request.get('/api/review/due');
    expect(await dueResponse.json()).toMatchObject({ total: 0, items: [] });
    const history = await scenario.db.studentSubmission.findMany({ where: { userId: scenario.otherUser.id, kind: 'review' } });
    expect(history).toHaveLength(1);
    expect(history[0]).toMatchObject({ id: submission.id, status: 'completed', correctCount: 1 });
});

test('跨日出现新复习题后仍能补批旧批次，已成功题不重复判分', async ({ page, scenario }, testInfo) => {
    await scenario.control({ gradeCorrect: true });
    const item = await scenario.item('R', { questionText: '新的复习：计算 1 + 1。', answerText: '2' });
    await scenario.db.user.update({ where: { id: scenario.otherUser.id }, data: { role: 'user' } });
    const yesterday = new Date(Date.now() - 24 * 60 * 60_000);
    const old = await scenario.db.studentSubmission.create({ data: {
        userId: scenario.otherUser.id, kind: 'review', status: 'failed', totalCount: 2, gradedCount: 1, correctCount: 1,
        createdAt: yesterday, completedAt: yesterday,
        answers: { create: [
            { questionText: '昨天已批改的题目', answerText: '2', userAnswer: '已经成功的答案', status: 'graded', isCorrect: true, reason: '已成功的判分说明', createdAt: yesterday },
            { errorItemId: item.id, questionText: '昨天未批改的题目', answerText: '2', userAnswer: '昨天需要补批的答案', status: 'failed', createdAt: yesterday },
        ] },
    } });
    await scenario.login(page, true);
    await page.goto('/review');
    await expect(page.locator('textarea')).toHaveCount(1);
    await expect(page.locator('textarea')).toHaveValue('');
    const recovery = page.getByRole('region', { name: '待完成的批改', exact: true });
    await expect(recovery).toBeVisible();
    await recovery.getByRole('button', { name: '查看批改', exact: true }).click();
    await expect(recovery.getByText('昨天需要补批的答案', { exact: true })).toBeVisible();
    const before = (await scenario.model()).calls.length;
    await recovery.getByRole('button', { name: '重试未完成的批改', exact: true }).click();
    await expect(recovery.getByText('批改完成', { exact: true })).toBeVisible();
    await expect(page.locator('textarea')).toHaveValue('');
    expect((await scenario.model()).calls.length - before).toBe(1);
    const result = await scenario.db.studentSubmission.findUniqueOrThrow({ where: { id: old.id }, include: { answers: true } });
    expect(result).toMatchObject({ status: 'completed', gradedCount: 2, correctCount: 2 });
    expect(result.answers.find((answer) => answer.userAnswer === '已经成功的答案')?.reason).toBe('已成功的判分说明');
    expect(await scenario.db.studentSubmission.count({ where: { userId: scenario.otherUser.id } })).toBe(1);

    for (const viewport of [{ width: 1280, height: 900 }, { width: 390, height: 844 }]) {
        await page.setViewportSize(viewport);
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
        await page.screenshot({ path: testInfo.outputPath(`student-review-recovery-${viewport.width}.png`), fullPage: true });
    }
});
