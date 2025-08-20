#!/bin/bash
# Cursorで拡張機能をテスト実行するスクリプト

echo "🚀 Talky Avatar拡張機能をテスト実行します..."

# ビルドを実行
echo "📦 ビルド中..."
npm run compile

# Cursorで拡張機能を開く
echo "🎮 Cursorで拡張機能を起動中..."
code --extensionDevelopmentPath=/Users/h.kamiyama/GitHub/talky-avatar

echo "✅ 新しいCursorウィンドウが開きます"
echo "📝 コマンドパレット (Cmd+Shift+P) で 'Show Talky Avatar' を実行してください"