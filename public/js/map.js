/* One small map interface with two engines behind it:
   OpenStreetMap (Leaflet) is the standard map. Google Maps is used only if a key is set in config.js.
   If no tiles can load at all, a labelled sketch of Patna district is drawn. */
window.HLMap = (function () {
  const PATNA = { lat: 25.6, lng: 85.12 };
  const GANGA = [[25.70, 84.78], [25.695, 84.92], [25.672, 85.02], [25.655, 85.10], [25.634, 85.16], [25.607, 85.22], [25.566, 85.30], [25.53, 85.40], [25.512, 85.52], [25.508, 85.65], [25.478, 85.78], [25.425, 85.92], [25.37, 86.0]];
  const OSM = '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> contributors';
  const uri = svg => "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  let googleReady = null;

  function loadGoogle(key) {
    return googleReady ||= new Promise((ok, bad) => {
      window.__hlMapReady = ok;
      window.gm_authFailure = () => window.dispatchEvent(new Event("hl-map-key"));
      const s = document.createElement("script");
      s.src = "https://maps.googleapis.com/maps/api/js?v=weekly&loading=async&region=IN&callback=__hlMapReady&key=" + encodeURIComponent(key);
      s.async = true; s.onerror = () => bad(new Error("Google Maps could not load"));
      document.head.append(s);
      setTimeout(() => bad(new Error("Google Maps took too long")), 15000);
    });
  }

  async function google(el, o) {
    await loadGoogle(HL_CONFIG.googleMapsKey);
    const G = window.google.maps;
    const m = new G.Map(el, {
      center: o.center || PATNA, zoom: o.zoom || 11, gestureHandling: "greedy", clickableIcons: false,
      streetViewControl: false, fullscreenControl: false, mapTypeControl: true,
      mapTypeId: o.satellite ? "hybrid" : "roadmap"
    });
    let pins = [];
    if (o.onZoom) m.addListener("zoom_changed", () => o.onZoom(m.getZoom()));
    if (o.onClick) m.addListener("click", e => o.onClick({ lat: e.latLng.lat(), lng: e.latLng.lng() }));
    return {
      kind: "google",
      pins(list) {
        pins.forEach(p => p.setMap(null));
        pins = list.map(p => {
          const k = new G.Marker({
            map: m, position: { lat: p.lat, lng: p.lng }, title: p.title, draggable: !!p.onDrag, zIndex: p.z || 1,
            icon: { url: uri(p.svg), scaledSize: new G.Size(p.w, p.h), anchor: new G.Point(p.ax, p.ay) }
          });
          if (p.onClick) k.addListener("click", p.onClick);
          if (p.onDrag) k.addListener("dragend", e => p.onDrag({ lat: e.latLng.lat(), lng: e.latLng.lng() }));
          return k;
        });
      },
      view(l, z) { m.setCenter(l); if (z) m.setZoom(z); },
      fit(pts) {
        if (!pts.length) return;
        if (pts.length === 1) return this.view(pts[0], 15);
        const b = new G.LatLngBounds(); pts.forEach(p => b.extend(p)); m.fitBounds(b, 50);
      },
      zoom: () => m.getZoom(), resize() {}, destroy() { G.event.clearInstanceListeners(m); }
    };
  }

  function osm(el, o) {
    const m = L.map(el, { zoomControl: false, attributionControl: true }).setView(o.center || PATNA, o.zoom || 11);
    L.control.zoom({ position: "bottomright" }).addTo(m);
    m.attributionControl.setPrefix(false);
    const layer = L.layerGroup().addTo(m);
    let good = false, drawn = false, dead = false;
    const sketch = () => {
      if (good || drawn || dead) return; drawn = true;
      el.classList.add("sketch"); const names = m.createPane("names"); names.style.zIndex = 450;
      const crowd = () => { names.style.display = m.getZoom() < 11 ? "none" : ""; }; m.on("zoomend", crowd); crowd();
      m.attributionControl.removeAttribution(OSM);
      L.polyline(GANGA, { color: "#8fc3e8", weight: 22, interactive: false, lineCap: "round", lineJoin: "round" }).addTo(m);
      const tag = (ll, t, c) => L.marker(ll, { pane: "names", interactive: false, keyboard: false, icon: L.divIcon({ className: "", html: `<span class="mlabel ${c || ""}">${U.esc(T(t))}</span>`, iconSize: [0, 0] }) }).addTo(m);
      tag([25.655, 85.10], "Ganga", "river");
      DEFAULT_AREAS.forEach(a => tag([a.lat, a.lng], a.name.replace(" Circle", "")));
      m.attributionControl.addAttribution(T("Sketch map"));
    };
    if (HL_CONFIG.preview || window.claude) sketch();                    // preview page: outside map tiles are blocked there
    else L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 19, attribution: OSM })
      .on("tileload", () => { good = true; }).on("tileerror", () => setTimeout(sketch, 1500)).addTo(m);
    if (o.onZoom) m.on("zoomend", () => o.onZoom(m.getZoom()));
    if (o.onClick) m.on("click", e => o.onClick({ lat: e.latlng.lat, lng: e.latlng.lng }));
    const ro = new ResizeObserver(() => m.invalidateSize()); ro.observe(el);
    return {
      kind: "osm",
      pins(list) {
        layer.clearLayers();
        list.forEach(p => {
          const k = L.marker([p.lat, p.lng], {
            title: p.title, alt: p.title, draggable: !!p.onDrag, zIndexOffset: (p.z || 0) * 1000,
            icon: L.icon({ iconUrl: uri(p.svg), iconSize: [p.w, p.h], iconAnchor: [p.ax, p.ay] })
          }).addTo(layer);
          if (p.onClick) k.on("click", p.onClick);
          if (p.onDrag) k.on("dragend", () => { const l = k.getLatLng(); p.onDrag({ lat: l.lat, lng: l.lng }); });
        });
      },
      view(l, z) { m.setView([l.lat, l.lng], z || m.getZoom(), { animate: false }); },
      fit(pts) {
        if (!pts.length) return;
        if (pts.length === 1) return this.view(pts[0], 15);
        m.fitBounds(pts.map(p => [p.lat, p.lng]), { padding: [50, 50], maxZoom: 15, animate: false });
      },
      zoom: () => m.getZoom(), resize() { m.invalidateSize(); }, destroy() { dead = true; ro.disconnect(); m.remove(); }
    };
  }

  return {
    PATNA,
    async create(el, o = {}) {
      if (HL_CONFIG.googleMapsKey) {
        try { return await google(el, o); }
        catch (e) { console.warn(e); el.innerHTML = ""; }
      }
      return osm(el, o);
    },
    pinSvg(color, mark) {
      return `<svg xmlns="http://www.w3.org/2000/svg" width="34" height="44" viewBox="0 0 34 44"><path d="M17 43C17 43 32 27 32 16A15 15 0 0 0 2 16C2 27 17 43 17 43Z" fill="${color}" stroke="#fff" stroke-width="2.5"/>${mark === "land"
        ? '<path d="M10 10h14v13H10zM17 10v13M10 16.5h14" fill="none" stroke="#fff" stroke-width="2"/>'
        : mark === "homes" ? '<path d="M11 23V9h7v14M18 14h6v9M9 23h16M14 13h1M14 17h1" fill="none" stroke="#fff" stroke-width="2"/>'
          : '<circle cx="17" cy="16" r="5" fill="#fff"/>'}</svg>`;
    },
    /* Moves overlapping area labels apart. Works in screen pixels at the given zoom. */
    spread(list, zoom) {
      const k = 256 * 2 ** zoom / 360;
      const b = list.map(p => ({ p, x: p.lng * k, y: -p.lat * k / Math.cos(p.lat * Math.PI / 180) }));
      b.forEach(o => { o.x0 = o.x; o.y0 = o.y; });
      for (let n = 0; n < 80; n++) for (let i = 0; i < b.length; i++) for (let j = i + 1; j < b.length; j++) {
        const A = b[i], B = b[j], dx = B.x - A.x, dy = B.y - A.y, ox = (A.p.w + B.p.w) / 2 + 3 - Math.abs(dx), oy = (A.p.h + B.p.h) / 2 + 3 - Math.abs(dy);
        if (ox <= 0 || oy <= 0) continue;
        if (ox < oy) { const s = (dx < 0 ? -1 : 1) * ox / 2; A.x -= s; B.x += s; } else { const s = (dy < 0 ? -1 : 1) * oy / 2; A.y -= s; B.y += s; }
      }
      b.forEach(o => { o.p.ax -= o.x - o.x0; o.p.ay -= o.y - o.y0; });
      return list;
    },
    bubbleSvg(name, land, homes) {
      const n = (name = T(name)).length > 15 ? name.slice(0, 14) + "…" : name, w = Math.max(land && homes ? 116 : 74, n.length * 7.6 + 24), h = 46;
      const parts = [land && ["#b45f06", T(land + " land")], homes && ["#1d4ed8", T(homes + (homes > 1 ? " homes" : " home"))]].filter(Boolean);
      const cw = w / parts.length;
      return { w, h, svg: `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" font-family="Figtree,Noto Sans Devanagari,Arial,sans-serif"><clipPath id="c"><rect x="1" y="1" width="${w - 2}" height="${h - 2}" rx="8"/></clipPath><g clip-path="url(#c)"><rect width="${w}" height="${h}" fill="#14191f"/>${parts.map((p, i) => `<rect x="${i * cw}" y="23" width="${cw}" height="23" fill="${p[0]}"/><text x="${i * cw + cw / 2}" y="38" fill="#fff" font-size="${parts.length > 1 && cw < 50 ? 10 : 12}" font-weight="700" text-anchor="middle">${p[1]}</text>`).join("")}<text x="${w / 2}" y="16.5" fill="#fff" font-size="12.5" font-weight="700" text-anchor="middle">${U.esc(n)}</text></g><rect x="1" y="1" width="${w - 2}" height="${h - 2}" rx="8" fill="none" stroke="#fff" stroke-width="2"/></svg>` };
    }
  };
})();
