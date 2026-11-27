// Vue's checker accepts an explicit compiler path. Keep the TypeScript 6 API
// available to it while the project uses the latest native TypeScript release.
require('vue-tsc').run(require.resolve('typescript-vue/lib/tsc'))
