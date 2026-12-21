"""Analytic height fields, albedo and edible garnishes for all 24 pieces."""
from pathlib import Path
import numpy as np, cv2, math, sys
from PIL import Image,ImageDraw,ImageFilter
cv2.setNumThreads(2)
out=Path(__file__).resolve().parents[1]/'assets'
S=576
Y,X=np.mgrid[-1:1:complex(S),-1:1:complex(S)].astype('f')
def n(w,h=None):
    return cv2.resize(rng.normal(size=(h or w,w)).astype('f'),(S,S),interpolation=cv2.INTER_CUBIC)
def c(x):return np.clip(x,0,1)
def g(x,w=1):return np.exp(-(x/w)**2)
def rgb(col):return np.array(list(bytes.fromhex(col)),dtype='f') if isinstance(col,str) else col
def mix(a,b,q):return rgb(a)+(rgb(b)-rgb(a))*c(q)[...,None]
def sq(x):return np.sqrt(np.maximum(0,x))
def rot(x,y,a):return x*np.cos(a)+y*np.sin(a),y*np.cos(a)-x*np.sin(a)
def box(x,y,w,h,r):
    dx=abs(x)-w+r;dy=abs(y)-h+r
    return r-np.hypot(dx.clip(0),dy.clip(0))-np.minimum(0,np.maximum(dx,dy))
