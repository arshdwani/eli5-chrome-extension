# 🧠 ELI5 Anywhere - Chrome Extension

A lightweight, powerful Chrome Extension that brings AI-powered explanations directly to any webpage. Highlight complex text, right-click, and instantly get an "Explain Like I'm 5" (ELI5) breakdown, a short summary, and a real-world example.

## ✨ Features
* **Instant Context:** Highlight text on any website and trigger the extension via the right-click context menu.
* **Bring Your Own Key (BYOK):** Securely uses your personal Google Gemini API key stored locally in the browser.
* **Structured AI Responses:** Leverages `gemini-2.5-flash` with strict JSON formatting to guarantee reliable UI rendering.
* **Clean UI:** Minimalist, native-feeling Chrome interface with a built-in copy-to-clipboard function.

## 🛠️ Tech Stack
* **Frontend:** HTML, CSS, Vanilla JavaScript (Manifest V3)
* **AI Integration:** Google Gemini API (`gemini-2.5-flash`)
* **Browser APIs:** `chrome.contextMenus`, `chrome.storage.local`, `chrome.scripting`

## 🚀 Installation (Developer Mode)
1. Clone this repository or download the ZIP.
2. Open Google Chrome and navigate to `chrome://extensions/`.
3. Toggle on **Developer mode** in the top right corner.
4. Click **Load unpacked** and select the `eli5-anywhere` folder.
5. Click the extension icon in your toolbar, enter your free [Google AI Studio API Key](https://aistudio.google.com/), and save.
6. Highlight any text on a webpage, right-click, and select "Explain Simply"!

## 🔒 Privacy
This extension operates entirely locally. Your API key is stored locally in your browser and is never sent to any external servers other than Google's official Generative AI endpoints.