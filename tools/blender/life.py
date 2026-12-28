# blender -b --factory-startup -P life.py -- kind src.glb outprefix [walk.glb] : simplified skin + key frames of every vertex (x forward, y up, z right), json + png
import bpy,sys,re,json,math,bmesh,numpy as np
from mathutils import Vector,Matrix
A=sys.argv[sys.argv.index('--')+1:];kind,src,out=A[:3]
# height or length in metres, measured axis, triangles near / far, clips
C={'nathan':(1.80,2,3400,420),'eric':(1.76,2,3400,420),'sophia':(1.66,2,3400,420),'carla':(1.63,2,3400,420),'claudia':(1.68,2,3400,420),'cow':(1.42,2,4200,520),'pig':(.72,2,2600,320),'dog':(.62,2,3000,340),'hen':(.42,2,900,150),'rooster':(.5,2,900,150)}[kind]
bpy.ops.wm.read_factory_settings(use_empty=True);bpy.ops.import_scene.gltf(filepath=src);S=bpy.context.scene;S.render.fps=24
for o in list(S.objects):
    if o.name.startswith('Icosphere')or(kind=='dog'and o.name.startswith('Object_18')):bpy.data.objects.remove(o)
ob=max((o for o in S.objects if o.type=='MESH'),key=lambda o:len(o.data.polygons));arm=next((o for o in S.objects if o.type=='ARMATURE'),None);act=arm.animation_data.action if arm and arm.animation_data else None
V=bpy.context.view_layer
def upd():V.update()
clips=[] # (name, [callable that poses frame])
def fr(f):
    def g():S.frame_set(int(f),subframe=f-int(f))
    return g
if kind in('nathan','sophia','eric','carla','claudia'):
    def short(n):return re.sub(r'^rp_\w+?_animated_003_(walking|idling)_','',re.sub(r'_\d+$','',n))
    if kind=='nathan':N=12;clips.append(('walk',[fr(53.6*i/N) for i in range(N)]))
    else:
        if kind=='sophia':clips.append(('idle',[fr(20+i*13.5) for i in range(14)]))
        have=set(S.objects);bpy.ops.import_scene.gltf(filepath=A[3]);sa=next(o for o in S.objects if o not in have and o.type=='ARMATURE')
        SB={short(b.name):b.name for b in sa.data.bones};TB={short(b.name):b.name for b in arm.data.bones};N=16
        N=12;order=[b.name for b in arm.data.bones]          # parents come first
        sr={k:(sa.matrix_world@sa.data.bones[n].matrix_local).to_quaternion() for k,n in SB.items()};tr={k:(arm.matrix_world@arm.data.bones[n].matrix_local).to_quaternion() for k,n in TB.items()}
        # rest poses differ (arms down / arms out): turn each limb bone's rest onto the source's rest direction first
        def rdir(ar,nm,k,Q):
            c=next((x for x in ({'upperarm':'lowerarm','lowerarm':'hand','upperleg':'lowerleg','lowerleg':'foot'}.get(re.sub(r'_[lr]$','',k),''),) if x),None)
            if not c or c+k[-2:] not in Q:return None
            h=lambda n:(ar.matrix_world@ar.data.bones[n].matrix_local).translation
            return (h(Q[c+k[-2:]])-h(nm)).normalized()
        for k in list(tr):
            if k not in SB:continue
            ds,dt=rdir(sa,SB[k],k,SB),rdir(arm,TB[k],k,TB)
            if ds and dt:
                print('OUT rest',k,round(math.degrees(ds.angle(dt)),1));q=dt.rotation_difference(ds);tr[k]=q@tr[k];tw=k[:-2]+'_twist'+k[-2:]
                if tw in tr:tr[tw]=q@tr[tw]
        for sd in('_l','_r'):
            if 'lowerarm'+sd in TB and 'hand'+sd in SB:
                ds,dt=rdir(sa,SB['lowerarm'+sd],'lowerarm'+sd,SB),rdir(arm,TB['lowerarm'+sd],'lowerarm'+sd,TB);tr['hand'+sd]=dt.rotation_difference(ds)@tr['hand'+sd]
        sh=(sa.matrix_world@sa.data.bones[SB['hip']].matrix_local).translation;th=(arm.matrix_world@arm.data.bones[TB['hip']].matrix_local).translation;ratio=th.z/sh.z
        iw=arm.matrix_world.inverted();print('OUT miss',[k for k in SB if k not in TB][:6],'ratio',round(ratio,3))
        def rt(f):
            def g():
                if arm.animation_data:arm.animation_data.action=None
                S.frame_set(int(f),subframe=f-int(f));upd()
                for n in order:
                    k=short(n)
                    if k not in SB or re.search('eye|mouth|jaw|root|end|index|middle|ring|pinky|thumb',k):continue
                    p=arm.pose.bones[n];M=sa.matrix_world@sa.pose.bones[SB[k]].matrix;R=(M.to_quaternion()@sr[k].inverted())@tr[k]
                    loc=(arm.matrix_world@p.matrix).translation
                    if k=='hip':loc=th+(M.translation-sh)*ratio
                    sc=(arm.matrix_world@p.bone.matrix_local).to_scale();p.matrix=iw@Matrix.LocRotScale(loc,R,sc);upd()
            return g
        clips.append(('walk',[rt(53.6*i/N) for i in range(N)]))
