import { ProceduralAvatarRenderer } from './renderer/ProceduralAvatarRenderer';
import { TextAnalyzer } from './claude/TextAnalyzer';

declare const vscode: {
    postMessage: (message: unknown) => void;
    getState: () => unknown;
    setState: (state: unknown) => void;
};

class ClaudeIntegrationView {
    private renderer: ProceduralAvatarRenderer;
    private textAnalyzer: TextAnalyzer;
    private _isConnected: boolean = false;
    private _currentEmotion: string = 'neutral';

    constructor() {
        this.renderer = new ProceduralAvatarRenderer();
        this.textAnalyzer = new TextAnalyzer();
        this.initialize();
    }

    private async initialize() {
        const canvas = document.getElementById('avatar-canvas') as HTMLCanvasElement;
        if (!canvas) {
            console.error('Canvas not found');
            return;
        }

        const container = canvas.parentElement;
        if (container) {
            await this.renderer.mount(container as HTMLElement);
            await this.renderer.setCharacter('robot'); // デフォルトでロボット
        }

        this.setupEventListeners();
        this.startAnimationLoop();
    }

    private setupEventListeners() {
        window.addEventListener('message', event => {
            const message = event.data;

            switch (message.type) {
                case 'claudeOutput':
                    this.handleClaudeOutput(message);
                    break;
                
                case 'lipSync':
                    this.handleLipSync(message.sequence);
                    break;
                
                case 'status':
                    this.handleStatusUpdate(message);
                    break;
            }
        });
    }

    private handleClaudeOutput(message: {
        text: string;
        emotion?: string;
        outputType?: string;
        isStreaming?: boolean;
    }) {
        // 感情を更新
        if (message.emotion) {
            this._currentEmotion = message.emotion;
            this.renderer.setEmotion(message.emotion as 'neutral' | 'happy' | 'sad' | 'angry' | 'surprised');
        }

        // 口パクアニメーション
        const mouthShapes = this.textAnalyzer.tokenizeForLipSync(message.text, 'phoneme');
        this.animateLipSync(mouthShapes);

        // 思考中の場合は特別なアニメーション
        if (message.outputType === 'thinking') {
            this.renderer.setEmotion('neutral');
            // 瞬きを増やす
            this.renderer.blink();
        }
    }

    private handleLipSync(sequence: Array<'A' | 'I' | 'U' | 'E' | 'O' | 'close'>) {
        this.animateLipSync(sequence);
    }

    private animateLipSync(mouthShapes: Array<'close' | 'A' | 'I' | 'U' | 'E' | 'O'>) {
        let index = 0;
        const interval = 80; // より速い口パク

        const animate = () => {
            if (index < mouthShapes.length) {
                this.renderer.setMouth(mouthShapes[index]);
                index++;
                setTimeout(animate, interval);
            } else {
                // アニメーション終了後、口を閉じる
                setTimeout(() => {
                    this.renderer.setMouth('close');
                }, 200);
            }
        };

        animate();
    }

    private handleStatusUpdate(message: { status: string; message: string }) {
        const indicator = document.getElementById('status-indicator');
        const text = document.getElementById('status-text');

        if (indicator && text) {
            indicator.className = `status-indicator ${message.status}`;
            text.textContent = message.message;
        }

        // 接続状態に応じてキャラクターを変更
        if (message.status === 'connected') {
            this._isConnected = true;
            this.renderer.setEmotion('happy');
            setTimeout(() => {
                this.renderer.setEmotion('neutral');
            }, 2000);
        } else if (message.status === 'error') {
            this._isConnected = false;
            this.renderer.setEmotion('sad');
        }
    }

    /**
     * 接続状態を取得
     */
    get isConnected(): boolean {
        return this._isConnected;
    }

    /**
     * 現在の感情を取得
     */
    get currentEmotion(): string {
        return this._currentEmotion;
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

// ページロード時に初期化
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        new ClaudeIntegrationView();
    });
} else {
    new ClaudeIntegrationView();
}