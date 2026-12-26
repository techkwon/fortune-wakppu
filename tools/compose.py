# 포춘 왁뿌 배경음악. 직접 지은 곡이고, 악기 소리도 모두 여기서 계산해 만든다(남의 곡, 음원, 샘플 없음).
# 쓰는 법: python3 compose.py <mp3를 둘 폴더>   바꿀 곳: HOOK(노래), CHORD(화음), 아래 play()(10초 판의 짜임)
import sys, subprocess, numpy as np
from scipy.signal import fftconvolve, butter, sosfilt
SR=44100; BPM=144; B=60/BPM; BAR=4*B      # 144박이면 여섯 마디가 꼭 10초
N={'C':0,'C#':1,'D':2,'D#':3,'E':4,'F':5,'F#':6,'G':7,'G#':8,'A':9,'A#':10,'B':11}
hz=lambda n,k=0:440*2**((N[n[:-1]]+12*int(n[-1])-57+k)/12)
rng=np.random.default_rng(2027)
def bp(x,lo,hi,o=2):
    return sosfilt(butter(o,[lo/(SR/2),min(.98,hi/(SR/2))],'band',output='sos'),x)
def lpf(x,f,o=2): return sosfilt(butter(o,f/(SR/2),'low',output='sos'),x)
def hpf(x,f,o=2): return sosfilt(butter(o,f/(SR/2),'high',output='sos'),x)
def t_(d): return np.arange(int(d*SR))/SR
def env(t,a,d): return np.minimum(1,t/a)*np.exp(-t/d)
class Mix:
    def __init__(s,sec,loop=False): s.n=int(sec*SR); s.loop=loop; s.dry=np.zeros((2,s.n+SR*3)); s.wet=np.zeros(s.n+SR*3); s.duck=np.ones(s.n+SR*3)
    def put(s,x,at,g=1,pan=0,wet=.12):
        i=int(at*SR); j=min(s.dry.shape[1],i+len(x)); x=x[:j-i]*g; l,r=np.cos((pan+1)*np.pi/4),np.sin((pan+1)*np.pi/4); s.dry[0,i:j]+=x*l*1.41; s.dry[1,i:j]+=x*r*1.41; s.wet[i:j]+=x*wet
    def out(s):
        t=t_(1.1); ir=[hpf(rng.standard_normal(len(t))*np.exp(-t/.22),300) for _ in (0,1)]; y=s.dry+np.array([fftconvolve(s.wet,k/np.sqrt((k**2).sum()))[:s.dry.shape[1]] for k in ir])
        if s.loop: tail=y[:,s.n:]; y=y[:,:s.n].copy(); y[:,:min(s.n,tail.shape[1])]+=tail[:,:s.n]
        else: y=y[:,:s.n+int(.35*SR)]; k=int(.3*SR); y[:,-k:]*=np.linspace(1,0,k)
        y=np.tanh(y*1.1); return y
# ---- 악기 ----
def kick(p=1): t=t_(.22); f=52+130*np.exp(-t/.018); return np.sin(2*np.pi*np.cumsum(f)/SR)*env(t,.001,.075)*p+.25*bp(rng.standard_normal(len(t)),1500,6000)*np.exp(-t/.004)
def clap(): t=t_(.2); e=sum(np.where(t>=d,np.exp(-(t-d)/.006),0) for d in(0,.011,.021))*.5+np.where(t>=.027,np.exp(-(t-.027)/.05),0); return bp(rng.standard_normal(len(t)),900,5200)*e*1.5
def snare(): t=t_(.14); return bp(rng.standard_normal(len(t)),1200,8000)*np.exp(-t/.035)*1.2+np.sin(2*np.pi*210*t)*np.exp(-t/.03)*.5
def hat(d=.025): t=t_(d*6); return hpf(rng.standard_normal(len(t)),7000)*np.exp(-t/d)*.8
def deong(): t=t_(.4); f=88+40*np.exp(-t/.03); return np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t/.13)+.35*np.sin(2*np.pi*3.1*np.cumsum(f)/SR)*np.exp(-t/.04)      # 장구 '덩'
def deok(): t=t_(.12); return np.sin(2*np.pi*(620+260*np.exp(-t/.01))*t)*np.exp(-t/.02)+bp(rng.standard_normal(len(t)),1800,6000)*np.exp(-t/.012)       # 장구 '덕'
def kkwaeng(d=.07): t=t_(.5); return sum(g*np.sin(2*np.pi*f*t+f) for f,g in((742,.8),(1190,1),(1873,.8),(2530,.5),(3410,.35)))*np.exp(-t/d)*np.minimum(1,t/.001)*.35   # 꽹과리
def bass(f,d): t=t_(d*.92); x=sum(np.sin(2*np.pi*f*k*t)/k for k in range(1,9)); return lpf(x,900)*np.minimum(1,t/.004)*np.minimum(1,(d*.92-t)/.02)*np.exp(-t/.35)*.55
def stab(fs,d=.13):
    t=t_(d*2.4); x=sum(((f*k*t+p)%1*2-1) for f in fs for k,p in((1.003,.1),(.997,.6))); return lpf(hpf(x,260),3200)*np.minimum(1,t/.003)*np.exp(-t/(d*.55))*.16
