const choices = document.querySelectorAll(".choice");
const userScore = document.getElementById("userScore");
const computerScore = document.getElementById("computerScore");

const userChoice = document.getElementById("userChoice");
const computerChoice = document.getElementById("computerChoice");

const message = document.getElementById("message");
const resetBtn = document.getElementById("resetBtn");

let user = 0;
let computer = 0;

const options = ["stone", "paper", "scissors"];

choices.forEach(button => {

    button.addEventListener("click", () => {

        const player = button.dataset.choice;
        const cpu = options[Math.floor(Math.random() * 3)];

        userChoice.textContent = player;
        computerChoice.textContent = cpu;

        if (player === cpu) {

            message.textContent = "🤝 It's a Draw!";
            message.style.color = "#f39c12";

        }

        else if (
            (player === "stone" && cpu === "scissors") ||
            (player === "paper" && cpu === "stone") ||
            (player === "scissors" && cpu === "paper")
        ) {

            user++;
            userScore.textContent = user;

            message.textContent = "🎉 You Win!";
            message.style.color = "green";

        }

        else {

            computer++;
            computerScore.textContent = computer;

            message.textContent = "😢 Computer Wins!";
            message.style.color = "red";

        }

    });

});

resetBtn.addEventListener("click", () => {

    user = 0;
    computer = 0;

    userScore.textContent = 0;
    computerScore.textContent = 0;

    userChoice.textContent = "-";
    computerChoice.textContent = "-";

    message.textContent = "Choose Your Move!";
    message.style.color = "#00b894";

});