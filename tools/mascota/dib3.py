from dib import G, D, d, flor
D.clear()
EYE='#4a2c3a'
def p(dd,f='none',s=None,w=1.5,x=''): return f'<path d="{dd}" fill="{f}"'+(f' stroke="{s}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round"' if s else '')+f' {x}/>'
def c(x,y,r,f,x_=''): return f'<circle cx="{x}" cy="{y}" r="{r}" fill="{f}" {x_}/>'
def e(x,y,rx,ry,f,x_=''): return f'<ellipse cx="{x}" cy="{y}" rx="{rx}" ry="{ry}" fill="{f}" {x_}/>'
def cara(x,y,s=1,feliz=False):  # ojitos brillantes, mofletes y boquita: la receta kawaii
    o=''
    for dx in (-7,7):
        X=x+dx*s
        o+= p(f'M{X-2.6*s} {y+s}q{2.6*s} {-3.6*s} {5.2*s} 0',s=EYE,w=1.7*s) if feliz else e(X,y,2.5*s,3*s,EYE)+c(X-.8*s,y-1.1*s,1*s,'#fff')
    o+=''.join(e(x+dx*s,y+4.2*s,3.2*s,2*s,'#ff8fab','opacity=".75"') for dx in (-12,12))
    return o+p(f'M{x-3*s} {y+3.6*s}q{1.5*s} {2.4*s} {3*s} 0q{1.5*s} {2.4*s} {3*s} 0',s=EYE,w=1.3*s)
def brillo(x,y,s=1,f='#fff'): return p(f'M{x} {y-5*s}q{s} {4*s} {5*s} {5*s}q{-4*s} {s} {-5*s} {5*s}q{-s} {-4*s} {-5*s} {-5*s}q{4*s} {-s} {5*s} {-5*s}z',f)
ROSA,ROSA2,CREMA,MENTA,CIELO,LILA,AMA,MARRON='#ffb7ce','#f58fb0','#fff3e4','#b8ecd7','#bfe3ff','#d9c6ff','#ffe08a','#c9936a'
def diadema(col): return p('M8 54C14 34 50 34 56 54',s=col,w=6)

