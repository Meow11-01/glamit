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
const TRAINER_ID = "text-encoding";

const TASK_TYPES = [
    "volume",
    "length",
    "weight",
    "alphabet"
];

let mode = "volume";

let mistakes = new Array(4).fill(0);

let currentTask = null;

const modeButtons = document.querySelectorAll(".mode-button");


const activityButtons = document.querySelectorAll(".activity-button");
const statistics = document.querySelector(".statistics");
const theoryPanel = document.getElementById("theory-panel");
const modeSelector = document.querySelector(".mode-selector");
const theoryToPractice = document.getElementById("theory-to-practice");
const alphabetEncoder = document.getElementById("alphabet-encoder");
const alphabetDemonstration = document.getElementById("alphabet-demonstration");
const messageDemonstration = document.getElementById("message-demonstration");
const formulaDemonstration = document.getElementById("formula-demonstration");
const encodingDemonstration = document.getElementById("encoding-demonstration");
const textFormulasTable = document.getElementById("text-formulas-table");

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

const TASK_STORIES = [
    {
        title: "Запись на ноготочки 💅",
        subject: "сообщение",
        introduction:
            "Кисуня написала своему мастеру по ноготочкам сообщение."
    },
    {
        title: "Гламурная вечеринка 👑",
        subject: "приглашение",
        introduction:
            "Кисуня подготовила приглашение на VIP-вечеринку."
    },
    {
        title: "Гламурный блог ✨",
        subject: "публикация",
        introduction:
            "Кисуня написала публикацию о новых трендах."
    },
    {
        title: "Коллекция блесков 💋",
        subject: "описание",
        introduction:
            "Кисуня составила текстовое описание коллекции блесков для губ."
    },
    {
        title: "Гламурный гардероб 🎀",
        subject: "каталог",
        introduction:
            "Кисуня подготовила текстовый каталог своих нарядов."
    },
    {
        title: "Отзыв о ноготочках 💅",
        subject: "отзыв",
        introduction:
            "Кисуня оставила восторженный отзыв о новом маникюре."
    },
    {
        title: "Гламурный дневничок ♡",
        subject: "запись",
        introduction:
            "Кисуня сделала запись в электронном дневничке."
    },
    {
        title: "Послание королеве 👑",
        subject: "послание",
        introduction:
            "Кисуня отправила секретное послание королеве гламура."
    },
    {
        title: "Секреты идеального макияжа ✨",
        subject: "инструкция",
        introduction:
            "Кисуня составила текстовую инструкцию по созданию идеального макияжа."
    },
    {
        title: "Гламурный шопинг 🛍️",
        subject: "список",
        introduction:
            "Кисуня составила электронный список гламурных покупочек."
    },
    {
        title: "Салон красоты 🎀",
        subject: "объявление",
        introduction:
            "Кисуня подготовила объявление об открытии салона красоты."
    },
    {
        title: "Абсолютный слэй ♡",
        subject: "статья",
        introduction:
            "Кисуня написала статью о секретах абсолютного гламура."
    }
];
const TEXT_UNITS = [
    { name: "бит", factor: 1 },
    { name: "байт", factor: 8 },
    { name: "Кбайт", factor: 8192 }
];

const SYMBOL_WEIGHTS = [
    4, 5, 6, 7, 8, 10, 12, 16, 32
];

const MESSAGE_LENGTHS = [
    16, 24, 32, 48, 64,
    96, 128, 160, 192, 256,
    320, 384, 512, 640, 768,
    1024, 1536, 2048, 4096
];

function randomItem(array) {
    return array[
        Math.floor(Math.random() * array.length)
    ];
}

function formatTaskNumber(number) {
    return number.toLocaleString("ru-RU");
}

function getMinimumWeight(alphabetSize) {
    let bits = 1;

    while (2 ** bits < alphabetSize) {
        bits++;
    }

    return bits;
}

