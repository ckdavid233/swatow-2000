import { shaders } from './shaders.js'

const fmt = ['rgba8unorm-srgb', 'rgba8unorm', 'rgba8unorm', 'rgba8unorm'],
  hdr = 'rgba16float'
const layoutStreet = [
  {
    arrayStride: 32,
    attributes: ['float32x3', 'snorm8x4', 'float16x2', 'unorm8x4', 'uint32', 'unorm8x4'].map((format, i) => ({
      format,
      shaderLocation: i,
      offset: [0, 12, 16, 20, 24, 28][i],
    })),
  },
]
const ubo = (b) => ({ buffer: b })
const baseShader = () => 'diagnostic(off, derivative_uniformity);\n' + shaders.base + '\n'

export { layoutStreet, fmt, hdr, ubo, baseShader }
