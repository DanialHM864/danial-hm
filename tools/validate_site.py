#!/usr/bin/env python3
"""Offline validation of production sitemap, metadata, assets and catalog consistency."""
from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import urljoin, urlsplit, unquote
import json, sys, xml.etree.ElementTree as ET
ROOT=Path(__file__).resolve().parents[1]
BASE='https://danialhm864.github.io/danial-hm/'
PREFIX=urlsplit(BASE).path
errors=[]
# Optional existing repository tree for checking a text-only checkout without binary assets.
existing=set(json.loads(Path(sys.argv[1]).read_text())) if len(sys.argv)>1 else set()
def exists(path):return (ROOT/path).is_file() or path in existing
class Page(HTMLParser):
 def __init__(self):super().__init__(convert_charrefs=True);self.meta={};self.links=[];self.href=[];self.id=set();self.h1=0;self.titles=0;self.schema=[];self.js=False;self.buf='';self.images=[]
 def handle_starttag(self,t,a):
  a=dict(a)
  if t=='h1':self.h1+=1
  if t=='title':self.titles+=1
  if 'id' in a:self.id.add(a['id'])
  if t=='meta':self.meta[a.get('name') or a.get('property')]=a.get('content')
  if t=='link' and a.get('rel')=='canonical':self.links.append(a.get('href'))
  if t in ('a','link','script','img'):
   v=a.get('href') or a.get('src')
   if v:self.href.append(v)
  if t=='img':self.images.append(a)
  if t=='script' and a.get('type')=='application/ld+json':self.js=True;self.buf=''
 def handle_data(self,d):
  if self.js:self.buf+=d
 def handle_endtag(self,t):
  if t=='script' and self.js:self.schema.append(json.loads(self.buf));self.js=False
pages=[p for p in ROOT.glob('*.html') if not p.name.startswith('google')]+list((ROOT/'releases').glob('*.html'))
parsed={}
for p in pages:
 r=p.relative_to(ROOT).as_posix();q=Page()
 try:q.feed(p.read_text());parsed[r]=q
 except Exception as e:errors.append(f'{r}: {e}');continue
 if q.h1!=1:errors.append(f'{r}: expected one H1, found {q.h1}')
 if q.titles!=1:errors.append(f'{r}: expected one title')
 if r=='404.html':
  if 'noindex' not in q.meta.get('robots',''):errors.append('404 should be noindex')
 else:
  canonical=BASE+('' if r=='index.html' else r)
  if q.links!=[canonical]:errors.append(f'{r}: wrong canonical: {q.links}')
  for key in ('description','og:title','og:description','og:url','og:image','twitter:card','twitter:title','twitter:description','twitter:image'):
   if not q.meta.get(key):errors.append(f'{r}: missing {key}')
  if q.meta.get('og:url')!=canonical:errors.append(f'{r}: og:url differs from canonical')
  if not q.schema:errors.append(f'{r}: no structured data')
 if not any(urlsplit(x).path.endswith('support.html') for x in q.href):errors.append(f'{r}: no static support link')
 if 'main' not in q.id:errors.append(f'{r}: missing main anchor')
 for img in q.images:
  if 'alt' not in img:errors.append(f'{r}: missing image alt {img.get("src")}')
 for x in q.href+[q.meta.get('og:image',''),q.meta.get('twitter:image','')]:
  if not x or x.startswith(('mailto:','tel:','data:','javascript:')):continue
  u=urlsplit(urljoin(BASE+r,x));b=urlsplit(BASE)
  if u.netloc!=b.netloc:continue
  if not u.path.startswith(PREFIX):errors.append(f'{r}: outside project path {x}');continue
  path=unquote(u.path[len(PREFIX):]) or 'index.html'
  if not exists(path):errors.append(f'{r}: missing target {path} ({x})')
  if u.fragment and path==r and u.fragment not in q.id:errors.append(f'{r}: missing anchor #{u.fragment}')
ns={'s':'http://www.sitemaps.org/schemas/sitemap/0.9'}
urls=[u.text for u in ET.parse(ROOT/'sitemap.xml').findall('s:url/s:loc',ns)]
expected={BASE+('' if r=='index.html' else r) for r in parsed if r!='404.html'}
if len(urls)!=len(set(urls)) or set(urls)!=expected:errors.append(f'Sitemap mismatch: missing {expected-set(urls)}, extra {set(urls)-expected}')
if f'Sitemap: {BASE}sitemap.xml' not in (ROOT/'robots.txt').read_text():errors.append('robots sitemap mismatch')
data=json.loads((ROOT/'data/releases.json').read_text());slugs=[r['slug'] for r in data['releases']]
if len(set(slugs))!=len(slugs) or data['featuredSlug'] not in slugs:errors.append('Catalog: duplicate or missing featured slug')
for r in data['releases']:
 for path in [f'releases/{r["slug"]}.html',r['cover']]:
  if not exists(path):errors.append(f'Catalog missing {path}')
if errors:
 print('\n'.join(errors));sys.exit(1)
print(f'PASS: {len(pages)} authored pages, {len(urls)} sitemap URLs, {len(slugs)} catalog entries, local links, metadata and artwork references.')