function createTextTask(type, params = null) {
    const story = params
        ? TASK_STORIES[params.story]
        : randomItem(TASK_STORIES);

    const length = params
        ? params.length
        : randomItem(MESSAGE_LENGTHS);

    const weight = params
        ? params.weight
        : randomItem(SYMBOL_WEIGHTS);

    const volumeBits = length * weight;

    const availableUnits = TEXT_UNITS.filter(
        unit => volumeBits % unit.factor === 0
    );

    const unit = params
        ? availableUnits.find(
            item => item.factor === params.unitFactor
        )
        : randomItem(availableUnits);

    if (!story || !unit) {
        throw new Error(
            "Некорректные параметры текстовой задачи"
        );
    }

    const volume = volumeBits / unit.factor;

    const K = formatTaskNumber(length);
    const I = formatTaskNumber(volume);
    const total = formatTaskNumber(volumeBits);

    const conversion =
        unit.factor === 1
            ? []
            : [
                `Переводим объём в биты: ` +
                `${I} · ${unit.factor} = ${total} бит.`
            ];

    if (type === "volume") {
        return {
            type: "volume",

            title: story.title,

            text:
                `${story.introduction} ` +
                `Текст содержит ${K} символов. ` +
                `Каждый символ кодируется ${weight} битами. ` +
                `Определи информационный объём текста ` +
                `в единицах измерения: ${unit.name}.`,

            correctAnswer: volume,

            unit: unit.name,

            solution: [
                "Используем формулу I = K · i.",

                `${K} · ${weight} = ${total} бит.`,

                ...(unit.factor === 1
                    ? []
                    : [
                        `${total} : ${unit.factor} = ` +
                        `${I} ${unit.name}.`
                    ]),

                `Ответ: ${I} ${unit.name}.`
            ]
        };
    }

    if (type === "length") {
        return {
            type: "length",

            title: story.title,

            text:
                `${story.introduction} ` +
                `Информационный объём текста составляет ` +
                `${I} ${unit.name}. ` +
                `Каждый символ кодируется ${weight} битами. ` +
                `Сколько символов содержит текст?`,

            correctAnswer: length,

            unit: "символов",

            solution: [
                ...conversion,

                "Используем формулу K = I : i.",

                `${total} : ${weight} = ${K}.`,

                `Ответ: ${K} символов.`
            ]
        };
    }

    if (type === "weight") {
        return {
            type: "weight",

            title: story.title,

            text:
                `${story.introduction} ` +
                `Текст содержит ${K} символов ` +
                `и занимает ${I} ${unit.name}. ` +
                `Определи информационный вес ` +
                `одного символа в битах.`,

            correctAnswer: weight,

            unit: "бит",

            solution: [
                ...conversion,

                "Используем формулу i = I : K.",

                `${total} : ${K} = ${weight} бит.`,

                `Ответ: ${weight} бит.`
            ]
        };
    }

    throw new Error("Неизвестный тип задания");
}

