async function readBytes(name) {
  if (DEV) {
    let r = await fetch('compiled/' + name)
    if (!r.ok) throw Error('缺少文件 ' + name)
    return new Uint8Array(await r.arrayBuffer())
  }
  const node = document.getElementById('bin-' + name)
  if (!node) throw Error('资源未打包 ' + name)
  let code = node.textContent
  let bytes
  if (Uint8Array.fromBase64) bytes = Uint8Array.fromBase64(code)
  else {
    const bin = atob(code)
    bytes = new Uint8Array(bin.length)
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i)
  }
  if (!name.endsWith('.mp3') && !name.endsWith('/blank.png')) node.remove()
  return bytes
}
async function readJson(name) {
  return JSON.parse(new TextDecoder().decode(await readBytes(name)))
}
async function inflate(name, stride) {
  let bytes = await readBytes(name),
    stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))
  let lanes = new Uint8Array(await new Response(stream).arrayBuffer()),
    n = lanes.length / stride
  if (stride === 4) {
    let ids = new Uint32Array(n)
    let last = 0
    for (let i = 0; i < n; i++) {
      let z = lanes[i] + (lanes[i + n] << 8) + (lanes[i + 2 * n] << 16) + (lanes[i + 3 * n] << 24)
      last += (z >>> 1) ^ -(z & 1)
      ids[i] = last
    }
    return ids
  }
  let data = new Uint8Array(lanes.length)
  for (let f = 0; f < n; f += 4096)
    for (let k = 0; k < stride; k++) {
      let end = Math.min(n, f + 4096)
      for (let i = f; i < end; i++) data[i * stride + k] = lanes[k * n + i]
    }
  return data
}

export { inflate, readBytes, readJson }
