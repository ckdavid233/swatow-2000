"""Play the released street in real time. Inspect progress, never set the camera or game clock."""
import asyncio
import math

# Relative input goes through the app's normal mouse handler, including its FOV scale.
LOOK = """async ([yaw, pitch, ms]) => {
    const {player,eye}=window.test;
    if(document.pointerLockElement?.id!=='scene') throw Error('No in-game pointer lock')
    const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
    const start=performance.now(),initial=player.yaw,tilt=player.pitch;
    const arc=wrap(yaw-initial)
    let u=0
    while(u<1) {
      const t=await new Promise(requestAnimationFrame)
      u=Math.max(0,Math.min((t-start)/ms,1))
      const s=u*u*(3-2*u)
      const f=.00217*Math.tan(eye.fov*Math.PI/360)/Math.tan(59*Math.PI/360)
      const dx=Math.round(wrap(initial+arc*s-player.yaw)/f)
      const dy=Math.round((player.pitch-tilt-(pitch-tilt)*s)/f)
      document.dispatchEvent(new MouseEvent('mousemove',{bubbles:true,movementX:dx,movementY:dy}))
    }
    if(Math.abs(wrap(yaw-player.yaw))>.025 || Math.abs(player.pitch-pitch)>.025)
      throw Error('Look input missed the target')
}"""


async def visit(page, index, *, on_foot=False):
    await page.keyboard.press("m")
    await asyncio.sleep(0.43)
    pin = page.locator(f'#destinations [data-place="{index}"]')
    await pin.scroll_into_view_if_needed()
    await pin.hover()
    await asyncio.sleep(0.22)
    await pin.click()
    await asyncio.sleep(0.66)
    action = "walkTo" if on_foot else "location"
    await page.locator(f'[data-do="{action}"]').click()
    if on_foot:
        await page.wait_for_function("test.trail.path.length>0", timeout=2500)
        await page.wait_for_function("!test.trail.path.length && test.trail.wait<=0", timeout=24000)
    await asyncio.sleep(0.57)


async def lock(page):
    if not await page.evaluate("Boolean(document.pointerLockElement)"):
        v = page.viewport_size
        await page.mouse.click(v["width"] * 0.5, v["height"] * 0.53)
        await page.wait_for_function("document.pointerLockElement?.id==='scene'", timeout=3000)
        await asyncio.sleep(0.14)


async def face(page, yaw, pitch, seconds):
    await page.evaluate(LOOK, [yaw, pitch, seconds * 1000])


async def interact(page, action, note):
    await page.wait_for_function("code=>test.prompt===code", arg=action, timeout=2800)
    await note(action)
    await page.keyboard.press("e")


async def zoom(page, ticks):
    for _ in range(abs(ticks) * 2):
        await page.mouse.wheel(0, 36 if ticks > 0 else -36)
        await asyncio.sleep(0.047)


async def noodles(page, note):
    # The wide and the portrait releases have different positions outside the shop.
    await visit(page, 18)
    await note("noodle shop")
    await lock(page)
    x, z, to = await page.evaluate("[test.eye.x,test.eye.z,test.doorways[442]]")
    yaw = math.atan2(to[0] - x, z - to[2])
    await face(page, yaw, 0.027, 0.94)
    await page.keyboard.down("w")
    try:
        await page.wait_for_function(
            """([x,,z])=>Math.hypot(test.player.x-x,test.player.z-z)<0.145""",
            arg=to,
            timeout=9300,
        )
    finally:
        await page.keyboard.up("w")
    await asyncio.sleep(0.12)
    await face(page, math.atan2(to[3] - to[0], to[2] - to[5]), -0.638, 1.19)
    await asyncio.sleep(0.49)
    await interact(page, "tasteNoodles", note)
    await asyncio.sleep(2.62)
    assert await page.evaluate("test.config.pickup > 0.65"), "Chopsticks did not lift the noodles"
    await asyncio.sleep(2.94)


async def play(page, note, start_sound):
    await note("welcome")
    await asyncio.sleep(1.46)
    await page.locator("#enter").click()
    await page.wait_for_function("test.lighting.ready", timeout=16000)
    await start_sound()
    await note("entered")
    await asyncio.sleep(0.42)
    await page.keyboard.down("w")
    await asyncio.sleep(1.91)
    await page.keyboard.press("3")
    await asyncio.sleep(1.78)
    await page.keyboard.up("w")
    await asyncio.sleep(1.13)
    await note("rain")
    await visit(page, 8, on_foot=True)
    await lock(page)
    x, z = await page.evaluate("[test.player.x,test.player.z]")
    await face(page, math.atan2(-21.326 - x, z + 23.716), 0.042, 0.71)
    await interact(page, "telephone", note)
    await asyncio.sleep(0.86)
    assert await page.evaluate("test.config.handset>0.9"), "Handset was not lifted"
    await asyncio.sleep(2.96)
    await noodles(page, note)
    await visit(page, 11)
    await note("home")
    await lock(page)
    await asyncio.sleep(0.44)
    yaw, pitch = await page.evaluate(
        """()=>{
       const s=test.objects.find(o=>o.code==='letter'&&o.room), a=test.eye
       return [Math.atan2(s.x-a.x,a.z-s.z),Math.atan2(s.y-a.y,Math.hypot(s.x-a.x,s.z-a.z))]
    }"""
    )
    initial = await page.evaluate("[test.eye.yaw, test.eye.pitch]")
    await face(page, yaw, pitch, 1.38)
    await asyncio.sleep(0.38)
    await interact(page, "letter", note)
    await asyncio.sleep(3.29)
    wide = page.viewport_size["width"] > page.viewport_size["height"]
    await face(page, initial[0], initial[1] + (0.039 if wide else -0.119), 1.63)
    if wide:
        await zoom(page, -4)
    await page.keyboard.press("h")
    await asyncio.sleep(2.76)
    await note("end")
