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
    function message(value) { status.textContent = value; }
    function lock(value) { busy = value; buttons.forEach(b => b.disabled = value); }
    function guest(text = 'Войди или зарегистрируйся, кисуня! ♡') {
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
    $('show-register').addEventListener('click', () => showForm('register'));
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
        lock(true);
        message('Минуточку, кисуня…');
        const body = { nickname: $('nickname').value.trim().normalize('NFC'), password: password.value };
        try {
            if (mode === 'register') {
                await request('register-kisunya', { ...body, invitation: invitation.value.trim().toUpperCase() });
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
