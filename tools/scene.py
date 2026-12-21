"""Generate maple desk, soft cast shadows and heat-sealed film. No source images."""
import numpy as np, cv2
from PIL import Image
from pathlib import Path
out=Path(__file__).resolve().parents[1]/'assets'
rng=np.random.default_rng(201)
def N(w,h):
    return cv2.resize(rng.standard_normal((h,w)).astype('f'),(W,H),interpolation=cv2.INTER_CUBIC)
def g(x,s=1):return np.exp(-(x/s)**2)
def clip(t):return np.clip(t,0,1)
def save(name,p):
    im=Image.fromarray(np.clip(p,0,255).astype('uint8'))
    im.save(out/name,quality=91)
H,W=1536,2400
Y,X=np.mgrid[:H,:W].astype('f')
y=Y+6*N(4,8)+2*N(7,15)+.6*N(19,47)+.15*N(90,120)+.14*N(W,H)
v=X+.8*N(35,70)
def grain(w,h):return cv2.remap(N(w,h),v,y,cv2.INTER_CUBIC,borderMode=cv2.BORDER_REFLECT)
p=y*.19+grain(4,40)*.5+grain(7,200)*.13
t=2.1*grain(6,22)+1.7*grain(7,95)+1.6*grain(14,260)+1.7*grain(23,870)+1.5*grain(160,1300)+1.3*N(W,H)
t+=1.5*np.sin(p)-g(np.sin(p*.5),.14)*(4+2*grain(7,38))-9*clip(grain(64,890)-1.2)
t+=2.8*grain(2,9)+1.5*grain(3,1400)
desk=np.array([237,217,187])+t[:,:,None]*[.7,1,1.19]
save('maple.webp',desk)
# Out-of-focus branches, sunlight across the edges of the table
H,W=900,1500
S=np.zeros((H,W),np.float32)
def branch(x,y,a,l,d):
    r=rng.uniform
    for j in range(6):
        a+=r(-.22,.22)
        u=x+np.cos(a)*l/6;v=y+np.sin(a)*l/6
        cv2.line(S,(int(x),int(y)),(int(u),int(v)),1,d*3+2)
        x,y=u,v
        b=a+(-1)**j*r(.45,1.2)
        if d>0 and j%2==1:branch(x,y,b,l*r(.4,.72),d-1)
        elif d==0:
            m=r(35,88)
            cv2.ellipse(S,(int(x+np.cos(b)*m),int(y+np.sin(b)*m)),(int(m),int(m*r(.23,.48))),np.degrees(b),0,360,1,-1)
branch(-35,-10,.5,460,2);branch(1480,960,-2.1,395,2)
S=cv2.GaussianBlur(S,(0,0),19)
save('light.webp',np.dstack([S*0+85,S*0+68,S*0+36,S*44]))
# Front sheet in logical coordinates, generated at 3x resolution
H,W=1230,1080
Y,X=np.mgrid[:H,:W].astype('f')/3
a=X-180;b=Y-205
u=abs(a);v=abs(b)
rim=160-u;cap=187-v
def box(w,h,r):
    x=u-w+r;y=v-h+r
    return r-np.minimum(0,np.maximum(x,y))-np.hypot(x.clip(0),y.clip(0))
noise=N(12,15)
dist=box(160,187,19)+noise*.4
inside=box(150,157,27)+N(7,9)*1.1
white=0*X+.048;dark=0*X
white+=.53*g(dist-1.5,1.1)+.22*g(dist-3.4,1.5)+.15*g(rim-7,3)+.15*g(inside,2)
dark+=.24*g(dist+.7,1.1)+.16*g(dist-4.5,1.1)+.16*g(inside+1,1.7)+.18*g(inside-5,4)
# rippled compressed film and zip lines
t=cap+.32*noise
mask=clip((28-t)/2)*clip((t-2)/3)
rib=2.7*X+noise*.4
white+=mask*(.20+.18*np.sin(rib)+.05*N(90,220))
dark+=mask*(.1-.1*np.cos(rib))
for i in (5,18,24,29):
    white+=.65*g(t-i,1)+.17*g(t-i-1,1.8)
    dark+=.33*g(t-i-1.6,1)+.1*g(t-i+1.5,1.3)
white+=.13*clip((10-rim)/3)*(.96+np.sin(3*Y))*clip((t-29)/4)
# creases from the four corners, interrupted reflections
for sx in [-1,1]:
 for sy in [-1,1]:
    dx=151-sx*a;dy=157-sy*b
    for i in range(14):
        theta=rng.uniform(.05,1.53)
        flow=dx*np.cos(theta)+dy*np.sin(theta)
        off=dx*np.sin(theta)-dy*np.cos(theta)+rng.uniform(-38,38)+noise*1.3+.00095*flow**2*rng.uniform(-3,3)
        amp=g(flow-rng.uniform(11,36),rng.uniform(19,51))*clip((inside+3)/6)
        w=rng.uniform(.6,3.5)
        white+=g(off,w)*amp*rng.uniform(.12,.55)
        dark+=g(off+w*1.5,w*1.35)*amp*.17
for d,k,f in [(rim,9,1),(cap,37,.7)]:
    for i in range(7):
        s=d-k-i*3+N(5,5)*(i*.58+.4)
        amp=clip(N(6,8)*.8+.25)*clip(inside/6)
        white+=g(s,rng.uniform(.8,3.5))*amp*f*.55
        dark+=g(s+4,4)*amp*.135
# softbox glints
s=a+.39*b+noise
white+=clip((s+126)*.6)*clip((-64-s)*.48)*g(b+74,105)*.12
white+=g(s+132,1.7)*g(b+80,62)*.31+g(s-142,24)*g(b-64,85)*.17
white+=.23*g(rim-11+noise,1.8)*g(b,126)
white+=.002*N(W,H)
white=clip(white);dark=clip(dark)*(1-white)
al=white+dark
rgb=(white[...,None]*[255,255,255]+dark[...,None]*[86,60,35])/(al[...,None]+.00001)
save('film.webp',np.dstack([rgb,np.round(clip(dist+1.75)*al*64)*3.98]))


