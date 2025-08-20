# Talky Avatar - VS Code拡張機能

ClaudeCodeと連動する口パク・表情アバターをVS Code内に表示する拡張機能です。

## 機能

- 🎭 5種類のキャラクターから選択可能
- 💬 テキストに連動した口パクアニメーション
- 😊 感情検出による表情変化（喜怒哀楽＋驚き）
- 👀 自然な瞬きアニメーション
- 🎮 低負荷な30fps Canvas2D描画
- 🤖 ClaudeCode連携対応（将来実装）

## キャラクター

1. **male1** - 男1（好青年）
2. **male2** - 男2（チャラ・金髪）
3. **female1** - 女1（明るめ、かわいい）
4. **female2** - 女2（落ち着き、黒髪）
5. **robot** - ロボット（無機質・LED風の目）

## インストール

```bash
# 依存関係のインストール
npm install

# ビルド
npm run compile

# VS Codeで拡張機能を実行
F5キーを押してデバッグ実行
```

## 使い方

1. コマンドパレット（Cmd/Ctrl+Shift+P）を開く
2. 「Show Talky Avatar」を実行
3. 設定からキャラクターを選択

### コマンド

- `talkyAvatar.showAvatar` - アバターを表示
- `talkyAvatar.hideAvatar` - アバターを非表示
- `talkyAvatar.testAnimation` - テストアニメーションを実行

### 設定

- `talkyAvatar.character` - 使用するキャラクター（male1/male2/female1/female2/robot）
- `talkyAvatar.claudeIntegration` - ClaudeCode連携の有効/無効
- `talkyAvatar.emotionDetection` - 感情検出の有効/無効
- `talkyAvatar.lipSyncMode` - 口パクモード（phoneme/random/simple）
- `talkyAvatar.speechSpeed` - 口パクスピード（0.5-2.0）

## スプライトアトラス仕様

各キャラクターのスプライトアトラスは512×256ピクセルのWebP画像です。

### レイアウト（64×64タイル）

```
Row 0 (y=0)   : 口 [close, A, I, U, E, O, (未使用×2)]
Row 1 (y=64)  : 目 [open, close, (未使用×6)]
Row 2 (y=128) : 眉 [neutral, happy, sad, angry, surprised, (未使用×3)]
Row 3 (y=192) : 予備（将来の拡張用）
```

### アトラス作成ガイド

1. **サイズ**: 512×256ピクセル（WebP形式推奨）
2. **タイル**: 64×64ピクセルの固定グリッド
3. **スタイル**: シンプルなフラットデザイン
4. **背景**: 透過PNG or WebP
5. **ファイルサイズ**: 300KB以下推奨

#### 口の形状ガイド

- **close**: 閉じた口
- **A**: 縦に大きく開く（「あ」の形）
- **I**: 横に細く（「い」の形）
- **U**: 丸め（「う」の形）
- **E**: 横広め（「え」の形）
- **O**: 円形（「お」の形）

#### 表情ガイド

- **neutral**: 通常
- **happy**: 喜び（眉を少し上げる）
- **sad**: 悲しみ（眉を少し下げる）
- **angry**: 怒り（眉を斜め下げ）
- **surprised**: 驚き（眉を上げて目を丸く）

## ClaudeCode連携（将来実装）

ClaudeCodeのSDKを使用してリアルタイムでテキストストリームを取得し、アバターと連動させます。

### 連携の仕組み

1. ClaudeCode SDKからストリーミングレスポンスを取得
2. テキストを解析して感情と音素を抽出
3. アバターの表情と口パクをリアルタイム更新

### テキスト解析

- **感情検出**: キーワードマッチング＋文脈解析
- **音素変換**: 日本語かな→母音マッピング、英語→フォニックス変換

## 開発

### プロジェクト構造

```
talky-avatar/
├── src/
│   ├── extension.ts           # VS Code拡張機能エントリポイント
│   ├── AvatarPanel.ts         # Webviewパネル管理
│   └── webview/
│       ├── main.ts            # Webviewメインロジック
│       ├── renderer/
│       │   ├── IAvatarRenderer.ts    # レンダラーインターフェース
│       │   └── Canvas2DRenderer.ts   # Canvas2D実装
│       └── claude/
│           └── TextAnalyzer.ts       # テキスト解析
├── media/
│   ├── style.css              # Webviewスタイル
│   └── characters/
│       ├── characters.json    # キャラクター定義
│       └── *.webp             # スプライトアトラス
└── package.json
```

### ビルド

```bash
# 開発ビルド
npm run compile

# プロダクションビルド
npm run package

# ウォッチモード
npm run watch
```

### テスト

```bash
# テスト実行
npm test

# Lintチェック
npm run lint
```

## パフォーマンス

- **FPS**: 30fps固定
- **CPU使用率**: 2-6%（目標値）
- **メモリ**: < 50MB
- **描画最適化**: 
  - 固定スプライトマップテーブル
  - 最小限のdrawImage呼び出し（3-5回/フレーム）
  - requestAnimationFrame制御

## ライセンス

MIT

## 貢献

プルリクエストを歓迎します！

1. このリポジトリをフォーク
2. 機能ブランチを作成（`git checkout -b feature/amazing-feature`）
3. 変更をコミット（`git commit -m 'feat: 素晴らしい機能を追加'`）
4. ブランチにプッシュ（`git push origin feature/amazing-feature`）
5. プルリクエストを作成

## 今後の予定

- [ ] ClaudeCode SDK統合
- [ ] 音声合成連携（Web Speech API）
- [ ] 3Dアバター対応（Three.js/WebGL）
- [ ] Live2D統合
- [ ] VRMモデル対応
- [ ] より高度な感情認識
- [ ] ジェスチャー生成