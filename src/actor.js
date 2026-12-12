// Затухающее движение свободной нити. Точное решение за интервал кадра
// сохраняет одинаковую инерцию при разной частоте обновления экрана.
class SilkMotion{
  constructor(){this.x=0;this.v=0}
  follow(target,dt,rate){
    const d=this.x-target,c=cos(rate*dt),s=sin(rate*dt),k=exp(-rate*dt);
    const speed=this.v;
    this.x=target+k*(d*c+(d+speed/rate)*s);
    this.v=k*(speed*c-(speed+2*rate*d)*s);
  }
  error(goal){return abs(this.x-goal)+abs(this.v)*.08}
  rest(goal){this.x=goal;this.v=0}
}
// Голова ведёт движение, остальные части фигуры следуют с разной инерцией.
class Actor {
  constructor(){
    this.yaw=0;
    this.pitch=.11;
    this.turn=0;
    this.lean=0;
    this.hem=0;
    this.weight=0;
    this.reach=0;
    this.dip=0;
    this.loop=new SilkMotion();
    this.tail=new SilkMotion();
    this.sag=new SilkMotion();
    this.aim(0,0);
  }
  aim(x,y){
    this.targetYaw=.67*clamp(x,-1,1);
    this.targetPitch=.11+.34*clamp(y,-.66,1.12);
  }
  update(dt,quiet,model){
    const rate=quiet?7:12.4;
    this.yaw=damp(this.yaw,this.targetYaw,dt,rate);
    this.pitch=damp(this.pitch,this.targetPitch,dt,rate);
    const amount=quiet?.52:1;
    const follow=.36*amount, tilt=.17*amount;
    this.turn=damp(this.turn,this.yaw*follow,dt,7.8);
    this.lean=damp(this.lean,(this.pitch-.11)*tilt,dt,7.8);
    this.hem=damp(this.hem,this.turn*.80,dt,10.5);
    const turn=this.targetYaw*follow, lean=(this.targetPitch-.11)*tilt;
    const side=turn/.2412, down=lean/.065;
    this.weight=damp(this.weight,this.turn/.2412,dt,8.6);
    this.reach=damp(this.reach,this.turn/.2412,dt,11.5);
    this.dip=damp(this.dip,this.lean/.065,dt,10.2);
    this.loop.follow(this.reach,dt,8.7);
    this.sag.follow(this.dip,dt,7.8);
    this.tail.follow(this.loop.x,dt,7.3);
    const moving=abs(this.yaw-this.targetYaw)+abs(this.pitch-this.targetPitch)
      +abs(this.turn-turn)+abs(this.lean-lean)+abs(this.hem-.80*turn)
      +.10*(abs(this.weight-side)+abs(this.reach-side)+abs(this.dip-down))
      +.04*(this.loop.error(side)+this.tail.error(side)+this.sag.error(down))>.00008;
    if(!moving){
      this.yaw=this.targetYaw;
      this.pitch=this.targetPitch;
      this.turn=turn;
      this.lean=lean;
      this.hem=turn*.80;
      this.weight=this.reach=side;
      this.dip=down;
      this.loop.rest(side);
      this.tail.rest(side);
      this.sag.rest(down);
    }
    model.pose(this);
    return moving;
  }
}
