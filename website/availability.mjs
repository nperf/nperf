// Historical absent-symbol inventory from packages/lapack/README.md. Used
// only when no measured provider report exists for the selected interface.
const words = (text) => text.split(' ')
const extended = words(
  'gerfsx gbrfsx porfsx syrfsx herfsx gesvxx gbsvxx posvxx sysvxx hesvxx',
)
const recent = words('gecxx gesvdmr3 bdsvdmr3 stebr steds')
const generators = words('lagge lagsy laghe latms')
export const lacks = {
  openblas: [...extended, ...recent],
  'openblas-wasm': extended,
  accelerate: [...extended, ...recent, ...generators],
  mkl: recent,
  netlib: [...extended, ...recent],
}
