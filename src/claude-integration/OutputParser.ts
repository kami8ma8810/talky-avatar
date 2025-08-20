export interface ParsedOutput {
    type: 'thinking' | 'code' | 'text' | 'error' | 'complete';
    content: string;
    language?: string;
    emotion?: string;
    metadata?: {
        isStreaming?: boolean;
        progress?: number;
        tokenCount?: number;
    };
}

export class ClaudeOutputParser {
    private readonly CODE_BLOCK_REGEX = /```(\w+)?\n([\s\S]*?)```/g;
    private readonly EMOTION_KEYWORDS = {
        happy: ['成功', 'できました', 'completed', 'success', '✅', '🎉'],
        sad: ['エラー', '失敗', 'error', 'failed', '❌', '😢'],
        angry: ['警告', '危険', 'warning', 'danger', '⚠️', '🚫'],
        surprised: ['驚き', 'なんと', 'wow', 'amazing', '!', '😲'],
        thinking: ['考えています', 'analyzing', 'thinking', '🤔', '...']
    };

    /**
     * 生のClaudeCode出力をパース
     */
    parseResponse(raw: string): ParsedOutput {
        // ANSIエスケープシーケンスを除去
        const cleaned = this.stripAnsi(raw);
        
        // タイプを判定
        const type = this.detectType(cleaned);
        
        // 感情を検出
        const emotion = this.detectEmotion(cleaned);
        
        // コードブロックを抽出
        const codeBlocks = this.extractCodeBlocks(cleaned);
        
        return {
            type,
            content: cleaned,
            language: codeBlocks.length > 0 ? codeBlocks[0].language : undefined,
            emotion,
            metadata: {
                isStreaming: this.isStreaming(cleaned),
                tokenCount: this.countTokens(cleaned)
            }
        };
    }

    /**
     * ストリーミング出力をバッファリングして処理
     */
    parseStream(buffer: string[]): ParsedOutput[] {
        const results: ParsedOutput[] = [];
        const fullText = buffer.join('');
        
        // 文ごとに分割
        const sentences = this.splitIntoSentences(fullText);
        
        sentences.forEach(sentence => {
            if (sentence.trim()) {
                results.push(this.parseResponse(sentence));
            }
        });
        
        return results;
    }

    /**
     * 出力タイプを検出
     */
    private detectType(text: string): ParsedOutput['type'] {
        const lower = text.toLowerCase();
        
        if (this.CODE_BLOCK_REGEX.test(text)) {
            return 'code';
        } else if (lower.includes('thinking') || lower.includes('analyzing')) {
            return 'thinking';
        } else if (lower.includes('error') || lower.includes('failed')) {
            return 'error';
        } else if (lower.includes('done') || lower.includes('completed')) {
            return 'complete';
        } else {
            return 'text';
        }
    }

    /**
     * 感情を検出
     */
    private detectEmotion(text: string): string {
        const lower = text.toLowerCase();
        
        for (const [emotion, keywords] of Object.entries(this.EMOTION_KEYWORDS)) {
            for (const keyword of keywords) {
                if (lower.includes(keyword.toLowerCase()) || text.includes(keyword)) {
                    return emotion;
                }
            }
        }
        
        return 'neutral';
    }

    /**
     * コードブロックを抽出
     */
    private extractCodeBlocks(text: string): Array<{ language: string; code: string }> {
        const blocks: Array<{ language: string; code: string }> = [];
        let match;
        
        this.CODE_BLOCK_REGEX.lastIndex = 0;
        while ((match = this.CODE_BLOCK_REGEX.exec(text)) !== null) {
            blocks.push({
                language: match[1] || 'plaintext',
                code: match[2]
            });
        }
        
        return blocks;
    }

    /**
     * ANSIエスケープシーケンスを除去
     */
    private stripAnsi(text: string): string {
        // ANSIエスケープコードのパターン
        const ansiRegex = /\u001b\[[0-9;]*m/g;
        return text.replace(ansiRegex, '');
    }

    /**
     * ストリーミング中かどうかを判定
     */
    private isStreaming(text: string): boolean {
        // 文末が省略記号や未完成の場合はストリーミング中
        return text.endsWith('...') || 
               text.endsWith('…') || 
               !text.endsWith('.') && !text.endsWith('。') && !text.endsWith('!') && !text.endsWith('?');
    }

    /**
     * トークン数を概算
     */
    private countTokens(text: string): number {
        // 簡易的なトークン数計算（実際のトークナイザーではない）
        // 日本語は1文字1トークン、英語は単語数として概算
        const japaneseChars = (text.match(/[\u3040-\u309F\u30A0-\u30FF\u4E00-\u9FAF]/g) || []).length;
        const englishWords = (text.match(/\b[a-zA-Z]+\b/g) || []).length;
        
        return japaneseChars + englishWords;
    }

    /**
     * 文章を文単位に分割
     */
    private splitIntoSentences(text: string): string[] {
        // 句点、ピリオド、感嘆符、疑問符で分割
        const sentences = text.split(/[。．.!?！？]\s*/);
        
        // 空の要素を除去
        return sentences.filter(s => s.trim().length > 0);
    }

    /**
     * 口パク用の音素シーケンスを生成
     */
    generateLipSyncSequence(text: string): Array<'A' | 'I' | 'U' | 'E' | 'O' | 'close'> {
        const sequence: Array<'A' | 'I' | 'U' | 'E' | 'O' | 'close'> = [];
        
        // 簡易的な母音マッピング
        const vowelMap: { [key: string]: 'A' | 'I' | 'U' | 'E' | 'O' } = {
            'a': 'A', 'あ': 'A', 'か': 'A', 'が': 'A', 'さ': 'A', 'ざ': 'A',
            'i': 'I', 'い': 'I', 'き': 'I', 'ぎ': 'I', 'し': 'I', 'じ': 'I',
            'u': 'U', 'う': 'U', 'く': 'U', 'ぐ': 'U', 'す': 'U', 'ず': 'U',
            'e': 'E', 'え': 'E', 'け': 'E', 'げ': 'E', 'せ': 'E', 'ぜ': 'E',
            'o': 'O', 'お': 'O', 'こ': 'O', 'ご': 'O', 'そ': 'O', 'ぞ': 'O'
        };
        
        for (const char of text.toLowerCase()) {
            if (vowelMap[char]) {
                sequence.push(vowelMap[char]);
            } else if (/[、,.\s]/.test(char)) {
                sequence.push('close');
            }
        }
        
        return sequence;
    }
}