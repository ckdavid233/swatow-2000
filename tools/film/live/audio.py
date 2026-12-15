"""Tap the application's own AudioContext, without a microphone or a lossy intermediate."""
import base64
import wave

START = """async()=>{
    const bus=window.test.lighting
    const ctx=bus.ctx
    if(!bus.ready || ctx.state!=='running') throw Error('Game mixer not running')
    const module = new Blob([`
      class StereoOut extends AudioWorkletProcessor {
        constructor() {
          super()
          this.armed=true
          this.n=0
          this.block=new Float32Array(16384)
          this.port.onmessage=()=>{
            this.armed=false
            this.port.postMessage({samples:this.block.slice(0,this.n),done:true})
          }
        }
        process([input]) {
          if(!this.armed) return false
          if(input.length===0) return true
          const [l,r=l]=input
          if(!this.started) { this.started=true; this.port.postMessage({start:currentTime}) }
          for(let i=0;i<l.length;i++){
            this.block[this.n++]=l[i];this.block[this.n++]=r[i]
          }
          if(this.n===this.block.length){
            this.port.postMessage({samples:this.block},[this.block.buffer])
            this.block=new Float32Array(16384)
            this.n=0
          }
          return true
        }
      }
      registerProcessor('street-stereo',StereoOut)`], {type:'text/javascript'})
    const url='data:text/javascript;charset=utf-8,'+encodeURIComponent(await module.text())
    await ctx.audioWorklet.addModule(url)
    const out=new AudioWorkletNode(ctx,'street-stereo',{numberOfOutputs:0,channelCount:2,
      channelCountMode:'explicit'})
    const pieces=[]
    let sampleStart
    const done=new Promise(resolve=>{
      out.port.onmessage=({data})=>{
        if(data.start!=null)sampleStart=data.start
        if(data.samples)pieces.push(data.samples)
        if(data.done)resolve()
      }
    })
    const stamp=()=>performance.timeOrigin/1000+performance.now()/1000-ctx.currentTime
    const offset=stamp()
    window.endSound=async()=>{
      const endOffset=stamp()
      out.port.postMessage('finish')
      await done
      out.port.close()
      bus.master.disconnect(out)
      const content=await (new Blob(pieces)).arrayBuffer()
      const floats=new Float32Array(content)
      let peak=0
      for(let i=0;i<floats.length;i++)peak=Math.max(peak,Math.abs(floats[i]))
      if(!(peak>0.0001)) throw Error('Silent sound bus')
      const pcm=new Int16Array(floats.length)
      const gain=32000/Math.max(peak,1)
      for(let i=0;i<floats.length;i++)pcm[i]=Math.round(floats[i]*gain)
      window.readPCM=(i)=>{
        let bytes=new Uint8Array(pcm.buffer,i,Math.min(pcm.byteLength-i,393216))
        let s=''
        for(let k=0;k<bytes.length;k+=8192)s+=String.fromCharCode(...bytes.subarray(k,k+8192))
        return btoa(s)
      }
      return {audioStart:offset+sampleStart,drift:endOffset-offset,peak,
        byteCount:pcm.byteLength,sampleRate:ctx.sampleRate}
    }
    bus.master.connect(out)
}"""


async def save_audio(page, file, meta):
    info = await page.evaluate("window.endSound()")
    meta.update(info)
    print("Mixer", info, flush=True)
    with wave.open(str(file), "wb") as wav:
        wav.setnchannels(2)
        wav.setsampwidth(2)
        wav.setframerate(info["sampleRate"])
        for offset in range(0, info["byteCount"], 393216):
            data = await page.evaluate("i=>window.readPCM(i)", offset)
            wav.writeframesraw(base64.b64decode(data))
        assert wav.getnframes() * 4 == info["byteCount"]
        meta["audioEnd"] = info["audioStart"] + wav.getnframes() / info["sampleRate"] + info["drift"]
