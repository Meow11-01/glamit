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


let correctAnswer = 0;
let correctCount = 0;
let incorrectCount = 0;
let streak = 0;

const correctDisplay = document.getElementById("correct");
const incorrectDisplay = document.getElementById("incorrect");
const streakDisplay = document.getElementById("streak");
const checkButton = document.getElementById("check-button");

let isAnswered = false;
const TRAINER_ID = "image-encoding";

const TASK_TYPES = [
    "volume",
    "pixels",
    "dimensions",
    "depth",
    "colors"
];

let mode = "volume";

let mistakes = new Array(TASK_TYPES.length).fill(0);

let currentTask = null;

const modeButtons = document.querySelectorAll(".mode-button");


const activityButtons = document.querySelectorAll(".activity-button");
const statistics = document.querySelector(".statistics");
const theoryPanel = document.getElementById("theory-panel");
const modeSelector = document.querySelector(".mode-selector");
const theoryToPractice = document.getElementById("theory-to-practice");
const imageVolumeDemonstration =
    document.getElementById("image-volume-demonstration");

const colorModelDemonstration =
    document.getElementById("color-model-demonstration");

const imageDepthTable =
    document.getElementById("image-depth-table");

const questionTitle = document.getElementById("question-title");
const answerUnit = document.getElementById("answer-unit");
const solutionPanel = document.getElementById("solution-panel");
const solutionContent = document.getElementById("solution-content");
const nextQuestion = document.getElementById("next-question");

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

const IMAGE_STORIES = [
    {
        title: "Фотосессия ноготочков 💅",
        introduction: "Кисуня подготовила фотографию своего нового маникюра."
    },
    {
        title: "Коллекция помад 💄",
        introduction: "Кисуня создала изображение для каталога эксклюзивных помад."
    },
    {
        title: "Гламурная афиша 👑",
        introduction: "Организаторы VIP-вечеринки подготовили цифровую афишу."
    },
    {
        title: "Роскошная аватарочка ♡",
        introduction: "Кисуня нарисовала новую аватарку для своего блога."
    },
    {
        title: "Лавандовая коллекция ✨",
        introduction: "Дизайнер подготовил изображение новой коллекции платьев."
    },
    {
        title: "Гламурный гардероб 🎀",
        introduction: "Кисуня сфотографировала свой роскошный гардероб."
    },
    {
        title: "Бриллиантовое сияние 💎",
        introduction: "Ювелирный бутик подготовил фотографию украшений."
    },
    {
        title: "Гламурный блог ♡",
        introduction: "Кисуня создала обложку для публикации о модных трендах."
    },
    {
        title: "Розовый шопинг 🛍️",
        introduction: "Бутик дизайнерских сумочек подготовил рекламное изображение."
    },
    {
        title: "Секреты макияжа 💋",
        introduction: "Кисуня создала иллюстрацию для инструкции по макияжу."
    },
    {
        title: "Салон абсолютного гламура 💅",
        introduction: "Салон красоты подготовил изображение для своего сайта."
    },
    {
        title: "Приглашение для элиты 👑",
        introduction: "Кисуня создала цифровое приглашение на закрытую вечеринку."
    }
];

const IMAGE_UNITS = [
    { name: "бит", factor: 1 },
    { name: "байт", factor: 8 },
    { name: "Кбайт", factor: 8192 },
    { name: "Мбайт", factor: 8388608 }
];

const IMAGE_DIMENSIONS = [
    8, 16, 32, 64,
    128, 256, 512
];

const IMAGE_DEPTHS = [
    1, 2, 3, 4, 5, 6,
    7, 8, 9, 10, 11, 12
];

const IMAGE_COLOR_COUNTS = [
    3, 5, 6, 7,
    10, 12, 20, 25,
    30, 40, 50, 60,
    100, 120, 200, 250,
    300, 500, 1000, 2000
];

const IMAGE_TASK_VARIANTS = {
    volume: [
        "by-depth",
        "by-colors"
    ],

    pixels: [
        "by-dimensions",
        "by-volume"
    ],

    dimensions: [
        "width",
        "height"
    ],

    depth: [
        "by-volume",
        "by-colors"
    ],

    colors: [
        "by-depth",
        "by-volume"
    ]
};

function randomItem(array) {
    return array[
        Math.floor(Math.random() * array.length)
    ];
}

function formatTaskNumber(number) {
    return number.toLocaleString("ru-RU");
}

function getMinimumWeight(colors) {

    let bits = 1;

    while (2 ** bits < colors) {
        bits++;
    }

    return bits;
}

function createImageTaskParams(type) {

    const variants = IMAGE_TASK_VARIANTS[type];

    if (!variants) {
        throw new Error("Неизвестный тип задачи");
    }

    const variant = randomItem(variants);

    const story = Math.floor(
        Math.random() * IMAGE_STORIES.length
    );

    const width = randomItem(IMAGE_DIMENSIONS);
    const height = randomItem(IMAGE_DIMENSIONS);

    let depth = randomItem(IMAGE_DEPTHS);

    let colors = 2 ** depth;

    if (variant === "by-colors") {

        colors = randomItem([
            ...IMAGE_COLOR_COUNTS,
            2, 4, 8, 16, 32,
            64, 128, 256, 512,
            1024, 4096
        ]);

        depth = getMinimumWeight(colors);
    }

    const volumeBits =
        width * height * depth;

    const availableUnits = IMAGE_UNITS.filter(
        unit =>
            volumeBits % unit.factor === 0 &&
            volumeBits / unit.factor <= 4096
    );
    if (availableUnits.length === 0) {
        return createImageTaskParams(type);
    }
    const unit = randomItem(availableUnits);

    return {
        type,
        variant,
        story,
        width,
        height,
        depth,
        colors,
        unitFactor: unit.factor
    };
}

