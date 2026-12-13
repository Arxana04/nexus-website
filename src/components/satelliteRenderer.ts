import { digitTexture, satelliteDigits, satelliteHull } from './satelliteGeometry'

const vertex = `#version 300 es
layout(location=0) in vec4 point;
uniform vec3 rotation;
uniform float time, expand, size, distanceZ;
uniform bool digits;
out vec3 view;
out float digit, light;
mat2 turn(float angle) {
  float c = cos(angle), s = sin(angle);
  return mat2(c, s, -s, c);
}
void main() {
  vec3 p = point.xyz;
  if (digits) {
    float seed = fract(sin(dot(p, vec3(12.9898,78.233,43.13))) * 43758.5453);
    digit = mod(floor(seed * 97. + time * .23), 2.);
    light = point.w + .09 * sin(p.x * 4. - time * 1.8 + seed);
    p *= 1. + expand * seed * .6;
    p.y += expand * (seed - .5) * 3.;
  }
  p.xy = turn(rotation.z) * p.xy;
  p.zx = turn(rotation.y) * p.zx;
  p.yz = turn(rotation.x) * p.yz;
  p.y += sin(time * .8) * .1;
  view = p;
  float depth = distanceZ - p.z - (digits ? .052 : 0.);
  // Perspective projection with a 36 degree field of view.
  gl_Position = vec4(p.xy * 3.07768, depth - 2., depth);
  gl_PointSize = size * 10.4 / depth;
}`

const fragment = `#version 300 es
precision highp float;
uniform sampler2D atlas;
uniform bool digits;
uniform float expand;
in float digit, light;
in vec3 view;
out vec4 color;
void main() {
  if (digits) {
    vec2 uv = vec2((gl_PointCoord.x + digit) * .5, gl_PointCoord.y);
    float alpha = texture(atlas, uv).a;
    vec3 ink = mix(vec3(.12,.42,1.), vec3(.97,1.,1.), light * light);
    color = vec4(ink, alpha * (1. - expand));
  } else {
    vec3 n = normalize(cross(dFdx(view), dFdy(view)));
    float diffuse = max(0., dot(n, normalize(vec3(-.6, .7, .45))));
    float highlight = pow(max(dot(n, normalize(vec3(.35, .5, 1.))), 0.), 12.);
    color = vec4(vec3(.025,.055,.15) + diffuse * vec3(.06,.12,.29) + highlight * .17, 1. - expand * 3.);
  }
}`

export function createSatellite(gl: WebGL2RenderingContext, compact: boolean) {
  const program = gl.createProgram()!
  const hull = gl.createBuffer()
  const bits = gl.createBuffer()
  const atlas = gl.createTexture()
  function dispose() {
    gl.useProgram(null)
    gl.deleteBuffer(hull)
    gl.deleteBuffer(bits)
    gl.deleteTexture(atlas)
    gl.deleteProgram(program)
  }
  function compile(type: number, source: string) {
    const shader = gl.createShader(type)!
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    gl.attachShader(program, shader)
    gl.deleteShader(shader)
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader) ?? 'Shader error')
  }
  function upload(buffer: WebGLBuffer | null, data: Float32Array) {
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW)
    return data.length
  }

  try {
    compile(gl.VERTEX_SHADER, vertex)
    compile(gl.FRAGMENT_SHADER, fragment)
    gl.linkProgram(program)
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program) ?? 'WebGL link failed')
    gl.useProgram(program)
    const location = (key: string) => gl.getUniformLocation(program, key)
    const uniforms = {
      rotation: location('rotation'), time: location('time'), expand: location('expand'),
      size: location('size'), distance: location('distanceZ'), digits: location('digits'),
    }
    const vertices = upload(hull, satelliteHull()) / 3
    const count = upload(bits, satelliteDigits(compact)) / 4
    gl.bindTexture(gl.TEXTURE_2D, atlas)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, digitTexture())
    gl.generateMipmap(gl.TEXTURE_2D)
    gl.enableVertexAttribArray(0)
    gl.enable(gl.DEPTH_TEST)
    gl.enable(gl.BLEND)
    gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA)

    function draw(time: number, pitch: number, yaw: number, push: number, expand: number) {
      gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight)
      gl.depthMask(true)
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
      if (expand >= 1) return
      gl.uniform3f(uniforms.rotation, pitch + .13, yaw + .24, .54 + Math.sin(time * .3) * .04)
      gl.uniform1f(uniforms.distance, 10.4 - push * 1.4)
      gl.uniform1f(uniforms.time, time)
      gl.uniform1f(uniforms.expand, expand)
      gl.uniform1f(uniforms.size, gl.drawingBufferHeight * (compact ? .034 : .019))
      if (expand < 1 / 3) {
        gl.uniform1i(uniforms.digits, 0)
        gl.bindBuffer(gl.ARRAY_BUFFER, hull)
        gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0)
        gl.drawArrays(gl.TRIANGLES, 0, vertices)
      }
      gl.depthMask(false)
      gl.uniform1i(uniforms.digits, 1)
      gl.bindBuffer(gl.ARRAY_BUFFER, bits)
      gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0)
      gl.drawArrays(gl.POINTS, 0, count)
    }
    return { draw, dispose }
  } catch (error) {
    dispose()
    throw error
  }
}