g='Ropa kawaii'
d(g,'Orejas de conejito', e(20,24,8,21,CREMA,'transform="rotate(-12 20 24)" stroke="#e0c8b8"')+e(46,26,8,20,CREMA,'transform="rotate(24 46 26)" stroke="#e0c8b8"')+e(20,25,4,15,ROSA,'transform="rotate(-12 20 25)"')+e(46,27,4,14,ROSA,'transform="rotate(24 46 27)"')+diadema(ROSA2)+flor(18,45,.5,ROSA))
d(g,'Gorro de osito', c(14,22,9,MARRON)+c(50,22,9,MARRON)+c(14,22,4.5,ROSA)+c(50,22,4.5,ROSA)+p('M6 54C6 26 18 16 32 16s26 10 26 38q-26-9-52 0z',MARRON)+cara(32,33,1.1))
d(g,'Gorro fresita', p('M7 48C7 24 18 16 32 16s25 8 25 32q-25 10-50 0z','#ff6f86')+''.join(e(x,y,1.5,2.2,'#fff3b0') for x,y in ((17,34),(25,25),(39,25),(47,34),(22,43),(43,43),(32,22)))+p('M32 18L20 10l10 1-2-9 7 7 5-6 0 8 10 0z','#7fcf8a')+cara(32,35,1))
d(g,'Pollito en la cabeza', e(32,52,27,7,'#d9b27a')+p('M8 52q24 10 48 0M12 49l40 6M14 56l36-6',s='#b58a50')+c(32,32,18,'#ffe066')+p('M30 14q0-7 5-8M34 14q3-5 7-4',s='#f2b72e',w=2.5)+cara(32,30,1)+p('M29 36l3 4 3-4z','#ff9f40')+e(15,36,5,8,'#f7cf3d','transform="rotate(30 15 36)"')+e(49,36,5,8,'#f7cf3d','transform="rotate(-30 49 36)"'))
d(g,'Nube con arcoíris', ''.join(p(f'M{8+i*4} 44a{24-i*4} {24-i*4} 0 01{48-i*8} 0',s=col,w=4) for i,col in enumerate(('#ff9aa8','#ffd07a','#a8e6a0','#9fd4ff')))+''.join(c(x,y,r,'#fff') for x,y,r in ((12,46,9),(20,49,8),(52,46,9),(44,49,8),(28,50,7),(36,50,7)))+cara(32,49,.55,True)+brillo(10,18,.8,AMA)+brillo(55,22,.6,AMA))
d(g,'Cuerno de unicornio', p('M32 2l9 36H23z','#ffe9a8','#e5b84e')+p('M28 28l11-4M26 34l13-5M29 20l8-3M31 13l4-1',s='#e5b84e')+diadema(LILA)+p('M14 40l-3-18 14 12zM50 40l3-18-14 12z',CREMA,'#e0c8b8')+flor(20,44,.55,ROSA)+flor(32,41,.6,LILA)+flor(44,44,.55,CIELO))
d(g,'Corona de flores', p('M4 36q28 24 56 0',s='#7fbf6a',w=4)+''.join(e(x,y,5,2.5,'#9fd68a',f'transform="rotate({a} {x} {y})"') for x,y,a in ((10,44,40),(22,52,15),(43,52,-15),(54,44,-40)))+flor(8,35,.55,LILA)+flor(18,44,.65,ROSA)+flor(32,48,.8,CREMA)+flor(46,44,.65,ROSA)+flor(56,35,.55,CIELO))
d(g,'Gorro de dormir', p('M6 48C10 22 26 10 40 12c14 3 18 14 18 30l-9-9c1 7-1 12 0 17z',LILA)+p('M6 46q22-8 44 4v9q-22-12-44-4z','#fff')+c(56,46,7,'#fff')+p('M26 20a8 8 0 108 12 10 10 0 01-8-12z',AMA)+brillo(42,26,.8,AMA)+brillo(17,34,.5,'#fff'))
d(g,'Capucha de tiburón', p('M32 2c6 4 9 10 10 16H26c2-7 3-12 6-16z','#7ea9cc')+p('M5 58C2 30 14 14 32 14s30 16 27 44l-10-3c2-17-5-25-17-25s-19 8-17 25z','#8fbbdd')+''.join(p(f'M{x} {y}l3 8 4-7z','#fff') for x,y in ((17,35),(24,31),(32,30),(40,32)))+c(14,34,3,EYE)+c(50,34,3,EYE)+c(13,33,1,'#fff')+c(49,33,1,'#fff')+e(11,42,4,2.5,ROSA)+e(53,42,4,2.5,ROSA))
d(g,'Capucha de dino', ''.join(p(f'M{x} {y}l5-11 6 9z',AMA) for x,y in ((14,22),(27,15),(41,19)))+p('M5 58C2 30 14 14 32 14s30 16 27 44l-10-3c2-17-5-25-17-25s-19 8-17 25z','#8fd6a4')+cara(32,22,.9)+c(14,45,3,'#6bbd85')+c(50,46,2.5,'#6bbd85'))
d(g,'Gorro onigiri', p('M32 8c6 0 10 5 18 22s9 24 2 27q-20 7-40 0c-7-3-6-10 2-27S26 8 32 8z','#fffaf0','#d9c7a3')+p('M22 44h20l3 17q-13 3-26 0z','#2f5844')+cara(32,32,1.1,True))
d(g,'Gorro flan', p('M12 56l8-34q12-6 24 0l8 34q-20 8-40 0z','#ffdf7e')+p('M20 22q12-8 24 0l3 12q-4 6-6 0-3 8-8 1-3 7-8 0-4 6-8-1z','#b5651d')+c(32,12,7,'#ff5c74')+p('M32 6q2-5 7-5',s='#5fa86a',w=2)+cara(32,43,1))
d(g,'Antenas de abejita', diadema('#4a3a2a')+p('M22 40Q18 20 12 14M42 40q4-20 10-26',s='#4a3a2a',w=3)+c(12,13,9,AMA)+c(52,13,9,AMA)+p('M5 11h15M6 17h13M45 11h15M46 17h13',s='#4a3a2a',w=2.5)+brillo(32,24,.8,CIELO))
d(g,'Gorra de hélice', p('M32 18V8',s='#888',w=2.5)+e(22,8,10,4,ROSA2)+e(42,8,10,4,CIELO)+c(32,8,3,AMA)+p('M10 46C10 26 22 18 32 18s22 8 22 28z',CIELO)+p('M32 18c-8 6-11 18-11 28h22c0-10-3-22-11-28z',AMA)+p('M8 46q24-8 48 0 2 9-24 9T8 46z',ROSA2))
d(g,'Lazo gigante', p('M30 30C20 8 2 10 3 28s17 20 27 8zM34 30c10-22 28-20 27-2S44 48 34 36z',ROSA,'#e77fa3')+p('M28 38L16 58l10-3 4 7 4-22zM36 38l12 20-10-3-4 7-4-22z',ROSA2)+c(32,33,9,ROSA2)+''.join(c(x,y,2,'#fff') for x,y in ((10,22),(17,32),(54,22),(47,32),(14,42),(50,42)))+brillo(32,33,.7))
d(g,'Gafas corazón', ''.join(p(f'M{x} 48C{x-18} 36 {x-18} 18 {x-7} 18q5 0 7 6 2-6 7-6c11 0 11 18-7 30z',ROSA,'#ff5c8a',3.5) for x in (17,47))+p('M27 26q5-5 10 0',s='#ff5c8a',w=3.5)+p('M7 27q2-5 7-4M37 27q2-5 7-4',s='#fff',w=2.5))
def estrella(x,y,R): 
    import math
    return p('M'+'L'.join(f'{x+(R if i%2==0 else R*.52)*math.sin(i*math.pi/5):.1f} {y-(R if i%2==0 else R*.52)*math.cos(i*math.pi/5):.1f}' for i in range(10))+'z','#ffe9a0','#f2a93b',3)