function createTask(type, params = null) {

    const data = params || createImageTaskParams(type);

    const story = IMAGE_STORIES[data.story];

    const variant = data.variant;

    const width = data.width;
    const height = data.height;

    const depth = data.depth;
    const colors = data.colors;

    const unit = IMAGE_UNITS.find(
        item => item.factor === data.unitFactor
    );

    if (
        !story ||
        !unit ||
        !IMAGE_TASK_VARIANTS[type]?.includes(variant)
    ) {
        throw new Error("Некорректные параметры задачи");
    }

    const pixels = width * height;

    const volumeBits = pixels * depth;

    const volume = volumeBits / unit.factor;

    const maxColors = 2 ** depth;

    const f = formatTaskNumber;

    const dimensions =
        `${f(width)} × ${f(height)} пикселей`;

    const givenVolume =
        `${f(volume)} ${unit.name}`;

    const solution = [];

    function addVolumeConversion() {

        if (unit.factor !== 1) {

            solution.push(
                `Переводим объём в биты: ` +
                `${f(volume)} · ${f(unit.factor)} = ` +
                `${f(volumeBits)} бит.`
            );
        }
    }

    function addPixelCalculation() {

        solution.push(
            `Находим количество пикселей: ` +
            `K = a · b = ${f(width)} · ` +
            `${f(height)} = ${f(pixels)}.`
        );
    }

    function addDepthCalculation() {

        solution.push(
            `2^${depth - 1} = ` +
            `${f(2 ** (depth - 1))} — ` +
            `недостаточно для ${f(colors)} цветов.`
        );

        solution.push(
            `2^${depth} = ${f(maxColors)} — ` +
            `достаточно.`
        );

        solution.push(
            `Минимальная глубина кодирования: ` +
            `${depth} бит.`
        );
    }

    function makeTask(text, correctAnswer, answerUnit) {

        return {
            type,
            title: story.title,

            text:
                story.introduction + " " + text,

            correctAnswer,

            unit: answerUnit,

            solution
        };
    }


    // 1. Информационный объём изображения

    if (type === "volume") {

        let condition;

        if (variant === "by-colors") {

            condition =
                `Размер изображения — ${dimensions}. ` +
                `Необходимо закодировать ${f(colors)} цветов. ` +
                `Используется минимальная глубина кодирования.`;

            addDepthCalculation();

        } else {

            condition =
                `Размер изображения — ${dimensions}. ` +
                `Глубина кодирования цвета — ${depth} бит.`;
        }

        addPixelCalculation();

        solution.push(
            `Вычисляем объём: I = K · i = ` +
            `${f(pixels)} · ${depth} = ` +
            `${f(volumeBits)} бит.`
        );

        if (unit.factor !== 1) {

            solution.push(
                `Переводим в ${unit.name}: ` +
                `${f(volumeBits)} : ${f(unit.factor)} = ` +
                `${f(volume)} ${unit.name}.`
            );
        }

        solution.push(
            `Ответ: ${f(volume)} ${unit.name}.`
        );

        return makeTask(
            condition +
            ` Определи информационный объём ` +
            `несжатых пиксельных данных в ${unit.name}.`,

            volume,

            unit.name
        );
    }


    // 2. Количество пикселей

    if (type === "pixels") {

        if (variant === "by-dimensions") {

            addPixelCalculation();

            solution.push(
                `Ответ: ${f(pixels)} пикселей.`
            );

            return makeTask(
                `Размер изображения — ${dimensions}. ` +
                `Определи общее количество пикселей.`,

                pixels,

                "пикселей"
            );
        }

        addVolumeConversion();

        solution.push(
            `Используем формулу K = I : i.`
        );

        solution.push(
            `K = ${f(volumeBits)} : ${depth} = ` +
            `${f(pixels)}.`
        );

        solution.push(
            `Ответ: ${f(pixels)} пикселей.`
        );

        return makeTask(
            `Объём несжатых пиксельных данных — ` +
            `${givenVolume}. ` +
            `Глубина кодирования — ${depth} бит. ` +
            `Определи количество пикселей изображения.`,

            pixels,

            "пикселей"
        );
    }


    // 3. Размеры изображения

    if (type === "dimensions") {

        const findWidth = variant === "width";

        const knownDimension =
            findWidth ? height : width;

        const unknownDimension =
            findWidth ? width : height;

        const knownName =
            findWidth ? "Высота" : "Ширина";

        const unknownName =
            findWidth ? "ширину" : "высоту";

        const formula = findWidth
            ? "a = I : (b · i)"
            : "b = I : (a · i)";

        addVolumeConversion();

        solution.push(
            `Используем формулу ${formula}.`
        );

        solution.push(
            `${findWidth ? "a" : "b"} = ` +
            `${f(volumeBits)} : ` +
            `(${f(knownDimension)} · ${depth}) = ` +
            `${f(unknownDimension)}.`
        );

        solution.push(
            `Ответ: ${f(unknownDimension)} пикселей.`
        );

        return makeTask(
            `Объём несжатых пиксельных данных — ` +
            `${givenVolume}. ` +
            `${knownName} изображения составляет ` +
            `${f(knownDimension)} пикселей. ` +
            `Глубина кодирования — ${depth} бит. ` +
            `Определи ${unknownName} изображения.`,

            unknownDimension,

            "пикселей"
        );
    }


    // 4. Глубина кодирования

    if (type === "depth") {

        if (variant === "by-colors") {

            addDepthCalculation();

            solution.push(
                `Ответ: ${depth} бит.`
            );

            return makeTask(
                `Для изображения необходимо закодировать ` +
                `${f(colors)} различных цветов. ` +
                `Определи минимальную глубину кодирования.`,

                depth,

                "бит"
            );
        }

        addVolumeConversion();

        addPixelCalculation();

        solution.push(
            `Используем формулу i = I : K.`
        );

        solution.push(
            `i = ${f(volumeBits)} : ` +
            `${f(pixels)} = ${depth} бит.`
        );

        solution.push(
            `Ответ: ${depth} бит.`
        );

        return makeTask(
            `Размер изображения — ${dimensions}. ` +
            `Объём несжатых пиксельных данных — ` +
            `${givenVolume}. ` +
            `Определи глубину кодирования цвета.`,

            depth,

            "бит"
        );
    }


    // 5. Максимальное количество цветов

    if (type === "colors") {

        if (variant === "by-volume") {

            addVolumeConversion();

            addPixelCalculation();

            solution.push(
                `Находим глубину кодирования: ` +
                `i = I : K = ${f(volumeBits)} : ` +
                `${f(pixels)} = ${depth} бит.`
            );
        }

        solution.push(
            `Используем формулу Nmax = 2^i.`
        );

        solution.push(
            `Nmax = 2^${depth} = ${f(maxColors)}.`
        );

        solution.push(
            `Ответ: ${f(maxColors)} цветов.`
        );

        const condition = variant === "by-volume"
            ? `Размер изображения — ${dimensions}. ` +
            `Объём несжатых пиксельных данных — ` +
            `${givenVolume}.`
            : `Глубина кодирования цвета — ${depth} бит.`;

        return makeTask(
            condition +
            ` Определи максимальное количество ` +
            `цветов, которое можно закодировать.`,

            maxColors,

            "цветов"
        );
    }

    throw new Error("Неизвестный тип задачи");
}

function generateTestQuestions() {

    const tasks = [];
    const usedTasks = new Set();

    const types = mode === "mixed"
        ? shuffleArray([
            ...TASK_TYPES,
            ...TASK_TYPES
        ])
        : Array(TEST_LENGTH).fill(mode);

    for (const type of types) {

        let task;
        let key;

        do {

            task = createTask(type);

            key = task.text;

        } while (usedTasks.has(key));

        usedTasks.add(key);

        tasks.push(task);
    }

    return tasks;
}

function selectTaskType() {
    if (mode !== "mixed") {
        return mode;
    }

    const weights = TASK_TYPES.map(
        (_, index) => 1 + mistakes[index] * 2
    );

    const total = weights.reduce(
        (sum, weight) => sum + weight, 0
    );

    let random = Math.random() * total;

    for (let index = 0; index < weights.length; index++) {
        random -= weights[index];

        if (random < 0) {
            return TASK_TYPES[index];
        }
    }

    return TASK_TYPES[TASK_TYPES.length - 1];
}

function renderTask(task) {
    currentTask = task;

    correctAnswer = task.correctAnswer;

    questionTitle.textContent = task.title;

    question.textContent = task.text;

    answerUnit.textContent = task.unit;

    answer.value = "";
    answer.readOnly = false;

    feedback.textContent = "";
    feedback.className = "";

    solutionPanel.hidden = true;
    solutionContent.replaceChildren();

    checkButton.hidden = false;

    isAnswered = false;

    answer.focus();
}

