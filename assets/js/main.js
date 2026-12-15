/*
 * DPB&A corporate navigation controller.
 * Safely exits on pages that do not use the corporate navigation.
 */

document.addEventListener('DOMContentLoaded', () => {
    const menuToggle = document.querySelector('.dpba-nav-toggle');
    const navigation = document.querySelector('#dpba-primary-navigation');

    if (!menuToggle || !navigation) {
        return;
    }

    const closeMenu = (returnFocus = false) => {
        menuToggle.setAttribute('aria-expanded', 'false');
        menuToggle.setAttribute('aria-label', 'Open navigation menu');
        navigation.classList.remove('is-open');

        if (returnFocus) {
            menuToggle.focus();
        }
    };

    const openMenu = () => {
        menuToggle.setAttribute('aria-expanded', 'true');
        menuToggle.setAttribute('aria-label', 'Close navigation menu');
        navigation.classList.add('is-open');
    };

    menuToggle.addEventListener('click', () => {
        const isExpanded =
            menuToggle.getAttribute('aria-expanded') === 'true';

        if (isExpanded) {
            closeMenu();
        } else {
            openMenu();
        }
    });

    navigation.querySelectorAll('a').forEach(link => {
        link.addEventListener('click', () => closeMenu());
    });

    document.addEventListener('keydown', event => {
        if (event.key !== 'Escape') {
            return;
        }

        const isMenuOpen =
            menuToggle.getAttribute('aria-expanded') === 'true';

        navigation.querySelectorAll('details[open]').forEach(dropdown => {
            dropdown.open = false;
        });

        if (isMenuOpen) {
            closeMenu(true);
        }
    });

    window.addEventListener('resize', () => {
        if (window.innerWidth > 1100) {
            closeMenu();
        }
    });
});
