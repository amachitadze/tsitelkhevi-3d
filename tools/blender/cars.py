# blender -b --factory-startup -P cars.py -- kind src.glb outprefix : one car -> joined, simplified, one 1024 px texture (magenta = paint), json
import bpy,sys,re,json,math,bmesh,numpy as np
from mathutils import Vector,Matrix
kind,src,out=sys.argv[sys.argv.index('--')+1:][:3]
CFG={ # length, body object word, flip, paint materials, materials dropped, near tris
'prius':(4.48,None,0,'Color','Interior|Badge|guong|Glass0031',15000),'sprinter':(5.91,None,1,'','Interrieur',8500),'suvx':(4.67,None,1,'^Body','Interior|Shadow',7600),
'hatch':(4.05,'Hatchback',1,'Body','',7000),'sedan':(4.62,'Sedan',0,'Body','',7000),'minivan':(4.95,'minivan',1,'Body','',7000),'wagon':(4.65,'Wagon',0,'Body','',7000),'suv':(4.95,'SUV',0,'','',7000),'compact':(3.7,'Compact',0,'Body','',6500)}
LEN,word,flip,paint,drop,NEAR=CFG[kind]
bpy.ops.wm.read_factory_settings(use_empty=True);bpy.ops.import_scene.gltf(filepath=src);S=bpy.context.scene
ob=[o for o in S.objects if o.type=='MESH'and not o.name.startswith('Icosphere')and len(o.data.polygons)>0]
def cen(o):
    P=[o.matrix_world@Vector(c) for c in o.bound_box];return sum(P,Vector())/8
if word:
    body=[o for o in ob if o.name.lower().startswith(word.lower())];allb=[o for o in ob if 'body' in o.name.lower()and'_Body' in o.name and not o.name.startswith('Whee')];mine=cen(next(o for o in body if '_Body' in o.name))
    keep=body+[o for o in ob if o.name.startswith('Whee')and min(allb,key=lambda b:(cen(b)-cen(o)).length) in body];ob=keep
for o in list(S.objects):
    if o.type=='MESH'and o not in ob:bpy.data.objects.remove(o)
for o in ob:
    m=o.matrix_world.copy();o.parent=None;o.data=o.data.copy();o.data.transform(m);o.matrix_world=Matrix()
    if m.determinant()<0:o.data.flip_normals()
    if o.animation_data:o.animation_data_clear()
    n=o.data.uv_layers
    if n:n[0].name='uv0'
    while len(n)>1:n.remove(n[-1])
for o in ob:
    if o.name.startswith('Whee'):
        for s in o.material_slots:s.material=s.material.copy();s.material.name='Whee'+s.material.name
bpy.ops.object.select_all(action='DESELECT')
for o in ob:o.select_set(True)
bpy.context.view_layer.objects.active=ob[0];bpy.ops.object.join();o=bpy.context.object;me=o.data
MN=[s.material.name if s.material else '' for s in o.material_slots]
bm=bmesh.new();bm.from_mesh(me);F=[f for f in bm.faces if drop and re.search(drop,MN[f.material_index])];bmesh.ops.delete(bm,geom=F,context='FACES');bm.to_mesh(me);bm.free()
# lay the car along x: principal horizontal direction, wheels at y=0
P=np.array([v.co for v in me.vertices]);q=P[:,:2]-P[:,:2].mean(0);w,V=np.linalg.eigh(q.T@q);d=V[:,1];a=math.atan2(d[1],d[0]);W=lambda t:np.ptp(q@np.array([-math.sin(t),math.cos(t)]));a=min([a+i*.002 for i in range(-80,81)],key=W);me.transform(Matrix.Rotation(-a,4,'Z'));P=np.array([v.co for v in me.vertices]);lo,hi=P.min(0),P.max(0);k=LEN/(hi[0]-lo[0]);me.transform(Matrix.Scale(k,4)@Matrix.Translation((-(lo[0]+hi[0])/2,-(lo[1]+hi[1])/2,-lo[2])))
if flip:me.transform(Matrix.Rotation(math.pi,4,'Z'))
# paint -> magenta in the source pictures
def imgof(m):
    if not m or not m.use_nodes:return None,None,None
    b=next((x for x in m.node_tree.nodes if x.type=='BSDF_PRINCIPLED'),None)
    if not b:return None,None,None
    i=b.inputs['Base Color']
    if not i.is_linked:return b,None,list(i.default_value)
    n=i.links[0].from_node
    while n.type!='TEX_IMAGE'and any(x.is_linked for x in n.inputs):n=next(x for x in n.inputs if x.is_linked).links[0].from_node
    return b,(n.image if n.type=='TEX_IMAGE' else None),None
