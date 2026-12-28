# blender -b --factory-startup -P leaves.py -- plant.gltf outprefix size n : pictures of leafy pieces cut out of a scanned plant
import bpy,sys,math,numpy as np
from mathutils import Vector
A=sys.argv[sys.argv.index('--')+1:];src,out,size,n=A[0],A[1],float(A[2]),int(A[3])
bpy.ops.wm.read_factory_settings(use_empty=True);bpy.ops.import_scene.gltf(filepath=src);S=bpy.context.scene
ob=max((o for o in S.objects if o.type=='MESH'),key=lambda o:len(o.data.polygons))
for o in list(S.objects):
    if o is not ob:bpy.data.objects.remove(o)
me=ob.data;me.transform(ob.matrix_world);ob.parent=None;ob.matrix_world.identity();nv=len(me.vertices);P=np.empty(nv*3,np.float32);me.vertices.foreach_get('co',P);P=P.reshape(-1,3)
np_=len(me.polygons);mi=np.empty(np_,np.int32);me.polygons.foreach_get('material_index',mi);ls=np.empty(np_,np.int32);me.polygons.foreach_get('loop_start',ls);lt=np.empty(np_,np.int32);me.polygons.foreach_get('loop_total',lt);lv=np.empty(len(me.loops),np.int32);me.loops.foreach_get('vertex_index',lv)
leafy=[bool(__import__('re').search('leaves|branch|twig',m.name)) for m in me.materials];ok=np.array(leafy)[mi];ls,lt,mi=ls[ok],lt[ok],mi[ok];np_=len(ls)
C=P[lv[ls]];lo,hi=C.min(0),C.max(0);print('OUT',src.split('/')[-1],'size',(hi-lo).round(2).tolist(),'faces',np_,[m.name for m in me.materials],'dense')
rng=np.random.default_rng(3);S.render.engine='BLENDER_EEVEE_NEXT';S.eevee.taa_render_samples=16;S.render.film_transparent=True;S.view_settings.view_transform='Standard';S.render.resolution_x=S.render.resolution_y=512;S.render.image_settings.file_format='PNG';S.render.image_settings.color_mode='RGBA'
w=bpy.data.worlds.new('w');S.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(1,1,1,1);w.node_tree.nodes['Background'].inputs[1].default_value=.75
l=bpy.data.lights.new('s','SUN');l.energy=2.2;l.angle=.6;q=bpy.data.objects.new('s',l);q.rotation_euler=(.5,.35,0);S.collection.objects.link(q)
for m in me.materials:
    b=next((x for x in m.node_tree.nodes if x.type=='BSDF_PRINCIPLED'),None)
    if b:
        for k in('Roughness','Normal','Metallic'):
            for L in list(b.inputs[k].links):m.node_tree.links.remove(L)
        b.inputs['Roughness'].default_value=1;b.inputs['Metallic'].default_value=0;b.inputs['Specular IOR Level'].default_value=.1
cam=bpy.data.cameras.new('c');co=bpy.data.objects.new('c',cam);S.collection.objects.link(co);S.camera=co;cam.type='ORTHO';cam.ortho_scale=size
c0=(lo+hi)/2;R=size*.47
uv=me.uv_layers[0];U=np.empty(len(me.loops)*2,np.float32);uv.data.foreach_get('uv',U);U=U.reshape(-1,2)
for k in range(n):
    # a spot near the crown surface with a good amount of leaves around it
    best=None
    for t in range(14):
        p=C[rng.integers(np_)]
        if p[2]<lo[2]+(hi[2]-lo[2])*.3:continue
        out_=(p-c0);d=np.linalg.norm(out_*[1,1,.8]);cnt=(np.linalg.norm(C-p,axis=1)<R*.8).sum();sc=cnt
        if best is None or sc>best[0]:best=(sc,p)
    p=best[1];D=(p-c0)/np.linalg.norm(p-c0)
    r=np.linalg.norm((C-p)-np.outer((C-p)@D,D),axis=1);a=np.arctan2(C[:,2]-p[2],C[:,0]-p[0]);dep=(C-p)@D;h=rng.random(np_//6+1)[np.arange(np_)//6]
    keep=np.where((r<R*(.80+.16*np.sin(a*5+k))+(h-.5)*size*.03)&(abs(dep)<R*.55))[0]
    tri=[lv[ls[f]:ls[f]+lt[f]] for f in keep];ids=np.unique(np.concatenate(tri));mp=np.zeros(nv,np.int32);mp[ids]=np.arange(len(ids))
    m2=bpy.data.meshes.new('p');m2.from_pydata(P[ids].tolist(),[],[mp[t].tolist() for t in tri]);u2=m2.uv_layers.new(name='u');u2.data.foreach_set('uv',np.concatenate([U[ls[f]:ls[f]+lt[f]] for f in keep]).ravel())
    for m in me.materials:m2.materials.append(m)
    m2.polygons.foreach_set('material_index',mi[keep]);o2=bpy.data.objects.new('p',m2);S.collection.objects.link(o2);ob.hide_render=True
    v=Vector((D[0],D[1],D[2]*.35)).normalized();co.location=Vector(p.tolist())+v*20;co.rotation_euler=(-v).to_track_quat('-Z','Y').to_euler();S.render.filepath=out+'%d.png'%k;bpy.ops.render.render(write_still=True);bpy.data.objects.remove(o2)