d(g,'Gafas estrella', estrella(16,34,15)+estrella(48,34,15)+p('M26 32q6-4 12 0',s='#f2a93b',w=3)+brillo(11,29,.7)+brillo(43,29,.7))
d(g,'Cuello marinero', p('M4 14l28 38 28-38-12-4-16 22-16-22z','#fff','#9db8d8')+p('M9 15l23 31 23-31',s='#5b86c4',w=2.5)+p('M24 42l8-6 8 6-4 4 6 14-10-8-10 8 6-14z',ROSA2)+c(32,43,4,'#ff6f86'))
d(g,'Pinzas de gatito', ''.join(f'<g transform="translate({x} {y}) rotate({a})">'+e(0,5,10,8,col)+''.join(c(X,Y,4,col) for X,Y in ((-9,-5),(-3,-9),(4,-9),(10,-5)))+e(0,6,5,4,'#fff')+''.join(c(X,Y,1.8,'#fff') for X,Y in ((-9,-5),(-3,-9),(4,-9),(10,-5)))+'</g>' for x,y,a,col in ((19,27,-18,ROSA2),(45,41,20,LILA)))+brillo(48,15,1,AMA)+brillo(15,50,.8,AMA))

g='Habitación kawaii'
d(g,'Lámpara luna', c(32,32,26,'#fff0b8','opacity=".25"')+p('M40 6C20 6 8 18 8 34s14 25 28 24c8-1 14-5 18-11-24 4-34-26-14-41z','#ffe58a','#f2bf45')+cara(24,36,.8,True)+brillo(50,18,1,AMA)+brillo(54,34,.6,'#fff'))
d(g,'Lámpara nube', p('M32 2v8',s='#cdbb99')+''.join(c(x,y,r,'#fff') for x,y,r in ((20,28,12),(34,20,15),(46,28,12),(32,32,13),(12,34,8),(54,34,8)))+cara(32,28,1)+''.join(p(f'M{x} {y}q-4 6 0 8t0-8z','#9fd4ff') for x,y in ((16,46),(28,50),(40,46),(50,50))))
d(g,'Batido de burbujas', p('M38 2L34 22',s=ROSA2,w=5)+p('M14 20h36l-5 38q-13 5-26 0z','#f6d9b8','#c99a6a')+p('M15 30h34',s='#fff',w=3,x='opacity=".6"')+''.join(c(x,y,3.4,'#5a3524') for x,y in ((23,54),(31,56),(39,54),(27,49),(35,49)))+e(32,20,20,5,'#fff','stroke="#e0c8b8"')+cara(32,38,1))
d(g,'Peluche conejito', e(23,16,6,16,CREMA,'stroke="#e0c8b8"')+e(41,16,6,16,CREMA,'stroke="#e0c8b8"')+e(23,17,3,11,ROSA)+e(41,17,3,11,ROSA)+e(32,50,17,13,CREMA,'stroke="#e0c8b8"')+e(32,34,21,17,CREMA,'stroke="#e0c8b8"')+cara(32,34,1.2)+p('M32 48l-9-5v10zM32 48l9-5v10z',ROSA2)+c(32,48,3,'#e0688f'))
d(g,'Cama de shiba', e(32,48,30,13,ROSA2)+e(32,45,24,9,ROSA)+e(33,40,21,13,'#f0a85a')+c(47,34,7,'#f0a85a')+c(47,34,3.5,CREMA)+e(24,34,15,13,'#f0a85a')+p('M10 28l1-14 11 8zM38 28l-1-14-11 8z','#f0a85a')+e(24,40,10,7,CREMA)+cara(24,33,.9,True)+p('M44 16h6l-6 7h6M53 8h5l-5 5h5',s=LILA,w=2))
d(g,'Gato en su torre', p('M14 58h36',s=MARRON,w=6)+p('M32 58V36',s='#e8d3b0',w=11)+p('M28 40l8 4M28 46l8 4M28 52l8 4',s=MARRON)+e(32,36,22,5,LILA)+e(32,25,15,11,'#fff3e4','stroke="#e0c8b8"')+p('M20 20l-1-14 11 8zM44 20l1-14-11 8z','#f6b26b')+cara(32,24,.85)+p('M46 32q12 2 8-12',s='#f6b26b',w=5))
d(g,'Taburete seta', p('M23 36h18l3 22q-12 5-24 0z',CREMA,'#e0c8b8')+p('M4 36C6 16 18 8 32 8s26 8 28 28q-28 9-56 0z','#ff7d8e')+''.join(e(x,y,r,r*.8,'#fff') for x,y,r in ((18,24,5),(34,16,4),(47,27,5),(30,31,3)))+cara(32,47,.8))
d(g,'Cactus feliz', p('M26 44V16q0-10 8-10t8 10v28z','#8fd6a4')+p('M26 32h-6q-6 0-6-8v-4M42 28h5q5 0 5-7v-3',s='#8fd6a4',w=8)+cara(34,24,.7)+flor(34,6,.45,ROSA)+p('M18 42h32l-4 18H22z','#f0a07a')+p('M16 40h36v6H16z','#d9805a')+cara(34,51,.7,True))
d(g,'Cojín pez', p('M46 32l16-16v32z',CIELO)+e(28,32,25,19,'#9fd4ff')+p('M32 15q10 17 0 34M40 18q8 14 0 28',s='#fff',w=2,x='opacity=".6"')+cara(20,30,1.1)+p('M26 48q8 8 14-2',s='#7bbce8',w=5))
d(g,'Guirnalda de estrellas', p('M2 10q30 22 60 0',s='#cdbb99',w=1.5)+''.join(p(f'M{x} {y}v6',s='#cdbb99')+estrella(x,y+14,9).replace('stroke-width="3"','stroke-width="1.5"')+cara(x,y+14,.32) for x,y in ((12,16),(32,22),(52,16))))
d(g,'Tostada dormilona', p('M10 24C4 10 20 6 32 8s28 2 22 16q-1 22-2 34H12z','#e8a85a')+p('M14 25c-4-10 8-13 18-11s22 1 18 11l-2 29H16z','#fff1c8')+p('M24 20h16l-3 9H27z','#ffd84d')+cara(32,40,1.2,True))
d(g,'Maceta ranita', e(32,22,19,15,'#9be08e')+c(19,11,8,'#9be08e')+c(45,11,8,'#9be08e')+cara(32,22,1.1)+p('M10 36h44l-7 24H17z',AMA)+p('M8 33h48v7H8z','#f2bf45')+p('M20 47q12 8 24 0',s='#fff',w=2.5))
