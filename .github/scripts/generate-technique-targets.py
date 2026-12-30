"""Render original, transparent equipment illustrations at 4x guide resolution.

The lesson uses a 320x256 stage. These 90x256 inserts share the athlete's
floor line (y=233); the striking face is about x=72. No boxer frames change.
"""
from pathlib import Path
from PIL import Image, ImageDraw
import numpy as np

S = 4
W, H = 90, 256
OUT = Path(__file__).resolve().parents[2] / "dist/assets/technique-targets"
OUT.mkdir(parents=True, exist_ok=True)

def points(coords):
    return [(round(x*S), round(y*S)) for x,y in coords]

def path(start, *segments):
    out=[start]
    for seg in segments:
        if len(seg)==2:
            out.append(seg)
        else:
            a=out[-1]; b=seg[:2]; c=seg[2:4]; d=seg[4:]
            for i in range(1,25):
                t=i/24; q=1-t
                out.append(tuple(q**3*a[k]+3*q*q*t*b[k]+3*q*t*t*c[k]+t**3*d[k] for k in range(2)))
    return out

def mask(poly):
    m=Image.new("L",(W*S,H*S)); ImageDraw.Draw(m).polygon(points(poly),fill=255)
    return m

def ellipse_mask(box):
    m=Image.new("L",(W*S,H*S)); ImageDraw.Draw(m).ellipse(tuple(round(v*S) for v in box),fill=255)
    return m

def shading(im, m, stops, lo=0, hi=90, vertical=0.08):
    # Cylindrical or sculpted light distribution, with low-contrast material texture.
    x=np.arange(W*S)/S
    y=np.arange(H*S)/S
    q=np.clip((x-lo)/(hi-lo),0,1)
    rgb=np.stack([np.interp(q,[v[0] for v in stops],[v[1][i] for v in stops]) for i in range(3)],axis=1)
    light=(1-vertical*(y/H))[:,None,None]
    texture=(np.sin(x[None,:]*17+y[:,None]*13)+np.sin(x[None,:]*29-y[:,None]*11))*0.55
    arr=np.clip(rgb[None,:,:]*light+texture[:,:,None],0,255).astype("uint8")
    layer=Image.fromarray(arr,"RGB").convert("RGBA"); layer.putalpha(m)
    im.alpha_composite(layer)
def line(im, coords, color, width=1):
    ImageDraw.Draw(im).line(points(coords),fill=color,width=max(1,round(width*S)),joint="curve")
def ellipse(im, box, fill, outline=None, width=1):
    ImageDraw.Draw(im).ellipse(tuple(round(v*S) for v in box),fill=fill,outline=outline,width=max(1,round(width*S)))
def shadow(im):
    for r in range(14,0,-1):
        ellipse(im,(45-r*2.9,232-r*.32,45+r*2.9,232+r*.32),(0,0,0,round((15-r)*2.5)))
def base(im):
    shadow(im)
    shape=path((9,199),(9,190,81,190,81,199),(86,211,87,225,83,228),(74,236,16,236,7,228),(3,225,4,209,9,199))
    shading(im,mask(shape),[(0,(21,22,24)),(.24,(70,72,76)),(.42,(53,55,59)),(.79,(30,32,35)),(1,(13,14,16))],5,86)
    shading(im,ellipse_mask((9,189,81,207)),[(0,(34,35,38)),(.33,(68,70,73)),(1,(29,30,33))],9,81)
    line(im,[(8,225),(18,229),(45,231),(72,229),(82,225)],(108,111,116,90),.6)
    shading(im,mask([(32,168),(58,168),(62,198),(28,198)]),[(0,(29,30,32)),(.35,(70,73,76)),(1,(23,24,26))],28,62)

def pad(im, top, bottom, stops, hanging=False):
    x1,x2=18,72
    silhouette=path((x1,top+8),(x1,top-4,x2,top-4,x2,top+8),(x2,bottom-8),(x2,bottom+3,x1,bottom+3,x1,bottom-8),(x1,top+8))
    shading(im,mask(silhouette),stops,x1,x2,.035)
    ellipse(im,(x1+.5,top-1,x2-.5,top+13),(47,49,53) if hanging else (43,45,48),(94,96,99,190),.6)
    # Reinforced vinyl seams and soft reflected edge.
    for y in (top+15,bottom-12):
        line(im,[(19,y),(28,y+2),(45,y+3),(63,y+2),(71,y)],(18,19,21,230),1.1)
        line(im,[(20,y+1),(36,y+3),(54,y+3),(70,y+1)],(117,120,124,120),.45)
    line(im,[(22,top+17),(22,bottom-13)],(103,107,112,115),.65)
    line(im,[(69,top+17),(69,bottom-13)],(10,11,13,160),.8)
    if hanging:
        for x in (22,68):
            line(im,[(45,1),(x,top+5)],(14,15,17),2.6)
            line(im,[(45,1),(x,top+5)],(130,133,139),.8)
        for x in (22,68):
            ellipse(im,(x-2,top+2,x+2,top+7),(155,156,158),(30,31,32),.8)

