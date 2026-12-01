import { describe, expect, test } from 'bun:test'
import { parseGlsl, parseWgsl, validate, writeWgsl } from 'naga-wasm'
import { FULLSCREEN_VERTEX_WGSL } from '../../src/runtime.js'
import { SHADER_UNIFORM_GLSL, SHADER_UNIFORM_INITIALIZE_GLSL } from '../../src/uniforms.js'

describe('GLSL generated from the shared shader ABI', () => {
  test('generates uniform GLSL that translates into valid WGSL', () => {
    const glsl = `#version 450
${SHADER_UNIFORM_GLSL}
layout(location = 0) out vec4 color;
void main() {
  ${SHADER_UNIFORM_INITIALIZE_GLSL}
  int index = clamp(iFrame, 0, 3);
  color = vec4(iPalette[clamp(iFocus, 0, 255)], 1.0)
    + vec4(iResolution, iTime)
    + vec4(iChannelResolution[index], iChannelTime[index]);
}
`
    using module = parseGlsl(glsl, { stage: 'fragment' })
    using info = validate(module)
    const wgsl = writeWgsl(module, info)
    using roundtrip = parseWgsl(wgsl)
    using roundtripInfo = validate(roundtrip)
    expect(wgsl).toContain('@group(0) @binding(0)')
    expect(roundtripInfo).toBeDefined()
  })

  test('fullscreen WGSL vertex helper passes Naga validation', () => {
    using module = parseWgsl(FULLSCREEN_VERTEX_WGSL)
    using info = validate(module)
    expect(info).toBeDefined()
  })
})
