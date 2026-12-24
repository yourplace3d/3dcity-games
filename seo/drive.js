async checkpoints => {
  const g=window.game, base=g.world.proj
  const [lat,lon]=location.hash.slice(1).split(',').map(Number)
  const [x0,y0]=base.toLocal(lon,lat)
  const input={moveX:0,moveY:0,stick:false,throttle:0,steer:0,brake:false,handbrake:false}
  g.render=false
  g.auto=true
  g.autoSpeed=8
  let marker, distance=0, ticks=0, last, stops=[], trace=[], maxJump=0
  g.goal=()=>marker
  const route=g.autopilot.bind(g)
  for(const [x,y,straight] of checkpoints) {
    marker={at:base.toLngLat(x0+x,y0+y)}
    // Steer explicitly down the bridge when route snapping selects a road underneath.
    g.autopilot=straight ? dt=>{
      const [tx,ty]=g.local(marker)
      g.pilot(g.car,tx,ty,g.autoSpeed,true,false,dt)
    } : route
    let best=Infinity, stall=0
    while(true) {
      if(g.loading) {
        const deadline=Date.now()+45000
        while(g.loading && Date.now()<deadline) await new Promise(r=>setTimeout(r,25))
        if(g.loading) throw Error('Map loading timed out')
      }
      g.update(1/30,input)
      if (last && !g.car) return {stops,failed:[x,y],exit:true,trace,seconds:ticks/30}
      ticks++
      const at=g.world.proj.toLngLat(...g.pos())
      const [a,b]=base.toLocal(at.lon,at.lat)
      const delta=Math.hypot(a-x0-x,b-y0-y)
      if(last) {
        const dx=Math.hypot(a-last[0],b-last[1])
        distance+=dx
        maxJump=Math.max(dx,maxJump)
      }
      if(g.car) last=[a,b]
      const pos=[Math.round(a-x0),Math.round(b-y0)]
      if(ticks%15===0) trace.push(pos)
      if(g.car && !g.sinking && maxJump<=6 && delta<19) {stops.push(pos);break}
      if(delta<best-1){best=delta;stall=0}
      if(g.sinking || ++stall>1500 || ticks>24000 || maxJump>6) {
        return {stops,failed:[x,y],pos,best,sank:!!g.sinking,car:!!g.car,maxJump,held:g.held,trace}
      }
    }
  }
  return {stops,metres:Math.round(distance),seconds:Math.round(ticks/30),maxJump,trace}
}
