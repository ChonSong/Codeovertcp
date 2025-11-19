const commandInput = document.getElementById('commandInput');
const sendButton = document.getElementById('sendButton');
const clearButton = document.getElementById('clearButton');
const micButton = document.getElementById('micButton');
const micStatus = document.getElementById('micStatus');
const logList = document.getElementById('log');
const logEntryTemplate = document.getElementById('logEntryTemplate');
const fileViewer = document.getElementById('fileViewer');
const filePathLabel = document.getElementById('filePath');
const fileTree = document.getElementById('fileTree');
const refreshFilesButton = document.getElementById('refreshFiles');
const editPathInput = document.getElementById('editPath');
const editContentInput = document.getElementById('editContent');
const loadFileButton = document.getElementById('loadFileButton');
const saveFileButton = document.getElementById('saveFileButton');

let recognition;
let isListening = false;

const supportsSpeech =
  'webkitSpeechRecognition' in window || 'SpeechRecognition' in window;

const setMicStatus = (message) => {
  micStatus.textContent = message;
};

const appendLog = (command, response) => {
  const entry = logEntryTemplate.content.firstElementChild.cloneNode(true);
  entry.querySelector('.log-command').textContent = command;
  entry.querySelector('.log-response').textContent = response;
  logList.prepend(entry);
};

const renderFileViewer = (path, content) => {
  filePathLabel.textContent = path ?? 'No file selected';
  fileViewer.textContent = content ?? 'No preview available.';
  editPathInput.value = path ?? editPathInput.value;
  if (content) {
    editContentInput.value = content;
  }
};

const renderFileTree = (entries = []) => {
  fileTree.innerHTML = '';
  if (!entries.length) {
    const empty = document.createElement('li');
    empty.textContent = 'No files in this directory.';
    fileTree.appendChild(empty);
    return;
  }

  entries
    .sort((a, b) => {
      if (a.kind === b.kind) {
        return a.name.localeCompare(b.name);
      }
      return a.kind === 'directory' ? -1 : 1;
    })
    .forEach((item) => {
      const li = document.createElement('li');
      li.innerHTML = `<span>${item.path}</span><span class="file-type">${item.kind}</span>`;
      li.addEventListener('click', () => {
        if (item.kind === 'directory') {
          loadDirectory(item.path);
        } else {
          openFile(item.path);
        }
      });
      fileTree.appendChild(li);
    });
};

const request = async (url, options = {}) => {
  const response = await fetch(url, {
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    ...options,
  });
  if (!response.ok) {
    const message = await response.text();
    throw new Error(message || 'Request failed');
  }
  return response.json();
};

const invokeAgent = async (command) =>
  request('/api/agent', {
    method: 'POST',
    body: JSON.stringify({ command }),
  });

const loadDirectory = async (path = '.') => {
  try {
    const data = await request(`/api/files?path=${encodeURIComponent(path)}`);
    renderFileTree(data.entries);
    appendLog(`list files ${path}`, `Found ${data.count} items.`);
  } catch (error) {
    appendLog('list files', `Failed: ${error.message}`);
  }
};

const openFile = async (path) => {
  try {
    const data = await request('/api/file/read', {
      method: 'POST',
      body: JSON.stringify({ path }),
    });
    renderFileViewer(data.path, data.content);
    appendLog(`open file ${path}`, 'Opened successfully.');
  } catch (error) {
    appendLog(`open file ${path}`, `Failed: ${error.message}`);
  }
};

const sendCommand = async () => {
  const command = commandInput.value.trim();
  if (!command) {
    return;
  }
  sendButton.disabled = true;
  try {
    const result = await invokeAgent(command);
    appendLog(command, result.message ?? 'No response message');

    if (result.content && result.path) {
      renderFileViewer(result.path, result.content);
    }
    if (Array.isArray(result.files)) {
      renderFileTree(result.files);
    }
  } catch (error) {
    appendLog(command, `Error: ${error.message}`);
  } finally {
    sendButton.disabled = false;
  }
};

const initializeSpeech = () => {
  if (!supportsSpeech) {
    micButton.disabled = true;
    setMicStatus('Speech recognition not supported in this browser.');
    return;
  }

  const SpeechRecognition =
    window.SpeechRecognition || window.webkitSpeechRecognition;
  recognition = new SpeechRecognition();
  recognition.lang = 'en-US';
  recognition.interimResults = true;
  recognition.maxAlternatives = 1;

  recognition.onstart = () => {
    isListening = true;
    micButton.textContent = 'Stop Listening';
    setMicStatus('Listening… speak a command.');
  };

  recognition.onerror = (event) => {
    setMicStatus(`Speech error: ${event.error}`);
  };

  recognition.onend = () => {
    isListening = false;
    micButton.textContent = 'Start Listening';
    setMicStatus('Speech recognition idle');
  };

  recognition.onresult = (event) => {
    let transcript = '';
    for (let i = event.resultIndex; i < event.results.length; i += 1) {
      transcript += event.results[i][0].transcript;
    }
    commandInput.value = transcript.trim();
    if (event.results[event.results.length - 1].isFinal) {
      setMicStatus('Command captured. Tap send to execute.');
    }
  };
};

const toggleMicrophone = () => {
  if (!recognition) {
    return;
  }
  if (isListening) {
    recognition.stop();
    return;
  }
  recognition.start();
};

const loadFileIntoEditor = async () => {
  const path = editPathInput.value.trim();
  if (!path) {
    appendLog('load file', 'Please provide a path.');
    return;
  }
  await openFile(path);
};

const saveEditorFile = async () => {
  const path = editPathInput.value.trim();
  const content = editContentInput.value;
  if (!path) {
    appendLog('save file', 'Please provide a path to save.');
    return;
  }
  try {
    await request('/api/file/write', {
      method: 'POST',
      body: JSON.stringify({ path, content }),
    });
    appendLog(`write file ${path}`, 'Saved successfully.');
  } catch (error) {
    appendLog(`write file ${path}`, `Failed: ${error.message}`);
  }
};

clearButton.addEventListener('click', () => {
  commandInput.value = '';
});

sendButton.addEventListener('click', sendCommand);
commandInput.addEventListener('keydown', (event) => {
  if ((event.metaKey || event.ctrlKey) && event.key === 'Enter') {
    event.preventDefault();
    sendCommand();
  }
});

micButton.addEventListener('click', toggleMicrophone);
refreshFilesButton.addEventListener('click', () => loadDirectory('.'));
loadFileButton.addEventListener('click', loadFileIntoEditor);
saveFileButton.addEventListener('click', saveEditorFile);

initializeSpeech();
loadDirectory('.');

