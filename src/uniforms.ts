import { SHADER_UNIFORM_FIELDS, type ShaderUniformField } from '@ghostty-webgpu/shader-abi'

function uniformDeclaration(field: ShaderUniformField): string {
  // Scalar arrays need vec4 storage because WGSL uniform arrays require a 16-byte stride.
  if (field.type === 'float' && field.count > 1) {
    return `  vec4 _ghostty_${field.name}[${field.count}];`
  }
  if (field.count > 1) return `  ${field.type} ${field.name}[${field.count}];`
  return `  ${field.type} ${field.name};`
}

function privateArrayDeclaration(field: ShaderUniformField): string {
  if (field.type !== 'float' || field.count === 1) return ''
  return `float ${field.name}[${field.count}];`
}

function privateArrayInitialization(field: ShaderUniformField): string {
  if (field.type !== 'float' || field.count === 1) return ''
  return Array.from(
    { length: field.count },
    (_, index) => `${field.name}[${index}] = _ghostty_${field.name}[${index}].x;`,
  ).join('\n')
}

export const SHADER_UNIFORM_GLSL = `layout(set = 0, binding = 0, std140) uniform GhosttyUniforms {
${SHADER_UNIFORM_FIELDS.map(uniformDeclaration).join('\n')}
};
${SHADER_UNIFORM_FIELDS.map(privateArrayDeclaration).filter(Boolean).join('\n')}

#define CURSORSTYLE_BLOCK 0
#define CURSORSTYLE_BLOCK_HOLLOW 1
#define CURSORSTYLE_BAR 2
#define CURSORSTYLE_UNDERLINE 3
#define CURSORSTYLE_LOCK 4
`

export const SHADER_UNIFORM_INITIALIZE_GLSL = SHADER_UNIFORM_FIELDS.map(privateArrayInitialization)
  .filter(Boolean)
  .join('\n')
