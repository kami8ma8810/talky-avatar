import * as vscode from 'vscode';
import { EventEmitter } from 'events';

export class ClaudeTerminalProvider extends EventEmitter {
    private terminal: vscode.Terminal | null = null;
    private writeEmitter: vscode.EventEmitter<string>;
    private outputBuffer: string = '';
    private _isCapturing: boolean = false;

    constructor() {
        super();
        this.writeEmitter = new vscode.EventEmitter<string>();
    }

    /**
     * ClaudeCode専用ターミナルを作成
     */
    async createClaudeTerminal(): Promise<vscode.Terminal> {
        // カスタムPTYプロバイダーを使用してターミナルを作成
        const pty: vscode.Pseudoterminal = {
            onDidWrite: this.writeEmitter.event,
            open: () => {
                this.writeEmitter.fire('🤖 Claude Terminal Started\r\n');
                this.writeEmitter.fire('Type your message and press Enter to send to Claude\r\n\r\n');
            },
            close: () => {
                this._isCapturing = false;
            },
            handleInput: (data: string) => {
                // 入力をClaudeに送信
                this.handleUserInput(data);
            }
        };

        this.terminal = vscode.window.createTerminal({
            name: '🤖 Claude + Avatar',
            pty
        });

        this.terminal.show();
        this._isCapturing = true;

        // 実際のClaudeプロセスを起動（別途実装）
        this.startClaudeProcess();

        return this.terminal;
    }

    /**
     * 実際のClaudeプロセスを起動
     */
    private async startClaudeProcess() {
        // child_processを使用してClaudeを起動
        const { spawn } = require('child_process');
        
        try {
            const claudeProcess = spawn('claude', [], {
                shell: true,
                stdio: ['pipe', 'pipe', 'pipe']
            });

            // Claudeからの出力をキャプチャ
            claudeProcess.stdout.on('data', (data: Buffer) => {
                const output = data.toString();
                this.handleClaudeOutput(output);
            });

            claudeProcess.stderr.on('data', (data: Buffer) => {
                const error = data.toString();
                this.writeEmitter.fire(`❌ Error: ${error}\r\n`);
            });

            claudeProcess.on('error', (error: Error) => {
                this.writeEmitter.fire(`❌ Failed to start Claude: ${error.message}\r\n`);
                this.writeEmitter.fire(`\r\n💡 Tip: Make sure Claude is installed. Run: npm install -g @anthropic-ai/claude-code\r\n`);
            });

            // ユーザー入力をClaudeに送信
            this.on('userInput', (input: string) => {
                claudeProcess.stdin.write(input + '\n');
            });

        } catch (error) {
            this.writeEmitter.fire(`❌ Error starting Claude: ${error}\r\n`);
        }
    }

    /**
     * ユーザー入力を処理
     */
    private handleUserInput(data: string) {
        this.writeEmitter.fire(data);
        
        if (data === '\r' || data === '\n') {
            // Enterキーが押されたら、バッファの内容をClaudeに送信
            if (this.outputBuffer.trim()) {
                this.emit('userInput', this.outputBuffer);
                this.outputBuffer = '';
            }
        } else if (data === '\x7f') {
            // バックスペース処理
            if (this.outputBuffer.length > 0) {
                this.outputBuffer = this.outputBuffer.slice(0, -1);
                this.writeEmitter.fire('\b \b');
            }
        } else {
            // 通常の文字入力
            this.outputBuffer += data;
        }
    }

    /**
     * Claudeからの出力を処理
     */
    private handleClaudeOutput(output: string) {
        // ターミナルに表示
        this.writeEmitter.fire(output.replace(/\n/g, '\r\n'));
        
        // アバターにも送信
        this.emit('claudeOutput', {
            text: output,
            type: this.detectOutputType(output),
            emotion: this.detectEmotion(output)
        });
    }

    /**
     * 出力タイプを検出
     */
    private detectOutputType(output: string): 'thinking' | 'responding' | 'complete' {
        if (output.includes('Thinking...') || output.includes('考えています')) {
            return 'thinking';
        } else if (output.includes('Done') || output.includes('完了')) {
            return 'complete';
        } else {
            return 'responding';
        }
    }

    /**
     * 感情を検出
     */
    private detectEmotion(output: string): string {
        const lowerOutput = output.toLowerCase();
        
        if (lowerOutput.includes('error') || lowerOutput.includes('エラー')) {
            return 'sad';
        } else if (lowerOutput.includes('success') || lowerOutput.includes('成功')) {
            return 'happy';
        } else if (lowerOutput.includes('warning') || lowerOutput.includes('警告')) {
            return 'angry';
        } else if (lowerOutput.includes('!') || lowerOutput.includes('！')) {
            return 'surprised';
        }
        
        return 'neutral';
    }

    /**
     * ターミナルを閉じる
     */
    dispose() {
        this._isCapturing = false;
        this.terminal?.dispose();
        this.removeAllListeners();
    }

    /**
     * キャプチャ状態を取得
     */
    get isCapturing(): boolean {
        return this._isCapturing;
    }
}