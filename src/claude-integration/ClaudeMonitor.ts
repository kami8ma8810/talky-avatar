import * as vscode from 'vscode';
import * as fs from 'fs';
import * as path from 'path';
import * as os from 'os';

export class ClaudeMonitor {
    private watcher: fs.FSWatcher | null = null;
    private onTextCallback: ((text: string) => void) | null = null;

    constructor() {
        // ClaudeCodeのログやストリームを監視する
    }

    /**
     * ClaudeCodeの出力を監視開始
     */
    public startMonitoring(callback: (text: string) => void) {
        this.onTextCallback = callback;
        
        // 方法1: ClaudeCodeのログファイルを監視
        const claudeLogPath = path.join(os.homedir(), '.claude', 'logs');
        
        // 方法2: クリップボードを監視（ユーザーがコピーした時）
        this.watchClipboard();
        
        // 方法3: ファイルシステムイベントを監視
        this.watchFileSystem(claudeLogPath);
    }

    /**
     * クリップボード監視（簡易実装）
     */
    private watchClipboard() {
        // クリップボード監視は定期的にポーリング
        setInterval(async () => {
            try {
                await vscode.env.clipboard.readText();
                // 簡単な実装のため、毎回処理（実際は前回の値と比較すべき）
                // if (text && this.onTextCallback) {
                //     this.onTextCallback(text);
                // }
            } catch (error) {
                // クリップボード読み取りエラーは無視
            }
        }, 5000); // 5秒ごとにチェック
    }

    /**
     * ファイルシステム監視
     */
    private watchFileSystem(logPath: string) {
        if (fs.existsSync(logPath)) {
            this.watcher = fs.watch(logPath, (eventType, filename) => {
                if (eventType === 'change' && filename) {
                    // ログファイルの変更を検出
                    const filePath = path.join(logPath, filename);
                    this.readLatestContent(filePath);
                }
            });
        }
    }

    /**
     * 最新のコンテンツを読み取る
     */
    private readLatestContent(filePath: string) {
        try {
            const content = fs.readFileSync(filePath, 'utf-8');
            // 最新の行を取得
            const lines = content.split('\n');
            const lastLine = lines[lines.length - 1] || lines[lines.length - 2];
            
            if (lastLine && this.onTextCallback) {
                this.onTextCallback(lastLine);
            }
        } catch (error) {
            console.error('Failed to read Claude log:', error);
        }
    }

    /**
     * 手動でテキストを送信（デモ用）
     */
    public sendDemoText(text: string) {
        if (this.onTextCallback) {
            this.onTextCallback(text);
        }
    }

    /**
     * 監視を停止
     */
    public stopMonitoring() {
        if (this.watcher) {
            this.watcher.close();
            this.watcher = null;
        }
    }
}