import * as vscode from 'vscode';
import { AvatarPanel } from './AvatarPanel';
import { ClaudeAvatarPanel } from './ClaudeAvatarPanel';

export function activate(context: vscode.ExtensionContext) {
    console.log('Talky Avatar extension is now active!');

    const showAvatarCommand = vscode.commands.registerCommand('talkyAvatar.showAvatar', () => {
        AvatarPanel.createOrShow(context.extensionUri);
    });

    const hideAvatarCommand = vscode.commands.registerCommand('talkyAvatar.hideAvatar', () => {
        AvatarPanel.hide();
    });

    const testAnimationCommand = vscode.commands.registerCommand('talkyAvatar.testAnimation', () => {
        AvatarPanel.testAnimation();
    });

    // Claude統合コマンド
    const startClaudeWithAvatarCommand = vscode.commands.registerCommand('talkyAvatar.startClaudeWithAvatar', () => {
        ClaudeAvatarPanel.createOrShow(context.extensionUri);
    });

    context.subscriptions.push(showAvatarCommand, hideAvatarCommand, testAnimationCommand, startClaudeWithAvatarCommand);

    vscode.workspace.onDidChangeConfiguration((e) => {
        if (e.affectsConfiguration('talkyAvatar')) {
            AvatarPanel.updateConfiguration();
        }
    });

    AvatarPanel.createOrShow(context.extensionUri);
}

export function deactivate() {
    AvatarPanel.dispose();
}