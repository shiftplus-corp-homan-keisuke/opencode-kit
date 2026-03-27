/** @type {import('postcss-load-config').Config} */
const tailwindPostcss = require('@tailwindcss/postcss');

module.exports = {
  plugins: [
    // invoke the adapter as a PostCSS plugin
    tailwindPostcss(),
    require('autoprefixer'),
  ],
};
