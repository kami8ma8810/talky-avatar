# ClaudeCode連携方法の選択肢

## 現在の状態
- ✅ アバター表示機能は完成
- ❌ ClaudeCodeとの連携は未実装

## 連携方法の選択肢

### 1. 🎯 簡易的な方法（すぐ実装可能）
**ユーザーが手動でテキストを入力**
```
[入力ボックス] → [アバターが口パク]
```
- ユーザーがClaudeCodeの応答をコピペ
- 拡張機能内のテキストボックスに貼り付け
- アバターが口パクで表現

### 2. 📋 クリップボード監視（中級）
**自動でクリップボードを監視**
```
ClaudeCode → [コピー] → 自動検出 → [アバター反応]
```
- ClaudeCodeの応答をコピーすると自動で反応
- バックグラウンドで監視

### 3. 🔧 ClaudeCode SDK連携（上級）
**ClaudeCode SDKを使用**
```typescript
import { ClaudeSDKClient } from '@anthropic-ai/claude-code';

// ClaudeCodeのストリームを直接取得
const client = new ClaudeSDKClient();
for await (const message of client.stream()) {
    // アバターに送信
}
```

### 4. 🌐 プロキシサーバー方式（最上級）
**ローカルプロキシサーバーを立てる**
```
ClaudeCode → Proxy Server → VS Code Extension
```
- すべての通信を傍受
- 完全な制御が可能

## 推奨：まず簡単な方法から

### 実装案：テキスト入力ボックスを追加

1. アバターパネルに入力欄を追加
2. ユーザーがテキストを入力/貼り付け
3. 「話す」ボタンでアバターが口パク

これなら今すぐ実装可能です。