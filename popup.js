document.addEventListener("DOMContentLoaded", async () => {
  // DOM Elements
  const setupView = document.getElementById("setup-view");
  const mainView = document.getElementById("main-view");
  const apiKeyInput = document.getElementById("api-key-input");
  const saveKeyBtn = document.getElementById("save-key-btn");
  const settingsBtn = document.getElementById("settings-btn");
  
  const loading = document.getElementById("loading");
  const errorMessage = document.getElementById("error-message");
  const resultContent = document.getElementById("result-content");
  const emptyState = document.getElementById("empty-state");
  const copyBtn = document.getElementById("copy-btn");

  const explanationText = document.getElementById("explanation-text");
  const summaryText = document.getElementById("summary-text");
  const exampleText = document.getElementById("example-text");

  let currentApiKey = "";
  let fullResponseText = "";

  // 1. Initialize and Check API Key
  const storage = await chrome.storage.local.get(["geminiApiKey"]);
  if (storage.geminiApiKey) {
    currentApiKey = storage.geminiApiKey;
    showView(mainView);
    processSelectedText();
  } else {
    showView(setupView);
  }

  // 2. Event Listeners
  saveKeyBtn.addEventListener("click", async () => {
    const key = apiKeyInput.value.trim();
    if (key) {
      await chrome.storage.local.set({ geminiApiKey: key });
      currentApiKey = key;
      showView(mainView);
      processSelectedText();
    }
  });

  settingsBtn.addEventListener("click", () => {
    apiKeyInput.value = currentApiKey;
    showView(setupView);
  });

  copyBtn.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(fullResponseText);
      const originalText = copyBtn.innerText;
      copyBtn.innerText = "✅ Copied!";
      setTimeout(() => { copyBtn.innerText = originalText; }, 2000);
    } catch (err) {
      showError("Failed to copy text.");
    }
  });

  // 3. Core Logic: Get Text and Call API
  async function processSelectedText() {
    hideAllStates();
    showState(loading);

    try {
      let textToExplain = "";

      // Check if text was passed from the context menu (Right-click)
      const storageText = await chrome.storage.local.get(["pendingText"]);
      if (storageText.pendingText) {
        textToExplain = storageText.pendingText;
        // Clear it so it doesn't run again next time popup opens
        await chrome.storage.local.remove("pendingText"); 
      } else {
        // Otherwise, ask the active tab for currently highlighted text
        const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
        if (tab) {
          const response = await chrome.tabs.sendMessage(tab.id, { action: "getSelection" }).catch(() => null);
          if (response && response.text) {
            textToExplain = response.text;
          }
        }
      }

      if (!textToExplain) {
        hideAllStates();
        showState(emptyState);
        return;
      }

      await fetchExplanation(textToExplain);

    } catch (error) {
      showError(error.message || "An unexpected error occurred.");
    }
  }

  // 4. API Integration
  async function fetchExplanation(text) {
    // UPDATED: Now using gemini-2.5-flash
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${currentApiKey}`;
    
    // We enforce JSON output so we can easily map the response to our UI sections
    const prompt = `Explain the following text in very simple terms (ELI5). Provide a short summary, and a simple real-world example. 
    Format your response strictly as a JSON object with exactly three keys: "explanation", "summary", and "example".
    
    Text to explain: "${text}"`;

    const requestBody = {
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: { 
        response_mime_type: "application/json" 
      }
    };

    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(requestBody)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error?.message || "Failed to communicate with Gemini API.");
      }

      // Parse the JSON returned by Gemini
      const aiResponseText = data.candidates[0].content.parts[0].text;
      const parsedData = JSON.parse(aiResponseText);

      // Update UI
      explanationText.textContent = parsedData.explanation;
      summaryText.textContent = parsedData.summary;
      exampleText.textContent = parsedData.example;

      // Prepare text for clipboard copy
      fullResponseText = `Explanation:\n${parsedData.explanation}\n\nSummary:\n${parsedData.summary}\n\nExample:\n${parsedData.example}`;

      hideAllStates();
      showState(resultContent);

    } catch (error) {
      showError("Could not generate explanation. Ensure your API key is valid. Details: " + error.message);
    }
  }

  // 5. Utility Functions
  function showView(viewElement) {
    setupView.classList.add("hidden");
    mainView.classList.add("hidden");
    viewElement.classList.remove("hidden");
  }

  function hideAllStates() {
    loading.classList.add("hidden");
    errorMessage.classList.add("hidden");
    resultContent.classList.add("hidden");
    emptyState.classList.add("hidden");
  }

  function showState(element) {
    element.classList.remove("hidden");
  }

  function showError(msg) {
    hideAllStates();
    errorMessage.textContent = msg;
    showState(errorMessage);
  }
});