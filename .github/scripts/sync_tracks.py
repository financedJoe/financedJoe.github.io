"""Re-read Joe's Spotify playlist from its public embed page and write tracks.json.
Exits without changes if the page can't be read or the list comes back empty."""
import json, re, sys, urllib.request

PLAYLIST = '0P0Rgbv2oksGYXrTlj7VeR'
URL = f'https://open.spotify.com/embed/playlist/{PLAYLIST}'

req = urllib.request.Request(URL, headers={'User-Agent': 'Mozilla/5.0 (site track sync)'})
page = urllib.request.urlopen(req, timeout=30).read().decode('utf-8')
m = re.search(r'<script id="__NEXT_DATA__" type="application/json">(.*?)</script>', page, re.S)
if not m:
    sys.exit('no __NEXT_DATA__ on the embed page')
data = json.loads(m.group(1))

def find_tracklist(o):
    if isinstance(o, dict):
        if isinstance(o.get('trackList'), list):
            return o['trackList']
        for v in o.values():
            r = find_tracklist(v)
            if r is not None:
                return r
    elif isinstance(o, list):
        for v in o:
            r = find_tracklist(v)
            if r is not None:
                return r
    return None

tl = find_tracklist(data) or []
tracks = []
for t in tl:
    uri = t.get('uri', '')
    if not uri.startswith('spotify:track:') or t.get('isPlayable') is False:
        continue
    tracks.append([uri.split(':')[-1], t.get('title', ''), t.get('subtitle', '')])
if not tracks:
    sys.exit('playlist came back empty; keeping the current tracks.json')
with open('tracks.json', 'w', encoding='utf-8') as f:
    json.dump(tracks, f, ensure_ascii=False, indent=0)
print(f'{len(tracks)} tracks')
