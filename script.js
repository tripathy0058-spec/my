const storyMessages = [
  { id: "story-1", from: "auro", text: "Hi Preetika...🌼" },
  { id: "story-2", from: "you", text: "Hello\nWhat's up?" },
  { id: "story-4", from: "auro", text: "..." },
  { id: "story-5", from: "you", text: "..." },
  { id: "story-6", from: "auro", text: "..." },
  { id: "story-7", from: "you", text: "You do not show any effort. How will I know, what is there in my mind?" },
  { id: "story-8", from: "auro", text: "I love you ❤️", delay: 3000 },
  { id: "story-9", from: "you", text: "Thank you." },
  { id: "story-10", from: "auro", text: "Nowadays do you know why I ask you for a video call?" },
  { id: "story-11", from: "you", text: "Why?" },
  { id: "story-12", from: "auro", text: "Becuase..." }
];

const effortCheckpointCount = 6;
const loveVisibleCount = 7;
const conversationStartCount = 8;
const messageInterval = 500;
const storageKey = "our-conversation-progress-v4";
const conversation = document.querySelector("#conversation");
const messageList = document.querySelector("#message-list");
const emptyConversation = document.querySelector("#conversation-empty");
const nextButton = document.querySelector("#next-messages");
const themeToggle = document.querySelector("#theme-toggle");
const songAudio = document.querySelector("#background-audio");
const pageShell = document.querySelector(".page-shell");
const finalScene = document.querySelector("#final-scene");
const openingTrack = "./assets/songs/1.mp3";
const finalTrack = "./assets/songs/2.mp3";
let openingAudioScheduled = false;
let finalAudioScheduled = false;

function readProgress() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) || "null");
    if (!saved || typeof saved !== "object") return {};
    return saved;
  } catch {
    return {};
  }
}

const savedProgress = readProgress();
const state = {
  visibleCount: Number.isInteger(savedProgress.visibleCount)
    ? Math.max(0, Math.min(storyMessages.length, savedProgress.visibleCount))
    : 0,
  effortAcknowledged: savedProgress.effortAcknowledged === true,
  openingAudioDone: savedProgress.openingAudioDone === true,
  continued: savedProgress.continued === true,
  finalScene: savedProgress.finalScene === true,
  timestamps: savedProgress.timestamps && typeof savedProgress.timestamps === "object" ? savedProgress.timestamps : {},
  theme: savedProgress.theme === "dark" ? "dark" : "light"
};

function saveProgress() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(state));
  } catch {}
}

function applyTheme() {
  document.documentElement.dataset.theme = state.theme;
  const nextTheme = state.theme === "dark" ? "light" : "dark";
  themeToggle.setAttribute("aria-label", `Switch to ${nextTheme} mode`);
  themeToggle.title = `Switch to ${nextTheme} mode`;
  document.querySelector('meta[name="theme-color"]').content = state.theme === "dark" ? "#202c33" : "#f0f2f5";
}

function formatTime() {
  return new Intl.DateTimeFormat([], { hour: "numeric", minute: "2-digit" }).format(new Date());
}

function createMessage(message) {
  const bubble = document.createElement("article");
  bubble.className = `message-bubble ${message.from === "you" ? "message-outgoing" : "message-incoming"}`;
  bubble.dataset.messageId = message.id;

  const body = document.createElement("div");
  body.className = "message-body";

  const sender = document.createElement("span");
  sender.className = "message-sender";
  sender.textContent = message.from === "you" ? "You" : "Aurobinda";
  body.append(sender);

  if (message.photo) {
    const photo = document.createElement("img");
    photo.className = "message-photo";
    photo.src = message.photo;
    photo.alt = message.alt || "Shared photo";
    photo.loading = "lazy";
    body.append(photo);
  }

  if (message.text) {
    const text = document.createElement("span");
    text.className = "message-text";
    text.textContent = message.text;
    body.append(text);
  }

  const footer = document.createElement("div");
  footer.className = "message-footer";
  const timestamp = document.createElement("time");
  timestamp.className = "message-time";
  timestamp.textContent = message.time || state.timestamps[message.id] || "";
  footer.append(timestamp);
  body.append(footer);
  bubble.append(body);
  return bubble;
}

