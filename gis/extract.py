"""Python 3.10+ and Shapely 2.1. Use an OSM map.json extract or fetch a new one."""
import sys, json
from pathlib import Path
from urllib.request import Request, urlopen
from datetime import datetime, timezone
from shapely import (LineString, Polygon, Point, get_parts, polygonize, union_all,
                     make_valid, orient_polygons, set_precision)
from shapely.geometry import mapping
from shapely.affinity import scale

ROOT = Path(__file__).parent
URL = 'https://api.openstreetmap.org/api/0.6/map.json?bbox=121.489,31.289,121.513,31.311'
if len(sys.argv) > 1:
    src = Path(sys.argv[1])
    data = json.loads(src.read_bytes())
    date = datetime.fromtimestamp(src.stat().st_mtime, timezone.utc)
else:
    with urlopen(Request(URL,headers={'User-Agent':'FudanWorld-local-map-preparation/1.0'}),timeout=90) as r:
        data = json.load(r)
    date = datetime.now(timezone.utc)
items = data['elements']
points = {e['id']:(e['lon'],e['lat']) for e in items if e['type']=='node'}
ways = {e['id']:e for e in items if e['type']=='way'}
relations = {e['id']:e for e in items if e['type']=='relation'}
def line(way):
    return LineString([points[n] for n in way['nodes']])
def polygon(rel):
    def rings(role):
        parts = [line(ways[m['ref']]) for m in rel['members'] if m['type']=='way' and (m['role'] or 'outer')==role]
        faces = list(get_parts(polygonize(parts)))
        if parts and not faces:
            raise ValueError('No closed rings for '+str(rel['id']))
        return union_all(faces)
    return make_valid(rings('outer').difference(rings('inner')))
campus = polygon(relations[3936746])
def parts(g,kind):
    for p in get_parts(g):
        if p.geom_type == kind:
            yield p
        elif p.geom_type.startswith('Multi') or p.geom_type=='GeometryCollection':
            yield from parts(p,kind)

features=[]
def add(e,layer,g,kind='Polygon'):
    if g.is_empty: return
    g = union_all(list(parts(g,kind)))
    if g.is_empty: return
    g = orient_polygons(set_precision(g,1e-9))
    if g.is_empty: return
    assert g.is_valid
    properties = {k:v for k,v in e['tags'].items() if k in (
        'name','name:zh','name:en','building','height','building:levels','roof:shape',
        'min_height','highway','surface','area','width','leisure','landuse','natural',
        'water','waterway','barrier','bridge','layer','tunnel','amenity','access','foot','bicycle')}
    key = f"{e['type']}/{e['id']}"
    properties.update(layer_id=layer,osm=key)
    features.append(dict(type='Feature', id=key, properties=properties, geometry=mapping(g)))
add(relations[3936746],'campus',campus)
known=set()
for e in relations.values():
    tags=e.get('tags',{})
    if tags.get('type')!='multipolygon' or not tags.get('building'): continue
    g=polygon(e)
    if campus.covers(g.representative_point()):
        add(e,'building',g)
        known.update(m['ref'] for m in e['members'] if m['role']=='outer')
for e in ways.values():
    t=e.get('tags',{})
    if not t: continue
    path=line(e)
    if not path.intersects(campus): continue
    if not path.is_closed or (t.get('highway') and t.get('area')!='yes'):
        if t.get('highway') and t['highway'] not in ('construction','proposed'):
            add(e,'road',path.intersection(campus),'LineString')
        continue
    g=make_valid(Polygon(path))
    if t.get('building') and t['building']!='no':
        if e['id'] not in known and campus.covers(g.representative_point()):
            add(e,'building',g)
        continue
    if t.get('natural')=='water' or 'water' in t: layer='water'
    elif t.get('leisure') in ('pitch','track','sports_centre','stadium'): layer='sport'
    elif t.get('landuse') in ('grass','forest','meadow','village_green') or t.get('leisure') in ('garden','park') or t.get('natural') in ('wood','grassland','scrub'): layer='green'
    elif t.get('highway') and t.get('area')=='yes': layer='plaza'
    else: continue
    add(e,layer,g.intersection(campus))
for e in items:
    if e['type']=='node' and e.get('tags',{}).get('barrier')=='gate':
        g=Point(points[e['id']])
        if campus.distance(g)<.00001: add(e,'gate',g,'Point')
assert len({f['id'] for f in features})==len(features)
collection=dict(type='FeatureCollection',name='Fudan Handan',source=URL,
    retrieved_utc=date.isoformat(timespec='seconds'), attribution='© OpenStreetMap contributors',
    license='https://www.openstreetmap.org/copyright', features=features)
(ROOT/'handan.geojson').write_text(json.dumps(collection,ensure_ascii=False,separators=(',',':'))+'\n')
from collections import Counter
print(date,Counter(f['properties']['layer_id'] for f in features))
buildings=[f['properties'] for f in features if f['properties']['layer_id']=='building']
print('named',sum('name' in f for f in buildings),'levels',sum('building:levels' in f for f in buildings),'height',sum('height' in f for f in buildings))
for e in [301674304,301674313,302214220,302897747,1423491906,20462552]:
    from shapely.geometry import shape
    f=next(f for f in features if f['id'].endswith('/'+str(e)))
    g=shape(f['geometry'])
    center=g.centroid
    print(f['properties'],center.x,center.y,scale(g,95200,110878).area)
