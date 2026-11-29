const TRAINER_ID = "information-units";

const UNITS = [
    { name: "бит", power: 0 },
    { name: "байт", power: 3 },
    { name: "Кбайт", power: 13 },
    { name: "Мбайт", power: 23 },
    { name: "Гбайт", power: 33 }
];
const QUESTION_BANK = [];

for (let small = 0; small < UNITS.length; small++) {
    for (let large = small + 1; large < UNITS.length; large++) {

        const difference =
            UNITS[large].power - UNITS[small].power;

        for (let power = 0; power + difference <= 12; power++) {

            QUESTION_BANK.push({
                small,
                large,
                smallValue: 2 ** (power + difference),
                largeValue: 2 ** power
            });
        }
    }
}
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
let mistakes = new Array(QUESTION_BANK.length).fill(0);

const modeButtons = document.querySelectorAll(".mode-button");


const activityButtons = document.querySelectorAll(".activity-button");
const statistics = document.querySelector(".statistics");
const theoryPanel = document.getElementById("theory-panel");
const modeSelector = document.querySelector(".mode-selector");
const theoryToPractice = document.getElementById("theory-to-practice");

const bitDemonstration = document.getElementById("bit-demonstration");
const byteDemonstration = document.getElementById("byte-demonstration");
const unitsDemonstration = document.getElementById("units-demonstration");
const unitsTable = document.getElementById("units-table");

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

    QUESTION_BANK.forEach((item, index) => {
        if (mode === "direct" || mode === "mixed") {
            pool.push({
                exponent: index,
                type: "direct",
                correctAnswer: item.smallValue
            });
        }

        if (mode === "reverse" || mode === "mixed") {
            pool.push({
                exponent: index,
                type: "reverse",
                correctAnswer: item.largeValue
            });
        }
    });

    shuffleArray(pool);

    return pool.slice(0, TEST_LENGTH);
}


function selectExponent() {
    const pool = [];

    for (let i = 0; i < QUESTION_BANK.length; i++) {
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
        exponent >= QUESTION_BANK.length ||
        !["direct", "reverse"].includes(type)
    ) {
        container.textContent =
            "Гламурный конфуз: некорректное задание!";
        return;
    }

    const item = QUESTION_BANK[exponent];

    const smallUnit = UNITS[item.small].name;
    const largeUnit = UNITS[item.large].name;

    container.textContent =
        type === "direct"
            ? `${item.largeValue} ${largeUnit} = ? ${smallUnit}`
            : `${item.smallValue} ${smallUnit} = ? ${largeUnit}`;
}

