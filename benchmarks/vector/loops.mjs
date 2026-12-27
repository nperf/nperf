// Specialize the inner loops so V8 sees a direct Math call.
export const loops = {
  exp(x, y, z) {
    for (let i = 0; i < x.length; i++) z[i] = Math.exp(x[i])
  },
  log(x, y, z) {
    for (let i = 0; i < x.length; i++) z[i] = Math.log(x[i])
  },
  sin(x, y, z) {
    for (let i = 0; i < x.length; i++) z[i] = Math.sin(x[i])
  },
  sqrt(x, y, z) {
    for (let i = 0; i < x.length; i++) z[i] = Math.sqrt(x[i])
  },
  add(x, y, z) {
    for (let i = 0; i < x.length; i++) z[i] = x[i] + y[i]
  },
}
