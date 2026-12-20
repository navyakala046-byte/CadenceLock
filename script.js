// ======================================
// CADENCELOCK - KEYSTROKE AUTHENTICATOR
// ======================================


// PART 1: SELECT HTML ELEMENTS

const input = document.getElementById("passphrase");
const form = document.getElementById("authForm");

const status = document.getElementById("status");
const scoreDisplay = document.getElementById("score");

const tolerance = document.getElementById("tolerance");
const toleranceValue = document.getElementById("toleranceValue");

const progressBar = document.getElementById("progressBar");
const progress = document.getElementById("progress");

const cadenceBars = document.getElementById("cadenceBars");
const history = document.getElementById("history");

const modeTitle = document.getElementById("modeTitle");
const description = document.getElementById("description");
const submitBtn = document.getElementById("submitBtn");
const resetBtn = document.getElementById("resetBtn");


// PART 2: VARIABLES

let mode = "enroll";

let timestamps = [];
let trackedValue = "";
let pendingTimestamp = null;

let enrollmentProfiles = [];
let enrollmentPhrase = "";

let attempts = [];

let savedProfile = null;


// PART 3: LOAD SAVED PROFILE

try {

    savedProfile = JSON.parse(
        localStorage.getItem("cadenceProfile")
    );

} catch (error) {

    savedProfile = null;

}

if (
    savedProfile &&
    typeof savedProfile.passphrase === "string" &&
    Array.isArray(savedProfile.intervals)
) {

    mode = "verify";

}


// PART 4: UPDATE INTERFACE

function updateInterface() {

    if (mode === "enroll") {

        modeTitle.textContent = "Enrollment Mode";

        description.textContent =
            "Enter your passphrase three times to register your typing rhythm.";

        submitBtn.textContent = "Submit Attempt";

        progress.textContent =
            "Enrollment: " + enrollmentProfiles.length + " / 3";

        progressBar.style.width =
            (enrollmentProfiles.length / 3 * 100) + "%";

    } else {

        modeTitle.textContent = "Unlock / Verification Mode";

        description.textContent =
            "Type your registered passphrase to verify your identity.";

        submitBtn.textContent = "Verify Identity";

        progress.textContent = "Profile successfully registered.";

        progressBar.style.width = "100%";

    }

}


// PART 5: CAPTURE KEYSTROKE TIMING

input.addEventListener("keydown", function(event) {

    pendingTimestamp = null;

    // Ignore held-down keys

    if (event.repeat) {

        event.preventDefault();
        return;

    }

    // Ignore keyboard shortcuts

    if (event.ctrlKey || event.metaKey || event.altKey) {
        return;
    }

    // Record timing for normal characters

    if (event.key.length === 1) {

        pendingTimestamp = performance.now();

    }

});


// PART 6: KEEP TIMESTAMPS SYNCHRONIZED WITH TEXT

input.addEventListener("input", function() {

    const newValue = input.value;

    let start = 0;

    // Find common beginning

    while (
        start < trackedValue.length &&
        start < newValue.length &&
        trackedValue[start] === newValue[start]
    ) {

        start++;

    }

    // Find common ending

    let oldEnd = trackedValue.length;
    let newEnd = newValue.length;

    while (
        oldEnd > start &&
        newEnd > start &&
        trackedValue[oldEnd - 1] === newValue[newEnd - 1]
    ) {

        oldEnd--;
        newEnd--;

    }

    const removedCount = oldEnd - start;
    const insertedCount = newEnd - start;

    // Remove timestamps belonging to deleted characters

    const newTimestamps = [];

    if (insertedCount > 0) {

        for (let i = 0; i < insertedCount; i++) {

            if (i === 0 && pendingTimestamp !== null) {

                newTimestamps.push(pendingTimestamp);

            } else {

                newTimestamps.push(performance.now());

            }

        }

    }

    timestamps.splice(
        start,
        removedCount,
        ...newTimestamps
    );

    trackedValue = newValue;

    pendingTimestamp = null;

});


// PART 7: BLOCK PASTE

input.addEventListener("paste", function(event) {

    event.preventDefault();

});

input.addEventListener("beforeinput", function(event) {

    if (event.inputType === "insertFromPaste") {

        event.preventDefault();

    }

});

input.addEventListener("drop", function(event) {

    event.preventDefault();

});


// PART 8: CALCULATE INTER-KEY INTERVALS

function getIntervals(times) {

    const intervals = [];

    for (let i = 1; i < times.length; i++) {

        intervals.push(
            times[i] - times[i - 1]
        );

    }

    return intervals;

}


// PART 9: CALCULATE AVERAGE RHYTHM

function calculateAverage(profiles) {

    const average = [];

    for (let i = 0; i < profiles[0].length; i++) {

        let sum = 0;

        for (let j = 0; j < profiles.length; j++) {

            sum += profiles[j][i];

        }

        average.push(sum / profiles.length);

    }

    return average;

}


// PART 10: CALCULATE SIMILARITY SCORE

function calculateScore(expected, actual) {

    if (
        expected.length === 0 ||
        expected.length !== actual.length
    ) {

        return 0;

    }

    let totalScore = 0;

    for (let i = 0; i < expected.length; i++) {

        const difference = Math.abs(
            expected[i] - actual[i]
        );

        const errorPercentage =
            (difference / expected[i]) * 100;

        const intervalScore = Math.max(
            0,
            100 - errorPercentage
        );

        totalScore += intervalScore;

    }

    return totalScore / expected.length;

}


// PART 11: DISPLAY CADENCE BARS

