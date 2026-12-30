
const welcome = document.getElementById("welcome");
const office = document.getElementById("office");
const officeTitle = document.querySelector(".office-title");
const form = document.getElementById("ideaForm");
const cat = document.getElementById("cat");
const description = document.getElementById("description");
const wordCount = document.getElementById("wordCount");
const pitchForm = document.getElementById("pitchForm");

const API_URL = "https://fcc-samba-symphony-kai.trycloudflare.com/submit-idea";


const channel = new URLSearchParams(window.location.search).get("channel");


function countWords(text) {
    return text.trim().split(/\s+/).filter(word => word.length > 0).length;
}


setTimeout(() => {
    welcome.style.display = "none";
    office.style.display = "block";
    officeTitle.style.display = "block";
    form.style.display = "block";
    cat.style.display = "block";
}, 2500);


cat.addEventListener("click", () => {
    cat.style.opacity = "0";
    cat.style.pointerEvents = "none";

    setTimeout(() => {
        cat.style.opacity = "1";
        cat.style.pointerEvents = "auto";
    }, 5000);
});


description.addEventListener("paste", (e) => {
    e.preventDefault();
    alert("Please use your own creativity and write your idea. Don't paste!");
});


description.addEventListener("drop", (e) => {
    e.preventDefault();
    alert("Please use your own creativity and write your idea. Don't paste!");
});


description.addEventListener("copy", (e) => {
    e.preventDefault();
});

description.addEventListener("cut", (e) => {
    e.preventDefault();
});


description.addEventListener("input", () => {
    const characters = description.value.length;
    wordCount.textContent = `${characters} / 1000 characters`;
});


pitchForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const ysws = document.getElementById("ysws").value.trim();
    const hook = document.getElementById("hook").value.trim();
    const descriptionText = description.value.trim();
    const link = document.getElementById("link").value.trim();

    const characters = descriptionText.length;


    if (characters > 1000) {
        alert("Description must be maximum 1000 characters.");
        description.focus();
        return;
    }


    if (!ysws || !hook || !descriptionText) {
        alert("Please fill in all required fields.");
        return;
    }


    if (!channel) {
        alert("Please open Mr.pitch using the button in your Slack channel.");
        return;
    }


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
        wordCount.textContent = "0 / 1000 characters";

    } catch (error) {
        console.error("Submission error:", error);
        alert(error.message || "Couldn't submit your idea. Please try again.");
    } finally {
        submitButton.disabled = false;
        submitButton.textContent = "Submit";
    }
});
