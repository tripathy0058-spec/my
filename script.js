const storyMessages = [
  { id: "story-1", from: "auro", text: "Hi Preetika...🌼" },
  { id: "story-2", from: "you", text: "Hello" },
  { id: "story-3", from: "you", text: "What's up?" },
  { id: "story-4", from: "auro", text: "..." },
  { id: "story-5", from: "you", text: "..." },
  { id: "story-6", from: "auro", text: "..." },
  { id: "story-7", from: "you", text: "You do not show any effort. How will I know, what is there in my mind?" },
  { id: "story-8", from: "auro", text: "I love you ❤️", delay: 2000 }
];

const checkpoint = 6;
const messageInterval = 300;
const storageKey = "our-conversation-progress-v1";
const conversation = document.querySelector("#conversation");
const messageList = document.querySelector("#message-list");
const emptyConversation = document.querySelector("#conversation-empty");
const nextButton = document.querySelector("#next-messages");
const themeToggle = document.querySelector("#theme-toggle");
const songAudio = document.querySelector("#background-audio");
let audioPrimed = false;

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
  continued: savedProgress.continued === true,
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

async function playMusic() {
  songAudio.muted = false;
  try {
    await songAudio.play();
  } catch {
    audioPrimed = false;
  }
}

function primeMusic() {
  if (!songAudio.paused) return;
  songAudio.muted = true;
  songAudio.play().then(() => {
    audioPrimed = true;
  }).catch(() => {
    audioPrimed = false;
    songAudio.muted = false;
  });
}

function finishStory() {
  nextButton.hidden = true;
  if (audioPrimed && !songAudio.paused) {
    songAudio.currentTime = 0;
    songAudio.muted = false;
    audioPrimed = false;
    return;
  }
  playMusic();
}

function scheduleNextMessage() {
  if (state.visibleCount === checkpoint && !state.continued) {
    nextButton.hidden = false;
    return;
  }
  if (state.visibleCount >= storyMessages.length) {
    finishStory();
    return;
  }

  const message = storyMessages[state.visibleCount];
  window.setTimeout(() => {
    state.timestamps[message.id] = formatTime();
    state.visibleCount += 1;
    saveProgress();
    renderMessages();
    scheduleNextMessage();
  }, message.delay || messageInterval);
}

nextButton.addEventListener("click", () => {
  primeMusic();
  state.continued = true;
  nextButton.hidden = true;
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
songAudio.src = "./assets/songs/1.mp3";
applyTheme();
renderMessages();
nextButton.hidden = state.visibleCount !== checkpoint || state.continued;
scheduleNextMessage();