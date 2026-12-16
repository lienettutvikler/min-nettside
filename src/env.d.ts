/// <reference types="astro/client" />

declare module 'astro' {
  interface AstroClientDirectives {
    /** Hydrer øya først etter window.load (se src/directives/afterload.js). */
    'client:afterload'?: boolean;
  }
}
