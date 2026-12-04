import vue from 'eslint-plugin-vue';

export default [
  ...vue.configs['flat/essential'],
  {
    files: ['src/**/*.vue'],
    languageOptions: {
      parserOptions: { parser: false },
    },
    // The script-only component name is unavailable to the template parser.
    rules: { 'vue/multi-word-component-names': 'off' },
  },
  {
    files: ['src/components/modal/ModalWindow.vue'],
    // Callers control the visibility of the modal.
    rules: { 'vue/require-toggle-inside-transition': 'off' },
  },
];
