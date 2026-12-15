"""Extract only the surrounding street context from the original OSM response.
Run with the same map.json input as extract.py. No author or changeset fields are copied.
"""
import json,sys
from pathlib import Path
from shapely.geometry import shape,LineString,Polygon,mapping
from shapely import union_all
from shapely.affinity import scale
root=Path(__file__).parent
campus=shape(json.loads((root/'handan.geojson').read_text())['features'][0]['geometry'])
# Approximate 140 m visual buffer outside the campus
buffer=scale(scale(campus,95204,110878,origin=(0,0)).buffer(140),1/95204,1/110878,origin=(0,0))
clip=buffer.difference(campus)
data=json.loads(Path(sys.argv[1]).read_bytes())
nodes={n['id']:(n['lon'],n['lat']) for n in data['elements'] if n['type']=='node'}
features=[]
for f in data['elements']:
    tags=f.get('tags',{})
    if f['type']!='way' or not tags:continue
    p=[nodes[i] for i in f['nodes']]
    if tags.get('highway') in ('residential','unclassified','primary','primary_link','secondary','tertiary','trunk') and tags.get('tunnel')!='yes':
        g=LineString(p).intersection(clip)
        if g.geom_type not in ('MultiLineString','LineString') or g.length<.00003:continue
        kind='street'
    elif tags.get('building') and len(p)>3 and p[0]==p[-1]:
        g=Polygon(p)
        if not g.is_valid or not clip.contains(g.representative_point()) or campus.intersects(g):continue
        kind='background'
    else:continue
    props={k:v for k,v in tags.items() if k in ['building:levels','highway','width']}
    props['layer_id']=kind
    if kind=='street':props['name']=tags.get('name')
    features.append(dict(type='Feature',id='way/'+str(f['id']),geometry=mapping(g),properties=props))
out=dict(type='FeatureCollection',features=features,attribution='© OpenStreetMap contributors',license='https://www.openstreetmap.org/copyright')
(root/'context.geojson').write_text(json.dumps(out,ensure_ascii=False,separators=(',',':'))+'\n')
print(len(features),'context features')