def pong(f,d,prev=None,vib=1): # 뽕짝 신시: 앞 음에서 미끄러져 올라와 떤다
    t=t_(d*.97); g=(prev or f*2**(-1/12)); fr=f*(g/f)**np.exp(-t/.014)*(1+.009*vib*np.sin(2*np.pi*6.2*t)*np.clip((t-.12)/.12,0,1)); p=np.cumsum(fr)/SR; x=np.sign(np.sin(2*np.pi*p))*.5+(p%1*2-1)*.45; return lpf(x,3800)*np.minimum(1,t/.004)*np.minimum(1,(d*.97-t)/.012)*(.55+.45*np.exp(-t/.12))*.42
def marimba(f,d,*_): t=t_(max(.35,d)); return (np.sin(2*np.pi*f*t)*np.exp(-t/.16)+.5*np.sin(2*np.pi*f*3.93*t)*np.exp(-t/.03)+.3*np.sin(2*np.pi*f*9.2*t)*np.exp(-t/.008))*np.minimum(1,t/.001)*.8
def whistle(f,d,prev=None,*_): t=t_(d*.97); g=prev or f*.94; fr=f*(g/f)**np.exp(-t/.02)*(1+.011*np.sin(2*np.pi*5.6*t)*np.clip((t-.08)/.1,0,1)); p=2*np.pi*np.cumsum(fr)/SR; return (np.sin(p)+.16*np.sin(2*p)+.05*bp(rng.standard_normal(len(t)),2000,7000))*np.minimum(1,t/.018)*np.minimum(1,(d*.97-t)/.03)*.6
def chip(f,d,*_): t=t_(d*.9); p=f*t%1; return (np.where(p<.25,1,-1)+.25)*np.minimum(1,t/.002)*np.exp(-t/.22)*np.minimum(1,(d*.9-t)/.008)*.34
def bell(f,d,*_): t=t_(1.1); return (np.sin(2*np.pi*f*t+1.6*np.sin(2*np.pi*f*3.01*t)*np.exp(-t/.12)))*np.exp(-t/.32)*np.minimum(1,t/.001)*.45
# ---- 노래: 여덟 칸이 한 마디. '-'는 이어서, '.'은 쉼. 첫 마디는 "왁뿌 왁뿌 포춘 왁뿌"로 따라 부르는 가락 ----
HOOK="""E4 A4 E4 A4 B4 C5 A4 -|. C5 B4 A4 E5 - - -|D5 F5 D5 F5 E5 D5 C5 -|. B4 C5 D5 B4 - G#4 -
E4 A4 E4 A4 B4 C5 A4 -|. C5 D5 E5 F5 - E5 D5|E5 - D5 C5 B4 - G#4 B4|A4 - . A4 A4 . A4 .
C5 - A4 C5 F5 - E5 D5|D5 - B4 D5 G5 - F5 E5|E5 - C5 E5 A5 - G5 E5|A5 . G5 E5 D5 C5 A4 -
D5 F5 . D5 F5 . D5 -|C5 E5 . C5 E5 . C5 -|B4 D5 . B4 D5 . G#4 -|B4 C5 D5 E5 F5 E5 D5 B4""".replace('\n','|').split('|')
CHORD='Am Am Dm E7 Am F E7 Am F G C Am Dm Am E7 E7'.split()
TR={'Am':('A2','E2','A3 C4 E4'),'Dm':('D3','A2','A3 D4 F4'),'E7':('E2','B2','G#3 D4 E4'),'F':('F2','C3','A3 C4 F4'),'G':('G2','D3','B3 D4 G4'),'C':('C3','G2','G3 C4 E4')}
def sing(m,bar,line,voice,g=1,k=0,pan=0,wet=.18):
    c=line.split(); prev=None; i=0
    while i<8:
        if c[i] in '.-': i+=1; prev=None if c[i-1]=='.' else prev; continue
        j=i+1
        while j<8 and c[j]=='-': j+=1
        f=hz(c[i],k); m.put(voice(f,(j-i)*B/2,prev),(bar*4+i*.5)*B,g,pan,wet); prev=f; i=j