function displayBars(expected, actual) {

    cadenceBars.innerHTML = "";

    for (let i = 0; i < actual.length; i++) {

        const item = document.createElement("div");

        item.className = "bar-item";

        const expectedBar = document.createElement("div");

        expectedBar.className = "bar";

        expectedBar.style.height =
            Math.max(3, Math.min(expected[i] / 5, 100)) + "px";

        expectedBar.style.background = "#38bdf8";

        const actualBar = document.createElement("div");

        actualBar.className = "bar";

        actualBar.style.height =
            Math.max(3, Math.min(actual[i] / 5, 100)) + "px";

        const error = Math.abs(
            expected[i] - actual[i]
        );

        const errorPercentage =
            error / expected[i] * 100;

        if (errorPercentage <= Number(tolerance.value)) {

            actualBar.style.background = "#22c55e";

        } else {

            actualBar.style.background = "#ef4444";

        }

        const label = document.createElement("span");

        label.textContent = i + 1;

        item.appendChild(expectedBar);
        item.appendChild(actualBar);
        item.appendChild(label);

        cadenceBars.appendChild(item);

    }

}


// PART 12: ATTEMPT HISTORY

function addHistory(message) {

    attempts.unshift(message);

    // Keep only the latest five attempts

    attempts = attempts.slice(0, 5);

    history.innerHTML = "";

    attempts.forEach(function(item) {

        const li = document.createElement("li");

        li.textContent = item;

        history.appendChild(li);

    });

}


// PART 13: RESET INPUT

function clearInput() {

    input.value = "";

    timestamps = [];

    trackedValue = "";

    pendingTimestamp = null;

}


// PART 14: ENROLLMENT

function enroll(phrase, intervals) {

    if (enrollmentPhrase === "") {

        enrollmentPhrase = phrase;

    }

    // Ensure all three attempts use the same passphrase

    if (phrase !== enrollmentPhrase) {

        enrollmentProfiles = [];
        enrollmentPhrase = phrase;

        status.textContent =
            "Passphrase changed. Enrollment restarted.";

        progress.textContent = "Enrollment: 0 / 3";

        progressBar.style.width = "0%";

    }

    enrollmentProfiles.push(intervals);

    progress.textContent =
        "Enrollment: " + enrollmentProfiles.length + " / 3";

    progressBar.style.width =
        (enrollmentProfiles.length / 3 * 100) + "%";

    if (enrollmentProfiles.length < 3) {

        status.textContent =
            "Attempt " + enrollmentProfiles.length +
            " recorded. Type again.";

        return;

    }

    // Calculate average profile

    const averageProfile =
        calculateAverage(enrollmentProfiles);

    // Save profile in localStorage

    savedProfile = {

        passphrase: enrollmentPhrase,

        intervals: averageProfile

    };

    localStorage.setItem(
        "cadenceProfile",
        JSON.stringify(savedProfile)
    );

    mode = "verify";

    enrollmentProfiles = [];

    enrollmentPhrase = "";

    status.textContent =
        "Enrollment successful! You can now verify your identity.";

    scoreDisplay.textContent = "Similarity: --";

    updateInterface();

}


// PART 15: VERIFICATION

function verify(phrase, intervals) {

    // Check passphrase

    if (phrase !== savedProfile.passphrase) {

        status.textContent = "ACCESS DENIED";

        scoreDisplay.textContent = "Similarity: 0%";

        addHistory("Denied - Incorrect passphrase");

        displayBars(
            savedProfile.intervals,
            intervals
        );

        return;

    }

    // Calculate similarity

    const score = calculateScore(
        savedProfile.intervals,
        intervals
    );

    scoreDisplay.textContent =
        "Similarity: " + score.toFixed(2) + "%";

    // Tolerance represents allowed percentage error

    const allowedError = Number(tolerance.value);

    const acceptedScore = 100 - allowedError;

    if (score >= acceptedScore) {

        status.textContent = "ACCESS GRANTED";

        status.style.color = "#22c55e";

        addHistory(
            "Unlocked - " + score.toFixed(2) + "%"
        );

    } else {

        status.textContent = "ACCESS DENIED";

        status.style.color = "#ef4444";

        addHistory(
            "Denied - " + score.toFixed(2) + "%"
        );

    }

    displayBars(
        savedProfile.intervals,
        intervals
    );

}


// PART 16: FORM SUBMISSION

form.addEventListener("submit", function(event) {

    event.preventDefault();

    const phrase = input.value;

    if (phrase.length < 2) {

        status.textContent =
            "Please enter at least two characters.";

        return;

    }

    if (timestamps.length !== phrase.length) {

        status.textContent =
            "Input timing is not synchronized. Please type again.";

        clearInput();

        return;

    }

    const intervals = getIntervals(timestamps);

    if (mode === "enroll") {

        enroll(phrase, intervals);

    } else {

        verify(phrase, intervals);

    }

    clearInput();

});


// PART 17: TOLERANCE SLIDER

tolerance.addEventListener("input", function() {

    toleranceValue.textContent =
        tolerance.value + "%";

});


// PART 18: RESET PROFILE

resetBtn.addEventListener("click", function() {

    localStorage.removeItem("cadenceProfile");

    savedProfile = null;

    mode = "enroll";

    enrollmentProfiles = [];

    enrollmentPhrase = "";

    attempts = [];

    history.innerHTML = "";

    cadenceBars.innerHTML = "";

    scoreDisplay.textContent = "Similarity: --";

    status.textContent = "Waiting for input...";

    status.style.color = "#38bdf8";

    progressBar.style.width = "0%";

    clearInput();

    updateInterface();

});


// PART 19: INITIALIZE APPLICATION

updateInterface();
