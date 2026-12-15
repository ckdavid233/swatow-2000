import { createGroup } from '../device.js'

let pipeline, binding, drawing
export async function prepareDrawing(build, shader, uniform) {
  pipeline = await build('Architectural elevation', shader, 'survey', 'draft', ['rgba16float'])
  binding = createGroup(pipeline, [{ buffer: uniform }])
}
export function drawingLayer(allocate, w, h) {
  drawing = allocate(w, h, 'rgba16float')
  return drawing.createView()
}
export function drawElevation(encoder, depth, renderGeometry, matrix) {
  const pass = encoder.beginRenderPass({
    label: 'Survey lines',
    colorAttachments: [
      {
        view: drawing.createView(),
        loadOp: 'clear',
        storeOp: 'store',
        clearValue: [0, 0, 0, 0],
      },
    ],
    depthStencilAttachment: {
      view: depth.createView(),
      depthLoadOp: 'clear',
      depthStoreOp: 'discard',
      depthClearValue: 1,
    },
  })
  pass.setPipeline(pipeline)
  pass.setBindGroup(0, binding)
  renderGeometry(pass, 0, matrix)
  pass.end()
}