def save(im,name):
    im.save(OUT/(name+"-v1.webp"),"WEBP",quality=94,method=6)
dark=[(0,(26,28,31)),(.16,(68,72,77)),(.4,(83,86,91)),(.62,(47,50,54)),(1,(17,18,20))]
# Hanging bag: suspension chains and long training surface.
im=Image.new("RGBA",(W*S,H*S))
shadow(im); pad(im,28,207,dark,True)
save(im,"hanging")
# Tall, wide freestanding XXL-style bag with weighted base.
im=Image.new("RGBA",(W*S,H*S))
base(im); pad(im,18,185,[(0,(30,31,33)),(.19,(88,91,95)),(.45,(66,69,74)),(.7,(42,44,48)),(1,(17,18,20))])
save(im,"floor")
# BOB-style molded torso. Two silhouettes so hooks and overhead camera notes
# never imply that a side-on target is a frontal one.
skin=[(0,(88,54,36)),(.16,(145,91,64)),(.38,(198,140,101)),(.58,(178,119,82)),(.82,(128,78,54)),(1,(85,50,33))]
for front in (False,True):
    im=Image.new("RGBA",(W*S,H*S)); base(im)
    if front:
        torso=path((35,48),(33,65,24,67,13,72),(3,78,4,102,12,112),(18,121,20,132,22,146),(23,160,21,175,27,181),(34,187,57,187,63,181),(69,175,67,160,68,146),(70,132,74,121,79,112),(86,101,86,79,77,73),(65,66,56,62,55,48),(35,48))
        head=path((45,13),(31,12,27,25,29,37),(24,35,24,49,30,52),(33,67,57,67,60,52),(66,49,65,35,61,37),(63,25,59,12,45,13))
    else:
        torso=path((38,50),(38,65,28,67,21,74),(8,86,11,109,20,124),(27,138,24,160,30,180),(38,188,59,185,63,179),(67,161,64,146,67,133),(74,116,78,98,70,82),(65,71,53,65,54,50),(38,50))
        head=path((43,13),(29,13,27,24,29,39),(30,48,36,52,38,58),(45,62,57,61,60,54),(64,53,64,50,62,47),(63,46,66,47,65,43),(63,39,65,38,69,38),(74,37,69,32,66,30),(66,20,57,13,43,13))
    shading(im,mask(torso),skin,12,79,.13)
    shading(im,mask(head),skin,27,73,.02)
    if front:
        for x in (35,55):
            line(im,[(x-5,34),(x+5,34)],(83,49,33,205),1.2)
            line(im,[(x-3,38),(x+3,38)],(80,51,37,185),.7)
        line(im,[(45,39),(43,48),(47,48)],(121,76,51,175),.7)
        line(im,[(40,55),(50,55)],(97,57,39,200),.7)
        line(im,[(19,79),(31,87),(43,87),(45,75),(47,87),(59,87),(71,79)],(113,68,44,165),1)
        line(im,[(45,87),(45,160)],(105,64,43,135),.8)
        for y in (115,138,156): line(im,[(33,y),(43,y+2),(47,y+2),(57,y)],(113,68,45,140),.8)
    else:
        ellipse(im,(39,34,47,44),(142,87,59),(103,61,42),.7)
        line(im,[(58,33),(64,34)],(80,49,33,210),1)
        line(im,[(59,37),(64,37)],(79,49,35,200),.7)
        line(im,[(61,48),(64,48)],(102,62,42,210),.8)
        line(im,[(47,62),(46,73),(58,80),(66,81)],(113,68,44,140),1)
        line(im,[(26,82),(22,96),(27,111),(39,115)],(116,68,45,160),1.1)
        line(im,[(55,89),(66,91),(69,101)],(219,151,103,125),1)
        for y in (125,144,161): line(im,[(51,y),(62,y-1),(66,y-3)],(112,70,48,145),.8)
    save(im,"bob-front" if front else "bob")
