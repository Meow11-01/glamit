(() => {
    "use strict";

    const REMEMBER_KEY = "glamit-remember";

    let remember =
        localStorage.getItem(REMEMBER_KEY) === "true";

    window.GlamAuthStorage = {
        setRemember(value) {
            remember = Boolean(value);

            if (remember) {
                localStorage.setItem(REMEMBER_KEY, "true");
            } else {
                localStorage.removeItem(REMEMBER_KEY);
            }
        },

        getItem(key) {
            return remember
                ? localStorage.getItem(key)
                : sessionStorage.getItem(key);
        },

        setItem(key, value) {
            if (remember) {
                localStorage.setItem(key, value);
                sessionStorage.removeItem(key);
            } else {
                sessionStorage.setItem(key, value);
                localStorage.removeItem(key);
            }
        },

        removeItem(key) {
            sessionStorage.removeItem(key);
            localStorage.removeItem(key);
        }
    };
})();