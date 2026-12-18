const storyMessages = [
  { id: "story-1", from: "auro", text: "Hi Preetika...🌼" },
  { id: "story-2", from: "you", text: "Hello" },
  { id: "story-3", from: "you", text: "What's up?" },
  { id: "story-4", from: "auro", text: "..." },
  { id: "story-5", from: "you", text: "..." },
  { id: "story-6", from: "auro", text: "..." },
  { id: "story-7", from: "you", text: "You do not show any effort. How will I know, what is there in my mind?" },
  { id: "story-8", from: "auro", text: "I love you ❤️" }
];

const checkpoint = 6;
const messageInterval = 300;
const storageKey = "our-conversation-progress-v1";
const conversation = document.querySelector("#conversation");
const messageList = document.querySelector("#message-list");
const emptyConversation = document.querySelector("#conversation-empty");
const nextButton = document.querySelector("#next-messages");
const replyForm = document.querySelector("#reply-form");
const replyInput = document.querySelector("#reply-input");
const themeToggle = document.querySelector("#theme-toggle");
const songRow = document.querySelector(".track-row");
const songAudio = document.querySelector("#background-audio");
const songButton = document.querySelector(".play-button");
const songStatus = document.querySelector(".track-status");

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
  musicAttempted: savedProgress.musicAttempted === true,
  replies: Array.isArray(savedProgress.replies)
    ? savedProgress.replies.filter((reply) => typeof reply?.text === "string" && typeof reply?.id === "string")
    : [],
  timestamps: savedProgress.timestamps && typeof savedProgress.timestamps === "object" ? savedProgress.timestamps : {},
  theme: savedProgress.theme === "dark" ? "dark" : "light"
};

function saveProgress() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(state));
  } catch {
    songStatus.textContent = "Progress could not be saved in this browser";
  }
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
  const messages = storyMessages.slice(0, state.visibleCount).concat(state.replies);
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

function updateAudioButton(isPlaying) {
  songButton.classList.toggle("is-playing", isPlaying);
  songButton.setAttribute("aria-label", `${isPlaying ? "Pause" : "Play"} 1.mp3`);
  if (isPlaying) songStatus.textContent = "Now playing";
  else if (!songAudio.error) songStatus.textContent = "Ready to play";
}

async function playMusic() {
  try {
    await songAudio.play();
  } catch {
    songStatus.textContent = songAudio.error ? "Add 1.mp3 to the songs folder" : "Tap play to start the music";
  }
}

function finishStory() {
  nextButton.hidden = true;
  replyForm.hidden = false;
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
    if (message.id === "story-8" && !state.musicAttempted) {
      state.musicAttempted = true;
      saveProgress();
      playMusic();
    }
    scheduleNextMessage();
  }, messageInterval);
}

function setupImages() {
  for (const image of document.querySelectorAll("img[data-image]")) {
    image.hidden = true;
    image.addEventListener("load", () => {
      image.hidden = false;
      image.closest(".photo-frame")?.classList.add("has-image");
    });
    image.addEventListener("error", () => {
      image.hidden = true;
      const photoButton = image.closest(".photo-open");
      if (photoButton) photoButton.disabled = true;
    });
    image.src = image.dataset.image;
  }
}

function setupAudio() {
  songAudio.src = songRow.dataset.track;
  songAudio.addEventListener("canplay", () => {
    songButton.disabled = false;
    if (songAudio.paused) songStatus.textContent = "Ready to play";
  });
  songAudio.addEventListener("play", () => updateAudioButton(true));
  songAudio.addEventListener("pause", () => updateAudioButton(false));
  songAudio.addEventListener("error", () => {
    songButton.disabled = true;
    songStatus.textContent = "Add 1.mp3 to the songs folder";
  });
  songButton.addEventListener("click", () => {
    if (songAudio.paused) playMusic();
    else songAudio.pause();
  });
}

nextButton.addEventListener("click", () => {
  state.continued = true;
  nextButton.hidden = true;
  saveProgress();
  scheduleNextMessage();
});

replyForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const text = replyInput.value.trim();
  if (!text) return;

  state.replies.push({ id: `reply-${Date.now()}`, from: "you", text, time: formatTime() });
  replyInput.value = "";
  saveProgress();
  renderMessages();
  replyInput.focus();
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

const photoDialog = document.querySelector("#photo-dialog");
const largePhoto = document.querySelector("#large-photo");
document.querySelectorAll(".photo-open").forEach((button) => {
  button.addEventListener("click", () => {
    largePhoto.src = button.dataset.photo;
    largePhoto.alt = button.querySelector("img").alt;
    photoDialog.showModal();
  });
});
document.querySelector("#close-photo").addEventListener("click", () => photoDialog.close());
photoDialog.addEventListener("click", (event) => {
  if (event.target === photoDialog) photoDialog.close();
});

applyTheme();
renderMessages();
setupImages();
setupAudio();
replyForm.hidden = state.visibleCount < storyMessages.length;
nextButton.hidden = state.visibleCount !== checkpoint || state.continued;
scheduleNextMessage();