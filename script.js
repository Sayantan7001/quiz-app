let questions = [];
let current = 0;
let score = 0;
let timer;
let timeLeft = 20;
let userAnswers = [];
let answered = false;

async function startQuiz() {
  const category = document.getElementById("category").value;
  const difficulty = document.getElementById("difficulty").value;

  document.getElementById("start-screen").style.display = "none";
  document.getElementById("quiz-screen").style.display = "block";

  // Fetch only 10 questions
  const res = await fetch(`https://opentdb.com/api.php?amount=10&type=multiple&category=${category}&difficulty=${difficulty}`);
  const data = await res.json();
  
  questions = data.results.map(q => {
    let options = [...q.incorrect_answers, q.correct_answer];
    options.sort(() => Math.random() - 0.5);
    return { question: q.question, correct: q.correct_answer, options };
  });
  loadQuestion();
}

async function fetchJoke() {
  try {
    const res = await fetch("https://official-joke-api.appspot.com/random_joke");
    const data = await res.json();
    document.getElementById("joke").innerText = "💡 Hint: " + data.setup + " → " + data.punchline;
  } catch {
    document.getElementById("joke").innerText = "💡 Hint: Keep going, you got this!";
  }
}

function loadQuestion() {
  if (current >= questions.length) {
    showResults();
    return;
  }

  answered = false;
  document.getElementById("next-btn").disabled = true;
  document.getElementById("joke").innerText = "";
  document.getElementById("question-number").innerText = `Question ${current+1} of ${questions.length}`;
  document.getElementById("question").innerHTML = questions[current].question;

  const optionsDiv = document.getElementById("options");
  optionsDiv.innerHTML = "";
  questions[current].options.forEach(opt => {
    const btn = document.createElement("div");
    btn.className = "option";
    btn.innerHTML = opt;
    btn.onclick = () => checkAnswer(btn, opt);
    optionsDiv.appendChild(btn);
  });

  resetTimer();
  updateProgress();
}

function checkAnswer(btn, answer) {
  if (answered) return; // prevent double clicking
  answered = true;
  clearInterval(timer);
  document.getElementById("next-btn").disabled = false;

  userAnswers.push({ 
    question: questions[current].question, 
    correct: questions[current].correct, 
    chosen: answer 
  });

  if (answer === questions[current].correct) {
    btn.classList.add("correct");
    score++;
  } else {
    btn.classList.add("wrong");
    document.querySelectorAll(".option").forEach(opt => {
      if (opt.innerHTML === questions[current].correct) opt.classList.add("correct");
    });
  }
  fetchJoke();
}

function nextQuestion() {
  current++;
  loadQuestion();
}

function resetTimer() {
  clearInterval(timer);
  timeLeft = 20;
  document.getElementById("timer").innerText = "⏳ Time left: 20s";
  timer = setInterval(() => {
    timeLeft--;
    document.getElementById("timer").innerText = "⏳ Time left: " + timeLeft + "s";
    if (timeLeft <= 0) {
      clearInterval(timer);
      if (!answered) {
        userAnswers.push({ 
          question: questions[current].question, 
          correct: questions[current].correct, 
          chosen: "⏰ Time Out" 
        });
      }
      current++;
      loadQuestion();
    }
  }, 1000);
}

function updateProgress() {
  document.getElementById("progress-bar").style.width = ((current+1)/questions.length*100) + "%";
}

function showResults() {
  document.getElementById("quiz-screen").style.display = "none";
  const resultDiv = document.getElementById("result-screen");
  resultDiv.style.display = "block";

  let html = `
    <h2>🎉 Quiz Finished</h2>
    <p>Your Score: ${score}/${questions.length}</p>
    <p>Percentage: ${Math.round(score/questions.length*100)}%</p>
    <h3>Review:</h3>
    <ul style="text-align:left;">`;

  userAnswers.forEach((ans, i) => {
    html += `<li><strong>Q${i+1}:</strong> ${ans.question}<br>
      ✅ Correct: ${ans.correct}<br>
      📝 Your Answer: ${ans.chosen}</li><br>`;
  });

  html += `</ul>
    <button onclick="location.reload()">Retry</button>`;

  // Save High Score
  const prevHigh = localStorage.getItem("highScore") || 0;
  if (score > prevHigh) {
    localStorage.setItem("highScore", score);
    html += `<p>🏆 New High Score: ${score}</p>`;
  } else {
    html += `<p>High Score: ${prevHigh}</p>`;
  }

  resultDiv.innerHTML = html;
}
