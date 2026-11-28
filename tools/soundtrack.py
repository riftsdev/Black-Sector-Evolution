"""Renderiza o tema original Doca Fria e quatro chamadas de rádio com FFmpeg."""
import subprocess
from pathlib import Path
import numpy as np
from scipy.signal import butter,sosfilt
dest=Path(__file__).resolve().parents[1]/'assets'/'audio'
sr=22050
beat=.48
t=np.arange(round(sr*beat*32))/sr
y=np.zeros_like(t)
def note(start, beats, hz, gain, pad=False):
    part=np.arange(round(sr*beats*beat))/sr
    env=np.minimum(part/(.22 if pad else .012),1)*np.exp(-part/(beats*beat*.46))*np.minimum((beats*beat-part)/.12,1)
    wave=np.sin(2*np.pi*hz*part)+.24*np.sin(2*np.pi*hz*2.002*part)
    i=round(start*beat*sr);n=min(len(part),len(y)-i);y[i:i+n]+=wave[:n]*env[:n]*gain
for bar,root in enumerate([73.416,58.27,65.406,55.0]):
    for interval in [1,1.498,2.378]:note(bar*8,7.8,root*interval,.065,True)
    for j in [0,1.5,3,4.5,6,7]:note(bar*8+j,.8,root/2,.19)
    for j,v in enumerate([2,2.378,2.997,2.67]):note(bar*8+j*2+.5,1.7,root*v,.071)
def encode(name,data):
    subprocess.run(['ffmpeg','-loglevel','error','-y','-f','f32le','-ar',str(sr),'-ac','1','-i','pipe:0','-b:a','64k',str(dest/(name+'.mp3'))],input=data.astype('<f4').tobytes(),check=True)
encode('doca-fria',y)
rng=np.random.default_rng(151)
t=np.arange(sr*6)/sr
wind=sosfilt(butter(2,380,fs=sr,output='sos'),rng.normal(size=len(t)))
encode('vento',wind*.14*(.72+.2*np.sin(t*np.pi/3))+.009*np.sin(2*np.pi*55*t))
for name,msg in [('entrada','Squad online.'),('zona','Sector secured.'),('fim','Mission complete.')]:
    subprocess.run(['ffmpeg','-loglevel','error','-y','-f','lavfi','-i',f'flite=text={msg}:voice=slt','-af','highpass=f=480,lowpass=f=2600,acompressor=threshold=0.08:ratio=6','-b:a','48k',str(dest/(name+'.mp3'))],check=True)