def band(m,bar,ch,k=0,g=1,bas=1,off=1,busy=0):
    a,b,tri=TR[ch]
    for q in range(4): m.put(bass(hz(a if q%2==0 else b,k),B*.5 if not busy else B*.42),(bar*4+q)*B,.62*g*bas,0,.02); busy and m.put(bass(hz(a,k+12),B*.4),(bar*4+q+.5)*B,.42*g*bas,0,.02)
    for q in range(4): m.put(stab([hz(n,k) for n in tri.split()]),(bar*4+q+.5)*B,.62*g*off,.12,.1)
def drums(m,bar,g=1,kk=1,cl=1,hh=1,jang=1):
    for q in range(4):
        kk and m.put(kick(),(bar*4+q)*B,.85*g,0,0)
        cl and q%2 and m.put(clap(),(bar*4+q)*B,.42*g,0,.14)
        hh and m.put(hat(),(bar*4+q+.5)*B,.22*g,-.3,.02)
    if jang: # 장구: 덩 . 덕 덕 | 쿵 덕 . 덕
        for p,s in((0,deong),(1.5,deok),(1.75,deok),(2,deong),(2.75,deok),(3.5,deok)): m.put(s(),(bar*4+p)*B,.3*g if s is deok else .34*g,.35 if s is deok else -.2,.08)
def lobby():
    m=Mix(16*BAR,True)
    for b in range(16):
        ch=CHORD[b]; band(m,b,ch,0,.9); drums(m,b,.8,cl=b>=4,hh=1,jang=1); v=pong if b%8<4 or b>=12 else marimba
        sing(m,b,HOOK[b],pong,.5 if b<8 else .36); sing(m,b,HOOK[b],marimba,.42,12,.25,.25)
        if b%8==7:
            for i,p in enumerate((3,3.25,3.5,3.75)): m.put(snare(),(b*4+p)*B,.2+.06*i,0,.1)
        if b%4==0: m.put(kkwaeng(.16),b*BAR,.3,-.4,.2)
        if b>=8:
            for q in range(8): n=TR[ch][2].split()[q%3]; m.put(chip(hz(n,12),B*.25),(b*4+q*.5+.25)*B,.13,-.5,.2)
    return m.out()
