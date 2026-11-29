const CLOUD_URL = 'https://jlkwnjfpbcckrzaokrul.supabase.co';
const CLOUD_KEY = 'sb_publishable_GRWWzzJsb44IHwyfFp_53g_1pqaopsW';
const cloudStatus = document.getElementById('cloud-status');
const recordStatus = document.getElementById('record-status');
let cloud = null, attemptId = null, busy = false;
try {
    cloud = window.supabase.createClient(CLOUD_URL, CLOUD_KEY, {
        auth: {
            storage: window.GlamAuthStorage, persistSession: true,
            autoRefreshToken: true, detectSessionInUrl: false
        }
    });
} catch { cloudStatus.textContent = 'Облако недоступно. Тренировка работает локально.'; }
function setBusy(value) {
    busy = value;
    document.querySelectorAll('.activity-button, .mode-button, #check-button, #restart-test, #return-practice').forEach(b => b.disabled = value);
    answer.disabled = value;
}
async function cloudRequest(name, body) {
    const { data, error } = await cloud.auth.getSession();
    if (error || !data.session) throw new Error('Войди в аккаунт ещё раз.');
    const res = await fetch(`${CLOUD_URL}/functions/v1/${name}`, {
        method: 'POST', headers: { apikey: CLOUD_KEY, Authorization: `Bearer ${data.session.access_token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify(body), cache: 'no-store'
    });
    const result = await res.json();
    if (!res.ok || !result.success) throw new Error(result.error || 'Облако недоступно.');
    return result;
}
const question = document.getElementById("question");
const answer = document.getElementById("answer");
const feedback = document.getElementById("feedback");
const answerForm = document.getElementById("answer-form");

let exponent = -1;
let correctAnswer = 0;
let correctCount = 0;
let incorrectCount = 0;
let streak = 0;

const correctDisplay = document.getElementById("correct");
const incorrectDisplay = document.getElementById("incorrect");
const streakDisplay = document.getElementById("streak");
const checkButton = document.getElementById("check-button");

let isAnswered = false;
let mode = "direct";
let mistakes = new Array(13).fill(0);

const modeButtons = document.querySelectorAll(".mode-button");


const activityButtons = document.querySelectorAll(".activity-button");
const statistics = document.querySelector(".statistics");
const theoryPanel = document.getElementById("theory-panel");
const modeSelector = document.querySelector(".mode-selector");
const theoryToPractice = document.getElementById("theory-to-practice");
const powerDemonstration = document.getElementById("power-demonstration");
const powersTable = document.getElementById("powers-table");

const taskArea = document.getElementById("task-area");
const ratingPanel = document.getElementById("rating-panel");
const ratingStatus = document.getElementById("rating-status");
const ratingList = document.getElementById("rating-list");
const personalRecord =
    document.getElementById("personal-record");

const personalRecordHearts =
    document.getElementById("personal-record-hearts");

const personalRecordTime =
    document.getElementById("personal-record-time");

const personalRecordPlace =
    document.getElementById("personal-record-place");
const testProgress = document.getElementById("test-progress");
const progressCounter = document.getElementById("progress-counter");
const progressFill = document.getElementById("progress-fill");

const testResults = document.getElementById("test-results");
const resultScore = document.getElementById("result-score");
const resultHearts = document.getElementById("result-hearts");
const resultMessage = document.getElementById("result-message");

const mistakesSection = document.getElementById("mistakes-section");
const mistakesList = document.getElementById("mistakes-list");

const restartTest = document.getElementById("restart-test");
const returnPractice = document.getElementById("return-practice");


let activity = "practice";

const TEST_LENGTH = 10;

let testQuestions = [];
let testAnswers = [];
let testIndex = 0;

const testTimer = document.getElementById("test-timer");
const resultTime = document.getElementById("result-time");

let startTime = 0;
let elapsedTime = 0;
let timerInterval = null;

function shuffleArray(array) {
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));

        [array[i], array[j]] = [array[j], array[i]];
    }

    return array;
}


function generateTestQuestions() {
    const pool = [];

    for (let i = 0; i <= 12; i++) {
        if (mode === "direct" || mode === "mixed") {
            pool.push({
                exponent: i,
                type: "direct",
                correctAnswer: 2 ** i
            });
        }

        if (mode === "reverse" || mode === "mixed") {
            pool.push({
                exponent: i,
                type: "reverse",
                correctAnswer: i
            });
        }
    }

    shuffleArray(pool);

    return pool.slice(0, TEST_LENGTH);
}


function selectExponent() {
    const pool = [];

    for (let i = 0; i <= 12; i++) {
        if (i === exponent) {
            continue;
        }

        const weight = 1 + mistakes[i] * 2;

        for (let j = 0; j < weight; j++) {
            pool.push(i);
        }
    }

    return pool[
        Math.floor(Math.random() * pool.length)
    ];
}

function renderExpression(container, type, exponent) {
    if (
        !Number.isInteger(exponent) ||
        exponent < 0 ||
        exponent > 12 ||
        !["direct", "reverse"].includes(type)
    ) {
        container.textContent =
            "Гламурный конфуз: некорректное задание!";
        return;
    }

    const power = document.createElement("sup");

    power.textContent =
        type === "direct" ? String(exponent) : "?";

    const ending =
        type === "direct"
            ? " = ?"
            : ` = ${2 ** exponent}`;

    container.replaceChildren(
        document.createTextNode("2"),
        power,
        document.createTextNode(ending)
    );
}

function generateQuestion() {
    exponent = selectExponent();

    let questionType = mode;

    if (mode === "mixed") {
        questionType = Math.random() < 0.5
            ? "direct"
            : "reverse";
    }

    correctAnswer =
        questionType === "direct"
            ? 2 ** exponent
            : exponent;

    renderExpression(question, questionType, exponent);

    answer.value = "";
    answer.readOnly = false;

    feedback.textContent = "";
    feedback.className = "";

    checkButton.textContent = "Проверить";

    isAnswered = false;

    answer.focus();
}


function showTestQuestion() {
    const currentQuestion = testQuestions[testIndex];

    exponent = currentQuestion.exponent;
    correctAnswer = currentQuestion.correctAnswer;

    renderExpression(
        question,
        currentQuestion.type,
        exponent
    );

    progressCounter.textContent =
        `${testIndex + 1} / ${TEST_LENGTH}`;

    progressFill.style.width =
        `${testIndex / TEST_LENGTH * 100}%`;

    answer.value = "";
    answer.readOnly = false;

    feedback.textContent = "";
    feedback.className = "";

    checkButton.textContent = "Ответить";

    isAnswered = false;

    answer.focus();
}

function formatTime(milliseconds) {
    const minutes = Math.floor(milliseconds / 60000);

    const seconds =
        Math.floor(milliseconds / 1000) % 60;

    const tenths =
        Math.floor(milliseconds / 100) % 10;

    return `${String(minutes).padStart(2, "0")}:` +
        `${String(seconds).padStart(2, "0")}.` +
        `${tenths}`;
}

function startTimer() {
    clearInterval(timerInterval);

    elapsedTime = 0;
    startTime = performance.now();

    testTimer.textContent = "00:00.0";

    timerInterval = setInterval(() => {
        elapsedTime = performance.now() - startTime;

        testTimer.textContent =
            formatTime(elapsedTime);
    }, 100);
}

function stopTimer() {
    clearInterval(timerInterval);

    if (timerInterval !== null) {
        elapsedTime = performance.now() - startTime;
    }

    timerInterval = null;

    testTimer.textContent = formatTime(elapsedTime);
}

async function startTest() {
    if (busy) return;

    ratingPanel.hidden = true;
    stopTimer();
    setBusy(true);
    attemptId = null;
    recordStatus.textContent = '';
    taskArea.hidden = true;
    testResults.hidden = true;
    testProgress.hidden = true;
    statistics.hidden = true;
    cloudStatus.textContent = 'Подготавливаем самопроверочку…';
    try {
        const session = cloud ? await cloud.auth.getSession() : null;
        if (session?.error) throw session.error;
        if (session?.data.session) {
            const data = await cloudRequest('start-test', { trainer: 'powers-of-two', mode });
            attemptId = data.attempt_id;
            testQuestions = data.questions.map(q => ({ ...q, correctAnswer: q.type === 'direct' ? 2 ** q.exponent : q.exponent }));
            cloudStatus.textContent = 'Рейтинговая самопроверочка 👑';
        } else {
            testQuestions = generateTestQuestions();
            cloudStatus.textContent = 'Гостевая самопроверочка — без облачного рекорда.';
        }
    } catch (error) {
        activity = 'practice';
        activityButtons.forEach(b => b.classList.toggle('active', b.dataset.activity === activity));
        startPractice();
        cloudStatus.textContent = 'Не удалось начать рейтинговую попытку: ' + error.message;
        return;
    } finally { setBusy(false); }
    testAnswers = [];
    testIndex = 0;

    statistics.hidden = true;
    testProgress.hidden = false;
    taskArea.hidden = false;
    testResults.hidden = true;

    showTestQuestion();
    startTimer();
}

let ratingRequestId = 0;

async function loadRating() {
    const requestId = ++ratingRequestId;
    const selectedMode = mode;

    ratingList.replaceChildren();
    personalRecord.hidden = true;

    ratingStatus.textContent =
        "Ищем самых гламурных кисунь… ♡";

    try {
        const { data: userData, error: userError } =
            await cloud.auth.getUser();

        if (userError || !userData.user) {
            throw new Error("Пользователь не авторизован");
        }

        const currentUserId = userData.user.id;

        const { data, error } = await cloud
            .from("records")
            .select(`
            user_id,
            score,
            duration_ms,
            profiles(nickname)
        `)
            .eq("trainer", "powers-of-two")
            .eq("mode", selectedMode)
            .order("score", { ascending: false })
            .order("duration_ms", { ascending: true })
            .order("user_id", { ascending: true })
            .limit(10);
        await loadPersonalRecord(
            currentUserId,
            selectedMode,
            requestId
        );
        if (
            requestId !== ratingRequestId ||
            activity !== "rating"
        ) {
            return;
        }

        if (error) {
            throw error;
        }

        if (data.length === 0) {
            ratingStatus.textContent =
                "Здесь пока нет рекордов. Стань первой кисуней! 👑";

            return;
        }

        ratingStatus.textContent = "";

        data.forEach((record, index) => {
            const item = document.createElement("div");
            item.className = "rating-item";

            if (record.user_id === currentUserId) {
                item.classList.add("rating-self");
            }
            const place = document.createElement("div");
            place.className = "rating-place";

            const medals = ["🥇", "🥈", "🥉"];

            place.textContent = medals[index] || index + 1;

            const info = document.createElement("div");
            info.className = "rating-info";

            const nickname = document.createElement("div");
            nickname.className = "rating-nickname";
            nickname.textContent = record.profiles.nickname;

            if (record.user_id === currentUserId) {
                nickname.textContent += " (ты ♡)";
            }

            const hearts = document.createElement("div");
            hearts.className = "rating-hearts";

            hearts.textContent =
                "♥".repeat(record.score) +
                "♡".repeat(10 - record.score);

            const time = document.createElement("div");
            time.className = "rating-time";

            time.textContent =
                (record.duration_ms / 1000).toFixed(2) + " с";

            info.append(nickname, hearts);
            item.append(place, info, time);

            ratingList.appendChild(item);
        });

    } catch (error) {
        if (
            requestId !== ratingRequestId ||
            activity !== "rating"
        ) {
            return;
        }

        console.error(error);

        ratingStatus.textContent =
            "Не удалось загрузить рейтинг. Войди в аккаунт или попробуй позже. ♡";
    }
}
async function loadPersonalRecord(currentUserId, selectedMode, requestId) {
    personalRecord.hidden = true;

    const { data, error } = await cloud
        .from("records")
        .select("score, duration_ms")
        .eq("user_id", currentUserId)
        .eq("trainer", "powers-of-two")
        .eq("mode", selectedMode)
        .maybeSingle();

    if (
        requestId !== ratingRequestId ||
        activity !== "rating"
    ) {
        return;
    }

    if (error) {
        console.error(error);
        return;
    }

    personalRecord.hidden = false;
    personalRecordPlace.textContent = "";

    if (!data) {
        personalRecordHearts.textContent = "♡".repeat(10);
        personalRecordTime.textContent =
            "У тебя пока нет личного рекорда!";
        return;
    }

    personalRecordHearts.textContent =
        "♥".repeat(data.score) +
        "♡".repeat(10 - data.score);

    personalRecordTime.textContent =
        "Лучшее время: " +
        (data.duration_ms / 1000).toFixed(2) + " с";
    const uuidPattern =
        /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

    if (
        !Number.isInteger(data.score) ||
        data.score < 0 ||
        data.score > TEST_LENGTH ||
        !Number.isSafeInteger(data.duration_ms) ||
        data.duration_ms <= 0 ||
        typeof currentUserId !== "string" ||
        !uuidPattern.test(currentUserId) ||
        !["direct", "reverse", "mixed"].includes(selectedMode)
    ) {
        personalRecord.hidden = true;

        ratingStatus.textContent =
            "Заюш, данные не прошли гламурный фейс-контроль! 💅";

        return;
    }
    const { count, error: rankError } = await cloud
        .from("records")
        .select("user_id", {
            count: "exact",
            head: true
        })
        .eq("trainer", "powers-of-two")
        .eq("mode", selectedMode)
        .or(
            `score.gt.${data.score},` +
            `and(score.eq.${data.score},duration_ms.lt.${data.duration_ms}),` +
            `and(score.eq.${data.score},duration_ms.eq.${data.duration_ms},user_id.lt.${currentUserId})`
        );

    if (
        requestId !== ratingRequestId ||
        activity !== "rating"
    ) {
        return;
    }

    if (rankError) {
        console.error(rankError);
        personalRecordPlace.textContent =
            "Не удалось определить место";
        return;
    }

    personalRecordPlace.textContent =
        "Твоё место в рейтинге: " + (count + 1);
}

function initPowerDemonstration() {
    powerDemonstration.innerHTML = `
        <div class="power-demo">

            <div id="demo-formula"
                 class="theory-formula"></div>

            <p id="demo-expanded"></p>

            <div id="demo-hearts"
                 class="demo-hearts"
                 aria-hidden="true"></div>

            <p id="demo-count"
               aria-live="polite"></p>

            <label for="demo-slider">
                Показатель степени:
                <strong id="demo-exponent">3</strong>
            </label>

            <input type="range"
                   id="demo-slider"
                   min="0"
                   max="12"
                   step="1"
                   value="3">

            <div class="demo-controls">
                <button type="button" id="demo-minus">
                    Разделить на 2
                </button>

                <button type="button" id="demo-plus">
                    Удвоить ♡
                </button>
            </div>

            <p class="demo-caption">
                Больше показатель — больше гламура!
            </p>

        </div>
    `;

    const slider = document.getElementById("demo-slider");
    const formula = document.getElementById("demo-formula");
    const expanded = document.getElementById("demo-expanded");
    const hearts = document.getElementById("demo-hearts");
    const count = document.getElementById("demo-count");
    const exponentDisplay =
        document.getElementById("demo-exponent");

    const minus = document.getElementById("demo-minus");
    const plus = document.getElementById("demo-plus");

    function updateDemonstration() {
        const power = Number(slider.value);
        const value = 2 ** power;

        exponentDisplay.textContent = power;

        formula.innerHTML =
            `2<sup>${power}</sup> = ${value}`;

        expanded.textContent = power === 0
            ? "Нулевая степень равна единице."
            : Array(power).fill("2").join(" · ")
            + " = " + value;

        hearts.replaceChildren();

        const visibleHearts = Math.min(value, 64);

        for (let i = 0; i < visibleHearts; i++) {
            const heart = document.createElement("span");

            heart.className = "demo-heart";
            heart.textContent = "♥";

            hearts.appendChild(heart);
        }

        count.textContent = value <= 64
            ? `Количество сердечек: ${value}`
            : `Всего сердечек: ${value}. ` +
            "На схеме показаны первые 64.";

        minus.disabled = power === 0;
        plus.disabled = power === 12;
    }

    slider.addEventListener("input", updateDemonstration);

    minus.addEventListener("click", () => {
        slider.value = Math.max(
            0, Number(slider.value) - 1
        );

        updateDemonstration();
    });

    plus.addEventListener("click", () => {
        slider.value = Math.min(
            12, Number(slider.value) + 1
        );

        updateDemonstration();
    });

    updateDemonstration();
}

function initPowersTable() {
    powersTable.replaceChildren();

    const grid = document.createElement("div");

    grid.className = "powers-grid";

    for (let power = 0; power <= 12; power++) {
        const card = document.createElement("div");

        card.className = "power-card";

        if ([0, 3, 10].includes(power)) {
            card.classList.add("power-card-important");
        }

        const expression = document.createElement("div");

        expression.className = "power-expression";

        expression.innerHTML = `2<sup>${power}</sup>`;

        const value = document.createElement("div");

        value.className = "power-value";
        value.textContent = 2 ** power;

        card.append(expression, value);
        grid.appendChild(card);
    }

    powersTable.appendChild(grid);

    const note = document.createElement("p");

    note.className = "theory-example";

    note.textContent =
        "Особенно запомни нулевую, третью " +
        "и десятую степени двойки. " +
        "Они ещё пригодятся при изучении " +
        "единиц измерения информации! ♡";

    powersTable.appendChild(note);
}

function showTheory() {
    stopTimer();

    attemptId = null;
    ratingRequestId++;

    cloudStatus.textContent = "";

    modeSelector.hidden = true;
    statistics.hidden = true;
    testProgress.hidden = true;
    taskArea.hidden = true;
    testResults.hidden = true;
    ratingPanel.hidden = true;

    theoryPanel.hidden = false;
}

function showRating() {
    stopTimer();

    attemptId = null;

    cloudStatus.textContent = "";

    statistics.hidden = true;
    testProgress.hidden = true;
    taskArea.hidden = true;
    testResults.hidden = true;

    ratingPanel.hidden = false;

    loadRating();
}

function startPractice() {
    ratingPanel.hidden = true;
    attemptId = null;
    cloudStatus.textContent = "";
    stopTimer();
    statistics.hidden = false;
    testProgress.hidden = true;
    taskArea.hidden = false;
    testResults.hidden = true;

    resetStatistics();
    generateQuestion();
}


function isTestInProgress() {
    return activity === "test"
        && testQuestions.length === TEST_LENGTH
        && testResults.hidden && !taskArea.hidden
        && testIndex < TEST_LENGTH;
}

function confirmLeaveTest() {
    if (!isTestInProgress()) {
        return true;
    }

    return confirm(
        "Зайка, твои сердечки будут потеряны. 😭\n\n" +
        "Ты точно хочешь уйти? ♡"
    );
}

function changeActivity(newActivity) {
    if (busy || activity === newActivity) {
        return;
    }

    if (!confirmLeaveTest()) {
        return;
    }

    activity = newActivity;

    activityButtons.forEach(button => {
        button.classList.toggle(
            "active",
            button.dataset.activity === activity
        );
    });

    theoryPanel.hidden = activity !== "theory";
    modeSelector.hidden = activity === "theory";

    if (activity === "theory") {
        showTheory();
    } else if (activity === "test") {
        startTest();
    } else if (activity === "rating") {
        showRating();
    } else {
        startPractice();
    }
}


function resetStatistics() {
    correctCount = 0;
    incorrectCount = 0;
    streak = 0;
    mistakes.fill(0);

    correctDisplay.textContent = correctCount;
    incorrectDisplay.textContent = incorrectCount;
    streakDisplay.textContent = streak;
}


function createHearts(count = 12) {
    const rect = checkButton.getBoundingClientRect();

    const colors = [
        "#ec4899",
        "#db2777",
        "#f472b6",
        "#c084fc",
        "#f9a8d4"
    ];

    for (let i = 0; i < count; i++) {
        const heart = document.createElement("span");

        heart.className = "flying-heart";
        heart.textContent = Math.random() < 0.5 ? "♡" : "♥";
        heart.setAttribute("aria-hidden", "true");

        heart.style.left = `${rect.left + rect.width / 2}px`;
        heart.style.top = `${rect.top + rect.height / 2}px`;

        heart.style.fontSize = `${18 + Math.random() * 25}px`;

        heart.style.color =
            colors[Math.floor(Math.random() * colors.length)];

        heart.style.setProperty(
            "--move-x",
            `${Math.random() * 400 - 200}px`
        );

        heart.style.setProperty(
            "--move-y",
            `${-80 - Math.random() * 220}px`
        );

        heart.style.setProperty(
            "--rotation",
            `${Math.random() * 360 - 180}deg`
        );

        document.body.appendChild(heart);

        setTimeout(() => heart.remove(), 1300);
    }
}


function showResultHearts(score) {
    resultHearts.replaceChildren();

    for (let i = 0; i < TEST_LENGTH; i++) {
        const heart = document.createElement("span");

        heart.className = "result-heart";
        heart.setAttribute("aria-hidden", "true");

        if (i < score) {
            heart.textContent = "♥";
            heart.classList.add("earned");

            heart.style.animationDelay =
                `${i * 100}ms`;
        } else {
            heart.textContent = "♡";
        }

        resultHearts.appendChild(heart);
    }
    resultScore.textContent =
        `${score} из ${TEST_LENGTH} сердечек`;
}

function getResultMessage(score) {
    if (score === 10) {
        return "Абсолютный гламур! ♡";
    }

    if (score >= 8) {
        return "Ты почти достиг совершенства! ♡";
    }

    if (score >= 6) {
        return "Великолепный прогресс! ♡";
    }

    if (score >= 4) {
        return "Продолжай сиять и тренироваться! ♡";
    }

    if (score >= 1) {
        return "Каждое сердечко — маленькая победа! ♡";
    }

    return "Даже звёзды начинают с малого! ♡";
}


function showTestMistakes() {
    mistakesList.replaceChildren();

    const wrongAnswers = testAnswers.filter(
        item => !item.isCorrect
    );

    mistakesSection.hidden = wrongAnswers.length === 0;

    wrongAnswers.forEach(item => {
        const mistake = document.createElement("div");
        mistake.className = "mistake-item";

        const expression = document.createElement("strong");

        renderExpression(
            expression,
            item.type,
            item.exponent
        );

        const wrongAnswer = document.createElement("span");
        wrongAnswer.className = "wrong-answer";
        wrongAnswer.textContent = String(item.userAnswer);

        const rightAnswer = document.createElement("span");
        rightAnswer.className = "right-answer";
        rightAnswer.textContent = String(item.correctAnswer);

        mistake.append(
            expression,
            document.createElement("br"),
            document.createTextNode("Твой гламурный конфуз: "),
            wrongAnswer,
            document.createElement("br"),
            document.createTextNode("Правильный ответик: "),
            rightAnswer
        );

        mistakesList.appendChild(mistake);
    });
}



async function finishTest() {
    stopTimer();
    let score = testAnswers.filter(
        item => item.isCorrect
    ).length;

    if (attemptId) {
        setBusy(true);
        cloudStatus.textContent = 'Проверяем ответики на сервере…';
        try {
            const result = await cloudRequest('finish-test', { attempt_id: attemptId, answers: testAnswers.map(a => a.userAnswer) });
            score = result.score;
            elapsedTime = result.duration_ms;
            testAnswers = result.results;
            recordStatus.textContent = result.new_record ? 'Новый гламурный рекорд! 👑' : 'Результат проверен. Личный рекорд не изменился.';
            cloudStatus.textContent = 'Результат проверен сервером ♡';
        } catch (error) {
            recordStatus.textContent = 'Облачное сохранение не подтверждено: ' + error.message + '. Показан локальный результат.';
            cloudStatus.textContent = 'Не удалось подтвердить облачный результат.';
        } finally { setBusy(false); attemptId = null; }
    } else { recordStatus.textContent = 'Гостевой результат не участвует в рейтинге.'; }
    taskArea.hidden = true;
    testProgress.hidden = true;
    testResults.hidden = false;

    progressFill.style.width = "100%";

    showResultHearts(score);

    resultMessage.textContent = getResultMessage(score);
    resultTime.textContent =
        `Твоё времячко: ${formatTime(elapsedTime)} ♡`;

    showTestMistakes();

    restartTest.focus();
}


function submitTestAnswer() {
    if (busy || testIndex >= TEST_LENGTH) return;
    if (answer.value.trim() === "" || !Number.isSafeInteger(Number(answer.value))) {
        return;
    }

    const currentQuestion = testQuestions[testIndex];
    const userAnswer = Number(answer.value);

    testAnswers.push({
        exponent: currentQuestion.exponent,
        type: currentQuestion.type,
        correctAnswer: currentQuestion.correctAnswer,
        userAnswer: userAnswer,
        isCorrect: userAnswer === currentQuestion.correctAnswer
    });

    testIndex++;

    if (testIndex === TEST_LENGTH) {
        finishTest();
    } else {
        showTestQuestion();
    }
}

function checkAnswer(event) {
    event.preventDefault();
    if (busy) return;
    if (activity === "test") {
        submitTestAnswer();
        return;
    }

    if (isAnswered) {
        generateQuestion();
        return;
    }

    if (answer.value.trim() === "") {
        return;
    }

    const userAnswer = Number(answer.value);

    if (userAnswer === correctAnswer) {
        correctCount++;
        streak++;
        mistakes[exponent] = Math.max(
            0,
            mistakes[exponent] - 1
        );
        createHearts(streak % 10 === 0 ? 36 : 12);

        feedback.textContent = "Великолепно! ♡";
        feedback.className = "success";

        if (streak % 10 === 0) {
            feedback.textContent =
                `${streak} правильных ответов подряд! Ты великолепен! ♡`;
        }
    } else {
        incorrectCount++;
        mistakes[exponent]++;
        streak = 0;

        feedback.textContent =
            `Неверно. Правильный ответ: ${correctAnswer}`;
        feedback.className = "error";
    }

    correctDisplay.textContent = correctCount;
    incorrectDisplay.textContent = incorrectCount;
    streakDisplay.textContent = streak;

    isAnswered = true;
    answer.readOnly = true;

    checkButton.textContent = "Следующее задание";
    checkButton.focus();
}

activityButtons.forEach(button => {
    button.addEventListener("click", () => {
        changeActivity(button.dataset.activity);
    });
});


modeButtons.forEach(button => {
    button.addEventListener("click", () => {
        if (
            busy ||
            activity === "theory" ||
            mode === button.dataset.mode ||
            !confirmLeaveTest()
        ) {
            return;
        }

        mode = button.dataset.mode;

        modeButtons.forEach(item => {
            item.classList.remove("active");
        });

        button.classList.add("active");


        if (activity === "test") {
            startTest();
        } else if (activity === "rating") {
            showRating();
        } else {
            startPractice();
        }
    });
});


restartTest.addEventListener("click", () => {
    startTest();
});

returnPractice.addEventListener("click", () => {
    changeActivity("practice");
});

theoryToPractice.addEventListener("click", () => {
    changeActivity("practice");
});

answerForm.addEventListener("submit", checkAnswer);

window.addEventListener("beforeunload", event => {
    if (busy || isTestInProgress()) {
        event.preventDefault();
        event.returnValue = "";
    }
});

initPowerDemonstration();
initPowersTable();

generateQuestion();