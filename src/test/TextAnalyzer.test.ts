import * as assert from 'assert';
import { TextAnalyzer } from '../webview/claude/TextAnalyzer';

suite('TextAnalyzer Test Suite', () => {
    let analyzer: TextAnalyzer;

    setup(() => {
        analyzer = new TextAnalyzer();
    });

    suite('Emotion Analysis', () => {
        test('should detect happy emotion', () => {
            const text = 'やった！成功しました！素晴らしい結果です。';
            const emotion = analyzer.analyzeEmotion(text);
            assert.strictEqual(emotion, 'happy');
        });

        test('should detect sad emotion', () => {
            const text = '申し訳ございません。エラーが発生しました。';
            const emotion = analyzer.analyzeEmotion(text);
            assert.strictEqual(emotion, 'sad');
        });

        test('should detect angry emotion', () => {
            const text = '警告：この操作は危険です。絶対に実行しないでください。';
            const emotion = analyzer.analyzeEmotion(text);
            assert.strictEqual(emotion, 'angry');
        });

        test('should detect surprised emotion', () => {
            const text = 'なんと！予想外の発見がありました！';
            const emotion = analyzer.analyzeEmotion(text);
            assert.strictEqual(emotion, 'surprised');
        });

        test('should return neutral for plain text', () => {
            const text = 'ファイルを作成します。';
            const emotion = analyzer.analyzeEmotion(text);
            assert.strictEqual(emotion, 'neutral');
        });

        test('should detect emotion from emoji', () => {
            const happyText = 'こんにちは 😊';
            const sadText = 'すみません 😢';
            
            assert.strictEqual(analyzer.analyzeEmotion(happyText), 'happy');
            assert.strictEqual(analyzer.analyzeEmotion(sadText), 'sad');
        });
    });

    suite('Lip Sync Tokenization', () => {
        test('should generate mouth shapes for Japanese text (simple mode)', () => {
            const text = 'こんにちは';
            const shapes = analyzer.tokenizeForLipSync(text, 'simple');
            
            assert.ok(shapes.length > 0);
            assert.ok(shapes.every(shape => 
                ['A', 'I', 'U', 'E', 'O', 'close'].includes(shape)
            ));
        });

        test('should map Japanese vowels correctly (phoneme mode)', () => {
            const text = 'あいうえお';
            const shapes = analyzer.tokenizeForLipSync(text, 'phoneme');
            
            assert.deepStrictEqual(shapes, ['A', 'I', 'U', 'E', 'O']);
        });

        test('should close mouth on punctuation', () => {
            const text = 'こんにちは。さようなら';
            const shapes = analyzer.tokenizeForLipSync(text, 'phoneme');
            
            const punctIndex = text.indexOf('。');
            assert.ok(shapes.some(shape => shape === 'close'));
        });

        test('should handle English text', () => {
            const text = 'Hello World';
            const shapes = analyzer.tokenizeForLipSync(text, 'phoneme');
            
            assert.ok(shapes.length > 0);
            assert.ok(shapes.includes('E')); // for 'e' in Hello
            assert.ok(shapes.includes('O')); // for 'o' in Hello/World
        });

        test('should generate random shapes in random mode', () => {
            const text = 'テスト';
            const shapes1 = analyzer.tokenizeForLipSync(text, 'random');
            const shapes2 = analyzer.tokenizeForLipSync(text, 'random');
            
            assert.ok(shapes1.length > 0);
            assert.ok(shapes2.length > 0);
        });

        test('should add extra mouth shapes for exclamation', () => {
            const text = 'すごい！';
            const shapes = analyzer.tokenizeForLipSync(text, 'phoneme');
            
            const lastShapes = shapes.slice(-2);
            assert.deepStrictEqual(lastShapes, ['A', 'A']);
        });

        test('should handle katakana correctly', () => {
            const text = 'カタカナ';
            const shapes = analyzer.tokenizeForLipSync(text, 'phoneme');
            
            assert.strictEqual(shapes[0], 'A'); // カ
            assert.strictEqual(shapes[1], 'A'); // タ
            assert.strictEqual(shapes[2], 'A'); // カ
            assert.strictEqual(shapes[3], 'A'); // ナ
        });

        test('should handle mixed Japanese and English', () => {
            const text = 'Hello世界';
            const shapes = analyzer.tokenizeForLipSync(text, 'phoneme');
            
            assert.ok(shapes.length > 0);
            assert.ok(shapes.every(shape => 
                shape === null || ['A', 'I', 'U', 'E', 'O', 'close'].includes(shape)
            ));
        });
    });

    suite('Edge Cases', () => {
        test('should handle empty string', () => {
            const emotion = analyzer.analyzeEmotion('');
            const shapes = analyzer.tokenizeForLipSync('', 'simple');
            
            assert.strictEqual(emotion, 'neutral');
            assert.strictEqual(shapes.length, 0);
        });

        test('should handle very long text', () => {
            const longText = 'あ'.repeat(1000);
            const shapes = analyzer.tokenizeForLipSync(longText, 'phoneme');
            
            assert.ok(shapes.length > 0);
            assert.ok(shapes.length <= 1000);
        });

        test('should handle special characters', () => {
            const text = '!@#$%^&*()';
            const shapes = analyzer.tokenizeForLipSync(text, 'phoneme');
            
            assert.ok(Array.isArray(shapes));
        });

        test('should handle newlines and spaces', () => {
            const text = 'こんにちは\nさようなら  また明日';
            const shapes = analyzer.tokenizeForLipSync(text, 'phoneme');
            
            assert.ok(shapes.includes('close')); // for newlines and spaces
        });
    });
});