elif kind=='pig':clips+=[('walk',[fr(40*i/12) for i in range(12)])]
elif kind in('cow','dog'):
    if act:arm.animation_data.action=act
    B=arm.pose.bones;f2=lambda s:next(b.name for b in B if b.name.startswith(s))
    if kind=='cow':L=[(f2('FrontUpLeg.L'),f2('FrontLowLeg.L'),[f2('FrontFoot.L')],.25,.30,.10),(f2('FrontUpLeg.R'),f2('FrontLowLeg.R'),[f2('FrontFoot.R')],.75,.30,.10),(f2('BackUpLeg.L'),f2('BackLowLeg.L'),[f2('BackFoot.L')],0,.30,.09),(f2('BackUpLeg.R'),f2('BackLowLeg.R'),[f2('BackFoot.R')],.5,.30,.09)]
    else:L=[(f2('FrontUpperLeg.L'),f2('FrontLowerLeg.L'),[f2('IKFrontLeg.L'),f2('FF.L')],.25,.75,.22),(f2('FrontUpperLeg.R'),f2('FrontLowerLeg.R'),[f2('IKFrontLeg.R'),f2('FF.R')],.75,.75,.22),(f2('BackUpperLeg.L'),f2('BackLowerLeg.L'),[f2('IKBackLeg.L'),f2('FFB.L')],0,.75,.2),(f2('BackUpperLeg.R'),f2('BackLowerLeg.R'),[f2('IKBackLeg.R'),f2('FFB.R')],.5,.75,.2)]
    S.frame_set(1);upd();W=arm.matrix_world;iW=W.inverted();rest={b.name:(W@b.matrix).copy() for b in B};body=f2('Body')
    def setw(n,M):B[n].matrix=iW@M;upd()
    def turn(n,p,a,extra=Vector()):setw(n,Matrix.Translation(p+extra)@Matrix.Rotation(a,4,'X')@Matrix.Translation(-p)@(W@B[n].matrix))
    def reset():
        S.frame_set(1);upd()
        for b in B:b.matrix=iW@rest[b.name];upd()
    ang=lambda v:math.atan2(v.z,v.y)
    def walk(t):
        def g():
            if arm.animation_data:arm.animation_data.action=None
            for n in [b.name for b in arm.data.bones]:B[n].matrix=iW@rest[n];upd()
            k=.018 if kind=='cow' else .045;setw(body,Matrix.Translation((0,0,-abs(k)+k*math.cos(4*math.pi*t)))@(W@B[body].matrix))
            for u,l,ft,ph,am,lift in L:
                q=(t+ph)%1;y=-am/1+2*am*q/.62 if q<.62 else am*math.cos(math.pi*(q-.62)/.38);z=0 if q<.62 else lift*math.sin(math.pi*(q-.62)/.38)
                H=(W@B[u].matrix).translation;K0=rest[l].translation;H0=rest[u].translation;F0=rest[ft[0]].translation;F=F0+Vector((0,y*.5,z))
                a=(K0-H0).yz.length;b=(F0-K0).yz.length;d=(F-H).yz.length;d=min(d,(a+b)*.999);s=1 if (K0-H0).yz.cross((F0-H0).yz)>0 else -1
                base=ang(F-H);al=math.acos(max(-1,min(1,(a*a+d*d-b*b)/(2*a*d))));ka=base-s*al;K=H+Vector((0,math.cos(ka)*a,math.sin(ka)*a))
                M=(W@B[u].matrix);setw(u,Matrix.Translation(H)@Matrix.Rotation(ka-ang(K0-H0),4,'X')@Matrix.Translation(-H0)@rest[u])
                setw(l,Matrix.Translation(K+Vector((K0.x-H0.x,0,0))-Vector((K.x-H.x,0,0)))@Matrix.Rotation(ang(F-K)-ang(F0-K0),4,'X')@Matrix.Translation(-K0)@rest[l])
                tip=0 if q<.62 else (.6 if kind=='dog' else .75)*math.sin(math.pi*min(1,(q-.62)/.30))
                for n in ft:setw(n,Matrix.Translation(F)@Matrix.Rotation(-tip,4,'X')@Matrix.Translation(-F0)@rest[n])
            if kind=='cow':n=f2('Neck');turn(n,(W@B[n].matrix).translation,.12+.05*math.sin(4*math.pi*t))
        return g
    def graze(t):
        def g():
            if arm.animation_data:arm.animation_data.action=None
            for n in [b.name for b in arm.data.bones]:B[n].matrix=iW@rest[n];upd()
            n=f2('Shoulders');turn(n,(W@B[n].matrix).translation,.62);n=f2('Neck');turn(n,(W@B[n].matrix).translation,1.0+.04*math.sin(2*math.pi*t));n=f2('Head');turn(n,(W@B[n].matrix).translation,-.15+.07*math.sin(4*math.pi*t))
        return g
    N=12;clips.append(('walk',[walk(i/N) for i in range(N)]))
    if kind=='cow':clips.append(('graze',[graze(i/8) for i in range(8)]))
    def idle(f):
        def g():
            if arm.animation_data:arm.animation_data.action=act
            S.frame_set(int(f));upd()
        return g
    clips.append(('idle',[idle(1+i*(158 if kind=='cow' else 312)/8) for i in range(8)]))
