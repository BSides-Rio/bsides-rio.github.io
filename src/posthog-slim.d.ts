declare module 'posthog-js/dist/module.slim.js' {
  export { default } from 'posthog-js';
}
interface ImportMetaEnv {
  readonly PUBLIC_POSTHOG_PROJECT_TOKEN?: string;
}