def play(voice,k,extra):
    """10초 판. 1~3마디 신나게, 4마디 한 겹 더, 5마디 몰아치기, 6마디 숨 멎기 직전까지 오르기"""
    m=Mix(6*BAR); L=[HOOK[0],HOOK[2],HOOK[3],HOOK[4],'A4 C5 A4 C5 B4 D5 B4 D5','C5 E5 C5 E5 D5 F5 E5 G#5']; C='Am Dm E7 Am F E7'.split()
    for b in range(6):
        ch=C[b]; band(m,b,ch,k,1,busy=b>=3); drums(m,b,1,cl=b<4,jang=b<5); sing(m,b,L[b],voice,.62,k); sing(m,b,L[b],marimba if voice is not marimba else bell,.3,k+12,.25,.25)
        if b>=3:
            tri=TR[ch][2].split()+['A4' if ch!='E7' else 'B4']
            for q in range(16): m.put(chip(hz(tri[[0,1,2,3,2,1,2,3][q%8]],k+12),B*.25),(b*4+q*.25)*B,.16+.02*(b-3),(-1)**q*.4,.12)
        if extra=='metal' or b in(0,3):
            for p in((0,1.5,2.5) if extra=='metal' else (0,)): m.put(kkwaeng(.06 if p else .2),(b*4+p)*B,.26,-.35,.15)
    for q in range(8): m.put(clap(),(16+q*.5)*B,.26+.02*q,0,.1)
    for q in range(16): m.put(snare(),(20+q*.25)*B*1.0,.2+.022*q,0,.08); q%2==0 and m.put(kick(.8),(20+q*.25)*B,.6,0,0)
    d=8*B; t=t_(d); u=t/d; noise=rng.standard_normal(len(t)); r=np.zeros(len(t)); S=24
    for i in range(S): a,b_=i*len(t)//S,(i+1)*len(t)//S; r[a:b_]=bp(noise,500*2**(i/S*3.2),900*2**(i/S*3.6),1)[a:b_]
    m.put(r*u**1.6,16*B,.5,0,.1); f=hz('A4',k)*2**(u*1); m.put(np.sin(2*np.pi*np.cumsum(f)/SR*1+2*np.sin(2*np.pi*(5+9*u)*t)*.25)*u**2*.5,16*B,.3,0,.2)
    y=m.out(); n=int(10*SR); c=int(.03*SR); y[:,n-c:n]*=np.linspace(1,0,c); return y[:,:n]
def read():
    """점괘 읽는 동안: 낮은 북과 신비한 방울"""
    m=Mix(4*BAR,True)
    for b in range(4):
        for p in(0,.75,1.5,2,2.75,3.5): m.put(deong() if p in(0,2) else deok(),(b*4+p)*B,.42 if p in(0,2) else .2,0,.2)
        for q,n in enumerate(('A4 C5 E5 G#5 B5 G#5 E5 C5','D5 F5 A5 C6 B5 A5 F5 D5','G#4 B4 D5 F5 G#5 F5 D5 B4','A4 E5 B5 C6 E6 C6 B5 E5')[b].split()): m.put(bell(hz(n),B),(b*4+q*.5)*B,.34,(-1)**q*.45,.4)
        m.put(bass(hz(('A2','D3','E2','A2')[b]),BAR*.95),b*BAR,.6,0,.05); m.put(hat(.05),(b*4+3)*B,.14,.3,.1)
    return m.out()
def save(y,name,sec,loop):
    if loop: y=np.concatenate([y,y[:,:int(1.0*SR)]],1)
    r=np.sqrt((y**2).mean()); y=y*(10**(-16/20)/r); y=np.tanh(y*.95)*.97; pk=abs(y).max(); y=y*min(1,.95/pk)
    p=subprocess.run(['ffmpeg','-y','-loglevel','error','-f','f32le','-ar',str(SR),'-ac','2','-i','-','-c:a','libmp3lame','-b:a','96k',f'{OUT}/{name}.mp3'],input=y.T.astype('<f4').tobytes()); assert p.returncode==0
    print(name,f'{y.shape[1]/SR:.2f}s peak {abs(y).max():.2f} rms {20*np.log10(np.sqrt((y**2).mean())):.1f}dB')
if __name__=='__main__':
    OUT=sys.argv[1]; from concurrent.futures import ProcessPoolExecutor as P
    J=[(lobby,(),'lobby',1),(play,(pong,0,''),'play-first',0),(play,(marimba,0,''),'play-fruit',0),(play,(whistle,3,''),'play-animal',0),(play,(chip,-2,'metal'),'play-thing',0),(read,(),'read',1)]
    with P(4) as ex: R=[ex.submit(f,*a) for f,a,_,_ in J]; [save(r.result(),n,0,l) for r,(_,_,n,l) in zip(R,J)]
