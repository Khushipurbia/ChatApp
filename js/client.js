// nodeserver or client.js dono alag hai
// ab client.js ko kaam karne ke liye, isko ek cheez ki need hoti hai
// to apan ko client ko server se jodna hai to index.html mai script ka naam likhna hoga
const socket = io("http://localhost:8000");

// Get DOM elements in respective Js variables
const form = document.getElementById("send-container");
const messageInput = document.getElementById("messageInp");
const messageContainer = document.getElementById("message-container");
// yani ki jab bhi mere paas msgs aayenge tab mujhe kaha daalne hai container mai

messageInput.addEventListener("input", () => {
  messageInput.style.height = "auto"; // reset height
  messageInput.style.height = Math.min(messageInput.scrollHeight, 100) + "px"; // grow till 80px
});

// Audio that will play on receiving messages
var audio = new Audio("ting.mp3");

// function which will append event info to the container
const append = (message, position, sender = "") => {
  const messageElement = document.createElement("div");

  const now = new Date();
  const hours = now.getHours();
  const minutes = now.getMinutes().toString().padStart(2, "0");
  const ampm = hours >= 12 ? "PM" : "AM";
  const formattedTime = `${hours % 12 || 12}:${minutes} ${ampm}`;

  if (position === "center") {
    messageElement.classList.add("center-message");
    messageElement.innerHTML = `
        <div class="center-text">${message}</div>
    `;
  } else {
    messageElement.innerHTML = `
            <div class="message-sender">${sender}</div>
            <div class="message-content">
                <span class="message-text">${message}</span>
                <span class="timestamp">${formattedTime}</span>
            </div>
        `;
  }

  messageElement.classList.add("message");
  messageElement.classList.add(position);
  messageContainer.append(messageElement);

  if (position === "left") {
    audio.play().catch((err) => {
      console.warn("Audio play blocked:", err);
    });
  }

  messageContainer.scrollTop = messageContainer.scrollHeight;
};

// jab bhi koi user join karega tab apan kya karenge, naam puchenge
// Ask new user for his/her name and let the server know
let room;
while (
  !room ||
  room.trim().length !== 3 || // Must be exactly 3 characters
  isNaN(room.trim()) // Must be a number (only digits)
) {
  room = prompt("Enter 3-digit numeric chat room code (e.g., 123):");
  if (!room || room.trim().length !== 3 || isNaN(room.trim())) {
    alert("❌ Invalid code! Please enter exactly 3 digits (e.g., 123).");
  }
}
room = room.trim();

let name;
while (!name || name.trim() === "") {
  name = prompt("Enter your name to join");
}
name = name.trim();

socket.emit("join-room", { name, room });

// to jaise hi koi join karega yaha terminal pe print hoga, ab ye index.html mai same name tha new-user-joined, to ye name lega, fir append karega users mai or broadcast kar dega

// if a new user joins, receive his/her name from the server

socket.on("user-joined", (name) => {
  append(`${name} joined the chat`, "center");
});

// if server send a message, receive it
socket.on("receive", (data) => {
  append(data.message, "left", data.name); // sender name passed separately
});

// if users leaves tha chat, append the info to the container
socket.on("left", (name) => {
  setTimeout(() => {
    void messageContainer.offsetHeight;
    requestAnimationFrame(() => {
      append(`${name} left the chat`, "center");
    });
  }, 50); // chhota delay (50ms) – safe for UI thread
});

// if the form gets submitted, send server the message
form.addEventListener("submit", (e) => {
  e.preventDefault();
  const message = messageInput.value.trim(); // trim to remove spaces
  if (message === "") return;
  append(`${message}`, "right");
  socket.emit("send", message);
  messageInput.value = "";
  // Reset height after sending
  messageInput.style.height = "46px"; // or whatever your initial height is
});

messageInput.addEventListener("keydown", function (e) {
  if (e.key === "Enter" && !e.shiftKey) {
    e.preventDefault(); // prevent newline
    form.dispatchEvent(new Event("submit")); // trigger form submit
  }
});
