"""Joins the four portrait scenes of Ricky's ride (keep1 to keep4 in film-scenes.js) into one 1080 x 1920 video with a title and a closing line.
   Film the scenes first: node tools/film.js keep1, and so on. Then: python3 tools/ricky-keepsake.py out.mp4   (needs Pillow and ffmpeg)"""
import subprocess,sys,os
from PIL import Image,ImageDraw,ImageFont
root=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../blog/img/rickys-ride/')
F='/usr/share/fonts/truetype/google-fonts/ofl/dmsans/DMSans[opsz,wght].ttf'
def font(size,w):
    f=ImageFont.truetype(F,size)
    f.set_variation_by_axes([14,w]);return f
def card(name,rows):
    im=Image.new('RGBA',(1080,1920));d=ImageDraw.Draw(im)
    for y,text,size,w,c in rows:
        d.text((540,y),text,font=font(size,w),fill=c,anchor='mm')
    im.save(name)
card('/tmp/k_a.png',[(1430,"Ricky's ride",150,800,'#ffffff'),(1550,'Fremantle, Western Australia',52,500,'#c3ea2c')])
card('/tmp/k_b.png',[(1430,'See you out there',112,800,'#ffffff'),(1540,'freoport.com/#rickys-coast-ride',50,500,'#c3ea2c')])
S=[('k1',7),('k2',7),('k3',6),('k4',9)];X=.5
cmd=['ffmpeg','-v','error','-y']
for n,_ in S:cmd+=['-i',root+n+'.mp4']
for n in 'ab':cmd+=['-loop','1','-framerate','30','-t','9','-i','/tmp/k_'+n+'.png']
total=sum(s for _,s in S)-X*3
f="[4]format=rgba,fade=in:st=0.4:d=0.6:alpha=1,fade=out:st=3.6:d=0.6:alpha=1[a];[0][a]overlay=0:0:eof_action=pass[v0];[5]format=rgba,fade=in:st=4.2:d=0.8:alpha=1[b];[3][b]overlay=0:0:eof_action=pass,fade=out:st=8.3:d=0.7[v3];"
at=S[0][1]-X;f+=f"[v0][1]xfade=duration={X}:offset={at}[x1];";at+=S[1][1]-X
f+=f"[x1][2]xfade=duration={X}:offset={at}[x2];";at+=S[2][1]-X
f+=f"[x2][v3]xfade=duration={X}:offset={at},format=yuv420p[v]"
subprocess.run(cmd+['-filter_complex',f,'-map','[v]','-r','30','-c:v','libx264','-preset','medium','-crf','19','-movflags','+faststart',sys.argv[1]],check=True)
print(sys.argv[1],total,'s')
