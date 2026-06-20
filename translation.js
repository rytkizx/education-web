// Google Translate Integration & Cookie Controller

// Helper to set cookie
function setCookie(name, value, days) {
    let expires = "";
    if (days) {
        const date = new Date();
        date.setTime(date.getTime() + (days * 24 * 60 * 60 * 1000));
        expires = "; expires=" + date.toUTCString();
    }
    // Set cookie path to / so it is accessible across all pages
    document.cookie = name + "=" + (value || "") + expires + "; path=/";
}

// Helper to get cookie
function getCookie(name) {
    const nameEQ = name + "=";
    const ca = document.cookie.split(';');
    for (let i = 0; i < ca.length; i++) {
        let c = ca[i];
        while (c.charAt(0) === ' ') c = c.substring(1, c.length);
        if (c.indexOf(nameEQ) === 0) return c.substring(nameEQ.length, c.length);
    }
    return null;
}

// Function called by language switcher buttons
function changeLanguage(lang) {
    // Save UI language state
    localStorage.setItem('selectedLanguage', lang);
    
    if (lang === 'id') {
        // Set Google Translate cookie to Indonesian (page's base language)
        setCookie('googtrans', '/id/id', 1);
    } else if (lang === 'en') {
        // Set Google Translate cookie to English
        setCookie('googtrans', '/id/en', 1);
    }
    
    // Reload the page to let Google Translate process the new cookie state
    location.reload();
}

// Global initialization function for Google Translate Widget
window.googleTranslateElementInit = function() {
    new google.translate.TranslateElement({
        pageLanguage: 'id',
        includedLanguages: 'id,en',
        layout: google.translate.TranslateElement.InlineLayout.SIMPLE,
        autoDisplay: false
    }, 'google_translate_element');
};

// Initialize UI button states on DOM load
document.addEventListener('DOMContentLoaded', () => {
    let activeLang = 'id';
    
    // Check google translate cookie first
    const googleTransCookie = getCookie('googtrans');
    if (googleTransCookie) {
        if (googleTransCookie.includes('/en')) {
            activeLang = 'en';
        } else {
            activeLang = 'id';
        }
    } else {
        // Fallback to localStorage
        activeLang = localStorage.getItem('selectedLanguage') || 'id';
    }
    
    // Update active class on switcher buttons
    document.querySelectorAll('.lang-btn').forEach(btn => {
        if (btn.getAttribute('data-lang') === activeLang) {
            btn.classList.add('active');
        } else {
            btn.classList.remove('active');
        }
    });

    // Reset layout shifts added by Google Translate inline styles
    function resetLayoutOffsets() {
        const htmlEl = document.documentElement;
        const bodyEl = document.body;
        
        if (htmlEl.style.marginTop || htmlEl.style.top) {
            htmlEl.style.marginTop = '0px';
            htmlEl.style.top = '0px';
        }
        if (bodyEl.style.marginTop || bodyEl.style.top) {
            bodyEl.style.marginTop = '0px';
            bodyEl.style.top = '0px';
        }
    }

    // Run reset immediately
    resetLayoutOffsets();

    // Create an observer to prevent any future style insertion by the translation script
    const observer = new MutationObserver((mutations) => {
        mutations.forEach(() => {
            resetLayoutOffsets();
        });
    });

    observer.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ['style']
    });

    observer.observe(document.body, {
        attributes: true,
        attributeFilter: ['style']
    });
});
