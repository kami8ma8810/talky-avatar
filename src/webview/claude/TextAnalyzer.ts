import { Emotion, MouthShape } from '../renderer/IAvatarRenderer';

export class TextAnalyzer {
    private emotionKeywords: Record<Emotion, string[]> = {
        happy: ['嬉しい', '楽しい', 'やった', '成功', '完了', 'できました', '素晴らしい', '良い', '✨', '😊', '😃', '🎉'],
        sad: ['申し訳', 'すみません', 'エラー', '失敗', 'できません', '問題', '残念', '😢', '😔', '💔'],
        angry: ['危険', '警告', 'ダメ', '禁止', '違反', '不正', '無効', '⚠️', '❌', '🚫'],
        surprised: ['なんと', '驚き', 'びっくり', '予想外', '初めて', '発見', '!', '⁉️', '😲', '😮'],
        neutral: ['です', 'ます', '実行', '処理', '確認', '設定', '更新', '作成']
    };

    private japaneseVowelMap: Record<string, MouthShape> = {
        'あ': 'A', 'か': 'A', 'が': 'A', 'さ': 'A', 'ざ': 'A', 'た': 'A', 'だ': 'A', 'な': 'A', 'は': 'A', 'ば': 'A', 'ぱ': 'A', 'ま': 'A', 'や': 'A', 'ら': 'A', 'わ': 'A',
        'い': 'I', 'き': 'I', 'ぎ': 'I', 'し': 'I', 'じ': 'I', 'ち': 'I', 'ぢ': 'I', 'に': 'I', 'ひ': 'I', 'び': 'I', 'ぴ': 'I', 'み': 'I', 'り': 'I',
        'う': 'U', 'く': 'U', 'ぐ': 'U', 'す': 'U', 'ず': 'U', 'つ': 'U', 'づ': 'U', 'ぬ': 'U', 'ふ': 'U', 'ぶ': 'U', 'ぷ': 'U', 'む': 'U', 'ゆ': 'U', 'る': 'U',
        'え': 'E', 'け': 'E', 'げ': 'E', 'せ': 'E', 'ぜ': 'E', 'て': 'E', 'で': 'E', 'ね': 'E', 'へ': 'E', 'べ': 'E', 'ぺ': 'E', 'め': 'E', 'れ': 'E',
        'お': 'O', 'こ': 'O', 'ご': 'O', 'そ': 'O', 'ぞ': 'O', 'と': 'O', 'ど': 'O', 'の': 'O', 'ほ': 'O', 'ぼ': 'O', 'ぽ': 'O', 'も': 'O', 'よ': 'O', 'ろ': 'O', 'を': 'O',
        'ん': 'close'
    };

    private katakanaVowelMap: Record<string, MouthShape> = {
        'ア': 'A', 'カ': 'A', 'ガ': 'A', 'サ': 'A', 'ザ': 'A', 'タ': 'A', 'ダ': 'A', 'ナ': 'A', 'ハ': 'A', 'バ': 'A', 'パ': 'A', 'マ': 'A', 'ヤ': 'A', 'ラ': 'A', 'ワ': 'A',
        'イ': 'I', 'キ': 'I', 'ギ': 'I', 'シ': 'I', 'ジ': 'I', 'チ': 'I', 'ヂ': 'I', 'ニ': 'I', 'ヒ': 'I', 'ビ': 'I', 'ピ': 'I', 'ミ': 'I', 'リ': 'I',
        'ウ': 'U', 'ク': 'U', 'グ': 'U', 'ス': 'U', 'ズ': 'U', 'ツ': 'U', 'ヅ': 'U', 'ヌ': 'U', 'フ': 'U', 'ブ': 'U', 'プ': 'U', 'ム': 'U', 'ユ': 'U', 'ル': 'U',
        'エ': 'E', 'ケ': 'E', 'ゲ': 'E', 'セ': 'E', 'ゼ': 'E', 'テ': 'E', 'デ': 'E', 'ネ': 'E', 'ヘ': 'E', 'ベ': 'E', 'ペ': 'E', 'メ': 'E', 'レ': 'E',
        'オ': 'O', 'コ': 'O', 'ゴ': 'O', 'ソ': 'O', 'ゾ': 'O', 'ト': 'O', 'ド': 'O', 'ノ': 'O', 'ホ': 'O', 'ボ': 'O', 'ポ': 'O', 'モ': 'O', 'ヨ': 'O', 'ロ': 'O', 'ヲ': 'O',
        'ン': 'close'
    };

