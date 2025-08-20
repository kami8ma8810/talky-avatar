import * as assert from 'assert';
import * as vscode from 'vscode';

suite('Extension Test Suite', () => {
    vscode.window.showInformationMessage('Start all tests.');

    test('Extension should be present', () => {
        assert.ok(vscode.extensions.getExtension('talky-avatar.talky-avatar'));
    });

    test('Should register all commands', async () => {
        const commands = await vscode.commands.getCommands();
        
        assert.ok(commands.includes('talkyAvatar.showAvatar'), 'showAvatar command should be registered');
        assert.ok(commands.includes('talkyAvatar.hideAvatar'), 'hideAvatar command should be registered');
        assert.ok(commands.includes('talkyAvatar.testAnimation'), 'testAnimation command should be registered');
    });

    test('Should have configuration properties', () => {
        const config = vscode.workspace.getConfiguration('talkyAvatar');
        
        // Check that configuration properties exist
        assert.ok(config.has('character'), 'character config should exist');
        assert.ok(config.has('claudeIntegration'), 'claudeIntegration config should exist');
        assert.ok(config.has('emotionDetection'), 'emotionDetection config should exist');
        assert.ok(config.has('lipSyncMode'), 'lipSyncMode config should exist');
        assert.ok(config.has('speechSpeed'), 'speechSpeed config should exist');
    });

    test('Character configuration should have valid default', () => {
        const config = vscode.workspace.getConfiguration('talkyAvatar');
        const character = config.get('character');
        
        assert.ok(['male1', 'male2', 'female1', 'female2', 'robot'].includes(character as string),
            'Default character should be valid');
    });

    test('Lip sync mode should have valid default', () => {
        const config = vscode.workspace.getConfiguration('talkyAvatar');
        const lipSyncMode = config.get('lipSyncMode');
        
        assert.ok(['phoneme', 'random', 'simple'].includes(lipSyncMode as string),
            'Default lip sync mode should be valid');
    });

    test('Speech speed should be in valid range', () => {
        const config = vscode.workspace.getConfiguration('talkyAvatar');
        const speechSpeed = config.get('speechSpeed') as number;
        
        assert.ok(speechSpeed >= 0.5 && speechSpeed <= 2.0,
            'Speech speed should be between 0.5 and 2.0');
    });
});