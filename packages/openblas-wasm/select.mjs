// Validate a tiny module containing f32x4.relaxed_madd.
// prettier-ignore
const supportsRelaxed = WebAssembly.validate(Uint8Array.of(
  0,97,115,109,1,0,0,0, 1,6,1,96,1,123,1,123, 3,2,1,0,
  10,13,1,11,0,32,0,32,0,32,0,253,133,2,11,
))
const supportsThreads =
  globalThis.crossOriginIsolated === true &&
  typeof SharedArrayBuffer === 'function' &&
  typeof Worker === 'function' &&
  globalThis.navigator?.hardwareConcurrency >= 4

async function inflate(base64) {
  const text = atob(base64)
  const bytes = new Uint8Array(text.length)
  for (let i = 0; i < bytes.length; i++) bytes[i] = text.charCodeAt(i)
  const stream = new Blob([bytes]).stream()
  return new Response(
    stream.pipeThrough(new DecompressionStream('gzip')),
  ).arrayBuffer()
}

async function start({ default: factory, binary }) {
  return factory({ wasmBinary: await inflate(binary) })
}

async function startPool({ default: factory, binary }) {
  const wasmBinary = await inflate(binary)
  // The modularized Emscripten factory is self-contained. Share one worker
  // script URL across the pool even when the app bundles everything together.
  const source = new Blob(['(', factory.toString(), ')()'], {
    type: 'text/javascript',
  })
  const url = URL.createObjectURL(source)
  const workers = []
  let rejectStartup
  const failure = new Promise((_, reject) => {
    rejectStartup = reject
  })
  function onError(event) {
    event.preventDefault()
    event.stopImmediatePropagation()
    rejectStartup(Error('Worker startup failed'))
  }
  try {
    const module = factory({
      wasmBinary,
      createWorker(options) {
        const worker = new Worker(url, options)
        workers.push(worker)
        worker.addEventListener('error', onError, true)
        return worker
      },
    })
    return await Promise.race([module, failure])
  } catch (error) {
    for (const worker of workers) worker.terminate()
    throw error
  } finally {
    URL.revokeObjectURL(url)
    for (const worker of workers)
      worker.removeEventListener('error', onError, true)
  }
}

export default async function init(
  threaded = supportsThreads,
  relaxed = supportsRelaxed,
  strict = false,
) {
  if (threaded) {
    try {
      const module = relaxed
        ? await import('./variant-4-1.mjs')
        : await import('./variant-4-0.mjs')
      return await startPool(module)
    } catch (error) {
      if (strict) throw error
      // A page can support shared memory but block worker creation.
    }
  }
  if (relaxed) {
    try {
      return await start(await import('./variant-1-1.mjs'))
    } catch (error) {
      if (strict) throw error
      // The engine may reject other relaxed instructions in this build.
    }
  }
  return start(await import('./variant-1-0.mjs'))
}
