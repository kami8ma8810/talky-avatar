import { ChildProcess, spawn } from 'child_process';
import { EventEmitter } from 'events';
import * as vscode from 'vscode';

export interface ClaudeOutput {
    text: string;
    type: 'thinking' | 'responding' | 'complete' | 'error';
    emotion?: string;
    timestamp: Date;
}

export class ClaudeProcessManager extends EventEmitter {
    private claudeProcess: ChildProcess | null = null;
    private isRunning: boolean = false;
    private outputBuffer: string = '';
    private inputHistory: string[] = [];

    constructor() {
        super();
    }

    /**
     * Claudeプロセスを起動
     */
    async start(): Promise<boolean> {
        if (this.isRunning) {
            vscode.window.showWarningMessage('Claude is already running');
            return false;
        }

        try {
            // Claudeコマンドを実行
            this.claudeProcess = spawn('claude', [], {
                shell: true,
                stdio: ['pipe', 'pipe', 'pipe'],
                env: { ...process.env }
            });

            this.setupProcessHandlers();
            this.isRunning = true;

            vscode.window.showInformationMessage('Claude started successfully');
            this.emit('started');
            
            return true;
        } catch (error) {
            vscode.window.showErrorMessage(`Failed to start Claude: ${error}`);
            this.emit('error', error);
            return false;
        }
    }

    /**
     * プロセスハンドラーをセットアップ
     */
    private setupProcessHandlers() {
        if (!this.claudeProcess) return;

        // 標準出力を処理
        this.claudeProcess.stdout?.on('data', (data: Buffer) => {
            const text = data.toString();
            this.outputBuffer += text;
            
            // 改行で区切って処理
            const lines = this.outputBuffer.split('\n');
            this.outputBuffer = lines.pop() || '';
            
            lines.forEach(line => {
                if (line.trim()) {
                    this.processOutput(line);
                }
            });
        });

        // 標準エラー出力を処理
        this.claudeProcess.stderr?.on('data', (data: Buffer) => {
            const error = data.toString();
            this.emit('output', {
                text: error,
                type: 'error',
                emotion: 'sad',
                timestamp: new Date()
            } as ClaudeOutput);
        });

        // プロセス終了を処理
        this.claudeProcess.on('exit', (code) => {
            this.isRunning = false;
            this.emit('exit', code);
            
            if (code !== 0) {
                vscode.window.showErrorMessage(`Claude process exited with code ${code}`);
            }
        });

        // エラーを処理
        this.claudeProcess.on('error', (error) => {
            this.isRunning = false;
            this.emit('error', error);
            vscode.window.showErrorMessage(`Claude process error: ${error.message}`);
        });
    }

    /**
     * 出力を処理してイベントを発火
     */
    private processOutput(line: string) {
        const output: ClaudeOutput = {
            text: line,
            type: this.detectOutputType(line),
            emotion: this.detectEmotion(line),
            timestamp: new Date()
        };

        this.emit('output', output);
    }

    /**
     * 出力タイプを検出
     */
    private detectOutputType(text: string): 'thinking' | 'responding' | 'complete' | 'error' {
        const lowerText = text.toLowerCase();
        
        if (lowerText.includes('thinking') || lowerText.includes('analyzing')) {
            return 'thinking';
        } else if (lowerText.includes('error') || lowerText.includes('failed')) {
            return 'error';
        } else if (lowerText.includes('done') || lowerText.includes('completed')) {
            return 'complete';
        } else {
            return 'responding';
        }
    }

    /**
     * 感情を検出
     */
    private detectEmotion(text: string): string {
        const lowerText = text.toLowerCase();
        
        // エラー関連
        if (lowerText.includes('error') || lowerText.includes('failed') || lowerText.includes('cannot')) {
            return 'sad';
        }
        
        // 成功関連
        if (lowerText.includes('success') || lowerText.includes('completed') || lowerText.includes('done')) {
            return 'happy';
        }
        
        // 警告関連
        if (lowerText.includes('warning') || lowerText.includes('caution') || lowerText.includes('danger')) {
            return 'angry';
        }
        
        // 驚き関連
        if (text.includes('!') || lowerText.includes('wow') || lowerText.includes('amazing')) {
            return 'surprised';
        }
        
        return 'neutral';
    }

    /**
     * Claudeに入力を送信
     */
    sendInput(text: string): boolean {
        if (!this.isRunning || !this.claudeProcess?.stdin) {
            vscode.window.showErrorMessage('Claude is not running');
            return false;
        }

        try {
            this.claudeProcess.stdin.write(text + '\n');
            this.inputHistory.push(text);
            this.emit('input', text);
            return true;
        } catch (error) {
            vscode.window.showErrorMessage(`Failed to send input: ${error}`);
            return false;
        }
    }

    /**
     * プロセスを停止
     */
    stop() {
        if (this.claudeProcess) {
            this.claudeProcess.kill();
            this.claudeProcess = null;
            this.isRunning = false;
            this.emit('stopped');
        }
    }

    /**
     * プロセスが実行中か確認
     */
    getIsRunning(): boolean {
        return this.isRunning;
    }

    /**
     * 入力履歴を取得
     */
    getInputHistory(): string[] {
        return [...this.inputHistory];
    }

    /**
     * クリーンアップ
     */
    dispose() {
        this.stop();
        this.removeAllListeners();
    }
}