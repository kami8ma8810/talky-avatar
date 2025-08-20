declare const vscode: {
    postMessage: (message: unknown) => void;
    getState: () => unknown;
    setState: (state: unknown) => void;
};

declare const initialCharacter: string;

import { IAvatarRenderer } from './renderer/IAvatarRenderer';
import { ProceduralAvatarRenderer } from './renderer/ProceduralAvatarRenderer';
import { TextAnalyzer } from './claude/TextAnalyzer';

class AvatarWebview {
    private renderer: IAvatarRenderer;
    private textAnalyzer: TextAnalyzer;
    private config = {
        character: initialCharacter || 'male1',
        claudeIntegration: true,
        emotionDetection: true,
        lipSyncMode: 'simple' as 'phoneme' | 'random' | 'simple',
        speechSpeed: 1.0
    };

    constructor() {
        const canvas = document.getElementById('avatar-canvas') as HTMLCanvasElement;
        if (!canvas) {
            throw new Error('Canvas element not found');
        }

        this.renderer = new ProceduralAvatarRenderer();
        this.textAnalyzer = new TextAnalyzer();
        
        this.initialize();
    }

    private async initialize() {
        try {
            const container = document.getElementById('avatar-container');
            if (container) {
                await this.renderer.mount(container);
                await this.renderer.setCharacter(this.config.character as 'male1' | 'male2' | 'female1' | 'female2' | 'robot');
            }

            this.setupEventListeners();
            this.startAnimationLoop();

            vscode.postMessage({
                type: 'info',
                message: 'アバターを初期化しました'
            });
        } catch (error) {
            console.error('Failed to initialize avatar:', error);
            vscode.postMessage({
                type: 'error',
                message: `初期化エラー: ${error}`
            });
        }
    }

    private setupEventListeners() {
        window.addEventListener('message', event => {
            const message = event.data;
            switch (message.type) {
                case 'updateConfig':
                    this.updateConfig(message.config);
                    break;
                case 'streamText':
                    this.handleStreamText(message.text, message.emotion);
                    break;
                case 'testAnimation':
                    this.runTestAnimation();
                    break;
            }
        });

        const testBtn = document.getElementById('test-btn');
        if (testBtn) {
            testBtn.addEventListener('click', () => {
                this.runTestAnimation();
            });
        }

        // 手動入力の処理
        const speakBtn = document.getElementById('speak-btn');
        const textInput = document.getElementById('text-input') as HTMLTextAreaElement;
        const emotionSelect = document.getElementById('emotion-select') as HTMLSelectElement;

        if (speakBtn && textInput && emotionSelect) {
            speakBtn.addEventListener('click', () => {
                const text = textInput.value;
                const emotion = emotionSelect.value;
                
                if (text) {
                    this.handleStreamText(text, emotion);
                    
                    // フィードバック
                    vscode.postMessage({
                        type: 'info',
                        message: `アバターが話しています: ${text.substring(0, 50)}...`
                    });
                }
            });
        }

        // Enterキーでも話せるように
        if (textInput) {
            textInput.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' && e.ctrlKey) {
                    speakBtn?.click();
                }
            });
        }
    }

    private async updateConfig(newConfig: Partial<typeof this.config>) {
        const oldCharacter = this.config.character;
        this.config = { ...this.config, ...newConfig };

        if (oldCharacter !== this.config.character) {
            await this.renderer.setCharacter(this.config.character as 'male1' | 'male2' | 'female1' | 'female2' | 'robot');
        }
    }

    private handleStreamText(text: string, emotion?: string) {
        if (this.config.emotionDetection && !emotion) {
            emotion = this.textAnalyzer.analyzeEmotion(text);
        }

        if (emotion) {
            this.renderer.setEmotion(emotion as 'neutral' | 'happy' | 'sad' | 'angry' | 'surprised');
        }

        const mouthShapes = this.textAnalyzer.tokenizeForLipSync(text, this.config.lipSyncMode);
        this.animateLipSync(mouthShapes);
    }

    private animateLipSync(mouthShapes: Array<'close' | 'A' | 'I' | 'U' | 'E' | 'O'>) {
        let index = 0;
        const interval = 100 / this.config.speechSpeed;

        const animate = () => {
            if (index < mouthShapes.length) {
                this.renderer.setMouth(mouthShapes[index]);
                index++;
                setTimeout(animate, interval);
            } else {
                this.renderer.setMouth('close');
            }
        };

        animate();
    }

    private runTestAnimation() {
        const testTexts = [
            { text: 'こんにちは！今日はいい天気ですね。', emotion: 'happy' },
            { text: 'エラーが発生しました。申し訳ございません。', emotion: 'sad' },
            { text: '警告：この操作は危険です！', emotion: 'angry' },
            { text: 'なんと！新しい機能が追加されました！', emotion: 'surprised' },
            { text: '処理を実行中です...', emotion: 'neutral' }
        ];

        let index = 0;
        const runNext = () => {
            if (index < testTexts.length) {
                const test = testTexts[index];
                this.handleStreamText(test.text, test.emotion);
                index++;
                setTimeout(runNext, 3000);
            }
        };

        runNext();
    }

    private startAnimationLoop() {
        let lastTime = 0;
        const targetFPS = 30;
        const targetFrameTime = 1000 / targetFPS;

        const animate = (currentTime: number) => {
            const deltaTime = currentTime - lastTime;

            if (deltaTime >= targetFrameTime) {
                this.renderer.update(deltaTime);
                lastTime = currentTime - (deltaTime % targetFrameTime);
            }

            requestAnimationFrame(animate);
        };

        requestAnimationFrame(animate);
    }
}

document.addEventListener('DOMContentLoaded', () => {
    new AvatarWebview();
});