GL=re.compile('Glass|Vitre|Windows');cls=[]
for s in o.material_slots:
    m=s.material;b,im,col=imgof(m);n=m.name if m else '';g=1 if re.search('^(Glass|Vitre|Windows)',n) else 2 if re.search('Optics|ead_?light|ight|Phare|Blinker|Brake|Reverse',n) else 0;cls.append(g)
    A=None
    if im and im.size[0]:
        A=np.array(im.pixels[:],dtype=np.float32).reshape(im.size[1],im.size[0],-1)[:,:,:3].copy()
        if kind=='suvx'and n=='Texture':H=A.shape[0];A[int(H*.29):int(H*.36),int(H*.83):]=.8
        if paint and re.search(paint,n)and not n.startswith('Whee'):
            mx=A.max(2);sat=(mx-A.min(2))/np.maximum(mx,1e-3);hs=sat>.3 if kind!='suv' else (sat<.15)&(abs(mx-np.median(mx[(mx>.09)&(mx<.3)]))<.035)
            hs&=mx>.09;dom=np.percentile(mx[hs],60);L=np.clip(.77*mx/dom,0,1);A[hs]=np.stack([L,L*0,L],2)[hs]
    elif col and paint and re.search(paint,n):A=np.zeros((4,4,3),np.float32);A[:]=(.77,0,.77)
    elif col:A=np.zeros((4,4,3),np.float32);A[:]=[c**(1/2.2) for c in col[:3]]
    else:A=np.full((4,4,3),.1,np.float32)
    if g==1:A=np.full((4,4,3),.03,np.float32)
    ni=bpy.data.images.new('E',A.shape[1],A.shape[0]);ni.pixels=np.concatenate([A,np.ones(A.shape[:2]+(1,),np.float32)],2).ravel()
    m=bpy.data.materials.new(n+'_e');m.use_nodes=True;t=m.node_tree;t.nodes.clear();ti=t.nodes.new('ShaderNodeTexImage');ti.image=ni;uv=t.nodes.new('ShaderNodeUVMap');uv.uv_map='uv0';e=t.nodes.new('ShaderNodeEmission');ou=t.nodes.new('ShaderNodeOutputMaterial');t.links.new(uv.outputs[0],ti.inputs[0]);t.links.new(ti.outputs[0],e.inputs[0]);t.links.new(e.outputs[0],ou.inputs[0]);s.material=m
WH=re.compile('Whee|Rims|^material$');wm=[bool(re.search('Whee|Rims|^material',n)) for n in MN]
# wheels of the suvx share a texture: find them by place
bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.mesh.remove_doubles(threshold=.0004);bpy.ops.object.mode_set(mode='OBJECT')
def tris(m):return sum(len(p.vertices)-2 for p in m.polygons)
def deci(ob,n):
    r=n/tris(ob.data)
    if r<1:
        z=ob.modifiers.new('d','DECIMATE');z.ratio=r;bpy.context.view_layer.objects.active=ob;bpy.ops.object.modifier_apply(modifier='d')
def export(ob,tile):
    me=ob.data;me.calc_loop_triangles();uv=me.uv_layers[tile].data;cn=me.corner_normals;D={};R={'p':[],'n':[],'u':[],'g':[],'i':[]};wc=[]
    for t in me.loop_triangles:
        ix=[]
        for li,vi in zip(t.loops,t.vertices):
            c=me.vertices[vi].co;n=cn[li].vector;u=uv[li].uv;g=cls[t.material_index];w=1 if wm[t.material_index] else 0
            if g==2:g=2 if c.x>0 else 3
            key=(vi,round(u.x*4096),round(u.y*4096),round(n.x*20),round(n.y*20),round(n.z*20),g+w*8)
            if key not in D:D[key]=len(R['g']);R['p']+=[round(c.x,4),round(c.z,4),round(-c.y,4)];R['n']+=[round(n.x,3),round(n.z,3),round(-n.y,3)];R['u']+=[round(u.x,5),round(u.y,5)];R['g'].append(g+w*8)
            ix.append(D[key])
        R['i']+=ix
    return R
(kind=='prius' and (bpy.ops.object.mode_set(mode='EDIT'),bpy.ops.mesh.select_all(action='SELECT'),bpy.ops.mesh.remove_doubles(threshold=.004),bpy.ops.object.mode_set(mode='OBJECT')));deci(o,NEAR);bpy.ops.object.shade_smooth_by_angle(angle=math.radians(38));z=o.modifiers.new('w','WEIGHTED_NORMAL');z.keep_sharp=True;z.weight=90
for z in list(o.modifiers):bpy.ops.object.modifier_apply(modifier=z.name)
me=o.data;me.uv_layers.new(name='at');me.uv_layers.active=me.uv_layers['at'];bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.uv.smart_project(angle_limit=math.radians(60),island_margin=.0025);bpy.ops.object.mode_set(mode='OBJECT')
im=bpy.data.images.new('B',1024,1024);S.render.engine='CYCLES';S.cycles.samples=4;S.cycles.device='CPU'
for s in o.material_slots:
    t=s.material.node_tree;n=t.nodes.new('ShaderNodeTexImage');n.image=im;t.nodes.active=n
bpy.ops.object.bake(type='EMIT',margin=6,use_clear=True);im.file_format='PNG';im.filepath_raw=out+'.png';im.save()
N=export(o,'at')
if kind=='prius':
    bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.mesh.remove_doubles(threshold=.006);bpy.ops.object.mode_set(mode='OBJECT')
deci(o,2000 if kind=='prius' else 1200);bpy.ops.object.shade_smooth_by_angle(angle=math.radians(45))
for z in list(o.modifiers):bpy.ops.object.modifier_apply(modifier=z.name)
X=export(o,'at');json.dump({'near':N,'far':X},open(out+'.json','w'));print('OUT',kind,len(N['i'])//3,len(N['g']),len(X['i'])//3,len(X['g']),'size',[round(v,2) for v in o.dimensions],MN[:4])
