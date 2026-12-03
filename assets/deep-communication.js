const answerForm = document.getElementById("answer-form");
const answerInput = document.getElementById("answer");
const feedback = document.getElementById("feedback");

answerForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const answer = answerInput.value;

    try {
        const response = await fetch("/api/minigames/deep-communication/attempt", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ answer })
        });
        const result = await response.json();

        if (response.ok && result.success) {
            window.location.href = result.redirect;
            return;
        }

        feedback.textContent = result.error || "That code is not right. Try again.";
    } catch (error) {
        feedback.textContent = "Unable to check the code. Try again.";
    }
});