def dome(d):return sq(1-c(1-d)**2)
def glaze(d,r):return dome(d/r)*r
def render(i):
    global rng
    rng=np.random.default_rng(i*7)
    x,y=rot(X,Y,{2:-.22,7:-.4,8:.25,9:-.3,10:-.15,14:-.55,15:.54,16:.27,20:.16,21:-.24,24:-.22}.get(i,0))
    A,B,C,D,F=n(7),n(19),n(55),n(170),n(S)
    fleck=n(260);t=np.arctan2(y,x)
    r=np.hypot(x,y);d=.9-r;h=dome(d)*.62
    matte=.03; gloss=.15;grain=3;garnish=[]
    if i==1:
        r=np.hypot(x/(.753*(1+.113*y-.026*y*y)),y/.96)
        d=1-r
        h=.86*dome(d)
        specks=c((n(208)-2.18)*1.9)*.75+c((n(80)-2.4)*1.6)*.64+c((n(355)-1.75)*1.1)*.36
        col=mix('88bdb7','62918e',.42+.1*A+.05*B+.07*C+.14*D+.25*y)
        col=mix(col,'273f3d',specks)
        col=mix(col,'dcf1dd',.55*c((fleck-2)*2))
        matte=.005;gloss=.105;grain=4.2
    if i in (2,24):
        d=box(x,y,.706,.81,.105)+.003*C
        k=abs((x+.23)%.46-.23);l=abs((y+.20)%.4-.2)
        rim=box(k,l,.221,.19,.053)
        face=glaze(rim,.096)
        edge=g(rim-.009,.021)
        h=glaze(d,.061)+face*.70+.02*(1-r*r)
        if i==2:
            col=mix('95cfe4','e5fbff',c(.43+.22*A+.16*np.sin(9*y+4*x+2*A)))
            col=mix(col,'488da8',.76*edge)
            garnish=[('salt',115,['fffef5','f5fcff','fcf7ee'],.018),('crumb',54,['4a302c','38211c'],.022)]
        else:
            col=mix('45211c','885141',.48+.08*B+.16*C+.22*D)
            col=mix(col,'190d09',.75*edge)
            garnish=[('crumb',115,['35211c','4c281d','a06d57'],.015),('crumb',46,['7cccac','c9ffda','4c8a68'],.027)]
        gloss=.23;matte=.013
    if i==3:
        d=.893-np.hypot(x,y*1.06)+A*.016+B*.008+.005*C
        p=x*(1+.26*r*r)+.013*A; q=y*(1+.26*r*r)+.013*B
        k=abs(np.cos((p+q)*8.9)*np.cos((p-q)*8.9))
        crust=c((k-.03+.028*B+.02*C)*7)
        h=.56*dome(d)+.039*crust+.007*B+.004*C
        col=mix('ffe8a4','c55609',c(.15+k*.45+.095*A+.13*B+.06*D+.55*r**4))
        col=mix(col,'914311',c((.073-k)*17)*.72)
        col=mix(col,'fff1b5',g(k-.14,.068)*.4)
        matte=.11;gloss=.22;grain=6
        garnish=[('salt',142,['fff6d1','ffd880'],.008)]
    if i==4:
        d=.823-r+.045*A+.013*B+.006*C
        yolk=.404-np.hypot(x-.04,y+.03)+.006*A
        h=.05*dome(d)+.04*glaze(d,.08)+.34*dome(yolk/.43)+(.022*B+.009*C)*g(d,.12)
        col=mix('fff9e1','b44c04',c((.061-d+.021*B+.018*C+.01*D)*21))
        col=mix(col,mix('ffb609','fa6702',.32+y),c(yolk*140))
        gloss=.48;matte=.012
        garnish=[('crumb',42,['4e2c14','96652d'],.009)]
    if i==5:
        d=.314-abs(.567-r)+.01*B+.004*C
        icing=d-.053+.022*A+.018*B
        h=.34*dome(d/.32)+glaze(icing,.024)
        col=mix('d6832b',mix('c2d57b','88a441',.5+.17*A),c(icing*210))
        gloss=.39
        garnish=[('crumb',275,['afc042','5d782b','eaed9e','805432','456228'],.032)]
    if i==6:
        d=.87-r+.007*B+.004*C
        h=.57*dome(d)+.005*B+.002*C+.003*np.sin(r*124+A+C)*r
        col=mix('ffcb52','b64705',.43+.14*A+.12*B+.05*C+.28*y)
        col=mix(col,'ffe2a1',c((r-.74+.03*B)*8)*(.68+.19*np.sin(153*r+3*A+2*B)))
        gloss=.34;matte=.045
        garnish=[('seed',82,['231918','3d2520','211512'],.021)]
    if i in (7,8,9,10,24) and i!=24:
        w,z,rd={7:(.387,.91,.34),8:(.648,.806,.163),9:(.825,.527,.24),10:(.707,.704,.13)}[i]
        d=box(x,y,w,z,rd)+.003*B
        h=glaze(d,rd)+.04*(1-r*r)
        col=mix('fffced','eccfa4' if i!=9 else 'eebea8',.1+.07*B+.12*r)
        if i==7:
            h-=.02*(g(abs(x)-.14,.045))*c(d*8)
            col=mix(col,'efac50',.15*g(abs(x)-.14,.03))
        if i==8:
            h+=.005*B;gloss=.37;matte=.012
            col=mix('fffcf1','faebc6',.3+.15*B)
        if i==9:
            bean=c((n(17)-.87+.08*C)*2.3)
            col=mix(col,'792333',bean*.82);h+=.012*bean
            matte=.035
        if i==10:
            d+=.011*C
            col=mix('fffdfa','dbc29f',.16+.13*C+.18*D)
            matte=.12;grain=6
            garnish=[('flake',1700,['fffcef','fff8e9','eee2cc'],.018)]
    if i in (11,12,19,22,23):
        r=np.hypot(x*(1-.12*y if i==23 else 1),y*(1.04 if i==23 else 1.1))
        d=.858-r+.007*A+.003*B
        h=.69*dome(d)
        pal={11:('fffdf2','f6e4ce'),12:('f4c782','ae6222'),19:('e1c8f6','aa74cd'),22:('fffffd','afacb6'),23:('fff1ed','fa8893')}
        col=mix(*pal[i],.29+.14*A+.1*B+.06*C+.2*D+.23*y)
        matte=.02;gloss=.12
        if i==11:
            col=mix(col,'f4d8a0',.32*g(r-.69,.14))
            garnish=[('flake',55,['fff8ef','fffdf9'],.02)]
        if i==12:
            matte=.09;grain=10;gloss=.04
            garnish=[('crumb',490,['b37027','e5a554','fff0b8'],.012)]
        if i==19:
            col=mix(col,'9354b7',.4*g(np.sin(x*4+y*7+1.6*A),.42))
            garnish=[('crumb',39,['ffe99a','b899d2','754279'],.014)]
        if i==22:
            col=mix(col,'423941',.7*g(np.hypot(x-.16,y+.12),.4))
            garnish=[('seed',27,['282020','180e12'],.02)]
            gloss=.30
        if i==23:
            col=mix(col,'ea283e',.62*g(np.hypot(x*1.1,y-.04),.43))
            garnish=[('leaf',5,['49832f','76a941'],.15),('flake',73,['fffcea'],.012)]
    if i==13:
        d=.866-r+.006*B+.003*C
        pits=c((D-.98)*1.1)
        h=.72*dome(d)-.079*g(r,.133)-.014*pits-.013*np.cos(10*t+.25*A)*g(r,.31)
        col=mix('ffad0b','f85a03',.38+.12*A+.08*B+.16*D+.2*pits)
        gloss=.31;matte=.028;grain=3.5
        garnish=[('leaf',6,['718b29','59641d'],.085)]
    if i==14:
        r=np.hypot(x*1.08,y)
        d=.852-r-.154*g(x,.17)+.017*A
        seed=np.hypot(abs(x)-.117,y+.014)
        h=.12*dome(d)+glaze(d,.056)-.04*g(r,.32)+.03*g(seed,.067)
        col=mix('f9fac6','aaca30',.12+.46*r**3+.04*A+.03*B)
        col=mix(col,'659623',c((.047-d)*125))
        col=mix(col,'ecd38b',g(r,.23)*.7)
        col=mix(col,'532616',c((.06-np.hypot(abs(x)-.117,.61*y))*170))
        gloss=.19
    if i==15:
        d=.91-np.hypot((x+.084*np.sin(5*y)+.15*y*y)/(.53-.18*y*y+.04*y),y)+.026*A+.012*B+.009*C
        s=n(88,14)
        split=.067+.023*A+.015*B-abs(x+.06*np.sin(7*y))-.33*y*y
        h=.48*dome(d)+.009*s+.018*A+.007*B-.038*g(split,.036)
        col=mix('793026','310f0a',.34+.18*A+.17*B+.14*C+.13*D+.14*s)
        col=mix(col,'ef972c',c((s-1.44+.21*B)*1.9)*.77)
        col=mix(col,mix('e97000','ffda48',.54+.14*B+.29*C),c(split*115))
        matte=.11;gloss=.26;grain=6
    if i==16:
        d=.796-np.hypot(x,y*1.1)+.031*B+.009*C
        h=.4*dome(d)+.016*C
        col=mix('fffbe8','eadac4',.27+.2*C+.24*D)
        for j in range(5):
            dx,dy=rot(x+.37-.18*j,y+.055*np.cos(j*1.7),-.14)
            p=.225-np.hypot(dx,dy*(.32+.018*(j-2)**2))
            h=np.where(p>0,.42+glaze(p,.17)+.006*j-.45*dy**2,h)
            col=mix(col,mix('ffca0c','fb7d00',.38-1.9*dx+.076*B),c(p*180))
            d=np.maximum(d,p)
        gloss=.31;matte=.019
        garnish=[('seed',24,['fff0bb','ffefd7'],.019)]
    if i==17:
        d=.862-r+.025*np.cos(13*t)
        h=glaze(d,.184)+.076*(1-r*r)
        col=mix('ffaf0a','f57c16',.44+.34*np.cos(13*t)*r+.13*A)
        for a in range(5):
            dx,dy=rot(x,y,a*1.256)
            p=.143-np.hypot((dx+.02)*.52,dy-.339)
            h+=.34*glaze(p,.141)
            col=mix(col,mix('ffdf55','ff8b0a',.35+.74*dy),c(p*50))
        gloss=.52;matte=.006
    if i==18:
        r=np.hypot(x*(1-.216*y),y*1.04)
        d=.853-r+.127*g(x,.135)*c(-y*3)+.006*A
        grainline=n(145,10)
        h=.77*dome(d)+.003*grainline
        col=mix('45150b','a04411',.55+.13*A+.07*B+.11*grainline)
        col=mix(col,mix('ce974e','89411d',.45+.18*C+.19*D),c((y-.435+.31*x*x+.01*B)*120))
        seam=.036-abs(y+.1+.12*np.cos(4*x)+.017*B)-.072*x*x
        h-=.026*g(seam,.022)
        col=mix(col,'ffb931',c(seam*170))
        gloss=.35;matte=.017
    if i==20:
        r=np.hypot(x,y*1.18);lo=np.hypot(x,(y-.143)*1.18)
        d=.88-np.minimum(r,lo)+.004*B
        h=.33*dome(.89-r)+.07*glaze(d,.06)
        col=mix('92a841','44561e',.5+.2*C+.14*D)
        col=mix(col,'f2bd6c',c((lo-.818)*125))
        col=mix(col,mix('c26a22','ffce75',.25+.12*A+.09*B+.06*C+.42*r**6),c((.88-r)*122))
        matte=.062;gloss=.09
    if i==21:
        d=np.zeros_like(x)-1;h=0*x;col=np.zeros((S,S,3),'f')
        for j in [-3,3,-2,2,-1,1,0]:
            a,b=rot(x-.223*j,y+.117-.038*j*j,.32*j)
            z=.903-np.hypot(a/(.336-.04*abs(j))*(1+.64*b),b/(.584-.101*abs(j)))+.029*B+.009*C
            d=np.maximum(d,z)
            l=np.sin(126*a+8*b*b+.5*B+2*A)
            h=np.maximum(h,(.55-.103*abs(j))*dome(z)+.005*l+.004*C)
            color=mix('ffc14b','92330b',.44+.16*A+.15*B+.1*C+.1*l+.18*np.cos(21*a)+.16*b)
            col=mix(col,mix(color,'ffde86',g(z,.17)*.9),c(z*20))
        gloss=.33;matte=.07
        garnish=[('salt',36,['fff5d1','fffef7'],.014)]
    # soft overhead key light, warm bounce, roughness, and grazing reflection
    dy,dx=np.gradient(cv2.GaussianBlur(h.astype('f'),(0,0),1.15)*S/2)
    dx+=matte*D;dy+=matte*F
    nz=1/np.sqrt(1+dx*dx+dy*dy);nx=-dx*nz;ny=-dy*nz
    diffuse=(-.535*nx-.56*ny+.633*nz)
    half=(-.309*nx-.367*ny+.877*nz)
    fres=(1-nz)**3
    val=(.75+.32*diffuse+.12*nz+.078*fres)
    spec=gloss*(.28*c(half)**6+.54*c(half)**24+.64*c(half)**85)
    spec+=.16*fres+.11*g(nx-.72,.23)*g(ny-.46,.58)+.07*g(nz-.39,.21)
    col=col*val[...,None]+(F*grain+spec*224)[...,None]
    col+=c(ny+nx-.64)[...,None]*[24,12,6]
    al=c(d*S/2)
    img=Image.fromarray(np.uint8(np.clip(col,0,255))).convert('RGBA')
    for mode,num,colors,size in garnish:
        over=Image.new('RGBA',img.size);draw=ImageDraw.Draw(over)
        for j in range(num):
            for _ in range(120):
                a,b=rng.uniform(-1,1,2)
                if mode=='leaf':a=0;b=-.483 if i==23 else 0;break
                if mode=='seed':a*=.4;b*=.36
                if d[int((b+1)*S/2),int((a+1)*S/2)]>size:break
            k=rng.uniform(.41,1.45)*size; ang=rng.uniform(0,6.28)
            if mode=='leaf':
                ang=j*6.28/num
                a+=size*np.cos(ang);b+=size*np.sin(ang);k=size*1.32
            color=rgb(rng.choice(colors))
            pts=[]
            for l in np.linspace(0,6.28,14,endpoint=False):
                f=rng.uniform(.56,1.32) if mode in ('crumb','salt','flake') else 1
                v=k*f*np.cos(l);w=k*f*np.sin(l)*(.37 if mode in ('seed','leaf','flake') else .7)
                if mode=='leaf':w*=abs(np.sin(l))
                pts.append(((1+a+v*np.cos(ang)-w*np.sin(ang))*S/2,(1+b+v*np.sin(ang)+w*np.cos(ang))*S/2))
            def tint(z):return tuple(map(int,np.clip(color*z,0,255)))
            draw.polygon([(u+1,v+2) for u,v in pts],(58,28,7,90))
            draw.polygon(pts,tint(.8));draw.polygon([(u-.6,v-1) for u,v in pts],tint(1))
            draw.polygon([pts[0],pts[3],pts[7]],tint(1.21))
        img=Image.alpha_composite(img,over)
    img.putalpha(Image.fromarray(np.uint8(al*255)))
    img.save(out/f'{i:02}.webp',quality=92)
if __name__=='__main__':
    for i in (map(int,sys.argv[1:]) if len(sys.argv)>1 else range(1,25)):
        render(i)
    sheet=Image.new('RGB',(1200,800),'#e9dac3')
    for i in range(24):
        p=out/f'{i+1:02}.webp'
        if p.exists():
            m=Image.open(p).resize((196,196),Image.Resampling.LANCZOS)
            sheet.paste(m,(i%6*200,i//6*200),m)
    sheet.save(out.parent/'preview'/'food.jpg',quality=94)



