import vue from 'eslint-plugin-vue';
import parser from 'vue-eslint-parser';

export default [
  {
    files: ['src/**/*.vue'],
    languageOptions: {
      parser,
      parserOptions: { parser: false },
    },
    plugins: { vue },
    rules: { 'vue/require-v-for-key': 'error' },
  },
];