else:clips.append(('stand',[lambda:None]))
me=ob.data
if kind in('hen','rooster'):                       # the file holds a pair: keep one by side
    ob.data.transform(ob.matrix_world);ob.parent=None;ob.matrix_world=Matrix();bm=bmesh.new();bm.from_mesh(me);seen=set();parts=[]
    bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=.01);bm.verts.ensure_lookup_table()
    for v in bm.verts:
        if v in seen:continue
        st=[v];seen.add(v);c=[]
        while st:
            x=st.pop();c.append(x)
            for e in x.link_edges:
                y=e.other_vert(x)
                if y not in seen:seen.add(y);st.append(y)
        parts.append(c)
    X=[sum(v.co.x for v in c)/len(c) for c in parts];mid=(min(X)+max(X))/2;kill=[v for c,x in zip(parts,X) for v in c if (x<mid)==(kind!='hen')];bmesh.ops.delete(bm,geom=kill,context='VERTS');bm.to_mesh(me);bm.free()
bm=bmesh.new();bm.from_mesh(me);sz=max(v.co.length for v in bm.verts);bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=sz*2e-5);bm.to_mesh(me);bm.free()
for p in me.polygons:p.use_smooth=True
def tris(m):return sum(len(p.vertices)-2 for p in m.polygons)
def deci(o,n):
    m=o.modifiers.new('d','DECIMATE');m.ratio=min(1,n/tris(o.data));V.objects.active=o
    while o.modifiers[0].name!='d':bpy.ops.object.modifier_move_up(modifier='d')
    if o.data.shape_keys:o.shape_key_clear()
    bpy.ops.object.modifier_apply(modifier='d')
