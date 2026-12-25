// Emscripten normally resolves the worker script relative to its generated
// filename. Bundlers can rename that file or merge it into an app chunk.
var Worker = function (_, options) {
  return Module['createWorker'](options)
}