    private englishVowelMap: Record<string, MouthShape> = {
        'a': 'A', 'e': 'E', 'i': 'I', 'o': 'O', 'u': 'U',
        'A': 'A', 'E': 'E', 'I': 'I', 'O': 'O', 'U': 'U'
    };

    analyzeEmotion(text: string): Emotion {
        const lowerText = text.toLowerCase();
        
        const scores: Record<Emotion, number> = {
            neutral: 0,
            happy: 0,
            sad: 0,
            angry: 0,
            surprised: 0
        };

        for (const [emotion, keywords] of Object.entries(this.emotionKeywords)) {
            for (const keyword of keywords) {
                if (text.includes(keyword) || lowerText.includes(keyword.toLowerCase())) {
                    scores[emotion as Emotion] += 1;
                }
            }
        }

        if (text.includes('!') || text.includes('！')) {
            scores.surprised += 0.5;
        }
        if (text.includes('?') || text.includes('？')) {
            scores.surprised += 0.3;
        }

        let maxScore = 0;
        let detectedEmotion: Emotion = 'neutral';
        
        for (const [emotion, score] of Object.entries(scores)) {
            if (score > maxScore) {
                maxScore = score;
                detectedEmotion = emotion as Emotion;
            }
        }

        return maxScore > 0 ? detectedEmotion : 'neutral';
    }

    tokenizeForLipSync(text: string, mode: 'phoneme' | 'random' | 'simple'): MouthShape[] {
        if (mode === 'random') {
            return this.generateRandomMouthShapes(text.length);
        }

        const mouthShapes: MouthShape[] = [];
        
        for (let i = 0; i < text.length; i++) {
            const char = text[i];
            
            if (/[。、,.]/.test(char)) {
                mouthShapes.push('close');
                continue;
            }
            
            if (/[\s\n\r]/.test(char)) {
                mouthShapes.push('close');
                continue;
            }

            if (mode === 'phoneme') {
                const shape = this.getPhonemeShape(char);
                if (shape) {
                    mouthShapes.push(shape);
                }
            } else {
                const shapes: MouthShape[] = ['A', 'I', 'U', 'E', 'O'];
                mouthShapes.push(shapes[i % shapes.length]);
            }
        }

        if (/[!！]/.test(text)) {
            mouthShapes.push('A', 'A');
        }
        if (/[?？]/.test(text)) {
            mouthShapes.push('O');
        }

        return mouthShapes;
    }

    private getPhonemeShape(char: string): MouthShape | null {
        if (this.japaneseVowelMap[char]) {
            return this.japaneseVowelMap[char];
        }
        if (this.katakanaVowelMap[char]) {
            return this.katakanaVowelMap[char];
        }
        if (this.englishVowelMap[char]) {
            return this.englishVowelMap[char];
        }

        if (/[あ-ん]/.test(char) || /[ア-ン]/.test(char)) {
            return 'A';
        }
        
        if (/[a-zA-Z]/.test(char)) {
            return 'I';
        }

        return null;
    }

    private generateRandomMouthShapes(length: number): MouthShape[] {
        const shapes: MouthShape[] = ['A', 'I', 'U', 'E', 'O', 'close'];
        const result: MouthShape[] = [];
        
        for (let i = 0; i < Math.min(length * 2, 50); i++) {
            result.push(shapes[Math.floor(Math.random() * shapes.length)]);
        }
        
        return result;
    }
}