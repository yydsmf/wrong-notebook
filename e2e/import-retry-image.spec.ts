import { readFileSync } from 'node:fs';
import { test, expect } from './support/fixtures';
import { viewports } from './support/flows';

const image = `data:image/png;base64,${readFileSync('e2e/fixtures/math_test.png').toString('base64')}`;

for (const profile of viewports) {
    test.describe(profile.name, () => {
        test.use({ viewport: profile.viewport, isMobile: profile.isMobile, hasTouch: profile.hasTouch });
        for (const confirm of [false, true]) {
            test(`后台重试${confirm ? '人工校对' : '自动导入'}保留可显示的原图`, async ({ page, scenario }, testInfo) => {
                await scenario.db.user.update({ where: { id: scenario.user.id }, data: { confirmBeforeImport: confirm } });
                await scenario.login(page);
                await scenario.control({ analysisError: true });
                const failed = await page.request.post('/api/analyze', { data: {
                    imageBase64: image, language: 'zh', subjectId: scenario.book.id,
                    autoSave: !confirm, confirmBeforeImport: confirm, returnPath: `/notebooks/${scenario.book.id}/add`,
                } });
                expect(failed.status()).toBe(500);
                expect(await scenario.db.errorItem.count({ where: { userId: scenario.user.id } })).toBe(0);
                const tasks = await (await page.request.get('/api/tasks')).json();
                expect(tasks.tasks).toEqual([expect.objectContaining({ kind: 'analyze', status: 'failed', canRetry: true })]);

                await scenario.control({ analysisError: false });
                await page.goto('/notebooks');
                await page.getByRole('button', { name: '后台任务', exact: true }).click();
                const dialog = page.getByRole('dialog');
                await dialog.getByRole('button', { name: '重新生成', exact: true }).click();
                if (confirm) {
                    await expect(page.getByRole('heading', { level: 2 })).toContainText(/校对|Review|Correct/);
                    await page.getByRole('button', { name: /保存|Save/ }).click();
                } else {
                    await expect(dialog.getByText('已完成', { exact: false })).toBeVisible();
                    await page.keyboard.press('Escape');
                }
                await expect.poll(() => scenario.db.errorItem.count({ where: { userId: scenario.user.id } })).toBe(1);
                const item = await scenario.db.errorItem.findFirstOrThrow({ where: { userId: scenario.user.id } });
                expect(item.originalImageUrl).toBe(image);
                expect(item.originalImageUrls).toBeNull();
                await page.goto(`/error-items/${item.id}`);
                await page.getByRole('button', { name: '查看原题图片', exact: true }).click();
                const original = page.getByRole('img', { name: '原始问题', exact: true });
                await expect(original).toBeVisible();
                await expect.poll(() => original.evaluate((element: HTMLImageElement) => element.complete && element.naturalWidth > 0)).toBe(true);
                await page.reload();
                await page.getByRole('button', { name: '查看原题图片', exact: true }).click();
                await expect.poll(() => original.evaluate((element: HTMLImageElement) => element.complete && element.naturalWidth > 0)).toBe(true);
                await testInfo.attach('retry-original-image', { body: await page.screenshot({ fullPage: true }), contentType: 'image/png' });
                expect((await scenario.model()).calls.filter(call => call.operation === 'analysis')).toHaveLength(2);
                expect(await scenario.records()).toHaveLength(0);
            });
        }
    });
}
