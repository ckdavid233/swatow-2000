// One equirectangular sample for each actual viewing ray. This renderer
// contains no perspective video crop or panorama image substitution.
function makeLens(canvas) {
  const gl = canvas.getContext('webgl2', {
    alpha: false,
    antialias: false,
    depth: false,
    preserveDrawingBuffer: false,
    powerPreference: 'low-power',
  })
  if (!gl) throw Error('此浏览器暂时无法显示全景，请在开启硬件加速的 Edge 或 Chrome 中打开。')
  function shader(kind, source) {
    const s = gl.createShader(kind)
    gl.shaderSource(s, source)
    gl.compileShader(s)
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(s))
    return s
  }
  const program = gl.createProgram()
  gl.attachShader(
    program,
    shader(
      gl.VERTEX_SHADER,
      '#version 300 es\nout vec2 plane;\n' +
        'void main(){vec2 a=vec2((gl_VertexID<<1)&2,gl_VertexID&2);plane=a*2.-1.;gl_Position=vec4(plane,0.,1.);}',
    ),
  )
  gl.attachShader(
    program,
    shader(
      gl.FRAGMENT_SHADER,
      '#version 300 es\nprecision highp float;\n' +
        'in vec2 plane;uniform vec4 view;uniform sampler2D frame;out vec4 color;' +
        'void main(){vec3 v=normalize(vec3(plane*view.xy,1.));' +
        'float c=cos(view.w),s=sin(view.w);float f=v.z*c-v.y*s;float y=v.y*c+v.z*s;' +
        'float lon=atan(v.x,f)+view.z; float lat=asin(clamp(y,-1.,1.));' +
        'vec2 p=vec2(.5+lon/6.28318530718,.5-lat/3.14159265359);color=texture(frame,p);}',
    ),
  )
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program))
  gl.useProgram(program)
  const angles = gl.getUniformLocation(program, 'view')
  const surface = gl.createTexture()
  gl.bindTexture(gl.TEXTURE_2D, surface)
  for (const p of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER])
    gl.texParameteri(gl.TEXTURE_2D, p, gl.LINEAR)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
  function draw(film, azimuth, elevation, power, changed) {
    if (!film.videoWidth || film.readyState < 2) return false
    const dpi = Math.min(
      devicePixelRatio,
      Math.sqrt(8294400 / Math.max(1, canvas.clientWidth * canvas.clientHeight)),
    )
    const w = Math.round(dpi * canvas.clientWidth),
      h = Math.round(dpi * canvas.clientHeight)
    if (!w || !h) return false
    if (w !== canvas.width || h !== canvas.height) {
      canvas.width = w
      canvas.height = h
      gl.viewport(0, 0, w, h)
    }
    if (changed) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, film)
    const aspect = w / h
    const vertical = Math.min(0.965, Math.max(0.428, 1.122 / aspect)) / power
    gl.uniform4f(angles, aspect * vertical, vertical, azimuth, elevation)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
    return true
  }
  return draw
}
