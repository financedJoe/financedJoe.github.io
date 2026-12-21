"""Re-read Joe's Spotify playlist from its public embed page and write tracks.json.
Exits without changes if the page can't be read or the list comes back empty."""
import json, re, sys, urllib.request

PLAYLIST = '0P0Rgbv2oksGYXrTlj7VeR'
URL = f'https://open.spotify.com/embed/playlist/{PLAYLIST}'

req = urllib.request.Request(URL, headers={'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36', 'Accept-Language': 'en-US,en;q=0.9', 'Accept': 'text/html'})
page = urllib.request.urlopen(req, timeout=30).read().decode('utf-8')
m = re.search(r'<script id="__NEXT_DATA__" type="application/json">(.*?)</script>', page, re.S)
if not m:
    print('::warning::no __NEXT_DATA__ on the embed page; keeping the current tracks.json')
    sys.exit(0)
data = json.loads(m.group(1))

def walk(o, out):
    """Collect every track object (a dict whose uri is spotify:track:...) in page order."""
    if isinstance(o, dict):
        uri = o.get('uri')
        if isinstance(uri, str) and uri.startswith('spotify:track:') and (o.get('title') or o.get('name')):
            out.append(o)
            return
        for v in o.values():
            walk(v, out)
    elif isinstance(o, list):
        for v in o:
            walk(v, out)

found = []
walk(data, found)
tracks, seen = [], set()
for t in found:
    tid = t['uri'].split(':')[-1]
    if tid in seen or t.get('isPlayable') is False:
        continue
    seen.add(tid)
    artist = t.get('subtitle') or ', '.join(a.get('name', '') for a in t.get('artists', []) if isinstance(a, dict))
    tracks.append([tid, t.get('title') or t.get('name', ''), artist])
if not tracks:
    pp = data.get('props', {}).get('pageProps', {})
    print('page keys:', list(pp.keys()), 'status:', pp.get('status'), 'title:', pp.get('title'))
    print('track uris in page:', len(re.findall(r'spotify:track:[A-Za-z0-9]{22}', page)))
if not tracks:
    print('::warning::playlist came back empty (private, deleted or renamed?); keeping the current tracks.json')
    sys.exit(0)
with open('tracks.json', 'w', encoding='utf-8') as f:
    json.dump(tracks, f, ensure_ascii=False, indent=0)
print(f'{len(tracks)} tracks')
