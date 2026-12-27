export declare const supported: boolean
type Vector = Float32Array | Float64Array
/** Returns false without writing output when a scalar fallback is needed. */
export declare function kernel(name: string, x: Vector, y: Vector | undefined, z: Vector): boolean