function generateQuestion() {
    exponent = selectExponent();

    let questionType = mode;

    if (mode === "mixed") {
        questionType = Math.random() < 0.5
            ? "direct"
            : "reverse";
    }

    const item = QUESTION_BANK[exponent];

    correctAnswer =
        questionType === "direct"
            ? item.smallValue
            : item.largeValue;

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
            const data = await cloudRequest('start-test', { trainer: TRAINER_ID, mode });
            attemptId = data.attempt_id;
            testQuestions = data.questions.map(q => ({
                ...q,
                correctAnswer:
                    q.type === "direct"
                        ? QUESTION_BANK[q.exponent].smallValue
                        : QUESTION_BANK[q.exponent].largeValue
            }));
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
            .eq("trainer", TRAINER_ID)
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
        .eq("trainer", TRAINER_ID)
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
        .eq("trainer", TRAINER_ID)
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

function initBitDemonstration() {
    bitDemonstration.innerHTML = `
        <div class="power-demo">
            <h4>Добавляем блёсточки? 💅</h4>

            <button type="button"
                    id="single-bit"
                    class="bit-button"
                    aria-pressed="false">
            </button>

            <p id="bit-message" aria-live="polite"></p>

            <p class="demo-caption">
                Нажми на сердечко, чтобы изменить
                значение бита.
            </p>

            <div class="theory-formula">
                Информационный объём: 1 бит
            </div>
        </div>
    `;

    const button = document.getElementById("single-bit");
    const message = document.getElementById("bit-message");

    let bit = 0;

    function updateBit() {
        button.innerHTML = `
            <span class="bit-heart" aria-hidden="true">
                ${bit === 1 ? "♥" : "♡"}
            </span>
            <span class="bit-value">${bit}</span>
        `;

        button.classList.toggle("bit-active", bit === 1);

        button.setAttribute(
            "aria-pressed",
            String(bit === 1)
        );

        button.setAttribute(
            "aria-label",
            `Значение бита: ${bit}. Изменить значение`
        );

        message.textContent = bit === 1
            ? "Да, хочу сиять! 💅"
            : "Нет, сегодня без блёсточек!";
    }

    button.addEventListener("click", () => {
        bit = 1 - bit;
        updateBit();
    });

    updateBit();
}

function initByteDemonstration() {
    byteDemonstration.innerHTML = `
        <div class="power-demo">
            <h4>Собери свой гламурный байт ♡</h4>

            <div id="byte-bits"
                 class="byte-bits"></div>

            <div id="byte-combination"
                 class="theory-formula"
                 aria-live="polite"></div>

            <div class="theory-example">
                8 бит = 1 байт
            </div>

            <div class="demo-controls">
                <button type="button" id="byte-clear">
                    Обнулить
                </button>

                <button type="button" id="byte-fill">
                    Заполнить ♥
                </button>
            </div>

            <div class="demo-controls">
                <button type="button"
                        id="byte-random"
                        class="demo-full-button">
                    Случайный гламур ✨
                </button>
            </div>

            <p class="demo-caption">
                Значения меняются, а информационный
                объём остаётся прежним.
            </p>
        </div>
    `;

    const container = document.getElementById("byte-bits");
    const combination =
        document.getElementById("byte-combination");

    const bits = new Array(8).fill(0);
    const buttons = [];

    function updateByte() {
        buttons.forEach((button, index) => {
            const bit = bits[index];

            button.innerHTML = `
                <span class="bit-heart" aria-hidden="true">
                    ${bit === 1 ? "♥" : "♡"}
                </span>
                <span class="bit-value">${bit}</span>
            `;

            button.classList.toggle(
                "bit-active",
                bit === 1
            );

            button.setAttribute(
                "aria-pressed",
                String(bit === 1)
            );

            button.setAttribute(
                "aria-label",
                `Бит ${index + 1}: ${bit}. Изменить значение`
            );
        });

        combination.textContent = bits.join(" ");
    }

    for (let i = 0; i < 8; i++) {
        const button = document.createElement("button");

        button.type = "button";
        button.className = "bit-button";

        button.addEventListener("click", () => {
            bits[i] = 1 - bits[i];
            updateByte();
        });

        buttons.push(button);
        container.appendChild(button);
    }

    document.getElementById("byte-clear")
        .addEventListener("click", () => {
            bits.fill(0);
            updateByte();
        });

    document.getElementById("byte-fill")
        .addEventListener("click", () => {
            bits.fill(1);
            updateByte();
        });

    document.getElementById("byte-random")
        .addEventListener("click", () => {
            for (let i = 0; i < bits.length; i++) {
                bits[i] = Math.random() < 0.5 ? 0 : 1;
            }

            updateByte();
        });

    updateByte();
}

function initUnitsDemonstration() {
    const options = UNITS.map((unit, index) => `
        <option value="${index}">
            ${unit.name}
        </option>
    `).join("");

    unitsDemonstration.innerHTML = `
        <div class="power-demo">

            <div id="units-ladder"
                 class="units-ladder"></div>

            <div class="units-inputs">

                <label for="units-amount">
                    Исходное количество
                </label>

                <input type="number"
                       id="units-amount"
                       min="0"
                       max="1000000"
                       step="1"
                       value="2">

                <div class="units-selectors">
                    <div>
                        <label for="units-from">
                            Из чего
                        </label>

                        <select id="units-from">
                            ${options}
                        </select>
                    </div>

                    <div>
                        <label for="units-to">
                            Во что
                        </label>

                        <select id="units-to">
                            ${options}
                        </select>
                    </div>
                </div>

            </div>

            <p id="units-direction"></p>

            <div id="units-steps"></div>

            <div id="units-result"
                 class="theory-formula"
                 aria-live="polite"></div>

        </div>
    `;

    const ladder = document.getElementById("units-ladder");
    const amount = document.getElementById("units-amount");
    const from = document.getElementById("units-from");
    const to = document.getElementById("units-to");

    const direction =
        document.getElementById("units-direction");

    const steps = document.getElementById("units-steps");
    const result = document.getElementById("units-result");

    from.value = "2";
    to.value = "0";

    function formatNumber(value) {
        return value.toLocaleString("ru-RU", {
            maximumFractionDigits: 33
        });
    }

    function updateUnits() {
        const source = Number(from.value);
        const target = Number(to.value);

        ladder.replaceChildren();
        steps.replaceChildren();

        for (let i = UNITS.length - 1; i >= 0; i--) {
            const node = document.createElement("div");

            node.className = "unit-node";
            node.textContent = UNITS[i].name;

            if (
                i >= Math.min(source, target) &&
                i <= Math.max(source, target)
            ) {
                node.classList.add("unit-node-path");
            }

            if (i === source) {
                node.classList.add("unit-node-selected");
                node.textContent += " — старт";
            }

            if (i === target) {
                node.classList.add("unit-node-selected");
                node.textContent += " — финиш";
            }

            ladder.appendChild(node);

            if (i > 0) {
                const factor = 2 ** (
                    UNITS[i].power - UNITS[i - 1].power
                );

                const arrows = document.createElement("div");

                arrows.className = "unit-arrows";

                const down = document.createElement("span");
                const up = document.createElement("span");

                down.textContent = `↓ × ${factor}`;
                up.textContent = `↑ : ${factor}`;

                if (
                    source > target &&
                    i <= source &&
                    i > target
                ) {
                    down.classList.add("unit-arrow-active");
                }

                if (
                    source < target &&
                    i <= target &&
                    i > source
                ) {
                    up.classList.add("unit-arrow-active");
                }

                arrows.append(down, up);
                ladder.appendChild(arrows);
            }
        }

        const initialValue = Number(amount.value);

        if (
            amount.value.trim() === "" ||
            !Number.isSafeInteger(initialValue) ||
            initialValue < 0 ||
            initialValue > 1000000
        ) {
            direction.textContent =
                "Заюш, введи целое число от 0 до 1 000 000! ♡";

            result.textContent = "—";
            return;
        }

        if (source > target) {
            direction.textContent =
                "В меньшие единицы — умножаем! ♡";
        } else if (source < target) {
            direction.textContent =
                "В большие единицы — делим! ♡";
        } else {
            direction.textContent =
                "Единица не изменилась. Перевод не требуется.";
        }

        let currentValue = initialValue;
        let currentUnit = source;
        let stepNumber = 1;

        while (currentUnit !== target) {
            const nextUnit = currentUnit > target
                ? currentUnit - 1
                : currentUnit + 1;

            const difference =
                UNITS[currentUnit].power -
                UNITS[nextUnit].power;

            const factor = 2 ** Math.abs(difference);

            const nextValue = difference > 0
                ? currentValue * factor
                : currentValue / factor;

            const step = document.createElement("div");

            step.className = "unit-step";

            const heading = document.createElement("strong");

            heading.textContent =
                `Шаг ${stepNumber}. ` +
                `${UNITS[currentUnit].name} → ` +
                `${UNITS[nextUnit].name}`;

            const calculation = document.createElement("p");

            calculation.textContent =
                `${formatNumber(currentValue)} ` +
                `${difference > 0 ? "·" : ":"} ` +
                `${factor} = ` +
                `${formatNumber(nextValue)} ` +
                `${UNITS[nextUnit].name}`;

            step.append(heading, calculation);
            steps.appendChild(step);

            currentValue = nextValue;
            currentUnit = nextUnit;
            stepNumber++;
        }

        result.textContent =
            `${formatNumber(initialValue)} ` +
            `${UNITS[source].name} = ` +
            `${formatNumber(currentValue)} ` +
            `${UNITS[target].name}`;
    }

    amount.addEventListener("input", updateUnits);
    from.addEventListener("change", updateUnits);
    to.addEventListener("change", updateUnits);

    updateUnits();
}

function initUnitsTable() {
    unitsTable.replaceChildren();

    const grid = document.createElement("div");

    grid.className = "units-table-grid";

    for (let i = 1; i < UNITS.length; i++) {
        const factor = 2 ** (
            UNITS[i].power - UNITS[i - 1].power
        );

        const card = document.createElement("div");

        card.className = "power-card unit-table-card";

        if (i === 1) {
            card.classList.add("power-card-important");
        }

        const heading = document.createElement("div");

        heading.className = "power-expression";

        heading.textContent =
            `1 ${UNITS[i].name}`;

        const value = document.createElement("div");

        value.className = "power-value";

        value.textContent =
            `${factor} ${UNITS[i - 1].name}`;

        const reverse = document.createElement("p");

        reverse.className = "demo-caption";

        reverse.textContent =
            `${factor} ${UNITS[i - 1].name} = ` +
            `1 ${UNITS[i].name}`;

        card.append(heading, value, reverse);
        grid.appendChild(card);
    }

    unitsTable.appendChild(grid);

    const note = document.createElement("div");

    note.className = "theory-example";

    note.textContent =
        "Кисуня, не забывай: между битом и байтом " +
        "используем число 8, а между остальными " +
        "соседними единицами — 1024. ♡";

    unitsTable.appendChild(note);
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

initBitDemonstration();
initByteDemonstration();
initUnitsDemonstration();
initUnitsTable();

generateQuestion();