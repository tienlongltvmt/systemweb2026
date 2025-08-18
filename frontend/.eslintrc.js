/**
 * "off" or 0 - turn the rule off
 * "warn" or 1 - turn the rule on as a warning (doesn't affect exit code)
 * "error" or 2 - turn the rule on as an error (exit code is 1 when triggered)
 * */

module.exports = {
    parser: '@babel/eslint-parser',
    extends: ['eslint:recommended'],
    env: {
        node: true,
        commonjs: true,
        es6: true,
        browser: true,
        es2021: true,
    },
    globals: {
        Atomics: 'readonly',
        SharedArrayBuffer: 'readonly',
    },

    parserOptions: {
        requireConfigFile: false,
        ecmaVersion: 'latest',
        sourceType: 'module',
        babelOptions: {
            babelrc: false,
            configFile: false,
            presets: ['@babel/preset-react'],
        },
    },
    rules: {
        semi: 1,
        quotes: [2, 'single'],
        'no-tabs': 0,
        'no-unused-vars': 0,
        'no-mixed-spaces-and-tabs': 0,
        'react/no-access-state-in-setstate': 0,
        'import/no-unresolved': 0,
        'max-len': [1, { code: 120, tabWidth: 4 }],
        'react/jsx-key': 0,
        'react/prop-types': 0,
        'react/display-name': 0,
        'arrow-body-style': 'off',
        'prefer-arrow-callback': 'off',
    },
    settings: {
        'import/extensions': ['.js', '.jsx', '.ts', '.tsx', '.mjs'],
        'import/resolver': {
            node: {
                extensions: ['.js', '.jsx', '.ts', '.tsx'],
            },
            webpack: {
                config: 'webpack.config.js',
            },
            alias: [
                ['@components', './src/components'],
                ['@i18n', './src/i18n'],
                ['@locales', './src/locales'],
                ['@newCommon', './src/newCommon'],
                ['@apis', './src/services/apis'],
                ['@assets', './src/assets'],
                ['@commons', './src/commons'],
                ['@constants', './src/constants'],
                ['@containers', './src/containers'],
                ['@helpers', './src/helpers'],
                ['@hook', './src/hook'],
                ['@services', './src/services'],
                ['@reducers', './src/services/reducers'],
                ['@actions', './src/services/actions'],
                ['@redux', './src/services/redux'],
                ['@sagas', './src/services/sagas'],
                ['@types', './src/services/types'],
            ],
        },
    },
};