function createAlphabetTask(params = null) {
    const stories = [
        {
            title: "Секретный язык кисунь ♡",
            introduction:
                "Кисуни придумали собственный секретный алфавит."
        },
        {
            title: "Гламурные эмодзики 🎀",
            introduction:
                "Кисуня разработала набор гламурных символов."
        },
        {
            title: "Шифр королевы гламура 👑",
            introduction:
                "Королева гламура создала секретную систему кодирования."
        },
        {
            title: "VIP-переписка 💅",
            introduction:
                "Для переписки в VIP-клубе кисуни используют специальный алфавит."
        }
    ];

    const story = params
        ? stories[params.story]
        : randomItem(stories);

    const variant = params
        ? params.variant
        : randomItem([
            "capacity",
            "exact-weight",
            "minimum-weight"
        ]);

    if (!story) {
        throw new Error(
            "Неизвестный сюжет задачи на алфавит"
        );
    }

    let bits;

    if (params) {
        bits = variant === "capacity"
            ? params.weight
            : getMinimumWeight(params.alphabetSize);
    } else {
        bits = randomItem([
            2, 3, 4, 5, 6, 7,
            8, 9, 10, 11, 12
        ]);
    }

    const capacity = 2 ** bits;

    if (variant === "capacity") {
        return {
            type: "alphabet",

            title: story.title,

            text:
                `${story.introduction} ` +
                `Для кодирования каждого символа ` +
                `используется ${bits} бит. ` +
                `Какова максимальная мощность алфавита?`,

            correctAnswer: capacity,

            unit: "символов",

            solution: [
                "Используем формулу Nₘₐₓ = 2ⁱ.",

                `2^${bits} = ${capacity}.`,

                `Ответ: ${capacity} символов.`
            ]
        };
    }

    if (variant === "exact-weight") {
        return {
            type: "alphabet",

            title: story.title,

            text:
                `${story.introduction} ` +
                `Алфавит содержит ${capacity} различных символов. ` +
                `Какое минимальное количество бит ` +
                `необходимо для кодирования одного символа?`,

            correctAnswer: bits,

            unit: "бит",

            solution: [
                "Подбираем подходящую степень двойки.",

                `2^${bits} = ${capacity}.`,

                `Ответ: ${bits} бит.`
            ]
        };
    }

    const alphabetSize = params
        ? params.alphabetSize
        : randomItem([
            3, 5, 6, 7, 10, 12,
            20, 25, 30, 40, 50,
            60, 100, 120, 200,
            250, 300, 500, 1000
        ]);

    const minimumWeight =
        getMinimumWeight(alphabetSize);

    return {
        type: "alphabet",

        title: story.title,

        text:
            `${story.introduction} ` +
            `Алфавит содержит ${alphabetSize} различных символов. ` +
            `Какое минимальное количество бит ` +
            `необходимо для равномерного двоичного ` +
            `кодирования одного символа?`,

        correctAnswer: minimumWeight,

        unit: "бит",

        solution: [
            `При ${minimumWeight - 1} битах ` +
            `доступно ${2 ** (minimumWeight - 1)} кодов. ` +
            "Этого недостаточно.",

            `При ${minimumWeight} битах ` +
            `доступно ${2 ** minimumWeight} кодов. ` +
            "Этого достаточно.",

            `Ответ: ${minimumWeight} бит.`
        ]
    };
}

function createTask(type, params = null) {
    if (type === "alphabet") {
        return createAlphabetTask(params);
    }

    return createTextTask(type, params);
}

