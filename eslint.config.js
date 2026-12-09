const expoConfig = require('eslint-config-expo/flat');

module.exports = [
    ...expoConfig,
    {
        ignores: [
            '.expo/**',
            'dist/**',
            'web-build/**',
            'node_modules/**',
            'example/**',
            'video/**',
        ],
    },
];
