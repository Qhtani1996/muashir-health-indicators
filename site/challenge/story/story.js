var sf = { exports: {} }, Ll = {}, af = { exports: {} }, O = {};
/**
 * @license React
 * react.production.min.js
 *
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */
var ri = Symbol.for("react.element"), Ap = Symbol.for("react.portal"), jp = Symbol.for("react.fragment"), Rp = Symbol.for("react.strict_mode"), Lp = Symbol.for("react.profiler"), Ip = Symbol.for("react.provider"), Fp = Symbol.for("react.context"), Op = Symbol.for("react.forward_ref"), Dp = Symbol.for("react.suspense"), Up = Symbol.for("react.memo"), Hp = Symbol.for("react.lazy"), pa = Symbol.iterator;
function Bp(e) {
  return e === null || typeof e != "object" ? null : (e = pa && e[pa] || e["@@iterator"], typeof e == "function" ? e : null);
}
var cf = { isMounted: function() {
  return !1;
}, enqueueForceUpdate: function() {
}, enqueueReplaceState: function() {
}, enqueueSetState: function() {
} }, ff = Object.assign, df = {};
function rr(e, t, n) {
  this.props = e, this.context = t, this.refs = df, this.updater = n || cf;
}
rr.prototype.isReactComponent = {};
rr.prototype.setState = function(e, t) {
  if (typeof e != "object" && typeof e != "function" && e != null) throw Error("setState(...): takes an object of state variables to update or a function which returns an object of state variables.");
  this.updater.enqueueSetState(this, e, t, "setState");
};
rr.prototype.forceUpdate = function(e) {
  this.updater.enqueueForceUpdate(this, e, "forceUpdate");
};
function hf() {
}
hf.prototype = rr.prototype;
function es(e, t, n) {
  this.props = e, this.context = t, this.refs = df, this.updater = n || cf;
}
var ts = es.prototype = new hf();
ts.constructor = es;
ff(ts, rr.prototype);
ts.isPureReactComponent = !0;
var ma = Array.isArray, pf = Object.prototype.hasOwnProperty, ns = { current: null }, mf = { key: !0, ref: !0, __self: !0, __source: !0 };
function yf(e, t, n) {
  var r, i = {}, l = null, o = null;
  if (t != null) for (r in t.ref !== void 0 && (o = t.ref), t.key !== void 0 && (l = "" + t.key), t) pf.call(t, r) && !mf.hasOwnProperty(r) && (i[r] = t[r]);
  var u = arguments.length - 2;
  if (u === 1) i.children = n;
  else if (1 < u) {
    for (var s = Array(u), a = 0; a < u; a++) s[a] = arguments[a + 2];
    i.children = s;
  }
  if (e && e.defaultProps) for (r in u = e.defaultProps, u) i[r] === void 0 && (i[r] = u[r]);
  return { $$typeof: ri, type: e, key: l, ref: o, props: i, _owner: ns.current };
}
function Vp(e, t) {
  return { $$typeof: ri, type: e.type, key: t, ref: e.ref, props: e.props, _owner: e._owner };
}
function rs(e) {
  return typeof e == "object" && e !== null && e.$$typeof === ri;
}
function Wp(e) {
  var t = { "=": "=0", ":": "=2" };
  return "$" + e.replace(/[=:]/g, function(n) {
    return t[n];
  });
}
var ya = /\/+/g;
function uo(e, t) {
  return typeof e == "object" && e !== null && e.key != null ? Wp("" + e.key) : t.toString(36);
}
function ji(e, t, n, r, i) {
  var l = typeof e;
  (l === "undefined" || l === "boolean") && (e = null);
  var o = !1;
  if (e === null) o = !0;
  else switch (l) {
    case "string":
    case "number":
      o = !0;
      break;
    case "object":
      switch (e.$$typeof) {
        case ri:
        case Ap:
          o = !0;
      }
  }
  if (o) return o = e, i = i(o), e = r === "" ? "." + uo(o, 0) : r, ma(i) ? (n = "", e != null && (n = e.replace(ya, "$&/") + "/"), ji(i, t, n, "", function(a) {
    return a;
  })) : i != null && (rs(i) && (i = Vp(i, n + (!i.key || o && o.key === i.key ? "" : ("" + i.key).replace(ya, "$&/") + "/") + e)), t.push(i)), 1;
  if (o = 0, r = r === "" ? "." : r + ":", ma(e)) for (var u = 0; u < e.length; u++) {
    l = e[u];
    var s = r + uo(l, u);
    o += ji(l, t, n, s, i);
  }
  else if (s = Bp(e), typeof s == "function") for (e = s.call(e), u = 0; !(l = e.next()).done; ) l = l.value, s = r + uo(l, u++), o += ji(l, t, n, s, i);
  else if (l === "object") throw t = String(e), Error("Objects are not valid as a React child (found: " + (t === "[object Object]" ? "object with keys {" + Object.keys(e).join(", ") + "}" : t) + "). If you meant to render a collection of children, use an array instead.");
  return o;
}
function ci(e, t, n) {
  if (e == null) return e;
  var r = [], i = 0;
  return ji(e, r, "", "", function(l) {
    return t.call(n, l, i++);
  }), r;
}
function Qp(e) {
  if (e._status === -1) {
    var t = e._result;
    t = t(), t.then(function(n) {
      (e._status === 0 || e._status === -1) && (e._status = 1, e._result = n);
    }, function(n) {
      (e._status === 0 || e._status === -1) && (e._status = 2, e._result = n);
    }), e._status === -1 && (e._status = 0, e._result = t);
  }
  if (e._status === 1) return e._result.default;
  throw e._result;
}
var we = { current: null }, Ri = { transition: null }, Xp = { ReactCurrentDispatcher: we, ReactCurrentBatchConfig: Ri, ReactCurrentOwner: ns };
function gf() {
  throw Error("act(...) is not supported in production builds of React.");
}
O.Children = { map: ci, forEach: function(e, t, n) {
  ci(e, function() {
    t.apply(this, arguments);
  }, n);
}, count: function(e) {
  var t = 0;
  return ci(e, function() {
    t++;
  }), t;
}, toArray: function(e) {
  return ci(e, function(t) {
    return t;
  }) || [];
}, only: function(e) {
  if (!rs(e)) throw Error("React.Children.only expected to receive a single React element child.");
  return e;
} };
O.Component = rr;
O.Fragment = jp;
O.Profiler = Lp;
O.PureComponent = es;
O.StrictMode = Rp;
O.Suspense = Dp;
O.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED = Xp;
O.act = gf;
O.cloneElement = function(e, t, n) {
  if (e == null) throw Error("React.cloneElement(...): The argument must be a React element, but you passed " + e + ".");
  var r = ff({}, e.props), i = e.key, l = e.ref, o = e._owner;
  if (t != null) {
    if (t.ref !== void 0 && (l = t.ref, o = ns.current), t.key !== void 0 && (i = "" + t.key), e.type && e.type.defaultProps) var u = e.type.defaultProps;
    for (s in t) pf.call(t, s) && !mf.hasOwnProperty(s) && (r[s] = t[s] === void 0 && u !== void 0 ? u[s] : t[s]);
  }
  var s = arguments.length - 2;
  if (s === 1) r.children = n;
  else if (1 < s) {
    u = Array(s);
    for (var a = 0; a < s; a++) u[a] = arguments[a + 2];
    r.children = u;
  }
  return { $$typeof: ri, type: e.type, key: i, ref: l, props: r, _owner: o };
};
O.createContext = function(e) {
  return e = { $$typeof: Fp, _currentValue: e, _currentValue2: e, _threadCount: 0, Provider: null, Consumer: null, _defaultValue: null, _globalName: null }, e.Provider = { $$typeof: Ip, _context: e }, e.Consumer = e;
};
O.createElement = yf;
O.createFactory = function(e) {
  var t = yf.bind(null, e);
  return t.type = e, t;
};
O.createRef = function() {
  return { current: null };
};
O.forwardRef = function(e) {
  return { $$typeof: Op, render: e };
};
O.isValidElement = rs;
O.lazy = function(e) {
  return { $$typeof: Hp, _payload: { _status: -1, _result: e }, _init: Qp };
};
O.memo = function(e, t) {
  return { $$typeof: Up, type: e, compare: t === void 0 ? null : t };
};
O.startTransition = function(e) {
  var t = Ri.transition;
  Ri.transition = {};
  try {
    e();
  } finally {
    Ri.transition = t;
  }
};
O.unstable_act = gf;
O.useCallback = function(e, t) {
  return we.current.useCallback(e, t);
};
O.useContext = function(e) {
  return we.current.useContext(e);
};
O.useDebugValue = function() {
};
O.useDeferredValue = function(e) {
  return we.current.useDeferredValue(e);
};
O.useEffect = function(e, t) {
  return we.current.useEffect(e, t);
};
O.useId = function() {
  return we.current.useId();
};
O.useImperativeHandle = function(e, t, n) {
  return we.current.useImperativeHandle(e, t, n);
};
O.useInsertionEffect = function(e, t) {
  return we.current.useInsertionEffect(e, t);
};
O.useLayoutEffect = function(e, t) {
  return we.current.useLayoutEffect(e, t);
};
O.useMemo = function(e, t) {
  return we.current.useMemo(e, t);
};
O.useReducer = function(e, t, n) {
  return we.current.useReducer(e, t, n);
};
O.useRef = function(e) {
  return we.current.useRef(e);
};
O.useState = function(e) {
  return we.current.useState(e);
};
O.useSyncExternalStore = function(e, t, n) {
  return we.current.useSyncExternalStore(e, t, n);
};
O.useTransition = function() {
  return we.current.useTransition();
};
O.version = "18.3.1";
af.exports = O;
var W = af.exports;
/**
 * @license React
 * react-jsx-runtime.production.min.js
 *
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */
var Yp = W, Kp = Symbol.for("react.element"), Gp = Symbol.for("react.fragment"), qp = Object.prototype.hasOwnProperty, Zp = Yp.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED.ReactCurrentOwner, Jp = { key: !0, ref: !0, __self: !0, __source: !0 };
function vf(e, t, n) {
  var r, i = {}, l = null, o = null;
  n !== void 0 && (l = "" + n), t.key !== void 0 && (l = "" + t.key), t.ref !== void 0 && (o = t.ref);
  for (r in t) qp.call(t, r) && !Jp.hasOwnProperty(r) && (i[r] = t[r]);
  if (e && e.defaultProps) for (r in t = e.defaultProps, t) i[r] === void 0 && (i[r] = t[r]);
  return { $$typeof: Kp, type: e, key: l, ref: o, props: i, _owner: Zp.current };
}
Ll.Fragment = Gp;
Ll.jsx = vf;
Ll.jsxs = vf;
sf.exports = Ll;
var w = sf.exports, _f = { exports: {} }, Ie = {}, xf = { exports: {} }, wf = {};
/**
 * @license React
 * scheduler.production.min.js
 *
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */
(function(e) {
  function t(z, _) {
    var T = z.length;
    z.push(_);
    e: for (; 0 < T; ) {
      var D = T - 1 >>> 1, re = z[D];
      if (0 < i(re, _)) z[D] = _, z[T] = re, T = D;
      else break e;
    }
  }
  function n(z) {
    return z.length === 0 ? null : z[0];
  }
  function r(z) {
    if (z.length === 0) return null;
    var _ = z[0], T = z.pop();
    if (T !== _) {
      z[0] = T;
      e: for (var D = 0, re = z.length, $t = re >>> 1; D < $t; ) {
        var Tt = 2 * (D + 1) - 1, xn = z[Tt], k = Tt + 1, U = z[k];
        if (0 > i(xn, T)) k < re && 0 > i(U, xn) ? (z[D] = U, z[k] = T, D = k) : (z[D] = xn, z[Tt] = T, D = Tt);
        else if (k < re && 0 > i(U, T)) z[D] = U, z[k] = T, D = k;
        else break e;
      }
    }
    return _;
  }
  function i(z, _) {
    var T = z.sortIndex - _.sortIndex;
    return T !== 0 ? T : z.id - _.id;
  }
  if (typeof performance == "object" && typeof performance.now == "function") {
    var l = performance;
    e.unstable_now = function() {
      return l.now();
    };
  } else {
    var o = Date, u = o.now();
    e.unstable_now = function() {
      return o.now() - u;
    };
  }
  var s = [], a = [], d = 1, c = null, f = 3, p = !1, v = !1, g = !1, C = typeof setTimeout == "function" ? setTimeout : null, m = typeof clearTimeout == "function" ? clearTimeout : null, h = typeof setImmediate < "u" ? setImmediate : null;
  typeof navigator < "u" && navigator.scheduling !== void 0 && navigator.scheduling.isInputPending !== void 0 && navigator.scheduling.isInputPending.bind(navigator.scheduling);
  function y(z) {
    for (var _ = n(a); _ !== null; ) {
      if (_.callback === null) r(a);
      else if (_.startTime <= z) r(a), _.sortIndex = _.expirationTime, t(s, _);
      else break;
      _ = n(a);
    }
  }
  function x(z) {
    if (g = !1, y(z), !v) if (n(s) !== null) v = !0, Oe(S);
    else {
      var _ = n(a);
      _ !== null && Pe(x, _.startTime - z);
    }
  }
  function S(z, _) {
    v = !1, g && (g = !1, m(P), P = -1), p = !0;
    var T = f;
    try {
      for (y(_), c = n(s); c !== null && (!(c.expirationTime > _) || z && !N()); ) {
        var D = c.callback;
        if (typeof D == "function") {
          c.callback = null, f = c.priorityLevel;
          var re = D(c.expirationTime <= _);
          _ = e.unstable_now(), typeof re == "function" ? c.callback = re : c === n(s) && r(s), y(_);
        } else r(s);
        c = n(s);
      }
      if (c !== null) var $t = !0;
      else {
        var Tt = n(a);
        Tt !== null && Pe(x, Tt.startTime - _), $t = !1;
      }
      return $t;
    } finally {
      c = null, f = T, p = !1;
    }
  }
  var E = !1, $ = null, P = -1, L = 5, j = -1;
  function N() {
    return !(e.unstable_now() - j < L);
  }
  function A() {
    if ($ !== null) {
      var z = e.unstable_now();
      j = z;
      var _ = !0;
      try {
        _ = $(!0, z);
      } finally {
        _ ? X() : (E = !1, $ = null);
      }
    } else E = !1;
  }
  var X;
  if (typeof h == "function") X = function() {
    h(A);
  };
  else if (typeof MessageChannel < "u") {
    var I = new MessageChannel(), q = I.port2;
    I.port1.onmessage = A, X = function() {
      q.postMessage(null);
    };
  } else X = function() {
    C(A, 0);
  };
  function Oe(z) {
    $ = z, E || (E = !0, X());
  }
  function Pe(z, _) {
    P = C(function() {
      z(e.unstable_now());
    }, _);
  }
  e.unstable_IdlePriority = 5, e.unstable_ImmediatePriority = 1, e.unstable_LowPriority = 4, e.unstable_NormalPriority = 3, e.unstable_Profiling = null, e.unstable_UserBlockingPriority = 2, e.unstable_cancelCallback = function(z) {
    z.callback = null;
  }, e.unstable_continueExecution = function() {
    v || p || (v = !0, Oe(S));
  }, e.unstable_forceFrameRate = function(z) {
    0 > z || 125 < z ? console.error("forceFrameRate takes a positive int between 0 and 125, forcing frame rates higher than 125 fps is not supported") : L = 0 < z ? Math.floor(1e3 / z) : 5;
  }, e.unstable_getCurrentPriorityLevel = function() {
    return f;
  }, e.unstable_getFirstCallbackNode = function() {
    return n(s);
  }, e.unstable_next = function(z) {
    switch (f) {
      case 1:
      case 2:
      case 3:
        var _ = 3;
        break;
      default:
        _ = f;
    }
    var T = f;
    f = _;
    try {
      return z();
    } finally {
      f = T;
    }
  }, e.unstable_pauseExecution = function() {
  }, e.unstable_requestPaint = function() {
  }, e.unstable_runWithPriority = function(z, _) {
    switch (z) {
      case 1:
      case 2:
      case 3:
      case 4:
      case 5:
        break;
      default:
        z = 3;
    }
    var T = f;
    f = z;
    try {
      return _();
    } finally {
      f = T;
    }
  }, e.unstable_scheduleCallback = function(z, _, T) {
    var D = e.unstable_now();
    switch (typeof T == "object" && T !== null ? (T = T.delay, T = typeof T == "number" && 0 < T ? D + T : D) : T = D, z) {
      case 1:
        var re = -1;
        break;
      case 2:
        re = 250;
        break;
      case 5:
        re = 1073741823;
        break;
      case 4:
        re = 1e4;
        break;
      default:
        re = 5e3;
    }
    return re = T + re, z = { id: d++, callback: _, priorityLevel: z, startTime: T, expirationTime: re, sortIndex: -1 }, T > D ? (z.sortIndex = T, t(a, z), n(s) === null && z === n(a) && (g ? (m(P), P = -1) : g = !0, Pe(x, T - D))) : (z.sortIndex = re, t(s, z), v || p || (v = !0, Oe(S))), z;
  }, e.unstable_shouldYield = N, e.unstable_wrapCallback = function(z) {
    var _ = f;
    return function() {
      var T = f;
      f = _;
      try {
        return z.apply(this, arguments);
      } finally {
        f = T;
      }
    };
  };
})(wf);
xf.exports = wf;
var bp = xf.exports;
/**
 * @license React
 * react-dom.production.min.js
 *
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */
var e0 = W, Re = bp;
function M(e) {
  for (var t = "https://reactjs.org/docs/error-decoder.html?invariant=" + e, n = 1; n < arguments.length; n++) t += "&args[]=" + encodeURIComponent(arguments[n]);
  return "Minified React error #" + e + "; visit " + t + " for the full message or use the non-minified dev environment for full errors and additional helpful warnings.";
}
var kf = /* @__PURE__ */ new Set(), Ir = {};
function vn(e, t) {
  Wn(e, t), Wn(e + "Capture", t);
}
function Wn(e, t) {
  for (Ir[e] = t, e = 0; e < t.length; e++) kf.add(t[e]);
}
var kt = !(typeof window > "u" || typeof window.document > "u" || typeof window.document.createElement > "u"), Qo = Object.prototype.hasOwnProperty, t0 = /^[:A-Z_a-z\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u02FF\u0370-\u037D\u037F-\u1FFF\u200C-\u200D\u2070-\u218F\u2C00-\u2FEF\u3001-\uD7FF\uF900-\uFDCF\uFDF0-\uFFFD][:A-Z_a-z\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u02FF\u0370-\u037D\u037F-\u1FFF\u200C-\u200D\u2070-\u218F\u2C00-\u2FEF\u3001-\uD7FF\uF900-\uFDCF\uFDF0-\uFFFD\-.0-9\u00B7\u0300-\u036F\u203F-\u2040]*$/, ga = {}, va = {};
function n0(e) {
  return Qo.call(va, e) ? !0 : Qo.call(ga, e) ? !1 : t0.test(e) ? va[e] = !0 : (ga[e] = !0, !1);
}
function r0(e, t, n, r) {
  if (n !== null && n.type === 0) return !1;
  switch (typeof t) {
    case "function":
    case "symbol":
      return !0;
    case "boolean":
      return r ? !1 : n !== null ? !n.acceptsBooleans : (e = e.toLowerCase().slice(0, 5), e !== "data-" && e !== "aria-");
    default:
      return !1;
  }
}
function i0(e, t, n, r) {
  if (t === null || typeof t > "u" || r0(e, t, n, r)) return !0;
  if (r) return !1;
  if (n !== null) switch (n.type) {
    case 3:
      return !t;
    case 4:
      return t === !1;
    case 5:
      return isNaN(t);
    case 6:
      return isNaN(t) || 1 > t;
  }
  return !1;
}
function ke(e, t, n, r, i, l, o) {
  this.acceptsBooleans = t === 2 || t === 3 || t === 4, this.attributeName = r, this.attributeNamespace = i, this.mustUseProperty = n, this.propertyName = e, this.type = t, this.sanitizeURL = l, this.removeEmptyString = o;
}
var pe = {};
"children dangerouslySetInnerHTML defaultValue defaultChecked innerHTML suppressContentEditableWarning suppressHydrationWarning style".split(" ").forEach(function(e) {
  pe[e] = new ke(e, 0, !1, e, null, !1, !1);
});
[["acceptCharset", "accept-charset"], ["className", "class"], ["htmlFor", "for"], ["httpEquiv", "http-equiv"]].forEach(function(e) {
  var t = e[0];
  pe[t] = new ke(t, 1, !1, e[1], null, !1, !1);
});
["contentEditable", "draggable", "spellCheck", "value"].forEach(function(e) {
  pe[e] = new ke(e, 2, !1, e.toLowerCase(), null, !1, !1);
});
["autoReverse", "externalResourcesRequired", "focusable", "preserveAlpha"].forEach(function(e) {
  pe[e] = new ke(e, 2, !1, e, null, !1, !1);
});
"allowFullScreen async autoFocus autoPlay controls default defer disabled disablePictureInPicture disableRemotePlayback formNoValidate hidden loop noModule noValidate open playsInline readOnly required reversed scoped seamless itemScope".split(" ").forEach(function(e) {
  pe[e] = new ke(e, 3, !1, e.toLowerCase(), null, !1, !1);
});
["checked", "multiple", "muted", "selected"].forEach(function(e) {
  pe[e] = new ke(e, 3, !0, e, null, !1, !1);
});
["capture", "download"].forEach(function(e) {
  pe[e] = new ke(e, 4, !1, e, null, !1, !1);
});
["cols", "rows", "size", "span"].forEach(function(e) {
  pe[e] = new ke(e, 6, !1, e, null, !1, !1);
});
["rowSpan", "start"].forEach(function(e) {
  pe[e] = new ke(e, 5, !1, e.toLowerCase(), null, !1, !1);
});
var is = /[\-:]([a-z])/g;
function ls(e) {
  return e[1].toUpperCase();
}
"accent-height alignment-baseline arabic-form baseline-shift cap-height clip-path clip-rule color-interpolation color-interpolation-filters color-profile color-rendering dominant-baseline enable-background fill-opacity fill-rule flood-color flood-opacity font-family font-size font-size-adjust font-stretch font-style font-variant font-weight glyph-name glyph-orientation-horizontal glyph-orientation-vertical horiz-adv-x horiz-origin-x image-rendering letter-spacing lighting-color marker-end marker-mid marker-start overline-position overline-thickness paint-order panose-1 pointer-events rendering-intent shape-rendering stop-color stop-opacity strikethrough-position strikethrough-thickness stroke-dasharray stroke-dashoffset stroke-linecap stroke-linejoin stroke-miterlimit stroke-opacity stroke-width text-anchor text-decoration text-rendering underline-position underline-thickness unicode-bidi unicode-range units-per-em v-alphabetic v-hanging v-ideographic v-mathematical vector-effect vert-adv-y vert-origin-x vert-origin-y word-spacing writing-mode xmlns:xlink x-height".split(" ").forEach(function(e) {
  var t = e.replace(
    is,
    ls
  );
  pe[t] = new ke(t, 1, !1, e, null, !1, !1);
});
"xlink:actuate xlink:arcrole xlink:role xlink:show xlink:title xlink:type".split(" ").forEach(function(e) {
  var t = e.replace(is, ls);
  pe[t] = new ke(t, 1, !1, e, "http://www.w3.org/1999/xlink", !1, !1);
});
["xml:base", "xml:lang", "xml:space"].forEach(function(e) {
  var t = e.replace(is, ls);
  pe[t] = new ke(t, 1, !1, e, "http://www.w3.org/XML/1998/namespace", !1, !1);
});
["tabIndex", "crossOrigin"].forEach(function(e) {
  pe[e] = new ke(e, 1, !1, e.toLowerCase(), null, !1, !1);
});
pe.xlinkHref = new ke("xlinkHref", 1, !1, "xlink:href", "http://www.w3.org/1999/xlink", !0, !1);
["src", "href", "action", "formAction"].forEach(function(e) {
  pe[e] = new ke(e, 1, !1, e.toLowerCase(), null, !0, !0);
});
function os(e, t, n, r) {
  var i = pe.hasOwnProperty(t) ? pe[t] : null;
  (i !== null ? i.type !== 0 : r || !(2 < t.length) || t[0] !== "o" && t[0] !== "O" || t[1] !== "n" && t[1] !== "N") && (i0(t, n, i, r) && (n = null), r || i === null ? n0(t) && (n === null ? e.removeAttribute(t) : e.setAttribute(t, "" + n)) : i.mustUseProperty ? e[i.propertyName] = n === null ? i.type === 3 ? !1 : "" : n : (t = i.attributeName, r = i.attributeNamespace, n === null ? e.removeAttribute(t) : (i = i.type, n = i === 3 || i === 4 && n === !0 ? "" : "" + n, r ? e.setAttributeNS(r, t, n) : e.setAttribute(t, n))));
}
var Mt = e0.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED, fi = Symbol.for("react.element"), Sn = Symbol.for("react.portal"), En = Symbol.for("react.fragment"), us = Symbol.for("react.strict_mode"), Xo = Symbol.for("react.profiler"), Sf = Symbol.for("react.provider"), Ef = Symbol.for("react.context"), ss = Symbol.for("react.forward_ref"), Yo = Symbol.for("react.suspense"), Ko = Symbol.for("react.suspense_list"), as = Symbol.for("react.memo"), zt = Symbol.for("react.lazy"), Nf = Symbol.for("react.offscreen"), _a = Symbol.iterator;
function sr(e) {
  return e === null || typeof e != "object" ? null : (e = _a && e[_a] || e["@@iterator"], typeof e == "function" ? e : null);
}
var ee = Object.assign, so;
function _r(e) {
  if (so === void 0) try {
    throw Error();
  } catch (n) {
    var t = n.stack.trim().match(/\n( *(at )?)/);
    so = t && t[1] || "";
  }
  return `
` + so + e;
}
var ao = !1;
function co(e, t) {
  if (!e || ao) return "";
  ao = !0;
  var n = Error.prepareStackTrace;
  Error.prepareStackTrace = void 0;
  try {
    if (t) if (t = function() {
      throw Error();
    }, Object.defineProperty(t.prototype, "props", { set: function() {
      throw Error();
    } }), typeof Reflect == "object" && Reflect.construct) {
      try {
        Reflect.construct(t, []);
      } catch (a) {
        var r = a;
      }
      Reflect.construct(e, [], t);
    } else {
      try {
        t.call();
      } catch (a) {
        r = a;
      }
      e.call(t.prototype);
    }
    else {
      try {
        throw Error();
      } catch (a) {
        r = a;
      }
      e();
    }
  } catch (a) {
    if (a && r && typeof a.stack == "string") {
      for (var i = a.stack.split(`
`), l = r.stack.split(`
`), o = i.length - 1, u = l.length - 1; 1 <= o && 0 <= u && i[o] !== l[u]; ) u--;
      for (; 1 <= o && 0 <= u; o--, u--) if (i[o] !== l[u]) {
        if (o !== 1 || u !== 1)
          do
            if (o--, u--, 0 > u || i[o] !== l[u]) {
              var s = `
` + i[o].replace(" at new ", " at ");
              return e.displayName && s.includes("<anonymous>") && (s = s.replace("<anonymous>", e.displayName)), s;
            }
          while (1 <= o && 0 <= u);
        break;
      }
    }
  } finally {
    ao = !1, Error.prepareStackTrace = n;
  }
  return (e = e ? e.displayName || e.name : "") ? _r(e) : "";
}
function l0(e) {
  switch (e.tag) {
    case 5:
      return _r(e.type);
    case 16:
      return _r("Lazy");
    case 13:
      return _r("Suspense");
    case 19:
      return _r("SuspenseList");
    case 0:
    case 2:
    case 15:
      return e = co(e.type, !1), e;
    case 11:
      return e = co(e.type.render, !1), e;
    case 1:
      return e = co(e.type, !0), e;
    default:
      return "";
  }
}
function Go(e) {
  if (e == null) return null;
  if (typeof e == "function") return e.displayName || e.name || null;
  if (typeof e == "string") return e;
  switch (e) {
    case En:
      return "Fragment";
    case Sn:
      return "Portal";
    case Xo:
      return "Profiler";
    case us:
      return "StrictMode";
    case Yo:
      return "Suspense";
    case Ko:
      return "SuspenseList";
  }
  if (typeof e == "object") switch (e.$$typeof) {
    case Ef:
      return (e.displayName || "Context") + ".Consumer";
    case Sf:
      return (e._context.displayName || "Context") + ".Provider";
    case ss:
      var t = e.render;
      return e = e.displayName, e || (e = t.displayName || t.name || "", e = e !== "" ? "ForwardRef(" + e + ")" : "ForwardRef"), e;
    case as:
      return t = e.displayName || null, t !== null ? t : Go(e.type) || "Memo";
    case zt:
      t = e._payload, e = e._init;
      try {
        return Go(e(t));
      } catch {
      }
  }
  return null;
}
function o0(e) {
  var t = e.type;
  switch (e.tag) {
    case 24:
      return "Cache";
    case 9:
      return (t.displayName || "Context") + ".Consumer";
    case 10:
      return (t._context.displayName || "Context") + ".Provider";
    case 18:
      return "DehydratedFragment";
    case 11:
      return e = t.render, e = e.displayName || e.name || "", t.displayName || (e !== "" ? "ForwardRef(" + e + ")" : "ForwardRef");
    case 7:
      return "Fragment";
    case 5:
      return t;
    case 4:
      return "Portal";
    case 3:
      return "Root";
    case 6:
      return "Text";
    case 16:
      return Go(t);
    case 8:
      return t === us ? "StrictMode" : "Mode";
    case 22:
      return "Offscreen";
    case 12:
      return "Profiler";
    case 21:
      return "Scope";
    case 13:
      return "Suspense";
    case 19:
      return "SuspenseList";
    case 25:
      return "TracingMarker";
    case 1:
    case 0:
    case 17:
    case 2:
    case 14:
    case 15:
      if (typeof t == "function") return t.displayName || t.name || null;
      if (typeof t == "string") return t;
  }
  return null;
}
function Qt(e) {
  switch (typeof e) {
    case "boolean":
    case "number":
    case "string":
    case "undefined":
      return e;
    case "object":
      return e;
    default:
      return "";
  }
}
function Cf(e) {
  var t = e.type;
  return (e = e.nodeName) && e.toLowerCase() === "input" && (t === "checkbox" || t === "radio");
}
function u0(e) {
  var t = Cf(e) ? "checked" : "value", n = Object.getOwnPropertyDescriptor(e.constructor.prototype, t), r = "" + e[t];
  if (!e.hasOwnProperty(t) && typeof n < "u" && typeof n.get == "function" && typeof n.set == "function") {
    var i = n.get, l = n.set;
    return Object.defineProperty(e, t, { configurable: !0, get: function() {
      return i.call(this);
    }, set: function(o) {
      r = "" + o, l.call(this, o);
    } }), Object.defineProperty(e, t, { enumerable: n.enumerable }), { getValue: function() {
      return r;
    }, setValue: function(o) {
      r = "" + o;
    }, stopTracking: function() {
      e._valueTracker = null, delete e[t];
    } };
  }
}
function di(e) {
  e._valueTracker || (e._valueTracker = u0(e));
}
function Mf(e) {
  if (!e) return !1;
  var t = e._valueTracker;
  if (!t) return !0;
  var n = t.getValue(), r = "";
  return e && (r = Cf(e) ? e.checked ? "true" : "false" : e.value), e = r, e !== n ? (t.setValue(e), !0) : !1;
}
function qi(e) {
  if (e = e || (typeof document < "u" ? document : void 0), typeof e > "u") return null;
  try {
    return e.activeElement || e.body;
  } catch {
    return e.body;
  }
}
function qo(e, t) {
  var n = t.checked;
  return ee({}, t, { defaultChecked: void 0, defaultValue: void 0, value: void 0, checked: n ?? e._wrapperState.initialChecked });
}
function xa(e, t) {
  var n = t.defaultValue == null ? "" : t.defaultValue, r = t.checked != null ? t.checked : t.defaultChecked;
  n = Qt(t.value != null ? t.value : n), e._wrapperState = { initialChecked: r, initialValue: n, controlled: t.type === "checkbox" || t.type === "radio" ? t.checked != null : t.value != null };
}
function $f(e, t) {
  t = t.checked, t != null && os(e, "checked", t, !1);
}
function Zo(e, t) {
  $f(e, t);
  var n = Qt(t.value), r = t.type;
  if (n != null) r === "number" ? (n === 0 && e.value === "" || e.value != n) && (e.value = "" + n) : e.value !== "" + n && (e.value = "" + n);
  else if (r === "submit" || r === "reset") {
    e.removeAttribute("value");
    return;
  }
  t.hasOwnProperty("value") ? Jo(e, t.type, n) : t.hasOwnProperty("defaultValue") && Jo(e, t.type, Qt(t.defaultValue)), t.checked == null && t.defaultChecked != null && (e.defaultChecked = !!t.defaultChecked);
}
function wa(e, t, n) {
  if (t.hasOwnProperty("value") || t.hasOwnProperty("defaultValue")) {
    var r = t.type;
    if (!(r !== "submit" && r !== "reset" || t.value !== void 0 && t.value !== null)) return;
    t = "" + e._wrapperState.initialValue, n || t === e.value || (e.value = t), e.defaultValue = t;
  }
  n = e.name, n !== "" && (e.name = ""), e.defaultChecked = !!e._wrapperState.initialChecked, n !== "" && (e.name = n);
}
function Jo(e, t, n) {
  (t !== "number" || qi(e.ownerDocument) !== e) && (n == null ? e.defaultValue = "" + e._wrapperState.initialValue : e.defaultValue !== "" + n && (e.defaultValue = "" + n));
}
var xr = Array.isArray;
function Ln(e, t, n, r) {
  if (e = e.options, t) {
    t = {};
    for (var i = 0; i < n.length; i++) t["$" + n[i]] = !0;
    for (n = 0; n < e.length; n++) i = t.hasOwnProperty("$" + e[n].value), e[n].selected !== i && (e[n].selected = i), i && r && (e[n].defaultSelected = !0);
  } else {
    for (n = "" + Qt(n), t = null, i = 0; i < e.length; i++) {
      if (e[i].value === n) {
        e[i].selected = !0, r && (e[i].defaultSelected = !0);
        return;
      }
      t !== null || e[i].disabled || (t = e[i]);
    }
    t !== null && (t.selected = !0);
  }
}
function bo(e, t) {
  if (t.dangerouslySetInnerHTML != null) throw Error(M(91));
  return ee({}, t, { value: void 0, defaultValue: void 0, children: "" + e._wrapperState.initialValue });
}
function ka(e, t) {
  var n = t.value;
  if (n == null) {
    if (n = t.children, t = t.defaultValue, n != null) {
      if (t != null) throw Error(M(92));
      if (xr(n)) {
        if (1 < n.length) throw Error(M(93));
        n = n[0];
      }
      t = n;
    }
    t == null && (t = ""), n = t;
  }
  e._wrapperState = { initialValue: Qt(n) };
}
function Tf(e, t) {
  var n = Qt(t.value), r = Qt(t.defaultValue);
  n != null && (n = "" + n, n !== e.value && (e.value = n), t.defaultValue == null && e.defaultValue !== n && (e.defaultValue = n)), r != null && (e.defaultValue = "" + r);
}
function Sa(e) {
  var t = e.textContent;
  t === e._wrapperState.initialValue && t !== "" && t !== null && (e.value = t);
}
function Pf(e) {
  switch (e) {
    case "svg":
      return "http://www.w3.org/2000/svg";
    case "math":
      return "http://www.w3.org/1998/Math/MathML";
    default:
      return "http://www.w3.org/1999/xhtml";
  }
}
function eu(e, t) {
  return e == null || e === "http://www.w3.org/1999/xhtml" ? Pf(t) : e === "http://www.w3.org/2000/svg" && t === "foreignObject" ? "http://www.w3.org/1999/xhtml" : e;
}
var hi, zf = function(e) {
  return typeof MSApp < "u" && MSApp.execUnsafeLocalFunction ? function(t, n, r, i) {
    MSApp.execUnsafeLocalFunction(function() {
      return e(t, n, r, i);
    });
  } : e;
}(function(e, t) {
  if (e.namespaceURI !== "http://www.w3.org/2000/svg" || "innerHTML" in e) e.innerHTML = t;
  else {
    for (hi = hi || document.createElement("div"), hi.innerHTML = "<svg>" + t.valueOf().toString() + "</svg>", t = hi.firstChild; e.firstChild; ) e.removeChild(e.firstChild);
    for (; t.firstChild; ) e.appendChild(t.firstChild);
  }
});
function Fr(e, t) {
  if (t) {
    var n = e.firstChild;
    if (n && n === e.lastChild && n.nodeType === 3) {
      n.nodeValue = t;
      return;
    }
  }
  e.textContent = t;
}
var Mr = {
  animationIterationCount: !0,
  aspectRatio: !0,
  borderImageOutset: !0,
  borderImageSlice: !0,
  borderImageWidth: !0,
  boxFlex: !0,
  boxFlexGroup: !0,
  boxOrdinalGroup: !0,
  columnCount: !0,
  columns: !0,
  flex: !0,
  flexGrow: !0,
  flexPositive: !0,
  flexShrink: !0,
  flexNegative: !0,
  flexOrder: !0,
  gridArea: !0,
  gridRow: !0,
  gridRowEnd: !0,
  gridRowSpan: !0,
  gridRowStart: !0,
  gridColumn: !0,
  gridColumnEnd: !0,
  gridColumnSpan: !0,
  gridColumnStart: !0,
  fontWeight: !0,
  lineClamp: !0,
  lineHeight: !0,
  opacity: !0,
  order: !0,
  orphans: !0,
  tabSize: !0,
  widows: !0,
  zIndex: !0,
  zoom: !0,
  fillOpacity: !0,
  floodOpacity: !0,
  stopOpacity: !0,
  strokeDasharray: !0,
  strokeDashoffset: !0,
  strokeMiterlimit: !0,
  strokeOpacity: !0,
  strokeWidth: !0
}, s0 = ["Webkit", "ms", "Moz", "O"];
Object.keys(Mr).forEach(function(e) {
  s0.forEach(function(t) {
    t = t + e.charAt(0).toUpperCase() + e.substring(1), Mr[t] = Mr[e];
  });
});
function Af(e, t, n) {
  return t == null || typeof t == "boolean" || t === "" ? "" : n || typeof t != "number" || t === 0 || Mr.hasOwnProperty(e) && Mr[e] ? ("" + t).trim() : t + "px";
}
function jf(e, t) {
  e = e.style;
  for (var n in t) if (t.hasOwnProperty(n)) {
    var r = n.indexOf("--") === 0, i = Af(n, t[n], r);
    n === "float" && (n = "cssFloat"), r ? e.setProperty(n, i) : e[n] = i;
  }
}
var a0 = ee({ menuitem: !0 }, { area: !0, base: !0, br: !0, col: !0, embed: !0, hr: !0, img: !0, input: !0, keygen: !0, link: !0, meta: !0, param: !0, source: !0, track: !0, wbr: !0 });
function tu(e, t) {
  if (t) {
    if (a0[e] && (t.children != null || t.dangerouslySetInnerHTML != null)) throw Error(M(137, e));
    if (t.dangerouslySetInnerHTML != null) {
      if (t.children != null) throw Error(M(60));
      if (typeof t.dangerouslySetInnerHTML != "object" || !("__html" in t.dangerouslySetInnerHTML)) throw Error(M(61));
    }
    if (t.style != null && typeof t.style != "object") throw Error(M(62));
  }
}
function nu(e, t) {
  if (e.indexOf("-") === -1) return typeof t.is == "string";
  switch (e) {
    case "annotation-xml":
    case "color-profile":
    case "font-face":
    case "font-face-src":
    case "font-face-uri":
    case "font-face-format":
    case "font-face-name":
    case "missing-glyph":
      return !1;
    default:
      return !0;
  }
}
var ru = null;
function cs(e) {
  return e = e.target || e.srcElement || window, e.correspondingUseElement && (e = e.correspondingUseElement), e.nodeType === 3 ? e.parentNode : e;
}
var iu = null, In = null, Fn = null;
function Ea(e) {
  if (e = oi(e)) {
    if (typeof iu != "function") throw Error(M(280));
    var t = e.stateNode;
    t && (t = Ul(t), iu(e.stateNode, e.type, t));
  }
}
function Rf(e) {
  In ? Fn ? Fn.push(e) : Fn = [e] : In = e;
}
function Lf() {
  if (In) {
    var e = In, t = Fn;
    if (Fn = In = null, Ea(e), t) for (e = 0; e < t.length; e++) Ea(t[e]);
  }
}
function If(e, t) {
  return e(t);
}
function Ff() {
}
var fo = !1;
function Of(e, t, n) {
  if (fo) return e(t, n);
  fo = !0;
  try {
    return If(e, t, n);
  } finally {
    fo = !1, (In !== null || Fn !== null) && (Ff(), Lf());
  }
}
function Or(e, t) {
  var n = e.stateNode;
  if (n === null) return null;
  var r = Ul(n);
  if (r === null) return null;
  n = r[t];
  e: switch (t) {
    case "onClick":
    case "onClickCapture":
    case "onDoubleClick":
    case "onDoubleClickCapture":
    case "onMouseDown":
    case "onMouseDownCapture":
    case "onMouseMove":
    case "onMouseMoveCapture":
    case "onMouseUp":
    case "onMouseUpCapture":
    case "onMouseEnter":
      (r = !r.disabled) || (e = e.type, r = !(e === "button" || e === "input" || e === "select" || e === "textarea")), e = !r;
      break e;
    default:
      e = !1;
  }
  if (e) return null;
  if (n && typeof n != "function") throw Error(M(231, t, typeof n));
  return n;
}
var lu = !1;
if (kt) try {
  var ar = {};
  Object.defineProperty(ar, "passive", { get: function() {
    lu = !0;
  } }), window.addEventListener("test", ar, ar), window.removeEventListener("test", ar, ar);
} catch {
  lu = !1;
}
function c0(e, t, n, r, i, l, o, u, s) {
  var a = Array.prototype.slice.call(arguments, 3);
  try {
    t.apply(n, a);
  } catch (d) {
    this.onError(d);
  }
}
var $r = !1, Zi = null, Ji = !1, ou = null, f0 = { onError: function(e) {
  $r = !0, Zi = e;
} };
function d0(e, t, n, r, i, l, o, u, s) {
  $r = !1, Zi = null, c0.apply(f0, arguments);
}
function h0(e, t, n, r, i, l, o, u, s) {
  if (d0.apply(this, arguments), $r) {
    if ($r) {
      var a = Zi;
      $r = !1, Zi = null;
    } else throw Error(M(198));
    Ji || (Ji = !0, ou = a);
  }
}
function _n(e) {
  var t = e, n = e;
  if (e.alternate) for (; t.return; ) t = t.return;
  else {
    e = t;
    do
      t = e, t.flags & 4098 && (n = t.return), e = t.return;
    while (e);
  }
  return t.tag === 3 ? n : null;
}
function Df(e) {
  if (e.tag === 13) {
    var t = e.memoizedState;
    if (t === null && (e = e.alternate, e !== null && (t = e.memoizedState)), t !== null) return t.dehydrated;
  }
  return null;
}
function Na(e) {
  if (_n(e) !== e) throw Error(M(188));
}
function p0(e) {
  var t = e.alternate;
  if (!t) {
    if (t = _n(e), t === null) throw Error(M(188));
    return t !== e ? null : e;
  }
  for (var n = e, r = t; ; ) {
    var i = n.return;
    if (i === null) break;
    var l = i.alternate;
    if (l === null) {
      if (r = i.return, r !== null) {
        n = r;
        continue;
      }
      break;
    }
    if (i.child === l.child) {
      for (l = i.child; l; ) {
        if (l === n) return Na(i), e;
        if (l === r) return Na(i), t;
        l = l.sibling;
      }
      throw Error(M(188));
    }
    if (n.return !== r.return) n = i, r = l;
    else {
      for (var o = !1, u = i.child; u; ) {
        if (u === n) {
          o = !0, n = i, r = l;
          break;
        }
        if (u === r) {
          o = !0, r = i, n = l;
          break;
        }
        u = u.sibling;
      }
      if (!o) {
        for (u = l.child; u; ) {
          if (u === n) {
            o = !0, n = l, r = i;
            break;
          }
          if (u === r) {
            o = !0, r = l, n = i;
            break;
          }
          u = u.sibling;
        }
        if (!o) throw Error(M(189));
      }
    }
    if (n.alternate !== r) throw Error(M(190));
  }
  if (n.tag !== 3) throw Error(M(188));
  return n.stateNode.current === n ? e : t;
}
function Uf(e) {
  return e = p0(e), e !== null ? Hf(e) : null;
}
function Hf(e) {
  if (e.tag === 5 || e.tag === 6) return e;
  for (e = e.child; e !== null; ) {
    var t = Hf(e);
    if (t !== null) return t;
    e = e.sibling;
  }
  return null;
}
var Bf = Re.unstable_scheduleCallback, Ca = Re.unstable_cancelCallback, m0 = Re.unstable_shouldYield, y0 = Re.unstable_requestPaint, ne = Re.unstable_now, g0 = Re.unstable_getCurrentPriorityLevel, fs = Re.unstable_ImmediatePriority, Vf = Re.unstable_UserBlockingPriority, bi = Re.unstable_NormalPriority, v0 = Re.unstable_LowPriority, Wf = Re.unstable_IdlePriority, Il = null, ut = null;
function _0(e) {
  if (ut && typeof ut.onCommitFiberRoot == "function") try {
    ut.onCommitFiberRoot(Il, e, void 0, (e.current.flags & 128) === 128);
  } catch {
  }
}
var Je = Math.clz32 ? Math.clz32 : k0, x0 = Math.log, w0 = Math.LN2;
function k0(e) {
  return e >>>= 0, e === 0 ? 32 : 31 - (x0(e) / w0 | 0) | 0;
}
var pi = 64, mi = 4194304;
function wr(e) {
  switch (e & -e) {
    case 1:
      return 1;
    case 2:
      return 2;
    case 4:
      return 4;
    case 8:
      return 8;
    case 16:
      return 16;
    case 32:
      return 32;
    case 64:
    case 128:
    case 256:
    case 512:
    case 1024:
    case 2048:
    case 4096:
    case 8192:
    case 16384:
    case 32768:
    case 65536:
    case 131072:
    case 262144:
    case 524288:
    case 1048576:
    case 2097152:
      return e & 4194240;
    case 4194304:
    case 8388608:
    case 16777216:
    case 33554432:
    case 67108864:
      return e & 130023424;
    case 134217728:
      return 134217728;
    case 268435456:
      return 268435456;
    case 536870912:
      return 536870912;
    case 1073741824:
      return 1073741824;
    default:
      return e;
  }
}
function el(e, t) {
  var n = e.pendingLanes;
  if (n === 0) return 0;
  var r = 0, i = e.suspendedLanes, l = e.pingedLanes, o = n & 268435455;
  if (o !== 0) {
    var u = o & ~i;
    u !== 0 ? r = wr(u) : (l &= o, l !== 0 && (r = wr(l)));
  } else o = n & ~i, o !== 0 ? r = wr(o) : l !== 0 && (r = wr(l));
  if (r === 0) return 0;
  if (t !== 0 && t !== r && !(t & i) && (i = r & -r, l = t & -t, i >= l || i === 16 && (l & 4194240) !== 0)) return t;
  if (r & 4 && (r |= n & 16), t = e.entangledLanes, t !== 0) for (e = e.entanglements, t &= r; 0 < t; ) n = 31 - Je(t), i = 1 << n, r |= e[n], t &= ~i;
  return r;
}
function S0(e, t) {
  switch (e) {
    case 1:
    case 2:
    case 4:
      return t + 250;
    case 8:
    case 16:
    case 32:
    case 64:
    case 128:
    case 256:
    case 512:
    case 1024:
    case 2048:
    case 4096:
    case 8192:
    case 16384:
    case 32768:
    case 65536:
    case 131072:
    case 262144:
    case 524288:
    case 1048576:
    case 2097152:
      return t + 5e3;
    case 4194304:
    case 8388608:
    case 16777216:
    case 33554432:
    case 67108864:
      return -1;
    case 134217728:
    case 268435456:
    case 536870912:
    case 1073741824:
      return -1;
    default:
      return -1;
  }
}
function E0(e, t) {
  for (var n = e.suspendedLanes, r = e.pingedLanes, i = e.expirationTimes, l = e.pendingLanes; 0 < l; ) {
    var o = 31 - Je(l), u = 1 << o, s = i[o];
    s === -1 ? (!(u & n) || u & r) && (i[o] = S0(u, t)) : s <= t && (e.expiredLanes |= u), l &= ~u;
  }
}
function uu(e) {
  return e = e.pendingLanes & -1073741825, e !== 0 ? e : e & 1073741824 ? 1073741824 : 0;
}
function Qf() {
  var e = pi;
  return pi <<= 1, !(pi & 4194240) && (pi = 64), e;
}
function ho(e) {
  for (var t = [], n = 0; 31 > n; n++) t.push(e);
  return t;
}
function ii(e, t, n) {
  e.pendingLanes |= t, t !== 536870912 && (e.suspendedLanes = 0, e.pingedLanes = 0), e = e.eventTimes, t = 31 - Je(t), e[t] = n;
}
function N0(e, t) {
  var n = e.pendingLanes & ~t;
  e.pendingLanes = t, e.suspendedLanes = 0, e.pingedLanes = 0, e.expiredLanes &= t, e.mutableReadLanes &= t, e.entangledLanes &= t, t = e.entanglements;
  var r = e.eventTimes;
  for (e = e.expirationTimes; 0 < n; ) {
    var i = 31 - Je(n), l = 1 << i;
    t[i] = 0, r[i] = -1, e[i] = -1, n &= ~l;
  }
}
function ds(e, t) {
  var n = e.entangledLanes |= t;
  for (e = e.entanglements; n; ) {
    var r = 31 - Je(n), i = 1 << r;
    i & t | e[r] & t && (e[r] |= t), n &= ~i;
  }
}
var Q = 0;
function Xf(e) {
  return e &= -e, 1 < e ? 4 < e ? e & 268435455 ? 16 : 536870912 : 4 : 1;
}
var Yf, hs, Kf, Gf, qf, su = !1, yi = [], Ft = null, Ot = null, Dt = null, Dr = /* @__PURE__ */ new Map(), Ur = /* @__PURE__ */ new Map(), jt = [], C0 = "mousedown mouseup touchcancel touchend touchstart auxclick dblclick pointercancel pointerdown pointerup dragend dragstart drop compositionend compositionstart keydown keypress keyup input textInput copy cut paste click change contextmenu reset submit".split(" ");
function Ma(e, t) {
  switch (e) {
    case "focusin":
    case "focusout":
      Ft = null;
      break;
    case "dragenter":
    case "dragleave":
      Ot = null;
      break;
    case "mouseover":
    case "mouseout":
      Dt = null;
      break;
    case "pointerover":
    case "pointerout":
      Dr.delete(t.pointerId);
      break;
    case "gotpointercapture":
    case "lostpointercapture":
      Ur.delete(t.pointerId);
  }
}
function cr(e, t, n, r, i, l) {
  return e === null || e.nativeEvent !== l ? (e = { blockedOn: t, domEventName: n, eventSystemFlags: r, nativeEvent: l, targetContainers: [i] }, t !== null && (t = oi(t), t !== null && hs(t)), e) : (e.eventSystemFlags |= r, t = e.targetContainers, i !== null && t.indexOf(i) === -1 && t.push(i), e);
}
function M0(e, t, n, r, i) {
  switch (t) {
    case "focusin":
      return Ft = cr(Ft, e, t, n, r, i), !0;
    case "dragenter":
      return Ot = cr(Ot, e, t, n, r, i), !0;
    case "mouseover":
      return Dt = cr(Dt, e, t, n, r, i), !0;
    case "pointerover":
      var l = i.pointerId;
      return Dr.set(l, cr(Dr.get(l) || null, e, t, n, r, i)), !0;
    case "gotpointercapture":
      return l = i.pointerId, Ur.set(l, cr(Ur.get(l) || null, e, t, n, r, i)), !0;
  }
  return !1;
}
function Zf(e) {
  var t = en(e.target);
  if (t !== null) {
    var n = _n(t);
    if (n !== null) {
      if (t = n.tag, t === 13) {
        if (t = Df(n), t !== null) {
          e.blockedOn = t, qf(e.priority, function() {
            Kf(n);
          });
          return;
        }
      } else if (t === 3 && n.stateNode.current.memoizedState.isDehydrated) {
        e.blockedOn = n.tag === 3 ? n.stateNode.containerInfo : null;
        return;
      }
    }
  }
  e.blockedOn = null;
}
function Li(e) {
  if (e.blockedOn !== null) return !1;
  for (var t = e.targetContainers; 0 < t.length; ) {
    var n = au(e.domEventName, e.eventSystemFlags, t[0], e.nativeEvent);
    if (n === null) {
      n = e.nativeEvent;
      var r = new n.constructor(n.type, n);
      ru = r, n.target.dispatchEvent(r), ru = null;
    } else return t = oi(n), t !== null && hs(t), e.blockedOn = n, !1;
    t.shift();
  }
  return !0;
}
function $a(e, t, n) {
  Li(e) && n.delete(t);
}
function $0() {
  su = !1, Ft !== null && Li(Ft) && (Ft = null), Ot !== null && Li(Ot) && (Ot = null), Dt !== null && Li(Dt) && (Dt = null), Dr.forEach($a), Ur.forEach($a);
}
function fr(e, t) {
  e.blockedOn === t && (e.blockedOn = null, su || (su = !0, Re.unstable_scheduleCallback(Re.unstable_NormalPriority, $0)));
}
function Hr(e) {
  function t(i) {
    return fr(i, e);
  }
  if (0 < yi.length) {
    fr(yi[0], e);
    for (var n = 1; n < yi.length; n++) {
      var r = yi[n];
      r.blockedOn === e && (r.blockedOn = null);
    }
  }
  for (Ft !== null && fr(Ft, e), Ot !== null && fr(Ot, e), Dt !== null && fr(Dt, e), Dr.forEach(t), Ur.forEach(t), n = 0; n < jt.length; n++) r = jt[n], r.blockedOn === e && (r.blockedOn = null);
  for (; 0 < jt.length && (n = jt[0], n.blockedOn === null); ) Zf(n), n.blockedOn === null && jt.shift();
}
var On = Mt.ReactCurrentBatchConfig, tl = !0;
function T0(e, t, n, r) {
  var i = Q, l = On.transition;
  On.transition = null;
  try {
    Q = 1, ps(e, t, n, r);
  } finally {
    Q = i, On.transition = l;
  }
}
function P0(e, t, n, r) {
  var i = Q, l = On.transition;
  On.transition = null;
  try {
    Q = 4, ps(e, t, n, r);
  } finally {
    Q = i, On.transition = l;
  }
}
function ps(e, t, n, r) {
  if (tl) {
    var i = au(e, t, n, r);
    if (i === null) So(e, t, r, nl, n), Ma(e, r);
    else if (M0(i, e, t, n, r)) r.stopPropagation();
    else if (Ma(e, r), t & 4 && -1 < C0.indexOf(e)) {
      for (; i !== null; ) {
        var l = oi(i);
        if (l !== null && Yf(l), l = au(e, t, n, r), l === null && So(e, t, r, nl, n), l === i) break;
        i = l;
      }
      i !== null && r.stopPropagation();
    } else So(e, t, r, null, n);
  }
}
var nl = null;
function au(e, t, n, r) {
  if (nl = null, e = cs(r), e = en(e), e !== null) if (t = _n(e), t === null) e = null;
  else if (n = t.tag, n === 13) {
    if (e = Df(t), e !== null) return e;
    e = null;
  } else if (n === 3) {
    if (t.stateNode.current.memoizedState.isDehydrated) return t.tag === 3 ? t.stateNode.containerInfo : null;
    e = null;
  } else t !== e && (e = null);
  return nl = e, null;
}
function Jf(e) {
  switch (e) {
    case "cancel":
    case "click":
    case "close":
    case "contextmenu":
    case "copy":
    case "cut":
    case "auxclick":
    case "dblclick":
    case "dragend":
    case "dragstart":
    case "drop":
    case "focusin":
    case "focusout":
    case "input":
    case "invalid":
    case "keydown":
    case "keypress":
    case "keyup":
    case "mousedown":
    case "mouseup":
    case "paste":
    case "pause":
    case "play":
    case "pointercancel":
    case "pointerdown":
    case "pointerup":
    case "ratechange":
    case "reset":
    case "resize":
    case "seeked":
    case "submit":
    case "touchcancel":
    case "touchend":
    case "touchstart":
    case "volumechange":
    case "change":
    case "selectionchange":
    case "textInput":
    case "compositionstart":
    case "compositionend":
    case "compositionupdate":
    case "beforeblur":
    case "afterblur":
    case "beforeinput":
    case "blur":
    case "fullscreenchange":
    case "focus":
    case "hashchange":
    case "popstate":
    case "select":
    case "selectstart":
      return 1;
    case "drag":
    case "dragenter":
    case "dragexit":
    case "dragleave":
    case "dragover":
    case "mousemove":
    case "mouseout":
    case "mouseover":
    case "pointermove":
    case "pointerout":
    case "pointerover":
    case "scroll":
    case "toggle":
    case "touchmove":
    case "wheel":
    case "mouseenter":
    case "mouseleave":
    case "pointerenter":
    case "pointerleave":
      return 4;
    case "message":
      switch (g0()) {
        case fs:
          return 1;
        case Vf:
          return 4;
        case bi:
        case v0:
          return 16;
        case Wf:
          return 536870912;
        default:
          return 16;
      }
    default:
      return 16;
  }
}
var Lt = null, ms = null, Ii = null;
function bf() {
  if (Ii) return Ii;
  var e, t = ms, n = t.length, r, i = "value" in Lt ? Lt.value : Lt.textContent, l = i.length;
  for (e = 0; e < n && t[e] === i[e]; e++) ;
  var o = n - e;
  for (r = 1; r <= o && t[n - r] === i[l - r]; r++) ;
  return Ii = i.slice(e, 1 < r ? 1 - r : void 0);
}
function Fi(e) {
  var t = e.keyCode;
  return "charCode" in e ? (e = e.charCode, e === 0 && t === 13 && (e = 13)) : e = t, e === 10 && (e = 13), 32 <= e || e === 13 ? e : 0;
}
function gi() {
  return !0;
}
function Ta() {
  return !1;
}
function Fe(e) {
  function t(n, r, i, l, o) {
    this._reactName = n, this._targetInst = i, this.type = r, this.nativeEvent = l, this.target = o, this.currentTarget = null;
    for (var u in e) e.hasOwnProperty(u) && (n = e[u], this[u] = n ? n(l) : l[u]);
    return this.isDefaultPrevented = (l.defaultPrevented != null ? l.defaultPrevented : l.returnValue === !1) ? gi : Ta, this.isPropagationStopped = Ta, this;
  }
  return ee(t.prototype, { preventDefault: function() {
    this.defaultPrevented = !0;
    var n = this.nativeEvent;
    n && (n.preventDefault ? n.preventDefault() : typeof n.returnValue != "unknown" && (n.returnValue = !1), this.isDefaultPrevented = gi);
  }, stopPropagation: function() {
    var n = this.nativeEvent;
    n && (n.stopPropagation ? n.stopPropagation() : typeof n.cancelBubble != "unknown" && (n.cancelBubble = !0), this.isPropagationStopped = gi);
  }, persist: function() {
  }, isPersistent: gi }), t;
}
var ir = { eventPhase: 0, bubbles: 0, cancelable: 0, timeStamp: function(e) {
  return e.timeStamp || Date.now();
}, defaultPrevented: 0, isTrusted: 0 }, ys = Fe(ir), li = ee({}, ir, { view: 0, detail: 0 }), z0 = Fe(li), po, mo, dr, Fl = ee({}, li, { screenX: 0, screenY: 0, clientX: 0, clientY: 0, pageX: 0, pageY: 0, ctrlKey: 0, shiftKey: 0, altKey: 0, metaKey: 0, getModifierState: gs, button: 0, buttons: 0, relatedTarget: function(e) {
  return e.relatedTarget === void 0 ? e.fromElement === e.srcElement ? e.toElement : e.fromElement : e.relatedTarget;
}, movementX: function(e) {
  return "movementX" in e ? e.movementX : (e !== dr && (dr && e.type === "mousemove" ? (po = e.screenX - dr.screenX, mo = e.screenY - dr.screenY) : mo = po = 0, dr = e), po);
}, movementY: function(e) {
  return "movementY" in e ? e.movementY : mo;
} }), Pa = Fe(Fl), A0 = ee({}, Fl, { dataTransfer: 0 }), j0 = Fe(A0), R0 = ee({}, li, { relatedTarget: 0 }), yo = Fe(R0), L0 = ee({}, ir, { animationName: 0, elapsedTime: 0, pseudoElement: 0 }), I0 = Fe(L0), F0 = ee({}, ir, { clipboardData: function(e) {
  return "clipboardData" in e ? e.clipboardData : window.clipboardData;
} }), O0 = Fe(F0), D0 = ee({}, ir, { data: 0 }), za = Fe(D0), U0 = {
  Esc: "Escape",
  Spacebar: " ",
  Left: "ArrowLeft",
  Up: "ArrowUp",
  Right: "ArrowRight",
  Down: "ArrowDown",
  Del: "Delete",
  Win: "OS",
  Menu: "ContextMenu",
  Apps: "ContextMenu",
  Scroll: "ScrollLock",
  MozPrintableKey: "Unidentified"
}, H0 = {
  8: "Backspace",
  9: "Tab",
  12: "Clear",
  13: "Enter",
  16: "Shift",
  17: "Control",
  18: "Alt",
  19: "Pause",
  20: "CapsLock",
  27: "Escape",
  32: " ",
  33: "PageUp",
  34: "PageDown",
  35: "End",
  36: "Home",
  37: "ArrowLeft",
  38: "ArrowUp",
  39: "ArrowRight",
  40: "ArrowDown",
  45: "Insert",
  46: "Delete",
  112: "F1",
  113: "F2",
  114: "F3",
  115: "F4",
  116: "F5",
  117: "F6",
  118: "F7",
  119: "F8",
  120: "F9",
  121: "F10",
  122: "F11",
  123: "F12",
  144: "NumLock",
  145: "ScrollLock",
  224: "Meta"
}, B0 = { Alt: "altKey", Control: "ctrlKey", Meta: "metaKey", Shift: "shiftKey" };
function V0(e) {
  var t = this.nativeEvent;
  return t.getModifierState ? t.getModifierState(e) : (e = B0[e]) ? !!t[e] : !1;
}
function gs() {
  return V0;
}
var W0 = ee({}, li, { key: function(e) {
  if (e.key) {
    var t = U0[e.key] || e.key;
    if (t !== "Unidentified") return t;
  }
  return e.type === "keypress" ? (e = Fi(e), e === 13 ? "Enter" : String.fromCharCode(e)) : e.type === "keydown" || e.type === "keyup" ? H0[e.keyCode] || "Unidentified" : "";
}, code: 0, location: 0, ctrlKey: 0, shiftKey: 0, altKey: 0, metaKey: 0, repeat: 0, locale: 0, getModifierState: gs, charCode: function(e) {
  return e.type === "keypress" ? Fi(e) : 0;
}, keyCode: function(e) {
  return e.type === "keydown" || e.type === "keyup" ? e.keyCode : 0;
}, which: function(e) {
  return e.type === "keypress" ? Fi(e) : e.type === "keydown" || e.type === "keyup" ? e.keyCode : 0;
} }), Q0 = Fe(W0), X0 = ee({}, Fl, { pointerId: 0, width: 0, height: 0, pressure: 0, tangentialPressure: 0, tiltX: 0, tiltY: 0, twist: 0, pointerType: 0, isPrimary: 0 }), Aa = Fe(X0), Y0 = ee({}, li, { touches: 0, targetTouches: 0, changedTouches: 0, altKey: 0, metaKey: 0, ctrlKey: 0, shiftKey: 0, getModifierState: gs }), K0 = Fe(Y0), G0 = ee({}, ir, { propertyName: 0, elapsedTime: 0, pseudoElement: 0 }), q0 = Fe(G0), Z0 = ee({}, Fl, {
  deltaX: function(e) {
    return "deltaX" in e ? e.deltaX : "wheelDeltaX" in e ? -e.wheelDeltaX : 0;
  },
  deltaY: function(e) {
    return "deltaY" in e ? e.deltaY : "wheelDeltaY" in e ? -e.wheelDeltaY : "wheelDelta" in e ? -e.wheelDelta : 0;
  },
  deltaZ: 0,
  deltaMode: 0
}), J0 = Fe(Z0), b0 = [9, 13, 27, 32], vs = kt && "CompositionEvent" in window, Tr = null;
kt && "documentMode" in document && (Tr = document.documentMode);
var em = kt && "TextEvent" in window && !Tr, ed = kt && (!vs || Tr && 8 < Tr && 11 >= Tr), ja = " ", Ra = !1;
function td(e, t) {
  switch (e) {
    case "keyup":
      return b0.indexOf(t.keyCode) !== -1;
    case "keydown":
      return t.keyCode !== 229;
    case "keypress":
    case "mousedown":
    case "focusout":
      return !0;
    default:
      return !1;
  }
}
function nd(e) {
  return e = e.detail, typeof e == "object" && "data" in e ? e.data : null;
}
var Nn = !1;
function tm(e, t) {
  switch (e) {
    case "compositionend":
      return nd(t);
    case "keypress":
      return t.which !== 32 ? null : (Ra = !0, ja);
    case "textInput":
      return e = t.data, e === ja && Ra ? null : e;
    default:
      return null;
  }
}
function nm(e, t) {
  if (Nn) return e === "compositionend" || !vs && td(e, t) ? (e = bf(), Ii = ms = Lt = null, Nn = !1, e) : null;
  switch (e) {
    case "paste":
      return null;
    case "keypress":
      if (!(t.ctrlKey || t.altKey || t.metaKey) || t.ctrlKey && t.altKey) {
        if (t.char && 1 < t.char.length) return t.char;
        if (t.which) return String.fromCharCode(t.which);
      }
      return null;
    case "compositionend":
      return ed && t.locale !== "ko" ? null : t.data;
    default:
      return null;
  }
}
var rm = { color: !0, date: !0, datetime: !0, "datetime-local": !0, email: !0, month: !0, number: !0, password: !0, range: !0, search: !0, tel: !0, text: !0, time: !0, url: !0, week: !0 };
function La(e) {
  var t = e && e.nodeName && e.nodeName.toLowerCase();
  return t === "input" ? !!rm[e.type] : t === "textarea";
}
function rd(e, t, n, r) {
  Rf(r), t = rl(t, "onChange"), 0 < t.length && (n = new ys("onChange", "change", null, n, r), e.push({ event: n, listeners: t }));
}
var Pr = null, Br = null;
function im(e) {
  pd(e, 0);
}
function Ol(e) {
  var t = $n(e);
  if (Mf(t)) return e;
}
function lm(e, t) {
  if (e === "change") return t;
}
var id = !1;
if (kt) {
  var go;
  if (kt) {
    var vo = "oninput" in document;
    if (!vo) {
      var Ia = document.createElement("div");
      Ia.setAttribute("oninput", "return;"), vo = typeof Ia.oninput == "function";
    }
    go = vo;
  } else go = !1;
  id = go && (!document.documentMode || 9 < document.documentMode);
}
function Fa() {
  Pr && (Pr.detachEvent("onpropertychange", ld), Br = Pr = null);
}
function ld(e) {
  if (e.propertyName === "value" && Ol(Br)) {
    var t = [];
    rd(t, Br, e, cs(e)), Of(im, t);
  }
}
function om(e, t, n) {
  e === "focusin" ? (Fa(), Pr = t, Br = n, Pr.attachEvent("onpropertychange", ld)) : e === "focusout" && Fa();
}
function um(e) {
  if (e === "selectionchange" || e === "keyup" || e === "keydown") return Ol(Br);
}
function sm(e, t) {
  if (e === "click") return Ol(t);
}
function am(e, t) {
  if (e === "input" || e === "change") return Ol(t);
}
function cm(e, t) {
  return e === t && (e !== 0 || 1 / e === 1 / t) || e !== e && t !== t;
}
var et = typeof Object.is == "function" ? Object.is : cm;
function Vr(e, t) {
  if (et(e, t)) return !0;
  if (typeof e != "object" || e === null || typeof t != "object" || t === null) return !1;
  var n = Object.keys(e), r = Object.keys(t);
  if (n.length !== r.length) return !1;
  for (r = 0; r < n.length; r++) {
    var i = n[r];
    if (!Qo.call(t, i) || !et(e[i], t[i])) return !1;
  }
  return !0;
}
function Oa(e) {
  for (; e && e.firstChild; ) e = e.firstChild;
  return e;
}
function Da(e, t) {
  var n = Oa(e);
  e = 0;
  for (var r; n; ) {
    if (n.nodeType === 3) {
      if (r = e + n.textContent.length, e <= t && r >= t) return { node: n, offset: t - e };
      e = r;
    }
    e: {
      for (; n; ) {
        if (n.nextSibling) {
          n = n.nextSibling;
          break e;
        }
        n = n.parentNode;
      }
      n = void 0;
    }
    n = Oa(n);
  }
}
function od(e, t) {
  return e && t ? e === t ? !0 : e && e.nodeType === 3 ? !1 : t && t.nodeType === 3 ? od(e, t.parentNode) : "contains" in e ? e.contains(t) : e.compareDocumentPosition ? !!(e.compareDocumentPosition(t) & 16) : !1 : !1;
}
function ud() {
  for (var e = window, t = qi(); t instanceof e.HTMLIFrameElement; ) {
    try {
      var n = typeof t.contentWindow.location.href == "string";
    } catch {
      n = !1;
    }
    if (n) e = t.contentWindow;
    else break;
    t = qi(e.document);
  }
  return t;
}
function _s(e) {
  var t = e && e.nodeName && e.nodeName.toLowerCase();
  return t && (t === "input" && (e.type === "text" || e.type === "search" || e.type === "tel" || e.type === "url" || e.type === "password") || t === "textarea" || e.contentEditable === "true");
}
function fm(e) {
  var t = ud(), n = e.focusedElem, r = e.selectionRange;
  if (t !== n && n && n.ownerDocument && od(n.ownerDocument.documentElement, n)) {
    if (r !== null && _s(n)) {
      if (t = r.start, e = r.end, e === void 0 && (e = t), "selectionStart" in n) n.selectionStart = t, n.selectionEnd = Math.min(e, n.value.length);
      else if (e = (t = n.ownerDocument || document) && t.defaultView || window, e.getSelection) {
        e = e.getSelection();
        var i = n.textContent.length, l = Math.min(r.start, i);
        r = r.end === void 0 ? l : Math.min(r.end, i), !e.extend && l > r && (i = r, r = l, l = i), i = Da(n, l);
        var o = Da(
          n,
          r
        );
        i && o && (e.rangeCount !== 1 || e.anchorNode !== i.node || e.anchorOffset !== i.offset || e.focusNode !== o.node || e.focusOffset !== o.offset) && (t = t.createRange(), t.setStart(i.node, i.offset), e.removeAllRanges(), l > r ? (e.addRange(t), e.extend(o.node, o.offset)) : (t.setEnd(o.node, o.offset), e.addRange(t)));
      }
    }
    for (t = [], e = n; e = e.parentNode; ) e.nodeType === 1 && t.push({ element: e, left: e.scrollLeft, top: e.scrollTop });
    for (typeof n.focus == "function" && n.focus(), n = 0; n < t.length; n++) e = t[n], e.element.scrollLeft = e.left, e.element.scrollTop = e.top;
  }
}
var dm = kt && "documentMode" in document && 11 >= document.documentMode, Cn = null, cu = null, zr = null, fu = !1;
function Ua(e, t, n) {
  var r = n.window === n ? n.document : n.nodeType === 9 ? n : n.ownerDocument;
  fu || Cn == null || Cn !== qi(r) || (r = Cn, "selectionStart" in r && _s(r) ? r = { start: r.selectionStart, end: r.selectionEnd } : (r = (r.ownerDocument && r.ownerDocument.defaultView || window).getSelection(), r = { anchorNode: r.anchorNode, anchorOffset: r.anchorOffset, focusNode: r.focusNode, focusOffset: r.focusOffset }), zr && Vr(zr, r) || (zr = r, r = rl(cu, "onSelect"), 0 < r.length && (t = new ys("onSelect", "select", null, t, n), e.push({ event: t, listeners: r }), t.target = Cn)));
}
function vi(e, t) {
  var n = {};
  return n[e.toLowerCase()] = t.toLowerCase(), n["Webkit" + e] = "webkit" + t, n["Moz" + e] = "moz" + t, n;
}
var Mn = { animationend: vi("Animation", "AnimationEnd"), animationiteration: vi("Animation", "AnimationIteration"), animationstart: vi("Animation", "AnimationStart"), transitionend: vi("Transition", "TransitionEnd") }, _o = {}, sd = {};
kt && (sd = document.createElement("div").style, "AnimationEvent" in window || (delete Mn.animationend.animation, delete Mn.animationiteration.animation, delete Mn.animationstart.animation), "TransitionEvent" in window || delete Mn.transitionend.transition);
function Dl(e) {
  if (_o[e]) return _o[e];
  if (!Mn[e]) return e;
  var t = Mn[e], n;
  for (n in t) if (t.hasOwnProperty(n) && n in sd) return _o[e] = t[n];
  return e;
}
var ad = Dl("animationend"), cd = Dl("animationiteration"), fd = Dl("animationstart"), dd = Dl("transitionend"), hd = /* @__PURE__ */ new Map(), Ha = "abort auxClick cancel canPlay canPlayThrough click close contextMenu copy cut drag dragEnd dragEnter dragExit dragLeave dragOver dragStart drop durationChange emptied encrypted ended error gotPointerCapture input invalid keyDown keyPress keyUp load loadedData loadedMetadata loadStart lostPointerCapture mouseDown mouseMove mouseOut mouseOver mouseUp paste pause play playing pointerCancel pointerDown pointerMove pointerOut pointerOver pointerUp progress rateChange reset resize seeked seeking stalled submit suspend timeUpdate touchCancel touchEnd touchStart volumeChange scroll toggle touchMove waiting wheel".split(" ");
function Yt(e, t) {
  hd.set(e, t), vn(t, [e]);
}
for (var xo = 0; xo < Ha.length; xo++) {
  var wo = Ha[xo], hm = wo.toLowerCase(), pm = wo[0].toUpperCase() + wo.slice(1);
  Yt(hm, "on" + pm);
}
Yt(ad, "onAnimationEnd");
Yt(cd, "onAnimationIteration");
Yt(fd, "onAnimationStart");
Yt("dblclick", "onDoubleClick");
Yt("focusin", "onFocus");
Yt("focusout", "onBlur");
Yt(dd, "onTransitionEnd");
Wn("onMouseEnter", ["mouseout", "mouseover"]);
Wn("onMouseLeave", ["mouseout", "mouseover"]);
Wn("onPointerEnter", ["pointerout", "pointerover"]);
Wn("onPointerLeave", ["pointerout", "pointerover"]);
vn("onChange", "change click focusin focusout input keydown keyup selectionchange".split(" "));
vn("onSelect", "focusout contextmenu dragend focusin keydown keyup mousedown mouseup selectionchange".split(" "));
vn("onBeforeInput", ["compositionend", "keypress", "textInput", "paste"]);
vn("onCompositionEnd", "compositionend focusout keydown keypress keyup mousedown".split(" "));
vn("onCompositionStart", "compositionstart focusout keydown keypress keyup mousedown".split(" "));
vn("onCompositionUpdate", "compositionupdate focusout keydown keypress keyup mousedown".split(" "));
var kr = "abort canplay canplaythrough durationchange emptied encrypted ended error loadeddata loadedmetadata loadstart pause play playing progress ratechange resize seeked seeking stalled suspend timeupdate volumechange waiting".split(" "), mm = new Set("cancel close invalid load scroll toggle".split(" ").concat(kr));
function Ba(e, t, n) {
  var r = e.type || "unknown-event";
  e.currentTarget = n, h0(r, t, void 0, e), e.currentTarget = null;
}
function pd(e, t) {
  t = (t & 4) !== 0;
  for (var n = 0; n < e.length; n++) {
    var r = e[n], i = r.event;
    r = r.listeners;
    e: {
      var l = void 0;
      if (t) for (var o = r.length - 1; 0 <= o; o--) {
        var u = r[o], s = u.instance, a = u.currentTarget;
        if (u = u.listener, s !== l && i.isPropagationStopped()) break e;
        Ba(i, u, a), l = s;
      }
      else for (o = 0; o < r.length; o++) {
        if (u = r[o], s = u.instance, a = u.currentTarget, u = u.listener, s !== l && i.isPropagationStopped()) break e;
        Ba(i, u, a), l = s;
      }
    }
  }
  if (Ji) throw e = ou, Ji = !1, ou = null, e;
}
function K(e, t) {
  var n = t[yu];
  n === void 0 && (n = t[yu] = /* @__PURE__ */ new Set());
  var r = e + "__bubble";
  n.has(r) || (md(t, e, 2, !1), n.add(r));
}
function ko(e, t, n) {
  var r = 0;
  t && (r |= 4), md(n, e, r, t);
}
var _i = "_reactListening" + Math.random().toString(36).slice(2);
function Wr(e) {
  if (!e[_i]) {
    e[_i] = !0, kf.forEach(function(n) {
      n !== "selectionchange" && (mm.has(n) || ko(n, !1, e), ko(n, !0, e));
    });
    var t = e.nodeType === 9 ? e : e.ownerDocument;
    t === null || t[_i] || (t[_i] = !0, ko("selectionchange", !1, t));
  }
}
function md(e, t, n, r) {
  switch (Jf(t)) {
    case 1:
      var i = T0;
      break;
    case 4:
      i = P0;
      break;
    default:
      i = ps;
  }
  n = i.bind(null, t, n, e), i = void 0, !lu || t !== "touchstart" && t !== "touchmove" && t !== "wheel" || (i = !0), r ? i !== void 0 ? e.addEventListener(t, n, { capture: !0, passive: i }) : e.addEventListener(t, n, !0) : i !== void 0 ? e.addEventListener(t, n, { passive: i }) : e.addEventListener(t, n, !1);
}
function So(e, t, n, r, i) {
  var l = r;
  if (!(t & 1) && !(t & 2) && r !== null) e: for (; ; ) {
    if (r === null) return;
    var o = r.tag;
    if (o === 3 || o === 4) {
      var u = r.stateNode.containerInfo;
      if (u === i || u.nodeType === 8 && u.parentNode === i) break;
      if (o === 4) for (o = r.return; o !== null; ) {
        var s = o.tag;
        if ((s === 3 || s === 4) && (s = o.stateNode.containerInfo, s === i || s.nodeType === 8 && s.parentNode === i)) return;
        o = o.return;
      }
      for (; u !== null; ) {
        if (o = en(u), o === null) return;
        if (s = o.tag, s === 5 || s === 6) {
          r = l = o;
          continue e;
        }
        u = u.parentNode;
      }
    }
    r = r.return;
  }
  Of(function() {
    var a = l, d = cs(n), c = [];
    e: {
      var f = hd.get(e);
      if (f !== void 0) {
        var p = ys, v = e;
        switch (e) {
          case "keypress":
            if (Fi(n) === 0) break e;
          case "keydown":
          case "keyup":
            p = Q0;
            break;
          case "focusin":
            v = "focus", p = yo;
            break;
          case "focusout":
            v = "blur", p = yo;
            break;
          case "beforeblur":
          case "afterblur":
            p = yo;
            break;
          case "click":
            if (n.button === 2) break e;
          case "auxclick":
          case "dblclick":
          case "mousedown":
          case "mousemove":
          case "mouseup":
          case "mouseout":
          case "mouseover":
          case "contextmenu":
            p = Pa;
            break;
          case "drag":
          case "dragend":
          case "dragenter":
          case "dragexit":
          case "dragleave":
          case "dragover":
          case "dragstart":
          case "drop":
            p = j0;
            break;
          case "touchcancel":
          case "touchend":
          case "touchmove":
          case "touchstart":
            p = K0;
            break;
          case ad:
          case cd:
          case fd:
            p = I0;
            break;
          case dd:
            p = q0;
            break;
          case "scroll":
            p = z0;
            break;
          case "wheel":
            p = J0;
            break;
          case "copy":
          case "cut":
          case "paste":
            p = O0;
            break;
          case "gotpointercapture":
          case "lostpointercapture":
          case "pointercancel":
          case "pointerdown":
          case "pointermove":
          case "pointerout":
          case "pointerover":
          case "pointerup":
            p = Aa;
        }
        var g = (t & 4) !== 0, C = !g && e === "scroll", m = g ? f !== null ? f + "Capture" : null : f;
        g = [];
        for (var h = a, y; h !== null; ) {
          y = h;
          var x = y.stateNode;
          if (y.tag === 5 && x !== null && (y = x, m !== null && (x = Or(h, m), x != null && g.push(Qr(h, x, y)))), C) break;
          h = h.return;
        }
        0 < g.length && (f = new p(f, v, null, n, d), c.push({ event: f, listeners: g }));
      }
    }
    if (!(t & 7)) {
      e: {
        if (f = e === "mouseover" || e === "pointerover", p = e === "mouseout" || e === "pointerout", f && n !== ru && (v = n.relatedTarget || n.fromElement) && (en(v) || v[St])) break e;
        if ((p || f) && (f = d.window === d ? d : (f = d.ownerDocument) ? f.defaultView || f.parentWindow : window, p ? (v = n.relatedTarget || n.toElement, p = a, v = v ? en(v) : null, v !== null && (C = _n(v), v !== C || v.tag !== 5 && v.tag !== 6) && (v = null)) : (p = null, v = a), p !== v)) {
          if (g = Pa, x = "onMouseLeave", m = "onMouseEnter", h = "mouse", (e === "pointerout" || e === "pointerover") && (g = Aa, x = "onPointerLeave", m = "onPointerEnter", h = "pointer"), C = p == null ? f : $n(p), y = v == null ? f : $n(v), f = new g(x, h + "leave", p, n, d), f.target = C, f.relatedTarget = y, x = null, en(d) === a && (g = new g(m, h + "enter", v, n, d), g.target = y, g.relatedTarget = C, x = g), C = x, p && v) t: {
            for (g = p, m = v, h = 0, y = g; y; y = wn(y)) h++;
            for (y = 0, x = m; x; x = wn(x)) y++;
            for (; 0 < h - y; ) g = wn(g), h--;
            for (; 0 < y - h; ) m = wn(m), y--;
            for (; h--; ) {
              if (g === m || m !== null && g === m.alternate) break t;
              g = wn(g), m = wn(m);
            }
            g = null;
          }
          else g = null;
          p !== null && Va(c, f, p, g, !1), v !== null && C !== null && Va(c, C, v, g, !0);
        }
      }
      e: {
        if (f = a ? $n(a) : window, p = f.nodeName && f.nodeName.toLowerCase(), p === "select" || p === "input" && f.type === "file") var S = lm;
        else if (La(f)) if (id) S = am;
        else {
          S = um;
          var E = om;
        }
        else (p = f.nodeName) && p.toLowerCase() === "input" && (f.type === "checkbox" || f.type === "radio") && (S = sm);
        if (S && (S = S(e, a))) {
          rd(c, S, n, d);
          break e;
        }
        E && E(e, f, a), e === "focusout" && (E = f._wrapperState) && E.controlled && f.type === "number" && Jo(f, "number", f.value);
      }
      switch (E = a ? $n(a) : window, e) {
        case "focusin":
          (La(E) || E.contentEditable === "true") && (Cn = E, cu = a, zr = null);
          break;
        case "focusout":
          zr = cu = Cn = null;
          break;
        case "mousedown":
          fu = !0;
          break;
        case "contextmenu":
        case "mouseup":
        case "dragend":
          fu = !1, Ua(c, n, d);
          break;
        case "selectionchange":
          if (dm) break;
        case "keydown":
        case "keyup":
          Ua(c, n, d);
      }
      var $;
      if (vs) e: {
        switch (e) {
          case "compositionstart":
            var P = "onCompositionStart";
            break e;
          case "compositionend":
            P = "onCompositionEnd";
            break e;
          case "compositionupdate":
            P = "onCompositionUpdate";
            break e;
        }
        P = void 0;
      }
      else Nn ? td(e, n) && (P = "onCompositionEnd") : e === "keydown" && n.keyCode === 229 && (P = "onCompositionStart");
      P && (ed && n.locale !== "ko" && (Nn || P !== "onCompositionStart" ? P === "onCompositionEnd" && Nn && ($ = bf()) : (Lt = d, ms = "value" in Lt ? Lt.value : Lt.textContent, Nn = !0)), E = rl(a, P), 0 < E.length && (P = new za(P, e, null, n, d), c.push({ event: P, listeners: E }), $ ? P.data = $ : ($ = nd(n), $ !== null && (P.data = $)))), ($ = em ? tm(e, n) : nm(e, n)) && (a = rl(a, "onBeforeInput"), 0 < a.length && (d = new za("onBeforeInput", "beforeinput", null, n, d), c.push({ event: d, listeners: a }), d.data = $));
    }
    pd(c, t);
  });
}
function Qr(e, t, n) {
  return { instance: e, listener: t, currentTarget: n };
}
function rl(e, t) {
  for (var n = t + "Capture", r = []; e !== null; ) {
    var i = e, l = i.stateNode;
    i.tag === 5 && l !== null && (i = l, l = Or(e, n), l != null && r.unshift(Qr(e, l, i)), l = Or(e, t), l != null && r.push(Qr(e, l, i))), e = e.return;
  }
  return r;
}
function wn(e) {
  if (e === null) return null;
  do
    e = e.return;
  while (e && e.tag !== 5);
  return e || null;
}
function Va(e, t, n, r, i) {
  for (var l = t._reactName, o = []; n !== null && n !== r; ) {
    var u = n, s = u.alternate, a = u.stateNode;
    if (s !== null && s === r) break;
    u.tag === 5 && a !== null && (u = a, i ? (s = Or(n, l), s != null && o.unshift(Qr(n, s, u))) : i || (s = Or(n, l), s != null && o.push(Qr(n, s, u)))), n = n.return;
  }
  o.length !== 0 && e.push({ event: t, listeners: o });
}
var ym = /\r\n?/g, gm = /\u0000|\uFFFD/g;
function Wa(e) {
  return (typeof e == "string" ? e : "" + e).replace(ym, `
`).replace(gm, "");
}
function xi(e, t, n) {
  if (t = Wa(t), Wa(e) !== t && n) throw Error(M(425));
}
function il() {
}
var du = null, hu = null;
function pu(e, t) {
  return e === "textarea" || e === "noscript" || typeof t.children == "string" || typeof t.children == "number" || typeof t.dangerouslySetInnerHTML == "object" && t.dangerouslySetInnerHTML !== null && t.dangerouslySetInnerHTML.__html != null;
}
var mu = typeof setTimeout == "function" ? setTimeout : void 0, vm = typeof clearTimeout == "function" ? clearTimeout : void 0, Qa = typeof Promise == "function" ? Promise : void 0, _m = typeof queueMicrotask == "function" ? queueMicrotask : typeof Qa < "u" ? function(e) {
  return Qa.resolve(null).then(e).catch(xm);
} : mu;
function xm(e) {
  setTimeout(function() {
    throw e;
  });
}
function Eo(e, t) {
  var n = t, r = 0;
  do {
    var i = n.nextSibling;
    if (e.removeChild(n), i && i.nodeType === 8) if (n = i.data, n === "/$") {
      if (r === 0) {
        e.removeChild(i), Hr(t);
        return;
      }
      r--;
    } else n !== "$" && n !== "$?" && n !== "$!" || r++;
    n = i;
  } while (n);
  Hr(t);
}
function Ut(e) {
  for (; e != null; e = e.nextSibling) {
    var t = e.nodeType;
    if (t === 1 || t === 3) break;
    if (t === 8) {
      if (t = e.data, t === "$" || t === "$!" || t === "$?") break;
      if (t === "/$") return null;
    }
  }
  return e;
}
function Xa(e) {
  e = e.previousSibling;
  for (var t = 0; e; ) {
    if (e.nodeType === 8) {
      var n = e.data;
      if (n === "$" || n === "$!" || n === "$?") {
        if (t === 0) return e;
        t--;
      } else n === "/$" && t++;
    }
    e = e.previousSibling;
  }
  return null;
}
var lr = Math.random().toString(36).slice(2), lt = "__reactFiber$" + lr, Xr = "__reactProps$" + lr, St = "__reactContainer$" + lr, yu = "__reactEvents$" + lr, wm = "__reactListeners$" + lr, km = "__reactHandles$" + lr;
function en(e) {
  var t = e[lt];
  if (t) return t;
  for (var n = e.parentNode; n; ) {
    if (t = n[St] || n[lt]) {
      if (n = t.alternate, t.child !== null || n !== null && n.child !== null) for (e = Xa(e); e !== null; ) {
        if (n = e[lt]) return n;
        e = Xa(e);
      }
      return t;
    }
    e = n, n = e.parentNode;
  }
  return null;
}
function oi(e) {
  return e = e[lt] || e[St], !e || e.tag !== 5 && e.tag !== 6 && e.tag !== 13 && e.tag !== 3 ? null : e;
}
function $n(e) {
  if (e.tag === 5 || e.tag === 6) return e.stateNode;
  throw Error(M(33));
}
function Ul(e) {
  return e[Xr] || null;
}
var gu = [], Tn = -1;
function Kt(e) {
  return { current: e };
}
function G(e) {
  0 > Tn || (e.current = gu[Tn], gu[Tn] = null, Tn--);
}
function Y(e, t) {
  Tn++, gu[Tn] = e.current, e.current = t;
}
var Xt = {}, ve = Kt(Xt), Me = Kt(!1), cn = Xt;
function Qn(e, t) {
  var n = e.type.contextTypes;
  if (!n) return Xt;
  var r = e.stateNode;
  if (r && r.__reactInternalMemoizedUnmaskedChildContext === t) return r.__reactInternalMemoizedMaskedChildContext;
  var i = {}, l;
  for (l in n) i[l] = t[l];
  return r && (e = e.stateNode, e.__reactInternalMemoizedUnmaskedChildContext = t, e.__reactInternalMemoizedMaskedChildContext = i), i;
}
function $e(e) {
  return e = e.childContextTypes, e != null;
}
function ll() {
  G(Me), G(ve);
}
function Ya(e, t, n) {
  if (ve.current !== Xt) throw Error(M(168));
  Y(ve, t), Y(Me, n);
}
function yd(e, t, n) {
  var r = e.stateNode;
  if (t = t.childContextTypes, typeof r.getChildContext != "function") return n;
  r = r.getChildContext();
  for (var i in r) if (!(i in t)) throw Error(M(108, o0(e) || "Unknown", i));
  return ee({}, n, r);
}
function ol(e) {
  return e = (e = e.stateNode) && e.__reactInternalMemoizedMergedChildContext || Xt, cn = ve.current, Y(ve, e), Y(Me, Me.current), !0;
}
function Ka(e, t, n) {
  var r = e.stateNode;
  if (!r) throw Error(M(169));
  n ? (e = yd(e, t, cn), r.__reactInternalMemoizedMergedChildContext = e, G(Me), G(ve), Y(ve, e)) : G(Me), Y(Me, n);
}
var mt = null, Hl = !1, No = !1;
function gd(e) {
  mt === null ? mt = [e] : mt.push(e);
}
function Sm(e) {
  Hl = !0, gd(e);
}
function Gt() {
  if (!No && mt !== null) {
    No = !0;
    var e = 0, t = Q;
    try {
      var n = mt;
      for (Q = 1; e < n.length; e++) {
        var r = n[e];
        do
          r = r(!0);
        while (r !== null);
      }
      mt = null, Hl = !1;
    } catch (i) {
      throw mt !== null && (mt = mt.slice(e + 1)), Bf(fs, Gt), i;
    } finally {
      Q = t, No = !1;
    }
  }
  return null;
}
var Pn = [], zn = 0, ul = null, sl = 0, Ue = [], He = 0, fn = null, gt = 1, vt = "";
function Zt(e, t) {
  Pn[zn++] = sl, Pn[zn++] = ul, ul = e, sl = t;
}
function vd(e, t, n) {
  Ue[He++] = gt, Ue[He++] = vt, Ue[He++] = fn, fn = e;
  var r = gt;
  e = vt;
  var i = 32 - Je(r) - 1;
  r &= ~(1 << i), n += 1;
  var l = 32 - Je(t) + i;
  if (30 < l) {
    var o = i - i % 5;
    l = (r & (1 << o) - 1).toString(32), r >>= o, i -= o, gt = 1 << 32 - Je(t) + i | n << i | r, vt = l + e;
  } else gt = 1 << l | n << i | r, vt = e;
}
function xs(e) {
  e.return !== null && (Zt(e, 1), vd(e, 1, 0));
}
function ws(e) {
  for (; e === ul; ) ul = Pn[--zn], Pn[zn] = null, sl = Pn[--zn], Pn[zn] = null;
  for (; e === fn; ) fn = Ue[--He], Ue[He] = null, vt = Ue[--He], Ue[He] = null, gt = Ue[--He], Ue[He] = null;
}
var je = null, Ae = null, Z = !1, Ge = null;
function _d(e, t) {
  var n = Be(5, null, null, 0);
  n.elementType = "DELETED", n.stateNode = t, n.return = e, t = e.deletions, t === null ? (e.deletions = [n], e.flags |= 16) : t.push(n);
}
function Ga(e, t) {
  switch (e.tag) {
    case 5:
      var n = e.type;
      return t = t.nodeType !== 1 || n.toLowerCase() !== t.nodeName.toLowerCase() ? null : t, t !== null ? (e.stateNode = t, je = e, Ae = Ut(t.firstChild), !0) : !1;
    case 6:
      return t = e.pendingProps === "" || t.nodeType !== 3 ? null : t, t !== null ? (e.stateNode = t, je = e, Ae = null, !0) : !1;
    case 13:
      return t = t.nodeType !== 8 ? null : t, t !== null ? (n = fn !== null ? { id: gt, overflow: vt } : null, e.memoizedState = { dehydrated: t, treeContext: n, retryLane: 1073741824 }, n = Be(18, null, null, 0), n.stateNode = t, n.return = e, e.child = n, je = e, Ae = null, !0) : !1;
    default:
      return !1;
  }
}
function vu(e) {
  return (e.mode & 1) !== 0 && (e.flags & 128) === 0;
}
function _u(e) {
  if (Z) {
    var t = Ae;
    if (t) {
      var n = t;
      if (!Ga(e, t)) {
        if (vu(e)) throw Error(M(418));
        t = Ut(n.nextSibling);
        var r = je;
        t && Ga(e, t) ? _d(r, n) : (e.flags = e.flags & -4097 | 2, Z = !1, je = e);
      }
    } else {
      if (vu(e)) throw Error(M(418));
      e.flags = e.flags & -4097 | 2, Z = !1, je = e;
    }
  }
}
function qa(e) {
  for (e = e.return; e !== null && e.tag !== 5 && e.tag !== 3 && e.tag !== 13; ) e = e.return;
  je = e;
}
function wi(e) {
  if (e !== je) return !1;
  if (!Z) return qa(e), Z = !0, !1;
  var t;
  if ((t = e.tag !== 3) && !(t = e.tag !== 5) && (t = e.type, t = t !== "head" && t !== "body" && !pu(e.type, e.memoizedProps)), t && (t = Ae)) {
    if (vu(e)) throw xd(), Error(M(418));
    for (; t; ) _d(e, t), t = Ut(t.nextSibling);
  }
  if (qa(e), e.tag === 13) {
    if (e = e.memoizedState, e = e !== null ? e.dehydrated : null, !e) throw Error(M(317));
    e: {
      for (e = e.nextSibling, t = 0; e; ) {
        if (e.nodeType === 8) {
          var n = e.data;
          if (n === "/$") {
            if (t === 0) {
              Ae = Ut(e.nextSibling);
              break e;
            }
            t--;
          } else n !== "$" && n !== "$!" && n !== "$?" || t++;
        }
        e = e.nextSibling;
      }
      Ae = null;
    }
  } else Ae = je ? Ut(e.stateNode.nextSibling) : null;
  return !0;
}
function xd() {
  for (var e = Ae; e; ) e = Ut(e.nextSibling);
}
function Xn() {
  Ae = je = null, Z = !1;
}
function ks(e) {
  Ge === null ? Ge = [e] : Ge.push(e);
}
var Em = Mt.ReactCurrentBatchConfig;
function hr(e, t, n) {
  if (e = n.ref, e !== null && typeof e != "function" && typeof e != "object") {
    if (n._owner) {
      if (n = n._owner, n) {
        if (n.tag !== 1) throw Error(M(309));
        var r = n.stateNode;
      }
      if (!r) throw Error(M(147, e));
      var i = r, l = "" + e;
      return t !== null && t.ref !== null && typeof t.ref == "function" && t.ref._stringRef === l ? t.ref : (t = function(o) {
        var u = i.refs;
        o === null ? delete u[l] : u[l] = o;
      }, t._stringRef = l, t);
    }
    if (typeof e != "string") throw Error(M(284));
    if (!n._owner) throw Error(M(290, e));
  }
  return e;
}
function ki(e, t) {
  throw e = Object.prototype.toString.call(t), Error(M(31, e === "[object Object]" ? "object with keys {" + Object.keys(t).join(", ") + "}" : e));
}
function Za(e) {
  var t = e._init;
  return t(e._payload);
}
function wd(e) {
  function t(m, h) {
    if (e) {
      var y = m.deletions;
      y === null ? (m.deletions = [h], m.flags |= 16) : y.push(h);
    }
  }
  function n(m, h) {
    if (!e) return null;
    for (; h !== null; ) t(m, h), h = h.sibling;
    return null;
  }
  function r(m, h) {
    for (m = /* @__PURE__ */ new Map(); h !== null; ) h.key !== null ? m.set(h.key, h) : m.set(h.index, h), h = h.sibling;
    return m;
  }
  function i(m, h) {
    return m = Wt(m, h), m.index = 0, m.sibling = null, m;
  }
  function l(m, h, y) {
    return m.index = y, e ? (y = m.alternate, y !== null ? (y = y.index, y < h ? (m.flags |= 2, h) : y) : (m.flags |= 2, h)) : (m.flags |= 1048576, h);
  }
  function o(m) {
    return e && m.alternate === null && (m.flags |= 2), m;
  }
  function u(m, h, y, x) {
    return h === null || h.tag !== 6 ? (h = Ao(y, m.mode, x), h.return = m, h) : (h = i(h, y), h.return = m, h);
  }
  function s(m, h, y, x) {
    var S = y.type;
    return S === En ? d(m, h, y.props.children, x, y.key) : h !== null && (h.elementType === S || typeof S == "object" && S !== null && S.$$typeof === zt && Za(S) === h.type) ? (x = i(h, y.props), x.ref = hr(m, h, y), x.return = m, x) : (x = Wi(y.type, y.key, y.props, null, m.mode, x), x.ref = hr(m, h, y), x.return = m, x);
  }
  function a(m, h, y, x) {
    return h === null || h.tag !== 4 || h.stateNode.containerInfo !== y.containerInfo || h.stateNode.implementation !== y.implementation ? (h = jo(y, m.mode, x), h.return = m, h) : (h = i(h, y.children || []), h.return = m, h);
  }
  function d(m, h, y, x, S) {
    return h === null || h.tag !== 7 ? (h = un(y, m.mode, x, S), h.return = m, h) : (h = i(h, y), h.return = m, h);
  }
  function c(m, h, y) {
    if (typeof h == "string" && h !== "" || typeof h == "number") return h = Ao("" + h, m.mode, y), h.return = m, h;
    if (typeof h == "object" && h !== null) {
      switch (h.$$typeof) {
        case fi:
          return y = Wi(h.type, h.key, h.props, null, m.mode, y), y.ref = hr(m, null, h), y.return = m, y;
        case Sn:
          return h = jo(h, m.mode, y), h.return = m, h;
        case zt:
          var x = h._init;
          return c(m, x(h._payload), y);
      }
      if (xr(h) || sr(h)) return h = un(h, m.mode, y, null), h.return = m, h;
      ki(m, h);
    }
    return null;
  }
  function f(m, h, y, x) {
    var S = h !== null ? h.key : null;
    if (typeof y == "string" && y !== "" || typeof y == "number") return S !== null ? null : u(m, h, "" + y, x);
    if (typeof y == "object" && y !== null) {
      switch (y.$$typeof) {
        case fi:
          return y.key === S ? s(m, h, y, x) : null;
        case Sn:
          return y.key === S ? a(m, h, y, x) : null;
        case zt:
          return S = y._init, f(
            m,
            h,
            S(y._payload),
            x
          );
      }
      if (xr(y) || sr(y)) return S !== null ? null : d(m, h, y, x, null);
      ki(m, y);
    }
    return null;
  }
  function p(m, h, y, x, S) {
    if (typeof x == "string" && x !== "" || typeof x == "number") return m = m.get(y) || null, u(h, m, "" + x, S);
    if (typeof x == "object" && x !== null) {
      switch (x.$$typeof) {
        case fi:
          return m = m.get(x.key === null ? y : x.key) || null, s(h, m, x, S);
        case Sn:
          return m = m.get(x.key === null ? y : x.key) || null, a(h, m, x, S);
        case zt:
          var E = x._init;
          return p(m, h, y, E(x._payload), S);
      }
      if (xr(x) || sr(x)) return m = m.get(y) || null, d(h, m, x, S, null);
      ki(h, x);
    }
    return null;
  }
  function v(m, h, y, x) {
    for (var S = null, E = null, $ = h, P = h = 0, L = null; $ !== null && P < y.length; P++) {
      $.index > P ? (L = $, $ = null) : L = $.sibling;
      var j = f(m, $, y[P], x);
      if (j === null) {
        $ === null && ($ = L);
        break;
      }
      e && $ && j.alternate === null && t(m, $), h = l(j, h, P), E === null ? S = j : E.sibling = j, E = j, $ = L;
    }
    if (P === y.length) return n(m, $), Z && Zt(m, P), S;
    if ($ === null) {
      for (; P < y.length; P++) $ = c(m, y[P], x), $ !== null && (h = l($, h, P), E === null ? S = $ : E.sibling = $, E = $);
      return Z && Zt(m, P), S;
    }
    for ($ = r(m, $); P < y.length; P++) L = p($, m, P, y[P], x), L !== null && (e && L.alternate !== null && $.delete(L.key === null ? P : L.key), h = l(L, h, P), E === null ? S = L : E.sibling = L, E = L);
    return e && $.forEach(function(N) {
      return t(m, N);
    }), Z && Zt(m, P), S;
  }
  function g(m, h, y, x) {
    var S = sr(y);
    if (typeof S != "function") throw Error(M(150));
    if (y = S.call(y), y == null) throw Error(M(151));
    for (var E = S = null, $ = h, P = h = 0, L = null, j = y.next(); $ !== null && !j.done; P++, j = y.next()) {
      $.index > P ? (L = $, $ = null) : L = $.sibling;
      var N = f(m, $, j.value, x);
      if (N === null) {
        $ === null && ($ = L);
        break;
      }
      e && $ && N.alternate === null && t(m, $), h = l(N, h, P), E === null ? S = N : E.sibling = N, E = N, $ = L;
    }
    if (j.done) return n(
      m,
      $
    ), Z && Zt(m, P), S;
    if ($ === null) {
      for (; !j.done; P++, j = y.next()) j = c(m, j.value, x), j !== null && (h = l(j, h, P), E === null ? S = j : E.sibling = j, E = j);
      return Z && Zt(m, P), S;
    }
    for ($ = r(m, $); !j.done; P++, j = y.next()) j = p($, m, P, j.value, x), j !== null && (e && j.alternate !== null && $.delete(j.key === null ? P : j.key), h = l(j, h, P), E === null ? S = j : E.sibling = j, E = j);
    return e && $.forEach(function(A) {
      return t(m, A);
    }), Z && Zt(m, P), S;
  }
  function C(m, h, y, x) {
    if (typeof y == "object" && y !== null && y.type === En && y.key === null && (y = y.props.children), typeof y == "object" && y !== null) {
      switch (y.$$typeof) {
        case fi:
          e: {
            for (var S = y.key, E = h; E !== null; ) {
              if (E.key === S) {
                if (S = y.type, S === En) {
                  if (E.tag === 7) {
                    n(m, E.sibling), h = i(E, y.props.children), h.return = m, m = h;
                    break e;
                  }
                } else if (E.elementType === S || typeof S == "object" && S !== null && S.$$typeof === zt && Za(S) === E.type) {
                  n(m, E.sibling), h = i(E, y.props), h.ref = hr(m, E, y), h.return = m, m = h;
                  break e;
                }
                n(m, E);
                break;
              } else t(m, E);
              E = E.sibling;
            }
            y.type === En ? (h = un(y.props.children, m.mode, x, y.key), h.return = m, m = h) : (x = Wi(y.type, y.key, y.props, null, m.mode, x), x.ref = hr(m, h, y), x.return = m, m = x);
          }
          return o(m);
        case Sn:
          e: {
            for (E = y.key; h !== null; ) {
              if (h.key === E) if (h.tag === 4 && h.stateNode.containerInfo === y.containerInfo && h.stateNode.implementation === y.implementation) {
                n(m, h.sibling), h = i(h, y.children || []), h.return = m, m = h;
                break e;
              } else {
                n(m, h);
                break;
              }
              else t(m, h);
              h = h.sibling;
            }
            h = jo(y, m.mode, x), h.return = m, m = h;
          }
          return o(m);
        case zt:
          return E = y._init, C(m, h, E(y._payload), x);
      }
      if (xr(y)) return v(m, h, y, x);
      if (sr(y)) return g(m, h, y, x);
      ki(m, y);
    }
    return typeof y == "string" && y !== "" || typeof y == "number" ? (y = "" + y, h !== null && h.tag === 6 ? (n(m, h.sibling), h = i(h, y), h.return = m, m = h) : (n(m, h), h = Ao(y, m.mode, x), h.return = m, m = h), o(m)) : n(m, h);
  }
  return C;
}
var Yn = wd(!0), kd = wd(!1), al = Kt(null), cl = null, An = null, Ss = null;
function Es() {
  Ss = An = cl = null;
}
function Ns(e) {
  var t = al.current;
  G(al), e._currentValue = t;
}
function xu(e, t, n) {
  for (; e !== null; ) {
    var r = e.alternate;
    if ((e.childLanes & t) !== t ? (e.childLanes |= t, r !== null && (r.childLanes |= t)) : r !== null && (r.childLanes & t) !== t && (r.childLanes |= t), e === n) break;
    e = e.return;
  }
}
function Dn(e, t) {
  cl = e, Ss = An = null, e = e.dependencies, e !== null && e.firstContext !== null && (e.lanes & t && (Ce = !0), e.firstContext = null);
}
function We(e) {
  var t = e._currentValue;
  if (Ss !== e) if (e = { context: e, memoizedValue: t, next: null }, An === null) {
    if (cl === null) throw Error(M(308));
    An = e, cl.dependencies = { lanes: 0, firstContext: e };
  } else An = An.next = e;
  return t;
}
var tn = null;
function Cs(e) {
  tn === null ? tn = [e] : tn.push(e);
}
function Sd(e, t, n, r) {
  var i = t.interleaved;
  return i === null ? (n.next = n, Cs(t)) : (n.next = i.next, i.next = n), t.interleaved = n, Et(e, r);
}
function Et(e, t) {
  e.lanes |= t;
  var n = e.alternate;
  for (n !== null && (n.lanes |= t), n = e, e = e.return; e !== null; ) e.childLanes |= t, n = e.alternate, n !== null && (n.childLanes |= t), n = e, e = e.return;
  return n.tag === 3 ? n.stateNode : null;
}
var At = !1;
function Ms(e) {
  e.updateQueue = { baseState: e.memoizedState, firstBaseUpdate: null, lastBaseUpdate: null, shared: { pending: null, interleaved: null, lanes: 0 }, effects: null };
}
function Ed(e, t) {
  e = e.updateQueue, t.updateQueue === e && (t.updateQueue = { baseState: e.baseState, firstBaseUpdate: e.firstBaseUpdate, lastBaseUpdate: e.lastBaseUpdate, shared: e.shared, effects: e.effects });
}
function xt(e, t) {
  return { eventTime: e, lane: t, tag: 0, payload: null, callback: null, next: null };
}
function Ht(e, t, n) {
  var r = e.updateQueue;
  if (r === null) return null;
  if (r = r.shared, H & 2) {
    var i = r.pending;
    return i === null ? t.next = t : (t.next = i.next, i.next = t), r.pending = t, Et(e, n);
  }
  return i = r.interleaved, i === null ? (t.next = t, Cs(r)) : (t.next = i.next, i.next = t), r.interleaved = t, Et(e, n);
}
function Oi(e, t, n) {
  if (t = t.updateQueue, t !== null && (t = t.shared, (n & 4194240) !== 0)) {
    var r = t.lanes;
    r &= e.pendingLanes, n |= r, t.lanes = n, ds(e, n);
  }
}
function Ja(e, t) {
  var n = e.updateQueue, r = e.alternate;
  if (r !== null && (r = r.updateQueue, n === r)) {
    var i = null, l = null;
    if (n = n.firstBaseUpdate, n !== null) {
      do {
        var o = { eventTime: n.eventTime, lane: n.lane, tag: n.tag, payload: n.payload, callback: n.callback, next: null };
        l === null ? i = l = o : l = l.next = o, n = n.next;
      } while (n !== null);
      l === null ? i = l = t : l = l.next = t;
    } else i = l = t;
    n = { baseState: r.baseState, firstBaseUpdate: i, lastBaseUpdate: l, shared: r.shared, effects: r.effects }, e.updateQueue = n;
    return;
  }
  e = n.lastBaseUpdate, e === null ? n.firstBaseUpdate = t : e.next = t, n.lastBaseUpdate = t;
}
function fl(e, t, n, r) {
  var i = e.updateQueue;
  At = !1;
  var l = i.firstBaseUpdate, o = i.lastBaseUpdate, u = i.shared.pending;
  if (u !== null) {
    i.shared.pending = null;
    var s = u, a = s.next;
    s.next = null, o === null ? l = a : o.next = a, o = s;
    var d = e.alternate;
    d !== null && (d = d.updateQueue, u = d.lastBaseUpdate, u !== o && (u === null ? d.firstBaseUpdate = a : u.next = a, d.lastBaseUpdate = s));
  }
  if (l !== null) {
    var c = i.baseState;
    o = 0, d = a = s = null, u = l;
    do {
      var f = u.lane, p = u.eventTime;
      if ((r & f) === f) {
        d !== null && (d = d.next = {
          eventTime: p,
          lane: 0,
          tag: u.tag,
          payload: u.payload,
          callback: u.callback,
          next: null
        });
        e: {
          var v = e, g = u;
          switch (f = t, p = n, g.tag) {
            case 1:
              if (v = g.payload, typeof v == "function") {
                c = v.call(p, c, f);
                break e;
              }
              c = v;
              break e;
            case 3:
              v.flags = v.flags & -65537 | 128;
            case 0:
              if (v = g.payload, f = typeof v == "function" ? v.call(p, c, f) : v, f == null) break e;
              c = ee({}, c, f);
              break e;
            case 2:
              At = !0;
          }
        }
        u.callback !== null && u.lane !== 0 && (e.flags |= 64, f = i.effects, f === null ? i.effects = [u] : f.push(u));
      } else p = { eventTime: p, lane: f, tag: u.tag, payload: u.payload, callback: u.callback, next: null }, d === null ? (a = d = p, s = c) : d = d.next = p, o |= f;
      if (u = u.next, u === null) {
        if (u = i.shared.pending, u === null) break;
        f = u, u = f.next, f.next = null, i.lastBaseUpdate = f, i.shared.pending = null;
      }
    } while (!0);
    if (d === null && (s = c), i.baseState = s, i.firstBaseUpdate = a, i.lastBaseUpdate = d, t = i.shared.interleaved, t !== null) {
      i = t;
      do
        o |= i.lane, i = i.next;
      while (i !== t);
    } else l === null && (i.shared.lanes = 0);
    hn |= o, e.lanes = o, e.memoizedState = c;
  }
}
function ba(e, t, n) {
  if (e = t.effects, t.effects = null, e !== null) for (t = 0; t < e.length; t++) {
    var r = e[t], i = r.callback;
    if (i !== null) {
      if (r.callback = null, r = n, typeof i != "function") throw Error(M(191, i));
      i.call(r);
    }
  }
}
var ui = {}, st = Kt(ui), Yr = Kt(ui), Kr = Kt(ui);
function nn(e) {
  if (e === ui) throw Error(M(174));
  return e;
}
function $s(e, t) {
  switch (Y(Kr, t), Y(Yr, e), Y(st, ui), e = t.nodeType, e) {
    case 9:
    case 11:
      t = (t = t.documentElement) ? t.namespaceURI : eu(null, "");
      break;
    default:
      e = e === 8 ? t.parentNode : t, t = e.namespaceURI || null, e = e.tagName, t = eu(t, e);
  }
  G(st), Y(st, t);
}
function Kn() {
  G(st), G(Yr), G(Kr);
}
function Nd(e) {
  nn(Kr.current);
  var t = nn(st.current), n = eu(t, e.type);
  t !== n && (Y(Yr, e), Y(st, n));
}
function Ts(e) {
  Yr.current === e && (G(st), G(Yr));
}
var J = Kt(0);
function dl(e) {
  for (var t = e; t !== null; ) {
    if (t.tag === 13) {
      var n = t.memoizedState;
      if (n !== null && (n = n.dehydrated, n === null || n.data === "$?" || n.data === "$!")) return t;
    } else if (t.tag === 19 && t.memoizedProps.revealOrder !== void 0) {
      if (t.flags & 128) return t;
    } else if (t.child !== null) {
      t.child.return = t, t = t.child;
      continue;
    }
    if (t === e) break;
    for (; t.sibling === null; ) {
      if (t.return === null || t.return === e) return null;
      t = t.return;
    }
    t.sibling.return = t.return, t = t.sibling;
  }
  return null;
}
var Co = [];
function Ps() {
  for (var e = 0; e < Co.length; e++) Co[e]._workInProgressVersionPrimary = null;
  Co.length = 0;
}
var Di = Mt.ReactCurrentDispatcher, Mo = Mt.ReactCurrentBatchConfig, dn = 0, b = null, ue = null, ae = null, hl = !1, Ar = !1, Gr = 0, Nm = 0;
function me() {
  throw Error(M(321));
}
function zs(e, t) {
  if (t === null) return !1;
  for (var n = 0; n < t.length && n < e.length; n++) if (!et(e[n], t[n])) return !1;
  return !0;
}
function As(e, t, n, r, i, l) {
  if (dn = l, b = t, t.memoizedState = null, t.updateQueue = null, t.lanes = 0, Di.current = e === null || e.memoizedState === null ? Tm : Pm, e = n(r, i), Ar) {
    l = 0;
    do {
      if (Ar = !1, Gr = 0, 25 <= l) throw Error(M(301));
      l += 1, ae = ue = null, t.updateQueue = null, Di.current = zm, e = n(r, i);
    } while (Ar);
  }
  if (Di.current = pl, t = ue !== null && ue.next !== null, dn = 0, ae = ue = b = null, hl = !1, t) throw Error(M(300));
  return e;
}
function js() {
  var e = Gr !== 0;
  return Gr = 0, e;
}
function it() {
  var e = { memoizedState: null, baseState: null, baseQueue: null, queue: null, next: null };
  return ae === null ? b.memoizedState = ae = e : ae = ae.next = e, ae;
}
function Qe() {
  if (ue === null) {
    var e = b.alternate;
    e = e !== null ? e.memoizedState : null;
  } else e = ue.next;
  var t = ae === null ? b.memoizedState : ae.next;
  if (t !== null) ae = t, ue = e;
  else {
    if (e === null) throw Error(M(310));
    ue = e, e = { memoizedState: ue.memoizedState, baseState: ue.baseState, baseQueue: ue.baseQueue, queue: ue.queue, next: null }, ae === null ? b.memoizedState = ae = e : ae = ae.next = e;
  }
  return ae;
}
function qr(e, t) {
  return typeof t == "function" ? t(e) : t;
}
function $o(e) {
  var t = Qe(), n = t.queue;
  if (n === null) throw Error(M(311));
  n.lastRenderedReducer = e;
  var r = ue, i = r.baseQueue, l = n.pending;
  if (l !== null) {
    if (i !== null) {
      var o = i.next;
      i.next = l.next, l.next = o;
    }
    r.baseQueue = i = l, n.pending = null;
  }
  if (i !== null) {
    l = i.next, r = r.baseState;
    var u = o = null, s = null, a = l;
    do {
      var d = a.lane;
      if ((dn & d) === d) s !== null && (s = s.next = { lane: 0, action: a.action, hasEagerState: a.hasEagerState, eagerState: a.eagerState, next: null }), r = a.hasEagerState ? a.eagerState : e(r, a.action);
      else {
        var c = {
          lane: d,
          action: a.action,
          hasEagerState: a.hasEagerState,
          eagerState: a.eagerState,
          next: null
        };
        s === null ? (u = s = c, o = r) : s = s.next = c, b.lanes |= d, hn |= d;
      }
      a = a.next;
    } while (a !== null && a !== l);
    s === null ? o = r : s.next = u, et(r, t.memoizedState) || (Ce = !0), t.memoizedState = r, t.baseState = o, t.baseQueue = s, n.lastRenderedState = r;
  }
  if (e = n.interleaved, e !== null) {
    i = e;
    do
      l = i.lane, b.lanes |= l, hn |= l, i = i.next;
    while (i !== e);
  } else i === null && (n.lanes = 0);
  return [t.memoizedState, n.dispatch];
}
function To(e) {
  var t = Qe(), n = t.queue;
  if (n === null) throw Error(M(311));
  n.lastRenderedReducer = e;
  var r = n.dispatch, i = n.pending, l = t.memoizedState;
  if (i !== null) {
    n.pending = null;
    var o = i = i.next;
    do
      l = e(l, o.action), o = o.next;
    while (o !== i);
    et(l, t.memoizedState) || (Ce = !0), t.memoizedState = l, t.baseQueue === null && (t.baseState = l), n.lastRenderedState = l;
  }
  return [l, r];
}
function Cd() {
}
function Md(e, t) {
  var n = b, r = Qe(), i = t(), l = !et(r.memoizedState, i);
  if (l && (r.memoizedState = i, Ce = !0), r = r.queue, Rs(Pd.bind(null, n, r, e), [e]), r.getSnapshot !== t || l || ae !== null && ae.memoizedState.tag & 1) {
    if (n.flags |= 2048, Zr(9, Td.bind(null, n, r, i, t), void 0, null), fe === null) throw Error(M(349));
    dn & 30 || $d(n, t, i);
  }
  return i;
}
function $d(e, t, n) {
  e.flags |= 16384, e = { getSnapshot: t, value: n }, t = b.updateQueue, t === null ? (t = { lastEffect: null, stores: null }, b.updateQueue = t, t.stores = [e]) : (n = t.stores, n === null ? t.stores = [e] : n.push(e));
}
function Td(e, t, n, r) {
  t.value = n, t.getSnapshot = r, zd(t) && Ad(e);
}
function Pd(e, t, n) {
  return n(function() {
    zd(t) && Ad(e);
  });
}
function zd(e) {
  var t = e.getSnapshot;
  e = e.value;
  try {
    var n = t();
    return !et(e, n);
  } catch {
    return !0;
  }
}
function Ad(e) {
  var t = Et(e, 1);
  t !== null && be(t, e, 1, -1);
}
function ec(e) {
  var t = it();
  return typeof e == "function" && (e = e()), t.memoizedState = t.baseState = e, e = { pending: null, interleaved: null, lanes: 0, dispatch: null, lastRenderedReducer: qr, lastRenderedState: e }, t.queue = e, e = e.dispatch = $m.bind(null, b, e), [t.memoizedState, e];
}
function Zr(e, t, n, r) {
  return e = { tag: e, create: t, destroy: n, deps: r, next: null }, t = b.updateQueue, t === null ? (t = { lastEffect: null, stores: null }, b.updateQueue = t, t.lastEffect = e.next = e) : (n = t.lastEffect, n === null ? t.lastEffect = e.next = e : (r = n.next, n.next = e, e.next = r, t.lastEffect = e)), e;
}
function jd() {
  return Qe().memoizedState;
}
function Ui(e, t, n, r) {
  var i = it();
  b.flags |= e, i.memoizedState = Zr(1 | t, n, void 0, r === void 0 ? null : r);
}
function Bl(e, t, n, r) {
  var i = Qe();
  r = r === void 0 ? null : r;
  var l = void 0;
  if (ue !== null) {
    var o = ue.memoizedState;
    if (l = o.destroy, r !== null && zs(r, o.deps)) {
      i.memoizedState = Zr(t, n, l, r);
      return;
    }
  }
  b.flags |= e, i.memoizedState = Zr(1 | t, n, l, r);
}
function tc(e, t) {
  return Ui(8390656, 8, e, t);
}
function Rs(e, t) {
  return Bl(2048, 8, e, t);
}
function Rd(e, t) {
  return Bl(4, 2, e, t);
}
function Ld(e, t) {
  return Bl(4, 4, e, t);
}
function Id(e, t) {
  if (typeof t == "function") return e = e(), t(e), function() {
    t(null);
  };
  if (t != null) return e = e(), t.current = e, function() {
    t.current = null;
  };
}
function Fd(e, t, n) {
  return n = n != null ? n.concat([e]) : null, Bl(4, 4, Id.bind(null, t, e), n);
}
function Ls() {
}
function Od(e, t) {
  var n = Qe();
  t = t === void 0 ? null : t;
  var r = n.memoizedState;
  return r !== null && t !== null && zs(t, r[1]) ? r[0] : (n.memoizedState = [e, t], e);
}
function Dd(e, t) {
  var n = Qe();
  t = t === void 0 ? null : t;
  var r = n.memoizedState;
  return r !== null && t !== null && zs(t, r[1]) ? r[0] : (e = e(), n.memoizedState = [e, t], e);
}
function Ud(e, t, n) {
  return dn & 21 ? (et(n, t) || (n = Qf(), b.lanes |= n, hn |= n, e.baseState = !0), t) : (e.baseState && (e.baseState = !1, Ce = !0), e.memoizedState = n);
}
function Cm(e, t) {
  var n = Q;
  Q = n !== 0 && 4 > n ? n : 4, e(!0);
  var r = Mo.transition;
  Mo.transition = {};
  try {
    e(!1), t();
  } finally {
    Q = n, Mo.transition = r;
  }
}
function Hd() {
  return Qe().memoizedState;
}
function Mm(e, t, n) {
  var r = Vt(e);
  if (n = { lane: r, action: n, hasEagerState: !1, eagerState: null, next: null }, Bd(e)) Vd(t, n);
  else if (n = Sd(e, t, n, r), n !== null) {
    var i = xe();
    be(n, e, r, i), Wd(n, t, r);
  }
}
function $m(e, t, n) {
  var r = Vt(e), i = { lane: r, action: n, hasEagerState: !1, eagerState: null, next: null };
  if (Bd(e)) Vd(t, i);
  else {
    var l = e.alternate;
    if (e.lanes === 0 && (l === null || l.lanes === 0) && (l = t.lastRenderedReducer, l !== null)) try {
      var o = t.lastRenderedState, u = l(o, n);
      if (i.hasEagerState = !0, i.eagerState = u, et(u, o)) {
        var s = t.interleaved;
        s === null ? (i.next = i, Cs(t)) : (i.next = s.next, s.next = i), t.interleaved = i;
        return;
      }
    } catch {
    } finally {
    }
    n = Sd(e, t, i, r), n !== null && (i = xe(), be(n, e, r, i), Wd(n, t, r));
  }
}
function Bd(e) {
  var t = e.alternate;
  return e === b || t !== null && t === b;
}
function Vd(e, t) {
  Ar = hl = !0;
  var n = e.pending;
  n === null ? t.next = t : (t.next = n.next, n.next = t), e.pending = t;
}
function Wd(e, t, n) {
  if (n & 4194240) {
    var r = t.lanes;
    r &= e.pendingLanes, n |= r, t.lanes = n, ds(e, n);
  }
}
var pl = { readContext: We, useCallback: me, useContext: me, useEffect: me, useImperativeHandle: me, useInsertionEffect: me, useLayoutEffect: me, useMemo: me, useReducer: me, useRef: me, useState: me, useDebugValue: me, useDeferredValue: me, useTransition: me, useMutableSource: me, useSyncExternalStore: me, useId: me, unstable_isNewReconciler: !1 }, Tm = { readContext: We, useCallback: function(e, t) {
  return it().memoizedState = [e, t === void 0 ? null : t], e;
}, useContext: We, useEffect: tc, useImperativeHandle: function(e, t, n) {
  return n = n != null ? n.concat([e]) : null, Ui(
    4194308,
    4,
    Id.bind(null, t, e),
    n
  );
}, useLayoutEffect: function(e, t) {
  return Ui(4194308, 4, e, t);
}, useInsertionEffect: function(e, t) {
  return Ui(4, 2, e, t);
}, useMemo: function(e, t) {
  var n = it();
  return t = t === void 0 ? null : t, e = e(), n.memoizedState = [e, t], e;
}, useReducer: function(e, t, n) {
  var r = it();
  return t = n !== void 0 ? n(t) : t, r.memoizedState = r.baseState = t, e = { pending: null, interleaved: null, lanes: 0, dispatch: null, lastRenderedReducer: e, lastRenderedState: t }, r.queue = e, e = e.dispatch = Mm.bind(null, b, e), [r.memoizedState, e];
}, useRef: function(e) {
  var t = it();
  return e = { current: e }, t.memoizedState = e;
}, useState: ec, useDebugValue: Ls, useDeferredValue: function(e) {
  return it().memoizedState = e;
}, useTransition: function() {
  var e = ec(!1), t = e[0];
  return e = Cm.bind(null, e[1]), it().memoizedState = e, [t, e];
}, useMutableSource: function() {
}, useSyncExternalStore: function(e, t, n) {
  var r = b, i = it();
  if (Z) {
    if (n === void 0) throw Error(M(407));
    n = n();
  } else {
    if (n = t(), fe === null) throw Error(M(349));
    dn & 30 || $d(r, t, n);
  }
  i.memoizedState = n;
  var l = { value: n, getSnapshot: t };
  return i.queue = l, tc(Pd.bind(
    null,
    r,
    l,
    e
  ), [e]), r.flags |= 2048, Zr(9, Td.bind(null, r, l, n, t), void 0, null), n;
}, useId: function() {
  var e = it(), t = fe.identifierPrefix;
  if (Z) {
    var n = vt, r = gt;
    n = (r & ~(1 << 32 - Je(r) - 1)).toString(32) + n, t = ":" + t + "R" + n, n = Gr++, 0 < n && (t += "H" + n.toString(32)), t += ":";
  } else n = Nm++, t = ":" + t + "r" + n.toString(32) + ":";
  return e.memoizedState = t;
}, unstable_isNewReconciler: !1 }, Pm = {
  readContext: We,
  useCallback: Od,
  useContext: We,
  useEffect: Rs,
  useImperativeHandle: Fd,
  useInsertionEffect: Rd,
  useLayoutEffect: Ld,
  useMemo: Dd,
  useReducer: $o,
  useRef: jd,
  useState: function() {
    return $o(qr);
  },
  useDebugValue: Ls,
  useDeferredValue: function(e) {
    var t = Qe();
    return Ud(t, ue.memoizedState, e);
  },
  useTransition: function() {
    var e = $o(qr)[0], t = Qe().memoizedState;
    return [e, t];
  },
  useMutableSource: Cd,
  useSyncExternalStore: Md,
  useId: Hd,
  unstable_isNewReconciler: !1
}, zm = { readContext: We, useCallback: Od, useContext: We, useEffect: Rs, useImperativeHandle: Fd, useInsertionEffect: Rd, useLayoutEffect: Ld, useMemo: Dd, useReducer: To, useRef: jd, useState: function() {
  return To(qr);
}, useDebugValue: Ls, useDeferredValue: function(e) {
  var t = Qe();
  return ue === null ? t.memoizedState = e : Ud(t, ue.memoizedState, e);
}, useTransition: function() {
  var e = To(qr)[0], t = Qe().memoizedState;
  return [e, t];
}, useMutableSource: Cd, useSyncExternalStore: Md, useId: Hd, unstable_isNewReconciler: !1 };
function Ye(e, t) {
  if (e && e.defaultProps) {
    t = ee({}, t), e = e.defaultProps;
    for (var n in e) t[n] === void 0 && (t[n] = e[n]);
    return t;
  }
  return t;
}
function wu(e, t, n, r) {
  t = e.memoizedState, n = n(r, t), n = n == null ? t : ee({}, t, n), e.memoizedState = n, e.lanes === 0 && (e.updateQueue.baseState = n);
}
var Vl = { isMounted: function(e) {
  return (e = e._reactInternals) ? _n(e) === e : !1;
}, enqueueSetState: function(e, t, n) {
  e = e._reactInternals;
  var r = xe(), i = Vt(e), l = xt(r, i);
  l.payload = t, n != null && (l.callback = n), t = Ht(e, l, i), t !== null && (be(t, e, i, r), Oi(t, e, i));
}, enqueueReplaceState: function(e, t, n) {
  e = e._reactInternals;
  var r = xe(), i = Vt(e), l = xt(r, i);
  l.tag = 1, l.payload = t, n != null && (l.callback = n), t = Ht(e, l, i), t !== null && (be(t, e, i, r), Oi(t, e, i));
}, enqueueForceUpdate: function(e, t) {
  e = e._reactInternals;
  var n = xe(), r = Vt(e), i = xt(n, r);
  i.tag = 2, t != null && (i.callback = t), t = Ht(e, i, r), t !== null && (be(t, e, r, n), Oi(t, e, r));
} };
function nc(e, t, n, r, i, l, o) {
  return e = e.stateNode, typeof e.shouldComponentUpdate == "function" ? e.shouldComponentUpdate(r, l, o) : t.prototype && t.prototype.isPureReactComponent ? !Vr(n, r) || !Vr(i, l) : !0;
}
function Qd(e, t, n) {
  var r = !1, i = Xt, l = t.contextType;
  return typeof l == "object" && l !== null ? l = We(l) : (i = $e(t) ? cn : ve.current, r = t.contextTypes, l = (r = r != null) ? Qn(e, i) : Xt), t = new t(n, l), e.memoizedState = t.state !== null && t.state !== void 0 ? t.state : null, t.updater = Vl, e.stateNode = t, t._reactInternals = e, r && (e = e.stateNode, e.__reactInternalMemoizedUnmaskedChildContext = i, e.__reactInternalMemoizedMaskedChildContext = l), t;
}
function rc(e, t, n, r) {
  e = t.state, typeof t.componentWillReceiveProps == "function" && t.componentWillReceiveProps(n, r), typeof t.UNSAFE_componentWillReceiveProps == "function" && t.UNSAFE_componentWillReceiveProps(n, r), t.state !== e && Vl.enqueueReplaceState(t, t.state, null);
}
function ku(e, t, n, r) {
  var i = e.stateNode;
  i.props = n, i.state = e.memoizedState, i.refs = {}, Ms(e);
  var l = t.contextType;
  typeof l == "object" && l !== null ? i.context = We(l) : (l = $e(t) ? cn : ve.current, i.context = Qn(e, l)), i.state = e.memoizedState, l = t.getDerivedStateFromProps, typeof l == "function" && (wu(e, t, l, n), i.state = e.memoizedState), typeof t.getDerivedStateFromProps == "function" || typeof i.getSnapshotBeforeUpdate == "function" || typeof i.UNSAFE_componentWillMount != "function" && typeof i.componentWillMount != "function" || (t = i.state, typeof i.componentWillMount == "function" && i.componentWillMount(), typeof i.UNSAFE_componentWillMount == "function" && i.UNSAFE_componentWillMount(), t !== i.state && Vl.enqueueReplaceState(i, i.state, null), fl(e, n, i, r), i.state = e.memoizedState), typeof i.componentDidMount == "function" && (e.flags |= 4194308);
}
function Gn(e, t) {
  try {
    var n = "", r = t;
    do
      n += l0(r), r = r.return;
    while (r);
    var i = n;
  } catch (l) {
    i = `
Error generating stack: ` + l.message + `
` + l.stack;
  }
  return { value: e, source: t, stack: i, digest: null };
}
function Po(e, t, n) {
  return { value: e, source: null, stack: n ?? null, digest: t ?? null };
}
function Su(e, t) {
  try {
    console.error(t.value);
  } catch (n) {
    setTimeout(function() {
      throw n;
    });
  }
}
var Am = typeof WeakMap == "function" ? WeakMap : Map;
function Xd(e, t, n) {
  n = xt(-1, n), n.tag = 3, n.payload = { element: null };
  var r = t.value;
  return n.callback = function() {
    yl || (yl = !0, ju = r), Su(e, t);
  }, n;
}
function Yd(e, t, n) {
  n = xt(-1, n), n.tag = 3;
  var r = e.type.getDerivedStateFromError;
  if (typeof r == "function") {
    var i = t.value;
    n.payload = function() {
      return r(i);
    }, n.callback = function() {
      Su(e, t);
    };
  }
  var l = e.stateNode;
  return l !== null && typeof l.componentDidCatch == "function" && (n.callback = function() {
    Su(e, t), typeof r != "function" && (Bt === null ? Bt = /* @__PURE__ */ new Set([this]) : Bt.add(this));
    var o = t.stack;
    this.componentDidCatch(t.value, { componentStack: o !== null ? o : "" });
  }), n;
}
function ic(e, t, n) {
  var r = e.pingCache;
  if (r === null) {
    r = e.pingCache = new Am();
    var i = /* @__PURE__ */ new Set();
    r.set(t, i);
  } else i = r.get(t), i === void 0 && (i = /* @__PURE__ */ new Set(), r.set(t, i));
  i.has(n) || (i.add(n), e = Xm.bind(null, e, t, n), t.then(e, e));
}
function lc(e) {
  do {
    var t;
    if ((t = e.tag === 13) && (t = e.memoizedState, t = t !== null ? t.dehydrated !== null : !0), t) return e;
    e = e.return;
  } while (e !== null);
  return null;
}
function oc(e, t, n, r, i) {
  return e.mode & 1 ? (e.flags |= 65536, e.lanes = i, e) : (e === t ? e.flags |= 65536 : (e.flags |= 128, n.flags |= 131072, n.flags &= -52805, n.tag === 1 && (n.alternate === null ? n.tag = 17 : (t = xt(-1, 1), t.tag = 2, Ht(n, t, 1))), n.lanes |= 1), e);
}
var jm = Mt.ReactCurrentOwner, Ce = !1;
function _e(e, t, n, r) {
  t.child = e === null ? kd(t, null, n, r) : Yn(t, e.child, n, r);
}
function uc(e, t, n, r, i) {
  n = n.render;
  var l = t.ref;
  return Dn(t, i), r = As(e, t, n, r, l, i), n = js(), e !== null && !Ce ? (t.updateQueue = e.updateQueue, t.flags &= -2053, e.lanes &= ~i, Nt(e, t, i)) : (Z && n && xs(t), t.flags |= 1, _e(e, t, r, i), t.child);
}
function sc(e, t, n, r, i) {
  if (e === null) {
    var l = n.type;
    return typeof l == "function" && !Vs(l) && l.defaultProps === void 0 && n.compare === null && n.defaultProps === void 0 ? (t.tag = 15, t.type = l, Kd(e, t, l, r, i)) : (e = Wi(n.type, null, r, t, t.mode, i), e.ref = t.ref, e.return = t, t.child = e);
  }
  if (l = e.child, !(e.lanes & i)) {
    var o = l.memoizedProps;
    if (n = n.compare, n = n !== null ? n : Vr, n(o, r) && e.ref === t.ref) return Nt(e, t, i);
  }
  return t.flags |= 1, e = Wt(l, r), e.ref = t.ref, e.return = t, t.child = e;
}
function Kd(e, t, n, r, i) {
  if (e !== null) {
    var l = e.memoizedProps;
    if (Vr(l, r) && e.ref === t.ref) if (Ce = !1, t.pendingProps = r = l, (e.lanes & i) !== 0) e.flags & 131072 && (Ce = !0);
    else return t.lanes = e.lanes, Nt(e, t, i);
  }
  return Eu(e, t, n, r, i);
}
function Gd(e, t, n) {
  var r = t.pendingProps, i = r.children, l = e !== null ? e.memoizedState : null;
  if (r.mode === "hidden") if (!(t.mode & 1)) t.memoizedState = { baseLanes: 0, cachePool: null, transitions: null }, Y(Rn, ze), ze |= n;
  else {
    if (!(n & 1073741824)) return e = l !== null ? l.baseLanes | n : n, t.lanes = t.childLanes = 1073741824, t.memoizedState = { baseLanes: e, cachePool: null, transitions: null }, t.updateQueue = null, Y(Rn, ze), ze |= e, null;
    t.memoizedState = { baseLanes: 0, cachePool: null, transitions: null }, r = l !== null ? l.baseLanes : n, Y(Rn, ze), ze |= r;
  }
  else l !== null ? (r = l.baseLanes | n, t.memoizedState = null) : r = n, Y(Rn, ze), ze |= r;
  return _e(e, t, i, n), t.child;
}
function qd(e, t) {
  var n = t.ref;
  (e === null && n !== null || e !== null && e.ref !== n) && (t.flags |= 512, t.flags |= 2097152);
}
function Eu(e, t, n, r, i) {
  var l = $e(n) ? cn : ve.current;
  return l = Qn(t, l), Dn(t, i), n = As(e, t, n, r, l, i), r = js(), e !== null && !Ce ? (t.updateQueue = e.updateQueue, t.flags &= -2053, e.lanes &= ~i, Nt(e, t, i)) : (Z && r && xs(t), t.flags |= 1, _e(e, t, n, i), t.child);
}
function ac(e, t, n, r, i) {
  if ($e(n)) {
    var l = !0;
    ol(t);
  } else l = !1;
  if (Dn(t, i), t.stateNode === null) Hi(e, t), Qd(t, n, r), ku(t, n, r, i), r = !0;
  else if (e === null) {
    var o = t.stateNode, u = t.memoizedProps;
    o.props = u;
    var s = o.context, a = n.contextType;
    typeof a == "object" && a !== null ? a = We(a) : (a = $e(n) ? cn : ve.current, a = Qn(t, a));
    var d = n.getDerivedStateFromProps, c = typeof d == "function" || typeof o.getSnapshotBeforeUpdate == "function";
    c || typeof o.UNSAFE_componentWillReceiveProps != "function" && typeof o.componentWillReceiveProps != "function" || (u !== r || s !== a) && rc(t, o, r, a), At = !1;
    var f = t.memoizedState;
    o.state = f, fl(t, r, o, i), s = t.memoizedState, u !== r || f !== s || Me.current || At ? (typeof d == "function" && (wu(t, n, d, r), s = t.memoizedState), (u = At || nc(t, n, u, r, f, s, a)) ? (c || typeof o.UNSAFE_componentWillMount != "function" && typeof o.componentWillMount != "function" || (typeof o.componentWillMount == "function" && o.componentWillMount(), typeof o.UNSAFE_componentWillMount == "function" && o.UNSAFE_componentWillMount()), typeof o.componentDidMount == "function" && (t.flags |= 4194308)) : (typeof o.componentDidMount == "function" && (t.flags |= 4194308), t.memoizedProps = r, t.memoizedState = s), o.props = r, o.state = s, o.context = a, r = u) : (typeof o.componentDidMount == "function" && (t.flags |= 4194308), r = !1);
  } else {
    o = t.stateNode, Ed(e, t), u = t.memoizedProps, a = t.type === t.elementType ? u : Ye(t.type, u), o.props = a, c = t.pendingProps, f = o.context, s = n.contextType, typeof s == "object" && s !== null ? s = We(s) : (s = $e(n) ? cn : ve.current, s = Qn(t, s));
    var p = n.getDerivedStateFromProps;
    (d = typeof p == "function" || typeof o.getSnapshotBeforeUpdate == "function") || typeof o.UNSAFE_componentWillReceiveProps != "function" && typeof o.componentWillReceiveProps != "function" || (u !== c || f !== s) && rc(t, o, r, s), At = !1, f = t.memoizedState, o.state = f, fl(t, r, o, i);
    var v = t.memoizedState;
    u !== c || f !== v || Me.current || At ? (typeof p == "function" && (wu(t, n, p, r), v = t.memoizedState), (a = At || nc(t, n, a, r, f, v, s) || !1) ? (d || typeof o.UNSAFE_componentWillUpdate != "function" && typeof o.componentWillUpdate != "function" || (typeof o.componentWillUpdate == "function" && o.componentWillUpdate(r, v, s), typeof o.UNSAFE_componentWillUpdate == "function" && o.UNSAFE_componentWillUpdate(r, v, s)), typeof o.componentDidUpdate == "function" && (t.flags |= 4), typeof o.getSnapshotBeforeUpdate == "function" && (t.flags |= 1024)) : (typeof o.componentDidUpdate != "function" || u === e.memoizedProps && f === e.memoizedState || (t.flags |= 4), typeof o.getSnapshotBeforeUpdate != "function" || u === e.memoizedProps && f === e.memoizedState || (t.flags |= 1024), t.memoizedProps = r, t.memoizedState = v), o.props = r, o.state = v, o.context = s, r = a) : (typeof o.componentDidUpdate != "function" || u === e.memoizedProps && f === e.memoizedState || (t.flags |= 4), typeof o.getSnapshotBeforeUpdate != "function" || u === e.memoizedProps && f === e.memoizedState || (t.flags |= 1024), r = !1);
  }
  return Nu(e, t, n, r, l, i);
}
function Nu(e, t, n, r, i, l) {
  qd(e, t);
  var o = (t.flags & 128) !== 0;
  if (!r && !o) return i && Ka(t, n, !1), Nt(e, t, l);
  r = t.stateNode, jm.current = t;
  var u = o && typeof n.getDerivedStateFromError != "function" ? null : r.render();
  return t.flags |= 1, e !== null && o ? (t.child = Yn(t, e.child, null, l), t.child = Yn(t, null, u, l)) : _e(e, t, u, l), t.memoizedState = r.state, i && Ka(t, n, !0), t.child;
}
function Zd(e) {
  var t = e.stateNode;
  t.pendingContext ? Ya(e, t.pendingContext, t.pendingContext !== t.context) : t.context && Ya(e, t.context, !1), $s(e, t.containerInfo);
}
function cc(e, t, n, r, i) {
  return Xn(), ks(i), t.flags |= 256, _e(e, t, n, r), t.child;
}
var Cu = { dehydrated: null, treeContext: null, retryLane: 0 };
function Mu(e) {
  return { baseLanes: e, cachePool: null, transitions: null };
}
function Jd(e, t, n) {
  var r = t.pendingProps, i = J.current, l = !1, o = (t.flags & 128) !== 0, u;
  if ((u = o) || (u = e !== null && e.memoizedState === null ? !1 : (i & 2) !== 0), u ? (l = !0, t.flags &= -129) : (e === null || e.memoizedState !== null) && (i |= 1), Y(J, i & 1), e === null)
    return _u(t), e = t.memoizedState, e !== null && (e = e.dehydrated, e !== null) ? (t.mode & 1 ? e.data === "$!" ? t.lanes = 8 : t.lanes = 1073741824 : t.lanes = 1, null) : (o = r.children, e = r.fallback, l ? (r = t.mode, l = t.child, o = { mode: "hidden", children: o }, !(r & 1) && l !== null ? (l.childLanes = 0, l.pendingProps = o) : l = Xl(o, r, 0, null), e = un(e, r, n, null), l.return = t, e.return = t, l.sibling = e, t.child = l, t.child.memoizedState = Mu(n), t.memoizedState = Cu, e) : Is(t, o));
  if (i = e.memoizedState, i !== null && (u = i.dehydrated, u !== null)) return Rm(e, t, o, r, u, i, n);
  if (l) {
    l = r.fallback, o = t.mode, i = e.child, u = i.sibling;
    var s = { mode: "hidden", children: r.children };
    return !(o & 1) && t.child !== i ? (r = t.child, r.childLanes = 0, r.pendingProps = s, t.deletions = null) : (r = Wt(i, s), r.subtreeFlags = i.subtreeFlags & 14680064), u !== null ? l = Wt(u, l) : (l = un(l, o, n, null), l.flags |= 2), l.return = t, r.return = t, r.sibling = l, t.child = r, r = l, l = t.child, o = e.child.memoizedState, o = o === null ? Mu(n) : { baseLanes: o.baseLanes | n, cachePool: null, transitions: o.transitions }, l.memoizedState = o, l.childLanes = e.childLanes & ~n, t.memoizedState = Cu, r;
  }
  return l = e.child, e = l.sibling, r = Wt(l, { mode: "visible", children: r.children }), !(t.mode & 1) && (r.lanes = n), r.return = t, r.sibling = null, e !== null && (n = t.deletions, n === null ? (t.deletions = [e], t.flags |= 16) : n.push(e)), t.child = r, t.memoizedState = null, r;
}
function Is(e, t) {
  return t = Xl({ mode: "visible", children: t }, e.mode, 0, null), t.return = e, e.child = t;
}
function Si(e, t, n, r) {
  return r !== null && ks(r), Yn(t, e.child, null, n), e = Is(t, t.pendingProps.children), e.flags |= 2, t.memoizedState = null, e;
}
function Rm(e, t, n, r, i, l, o) {
  if (n)
    return t.flags & 256 ? (t.flags &= -257, r = Po(Error(M(422))), Si(e, t, o, r)) : t.memoizedState !== null ? (t.child = e.child, t.flags |= 128, null) : (l = r.fallback, i = t.mode, r = Xl({ mode: "visible", children: r.children }, i, 0, null), l = un(l, i, o, null), l.flags |= 2, r.return = t, l.return = t, r.sibling = l, t.child = r, t.mode & 1 && Yn(t, e.child, null, o), t.child.memoizedState = Mu(o), t.memoizedState = Cu, l);
  if (!(t.mode & 1)) return Si(e, t, o, null);
  if (i.data === "$!") {
    if (r = i.nextSibling && i.nextSibling.dataset, r) var u = r.dgst;
    return r = u, l = Error(M(419)), r = Po(l, r, void 0), Si(e, t, o, r);
  }
  if (u = (o & e.childLanes) !== 0, Ce || u) {
    if (r = fe, r !== null) {
      switch (o & -o) {
        case 4:
          i = 2;
          break;
        case 16:
          i = 8;
          break;
        case 64:
        case 128:
        case 256:
        case 512:
        case 1024:
        case 2048:
        case 4096:
        case 8192:
        case 16384:
        case 32768:
        case 65536:
        case 131072:
        case 262144:
        case 524288:
        case 1048576:
        case 2097152:
        case 4194304:
        case 8388608:
        case 16777216:
        case 33554432:
        case 67108864:
          i = 32;
          break;
        case 536870912:
          i = 268435456;
          break;
        default:
          i = 0;
      }
      i = i & (r.suspendedLanes | o) ? 0 : i, i !== 0 && i !== l.retryLane && (l.retryLane = i, Et(e, i), be(r, e, i, -1));
    }
    return Bs(), r = Po(Error(M(421))), Si(e, t, o, r);
  }
  return i.data === "$?" ? (t.flags |= 128, t.child = e.child, t = Ym.bind(null, e), i._reactRetry = t, null) : (e = l.treeContext, Ae = Ut(i.nextSibling), je = t, Z = !0, Ge = null, e !== null && (Ue[He++] = gt, Ue[He++] = vt, Ue[He++] = fn, gt = e.id, vt = e.overflow, fn = t), t = Is(t, r.children), t.flags |= 4096, t);
}
function fc(e, t, n) {
  e.lanes |= t;
  var r = e.alternate;
  r !== null && (r.lanes |= t), xu(e.return, t, n);
}
function zo(e, t, n, r, i) {
  var l = e.memoizedState;
  l === null ? e.memoizedState = { isBackwards: t, rendering: null, renderingStartTime: 0, last: r, tail: n, tailMode: i } : (l.isBackwards = t, l.rendering = null, l.renderingStartTime = 0, l.last = r, l.tail = n, l.tailMode = i);
}
function bd(e, t, n) {
  var r = t.pendingProps, i = r.revealOrder, l = r.tail;
  if (_e(e, t, r.children, n), r = J.current, r & 2) r = r & 1 | 2, t.flags |= 128;
  else {
    if (e !== null && e.flags & 128) e: for (e = t.child; e !== null; ) {
      if (e.tag === 13) e.memoizedState !== null && fc(e, n, t);
      else if (e.tag === 19) fc(e, n, t);
      else if (e.child !== null) {
        e.child.return = e, e = e.child;
        continue;
      }
      if (e === t) break e;
      for (; e.sibling === null; ) {
        if (e.return === null || e.return === t) break e;
        e = e.return;
      }
      e.sibling.return = e.return, e = e.sibling;
    }
    r &= 1;
  }
  if (Y(J, r), !(t.mode & 1)) t.memoizedState = null;
  else switch (i) {
    case "forwards":
      for (n = t.child, i = null; n !== null; ) e = n.alternate, e !== null && dl(e) === null && (i = n), n = n.sibling;
      n = i, n === null ? (i = t.child, t.child = null) : (i = n.sibling, n.sibling = null), zo(t, !1, i, n, l);
      break;
    case "backwards":
      for (n = null, i = t.child, t.child = null; i !== null; ) {
        if (e = i.alternate, e !== null && dl(e) === null) {
          t.child = i;
          break;
        }
        e = i.sibling, i.sibling = n, n = i, i = e;
      }
      zo(t, !0, n, null, l);
      break;
    case "together":
      zo(t, !1, null, null, void 0);
      break;
    default:
      t.memoizedState = null;
  }
  return t.child;
}
function Hi(e, t) {
  !(t.mode & 1) && e !== null && (e.alternate = null, t.alternate = null, t.flags |= 2);
}
function Nt(e, t, n) {
  if (e !== null && (t.dependencies = e.dependencies), hn |= t.lanes, !(n & t.childLanes)) return null;
  if (e !== null && t.child !== e.child) throw Error(M(153));
  if (t.child !== null) {
    for (e = t.child, n = Wt(e, e.pendingProps), t.child = n, n.return = t; e.sibling !== null; ) e = e.sibling, n = n.sibling = Wt(e, e.pendingProps), n.return = t;
    n.sibling = null;
  }
  return t.child;
}
function Lm(e, t, n) {
  switch (t.tag) {
    case 3:
      Zd(t), Xn();
      break;
    case 5:
      Nd(t);
      break;
    case 1:
      $e(t.type) && ol(t);
      break;
    case 4:
      $s(t, t.stateNode.containerInfo);
      break;
    case 10:
      var r = t.type._context, i = t.memoizedProps.value;
      Y(al, r._currentValue), r._currentValue = i;
      break;
    case 13:
      if (r = t.memoizedState, r !== null)
        return r.dehydrated !== null ? (Y(J, J.current & 1), t.flags |= 128, null) : n & t.child.childLanes ? Jd(e, t, n) : (Y(J, J.current & 1), e = Nt(e, t, n), e !== null ? e.sibling : null);
      Y(J, J.current & 1);
      break;
    case 19:
      if (r = (n & t.childLanes) !== 0, e.flags & 128) {
        if (r) return bd(e, t, n);
        t.flags |= 128;
      }
      if (i = t.memoizedState, i !== null && (i.rendering = null, i.tail = null, i.lastEffect = null), Y(J, J.current), r) break;
      return null;
    case 22:
    case 23:
      return t.lanes = 0, Gd(e, t, n);
  }
  return Nt(e, t, n);
}
var eh, $u, th, nh;
eh = function(e, t) {
  for (var n = t.child; n !== null; ) {
    if (n.tag === 5 || n.tag === 6) e.appendChild(n.stateNode);
    else if (n.tag !== 4 && n.child !== null) {
      n.child.return = n, n = n.child;
      continue;
    }
    if (n === t) break;
    for (; n.sibling === null; ) {
      if (n.return === null || n.return === t) return;
      n = n.return;
    }
    n.sibling.return = n.return, n = n.sibling;
  }
};
$u = function() {
};
th = function(e, t, n, r) {
  var i = e.memoizedProps;
  if (i !== r) {
    e = t.stateNode, nn(st.current);
    var l = null;
    switch (n) {
      case "input":
        i = qo(e, i), r = qo(e, r), l = [];
        break;
      case "select":
        i = ee({}, i, { value: void 0 }), r = ee({}, r, { value: void 0 }), l = [];
        break;
      case "textarea":
        i = bo(e, i), r = bo(e, r), l = [];
        break;
      default:
        typeof i.onClick != "function" && typeof r.onClick == "function" && (e.onclick = il);
    }
    tu(n, r);
    var o;
    n = null;
    for (a in i) if (!r.hasOwnProperty(a) && i.hasOwnProperty(a) && i[a] != null) if (a === "style") {
      var u = i[a];
      for (o in u) u.hasOwnProperty(o) && (n || (n = {}), n[o] = "");
    } else a !== "dangerouslySetInnerHTML" && a !== "children" && a !== "suppressContentEditableWarning" && a !== "suppressHydrationWarning" && a !== "autoFocus" && (Ir.hasOwnProperty(a) ? l || (l = []) : (l = l || []).push(a, null));
    for (a in r) {
      var s = r[a];
      if (u = i != null ? i[a] : void 0, r.hasOwnProperty(a) && s !== u && (s != null || u != null)) if (a === "style") if (u) {
        for (o in u) !u.hasOwnProperty(o) || s && s.hasOwnProperty(o) || (n || (n = {}), n[o] = "");
        for (o in s) s.hasOwnProperty(o) && u[o] !== s[o] && (n || (n = {}), n[o] = s[o]);
      } else n || (l || (l = []), l.push(
        a,
        n
      )), n = s;
      else a === "dangerouslySetInnerHTML" ? (s = s ? s.__html : void 0, u = u ? u.__html : void 0, s != null && u !== s && (l = l || []).push(a, s)) : a === "children" ? typeof s != "string" && typeof s != "number" || (l = l || []).push(a, "" + s) : a !== "suppressContentEditableWarning" && a !== "suppressHydrationWarning" && (Ir.hasOwnProperty(a) ? (s != null && a === "onScroll" && K("scroll", e), l || u === s || (l = [])) : (l = l || []).push(a, s));
    }
    n && (l = l || []).push("style", n);
    var a = l;
    (t.updateQueue = a) && (t.flags |= 4);
  }
};
nh = function(e, t, n, r) {
  n !== r && (t.flags |= 4);
};
function pr(e, t) {
  if (!Z) switch (e.tailMode) {
    case "hidden":
      t = e.tail;
      for (var n = null; t !== null; ) t.alternate !== null && (n = t), t = t.sibling;
      n === null ? e.tail = null : n.sibling = null;
      break;
    case "collapsed":
      n = e.tail;
      for (var r = null; n !== null; ) n.alternate !== null && (r = n), n = n.sibling;
      r === null ? t || e.tail === null ? e.tail = null : e.tail.sibling = null : r.sibling = null;
  }
}
function ye(e) {
  var t = e.alternate !== null && e.alternate.child === e.child, n = 0, r = 0;
  if (t) for (var i = e.child; i !== null; ) n |= i.lanes | i.childLanes, r |= i.subtreeFlags & 14680064, r |= i.flags & 14680064, i.return = e, i = i.sibling;
  else for (i = e.child; i !== null; ) n |= i.lanes | i.childLanes, r |= i.subtreeFlags, r |= i.flags, i.return = e, i = i.sibling;
  return e.subtreeFlags |= r, e.childLanes = n, t;
}
function Im(e, t, n) {
  var r = t.pendingProps;
  switch (ws(t), t.tag) {
    case 2:
    case 16:
    case 15:
    case 0:
    case 11:
    case 7:
    case 8:
    case 12:
    case 9:
    case 14:
      return ye(t), null;
    case 1:
      return $e(t.type) && ll(), ye(t), null;
    case 3:
      return r = t.stateNode, Kn(), G(Me), G(ve), Ps(), r.pendingContext && (r.context = r.pendingContext, r.pendingContext = null), (e === null || e.child === null) && (wi(t) ? t.flags |= 4 : e === null || e.memoizedState.isDehydrated && !(t.flags & 256) || (t.flags |= 1024, Ge !== null && (Iu(Ge), Ge = null))), $u(e, t), ye(t), null;
    case 5:
      Ts(t);
      var i = nn(Kr.current);
      if (n = t.type, e !== null && t.stateNode != null) th(e, t, n, r, i), e.ref !== t.ref && (t.flags |= 512, t.flags |= 2097152);
      else {
        if (!r) {
          if (t.stateNode === null) throw Error(M(166));
          return ye(t), null;
        }
        if (e = nn(st.current), wi(t)) {
          r = t.stateNode, n = t.type;
          var l = t.memoizedProps;
          switch (r[lt] = t, r[Xr] = l, e = (t.mode & 1) !== 0, n) {
            case "dialog":
              K("cancel", r), K("close", r);
              break;
            case "iframe":
            case "object":
            case "embed":
              K("load", r);
              break;
            case "video":
            case "audio":
              for (i = 0; i < kr.length; i++) K(kr[i], r);
              break;
            case "source":
              K("error", r);
              break;
            case "img":
            case "image":
            case "link":
              K(
                "error",
                r
              ), K("load", r);
              break;
            case "details":
              K("toggle", r);
              break;
            case "input":
              xa(r, l), K("invalid", r);
              break;
            case "select":
              r._wrapperState = { wasMultiple: !!l.multiple }, K("invalid", r);
              break;
            case "textarea":
              ka(r, l), K("invalid", r);
          }
          tu(n, l), i = null;
          for (var o in l) if (l.hasOwnProperty(o)) {
            var u = l[o];
            o === "children" ? typeof u == "string" ? r.textContent !== u && (l.suppressHydrationWarning !== !0 && xi(r.textContent, u, e), i = ["children", u]) : typeof u == "number" && r.textContent !== "" + u && (l.suppressHydrationWarning !== !0 && xi(
              r.textContent,
              u,
              e
            ), i = ["children", "" + u]) : Ir.hasOwnProperty(o) && u != null && o === "onScroll" && K("scroll", r);
          }
          switch (n) {
            case "input":
              di(r), wa(r, l, !0);
              break;
            case "textarea":
              di(r), Sa(r);
              break;
            case "select":
            case "option":
              break;
            default:
              typeof l.onClick == "function" && (r.onclick = il);
          }
          r = i, t.updateQueue = r, r !== null && (t.flags |= 4);
        } else {
          o = i.nodeType === 9 ? i : i.ownerDocument, e === "http://www.w3.org/1999/xhtml" && (e = Pf(n)), e === "http://www.w3.org/1999/xhtml" ? n === "script" ? (e = o.createElement("div"), e.innerHTML = "<script><\/script>", e = e.removeChild(e.firstChild)) : typeof r.is == "string" ? e = o.createElement(n, { is: r.is }) : (e = o.createElement(n), n === "select" && (o = e, r.multiple ? o.multiple = !0 : r.size && (o.size = r.size))) : e = o.createElementNS(e, n), e[lt] = t, e[Xr] = r, eh(e, t, !1, !1), t.stateNode = e;
          e: {
            switch (o = nu(n, r), n) {
              case "dialog":
                K("cancel", e), K("close", e), i = r;
                break;
              case "iframe":
              case "object":
              case "embed":
                K("load", e), i = r;
                break;
              case "video":
              case "audio":
                for (i = 0; i < kr.length; i++) K(kr[i], e);
                i = r;
                break;
              case "source":
                K("error", e), i = r;
                break;
              case "img":
              case "image":
              case "link":
                K(
                  "error",
                  e
                ), K("load", e), i = r;
                break;
              case "details":
                K("toggle", e), i = r;
                break;
              case "input":
                xa(e, r), i = qo(e, r), K("invalid", e);
                break;
              case "option":
                i = r;
                break;
              case "select":
                e._wrapperState = { wasMultiple: !!r.multiple }, i = ee({}, r, { value: void 0 }), K("invalid", e);
                break;
              case "textarea":
                ka(e, r), i = bo(e, r), K("invalid", e);
                break;
              default:
                i = r;
            }
            tu(n, i), u = i;
            for (l in u) if (u.hasOwnProperty(l)) {
              var s = u[l];
              l === "style" ? jf(e, s) : l === "dangerouslySetInnerHTML" ? (s = s ? s.__html : void 0, s != null && zf(e, s)) : l === "children" ? typeof s == "string" ? (n !== "textarea" || s !== "") && Fr(e, s) : typeof s == "number" && Fr(e, "" + s) : l !== "suppressContentEditableWarning" && l !== "suppressHydrationWarning" && l !== "autoFocus" && (Ir.hasOwnProperty(l) ? s != null && l === "onScroll" && K("scroll", e) : s != null && os(e, l, s, o));
            }
            switch (n) {
              case "input":
                di(e), wa(e, r, !1);
                break;
              case "textarea":
                di(e), Sa(e);
                break;
              case "option":
                r.value != null && e.setAttribute("value", "" + Qt(r.value));
                break;
              case "select":
                e.multiple = !!r.multiple, l = r.value, l != null ? Ln(e, !!r.multiple, l, !1) : r.defaultValue != null && Ln(
                  e,
                  !!r.multiple,
                  r.defaultValue,
                  !0
                );
                break;
              default:
                typeof i.onClick == "function" && (e.onclick = il);
            }
            switch (n) {
              case "button":
              case "input":
              case "select":
              case "textarea":
                r = !!r.autoFocus;
                break e;
              case "img":
                r = !0;
                break e;
              default:
                r = !1;
            }
          }
          r && (t.flags |= 4);
        }
        t.ref !== null && (t.flags |= 512, t.flags |= 2097152);
      }
      return ye(t), null;
    case 6:
      if (e && t.stateNode != null) nh(e, t, e.memoizedProps, r);
      else {
        if (typeof r != "string" && t.stateNode === null) throw Error(M(166));
        if (n = nn(Kr.current), nn(st.current), wi(t)) {
          if (r = t.stateNode, n = t.memoizedProps, r[lt] = t, (l = r.nodeValue !== n) && (e = je, e !== null)) switch (e.tag) {
            case 3:
              xi(r.nodeValue, n, (e.mode & 1) !== 0);
              break;
            case 5:
              e.memoizedProps.suppressHydrationWarning !== !0 && xi(r.nodeValue, n, (e.mode & 1) !== 0);
          }
          l && (t.flags |= 4);
        } else r = (n.nodeType === 9 ? n : n.ownerDocument).createTextNode(r), r[lt] = t, t.stateNode = r;
      }
      return ye(t), null;
    case 13:
      if (G(J), r = t.memoizedState, e === null || e.memoizedState !== null && e.memoizedState.dehydrated !== null) {
        if (Z && Ae !== null && t.mode & 1 && !(t.flags & 128)) xd(), Xn(), t.flags |= 98560, l = !1;
        else if (l = wi(t), r !== null && r.dehydrated !== null) {
          if (e === null) {
            if (!l) throw Error(M(318));
            if (l = t.memoizedState, l = l !== null ? l.dehydrated : null, !l) throw Error(M(317));
            l[lt] = t;
          } else Xn(), !(t.flags & 128) && (t.memoizedState = null), t.flags |= 4;
          ye(t), l = !1;
        } else Ge !== null && (Iu(Ge), Ge = null), l = !0;
        if (!l) return t.flags & 65536 ? t : null;
      }
      return t.flags & 128 ? (t.lanes = n, t) : (r = r !== null, r !== (e !== null && e.memoizedState !== null) && r && (t.child.flags |= 8192, t.mode & 1 && (e === null || J.current & 1 ? se === 0 && (se = 3) : Bs())), t.updateQueue !== null && (t.flags |= 4), ye(t), null);
    case 4:
      return Kn(), $u(e, t), e === null && Wr(t.stateNode.containerInfo), ye(t), null;
    case 10:
      return Ns(t.type._context), ye(t), null;
    case 17:
      return $e(t.type) && ll(), ye(t), null;
    case 19:
      if (G(J), l = t.memoizedState, l === null) return ye(t), null;
      if (r = (t.flags & 128) !== 0, o = l.rendering, o === null) if (r) pr(l, !1);
      else {
        if (se !== 0 || e !== null && e.flags & 128) for (e = t.child; e !== null; ) {
          if (o = dl(e), o !== null) {
            for (t.flags |= 128, pr(l, !1), r = o.updateQueue, r !== null && (t.updateQueue = r, t.flags |= 4), t.subtreeFlags = 0, r = n, n = t.child; n !== null; ) l = n, e = r, l.flags &= 14680066, o = l.alternate, o === null ? (l.childLanes = 0, l.lanes = e, l.child = null, l.subtreeFlags = 0, l.memoizedProps = null, l.memoizedState = null, l.updateQueue = null, l.dependencies = null, l.stateNode = null) : (l.childLanes = o.childLanes, l.lanes = o.lanes, l.child = o.child, l.subtreeFlags = 0, l.deletions = null, l.memoizedProps = o.memoizedProps, l.memoizedState = o.memoizedState, l.updateQueue = o.updateQueue, l.type = o.type, e = o.dependencies, l.dependencies = e === null ? null : { lanes: e.lanes, firstContext: e.firstContext }), n = n.sibling;
            return Y(J, J.current & 1 | 2), t.child;
          }
          e = e.sibling;
        }
        l.tail !== null && ne() > qn && (t.flags |= 128, r = !0, pr(l, !1), t.lanes = 4194304);
      }
      else {
        if (!r) if (e = dl(o), e !== null) {
          if (t.flags |= 128, r = !0, n = e.updateQueue, n !== null && (t.updateQueue = n, t.flags |= 4), pr(l, !0), l.tail === null && l.tailMode === "hidden" && !o.alternate && !Z) return ye(t), null;
        } else 2 * ne() - l.renderingStartTime > qn && n !== 1073741824 && (t.flags |= 128, r = !0, pr(l, !1), t.lanes = 4194304);
        l.isBackwards ? (o.sibling = t.child, t.child = o) : (n = l.last, n !== null ? n.sibling = o : t.child = o, l.last = o);
      }
      return l.tail !== null ? (t = l.tail, l.rendering = t, l.tail = t.sibling, l.renderingStartTime = ne(), t.sibling = null, n = J.current, Y(J, r ? n & 1 | 2 : n & 1), t) : (ye(t), null);
    case 22:
    case 23:
      return Hs(), r = t.memoizedState !== null, e !== null && e.memoizedState !== null !== r && (t.flags |= 8192), r && t.mode & 1 ? ze & 1073741824 && (ye(t), t.subtreeFlags & 6 && (t.flags |= 8192)) : ye(t), null;
    case 24:
      return null;
    case 25:
      return null;
  }
  throw Error(M(156, t.tag));
}
function Fm(e, t) {
  switch (ws(t), t.tag) {
    case 1:
      return $e(t.type) && ll(), e = t.flags, e & 65536 ? (t.flags = e & -65537 | 128, t) : null;
    case 3:
      return Kn(), G(Me), G(ve), Ps(), e = t.flags, e & 65536 && !(e & 128) ? (t.flags = e & -65537 | 128, t) : null;
    case 5:
      return Ts(t), null;
    case 13:
      if (G(J), e = t.memoizedState, e !== null && e.dehydrated !== null) {
        if (t.alternate === null) throw Error(M(340));
        Xn();
      }
      return e = t.flags, e & 65536 ? (t.flags = e & -65537 | 128, t) : null;
    case 19:
      return G(J), null;
    case 4:
      return Kn(), null;
    case 10:
      return Ns(t.type._context), null;
    case 22:
    case 23:
      return Hs(), null;
    case 24:
      return null;
    default:
      return null;
  }
}
var Ei = !1, ge = !1, Om = typeof WeakSet == "function" ? WeakSet : Set, R = null;
function jn(e, t) {
  var n = e.ref;
  if (n !== null) if (typeof n == "function") try {
    n(null);
  } catch (r) {
    te(e, t, r);
  }
  else n.current = null;
}
function Tu(e, t, n) {
  try {
    n();
  } catch (r) {
    te(e, t, r);
  }
}
var dc = !1;
function Dm(e, t) {
  if (du = tl, e = ud(), _s(e)) {
    if ("selectionStart" in e) var n = { start: e.selectionStart, end: e.selectionEnd };
    else e: {
      n = (n = e.ownerDocument) && n.defaultView || window;
      var r = n.getSelection && n.getSelection();
      if (r && r.rangeCount !== 0) {
        n = r.anchorNode;
        var i = r.anchorOffset, l = r.focusNode;
        r = r.focusOffset;
        try {
          n.nodeType, l.nodeType;
        } catch {
          n = null;
          break e;
        }
        var o = 0, u = -1, s = -1, a = 0, d = 0, c = e, f = null;
        t: for (; ; ) {
          for (var p; c !== n || i !== 0 && c.nodeType !== 3 || (u = o + i), c !== l || r !== 0 && c.nodeType !== 3 || (s = o + r), c.nodeType === 3 && (o += c.nodeValue.length), (p = c.firstChild) !== null; )
            f = c, c = p;
          for (; ; ) {
            if (c === e) break t;
            if (f === n && ++a === i && (u = o), f === l && ++d === r && (s = o), (p = c.nextSibling) !== null) break;
            c = f, f = c.parentNode;
          }
          c = p;
        }
        n = u === -1 || s === -1 ? null : { start: u, end: s };
      } else n = null;
    }
    n = n || { start: 0, end: 0 };
  } else n = null;
  for (hu = { focusedElem: e, selectionRange: n }, tl = !1, R = t; R !== null; ) if (t = R, e = t.child, (t.subtreeFlags & 1028) !== 0 && e !== null) e.return = t, R = e;
  else for (; R !== null; ) {
    t = R;
    try {
      var v = t.alternate;
      if (t.flags & 1024) switch (t.tag) {
        case 0:
        case 11:
        case 15:
          break;
        case 1:
          if (v !== null) {
            var g = v.memoizedProps, C = v.memoizedState, m = t.stateNode, h = m.getSnapshotBeforeUpdate(t.elementType === t.type ? g : Ye(t.type, g), C);
            m.__reactInternalSnapshotBeforeUpdate = h;
          }
          break;
        case 3:
          var y = t.stateNode.containerInfo;
          y.nodeType === 1 ? y.textContent = "" : y.nodeType === 9 && y.documentElement && y.removeChild(y.documentElement);
          break;
        case 5:
        case 6:
        case 4:
        case 17:
          break;
        default:
          throw Error(M(163));
      }
    } catch (x) {
      te(t, t.return, x);
    }
    if (e = t.sibling, e !== null) {
      e.return = t.return, R = e;
      break;
    }
    R = t.return;
  }
  return v = dc, dc = !1, v;
}
function jr(e, t, n) {
  var r = t.updateQueue;
  if (r = r !== null ? r.lastEffect : null, r !== null) {
    var i = r = r.next;
    do {
      if ((i.tag & e) === e) {
        var l = i.destroy;
        i.destroy = void 0, l !== void 0 && Tu(t, n, l);
      }
      i = i.next;
    } while (i !== r);
  }
}
function Wl(e, t) {
  if (t = t.updateQueue, t = t !== null ? t.lastEffect : null, t !== null) {
    var n = t = t.next;
    do {
      if ((n.tag & e) === e) {
        var r = n.create;
        n.destroy = r();
      }
      n = n.next;
    } while (n !== t);
  }
}
function Pu(e) {
  var t = e.ref;
  if (t !== null) {
    var n = e.stateNode;
    switch (e.tag) {
      case 5:
        e = n;
        break;
      default:
        e = n;
    }
    typeof t == "function" ? t(e) : t.current = e;
  }
}
function rh(e) {
  var t = e.alternate;
  t !== null && (e.alternate = null, rh(t)), e.child = null, e.deletions = null, e.sibling = null, e.tag === 5 && (t = e.stateNode, t !== null && (delete t[lt], delete t[Xr], delete t[yu], delete t[wm], delete t[km])), e.stateNode = null, e.return = null, e.dependencies = null, e.memoizedProps = null, e.memoizedState = null, e.pendingProps = null, e.stateNode = null, e.updateQueue = null;
}
function ih(e) {
  return e.tag === 5 || e.tag === 3 || e.tag === 4;
}
function hc(e) {
  e: for (; ; ) {
    for (; e.sibling === null; ) {
      if (e.return === null || ih(e.return)) return null;
      e = e.return;
    }
    for (e.sibling.return = e.return, e = e.sibling; e.tag !== 5 && e.tag !== 6 && e.tag !== 18; ) {
      if (e.flags & 2 || e.child === null || e.tag === 4) continue e;
      e.child.return = e, e = e.child;
    }
    if (!(e.flags & 2)) return e.stateNode;
  }
}
function zu(e, t, n) {
  var r = e.tag;
  if (r === 5 || r === 6) e = e.stateNode, t ? n.nodeType === 8 ? n.parentNode.insertBefore(e, t) : n.insertBefore(e, t) : (n.nodeType === 8 ? (t = n.parentNode, t.insertBefore(e, n)) : (t = n, t.appendChild(e)), n = n._reactRootContainer, n != null || t.onclick !== null || (t.onclick = il));
  else if (r !== 4 && (e = e.child, e !== null)) for (zu(e, t, n), e = e.sibling; e !== null; ) zu(e, t, n), e = e.sibling;
}
function Au(e, t, n) {
  var r = e.tag;
  if (r === 5 || r === 6) e = e.stateNode, t ? n.insertBefore(e, t) : n.appendChild(e);
  else if (r !== 4 && (e = e.child, e !== null)) for (Au(e, t, n), e = e.sibling; e !== null; ) Au(e, t, n), e = e.sibling;
}
var de = null, Ke = !1;
function Pt(e, t, n) {
  for (n = n.child; n !== null; ) lh(e, t, n), n = n.sibling;
}
function lh(e, t, n) {
  if (ut && typeof ut.onCommitFiberUnmount == "function") try {
    ut.onCommitFiberUnmount(Il, n);
  } catch {
  }
  switch (n.tag) {
    case 5:
      ge || jn(n, t);
    case 6:
      var r = de, i = Ke;
      de = null, Pt(e, t, n), de = r, Ke = i, de !== null && (Ke ? (e = de, n = n.stateNode, e.nodeType === 8 ? e.parentNode.removeChild(n) : e.removeChild(n)) : de.removeChild(n.stateNode));
      break;
    case 18:
      de !== null && (Ke ? (e = de, n = n.stateNode, e.nodeType === 8 ? Eo(e.parentNode, n) : e.nodeType === 1 && Eo(e, n), Hr(e)) : Eo(de, n.stateNode));
      break;
    case 4:
      r = de, i = Ke, de = n.stateNode.containerInfo, Ke = !0, Pt(e, t, n), de = r, Ke = i;
      break;
    case 0:
    case 11:
    case 14:
    case 15:
      if (!ge && (r = n.updateQueue, r !== null && (r = r.lastEffect, r !== null))) {
        i = r = r.next;
        do {
          var l = i, o = l.destroy;
          l = l.tag, o !== void 0 && (l & 2 || l & 4) && Tu(n, t, o), i = i.next;
        } while (i !== r);
      }
      Pt(e, t, n);
      break;
    case 1:
      if (!ge && (jn(n, t), r = n.stateNode, typeof r.componentWillUnmount == "function")) try {
        r.props = n.memoizedProps, r.state = n.memoizedState, r.componentWillUnmount();
      } catch (u) {
        te(n, t, u);
      }
      Pt(e, t, n);
      break;
    case 21:
      Pt(e, t, n);
      break;
    case 22:
      n.mode & 1 ? (ge = (r = ge) || n.memoizedState !== null, Pt(e, t, n), ge = r) : Pt(e, t, n);
      break;
    default:
      Pt(e, t, n);
  }
}
function pc(e) {
  var t = e.updateQueue;
  if (t !== null) {
    e.updateQueue = null;
    var n = e.stateNode;
    n === null && (n = e.stateNode = new Om()), t.forEach(function(r) {
      var i = Km.bind(null, e, r);
      n.has(r) || (n.add(r), r.then(i, i));
    });
  }
}
function Xe(e, t) {
  var n = t.deletions;
  if (n !== null) for (var r = 0; r < n.length; r++) {
    var i = n[r];
    try {
      var l = e, o = t, u = o;
      e: for (; u !== null; ) {
        switch (u.tag) {
          case 5:
            de = u.stateNode, Ke = !1;
            break e;
          case 3:
            de = u.stateNode.containerInfo, Ke = !0;
            break e;
          case 4:
            de = u.stateNode.containerInfo, Ke = !0;
            break e;
        }
        u = u.return;
      }
      if (de === null) throw Error(M(160));
      lh(l, o, i), de = null, Ke = !1;
      var s = i.alternate;
      s !== null && (s.return = null), i.return = null;
    } catch (a) {
      te(i, t, a);
    }
  }
  if (t.subtreeFlags & 12854) for (t = t.child; t !== null; ) oh(t, e), t = t.sibling;
}
function oh(e, t) {
  var n = e.alternate, r = e.flags;
  switch (e.tag) {
    case 0:
    case 11:
    case 14:
    case 15:
      if (Xe(t, e), rt(e), r & 4) {
        try {
          jr(3, e, e.return), Wl(3, e);
        } catch (g) {
          te(e, e.return, g);
        }
        try {
          jr(5, e, e.return);
        } catch (g) {
          te(e, e.return, g);
        }
      }
      break;
    case 1:
      Xe(t, e), rt(e), r & 512 && n !== null && jn(n, n.return);
      break;
    case 5:
      if (Xe(t, e), rt(e), r & 512 && n !== null && jn(n, n.return), e.flags & 32) {
        var i = e.stateNode;
        try {
          Fr(i, "");
        } catch (g) {
          te(e, e.return, g);
        }
      }
      if (r & 4 && (i = e.stateNode, i != null)) {
        var l = e.memoizedProps, o = n !== null ? n.memoizedProps : l, u = e.type, s = e.updateQueue;
        if (e.updateQueue = null, s !== null) try {
          u === "input" && l.type === "radio" && l.name != null && $f(i, l), nu(u, o);
          var a = nu(u, l);
          for (o = 0; o < s.length; o += 2) {
            var d = s[o], c = s[o + 1];
            d === "style" ? jf(i, c) : d === "dangerouslySetInnerHTML" ? zf(i, c) : d === "children" ? Fr(i, c) : os(i, d, c, a);
          }
          switch (u) {
            case "input":
              Zo(i, l);
              break;
            case "textarea":
              Tf(i, l);
              break;
            case "select":
              var f = i._wrapperState.wasMultiple;
              i._wrapperState.wasMultiple = !!l.multiple;
              var p = l.value;
              p != null ? Ln(i, !!l.multiple, p, !1) : f !== !!l.multiple && (l.defaultValue != null ? Ln(
                i,
                !!l.multiple,
                l.defaultValue,
                !0
              ) : Ln(i, !!l.multiple, l.multiple ? [] : "", !1));
          }
          i[Xr] = l;
        } catch (g) {
          te(e, e.return, g);
        }
      }
      break;
    case 6:
      if (Xe(t, e), rt(e), r & 4) {
        if (e.stateNode === null) throw Error(M(162));
        i = e.stateNode, l = e.memoizedProps;
        try {
          i.nodeValue = l;
        } catch (g) {
          te(e, e.return, g);
        }
      }
      break;
    case 3:
      if (Xe(t, e), rt(e), r & 4 && n !== null && n.memoizedState.isDehydrated) try {
        Hr(t.containerInfo);
      } catch (g) {
        te(e, e.return, g);
      }
      break;
    case 4:
      Xe(t, e), rt(e);
      break;
    case 13:
      Xe(t, e), rt(e), i = e.child, i.flags & 8192 && (l = i.memoizedState !== null, i.stateNode.isHidden = l, !l || i.alternate !== null && i.alternate.memoizedState !== null || (Ds = ne())), r & 4 && pc(e);
      break;
    case 22:
      if (d = n !== null && n.memoizedState !== null, e.mode & 1 ? (ge = (a = ge) || d, Xe(t, e), ge = a) : Xe(t, e), rt(e), r & 8192) {
        if (a = e.memoizedState !== null, (e.stateNode.isHidden = a) && !d && e.mode & 1) for (R = e, d = e.child; d !== null; ) {
          for (c = R = d; R !== null; ) {
            switch (f = R, p = f.child, f.tag) {
              case 0:
              case 11:
              case 14:
              case 15:
                jr(4, f, f.return);
                break;
              case 1:
                jn(f, f.return);
                var v = f.stateNode;
                if (typeof v.componentWillUnmount == "function") {
                  r = f, n = f.return;
                  try {
                    t = r, v.props = t.memoizedProps, v.state = t.memoizedState, v.componentWillUnmount();
                  } catch (g) {
                    te(r, n, g);
                  }
                }
                break;
              case 5:
                jn(f, f.return);
                break;
              case 22:
                if (f.memoizedState !== null) {
                  yc(c);
                  continue;
                }
            }
            p !== null ? (p.return = f, R = p) : yc(c);
          }
          d = d.sibling;
        }
        e: for (d = null, c = e; ; ) {
          if (c.tag === 5) {
            if (d === null) {
              d = c;
              try {
                i = c.stateNode, a ? (l = i.style, typeof l.setProperty == "function" ? l.setProperty("display", "none", "important") : l.display = "none") : (u = c.stateNode, s = c.memoizedProps.style, o = s != null && s.hasOwnProperty("display") ? s.display : null, u.style.display = Af("display", o));
              } catch (g) {
                te(e, e.return, g);
              }
            }
          } else if (c.tag === 6) {
            if (d === null) try {
              c.stateNode.nodeValue = a ? "" : c.memoizedProps;
            } catch (g) {
              te(e, e.return, g);
            }
          } else if ((c.tag !== 22 && c.tag !== 23 || c.memoizedState === null || c === e) && c.child !== null) {
            c.child.return = c, c = c.child;
            continue;
          }
          if (c === e) break e;
          for (; c.sibling === null; ) {
            if (c.return === null || c.return === e) break e;
            d === c && (d = null), c = c.return;
          }
          d === c && (d = null), c.sibling.return = c.return, c = c.sibling;
        }
      }
      break;
    case 19:
      Xe(t, e), rt(e), r & 4 && pc(e);
      break;
    case 21:
      break;
    default:
      Xe(
        t,
        e
      ), rt(e);
  }
}
function rt(e) {
  var t = e.flags;
  if (t & 2) {
    try {
      e: {
        for (var n = e.return; n !== null; ) {
          if (ih(n)) {
            var r = n;
            break e;
          }
          n = n.return;
        }
        throw Error(M(160));
      }
      switch (r.tag) {
        case 5:
          var i = r.stateNode;
          r.flags & 32 && (Fr(i, ""), r.flags &= -33);
          var l = hc(e);
          Au(e, l, i);
          break;
        case 3:
        case 4:
          var o = r.stateNode.containerInfo, u = hc(e);
          zu(e, u, o);
          break;
        default:
          throw Error(M(161));
      }
    } catch (s) {
      te(e, e.return, s);
    }
    e.flags &= -3;
  }
  t & 4096 && (e.flags &= -4097);
}
function Um(e, t, n) {
  R = e, uh(e);
}
function uh(e, t, n) {
  for (var r = (e.mode & 1) !== 0; R !== null; ) {
    var i = R, l = i.child;
    if (i.tag === 22 && r) {
      var o = i.memoizedState !== null || Ei;
      if (!o) {
        var u = i.alternate, s = u !== null && u.memoizedState !== null || ge;
        u = Ei;
        var a = ge;
        if (Ei = o, (ge = s) && !a) for (R = i; R !== null; ) o = R, s = o.child, o.tag === 22 && o.memoizedState !== null ? gc(i) : s !== null ? (s.return = o, R = s) : gc(i);
        for (; l !== null; ) R = l, uh(l), l = l.sibling;
        R = i, Ei = u, ge = a;
      }
      mc(e);
    } else i.subtreeFlags & 8772 && l !== null ? (l.return = i, R = l) : mc(e);
  }
}
function mc(e) {
  for (; R !== null; ) {
    var t = R;
    if (t.flags & 8772) {
      var n = t.alternate;
      try {
        if (t.flags & 8772) switch (t.tag) {
          case 0:
          case 11:
          case 15:
            ge || Wl(5, t);
            break;
          case 1:
            var r = t.stateNode;
            if (t.flags & 4 && !ge) if (n === null) r.componentDidMount();
            else {
              var i = t.elementType === t.type ? n.memoizedProps : Ye(t.type, n.memoizedProps);
              r.componentDidUpdate(i, n.memoizedState, r.__reactInternalSnapshotBeforeUpdate);
            }
            var l = t.updateQueue;
            l !== null && ba(t, l, r);
            break;
          case 3:
            var o = t.updateQueue;
            if (o !== null) {
              if (n = null, t.child !== null) switch (t.child.tag) {
                case 5:
                  n = t.child.stateNode;
                  break;
                case 1:
                  n = t.child.stateNode;
              }
              ba(t, o, n);
            }
            break;
          case 5:
            var u = t.stateNode;
            if (n === null && t.flags & 4) {
              n = u;
              var s = t.memoizedProps;
              switch (t.type) {
                case "button":
                case "input":
                case "select":
                case "textarea":
                  s.autoFocus && n.focus();
                  break;
                case "img":
                  s.src && (n.src = s.src);
              }
            }
            break;
          case 6:
            break;
          case 4:
            break;
          case 12:
            break;
          case 13:
            if (t.memoizedState === null) {
              var a = t.alternate;
              if (a !== null) {
                var d = a.memoizedState;
                if (d !== null) {
                  var c = d.dehydrated;
                  c !== null && Hr(c);
                }
              }
            }
            break;
          case 19:
          case 17:
          case 21:
          case 22:
          case 23:
          case 25:
            break;
          default:
            throw Error(M(163));
        }
        ge || t.flags & 512 && Pu(t);
      } catch (f) {
        te(t, t.return, f);
      }
    }
    if (t === e) {
      R = null;
      break;
    }
    if (n = t.sibling, n !== null) {
      n.return = t.return, R = n;
      break;
    }
    R = t.return;
  }
}
function yc(e) {
  for (; R !== null; ) {
    var t = R;
    if (t === e) {
      R = null;
      break;
    }
    var n = t.sibling;
    if (n !== null) {
      n.return = t.return, R = n;
      break;
    }
    R = t.return;
  }
}
function gc(e) {
  for (; R !== null; ) {
    var t = R;
    try {
      switch (t.tag) {
        case 0:
        case 11:
        case 15:
          var n = t.return;
          try {
            Wl(4, t);
          } catch (s) {
            te(t, n, s);
          }
          break;
        case 1:
          var r = t.stateNode;
          if (typeof r.componentDidMount == "function") {
            var i = t.return;
            try {
              r.componentDidMount();
            } catch (s) {
              te(t, i, s);
            }
          }
          var l = t.return;
          try {
            Pu(t);
          } catch (s) {
            te(t, l, s);
          }
          break;
        case 5:
          var o = t.return;
          try {
            Pu(t);
          } catch (s) {
            te(t, o, s);
          }
      }
    } catch (s) {
      te(t, t.return, s);
    }
    if (t === e) {
      R = null;
      break;
    }
    var u = t.sibling;
    if (u !== null) {
      u.return = t.return, R = u;
      break;
    }
    R = t.return;
  }
}
var Hm = Math.ceil, ml = Mt.ReactCurrentDispatcher, Fs = Mt.ReactCurrentOwner, Ve = Mt.ReactCurrentBatchConfig, H = 0, fe = null, le = null, he = 0, ze = 0, Rn = Kt(0), se = 0, Jr = null, hn = 0, Ql = 0, Os = 0, Rr = null, Ne = null, Ds = 0, qn = 1 / 0, pt = null, yl = !1, ju = null, Bt = null, Ni = !1, It = null, gl = 0, Lr = 0, Ru = null, Bi = -1, Vi = 0;
function xe() {
  return H & 6 ? ne() : Bi !== -1 ? Bi : Bi = ne();
}
function Vt(e) {
  return e.mode & 1 ? H & 2 && he !== 0 ? he & -he : Em.transition !== null ? (Vi === 0 && (Vi = Qf()), Vi) : (e = Q, e !== 0 || (e = window.event, e = e === void 0 ? 16 : Jf(e.type)), e) : 1;
}
function be(e, t, n, r) {
  if (50 < Lr) throw Lr = 0, Ru = null, Error(M(185));
  ii(e, n, r), (!(H & 2) || e !== fe) && (e === fe && (!(H & 2) && (Ql |= n), se === 4 && Rt(e, he)), Te(e, r), n === 1 && H === 0 && !(t.mode & 1) && (qn = ne() + 500, Hl && Gt()));
}
function Te(e, t) {
  var n = e.callbackNode;
  E0(e, t);
  var r = el(e, e === fe ? he : 0);
  if (r === 0) n !== null && Ca(n), e.callbackNode = null, e.callbackPriority = 0;
  else if (t = r & -r, e.callbackPriority !== t) {
    if (n != null && Ca(n), t === 1) e.tag === 0 ? Sm(vc.bind(null, e)) : gd(vc.bind(null, e)), _m(function() {
      !(H & 6) && Gt();
    }), n = null;
    else {
      switch (Xf(r)) {
        case 1:
          n = fs;
          break;
        case 4:
          n = Vf;
          break;
        case 16:
          n = bi;
          break;
        case 536870912:
          n = Wf;
          break;
        default:
          n = bi;
      }
      n = mh(n, sh.bind(null, e));
    }
    e.callbackPriority = t, e.callbackNode = n;
  }
}
function sh(e, t) {
  if (Bi = -1, Vi = 0, H & 6) throw Error(M(327));
  var n = e.callbackNode;
  if (Un() && e.callbackNode !== n) return null;
  var r = el(e, e === fe ? he : 0);
  if (r === 0) return null;
  if (r & 30 || r & e.expiredLanes || t) t = vl(e, r);
  else {
    t = r;
    var i = H;
    H |= 2;
    var l = ch();
    (fe !== e || he !== t) && (pt = null, qn = ne() + 500, on(e, t));
    do
      try {
        Wm();
        break;
      } catch (u) {
        ah(e, u);
      }
    while (!0);
    Es(), ml.current = l, H = i, le !== null ? t = 0 : (fe = null, he = 0, t = se);
  }
  if (t !== 0) {
    if (t === 2 && (i = uu(e), i !== 0 && (r = i, t = Lu(e, i))), t === 1) throw n = Jr, on(e, 0), Rt(e, r), Te(e, ne()), n;
    if (t === 6) Rt(e, r);
    else {
      if (i = e.current.alternate, !(r & 30) && !Bm(i) && (t = vl(e, r), t === 2 && (l = uu(e), l !== 0 && (r = l, t = Lu(e, l))), t === 1)) throw n = Jr, on(e, 0), Rt(e, r), Te(e, ne()), n;
      switch (e.finishedWork = i, e.finishedLanes = r, t) {
        case 0:
        case 1:
          throw Error(M(345));
        case 2:
          Jt(e, Ne, pt);
          break;
        case 3:
          if (Rt(e, r), (r & 130023424) === r && (t = Ds + 500 - ne(), 10 < t)) {
            if (el(e, 0) !== 0) break;
            if (i = e.suspendedLanes, (i & r) !== r) {
              xe(), e.pingedLanes |= e.suspendedLanes & i;
              break;
            }
            e.timeoutHandle = mu(Jt.bind(null, e, Ne, pt), t);
            break;
          }
          Jt(e, Ne, pt);
          break;
        case 4:
          if (Rt(e, r), (r & 4194240) === r) break;
          for (t = e.eventTimes, i = -1; 0 < r; ) {
            var o = 31 - Je(r);
            l = 1 << o, o = t[o], o > i && (i = o), r &= ~l;
          }
          if (r = i, r = ne() - r, r = (120 > r ? 120 : 480 > r ? 480 : 1080 > r ? 1080 : 1920 > r ? 1920 : 3e3 > r ? 3e3 : 4320 > r ? 4320 : 1960 * Hm(r / 1960)) - r, 10 < r) {
            e.timeoutHandle = mu(Jt.bind(null, e, Ne, pt), r);
            break;
          }
          Jt(e, Ne, pt);
          break;
        case 5:
          Jt(e, Ne, pt);
          break;
        default:
          throw Error(M(329));
      }
    }
  }
  return Te(e, ne()), e.callbackNode === n ? sh.bind(null, e) : null;
}
function Lu(e, t) {
  var n = Rr;
  return e.current.memoizedState.isDehydrated && (on(e, t).flags |= 256), e = vl(e, t), e !== 2 && (t = Ne, Ne = n, t !== null && Iu(t)), e;
}
function Iu(e) {
  Ne === null ? Ne = e : Ne.push.apply(Ne, e);
}
function Bm(e) {
  for (var t = e; ; ) {
    if (t.flags & 16384) {
      var n = t.updateQueue;
      if (n !== null && (n = n.stores, n !== null)) for (var r = 0; r < n.length; r++) {
        var i = n[r], l = i.getSnapshot;
        i = i.value;
        try {
          if (!et(l(), i)) return !1;
        } catch {
          return !1;
        }
      }
    }
    if (n = t.child, t.subtreeFlags & 16384 && n !== null) n.return = t, t = n;
    else {
      if (t === e) break;
      for (; t.sibling === null; ) {
        if (t.return === null || t.return === e) return !0;
        t = t.return;
      }
      t.sibling.return = t.return, t = t.sibling;
    }
  }
  return !0;
}
function Rt(e, t) {
  for (t &= ~Os, t &= ~Ql, e.suspendedLanes |= t, e.pingedLanes &= ~t, e = e.expirationTimes; 0 < t; ) {
    var n = 31 - Je(t), r = 1 << n;
    e[n] = -1, t &= ~r;
  }
}
function vc(e) {
  if (H & 6) throw Error(M(327));
  Un();
  var t = el(e, 0);
  if (!(t & 1)) return Te(e, ne()), null;
  var n = vl(e, t);
  if (e.tag !== 0 && n === 2) {
    var r = uu(e);
    r !== 0 && (t = r, n = Lu(e, r));
  }
  if (n === 1) throw n = Jr, on(e, 0), Rt(e, t), Te(e, ne()), n;
  if (n === 6) throw Error(M(345));
  return e.finishedWork = e.current.alternate, e.finishedLanes = t, Jt(e, Ne, pt), Te(e, ne()), null;
}
function Us(e, t) {
  var n = H;
  H |= 1;
  try {
    return e(t);
  } finally {
    H = n, H === 0 && (qn = ne() + 500, Hl && Gt());
  }
}
function pn(e) {
  It !== null && It.tag === 0 && !(H & 6) && Un();
  var t = H;
  H |= 1;
  var n = Ve.transition, r = Q;
  try {
    if (Ve.transition = null, Q = 1, e) return e();
  } finally {
    Q = r, Ve.transition = n, H = t, !(H & 6) && Gt();
  }
}
function Hs() {
  ze = Rn.current, G(Rn);
}
function on(e, t) {
  e.finishedWork = null, e.finishedLanes = 0;
  var n = e.timeoutHandle;
  if (n !== -1 && (e.timeoutHandle = -1, vm(n)), le !== null) for (n = le.return; n !== null; ) {
    var r = n;
    switch (ws(r), r.tag) {
      case 1:
        r = r.type.childContextTypes, r != null && ll();
        break;
      case 3:
        Kn(), G(Me), G(ve), Ps();
        break;
      case 5:
        Ts(r);
        break;
      case 4:
        Kn();
        break;
      case 13:
        G(J);
        break;
      case 19:
        G(J);
        break;
      case 10:
        Ns(r.type._context);
        break;
      case 22:
      case 23:
        Hs();
    }
    n = n.return;
  }
  if (fe = e, le = e = Wt(e.current, null), he = ze = t, se = 0, Jr = null, Os = Ql = hn = 0, Ne = Rr = null, tn !== null) {
    for (t = 0; t < tn.length; t++) if (n = tn[t], r = n.interleaved, r !== null) {
      n.interleaved = null;
      var i = r.next, l = n.pending;
      if (l !== null) {
        var o = l.next;
        l.next = i, r.next = o;
      }
      n.pending = r;
    }
    tn = null;
  }
  return e;
}
function ah(e, t) {
  do {
    var n = le;
    try {
      if (Es(), Di.current = pl, hl) {
        for (var r = b.memoizedState; r !== null; ) {
          var i = r.queue;
          i !== null && (i.pending = null), r = r.next;
        }
        hl = !1;
      }
      if (dn = 0, ae = ue = b = null, Ar = !1, Gr = 0, Fs.current = null, n === null || n.return === null) {
        se = 1, Jr = t, le = null;
        break;
      }
      e: {
        var l = e, o = n.return, u = n, s = t;
        if (t = he, u.flags |= 32768, s !== null && typeof s == "object" && typeof s.then == "function") {
          var a = s, d = u, c = d.tag;
          if (!(d.mode & 1) && (c === 0 || c === 11 || c === 15)) {
            var f = d.alternate;
            f ? (d.updateQueue = f.updateQueue, d.memoizedState = f.memoizedState, d.lanes = f.lanes) : (d.updateQueue = null, d.memoizedState = null);
          }
          var p = lc(o);
          if (p !== null) {
            p.flags &= -257, oc(p, o, u, l, t), p.mode & 1 && ic(l, a, t), t = p, s = a;
            var v = t.updateQueue;
            if (v === null) {
              var g = /* @__PURE__ */ new Set();
              g.add(s), t.updateQueue = g;
            } else v.add(s);
            break e;
          } else {
            if (!(t & 1)) {
              ic(l, a, t), Bs();
              break e;
            }
            s = Error(M(426));
          }
        } else if (Z && u.mode & 1) {
          var C = lc(o);
          if (C !== null) {
            !(C.flags & 65536) && (C.flags |= 256), oc(C, o, u, l, t), ks(Gn(s, u));
            break e;
          }
        }
        l = s = Gn(s, u), se !== 4 && (se = 2), Rr === null ? Rr = [l] : Rr.push(l), l = o;
        do {
          switch (l.tag) {
            case 3:
              l.flags |= 65536, t &= -t, l.lanes |= t;
              var m = Xd(l, s, t);
              Ja(l, m);
              break e;
            case 1:
              u = s;
              var h = l.type, y = l.stateNode;
              if (!(l.flags & 128) && (typeof h.getDerivedStateFromError == "function" || y !== null && typeof y.componentDidCatch == "function" && (Bt === null || !Bt.has(y)))) {
                l.flags |= 65536, t &= -t, l.lanes |= t;
                var x = Yd(l, u, t);
                Ja(l, x);
                break e;
              }
          }
          l = l.return;
        } while (l !== null);
      }
      dh(n);
    } catch (S) {
      t = S, le === n && n !== null && (le = n = n.return);
      continue;
    }
    break;
  } while (!0);
}
function ch() {
  var e = ml.current;
  return ml.current = pl, e === null ? pl : e;
}
function Bs() {
  (se === 0 || se === 3 || se === 2) && (se = 4), fe === null || !(hn & 268435455) && !(Ql & 268435455) || Rt(fe, he);
}
function vl(e, t) {
  var n = H;
  H |= 2;
  var r = ch();
  (fe !== e || he !== t) && (pt = null, on(e, t));
  do
    try {
      Vm();
      break;
    } catch (i) {
      ah(e, i);
    }
  while (!0);
  if (Es(), H = n, ml.current = r, le !== null) throw Error(M(261));
  return fe = null, he = 0, se;
}
function Vm() {
  for (; le !== null; ) fh(le);
}
function Wm() {
  for (; le !== null && !m0(); ) fh(le);
}
function fh(e) {
  var t = ph(e.alternate, e, ze);
  e.memoizedProps = e.pendingProps, t === null ? dh(e) : le = t, Fs.current = null;
}
function dh(e) {
  var t = e;
  do {
    var n = t.alternate;
    if (e = t.return, t.flags & 32768) {
      if (n = Fm(n, t), n !== null) {
        n.flags &= 32767, le = n;
        return;
      }
      if (e !== null) e.flags |= 32768, e.subtreeFlags = 0, e.deletions = null;
      else {
        se = 6, le = null;
        return;
      }
    } else if (n = Im(n, t, ze), n !== null) {
      le = n;
      return;
    }
    if (t = t.sibling, t !== null) {
      le = t;
      return;
    }
    le = t = e;
  } while (t !== null);
  se === 0 && (se = 5);
}
function Jt(e, t, n) {
  var r = Q, i = Ve.transition;
  try {
    Ve.transition = null, Q = 1, Qm(e, t, n, r);
  } finally {
    Ve.transition = i, Q = r;
  }
  return null;
}
function Qm(e, t, n, r) {
  do
    Un();
  while (It !== null);
  if (H & 6) throw Error(M(327));
  n = e.finishedWork;
  var i = e.finishedLanes;
  if (n === null) return null;
  if (e.finishedWork = null, e.finishedLanes = 0, n === e.current) throw Error(M(177));
  e.callbackNode = null, e.callbackPriority = 0;
  var l = n.lanes | n.childLanes;
  if (N0(e, l), e === fe && (le = fe = null, he = 0), !(n.subtreeFlags & 2064) && !(n.flags & 2064) || Ni || (Ni = !0, mh(bi, function() {
    return Un(), null;
  })), l = (n.flags & 15990) !== 0, n.subtreeFlags & 15990 || l) {
    l = Ve.transition, Ve.transition = null;
    var o = Q;
    Q = 1;
    var u = H;
    H |= 4, Fs.current = null, Dm(e, n), oh(n, e), fm(hu), tl = !!du, hu = du = null, e.current = n, Um(n), y0(), H = u, Q = o, Ve.transition = l;
  } else e.current = n;
  if (Ni && (Ni = !1, It = e, gl = i), l = e.pendingLanes, l === 0 && (Bt = null), _0(n.stateNode), Te(e, ne()), t !== null) for (r = e.onRecoverableError, n = 0; n < t.length; n++) i = t[n], r(i.value, { componentStack: i.stack, digest: i.digest });
  if (yl) throw yl = !1, e = ju, ju = null, e;
  return gl & 1 && e.tag !== 0 && Un(), l = e.pendingLanes, l & 1 ? e === Ru ? Lr++ : (Lr = 0, Ru = e) : Lr = 0, Gt(), null;
}
function Un() {
  if (It !== null) {
    var e = Xf(gl), t = Ve.transition, n = Q;
    try {
      if (Ve.transition = null, Q = 16 > e ? 16 : e, It === null) var r = !1;
      else {
        if (e = It, It = null, gl = 0, H & 6) throw Error(M(331));
        var i = H;
        for (H |= 4, R = e.current; R !== null; ) {
          var l = R, o = l.child;
          if (R.flags & 16) {
            var u = l.deletions;
            if (u !== null) {
              for (var s = 0; s < u.length; s++) {
                var a = u[s];
                for (R = a; R !== null; ) {
                  var d = R;
                  switch (d.tag) {
                    case 0:
                    case 11:
                    case 15:
                      jr(8, d, l);
                  }
                  var c = d.child;
                  if (c !== null) c.return = d, R = c;
                  else for (; R !== null; ) {
                    d = R;
                    var f = d.sibling, p = d.return;
                    if (rh(d), d === a) {
                      R = null;
                      break;
                    }
                    if (f !== null) {
                      f.return = p, R = f;
                      break;
                    }
                    R = p;
                  }
                }
              }
              var v = l.alternate;
              if (v !== null) {
                var g = v.child;
                if (g !== null) {
                  v.child = null;
                  do {
                    var C = g.sibling;
                    g.sibling = null, g = C;
                  } while (g !== null);
                }
              }
              R = l;
            }
          }
          if (l.subtreeFlags & 2064 && o !== null) o.return = l, R = o;
          else e: for (; R !== null; ) {
            if (l = R, l.flags & 2048) switch (l.tag) {
              case 0:
              case 11:
              case 15:
                jr(9, l, l.return);
            }
            var m = l.sibling;
            if (m !== null) {
              m.return = l.return, R = m;
              break e;
            }
            R = l.return;
          }
        }
        var h = e.current;
        for (R = h; R !== null; ) {
          o = R;
          var y = o.child;
          if (o.subtreeFlags & 2064 && y !== null) y.return = o, R = y;
          else e: for (o = h; R !== null; ) {
            if (u = R, u.flags & 2048) try {
              switch (u.tag) {
                case 0:
                case 11:
                case 15:
                  Wl(9, u);
              }
            } catch (S) {
              te(u, u.return, S);
            }
            if (u === o) {
              R = null;
              break e;
            }
            var x = u.sibling;
            if (x !== null) {
              x.return = u.return, R = x;
              break e;
            }
            R = u.return;
          }
        }
        if (H = i, Gt(), ut && typeof ut.onPostCommitFiberRoot == "function") try {
          ut.onPostCommitFiberRoot(Il, e);
        } catch {
        }
        r = !0;
      }
      return r;
    } finally {
      Q = n, Ve.transition = t;
    }
  }
  return !1;
}
function _c(e, t, n) {
  t = Gn(n, t), t = Xd(e, t, 1), e = Ht(e, t, 1), t = xe(), e !== null && (ii(e, 1, t), Te(e, t));
}
function te(e, t, n) {
  if (e.tag === 3) _c(e, e, n);
  else for (; t !== null; ) {
    if (t.tag === 3) {
      _c(t, e, n);
      break;
    } else if (t.tag === 1) {
      var r = t.stateNode;
      if (typeof t.type.getDerivedStateFromError == "function" || typeof r.componentDidCatch == "function" && (Bt === null || !Bt.has(r))) {
        e = Gn(n, e), e = Yd(t, e, 1), t = Ht(t, e, 1), e = xe(), t !== null && (ii(t, 1, e), Te(t, e));
        break;
      }
    }
    t = t.return;
  }
}
function Xm(e, t, n) {
  var r = e.pingCache;
  r !== null && r.delete(t), t = xe(), e.pingedLanes |= e.suspendedLanes & n, fe === e && (he & n) === n && (se === 4 || se === 3 && (he & 130023424) === he && 500 > ne() - Ds ? on(e, 0) : Os |= n), Te(e, t);
}
function hh(e, t) {
  t === 0 && (e.mode & 1 ? (t = mi, mi <<= 1, !(mi & 130023424) && (mi = 4194304)) : t = 1);
  var n = xe();
  e = Et(e, t), e !== null && (ii(e, t, n), Te(e, n));
}
function Ym(e) {
  var t = e.memoizedState, n = 0;
  t !== null && (n = t.retryLane), hh(e, n);
}
function Km(e, t) {
  var n = 0;
  switch (e.tag) {
    case 13:
      var r = e.stateNode, i = e.memoizedState;
      i !== null && (n = i.retryLane);
      break;
    case 19:
      r = e.stateNode;
      break;
    default:
      throw Error(M(314));
  }
  r !== null && r.delete(t), hh(e, n);
}
var ph;
ph = function(e, t, n) {
  if (e !== null) if (e.memoizedProps !== t.pendingProps || Me.current) Ce = !0;
  else {
    if (!(e.lanes & n) && !(t.flags & 128)) return Ce = !1, Lm(e, t, n);
    Ce = !!(e.flags & 131072);
  }
  else Ce = !1, Z && t.flags & 1048576 && vd(t, sl, t.index);
  switch (t.lanes = 0, t.tag) {
    case 2:
      var r = t.type;
      Hi(e, t), e = t.pendingProps;
      var i = Qn(t, ve.current);
      Dn(t, n), i = As(null, t, r, e, i, n);
      var l = js();
      return t.flags |= 1, typeof i == "object" && i !== null && typeof i.render == "function" && i.$$typeof === void 0 ? (t.tag = 1, t.memoizedState = null, t.updateQueue = null, $e(r) ? (l = !0, ol(t)) : l = !1, t.memoizedState = i.state !== null && i.state !== void 0 ? i.state : null, Ms(t), i.updater = Vl, t.stateNode = i, i._reactInternals = t, ku(t, r, e, n), t = Nu(null, t, r, !0, l, n)) : (t.tag = 0, Z && l && xs(t), _e(null, t, i, n), t = t.child), t;
    case 16:
      r = t.elementType;
      e: {
        switch (Hi(e, t), e = t.pendingProps, i = r._init, r = i(r._payload), t.type = r, i = t.tag = qm(r), e = Ye(r, e), i) {
          case 0:
            t = Eu(null, t, r, e, n);
            break e;
          case 1:
            t = ac(null, t, r, e, n);
            break e;
          case 11:
            t = uc(null, t, r, e, n);
            break e;
          case 14:
            t = sc(null, t, r, Ye(r.type, e), n);
            break e;
        }
        throw Error(M(
          306,
          r,
          ""
        ));
      }
      return t;
    case 0:
      return r = t.type, i = t.pendingProps, i = t.elementType === r ? i : Ye(r, i), Eu(e, t, r, i, n);
    case 1:
      return r = t.type, i = t.pendingProps, i = t.elementType === r ? i : Ye(r, i), ac(e, t, r, i, n);
    case 3:
      e: {
        if (Zd(t), e === null) throw Error(M(387));
        r = t.pendingProps, l = t.memoizedState, i = l.element, Ed(e, t), fl(t, r, null, n);
        var o = t.memoizedState;
        if (r = o.element, l.isDehydrated) if (l = { element: r, isDehydrated: !1, cache: o.cache, pendingSuspenseBoundaries: o.pendingSuspenseBoundaries, transitions: o.transitions }, t.updateQueue.baseState = l, t.memoizedState = l, t.flags & 256) {
          i = Gn(Error(M(423)), t), t = cc(e, t, r, n, i);
          break e;
        } else if (r !== i) {
          i = Gn(Error(M(424)), t), t = cc(e, t, r, n, i);
          break e;
        } else for (Ae = Ut(t.stateNode.containerInfo.firstChild), je = t, Z = !0, Ge = null, n = kd(t, null, r, n), t.child = n; n; ) n.flags = n.flags & -3 | 4096, n = n.sibling;
        else {
          if (Xn(), r === i) {
            t = Nt(e, t, n);
            break e;
          }
          _e(e, t, r, n);
        }
        t = t.child;
      }
      return t;
    case 5:
      return Nd(t), e === null && _u(t), r = t.type, i = t.pendingProps, l = e !== null ? e.memoizedProps : null, o = i.children, pu(r, i) ? o = null : l !== null && pu(r, l) && (t.flags |= 32), qd(e, t), _e(e, t, o, n), t.child;
    case 6:
      return e === null && _u(t), null;
    case 13:
      return Jd(e, t, n);
    case 4:
      return $s(t, t.stateNode.containerInfo), r = t.pendingProps, e === null ? t.child = Yn(t, null, r, n) : _e(e, t, r, n), t.child;
    case 11:
      return r = t.type, i = t.pendingProps, i = t.elementType === r ? i : Ye(r, i), uc(e, t, r, i, n);
    case 7:
      return _e(e, t, t.pendingProps, n), t.child;
    case 8:
      return _e(e, t, t.pendingProps.children, n), t.child;
    case 12:
      return _e(e, t, t.pendingProps.children, n), t.child;
    case 10:
      e: {
        if (r = t.type._context, i = t.pendingProps, l = t.memoizedProps, o = i.value, Y(al, r._currentValue), r._currentValue = o, l !== null) if (et(l.value, o)) {
          if (l.children === i.children && !Me.current) {
            t = Nt(e, t, n);
            break e;
          }
        } else for (l = t.child, l !== null && (l.return = t); l !== null; ) {
          var u = l.dependencies;
          if (u !== null) {
            o = l.child;
            for (var s = u.firstContext; s !== null; ) {
              if (s.context === r) {
                if (l.tag === 1) {
                  s = xt(-1, n & -n), s.tag = 2;
                  var a = l.updateQueue;
                  if (a !== null) {
                    a = a.shared;
                    var d = a.pending;
                    d === null ? s.next = s : (s.next = d.next, d.next = s), a.pending = s;
                  }
                }
                l.lanes |= n, s = l.alternate, s !== null && (s.lanes |= n), xu(
                  l.return,
                  n,
                  t
                ), u.lanes |= n;
                break;
              }
              s = s.next;
            }
          } else if (l.tag === 10) o = l.type === t.type ? null : l.child;
          else if (l.tag === 18) {
            if (o = l.return, o === null) throw Error(M(341));
            o.lanes |= n, u = o.alternate, u !== null && (u.lanes |= n), xu(o, n, t), o = l.sibling;
          } else o = l.child;
          if (o !== null) o.return = l;
          else for (o = l; o !== null; ) {
            if (o === t) {
              o = null;
              break;
            }
            if (l = o.sibling, l !== null) {
              l.return = o.return, o = l;
              break;
            }
            o = o.return;
          }
          l = o;
        }
        _e(e, t, i.children, n), t = t.child;
      }
      return t;
    case 9:
      return i = t.type, r = t.pendingProps.children, Dn(t, n), i = We(i), r = r(i), t.flags |= 1, _e(e, t, r, n), t.child;
    case 14:
      return r = t.type, i = Ye(r, t.pendingProps), i = Ye(r.type, i), sc(e, t, r, i, n);
    case 15:
      return Kd(e, t, t.type, t.pendingProps, n);
    case 17:
      return r = t.type, i = t.pendingProps, i = t.elementType === r ? i : Ye(r, i), Hi(e, t), t.tag = 1, $e(r) ? (e = !0, ol(t)) : e = !1, Dn(t, n), Qd(t, r, i), ku(t, r, i, n), Nu(null, t, r, !0, e, n);
    case 19:
      return bd(e, t, n);
    case 22:
      return Gd(e, t, n);
  }
  throw Error(M(156, t.tag));
};
function mh(e, t) {
  return Bf(e, t);
}
function Gm(e, t, n, r) {
  this.tag = e, this.key = n, this.sibling = this.child = this.return = this.stateNode = this.type = this.elementType = null, this.index = 0, this.ref = null, this.pendingProps = t, this.dependencies = this.memoizedState = this.updateQueue = this.memoizedProps = null, this.mode = r, this.subtreeFlags = this.flags = 0, this.deletions = null, this.childLanes = this.lanes = 0, this.alternate = null;
}
function Be(e, t, n, r) {
  return new Gm(e, t, n, r);
}
function Vs(e) {
  return e = e.prototype, !(!e || !e.isReactComponent);
}
function qm(e) {
  if (typeof e == "function") return Vs(e) ? 1 : 0;
  if (e != null) {
    if (e = e.$$typeof, e === ss) return 11;
    if (e === as) return 14;
  }
  return 2;
}
function Wt(e, t) {
  var n = e.alternate;
  return n === null ? (n = Be(e.tag, t, e.key, e.mode), n.elementType = e.elementType, n.type = e.type, n.stateNode = e.stateNode, n.alternate = e, e.alternate = n) : (n.pendingProps = t, n.type = e.type, n.flags = 0, n.subtreeFlags = 0, n.deletions = null), n.flags = e.flags & 14680064, n.childLanes = e.childLanes, n.lanes = e.lanes, n.child = e.child, n.memoizedProps = e.memoizedProps, n.memoizedState = e.memoizedState, n.updateQueue = e.updateQueue, t = e.dependencies, n.dependencies = t === null ? null : { lanes: t.lanes, firstContext: t.firstContext }, n.sibling = e.sibling, n.index = e.index, n.ref = e.ref, n;
}
function Wi(e, t, n, r, i, l) {
  var o = 2;
  if (r = e, typeof e == "function") Vs(e) && (o = 1);
  else if (typeof e == "string") o = 5;
  else e: switch (e) {
    case En:
      return un(n.children, i, l, t);
    case us:
      o = 8, i |= 8;
      break;
    case Xo:
      return e = Be(12, n, t, i | 2), e.elementType = Xo, e.lanes = l, e;
    case Yo:
      return e = Be(13, n, t, i), e.elementType = Yo, e.lanes = l, e;
    case Ko:
      return e = Be(19, n, t, i), e.elementType = Ko, e.lanes = l, e;
    case Nf:
      return Xl(n, i, l, t);
    default:
      if (typeof e == "object" && e !== null) switch (e.$$typeof) {
        case Sf:
          o = 10;
          break e;
        case Ef:
          o = 9;
          break e;
        case ss:
          o = 11;
          break e;
        case as:
          o = 14;
          break e;
        case zt:
          o = 16, r = null;
          break e;
      }
      throw Error(M(130, e == null ? e : typeof e, ""));
  }
  return t = Be(o, n, t, i), t.elementType = e, t.type = r, t.lanes = l, t;
}
function un(e, t, n, r) {
  return e = Be(7, e, r, t), e.lanes = n, e;
}
function Xl(e, t, n, r) {
  return e = Be(22, e, r, t), e.elementType = Nf, e.lanes = n, e.stateNode = { isHidden: !1 }, e;
}
function Ao(e, t, n) {
  return e = Be(6, e, null, t), e.lanes = n, e;
}
function jo(e, t, n) {
  return t = Be(4, e.children !== null ? e.children : [], e.key, t), t.lanes = n, t.stateNode = { containerInfo: e.containerInfo, pendingChildren: null, implementation: e.implementation }, t;
}
function Zm(e, t, n, r, i) {
  this.tag = t, this.containerInfo = e, this.finishedWork = this.pingCache = this.current = this.pendingChildren = null, this.timeoutHandle = -1, this.callbackNode = this.pendingContext = this.context = null, this.callbackPriority = 0, this.eventTimes = ho(0), this.expirationTimes = ho(-1), this.entangledLanes = this.finishedLanes = this.mutableReadLanes = this.expiredLanes = this.pingedLanes = this.suspendedLanes = this.pendingLanes = 0, this.entanglements = ho(0), this.identifierPrefix = r, this.onRecoverableError = i, this.mutableSourceEagerHydrationData = null;
}
function Ws(e, t, n, r, i, l, o, u, s) {
  return e = new Zm(e, t, n, u, s), t === 1 ? (t = 1, l === !0 && (t |= 8)) : t = 0, l = Be(3, null, null, t), e.current = l, l.stateNode = e, l.memoizedState = { element: r, isDehydrated: n, cache: null, transitions: null, pendingSuspenseBoundaries: null }, Ms(l), e;
}
function Jm(e, t, n) {
  var r = 3 < arguments.length && arguments[3] !== void 0 ? arguments[3] : null;
  return { $$typeof: Sn, key: r == null ? null : "" + r, children: e, containerInfo: t, implementation: n };
}
function yh(e) {
  if (!e) return Xt;
  e = e._reactInternals;
  e: {
    if (_n(e) !== e || e.tag !== 1) throw Error(M(170));
    var t = e;
    do {
      switch (t.tag) {
        case 3:
          t = t.stateNode.context;
          break e;
        case 1:
          if ($e(t.type)) {
            t = t.stateNode.__reactInternalMemoizedMergedChildContext;
            break e;
          }
      }
      t = t.return;
    } while (t !== null);
    throw Error(M(171));
  }
  if (e.tag === 1) {
    var n = e.type;
    if ($e(n)) return yd(e, n, t);
  }
  return t;
}
function gh(e, t, n, r, i, l, o, u, s) {
  return e = Ws(n, r, !0, e, i, l, o, u, s), e.context = yh(null), n = e.current, r = xe(), i = Vt(n), l = xt(r, i), l.callback = t ?? null, Ht(n, l, i), e.current.lanes = i, ii(e, i, r), Te(e, r), e;
}
function Yl(e, t, n, r) {
  var i = t.current, l = xe(), o = Vt(i);
  return n = yh(n), t.context === null ? t.context = n : t.pendingContext = n, t = xt(l, o), t.payload = { element: e }, r = r === void 0 ? null : r, r !== null && (t.callback = r), e = Ht(i, t, o), e !== null && (be(e, i, o, l), Oi(e, i, o)), o;
}
function _l(e) {
  if (e = e.current, !e.child) return null;
  switch (e.child.tag) {
    case 5:
      return e.child.stateNode;
    default:
      return e.child.stateNode;
  }
}
function xc(e, t) {
  if (e = e.memoizedState, e !== null && e.dehydrated !== null) {
    var n = e.retryLane;
    e.retryLane = n !== 0 && n < t ? n : t;
  }
}
function Qs(e, t) {
  xc(e, t), (e = e.alternate) && xc(e, t);
}
function bm() {
  return null;
}
var vh = typeof reportError == "function" ? reportError : function(e) {
  console.error(e);
};
function Xs(e) {
  this._internalRoot = e;
}
Kl.prototype.render = Xs.prototype.render = function(e) {
  var t = this._internalRoot;
  if (t === null) throw Error(M(409));
  Yl(e, t, null, null);
};
Kl.prototype.unmount = Xs.prototype.unmount = function() {
  var e = this._internalRoot;
  if (e !== null) {
    this._internalRoot = null;
    var t = e.containerInfo;
    pn(function() {
      Yl(null, e, null, null);
    }), t[St] = null;
  }
};
function Kl(e) {
  this._internalRoot = e;
}
Kl.prototype.unstable_scheduleHydration = function(e) {
  if (e) {
    var t = Gf();
    e = { blockedOn: null, target: e, priority: t };
    for (var n = 0; n < jt.length && t !== 0 && t < jt[n].priority; n++) ;
    jt.splice(n, 0, e), n === 0 && Zf(e);
  }
};
function Ys(e) {
  return !(!e || e.nodeType !== 1 && e.nodeType !== 9 && e.nodeType !== 11);
}
function Gl(e) {
  return !(!e || e.nodeType !== 1 && e.nodeType !== 9 && e.nodeType !== 11 && (e.nodeType !== 8 || e.nodeValue !== " react-mount-point-unstable "));
}
function wc() {
}
function ey(e, t, n, r, i) {
  if (i) {
    if (typeof r == "function") {
      var l = r;
      r = function() {
        var a = _l(o);
        l.call(a);
      };
    }
    var o = gh(t, r, e, 0, null, !1, !1, "", wc);
    return e._reactRootContainer = o, e[St] = o.current, Wr(e.nodeType === 8 ? e.parentNode : e), pn(), o;
  }
  for (; i = e.lastChild; ) e.removeChild(i);
  if (typeof r == "function") {
    var u = r;
    r = function() {
      var a = _l(s);
      u.call(a);
    };
  }
  var s = Ws(e, 0, !1, null, null, !1, !1, "", wc);
  return e._reactRootContainer = s, e[St] = s.current, Wr(e.nodeType === 8 ? e.parentNode : e), pn(function() {
    Yl(t, s, n, r);
  }), s;
}
function ql(e, t, n, r, i) {
  var l = n._reactRootContainer;
  if (l) {
    var o = l;
    if (typeof i == "function") {
      var u = i;
      i = function() {
        var s = _l(o);
        u.call(s);
      };
    }
    Yl(t, o, e, i);
  } else o = ey(n, t, e, i, r);
  return _l(o);
}
Yf = function(e) {
  switch (e.tag) {
    case 3:
      var t = e.stateNode;
      if (t.current.memoizedState.isDehydrated) {
        var n = wr(t.pendingLanes);
        n !== 0 && (ds(t, n | 1), Te(t, ne()), !(H & 6) && (qn = ne() + 500, Gt()));
      }
      break;
    case 13:
      pn(function() {
        var r = Et(e, 1);
        if (r !== null) {
          var i = xe();
          be(r, e, 1, i);
        }
      }), Qs(e, 1);
  }
};
hs = function(e) {
  if (e.tag === 13) {
    var t = Et(e, 134217728);
    if (t !== null) {
      var n = xe();
      be(t, e, 134217728, n);
    }
    Qs(e, 134217728);
  }
};
Kf = function(e) {
  if (e.tag === 13) {
    var t = Vt(e), n = Et(e, t);
    if (n !== null) {
      var r = xe();
      be(n, e, t, r);
    }
    Qs(e, t);
  }
};
Gf = function() {
  return Q;
};
qf = function(e, t) {
  var n = Q;
  try {
    return Q = e, t();
  } finally {
    Q = n;
  }
};
iu = function(e, t, n) {
  switch (t) {
    case "input":
      if (Zo(e, n), t = n.name, n.type === "radio" && t != null) {
        for (n = e; n.parentNode; ) n = n.parentNode;
        for (n = n.querySelectorAll("input[name=" + JSON.stringify("" + t) + '][type="radio"]'), t = 0; t < n.length; t++) {
          var r = n[t];
          if (r !== e && r.form === e.form) {
            var i = Ul(r);
            if (!i) throw Error(M(90));
            Mf(r), Zo(r, i);
          }
        }
      }
      break;
    case "textarea":
      Tf(e, n);
      break;
    case "select":
      t = n.value, t != null && Ln(e, !!n.multiple, t, !1);
  }
};
If = Us;
Ff = pn;
var ty = { usingClientEntryPoint: !1, Events: [oi, $n, Ul, Rf, Lf, Us] }, mr = { findFiberByHostInstance: en, bundleType: 0, version: "18.3.1", rendererPackageName: "react-dom" }, ny = { bundleType: mr.bundleType, version: mr.version, rendererPackageName: mr.rendererPackageName, rendererConfig: mr.rendererConfig, overrideHookState: null, overrideHookStateDeletePath: null, overrideHookStateRenamePath: null, overrideProps: null, overridePropsDeletePath: null, overridePropsRenamePath: null, setErrorHandler: null, setSuspenseHandler: null, scheduleUpdate: null, currentDispatcherRef: Mt.ReactCurrentDispatcher, findHostInstanceByFiber: function(e) {
  return e = Uf(e), e === null ? null : e.stateNode;
}, findFiberByHostInstance: mr.findFiberByHostInstance || bm, findHostInstancesForRefresh: null, scheduleRefresh: null, scheduleRoot: null, setRefreshHandler: null, getCurrentFiber: null, reconcilerVersion: "18.3.1-next-f1338f8080-20240426" };
if (typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ < "u") {
  var Ci = __REACT_DEVTOOLS_GLOBAL_HOOK__;
  if (!Ci.isDisabled && Ci.supportsFiber) try {
    Il = Ci.inject(ny), ut = Ci;
  } catch {
  }
}
Ie.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED = ty;
Ie.createPortal = function(e, t) {
  var n = 2 < arguments.length && arguments[2] !== void 0 ? arguments[2] : null;
  if (!Ys(t)) throw Error(M(200));
  return Jm(e, t, null, n);
};
Ie.createRoot = function(e, t) {
  if (!Ys(e)) throw Error(M(299));
  var n = !1, r = "", i = vh;
  return t != null && (t.unstable_strictMode === !0 && (n = !0), t.identifierPrefix !== void 0 && (r = t.identifierPrefix), t.onRecoverableError !== void 0 && (i = t.onRecoverableError)), t = Ws(e, 1, !1, null, null, n, !1, r, i), e[St] = t.current, Wr(e.nodeType === 8 ? e.parentNode : e), new Xs(t);
};
Ie.findDOMNode = function(e) {
  if (e == null) return null;
  if (e.nodeType === 1) return e;
  var t = e._reactInternals;
  if (t === void 0)
    throw typeof e.render == "function" ? Error(M(188)) : (e = Object.keys(e).join(","), Error(M(268, e)));
  return e = Uf(t), e = e === null ? null : e.stateNode, e;
};
Ie.flushSync = function(e) {
  return pn(e);
};
Ie.hydrate = function(e, t, n) {
  if (!Gl(t)) throw Error(M(200));
  return ql(null, e, t, !0, n);
};
Ie.hydrateRoot = function(e, t, n) {
  if (!Ys(e)) throw Error(M(405));
  var r = n != null && n.hydratedSources || null, i = !1, l = "", o = vh;
  if (n != null && (n.unstable_strictMode === !0 && (i = !0), n.identifierPrefix !== void 0 && (l = n.identifierPrefix), n.onRecoverableError !== void 0 && (o = n.onRecoverableError)), t = gh(t, null, e, 1, n ?? null, i, !1, l, o), e[St] = t.current, Wr(e), r) for (e = 0; e < r.length; e++) n = r[e], i = n._getVersion, i = i(n._source), t.mutableSourceEagerHydrationData == null ? t.mutableSourceEagerHydrationData = [n, i] : t.mutableSourceEagerHydrationData.push(
    n,
    i
  );
  return new Kl(t);
};
Ie.render = function(e, t, n) {
  if (!Gl(t)) throw Error(M(200));
  return ql(null, e, t, !1, n);
};
Ie.unmountComponentAtNode = function(e) {
  if (!Gl(e)) throw Error(M(40));
  return e._reactRootContainer ? (pn(function() {
    ql(null, null, e, !1, function() {
      e._reactRootContainer = null, e[St] = null;
    });
  }), !0) : !1;
};
Ie.unstable_batchedUpdates = Us;
Ie.unstable_renderSubtreeIntoContainer = function(e, t, n, r) {
  if (!Gl(n)) throw Error(M(200));
  if (e == null || e._reactInternals === void 0) throw Error(M(38));
  return ql(e, t, n, !1, r);
};
Ie.version = "18.3.1-next-f1338f8080-20240426";
function _h() {
  if (!(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ > "u" || typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE != "function"))
    try {
      __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(_h);
    } catch (e) {
      console.error(e);
    }
}
_h(), _f.exports = Ie;
var ry = _f.exports, xh, kc = ry;
xh = kc.createRoot, kc.hydrateRoot;
function at(e, t) {
  return e == null || t == null ? NaN : e < t ? -1 : e > t ? 1 : e >= t ? 0 : NaN;
}
function iy(e, t) {
  return e == null || t == null ? NaN : t < e ? -1 : t > e ? 1 : t >= e ? 0 : NaN;
}
function wh(e) {
  let t, n, r;
  e.length !== 2 ? (t = at, n = (u, s) => at(e(u), s), r = (u, s) => e(u) - s) : (t = e === at || e === iy ? e : ly, n = e, r = e);
  function i(u, s, a = 0, d = u.length) {
    if (a < d) {
      if (t(s, s) !== 0) return d;
      do {
        const c = a + d >>> 1;
        n(u[c], s) < 0 ? a = c + 1 : d = c;
      } while (a < d);
    }
    return a;
  }
  function l(u, s, a = 0, d = u.length) {
    if (a < d) {
      if (t(s, s) !== 0) return d;
      do {
        const c = a + d >>> 1;
        n(u[c], s) <= 0 ? a = c + 1 : d = c;
      } while (a < d);
    }
    return a;
  }
  function o(u, s, a = 0, d = u.length) {
    const c = i(u, s, a, d - 1);
    return c > a && r(u[c - 1], s) > -r(u[c], s) ? c - 1 : c;
  }
  return { left: i, center: o, right: l };
}
function ly() {
  return 0;
}
function oy(e) {
  return e === null ? NaN : +e;
}
const uy = wh(at), sy = uy.right;
wh(oy).center;
function ay(e, t) {
  let n, r;
  for (const i of e)
    i != null && (n === void 0 ? i >= i && (n = r = i) : (n > i && (n = i), r < i && (r = i)));
  return [n, r];
}
class Fu extends Map {
  constructor(t, n = dy) {
    if (super(), Object.defineProperties(this, { _intern: { value: /* @__PURE__ */ new Map() }, _key: { value: n } }), t != null) for (const [r, i] of t) this.set(r, i);
  }
  get(t) {
    return super.get(Sc(this, t));
  }
  has(t) {
    return super.has(Sc(this, t));
  }
  set(t, n) {
    return super.set(cy(this, t), n);
  }
  delete(t) {
    return super.delete(fy(this, t));
  }
}
function Sc({ _intern: e, _key: t }, n) {
  const r = t(n);
  return e.has(r) ? e.get(r) : n;
}
function cy({ _intern: e, _key: t }, n) {
  const r = t(n);
  return e.has(r) ? e.get(r) : (e.set(r, n), n);
}
function fy({ _intern: e, _key: t }, n) {
  const r = t(n);
  return e.has(r) && (n = e.get(r), e.delete(r)), n;
}
function dy(e) {
  return e !== null && typeof e == "object" ? e.valueOf() : e;
}
function Ou(e) {
  return e;
}
function hy(e, ...t) {
  return kh(e, Ou, Ou, t);
}
function py(e, ...t) {
  return kh(e, Array.from, Ou, t);
}
function kh(e, t, n, r) {
  return function i(l, o) {
    if (o >= r.length) return n(l);
    const u = new Fu(), s = r[o++];
    let a = -1;
    for (const d of l) {
      const c = s(d, ++a, l), f = u.get(c);
      f ? f.push(d) : u.set(c, [d]);
    }
    for (const [d, c] of u)
      u.set(d, i(c, o));
    return t(u);
  }(e, 0);
}
const my = Math.sqrt(50), yy = Math.sqrt(10), gy = Math.sqrt(2);
function xl(e, t, n) {
  const r = (t - e) / Math.max(0, n), i = Math.floor(Math.log10(r)), l = r / Math.pow(10, i), o = l >= my ? 10 : l >= yy ? 5 : l >= gy ? 2 : 1;
  let u, s, a;
  return i < 0 ? (a = Math.pow(10, -i) / o, u = Math.round(e * a), s = Math.round(t * a), u / a < e && ++u, s / a > t && --s, a = -a) : (a = Math.pow(10, i) * o, u = Math.round(e / a), s = Math.round(t / a), u * a < e && ++u, s * a > t && --s), s < u && 0.5 <= n && n < 2 ? xl(e, t, n * 2) : [u, s, a];
}
function vy(e, t, n) {
  if (t = +t, e = +e, n = +n, !(n > 0)) return [];
  if (e === t) return [e];
  const r = t < e, [i, l, o] = r ? xl(t, e, n) : xl(e, t, n);
  if (!(l >= i)) return [];
  const u = l - i + 1, s = new Array(u);
  if (r)
    if (o < 0) for (let a = 0; a < u; ++a) s[a] = (l - a) / -o;
    else for (let a = 0; a < u; ++a) s[a] = (l - a) * o;
  else if (o < 0) for (let a = 0; a < u; ++a) s[a] = (i + a) / -o;
  else for (let a = 0; a < u; ++a) s[a] = (i + a) * o;
  return s;
}
function Du(e, t, n) {
  return t = +t, e = +e, n = +n, xl(e, t, n)[2];
}
function _y(e, t, n) {
  t = +t, e = +e, n = +n;
  const r = t < e, i = r ? Du(t, e, n) : Du(e, t, n);
  return (r ? -1 : 1) * (i < 0 ? 1 / -i : i);
}
function Sh(e, t) {
  let n;
  if (t === void 0)
    for (const r of e)
      r != null && (n < r || n === void 0 && r >= r) && (n = r);
  else {
    let r = -1;
    for (let i of e)
      (i = t(i, ++r, e)) != null && (n < i || n === void 0 && i >= i) && (n = i);
  }
  return n;
}
function Eh(e, t = at) {
  let n, r = !1;
  if (t.length === 1) {
    let i;
    for (const l of e) {
      const o = t(l);
      (r ? at(o, i) > 0 : at(o, o) === 0) && (n = l, i = o, r = !0);
    }
  } else
    for (const i of e)
      (r ? t(i, n) > 0 : t(i, i) === 0) && (n = i, r = !0);
  return n;
}
function Nh(e, t, n) {
  e = +e, t = +t, n = (i = arguments.length) < 2 ? (t = e, e = 0, 1) : i < 3 ? 1 : +n;
  for (var r = -1, i = Math.max(0, Math.ceil((t - e) / n)) | 0, l = new Array(i); ++r < i; )
    l[r] = e + r * n;
  return l;
}
function Ch(e, t = at) {
  let n, r = !1;
  if (t.length === 1) {
    let i;
    for (const l of e) {
      const o = t(l);
      (r ? at(o, i) < 0 : at(o, o) === 0) && (n = l, i = o, r = !0);
    }
  } else
    for (const i of e)
      (r ? t(i, n) < 0 : t(i, i) === 0) && (n = i, r = !0);
  return n;
}
function xy(e) {
  return e;
}
var Qi = 1, Ro = 2, Uu = 3, Sr = 4, Ec = 1e-6;
function wy(e) {
  return "translate(" + e + ",0)";
}
function ky(e) {
  return "translate(0," + e + ")";
}
function Sy(e) {
  return (t) => +e(t);
}
function Ey(e, t) {
  return t = Math.max(0, e.bandwidth() - t * 2) / 2, e.round() && (t = Math.round(t)), (n) => +e(n) + t;
}
function Ny() {
  return !this.__axis;
}
function Ks(e, t) {
  var n = [], r = null, i = null, l = 6, o = 6, u = 3, s = typeof window < "u" && window.devicePixelRatio > 1 ? 0 : 0.5, a = e === Qi || e === Sr ? -1 : 1, d = e === Sr || e === Ro ? "x" : "y", c = e === Qi || e === Uu ? wy : ky;
  function f(p) {
    var v = r ?? (t.ticks ? t.ticks.apply(t, n) : t.domain()), g = i ?? (t.tickFormat ? t.tickFormat.apply(t, n) : xy), C = Math.max(l, 0) + u, m = t.range(), h = +m[0] + s, y = +m[m.length - 1] + s, x = (t.bandwidth ? Ey : Sy)(t.copy(), s), S = p.selection ? p.selection() : p, E = S.selectAll(".domain").data([null]), $ = S.selectAll(".tick").data(v, t).order(), P = $.exit(), L = $.enter().append("g").attr("class", "tick"), j = $.select("line"), N = $.select("text");
    E = E.merge(E.enter().insert("path", ".tick").attr("class", "domain").attr("stroke", "currentColor")), $ = $.merge(L), j = j.merge(L.append("line").attr("stroke", "currentColor").attr(d + "2", a * l)), N = N.merge(L.append("text").attr("fill", "currentColor").attr(d, a * C).attr("dy", e === Qi ? "0em" : e === Uu ? "0.71em" : "0.32em")), p !== S && (E = E.transition(p), $ = $.transition(p), j = j.transition(p), N = N.transition(p), P = P.transition(p).attr("opacity", Ec).attr("transform", function(A) {
      return isFinite(A = x(A)) ? c(A + s) : this.getAttribute("transform");
    }), L.attr("opacity", Ec).attr("transform", function(A) {
      var X = this.parentNode.__axis;
      return c((X && isFinite(X = X(A)) ? X : x(A)) + s);
    })), P.remove(), E.attr("d", e === Sr || e === Ro ? o ? "M" + a * o + "," + h + "H" + s + "V" + y + "H" + a * o : "M" + s + "," + h + "V" + y : o ? "M" + h + "," + a * o + "V" + s + "H" + y + "V" + a * o : "M" + h + "," + s + "H" + y), $.attr("opacity", 1).attr("transform", function(A) {
      return c(x(A) + s);
    }), j.attr(d + "2", a * l), N.attr(d, a * C).text(g), S.filter(Ny).attr("fill", "none").attr("font-size", 10).attr("font-family", "sans-serif").attr("text-anchor", e === Ro ? "start" : e === Sr ? "end" : "middle"), S.each(function() {
      this.__axis = x;
    });
  }
  return f.scale = function(p) {
    return arguments.length ? (t = p, f) : t;
  }, f.ticks = function() {
    return n = Array.from(arguments), f;
  }, f.tickArguments = function(p) {
    return arguments.length ? (n = p == null ? [] : Array.from(p), f) : n.slice();
  }, f.tickValues = function(p) {
    return arguments.length ? (r = p == null ? null : Array.from(p), f) : r && r.slice();
  }, f.tickFormat = function(p) {
    return arguments.length ? (i = p, f) : i;
  }, f.tickSize = function(p) {
    return arguments.length ? (l = o = +p, f) : l;
  }, f.tickSizeInner = function(p) {
    return arguments.length ? (l = +p, f) : l;
  }, f.tickSizeOuter = function(p) {
    return arguments.length ? (o = +p, f) : o;
  }, f.tickPadding = function(p) {
    return arguments.length ? (u = +p, f) : u;
  }, f.offset = function(p) {
    return arguments.length ? (s = +p, f) : s;
  }, f;
}
function Mh(e) {
  return Ks(Qi, e);
}
function Hu(e) {
  return Ks(Uu, e);
}
function Bu(e) {
  return Ks(Sr, e);
}
var Cy = { value: () => {
} };
function $h() {
  for (var e = 0, t = arguments.length, n = {}, r; e < t; ++e) {
    if (!(r = arguments[e] + "") || r in n || /[\s.]/.test(r)) throw new Error("illegal type: " + r);
    n[r] = [];
  }
  return new Xi(n);
}
function Xi(e) {
  this._ = e;
}
function My(e, t) {
  return e.trim().split(/^|\s+/).map(function(n) {
    var r = "", i = n.indexOf(".");
    if (i >= 0 && (r = n.slice(i + 1), n = n.slice(0, i)), n && !t.hasOwnProperty(n)) throw new Error("unknown type: " + n);
    return { type: n, name: r };
  });
}
Xi.prototype = $h.prototype = {
  constructor: Xi,
  on: function(e, t) {
    var n = this._, r = My(e + "", n), i, l = -1, o = r.length;
    if (arguments.length < 2) {
      for (; ++l < o; ) if ((i = (e = r[l]).type) && (i = $y(n[i], e.name))) return i;
      return;
    }
    if (t != null && typeof t != "function") throw new Error("invalid callback: " + t);
    for (; ++l < o; )
      if (i = (e = r[l]).type) n[i] = Nc(n[i], e.name, t);
      else if (t == null) for (i in n) n[i] = Nc(n[i], e.name, null);
    return this;
  },
  copy: function() {
    var e = {}, t = this._;
    for (var n in t) e[n] = t[n].slice();
    return new Xi(e);
  },
  call: function(e, t) {
    if ((i = arguments.length - 2) > 0) for (var n = new Array(i), r = 0, i, l; r < i; ++r) n[r] = arguments[r + 2];
    if (!this._.hasOwnProperty(e)) throw new Error("unknown type: " + e);
    for (l = this._[e], r = 0, i = l.length; r < i; ++r) l[r].value.apply(t, n);
  },
  apply: function(e, t, n) {
    if (!this._.hasOwnProperty(e)) throw new Error("unknown type: " + e);
    for (var r = this._[e], i = 0, l = r.length; i < l; ++i) r[i].value.apply(t, n);
  }
};
function $y(e, t) {
  for (var n = 0, r = e.length, i; n < r; ++n)
    if ((i = e[n]).name === t)
      return i.value;
}
function Nc(e, t, n) {
  for (var r = 0, i = e.length; r < i; ++r)
    if (e[r].name === t) {
      e[r] = Cy, e = e.slice(0, r).concat(e.slice(r + 1));
      break;
    }
  return n != null && e.push({ name: t, value: n }), e;
}
var Vu = "http://www.w3.org/1999/xhtml", Cc = {
  svg: "http://www.w3.org/2000/svg",
  xhtml: Vu,
  xlink: "http://www.w3.org/1999/xlink",
  xml: "http://www.w3.org/XML/1998/namespace",
  xmlns: "http://www.w3.org/2000/xmlns/"
};
function Zl(e) {
  var t = e += "", n = t.indexOf(":");
  return n >= 0 && (t = e.slice(0, n)) !== "xmlns" && (e = e.slice(n + 1)), Cc.hasOwnProperty(t) ? { space: Cc[t], local: e } : e;
}
function Ty(e) {
  return function() {
    var t = this.ownerDocument, n = this.namespaceURI;
    return n === Vu && t.documentElement.namespaceURI === Vu ? t.createElement(e) : t.createElementNS(n, e);
  };
}
function Py(e) {
  return function() {
    return this.ownerDocument.createElementNS(e.space, e.local);
  };
}
function Th(e) {
  var t = Zl(e);
  return (t.local ? Py : Ty)(t);
}
function zy() {
}
function Gs(e) {
  return e == null ? zy : function() {
    return this.querySelector(e);
  };
}
function Ay(e) {
  typeof e != "function" && (e = Gs(e));
  for (var t = this._groups, n = t.length, r = new Array(n), i = 0; i < n; ++i)
    for (var l = t[i], o = l.length, u = r[i] = new Array(o), s, a, d = 0; d < o; ++d)
      (s = l[d]) && (a = e.call(s, s.__data__, d, l)) && ("__data__" in s && (a.__data__ = s.__data__), u[d] = a);
  return new Le(r, this._parents);
}
function jy(e) {
  return e == null ? [] : Array.isArray(e) ? e : Array.from(e);
}
function Ry() {
  return [];
}
function Ph(e) {
  return e == null ? Ry : function() {
    return this.querySelectorAll(e);
  };
}
function Ly(e) {
  return function() {
    return jy(e.apply(this, arguments));
  };
}
function Iy(e) {
  typeof e == "function" ? e = Ly(e) : e = Ph(e);
  for (var t = this._groups, n = t.length, r = [], i = [], l = 0; l < n; ++l)
    for (var o = t[l], u = o.length, s, a = 0; a < u; ++a)
      (s = o[a]) && (r.push(e.call(s, s.__data__, a, o)), i.push(s));
  return new Le(r, i);
}
function zh(e) {
  return function() {
    return this.matches(e);
  };
}
function Ah(e) {
  return function(t) {
    return t.matches(e);
  };
}
var Fy = Array.prototype.find;
function Oy(e) {
  return function() {
    return Fy.call(this.children, e);
  };
}
function Dy() {
  return this.firstElementChild;
}
function Uy(e) {
  return this.select(e == null ? Dy : Oy(typeof e == "function" ? e : Ah(e)));
}
var Hy = Array.prototype.filter;
function By() {
  return Array.from(this.children);
}
function Vy(e) {
  return function() {
    return Hy.call(this.children, e);
  };
}
function Wy(e) {
  return this.selectAll(e == null ? By : Vy(typeof e == "function" ? e : Ah(e)));
}
function Qy(e) {
  typeof e != "function" && (e = zh(e));
  for (var t = this._groups, n = t.length, r = new Array(n), i = 0; i < n; ++i)
    for (var l = t[i], o = l.length, u = r[i] = [], s, a = 0; a < o; ++a)
      (s = l[a]) && e.call(s, s.__data__, a, l) && u.push(s);
  return new Le(r, this._parents);
}
function jh(e) {
  return new Array(e.length);
}
function Xy() {
  return new Le(this._enter || this._groups.map(jh), this._parents);
}
function wl(e, t) {
  this.ownerDocument = e.ownerDocument, this.namespaceURI = e.namespaceURI, this._next = null, this._parent = e, this.__data__ = t;
}
wl.prototype = {
  constructor: wl,
  appendChild: function(e) {
    return this._parent.insertBefore(e, this._next);
  },
  insertBefore: function(e, t) {
    return this._parent.insertBefore(e, t);
  },
  querySelector: function(e) {
    return this._parent.querySelector(e);
  },
  querySelectorAll: function(e) {
    return this._parent.querySelectorAll(e);
  }
};
function Yy(e) {
  return function() {
    return e;
  };
}
function Ky(e, t, n, r, i, l) {
  for (var o = 0, u, s = t.length, a = l.length; o < a; ++o)
    (u = t[o]) ? (u.__data__ = l[o], r[o] = u) : n[o] = new wl(e, l[o]);
  for (; o < s; ++o)
    (u = t[o]) && (i[o] = u);
}
function Gy(e, t, n, r, i, l, o) {
  var u, s, a = /* @__PURE__ */ new Map(), d = t.length, c = l.length, f = new Array(d), p;
  for (u = 0; u < d; ++u)
    (s = t[u]) && (f[u] = p = o.call(s, s.__data__, u, t) + "", a.has(p) ? i[u] = s : a.set(p, s));
  for (u = 0; u < c; ++u)
    p = o.call(e, l[u], u, l) + "", (s = a.get(p)) ? (r[u] = s, s.__data__ = l[u], a.delete(p)) : n[u] = new wl(e, l[u]);
  for (u = 0; u < d; ++u)
    (s = t[u]) && a.get(f[u]) === s && (i[u] = s);
}
function qy(e) {
  return e.__data__;
}
function Zy(e, t) {
  if (!arguments.length) return Array.from(this, qy);
  var n = t ? Gy : Ky, r = this._parents, i = this._groups;
  typeof e != "function" && (e = Yy(e));
  for (var l = i.length, o = new Array(l), u = new Array(l), s = new Array(l), a = 0; a < l; ++a) {
    var d = r[a], c = i[a], f = c.length, p = Jy(e.call(d, d && d.__data__, a, r)), v = p.length, g = u[a] = new Array(v), C = o[a] = new Array(v), m = s[a] = new Array(f);
    n(d, c, g, C, m, p, t);
    for (var h = 0, y = 0, x, S; h < v; ++h)
      if (x = g[h]) {
        for (h >= y && (y = h + 1); !(S = C[y]) && ++y < v; ) ;
        x._next = S || null;
      }
  }
  return o = new Le(o, r), o._enter = u, o._exit = s, o;
}
function Jy(e) {
  return typeof e == "object" && "length" in e ? e : Array.from(e);
}
function by() {
  return new Le(this._exit || this._groups.map(jh), this._parents);
}
function eg(e, t, n) {
  var r = this.enter(), i = this, l = this.exit();
  return typeof e == "function" ? (r = e(r), r && (r = r.selection())) : r = r.append(e + ""), t != null && (i = t(i), i && (i = i.selection())), n == null ? l.remove() : n(l), r && i ? r.merge(i).order() : i;
}
function tg(e) {
  for (var t = e.selection ? e.selection() : e, n = this._groups, r = t._groups, i = n.length, l = r.length, o = Math.min(i, l), u = new Array(i), s = 0; s < o; ++s)
    for (var a = n[s], d = r[s], c = a.length, f = u[s] = new Array(c), p, v = 0; v < c; ++v)
      (p = a[v] || d[v]) && (f[v] = p);
  for (; s < i; ++s)
    u[s] = n[s];
  return new Le(u, this._parents);
}
function ng() {
  for (var e = this._groups, t = -1, n = e.length; ++t < n; )
    for (var r = e[t], i = r.length - 1, l = r[i], o; --i >= 0; )
      (o = r[i]) && (l && o.compareDocumentPosition(l) ^ 4 && l.parentNode.insertBefore(o, l), l = o);
  return this;
}
function rg(e) {
  e || (e = ig);
  function t(c, f) {
    return c && f ? e(c.__data__, f.__data__) : !c - !f;
  }
  for (var n = this._groups, r = n.length, i = new Array(r), l = 0; l < r; ++l) {
    for (var o = n[l], u = o.length, s = i[l] = new Array(u), a, d = 0; d < u; ++d)
      (a = o[d]) && (s[d] = a);
    s.sort(t);
  }
  return new Le(i, this._parents).order();
}
function ig(e, t) {
  return e < t ? -1 : e > t ? 1 : e >= t ? 0 : NaN;
}
function lg() {
  var e = arguments[0];
  return arguments[0] = this, e.apply(null, arguments), this;
}
function og() {
  return Array.from(this);
}
function ug() {
  for (var e = this._groups, t = 0, n = e.length; t < n; ++t)
    for (var r = e[t], i = 0, l = r.length; i < l; ++i) {
      var o = r[i];
      if (o) return o;
    }
  return null;
}
function sg() {
  let e = 0;
  for (const t of this) ++e;
  return e;
}
function ag() {
  return !this.node();
}
function cg(e) {
  for (var t = this._groups, n = 0, r = t.length; n < r; ++n)
    for (var i = t[n], l = 0, o = i.length, u; l < o; ++l)
      (u = i[l]) && e.call(u, u.__data__, l, i);
  return this;
}
function fg(e) {
  return function() {
    this.removeAttribute(e);
  };
}
function dg(e) {
  return function() {
    this.removeAttributeNS(e.space, e.local);
  };
}
function hg(e, t) {
  return function() {
    this.setAttribute(e, t);
  };
}
function pg(e, t) {
  return function() {
    this.setAttributeNS(e.space, e.local, t);
  };
}
function mg(e, t) {
  return function() {
    var n = t.apply(this, arguments);
    n == null ? this.removeAttribute(e) : this.setAttribute(e, n);
  };
}
function yg(e, t) {
  return function() {
    var n = t.apply(this, arguments);
    n == null ? this.removeAttributeNS(e.space, e.local) : this.setAttributeNS(e.space, e.local, n);
  };
}
function gg(e, t) {
  var n = Zl(e);
  if (arguments.length < 2) {
    var r = this.node();
    return n.local ? r.getAttributeNS(n.space, n.local) : r.getAttribute(n);
  }
  return this.each((t == null ? n.local ? dg : fg : typeof t == "function" ? n.local ? yg : mg : n.local ? pg : hg)(n, t));
}
function Rh(e) {
  return e.ownerDocument && e.ownerDocument.defaultView || e.document && e || e.defaultView;
}
function vg(e) {
  return function() {
    this.style.removeProperty(e);
  };
}
function _g(e, t, n) {
  return function() {
    this.style.setProperty(e, t, n);
  };
}
function xg(e, t, n) {
  return function() {
    var r = t.apply(this, arguments);
    r == null ? this.style.removeProperty(e) : this.style.setProperty(e, r, n);
  };
}
function wg(e, t, n) {
  return arguments.length > 1 ? this.each((t == null ? vg : typeof t == "function" ? xg : _g)(e, t, n ?? "")) : Zn(this.node(), e);
}
function Zn(e, t) {
  return e.style.getPropertyValue(t) || Rh(e).getComputedStyle(e, null).getPropertyValue(t);
}
function kg(e) {
  return function() {
    delete this[e];
  };
}
function Sg(e, t) {
  return function() {
    this[e] = t;
  };
}
function Eg(e, t) {
  return function() {
    var n = t.apply(this, arguments);
    n == null ? delete this[e] : this[e] = n;
  };
}
function Ng(e, t) {
  return arguments.length > 1 ? this.each((t == null ? kg : typeof t == "function" ? Eg : Sg)(e, t)) : this.node()[e];
}
function Lh(e) {
  return e.trim().split(/^|\s+/);
}
function qs(e) {
  return e.classList || new Ih(e);
}
function Ih(e) {
  this._node = e, this._names = Lh(e.getAttribute("class") || "");
}
Ih.prototype = {
  add: function(e) {
    var t = this._names.indexOf(e);
    t < 0 && (this._names.push(e), this._node.setAttribute("class", this._names.join(" ")));
  },
  remove: function(e) {
    var t = this._names.indexOf(e);
    t >= 0 && (this._names.splice(t, 1), this._node.setAttribute("class", this._names.join(" ")));
  },
  contains: function(e) {
    return this._names.indexOf(e) >= 0;
  }
};
function Fh(e, t) {
  for (var n = qs(e), r = -1, i = t.length; ++r < i; ) n.add(t[r]);
}
function Oh(e, t) {
  for (var n = qs(e), r = -1, i = t.length; ++r < i; ) n.remove(t[r]);
}
function Cg(e) {
  return function() {
    Fh(this, e);
  };
}
function Mg(e) {
  return function() {
    Oh(this, e);
  };
}
function $g(e, t) {
  return function() {
    (t.apply(this, arguments) ? Fh : Oh)(this, e);
  };
}
function Tg(e, t) {
  var n = Lh(e + "");
  if (arguments.length < 2) {
    for (var r = qs(this.node()), i = -1, l = n.length; ++i < l; ) if (!r.contains(n[i])) return !1;
    return !0;
  }
  return this.each((typeof t == "function" ? $g : t ? Cg : Mg)(n, t));
}
function Pg() {
  this.textContent = "";
}
function zg(e) {
  return function() {
    this.textContent = e;
  };
}
function Ag(e) {
  return function() {
    var t = e.apply(this, arguments);
    this.textContent = t ?? "";
  };
}
function jg(e) {
  return arguments.length ? this.each(e == null ? Pg : (typeof e == "function" ? Ag : zg)(e)) : this.node().textContent;
}
function Rg() {
  this.innerHTML = "";
}
function Lg(e) {
  return function() {
    this.innerHTML = e;
  };
}
function Ig(e) {
  return function() {
    var t = e.apply(this, arguments);
    this.innerHTML = t ?? "";
  };
}
function Fg(e) {
  return arguments.length ? this.each(e == null ? Rg : (typeof e == "function" ? Ig : Lg)(e)) : this.node().innerHTML;
}
function Og() {
  this.nextSibling && this.parentNode.appendChild(this);
}
function Dg() {
  return this.each(Og);
}
function Ug() {
  this.previousSibling && this.parentNode.insertBefore(this, this.parentNode.firstChild);
}
function Hg() {
  return this.each(Ug);
}
function Bg(e) {
  var t = typeof e == "function" ? e : Th(e);
  return this.select(function() {
    return this.appendChild(t.apply(this, arguments));
  });
}
function Vg() {
  return null;
}
function Wg(e, t) {
  var n = typeof e == "function" ? e : Th(e), r = t == null ? Vg : typeof t == "function" ? t : Gs(t);
  return this.select(function() {
    return this.insertBefore(n.apply(this, arguments), r.apply(this, arguments) || null);
  });
}
function Qg() {
  var e = this.parentNode;
  e && e.removeChild(this);
}
function Xg() {
  return this.each(Qg);
}
function Yg() {
  var e = this.cloneNode(!1), t = this.parentNode;
  return t ? t.insertBefore(e, this.nextSibling) : e;
}
function Kg() {
  var e = this.cloneNode(!0), t = this.parentNode;
  return t ? t.insertBefore(e, this.nextSibling) : e;
}
function Gg(e) {
  return this.select(e ? Kg : Yg);
}
function qg(e) {
  return arguments.length ? this.property("__data__", e) : this.node().__data__;
}
function Zg(e) {
  return function(t) {
    e.call(this, t, this.__data__);
  };
}
function Jg(e) {
  return e.trim().split(/^|\s+/).map(function(t) {
    var n = "", r = t.indexOf(".");
    return r >= 0 && (n = t.slice(r + 1), t = t.slice(0, r)), { type: t, name: n };
  });
}
function bg(e) {
  return function() {
    var t = this.__on;
    if (t) {
      for (var n = 0, r = -1, i = t.length, l; n < i; ++n)
        l = t[n], (!e.type || l.type === e.type) && l.name === e.name ? this.removeEventListener(l.type, l.listener, l.options) : t[++r] = l;
      ++r ? t.length = r : delete this.__on;
    }
  };
}
function e1(e, t, n) {
  return function() {
    var r = this.__on, i, l = Zg(t);
    if (r) {
      for (var o = 0, u = r.length; o < u; ++o)
        if ((i = r[o]).type === e.type && i.name === e.name) {
          this.removeEventListener(i.type, i.listener, i.options), this.addEventListener(i.type, i.listener = l, i.options = n), i.value = t;
          return;
        }
    }
    this.addEventListener(e.type, l, n), i = { type: e.type, name: e.name, value: t, listener: l, options: n }, r ? r.push(i) : this.__on = [i];
  };
}
function t1(e, t, n) {
  var r = Jg(e + ""), i, l = r.length, o;
  if (arguments.length < 2) {
    var u = this.node().__on;
    if (u) {
      for (var s = 0, a = u.length, d; s < a; ++s)
        for (i = 0, d = u[s]; i < l; ++i)
          if ((o = r[i]).type === d.type && o.name === d.name)
            return d.value;
    }
    return;
  }
  for (u = t ? e1 : bg, i = 0; i < l; ++i) this.each(u(r[i], t, n));
  return this;
}
function Dh(e, t, n) {
  var r = Rh(e), i = r.CustomEvent;
  typeof i == "function" ? i = new i(t, n) : (i = r.document.createEvent("Event"), n ? (i.initEvent(t, n.bubbles, n.cancelable), i.detail = n.detail) : i.initEvent(t, !1, !1)), e.dispatchEvent(i);
}
function n1(e, t) {
  return function() {
    return Dh(this, e, t);
  };
}
function r1(e, t) {
  return function() {
    return Dh(this, e, t.apply(this, arguments));
  };
}
function i1(e, t) {
  return this.each((typeof t == "function" ? r1 : n1)(e, t));
}
function* l1() {
  for (var e = this._groups, t = 0, n = e.length; t < n; ++t)
    for (var r = e[t], i = 0, l = r.length, o; i < l; ++i)
      (o = r[i]) && (yield o);
}
var Uh = [null];
function Le(e, t) {
  this._groups = e, this._parents = t;
}
function si() {
  return new Le([[document.documentElement]], Uh);
}
function o1() {
  return this;
}
Le.prototype = si.prototype = {
  constructor: Le,
  select: Ay,
  selectAll: Iy,
  selectChild: Uy,
  selectChildren: Wy,
  filter: Qy,
  data: Zy,
  enter: Xy,
  exit: by,
  join: eg,
  merge: tg,
  selection: o1,
  order: ng,
  sort: rg,
  call: lg,
  nodes: og,
  node: ug,
  size: sg,
  empty: ag,
  each: cg,
  attr: gg,
  style: wg,
  property: Ng,
  classed: Tg,
  text: jg,
  html: Fg,
  raise: Dg,
  lower: Hg,
  append: Bg,
  insert: Wg,
  remove: Xg,
  clone: Gg,
  datum: qg,
  on: t1,
  dispatch: i1,
  [Symbol.iterator]: l1
};
function rn(e) {
  return typeof e == "string" ? new Le([[document.querySelector(e)]], [document.documentElement]) : new Le([[e]], Uh);
}
var u1 = 0;
function Mc() {
  this._ = "@" + (++u1).toString(36);
}
Mc.prototype = {
  constructor: Mc,
  get: function(e) {
    for (var t = this._; !(t in e); ) if (!(e = e.parentNode)) return;
    return e[t];
  },
  set: function(e, t) {
    return e[this._] = t;
  },
  remove: function(e) {
    return this._ in e && delete e[this._];
  },
  toString: function() {
    return this._;
  }
};
function s1(e) {
  let t;
  for (; t = e.sourceEvent; ) e = t;
  return e;
}
function $c(e, t) {
  if (e = s1(e), t === void 0 && (t = e.currentTarget), t) {
    var n = t.ownerSVGElement || t;
    if (n.createSVGPoint) {
      var r = n.createSVGPoint();
      return r.x = e.clientX, r.y = e.clientY, r = r.matrixTransform(t.getScreenCTM().inverse()), [r.x, r.y];
    }
    if (t.getBoundingClientRect) {
      var i = t.getBoundingClientRect();
      return [e.clientX - i.left - t.clientLeft, e.clientY - i.top - t.clientTop];
    }
  }
  return [e.pageX, e.pageY];
}
function or(e, t, n) {
  e.prototype = t.prototype = n, n.constructor = e;
}
function ai(e, t) {
  var n = Object.create(e.prototype);
  for (var r in t) n[r] = t[r];
  return n;
}
function qt() {
}
var mn = 0.7, Jn = 1 / mn, Hn = "\\s*([+-]?\\d+)\\s*", br = "\\s*([+-]?(?:\\d*\\.)?\\d+(?:[eE][+-]?\\d+)?)\\s*", ct = "\\s*([+-]?(?:\\d*\\.)?\\d+(?:[eE][+-]?\\d+)?)%\\s*", a1 = /^#([0-9a-f]{3,8})$/, c1 = new RegExp(`^rgb\\(${Hn},${Hn},${Hn}\\)$`), f1 = new RegExp(`^rgb\\(${ct},${ct},${ct}\\)$`), d1 = new RegExp(`^rgba\\(${Hn},${Hn},${Hn},${br}\\)$`), h1 = new RegExp(`^rgba\\(${ct},${ct},${ct},${br}\\)$`), p1 = new RegExp(`^hsl\\(${br},${ct},${ct}\\)$`), m1 = new RegExp(`^hsla\\(${br},${ct},${ct},${br}\\)$`), Tc = {
  aliceblue: 15792383,
  antiquewhite: 16444375,
  aqua: 65535,
  aquamarine: 8388564,
  azure: 15794175,
  beige: 16119260,
  bisque: 16770244,
  black: 0,
  blanchedalmond: 16772045,
  blue: 255,
  blueviolet: 9055202,
  brown: 10824234,
  burlywood: 14596231,
  cadetblue: 6266528,
  chartreuse: 8388352,
  chocolate: 13789470,
  coral: 16744272,
  cornflowerblue: 6591981,
  cornsilk: 16775388,
  crimson: 14423100,
  cyan: 65535,
  darkblue: 139,
  darkcyan: 35723,
  darkgoldenrod: 12092939,
  darkgray: 11119017,
  darkgreen: 25600,
  darkgrey: 11119017,
  darkkhaki: 12433259,
  darkmagenta: 9109643,
  darkolivegreen: 5597999,
  darkorange: 16747520,
  darkorchid: 10040012,
  darkred: 9109504,
  darksalmon: 15308410,
  darkseagreen: 9419919,
  darkslateblue: 4734347,
  darkslategray: 3100495,
  darkslategrey: 3100495,
  darkturquoise: 52945,
  darkviolet: 9699539,
  deeppink: 16716947,
  deepskyblue: 49151,
  dimgray: 6908265,
  dimgrey: 6908265,
  dodgerblue: 2003199,
  firebrick: 11674146,
  floralwhite: 16775920,
  forestgreen: 2263842,
  fuchsia: 16711935,
  gainsboro: 14474460,
  ghostwhite: 16316671,
  gold: 16766720,
  goldenrod: 14329120,
  gray: 8421504,
  green: 32768,
  greenyellow: 11403055,
  grey: 8421504,
  honeydew: 15794160,
  hotpink: 16738740,
  indianred: 13458524,
  indigo: 4915330,
  ivory: 16777200,
  khaki: 15787660,
  lavender: 15132410,
  lavenderblush: 16773365,
  lawngreen: 8190976,
  lemonchiffon: 16775885,
  lightblue: 11393254,
  lightcoral: 15761536,
  lightcyan: 14745599,
  lightgoldenrodyellow: 16448210,
  lightgray: 13882323,
  lightgreen: 9498256,
  lightgrey: 13882323,
  lightpink: 16758465,
  lightsalmon: 16752762,
  lightseagreen: 2142890,
  lightskyblue: 8900346,
  lightslategray: 7833753,
  lightslategrey: 7833753,
  lightsteelblue: 11584734,
  lightyellow: 16777184,
  lime: 65280,
  limegreen: 3329330,
  linen: 16445670,
  magenta: 16711935,
  maroon: 8388608,
  mediumaquamarine: 6737322,
  mediumblue: 205,
  mediumorchid: 12211667,
  mediumpurple: 9662683,
  mediumseagreen: 3978097,
  mediumslateblue: 8087790,
  mediumspringgreen: 64154,
  mediumturquoise: 4772300,
  mediumvioletred: 13047173,
  midnightblue: 1644912,
  mintcream: 16121850,
  mistyrose: 16770273,
  moccasin: 16770229,
  navajowhite: 16768685,
  navy: 128,
  oldlace: 16643558,
  olive: 8421376,
  olivedrab: 7048739,
  orange: 16753920,
  orangered: 16729344,
  orchid: 14315734,
  palegoldenrod: 15657130,
  palegreen: 10025880,
  paleturquoise: 11529966,
  palevioletred: 14381203,
  papayawhip: 16773077,
  peachpuff: 16767673,
  peru: 13468991,
  pink: 16761035,
  plum: 14524637,
  powderblue: 11591910,
  purple: 8388736,
  rebeccapurple: 6697881,
  red: 16711680,
  rosybrown: 12357519,
  royalblue: 4286945,
  saddlebrown: 9127187,
  salmon: 16416882,
  sandybrown: 16032864,
  seagreen: 3050327,
  seashell: 16774638,
  sienna: 10506797,
  silver: 12632256,
  skyblue: 8900331,
  slateblue: 6970061,
  slategray: 7372944,
  slategrey: 7372944,
  snow: 16775930,
  springgreen: 65407,
  steelblue: 4620980,
  tan: 13808780,
  teal: 32896,
  thistle: 14204888,
  tomato: 16737095,
  turquoise: 4251856,
  violet: 15631086,
  wheat: 16113331,
  white: 16777215,
  whitesmoke: 16119285,
  yellow: 16776960,
  yellowgreen: 10145074
};
or(qt, yn, {
  copy(e) {
    return Object.assign(new this.constructor(), this, e);
  },
  displayable() {
    return this.rgb().displayable();
  },
  hex: Pc,
  // Deprecated! Use color.formatHex.
  formatHex: Pc,
  formatHex8: y1,
  formatHsl: g1,
  formatRgb: zc,
  toString: zc
});
function Pc() {
  return this.rgb().formatHex();
}
function y1() {
  return this.rgb().formatHex8();
}
function g1() {
  return Hh(this).formatHsl();
}
function zc() {
  return this.rgb().formatRgb();
}
function yn(e) {
  var t, n;
  return e = (e + "").trim().toLowerCase(), (t = a1.exec(e)) ? (n = t[1].length, t = parseInt(t[1], 16), n === 6 ? Ac(t) : n === 3 ? new ce(t >> 8 & 15 | t >> 4 & 240, t >> 4 & 15 | t & 240, (t & 15) << 4 | t & 15, 1) : n === 8 ? Mi(t >> 24 & 255, t >> 16 & 255, t >> 8 & 255, (t & 255) / 255) : n === 4 ? Mi(t >> 12 & 15 | t >> 8 & 240, t >> 8 & 15 | t >> 4 & 240, t >> 4 & 15 | t & 240, ((t & 15) << 4 | t & 15) / 255) : null) : (t = c1.exec(e)) ? new ce(t[1], t[2], t[3], 1) : (t = f1.exec(e)) ? new ce(t[1] * 255 / 100, t[2] * 255 / 100, t[3] * 255 / 100, 1) : (t = d1.exec(e)) ? Mi(t[1], t[2], t[3], t[4]) : (t = h1.exec(e)) ? Mi(t[1] * 255 / 100, t[2] * 255 / 100, t[3] * 255 / 100, t[4]) : (t = p1.exec(e)) ? Lc(t[1], t[2] / 100, t[3] / 100, 1) : (t = m1.exec(e)) ? Lc(t[1], t[2] / 100, t[3] / 100, t[4]) : Tc.hasOwnProperty(e) ? Ac(Tc[e]) : e === "transparent" ? new ce(NaN, NaN, NaN, 0) : null;
}
function Ac(e) {
  return new ce(e >> 16 & 255, e >> 8 & 255, e & 255, 1);
}
function Mi(e, t, n, r) {
  return r <= 0 && (e = t = n = NaN), new ce(e, t, n, r);
}
function Zs(e) {
  return e instanceof qt || (e = yn(e)), e ? (e = e.rgb(), new ce(e.r, e.g, e.b, e.opacity)) : new ce();
}
function Wu(e, t, n, r) {
  return arguments.length === 1 ? Zs(e) : new ce(e, t, n, r ?? 1);
}
function ce(e, t, n, r) {
  this.r = +e, this.g = +t, this.b = +n, this.opacity = +r;
}
or(ce, Wu, ai(qt, {
  brighter(e) {
    return e = e == null ? Jn : Math.pow(Jn, e), new ce(this.r * e, this.g * e, this.b * e, this.opacity);
  },
  darker(e) {
    return e = e == null ? mn : Math.pow(mn, e), new ce(this.r * e, this.g * e, this.b * e, this.opacity);
  },
  rgb() {
    return this;
  },
  clamp() {
    return new ce(sn(this.r), sn(this.g), sn(this.b), kl(this.opacity));
  },
  displayable() {
    return -0.5 <= this.r && this.r < 255.5 && -0.5 <= this.g && this.g < 255.5 && -0.5 <= this.b && this.b < 255.5 && 0 <= this.opacity && this.opacity <= 1;
  },
  hex: jc,
  // Deprecated! Use color.formatHex.
  formatHex: jc,
  formatHex8: v1,
  formatRgb: Rc,
  toString: Rc
}));
function jc() {
  return `#${ln(this.r)}${ln(this.g)}${ln(this.b)}`;
}
function v1() {
  return `#${ln(this.r)}${ln(this.g)}${ln(this.b)}${ln((isNaN(this.opacity) ? 1 : this.opacity) * 255)}`;
}
function Rc() {
  const e = kl(this.opacity);
  return `${e === 1 ? "rgb(" : "rgba("}${sn(this.r)}, ${sn(this.g)}, ${sn(this.b)}${e === 1 ? ")" : `, ${e})`}`;
}
function kl(e) {
  return isNaN(e) ? 1 : Math.max(0, Math.min(1, e));
}
function sn(e) {
  return Math.max(0, Math.min(255, Math.round(e) || 0));
}
function ln(e) {
  return e = sn(e), (e < 16 ? "0" : "") + e.toString(16);
}
function Lc(e, t, n, r) {
  return r <= 0 ? e = t = n = NaN : n <= 0 || n >= 1 ? e = t = NaN : t <= 0 && (e = NaN), new Ze(e, t, n, r);
}
function Hh(e) {
  if (e instanceof Ze) return new Ze(e.h, e.s, e.l, e.opacity);
  if (e instanceof qt || (e = yn(e)), !e) return new Ze();
  if (e instanceof Ze) return e;
  e = e.rgb();
  var t = e.r / 255, n = e.g / 255, r = e.b / 255, i = Math.min(t, n, r), l = Math.max(t, n, r), o = NaN, u = l - i, s = (l + i) / 2;
  return u ? (t === l ? o = (n - r) / u + (n < r) * 6 : n === l ? o = (r - t) / u + 2 : o = (t - n) / u + 4, u /= s < 0.5 ? l + i : 2 - l - i, o *= 60) : u = s > 0 && s < 1 ? 0 : o, new Ze(o, u, s, e.opacity);
}
function _1(e, t, n, r) {
  return arguments.length === 1 ? Hh(e) : new Ze(e, t, n, r ?? 1);
}
function Ze(e, t, n, r) {
  this.h = +e, this.s = +t, this.l = +n, this.opacity = +r;
}
or(Ze, _1, ai(qt, {
  brighter(e) {
    return e = e == null ? Jn : Math.pow(Jn, e), new Ze(this.h, this.s, this.l * e, this.opacity);
  },
  darker(e) {
    return e = e == null ? mn : Math.pow(mn, e), new Ze(this.h, this.s, this.l * e, this.opacity);
  },
  rgb() {
    var e = this.h % 360 + (this.h < 0) * 360, t = isNaN(e) || isNaN(this.s) ? 0 : this.s, n = this.l, r = n + (n < 0.5 ? n : 1 - n) * t, i = 2 * n - r;
    return new ce(
      Lo(e >= 240 ? e - 240 : e + 120, i, r),
      Lo(e, i, r),
      Lo(e < 120 ? e + 240 : e - 120, i, r),
      this.opacity
    );
  },
  clamp() {
    return new Ze(Ic(this.h), $i(this.s), $i(this.l), kl(this.opacity));
  },
  displayable() {
    return (0 <= this.s && this.s <= 1 || isNaN(this.s)) && 0 <= this.l && this.l <= 1 && 0 <= this.opacity && this.opacity <= 1;
  },
  formatHsl() {
    const e = kl(this.opacity);
    return `${e === 1 ? "hsl(" : "hsla("}${Ic(this.h)}, ${$i(this.s) * 100}%, ${$i(this.l) * 100}%${e === 1 ? ")" : `, ${e})`}`;
  }
}));
function Ic(e) {
  return e = (e || 0) % 360, e < 0 ? e + 360 : e;
}
function $i(e) {
  return Math.max(0, Math.min(1, e || 0));
}
function Lo(e, t, n) {
  return (e < 60 ? t + (n - t) * e / 60 : e < 180 ? n : e < 240 ? t + (n - t) * (240 - e) / 60 : t) * 255;
}
const Bh = Math.PI / 180, Vh = 180 / Math.PI, Sl = 18, Wh = 0.96422, Qh = 1, Xh = 0.82521, Yh = 4 / 29, Bn = 6 / 29, Kh = 3 * Bn * Bn, x1 = Bn * Bn * Bn;
function Gh(e) {
  if (e instanceof ft) return new ft(e.l, e.a, e.b, e.opacity);
  if (e instanceof _t) return qh(e);
  e instanceof ce || (e = Zs(e));
  var t = Do(e.r), n = Do(e.g), r = Do(e.b), i = Io((0.2225045 * t + 0.7168786 * n + 0.0606169 * r) / Qh), l, o;
  return t === n && n === r ? l = o = i : (l = Io((0.4360747 * t + 0.3850649 * n + 0.1430804 * r) / Wh), o = Io((0.0139322 * t + 0.0971045 * n + 0.7141733 * r) / Xh)), new ft(116 * i - 16, 500 * (l - i), 200 * (i - o), e.opacity);
}
function w1(e, t, n, r) {
  return arguments.length === 1 ? Gh(e) : new ft(e, t, n, r ?? 1);
}
function ft(e, t, n, r) {
  this.l = +e, this.a = +t, this.b = +n, this.opacity = +r;
}
or(ft, w1, ai(qt, {
  brighter(e) {
    return new ft(this.l + Sl * (e ?? 1), this.a, this.b, this.opacity);
  },
  darker(e) {
    return new ft(this.l - Sl * (e ?? 1), this.a, this.b, this.opacity);
  },
  rgb() {
    var e = (this.l + 16) / 116, t = isNaN(this.a) ? e : e + this.a / 500, n = isNaN(this.b) ? e : e - this.b / 200;
    return t = Wh * Fo(t), e = Qh * Fo(e), n = Xh * Fo(n), new ce(
      Oo(3.1338561 * t - 1.6168667 * e - 0.4906146 * n),
      Oo(-0.9787684 * t + 1.9161415 * e + 0.033454 * n),
      Oo(0.0719453 * t - 0.2289914 * e + 1.4052427 * n),
      this.opacity
    );
  }
}));
function Io(e) {
  return e > x1 ? Math.pow(e, 1 / 3) : e / Kh + Yh;
}
function Fo(e) {
  return e > Bn ? e * e * e : Kh * (e - Yh);
}
function Oo(e) {
  return 255 * (e <= 31308e-7 ? 12.92 * e : 1.055 * Math.pow(e, 1 / 2.4) - 0.055);
}
function Do(e) {
  return (e /= 255) <= 0.04045 ? e / 12.92 : Math.pow((e + 0.055) / 1.055, 2.4);
}
function k1(e) {
  if (e instanceof _t) return new _t(e.h, e.c, e.l, e.opacity);
  if (e instanceof ft || (e = Gh(e)), e.a === 0 && e.b === 0) return new _t(NaN, 0 < e.l && e.l < 100 ? 0 : NaN, e.l, e.opacity);
  var t = Math.atan2(e.b, e.a) * Vh;
  return new _t(t < 0 ? t + 360 : t, Math.sqrt(e.a * e.a + e.b * e.b), e.l, e.opacity);
}
function S1(e, t, n, r) {
  return arguments.length === 1 ? k1(e) : new _t(e, t, n, r ?? 1);
}
function _t(e, t, n, r) {
  this.h = +e, this.c = +t, this.l = +n, this.opacity = +r;
}
function qh(e) {
  if (isNaN(e.h)) return new ft(e.l, 0, 0, e.opacity);
  var t = e.h * Bh;
  return new ft(e.l, Math.cos(t) * e.c, Math.sin(t) * e.c, e.opacity);
}
or(_t, S1, ai(qt, {
  brighter(e) {
    return new _t(this.h, this.c, this.l + Sl * (e ?? 1), this.opacity);
  },
  darker(e) {
    return new _t(this.h, this.c, this.l - Sl * (e ?? 1), this.opacity);
  },
  rgb() {
    return qh(this).rgb();
  }
}));
var Zh = -0.14861, Js = 1.78277, bs = -0.29227, Jl = -0.90649, ei = 1.97294, Fc = ei * Jl, Oc = ei * Js, Dc = Js * bs - Jl * Zh;
function E1(e) {
  if (e instanceof an) return new an(e.h, e.s, e.l, e.opacity);
  e instanceof ce || (e = Zs(e));
  var t = e.r / 255, n = e.g / 255, r = e.b / 255, i = (Dc * r + Fc * t - Oc * n) / (Dc + Fc - Oc), l = r - i, o = (ei * (n - i) - bs * l) / Jl, u = Math.sqrt(o * o + l * l) / (ei * i * (1 - i)), s = u ? Math.atan2(o, l) * Vh - 120 : NaN;
  return new an(s < 0 ? s + 360 : s, u, i, e.opacity);
}
function Qu(e, t, n, r) {
  return arguments.length === 1 ? E1(e) : new an(e, t, n, r ?? 1);
}
function an(e, t, n, r) {
  this.h = +e, this.s = +t, this.l = +n, this.opacity = +r;
}
or(an, Qu, ai(qt, {
  brighter(e) {
    return e = e == null ? Jn : Math.pow(Jn, e), new an(this.h, this.s, this.l * e, this.opacity);
  },
  darker(e) {
    return e = e == null ? mn : Math.pow(mn, e), new an(this.h, this.s, this.l * e, this.opacity);
  },
  rgb() {
    var e = isNaN(this.h) ? 0 : (this.h + 120) * Bh, t = +this.l, n = isNaN(this.s) ? 0 : this.s * t * (1 - t), r = Math.cos(e), i = Math.sin(e);
    return new ce(
      255 * (t + n * (Zh * r + Js * i)),
      255 * (t + n * (bs * r + Jl * i)),
      255 * (t + n * (ei * r)),
      this.opacity
    );
  }
}));
var bl = (e) => () => e;
function Jh(e, t) {
  return function(n) {
    return e + n * t;
  };
}
function N1(e, t, n) {
  return e = Math.pow(e, n), t = Math.pow(t, n) - e, n = 1 / n, function(r) {
    return Math.pow(e + r * t, n);
  };
}
function C1(e, t) {
  var n = t - e;
  return n ? Jh(e, n > 180 || n < -180 ? n - 360 * Math.round(n / 360) : n) : bl(isNaN(e) ? t : e);
}
function M1(e) {
  return (e = +e) == 1 ? Vn : function(t, n) {
    return n - t ? N1(t, n, e) : bl(isNaN(t) ? n : t);
  };
}
function Vn(e, t) {
  var n = t - e;
  return n ? Jh(e, n) : bl(isNaN(e) ? t : e);
}
var El = function e(t) {
  var n = M1(t);
  function r(i, l) {
    var o = n((i = Wu(i)).r, (l = Wu(l)).r), u = n(i.g, l.g), s = n(i.b, l.b), a = Vn(i.opacity, l.opacity);
    return function(d) {
      return i.r = o(d), i.g = u(d), i.b = s(d), i.opacity = a(d), i + "";
    };
  }
  return r.gamma = e, r;
}(1);
function $1(e, t) {
  t || (t = []);
  var n = e ? Math.min(t.length, e.length) : 0, r = t.slice(), i;
  return function(l) {
    for (i = 0; i < n; ++i) r[i] = e[i] * (1 - l) + t[i] * l;
    return r;
  };
}
function T1(e) {
  return ArrayBuffer.isView(e) && !(e instanceof DataView);
}
function P1(e, t) {
  var n = t ? t.length : 0, r = e ? Math.min(n, e.length) : 0, i = new Array(r), l = new Array(n), o;
  for (o = 0; o < r; ++o) i[o] = ea(e[o], t[o]);
  for (; o < n; ++o) l[o] = t[o];
  return function(u) {
    for (o = 0; o < r; ++o) l[o] = i[o](u);
    return l;
  };
}
function z1(e, t) {
  var n = /* @__PURE__ */ new Date();
  return e = +e, t = +t, function(r) {
    return n.setTime(e * (1 - r) + t * r), n;
  };
}
function qe(e, t) {
  return e = +e, t = +t, function(n) {
    return e * (1 - n) + t * n;
  };
}
function A1(e, t) {
  var n = {}, r = {}, i;
  (e === null || typeof e != "object") && (e = {}), (t === null || typeof t != "object") && (t = {});
  for (i in t)
    i in e ? n[i] = ea(e[i], t[i]) : r[i] = t[i];
  return function(l) {
    for (i in n) r[i] = n[i](l);
    return r;
  };
}
var Xu = /[-+]?(?:\d+\.?\d*|\.?\d+)(?:[eE][-+]?\d+)?/g, Uo = new RegExp(Xu.source, "g");
function j1(e) {
  return function() {
    return e;
  };
}
function R1(e) {
  return function(t) {
    return e(t) + "";
  };
}
function bh(e, t) {
  var n = Xu.lastIndex = Uo.lastIndex = 0, r, i, l, o = -1, u = [], s = [];
  for (e = e + "", t = t + ""; (r = Xu.exec(e)) && (i = Uo.exec(t)); )
    (l = i.index) > n && (l = t.slice(n, l), u[o] ? u[o] += l : u[++o] = l), (r = r[0]) === (i = i[0]) ? u[o] ? u[o] += i : u[++o] = i : (u[++o] = null, s.push({ i: o, x: qe(r, i) })), n = Uo.lastIndex;
  return n < t.length && (l = t.slice(n), u[o] ? u[o] += l : u[++o] = l), u.length < 2 ? s[0] ? R1(s[0].x) : j1(t) : (t = s.length, function(a) {
    for (var d = 0, c; d < t; ++d) u[(c = s[d]).i] = c.x(a);
    return u.join("");
  });
}
function ea(e, t) {
  var n = typeof t, r;
  return t == null || n === "boolean" ? bl(t) : (n === "number" ? qe : n === "string" ? (r = yn(t)) ? (t = r, El) : bh : t instanceof yn ? El : t instanceof Date ? z1 : T1(t) ? $1 : Array.isArray(t) ? P1 : typeof t.valueOf != "function" && typeof t.toString != "function" || isNaN(t) ? A1 : qe)(e, t);
}
function L1(e, t) {
  return e = +e, t = +t, function(n) {
    return Math.round(e * (1 - n) + t * n);
  };
}
var Uc = 180 / Math.PI, Yu = {
  translateX: 0,
  translateY: 0,
  rotate: 0,
  skewX: 0,
  scaleX: 1,
  scaleY: 1
};
function ep(e, t, n, r, i, l) {
  var o, u, s;
  return (o = Math.sqrt(e * e + t * t)) && (e /= o, t /= o), (s = e * n + t * r) && (n -= e * s, r -= t * s), (u = Math.sqrt(n * n + r * r)) && (n /= u, r /= u, s /= u), e * r < t * n && (e = -e, t = -t, s = -s, o = -o), {
    translateX: i,
    translateY: l,
    rotate: Math.atan2(t, e) * Uc,
    skewX: Math.atan(s) * Uc,
    scaleX: o,
    scaleY: u
  };
}
var Ti;
function I1(e) {
  const t = new (typeof DOMMatrix == "function" ? DOMMatrix : WebKitCSSMatrix)(e + "");
  return t.isIdentity ? Yu : ep(t.a, t.b, t.c, t.d, t.e, t.f);
}
function F1(e) {
  return e == null || (Ti || (Ti = document.createElementNS("http://www.w3.org/2000/svg", "g")), Ti.setAttribute("transform", e), !(e = Ti.transform.baseVal.consolidate())) ? Yu : (e = e.matrix, ep(e.a, e.b, e.c, e.d, e.e, e.f));
}
function tp(e, t, n, r) {
  function i(a) {
    return a.length ? a.pop() + " " : "";
  }
  function l(a, d, c, f, p, v) {
    if (a !== c || d !== f) {
      var g = p.push("translate(", null, t, null, n);
      v.push({ i: g - 4, x: qe(a, c) }, { i: g - 2, x: qe(d, f) });
    } else (c || f) && p.push("translate(" + c + t + f + n);
  }
  function o(a, d, c, f) {
    a !== d ? (a - d > 180 ? d += 360 : d - a > 180 && (a += 360), f.push({ i: c.push(i(c) + "rotate(", null, r) - 2, x: qe(a, d) })) : d && c.push(i(c) + "rotate(" + d + r);
  }
  function u(a, d, c, f) {
    a !== d ? f.push({ i: c.push(i(c) + "skewX(", null, r) - 2, x: qe(a, d) }) : d && c.push(i(c) + "skewX(" + d + r);
  }
  function s(a, d, c, f, p, v) {
    if (a !== c || d !== f) {
      var g = p.push(i(p) + "scale(", null, ",", null, ")");
      v.push({ i: g - 4, x: qe(a, c) }, { i: g - 2, x: qe(d, f) });
    } else (c !== 1 || f !== 1) && p.push(i(p) + "scale(" + c + "," + f + ")");
  }
  return function(a, d) {
    var c = [], f = [];
    return a = e(a), d = e(d), l(a.translateX, a.translateY, d.translateX, d.translateY, c, f), o(a.rotate, d.rotate, c, f), u(a.skewX, d.skewX, c, f), s(a.scaleX, a.scaleY, d.scaleX, d.scaleY, c, f), a = d = null, function(p) {
      for (var v = -1, g = f.length, C; ++v < g; ) c[(C = f[v]).i] = C.x(p);
      return c.join("");
    };
  };
}
var O1 = tp(I1, "px, ", "px)", "deg)"), D1 = tp(F1, ", ", ")", ")"), U1 = 1e-12;
function Hc(e) {
  return ((e = Math.exp(e)) + 1 / e) / 2;
}
function H1(e) {
  return ((e = Math.exp(e)) - 1 / e) / 2;
}
function B1(e) {
  return ((e = Math.exp(2 * e)) - 1) / (e + 1);
}
(function e(t, n, r) {
  function i(l, o) {
    var u = l[0], s = l[1], a = l[2], d = o[0], c = o[1], f = o[2], p = d - u, v = c - s, g = p * p + v * v, C, m;
    if (g < U1)
      m = Math.log(f / a) / t, C = function($) {
        return [
          u + $ * p,
          s + $ * v,
          a * Math.exp(t * $ * m)
        ];
      };
    else {
      var h = Math.sqrt(g), y = (f * f - a * a + r * g) / (2 * a * n * h), x = (f * f - a * a - r * g) / (2 * f * n * h), S = Math.log(Math.sqrt(y * y + 1) - y), E = Math.log(Math.sqrt(x * x + 1) - x);
      m = (E - S) / t, C = function($) {
        var P = $ * m, L = Hc(S), j = a / (n * h) * (L * B1(t * P + S) - H1(S));
        return [
          u + j * p,
          s + j * v,
          a * L / Hc(t * P + S)
        ];
      };
    }
    return C.duration = Math.abs(m) * 1e3 * t / Math.SQRT2, C;
  }
  return i.rho = function(l) {
    var o = Math.max(1e-3, +l), u = o * o, s = u * u;
    return e(o, u, s);
  }, i;
})(Math.SQRT2, 2, 4);
function np(e) {
  return function t(n) {
    n = +n;
    function r(i, l) {
      var o = e((i = Qu(i)).h, (l = Qu(l)).h), u = Vn(i.s, l.s), s = Vn(i.l, l.l), a = Vn(i.opacity, l.opacity);
      return function(d) {
        return i.h = o(d), i.s = u(d), i.l = s(Math.pow(d, n)), i.opacity = a(d), i + "";
      };
    }
    return r.gamma = t, r;
  }(1);
}
np(C1);
np(Vn);
var bn = 0, Er = 0, yr = 0, rp = 1e3, Nl, Nr, Cl = 0, gn = 0, eo = 0, ti = typeof performance == "object" && performance.now ? performance : Date, ip = typeof window == "object" && window.requestAnimationFrame ? window.requestAnimationFrame.bind(window) : function(e) {
  setTimeout(e, 17);
};
function ta() {
  return gn || (ip(V1), gn = ti.now() + eo);
}
function V1() {
  gn = 0;
}
function Ml() {
  this._call = this._time = this._next = null;
}
Ml.prototype = lp.prototype = {
  constructor: Ml,
  restart: function(e, t, n) {
    if (typeof e != "function") throw new TypeError("callback is not a function");
    n = (n == null ? ta() : +n) + (t == null ? 0 : +t), !this._next && Nr !== this && (Nr ? Nr._next = this : Nl = this, Nr = this), this._call = e, this._time = n, Ku();
  },
  stop: function() {
    this._call && (this._call = null, this._time = 1 / 0, Ku());
  }
};
function lp(e, t, n) {
  var r = new Ml();
  return r.restart(e, t, n), r;
}
function W1() {
  ta(), ++bn;
  for (var e = Nl, t; e; )
    (t = gn - e._time) >= 0 && e._call.call(void 0, t), e = e._next;
  --bn;
}
function Bc() {
  gn = (Cl = ti.now()) + eo, bn = Er = 0;
  try {
    W1();
  } finally {
    bn = 0, X1(), gn = 0;
  }
}
function Q1() {
  var e = ti.now(), t = e - Cl;
  t > rp && (eo -= t, Cl = e);
}
function X1() {
  for (var e, t = Nl, n, r = 1 / 0; t; )
    t._call ? (r > t._time && (r = t._time), e = t, t = t._next) : (n = t._next, t._next = null, t = e ? e._next = n : Nl = n);
  Nr = e, Ku(r);
}
function Ku(e) {
  if (!bn) {
    Er && (Er = clearTimeout(Er));
    var t = e - gn;
    t > 24 ? (e < 1 / 0 && (Er = setTimeout(Bc, Math.ceil(e - ti.now() - eo) + 1)), yr && (yr = clearInterval(yr))) : (yr || (Cl = ti.now(), yr = setInterval(Q1, rp)), bn = 1, ip(Bc));
  }
}
function Vc(e, t, n) {
  var r = new Ml();
  return t = t == null ? 0 : +t, r.restart((i) => {
    r.stop(), e(i + t);
  }, t, n), r;
}
function Y1(e) {
  return --e * e * e + 1;
}
function ni(e) {
  return ((e *= 2) <= 1 ? e * e * e : (e -= 2) * e * e + 2) / 2;
}
var na = 3;
(function e(t) {
  t = +t;
  function n(r) {
    return Math.pow(r, t);
  }
  return n.exponent = e, n;
})(na);
(function e(t) {
  t = +t;
  function n(r) {
    return 1 - Math.pow(1 - r, t);
  }
  return n.exponent = e, n;
})(na);
(function e(t) {
  t = +t;
  function n(r) {
    return ((r *= 2) <= 1 ? Math.pow(r, t) : 2 - Math.pow(2 - r, t)) / 2;
  }
  return n.exponent = e, n;
})(na);
function $l(e) {
  return (Math.pow(2, -10 * e) - 9765625e-10) * 1.0009775171065494;
}
var ra = 1.70158;
(function e(t) {
  t = +t;
  function n(r) {
    return (r = +r) * r * (t * (r - 1) + r);
  }
  return n.overshoot = e, n;
})(ra);
(function e(t) {
  t = +t;
  function n(r) {
    return --r * r * ((r + 1) * t + r) + 1;
  }
  return n.overshoot = e, n;
})(ra);
(function e(t) {
  t = +t;
  function n(r) {
    return ((r *= 2) < 1 ? r * r * ((t + 1) * r - t) : (r -= 2) * r * ((t + 1) * r + t) + 2) / 2;
  }
  return n.overshoot = e, n;
})(ra);
var er = 2 * Math.PI, ia = 1, la = 0.3;
(function e(t, n) {
  var r = Math.asin(1 / (t = Math.max(1, t))) * (n /= er);
  function i(l) {
    return t * $l(- --l) * Math.sin((r - l) / n);
  }
  return i.amplitude = function(l) {
    return e(l, n * er);
  }, i.period = function(l) {
    return e(t, l);
  }, i;
})(ia, la);
(function e(t, n) {
  var r = Math.asin(1 / (t = Math.max(1, t))) * (n /= er);
  function i(l) {
    return 1 - t * $l(l = +l) * Math.sin((l + r) / n);
  }
  return i.amplitude = function(l) {
    return e(l, n * er);
  }, i.period = function(l) {
    return e(t, l);
  }, i;
})(ia, la);
(function e(t, n) {
  var r = Math.asin(1 / (t = Math.max(1, t))) * (n /= er);
  function i(l) {
    return ((l = l * 2 - 1) < 0 ? t * $l(-l) * Math.sin((r - l) / n) : 2 - t * $l(l) * Math.sin((r + l) / n)) / 2;
  }
  return i.amplitude = function(l) {
    return e(l, n * er);
  }, i.period = function(l) {
    return e(t, l);
  }, i;
})(ia, la);
var K1 = $h("start", "end", "cancel", "interrupt"), G1 = [], op = 0, Wc = 1, Gu = 2, Yi = 3, Qc = 4, qu = 5, Ki = 6;
function to(e, t, n, r, i, l) {
  var o = e.__transition;
  if (!o) e.__transition = {};
  else if (n in o) return;
  q1(e, n, {
    name: t,
    index: r,
    // For context during callback.
    group: i,
    // For context during callback.
    on: K1,
    tween: G1,
    time: l.time,
    delay: l.delay,
    duration: l.duration,
    ease: l.ease,
    timer: null,
    state: op
  });
}
function oa(e, t) {
  var n = tt(e, t);
  if (n.state > op) throw new Error("too late; already scheduled");
  return n;
}
function dt(e, t) {
  var n = tt(e, t);
  if (n.state > Yi) throw new Error("too late; already running");
  return n;
}
function tt(e, t) {
  var n = e.__transition;
  if (!n || !(n = n[t])) throw new Error("transition not found");
  return n;
}
function q1(e, t, n) {
  var r = e.__transition, i;
  r[t] = n, n.timer = lp(l, 0, n.time);
  function l(a) {
    n.state = Wc, n.timer.restart(o, n.delay, n.time), n.delay <= a && o(a - n.delay);
  }
  function o(a) {
    var d, c, f, p;
    if (n.state !== Wc) return s();
    for (d in r)
      if (p = r[d], p.name === n.name) {
        if (p.state === Yi) return Vc(o);
        p.state === Qc ? (p.state = Ki, p.timer.stop(), p.on.call("interrupt", e, e.__data__, p.index, p.group), delete r[d]) : +d < t && (p.state = Ki, p.timer.stop(), p.on.call("cancel", e, e.__data__, p.index, p.group), delete r[d]);
      }
    if (Vc(function() {
      n.state === Yi && (n.state = Qc, n.timer.restart(u, n.delay, n.time), u(a));
    }), n.state = Gu, n.on.call("start", e, e.__data__, n.index, n.group), n.state === Gu) {
      for (n.state = Yi, i = new Array(f = n.tween.length), d = 0, c = -1; d < f; ++d)
        (p = n.tween[d].value.call(e, e.__data__, n.index, n.group)) && (i[++c] = p);
      i.length = c + 1;
    }
  }
  function u(a) {
    for (var d = a < n.duration ? n.ease.call(null, a / n.duration) : (n.timer.restart(s), n.state = qu, 1), c = -1, f = i.length; ++c < f; )
      i[c].call(e, d);
    n.state === qu && (n.on.call("end", e, e.__data__, n.index, n.group), s());
  }
  function s() {
    n.state = Ki, n.timer.stop(), delete r[t];
    for (var a in r) return;
    delete e.__transition;
  }
}
function Z1(e, t) {
  var n = e.__transition, r, i, l = !0, o;
  if (n) {
    t = t == null ? null : t + "";
    for (o in n) {
      if ((r = n[o]).name !== t) {
        l = !1;
        continue;
      }
      i = r.state > Gu && r.state < qu, r.state = Ki, r.timer.stop(), r.on.call(i ? "interrupt" : "cancel", e, e.__data__, r.index, r.group), delete n[o];
    }
    l && delete e.__transition;
  }
}
function J1(e) {
  return this.each(function() {
    Z1(this, e);
  });
}
function b1(e, t) {
  var n, r;
  return function() {
    var i = dt(this, e), l = i.tween;
    if (l !== n) {
      r = n = l;
      for (var o = 0, u = r.length; o < u; ++o)
        if (r[o].name === t) {
          r = r.slice(), r.splice(o, 1);
          break;
        }
    }
    i.tween = r;
  };
}
function ev(e, t, n) {
  var r, i;
  if (typeof n != "function") throw new Error();
  return function() {
    var l = dt(this, e), o = l.tween;
    if (o !== r) {
      i = (r = o).slice();
      for (var u = { name: t, value: n }, s = 0, a = i.length; s < a; ++s)
        if (i[s].name === t) {
          i[s] = u;
          break;
        }
      s === a && i.push(u);
    }
    l.tween = i;
  };
}
function tv(e, t) {
  var n = this._id;
  if (e += "", arguments.length < 2) {
    for (var r = tt(this.node(), n).tween, i = 0, l = r.length, o; i < l; ++i)
      if ((o = r[i]).name === e)
        return o.value;
    return null;
  }
  return this.each((t == null ? b1 : ev)(n, e, t));
}
function ua(e, t, n) {
  var r = e._id;
  return e.each(function() {
    var i = dt(this, r);
    (i.value || (i.value = {}))[t] = n.apply(this, arguments);
  }), function(i) {
    return tt(i, r).value[t];
  };
}
function up(e, t) {
  var n;
  return (typeof t == "number" ? qe : t instanceof yn ? El : (n = yn(t)) ? (t = n, El) : bh)(e, t);
}
function nv(e) {
  return function() {
    this.removeAttribute(e);
  };
}
function rv(e) {
  return function() {
    this.removeAttributeNS(e.space, e.local);
  };
}
function iv(e, t, n) {
  var r, i = n + "", l;
  return function() {
    var o = this.getAttribute(e);
    return o === i ? null : o === r ? l : l = t(r = o, n);
  };
}
function lv(e, t, n) {
  var r, i = n + "", l;
  return function() {
    var o = this.getAttributeNS(e.space, e.local);
    return o === i ? null : o === r ? l : l = t(r = o, n);
  };
}
function ov(e, t, n) {
  var r, i, l;
  return function() {
    var o, u = n(this), s;
    return u == null ? void this.removeAttribute(e) : (o = this.getAttribute(e), s = u + "", o === s ? null : o === r && s === i ? l : (i = s, l = t(r = o, u)));
  };
}
function uv(e, t, n) {
  var r, i, l;
  return function() {
    var o, u = n(this), s;
    return u == null ? void this.removeAttributeNS(e.space, e.local) : (o = this.getAttributeNS(e.space, e.local), s = u + "", o === s ? null : o === r && s === i ? l : (i = s, l = t(r = o, u)));
  };
}
function sv(e, t) {
  var n = Zl(e), r = n === "transform" ? D1 : up;
  return this.attrTween(e, typeof t == "function" ? (n.local ? uv : ov)(n, r, ua(this, "attr." + e, t)) : t == null ? (n.local ? rv : nv)(n) : (n.local ? lv : iv)(n, r, t));
}
function av(e, t) {
  return function(n) {
    this.setAttribute(e, t.call(this, n));
  };
}
function cv(e, t) {
  return function(n) {
    this.setAttributeNS(e.space, e.local, t.call(this, n));
  };
}
function fv(e, t) {
  var n, r;
  function i() {
    var l = t.apply(this, arguments);
    return l !== r && (n = (r = l) && cv(e, l)), n;
  }
  return i._value = t, i;
}
function dv(e, t) {
  var n, r;
  function i() {
    var l = t.apply(this, arguments);
    return l !== r && (n = (r = l) && av(e, l)), n;
  }
  return i._value = t, i;
}
function hv(e, t) {
  var n = "attr." + e;
  if (arguments.length < 2) return (n = this.tween(n)) && n._value;
  if (t == null) return this.tween(n, null);
  if (typeof t != "function") throw new Error();
  var r = Zl(e);
  return this.tween(n, (r.local ? fv : dv)(r, t));
}
function pv(e, t) {
  return function() {
    oa(this, e).delay = +t.apply(this, arguments);
  };
}
function mv(e, t) {
  return t = +t, function() {
    oa(this, e).delay = t;
  };
}
function yv(e) {
  var t = this._id;
  return arguments.length ? this.each((typeof e == "function" ? pv : mv)(t, e)) : tt(this.node(), t).delay;
}
function gv(e, t) {
  return function() {
    dt(this, e).duration = +t.apply(this, arguments);
  };
}
function vv(e, t) {
  return t = +t, function() {
    dt(this, e).duration = t;
  };
}
function _v(e) {
  var t = this._id;
  return arguments.length ? this.each((typeof e == "function" ? gv : vv)(t, e)) : tt(this.node(), t).duration;
}
function xv(e, t) {
  if (typeof t != "function") throw new Error();
  return function() {
    dt(this, e).ease = t;
  };
}
function wv(e) {
  var t = this._id;
  return arguments.length ? this.each(xv(t, e)) : tt(this.node(), t).ease;
}
function kv(e, t) {
  return function() {
    var n = t.apply(this, arguments);
    if (typeof n != "function") throw new Error();
    dt(this, e).ease = n;
  };
}
function Sv(e) {
  if (typeof e != "function") throw new Error();
  return this.each(kv(this._id, e));
}
function Ev(e) {
  typeof e != "function" && (e = zh(e));
  for (var t = this._groups, n = t.length, r = new Array(n), i = 0; i < n; ++i)
    for (var l = t[i], o = l.length, u = r[i] = [], s, a = 0; a < o; ++a)
      (s = l[a]) && e.call(s, s.__data__, a, l) && u.push(s);
  return new Ct(r, this._parents, this._name, this._id);
}
function Nv(e) {
  if (e._id !== this._id) throw new Error();
  for (var t = this._groups, n = e._groups, r = t.length, i = n.length, l = Math.min(r, i), o = new Array(r), u = 0; u < l; ++u)
    for (var s = t[u], a = n[u], d = s.length, c = o[u] = new Array(d), f, p = 0; p < d; ++p)
      (f = s[p] || a[p]) && (c[p] = f);
  for (; u < r; ++u)
    o[u] = t[u];
  return new Ct(o, this._parents, this._name, this._id);
}
function Cv(e) {
  return (e + "").trim().split(/^|\s+/).every(function(t) {
    var n = t.indexOf(".");
    return n >= 0 && (t = t.slice(0, n)), !t || t === "start";
  });
}
function Mv(e, t, n) {
  var r, i, l = Cv(t) ? oa : dt;
  return function() {
    var o = l(this, e), u = o.on;
    u !== r && (i = (r = u).copy()).on(t, n), o.on = i;
  };
}
function $v(e, t) {
  var n = this._id;
  return arguments.length < 2 ? tt(this.node(), n).on.on(e) : this.each(Mv(n, e, t));
}
function Tv(e) {
  return function() {
    var t = this.parentNode;
    for (var n in this.__transition) if (+n !== e) return;
    t && t.removeChild(this);
  };
}
function Pv() {
  return this.on("end.remove", Tv(this._id));
}
function zv(e) {
  var t = this._name, n = this._id;
  typeof e != "function" && (e = Gs(e));
  for (var r = this._groups, i = r.length, l = new Array(i), o = 0; o < i; ++o)
    for (var u = r[o], s = u.length, a = l[o] = new Array(s), d, c, f = 0; f < s; ++f)
      (d = u[f]) && (c = e.call(d, d.__data__, f, u)) && ("__data__" in d && (c.__data__ = d.__data__), a[f] = c, to(a[f], t, n, f, a, tt(d, n)));
  return new Ct(l, this._parents, t, n);
}
function Av(e) {
  var t = this._name, n = this._id;
  typeof e != "function" && (e = Ph(e));
  for (var r = this._groups, i = r.length, l = [], o = [], u = 0; u < i; ++u)
    for (var s = r[u], a = s.length, d, c = 0; c < a; ++c)
      if (d = s[c]) {
        for (var f = e.call(d, d.__data__, c, s), p, v = tt(d, n), g = 0, C = f.length; g < C; ++g)
          (p = f[g]) && to(p, t, n, g, f, v);
        l.push(f), o.push(d);
      }
  return new Ct(l, o, t, n);
}
var jv = si.prototype.constructor;
function Rv() {
  return new jv(this._groups, this._parents);
}
function Lv(e, t) {
  var n, r, i;
  return function() {
    var l = Zn(this, e), o = (this.style.removeProperty(e), Zn(this, e));
    return l === o ? null : l === n && o === r ? i : i = t(n = l, r = o);
  };
}
function sp(e) {
  return function() {
    this.style.removeProperty(e);
  };
}
function Iv(e, t, n) {
  var r, i = n + "", l;
  return function() {
    var o = Zn(this, e);
    return o === i ? null : o === r ? l : l = t(r = o, n);
  };
}
function Fv(e, t, n) {
  var r, i, l;
  return function() {
    var o = Zn(this, e), u = n(this), s = u + "";
    return u == null && (s = u = (this.style.removeProperty(e), Zn(this, e))), o === s ? null : o === r && s === i ? l : (i = s, l = t(r = o, u));
  };
}
function Ov(e, t) {
  var n, r, i, l = "style." + t, o = "end." + l, u;
  return function() {
    var s = dt(this, e), a = s.on, d = s.value[l] == null ? u || (u = sp(t)) : void 0;
    (a !== n || i !== d) && (r = (n = a).copy()).on(o, i = d), s.on = r;
  };
}
function Dv(e, t, n) {
  var r = (e += "") == "transform" ? O1 : up;
  return t == null ? this.styleTween(e, Lv(e, r)).on("end.style." + e, sp(e)) : typeof t == "function" ? this.styleTween(e, Fv(e, r, ua(this, "style." + e, t))).each(Ov(this._id, e)) : this.styleTween(e, Iv(e, r, t), n).on("end.style." + e, null);
}
function Uv(e, t, n) {
  return function(r) {
    this.style.setProperty(e, t.call(this, r), n);
  };
}
function Hv(e, t, n) {
  var r, i;
  function l() {
    var o = t.apply(this, arguments);
    return o !== i && (r = (i = o) && Uv(e, o, n)), r;
  }
  return l._value = t, l;
}
function Bv(e, t, n) {
  var r = "style." + (e += "");
  if (arguments.length < 2) return (r = this.tween(r)) && r._value;
  if (t == null) return this.tween(r, null);
  if (typeof t != "function") throw new Error();
  return this.tween(r, Hv(e, t, n ?? ""));
}
function Vv(e) {
  return function() {
    this.textContent = e;
  };
}
function Wv(e) {
  return function() {
    var t = e(this);
    this.textContent = t ?? "";
  };
}
function Qv(e) {
  return this.tween("text", typeof e == "function" ? Wv(ua(this, "text", e)) : Vv(e == null ? "" : e + ""));
}
function Xv(e) {
  return function(t) {
    this.textContent = e.call(this, t);
  };
}
function Yv(e) {
  var t, n;
  function r() {
    var i = e.apply(this, arguments);
    return i !== n && (t = (n = i) && Xv(i)), t;
  }
  return r._value = e, r;
}
function Kv(e) {
  var t = "text";
  if (arguments.length < 1) return (t = this.tween(t)) && t._value;
  if (e == null) return this.tween(t, null);
  if (typeof e != "function") throw new Error();
  return this.tween(t, Yv(e));
}
function Gv() {
  for (var e = this._name, t = this._id, n = ap(), r = this._groups, i = r.length, l = 0; l < i; ++l)
    for (var o = r[l], u = o.length, s, a = 0; a < u; ++a)
      if (s = o[a]) {
        var d = tt(s, t);
        to(s, e, n, a, o, {
          time: d.time + d.delay + d.duration,
          delay: 0,
          duration: d.duration,
          ease: d.ease
        });
      }
  return new Ct(r, this._parents, e, n);
}
function qv() {
  var e, t, n = this, r = n._id, i = n.size();
  return new Promise(function(l, o) {
    var u = { value: o }, s = { value: function() {
      --i === 0 && l();
    } };
    n.each(function() {
      var a = dt(this, r), d = a.on;
      d !== e && (t = (e = d).copy(), t._.cancel.push(u), t._.interrupt.push(u), t._.end.push(s)), a.on = t;
    }), i === 0 && l();
  });
}
var Zv = 0;
function Ct(e, t, n, r) {
  this._groups = e, this._parents = t, this._name = n, this._id = r;
}
function ap() {
  return ++Zv;
}
var ht = si.prototype;
Ct.prototype = {
  constructor: Ct,
  select: zv,
  selectAll: Av,
  selectChild: ht.selectChild,
  selectChildren: ht.selectChildren,
  filter: Ev,
  merge: Nv,
  selection: Rv,
  transition: Gv,
  call: ht.call,
  nodes: ht.nodes,
  node: ht.node,
  size: ht.size,
  empty: ht.empty,
  each: ht.each,
  on: $v,
  attr: sv,
  attrTween: hv,
  style: Dv,
  styleTween: Bv,
  text: Qv,
  textTween: Kv,
  remove: Pv,
  tween: tv,
  delay: yv,
  duration: _v,
  ease: wv,
  easeVarying: Sv,
  end: qv,
  [Symbol.iterator]: ht[Symbol.iterator]
};
var Jv = {
  time: null,
  // Set on use.
  delay: 0,
  duration: 250,
  ease: ni
};
function bv(e, t) {
  for (var n; !(n = e.__transition) || !(n = n[t]); )
    if (!(e = e.parentNode))
      throw new Error(`transition ${t} not found`);
  return n;
}
function e_(e) {
  var t, n;
  e instanceof Ct ? (t = e._id, e = e._name) : (t = ap(), (n = Jv).time = ta(), e = e == null ? null : e + "");
  for (var r = this._groups, i = r.length, l = 0; l < i; ++l)
    for (var o = r[l], u = o.length, s, a = 0; a < u; ++a)
      (s = o[a]) && to(s, e, t, a, o, n || bv(s, t));
  return new Ct(r, this._parents, e, t);
}
si.prototype.interrupt = J1;
si.prototype.transition = e_;
const Cr = Math.PI, Zu = 2 * Cr, bt = 1e-6, t_ = Zu - bt;
function cp(e) {
  this._ += e[0];
  for (let t = 1, n = e.length; t < n; ++t)
    this._ += arguments[t] + e[t];
}
function n_(e) {
  let t = Math.floor(e);
  if (!(t >= 0)) throw new Error(`invalid digits: ${e}`);
  if (t > 15) return cp;
  const n = 10 ** t;
  return function(r) {
    this._ += r[0];
    for (let i = 1, l = r.length; i < l; ++i)
      this._ += Math.round(arguments[i] * n) / n + r[i];
  };
}
function fp(e, t, n, r) {
  return e === n && t === r;
}
function r_(e) {
  const t = Math.floor(e);
  if (!(t <= 15)) return fp;
  const n = 10 ** t, r = function(i) {
    return Math.round(i * n);
  };
  return function(i, l, o, u) {
    return r(i) === r(o) && r(l) === r(u);
  };
}
class i_ {
  constructor(t) {
    this._x0 = this._y0 = // start of current subpath
    this._x1 = this._y1 = null, this._ = "", this._append = t == null ? cp : n_(t), this._equal = t == null ? fp : r_(t);
  }
  moveTo(t, n) {
    this._append`M${this._x0 = this._x1 = +t},${this._y0 = this._y1 = +n}`;
  }
  closePath() {
    this._x1 !== null && (this._x1 = this._x0, this._y1 = this._y0, this._append`Z`);
  }
  lineTo(t, n) {
    this._append`L${this._x1 = +t},${this._y1 = +n}`;
  }
  quadraticCurveTo(t, n, r, i) {
    this._append`Q${+t},${+n},${this._x1 = +r},${this._y1 = +i}`;
  }
  bezierCurveTo(t, n, r, i, l, o) {
    this._append`C${+t},${+n},${+r},${+i},${this._x1 = +l},${this._y1 = +o}`;
  }
  arcTo(t, n, r, i, l) {
    if (t = +t, n = +n, r = +r, i = +i, l = +l, l < 0) throw new Error(`negative radius: ${l}`);
    let o = this._x1, u = this._y1, s = r - t, a = i - n, d = o - t, c = u - n, f = d * d + c * c;
    if (this._x1 === null)
      this._append`M${this._x1 = t},${this._y1 = n}`;
    else if (f > bt) if (!(Math.abs(c * s - a * d) > bt) || !l)
      this._append`L${this._x1 = t},${this._y1 = n}`;
    else {
      let p = r - o, v = i - u, g = s * s + a * a, C = p * p + v * v, m = Math.sqrt(g), h = Math.sqrt(f), y = l * Math.tan((Cr - Math.acos((g + f - C) / (2 * m * h))) / 2), x = y / h, S = y / m;
      Math.abs(x - 1) > bt && this._append`L${t + x * d},${n + x * c}`, this._append`A${l},${l},0,0,${+(c * p > d * v)},${this._x1 = t + S * s},${this._y1 = n + S * a}`;
    }
  }
  arc(t, n, r, i, l, o) {
    if (t = +t, n = +n, r = +r, o = !!o, r < 0) throw new Error(`negative radius: ${r}`);
    let u = r * Math.cos(i), s = r * Math.sin(i), a = t + u, d = n + s, c = 1 ^ o, f = o ? i - l : l - i;
    if (this._x1 === null ? this._append`M${a},${d}` : (Math.abs(this._x1 - a) > bt || Math.abs(this._y1 - d) > bt) && this._append`L${a},${d}`, !!r) {
      if (f < 0 && (f = f % Zu + Zu), f > t_)
        this._append`A${r},${r},0,1,${c},${t - u},${n - s}A${r},${r},0,1,${c},${this._x1 = a},${this._y1 = d}`;
      else if (f > bt) {
        const p = t + r * Math.cos(l), v = n + r * Math.sin(l);
        if (f >= Cr && this._equal(a, d, p, v)) {
          f /= 2;
          let g = i + f;
          this._append`A${r},${r},0,${+(f >= Cr)},${c},${t + r * Math.cos(g)},${n + r * Math.sin(g)}`;
        }
        this._append`A${r},${r},0,${+(f >= Cr)},${c},${this._x1 = p},${this._y1 = v}`;
      }
    }
  }
  rect(t, n, r, i) {
    this._append`M${this._x0 = this._x1 = +t},${this._y0 = this._y1 = +n}h${r = +r}v${+i}h${-r}Z`;
  }
  toString() {
    return this._;
  }
}
var Xc = {}, Ho = {}, Bo = 34, gr = 10, Vo = 13;
function dp(e) {
  return new Function("d", "return {" + e.map(function(t, n) {
    return JSON.stringify(t) + ": d[" + n + '] || ""';
  }).join(",") + "}");
}
function l_(e, t) {
  var n = dp(e);
  return function(r, i) {
    return t(n(r), i, e);
  };
}
function Yc(e) {
  var t = /* @__PURE__ */ Object.create(null), n = [];
  return e.forEach(function(r) {
    for (var i in r)
      i in t || n.push(t[i] = i);
  }), n;
}
function Ee(e, t) {
  var n = e + "", r = n.length;
  return r < t ? new Array(t - r + 1).join(0) + n : n;
}
function o_(e) {
  return e < 0 ? "-" + Ee(-e, 6) : e > 9999 ? "+" + Ee(e, 6) : Ee(e, 4);
}
function u_(e) {
  var t = e.getUTCHours(), n = e.getUTCMinutes(), r = e.getUTCSeconds(), i = e.getUTCMilliseconds();
  return isNaN(e) ? "Invalid Date" : o_(e.getUTCFullYear()) + "-" + Ee(e.getUTCMonth() + 1, 2) + "-" + Ee(e.getUTCDate(), 2) + (i ? "T" + Ee(t, 2) + ":" + Ee(n, 2) + ":" + Ee(r, 2) + "." + Ee(i, 3) + "Z" : r ? "T" + Ee(t, 2) + ":" + Ee(n, 2) + ":" + Ee(r, 2) + "Z" : n || t ? "T" + Ee(t, 2) + ":" + Ee(n, 2) + "Z" : "");
}
function hp(e) {
  var t = new RegExp('["' + e + `
\r]`), n = e.charCodeAt(0);
  function r(c, f) {
    var p, v, g = i(c, function(C, m) {
      if (p) return p(C, m - 1);
      v = C, p = f ? l_(C, f) : dp(C);
    });
    return g.columns = v || [], g;
  }
  function i(c, f) {
    var p = [], v = c.length, g = 0, C = 0, m, h = v <= 0, y = !1;
    c.charCodeAt(v - 1) === gr && --v, c.charCodeAt(v - 1) === Vo && --v;
    function x() {
      if (h) return Ho;
      if (y) return y = !1, Xc;
      var E, $ = g, P;
      if (c.charCodeAt($) === Bo) {
        for (; g++ < v && c.charCodeAt(g) !== Bo || c.charCodeAt(++g) === Bo; ) ;
        return (E = g) >= v ? h = !0 : (P = c.charCodeAt(g++)) === gr ? y = !0 : P === Vo && (y = !0, c.charCodeAt(g) === gr && ++g), c.slice($ + 1, E - 1).replace(/""/g, '"');
      }
      for (; g < v; ) {
        if ((P = c.charCodeAt(E = g++)) === gr) y = !0;
        else if (P === Vo)
          y = !0, c.charCodeAt(g) === gr && ++g;
        else if (P !== n) continue;
        return c.slice($, E);
      }
      return h = !0, c.slice($, v);
    }
    for (; (m = x()) !== Ho; ) {
      for (var S = []; m !== Xc && m !== Ho; ) S.push(m), m = x();
      f && (S = f(S, C++)) == null || p.push(S);
    }
    return p;
  }
  function l(c, f) {
    return c.map(function(p) {
      return f.map(function(v) {
        return d(p[v]);
      }).join(e);
    });
  }
  function o(c, f) {
    return f == null && (f = Yc(c)), [f.map(d).join(e)].concat(l(c, f)).join(`
`);
  }
  function u(c, f) {
    return f == null && (f = Yc(c)), l(c, f).join(`
`);
  }
  function s(c) {
    return c.map(a).join(`
`);
  }
  function a(c) {
    return c.map(d).join(e);
  }
  function d(c) {
    return c == null ? "" : c instanceof Date ? u_(c) : t.test(c += "") ? '"' + c.replace(/"/g, '""') + '"' : c;
  }
  return {
    parse: r,
    parseRows: i,
    format: o,
    formatBody: u,
    formatRows: s,
    formatRow: a,
    formatValue: d
  };
}
var s_ = hp(","), a_ = s_.parse;
hp("	");
function c_(e) {
  for (var t in e) {
    var n = e[t].trim(), r, i;
    if (!n) n = null;
    else if (n === "true") n = !0;
    else if (n === "false") n = !1;
    else if (n === "NaN") n = NaN;
    else if (!isNaN(r = +n)) n = r;
    else if (i = n.match(/^([-+]\d{2})?\d{4}(-\d{2}(-\d{2})?)?(T\d{2}:\d{2}(:\d{2}(\.\d{3})?)?(Z|[-+]\d{2}:\d{2})?)?$/))
      f_ && i[4] && !i[7] && (n = n.replace(/-/g, "/").replace(/T/, " ")), n = new Date(n);
    else continue;
    e[t] = n;
  }
  return e;
}
const f_ = (/* @__PURE__ */ new Date("2019-01-01T00:00")).getHours() || (/* @__PURE__ */ new Date("2019-07-01T00:00")).getHours();
function d_(e) {
  if (!e.ok) throw new Error(e.status + " " + e.statusText);
  return e.text();
}
function h_(e, t) {
  return fetch(e, t).then(d_);
}
function p_(e) {
  return function(t, n, r) {
    return arguments.length === 2 && typeof n == "function" && (r = n, n = void 0), h_(t, n).then(function(i) {
      return e(i, r);
    });
  };
}
var m_ = p_(a_);
function y_(e) {
  if (!e.ok) throw new Error(e.status + " " + e.statusText);
  if (!(e.status === 204 || e.status === 205))
    return e.json();
}
function g_(e, t) {
  return fetch(e, t).then(y_);
}
function v_(e) {
  return Math.abs(e = Math.round(e)) >= 1e21 ? e.toLocaleString("en").replace(/,/g, "") : e.toString(10);
}
function Tl(e, t) {
  if (!isFinite(e) || e === 0) return null;
  var n = (e = t ? e.toExponential(t - 1) : e.toExponential()).indexOf("e"), r = e.slice(0, n);
  return [
    r.length > 1 ? r[0] + r.slice(2) : r,
    +e.slice(n + 1)
  ];
}
function tr(e) {
  return e = Tl(Math.abs(e)), e ? e[1] : NaN;
}
function __(e, t) {
  return function(n, r) {
    for (var i = n.length, l = [], o = 0, u = e[0], s = 0; i > 0 && u > 0 && (s + u + 1 > r && (u = Math.max(1, r - s)), l.push(n.substring(i -= u, i + u)), !((s += u + 1) > r)); )
      u = e[o = (o + 1) % e.length];
    return l.reverse().join(t);
  };
}
function x_(e) {
  return function(t) {
    return t.replace(/[0-9]/g, function(n) {
      return e[+n];
    });
  };
}
var w_ = /^(?:(.)?([<>=^]))?([+\-( ])?([$#])?(0)?(\d+)?(,)?(\.\d+)?(~)?([a-z%])?$/i;
function Pl(e) {
  if (!(t = w_.exec(e))) throw new Error("invalid format: " + e);
  var t;
  return new sa({
    fill: t[1],
    align: t[2],
    sign: t[3],
    symbol: t[4],
    zero: t[5],
    width: t[6],
    comma: t[7],
    precision: t[8] && t[8].slice(1),
    trim: t[9],
    type: t[10]
  });
}
Pl.prototype = sa.prototype;
function sa(e) {
  this.fill = e.fill === void 0 ? " " : e.fill + "", this.align = e.align === void 0 ? ">" : e.align + "", this.sign = e.sign === void 0 ? "-" : e.sign + "", this.symbol = e.symbol === void 0 ? "" : e.symbol + "", this.zero = !!e.zero, this.width = e.width === void 0 ? void 0 : +e.width, this.comma = !!e.comma, this.precision = e.precision === void 0 ? void 0 : +e.precision, this.trim = !!e.trim, this.type = e.type === void 0 ? "" : e.type + "";
}
sa.prototype.toString = function() {
  return this.fill + this.align + this.sign + this.symbol + (this.zero ? "0" : "") + (this.width === void 0 ? "" : Math.max(1, this.width | 0)) + (this.comma ? "," : "") + (this.precision === void 0 ? "" : "." + Math.max(0, this.precision | 0)) + (this.trim ? "~" : "") + this.type;
};
function k_(e) {
  e: for (var t = e.length, n = 1, r = -1, i; n < t; ++n)
    switch (e[n]) {
      case ".":
        r = i = n;
        break;
      case "0":
        r === 0 && (r = n), i = n;
        break;
      default:
        if (!+e[n]) break e;
        r > 0 && (r = 0);
        break;
    }
  return r > 0 ? e.slice(0, r) + e.slice(i + 1) : e;
}
var zl;
function S_(e, t) {
  var n = Tl(e, t);
  if (!n) return zl = void 0, e.toPrecision(t);
  var r = n[0], i = n[1], l = i - (zl = Math.max(-8, Math.min(8, Math.floor(i / 3))) * 3) + 1, o = r.length;
  return l === o ? r : l > o ? r + new Array(l - o + 1).join("0") : l > 0 ? r.slice(0, l) + "." + r.slice(l) : "0." + new Array(1 - l).join("0") + Tl(e, Math.max(0, t + l - 1))[0];
}
function Kc(e, t) {
  var n = Tl(e, t);
  if (!n) return e + "";
  var r = n[0], i = n[1];
  return i < 0 ? "0." + new Array(-i).join("0") + r : r.length > i + 1 ? r.slice(0, i + 1) + "." + r.slice(i + 1) : r + new Array(i - r.length + 2).join("0");
}
var Gc = {
  "%": (e, t) => (e * 100).toFixed(t),
  b: (e) => Math.round(e).toString(2),
  c: (e) => e + "",
  d: v_,
  e: (e, t) => e.toExponential(t),
  f: (e, t) => e.toFixed(t),
  g: (e, t) => e.toPrecision(t),
  o: (e) => Math.round(e).toString(8),
  p: (e, t) => Kc(e * 100, t),
  r: Kc,
  s: S_,
  X: (e) => Math.round(e).toString(16).toUpperCase(),
  x: (e) => Math.round(e).toString(16)
};
function qc(e) {
  return e;
}
var Zc = Array.prototype.map, Jc = ["y", "z", "a", "f", "p", "n", "µ", "m", "", "k", "M", "G", "T", "P", "E", "Z", "Y"];
function E_(e) {
  var t = e.grouping === void 0 || e.thousands === void 0 ? qc : __(Zc.call(e.grouping, Number), e.thousands + ""), n = e.currency === void 0 ? "" : e.currency[0] + "", r = e.currency === void 0 ? "" : e.currency[1] + "", i = e.decimal === void 0 ? "." : e.decimal + "", l = e.numerals === void 0 ? qc : x_(Zc.call(e.numerals, String)), o = e.percent === void 0 ? "%" : e.percent + "", u = e.minus === void 0 ? "−" : e.minus + "", s = e.nan === void 0 ? "NaN" : e.nan + "";
  function a(c, f) {
    c = Pl(c);
    var p = c.fill, v = c.align, g = c.sign, C = c.symbol, m = c.zero, h = c.width, y = c.comma, x = c.precision, S = c.trim, E = c.type;
    E === "n" ? (y = !0, E = "g") : Gc[E] || (x === void 0 && (x = 12), S = !0, E = "g"), (m || p === "0" && v === "=") && (m = !0, p = "0", v = "=");
    var $ = (f && f.prefix !== void 0 ? f.prefix : "") + (C === "$" ? n : C === "#" && /[boxX]/.test(E) ? "0" + E.toLowerCase() : ""), P = (C === "$" ? r : /[%p]/.test(E) ? o : "") + (f && f.suffix !== void 0 ? f.suffix : ""), L = Gc[E], j = /[defgprs%]/.test(E);
    x = x === void 0 ? 6 : /[gprs]/.test(E) ? Math.max(1, Math.min(21, x)) : Math.max(0, Math.min(20, x));
    function N(A) {
      var X = $, I = P, q, Oe, Pe;
      if (E === "c")
        I = L(A) + I, A = "";
      else {
        A = +A;
        var z = A < 0 || 1 / A < 0;
        if (A = isNaN(A) ? s : L(Math.abs(A), x), S && (A = k_(A)), z && +A == 0 && g !== "+" && (z = !1), X = (z ? g === "(" ? g : u : g === "-" || g === "(" ? "" : g) + X, I = (E === "s" && !isNaN(A) && zl !== void 0 ? Jc[8 + zl / 3] : "") + I + (z && g === "(" ? ")" : ""), j) {
          for (q = -1, Oe = A.length; ++q < Oe; )
            if (Pe = A.charCodeAt(q), 48 > Pe || Pe > 57) {
              I = (Pe === 46 ? i + A.slice(q + 1) : A.slice(q)) + I, A = A.slice(0, q);
              break;
            }
        }
      }
      y && !m && (A = t(A, 1 / 0));
      var _ = X.length + A.length + I.length, T = _ < h ? new Array(h - _ + 1).join(p) : "";
      switch (y && m && (A = t(T + A, T.length ? h - I.length : 1 / 0), T = ""), v) {
        case "<":
          A = X + A + I + T;
          break;
        case "=":
          A = X + T + A + I;
          break;
        case "^":
          A = T.slice(0, _ = T.length >> 1) + X + A + I + T.slice(_);
          break;
        default:
          A = T + X + A + I;
          break;
      }
      return l(A);
    }
    return N.toString = function() {
      return c + "";
    }, N;
  }
  function d(c, f) {
    var p = Math.max(-8, Math.min(8, Math.floor(tr(f) / 3))) * 3, v = Math.pow(10, -p), g = a((c = Pl(c), c.type = "f", c), { suffix: Jc[8 + p / 3] });
    return function(C) {
      return g(v * C);
    };
  }
  return {
    format: a,
    formatPrefix: d
  };
}
var Pi, no, pp;
N_({
  thousands: ",",
  grouping: [3],
  currency: ["$", ""]
});
function N_(e) {
  return Pi = E_(e), no = Pi.format, pp = Pi.formatPrefix, Pi;
}
function C_(e) {
  return Math.max(0, -tr(Math.abs(e)));
}
function M_(e, t) {
  return Math.max(0, Math.max(-8, Math.min(8, Math.floor(tr(t) / 3))) * 3 - tr(Math.abs(e)));
}
function $_(e, t) {
  return e = Math.abs(e), t = Math.abs(t) - e, Math.max(0, tr(t) - tr(e)) + 1;
}
function ro(e, t) {
  switch (arguments.length) {
    case 0:
      break;
    case 1:
      this.range(e);
      break;
    default:
      this.range(t).domain(e);
      break;
  }
  return this;
}
const bc = Symbol("implicit");
function mp() {
  var e = new Fu(), t = [], n = [], r = bc;
  function i(l) {
    let o = e.get(l);
    if (o === void 0) {
      if (r !== bc) return r;
      e.set(l, o = t.push(l) - 1);
    }
    return n[o % n.length];
  }
  return i.domain = function(l) {
    if (!arguments.length) return t.slice();
    t = [], e = new Fu();
    for (const o of l)
      e.has(o) || e.set(o, t.push(o) - 1);
    return i;
  }, i.range = function(l) {
    return arguments.length ? (n = Array.from(l), i) : n.slice();
  }, i.unknown = function(l) {
    return arguments.length ? (r = l, i) : r;
  }, i.copy = function() {
    return mp(t, n).unknown(r);
  }, ro.apply(i, arguments), i;
}
function io() {
  var e = mp().unknown(void 0), t = e.domain, n = e.range, r = 0, i = 1, l, o, u = !1, s = 0, a = 0, d = 0.5;
  delete e.unknown;
  function c() {
    var f = t().length, p = i < r, v = p ? i : r, g = p ? r : i;
    l = (g - v) / Math.max(1, f - s + a * 2), u && (l = Math.floor(l)), v += (g - v - l * (f - s)) * d, o = l * (1 - s), u && (v = Math.round(v), o = Math.round(o));
    var C = Nh(f).map(function(m) {
      return v + l * m;
    });
    return n(p ? C.reverse() : C);
  }
  return e.domain = function(f) {
    return arguments.length ? (t(f), c()) : t();
  }, e.range = function(f) {
    return arguments.length ? ([r, i] = f, r = +r, i = +i, c()) : [r, i];
  }, e.rangeRound = function(f) {
    return [r, i] = f, r = +r, i = +i, u = !0, c();
  }, e.bandwidth = function() {
    return o;
  }, e.step = function() {
    return l;
  }, e.round = function(f) {
    return arguments.length ? (u = !!f, c()) : u;
  }, e.padding = function(f) {
    return arguments.length ? (s = Math.min(1, a = +f), c()) : s;
  }, e.paddingInner = function(f) {
    return arguments.length ? (s = Math.min(1, f), c()) : s;
  }, e.paddingOuter = function(f) {
    return arguments.length ? (a = +f, c()) : a;
  }, e.align = function(f) {
    return arguments.length ? (d = Math.max(0, Math.min(1, f)), c()) : d;
  }, e.copy = function() {
    return io(t(), [r, i]).round(u).paddingInner(s).paddingOuter(a).align(d);
  }, ro.apply(c(), arguments);
}
function T_(e) {
  return function() {
    return e;
  };
}
function P_(e) {
  return +e;
}
var ef = [0, 1];
function ot(e) {
  return e;
}
function Ju(e, t) {
  return (t -= e = +e) ? function(n) {
    return (n - e) / t;
  } : T_(isNaN(t) ? NaN : 0.5);
}
function z_(e, t) {
  var n;
  return e > t && (n = e, e = t, t = n), function(r) {
    return Math.max(e, Math.min(t, r));
  };
}
function A_(e, t, n) {
  var r = e[0], i = e[1], l = t[0], o = t[1];
  return i < r ? (r = Ju(i, r), l = n(o, l)) : (r = Ju(r, i), l = n(l, o)), function(u) {
    return l(r(u));
  };
}
function j_(e, t, n) {
  var r = Math.min(e.length, t.length) - 1, i = new Array(r), l = new Array(r), o = -1;
  for (e[r] < e[0] && (e = e.slice().reverse(), t = t.slice().reverse()); ++o < r; )
    i[o] = Ju(e[o], e[o + 1]), l[o] = n(t[o], t[o + 1]);
  return function(u) {
    var s = sy(e, u, 1, r) - 1;
    return l[s](i[s](u));
  };
}
function yp(e, t) {
  return t.domain(e.domain()).range(e.range()).interpolate(e.interpolate()).clamp(e.clamp()).unknown(e.unknown());
}
function gp() {
  var e = ef, t = ef, n = ea, r, i, l, o = ot, u, s, a;
  function d() {
    var f = Math.min(e.length, t.length);
    return o !== ot && (o = z_(e[0], e[f - 1])), u = f > 2 ? j_ : A_, s = a = null, c;
  }
  function c(f) {
    return f == null || isNaN(f = +f) ? l : (s || (s = u(e.map(r), t, n)))(r(o(f)));
  }
  return c.invert = function(f) {
    return o(i((a || (a = u(t, e.map(r), qe)))(f)));
  }, c.domain = function(f) {
    return arguments.length ? (e = Array.from(f, P_), d()) : e.slice();
  }, c.range = function(f) {
    return arguments.length ? (t = Array.from(f), d()) : t.slice();
  }, c.rangeRound = function(f) {
    return t = Array.from(f), n = L1, d();
  }, c.clamp = function(f) {
    return arguments.length ? (o = f ? !0 : ot, d()) : o !== ot;
  }, c.interpolate = function(f) {
    return arguments.length ? (n = f, d()) : n;
  }, c.unknown = function(f) {
    return arguments.length ? (l = f, c) : l;
  }, function(f, p) {
    return r = f, i = p, d();
  };
}
function R_() {
  return gp()(ot, ot);
}
function L_(e, t, n, r) {
  var i = _y(e, t, n), l;
  switch (r = Pl(r ?? ",f"), r.type) {
    case "s": {
      var o = Math.max(Math.abs(e), Math.abs(t));
      return r.precision == null && !isNaN(l = M_(i, o)) && (r.precision = l), pp(r, o);
    }
    case "":
    case "e":
    case "g":
    case "p":
    case "r": {
      r.precision == null && !isNaN(l = $_(i, Math.max(Math.abs(e), Math.abs(t)))) && (r.precision = l - (r.type === "e"));
      break;
    }
    case "f":
    case "%": {
      r.precision == null && !isNaN(l = C_(i)) && (r.precision = l - (r.type === "%") * 2);
      break;
    }
  }
  return no(r);
}
function vp(e) {
  var t = e.domain;
  return e.ticks = function(n) {
    var r = t();
    return vy(r[0], r[r.length - 1], n ?? 10);
  }, e.tickFormat = function(n, r) {
    var i = t();
    return L_(i[0], i[i.length - 1], n ?? 10, r);
  }, e.nice = function(n) {
    n == null && (n = 10);
    var r = t(), i = 0, l = r.length - 1, o = r[i], u = r[l], s, a, d = 10;
    for (u < o && (a = o, o = u, u = a, a = i, i = l, l = a); d-- > 0; ) {
      if (a = Du(o, u, n), a === s)
        return r[i] = o, r[l] = u, t(r);
      if (a > 0)
        o = Math.floor(o / a) * a, u = Math.ceil(u / a) * a;
      else if (a < 0)
        o = Math.ceil(o * a) / a, u = Math.floor(u * a) / a;
      else
        break;
      s = a;
    }
    return e;
  }, e;
}
function wt() {
  var e = R_();
  return e.copy = function() {
    return yp(e, wt());
  }, ro.apply(e, arguments), vp(e);
}
function tf(e) {
  return function(t) {
    return t < 0 ? -Math.pow(-t, e) : Math.pow(t, e);
  };
}
function I_(e) {
  return e < 0 ? -Math.sqrt(-e) : Math.sqrt(e);
}
function F_(e) {
  return e < 0 ? -e * e : e * e;
}
function O_(e) {
  var t = e(ot, ot), n = 1;
  function r() {
    return n === 1 ? e(ot, ot) : n === 0.5 ? e(I_, F_) : e(tf(n), tf(1 / n));
  }
  return t.exponent = function(i) {
    return arguments.length ? (n = +i, r()) : n;
  }, vp(t);
}
function _p() {
  var e = O_(gp());
  return e.copy = function() {
    return yp(e, _p()).exponent(e.exponent());
  }, ro.apply(e, arguments), e;
}
function D_() {
  return _p.apply(null, arguments).exponent(0.5);
}
function kn(e) {
  return function() {
    return e;
  };
}
const nf = 1e-12;
function U_(e) {
  let t = 3;
  return e.digits = function(n) {
    if (!arguments.length) return t;
    if (n == null)
      t = null;
    else {
      const r = Math.floor(n);
      if (!(r >= 0)) throw new RangeError(`invalid digits: ${n}`);
      t = r;
    }
    return e;
  }, () => new i_(t);
}
function H_(e) {
  return typeof e == "object" && "length" in e ? e : Array.from(e);
}
function xp(e) {
  this._context = e;
}
xp.prototype = {
  areaStart: function() {
    this._line = 0;
  },
  areaEnd: function() {
    this._line = NaN;
  },
  lineStart: function() {
    this._point = 0;
  },
  lineEnd: function() {
    (this._line || this._line !== 0 && this._point === 1) && this._context.closePath(), this._line = 1 - this._line;
  },
  point: function(e, t) {
    switch (e = +e, t = +t, this._point) {
      case 0:
        this._point = 1, this._line ? this._context.lineTo(e, t) : this._context.moveTo(e, t);
        break;
      case 1:
        this._point = 2;
      default:
        this._context.lineTo(e, t);
        break;
    }
  }
};
function wp(e) {
  return new xp(e);
}
function B_(e) {
  return e[0];
}
function V_(e) {
  return e[1];
}
function W_(e, t) {
  var n = kn(!0), r = null, i = wp, l = null, o = U_(u);
  e = typeof e == "function" ? e : e === void 0 ? B_ : kn(e), t = typeof t == "function" ? t : t === void 0 ? V_ : kn(t);
  function u(s) {
    var a, d = (s = H_(s)).length, c, f = !1, p;
    for (r == null && (l = i(p = o())), a = 0; a <= d; ++a)
      !(a < d && n(c = s[a], a, s)) === f && ((f = !f) ? l.lineStart() : l.lineEnd()), f && l.point(+e(c, a, s), +t(c, a, s));
    if (p) return l = null, p + "" || null;
  }
  return u.x = function(s) {
    return arguments.length ? (e = typeof s == "function" ? s : kn(+s), u) : e;
  }, u.y = function(s) {
    return arguments.length ? (t = typeof s == "function" ? s : kn(+s), u) : t;
  }, u.defined = function(s) {
    return arguments.length ? (n = typeof s == "function" ? s : kn(!!s), u) : n;
  }, u.curve = function(s) {
    return arguments.length ? (i = s, r != null && (l = i(r)), u) : i;
  }, u.context = function(s) {
    return arguments.length ? (s == null ? r = l = null : l = i(r = s), u) : r;
  }, u;
}
function Al() {
}
function rf(e, t, n) {
  e._context.bezierCurveTo(
    (2 * e._x0 + e._x1) / 3,
    (2 * e._y0 + e._y1) / 3,
    (e._x0 + 2 * e._x1) / 3,
    (e._y0 + 2 * e._y1) / 3,
    (e._x0 + 4 * e._x1 + t) / 6,
    (e._y0 + 4 * e._y1 + n) / 6
  );
}
function aa(e) {
  this._context = e;
}
aa.prototype = {
  areaStart: function() {
    this._line = 0;
  },
  areaEnd: function() {
    this._line = NaN;
  },
  lineStart: function() {
    this._x0 = this._x1 = this._y0 = this._y1 = NaN, this._point = 0;
  },
  lineEnd: function() {
    switch (this._point) {
      case 3:
        rf(this, this._x1, this._y1);
      case 2:
        this._context.lineTo(this._x1, this._y1);
        break;
    }
    (this._line || this._line !== 0 && this._point === 1) && this._context.closePath(), this._line = 1 - this._line;
  },
  point: function(e, t) {
    switch (e = +e, t = +t, this._point) {
      case 0:
        this._point = 1, this._line ? this._context.lineTo(e, t) : this._context.moveTo(e, t);
        break;
      case 1:
        this._point = 2;
        break;
      case 2:
        this._point = 3, this._context.lineTo((5 * this._x0 + this._x1) / 6, (5 * this._y0 + this._y1) / 6);
      default:
        rf(this, e, t);
        break;
    }
    this._x0 = this._x1, this._x1 = e, this._y0 = this._y1, this._y1 = t;
  }
};
function kp(e, t) {
  this._basis = new aa(e), this._beta = t;
}
kp.prototype = {
  lineStart: function() {
    this._x = [], this._y = [], this._basis.lineStart();
  },
  lineEnd: function() {
    var e = this._x, t = this._y, n = e.length - 1;
    if (n > 0)
      for (var r = e[0], i = t[0], l = e[n] - r, o = t[n] - i, u = -1, s; ++u <= n; )
        s = u / n, this._basis.point(
          this._beta * e[u] + (1 - this._beta) * (r + s * l),
          this._beta * t[u] + (1 - this._beta) * (i + s * o)
        );
    this._x = this._y = null, this._basis.lineEnd();
  },
  point: function(e, t) {
    this._x.push(+e), this._y.push(+t);
  }
};
(function e(t) {
  function n(r) {
    return t === 1 ? new aa(r) : new kp(r, t);
  }
  return n.beta = function(r) {
    return e(+r);
  }, n;
})(0.85);
function jl(e, t, n) {
  e._context.bezierCurveTo(
    e._x1 + e._k * (e._x2 - e._x0),
    e._y1 + e._k * (e._y2 - e._y0),
    e._x2 + e._k * (e._x1 - t),
    e._y2 + e._k * (e._y1 - n),
    e._x2,
    e._y2
  );
}
function ca(e, t) {
  this._context = e, this._k = (1 - t) / 6;
}
ca.prototype = {
  areaStart: function() {
    this._line = 0;
  },
  areaEnd: function() {
    this._line = NaN;
  },
  lineStart: function() {
    this._x0 = this._x1 = this._x2 = this._y0 = this._y1 = this._y2 = NaN, this._point = 0;
  },
  lineEnd: function() {
    switch (this._point) {
      case 2:
        this._context.lineTo(this._x2, this._y2);
        break;
      case 3:
        jl(this, this._x1, this._y1);
        break;
    }
    (this._line || this._line !== 0 && this._point === 1) && this._context.closePath(), this._line = 1 - this._line;
  },
  point: function(e, t) {
    switch (e = +e, t = +t, this._point) {
      case 0:
        this._point = 1, this._line ? this._context.lineTo(e, t) : this._context.moveTo(e, t);
        break;
      case 1:
        this._point = 2, this._x1 = e, this._y1 = t;
        break;
      case 2:
        this._point = 3;
      default:
        jl(this, e, t);
        break;
    }
    this._x0 = this._x1, this._x1 = this._x2, this._x2 = e, this._y0 = this._y1, this._y1 = this._y2, this._y2 = t;
  }
};
(function e(t) {
  function n(r) {
    return new ca(r, t);
  }
  return n.tension = function(r) {
    return e(+r);
  }, n;
})(0);
function fa(e, t) {
  this._context = e, this._k = (1 - t) / 6;
}
fa.prototype = {
  areaStart: Al,
  areaEnd: Al,
  lineStart: function() {
    this._x0 = this._x1 = this._x2 = this._x3 = this._x4 = this._x5 = this._y0 = this._y1 = this._y2 = this._y3 = this._y4 = this._y5 = NaN, this._point = 0;
  },
  lineEnd: function() {
    switch (this._point) {
      case 1: {
        this._context.moveTo(this._x3, this._y3), this._context.closePath();
        break;
      }
      case 2: {
        this._context.lineTo(this._x3, this._y3), this._context.closePath();
        break;
      }
      case 3: {
        this.point(this._x3, this._y3), this.point(this._x4, this._y4), this.point(this._x5, this._y5);
        break;
      }
    }
  },
  point: function(e, t) {
    switch (e = +e, t = +t, this._point) {
      case 0:
        this._point = 1, this._x3 = e, this._y3 = t;
        break;
      case 1:
        this._point = 2, this._context.moveTo(this._x4 = e, this._y4 = t);
        break;
      case 2:
        this._point = 3, this._x5 = e, this._y5 = t;
        break;
      default:
        jl(this, e, t);
        break;
    }
    this._x0 = this._x1, this._x1 = this._x2, this._x2 = e, this._y0 = this._y1, this._y1 = this._y2, this._y2 = t;
  }
};
(function e(t) {
  function n(r) {
    return new fa(r, t);
  }
  return n.tension = function(r) {
    return e(+r);
  }, n;
})(0);
function da(e, t) {
  this._context = e, this._k = (1 - t) / 6;
}
da.prototype = {
  areaStart: function() {
    this._line = 0;
  },
  areaEnd: function() {
    this._line = NaN;
  },
  lineStart: function() {
    this._x0 = this._x1 = this._x2 = this._y0 = this._y1 = this._y2 = NaN, this._point = 0;
  },
  lineEnd: function() {
    (this._line || this._line !== 0 && this._point === 3) && this._context.closePath(), this._line = 1 - this._line;
  },
  point: function(e, t) {
    switch (e = +e, t = +t, this._point) {
      case 0:
        this._point = 1;
        break;
      case 1:
        this._point = 2;
        break;
      case 2:
        this._point = 3, this._line ? this._context.lineTo(this._x2, this._y2) : this._context.moveTo(this._x2, this._y2);
        break;
      case 3:
        this._point = 4;
      default:
        jl(this, e, t);
        break;
    }
    this._x0 = this._x1, this._x1 = this._x2, this._x2 = e, this._y0 = this._y1, this._y1 = this._y2, this._y2 = t;
  }
};
(function e(t) {
  function n(r) {
    return new da(r, t);
  }
  return n.tension = function(r) {
    return e(+r);
  }, n;
})(0);
function ha(e, t, n) {
  var r = e._x1, i = e._y1, l = e._x2, o = e._y2;
  if (e._l01_a > nf) {
    var u = 2 * e._l01_2a + 3 * e._l01_a * e._l12_a + e._l12_2a, s = 3 * e._l01_a * (e._l01_a + e._l12_a);
    r = (r * u - e._x0 * e._l12_2a + e._x2 * e._l01_2a) / s, i = (i * u - e._y0 * e._l12_2a + e._y2 * e._l01_2a) / s;
  }
  if (e._l23_a > nf) {
    var a = 2 * e._l23_2a + 3 * e._l23_a * e._l12_a + e._l12_2a, d = 3 * e._l23_a * (e._l23_a + e._l12_a);
    l = (l * a + e._x1 * e._l23_2a - t * e._l12_2a) / d, o = (o * a + e._y1 * e._l23_2a - n * e._l12_2a) / d;
  }
  e._context.bezierCurveTo(r, i, l, o, e._x2, e._y2);
}
function Sp(e, t) {
  this._context = e, this._alpha = t;
}
Sp.prototype = {
  areaStart: function() {
    this._line = 0;
  },
  areaEnd: function() {
    this._line = NaN;
  },
  lineStart: function() {
    this._x0 = this._x1 = this._x2 = this._y0 = this._y1 = this._y2 = NaN, this._l01_a = this._l12_a = this._l23_a = this._l01_2a = this._l12_2a = this._l23_2a = this._point = 0;
  },
  lineEnd: function() {
    switch (this._point) {
      case 2:
        this._context.lineTo(this._x2, this._y2);
        break;
      case 3:
        this.point(this._x2, this._y2);
        break;
    }
    (this._line || this._line !== 0 && this._point === 1) && this._context.closePath(), this._line = 1 - this._line;
  },
  point: function(e, t) {
    if (e = +e, t = +t, this._point) {
      var n = this._x2 - e, r = this._y2 - t;
      this._l23_a = Math.sqrt(this._l23_2a = Math.pow(n * n + r * r, this._alpha));
    }
    switch (this._point) {
      case 0:
        this._point = 1, this._line ? this._context.lineTo(e, t) : this._context.moveTo(e, t);
        break;
      case 1:
        this._point = 2;
        break;
      case 2:
        this._point = 3;
      default:
        ha(this, e, t);
        break;
    }
    this._l01_a = this._l12_a, this._l12_a = this._l23_a, this._l01_2a = this._l12_2a, this._l12_2a = this._l23_2a, this._x0 = this._x1, this._x1 = this._x2, this._x2 = e, this._y0 = this._y1, this._y1 = this._y2, this._y2 = t;
  }
};
(function e(t) {
  function n(r) {
    return t ? new Sp(r, t) : new ca(r, 0);
  }
  return n.alpha = function(r) {
    return e(+r);
  }, n;
})(0.5);
function Ep(e, t) {
  this._context = e, this._alpha = t;
}
Ep.prototype = {
  areaStart: Al,
  areaEnd: Al,
  lineStart: function() {
    this._x0 = this._x1 = this._x2 = this._x3 = this._x4 = this._x5 = this._y0 = this._y1 = this._y2 = this._y3 = this._y4 = this._y5 = NaN, this._l01_a = this._l12_a = this._l23_a = this._l01_2a = this._l12_2a = this._l23_2a = this._point = 0;
  },
  lineEnd: function() {
    switch (this._point) {
      case 1: {
        this._context.moveTo(this._x3, this._y3), this._context.closePath();
        break;
      }
      case 2: {
        this._context.lineTo(this._x3, this._y3), this._context.closePath();
        break;
      }
      case 3: {
        this.point(this._x3, this._y3), this.point(this._x4, this._y4), this.point(this._x5, this._y5);
        break;
      }
    }
  },
  point: function(e, t) {
    if (e = +e, t = +t, this._point) {
      var n = this._x2 - e, r = this._y2 - t;
      this._l23_a = Math.sqrt(this._l23_2a = Math.pow(n * n + r * r, this._alpha));
    }
    switch (this._point) {
      case 0:
        this._point = 1, this._x3 = e, this._y3 = t;
        break;
      case 1:
        this._point = 2, this._context.moveTo(this._x4 = e, this._y4 = t);
        break;
      case 2:
        this._point = 3, this._x5 = e, this._y5 = t;
        break;
      default:
        ha(this, e, t);
        break;
    }
    this._l01_a = this._l12_a, this._l12_a = this._l23_a, this._l01_2a = this._l12_2a, this._l12_2a = this._l23_2a, this._x0 = this._x1, this._x1 = this._x2, this._x2 = e, this._y0 = this._y1, this._y1 = this._y2, this._y2 = t;
  }
};
(function e(t) {
  function n(r) {
    return t ? new Ep(r, t) : new fa(r, 0);
  }
  return n.alpha = function(r) {
    return e(+r);
  }, n;
})(0.5);
function Np(e, t) {
  this._context = e, this._alpha = t;
}
Np.prototype = {
  areaStart: function() {
    this._line = 0;
  },
  areaEnd: function() {
    this._line = NaN;
  },
  lineStart: function() {
    this._x0 = this._x1 = this._x2 = this._y0 = this._y1 = this._y2 = NaN, this._l01_a = this._l12_a = this._l23_a = this._l01_2a = this._l12_2a = this._l23_2a = this._point = 0;
  },
  lineEnd: function() {
    (this._line || this._line !== 0 && this._point === 3) && this._context.closePath(), this._line = 1 - this._line;
  },
  point: function(e, t) {
    if (e = +e, t = +t, this._point) {
      var n = this._x2 - e, r = this._y2 - t;
      this._l23_a = Math.sqrt(this._l23_2a = Math.pow(n * n + r * r, this._alpha));
    }
    switch (this._point) {
      case 0:
        this._point = 1;
        break;
      case 1:
        this._point = 2;
        break;
      case 2:
        this._point = 3, this._line ? this._context.lineTo(this._x2, this._y2) : this._context.moveTo(this._x2, this._y2);
        break;
      case 3:
        this._point = 4;
      default:
        ha(this, e, t);
        break;
    }
    this._l01_a = this._l12_a, this._l12_a = this._l23_a, this._l01_2a = this._l12_2a, this._l12_2a = this._l23_2a, this._x0 = this._x1, this._x1 = this._x2, this._x2 = e, this._y0 = this._y1, this._y1 = this._y2, this._y2 = t;
  }
};
(function e(t) {
  function n(r) {
    return t ? new Np(r, t) : new da(r, 0);
  }
  return n.alpha = function(r) {
    return e(+r);
  }, n;
})(0.5);
function lf(e) {
  return e < 0 ? -1 : 1;
}
function of(e, t, n) {
  var r = e._x1 - e._x0, i = t - e._x1, l = (e._y1 - e._y0) / (r || i < 0 && -0), o = (n - e._y1) / (i || r < 0 && -0), u = (l * i + o * r) / (r + i);
  return (lf(l) + lf(o)) * Math.min(Math.abs(l), Math.abs(o), 0.5 * Math.abs(u)) || 0;
}
function uf(e, t) {
  var n = e._x1 - e._x0;
  return n ? (3 * (e._y1 - e._y0) / n - t) / 2 : t;
}
function Wo(e, t, n) {
  var r = e._x0, i = e._y0, l = e._x1, o = e._y1, u = (l - r) / 3;
  e._context.bezierCurveTo(r + u, i + u * t, l - u, o - u * n, l, o);
}
function Rl(e) {
  this._context = e;
}
Rl.prototype = {
  areaStart: function() {
    this._line = 0;
  },
  areaEnd: function() {
    this._line = NaN;
  },
  lineStart: function() {
    this._x0 = this._x1 = this._y0 = this._y1 = this._t0 = NaN, this._point = 0;
  },
  lineEnd: function() {
    switch (this._point) {
      case 2:
        this._context.lineTo(this._x1, this._y1);
        break;
      case 3:
        Wo(this, this._t0, uf(this, this._t0));
        break;
    }
    (this._line || this._line !== 0 && this._point === 1) && this._context.closePath(), this._line = 1 - this._line;
  },
  point: function(e, t) {
    var n = NaN;
    if (e = +e, t = +t, !(e === this._x1 && t === this._y1)) {
      switch (this._point) {
        case 0:
          this._point = 1, this._line ? this._context.lineTo(e, t) : this._context.moveTo(e, t);
          break;
        case 1:
          this._point = 2;
          break;
        case 2:
          this._point = 3, Wo(this, uf(this, n = of(this, e, t)), n);
          break;
        default:
          Wo(this, this._t0, n = of(this, e, t));
          break;
      }
      this._x0 = this._x1, this._x1 = e, this._y0 = this._y1, this._y1 = t, this._t0 = n;
    }
  }
};
Object.create(Rl.prototype).point = function(e, t) {
  Rl.prototype.point.call(this, t, e);
};
function Q_(e) {
  return new Rl(e);
}
const F = {
  bg: "#05130e",
  text: "#e9f0ec",
  soft: "#a9bbb3",
  dim: "#6f857b",
  line: "rgba(255,255,255,.09)",
  green: "#34c38f",
  mint: "#cfe9dd",
  sand: "#d8b44a",
  orange: "#f29a4b",
  grey: "#4f655b"
}, ie = (e, t = 0) => e == null || Number.isNaN(e) ? "–" : e.toLocaleString("en-US", { minimumFractionDigits: t, maximumFractionDigits: t }), yt = (e) => `${Math.round(e * 100)}%`, bu = (e) => e.replace("United Arab Emirates", "UAE"), zi = (e) => ["", "1st", "2nd", "3rd"][e] ?? `${e}th`, X_ = typeof matchMedia < "u" && matchMedia("(prefers-reduced-motion: reduce)").matches, oe = (e) => X_ ? 0 : e;
function lo(e) {
  const [t, n] = W.useState({ w: 0, h: 0 });
  return W.useEffect(() => {
    if (!e.current) return;
    const r = new ResizeObserver(([i]) => {
      const { width: l, height: o } = i.contentRect;
      n((u) => Math.abs(u.w - l) < 1 && Math.abs(u.h - o) < 1 ? u : { w: Math.round(l), h: Math.round(o) });
    });
    return r.observe(e.current), () => r.disconnect();
  }, [e]), t;
}
function Y_(e, t, n = -1 / 0, r = 1 / 0) {
  const i = [...e].sort((o, u) => o.y - u.y);
  for (let o = 1; o < i.length; o++) i[o].y - i[o - 1].y < t && (i[o].y = i[o - 1].y + t);
  const l = i.length ? i.at(-1).y - r : 0;
  if (l > 0) {
    i.forEach((o) => o.y -= l);
    for (let o = i.length - 2; o >= 0; o--) i[o + 1].y - i[o].y < t && (i[o].y = i[o + 1].y - t);
  }
  if (i.length && i[0].y < n) {
    const o = n - i[0].y;
    i.forEach((u) => u.y += o);
  }
  return i;
}
function oo() {
  const e = W.useRef(null), t = W.useRef({
    show(n, r) {
      const i = e.current;
      if (!i) return;
      const l = i.parentElement.getBoundingClientRect();
      i.innerHTML = n, i.style.opacity = 1;
      const o = r.clientX - l.left, u = r.clientY - l.top, s = i.offsetWidth, a = o + s + 24 > l.width;
      i.style.transform = `translate(${a ? o - s - 16 : o + 16}px, ${Math.max(0, u - 20)}px)`;
    },
    hide() {
      e.current && (e.current.style.opacity = 0);
    }
  });
  return [e, t.current];
}
const V = (e, t) => e.selectAll(`g.${t}`).data([0]).join("g").attr("class", t);
function nr(e) {
  return e.selectAll(".domain").attr("stroke", F.line), e.selectAll(".tick line").attr("stroke", F.line), e.selectAll(".tick text").attr("fill", F.dim).style("font-family", "IBM Plex Mono, monospace").style("font-size", "11px"), e;
}
function Cp(e) {
  const t = e.le.filter((l) => l.source === "who_gho" && l.sex === "both" && e.site.gcc.includes(l.iso3) && l.year >= 2e3 && l.value != null), n = Sh(t.filter((l) => l.iso3 === "SAU"), (l) => l.year), r = py(t.filter((l) => l.year <= n), (l) => l.iso3).map(([l, o]) => (o.sort((u, s) => u.year - s.year), { iso: l, name: bu(o[0].country), pts: o, v0: o[0].value, v1: o.at(-1).value })).filter((l) => l.pts[0].year === 2e3 && l.pts.at(-1).year === n), i = (l) => [...r].sort((o, u) => u[l] - o[l]).findIndex((o) => o.iso === "SAU") + 1;
  return { series: r, end: n, r0: i("v0"), r1: i("v1"), n: r.length, sau: r.find((l) => l.iso === "SAU") };
}
function K_({ D: e, step: t }) {
  const n = W.useRef(null), r = W.useRef(null), { w: i, h: l } = lo(n), [o, u] = oo(), s = W.useMemo(() => Cp(e), [e]), a = W.useRef(!1);
  return W.useEffect(() => {
    if (!i || !l) return;
    const { series: d, end: c } = s, f = i < 560, p = { t: 40, r: f ? 100 : 150, b: 36, l: f ? 100 : 120 }, v = t >= 2, g = wt([2e3, c], [p.l, i - p.r]), C = d.flatMap((k) => k.pts.map((U) => U.value)), m = wt(ay(C), [l - p.b, p.t]).nice(), h = rn(r.current).attr("viewBox", `0 0 ${i} ${l}`), y = h.transition().duration(oe(1100)).ease(ni), x = V(h, "gy").attr("transform", `translate(${p.l - 14},0)`);
    x.transition(y).call(Bu(m).ticks(6).tickSize(-(i - p.l - p.r + 28)).tickFormat((k) => `${k}`)).call(nr), x.style("opacity", v ? 0 : 1).style("transition", "opacity .8s");
    const S = V(h, "gx").attr("transform", `translate(0,${l - p.b + 14})`);
    S.transition(y).call(Hu(g).tickValues(v ? [2e3, c] : g.ticks(f ? 4 : 8)).tickFormat(no("d")).tickSize(0)).call(nr), S.select(".domain").remove();
    const E = (k) => g(k.year), $ = (k, U) => m(v ? k.v0 + (k.v1 - k.v0) * (U.year - 2e3) / (c - 2e3) : U.value), P = (k) => W_((U) => E(U), (U) => $(k, U)).curve(v ? wp : Q_)(k.pts), L = (k) => k.iso === "SAU", j = (k) => L(k) ? 1 : t === 0 ? 0 : t === 3 ? 0.35 : 0.9, N = V(h, "lines").selectAll("path").data(d, (k) => k.iso).join("path").attr("fill", "none").attr("stroke-linecap", "round").attr("stroke", (k) => L(k) ? F.green : F.grey).attr("stroke-width", (k) => L(k) ? 4 : 1.8).style("filter", (k) => L(k) ? "drop-shadow(0 0 8px rgba(52,195,143,.6))" : null);
    if (N.sort((k, U) => L(k) - L(U)), a.current)
      N.transition(y).attr("d", P).style("opacity", j);
    else {
      N.attr("d", P).style("opacity", j);
      const k = N.filter(L).node(), U = k.getTotalLength();
      rn(k).attr("stroke-dasharray", `${U} ${U}`).attr("stroke-dashoffset", U).transition().duration(oe(2200)).ease(ni).attr("stroke-dashoffset", 0).on("end", function() {
        rn(this).attr("stroke-dasharray", null);
      }), a.current = !0;
    }
    const A = d.flatMap((k) => [{ s: k, at: "0", p: k.pts[0] }, { s: k, at: "1", p: k.pts.at(-1) }]);
    V(h, "dots").selectAll("circle").data(A, (k) => k.s.iso + k.at).join("circle").attr("fill", (k) => L(k.s) ? F.green : "#8aa198").attr("stroke", F.bg).attr("stroke-width", 2).transition(y).attr("cx", (k) => E(k.p)).attr("cy", (k) => $(k.s, k.p)).attr("r", (k) => k.at === "1" || v ? L(k.s) ? 6.5 : 4.5 : 0).style("opacity", (k) => j(k.s));
    const X = (k, U) => Y_(d.filter((De) => j(De) > 0).map((De) => ({ s: De, y: m(De[U]) })), 17, p.t - 10, l - p.b + 6), I = X("1", "v1"), q = v ? X("0", "v0") : [];
    V(h, "lab-r").selectAll("text").data(I, (k) => k.s.iso).join(
      (k) => k.append("text").attr("x", i - p.r + 12).attr("y", (U) => U.y).style("opacity", 0)
    ).attr("dy", "0.35em").attr("fill", (k) => L(k.s) ? F.green : F.soft).attr("font-weight", (k) => L(k.s) ? 700 : 500).style("font-size", f ? "11px" : "13px").text((k) => `${ie(k.s.v1, 1)} ${k.s.name}`).transition(y).attr("x", i - p.r + 12).attr("y", (k) => k.y).style("opacity", (k) => j(k.s)), V(h, "lab-l").selectAll("text").data(q, (k) => k.s.iso).join(
      (k) => k.append("text").attr("x", p.l - 12).attr("y", (U) => m(U.s.v0)).style("opacity", 0),
      (k) => k,
      (k) => k.transition(y).style("opacity", 0).remove()
    ).attr("dy", "0.35em").attr("text-anchor", "end").attr("fill", (k) => L(k.s) ? F.green : F.soft).attr("font-weight", (k) => L(k.s) ? 700 : 500).style("font-size", f ? "11px" : "13px").text((k) => `${k.s.name} ${ie(k.s.v0, 1)}`).transition(y).attr("x", p.l - 12).attr("y", (k) => k.y).style("opacity", (k) => j(k.s));
    const { r0: z, r1: _, n: T, sau: D } = s, re = t === 3 ? [{ x: g(2e3), y: m(D.v0), t: `${["", "1st", "2nd", "3rd"][z] ?? z + "th"} of ${T}` }, { x: g(c), y: m(D.v1), t: _ === T ? `last of ${T}` : `${_}th of ${T}` }] : [], $t = V(h, "badges").selectAll("g").data(re, (k, U) => U).join((k) => {
      const U = k.append("g").style("opacity", 0);
      return U.append("rect").attr("rx", 11).attr("height", 22).attr("fill", F.sand), U.append("text").attr("fill", "#13251d").attr("font-weight", 700).style("font-family", "IBM Plex Mono, monospace").style("font-size", "11px").attr("dy", 15), U;
    }, (k) => k, (k) => k.transition().duration(oe(300)).style("opacity", 0).remove());
    $t.select("text").text((k) => k.t).attr("x", 10), $t.each(function() {
      const k = this.querySelector("text").getComputedTextLength();
      rn(this).select("rect").attr("width", k + 20);
    }), $t.attr("transform", (k) => `translate(${k.x - 40},${k.y - 40})`).transition().delay(oe(900)).duration(oe(500)).style("opacity", 1);
    const xn = V(h, "hover").selectAll("line").data([0]).join("line").attr("stroke", F.sand).attr("stroke-dasharray", "3 3").attr("y1", p.t).attr("y2", l - p.b).style("opacity", 0);
    h.on("pointermove", (k) => {
      const [U] = $c(k), De = Math.round(g.invert(U));
      if (De < 2e3 || De > c) return u.hide();
      if (v) {
        const [, Se] = $c(k), nt = Ch(d.filter((ur) => j(ur) > 0), (ur) => Math.abs($(ur, { year: De }) - Se));
        u.show(`<b>${nt.name}</b><br>2000 · ${ie(nt.v0, 1)} yrs<br>${c} · ${ie(nt.v1, 1)} yrs<br><span class="up">+${ie(nt.v1 - nt.v0, 1)} years</span>`, k);
        return;
      }
      xn.attr("x1", g(De)).attr("x2", g(De)).style("opacity", 1);
      const zp = d.filter((Se) => j(Se) > 0).map((Se) => {
        var nt;
        return { s: Se, v: (nt = Se.pts.find((ur) => ur.year === De)) == null ? void 0 : nt.value };
      }).filter((Se) => Se.v != null).sort((Se, nt) => nt.v - Se.v);
      u.show(`<div class="k">${De}</div>${zp.map((Se) => `<div class="${L(Se.s) ? "me" : ""}"><span>${Se.s.name}</span><b>${ie(Se.v, 1)}</b></div>`).join("")}`, k);
    }).on("pointerleave", () => {
      u.hide(), xn.style("opacity", 0);
    });
  }, [i, l, t, s]), /* @__PURE__ */ w.jsxs("div", { className: "st-chart", ref: n, children: [
    /* @__PURE__ */ w.jsx("svg", { ref: r, role: "img", "aria-label": "GCC life expectancy, 2000 to latest year" }),
    /* @__PURE__ */ w.jsx("div", { className: "st-tip", ref: o })
  ] });
}
const G_ = "#0b7a55", q_ = "#0e3b2e", Z_ = "#d8b44a", J_ = [
  { key: "moh", label: "Ministry of Health", color: G_ },
  { key: "other_gov", label: "Other government", color: Z_ },
  { key: "private", label: "Private", color: q_ }
], b_ = (e) => e.reduce((t, n) => n > t ? n : t, -1 / 0), Gi = { 2017: "Aug", 2018: "Aug", 2019: "Aug", 2020: "Jul", 2021: "Jul", 2022: "Jul", 2023: "Jun", 2024: "Jun", 2025: "Jun", 2026: "May" };
function ex(e) {
  const t = e.odp.filter((i) => i.theme === "hajj" && i.geography_level === "national");
  return { heat: [...new Set(t.map((i) => i.year))].sort().map((i) => {
    var l;
    return {
      year: i,
      value: ((l = t.find((o) => o.indicator_id === "hajj_heat_exhaustion_cases" && o.year === i)) == null ? void 0 : l.value) ?? null,
      month: Gi[i],
      restricted: i === 2020 || i === 2021
    };
  }).filter((i) => i.value != null) };
}
function tx(e) {
  const t = e.odp.filter((u) => u.indicator_id === "live_births"), n = e.odp.filter((u) => u.indicator_id === "live_births_caesarean"), r = b_(n.map((u) => u.year)), i = (u, s) => {
    var c, f;
    const a = (c = t.find((p) => p.year === r && p.region_en === u && p.sector === s)) == null ? void 0 : c.value, d = (f = n.find((p) => p.year === r && p.region_en === u && p.sector === s)) == null ? void 0 : f.value;
    return a && d != null ? d / a : null;
  }, o = [...new Set(t.filter((u) => u.geography_level === "region" && u.year === r).map((u) => u.region_en))].map((u) => ({ region: u, total: i(u, "total"), moh: i(u, "moh"), private: i(u, "private") })).filter((u) => u.total != null).sort((u, s) => s.total - u.total);
  return { year: r, rows: o, nat: { total: i("Saudi Arabia", "total"), moh: i("Saudi Arabia", "moh"), private: i("Saudi Arabia", "private") } };
}
function nx(e, t, n) {
  const r = n + Math.ceil(29.5 * (t - 1)) + (e - 1) * 354 + Math.floor((3 + 11 * e) / 30) + 19484395e-1 - 1;
  return new Date((r - 24405875e-1) * 864e5);
}
function rx(e = 1990, t = 2060) {
  const n = [];
  for (let r = 1405; r <= 1490; r++) {
    const i = nx(r, 12, 9), l = i.getUTCFullYear();
    if (l < e || l > t) continue;
    const o = Math.floor((i - Date.UTC(l, 0, 1)) / 864e5);
    n.push({ year: l, doy: o, date: i, month: i.getUTCMonth() });
  }
  return n;
}
function ix(e) {
  const t = e.site.indicators.under5_mortality.primary, n = e.u5.filter((i) => i.source === t && i.sex === "both" && e.site.gcc.includes(i.iso3) && i.year >= 2e3), r = [...new Set(n.map((i) => i.year))].sort();
  return { rows: n, years: r };
}
J_.map((e) => [e.label, e.color]);
function Mp(e) {
  const { heat: t } = ex(e), n = rx(1990, 2060), r = (/* @__PURE__ */ new Date()).getUTCFullYear(), i = (a) => a.month >= 5 && a.month <= 7, l = n.filter((a) => a.year <= r && i(a)).at(-1), o = n.find((a) => a.year > r && i(a)), u = Eh(t, (a) => a.value), s = t.filter((a) => !a.restricted && a.year < 2023).at(-1);
  return { heat: t, dates: n, now: r, lastSummer: l, nextSummer: o, peak: u, pre: s };
}
const $p = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"], vr = $p.map((e, t) => Math.floor((Date.UTC(2001, t, 1) - Date.UTC(2001, 0, 1)) / 864e5));
function lx({ D: e, step: t }) {
  const n = W.useRef(null), r = W.useRef(null), { w: i, h: l } = lo(n), [o, u] = oo(), s = W.useMemo(() => Mp(e), [e]);
  return W.useEffect(() => {
    if (!i || !l) return;
    const { heat: a, dates: d, now: c, nextSummer: f, peak: p } = s, v = i < 560, g = { t: 40, r: 20, b: 52, l: v ? 42 : 56 }, C = t >= 2, m = rn(r.current).attr("viewBox", `0 0 ${i} ${l}`), h = m.transition().duration(oe(1200)).ease(ni), y = io(a.map((_) => _.year), [g.l, i - g.r]).padding(0.28), x = wt([0, p.value * 1.12], [l - g.b, g.t]), S = wt([1990, 2060], [g.l, i - g.r]), E = wt([0, 365], [g.t, l - g.b]), $ = D_([0, p.value], [3.5, v ? 14 : 22]), P = (_) => _.year >= 2023;
    V(m, "band").selectAll("rect").data([0]).join("rect").attr("fill", "rgba(216,180,74,.1)").transition(h).attr("x", g.l).attr("width", i - g.l - g.r).attr("y", E(vr[5])).attr("height", E(vr[8]) - E(vr[5])).style("opacity", C ? 1 : 0), V(m, "band-l").selectAll("text").data([0]).join("text").text(v ? "Jun–Aug" : "Summer · June to August").attr("fill", F.orange).attr("text-anchor", "end").style("font-family", "IBM Plex Mono, monospace").style("font-size", "11px").style("letter-spacing", ".08em").transition(h).attr("x", i - g.r - 8).attr("y", E(vr[5]) + 16).style("opacity", C ? 1 : 0);
    const j = V(m, "gx").attr("transform", `translate(0,${l - g.b + 10})`);
    C ? j.transition(h).call(Hu(S).ticks(v ? 5 : 8).tickFormat(no("d")).tickSize(0)) : j.transition(h).call(Hu(y).tickSize(0).tickFormat((_) => `${_}`)), j.call(nr).select(".domain").remove(), V(m, "gm").attr("transform", `translate(0,${l - g.b + 28})`).selectAll("text").data(C ? [] : a, (_) => _.year).join(
      (_) => _.append("text").attr("text-anchor", "middle").attr("fill", F.dim).style("font-size", "10.5px").style("font-family", "IBM Plex Mono, monospace"),
      (_) => _,
      (_) => _.remove()
    ).attr("x", (_) => y(_.year) + y.bandwidth() / 2).attr("fill", (_) => t >= 1 && P(_) ? F.orange : F.dim).text((_) => Gi[_.year] ? v ? Gi[_.year] : `in ${Gi[_.year]}` : "");
    const A = V(m, "gy").attr("transform", `translate(${g.l - 8},0)`);
    C ? A.transition(h).call(Bu(E).tickValues(vr).tickFormat((_, T) => $p[T]).tickSize(-(i - g.l - g.r + 8))) : A.transition(h).call(Bu(x).ticks(5, "s").tickSize(-(i - g.l - g.r + 8))), A.call(nr).select(".domain").remove();
    const X = V(m, "dates").selectAll("circle").data(C ? d : [], (_) => _.year).join(
      (_) => _.append("circle").attr("cx", (T) => S(T.year)).attr("cy", (T) => E(T.doy)).attr("r", 0).call((T) => T.transition().delay((D) => oe(500 + (D.year - 1990) * 18)).duration(oe(400)).attr("r", 3.6)),
      (_) => _,
      (_) => _.transition().duration(oe(300)).attr("r", 0).remove()
    );
    X.attr("fill", (_) => _.year <= c ? "rgba(207,233,221,.55)" : "none").attr("stroke", "rgba(207,233,221,.55)").attr("stroke-width", 1.2).transition(h).attr("cx", (_) => S(_.year)).attr("cy", (_) => E(_.doy)), C && X.attr("r", 3.6);
    const I = (_) => {
      const T = d.find((D) => D.year === _.year);
      if (C) {
        const D = $(_.value);
        return { x: S(_.year) - D, y: E(T.doy) - D, w: 2 * D, h: 2 * D, rx: D };
      }
      return { x: y(_.year), y: x(_.value), w: y.bandwidth(), h: Math.max(2, x(0) - x(_.value)), rx: 4 };
    }, q = (_) => t >= 1 && P(_) ? _ === p ? F.orange : F.sand : t >= 1 ? "rgba(216,180,74,.45)" : F.sand, Oe = V(m, "bars").selectAll("rect").data(a, (_) => _.year).join(
      (_) => _.append("rect").attr("x", (T) => y(T.year)).attr("width", y.bandwidth()).attr("y", x(0)).attr("height", 0).attr("rx", 4)
    );
    Oe.style("filter", (_) => _ === p && t >= 1 ? "drop-shadow(0 0 12px rgba(242,154,75,.7))" : null).style("cursor", "pointer").transition(h).delay((_, T) => oe(C ? 0 : T * 60)).attr("x", (_) => I(_).x).attr("y", (_) => I(_).y).attr("width", (_) => I(_).w).attr("height", (_) => I(_).h).attr("rx", (_) => I(_).rx).attr("fill", q).attr("fill-opacity", C ? 0.85 : 1), V(m, "vals").selectAll("text").data(C ? [] : a, (_) => _.year).join(
      (_) => _.append("text").attr("text-anchor", "middle").attr("y", x(0)).style("opacity", 0),
      (_) => _,
      (_) => _.transition().duration(oe(300)).style("opacity", 0).remove()
    ).attr("fill", F.text).attr("font-weight", 600).style("font-size", v ? "10px" : "12.5px").text((_) => _.restricted ? v ? "–" : "few pilgrims" : ie(_.value)).transition(h).attr("x", (_) => y(_.year) + y.bandwidth() / 2).attr("y", (_) => x(_.value) - 8).style("opacity", 1);
    const Pe = t >= 3 ? [{ k: "today", x: S(c), label: `Today · ${c}` }, ...f ? [{ k: "next", x: S(f.year), label: v ? `Summer ${f.year}` : `Summer again · ${f.year}` }] : []] : [], z = V(m, "notes").selectAll("g").data(Pe, (_) => _.k).join((_) => {
      const T = _.append("g").style("opacity", 0);
      return T.append("line").attr("y1", g.t - 6).attr("y2", l - g.b).attr("stroke-dasharray", "4 4"), T.append("text").attr("y", g.t - 14).style("font-family", "IBM Plex Mono, monospace").style("font-size", "11px").style("letter-spacing", ".06em"), T;
    }, (_) => _, (_) => _.transition().duration(oe(300)).style("opacity", 0).remove());
    z.attr("transform", (_) => `translate(${_.x},0)`), z.select("line").attr("stroke", (_) => _.k === "next" ? F.orange : F.mint), z.select("text").attr("fill", (_) => _.k === "next" ? F.orange : F.mint).attr("text-anchor", (_) => _.k === "next" && !v ? "start" : "end").attr("x", (_) => _.k === "next" && !v ? 6 : -6).text((_) => _.label), z.transition().delay(oe(400)).duration(oe(600)).style("opacity", 1), Oe.on("pointermove", (_, T) => u.show(`<div class="k">Hajj ${T.year}</div><b>${ie(T.value)}</b> heat illness cases<br>Hajj fell in ${T.month ?? "–"}${T.restricted ? "<br><i>Few pilgrims allowed</i>" : ""}`, _)).on("pointerleave", () => u.hide()), X.on("pointermove", (_, T) => u.show(`<div class="k">Hajj ${T.year}</div>Day of Arafah about ${T.date.toLocaleDateString("en-GB", { day: "numeric", month: "long", timeZone: "UTC" })}`, _)).on("pointerleave", () => u.hide()), Oe.raise();
  }, [i, l, t, s]), /* @__PURE__ */ w.jsxs("div", { className: "st-chart", ref: n, children: [
    /* @__PURE__ */ w.jsx("svg", { ref: r, role: "img", "aria-label": "Heat illness at Hajj and the Hajj date each year" }),
    /* @__PURE__ */ w.jsx("div", { className: "st-tip", ref: o })
  ] });
}
function Tp(e) {
  const { rows: t, nat: n, year: r } = tx(e), i = t.filter((o) => o.moh != null && o.private != null), l = i.filter((o) => o.private > o.moh);
  return { rows: t, nat: n, year: r, both: i, privHigher: l };
}
function ox({ D: e, step: t }) {
  const n = W.useRef(null), r = W.useRef(null), { w: i, h: l } = lo(n), [o, u] = oo(), s = W.useMemo(() => Tp(e), [e]);
  return W.useEffect(() => {
    if (!i || !l) return;
    const { rows: a, nat: d } = s, c = i < 560, f = { t: 54, r: 24, b: 30, l: c ? 108 : 140 }, p = rn(r.current).attr("viewBox", `0 0 ${i} ${l}`), v = p.transition().duration(oe(1100)).ease(ni), g = wt([0, 0.7], [f.l, i - f.r]), C = io(a.map((N) => N.region), [f.t, l - f.b]).padding(0.3), m = (f.t + l - f.b) / 2, h = (N) => t === 0 ? m : C(N.region) + C.bandwidth() / 2, y = V(p, "gx").attr("transform", `translate(0,${f.t - 18})`);
    y.transition(v).call(Mh(g).ticks(c ? 4 : 7, "%").tickSize(-(l - f.t - f.b + 18))).call(nr), y.select(".domain").remove();
    const x = V(p, "who");
    x.selectAll("rect").data([0]).join("rect").attr("fill", "rgba(52,195,143,.12)").attr("stroke", "rgba(52,195,143,.35)").attr("stroke-dasharray", "3 3").transition(v).attr("x", g(0.1)).attr("width", g(0.15) - g(0.1)).attr("y", f.t - 18).attr("height", l - f.t - f.b + 18), x.selectAll("text").data([0]).join("text").attr("fill", F.green).style("font-family", "IBM Plex Mono, monospace").style("font-size", "10.5px").style("letter-spacing", ".06em").text(c ? "WHO 10–15%" : "WHO reference · 10–15%").transition(v).attr("x", g(0.1) + 6).attr("y", l - f.b + 18), V(p, "nat").selectAll("line").data([0]).join("line").attr("stroke", F.sand).attr("stroke-dasharray", "4 4").attr("y1", f.t - 18).attr("y2", l - f.b).transition(v).attr("x1", g(d.total)).attr("x2", g(d.total)).style("opacity", t >= 1 ? 1 : 0), V(p, "ylab").selectAll("text").data(a, (N) => N.region).join("text").attr("x", f.l - 14).attr("text-anchor", "end").attr("dy", "0.35em").style("font-size", c ? "11px" : "12.5px").text((N) => N.region).transition(v).delay((N, A) => oe(t === 1 ? 200 + A * 40 : 0)).attr("y", (N) => C(N.region) + C.bandwidth() / 2).attr("fill", (N) => t === 3 ? N.private != null && N.moh != null && N.private > N.moh ? F.text : F.dim : F.soft).style("opacity", t >= 1 ? 1 : 0), V(p, "links").selectAll("line").data(a.filter((N) => N.moh != null && N.private != null), (N) => N.region).join("line").attr("stroke-width", 3).attr("stroke-linecap", "round").transition(v).attr("y1", h).attr("y2", h).attr("x1", (N) => g(t >= 2 ? N.moh : N.total)).attr("x2", (N) => g(t >= 2 ? N.private : N.total)).attr("stroke", (N) => t === 3 && N.private > N.moh ? "rgba(242,154,75,.6)" : "rgba(255,255,255,.14)").style("opacity", t >= 2 ? 1 : 0);
    const E = a.flatMap((N) => [["moh", F.green, "Ministry of Health"], ["private", F.mint, "Private"]].filter(([A]) => N[A] != null).map(([A, X, I]) => ({ d: N, k: A, c: X, label: I, v: N[A] })));
    V(p, "sec").selectAll("circle").data(E, (N) => N.d.region + N.k).join("circle").attr("stroke", F.bg).attr("stroke-width", 2).transition(v).delay((N, A) => oe(t === 2 ? 200 + A * 25 : 0)).attr("cx", (N) => g(t >= 2 ? N.v : N.d.total)).attr("cy", (N) => h(N.d)).attr("r", t >= 2 ? c ? 6 : 8 : 0).attr("fill", (N) => N.c).style("opacity", (N) => t === 3 && !(N.d.private != null && N.d.moh != null && N.d.private > N.d.moh) ? 0.3 : 1), V(p, "tot").selectAll("circle").data(a, (N) => N.region).join(
      (N) => N.append("circle").attr("cx", g(d.total)).attr("cy", m).attr("r", 0)
    ).attr("fill", F.sand).style("cursor", "pointer").transition(v).delay((N, A) => oe(t === 1 ? 150 + A * 45 : 0)).attr("cx", (N) => g(N.total)).attr("cy", h).attr("r", t === 0 ? 0 : t === 1 ? c ? 7 : 9 : 4);
    const L = V(p, "natdot");
    L.selectAll("circle").data([0]).join("circle").attr("fill", F.sand).style("filter", "drop-shadow(0 0 18px rgba(216,180,74,.7))").transition(v).attr("cx", g(d.total)).attr("cy", m).attr("r", t === 0 ? c ? 26 : 34 : 0), L.selectAll("text").data([0]).join("text").attr("text-anchor", "middle").attr("fill", F.text).style("font-family", "IBM Plex Serif, serif").attr("font-weight", 700).style("font-size", c ? "26px" : "34px").text(yt(d.total)).transition(v).attr("x", g(d.total)).attr("y", m - (c ? 40 : 52)).style("opacity", t === 0 ? 1 : 0), V(p, "hit").selectAll("rect").data(t >= 1 ? a : [], (N) => N.region).join("rect").attr("fill", "transparent").attr("x", 0).attr("width", i).attr("y", (N) => C(N.region) - C.paddingInner() * C.step() / 2).attr("height", C.step()).on("pointermove", (N, A) => u.show(`<div class="k">${A.region}</div><div><span>All births</span><b>${yt(A.total)}</b></div><div class="me"><span>Ministry of Health</span><b>${A.moh != null ? yt(A.moh) : "–"}</b></div><div><span>Private</span><b>${A.private != null ? yt(A.private) : "–"}</b></div>`, N)).on("pointerleave", () => u.hide()), p.on("pointermove.n", (N) => {
      t === 0 && u.show(`<div class="k">Saudi Arabia</div><b>${yt(d.total)}</b> of live births by caesarean`, N);
    }).on("pointerleave.n", () => t === 0 && u.hide());
  }, [i, l, t, s]), /* @__PURE__ */ w.jsxs("div", { className: "st-chart", ref: n, children: [
    /* @__PURE__ */ w.jsx("svg", { ref: r, role: "img", "aria-label": "Caesarean births by region and sector" }),
    /* @__PURE__ */ w.jsx("div", { className: "st-tip", ref: o })
  ] });
}
function Pp(e) {
  const { rows: t, years: n } = ix(e), r = hy(t, (u) => u.year), i = (u) => [...r.get(u) ?? []].sort((s, a) => s.value - a.value);
  return { rows: t, years: n, frame: i, rankOf: (u) => i(u).findIndex((s) => s.iso3 === "SAU") + 1, sau: (u) => {
    var s, a;
    return (a = (s = r.get(u)) == null ? void 0 : s.find((d) => d.iso3 === "SAU")) == null ? void 0 : a.value;
  }, max: Sh(t, (u) => u.value) };
}
function ux({ D: e, progress: t }) {
  const n = W.useRef(null), r = W.useRef(null), { w: i, h: l } = lo(n), [o, u] = oo(), s = W.useMemo(() => Pp(e), [e]), { years: a } = s, d = Math.max(0, Math.min(a.length - 1, Math.round(t * (a.length - 1)))), c = a[d];
  return W.useEffect(() => {
    if (!i || !l) return;
    const { frame: f, max: p, rankOf: v, sau: g } = s, C = i < 560, m = { t: 56, r: 64, b: 70, l: C ? 74 : 100 }, h = rn(r.current).attr("viewBox", `0 0 ${i} ${l}`), y = h.transition().duration(oe(450)).ease(Y1), x = f(c), S = wt([0, p], [m.l, i - m.r]), E = io(Nh(x.length), [m.t, l - m.b]).padding(0.22), $ = (I) => I.iso3 === "SAU";
    V(h, "yr").selectAll("text").data([0]).join("text").attr("text-anchor", "end").attr("x", i - m.r).attr("y", l - m.b - 10).attr("fill", "rgba(216,180,74,.16)").style("font-family", "IBM Plex Serif, serif").attr("font-weight", 700).style("font-size", C ? "64px" : "120px").text(c);
    const P = V(h, "gx").attr("transform", `translate(0,${m.t - 12})`);
    P.call(Mh(S).ticks(C ? 4 : 6).tickSize(-(l - m.t - m.b + 12))).call(nr), P.select(".domain").remove();
    const L = V(h, "bars").selectAll("g.bar").data(x, (I) => I.iso3).join((I) => {
      const q = I.append("g").attr("class", "bar").attr("transform", (Oe, Pe) => `translate(0,${E(Pe)})`);
      return q.append("rect").attr("x", m.l).attr("rx", 4), q.append("text").attr("class", "n").attr("x", m.l - 12).attr("text-anchor", "end").attr("dy", "0.35em"), q.append("text").attr("class", "v").attr("dy", "0.35em").attr("font-weight", 700).style("font-family", "IBM Plex Mono, monospace"), q;
    });
    L.style("cursor", "pointer").transition(y).attr("transform", (I, q) => `translate(0,${E(q)})`), L.select("rect").attr("height", E.bandwidth()).attr("fill", (I) => $(I) ? F.green : F.grey).style("filter", (I) => $(I) ? "drop-shadow(0 0 12px rgba(52,195,143,.55))" : null).transition(y).attr("width", (I) => Math.max(0, S(I.value) - m.l)), L.select("text.n").attr("y", E.bandwidth() / 2).attr("fill", (I) => $(I) ? F.green : F.soft).attr("font-weight", (I) => $(I) ? 700 : 500).style("font-size", C ? "11.5px" : "14px").text((I) => bu(I.country)), L.select("text.v").attr("y", E.bandwidth() / 2).attr("fill", F.text).style("font-size", C ? "11px" : "13px").text((I) => ie(I.value, 1)).transition(y).attr("x", (I) => S(I.value) + 8), L.on("pointermove", (I, q) => u.show(`<div class="k">${bu(q.country)} · ${c}</div><b>${ie(q.value, 1)}</b> deaths before age 5 per 1,000 live births`, I)).on("pointerleave", () => u.hide());
    const j = wt([a[0], a.at(-1)], [m.l, i - m.r]), N = V(h, "scrub").attr("transform", `translate(0,${l - 28})`);
    N.selectAll("line.track").data([0]).join("line").attr("class", "track").attr("x1", j.range()[0]).attr("x2", j.range()[1]).attr("stroke", F.line).attr("stroke-width", 4).attr("stroke-linecap", "round"), N.selectAll("line.fill").data([0]).join("line").attr("class", "fill").attr("x1", j.range()[0]).attr("stroke", F.sand).attr("stroke-width", 4).attr("stroke-linecap", "round").transition(y).attr("x2", j(c)), N.selectAll("circle").data([0]).join("circle").attr("r", 7).attr("fill", F.sand).attr("stroke", F.bg).attr("stroke-width", 3).transition(y).attr("cx", j(c)), N.selectAll("text.end").data([a[0], a.at(-1)]).join("text").attr("class", "end").attr("y", 22).attr("x", (I) => j(I)).attr("text-anchor", (I, q) => q ? "end" : "start").attr("fill", F.dim).style("font-family", "IBM Plex Mono, monospace").style("font-size", "10.5px").text((I) => I);
    const A = v(c);
    V(h, "rank").selectAll("text").data([0]).join("text").attr("x", m.l).attr("y", 22).style("font-family", "IBM Plex Mono, monospace").style("font-size", "11.5px").style("letter-spacing", ".1em").html(`<tspan fill="${F.dim}">SAUDI ARABIA · ${c} · </tspan><tspan fill="${F.green}" font-weight="700">${ie(g(c), 1)} PER 1,000 · ${["", "LOWEST", "2ND LOWEST", "3RD LOWEST"][A] ?? A + "TH LOWEST"}</tspan>`);
  }, [i, l, c, s]), /* @__PURE__ */ w.jsxs("div", { className: "st-chart", ref: n, children: [
    /* @__PURE__ */ w.jsx("svg", { ref: r, role: "img", "aria-label": `GCC under-5 mortality in ${c}` }),
    /* @__PURE__ */ w.jsx("div", { className: "st-tip", ref: o })
  ] });
}
const B = ({ children: e }) => /* @__PURE__ */ w.jsx("b", { children: e });
function sx(e) {
  var g, C, m, h;
  const t = Cp(e), n = Mp(e), r = Tp(e), i = Pp(e), l = (y) => y.v1 - y.v0, o = l(t.sau), u = t.series.filter((y) => y.iso !== "SAU" && l(y) > o).sort((y, x) => l(x) - l(y)), s = Ch(r.rows, (y) => y.total), a = Eh(r.rows, (y) => y.total), d = i.years[0], c = i.years.at(-1), f = i.sau(d), p = i.sau(c), v = n.heat.find((y) => y.year === 2023);
  return [
    {
      id: "life",
      tag: "Compare",
      title: /* @__PURE__ */ w.jsxs(w.Fragment, { children: [
        "Overtaken by the ",
        /* @__PURE__ */ w.jsx("em", { children: "neighbours" })
      ] }),
      day: 4,
      Chart: K_,
      steps: [
        /* @__PURE__ */ w.jsxs(w.Fragment, { children: [
          "In ",
          /* @__PURE__ */ w.jsx(B, { children: "2000" }),
          ", a baby born in Saudi Arabia could expect to live ",
          /* @__PURE__ */ w.jsx(B, { children: ie(t.sau.v0, 1) }),
          " years. By ",
          /* @__PURE__ */ w.jsx(B, { children: t.end }),
          " that had risen to ",
          /* @__PURE__ */ w.jsx(B, { children: ie(t.sau.v1, 1) }),
          "."
        ] }),
        /* @__PURE__ */ w.jsxs(w.Fragment, { children: [
          "The rest of the Gulf moved faster. ",
          /* @__PURE__ */ w.jsx(B, { children: u.length }),
          " of its ",
          /* @__PURE__ */ w.jsx(B, { children: t.n - 1 }),
          " neighbours gained more than Saudi Arabia's ",
          /* @__PURE__ */ w.jsx(B, { children: ie(o, 1) }),
          " years",
          u[0] ? /* @__PURE__ */ w.jsxs(w.Fragment, { children: [
            ", led by ",
            u[0].name,
            " with ",
            /* @__PURE__ */ w.jsx(B, { children: ie(l(u[0]), 1) })
          ] }) : null,
          "."
        ] }),
        /* @__PURE__ */ w.jsx(w.Fragment, { children: "Straighten every line to just its start and its end, and the crossing is plain to see." }),
        /* @__PURE__ */ w.jsxs(w.Fragment, { children: [
          "Saudi Arabia went from ",
          /* @__PURE__ */ w.jsx(B, { children: zi(t.r0) }),
          " in the GCC in 2000 to ",
          /* @__PURE__ */ w.jsx(B, { children: t.r1 === t.n ? "last" : zi(t.r1) }),
          " in ",
          t.end,
          "."
        ] })
      ]
    },
    {
      id: "hajj",
      tag: "Spot the signal",
      title: /* @__PURE__ */ w.jsxs(w.Fragment, { children: [
        "When Hajj met the ",
        /* @__PURE__ */ w.jsx("em", { children: "summer" })
      ] }),
      day: 10,
      Chart: lx,
      steps: [
        /* @__PURE__ */ w.jsxs(w.Fragment, { children: [
          "Heat illness among Hajj pilgrims, as treated by the Ministry of Health. In ",
          /* @__PURE__ */ w.jsx(B, { children: (g = n.pre) == null ? void 0 : g.year }),
          ", ",
          /* @__PURE__ */ w.jsx(B, { children: ie((C = n.pre) == null ? void 0 : C.value) }),
          " cases."
        ] }),
        /* @__PURE__ */ w.jsxs(w.Fragment, { children: [
          "Then Hajj moved into June. ",
          /* @__PURE__ */ w.jsx(B, { children: ie(v == null ? void 0 : v.value) }),
          " cases in 2023, and ",
          /* @__PURE__ */ w.jsx(B, { children: ie(n.peak.value) }),
          " in ",
          n.peak.year,
          "."
        ] }),
        /* @__PURE__ */ w.jsxs(w.Fragment, { children: [
          "Why June? Hajj follows the lunar calendar, so it comes about ",
          /* @__PURE__ */ w.jsx(B, { children: "11 days" }),
          " earlier every year. Each dot is one year's Day of Arafah, 1990 to 2060."
        ] }),
        /* @__PURE__ */ w.jsxs(w.Fragment, { children: [
          "Hajj fell in summer as recently as ",
          /* @__PURE__ */ w.jsx(B, { children: (m = n.lastSummer) == null ? void 0 : m.year }),
          ". It will not reach summer again until about ",
          /* @__PURE__ */ w.jsx(B, { children: (h = n.nextSummer) == null ? void 0 : h.year }),
          "."
        ] })
      ]
    },
    {
      id: "births",
      tag: "Break it down",
      title: /* @__PURE__ */ w.jsxs(w.Fragment, { children: [
        "Caesareans, ",
        /* @__PURE__ */ w.jsx("em", { children: "region by region" })
      ] }),
      day: 18,
      Chart: ox,
      steps: [
        /* @__PURE__ */ w.jsxs(w.Fragment, { children: [
          /* @__PURE__ */ w.jsx(B, { children: yt(r.nat.total) }),
          " of live births in Saudi Arabia in ",
          r.year,
          " were by caesarean section. WHO finds that rates above about ",
          /* @__PURE__ */ w.jsx(B, { children: "10–15%" }),
          " bring no further benefit at population level."
        ] }),
        /* @__PURE__ */ w.jsxs(w.Fragment, { children: [
          "By region the rate runs from ",
          /* @__PURE__ */ w.jsx(B, { children: yt(s.total) }),
          " in ",
          s.region,
          " to ",
          /* @__PURE__ */ w.jsx(B, { children: yt(a.total) }),
          " in ",
          a.region,
          ".",
          s.total > 0.15 ? " Every region is above the WHO range." : ""
        ] }),
        /* @__PURE__ */ w.jsxs(w.Fragment, { children: [
          "Now split each region by sector: ",
          /* @__PURE__ */ w.jsx("span", { className: "k-green", children: "Ministry of Health" }),
          " and ",
          /* @__PURE__ */ w.jsx("span", { className: "k-mint", children: "private" }),
          " hospitals."
        ] }),
        /* @__PURE__ */ w.jsxs(w.Fragment, { children: [
          "Private hospitals deliver by caesarean more often in ",
          /* @__PURE__ */ w.jsx(B, { children: r.privHigher.length }),
          " of the ",
          /* @__PURE__ */ w.jsx(B, { children: r.both.length }),
          " regions that report both."
        ] })
      ]
    },
    {
      id: "race",
      tag: "Watch it move",
      title: /* @__PURE__ */ w.jsxs(w.Fragment, { children: [
        "Scroll through ",
        /* @__PURE__ */ w.jsxs("em", { children: [
          c - d,
          " years"
        ] })
      ] }),
      day: 27,
      Chart: ux,
      scrub: !0,
      steps: [
        /* @__PURE__ */ w.jsxs(w.Fragment, { children: [
          "Under-5 mortality across the GCC. ",
          /* @__PURE__ */ w.jsx(B, { children: "Scroll slowly" }),
          ": the chart moves forward a year as you go."
        ] }),
        /* @__PURE__ */ w.jsxs(w.Fragment, { children: [
          "In ",
          /* @__PURE__ */ w.jsx(B, { children: d }),
          ", Saudi Arabia had the GCC's ",
          /* @__PURE__ */ w.jsxs(B, { children: [
            zi(i.rankOf(d)),
            " lowest"
          ] }),
          " rate, ",
          /* @__PURE__ */ w.jsx(B, { children: ie(f, 1) }),
          " deaths per 1,000 live births."
        ] }),
        /* @__PURE__ */ w.jsxs(w.Fragment, { children: [
          "By ",
          /* @__PURE__ */ w.jsx(B, { children: c }),
          " it was ",
          /* @__PURE__ */ w.jsx(B, { children: ie(p, 1) }),
          ", down ",
          /* @__PURE__ */ w.jsx(B, { children: yt((f - p) / f) }),
          ", and the ",
          /* @__PURE__ */ w.jsxs(B, { children: [
            zi(i.rankOf(c)),
            " lowest"
          ] }),
          " in the group."
        ] }),
        /* @__PURE__ */ w.jsx(w.Fragment, { children: "Scroll back up to rewind, or hover any bar for its value." })
      ]
    }
  ];
}
function ax({ c: e, i: t, D: n }) {
  const r = W.useRef(null), [i, l] = W.useState(0), [o, u] = W.useState(0);
  W.useEffect(() => {
    const d = r.current.querySelectorAll(".st-step"), c = new IntersectionObserver((v) => v.forEach((g) => {
      g.isIntersecting && l(+g.target.dataset.i);
    }), { rootMargin: "-48% 0px -48% 0px" });
    d.forEach((v) => c.observe(v));
    let f = 0;
    const p = () => {
      cancelAnimationFrame(f), f = requestAnimationFrame(() => {
        const v = r.current.querySelectorAll(".st-card"), g = (h) => {
          const y = h.getBoundingClientRect();
          return y.top + y.height / 2;
        }, C = g(v[1]), m = g(v[2]);
        u(Math.max(0, Math.min(1, (innerHeight * 0.5 - C) / (m - C))));
      });
    };
    return e.scrub && (addEventListener("scroll", p, { passive: !0 }), p()), () => {
      c.disconnect(), removeEventListener("scroll", p);
    };
  }, [e.scrub]);
  const s = String(t + 1).padStart(2, "0"), a = e.Chart;
  return /* @__PURE__ */ w.jsxs("section", { className: `st-chapter${e.scrub ? " st-scrub" : ""}${t % 2 ? " st-flip" : ""}`, id: `scene-${t + 1}`, ref: r, children: [
    /* @__PURE__ */ w.jsxs("div", { className: "st-graphic", children: [
      /* @__PURE__ */ w.jsx("div", { className: "st-big", children: s }),
      /* @__PURE__ */ w.jsxs("div", { className: "st-frame", children: [
        /* @__PURE__ */ w.jsxs("div", { className: "st-meta", children: [
          /* @__PURE__ */ w.jsxs("span", { children: [
            s,
            " — ",
            e.tag
          ] }),
          /* @__PURE__ */ w.jsx("span", { className: "st-dots", children: e.steps.map((d, c) => /* @__PURE__ */ w.jsx("i", { className: c <= i ? "on" : "" }, c)) })
        ] }),
        /* @__PURE__ */ w.jsx(a, { D: n, step: i, progress: o })
      ] })
    ] }),
    /* @__PURE__ */ w.jsx("div", { className: "st-steps", children: e.steps.map((d, c) => /* @__PURE__ */ w.jsx("div", { className: `st-step${c === i ? " is-active" : ""}`, "data-i": c, children: /* @__PURE__ */ w.jsxs("div", { className: "st-card", children: [
      c === 0 ? /* @__PURE__ */ w.jsxs(w.Fragment, { children: [
        /* @__PURE__ */ w.jsxs("div", { className: "sx-kicker", children: [
          s,
          " — ",
          e.tag
        ] }),
        /* @__PURE__ */ w.jsx("h2", { children: e.title })
      ] }) : /* @__PURE__ */ w.jsxs("div", { className: "st-count", children: [
        s,
        ".",
        c + 1
      ] }),
      /* @__PURE__ */ w.jsx("p", { children: d }),
      c === e.steps.length - 1 ? /* @__PURE__ */ w.jsxs("a", { className: "sx-more", href: `day-${String(e.day).padStart(2, "0")}.html`, children: [
        "Open day ",
        e.day,
        " ",
        /* @__PURE__ */ w.jsx("span", { children: "→" })
      ] }) : null
    ] }) }, c)) })
  ] });
}
function cx({ D: e }) {
  const t = W.useMemo(() => sx(e), [e]), [n, r] = W.useState(-1), i = W.useRef(null);
  return W.useEffect(() => {
    const l = () => {
      const o = document.documentElement;
      i.current && (i.current.style.transform = `scaleX(${Math.min(1, scrollY / Math.max(1, o.scrollHeight - innerHeight))})`);
      let u = -1;
      document.querySelectorAll(".st-chapter").forEach((s, a) => {
        const d = s.getBoundingClientRect();
        d.top < innerHeight / 2 && d.bottom > innerHeight / 2 && (u = a);
      }), r(u);
    };
    return addEventListener("scroll", l, { passive: !0 }), l(), () => removeEventListener("scroll", l);
  }, []), /* @__PURE__ */ w.jsxs("div", { className: "st-story", children: [
    /* @__PURE__ */ w.jsx("div", { className: "sx-progress-bar", ref: i }),
    /* @__PURE__ */ w.jsx("nav", { className: `sx-rail${n >= 0 ? " on" : ""}`, "aria-label": "Chapters", children: t.map((l, o) => /* @__PURE__ */ w.jsxs("a", { href: `#scene-${o + 1}`, className: o === n ? "on" : "", children: [
      /* @__PURE__ */ w.jsxs("span", { children: [
        String(o + 1).padStart(2, "0"),
        " ",
        l.tag
      ] }),
      /* @__PURE__ */ w.jsx("i", {})
    ] }, l.id)) }),
    t.map((l, o) => /* @__PURE__ */ w.jsx(ax, { c: l, i: o, D: e }, l.id))
  ] });
}
async function fx(e) {
  const t = (o) => m_(`${e}${o}`, c_), [n, r, i, l] = await Promise.all([g_(`${e}site.json`), t("life_expectancy.csv"), t("odp.csv"), t("under5_mortality.csv")]);
  return { site: n, le: r, odp: i, u5: l };
}
const Ai = document.getElementById("st-root");
Ai && fx(Ai.dataset.base || "../data/").then((e) => xh(Ai).render(/* @__PURE__ */ w.jsx(cx, { D: e }))).catch((e) => {
  Ai.innerHTML = `<p class="st-error">The scroll story could not load its data (${e.message}).</p>`;
});
