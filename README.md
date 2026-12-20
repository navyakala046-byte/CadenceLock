# 🔐 CadenceLock — Keystroke Rhythm Authenticator

CadenceLock is a biometric-style keystroke dynamics authentication system built using Vanilla HTML, CSS, and JavaScript.

It verifies users based on their typing rhythm and inter-key timing intervals rather than relying only on a passphrase.

## ✨ Features

- Three-attempt enrollment system.
- Keystroke timing using `performance.now()`.
- Average typing rhythm calculation.
- Profile storage using localStorage.
- Passphrase verification.
- Configurable tolerance slider.
- Similarity percentage calculation.
- Live cadence comparison bars.
- Backspace and key-repeat handling.
- Clipboard paste blocking.
- Last five verification attempts.
- Responsive user interface.

## 🛠️ Technologies Used

- HTML5
- CSS3
- JavaScript (ES6+)
- Performance API
- LocalStorage

## ⚙️ How It Works

1. The user enters a custom passphrase three times.
2. JavaScript records the time between consecutive keystrokes.
3. The application calculates an average typing rhythm profile.
4. The profile is saved in localStorage.
5. During verification, the new typing rhythm is compared with the saved profile.
6. A similarity score determines whether access is granted or denied.

## 📊 Similarity Algorithm

The application calculates the absolute difference between expected and actual typing intervals.

Each interval receives a similarity score:

`Score = max(0, 100 - (Difference / Expected Interval × 100))`

The final similarity percentage is the average of all interval scores.

The tolerance slider controls the maximum permitted percentage error.

## 🚀 How to Run

1. Clone or download this repository.
2. Open the project folder in VS Code.
3. Open `index.html` using Live Server.
4. Register your passphrase three times.
5. Try verifying your typing rhythm.

## 📸 Screenshots

Screenshots of the working application will be added here.
## 📸 Project Screenshots

### 1. Enrollment Interface
![Enrollment](Screenshot%202026-12-20%20115037.png)

### 2. Enrollment Progress
![Progress](Screenshot%202026-12-20%20115111.png)

### 3. Authentication Interface
![Authentication](Screenshot%202026-12-20%20115130.png)

### 4. Verification Results
![Verification](Screenshot%202026-12-20%20115137.png)

## 👩‍💻 Author

Developed as part of ScriptWars 2026.

**Built with Vanilla HTML, CSS and JavaScript.**
