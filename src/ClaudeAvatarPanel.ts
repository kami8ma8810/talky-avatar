import * as vscode from 'vscode';
import { ClaudeProcessManager, ClaudeOutput } from './claude-integration/ClaudeProcessManager';
import { ClaudeOutputParser } from './claude-integration/OutputParser';

export class ClaudeAvatarPanel {
    public static currentPanel: ClaudeAvatarPanel | undefined;
    public static readonly viewType = 'claudeAvatar';

    private readonly _panel: vscode.WebviewPanel;
    private readonly _extensionUri: vscode.Uri;
    private _disposables: vscode.Disposable[] = [];
    
    private claudeManager: ClaudeProcessManager;
    private outputParser: ClaudeOutputParser;

    public static createOrShow(extensionUri: vscode.Uri) {
        const column = vscode.ViewColumn.Two;

        if (ClaudeAvatarPanel.currentPanel) {
            ClaudeAvatarPanel.currentPanel._panel.reveal(column);
            return;
        }

        const panel = vscode.window.createWebviewPanel(
            ClaudeAvatarPanel.viewType,
            '🤖 Claude + Avatar',
            column,
            {
                enableScripts: true,
                retainContextWhenHidden: true,
                localResourceRoots: [
                    vscode.Uri.joinPath(extensionUri, 'media'),
                    vscode.Uri.joinPath(extensionUri, 'out', 'webview')
                ]
            }
        );

        ClaudeAvatarPanel.currentPanel = new ClaudeAvatarPanel(panel, extensionUri);
    }

    private constructor(panel: vscode.WebviewPanel, extensionUri: vscode.Uri) {
        this._panel = panel;
        this._extensionUri = extensionUri;
        
        // Claude連携を初期化
        this.claudeManager = new ClaudeProcessManager();
        this.outputParser = new ClaudeOutputParser();

        this._update();
        this.setupClaudeIntegration();
        this.setupWebviewMessageHandling();

        this._panel.onDidDispose(() => this.dispose(), null, this._disposables);
    }

    private setupClaudeIntegration() {
        // Claudeプロセスマネージャーのイベントをリッスン
        this.claudeManager.on('output', (output: ClaudeOutput) => {
            // 出力をパース
            const parsed = this.outputParser.parseResponse(output.text);
            
            // Webviewに送信
            this._panel.webview.postMessage({
                type: 'claudeOutput',
                text: parsed.content,
                emotion: parsed.emotion || output.emotion,
                outputType: parsed.type,
                isStreaming: parsed.metadata?.isStreaming
            });

            // 口パクシーケンスを生成
            const lipSync = this.outputParser.generateLipSyncSequence(parsed.content);
            this._panel.webview.postMessage({
                type: 'lipSync',
                sequence: lipSync
            });
        });

        this.claudeManager.on('started', () => {
            this._panel.webview.postMessage({
                type: 'status',
                status: 'connected',
                message: 'Claude is running'
            });
        });

        this.claudeManager.on('error', (error: Error) => {
            this._panel.webview.postMessage({
                type: 'status',
                status: 'error',
                message: error.message
            });
        });

        // Claudeを自動起動
        this.claudeManager.start();
    }

    private setupWebviewMessageHandling() {
        this._panel.webview.onDidReceiveMessage(
            message => {
                switch (message.type) {
                    case 'sendToClaude':
                        this.claudeManager.sendInput(message.text);
                        break;
                    
                    case 'startClaude':
                        this.claudeManager.start();
                        break;
                    
                    case 'stopClaude':
                        this.claudeManager.stop();
                        break;
                    
                    case 'error':
                        vscode.window.showErrorMessage(message.message);
                        break;
                }
            },
            null,
            this._disposables
        );
    }

    private _update() {
        const webview = this._panel.webview;
        this._panel.title = '🤖 Claude + Avatar';
        this._panel.webview.html = this._getHtmlForWebview(webview);
    }

