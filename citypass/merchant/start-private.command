#!/bin/zsh
set -eu
cd -- "${0:A:h}"
if [[ -z "${OPENAI_API_KEY:-}" ]]; then
  read -rs 'OPENAI_API_KEY?輸入這個 CityPass 專案專用的 OpenAI API Key（隱藏輸入，不儲存）：'
  print
  export OPENAI_API_KEY
fi
if [[ -z "$OPENAI_API_KEY" ]]; then
  print '尚未輸入金鑰，未啟動。'
  exit 1
fi
citypass_node="$(command -v node || true)"
if [[ -z "$citypass_node" && -x /Applications/ChatGPT.app/Contents/Resources/node ]]; then
  citypass_node=/Applications/ChatGPT.app/Contents/Resources/node
fi
if [[ -z "$citypass_node" ]]; then
  print '需要 Node.js 22 或更新版本。'
  exit 1
fi
exec "$citypass_node" ai-server.mjs
