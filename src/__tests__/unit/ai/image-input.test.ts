import { describe, expect, it } from 'vitest';
import { toImageDataUrl } from '@/lib/ai/image-input';

describe('原图地址格式', () => {
    it.each(['image/jpeg', 'image/png', 'image/webp', 'image/gif'])('为 %s 裸 Base64 补齐前缀，不改变图片内容', mimeType => {
        expect(toImageDataUrl('QQ==', mimeType)).toBe(`data:${mimeType};base64,QQ==`);
    });

    it('保留已有前缀与原图格式，不重复添加或使用默认格式覆盖', () => {
        const image = 'data:image/png;base64,QQ==';
        expect(toImageDataUrl(image, 'image/jpeg')).toBe(image);
    });

    it('旧任务没有格式信息时沿用 JPEG 默认值', () => {
        expect(toImageDataUrl('QQ==')).toBe('data:image/jpeg;base64,QQ==');
    });

    it('无效 Data URL 不转换为伪图片地址', () => {
        expect(() => toImageDataUrl('data:text/html;base64,QQ==')).toThrow('Invalid image data URL');
    });
});
