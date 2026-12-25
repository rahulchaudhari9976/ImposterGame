# गद्दार कोण? — Marathi Imposter Game

A mobile-friendly, Marathi-first multiplayer **Imposter Game** built with **React (Vite)**, **Tailwind CSS**, **`lucide-react`**, and **PeerJS** (WebRTC Host-Guest star topology — free, open-source, and no backend required).

Supports **2 to 15+ players** using a 4-digit room code.

---

## Tech Stack

- **React 18** + **Vite 6** (JavaScript / JSX)
- **Tailwind CSS v4**
- **`lucide-react`** icons
- **PeerJS** (peer-to-peer WebRTC)

---

## How to Run Locally

Open a terminal in the project folder and run:

```powershell
# Install dependencies (only needed once)
npm install

# Start the development server
npm run dev
```

Open the local URL shown in the terminal (usually `http://localhost:5173`).

### Allow Other Phones on the Same Wi-Fi

```powershell
npm run dev -- --host
```

Share the `Network:` URL printed in the terminal (e.g., `http://192.168.x.x:5173`) with friends on the same Wi-Fi.

---

## How to Use & Play

1. **होम (Home)**
   - Enter your name (`तुमचे नाव`). Your name is saved in `localStorage`.
   - **Host:** Tap **खोली तयार करा** to create a room with a **4-digit room code** (e.g., `4821`).
   - **Friends:** Tap **सामील व्हा**, enter their name and the **4-digit code**, then tap **खोलीत सामील व्हा**.

2. **प्रतीक्षालय (Lobby)**
   - Copy or share the 4-digit room code with friends (**2 to 15+ players**).
   - Host can select:
     - **Word Category** (`मिश्र`, `खाद्यपदार्थ`, `स्थळे व शहरे`, `मनोरंजन व कला`, `सण व संस्कृती`, `दैनंदिन वस्तू`, `प्राणी व निसर्ग`, `खेळ`)
     - **Discussion Timer** (optional: `वेळ नाही`, `1`, `2`, `3`, or `5` minutes)
   - Host can also remove a player from the lobby if needed.
   - Once at least 2 players have joined, Host taps **खेळ सुरू करा**.

3. **गुप्त शब्द (Private Word Reveal)**
   - Each player privately receives their word over their own direct PeerJS connection:
     - Citizens receive the **common Marathi word** (e.g., `वडापाव`).
     - 1 randomly chosen **Imposter (गद्दार)** receives a **related but different word** (e.g., `समोसा`).
   - Players are **not** told whether they are the imposter.
   - Use **दाखवा / लपवा** to view or hide your word so nobody peeks.
   - Tap **मी तयार आहे** when ready. Host taps **चर्चा सुरू करा** to begin the chat.

4. **गप्पा व चर्चा (Group Chat)**
   - Give hints about your word in real-time chat without naming it directly.
   - Tap **शब्द** in the top bar anytime to privately re-check your word.
   - When ready (or when the optional timer hits `00:00`), Host taps **आता मतदान करा**.

5. **गुपित मतदान (Blind Voting)**
   - Select who you think is the imposter (**you cannot vote for yourself**) and tap **मत निश्चित करा**.
   - Choices stay completely hidden during voting — only live vote counts (`X / Y मते`) are shown.
   - Voting ends automatically once all connected players vote, or Host can tap **निकाल जाहीर करा** early.

6. **निकाल (Result)**
   - Displays the winner:
     - **नागरिक जिंकले! 🎉** if the imposter uniquely receives the most votes.
     - **गद्दार जिंकला! 🕵️** if someone else receives the most votes, there is a tie, or no votes are cast.
   - Reveals the real **imposter**, **both words** (`सामान्य शब्द` vs `गद्दाराचा शब्द`), and the **full vote breakdown**.
   - Host can tap **पुन्हा खेळा** to start a new round immediately, or **प्रतीक्षालय** to return to the lobby.

---

## Quick Solo Testing

1. Run `npm run dev`.
2. Open `http://localhost:5173` in **2 or 3 browser tabs** (or a normal + incognito window).
3. Create a room in Tab 1 and join using the 4-digit code in Tabs 2 & 3.

---

## Production Build & Deployment

Build the static bundle:

```powershell
npm run build
```

Preview the production build locally:

```powershell
npm run preview
```

Deploy the generated `dist/` folder to any static hosting service (Vercel, Netlify, GitHub Pages, etc.) to play with friends over any network — no backend server needed.

---

## Project Structure

```text
src/
├── main.jsx                 # App entry point
├── App.jsx                  # Screen router by game phase
├── index.css                # Tailwind CSS v4 + custom theme
├── data/
│   └── wordPairs.js         # 70+ Marathi word pairs across 7 categories
├── hooks/
│   └── useImposterGame.js   # PeerJS star-topology networking & game state
├── utils/
│   └── helpers.js           # Room code, time formatting, initials helpers
└── components/
    ├── Avatar.jsx
    ├── HomeScreen.jsx
    ├── LobbyScreen.jsx
    ├── WordRevealScreen.jsx
    ├── ChatScreen.jsx
    ├── VotingScreen.jsx
    └── ResultScreen.jsx
```
