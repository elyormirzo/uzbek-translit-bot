var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });

// worker.js
var SIG = 60;
var YAQIN = 260;
var UZOQ_MS = 3e3;
var son = /* @__PURE__ */ __name((v, a, b) => typeof v === "number" && v >= a && v <= b, "son");
var ism = /* @__PURE__ */ __name((s) => String(s ?? "").normalize("NFC").replace(/[^\p{L}\p{N} '‘’-]/gu, "").replace(/\s+/g, " ").trim().slice(0, 14) || "Mehmon", "ism");
var kod = /* @__PURE__ */ __name((s) => typeof s === "string" && /^[a-z0-9_]{1,16}$/i.test(s), "kod");
var worker_default = {
  async fetch(q, env) {
    const u = new URL(q.url);
    if (u.pathname === "/birga") {
      if (q.headers.get("Upgrade") !== "websocket") return Response.json({ bor: 1 }, { headers: { "Cache-Control": "no-store" } });
      const o = q.headers.get("Origin");
      if (o !== u.origin) return new Response("begona sayt", { status: 403 });
      const x = u.searchParams.get("xona") || "1";
      if (!/^([1-9]|[a-z0-9]{6,12})$/.test(x)) return new Response("xona", { status: 400 });
      return env.XONA.get(env.XONA.idFromName(x)).fetch(q);
    }
    if (u.pathname === "/") {
      u.pathname = "/bekat.html";
      return env.ASSETS.fetch(new Request(u, q));
    }
    return env.ASSETS.fetch(q);
  }
};
var Xona = class {
  static {
    __name(this, "Xona");
  }
  constructor(ctx) {
    this.ctx = ctx;
    this.H = /* @__PURE__ */ new Map();
    for (const ws of ctx.getWebSockets()) {
      const a = ws.deserializeAttachment();
      if (a) this.H.set(ws, { ...a, n: 0, t: 0, uz: 0 });
    }
  }
  async fetch() {
    const { 0: mijoz, 1: ws } = new WebSocketPair();
    this.ctx.acceptWebSocket(ws);
    if (this.H.size >= SIG) {
      ws.send('{"t":"tola"}');
      ws.close(4001, "tola");
    } else this.H.set(ws, { id: crypto.randomUUID().slice(0, 8), n: 0, t: 0, uz: 0 });
    return new Response(null, { status: 101, webSocket: mijoz });
  }
  hammaga(m, men, yaqin) {
    const s = JSON.stringify(m), a = men && this.H.get(men);
    for (const [w, h] of this.H) {
      if (w === men || !h.ism) continue;
      if (yaqin && !(h.p && a.p && Math.hypot(h.p[0] - a.p[0], h.p[1] - a.p[1]) < YAQIN)) continue;
      try {
        w.send(s);
      } catch {
      }
    }
  }
  esla(ws, h) {
    const { id, ism: ism2, q, k, tr, p } = h;
    ws.serializeAttachment({ id, ism: ism2, q, k, tr, p });
  }
  webSocketMessage(ws, s) {
    const h = this.H.get(ws);
    if (!h || typeof s !== "string" || s.length > 500) return;
    const v = Date.now();
    if (v - h.t > 1e3) {
      h.t = v;
      h.n = 0;
    }
    if (++h.n > 14) {
      if (h.n > 60) ws.close(4002, "kop");
      return;
    }
    let m;
    try {
      m = JSON.parse(s);
    } catch {
      return;
    }
    if (!m || typeof m !== "object") return;
    if (m.t === "k") {
      if (h.ism || !son(m.q, 0, 40)) return;
      h.ism = ism(m.ism);
      h.q = m.q | 0;
      h.k = (Array.isArray(m.k) ? m.k : []).filter(kod).slice(0, 8);
      ws.send(JSON.stringify({ t: "bor", id: h.id, L: [...this.H.values()].filter((x) => x.ism && x !== h).map(({ id, ism: ism2, q, k, tr, p }) => ({ id, ism: ism2, q, k, tr, p })) }));
      this.hammaga({ t: "ol", id: h.id, ism: h.ism, q: h.q, k: h.k }, ws);
      return this.esla(ws, h);
    }
    if (!h.ism) return;
    if (m.t === "p") {
      const p = m.p;
      if (!Array.isArray(p) || p.length !== 5 || !(son(p[0], -2e4, 2e4) && son(p[1], -2e4, 2e4) && son(p[2], -50, 200) && son(p[3], -10, 10) && son(p[4], -30, 40))) return;
      h.p = p;
      const M = { t: "p", id: h.id, p };
      if (v - h.uz > UZOQ_MS) {
        h.uz = v;
        this.hammaga(M, ws);
        this.esla(ws, h);
      } else this.hammaga(M, ws, 1);
      return;
    }
    if (m.t === "t") {
      const x = m.tr;
      h.tr = x && kod(x.id) ? { id: x.id, r: /^#[0-9a-f]{6}$/i.test(x.r) ? x.r : void 0, no: son(x.no, 1, 99) ? x.no | 0 : void 0 } : kod(x?.yo) ? { yo: x.yo } : null;
      this.hammaga({ t: "t", id: h.id, tr: h.tr }, ws);
      return this.esla(ws, h);
    }
    if (m.t === "g" && son(m.i, 0, 30)) {
      if (v - (h.gt || 0) < 1200) return;
      h.gt = v;
      const M = { t: "g", id: h.id, i: m.i | 0 };
      if (kod(m.kim)) {
        M.sizga = 1;
        for (const [w, o] of this.H) if (o.id === m.kim && o.ism) w.send(JSON.stringify(M));
      } else this.hammaga(M, ws, 1);
    }
  }
  ket(ws) {
    const h = this.H.get(ws);
    if (!h) return;
    this.H.delete(ws);
    if (h.ism) this.hammaga({ t: "ket", id: h.id });
  }
  webSocketClose(ws, kod2) {
    this.ket(ws);
    try {
      ws.close(kod2 === 1005 || kod2 === 1006 ? 1e3 : kod2);
    } catch {
    }
  }
  webSocketError(ws) {
    this.ket(ws);
  }
};

// ../../../../tmp/claude-0/s/614794341139/scratchpad/wr/node_modules/wrangler/templates/middleware/middleware-ensure-req-body-drained.ts
var drainBody = /* @__PURE__ */ __name(async (request, env, _ctx, middlewareCtx) => {
  try {
    return await middlewareCtx.next(request, env);
  } finally {
    try {
      if (request.body !== null && !request.bodyUsed) {
        const reader = request.body.getReader();
        while (!(await reader.read()).done) {
        }
      }
    } catch (e) {
      console.error("Failed to drain the unused request body.", e);
    }
  }
}, "drainBody");
var middleware_ensure_req_body_drained_default = drainBody;

// ../../../../tmp/claude-0/s/614794341139/scratchpad/wr/node_modules/wrangler/templates/middleware/middleware-miniflare3-json-error.ts
function reduceError(e) {
  return {
    name: e?.name,
    message: e?.message ?? String(e),
    stack: e?.stack,
    cause: e?.cause === void 0 ? void 0 : reduceError(e.cause)
  };
}
__name(reduceError, "reduceError");
var jsonError = /* @__PURE__ */ __name(async (request, env, _ctx, middlewareCtx) => {
  try {
    return await middlewareCtx.next(request, env);
  } catch (e) {
    const error = reduceError(e);
    const body = JSON.stringify(error);
    const headers = {
      "Content-Type": "application/json",
      "MF-Experimental-Error-Stack": "true"
    };
    const encoded = encodeURIComponent(body);
    if (encoded.length <= 8192) {
      headers["MF-Experimental-Error-Stack-Payload"] = encoded;
    }
    return new Response(body, { status: 500, headers });
  }
}, "jsonError");
var middleware_miniflare3_json_error_default = jsonError;

// .wrangler/tmp/bundle-Pt3zLq/middleware-insertion-facade.js
var __INTERNAL_WRANGLER_MIDDLEWARE__ = [
  middleware_ensure_req_body_drained_default,
  middleware_miniflare3_json_error_default
];
var middleware_insertion_facade_default = worker_default;

// ../../../../tmp/claude-0/s/614794341139/scratchpad/wr/node_modules/wrangler/templates/middleware/common.ts
var __facade_middleware__ = [];
function __facade_register__(...args) {
  __facade_middleware__.push(...args.flat());
}
__name(__facade_register__, "__facade_register__");
function __facade_invokeChain__(request, env, ctx, dispatch, middlewareChain) {
  const [head, ...tail] = middlewareChain;
  const middlewareCtx = {
    dispatch,
    next(newRequest, newEnv) {
      return __facade_invokeChain__(newRequest, newEnv, ctx, dispatch, tail);
    }
  };
  return head(request, env, ctx, middlewareCtx);
}
__name(__facade_invokeChain__, "__facade_invokeChain__");
function __facade_invoke__(request, env, ctx, dispatch, finalMiddleware) {
  return __facade_invokeChain__(request, env, ctx, dispatch, [
    ...__facade_middleware__,
    finalMiddleware
  ]);
}
__name(__facade_invoke__, "__facade_invoke__");

// .wrangler/tmp/bundle-Pt3zLq/middleware-loader.entry.ts
var __Facade_ScheduledController__ = class ___Facade_ScheduledController__ {
  constructor(scheduledTime, cron, noRetry) {
    this.scheduledTime = scheduledTime;
    this.cron = cron;
    this.#noRetry = noRetry;
  }
  scheduledTime;
  cron;
  static {
    __name(this, "__Facade_ScheduledController__");
  }
  #noRetry;
  noRetry() {
    if (!(this instanceof ___Facade_ScheduledController__)) {
      throw new TypeError("Illegal invocation");
    }
    this.#noRetry();
  }
};
function wrapExportedHandler(worker) {
  if (__INTERNAL_WRANGLER_MIDDLEWARE__ === void 0 || __INTERNAL_WRANGLER_MIDDLEWARE__.length === 0) {
    return worker;
  }
  for (const middleware of __INTERNAL_WRANGLER_MIDDLEWARE__) {
    __facade_register__(middleware);
  }
  const fetchDispatcher = /* @__PURE__ */ __name(function(request, env, ctx) {
    if (worker.fetch === void 0) {
      throw new Error("Handler does not export a fetch() function.");
    }
    return worker.fetch(request, env, ctx);
  }, "fetchDispatcher");
  return {
    ...worker,
    fetch(request, env, ctx) {
      const dispatcher = /* @__PURE__ */ __name(function(type, init) {
        if (type === "scheduled" && worker.scheduled !== void 0) {
          const controller = new __Facade_ScheduledController__(
            Date.now(),
            init.cron ?? "",
            () => {
            }
          );
          return worker.scheduled(controller, env, ctx);
        }
      }, "dispatcher");
      return __facade_invoke__(request, env, ctx, dispatcher, fetchDispatcher);
    }
  };
}
__name(wrapExportedHandler, "wrapExportedHandler");
function wrapWorkerEntrypoint(klass) {
  if (__INTERNAL_WRANGLER_MIDDLEWARE__ === void 0 || __INTERNAL_WRANGLER_MIDDLEWARE__.length === 0) {
    return klass;
  }
  for (const middleware of __INTERNAL_WRANGLER_MIDDLEWARE__) {
    __facade_register__(middleware);
  }
  return class extends klass {
    #fetchDispatcher = /* @__PURE__ */ __name((request, env, ctx) => {
      this.env = env;
      this.ctx = ctx;
      if (super.fetch === void 0) {
        throw new Error("Entrypoint class does not define a fetch() function.");
      }
      return super.fetch(request);
    }, "#fetchDispatcher");
    #dispatcher = /* @__PURE__ */ __name((type, init) => {
      if (type === "scheduled" && super.scheduled !== void 0) {
        const controller = new __Facade_ScheduledController__(
          Date.now(),
          init.cron ?? "",
          () => {
          }
        );
        return super.scheduled(controller);
      }
    }, "#dispatcher");
    fetch(request) {
      return __facade_invoke__(
        request,
        this.env,
        this.ctx,
        this.#dispatcher,
        this.#fetchDispatcher
      );
    }
  };
}
__name(wrapWorkerEntrypoint, "wrapWorkerEntrypoint");
var WRAPPED_ENTRY;
if (typeof middleware_insertion_facade_default === "object") {
  WRAPPED_ENTRY = wrapExportedHandler(middleware_insertion_facade_default);
} else if (typeof middleware_insertion_facade_default === "function") {
  WRAPPED_ENTRY = wrapWorkerEntrypoint(middleware_insertion_facade_default);
}
var middleware_loader_entry_default = WRAPPED_ENTRY;
export {
  Xona,
  __INTERNAL_WRANGLER_MIDDLEWARE__,
  middleware_loader_entry_default as default
};
//# sourceMappingURL=worker.js.map
