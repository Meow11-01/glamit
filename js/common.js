(() => {
    'use strict';
    const URL = 'https://jlkwnjfpbcckrzaokrul.supabase.co';
    const KEY = 'sb_publishable_GRWWzzJsb44IHwyfFp_53g_1pqaopsW';
    const $ = id => document.getElementById(id);
    if (!$('account-panel') && !$('account-form')) return;
    const status = $('account-status');
    const form = $('account-form');
    const password = $('password');
    const invitation = $('invitation');
    const rememberMe = $('remember-me');
    const rememberField = $('remember-field');
    const resetForm = $('reset-form');
    const resetNickname = $('reset-nickname');
    const resetCode = $('reset-code');
    const resetPassword = $('reset-password');
    const resetPasswordRepeat = $('reset-password-repeat');

    const showReset = $('show-reset');
    const cancelReset = $('cancel-reset');
    const resetSubmit = $('reset-submit');
    const buttons = [
        'show-login',
        'show-register',
        'account-submit',
        'logout',
        'show-reset',
        'cancel-reset',
        'reset-submit'
    ].map($);
    let mode = 'login';
    let busy = false;
    // Обязательные требования при регистрации

    const RULES_VERSION = '1.0';

    const rulesDialog = $('registration-rules-dialog');
    const rulesText = $('registration-rules-text');
    const rulesStep = $('registration-rules-step');

    const rulesReadingStage = $('rules-reading-stage');
    const rulesQuizStage = $('rules-quiz-stage');
    const rulesConfirmStage = $('rules-confirm-stage');

    const rulesProgressFill = $('rules-progress-fill');
    const rulesReadingStatus = $('rules-reading-status');
    const rulesQuizStatus = $('rules-quiz-status');
    const rulesQuestions = $('rules-questions');

    const rulesToQuiz = $('rules-to-quiz');
    const rulesCheckAnswers = $('rules-check-answers');
    const rulesBackToText = $('rules-back-to-text');
    const rulesAgreement = $('rules-agreement');
    const rulesToRegistration = $('rules-to-registration');
    const rulesCancel = $('rules-cancel');

    let rulesRead = false;
    let rulesQuizPassed = false;
    let rulesAccepted = false;
    let selectedRulesQuestions = [];
    let acceptedRulesAnswers = [];
    const RULES_QUESTION_BANK = [
        {
            id: 1,
            question: 'Допускается ли использование ненормативной лексики с заменой букв другими символами?',
            answers: [
                'Нет, это запрещено.',
                'Да, если исходное слово написано не полностью.',
                'Да, если никнейм имеет юмористический характер.'
            ],
            correct: 0
        },
        {
            id: 2,
            question: 'Что может произойти с учётной записью при нарушении требований?',
            answers: [
                'Администрация может только изменить никнейм.',
                'Учётная запись может быть заблокирована или удалена без предупреждения.',
                'Никаких последствий не предусмотрено.'
            ],
            correct: 1
        },
        {
            id: 3,
            question: 'Разрешается ли использовать никнейм, направленный на высмеивание другого учащегося?',
            answers: [
                'Да, если учащийся не возражает.',
                'Да, если никнейм понятен только одноклассникам.',
                'Нет, это запрещено.'
            ],
            correct: 2
        },
        {
            id: 4,
            question: 'Кто несёт ответственность за содержание выбранного никнейма?',
            answers: [
                'Владелец учётной записи.',
                'Администрация платформы.',
                'Пользователь, выдавший код приглашения.'
            ],
            correct: 0
        },
        {
            id: 5,
            question: 'Является ли юмористический характер платформы основанием для нарушения требований?',
            answers: [
                'Да, если никнейм соответствует дизайну платформы.',
                'Нет, требования обязательны независимо от характера платформы.',
                'Да, если никнейм используется только в учебных целях.'
            ],
            correct: 1
        },
        {
            id: 6,
            question: 'Допускается ли намеренная имитация никнейма другого пользователя?',
            answers: [
                'Да, если изменить один символ.',
                'Да, если пользователь учится в другом классе.',
                'Нет, намеренная имитация запрещена.'
            ],
            correct: 2
        },
        {
            id: 7,
            question: 'Разрешается ли использовать чужие персональные данные в никнейме?',
            answers: [
                'Нет, это запрещено.',
                'Да, если эти данные известны одноклассникам.',
                'Да, если указать только часть данных.'
            ],
            correct: 0
        },
        {
            id: 8,
            question: 'Обязана ли администрация предварительно предупреждать пользователя перед удалением учётной записи за нарушение требований?',
            answers: [
                'Да, предупреждение обязательно.',
                'Нет, требования предусматривают возможность удаления без предварительного предупреждения.',
                'Да, необходимо сделать не менее двух предупреждений.'
            ],
            correct: 1
        },
        {
            id: 9,
            question: 'Могут ли быть потеряны накопленные результаты и позиция в рейтинге при удалении учётной записи?',
            answers: [
                'Нет, результаты сохраняются бессрочно.',
                'Нет, удаляется только никнейм.',
                'Да, такая возможность предусмотрена требованиями.'
            ],
            correct: 2
        },
        {
            id: 10,
            question: 'Допускается ли использование выражений с дискриминационным подтекстом, если они не содержат ненормативной лексики?',
            answers: [
                'Нет, такие выражения запрещены.',
                'Да, если отсутствует ненормативная лексика.',
                'Да, если выражение написано сокращённо.'
            ],
            correct: 0
        }
    ];
    // Перемешивание вопросов и вариантов ответов

    function shuffleRulesArray(array) {
        const result = [...array];

        for (let i = result.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));

            [result[i], result[j]] =
                [result[j], result[i]];
        }

        return result;
    }


    // Переключение этапов ознакомления

    function showRulesStage(stage) {

        rulesReadingStage.hidden = stage !== 1;
        rulesQuizStage.hidden = stage !== 2;
        rulesConfirmStage.hidden = stage !== 3;

        rulesStep.textContent = `Этап ${stage} из 3`;

        rulesDialog.scrollTop = 0;
    }


    // Сброс результатов ознакомления

    function resetRulesState() {

        rulesRead = false;
        rulesQuizPassed = false;
        rulesAccepted = false;

        selectedRulesQuestions = [];
        acceptedRulesAnswers = [];

        rulesAgreement.checked = false;

        rulesToQuiz.disabled = true;
        rulesToRegistration.disabled = true;

        rulesProgressFill.style.width = '0%';

        rulesReadingStatus.textContent =
            'Прокрутите текст до конца.';

        rulesReadingStatus.className = 'rules-status';

        rulesQuizStatus.textContent = '';
        rulesQuizStatus.className = 'rules-status';

        rulesQuestions.replaceChildren();

        showRulesStage(1);

        rulesText.scrollTop = 0;
    }


    // Отслеживание прокрутки текста

    function updateRulesReadingProgress() {

        const maxScroll =
            rulesText.scrollHeight - rulesText.clientHeight;

        const progress = maxScroll <= 0
            ? 100
            : Math.min(
                100,
                Math.max(
                    0,
                    rulesText.scrollTop / maxScroll * 100
                )
            );

        rulesProgressFill.style.width = `${progress}%`;

        if (
            maxScroll <= 0 ||
            rulesText.scrollTop >= maxScroll - 3
        ) {

            rulesRead = true;

            rulesProgressFill.style.width = '100%';

            rulesToQuiz.disabled = false;

            rulesReadingStatus.textContent =
                'Ознакомление с текстом завершено.';

            rulesReadingStatus.className =
                'rules-status rules-status-success';
        }
    }


    // Открытие окна требований

    function openRegistrationRules() {

        if (busy || rulesDialog.open) return;

        form.reset();
        form.hidden = true;

        resetForm.reset();
        resetForm.hidden = true;

        resetRulesState();

        rulesDialog.showModal();

        rulesText.scrollTop = 0;

        requestAnimationFrame(() => {

            if (!rulesDialog.open) return;

            updateRulesReadingProgress();

            rulesText.focus();
        });
    }


    // Создание двух случайных вопросов

    function generateRulesQuestions() {

        selectedRulesQuestions =
            shuffleRulesArray(RULES_QUESTION_BANK)
                .slice(0, 2)
                .map(question => ({

                    ...question,

                    shuffledAnswers: shuffleRulesArray(
                        question.answers.map(
                            (answer, index) => ({
                                text: answer,
                                index: index
                            })
                        )
                    )

                }));

        rulesQuestions.replaceChildren();

        selectedRulesQuestions.forEach(
            (question, questionIndex) => {

                const fieldset =
                    document.createElement('fieldset');

                fieldset.className = 'rules-question';

                const legend =
                    document.createElement('legend');

                legend.textContent =
                    `${questionIndex + 1}. ${question.question}`;

                fieldset.appendChild(legend);

                question.shuffledAnswers.forEach(answer => {

                    const label =
                        document.createElement('label');

                    label.className = 'rules-answer-option';

                    const input =
                        document.createElement('input');

                    input.type = 'radio';

                    input.name =
                        `rules-question-${question.id}`;

                    input.value = String(answer.index);

                    const text =
                        document.createElement('span');

                    text.textContent = answer.text;

                    label.append(input, text);

                    fieldset.appendChild(label);

                });

                rulesQuestions.appendChild(fieldset);

            }
        );

        rulesQuizStatus.textContent = '';
        rulesQuizStatus.className = 'rules-status';
    }


    // Проверка понимания требований

    function checkRulesQuiz() {

        if (
            !rulesRead ||
            selectedRulesQuestions.length !== 2
        ) return;

        let correctCount = 0;

        for (const question of selectedRulesQuestions) {

            const selected = rulesQuestions.querySelector(
                `input[name="rules-question-${question.id}"]:checked`
            );

            if (!selected) {

                rulesQuizStatus.textContent =
                    'Необходимо ответить на оба вопроса.';

                rulesQuizStatus.className =
                    'rules-status rules-status-error';

                return;
            }

            if (Number(selected.value) === question.correct) {
                correctCount++;
            }
        }

        if (correctCount !== 2) {

            rulesQuizPassed = false;

            rulesQuizStatus.textContent =
                `Правильных ответов: ${correctCount} из 2. ` +
                'Повторно ознакомьтесь с требованиями ' +
                'и пройдите проверку ещё раз.';

            rulesQuizStatus.className =
                'rules-status rules-status-error';

            rulesCheckAnswers.disabled = true;

            rulesQuestions.querySelectorAll('input')
                .forEach(input => input.disabled = true);

            return;
        }

        rulesQuizPassed = true;
        acceptedRulesAnswers = selectedRulesQuestions.map(question => {

            const selected = rulesQuestions.querySelector(
                `input[name="rules-question-${question.id}"]:checked`
            );

            return {
                id: question.id,
                answer: Number(selected.value)
            };

        });

        rulesAgreement.checked = false;
        rulesToRegistration.disabled = true;

        showRulesStage(3);

        rulesAgreement.focus();
    }
    function message(value) { status.textContent = value; }
    function lock(value) { busy = value; buttons.forEach(b => b.disabled = value); }
    function guest(text = 'Войди или зарегистрируйся, кисуня! ♡') {
        resetRulesState();
        resetForm.hidden = true;
        resetForm.reset();
        $('guest-panel').hidden = false;
        $('member-panel').hidden = true;
        $('account-greeting').textContent = '';
        form.hidden = true;
        form.reset();
        message(text);
    }
    function member(nickname) {
        resetRulesState();
        resetForm.hidden = true;
        resetForm.reset();
        $('guest-panel').hidden = true;
        $('member-panel').hidden = false;
        form.reset();
        form.hidden = true;
        $('account-greeting').textContent = `Привет, ${nickname}! ♡`;
        message('Ты в гламурном кабинете!');
    }
    function showForm(next) {
        if (next === 'register' && !rulesAccepted) {

            openRegistrationRules();

            return;
        }

        if (next !== 'register') {
            resetRulesState();
        }
        resetForm.hidden = true;
        resetForm.reset();
        mode = next;
        const register = mode === 'register';
        showReset.hidden = register;
        rememberField.hidden = register;
        rememberMe.disabled = register;
        rememberMe.checked = false;
        form.hidden = false;
        $('invitation-field').hidden = !register;
        invitation.disabled = !register;
        invitation.required = register;
        password.value = '';
        invitation.value = '';
        password.autocomplete = register ? 'new-password' : 'current-password';
        $('account-submit').textContent = register ? 'Стать кисуней 💅' : 'Войти ♡';
        message(register ? 'Введи никнейм, пароль и приглашение.' : 'С возвращением, кисуня!');
        $('nickname').focus();
    }
    let client;
    try {
        client = window.supabase.createClient(URL, KEY, {
            auth: { storage: window.GlamAuthStorage, persistSession: true, autoRefreshToken: true, detectSessionInUrl: false }
        });
    } catch {
        message('Не удалось подключиться к авторизации. Тренажёры доступны.');
        return;
    }
    async function request(name, body) {
        const res = await fetch(`${URL}/functions/v1/${name}`, {
            method: 'POST', headers: { apikey: KEY, 'Content-Type': 'application/json' },
            body: JSON.stringify(body), cache: 'no-store'
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok || !data.success) throw new Error(typeof data.error === 'string' ? data.error : 'Сервис временно недоступен.');
        return data;
    }
    async function restore() {
        const { data, error } = await client.auth.getSession();
        if (error) throw error;
        if (!data.session) { guest(); return; }
        const { data: userData, error: userError } = await client.auth.getUser();
        if (userError || !userData.user) throw userError || new Error('Нет пользователя');
        const { data: profile, error: profileError } = await client.from('profiles').select('nickname').eq('id', userData.user.id).single();
        if (profileError || !profile) throw profileError || new Error('Нет профиля');
        member(profile.nickname);
    }
    $('show-login').addEventListener('click', () => showForm('login'));
    $('show-register').addEventListener(
        'click',
        openRegistrationRules
    );


    // Прокрутка требований

    rulesText.addEventListener(
        'scroll',
        updateRulesReadingProgress
    );


    // Переход к вопросам

    rulesToQuiz.addEventListener('click', () => {

        if (!rulesRead) return;

        rulesQuizPassed = false;
        rulesAccepted = false;

        rulesCheckAnswers.disabled = false;

        generateRulesQuestions();

        showRulesStage(2);
    });


    // Проверка ответов

    rulesCheckAnswers.addEventListener(
        'click',
        checkRulesQuiz
    );


    // Повторное ознакомление

    rulesBackToText.addEventListener('click', () => {

        resetRulesState();

        requestAnimationFrame(() => {

            updateRulesReadingProgress();

            rulesText.focus();

        });
    });


    // Подтверждение согласия

    rulesAgreement.addEventListener('change', () => {

        rulesToRegistration.disabled = !(
            rulesRead &&
            rulesQuizPassed &&
            rulesAgreement.checked
        );

    });


    // Переход к регистрации

    rulesToRegistration.addEventListener('click', () => {

        if (
            !rulesRead ||
            !rulesQuizPassed ||
            !rulesAgreement.checked
        ) return;

        rulesAccepted = true;

        rulesDialog.close();

        showForm('register');

    });


    // Отмена регистрации

    rulesCancel.addEventListener('click', () => {

        resetRulesState();

        rulesDialog.close();

        guest();

    });


    // Закрытие окна клавишей Escape

    rulesDialog.addEventListener('cancel', event => {

        event.preventDefault();

        resetRulesState();

        rulesDialog.close();

        guest();

    });
    showReset.addEventListener('click', () => {
        if (busy) return;

        const nickname = $('nickname').value.trim();

        form.reset();
        form.hidden = true;

        resetForm.reset();
        resetForm.hidden = false;

        resetNickname.value = nickname;

        message(
            'Даже легендам иногда нужна помощь! ♡'
        );

        resetNickname.focus();
    });

    cancelReset.addEventListener('click', () => {
        if (busy) return;

        resetForm.reset();
        resetForm.hidden = true;

        showForm('login');
    });
    form.addEventListener('submit', async event => {
        event.preventDefault();
        if (busy) return;
        if (
            mode === 'register' &&
            (
                !rulesRead ||
                !rulesQuizPassed ||
                !rulesAccepted
            )
        ) {

            openRegistrationRules();

            return;
        }
        lock(true);
        message('Минуточку, кисуня…');
        const body = { nickname: $('nickname').value.trim().normalize('NFC'), password: password.value };
        try {
            if (mode === 'register') {

                await request('register-kisunya', {
                    ...body,
                    invitation: invitation.value.trim().toUpperCase(),
                    rules_version: RULES_VERSION,
                    rules_accepted: rulesAccepted,
                    rules_answers: acceptedRulesAnswers
                });

                showForm('login');
                message('Посвящение в кисуни прошло успешно! Теперь войди ♡');
            } else {
                const data = await request('login-kisunya', body);
                window.GlamAuthStorage.setRemember(
                    rememberMe.checked
                );
                const { error } = await client.auth.setSession({ access_token: data.session.access_token, refresh_token: data.session.refresh_token });
                if (error) throw new Error('Не удалось сохранить сессию. Попробуй войти снова.');
                member(data.profile.nickname);
            }
        } catch (error) { message(error.message || 'Что-то пошло не так. Попробуй ещё раз.'); }
        finally { password.value = ''; lock(false); }
    });

    resetForm.addEventListener('submit', async event => {
        event.preventDefault();

        if (busy) return;

        const nickname =
            resetNickname.value.trim().normalize('NFC');

        const code =
            resetCode.value.trim().toUpperCase();

        const newPassword = resetPassword.value;

        if (!/^[\p{L}\p{N}_-]{3,20}$/u.test(nickname)) {
            message(
                'Заюш, проверь свой легендарный никнейм! ♡'
            );
            return;
        }

        if (
            !/^RESET-[ABCDEFGHJKMNPQRSTUVWXYZ23456789]{7}$/
                .test(code)
        ) {
            message(
                'Кисуня, твой пропуск не прошёл фейс-контроль! ♡'
            );
            return;
        }

        if (
            newPassword.length < 8 ||
            newPassword.length > 72 ||
            new TextEncoder().encode(newPassword).length > 72
        ) {
            message(
                'Парольчик должен содержать от 8 до 72 символов и не более 72 байт! ♡'
            );
            return;
        }

        if (newPassword !== resetPasswordRepeat.value) {
            message(
                'Заюш, парольчики не совпадают! Гламурный конфуз. 😭'
            );
            return;
        }

        lock(true);

        message(
            'Готовим триумфальное возвращение легенды… 💅'
        );

        try {
            const data = await request(
                'reset-password',
                {
                    nickname: nickname,
                    code: code,
                    password: newPassword
                }
            );

            resetForm.reset();
            resetForm.hidden = true;

            showForm('login');

            $('nickname').value = nickname;

            message(
                data.message ||
                'ЛЕГЕНДА ВЕРНУЛАСЬ! Войди с новым парольчиком. 👑'
            );

            password.focus();

        } catch (error) {
            message(
                error instanceof TypeError
                    ? 'Интернет покинул гламурную тусовку. Проверь подключение. Если пароль уже изменился, попробуй войти с новым. ♡'
                    : error.message ||
                    'Сервер словил гламурный кризис. ♡'
            );

        } finally {
            resetPassword.value = '';
            resetPasswordRepeat.value = '';

            lock(false);
        }
    });

    $('logout').addEventListener('click', async () => {
        if (busy) return;
        lock(true);
        try {
            const { error } = await client.auth.signOut({ scope: 'local' });
            if (error) throw error;
            window.GlamAuthStorage.setRemember(false);
            guest('До встречи, кисуня! ♡');
        } catch { message('Не удалось завершить выход. Попробуй ещё раз или закрой вкладку.'); }
        finally { lock(false); }
    });
    client.auth.onAuthStateChange(event => {
        if (event === 'SIGNED_OUT' && !busy) guest('Войди снова, кисуня! ♡');
    });
    lock(true);
    restore().catch(() => {
        guest('Не удалось восстановить сессию. Попробуй войти снова.');
    }).finally(() => lock(false));
})();
