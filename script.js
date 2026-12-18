const conversation = document.querySelector("#conversation");
const emptyConversation = document.querySelector("#conversation-empty");

const messages = [];

function renderMessages() {
  conversation.classList.toggle("has-messages", messages.length > 0);

  if (messages.length === 0) {
    emptyConversation.hidden = false;
    return;
  }

  emptyConversation.hidden = true;

  for (const message of messages) {
    const bubble = document.createElement("article");
    bubble.className = `message-bubble ${message.from === "you" ? "message-outgoing" : "message-incoming"}`;
    const text = document.createElement("span");
    text.className = "message-text";
    text.textContent = message.text;
    bubble.append(text);

    if (message.time) {
      const timestamp = document.createElement("time");
      timestamp.className = "message-time";
      timestamp.textContent = message.time;
      bubble.append(timestamp);
    }

    conversation.append(bubble);
  }
}

function loadImages() {
  for (const image of document.querySelectorAll("img[data-image]")) {
    image.hidden = true;
    image.addEventListener("load", () => {
      image.hidden = false;
      image.closest(".photo-frame")?.classList.add("has-image");
    });
    image.addEventListener("error", () => {
      image.hidden = true;
    });
    image.src = image.dataset.image;
  }
}

function setupTracks() {
  for (const row of document.querySelectorAll(".track-row")) {
    const audio = row.querySelector("audio");
    const button = row.querySelector(".play-button");
    const status = row.querySelector(".track-status");
    audio.src = row.dataset.track;

    audio.addEventListener("canplay", () => {
      button.disabled = false;
      status.textContent = "Ready to play";
    });
    audio.addEventListener("error", () => {
      button.disabled = true;
      status.textContent = `Add ${row.dataset.track.split("/").at(-1)} to listen`;
    });
    audio.addEventListener("ended", () => {
      button.classList.remove("is-playing");
      button.setAttribute("aria-label", `Play ${row.querySelector(".track-title").textContent.toLowerCase()}`);
      status.textContent = "Ready to play";
    });
    button.addEventListener("click", async () => {
      if (audio.paused) {
        try {
          await audio.play();
          button.classList.add("is-playing");
          button.setAttribute("aria-label", `Pause ${row.querySelector(".track-title").textContent.toLowerCase()}`);
          status.textContent = "Now playing";
        } catch {
          status.textContent = "This song could not be played";
        }
      } else {
        audio.pause();
        button.classList.remove("is-playing");
        button.setAttribute("aria-label", `Play ${row.querySelector(".track-title").textContent.toLowerCase()}`);
        status.textContent = "Paused";
      }
    });
  }
}

renderMessages();
loadImages();
setupTracks();