function generateQuestion() {
    const type = selectTaskType();

    let task;

    do {
        task = createTask(type);
    } while (
        currentTask &&
        task.text === currentTask.text
    );

    renderTask(task);

    checkButton.textContent =
        "Проверить ответик ♡";
}

function showTestQuestion() {
    const task = testQuestions[testIndex];

    renderTask(task);

    progressCounter.textContent =
        `${testIndex + 1} / ${TEST_LENGTH}`;

    progressFill.style.width =
        `${testIndex / TEST_LENGTH * 100}%`;

    checkButton.textContent =
        "Ответить ♡";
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

    attemptId = null;

    recordStatus.textContent = "";

    testQuestions = [];
    testAnswers = [];
    testIndex = 0;

    statistics.hidden = true;
    testProgress.hidden = true;
    taskArea.hidden = true;
    testResults.hidden = true;

    setBusy(true);

    cloudStatus.textContent =
        "Готовим гламурную самопроверочку… ♡";

    try {
        let session = null;

        if (cloud) {
            const { data, error } =
                await cloud.auth.getSession();

            if (error) {
                throw error;
            }

            session = data.session;
        }

        if (session) {
            const result = await cloudRequest(
                "start-test",
                {
                    trainer: TRAINER_ID,
                    mode: mode
                }
            );

            if (
                !Array.isArray(result.questions) ||
                result.questions.length !== TEST_LENGTH ||
                !result.attempt_id
            ) {
                throw new Error(
                    "Некорректный ответ сервера"
                );
            }

            testQuestions = result.questions.map(
                params => createTask(
                    params.type,
                    params
                )
            );

            attemptId = result.attempt_id;

            cloudStatus.textContent =
                "Облачная самопроверочка — сердечки идут в рейтинг! 👑";

        } else {
            testQuestions = generateTestQuestions();

            cloudStatus.textContent =
                "Гостевая самопроверочка — без облачного рекорда.";
        }

    } catch (error) {
        console.error(error);

        attemptId = null;

        testQuestions = generateTestQuestions();

        cloudStatus.textContent =
            "Облако недоступно: " +
            error.message +
            " Локальная самопроверочка без рекорда.";

    } finally {
        setBusy(false);
    }

    testProgress.hidden = false;
    taskArea.hidden = false;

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
        ![...TASK_TYPES, "mixed"].includes(selectedMode)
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

function initImageVolumeDemonstration() {

    imageVolumeDemonstration.innerHTML = `
        <div class="power-demo image-volume-demo">

            <h4>Пиксельное сердечко ♡</h4>

            <div class="pixel-preview">
                <canvas id="glam-pixel-canvas"
                        width="16"
                        height="16"
                        aria-label="Пиксельное сердечко">
                </canvas>
            </div>

            <p id="pixel-image-caption"
               class="demo-caption"></p>

            <div id="pixel-inspector"
                 class="theory-formula">
                Нажми на любой пиксель ♡
            </div>

            <div class="image-dimension-controls">

                <div>
                    <label for="image-width">
                        Ширина изображения
                    </label>

                    <select id="image-width"
                            class="glam-select">
                        <option value="8">8 пикселей</option>
                        <option value="16" selected>16 пикселей</option>
                        <option value="32">32 пикселя</option>
                        <option value="64">64 пикселя</option>
                        <option value="128">128 пикселей</option>
                    </select>
                </div>

                <div>
                    <label for="image-height">
                        Высота изображения
                    </label>

                    <select id="image-height"
                            class="glam-select">
                        <option value="8">8 пикселей</option>
                        <option value="16" selected>16 пикселей</option>
                        <option value="32">32 пикселя</option>
                        <option value="64">64 пикселя</option>
                        <option value="128">128 пикселей</option>
                    </select>
                </div>

            </div>

            <label for="image-parameter-mode">
                Что будем изменять?
            </label>

            <select id="image-parameter-mode"
                    class="glam-select">

                <option value="depth">
                    Глубину кодирования
                </option>

                <option value="colors">
                    Количество цветов
                </option>

            </select>

            <div id="image-depth-controls">

                <label for="image-depth">
                    Глубина кодирования:
                    <strong id="image-depth-value">4</strong> бит
                </label>

                <input type="range"
                       id="image-depth"
                       min="1"
                       max="24"
                       step="1"
                       value="4">

            </div>

            <div id="image-colors-controls" hidden>

                <label for="image-colors">
                    Необходимое количество цветов
                </label>

                <input type="number"
                       id="image-colors"
                       min="2"
                       max="16777216"
                       step="1"
                       value="16">

            </div>

            <h4>Гламурная палитра 💄</h4>

            <div id="image-palette"
                 class="image-palette"></div>

            <p id="image-palette-caption"
               class="demo-caption"></p>

            <div class="text-metrics">

                <div class="text-metric">
                    <span>Количество пикселей</span>
                    <strong id="image-pixel-count"></strong>
                    <span>K</span>
                </div>

                <div class="text-metric">
                    <span>Глубина кодирования</span>
                    <strong id="image-depth-result"></strong>
                    <span>i</span>
                </div>

                <div class="text-metric">
                    <span>Цветов в палитре</span>
                    <strong id="image-color-count"></strong>
                    <span>N</span>
                </div>

                <div class="text-metric">
                    <span>Максимум цветов</span>
                    <strong id="image-max-colors"></strong>
                    <span>Nmax</span>
                </div>

            </div>

            <div id="image-pixels-formula"
                 class="theory-formula"></div>

            <div id="image-colors-formula"
                 class="theory-formula"></div>

            <div id="image-volume-formula"
                 class="theory-formula"></div>

            <h4>Информационный объём</h4>

            <div class="text-metrics">

                <div class="text-metric">
                    <span>Биты</span>
                    <strong id="image-volume-bits"></strong>
                </div>

                <div class="text-metric">
                    <span>Байты</span>
                    <strong id="image-volume-bytes"></strong>
                </div>

                <div class="text-metric">
                    <span>Кбайты</span>
                    <strong id="image-volume-kbytes"></strong>
                </div>

                <div class="text-metric">
                    <span>Мбайты</span>
                    <strong id="image-volume-mbytes"></strong>
                </div>

            </div>

            <p id="image-volume-explanation"
               class="demo-caption"></p>

            <div class="demo-controls">
                <button type="button" id="image-demo-reset">
                    Вернуть исходный гламур ♡
                </button>
            </div>

            <p class="demo-caption">
                Рассчитывается объём несжатых
                пиксельных данных без учёта
                служебной информации и хранения палитры.
            </p>

        </div>
    `;

    const get = id => document.getElementById(id);

    const canvas = get("glam-pixel-canvas");
    const ctx = canvas.getContext("2d");

    const widthInput = get("image-width");
    const heightInput = get("image-height");

    const parameterMode = get("image-parameter-mode");

    const depthInput = get("image-depth");
    const colorsInput = get("image-colors");

    const palette = get("image-palette");

    let pixelCodes = [];
    let currentDepth = 4;
    let currentColors = 16;

    function format(value) {
        return value.toLocaleString("ru-RU", {
            maximumFractionDigits: 10
        });
    }

    function minimumDepth(colors) {
        let bits = 1;

        while (2 ** bits < colors) {
            bits++;
        }

        return bits;
    }

    function getPaletteColor(index, count) {

        if (count === 2) {
            return index === 0
                ? "#ffffff"
                : "#000000";
        }

        if (index === 0) {
            return "#ffffff";
        }

        const position =
            (index - 1) / Math.max(1, count - 2);

        const hue = 285 + position * 65;

        const saturation = 85;

        const lightness = 28 + position * 57;

        return `hsl(${hue}, ${saturation}%, ${lightness}%)`;
    }

    function isInsideHeart(x, y) {

        const a = (x - 0.5) * 2.8;
        const b = (0.53 - y) * 2.8;

        return (
            (a * a + b * b - 1) ** 3 -
            a * a * b ** 3
        ) <= 0;
    }

    function drawImage(width, height, colors) {

        canvas.width = width;
        canvas.height = height;

        pixelCodes = new Array(width * height);

        for (let y = 0; y < height; y++) {

            for (let x = 0; x < width; x++) {

                const nx = (x + 0.5) / width;
                const ny = (y + 0.5) / height;

                let colorIndex = 0;

                if (isInsideHeart(nx, ny)) {

                    const shade = Math.min(
                        1,
                        Math.max(
                            0,
                            (nx + ny) / 2
                        )
                    );

                    colorIndex = 1 + Math.round(
                        shade * (colors - 2)
                    );
                }

                pixelCodes[y * width + x] =
                    colorIndex;

                ctx.fillStyle = getPaletteColor(
                    colorIndex,
                    colors
                );

                ctx.fillRect(x, y, 1, 1);
            }
        }

        get("pixel-inspector").textContent =
            "Нажми на любой пиксель ♡";
    }

    function drawPalette(colors, depth) {

        palette.replaceChildren();

        const visible = Math.min(colors, 16);

        for (let index = 0; index < visible; index++) {

            const colorIndex = Math.round(
                index * (colors - 1) /
                (visible - 1)
            );

            const swatch =
                document.createElement("div");

            swatch.className = "image-palette-swatch";

            const sample =
                document.createElement("div");

            sample.className = "image-palette-color";

            sample.style.backgroundColor =
                getPaletteColor(colorIndex, colors);

            const code =
                document.createElement("span");

            code.className = "image-palette-code";

            code.textContent =
                colorIndex.toString(2)
                    .padStart(depth, "0");

            swatch.append(sample, code);

            palette.appendChild(swatch);
        }

        get("image-palette-caption").textContent =
            colors > 16
                ? `Показаны 16 образцов из ${format(colors)} доступных кодов палитры.`
                : `Показаны все ${format(colors)} коды палитры.`;
    }

    function updateImage() {

        const width = Number(widthInput.value);
        const height = Number(heightInput.value);

        const byColors =
            parameterMode.value === "colors";

        get("image-depth-controls").hidden =
            byColors;

        get("image-colors-controls").hidden =
            !byColors;

        let depth;
        let colors;

        if (byColors) {

            colors = Number(colorsInput.value);

            if (
                !Number.isInteger(colors) ||
                colors < 2 ||
                colors > 16777216
            ) {
                return;
            }

            depth = minimumDepth(colors);

            depthInput.value = depth;

        } else {

            depth = Number(depthInput.value);

            colors = 2 ** depth;

            colorsInput.value = colors;
        }

        currentDepth = depth;
        currentColors = colors;

        const pixels = width * height;

        const maxColors = 2 ** depth;

        const bits = pixels * depth;

        const bytes = bits / 8;

        const kbytes = bytes / 1024;

        const mbytes = kbytes / 1024;

        get("image-depth-value").textContent =
            depth;

        get("pixel-image-caption").textContent =
            `${width} × ${height} пикселей`;

        get("image-pixel-count").textContent =
            format(pixels);

        get("image-depth-result").textContent =
            `${depth} бит`;

        get("image-color-count").textContent =
            format(colors);

        get("image-max-colors").textContent =
            format(maxColors);

        get("image-pixels-formula").textContent =
            `K = ${width} · ${height} = ${format(pixels)}`;

        get("image-colors-formula").innerHTML =
            `N<sub>max</sub> = 2<sup>${depth}</sup> = ` +
            format(maxColors);

        get("image-volume-formula").textContent =
            `I = ${width} · ${height} · ${depth} = ` +
            `${format(bits)} бит`;

        get("image-volume-bits").textContent =
            format(bits);

        get("image-volume-bytes").textContent =
            format(bytes);

        get("image-volume-kbytes").textContent =
            format(kbytes);

        get("image-volume-mbytes").textContent =
            format(mbytes);

        if (byColors) {

            get("image-volume-explanation").textContent =
                `Для ${format(colors)} цветов необходимо ` +
                `минимум ${depth} бит на пиксель. ` +
                `При этом остаётся ${format(maxColors - colors)} ` +
                `неиспользованных кодов.`;

        } else {

            get("image-volume-explanation").textContent =
                `При глубине ${depth} бит можно закодировать ` +
                `до ${format(maxColors)} различных цветов. ` +
                `Необязательно использовать их все.`;
        }

        drawImage(width, height, colors);

        drawPalette(colors, depth);
    }

    canvas.addEventListener("click", event => {

        const rect = canvas.getBoundingClientRect();

        const x = Math.min(
            canvas.width - 1,
            Math.max(
                0,
                Math.floor(
                    (event.clientX - rect.left) /
                    rect.width * canvas.width
                )
            )
        );

        const y = Math.min(
            canvas.height - 1,
            Math.max(
                0,
                Math.floor(
                    (event.clientY - rect.top) /
                    rect.height * canvas.height
                )
            )
        );

        const colorIndex =
            pixelCodes[y * canvas.width + x];

        const code = colorIndex.toString(2)
            .padStart(currentDepth, "0");

        get("pixel-inspector").textContent =
            `Пиксель (${x + 1}; ${y + 1}) — ` +
            `код ${code}`;
    });

    widthInput.addEventListener(
        "change", updateImage
    );

    heightInput.addEventListener(
        "change", updateImage
    );

    parameterMode.addEventListener(
        "change", updateImage
    );

    depthInput.addEventListener(
        "input", updateImage
    );

    colorsInput.addEventListener(
        "input", updateImage
    );

    colorsInput.addEventListener("change", () => {

        const value = Number(colorsInput.value);

        colorsInput.value = Math.min(
            16777216,
            Math.max(
                2,
                Number.isFinite(value)
                    ? Math.round(value)
                    : 2
            )
        );

        updateImage();
    });

    get("image-demo-reset")
        .addEventListener("click", () => {

            widthInput.value = 16;
            heightInput.value = 16;

            parameterMode.value = "depth";

            depthInput.value = 4;
            colorsInput.value = 16;

            updateImage();
        });

    updateImage();
}

function initColorModelDemonstration() {

    colorModelDemonstration.innerHTML = `
        <div class="power-demo color-lab">

            <h4>Лаборатория гламурных оттенков ♡</h4>

            <div class="color-model-buttons">

                <button type="button" data-color-model="RGB">
                    RGB
                </button>

                <button type="button" data-color-model="CMY">
                    CMY
                </button>

                <button type="button" data-color-model="CMYK">
                    CMYK
                </button>

                <button type="button" data-color-model="HSV">
                    HSV
                </button>

            </div>

            <div id="color-model-description"
                 class="color-model-description"></div>

            <div class="color-mixing-preview">

                <canvas id="color-mixing-canvas"
                        width="360"
                        height="280"
                        aria-label="Демонстрация смешивания цветов">
                </canvas>

            </div>

            <div id="color-components"></div>

            <h4>Твой гламурный оттенок</h4>

            <div id="color-result-preview"
                 class="color-result-preview">

                <span id="color-result-hex"></span>

            </div>

            <div id="color-result-values"
                 class="theory-formula"></div>

            <div id="color-mixing-explanation"
                 class="demo-caption"></div>

            <h4>Коллекция оттенков кисуни</h4>

            <div id="color-presets"
                 class="color-presets"></div>

            <div class="theory-example color-challenge">

                <h4>Испытание на абсолютный гламур 👑</h4>

                <p id="color-challenge-task"></p>

                <div id="color-challenge-target"
                     class="color-challenge-target"></div>

                <p id="color-challenge-feedback"
                   aria-live="polite"></p>

                <div class="demo-controls">

                    <button type="button"
                            id="check-color-challenge">
                        Проверить оттеночек ♡
                    </button>

                    <button type="button"
                            id="next-color-challenge">
                        Другое испытание →
                    </button>

                </div>

            </div>

            <div class="demo-controls">

                <button type="button"
                        id="reset-color-model">
                    Сбросить настройки
                </button>

            </div>

        </div>
    `;

    const get = id => document.getElementById(id);

    const canvas = get("color-mixing-canvas");

    const renderScale = 3;

    const canvasWidth = 360;
    const canvasHeight = 280;

    canvas.width = canvasWidth * renderScale;
    canvas.height = canvasHeight * renderScale;

    const ctx = canvas.getContext("2d");

    ctx.scale(renderScale, renderScale);

    const components = get("color-components");

    const initialValues = {
        RGB: [255, 105, 180],
        CMY: [0, 60, 30],
        CMYK: [0, 60, 30, 0],
        HSV: [330, 60, 100]
    };

    const values = {
        RGB: [...initialValues.RGB],
        CMY: [...initialValues.CMY],
        CMYK: [...initialValues.CMYK],
        HSV: [...initialValues.HSV]
    };

    let model = "RGB";
    let challengeIndex = 0;

    const definitions = {

        RGB: {
            description:
                "RGB — аддитивная модель. " +
                "Смешиваем красный, зелёный и синий свет.",

            channels: [
                { name: "R — красный", max: 255, color: "#ef4444" },
                { name: "G — зелёный", max: 255, color: "#22c55e" },
                { name: "B — синий", max: 255, color: "#3b82f6" }
            ],

            presets: [
                { name: "Фуксия", values: [255, 0, 255] },
                { name: "Розовый", values: [255, 105, 180] },
                { name: "Золото", values: [255, 215, 0] },
                { name: "Лавандовый", values: [230, 190, 255] },
                { name: "Белый", values: [255, 255, 255] },
                { name: "Чёрный", values: [0, 0, 0] }
            ],

            challenges: [
                {
                    task: "Получи пурпурный цвет, смешав красный и синий свет.",
                    target: [255, 0, 255],
                    hint: "Красный и синий — максимум. Зелёный — ноль."
                },
                {
                    task: "Получи жёлтый цвет.",
                    target: [255, 255, 0],
                    hint: "Смешай красный и зелёный свет."
                },
                {
                    task: "Получи белый цвет.",
                    target: [255, 255, 255],
                    hint: "Установи все три компонента на максимум."
                },
                {
                    task: "Получи голубой цвет.",
                    target: [0, 255, 255],
                    hint: "Смешай зелёный и синий свет."
                },
                {
                    task: "Выключи весь свет и получи чёрный цвет.",
                    target: [0, 0, 0],
                    hint: "Все компоненты должны быть равны нулю."
                },
                {
                    task: "Кисуне нужен яркий красный цвет для нового маникюра. Используй только красный свет.",
                    target: [255, 0, 0],
                    hint: "R = 255, G = 0, B = 0."
                },
                {
                    task: "Создай максимально яркое зелёное сияние для VIP-вечеринки.",
                    target: [0, 255, 0],
                    hint: "Оставь только зелёный компонент на максимуме."
                },
                {
                    task: "Получи насыщенный синий цвет для коллекции украшений с сапфирами.",
                    target: [0, 0, 255],
                    hint: "Используй только синий свет максимальной интенсивности."
                },
                {
                    task: "Создай серый оттенок для серебряной сумочки. Интенсивность всех компонентов должна быть равна 128.",
                    target: [128, 128, 128],
                    hint: "Для серого цвета все три компонента должны быть одинаковыми."
                },
                {
                    task: "Кисуня хочет затемнить фуксию. Установи интенсивность красного и синего компонентов на 128.",
                    target: [128, 0, 128],
                    hint: "R = 128, G = 0, B = 128."
                },
                {
                    task: "Создай розовый оттенок для ноготочков: красный — 255, зелёный — 128, синий — 192.",
                    target: [255, 128, 192],
                    hint: "Установи указанную интенсивность каждого компонента."
                },
                {
                    task: "Создай персиковый оттенок блеска для губ. Красный компонент — 255, зелёный — 192, синий — 128.",
                    target: [255, 192, 128],
                    hint: "Красный должен быть самым интенсивным, а синий — наименее интенсивным."
                },
                {
                    task: "Подбери лавандовый оттенок для гламурного платья. Красный — 192, зелёный — 128, синий — 255.",
                    target: [192, 128, 255],
                    hint: "Установи синий компонент на максимум, затем настрой красный и зелёный."
                }
            ]
        },

        CMY: {
            description:
                "CMY — субтрактивная модель. " +
                "Красители поглощают часть падающего света.",

            channels: [
                { name: "C — голубой", max: 100, color: "#00cfe8" },
                { name: "M — пурпурный", max: 100, color: "#ec00ac" },
                { name: "Y — жёлтый", max: 100, color: "#eab308" }
            ],

            presets: [
                { name: "Фуксия", values: [0, 100, 0] },
                { name: "Розовый", values: [0, 60, 30] },
                { name: "Красный", values: [0, 100, 100] },
                { name: "Синий", values: [100, 100, 0] },
                { name: "Белый", values: [0, 0, 0] },
                { name: "Чёрный", values: [100, 100, 100] }
            ],

            challenges: [
                {
                    task: "Получи красный цвет с помощью красителей.",
                    target: [255, 0, 0],
                    hint: "Смешай пурпурный и жёлтый красители."
                },
                {
                    task: "Получи синий цвет.",
                    target: [0, 0, 255],
                    hint: "Смешай голубой и пурпурный красители."
                },
                {
                    task: "Получи зелёный цвет.",
                    target: [0, 255, 0],
                    hint: "Смешай голубой и жёлтый красители."
                },
                {
                    task: "Получи белый цвет бумаги.",
                    target: [255, 255, 255],
                    hint: "Убери все красители."
                },
                {
                    task: "Получи чёрный цвет в идеальной модели CMY.",
                    target: [0, 0, 0],
                    hint: "Установи все компоненты на 100%."
                }
            ]
        },

        CMYK: {
            description:
                "CMYK — модель для печати. " +
                "К трём цветным компонентам добавляется чёрный.",

            channels: [
                { name: "C — голубой", max: 100, color: "#00cfe8" },
                { name: "M — пурпурный", max: 100, color: "#ec00ac" },
                { name: "Y — жёлтый", max: 100, color: "#eab308" },
                { name: "K — чёрный", max: 100, color: "#222222" }
            ],

            presets: [
                { name: "Фуксия", values: [0, 100, 0, 0] },
                { name: "Розовый", values: [0, 60, 30, 0] },
                { name: "Бордовый", values: [0, 100, 50, 50] },
                { name: "Серый", values: [0, 0, 0, 50] },
                { name: "Белый", values: [0, 0, 0, 0] },
                { name: "Чёрный", values: [0, 0, 0, 100] }
            ],

            challenges: [
                {
                    task: "Получи чёрный цвет, используя только чёрную краску.",
                    target: [0, 0, 0],
                    required: [0, 0, 0, 100],
                    hint: "C, M и Y — 0%, K — 100%."
                },
                {
                    task: "Получи серый цвет, используя 50% чёрной краски.",
                    target: [128, 128, 128],
                    required: [0, 0, 0, 50],
                    hint: "Убери цветные краски и установи K на 50%."
                },
                {
                    task: "Получи красный цвет без чёрной краски.",
                    target: [255, 0, 0],
                    hint: "Пурпурный и жёлтый — 100%, остальные — 0%."
                },
                {
                    task: "Получи белый цвет бумаги.",
                    target: [255, 255, 255],
                    hint: "Все четыре компонента должны быть равны нулю."
                }
            ]
        },

        HSV: {
            description:
                "HSV — выбираем цветовой тон, " +
                "насыщенность и яркость оттенка.",

            channels: [
                { name: "H — цветовой тон", max: 360, color: "#db2777" },
                { name: "S — насыщенность", max: 100, color: "#ec4899" },
                { name: "V — яркость", max: 100, color: "#9333ea" }
            ],

            presets: [
                { name: "Фуксия", values: [300, 100, 100] },
                { name: "Розовый", values: [330, 60, 100] },
                { name: "Красный", values: [0, 100, 100] },
                { name: "Лавандовый", values: [270, 25, 100] },
                { name: "Белый", values: [0, 0, 100] },
                { name: "Чёрный", values: [0, 0, 0] }
            ],

            challenges: [
                {
                    task: "Получи максимально насыщенную и яркую фуксию.",
                    target: [255, 0, 255],
                    hint: "H = 300°, S = 100%, V = 100%."
                },
                {
                    task: "Получи серый цвет с яркостью 50%.",
                    target: [128, 128, 128],
                    hint: "Установи насыщенность на 0%, яркость на 50%."
                },
                {
                    task: "Получи чёрный цвет.",
                    target: [0, 0, 0],
                    hint: "При V = 0% остальные компоненты не влияют на результат."
                },
                {
                    task: "Получи белый цвет.",
                    target: [255, 255, 255],
                    hint: "Насыщенность — 0%, яркость — 100%."
                },
                {
                    task: "Получи максимально насыщенный жёлтый цвет.",
                    target: [255, 255, 0],
                    hint: "H = 60°, S = 100%, V = 100%."
                }
            ]
        }
    };

    function hsvToRgb(h, s, v) {

        h = ((h % 360) + 360) % 360;
        s /= 100;
        v /= 100;

        const c = v * s;

        const x = c * (
            1 - Math.abs((h / 60) % 2 - 1)
        );

        const m = v - c;

        let rgb;

        if (h < 60) {
            rgb = [c, x, 0];
        } else if (h < 120) {
            rgb = [x, c, 0];
        } else if (h < 180) {
            rgb = [0, c, x];
        } else if (h < 240) {
            rgb = [0, x, c];
        } else if (h < 300) {
            rgb = [x, 0, c];
        } else {
            rgb = [c, 0, x];
        }

        return rgb.map(
            component => Math.round(
                (component + m) * 255
            )
        );
    }

    function convertToRgb(selectedModel, data) {

        if (selectedModel === "RGB") {
            return [...data];
        }

        if (selectedModel === "HSV") {
            return hsvToRgb(...data);
        }

        const [c, m, y, k = 0] = data;

        return [c, m, y].map(component =>
            Math.round(
                255 *
                (1 - component / 100) *
                (1 - k / 100)
            )
        );
    }

    function rgbString(rgb) {
        return `rgb(${rgb.join(", ")})`;
    }

    function rgbToHex(rgb) {

        return "#" + rgb.map(component =>
            component.toString(16)
                .padStart(2, "0")
        ).join("").toUpperCase();
    }

    function drawCircle(x, y, radius, color) {

        ctx.beginPath();

        ctx.arc(
            x, y, radius,
            0, Math.PI * 2
        );

        ctx.fillStyle = color;
        ctx.fill();
    }

    function drawMixingCircles() {

        const isRgb = model === "RGB";

        const data = values[model];

        ctx.globalCompositeOperation = "source-over";

        ctx.fillStyle = isRgb
            ? "#000000"
            : "#ffffff";

        ctx.fillRect(
            0, 0,
            canvas.width,
            canvas.height
        );

        let colors;

        if (isRgb) {

            const [r, g, b] = data;

            colors = [
                [r, 0, 0],
                [0, g, 0],
                [0, 0, b]
            ];

            ctx.globalCompositeOperation = "lighter";

        } else {

            const [c, m, y] = data;

            colors = [
                [Math.round(255 * (1 - c / 100)), 255, 255],
                [255, Math.round(255 * (1 - m / 100)), 255],
                [255, 255, Math.round(255 * (1 - y / 100))]
            ];

            ctx.globalCompositeOperation = "multiply";
        }

        drawCircle(
            125, 100, 82,
            rgbString(colors[0])
        );

        drawCircle(
            235, 100, 82,
            rgbString(colors[1])
        );

        drawCircle(
            180, 185, 82,
            rgbString(colors[2])
        );

        ctx.globalCompositeOperation = "source-over";

        if (model === "CMYK") {

            ctx.fillStyle =
                `rgba(0, 0, 0, ${data[3] / 100})`;

            ctx.fillRect(
                0, 0,
                canvas.width,
                canvas.height
            );
        }

        const labels = isRgb
            ? ["R", "G", "B"]
            : ["C", "M", "Y"];

        const positions = [
            [80, 65],
            [280, 65],
            [180, 240]
        ];

        ctx.font = "600 16px Arial";
        ctx.textAlign = "center";

        labels.forEach((label, index) => {

            const [x, y] = positions[index];

            ctx.lineWidth = 2;
            ctx.strokeStyle = "#000000";
            ctx.strokeText(label, x, y);

            ctx.fillStyle = "#ffffff";
            ctx.fillText(label, x, y);
        });
    }

    function drawHsvWheel() {

        const [h, s, v] = values.HSV;

        const centerX = 180;
        const centerY = 140;
        const radius = 120;

        const imageData = ctx.createImageData(
            canvas.width,
            canvas.height
        );

        for (let y = 0; y < canvas.height; y++) {

            for (let x = 0; x < canvas.width; x++) {

                const dx = x / renderScale - centerX;
                const dy = y / renderScale - centerY;

                const distance = Math.sqrt(
                    dx * dx + dy * dy
                );

                const index =
                    (y * canvas.width + x) * 4;

                let rgb = [255, 240, 246];

                if (distance <= radius) {

                    const hue = (
                        Math.atan2(dy, dx) *
                        180 / Math.PI + 360
                    ) % 360;

                    const saturation =
                        distance / radius * 100;

                    rgb = hsvToRgb(
                        hue,
                        saturation,
                        v
                    );
                }

                imageData.data[index] = rgb[0];
                imageData.data[index + 1] = rgb[1];
                imageData.data[index + 2] = rgb[2];
                imageData.data[index + 3] = 255;
            }
        }

        ctx.putImageData(imageData, 0, 0);

        const angle = h * Math.PI / 180;

        const markerRadius = radius * s / 100;

        const markerX =
            centerX + Math.cos(angle) * markerRadius;

        const markerY =
            centerY + Math.sin(angle) * markerRadius;

        ctx.beginPath();

        ctx.arc(
            markerX, markerY,
            7, 0, Math.PI * 2
        );

        ctx.lineWidth = 4;
        ctx.strokeStyle = "#000000";
        ctx.stroke();

        ctx.lineWidth = 2;
        ctx.strokeStyle = "#ffffff";
        ctx.stroke();
    }

    function formatComponent(index, value) {

        if (model === "RGB") {
            return String(value);
        }

        if (model === "HSV" && index === 0) {
            return `${value}°`;
        }

        return `${value}%`;
    }

    function updateColor() {

        const data = values[model];

        const rgb = convertToRgb(model, data);

        const hex = rgbToHex(rgb);

        const preview = get("color-result-preview");

        preview.style.backgroundColor = hex;

        const luminance =
            rgb[0] * 0.299 +
            rgb[1] * 0.587 +
            rgb[2] * 0.114;

        preview.style.color =
            luminance > 150
                ? "#222222"
                : "#ffffff";

        get("color-result-hex").textContent = hex;

        get("color-result-values").textContent =
            `${model} (${data.map(
                (value, index) =>
                    formatComponent(index, value)
            ).join(", ")}) → RGB (${rgb.join(", ")})`;

        definitions[model].channels.forEach(
            (_, index) => {

                get(`color-slider-${index}`).value =
                    data[index];

                get(`color-value-${index}`).value =
                    data[index];
            }
        );

        if (model === "HSV") {

            drawHsvWheel();

            get("color-mixing-explanation").textContent =
                "Угол на круге определяет тон, расстояние " +
                "от центра — насыщенность. " +
                "Яркость изменяет весь цветовой круг.";

        } else {

            drawMixingCircles();

            if (model === "RGB") {

                get("color-mixing-explanation").textContent =
                    "В центральном пересечении складываются " +
                    "все три световых компонента.";

            } else if (model === "CMY") {

                get("color-mixing-explanation").textContent =
                    "В центральном пересечении объединяется " +
                    "действие трёх красителей.";

            } else {

                get("color-mixing-explanation").textContent =
                    "Цветные компоненты смешиваются, " +
                    "а чёрный компонент дополнительно " +
                    "затемняет результат.";
            }
        }

        get("color-challenge-feedback").textContent = "";

        get("color-challenge-feedback").className = "";
    }

    function renderComponents() {

        components.replaceChildren();

        definitions[model].channels.forEach(
            (channel, index) => {

                const row = document.createElement("div");

                row.className = "color-component";

                const header = document.createElement("div");

                header.className = "color-component-header";

                const label = document.createElement("label");

                label.htmlFor = `color-slider-${index}`;

                label.textContent = channel.name;

                const valueWrapper = document.createElement("div");

                valueWrapper.className = "color-value-wrapper";

                const value = document.createElement("input");

                value.type = "number";
                value.id = `color-value-${index}`;
                value.className = "color-value-input";

                value.min = 0;
                value.max = channel.max;
                value.step = 1;

                value.value = values[model][index];

                value.setAttribute(
                    "aria-label",
                    channel.name
                );

                const unit = document.createElement("span");

                unit.className = "color-value-unit";

                unit.textContent =
                    model === "RGB"
                        ? ""
                        : model === "HSV" && index === 0
                            ? "°"
                            : "%";

                valueWrapper.append(value, unit);

                header.append(label, valueWrapper);

                const slider = document.createElement("input");

                slider.type = "range";

                slider.id = `color-slider-${index}`;

                slider.min = 0;
                slider.max = channel.max;
                slider.step = 1;

                slider.value = values[model][index];

                slider.style.accentColor = channel.color;

                slider.addEventListener("input", () => {

                    values[model][index] =
                        Number(slider.value);

                    updateColor();
                });

                value.addEventListener("input", () => {

                    if (value.value === "") return;

                    const number = Number(value.value);

                    if (
                        !Number.isInteger(number) ||
                        number < 0 ||
                        number > channel.max
                    ) {
                        return;
                    }

                    values[model][index] = number;

                    updateColor();
                });

                value.addEventListener("change", () => {

                    const number = value.value === ""
                        ? values[model][index]
                        : Number(value.value);

                    values[model][index] = Math.min(
                        channel.max,
                        Math.max(
                            0,
                            Number.isFinite(number)
                                ? Math.round(number)
                                : 0
                        )
                    );

                    updateColor();
                });

                row.append(header, slider);

                components.appendChild(row);
            }
        );
    }



    function renderPresets() {

        const container = get("color-presets");

        container.replaceChildren();

        definitions[model].presets.forEach(preset => {

            const button = document.createElement("button");

            button.type = "button";

            button.className = "color-preset";

            const sample = document.createElement("span");

            sample.className = "color-preset-sample";

            sample.style.backgroundColor = rgbString(
                convertToRgb(model, preset.values)
            );

            const label = document.createElement("span");

            label.textContent = preset.name;

            button.append(sample, label);

            button.addEventListener("click", () => {

                values[model] = [...preset.values];

                updateColor();
            });

            container.appendChild(button);
        });
    }

    function renderChallenge() {

        const challenge =
            definitions[model].challenges[challengeIndex];

        get("color-challenge-task").textContent =
            `Испытание ${challengeIndex + 1} из ` +
            `${definitions[model].challenges.length}. ` +
            challenge.task;

        get("color-challenge-target").style.backgroundColor =
            rgbString(challenge.target);

        get("color-challenge-feedback").textContent = "";

        get("color-challenge-feedback").className = "";
    }

    function changeColorModel(selectedModel) {

        model = selectedModel;

        challengeIndex = 0;

        colorModelDemonstration
            .querySelectorAll("[data-color-model]")
            .forEach(button => {

                const active =
                    button.dataset.colorModel === model;

                button.classList.toggle(
                    "color-model-active",
                    active
                );

                button.setAttribute(
                    "aria-pressed",
                    String(active)
                );
            });

        get("color-model-description").textContent =
            definitions[model].description;

        renderComponents();

        renderPresets();

        renderChallenge();

        updateColor();
    }

    colorModelDemonstration
        .querySelectorAll("[data-color-model]")
        .forEach(button => {

            button.addEventListener("click", () => {

                changeColorModel(
                    button.dataset.colorModel
                );
            });
        });

    canvas.addEventListener("click", event => {

        if (model !== "HSV") return;

        const rect = canvas.getBoundingClientRect();

        const x =
            (event.clientX - rect.left) /
            rect.width * canvasWidth;

        const y =
            (event.clientY - rect.top) /
            rect.height * canvasHeight;

        const dx = x - 180;
        const dy = y - 140;

        const distance = Math.sqrt(
            dx * dx + dy * dy
        );

        if (distance > 120) return;

        const hue = (
            Math.atan2(dy, dx) *
            180 / Math.PI + 360
        ) % 360;

        values.HSV[0] = Math.round(hue) % 360;

        values.HSV[1] = Math.round(
            distance / 120 * 100
        );

        updateColor();
    });

    get("check-color-challenge")
        .addEventListener("click", () => {

            const challenge =
                definitions[model].challenges[challengeIndex];

            const rgb = convertToRgb(
                model,
                values[model]
            );

            const colorMatches = rgb.every(
                (value, index) =>
                    value === challenge.target[index]
            );

            const componentsMatch =
                !challenge.required ||
                values[model].every(
                    (value, index) =>
                        value === challenge.required[index]
                );

            const success =
                colorMatches && componentsMatch;

            const feedback =
                get("color-challenge-feedback");

            if (success) {

                feedback.textContent =
                    "Абсолютный цветовой слэй! 👑";

                feedback.className = "color-challenge-success";

            } else {

                feedback.textContent =
                    "Почти, кисуня! ♡ " +
                    challenge.hint;

                feedback.className = "color-challenge-error";
            }
        });

    get("next-color-challenge")
        .addEventListener("click", () => {

            challengeIndex = (
                challengeIndex + 1
            ) % definitions[model].challenges.length;

            renderChallenge();
        });

    get("reset-color-model")
        .addEventListener("click", () => {

            values[model] = [
                ...initialValues[model]
            ];

            updateColor();
        });

    changeColorModel("RGB");
}

function initImageDepthTable() {

    imageDepthTable.innerHTML = `
        <div class="image-depth-table-wrapper">

            <table class="image-depth-table">

                <thead>
                    <tr>
                        <th>Глубина</th>
                        <th>Количество цветов</th>
                    </tr>
                </thead>

                <tbody id="image-depth-table-body">
                </tbody>

            </table>

        </div>

        <p class="demo-caption">
            Каждый дополнительный бит удваивает
            максимальное количество доступных цветов.
        </p>
    `;

    const body = document.getElementById(
        "image-depth-table-body"
    );

    const depths = [
        1, 2, 3, 4, 5, 6,
        7, 8, 9, 10, 11, 12,
        16, 24
    ];

    depths.forEach(depth => {

        const row = document.createElement("tr");

        const depthCell =
            document.createElement("td");

        depthCell.textContent =
            `${depth} бит`;

        const colorsCell =
            document.createElement("td");

        colorsCell.textContent =
            (2 ** depth).toLocaleString("ru-RU");

        if ([1, 8, 16, 24].includes(depth)) {

            row.className =
                "image-depth-important";
        }

        row.append(depthCell, colorsCell);

        body.appendChild(row);
    });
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

    mistakesSection.hidden =
        wrongAnswers.length === 0;

    wrongAnswers.forEach(item => {
        const mistake =
            document.createElement("div");

        mistake.className = "mistake-item";

        const title =
            document.createElement("h4");

        title.textContent = item.title;

        const taskText =
            document.createElement("p");

        taskText.textContent = item.text;

        const wrongAnswer =
            document.createElement("p");

        wrongAnswer.className = "wrong-answer";

        wrongAnswer.textContent =
            `Твой ответ: ${item.userAnswer} ${item.unit}`;

        const rightAnswer =
            document.createElement("p");

        rightAnswer.className = "right-answer";

        rightAnswer.textContent =
            `Правильный ответ: ` +
            `${item.correctAnswer} ${item.unit}`;

        const solution =
            document.createElement("div");

        solution.className = "test-mistake-solution";

        const solutionTitle =
            document.createElement("strong");

        solutionTitle.textContent =
            "Разбираем решение ♡";

        solution.appendChild(solutionTitle);

        item.solution.forEach(step => {
            const paragraph =
                document.createElement("p");

            paragraph.textContent = step;

            solution.appendChild(paragraph);
        });

        mistake.append(
            title,
            taskText,
            wrongAnswer,
            rightAnswer,
            solution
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
            testAnswers = testAnswers.map(
                (localAnswer, index) => {
                    const serverAnswer = result.results[index];

                    return {
                        ...localAnswer,

                        userAnswer: serverAnswer.userAnswer,

                        correctAnswer: serverAnswer.correctAnswer,

                        isCorrect: serverAnswer.isCorrect
                    };
                }
            );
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
    if (busy || testIndex >= TEST_LENGTH) {
        return;
    }

    if (
        answer.value.trim() === "" ||
        !Number.isSafeInteger(Number(answer.value)) ||
        Number(answer.value) < 0
    ) {
        return;
    }

    const task = testQuestions[testIndex];

    const userAnswer = Number(answer.value);

    testAnswers.push({
        ...task,

        userAnswer: userAnswer,

        isCorrect:
            userAnswer === task.correctAnswer
    });

    testIndex++;

    if (testIndex === TEST_LENGTH) {
        finishTest();
    } else {
        showTestQuestion();
    }
}

function showTaskSolution(task) {
    solutionContent.replaceChildren();

    task.solution.forEach(step => {
        const paragraph =
            document.createElement("p");

        paragraph.textContent = step;

        solutionContent.appendChild(paragraph);
    });

    solutionPanel.hidden = false;

    checkButton.hidden = true;

    nextQuestion.focus();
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

    if (
        answer.value.trim() === "" ||
        !Number.isSafeInteger(Number(answer.value)) ||
        Number(answer.value) < 0
    ) {
        return;
    }

    const userAnswer = Number(answer.value);

    const typeIndex =
        TASK_TYPES.indexOf(currentTask.type);

    if (userAnswer === correctAnswer) {
        correctCount++;
        streak++;

        mistakes[typeIndex] = Math.max(
            0, mistakes[typeIndex] - 1
        );

        createHearts(
            streak % 10 === 0 ? 36 : 12
        );

        feedback.textContent =
            "Абсолютный слэй! ♡";

        feedback.className = "success";

        if (streak % 10 === 0) {
            feedback.textContent =
                `${streak} правильных ответов подряд! ` +
                "Абсолютный гламур! 👑";
        }

    } else {
        incorrectCount++;
        mistakes[typeIndex]++;
        streak = 0;

        feedback.textContent =
            `Гламурный конфуз! Правильный ответ: ` +
            `${correctAnswer} ${currentTask.unit}.`;

        feedback.className = "error";
    }

    correctDisplay.textContent = correctCount;

    incorrectDisplay.textContent = incorrectCount;

    streakDisplay.textContent = streak;

    isAnswered = true;

    answer.readOnly = true;

    if (userAnswer === correctAnswer) {
        checkButton.textContent =
            "Следующая задачка ♡";

        checkButton.focus();
    } else {
        showTaskSolution(currentTask);
    }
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
nextQuestion.addEventListener("click", () => {
    if (
        !busy &&
        activity === "practice" &&
        isAnswered
    ) {
        generateQuestion();
    }
});

window.addEventListener("beforeunload", event => {
    if (busy || isTestInProgress()) {
        event.preventDefault();
        event.returnValue = "";
    }
});

initImageVolumeDemonstration();
initColorModelDemonstration();
initImageDepthTable();

generateQuestion();