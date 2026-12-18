const storyMessages = [
  { id: "story-1", from: "auro", text: "Hi Preetika...🌼" },
  { id: "story-2", from: "you", text: "Hello\nWhat's up?" },
  { id: "story-4", from: "auro", text: "..." },
  { id: "story-5", from: "you", text: "..." },
  { id: "story-6", from: "auro", text: "..." },
  { id: "story-7", from: "you", text: "Where is your effort? How will I know, what's there in your mind?" },
  { id: "story-8", from: "auro", text: "I love you ❤️", delay: 3000 },
  { id: "story-9", from: "you", text: "Why do you want me to turn on my camera?" },
  { id: "story-10", from: "auro", text: "Because ..." }
];

const effortCheckpointCount = 6;
const loveVisibleCount = 7;
const conversationStartCount = 7;
const messageInterval = 500;
const progressStorageKey = "our-conversation-progress-v5";
const themeStorageKey = "our-conversation-theme-v1";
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

function readTheme() {
  try {
    const savedTheme = localStorage.getItem(themeStorageKey);
    if (savedTheme === "light" || savedTheme === "dark") return savedTheme;
    const savedProgress = JSON.parse(localStorage.getItem(progressStorageKey) || "null");
    return savedProgress?.theme === "dark" ? "dark" : "light";
  } catch {
    return "light";
  }
}

const initialTheme = readTheme();
try {
  localStorage.removeItem(progressStorageKey);
} catch {}

const state = {
  visibleCount: 0,
  effortAcknowledged: false,
  openingAudioStarted: false,
  continued: false,
  finalScene: false,
  timestamps: {},
  theme: initialTheme
};

function saveThemePreference() {
  try {
    localStorage.setItem(themeStorageKey, state.theme);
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

async function startLoopingTrack(source) {
  songAudio.pause();
  songAudio.loop = true;
  songAudio.src = source;
  songAudio.load();
  songAudio.currentTime = 0;
  try {
    await songAudio.play();
    return true;
  } catch {
    return false;
  }
}

function showNextButton() {
  nextButton.hidden = false;
}

function showFinalScene() {
  state.finalScene = true;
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
  if (openingAudioScheduled || state.openingAudioStarted || state.continued) return;
  openingAudioScheduled = true;
  window.setTimeout(async () => {
    const started = await startLoopingTrack(openingTrack);
    openingAudioScheduled = false;
    state.openingAudioStarted = started;
    if (state.visibleCount >= conversationStartCount && !state.continued) showNextButton();
  }, 1000);
}

function scheduleNextMessage() {
  if (state.finalScene) return;
  if (!state.effortAcknowledged && state.visibleCount >= effortCheckpointCount) {
    showNextButton();
    return;
  }
  if (state.effortAcknowledged && state.visibleCount >= loveVisibleCount && !state.openingAudioStarted) {
    startOpeningAudio();
  }
  if (state.effortAcknowledged && state.visibleCount >= conversationStartCount && !state.continued) {
    if (state.openingAudioStarted) showNextButton();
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
    renderMessages();
    scheduleNextMessage();
  }, message.delay ?? messageInterval);
}

nextButton.addEventListener("click", async () => {
  nextButton.hidden = true;
  if (!state.effortAcknowledged) {
    state.effortAcknowledged = true;
    scheduleNextMessage();
    return;
  }
  if (!state.openingAudioStarted) {
    const started = await startLoopingTrack(openingTrack);
    if (!started) {
      showNextButton();
      return;
    }
    state.openingAudioStarted = true;
    showNextButton();
    return;
  }
  songAudio.pause();
  songAudio.currentTime = 0;
  state.openingAudioStarted = false;
  state.continued = true;
  scheduleNextMessage();
});

themeToggle.addEventListener("click", () => {
  state.theme = state.theme === "dark" ? "light" : "dark";
  applyTheme();
  saveThemePreference();
});

document.querySelector("#restart-story").addEventListener("click", () => {
  window.location.reload();
});

const profileImage = document.querySelector(".profile-picture img");
profileImage.addEventListener("load", () => {
  profileImage.hidden = false;
});
profileImage.src = "./assets/images/Profile%20Picture.jpeg";
applyTheme();
renderMessages();
nextButton.hidden = true;
scheduleNextMessage();