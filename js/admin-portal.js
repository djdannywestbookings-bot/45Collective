(function () {
    function redirectToLogin() {
        window.location.href = '../login.html';
    }

    function getCurrentUser() {
        if (typeof Auth !== 'undefined' && typeof Auth.getUser === 'function') {
            return Auth.getUser();
        }

        try {
            return JSON.parse(localStorage.getItem('currentUser'));
        } catch (error) {
            return null;
        }
    }

    function logout() {
        if (typeof Auth !== 'undefined' && typeof Auth.logout === 'function') {
            Auth.logout();
        } else {
            localStorage.removeItem('currentUser');
        }

        redirectToLogin();
    }

    function initAdminPortal() {
        const user = getCurrentUser();

        if (!user || user.role !== 'admin') {
            redirectToLogin();
            return;
        }

        const displayName = user.name || user.email || 'Admin';
        const userName = document.getElementById('userName');
        const userAvatar = document.getElementById('userAvatar');
        const logoutBtn = document.getElementById('logoutBtn');

        if (userName) {
            userName.textContent = displayName;
        }

        if (userAvatar) {
            userAvatar.textContent = displayName.trim().charAt(0).toUpperCase();
        }

        if (logoutBtn) {
            logoutBtn.addEventListener('click', logout);
        }
    }

    document.addEventListener('DOMContentLoaded', initAdminPortal);
})();
