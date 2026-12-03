const answerForm = document.getElementById("answer-form");
const answerInput = document.getElementById("answer");
const feedback = document.getElementById("feedback");

answerForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const answer = answerInput.value.replace(/[\s,]/g, "");

    if (answer === "3181523") {
        window.location.href = "/ACreekingSense.html";
        return;
    }

    feedback.textContent = "That code is not right. Try again.";
});
