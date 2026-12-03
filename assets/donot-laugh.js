const laugh = document.getElementById("laugh");
document.getElementById("play-laugh").addEventListener("click", () => {
    laugh.currentTime = 0;
    laugh.play();

    const button = document.getElementById("play-laugh");
    button.disabled = true;

    const paragraph = document.createElement("p");
    paragraph.textContent = "You have completed the first minigame!";
    document.querySelector("main").appendChild(paragraph);
    paragraph.setAttribute("aria-live", "polite");

    const link = document.createElement("a");
    link.href = "/index.html";
    link.textContent = "Back to the game list";
    document.querySelector("main").appendChild(link);
});
