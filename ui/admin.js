// \0rolldown/runtime.js
var e = Object.create, t = Object.defineProperty, n = Object.getOwnPropertyDescriptor, r = Object.getOwnPropertyNames, i = Object.getPrototypeOf, a = Object.prototype.hasOwnProperty, o = (e, t, n) => () => {
	if (n) throw n[0];
	try {
		return e && (t = e(e = 0)), t;
	} catch (e) {
		throw n = [e], e;
	}
}, s = (e, t) => () => (t || (e((t = { exports: {} }).exports, t, t.exports), e = null), t.exports), c = (e, i, o, s) => {
	if (i && typeof i == "object" || typeof i == "function") for (let c of r(i)) !a.call(e, c) && c !== o && (s = n(i, c), t(e, c, {
		get: s && s.get && !s.configurable ? s.get : () => i[c],
		enumerable: !s || s.enumerable
	}));
	return e;
}, l = (n, r, o) => (o = n == null ? {} : e(i(n)), c(r || !n || !n.__esModule || !a.call(n, "default") ? t(o, "default", {
	value: n,
	enumerable: !0
}) : o, n)), u = /* @__PURE__ */ s(((e) => {
	var t = Symbol.for("react.transitional.element"), n = Symbol.for("react.portal"), r = Symbol.for("react.fragment"), i = Symbol.for("react.strict_mode"), a = Symbol.for("react.profiler"), o = Symbol.for("react.consumer"), s = Symbol.for("react.context"), c = Symbol.for("react.forward_ref"), l = Symbol.for("react.suspense"), u = Symbol.for("react.memo"), d = Symbol.for("react.lazy"), f = Symbol.for("react.activity"), p = Symbol.for("react.view_transition"), m = Symbol.iterator;
	function h(e) {
		return typeof e != "object" || !e ? null : (e = m && e[m] || e["@@iterator"], typeof e == "function" ? e : null);
	}
	var g = {
		isMounted: function() {
			return !1;
		},
		enqueueForceUpdate: function() {},
		enqueueReplaceState: function() {},
		enqueueSetState: function() {}
	}, _ = Object.assign, v = {};
	function y(e, t, n) {
		this.props = e, this.context = t, this.refs = v, this.updater = n || g;
	}
	y.prototype.isReactComponent = {}, y.prototype.setState = function(e, t) {
		if (typeof e != "object" && typeof e != "function" && e != null) throw Error("takes an object of state variables to update or a function which returns an object of state variables.");
		this.updater.enqueueSetState(this, e, t, "setState");
	}, y.prototype.forceUpdate = function(e) {
		this.updater.enqueueForceUpdate(this, e, "forceUpdate");
	};
	function b() {}
	b.prototype = y.prototype;
	function x(e, t, n) {
		this.props = e, this.context = t, this.refs = v, this.updater = n || g;
	}
	var S = x.prototype = new b();
	S.constructor = x, _(S, y.prototype), S.isPureReactComponent = !0;
	var ee = Array.isArray;
	function C() {}
	var w = {
		H: null,
		A: null,
		T: null,
		S: null
	}, te = Object.prototype.hasOwnProperty;
	function T(e, n, r) {
		var i = r.ref;
		return {
			$$typeof: t,
			type: e,
			key: n,
			ref: i === void 0 ? null : i,
			props: r
		};
	}
	function ne(e, t) {
		return T(e.type, t, e.props);
	}
	function re(e) {
		return typeof e == "object" && !!e && e.$$typeof === t;
	}
	function ie(e) {
		var t = {
			"=": "=0",
			":": "=2"
		};
		return "$" + e.replace(/[=:]/g, function(e) {
			return t[e];
		});
	}
	var ae = /\/+/g;
	function oe(e, t) {
		return typeof e == "object" && e && e.key != null ? ie("" + e.key) : t.toString(36);
	}
	function se(e) {
		switch (e.status) {
			case "fulfilled": return e.value;
			case "rejected": throw e.reason;
			default: switch (typeof e.status == "string" ? e.then(C, C) : (e.status = "pending", e.then(function(t) {
				e.status === "pending" && (e.status = "fulfilled", e.value = t);
			}, function(t) {
				e.status === "pending" && (e.status = "rejected", e.reason = t);
			})), e.status) {
				case "fulfilled": return e.value;
				case "rejected": throw e.reason;
			}
		}
		throw e;
	}
	function ce(e, r, i, a, o) {
		var s = typeof e;
		(s === "undefined" || s === "boolean") && (e = null);
		var c = !1;
		if (e === null) c = !0;
		else switch (s) {
			case "bigint":
			case "string":
			case "number":
				c = !0;
				break;
			case "object": switch (e.$$typeof) {
				case t:
				case n:
					c = !0;
					break;
				case d: return c = e._init, ce(c(e._payload), r, i, a, o);
			}
		}
		if (c) return o = o(e), c = a === "" ? "." + oe(e, 0) : a, ee(o) ? (i = "", c != null && (i = c.replace(ae, "$&/") + "/"), ce(o, r, i, "", function(e) {
			return e;
		})) : o != null && (re(o) && (o = ne(o, i + (o.key == null || e && e.key === o.key ? "" : ("" + o.key).replace(ae, "$&/") + "/") + c)), r.push(o)), 1;
		c = 0;
		var l = a === "" ? "." : a + ":";
		if (ee(e)) for (var u = 0; u < e.length; u++) a = e[u], s = l + oe(a, u), c += ce(a, r, i, s, o);
		else if (u = h(e), typeof u == "function") for (e = u.call(e), u = 0; !(a = e.next()).done;) a = a.value, s = l + oe(a, u++), c += ce(a, r, i, s, o);
		else if (s === "object") {
			if (typeof e.then == "function") return ce(se(e), r, i, a, o);
			throw r = String(e), Error("Objects are not valid as a React child (found: " + (r === "[object Object]" ? "object with keys {" + Object.keys(e).join(", ") + "}" : r) + "). If you meant to render a collection of children, use an array instead.");
		}
		return c;
	}
	function E(e, t, n) {
		if (e == null) return e;
		var r = [], i = 0;
		return ce(e, r, "", "", function(e) {
			return t.call(n, e, i++);
		}), r;
	}
	function D(e) {
		if (e._status === -1) {
			var t = (0, e._result)();
			t.then(function(n) {
				(e._status === 0 || e._status === -1) && (e._status = 1, e._result = n, t.status === void 0 && (t.status = "fulfilled", t.value = n));
			}, function(n) {
				(e._status === 0 || e._status === -1) && (e._status = 2, e._result = n, t.status === void 0 && (t.status = "rejected", t.reason = n));
			}), e._status === -1 && (e._status = 0, e._result = t);
		}
		if (e._status === 1) return e._result.default;
		throw e._result;
	}
	var le = typeof reportError == "function" ? reportError : function(e) {
		if (typeof window == "object" && typeof window.ErrorEvent == "function") {
			var t = new window.ErrorEvent("error", {
				bubbles: !0,
				cancelable: !0,
				message: typeof e == "object" && e && typeof e.message == "string" ? String(e.message) : String(e),
				error: e
			});
			if (!window.dispatchEvent(t)) return;
		} else if (typeof process == "object" && typeof process.emit == "function") {
			process.emit("uncaughtException", e);
			return;
		}
		console.error(e);
	};
	function ue(e) {
		var t = w.T, n = {};
		n.types = t === null ? null : t.types, w.T = n;
		try {
			var r = e(), i = w.S;
			i !== null && i(n, r), typeof r == "object" && r && typeof r.then == "function" && r.then(C, le);
		} catch (e) {
			le(e);
		} finally {
			t !== null && n.types !== null && (t.types = n.types), w.T = t;
		}
	}
	function de(e) {
		var t = w.T;
		if (t !== null) {
			var n = t.types;
			n === null ? t.types = [e] : n.indexOf(e) === -1 && n.push(e);
		} else ue(de.bind(null, e));
	}
	var fe = {
		map: E,
		forEach: function(e, t, n) {
			E(e, function() {
				t.apply(this, arguments);
			}, n);
		},
		count: function(e) {
			var t = 0;
			return E(e, function() {
				t++;
			}), t;
		},
		toArray: function(e) {
			return E(e, function(e) {
				return e;
			}) || [];
		},
		only: function(e) {
			if (!re(e)) throw Error("React.Children.only expected to receive a single React element child.");
			return e;
		}
	};
	e.Activity = f, e.Children = fe, e.Component = y, e.Fragment = r, e.Profiler = a, e.PureComponent = x, e.StrictMode = i, e.Suspense = l, e.ViewTransition = p, e.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE = w, e.__COMPILER_RUNTIME = {
		__proto__: null,
		c: function(e) {
			return w.H.useMemoCache(e);
		}
	}, e.addTransitionType = de, e.cache = function(e) {
		return function() {
			return e.apply(null, arguments);
		};
	}, e.cacheSignal = function() {
		return null;
	}, e.cloneElement = function(e, t, n) {
		if (e == null) throw Error("The argument must be a React element, but you passed " + e + ".");
		var r = _({}, e.props), i = e.key;
		if (t != null) for (a in t.key !== void 0 && (i = "" + t.key), t) !te.call(t, a) || a === "key" || a === "__self" || a === "__source" || a === "ref" && t.ref === void 0 || (r[a] = t[a]);
		var a = arguments.length - 2;
		if (a === 1) r.children = n;
		else if (1 < a) {
			for (var o = Array(a), s = 0; s < a; s++) o[s] = arguments[s + 2];
			r.children = o;
		}
		return T(e.type, i, r);
	}, e.createContext = function(e) {
		return e = {
			$$typeof: s,
			_currentValue: e,
			_currentValue2: e,
			_threadCount: 0,
			Provider: null,
			Consumer: null
		}, e.Provider = e, e.Consumer = {
			$$typeof: o,
			_context: e
		}, e;
	}, e.createElement = function(e, t, n) {
		var r, i = {}, a = null;
		if (t != null) for (r in t.key !== void 0 && (a = "" + t.key), t) te.call(t, r) && r !== "key" && r !== "__self" && r !== "__source" && (i[r] = t[r]);
		var o = arguments.length - 2;
		if (o === 1) i.children = n;
		else if (1 < o) {
			for (var s = Array(o), c = 0; c < o; c++) s[c] = arguments[c + 2];
			i.children = s;
		}
		if (e && e.defaultProps) for (r in o = e.defaultProps, o) i[r] === void 0 && (i[r] = o[r]);
		return T(e, a, i);
	}, e.createRef = function() {
		return { current: null };
	}, e.forwardRef = function(e) {
		return {
			$$typeof: c,
			render: e
		};
	}, e.isValidElement = re, e.lazy = function(e) {
		return {
			$$typeof: d,
			_payload: {
				_status: -1,
				_result: e
			},
			_init: D
		};
	}, e.memo = function(e, t) {
		return {
			$$typeof: u,
			type: e,
			compare: t === void 0 ? null : t
		};
	}, e.startTransition = ue, e.unstable_useCacheRefresh = function() {
		return w.H.useCacheRefresh();
	}, e.use = function(e) {
		return w.H.use(e);
	}, e.useActionState = function(e, t, n) {
		return w.H.useActionState(e, t, n);
	}, e.useCallback = function(e, t) {
		return w.H.useCallback(e, t);
	}, e.useContext = function(e) {
		return w.H.useContext(e);
	}, e.useDebugValue = function() {}, e.useDeferredValue = function(e, t) {
		return w.H.useDeferredValue(e, t);
	}, e.useEffect = function(e, t) {
		return w.H.useEffect(e, t);
	}, e.useEffectEvent = function(e) {
		return w.H.useEffectEvent(e);
	}, e.useId = function() {
		return w.H.useId();
	}, e.useImperativeHandle = function(e, t, n) {
		return w.H.useImperativeHandle(e, t, n);
	}, e.useInsertionEffect = function(e, t) {
		return w.H.useInsertionEffect(e, t);
	}, e.useLayoutEffect = function(e, t) {
		return w.H.useLayoutEffect(e, t);
	}, e.useMemo = function(e, t) {
		return w.H.useMemo(e, t);
	}, e.useOptimistic = function(e, t) {
		return w.H.useOptimistic(e, t);
	}, e.useReducer = function(e, t, n) {
		return w.H.useReducer(e, t, n);
	}, e.useRef = function(e) {
		return w.H.useRef(e);
	}, e.useState = function(e) {
		return w.H.useState(e);
	}, e.useSyncExternalStore = function(e, t, n) {
		return w.H.useSyncExternalStore(e, t, n);
	}, e.useTransition = function() {
		return w.H.useTransition();
	}, e.version = "19.3.1";
})), d = /* @__PURE__ */ s(((e, t) => {
	t.exports = u();
})), f = /* @__PURE__ */ s(((e) => {
	function t(e, t) {
		var n = e.length;
		for (e.push(t); 0 < n;) {
			var r = n - 1 >>> 1, a = e[r];
			if (0 < i(a, t)) e[r] = t, e[n] = a, n = r;
			else break;
		}
	}
	function n(e) {
		return e.length === 0 ? null : e[0];
	}
	function r(e) {
		if (e.length === 0) return null;
		var t = e[0], n = e.pop();
		if (n !== t) {
			e[0] = n;
			for (var r = 0, a = e.length, o = a >>> 1; r < o;) {
				var s = 2 * (r + 1) - 1, c = e[s], l = s + 1, u = e[l];
				if (0 > i(c, n)) l < a && 0 > i(u, c) ? (e[r] = u, e[l] = n, r = l) : (e[r] = c, e[s] = n, r = s);
				else if (l < a && 0 > i(u, n)) e[r] = u, e[l] = n, r = l;
				else break;
			}
		}
		return t;
	}
	function i(e, t) {
		var n = e.sortIndex - t.sortIndex;
		return n === 0 ? e.id - t.id : n;
	}
	if (e.unstable_now = void 0, typeof performance == "object" && typeof performance.now == "function") {
		var a = performance;
		e.unstable_now = function() {
			return a.now();
		};
	} else {
		var o = Date, s = o.now();
		e.unstable_now = function() {
			return o.now() - s;
		};
	}
	var c = [], l = [], u = 1, d = null, f = 3, p = !1, m = !1, h = !1, g = !1, _ = typeof setTimeout == "function" ? setTimeout : null, v = typeof clearTimeout == "function" ? clearTimeout : null, y = typeof setImmediate < "u" ? setImmediate : null;
	function b(e) {
		for (var i = n(l); i !== null;) {
			if (i.callback === null) r(l);
			else if (i.startTime <= e) r(l), i.sortIndex = i.expirationTime, t(c, i);
			else break;
			i = n(l);
		}
	}
	function x(e) {
		if (h = !1, b(e), !m) {
			if (n(c) !== null) m = !0, S || (S = !0, ne());
			else {
				var t = n(l);
				t !== null && ae(x, t.startTime - e);
			}
		}
	}
	var S = !1, ee = -1, C = 5, w = -1;
	function te() {
		return g ? !0 : !(e.unstable_now() - w < C);
	}
	function T() {
		if (g = !1, S) {
			var t = e.unstable_now();
			w = t;
			var i = !0;
			try {
				e: {
					m = !1, h && (h = !1, v(ee), ee = -1), p = !0;
					var a = f;
					try {
						t: {
							for (b(t), d = n(c); d !== null && !(d.expirationTime > t && te());) {
								var o = d.callback;
								if (typeof o == "function") {
									d.callback = null, f = d.priorityLevel;
									var s = o(d.expirationTime <= t);
									if (t = e.unstable_now(), typeof s == "function") {
										d.callback = s, b(t), i = !0;
										break t;
									}
									d === n(c) && r(c), b(t);
								} else r(c);
								d = n(c);
							}
							if (d !== null) i = !0;
							else {
								var u = n(l);
								u !== null && ae(x, u.startTime - t), i = !1;
							}
						}
						break e;
					} finally {
						d = null, f = a, p = !1;
					}
					i = void 0;
				}
			} finally {
				i ? ne() : S = !1;
			}
		}
	}
	var ne;
	if (typeof y == "function") ne = function() {
		y(T);
	};
	else if (typeof MessageChannel < "u") {
		var re = new MessageChannel(), ie = re.port2;
		re.port1.onmessage = T, ne = function() {
			ie.postMessage(null);
		};
	} else ne = function() {
		_(T, 0);
	};
	function ae(t, n) {
		ee = _(function() {
			t(e.unstable_now());
		}, n);
	}
	e.unstable_IdlePriority = 5, e.unstable_ImmediatePriority = 1, e.unstable_LowPriority = 4, e.unstable_NormalPriority = 3, e.unstable_Profiling = null, e.unstable_UserBlockingPriority = 2, e.unstable_cancelCallback = function(e) {
		e.callback = null;
	}, e.unstable_forceFrameRate = function(e) {
		0 > e || 125 < e ? console.error("forceFrameRate takes a positive int between 0 and 125, forcing frame rates higher than 125 fps is not supported") : C = 0 < e ? Math.floor(1e3 / e) : 5;
	}, e.unstable_getCurrentPriorityLevel = function() {
		return f;
	}, e.unstable_next = function(e) {
		switch (f) {
			case 1:
			case 2:
			case 3:
				var t = 3;
				break;
			default: t = f;
		}
		var n = f;
		f = t;
		try {
			return e();
		} finally {
			f = n;
		}
	}, e.unstable_requestPaint = function() {
		g = !0;
	}, e.unstable_runWithPriority = function(e, t) {
		switch (e) {
			case 1:
			case 2:
			case 3:
			case 4:
			case 5: break;
			default: e = 3;
		}
		var n = f;
		f = e;
		try {
			return t();
		} finally {
			f = n;
		}
	}, e.unstable_scheduleCallback = function(r, i, a) {
		var o = e.unstable_now();
		switch (typeof a == "object" && a ? (a = a.delay, a = typeof a == "number" && 0 < a ? o + a : o) : a = o, r) {
			case 1:
				var s = -1;
				break;
			case 2:
				s = 250;
				break;
			case 5:
				s = 0x3fffffff;
				break;
			case 4:
				s = 1e4;
				break;
			default: s = 5e3;
		}
		return s = a + s, r = {
			id: u++,
			callback: i,
			priorityLevel: r,
			startTime: a,
			expirationTime: s,
			sortIndex: -1
		}, a > o ? (r.sortIndex = a, t(l, r), n(c) === null && r === n(l) && (h ? (v(ee), ee = -1) : h = !0, ae(x, a - o))) : (r.sortIndex = s, t(c, r), m || p || (m = !0, S || (S = !0, ne()))), r;
	}, e.unstable_shouldYield = te, e.unstable_wrapCallback = function(e) {
		var t = f;
		return function() {
			var n = f;
			f = t;
			try {
				return e.apply(this, arguments);
			} finally {
				f = n;
			}
		};
	};
})), p = /* @__PURE__ */ s(((e, t) => {
	t.exports = f();
})), m = /* @__PURE__ */ s(((e) => {
	var t = d();
	function n(e) {
		var t = "https://react.dev/errors/" + e;
		if (1 < arguments.length) {
			t += "?args[]=" + encodeURIComponent(arguments[1]);
			for (var n = 2; n < arguments.length; n++) t += "&args[]=" + encodeURIComponent(arguments[n]);
		}
		return "Minified React error #" + e + "; visit " + t + " for the full message or use the non-minified dev environment for full errors and additional helpful warnings.";
	}
	function r() {}
	var i = {
		d: {
			f: r,
			r: function() {
				throw Error(n(522));
			},
			D: r,
			C: r,
			L: r,
			m: r,
			X: r,
			S: r,
			M: r
		},
		p: 0,
		findDOMNode: null
	}, a = Symbol.for("react.portal"), o = Symbol.for("react.recoverable"), s = Symbol.for("react.optimistic_key");
	function c(e, t, n) {
		var r = 3 < arguments.length && arguments[3] !== void 0 ? arguments[3] : null;
		return {
			$$typeof: a,
			key: r == null ? null : r === s ? s : "" + r,
			children: e,
			containerInfo: t,
			implementation: n
		};
	}
	var l = t.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE;
	function u(e, t) {
		if (e === "font") return "";
		if (typeof t == "string") return t === "use-credentials" ? t : "";
	}
	e.__DOM_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE = i, e.browser = function(e) {
		return {
			$$typeof: o,
			_reason: e
		};
	}, e.createPortal = function(e, t) {
		var r = 2 < arguments.length && arguments[2] !== void 0 ? arguments[2] : null;
		if (!t || t.nodeType !== 1 && t.nodeType !== 9 && t.nodeType !== 11) throw Error(n(299));
		return c(e, t, null, r);
	}, e.flushSync = function(e) {
		var t = l.T, n = i.p;
		try {
			if (l.T = null, i.p = 2, e) return e();
		} finally {
			l.T = t, i.p = n, i.d.f();
		}
	}, e.preconnect = function(e, t) {
		typeof e == "string" && (t ? (t = t.crossOrigin, t = typeof t == "string" ? t === "use-credentials" ? t : "" : void 0) : t = null, i.d.C(e, t));
	}, e.prefetchDNS = function(e) {
		typeof e == "string" && i.d.D(e);
	}, e.preinit = function(e, t) {
		if (typeof e == "string" && t && typeof t.as == "string") {
			var n = t.as, r = u(n, t.crossOrigin), a = typeof t.integrity == "string" ? t.integrity : void 0, o = typeof t.fetchPriority == "string" ? t.fetchPriority : void 0;
			n === "style" ? i.d.S(e, typeof t.precedence == "string" ? t.precedence : void 0, {
				crossOrigin: r,
				integrity: a,
				fetchPriority: o
			}) : n === "script" && i.d.X(e, {
				crossOrigin: r,
				integrity: a,
				fetchPriority: o,
				nonce: typeof t.nonce == "string" ? t.nonce : void 0
			});
		}
	}, e.preinitModule = function(e, t) {
		if (typeof e == "string") {
			if (typeof t == "object" && t) {
				if (t.as == null || t.as === "script") {
					var n = u(t.as, t.crossOrigin);
					i.d.M(e, {
						crossOrigin: n,
						integrity: typeof t.integrity == "string" ? t.integrity : void 0,
						nonce: typeof t.nonce == "string" ? t.nonce : void 0,
						fetchPriority: typeof t.fetchPriority == "string" ? t.fetchPriority : void 0
					});
				}
			} else t ?? i.d.M(e);
		}
	}, e.preload = function(e, t) {
		if (typeof e == "string" && typeof t == "object" && t && typeof t.as == "string") {
			var n = t.as, r = u(n, t.crossOrigin);
			i.d.L(e, n, {
				crossOrigin: r,
				integrity: typeof t.integrity == "string" ? t.integrity : void 0,
				nonce: typeof t.nonce == "string" ? t.nonce : void 0,
				type: typeof t.type == "string" ? t.type : void 0,
				fetchPriority: typeof t.fetchPriority == "string" ? t.fetchPriority : void 0,
				referrerPolicy: typeof t.referrerPolicy == "string" ? t.referrerPolicy : void 0,
				imageSrcSet: typeof t.imageSrcSet == "string" ? t.imageSrcSet : void 0,
				imageSizes: typeof t.imageSizes == "string" ? t.imageSizes : void 0,
				media: typeof t.media == "string" ? t.media : void 0
			});
		}
	}, e.preloadModule = function(e, t) {
		if (typeof e == "string") {
			if (t) {
				var n = u(t.as, t.crossOrigin);
				i.d.m(e, {
					as: typeof t.as == "string" && t.as !== "script" ? t.as : void 0,
					crossOrigin: n,
					integrity: typeof t.integrity == "string" ? t.integrity : void 0,
					nonce: typeof t.nonce == "string" ? t.nonce : void 0,
					fetchPriority: typeof t.fetchPriority == "string" ? t.fetchPriority : void 0
				});
			} else i.d.m(e);
		}
	}, e.requestFormReset = function(e) {
		i.d.r(e);
	}, e.unstable_batchedUpdates = function(e, t) {
		return e(t);
	}, e.useFormState = function(e, t, n) {
		return l.H.useFormState(e, t, n);
	}, e.useFormStatus = function() {
		return l.H.useHostTransitionStatus();
	}, e.version = "19.3.1";
})), h = /* @__PURE__ */ s(((e, t) => {
	function n() {
		if (typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ < "u" && typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE == "function") try {
			__REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(n);
		} catch (e) {
			console.error(e);
		}
	}
	n(), t.exports = m();
})), g = /* @__PURE__ */ s(((e) => {
	var t = p(), n = d(), r = h();
	function i(e) {
		var t = "https://react.dev/errors/" + e;
		if (1 < arguments.length) {
			t += "?args[]=" + encodeURIComponent(arguments[1]);
			for (var n = 2; n < arguments.length; n++) t += "&args[]=" + encodeURIComponent(arguments[n]);
		}
		return "Minified React error #" + e + "; visit " + t + " for the full message or use the non-minified dev environment for full errors and additional helpful warnings.";
	}
	function a(e) {
		return !(!e || e.nodeType !== 1 && e.nodeType !== 9 && e.nodeType !== 11);
	}
	function o(e) {
		for (var t = e, n = t; n && !n.alternate;) t = n, t.flags & 4098 && (e = t.return), n = t.return;
		for (; t.return;) t = t.return;
		return t.tag === 3 ? e : null;
	}
	function s(e) {
		if (e.tag === 13) {
			var t = e.memoizedState;
			if (t === null && (e = e.alternate, e !== null && (t = e.memoizedState)), t !== null) return t.dehydrated;
		}
		return null;
	}
	function c(e) {
		if (e.tag === 31) {
			var t = e.memoizedState;
			if (t === null && (e = e.alternate, e !== null && (t = e.memoizedState)), t !== null) return t.dehydrated;
		}
		return null;
	}
	function l(e) {
		if (o(e) !== e) throw Error(i(188));
	}
	function u(e) {
		var t = e.alternate;
		if (!t) {
			if (t = o(e), t === null) throw Error(i(188));
			return t === e ? e : null;
		}
		for (var n = e, r = t;;) {
			var a = n.return;
			if (a === null) break;
			var s = a.alternate;
			if (s === null) {
				if (r = a.return, r !== null) {
					n = r;
					continue;
				}
				break;
			}
			if (a.child === s.child) {
				for (s = a.child; s;) {
					if (s === n) return l(a), e;
					if (s === r) return l(a), t;
					s = s.sibling;
				}
				throw Error(i(188));
			}
			if (n.return !== r.return) n = a, r = s;
			else {
				for (var c = !1, u = a.child; u;) {
					if (u === n) {
						c = !0, n = a, r = s;
						break;
					}
					if (u === r) {
						c = !0, r = a, n = s;
						break;
					}
					u = u.sibling;
				}
				if (!c) {
					for (u = s.child; u;) {
						if (u === n) {
							c = !0, n = s, r = a;
							break;
						}
						if (u === r) {
							c = !0, r = s, n = a;
							break;
						}
						u = u.sibling;
					}
					if (!c) throw Error(i(189));
				}
			}
			if (n.alternate !== r) throw Error(i(190));
		}
		if (n.tag !== 3) throw Error(i(188));
		return n.stateNode.current === n ? e : t;
	}
	function f(e) {
		var t = e.tag;
		if (t === 5 || t === 26 || t === 27 || t === 6) return e;
		for (e = e.child; e !== null;) {
			if (t = f(e), t !== null) return t;
			e = e.sibling;
		}
		return null;
	}
	function m(e, t, n, r, i, a) {
		for (; e !== null;) {
			if ((e.tag === 5 || e.tag === 27 || e.tag === 6) && n(e, r, i, a) || (e.tag !== 22 || e.memoizedState === null) && (t || e.tag !== 5 && e.tag !== 27) && m(e.child, t, n, r, i, a)) return !0;
			e = e.sibling;
		}
		return !1;
	}
	function g(e) {
		for (e = e.return; e !== null;) {
			if (e.tag === 3 || e.tag === 5 || e.tag === 27) return e;
			e = e.return;
		}
		return null;
	}
	function _(e) {
		var t = !1;
		for (e = e.return; e !== null && (e.tag === 4 && (t = !0), e.tag !== 3 && e.tag !== 5 && e.tag !== 27);) e = e.return;
		return t;
	}
	function v(e) {
		var t = [null, null], n = g(e);
		return n === null || y(t, e, n.child, { foundSelf: !1 }), t;
	}
	function y(e, t, n, r) {
		for (; n !== null;) {
			if (n === t) r.foundSelf = !0;
			else if (n.tag === 5 || n.tag === 27 || n.tag === 6) {
				if (r.foundSelf) return e[1] = n, !0;
				e[0] = n;
			} else if ((n.tag !== 22 || n.memoizedState === null) && y(e, t, n.child, r)) return !0;
			n = n.sibling;
		}
		return !1;
	}
	function b(e) {
		switch (e.tag) {
			case 5:
			case 27:
			case 6: return e.stateNode;
			case 3: return e.stateNode.containerInfo;
			default: throw Error(i(559));
		}
	}
	var x = null, S = null;
	function ee(e, t, n) {
		return e === n || e === t && (x = e, !0);
	}
	function C(e, t, n) {
		return e === n ? (S = e, !1) : e === t && (S !== null && (x = e), !0);
	}
	function w(e) {
		if (e === null) return null;
		do
			e = e === null ? null : e.return;
		while (e && e.tag !== 5 && e.tag !== 27 && e.tag !== 3);
		return e || null;
	}
	function te(e, t, n) {
		for (var r = 0, i = e; i; i = n(i)) r++;
		i = 0;
		for (var a = t; a; a = n(a)) i++;
		for (; 0 < r - i;) e = n(e), r--;
		for (; 0 < i - r;) t = n(t), i--;
		for (; r--;) {
			if (e === t || t !== null && e === t.alternate) return e;
			e = n(e), t = n(t);
		}
		return null;
	}
	var T = Object.assign, ne = Symbol.for("react.element"), re = Symbol.for("react.transitional.element"), ie = Symbol.for("react.portal"), ae = Symbol.for("react.fragment"), oe = Symbol.for("react.strict_mode"), se = Symbol.for("react.profiler"), ce = Symbol.for("react.consumer"), E = Symbol.for("react.context"), D = Symbol.for("react.forward_ref"), le = Symbol.for("react.suspense"), ue = Symbol.for("react.suspense_list"), de = Symbol.for("react.memo"), fe = Symbol.for("react.lazy"), pe = Symbol.for("react.activity"), me = Symbol.for("react.legacy_hidden"), he = Symbol.for("react.memo_cache_sentinel"), ge = Symbol.for("react.view_transition"), O = Symbol.for("react.recoverable"), _e = Symbol.iterator;
	function ve(e) {
		return typeof e != "object" || !e ? null : (e = _e && e[_e] || e["@@iterator"], typeof e == "function" ? e : null);
	}
	var ye = Symbol.for("react.client.reference");
	function be(e) {
		if (e == null) return null;
		if (typeof e == "function") return e.$$typeof === ye ? null : e.displayName || e.name || null;
		if (typeof e == "string") return e;
		switch (e) {
			case ae: return "Fragment";
			case se: return "Profiler";
			case oe: return "StrictMode";
			case le: return "Suspense";
			case ue: return "SuspenseList";
			case pe: return "Activity";
			case ge: return "ViewTransition";
		}
		if (typeof e == "object") switch (e.$$typeof) {
			case ie: return "Portal";
			case E: return e.displayName || "Context";
			case ce: return (e._context.displayName || "Context") + ".Consumer";
			case D:
				var t = e.render;
				return e = e.displayName, e || (e = t.displayName || t.name || "", e = e === "" ? "ForwardRef" : "ForwardRef(" + e + ")"), e;
			case de: return t = e.displayName || null, t === null ? be(e.type) || "Memo" : t;
			case fe:
				t = e._payload, e = e._init;
				try {
					return be(e(t));
				} catch {}
		}
		return null;
	}
	var xe = Array.isArray, k = n.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE, A = r.__DOM_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE, Se = {
		pending: !1,
		data: null,
		method: null,
		action: null
	}, Ce = [], we = -1;
	function Te(e) {
		return { current: e };
	}
	function Ee(e) {
		0 > we || (e.current = Ce[we], Ce[we] = null, we--);
	}
	function De(e, t) {
		we++, Ce[we] = e.current, e.current = t;
	}
	var Oe = Te(null), ke = Te(null), Ae = Te(null), je = Te(null);
	function Me(e, t) {
		switch (De(Ae, t), De(ke, e), De(Oe, null), t.nodeType) {
			case 9:
			case 11:
				e = (e = t.documentElement) && (e = e.namespaceURI) ? up(e) : 0;
				break;
			default: if (e = t.tagName, t = t.namespaceURI) t = up(t), e = dp(t, e);
			else switch (e) {
				case "svg":
					e = 1;
					break;
				case "math":
					e = 2;
					break;
				default: e = 0;
			}
		}
		Ee(Oe), De(Oe, e);
	}
	function Ne() {
		Ee(Oe), Ee(ke), Ee(Ae);
	}
	function Pe(e) {
		var t = e.memoizedState;
		t !== null && (sh._currentValue = t.memoizedState, De(je, e)), t = Oe.current;
		var n = dp(t, e.type);
		t !== n && (De(ke, e), De(Oe, n));
	}
	function Fe(e) {
		ke.current === e && (Ee(Oe), Ee(ke)), je.current === e && (Ee(je), sh._currentValue = Se);
	}
	var Ie, Le;
	function Re(e) {
		if (Ie === void 0) try {
			throw Error();
		} catch (e) {
			var t = e.stack.trim().match(/\n( *(at )?)/);
			Ie = t && t[1] || "", Le = -1 < e.stack.indexOf("\n    at") ? " (<anonymous>)" : -1 < e.stack.indexOf("@") ? "@unknown:0:0" : "";
		}
		return "\n" + Ie + e + Le;
	}
	var ze = !1;
	function Be(e, t) {
		if (!e || ze) return "";
		ze = !0;
		var n = Error.prepareStackTrace;
		Error.prepareStackTrace = void 0;
		try {
			var r = { DetermineComponentFrameRoot: function() {
				try {
					if (t) {
						var n = function() {
							throw Error();
						};
						if (Object.defineProperty(n.prototype, "props", { set: function() {
							throw Error();
						} }), typeof Reflect == "object" && Reflect.construct) {
							try {
								Reflect.construct(n, []);
							} catch (e) {
								var r = e;
							}
							Reflect.construct(e, [], n);
						} else {
							try {
								n.call();
							} catch (e) {
								r = e;
							}
							n = !1;
							try {
								var i = Object.getOwnPropertyDescriptor(e.prototype, "props");
								Object.defineProperty(e.prototype, "props", {
									configurable: !0,
									set: function() {
										throw Error();
									}
								}), n = !0, new e();
							} finally {
								n && (i === void 0 ? delete e.prototype.props : Object.defineProperty(e.prototype, "props", i));
							}
						}
					} else {
						try {
							throw Error();
						} catch (e) {
							r = e;
						}
						(n = e()) && typeof n.catch == "function" && n.catch(function() {});
					}
				} catch (e) {
					if (e && r && typeof e.stack == "string") return [e.stack, r.stack];
				}
				return [null, null];
			} };
			r.DetermineComponentFrameRoot.displayName = "DetermineComponentFrameRoot";
			var i = Object.getOwnPropertyDescriptor(r.DetermineComponentFrameRoot, "name");
			i && i.configurable && Object.defineProperty(r.DetermineComponentFrameRoot, "name", { value: "DetermineComponentFrameRoot" });
			var a = r.DetermineComponentFrameRoot(), o = a[0], s = a[1];
			if (o && s) {
				var c = o.split("\n"), l = s.split("\n");
				for (i = r = 0; r < c.length && !c[r].includes("DetermineComponentFrameRoot");) r++;
				for (; i < l.length && !l[i].includes("DetermineComponentFrameRoot");) i++;
				if (r === c.length || i === l.length) for (r = c.length - 1, i = l.length - 1; 1 <= r && 0 <= i && c[r] !== l[i];) i--;
				for (; 1 <= r && 0 <= i; r--, i--) if (c[r] !== l[i]) {
					if (r !== 1 || i !== 1) do
						if (r--, i--, 0 > i || c[r] !== l[i]) {
							var u = "\n" + c[r].replace(" at new ", " at ");
							return e.displayName && u.includes("<anonymous>") && (u = u.replace("<anonymous>", e.displayName)), u;
						}
					while (1 <= r && 0 <= i);
					break;
				}
			}
		} finally {
			ze = !1, Error.prepareStackTrace = n;
		}
		return (n = e ? e.displayName || e.name : "") ? Re(n) : "";
	}
	function Ve(e, t) {
		switch (e.tag) {
			case 26:
			case 27:
			case 5: return Re(e.type);
			case 16: return Re("Lazy");
			case 13: return e.child !== t && t !== null ? Re("Suspense Fallback") : Re("Suspense");
			case 19: return Re("SuspenseList");
			case 0:
			case 15: return Be(e.type, !1);
			case 11: return Be(e.type.render, !1);
			case 1: return Be(e.type, !0);
			case 31: return Re("Activity");
			case 30: return Re("ViewTransition");
			default: return "";
		}
	}
	function He(e) {
		try {
			var t = "", n = null;
			do
				t += Ve(e, n), n = e, e = e.return;
			while (e);
			return t;
		} catch (e) {
			return "\nError generating stack: " + e.message + "\n" + e.stack;
		}
	}
	var Ue = Object.prototype.hasOwnProperty, We = t.unstable_scheduleCallback, Ge = t.unstable_cancelCallback, Ke = t.unstable_shouldYield, qe = t.unstable_requestPaint, Je = t.unstable_now, Ye = t.unstable_getCurrentPriorityLevel, Xe = t.unstable_ImmediatePriority, Ze = t.unstable_UserBlockingPriority, Qe = t.unstable_NormalPriority, $e = t.unstable_LowPriority, et = t.unstable_IdlePriority, tt = t.log, nt = t.unstable_setDisableYieldValue, rt = null, it = null;
	function at(e) {
		if (typeof tt == "function" && nt(e), it && typeof it.setStrictMode == "function") try {
			it.setStrictMode(rt, e);
		} catch {}
	}
	var ot = Math.clz32 ? Math.clz32 : lt, st = Math.log, ct = Math.LN2;
	function lt(e) {
		return e >>>= 0, e === 0 ? 32 : 31 - (st(e) / ct | 0) | 0;
	}
	var ut = 256, dt = 262144, ft = 4194304;
	function pt(e) {
		var t = e & 42;
		if (t !== 0) return t;
		switch (e & -e) {
			case 1: return 1;
			case 2: return 2;
			case 4: return 4;
			case 8: return 8;
			case 16: return 16;
			case 32: return 32;
			case 64: return 64;
			case 128: return 128;
			case 256:
			case 512:
			case 1024:
			case 2048:
			case 4096:
			case 8192:
			case 16384:
			case 32768:
			case 65536:
			case 131072: return e & -e;
			case 262144:
			case 524288:
			case 1048576:
			case 2097152: return e & 3932160;
			case 4194304:
			case 8388608:
			case 16777216:
			case 33554432: return e & 62914560;
			case 67108864: return 67108864;
			case 0x8000000: return 0x8000000;
			case 268435456: return 268435456;
			case 536870912: return 536870912;
			case 0x40000000: return 0;
			default: return e;
		}
	}
	function mt(e, t, n) {
		var r = e.pendingLanes;
		if (r === 0) return 0;
		var i = 0, a = e.suspendedLanes, o = e.pingedLanes;
		e = e.warmLanes;
		var s = r & 0x7ffffff;
		return s === 0 ? (s = r & ~a, s === 0 ? o === 0 ? n || (n = r & ~e, n !== 0 && (i = pt(n))) : i = pt(o) : i = pt(s)) : (r = s & ~a, r === 0 ? (o &= s, o === 0 ? n || (n = s & ~e, n !== 0 && (i = pt(n))) : i = pt(o)) : i = pt(r)), i === 0 ? 0 : t !== 0 && t !== i && (t & a) === 0 && (a = i & -i, n = t & -t, a >= n || a === 32 && n & 4194048) ? t : i;
	}
	function ht(e, t) {
		return (e.pendingLanes & ~(e.suspendedLanes & ~e.pingedLanes) & t) === 0;
	}
	function gt(e, t) {
		t & 8 && (t |= t & 32);
		var n = e.entangledLanes;
		if (n !== 0) for (e = e.entanglements, n &= t; 0 < n;) {
			var r = 31 - ot(n), i = 1 << r;
			t |= e[r], n &= ~i;
		}
		return t;
	}
	function _t(e, t) {
		switch (e) {
			case 1:
			case 2:
			case 4:
			case 8:
			case 64: return t + 250;
			case 16:
			case 32:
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
			case 2097152: return t + 5e3;
			default: return -1;
		}
	}
	function vt() {
		var e = ft;
		return ft <<= 1, !(ft & 62914560) && (ft = 4194304), e;
	}
	function yt(e) {
		for (var t = [], n = 0; 31 > n; n++) t.push(e);
		return t;
	}
	function bt(e, t) {
		e.pendingLanes |= t, t !== 268435456 && (e.suspendedLanes = 0, e.pingedLanes = 0, e.warmLanes = 0);
	}
	function xt(e, t, n, r, i, a) {
		var o = e.pendingLanes;
		e.pendingLanes = n, e.suspendedLanes = 0, e.pingedLanes = 0, e.warmLanes = 0, e.expiredLanes &= n, e.entangledLanes &= n, e.errorRecoveryDisabledLanes &= n, e.shellSuspendCounter = 0;
		var s = e.entanglements, c = e.expirationTimes, l = e.hiddenUpdates;
		for (n = o & ~n; 0 < n;) {
			var u = 31 - ot(n), d = 1 << u;
			s[u] = 0, c[u] = -1;
			var f = l[u];
			if (f !== null) for (l[u] = null, u = 0; u < f.length; u++) {
				var p = f[u];
				p !== null && (p.lane &= -536870913);
			}
			n &= ~d;
		}
		r !== 0 && St(e, r, 0), a !== 0 && i === 0 && e.tag !== 0 && (e.suspendedLanes |= a & ~(o & ~t));
	}
	function St(e, t, n) {
		e.pendingLanes |= t, e.suspendedLanes &= ~t;
		var r = 31 - ot(t);
		e.entangledLanes |= t, e.entanglements[r] = e.entanglements[r] | 0x40000000 | n & 261930;
	}
	function Ct(e, t) {
		var n = e.entangledLanes |= t;
		for (e = e.entanglements; n;) {
			var r = 31 - ot(n), i = 1 << r;
			i & t | e[r] & t && (e[r] |= t), n &= ~i;
		}
	}
	function wt(e, t) {
		var n = t & -t;
		return n = n & 42 ? 1 : Tt(n), (n & (e.suspendedLanes | t)) === 0 ? n : 0;
	}
	function Tt(e) {
		switch (e) {
			case 2:
				e = 1;
				break;
			case 8:
				e = 4;
				break;
			case 32:
				e = 16;
				break;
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
				e = 128;
				break;
			case 268435456:
				e = 0x8000000;
				break;
			default: e = 0;
		}
		return e;
	}
	function Et(e) {
		return e &= -e, 2 < e ? 8 < e ? e & 0x7ffffff ? 32 : 268435456 : 8 : 2;
	}
	function Dt() {
		var e = A.p;
		return e === 0 ? (e = window.event, e === void 0 ? 32 : Ch(e.type)) : e;
	}
	function Ot(e, t) {
		var n = A.p;
		try {
			return A.p = e, t();
		} finally {
			A.p = n;
		}
	}
	var kt = Math.random().toString(36).slice(2), At = "__reactFiber$" + kt, jt = "__reactProps$" + kt, Mt = "__reactContainer$" + kt, Nt = "__reactEvents$" + kt, Pt = "__reactListeners$" + kt, Ft = "__reactHandles$" + kt, It = "__reactResources$" + kt, Lt = "__reactMarker$" + kt, Rt = "__reactLoad$" + kt;
	function zt(e) {
		delete e[At], delete e[jt], delete e[Pt], delete e[Ft];
	}
	function Bt(e) {
		var t;
		if (t = e[At]) return t;
		for (var n = e.parentNode; n;) {
			if (t = n[Mt] || n[At]) {
				if (n = t.alternate, t.child !== null || n !== null && n.child !== null) for (e = fm(e); e !== null;) {
					if (n = e[At]) return n;
					e = fm(e);
				}
				return t;
			}
			e = n, n = e.parentNode;
		}
		return null;
	}
	function Vt(e) {
		if (e = e[At] || e[Mt]) {
			var t = e.tag;
			if (t === 5 || t === 6 || t === 13 || t === 31 || t === 26 || t === 27 || t === 3) return e;
		}
		return null;
	}
	function Ht(e) {
		var t = e.tag;
		if (t === 5 || t === 26 || t === 27 || t === 6) return e.stateNode;
		throw Error(i(33));
	}
	function Ut(e) {
		var t = e[It];
		return t || (t = e[It] = {
			hoistableStyles: /* @__PURE__ */ new Map(),
			hoistableScripts: /* @__PURE__ */ new Map()
		}), t;
	}
	function Wt(e) {
		e[Lt] = !0;
	}
	function j(e) {
		e[Rt] = void 0;
	}
	var Gt = /* @__PURE__ */ new Set(), Kt = {};
	function qt(e, t) {
		Jt(e, t), Jt(e + "Capture", t);
	}
	function Jt(e, t) {
		for (Kt[e] = t, e = 0; e < t.length; e++) Gt.add(t[e]);
	}
	var Yt = RegExp("^[:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD][:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD\\-.0-9\\u00B7\\u0300-\\u036F\\u203F-\\u2040]*$"), Xt = {}, Zt = {};
	function Qt(e) {
		return Ue.call(Zt, e) ? !0 : Ue.call(Xt, e) ? !1 : Yt.test(e) ? Zt[e] = !0 : (Xt[e] = !0, !1);
	}
	var M = !1;
	function $t() {
		var e = M;
		return M = !1, e;
	}
	function en(e, t, n) {
		if (Qt(t)) {
			if (n === null) e.removeAttribute(t);
			else {
				switch (typeof n) {
					case "undefined":
					case "function":
					case "symbol":
						e.removeAttribute(t);
						return;
					case "boolean":
						var r = t.toLowerCase().slice(0, 5);
						if (r !== "data-" && r !== "aria-") {
							e.removeAttribute(t);
							return;
						}
				}
				e.setAttribute(t, n);
			}
		}
	}
	function tn(e, t, n) {
		if (n === null) e.removeAttribute(t);
		else {
			switch (typeof n) {
				case "undefined":
				case "function":
				case "symbol":
				case "boolean":
					e.removeAttribute(t);
					return;
			}
			e.setAttribute(t, n);
		}
	}
	function N(e, t, n, r) {
		if (r === null) e.removeAttribute(n);
		else {
			switch (typeof r) {
				case "undefined":
				case "function":
				case "symbol":
				case "boolean":
					e.removeAttribute(n);
					return;
			}
			e.setAttributeNS(t, n, r);
		}
	}
	function nn(e) {
		switch (typeof e) {
			case "bigint":
			case "boolean":
			case "number":
			case "string":
			case "undefined":
			case "object": return e;
			default: return "";
		}
	}
	function rn(e) {
		var t = e.type;
		return (e = e.nodeName) && e.toLowerCase() === "input" && (t === "checkbox" || t === "radio");
	}
	function an(e, t, n) {
		var r = Object.getOwnPropertyDescriptor(e.constructor.prototype, t);
		if (!e.hasOwnProperty(t) && r !== void 0 && typeof r.get == "function" && typeof r.set == "function") {
			var i = r.get, a = r.set;
			return Object.defineProperty(e, t, {
				configurable: !0,
				get: function() {
					return i.call(this);
				},
				set: function(e) {
					n = "" + e, a.call(this, e);
				}
			}), Object.defineProperty(e, t, { enumerable: r.enumerable }), {
				getValue: function() {
					return n;
				},
				setValue: function(e) {
					n = "" + e;
				},
				stopTracking: function() {
					e._valueTracker = null, delete e[t];
				}
			};
		}
	}
	function on(e) {
		if (!e._valueTracker) {
			var t = rn(e) ? "checked" : "value";
			e._valueTracker = an(e, t, "" + e[t]);
		}
	}
	function sn(e) {
		if (!e) return !1;
		var t = e._valueTracker;
		if (!t) return !0;
		var n = t.getValue(), r = "";
		return e && (r = rn(e) ? e.checked ? "true" : "false" : e.value), e = r, e !== n && (t.setValue(e), !0);
	}
	var cn = /[\n"\\]/g;
	function ln(e) {
		return e.replace(cn, function(e) {
			return "\\" + e.charCodeAt(0).toString(16) + " ";
		});
	}
	function un(e, t, n, r, i, a, o, s) {
		e.name = "", o != null && typeof o != "function" && typeof o != "symbol" && typeof o != "boolean" ? e.type = o : e.removeAttribute("type"), t == null ? o !== "submit" && o !== "reset" || e.removeAttribute("value") : o === "number" ? (t === 0 && e.value === "" || e.value != t) && (e.value = "" + nn(t)) : e.value !== "" + nn(t) && (e.value = "" + nn(t)), t == null ? n == null ? r != null && e.removeAttribute("value") : dn(e, nn(n)) : o === "number" && e.value == t ? dn(e, nn(e.value)) : dn(e, nn(t)), i == null && a != null && (e.defaultChecked = !!a), i != null && (e.checked = i && typeof i != "function" && typeof i != "symbol"), s != null && typeof s != "function" && typeof s != "symbol" && typeof s != "boolean" ? e.name = "" + nn(s) : e.removeAttribute("name");
	}
	function P(e, t, n, r, i, a, o, s) {
		if (a != null && typeof a != "function" && typeof a != "symbol" && typeof a != "boolean" && (e.type = a), t != null || n != null) {
			if (!(a !== "submit" && a !== "reset" || t != null)) {
				on(e);
				return;
			}
			n = n == null ? "" : "" + nn(n), t = t == null ? n : "" + nn(t), s || t === e.value || (e.value = t), e.defaultValue = t;
		}
		r = r ?? i, r = typeof r != "function" && typeof r != "symbol" && !!r, e.checked = s ? e.checked : !!r, e.defaultChecked = !!r, o != null && typeof o != "function" && typeof o != "symbol" && typeof o != "boolean" && (e.name = o), on(e);
	}
	function dn(e, t) {
		e.defaultValue !== "" + t && (e.defaultValue = "" + t);
	}
	function fn(e, t, n, r) {
		if (e = e.options, t) {
			t = {};
			for (var i = 0; i < n.length; i++) t["$" + n[i]] = !0;
			for (n = 0; n < e.length; n++) i = t.hasOwnProperty("$" + e[n].value), e[n].selected !== i && (e[n].selected = i), i && r && (e[n].defaultSelected = !0);
		} else {
			for (n = "" + nn(n), t = null, i = 0; i < e.length; i++) {
				if (e[i].value === n) {
					e[i].selected = !0, r && (e[i].defaultSelected = !0);
					return;
				}
				t !== null || e[i].disabled || (t = e[i]);
			}
			t !== null && (t.selected = !0);
		}
	}
	function pn(e, t, n) {
		t != null && (t = "" + nn(t), t !== e.value && (e.value = t), n == null) ? e.defaultValue !== t && (e.defaultValue = t) : e.defaultValue = n == null ? "" : "" + nn(n);
	}
	function mn(e, t, n, r) {
		if (t == null) {
			if (r != null) {
				if (n != null) throw Error(i(92));
				if (xe(r)) {
					if (1 < r.length) throw Error(i(93));
					r = r[0];
				}
				n = r;
			}
			n ?? (n = ""), t = n;
		}
		n = nn(t), e.defaultValue = n, r = e.textContent, r === n && r !== "" && r !== null && (e.value = r), on(e);
	}
	function hn(e, t) {
		if (t) {
			var n = e.firstChild;
			if (n && n === e.lastChild && n.nodeType === 3) {
				n.nodeValue = t;
				return;
			}
		}
		e.textContent = t;
	}
	var gn = new Set("animationIterationCount aspectRatio borderImageOutset borderImageSlice borderImageWidth boxFlex boxFlexGroup boxOrdinalGroup columnCount columns flex flexGrow flexPositive flexShrink flexNegative flexOrder gridArea gridRow gridRowEnd gridRowSpan gridRowStart gridColumn gridColumnEnd gridColumnSpan gridColumnStart fontWeight lineClamp lineHeight opacity order orphans scale tabSize widows zIndex zoom fillOpacity floodOpacity stopOpacity strokeDasharray strokeDashoffset strokeMiterlimit strokeOpacity strokeWidth MozAnimationIterationCount MozBoxFlex MozBoxFlexGroup MozLineClamp msAnimationIterationCount msFlex msZoom msFlexGrow msFlexNegative msFlexOrder msFlexPositive msFlexShrink msGridColumn msGridColumnSpan msGridRow msGridRowSpan WebkitAnimationIterationCount WebkitBoxFlex WebKitBoxFlexGroup WebkitBoxOrdinalGroup WebkitColumnCount WebkitColumns WebkitFlex WebkitFlexGrow WebkitFlexPositive WebkitFlexShrink WebkitLineClamp".split(" "));
	function _n(e, t, n) {
		var r = t.indexOf("--") === 0;
		n == null || typeof n == "boolean" || n === "" ? r ? e.setProperty(t, "") : t === "float" ? e.cssFloat = "" : e[t] = "" : r ? e.setProperty(t, n) : typeof n != "number" || n === 0 || gn.has(t) ? t === "float" ? e.cssFloat = n : e[t] = ("" + n).trim() : e[t] = n + "px";
	}
	function vn(e, t, n) {
		if (t != null && typeof t != "object") throw Error(i(62));
		if (e = e.style, n != null) {
			for (var r in n) !n.hasOwnProperty(r) || t != null && t.hasOwnProperty(r) || (r.indexOf("--") === 0 ? e.setProperty(r, "") : r === "float" ? e.cssFloat = "" : e[r] = "", M = !0);
			for (var a in t) r = t[a], t.hasOwnProperty(a) && n[a] !== r && (_n(e, a, r), M = !0);
		} else for (var o in t) t.hasOwnProperty(o) && _n(e, o, t[o]);
	}
	function yn(e) {
		if (e.indexOf("-") === -1) return !1;
		switch (e) {
			case "annotation-xml":
			case "color-profile":
			case "font-face":
			case "font-face-src":
			case "font-face-uri":
			case "font-face-format":
			case "font-face-name":
			case "missing-glyph": return !1;
			default: return !0;
		}
	}
	var bn = /* @__PURE__ */ new Map([
		["acceptCharset", "accept-charset"],
		["htmlFor", "for"],
		["httpEquiv", "http-equiv"],
		["crossOrigin", "crossorigin"],
		["accentHeight", "accent-height"],
		["alignmentBaseline", "alignment-baseline"],
		["arabicForm", "arabic-form"],
		["baselineShift", "baseline-shift"],
		["capHeight", "cap-height"],
		["clipPath", "clip-path"],
		["clipRule", "clip-rule"],
		["colorInterpolation", "color-interpolation"],
		["colorInterpolationFilters", "color-interpolation-filters"],
		["colorProfile", "color-profile"],
		["colorRendering", "color-rendering"],
		["dominantBaseline", "dominant-baseline"],
		["enableBackground", "enable-background"],
		["fillOpacity", "fill-opacity"],
		["fillRule", "fill-rule"],
		["floodColor", "flood-color"],
		["floodOpacity", "flood-opacity"],
		["fontFamily", "font-family"],
		["fontSize", "font-size"],
		["fontSizeAdjust", "font-size-adjust"],
		["fontStretch", "font-stretch"],
		["fontStyle", "font-style"],
		["fontVariant", "font-variant"],
		["fontWeight", "font-weight"],
		["glyphName", "glyph-name"],
		["glyphOrientationHorizontal", "glyph-orientation-horizontal"],
		["glyphOrientationVertical", "glyph-orientation-vertical"],
		["horizAdvX", "horiz-adv-x"],
		["horizOriginX", "horiz-origin-x"],
		["imageRendering", "image-rendering"],
		["letterSpacing", "letter-spacing"],
		["lightingColor", "lighting-color"],
		["markerEnd", "marker-end"],
		["markerMid", "marker-mid"],
		["markerStart", "marker-start"],
		["maskType", "mask-type"],
		["overlinePosition", "overline-position"],
		["overlineThickness", "overline-thickness"],
		["paintOrder", "paint-order"],
		["panose-1", "panose-1"],
		["pointerEvents", "pointer-events"],
		["renderingIntent", "rendering-intent"],
		["shapeRendering", "shape-rendering"],
		["stopColor", "stop-color"],
		["stopOpacity", "stop-opacity"],
		["strikethroughPosition", "strikethrough-position"],
		["strikethroughThickness", "strikethrough-thickness"],
		["strokeDasharray", "stroke-dasharray"],
		["strokeDashoffset", "stroke-dashoffset"],
		["strokeLinecap", "stroke-linecap"],
		["strokeLinejoin", "stroke-linejoin"],
		["strokeMiterlimit", "stroke-miterlimit"],
		["strokeOpacity", "stroke-opacity"],
		["strokeWidth", "stroke-width"],
		["textAnchor", "text-anchor"],
		["textDecoration", "text-decoration"],
		["textRendering", "text-rendering"],
		["transformOrigin", "transform-origin"],
		["underlinePosition", "underline-position"],
		["underlineThickness", "underline-thickness"],
		["unicodeBidi", "unicode-bidi"],
		["unicodeRange", "unicode-range"],
		["unitsPerEm", "units-per-em"],
		["vAlphabetic", "v-alphabetic"],
		["vHanging", "v-hanging"],
		["vIdeographic", "v-ideographic"],
		["vMathematical", "v-mathematical"],
		["vectorEffect", "vector-effect"],
		["vertAdvY", "vert-adv-y"],
		["vertOriginX", "vert-origin-x"],
		["vertOriginY", "vert-origin-y"],
		["wordSpacing", "word-spacing"],
		["writingMode", "writing-mode"],
		["xmlnsXlink", "xmlns:xlink"],
		["xHeight", "x-height"]
	]), xn = /^[\u0000-\u001F ]*j[\r\n\t]*a[\r\n\t]*v[\r\n\t]*a[\r\n\t]*s[\r\n\t]*c[\r\n\t]*r[\r\n\t]*i[\r\n\t]*p[\r\n\t]*t[\r\n\t]*:/i;
	function Sn(e) {
		return xn.test("" + e) ? "javascript:throw new Error('React has blocked a javascript: URL as a security precaution.')" : e;
	}
	function Cn() {}
	var wn = null;
	function Tn(e) {
		return e = e.target || e.srcElement || window, e.correspondingUseElement && (e = e.correspondingUseElement), e.nodeType === 3 ? e.parentNode : e;
	}
	var En = null, Dn = null;
	function On(e) {
		var t = Vt(e);
		if (t && (e = t.stateNode)) {
			var n = e[jt] || null;
			switch (e = t.stateNode, t.type) {
				case "input":
					if (un(e, n.value, n.defaultValue, n.defaultValue, n.checked, n.defaultChecked, n.type, n.name), t = n.name, n.type === "radio" && t != null) {
						for (n = e; n.parentNode;) n = n.parentNode;
						for (n = n.querySelectorAll("input[name=\"" + ln("" + t) + "\"][type=\"radio\"]"), t = 0; t < n.length; t++) {
							var r = n[t];
							if (r !== e && r.form === e.form) {
								var a = r[jt] || null;
								if (!a) throw Error(i(90));
								un(r, a.value, a.defaultValue, a.defaultValue, a.checked, a.defaultChecked, a.type, a.name);
							}
						}
						for (t = 0; t < n.length; t++) r = n[t], r.form === e.form && sn(r);
					}
					break;
				case "textarea":
					pn(e, n.value, n.defaultValue);
					break;
				case "select": t = n.value, t != null && fn(e, !!n.multiple, t, !1);
			}
		}
	}
	var kn = !1;
	function An(e, t, n) {
		if (kn) return e(t, n);
		kn = !0;
		try {
			return e(t);
		} finally {
			if (kn = !1, (En !== null || Dn !== null) && (zd(), En && (t = En, e = Dn, Dn = En = null, On(t), e))) for (t = 0; t < e.length; t++) On(e[t]);
		}
	}
	function F(e, t) {
		var n = e.stateNode;
		if (n === null) return null;
		var r = n[jt] || null;
		if (r === null) return null;
		switch (n = r[t], t) {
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
				(r = !r.disabled) || (e = e.type, r = e !== "button" && e !== "input" && e !== "select" && e !== "textarea"), e = !r;
				break;
			default: e = !1;
		}
		if (e) return null;
		if (n && typeof n != "function") throw Error(i(231, t, typeof n));
		return n;
	}
	var jn = typeof window < "u" && window.document !== void 0 && window.document.createElement !== void 0, I = !1;
	if (jn) try {
		var Mn = {};
		Object.defineProperty(Mn, "passive", { get: function() {
			I = !0;
		} }), window.addEventListener("test", Mn, Mn), window.removeEventListener("test", Mn, Mn);
	} catch {
		I = !1;
	}
	var Nn = null, L = null, Pn = null;
	function Fn() {
		if (Pn) return Pn;
		var e, t = L, n = t.length, r, i = "value" in Nn ? Nn.value : Nn.textContent, a = i.length;
		for (e = 0; e < n && t[e] === i[e]; e++);
		var o = n - e;
		for (r = 1; r <= o && t[n - r] === i[a - r]; r++);
		return Pn = i.slice(e, 1 < r ? 1 - r : void 0);
	}
	function In(e) {
		var t = e.keyCode;
		return "charCode" in e ? (e = e.charCode, e === 0 && t === 13 && (e = 13)) : e = t, e === 10 && (e = 13), 32 <= e || e === 13 ? e : 0;
	}
	function Ln() {
		return !0;
	}
	function Rn() {
		return !1;
	}
	function zn(e) {
		function t(t, n, r, i, a) {
			for (var o in this._reactName = t, this._targetInst = r, this.type = n, this.nativeEvent = i, this.target = a, this.currentTarget = null, e) e.hasOwnProperty(o) && (t = e[o], this[o] = t ? t(i) : i[o]);
			return this.isDefaultPrevented = (i.defaultPrevented == null ? !1 === i.returnValue : i.defaultPrevented) ? Ln : Rn, this.isPropagationStopped = Rn, this;
		}
		return T(t.prototype, {
			preventDefault: function() {
				this.defaultPrevented = !0;
				var e = this.nativeEvent;
				e && (e.preventDefault ? e.preventDefault() : typeof e.returnValue != "unknown" && (e.returnValue = !1), this.isDefaultPrevented = Ln);
			},
			stopPropagation: function() {
				var e = this.nativeEvent;
				e && (e.stopPropagation ? e.stopPropagation() : typeof e.cancelBubble != "unknown" && (e.cancelBubble = !0), this.isPropagationStopped = Ln);
			},
			persist: function() {},
			isPersistent: Ln
		}), t;
	}
	var Bn = {
		eventPhase: 0,
		bubbles: 0,
		cancelable: 0,
		timeStamp: function(e) {
			return e.timeStamp || Date.now();
		},
		defaultPrevented: 0,
		isTrusted: 0
	}, Vn = zn(Bn), Hn = T({}, Bn, {
		view: 0,
		detail: 0
	}), Un = zn(Hn), Wn, Gn, Kn, qn = T({}, Hn, {
		screenX: 0,
		screenY: 0,
		clientX: 0,
		clientY: 0,
		pageX: 0,
		pageY: 0,
		ctrlKey: 0,
		shiftKey: 0,
		altKey: 0,
		metaKey: 0,
		getModifierState: ir,
		button: 0,
		buttons: 0,
		relatedTarget: function(e) {
			return e.relatedTarget === void 0 ? e.fromElement === e.srcElement ? e.toElement : e.fromElement : e.relatedTarget;
		},
		movementX: function(e) {
			return "movementX" in e ? e.movementX : (e !== Kn && (Kn && e.type === "mousemove" ? (Wn = e.screenX - Kn.screenX, Gn = e.screenY - Kn.screenY) : Gn = Wn = 0, Kn = e), Wn);
		},
		movementY: function(e) {
			return "movementY" in e ? e.movementY : Gn;
		}
	}), Jn = zn(qn), Yn = zn(T({}, qn, { dataTransfer: 0 })), Xn = zn(T({}, Hn, { relatedTarget: 0 })), Zn = zn(T({}, Bn, {
		animationName: 0,
		elapsedTime: 0,
		pseudoElement: 0
	})), Qn = zn(T({}, Bn, { clipboardData: function(e) {
		return "clipboardData" in e ? e.clipboardData : window.clipboardData;
	} })), $n = zn(T({}, Bn, { data: 0 })), er = {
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
	}, tr = {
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
	}, nr = {
		Alt: "altKey",
		Control: "ctrlKey",
		Meta: "metaKey",
		Shift: "shiftKey"
	};
	function rr(e) {
		var t = this.nativeEvent;
		return t.getModifierState ? t.getModifierState(e) : (e = nr[e]) ? !!t[e] : !1;
	}
	function ir() {
		return rr;
	}
	var ar = zn(T({}, Hn, {
		key: function(e) {
			if (e.key) {
				var t = er[e.key] || e.key;
				if (t !== "Unidentified") return t;
			}
			return e.type === "keypress" ? (e = In(e), e === 13 ? "Enter" : String.fromCharCode(e)) : e.type === "keydown" || e.type === "keyup" ? tr[e.keyCode] || "Unidentified" : "";
		},
		code: 0,
		location: 0,
		ctrlKey: 0,
		shiftKey: 0,
		altKey: 0,
		metaKey: 0,
		repeat: 0,
		locale: 0,
		getModifierState: ir,
		charCode: function(e) {
			return e.type === "keypress" ? In(e) : 0;
		},
		keyCode: function(e) {
			return e.type === "keydown" || e.type === "keyup" ? e.keyCode : 0;
		},
		which: function(e) {
			return e.type === "keypress" ? In(e) : e.type === "keydown" || e.type === "keyup" ? e.keyCode : 0;
		}
	})), or = zn(T({}, qn, {
		pointerId: 0,
		width: 0,
		height: 0,
		pressure: 0,
		tangentialPressure: 0,
		tiltX: 0,
		tiltY: 0,
		twist: 0,
		pointerType: 0,
		isPrimary: 0
	})), sr = zn(T({}, Bn, { submitter: 0 })), cr = zn(T({}, Hn, {
		touches: 0,
		targetTouches: 0,
		changedTouches: 0,
		altKey: 0,
		metaKey: 0,
		ctrlKey: 0,
		shiftKey: 0,
		getModifierState: ir
	})), lr = zn(T({}, Bn, {
		propertyName: 0,
		elapsedTime: 0,
		pseudoElement: 0
	})), ur = zn(T({}, qn, {
		deltaX: function(e) {
			return "deltaX" in e ? e.deltaX : "wheelDeltaX" in e ? -e.wheelDeltaX : 0;
		},
		deltaY: function(e) {
			return "deltaY" in e ? e.deltaY : "wheelDeltaY" in e ? -e.wheelDeltaY : "wheelDelta" in e ? -e.wheelDelta : 0;
		},
		deltaZ: 0,
		deltaMode: 0
	})), dr = zn(T({}, Bn, {
		newState: 0,
		oldState: 0,
		source: 0
	})), fr = [
		9,
		13,
		27,
		32
	], pr = jn && "CompositionEvent" in window, mr = null;
	jn && "documentMode" in document && (mr = document.documentMode);
	var hr = jn && "TextEvent" in window && !mr, gr = jn && (!pr || mr && 8 < mr && 11 >= mr), _r = " ", vr = !1;
	function yr(e, t) {
		switch (e) {
			case "keyup": return fr.indexOf(t.keyCode) !== -1;
			case "keydown": return t.keyCode !== 229;
			case "keypress":
			case "mousedown":
			case "focusout": return !0;
			default: return !1;
		}
	}
	function br(e) {
		return e = e.detail, typeof e == "object" && "data" in e ? e.data : null;
	}
	var xr = !1;
	function Sr(e, t) {
		switch (e) {
			case "compositionend": return br(t);
			case "keypress": return t.which === 32 ? (vr = !0, _r) : null;
			case "textInput": return e = t.data, e === _r && vr ? null : e;
			default: return null;
		}
	}
	function Cr(e, t) {
		if (xr) return e === "compositionend" || !pr && yr(e, t) ? (e = Fn(), Pn = L = Nn = null, xr = !1, e) : null;
		switch (e) {
			case "paste": return null;
			case "keypress":
				if (!(t.ctrlKey || t.altKey || t.metaKey) || t.ctrlKey && t.altKey) {
					if (t.char && 1 < t.char.length) return t.char;
					if (t.which) return String.fromCharCode(t.which);
				}
				return null;
			case "compositionend": return gr && t.locale !== "ko" ? null : t.data;
			default: return null;
		}
	}
	var wr = {
		color: !0,
		date: !0,
		datetime: !0,
		"datetime-local": !0,
		email: !0,
		month: !0,
		number: !0,
		password: !0,
		range: !0,
		search: !0,
		tel: !0,
		text: !0,
		time: !0,
		url: !0,
		week: !0
	};
	function Tr(e) {
		var t = e && e.nodeName && e.nodeName.toLowerCase();
		return t === "input" ? !!wr[e.type] : t === "textarea";
	}
	function Er(e, t, n, r) {
		En ? Dn ? Dn.push(r) : Dn = [r] : En = r, t = Jf(t, "onChange"), 0 < t.length && (n = new Vn("onChange", "change", null, n, r), e.push({
			event: n,
			listeners: t
		}));
	}
	var R = null, Dr = null;
	function Or(e) {
		Vf(e, 0);
	}
	function kr(e) {
		if (sn(Ht(e))) return e;
	}
	function Ar(e, t) {
		if (e === "change") return t;
	}
	var jr = !1;
	if (jn) {
		var Mr;
		if (jn) {
			var Nr = "oninput" in document;
			if (!Nr) {
				var Pr = document.createElement("div");
				Pr.setAttribute("oninput", "return;"), Nr = typeof Pr.oninput == "function";
			}
			Mr = Nr;
		} else Mr = !1;
		jr = Mr && (!document.documentMode || 9 < document.documentMode);
	}
	function Fr() {
		R && (R.detachEvent("onpropertychange", Ir), Dr = R = null);
	}
	function Ir(e) {
		if (e.propertyName === "value" && kr(Dr)) {
			var t = [];
			Er(t, Dr, e, Tn(e)), An(Or, t);
		}
	}
	function Lr(e, t, n) {
		e === "focusin" ? (Fr(), R = t, Dr = n, R.attachEvent("onpropertychange", Ir)) : e === "focusout" && Fr();
	}
	function Rr(e) {
		if (e === "selectionchange" || e === "keyup" || e === "keydown") return kr(Dr);
	}
	function zr(e, t) {
		if (e === "click") return kr(t);
	}
	function Br(e, t) {
		if (e === "input" || e === "change") return kr(t);
	}
	function Vr(e, t) {
		return e === t && (e !== 0 || 1 / e == 1 / t) || e !== e && t !== t;
	}
	var Hr = typeof Object.is == "function" ? Object.is : Vr;
	function Ur(e, t) {
		if (Hr(e, t)) return !0;
		if (typeof e != "object" || !e || typeof t != "object" || !t) return !1;
		var n = Object.keys(e), r = Object.keys(t);
		if (n.length !== r.length) return !1;
		for (r = 0; r < n.length; r++) {
			var i = n[r];
			if (!Ue.call(t, i) || !Hr(e[i], t[i])) return !1;
		}
		return !0;
	}
	function Wr(e) {
		if (e = e || (typeof document < "u" ? document : void 0), e === void 0) return null;
		try {
			return e.activeElement || e.body;
		} catch {
			return e.body;
		}
	}
	function Gr(e) {
		for (; e && e.firstChild;) e = e.firstChild;
		return e;
	}
	function Kr(e, t) {
		var n = Gr(e);
		e = 0;
		for (var r; n;) {
			if (n.nodeType === 3) {
				if (r = e + n.textContent.length, e <= t && r >= t) return {
					node: n,
					offset: t - e
				};
				e = r;
			}
			e: {
				for (; n;) {
					if (n.nextSibling) {
						n = n.nextSibling;
						break e;
					}
					n = n.parentNode;
				}
				n = void 0;
			}
			n = Gr(n);
		}
	}
	function qr(e, t) {
		return e && t ? e === t ? !0 : e && e.nodeType === 3 ? !1 : t && t.nodeType === 3 ? qr(e, t.parentNode) : "contains" in e ? e.contains(t) : e.compareDocumentPosition ? !!(e.compareDocumentPosition(t) & 16) : !1 : !1;
	}
	function Jr(e) {
		e = e != null && e.ownerDocument != null && e.ownerDocument.defaultView != null ? e.ownerDocument.defaultView : window;
		for (var t = Wr(e.document); t instanceof e.HTMLIFrameElement;) {
			try {
				var n = typeof t.contentWindow.location.href == "string";
			} catch {
				n = !1;
			}
			if (n) e = t.contentWindow;
			else break;
			t = Wr(e.document);
		}
		return t;
	}
	function Yr(e) {
		var t = e && e.nodeName && e.nodeName.toLowerCase();
		return t && (t === "input" && (e.type === "text" || e.type === "search" || e.type === "tel" || e.type === "url" || e.type === "password") || t === "textarea" || e.contentEditable === "true");
	}
	var Xr = jn && "documentMode" in document && 11 >= document.documentMode, Zr = null, Qr = null, $r = null, ei = !1;
	function ti(e, t, n) {
		var r = n.window === n ? n.document : n.nodeType === 9 ? n : n.ownerDocument;
		ei || Zr == null || Zr !== Wr(r) || (r = Zr, "selectionStart" in r && Yr(r) ? r = {
			start: r.selectionStart,
			end: r.selectionEnd
		} : (r = (r.ownerDocument && r.ownerDocument.defaultView || window).getSelection(), r = {
			anchorNode: r.anchorNode,
			anchorOffset: r.anchorOffset,
			focusNode: r.focusNode,
			focusOffset: r.focusOffset
		}), $r && Ur($r, r) || ($r = r, r = Jf(Qr, "onSelect"), 0 < r.length && (t = new Vn("onSelect", "select", null, t, n), e.push({
			event: t,
			listeners: r
		}), t.target = Zr)));
	}
	function ni(e, t) {
		var n = {};
		return n[e.toLowerCase()] = t.toLowerCase(), n["Webkit" + e] = "webkit" + t, n["Moz" + e] = "moz" + t, n;
	}
	var ri = {
		animationend: ni("Animation", "AnimationEnd"),
		animationiteration: ni("Animation", "AnimationIteration"),
		animationstart: ni("Animation", "AnimationStart"),
		transitionrun: ni("Transition", "TransitionRun"),
		transitionstart: ni("Transition", "TransitionStart"),
		transitioncancel: ni("Transition", "TransitionCancel"),
		transitionend: ni("Transition", "TransitionEnd")
	}, ii = {}, ai = {};
	jn && (ai = document.createElement("div").style, "AnimationEvent" in window || (delete ri.animationend.animation, delete ri.animationiteration.animation, delete ri.animationstart.animation), "TransitionEvent" in window || delete ri.transitionend.transition);
	function oi(e) {
		if (ii[e]) return ii[e];
		if (!ri[e]) return e;
		var t = ri[e], n;
		for (n in t) if (t.hasOwnProperty(n) && n in ai) return ii[e] = t[n];
		return e;
	}
	var si = oi("animationend"), ci = oi("animationiteration"), li = oi("animationstart"), ui = oi("transitionrun"), di = oi("transitionstart"), fi = oi("transitioncancel"), pi = oi("transitionend"), mi = /* @__PURE__ */ new Map(), hi = "abort auxClick beforeToggle cancel canPlay canPlayThrough click close contextMenu copy cut drag dragEnd dragEnter dragExit dragLeave dragOver dragStart drop durationChange emptied encrypted ended error fullscreenChange fullscreenError gotPointerCapture input invalid keyDown keyPress keyUp load loadedData loadedMetadata loadStart lostPointerCapture mouseDown mouseMove mouseOut mouseOver mouseUp paste pause play playing pointerCancel pointerDown pointerMove pointerOut pointerOver pointerUp progress rateChange reset resize seeked seeking stalled submit suspend timeUpdate touchCancel touchEnd touchStart volumeChange scroll toggle touchMove waiting wheel".split(" ");
	hi.push("scrollEnd");
	function gi(e, t) {
		mi.set(e, t), qt(t, [e]);
	}
	var _i = 0;
	function vi(e, t) {
		if (e.name != null && e.name !== "auto") return e.name;
		if (t.autoName !== null) return t.autoName;
		e = bd.identifierPrefix;
		var n = _i++;
		return e = "_" + e + "t_" + n.toString(32) + "_", t.autoName = e;
	}
	function yi(e) {
		if (e == null || typeof e == "string") return e;
		var t = null, n = Od;
		if (n !== null) for (var r = 0; r < n.length; r++) {
			var i = e[n[r]];
			if (i != null) {
				if (i === "none") return "none";
				t = t == null ? i : t + (" " + i);
			}
		}
		return t ?? e.default;
	}
	function bi(e, t) {
		return e = yi(e), t = yi(t), t == null ? e === "auto" ? null : e : t === "auto" ? null : t;
	}
	var xi = typeof reportError == "function" ? reportError : function(e) {
		if (typeof window == "object" && typeof window.ErrorEvent == "function") {
			var t = new window.ErrorEvent("error", {
				bubbles: !0,
				cancelable: !0,
				message: typeof e == "object" && e && typeof e.message == "string" ? String(e.message) : String(e),
				error: e
			});
			if (!window.dispatchEvent(t)) return;
		} else if (typeof process == "object" && typeof process.emit == "function") {
			process.emit("uncaughtException", e);
			return;
		}
		console.error(e);
	}, Si = [], Ci = 0, wi = 0;
	function Ti() {
		for (var e = Ci, t = wi = Ci = 0; t < e;) {
			var n = Si[t];
			Si[t++] = null;
			var r = Si[t];
			Si[t++] = null;
			var i = Si[t];
			Si[t++] = null;
			var a = Si[t];
			if (Si[t++] = null, r !== null && i !== null) {
				var o = r.pending;
				o === null ? i.next = i : (i.next = o.next, o.next = i), r.pending = i;
			}
			a !== 0 && ki(n, i, a);
		}
	}
	function Ei(e, t, n, r) {
		Si[Ci++] = e, Si[Ci++] = t, Si[Ci++] = n, Si[Ci++] = r, wi |= r, e.lanes |= r, e = e.alternate, e !== null && (e.lanes |= r);
	}
	function Di(e, t, n, r) {
		return Ei(e, t, n, r), Ai(e);
	}
	function Oi(e, t) {
		return Ei(e, null, null, t), Ai(e);
	}
	function ki(e, t, n) {
		e.lanes |= n;
		var r = e.alternate;
		r !== null && (r.lanes |= n);
		for (var i = !1, a = e.return; a !== null;) a.childLanes |= n, r = a.alternate, r !== null && (r.childLanes |= n), a.tag === 22 && (e = a.stateNode, e === null || e._visibility & 1 || (i = !0)), e = a, a = a.return;
		return e.tag === 3 ? (a = e.stateNode, i && t !== null && (i = 31 - ot(n), e = a.hiddenUpdates, r = e[i], r === null ? e[i] = [t] : r.push(t), t.lane = n | 536870912), a) : null;
	}
	function Ai(e) {
		if (50 < kd) throw kd = 0, Ad = null, Error(i(185));
		for (var t = e.return; t !== null;) e = t, t = e.return;
		return e.tag === 3 ? e.stateNode : null;
	}
	var ji = {};
	function Mi(e, t, n, r) {
		this.tag = e, this.key = n, this.sibling = this.child = this.return = this.stateNode = this.type = this.elementType = null, this.index = 0, this.refCleanup = this.ref = null, this.pendingProps = t, this.dependencies = this.memoizedState = this.updateQueue = this.memoizedProps = null, this.mode = r, this.subtreeFlags = this.flags = 0, this.deletions = null, this.childLanes = this.lanes = 0, this.alternate = null;
	}
	function Ni(e, t, n, r) {
		return new Mi(e, t, n, r);
	}
	function Pi(e) {
		return e = e.prototype, !(!e || !e.isReactComponent);
	}
	function Fi(e, t) {
		var n = e.alternate;
		return n === null ? (n = Ni(e.tag, t, e.key, e.mode), n.elementType = e.elementType, n.type = e.type, n.stateNode = e.stateNode, n.alternate = e, e.alternate = n) : (n.pendingProps = t, n.type = e.type, n.flags = 0, n.subtreeFlags = 0, n.deletions = null), n.flags = e.flags & 0x47f00000, n.childLanes = e.childLanes, n.lanes = e.lanes, n.child = e.child, n.memoizedProps = e.memoizedProps, n.memoizedState = e.memoizedState, n.updateQueue = e.updateQueue, t = e.dependencies, n.dependencies = t === null ? null : {
			lanes: t.lanes,
			firstContext: t.firstContext
		}, n.sibling = e.sibling, n.index = e.index, n.ref = e.ref, n.refCleanup = e.refCleanup, n;
	}
	function Ii(e, t) {
		e.flags &= 0x47f00002;
		var n = e.alternate;
		return n === null ? (e.childLanes = 0, e.lanes = t, e.child = null, e.subtreeFlags = 0, e.memoizedProps = null, e.memoizedState = null, e.updateQueue = null, e.dependencies = null, e.stateNode = null) : (e.childLanes = n.childLanes, e.lanes = n.lanes, e.child = n.child, e.subtreeFlags = 0, e.deletions = null, e.memoizedProps = n.memoizedProps, e.memoizedState = n.memoizedState, e.updateQueue = n.updateQueue, e.type = n.type, t = n.dependencies, e.dependencies = t === null ? null : {
			lanes: t.lanes,
			firstContext: t.firstContext
		}), e;
	}
	function Li(e, t, n, r, a, o) {
		var s = 0;
		if (r = e, typeof r == "function") Pi(r) && (s = 1);
		else if (typeof r == "string") s = qm(e, n, Oe.current) ? 26 : e === "html" || e === "head" || e === "body" ? 27 : 5;
		else e: switch (r) {
			case pe: return e = Ni(31, n, t, a), e.elementType = pe, e.lanes = o, e;
			case ae: return Ri(n.children, a, o, t);
			case oe:
				s = 8, a |= 24;
				break;
			case se: return e = Ni(12, n, t, a | 2), e.elementType = se, e.lanes = o, e;
			case le: return e = Ni(13, n, t, a), e.elementType = le, e.lanes = o, e;
			case ue: return e = Ni(19, n, t, a), e.elementType = ue, e.lanes = o, e;
			case me:
			case ge: return e = a | 32, e = Ni(30, n, t, e), e.elementType = ge, e.lanes = o, e.stateNode = {
				autoName: null,
				paired: null,
				clones: null,
				ref: null
			}, e;
			default:
				if (typeof r == "object" && r) switch (r.$$typeof) {
					case E:
						s = 10;
						break e;
					case ce:
						s = 9;
						break e;
					case D:
						s = 11;
						break e;
					case de:
						s = 14;
						break e;
					case fe:
						s = 16, r = null;
						break e;
				}
				s = 29, n = Error(i(130, e === null ? "null" : typeof e, "")), r = null;
		}
		return t = Ni(s, n, t, a), t.elementType = e, t.type = r, t.lanes = o, t;
	}
	function Ri(e, t, n, r) {
		return e = Ni(7, e, r, t), e.lanes = n, e;
	}
	function zi(e, t, n) {
		return e = Ni(6, e, null, t), e.lanes = n, e;
	}
	function Bi(e) {
		var t = Ni(18, null, null, 0);
		return t.stateNode = e, t;
	}
	function Vi(e, t, n) {
		return t = Ni(4, e.children === null ? [] : e.children, e.key, t), t.lanes = n, t.stateNode = {
			containerInfo: e.containerInfo,
			pendingChildren: null,
			implementation: e.implementation
		}, t;
	}
	var Hi = /* @__PURE__ */ new WeakMap();
	function Ui(e, t) {
		if (typeof e == "object" && e) {
			var n = Hi.get(e);
			return n === void 0 ? (t = {
				value: e,
				source: t,
				stack: He(t)
			}, Hi.set(e, t), t) : n;
		}
		return {
			value: e,
			source: t,
			stack: He(t)
		};
	}
	var Wi = [], Gi = 0, Ki = null, qi = 0, Ji = [], Yi = 0, Xi = null, Zi = 1, Qi = "";
	function $i(e, t) {
		Wi[Gi++] = qi, Wi[Gi++] = Ki, Ki = e, qi = t;
	}
	function ea(e, t, n) {
		Ji[Yi++] = Zi, Ji[Yi++] = Qi, Ji[Yi++] = Xi, Xi = e;
		var r = Zi;
		e = Qi;
		var i = 32 - ot(r) - 1;
		r &= ~(1 << i), n += 1;
		var a = 32 - ot(t) + i;
		if (30 < a) {
			var o = i - i % 5;
			a = (r & (1 << o) - 1).toString(32), r >>= o, i -= o, Zi = 1 << 32 - ot(t) + i | n << i | r, Qi = a + e;
		} else Zi = 1 << a | n << i | r, Qi = e;
	}
	function ta(e) {
		e.return !== null && ($i(e, 1), ea(e, 1, 0));
	}
	function na(e) {
		for (; e === Ki;) Ki = Wi[--Gi], Wi[Gi] = null, qi = Wi[--Gi], Wi[Gi] = null;
		for (; e === Xi;) Xi = Ji[--Yi], Ji[Yi] = null, Qi = Ji[--Yi], Ji[Yi] = null, Zi = Ji[--Yi], Ji[Yi] = null;
	}
	function ra(e, t) {
		Ji[Yi++] = Zi, Ji[Yi++] = Qi, Ji[Yi++] = Xi, Zi = t.id, Qi = t.overflow, Xi = e;
	}
	var ia = null, z = null, B = !1, aa = null, oa = !1, sa = Error(i(519));
	function ca(e) {
		throw ma(Ui(Error(i(418, 1 < arguments.length && arguments[1] !== void 0 && arguments[1] ? "text" : "HTML", "")), e)), sa;
	}
	function la(e) {
		var t = e.stateNode, n = e.type, r = e.memoizedProps;
		switch (t[At] = e, t[jt] = r, n) {
			case "dialog":
				Q("cancel", t), Q("close", t);
				break;
			case "iframe":
			case "object":
			case "embed":
				Q("load", t);
				break;
			case "video":
			case "audio":
				for (n = 0; n < zf.length; n++) Q(zf[n], t);
				break;
			case "source":
				Q("error", t);
				break;
			case "img":
			case "image":
			case "link":
				Q("error", t), Q("load", t);
				break;
			case "details":
				Q("toggle", t);
				break;
			case "input":
				Q("invalid", t), P(t, r.value, r.defaultValue, r.checked, r.defaultChecked, r.type, r.name, !0);
				break;
			case "select":
				Q("invalid", t);
				break;
			case "textarea": Q("invalid", t), mn(t, r.value, r.defaultValue, r.children);
		}
		n = r.children, typeof n != "string" && typeof n != "number" && typeof n != "bigint" || t.textContent === "" + n || !0 === r.suppressHydrationWarning || ep(t.textContent, n) ? (r.popover != null && (Q("beforetoggle", t), Q("toggle", t)), r.onScroll != null && Q("scroll", t), r.onScrollEnd != null && Q("scrollend", t), r.onClick != null && (t.onclick = Cn), t = !0) : t = !1, t || ca(e, !0);
	}
	function ua(e) {
		for (ia = e.return; ia;) switch (ia.tag) {
			case 5:
			case 31:
			case 13:
				oa = !1;
				return;
			case 27:
			case 3:
				oa = !0;
				return;
			default: ia = ia.return;
		}
	}
	function da(e) {
		if (e !== ia) return !1;
		if (!B) return ua(e), B = !0, !1;
		var t = e.tag, n;
		if ((n = t !== 3 && t !== 27) && ((n = t === 5) && (n = e.type, n = n === "form" || n === "button" || pp(e.type, e.memoizedProps)), n = !n), n && z && ca(e), ua(e), t === 13) {
			if (e = e.memoizedState, e = e === null ? null : e.dehydrated, !e) throw Error(i(317));
			z = dm(e);
		} else if (t === 31) {
			if (e = e.memoizedState, e = e === null ? null : e.dehydrated, !e) throw Error(i(317));
			z = dm(e);
		} else t === 27 ? (t = z, Sp(e.type) ? (e = um, um = null, z = e) : z = t) : z = ia ? lm(e.stateNode.nextSibling) : null;
		return !0;
	}
	function fa() {
		z = ia = null, B = !1;
	}
	function pa() {
		var e = aa;
		return e !== null && (fd === null ? fd = e : fd.push.apply(fd, e), aa = null), e;
	}
	function ma(e) {
		aa === null ? aa = [e] : aa.push(e);
	}
	var ha = Te(null), ga = null, _a = null;
	function va(e, t, n) {
		De(ha, t._currentValue), t._currentValue = n;
	}
	function ya(e) {
		e._currentValue = ha.current, Ee(ha);
	}
	function ba(e, t, n) {
		for (; e !== null;) {
			var r = e.alternate;
			if ((e.childLanes & t) === t ? r !== null && (r.childLanes & t) !== t && (r.childLanes |= t) : (e.childLanes |= t, r !== null && (r.childLanes |= t)), e === n) break;
			e = e.return;
		}
	}
	function xa(e, t, n, r) {
		var a = e.child;
		for (a !== null && (a.return = e); a !== null;) {
			var o = a.dependencies;
			if (o !== null) {
				var s = a.child;
				o = o.firstContext;
				e: for (; o !== null;) {
					var c = o;
					o = a;
					for (var l = 0; l < t.length; l++) if (c.context === t[l]) {
						o.lanes |= n, c = o.alternate, c !== null && (c.lanes |= n), ba(o.return, n, e), r || (s = null);
						break e;
					}
					o = c.next;
				}
			} else if (a.tag === 18) {
				if (s = a.return, s === null) throw Error(i(341));
				s.lanes |= n, o = s.alternate, o !== null && (o.lanes |= n), ba(s, n, e), s = null;
			} else a.tag === 13 && a.memoizedState !== null && a.memoizedState.dehydrated === null ? (a.lanes |= n, s = a.alternate, s !== null && (s.lanes |= n), ba(a.return, n, e), s = a.child, s = s === null ? null : s.sibling) : s = a.child;
			if (s !== null) s.return = a;
			else for (s = a; s !== null;) {
				if (s === e) {
					s = null;
					break;
				}
				if (a = s.sibling, a !== null) {
					a.return = s.return, s = a;
					break;
				}
				s = s.return;
			}
			a = s;
		}
	}
	function Sa(e, t, n, r) {
		e = null;
		for (var a = t, o = !1; a !== null;) {
			if (!o) {
				if (a.flags & 524288) o = !0;
				else if (a.flags & 262144) break;
			}
			if (a.tag === 10) {
				var s = a.alternate;
				if (s === null) throw Error(i(387));
				if (s = s.memoizedProps, s !== null) {
					var c = a.type;
					Hr(a.pendingProps.value, s.value) || (e === null ? e = [c] : e.push(c));
				}
			} else if (a === je.current) {
				if (s = a.alternate, s === null) throw Error(i(387));
				s.memoizedState.memoizedState !== a.memoizedState.memoizedState && (e === null ? e = [sh] : e.push(sh));
			}
			a = a.return;
		}
		return e !== null && xa(t, e, n, r), t.flags |= 262144, e !== null;
	}
	function Ca(e) {
		for (e = e.firstContext; e !== null;) {
			if (!Hr(e.context._currentValue, e.memoizedValue)) return !0;
			e = e.next;
		}
		return !1;
	}
	function wa(e) {
		ga = e, _a = null, e = e.dependencies, e !== null && (e.firstContext = null);
	}
	function Ta(e) {
		return Da(ga, e);
	}
	function Ea(e, t) {
		return ga === null && wa(e), Da(e, t);
	}
	function Da(e, t) {
		var n = t._currentValue;
		if (t = {
			context: t,
			memoizedValue: n,
			next: null
		}, _a === null) {
			if (e === null) throw Error(i(308));
			_a = t, e.dependencies = {
				lanes: 0,
				firstContext: t
			}, e.flags |= 524288;
		} else _a = _a.next = t;
		return n;
	}
	var Oa = typeof AbortController < "u" ? AbortController : function() {
		var e = [], t = this.signal = {
			aborted: !1,
			addEventListener: function(t, n) {
				e.push(n);
			}
		};
		this.abort = function() {
			t.aborted = !0, e.forEach(function(e) {
				return e();
			});
		};
	}, ka = t.unstable_scheduleCallback, Aa = t.unstable_NormalPriority, V = {
		$$typeof: E,
		Consumer: null,
		Provider: null,
		_currentValue: null,
		_currentValue2: null,
		_threadCount: 0
	};
	function ja() {
		return {
			controller: new Oa(),
			data: /* @__PURE__ */ new Map(),
			refCount: 0
		};
	}
	function Ma(e) {
		e.refCount--, e.refCount === 0 && ka(Aa, function() {
			e.controller.abort();
		});
	}
	function Na(e, t) {
		if (e.pendingLanes & 4194048) {
			var n = e.transitionTypes;
			for (n === null && (n = e.transitionTypes = []), e = 0; e < t.length; e++) {
				var r = t[e];
				n.indexOf(r) === -1 && n.push(r);
			}
		}
	}
	var Pa = null;
	function Fa(e) {
		var t = e.transitionTypes;
		return e.transitionTypes = null, t;
	}
	var Ia = null, La = 0, Ra = 0, za = null;
	function Ba(e, t) {
		if (Ia === null) {
			var n = Ia = [];
			La = 0, Ra = Pf(), za = {
				status: "pending",
				value: void 0,
				then: function(e) {
					n.push(e);
				}
			};
		}
		return La++, t.then(Va, Va), t;
	}
	function Va() {
		if (--La === 0 && (Pa = null, Ia !== null)) {
			za !== null && (za.status = "fulfilled");
			var e = Ia;
			Ia = null, Ra = 0, za = null;
			for (var t = 0; t < e.length; t++) (0, e[t])();
		}
	}
	function Ha(e, t) {
		var n = [], r = {
			status: "pending",
			value: null,
			reason: null,
			then: function(e) {
				n.push(e);
			}
		};
		return e.then(function() {
			r.status = "fulfilled", r.value = t;
			for (var e = 0; e < n.length; e++) (0, n[e])(t);
		}, function(e) {
			for (r.status = "rejected", r.reason = e, e = 0; e < n.length; e++) (0, n[e])(void 0);
		}), r;
	}
	var Ua = k.S;
	k.S = function(e, t) {
		if (hd = Je(), typeof t == "object" && t && typeof t.then == "function" && Ba(e, t), Pa !== null) for (var n = bf; n !== null;) Na(n, Pa), n = n.next;
		if (n = e.types, n !== null) {
			for (var r = bf; r !== null;) Na(r, n), r = r.next;
			if (Ra !== 0) {
				r = Pa, r === null && (r = Pa = []);
				for (var i = 0; i < n.length; i++) {
					var a = n[i];
					r.indexOf(a) === -1 && r.push(a);
				}
			}
		}
		Ua !== null && Ua(e, t);
	};
	var Wa = Te(null);
	function Ga() {
		var e = Wa.current;
		return e === null ? $u.pooledCache : e;
	}
	function Ka(e, t) {
		t === null ? De(Wa, Wa.current) : De(Wa, t.pool);
	}
	function qa() {
		var e = Ga();
		return e === null ? null : {
			parent: V._currentValue,
			pool: e
		};
	}
	var Ja = Error(i(460)), Ya = Error(i(474)), Xa = Error(i(542)), Za = { then: function() {} };
	function Qa(e) {
		return e = e.status, e === "fulfilled" || e === "rejected";
	}
	function $a(e, t, n) {
		switch (n = e[n], n === void 0 ? e.push(t) : n !== t && (t.then(Cn, Cn), t = n), t.status) {
			case "fulfilled": return t.value;
			case "rejected": throw e = t.reason, ro(e), e === void 0 && !("reason" in t) ? Error(i(600)) : e;
			default:
				if (typeof t.status == "string") t.then(Cn, Cn);
				else {
					if (e = $u, e !== null && 100 < e.shellSuspendCounter) throw Error(i(482));
					e = t, e.status = "pending", e.then(function(e) {
						if (t.status === "pending") {
							var n = t;
							n.status = "fulfilled", n.value = e;
						}
					}, function(e) {
						if (t.status === "pending") {
							var n = t;
							n.status = "rejected", n.reason = e;
						}
					});
				}
				switch (t.status) {
					case "fulfilled": return t.value;
					case "rejected": throw e = t.reason, ro(e), e;
				}
				throw to = t, Ja;
		}
	}
	function eo(e) {
		try {
			return (0, e._init)(e._payload);
		} catch (e) {
			throw typeof e == "object" && e && typeof e.then == "function" ? (to = e, Ja) : e;
		}
	}
	var to = null;
	function no() {
		if (to === null) throw Error(i(459));
		var e = to;
		return to = null, e;
	}
	function ro(e) {
		if (e === Ja || e === Xa) throw Error(i(483));
	}
	var io = null, ao = 0;
	function oo(e) {
		var t = ao;
		return ao += 1, io === null && (io = []), $a(io, e, t);
	}
	function so(e, t) {
		t = t.props.ref, e.ref = t === void 0 ? null : t;
	}
	function co(e, t) {
		throw t.$$typeof === ne ? Error(i(525)) : (e = Object.prototype.toString.call(t), Error(i(31, e === "[object Object]" ? "object with keys {" + Object.keys(t).join(", ") + "}" : e)));
	}
	function lo(e) {
		function t(t, n) {
			if (e) {
				var r = t.deletions;
				r === null ? (t.deletions = [n], t.flags |= 16) : r.push(n);
			}
		}
		function n(n, r) {
			if (!e) return null;
			for (; r !== null;) t(n, r), r = r.sibling;
			return null;
		}
		function r(e) {
			for (var t = /* @__PURE__ */ new Map(); e !== null;) e.key === null ? t.set(e.index, e) : t.set(e.key, e), e = e.sibling;
			return t;
		}
		function a(e, t) {
			return e = Fi(e, t), e.index = 0, e.sibling = null, e;
		}
		function o(t, n, r) {
			return t.index = r, e ? (r = t.alternate, r === null ? (t.flags |= 0x8000002, n) : (r = r.index, r < n ? (t.flags |= 2, n) : r)) : (t.flags |= 1048576, n);
		}
		function s(t) {
			return e && t.alternate === null && (t.flags |= 0x8000002), t;
		}
		function c(e, t, n, r) {
			return t === null || t.tag !== 6 ? (t = zi(n, e.mode, r), t.return = e, t) : (t = a(t, n), t.return = e, t);
		}
		function l(e, t, n, r) {
			var i = n.type;
			return i === ae ? (e = d(e, t, n.props.children, r, n.key), so(e, n), e) : t !== null && (t.elementType === i || typeof i == "object" && i && i.$$typeof === fe && eo(i) === t.type) ? (t = a(t, n.props), so(t, n), t.return = e, t) : (t = Li(n.type, n.key, n.props, null, e.mode, r), so(t, n), t.return = e, t);
		}
		function u(e, t, n, r) {
			return t === null || t.tag !== 4 || t.stateNode.containerInfo !== n.containerInfo || t.stateNode.implementation !== n.implementation ? (t = Vi(n, e.mode, r), t.return = e, t) : (t = a(t, n.children || []), t.return = e, t);
		}
		function d(e, t, n, r, i) {
			return t === null || t.tag !== 7 ? (t = Ri(n, e.mode, r, i), t.return = e, t) : (t = a(t, n), t.return = e, t);
		}
		function f(e, t, n) {
			if (typeof t == "string" && t !== "" || typeof t == "number" || typeof t == "bigint") return t = zi("" + t, e.mode, n), t.return = e, t;
			if (typeof t == "object" && t) {
				switch (t.$$typeof) {
					case re: return n = Li(t.type, t.key, t.props, null, e.mode, n), so(n, t), n.return = e, n;
					case ie: return t = Vi(t, e.mode, n), t.return = e, t;
					case fe: return t = eo(t), f(e, t, n);
				}
				if (xe(t) || ve(t)) return t = Ri(t, e.mode, n, null), t.return = e, t;
				if (typeof t.then == "function") return f(e, oo(t), n);
				if (t.$$typeof === E) return f(e, Ea(e, t), n);
				co(e, t);
			}
			return null;
		}
		function p(e, t, n, r) {
			var i = t === null ? null : t.key;
			if (typeof n == "string" && n !== "" || typeof n == "number" || typeof n == "bigint") return i === null ? c(e, t, "" + n, r) : null;
			if (typeof n == "object" && n) {
				switch (n.$$typeof) {
					case re: return n.key === i ? l(e, t, n, r) : null;
					case ie: return n.key === i ? u(e, t, n, r) : null;
					case fe: return n = eo(n), p(e, t, n, r);
				}
				if (xe(n) || ve(n)) return i === null ? d(e, t, n, r, null) : null;
				if (typeof n.then == "function") return p(e, t, oo(n), r);
				if (n.$$typeof === E) return p(e, t, Ea(e, n), r);
				co(e, n);
			}
			return null;
		}
		function m(e, t, n, r, i) {
			if (typeof r == "string" && r !== "" || typeof r == "number" || typeof r == "bigint") return e = e.get(n) || null, c(t, e, "" + r, i);
			if (typeof r == "object" && r) {
				switch (r.$$typeof) {
					case re: return e = e.get(r.key === null ? n : r.key) || null, l(t, e, r, i);
					case ie: return e = e.get(r.key === null ? n : r.key) || null, u(t, e, r, i);
					case fe: return r = eo(r), m(e, t, n, r, i);
				}
				if (xe(r) || ve(r)) return e = e.get(n) || null, d(t, e, r, i, null);
				if (typeof r.then == "function") return m(e, t, n, oo(r), i);
				if (r.$$typeof === E) return m(e, t, n, Ea(t, r), i);
				co(t, r);
			}
			return null;
		}
		function h(i, a, s, c) {
			for (var l = null, u = null, d = a, h = a = 0, g = null; d !== null && h < s.length; h++) {
				d.index > h ? (g = d, d = null) : g = d.sibling;
				var _ = p(i, d, s[h], c);
				if (_ === null) {
					d === null && (d = g);
					break;
				}
				e && d && _.alternate === null && t(i, d), a = o(_, a, h), u === null ? l = _ : u.sibling = _, u = _, d = g;
			}
			if (h === s.length) return n(i, d), B && $i(i, h), l;
			if (d === null) {
				for (; h < s.length; h++) d = f(i, s[h], c), d !== null && (a = o(d, a, h), u === null ? l = d : u.sibling = d, u = d);
				return B && $i(i, h), l;
			}
			for (d = r(d); h < s.length; h++) g = m(d, i, h, s[h], c), g !== null && (e && (_ = g.alternate, _ !== null && d.delete(_.key === null ? h : _.key)), a = o(g, a, h), u === null ? l = g : u.sibling = g, u = g);
			return e && d.forEach(function(e) {
				return t(i, e);
			}), B && $i(i, h), l;
		}
		function g(a, s, c, l) {
			if (c == null) throw Error(i(151));
			for (var u = null, d = null, h = s, g = s = 0, _ = null, v = c.next(); h !== null && !v.done; g++, v = c.next()) {
				h.index > g ? (_ = h, h = null) : _ = h.sibling;
				var y = p(a, h, v.value, l);
				if (y === null) {
					h === null && (h = _);
					break;
				}
				e && h && y.alternate === null && t(a, h), s = o(y, s, g), d === null ? u = y : d.sibling = y, d = y, h = _;
			}
			if (v.done) return n(a, h), B && $i(a, g), u;
			if (h === null) {
				for (; !v.done; g++, v = c.next()) v = f(a, v.value, l), v !== null && (s = o(v, s, g), d === null ? u = v : d.sibling = v, d = v);
				return B && $i(a, g), u;
			}
			for (h = r(h); !v.done; g++, v = c.next()) v = m(h, a, g, v.value, l), v !== null && (e && (_ = v.alternate, _ !== null && h.delete(_.key === null ? g : _.key)), s = o(v, s, g), d === null ? u = v : d.sibling = v, d = v);
			return e && h.forEach(function(e) {
				return t(a, e);
			}), B && $i(a, g), u;
		}
		function _(e, r, o, c) {
			if (typeof o == "object" && o && o.type === ae && o.key === null && o.props.ref === void 0 && (o = o.props.children), typeof o == "object" && o) {
				switch (o.$$typeof) {
					case re:
						e: {
							for (var l = o.key; r !== null;) {
								if (r.key === l) {
									if (l = o.type, l === ae) {
										if (r.tag === 7) {
											n(e, r.sibling), c = a(r, o.props.children), so(c, o), c.return = e, e = c;
											break e;
										}
									} else if (r.elementType === l || typeof l == "object" && l && l.$$typeof === fe && eo(l) === r.type) {
										n(e, r.sibling), c = a(r, o.props), so(c, o), c.return = e, e = c;
										break e;
									}
									n(e, r);
									break;
								}
								t(e, r), r = r.sibling;
							}
							o.type === ae ? (c = Ri(o.props.children, e.mode, c, o.key), so(c, o), c.return = e, e = c) : (c = Li(o.type, o.key, o.props, null, e.mode, c), so(c, o), c.return = e, e = c);
						}
						return s(e);
					case ie:
						e: {
							for (l = o.key; r !== null;) {
								if (r.key === l) {
									if (r.tag === 4 && r.stateNode.containerInfo === o.containerInfo && r.stateNode.implementation === o.implementation) {
										n(e, r.sibling), c = a(r, o.children || []), c.return = e, e = c;
										break e;
									}
									n(e, r);
									break;
								}
								t(e, r), r = r.sibling;
							}
							c = Vi(o, e.mode, c), c.return = e, e = c;
						}
						return s(e);
					case fe: return o = eo(o), _(e, r, o, c);
				}
				if (xe(o)) return h(e, r, o, c);
				if (ve(o)) {
					if (l = ve(o), typeof l != "function") throw Error(i(150));
					return o = l.call(o), g(e, r, o, c);
				}
				if (typeof o.then == "function") return _(e, r, oo(o), c);
				if (o.$$typeof === E) return _(e, r, Ea(e, o), c);
				co(e, o);
			}
			return typeof o == "string" && o !== "" || typeof o == "number" || typeof o == "bigint" ? (o = "" + o, r !== null && r.tag === 6 ? (n(e, r.sibling), c = a(r, o), c.return = e, e = c) : (n(e, r), c = zi(o, e.mode, c), c.return = e, e = c), s(e)) : n(e, r);
		}
		return function(e, t, n, r) {
			try {
				ao = 0;
				var i = _(e, t, n, r);
				return io = null, i;
			} catch (t) {
				if (t === Ja || t === Xa) throw t;
				var a = Ni(29, t, null, e.mode);
				return a.lanes = r, a.return = e, a;
			}
		};
	}
	var uo = lo(!0), fo = lo(!1), po = !1;
	function mo(e) {
		e.updateQueue = {
			baseState: e.memoizedState,
			firstBaseUpdate: null,
			lastBaseUpdate: null,
			shared: {
				pending: null,
				lanes: 0,
				hiddenCallbacks: null
			},
			callbacks: null
		};
	}
	function ho(e, t) {
		e = e.updateQueue, t.updateQueue === e && (t.updateQueue = {
			baseState: e.baseState,
			firstBaseUpdate: e.firstBaseUpdate,
			lastBaseUpdate: e.lastBaseUpdate,
			shared: e.shared,
			callbacks: null
		});
	}
	function go(e) {
		return {
			lane: e,
			tag: 0,
			payload: null,
			callback: null,
			next: null
		};
	}
	function _o(e, t, n) {
		var r = e.updateQueue;
		if (r === null) return null;
		if (r = r.shared, q & 2) {
			var i = r.pending;
			return i === null ? t.next = t : (t.next = i.next, i.next = t), r.pending = t, t = Ai(e), ki(e, null, n), t;
		}
		return Ei(e, r, t, n), Ai(e);
	}
	function vo(e, t, n) {
		if (t = t.updateQueue, t !== null && (t = t.shared, n & 4194048)) {
			var r = t.lanes;
			r &= e.pendingLanes, n |= r, t.lanes = n, Ct(e, n);
		}
	}
	function yo(e, t) {
		var n = e.updateQueue, r = e.alternate;
		if (r !== null && (r = r.updateQueue, n === r)) {
			var i = null, a = null;
			if (n = n.firstBaseUpdate, n !== null) {
				do {
					var o = {
						lane: n.lane,
						tag: n.tag,
						payload: n.payload,
						callback: null,
						next: null
					};
					a === null ? i = a = o : a = a.next = o, n = n.next;
				} while (n !== null);
				a === null ? i = a = t : a = a.next = t;
			} else i = a = t;
			n = {
				baseState: r.baseState,
				firstBaseUpdate: i,
				lastBaseUpdate: a,
				shared: r.shared,
				callbacks: r.callbacks
			}, e.updateQueue = n;
		} else e = n.lastBaseUpdate, e === null ? n.firstBaseUpdate = t : e.next = t, n.lastBaseUpdate = t;
	}
	var bo = !1;
	function xo() {
		if (bo) {
			var e = za;
			if (e !== null) throw e;
		}
	}
	function So(e, t, n, r) {
		bo = !1;
		var i = e.updateQueue;
		po = !1;
		var a = i.firstBaseUpdate, o = i.lastBaseUpdate, s = i.shared.pending;
		if (s !== null) {
			i.shared.pending = null;
			var c = s, l = c.next;
			c.next = null, o === null ? a = l : o.next = l, o = c;
			var u = e.alternate;
			u !== null && (u = u.updateQueue, s = u.lastBaseUpdate, s !== o && (s === null ? u.firstBaseUpdate = l : s.next = l, u.lastBaseUpdate = c));
		}
		if (a !== null) {
			var d = i.baseState;
			o = 0, u = l = c = null, s = a;
			do {
				var f = s.lane & -536870913, p = f !== s.lane;
				if (p ? (Y & f) === f : (r & f) === f) {
					f !== 0 && f === Ra && (bo = !0), u !== null && (u = u.next = {
						lane: 0,
						tag: s.tag,
						payload: s.payload,
						callback: null,
						next: null
					});
					e: {
						var m = e, h = s;
						f = t;
						var g = n;
						switch (h.tag) {
							case 1:
								if (m = h.payload, typeof m == "function") {
									d = m.call(g, d, f);
									break e;
								}
								d = m;
								break e;
							case 3: m.flags = m.flags & -65537 | 128;
							case 0:
								if (m = h.payload, f = typeof m == "function" ? m.call(g, d, f) : m, f == null) break e;
								d = T({}, d, f);
								break e;
							case 2: po = !0;
						}
					}
					f = s.callback, f !== null && (e.flags |= 64, p && (e.flags |= 8192), p = i.callbacks, p === null ? i.callbacks = [f] : p.push(f));
				} else p = {
					lane: f,
					tag: s.tag,
					payload: s.payload,
					callback: s.callback,
					next: null
				}, u === null ? (l = u = p, c = d) : u = u.next = p, o |= f;
				if (s = s.next, s === null) {
					if (s = i.shared.pending, s === null) break;
					p = s, s = p.next, p.next = null, i.lastBaseUpdate = p, i.shared.pending = null;
				}
			} while (1);
			u === null && (c = d), i.baseState = c, i.firstBaseUpdate = l, i.lastBaseUpdate = u, a === null && (i.shared.lanes = 0), od |= o, e.lanes = o, e.memoizedState = d;
		}
	}
	function Co(e, t) {
		if (typeof e != "function") throw Error(i(191, e));
		e.call(t);
	}
	function wo(e, t) {
		var n = e.callbacks;
		if (n !== null) for (e.callbacks = null, e = 0; e < n.length; e++) Co(n[e], t);
	}
	var To = Te(null), Eo = Te(0);
	function Do(e, t) {
		e = id, De(Eo, e), De(To, t), id = e | t.baseLanes;
	}
	function Oo() {
		De(Eo, id), De(To, To.current);
	}
	function ko() {
		id = Eo.current, Ee(To), Ee(Eo);
	}
	var Ao = Te(null), jo = null;
	function Mo(e) {
		var t = e.alternate;
		De(Lo, Lo.current & 1), De(Ao, e), jo === null && (t === null || To.current !== null || t.memoizedState !== null) && (jo = e);
	}
	function No(e) {
		De(Lo, Lo.current), De(Ao, e), jo === null && (jo = e);
	}
	function Po(e) {
		e.tag === 22 ? (De(Lo, Lo.current), De(Ao, e), jo === null && (jo = e)) : Fo();
	}
	function Fo() {
		De(Lo, Lo.current), De(Ao, Ao.current);
	}
	function Io(e) {
		Ee(Ao), jo === e && (jo = null), Ee(Lo);
	}
	var Lo = Te(0);
	function Ro(e, t) {
		De(Ao, Ao.current), De(Lo, t);
	}
	function zo(e) {
		Ee(Lo), Ee(Ao), jo === e && (jo = null);
	}
	function Bo(e) {
		for (var t = e; t !== null;) {
			if (t.tag === 13) {
				var n = t.memoizedState;
				if (n !== null && (n = n.dehydrated, n === null || om(n) || sm(n))) return t;
			} else if (t.tag === 19 && t.memoizedProps.revealOrder !== "independent") {
				if (t.flags & 128) return t;
			} else if (t.child !== null) {
				t.child.return = t, t = t.child;
				continue;
			}
			if (t === e) break;
			for (; t.sibling === null;) {
				if (t.return === null || t.return === e) return null;
				t = t.return;
			}
			t.sibling.return = t.return, t = t.sibling;
		}
		return null;
	}
	var Vo = 0, H = null, U = null, Ho = null, Uo = !1, Wo = !1, Go = !1, Ko = 0, qo = 0, Jo = null, Yo = 0;
	function Xo() {
		throw Error(i(321));
	}
	function Zo(e, t) {
		if (t === null) return !1;
		for (var n = 0; n < t.length && n < e.length; n++) if (!Hr(e[n], t[n])) return !1;
		return !0;
	}
	function Qo(e, t, n, r, i, a) {
		return Vo = a, H = t, t.memoizedState = null, t.updateQueue = null, t.lanes = 0, k.H = e === null || e.memoizedState === null ? mc : hc, Go = !1, a = n(r, i), Go = !1, Wo && (a = es(t, n, r, i)), $o(e), a;
	}
	function $o(e) {
		k.H = pc;
		var t = U !== null && U.next !== null;
		if (Vo = 0, Ho = U = H = null, Uo = !1, qo = 0, Jo = null, t) throw Error(i(300));
		e === null || jc || (e = e.dependencies, e !== null && Ca(e) && (jc = !0));
	}
	function es(e, t, n, r) {
		H = e;
		var a = 0;
		do {
			if (Wo && (Jo = null), qo = 0, Wo = !1, 25 <= a) throw Error(i(301));
			if (a += 1, Ho = U = null, e.updateQueue != null) {
				var o = e.updateQueue;
				o.lastEffect = null, o.events = null, o.stores = null, o.memoCache != null && (o.memoCache.index = 0);
			}
			k.H = gc, o = t(n, r);
		} while (Wo);
		return o;
	}
	function ts() {
		var e = k.H, t = e.useState()[0];
		return t = typeof t.then == "function" ? cs(t) : t, e = e.useState()[0], (U === null ? null : U.memoizedState) !== e && (H.flags |= 1024), t;
	}
	function ns() {
		var e = Ko !== 0;
		return Ko = 0, e;
	}
	function rs(e, t, n) {
		t.updateQueue = e.updateQueue, t.flags &= -2053, e.lanes &= ~n;
	}
	function is(e) {
		if (Uo) {
			for (e = e.memoizedState; e !== null;) {
				var t = e.queue;
				t !== null && (t.pending = null), e = e.next;
			}
			Uo = !1;
		}
		Vo = 0, Ho = U = H = null, Wo = !1, qo = Ko = 0, Jo = null;
	}
	function as() {
		var e = {
			memoizedState: null,
			baseState: null,
			baseQueue: null,
			queue: null,
			next: null
		};
		return Ho === null ? H.memoizedState = Ho = e : Ho = Ho.next = e, Ho;
	}
	function os() {
		if (U === null) {
			var e = H.alternate;
			e = e === null ? null : e.memoizedState;
		} else e = U.next;
		var t = Ho === null ? H.memoizedState : Ho.next;
		if (t !== null) Ho = t, U = e;
		else {
			if (e === null) throw H.alternate === null ? Error(i(467)) : Error(i(310));
			U = e, e = {
				memoizedState: U.memoizedState,
				baseState: U.baseState,
				baseQueue: U.baseQueue,
				queue: U.queue,
				next: null
			}, Ho === null ? H.memoizedState = Ho = e : Ho = Ho.next = e;
		}
		return Ho;
	}
	function ss() {
		return {
			lastEffect: null,
			events: null,
			stores: null,
			memoCache: null
		};
	}
	function cs(e) {
		var t = qo;
		return qo += 1, Jo === null && (Jo = []), e = $a(Jo, e, t), t = H, (Ho === null ? t.memoizedState : Ho.next) === null && (t = t.alternate, k.H = t === null || t.memoizedState === null ? mc : hc), e;
	}
	function ls(e) {
		if (typeof e == "object" && e) {
			if (typeof e.then == "function") return cs(e);
			if (e.$$typeof === O) return;
			if (e.$$typeof === E) return Ta(e);
		}
		throw Error(i(438, String(e)));
	}
	function us(e) {
		var t = null, n = H.updateQueue;
		if (n !== null && (t = n.memoCache), t == null) {
			var r = H.alternate;
			r !== null && (r = r.updateQueue, r !== null && (r = r.memoCache, r != null && (t = {
				data: r.data.map(function(e) {
					return e.slice();
				}),
				index: 0
			})));
		}
		if (t ?? (t = {
			data: [],
			index: 0
		}), n === null && (n = ss(), H.updateQueue = n), n.memoCache = t, n = t.data[t.index], n === void 0) for (n = t.data[t.index] = Array(e), r = 0; r < e; r++) n[r] = he;
		return t.index++, n;
	}
	function ds(e, t) {
		return typeof t == "function" ? t(e) : t;
	}
	function fs(e) {
		return ps(os(), U, e);
	}
	function ps(e, t, n) {
		var r = e.queue;
		if (r === null) throw Error(i(311));
		r.lastRenderedReducer = n;
		var a = e.baseQueue, o = r.pending;
		if (o !== null) {
			if (a !== null) {
				var s = a.next;
				a.next = o.next, o.next = s;
			}
			t.baseQueue = a = o, r.pending = null;
		}
		if (o = e.baseState, a === null) e.memoizedState = o;
		else {
			t = a.next;
			var c = s = null, l = null, u = t, d = !1;
			do {
				var f = u.lane & -536870913;
				if (f === u.lane ? (Vo & f) === f : (Y & f) === f) {
					var p = u.revertLane;
					if (p === 0) l !== null && (l = l.next = {
						lane: 0,
						revertLane: 0,
						gesture: null,
						action: u.action,
						hasEagerState: u.hasEagerState,
						eagerState: u.eagerState,
						next: null
					}), f === Ra && (d = !0);
					else if ((Vo & p) === p) {
						u = u.next, p === Ra && (d = !0);
						continue;
					} else f = {
						lane: 0,
						revertLane: u.revertLane,
						gesture: null,
						action: u.action,
						hasEagerState: u.hasEagerState,
						eagerState: u.eagerState,
						next: null
					}, l === null ? (c = l = f, s = o) : l = l.next = f, H.lanes |= p, od |= p;
					f = u.action, Go && n(o, f), o = u.hasEagerState ? u.eagerState : n(o, f);
				} else p = {
					lane: f,
					revertLane: u.revertLane,
					gesture: u.gesture,
					action: u.action,
					hasEagerState: u.hasEagerState,
					eagerState: u.eagerState,
					next: null
				}, l === null ? (c = l = p, s = o) : l = l.next = p, H.lanes |= f, od |= f;
				u = u.next;
			} while (u !== null && u !== t);
			if (l === null ? s = o : l.next = c, !Hr(o, e.memoizedState) && (jc = !0, d && (n = za, n !== null))) throw n;
			e.memoizedState = o, e.baseState = s, e.baseQueue = l, r.lastRenderedState = o;
		}
		return a === null && (r.lanes = 0), [e.memoizedState, r.dispatch];
	}
	function ms(e) {
		var t = os(), n = t.queue;
		if (n === null) throw Error(i(311));
		n.lastRenderedReducer = e;
		var r = n.dispatch, a = n.pending, o = t.memoizedState;
		if (a !== null) {
			n.pending = null;
			var s = a = a.next;
			do
				o = e(o, s.action), s = s.next;
			while (s !== a);
			Hr(o, t.memoizedState) || (jc = !0), t.memoizedState = o, t.baseQueue === null && (t.baseState = o), n.lastRenderedState = o;
		}
		return [o, r];
	}
	function hs(e, t, n) {
		var r = H, a = os(), o = B;
		if (o) {
			if (n === void 0) throw Error(i(407));
			n = n();
		} else n = t();
		var s = !Hr((U || a).memoizedState, n);
		if (s && (a.memoizedState = n, jc = !0), a = a.queue, Bs(vs.bind(null, r, a, e), [e]), e = a.getSnapshot !== t || s || Ho !== null && !!(Ho.memoizedState.tag & 1), Fs(e ? 9 : 8, { destroy: void 0 }, _s.bind(null, r, a, n, t), null), e) {
			if (r.flags |= 2048, $u === null) throw Error(i(349));
			o || Vo & 127 || gs(r, t, n);
		}
		return n;
	}
	function gs(e, t, n) {
		e.flags |= 16384, e = {
			getSnapshot: t,
			value: n
		}, t = H.updateQueue, t === null ? (t = ss(), H.updateQueue = t, t.stores = [e]) : (n = t.stores, n === null ? t.stores = [e] : n.push(e));
	}
	function _s(e, t, n, r) {
		t.value = n, t.getSnapshot = r, ys(t) && bs(e);
	}
	function vs(e, t, n) {
		return n(function() {
			ys(t) && bs(e);
		});
	}
	function ys(e) {
		var t = e.getSnapshot;
		e = e.value;
		try {
			var n = t();
			return !Hr(e, n);
		} catch {
			return !0;
		}
	}
	function bs(e) {
		var t = Oi(e, 2);
		t !== null && Pd(t, e, 2);
	}
	function xs(e) {
		var t = as();
		if (typeof e == "function") {
			var n = e;
			if (e = n(), Go) {
				at(!0);
				try {
					n();
				} finally {
					at(!1);
				}
			}
		}
		return t.memoizedState = t.baseState = e, t.queue = {
			pending: null,
			lanes: 0,
			dispatch: null,
			lastRenderedReducer: ds,
			lastRenderedState: e
		}, t;
	}
	function Ss(e, t, n, r) {
		return e.baseState = n, ps(e, U, typeof r == "function" ? r : ds);
	}
	function Cs(e, t, n, r, a) {
		if (uc(e)) throw Error(i(485));
		if (e = t.action, e !== null) {
			var o = {
				payload: a,
				action: e,
				next: null,
				isTransition: !0,
				status: "pending",
				value: null,
				reason: null,
				listeners: [],
				then: function(e) {
					o.listeners.push(e);
				}
			};
			k.T === null ? o.isTransition = !1 : n(!0), r(o), n = t.pending, n === null ? (o.next = t.pending = o, ws(t, o)) : (o.next = n.next, t.pending = n.next = o);
		}
	}
	function ws(e, t) {
		var n = t.action, r = t.payload, i = e.state;
		if (t.isTransition) {
			var a = k.T, o = {};
			o.types = a === null ? null : a.types, k.T = o;
			try {
				var s = n(i, r), c = k.S;
				c !== null && c(o, s), Ts(e, t, s);
			} catch (n) {
				Ds(e, t, n);
			} finally {
				a !== null && o.types !== null && (a.types = o.types), k.T = a;
			}
		} else try {
			a = n(i, r), Ts(e, t, a);
		} catch (n) {
			Ds(e, t, n);
		}
	}
	function Ts(e, t, n) {
		typeof n == "object" && n && typeof n.then == "function" ? n.then(function(n) {
			Es(e, t, n);
		}, function(n) {
			return Ds(e, t, n);
		}) : Es(e, t, n);
	}
	function Es(e, t, n) {
		t.status = "fulfilled", t.value = n, Os(t), e.state = n, t = e.pending, t !== null && (n = t.next, n === t ? e.pending = null : (n = n.next, t.next = n, ws(e, n)));
	}
	function Ds(e, t, n) {
		var r = e.pending;
		if (e.pending = null, r !== null) {
			r = r.next;
			do
				t.status = "rejected", t.reason = n, Os(t), t = t.next;
			while (t !== r);
		}
		e.action = null;
	}
	function Os(e) {
		e = e.listeners;
		for (var t = 0; t < e.length; t++) (0, e[t])();
	}
	function ks(e, t) {
		return t;
	}
	function As(e, t) {
		if (B) {
			var n = $u.formState;
			if (n !== null) {
				e: {
					var r = H;
					if (B) {
						if (z) {
							t: {
								for (var i = z, a = oa; i.nodeType !== 8;) if (!a || (i = lm(i.nextSibling), i === null)) {
									i = null;
									break t;
								}
								a = i.data, i = a === "F!" || a === "F" ? i : null;
							}
							if (i) {
								z = lm(i.nextSibling), r = i.data === "F!";
								break e;
							}
						}
						ca(r);
					}
					r = !1;
				}
				r && (t = n[0]);
			}
		}
		return n = as(), n.memoizedState = n.baseState = t, r = {
			pending: null,
			lanes: 0,
			dispatch: null,
			lastRenderedReducer: ks,
			lastRenderedState: t
		}, n.queue = r, n = sc.bind(null, H, r), r.dispatch = n, r = xs(!1), a = lc.bind(null, H, !1, r.queue), r = as(), i = {
			state: t,
			dispatch: null,
			action: e,
			pending: null
		}, r.queue = i, n = Cs.bind(null, H, i, a, n), i.dispatch = n, r.memoizedState = e, [
			t,
			n,
			!1
		];
	}
	function js(e) {
		return Ms(os(), U, e);
	}
	function Ms(e, t, n) {
		if (t = ps(e, t, ks)[0], e = fs(ds)[0], typeof t == "object" && t && typeof t.then == "function") try {
			var r = cs(t);
		} catch (e) {
			throw e === Ja ? Xa : e;
		}
		else r = t;
		t = os();
		var i = t.queue, a = i.dispatch;
		return n !== t.memoizedState && (H.flags |= 2048, Fs(9, { destroy: void 0 }, Ns.bind(null, i, n), null)), [
			r,
			a,
			e
		];
	}
	function Ns(e, t) {
		e.action = t;
	}
	function Ps(e) {
		var t = os(), n = U;
		if (n !== null) return Ms(t, n, e);
		os(), t = t.memoizedState, n = os();
		var r = n.queue.dispatch;
		return n.memoizedState = e, [
			t,
			r,
			!1
		];
	}
	function Fs(e, t, n, r) {
		return e = {
			tag: e,
			create: n,
			deps: r,
			inst: t,
			next: null
		}, t = H.updateQueue, t === null && (t = ss(), H.updateQueue = t), n = t.lastEffect, n === null ? t.lastEffect = e.next = e : (r = n.next, n.next = e, e.next = r, t.lastEffect = e), e;
	}
	function Is() {
		return os().memoizedState;
	}
	function Ls(e, t, n, r) {
		var i = as();
		H.flags |= e, i.memoizedState = Fs(1 | t, { destroy: void 0 }, n, r === void 0 ? null : r);
	}
	function Rs(e, t, n, r) {
		var i = os();
		r = r === void 0 ? null : r;
		var a = i.memoizedState.inst;
		U !== null && r !== null && Zo(r, U.memoizedState.deps) ? i.memoizedState = Fs(t, a, n, r) : (H.flags |= e, i.memoizedState = Fs(1 | t, a, n, r));
	}
	function zs(e, t) {
		Ls(8390656, 8, e, t);
	}
	function Bs(e, t) {
		Rs(2048, 8, e, t);
	}
	function Vs(e) {
		H.flags |= 4;
		var t = H.updateQueue;
		if (t === null) t = ss(), H.updateQueue = t, t.events = [e];
		else {
			var n = t.events;
			n === null ? t.events = [e] : n.push(e);
		}
	}
	function Hs(e) {
		var t = os().memoizedState;
		return Vs({
			ref: t,
			nextImpl: e
		}), function() {
			if (q & 2) throw Error(i(440));
			return t.impl.apply(void 0, arguments);
		};
	}
	function Us(e, t) {
		return Rs(4, 2, e, t);
	}
	function Ws(e, t) {
		return Rs(4, 4, e, t);
	}
	function W(e, t) {
		if (typeof t == "function") {
			e = e();
			var n = t(e);
			return function() {
				typeof n == "function" ? n() : t(null);
			};
		}
		if (t != null) return e = e(), t.current = e, function() {
			t.current = null;
		};
	}
	function Gs(e, t, n) {
		n = n == null ? null : n.concat([e]), Rs(4, 4, W.bind(null, t, e), n);
	}
	function Ks() {}
	function qs(e, t) {
		var n = os();
		t = t === void 0 ? null : t;
		var r = n.memoizedState;
		return t !== null && Zo(t, r[1]) ? r[0] : (n.memoizedState = [e, t], e);
	}
	function Js(e, t) {
		var n = os();
		t = t === void 0 ? null : t;
		var r = n.memoizedState;
		if (t !== null && Zo(t, r[1])) return r[0];
		if (r = e(), Go) {
			at(!0);
			try {
				e();
			} finally {
				at(!1);
			}
		}
		return n.memoizedState = [r, t], r;
	}
	function Ys(e, t, n) {
		return n === void 0 || Vo & 0x40000000 && !(Y & 261930) ? e.memoizedState = t : (e.memoizedState = n, e = Md(), H.lanes |= e, od |= e, n);
	}
	function Xs(e, t, n, r) {
		return Hr(n, t) ? n : To.current === null ? !(Vo & 106) || Vo & 0x40000000 && !(Y & 261930) ? (jc = !0, e.memoizedState = n) : (e = Md(), H.lanes |= e, od |= e, t) : (e = Ys(e, n, r), Hr(e, t) || (jc = !0), e);
	}
	function Zs(e, t, n, r, i) {
		var a = A.p;
		A.p = a !== 0 && 8 > a ? a : 8;
		var o = k.T, s = {};
		s.types = o === null ? null : o.types, k.T = s, lc(e, !1, t, n);
		try {
			var c = i(), l = k.S;
			l !== null && l(s, c), typeof c == "object" && c && typeof c.then == "function" ? cc(e, t, Ha(c, r), jd(e)) : cc(e, t, r, jd(e));
		} catch (n) {
			cc(e, t, {
				then: function() {},
				status: "rejected",
				reason: n
			}, jd());
		} finally {
			A.p = a, o !== null && s.types !== null && (o.types = s.types), k.T = o;
		}
	}
	function Qs() {}
	function $s(e, t, n, r) {
		if (e.tag !== 5) throw Error(i(476));
		Zs(e, ec(e).queue, t, Se, n === null ? Qs : function() {
			return tc(e), n(r);
		});
	}
	function ec(e) {
		var t = e.memoizedState;
		if (t !== null) return t;
		t = {
			memoizedState: Se,
			baseState: Se,
			baseQueue: null,
			queue: {
				pending: null,
				lanes: 0,
				dispatch: null,
				lastRenderedReducer: ds,
				lastRenderedState: Se
			},
			next: null
		};
		var n = {};
		return t.next = {
			memoizedState: n,
			baseState: n,
			baseQueue: null,
			queue: {
				pending: null,
				lanes: 0,
				dispatch: null,
				lastRenderedReducer: ds,
				lastRenderedState: n
			},
			next: null
		}, e.memoizedState = t, e = e.alternate, e !== null && (e.memoizedState = t), t;
	}
	function tc(e) {
		var t = ec(e);
		t.next === null && (t = e.alternate.memoizedState), cc(e, t.next.queue, {}, jd());
	}
	function nc() {
		return Ta(sh);
	}
	function rc() {
		return os().memoizedState;
	}
	function ic() {
		return os().memoizedState;
	}
	function ac(e) {
		for (var t = e.return; t !== null;) {
			switch (t.tag) {
				case 24:
				case 3:
					var n = jd();
					e = go(n);
					var r = _o(t, e, n);
					r !== null && (Pd(r, t, n), vo(r, t, n)), t = { cache: ja() }, e.payload = t;
					return;
			}
			t = t.return;
		}
	}
	function oc(e, t, n) {
		var r = jd();
		n = {
			lane: r,
			revertLane: 0,
			gesture: null,
			action: n,
			hasEagerState: !1,
			eagerState: null,
			next: null
		}, uc(e) ? dc(t, n) : (n = Di(e, t, n, r), n !== null && (Pd(n, e, r), fc(n, t, r)));
	}
	function sc(e, t, n) {
		cc(e, t, n, jd());
	}
	function cc(e, t, n, r) {
		var i = {
			lane: r,
			revertLane: 0,
			gesture: null,
			action: n,
			hasEagerState: !1,
			eagerState: null,
			next: null
		};
		if (uc(e)) dc(t, i);
		else {
			var a = e.alternate;
			if (e.lanes === 0 && (a === null || a.lanes === 0) && (a = t.lastRenderedReducer, a !== null)) try {
				var o = t.lastRenderedState, s = a(o, n);
				if (i.hasEagerState = !0, i.eagerState = s, Hr(s, o)) return Ei(e, t, i, 0), $u === null && Ti(), !1;
			} catch {}
			if (n = Di(e, t, i, r), n !== null) return Pd(n, e, r), fc(n, t, r), !0;
		}
		return !1;
	}
	function lc(e, t, n, r) {
		if (r = {
			lane: 2,
			revertLane: Pf(),
			gesture: null,
			action: r,
			hasEagerState: !1,
			eagerState: null,
			next: null
		}, uc(e)) {
			if (t) throw Error(i(479));
		} else t = Di(e, n, r, 2), t !== null && Pd(t, e, 2);
	}
	function uc(e) {
		var t = e.alternate;
		return e === H || t !== null && t === H;
	}
	function dc(e, t) {
		Wo = Uo = !0;
		var n = e.pending;
		n === null ? t.next = t : (t.next = n.next, n.next = t), e.pending = t;
	}
	function fc(e, t, n) {
		if (n & 4194048) {
			var r = t.lanes;
			r &= e.pendingLanes, n |= r, t.lanes = n, Ct(e, n);
		}
	}
	var pc = {
		readContext: Ta,
		use: ls,
		useCallback: Xo,
		useContext: Xo,
		useEffect: Xo,
		useImperativeHandle: Xo,
		useLayoutEffect: Xo,
		useInsertionEffect: Xo,
		useMemo: Xo,
		useReducer: Xo,
		useRef: Xo,
		useState: Xo,
		useDebugValue: Xo,
		useDeferredValue: Xo,
		useTransition: Xo,
		useSyncExternalStore: Xo,
		useId: Xo,
		useHostTransitionStatus: Xo,
		useFormState: Xo,
		useActionState: Xo,
		useOptimistic: Xo,
		useMemoCache: Xo,
		useCacheRefresh: Xo,
		useEffectEvent: Xo
	}, mc = {
		readContext: Ta,
		use: ls,
		useCallback: function(e, t) {
			return as().memoizedState = [e, t === void 0 ? null : t], e;
		},
		useContext: Ta,
		useEffect: zs,
		useImperativeHandle: function(e, t, n) {
			n = n == null ? null : n.concat([e]), Ls(4194308, 4, W.bind(null, t, e), n);
		},
		useLayoutEffect: function(e, t) {
			return Ls(4194308, 4, e, t);
		},
		useInsertionEffect: function(e, t) {
			Ls(4, 2, e, t);
		},
		useMemo: function(e, t) {
			var n = as();
			t = t === void 0 ? null : t;
			var r = e();
			if (Go) {
				at(!0);
				try {
					e();
				} finally {
					at(!1);
				}
			}
			return n.memoizedState = [r, t], r;
		},
		useReducer: function(e, t, n) {
			var r = as();
			if (n !== void 0) {
				var i = n(t);
				if (Go) {
					at(!0);
					try {
						n(t);
					} finally {
						at(!1);
					}
				}
			} else i = t;
			return r.memoizedState = r.baseState = i, e = {
				pending: null,
				lanes: 0,
				dispatch: null,
				lastRenderedReducer: e,
				lastRenderedState: i
			}, r.queue = e, e = e.dispatch = oc.bind(null, H, e), [r.memoizedState, e];
		},
		useRef: function(e) {
			var t = as();
			return e = { current: e }, t.memoizedState = e;
		},
		useState: function(e) {
			e = xs(e);
			var t = e.queue, n = sc.bind(null, H, t);
			return t.dispatch = n, [e.memoizedState, n];
		},
		useDebugValue: Ks,
		useDeferredValue: function(e, t) {
			return Ys(as(), e, t);
		},
		useTransition: function() {
			var e = xs(!1);
			return e = Zs.bind(null, H, e.queue, !0, !1), as().memoizedState = e, [!1, e];
		},
		useSyncExternalStore: function(e, t, n) {
			var r = H, a = as();
			if (B) {
				if (n === void 0) throw Error(i(407));
				n = n();
			} else {
				if (n = t(), $u === null) throw Error(i(349));
				Y & 127 || gs(r, t, n);
			}
			a.memoizedState = n;
			var o = {
				value: n,
				getSnapshot: t
			};
			return a.queue = o, zs(vs.bind(null, r, o, e), [e]), r.flags |= 2048, Fs(9, { destroy: void 0 }, _s.bind(null, r, o, n, t), null), n;
		},
		useId: function() {
			var e = as(), t = $u.identifierPrefix;
			if (B) {
				var n = Qi, r = Zi;
				n = (r & ~(1 << 32 - ot(r) - 1)).toString(32) + n, t = "_" + t + "R_" + n, n = Ko++, 0 < n && (t += "H" + n.toString(32)), t += "_";
			} else n = Yo++, t = "_" + t + "r_" + n.toString(32) + "_";
			return e.memoizedState = t;
		},
		useHostTransitionStatus: nc,
		useFormState: As,
		useActionState: As,
		useOptimistic: function(e) {
			var t = as();
			t.memoizedState = t.baseState = e;
			var n = {
				pending: null,
				lanes: 0,
				dispatch: null,
				lastRenderedReducer: null,
				lastRenderedState: null
			};
			return t.queue = n, t = lc.bind(null, H, !0, n), n.dispatch = t, [e, t];
		},
		useMemoCache: us,
		useCacheRefresh: function() {
			return as().memoizedState = ac.bind(null, H);
		},
		useEffectEvent: function(e) {
			var t = as(), n = { impl: e };
			return t.memoizedState = n, function() {
				if (q & 2) throw Error(i(440));
				return n.impl.apply(void 0, arguments);
			};
		}
	}, hc = {
		readContext: Ta,
		use: ls,
		useCallback: qs,
		useContext: Ta,
		useEffect: Bs,
		useImperativeHandle: Gs,
		useInsertionEffect: Us,
		useLayoutEffect: Ws,
		useMemo: Js,
		useReducer: fs,
		useRef: Is,
		useState: function() {
			return fs(ds);
		},
		useDebugValue: Ks,
		useDeferredValue: function(e, t) {
			return Xs(os(), U.memoizedState, e, t);
		},
		useTransition: function() {
			var e = fs(ds)[0], t = os().memoizedState;
			return [typeof e == "boolean" ? e : cs(e), t];
		},
		useSyncExternalStore: hs,
		useId: rc,
		useHostTransitionStatus: nc,
		useFormState: js,
		useActionState: js,
		useOptimistic: function(e, t) {
			return Ss(os(), U, e, t);
		},
		useMemoCache: us,
		useCacheRefresh: ic,
		useEffectEvent: Hs
	}, gc = {
		readContext: Ta,
		use: ls,
		useCallback: qs,
		useContext: Ta,
		useEffect: Bs,
		useImperativeHandle: Gs,
		useInsertionEffect: Us,
		useLayoutEffect: Ws,
		useMemo: Js,
		useReducer: ms,
		useRef: Is,
		useState: function() {
			return ms(ds);
		},
		useDebugValue: Ks,
		useDeferredValue: function(e, t) {
			var n = os();
			return U === null ? Ys(n, e, t) : Xs(n, U.memoizedState, e, t);
		},
		useTransition: function() {
			var e = ms(ds)[0], t = os().memoizedState;
			return [typeof e == "boolean" ? e : cs(e), t];
		},
		useSyncExternalStore: hs,
		useId: rc,
		useHostTransitionStatus: nc,
		useFormState: Ps,
		useActionState: Ps,
		useOptimistic: function(e, t) {
			var n = os();
			return U === null ? (n.baseState = e, [e, n.queue.dispatch]) : Ss(n, U, e, t);
		},
		useMemoCache: us,
		useCacheRefresh: ic,
		useEffectEvent: Hs
	};
	function _c(e, t, n, r) {
		t = e.memoizedState, n = n(r, t), n = n == null ? t : T({}, t, n), e.memoizedState = n, e.lanes === 0 && (e.updateQueue.baseState = n);
	}
	var vc = {
		enqueueSetState: function(e, t, n) {
			e = e._reactInternals;
			var r = jd(), i = go(r);
			i.payload = t, n != null && (i.callback = n), t = _o(e, i, r), t !== null && (Pd(t, e, r), vo(t, e, r));
		},
		enqueueReplaceState: function(e, t, n) {
			e = e._reactInternals;
			var r = jd(), i = go(r);
			i.tag = 1, i.payload = t, n != null && (i.callback = n), t = _o(e, i, r), t !== null && (Pd(t, e, r), vo(t, e, r));
		},
		enqueueForceUpdate: function(e, t) {
			e = e._reactInternals;
			var n = jd(), r = go(n);
			r.tag = 2, t != null && (r.callback = t), t = _o(e, r, n), t !== null && (Pd(t, e, n), vo(t, e, n));
		}
	};
	function G(e, t, n, r, i, a, o) {
		return e = e.stateNode, typeof e.shouldComponentUpdate == "function" ? e.shouldComponentUpdate(r, a, o) : t.prototype && t.prototype.isPureReactComponent ? !Ur(n, r) || !Ur(i, a) : !0;
	}
	function yc(e, t, n, r) {
		e = t.state, typeof t.componentWillReceiveProps == "function" && t.componentWillReceiveProps(n, r), typeof t.UNSAFE_componentWillReceiveProps == "function" && t.UNSAFE_componentWillReceiveProps(n, r), t.state !== e && vc.enqueueReplaceState(t, t.state, null);
	}
	function bc(e, t) {
		var n = t;
		if ("ref" in t) for (var r in n = {}, t) r !== "ref" && (n[r] = t[r]);
		if (e = e.defaultProps) for (var i in n === t && (n = T({}, n)), e) n[i] === void 0 && (n[i] = e[i]);
		return n;
	}
	function xc(e) {
		xi(e);
	}
	function Sc(e) {
		console.error(e);
	}
	function Cc(e) {
		xi(e);
	}
	function wc(e, t) {
		try {
			(0, e.onUncaughtError)(t.value, { componentStack: t.stack });
		} catch (e) {
			setTimeout(function() {
				throw e;
			});
		}
	}
	function Tc(e, t, n) {
		try {
			(0, e.onCaughtError)(n.value, {
				componentStack: n.stack,
				errorBoundary: t.tag === 1 ? t.stateNode : null
			});
		} catch (e) {
			setTimeout(function() {
				throw e;
			});
		}
	}
	function Ec(e, t, n) {
		return n = go(n), n.tag = 3, n.payload = { element: null }, n.callback = function() {
			wc(e, t);
		}, n;
	}
	function Dc(e) {
		return e = go(e), e.tag = 3, e;
	}
	function Oc(e, t, n, r) {
		var i = n.type.getDerivedStateFromError;
		if (typeof i == "function") {
			var a = r.value;
			e.payload = function() {
				return i(a);
			}, e.callback = function() {
				Tc(t, n, r);
			};
		}
		var o = n.stateNode;
		o !== null && typeof o.componentDidCatch == "function" && (e.callback = function() {
			Tc(t, n, r), typeof i != "function" && (vd === null ? vd = /* @__PURE__ */ new Set([this]) : vd.add(this));
			var e = r.stack;
			this.componentDidCatch(r.value, { componentStack: e === null ? "" : e });
		});
	}
	function kc(e, t, n, r, a) {
		if (n.flags |= 32768, typeof r == "object" && r && typeof r.then == "function") {
			if (t = n.alternate, t !== null && Sa(t, n, a, !0), n = Ao.current, n !== null) {
				switch (n.tag) {
					case 31:
					case 13:
					case 19: return jo === null ? Kd() : n.alternate === null && ad === 0 && (ad = 3), n.flags &= -257, n.flags |= 65536, n.lanes = a, r === Za ? n.flags |= 16384 : (t = n.updateQueue, t === null ? n.updateQueue = /* @__PURE__ */ new Set([r]) : t.add(r), mf(e, r, a)), !1;
					case 22: return n.flags |= 65536, r === Za ? n.flags |= 16384 : (t = n.updateQueue, t === null ? (t = {
						transitions: null,
						markerInstances: null,
						retryQueue: /* @__PURE__ */ new Set([r])
					}, n.updateQueue = t) : (n = t.retryQueue, n === null ? t.retryQueue = /* @__PURE__ */ new Set([r]) : n.add(r)), mf(e, r, a)), !1;
				}
				throw Error(i(435, n.tag));
			}
			return mf(e, r, a), Kd(), !1;
		}
		if (B) return t = Ao.current, t === null ? (r !== sa && (t = Error(i(423), { cause: r }), ma(Ui(t, n))), e = e.current.alternate, e.flags |= 65536, a &= -a, e.lanes |= a, r = Ui(r, n), a = Ec(e.stateNode, r, a), yo(e, a), ad !== 4 && (ad = 2)) : (!(t.flags & 65536) && (t.flags |= 256), t.flags |= 65536, t.lanes = a, r !== sa && (e = Error(i(422), { cause: r }), ma(Ui(e, n)))), !1;
		var o = Error(i(520), { cause: r });
		if (o = Ui(o, n), dd === null ? dd = [o] : dd.push(o), ad !== 4 && (ad = 2), t === null) return !0;
		r = Ui(r, n), n = t;
		do {
			switch (n.tag) {
				case 3: return n.flags |= 65536, e = a & -a, n.lanes |= e, e = Ec(n.stateNode, r, e), yo(n, e), !1;
				case 1:
					if (t = n.type, o = n.stateNode, !(n.flags & 128) && (typeof t.getDerivedStateFromError == "function" || o !== null && typeof o.componentDidCatch == "function" && (vd === null || !vd.has(o)))) return n.flags |= 65536, a &= -a, n.lanes |= a, a = Dc(a), Oc(a, e, n, r), yo(n, a), !1;
					break;
				case 22: if (n.memoizedState !== null) return n.flags |= 65536, !1;
			}
			n = n.return;
		} while (n !== null);
		return !1;
	}
	var Ac = Error(i(461)), jc = !1;
	function Mc(e, t, n, r) {
		t.child = e === null ? fo(t, null, n, r) : uo(t, e.child, n, r);
	}
	function Nc(e, t, n, r, i) {
		n = n.render;
		var a = t.ref;
		if ("ref" in r) {
			var o = {};
			for (var s in r) s !== "ref" && (o[s] = r[s]);
		} else o = r;
		return wa(t), r = Qo(e, t, n, o, a, i), s = ns(), e !== null && !jc ? (rs(e, t, i), sl(e, t, i)) : (B && s && ta(t), t.flags |= 1, Mc(e, t, r, i), t.child);
	}
	function Pc(e, t, n, r, i) {
		if (e === null) {
			var a = n.type;
			return typeof a == "function" && !Pi(a) && a.defaultProps === void 0 && n.compare === null ? (t.tag = 15, t.type = a, Fc(e, t, a, r, i)) : (e = Li(n.type, null, r, t, t.mode, i), e.ref = t.ref, e.return = t, t.child = e);
		}
		if (a = e.child, !cl(e, i)) {
			var o = a.memoizedProps;
			if (n = n.compare, n = n === null ? Ur : n, n(o, r) && e.ref === t.ref) return sl(e, t, i);
		}
		return t.flags |= 1, e = Fi(a, r), e.ref = t.ref, e.return = t, t.child = e;
	}
	function Fc(e, t, n, r, i) {
		if (e !== null) {
			var a = e.memoizedProps;
			if (Ur(a, r) && e.ref === t.ref) {
				if (jc = !1, t.pendingProps = r = a, cl(e, i)) e.flags & 131072 && (jc = !0);
				else return t.lanes = e.lanes, sl(e, t, i);
			}
		}
		return Uc(e, t, n, r, i);
	}
	function Ic(e, t, n, r) {
		var i = r.children, a = e === null ? null : e.memoizedState;
		if (e === null && t.stateNode === null && (t.stateNode = {
			_visibility: 1,
			_pendingMarkers: null,
			_retryCache: null,
			_transitions: null
		}), r.mode === "hidden") {
			if (t.flags & 128) {
				if (a = a === null ? n : a.baseLanes | n, e !== null) {
					for (r = t.child = e.child, i = 0; r !== null;) i = i | r.lanes | r.childLanes, r = r.sibling;
					r = i & ~a;
				} else r = 0, t.child = null;
				return Rc(e, t, a, n, r);
			}
			if (n & 536870912) t.memoizedState = {
				baseLanes: 0,
				cachePool: null
			}, e !== null && Ka(t, a === null ? null : a.cachePool), a === null ? Oo() : Do(t, a), Po(t);
			else return r = t.lanes = 536870912, Rc(e, t, a === null ? n : a.baseLanes | n, n, r);
		} else a === null ? (e !== null && Ka(t, null), Oo(), Fo()) : (Ka(t, a.cachePool), Do(t, a), Fo(), t.memoizedState = null);
		return Mc(e, t, i, n), t.child;
	}
	function Lc(e, t) {
		return e !== null && e.tag === 22 || t.stateNode !== null || (t.stateNode = {
			_visibility: 1,
			_pendingMarkers: null,
			_retryCache: null,
			_transitions: null
		}), t.sibling;
	}
	function Rc(e, t, n, r, i) {
		var a = Ga();
		return a = a === null ? null : {
			parent: V._currentValue,
			pool: a
		}, t.memoizedState = {
			baseLanes: n,
			cachePool: a
		}, e !== null && Ka(t, null), Oo(), Po(t), e !== null && Sa(e, t, r, !0), t.childLanes = i, null;
	}
	function zc(e, t) {
		return t = Qc({
			mode: t.mode,
			children: t.children
		}, e.mode), t.ref = e.ref, e.child = t, t.return = e, t;
	}
	function Bc(e, t, n) {
		return uo(t, e.child, null, n), e = zc(t, t.pendingProps), e.flags |= 2, Io(t), t.memoizedState = null, e;
	}
	function Vc(e, t, n) {
		var r = t.pendingProps, a = !!(t.flags & 128);
		if (t.flags &= -129, e === null) {
			if (B) {
				if (r.mode === "hidden") return e = zc(t, r), t.lanes = 536870912, e.memoizedState = {
					baseLanes: 0,
					cachePool: null
				}, Lc(null, e);
				if (No(t), (e = z) ? (e = am(e, oa), e = e !== null && e.data === "&" ? e : null, e !== null && (t.memoizedState = {
					dehydrated: e,
					treeContext: Xi === null ? null : {
						id: Zi,
						overflow: Qi
					},
					retryLane: 536870912,
					hydrationErrors: null
				}, n = Bi(e), n.return = t, t.child = n, ia = t, z = null)) : e = null, e === null) throw ca(t);
				return t.lanes = 536870912, null;
			}
			return zc(t, r);
		}
		var o = e.memoizedState;
		if (o !== null) {
			var s = o.dehydrated;
			if (No(t), a) {
				if (t.flags & 256) t.flags &= -257, t = Bc(e, t, n);
				else if (t.memoizedState !== null) t.child = e.child, t.flags |= 128, t = null;
				else throw Error(i(558));
			} else if (jc || Sa(e, t, n, !1), a = (n & e.childLanes) !== 0, jc || a) {
				if (To.current === null) {
					if (r = $u, r !== null && (s = wt(r, n), s !== 0 && s !== o.retryLane)) throw o.retryLane = s, Oi(e, s), Pd(r, e, s), Ac;
					Kd();
				}
				t = Bc(e, t, n);
			} else e = o.treeContext, z = lm(s.nextSibling), ia = t, B = !0, aa = null, oa = !1, e !== null && ra(t, e), t = zc(t, r), t.flags |= 0x8001000;
			return t;
		}
		return e = Fi(e.child, {
			mode: r.mode,
			children: r.children
		}), e.ref = t.ref, t.child = e, e.return = t, e;
	}
	function Hc(e, t) {
		var n = t.ref;
		if (n === null) e !== null && e.ref !== null && (t.flags |= 4194816);
		else {
			if (typeof n != "function" && typeof n != "object") throw Error(i(284));
			(e === null || e.ref !== n) && (t.flags |= 4194816);
		}
	}
	function Uc(e, t, n, r, i) {
		return wa(t), n = Qo(e, t, n, r, void 0, i), r = ns(), e !== null && !jc ? (rs(e, t, i), sl(e, t, i)) : (B && r && ta(t), t.flags |= 1, Mc(e, t, n, i), t.child);
	}
	function Wc(e, t, n, r, i, a) {
		return wa(t), t.updateQueue = null, n = es(t, r, n, i), $o(e), r = ns(), e !== null && !jc ? (rs(e, t, a), sl(e, t, a)) : (B && r && ta(t), t.flags |= 1, Mc(e, t, n, a), t.child);
	}
	function Gc(e, t, n, r, i) {
		if (wa(t), t.stateNode === null) {
			var a = ji, o = n.contextType;
			typeof o == "object" && o && (a = Ta(o)), a = new n(r, a), t.memoizedState = a.state !== null && a.state !== void 0 ? a.state : null, a.updater = vc, t.stateNode = a, a._reactInternals = t, a = t.stateNode, a.props = r, a.state = t.memoizedState, a.refs = {}, mo(t), o = n.contextType, a.context = typeof o == "object" && o ? Ta(o) : ji, a.state = t.memoizedState, o = n.getDerivedStateFromProps, typeof o == "function" && (_c(t, n, o, r), a.state = t.memoizedState), typeof n.getDerivedStateFromProps == "function" || typeof a.getSnapshotBeforeUpdate == "function" || typeof a.UNSAFE_componentWillMount != "function" && typeof a.componentWillMount != "function" || (o = a.state, typeof a.componentWillMount == "function" && a.componentWillMount(), typeof a.UNSAFE_componentWillMount == "function" && a.UNSAFE_componentWillMount(), o !== a.state && vc.enqueueReplaceState(a, a.state, null), So(t, r, a, i), xo(), a.state = t.memoizedState), typeof a.componentDidMount == "function" && (t.flags |= 4194308), r = !0;
		} else if (e === null) {
			a = t.stateNode;
			var s = t.memoizedProps, c = bc(n, s);
			a.props = c;
			var l = a.context, u = n.contextType;
			o = ji, typeof u == "object" && u && (o = Ta(u));
			var d = n.getDerivedStateFromProps;
			u = typeof d == "function" || typeof a.getSnapshotBeforeUpdate == "function", s = t.pendingProps !== s, u || typeof a.UNSAFE_componentWillReceiveProps != "function" && typeof a.componentWillReceiveProps != "function" || (s || l !== o) && yc(t, a, r, o), po = !1;
			var f = t.memoizedState;
			a.state = f, So(t, r, a, i), xo(), l = t.memoizedState, s || f !== l || po ? (typeof d == "function" && (_c(t, n, d, r), l = t.memoizedState), (c = po || G(t, n, c, r, f, l, o)) ? (u || typeof a.UNSAFE_componentWillMount != "function" && typeof a.componentWillMount != "function" || (typeof a.componentWillMount == "function" && a.componentWillMount(), typeof a.UNSAFE_componentWillMount == "function" && a.UNSAFE_componentWillMount()), typeof a.componentDidMount == "function" && (t.flags |= 4194308)) : (typeof a.componentDidMount == "function" && (t.flags |= 4194308), t.memoizedProps = r, t.memoizedState = l), a.props = r, a.state = l, a.context = o, r = c) : (typeof a.componentDidMount == "function" && (t.flags |= 4194308), r = !1);
		} else {
			a = t.stateNode, ho(e, t), o = t.memoizedProps, u = bc(n, o), a.props = u, d = t.pendingProps, f = a.context, l = n.contextType, c = ji, typeof l == "object" && l && (c = Ta(l)), s = n.getDerivedStateFromProps, (l = typeof s == "function" || typeof a.getSnapshotBeforeUpdate == "function") || typeof a.UNSAFE_componentWillReceiveProps != "function" && typeof a.componentWillReceiveProps != "function" || (o !== d || f !== c) && yc(t, a, r, c), po = !1, f = t.memoizedState, a.state = f, So(t, r, a, i), xo();
			var p = t.memoizedState;
			o !== d || f !== p || po || e !== null && e.dependencies !== null && Ca(e.dependencies) ? (typeof s == "function" && (_c(t, n, s, r), p = t.memoizedState), (u = po || G(t, n, u, r, f, p, c) || e !== null && e.dependencies !== null && Ca(e.dependencies)) ? (l || typeof a.UNSAFE_componentWillUpdate != "function" && typeof a.componentWillUpdate != "function" || (typeof a.componentWillUpdate == "function" && a.componentWillUpdate(r, p, c), typeof a.UNSAFE_componentWillUpdate == "function" && a.UNSAFE_componentWillUpdate(r, p, c)), typeof a.componentDidUpdate == "function" && (t.flags |= 4), typeof a.getSnapshotBeforeUpdate == "function" && (t.flags |= 1024)) : (typeof a.componentDidUpdate != "function" || o === e.memoizedProps && f === e.memoizedState || (t.flags |= 4), typeof a.getSnapshotBeforeUpdate != "function" || o === e.memoizedProps && f === e.memoizedState || (t.flags |= 1024), t.memoizedProps = r, t.memoizedState = p), a.props = r, a.state = p, a.context = c, r = u) : (typeof a.componentDidUpdate != "function" || o === e.memoizedProps && f === e.memoizedState || (t.flags |= 4), typeof a.getSnapshotBeforeUpdate != "function" || o === e.memoizedProps && f === e.memoizedState || (t.flags |= 1024), r = !1);
		}
		return a = r, Hc(e, t), r = !!(t.flags & 128), a || r ? (a = t.stateNode, n = r && typeof n.getDerivedStateFromError != "function" ? null : a.render(), t.flags |= 1, e !== null && r ? (t.child = uo(t, e.child, null, i), t.child = uo(t, null, n, i)) : Mc(e, t, n, i), t.memoizedState = a.state, e = t.child) : e = sl(e, t, i), e;
	}
	function Kc(e, t, n, r) {
		return fa(), t.flags |= 256, Mc(e, t, n, r), t.child;
	}
	var qc = {
		dehydrated: null,
		treeContext: null,
		retryLane: 0,
		hydrationErrors: null
	};
	function Jc(e) {
		return {
			baseLanes: e,
			cachePool: qa()
		};
	}
	function Yc(e, t, n) {
		return e = e === null ? 0 : e.childLanes & ~n, t && (e |= ld), e;
	}
	function Xc(e, t, n) {
		var r = t.pendingProps, i = !1, a = !!(t.flags & 128), o;
		if ((o = a) || (o = e !== null && e.memoizedState === null ? !1 : !!(Lo.current & 2)), o && (i = !0, t.flags &= -129), o = !!(t.flags & 32), t.flags &= -33, e === null) {
			if (B) {
				if (i ? Mo(t) : Fo(), (e = z) ? (e = am(e, oa), e = e !== null && e.data !== "&" ? e : null, e !== null && (t.memoizedState = {
					dehydrated: e,
					treeContext: Xi === null ? null : {
						id: Zi,
						overflow: Qi
					},
					retryLane: 536870912,
					hydrationErrors: null
				}, n = Bi(e), n.return = t, t.child = n, ia = t, z = null)) : e = null, e === null) throw ca(t);
				return t.lanes = sm(e) ? 32 : 536870912, null;
			}
			return a = r.children, r = r.fallback, i ? (Fo(), i = t.mode, a = Qc({
				mode: "hidden",
				children: a
			}, i), r = Ri(r, i, n, null), a.return = t, r.return = t, a.sibling = r, t.child = a, r = t.child, r.memoizedState = Jc(n), r.childLanes = Yc(e, o, n), t.memoizedState = qc, Lc(null, r)) : (Mo(t), Zc(t, a));
		}
		var s = e.memoizedState;
		if (s !== null) {
			var c = s.dehydrated;
			if (c !== null) return el(e, t, a, o, r, c, s, n);
		}
		return i ? (Fo(), i = r.fallback, a = t.mode, s = e.child, c = s.sibling, r = Fi(s, {
			mode: "hidden",
			children: r.children
		}), r.subtreeFlags = s.subtreeFlags & 0x47f00000, c === null ? (i = Ri(i, a, n, null), i.flags |= 2) : i = Fi(c, i), i.return = t, r.return = t, r.sibling = i, t.child = r, Lc(null, r), r = t.child, i = e.child.memoizedState, i === null ? i = Jc(n) : (a = i.cachePool, a === null ? a = qa() : (s = V._currentValue, a = a.parent === s ? a : {
			parent: s,
			pool: s
		}), i = {
			baseLanes: i.baseLanes | n,
			cachePool: a
		}), r.memoizedState = i, r.childLanes = Yc(e, o, n), t.memoizedState = qc, Lc(e.child, r)) : (Mo(t), n = e.child, e = n.sibling, n = Fi(n, {
			mode: "visible",
			children: r.children
		}), n.return = t, n.sibling = null, e !== null && (o = t.deletions, o === null ? (t.deletions = [e], t.flags |= 16) : o.push(e)), t.child = n, t.memoizedState = null, n);
	}
	function Zc(e, t) {
		return t = Qc({
			mode: "visible",
			children: t
		}, e.mode), t.return = e, e.child = t;
	}
	function Qc(e, t) {
		return e = Ni(22, e, null, t), e.lanes = 0, e;
	}
	function $c(e, t, n) {
		return uo(t, e.child, null, n), e = Zc(t, t.pendingProps.children), e.flags |= 2, t.memoizedState = null, e;
	}
	function el(e, t, n, r, a, o, s, c) {
		if (n) return t.flags & 256 ? (Mo(t), t.flags &= -257, $c(e, t, c)) : t.memoizedState === null ? (Fo(), o = a.fallback, s = t.mode, a = Qc({
			mode: "visible",
			children: a.children
		}, s), o = Ri(o, s, c, null), o.flags |= 2, a.return = t, o.return = t, a.sibling = o, t.child = a, uo(t, e.child, null, c), a = t.child, a.memoizedState = Jc(c), a.childLanes = Yc(e, r, c), t.memoizedState = qc, Lc(null, a)) : (Fo(), t.child = e.child, t.flags |= 128, null);
		if (Mo(t), sm(o)) {
			if (r = o.nextSibling && o.nextSibling.dataset) var l = r.dgst;
			return r = l, r !== "" && (a = Error(i(419)), a.stack = "", a.digest = r, ma({
				value: a,
				source: null,
				stack: null
			})), $c(e, t, c);
		}
		if (jc || Sa(e, t, c, !1), r = (c & e.childLanes) !== 0, jc || r) {
			if (To.current !== null) return $c(e, t, c);
			if (r = $u, r !== null && (a = wt(r, c), a !== 0 && a !== s.retryLane)) throw s.retryLane = a, Oi(e, a), Pd(r, e, a), Ac;
			return om(o) || Kd(), $c(e, t, c);
		}
		return om(o) ? (t.flags |= 192, t.child = e.child, null) : (e = s.treeContext, z = lm(o.nextSibling), ia = t, B = !0, aa = null, oa = !1, e !== null && ra(t, e), t = Zc(t, a.children), t.flags |= 0x8001000, t);
	}
	function tl(e, t, n) {
		e.lanes |= t;
		var r = e.alternate;
		r !== null && (r.lanes |= t), ba(e.return, t, n);
	}
	function nl(e) {
		for (var t = null; e !== null;) {
			var n = e.alternate;
			n !== null && Bo(n) === null && (t = e), e = e.sibling;
		}
		return t;
	}
	function rl(e, t, n, r, i, a) {
		var o = e.memoizedState;
		o === null ? e.memoizedState = {
			isBackwards: t,
			rendering: null,
			renderingStartTime: 0,
			last: r,
			tail: n,
			tailMode: i,
			treeForkCount: a
		} : (o.isBackwards = t, o.rendering = null, o.renderingStartTime = 0, o.last = r, o.tail = n, o.tailMode = i, o.treeForkCount = a);
	}
	function il(e) {
		var t = e.child;
		for (e.child = null; t !== null;) {
			var n = t.sibling;
			t.sibling = e.child, e.child = t, t = n;
		}
	}
	function al(e, t, n) {
		var r = t.pendingProps, i = r.revealOrder, a = r.tail;
		r = r.children;
		var o = Lo.current;
		if (t.flags & 128) return Ro(t, o), null;
		var s = !!(o & 2);
		if (s ? (o = o & 1 | 2, t.flags |= 128) : o &= 1, Ro(t, o), i === "backwards" && e !== null ? (il(e), Mc(e, t, r, n), il(e)) : Mc(e, t, r, n), r = B ? qi : 0, !s && e !== null && e.flags & 128) e: for (e = t.child; e !== null;) {
			if (e.tag === 13) e.memoizedState !== null && tl(e, n, t);
			else if (e.tag === 19) tl(e, n, t);
			else if (e.child !== null) {
				e.child.return = e, e = e.child;
				continue;
			}
			if (e === t) break;
			for (; e.sibling === null;) {
				if (e.return === null || e.return === t) break e;
				e = e.return;
			}
			e.sibling.return = e.return, e = e.sibling;
		}
		switch (i) {
			case "backwards":
				n = nl(t.child), n === null ? (i = t.child, t.child = null) : (i = n.sibling, n.sibling = null, il(t)), rl(t, !0, i, null, a, r);
				break;
			case "unstable_legacy-backwards":
				for (n = null, i = t.child, t.child = null; i !== null;) {
					if (e = i.alternate, e !== null && Bo(e) === null) {
						t.child = i;
						break;
					}
					e = i.sibling, i.sibling = n, n = i, i = e;
				}
				rl(t, !0, n, null, a, r);
				break;
			case "together":
				rl(t, !1, null, null, void 0, r);
				break;
			case "independent":
				t.memoizedState = null;
				break;
			default: n = nl(t.child), n === null ? (i = t.child, t.child = null) : (i = n.sibling, n.sibling = null), rl(t, !1, i, n, a, r);
		}
		return t.child;
	}
	function ol(e, t, n) {
		var r = t.pendingProps;
		return va(t, t.type, r.value), Mc(e, t, r.children, n), t.child;
	}
	function sl(e, t, n) {
		if (e !== null && (t.dependencies = e.dependencies), od |= t.lanes, (n & t.childLanes) === 0) {
			if (e !== null) {
				if (Sa(e, t, n, !1), (n & t.childLanes) === 0) return null;
			} else return null;
		}
		if (e !== null && t.child !== e.child) throw Error(i(153));
		if (t.child !== null) {
			for (e = t.child, n = Fi(e, e.pendingProps), t.child = n, n.return = t; e.sibling !== null;) e = e.sibling, n = n.sibling = Fi(e, e.pendingProps), n.return = t;
			n.sibling = null;
		}
		return t.child;
	}
	function cl(e, t) {
		return (e.lanes & t) !== 0 || (e = e.dependencies, !!(e !== null && Ca(e)));
	}
	function ll(e, t, n) {
		switch (t.tag) {
			case 3:
				Me(t, t.stateNode.containerInfo), va(t, V, e.memoizedState.cache), fa();
				break;
			case 27:
			case 5:
				Pe(t);
				break;
			case 4:
				Me(t, t.stateNode.containerInfo);
				break;
			case 10:
				va(t, t.type, t.memoizedProps.value);
				break;
			case 31:
				if (t.memoizedState !== null) return t.flags |= 128, No(t), null;
				break;
			case 13:
				var r = t.memoizedState;
				if (r !== null) {
					if (r.dehydrated !== null) return Mo(t), t.flags |= 128, null;
					r = Sa(e, t, n, !1);
					var i = t.child.childLanes;
					return r || (n & i) !== 0 ? Xc(e, t, n) : (Mo(t), e = sl(e, t, n), e === null ? null : e.sibling);
				}
				Mo(t);
				break;
			case 19:
				if (t.flags & 128) return al(e, t, n);
				if (i = !!(e.flags & 128), r = (n & t.childLanes) !== 0, r || (Sa(e, t, n, !1), r = (n & t.childLanes) !== 0), i) {
					if (r) return al(e, t, n);
					t.flags |= 128;
				}
				if (i = t.memoizedState, i !== null && (i.rendering = null, i.tail = null, i.lastEffect = null), Ro(t, Lo.current), r) break;
				return null;
			case 22: return t.lanes = 0, Ic(e, t, n, t.pendingProps);
			case 24: va(t, V, e.memoizedState.cache);
		}
		return sl(e, t, n);
	}
	function ul(e, t, n) {
		if (e !== null) {
			if (e.memoizedProps !== t.pendingProps) jc = !0;
			else {
				if (!cl(e, n) && !(t.flags & 128)) return jc = !1, ll(e, t, n);
				jc = !!(e.flags & 131072);
			}
		} else jc = !1, B && t.flags & 1048576 && ea(t, qi, t.index);
		switch (t.lanes = 0, t.tag) {
			case 16:
				e: {
					var r = t.pendingProps;
					if (e = eo(t.elementType), t.type = e, typeof e == "function") Pi(e) ? (r = bc(e, r), t.tag = 1, t = Gc(null, t, e, r, n)) : (t.tag = 0, t = Uc(null, t, e, r, n));
					else {
						if (e != null) {
							var a = e.$$typeof;
							if (a === D) {
								t.tag = 11, t = Nc(null, t, e, r, n);
								break e;
							}
							if (a === de) {
								t.tag = 14, t = Pc(null, t, e, r, n);
								break e;
							}
							if (a === E) {
								t.tag = 10, t.type = e, t = ol(null, t, n);
								break e;
							}
						}
						throw t = be(e) || e, Error(i(306, t, ""));
					}
				}
				return t;
			case 0: return Uc(e, t, t.type, t.pendingProps, n);
			case 1: return r = t.type, a = bc(r, t.pendingProps), Gc(e, t, r, a, n);
			case 3:
				e: {
					if (Me(t, t.stateNode.containerInfo), e === null) throw Error(i(387));
					r = t.pendingProps;
					var o = t.memoizedState;
					a = o.element, ho(e, t), So(t, r, null, n);
					var s = t.memoizedState;
					if (r = s.cache, va(t, V, r), r !== o.cache && xa(t, [V], n, !0), xo(), r = s.element, o.isDehydrated) {
						if (o = {
							element: r,
							isDehydrated: !1,
							cache: s.cache
						}, t.updateQueue.baseState = o, t.memoizedState = o, t.flags & 256) {
							t = Kc(e, t, r, n);
							break e;
						}
						if (r !== a) {
							a = Ui(Error(i(424)), t), ma(a), t = Kc(e, t, r, n);
							break e;
						}
						for (e = t.stateNode.containerInfo, e = e.nodeType === 9 ? e.body : e.nodeName === "HTML" ? e.ownerDocument.body : e, z = lm(e.firstChild), ia = t, B = !0, aa = null, oa = !0, n = fo(t, null, r, n), t.child = n; n;) n.flags = n.flags & -3 | 0x8001000, n = n.sibling;
					} else {
						if (fa(), r === a) {
							t = sl(e, t, n);
							break e;
						}
						Mc(e, t, r, n);
					}
					t = t.child;
				}
				return t;
			case 26: return Hc(e, t), e === null ? (n = Nm(t.type, null, t.pendingProps, null)) ? t.memoizedState = n : B || (t.stateNode = fp(t.type, t.pendingProps, Ae.current, t)) : t.memoizedState = Nm(t.type, e.memoizedProps, t.pendingProps, e.memoizedState), null;
			case 27: return Pe(t), e === null && B && (r = t.stateNode = hm(t.type, t.pendingProps, Ae.current), ia = t, oa = !0, a = z, Sp(t.type) ? (um = a, z = lm(r.firstChild)) : z = a), Mc(e, t, t.pendingProps.children, n), Hc(e, t), e === null && (t.flags |= 4194304), t.child;
			case 5: return e === null && B && ((a = r = z) && (r = rm(r, t.type, t.pendingProps, oa), r === null ? a = !1 : (t.stateNode = r, ia = t, z = lm(r.firstChild), oa = !1, a = !0)), a || ca(t)), Pe(t), a = t.type, o = t.pendingProps, s = e === null ? null : e.memoizedProps, r = o.children, pp(a, o) ? r = null : s !== null && pp(a, s) && (t.flags |= 32), t.memoizedState !== null && (a = Qo(e, t, ts, null, null, n), sh._currentValue = a), Hc(e, t), Mc(e, t, r, n), t.child;
			case 6: return e === null && B && ((e = n = z) && (n = im(n, t.pendingProps, oa), n === null ? e = !1 : (t.stateNode = n, ia = t, z = null, e = !0)), e || ca(t)), null;
			case 13: return Xc(e, t, n);
			case 4: return Me(t, t.stateNode.containerInfo), r = t.pendingProps, e === null ? t.child = uo(t, null, r, n) : Mc(e, t, r, n), t.child;
			case 11: return Nc(e, t, t.type, t.pendingProps, n);
			case 7: return r = t.pendingProps, Hc(e, t), Mc(e, t, r, n), t.child;
			case 8:
			case 12: return Mc(e, t, t.pendingProps.children, n), t.child;
			case 10: return ol(e, t, n);
			case 9: return a = t.type._context, r = t.pendingProps.children, wa(t), a = Ta(a), r = r(a), t.flags |= 1, Mc(e, t, r, n), t.child;
			case 14: return Pc(e, t, t.type, t.pendingProps, n);
			case 15: return Fc(e, t, t.type, t.pendingProps, n);
			case 19: return al(e, t, n);
			case 31: return Vc(e, t, n);
			case 22: return Ic(e, t, n, t.pendingProps);
			case 24: return wa(t), r = Ta(V), e === null ? (a = Ga(), a === null && (a = $u, o = ja(), a.pooledCache = o, o.refCount++, o !== null && (a.pooledCacheLanes |= n), a = o), t.memoizedState = {
				parent: r,
				cache: a
			}, mo(t), va(t, V, a)) : ((e.lanes & n) !== 0 && (ho(e, t), So(t, null, null, n), xo()), a = e.memoizedState, o = t.memoizedState, a.parent === r ? (r = o.cache, va(t, V, r), r !== a.cache && xa(t, [V], n, !0)) : (a = {
				parent: r,
				cache: r
			}, t.memoizedState = a, t.lanes === 0 && (t.memoizedState = t.updateQueue.baseState = a), va(t, V, r))), Mc(e, t, t.pendingProps.children, n), t.child;
			case 30: return t.stateNode === null && (t.stateNode = {
				autoName: null,
				paired: null,
				clones: null,
				ref: null
			}), r = t.pendingProps, r.name != null && r.name !== "auto" ? t.flags |= e === null ? 18882560 : 18874368 : B && ta(t), e !== null && e.memoizedProps.name !== r.name ? t.flags |= 4194816 : Hc(e, t), Mc(e, t, r.children, n), t.child;
			case 29: throw t.pendingProps;
		}
		throw Error(i(156, t.tag));
	}
	function dl(e) {
		e.flags |= 4;
	}
	function fl(e, t, n, r, i) {
		var a;
		if ((a = !!(e.mode & 32)) && (a = n === null ? Jm(t, r) : Jm(t, r) && (r.src !== n.src || r.srcSet !== n.srcSet)), a) {
			if (e.flags |= 16777216, (i & 335544128) === i) {
				if (e.stateNode.complete) e.flags |= 8192;
				else if (Ud()) e.flags |= 8192;
				else throw to = Za, Ya;
			}
		} else e.flags &= -16777217;
	}
	function pl(e, t) {
		if (t.type !== "stylesheet" || t.state.loading & 4) e.flags &= -16777217;
		else if (e.flags |= 16777216, !Ym(t)) {
			if (Ud()) e.flags |= 8192;
			else throw to = Za, Ya;
		}
	}
	function ml(e, t) {
		t !== null && (e.flags |= 4), e.flags & 16384 && (t = e.tag === 22 ? 536870912 : vt(), e.lanes |= t, ud |= t);
	}
	function hl(e, t) {
		if (!B) switch (e.tailMode) {
			case "visible": break;
			case "collapsed":
				for (var n = e.tail, r = null; n !== null;) n.alternate !== null && (r = n), n = n.sibling;
				r === null ? t || e.tail === null ? e.tail = null : e.tail.sibling = null : r.sibling = null;
				break;
			default:
				for (t = e.tail, n = null; t !== null;) t.alternate !== null && (n = t), t = t.sibling;
				n === null ? e.tail = null : n.sibling = null;
		}
	}
	function gl(e) {
		var t = e.alternate !== null && e.alternate.child === e.child, n = 0, r = 0;
		if (t) for (var i = e.child; i !== null;) n |= i.lanes | i.childLanes, r |= i.subtreeFlags & 0x47f00000, r |= i.flags & 0x47f00000, i.return = e, i = i.sibling;
		else for (i = e.child; i !== null;) n |= i.lanes | i.childLanes, r |= i.subtreeFlags, r |= i.flags, i.return = e, i = i.sibling;
		return e.subtreeFlags |= r, e.childLanes = n, t;
	}
	function _l(e, t, n) {
		var r = t.pendingProps;
		switch (na(t), t.tag) {
			case 16:
			case 15:
			case 0:
			case 11:
			case 7:
			case 8:
			case 12:
			case 9:
			case 14:
			case 1: return gl(t), null;
			case 3: return n = t.stateNode, r = null, e !== null && (r = e.memoizedState.cache), t.memoizedState.cache !== r && (t.flags |= 2048), ya(V), Ne(), n.pendingContext && (n.context = n.pendingContext, n.pendingContext = null), (e === null || e.child === null) && (da(t) ? dl(t) : e === null || e.memoizedState.isDehydrated && !(t.flags & 256) || (t.flags |= 1024, pa())), gl(t), null;
			case 26:
				var a = t.type, o = t.memoizedState;
				return e === null ? (dl(t), o === null ? (gl(t), fl(t, a, null, r, n)) : (gl(t), pl(t, o))) : o ? o === e.memoizedState ? (gl(t), t.flags &= -16777217) : (dl(t), gl(t), pl(t, o)) : (e = e.memoizedProps, e !== r && dl(t), gl(t), fl(t, a, e, r, n)), null;
			case 27:
				if (Fe(t), n = Ae.current, a = t.type, e !== null && t.stateNode != null) e.memoizedProps !== r && dl(t);
				else {
					if (!r) {
						if (t.stateNode === null) throw Error(i(166));
						return gl(t), t.subtreeFlags &= -33554433, null;
					}
					e = Oe.current, da(t) ? la(t, e) : (e = hm(a, r, n), t.stateNode = e, dl(t));
				}
				return gl(t), t.subtreeFlags &= -33554433, null;
			case 5:
				if (Fe(t), a = t.type, e !== null && t.stateNode != null) e.memoizedProps !== r && dl(t);
				else {
					if (!r) {
						if (t.stateNode === null) throw Error(i(166));
						return gl(t), t.subtreeFlags &= -33554433, null;
					}
					if (o = Oe.current, da(t)) la(t, o);
					else {
						var s = lp(Ae.current);
						switch (o) {
							case 1:
								o = s.createElementNS("http://www.w3.org/2000/svg", a);
								break;
							case 2:
								o = s.createElementNS("http://www.w3.org/1998/Math/MathML", a);
								break;
							default: switch (a) {
								case "svg":
									o = s.createElementNS("http://www.w3.org/2000/svg", a);
									break;
								case "math":
									o = s.createElementNS("http://www.w3.org/1998/Math/MathML", a);
									break;
								case "script":
									o = s.createElement("div"), o.innerHTML = "<script><\/script>", o = o.removeChild(o.firstChild);
									break;
								case "select":
									o = typeof r.is == "string" ? s.createElement("select", { is: r.is }) : s.createElement("select"), r.multiple ? o.multiple = !0 : r.size && (o.size = r.size);
									break;
								default: o = typeof r.is == "string" ? s.createElement(a, { is: r.is }) : s.createElement(a);
							}
						}
						o[At] = t, o[jt] = r;
						e: for (s = t.child; s !== null;) {
							if (s.tag === 5 || s.tag === 6) o.appendChild(s.stateNode);
							else if (s.tag !== 4 && s.tag !== 27 && s.child !== null) {
								s.child.return = s, s = s.child;
								continue;
							}
							if (s === t) break;
							for (; s.sibling === null;) {
								if (s.return === null || s.return === t) break e;
								s = s.return;
							}
							s.sibling.return = s.return, s = s.sibling;
						}
						switch (t.stateNode = o, np(o, a, r), a) {
							case "button":
							case "input":
							case "select":
							case "textarea":
								r = !!r.autoFocus;
								break;
							case "img":
								r = !0;
								break;
							default: r = !1;
						}
						r && dl(t);
					}
				}
				return gl(t), t.subtreeFlags &= -33554433, fl(t, t.type, e === null ? null : e.memoizedProps, t.pendingProps, n), null;
			case 6:
				if (e && t.stateNode != null) e.memoizedProps !== r && dl(t);
				else {
					if (typeof r != "string" && t.stateNode === null) throw Error(i(166));
					if (e = Ae.current, da(t)) {
						if (e = t.stateNode, n = t.memoizedProps, r = null, a = ia, a !== null) switch (a.tag) {
							case 27:
							case 5: r = a.memoizedProps;
						}
						e[At] = t, e = !!(e.nodeValue === n || r !== null && !0 === r.suppressHydrationWarning || ep(e.nodeValue, n)), e || ca(t, !0);
					} else e = lp(e).createTextNode(r), e[At] = t, t.stateNode = e;
				}
				return gl(t), null;
			case 31:
				if (n = t.memoizedState, e === null || e.memoizedState !== null) {
					if (r = da(t), n !== null) {
						if (e === null) {
							if (!r) throw Error(i(318));
							if (e = t.memoizedState, e = e === null ? null : e.dehydrated, !e) throw Error(i(557));
							e[At] = t;
						} else fa(), !(t.flags & 128) && (t.memoizedState = null), t.flags |= 4;
						gl(t), e = !1;
					} else n = pa(), e !== null && e.memoizedState !== null && (e.memoizedState.hydrationErrors = n), e = !0;
					if (!e) return t.flags & 256 ? (Io(t), t) : (Io(t), null);
					if (t.flags & 128) throw Error(i(558));
				}
				return gl(t), null;
			case 13:
				if (r = t.memoizedState, e === null || e.memoizedState !== null && e.memoizedState.dehydrated !== null) {
					if (a = da(t), r !== null && r.dehydrated !== null) {
						if (e === null) {
							if (!a) throw Error(i(318));
							if (a = t.memoizedState, a = a === null ? null : a.dehydrated, !a) throw Error(i(317));
							a[At] = t;
						} else fa(), !(t.flags & 128) && (t.memoizedState = null), t.flags |= 4;
						gl(t), a = !1;
					} else a = pa(), e !== null && e.memoizedState !== null && (e.memoizedState.hydrationErrors = a), a = !0;
					if (!a) return t.flags & 256 ? (Io(t), t) : (Io(t), null);
				}
				return Io(t), t.flags & 128 ? (t.lanes = n, t) : (n = r !== null, e = e !== null && e.memoizedState !== null, n && (r = t.child, a = null, r.alternate !== null && r.alternate.memoizedState !== null && r.alternate.memoizedState.cachePool !== null && (a = r.alternate.memoizedState.cachePool.pool), o = null, r.memoizedState !== null && r.memoizedState.cachePool !== null && (o = r.memoizedState.cachePool.pool), o !== a && (r.flags |= 2048)), n !== e && n && (t.child.flags |= 8192), ml(t, t.updateQueue), gl(t), null);
			case 4: return Ne(), e === null && Wf(t.stateNode.containerInfo), t.flags |= 67108864, gl(t), null;
			case 10: return ya(t.type), gl(t), null;
			case 19:
				if (zo(t), r = t.memoizedState, r === null) return gl(t), null;
				if (a = !!(t.flags & 128), o = r.rendering, o === null) {
					if (a) hl(r, !1);
					else {
						if (ad !== 0 || e !== null && e.flags & 128) for (e = t.child; e !== null;) {
							if (o = Bo(e), o !== null) {
								for (t.flags |= 128, hl(r, !1), e = o.updateQueue, t.updateQueue = e, ml(t, e), t.subtreeFlags = 0, e = n, n = t.child; n !== null;) Ii(n, e), n = n.sibling;
								return Ro(t, Lo.current & 1 | 2), B && $i(t, r.treeForkCount), t.child;
							}
							e = e.sibling;
						}
						r.tail !== null && Je() > gd && (t.flags |= 128, a = !0, hl(r, !1), t.lanes = 4194304);
					}
				} else {
					if (!a) {
						if (e = Bo(o), e !== null) {
							if (t.flags |= 128, a = !0, e = e.updateQueue, t.updateQueue = e, ml(t, e), hl(r, !0), r.tail === null && r.tailMode !== "collapsed" && r.tailMode !== "visible" && !o.alternate && !B) return gl(t), null;
						} else 2 * Je() - r.renderingStartTime > gd && n !== 536870912 && (t.flags |= 128, a = !0, hl(r, !1), t.lanes = 4194304);
					}
					r.isBackwards ? (o.sibling = t.child, t.child = o) : (e = r.last, e === null ? t.child = o : e.sibling = o, r.last = o);
				}
				if (r.tail !== null) {
					e = r.tail;
					e: {
						for (n = e; n !== null;) {
							if (n.alternate !== null) {
								n = !1;
								break e;
							}
							n = n.sibling;
						}
						n = !0;
					}
					return r.rendering = e, r.tail = e.sibling, r.renderingStartTime = Je(), e.sibling = null, o = Lo.current, o = a ? o & 1 | 2 : o & 1, r.tailMode === "visible" || r.tailMode === "collapsed" || !n || B ? Ro(t, o) : (n = o, De(Ao, t), De(Lo, n), jo === null && (jo = t)), B && $i(t, r.treeForkCount), e;
				}
				return gl(t), null;
			case 22:
			case 23: return Io(t), ko(), r = t.memoizedState !== null, e === null ? r && (t.flags |= 8192) : e.memoizedState !== null !== r && (t.flags |= 8192), r ? n & 536870912 && !(t.flags & 128) && (gl(t), t.subtreeFlags & 6 && (t.flags |= 8192)) : gl(t), n = t.updateQueue, n !== null && ml(t, n.retryQueue), n = null, e !== null && e.memoizedState !== null && e.memoizedState.cachePool !== null && (n = e.memoizedState.cachePool.pool), r = null, t.memoizedState !== null && t.memoizedState.cachePool !== null && (r = t.memoizedState.cachePool.pool), r !== n && (t.flags |= 2048), e !== null && Ee(Wa), null;
			case 24: return n = null, e !== null && (n = e.memoizedState.cache), t.memoizedState.cache !== n && (t.flags |= 2048), ya(V), gl(t), null;
			case 25: return null;
			case 30: return t.flags |= 33554432, gl(t), null;
		}
		throw Error(i(156, t.tag));
	}
	function vl(e, t) {
		switch (na(t), t.tag) {
			case 1: return e = t.flags, e & 65536 ? (t.flags = e & -65537 | 128, t) : null;
			case 3: return ya(V), Ne(), e = t.flags, e & 65536 && !(e & 128) ? (t.flags = e & -65537 | 128, t) : null;
			case 26:
			case 27:
			case 5: return Fe(t), null;
			case 31:
				if (t.memoizedState !== null) {
					if (Io(t), t.alternate === null) throw Error(i(340));
					fa();
				}
				return e = t.flags, e & 65536 ? (t.flags = e & -65537 | 128, t) : null;
			case 13:
				if (Io(t), e = t.memoizedState, e !== null && e.dehydrated !== null) {
					if (t.alternate === null) throw Error(i(340));
					fa();
				}
				return e = t.flags, e & 65536 ? (t.flags = e & -65537 | 128, t) : null;
			case 19: return zo(t), e = t.flags, e & 65536 ? (t.flags = e & -65537 | 128, e = t.memoizedState, e !== null && (e.rendering = null, e.tail = null), t.flags |= 4, t) : null;
			case 4: return Ne(), null;
			case 10: return ya(t.type), null;
			case 22:
			case 23: return Io(t), ko(), e !== null && Ee(Wa), e = t.flags, e & 65536 ? (t.flags = e & -65537 | 128, t) : null;
			case 24: return ya(V), null;
			default: return null;
		}
	}
	function yl(e, t) {
		switch (na(t), t.tag) {
			case 3:
				ya(V), Ne();
				break;
			case 26:
			case 27:
			case 5:
				Fe(t);
				break;
			case 4:
				Ne();
				break;
			case 31:
				t.memoizedState !== null && Io(t);
				break;
			case 13:
				Io(t);
				break;
			case 19:
				zo(t);
				break;
			case 10:
				ya(t.type);
				break;
			case 22:
			case 23:
				Io(t), ko(), e !== null && Ee(Wa);
				break;
			case 24: ya(V);
		}
	}
	function bl(e, t) {
		try {
			var n = t.updateQueue, r = n === null ? null : n.lastEffect;
			if (r !== null) {
				var i = r.next;
				n = i;
				do {
					if ((n.tag & e) === e) {
						r = void 0;
						var a = n.create, o = n.inst;
						r = a(), o.destroy = r;
					}
					n = n.next;
				} while (n !== i);
			}
		} catch (e) {
			Z(t, t.return, e);
		}
	}
	function xl(e, t, n) {
		try {
			var r = t.updateQueue, i = r === null ? null : r.lastEffect;
			if (i !== null) {
				var a = i.next;
				r = a;
				do {
					if ((r.tag & e) === e) {
						var o = r.inst, s = o.destroy;
						if (s !== void 0) {
							o.destroy = void 0, i = t;
							var c = n, l = s;
							try {
								l();
							} catch (e) {
								Z(i, c, e);
							}
						}
					}
					r = r.next;
				} while (r !== a);
			}
		} catch (e) {
			Z(t, t.return, e);
		}
	}
	function Sl(e) {
		var t = e.updateQueue;
		if (t !== null) {
			var n = e.stateNode;
			try {
				wo(t, n);
			} catch (t) {
				Z(e, e.return, t);
			}
		}
	}
	function Cl(e, t, n) {
		n.props = bc(e.type, e.memoizedProps), n.state = e.memoizedState;
		try {
			n.componentWillUnmount();
		} catch (n) {
			Z(e, t, n);
		}
	}
	function wl(e, t) {
		try {
			var n = e.ref;
			if (n !== null) {
				switch (e.tag) {
					case 26:
					case 27:
					case 5:
						var r = e.stateNode;
						break;
					case 30:
						var i = e.stateNode, a = vi(e.memoizedProps, i);
						(i.ref === null || i.ref.name !== a) && (i.ref = Pp(a)), r = i.ref;
						break;
					case 7:
						if (e.stateNode === null) {
							var o = new Fp(e);
							m(e.child, !1, Qp, o, void 0, void 0), e.stateNode = o;
						}
						r = e.stateNode;
						break;
					default: r = e.stateNode;
				}
				typeof n == "function" ? e.refCleanup = n(r) : n.current = r;
			}
		} catch (n) {
			Z(e, t, n);
		}
	}
	function Tl(e, t) {
		var n = e.ref, r = e.refCleanup;
		if (n !== null) {
			if (typeof r == "function") try {
				r();
			} catch (n) {
				Z(e, t, n);
			} finally {
				e.refCleanup = null, e = e.alternate, e != null && (e.refCleanup = null);
			}
			else if (typeof n == "function") try {
				n(null);
			} catch (n) {
				Z(e, t, n);
			}
			else n.current = null;
		}
	}
	function El(e, t) {
		if ((e.tag === 5 || e.tag === 27 || e.tag === 6) && e.alternate === null && t !== null) for (var n = 0; n < t.length; n++) em(e.stateNode, t[n]);
	}
	function Dl(e) {
		for (var t = e.return; t !== null && (Al(t) && em(e.stateNode, t.stateNode), !kl(t));) t = t.return;
	}
	function Ol(e) {
		for (var t = e.return; t !== null && (Al(t) && tm(e.stateNode, t.stateNode), !kl(t));) t = t.return;
	}
	function kl(e) {
		return e.tag === 5 || e.tag === 3 || e.tag === 27;
	}
	function Al(e) {
		return e && e.tag === 7 && e.stateNode !== null;
	}
	function jl(e) {
		var t = e.type, n = e.memoizedProps, r = e.stateNode;
		try {
			switch (t) {
				case "button":
				case "input":
				case "select":
				case "textarea":
					n.autoFocus && r.focus();
					break;
				case "img": n.src ? r.src = n.src : n.srcSet && (r.srcset = n.srcSet);
			}
		} catch (t) {
			Z(e, e.return, t);
		}
	}
	function Ml(e, t, n) {
		try {
			var r = e.stateNode;
			ip(r, e.type, n, t), r[jt] = t;
		} catch (t) {
			Z(e, e.return, t);
		}
	}
	function Nl(e) {
		return e.tag === 5 || e.tag === 3 || e.tag === 26 || e.tag === 27 && Sp(e.type) || e.tag === 4;
	}
	function Pl(e) {
		e: for (;;) {
			for (; e.sibling === null;) {
				if (e.return === null || Nl(e.return)) return null;
				e = e.return;
			}
			for (e.sibling.return = e.return, e = e.sibling; e.tag !== 5 && e.tag !== 6 && e.tag !== 18;) {
				if (e.tag === 27 && Sp(e.type) || e.flags & 2 || e.child === null || e.tag === 4) continue e;
				e.child.return = e, e = e.child;
			}
			if (!(e.flags & 2)) return e.stateNode;
		}
	}
	function Fl(e, t, n, r) {
		var i = e.tag;
		if (i === 5 || i === 6) i = e.stateNode, t ? (n.nodeType === 9 ? n.body : n.nodeName === "HTML" ? n.ownerDocument.body : n).insertBefore(i, t) : (t = n.nodeType === 9 ? n.body : n.nodeName === "HTML" ? n.ownerDocument.body : n, t.appendChild(i), n = n._reactRootContainer, n != null || t.onclick !== null || (t.onclick = Cn)), El(e, r), M = !0;
		else if (i !== 4 && (i === 27 && (El(e, r), r = null, Sp(e.type) && (n = e.stateNode, t = null)), e = e.child, e !== null)) for (Fl(e, t, n, r), e = e.sibling; e !== null;) Fl(e, t, n, r), e = e.sibling;
	}
	function Il(e, t, n, r) {
		var i = e.tag;
		if (i === 5 || i === 6) i = e.stateNode, t ? n.insertBefore(i, t) : n.appendChild(i), El(e, r), M = !0;
		else if (i !== 4 && (i === 27 && (El(e, r), r = null, Sp(e.type) && (n = e.stateNode)), e = e.child, e !== null)) for (Il(e, t, n, r), e = e.sibling; e !== null;) Il(e, t, n, r), e = e.sibling;
	}
	function Ll(e) {
		var t = e.stateNode, n = e.memoizedProps;
		try {
			for (var r = e.type, i = t.attributes; i.length;) t.removeAttributeNode(i[0]);
			np(t, r, n), t[At] = e, t[jt] = n;
		} catch (t) {
			Z(e, e.return, t);
		}
	}
	var Rl = !1, zl = null;
	function Bl(e) {
		(e.tag === 30 || e.subtreeFlags & 33554432) && (Rl = !0);
	}
	var Vl = null;
	function Hl() {
		var e = Vl;
		return Vl = null, e;
	}
	var Ul = 0;
	function Wl(e, t, n, r, i) {
		return Ul = 0, Gl(e.child, t, n, r, i);
	}
	function Gl(e, t, n, r, i) {
		for (var a = !1; e !== null;) {
			if (e.tag === 5) {
				var o = e.stateNode;
				if (r !== null) {
					var s = Op(o);
					r.push(s), s.view && (a = !0);
				} else a || Op(o).view && (a = !0);
				Rl = !0, Tp(o, Ul === 0 ? t : t + "_" + Ul, n), Ul++;
			} else e.tag === 22 && e.memoizedState !== null || e.tag === 30 && i || Gl(e.child, t, n, r, i) && (a = !0);
			e = e.sibling;
		}
		return a;
	}
	function Kl(e, t) {
		for (; e !== null;) e.tag === 5 ? Ep(e.stateNode, e.memoizedProps) : e.tag === 22 && e.memoizedState !== null || e.tag === 30 && t || Kl(e.child, t), e = e.sibling;
	}
	function ql(e) {
		if (e.subtreeFlags & 18874368) for (e = e.child; e !== null;) {
			if ((e.tag !== 22 || e.memoizedState === null) && (ql(e), e.tag === 30 && e.flags & 18874368 && e.stateNode.paired)) {
				var t = e.memoizedProps;
				if (t.name == null || t.name === "auto") throw Error(i(544));
				var n = t.name;
				t = bi(t.default, t.share), t !== "none" && (Wl(e, n, t, null, !1) || Kl(e.child, !1));
			}
			e = e.sibling;
		}
	}
	function Jl(e, t) {
		if (e.tag === 30) {
			var n = e.stateNode, r = e.memoizedProps, i = vi(r, n), a = bi(r.default, n.paired ? r.share : r.enter);
			a === "none" ? ql(e) : Wl(e, i, a, null, !1) ? (ql(e), n.paired || t || Nd(e, r.onEnter)) : Kl(e.child, !1);
		} else if (e.subtreeFlags & 33554432) for (e = e.child; e !== null;) Jl(e, t), e = e.sibling;
		else ql(e);
	}
	function Yl(e) {
		if (zl !== null && zl.size !== 0) {
			var t = zl;
			if (e.subtreeFlags & 18874368) for (e = e.child; e !== null;) {
				if (e.tag !== 22 || e.memoizedState === null) {
					if (e.tag === 30 && e.flags & 18874368) {
						var n = e.memoizedProps, r = n.name;
						if (r != null && r !== "auto") {
							var i = t.get(r);
							if (i !== void 0) {
								var a = bi(n.default, n.share);
								if (a !== "none" && (Wl(e, r, a, null, !1) ? (a = e.stateNode, i.paired = a, a.paired = i, Nd(e, n.onShare)) : Kl(e.child, !1)), t.delete(r), t.size === 0) break;
							}
						}
					}
					Yl(e);
				}
				e = e.sibling;
			}
		}
	}
	function Xl(e) {
		if (e.tag === 30) {
			var t = e.memoizedProps, n = vi(t, e.stateNode), r = zl === null ? void 0 : zl.get(n), i = bi(t.default, r === void 0 ? t.exit : t.share);
			i !== "none" && (Wl(e, n, i, null, !1) ? r === void 0 ? Nd(e, t.onExit) : (i = e.stateNode, r.paired = i, i.paired = r, zl.delete(n), Nd(e, t.onShare)) : Kl(e.child, !1)), zl !== null && Yl(e);
		} else if (e.subtreeFlags & 33554432) for (e = e.child; e !== null;) Xl(e), e = e.sibling;
		else zl !== null && Yl(e);
	}
	function Zl(e) {
		for (e = e.child; e !== null;) {
			if (e.tag === 30) {
				var t = e.memoizedProps, n = vi(t, e.stateNode);
				t = bi(t.default, t.update), e.flags &= -5, t !== "none" && Wl(e, n, t, e.memoizedState = [], !1);
			} else e.subtreeFlags & 33554432 && Zl(e);
			e = e.sibling;
		}
	}
	function Ql(e) {
		if (e.subtreeFlags & 18874368) for (e = e.child; e !== null;) {
			if (e.tag !== 22 || e.memoizedState === null) {
				if (e.tag === 30 && e.flags & 18874368) {
					var t = e.stateNode;
					t.paired !== null && (t.paired = null, Kl(e.child, !1));
				}
				Ql(e);
			}
			e = e.sibling;
		}
	}
	function $l(e) {
		if (e.tag === 30) e.stateNode.paired = null, Kl(e.child, !1), Ql(e);
		else if (e.subtreeFlags & 33554432) for (e = e.child; e !== null;) $l(e), e = e.sibling;
		else Ql(e);
	}
	function eu(e) {
		for (e = e.child; e !== null;) e.tag === 30 ? Kl(e.child, !1) : e.subtreeFlags & 33554432 && eu(e), e = e.sibling;
	}
	function tu(e, t, n, r, i, a, o) {
		for (var s = !1; t !== null;) {
			if (t.tag === 5) {
				var c = t.stateNode;
				if (a !== null && Ul < a.length) {
					var l = a[Ul], u = Op(c);
					(l.view || u.view) && (s = !0);
					var d;
					if (d = !(e.flags & 4)) {
						if (u.clip) d = !0;
						else {
							d = l.rect;
							var f = u.rect;
							d = d.y !== f.y || d.x !== f.x || d.height !== f.height || d.width !== f.width;
						}
					}
					d && (e.flags |= 4), u.abs ? u = !l.abs : (l = l.rect, u = u.rect, u = l.height !== u.height || l.width !== u.width), u && (e.flags |= 32);
				} else e.flags |= 32;
				e.flags & 4 && Tp(c, Ul === 0 ? n : n + "_" + Ul, i), s && e.flags & 4 || (Vl === null && (Vl = []), Vl.push(c, Ul === 0 ? r : r + "_" + Ul, t.memoizedProps)), Ul++;
			} else (t.tag !== 22 || t.memoizedState === null) && (t.tag === 30 && o ? e.flags |= t.flags & 32 : tu(e, t.child, n, r, i, a, o) && (s = !0));
			t = t.sibling;
		}
		return s;
	}
	function nu(e, t) {
		for (e = e.child; e !== null;) {
			if (e.tag === 30) {
				var n = e.memoizedProps, r = e.stateNode, i = vi(n, r), a = bi(n.default, n.update);
				if (t) {
					r = r.clones;
					var o = r === null ? null : r.map(kp);
				} else o = e.memoizedState, e.memoizedState = null;
				r = e;
				var s = e.child;
				Ul = 0, i = tu(r, s, i, i, a, o, !1), e.flags & 4 && i && (t || Nd(e, n.onUpdate));
			} else e.subtreeFlags & 33554432 && nu(e, t);
			e = e.sibling;
		}
	}
	var ru = !1, K = !1, iu = !1, au = !1, ou = typeof WeakSet == "function" ? WeakSet : Set, su = null, cu = !1, lu = !1, uu = !1, du = !1;
	function fu(e, t, n) {
		if (e = e.containerInfo, sp = gh, e = Jr(e), Yr(e)) {
			if ("selectionStart" in e) var r = {
				start: e.selectionStart,
				end: e.selectionEnd
			};
			else e: {
				r = (r = e.ownerDocument) && r.defaultView || window;
				var i = r.getSelection && r.getSelection();
				if (i && i.rangeCount !== 0) {
					r = i.anchorNode;
					var a = i.anchorOffset, o = i.focusNode;
					i = i.focusOffset;
					try {
						r.nodeType, o.nodeType;
					} catch {
						r = null;
						break e;
					}
					var s = 0, c = -1, l = -1, u = 0, d = 0, f = e, p = null;
					t: for (;;) {
						for (var m; f !== r || a !== 0 && f.nodeType !== 3 || (c = s + a), f !== o || i !== 0 && f.nodeType !== 3 || (l = s + i), f.nodeType === 3 && (s += f.nodeValue.length), (m = f.firstChild) !== null;) p = f, f = m;
						for (;;) {
							if (f === e) break t;
							if (p === r && ++u === a && (c = s), p === o && ++d === i && (l = s), (m = f.nextSibling) !== null) break;
							f = p, p = f.parentNode;
						}
						f = m;
					}
					r = c === -1 || l === -1 ? null : {
						start: c,
						end: l
					};
				} else r = null;
			}
			r = r || {
				start: 0,
				end: 0
			};
		} else r = null;
		for (cp = {
			focusedElem: e,
			selectionRange: r
		}, gh = !1, n = (n & 335544064) === n, su = t, t = n ? 9270 : 1024; su !== null;) {
			if (e = su, n && (r = e.deletions, r !== null)) for (a = 0; a < r.length; a++) n && Xl(r[a]);
			if (e.alternate === null && e.flags & 2) n && Bl(e), pu(n);
			else {
				if (e.tag === 22) {
					if (r = e.alternate, e.memoizedState !== null) {
						r !== null && r.memoizedState === null && n && Xl(r), pu(n);
						continue;
					}
					if (r !== null && r.memoizedState !== null) {
						n && Bl(e), pu(n);
						continue;
					}
				}
				r = e.child, (e.subtreeFlags & t) !== 0 && r !== null ? (r.return = e, su = r) : (n && Zl(e), pu(n));
			}
		}
		zl = null;
	}
	function pu(e) {
		for (; su !== null;) {
			var t = su, n = e, r = t.alternate, a = t.flags;
			switch (t.tag) {
				case 0:
				case 11:
				case 15: break;
				case 1:
					if (a & 1024 && r !== null) {
						n = void 0, a = r.memoizedProps, r = r.memoizedState;
						var o = t.stateNode;
						try {
							var s = bc(t.type, a);
							n = o.getSnapshotBeforeUpdate(s, r), o.__reactInternalSnapshotBeforeUpdate = n;
						} catch (e) {
							Z(t, t.return, e);
						}
					}
					break;
				case 3:
					if (a & 1024) {
						if (r = t.stateNode.containerInfo, n = r.nodeType, n === 9) nm(r);
						else if (n === 1) switch (r.nodeName) {
							case "HEAD":
							case "HTML":
							case "BODY":
								nm(r);
								break;
							default: r.textContent = "";
						}
					}
					break;
				case 5:
				case 26:
				case 27:
				case 6:
				case 4:
				case 17: break;
				case 30:
					n && r !== null && (n = vi(r.memoizedProps, r.stateNode), a = t.memoizedProps, a = bi(a.default, a.update), a !== "none" && Wl(r, n, a, r.memoizedState = [], !0));
					break;
				default: if (a & 1024) throw Error(i(163));
			}
			if (r = t.sibling, r !== null) {
				r.return = t.return, su = r;
				break;
			}
			su = t.return;
		}
	}
	function mu(e, t, n) {
		var r = n.flags;
		switch (n.tag) {
			case 0:
			case 11:
			case 15:
				Pu(e, n), r & 4 && bl(5, n);
				break;
			case 1:
				if (Pu(e, n), r & 4) {
					if (e = n.stateNode, t === null) try {
						e.componentDidMount();
					} catch (e) {
						Z(n, n.return, e);
					}
					else {
						var i = bc(n.type, t.memoizedProps);
						t = t.memoizedState;
						try {
							e.componentDidUpdate(i, t, e.__reactInternalSnapshotBeforeUpdate);
						} catch (e) {
							Z(n, n.return, e);
						}
					}
				}
				r & 64 && Sl(n), r & 512 && wl(n, n.return);
				break;
			case 3:
				if (Pu(e, n), r & 64 && (e = n.updateQueue, e !== null)) {
					if (t = null, n.child !== null) switch (n.child.tag) {
						case 27:
						case 5:
						case 1: t = n.child.stateNode;
					}
					try {
						wo(e, t);
					} catch (e) {
						Z(n, n.return, e);
					}
				}
				break;
			case 27: t === null && r & 4 && Ll(n);
			case 26:
			case 5:
				Pu(e, n), t === null && r & 4 && jl(n), r & 512 && wl(n, n.return);
				break;
			case 12:
				Pu(e, n);
				break;
			case 31:
				Pu(e, n), r & 4 && Cu(e, n);
				break;
			case 13:
				Pu(e, n), r & 4 && wu(e, n), r & 64 && (e = n.memoizedState, e !== null && (e = e.dehydrated, e !== null && (n = _f.bind(null, n), cm(e, n))));
				break;
			case 22:
				if (r = n.memoizedState !== null || ru, !r) {
					var a = t !== null && t.memoizedState !== null || K;
					t = ru, i = K, ru = r, (K = a) && !i ? (r = 2, n.subtreeFlags & 8772 && (r |= 1), Iu(e, n, r)) : Pu(e, n), ru = t, K = i;
				}
				break;
			case 30:
				Pu(e, n), r & 512 && wl(n, n.return);
				break;
			case 7: r & 512 && wl(n, n.return);
			default: Pu(e, n);
		}
	}
	function hu(e, t) {
		for (e = e.child; e !== null;) gu(e, t), e = e.sibling;
	}
	function gu(e, t) {
		switch (e.tag) {
			case 5:
			case 26:
				try {
					var n = e.stateNode;
					if (t) {
						var r = n.style;
						typeof r.setProperty == "function" ? r.setProperty("display", "none", "important") : r.display = "none";
					} else {
						var i = e.stateNode, a = e.memoizedProps.style, o = a != null && a.hasOwnProperty("display") ? a.display : null;
						i.style.display = o == null || typeof o == "boolean" ? "" : ("" + o).trim();
					}
				} catch (t) {
					Z(e, e.return, t);
				}
				_u(e, t);
				break;
			case 6:
				try {
					e.stateNode.nodeValue = t ? "" : e.memoizedProps, M = !0;
				} catch (t) {
					Z(e, e.return, t);
				}
				break;
			case 18:
				try {
					var s = e.stateNode;
					t ? wp(s, !0) : wp(e.stateNode, !1);
				} catch (t) {
					Z(e, e.return, t);
				}
				break;
			case 22:
			case 23:
				e.memoizedState === null && hu(e, t);
				break;
			default: hu(e, t);
		}
	}
	function _u(e, t) {
		if (e.subtreeFlags & 67108864) for (e = e.child; e !== null;) {
			e: {
				var n = e, r = t;
				switch (n.tag) {
					case 4:
						gu(n, r);
						break e;
					case 22:
						n.memoizedState === null && _u(n, r);
						break e;
					default: _u(n, r);
				}
			}
			e = e.sibling;
		}
	}
	function vu(e) {
		var t = e.alternate;
		t !== null && (e.alternate = null, vu(t)), e.child = null, e.deletions = null, e.sibling = null, e.tag === 5 && (t = e.stateNode, t !== null && zt(t)), e.stateNode = null, e.return = null, e.dependencies = null, e.memoizedProps = null, e.memoizedState = null, e.pendingProps = null, e.stateNode = null, e.updateQueue = null;
	}
	var yu = null, bu = !1;
	function xu(e, t, n) {
		for (n = n.child; n !== null;) Su(e, t, n), n = n.sibling;
	}
	function Su(e, t, n) {
		if (it && typeof it.onCommitFiberUnmount == "function") try {
			it.onCommitFiberUnmount(rt, n);
		} catch {}
		switch (n.tag) {
			case 26:
				K || Tl(n, t), xu(e, t, n), n.memoizedState ? n.memoizedState.count-- : n.stateNode && !K && (n = n.stateNode, n.parentNode.removeChild(n));
				break;
			case 27:
				K || Tl(n, t), Ol(n);
				var r = yu, i = bu;
				Sp(n.type) && (yu = n.stateNode, bu = !1), xu(e, t, n), gm(n.stateNode, n.type, n.memoizedProps), yu = r, bu = i;
				break;
			case 5: K || Tl(n, t), Ol(n);
			case 6:
				if (n.tag === 6 && Ol(n), r = yu, i = bu, yu = null, xu(e, t, n), yu = r, bu = i, yu !== null) {
					if (bu) try {
						(yu.nodeType === 9 ? yu.body : yu.nodeName === "HTML" ? yu.ownerDocument.body : yu).removeChild(n.stateNode), M = !0;
					} catch (e) {
						Z(n, t, e);
					}
					else try {
						yu.removeChild(n.stateNode), M = !0;
					} catch (e) {
						Z(n, t, e);
					}
				}
				break;
			case 18:
				yu !== null && (bu ? (e = yu, Cp(e.nodeType === 9 ? e.body : e.nodeName === "HTML" ? e.ownerDocument.body : e, n.stateNode), Hh(e)) : Cp(yu, n.stateNode));
				break;
			case 4:
				r = yu, i = bu, yu = n.stateNode.containerInfo, bu = !0, xu(e, t, n), yu = r, bu = i;
				break;
			case 0:
			case 11:
			case 14:
			case 15:
				xl(2, n, t), K || xl(4, n, t), xu(e, t, n);
				break;
			case 1:
				K || (Tl(n, t), r = n.stateNode, typeof r.componentWillUnmount == "function" && Cl(n, t, r)), xu(e, t, n);
				break;
			case 21:
				xu(e, t, n);
				break;
			case 22:
				K = (r = K) || n.memoizedState !== null, xu(e, t, n), K = r;
				break;
			case 30:
				Tl(n, t), xu(e, t, n);
				break;
			case 7:
				K || Tl(n, t), xu(e, t, n);
				break;
			default: xu(e, t, n);
		}
	}
	function Cu(e, t) {
		if (t.memoizedState === null && (e = t.alternate, e !== null && (e = e.memoizedState, e !== null))) {
			e = e.dehydrated;
			try {
				Hh(e);
			} catch (e) {
				Z(t, t.return, e);
			}
		}
	}
	function wu(e, t) {
		if (t.memoizedState === null && (e = t.alternate, e !== null && (e = e.memoizedState, e !== null && (e = e.dehydrated, e !== null)))) try {
			Hh(e);
		} catch (e) {
			Z(t, t.return, e);
		}
	}
	function Tu(e) {
		switch (e.tag) {
			case 31:
			case 13:
			case 19:
				var t = e.stateNode;
				return t === null && (t = e.stateNode = new ou()), t;
			case 22: return e = e.stateNode, t = e._retryCache, t === null && (t = e._retryCache = new ou()), t;
			default: throw Error(i(435, e.tag));
		}
	}
	function Eu(e, t) {
		var n = Tu(e);
		t.forEach(function(t) {
			if (!n.has(t)) {
				n.add(t);
				var r = vf.bind(null, e, t);
				t.then(r, r);
			}
		});
	}
	function Du(e, t, n) {
		var r = t.deletions;
		if (r !== null) for (var a = 0; a < r.length; a++) {
			var o = r[a], s = e, c = t, l = c;
			e: for (; l !== null;) {
				switch (l.tag) {
					case 27:
						if (Sp(l.type)) {
							yu = l.stateNode, bu = !1;
							break e;
						}
						break;
					case 5:
						yu = l.stateNode, bu = !1;
						break e;
					case 3:
					case 4:
						yu = l.stateNode.containerInfo, bu = !0;
						break e;
				}
				l = l.return;
			}
			if (yu === null) throw Error(i(160));
			Su(s, c, o), yu = null, bu = !1, s = o.alternate, s !== null && (s.return = null), o.return = null;
		}
		if (t.subtreeFlags & 13886) for (t = t.child; t !== null;) ku(t, e, n), t = t.sibling;
	}
	var Ou = null;
	function ku(e, t, n) {
		var r = e.alternate, a = e.flags;
		switch (e.tag) {
			case 0:
			case 11:
			case 14:
			case 15:
				if (a & 4 && (r = e.updateQueue, r = r === null ? null : r.events, r !== null)) for (var o = 0; o < r.length; o++) {
					var s = r[o];
					s.ref.impl = s.nextImpl;
				}
				Du(t, e, n), Au(e), a & 4 && (xl(3, e, e.return), bl(3, e), xl(5, e, e.return));
				break;
			case 1:
				Du(t, e, n), Au(e), a & 512 && (K || r === null || Tl(r, r.return)), a & 64 && ru && (e = e.updateQueue, e !== null && (t = e.callbacks, t !== null && (n = e.shared.hiddenCallbacks, e.shared.hiddenCallbacks = n === null ? t : n.concat(t))));
				break;
			case 26:
				if (o = Ou, Du(t, e, n), Au(e), a & 512 && (K || r === null || Tl(r, r.return)), a & 4) {
					if (a = r === null ? null : r.memoizedState, n = e.memoizedState, r === null) {
						if (n === null) {
							if (e.stateNode === null) {
								if (ru) e.stateNode = fp(e.type, e.memoizedProps, t.containerInfo, e);
								else {
									e: {
										t = e.type, n = e.memoizedProps, a = o.ownerDocument || o;
										t: switch (t) {
											case "title":
												r = a.getElementsByTagName("title")[0], (!r || r[Lt] || r[At] || r.namespaceURI === "http://www.w3.org/2000/svg" || r.hasAttribute("itemprop")) && (r = a.createElement(t), a.head.insertBefore(r, a.querySelector("head > title"))), np(r, t, n), r[At] = e, Wt(r), t = r;
												break e;
											case "link":
												if (o = Gm("link", "href", a).get(t + (n.href || ""))) {
													for (s = 0; s < o.length; s++) if (r = o[s], r.getAttribute("href") === (n.href == null || n.href === "" ? null : n.href) && r.getAttribute("rel") === (n.rel == null ? null : n.rel) && r.getAttribute("title") === (n.title == null ? null : n.title) && r.getAttribute("crossorigin") === (n.crossOrigin == null ? null : n.crossOrigin)) {
														o.splice(s, 1);
														break t;
													}
												}
												r = a.createElement(t), np(r, t, n), a.head.appendChild(r);
												break;
											case "meta":
												if (o = Gm("meta", "content", a).get(t + (n.content || ""))) {
													for (s = 0; s < o.length; s++) if (r = o[s], r.getAttribute("content") === (n.content == null ? null : "" + n.content) && r.getAttribute("name") === (n.name == null ? null : n.name) && r.getAttribute("property") === (n.property == null ? null : n.property) && r.getAttribute("http-equiv") === (n.httpEquiv == null ? null : n.httpEquiv) && r.getAttribute("charset") === (n.charSet == null ? null : n.charSet)) {
														o.splice(s, 1);
														break t;
													}
												}
												r = a.createElement(t), np(r, t, n), a.head.appendChild(r);
												break;
											default: throw Error(i(468, t));
										}
										r[At] = e, Wt(r), t = r;
									}
									e.stateNode = t;
								}
							} else ru || Km(o, e.type, e.stateNode);
						} else e.stateNode = Bm(o, n, e.memoizedProps);
					} else a === n ? n === null && e.stateNode !== null && Ml(e, e.memoizedProps, r.memoizedProps) : (a === null ? (t = r.stateNode, t === null || K || t.parentNode.removeChild(t)) : a.count--, n === null ? ru || Km(o, e.type, e.stateNode) : Bm(o, n, e.memoizedProps));
				}
				break;
			case 27:
				Du(t, e, n), Au(e), a & 512 && (K || r === null || Tl(r, r.return)), r !== null && a & 4 && Ml(e, e.memoizedProps, r.memoizedProps);
				break;
			case 5:
				if (o = iu, iu = !1, Du(t, e, n), iu = o, Au(e), a & 512 && (K || r === null || Tl(r, r.return)), e.flags & 32) {
					t = e.stateNode;
					try {
						hn(t, ""), M = !0;
					} catch (t) {
						Z(e, e.return, t);
					}
				}
				a & 4 && e.stateNode != null && (t = e.memoizedProps, Ml(e, t, r === null ? t : r.memoizedProps)), a & 1024 && (au = !0);
				break;
			case 6:
				if (Du(t, e, n), Au(e), a & 4) {
					if (e.stateNode === null) throw Error(i(162));
					t = e.memoizedProps, n = e.stateNode;
					try {
						n.nodeValue = t, M = !0;
					} catch (t) {
						Z(e, e.return, t);
					}
				}
				break;
			case 3:
				if (M = !1, Wm = null, o = Ou, Ou = bm(t.containerInfo), Du(t, e, n), Ou = o, Au(e), a & 4 && r !== null && r.memoizedState.isDehydrated) try {
					Hh(t.containerInfo);
				} catch (t) {
					Z(e, e.return, t);
				}
				au && (au = !1, ju(e)), M = !1;
				break;
			case 4:
				a = iu, iu = ru, r = $t(), o = Ou, Ou = bm(e.stateNode.containerInfo), Du(t, e, n), Au(e), Ou = o, M && lu && (uu = !0), M = r, iu = a;
				break;
			case 12:
				Du(t, e, n), Au(e);
				break;
			case 31:
				Du(t, e, n), Au(e), a & 4 && (t = e.updateQueue, t !== null && (e.updateQueue = null, Eu(e, t)));
				break;
			case 13:
				Du(t, e, n), Au(e), e.child.flags & 8192 && e.memoizedState !== null != (r !== null && r.memoizedState !== null) && (md = Je()), a & 4 && (t = e.updateQueue, t !== null && (e.updateQueue = null, Eu(e, t)));
				break;
			case 22:
				o = e.memoizedState !== null, s = r !== null && r.memoizedState !== null;
				var c = ru, l = K, u = iu;
				ru = c || o, iu = u || o, K = l || s, Du(t, e, n), K = l, iu = u, ru = c, Au(e), a & 8192 && (t = e.stateNode, t._visibility = o ? t._visibility & -2 : t._visibility | 1, !o || r === null || s || ru || K || (t = s || K, n = ru, r = K, ru = o || ru, K = t, Fu(e, 2), ru = n, K = r), !o && iu || hu(e, o)), a & 4 && (t = e.updateQueue, t !== null && (n = t.retryQueue, n !== null && (t.retryQueue = null, Eu(e, n))));
				break;
			case 19:
				Du(t, e, n), Au(e), a & 4 && (t = e.updateQueue, t !== null && (e.updateQueue = null, Eu(e, t)));
				break;
			case 30:
				a & 512 && (K || r === null || Tl(r, r.return)), a = $t(), o = lu, s = (n & 335544064) === n, c = e.memoizedProps, lu = s && bi(c.default, c.update) !== "none", Du(t, e, n), Au(e), s && r !== null && M && (e.flags |= 4), lu = o, M = a;
				break;
			case 21: break;
			case 7: a & 512 && (K || r === null || Tl(r, r.return)), r && r.stateNode !== null && (r.stateNode._fragmentFiber = e);
			default: Du(t, e, n), Au(e);
		}
	}
	function Au(e) {
		var t = e.flags;
		if (t & 2) {
			try {
				for (var n, r = e.return; r !== null;) {
					if (Nl(r)) {
						n = r;
						break;
					}
					r = r.return;
				}
				r = null;
				for (var a = e.return; a !== null;) {
					if (Al(a)) {
						var o = a.stateNode;
						r === null ? r = [o] : r.push(o);
					}
					if (kl(a)) break;
					a = a.return;
				}
				var s = r;
				if (n == null) throw Error(i(160));
				switch (n.tag) {
					case 27:
						var c = n.stateNode;
						Il(e, Pl(e), c, s);
						break;
					case 5:
						var l = n.stateNode;
						n.flags & 32 && (hn(l, ""), n.flags &= -33), Il(e, Pl(e), l, s);
						break;
					case 3:
					case 4:
						var u = n.stateNode.containerInfo;
						Fl(e, Pl(e), u, s);
						break;
					default: throw Error(i(161));
				}
			} catch (t) {
				Z(e, e.return, t);
			}
			e.flags &= -3;
		}
		t & 4096 && (e.flags &= -4097);
	}
	function ju(e) {
		if (e.subtreeFlags & 1024) for (e = e.child; e !== null;) {
			var t = e;
			ju(t), t.tag === 5 && t.flags & 1024 && (t = t.stateNode, gh = !0, t.reset(), gh = !1), e = e.sibling;
		}
	}
	function Mu(e, t) {
		if (t.subtreeFlags & 9270) for (t = t.child; t !== null;) Nu(t, e), t = t.sibling;
		else nu(t, !1);
	}
	function Nu(e, t) {
		var n = e.alternate;
		if (n === null) Jl(e, !1);
		else switch (e.tag) {
			case 3:
				if (du = cu = !1, Hl(), Mu(t, e), !cu && !uu) {
					if (e = Vl, e !== null) for (var r = 0; r < e.length; r += 3) {
						n = e[r];
						var i = e[r + 1];
						Ep(n, e[r + 2]), n = n.ownerDocument.documentElement, n !== null && n.animate({
							opacity: [0, 0],
							pointerEvents: ["none", "none"]
						}, {
							duration: 0,
							fill: "forwards",
							pseudoElement: "::view-transition-group(" + i + ")"
						});
					}
					e = t.containerInfo, e = e.nodeType === 9 ? e.documentElement : e.ownerDocument.documentElement, e !== null && e.style.viewTransitionName === "" && (e.style.viewTransitionName = "none", e.animate({
						opacity: [0, 0],
						pointerEvents: ["none", "none"]
					}, {
						duration: 0,
						fill: "forwards",
						pseudoElement: "::view-transition-group(root)"
					}), e.animate({
						width: [0, 0],
						height: [0, 0]
					}, {
						duration: 0,
						fill: "forwards",
						pseudoElement: "::view-transition"
					})), du = !0;
				}
				Vl = null;
				break;
			case 5:
				Mu(t, e);
				break;
			case 4:
				r = cu, cu = !1, Mu(t, e), cu && (uu = !0), cu = r;
				break;
			case 22:
				e.memoizedState === null && (n.memoizedState === null ? Mu(t, e) : Jl(e, !1));
				break;
			case 30:
				r = cu, i = Hl(), cu = !1, Mu(t, e), cu && (e.flags |= 4);
				var a = e.memoizedProps, o = e.stateNode;
				t = vi(a, o), o = vi(n.memoizedProps, o);
				var s = bi(a.default, a.update);
				s === "none" ? t = !1 : (a = n.memoizedState, n.memoizedState = null, n = e.child, Ul = 0, t = tu(e, n, t, o, s, a, !0), Ul !== (a === null ? 0 : a.length) && (e.flags |= 32)), e.flags & 4 && t ? (Nd(e, e.memoizedProps.onUpdate), Vl = i) : i !== null && (i.push.apply(i, Vl), Vl = i), cu = e.flags & 32 ? !0 : r;
				break;
			default: Mu(t, e);
		}
	}
	function Pu(e, t) {
		if (t.subtreeFlags & 8772) for (t = t.child; t !== null;) mu(e, t.alternate, t), t = t.sibling;
	}
	function Fu(e, t) {
		for (e = e.child; e !== null;) {
			var n = e, r = t;
			switch (n.tag) {
				case 0:
				case 11:
				case 14:
				case 15:
					xl(4, n, n.return), Fu(n, r);
					break;
				case 1:
					Tl(n, n.return);
					var i = n.stateNode;
					typeof i.componentWillUnmount == "function" && Cl(n, n.return, i), Fu(n, r);
					break;
				case 27: r & 2 && gm(n.stateNode, n.type, n.memoizedProps);
				case 5:
					Tl(n, n.return), n.tag !== 5 && n.tag !== 27 || Ol(n), Fu(n, r);
					break;
				case 6:
					Ol(n);
					break;
				case 26:
					Tl(n, n.return), i = n.stateNode, n.memoizedState !== null || i === null || K || i.parentNode.removeChild(i), Fu(n, r);
					break;
				case 22:
					n.memoizedState === null && Fu(n, r);
					break;
				case 30:
					Tl(n, n.return), Fu(n, r);
					break;
				case 7: Tl(n, n.return);
				default: Fu(n, r);
			}
			e = e.sibling;
		}
	}
	function Iu(e, t, n) {
		for (n = t.subtreeFlags & 8772 ? n : n & -2, t = t.child; t !== null;) {
			var r = t.alternate, i = e, a = t, o = a.flags, s = !!(n & 1);
			switch (a.tag) {
				case 0:
				case 11:
				case 15:
					Iu(i, a, n), bl(4, a);
					break;
				case 1:
					if (Iu(i, a, n), r = a, i = r.stateNode, typeof i.componentDidMount == "function") try {
						i.componentDidMount();
					} catch (e) {
						Z(r, r.return, e);
					}
					if (r = a, i = r.updateQueue, i !== null) {
						var c = r.stateNode;
						try {
							var l = i.shared.hiddenCallbacks;
							if (l !== null) for (i.shared.hiddenCallbacks = null, i = 0; i < l.length; i++) Co(l[i], c);
						} catch (e) {
							Z(r, r.return, e);
						}
					}
					s && o & 64 && Sl(a), wl(a, a.return);
					break;
				case 27: n & 2 && Ll(a);
				case 5:
					a.tag !== 5 && a.tag !== 27 || Dl(a), Iu(i, a, n), s && r === null && o & 4 && jl(a), wl(a, a.return);
					break;
				case 6:
					Dl(a);
					break;
				case 26:
					c = a.stateNode, a.memoizedState !== null || c === null || ru || Km(bm(c.ownerDocument), a.type, c), Iu(i, a, n), s && r === null && o & 4 && jl(a), wl(a, a.return);
					break;
				case 12:
					Iu(i, a, n);
					break;
				case 31:
					Iu(i, a, n), s && o & 4 && Cu(i, a);
					break;
				case 13:
					Iu(i, a, n), s && o & 4 && wu(i, a);
					break;
				case 22:
					a.memoizedState === null && Iu(i, a, n), wl(a, a.return);
					break;
				case 30:
					Iu(i, a, n), wl(a, a.return);
					break;
				case 7: wl(a, a.return);
				default: Iu(i, a, n);
			}
			t = t.sibling;
		}
	}
	function Lu(e, t) {
		var n = null;
		e !== null && e.memoizedState !== null && e.memoizedState.cachePool !== null && (n = e.memoizedState.cachePool.pool), e = null, t.memoizedState !== null && t.memoizedState.cachePool !== null && (e = t.memoizedState.cachePool.pool), e !== n && (e != null && e.refCount++, n != null && Ma(n));
	}
	function Ru(e, t) {
		e = null, t.alternate !== null && (e = t.alternate.memoizedState.cache), t = t.memoizedState.cache, t !== e && (t.refCount++, e != null && Ma(e));
	}
	function zu(e, t, n, r) {
		var i = (n & 335544064) === n;
		if (t.subtreeFlags & (i ? 10262 : 10256)) for (t = t.child; t !== null;) Bu(e, t, n, r), t = t.sibling;
		else i && eu(t);
	}
	function Bu(e, t, n, r) {
		var i = (n & 335544064) === n;
		i && t.alternate === null && t.return !== null && t.return.alternate !== null && $l(t);
		var a = t.flags;
		switch (t.tag) {
			case 0:
			case 11:
			case 15:
				zu(e, t, n, r), a & 2048 && bl(9, t);
				break;
			case 1:
				zu(e, t, n, r);
				break;
			case 3:
				zu(e, t, n, r), i && du && (e = e.containerInfo, e = e.nodeType === 9 ? e.body : e.nodeName === "HTML" ? e.ownerDocument.body : e, e.style.viewTransitionName === "root" && (e.style.viewTransitionName = ""), e = e.ownerDocument.documentElement, e !== null && e.style.viewTransitionName === "none" && (e.style.viewTransitionName = "")), a & 2048 && (a = null, t.alternate !== null && (a = t.alternate.memoizedState.cache), t = t.memoizedState.cache, t !== a && (t.refCount++, a != null && Ma(a)));
				break;
			case 12:
				if (a & 2048) {
					zu(e, t, n, r), a = t.stateNode;
					try {
						var o = t.memoizedProps, s = o.id, c = o.onPostCommit;
						typeof c == "function" && c(s, t.alternate === null ? "mount" : "update", a.passiveEffectDuration, -0);
					} catch (e) {
						Z(t, t.return, e);
					}
				} else zu(e, t, n, r);
				break;
			case 31:
			case 13:
				zu(e, t, n, r);
				break;
			case 23: break;
			case 22:
				o = t.stateNode, s = t.alternate, t.memoizedState === null ? (i && s !== null && s.memoizedState !== null && $l(t), o._visibility & 2 ? zu(e, t, n, r) : (o._visibility |= 2, Vu(e, t, n, r, !!(t.subtreeFlags & 10256) || !1))) : (i && s !== null && s.memoizedState === null && $l(s), o._visibility & 2 ? zu(e, t, n, r) : Hu(e, t)), a & 2048 && Lu(s, t);
				break;
			case 24:
				zu(e, t, n, r), a & 2048 && Ru(t.alternate, t);
				break;
			case 30:
				i && (a = t.alternate, a !== null && (Kl(a.child, !0), Kl(t.child, !0))), zu(e, t, n, r);
				break;
			default: zu(e, t, n, r);
		}
	}
	function Vu(e, t, n, r, i) {
		for (i = i && (!!(t.subtreeFlags & 10256) || !1), t = t.child; t !== null;) {
			var a = e, o = t, s = n, c = r, l = o.flags;
			switch (o.tag) {
				case 0:
				case 11:
				case 15:
					Vu(a, o, s, c, i), bl(8, o);
					break;
				case 23: break;
				case 22:
					var u = o.stateNode;
					o.memoizedState === null ? (u._visibility |= 2, Vu(a, o, s, c, i)) : u._visibility & 2 ? Vu(a, o, s, c, i) : Hu(a, o), i && l & 2048 && Lu(o.alternate, o);
					break;
				case 24:
					Vu(a, o, s, c, i), i && l & 2048 && Ru(o.alternate, o);
					break;
				default: Vu(a, o, s, c, i);
			}
			t = t.sibling;
		}
	}
	function Hu(e, t) {
		if (t.subtreeFlags & 10256) for (t = t.child; t !== null;) {
			var n = e, r = t, i = r.flags;
			switch (r.tag) {
				case 22:
					Hu(n, r), i & 2048 && Lu(r.alternate, r);
					break;
				case 24:
					Hu(n, r), i & 2048 && Ru(r.alternate, r);
					break;
				default: Hu(n, r);
			}
			t = t.sibling;
		}
	}
	var Uu = 8192;
	function Wu(e, t, n) {
		if (e.subtreeFlags & Uu) for (e = e.child; e !== null;) Gu(e, t, n), e = e.sibling;
	}
	function Gu(e, t, n) {
		switch (e.tag) {
			case 26:
				Wu(e, t, n), e.flags & Uu && (e.memoizedState === null ? (e = e.stateNode, (t & 335544128) === t && Zm(n, e)) : Qm(n, Ou, e.memoizedState, e.memoizedProps));
				break;
			case 5:
				Wu(e, t, n), e.flags & Uu && (e = e.stateNode, (t & 335544128) === t && Zm(n, e));
				break;
			case 3:
			case 4:
				var r = Ou;
				Ou = bm(e.stateNode.containerInfo), Wu(e, t, n), Ou = r;
				break;
			case 22:
				e.memoizedState === null && (r = e.alternate, r !== null && r.memoizedState !== null ? (r = Uu, Uu = 16777216, Wu(e, t, n), Uu = r) : Wu(e, t, n));
				break;
			case 30:
				if ((e.flags & Uu) !== 0 && (r = e.memoizedProps.name, r != null && r !== "auto")) {
					var i = e.stateNode;
					i.paired = null, zl === null && (zl = /* @__PURE__ */ new Map()), zl.set(r, i);
				}
				Wu(e, t, n);
				break;
			default: Wu(e, t, n);
		}
	}
	function Ku(e) {
		var t = e.alternate;
		if (t !== null && (e = t.child, e !== null)) {
			t.child = null;
			do
				t = e.sibling, e.sibling = null, e = t;
			while (e !== null);
		}
	}
	function qu(e) {
		var t = e.deletions;
		if (e.flags & 16) {
			if (t !== null) for (var n = 0; n < t.length; n++) {
				var r = t[n];
				su = r, Xu(r, e);
			}
			Ku(e);
		}
		if (e.subtreeFlags & 10256) for (e = e.child; e !== null;) Ju(e), e = e.sibling;
	}
	function Ju(e) {
		switch (e.tag) {
			case 0:
			case 11:
			case 15:
				qu(e), e.flags & 2048 && xl(9, e, e.return);
				break;
			case 3:
			case 12:
				qu(e);
				break;
			case 22:
				var t = e.stateNode;
				e.memoizedState !== null && t._visibility & 2 && (e.return === null || e.return.tag !== 13) ? (t._visibility &= -3, Yu(e)) : qu(e);
				break;
			default: qu(e);
		}
	}
	function Yu(e) {
		var t = e.deletions;
		if (e.flags & 16) {
			if (t !== null) for (var n = 0; n < t.length; n++) {
				var r = t[n];
				su = r, Xu(r, e);
			}
			Ku(e);
		}
		for (e = e.child; e !== null;) {
			switch (t = e, t.tag) {
				case 0:
				case 11:
				case 15:
					xl(8, t, t.return), Yu(t);
					break;
				case 22:
					n = t.stateNode, n._visibility & 2 && (n._visibility &= -3, Yu(t));
					break;
				default: Yu(t);
			}
			e = e.sibling;
		}
	}
	function Xu(e, t) {
		for (; su !== null;) {
			var n = su;
			switch (n.tag) {
				case 0:
				case 11:
				case 15:
					xl(8, n, t);
					break;
				case 23:
				case 22:
					if (n.memoizedState !== null && n.memoizedState.cachePool !== null) {
						var r = n.memoizedState.cachePool.pool;
						r != null && r.refCount++;
					}
					break;
				case 24: Ma(n.memoizedState.cache);
			}
			if (r = n.child, r !== null) r.return = n, su = r;
			else for (n = e; su !== null;) {
				r = su;
				var i = r.sibling, a = r.return;
				if (vu(r), r === n) {
					su = null;
					break;
				}
				if (i !== null) {
					i.return = a, su = i;
					break;
				}
				su = a;
			}
		}
	}
	var Zu = {
		getCacheForType: function(e) {
			var t = Ta(V), n = t.data.get(e);
			return n === void 0 && (n = e(), t.data.set(e, n)), n;
		},
		cacheSignal: function() {
			return Ta(V).controller.signal;
		}
	}, Qu = typeof WeakMap == "function" ? WeakMap : Map, q = 0, $u = null, J = null, Y = 0, X = 0, ed = null, td = !1, nd = !1, rd = !1, id = 0, ad = 0, od = 0, sd = 0, cd = 0, ld = 0, ud = 0, dd = null, fd = null, pd = !1, md = 0, hd = 0, gd = 1e400, _d = null, vd = null, yd = 0, bd = null, xd = null, Sd = 0, Cd = 0, wd = null, Td = null, Ed = null, Dd = null, Od = null, kd = 0, Ad = null;
	function jd() {
		return q & 2 && Y !== 0 ? Y & -Y : k.T === null ? Dt() : Pf();
	}
	function Md() {
		if (ld === 0) {
			if (!(Y & 536870912) || B) {
				var e = dt;
				dt <<= 1, !(dt & 3932160) && (dt = 262144), ld = e;
			} else ld = 536870912;
		}
		return e = Ao.current, e !== null && (e.flags |= 32), ld;
	}
	function Nd(e, t) {
		if (t != null) {
			var n = e.stateNode, r = n.ref;
			r === null && (r = n.ref = Pp(vi(e.memoizedProps, n))), Dd === null && (Dd = []), Dd.push(t.bind(null, r));
		}
	}
	function Pd(e, t, n) {
		(e === $u && (X === 2 || X === 9) || e.cancelPendingCommit !== null) && (Vd(e, 0), Rd(e, Y, ld, !1)), bt(e, n), q & 2 && e === $u || (e === $u && (!(q & 2) && (sd |= n), ad === 4 && Rd(e, Y, ld, !1)), Ef(e));
	}
	function Fd(e, t, n) {
		if (q & 6) throw Error(i(327));
		var r = !n && !(t & 127) && (t & e.expiredLanes) === 0 || ht(e, t), a = r ? Yd(e, t) : qd(e, t, !0), o = r;
		do {
			if (a === 0) {
				nd && !r && Rd(e, t, 0, !1);
				break;
			}
			if (n = e.current.alternate, o && !Ld(n)) a = qd(e, t, !1), o = !1;
			else {
				if (a === 2) {
					if (o = t, e.errorRecoveryDisabledLanes & o) var s = 0;
					else s = e.pendingLanes & -536870913, s = s === 0 ? s & 536870912 ? 536870912 : 0 : s;
					if (s !== 0) {
						t = s;
						e: {
							var c = e;
							a = dd;
							var l = c.current.memoizedState.isDehydrated;
							if (l && (Vd(c, s).flags |= 256), s = qd(c, s, !1), s !== 2 && s !== 6) {
								if (rd && !l) {
									c.errorRecoveryDisabledLanes |= o, sd |= o, a = 4;
									break e;
								}
								o = fd, fd = a, o !== null && (fd === null ? fd = o : fd.push.apply(fd, o));
							}
							a = s;
						}
						if (o = !1, a !== 2) continue;
					}
				}
				if (a === 1) {
					Vd(e, 0), Rd(e, t, 0, !0);
					break;
				}
				e: {
					switch (r = e, o = a) {
						case 0:
						case 1: throw Error(i(345));
						case 4: if ((t & 4194048) !== t && (t & 62914560) !== t) break;
						case 6:
							Rd(r, t, ld, !td);
							break e;
						case 2:
							fd = null;
							break;
						case 3:
						case 5: break;
						default: throw Error(i(329));
					}
					if ((t & 62914560) === t && (a = md + 300 - Je(), 10 < a)) {
						if (Rd(r, t, ld, !td), mt(r, 0, !0) !== 0) break e;
						Sd = t, r.timeoutHandle = gp(Id.bind(null, r, n, fd, _d, pd, t, ld, sd, ud, td, o, "Throttled", -0, 0), a);
						break e;
					}
					Id(r, n, fd, _d, pd, t, ld, sd, ud, td, o, null, -0, 0);
				}
				break;
			}
		} while (1);
		Ef(e);
	}
	function Id(e, t, n, r, i, a, o, s, c, l, u, d, f, p) {
		e.timeoutHandle = -1;
		var m = t.subtreeFlags, h = (a & 335544064) === a;
		d = null, (h || m & 8192 || (m & 16785408) == 16785408) && (d = {
			stylesheets: null,
			count: 0,
			imgCount: 0,
			imgBytes: 0,
			suspenseyImages: [],
			waitingForImages: !0,
			waitingForViewTransition: !1,
			unsuspend: Cn
		}, zl = null, Gu(t, a, d), h && (m = d, h = e.containerInfo, h = (h.nodeType === 9 ? h : h.ownerDocument).__reactViewTransition, h != null && (m.count++, m.waitingForViewTransition = !0, m = nh.bind(m), h.finished.then(m, m))), m = (a & 62914560) === a ? md - Je() : (a & 4194048) === a ? hd - Je() : 0, m = eh(d, m), m !== null) ? (Sd = a, e.cancelPendingCommit = m(nf.bind(null, e, t, a, n, r, i, o, s, c, l, u, d, null, f, p)), Rd(e, a, o, !l)) : nf(e, t, a, n, r, i, o, s, c, l, u, d);
	}
	function Ld(e) {
		for (var t = e;;) {
			var n = t.tag;
			if ((n === 0 || n === 11 || n === 15) && t.flags & 16384 && (n = t.updateQueue, n !== null && (n = n.stores, n !== null))) for (var r = 0; r < n.length; r++) {
				var i = n[r], a = i.getSnapshot;
				i = i.value;
				try {
					if (!Hr(a(), i)) return !1;
				} catch {
					return !1;
				}
			}
			if (n = t.child, t.subtreeFlags & 16384 && n !== null) n.return = t, t = n;
			else {
				if (t === e) break;
				for (; t.sibling === null;) {
					if (t.return === null || t.return === e) return !0;
					t = t.return;
				}
				t.sibling.return = t.return, t = t.sibling;
			}
		}
		return !0;
	}
	function Rd(e, t, n, r) {
		t = gt(e, t), t &= ~cd, t &= ~sd, e.suspendedLanes |= t, e.pingedLanes &= ~t, r && (e.warmLanes |= t), r = e.expirationTimes;
		for (var i = t; 0 < i;) {
			var a = 31 - ot(i), o = 1 << a;
			r[a] = -1, i &= ~o;
		}
		n !== 0 && St(e, n, t);
	}
	function zd() {
		return q & 6 ? !0 : (Df(0, !1), !1);
	}
	function Bd() {
		if (J !== null) {
			if (X === 0) var e = J.return;
			else e = J, _a = ga = null, is(e), io = null, ao = 0, e = J;
			for (; e !== null;) yl(e.alternate, e), e = e.return;
			J = null;
		}
	}
	function Vd(e, t) {
		var n = e.timeoutHandle;
		return n !== -1 && (e.timeoutHandle = -1, _p(n)), n = e.cancelPendingCommit, n !== null && (e.cancelPendingCommit = null, n()), Sd = 0, Bd(), $u = e, J = n = Fi(e.current, null), Y = t, X = 0, ed = null, td = !1, nd = ht(e, t), rd = !1, ud = ld = cd = sd = od = ad = 0, fd = dd = null, pd = !1, id = gt(e, t), Ti(), n;
	}
	function Hd(e, t) {
		H = null, k.H = pc, t === Ja || t === Xa ? (t = no(), X = 3) : t === Ya ? (t = no(), X = 4) : X = t === Ac ? 8 : typeof t == "object" && t && typeof t.then == "function" ? 6 : 1, ed = t, J === null && (ad = 1, wc(e, Ui(t, e.current)));
	}
	function Ud() {
		var e = Ao.current;
		return e === null ? !0 : (Y & 4194048) === Y ? jo === null : (Y & 62914560) === Y || Y & 536870912 ? e === jo : !1;
	}
	function Wd() {
		var e = k.H;
		return k.H = pc, e === null ? pc : e;
	}
	function Gd() {
		var e = k.A;
		return k.A = Zu, e;
	}
	function Kd() {
		ad = 4, td || (Y & 4194048) !== Y && Ao.current !== null || (nd = !0), !(od & 0x7ffffff) && !(sd & 0x7ffffff) || $u === null || Rd($u, Y, ld, !1);
	}
	function qd(e, t, n) {
		var r = q;
		q |= 2;
		var i = Wd(), a = Gd();
		($u !== e || Y !== t) && (_d = null, Vd(e, t)), t = !1;
		var o = ad;
		e: do
			try {
				if (X !== 0 && J !== null) {
					var s = J, c = ed;
					switch (X) {
						case 8:
							Bd(), o = 6;
							break e;
						case 3:
						case 2:
						case 9:
						case 6:
							Ao.current === null && (t = !0);
							var l = X;
							if (X = 0, ed = null, $d(e, s, c, l), n && nd) {
								o = 0;
								break e;
							}
							break;
						default: l = X, X = 0, ed = null, $d(e, s, c, l);
					}
				}
				Jd(), o = ad;
				break;
			} catch (t) {
				Hd(e, t);
			}
		while (1);
		return t && e.shellSuspendCounter++, _a = ga = null, q = r, k.H = i, k.A = a, J === null && ($u = null, Y = 0, Ti()), o;
	}
	function Jd() {
		for (; J !== null;) Zd(J);
	}
	function Yd(e, t) {
		var n = q;
		q |= 2;
		var r = Wd(), a = Gd();
		$u !== e || Y !== t ? (_d = null, gd = Je() + 500, Vd(e, t)) : nd = ht(e, t);
		e: do
			try {
				if (X !== 0 && J !== null) {
					t = J;
					var o = ed;
					t: switch (X) {
						case 1:
							X = 0, ed = null, $d(e, t, o, 1);
							break;
						case 2:
						case 9:
							if (Qa(o)) {
								X = 0, ed = null, Qd(t);
								break;
							}
							t = function() {
								X !== 2 && X !== 9 || $u !== e || (X = 7), Ef(e);
							}, o.then(t, t);
							break e;
						case 3:
							X = 7;
							break e;
						case 4:
							X = 5;
							break e;
						case 7:
							Qa(o) ? (X = 0, ed = null, Qd(t)) : (X = 0, ed = null, $d(e, t, o, 7));
							break;
						case 5:
							var s = null;
							switch (J.tag) {
								case 26: s = J.memoizedState;
								case 5:
								case 27:
									var c = J;
									if (s ? Ym(s) : c.stateNode.complete) {
										X = 0, ed = null;
										var l = c.sibling;
										if (l !== null) J = l;
										else {
											var u = c.return;
											u === null ? J = null : (J = u, ef(u));
										}
										break t;
									}
							}
							X = 0, ed = null, $d(e, t, o, 5);
							break;
						case 6:
							X = 0, ed = null, $d(e, t, o, 6);
							break;
						case 8:
							Bd(), ad = 6;
							break e;
						default: throw Error(i(462));
					}
				}
				Xd();
				break;
			} catch (t) {
				Hd(e, t);
			}
		while (1);
		return _a = ga = null, k.H = r, k.A = a, q = n, J === null ? ($u = null, Y = 0, Ti(), ad) : 0;
	}
	function Xd() {
		for (; J !== null && !Ke();) Zd(J);
	}
	function Zd(e) {
		var t = ul(e.alternate, e, id);
		e.memoizedProps = e.pendingProps, t === null ? ef(e) : J = t;
	}
	function Qd(e) {
		var t = e, n = t.alternate;
		switch (t.tag) {
			case 15:
			case 0:
				t = Wc(n, t, t.pendingProps, t.type, void 0, Y);
				break;
			case 11:
				t = Wc(n, t, t.pendingProps, t.type.render, t.ref, Y);
				break;
			case 5:
				is(t);
				var r = t;
				r === ia && (B ? (ua(r), r.tag === 5 && r.stateNode != null && (z = r.stateNode)) : (ua(r), B = !0));
			default: yl(n, t), t = J = Ii(t, id), t = ul(n, t, id);
		}
		e.memoizedProps = e.pendingProps, t === null ? ef(e) : J = t;
	}
	function $d(e, t, n, r) {
		_a = ga = null, is(t), io = null, ao = 0;
		var i = t.return;
		try {
			if (kc(e, i, t, n, Y)) {
				ad = 1, wc(e, Ui(n, e.current)), J = null;
				return;
			}
		} catch (t) {
			if (i !== null) throw J = i, t;
			ad = 1, wc(e, Ui(n, e.current)), J = null;
			return;
		}
		t.flags & 32768 ? (B || r === 1 ? e = !0 : nd || Y & 536870912 ? e = !1 : (td = e = !0, (r === 2 || r === 9 || r === 3 || r === 6) && (r = Ao.current, r !== null && r.tag === 13 && (r.flags |= 16384))), tf(t, e)) : ef(t);
	}
	function ef(e) {
		var t = e;
		do {
			if (t.flags & 32768) {
				tf(t, td);
				return;
			}
			e = t.return;
			var n = _l(t.alternate, t, id);
			if (n !== null) {
				J = n;
				return;
			}
			if (t = t.sibling, t !== null) {
				J = t;
				return;
			}
			J = t = e;
		} while (t !== null);
		ad === 0 && (ad = 5);
	}
	function tf(e, t) {
		do {
			var n = vl(e.alternate, e);
			if (n !== null) {
				n.flags &= 32767, J = n;
				return;
			}
			if (n = e.return, n !== null && (n.flags |= 32768, n.subtreeFlags = 0, n.deletions = null), !t && (e = e.sibling, e !== null)) {
				J = e;
				return;
			}
			J = e = n;
		} while (e !== null);
		ad = 6, J = null;
	}
	function nf(e, t, n, r, a, o, s, c, l, u, d, f) {
		e.cancelPendingCommit = null;
		do
			df();
		while (yd !== 0);
		if (q & 6) throw Error(i(327));
		if (t !== null) {
			if (t === e.current) throw Error(i(177));
			e === $u && (J = $u = null, Y = 0), xd = t, bd = e, Sd = n, wd = a, Td = r, rf(e, t, n, s, c, l, f);
		}
	}
	function rf(e, t, n, r, i, a, o) {
		var s = t.lanes | t.childLanes;
		if (Cd = s, s |= wi, xt(e, n, s, r, i, a), Dd = null, (n & 335544064) === n ? (Od = Fa(e), r = 10262) : (Od = null, r = 10256), (t.subtreeFlags & r) !== 0 || (t.flags & r) !== 0 ? (e.callbackNode = null, e.callbackPriority = 0, yf(Qe, function() {
			return ff(), null;
		})) : (e.callbackNode = null, e.callbackPriority = 0), Rl = !1, r = !!(t.flags & 13878), t.subtreeFlags & 13878 || r) {
			r = k.T, k.T = null, i = A.p, A.p = 2, a = q, q |= 4;
			try {
				fu(e, t, n);
			} finally {
				q = a, A.p = i, k.T = r;
			}
		}
		yd = 1, Rl ? Ed = Mp(o, e.containerInfo, Od, sf, cf, of, lf, ff, af, null, null) : (sf(), cf(), lf());
	}
	function af(e) {
		yd !== 0 && (0, bd.onRecoverableError)(e, { componentStack: null });
	}
	function of() {
		yd === 3 && (yd = 0, Nu(xd, bd), yd = 4);
	}
	function sf() {
		if (yd === 1) {
			yd = 0;
			var e = bd, t = xd, n = Sd, r = !!(t.flags & 13878);
			if (t.subtreeFlags & 13878 || r) {
				r = k.T, k.T = null;
				var i = A.p;
				A.p = 2;
				var a = q;
				q |= 4;
				try {
					lu = uu = !1, ku(t, e, n), n = cp;
					var o = Jr(e.containerInfo), s = n.focusedElem, c = n.selectionRange;
					if (o !== s && s && s.ownerDocument && qr(s.ownerDocument.documentElement, s)) {
						if (c !== null && Yr(s)) {
							var l = c.start, u = c.end;
							if (u === void 0 && (u = l), "selectionStart" in s) s.selectionStart = l, s.selectionEnd = Math.min(u, s.value.length);
							else {
								var d = s.ownerDocument || document, f = d && d.defaultView || window;
								if (f.getSelection) {
									var p = f.getSelection(), m = s.textContent.length, h = Math.min(c.start, m), g = c.end === void 0 ? h : Math.min(c.end, m);
									!p.extend && h > g && (o = g, g = h, h = o);
									var _ = Kr(s, h), v = Kr(s, g);
									if (_ && v && (p.rangeCount !== 1 || p.anchorNode !== _.node || p.anchorOffset !== _.offset || p.focusNode !== v.node || p.focusOffset !== v.offset)) {
										var y = d.createRange();
										y.setStart(_.node, _.offset), p.removeAllRanges(), h > g ? (p.addRange(y), p.extend(v.node, v.offset)) : (y.setEnd(v.node, v.offset), p.addRange(y));
									}
								}
							}
						}
						for (d = [], p = s; p = p.parentNode;) p.nodeType === 1 && d.push({
							element: p,
							left: p.scrollLeft,
							top: p.scrollTop
						});
						for (typeof s.focus == "function" && s.focus(), s = 0; s < d.length; s++) {
							var b = d[s];
							b.element.scrollLeft = b.left, b.element.scrollTop = b.top;
						}
					}
					gh = !!sp, cp = sp = null;
				} finally {
					q = a, A.p = i, k.T = r;
				}
			}
			e.current = t, yd = 2;
		}
	}
	function cf() {
		if (yd === 2) {
			yd = 0;
			var e = bd, t = xd, n = !!(t.flags & 8772);
			if (t.subtreeFlags & 8772 || n) {
				n = k.T, k.T = null;
				var r = A.p;
				A.p = 2;
				var i = q;
				q |= 4;
				try {
					mu(e, t.alternate, t);
				} finally {
					q = i, A.p = r, k.T = n;
				}
			}
			yd = 3;
		}
	}
	function lf() {
		if (yd === 4 || yd === 3) {
			yd = 0;
			var e = Ed;
			Ed = null, qe();
			var t = bd, n = xd, r = Sd, i = Td, a = (r & 335544064) === r ? 10262 : 10256;
			if ((n.subtreeFlags & a) !== 0 || (n.flags & a) !== 0 ? yd = 5 : (yd = 0, xd = bd = null, uf(t, t.pendingLanes)), a = t.pendingLanes, a === 0 && (vd = null), Et(r), n = n.stateNode, it && typeof it.onCommitFiberRoot == "function") try {
				it.onCommitFiberRoot(rt, n, void 0, (n.current.flags & 128) == 128);
			} catch {}
			if (i !== null) {
				n = k.T, a = A.p, A.p = 2, k.T = null;
				try {
					for (var o = t.onRecoverableError, s = 0; s < i.length; s++) {
						var c = i[s];
						o(c.value, { componentStack: c.stack });
					}
				} finally {
					k.T = n, A.p = a;
				}
			}
			if (i = Dd, o = Od, Od = null, i !== null && (Dd = null, o === null && (o = []), e !== null)) for (c = 0; c < i.length; c++) n = (0, i[c])(o), n !== void 0 && e.finished.finally(n);
			Sd & 3 && df(), Ef(t), a = t.pendingLanes, r & 261930 && a & 42 ? t === Ad ? kd++ : (kd = 0, Ad = t) : (kd = 0, Ad = null), Df(0, !1);
		}
	}
	function uf(e, t) {
		(e.pooledCacheLanes &= t) === 0 && (t = e.pooledCache, t != null && (e.pooledCache = null, Ma(t)));
	}
	function df() {
		return Ed !== null && (Ed.skipTransition(), Ed = null), sf(), cf(), lf(), ff();
	}
	function ff() {
		if (yd !== 5) return !1;
		var e = bd, t = Cd;
		Cd = 0;
		var n = Et(Sd), r = k.T, a = A.p;
		try {
			A.p = 32 > n ? 32 : n, k.T = null, n = wd, wd = null;
			var o = bd, s = Sd;
			if (yd = 0, xd = bd = null, Sd = 0, q & 6) throw Error(i(331));
			var c = q;
			if (q |= 4, Ju(o.current), Bu(o, o.current, s, n), q = c, Df(0, !1), it && typeof it.onPostCommitFiberRoot == "function") try {
				it.onPostCommitFiberRoot(rt, o);
			} catch {}
			return !0;
		} finally {
			A.p = a, k.T = r, uf(e, t);
		}
	}
	function pf(e, t, n) {
		t = Ui(n, t), t = Ec(e.stateNode, t, 2), e = _o(e, t, 2), e !== null && (bt(e, 2), Ef(e));
	}
	function Z(e, t, n) {
		if (e.tag === 3) pf(e, e, n);
		else for (; t !== null;) {
			if (t.tag === 3) {
				pf(t, e, n);
				break;
			}
			if (t.tag === 1) {
				var r = t.stateNode;
				if (typeof t.type.getDerivedStateFromError == "function" || typeof r.componentDidCatch == "function" && (vd === null || !vd.has(r))) {
					e = Ui(n, e), n = Dc(2), r = _o(t, n, 2), r !== null && (Oc(n, r, t, e), bt(r, 2), Ef(r));
					break;
				}
			}
			t = t.return;
		}
	}
	function mf(e, t, n) {
		var r = e.pingCache;
		if (r === null) {
			r = e.pingCache = new Qu();
			var i = /* @__PURE__ */ new Set();
			r.set(t, i);
		} else i = r.get(t), i === void 0 && (i = /* @__PURE__ */ new Set(), r.set(t, i));
		i.has(n) || (rd = !0, i.add(n), e = hf.bind(null, e, t, n), t.then(e, e));
	}
	function hf(e, t, n) {
		var r = e.pingCache;
		r !== null && r.delete(t), e.pingedLanes |= e.suspendedLanes & n, e.warmLanes &= ~n, $u === e && (Y & n) === n && (ad === 4 || ad === 3 && (Y & 62914560) === Y && 300 > Je() - md ? q & 2 ? cd |= n : Vd(e, 0) : cd |= n, ud === Y && (ud = 0)), Ef(e);
	}
	function gf(e, t) {
		t === 0 && (t = vt()), e = Oi(e, t), e !== null && (bt(e, t), Ef(e));
	}
	function _f(e) {
		var t = e.memoizedState, n = 0;
		t !== null && (n = t.retryLane), gf(e, n);
	}
	function vf(e, t) {
		var n = 0;
		switch (e.tag) {
			case 31:
			case 13:
				var r = e.stateNode, a = e.memoizedState;
				a !== null && (n = a.retryLane);
				break;
			case 19:
				r = e.stateNode;
				break;
			case 22:
				r = e.stateNode._retryCache;
				break;
			default: throw Error(i(314));
		}
		r !== null && r.delete(t), gf(e, n);
	}
	function yf(e, t) {
		return We(e, t);
	}
	var bf = null, xf = null, Sf = !1, Cf = !1, wf = !1, Tf = 0;
	function Ef(e) {
		e !== xf && e.next === null && (xf === null ? bf = xf = e : xf = xf.next = e), Cf = !0, Sf || (Sf = !0, Nf());
	}
	function Df(e, t) {
		if (!wf && Cf) {
			wf = !0;
			do
				for (var n = !1, r = bf; r !== null;) {
					if (!t) {
						if (e !== 0) {
							var i = r.pendingLanes;
							if (i === 0) var a = 0;
							else {
								var o = r.suspendedLanes, s = r.pingedLanes;
								a = (1 << 31 - ot(42 | e) + 1) - 1, a &= i & ~(o & ~s), a = a & 0xc000095 ? a & 0xc000095 | 1 : a ? a | 2 : 0;
							}
							a !== 0 && (n = !0, Mf(r, a));
						} else a = Y, a = mt(r, r === $u ? a : 0, r.cancelPendingCommit !== null || r.timeoutHandle !== -1), !(a & 3) || ht(r, a) || (n = !0, Mf(r, a));
					}
					r = r.next;
				}
			while (n);
			wf = !1;
		}
	}
	function Of() {
		kf();
	}
	function kf() {
		Cf = Sf = !1;
		var e = 0;
		Tf !== 0 && hp() && (e = Tf);
		for (var t = Je(), n = null, r = bf; r !== null;) {
			var i = r.next, a = Af(r, t);
			a === 0 ? (r.next = null, n === null ? bf = i : n.next = i, i === null && (xf = n)) : (n = r, (e !== 0 || a & 3) && (Cf = !0)), r = i;
		}
		yd !== 0 && yd !== 5 || Df(e, !1), Tf !== 0 && (Tf = 0);
	}
	function Af(e, t) {
		for (var n = e.suspendedLanes, r = e.pingedLanes, i = e.expirationTimes, a = e.pendingLanes & -62914561; 0 < a;) {
			var o = 31 - ot(a), s = 1 << o, c = i[o];
			c === -1 ? ((s & n) === 0 || (s & r) !== 0) && (i[o] = _t(s, t)) : c <= t && (e.expiredLanes |= s), a &= ~s;
		}
		if (t = $u, n = Y, n = mt(e, e === t ? n : 0, e.cancelPendingCommit !== null || e.timeoutHandle !== -1), r = e.callbackNode, n === 0 || e === t && (X === 2 || X === 9) || e.cancelPendingCommit !== null) return r !== null && r !== null && Ge(r), e.callbackNode = null, e.callbackPriority = 0;
		if (!(n & 3) || ht(e, n)) {
			if (t = n & -n, t === e.callbackPriority) return t;
			switch (r !== null && Ge(r), Et(n)) {
				case 2:
				case 8:
					n = Ze;
					break;
				case 32:
					n = Qe;
					break;
				case 268435456:
					n = et;
					break;
				default: n = Qe;
			}
			return r = jf.bind(null, e), n = We(n, r), e.callbackPriority = t, e.callbackNode = n, t;
		}
		return r !== null && r !== null && Ge(r), e.callbackPriority = 2, e.callbackNode = null, 2;
	}
	function jf(e, t) {
		if (yd !== 0 && yd !== 5) return e.callbackNode = null, e.callbackPriority = 0, null;
		var n = e.callbackNode;
		if (df() && e.callbackNode !== n) return null;
		var r = Y;
		return r = mt(e, e === $u ? r : 0, e.cancelPendingCommit !== null || e.timeoutHandle !== -1), r === 0 ? null : (Fd(e, r, t), Af(e, Je()), e.callbackNode != null && e.callbackNode === n ? jf.bind(null, e) : null);
	}
	function Mf(e, t) {
		if (df()) return null;
		Fd(e, t, !0);
	}
	function Nf() {
		bp(function() {
			q & 6 ? We(Xe, Of) : kf();
		});
	}
	function Pf() {
		if (Tf === 0) {
			var e = Ra;
			e === 0 && (e = ut, ut <<= 1, !(ut & 261888) && (ut = 256)), Tf = e;
		}
		return Tf;
	}
	function Ff(e) {
		return e == null || typeof e == "symbol" || typeof e == "boolean" ? null : typeof e == "function" ? e : Sn(e);
	}
	function If(e, t, n, r, i) {
		if (t === "submit" && n && n.stateNode === i) {
			var a = Ff((i[jt] || null).action), o = r.submitter;
			o && (t = (t = o[jt] || null) ? Ff(t.formAction) : o.getAttribute("formAction"), t !== null && (a = t, o = null));
			var s = new Vn("action", "action", null, r, i);
			e.push({
				event: s,
				listeners: [{
					instance: null,
					listener: function() {
						if (r.defaultPrevented) {
							if (Tf !== 0) {
								var e = new FormData(i, o);
								$s(n, {
									pending: !0,
									data: e,
									method: i.method,
									action: a
								}, null, e);
							}
						} else typeof a == "function" && (s.preventDefault(), e = new FormData(i, o), $s(n, {
							pending: !0,
							data: e,
							method: i.method,
							action: a
						}, a, e));
					},
					currentTarget: i
				}]
			});
		}
	}
	for (var Lf = 0; Lf < hi.length; Lf++) {
		var Rf = hi[Lf];
		gi(Rf.toLowerCase(), "on" + (Rf[0].toUpperCase() + Rf.slice(1)));
	}
	gi(si, "onAnimationEnd"), gi(ci, "onAnimationIteration"), gi(li, "onAnimationStart"), gi("dblclick", "onDoubleClick"), gi("focusin", "onFocus"), gi("focusout", "onBlur"), gi(ui, "onTransitionRun"), gi(di, "onTransitionStart"), gi(fi, "onTransitionCancel"), gi(pi, "onTransitionEnd"), Jt("onMouseEnter", ["mouseout", "mouseover"]), Jt("onMouseLeave", ["mouseout", "mouseover"]), Jt("onPointerEnter", ["pointerout", "pointerover"]), Jt("onPointerLeave", ["pointerout", "pointerover"]), qt("onChange", "change click focusin focusout input keydown keyup selectionchange".split(" ")), qt("onSelect", "focusout contextmenu dragend focusin keydown keyup mousedown mouseup selectionchange".split(" ")), qt("onBeforeInput", [
		"compositionend",
		"keypress",
		"textInput",
		"paste"
	]), qt("onCompositionEnd", "compositionend focusout keydown keypress keyup mousedown".split(" ")), qt("onCompositionStart", "compositionstart focusout keydown keypress keyup mousedown".split(" ")), qt("onCompositionUpdate", "compositionupdate focusout keydown keypress keyup mousedown".split(" "));
	var zf = "abort canplay canplaythrough durationchange emptied encrypted ended error loadeddata loadedmetadata loadstart pause play playing progress ratechange resize seeked seeking stalled suspend timeupdate volumechange waiting".split(" "), Bf = new Set("beforetoggle cancel close invalid load scroll scrollend toggle".split(" ").concat(zf));
	function Vf(e, t) {
		t = !!(t & 4);
		for (var n = 0; n < e.length; n++) {
			var r = e[n], i = r.event;
			r = r.listeners;
			e: {
				var a = void 0;
				if (t) for (var o = r.length - 1; 0 <= o; o--) {
					var s = r[o], c = s.instance, l = s.currentTarget;
					if (s = s.listener, c !== a && i.isPropagationStopped()) break e;
					a = s, i.currentTarget = l;
					try {
						a(i);
					} catch (e) {
						xi(e);
					}
					i.currentTarget = null, a = c;
				}
				else for (o = 0; o < r.length; o++) {
					if (s = r[o], c = s.instance, l = s.currentTarget, s = s.listener, c !== a && i.isPropagationStopped()) break e;
					a = s, i.currentTarget = l;
					try {
						a(i);
					} catch (e) {
						xi(e);
					}
					i.currentTarget = null, a = c;
				}
			}
		}
	}
	function Q(e, t) {
		var n = t[Nt];
		n === void 0 && (n = t[Nt] = /* @__PURE__ */ new Set());
		var r = e + "__bubble";
		n.has(r) || (Gf(t, e, 2, !1), n.add(r));
	}
	function Hf(e, t, n) {
		var r = 0;
		t && (r |= 4), Gf(n, e, r, t);
	}
	var Uf = "_reactListening" + Math.random().toString(36).slice(2);
	function Wf(e) {
		if (!e[Uf]) {
			e[Uf] = !0, Gt.forEach(function(t) {
				t !== "selectionchange" && (Bf.has(t) || Hf(t, !1, e), Hf(t, !0, e));
			});
			var t = e.nodeType === 9 ? e : e.ownerDocument;
			t === null || t[Uf] || (t[Uf] = !0, Hf("selectionchange", !1, t));
		}
	}
	function Gf(e, t, n, r) {
		switch (Ch(t)) {
			case 2:
				var i = _h;
				break;
			case 8:
				i = vh;
				break;
			default: i = yh;
		}
		n = i.bind(null, t, n, e), i = void 0, !I || t !== "touchstart" && t !== "touchmove" && t !== "wheel" || (i = !0), r ? i === void 0 ? e.addEventListener(t, n, !0) : e.addEventListener(t, n, {
			capture: !0,
			passive: i
		}) : i === void 0 ? e.addEventListener(t, n, !1) : e.addEventListener(t, n, { passive: i });
	}
	function Kf(e, t, n, r, i) {
		var a = r;
		if (!(t & 1) && !(t & 2) && r !== null) e: for (;;) {
			if (r === null) return;
			var s = r.tag;
			if (s === 3 || s === 4) {
				var c = r.stateNode.containerInfo;
				if (c === i) break;
				if (s === 4) for (s = r.return; s !== null;) {
					var l = s.tag;
					if ((l === 3 || l === 4) && s.stateNode.containerInfo === i) return;
					s = s.return;
				}
				for (; c !== null;) {
					if (s = Bt(c), s === null) return;
					if (l = s.tag, l === 5 || l === 6 || l === 26 || l === 27) {
						r = a = s;
						continue e;
					}
					c = c.parentNode;
				}
			}
			r = r.return;
		}
		An(function() {
			var r = a, i = Tn(n), s = [];
			e: {
				var c = mi.get(e);
				if (c !== void 0) {
					var l = Vn, u = e;
					switch (e) {
						case "keypress": if (In(n) === 0) break e;
						case "keydown":
						case "keyup":
							l = ar;
							break;
						case "focusin":
							u = "focus", l = Xn;
							break;
						case "focusout":
							u = "blur", l = Xn;
							break;
						case "beforeblur":
						case "afterblur":
							l = Xn;
							break;
						case "click": if (n.button === 2) break e;
						case "auxclick":
						case "dblclick":
						case "mousedown":
						case "mousemove":
						case "mouseup":
						case "mouseout":
						case "mouseover":
						case "contextmenu":
							l = Jn;
							break;
						case "drag":
						case "dragend":
						case "dragenter":
						case "dragexit":
						case "dragleave":
						case "dragover":
						case "dragstart":
						case "drop":
							l = Yn;
							break;
						case "touchcancel":
						case "touchend":
						case "touchmove":
						case "touchstart":
							l = cr;
							break;
						case si:
						case ci:
						case li:
							l = Zn;
							break;
						case pi:
							l = lr;
							break;
						case "scroll":
						case "scrollend":
							l = Un;
							break;
						case "wheel":
							l = ur;
							break;
						case "copy":
						case "cut":
						case "paste":
							l = Qn;
							break;
						case "gotpointercapture":
						case "lostpointercapture":
						case "pointercancel":
						case "pointerdown":
						case "pointermove":
						case "pointerout":
						case "pointerover":
						case "pointerup":
							l = or;
							break;
						case "submit":
							l = sr;
							break;
						case "toggle":
						case "beforetoggle": l = dr;
					}
					var d = !!(t & 4), f = !d && (e === "scroll" || e === "scrollend"), p = d ? c === null ? null : c + "Capture" : c;
					d = [];
					for (var m = r, h; m !== null;) {
						var g = m;
						if (h = g.stateNode, g = g.tag, g !== 5 && g !== 26 && g !== 27 || h === null || p === null || (g = F(m, p), g != null && d.push(qf(m, g, h))), f) break;
						m = m.return;
					}
					0 < d.length && (c = new l(c, u, null, n, i), s.push({
						event: c,
						listeners: d
					}));
				}
			}
			if (!(t & 7)) {
				e: {
					if (l = e === "mouseover" || e === "pointerover", c = e === "mouseout" || e === "pointerout", l && n !== wn && (u = n.relatedTarget || n.fromElement) && (Bt(u) || u[Mt])) break e;
					(c || l) && (u = i.window === i ? i : (l = i.ownerDocument) ? l.defaultView || l.parentWindow : window, c ? (l = n.relatedTarget || n.toElement, c = r, l = l ? Bt(l) : null, l !== null && (f = o(l), d = l.tag, l !== f || d !== 5 && d !== 27 && d !== 6) && (l = null)) : (c = null, l = r), c !== l && (d = Jn, g = "onMouseLeave", p = "onMouseEnter", m = "mouse", (e === "pointerout" || e === "pointerover") && (d = or, g = "onPointerLeave", p = "onPointerEnter", m = "pointer"), f = c == null ? u : Ht(c), h = l == null ? u : Ht(l), u = new d(g, m + "leave", c, n, i), u.target = f, u.relatedTarget = h, g = null, Bt(i) === r && (d = new d(p, m + "enter", l, n, i), d.target = h, d.relatedTarget = f, g = d), f = g, d = c && l ? te(c, l, Yf) : null, c !== null && Xf(s, u, c, d, !1), l !== null && f !== null && Xf(s, f, l, d, !0)));
				}
				e: {
					if (c = r ? Ht(r) : window, l = c.nodeName && c.nodeName.toLowerCase(), l === "select" || l === "input" && c.type === "file") var _ = Ar;
					else if (Tr(c)) {
						if (jr) _ = Br;
						else {
							_ = Rr;
							var v = Lr;
						}
					} else l = c.nodeName, !l || l.toLowerCase() !== "input" || c.type !== "checkbox" && c.type !== "radio" ? r && yn(r.elementType) && (_ = Ar) : _ = zr;
					if (_ && (_ = _(e, r))) {
						Er(s, _, n, i);
						break e;
					}
					v && v(e, c, r);
				}
				switch (v = r ? Ht(r) : window, e) {
					case "focusin":
						(Tr(v) || v.contentEditable === "true") && (Zr = v, Qr = r, $r = null);
						break;
					case "focusout":
						$r = Qr = Zr = null;
						break;
					case "mousedown":
						ei = !0;
						break;
					case "contextmenu":
					case "mouseup":
					case "dragend":
						ei = !1, ti(s, n, i);
						break;
					case "selectionchange": if (Xr) break;
					case "keydown":
					case "keyup": ti(s, n, i);
				}
				var y;
				if (pr) e: {
					switch (e) {
						case "compositionstart":
							var b = "onCompositionStart";
							break e;
						case "compositionend":
							b = "onCompositionEnd";
							break e;
						case "compositionupdate":
							b = "onCompositionUpdate";
							break e;
					}
					b = void 0;
				}
				else xr ? yr(e, n) && (b = "onCompositionEnd") : e === "keydown" && n.keyCode === 229 && (b = "onCompositionStart");
				b && (gr && n.locale !== "ko" && (xr || b !== "onCompositionStart" ? b === "onCompositionEnd" && xr && (y = Fn()) : (Nn = i, L = "value" in Nn ? Nn.value : Nn.textContent, xr = !0)), v = Jf(r, b), 0 < v.length && (b = new $n(b, e, null, n, i), s.push({
					event: b,
					listeners: v
				}), y ? b.data = y : (y = br(n), y !== null && (b.data = y)))), (y = hr ? Sr(e, n) : Cr(e, n)) && (b = Jf(r, "onBeforeInput"), 0 < b.length && (v = new $n("onBeforeInput", "beforeinput", null, n, i), s.push({
					event: v,
					listeners: b
				}), v.data = y)), If(s, e, r, n, i);
			}
			Vf(s, t);
		});
	}
	function qf(e, t, n) {
		return {
			instance: e,
			listener: t,
			currentTarget: n
		};
	}
	function Jf(e, t) {
		for (var n = t + "Capture", r = []; e !== null;) {
			var i = e, a = i.stateNode;
			if (i = i.tag, i !== 5 && i !== 26 && i !== 27 || a === null || (i = F(e, n), i != null && r.unshift(qf(e, i, a)), i = F(e, t), i != null && r.push(qf(e, i, a))), e.tag === 3) return r;
			e = e.return;
		}
		return [];
	}
	function Yf(e) {
		if (e === null) return null;
		do
			e = e.return;
		while (e && e.tag !== 5 && e.tag !== 27);
		return e || null;
	}
	function Xf(e, t, n, r, i) {
		for (var a = t._reactName, o = []; n !== null && n !== r;) {
			var s = n, c = s.alternate, l = s.stateNode;
			if (s = s.tag, c !== null && c === r) break;
			s !== 5 && s !== 26 && s !== 27 || l === null || (c = l, i ? (l = F(n, a), l != null && o.unshift(qf(n, l, c))) : i || (l = F(n, a), l != null && o.push(qf(n, l, c)))), n = n.return;
		}
		o.length !== 0 && e.push({
			event: t,
			listeners: o
		});
	}
	var Zf = /\r\n?/g, Qf = /\u0000|\uFFFD/g;
	function $f(e) {
		return (typeof e == "string" ? e : "" + e).replace(Zf, "\n").replace(Qf, "");
	}
	function ep(e, t) {
		return t = $f(t), $f(e) === t;
	}
	function $(e, t, n, r, a, o) {
		switch (n) {
			case "children":
				if (typeof r == "string") t === "body" || t === "textarea" && r === "" || hn(e, r);
				else if (typeof r == "number" || typeof r == "bigint") t !== "body" && hn(e, "" + r);
				else return;
				break;
			case "className":
				tn(e, "class", r);
				break;
			case "tabIndex":
				tn(e, "tabindex", r);
				break;
			case "dir":
			case "role":
			case "viewBox":
			case "width":
			case "height":
				tn(e, n, r);
				break;
			case "style":
				vn(e, r, o);
				return;
			case "data": if (t !== "object") {
				tn(e, "data", r);
				break;
			}
			case "src":
			case "href":
				if (r === "" && (t !== "a" || n !== "href") || r == null || typeof r == "function" || typeof r == "symbol" || typeof r == "boolean") {
					e.removeAttribute(n);
					break;
				}
				r = Sn(r), e.setAttribute(n, r);
				break;
			case "action":
			case "formAction":
				if (typeof r == "function") {
					e.setAttribute(n, "javascript:throw new Error('A React form was unexpectedly submitted. If you called form.submit() manually, consider using form.requestSubmit() instead. If you\\'re trying to use event.stopPropagation() in a submit event handler, consider also calling event.preventDefault().')");
					break;
				}
				if (typeof o == "function" && (n === "formAction" ? (t !== "input" && $(e, t, "name", a.name, a, null), $(e, t, "formEncType", a.formEncType, a, null), $(e, t, "formMethod", a.formMethod, a, null), $(e, t, "formTarget", a.formTarget, a, null)) : ($(e, t, "encType", a.encType, a, null), $(e, t, "method", a.method, a, null), $(e, t, "target", a.target, a, null))), r == null || typeof r == "symbol" || typeof r == "boolean") {
					e.removeAttribute(n);
					break;
				}
				r = Sn(r), e.setAttribute(n, r);
				break;
			case "onClick":
				r != null && (e.onclick = Cn);
				return;
			case "onScroll":
				r != null && Q("scroll", e);
				return;
			case "onScrollEnd":
				r != null && Q("scrollend", e);
				return;
			case "dangerouslySetInnerHTML":
				if (r != null) {
					if (typeof r != "object" || !("__html" in r)) throw Error(i(61));
					if (n = r.__html, n != null) {
						if (a.children != null) throw Error(i(60));
						o?.__html !== n && (e.innerHTML = n);
					}
				}
				break;
			case "multiple":
				e.multiple = r && typeof r != "function" && typeof r != "symbol";
				break;
			case "muted":
				e.muted = r && typeof r != "function" && typeof r != "symbol";
				break;
			case "suppressContentEditableWarning":
			case "suppressHydrationWarning":
			case "defaultValue":
			case "defaultChecked":
			case "innerHTML":
			case "ref":
			case "autoFocus": break;
			case "xlinkHref":
				if (r == null || typeof r == "function" || typeof r == "boolean" || typeof r == "symbol") {
					e.removeAttribute("xlink:href");
					break;
				}
				n = Sn(r), e.setAttributeNS("http://www.w3.org/1999/xlink", "xlink:href", n);
				break;
			case "contentEditable":
			case "spellCheck":
			case "draggable":
			case "value":
			case "autoReverse":
			case "externalResourcesRequired":
			case "focusable":
			case "preserveAlpha":
				r != null && typeof r != "function" && typeof r != "symbol" ? e.setAttribute(n, r) : e.removeAttribute(n);
				break;
			case "inert":
			case "allowFullScreen":
			case "async":
			case "autoPlay":
			case "controls":
			case "credentialless":
			case "default":
			case "defer":
			case "disabled":
			case "disablePictureInPicture":
			case "disableRemotePlayback":
			case "formNoValidate":
			case "hidden":
			case "loop":
			case "noModule":
			case "noValidate":
			case "open":
			case "playsInline":
			case "readOnly":
			case "required":
			case "reversed":
			case "scoped":
			case "seamless":
			case "itemScope":
				r && typeof r != "function" && typeof r != "symbol" ? e.setAttribute(n, "") : e.removeAttribute(n);
				break;
			case "capture":
			case "download":
				!0 === r ? e.setAttribute(n, "") : !1 !== r && r != null && typeof r != "function" && typeof r != "symbol" ? e.setAttribute(n, r) : e.removeAttribute(n);
				break;
			case "cols":
			case "rows":
			case "size":
			case "span":
				r != null && typeof r != "function" && typeof r != "symbol" && !isNaN(r) && 1 <= r ? e.setAttribute(n, r) : e.removeAttribute(n);
				break;
			case "rowSpan":
			case "start":
				r == null || typeof r == "function" || typeof r == "symbol" || isNaN(r) ? e.removeAttribute(n) : e.setAttribute(n, r);
				break;
			case "popover":
				Q("beforetoggle", e), Q("toggle", e), en(e, "popover", r);
				break;
			case "xlinkActuate":
				N(e, "http://www.w3.org/1999/xlink", "xlink:actuate", r);
				break;
			case "xlinkArcrole":
				N(e, "http://www.w3.org/1999/xlink", "xlink:arcrole", r);
				break;
			case "xlinkRole":
				N(e, "http://www.w3.org/1999/xlink", "xlink:role", r);
				break;
			case "xlinkShow":
				N(e, "http://www.w3.org/1999/xlink", "xlink:show", r);
				break;
			case "xlinkTitle":
				N(e, "http://www.w3.org/1999/xlink", "xlink:title", r);
				break;
			case "xlinkType":
				N(e, "http://www.w3.org/1999/xlink", "xlink:type", r);
				break;
			case "xmlBase":
				N(e, "http://www.w3.org/XML/1998/namespace", "xml:base", r);
				break;
			case "xmlLang":
				N(e, "http://www.w3.org/XML/1998/namespace", "xml:lang", r);
				break;
			case "xmlSpace":
				N(e, "http://www.w3.org/XML/1998/namespace", "xml:space", r);
				break;
			case "is":
				en(e, "is", r);
				break;
			case "innerText":
			case "textContent": return;
			default: if (!(2 < n.length) || n[0] !== "o" && n[0] !== "O" || n[1] !== "n" && n[1] !== "N") n = bn.get(n) || n, en(e, n, r);
			else return;
		}
		M = !0;
	}
	function tp(e, t, n, r, a, o) {
		switch (n) {
			case "style":
				vn(e, r, o);
				return;
			case "dangerouslySetInnerHTML":
				if (r != null) {
					if (typeof r != "object" || !("__html" in r)) throw Error(i(61));
					if (n = r.__html, n != null) {
						if (a.children != null) throw Error(i(60));
						o?.__html !== n && (e.innerHTML = n);
					}
				}
				break;
			case "children":
				if (typeof r == "string") hn(e, r);
				else if (typeof r == "number" || typeof r == "bigint") hn(e, "" + r);
				else return;
				break;
			case "onScroll":
				r != null && Q("scroll", e);
				return;
			case "onScrollEnd":
				r != null && Q("scrollend", e);
				return;
			case "onClick":
				r != null && (e.onclick = Cn);
				return;
			case "suppressContentEditableWarning":
			case "suppressHydrationWarning":
			case "innerHTML":
			case "ref":
			case "innerText":
			case "textContent": return;
			default:
				if (!Kt.hasOwnProperty(n)) e: {
					if (n[0] === "o" && n[1] === "n" && (a = n.endsWith("Capture"), o = n.slice(2, a ? n.length - 7 : void 0), t = e[jt] || null, t = t == null ? null : t[n], typeof t == "function" && e.removeEventListener(o, t, a), typeof r == "function")) {
						typeof t != "function" && t !== null && (n in e ? e[n] = null : e.hasAttribute(n) && e.removeAttribute(n)), e.addEventListener(o, r, a);
						break e;
					}
					M = !0, n in e ? e[n] = r : !0 === r ? e.setAttribute(n, "") : en(e, n, r);
				}
				return;
		}
		M = !0;
	}
	function np(e, t, n) {
		switch (t) {
			case "div":
			case "span":
			case "svg":
			case "path":
			case "a":
			case "g":
			case "p":
			case "li": break;
			case "img":
				Q("error", e), Q("load", e);
				var r = !1, a = !1, o;
				for (o in n) if (n.hasOwnProperty(o)) {
					var s = n[o];
					if (s != null) switch (o) {
						case "src":
							r = !0;
							break;
						case "srcSet":
							a = !0;
							break;
						case "children":
						case "dangerouslySetInnerHTML": throw Error(i(137, t));
						default: $(e, t, o, s, n, null);
					}
				}
				a && $(e, t, "srcSet", n.srcSet, n, null), r && $(e, t, "src", n.src, n, null);
				return;
			case "input":
				Q("invalid", e);
				var c = o = s = a = null, l = null, u = null;
				for (r in n) if (n.hasOwnProperty(r)) {
					var d = n[r];
					if (d != null) switch (r) {
						case "name":
							a = d;
							break;
						case "type":
							s = d;
							break;
						case "checked":
							l = d;
							break;
						case "defaultChecked":
							u = d;
							break;
						case "value":
							o = d;
							break;
						case "defaultValue":
							c = d;
							break;
						case "children":
						case "dangerouslySetInnerHTML":
							if (d != null) throw Error(i(137, t));
							break;
						default: $(e, t, r, d, n, null);
					}
				}
				P(e, o, c, l, u, s, a, !1);
				return;
			case "select":
				for (a in Q("invalid", e), r = s = o = null, n) if (n.hasOwnProperty(a) && (c = n[a], c != null)) switch (a) {
					case "value":
						o = c;
						break;
					case "defaultValue":
						s = c;
						break;
					case "multiple": r = c;
					default: $(e, t, a, c, n, null);
				}
				t = o, n = s, e.multiple = !!r, t == null ? n != null && fn(e, !!r, n, !0) : fn(e, !!r, t, !1);
				return;
			case "textarea":
				for (s in Q("invalid", e), o = a = r = null, n) if (n.hasOwnProperty(s) && (c = n[s], c != null)) switch (s) {
					case "value":
						r = c;
						break;
					case "defaultValue":
						a = c;
						break;
					case "children":
						o = c;
						break;
					case "dangerouslySetInnerHTML":
						if (c != null) throw Error(i(91));
						break;
					default: $(e, t, s, c, n, null);
				}
				mn(e, r, a, o);
				return;
			case "option":
				for (l in n) n.hasOwnProperty(l) && (r = n[l], r != null) && (l === "selected" ? e.selected = r && typeof r != "function" && typeof r != "symbol" : $(e, t, l, r, n, null));
				return;
			case "dialog":
				Q("beforetoggle", e), Q("toggle", e), Q("cancel", e), Q("close", e);
				break;
			case "iframe":
			case "object":
				Q("load", e);
				break;
			case "video":
			case "audio":
				for (r = 0; r < zf.length; r++) Q(zf[r], e);
				break;
			case "image":
				Q("error", e), Q("load", e);
				break;
			case "details":
				Q("toggle", e);
				break;
			case "embed":
			case "source":
			case "link": Q("error", e), Q("load", e);
			case "area":
			case "base":
			case "br":
			case "col":
			case "hr":
			case "keygen":
			case "meta":
			case "param":
			case "track":
			case "wbr":
			case "menuitem":
				for (u in n) if (n.hasOwnProperty(u) && (r = n[u], r != null)) switch (u) {
					case "children":
					case "dangerouslySetInnerHTML": throw Error(i(137, t));
					default: $(e, t, u, r, n, null);
				}
				return;
			default: if (yn(t)) {
				for (d in n) n.hasOwnProperty(d) && (r = n[d], r !== void 0 && tp(e, t, d, r, n, void 0));
				return;
			}
		}
		for (c in n) n.hasOwnProperty(c) && (r = n[c], r != null && $(e, t, c, r, n, null));
	}
	var rp = {};
	function ip(e, t, n, r) {
		switch (t) {
			case "div":
			case "span":
			case "svg":
			case "path":
			case "a":
			case "g":
			case "p":
			case "li": break;
			case "input":
				var a = null, o = null, s = null, c = null, l = null, u = null, d = null;
				for (m in n) {
					var f = n[m];
					if (n.hasOwnProperty(m) && f != null) switch (m) {
						case "checked":
						case "value": break;
						case "defaultValue": l = f;
						default: r.hasOwnProperty(m) || $(e, t, m, null, r, f);
					}
				}
				for (var p in r) {
					var m = r[p];
					if (f = n[p], r.hasOwnProperty(p) && (m != null || f != null)) switch (p) {
						case "type":
							m !== f && (M = !0), o = m;
							break;
						case "name":
							m !== f && (M = !0), a = m;
							break;
						case "checked":
							m !== f && (M = !0), u = m;
							break;
						case "defaultChecked":
							m !== f && (M = !0), d = m;
							break;
						case "value":
							m !== f && (M = !0), s = m;
							break;
						case "defaultValue":
							m !== f && (M = !0), c = m;
							break;
						case "children":
						case "dangerouslySetInnerHTML":
							if (m != null) throw Error(i(137, t));
							break;
						default: m !== f && $(e, t, p, m, r, f);
					}
				}
				un(e, s, c, l, u, d, o, a);
				return;
			case "select":
				for (o in m = s = c = p = null, n) if (l = n[o], n.hasOwnProperty(o) && l != null) switch (o) {
					case "value": break;
					case "multiple": m = l;
					default: r.hasOwnProperty(o) || $(e, t, o, null, r, l);
				}
				for (a in r) if (o = r[a], l = n[a], r.hasOwnProperty(a) && (o != null || l != null)) switch (a) {
					case "value":
						o !== l && (M = !0), p = o;
						break;
					case "defaultValue":
						o !== l && (M = !0), c = o;
						break;
					case "multiple": o !== l && (M = !0), s = o;
					default: o !== l && $(e, t, a, o, r, l);
				}
				t = c, n = s, r = m, p == null ? !!r != !!n && (t == null ? fn(e, !!n, n ? [] : "", !1) : fn(e, !!n, t, !0)) : fn(e, !!n, p, !1);
				return;
			case "textarea":
				for (c in m = p = null, n) if (a = n[c], n.hasOwnProperty(c) && a != null && !r.hasOwnProperty(c)) switch (c) {
					case "value":
					case "children": break;
					default: $(e, t, c, null, r, a);
				}
				for (s in r) if (a = r[s], o = n[s], r.hasOwnProperty(s) && (a != null || o != null)) switch (s) {
					case "value":
						a !== o && (M = !0), p = a;
						break;
					case "defaultValue":
						a !== o && (M = !0), m = a;
						break;
					case "children": break;
					case "dangerouslySetInnerHTML":
						if (a != null) throw Error(i(91));
						break;
					default: a !== o && $(e, t, s, a, r, o);
				}
				pn(e, p, m);
				return;
			case "option":
				for (var h in n) p = n[h], n.hasOwnProperty(h) && p != null && !r.hasOwnProperty(h) && (h === "selected" ? e.selected = !1 : $(e, t, h, null, r, p));
				for (l in r) p = r[l], m = n[l], r.hasOwnProperty(l) && p !== m && (p != null || m != null) && (l === "selected" ? (p !== m && (M = !0), e.selected = p && typeof p != "function" && typeof p != "symbol") : $(e, t, l, p, r, m));
				return;
			case "img":
			case "link":
			case "area":
			case "base":
			case "br":
			case "col":
			case "embed":
			case "hr":
			case "keygen":
			case "meta":
			case "param":
			case "source":
			case "track":
			case "wbr":
			case "menuitem":
				for (var g in n) p = n[g], n.hasOwnProperty(g) && p != null && !r.hasOwnProperty(g) && $(e, t, g, null, r, p);
				for (u in r) if (p = r[u], m = n[u], r.hasOwnProperty(u) && p !== m && (p != null || m != null)) switch (u) {
					case "children":
					case "dangerouslySetInnerHTML":
						if (p != null) throw Error(i(137, t));
						break;
					default: $(e, t, u, p, r, m);
				}
				return;
			default: if (yn(t)) {
				for (var _ in n) p = n[_], n.hasOwnProperty(_) && p !== void 0 && !r.hasOwnProperty(_) && tp(e, t, _, void 0, r, p);
				for (d in r) p = r[d], m = n[d], !r.hasOwnProperty(d) || p === m || p === void 0 && m === void 0 || tp(e, t, d, p, r, m);
				return;
			}
		}
		for (var v in n) p = n[v], n.hasOwnProperty(v) && p != null && !r.hasOwnProperty(v) && $(e, t, v, null, r, p);
		for (f in r) p = r[f], m = n[f], !r.hasOwnProperty(f) || p === m || p == null && m == null || $(e, t, f, p, r, m);
	}
	function ap(e) {
		switch (e) {
			case "css":
			case "script":
			case "font":
			case "img":
			case "image":
			case "input":
			case "link": return !0;
			default: return !1;
		}
	}
	function op() {
		if (typeof performance.getEntriesByType == "function") {
			for (var e = 0, t = 0, n = performance.getEntriesByType("resource"), r = 0; r < n.length; r++) {
				var i = n[r], a = i.transferSize, o = i.initiatorType, s = i.duration;
				if (a && s && ap(o)) {
					for (o = 0, s = i.responseEnd, r += 1; r < n.length; r++) {
						var c = n[r], l = c.startTime;
						if (l > s) break;
						var u = c.transferSize, d = c.initiatorType;
						u && ap(d) && (c = c.responseEnd, o += u * (c < s ? 1 : (s - l) / (c - l)));
					}
					if (--r, t += 8 * (a + o) / (i.duration / 1e3), e++, 10 < e) break;
				}
			}
			if (0 < e) return t / e / 1e6;
		}
		return navigator.connection && (e = navigator.connection.downlink, typeof e == "number") ? e : 5;
	}
	var sp = null, cp = null;
	function lp(e) {
		return e.nodeType === 9 ? e : e.ownerDocument;
	}
	function up(e) {
		switch (e) {
			case "http://www.w3.org/2000/svg": return 1;
			case "http://www.w3.org/1998/Math/MathML": return 2;
			default: return 0;
		}
	}
	function dp(e, t) {
		if (e === 0) switch (t) {
			case "svg": return 1;
			case "math": return 2;
			default: return 0;
		}
		return e === 1 && t === "foreignObject" ? 0 : e;
	}
	function fp(e, t, n, r) {
		return n = lp(n).createElement(e), n[At] = r, n[jt] = t, np(n, e, t), Wt(n), n;
	}
	function pp(e, t) {
		return e === "textarea" || e === "noscript" || typeof t.children == "string" || typeof t.children == "number" || typeof t.children == "bigint" || typeof t.dangerouslySetInnerHTML == "object" && t.dangerouslySetInnerHTML !== null && t.dangerouslySetInnerHTML.__html != null;
	}
	var mp = null;
	function hp() {
		var e = window.event;
		return e && e.type === "popstate" ? e !== mp && (mp = e, !0) : (mp = null, !1);
	}
	var gp = typeof setTimeout == "function" ? setTimeout : void 0, _p = typeof clearTimeout == "function" ? clearTimeout : void 0, vp = typeof Promise == "function" ? Promise : void 0, yp = typeof requestAnimationFrame == "function" ? requestAnimationFrame : gp, bp = typeof queueMicrotask == "function" ? queueMicrotask : vp === void 0 ? gp : function(e) {
		return vp.resolve(null).then(e).catch(xp);
	};
	function xp(e) {
		setTimeout(function() {
			throw e;
		});
	}
	function Sp(e) {
		return e === "head";
	}
	function Cp(e, t) {
		var n = t, r = 0;
		do {
			var i = n.nextSibling;
			if (e.removeChild(n), i && i.nodeType === 8) {
				if (n = i.data, n === "/$" || n === "/&") {
					if (r === 0) {
						e.removeChild(i), Hh(t);
						return;
					}
					r--;
				} else if (n === "$" || n === "$?" || n === "$~" || n === "$!" || n === "&") r++;
				else if (n === "html") _m(e.ownerDocument.documentElement);
				else if (n === "head") {
					n = e.ownerDocument.head, _m(n);
					for (var a = n.firstChild; a;) {
						var o = a.nextSibling, s = a.nodeName;
						a[Lt] || s === "SCRIPT" || s === "STYLE" || s === "LINK" && a.rel.toLowerCase() === "stylesheet" || n.removeChild(a), a = o;
					}
				} else n === "body" && _m(e.ownerDocument.body);
			}
			n = i;
		} while (n);
		Hh(t);
	}
	function wp(e, t) {
		var n = e;
		e = 0;
		do {
			var r = n.nextSibling;
			if (n.nodeType === 1 ? t ? (n._stashedDisplay = n.style.display, n.style.display = "none") : (n.style.display = n._stashedDisplay || "", n.getAttribute("style") === "" && n.removeAttribute("style")) : n.nodeType === 3 && (t ? (n._stashedText = n.nodeValue, n.nodeValue = "") : n.nodeValue = n._stashedText || ""), r && r.nodeType === 8) {
				if (n = r.data, n === "/$") {
					if (e === 0) break;
					e--;
				} else n !== "$" && n !== "$?" && n !== "$~" && n !== "$!" || e++;
			}
			n = r;
		} while (n);
	}
	function Tp(e, t, n) {
		if (t = CSS.escape(t) === t ? t : "r-" + btoa(t).replace(/=/g, ""), e.style.viewTransitionName = t, n != null && (e.style.viewTransitionClass = n), n = getComputedStyle(e), n.display === "inline") {
			if (t = e.getClientRects(), t.length === 1) var r = 1;
			else for (var i = r = 0; i < t.length; i++) {
				var a = t[i];
				0 < a.width && 0 < a.height && r++;
			}
			r === 1 && (e = e.style, e.display = t.length === 1 ? "inline-block" : "block", e.marginTop = "-" + n.paddingTop, e.marginBottom = "-" + n.paddingBottom);
		}
	}
	function Ep(e, t) {
		e = e.style, t = t.style;
		var n = t == null ? null : t.hasOwnProperty("viewTransitionName") ? t.viewTransitionName : t.hasOwnProperty("view-transition-name") ? t["view-transition-name"] : null;
		e.viewTransitionName = n == null || typeof n == "boolean" ? "" : ("" + n).trim(), n = t == null ? null : t.hasOwnProperty("viewTransitionClass") ? t.viewTransitionClass : t.hasOwnProperty("view-transition-class") ? t["view-transition-class"] : null, e.viewTransitionClass = n == null || typeof n == "boolean" ? "" : ("" + n).trim(), e.display === "inline-block" && (t == null ? e.display = e.margin = "" : (n = t.display, e.display = n == null || typeof n == "boolean" ? "" : n, n = t.margin, n == null ? (n = t.hasOwnProperty("marginTop") ? t.marginTop : t["margin-top"], e.marginTop = n == null || typeof n == "boolean" ? "" : n, t = t.hasOwnProperty("marginBottom") ? t.marginBottom : t["margin-bottom"], e.marginBottom = t == null || typeof t == "boolean" ? "" : t) : e.margin = n));
	}
	function Dp(e, t, n) {
		return n = n.ownerDocument.defaultView, {
			rect: e,
			abs: t.position === "absolute" || t.position === "fixed",
			clip: t.clipPath !== "none" || t.overflow !== "visible" || t.filter !== "none" || t.mask !== "none" || t.mask !== "none" || t.borderRadius !== "0px",
			view: 0 <= e.bottom && 0 <= e.right && e.top <= n.innerHeight && e.left <= n.innerWidth
		};
	}
	function Op(e) {
		return Dp(e.getBoundingClientRect(), getComputedStyle(e), e);
	}
	function kp(e) {
		var t = e.getBoundingClientRect();
		t = new DOMRect(t.x + 2e4, t.y + 2e4, t.width, t.height);
		var n = getComputedStyle(e);
		return Dp(t, n, e);
	}
	function Ap(e) {
		return e.documentElement.clientHeight;
	}
	function jp(e) {
		this.addEventListener("load", e), this.addEventListener("error", e);
	}
	function Mp(e, t, n, r, i, a, o, s, c) {
		var l = t.nodeType === 9 ? t : t.ownerDocument;
		try {
			var u = l.startViewTransition({
				update: function() {
					var t = l.defaultView, n = t.navigation && t.navigation.transition, o = l.fonts.status;
					r();
					var s = [];
					if (o === "loaded" && (Ap(l), l.fonts.status === "loading" && s.push(l.fonts.ready)), o = s.length, e !== null) for (var c = e.suspenseyImages, u = 0, d = 0; d < c.length; d++) {
						var f = c[d];
						if (!f.complete) {
							var p = f.getBoundingClientRect();
							if (0 < p.bottom && 0 < p.right && p.top < t.innerHeight && p.left < t.innerWidth) {
								if (u += Xm(f), u > $m) {
									s.length = o;
									break;
								}
								f = new Promise(jp.bind(f)), s.push(f);
							}
						}
					}
					if (0 < s.length) return t = Promise.race([Promise.all(s), new Promise(function(e) {
						return setTimeout(e, 500);
					})]).then(i, i), (n ? Promise.allSettled([n.finished, t]) : t).then(a, a);
					if (i(), n) return n.finished.then(a, a);
					a();
				},
				types: n
			});
			l.__reactViewTransition = u;
			var d = [];
			return u.ready.then(function() {
				for (var e = l.documentElement.getAnimations({ subtree: !0 }), t = 0; t < e.length; t++) {
					var n = e[t], r = n.effect, i = r.pseudoElement;
					if (i != null && i.startsWith("::view-transition")) {
						d.push(n), n = r.getKeyframes();
						for (var a = i = void 0, s = !0, c = 0; c < n.length; c++) {
							var u = n[c], f = u.width;
							if (i === void 0) i = f;
							else if (i !== f) {
								s = !1;
								break;
							}
							if (f = u.height, a === void 0) a = f;
							else if (a !== f) {
								s = !1;
								break;
							}
							delete u.width, delete u.height, u.transform === "none" && delete u.transform;
						}
						s && i !== void 0 && a !== void 0 && (r.setKeyframes(n), s = getComputedStyle(r.target, r.pseudoElement), s.width !== i || s.height !== a) && (s = n[0], s.width = i, s.height = a, s = n[n.length - 1], s.width = i, s.height = a, r.setKeyframes(n));
					}
				}
				o();
			}, function(e) {
				l.__reactViewTransition === u && (l.__reactViewTransition = null);
				try {
					if (typeof e == "object" && e) switch (e.name) {
						case "InvalidStateError": (e.message === "View transition was skipped because document visibility state is hidden." || e.message === "Skipping view transition because document visibility state has become hidden." || e.message === "Skipping view transition because viewport size changed." || e.message === "Transition was aborted because of invalid state") && (e = null);
					}
					e !== null && c(e);
				} finally {
					r(), i(), o();
				}
			}), u.finished.finally(function() {
				for (var e = 0; e < d.length; e++) d[e].cancel();
				l.__reactViewTransition === u && (l.__reactViewTransition = null), s();
			}), u;
		} catch {
			return r(), i(), o(), null;
		}
	}
	function Np(e, t) {
		this._scope = document.documentElement, this._selector = "::view-transition-" + e + "(" + t + ")";
	}
	Np.prototype.animate = function(e, t) {
		return t = typeof t == "number" ? { duration: t } : T({}, t), t.pseudoElement = this._selector, this._scope.animate(e, t);
	}, Np.prototype.getAnimations = function() {
		for (var e = this._scope, t = this._selector, n = e.getAnimations({ subtree: !0 }), r = [], i = 0; i < n.length; i++) {
			var a = n[i].effect;
			a !== null && a.target === e && a.pseudoElement === t && r.push(n[i]);
		}
		return r;
	}, Np.prototype.getComputedStyle = function() {
		return getComputedStyle(this._scope, this._selector);
	};
	function Pp(e) {
		return {
			name: e,
			group: new Np("group", e),
			imagePair: new Np("image-pair", e),
			old: new Np("old", e),
			new: new Np("new", e)
		};
	}
	function Fp(e) {
		this._fragmentFiber = e, this._observers = this._eventListeners = null;
	}
	Fp.prototype.addEventListener = function(e, t, n) {
		var r = null, i = null;
		if (!(n != null && typeof n != "boolean" && (r = n.signal || null, r !== null && r.aborted))) {
			this._eventListeners === null && (this._eventListeners = []);
			var a = this._eventListeners;
			if (Bp(a, e, t, n) === -1) {
				var o = this, s = t;
				n != null && typeof n != "boolean" && !0 === n.once && (s = function(r) {
					o.removeEventListener(e, t, n), typeof t == "function" ? t.call(this, r) : t.handleEvent(r);
				}), r !== null && (i = o.removeEventListener.bind(o, e, t, n), r.addEventListener("abort", i, { once: !0 }), i = r.removeEventListener.bind(r, "abort", i)), r = Rp(n), a.push({
					type: e,
					listener: t,
					optionsOrUseCapture: n,
					attachedListener: s,
					cleanup: i
				}), m(this._fragmentFiber.child, !1, Ip, e, s, r);
			}
			this._eventListeners = a;
		}
	};
	function Ip(e, t, n, r) {
		return b(e).addEventListener(t, n, r), !1;
	}
	Fp.prototype.removeEventListener = function(e, t, n) {
		var r = this._eventListeners;
		if (r !== null && (t = Bp(r, e, t, n), t !== -1)) {
			var i = r[t];
			n = i.attachedListener;
			var a = i.cleanup;
			i = Rp(i.optionsOrUseCapture), m(this._fragmentFiber.child, !1, Lp, e, n, i), r.splice(t, 1), a !== null && a();
		}
	};
	function Lp(e, t, n, r) {
		return b(e).removeEventListener(t, n, r), !1;
	}
	function Rp(e) {
		return e != null && typeof e != "boolean" && (!0 === e.once || e.signal instanceof AbortSignal) ? {
			capture: e.capture,
			passive: e.passive
		} : e;
	}
	function zp(e) {
		return e == null ? "c=0" : typeof e == "boolean" ? "c=" + (e ? "1" : "0") : "c=" + (e.capture ? "1" : "0");
	}
	function Bp(e, t, n, r) {
		if (e.length === 0) return -1;
		r = zp(r);
		for (var i = 0; i < e.length; i++) {
			var a = e[i];
			if (a.type === t && a.listener === n && zp(a.optionsOrUseCapture) === r) return i;
		}
		return -1;
	}
	Fp.prototype.dispatchEvent = function(e) {
		var t = g(this._fragmentFiber);
		if (t === null) return !0;
		t = b(t);
		var n = this._eventListeners;
		if (n !== null && 0 < n.length || !e.bubbles) {
			var r = t.nodeType === 9 ? t.createComment("") : document.createTextNode("");
			if (n) for (var i = 0; i < n.length; i++) {
				var a = n[i];
				r.addEventListener(a.type, a.attachedListener, Rp(a.optionsOrUseCapture));
			}
			if (t.appendChild(r), e = r.dispatchEvent(e), n) for (i = 0; i < n.length; i++) a = n[i], r.removeEventListener(a.type, a.attachedListener, Rp(a.optionsOrUseCapture));
			return t.removeChild(r), e;
		}
		return t.dispatchEvent(e);
	}, Fp.prototype.focus = function(e) {
		m(this._fragmentFiber.child, !0, Vp, e, void 0, void 0);
	};
	function Vp(e, t) {
		return e.tag !== 6 && (e = b(e), pm(e, t));
	}
	Fp.prototype.focusLast = function(e) {
		var t = [];
		m(this._fragmentFiber.child, !0, Hp, t, void 0, void 0);
		for (var n = t.length - 1; 0 <= n && !Vp(t[n], e); n--);
	};
	function Hp(e, t) {
		return t.push(e), !1;
	}
	Fp.prototype.blur = function() {
		var e = g(this._fragmentFiber);
		e !== null && (e = b(e), e = lp(e).activeElement, e !== null && m(this._fragmentFiber.child, !1, Up, e, void 0, void 0));
	};
	function Up(e, t) {
		return e.tag !== 6 && (e = b(e), e === t || e.contains(t) ? (t.blur(), !0) : !1);
	}
	Fp.prototype.observeUsing = function(e) {
		this._observers === null && (this._observers = /* @__PURE__ */ new Set()), this._observers.add(e), m(this._fragmentFiber.child, !1, Wp, e, void 0, void 0);
	};
	function Wp(e, t) {
		return e.tag === 6 || (e = b(e), t.observe(e)), !1;
	}
	Fp.prototype.unobserveUsing = function(e) {
		var t = this._observers;
		if (t !== null && t.has(e)) {
			t.delete(e), m(this._fragmentFiber.child, !1, Gp, e, void 0, void 0);
			for (var n = t = 0; n < Kp.length; n++) {
				var r = Kp[n];
				r.fragmentInstance === this && r.observer === e ? e.unobserve(r.instance) : Kp[t++] = r;
			}
			Kp.length = t;
		}
	};
	function Gp(e, t) {
		return e.tag === 6 || (e = b(e), t.unobserve(e)), !1;
	}
	var Kp = [], qp = !1;
	function Jp(e, t, n) {
		Kp.push({
			fragmentInstance: e,
			observer: t,
			instance: n
		}), qp || (qp = !0, mm(function() {
			qp = !1;
			var e = Kp;
			Kp = [];
			for (var t = 0; t < e.length; t++) {
				var n = e[t];
				n.observer.unobserve(n.instance);
			}
		}));
	}
	Fp.prototype.getClientRects = function() {
		var e = [];
		return m(this._fragmentFiber.child, !1, Yp, e, void 0, void 0), e;
	};
	function Yp(e, t) {
		if (e.tag === 6) {
			e = e.stateNode;
			var n = e.ownerDocument.createRange();
			n.selectNodeContents(e), t.push.apply(t, n.getClientRects());
		} else e = b(e), t.push.apply(t, e.getClientRects());
		return !1;
	}
	Fp.prototype.getRootNode = function(e) {
		var t = g(this._fragmentFiber);
		return t === null ? this : b(t).getRootNode(e);
	}, Fp.prototype.compareDocumentPosition = function(e) {
		var t = g(this._fragmentFiber);
		if (t === null) return Node.DOCUMENT_POSITION_DISCONNECTED;
		var n = [];
		m(this._fragmentFiber.child, !1, Hp, n, void 0, void 0);
		var r = b(t);
		if (n.length === 0) {
			if (n = r, _(this._fragmentFiber)) {
				e: {
					for (t = this._fragmentFiber.return; t !== null;) {
						if (t.tag === 4) {
							t = t.stateNode.containerInfo;
							break e;
						}
						if (t.tag === 3 || t.tag === 5 || t.tag === 27) break;
						t = t.return;
					}
					t = null;
				}
				t != null && (n = t);
			}
			t = this._fragmentFiber;
			var i = r = n.compareDocumentPosition(e);
			return n === e ? i = Node.DOCUMENT_POSITION_CONTAINS : r & Node.DOCUMENT_POSITION_CONTAINED_BY && (n = v(t)[1], n === null ? i = Node.DOCUMENT_POSITION_PRECEDING : (e = b(n).compareDocumentPosition(e), i = e === 0 || e & Node.DOCUMENT_POSITION_FOLLOWING ? Node.DOCUMENT_POSITION_FOLLOWING : Node.DOCUMENT_POSITION_PRECEDING)), i |= Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC;
		}
		t = b(n[0]), i = b(n[n.length - 1]);
		var a = _(this._fragmentFiber) ? t.parentElement : r;
		if (a == null) return Node.DOCUMENT_POSITION_DISCONNECTED;
		r = a.compareDocumentPosition(t) & Node.DOCUMENT_POSITION_CONTAINED_BY, a = a.compareDocumentPosition(i) & Node.DOCUMENT_POSITION_CONTAINED_BY;
		var o = t.compareDocumentPosition(e), s = i.compareDocumentPosition(e), c = o & Node.DOCUMENT_POSITION_CONTAINED_BY || s & Node.DOCUMENT_POSITION_CONTAINED_BY;
		return s = r && a && o & Node.DOCUMENT_POSITION_FOLLOWING && s & Node.DOCUMENT_POSITION_PRECEDING, t = r && t === e || a && i === e || c || s ? Node.DOCUMENT_POSITION_CONTAINED_BY : !r && t === e || !a && i === e ? Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC : o, t & Node.DOCUMENT_POSITION_DISCONNECTED || t & Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC || Xp(t, this._fragmentFiber, n[0], n[n.length - 1], e) ? t : Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC;
	};
	function Xp(e, t, n, r, i) {
		var a = Bt(i);
		if (e & Node.DOCUMENT_POSITION_CONTAINED_BY) {
			if (n = !!a) e: {
				for (; a !== null;) {
					if (a.tag === 7 && (a === t || a.alternate === t)) {
						n = !0;
						break e;
					}
					a = a.return;
				}
				n = !1;
			}
			return n;
		}
		if (e & Node.DOCUMENT_POSITION_CONTAINS) {
			if (a === null) return a = i.ownerDocument, i === a || i === a.documentElement || i === a.body;
			e: {
				for (a = t, t = g(t); a !== null;) {
					if (!(a.tag !== 5 && a.tag !== 3 && a.tag !== 27 || a !== t && a.alternate !== t)) {
						a = !0;
						break e;
					}
					a = a.return;
				}
				a = !1;
			}
			return a;
		}
		return e & Node.DOCUMENT_POSITION_PRECEDING ? ((t = !!a) && !(t = a === n) && (t = te(n, a, w), t === null ? t = !1 : (m(t, !0, ee, a, n), a = x, x = null, t = a !== null)), t) : e & Node.DOCUMENT_POSITION_FOLLOWING ? ((t = !!a) && !(t = a === r) && (t = te(r, a, w), t === null ? t = !1 : (m(t, !0, C, a, r), a = x, S = x = null, t = a !== null)), t) : !1;
	}
	function Zp(e, t) {
		var n = e.ownerDocument.createRange();
		n.selectNodeContents(e), e = n.getBoundingClientRect(), window.scrollTo(window.scrollX + e.left, t ? window.scrollY + e.top : window.scrollY + e.bottom - window.innerHeight);
	}
	Fp.prototype.scrollIntoView = function(e) {
		if (typeof e == "object") throw Error(i(566));
		var t = [];
		m(this._fragmentFiber.child, !1, Hp, t, void 0, void 0);
		var n = !1 !== e;
		if (t.length === 0) {
			var r = v(this._fragmentFiber);
			if (r = n ? r[1] || r[0] || g(this._fragmentFiber) : r[0] || r[1], r === null) return;
			if (r.tag === 6) {
				e = b(r), Zp(e, n);
				return;
			}
			if (r = b(r), r.nodeType !== 9) {
				if (r.nodeType === 11) {
					n = "host" in r ? r.host : null, n !== null && n.scrollIntoView(e);
					return;
				}
				r.scrollIntoView(e);
			}
		}
		for (r = n ? t.length - 1 : 0; r !== (n ? -1 : t.length);) {
			var a = t[r];
			a.tag === 6 ? (a = b(a), Zp(a, n)) : b(a).scrollIntoView(e), r += n ? -1 : 1;
		}
	};
	function Qp(e, t) {
		return e = b(e), $p(e, t), !1;
	}
	function $p(e, t) {
		e.reactFragments ?? (e.reactFragments = /* @__PURE__ */ new Set()), e.reactFragments.add(t);
	}
	function em(e, t) {
		var n = t._eventListeners;
		if (n !== null) for (var r = 0; r < n.length; r++) {
			var i = n[r];
			e.addEventListener(i.type, i.attachedListener, Rp(i.optionsOrUseCapture));
		}
		e.nodeType !== 3 && (n = t._observers, n !== null && n.forEach(function(n) {
			for (var r = 0, i = 0; i < Kp.length; i++) {
				var a = Kp[i];
				(a.fragmentInstance !== t || a.observer !== n || a.instance !== e) && (Kp[r++] = a);
			}
			Kp.length = r, n.observe(e);
		}), $p(e, t));
	}
	function tm(e, t) {
		var n = t._eventListeners;
		if (n !== null) for (var r = 0; r < n.length; r++) {
			var i = n[r];
			e.removeEventListener(i.type, i.attachedListener, Rp(i.optionsOrUseCapture));
		}
		e.nodeType !== 3 && (n = t._observers, n !== null && n.forEach(function(n) {
			typeof n.rootMargin == "string" ? Jp(t, n, e) : n.unobserve(e);
		}), e.reactFragments != null && e.reactFragments.delete(t));
	}
	function nm(e) {
		var t = e.firstChild;
		for (t && t.nodeType === 10 && (t = t.nextSibling); t;) {
			var n = t;
			switch (t = t.nextSibling, n.nodeName) {
				case "HTML":
				case "HEAD":
				case "BODY":
					nm(n), zt(n);
					continue;
				case "SCRIPT":
				case "STYLE": continue;
				case "LINK": if (n.rel.toLowerCase() === "stylesheet") continue;
			}
			e.removeChild(n);
		}
	}
	function rm(e, t, n, r) {
		for (; e.nodeType === 1;) {
			var i = n;
			if (e.nodeName.toLowerCase() !== t.toLowerCase()) {
				if (!r && (e.nodeName !== "INPUT" || e.type !== "hidden")) break;
			} else if (!r) {
				if (t === "input" && e.type === "hidden") {
					var a = i.name == null ? null : "" + i.name;
					if (i.type === "hidden" && e.getAttribute("name") === a) return e;
				} else return e;
			} else if (!e[Lt]) switch (t) {
				case "meta":
					if (!e.hasAttribute("itemprop")) break;
					return e;
				case "link":
					if (a = e.getAttribute("rel"), a === "stylesheet" && e.hasAttribute("data-precedence") || a !== i.rel || e.getAttribute("href") !== (i.href == null || i.href === "" ? null : i.href) || e.getAttribute("crossorigin") !== (i.crossOrigin == null ? null : i.crossOrigin) || e.getAttribute("title") !== (i.title == null ? null : i.title)) break;
					return e;
				case "style":
					if (e.hasAttribute("data-precedence")) break;
					return e;
				case "script":
					if (a = e.getAttribute("src"), (a !== (i.src == null ? null : i.src) || e.getAttribute("type") !== (i.type == null ? null : i.type) || e.getAttribute("crossorigin") !== (i.crossOrigin == null ? null : i.crossOrigin)) && a && e.hasAttribute("async") && !e.hasAttribute("itemprop")) break;
					return e;
				default: return e;
			}
			if (e = lm(e.nextSibling), e === null) break;
		}
		return null;
	}
	function im(e, t, n) {
		if (t === "") return null;
		for (; e.nodeType !== 3;) if ((e.nodeType !== 1 || e.nodeName !== "INPUT" || e.type !== "hidden") && !n || (e = lm(e.nextSibling), e === null)) return null;
		return e;
	}
	function am(e, t) {
		for (; e.nodeType !== 8;) if ((e.nodeType !== 1 || e.nodeName !== "INPUT" || e.type !== "hidden") && !t || (e = lm(e.nextSibling), e === null)) return null;
		return e;
	}
	function om(e) {
		return e.data === "$?" || e.data === "$~";
	}
	function sm(e) {
		return e.data === "$!" || e.data === "$?" && e.ownerDocument.readyState !== "loading";
	}
	function cm(e, t) {
		var n = e.ownerDocument;
		if (e.data === "$~") e._reactRetry = t;
		else if (e.data !== "$?" || n.readyState !== "loading") t();
		else {
			var r = function() {
				t(), n.removeEventListener("DOMContentLoaded", r);
			};
			n.addEventListener("DOMContentLoaded", r), e._reactRetry = r;
		}
	}
	function lm(e) {
		for (; e != null; e = e.nextSibling) {
			var t = e.nodeType;
			if (t === 1 || t === 3) break;
			if (t === 8) {
				if (t = e.data, t === "$" || t === "$!" || t === "$?" || t === "$~" || t === "&" || t === "F!" || t === "F") break;
				if (t === "/$" || t === "/&") return null;
			}
		}
		return e;
	}
	var um = null;
	function dm(e) {
		e = e.nextSibling;
		for (var t = 0; e;) {
			if (e.nodeType === 8) {
				var n = e.data;
				if (n === "/$" || n === "/&") {
					if (t === 0) return lm(e.nextSibling);
					t--;
				} else n !== "$" && n !== "$!" && n !== "$?" && n !== "$~" && n !== "&" || t++;
			}
			e = e.nextSibling;
		}
		return null;
	}
	function fm(e) {
		e = e.previousSibling;
		for (var t = 0; e;) {
			if (e.nodeType === 8) {
				var n = e.data;
				if (n === "$" || n === "$!" || n === "$?" || n === "$~" || n === "&") {
					if (t === 0) return e;
					t--;
				} else n !== "/$" && n !== "/&" || t++;
			}
			e = e.previousSibling;
		}
		return null;
	}
	function pm(e, t) {
		function n() {
			r = !0;
		}
		if (e.ownerDocument.activeElement === e) return !0;
		var r = !1;
		try {
			e.ownerDocument.addEventListener("focus", n, !0), (e.focus || HTMLElement.prototype.focus).call(e, t);
		} finally {
			e.ownerDocument.removeEventListener("focus", n, !0);
		}
		return r;
	}
	function mm(e) {
		yp(function() {
			yp(function(t) {
				return e(t);
			});
		});
	}
	function hm(e, t, n) {
		switch (t = lp(n), e) {
			case "html":
				if (e = t.documentElement, !e) throw Error(i(452));
				return e;
			case "head":
				if (e = t.head, !e) throw Error(i(453));
				return e;
			case "body":
				if (e = t.body, !e) throw Error(i(454));
				return e;
			default: throw Error(i(451));
		}
	}
	function gm(e, t, n) {
		for (var r in n) {
			var i = n[r];
			n.hasOwnProperty(r) && i != null && $(e, t, r, null, rp, i);
		}
		n.dangerouslySetInnerHTML != null && (e.textContent = ""), e.onclick === Cn && (e.onclick = null), zt(e);
	}
	function _m(e) {
		for (var t = e.attributes; t.length;) e.removeAttributeNode(t[0]);
		zt(e);
	}
	var vm = /* @__PURE__ */ new Map(), ym = /* @__PURE__ */ new Set();
	function bm(e) {
		if (typeof e.getRootNode == "function") {
			var t = e.getRootNode();
			if (t.nodeType === 9 || t.nodeType === 11) return t;
		}
		return e.nodeType === 9 ? e : e.ownerDocument;
	}
	var xm = A.d;
	A.d = {
		f: Sm,
		r: Cm,
		D: Em,
		C: Dm,
		L: Om,
		m: km,
		X: jm,
		S: Am,
		M: Mm
	};
	function Sm() {
		var e = xm.f(), t = zd();
		return e || t;
	}
	function Cm(e) {
		var t = Vt(e);
		t !== null && t.tag === 5 && t.type === "form" ? tc(t) : xm.r(e);
	}
	var wm = typeof document > "u" ? null : document;
	function Tm(e, t, n) {
		var r = wm;
		if (r && typeof t == "string" && t) {
			var i = ln(t);
			i = "link[rel=\"" + e + "\"][href=\"" + i + "\"]", typeof n == "string" && (i += "[crossorigin=\"" + n + "\"]"), ym.has(i) || (ym.add(i), e = {
				rel: e,
				crossOrigin: n,
				href: t
			}, r.querySelector(i) === null && (t = r.createElement("link"), np(t, "link", e), Wt(t), r.head.appendChild(t)));
		}
	}
	function Em(e) {
		xm.D(e), Tm("dns-prefetch", e, null);
	}
	function Dm(e, t) {
		xm.C(e, t), Tm("preconnect", e, t);
	}
	function Om(e, t, n) {
		xm.L(e, t, n);
		var r = wm;
		if (r && e && t) {
			var i = "link[rel=\"preload\"][as=\"" + ln(t) + "\"]";
			t === "image" && n && n.imageSrcSet ? (i += "[imagesrcset=\"" + ln(n.imageSrcSet) + "\"]", typeof n.imageSizes == "string" && (i += "[imagesizes=\"" + ln(n.imageSizes) + "\"]")) : i += "[href=\"" + ln(e) + "\"]";
			var a = i;
			switch (t) {
				case "style":
					a = Pm(e);
					break;
				case "script": a = Rm(e);
			}
			if (!(vm.has(a) || (e = T({
				rel: "preload",
				href: t === "image" && n && n.imageSrcSet ? void 0 : e,
				as: t
			}, n), vm.set(a, e), r.querySelector(i) !== null || t === "style" && r.querySelector(Fm(a)) || t === "script" && r.querySelector(zm(a))))) {
				var o = r.createElement("link");
				np(o, "link", e), t === "style" && (o[Rt] = !0, o.onload = o.onerror = function() {
					j(o);
				}), Wt(o), r.head.appendChild(o);
			}
		}
	}
	function km(e, t) {
		xm.m(e, t);
		var n = wm;
		if (n && e) {
			var r = t && typeof t.as == "string" ? t.as : "script", i = "link[rel=\"modulepreload\"][as=\"" + ln(r) + "\"][href=\"" + ln(e) + "\"]", a = i;
			switch (r) {
				case "audioworklet":
				case "paintworklet":
				case "serviceworker":
				case "sharedworker":
				case "worker":
				case "script": a = Rm(e);
			}
			if (!vm.has(a) && (e = T({
				rel: "modulepreload",
				href: e
			}, t), vm.set(a, e), n.querySelector(i) === null)) {
				switch (r) {
					case "audioworklet":
					case "paintworklet":
					case "serviceworker":
					case "sharedworker":
					case "worker":
					case "script": if (n.querySelector(zm(a))) return;
				}
				r = n.createElement("link"), np(r, "link", e), Wt(r), n.head.appendChild(r);
			}
		}
	}
	function Am(e, t, n) {
		xm.S(e, t, n);
		var r = wm;
		if (r && e) {
			var i = Ut(r).hoistableStyles, a = Pm(e);
			t = t || "default";
			var o = i.get(a);
			if (!o) {
				var s = {
					loading: 0,
					preload: null
				};
				if (o = r.querySelector(Fm(a))) s.loading = 5;
				else {
					e = T({
						rel: "stylesheet",
						href: e,
						"data-precedence": t
					}, n), (n = vm.get(a)) && Hm(e, n);
					var c = o = r.createElement("link");
					Wt(c), np(c, "link", e), c._p = new Promise(function(e, t) {
						c.onload = e, c.onerror = t;
					}), c.addEventListener("load", function() {
						s.loading |= 1;
					}), c.addEventListener("error", function() {
						s.loading |= 2;
					}), s.loading |= 4, Vm(o, t, r);
				}
				o = {
					type: "stylesheet",
					instance: o,
					count: 1,
					state: s
				}, i.set(a, o);
			}
		}
	}
	function jm(e, t) {
		xm.X(e, t);
		var n = wm;
		if (n && e) {
			var r = Ut(n).hoistableScripts, i = Rm(e), a = r.get(i);
			a || (a = n.querySelector(zm(i)), a || (e = T({
				src: e,
				async: !0
			}, t), (t = vm.get(i)) && Um(e, t), a = n.createElement("script"), Wt(a), np(a, "link", e), n.head.appendChild(a)), a = {
				type: "script",
				instance: a,
				count: 1,
				state: null
			}, r.set(i, a));
		}
	}
	function Mm(e, t) {
		xm.M(e, t);
		var n = wm;
		if (n && e) {
			var r = Ut(n).hoistableScripts, i = Rm(e), a = r.get(i);
			a || (a = n.querySelector(zm(i)), a || (e = T({
				src: e,
				async: !0,
				type: "module"
			}, t), (t = vm.get(i)) && Um(e, t), a = n.createElement("script"), Wt(a), np(a, "link", e), n.head.appendChild(a)), a = {
				type: "script",
				instance: a,
				count: 1,
				state: null
			}, r.set(i, a));
		}
	}
	function Nm(e, t, n, r) {
		var a = (a = Ae.current) ? bm(a) : null;
		if (!a) throw Error(i(446));
		switch (e) {
			case "meta":
			case "title": return null;
			case "style": return typeof n.precedence == "string" && typeof n.href == "string" ? (n = Pm(n.href), t = Ut(a).hoistableStyles, r = t.get(n), r || (r = {
				type: "style",
				instance: null,
				count: 0,
				state: null
			}, t.set(n, r)), r) : {
				type: "void",
				instance: null,
				count: 0,
				state: null
			};
			case "link":
				if (n.rel === "stylesheet" && typeof n.href == "string" && typeof n.precedence == "string") {
					e = Pm(n.href);
					var o = Ut(a).hoistableStyles, s = o.get(e);
					if (s || (a = a.ownerDocument || a, s = {
						type: "stylesheet",
						instance: null,
						count: 0,
						state: {
							loading: 0,
							preload: null
						}
					}, o.set(e, s), (o = a.querySelector(Fm(e))) ? o._p || (s.instance = o, s.state.loading = 5) : (o = vm.get(e), o || (o = {
						rel: "preload",
						as: "style",
						href: n.href,
						crossOrigin: n.crossOrigin,
						integrity: n.integrity,
						media: n.media,
						hrefLang: n.hrefLang,
						referrerPolicy: n.referrerPolicy
					}, vm.set(e, o)), Lm(a, e, o, s.state))), t && r === null) throw Error(i(528, ""));
					return s;
				}
				if (t && r !== null) throw Error(i(529, ""));
				return null;
			case "script": return t = n.async, n = n.src, typeof n == "string" && t && typeof t != "function" && typeof t != "symbol" ? (n = Rm(n), t = Ut(a).hoistableScripts, r = t.get(n), r || (r = {
				type: "script",
				instance: null,
				count: 0,
				state: null
			}, t.set(n, r)), r) : {
				type: "void",
				instance: null,
				count: 0,
				state: null
			};
			default: throw Error(i(444, e));
		}
	}
	function Pm(e) {
		return "href=\"" + ln(e) + "\"";
	}
	function Fm(e) {
		return "link[rel=\"stylesheet\"][" + e + "]";
	}
	function Im(e) {
		return T({}, e, {
			"data-precedence": e.precedence,
			precedence: null
		});
	}
	function Lm(e, t, n, r) {
		if (t = e.querySelector("link[rel=\"preload\"][as=\"style\"][" + t + "]")) {
			if (!0 !== t[Rt]) {
				r.loading = 1;
				return;
			}
		} else t = e.createElement("link"), t[Rt] = !0, t.onload = t.onerror = j.bind(null, t), np(t, "link", n), Wt(t), e.head.appendChild(t);
		r.preload = t, t.addEventListener("load", function() {
			return r.loading |= 1;
		}), t.addEventListener("error", function() {
			return r.loading |= 2;
		});
	}
	function Rm(e) {
		return "[src=\"" + ln(e) + "\"]";
	}
	function zm(e) {
		return "script[async]" + e;
	}
	function Bm(e, t, n) {
		if (t.count++, t.instance === null) switch (t.type) {
			case "style":
				var r = e.querySelector("style[data-href~=\"" + ln(n.href) + "\"]");
				if (r) return t.instance = r, Wt(r), r;
				var a = T({}, n, {
					"data-href": n.href,
					"data-precedence": n.precedence,
					href: null,
					precedence: null
				});
				return r = (e.ownerDocument || e).createElement("style"), Wt(r), np(r, "style", a), Vm(r, n.precedence, e), t.instance = r;
			case "stylesheet":
				a = Pm(n.href);
				var o = e.querySelector(Fm(a));
				if (o) return t.state.loading |= 4, t.instance = o, Wt(o), o;
				r = Im(n), (a = vm.get(a)) && Hm(r, a), o = (e.ownerDocument || e).createElement("link"), Wt(o);
				var s = o;
				return s._p = new Promise(function(e, t) {
					s.onload = e, s.onerror = t;
				}), np(o, "link", r), t.state.loading |= 4, Vm(o, n.precedence, e), t.instance = o;
			case "script": return o = Rm(n.src), (a = e.querySelector(zm(o))) ? (t.instance = a, Wt(a), a) : (r = n, (a = vm.get(o)) && (r = T({}, n), Um(r, a)), e = e.ownerDocument || e, a = e.createElement("script"), Wt(a), np(a, "link", r), e.head.appendChild(a), t.instance = a);
			case "void": return null;
			default: throw Error(i(443, t.type));
		}
		else t.type === "stylesheet" && !(t.state.loading & 4) && (r = t.instance, t.state.loading |= 4, Vm(r, n.precedence, e));
		return t.instance;
	}
	function Vm(e, t, n) {
		for (var r = n.querySelectorAll("link[rel=\"stylesheet\"][data-precedence],style[data-precedence]"), i = r.length ? r[r.length - 1] : null, a = i, o = 0; o < r.length; o++) {
			var s = r[o];
			if (s.dataset.precedence === t) a = s;
			else if (a !== i) break;
		}
		a ? a.parentNode.insertBefore(e, a.nextSibling) : (t = n.nodeType === 9 ? n.head : n, t.insertBefore(e, t.firstChild));
	}
	function Hm(e, t) {
		e.crossOrigin ?? (e.crossOrigin = t.crossOrigin), e.referrerPolicy ?? (e.referrerPolicy = t.referrerPolicy), e.title ?? (e.title = t.title);
	}
	function Um(e, t) {
		e.crossOrigin ?? (e.crossOrigin = t.crossOrigin), e.referrerPolicy ?? (e.referrerPolicy = t.referrerPolicy), e.integrity ?? (e.integrity = t.integrity);
	}
	var Wm = null;
	function Gm(e, t, n) {
		if (Wm === null) {
			var r = /* @__PURE__ */ new Map(), i = Wm = /* @__PURE__ */ new Map();
			i.set(n, r);
		} else i = Wm, r = i.get(n), r || (r = /* @__PURE__ */ new Map(), i.set(n, r));
		if (r.has(e)) return r;
		for (r.set(e, null), n = n.getElementsByTagName(e), i = 0; i < n.length; i++) {
			var a = n[i];
			if (!(a[Lt] || a[At] || e === "link" && a.getAttribute("rel") === "stylesheet") && a.namespaceURI !== "http://www.w3.org/2000/svg") {
				var o = a.getAttribute(t) || "";
				o = e + o;
				var s = r.get(o);
				s ? s.push(a) : r.set(o, [a]);
			}
		}
		return r;
	}
	function Km(e, t, n) {
		e = e.ownerDocument || e, e.head.insertBefore(n, t === "title" ? e.querySelector("head > title") : null);
	}
	function qm(e, t, n) {
		if (n === 1 || t.itemProp != null) return !1;
		switch (e) {
			case "meta":
			case "title": return !0;
			case "style":
				if (typeof t.precedence != "string" || typeof t.href != "string" || t.href === "") break;
				return !0;
			case "link":
				if (typeof t.rel != "string" || typeof t.href != "string" || t.href === "" || t.onLoad || t.onError) break;
				return t.rel !== "stylesheet" || (e = t.disabled, typeof t.precedence == "string" && e == null);
			case "script": if (t.async && typeof t.async != "function" && typeof t.async != "symbol" && !t.onLoad && !t.onError && t.src && typeof t.src == "string") return !0;
		}
		return !1;
	}
	function Jm(e, t) {
		return e === "img" && t.src != null && t.src !== "" && t.onLoad == null && t.loading !== "lazy";
	}
	function Ym(e) {
		return !(e.type === "stylesheet" && !(e.state.loading & 3));
	}
	function Xm(e) {
		return (e.width || 100) * (e.height || 100) * (typeof devicePixelRatio == "number" ? devicePixelRatio : 1) * .25;
	}
	function Zm(e, t) {
		typeof t.decode == "function" && (e.imgCount++, t.complete || (e.imgBytes += Xm(t), e.suspenseyImages.push(t)), e = rh.bind(e), t.decode().then(e, e));
	}
	function Qm(e, t, n, r) {
		if (n.type === "stylesheet" && (typeof r.media != "string" || !1 !== matchMedia(r.media).matches) && !(n.state.loading & 4)) {
			if (n.instance === null) {
				var i = Pm(r.href), a = t.querySelector(Fm(i));
				if (a) {
					t = a._p, typeof t == "object" && t && typeof t.then == "function" && (e.count++, e = nh.bind(e), t.then(e, e)), n.state.loading |= 4, n.instance = a, Wt(a);
					return;
				}
				a = t.ownerDocument || t, r = Im(r), (i = vm.get(i)) && Hm(r, i), a = a.createElement("link"), Wt(a);
				var o = a;
				o._p = new Promise(function(e, t) {
					o.onload = e, o.onerror = t;
				}), np(a, "link", r), n.instance = a;
			}
			e.stylesheets === null && (e.stylesheets = /* @__PURE__ */ new Map()), e.stylesheets.set(n, t), (t = n.state.preload) && !(n.state.loading & 3) && (e.count++, n = nh.bind(e), t.addEventListener("load", n), t.addEventListener("error", n));
		}
	}
	var $m = 0;
	function eh(e, t) {
		return e.stylesheets && e.count === 0 && ah(e, e.stylesheets), 0 < e.count || 0 < e.imgCount ? function(n) {
			var r = setTimeout(function() {
				if (e.stylesheets && ah(e, e.stylesheets), e.unsuspend) {
					var t = e.unsuspend;
					e.unsuspend = null, t();
				}
			}, 6e4 + t);
			0 < e.imgBytes && $m === 0 && ($m = 62500 * op());
			var i = setTimeout(function() {
				if (e.waitingForImages = !1, e.count === 0 && (e.stylesheets && ah(e, e.stylesheets), e.unsuspend)) {
					var t = e.unsuspend;
					e.unsuspend = null, t();
				}
			}, (e.imgBytes > $m ? 50 : 800) + t);
			return e.unsuspend = n, function() {
				e.unsuspend = null, clearTimeout(r), clearTimeout(i);
			};
		} : null;
	}
	function th(e) {
		if (e.count === 0 && (e.imgCount === 0 || !e.waitingForImages)) {
			if (e.stylesheets) ah(e, e.stylesheets);
			else if (e.unsuspend) {
				var t = e.unsuspend;
				e.unsuspend = null, t();
			}
		}
	}
	function nh() {
		this.count--, th(this);
	}
	function rh() {
		this.imgCount--, th(this);
	}
	var ih = null;
	function ah(e, t) {
		e.stylesheets = null, e.unsuspend !== null && (e.count++, ih = /* @__PURE__ */ new Map(), t.forEach(oh, e), ih = null, nh.call(e));
	}
	function oh(e, t) {
		if (!(t.state.loading & 4)) {
			var n = ih.get(e);
			if (n) var r = n.get(null);
			else {
				n = /* @__PURE__ */ new Map(), ih.set(e, n);
				for (var i = e.querySelectorAll("link[data-precedence],style[data-precedence]"), a = 0; a < i.length; a++) {
					var o = i[a];
					(o.nodeName === "LINK" || o.getAttribute("media") !== "not all") && (n.set(o.dataset.precedence, o), r = o);
				}
				r && n.set(null, r);
			}
			i = t.instance, o = i.getAttribute("data-precedence"), a = n.get(o) || r, a === r && n.set(null, i), n.set(o, i), this.count++, r = nh.bind(this), i.addEventListener("load", r), i.addEventListener("error", r), a ? a.parentNode.insertBefore(i, a.nextSibling) : (e = e.nodeType === 9 ? e.head : e, e.insertBefore(i, e.firstChild)), t.state.loading |= 4;
		}
	}
	var sh = {
		$$typeof: E,
		Provider: null,
		Consumer: null,
		_currentValue: Se,
		_currentValue2: Se,
		_threadCount: 0
	};
	function ch(e, t, n, r, i, a, o, s, c) {
		this.tag = 1, this.containerInfo = e, this.pingCache = this.current = this.pendingChildren = null, this.timeoutHandle = -1, this.callbackNode = this.next = this.pendingContext = this.context = this.cancelPendingCommit = null, this.callbackPriority = 0, this.expirationTimes = yt(-1), this.entangledLanes = this.shellSuspendCounter = this.errorRecoveryDisabledLanes = this.expiredLanes = this.warmLanes = this.pingedLanes = this.suspendedLanes = this.pendingLanes = 0, this.entanglements = yt(0), this.hiddenUpdates = yt(null), this.identifierPrefix = r, this.onUncaughtError = i, this.onCaughtError = a, this.onRecoverableError = o, this.pooledCache = null, this.pooledCacheLanes = 0, this.formState = c, this.transitionTypes = null, this.incompleteTransitions = /* @__PURE__ */ new Map();
	}
	function lh(e, t, n, r, i, a, o, s, c, l, u, d) {
		return e = new ch(e, t, n, o, c, l, u, d, s), t = 1, !0 === a && (t |= 24), a = Ni(3, null, null, t), e.current = a, a.stateNode = e, t = ja(), t.refCount++, e.pooledCache = t, t.refCount++, a.memoizedState = {
			element: r,
			isDehydrated: n,
			cache: t
		}, mo(a), e;
	}
	function uh(e) {
		return e ? e = ji : ji;
	}
	function dh(e, t, n, r, i, a) {
		i = uh(i), r.context === null ? r.context = i : r.pendingContext = i, r = go(t), r.payload = { element: n }, a = a === void 0 ? null : a, a !== null && (r.callback = a), n = _o(e, r, t), n !== null && (Pd(n, e, t), vo(n, e, t));
	}
	function fh(e, t) {
		if (e = e.memoizedState, e !== null && e.dehydrated !== null) {
			var n = e.retryLane;
			e.retryLane = n !== 0 && n < t ? n : t;
		}
	}
	function ph(e, t) {
		fh(e, t), (e = e.alternate) && fh(e, t);
	}
	function mh(e) {
		if (e.tag === 13 || e.tag === 31) {
			var t = Oi(e, 67108864);
			t !== null && Pd(t, e, 67108864), ph(e, 67108864);
		}
	}
	function hh(e) {
		if (e.tag === 13 || e.tag === 31) {
			var t = jd();
			t = Tt(t);
			var n = Oi(e, t);
			n !== null && Pd(n, e, t), ph(e, t);
		}
	}
	var gh = !0;
	function _h(e, t, n, r) {
		var i = k.T;
		k.T = null;
		var a = A.p;
		try {
			A.p = 2, yh(e, t, n, r);
		} finally {
			A.p = a, k.T = i;
		}
	}
	function vh(e, t, n, r) {
		var i = k.T;
		k.T = null;
		var a = A.p;
		try {
			A.p = 8, yh(e, t, n, r);
		} finally {
			A.p = a, k.T = i;
		}
	}
	function yh(e, t, n, r) {
		if (gh) {
			var i = bh(r);
			if (i === null) Kf(e, t, r, xh, n), Mh(e, r);
			else if (Ph(i, e, t, n, r)) r.stopPropagation();
			else if (Mh(e, r), t & 4 && -1 < jh.indexOf(e)) {
				for (; i !== null;) {
					var a = Vt(i);
					if (a !== null) switch (a.tag) {
						case 3:
							if (a = a.stateNode, a.current.memoizedState.isDehydrated) {
								var o = pt(a.pendingLanes);
								if (o !== 0) {
									var s = a;
									for (s.pendingLanes |= 2, s.entangledLanes |= 2; o;) {
										var c = 1 << 31 - ot(o);
										s.entanglements[1] |= c, o &= ~c;
									}
									Ef(a), !(q & 6) && (gd = Je() + 500, Df(0, !1));
								}
							}
							break;
						case 31:
						case 13: s = Oi(a, 2), s !== null && Pd(s, a, 2), zd(), ph(a, 2);
					}
					if (a = bh(r), a === null && Kf(e, t, r, xh, n), a === i) break;
					i = a;
				}
				i !== null && r.stopPropagation();
			} else Kf(e, t, r, null, n);
		}
	}
	function bh(e) {
		return e = Tn(e), Sh(e);
	}
	var xh = null;
	function Sh(e) {
		if (xh = null, e = Bt(e), e !== null) {
			var t = o(e);
			if (t === null) e = null;
			else {
				var n = t.tag;
				if (n === 13) {
					if (e = s(t), e !== null) return e;
					e = null;
				} else if (n === 31) {
					if (e = c(t), e !== null) return e;
					e = null;
				} else if (n === 3) {
					if (t.stateNode.current.memoizedState.isDehydrated) return t.tag === 3 ? t.stateNode.containerInfo : null;
					e = null;
				} else t !== e && (e = null);
			}
		}
		return xh = e, null;
	}
	function Ch(e) {
		switch (e) {
			case "beforetoggle":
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
			case "seeked":
			case "submit":
			case "toggle":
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
			case "fullscreenerror":
			case "focus":
			case "hashchange":
			case "popstate":
			case "select":
			case "selectstart": return 2;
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
			case "resize":
			case "scroll":
			case "touchmove":
			case "wheel":
			case "mouseenter":
			case "mouseleave":
			case "pointerenter":
			case "pointerleave": return 8;
			case "message": switch (Ye()) {
				case Xe: return 2;
				case Ze: return 8;
				case Qe:
				case $e: return 32;
				case et: return 268435456;
				default: return 32;
			}
			default: return 32;
		}
	}
	var wh = !1, Th = null, Eh = null, Dh = null, Oh = /* @__PURE__ */ new Map(), kh = /* @__PURE__ */ new Map(), Ah = [], jh = "mousedown mouseup touchcancel touchend touchstart auxclick dblclick pointercancel pointerdown pointerup dragend dragstart drop compositionend compositionstart keydown keypress keyup input textInput copy cut paste click change contextmenu reset".split(" ");
	function Mh(e, t) {
		switch (e) {
			case "focusin":
			case "focusout":
				Th = null;
				break;
			case "dragenter":
			case "dragleave":
				Eh = null;
				break;
			case "mouseover":
			case "mouseout":
				Dh = null;
				break;
			case "pointerover":
			case "pointerout":
				Oh.delete(t.pointerId);
				break;
			case "gotpointercapture":
			case "lostpointercapture": kh.delete(t.pointerId);
		}
	}
	function Nh(e, t, n, r, i, a) {
		return e === null || e.nativeEvent !== a ? (e = {
			blockedOn: t,
			domEventName: n,
			eventSystemFlags: r,
			nativeEvent: a,
			targetContainers: [i]
		}, t !== null && (t = Vt(t), t !== null && mh(t)), e) : (e.eventSystemFlags |= r, t = e.targetContainers, i !== null && t.indexOf(i) === -1 && t.push(i), e);
	}
	function Ph(e, t, n, r, i) {
		switch (t) {
			case "focusin": return Th = Nh(Th, e, t, n, r, i), !0;
			case "dragenter": return Eh = Nh(Eh, e, t, n, r, i), !0;
			case "mouseover": return Dh = Nh(Dh, e, t, n, r, i), !0;
			case "pointerover":
				var a = i.pointerId;
				return Oh.set(a, Nh(Oh.get(a) || null, e, t, n, r, i)), !0;
			case "gotpointercapture": return a = i.pointerId, kh.set(a, Nh(kh.get(a) || null, e, t, n, r, i)), !0;
		}
		return !1;
	}
	function Fh(e) {
		var t = Bt(e.target);
		if (t !== null) {
			var n = o(t);
			if (n !== null) {
				if (t = n.tag, t === 13) {
					if (t = s(n), t !== null) {
						e.blockedOn = t, Ot(e.priority, function() {
							hh(n);
						});
						return;
					}
				} else if (t === 31) {
					if (t = c(n), t !== null) {
						e.blockedOn = t, Ot(e.priority, function() {
							hh(n);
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
	function Ih(e) {
		if (e.blockedOn !== null) return !1;
		for (var t = e.targetContainers; 0 < t.length;) {
			var n = bh(e.nativeEvent);
			if (n === null) {
				n = e.nativeEvent;
				var r = new n.constructor(n.type, n);
				wn = r, n.target.dispatchEvent(r), wn = null;
			} else return t = Vt(n), t !== null && mh(t), e.blockedOn = n, !1;
			t.shift();
		}
		return !0;
	}
	function Lh(e, t, n) {
		Ih(e) && n.delete(t);
	}
	function Rh() {
		wh = !1, Th !== null && Ih(Th) && (Th = null), Eh !== null && Ih(Eh) && (Eh = null), Dh !== null && Ih(Dh) && (Dh = null), Oh.forEach(Lh), kh.forEach(Lh);
	}
	function zh(e, n) {
		e.blockedOn === n && (e.blockedOn = null, wh || (wh = !0, t.unstable_scheduleCallback(t.unstable_NormalPriority, Rh)));
	}
	var Bh = null;
	function Vh(e) {
		Bh !== e && (Bh = e, t.unstable_scheduleCallback(t.unstable_NormalPriority, function() {
			Bh === e && (Bh = null);
			for (var t = 0; t < e.length; t += 3) {
				var n = e[t], r = e[t + 1], i = e[t + 2];
				if (typeof r != "function") {
					if (Sh(r || n) === null) continue;
					break;
				}
				var a = Vt(n);
				a !== null && (e.splice(t, 3), t -= 3, $s(a, {
					pending: !0,
					data: i,
					method: n.method,
					action: r
				}, r, i));
			}
		}));
	}
	function Hh(e) {
		function t(t) {
			return zh(t, e);
		}
		Th !== null && zh(Th, e), Eh !== null && zh(Eh, e), Dh !== null && zh(Dh, e), Oh.forEach(t), kh.forEach(t);
		for (var n = 0; n < Ah.length; n++) {
			var r = Ah[n];
			r.blockedOn === e && (r.blockedOn = null);
		}
		for (; 0 < Ah.length && (n = Ah[0], n.blockedOn === null);) Fh(n), n.blockedOn === null && Ah.shift();
		if (n = (e.ownerDocument || e).$$reactFormReplay, n != null) for (r = 0; r < n.length; r += 3) {
			var i = n[r], a = n[r + 1], o = i[jt] || null;
			if (typeof a == "function") o || Vh(n);
			else if (o) {
				var s = null;
				if (a && a.hasAttribute("formAction")) {
					if (i = a, o = a[jt] || null) s = o.formAction;
					else if (Sh(i) !== null) continue;
				} else s = o.action;
				typeof s == "function" ? n[r + 1] = s : (n.splice(r, 3), r -= 3), Vh(n);
			}
		}
	}
	function Uh() {
		function e(e) {
			e.canIntercept && e.info === "react-transition" && e.intercept({
				handler: function() {
					return new Promise(function(e) {
						return i = e;
					});
				},
				focusReset: "manual",
				scroll: "manual"
			});
		}
		function t() {
			i !== null && (i(), i = null), r || setTimeout(n, 20);
		}
		function n() {
			if (!r && !navigation.transition) {
				var e = navigation.currentEntry;
				e && e.url != null && navigation.navigate(e.url, {
					state: e.getState(),
					info: "react-transition",
					history: "replace"
				});
			}
		}
		if (typeof navigation == "object") {
			var r = !1, i = null;
			return navigation.addEventListener("navigate", e), navigation.addEventListener("navigatesuccess", t), navigation.addEventListener("navigateerror", t), setTimeout(n, 100), function() {
				r = !0, navigation.removeEventListener("navigate", e), navigation.removeEventListener("navigatesuccess", t), navigation.removeEventListener("navigateerror", t), i !== null && (i(), i = null);
			};
		}
	}
	function Wh(e) {
		this._internalRoot = e;
	}
	Gh.prototype.render = Wh.prototype.render = function(e) {
		var t = this._internalRoot;
		if (t === null) throw Error(i(409));
		dh(t.current, jd(), e, t, null, null);
	}, Gh.prototype.unmount = Wh.prototype.unmount = function() {
		var e = this._internalRoot;
		if (e !== null) {
			this._internalRoot = null;
			var t = e.containerInfo;
			dh(e.current, 2, null, e, null, null), zd(), t[Mt] = null;
		}
	};
	function Gh(e) {
		this._internalRoot = e;
	}
	Gh.prototype.unstable_scheduleHydration = function(e) {
		if (e) {
			var t = Dt();
			e = {
				blockedOn: null,
				target: e,
				priority: t
			};
			for (var n = 0; n < Ah.length && t !== 0 && t < Ah[n].priority; n++);
			Ah.splice(n, 0, e), n === 0 && Fh(e);
		}
	};
	var Kh = n.version;
	if (Kh !== "19.3.1") throw Error(i(527, Kh, "19.3.1"));
	A.findDOMNode = function(e) {
		var t = e._reactInternals;
		if (t === void 0) throw typeof e.render == "function" ? Error(i(188)) : (e = Object.keys(e).join(","), Error(i(268, e)));
		return e = u(t), e = e === null ? null : f(e), e = e === null ? null : e.stateNode;
	};
	var qh = {
		bundleType: 0,
		version: "19.3.1",
		rendererPackageName: "react-dom",
		currentDispatcherRef: k,
		reconcilerVersion: "19.3.1"
	};
	if (typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ < "u") {
		var Jh = __REACT_DEVTOOLS_GLOBAL_HOOK__;
		if (!Jh.isDisabled && Jh.supportsFiber) try {
			rt = Jh.inject(qh), it = Jh;
		} catch {}
	}
	e.createRoot = function(e, t) {
		if (!a(e)) throw Error(i(299));
		var n = !1, r = "", o = xc, s = Sc, c = Cc;
		return t != null && (!0 === t.unstable_strictMode && (n = !0), t.identifierPrefix !== void 0 && (r = t.identifierPrefix), t.onUncaughtError !== void 0 && (o = t.onUncaughtError), t.onCaughtError !== void 0 && (s = t.onCaughtError), t.onRecoverableError !== void 0 && (c = t.onRecoverableError)), t = lh(e, 1, !1, null, null, n, r, null, o, s, c, Uh), e[Mt] = t.current, Wf(e), new Wh(t);
	};
})), _ = /* @__PURE__ */ s(((e, t) => {
	function n() {
		if (typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ < "u" && typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE == "function") try {
			__REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(n);
		} catch (e) {
			console.error(e);
		}
	}
	n(), t.exports = g();
})), v = /* @__PURE__ */ l(d(), 1), y = /* @__PURE__ */ l(d()), b = _(), x = (e) => (e.match(/\d+[xX]\d+|[A-Z]?[a-z]+|[A-Z]|\d+/g) ?? []).join("-").toLowerCase();
// node_modules/lucide-react/dist/esm/shared/src/utils/toLucideIconData.mjs
function S(e, t, n = []) {
	if (t == null) throw Error("[lucide]: iconNode is required when icon name is used");
	return {
		name: x(e),
		size: 24,
		node: t,
		...n.length > 0 ? { aliases: n } : {}
	};
}
// node_modules/lucide-react/dist/esm/shared/src/utils/toCamelCase.mjs
var ee = (e) => {
	let t = "", n = !1;
	for (let r of e) r === "-" || r === "_" || r <= " " ? n = t.length > 0 : (t.length === 0 ? t += r.toLowerCase() : t += n ? r.toUpperCase() : r, n = !1);
	return t;
}, C = (e) => {
	let t = ee(e);
	return t.charAt(0).toUpperCase() + t.slice(1);
}, w = (...e) => {
	let t = /* @__PURE__ */ new Set();
	for (let n of e) if (typeof n == "string") for (let e of n.split(/\s+/)) e && t.add(e);
	return [...t].join(" ");
}, te = {
	xmlns: "http://www.w3.org/2000/svg",
	width: 24,
	height: 24,
	viewBox: "0 0 24 24",
	fill: "none",
	stroke: "currentColor",
	"stroke-width": 2,
	"stroke-linecap": "round",
	"stroke-linejoin": "round"
};
// node_modules/lucide-react/dist/esm/shared/src/build/buildLucideIconNode.mjs
function T(e) {
	return e != null;
}
function ne(e, t = {}) {
	let n = t.attributeNames ?? {}, r = (e) => n[e] ?? e, i = e.size ?? e.width ?? te.width, a = e.size ?? e.height ?? te.height, o = e.aliases?.filter((e) => typeof e == "string" && e.trim() !== "").map((e) => `lucide-${e}`) ?? [], s = [...e.name ? [`lucide-${e.name}`] : [], ...o], c = t.className?.split(" ").filter(Boolean) ?? [], l = t.includeDefaultClasses === !1 ? w(...c) : w("lucide", ...s, ...c), u = t.strokeWidth ?? te["stroke-width"];
	if (t.absoluteStrokeWidth) {
		let n = Number(u) * Number(e.size ?? e.width ?? te.width) / Number(t.size ?? t.width ?? te.width);
		Number.isFinite(n) && (u = n);
	}
	return [
		"svg",
		{
			...Object.entries(te).reduce((e, [t, n]) => (e[r(t)] = n, e), {}),
			..."color" in t && t.color && { [r("stroke")]: t.color },
			..."size" in t && T(t.size) && {
				[r("width")]: t.size,
				[r("height")]: t.size
			},
			..."width" in t && T(t.width) && { [r("width")]: t.width },
			..."height" in t && T(t.height) && { [r("height")]: t.height },
			[r("stroke-width")]: u,
			...l && { [r("class")]: l },
			[r("viewBox")]: `0 0 ${i} ${a}`,
			...t.hasA11yProp === !1 ? { [r("aria-hidden")]: "true" } : {},
			..."attributes" in t && t.attributes
		},
		e.node.map((e) => {
			let [n, i, a] = e, o = t.nonScalingStroke ? {
				[r("vector-effect")]: "non-scaling-stroke",
				...i
			} : i;
			return a ? [
				n,
				o,
				a
			] : [n, o];
		})
	];
}
// node_modules/lucide-react/dist/esm/shared/src/build/buildLucideIconForReact.mjs
function re(e, t = {}) {
	return ne(e, {
		...t,
		attributeNames: {
			...t.attributeNames,
			class: "className",
			"stroke-width": "strokeWidth",
			"stroke-linecap": "strokeLinecap",
			"stroke-linejoin": "strokeLinejoin",
			"vector-effect": "vectorEffect"
		}
	});
}
// node_modules/lucide-react/dist/esm/shared/src/utils/hasA11yProp.mjs
var ie = (e) => {
	if (typeof e != "object" || !e) return !1;
	for (let t in e) if (Object.prototype.hasOwnProperty.call(e, t) && (t.startsWith("aria-") || t === "role" || t === "title") && e[t] != null) return !0;
	return !1;
}, ae = (0, v.createContext)({}), oe = () => (0, v.useContext)(ae), se = (0, v.forwardRef)(({ color: e, size: t, width: n, height: r, strokeWidth: i, absoluteStrokeWidth: a, nonScalingStroke: o, className: s = "", children: c, iconNode: l = [], icon: u = {
	node: l,
	aliases: [],
	size: 24
}, ...d }, f) => {
	let { size: p = 24, strokeWidth: m = 2, absoluteStrokeWidth: h = !1, nonScalingStroke: g = !1, color: _ = "currentColor", className: y = "" } = oe() ?? {}, b = ie(d), [x, S, ee = []] = re(u, {
		color: e ?? _,
		width: n ?? t ?? p,
		height: r ?? t ?? p,
		strokeWidth: i ?? m,
		absoluteStrokeWidth: a ?? h,
		nonScalingStroke: o ?? g,
		className: w(y, s),
		hasA11yProp: b,
		attributes: d
	});
	return (0, v.createElement)(x, {
		ref: f,
		...S
	}, [...ee.map(([e, t]) => (0, v.createElement)(e, t)), ...Array.isArray(c) ? c : [c]]);
});
// node_modules/lucide-react/dist/esm/createLucideIcon.mjs
function ce(e, t = [], n = []) {
	let r = typeof e == "string" ? S(e, t, n) : e, i = (0, v.forwardRef)(({ className: e, ...t }, n) => (0, v.createElement)(se, {
		ref: n,
		icon: r,
		className: e,
		...t
	}));
	return r.name && (i.displayName = C(r.name)), i;
}
// node_modules/lucide-react/dist/esm/icons/bell.mjs
var E = {
	name: "bell",
	size: 24,
	node: [["path", {
		d: "M10.268 21a2 2 0 0 0 3.464 0",
		key: "vwvbt9"
	}], ["path", {
		d: "M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326",
		key: "11g9vi"
	}]]
};
E.node;
var D = ce(E), le = {
	name: "bus",
	size: 24,
	node: [
		["path", {
			d: "M8 6v6",
			key: "18i7km"
		}],
		["path", {
			d: "M15 6v6",
			key: "1sg6z9"
		}],
		["path", {
			d: "M2 12h19.6",
			key: "de5uta"
		}],
		["path", {
			d: "M18 18h3s.5-1.7.8-2.8c.1-.4.2-.8.2-1.2s-.1-.8-.2-1.2l-1.4-5C20.1 6.8 19.1 6 18 6H4a2 2 0 0 0-2 2v10h3",
			key: "1utrpm"
		}],
		["circle", {
			cx: "7",
			cy: "18",
			r: "2",
			key: "19iecd"
		}],
		["path", {
			d: "M9 18h5",
			key: "lrx6i"
		}],
		["circle", {
			cx: "16",
			cy: "18",
			r: "2",
			key: "1v4tcr"
		}]
	]
};
le.node;
var ue = ce(le), de = {
	name: "chevron-right",
	size: 24,
	node: [["path", {
		d: "m9 18 6-6-6-6",
		key: "mthhwq"
	}]]
};
de.node;
var fe = ce(de), pe = {
	name: "database",
	size: 24,
	node: [
		["ellipse", {
			cx: "12",
			cy: "5",
			rx: "9",
			ry: "3",
			key: "msslwz"
		}],
		["path", {
			d: "M3 5v14a9 3 0 0 0 18 0V5",
			key: "aqi0yr"
		}],
		["path", {
			d: "M3 12a9 3 0 0 0 18 0",
			key: "115u2b"
		}]
	]
};
pe.node;
var me = ce(pe), he = {
	name: "layout-dashboard",
	size: 24,
	node: [
		["rect", {
			width: "7",
			height: "9",
			x: "3",
			y: "3",
			rx: "1",
			key: "10lvy0"
		}],
		["rect", {
			width: "7",
			height: "5",
			x: "14",
			y: "3",
			rx: "1",
			key: "16une8"
		}],
		["rect", {
			width: "7",
			height: "9",
			x: "14",
			y: "12",
			rx: "1",
			key: "1hutg5"
		}],
		["rect", {
			width: "7",
			height: "5",
			x: "3",
			y: "16",
			rx: "1",
			key: "ldoo1y"
		}]
	]
};
he.node;
var ge = ce(he), O = {
	name: "log-out",
	size: 24,
	node: [
		["path", {
			d: "m16 17 5-5-5-5",
			key: "1bji2h"
		}],
		["path", {
			d: "M21 12H9",
			key: "dn1m92"
		}],
		["path", {
			d: "M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4",
			key: "1uf3rs"
		}]
	]
};
O.node;
var _e = ce(O), ve = {
	name: "refresh-cw",
	size: 24,
	node: [
		["path", {
			d: "M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8",
			key: "v9h5vc"
		}],
		["path", {
			d: "M21 3v5h-5",
			key: "1q7to0"
		}],
		["path", {
			d: "M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16",
			key: "3uifl3"
		}],
		["path", {
			d: "M8 16H3v5",
			key: "1cv678"
		}]
	]
};
ve.node;
var ye = ce(ve), be = {
	name: "settings",
	size: 24,
	node: [["path", {
		d: "M9.671 4.136a2.34 2.34 0 0 1 4.659 0 2.34 2.34 0 0 0 3.319 1.915 2.34 2.34 0 0 1 2.33 4.033 2.34 2.34 0 0 0 0 3.831 2.34 2.34 0 0 1-2.33 4.033 2.34 2.34 0 0 0-3.319 1.915 2.34 2.34 0 0 1-4.659 0 2.34 2.34 0 0 0-3.32-1.915 2.34 2.34 0 0 1-2.33-4.033 2.34 2.34 0 0 0 0-3.831A2.34 2.34 0 0 1 6.35 6.051a2.34 2.34 0 0 0 3.319-1.915",
		key: "1i5ecw"
	}], ["circle", {
		cx: "12",
		cy: "12",
		r: "3",
		key: "1v7zrd"
	}]]
};
be.node;
var xe = ce(be), k = Object.defineProperty, A = (e, t) => k(e, "name", {
	value: t,
	configurable: !0
});
function Se(e, t) {
	if (typeof e == "function") return e(t);
	e != null && (e.current = t);
}
A(Se, "setRef");
function Ce(...e) {
	return (t) => {
		let n = !1, r = e.map((e) => {
			let r = Se(e, t);
			return !n && typeof r == "function" && (n = !0), r;
		});
		if (n) return () => {
			for (let t = 0; t < r.length; t++) {
				let n = r[t];
				typeof n == "function" ? n() : Se(e[t], null);
			}
		};
	};
}
A(Ce, "composeRefs");
function we(...e) {
	return v.useCallback(Ce(...e), e);
}
A(we, "useComposedRefs");
// node_modules/@radix-ui/utils/dist/type-checking.mjs
var Te = Object.defineProperty, Ee = (e, t) => Te(e, "name", {
	value: t,
	configurable: !0
});
function De(e) {
	return !(!e || {}.toString.call(e) !== "[object Function]");
}
Ee(De, "isFunction");
function Oe(e) {
	return typeof e == "object" && !!e && "then" in e;
}
Ee(Oe, "isPromiseLike");
// node_modules/@radix-ui/utils/dist/react.mjs
var ke = Object.defineProperty, Ae = (e, t) => ke(e, "name", {
	value: t,
	configurable: !0
}), je = v.use, Me = Symbol.for("react.lazy");
function Ne(e) {
	return typeof e == "object" && !!e && "$$typeof" in e && e.$$typeof === Me && "_payload" in e && Oe(e._payload);
}
Ae(Ne, "isLazyComponent");
function Pe(e) {
	let t = e;
	for (; Ne(t) && typeof je == "function";) t = je(t._payload);
	return t;
}
Ae(Pe, "useUnwrappedLazy");
// node_modules/@radix-ui/react-slot/dist/index.mjs
var Fe = Object.defineProperty, Ie = (e, t) => Fe(e, "name", {
	value: t,
	configurable: !0
}), Le = v.use;
// @__NO_SIDE_EFFECTS__
function Re(e) {
	let t = v.forwardRef((t, n) => {
		let { children: r, ...i } = t, a = null, o = !1, s = [];
		r = Pe(r), v.Children.forEach(r, (e) => {
			if (Ge(e)) {
				o = !0;
				let t = e, n = "child" in t.props ? t.props.child : t.props.children;
				for (; Ne(n) && typeof Le == "function";) n = Le(n._payload);
				a = He(t, n), s.push(a?.props?.children);
			} else s.push(e);
		}), a ? a = v.cloneElement(a, void 0, s) : !o && v.Children.count(r) === 1 && v.isValidElement(r) && (a = r);
		let c = a ? We(a) : void 0, l = we(n, c);
		if (!a) {
			if (r || r === 0) throw Error(o ? Je(e) : qe(e));
			return r;
		}
		let u = Ue(i, a.props ?? {});
		return a.type !== v.Fragment && (u.ref = n ? l : c), v.cloneElement(a, u);
	});
	return t.displayName = `${e}.Slot`, t;
}
Ie(Re, "createSlot");
var ze = /* @__PURE__ */ Re("Slot"), Be = Symbol.for("radix.slottable");
// @__NO_SIDE_EFFECTS__
function Ve(e) {
	let t = /* @__PURE__ */ Ie((e) => "child" in e ? e.children(e.child) : e.children, "Slottable");
	return t.displayName = `${e}.Slottable`, t.__radixId = Be, t;
}
Ie(Ve, "createSlottable");
var He = /* @__PURE__ */ Ie((e, t) => "child" in e.props ? v.isValidElement(t) ? v.cloneElement(t, void 0, e.props.children(t.props.children)) : null : v.isValidElement(t) ? t : null, "getSlottableElementFromSlottable");
function Ue(e, t) {
	let n = { ...t };
	for (let r in t) {
		let i = e[r], a = t[r];
		/^on[A-Z]/.test(r) ? i && a ? n[r] = (...e) => {
			let t = a(...e);
			return i(...e), t;
		} : i && (n[r] = i) : r === "style" ? n[r] = {
			...i,
			...a
		} : r === "className" ? n[r] = [i, a].filter(Boolean).join(" ") : r === "aria-describedby" && (n[r] = Ke(a, i));
	}
	return {
		...e,
		...n
	};
}
Ie(Ue, "mergeProps");
function We(e) {
	let t = Object.getOwnPropertyDescriptor(e.props, "ref")?.get, n = t && "isReactWarning" in t && t.isReactWarning;
	return n ? e.ref : (t = Object.getOwnPropertyDescriptor(e, "ref")?.get, (n = t && "isReactWarning" in t && t.isReactWarning) ? e.props.ref : e.props.ref || e.ref);
}
Ie(We, "getElementRef");
function Ge(e) {
	return v.isValidElement(e) && typeof e.type == "function" && "__radixId" in e.type && e.type.__radixId === Be;
}
Ie(Ge, "isSlottable");
function Ke(...e) {
	let t = /* @__PURE__ */ new Set();
	for (let n of e) if (typeof n == "string") for (let e of String(n).trim().split(/\s+/)) e && t.add(e);
	return t.size > 0 ? Array.from(t).join(" ") : void 0;
}
Ie(Ke, "concatAriaDescribedby");
var qe = /* @__PURE__ */ Ie((e) => `${e} failed to slot onto its children. Expected a single React element child or \`Slottable\`.`, "createSlotError"), Je = /* @__PURE__ */ Ie((e) => `${e} failed to slot onto its \`Slottable\`. Expected \`Slottable\` to receive a single React element child.`, "createSlottableError");
// node_modules/clsx/dist/clsx.mjs
function Ye(e) {
	var t, n, r = "";
	if (typeof e == "string" || typeof e == "number") r += e;
	else if (typeof e == "object") {
		if (Array.isArray(e)) {
			var i = e.length;
			for (t = 0; t < i; t++) e[t] && (n = Ye(e[t])) && (r && (r += " "), r += n);
		} else for (n in e) e[n] && (r && (r += " "), r += n);
	}
	return r;
}
function Xe() {
	for (var e, t, n = 0, r = "", i = arguments.length; n < i; n++) (e = arguments[n]) && (t = Ye(e)) && (r && (r += " "), r += t);
	return r;
}
// node_modules/class-variance-authority/dist/index.mjs
var Ze = (e) => typeof e == "boolean" ? `${e}` : e === 0 ? "0" : e, Qe = Xe, $e = (e, t) => (n) => {
	if (t?.variants == null) return Qe(e, n?.class, n?.className);
	let { variants: r, defaultVariants: i } = t, a = Object.keys(r).map((e) => {
		let t = n?.[e], a = i?.[e];
		if (t === null) return null;
		let o = Ze(t) || Ze(a);
		return r[e][o];
	}), o = n && Object.entries(n).reduce((e, t) => {
		let [n, r] = t;
		return r === void 0 || (e[n] = r), e;
	}, {});
	return Qe(e, a, t?.compoundVariants?.reduce((e, t) => {
		let { class: n, className: r, ...a } = t;
		return Object.entries(a).every((e) => {
			let [t, n] = e;
			return Array.isArray(n) ? n.includes({
				...i,
				...o
			}[t]) : {
				...i,
				...o
			}[t] === n;
		}) ? [
			...e,
			n,
			r
		] : e;
	}, []), n?.class, n?.className);
}, et = (e, t) => {
	let n = Array(e.length + t.length);
	for (let t = 0; t < e.length; t++) n[t] = e[t];
	for (let r = 0; r < t.length; r++) n[e.length + r] = t[r];
	return n;
}, tt = (e, t) => ({
	classGroupId: e,
	validator: t
}), nt = (e = /* @__PURE__ */ new Map(), t = null, n) => ({
	nextPart: e,
	validators: t,
	classGroupId: n
}), rt = "-", it = [], at = "arbitrary..", ot = (e) => {
	let t = lt(e), { conflictingClassGroups: n, conflictingClassGroupModifiers: r } = e;
	return {
		getClassGroupId: (e) => {
			if (e.startsWith("[") && e.endsWith("]")) return ct(e);
			let n = e.split(rt);
			return st(n, +(n[0] === "" && n.length > 1), t);
		},
		getConflictingClassGroupIds: (e, t) => {
			if (t) {
				let t = r[e], i = n[e];
				return t ? i ? et(i, t) : t : i || it;
			}
			return n[e] || it;
		}
	};
}, st = (e, t, n) => {
	if (e.length - t === 0) return n.classGroupId;
	let r = e[t], i = n.nextPart.get(r);
	if (i) {
		let n = st(e, t + 1, i);
		if (n) return n;
	}
	let a = n.validators;
	if (a === null) return;
	let o = t === 0 ? e.join(rt) : e.slice(t).join(rt), s = a.length;
	for (let e = 0; e < s; e++) {
		let t = a[e];
		if (t.validator(o)) return t.classGroupId;
	}
}, ct = (e) => e.slice(1, -1).indexOf(":") === -1 ? void 0 : (() => {
	let t = e.slice(1, -1), n = t.indexOf(":"), r = t.slice(0, n);
	return r ? at + r : void 0;
})(), lt = (e) => {
	let { theme: t, classGroups: n } = e;
	return ut(n, t);
}, ut = (e, t) => {
	let n = nt();
	for (let r in e) dt(e[r], n, r, t);
	return n;
}, dt = (e, t, n, r) => {
	let i = e.length;
	for (let a = 0; a < i; a++) ft(e[a], t, n, r);
}, ft = (e, t, n, r) => {
	typeof e == "string" ? pt(e, t, n) : typeof e == "function" ? mt(e, t, n, r) : ht(e, t, n, r);
}, pt = (e, t, n) => {
	let r = e === "" ? t : gt(t, e);
	r.classGroupId = n;
}, mt = (e, t, n, r) => {
	_t(e) ? dt(e(r), t, n, r) : (t.validators === null && (t.validators = []), t.validators.push(tt(n, e)));
}, ht = (e, t, n, r) => {
	let i = Object.entries(e), a = i.length;
	for (let e = 0; e < a; e++) {
		let [a, o] = i[e];
		dt(o, gt(t, a), n, r);
	}
}, gt = (e, t) => {
	let n = e, r = t.split(rt), i = r.length;
	for (let e = 0; e < i; e++) {
		let t = r[e], i = n.nextPart.get(t);
		i || (i = nt(), n.nextPart.set(t, i)), n = i;
	}
	return n;
}, _t = (e) => "isThemeGetter" in e && e.isThemeGetter === !0, vt = (e) => {
	if (e < 1) return {
		get: () => void 0,
		set: () => {}
	};
	let t = 0, n = Object.create(null), r = Object.create(null), i = (i, a) => {
		n[i] = a, t++, t > e && (t = 0, r = n, n = Object.create(null));
	};
	return {
		get(e) {
			let t = n[e];
			if (t !== void 0) return t;
			if ((t = r[e]) !== void 0) return i(e, t), t;
		},
		set(e, t) {
			e in n ? n[e] = t : i(e, t);
		}
	};
}, yt = "!", bt = ":", xt = [], St = (e, t, n, r, i) => ({
	modifiers: e,
	hasImportantModifier: t,
	baseClassName: n,
	maybePostfixModifierPosition: r,
	isExternal: i
}), Ct = (e) => {
	let { prefix: t, experimentalParseClassName: n } = e, r = (e) => {
		let t = [], n = 0, r = 0, i = 0, a, o = e.length;
		for (let s = 0; s < o; s++) {
			let c = e[s];
			if (n === 0 && r === 0) {
				if (c === bt) {
					t.push(e.slice(i, s)), i = s + 1;
					continue;
				}
				if (c === "/") {
					a = s;
					continue;
				}
			}
			if (c === "[") n++;
			else if (c === "]") n--;
			else if (c === "(") r++;
			else if (c === ")") r--;
			else if (c === "\\") s++;
			else if (c === "\"" || c === "'") for (; ++s < o;) {
				let t = e[s];
				if (t === "\\") s++;
				else if (t === c) break;
			}
		}
		let s = t.length === 0 ? e : e.slice(i), c = s, l = !1;
		s.endsWith(yt) ? (c = s.slice(0, -1), l = !0) : s.startsWith(yt) && (c = s.slice(1), l = !0);
		let u = l && s.startsWith(yt) ? 1 : 0, d = a && a > i ? a - i - u : void 0;
		return St(t, l, c, d);
	};
	if (t) {
		let e = t + bt, n = r;
		r = (t) => t.startsWith(e) ? n(t.slice(e.length)) : St(xt, !1, t, void 0, !0);
	}
	if (n) {
		let e = r;
		r = (t) => n({
			className: t,
			parseClassName: e
		});
	}
	return r;
}, wt = (e) => {
	let t = /* @__PURE__ */ new Map();
	return e.orderSensitiveModifiers.forEach((e, n) => {
		t.set(e, 1e6 + n);
	}), (e) => {
		let n = [], r = [];
		for (let i = 0; i < e.length; i++) {
			let a = e[i], o = a[0] === "[", s = t.has(a);
			o || s ? (r.length > 0 && (r.sort(), n.push(...r), r = []), n.push(a)) : r.push(a);
		}
		return r.length > 0 && (r.sort(), n.push(...r)), n;
	};
}, Tt = (e) => ({
	cache: vt(e.cacheSize),
	parseClassName: Ct(e),
	sortModifiers: wt(e),
	postfixLookupClassGroupIds: Et(e),
	...ot(e)
}), Et = (e) => {
	let t = Object.create(null), n = e.postfixLookupClassGroups;
	if (n) for (let e = 0; e < n.length; e++) t[n[e]] = !0;
	return t;
}, Dt = /\s+/, Ot = (e, t) => {
	let { parseClassName: n, getClassGroupId: r, getConflictingClassGroupIds: i, sortModifiers: a, postfixLookupClassGroupIds: o } = t, s = [], c = e.trim().split(Dt), l = "";
	for (let e = c.length - 1; e >= 0; --e) {
		let t = c[e], { isExternal: u, modifiers: d, hasImportantModifier: f, baseClassName: p, maybePostfixModifierPosition: m } = n(t);
		if (u) {
			l = t + (l.length > 0 ? " " + l : l);
			continue;
		}
		let h = !!m, g;
		if (h) {
			g = r(p.substring(0, m));
			let e = g && o[g] ? r(p) : void 0;
			e && e !== g && (g = e, h = !1);
		} else g = r(p);
		if (!g) {
			if (!h || (g = r(p), !g)) {
				l = t + (l.length > 0 ? " " + l : l);
				continue;
			}
			h = !1;
		}
		let _ = d.length === 0 ? "" : d.length === 1 ? d[0] : a(d).join(":"), v = f ? _ + yt : _, y = v + g;
		if (s.indexOf(y) > -1) continue;
		s.push(y);
		let b = i(g, h);
		for (let e = 0; e < b.length; ++e) {
			let t = b[e];
			s.push(v + t);
		}
		l = t + (l.length > 0 ? " " + l : l);
	}
	return l;
}, kt = (...e) => {
	let t = 0, n, r, i = "";
	for (; t < e.length;) (n = e[t++]) && (r = At(n)) && (i && (i += " "), i += r);
	return i;
}, At = (e) => {
	if (typeof e == "string") return e;
	let t, n = "";
	for (let r = 0; r < e.length; r++) e[r] && (t = At(e[r])) && (n && (n += " "), n += t);
	return n;
}, jt = (e, ...t) => {
	let n, r, i, a, o = (o) => (n = Tt(t.reduce((e, t) => t(e), e())), r = n.cache.get, i = n.cache.set, a = s, s(o)), s = (e) => {
		let t = r(e);
		if (t) return t;
		let a = Ot(e, n);
		return i(e, a), a;
	};
	return a = o, (...e) => a(kt(...e));
}, Mt = [], Nt = (e) => {
	let t = (t) => t[e] || Mt;
	return t.isThemeGetter = !0, t.themeKey = e, t;
}, Pt = /^\[(?:(\w[\w-]*):)?(.+)\]$/i, Ft = /^\((?:(\w[\w-]*):)?(.+)\)$/i, It = /^\d+(?:\.\d+)?\/\d+(?:\.\d+)?$/, Lt = /^(\d+(\.\d+)?)?(xs|sm|md|lg|xl)$/, Rt = /\d+(%|px|r?em|[sdl]?v([hwib]|min|max)|pt|pc|in|cm|mm|Q|cap|ch|ex|r?lh|cq(w|h|i|b|min|max))|\b(calc|min|max|clamp)\(.+\)|^--spacing\(.+\)|^0$/, zt = /^[+-]?(?:\d*\.)?\d+(?:[eE][+-]?\d+)?(?:r?ic|r(?:cap|ch|ex))$/, Bt = /^(rgba?|hsla?|hwb|(ok)?(lab|lch)|color-mix|color|light-dark|contrast-color|device-cmyk|--alpha)\(.+\)$/i, Vt = /^(?:_*[+-]?(?:\d|\.\d)|[\w-]+\(|_*(?:inherit|initial|revert(?:-layer)?|unset)_*$)/i, Ht = /^(inset_)?-?((\d+)?\.?(\d+)[a-z]+|0)_-?((\d+)?\.?(\d+)[a-z]+|0)/, Ut = /^(url|image|image-set|cross-fade|element|(repeating-)?(linear|radial|conic)-gradient)\(.+\)$/, Wt = (e) => It.test(e), j = (e) => !!e && !Number.isNaN(Number(e)), Gt = (e) => !!e && Number.isInteger(Number(e)), Kt = (e) => e.endsWith("%") && j(e.slice(0, -1)), qt = (e) => Lt.test(e), Jt = () => !0, Yt = (e) => (Rt.test(e) || zt.test(e)) && !Bt.test(e), Xt = (e) => Vt.test(e) && !Bt.test(e), Zt = () => !1, Qt = (e) => Ht.test(e), M = (e) => Ut.test(e), $t = (e) => !N(e) && !P(e), en = (e) => e.startsWith("@container") && (e[10] === "/" && e[11] !== void 0 || e[11] === "s" && e[16] !== void 0 && e.startsWith("-size/", 10) || e[11] === "n" && e[18] !== void 0 && e.startsWith("-normal/", 10)), tn = (e) => yn(e, Cn, Zt), N = (e) => Pt.test(e), nn = (e) => yn(e, wn, Yt), rn = (e) => yn(e, Tn, Xt), an = (e) => yn(e, En, j), on = (e) => yn(e, On, Jt), sn = (e) => yn(e, Dn, Zt), cn = (e) => yn(e, xn, Zt), ln = (e) => yn(e, Sn, M), un = (e) => yn(e, kn, Qt), P = (e) => Ft.test(e), dn = (e) => bn(e, wn), fn = (e) => bn(e, Tn, !0), pn = (e) => bn(e, Dn), mn = (e) => bn(e, xn), hn = (e) => bn(e, Cn), gn = (e) => bn(e, Sn), _n = (e) => bn(e, kn, !0), vn = (e) => bn(e, On, !0), yn = (e, t, n) => {
	let r = Pt.exec(e);
	return r ? r[1] ? t(r[1]) : n(r[2]) : !1;
}, bn = (e, t, n = !1) => {
	let r = Ft.exec(e);
	return r ? r[1] ? t(r[1]) : n : !1;
}, xn = (e) => e === "position" || e === "percentage", Sn = (e) => e === "image" || e === "url", Cn = (e) => e === "length" || e === "size" || e === "bg-size", wn = (e) => e === "length", Tn = (e) => e !== "color", En = (e) => e === "number", Dn = (e) => e === "family-name", On = (e) => e === "number" || e === "weight", kn = (e) => e === "shadow", An = /*#__PURE__*/ jt(() => {
	let e = Nt("color"), t = Nt("font"), n = Nt("text"), r = Nt("font-weight"), i = Nt("tracking"), a = Nt("leading"), o = Nt("breakpoint"), s = Nt("container"), c = Nt("spacing"), l = Nt("radius"), u = Nt("shadow"), d = Nt("inset-shadow"), f = Nt("text-shadow"), p = Nt("drop-shadow"), m = Nt("blur"), h = Nt("perspective"), g = Nt("aspect"), _ = Nt("ease"), v = Nt("animate"), y = () => [
		"auto",
		"avoid",
		"all",
		"avoid-page",
		"page",
		"left",
		"right",
		"column"
	], b = () => [
		"center",
		"top",
		"bottom",
		"left",
		"right",
		"top-left",
		"left-top",
		"top-right",
		"right-top",
		"bottom-right",
		"right-bottom",
		"bottom-left",
		"left-bottom"
	], x = () => [
		...b(),
		P,
		N
	], S = () => [
		"auto",
		"hidden",
		"clip",
		"visible",
		"scroll"
	], ee = () => [
		"auto",
		"contain",
		"none"
	], C = () => [
		P,
		N,
		c
	], w = () => [
		Wt,
		"full",
		"auto",
		...C()
	], te = () => [
		Gt,
		"none",
		"subgrid",
		P,
		N
	], T = () => [
		"auto",
		{ span: [
			"full",
			Gt,
			P,
			N
		] },
		Gt,
		P,
		N
	], ne = () => [
		Gt,
		"auto",
		P,
		N
	], re = () => [
		"auto",
		"min",
		"max",
		"fr",
		j,
		P,
		N
	], ie = () => [
		"start",
		"end",
		"center",
		"between",
		"around",
		"evenly",
		"stretch",
		"baseline",
		"center-safe",
		"end-safe"
	], ae = () => [
		"start",
		"end",
		"center",
		"stretch",
		"center-safe",
		"end-safe"
	], oe = () => ["auto", ...C()], se = () => [
		Wt,
		"auto",
		"full",
		"dvw",
		"dvh",
		"lvw",
		"lvh",
		"svw",
		"svh",
		"min",
		"max",
		"fit",
		...C()
	], ce = () => [
		s,
		Wt,
		"screen",
		"full",
		"dvw",
		"lvw",
		"svw",
		"min",
		"max",
		"fit",
		...C()
	], E = () => [
		Wt,
		"screen",
		"full",
		"lh",
		"dvh",
		"lvh",
		"svh",
		"min",
		"max",
		"fit",
		...C()
	], D = () => [
		e,
		P,
		N
	], le = () => [
		...b(),
		mn,
		cn,
		{ position: [P, N] }
	], ue = () => ["no-repeat", { repeat: [
		"",
		"x",
		"y",
		"space",
		"round"
	] }], de = () => [
		"auto",
		"cover",
		"contain",
		hn,
		tn,
		{ size: [P, N] }
	], fe = () => [
		Kt,
		dn,
		nn
	], pe = () => [
		"",
		"none",
		"full",
		l,
		P,
		N
	], me = () => [
		"",
		j,
		dn,
		nn
	], he = () => [
		"solid",
		"dashed",
		"dotted",
		"double"
	], ge = () => [
		"normal",
		"multiply",
		"screen",
		"overlay",
		"darken",
		"lighten",
		"color-dodge",
		"color-burn",
		"hard-light",
		"soft-light",
		"difference",
		"exclusion",
		"hue",
		"saturation",
		"color",
		"luminosity"
	], O = () => [
		j,
		Kt,
		fn,
		rn
	], _e = () => [
		"",
		"none",
		m,
		P,
		N
	], ve = () => [
		"none",
		j,
		P,
		N
	], ye = () => [
		"none",
		j,
		P,
		N
	], be = () => [
		j,
		P,
		N
	], xe = () => [
		Wt,
		"full",
		...C()
	];
	return {
		cacheSize: 500,
		theme: {
			animate: [
				"spin",
				"ping",
				"pulse",
				"bounce"
			],
			aspect: ["video"],
			blur: [qt],
			breakpoint: [qt],
			color: [Jt],
			container: [qt],
			"drop-shadow": [qt],
			ease: [
				"in",
				"out",
				"in-out"
			],
			font: [$t],
			"font-weight": [
				"thin",
				"extralight",
				"light",
				"normal",
				"medium",
				"semibold",
				"bold",
				"extrabold",
				"black"
			],
			"inset-shadow": [qt],
			leading: [
				"none",
				"tight",
				"snug",
				"normal",
				"relaxed",
				"loose"
			],
			perspective: [
				"dramatic",
				"near",
				"normal",
				"midrange",
				"distant",
				"none"
			],
			radius: [qt],
			shadow: [qt],
			spacing: ["px", j],
			text: [qt],
			"text-shadow": [qt],
			tracking: [
				"tighter",
				"tight",
				"normal",
				"wide",
				"wider",
				"widest"
			]
		},
		classGroups: {
			aspect: [{ aspect: [
				"auto",
				"square",
				Wt,
				N,
				P,
				g
			] }],
			container: ["container"],
			"container-type": [{ "@container": [
				"",
				"normal",
				"size",
				P,
				N
			] }],
			"container-named": [en],
			columns: [{ columns: [
				j,
				"auto",
				N,
				P,
				s
			] }],
			"break-after": [{ "break-after": y() }],
			"break-before": [{ "break-before": y() }],
			"break-inside": [{ "break-inside": [
				"auto",
				"avoid",
				"avoid-page",
				"avoid-column"
			] }],
			"box-decoration": [{ "box-decoration": ["slice", "clone"] }],
			box: [{ box: ["border", "content"] }],
			display: [
				"block",
				"inline-block",
				"inline",
				"flex",
				"inline-flex",
				"table",
				"inline-table",
				"table-caption",
				"table-cell",
				"table-column",
				"table-column-group",
				"table-footer-group",
				"table-header-group",
				"table-row-group",
				"table-row",
				"flow-root",
				"grid",
				"inline-grid",
				"contents",
				"list-item",
				"hidden"
			],
			sr: ["sr-only"],
			"not-sr": ["not-sr-only"],
			float: [{ float: [
				"right",
				"left",
				"none",
				"start",
				"end"
			] }],
			clear: [{ clear: [
				"left",
				"right",
				"both",
				"none",
				"start",
				"end"
			] }],
			isolation: ["isolate", "isolation-auto"],
			contain: [{ contain: [
				"none",
				"content",
				"strict",
				P,
				N
			] }],
			"contain-size": [{ contain: ["size", "inline-size"] }],
			"contain-layout": ["contain-layout"],
			"contain-paint": ["contain-paint"],
			"contain-style": ["contain-style"],
			"object-fit": [{ object: [
				"contain",
				"cover",
				"fill",
				"none",
				"scale-down"
			] }],
			"object-position": [{ object: x() }],
			overflow: [{ overflow: S() }],
			"overflow-x": [{ "overflow-x": S() }],
			"overflow-y": [{ "overflow-y": S() }],
			overscroll: [{ overscroll: ee() }],
			"overscroll-x": [{ "overscroll-x": ee() }],
			"overscroll-y": [{ "overscroll-y": ee() }],
			position: [
				"static",
				"fixed",
				"absolute",
				"relative",
				"sticky"
			],
			inset: [{ inset: w() }],
			"inset-x": [{ "inset-x": w() }],
			"inset-y": [{ "inset-y": w() }],
			start: [{
				"inset-s": w(),
				start: w()
			}],
			end: [{
				"inset-e": w(),
				end: w()
			}],
			"inset-bs": [{ "inset-bs": w() }],
			"inset-be": [{ "inset-be": w() }],
			top: [{ top: w() }],
			right: [{ right: w() }],
			bottom: [{ bottom: w() }],
			left: [{ left: w() }],
			visibility: [
				"visible",
				"invisible",
				"collapse"
			],
			z: [{ z: [
				Gt,
				"auto",
				P,
				N
			] }],
			basis: [{ basis: [
				Wt,
				"full",
				"auto",
				s,
				...C()
			] }],
			"flex-direction": [{ flex: [
				"row",
				"row-reverse",
				"col",
				"col-reverse"
			] }],
			"flex-wrap": [{ flex: [
				"nowrap",
				"wrap",
				"wrap-reverse"
			] }],
			flex: [{ flex: [
				j,
				Wt,
				"auto",
				"initial",
				"none",
				P,
				N
			] }],
			grow: [{ grow: [
				"",
				j,
				P,
				N
			] }],
			shrink: [{ shrink: [
				"",
				j,
				P,
				N
			] }],
			order: [{ order: [
				Gt,
				"first",
				"last",
				"none",
				P,
				N
			] }],
			"grid-cols": [{ "grid-cols": te() }],
			"col-start-end": [{ col: T() }],
			"col-start": [{ "col-start": ne() }],
			"col-end": [{ "col-end": ne() }],
			"grid-rows": [{ "grid-rows": te() }],
			"row-start-end": [{ row: T() }],
			"row-start": [{ "row-start": ne() }],
			"row-end": [{ "row-end": ne() }],
			"grid-flow": [{ "grid-flow": [
				"row",
				"col",
				"dense",
				"row-dense",
				"col-dense"
			] }],
			"auto-cols": [{ "auto-cols": re() }],
			"auto-rows": [{ "auto-rows": re() }],
			gap: [{ gap: C() }],
			"gap-x": [{ "gap-x": C() }],
			"gap-y": [{ "gap-y": C() }],
			"justify-content": [{ justify: [...ie(), "normal"] }],
			"justify-items": [{ "justify-items": [...ae(), "normal"] }],
			"justify-self": [{ "justify-self": ["auto", ...ae()] }],
			"align-content": [{ content: ["normal", ...ie()] }],
			"align-items": [{ items: [...ae(), { baseline: ["", "last"] }] }],
			"align-self": [{ self: [
				"auto",
				...ae(),
				{ baseline: ["", "last"] }
			] }],
			"place-content": [{ "place-content": ie() }],
			"place-items": [{ "place-items": [...ae(), "baseline"] }],
			"place-self": [{ "place-self": ["auto", ...ae()] }],
			p: [{ p: C() }],
			px: [{ px: C() }],
			py: [{ py: C() }],
			ps: [{ ps: C() }],
			pe: [{ pe: C() }],
			pbs: [{ pbs: C() }],
			pbe: [{ pbe: C() }],
			pt: [{ pt: C() }],
			pr: [{ pr: C() }],
			pb: [{ pb: C() }],
			pl: [{ pl: C() }],
			m: [{ m: oe() }],
			mx: [{ mx: oe() }],
			my: [{ my: oe() }],
			ms: [{ ms: oe() }],
			me: [{ me: oe() }],
			mbs: [{ mbs: oe() }],
			mbe: [{ mbe: oe() }],
			mt: [{ mt: oe() }],
			mr: [{ mr: oe() }],
			mb: [{ mb: oe() }],
			ml: [{ ml: oe() }],
			"space-x": [{ "space-x": C() }],
			"space-x-reverse": ["space-x-reverse"],
			"space-y": [{ "space-y": C() }],
			"space-y-reverse": ["space-y-reverse"],
			size: [{ size: se() }],
			"inline-size": [{ inline: ["auto", ...ce()] }],
			"min-inline-size": [{ "min-inline": ["auto", ...ce()] }],
			"max-inline-size": [{ "max-inline": ["none", ...ce()] }],
			"block-size": [{ block: ["auto", ...E()] }],
			"min-block-size": [{ "min-block": ["auto", ...E()] }],
			"max-block-size": [{ "max-block": ["none", ...E()] }],
			w: [{ w: [
				s,
				"screen",
				...se()
			] }],
			"min-w": [{ "min-w": [
				s,
				"screen",
				"none",
				...se()
			] }],
			"max-w": [{ "max-w": [
				s,
				"screen",
				"none",
				"prose",
				{ screen: [o] },
				...se()
			] }],
			h: [{ h: [
				"screen",
				"lh",
				...se()
			] }],
			"min-h": [{ "min-h": [
				"screen",
				"lh",
				"none",
				...se()
			] }],
			"max-h": [{ "max-h": [
				"screen",
				"lh",
				"none",
				...se()
			] }],
			"font-size": [{ text: [
				"base",
				n,
				dn,
				nn
			] }],
			"font-smoothing": ["antialiased", "subpixel-antialiased"],
			"font-style": ["italic", "not-italic"],
			"font-weight": [{ font: [
				r,
				vn,
				on
			] }],
			"font-stretch": [{ "font-stretch": [
				"ultra-condensed",
				"extra-condensed",
				"condensed",
				"semi-condensed",
				"normal",
				"semi-expanded",
				"expanded",
				"extra-expanded",
				"ultra-expanded",
				Kt,
				P,
				N
			] }],
			"font-family": [{ font: [
				pn,
				sn,
				t
			] }],
			"font-features": [{ "font-features": [P, N] }],
			"fvn-normal": ["normal-nums"],
			"fvn-ordinal": ["ordinal"],
			"fvn-slashed-zero": ["slashed-zero"],
			"fvn-figure": ["lining-nums", "oldstyle-nums"],
			"fvn-spacing": ["proportional-nums", "tabular-nums"],
			"fvn-fraction": ["diagonal-fractions", "stacked-fractions"],
			tracking: [{ tracking: [
				i,
				P,
				N
			] }],
			"line-clamp": [{ "line-clamp": [
				j,
				"none",
				P,
				N
			] }],
			leading: [{ leading: [
				"none",
				a,
				...C()
			] }],
			"list-image": [{ "list-image": [
				"none",
				P,
				N
			] }],
			"list-style-position": [{ list: ["inside", "outside"] }],
			"list-style-type": [{ list: [
				"disc",
				"decimal",
				"none",
				P,
				N
			] }],
			"text-alignment": [{ text: [
				"left",
				"center",
				"right",
				"justify",
				"start",
				"end"
			] }],
			"placeholder-color": [{ placeholder: D() }],
			"text-color": [{ text: D() }],
			"text-decoration": [
				"underline",
				"overline",
				"line-through",
				"no-underline"
			],
			"text-decoration-style": [{ decoration: [...he(), "wavy"] }],
			"text-decoration-thickness": [{ decoration: [
				j,
				"from-font",
				"auto",
				dn,
				mn,
				nn
			] }],
			"text-decoration-color": [{ decoration: D() }],
			"underline-offset": [{ "underline-offset": [
				j,
				"auto",
				P,
				N
			] }],
			"text-transform": [
				"uppercase",
				"lowercase",
				"capitalize",
				"normal-case"
			],
			"text-overflow": ["text-ellipsis", "text-clip"],
			truncate: ["truncate"],
			"text-wrap": [{ text: [
				"wrap",
				"nowrap",
				"balance",
				"pretty"
			] }],
			indent: [{ indent: C() }],
			"tab-size": [{ tab: [
				Gt,
				P,
				N
			] }],
			"vertical-align": [{ align: [
				"baseline",
				"top",
				"middle",
				"bottom",
				"text-top",
				"text-bottom",
				"sub",
				"super",
				P,
				N
			] }],
			whitespace: [{ whitespace: [
				"normal",
				"nowrap",
				"pre",
				"pre-line",
				"pre-wrap",
				"break-spaces"
			] }],
			break: [{ break: [
				"normal",
				"words",
				"all",
				"keep"
			] }],
			wrap: [{ wrap: [
				"break-word",
				"anywhere",
				"normal"
			] }],
			hyphens: [{ hyphens: [
				"none",
				"manual",
				"auto"
			] }],
			content: [{ content: [
				"none",
				P,
				N
			] }],
			"bg-attachment": [{ bg: [
				"fixed",
				"local",
				"scroll"
			] }],
			"bg-clip": [{ "bg-clip": [
				"border",
				"padding",
				"content",
				"text"
			] }],
			"bg-origin": [{ "bg-origin": [
				"border",
				"padding",
				"content"
			] }],
			"bg-position": [{ bg: le() }],
			"bg-repeat": [{ bg: ue() }],
			"bg-size": [{ bg: de() }],
			"bg-image": [{ bg: [
				"none",
				{
					linear: [
						{ to: [
							"t",
							"tr",
							"r",
							"br",
							"b",
							"bl",
							"l",
							"tl"
						] },
						Gt,
						P,
						N
					],
					radial: [
						"",
						P,
						N
					],
					conic: [
						"",
						Gt,
						P,
						N
					]
				},
				gn,
				ln
			] }],
			"bg-color": [{ bg: D() }],
			"gradient-from-pos": [{ from: fe() }],
			"gradient-via-pos": [{ via: fe() }],
			"gradient-to-pos": [{ to: fe() }],
			"gradient-from": [{ from: D() }],
			"gradient-via": [{ via: D() }],
			"gradient-to": [{ to: D() }],
			rounded: [{ rounded: pe() }],
			"rounded-s": [{ "rounded-s": pe() }],
			"rounded-e": [{ "rounded-e": pe() }],
			"rounded-t": [{ "rounded-t": pe() }],
			"rounded-r": [{ "rounded-r": pe() }],
			"rounded-b": [{ "rounded-b": pe() }],
			"rounded-l": [{ "rounded-l": pe() }],
			"rounded-ss": [{ "rounded-ss": pe() }],
			"rounded-se": [{ "rounded-se": pe() }],
			"rounded-ee": [{ "rounded-ee": pe() }],
			"rounded-es": [{ "rounded-es": pe() }],
			"rounded-tl": [{ "rounded-tl": pe() }],
			"rounded-tr": [{ "rounded-tr": pe() }],
			"rounded-br": [{ "rounded-br": pe() }],
			"rounded-bl": [{ "rounded-bl": pe() }],
			"border-w": [{ border: me() }],
			"border-w-x": [{ "border-x": me() }],
			"border-w-y": [{ "border-y": me() }],
			"border-w-s": [{ "border-s": me() }],
			"border-w-e": [{ "border-e": me() }],
			"border-w-bs": [{ "border-bs": me() }],
			"border-w-be": [{ "border-be": me() }],
			"border-w-t": [{ "border-t": me() }],
			"border-w-r": [{ "border-r": me() }],
			"border-w-b": [{ "border-b": me() }],
			"border-w-l": [{ "border-l": me() }],
			"divide-x": [{ "divide-x": me() }],
			"divide-x-reverse": ["divide-x-reverse"],
			"divide-y": [{ "divide-y": me() }],
			"divide-y-reverse": ["divide-y-reverse"],
			"border-style": [{ border: [
				...he(),
				"hidden",
				"none"
			] }],
			"divide-style": [{ divide: [
				...he(),
				"hidden",
				"none"
			] }],
			"border-color": [{ border: D() }],
			"border-color-x": [{ "border-x": D() }],
			"border-color-y": [{ "border-y": D() }],
			"border-color-s": [{ "border-s": D() }],
			"border-color-e": [{ "border-e": D() }],
			"border-color-bs": [{ "border-bs": D() }],
			"border-color-be": [{ "border-be": D() }],
			"border-color-t": [{ "border-t": D() }],
			"border-color-r": [{ "border-r": D() }],
			"border-color-b": [{ "border-b": D() }],
			"border-color-l": [{ "border-l": D() }],
			"divide-color": [{ divide: D() }],
			"outline-style": [{ outline: [
				...he(),
				"none",
				"hidden"
			] }],
			"outline-offset": [{ "outline-offset": [
				j,
				P,
				N
			] }],
			"outline-w": [{ outline: [
				"",
				j,
				dn,
				nn
			] }],
			"outline-color": [{ outline: D() }],
			shadow: [{ shadow: [
				"",
				"inner",
				"none",
				u,
				_n,
				un
			] }],
			"shadow-color": [{ shadow: D() }],
			"inset-shadow": [{ "inset-shadow": [
				"none",
				d,
				_n,
				un
			] }],
			"inset-shadow-color": [{ "inset-shadow": D() }],
			"ring-w": [{ ring: me() }],
			"ring-w-inset": ["ring-inset"],
			"ring-color": [{ ring: D() }],
			"ring-offset-w": [{ "ring-offset": [j, nn] }],
			"ring-offset-color": [{ "ring-offset": D() }],
			"inset-ring-w": [{ "inset-ring": me() }],
			"inset-ring-color": [{ "inset-ring": D() }],
			"text-shadow": [{ "text-shadow": [
				"none",
				f,
				_n,
				un
			] }],
			"text-shadow-color": [{ "text-shadow": D() }],
			opacity: [{ opacity: [
				j,
				P,
				N
			] }],
			"mix-blend": [{ "mix-blend": [
				...ge(),
				"plus-darker",
				"plus-lighter"
			] }],
			"bg-blend": [{ "bg-blend": ge() }],
			"mask-clip": [{ "mask-clip": [
				"border",
				"padding",
				"content",
				"fill",
				"stroke",
				"view"
			] }, "mask-no-clip"],
			"mask-composite": [{ mask: [
				"add",
				"subtract",
				"intersect",
				"exclude"
			] }],
			"mask-image-linear-pos": [{ "mask-linear": [
				j,
				P,
				N
			] }],
			"mask-image-linear-from-pos": [{ "mask-linear-from": O() }],
			"mask-image-linear-to-pos": [{ "mask-linear-to": O() }],
			"mask-image-linear-from-color": [{ "mask-linear-from": D() }],
			"mask-image-linear-to-color": [{ "mask-linear-to": D() }],
			"mask-image-t-from-pos": [{ "mask-t-from": O() }],
			"mask-image-t-to-pos": [{ "mask-t-to": O() }],
			"mask-image-t-from-color": [{ "mask-t-from": D() }],
			"mask-image-t-to-color": [{ "mask-t-to": D() }],
			"mask-image-r-from-pos": [{ "mask-r-from": O() }],
			"mask-image-r-to-pos": [{ "mask-r-to": O() }],
			"mask-image-r-from-color": [{ "mask-r-from": D() }],
			"mask-image-r-to-color": [{ "mask-r-to": D() }],
			"mask-image-b-from-pos": [{ "mask-b-from": O() }],
			"mask-image-b-to-pos": [{ "mask-b-to": O() }],
			"mask-image-b-from-color": [{ "mask-b-from": D() }],
			"mask-image-b-to-color": [{ "mask-b-to": D() }],
			"mask-image-l-from-pos": [{ "mask-l-from": O() }],
			"mask-image-l-to-pos": [{ "mask-l-to": O() }],
			"mask-image-l-from-color": [{ "mask-l-from": D() }],
			"mask-image-l-to-color": [{ "mask-l-to": D() }],
			"mask-image-x-from-pos": [{ "mask-x-from": O() }],
			"mask-image-x-to-pos": [{ "mask-x-to": O() }],
			"mask-image-x-from-color": [{ "mask-x-from": D() }],
			"mask-image-x-to-color": [{ "mask-x-to": D() }],
			"mask-image-y-from-pos": [{ "mask-y-from": O() }],
			"mask-image-y-to-pos": [{ "mask-y-to": O() }],
			"mask-image-y-from-color": [{ "mask-y-from": D() }],
			"mask-image-y-to-color": [{ "mask-y-to": D() }],
			"mask-image-radial": [{ "mask-radial": [P, N] }],
			"mask-image-radial-from-pos": [{ "mask-radial-from": O() }],
			"mask-image-radial-to-pos": [{ "mask-radial-to": O() }],
			"mask-image-radial-from-color": [{ "mask-radial-from": D() }],
			"mask-image-radial-to-color": [{ "mask-radial-to": D() }],
			"mask-image-radial-shape": [{ mask: ["circle", "ellipse"] }],
			"mask-image-radial-size": [{ "mask-radial": [{
				closest: ["side", "corner"],
				farthest: ["side", "corner"]
			}] }],
			"mask-image-radial-pos": [{ "mask-radial-at": x() }],
			"mask-image-conic-pos": [{ "mask-conic": [
				j,
				P,
				N
			] }],
			"mask-image-conic-from-pos": [{ "mask-conic-from": O() }],
			"mask-image-conic-to-pos": [{ "mask-conic-to": O() }],
			"mask-image-conic-from-color": [{ "mask-conic-from": D() }],
			"mask-image-conic-to-color": [{ "mask-conic-to": D() }],
			"mask-mode": [{ mask: [
				"alpha",
				"luminance",
				"match"
			] }],
			"mask-origin": [{ "mask-origin": [
				"border",
				"padding",
				"content",
				"fill",
				"stroke",
				"view"
			] }],
			"mask-position": [{ mask: le() }],
			"mask-repeat": [{ mask: ue() }],
			"mask-size": [{ mask: de() }],
			"mask-type": [{ "mask-type": ["alpha", "luminance"] }],
			"mask-image": [{ mask: [
				"none",
				P,
				N
			] }],
			filter: [{ filter: [
				"",
				"none",
				P,
				N
			] }],
			blur: [{ blur: _e() }],
			brightness: [{ brightness: [
				j,
				P,
				N
			] }],
			contrast: [{ contrast: [
				j,
				P,
				N
			] }],
			"drop-shadow": [{ "drop-shadow": [
				"",
				"none",
				p,
				_n,
				un
			] }],
			"drop-shadow-color": [{ "drop-shadow": D() }],
			grayscale: [{ grayscale: [
				"",
				j,
				P,
				N
			] }],
			"hue-rotate": [{ "hue-rotate": [
				j,
				P,
				N
			] }],
			invert: [{ invert: [
				"",
				j,
				P,
				N
			] }],
			saturate: [{ saturate: [
				j,
				P,
				N
			] }],
			sepia: [{ sepia: [
				"",
				j,
				P,
				N
			] }],
			"backdrop-filter": [{ "backdrop-filter": [
				"",
				"none",
				P,
				N
			] }],
			"backdrop-blur": [{ "backdrop-blur": _e() }],
			"backdrop-brightness": [{ "backdrop-brightness": [
				j,
				P,
				N
			] }],
			"backdrop-contrast": [{ "backdrop-contrast": [
				j,
				P,
				N
			] }],
			"backdrop-grayscale": [{ "backdrop-grayscale": [
				"",
				j,
				P,
				N
			] }],
			"backdrop-hue-rotate": [{ "backdrop-hue-rotate": [
				j,
				P,
				N
			] }],
			"backdrop-invert": [{ "backdrop-invert": [
				"",
				j,
				P,
				N
			] }],
			"backdrop-opacity": [{ "backdrop-opacity": [
				j,
				P,
				N
			] }],
			"backdrop-saturate": [{ "backdrop-saturate": [
				j,
				P,
				N
			] }],
			"backdrop-sepia": [{ "backdrop-sepia": [
				"",
				j,
				P,
				N
			] }],
			"border-collapse": [{ border: ["collapse", "separate"] }],
			"border-spacing": [{ "border-spacing": C() }],
			"border-spacing-x": [{ "border-spacing-x": C() }],
			"border-spacing-y": [{ "border-spacing-y": C() }],
			"table-layout": [{ table: ["auto", "fixed"] }],
			caption: [{ caption: ["top", "bottom"] }],
			transition: [{ transition: [
				"",
				"all",
				"colors",
				"opacity",
				"shadow",
				"transform",
				"none",
				P,
				N
			] }],
			"transition-behavior": [{ transition: ["normal", "discrete"] }],
			duration: [{ duration: [
				j,
				"initial",
				P,
				N
			] }],
			ease: [{ ease: [
				"linear",
				"initial",
				_,
				P,
				N
			] }],
			delay: [{ delay: [
				j,
				P,
				N
			] }],
			animate: [{ animate: [
				"none",
				v,
				P,
				N
			] }],
			backface: [{ backface: ["hidden", "visible"] }],
			perspective: [{ perspective: [
				h,
				P,
				N
			] }],
			"perspective-origin": [{ "perspective-origin": x() }],
			rotate: [{ rotate: ve() }],
			"rotate-x": [{ "rotate-x": ve() }],
			"rotate-y": [{ "rotate-y": ve() }],
			"rotate-z": [{ "rotate-z": ve() }],
			scale: [{ scale: ye() }],
			"scale-x": [{ "scale-x": ye() }],
			"scale-y": [{ "scale-y": ye() }],
			"scale-z": [{ "scale-z": ye() }],
			"scale-3d": ["scale-3d"],
			skew: [{ skew: be() }],
			"skew-x": [{ "skew-x": be() }],
			"skew-y": [{ "skew-y": be() }],
			transform: [{ transform: [
				P,
				N,
				"",
				"none",
				"gpu",
				"cpu"
			] }],
			"transform-origin": [{ origin: x() }],
			"transform-style": [{ transform: ["3d", "flat"] }],
			"transform-box": [{ transform: [
				"content",
				"border",
				"fill",
				"stroke",
				"view"
			] }],
			translate: [{ translate: xe() }],
			"translate-x": [{ "translate-x": xe() }],
			"translate-y": [{ "translate-y": xe() }],
			"translate-z": [{ "translate-z": xe() }],
			"translate-none": ["translate-none"],
			"translate-3d": ["translate-3d"],
			zoom: [{ zoom: [
				Gt,
				P,
				N
			] }],
			accent: [{ accent: D() }],
			appearance: [{ appearance: ["none", "auto"] }],
			"caret-color": [{ caret: D() }],
			"color-scheme": [{ scheme: [
				"normal",
				"dark",
				"light",
				"light-dark",
				"only-dark",
				"only-light"
			] }],
			cursor: [{ cursor: [
				"auto",
				"default",
				"pointer",
				"wait",
				"text",
				"move",
				"help",
				"not-allowed",
				"none",
				"context-menu",
				"progress",
				"cell",
				"crosshair",
				"vertical-text",
				"alias",
				"copy",
				"no-drop",
				"grab",
				"grabbing",
				"all-scroll",
				"col-resize",
				"row-resize",
				"n-resize",
				"e-resize",
				"s-resize",
				"w-resize",
				"ne-resize",
				"nw-resize",
				"se-resize",
				"sw-resize",
				"ew-resize",
				"ns-resize",
				"nesw-resize",
				"nwse-resize",
				"zoom-in",
				"zoom-out",
				P,
				N
			] }],
			"field-sizing": [{ "field-sizing": ["fixed", "content"] }],
			"pointer-events": [{ "pointer-events": ["auto", "none"] }],
			resize: [{ resize: [
				"none",
				"",
				"y",
				"x"
			] }],
			"scroll-behavior": [{ scroll: ["auto", "smooth"] }],
			"scrollbar-thumb-color": [{ "scrollbar-thumb": D() }],
			"scrollbar-track-color": [{ "scrollbar-track": D() }],
			"scrollbar-gutter": [{ "scrollbar-gutter": [
				"auto",
				"stable",
				"both"
			] }],
			"scrollbar-w": [{ scrollbar: [
				"auto",
				"thin",
				"none"
			] }],
			"scroll-m": [{ "scroll-m": C() }],
			"scroll-mx": [{ "scroll-mx": C() }],
			"scroll-my": [{ "scroll-my": C() }],
			"scroll-ms": [{ "scroll-ms": C() }],
			"scroll-me": [{ "scroll-me": C() }],
			"scroll-mbs": [{ "scroll-mbs": C() }],
			"scroll-mbe": [{ "scroll-mbe": C() }],
			"scroll-mt": [{ "scroll-mt": C() }],
			"scroll-mr": [{ "scroll-mr": C() }],
			"scroll-mb": [{ "scroll-mb": C() }],
			"scroll-ml": [{ "scroll-ml": C() }],
			"scroll-p": [{ "scroll-p": C() }],
			"scroll-px": [{ "scroll-px": C() }],
			"scroll-py": [{ "scroll-py": C() }],
			"scroll-ps": [{ "scroll-ps": C() }],
			"scroll-pe": [{ "scroll-pe": C() }],
			"scroll-pbs": [{ "scroll-pbs": C() }],
			"scroll-pbe": [{ "scroll-pbe": C() }],
			"scroll-pt": [{ "scroll-pt": C() }],
			"scroll-pr": [{ "scroll-pr": C() }],
			"scroll-pb": [{ "scroll-pb": C() }],
			"scroll-pl": [{ "scroll-pl": C() }],
			"snap-align": [{ snap: [
				"start",
				"end",
				"center",
				"align-none"
			] }],
			"snap-stop": [{ snap: ["normal", "always"] }],
			"snap-type": [{ snap: [
				"none",
				"x",
				"y",
				"both"
			] }],
			"snap-strictness": [{ snap: ["mandatory", "proximity"] }],
			touch: [{ touch: [
				"auto",
				"none",
				"manipulation"
			] }],
			"touch-x": [{ "touch-pan": [
				"x",
				"left",
				"right"
			] }],
			"touch-y": [{ "touch-pan": [
				"y",
				"up",
				"down"
			] }],
			"touch-pz": ["touch-pinch-zoom"],
			select: [{ select: [
				"none",
				"text",
				"all",
				"auto"
			] }],
			"will-change": [{ "will-change": [
				"auto",
				"scroll",
				"contents",
				"transform",
				P,
				N
			] }],
			fill: [{ fill: ["none", ...D()] }],
			"stroke-w": [{ stroke: [
				j,
				dn,
				nn,
				an
			] }],
			stroke: [{ stroke: ["none", ...D()] }],
			"forced-color-adjust": [{ "forced-color-adjust": ["auto", "none"] }]
		},
		conflictingClassGroups: {
			"container-named": ["container-type"],
			overflow: ["overflow-x", "overflow-y"],
			overscroll: ["overscroll-x", "overscroll-y"],
			inset: [
				"inset-x",
				"inset-y",
				"inset-bs",
				"inset-be",
				"start",
				"end",
				"top",
				"right",
				"bottom",
				"left"
			],
			"inset-x": [
				"start",
				"end",
				"right",
				"left"
			],
			"inset-y": [
				"inset-bs",
				"inset-be",
				"top",
				"bottom"
			],
			flex: [
				"basis",
				"grow",
				"shrink"
			],
			gap: ["gap-x", "gap-y"],
			"place-content": ["align-content", "justify-content"],
			"place-items": ["align-items", "justify-items"],
			"place-self": ["align-self", "justify-self"],
			p: [
				"px",
				"py",
				"ps",
				"pe",
				"pbs",
				"pbe",
				"pt",
				"pr",
				"pb",
				"pl"
			],
			px: [
				"ps",
				"pe",
				"pr",
				"pl"
			],
			py: [
				"pbs",
				"pbe",
				"pt",
				"pb"
			],
			m: [
				"mx",
				"my",
				"ms",
				"me",
				"mbs",
				"mbe",
				"mt",
				"mr",
				"mb",
				"ml"
			],
			mx: [
				"ms",
				"me",
				"mr",
				"ml"
			],
			my: [
				"mbs",
				"mbe",
				"mt",
				"mb"
			],
			size: ["w", "h"],
			"font-size": ["leading"],
			"fvn-normal": [
				"fvn-ordinal",
				"fvn-slashed-zero",
				"fvn-figure",
				"fvn-spacing",
				"fvn-fraction"
			],
			"fvn-ordinal": ["fvn-normal"],
			"fvn-slashed-zero": ["fvn-normal"],
			"fvn-figure": ["fvn-normal"],
			"fvn-spacing": ["fvn-normal"],
			"fvn-fraction": ["fvn-normal"],
			"line-clamp": ["display", "overflow"],
			truncate: [
				"text-overflow",
				"overflow",
				"overflow-x",
				"overflow-y",
				"whitespace"
			],
			sr: /* @__PURE__ */ "not-sr.position.size.w.h.p.px.py.ps.pe.pbs.pbe.pt.pr.pb.pl.m.mx.my.ms.me.mbs.mbe.mt.mr.mb.ml.overflow.overflow-x.overflow-y.whitespace".split("."),
			"not-sr": ["sr"],
			rounded: [
				"rounded-s",
				"rounded-e",
				"rounded-t",
				"rounded-r",
				"rounded-b",
				"rounded-l",
				"rounded-ss",
				"rounded-se",
				"rounded-ee",
				"rounded-es",
				"rounded-tl",
				"rounded-tr",
				"rounded-br",
				"rounded-bl"
			],
			"rounded-s": ["rounded-ss", "rounded-es"],
			"rounded-e": ["rounded-se", "rounded-ee"],
			"rounded-t": ["rounded-tl", "rounded-tr"],
			"rounded-r": ["rounded-tr", "rounded-br"],
			"rounded-b": ["rounded-br", "rounded-bl"],
			"rounded-l": ["rounded-tl", "rounded-bl"],
			"border-spacing": ["border-spacing-x", "border-spacing-y"],
			"border-w": [
				"border-w-x",
				"border-w-y",
				"border-w-s",
				"border-w-e",
				"border-w-bs",
				"border-w-be",
				"border-w-t",
				"border-w-r",
				"border-w-b",
				"border-w-l"
			],
			"border-w-x": [
				"border-w-s",
				"border-w-e",
				"border-w-r",
				"border-w-l"
			],
			"border-w-y": [
				"border-w-bs",
				"border-w-be",
				"border-w-t",
				"border-w-b"
			],
			"border-color": [
				"border-color-x",
				"border-color-y",
				"border-color-s",
				"border-color-e",
				"border-color-bs",
				"border-color-be",
				"border-color-t",
				"border-color-r",
				"border-color-b",
				"border-color-l"
			],
			"border-color-x": [
				"border-color-s",
				"border-color-e",
				"border-color-r",
				"border-color-l"
			],
			"border-color-y": [
				"border-color-bs",
				"border-color-be",
				"border-color-t",
				"border-color-b"
			],
			"mask-image-x-from-pos": ["mask-image-r-from-pos", "mask-image-l-from-pos"],
			"mask-image-x-to-pos": ["mask-image-r-to-pos", "mask-image-l-to-pos"],
			"mask-image-x-from-color": ["mask-image-r-from-color", "mask-image-l-from-color"],
			"mask-image-x-to-color": ["mask-image-r-to-color", "mask-image-l-to-color"],
			"mask-image-y-from-pos": ["mask-image-t-from-pos", "mask-image-b-from-pos"],
			"mask-image-y-to-pos": ["mask-image-t-to-pos", "mask-image-b-to-pos"],
			"mask-image-y-from-color": ["mask-image-t-from-color", "mask-image-b-from-color"],
			"mask-image-y-to-color": ["mask-image-t-to-color", "mask-image-b-to-color"],
			translate: [
				"translate-x",
				"translate-y",
				"translate-none"
			],
			"translate-none": [
				"translate",
				"translate-x",
				"translate-y",
				"translate-z",
				"translate-3d"
			],
			"translate-x": ["translate-none"],
			"translate-y": ["translate-none"],
			"translate-z": ["translate-none"],
			"translate-3d": ["translate-none"],
			"scroll-m": [
				"scroll-mx",
				"scroll-my",
				"scroll-ms",
				"scroll-me",
				"scroll-mbs",
				"scroll-mbe",
				"scroll-mt",
				"scroll-mr",
				"scroll-mb",
				"scroll-ml"
			],
			"scroll-mx": [
				"scroll-ms",
				"scroll-me",
				"scroll-mr",
				"scroll-ml"
			],
			"scroll-my": [
				"scroll-mbs",
				"scroll-mbe",
				"scroll-mt",
				"scroll-mb"
			],
			"scroll-p": [
				"scroll-px",
				"scroll-py",
				"scroll-ps",
				"scroll-pe",
				"scroll-pbs",
				"scroll-pbe",
				"scroll-pt",
				"scroll-pr",
				"scroll-pb",
				"scroll-pl"
			],
			"scroll-px": [
				"scroll-ps",
				"scroll-pe",
				"scroll-pr",
				"scroll-pl"
			],
			"scroll-py": [
				"scroll-pbs",
				"scroll-pbe",
				"scroll-pt",
				"scroll-pb"
			],
			contain: [
				"contain-size",
				"contain-layout",
				"contain-paint",
				"contain-style"
			],
			"contain-size": ["contain"],
			"contain-layout": ["contain"],
			"contain-paint": ["contain"],
			"contain-style": ["contain"],
			touch: [
				"touch-x",
				"touch-y",
				"touch-pz"
			],
			"touch-x": ["touch"],
			"touch-y": ["touch"],
			"touch-pz": ["touch"]
		},
		conflictingClassGroupModifiers: { "font-size": ["leading"] },
		postfixLookupClassGroups: ["container-type"],
		orderSensitiveModifiers: [
			"*",
			"**",
			"after",
			"backdrop",
			"before",
			"details-content",
			"file",
			"first-letter",
			"first-line",
			"marker",
			"placeholder",
			"selection"
		]
	};
});
// src/lib/utils.js
function F(...e) {
	return An(Xe(e));
}
// node_modules/react/cjs/react-jsx-runtime.production.js
var jn = /* @__PURE__ */ s(((e) => {
	var t = Symbol.for("react.transitional.element");
	function n(e, n, r) {
		var i = null;
		if (r !== void 0 && (i = "" + r), n.key !== void 0 && (i = "" + n.key), "key" in n) for (var a in r = {}, n) a !== "key" && (r[a] = n[a]);
		else r = n;
		return n = r.ref, {
			$$typeof: t,
			type: e,
			key: i,
			ref: n === void 0 ? null : n,
			props: r
		};
	}
	e.Fragment = Symbol.for("react.fragment"), e.jsx = n, e.jsxs = n;
})), I = (/* @__PURE__ */ s(((e, t) => {
	t.exports = jn();
})))(), Mn = $e("inline-flex cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50", {
	variants: {
		variant: {
			default: "bg-primary text-primary-foreground shadow-xs hover:bg-primary/90",
			secondary: "border bg-secondary text-secondary-foreground shadow-xs hover:bg-secondary/80",
			outline: "border bg-background shadow-xs hover:bg-accent hover:text-accent-foreground",
			ghost: "hover:bg-accent hover:text-accent-foreground",
			destructive: "bg-destructive text-destructive-foreground shadow-xs hover:bg-destructive/90",
			link: "text-primary underline-offset-4 hover:underline"
		},
		size: {
			default: "h-10 px-4 py-2 [&_svg]:size-4 [&_svg]:shrink-0",
			sm: "h-8 rounded-md px-3 text-xs [&_svg]:size-4 [&_svg]:shrink-0",
			lg: "h-11 rounded-md px-8 [&_svg]:size-4 [&_svg]:shrink-0",
			icon: "size-9 [&_svg]:size-4 [&_svg]:shrink-0"
		}
	},
	defaultVariants: {
		variant: "default",
		size: "default"
	}
}), Nn = y.forwardRef(({ className: e, variant: t, size: n, asChild: r = !1, ...i }, a) => {
	let o = F(Mn({
		variant: t,
		size: n,
		className: e
	}));
	return r ? /* @__PURE__ */ (0, I.jsx)(ze, {
		ref: a,
		className: o || void 0,
		...i
	}) : /* @__PURE__ */ (0, I.jsx)("button", {
		ref: a,
		"data-slot": "button",
		className: o || void 0,
		...i
	});
});
Nn.displayName = "Button";
// src/components/ui/input.jsx
var L = y.forwardRef(({ className: e, type: t, ...n }, r) => {
	let i = F("flex h-10 w-full min-w-0 rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground shadow-xs transition-colors placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50 file:border-0 file:bg-transparent file:text-sm file:font-medium", e);
	return /* @__PURE__ */ (0, I.jsx)("input", {
		ref: r,
		type: t,
		className: i || void 0,
		...n
	});
});
L.displayName = "Input";
// src/components/ui/label.jsx
var Pn = y.forwardRef(({ className: e, ...t }, n) => /* @__PURE__ */ (0, I.jsx)("label", {
	ref: n,
	className: F("block text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70", e),
	...t
}));
Pn.displayName = "Label";
// src/components/ui/badge.jsx
var Fn = $e("inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors", {
	variants: { variant: {
		default: "border-transparent bg-primary text-primary-foreground",
		secondary: "border-transparent bg-secondary text-secondary-foreground",
		outline: "bg-background text-foreground",
		soft: "bg-secondary/70 text-muted-foreground",
		"soft-attenzione": "border-transparent bg-att-sfondo text-att",
		neutro: "border-border bg-secondary text-muted-foreground",
		"neutro-attenzione": "border-att-bordo bg-att-sfondo text-att",
		"neutro-urgente": "border-err-bordo bg-err-sfondo text-err",
		ok: "border-ok-bordo bg-ok-sfondo text-ok",
		attenzione: "border-transparent bg-att-sfondo text-att",
		urgente: "border-transparent bg-err-sfondo text-err"
	} },
	defaultVariants: { variant: "default" }
});
function In({ className: e, variant: t, ...n }) {
	return /* @__PURE__ */ (0, I.jsx)("span", {
		className: F(Fn({ variant: t }), e),
		...n
	});
}
// node_modules/framer-motion/dist/es/utils/use-constant.mjs
function Ln(e) {
	let t = (0, v.useRef)(null);
	return t.current === null && (t.current = e()), t.current;
}
// node_modules/motion-utils/dist/es/clamp.mjs
var Rn, zn = o((() => {
	Rn = (e, t, n) => n > t ? t : n < e ? e : n;
})), Bn, Vn, Hn = o((() => {
	Bn = /* @__NO_SIDE_EFFECTS__ */ (e) => e * 1e3, Vn = /* @__NO_SIDE_EFFECTS__ */ (e) => e / 1e3;
})), Un = o((() => {
	zn(), Hn();
})), Wn, Gn = o((() => {
	Wn = (e, t, n = 10) => {
		let r = "", i = Math.max(Math.round(t / n), 2);
		for (let t = 0; t < i; t++) r += Math.round(e(t / (i - 1)) * 1e4) / 1e4 + ", ";
		return `linear(${r.substring(0, r.length - 2)})`;
	};
}));
// node_modules/motion-dom/dist/es/animation/generators/utils/calc-duration.mjs
function Kn(e, t = 50, n = qn, r) {
	let i = 0, a = e.next(i);
	for (r?.push(a.value); !a.done && i < n;) i += t, a = e.next(i), r?.push(a.value);
	return i >= n ? 1e400 : i;
}
var qn, Jn = o((() => {
	qn = 2e4;
}));
// node_modules/motion-dom/dist/es/animation/generators/utils/create-generator-easing.mjs
function Yn(e, t = 100, n) {
	let { keyframes: r, velocity: i } = e, a = r && r[r.length - 1] - r[0], o = n({
		...e,
		velocity: i && a ? i * t / a : i,
		keyframes: [0, t]
	}), s = Math.min(Kn(o), qn);
	return {
		type: "keyframes",
		ease: (e) => o.next(s * e).value / t,
		duration: Vn(s)
	};
}
var Xn = o((() => {
	Un(), Jn();
}));
// node_modules/motion-dom/dist/es/animation/generators/spring.mjs
function Zn(e, t) {
	if (!(e > 1)) return 1;
	let n = Math.sqrt(e * e - 1), r = e - n, i = e + n, a = 2 * n * Math.exp(-t) * (1 + t);
	return $n((e) => i * Math.exp(-r * e) - r * Math.exp(-i * e) - a, (e) => Math.exp(-i * e) - Math.exp(-r * e), t) / t;
}
function Qn(e, t) {
	return e * Math.sqrt(1 - t * t);
}
function $n(e, t, n) {
	let r = n;
	for (let n = 1; n < vr; n++) r -= e(r) / t(r);
	return r;
}
function er({ duration: e = sr, bounce: t = cr }) {
	let n, r, i = _r(t);
	e = Rn(mr, hr, Vn(e)), i < 1 ? (n = (t) => {
		let n = t * i, r = n * e, a = Qn(t, i), o = Math.exp(-r);
		return yr - n / a * o;
	}, r = (t) => {
		let r = t * i * e, a = i * i * t * t * e, o = Math.exp(-r), s = Qn(t * t, i);
		return (-n(t) + yr > 0 ? -1 : 1) * -a * o / s;
	}) : (n = (t) => -.001 + Math.exp(-t * e) * (t * e + 1), r = (t) => Math.exp(-t * e) * (-t * (e * e)));
	let a = 5 / e, o = $n(n, r, a), s = o * Zn(i, o * e), c = s * s;
	return {
		stiffness: c,
		damping: i * 2 * Math.sqrt(c),
		duration: Bn(e)
	};
}
function tr(e, t) {
	if (br(e, t)) return e;
}
function nr(e) {
	let t = tr(e.stiffness), n = tr(e.damping, !0), r = tr(e.mass), i = {
		...e,
		stiffness: t ?? ir,
		damping: n ?? ar,
		mass: r ?? or,
		isResolvedFromDuration: !1,
		isTimeDefined: (t ?? n ?? r) === void 0 && (e.duration !== void 0 || e.bounce !== void 0)
	};
	if (i.isTimeDefined) {
		if (e.visualDuration) {
			let t = _r(e.bounce || 0), n = 2 * Math.PI / (e.visualDuration * 1.2) * Zn(t, 2 * Math.PI / 1.2);
			i.stiffness = n * n, i.damping = 2 * t * Math.sqrt(i.stiffness);
		} else Object.assign(i, er(i)), i.isResolvedFromDuration = !0;
		br(i.stiffness) && br(i.damping, !0) || (i.stiffness = ir, i.damping = ar);
	}
	return i;
}
function rr(e = lr, t = cr) {
	let n = typeof e == "object" ? e : {
		visualDuration: e,
		keyframes: [0, 1],
		bounce: t
	}, r = n.keyframes[0], i = n.keyframes[n.keyframes.length - 1], a = {
		done: !1,
		value: r
	}, { stiffness: o, damping: s, mass: c, duration: l, isResolvedFromDuration: u, isTimeDefined: d } = nr(n), f = (e) => u ? 0 : -Vn(e), p = s / (2 * Math.sqrt(o * c)), m = Vn(Math.sqrt(o / c)), h = p * m, g = {
		target: i,
		delta: i - r,
		velocity: f(n.velocity) || 0,
		restSpeed: 0,
		restDelta: 0
	}, _ = () => {
		let e = Math.abs(g.delta) < 5;
		g.restSpeed = n.restSpeed || (e ? ur : dr), g.restDelta = n.restDelta || (e ? fr : pr);
	};
	_();
	let v, y, b;
	if (p < 1) {
		let e = Qn(m, p), t = {
			A: 0,
			sinC: 0,
			cosC: 0,
			t: -1,
			env: 0,
			sin: 0,
			cos: 0
		};
		b = () => {
			t.A = (g.velocity + h * g.delta) / e, t.sinC = h * t.A + g.delta * e, t.cosC = h * g.delta - t.A * e;
		};
		let n = (n) => {
			n !== t.t && (t.t = n, t.env = Math.exp(-h * n), t.sin = Math.sin(e * n), t.cos = Math.cos(e * n));
		};
		v = (e) => (n(e), g.target - t.env * (t.A * t.sin + g.delta * t.cos)), y = (e) => (n(e), t.env * (t.sinC * t.sin + t.cosC * t.cos));
	} else if (p === 1) {
		let e = { C: 0 };
		b = () => {
			e.C = g.velocity + m * g.delta;
		}, v = (t) => g.target - Math.exp(-m * t) * (g.delta + e.C * t), y = (t) => Math.exp(-m * t) * (m * e.C * t - g.velocity);
	} else {
		let e = m * Math.sqrt(p * p - 1), t = h - e, n = h + e, r = e < 1 || d ? 1e400 : 300 / e, i = (e, t) => Math.exp(t > r ? (h - e) * r - h * t : -e * t), a = {
			S: 0,
			F: 0
		};
		b = () => {
			let t = (g.velocity + h * g.delta) / e;
			a.S = (g.delta + t) / 2, a.F = (g.delta - t) / 2;
		}, v = (e) => g.target - a.S * i(t, e) - a.F * i(n, e), y = (e) => t * a.S * i(t, e) + n * a.F * i(n, e);
	}
	b();
	let x = u && l || null, S = {
		calculatedDuration: x,
		retarget: (e, t) => {
			g.target = e[e.length - 1], g.delta = g.target - e[0], g.velocity = f(t), n.restSpeed && n.restDelta || _(), S.calculatedDuration = x, a.done = !1, b();
		},
		velocity: (e) => Bn(y(e)),
		next: (e) => {
			let t = v(e);
			if (u) a.done = e >= l;
			else {
				let n = Bn(y(e));
				a.done = Math.abs(n) <= g.restSpeed && Math.abs(g.target - t) <= g.restDelta;
			}
			return a.value = a.done ? g.target : t, a;
		},
		toString: () => {
			let e = Math.min(Kn(S), qn), t = Wn((t) => S.next(e * t).value, e, 30);
			return e + "ms " + t;
		}
	};
	return S;
}
var ir, ar, or, sr, cr, lr, ur, dr, fr, pr, mr, hr, gr, _r, vr, yr, br, xr, Sr = o((() => {
	Un(), Gn(), Jn(), Xn(), ir = 100, ar = 10, or = 1, sr = 800, cr = .3, lr = .3, ur = .01, dr = 2, fr = .005, pr = .5, mr = .01, hr = 10, gr = .05, _r = (e) => e < 0 ? 1 / Math.max(1 + e, gr) : Math.max(1 - e, gr), vr = 12, yr = .001, br = (e, t) => (t ? e >= 0 : e > 0) && e < 1e400, xr = /* @__PURE__ */ Object.assign(rr, { applyToOptions: (e) => {
		let t = Yn(e, 100, rr);
		return e.ease = t.ease, e.duration = Bn(t.duration), e.type = "keyframes", e;
	} });
}));
// node_modules/motion-dom/dist/es/animation/utils/resolve-transition.mjs
function Cr(e, t) {
	if (e?.inherit && t) {
		let { inherit: n, ...r } = e;
		return {
			...t,
			...r
		};
	}
	return e;
}
var wr = o((() => {
	Un(), Sr(), Jn(), Gn(), Xn();
})), Tr = /* @__PURE__ */ (0, v.createContext)({
	transformPagePoint: (e) => e,
	isStatic: !1,
	reducedMotion: "never"
});
// node_modules/framer-motion/dist/es/components/MotionConfig/index.mjs
wr();
function Er({ children: e, ...t }) {
	let n = (0, v.useContext)(Tr);
	t = {
		...n,
		...t
	}, t.transition = Cr(t.transition, n.transition), t.isStatic = Ln(() => t.isStatic);
	let r = (0, v.useMemo)(() => t, [
		JSON.stringify(t.transition),
		t.transformPagePoint,
		t.reducedMotion,
		t.skipAnimations,
		t.isValidProp
	]);
	return (0, I.jsx)(Tr.Provider, {
		value: r,
		children: e
	});
}
// node_modules/@animate-ui/react/dist/utils/motion/index.js
Xn(), Gn(), Sr();
var R = {
	out: [
		.23,
		1,
		.32,
		1
	],
	soft: [
		.215,
		.61,
		.355,
		1
	],
	draw: [
		0,
		0,
		.58,
		1
	],
	inOut: [
		.77,
		0,
		.175,
		1
	],
	away: [
		.33,
		.17,
		.67,
		.5
	],
	in: [
		.4,
		0,
		1,
		1
	],
	drawer: [
		.34,
		1.2,
		.64,
		1
	],
	arrive: [
		.11,
		0,
		.5,
		0
	],
	color: [
		.25,
		.1,
		.25,
		1
	],
	leave: [
		0,
		0,
		.58,
		1
	],
	enter: [
		.25,
		.1,
		.35,
		1
	],
	resize: [
		.4,
		0,
		.1,
		1
	],
	fill: [
		.4,
		0,
		.2,
		1
	]
}, Dr = {
	press: {
		type: "spring",
		stiffness: 550,
		damping: 30,
		restSpeed: 10
	},
	pop: {
		type: "spring",
		stiffness: 400,
		damping: 29
	},
	tooltip: {
		type: "spring",
		stiffness: 400,
		damping: 31
	},
	dialog: {
		type: "spring",
		stiffness: 150,
		damping: 25
	},
	toast: {
		type: "spring",
		stiffness: 280,
		damping: 24
	},
	selection: {
		type: "spring",
		stiffness: 300,
		damping: 30
	},
	highlight: {
		type: "spring",
		stiffness: 500,
		damping: 40
	},
	reflow: {
		type: "spring",
		stiffness: 500,
		damping: 40
	},
	handoff: {
		type: "spring",
		stiffness: 450,
		damping: 43
	},
	morph: {
		type: "spring",
		stiffness: 660,
		damping: 52
	},
	height: {
		type: "spring",
		stiffness: 300,
		damping: 30,
		bounce: 0,
		restDelta: .01
	},
	slide: {
		type: "spring",
		stiffness: 300,
		damping: 35,
		restDelta: .01
	},
	thumb: {
		type: "spring",
		stiffness: 300,
		damping: 25
	},
	slider: {
		type: "spring",
		stiffness: 400,
		damping: 32
	},
	bounce: {
		type: "spring",
		stiffness: 200,
		damping: 16
	},
	glyph: {
		type: "spring",
		stiffness: 500,
		damping: 45
	},
	checkPop: {
		type: "spring",
		stiffness: 500,
		damping: 24
	},
	entrance: {
		type: "spring",
		stiffness: 200,
		damping: 20
	},
	progress: {
		type: "spring",
		stiffness: 300,
		damping: 35,
		restDelta: .01,
		restSpeed: .1
	},
	number: {
		type: "spring",
		stiffness: 90,
		damping: 50
	}
}, Or = {
	menu: {
		duration: .22,
		ease: R.soft
	},
	overlay: {
		duration: .4,
		ease: R.soft
	},
	dialogFade: {
		duration: .4,
		ease: R.soft
	},
	fade: {
		duration: .2,
		ease: R.out
	},
	color: {
		duration: .2,
		ease: R.color
	},
	reveal: {
		duration: .3,
		ease: R.out
	},
	disclosure: {
		duration: .35,
		ease: R.soft
	},
	panelOut: {
		duration: .15,
		ease: R.leave
	},
	panelIn: {
		duration: .3,
		ease: R.enter
	},
	tooltipIn: {
		duration: .34,
		ease: R.enter
	},
	tooltipOut: {
		duration: .13,
		ease: R.leave
	},
	panelHeight: {
		duration: .45,
		ease: R.resize
	},
	check: {
		duration: .3,
		delay: .2,
		ease: R.draw
	},
	uncheck: {
		duration: .3,
		ease: R.draw
	},
	fill: {
		duration: .3,
		ease: R.fill
	},
	popOut: {
		duration: .15,
		ease: R.out
	},
	swap: {
		duration: .15,
		ease: R.out
	},
	spin: {
		duration: .3,
		ease: R.out
	},
	handoffOut: {
		duration: .22,
		ease: R.soft
	},
	handoffIn: {
		duration: .26,
		ease: R.arrive
	},
	dismiss: {
		duration: .2,
		ease: R.away
	},
	shake: {
		duration: .4,
		ease: R.inOut
	},
	drawerOut: {
		duration: .16,
		ease: R.in
	},
	drawer: {
		duration: .4,
		ease: R.drawer
	},
	sheet: {
		duration: .4,
		ease: R.soft
	},
	collapse: {
		duration: .28,
		ease: R.inOut
	},
	collapseLabel: {
		duration: .14,
		ease: R.out
	},
	instant: { duration: 0 }
}, kr = {
	press: .97,
	choice: .985,
	tooltip: .7,
	popover: .8,
	menu: .9,
	dialog: .8,
	icon: .5,
	toast: .96,
	fill: .7,
	action: .9
}, Ar = {
	icon: "blur(2px)",
	tooltip: "blur(6px)",
	disclosure: "blur(2px)",
	surface: "blur(4px)",
	panel: "blur(5px)"
}, jr = { icon: 90 }, Mr = {
	handoff: 6,
	navigation: 24,
	tabs: 12,
	step: 24,
	tooltip: 40,
	shake: 3
}, Nr = { stack: .03 };
function Pr(e = 1) {
	let t = (t) => e === 1 ? t : Object.fromEntries(Object.entries(t).map(([t, n]) => [t, Rr(n, e)]));
	return {
		tempo: e,
		ease: R,
		scale: kr,
		blur: Ar,
		rotate: jr,
		shift: Mr,
		stagger: e === 1 ? Nr : Object.fromEntries(Object.entries(Nr).map(([t, n]) => [t, n * e])),
		spring: t(Dr),
		transition: t(Or)
	};
}
var Fr = Pr(), Ir = v.createContext(Fr), Lr = [
	"duration",
	"visualDuration",
	"delay",
	"repeatDelay",
	"delayChildren"
];
function Rr(e, t) {
	if (!e || t === 1 || typeof e != "object") return e;
	let n = {};
	for (let [r, i] of Object.entries(e)) n[r] = typeof i == "number" && Lr.includes(r) ? i * t : typeof i == "number" && r === "stiffness" ? i / (t * t) : typeof i == "number" && r === "damping" ? i / t : i && typeof i == "object" && !Array.isArray(i) ? Rr(i, t) : i;
	return n;
}
function zr(e) {
	let { tempo: t } = v.use(Ir);
	return Rr(e, t);
}
v.createContext("draw");
var Br = {
	linear: "linear",
	easeIn: "cubic-bezier(0.42, 0, 1, 1)",
	easeOut: "cubic-bezier(0, 0, 0.58, 1)",
	easeInOut: "cubic-bezier(0.42, 0, 0.58, 1)",
	circIn: "cubic-bezier(0, 0.65, 0.55, 1)",
	circOut: "cubic-bezier(0.55, 0, 1, 0.45)",
	backIn: "cubic-bezier(0.31, 0.01, 0.66, -0.59)",
	backOut: "cubic-bezier(0.33, 1.53, 0.69, 0.99)"
}, Vr = [
	"stiffness",
	"damping",
	"mass",
	"bounce",
	"visualDuration"
];
function Hr(e) {
	return Array.isArray(e) && e.length === 4 && e.every(Number.isFinite) ? `cubic-bezier(${e.join(", ")})` : typeof e == "string" ? Br[e] ?? "ease" : Br.easeInOut;
}
function Ur(e) {
	let t = e;
	if (t.type === "spring" || Vr.some((e) => e in t)) {
		let { duration: e, ease: n } = Yn(typeof t.duration == "number" ? {
			...t,
			duration: t.duration * 1e3
		} : t, 100, xr), r = Math.round(e * 1e3);
		return {
			duration: r,
			easing: Wn(n, r)
		};
	}
	let n = typeof t.duration == "number" ? t.duration : .3;
	return {
		duration: Math.round(n * 1e3),
		easing: Hr(t.ease)
	};
}
var Wr = v.createContext("user");
function Gr() {
	let e = v.use(Wr), { reducedMotion: t } = v.use(Tr);
	return t === "always" ? "always" : e;
}
function Kr({ children: e, remount: t }) {
	let n = Gr();
	return /* @__PURE__ */ (0, I.jsx)(Er, {
		reducedMotion: n,
		children: t ? /* @__PURE__ */ (0, I.jsx)(qr, { children: e }) : e
	});
}
function qr({ children: e }) {
	let t = Xr();
	return /* @__PURE__ */ (0, I.jsx)(v.Fragment, { children: e }, t ? "reduce" : "full");
}
var Jr = "(prefers-reduced-motion: reduce)";
function Yr(e) {
	let t = window.matchMedia(Jr);
	return t.addEventListener("change", e), () => t.removeEventListener("change", e);
}
function Xr() {
	let e = Gr(), t = v.useSyncExternalStore(Yr, () => window.matchMedia(Jr).matches, () => !1);
	return e === "never" ? !1 : e === "always" || t;
}
// node_modules/@animate-ui/react/dist/utils/strict-context/index.js
function Zr(e) {
	let t = v.createContext(void 0);
	return [({ value: e, children: n }) => /* @__PURE__ */ (0, I.jsx)(t.Provider, {
		value: e,
		children: n
	}), () => {
		let n = v.useContext(t);
		if (n === void 0) throw Error(`useContext must be used within ${e ?? "a Provider"}`);
		return n;
	}];
}
// node_modules/@animate-ui/react/dist/internal/momentum.js
Xn(), Gn(), Sr();
var Qr = {
	duration: 0,
	easing: "linear",
	at: () => 1,
	speed: () => 0,
	initial: 0
}, $r = .002, ei = [
	"stiffness",
	"damping",
	"mass",
	"bounce",
	"visualDuration"
], ti = (e) => e.type === "spring" || ei.some((t) => t in e);
function ni(e, t) {
	let n = e;
	if (!ti(n)) return null;
	let { ease: r, duration: i } = Yn({
		...n,
		...typeof n.duration == "number" ? { duration: n.duration * 1e3 } : null,
		velocity: t * 1e5
	}, 100, xr), a = Math.round(i * 1e3), o = 1, s = 0;
	for (let e = 0; e <= a; e += 5) {
		let t = r(e / a);
		o = Math.max(o, t), s = Math.min(s, t);
	}
	return {
		ease: r,
		duration: a,
		peak: o,
		trough: s
	};
}
function ri(e, t = 0) {
	let n = ni(e, t);
	if (!n) {
		let { duration: t, easing: n } = Ur(e);
		return {
			duration: t,
			easing: n,
			at: (e) => e >= t ? 1 : Math.max(0, e / t),
			speed: () => 0,
			initial: 0
		};
	}
	let { ease: r, duration: i } = n;
	if (i === 0) return Qr;
	let a = .5;
	return {
		duration: i,
		easing: Wn(r, i),
		at: (e) => e >= i ? 1 : r(Math.max(0, e) / i),
		speed(e) {
			if (!(e >= 0) || e >= i) return 0;
			if (e === 0) return t;
			if (r(e / i) === 1) return 0;
			let n = Math.max(0, e - a), o = Math.min(i, e + a);
			return r(o / i) === 1 && (o = e), o > n ? (r(o / i) - r(n / i)) / (o - n) : t;
		},
		initial: t
	};
}
function ii(e, t) {
	let n = e.curve.speed(t);
	return e.offset.map((e) => -e * n);
}
function ai(e, t, n) {
	let r = 0, i = 0;
	t.forEach((e, t) => {
		r += e * e, i += e * (n[t] ?? 0);
	});
	let a = r < .25 ? 0 : -i / r, o = ni(e, 0);
	if (!o || a <= 0) return 0;
	let s = (t) => {
		let n = ni(e, a * t);
		return n.trough >= -.002 && n.peak <= Math.max(o.peak, 1) + $r;
	};
	if (s(1)) return a;
	let c = 0, l = 1;
	for (let e = 0; e < 8; e++) {
		let e = (c + l) / 2;
		s(e) ? c = e : l = e;
	}
	return a * c;
}
function oi(e, t, n) {
	return ri(e, ai(e, t, n));
}
// node_modules/@animate-ui/react/dist/internal/sliding-indicator.js
var si = /^data-(slot|testid|animate-ui-.*|hovered|pressed|focused|focus-visible|highlighted|rac|react-aria-.*|key|radix-.*|composite-.*)$/, ci = (e) => !e || e === "none";
function li(e) {
	let t = getComputedStyle(e), n = t.width.endsWith("px") ? parseFloat(t.width) : NaN, r = t.height.endsWith("px") ? parseFloat(t.height) : NaN;
	if (!Number.isFinite(n) || !Number.isFinite(r)) return {
		width: e.offsetWidth,
		height: e.offsetHeight
	};
	if (t.boxSizing !== "border-box") {
		let e = (e) => parseFloat(e) || 0;
		n += e(t.paddingLeft) + e(t.paddingRight) + e(t.borderLeftWidth) + e(t.borderRightWidth), r += e(t.paddingTop) + e(t.paddingBottom) + e(t.borderTopWidth) + e(t.borderBottomWidth);
	}
	return {
		width: n,
		height: r
	};
}
function ui(e, t) {
	let { width: n, height: r } = li(e);
	return {
		x: n && Math.abs(t.width - n) > .01 ? t.width / n : 1,
		y: r && Math.abs(t.height - r) > .01 ? t.height / r : 1
	};
}
function di(e, t) {
	return e.endsWith("%") ? parseFloat(e) / 100 * t : e.endsWith("px") || /^-?[\d.]+$/.test(e) ? parseFloat(e) : null;
}
function fi(e, t) {
	let n = getComputedStyle(e);
	if (ci(n.translate) && ci(n.scale) && ci(n.transform) || !ci(n.rotate)) return t;
	let [r, i, a, o] = [
		1,
		1,
		0,
		0
	];
	if (!ci(n.transform)) {
		let e = n.transform.match(/^matrix\(([^)]+)\)$/);
		if (!e) return t;
		let [s = 1, c = 0, l = 0, u = 1, d = 0, f = 0] = e[1].split(",").map(Number);
		if (Math.abs(c) > 1e-6 || Math.abs(l) > 1e-6) return t;
		[r, i, a, o] = [
			s,
			u,
			d,
			f
		];
	}
	let s = ci(n.scale) ? [] : n.scale.split(/\s+/).map(Number), c = s[0] ?? 1, l = s[1] ?? c, [u, d] = [c * r, l * i];
	if (!u || !d || ![u, d].every(Number.isFinite)) return t;
	let f = t.width / u, p = t.height / d, [m = "0px", h = "0px"] = ci(n.translate) ? [] : n.translate.split(/\s+(?![^(]*\))/), g = di(m, f), _ = di(h, p), [v = "0px", y = "0px"] = n.transformOrigin.split(/\s+/), b = di(v, f), x = di(y, p);
	return g === null || _ === null || b === null || x === null ? t : {
		x: t.x - b - g - c * (a - r * b),
		y: t.y - x - _ - l * (o - i * x),
		width: f,
		height: p
	};
}
function pi(e, t, n = !1) {
	let r = e.getBoundingClientRect(), i = t.getBoundingClientRect(), a = ui(e, r), o = {
		x: (i.left - r.left) / a.x - e.clientLeft + e.scrollLeft,
		y: (i.top - r.top) / a.y - e.clientTop + e.scrollTop,
		width: i.width / a.x,
		height: i.height / a.y
	};
	return n ? fi(t, o) : o;
}
function mi(e) {
	let t = e.getBoundingClientRect(), { width: n, height: r } = li(e);
	return Math.abs(t.width - n) > .01 || Math.abs(t.height - r) > .01;
}
var hi = (e, t) => Math.abs(e.x - t.x) < .01 && Math.abs(e.y - t.y) < .01 && Math.abs(e.width - t.width) < .01 && Math.abs(e.height - t.height) < .01;
function gi(e, t, { copy: n, boxOf: r, config: i }) {
	let a = i.findActive(e);
	if (!a) return null;
	let o = pi(e, r?.(a, e) ?? a, i.untransformed), s = {};
	if (n) for (let { name: e, value: t } of a.attributes) e.startsWith("data-") && !si.test(e) && (s[e] = t);
	let c = n ? a.getAttribute("class") ?? "" : "";
	return t && t.item === a && hi(t, o) && t.className === c && JSON.stringify(t.attributes) === JSON.stringify(s) ? t : {
		version: t && t.item !== a ? t.version + 1 : t?.version ?? 0,
		item: a,
		...o,
		className: c,
		attributes: s
	};
}
var _i = (e, t) => e instanceof Element && e.closest(`[data-slot="${t}"]`) !== null, vi = (e) => e !== void 0 && e.playState !== "finished" && e.playState !== "idle", yi = (e) => Number(e?.currentTime) || 0;
function bi(e) {
	return e.startTime = performance.now(), e;
}
function xi({ animations: e, run: t, to: n }) {
	let r = 1 - t.curve.at(yi(e[0])), [i = 0, a = 0, o = 0, s = 0] = t.offset;
	return {
		x: n.x + i * r,
		y: n.y + a * r,
		width: n.width + o * r,
		height: n.height + s * r
	};
}
function Si(e) {
	let t = requestAnimationFrame(e);
	return () => cancelAnimationFrame(t);
}
var Ci = "data-animate-ui-sliding", wi = "data-animate-ui-leaving", Ti = (e, t, n = "none") => ({
	position: "absolute",
	left: e.x,
	top: e.y,
	right: "auto",
	bottom: "auto",
	width: e.width,
	height: e.height,
	margin: 0,
	boxSizing: "border-box",
	zIndex: t,
	pointerEvents: "none",
	transition: n
});
function Ei(e) {
	for (let [t, n] of e.copies) n.cancel(), t.remove();
	e.copies.clear(), e.fadeIn?.cancel(), e.fadeIn = null;
}
var Di = Fr.spring.selection;
function Oi(e, t, { enabled: n = !0, transition: r, surface: i, boxOf: a } = {}) {
	let [o, s] = v.useState(null), c = !i, l = i?.slot ?? t.slot, u = v.useRef(a), d = v.useRef(t);
	v.useLayoutEffect(() => {
		u.current = a, d.current = t;
	}), v.useLayoutEffect(() => {
		if (!e || !n) return;
		getComputedStyle(e).position === "static" && (e.style.position = "relative"), e.style.isolation = "isolate";
		let t = 0, r = 0, i = () => {
			s((t) => gi(e, t, {
				copy: c,
				boxOf: u.current,
				config: d.current
			})), mi(e) ? t || ++r > 90 || (t = requestAnimationFrame(() => {
				t = 0, i();
			})) : r = 0;
		}, a = new ResizeObserver(i), o = () => {
			a.observe(e);
			for (let t of e.querySelectorAll(d.current.items)) {
				a.observe(t);
				let n = u.current?.(t, e);
				n && n !== t && a.observe(n);
			}
		}, f = new MutationObserver((e) => {
			e.every((e) => _i(e.target, l)) || (o(), i());
		});
		return f.observe(e, {
			subtree: !0,
			childList: !0,
			characterData: !0,
			attributes: !0,
			attributeFilter: d.current.attributes
		}), e.addEventListener("scroll", i, {
			capture: !0,
			passive: !0
		}), o(), i(), () => {
			f.disconnect(), a.disconnect(), e.removeEventListener("scroll", i, { capture: !0 }), cancelAnimationFrame(t);
		};
	}, [
		e,
		n,
		c,
		l
	]);
	let f = e && n ? o : null, p = zr(r ?? Di), m = Ur(zr(Fr.transition.fade)), h = Ur(zr(Fr.transition.color)), g = Xr(), _ = v.useRef({
		slideTransition: p,
		fade: m,
		reduce: g,
		copy: c,
		slot: l,
		surface: i
	});
	v.useLayoutEffect(() => {
		_.current = {
			slideTransition: p,
			fade: m,
			reduce: g,
			copy: c,
			slot: l,
			surface: i
		};
	});
	let y = v.useRef(null), b = v.useRef(null), x = v.useRef({
		copies: /* @__PURE__ */ new Map(),
		fadeIn: null
	}), S = v.useRef(null), ee = v.useRef(!1);
	v.useLayoutEffect(() => Si(() => ee.current = !0), []), v.useLayoutEffect(() => {
		let e = y.current, t = b.current, n = () => {
			t?.animations.forEach((e) => e.cancel()), b.current = null, e?.removeAttribute(Ci);
		};
		if (!e || !f) {
			n(), Ei(x.current), S.current = null;
			return;
		}
		let r = {
			x: f.x,
			y: f.y,
			width: f.width,
			height: f.height
		}, i = S.current;
		S.current = {
			version: f.version,
			box: r,
			className: f.className,
			attributes: f.attributes
		};
		let a = t !== null && vi(t.animations[0]);
		if (!i || !ee.current || f.version === i.version && !a) {
			n();
			return;
		}
		let o = a ? xi(t) : i.box, s = a ? ii(t.run, yi(t.animations[0])) : [
			0,
			0,
			0,
			0
		], c = a && Math.max(Number(document.timeline.currentTime), Number(t.animations[0].startTime)) || performance.now();
		n();
		let l = [
			o.x - r.x,
			o.y - r.y,
			o.width - r.width,
			o.height - r.height
		];
		if (l.every((e) => Math.abs(e) < .5) || typeof e.animate != "function") return;
		let { slideTransition: u, fade: p, reduce: m, copy: h, slot: g, surface: v } = _.current;
		if (m && d.current.reducedMotion === "fade") {
			let t = x.current;
			if (p.duration <= 0) {
				Ei(t);
				return;
			}
			let n = vi(t.fadeIn ?? void 0) ? Number(getComputedStyle(e).opacity) : 1;
			t.fadeIn?.cancel();
			let r = document.createElement("span");
			r.setAttribute("aria-hidden", "true");
			for (let [e, t] of Object.entries(i.attributes)) r.setAttribute(e, t);
			r.setAttribute("data-slot", g), r.setAttribute(wi, ""), h ? r.className = i.className : v?.className && (r.className = v.className), Object.assign(r.style, v?.style), r.style.cssText += `;position:absolute;left:${o.x}px;top:${o.y}px;right:auto;bottom:auto;width:${o.width}px;height:${o.height}px;margin:0;box-sizing:border-box;z-index:${d.current.zIndex ?? -1};pointer-events:none;transition:none`, e.before(r);
			let a = bi(r.animate([{ opacity: n }, { opacity: 0 }], {
				duration: p.duration * n,
				easing: p.easing,
				fill: "both"
			}));
			t.copies.set(r, a), a.onfinish = () => {
				r.remove(), t.copies.delete(r);
			}, t.fadeIn = bi(e.animate([{ opacity: 0 }, { opacity: 1 }], {
				duration: p.duration,
				easing: p.easing,
				fill: "backwards"
			}));
			return;
		}
		let C = m ? Qr : oi(u, l, s);
		if (C.duration <= 0) return;
		let w = {
			duration: C.duration,
			easing: C.easing,
			fill: "backwards"
		}, te = getComputedStyle(e).translate, [T = 0, ne = 0] = ci(te) ? [] : te.split(/\s+/).map((e) => e.endsWith("px") ? parseFloat(e) : NaN), re = Number.isFinite(T) && Number.isFinite(ne), ie = [e.animate(re ? [{ translate: `${l[0] + T}px ${l[1] + ne}px` }, { translate: `${T}px ${ne}px` }] : [{ translate: `${l[0]}px ${l[1]}px` }, { translate: "0px 0px" }], {
			...w,
			composite: re ? "replace" : "add"
		})];
		(Math.abs(l[2]) >= .5 || Math.abs(l[3]) >= .5) && ie.push(e.animate([{
			width: `${o.width}px`,
			height: `${o.height}px`
		}, {
			width: `${r.width}px`,
			height: `${r.height}px`
		}], w));
		for (let e of ie) e.startTime = c;
		let ae = {
			animations: ie,
			run: {
				offset: l,
				curve: C
			},
			to: r
		};
		b.current = ae, e.setAttribute(Ci, ""), ie[0].finished.then(() => {
			b.current === ae && e.removeAttribute(Ci);
		}, () => {});
	}, [f]), v.useEffect(() => () => {
		b.current?.animations.forEach((e) => e.cancel()), Ei(x.current);
	}, []);
	let C = !!(f && c), [w, te] = v.useState(!1), [T, ne] = v.useState(C);
	return C !== T && (ne(C), C || te(!1)), v.useLayoutEffect(() => {
		if (C && !w) return Si(() => te(!0));
	}, [C, w]), {
		indicator: f ? /* @__PURE__ */ (0, I.jsxs)(I.Fragment, { children: [c && /* @__PURE__ */ (0, I.jsx)("style", {
			href: t.style.href,
			precedence: "animate-ui",
			children: t.style.css
		}), /* @__PURE__ */ (0, I.jsx)("span", {
			ref: y,
			"aria-hidden": !0,
			...f.attributes,
			"data-slot": l,
			className: c ? f.className : i?.className,
			style: {
				...i?.style,
				...Ti(f, t.zIndex ?? -1, t.fadeBackground ? `background-color ${h.duration}ms ${h.easing}` : "none")
			}
		})] }) : null,
		ready: C,
		settling: C && !w
	};
}
// node_modules/@animate-ui/react/dist/internal/tabs.js
var ki = /* @__PURE__ */ l(h(), 1), Ai = "data-animate-ui-tab", ji = "data-animate-ui-indicator", Mi = "data-animate-ui-indicator-settling", Ni = "--animate-ui-tab-color-duration", Pi = "--animate-ui-tab-color-easing", Fi = [
	`[${ji}] [${Ai}][aria-selected="true"]{background-color:transparent;background-image:none}`,
	`[${ji}] [${Ai}][aria-selected="true"]:not(:focus-visible){border-color:transparent;box-shadow:none}`,
	`[${ji}] [${Ai}][aria-selected="true"]::after{opacity:0}`,
	`[${ji}] [${Ai}]{transition-property:color,background-color,border-color,outline-color,text-decoration-color,fill,stroke;transition-duration:var(${Ni},.2s);transition-timing-function:var(${Pi},ease)}`,
	`[${Mi}] [${Ai}][aria-selected="true"]{transition:none}`
].join("");
function Ii(e) {
	for (let t of e.querySelectorAll(`[${Ai}]`)) if (t.getAttribute("aria-selected") === "true" && t.closest("[role=\"tablist\"]") === e) return t;
	return null;
}
var Li = {
	findActive: Ii,
	items: `[${Ai}]`,
	attributes: [
		"aria-selected",
		"class",
		"data-state",
		"data-active",
		"data-selected",
		"data-orientation",
		"data-disabled"
	],
	style: {
		href: "animate-ui-tabs-indicator",
		css: Fi
	},
	slot: "tabs-indicator"
};
function Ri(e, t = {}) {
	let { enabled: n = !0, surface: r } = t, i = !r, { indicator: a, ready: o, settling: s } = Oi(e, Li, t), c = Ur(zr(Fr.transition.color));
	return v.useLayoutEffect(() => {
		e && n && i && (e.style.setProperty(Ni, `${c.duration}ms`), e.style.setProperty(Pi, c.easing));
	}, [
		e,
		n,
		i,
		c.duration,
		c.easing
	]), {
		indicator: a,
		listProps: {
			[ji]: o ? "" : void 0,
			[Mi]: s ? "" : void 0
		}
	};
}
var zi = "--animate-ui-tab-leaving", Bi = /* @__PURE__ */ new WeakMap();
function Vi(e) {
	let t = Bi.get(e);
	if (!t) {
		let n = {
			current: null,
			shown: !1,
			height: void 0,
			frame: null,
			last: null,
			panels: /* @__PURE__ */ new Map(),
			waiting: /* @__PURE__ */ new Set(),
			painted: !1
		};
		Si(() => n.painted = !0), Bi.set(e, n), t = n;
	}
	return t;
}
function Hi(e, t) {
	if (e.current === t) {
		e.current = null;
		for (let t of [...e.waiting]) t();
	}
}
var Ui = /^transparent$|[,/]\s*0(?:\.0*)?\s*\)$/, Wi = [
	"Top",
	"Right",
	"Bottom",
	"Left"
];
function Gi(e) {
	return Wi.some((t) => parseFloat(e[`border${t}Width`]) > 0 && e[`border${t}Style`] !== "none" && !Ui.test(e[`border${t}Color`])) || !Ui.test(e.backgroundColor) || e.backgroundImage !== "none" || e.boxShadow !== "none";
}
var Ki = (e) => Array.from(e.childNodes).some((e) => e.nodeType === Node.TEXT_NODE && e.textContent?.trim());
function qi(e) {
	let t = e;
	for (;;) {
		if (!(t instanceof HTMLElement)) return null;
		if (Gi(getComputedStyle(t))) return Ki(t) ? null : t;
		let [e] = t.children;
		if (t.children.length !== 1 || !e || Ki(t)) return null;
		t = e;
	}
}
var Ji = [
	...Wi.flatMap((e) => [
		`border-${e.toLowerCase()}-width`,
		`border-${e.toLowerCase()}-style`,
		`border-${e.toLowerCase()}-color`
	]),
	"border-top-left-radius",
	"border-top-right-radius",
	"border-bottom-right-radius",
	"border-bottom-left-radius",
	"background-color",
	"background-image",
	"box-shadow"
];
function Yi(e) {
	let t = getComputedStyle(e);
	return Ji.map((e) => t.getPropertyValue(e)).join("|");
}
var Xi = /* @__PURE__ */ new WeakMap();
function Zi(e) {
	let t = Xi.get(e);
	return t || (t = {
		fades: /* @__PURE__ */ new Map(),
		targets: [],
		frame: null,
		leaving: !1
	}, Xi.set(e, t)), t;
}
function Qi(e) {
	let t = Xi.get(e);
	if (t) {
		for (let e of t.fades.values()) e.cancel();
		t.hold?.cancel(), t.height?.cancel(), t.follow?.disconnect(), Xi.delete(e);
	}
}
function $i(e, t, n) {
	if (!t?.isConnected || !n?.isConnected || t === n) return null;
	let r = t.compareDocumentPosition(n) & Node.DOCUMENT_POSITION_FOLLOWING ? 1 : -1, i = null;
	for (let t = e; t && !i;) [i, t] = [t.querySelector("[role=\"tablist\"]"), t.parentElement];
	return i?.getAttribute("aria-orientation") === "vertical" || i?.getAttribute("data-orientation") === "vertical" ? [0, r] : [getComputedStyle(i ?? e).direction === "rtl" ? -r : r, 0];
}
function ea(e, t, n) {
	let r = getComputedStyle(e), i = { opacity: r.opacity };
	return t && (i.filter = r.filter === "none" ? "blur(0px)" : r.filter), n && (i.translate = r.translate === "none" ? "0px 0px" : r.translate), i;
}
function ta(e, t) {
	let n = { opacity: 0 };
	if (e && (n.filter = Fr.blur.panel), t) {
		let [e, r] = t.map((e) => e * Fr.shift.tabs);
		n.translate = `${e}px ${r}px`;
	}
	return n;
}
var na = ["absolute", "fixed"];
function ra(e) {
	if (getComputedStyle(e).position !== "static") return !1;
	let t = [e];
	for (; t.length;) {
		let e = t.pop();
		for (let t of ["::before", "::after"]) if (na.includes(getComputedStyle(e, t).position)) return !0;
		for (let n of e.children) {
			let e = getComputedStyle(n).position;
			if (na.includes(e)) return !0;
			e === "static" && t.push(n);
		}
	}
	return !1;
}
function ia(e, t) {
	let n = ra(e);
	return {
		blur: t.blur && !n,
		move: t.shift && !n
	};
}
var z = (e, t) => t ? Array.from(t.children) : [e];
function B(e, t, n, r, i, a) {
	let o = Zi(e), s = t.map(r);
	t.forEach((e, t) => {
		o.fades.get(e)?.cancel(), o.fades.set(e, bi(e.animate(s[t], i)));
	}), o.targets = t, o.frame = n, o.leaving = a;
}
function aa(e, t, n, r, i) {
	let a = Zi(e);
	a.hold?.cancel(), a.hold = void 0, B(e, t, n, (e) => {
		let { blur: t, move: n } = ia(e, r);
		return [{
			...i ? ta(t, n ? i.way : null) : ea(e, t, n),
			offset: 0
		}];
	}, {
		duration: r.in.duration,
		easing: r.in.easing,
		fill: "backwards"
	}, !1);
}
function oa(e, t, n, r, i) {
	B(e, t, n, (e) => {
		let { blur: t, move: n } = ia(e, r), a = n && i ? [-i[0], -i[1]] : null;
		return [ea(e, t, n), ta(t, a)];
	}, {
		duration: r.out.duration,
		easing: r.out.easing,
		fill: "both"
	}, !0);
}
var sa = (e, t) => Math.max(e, t, 0) + Math.min(e, t, 0);
function ca(e) {
	let t = getComputedStyle(e), n = parseFloat(t.marginBottom) || 0;
	if (parseFloat(t.paddingBottom) > 0 || parseFloat(t.borderBottomWidth) > 0) return n;
	let r = e.getAttribute("style"), i = e.getBoundingClientRect().height;
	e.style.setProperty("transition", "none", "important"), e.style.setProperty("padding-bottom", "1px", "important");
	let a = e.getBoundingClientRect().height;
	e.style.setProperty("padding-bottom", "2px", "important");
	let o = e.getBoundingClientRect().height;
	return e.style.removeProperty("padding-bottom"), getComputedStyle(e).paddingBottom, r === null ? e.removeAttribute("style") : e.setAttribute("style", r), Math.abs(o - a - 1) > .25 ? n : sa(n, a - 1 - i);
}
function la(e) {
	let t = e.getBoundingClientRect().height, n = li(e).height;
	return Math.abs(t - n) < .01 ? t : n;
}
var ua = (e) => ({
	height: la(e),
	margin: ca(e)
});
function da(e, t, n, r, i) {
	let a = Zi(e);
	a.height?.cancel(), a.height = void 0, a.follow?.disconnect(), a.follow = void 0;
	let o = ua(t);
	if (!(o.height > 0)) return;
	let s = r.delay ?? 0, c = getComputedStyle(t), l = parseFloat(c.marginBottom) || 0, u = c.boxSizing === "border-box" ? 0 : parseFloat(c.paddingTop) + parseFloat(c.paddingBottom) + parseFloat(c.borderTopWidth) + parseFloat(c.borderBottomWidth), d = c.overflowY === "visible" ? { overflowY: ["clip", "clip"] } : {}, f = (e, n, r) => {
		let i = [`${e.height - u}px`, `${n.height - u}px`], o = Math.abs(e.margin - l) > .5 || Math.abs(n.margin - l) > .5 ? { marginBottom: [`${e.margin}px`, `${n.margin}px`] } : {}, s = bi(t.animate({
			minHeight: i,
			maxHeight: i,
			...o,
			...d
		}, {
			...r,
			fill: "backwards"
		}));
		return a.height = s, s;
	}, p = (e, t) => Math.abs(e.height - t.height) <= .5 && Math.abs(e.margin - t.margin) <= .5, m = o, h = p(n, o) ? null : f(n, o, r), g = s > 0 ? h : null, _ = -1e400, v = () => {
		if (a.height !== (h ?? void 0)) return S.disconnect();
		if (h && h === g && Number(h.currentTime ?? 0) < s) {
			let e = h.startTime;
			h.cancel();
			let i = ua(t);
			p(i, m) || (m = i), h = f(n, m, r), h.startTime = e, g = h;
			return;
		}
		let e = m, o = 0, c = 0, l = !!h && h.playState !== "finished";
		if (h && l) {
			c = Number(h.currentTime ?? 0), e = {
				height: la(t),
				margin: parseFloat(getComputedStyle(t).marginBottom) || 0
			};
			let n = Math.min(c, 8);
			h.currentTime = c - n, o = n > 0 ? (e.height - la(t)) / n : 0, h.cancel();
		}
		let u = ua(t);
		if (p(u, m)) {
			h && l && (h.play(), h.currentTime = c);
			return;
		}
		let d = performance.now();
		if (d - _ < 50) return a.height = void 0, S.disconnect();
		l || (_ = d), m = u;
		let v = oi(i, [e.height - u.height], [o]);
		h = f(e, u, {
			duration: v.duration,
			easing: v.easing
		});
	}, y = new ResizeObserver(v), b = new MutationObserver((e) => {
		for (let n of e) if (n.target === t) for (let e of n.addedNodes) e instanceof Element && y.observe(e);
		v();
	});
	for (let e of t.children) y.observe(e);
	b.observe(t, {
		childList: !0,
		characterData: !0,
		subtree: !0
	});
	let x = setTimeout(() => S.disconnect(), s + r.duration + Ur(i).duration), S = { disconnect() {
		clearTimeout(x), y.disconnect(), b.disconnect();
	} };
	a.follow = S;
}
var fa = (e, t) => [...e.panels].find(([e, n]) => e !== t && n.selected)?.[1].element ?? null;
function pa(e, t) {
	let n = Xi.get(e);
	if (n && !n.frame && [...n.fades.values()].some(vi)) return null;
	let r = qi(e);
	if (!r) return null;
	let i = t ? qi(t) : null;
	return i && Yi(i) === Yi(r) ? r : null;
}
var ma = (e) => e.getClientRects().length > 0;
function ha(e, { transition: t, exitTransition: n, heightTransition: r } = {}) {
	let i = v.useRef(null), [a] = v.useState(() => ({})), [o, s] = v.useState(e ? "open" : "closed"), [c, l] = v.useState(!1);
	e && o !== "open" && s("open"), !e && o === "open" && s(c ? "closed" : "leaving"), !e && c && l(!1);
	let u = Xr(), d = zr(t ?? Fr.transition.panelIn), f = zr(n ?? Fr.transition.panelOut), p = zr(t?.height ?? r ?? t ?? Fr.transition.panelHeight), m = zr(Fr.transition.fade), h = zr(Fr.spring.morph), g = {
		in: Ur(u ? m : d),
		out: Ur(f),
		height: Ur(p),
		follow: h,
		blur: !0,
		glide: !u,
		shift: !u
	}, _ = v.useRef(g);
	v.useLayoutEffect(() => {
		_.current = g;
	});
	let y = v.useRef(null);
	return v.useLayoutEffect(() => {
		let t = i.current, n = t?.parentElement;
		if (!t || !n) return;
		let r = Vi(n);
		return r.panels.set(a, {
			element: t,
			selected: e
		}), () => {
			r.panels.delete(a);
		};
	}), v.useLayoutEffect(() => {
		let t = i.current, n = t?.parentElement;
		if (!e || !t || !n) return;
		let r = Vi(n);
		if (y.current = r, c) {
			let e = () => l(!1);
			return r.current ? r.waiting.add(e) : e(), () => {
				r.waiting.delete(e);
			};
		}
		if (r.current && r.current !== a) {
			l(!0);
			return;
		}
		let o = _.current;
		if (r.current === a) {
			let e = Xi.get(t);
			e?.leaving && aa(t, e.targets, e.frame, o, null);
			return;
		}
		r.current = a;
		let s = $i(n, r.last, t);
		r.last = t;
		let u = r.shown && r.painted;
		r.shown = !0;
		let d = r.frame;
		if (r.frame = null, !u || typeof t.animate != "function") return;
		let f = d ? qi(t) : null, p = d && f && Yi(f) === d.look ? f : null;
		aa(t, z(t, p), p, o, { way: s }), o.glide && (p && d ? da(t, p, d.extent, o.height, o.follow) : r.height !== void 0 && da(t, t, r.height, o.height, o.follow));
	}, [
		e,
		c,
		a
	]), v.useLayoutEffect(() => {
		let e = i.current;
		if (o !== "leaving") return;
		let t = y.current, n = !1, r = () => {
			s("closed"), t && Hi(t, a);
		};
		if (!e || !t || t.current !== a || !t.painted || !ma(e) || typeof e.animate != "function") {
			e && Qi(e), t?.current === a && (t.height = void 0, t.frame = null), r();
			return;
		}
		let c = _.current, l = Zi(e);
		l.hold?.cancel();
		let u = bi(e.animate({ [zi]: ["1", "1"] }, { duration: c.out.duration }));
		return l.hold = u, queueMicrotask(() => {
			if (n) return;
			let r = fa(t, a), i = pa(e, r), o = e.parentElement ? $i(e.parentElement, e, r) : null;
			oa(e, z(e, i), i, c, o);
		}), u.finished.then(() => {
			if (n) return;
			let i = Xi.get(e)?.frame ?? null;
			t.height = ua(e), t.frame = i ? {
				look: Yi(i),
				extent: ua(i)
			} : null, (0, ki.flushSync)(r), Qi(e);
		}, () => {}), () => {
			n = !0;
		};
	}, [o, a]), v.useLayoutEffect(() => () => {
		let e = y.current;
		e && Hi(e, a), i.current && Qi(i.current);
	}, [a]), {
		ref: i,
		waiting: e && c,
		leaving: o === "leaving"
	};
}
// node_modules/@radix-ui/react-primitive/dist/index.mjs
var ga = Object.defineProperty, _a = (e, t) => ga(e, "name", {
	value: t,
	configurable: !0
}), va = [
	"a",
	"button",
	"div",
	"form",
	"h2",
	"h3",
	"img",
	"input",
	"label",
	"li",
	"nav",
	"ol",
	"p",
	"select",
	"span",
	"svg",
	"ul"
].reduce((e, t) => {
	let n = /* @__PURE__ */ Re(`Primitive.${t}`), r = v.forwardRef((e, r) => {
		let { asChild: i, ...a } = e, o = i ? n : t;
		return typeof window < "u" && (window[Symbol.for("radix-ui")] = !0), /* @__PURE__ */ (0, I.jsx)(o, {
			...a,
			ref: r
		});
	});
	return r.displayName = `Primitive.${t}`, {
		...e,
		[t]: r
	};
}, {});
function ya(e, t) {
	e && ki.flushSync(() => e.dispatchEvent(t));
}
_a(ya, "dispatchDiscreteCustomEvent");
// node_modules/@radix-ui/react-context/dist/index.mjs
var ba = Object.defineProperty, xa = (e, t) => ba(e, "name", {
	value: t,
	configurable: !0
});
// @__NO_SIDE_EFFECTS__
function Sa(e, t) {
	let n = v.createContext(t);
	n.displayName = e + "Context";
	let r = /* @__PURE__ */ xa((e) => {
		let { children: t, ...r } = e, i = v.useMemo(() => r, Object.values(r));
		return /* @__PURE__ */ (0, I.jsx)(n.Provider, {
			value: i,
			children: t
		});
	}, "Provider");
	r.displayName = e + "Provider";
	function i(r, i = {}) {
		let { optional: a = !1 } = i, o = v.useContext(n);
		if (o) return o;
		if (t !== void 0) return t;
		if (!a) throw Error(`\`${r}\` must be used within \`${e}\``);
	}
	return xa(i, "useContext"), [r, i];
}
xa(Sa, "createContext");
// @__NO_SIDE_EFFECTS__
function Ca(e, t = []) {
	let n = [];
	function r(t, r) {
		let i = v.createContext(r);
		i.displayName = t + "Context";
		let a = n.length;
		n = [...n, r];
		let o = /* @__PURE__ */ xa((t) => {
			let { scope: n, children: r, ...o } = t, s = n?.[e]?.[a] || i, c = v.useMemo(() => o, Object.values(o));
			return /* @__PURE__ */ (0, I.jsx)(s.Provider, {
				value: c,
				children: r
			});
		}, "Provider");
		o.displayName = t + "Provider";
		function s(n, o, s = {}) {
			let { optional: c = !1 } = s, l = o?.[e]?.[a] || i, u = v.useContext(l);
			if (u) return u;
			if (r !== void 0) return r;
			if (!c) throw Error(`\`${n}\` must be used within \`${t}\``);
		}
		return xa(s, "useContext"), [o, s];
	}
	xa(r, "createContext");
	let i = /* @__PURE__ */ xa(() => {
		let t = n.map((e) => v.createContext(e));
		return /* @__PURE__ */ xa(function(n) {
			let r = n?.[e] || t;
			return v.useMemo(() => ({ [`__scope${e}`]: {
				...n,
				[e]: r
			} }), [n, r]);
		}, "useScope");
	}, "createScope");
	return i.scopeName = e, [r, wa(i, ...t)];
}
xa(Ca, "createContextScope");
function wa(...e) {
	let t = e[0];
	if (e.length === 1) return t;
	let n = /* @__PURE__ */ xa(() => {
		let n = e.map((e) => ({
			useScope: e(),
			scopeName: e.scopeName
		}));
		return /* @__PURE__ */ xa(function(e) {
			let r = n.reduce((t, { useScope: n, scopeName: r }) => {
				let i = n(e)[`__scope${r}`];
				return {
					...t,
					...i
				};
			}, {});
			return v.useMemo(() => ({ [`__scope${t.scopeName}`]: r }), [r]);
		}, "useComposedScopes");
	}, "createScope");
	return n.scopeName = t.scopeName, n;
}
xa(wa, "composeContextScopes");
// \0@oxc-project+runtime@0.162.0/helpers/esm/checkPrivateRedeclaration.js
function Ta(e, t) {
	if (t.has(e)) throw TypeError("Cannot initialize the same private elements twice on an object");
}
// \0@oxc-project+runtime@0.162.0/helpers/esm/classPrivateFieldInitSpec.js
function Ea(e, t, n) {
	Ta(e, t), t.set(e, n);
}
// \0@oxc-project+runtime@0.162.0/helpers/esm/assertClassBrand.js
function Da(e, t, n) {
	if (typeof e == "function" ? e === t : e.has(t)) return arguments.length < 3 ? t : n;
	throw TypeError("Private element is not present on this object");
}
// \0@oxc-project+runtime@0.162.0/helpers/esm/classPrivateFieldSet2.js
function Oa(e, t, n) {
	return e.set(Da(e, t), n), n;
}
// \0@oxc-project+runtime@0.162.0/helpers/esm/classPrivateFieldGet2.js
function ka(e, t) {
	return e.get(Da(e, t));
}
// node_modules/@radix-ui/react-use-layout-effect/dist/index.mjs
var Aa = globalThis?.document ? v.useLayoutEffect : () => {}, V, ja, Ma = Object.defineProperty, Na = (e, t) => Ma(e, "name", {
	value: t,
	configurable: !0
});
// @__NO_SIDE_EFFECTS__
function Pa(e) {
	let t = e + "CollectionProvider", [n, r] = /* @__PURE__ */ Ca(t), [i, a] = n(t, {
		collectionRef: { current: null },
		itemMap: /* @__PURE__ */ new Map()
	}), o = /* @__PURE__ */ Na((e) => {
		let { scope: t, children: n } = e, r = v.useRef(null), a = v.useRef(/* @__PURE__ */ new Map()).current;
		return /* @__PURE__ */ (0, I.jsx)(i, {
			scope: t,
			itemMap: a,
			collectionRef: r,
			children: n
		});
	}, "CollectionProvider");
	o.displayName = t;
	let s = e + "CollectionSlot", c = /* @__PURE__ */ Re(s), l = v.forwardRef((e, t) => {
		let { scope: n, children: r } = e, i = we(t, a(s, n).collectionRef);
		return /* @__PURE__ */ (0, I.jsx)(c, {
			ref: i,
			children: r
		});
	});
	l.displayName = s;
	let u = e + "CollectionItemSlot", d = "data-radix-collection-item", f = /* @__PURE__ */ Re(u), p = v.forwardRef((e, t) => {
		let { scope: n, children: r, ...i } = e, o = v.useRef(null), s = we(t, o), c = a(u, n);
		return v.useEffect(() => (c.itemMap.set(o, {
			ref: o,
			...i
		}), () => void c.itemMap.delete(o))), /* @__PURE__ */ (0, I.jsx)(f, {
			[d]: "",
			ref: s,
			children: r
		});
	});
	p.displayName = u;
	function m(t) {
		let n = a(e + "CollectionConsumer", t);
		return v.useCallback(() => {
			let e = n.collectionRef.current;
			if (!e) return [];
			let t = Array.from(e.querySelectorAll(`[${d}]`));
			return Array.from(n.itemMap.values()).sort((e, n) => t.indexOf(e.ref.current) - t.indexOf(n.ref.current));
		}, [n.collectionRef, n.itemMap]);
	}
	return Na(m, "useCollection"), [
		{
			Provider: o,
			Slot: l,
			ItemSlot: p
		},
		m,
		r
	];
}
Na(Pa, "createCollection");
var Fa = /* @__PURE__ */ new WeakMap(), Ia = (V = /* @__PURE__ */ new WeakMap(), ja = class e extends Map {
	constructor(e) {
		super(e), Ea(this, V, void 0), Oa(V, this, [...super.keys()]), Fa.set(this, !0);
	}
	set(e, t) {
		return Fa.get(this) && !this.has(e) && ka(V, this).push(e), super.set(e, t), this;
	}
	insert(e, t, n) {
		let r = this.has(t), i = r ? this.size : this.size + 1, a = za(e), o = a >= 0 ? Math.min(a, i - 1) : Math.max(i + a, 0);
		if (r ? ka(V, this).indexOf(t) === o : o === this.size) return this.set(t, n), this;
		let s = ka(V, this).filter((e) => e !== t);
		s.splice(o, 0, t);
		let c = s.map((e) => [e, e === t ? n : this.get(e)]);
		this.clear();
		for (let [e, t] of c) this.set(e, t);
		return this;
	}
	with(t, n, r) {
		let i = new e(this);
		return i.insert(t, n, r), i;
	}
	before(e) {
		let t = ka(V, this).indexOf(e) - 1;
		if (!(t < 0)) return this.entryAt(t);
	}
	setBefore(e, t, n) {
		let r = ka(V, this).indexOf(e);
		if (r === -1) return this;
		let i = ka(V, this).indexOf(t), a = i !== -1 && i < r ? r - 1 : r;
		return this.insert(a, t, n);
	}
	after(e) {
		let t = ka(V, this).indexOf(e);
		if (t = t === -1 || t === this.size - 1 ? -1 : t + 1, t !== -1) return this.entryAt(t);
	}
	setAfter(e, t, n) {
		let r = ka(V, this).indexOf(e);
		if (r === -1) return this;
		let i = ka(V, this).indexOf(t), a = i !== -1 && i <= r ? r : r + 1;
		return this.insert(a, t, n);
	}
	first() {
		return this.entryAt(0);
	}
	last() {
		return this.entryAt(-1);
	}
	clear() {
		return Oa(V, this, []), super.clear();
	}
	delete(e) {
		let t = super.delete(e);
		return t && ka(V, this).splice(ka(V, this).indexOf(e), 1), t;
	}
	deleteAt(e) {
		let t = this.keyAt(e);
		return t !== void 0 && this.delete(t);
	}
	at(e) {
		let t = La(ka(V, this), e);
		if (t !== void 0) return this.get(t);
	}
	entryAt(e) {
		let t = La(ka(V, this), e);
		if (t !== void 0) return [t, this.get(t)];
	}
	indexOf(e) {
		return ka(V, this).indexOf(e);
	}
	keyAt(e) {
		return La(ka(V, this), e);
	}
	from(e, t) {
		let n = this.indexOf(e);
		if (n === -1) return;
		let r = n + t;
		return r < 0 && (r = 0), r >= this.size && (r = this.size - 1), this.at(r);
	}
	keyFrom(e, t) {
		let n = this.indexOf(e);
		if (n === -1) return;
		let r = n + t;
		return r < 0 && (r = 0), r >= this.size && (r = this.size - 1), this.keyAt(r);
	}
	find(e, t) {
		let n = 0;
		for (let r of this) {
			if (Reflect.apply(e, t, [
				r,
				n,
				this
			])) return r;
			n++;
		}
	}
	findIndex(e, t) {
		let n = 0;
		for (let r of this) {
			if (Reflect.apply(e, t, [
				r,
				n,
				this
			])) return n;
			n++;
		}
		return -1;
	}
	filter(t, n) {
		let r = [], i = 0;
		for (let e of this) Reflect.apply(t, n, [
			e,
			i,
			this
		]) && r.push(e), i++;
		return new e(r);
	}
	map(t, n) {
		let r = [], i = 0;
		for (let e of this) r.push([e[0], Reflect.apply(t, n, [
			e,
			i,
			this
		])]), i++;
		return new e(r);
	}
	reduce(...e) {
		let [t, n] = e, r = e.length > 1;
		if (!r && this.size === 0) throw TypeError("Reduce of empty OrderedDict with no initial value");
		let i = 0, a = n;
		for (let e of this) a = i === 0 && !r ? e : Reflect.apply(t, this, [
			a,
			e,
			i,
			this
		]), i++;
		return a;
	}
	reduceRight(...e) {
		let [t, n] = e, r = e.length > 1;
		if (!r && this.size === 0) throw TypeError("Reduce of empty OrderedDict with no initial value");
		let i = n;
		for (let e = this.size - 1; e >= 0; e--) {
			let n = this.entryAt(e);
			i = e === this.size - 1 && !r ? n : Reflect.apply(t, this, [
				i,
				n,
				e,
				this
			]);
		}
		return i;
	}
	sort(e) {
		if (typeof e != "function") throw TypeError("OrderedDict.sort requires a compare function");
		let t = [...this.entries()].sort(e);
		this.clear();
		for (let [e, n] of t) this.set(e, n);
		return this;
	}
	toSorted(t) {
		if (typeof t != "function") throw TypeError("OrderedDict.toSorted requires a compare function");
		let n = [...this.entries()].sort(t);
		return new e(n);
	}
	toReversed() {
		let t = new e();
		for (let e = this.size - 1; e >= 0; e--) {
			let n = this.keyAt(e), r = this.get(n);
			t.set(n, r);
		}
		return t;
	}
	toSpliced(...t) {
		let n = [...this.entries()];
		return n.splice(...t), new e(n);
	}
	slice(t, n) {
		let r = new e();
		for (let e of ka(V, this).slice(t, n)) r.set(e, this.get(e));
		return r;
	}
	every(e, t) {
		let n = 0;
		for (let r of this) {
			if (!Reflect.apply(e, t, [
				r,
				n,
				this
			])) return !1;
			n++;
		}
		return !0;
	}
	some(e, t) {
		let n = 0;
		for (let r of this) {
			if (Reflect.apply(e, t, [
				r,
				n,
				this
			])) return !0;
			n++;
		}
		return !1;
	}
}, Na(ja, "OrderedDict"), ja);
function La(e, t) {
	if ("at" in Array.prototype) return Array.prototype.at.call(e, t);
	let n = Ra(e, t);
	return n === -1 ? void 0 : e[n];
}
Na(La, "at");
function Ra(e, t) {
	let n = e.length, r = za(t), i = r >= 0 ? r : n + r;
	return i < 0 || i >= n ? -1 : i;
}
Na(Ra, "toSafeIndex");
function za(e) {
	return e !== e || e === 0 ? 0 : Math.trunc(e);
}
Na(za, "toSafeInteger");
// @__NO_SIDE_EFFECTS__
function Ba(e) {
	let t = e + "CollectionProvider", [n, r] = /* @__PURE__ */ Ca(t), [i, a] = n(t);
	i.displayName = e + "CollectionStableContextProvider";
	let [o, s] = n(t);
	o.displayName = e + "CollectionStatefulContextProvider";
	let c = /* @__PURE__ */ Na(({ state: e, ...t }) => e ? /* @__PURE__ */ (0, I.jsx)(u, {
		...t,
		state: e
	}) : /* @__PURE__ */ (0, I.jsx)(l, { ...t }), "CollectionProvider");
	c.displayName = t;
	let l = /* @__PURE__ */ Na((e) => {
		let t = _();
		return /* @__PURE__ */ (0, I.jsx)(u, {
			...e,
			state: t
		});
	}, "CollectionInit");
	l.displayName = e + "CollectionInit";
	let u = /* @__PURE__ */ Na((e) => {
		let { scope: t, children: n, state: r } = e, a = v.useRef(null), [s, c] = v.useState(null), l = we(a, c), [u, d] = r, f = v.useRef(new Ia()), p = v.useCallback(() => {
			let e = f.current;
			return Ua(e) || e.sort(Wa), e;
		}, []);
		return v.useEffect(() => {
			if (!s) return;
			let e = Ga(() => {
				d((e) => {
					let t = e.toSorted(Wa);
					return t.some(([t], n) => e.keyAt(n) !== t) ? t : e;
				});
			});
			return e.observe(s, {
				childList: !0,
				subtree: !0
			}), () => {
				e.disconnect();
			};
		}, [s, d]), /* @__PURE__ */ (0, I.jsx)(i, {
			scope: t,
			collectionElementRef: l,
			collectionElementRefObject: a,
			getCollection: p,
			setCollection: d,
			registryRef: f,
			children: /* @__PURE__ */ (0, I.jsx)(o, {
				scope: t,
				collectionElement: s,
				collection: u,
				children: n
			})
		});
	}, "CollectionProviderImpl");
	u.displayName = e + "CollectionProviderImpl";
	let d = e + "CollectionSlot", f = /* @__PURE__ */ Re(d), p = v.forwardRef((e, t) => {
		let { scope: n, children: r } = e, i = we(t, a(d, n).collectionElementRef);
		return /* @__PURE__ */ (0, I.jsx)(f, {
			ref: i,
			children: r
		});
	});
	p.displayName = d;
	let m = e + "CollectionItemSlot", h = /* @__PURE__ */ Re(m), g = v.forwardRef((e, t) => {
		let { scope: n, children: r, ...i } = e, o = v.useRef(null), { setCollection: s, registryRef: c } = a(m, n), l = v.useRef(i);
		Va(l.current, i) || (l.current = i);
		let u = l.current, d = we(t, v.useCallback((e) => {
			let t = c.current;
			e ? t.set(e, {
				...l.current,
				element: e
			}) : o.current && t.delete(o.current);
		}, [c]), o);
		Aa(() => {
			let e = o.current, t = c.current;
			e && t.has(e) && t.set(e, {
				...u,
				element: e
			});
		}, [u, c]);
		let f = v.useRef(null);
		return v.useEffect(() => {
			let e = o.current, t = f.current;
			((t?.element ?? null) !== e || e && t?.itemData !== u) && (f.current = e ? {
				element: e,
				itemData: u
			} : null, s((n) => {
				let r = new Ia(n);
				return t && t.element !== e && r.delete(t.element), e && r.set(e, {
					...u,
					element: e
				}), r.sort(Wa);
			}));
		}), v.useEffect(() => () => {
			let e = f.current;
			f.current = null, e && s((t) => {
				if (!t.has(e.element)) return t;
				let n = new Ia(t);
				return n.delete(e.element), n;
			});
		}, [s]), /* @__PURE__ */ (0, I.jsx)(h, {
			"data-radix-collection-item": "",
			ref: d,
			children: r
		});
	});
	g.displayName = m;
	function _() {
		return v.useState(new Ia());
	}
	Na(_, "useInitCollection");
	function y(t) {
		let { collection: n } = s(e + "CollectionConsumer", t);
		return n;
	}
	Na(y, "useCollection");
	function b(t) {
		let { getCollection: n } = a(e + "CollectionConsumer", t);
		return n;
	}
	return Na(b, "useGetCollection"), [{
		Provider: c,
		Slot: p,
		ItemSlot: g
	}, {
		createCollectionScope: r,
		useCollection: y,
		useGetCollection: b,
		useInitCollection: _
	}];
}
Na(Ba, "createCollection");
function Va(e, t) {
	if (e === t) return !0;
	if (typeof e != "object" || typeof t != "object" || e == null || t == null) return !1;
	let n = Object.keys(e), r = Object.keys(t);
	if (n.length !== r.length) return !1;
	for (let r of n) if (!Object.prototype.hasOwnProperty.call(t, r) || e[r] !== t[r]) return !1;
	return !0;
}
Na(Va, "shallowEqual");
function Ha(e, t) {
	return !!(t.compareDocumentPosition(e) & Node.DOCUMENT_POSITION_PRECEDING);
}
Na(Ha, "isElementPreceding");
function Ua(e) {
	let t;
	for (let n of e.keys()) {
		if (t) {
			let e = t.compareDocumentPosition(n);
			if (!(e & Node.DOCUMENT_POSITION_DISCONNECTED) && e & Node.DOCUMENT_POSITION_PRECEDING) return !1;
		}
		t = n;
	}
	return !0;
}
Na(Ua, "isInDocumentOrder");
function Wa(e, t) {
	return !e[1].element || !t[1].element ? 0 : Ha(e[1].element, t[1].element) ? -1 : 1;
}
Na(Wa, "sortByDocumentPosition");
function Ga(e) {
	return new MutationObserver((t) => {
		for (let n of t) if (n.type === "childList") {
			e();
			return;
		}
	});
}
Na(Ga, "getChildListObserver");
// node_modules/@radix-ui/utils/dist/can-use-dom.mjs
var Ka = !!(typeof window < "u" && window.document && window.document.createElement), qa = Object.defineProperty, Ja = (e, t) => qa(e, "name", {
	value: t,
	configurable: !0
});
function Ya(e, t, { checkForDefaultPrevented: n = !0 } = {}) {
	return /* @__PURE__ */ Ja(function(r) {
		if (e?.(r), n === !1 || !r || !r.defaultPrevented) return t?.(r);
	}, "handleEvent");
}
Ja(Ya, "composeEventHandlers");
function Xa(e) {
	if (!Ka) throw Error("Cannot access window outside of the DOM");
	return e?.ownerDocument?.defaultView ?? window;
}
Ja(Xa, "getOwnerWindow");
function Za(e) {
	if (!Ka) throw Error("Cannot access document outside of the DOM");
	return e?.ownerDocument ?? document;
}
Ja(Za, "getOwnerDocument");
function Qa(e, t = !1) {
	let { activeElement: n } = Za(e);
	if (!n?.nodeName) return null;
	if ($a(n) && n.contentDocument) return Qa(n.contentDocument.body, t);
	if (t) {
		let e = n.getAttribute("aria-activedescendant");
		if (e) {
			let t = Za(n).getElementById(e);
			if (t) return t;
		}
	}
	return n;
}
Ja(Qa, "getActiveElement");
function $a(e) {
	return e.tagName === "IFRAME";
}
Ja($a, "isFrame");
// node_modules/@radix-ui/react-use-effect-event/dist/index.mjs
var eo = Object.defineProperty, to = (e, t) => eo(e, "name", {
	value: t,
	configurable: !0
}), no = v.useEffectEvent, ro = v.useInsertionEffect;
function io(e) {
	if (typeof no == "function") return no(e);
	let t = v.useRef(() => {
		throw Error("Cannot call an event handler while rendering.");
	});
	return typeof ro == "function" ? ro(() => {
		t.current = e;
	}) : Aa(() => {
		t.current = e;
	}), v.useMemo(() => ((...e) => t.current?.(...e)), []);
}
to(io, "useEffectEvent");
// node_modules/@radix-ui/react-use-controllable-state/dist/index.mjs
var ao = Object.defineProperty, oo = (e, t) => ao(e, "name", {
	value: t,
	configurable: !0
}), so = v.useInsertionEffect || Aa;
function co({ prop: e, defaultProp: t, onChange: n = /* @__PURE__ */ oo(() => {}, "onChange"), caller: r }) {
	let [i, a, o] = lo({
		defaultProp: t,
		onChange: n
	}), s = e !== void 0;
	return [s ? e : i, v.useCallback((t) => {
		if (s) {
			let n = uo(t) ? t(e) : t;
			n !== e && o.current?.(n);
		} else a(t);
	}, [
		s,
		e,
		a,
		o
	])];
}
oo(co, "useControllableState");
function lo({ defaultProp: e, onChange: t }) {
	let [n, r] = v.useState(e), i = v.useRef(n), a = v.useRef(t);
	return so(() => {
		a.current = t;
	}, [t]), v.useEffect(() => {
		i.current !== n && (a.current?.(n), i.current = n);
	}, [n, i]), [
		n,
		r,
		a
	];
}
oo(lo, "useUncontrolledState");
function uo(e) {
	return typeof e == "function";
}
oo(uo, "isFunction");
var fo = Symbol("RADIX:SYNC_STATE");
function po(e, t, n, r) {
	let { prop: i, defaultProp: a, onChange: o, caller: s } = t, c = i !== void 0, l = io(o), u = [{
		...n,
		state: a
	}];
	r && u.push(r);
	let [d, f] = v.useReducer((t, n) => {
		if (n.type === fo) return {
			...t,
			state: n.state
		};
		let r = e(t, n);
		return c && !Object.is(r.state, t.state) && l(r.state), r;
	}, ...u), p = d.state, m = v.useRef(p);
	v.useEffect(() => {
		m.current !== p && (m.current = p, c || l(p));
	}, [
		p,
		m,
		c
	]);
	let h = v.useMemo(() => i === void 0 ? d : {
		...d,
		state: i
	}, [d, i]);
	return v.useEffect(() => {
		c && !Object.is(i, d.state) && f({
			type: fo,
			state: i
		});
	}, [
		i,
		d.state,
		c
	]), [h, f];
}
oo(po, "useControllableStateReducer");
// node_modules/@radix-ui/react-presence/dist/index.mjs
var mo = Object.defineProperty, ho = (e, t) => mo(e, "name", {
	value: t,
	configurable: !0
});
function go(e, t) {
	return v.useReducer((e, n) => t[e][n] ?? e, e);
}
ho(go, "useStateMachine");
var _o = /* @__PURE__ */ ho((e) => {
	let { present: t, children: n } = e, r = vo(t), i = typeof n == "function" ? n({ present: r.isPresent }) : v.Children.only(n), a = bo(r.ref, So(i));
	return typeof n == "function" || r.isPresent ? v.cloneElement(i, { ref: a }) : null;
}, "Presence");
function vo(e) {
	let [t, n] = v.useState(), r = v.useRef(null), i = v.useRef(e), a = v.useRef("none"), o = v.useRef(void 0), [s, c] = go(e ? "mounted" : "unmounted", {
		mounted: {
			UNMOUNT: "unmounted",
			ANIMATION_OUT: "unmountSuspended"
		},
		unmountSuspended: {
			MOUNT: "mounted",
			ANIMATION_END: "unmounted"
		},
		unmounted: { MOUNT: "mounted" }
	});
	return v.useEffect(() => {
		s === "mounted" ? (a.current = o.current ?? xo(r.current), o.current = void 0) : a.current = "none";
	}, [s]), Aa(() => {
		let t = r.current, n = i.current;
		if (n !== e) {
			let r = a.current, s = xo(t);
			e ? (o.current = s, c("MOUNT")) : s === "none" || t?.display === "none" ? c("UNMOUNT") : c(n && r !== s ? "ANIMATION_OUT" : "UNMOUNT"), i.current = e;
		}
	}, [e, c]), Aa(() => {
		if (t) {
			let e, n = t.ownerDocument.defaultView ?? window, o = /* @__PURE__ */ ho((a) => {
				let o = xo(r.current).includes(CSS.escape(a.animationName));
				if (a.target === t && o && (c("ANIMATION_END"), !i.current)) {
					let r = t.style.animationFillMode;
					t.style.animationFillMode = "forwards", e = n.setTimeout(() => {
						t.style.animationFillMode === "forwards" && (t.style.animationFillMode = r);
					});
				}
			}, "handleAnimationEnd"), s = /* @__PURE__ */ ho((e) => {
				e.target === t && (a.current = xo(r.current));
			}, "handleAnimationStart");
			return t.addEventListener("animationstart", s), t.addEventListener("animationcancel", o), t.addEventListener("animationend", o), () => {
				n.clearTimeout(e), t.removeEventListener("animationstart", s), t.removeEventListener("animationcancel", o), t.removeEventListener("animationend", o);
			};
		}
		c("ANIMATION_END");
	}, [t, c]), {
		isPresent: ["mounted", "unmountSuspended"].includes(s),
		ref: v.useCallback((e) => {
			if (e) {
				let t = getComputedStyle(e);
				r.current = t, o.current = xo(t);
			} else r.current = null;
			n(e);
		}, [])
	};
}
ho(vo, "usePresence");
function yo(e, t) {
	if (typeof e == "function") return e(t);
	e != null && (e.current = t);
}
ho(yo, "setRef");
function bo(...e) {
	let t = v.useRef(e);
	return t.current = e, v.useCallback((e) => {
		let n = t.current, r = !1, i = n.map((t) => {
			let n = yo(t, e);
			return !r && typeof n == "function" && (r = !0), n;
		});
		if (r) return () => {
			for (let e = 0; e < i.length; e++) {
				let t = i[e];
				typeof t == "function" ? t() : yo(n[e], null);
			}
		};
	}, []);
}
ho(bo, "useStableComposedRefs");
function xo(e) {
	return e?.animationName || "none";
}
ho(xo, "getAnimationName");
function So(e) {
	let t = Object.getOwnPropertyDescriptor(e.props, "ref")?.get, n = t && "isReactWarning" in t && t.isReactWarning;
	return n ? e.ref : (t = Object.getOwnPropertyDescriptor(e, "ref")?.get, (n = t && "isReactWarning" in t && t.isReactWarning) ? e.props.ref : e.props.ref || e.ref);
}
ho(So, "getElementRef");
// node_modules/@radix-ui/react-id/dist/index.mjs
var Co = Object.defineProperty, wo = (e, t) => Co(e, "name", {
	value: t,
	configurable: !0
}), To = v.useId || (() => void 0), Eo = 0;
function Do(e) {
	let [t, n] = v.useState(To());
	return Aa(() => {
		e || n((e) => e ?? String(Eo++));
	}, [e]), e || (t ? `radix-${t}` : "");
}
wo(Do, "useId");
// node_modules/@radix-ui/react-direction/dist/index.mjs
var Oo = Object.defineProperty, ko = (e, t) => Oo(e, "name", {
	value: t,
	configurable: !0
}), Ao = {
	LTR: "ltr",
	RTL: "rtl"
}, jo = v.createContext(void 0);
function Mo(e) {
	let t = v.useContext(jo);
	return e || t || Ao.LTR;
}
ko(Mo, "useDirection");
// node_modules/@radix-ui/react-use-callback-ref/dist/index.mjs
var No = Object.defineProperty, Po = (e, t) => No(e, "name", {
	value: t,
	configurable: !0
}), Fo = v.useInsertionEffect;
function Io(e) {
	let t = v.useRef(e);
	return typeof Fo == "function" ? Fo(() => {
		t.current = e;
	}) : Aa(() => {
		t.current = e;
	}), v.useMemo(() => ((...e) => t.current?.(...e)), []);
}
Po(Io, "useCallbackRef");
// node_modules/@radix-ui/react-use-is-hydrated/dist/index.mjs
var Lo = Object.defineProperty, Ro = (e, t) => Lo(e, "name", {
	value: t,
	configurable: !0
}), zo = !1;
function Bo() {
	let [e, t] = v.useState(zo);
	return v.useEffect(() => {
		zo || (zo = !0, t(!0));
	}, []), e;
}
Ro(Bo, "useIsHydrated");
var Vo = v.useSyncExternalStore;
function H() {
	return () => {};
}
Ro(H, "subscribe");
function U() {
	return Vo(H, () => !0, () => !1);
}
Ro(U, "useIsHydratedModern");
var Ho = typeof Vo == "function" ? U : Bo, Uo = Object.defineProperty, Wo = (e, t) => Uo(e, "name", {
	value: t,
	configurable: !0
}), Go = "rovingFocusGroup.onEntryFocus", Ko = {
	bubbles: !1,
	cancelable: !0
}, qo = "RovingFocusGroup", [Jo, Yo, Xo] = /* @__PURE__ */ Pa(qo), [Zo, Qo] = /* @__PURE__ */ Ca(qo, [Xo]), $o = {
	Vertical: "vertical",
	Horizontal: "horizontal"
}, es = {
	LTR: "ltr",
	RTL: "rtl"
}, [ts, ns] = Zo(qo), rs = /* @__PURE__ */ v.forwardRef(/* @__PURE__ */ Wo(function(e, t) {
	return /* @__PURE__ */ (0, I.jsx)(Jo.Provider, {
		scope: e.__scopeRovingFocusGroup,
		children: /* @__PURE__ */ (0, I.jsx)(Jo.Slot, {
			scope: e.__scopeRovingFocusGroup,
			children: /* @__PURE__ */ (0, I.jsx)(is, {
				...e,
				ref: t
			})
		})
	});
}, "RovingFocusGroup")), is = /* @__PURE__ */ v.forwardRef(/* @__PURE__ */ Wo(function(e, t) {
	let { __scopeRovingFocusGroup: n, orientation: r, loop: i = !1, dir: a, currentTabStopId: o, defaultCurrentTabStopId: s, onCurrentTabStopIdChange: c, onEntryFocus: l, preventScrollOnEntryFocus: u = !1, ...d } = e, f = v.useRef(null), p = we(t, f), m = Mo(a), [h, g] = co({
		prop: o,
		defaultProp: s ?? null,
		onChange: c,
		caller: qo
	}), [_, y] = v.useState(!1), b = Io(l), x = Yo(n), S = v.useRef(!1), [ee, C] = v.useState(0);
	return v.useEffect(() => {
		let e = f.current;
		if (e) return e.addEventListener(Go, b), () => e.removeEventListener(Go, b);
	}, [b]), /* @__PURE__ */ (0, I.jsx)(ts, {
		scope: n,
		orientation: r,
		dir: m,
		loop: i,
		currentTabStopId: h,
		onItemFocus: v.useCallback((e) => g(e), [g]),
		onItemShiftTab: v.useCallback(() => y(!0), []),
		onFocusableItemAdd: v.useCallback(() => C((e) => e + 1), []),
		onFocusableItemRemove: v.useCallback(() => C((e) => e - 1), []),
		children: /* @__PURE__ */ (0, I.jsx)(va.div, {
			tabIndex: _ || ee === 0 ? -1 : 0,
			"data-orientation": r,
			...d,
			ref: p,
			style: {
				outline: "none",
				...e.style
			},
			onMouseDown: Ya(e.onMouseDown, () => {
				S.current = !0;
			}),
			onFocus: Ya(e.onFocus, (e) => {
				let t = !S.current;
				if (e.target === e.currentTarget && t && !_) {
					let t = new CustomEvent(Go, Ko);
					if (e.currentTarget.dispatchEvent(t), !t.defaultPrevented) {
						let e = x().filter((e) => e.focusable);
						us([
							e.find((e) => e.active),
							e.find((e) => e.id === h),
							...e
						].filter(Boolean).map((e) => e.ref.current), u);
					}
				}
				S.current = !1;
			}),
			onBlur: Ya(e.onBlur, () => y(!1))
		})
	});
}, "RovingFocusGroupImpl")), as = "RovingFocusGroupItem", os = /* @__PURE__ */ v.forwardRef(/* @__PURE__ */ Wo(function(e, t) {
	let { __scopeRovingFocusGroup: n, focusable: r = !0, active: i = !1, tabStopId: a, children: o, ...s } = e, c = Do(), l = a || c, u = ns(as, n), d = u.currentTabStopId === l, f = Yo(n), { onFocusableItemAdd: p, onFocusableItemRemove: m, currentTabStopId: h } = u, g = Ho();
	return Aa(() => {
		if (g && r) return p(), () => m();
	}, [
		g,
		r,
		p,
		m
	]), v.useEffect(() => {
		if (!g && r) return p(), () => m();
	}, [
		g,
		r,
		p,
		m
	]), /* @__PURE__ */ (0, I.jsx)(Jo.ItemSlot, {
		scope: n,
		id: l,
		focusable: r,
		active: i,
		children: /* @__PURE__ */ (0, I.jsx)(va.span, {
			tabIndex: d ? 0 : -1,
			"data-orientation": u.orientation,
			...s,
			ref: t,
			onMouseDown: Ya(e.onMouseDown, (e) => {
				r ? u.onItemFocus(l) : e.preventDefault();
			}),
			onFocus: Ya(e.onFocus, () => u.onItemFocus(l)),
			onKeyDown: Ya(e.onKeyDown, (e) => {
				if (e.key === "Tab" && e.shiftKey) {
					u.onItemShiftTab();
					return;
				}
				if (e.target !== e.currentTarget) return;
				let t = ls(e, u.orientation, u.dir);
				if (t !== void 0) {
					if (e.metaKey || e.ctrlKey || e.altKey || e.shiftKey) return;
					e.preventDefault();
					let n = f().filter((e) => e.focusable).map((e) => e.ref.current);
					if (t === "last") n.reverse();
					else if (t === "prev" || t === "next") {
						t === "prev" && n.reverse();
						let r = n.indexOf(e.currentTarget);
						n = u.loop ? ds(n, r + 1) : n.slice(r + 1);
					}
					setTimeout(() => us(n));
				}
			}),
			children: typeof o == "function" ? o({
				isCurrentTabStop: d,
				hasTabStop: h != null
			}) : o
		})
	});
}, "RovingFocusGroupItem")), ss = {
	ArrowLeft: "prev",
	ArrowUp: "prev",
	ArrowRight: "next",
	ArrowDown: "next",
	PageUp: "first",
	Home: "first",
	PageDown: "last",
	End: "last"
};
function cs(e, t) {
	return t === es.RTL ? e === "ArrowLeft" ? "ArrowRight" : e === "ArrowRight" ? "ArrowLeft" : e : e;
}
Wo(cs, "getDirectionAwareKey");
function ls(e, t, n) {
	let r = cs(e.key, n);
	if (!(t === $o.Vertical && ["ArrowLeft", "ArrowRight"].includes(r)) && !(t === $o.Horizontal && ["ArrowUp", "ArrowDown"].includes(r))) return ss[r];
}
Wo(ls, "getFocusIntent");
function us(e, t = !1) {
	let n = document.activeElement;
	for (let r of e) if (r === n || (r.focus({ preventScroll: t }), document.activeElement !== n)) return;
}
Wo(us, "focusFirst");
function ds(e, t) {
	return e.map((n, r) => e[(t + r) % e.length]);
}
Wo(ds, "wrapArray");
// node_modules/@radix-ui/react-tabs/dist/index.mjs
var fs = Object.defineProperty, ps = (e, t) => fs(e, "name", {
	value: t,
	configurable: !0
}), ms = {
	Automatic: "automatic",
	Manual: "manual"
}, hs = "Tabs", [gs, _s] = /* @__PURE__ */ Ca(hs, [Qo]), vs = Qo(), [ys, bs] = gs(hs), xs = /* @__PURE__ */ v.forwardRef(/* @__PURE__ */ ps(function(e, t) {
	let { __scopeTabs: n, value: r, onValueChange: i, defaultValue: a, orientation: o = "horizontal", dir: s, activationMode: c = ms.Automatic, ...l } = e, u = Mo(s), [d, f] = co({
		prop: r,
		onChange: i,
		defaultProp: a ?? "",
		caller: hs
	});
	return /* @__PURE__ */ (0, I.jsx)(ys, {
		scope: n,
		baseId: Do(),
		value: d,
		onValueChange: f,
		orientation: o,
		dir: u,
		activationMode: c,
		children: /* @__PURE__ */ (0, I.jsx)(va.div, {
			dir: u,
			"data-orientation": o,
			...l,
			ref: t
		})
	});
}, "Tabs")), Ss = "TabsList", Cs = /* @__PURE__ */ v.forwardRef(/* @__PURE__ */ ps(function(e, t) {
	let { __scopeTabs: n, loop: r = !0, ...i } = e, a = bs(Ss, n), o = vs(n);
	return /* @__PURE__ */ (0, I.jsx)(rs, {
		asChild: !0,
		...o,
		orientation: a.orientation,
		dir: a.dir,
		loop: r,
		children: /* @__PURE__ */ (0, I.jsx)(va.div, {
			role: "tablist",
			"aria-orientation": a.orientation,
			...i,
			ref: t
		})
	});
}, "TabsList")), ws = "TabsTrigger", Ts = /* @__PURE__ */ v.forwardRef(/* @__PURE__ */ ps(function(e, t) {
	let { __scopeTabs: n, value: r, disabled: i = !1, ...a } = e, o = bs(ws, n), s = vs(n), c = Os(o.baseId, r), l = ks(o.baseId, r), u = r === o.value;
	return /* @__PURE__ */ (0, I.jsx)(os, {
		asChild: !0,
		...s,
		focusable: !i,
		active: u,
		children: /* @__PURE__ */ (0, I.jsx)(va.button, {
			type: "button",
			role: "tab",
			"aria-selected": u,
			"aria-controls": l,
			"data-state": u ? "active" : "inactive",
			"data-disabled": i ? "" : void 0,
			disabled: i,
			id: c,
			...a,
			ref: t,
			onMouseDown: Ya(e.onMouseDown, (e) => {
				!i && e.button === 0 && e.ctrlKey === !1 ? (e.currentTarget.focus(), o.onValueChange(r)) : e.preventDefault();
			}),
			onKeyDown: Ya(e.onKeyDown, (e) => {
				i || e.target !== e.currentTarget || [" ", "Enter"].includes(e.key) && o.onValueChange(r);
			}),
			onFocus: Ya(e.onFocus, () => {
				let e = o.activationMode !== ms.Manual;
				!u && !i && e && o.onValueChange(r);
			})
		})
	});
}, "TabsTrigger")), Es = "TabsContent", Ds = /* @__PURE__ */ v.forwardRef(/* @__PURE__ */ ps(function(e, t) {
	let { __scopeTabs: n, value: r, forceMount: i, children: a, ...o } = e, s = bs(Es, n), c = Os(s.baseId, r), l = ks(s.baseId, r), u = r === s.value, d = v.useRef(u);
	return v.useEffect(() => {
		let e = requestAnimationFrame(() => d.current = !1);
		return () => cancelAnimationFrame(e);
	}, []), /* @__PURE__ */ (0, I.jsx)(_o, {
		present: i || u,
		children: ({ present: n }) => /* @__PURE__ */ (0, I.jsx)(va.div, {
			"data-state": u ? "active" : "inactive",
			"data-orientation": s.orientation,
			role: "tabpanel",
			"aria-labelledby": c,
			hidden: !n,
			id: l,
			tabIndex: 0,
			...o,
			ref: t,
			style: {
				...e.style,
				animationDuration: d.current ? "0s" : void 0
			},
			children: n && a
		})
	});
}, "TabsContent"));
function Os(e, t) {
	return `${e}-trigger-${t}`;
}
ps(Os, "makeTriggerId");
function ks(e, t) {
	return `${e}-content-${t}`;
}
ps(ks, "makeContentId");
// node_modules/@animate-ui/react/dist/primitives/radix-ui/tabs/tabs.js
var [As, js] = Zr("Tabs.Root");
function Ms({ value: e, defaultValue: t, onValueChange: n, ...r }) {
	let i = e !== void 0, [a, o] = v.useState(t), s = i ? e : a, c = (e) => {
		i || o(e), n?.(e);
	};
	return /* @__PURE__ */ (0, I.jsx)(As, {
		value: { value: s },
		children: /* @__PURE__ */ (0, I.jsx)(Kr, { children: /* @__PURE__ */ (0, I.jsx)(xs, {
			...r,
			value: s ?? "",
			onValueChange: c
		}) })
	});
}
function Ns({ ref: e, transition: t, children: n, ...r }) {
	let [i, a] = v.useState(null), { indicator: o, listProps: s } = Ri(i, {
		transition: t,
		enabled: !r.asChild
	});
	return /* @__PURE__ */ (0, I.jsx)(Cs, {
		...r,
		...s,
		ref: (t) => {
			if (a(t), typeof e == "function") return e(t);
			e && (e.current = t);
		},
		children: r.asChild ? n : /* @__PURE__ */ (0, I.jsxs)(I.Fragment, { children: [o, n] })
	});
}
function Ps(e) {
	return /* @__PURE__ */ (0, I.jsx)(Ts, {
		[Ai]: "",
		...e
	});
}
function Fs({ ref: e, forceMount: t, hidden: n, inert: r, transition: i, exitTransition: a, ...o }) {
	let { value: s } = js(), c = s === o.value, { ref: l, waiting: u, leaving: d } = ha(c, {
		transition: i,
		exitTransition: a
	});
	return /* @__PURE__ */ (0, I.jsx)(Ds, {
		...o,
		ref: (t) => {
			if (l.current = t, typeof e == "function") return e(t);
			e && (e.current = t);
		},
		forceMount: t || d ? !0 : void 0,
		hidden: n || u || !c && !d || void 0,
		inert: r || d || void 0
	});
}
Ms.displayName = "Tabs", Ns.displayName = "TabsList", Ps.displayName = "TabsTrigger", Fs.displayName = "TabsContent";
// src/components/ui/tabs.jsx
var Is = Ms, Ls = y.forwardRef(({ className: e, ...t }, n) => /* @__PURE__ */ (0, I.jsx)(Ns, {
	ref: n,
	className: F("inline-flex h-9 items-center justify-center rounded-lg bg-muted p-1 text-muted-foreground", e),
	...t
}));
Ls.displayName = Ns.displayName;
var Rs = y.forwardRef(({ className: e, ...t }, n) => /* @__PURE__ */ (0, I.jsx)(Ps, {
	ref: n,
	className: F("inline-flex cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-md px-3 py-1.5 text-sm font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50 data-[state=active]:bg-background data-[state=active]:text-foreground data-[state=active]:shadow-sm", e),
	...t
}));
Rs.displayName = Ps.displayName;
var zs = y.forwardRef(({ className: e, ...t }, n) => /* @__PURE__ */ (0, I.jsx)(Fs, {
	ref: n,
	className: F("mt-2 focus-visible:outline-none", e),
	...t
}));
zs.displayName = Fs.displayName;
// src/admin/lib.js
var Bs = "https://muovi-bologna-push.zeno-astolfi12.workers.dev", Vs = "tperzc_admin_v1", Hs = [
	"panoramica",
	"config",
	"servizi",
	"notifica",
	"dati"
], Us = 3e5, Ws = [
	["notizie", "Notizie TPER"],
	["deviazioni", "Deviazioni"],
	["serviziSpeciali", "Servizi speciali"],
	["meteo", "Meteo nel percorso"],
	["zone", "Zone tariffarie"],
	["voce", "Voce di navigazione"],
	["accessibilita", "Accessibilità"]
];
function W(e) {
	return Number(e) || 0;
}
function Gs(e, t, n) {
	return e === 1 ? t : n;
}
function Ks(e) {
	let t = new Date(Number(e));
	return Number.isNaN(t.getTime()) ? "–" : t.toLocaleString("it-IT", {
		day: "2-digit",
		month: "2-digit",
		hour: "2-digit",
		minute: "2-digit"
	});
}
function qs(e) {
	let t = new Date(Number(e));
	return Number.isNaN(t.getTime()) ? "–" : t.toLocaleTimeString("it-IT", {
		hour: "2-digit",
		minute: "2-digit"
	});
}
function Js(e) {
	let t = String(e || "").split("-");
	return t.length === 3 ? t[2] + "/" + t[1] + "/" + t[0] : "–";
}
function Ys(e) {
	let t = W(e);
	return t < 1024 ? t + " B" : t < 1048576 ? (t / 1024).toFixed(1).replace(".", ",") + " KB" : (t / 1048576).toFixed(1).replace(".", ",") + " MB";
}
function Xs() {
	try {
		return sessionStorage.getItem("tperzc_admin_v1") || "";
	} catch {
		return "";
	}
}
function Zs(e) {
	try {
		e ? sessionStorage.setItem(Vs, e) : sessionStorage.removeItem(Vs);
	} catch {}
}
function Qs(e) {
	return e === 0 ? "Worker non raggiungibile. Controlla la rete." : e === 401 ? "Password errata." : e === 403 ? "Origine non consentita: controlla ORIGIN nel Worker." : e === 404 ? "Risorsa non disponibile." : e === 429 ? "Troppi tentativi. Aspetta cinque minuti." : e === 503 ? "Worker non configurato: manca la password di amministrazione." : e === 502 ? "Servizi non leggibili: controlla ORIGIN nel Worker e che l'app sia online." : "Errore " + e + ".";
}
async function $s(e, t) {
	let n = t || {}, r = new AbortController(), i = setTimeout(() => r.abort(), n.timeout || 2e4), a = {};
	n.corpo && (a["content-type"] = "application/json");
	let o = n.password == null ? Xs() : n.password;
	o && (a.authorization = "Bearer " + o);
	try {
		let t = await fetch(Bs + e, {
			method: n.metodo || "GET",
			headers: a,
			body: n.corpo ? JSON.stringify(n.corpo) : void 0,
			signal: r.signal
		}), i = null;
		try {
			i = await t.json();
		} catch {
			i = null;
		}
		return {
			stato: t.status,
			dati: i
		};
	} catch {
		return {
			stato: 0,
			dati: null
		};
	} finally {
		clearTimeout(i);
	}
}
function ec() {
	let e = String(location.hash || "").replace(/^#/, "");
	return Hs.indexOf(e) === -1 ? "panoramica" : e;
}
function tc() {
	return {
		banner: {
			attivo: !1,
			testo: "",
			etichetta: "",
			tipo: "info",
			link: ""
		},
		manutenzione: {
			attiva: !1,
			testo: "",
			finoA: ""
		},
		funzioni: {
			notizie: !0,
			deviazioni: !0,
			serviziSpeciali: !0,
			meteo: !0,
			zone: !0,
			voce: !0,
			accessibilita: !0
		},
		predefiniti: {
			tema: "auto",
			testo: "normale",
			contrasto: "auto"
		}
	};
}
function nc(e) {
	let t = e || {}, n = t.banner || {}, r = t.manutenzione || {}, i = t.funzioni || {}, a = t.predefiniti || {}, o = tc();
	return o.banner = {
		attivo: n.attivo === !0,
		testo: n.testo || "",
		etichetta: n.etichetta || "",
		tipo: n.tipo || "info",
		link: n.link || ""
	}, o.manutenzione = {
		attiva: r.attiva === !0,
		testo: r.testo || "",
		finoA: r.finoA || ""
	}, Ws.forEach(([e]) => {
		o.funzioni[e] = i[e] !== !1;
	}), o.predefiniti = {
		tema: a.tema || "auto",
		testo: a.testo || "normale",
		contrasto: a.contrasto || "auto"
	}, o;
}
function rc(e) {
	let t = {};
	Ws.forEach(([n]) => {
		t[n] = e && e.funzioni ? e.funzioni[n] !== !1 : !0;
	});
	let n = e && e.banner || {}, r = e && e.manutenzione || {}, i = e && e.predefiniti || {};
	return {
		banner: {
			attivo: n.attivo === !0,
			testo: String(n.testo == null ? "" : n.testo).trim(),
			etichetta: String(n.etichetta == null ? "" : n.etichetta).trim(),
			tipo: n.tipo || "info",
			link: String(n.link == null ? "" : n.link).trim()
		},
		manutenzione: {
			attiva: r.attiva === !0,
			testo: String(r.testo == null ? "" : r.testo).trim(),
			finoA: String(r.finoA == null ? "" : r.finoA).trim()
		},
		funzioni: t,
		predefiniti: {
			tema: i.tema || "auto",
			testo: i.testo || "normale",
			contrasto: i.contrasto || "auto"
		}
	};
}
var ic = {
	info: "Informazione",
	avviso: "Avviso",
	urgente: "Urgente"
};
function ac(e) {
	return !e || e.stops === "all" ? "all" : Array.isArray(e.stops) ? e.stops.join(", ") : "all";
}
function oc(e) {
	let t = e || {}, n = t.window || {}, r = t.destinationStop && typeof t.destinationStop == "object" ? t.destinationStop : {}, i = {};
	return Object.keys(t).forEach((e) => {
		[
			"id",
			"enabled",
			"name",
			"color",
			"badge",
			"window",
			"stops",
			"runs",
			"note",
			"destination",
			"origin",
			"originStop",
			"keywords",
			"destinationStop"
		].indexOf(e) === -1 && (i[e] = t[e]);
	}), {
		id: t.id || "",
		enabled: t.enabled === !0,
		name: t.name || "",
		color: t.color || "#000000",
		badge: t.badge || "",
		from: n.from || "",
		to: n.to || "",
		note: t.note || "",
		destination: t.destination || "",
		origin: t.origin || "",
		originStop: t.originStop || "",
		keywords: Array.isArray(t.keywords) ? t.keywords.join(", ") : "",
		stops: ac(t),
		dsId: r.id || "",
		dsNome: r.nome || "",
		dsTipo: r.tipo || "bus",
		dsZona: r.zona || "",
		dsLat: r.lat == null ? "" : String(r.lat),
		dsLon: r.lon == null ? "" : String(r.lon),
		dsIndirizzo: r.indirizzo || "",
		runs: Array.isArray(t.runs) ? t.runs.map((e) => ({
			departure: e && e.departure || "",
			arrivo: e && e.arrivo || "",
			note: e && e.note || ""
		})) : [],
		extra: i
	};
}
function sc(e) {
	let t = Object.assign({}, e.extra || {});
	t.enabled = e.enabled === !0, t.id = String(e.id || "").trim(), t.name = String(e.name || "").trim(), t.window = {
		from: String(e.from || "").trim(),
		to: String(e.to || "").trim()
	}, t.badge = String(e.badge || "").trim(), t.color = String(e.color || "").trim(), t.note = String(e.note || "").trim(), t.destination = String(e.destination || "").trim(), t.origin = String(e.origin || "").trim(), t.originStop = String(e.originStop || "").trim(), t.keywords = String(e.keywords || "").split(",").map((e) => e.trim()).filter(Boolean);
	let n = String(e.stops || "").trim();
	t.stops = n.toLowerCase() === "all" || !n ? "all" : n.split(",").map((e) => e.trim()).filter(Boolean);
	let r = String(e.dsId || "").trim(), i = String(e.dsNome || "").trim();
	return r || i ? t.destinationStop = {
		id: r,
		nome: i,
		tipo: String(e.dsTipo || "").trim() || "bus",
		zona: String(e.dsZona || "").trim(),
		lat: Number(e.dsLat),
		lon: Number(e.dsLon),
		indirizzo: String(e.dsIndirizzo || "").trim()
	} : delete t.destinationStop, t.runs = (Array.isArray(e.runs) ? e.runs : []).map((e) => {
		let t = e || {}, n = { departure: String(t.departure || "").trim() }, r = String(t.note || "").trim(), i = String(t.arrivo || "").trim();
		return r && (n.note = r), i && (n.arrivo = i), n;
	}).filter((e) => e.departure), t;
}
function cc(e) {
	return (Array.isArray(e) ? e : []).map(sc);
}
function lc(e) {
	let t = /* @__PURE__ */ new Set();
	return e.every((e) => {
		if (!e.name || !/^[A-Za-z0-9][A-Za-z0-9_-]{0,31}$/.test(e.id) || t.has(e.id) || (t.add(e.id), !/^\d{2}-\d{2}$/.test(e.window.from) || !/^\d{2}-\d{2}$/.test(e.window.to)) || e.runs.some((e) => !/^\d{2}-\d{2}T\d{2}:\d{2}$/.test(e.departure))) return !1;
		if (e.destinationStop) {
			let t = e.destinationStop;
			if (!/^[A-Za-z0-9][A-Za-z0-9_-]{0,31}$/.test(t.id) || !t.nome || !Number.isFinite(t.lat) || !Number.isFinite(t.lon)) return !1;
		}
		return !0;
	});
}
function uc(e) {
	return {
		id: "nuovo-servizio-" + (e.length + 1),
		enabled: !1,
		name: "NUOVO SERVIZIO",
		color: "#C1121F",
		badge: "N",
		from: "01-01",
		to: "12-31",
		note: "",
		destination: "",
		origin: "",
		originStop: "",
		keywords: "",
		stops: "all",
		dsId: "",
		dsNome: "",
		dsTipo: "bus",
		dsZona: "",
		dsLat: "",
		dsLon: "",
		dsIndirizzo: "",
		runs: [],
		extra: {}
	};
}
function dc(e) {
	let t = [
		e.name,
		e.id,
		e.badge,
		e.note,
		e.destination,
		e.origin,
		e.originStop,
		e.keywords,
		e.stops,
		e.dsId,
		e.dsNome,
		e.dsTipo,
		e.dsZona,
		e.dsLat,
		e.dsLon,
		e.dsIndirizzo,
		"Attivo ID Badge Colore Nome Dal Al Nota pubblica Destinazione Origine Fermata di origine",
		"Parole chiave Fermate Fermata di destinazione ID fermata Nome Tipo Bus Treno Entrambi Zona",
		"Latitudine Longitudine Indirizzo Corse simboliche Corsa Rimuovi servizio Partenza Arrivo Nota corsa spento"
	];
	return (e.runs || []).forEach((e) => {
		t.push(e.departure, e.arrivo, e.note);
	}), t.join(" ").toLowerCase();
}
function fc(e) {
	if (!e) return [];
	let t = e.push || {}, n = e.sistema || {}, r = e.dati || {}, i = r.salute || {}, a = [];
	if (n.admin || a.push({
		livello: "urgente",
		titolo: "Password admin mancante",
		testo: "Il Worker non può proteggere questa pagina.",
		azione: "dati"
	}), n.vapid || a.push({
		livello: "urgente",
		titolo: "Notifiche push non configurate",
		testo: "Manca la chiave VAPID: gli invii non possono partire.",
		azione: "dati"
	}), W(t.conErrori) > 0 && a.push({
		livello: "attenzione",
		titolo: W(t.conErrori) + " iscritti con errori",
		testo: "Alcune consegne recenti non sono andate a buon fine.",
		azione: "panoramica"
	}), r.giorni == null ? a.push({
		livello: "attenzione",
		titolo: "Data del dataset assente",
		testo: "Il quadro non riesce a leggere l'età dei dati pubblicati.",
		azione: "dati"
	}) : W(r.giorni) > 5 ? a.push({
		livello: "urgente",
		titolo: "Dataset fermo da " + W(r.giorni) + " giorni",
		testo: "Controlla il workflow di aggiornamento dei dati.",
		azione: "dati"
	}) : W(r.giorni) > 2 && a.push({
		livello: "attenzione",
		titolo: "Dataset non aggiornato da " + W(r.giorni) + " giorni",
		testo: "Il prossimo aggiornamento dovrebbe arrivare a breve.",
		azione: "dati"
	}), W(i.lineeSenzaCorse) > 0) {
		let e = W(i.lineeSenzaCorse);
		a.push({
			livello: "attenzione",
			titolo: e + " " + Gs(e, "linea senza corse", "linee senza corse"),
			testo: "Il report segnala linee presenti senza corse collegate.",
			azione: "dati"
		});
	}
	return W(i.lineeGtfsAssenti) > 0 && a.push({
		livello: "attenzione",
		titolo: W(i.lineeGtfsAssenti) + " linee GTFS assenti",
		testo: "Alcune linee del dataset non hanno una corrispondenza GTFS.",
		azione: "dati"
	}), W(i.differenze) > 0 && a.push({
		livello: "attenzione",
		titolo: W(i.differenze) + " differenze nelle fermate",
		testo: "Il confronto tra le fonti delle fermate non è vuoto.",
		azione: "dati"
	}), a;
}
function pc(e) {
	if (!e) return [];
	let t = e.dati || {}, n = e.sistema || {}, r = t.salute || {}, i = [];
	return n.admin && n.vapid || i.push("urgente"), t.giorni == null || W(t.giorni) > 5 ? i.push("urgente") : W(t.giorni) > 2 && i.push("attenzione"), (W(r.differenze) || W(r.lineeSenzaCorse) || W(r.lineeGtfsAssenti)) && i.push("attenzione"), i;
}
// src/admin/ui.jsx
function mc({ occhiello: e, titolo: t, children: n, azione: r }) {
	return /* @__PURE__ */ (0, I.jsxs)("div", {
		className: "mb-5 flex flex-wrap items-start justify-between gap-3",
		children: [/* @__PURE__ */ (0, I.jsxs)("div", {
			className: "min-w-0",
			children: [
				/* @__PURE__ */ (0, I.jsx)("p", {
					className: "mb-1 text-[11px] font-bold uppercase tracking-[0.11em] text-rosso",
					children: e
				}),
				/* @__PURE__ */ (0, I.jsx)("h2", {
					className: "text-xl font-semibold tracking-tight",
					children: t
				}),
				n
			]
		}), r]
	});
}
function hc({ children: e, className: t }) {
	return /* @__PURE__ */ (0, I.jsx)("p", {
		className: F("mt-1.5 text-[12.5px] text-muted-foreground", t),
		children: e
	});
}
function gc({ id: e, esito: t, className: n }) {
	let r = t && t.testo ? t.testo : "", i = !!(t && t.errore);
	return /* @__PURE__ */ (0, I.jsx)("p", {
		id: e,
		role: "status",
		className: F("min-h-[1.25rem] text-sm", r && !i && "font-medium text-ok", i && "font-medium text-destructive", n),
		children: r
	});
}
function _c({ elenco: e }) {
	return e == null ? /* @__PURE__ */ (0, I.jsx)("span", {
		className: "text-[13px] text-muted-foreground",
		children: "Caricamento…"
	}) : e.length ? /* @__PURE__ */ (0, I.jsx)("div", {
		className: "space-y-2",
		children: e.map((e, t) => {
			let n = [
				"inviati " + W(e.inviati),
				"falliti " + W(e.falliti),
				"rimossi " + W(e.rimossi)
			];
			return e.linea && n.push("linea " + e.linea), e.fermata && n.push("fermata " + e.fermata), /* @__PURE__ */ (0, I.jsxs)("div", {
				className: "voce rounded-lg border bg-card px-3 py-2.5",
				children: [
					/* @__PURE__ */ (0, I.jsxs)("div", {
						className: "voce-testa flex flex-wrap items-baseline justify-between gap-2",
						children: [/* @__PURE__ */ (0, I.jsx)("b", {
							className: "text-sm font-semibold",
							children: e.titolo || "Senza titolo"
						}), /* @__PURE__ */ (0, I.jsx)("span", {
							className: "text-xs text-muted-foreground",
							children: Ks(e.quando)
						})]
					}),
					/* @__PURE__ */ (0, I.jsx)("div", {
						className: "voce-meta text-xs text-muted-foreground",
						children: n.join(" · ")
					}),
					e.corpo ? /* @__PURE__ */ (0, I.jsx)("div", {
						className: "voce-meta text-xs text-muted-foreground",
						children: e.corpo
					}) : null
				]
			}, e.id || t);
		})
	}) : /* @__PURE__ */ (0, I.jsx)("span", {
		className: "text-[13px] text-muted-foreground",
		children: "Nessun invio registrato."
	});
}
function vc({ voci: e }) {
	return /* @__PURE__ */ (0, I.jsx)("div", {
		className: "grid grid-cols-2 gap-x-5 sm:grid-cols-3",
		children: e.map((e) => /* @__PURE__ */ (0, I.jsxs)("div", {
			className: "flex flex-col border-t py-2",
			children: [/* @__PURE__ */ (0, I.jsx)("b", {
				className: "text-sm font-semibold tabular-nums",
				children: e[1] == null ? "–" : e[1]
			}), /* @__PURE__ */ (0, I.jsx)("span", {
				className: "text-xs text-muted-foreground",
				children: e[0]
			})]
		}, e[0]))
	});
}
function G({ label: e, extra: t, children: n }) {
	return /* @__PURE__ */ (0, I.jsxs)("label", {
		className: "block",
		children: [/* @__PURE__ */ (0, I.jsxs)("span", {
			className: "mb-1.5 flex items-baseline justify-between gap-2 text-sm font-medium",
			children: [/* @__PURE__ */ (0, I.jsx)("span", { children: e }), t]
		}), n]
	});
}
var yc = "size-4 shrink-0 cursor-pointer rounded-sm border border-input accent-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50", bc = y.forwardRef(({ className: e, ...t }, n) => /* @__PURE__ */ (0, I.jsx)("div", {
	ref: n,
	className: F("rounded-xl border bg-card text-card-foreground shadow-xs", e),
	...t
}));
bc.displayName = "Card";
var xc = y.forwardRef(({ className: e, ...t }, n) => /* @__PURE__ */ (0, I.jsx)("div", {
	ref: n,
	className: F("flex flex-col gap-1.5 p-5", e),
	...t
}));
xc.displayName = "CardHeader";
var Sc = y.forwardRef(({ className: e, ...t }, n) => /* @__PURE__ */ (0, I.jsx)("h3", {
	ref: n,
	className: F("text-base font-semibold leading-none tracking-tight", e),
	...t
}));
Sc.displayName = "CardTitle";
var Cc = y.forwardRef(({ className: e, ...t }, n) => /* @__PURE__ */ (0, I.jsx)("p", {
	ref: n,
	className: F("text-xs text-muted-foreground", e),
	...t
}));
Cc.displayName = "CardDescription";
var wc = y.forwardRef(({ className: e, ...t }, n) => /* @__PURE__ */ (0, I.jsx)("div", {
	ref: n,
	className: F("p-5 pt-0", e),
	...t
}));
wc.displayName = "CardContent";
var Tc = y.forwardRef(({ className: e, ...t }, n) => /* @__PURE__ */ (0, I.jsx)("div", {
	ref: n,
	className: F("flex items-center p-5 pt-0", e),
	...t
}));
Tc.displayName = "CardFooter";
// src/admin/Panoramica.jsx
function Ec({ etichetta: e, id: t, idCard: n, valore: r, nota: i, idNota: a, attenzione: o, testoLungo: s }) {
	return /* @__PURE__ */ (0, I.jsxs)("div", {
		id: n,
		className: F("kpi flex min-w-0 flex-col gap-1 rounded-xl border bg-card p-4 text-card-foreground shadow-xs", o && "attenzione border-att-bordo bg-att-sfondo"),
		children: [
			/* @__PURE__ */ (0, I.jsx)("span", {
				className: "kpi-etichetta text-[11px] font-medium uppercase tracking-wide text-muted-foreground",
				children: e
			}),
			/* @__PURE__ */ (0, I.jsx)("b", {
				id: t,
				className: F("font-semibold leading-tight tabular-nums", s ? "break-words text-base" : "text-2xl"),
				children: r
			}),
			/* @__PURE__ */ (0, I.jsx)("span", {
				id: a,
				className: "kpi-nota text-xs text-muted-foreground",
				children: i
			})
		]
	});
}
function Dc({ id: e, elenco: t, caricamento: n }) {
	let r = Array.isArray(t) ? t : [], i = Math.max(1, ...r.map((e) => W(e.n)));
	return /* @__PURE__ */ (0, I.jsx)("div", {
		id: e,
		className: "classifica mt-3",
		children: n ? /* @__PURE__ */ (0, I.jsx)("span", {
			className: "vuoto text-[13px] text-muted-foreground",
			children: "Caricamento…"
		}) : r.length ? /* @__PURE__ */ (0, I.jsx)("div", {
			className: "space-y-1.5",
			children: r.map((e, t) => {
				let n = W(e.n);
				return /* @__PURE__ */ (0, I.jsxs)("div", {
					className: "voce-classifica grid grid-cols-[minmax(52px,auto)_minmax(0,1fr)_2.5rem] items-center gap-2 text-sm",
					children: [
						/* @__PURE__ */ (0, I.jsx)("span", {
							className: "truncate font-medium",
							children: e.nome || "–"
						}),
						/* @__PURE__ */ (0, I.jsx)("span", {
							className: "h-2 overflow-hidden rounded-full bg-muted",
							children: /* @__PURE__ */ (0, I.jsx)("span", {
								className: "block h-full rounded-full bg-primary",
								style: { width: Math.max(3, Math.round(n / i * 100)) + "%" }
							})
						}),
						/* @__PURE__ */ (0, I.jsx)("b", {
							className: "text-right tabular-nums",
							children: n
						})
					]
				}, t);
			})
		}) : /* @__PURE__ */ (0, I.jsx)("span", {
			className: "vuoto text-[13px] text-muted-foreground",
			children: "Nessun dato disponibile."
		})
	});
}
function Oc({ quadro: e, problemi: t, notifiche: n, onVai: r, esitoStato: i }) {
	let a = e && e.push || {}, o = e && e.sistema || {}, s = e && e.dati || {}, c = Array.isArray(a.giorni) ? a.giorni : [], l = Math.max(1, ...c.map((e) => W(e.n))), u = e ? o.vapid ? "Sì" : "No" : "–", d = e ? o.configAggiornato ? Ks(o.configAggiornato) : "Mai salvata" : "–", f = e ? o.serviziAggiornato ? Ks(o.serviziAggiornato) : "File incluso" : "–", p = t.some((e) => e.livello === "urgente");
	return /* @__PURE__ */ (0, I.jsxs)("section", { children: [
		/* @__PURE__ */ (0, I.jsx)(mc, {
			occhiello: "Panoramica",
			titolo: "Il servizio in un colpo d'occhio",
			children: /* @__PURE__ */ (0, I.jsx)("p", {
				id: "panoramica-sottotitolo",
				className: "sottotitolo mt-1.5 text-[13px] text-muted-foreground",
				children: e ? W(a.iscritti) + " iscritti · " + W(a.nuovi7) + " nuovi negli ultimi 7 giorni · dataset " + (s.data ? Js(s.data) : "non disponibile") : "Caricamento…"
			})
		}),
		/* @__PURE__ */ (0, I.jsx)(gc, {
			id: "stato-esito",
			esito: i,
			className: "mb-3"
		}),
		/* @__PURE__ */ (0, I.jsxs)("div", {
			className: "griglia-kpi grid grid-cols-2 gap-3 lg:grid-cols-4",
			children: [
				/* @__PURE__ */ (0, I.jsx)(Ec, {
					etichetta: "Iscritti",
					id: "stato-iscritti",
					valore: e ? W(a.iscritti) : "–",
					nota: "alle notifiche push"
				}),
				/* @__PURE__ */ (0, I.jsx)(Ec, {
					etichetta: "Promemoria",
					id: "stato-promemoria",
					valore: e ? W(a.conPromemoria) : "–",
					nota: "iscritti con un promemoria attivo"
				}),
				/* @__PURE__ */ (0, I.jsx)(Ec, {
					etichetta: "Consegne",
					id: "stato-consegne",
					valore: e ? W(a.consegne) : "–",
					nota: "notifiche consegnate in totale"
				}),
				/* @__PURE__ */ (0, I.jsx)(Ec, {
					etichetta: "Errori",
					id: "stato-errori",
					idCard: "kpi-errori",
					valore: e ? W(a.conErrori) : "–",
					nota: "iscritti con errori di consegna",
					attenzione: e ? W(a.conErrori) > 0 : !1
				}),
				/* @__PURE__ */ (0, I.jsx)(Ec, {
					etichetta: "Nuovi · 7 giorni",
					id: "stato-nuovi7",
					valore: e ? W(a.nuovi7) : "–",
					nota: "iscrizioni recenti"
				}),
				/* @__PURE__ */ (0, I.jsx)(Ec, {
					etichetta: "Nuovi · 30 giorni",
					id: "stato-nuovi30",
					valore: e ? W(a.nuovi30) : "–",
					nota: "iscrizioni negli ultimi 30 giorni"
				}),
				/* @__PURE__ */ (0, I.jsx)(Ec, {
					etichetta: "Ultimo invio",
					id: "stato-ultimo-invio",
					valore: e ? a.ultimoInvio ? Ks(a.ultimoInvio) : "Nessuno" : "–",
					nota: "notifica più recente",
					testoLungo: !0
				}),
				/* @__PURE__ */ (0, I.jsx)(Ec, {
					etichetta: "Dataset",
					id: "stato-dataset",
					valore: e ? s.giorni == null ? "–" : W(s.giorni) : "–",
					idNota: "stato-dataset-nota",
					nota: e ? s.giorni == null ? "data non disponibile" : W(s.giorni) === 0 ? "aggiornato oggi" : "giorni dall'aggiornamento" : "giorni dall'aggiornamento"
				})
			]
		}),
		/* @__PURE__ */ (0, I.jsxs)("div", {
			className: "mt-4 grid gap-4 lg:grid-cols-2",
			children: [/* @__PURE__ */ (0, I.jsxs)(bc, {
				className: "p-5",
				children: [/* @__PURE__ */ (0, I.jsxs)("div", {
					className: "mb-3 flex items-center justify-between gap-2",
					children: [/* @__PURE__ */ (0, I.jsx)("h3", {
						className: "text-sm font-semibold",
						children: "Da controllare"
					}), /* @__PURE__ */ (0, I.jsx)(In, {
						id: "conteggio-problemi",
						variant: p ? "neutro-urgente" : t.length ? "neutro-attenzione" : "neutro",
						children: t.length
					})]
				}), /* @__PURE__ */ (0, I.jsx)("div", {
					id: "da-controllare",
					className: "elenco-problemi space-y-2",
					children: e ? t.length ? t.map((e, t) => /* @__PURE__ */ (0, I.jsxs)("div", {
						className: F("problema flex items-center gap-3 rounded-lg border bg-card px-3 py-2.5", e.livello === "urgente" && "urgente", e.livello === "attenzione" && "attenzione"),
						children: [
							/* @__PURE__ */ (0, I.jsx)("span", {
								className: F("segno size-2 shrink-0 rounded-full", e.livello === "urgente" ? "bg-destructive" : "bg-att"),
								"aria-hidden": "true"
							}),
							/* @__PURE__ */ (0, I.jsxs)("div", {
								className: "min-w-0 flex-1",
								children: [/* @__PURE__ */ (0, I.jsx)("b", {
									className: "block text-sm font-semibold",
									children: e.titolo
								}), /* @__PURE__ */ (0, I.jsx)("span", {
									className: "text-xs text-muted-foreground",
									children: e.testo
								})]
							}),
							/* @__PURE__ */ (0, I.jsx)(Nn, {
								type: "button",
								variant: "secondary",
								size: "sm",
								"data-vai": e.azione,
								onClick: () => r(e.azione),
								children: "Apri"
							})
						]
					}, t)) : /* @__PURE__ */ (0, I.jsxs)("div", {
						className: "problema vuoto flex items-start gap-2.5 rounded-lg border border-ok-bordo bg-ok-sfondo px-3 py-2.5",
						children: [/* @__PURE__ */ (0, I.jsx)("span", {
							className: "segno mt-1.5 size-2 shrink-0 rounded-full bg-ok",
							"aria-hidden": "true"
						}), /* @__PURE__ */ (0, I.jsxs)("div", { children: [/* @__PURE__ */ (0, I.jsx)("b", {
							className: "block text-sm font-semibold",
							children: "Nessun problema rilevato"
						}), /* @__PURE__ */ (0, I.jsx)("span", {
							className: "text-xs text-muted-foreground",
							children: "I controlli automatici non hanno trovato cose da sistemare."
						})] })]
					}) : /* @__PURE__ */ (0, I.jsx)("span", {
						className: "vuoto text-[13px] text-muted-foreground",
						children: "Caricamento…"
					})
				})]
			}), /* @__PURE__ */ (0, I.jsxs)(bc, {
				className: "p-5",
				children: [/* @__PURE__ */ (0, I.jsx)("h3", {
					className: "mb-3 text-sm font-semibold",
					children: "Stato tecnico"
				}), /* @__PURE__ */ (0, I.jsxs)("div", {
					className: "stato-tecnico space-y-0.5",
					children: [
						/* @__PURE__ */ (0, I.jsxs)("div", {
							className: "flex items-center justify-between gap-3 border-b py-2 text-sm last:border-b-0",
							children: [/* @__PURE__ */ (0, I.jsx)("span", {
								className: "text-muted-foreground",
								children: "VAPID"
							}), /* @__PURE__ */ (0, I.jsx)("b", {
								id: "stato-vapid",
								className: "font-semibold",
								children: u
							})]
						}),
						/* @__PURE__ */ (0, I.jsxs)("div", {
							className: "flex items-center justify-between gap-3 border-b py-2 text-sm last:border-b-0",
							children: [/* @__PURE__ */ (0, I.jsx)("span", {
								className: "text-muted-foreground",
								children: "Servizi speciali"
							}), /* @__PURE__ */ (0, I.jsx)("b", {
								id: "stato-servizi",
								className: "font-semibold",
								children: f
							})]
						}),
						/* @__PURE__ */ (0, I.jsxs)("div", {
							className: "flex items-center justify-between gap-3 border-b py-2 text-sm last:border-b-0",
							children: [/* @__PURE__ */ (0, I.jsx)("span", {
								className: "text-muted-foreground",
								children: "Configurazione"
							}), /* @__PURE__ */ (0, I.jsx)("b", {
								id: "stato-config",
								className: "font-semibold",
								children: d
							})]
						})
					]
				})]
			})]
		}),
		/* @__PURE__ */ (0, I.jsxs)(bc, {
			className: "mt-4 p-5",
			children: [
				/* @__PURE__ */ (0, I.jsxs)("div", {
					className: "mb-3 flex flex-wrap items-center justify-between gap-2",
					children: [/* @__PURE__ */ (0, I.jsx)("h3", {
						className: "text-sm font-semibold",
						children: "Nuovi iscritti"
					}), /* @__PURE__ */ (0, I.jsx)(In, {
						variant: "soft",
						children: "Ultimi 14 giorni"
					})]
				}),
				/* @__PURE__ */ (0, I.jsx)("div", {
					id: "grafico-iscritti",
					className: "grafico flex h-[116px] items-end gap-1",
					"aria-label": "Nuovi iscritti per giorno",
					children: e ? c.length ? c.map((e, t) => {
						let n = W(e.n), r = n ? Math.max(4, Math.round(n / l * 100)) : 2, i = String(e.giorno || "").slice(8, 10) + "/" + String(e.giorno || "").slice(5, 7);
						return /* @__PURE__ */ (0, I.jsxs)("div", {
							className: "giorno flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-1",
							title: i + ": " + n + " nuovi",
							children: [/* @__PURE__ */ (0, I.jsx)("div", {
								className: "barra w-full max-w-[18px] rounded-t-sm bg-primary/80",
								style: { height: r + "%" }
							}), /* @__PURE__ */ (0, I.jsx)("span", {
								className: "text-[9px] leading-none text-muted-foreground",
								children: i
							})]
						}, t);
					}) : /* @__PURE__ */ (0, I.jsx)("span", {
						className: "vuoto text-[13px] text-muted-foreground",
						children: "Nessun dato disponibile."
					}) : null
				}),
				/* @__PURE__ */ (0, I.jsx)("p", {
					id: "grafico-nota",
					className: "nota-piccola mt-2 text-xs text-muted-foreground",
					children: e ? a.campione ? "Calcolato su " + W(a.letti) + " iscritti su " + W(a.iscritti) + ": il resto non è stato letto per non consumare il limite del piano." : "Calcolato su " + W(a.letti) + " iscritti." : "Caricamento…"
				})
			]
		}),
		/* @__PURE__ */ (0, I.jsxs)("div", {
			className: "mt-4 grid gap-4 lg:grid-cols-2",
			children: [/* @__PURE__ */ (0, I.jsxs)(bc, {
				className: "p-5",
				children: [/* @__PURE__ */ (0, I.jsx)("h3", {
					className: "text-sm font-semibold",
					children: "Linee preferite"
				}), /* @__PURE__ */ (0, I.jsx)(Dc, {
					id: "top-linee",
					elenco: a.linee,
					caricamento: !e
				})]
			}), /* @__PURE__ */ (0, I.jsxs)(bc, {
				className: "p-5",
				children: [/* @__PURE__ */ (0, I.jsx)("h3", {
					className: "text-sm font-semibold",
					children: "Fermate preferite"
				}), /* @__PURE__ */ (0, I.jsx)(Dc, {
					id: "top-fermate",
					elenco: a.fermate,
					caricamento: !e
				})]
			})]
		}),
		/* @__PURE__ */ (0, I.jsxs)(bc, {
			className: "mt-4 p-5",
			children: [/* @__PURE__ */ (0, I.jsx)("h3", {
				className: "mb-3 text-sm font-semibold",
				children: "Ultime notifiche"
			}), /* @__PURE__ */ (0, I.jsx)("div", {
				id: "notifiche-recenti",
				className: "storico",
				children: /* @__PURE__ */ (0, I.jsx)(_c, { elenco: n })
			})]
		})
	] });
}
// src/components/ui/select.jsx
var kc = y.forwardRef(({ className: e, children: t, ...n }, r) => {
	let i = F("flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground shadow-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50", e);
	return /* @__PURE__ */ (0, I.jsx)("select", {
		ref: r,
		className: i || void 0,
		...n,
		children: t
	});
});
kc.displayName = "Select";
// src/components/ui/textarea.jsx
var Ac = y.forwardRef(({ className: e, ...t }, n) => /* @__PURE__ */ (0, I.jsx)("textarea", {
	ref: n,
	className: F("flex min-h-[84px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground shadow-xs transition-colors placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50", e),
	...t
}));
Ac.displayName = "Textarea";
// src/admin/Configurazione.jsx
function jc({ config: e, setConfig: t, modificata: n, salvando: r, esito: i, onSalva: a, onAnnulla: o }) {
	let s = rc(e).banner, c = (e, n, r) => {
		t((t) => ({
			...t,
			[e]: {
				...t[e],
				[n]: r
			}
		}));
	}, l = (e, n) => {
		t((t) => ({
			...t,
			funzioni: {
				...t.funzioni,
				[e]: n
			}
		}));
	}, u = s.attivo && /^https?:\/\//i.test(s.link), d = s.attivo ? s.etichetta || ic[s.tipo] || "Informazione" : "Messaggio non attivo", f = s.attivo ? s.testo || "Scrivi il testo del messaggio." : "Il messaggio non è attivo.";
	return /* @__PURE__ */ (0, I.jsxs)("section", { children: [
		/* @__PURE__ */ (0, I.jsx)(mc, {
			occhiello: "Configurazione",
			titolo: "Messaggi e funzioni dell'app",
			azione: /* @__PURE__ */ (0, I.jsx)(In, {
				id: "config-modifiche",
				variant: n ? "soft-attenzione" : "soft",
				children: n ? "Modifiche non salvate" : "Nessuna modifica"
			}),
			children: /* @__PURE__ */ (0, I.jsx)(hc, { children: "Le modifiche valgono alla prossima apertura dell'app. Le preferenze già salvate sul telefono non cambiano." })
		}),
		/* @__PURE__ */ (0, I.jsxs)("div", {
			className: "grid gap-4 lg:grid-cols-2",
			children: [/* @__PURE__ */ (0, I.jsxs)("div", {
				className: "space-y-4",
				children: [/* @__PURE__ */ (0, I.jsxs)(bc, {
					className: "space-y-3 p-5",
					children: [
						/* @__PURE__ */ (0, I.jsx)("h3", {
							className: "text-sm font-semibold",
							children: "Messaggio globale"
						}),
						/* @__PURE__ */ (0, I.jsx)(hc, {
							className: "mt-0",
							children: "Compare in cima al pannello dell'app, sopra i percorsi."
						}),
						/* @__PURE__ */ (0, I.jsxs)("label", {
							className: "flex min-h-8 items-center gap-2 text-sm font-medium",
							children: [/* @__PURE__ */ (0, I.jsx)("input", {
								type: "checkbox",
								id: "config-banner-attivo",
								className: yc,
								checked: e.banner.attivo === !0,
								onChange: (e) => c("banner", "attivo", e.target.checked)
							}), "Mostra il messaggio"]
						}),
						/* @__PURE__ */ (0, I.jsx)(G, {
							label: "Testo",
							extra: /* @__PURE__ */ (0, I.jsxs)("span", {
								id: "config-banner-conteggio",
								className: "text-xs font-normal tabular-nums text-muted-foreground",
								children: [e.banner.testo.length, "/180"]
							}),
							children: /* @__PURE__ */ (0, I.jsx)(L, {
								id: "config-banner-testo",
								maxLength: 180,
								placeholder: "es. Domenica 14 dicembre la linea 20 devia per la maratona.",
								value: e.banner.testo,
								onChange: (e) => c("banner", "testo", e.target.value)
							})
						}),
						/* @__PURE__ */ (0, I.jsxs)("div", {
							className: "grid gap-3 sm:grid-cols-2",
							children: [/* @__PURE__ */ (0, I.jsx)(G, {
								label: "Tipo",
								children: /* @__PURE__ */ (0, I.jsxs)(kc, {
									id: "config-banner-tipo",
									value: e.banner.tipo,
									onChange: (e) => c("banner", "tipo", e.target.value),
									children: [
										/* @__PURE__ */ (0, I.jsx)("option", {
											value: "info",
											children: "Informazione"
										}),
										/* @__PURE__ */ (0, I.jsx)("option", {
											value: "avviso",
											children: "Avviso"
										}),
										/* @__PURE__ */ (0, I.jsx)("option", {
											value: "urgente",
											children: "Urgente"
										})
									]
								})
							}), /* @__PURE__ */ (0, I.jsx)(G, {
								label: "Etichetta (facoltativa)",
								children: /* @__PURE__ */ (0, I.jsx)(L, {
									id: "config-banner-etichetta",
									maxLength: 30,
									placeholder: "es. Servizio",
									value: e.banner.etichetta,
									onChange: (e) => c("banner", "etichetta", e.target.value)
								})
							})]
						}),
						/* @__PURE__ */ (0, I.jsx)(G, {
							label: "Link https (facoltativo)",
							children: /* @__PURE__ */ (0, I.jsx)(L, {
								id: "config-banner-link",
								type: "url",
								maxLength: 300,
								placeholder: "https://www.tper.it/...",
								value: e.banner.link,
								onChange: (e) => c("banner", "link", e.target.value)
							})
						})
					]
				}), /* @__PURE__ */ (0, I.jsxs)(bc, {
					className: "space-y-3 p-5",
					children: [
						/* @__PURE__ */ (0, I.jsx)("h3", {
							className: "text-sm font-semibold",
							children: "Manutenzione"
						}),
						/* @__PURE__ */ (0, I.jsx)(hc, {
							className: "mt-0",
							children: "Un avviso persistente. Non blocca l'app: chi ha già un percorso aperto può continuare a leggerlo."
						}),
						/* @__PURE__ */ (0, I.jsxs)("label", {
							className: "flex min-h-8 items-center gap-2 text-sm font-medium",
							children: [/* @__PURE__ */ (0, I.jsx)("input", {
								type: "checkbox",
								id: "config-manutenzione-attiva",
								className: yc,
								checked: e.manutenzione.attiva === !0,
								onChange: (e) => c("manutenzione", "attiva", e.target.checked)
							}), "Mostra l'avviso di manutenzione"]
						}),
						/* @__PURE__ */ (0, I.jsx)(G, {
							label: "Testo",
							extra: /* @__PURE__ */ (0, I.jsxs)("span", {
								id: "config-manutenzione-conteggio",
								className: "text-xs font-normal tabular-nums text-muted-foreground",
								children: [e.manutenzione.testo.length, "/220"]
							}),
							children: /* @__PURE__ */ (0, I.jsx)(Ac, {
								id: "config-manutenzione-testo",
								maxLength: 220,
								placeholder: "es. Aggiornamento dei dati in corso. Riprova tra poco.",
								value: e.manutenzione.testo,
								onChange: (e) => c("manutenzione", "testo", e.target.value)
							})
						}),
						/* @__PURE__ */ (0, I.jsx)(G, {
							label: "Fino a (facoltativo)",
							children: /* @__PURE__ */ (0, I.jsx)(L, {
								id: "config-manutenzione-fino",
								maxLength: 40,
								placeholder: "es. oggi alle 18:00",
								value: e.manutenzione.finoA,
								onChange: (e) => c("manutenzione", "finoA", e.target.value)
							})
						})
					]
				})]
			}), /* @__PURE__ */ (0, I.jsxs)("div", {
				className: "space-y-4",
				children: [/* @__PURE__ */ (0, I.jsxs)(bc, {
					className: "space-y-3 p-5",
					children: [
						/* @__PURE__ */ (0, I.jsx)("h3", {
							className: "text-sm font-semibold",
							children: "Anteprima nell'app"
						}),
						/* @__PURE__ */ (0, I.jsxs)("div", {
							id: "config-anteprima",
							className: F("anteprima-banner rounded-xl border px-4 py-3", s.tipo === "avviso" ? "avviso border-att-bordo bg-att-sfondo text-att" : s.tipo === "urgente" ? "urgente border-err-bordo bg-err-sfondo text-err" : "border-info-bordo bg-info-sfondo text-info"),
							children: [
								/* @__PURE__ */ (0, I.jsx)("span", {
									id: "config-anteprima-etichetta",
									className: "anteprima-etichetta block text-[11px] font-semibold uppercase tracking-wide opacity-80",
									children: d
								}),
								/* @__PURE__ */ (0, I.jsx)("span", {
									id: "config-anteprima-testo",
									className: F("block text-sm font-medium", (!s.attivo || !s.testo) && "anteprima-vuota text-muted-foreground italic"),
									children: f
								}),
								/* @__PURE__ */ (0, I.jsx)("a", {
									id: "config-anteprima-link",
									href: u ? s.link : "#",
									target: "_blank",
									rel: "noopener",
									hidden: !u,
									className: "mt-1 inline-block text-xs font-medium underline",
									children: "Leggi il messaggio ↗"
								})
							]
						}),
						/* @__PURE__ */ (0, I.jsx)(hc, { children: "È solo un'anteprima: il messaggio compare nella posizione stabilita dall'app." })
					]
				}), /* @__PURE__ */ (0, I.jsxs)(bc, {
					className: "space-y-3 p-5",
					children: [
						/* @__PURE__ */ (0, I.jsx)("h3", {
							className: "text-sm font-semibold",
							children: "Funzioni accese"
						}),
						/* @__PURE__ */ (0, I.jsx)(hc, {
							className: "mt-0",
							children: "Spegnere una funzione la nasconde nell'app. I dati restano sul telefono e tornano quando la riaccendi."
						}),
						/* @__PURE__ */ (0, I.jsx)("div", {
							className: "griglia-interruttori grid gap-x-4 gap-y-1 sm:grid-cols-2",
							children: Ws.map(([t, n]) => /* @__PURE__ */ (0, I.jsxs)("label", {
								className: "flex min-h-8 items-center gap-2 text-sm font-medium",
								children: [/* @__PURE__ */ (0, I.jsx)("input", {
									type: "checkbox",
									"data-config-funzione": t,
									className: yc,
									checked: e.funzioni[t] !== !1,
									onChange: (e) => l(t, e.target.checked)
								}), n]
							}, t))
						})
					]
				})]
			})]
		}),
		/* @__PURE__ */ (0, I.jsxs)(bc, {
			className: "mt-4 space-y-3 p-5",
			children: [
				/* @__PURE__ */ (0, I.jsx)("h3", {
					className: "text-sm font-semibold",
					children: "Valori predefiniti per i nuovi utenti"
				}),
				/* @__PURE__ */ (0, I.jsx)(hc, {
					className: "mt-0",
					children: "Valgono solo se la persona non ha ancora scelto. Le preferenze già salvate non cambiano."
				}),
				/* @__PURE__ */ (0, I.jsxs)("div", {
					className: "grid gap-3 sm:grid-cols-3",
					children: [
						/* @__PURE__ */ (0, I.jsx)(G, {
							label: "Tema",
							children: /* @__PURE__ */ (0, I.jsxs)(kc, {
								id: "config-predefinito-tema",
								value: e.predefiniti.tema,
								onChange: (e) => c("predefiniti", "tema", e.target.value),
								children: [
									/* @__PURE__ */ (0, I.jsx)("option", {
										value: "auto",
										children: "Segui il sistema"
									}),
									/* @__PURE__ */ (0, I.jsx)("option", {
										value: "chiaro",
										children: "Chiaro"
									}),
									/* @__PURE__ */ (0, I.jsx)("option", {
										value: "scuro",
										children: "Scuro"
									})
								]
							})
						}),
						/* @__PURE__ */ (0, I.jsx)(G, {
							label: "Dimensione testo",
							children: /* @__PURE__ */ (0, I.jsxs)(kc, {
								id: "config-predefinito-testo",
								value: e.predefiniti.testo,
								onChange: (e) => c("predefiniti", "testo", e.target.value),
								children: [
									/* @__PURE__ */ (0, I.jsx)("option", {
										value: "normale",
										children: "Normale"
									}),
									/* @__PURE__ */ (0, I.jsx)("option", {
										value: "grande",
										children: "Grande"
									}),
									/* @__PURE__ */ (0, I.jsx)("option", {
										value: "molto-grande",
										children: "Molto grande"
									})
								]
							})
						}),
						/* @__PURE__ */ (0, I.jsx)(G, {
							label: "Contrasto",
							children: /* @__PURE__ */ (0, I.jsxs)(kc, {
								id: "config-predefinito-contrasto",
								value: e.predefiniti.contrasto,
								onChange: (e) => c("predefiniti", "contrasto", e.target.value),
								children: [
									/* @__PURE__ */ (0, I.jsx)("option", {
										value: "auto",
										children: "Segui il sistema"
									}),
									/* @__PURE__ */ (0, I.jsx)("option", {
										value: "normale",
										children: "Normale"
									}),
									/* @__PURE__ */ (0, I.jsx)("option", {
										value: "alto",
										children: "Alto"
									})
								]
							})
						})
					]
				})
			]
		}),
		/* @__PURE__ */ (0, I.jsxs)("div", {
			className: "barra-salva mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-card px-4 py-3 shadow-md",
			children: [/* @__PURE__ */ (0, I.jsx)("span", {
				id: "config-stato-modifiche",
				className: F("text-sm", n ? "modificato font-medium text-att" : "text-muted-foreground"),
				children: n ? "Ci sono modifiche da salvare" : "Nessuna modifica da salvare"
			}), /* @__PURE__ */ (0, I.jsxs)("span", {
				className: "flex flex-wrap items-center gap-2",
				children: [/* @__PURE__ */ (0, I.jsx)(Nn, {
					type: "button",
					variant: "secondary",
					id: "config-annulla",
					onClick: o,
					children: "Annulla"
				}), /* @__PURE__ */ (0, I.jsx)(Nn, {
					type: "button",
					id: "config-salva",
					disabled: r || !n,
					onClick: a,
					children: "Salva configurazione"
				})]
			})]
		}),
		/* @__PURE__ */ (0, I.jsx)(gc, {
			id: "config-esito",
			esito: i,
			className: "mt-2.5"
		})
	] });
}
// src/admin/Servizi.jsx
function Mc({ servizi: e, setServizi: t, filtro: n, setFiltro: r, originale: i, origine: a, salvando: o, esito: s, onSalva: c, onRicarica: l, onAggiungi: u }) {
	let d = i !== null && JSON.stringify(cc(e)) !== i, f = e.filter((e) => e.enabled === !0).length, p = e.reduce((e, t) => e + (Array.isArray(t.runs) ? t.runs.length : 0), 0), m = e.length + " " + Gs(e.length, "servizio", "servizi") + " · " + f + " " + Gs(f, "attivo", "attivi") + " · " + p + " " + Gs(p, "corsa", "corse"), h = n.trim().toLowerCase(), g = e.filter((e) => !h || dc(e).indexOf(h) !== -1).length, _ = h ? g ? g + " di " + e.length + " servizi corrispondono alla ricerca." : "Nessun servizio corrisponde alla ricerca." : "", v = (e, n, r) => {
		t((t) => t.map((t, i) => i === e ? {
			...t,
			[n]: r
		} : t));
	}, y = (e, n, r, i) => {
		t((t) => t.map((t, a) => {
			if (a !== e) return t;
			let o = (t.runs || []).map((e, t) => t === n ? {
				...e,
				[r]: i
			} : e);
			return {
				...t,
				runs: o
			};
		}));
	}, b = (e) => {
		t((t) => t.map((t, n) => n === e ? {
			...t,
			runs: [...t.runs || [], {
				departure: "",
				arrivo: "",
				note: ""
			}]
		} : t));
	}, x = (e, n) => {
		t((t) => t.map((t, r) => r === e ? {
			...t,
			runs: (t.runs || []).filter((e, t) => t !== n)
		} : t));
	}, S = (e) => {
		window.confirm("Rimuovere questo servizio? Il salvataggio è definitivo.") && t((t) => t.filter((t, n) => n !== e));
	};
	return /* @__PURE__ */ (0, I.jsxs)("section", { children: [
		/* @__PURE__ */ (0, I.jsx)(mc, {
			occhiello: "Servizi speciali",
			titolo: "Servizi e corse simboliche",
			azione: /* @__PURE__ */ (0, I.jsx)(Nn, {
				type: "button",
				variant: "secondary",
				size: "sm",
				id: "servizio-aggiungi",
				onClick: u,
				children: "Aggiungi servizio"
			}),
			children: /* @__PURE__ */ (0, I.jsx)(hc, { children: "Il salvataggio crea una copia sul Worker. L'app la usa al posto del file incluso." })
		}),
		/* @__PURE__ */ (0, I.jsxs)(bc, {
			className: "p-5",
			children: [
				/* @__PURE__ */ (0, I.jsxs)("div", {
					className: "strumenti-servizi flex flex-wrap items-center gap-2",
					children: [
						/* @__PURE__ */ (0, I.jsx)(L, {
							id: "servizi-cerca",
							type: "search",
							placeholder: "Cerca per nome, ID o badge…",
							"aria-label": "Cerca servizi speciali",
							value: n,
							onChange: (e) => r(e.target.value),
							className: "h-9 max-w-xs flex-1"
						}),
						/* @__PURE__ */ (0, I.jsx)(In, {
							id: "servizi-conteggio",
							variant: "neutro",
							className: "min-h-8 px-2.5",
							children: m
						}),
						/* @__PURE__ */ (0, I.jsx)(Nn, {
							type: "button",
							variant: "secondary",
							size: "sm",
							id: "servizi-ricarica",
							onClick: l,
							children: "Ricarica"
						})
					]
				}),
				/* @__PURE__ */ (0, I.jsx)("p", {
					id: "servizi-origine",
					className: "mt-2.5 text-[12.5px] text-muted-foreground",
					children: a
				}),
				/* @__PURE__ */ (0, I.jsx)("p", {
					id: "servizi-cerca-nota",
					className: "mt-1 text-[12.5px] text-muted-foreground",
					children: _
				}),
				/* @__PURE__ */ (0, I.jsx)("div", {
					id: "servizi-lista",
					className: "mt-3 space-y-3",
					children: e.length ? e.map((e, t) => {
						let n = !!h && dc(e).indexOf(h) === -1;
						return /* @__PURE__ */ (0, I.jsxs)("details", {
							className: "servizio group rounded-xl border bg-card shadow-xs",
							"data-indice": t,
							hidden: n,
							children: [/* @__PURE__ */ (0, I.jsxs)("summary", {
								className: "flex cursor-pointer list-none items-center gap-3 px-4 py-3 select-none [&::-webkit-details-marker]:hidden",
								children: [
									/* @__PURE__ */ (0, I.jsx)(fe, {
										className: "size-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-90",
										"aria-hidden": "true"
									}),
									/* @__PURE__ */ (0, I.jsx)("span", {
										className: "badge inline-grid size-7 shrink-0 place-items-center rounded-md text-xs font-bold text-white",
										style: { backgroundColor: e.color },
										children: e.badge
									}),
									/* @__PURE__ */ (0, I.jsx)("span", {
										className: "spazio min-w-0 flex-1 truncate text-sm font-medium",
										children: e.name
									}),
									e.enabled ? null : /* @__PURE__ */ (0, I.jsx)("span", {
										className: "spento text-xs font-medium text-destructive",
										children: "spento"
									})
								]
							}), /* @__PURE__ */ (0, I.jsxs)("div", {
								className: "corpo space-y-3 border-t px-4 py-4",
								children: [
									/* @__PURE__ */ (0, I.jsxs)("div", {
										className: "grid grid-cols-2 items-end gap-3 sm:grid-cols-4",
										children: [
											/* @__PURE__ */ (0, I.jsxs)("label", {
												className: "flex min-h-10 items-center gap-2 text-sm font-medium",
												children: [/* @__PURE__ */ (0, I.jsx)("input", {
													type: "checkbox",
													"data-campo": "enabled",
													className: yc,
													checked: e.enabled === !0,
													onChange: (e) => v(t, "enabled", e.target.checked)
												}), "Attivo"]
											}),
											/* @__PURE__ */ (0, I.jsx)(G, {
												label: "ID",
												children: /* @__PURE__ */ (0, I.jsx)(L, {
													"data-campo": "id",
													maxLength: 32,
													value: e.id,
													onChange: (e) => v(t, "id", e.target.value)
												})
											}),
											/* @__PURE__ */ (0, I.jsx)(G, {
												label: "Badge",
												children: /* @__PURE__ */ (0, I.jsx)(L, {
													"data-campo": "badge",
													maxLength: 2,
													value: e.badge,
													onChange: (e) => v(t, "badge", e.target.value)
												})
											}),
											/* @__PURE__ */ (0, I.jsx)(G, {
												label: "Colore",
												children: /* @__PURE__ */ (0, I.jsx)("input", {
													"data-campo": "color",
													type: "color",
													value: e.color,
													onChange: (e) => v(t, "color", e.target.value),
													className: "h-10 w-full cursor-pointer rounded-md border border-input bg-background p-1 shadow-xs"
												})
											})
										]
									}),
									/* @__PURE__ */ (0, I.jsx)(G, {
										label: "Nome",
										children: /* @__PURE__ */ (0, I.jsx)(L, {
											"data-campo": "name",
											maxLength: 60,
											value: e.name,
											onChange: (e) => v(t, "name", e.target.value)
										})
									}),
									/* @__PURE__ */ (0, I.jsxs)("div", {
										className: "grid gap-3 sm:grid-cols-2",
										children: [/* @__PURE__ */ (0, I.jsx)(G, {
											label: "Dal (MM-GG)",
											children: /* @__PURE__ */ (0, I.jsx)(L, {
												"data-campo": "from",
												maxLength: 5,
												value: e.from,
												onChange: (e) => v(t, "from", e.target.value)
											})
										}), /* @__PURE__ */ (0, I.jsx)(G, {
											label: "Al (MM-GG)",
											children: /* @__PURE__ */ (0, I.jsx)(L, {
												"data-campo": "to",
												maxLength: 5,
												value: e.to,
												onChange: (e) => v(t, "to", e.target.value)
											})
										})]
									}),
									/* @__PURE__ */ (0, I.jsx)(G, {
										label: "Nota pubblica",
										children: /* @__PURE__ */ (0, I.jsx)(Ac, {
											"data-campo": "note",
											maxLength: 220,
											value: e.note,
											onChange: (e) => v(t, "note", e.target.value)
										})
									}),
									/* @__PURE__ */ (0, I.jsxs)("div", {
										className: "grid gap-3 sm:grid-cols-3",
										children: [
											/* @__PURE__ */ (0, I.jsx)(G, {
												label: "Destinazione",
												children: /* @__PURE__ */ (0, I.jsx)(L, {
													"data-campo": "destination",
													maxLength: 80,
													value: e.destination,
													onChange: (e) => v(t, "destination", e.target.value)
												})
											}),
											/* @__PURE__ */ (0, I.jsx)(G, {
												label: "Origine",
												children: /* @__PURE__ */ (0, I.jsx)(L, {
													"data-campo": "origin",
													maxLength: 80,
													value: e.origin,
													onChange: (e) => v(t, "origin", e.target.value)
												})
											}),
											/* @__PURE__ */ (0, I.jsx)(G, {
												label: "Fermata di origine",
												children: /* @__PURE__ */ (0, I.jsx)(L, {
													"data-campo": "originStop",
													maxLength: 24,
													value: e.originStop,
													onChange: (e) => v(t, "originStop", e.target.value)
												})
											})
										]
									}),
									/* @__PURE__ */ (0, I.jsx)(G, {
										label: "Parole chiave (separate da virgola)",
										children: /* @__PURE__ */ (0, I.jsx)(L, {
											"data-campo": "keywords",
											value: e.keywords,
											onChange: (e) => v(t, "keywords", e.target.value)
										})
									}),
									/* @__PURE__ */ (0, I.jsx)(G, {
										label: "Fermate: «all» oppure ID separati da virgola",
										children: /* @__PURE__ */ (0, I.jsx)(L, {
											"data-campo": "stops",
											value: e.stops,
											onChange: (e) => v(t, "stops", e.target.value)
										})
									}),
									/* @__PURE__ */ (0, I.jsxs)("details", {
										className: "avanzate rounded-lg border bg-muted/30 px-3 py-2",
										children: [/* @__PURE__ */ (0, I.jsx)("summary", {
											className: "cursor-pointer py-1 text-sm text-muted-foreground",
											children: "Fermata di destinazione (facoltativa)"
										}), /* @__PURE__ */ (0, I.jsxs)("div", {
											className: "mt-2 space-y-3",
											children: [/* @__PURE__ */ (0, I.jsxs)("div", {
												className: "grid gap-3 sm:grid-cols-4",
												children: [
													/* @__PURE__ */ (0, I.jsx)(G, {
														label: "ID fermata",
														children: /* @__PURE__ */ (0, I.jsx)(L, {
															"data-ds": "id",
															maxLength: 32,
															value: e.dsId,
															onChange: (e) => v(t, "dsId", e.target.value)
														})
													}),
													/* @__PURE__ */ (0, I.jsx)(G, {
														label: "Nome",
														children: /* @__PURE__ */ (0, I.jsx)(L, {
															"data-ds": "nome",
															maxLength: 80,
															value: e.dsNome,
															onChange: (e) => v(t, "dsNome", e.target.value)
														})
													}),
													/* @__PURE__ */ (0, I.jsx)(G, {
														label: "Tipo",
														children: /* @__PURE__ */ (0, I.jsxs)(kc, {
															"data-ds": "tipo",
															value: e.dsTipo,
															onChange: (e) => v(t, "dsTipo", e.target.value),
															children: [
																/* @__PURE__ */ (0, I.jsx)("option", {
																	value: "bus",
																	children: "Bus"
																}),
																/* @__PURE__ */ (0, I.jsx)("option", {
																	value: "treno",
																	children: "Treno"
																}),
																/* @__PURE__ */ (0, I.jsx)("option", {
																	value: "entrambi",
																	children: "Entrambi"
																})
															]
														})
													}),
													/* @__PURE__ */ (0, I.jsx)(G, {
														label: "Zona",
														children: /* @__PURE__ */ (0, I.jsx)(L, {
															"data-ds": "zona",
															maxLength: 8,
															value: e.dsZona,
															onChange: (e) => v(t, "dsZona", e.target.value)
														})
													})
												]
											}), /* @__PURE__ */ (0, I.jsxs)("div", {
												className: "grid gap-3 sm:grid-cols-3",
												children: [
													/* @__PURE__ */ (0, I.jsx)(G, {
														label: "Latitudine",
														children: /* @__PURE__ */ (0, I.jsx)(L, {
															"data-ds": "lat",
															inputMode: "decimal",
															value: e.dsLat,
															onChange: (e) => v(t, "dsLat", e.target.value)
														})
													}),
													/* @__PURE__ */ (0, I.jsx)(G, {
														label: "Longitudine",
														children: /* @__PURE__ */ (0, I.jsx)(L, {
															"data-ds": "lon",
															inputMode: "decimal",
															value: e.dsLon,
															onChange: (e) => v(t, "dsLon", e.target.value)
														})
													}),
													/* @__PURE__ */ (0, I.jsx)(G, {
														label: "Indirizzo",
														children: /* @__PURE__ */ (0, I.jsx)(L, {
															"data-ds": "indirizzo",
															maxLength: 120,
															value: e.dsIndirizzo,
															onChange: (e) => v(t, "dsIndirizzo", e.target.value)
														})
													})
												]
											})]
										})]
									}),
									/* @__PURE__ */ (0, I.jsxs)("div", {
										className: "corse rounded-lg border p-3",
										children: [/* @__PURE__ */ (0, I.jsxs)("div", {
											className: "flex items-center justify-between gap-2",
											children: [/* @__PURE__ */ (0, I.jsx)("b", {
												className: "text-sm",
												children: "Corse simboliche"
											}), /* @__PURE__ */ (0, I.jsx)(Nn, {
												type: "button",
												variant: "secondary",
												size: "sm",
												"data-aggiungi-corsa": !0,
												onClick: () => b(t),
												children: "+ Corsa"
											})]
										}), /* @__PURE__ */ (0, I.jsx)("div", {
											"data-corse": !0,
											className: "space-y-3",
											children: (e.runs || []).map((e, n) => /* @__PURE__ */ (0, I.jsxs)("div", {
												className: F("corsa mt-3 space-y-2 rounded-lg border bg-card p-3"),
												"data-corsa": n,
												children: [
													/* @__PURE__ */ (0, I.jsxs)("div", {
														className: "flex items-center justify-between gap-2",
														children: [/* @__PURE__ */ (0, I.jsxs)("span", {
															className: "text-xs font-medium text-muted-foreground",
															children: ["Corsa ", n + 1]
														}), /* @__PURE__ */ (0, I.jsx)(Nn, {
															type: "button",
															variant: "ghost",
															size: "sm",
															className: "text-destructive hover:bg-destructive/10 hover:text-destructive",
															"data-rimuovi-corsa": !0,
															onClick: () => x(t, n),
															children: "Rimuovi"
														})]
													}),
													/* @__PURE__ */ (0, I.jsxs)("div", {
														className: "grid gap-3 sm:grid-cols-2",
														children: [/* @__PURE__ */ (0, I.jsx)(G, {
															label: "Partenza (MM-GGTHH:MM)",
															children: /* @__PURE__ */ (0, I.jsx)(L, {
																"data-corsa-campo": "departure",
																maxLength: 11,
																value: e.departure,
																onChange: (e) => y(t, n, "departure", e.target.value)
															})
														}), /* @__PURE__ */ (0, I.jsx)(G, {
															label: "Arrivo (HH:MM)",
															children: /* @__PURE__ */ (0, I.jsx)(L, {
																"data-corsa-campo": "arrivo",
																maxLength: 5,
																value: e.arrivo,
																onChange: (e) => y(t, n, "arrivo", e.target.value)
															})
														})]
													}),
													/* @__PURE__ */ (0, I.jsx)(G, {
														label: "Nota corsa",
														children: /* @__PURE__ */ (0, I.jsx)(L, {
															"data-corsa-campo": "note",
															maxLength: 80,
															value: e.note,
															onChange: (e) => y(t, n, "note", e.target.value)
														})
													})
												]
											}, n))
										})]
									}),
									/* @__PURE__ */ (0, I.jsx)("p", { children: /* @__PURE__ */ (0, I.jsx)(Nn, {
										type: "button",
										variant: "ghost",
										size: "sm",
										className: "text-destructive hover:bg-destructive/10 hover:text-destructive",
										"data-rimuovi-servizio": !0,
										onClick: () => S(t),
										children: "Rimuovi servizio"
									}) })
								]
							})]
						}, t);
					}) : /* @__PURE__ */ (0, I.jsx)("p", {
						className: "text-[12.5px] text-muted-foreground",
						children: "Nessun servizio. Aggiungine uno per iniziare."
					})
				})
			]
		}),
		/* @__PURE__ */ (0, I.jsxs)("div", {
			className: "barra-salva mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-card px-4 py-3 shadow-md",
			children: [/* @__PURE__ */ (0, I.jsx)("span", {
				id: "servizi-modifiche",
				className: F("text-sm", d ? "modificato font-medium text-att" : "text-muted-foreground"),
				children: d ? "Ci sono modifiche da salvare" : "Nessuna modifica da salvare"
			}), /* @__PURE__ */ (0, I.jsx)("span", {
				className: "barra-salva-azioni flex flex-wrap items-center gap-2",
				children: /* @__PURE__ */ (0, I.jsx)(Nn, {
					type: "button",
					id: "servizi-salva",
					disabled: o || !d,
					onClick: c,
					children: "Salva servizi"
				})
			})]
		}),
		/* @__PURE__ */ (0, I.jsx)(gc, {
			id: "servizi-esito",
			esito: s,
			className: "mt-2.5"
		})
	] });
}
// src/admin/Notifica.jsx
function Nc({ notifica: e, setNotifica: t, quadro: n, notifiche: r, esito: i, inviando: a, onInvia: o, onAggiorna: s, onSvuota: c }) {
	let l = !n || !!(n.sistema && n.sistema.vapid), u = n ? W(n.push && n.push.iscritti) : null, d = e.titolo.trim(), f = e.testo.trim(), p = e.linea.trim(), m = e.fermata.trim(), h = [];
	p && h.push("Linea " + p), m && h.push("Fermata " + m);
	let g = (h.length ? h.join(" · ") + " · " : "") + "Muovi Bologna · adesso", _ = (e, n) => {
		t((t) => ({
			...t,
			[e]: n
		}));
	};
	return /* @__PURE__ */ (0, I.jsxs)("section", { children: [
		/* @__PURE__ */ (0, I.jsx)(mc, {
			occhiello: "Notifica a tutti",
			titolo: "Invia un messaggio ai telefoni",
			azione: /* @__PURE__ */ (0, I.jsx)(In, {
				id: "notifica-destinatari",
				variant: "soft",
				children: u == null ? "Destinatari: –" : "Destinatari: " + u
			}),
			children: /* @__PURE__ */ (0, I.jsx)(hc, { children: "Il testo arriva a ogni telefono iscritto, anche ad app chiusa. Parte subito: non si può annullare." })
		}),
		/* @__PURE__ */ (0, I.jsxs)("div", {
			className: "grid gap-4 lg:grid-cols-2",
			children: [/* @__PURE__ */ (0, I.jsxs)(bc, {
				className: "p-5",
				children: [
					/* @__PURE__ */ (0, I.jsx)("h3", {
						className: "text-sm font-semibold",
						children: "Componi il messaggio"
					}),
					/* @__PURE__ */ (0, I.jsxs)("form", {
						id: "form-notifica",
						className: "mt-3 space-y-3",
						onSubmit: o,
						children: [
							/* @__PURE__ */ (0, I.jsx)(G, {
								label: "Titolo",
								extra: /* @__PURE__ */ (0, I.jsxs)("span", {
									id: "notifica-titolo-conteggio",
									className: "text-xs font-normal tabular-nums text-muted-foreground",
									children: [e.titolo.length, "/120"]
								}),
								children: /* @__PURE__ */ (0, I.jsx)(L, {
									id: "notifica-titolo",
									maxLength: 120,
									required: !0,
									value: e.titolo,
									onChange: (e) => _("titolo", e.target.value)
								})
							}),
							/* @__PURE__ */ (0, I.jsx)(G, {
								label: "Testo",
								extra: /* @__PURE__ */ (0, I.jsxs)("span", {
									id: "notifica-testo-conteggio",
									className: "text-xs font-normal tabular-nums text-muted-foreground",
									children: [e.testo.length, "/220"]
								}),
								children: /* @__PURE__ */ (0, I.jsx)(Ac, {
									id: "notifica-testo",
									maxLength: 220,
									value: e.testo,
									onChange: (e) => _("testo", e.target.value)
								})
							}),
							/* @__PURE__ */ (0, I.jsxs)("div", {
								className: "grid gap-3 sm:grid-cols-2",
								children: [/* @__PURE__ */ (0, I.jsx)(G, {
									label: "Fermata (facoltativa)",
									children: /* @__PURE__ */ (0, I.jsx)(L, {
										id: "notifica-fermata",
										maxLength: 24,
										placeholder: "es. 100",
										value: e.fermata,
										onChange: (e) => _("fermata", e.target.value)
									})
								}), /* @__PURE__ */ (0, I.jsx)(G, {
									label: "Linea (facoltativa)",
									children: /* @__PURE__ */ (0, I.jsx)(L, {
										id: "notifica-linea",
										maxLength: 8,
										placeholder: "es. 25",
										value: e.linea,
										onChange: (e) => _("linea", e.target.value)
									})
								})]
							}),
							/* @__PURE__ */ (0, I.jsx)("p", {
								className: "pt-1",
								children: /* @__PURE__ */ (0, I.jsx)(Nn, {
									type: "submit",
									id: "notifica-invia",
									disabled: !l || a,
									children: "Invia a tutti"
								})
							})
						]
					}),
					/* @__PURE__ */ (0, I.jsx)(gc, {
						id: "notifica-esito",
						esito: i,
						className: "mt-2"
					})
				]
			}), /* @__PURE__ */ (0, I.jsxs)(bc, {
				className: "p-5",
				children: [
					/* @__PURE__ */ (0, I.jsx)("h3", {
						className: "text-sm font-semibold",
						children: "Anteprima sul telefono"
					}),
					/* @__PURE__ */ (0, I.jsxs)("div", {
						className: "anteprima-push mt-3 flex gap-3 rounded-xl border bg-muted p-3.5",
						children: [/* @__PURE__ */ (0, I.jsx)("div", {
							className: "push-icona grid size-10 shrink-0 place-items-center rounded-lg bg-primary text-sm font-bold text-primary-foreground",
							children: "MB"
						}), /* @__PURE__ */ (0, I.jsxs)("div", {
							className: "min-w-0",
							children: [
								/* @__PURE__ */ (0, I.jsx)("b", {
									id: "notifica-anteprima-titolo",
									className: "block text-sm font-semibold",
									children: d || "Titolo della notifica"
								}),
								/* @__PURE__ */ (0, I.jsx)("p", {
									id: "notifica-anteprima-testo",
									className: "text-sm text-muted-foreground",
									children: f || "Qui compare il testo del messaggio."
								}),
								/* @__PURE__ */ (0, I.jsx)("span", {
									id: "notifica-anteprima-meta",
									className: "meta text-xs text-muted-foreground",
									children: g
								})
							]
						})]
					}),
					/* @__PURE__ */ (0, I.jsx)(hc, { children: "L'anteprima non viene inviata. Il messaggio reale parte solo con «Invia a tutti»." }),
					/* @__PURE__ */ (0, I.jsx)("p", {
						id: "notifica-avviso",
						hidden: l,
						className: "avviso mt-3 rounded-xl border border-att-bordo bg-att-sfondo px-3 py-2 text-sm text-att",
						children: l ? "" : "Le notifiche push non sono configurate: manca la chiave VAPID nel Worker. L'invio non può partire."
					})
				]
			})]
		}),
		/* @__PURE__ */ (0, I.jsxs)(bc, {
			className: "mt-4 p-5",
			children: [/* @__PURE__ */ (0, I.jsxs)("div", {
				className: "testa-sezione flex flex-wrap items-center justify-between gap-2",
				children: [/* @__PURE__ */ (0, I.jsx)("h3", {
					className: "text-sm font-semibold",
					children: "Storico invii"
				}), /* @__PURE__ */ (0, I.jsxs)("span", {
					className: "flex flex-wrap items-center gap-2",
					children: [/* @__PURE__ */ (0, I.jsx)(Nn, {
						type: "button",
						variant: "secondary",
						size: "sm",
						id: "storico-aggiorna",
						onClick: s,
						children: "Aggiorna"
					}), /* @__PURE__ */ (0, I.jsx)(Nn, {
						type: "button",
						variant: "secondary",
						size: "sm",
						id: "storico-svuota",
						onClick: c,
						children: "Vuota"
					})]
				})]
			}), /* @__PURE__ */ (0, I.jsx)("div", {
				id: "notifiche-storico",
				className: "storico mt-3",
				children: /* @__PURE__ */ (0, I.jsx)(_c, { elenco: r })
			})]
		})
	] });
}
// src/admin/Dati.jsx
function Pc({ quadro: e }) {
	let t = e || {}, n = t.dati || {}, r = n.conteggi || {}, i = t.sistema || {}, a = n.salute || {}, o = pc(e), s = o.indexOf("urgente") !== -1, c = e ? s ? "Da controllare" : o.length ? "Da verificare" : "Dati in ordine" : "Caricamento…", l = e ? s ? "urgente" : o.length ? "attenzione" : "ok" : "ok", u = [
		["Versione dataset", n.versione || "–"],
		["Data dataset", n.data ? Js(n.data) : "–"],
		["Giorni dall'aggiornamento", n.giorni == null ? "–" : n.giorni],
		["Fermate", r.fermate],
		["Linee", r.linee],
		["Corse", r.corse],
		["Forme", r.forme],
		["Indirizzi", r.indirizzi],
		["File pubblicati", n.file && n.file.totale],
		["Byte totali", Ys(n.file && n.file.byte)]
	], d = [
		["Differenze fermate", a.differenze],
		["Linee senza corse", a.lineeSenzaCorse],
		["Linee GTFS assenti", a.lineeGtfsAssenti],
		["Avvisi attivi", n.avvisi && n.avvisi.totale],
		["Notizie", n.notizie && n.notizie.totale],
		["Accessibilità note", n.accessibilita && n.accessibilita.noti],
		["Accessibilità sconosciute", n.accessibilita && n.accessibilita.sconosciute],
		["Stati accessibilità live", n.accessibilitaLive && n.accessibilitaLive.totale]
	].map((e) => [e[0], W(e[1])]), f = [
		["VAPID", i.vapid ? "Configurate" : "Mancanti"],
		["Password admin", i.admin ? "Configurata" : "Mancante"],
		["Origini consentite", Array.isArray(i.origin) ? i.origin.join(", ") || "Nessuna" : "–"],
		["Configurazione salvata", i.configAggiornato ? Ks(i.configAggiornato) : "Mai"],
		["Servizi salvati", i.serviziAggiornato ? Ks(i.serviziAggiornato) : "File incluso"]
	];
	return /* @__PURE__ */ (0, I.jsxs)("section", { children: [
		/* @__PURE__ */ (0, I.jsx)(mc, {
			occhiello: "Dati e sistema",
			titolo: "Salute della piattaforma",
			azione: /* @__PURE__ */ (0, I.jsxs)(In, {
				id: "dati-giudizio",
				variant: l,
				className: "min-h-[30px] px-2.5 text-xs",
				children: [/* @__PURE__ */ (0, I.jsx)("span", {
					className: "inline-block size-1.5 rounded-full bg-current",
					"aria-hidden": "true"
				}), c]
			}),
			children: /* @__PURE__ */ (0, I.jsx)(hc, { children: "Conteggi, pubblicazione e controlli automatici. I valori arrivano dal Worker e dai file pubblicati." })
		}),
		/* @__PURE__ */ (0, I.jsxs)("div", {
			className: "grid gap-4 lg:grid-cols-2",
			children: [/* @__PURE__ */ (0, I.jsxs)(bc, {
				className: "p-5",
				children: [
					/* @__PURE__ */ (0, I.jsx)("h3", {
						className: "text-sm font-semibold",
						children: "Dataset"
					}),
					/* @__PURE__ */ (0, I.jsx)("div", {
						id: "dati-stato",
						className: "dettagli mt-2.5",
						children: e ? /* @__PURE__ */ (0, I.jsx)(vc, { voci: u }) : null
					}),
					/* @__PURE__ */ (0, I.jsx)(hc, { children: "La data è quella dell'ultimo aggiornamento del dataset." })
				]
			}), /* @__PURE__ */ (0, I.jsxs)(bc, {
				className: "p-5",
				children: [
					/* @__PURE__ */ (0, I.jsx)("h3", {
						className: "text-sm font-semibold",
						children: "Salute del dataset"
					}),
					/* @__PURE__ */ (0, I.jsx)("div", {
						id: "dati-salute",
						className: "dettagli mt-2.5",
						children: e ? /* @__PURE__ */ (0, I.jsx)(vc, { voci: d }) : null
					}),
					/* @__PURE__ */ (0, I.jsxs)(hc, { children: [
						"«Linee senza corse» e «linee GTFS assenti» sono controlli del report generato da",
						" ",
						/* @__PURE__ */ (0, I.jsx)("code", {
							className: "rounded bg-muted px-1 py-0.5 font-mono text-[11px]",
							children: "scripts/verifica-linee.js"
						}),
						"."
					] })
				]
			})]
		}),
		/* @__PURE__ */ (0, I.jsxs)(bc, {
			className: "mt-4 p-5",
			children: [/* @__PURE__ */ (0, I.jsx)("h3", {
				className: "text-sm font-semibold",
				children: "Sistema"
			}), /* @__PURE__ */ (0, I.jsx)("div", {
				id: "sistema-dettagli",
				className: "dettagli mt-2.5",
				children: e ? /* @__PURE__ */ (0, I.jsx)(vc, { voci: f }) : null
			})]
		})
	] });
}
// src/admin/AdminApp.jsx
var Fc = [
	{
		id: "panoramica",
		etichetta: "Panoramica",
		Icona: ge
	},
	{
		id: "config",
		etichetta: "Configurazione",
		Icona: xe
	},
	{
		id: "servizi",
		etichetta: "Servizi speciali",
		Icona: ue
	},
	{
		id: "notifica",
		etichetta: "Notifica a tutti",
		Icona: D
	},
	{
		id: "dati",
		etichetta: "Dati e sistema",
		Icona: me
	}
], Ic = {
	testo: "",
	errore: !1
};
function Lc() {
	let [e, t] = y.useState(!1), [n, r] = y.useState(() => ec()), [i, a] = y.useState(null), [o, s] = y.useState({
		accesso: Ic,
		stato: Ic,
		config: Ic,
		servizi: Ic,
		notifica: Ic
	}), [c, l] = y.useState({
		valore: "",
		mostra: !1,
		controllo: !1
	}), [u, d] = y.useState(!1), [f, p] = y.useState(tc), [m, h] = y.useState(null), [g, _] = y.useState(!1), [v, b] = y.useState([]), [x, S] = y.useState(null), [ee, C] = y.useState("Caricamento…"), [w, te] = y.useState(""), [T, ne] = y.useState(!1), [re, ie] = y.useState({
		titolo: "",
		testo: "",
		fermata: "",
		linea: ""
	}), [ae, oe] = y.useState(!1), [se, ce] = y.useState(null), E = y.useRef(0), D = y.useRef({
		quadro: null,
		config: null,
		servizi: null
	}), le = y.useRef(0), ue = m !== null && JSON.stringify(rc(f)) !== m, de = x !== null && JSON.stringify(cc(v)) !== x, fe = fc(i), pe = fe.some((e) => e.livello === "urgente"), me = fe.some((e) => e.livello === "attenzione"), he = i ? pe ? "Da controllare" : me ? "Attenzione" : "Tutto ok" : "Caricamento…", ge = i ? pe ? "urgente" : me ? "attenzione" : "ok" : "ok", O = (e, t, n) => {
		s((r) => ({
			...r,
			[e]: {
				testo: t || "",
				errore: !!n
			}
		}));
	};
	function ve(e) {
		Zs(""), E.current += 1, D.current = {
			quadro: null,
			config: null,
			servizi: null
		}, le.current += 1, t(!1), a(null), p(tc()), h(null), _(!1), b([]), S(null), C("Caricamento…"), te(""), ne(!1), ie({
			titolo: "",
			testo: "",
			fermata: "",
			linea: ""
		}), oe(!1), ce(null), d(!1), l({
			valore: "",
			mostra: !1,
			controllo: !1
		}), s({
			accesso: {
				testo: e || "",
				errore: !1
			},
			stato: Ic,
			config: Ic,
			servizi: Ic,
			notifica: Ic
		});
	}
	function be(e) {
		if (r(e), location.hash !== "#" + e) try {
			history.replaceState(null, "", "#" + e);
		} catch {}
	}
	function xe(e, t) {
		Hs.indexOf(e) === -1 && (e = "panoramica"), be(e), t && ((e === "panoramica" || e === "dati") && Ce(), e === "config" && !ue && m === null && we(), e === "servizi" && !de && x === null && Te(), e === "notifica" && Ee());
	}
	function k(e) {
		xe(e, !0), window.setTimeout(() => {
			let t = document.getElementById("tab-" + e);
			t && t.focus();
		}, 0);
	}
	function A() {
		E.current += 1, t(!0), be(ec()), Se();
	}
	async function Se() {
		d(!0);
		try {
			await Promise.all([
				Ce(),
				we(),
				Te(),
				Ee()
			]);
		} finally {
			d(!1);
		}
	}
	async function Ce() {
		if (D.current.quadro) return;
		let e = {};
		D.current.quadro = e;
		let t = E.current;
		try {
			let e = await $s("/admin/quadro", { timeout: 3e4 });
			if (t !== E.current) return;
			if (e.stato === 401) {
				ve("Password non più valida: rientra.");
				return;
			}
			if (e.stato !== 200 || !e.dati) {
				O("stato", Qs(e.stato), !0);
				return;
			}
			a(e.dati), O("stato", "");
		} finally {
			D.current.quadro === e && (D.current.quadro = null);
		}
	}
	async function we() {
		if (D.current.config) return;
		let e = {};
		D.current.config = e;
		let t = E.current;
		try {
			let e = await $s("/admin/config");
			if (t !== E.current) return;
			if (e.stato === 401) {
				ve("Password non più valida: rientra.");
				return;
			}
			if (e.stato !== 200 || !e.dati) {
				O("config", Qs(e.stato), !0);
				return;
			}
			let n = nc(e.dati.config || e.dati);
			p(n), h(JSON.stringify(rc(n))), O("config", "");
		} finally {
			D.current.config === e && (D.current.config = null);
		}
	}
	async function Te() {
		if (D.current.servizi) return;
		let e = {};
		D.current.servizi = e;
		let t = E.current;
		try {
			let e = await $s("/admin/servizi");
			if (t !== E.current) return;
			if (e.stato === 401) {
				ve("Password non più valida: rientra.");
				return;
			}
			if (e.stato !== 200 || !e.dati) {
				C(Qs(e.stato));
				return;
			}
			let n = Array.isArray(e.dati.servizi) ? e.dati.servizi : [], r = n.map(oc);
			b(r), C((e.dati.origine === "admin" ? "Salvati da questa pagina" + (e.dati.aggiornato ? " il " + Ks(e.dati.aggiornato) : "") : "File incluso nell'app: il primo salvataggio crea la copia modificabile") + " · " + n.length + " " + Gs(n.length, "servizio", "servizi")), S(JSON.stringify(cc(r))), O("servizi", "");
		} finally {
			D.current.servizi === e && (D.current.servizi = null);
		}
	}
	async function Ee() {
		let e = ++le.current, t = E.current, n = await $s("/admin/notifiche");
		t === E.current && e === le.current && (n.stato === 401 ? ve("Password non più valida: rientra.") : n.stato === 200 && n.dati && ce(Array.isArray(n.dati.notifiche) ? n.dati.notifiche : []));
	}
	async function De(e) {
		e.preventDefault();
		let t = c.valore.trim();
		if (!t) return;
		l((e) => ({
			...e,
			controllo: !0
		})), O("accesso", "Controllo…");
		let n = await $s("/admin/login", {
			metodo: "POST",
			corpo: { password: t },
			password: ""
		});
		l((e) => ({
			...e,
			controllo: !1
		})), n.stato === 200 ? (Zs(t), O("accesso", ""), A()) : O("accesso", Qs(n.stato), !0);
	}
	function Oe() {
		(!ue && !de || window.confirm("Ci sono modifiche non salvate. Ricaricare i dati e perderle?")) && Se();
	}
	async function ke() {
		let e = rc(f);
		if (e.banner.attivo && !e.banner.testo) {
			O("config", "Scrivi il testo del messaggio globale.", !0);
			return;
		}
		if (e.manutenzione.attiva && !e.manutenzione.testo) {
			O("config", "Scrivi il testo della manutenzione.", !0);
			return;
		}
		_(!0), O("config", "Salvo…");
		let t = E.current;
		try {
			let n = await $s("/admin/config", {
				metodo: "PUT",
				corpo: { config: e }
			});
			if (t !== E.current) return;
			if (n.stato === 401) {
				ve("Password non più valida: rientra.");
				return;
			}
			if (n.stato !== 200) {
				O("config", Qs(n.stato), !0);
				return;
			}
			let r = nc(n.dati && n.dati.config ? n.dati.config : e);
			p(r), h(JSON.stringify(rc(r))), O("config", "Salvato. L'app lo applica alla prossima apertura."), Ce();
		} finally {
			_(!1);
		}
	}
	function Ae() {
		if (!ue || window.confirm("Annullare le modifiche non salvate?")) {
			if (m !== null) try {
				p(JSON.parse(m));
			} catch {
				p(tc());
			}
			else {
				let e = tc();
				p(e), h(JSON.stringify(rc(e)));
			}
			O("config", "");
		}
	}
	async function je() {
		let e = cc(v);
		if (!lc(e)) {
			O("servizi", "Controlla ID univoci, date MM-GG, corse MM-GGTHH:MM e coordinate della fermata.", !0);
			return;
		}
		ne(!0), O("servizi", "Salvo…");
		let t = E.current;
		try {
			let n = await $s("/admin/servizi", {
				metodo: "PUT",
				corpo: { servizi: e }
			});
			if (t !== E.current) return;
			if (n.stato === 401) {
				ve("Password non più valida: rientra.");
				return;
			}
			if (n.stato !== 200) {
				O("servizi", Qs(n.stato), !0);
				return;
			}
			S(JSON.stringify(e)), O("servizi", "Salvato. L'app lo usa alla prossima apertura."), Ce();
		} finally {
			ne(!1);
		}
	}
	function Me() {
		(!de || window.confirm("Ci sono modifiche non salvate. Ricaricare i servizi e perderle?")) && Te();
	}
	function Ne() {
		b((e) => [...e, uc(e)]);
	}
	function Pe(e) {
		e.preventDefault();
		let t = re.titolo.trim();
		t && (i && i.sistema && !i.sistema.vapid ? O("notifica", "Le notifiche push non sono configurate: manca la chiave VAPID.", !0) : window.confirm("Inviare la notifica a tutti gli iscritti? Non si può annullare.") && Fe({
			titolo: t,
			corpo: re.testo.trim(),
			fermata: re.fermata.trim(),
			linea: re.linea.trim()
		}));
	}
	async function Fe(e) {
		oe(!0);
		let t = "admin-" + Date.now(), n = E.current, r = 0, i = 0, a = 0, o = null, s = 0;
		try {
			do {
				let c = Object.assign({ tag: t }, e);
				o && (c.cursore = o);
				let l = await $s("/admin/notifica", {
					metodo: "POST",
					corpo: c
				});
				if (n !== E.current) return;
				if (l.stato === 401) {
					ve("Password non più valida: rientra.");
					return;
				}
				if (l.stato !== 200 || !l.dati) {
					O("notifica", Qs(l.stato), !0);
					return;
				}
				r += l.dati.inviati || 0, i += l.dati.falliti || 0, a += l.dati.rimossi || 0, o = l.dati.cursore || null, s += 1, O("notifica", "Inviati " + r + "…");
			} while (o && s < 200);
			if (O("notifica", "Fatto: " + r + " inviate, " + i + " fallite" + (a ? ", " + a + " iscrizioni scadute rimosse" : "") + "." + (o ? " Restano altri iscritti: premi di nuovo per continuare." : "")), ie({
				titolo: "",
				testo: "",
				fermata: "",
				linea: ""
			}), await $s("/admin/notifiche", {
				metodo: "POST",
				corpo: {
					titolo: e.titolo,
					corpo: e.corpo,
					fermata: e.fermata,
					linea: e.linea,
					inviati: r,
					falliti: i,
					rimossi: a,
					tag: t
				}
			}), n !== E.current) return;
			Ee(), Ce();
		} finally {
			oe(!1);
		}
	}
	async function Ie() {
		if (!window.confirm("Svuotare lo storico delle notifiche? I telefoni non cambiano.")) return;
		let e = E.current, t = await $s("/admin/notifiche", { metodo: "DELETE" });
		e === E.current && (t.stato === 401 ? ve("Password non più valida: rientra.") : t.stato === 200 ? (ce([]), O("notifica", "Storico svuotato.")) : O("notifica", Qs(t.stato), !0));
	}
	return y.useEffect(() => {
		if (!Xs()) return;
		let e = !0;
		return (async () => {
			let t = await $s("/admin/stato");
			e && (t.stato === 200 ? A() : t.stato === 401 ? ve("La password non è più valida: rientra.") : t.stato === 0 && O("accesso", Qs(0), !0));
		})(), () => {
			e = !1;
		};
	}, []), y.useEffect(() => {
		if (!e || n !== "panoramica") return;
		let t = window.setInterval(() => {
			document.visibilityState === "visible" && Ce();
		}, Us);
		return () => window.clearInterval(t);
	}, [e, n]), /* @__PURE__ */ (0, I.jsxs)(I.Fragment, { children: [/* @__PURE__ */ (0, I.jsx)("header", {
		className: "barra-superiore sticky top-0 z-30 border-b bg-card text-card-foreground",
		children: /* @__PURE__ */ (0, I.jsxs)("div", {
			className: "mx-auto flex max-w-[1220px] flex-wrap items-center justify-between gap-4 px-5 py-2.5",
			children: [/* @__PURE__ */ (0, I.jsxs)("div", {
				className: "marchio flex min-w-0 items-center gap-3",
				children: [/* @__PURE__ */ (0, I.jsx)("a", {
					className: "marchio-logo grid size-10 shrink-0 place-items-center rounded-md bg-primary text-sm font-extrabold tracking-wide text-primary-foreground no-underline",
					href: "./",
					"aria-label": "Torna all'app",
					children: "MB"
				}), /* @__PURE__ */ (0, I.jsxs)("div", {
					className: "min-w-0",
					children: [/* @__PURE__ */ (0, I.jsx)("a", {
						className: "marchio-app inline-flex min-h-6 items-center text-xs font-semibold text-muted-foreground no-underline hover:text-foreground",
						href: "./",
						children: "Muovi Bologna"
					}), /* @__PURE__ */ (0, I.jsx)("h1", {
						className: "mt-0.5 text-[19px] font-semibold leading-tight tracking-tight",
						children: "Centro di controllo"
					})]
				})]
			}), /* @__PURE__ */ (0, I.jsxs)("div", {
				id: "barra-azioni",
				hidden: !e,
				className: "barra-azioni flex flex-wrap items-center justify-end gap-2",
				children: [
					/* @__PURE__ */ (0, I.jsxs)(In, {
						id: "stato-generale",
						role: "status",
						variant: ge,
						className: "min-h-[30px] px-2.5 text-xs",
						children: [/* @__PURE__ */ (0, I.jsx)("span", {
							className: "inline-block size-1.5 rounded-full bg-current",
							"aria-hidden": "true"
						}), he]
					}),
					/* @__PURE__ */ (0, I.jsx)("span", {
						id: "ultimo-aggiornamento",
						className: "ultimo-aggiornamento whitespace-nowrap text-[11.5px] text-muted-foreground",
						children: i && i.generato ? "Controllato alle " + qs(i.generato) : "Mai aggiornato"
					}),
					/* @__PURE__ */ (0, I.jsxs)(Nn, {
						type: "button",
						variant: "secondary",
						size: "sm",
						id: "aggiorna-tutto",
						disabled: u,
						onClick: Oe,
						children: [/* @__PURE__ */ (0, I.jsx)(ye, {
							className: "size-3.5",
							"aria-hidden": "true"
						}), u ? "Aggiorno…" : "Aggiorna tutto"]
					}),
					/* @__PURE__ */ (0, I.jsxs)(Nn, {
						type: "button",
						variant: "secondary",
						size: "sm",
						id: "esci",
						onClick: () => ve("Sei uscito."),
						children: [/* @__PURE__ */ (0, I.jsx)(_e, {
							className: "size-3.5",
							"aria-hidden": "true"
						}), "Esci"]
					})
				]
			})]
		})
	}), /* @__PURE__ */ (0, I.jsxs)("main", {
		className: "contenitore mx-auto w-full max-w-[1220px] px-5 pb-12 pt-[22px]",
		children: [/* @__PURE__ */ (0, I.jsxs)("section", {
			id: "accesso",
			hidden: e,
			className: "accesso mx-auto mt-[7vh] w-full max-w-[440px] rounded-xl border bg-card p-6 text-card-foreground shadow-xs",
			children: [
				/* @__PURE__ */ (0, I.jsx)("div", {
					className: "accesso-marchio mb-4 grid size-11 place-items-center rounded-md bg-primary text-[15px] font-extrabold text-primary-foreground",
					children: "MB"
				}),
				/* @__PURE__ */ (0, I.jsx)("p", {
					className: "occhiello mb-1 text-[11px] font-bold uppercase tracking-[0.11em] text-rosso",
					children: "Area riservata"
				}),
				/* @__PURE__ */ (0, I.jsx)("h2", {
					className: "text-2xl font-semibold tracking-tight",
					children: "Centro di controllo"
				}),
				/* @__PURE__ */ (0, I.jsx)("p", {
					className: "nota mt-2 border-l-[3px] border-border pl-3 text-[13px] text-muted-foreground",
					children: "Qui puoi seguire il servizio, configurare l'app e inviare notifiche. La password è controllata dal Worker e non è scritta in questa pagina."
				}),
				/* @__PURE__ */ (0, I.jsxs)("form", {
					id: "form-accesso",
					autoComplete: "on",
					onSubmit: De,
					className: "mt-4",
					children: [
						/* @__PURE__ */ (0, I.jsx)(Pn, {
							htmlFor: "password",
							className: "mb-1.5",
							children: "Password"
						}),
						/* @__PURE__ */ (0, I.jsxs)("div", {
							className: "campo-password flex items-stretch gap-2",
							children: [/* @__PURE__ */ (0, I.jsx)(L, {
								id: "password",
								name: "password",
								type: c.mostra ? "text" : "password",
								autoComplete: "current-password",
								required: !0,
								value: c.valore,
								onChange: (e) => l((t) => ({
									...t,
									valore: e.target.value
								})),
								className: "flex-1"
							}), /* @__PURE__ */ (0, I.jsx)(Nn, {
								type: "button",
								variant: "secondary",
								id: "mostra-password",
								"aria-pressed": c.mostra ? "true" : "false",
								onClick: () => l((e) => ({
									...e,
									mostra: !e.mostra
								})),
								className: "shrink-0",
								children: c.mostra ? "Nascondi" : "Mostra"
							})]
						}),
						/* @__PURE__ */ (0, I.jsx)(hc, { children: "La password resta solo in questa scheda del browser. Alla chiusura sparisce." }),
						/* @__PURE__ */ (0, I.jsx)("p", {
							className: "mt-3.5",
							children: /* @__PURE__ */ (0, I.jsx)(Nn, {
								type: "submit",
								id: "entra",
								disabled: c.controllo,
								children: "Entra"
							})
						})
					]
				}),
				/* @__PURE__ */ (0, I.jsx)(gc, {
					id: "esito-accesso",
					esito: o.accesso,
					className: "mt-3"
				})
			]
		}), e ? /* @__PURE__ */ (0, I.jsx)("div", {
			id: "pannello",
			children: /* @__PURE__ */ (0, I.jsx)(Is, {
				value: n,
				onValueChange: (e) => xe(e, !0),
				orientation: "vertical",
				children: /* @__PURE__ */ (0, I.jsxs)("div", {
					className: "guscio grid items-start gap-[22px] md:grid-cols-[205px_minmax(0,1fr)]",
					children: [/* @__PURE__ */ (0, I.jsxs)("aside", {
						className: "laterale min-w-0 md:sticky md:top-[74px]",
						children: [
							/* @__PURE__ */ (0, I.jsx)("p", {
								className: "etichetta-laterale mb-1.5 px-2 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground",
								children: "Sezioni"
							}),
							/* @__PURE__ */ (0, I.jsx)(Ls, {
								"aria-label": "Sezioni",
								className: "tabs flex h-auto w-full flex-col items-stretch gap-1 rounded-xl bg-muted p-1.5 max-md:grid max-md:grid-cols-2",
								children: Fc.map(({ id: e, etichetta: t, Icona: n }) => /* @__PURE__ */ (0, I.jsxs)(Rs, {
									id: "tab-" + e,
									"data-scheda": e,
									"aria-controls": "scheda-" + e,
									value: e,
									className: "h-auto w-full justify-start gap-2 rounded-md px-2.5 py-2 text-left text-[13.5px] font-semibold data-[state=active]:bg-background data-[state=active]:text-primary data-[state=active]:shadow-xs",
									children: [/* @__PURE__ */ (0, I.jsx)(n, {
										className: "size-4",
										"aria-hidden": "true"
									}), t]
								}, e))
							}),
							/* @__PURE__ */ (0, I.jsxs)("div", {
								className: "laterale-piede mt-4 hidden border-t pt-3 md:block",
								children: [/* @__PURE__ */ (0, I.jsx)("span", {
									className: "block text-[11px] text-muted-foreground",
									children: "Accesso rapido"
								}), /* @__PURE__ */ (0, I.jsx)("a", {
									href: "./",
									target: "_blank",
									rel: "noopener",
									className: "inline-flex min-h-8 items-center text-[12.5px] font-medium text-rosso",
									children: "Apri l'app ↗"
								})]
							})
						]
					}), /* @__PURE__ */ (0, I.jsxs)("div", {
						className: "contenuto min-w-0",
						children: [
							/* @__PURE__ */ (0, I.jsx)(zs, {
								value: "panoramica",
								id: "scheda-panoramica",
								"aria-labelledby": "tab-panoramica",
								className: "mt-0",
								children: /* @__PURE__ */ (0, I.jsx)(Oc, {
									quadro: i,
									problemi: fe,
									notifiche: se,
									onVai: k,
									esitoStato: o.stato
								})
							}),
							/* @__PURE__ */ (0, I.jsx)(zs, {
								value: "config",
								id: "scheda-config",
								"aria-labelledby": "tab-config",
								className: "mt-0",
								children: /* @__PURE__ */ (0, I.jsx)(jc, {
									config: f,
									setConfig: p,
									modificata: ue,
									salvando: g,
									esito: o.config,
									onSalva: ke,
									onAnnulla: Ae
								})
							}),
							/* @__PURE__ */ (0, I.jsx)(zs, {
								value: "servizi",
								id: "scheda-servizi",
								"aria-labelledby": "tab-servizi",
								className: "mt-0",
								children: /* @__PURE__ */ (0, I.jsx)(Mc, {
									servizi: v,
									setServizi: b,
									filtro: w,
									setFiltro: te,
									originale: x,
									origine: ee,
									salvando: T,
									esito: o.servizi,
									onSalva: je,
									onRicarica: Me,
									onAggiungi: Ne
								})
							}),
							/* @__PURE__ */ (0, I.jsx)(zs, {
								value: "notifica",
								id: "scheda-notifica",
								"aria-labelledby": "tab-notifica",
								className: "mt-0",
								children: /* @__PURE__ */ (0, I.jsx)(Nc, {
									notifica: re,
									setNotifica: ie,
									quadro: i,
									notifiche: se,
									esito: o.notifica,
									inviando: ae,
									onInvia: Pe,
									onAggiorna: Ee,
									onSvuota: Ie
								})
							}),
							/* @__PURE__ */ (0, I.jsx)(zs, {
								value: "dati",
								id: "scheda-dati",
								"aria-labelledby": "tab-dati",
								className: "mt-0",
								children: /* @__PURE__ */ (0, I.jsx)(Pc, { quadro: i })
							})
						]
					})]
				})
			})
		}) : null]
	})] });
}
// src/admin/main.jsx
var Rc = document.getElementById("radice-admin");
Rc && (0, b.createRoot)(Rc).render(/* @__PURE__ */ (0, I.jsx)(Lc, {}));
