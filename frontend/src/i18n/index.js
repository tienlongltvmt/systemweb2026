import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

import enTranslations from '@locales/en.json';
import viTranslations from '@locales/vi.json';

// Configure i18n
i18n.use(initReactI18next).init({
    resources: {
        en: { translation: enTranslations },
        vi: { translation: viTranslations },
    },
    lng: 'en', // Set the default language here
    fallbackLng: 'en', // Fallback language if a translation is missing
    interpolation: {
        escapeValue: false, // React already sanitizes the output
    },
});

export default i18n;
