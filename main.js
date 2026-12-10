
const welcome = document.getElementById("welcome");
const office = document.getElementById("office");
const officeTitle = document.querySelector(".office-title");
const form = document.getElementById("ideaForm");
const cat = document.getElementById("cat");
const description = document.getElementById("description");
const wordCount = document.getElementById("wordCount");
const pitchForm = document.getElementById("pitchForm");

// NEST BACKEND URL
const API_URL = "https://YOUR-NEST-APP-URL/submit-idea";

// GET THE ORIGINAL SLACK CHANNEL
const channel = new URLSearchParams(window.location.search).get("channel");

// Count words
function countWords(text) {
    return text.trim().split(/\s+/).filter(word => word.length > 0).length;
}

// Show the office after the welcome animation
setTimeout(() => {
    welcome.style.display = "none";
    office.style.display = "block";
    officeTitle.style.display = "block";
    form.style.display = "block";
    cat.style.display = "block";
}, 2500);

// Click the office cat
cat.addEventListener("click", () => {
    cat.style.opacity = "0";
    cat.style.pointerEvents = "none";

    setTimeout(() => {
        cat.style.opacity = "1";
        cat.style.pointerEvents = "auto";
    }, 5000);
});

// Prevent pasting into the description
description.addEventListener("paste", (e) => {
    e.preventDefault();
    alert("Please use your own creativity and write your idea. Don't paste!");
});

// Prevent dropping copied text into the description
description.addEventListener("drop", (e) => {
    e.preventDefault();
    alert("Please use your own creativity and write your idea. Don't paste!");
});

// Prevent cutting and copying from the description
description.addEventListener("copy", (e) => {
    e.preventDefault();
});

description.addEventListener("cut", (e) => {
    e.preventDefault();
});

// 100 word limit counter
description.addEventListener("input", () => {
    const words = countWords(description.value);
    wordCount.textContent = `${words} / 100 words`;
});

// Submit the idea to the backend
pitchForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const ysws = document.getElementById("ysws").value.trim();
    const hook = document.getElementById("hook").value.trim();
    const descriptionText = description.value.trim();
    const link = document.getElementById("link").value.trim();

    const words = countWords(descriptionText);

    // Check the word limit
    if (words > 100) {
        alert("Description must be maximum 100 words.");
        description.focus();
        return;
    }

    // Check required fields
    if (!ysws || !hook || !descriptionText) {
        alert("Please fill in all required fields.");
        return;
    }

    // Make sure the website was opened from Slack
    if (!channel) {
        alert("Please open Mr.pitch using the button in your Slack channel.");
        return;
    }

    // Prevent multiple submissions
    const submitButton = pitchForm.querySelector('[type="submit"]');
    submitButton.disabled = true;
    submitButton.textContent = "Submitting...";

    try {
        const response = await fetch(API_URL, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                channel,
                ysws,
                hook,
                description: descriptionText,
                link
            })
        });

        // Read the response safely
        const responseText = await response.text();

        let result;

        try {
            result = JSON.parse(responseText);
        } catch {
            throw new Error(
                "The backend returned HTML instead of JSON. Check your Nest backend URL."
            );
        }

        if (!response.ok) {
            throw new Error(
                result.message || result.error || "Something went wrong."
            );
        }

        alert(result.message || "Your idea has been submitted successfully!");

        pitchForm.reset();
        wordCount.textContent = "0 / 100 words";

    } catch (error) {
        console.error("Submission error:", error);
        alert(error.message || "Couldn't submit your idea. Please try again.");
    } finally {
        submitButton.disabled = false;
        submitButton.textContent = "Submit";
    }
});