bpy.ops.object.select_all(action='DESELECT');ob.select_set(True);deci(ob,C[2]);far=ob.copy();far.data=ob.data.copy();S.collection.objects.link(far);far.name='far';bpy.ops.object.select_all(action='DESELECT');far.select_set(True);deci(far,C[3])
R={};sc=None
for nm,o in(('near',ob),('far',far)):
    me=o.data;me.calc_loop_triangles();uv=me.uv_layers[0].data;D={};src_v=[];U=[];I=[]
    for t in me.loop_triangles:
        for l,v in zip(t.loops,t.vertices):
            u=uv[l].uv;k=(v,round(u.x*2048),round(u.y*2048))
            if k not in D:D[k]=len(src_v);src_v.append(v);U+=[round(u.x%1 if not 0<=u.x<=1 else u.x,5),round(u.y%1 if not 0<=u.y<=1 else u.y,5)]
            I.append(D[k])
    R[nm]={'v':src_v,'u':U,'i':I,'f':[]}
info=[];nf=0
for cn,fs in clips:
    info.append([cn,nf,len(fs)]);nf+=len(fs)
    for g in fs:
        g();upd();dg=bpy.context.evaluated_depsgraph_get()
        for nm,o in(('near',ob),('far',far)):
            e=o.evaluated_get(dg);m=e.to_mesh();M=e.matrix_world;n3=M.to_3x3().inverted().transposed();P=np.array([M@v.co for v in m.vertices]);N_=np.array([(n3@v.normal).normalized() for v in m.vertices])
            if sc is None:lo,hi=P.min(0),P.max(0);sc=C[0]/(hi[2]-lo[2]);cx=(lo[0]+hi[0])/2;cy=(lo[1]+hi[1])/2;z0=lo[2]
            s=-1 if kind=='pig' else 1
            if kind in('hen','rooster'):h=-1 if kind=='hen' else 1;f=lambda a:np.stack([h*a[:,0],a[:,2],-h*a[:,1]],1)
            else:f=lambda a:np.stack([-s*a[:,1],a[:,2],-s*a[:,0]],1)
            Q=(P-np.array([cx,cy,z0]))*sc;ix=R[nm]['v'];R[nm]['f'].append([np.round(f(Q)[ix],4).tolist(),np.round(f(N_)[ix],2).tolist()]);e.to_mesh_clear()
# people walk in place: take the forward drift out
im=None
for n in ob.material_slots[0].material.node_tree.nodes:
    if n.type=='BSDF_PRINCIPLED'and n.inputs['Base Color'].is_linked:
        q=n.inputs['Base Color'].links[0].from_node
        while q.type!='TEX_IMAGE':q=next(i for i in q.inputs if i.is_linked).links[0].from_node
        im=q.image
im=im.copy();im.scale(1024,1024);im.file_format='PNG';im.filepath_raw=out+'.png';im.save()
json.dump({'clips':info,'near':R['near'],'far':R['far']},open(out+'.json','w'));print('OUT',kind,len(R['near']['i'])//3,len(R['near']['v']),len(R['far']['i'])//3,len(R['far']['v']),info,'z',[round(min(p[1] for p in f[0]),2) for f in R['near']['f']][:30:3],'x',[round(sum(p[0] for p in f[0])/len(f[0]),2) for f in R['near']['f']][:30:3])
