import * as vscode from 'vscode';
import { ClaudeMonitor } from './claude-integration/ClaudeMonitor';

export class AvatarPanel {
    public static currentPanel: AvatarPanel | undefined;
    public static readonly viewType = 'talkyAvatar';

    private readonly _panel: vscode.WebviewPanel;
    private readonly _extensionUri: vscode.Uri;
    private _disposables: vscode.Disposable[] = [];
    private _claudeMonitor: ClaudeMonitor;

    public static createOrShow(extensionUri: vscode.Uri) {
        const column = vscode.ViewColumn.Two;

        if (AvatarPanel.currentPanel) {
            AvatarPanel.currentPanel._panel.reveal(column);
            return;
        }

        const panel = vscode.window.createWebviewPanel(
            AvatarPanel.viewType,
            'Talky Avatar',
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

        AvatarPanel.currentPanel = new AvatarPanel(panel, extensionUri);
    }

    public static hide() {
        if (AvatarPanel.currentPanel) {
            AvatarPanel.currentPanel._panel.dispose();
        }
    }

    public static testAnimation() {
        if (AvatarPanel.currentPanel) {
            AvatarPanel.currentPanel._panel.webview.postMessage({
                type: 'testAnimation'
            });
        }
    }

    public static updateConfiguration() {
        if (AvatarPanel.currentPanel) {
            const config = vscode.workspace.getConfiguration('talkyAvatar');
            AvatarPanel.currentPanel._panel.webview.postMessage({
                type: 'updateConfig',
                config: {
                    character: config.get('character'),
                    claudeIntegration: config.get('claudeIntegration'),
                    emotionDetection: config.get('emotionDetection'),
                    lipSyncMode: config.get('lipSyncMode'),
                    speechSpeed: config.get('speechSpeed')
                }
            });
        }
    }

    public static dispose() {
        AvatarPanel.currentPanel?.dispose();
        AvatarPanel.currentPanel = undefined;
    }

    private constructor(panel: vscode.WebviewPanel, extensionUri: vscode.Uri) {
        this._panel = panel;
        this._extensionUri = extensionUri;
        this._claudeMonitor = new ClaudeMonitor();

        this._update();
        
        // ClaudeCodeの監視を開始
        this._claudeMonitor.startMonitoring((text: string) => {
            this.handleClaudeStream(text);
        });

        this._panel.onDidDispose(() => this.dispose(), null, this._disposables);

        this._panel.onDidChangeViewState(
            () => {
                if (this._panel.visible) {
                    this._update();
                }
            },
            null,
            this._disposables
        );

        this._panel.webview.onDidReceiveMessage(
            message => {
                switch (message.type) {
                    case 'error':
                        vscode.window.showErrorMessage(message.message);
                        break;
                    case 'info':
                        vscode.window.showInformationMessage(message.message);
                        break;
                    case 'claudeStream':
                        this.handleClaudeStream(message.text, message.emotion);
                        break;
                }
            },
            null,
            this._disposables
        );
    }

    private handleClaudeStream(text: string, emotion?: string) {
        this._panel.webview.postMessage({
            type: 'streamText',
            text: text,
            emotion: emotion
        });
    }

    public dispose() {
        AvatarPanel.currentPanel = undefined;

        this._panel.dispose();

        while (this._disposables.length) {
            const x = this._disposables.pop();
            if (x) {
                x.dispose();
            }
        }
    }

    private _update() {
        const webview = this._panel.webview;

        this._panel.title = 'Talky Avatar';
        this._panel.webview.html = this._getHtmlForWebview(webview);
    }

    private _getHtmlForWebview(webview: vscode.Webview) {
        const scriptUri = webview.asWebviewUri(vscode.Uri.joinPath(this._extensionUri, 'out', 'webview', 'main.js'));
        const styleUri = webview.asWebviewUri(vscode.Uri.joinPath(this._extensionUri, 'media', 'style.css'));

        const config = vscode.workspace.getConfiguration('talkyAvatar');
        const currentCharacter = config.get('character', 'male1');

        const nonce = getNonce();

        return `<!DOCTYPE html>
            <html lang="ja">
            <head>
                <meta charset="UTF-8">
                <meta name="viewport" content="width=device-width, initial-scale=1.0">
                <meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src ${webview.cspSource} 'unsafe-inline'; img-src ${webview.cspSource}; script-src 'nonce-${nonce}';">
                <link href="${styleUri}" rel="stylesheet">
                <title>Talky Avatar</title>
            </head>
            <body>
                <div id="avatar-container">
                    <canvas id="avatar-canvas" width="400" height="400"></canvas>
                    <div id="status-indicator"></div>
                </div>
                <div id="controls">
                    <button id="test-btn">テストアニメーション</button>
                    <div id="manual-input" style="margin-top: 20px;">
                        <textarea id="text-input" placeholder="ここにテキストを入力（ClaudeCodeの応答をコピペ）" style="width: 100%; height: 80px; background: #2d2d30; color: #cccccc; border: 1px solid #464647; border-radius: 4px; padding: 8px; font-family: monospace; resize: vertical;"></textarea>
                        <div style="margin-top: 10px; display: flex; gap: 10px;">
                            <button id="speak-btn">🗣️ 話す</button>
                            <select id="emotion-select" style="background: #2d2d30; color: #cccccc; border: 1px solid #464647; border-radius: 4px; padding: 6px;">
                                <option value="neutral">😐 通常</option>
                                <option value="happy">😊 嬉しい</option>
                                <option value="sad">😢 悲しい</option>
                                <option value="angry">😠 怒り</option>
                                <option value="surprised">😲 驚き</option>
                            </select>
                        </div>
                    </div>
                </div>
                <script nonce="${nonce}">
                    const vscode = acquireVsCodeApi();
                    const initialCharacter = "${currentCharacter}";
                </script>
                <script nonce="${nonce}" src="${scriptUri}"></script>
            </body>
            </html>`;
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