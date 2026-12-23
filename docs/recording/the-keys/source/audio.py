import numpy as np
from scipy import signal
from scipy.io.wavfile import write
rng=np.random.default_rng(42)
R=48000
buf=np.zeros((8*R,2))
def add(at,w,pan=0):
 n=int(at*R);l=min(len(w),8*R-n)
 buf[n:n+l]+=w[:l,None]*np.sqrt([1-pan,1+pan])
def time(d):return np.arange(int(d*R))/R
def fade(t,attack,dec):return np.minimum(t/attack,1)*np.exp(-t/dec)
def noise(t,f,l=3):
 return signal.sosfilt(signal.butter(l,f,fs=R,btype='bandpass',output='sos'),rng.normal(size=t.size))
def sin(x):return np.sin(2*np.pi*x)
t=time(8)
add(0,noise(t,[130,740])*.043)
for a,v in [(.49,1),(.545,.44),(.686,.28),(.738,.11)]:
 t=time(.8)
 add(a,v*(.32*noise(t,[240,6700])*fade(t,.0009,.022)+.25*sin(190*t)*fade(t,.001,.031)),.08)
 for i,f in enumerate([2142,3027,4092,5581,7794]):
  add(a+i*.002,v*.08*sin(t*f)*fade(t,.0006,.17/(1+i*.36)),rng.uniform(-.45,.45))
for a,f,d,pan in [(0,146.83,2,0),(.86,440,1.3,-.3),(1.2,659.26,1.06,.3),(1.58,587.33,1.5,0),(2.12,98,1.7,-.1),(2.12,246.94,1.2,.25),(2.35,369.99,1,-.28),(2.65,493.88,1.35,.2),(3.46,110,1.7,0),(3.47,329.63,1.32,-.3),(3.78,440,1.04,.2),(4.13,554.36,1.3,.15),(5,123.47,1.3,0),(5,369.99,1.1,-.2),(5.38,493.88,1.16,.22),(5.77,659.26,1,-.25),(6.37,146.83,1.3,0),(6.37,293.66,1.65,.24),(6.4,440,1.58,-.32),(6.48,587.33,1.6,.18)]:
 t=time(5)
 w=(.135 if f<200 else .071)*sum((sin(f*h*t)+.47*sin((f*h+.82)*t))*np.exp(-t*h/d)/h**2 for h in range(1,6))*np.minimum(t/.014,1)
 for dt,k in [(0,1),(.17,.18),(.37,.105),(.57,.06)]:add(a+dt,k*w,pan if not dt else -pan)
for a in [3.39,3.456]:
 t=time(.2);add(a,.25*noise(t,[430,4000])*fade(t,.001,.019),.4)
t=time(.56);add(3.57,(.18*sin(190*t+2*sin(12*t))+.17*noise(t,[420,1710]))*(.7+.3*sin(13*t))*np.sin(np.pi*t/.56)**.5,.18)
t=time(4)
phase=29*t+14*(1-np.exp(-5*t))+3*np.log1p(np.exp((t-1.6)*7))
add(4,(sum(.106*sin(phase*i)/i**1.18 for i in [1,2,3,4,6,9,13])+.12*noise(t,[40,340]))*np.minimum(t/.12,1)*np.clip(1.95-t*.61,.18,1),.1)
t=time(1.8);add(4.98,noise(t,[80,1150])*.25*np.sin(t*np.pi/1.8)**2)
t=time(8);buf=buf+buf[::-1]*0
buf*=np.clip((8-t)/.52,0,1)[:,None]
write('keys.wav',R,(np.tanh(buf*1.98)*30500).astype('int16'))
