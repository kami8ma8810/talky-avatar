# Talky Avatar 動作確認手順

## Cursorでのテスト

### 1. 拡張機能の起動
1. Cursorを開く
2. **Cmd+Shift+P** でコマンドパレットを開く
3. **Run: Start Debugging** または **F5**キーを押す
4. 新しいVS Codeウィンドウ（拡張機能開発ホスト）が開く

### 2. 基本的なアバター表示のテスト
新しいウィンドウで：
1. **Cmd+Shift+P** でコマンドパレットを開く
2. **Talky Avatar: Show Talky Avatar** を実行
   - アバターパネルが右側に表示される
   - プロセルジェネレーターで作成された pixel art アバターが表示される

### 3. アニメーションのテスト
1. **Cmd+Shift+P** でコマンドパレットを開く
2. **Talky Avatar: Test Avatar Animation** を実行
   - アバターが自動的に口パクとエモーション変化を行う

### 4. ClaudeCode統合のテスト
1. **Cmd+Shift+P** でコマンドパレットを開く
2. **Talky Avatar: Start Claude with Avatar** を実行
   - 統合されたClaude + Avatarパネルが開く
   - ターミナルにClaudeの起動メッセージが表示される

### 注意事項
- ClaudeCodeがインストールされていない場合、エラーメッセージが表示されます
- インストール方法: `npm install -g @anthropic-ai/claude-code`

## コマンドラインでのテスト

### 1. 開発用サーバーの起動
```bash
# watchモードで起動（ファイル変更を自動検出）
npm run watch
```

### 2. 別のターミナルで拡張機能を起動
```bash
# VS Code/Cursorで拡張機能を開く
code --extensionDevelopmentPath=.
# または
cursor --extensionDevelopmentPath=.
```

## 機能確認チェックリスト

### 基本機能
- [ ] アバターの表示
- [ ] キャラクター切り替え（設定から変更）
- [ ] 口パクアニメーション
- [ ] 瞬きアニメーション
- [ ] エモーション変化（happy/sad/angry/surprised/neutral）

### ClaudeCode統合
- [ ] Claudeプロセスの起動
- [ ] ユーザー入力の送信
- [ ] Claudeからの出力受信
- [ ] 出力に応じたアバターの反応
- [ ] エラー時の適切な表示

### パフォーマンス
- [ ] 30FPSでの安定した描画
- [ ] CPU使用率が低い
- [ ] メモリリークがない

## トラブルシューティング

### アバターが表示されない場合
1. コンソールログを確認（開発者ツール: Cmd+Option+I）
2. Webviewのセキュリティポリシーを確認
3. canvas要素が正しく作成されているか確認

### ClaudeCodeが起動しない場合
1. ClaudeCodeがインストールされているか確認
   ```bash
   which claude
   ```
2. PATHが通っているか確認
3. ターミナルの権限設定を確認

### アニメーションがカクつく場合
1. 他の拡張機能を無効化して再テスト
2. requestAnimationFrameが正しく動作しているか確認
3. Canvas描画の最適化を検討