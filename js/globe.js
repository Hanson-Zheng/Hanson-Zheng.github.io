// Orthographic globe. The coastline, controls and journal all use the local atlas.
window.TravelGlobe = function ({ atlas, features, countryKey, visited, entries, current, open, close, clusterTiers, sideAlbum, syncAlbum, globeCenter,
    baseCountryLabels, countryDetailForZoom, cityFontSize, countryOpacity, selectedCountryOpacity, countryMaxFontSize,
    provinceMinZoom, provinceStyle, loadProvinceBorders }) {
    const view = atlas.querySelector('#earth');
    const canvas = view.querySelector('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    const points = view.querySelector('.earth-points');
    const readout = view.querySelector('.earth-coordinates span');
    const reticle = view.querySelector('.earth-reticle');
    const toggle = atlas.querySelector('.earth-switch');
    const controls = view.querySelector('.earth-controls');
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const rad = Math.PI / 180, tau = 2 * Math.PI;
    const clamp = (v, low, high) => Math.max(low, Math.min(v, high));
    const wrap = a => a - 360 * Math.floor((a + 180) / 360);
    const [lat, lon] = globeCenter || [30, 89];
    const home = { lat, lon, zoom: 1 };
    const camera = { ...home };
    let initializing = false;
    const maxZoom = 96;
    let w, h, dpr, cx, cy, r, base, frame, motion, active = false;
    let east, front, north, up, dark, targets = [], sites = [];
    const pins = new Map();
    const touches = new Map();

    // Unit vectors in Earth coordinates, rotated into the camera basis each frame.
    function vector(lat, lon) {
        const cos = Math.cos(lat * rad);
        return [cos * Math.cos(lon * rad), cos * Math.sin(lon * rad), Math.sin(lat * rad)];
    }
    function basis() {
        const col = Math.sin(camera.lon * rad), row = Math.cos(camera.lon * rad);
        north = Math.sin(camera.lat * rad);
        up = Math.cos(camera.lat * rad);
        east = col;
        front = row;
        cx = w * .5;
        cy = h * .5 + (w < 600 ? 8 : 0);
        base = Math.min(w * .448, (h - (w < 600 ? 82 : 48)) / 2);
        r = base * camera.zoom;
    }
    function project([x, y, z]) {
        const a = x * front + y * east;
        return [cx + r * (y * front - x * east), cy - r * (z * up - a * north), a * up + z * north];
    }
    function inverse(x, y) {
        const u = (x - cx) / r, v = (cy - y) / r;
        const k = 1 - u * u - v * v;
        if (k < 0) return null;
        const z = Math.sqrt(k);
        return [Math.asin(clamp(v * up + z * north, -1, 1)) / rad,
            wrap(camera.lon + Math.atan2(u, z * up - v * north) / rad)];
    }

    // Clip each ring on the horizon. Follow the limb between exit and entry
    // so a country near the rim never stretches across the visible hemisphere.
    function trace(path, line, closed, spacing = 0) {
        let start = -1;
        for (let i = 0; i < line.length; i++) {
            const [x,y,z] = line[i];
            if ((x * front + y * east) * up + z * north > 0) { start = i; break; }
        }
        if (start < 0) return;
        let [px,py,pz] = project(line[start]);
        let lastX = px, lastY = py;
        let exit;
        path.moveTo(px, py);
        const stop = closed ? line.length : line.length - start - 1;
        for (let j = 1; j <= stop; j++) {
            const [a,b,c] = line[(start + j) % line.length];
            const depth = a * front + b * east;
            const z = depth * up + c * north;
            const x = cx + r * (b * front - a * east), y = cy - r * (c * up - depth * north);
            if ((z > 0) !== (pz > 0)) {
                const t = pz / (pz - z);
                const angle = Math.atan2(py + t * (y - py) - cy, px + t * (x - px) - cx);
                if (z <= 0) {
                    path.lineTo(cx + r * Math.cos(angle), cy + r * Math.sin(angle));
                    exit = angle;
                } else if (closed) {
                    path.arc(cx, cy, r, exit, angle, Math.sin(angle - exit) < 0);
                } else path.moveTo(x, y);
            }
            // Keep the exact horizon intersections. During motion, skip vertices
            // that would land within the same pixel as the previous one.
            if (z > 0 && (!spacing || pz <= 0 || j === stop ||
                (x-lastX)**2 + (y-lastY)**2 >= spacing*spacing)) {
                path.lineTo(x,y);
                lastX = x;
                lastY = y;
            }
            px = x; py = y; pz = z;
        }
        if (closed) path.closePath();
    }
    function indexCountries(data, labels) {
        return data.map(({ id, properties, geometry, bbox }) => ({
            label: String(id) === '158' || properties.name === 'Taiwan' ? null :
                (labels[properties.name] || { name:properties.name }),
            key: countryKey(properties.name),
            mainland: properties.name === 'China',
            geometry, bbox, rings: null
        }));
    }
    const overview = indexCountries(features, baseCountryLabels);
    let countries = overview, detailed;
    view.dataset.resolution = '50m';

    function updateResolution() {
        // At the center, 2πr CSS pixels equal a full turn at the equator.
        const data = countryDetailForZoom(Math.log2(tau*r/256), countries !== overview);
        if (data && !detailed) detailed = indexCountries(data.features, data.labels);
        const next = data ? detailed : overview;
        if (countries === next) return;
        countries = next;
        view.dataset.resolution = data ? '10m' : '50m';
        // Preserve settled label positions across a mid-flight resolution change.
        const ids = new Map(countries.map((country, i) => [country.label?.name, i+1]));
        for (const anchor of countryAnchors) anchor.id = ids.get(anchor.name);
    }

    // A spherical cap through the farthest viewport corner encloses every
    // visible point. Pad the cap for strokes and allow all longitudes at a pole.
    function visibleBounds() {
        const radius = Math.hypot(Math.max(cx,w-cx), Math.max(cy,h-cy)) + 3;
        const sine = Math.min(1, radius/r);
        const latitude = Math.asin(sine)/rad;
        const longitude = Math.abs(camera.lat)+latitude >= 90 ? 180 : Math.asin(Math.min(1,sine/up))/rad;
        return ([west,south,east,north]) =>
            north >= camera.lat-latitude && south <= camera.lat+latitude &&
            Math.abs(wrap((west+east)/2-camera.lon)) <= longitude+(east-west)/2;
    }
    let provinceLines;
    function drawProvinces(china) {
        // Near the center, one radian spans r pixels. Match Leaflet's equatorial scale.
        const style = provinceStyle();
        if (!china || !loadProvinceBorders || !style.weight || tau*r < 256*2**provinceMinZoom) return;
        if (!provinceLines) {
            provinceLines = [];
            loadProvinceBorders().then(data => {
                if (!data) return;
                provinceLines = data.features.flatMap(({geometry}) =>
                    geometry.type === 'LineString' ? [geometry.coordinates] : geometry.coordinates
                ).map(line => line.map(([lon,lat]) => vector(lat,lon)));
                request();
            });
        }
        if (!provinceLines.length) return;
        const path = new Path2D();
        for (const line of provinceLines) trace(path,line,false);
        ctx.save();
        ctx.clip(china,'evenodd');
        const color = atlas.classList.contains('is-china-selected') ? '--travel-selected-province-border' : '--travel-province-border';
        ctx.strokeStyle = getComputedStyle(atlas).getPropertyValue(color).trim();
        ctx.setLineDash(style.dashArray || []);
        // Keep interior lines subordinate to the selected country's outline.
        ctx.globalAlpha = style.opacity * 0.5;
        ctx.lineWidth = style.weight;
        ctx.lineCap = 'round';
        ctx.stroke(path);
        ctx.restore();
    }

    const grid = [];
    for (let i = -180; i < 180; i += 15) grid.push(Array.from({ length: 181 }, (_, j) => vector(j - 90, i)));
    for (let i = -75; i <= 75; i += 15) grid.push(Array.from({ length: 361 }, (_, j) => vector(i, j - 180)));

    function circle(radius) {
        ctx.beginPath();
        ctx.arc(cx, cy, radius, 0, tau);
    }
    function shade(x, y, radius, stops) {
        const g = ctx.createRadialGradient(x, y, 0, x, y, radius);
        for (const [at,color] of stops) g.addColorStop(at,color);
        return g;
    }
    // Pull night land colors from the same palette as the flat atlas.
    let night, nightMode;
    function paint() {
        const moving = motion || rotation || wheelEnd || touches.size > 1;
        // Limit the backing buffer only during movement on high-DPI screens.
        // Resize just before drawing so a cleared canvas never waits for a frame.
        dpr = Math.min(window.devicePixelRatio || 1, moving ? 1.35 : 2);
        if (canvas.width !== Math.round(w*dpr)) canvas.width = Math.round(w*dpr);
        if (canvas.height !== Math.round(h*dpr)) canvas.height = Math.round(h*dpr);
        dark = document.documentElement.dataset.theme === 'dark';
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0,0,w,h);
        const selected = current();
        const key = selected && countryKey(selected.country);
        const air = atlas.dataset.mode === 'aviation';
        if (dark && (!night || nightMode !== atlas.dataset.mode)) {
            const css = getComputedStyle(atlas);
            const color = name => css.getPropertyValue('--travel-' + name).trim();
            // Separate visited and selected regions without brightening the whole globe.
            const tint = (base, other, amount) => {
                ctx.fillStyle = color(base);
                ctx.fillStyle = `color-mix(in srgb, ${color(base)}, ${color(other)} ${amount}%)`;
                return ctx.fillStyle;
            };
            night = { land: color('land'), visited: tint('visited', 'ocean', 22),
                selected: tint('selected', 'selected-border', 22),
                border: color('stroke'), outline: color('selected-border'), ocean: color('ocean') };
            nightMode = atlas.dataset.mode;
        }
        const ink = dark ? '#94adca' : '#496c8b';
        if (r < h) {
            ctx.save();
            ctx.fillStyle = shade(cx,cy,r*1.17,[[0,'#0000'],[.82,dark?'#3975ae3b':'#435d752a'],[1,'#435d7500']]);
            ctx.fillRect(0,0,w,h);
            ctx.translate(cx,cy);
            ctx.strokeStyle = ink;
            ctx.lineWidth = 1;
            for (let i = 0; i < 120; ++i) {
                ctx.globalAlpha = i % 10 ? .20 : .52;
                ctx.beginPath(); ctx.moveTo(r + 8,0); ctx.lineTo(r + (i % 10 ? 11 : 16),0); ctx.stroke();
                ctx.rotate(tau/120);
            }
            ctx.restore();
        }
        ctx.save();
        circle(r);
        ctx.clip();
        ctx.fillStyle = shade(cx-r*.4, cy-r*.45, r*1.65, dark ?
            [[0,'#1d3852'],[.57,night.ocean],[1,'#08101d']] :
            [[0,'#e0edf2'],[.50,'#aecad8'],[.86,'#769eb6'],[1,'#567f9a']]);
        ctx.fillRect(0,0,w,h);
        const lines = new Path2D();
        for (const line of grid) trace(lines,line,false);
        ctx.strokeStyle = dark ? '#9fbfdb22' : '#f4fcff54';
        ctx.lineWidth = .8;
        ctx.stroke(lines);
        targets = [];
        ctx.lineJoin = 'round';
        const visible = visibleBounds();
        // Retain feature indices for the label mask as the visible set changes.
        const layers = new Array(countries.length);
        let china;
        countries.forEach((country, index) => {
            if (country.bbox && !visible(country.bbox)) return;
            const { geometry } = country;
            country.rings ??= (geometry.type === 'Polygon' ? [geometry.coordinates] : geometry.coordinates)
                .flat().map(ring => ring.map(([lon, lat]) => vector(lat, lon)));
            const path = new Path2D();
            for (const ring of country.rings) trace(path,ring,true,moving ? 1 : 0);
            if (country.mainland) china = path;
            const seen = visited.has(country.key);
            const chosen = country.key === key;
            const fill = chosen ? (dark ? night.selected : air ? '#996836' : '#41796c')
                : seen ? (dark ? night.visited : air ? '#e2d2b4' : '#aecbbe')
                : dark ? night.land : '#f6f4ed';
            if (seen) targets.push({path,key:country.key});
            layers[index] = {path,fill,chosen,seen};
        });
        // Only the settled frame needs a second, wide coastal outline.
        if (!moving) {
            ctx.strokeStyle = dark ? '#091c354d' : '#63808d35';
            ctx.lineWidth = 2.6;
            layers.forEach(({path}) => ctx.stroke(path));
        }
        layers.forEach(({path,fill,seen}) => {
            ctx.fillStyle = fill;
            ctx.fill(path,'evenodd');
            ctx.strokeStyle = dark ? night.border : seen && !air ? '#628b80' : '#a4b6bc';
            ctx.lineWidth = .62;
            ctx.stroke(path);
        });
        drawProvinces(china);
        layers.forEach(({path,chosen}) => {
            if (!chosen) return;
            ctx.strokeStyle = dark ? night.outline : air ? '#694724' : '#284f49';
            ctx.lineWidth = 1.6;
            ctx.stroke(path);
        });
        // A broad soft key light, then a thin band of scattered light at the rim.
        ctx.fillStyle = shade(cx-r*.31,cy-r*.43,r*1.59,[
            [0,dark?'#c8eeff0a':'#ffffff24'],[.43,'#ffffff00'],[.75,dark?'#062f602e':'#30475c21'],[1,dark?'#031c48a0':'#1e374d80']]);
        ctx.fillRect(0,0,w,h);
        ctx.fillStyle = shade(cx,cy,r,[[0,'#00193900'],[.76,'#0a295000'],[.95,dark?'#05295530':'#223d5021'],
            [.983,dark?'#438fce21':'#779caf22'],[1,dark?'#6095bc88':'#e4eff5ad']]);
        ctx.fillRect(0,0,w,h);
        ctx.restore();
        circle(r);
        ctx.lineWidth=1;
        ctx.strokeStyle=dark?'#6ba5cc85':'#7796a288';
        ctx.stroke();
        return layers;
    }

    // A projected centroid is view-dependent. Keep its surface point and its
    // members for the duration of a rotation. Zoom and release regroup normally.
    let rotation = null;
    function rememberGroup(group) {
        const coords = inverse(group.x,group.y);
        if (!coords) return;
        rotation.groups.push({point:vector(...coords),items:group.items});
        for (const entry of group.items) rotation.members.add(entry);
    }
    function beginRotation() {
        rotation = {groups:[],members:new Set()};
        for (const btn of pins.values()) rememberGroup(btn.group);
    }
    function groupSites(selected) {
        const groups = [];
        for (const site of sites) {
            if (rotation?.members.has(site.entry)) continue;
            const [x,y,z] = project(site.v);
            if (z < .055 || x < 4 || x > w-4 || y < 5 || y > h-5) continue;
            const solo = site.entry === selected;
            const near = groups.find(g => Math.hypot(x-g.x,y-g.y) < (w < 600 ? 30 : 39));
            if (near) {
                near.active ||= solo;
                const n = near.items.push(site.entry);
                near.x += (x - near.x) / n;
                near.y += (y - near.y) / n;
            } else groups.push({ x,y,active:solo, items:[site.entry] });
        }
        // A moving centroid can bring two clusters back together.
        for (let i=groups.length-1; i>0; i--) {
            const a = groups[i];
            const b = groups.slice(0,i).find(g => Math.hypot(a.x-g.x,a.y-g.y) < (w < 600 ? 32 : 41));
            if (!b) continue;
            const f = a.items.length / (a.items.length+b.items.length);
            b.x += (a.x-b.x)*f;
            b.y += (a.y-b.y)*f;
            b.active ||= a.active;
            b.items.push(...a.items);
            groups.splice(i,1);
        }
        // Anchor the selected badge at the actual place, even at world scale.
        const focus = groups.find(g => g.active);
        if (focus) {
            [focus.x, focus.y] = project(vector(...selected.coordinates));
            for (let i=groups.length-1; i>=0; i--) {
                const other = groups[i];
                if (other === focus || Math.hypot(focus.x-other.x,focus.y-other.y) > (w<600 ? 31 : 39)) continue;
                focus.items.push(...other.items);
                groups.splice(i,1);
            }
        }
        if (!rotation) return groups;
        // Also anchor locations entering from the far side or viewport edges.
        for (const group of groups) rememberGroup(group);
        const projected = [];
        for (const {point,items} of rotation.groups) {
            const [x,y,z] = project(point);
            if (z < .055 || x < 4 || x > w-4 || y < 5 || y > h-5) continue;
            projected.push({x,y,items,active:items.includes(selected)});
        }
        return projected.sort((a,b)=>Number(b.active)-Number(a.active) || b.items.length-a.items.length);
    }
    function layoutPins() {
        const selected = current();
        const groups = groupSites(selected);
        const keep = new Set();
        const placed = [];
        for (const group of groups) {
            const { x,y,items,active:chosen } = group;
            const entry = items[0], n = items.length;
            const size = n === 1 ? (chosen ? 18 : 12) :
                Math.round(clusterTiers.find(([count]) => n >= count)[1] * (w < 600 ? .82 : 1));
            group.size = size;
            // Perspective compresses spacing near the limb. Suppress the
            // less prominent marker there instead of changing either count.
            if (rotation && placed.some(g => Math.hypot(x-g.x,y-g.y) < (size+g.size)/2+2)) continue;
            placed.push(group);
            const key = entry.id;
            keep.add(key);
            let btn = pins.get(key);
            if (!btn) {
                btn = document.createElement('button');
                btn.type = 'button';
                btn.className = 'earth-point';
                btn.addEventListener('click', event => {
                    if (event.detail && dragged) return;
                    const g = btn.group;
                    if (g.items.length === 1) {
                        if (!sideAlbum() && current() === g.items[0]) close();
                        else open(g.items[0]);
                        return;
                    }
                    if (!sideAlbum()) close();
                    const center = inverse(g.x,g.y) || g.items[0].coordinates;
                    fly(center[0], center[1], Math.min(maxZoom,camera.zoom*2.65));
                    canvas.focus({preventScroll:true});
                });
                points.append(btn);
                pins.set(key,btn);
            }
            btn.group = group;
            btn.classList.toggle('label-below',y < 57);
            btn.classList.toggle('label-left',x > w-80);
            btn.classList.toggle('label-right',x < 80);
            const label = n === 1 ? (entry.iata || SiteI18n.value(entry,'place')) :
                SiteI18n.t(entry.iata ? 'life.nearbyAirports' : 'life.nearby',{ count:n });
            const sig = [n,size,label,chosen && selected.id,chosen && SiteI18n.value(selected,"place")].join(':');
            if (btn.dataset.signature !== sig) {
                btn.dataset.signature = sig;
                btn.dataset.label = chosen ? selected.iata || SiteI18n.value(selected,'place') : label;
                btn.classList.toggle('active',chosen);
                btn.setAttribute('aria-label',label);
                btn.style.setProperty('--size',size+'px');
                btn.style.setProperty('--digits',Math.max(12,Math.round(.42*size))+'px');
                btn.textContent = n===1 ? '' : String(n);
            }
            btn.style.transform = 'translate3d('+(x-size/2)+'px,'+(y-size/2)+'px,0)';
        }
        for (const [key,btn] of pins) if (!keep.has(key)) {
            btn.remove();
            pins.delete(key);
        }
    }

    // Keep the label mask small. Each opaque pixel encodes one country's index.
    // The mask never gets displayed or mixed into the globe's artwork.
    const mask = document.createElement('canvas').getContext('2d', {willReadFrequently:true});
    const step = 4;
    const cityBoxes = [], countryAnchors = [];
    let wheelEnd;
    function cityAt(x,y) {
        return cityBoxes.find(b => x>=b.x && x<=b.x+b.w && y>=b.y && y<=b.y+b.h)?.entry;
    }
    const overlaps = (a,b) => a.x < b.x+b.w+3 && b.x < a.x+a.w+3 &&
        a.y < b.y+b.h+3 && b.y < a.y+a.h+3;
    function drawNames(layers) {
        const family = getComputedStyle(view).fontFamily;
        cityBoxes.length = 0;
        const blocks = reticle.getClientRects().length ? [{x:cx-11,y:cy-11,w:22,h:22}] : [];
        const free = b => b.x>4 && b.y>4 && b.x+b.w<w-4 && b.y+b.h<h-4 &&
            !blocks.some(a=>overlaps(a,b));
        const origin = view.getBoundingClientRect();
        for (const control of [toggle,controls,readout.closest('.earth-location'),view.querySelector('#earth-help')]) {
            const box = control.getBoundingClientRect();
            blocks.push({x:box.left-origin.left,y:box.top-origin.top,w:box.width,h:box.height});
        }
        const visible = [...pins.values()].sort((a,b)=>Number(b.group.active)-Number(a.group.active));
        for (const btn of visible) {
            const {x,y,size} = btn.group;
            const d = size/2+3;
            blocks.push({x:x-d,y:y-d,w:d*2,h:d*2});
        }
        ctx.save();
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        for (const btn of visible) {
            const {x,y,items,active,size} = btn.group;
            btn.classList.remove('label-drawn');
            if (!active && (items.length>1 || camera.zoom<1)) continue;
            const name = btn.dataset.label;
            const font = Math.min(cityFontSize, (w < 560 ? 12 : 13) + Math.floor(Math.log2(camera.zoom)));
            ctx.font = (active?'600 ':'500 ')+font+'px '+family;
            const width = Math.ceil(ctx.measureText(name).width)+12, height = font+9;
            const gap = size/2+7;
            const positions = active ? [[0,-1],[1,0],[-1,0],[0,1]] : [[1,0],[-1,0],[0,-1],[0,1]];
            const entry = active ? current() : items[0];
            // Keep a city's side stable. Leave clearance for subpixel motion:
            // rounding the old 6px gap could collide with the pin itself.
            if (btn.labelEntry !== entry || btn.labelActive !== active) btn.side = null;
            btn.labelEntry = entry;
            btn.labelActive = active;
            const choices = btn.side ? (rotation ? [btn.side] : [btn.side,...positions]) : positions;
            for (const [dx,dy] of choices) {
                const box = {x:x+dx*(gap+width/2)-width/2,
                    y:y+dy*(gap+height/2)-height/2, w:width, h:height};
                if (!free(box)) continue;
                blocks.push(box);
                btn.side = [dx,dy];
                cityBoxes.push({...box,entry});
                ctx.beginPath();
                ctx.roundRect(box.x,box.y,width,height,6);
                ctx.fillStyle = dark ? (active?'#101c30fa':'#0d192acd') : (active?'#fffffff5':'#ffffffcb');
                ctx.fill();
                ctx.fillStyle = dark ? '#e0eafa' : '#16293f';
                ctx.fillText(name,box.x+width/2,box.y+height/2+1);
                btn.classList.add('label-drawn');
                break;
            }
        }
        if (countryOpacity && camera.zoom >= .95) {
            // Reproject the last settled anchors during movement. Avoid measuring
            // the whole globe each frame or switching label positions mid-drag.
            if (!motion && !touches.size && !wheelEnd) findAnchors(layers,blocks,family);
            const countryFamily = SiteI18n.language==='en' ? '"Inter Display", '+family : family;
            for (const {id,point,font,width,radius} of countryAnchors) {
                const [x,y,z] = project(point);
                if (z<.16) continue;
                const scale = Math.min(1,r/radius);
                const size = font*scale;
                const box = {x:x-width*scale/2,y:y-size*.6,w:width*scale,h:size*1.2};
                if (size<11 || !layers[id-1] || !free(box)) continue;
                const {chosen,seen,path}=layers[id-1];
                const name = SiteI18n.value(countries[id-1].label,'name');
                ctx.save();
                ctx.clip(path,'evenodd');
                ctx.font=(size<24?'400 ':'300 ')+size+'px '+countryFamily;
                ctx.globalAlpha=chosen ? Math.min(.75, selectedCountryOpacity) : Math.min(.68,countryOpacity+.16);
                ctx.fillStyle=dark ? '#e1eaf5' : seen && chosen ? '#fff' : '#203a4f';
                ctx.fillText(name,x,y+1);
                ctx.restore();
            }
        }
        ctx.restore();
    }

    function findAnchors(layers,blocks,family) {
        const cols = Math.ceil(w/step), rows = Math.ceil(h/step);
        if (mask.canvas.width!==cols) mask.canvas.width=cols;
        if (mask.canvas.height!==rows) mask.canvas.height=rows;
        mask.setTransform(1/step,0,0,1/step,0,0);
        mask.clearRect(0,0,w+step,h+step);
        mask.save();
        mask.beginPath();
        mask.arc(cx,cy,r*.965,0,tau);
        mask.clip();
        layers.forEach(({path},i)=>{
            mask.fillStyle='rgb('+(i+1)+' 0 0)';
            mask.fill(path,'evenodd');
        });
        mask.restore();
        for (const box of blocks) mask.clearRect(box.x-4,box.y-4,box.w+8,box.h+8);
        const pixels = mask.getImageData(0,0,cols,rows).data;
        // Scan contiguous runs per country. A stack of column heights gives
        // the largest rectangle fitting each label without crossing a border.
        const heights = new Uint16Array(cols), stack = new Uint16Array(cols);
        const best = new Map();
        const countryFamily = SiteI18n.language==='en' ? '"Inter Display", '+family : family;
        ctx.font = '400 20px '+countryFamily;
        for (let y=0; y<rows; y++) {
            let id=0, top=0, start=0;
            for (let x=0; x<=cols; x++) {
                const p = 4*(y*cols+x);
                const next = x<cols && pixels[p+3]===255 ? pixels[p] : 0;
                if (next) heights[x] = y && pixels[p-cols*4]===next && pixels[p-cols*4+3]===255 ? heights[x]+1 : 1;
                const changed = id!==next;
                while (top && (changed || heights[stack[top-1]] > heights[x])) {
                    const high = heights[stack[--top]];
                    const left = top ? stack[top-1]+1 : start;
                    const width=(x-left)*step, height=high*step;
                    if (height<24 || width<36 || !countries[id-1].label) continue;
                    let record=best.get(id);
                    if (!record) {
                        const name=SiteI18n.value(countries[id-1].label,'name');
                        record={name,ratio:ctx.measureText(name).width/20,size:0};
                        best.set(id,record);
                    }
                    const size=Math.min((width-8)/record.ratio,(height-6)*.72);
                    if (size>record.size) {
                        record.size=size;
                        record.x=(left+x)*step/2;
                        record.y=(y+1-high/2)*step;
                    }
                }
                if (changed) { id=next; start=x; }
                if (id) stack[top++]=x;
            }
        }
        countryAnchors.length = 0;
        for (const [id,{x,y,ratio,size}] of best) {
            const coordinates = inverse(x,y);
            if (size<13 || !coordinates) continue;
            const font=Math.min(countryMaxFontSize,w<560?36:52,Math.floor(13+(size-13)*.66));
            countryAnchors.push({id,name:countries[id-1].label.name,point:vector(...coordinates),font,width:ratio*font,radius:r});
        }
    }

    function ease(t) {
        t = clamp(t,0,1);
        return t*t*(3-2*t);
    }
    function render(now) {
        frame = null;
        if (!active || !w || !h) return;
        if (motion) {
            const {a,b,start,ms,route} = motion;
            const elapsed = now-start;
            const turn = route ? ease((elapsed-route.out*.65)/route.turn) : ease(elapsed/ms);
            camera.lat = a.lat + (b.lat-a.lat)*turn;
            camera.lon = a.lon + (b.lon-a.lon)*turn;
            if (route) {
                // Interpolate scale in zoom levels, overlapping each end of the turn.
                const pull = route.out ? ease(elapsed/route.out) : 1;
                const push = route.in ? ease((elapsed-ms+route.in)/route.in) : 1;
                camera.zoom = route.via * (a.zoom/route.via)**(1-pull) * (b.zoom/route.via)**push;
            } else camera.zoom = a.zoom + (b.zoom-a.zoom)*turn;
            if (elapsed >= ms) {
                Object.assign(camera,b);
                motion = null;
            } else request();
        }
        basis();
        updateResolution();
        view.classList.toggle('zoomed', camera.zoom > 1.04);
        const layers = paint();
        layoutPins();
        drawNames(layers);
        const lon = wrap(camera.lon);
        readout.textContent = Math.abs(camera.lat).toFixed(1)+'° '+(camera.lat<0?'S':'N')+' · '+Math.abs(lon).toFixed(1)+'° '+(lon<0?'W':'E');
        controls.querySelector('[data-earth=in]').disabled = camera.zoom >= maxZoom;
        controls.querySelector('[data-earth=out]').disabled = camera.zoom <= .8;
    }
    function request() {
        if (active && !frame) frame = requestAnimationFrame(render);
    }
    function fly(lat,lon,zoom,route = null) {
        const b = {lat, lon:camera.lon+wrap(lon-camera.lon), zoom};
        if (reduced.matches) {
            motion = null;
            Object.assign(camera,b);
        } else {
            const ms = route ? route.turn + .65*(route.out+route.in) : 470;
            motion = {a:{...camera},b,start:performance.now(),ms,route};
        }
        request();
    }
    function resize() {
        if (!active) return;
        w = view.clientWidth;
        h = view.clientHeight;
        basis();
        // Use the projection origin, including the offset on smaller globes.
        reticle.style.left = cx + 'px';
        reticle.style.top = cy + 'px';
        request();
    }
    function refresh() {
        rotation = null;
        sites = entries().map(entry => ({entry,v:vector(...entry.coordinates)}));
        request();
    }
    function select(entry, shuffleZoom) {
        if (entry && !initializing) {
            const [x,y,z] = project(vector(...entry.coordinates));
            if (Number.isFinite(shuffleZoom)) {
                const zoom = clamp(256*2**shuffleZoom/(tau*base), .8, maxZoom);
                const angle = Math.acos(clamp(z,-1,1));
                // Nearby stops need little or no pullback. Long trips turn at world scale.
                const via = Math.min(camera.zoom,zoom,Math.max(1,.85/Math.max(.001,angle)));
                const duration = scale => Math.min(620, 140*Math.log2(scale/via));
                fly(...entry.coordinates,zoom,{
                    via, out: duration(camera.zoom), in: duration(zoom),
                    turn: 320 + 230*Math.min(1,angle)
                });
                return;
            }
            const far = z < 0 || x<0 || x>w || y<0 || y>h;
            fly(...entry.coordinates, far ? Math.min(1, camera.zoom) : camera.zoom);
        } else {
            if (!entry) motion = null;
            request();
        }
    }
    function reset() {
        if (!sideAlbum()) close();
        fly(home.lat,home.lon,home.zoom);
    }
    function switchTo(next) {
        close();
        motion = rotation = null;
        active = next;
        view.hidden = !active;
        atlas.dataset.surface = active ? 'globe' : 'map';
        toggle.hidden = false;
        for (const btn of toggle.querySelectorAll('button')) {
            btn.setAttribute('aria-pressed',String(btn.dataset.surface === atlas.dataset.surface));
        }
        if (active) {
            Object.assign(camera,home);
            resize();
            syncDesktopAlbum();
        }
    }
    function syncDesktopAlbum() {
        initializing = true;
        try { syncAlbum(); } finally { initializing = false; }
    }
    function zoomBy(factor, x = cx, y = cy) {
        motion = rotation = null;
        const next = clamp(camera.zoom*factor,.8,maxZoom);
        const anchor = inverse(x,y);
        camera.zoom = next;
        basis();
        if (anchor) {
            for (let i=0;i<3;i++) {
                const after = inverse(x,y);
                if (!after) break;
                camera.lat = clamp(camera.lat + anchor[0]-after[0],-89,89);
                camera.lon += wrap(anchor[1]-after[1]);
                basis();
            }
        }
        request();
    }
    function onControl(action) {
        if (action === 'reset') reset();
        else zoomBy(action === 'in' ? 1.45 : 1/1.45);
    }
    controls.querySelectorAll('button').forEach(btn => btn.addEventListener('click',()=>onControl(btn.dataset.earth)));
    toggle.querySelectorAll('button').forEach(btn => btn.addEventListener('click',()=> {
        if (btn.dataset.surface !== atlas.dataset.surface) switchTo(btn.dataset.surface === 'globe');
    }));
    canvas.addEventListener('keydown',event => {
        const action = { '+':'in','=':'in','-':'out',Home:'reset' }[event.key];
        if (action) onControl(action);
        else {
            const delta = { ArrowLeft:[0,-1], ArrowRight:[0,1], ArrowUp:[1,0], ArrowDown:[-1,0] }[event.key];
            if (!delta) return;
            if (!sideAlbum()) close();
            const step = 16/camera.zoom;
            fly(clamp(camera.lat+delta[0]*step,-89,89),camera.lon+delta[1]*step,camera.zoom);
        }
        event.preventDefault();
    });
    view.addEventListener('wheel',event => {
        if (event.ctrlKey || event.metaKey || !event.deltaY) return;
        event.preventDefault();
        const rect = canvas.getBoundingClientRect();
        const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? h : 1;
        clearTimeout(wheelEnd);
        wheelEnd = setTimeout(()=>{ wheelEnd = null; request(); },90);
        zoomBy(Math.exp(clamp(-event.deltaY*unit/450,-.5,.5)),event.clientX-rect.left,event.clientY-rect.top);
    },{passive:false});

    let dragged = false, start;
    const distance = () => {
        const [a,b] = touches.values();
        return Math.max(2,Math.hypot(a.x-b.x, a.y-b.y));
    };
    view.addEventListener('pointerdown',e=>{
        if (e.button !== 0 || e.target.closest('.earth-controls,a')) return;
        motion = null;
        if (!touches.size) {
            dragged = false;
            start = {x:e.clientX,y:e.clientY};
        } else dragged = true;
        touches.set(e.pointerId,{x:e.clientX,y:e.clientY});
        if (e.target === canvas) canvas.setPointerCapture(e.pointerId);
    });
    function hit(x,y) {
        if (!inverse(x,y)) return null;
        return targets.find(t=>ctx.isPointInPath(t.path,x*dpr,y*dpr,'evenodd'))?.key;
    }
    view.addEventListener('pointermove',e=>{
        const prev = touches.get(e.pointerId);
        if (!prev) {
            if (e.target === canvas && e.pointerType==='mouse') canvas.style.cursor = cityAt(e.offsetX,e.offsetY) || hit(e.offsetX,e.offsetY) ? 'pointer' : '';
            return;
        }
        if (!dragged && Math.hypot(e.clientX-start.x,e.clientY-start.y)<4) return;
        if (!sideAlbum() && current()) close();
        dragged = true;
        if (!canvas.hasPointerCapture(e.pointerId)) canvas.setPointerCapture(e.pointerId);
        const before = touches.size === 2 ? distance() : 0;
        touches.set(e.pointerId,{x:e.clientX,y:e.clientY});
        if (before) zoomBy(distance()/before);
        else {
            motion = null;
            if (!rotation) beginRotation();
            const scale = 1/(r*rad);
            camera.lon = wrap(camera.lon - (e.clientX-prev.x)*scale);
            camera.lat = clamp(camera.lat+(e.clientY-prev.y)*scale,-89,89);
            request();
        }
    });
    for (const type of ['pointerup','pointercancel','lostpointercapture']) {
        window.addEventListener(type,e=>{
            if (type === 'lostpointercapture' && e.target !== canvas) return;
            if (touches.delete(e.pointerId) && !touches.size) {
                rotation = null;
                request();
            }
        });
    }
    canvas.addEventListener('click',e=>{
        if (dragged) return;
        const city = cityAt(e.offsetX,e.offsetY);
        if (city) {
            if (city === current() && !sideAlbum()) close();
            else open(city);
            return;
        }
        const key = hit(e.offsetX,e.offsetY);
        const entry = key && entries().find(place=>countryKey(place.country)===key);
        if (!entry || (current() && countryKey(current().country)===key)) {
            if (!sideAlbum()) close();
        }
        else open(entry);
    });
    new ResizeObserver(resize).observe(view);
    new MutationObserver(request).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
    window.addEventListener('site:languagechange',request);
    document.fonts?.addEventListener('loadingdone',request);
    if (matchMedia('(pointer: coarse)').matches) SiteI18n.text(view.querySelector('#earth-help'),'life.earthTouch');
    refresh();
    return {canvas, get active(){return active;}, select, refresh, redraw:request, switchTo, syncDesktopAlbum};
};