    private _getHtmlForWebview(webview: vscode.Webview) {
        const scriptUri = webview.asWebviewUri(vscode.Uri.joinPath(this._extensionUri, 'out', 'webview', 'claudeIntegration.js'));
        const styleUri = webview.asWebviewUri(vscode.Uri.joinPath(this._extensionUri, 'media', 'style.css'));

        const nonce = getNonce();

        return `<!DOCTYPE html>
            <html lang="ja">
            <head>
                <meta charset="UTF-8">
                <meta name="viewport" content="width=device-width, initial-scale=1.0">
                <meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src ${webview.cspSource} 'unsafe-inline'; img-src ${webview.cspSource}; script-src 'nonce-${nonce}';">
                <link href="${styleUri}" rel="stylesheet">
                <title>Claude + Avatar</title>
                <style>
                    .integration-container {
                        display: grid;
                        grid-template-columns: 1fr 400px;
                        gap: 20px;
                        height: 100vh;
                        padding: 20px;
                    }
                    
                    .claude-panel {
                        display: flex;
                        flex-direction: column;
                    }
                    
                    .claude-output {
                        flex: 1;
                        background: #1e1e1e;
                        border: 1px solid #464647;
                        border-radius: 8px;
                        padding: 15px;
                        overflow-y: auto;
                        font-family: 'Monaco', 'Menlo', monospace;
                        font-size: 13px;
                        line-height: 1.5;
                    }
                    
                    .claude-input {
                        margin-top: 15px;
                        display: flex;
                        gap: 10px;
                    }
                    
                    .claude-input textarea {
                        flex: 1;
                        background: #2d2d30;
                        color: #cccccc;
                        border: 1px solid #464647;
                        border-radius: 4px;
                        padding: 10px;
                        font-family: monospace;
                        resize: vertical;
                        min-height: 60px;
                    }
                    
                    .avatar-panel {
                        display: flex;
                        flex-direction: column;
                        align-items: center;
                    }
                    
                    .status-bar {
                        width: 100%;
                        padding: 10px;
                        background: #2d2d30;
                        border-radius: 4px;
                        margin-bottom: 15px;
                        display: flex;
                        align-items: center;
                        gap: 10px;
                    }
                    
                    .status-indicator {
                        width: 10px;
                        height: 10px;
                        border-radius: 50%;
                        background: #4caf50;
                    }
                    
                    .status-indicator.disconnected {
                        background: #f44336;
                    }
                    
                    .status-indicator.thinking {
                        background: #ff9800;
                        animation: pulse 1s infinite;
                    }
                    
                    @keyframes pulse {
                        0%, 100% { opacity: 1; }
                        50% { opacity: 0.5; }
                    }
                    
                    .claude-message {
                        margin-bottom: 10px;
                        padding: 8px;
                        border-left: 3px solid #007acc;
                        background: rgba(0, 122, 204, 0.1);
                    }
                    
                    .user-message {
                        border-left-color: #4caf50;
                        background: rgba(76, 175, 80, 0.1);
                    }
                </style>
            </head>
            <body>
                <div class="integration-container">
                    <div class="claude-panel">
                        <div class="claude-output" id="claude-output">
                            <div class="claude-message">
                                🤖 Claude Avatar Integration Ready!<br>
                                Type your message below and press Enter to send to Claude.
                            </div>
                        </div>
                        <div class="claude-input">
                            <textarea id="claude-input" placeholder="Ask Claude anything..." 
                                onkeydown="if(event.key === 'Enter' && !event.shiftKey) { event.preventDefault(); sendToClaude(); }"></textarea>
                            <button onclick="sendToClaude()">Send</button>
                        </div>
                    </div>
                    
                    <div class="avatar-panel">
                        <div class="status-bar">
                            <div class="status-indicator" id="status-indicator"></div>
                            <span id="status-text">Connecting to Claude...</span>
                        </div>
                        <canvas id="avatar-canvas" width="400" height="400"></canvas>
                    </div>
                </div>
                
                <script nonce="${nonce}">
                    const vscode = acquireVsCodeApi();
                    
                    function sendToClaude() {
                        const input = document.getElementById('claude-input');
                        const text = input.value.trim();
                        
                        if (text) {
                            // ユーザーメッセージを表示
                            addMessage(text, 'user');
                            
                            // Claudeに送信
                            vscode.postMessage({
                                type: 'sendToClaude',
                                text: text
                            });
                            
                            input.value = '';
                        }
                    }
                    
                    function addMessage(text, type = 'claude') {
                        const output = document.getElementById('claude-output');
                        const messageDiv = document.createElement('div');
                        messageDiv.className = type === 'user' ? 'user-message claude-message' : 'claude-message';
                        messageDiv.textContent = (type === 'user' ? '👤 You: ' : '🤖 Claude: ') + text;
                        output.appendChild(messageDiv);
                        output.scrollTop = output.scrollHeight;
                    }
                    
                    // VS Codeからのメッセージを処理
                    window.addEventListener('message', event => {
                        const message = event.data;
                        
                        switch (message.type) {
                            case 'claudeOutput':
                                addMessage(message.text);
                                break;
                                
                            case 'status':
                                updateStatus(message.status, message.message);
                                break;
                        }
                    });
                    
                    function updateStatus(status, message) {
                        const indicator = document.getElementById('status-indicator');
                        const text = document.getElementById('status-text');
                        
                        indicator.className = 'status-indicator ' + status;
                        text.textContent = message;
                    }
                </script>
                <script nonce="${nonce}" src="${scriptUri}"></script>
            </body>
            </html>`;
    }

    public dispose() {
        ClaudeAvatarPanel.currentPanel = undefined;
        
        this.claudeManager.dispose();
        this._panel.dispose();

        while (this._disposables.length) {
            const x = this._disposables.pop();
            if (x) {
                x.dispose();
            }
        }
    }
}

function getNonce() {
    let text = '';
    const possible = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    for (let i = 0; i < 32; i++) {
        text += possible.charAt(Math.floor(Math.random() * possible.length));
    }
    return text;
}