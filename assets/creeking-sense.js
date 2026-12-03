const continueButton = document.getElementById("continue-button");
const message = document.getElementById("message");
const clickSound = new Audio("/assets/creaking_sound.wav");

continueButton.addEventListener("click", () => {
    continueButton.disabled = true;
    clickSound.play();

    message.textContent = "Broken floorboards creak in the dark...";
    document.getElementById("secret-link").hidden = false;

    setTimeout(() => {
        window.location.href = "/DonotLaugh.html";
    }, 5000);
});