function generateTestQuestions() {
    const tasks = [];
    const usedTasks = new Set();

    const types = mode === "mixed"
        ? shuffleArray([
            ...TASK_TYPES,
            ...TASK_TYPES,
            ...shuffleArray([...TASK_TYPES]).slice(0, 2)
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

function initAlphabetEncoder() {
    alphabetEncoder.innerHTML = `
        <div class="power-demo">

            <h4>Секретная переписка кисунь ♡</h4>

            <p class="demo-caption">
                Нажимай на символы,
                чтобы составить сообщение.
            </p>

            <div id="encoder-buttons"
                 class="encoder-buttons"></div>

            <div class="encoder-message">

                <p>Твоё сообщение:</p>

                <div id="encoder-symbols"
                     class="encoder-symbols"></div>

                <p>Двоичный код:</p>

                <div id="encoder-binary"
                     class="encoder-binary"></div>

            </div>

            <div id="encoder-volume"
                 class="theory-formula"></div>

            <div class="demo-controls">

                <button type="button"
                        id="encoder-backspace">
                    Удалить последний
                </button>

                <button type="button"
                        id="encoder-clear">
                    Очистить
                </button>

            </div>

            <p class="demo-caption">
                Каждый символ занимает 2 бита.
                Пробелы между кодами нужны
                только для удобства чтения.
            </p>

        </div>
    `;

    const alphabet = ["♡", "♥", "★", "♔"];
    const message = [3, 0, 2, 1];

    const buttons =
        document.getElementById("encoder-buttons");

    const symbols =
        document.getElementById("encoder-symbols");

    const binary =
        document.getElementById("encoder-binary");

    const volume =
        document.getElementById("encoder-volume");

    function updateEncoder() {
        symbols.textContent =
            message.map(index => alphabet[index])
                .join(" ") || "…";

        binary.textContent =
            message.map(index =>
                index.toString(2).padStart(2, "0")
            ).join(" ") || "…";

        volume.textContent =
            `I = ${message.length} · 2 = ` +
            `${message.length * 2} бит`;

        buttons.querySelectorAll("button")
            .forEach(button => {
                button.disabled = message.length >= 16;
            });
    }

    alphabet.forEach((symbol, index) => {
        const button = document.createElement("button");

        button.type = "button";
        button.className = "encoder-button";

        const symbolDisplay =
            document.createElement("span");

        symbolDisplay.className = "encoder-symbol";
        symbolDisplay.textContent = symbol;

        const codeDisplay =
            document.createElement("span");

        codeDisplay.className = "encoder-code";
        codeDisplay.textContent =
            index.toString(2).padStart(2, "0");

        button.append(symbolDisplay, codeDisplay);

        button.addEventListener("click", () => {
            if (message.length < 16) {
                message.push(index);
                updateEncoder();
            }
        });

        buttons.appendChild(button);
    });

    document.getElementById("encoder-backspace")
        .addEventListener("click", () => {
            message.pop();
            updateEncoder();
        });

    document.getElementById("encoder-clear")
        .addEventListener("click", () => {
            message.length = 0;
            updateEncoder();
        });

    updateEncoder();
}

function initAlphabetDemonstration() {
    alphabetDemonstration.innerHTML = `
        <div class="power-demo">

            <h4>Гламурная коллекция символов ♔</h4>

            <div id="alphabet-formula"
                 class="theory-formula"></div>

            <div id="alphabet-grid"
                 class="alphabet-grid"></div>

            <p id="alphabet-count"
               class="demo-caption"></p>

            <label for="alphabet-slider">
                Информационный вес символа:
                <strong id="alphabet-weight">3</strong> бит
            </label>

            <input type="range"
                   id="alphabet-slider"
                   min="1"
                   max="12"
                   step="1"
                   value="3">

            <div class="demo-controls">

                <button type="button"
                        id="alphabet-minus">
                    − 1 бит
                </button>

                <button type="button"
                        id="alphabet-plus">
                    + 1 бит ♡
                </button>

            </div>

            <p class="demo-caption">
                Каждый дополнительный бит
                удваивает количество
                доступных кодов!
            </p>

        </div>
    `;

    const symbols = [
        "♡", "♥", "★", "♔",
        "✧", "✿", "♕", "♦",
        "☾", "♫", "☀", "❀",
        "♧", "♬", "◇", "☁"
    ];

    const slider =
        document.getElementById("alphabet-slider");

    const grid =
        document.getElementById("alphabet-grid");

    const formula =
        document.getElementById("alphabet-formula");

    const count =
        document.getElementById("alphabet-count");

    const weight =
        document.getElementById("alphabet-weight");

    const minus =
        document.getElementById("alphabet-minus");

    const plus =
        document.getElementById("alphabet-plus");

    function updateAlphabet() {
        const bits = Number(slider.value);
        const capacity = 2 ** bits;

        weight.textContent = bits;

        formula.innerHTML =
            `N<sub>max</sub> = ` +
            `2<sup>${bits}</sup> = ${capacity}`;

        grid.replaceChildren();

        const visible = Math.min(capacity, symbols.length);

        for (let index = 0; index < visible; index++) {
            const card = document.createElement("div");

            card.className = "alphabet-card";

            const symbol =
                document.createElement("div");

            symbol.className = "alphabet-symbol";
            symbol.textContent = symbols[index];

            const code =
                document.createElement("div");

            code.className = "alphabet-code";

            code.textContent =
                index.toString(2).padStart(bits, "0");

            card.append(symbol, code);
            grid.appendChild(card);
        }

        count.textContent = capacity > symbols.length
            ? `Показаны первые 16 из ${capacity} кодов.`
            : `Доступно ${capacity} различных кодов.`;

        minus.disabled = bits === 1;
        plus.disabled = bits === 12;
    }

    slider.addEventListener("input", updateAlphabet);

    minus.addEventListener("click", () => {
        slider.value = Math.max(
            1, Number(slider.value) - 1
        );

        updateAlphabet();
    });

    plus.addEventListener("click", () => {
        slider.value = Math.min(
            12, Number(slider.value) + 1
        );

        updateAlphabet();
    });

    updateAlphabet();
}

function initMessageDemonstration() {
    messageDemonstration.innerHTML = `
        <div class="power-demo">

            <div class="glam-chat">

                <div class="glam-chat-header">

                    <div class="glam-chat-avatar">
                        💅
                    </div>

                    <div class="glam-chat-contact">

                        <strong>
                            Мастер по ноготочкам
                        </strong>

                        <span>В сети ♡</span>

                    </div>

                </div>

                <div class="glam-chat-messages">

                    <div class="glam-chat-bubble">

                        <div id="chat-preview"></div>

                        <span class="chat-time">
                            20:50 ✓✓
                        </span>

                    </div>

                </div>

                <textarea
                    id="chat-input"
                    class="glam-textarea"
                    aria-label="Текст сообщения"
                    maxlength="200"
                    rows="3"
                    placeholder="Напиши сообщение мастеру..."
                >Хочу розовые ноготочки!</textarea>

                <p id="chat-counter"
                   class="demo-caption"></p>

                <label for="chat-weight">
                    Информационный вес символа
                </label>

                <select id="chat-weight"
                        class="glam-select">

                    <option value="8">
                        8 бит
                    </option>

                    <option value="16" selected>
                        16 бит
                    </option>

                    <option value="32">
                        32 бита
                    </option>

                </select>

            </div>

            <div class="text-metrics">

                <div class="text-metric">

                    <span>Количество символов</span>

                    <strong id="chat-length"></strong>

                    <span>K</span>

                </div>

                <div class="text-metric">

                    <span>Вес символа</span>

                    <strong id="chat-weight-display"></strong>

                    <span>i</span>

                </div>

            </div>

            <div id="chat-formula"
                 class="theory-formula"></div>

            <div id="chat-volume"
                 class="text-volume"
                 aria-live="polite"></div>

            <p class="demo-caption">
                Расчёт выполняется для условной
                равномерной кодировки.
                Каждая кодовая точка считается
                одним символом.
            </p>

        </div>
    `;

    const input =
        document.getElementById("chat-input");

    const weight =
        document.getElementById("chat-weight");

    const preview =
        document.getElementById("chat-preview");

    const counter =
        document.getElementById("chat-counter");

    const lengthDisplay =
        document.getElementById("chat-length");

    const weightDisplay =
        document.getElementById("chat-weight-display");

    const formula =
        document.getElementById("chat-formula");

    const volume =
        document.getElementById("chat-volume");

    function updateMessage() {
        const text = input.value;

        const length = Array.from(text).length;

        const bits = Number(weight.value);

        const totalBits = length * bits;

        const totalBytes = totalBits / 8;

        preview.textContent = text || "…";

        counter.textContent =
            `Символов в сообщении: ${length}`;

        lengthDisplay.textContent = length;

        weightDisplay.textContent = `${bits} бит`;

        formula.textContent =
            `I = ${length} · ${bits} = ${totalBits} бит`;

        volume.textContent =
            `${totalBytes} байт`;
    }

    input.addEventListener("input", updateMessage);

    weight.addEventListener("change", updateMessage);

    updateMessage();
}

function initFormulaDemonstration() {
    formulaDemonstration.innerHTML = `
        <div class="power-demo">

            <h4>Магический треугольник ♡</h4>

            <p class="demo-caption">
                Выбери величину,
                которую необходимо найти.
            </p>

            <div class="formula-triangle">

                <svg viewBox="0 0 300 220"
                     role="img"
                     aria-label="Треугольник формул">

                    <path id="triangle-volume"
                          class="triangle-part"
                          d="M150 12 L222 116 L78 116 Z"/>

                    <path id="triangle-length"
                          class="triangle-part"
                          d="M78 116 H150 V207 H15 Z"/>

                    <path id="triangle-weight"
                          class="triangle-part"
                          d="M150 116 H222 L285 207 H150 Z"/>

                    <text id="triangle-volume-text"
                          x="150"
                          y="94"
                          text-anchor="middle">
                        I
                    </text>

                    <text id="triangle-length-text"
                          x="105"
                          y="179"
                          text-anchor="middle">
                        K
                    </text>

                    <text id="triangle-weight-text"
                          x="195"
                          y="179"
                          text-anchor="middle">
                        i
                    </text>

                </svg>

            </div>

            <div class="formula-buttons">

                <button type="button"
                        data-formula="I">
                    Найти I
                </button>

                <button type="button"
                        data-formula="K">
                    Найти K
                </button>

                <button type="button"
                        data-formula="i">
                    Найти i
                </button>

            </div>

            <div id="selected-formula"
                 class="theory-formula"></div>

            <p id="formula-description"
               aria-live="polite"></p>

        </div>
    `;

    const formulas = {
        I: {
            expression: "I = K · i",
            description:
                "Чтобы найти объём сообщения, " +
                "умножь количество символов " +
                "на вес одного символа."
        },

        K: {
            expression: "K = I : i",
            description:
                "Чтобы найти количество символов, " +
                "раздели объём сообщения в битах " +
                "на вес одного символа."
        },

        i: {
            expression: "i = I : K",
            description:
                "Чтобы найти вес символа, " +
                "раздели объём сообщения в битах " +
                "на количество символов."
        }
    };

    const parts = {
        I: document.getElementById("triangle-volume"),
        K: document.getElementById("triangle-length"),
        i: document.getElementById("triangle-weight")
    };

    const labels = {
        I: document.getElementById("triangle-volume-text"),
        K: document.getElementById("triangle-length-text"),
        i: document.getElementById("triangle-weight-text")
    };

    const buttons =
        formulaDemonstration.querySelectorAll(
            "[data-formula]"
        );

    const expression =
        document.getElementById("selected-formula");

    const description =
        document.getElementById("formula-description");

    function updateFormula(selected) {
        Object.keys(parts).forEach(key => {
            const active = key === selected;

            parts[key].classList.toggle(
                "triangle-active", active
            );

            labels[key].classList.toggle(
                "triangle-text-active", active
            );

            labels[key].textContent =
                active ? "?" : key;
        });

        buttons.forEach(button => {
            const active =
                button.dataset.formula === selected;

            button.classList.toggle(
                "formula-active", active
            );

            button.setAttribute(
                "aria-pressed", String(active)
            );
        });

        expression.textContent =
            formulas[selected].expression;

        description.textContent =
            formulas[selected].description;
    }

    buttons.forEach(button => {
        button.addEventListener("click", () => {
            updateFormula(button.dataset.formula);
        });
    });

    updateFormula("I");
}

function initEncodingDemonstration() {
    encodingDemonstration.innerHTML = `
        <div class="power-demo">

            <h4>Лаборатория UTF-8 ✨</h4>

            <textarea id="utf-input"
                      class="glam-textarea"
                      aria-label="Текст для кодирования"
                      maxlength="100"
                      rows="3">AЯ♡💅</textarea>

            <div id="utf-grid"
                 class="utf-grid"></div>

            <p id="utf-caption"
               class="demo-caption"></p>

            <div class="text-metrics">

                <div class="text-metric">

                    <span>Кодовых точек</span>

                    <strong id="utf-length"></strong>

                </div>

                <div class="text-metric">

                    <span>Объём в UTF-8</span>

                    <strong id="utf-bytes"></strong>

                </div>

            </div>

            <div id="utf-result"
                 class="theory-formula"
                 aria-live="polite"></div>

            <p class="demo-caption">
                Каждый розовый прямоугольник —
                один байт.
            </p>

        </div>
    `;

    const encoder = new TextEncoder();

    const input =
        document.getElementById("utf-input");

    const grid =
        document.getElementById("utf-grid");

    const caption =
        document.getElementById("utf-caption");

    const lengthDisplay =
        document.getElementById("utf-length");

    const bytesDisplay =
        document.getElementById("utf-bytes");

    const result =
        document.getElementById("utf-result");

    function updateEncoding() {
        const text = input.value;

        const characters = Array.from(text);

        const totalBytes =
            encoder.encode(text).length;

        grid.replaceChildren();

        characters.slice(0, 16).forEach(character => {
            const bytes = encoder.encode(character);

            const card =
                document.createElement("div");

            card.className = "utf-card";

            const symbol =
                document.createElement("div");

            symbol.className = "utf-symbol";

            symbol.textContent =
                character === " " ? "␣" :
                    character === "\n" ? "↵" :
                        character === "\t" ? "⇥" :
                            character;

            const byteBlocks =
                document.createElement("div");

            byteBlocks.className = "utf-byte-blocks";

            bytes.forEach(byte => {
                const block =
                    document.createElement("span");

                block.className = "utf-byte";

                block.title =
                    byte.toString(2).padStart(8, "0");

                byteBlocks.appendChild(block);
            });

            const size =
                document.createElement("div");

            size.className = "utf-size";

            size.textContent =
                `${bytes.length} Б`;

            card.append(symbol, byteBlocks, size);

            grid.appendChild(card);
        });

        caption.textContent =
            characters.length > 16
                ? "Показаны первые 16 кодовых точек."
                : "Объём каждой кодовой точки в UTF-8.";

        lengthDisplay.textContent =
            characters.length;

        bytesDisplay.textContent =
            `${totalBytes} Б`;

        result.textContent =
            `${totalBytes} Б = ${totalBytes * 8} бит`;
    }

    input.addEventListener("input", updateEncoding);

    updateEncoding();
}

function initTextFormulasTable() {
    textFormulasTable.replaceChildren();

    const formulas = [
        {
            expression: "I = K · i",
            description: "Объём сообщения"
        },
        {
            expression: "K = I : i",
            description: "Количество символов"
        },
        {
            expression: "i = I : K",
            description: "Вес символа"
        },
        {
            expression: "N<sub>max</sub> = 2<sup>i</sup>",
            description: "Максимальная мощность алфавита"
        },
        {
            expression: "1 Б = 8 бит",
            description: "Биты и байты"
        },
        {
            expression: "1 Кбайт = 1024 Б",
            description: "Килобайты и байты"
        }
    ];

    const grid = document.createElement("div");

    grid.className = "text-formulas-grid";

    formulas.forEach(item => {
        const card =
            document.createElement("div");

        card.className =
            "power-card power-card-important";

        const expression =
            document.createElement("div");

        expression.className = "power-expression";

        expression.innerHTML = item.expression;

        const description =
            document.createElement("p");

        description.className = "demo-caption";

        description.textContent = item.description;

        card.append(expression, description);

        grid.appendChild(card);
    });

    textFormulasTable.appendChild(grid);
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

initAlphabetEncoder();
initAlphabetDemonstration();
initMessageDemonstration();
initFormulaDemonstration();
initEncodingDemonstration();
initTextFormulasTable();

generateQuestion();