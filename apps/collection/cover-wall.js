// Camera coordinates are in rows and nominal cover widths. Row boundaries
// stay fixed during zoom, even when the final rows have one fewer cover.
export function createWall() {
  const dialog = document.createElement("dialog");
  dialog.className = "cover-wall";
  const canvas = document.createElement("canvas");
  dialog.append(canvas);
  document.body.append(dialog);
  const ctx = canvas.getContext("2d", {alpha:false});
  const cameras = new Map(), touches = new Map(), cache = new Map(), pending = new Set();
  let items, camera, select, width, height, ratio, aspect, rows, cols;
  let frame, hold, single, lastTap, origin, moved, queue = [];
  const clamp = (x, min, max) => Math.max(min, Math.min(x, max));
  const start = row => Math.round(row * items.length / rows);
  const cellWidth = row => cols / (start(row + 1) - start(row));
  const fit = () => Math.min(width / cols, height / (rows * aspect));

  function render() {
    if (dialog.open && !frame) frame = requestAnimationFrame(draw);
  }

  function resize() {
    if (!dialog.open) return;
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    ratio = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    if (!camera.rows || camera.rows > items.length) {
      camera.rows = Math.min(items.length, Math.max(1,
        Math.round(Math.sqrt(items.length / (Math.max(width/height, 1.65) * aspect)))));
    }
    rows = camera.rows;
    cols = items.length / rows;
    camera.scale ||= Math.max(fit(), Math.min(width / 8, height / (2 * aspect)));
    move(0, 0);
  }

  function move(dx, dy, factor = 1, x = width/2, y = height/2) {
    const c = camera, old = c.scale;
    c.scale = clamp(old * factor, fit(), Math.max(fit(), height / aspect, width / 2));
    function offset(pos, anchor, delta, extent, screen) {
      const limit = screen - extent * c.scale;
      return limit >= 0 ? limit/2 : clamp(anchor + (pos - anchor) * c.scale/old + delta, limit, 0);
    }
    c.x = offset(c.x, x, dx, cols, width);
    c.y = offset(c.y, y, dy, rows * aspect, height);
    render();
  }

  // Store small decoded previews for the overview. Only retain a limited
  // number of enlarged images, and prioritize the current viewport.
  function pump() {
    while (dialog.open && pending.size < 6 && queue.length) {
      const {src, size} = queue.shift();
      if (pending.has(src) || cache.get(src)?.size >= size) continue;
      pending.add(src);
      const image = new Image();
      image.decoding = "async";
      image.onload = image.onerror = () => {
        pending.delete(src);
        if (image.naturalWidth) {
          const tile = document.createElement("canvas");
          tile.width = Math.min(image.naturalWidth, size);
          tile.height = Math.max(1, Math.round(tile.width * image.naturalHeight / image.naturalWidth));
          tile.getContext("2d").drawImage(image,0,0,tile.width,tile.height);
          cache.delete(src);
          cache.set(src,{tile,size});
        } else {
          if (!cache.has(src)) cache.set(src,{size:Infinity});
          else cache.get(src).size = Infinity;
        }
        render();
        pump();
      };
      if (src.startsWith("https://image.api.playstation.com/") || src.startsWith("https://store-images.s-microsoft.com/")) {
        const url = new URL(src);
        const width = Math.min(size,480);
        url.searchParams.set("w",width);
        if (url.hostname === "image.api.playstation.com") url.searchParams.set("h",width);
        image.src = url.href;
      } else image.src = src;
    }
  }

  function draw() {
    frame = 0;
    if (!dialog.open) return;
    const {x,y,scale} = camera;
    const h = scale * aspect;
    const px = n => Math.round(n * ratio);
    ctx.fillStyle = "#080808";
    ctx.fillRect(0,0,canvas.width,canvas.height);
    queue = [];
    const visible = new Set();
    for (let r = Math.floor(-Math.min(y,0)/h); r < rows && y+r*h < height; r++) {
      const w = cellWidth(r)*scale;
      const top = px(y+r*h), dh = px(y+(r+1)*h)-top;
      for (let j = Math.floor(-Math.min(x,0)/w); j < start(r+1)-start(r) && x+j*w < width; j++) {
        const {src} = items[start(r)+j];
        visible.add(src);
        const left = px(x+j*w), dw = px(x+(j+1)*w)-left;
        const entry = cache.get(src);
        const size = dw <= 96 ? 96 : dw <= 256 ? 256 : 720;
        if (!entry || entry.size < size) queue.push({src,size});
        const img = entry?.tile;
        if (!img) {
          ctx.fillStyle = (j+r)%2 ? "#15191f" : "#20242b";
          ctx.fillRect(left,top,dw,dh);
          continue;
        }
        const k = Math.max(dw/img.width, dh/img.height);
        ctx.drawImage(img,(img.width-dw/k)/2,(img.height-dh/k)/2,dw/k,dh/k,left,top,dw,dh);
        if ((src.startsWith("blob:") || src.includes("steamstatic.com/") || src.includes("/games/pc/")) && img.width>img.height) {
          ctx.fillStyle="rgba(0,0,0,.68)";
          ctx.fillRect(left,top,dw,dh);
          const banner=dw*img.height/img.width;
          ctx.drawImage(img,left,top+(dh-banner)/2,dw,banner);
        }
      }
    }
    let budget = 18000000;
    for (const [src,entry] of [...cache].reverse()) {
      if (!entry.tile) continue;
      budget -= entry.tile.width*entry.tile.height;
      if (budget < 0 && !visible.has(src)) cache.delete(src);
    }
    pump();
  }

  function gesture() {
    const [a,b=a] = touches.values();
    return {x:(a.x+b.x)/2,y:(a.y+b.y)/2,d:Math.hypot(a.x-b.x,a.y-b.y)};
  }
  function reset() {
    clearTimeout(hold);
    clearTimeout(single);
    touches.clear();
    lastTap = null;
  }
  function close() {
    reset();
    queue = [];
    dialog.close();
  }
  dialog.oncancel = e => { e.preventDefault(); close(); };
  canvas.oncontextmenu = e => e.preventDefault();
  canvas.onpointerdown = e => {
    if (e.button !== 0) return;
    canvas.setPointerCapture(e.pointerId);
    touches.set(e.pointerId,{x:e.clientX,y:e.clientY});
    clearTimeout(hold);
    clearTimeout(single);
    moved = touches.size > 1;
    if (!moved) {
      origin = gesture();
      hold = setTimeout(close,650);
    }
  };
  canvas.onpointermove = e => {
    if (!touches.has(e.pointerId)) return;
    const before = gesture();
    touches.set(e.pointerId,{x:e.clientX,y:e.clientY});
    const after = gesture();
    if (!moved && Math.hypot(after.x-origin.x,after.y-origin.y)<6) return;
    moved = true;
    clearTimeout(hold);
    move(after.x-before.x, after.y-before.y, before.d && after.d ? after.d/before.d : 1, before.x,before.y);
  };
  canvas.onpointercancel = reset;
  canvas.onpointerup = e => {
    clearTimeout(hold);
    if (!touches.delete(e.pointerId) || moved) return;
    const {x,y} = origin;
    if (lastTap && performance.now()-lastTap.time<310 && Math.hypot(x-lastTap.x,y-lastTap.y)<40) {
      lastTap = null;
      move(0,0,2,x,y);
      return;
    }
    const r = Math.floor((y-camera.y)/(camera.scale*aspect));
    if (r<0 || r>=rows) return;
    const j = Math.floor((x-camera.x)/(camera.scale*cellWidth(r)));
    if (j<0 || start(r)+j>=start(r+1)) return;
    const {item} = items[start(r)+j];
    lastTap = {x,y,time:performance.now()};
    single = setTimeout(() => { close(); select(item); },310);
  };
  canvas.addEventListener("wheel", e => {
    e.preventDefault();
    move(0,0,Math.exp(-e.deltaY*(e.ctrlKey ? .01 : .002)),e.clientX,e.clientY);
  },{passive:false});
  dialog.onkeydown = e => {
    if (e.key === "Home") move(0,0,0);
    if (e.key === "+" || e.key === "=") move(0,0,1.3);
    if (e.key === "-") move(0,0,1/1.3);
    if (e.key.startsWith("Arrow")) {
      e.preventDefault();
      move(({ArrowLeft:80,ArrowRight:-80})[e.key] || 0,({ArrowUp:80,ArrowDown:-80})[e.key] || 0);
    }
  };
  new ResizeObserver(resize).observe(canvas);
  return {
    open(kind, entries, onSelect) {
      if (!entries.length) return;
      for (const [src,entry] of cache) if (entry.size === Infinity) cache.delete(src);
      items = entries;
      select = onSelect;
      aspect = kind === "psplus" ? 1 : kind === "games" ? 4/3 : 1.5;
      camera = cameras.get(kind) || {x:0,y:0};
      cameras.set(kind,camera);
      dialog.setAttribute("aria-label",kind+" cover wall. Hold or press Escape to exit.");
      dialog.showModal();
      resize();
    }
  };
}