function renderMessages() {
  const messages = storyMessages.slice(0, state.visibleCount);
  messageList.replaceChildren();
  conversation.classList.toggle("has-messages", messages.length > 0);

  if (messages.length === 0) {
    messageList.append(emptyConversation);
    emptyConversation.hidden = false;
    return;
  }

  for (const message of messages) messageList.append(createMessage(message));
  conversation.scrollTop = conversation.scrollHeight;
}

async function playTrack(source, playCount = 1) {
  songAudio.pause();
  songAudio.loop = false;
  songAudio.src = source;
  songAudio.load();

  for (let play = 0; play < playCount; play += 1) {
    songAudio.currentTime = 0;
    try {
      await new Promise((resolve, reject) => {
        const handleEnded = () => resolve();
        const handleError = () => reject(new Error("Audio playback failed"));
        songAudio.addEventListener("ended", handleEnded, { once: true });
        songAudio.addEventListener("error", handleError, { once: true });
        songAudio.play().catch((error) => {
          songAudio.removeEventListener("ended", handleEnded);
          songAudio.removeEventListener("error", handleError);
          reject(error);
        });
      });
    } catch {
      return false;
    }
  }
  return true;
}

function showNextButton() {
  nextButton.hidden = false;
}

function showFinalScene() {
  state.finalScene = true;
  saveProgress();
  pageShell.hidden = true;
  finalScene.hidden = false;
}

function startFinalAudio() {
  if (finalAudioScheduled || state.finalScene) return;
  finalAudioScheduled = true;
  window.setTimeout(async () => {
    songAudio.pause();
    songAudio.loop = true;
    songAudio.src = finalTrack;
    songAudio.load();
    songAudio.currentTime = 0;
    try {
      await songAudio.play();
    } catch {}
    window.setTimeout(showFinalScene, 12000);
  }, 1000);
}

function startOpeningAudio() {
  if (openingAudioScheduled || state.openingAudioDone || state.continued) return;
  openingAudioScheduled = true;
  window.setTimeout(async () => {
    const played = await playTrack(openingTrack);
    openingAudioScheduled = false;
    if (played) {
      state.openingAudioDone = true;
      saveProgress();
    }
    if (state.visibleCount >= conversationStartCount && !state.continued) showNextButton();
  }, 1000);
}

function scheduleNextMessage() {
  if (state.finalScene) return;
  if (!state.effortAcknowledged && state.visibleCount >= effortCheckpointCount) {
    showNextButton();
    return;
  }
  if (state.effortAcknowledged && state.visibleCount >= loveVisibleCount && !state.openingAudioDone) {
    startOpeningAudio();
  }
  if (state.effortAcknowledged && state.visibleCount >= conversationStartCount && !state.continued) {
    if (state.openingAudioDone) showNextButton();
    return;
  }
  if (state.visibleCount >= storyMessages.length) {
    startFinalAudio();
    return;
  }

  const message = storyMessages[state.visibleCount];
  window.setTimeout(() => {
    state.timestamps[message.id] = formatTime();
    state.visibleCount += 1;
    saveProgress();
    renderMessages();
    scheduleNextMessage();
  }, message.delay ?? messageInterval);
}

nextButton.addEventListener("click", async () => {
  nextButton.hidden = true;
  if (!state.effortAcknowledged) {
    state.effortAcknowledged = true;
    saveProgress();
    scheduleNextMessage();
    return;
  }
  if (!state.openingAudioDone) {
    const played = await playTrack(openingTrack);
    if (!played) {
      showNextButton();
      return;
    }
    state.openingAudioDone = true;
  }
  songAudio.pause();
  songAudio.currentTime = 0;
  state.continued = true;
  saveProgress();
  scheduleNextMessage();
});

themeToggle.addEventListener("click", () => {
  state.theme = state.theme === "dark" ? "light" : "dark";
  applyTheme();
  saveProgress();
});

document.querySelector("#restart-story").addEventListener("click", () => {
  localStorage.removeItem(storageKey);
  window.location.reload();
});

const profileImage = document.querySelector(".profile-picture img");
profileImage.addEventListener("load", () => {
  profileImage.hidden = false;
});
profileImage.src = "./assets/images/Profile%20Picture.jpeg";
applyTheme();
renderMessages();
if (state.finalScene) {
  pageShell.hidden = true;
  finalScene.hidden = false;
} else {
  nextButton.hidden = true;
  scheduleNextMessage();
}