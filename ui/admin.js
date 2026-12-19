// \0rolldown/runtime.js
var e = Object.create, t = Object.defineProperty, n = Object.getOwnPropertyDescriptor, r = Object.getOwnPropertyNames, i = Object.getPrototypeOf, a = Object.prototype.hasOwnProperty, o = (e, t, n) => () => {
	if (n) throw n[0];
	try {
		return e && (t = e(e = 0)), t;
	} catch (e) {
		throw n = [e], e;
	}
}, s = (e, t) => () => (t || (e((t = { exports: {} }).exports, t, t.exports), e = null), t.exports), c = (e, n) => {
	let r = Object.setPrototypeOf({}, null);
	for (var i in e) t(r, i, {
		get: e[i],
		enumerable: !0
	});
	return n & 1 || t(r, Symbol.toStringTag, { value: "Module" }), n & 2 ? r : Object.preventExtensions(r);
}, l = (e, i, o, s) => {
	if (i && typeof i == "object" || typeof i == "function") for (let c of r(i)) !a.call(e, c) && c !== o && (s = n(i, c), t(e, c, {
		get: s && s.get && !s.configurable ? s.get : () => i[c],
		enumerable: !s || s.enumerable
	}));
	return e;
}, u = (n, r, o) => (o = n == null ? {} : e(i(n)), l(r || !n || !n.__esModule || !a.call(n, "default") ? t(o, "default", {
	value: n,
	enumerable: !0
}) : o, n)), d = /* @__PURE__ */ s(((e) => {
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
	var C = Array.isArray;
	function w() {}
	var T = {
		H: null,
		A: null,
		T: null,
		S: null
	}, E = Object.prototype.hasOwnProperty;
	function D(e, n, r) {
		var i = r.ref;
		return {
			$$typeof: t,
			type: e,
			key: n,
			ref: i === void 0 ? null : i,
			props: r
		};
	}
	function O(e, t) {
		return D(e.type, t, e.props);
	}
	function ee(e) {
		return typeof e == "object" && !!e && e.$$typeof === t;
	}
	function te(e) {
		var t = {
			"=": "=0",
			":": "=2"
		};
		return "$" + e.replace(/[=:]/g, function(e) {
			return t[e];
		});
	}
	var ne = /\/+/g;
	function re(e, t) {
		return typeof e == "object" && e && e.key != null ? te("" + e.key) : t.toString(36);
	}
	function ie(e) {
		switch (e.status) {
			case "fulfilled": return e.value;
			case "rejected": throw e.reason;
			default: switch (typeof e.status == "string" ? e.then(w, w) : (e.status = "pending", e.then(function(t) {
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
	function ae(e, r, i, a, o) {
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
				case d: return c = e._init, ae(c(e._payload), r, i, a, o);
			}
		}
		if (c) return o = o(e), c = a === "" ? "." + re(e, 0) : a, C(o) ? (i = "", c != null && (i = c.replace(ne, "$&/") + "/"), ae(o, r, i, "", function(e) {
			return e;
		})) : o != null && (ee(o) && (o = O(o, i + (o.key == null || e && e.key === o.key ? "" : ("" + o.key).replace(ne, "$&/") + "/") + c)), r.push(o)), 1;
		c = 0;
		var l = a === "" ? "." : a + ":";
		if (C(e)) for (var u = 0; u < e.length; u++) a = e[u], s = l + re(a, u), c += ae(a, r, i, s, o);
		else if (u = h(e), typeof u == "function") for (e = u.call(e), u = 0; !(a = e.next()).done;) a = a.value, s = l + re(a, u++), c += ae(a, r, i, s, o);
		else if (s === "object") {
			if (typeof e.then == "function") return ae(ie(e), r, i, a, o);
			throw r = String(e), Error("Objects are not valid as a React child (found: " + (r === "[object Object]" ? "object with keys {" + Object.keys(e).join(", ") + "}" : r) + "). If you meant to render a collection of children, use an array instead.");
		}
		return c;
	}
	function k(e, t, n) {
		if (e == null) return e;
		var r = [], i = 0;
		return ae(e, r, "", "", function(e) {
			return t.call(n, e, i++);
		}), r;
	}
	function A(e) {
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
	var oe = typeof reportError == "function" ? reportError : function(e) {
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
	function se(e) {
		var t = T.T, n = {};
		n.types = t === null ? null : t.types, T.T = n;
		try {
			var r = e(), i = T.S;
			i !== null && i(n, r), typeof r == "object" && r && typeof r.then == "function" && r.then(w, oe);
		} catch (e) {
			oe(e);
		} finally {
			t !== null && n.types !== null && (t.types = n.types), T.T = t;
		}
	}
	function ce(e) {
		var t = T.T;
		if (t !== null) {
			var n = t.types;
			n === null ? t.types = [e] : n.indexOf(e) === -1 && n.push(e);
		} else se(ce.bind(null, e));
	}
	var le = {
		map: k,
		forEach: function(e, t, n) {
			k(e, function() {
				t.apply(this, arguments);
			}, n);
		},
		count: function(e) {
			var t = 0;
			return k(e, function() {
				t++;
			}), t;
		},
		toArray: function(e) {
			return k(e, function(e) {
				return e;
			}) || [];
		},
		only: function(e) {
			if (!ee(e)) throw Error("React.Children.only expected to receive a single React element child.");
			return e;
		}
	};
	e.Activity = f, e.Children = le, e.Component = y, e.Fragment = r, e.Profiler = a, e.PureComponent = x, e.StrictMode = i, e.Suspense = l, e.ViewTransition = p, e.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE = T, e.__COMPILER_RUNTIME = {
		__proto__: null,
		c: function(e) {
			return T.H.useMemoCache(e);
		}
	}, e.addTransitionType = ce, e.cache = function(e) {
		return function() {
			return e.apply(null, arguments);
		};
	}, e.cacheSignal = function() {
		return null;
	}, e.cloneElement = function(e, t, n) {
		if (e == null) throw Error("The argument must be a React element, but you passed " + e + ".");
		var r = _({}, e.props), i = e.key;
		if (t != null) for (a in t.key !== void 0 && (i = "" + t.key), t) !E.call(t, a) || a === "key" || a === "__self" || a === "__source" || a === "ref" && t.ref === void 0 || (r[a] = t[a]);
		var a = arguments.length - 2;
		if (a === 1) r.children = n;
		else if (1 < a) {
			for (var o = Array(a), s = 0; s < a; s++) o[s] = arguments[s + 2];
			r.children = o;
		}
		return D(e.type, i, r);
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
		if (t != null) for (r in t.key !== void 0 && (a = "" + t.key), t) E.call(t, r) && r !== "key" && r !== "__self" && r !== "__source" && (i[r] = t[r]);
		var o = arguments.length - 2;
		if (o === 1) i.children = n;
		else if (1 < o) {
			for (var s = Array(o), c = 0; c < o; c++) s[c] = arguments[c + 2];
			i.children = s;
		}
		if (e && e.defaultProps) for (r in o = e.defaultProps, o) i[r] === void 0 && (i[r] = o[r]);
		return D(e, a, i);
	}, e.createRef = function() {
		return { current: null };
	}, e.forwardRef = function(e) {
		return {
			$$typeof: c,
			render: e
		};
	}, e.isValidElement = ee, e.lazy = function(e) {
		return {
			$$typeof: d,
			_payload: {
				_status: -1,
				_result: e
			},
			_init: A
		};
	}, e.memo = function(e, t) {
		return {
			$$typeof: u,
			type: e,
			compare: t === void 0 ? null : t
		};
	}, e.startTransition = se, e.unstable_useCacheRefresh = function() {
		return T.H.useCacheRefresh();
	}, e.use = function(e) {
		return T.H.use(e);
	}, e.useActionState = function(e, t, n) {
		return T.H.useActionState(e, t, n);
	}, e.useCallback = function(e, t) {
		return T.H.useCallback(e, t);
	}, e.useContext = function(e) {
		return T.H.useContext(e);
	}, e.useDebugValue = function() {}, e.useDeferredValue = function(e, t) {
		return T.H.useDeferredValue(e, t);
	}, e.useEffect = function(e, t) {
		return T.H.useEffect(e, t);
	}, e.useEffectEvent = function(e) {
		return T.H.useEffectEvent(e);
	}, e.useId = function() {
		return T.H.useId();
	}, e.useImperativeHandle = function(e, t, n) {
		return T.H.useImperativeHandle(e, t, n);
	}, e.useInsertionEffect = function(e, t) {
		return T.H.useInsertionEffect(e, t);
	}, e.useLayoutEffect = function(e, t) {
		return T.H.useLayoutEffect(e, t);
	}, e.useMemo = function(e, t) {
		return T.H.useMemo(e, t);
	}, e.useOptimistic = function(e, t) {
		return T.H.useOptimistic(e, t);
	}, e.useReducer = function(e, t, n) {
		return T.H.useReducer(e, t, n);
	}, e.useRef = function(e) {
		return T.H.useRef(e);
	}, e.useState = function(e) {
		return T.H.useState(e);
	}, e.useSyncExternalStore = function(e, t, n) {
		return T.H.useSyncExternalStore(e, t, n);
	}, e.useTransition = function() {
		return T.H.useTransition();
	}, e.version = "19.3.1";
})), f = /* @__PURE__ */ s(((e, t) => {
	t.exports = d();
})), p = /* @__PURE__ */ s(((e) => {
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
			if (n(c) !== null) m = !0, S || (S = !0, O());
			else {
				var t = n(l);
				t !== null && ne(x, t.startTime - e);
			}
		}
	}
	var S = !1, C = -1, w = 5, T = -1;
	function E() {
		return g ? !0 : !(e.unstable_now() - T < w);
	}
	function D() {
		if (g = !1, S) {
			var t = e.unstable_now();
			T = t;
			var i = !0;
			try {
				e: {
					m = !1, h && (h = !1, v(C), C = -1), p = !0;
					var a = f;
					try {
						t: {
							for (b(t), d = n(c); d !== null && !(d.expirationTime > t && E());) {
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
								u !== null && ne(x, u.startTime - t), i = !1;
							}
						}
						break e;
					} finally {
						d = null, f = a, p = !1;
					}
					i = void 0;
				}
			} finally {
				i ? O() : S = !1;
			}
		}
	}
	var O;
	if (typeof y == "function") O = function() {
		y(D);
	};
	else if (typeof MessageChannel < "u") {
		var ee = new MessageChannel(), te = ee.port2;
		ee.port1.onmessage = D, O = function() {
			te.postMessage(null);
		};
	} else O = function() {
		_(D, 0);
	};
	function ne(t, n) {
		C = _(function() {
			t(e.unstable_now());
		}, n);
	}
	e.unstable_IdlePriority = 5, e.unstable_ImmediatePriority = 1, e.unstable_LowPriority = 4, e.unstable_NormalPriority = 3, e.unstable_Profiling = null, e.unstable_UserBlockingPriority = 2, e.unstable_cancelCallback = function(e) {
		e.callback = null;
	}, e.unstable_forceFrameRate = function(e) {
		0 > e || 125 < e ? console.error("forceFrameRate takes a positive int between 0 and 125, forcing frame rates higher than 125 fps is not supported") : w = 0 < e ? Math.floor(1e3 / e) : 5;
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
		}, a > o ? (r.sortIndex = a, t(l, r), n(c) === null && r === n(l) && (h ? (v(C), C = -1) : h = !0, ne(x, a - o))) : (r.sortIndex = s, t(c, r), m || p || (m = !0, S || (S = !0, O()))), r;
	}, e.unstable_shouldYield = E, e.unstable_wrapCallback = function(e) {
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
})), m = /* @__PURE__ */ s(((e, t) => {
	t.exports = p();
})), h = /* @__PURE__ */ s(((e) => {
	var t = f();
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
})), g = /* @__PURE__ */ s(((e, t) => {
	function n() {
		if (typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ < "u" && typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE == "function") try {
			__REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(n);
		} catch (e) {
			console.error(e);
		}
	}
	n(), t.exports = h();
})), _ = /* @__PURE__ */ s(((e) => {
	var t = m(), n = f(), r = g();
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
	function d(e) {
		var t = e.tag;
		if (t === 5 || t === 26 || t === 27 || t === 6) return e;
		for (e = e.child; e !== null;) {
			if (t = d(e), t !== null) return t;
			e = e.sibling;
		}
		return null;
	}
	function p(e, t, n, r, i, a) {
		for (; e !== null;) {
			if ((e.tag === 5 || e.tag === 27 || e.tag === 6) && n(e, r, i, a) || (e.tag !== 22 || e.memoizedState === null) && (t || e.tag !== 5 && e.tag !== 27) && p(e.child, t, n, r, i, a)) return !0;
			e = e.sibling;
		}
		return !1;
	}
	function h(e) {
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
		var t = [null, null], n = h(e);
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
	function C(e, t, n) {
		return e === n || e === t && (x = e, !0);
	}
	function w(e, t, n) {
		return e === n ? (S = e, !1) : e === t && (S !== null && (x = e), !0);
	}
	function T(e) {
		if (e === null) return null;
		do
			e = e === null ? null : e.return;
		while (e && e.tag !== 5 && e.tag !== 27 && e.tag !== 3);
		return e || null;
	}
	function E(e, t, n) {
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
	var D = Object.assign, O = Symbol.for("react.element"), ee = Symbol.for("react.transitional.element"), te = Symbol.for("react.portal"), ne = Symbol.for("react.fragment"), re = Symbol.for("react.strict_mode"), ie = Symbol.for("react.profiler"), ae = Symbol.for("react.consumer"), k = Symbol.for("react.context"), A = Symbol.for("react.forward_ref"), oe = Symbol.for("react.suspense"), se = Symbol.for("react.suspense_list"), ce = Symbol.for("react.memo"), le = Symbol.for("react.lazy"), j = Symbol.for("react.activity"), ue = Symbol.for("react.legacy_hidden"), de = Symbol.for("react.memo_cache_sentinel"), fe = Symbol.for("react.view_transition"), M = Symbol.for("react.recoverable"), pe = Symbol.iterator;
	function me(e) {
		return typeof e != "object" || !e ? null : (e = pe && e[pe] || e["@@iterator"], typeof e == "function" ? e : null);
	}
	var he = Symbol.for("react.client.reference");
	function ge(e) {
		if (e == null) return null;
		if (typeof e == "function") return e.$$typeof === he ? null : e.displayName || e.name || null;
		if (typeof e == "string") return e;
		switch (e) {
			case ne: return "Fragment";
			case ie: return "Profiler";
			case re: return "StrictMode";
			case oe: return "Suspense";
			case se: return "SuspenseList";
			case j: return "Activity";
			case fe: return "ViewTransition";
		}
		if (typeof e == "object") switch (e.$$typeof) {
			case te: return "Portal";
			case k: return e.displayName || "Context";
			case ae: return (e._context.displayName || "Context") + ".Consumer";
			case A:
				var t = e.render;
				return e = e.displayName, e || (e = t.displayName || t.name || "", e = e === "" ? "ForwardRef" : "ForwardRef(" + e + ")"), e;
			case ce: return t = e.displayName || null, t === null ? ge(e.type) || "Memo" : t;
			case le:
				t = e._payload, e = e._init;
				try {
					return ge(e(t));
				} catch {}
		}
		return null;
	}
	var _e = Array.isArray, N = n.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE, P = r.__DOM_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE, ve = {
		pending: !1,
		data: null,
		method: null,
		action: null
	}, ye = [], be = -1;
	function xe(e) {
		return { current: e };
	}
	function Se(e) {
		0 > be || (e.current = ye[be], ye[be] = null, be--);
	}
	function Ce(e, t) {
		be++, ye[be] = e.current, e.current = t;
	}
	var we = xe(null), Te = xe(null), Ee = xe(null), De = xe(null);
	function Oe(e, t) {
		switch (Ce(Ee, t), Ce(Te, e), Ce(we, null), t.nodeType) {
			case 9:
			case 11:
				e = (e = t.documentElement) && (e = e.namespaceURI) ? gp(e) : 0;
				break;
			default: if (e = t.tagName, t = t.namespaceURI) t = gp(t), e = _p(t, e);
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
		Se(we), Ce(we, e);
	}
	function ke() {
		Se(we), Se(Te), Se(Ee);
	}
	function Ae(e) {
		var t = e.memoizedState;
		t !== null && (ph._currentValue = t.memoizedState, Ce(De, e)), t = we.current;
		var n = _p(t, e.type);
		t !== n && (Ce(Te, e), Ce(we, n));
	}
	function je(e) {
		Te.current === e && (Se(we), Se(Te)), De.current === e && (Se(De), ph._currentValue = ve);
	}
	var Me, Ne;
	function Pe(e) {
		if (Me === void 0) try {
			throw Error();
		} catch (e) {
			var t = e.stack.trim().match(/\n( *(at )?)/);
			Me = t && t[1] || "", Ne = -1 < e.stack.indexOf("\n    at") ? " (<anonymous>)" : -1 < e.stack.indexOf("@") ? "@unknown:0:0" : "";
		}
		return "\n" + Me + e + Ne;
	}
	var Fe = !1;
	function Ie(e, t) {
		if (!e || Fe) return "";
		Fe = !0;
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
			Fe = !1, Error.prepareStackTrace = n;
		}
		return (n = e ? e.displayName || e.name : "") ? Pe(n) : "";
	}
	function Le(e, t) {
		switch (e.tag) {
			case 26:
			case 27:
			case 5: return Pe(e.type);
			case 16: return Pe("Lazy");
			case 13: return e.child !== t && t !== null ? Pe("Suspense Fallback") : Pe("Suspense");
			case 19: return Pe("SuspenseList");
			case 0:
			case 15: return Ie(e.type, !1);
			case 11: return Ie(e.type.render, !1);
			case 1: return Ie(e.type, !0);
			case 31: return Pe("Activity");
			case 30: return Pe("ViewTransition");
			default: return "";
		}
	}
	function Re(e) {
		try {
			var t = "", n = null;
			do
				t += Le(e, n), n = e, e = e.return;
			while (e);
			return t;
		} catch (e) {
			return "\nError generating stack: " + e.message + "\n" + e.stack;
		}
	}
	var ze = Object.prototype.hasOwnProperty, Be = t.unstable_scheduleCallback, Ve = t.unstable_cancelCallback, He = t.unstable_shouldYield, Ue = t.unstable_requestPaint, We = t.unstable_now, Ge = t.unstable_getCurrentPriorityLevel, Ke = t.unstable_ImmediatePriority, qe = t.unstable_UserBlockingPriority, Je = t.unstable_NormalPriority, Ye = t.unstable_LowPriority, Xe = t.unstable_IdlePriority, Ze = t.log, Qe = t.unstable_setDisableYieldValue, $e = null, et = null;
	function tt(e) {
		if (typeof Ze == "function" && Qe(e), et && typeof et.setStrictMode == "function") try {
			et.setStrictMode($e, e);
		} catch {}
	}
	var nt = Math.clz32 ? Math.clz32 : at, rt = Math.log, it = Math.LN2;
	function at(e) {
		return e >>>= 0, e === 0 ? 32 : 31 - (rt(e) / it | 0) | 0;
	}
	var ot = 256, st = 262144, ct = 4194304;
	function lt(e) {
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
	function ut(e, t, n) {
		var r = e.pendingLanes;
		if (r === 0) return 0;
		var i = 0, a = e.suspendedLanes, o = e.pingedLanes;
		e = e.warmLanes;
		var s = r & 0x7ffffff;
		return s === 0 ? (s = r & ~a, s === 0 ? o === 0 ? n || (n = r & ~e, n !== 0 && (i = lt(n))) : i = lt(o) : i = lt(s)) : (r = s & ~a, r === 0 ? (o &= s, o === 0 ? n || (n = s & ~e, n !== 0 && (i = lt(n))) : i = lt(o)) : i = lt(r)), i === 0 ? 0 : t !== 0 && t !== i && (t & a) === 0 && (a = i & -i, n = t & -t, a >= n || a === 32 && n & 4194048) ? t : i;
	}
	function dt(e, t) {
		return (e.pendingLanes & ~(e.suspendedLanes & ~e.pingedLanes) & t) === 0;
	}
	function ft(e, t) {
		t & 8 && (t |= t & 32);
		var n = e.entangledLanes;
		if (n !== 0) for (e = e.entanglements, n &= t; 0 < n;) {
			var r = 31 - nt(n), i = 1 << r;
			t |= e[r], n &= ~i;
		}
		return t;
	}
	function pt(e, t) {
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
	function mt() {
		var e = ct;
		return ct <<= 1, !(ct & 62914560) && (ct = 4194304), e;
	}
	function ht(e) {
		for (var t = [], n = 0; 31 > n; n++) t.push(e);
		return t;
	}
	function gt(e, t) {
		e.pendingLanes |= t, t !== 268435456 && (e.suspendedLanes = 0, e.pingedLanes = 0, e.warmLanes = 0);
	}
	function _t(e, t, n, r, i, a) {
		var o = e.pendingLanes;
		e.pendingLanes = n, e.suspendedLanes = 0, e.pingedLanes = 0, e.warmLanes = 0, e.expiredLanes &= n, e.entangledLanes &= n, e.errorRecoveryDisabledLanes &= n, e.shellSuspendCounter = 0;
		var s = e.entanglements, c = e.expirationTimes, l = e.hiddenUpdates;
		for (n = o & ~n; 0 < n;) {
			var u = 31 - nt(n), d = 1 << u;
			s[u] = 0, c[u] = -1;
			var f = l[u];
			if (f !== null) for (l[u] = null, u = 0; u < f.length; u++) {
				var p = f[u];
				p !== null && (p.lane &= -536870913);
			}
			n &= ~d;
		}
		r !== 0 && vt(e, r, 0), a !== 0 && i === 0 && e.tag !== 0 && (e.suspendedLanes |= a & ~(o & ~t));
	}
	function vt(e, t, n) {
		e.pendingLanes |= t, e.suspendedLanes &= ~t;
		var r = 31 - nt(t);
		e.entangledLanes |= t, e.entanglements[r] = e.entanglements[r] | 0x40000000 | n & 261930;
	}
	function yt(e, t) {
		var n = e.entangledLanes |= t;
		for (e = e.entanglements; n;) {
			var r = 31 - nt(n), i = 1 << r;
			i & t | e[r] & t && (e[r] |= t), n &= ~i;
		}
	}
	function bt(e, t) {
		var n = t & -t;
		return n = n & 42 ? 1 : xt(n), (n & (e.suspendedLanes | t)) === 0 ? n : 0;
	}
	function xt(e) {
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
	function St(e) {
		return e &= -e, 2 < e ? 8 < e ? e & 0x7ffffff ? 32 : 268435456 : 8 : 2;
	}
	function Ct() {
		var e = P.p;
		return e === 0 ? (e = window.event, e === void 0 ? 32 : kh(e.type)) : e;
	}
	function wt(e, t) {
		var n = P.p;
		try {
			return P.p = e, t();
		} finally {
			P.p = n;
		}
	}
	var Tt = Math.random().toString(36).slice(2), Et = "__reactFiber$" + Tt, Dt = "__reactProps$" + Tt, Ot = "__reactContainer$" + Tt, kt = "__reactEvents$" + Tt, At = "__reactListeners$" + Tt, jt = "__reactHandles$" + Tt, Mt = "__reactResources$" + Tt, Nt = "__reactMarker$" + Tt, Pt = "__reactLoad$" + Tt;
	function Ft(e) {
		delete e[Et], delete e[Dt], delete e[At], delete e[jt];
	}
	function It(e) {
		var t;
		if (t = e[Et]) return t;
		for (var n = e.parentNode; n;) {
			if (t = n[Ot] || n[Et]) {
				if (n = t.alternate, t.child !== null || n !== null && n.child !== null) for (e = vm(e); e !== null;) {
					if (n = e[Et]) return n;
					e = vm(e);
				}
				return t;
			}
			e = n, n = e.parentNode;
		}
		return null;
	}
	function Lt(e) {
		if (e = e[Et] || e[Ot]) {
			var t = e.tag;
			if (t === 5 || t === 6 || t === 13 || t === 31 || t === 26 || t === 27 || t === 3) return e;
		}
		return null;
	}
	function Rt(e) {
		var t = e.tag;
		if (t === 5 || t === 26 || t === 27 || t === 6) return e.stateNode;
		throw Error(i(33));
	}
	function zt(e) {
		var t = e[Mt];
		return t || (t = e[Mt] = {
			hoistableStyles: /* @__PURE__ */ new Map(),
			hoistableScripts: /* @__PURE__ */ new Map()
		}), t;
	}
	function Bt(e) {
		e[Nt] = !0;
	}
	function Vt(e) {
		e[Pt] = void 0;
	}
	var Ht = /* @__PURE__ */ new Set(), Ut = {};
	function Wt(e, t) {
		Gt(e, t), Gt(e + "Capture", t);
	}
	function Gt(e, t) {
		for (Ut[e] = t, e = 0; e < t.length; e++) Ht.add(t[e]);
	}
	var Kt = RegExp("^[:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD][:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD\\-.0-9\\u00B7\\u0300-\\u036F\\u203F-\\u2040]*$"), qt = {}, Jt = {};
	function Yt(e) {
		return ze.call(Jt, e) ? !0 : ze.call(qt, e) ? !1 : Kt.test(e) ? Jt[e] = !0 : (qt[e] = !0, !1);
	}
	var F = !1;
	function Xt() {
		var e = F;
		return F = !1, e;
	}
	function Zt(e, t, n) {
		if (Yt(t)) {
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
	function Qt(e, t, n) {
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
	function $t(e, t, n, r) {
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
	function en(e) {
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
	function tn(e) {
		var t = e.type;
		return (e = e.nodeName) && e.toLowerCase() === "input" && (t === "checkbox" || t === "radio");
	}
	function nn(e, t, n) {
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
	function rn(e) {
		if (!e._valueTracker) {
			var t = tn(e) ? "checked" : "value";
			e._valueTracker = nn(e, t, "" + e[t]);
		}
	}
	function an(e) {
		if (!e) return !1;
		var t = e._valueTracker;
		if (!t) return !0;
		var n = t.getValue(), r = "";
		return e && (r = tn(e) ? e.checked ? "true" : "false" : e.value), e = r, e !== n && (t.setValue(e), !0);
	}
	var on = /[\n"\\]/g;
	function sn(e) {
		return e.replace(on, function(e) {
			return "\\" + e.charCodeAt(0).toString(16) + " ";
		});
	}
	function cn(e, t, n, r, i, a, o, s) {
		e.name = "", o != null && typeof o != "function" && typeof o != "symbol" && typeof o != "boolean" ? e.type = o : e.removeAttribute("type"), t == null ? o !== "submit" && o !== "reset" || e.removeAttribute("value") : o === "number" ? (t === 0 && e.value === "" || e.value != t) && (e.value = "" + en(t)) : e.value !== "" + en(t) && (e.value = "" + en(t)), t == null ? n == null ? r != null && e.removeAttribute("value") : un(e, en(n)) : o === "number" && e.value == t ? un(e, en(e.value)) : un(e, en(t)), i == null && a != null && (e.defaultChecked = !!a), i != null && (e.checked = i && typeof i != "function" && typeof i != "symbol"), s != null && typeof s != "function" && typeof s != "symbol" && typeof s != "boolean" ? e.name = "" + en(s) : e.removeAttribute("name");
	}
	function ln(e, t, n, r, i, a, o, s) {
		if (a != null && typeof a != "function" && typeof a != "symbol" && typeof a != "boolean" && (e.type = a), t != null || n != null) {
			if (!(a !== "submit" && a !== "reset" || t != null)) {
				rn(e);
				return;
			}
			n = n == null ? "" : "" + en(n), t = t == null ? n : "" + en(t), s || t === e.value || (e.value = t), e.defaultValue = t;
		}
		r = r ?? i, r = typeof r != "function" && typeof r != "symbol" && !!r, e.checked = s ? e.checked : !!r, e.defaultChecked = !!r, o != null && typeof o != "function" && typeof o != "symbol" && typeof o != "boolean" && (e.name = o), rn(e);
	}
	function un(e, t) {
		e.defaultValue !== "" + t && (e.defaultValue = "" + t);
	}
	function dn(e, t, n, r) {
		if (e = e.options, t) {
			t = {};
			for (var i = 0; i < n.length; i++) t["$" + n[i]] = !0;
			for (n = 0; n < e.length; n++) i = t.hasOwnProperty("$" + e[n].value), e[n].selected !== i && (e[n].selected = i), i && r && (e[n].defaultSelected = !0);
		} else {
			for (n = "" + en(n), t = null, i = 0; i < e.length; i++) {
				if (e[i].value === n) {
					e[i].selected = !0, r && (e[i].defaultSelected = !0);
					return;
				}
				t !== null || e[i].disabled || (t = e[i]);
			}
			t !== null && (t.selected = !0);
		}
	}
	function I(e, t, n) {
		t != null && (t = "" + en(t), t !== e.value && (e.value = t), n == null) ? e.defaultValue !== t && (e.defaultValue = t) : e.defaultValue = n == null ? "" : "" + en(n);
	}
	function fn(e, t, n, r) {
		if (t == null) {
			if (r != null) {
				if (n != null) throw Error(i(92));
				if (_e(r)) {
					if (1 < r.length) throw Error(i(93));
					r = r[0];
				}
				n = r;
			}
			n ?? (n = ""), t = n;
		}
		n = en(t), e.defaultValue = n, r = e.textContent, r === n && r !== "" && r !== null && (e.value = r), rn(e);
	}
	function pn(e, t) {
		if (t) {
			var n = e.firstChild;
			if (n && n === e.lastChild && n.nodeType === 3) {
				n.nodeValue = t;
				return;
			}
		}
		e.textContent = t;
	}
	var mn = new Set("animationIterationCount aspectRatio borderImageOutset borderImageSlice borderImageWidth boxFlex boxFlexGroup boxOrdinalGroup columnCount columns flex flexGrow flexPositive flexShrink flexNegative flexOrder gridArea gridRow gridRowEnd gridRowSpan gridRowStart gridColumn gridColumnEnd gridColumnSpan gridColumnStart fontWeight lineClamp lineHeight opacity order orphans scale tabSize widows zIndex zoom fillOpacity floodOpacity stopOpacity strokeDasharray strokeDashoffset strokeMiterlimit strokeOpacity strokeWidth MozAnimationIterationCount MozBoxFlex MozBoxFlexGroup MozLineClamp msAnimationIterationCount msFlex msZoom msFlexGrow msFlexNegative msFlexOrder msFlexPositive msFlexShrink msGridColumn msGridColumnSpan msGridRow msGridRowSpan WebkitAnimationIterationCount WebkitBoxFlex WebKitBoxFlexGroup WebkitBoxOrdinalGroup WebkitColumnCount WebkitColumns WebkitFlex WebkitFlexGrow WebkitFlexPositive WebkitFlexShrink WebkitLineClamp".split(" "));
	function hn(e, t, n) {
		var r = t.indexOf("--") === 0;
		n == null || typeof n == "boolean" || n === "" ? r ? e.setProperty(t, "") : t === "float" ? e.cssFloat = "" : e[t] = "" : r ? e.setProperty(t, n) : typeof n != "number" || n === 0 || mn.has(t) ? t === "float" ? e.cssFloat = n : e[t] = ("" + n).trim() : e[t] = n + "px";
	}
	function gn(e, t, n) {
		if (t != null && typeof t != "object") throw Error(i(62));
		if (e = e.style, n != null) {
			for (var r in n) !n.hasOwnProperty(r) || t != null && t.hasOwnProperty(r) || (r.indexOf("--") === 0 ? e.setProperty(r, "") : r === "float" ? e.cssFloat = "" : e[r] = "", F = !0);
			for (var a in t) r = t[a], t.hasOwnProperty(a) && n[a] !== r && (hn(e, a, r), F = !0);
		} else for (var o in t) t.hasOwnProperty(o) && hn(e, o, t[o]);
	}
	function _n(e) {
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
	var vn = /* @__PURE__ */ new Map([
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
	]), yn = /^[\u0000-\u001F ]*j[\r\n\t]*a[\r\n\t]*v[\r\n\t]*a[\r\n\t]*s[\r\n\t]*c[\r\n\t]*r[\r\n\t]*i[\r\n\t]*p[\r\n\t]*t[\r\n\t]*:/i;
	function bn(e) {
		return yn.test("" + e) ? "javascript:throw new Error('React has blocked a javascript: URL as a security precaution.')" : e;
	}
	function xn() {}
	var Sn = null;
	function Cn(e) {
		return e = e.target || e.srcElement || window, e.correspondingUseElement && (e = e.correspondingUseElement), e.nodeType === 3 ? e.parentNode : e;
	}
	var wn = null, Tn = null;
	function En(e) {
		var t = Lt(e);
		if (t && (e = t.stateNode)) {
			var n = e[Dt] || null;
			switch (e = t.stateNode, t.type) {
				case "input":
					if (cn(e, n.value, n.defaultValue, n.defaultValue, n.checked, n.defaultChecked, n.type, n.name), t = n.name, n.type === "radio" && t != null) {
						for (n = e; n.parentNode;) n = n.parentNode;
						for (n = n.querySelectorAll("input[name=\"" + sn("" + t) + "\"][type=\"radio\"]"), t = 0; t < n.length; t++) {
							var r = n[t];
							if (r !== e && r.form === e.form) {
								var a = r[Dt] || null;
								if (!a) throw Error(i(90));
								cn(r, a.value, a.defaultValue, a.defaultValue, a.checked, a.defaultChecked, a.type, a.name);
							}
						}
						for (t = 0; t < n.length; t++) r = n[t], r.form === e.form && an(r);
					}
					break;
				case "textarea":
					I(e, n.value, n.defaultValue);
					break;
				case "select": t = n.value, t != null && dn(e, !!n.multiple, t, !1);
			}
		}
	}
	var Dn = !1;
	function On(e, t, n) {
		if (Dn) return e(t, n);
		Dn = !0;
		try {
			return e(t);
		} finally {
			if (Dn = !1, (wn !== null || Tn !== null) && (Ud(), wn && (t = wn, e = Tn, Tn = wn = null, En(t), e))) for (t = 0; t < e.length; t++) En(e[t]);
		}
	}
	function kn(e, t) {
		var n = e.stateNode;
		if (n === null) return null;
		var r = n[Dt] || null;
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
	var An = typeof window < "u" && window.document !== void 0 && window.document.createElement !== void 0, jn = !1;
	if (An) try {
		var Mn = {};
		Object.defineProperty(Mn, "passive", { get: function() {
			jn = !0;
		} }), window.addEventListener("test", Mn, Mn), window.removeEventListener("test", Mn, Mn);
	} catch {
		jn = !1;
	}
	var Nn = null, Pn = null, Fn = null;
	function In() {
		if (Fn) return Fn;
		var e, t = Pn, n = t.length, r, i = "value" in Nn ? Nn.value : Nn.textContent, a = i.length;
		for (e = 0; e < n && t[e] === i[e]; e++);
		var o = n - e;
		for (r = 1; r <= o && t[n - r] === i[a - r]; r++);
		return Fn = i.slice(e, 1 < r ? 1 - r : void 0);
	}
	function Ln(e) {
		var t = e.keyCode;
		return "charCode" in e ? (e = e.charCode, e === 0 && t === 13 && (e = 13)) : e = t, e === 10 && (e = 13), 32 <= e || e === 13 ? e : 0;
	}
	function Rn() {
		return !0;
	}
	function zn() {
		return !1;
	}
	function Bn(e) {
		function t(t, n, r, i, a) {
			for (var o in this._reactName = t, this._targetInst = r, this.type = n, this.nativeEvent = i, this.target = a, this.currentTarget = null, e) e.hasOwnProperty(o) && (t = e[o], this[o] = t ? t(i) : i[o]);
			return this.isDefaultPrevented = (i.defaultPrevented == null ? !1 === i.returnValue : i.defaultPrevented) ? Rn : zn, this.isPropagationStopped = zn, this;
		}
		return D(t.prototype, {
			preventDefault: function() {
				this.defaultPrevented = !0;
				var e = this.nativeEvent;
				e && (e.preventDefault ? e.preventDefault() : typeof e.returnValue != "unknown" && (e.returnValue = !1), this.isDefaultPrevented = Rn);
			},
			stopPropagation: function() {
				var e = this.nativeEvent;
				e && (e.stopPropagation ? e.stopPropagation() : typeof e.cancelBubble != "unknown" && (e.cancelBubble = !0), this.isPropagationStopped = Rn);
			},
			persist: function() {},
			isPersistent: Rn
		}), t;
	}
	var Vn = {
		eventPhase: 0,
		bubbles: 0,
		cancelable: 0,
		timeStamp: function(e) {
			return e.timeStamp || Date.now();
		},
		defaultPrevented: 0,
		isTrusted: 0
	}, Hn = Bn(Vn), Un = D({}, Vn, {
		view: 0,
		detail: 0
	}), Wn = Bn(Un), Gn, Kn, qn, Jn = D({}, Un, {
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
		getModifierState: ar,
		button: 0,
		buttons: 0,
		relatedTarget: function(e) {
			return e.relatedTarget === void 0 ? e.fromElement === e.srcElement ? e.toElement : e.fromElement : e.relatedTarget;
		},
		movementX: function(e) {
			return "movementX" in e ? e.movementX : (e !== qn && (qn && e.type === "mousemove" ? (Gn = e.screenX - qn.screenX, Kn = e.screenY - qn.screenY) : Kn = Gn = 0, qn = e), Gn);
		},
		movementY: function(e) {
			return "movementY" in e ? e.movementY : Kn;
		}
	}), Yn = Bn(Jn), Xn = Bn(D({}, Jn, { dataTransfer: 0 })), Zn = Bn(D({}, Un, { relatedTarget: 0 })), Qn = Bn(D({}, Vn, {
		animationName: 0,
		elapsedTime: 0,
		pseudoElement: 0
	})), $n = Bn(D({}, Vn, { clipboardData: function(e) {
		return "clipboardData" in e ? e.clipboardData : window.clipboardData;
	} })), er = Bn(D({}, Vn, { data: 0 })), tr = {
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
	}, nr = {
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
	}, rr = {
		Alt: "altKey",
		Control: "ctrlKey",
		Meta: "metaKey",
		Shift: "shiftKey"
	};
	function ir(e) {
		var t = this.nativeEvent;
		return t.getModifierState ? t.getModifierState(e) : (e = rr[e]) ? !!t[e] : !1;
	}
	function ar() {
		return ir;
	}
	var or = Bn(D({}, Un, {
		key: function(e) {
			if (e.key) {
				var t = tr[e.key] || e.key;
				if (t !== "Unidentified") return t;
			}
			return e.type === "keypress" ? (e = Ln(e), e === 13 ? "Enter" : String.fromCharCode(e)) : e.type === "keydown" || e.type === "keyup" ? nr[e.keyCode] || "Unidentified" : "";
		},
		code: 0,
		location: 0,
		ctrlKey: 0,
		shiftKey: 0,
		altKey: 0,
		metaKey: 0,
		repeat: 0,
		locale: 0,
		getModifierState: ar,
		charCode: function(e) {
			return e.type === "keypress" ? Ln(e) : 0;
		},
		keyCode: function(e) {
			return e.type === "keydown" || e.type === "keyup" ? e.keyCode : 0;
		},
		which: function(e) {
			return e.type === "keypress" ? Ln(e) : e.type === "keydown" || e.type === "keyup" ? e.keyCode : 0;
		}
	})), sr = Bn(D({}, Jn, {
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
	})), cr = Bn(D({}, Vn, { submitter: 0 })), lr = Bn(D({}, Un, {
		touches: 0,
		targetTouches: 0,
		changedTouches: 0,
		altKey: 0,
		metaKey: 0,
		ctrlKey: 0,
		shiftKey: 0,
		getModifierState: ar
	})), ur = Bn(D({}, Vn, {
		propertyName: 0,
		elapsedTime: 0,
		pseudoElement: 0
	})), dr = Bn(D({}, Jn, {
		deltaX: function(e) {
			return "deltaX" in e ? e.deltaX : "wheelDeltaX" in e ? -e.wheelDeltaX : 0;
		},
		deltaY: function(e) {
			return "deltaY" in e ? e.deltaY : "wheelDeltaY" in e ? -e.wheelDeltaY : "wheelDelta" in e ? -e.wheelDelta : 0;
		},
		deltaZ: 0,
		deltaMode: 0
	})), fr = Bn(D({}, Vn, {
		newState: 0,
		oldState: 0,
		source: 0
	})), pr = [
		9,
		13,
		27,
		32
	], L = An && "CompositionEvent" in window, mr = null;
	An && "documentMode" in document && (mr = document.documentMode);
	var hr = An && "TextEvent" in window && !mr, gr = An && (!L || mr && 8 < mr && 11 >= mr), _r = " ", vr = !1;
	function yr(e, t) {
		switch (e) {
			case "keyup": return pr.indexOf(t.keyCode) !== -1;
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
		if (xr) return e === "compositionend" || !L && yr(e, t) ? (e = In(), Fn = Pn = Nn = null, xr = !1, e) : null;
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
		wn ? Tn ? Tn.push(r) : Tn = [r] : wn = r, t = $f(t, "onChange"), 0 < t.length && (n = new Hn("onChange", "change", null, n, r), e.push({
			event: n,
			listeners: t
		}));
	}
	var Dr = null, Or = null;
	function kr(e) {
		Kf(e, 0);
	}
	function Ar(e) {
		if (an(Rt(e))) return e;
	}
	function jr(e, t) {
		if (e === "change") return t;
	}
	var Mr = !1;
	if (An) {
		var Nr;
		if (An) {
			var Pr = "oninput" in document;
			if (!Pr) {
				var Fr = document.createElement("div");
				Fr.setAttribute("oninput", "return;"), Pr = typeof Fr.oninput == "function";
			}
			Nr = Pr;
		} else Nr = !1;
		Mr = Nr && (!document.documentMode || 9 < document.documentMode);
	}
	function Ir() {
		Dr && (Dr.detachEvent("onpropertychange", Lr), Or = Dr = null);
	}
	function Lr(e) {
		if (e.propertyName === "value" && Ar(Or)) {
			var t = [];
			Er(t, Or, e, Cn(e)), On(kr, t);
		}
	}
	function Rr(e, t, n) {
		e === "focusin" ? (Ir(), Dr = t, Or = n, Dr.attachEvent("onpropertychange", Lr)) : e === "focusout" && Ir();
	}
	function zr(e) {
		if (e === "selectionchange" || e === "keyup" || e === "keydown") return Ar(Or);
	}
	function Br(e, t) {
		if (e === "click") return Ar(t);
	}
	function Vr(e, t) {
		if (e === "input" || e === "change") return Ar(t);
	}
	function Hr(e, t) {
		return e === t && (e !== 0 || 1 / e == 1 / t) || e !== e && t !== t;
	}
	var Ur = typeof Object.is == "function" ? Object.is : Hr;
	function Wr(e, t) {
		if (Ur(e, t)) return !0;
		if (typeof e != "object" || !e || typeof t != "object" || !t) return !1;
		var n = Object.keys(e), r = Object.keys(t);
		if (n.length !== r.length) return !1;
		for (r = 0; r < n.length; r++) {
			var i = n[r];
			if (!ze.call(t, i) || !Ur(e[i], t[i])) return !1;
		}
		return !0;
	}
	function Gr(e) {
		if (e = e || (typeof document < "u" ? document : void 0), e === void 0) return null;
		try {
			return e.activeElement || e.body;
		} catch {
			return e.body;
		}
	}
	function Kr(e) {
		for (; e && e.firstChild;) e = e.firstChild;
		return e;
	}
	function qr(e, t) {
		var n = Kr(e);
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
			n = Kr(n);
		}
	}
	function Jr(e, t) {
		return e && t ? e === t ? !0 : e && e.nodeType === 3 ? !1 : t && t.nodeType === 3 ? Jr(e, t.parentNode) : "contains" in e ? e.contains(t) : e.compareDocumentPosition ? !!(e.compareDocumentPosition(t) & 16) : !1 : !1;
	}
	function Yr(e) {
		e = e != null && e.ownerDocument != null && e.ownerDocument.defaultView != null ? e.ownerDocument.defaultView : window;
		for (var t = Gr(e.document); t instanceof e.HTMLIFrameElement;) {
			try {
				var n = typeof t.contentWindow.location.href == "string";
			} catch {
				n = !1;
			}
			if (n) e = t.contentWindow;
			else break;
			t = Gr(e.document);
		}
		return t;
	}
	function Xr(e) {
		var t = e && e.nodeName && e.nodeName.toLowerCase();
		return t && (t === "input" && (e.type === "text" || e.type === "search" || e.type === "tel" || e.type === "url" || e.type === "password") || t === "textarea" || e.contentEditable === "true");
	}
	var R = An && "documentMode" in document && 11 >= document.documentMode, Zr = null, Qr = null, $r = null, ei = !1;
	function ti(e, t, n) {
		var r = n.window === n ? n.document : n.nodeType === 9 ? n : n.ownerDocument;
		ei || Zr == null || Zr !== Gr(r) || (r = Zr, "selectionStart" in r && Xr(r) ? r = {
			start: r.selectionStart,
			end: r.selectionEnd
		} : (r = (r.ownerDocument && r.ownerDocument.defaultView || window).getSelection(), r = {
			anchorNode: r.anchorNode,
			anchorOffset: r.anchorOffset,
			focusNode: r.focusNode,
			focusOffset: r.focusOffset
		}), $r && Wr($r, r) || ($r = r, r = $f(Qr, "onSelect"), 0 < r.length && (t = new Hn("onSelect", "select", null, t, n), e.push({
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
	An && (ai = document.createElement("div").style, "AnimationEvent" in window || (delete ri.animationend.animation, delete ri.animationiteration.animation, delete ri.animationstart.animation), "TransitionEvent" in window || delete ri.transitionend.transition);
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
		mi.set(e, t), Wt(t, [e]);
	}
	var _i = 0;
	function vi(e, t) {
		if (e.name != null && e.name !== "auto") return e.name;
		if (t.autoName !== null) return t.autoName;
		e = wd.identifierPrefix;
		var n = _i++;
		return e = "_" + e + "t_" + n.toString(32) + "_", t.autoName = e;
	}
	function yi(e) {
		if (e == null || typeof e == "string") return e;
		var t = null, n = Md;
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
		return e.tag === 3 ? (a = e.stateNode, i && t !== null && (i = 31 - nt(n), e = a.hiddenUpdates, r = e[i], r === null ? e[i] = [t] : r.push(t), t.lane = n | 536870912), a) : null;
	}
	function Ai(e) {
		if (50 < Nd) throw Nd = 0, Pd = null, Error(i(185));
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
		else if (typeof r == "string") s = $m(e, n, we.current) ? 26 : e === "html" || e === "head" || e === "body" ? 27 : 5;
		else e: switch (r) {
			case j: return e = Ni(31, n, t, a), e.elementType = j, e.lanes = o, e;
			case ne: return Ri(n.children, a, o, t);
			case re:
				s = 8, a |= 24;
				break;
			case ie: return e = Ni(12, n, t, a | 2), e.elementType = ie, e.lanes = o, e;
			case oe: return e = Ni(13, n, t, a), e.elementType = oe, e.lanes = o, e;
			case se: return e = Ni(19, n, t, a), e.elementType = se, e.lanes = o, e;
			case ue:
			case fe: return e = a | 32, e = Ni(30, n, t, e), e.elementType = fe, e.lanes = o, e.stateNode = {
				autoName: null,
				paired: null,
				clones: null,
				ref: null
			}, e;
			default:
				if (typeof r == "object" && r) switch (r.$$typeof) {
					case k:
						s = 10;
						break e;
					case ae:
						s = 9;
						break e;
					case A:
						s = 11;
						break e;
					case ce:
						s = 14;
						break e;
					case le:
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
				stack: Re(t)
			}, Hi.set(e, t), t) : n;
		}
		return {
			value: e,
			source: t,
			stack: Re(t)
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
		var i = 32 - nt(r) - 1;
		r &= ~(1 << i), n += 1;
		var a = 32 - nt(t) + i;
		if (30 < a) {
			var o = i - i % 5;
			a = (r & (1 << o) - 1).toString(32), r >>= o, i -= o, Zi = 1 << 32 - nt(t) + i | n << i | r, Qi = a + e;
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
	var ia = null, aa = null, z = !1, oa = null, sa = !1, ca = Error(i(519));
	function la(e) {
		throw ha(Ui(Error(i(418, 1 < arguments.length && arguments[1] !== void 0 && arguments[1] ? "text" : "HTML", "")), e)), ca;
	}
	function ua(e) {
		var t = e.stateNode, n = e.type, r = e.memoizedProps;
		switch (t[Et] = e, t[Dt] = r, n) {
			case "dialog":
				q("cancel", t), q("close", t);
				break;
			case "iframe":
			case "object":
			case "embed":
				q("load", t);
				break;
			case "video":
			case "audio":
				for (n = 0; n < Wf.length; n++) q(Wf[n], t);
				break;
			case "source":
				q("error", t);
				break;
			case "img":
			case "image":
			case "link":
				q("error", t), q("load", t);
				break;
			case "details":
				q("toggle", t);
				break;
			case "input":
				q("invalid", t), ln(t, r.value, r.defaultValue, r.checked, r.defaultChecked, r.type, r.name, !0);
				break;
			case "select":
				q("invalid", t);
				break;
			case "textarea": q("invalid", t), fn(t, r.value, r.defaultValue, r.children);
		}
		n = r.children, typeof n != "string" && typeof n != "number" && typeof n != "bigint" || t.textContent === "" + n || !0 === r.suppressHydrationWarning || ap(t.textContent, n) ? (r.popover != null && (q("beforetoggle", t), q("toggle", t)), r.onScroll != null && q("scroll", t), r.onScrollEnd != null && q("scrollend", t), r.onClick != null && (t.onclick = xn), t = !0) : t = !1, t || la(e, !0);
	}
	function da(e) {
		for (ia = e.return; ia;) switch (ia.tag) {
			case 5:
			case 31:
			case 13:
				sa = !1;
				return;
			case 27:
			case 3:
				sa = !0;
				return;
			default: ia = ia.return;
		}
	}
	function fa(e) {
		if (e !== ia) return !1;
		if (!z) return da(e), z = !0, !1;
		var t = e.tag, n;
		if ((n = t !== 3 && t !== 27) && ((n = t === 5) && (n = e.type, n = n === "form" || n === "button" || yp(e.type, e.memoizedProps)), n = !n), n && aa && la(e), da(e), t === 13) {
			if (e = e.memoizedState, e = e === null ? null : e.dehydrated, !e) throw Error(i(317));
			aa = _m(e);
		} else if (t === 31) {
			if (e = e.memoizedState, e = e === null ? null : e.dehydrated, !e) throw Error(i(317));
			aa = _m(e);
		} else t === 27 ? (t = aa, Op(e.type) ? (e = gm, gm = null, aa = e) : aa = t) : aa = ia ? hm(e.stateNode.nextSibling) : null;
		return !0;
	}
	function pa() {
		aa = ia = null, z = !1;
	}
	function ma() {
		var e = oa;
		return e !== null && (gd === null ? gd = e : gd.push.apply(gd, e), oa = null), e;
	}
	function ha(e) {
		oa === null ? oa = [e] : oa.push(e);
	}
	var ga = xe(null), _a = null, va = null;
	function ya(e, t, n) {
		Ce(ga, t._currentValue), t._currentValue = n;
	}
	function ba(e) {
		e._currentValue = ga.current, Se(ga);
	}
	function xa(e, t, n) {
		for (; e !== null;) {
			var r = e.alternate;
			if ((e.childLanes & t) === t ? r !== null && (r.childLanes & t) !== t && (r.childLanes |= t) : (e.childLanes |= t, r !== null && (r.childLanes |= t)), e === n) break;
			e = e.return;
		}
	}
	function Sa(e, t, n, r) {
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
						o.lanes |= n, c = o.alternate, c !== null && (c.lanes |= n), xa(o.return, n, e), r || (s = null);
						break e;
					}
					o = c.next;
				}
			} else if (a.tag === 18) {
				if (s = a.return, s === null) throw Error(i(341));
				s.lanes |= n, o = s.alternate, o !== null && (o.lanes |= n), xa(s, n, e), s = null;
			} else a.tag === 13 && a.memoizedState !== null && a.memoizedState.dehydrated === null ? (a.lanes |= n, s = a.alternate, s !== null && (s.lanes |= n), xa(a.return, n, e), s = a.child, s = s === null ? null : s.sibling) : s = a.child;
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
	function Ca(e, t, n, r) {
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
					Ur(a.pendingProps.value, s.value) || (e === null ? e = [c] : e.push(c));
				}
			} else if (a === De.current) {
				if (s = a.alternate, s === null) throw Error(i(387));
				s.memoizedState.memoizedState !== a.memoizedState.memoizedState && (e === null ? e = [ph] : e.push(ph));
			}
			a = a.return;
		}
		return e !== null && Sa(t, e, n, r), t.flags |= 262144, e !== null;
	}
	function wa(e) {
		for (e = e.firstContext; e !== null;) {
			if (!Ur(e.context._currentValue, e.memoizedValue)) return !0;
			e = e.next;
		}
		return !1;
	}
	function Ta(e) {
		_a = e, va = null, e = e.dependencies, e !== null && (e.firstContext = null);
	}
	function Ea(e) {
		return Oa(_a, e);
	}
	function Da(e, t) {
		return _a === null && Ta(e), Oa(e, t);
	}
	function Oa(e, t) {
		var n = t._currentValue;
		if (t = {
			context: t,
			memoizedValue: n,
			next: null
		}, va === null) {
			if (e === null) throw Error(i(308));
			va = t, e.dependencies = {
				lanes: 0,
				firstContext: t
			}, e.flags |= 524288;
		} else va = va.next = t;
		return n;
	}
	var ka = typeof AbortController < "u" ? AbortController : function() {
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
	}, Aa = t.unstable_scheduleCallback, ja = t.unstable_NormalPriority, Ma = {
		$$typeof: k,
		Consumer: null,
		Provider: null,
		_currentValue: null,
		_currentValue2: null,
		_threadCount: 0
	};
	function Na() {
		return {
			controller: new ka(),
			data: /* @__PURE__ */ new Map(),
			refCount: 0
		};
	}
	function Pa(e) {
		e.refCount--, e.refCount === 0 && Aa(ja, function() {
			e.controller.abort();
		});
	}
	function Fa(e, t) {
		if (e.pendingLanes & 4194048) {
			var n = e.transitionTypes;
			for (n === null && (n = e.transitionTypes = []), e = 0; e < t.length; e++) {
				var r = t[e];
				n.indexOf(r) === -1 && n.push(r);
			}
		}
	}
	var Ia = null;
	function La(e) {
		var t = e.transitionTypes;
		return e.transitionTypes = null, t;
	}
	var Ra = null, za = 0, Ba = 0, Va = null;
	function Ha(e, t) {
		if (Ra === null) {
			var n = Ra = [];
			za = 0, Ba = zf(), Va = {
				status: "pending",
				value: void 0,
				then: function(e) {
					n.push(e);
				}
			};
		}
		return za++, t.then(Ua, Ua), t;
	}
	function Ua() {
		if (--za === 0 && (Ia = null, Ra !== null)) {
			Va !== null && (Va.status = "fulfilled");
			var e = Ra;
			Ra = null, Ba = 0, Va = null;
			for (var t = 0; t < e.length; t++) (0, e[t])();
		}
	}
	function Wa(e, t) {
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
	var Ga = N.S;
	N.S = function(e, t) {
		if (yd = We(), typeof t == "object" && t && typeof t.then == "function" && Ha(e, t), Ia !== null) for (var n = Tf; n !== null;) Fa(n, Ia), n = n.next;
		if (n = e.types, n !== null) {
			for (var r = Tf; r !== null;) Fa(r, n), r = r.next;
			if (Ba !== 0) {
				r = Ia, r === null && (r = Ia = []);
				for (var i = 0; i < n.length; i++) {
					var a = n[i];
					r.indexOf(a) === -1 && r.push(a);
				}
			}
		}
		Ga !== null && Ga(e, t);
	};
	var Ka = xe(null);
	function qa() {
		var e = Ka.current;
		return e === null ? U.pooledCache : e;
	}
	function Ja(e, t) {
		t === null ? Ce(Ka, Ka.current) : Ce(Ka, t.pool);
	}
	function Ya() {
		var e = qa();
		return e === null ? null : {
			parent: Ma._currentValue,
			pool: e
		};
	}
	var Xa = Error(i(460)), Za = Error(i(474)), Qa = Error(i(542)), $a = { then: function() {} };
	function eo(e) {
		return e = e.status, e === "fulfilled" || e === "rejected";
	}
	function to(e, t, n) {
		switch (n = e[n], n === void 0 ? e.push(t) : n !== t && (t.then(xn, xn), t = n), t.status) {
			case "fulfilled": return t.value;
			case "rejected": throw e = t.reason, ao(e), e === void 0 && !("reason" in t) ? Error(i(600)) : e;
			default:
				if (typeof t.status == "string") t.then(xn, xn);
				else {
					if (e = U, e !== null && 100 < e.shellSuspendCounter) throw Error(i(482));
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
					case "rejected": throw e = t.reason, ao(e), e;
				}
				throw ro = t, Xa;
		}
	}
	function no(e) {
		try {
			return (0, e._init)(e._payload);
		} catch (e) {
			throw typeof e == "object" && e && typeof e.then == "function" ? (ro = e, Xa) : e;
		}
	}
	var ro = null;
	function io() {
		if (ro === null) throw Error(i(459));
		var e = ro;
		return ro = null, e;
	}
	function ao(e) {
		if (e === Xa || e === Qa) throw Error(i(483));
	}
	var oo = null, so = 0;
	function co(e) {
		var t = so;
		return so += 1, oo === null && (oo = []), to(oo, e, t);
	}
	function lo(e, t) {
		t = t.props.ref, e.ref = t === void 0 ? null : t;
	}
	function uo(e, t) {
		throw t.$$typeof === O ? Error(i(525)) : (e = Object.prototype.toString.call(t), Error(i(31, e === "[object Object]" ? "object with keys {" + Object.keys(t).join(", ") + "}" : e)));
	}
	function fo(e) {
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
			return i === ne ? (e = d(e, t, n.props.children, r, n.key), lo(e, n), e) : t !== null && (t.elementType === i || typeof i == "object" && i && i.$$typeof === le && no(i) === t.type) ? (t = a(t, n.props), lo(t, n), t.return = e, t) : (t = Li(n.type, n.key, n.props, null, e.mode, r), lo(t, n), t.return = e, t);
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
					case ee: return n = Li(t.type, t.key, t.props, null, e.mode, n), lo(n, t), n.return = e, n;
					case te: return t = Vi(t, e.mode, n), t.return = e, t;
					case le: return t = no(t), f(e, t, n);
				}
				if (_e(t) || me(t)) return t = Ri(t, e.mode, n, null), t.return = e, t;
				if (typeof t.then == "function") return f(e, co(t), n);
				if (t.$$typeof === k) return f(e, Da(e, t), n);
				uo(e, t);
			}
			return null;
		}
		function p(e, t, n, r) {
			var i = t === null ? null : t.key;
			if (typeof n == "string" && n !== "" || typeof n == "number" || typeof n == "bigint") return i === null ? c(e, t, "" + n, r) : null;
			if (typeof n == "object" && n) {
				switch (n.$$typeof) {
					case ee: return n.key === i ? l(e, t, n, r) : null;
					case te: return n.key === i ? u(e, t, n, r) : null;
					case le: return n = no(n), p(e, t, n, r);
				}
				if (_e(n) || me(n)) return i === null ? d(e, t, n, r, null) : null;
				if (typeof n.then == "function") return p(e, t, co(n), r);
				if (n.$$typeof === k) return p(e, t, Da(e, n), r);
				uo(e, n);
			}
			return null;
		}
		function m(e, t, n, r, i) {
			if (typeof r == "string" && r !== "" || typeof r == "number" || typeof r == "bigint") return e = e.get(n) || null, c(t, e, "" + r, i);
			if (typeof r == "object" && r) {
				switch (r.$$typeof) {
					case ee: return e = e.get(r.key === null ? n : r.key) || null, l(t, e, r, i);
					case te: return e = e.get(r.key === null ? n : r.key) || null, u(t, e, r, i);
					case le: return r = no(r), m(e, t, n, r, i);
				}
				if (_e(r) || me(r)) return e = e.get(n) || null, d(t, e, r, i, null);
				if (typeof r.then == "function") return m(e, t, n, co(r), i);
				if (r.$$typeof === k) return m(e, t, n, Da(t, r), i);
				uo(t, r);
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
			if (h === s.length) return n(i, d), z && $i(i, h), l;
			if (d === null) {
				for (; h < s.length; h++) d = f(i, s[h], c), d !== null && (a = o(d, a, h), u === null ? l = d : u.sibling = d, u = d);
				return z && $i(i, h), l;
			}
			for (d = r(d); h < s.length; h++) g = m(d, i, h, s[h], c), g !== null && (e && (_ = g.alternate, _ !== null && d.delete(_.key === null ? h : _.key)), a = o(g, a, h), u === null ? l = g : u.sibling = g, u = g);
			return e && d.forEach(function(e) {
				return t(i, e);
			}), z && $i(i, h), l;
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
			if (v.done) return n(a, h), z && $i(a, g), u;
			if (h === null) {
				for (; !v.done; g++, v = c.next()) v = f(a, v.value, l), v !== null && (s = o(v, s, g), d === null ? u = v : d.sibling = v, d = v);
				return z && $i(a, g), u;
			}
			for (h = r(h); !v.done; g++, v = c.next()) v = m(h, a, g, v.value, l), v !== null && (e && (_ = v.alternate, _ !== null && h.delete(_.key === null ? g : _.key)), s = o(v, s, g), d === null ? u = v : d.sibling = v, d = v);
			return e && h.forEach(function(e) {
				return t(a, e);
			}), z && $i(a, g), u;
		}
		function _(e, r, o, c) {
			if (typeof o == "object" && o && o.type === ne && o.key === null && o.props.ref === void 0 && (o = o.props.children), typeof o == "object" && o) {
				switch (o.$$typeof) {
					case ee:
						e: {
							for (var l = o.key; r !== null;) {
								if (r.key === l) {
									if (l = o.type, l === ne) {
										if (r.tag === 7) {
											n(e, r.sibling), c = a(r, o.props.children), lo(c, o), c.return = e, e = c;
											break e;
										}
									} else if (r.elementType === l || typeof l == "object" && l && l.$$typeof === le && no(l) === r.type) {
										n(e, r.sibling), c = a(r, o.props), lo(c, o), c.return = e, e = c;
										break e;
									}
									n(e, r);
									break;
								}
								t(e, r), r = r.sibling;
							}
							o.type === ne ? (c = Ri(o.props.children, e.mode, c, o.key), lo(c, o), c.return = e, e = c) : (c = Li(o.type, o.key, o.props, null, e.mode, c), lo(c, o), c.return = e, e = c);
						}
						return s(e);
					case te:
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
					case le: return o = no(o), _(e, r, o, c);
				}
				if (_e(o)) return h(e, r, o, c);
				if (me(o)) {
					if (l = me(o), typeof l != "function") throw Error(i(150));
					return o = l.call(o), g(e, r, o, c);
				}
				if (typeof o.then == "function") return _(e, r, co(o), c);
				if (o.$$typeof === k) return _(e, r, Da(e, o), c);
				uo(e, o);
			}
			return typeof o == "string" && o !== "" || typeof o == "number" || typeof o == "bigint" ? (o = "" + o, r !== null && r.tag === 6 ? (n(e, r.sibling), c = a(r, o), c.return = e, e = c) : (n(e, r), c = zi(o, e.mode, c), c.return = e, e = c), s(e)) : n(e, r);
		}
		return function(e, t, n, r) {
			try {
				so = 0;
				var i = _(e, t, n, r);
				return oo = null, i;
			} catch (t) {
				if (t === Xa || t === Qa) throw t;
				var a = Ni(29, t, null, e.mode);
				return a.lanes = r, a.return = e, a;
			}
		};
	}
	var po = fo(!0), mo = fo(!1), ho = !1;
	function go(e) {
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
	function _o(e, t) {
		e = e.updateQueue, t.updateQueue === e && (t.updateQueue = {
			baseState: e.baseState,
			firstBaseUpdate: e.firstBaseUpdate,
			lastBaseUpdate: e.lastBaseUpdate,
			shared: e.shared,
			callbacks: null
		});
	}
	function vo(e) {
		return {
			lane: e,
			tag: 0,
			payload: null,
			callback: null,
			next: null
		};
	}
	function yo(e, t, n) {
		var r = e.updateQueue;
		if (r === null) return null;
		if (r = r.shared, H & 2) {
			var i = r.pending;
			return i === null ? t.next = t : (t.next = i.next, i.next = t), r.pending = t, t = Ai(e), ki(e, null, n), t;
		}
		return Ei(e, r, t, n), Ai(e);
	}
	function bo(e, t, n) {
		if (t = t.updateQueue, t !== null && (t = t.shared, n & 4194048)) {
			var r = t.lanes;
			r &= e.pendingLanes, n |= r, t.lanes = n, yt(e, n);
		}
	}
	function xo(e, t) {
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
	var So = !1;
	function Co() {
		if (So) {
			var e = Va;
			if (e !== null) throw e;
		}
	}
	function wo(e, t, n, r) {
		So = !1;
		var i = e.updateQueue;
		ho = !1;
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
				if (p ? (G & f) === f : (r & f) === f) {
					f !== 0 && f === Ba && (So = !0), u !== null && (u = u.next = {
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
								d = D({}, d, f);
								break e;
							case 2: ho = !0;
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
			u === null && (c = d), i.baseState = c, i.firstBaseUpdate = l, i.lastBaseUpdate = u, a === null && (i.shared.lanes = 0), ud |= o, e.lanes = o, e.memoizedState = d;
		}
	}
	function To(e, t) {
		if (typeof e != "function") throw Error(i(191, e));
		e.call(t);
	}
	function Eo(e, t) {
		var n = e.callbacks;
		if (n !== null) for (e.callbacks = null, e = 0; e < n.length; e++) To(n[e], t);
	}
	var Do = xe(null), Oo = xe(0);
	function ko(e, t) {
		e = cd, Ce(Oo, e), Ce(Do, t), cd = e | t.baseLanes;
	}
	function Ao() {
		Ce(Oo, cd), Ce(Do, Do.current);
	}
	function jo() {
		cd = Oo.current, Se(Do), Se(Oo);
	}
	var Mo = xe(null), No = null;
	function Po(e) {
		var t = e.alternate;
		Ce(zo, zo.current & 1), Ce(Mo, e), No === null && (t === null || Do.current !== null || t.memoizedState !== null) && (No = e);
	}
	function Fo(e) {
		Ce(zo, zo.current), Ce(Mo, e), No === null && (No = e);
	}
	function Io(e) {
		e.tag === 22 ? (Ce(zo, zo.current), Ce(Mo, e), No === null && (No = e)) : Lo();
	}
	function Lo() {
		Ce(zo, zo.current), Ce(Mo, Mo.current);
	}
	function Ro(e) {
		Se(Mo), No === e && (No = null), Se(zo);
	}
	var zo = xe(0);
	function Bo(e, t) {
		Ce(Mo, Mo.current), Ce(zo, t);
	}
	function Vo(e) {
		Se(zo), Se(Mo), No === e && (No = null);
	}
	function Ho(e) {
		for (var t = e; t !== null;) {
			if (t.tag === 13) {
				var n = t.memoizedState;
				if (n !== null && (n = n.dehydrated, n === null || fm(n) || pm(n))) return t;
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
	var Uo = 0, B = null, Wo = null, Go = null, Ko = !1, qo = !1, Jo = !1, Yo = 0, Xo = 0, Zo = null, Qo = 0;
	function $o() {
		throw Error(i(321));
	}
	function es(e, t) {
		if (t === null) return !1;
		for (var n = 0; n < t.length && n < e.length; n++) if (!Ur(e[n], t[n])) return !1;
		return !0;
	}
	function ts(e, t, n, r, i, a) {
		return Uo = a, B = t, t.memoizedState = null, t.updateQueue = null, t.lanes = 0, N.H = e === null || e.memoizedState === null ? vc : yc, Jo = !1, a = n(r, i), Jo = !1, qo && (a = rs(t, n, r, i)), ns(e), a;
	}
	function ns(e) {
		N.H = _c;
		var t = Wo !== null && Wo.next !== null;
		if (Uo = 0, Go = Wo = B = null, Ko = !1, Xo = 0, Zo = null, t) throw Error(i(300));
		e === null || Ic || (e = e.dependencies, e !== null && wa(e) && (Ic = !0));
	}
	function rs(e, t, n, r) {
		B = e;
		var a = 0;
		do {
			if (qo && (Zo = null), Xo = 0, qo = !1, 25 <= a) throw Error(i(301));
			if (a += 1, Go = Wo = null, e.updateQueue != null) {
				var o = e.updateQueue;
				o.lastEffect = null, o.events = null, o.stores = null, o.memoCache != null && (o.memoCache.index = 0);
			}
			N.H = bc, o = t(n, r);
		} while (qo);
		return o;
	}
	function is() {
		var e = N.H, t = e.useState()[0];
		return t = typeof t.then == "function" ? ds(t) : t, e = e.useState()[0], (Wo === null ? null : Wo.memoizedState) !== e && (B.flags |= 1024), t;
	}
	function as() {
		var e = Yo !== 0;
		return Yo = 0, e;
	}
	function os(e, t, n) {
		t.updateQueue = e.updateQueue, t.flags &= -2053, e.lanes &= ~n;
	}
	function ss(e) {
		if (Ko) {
			for (e = e.memoizedState; e !== null;) {
				var t = e.queue;
				t !== null && (t.pending = null), e = e.next;
			}
			Ko = !1;
		}
		Uo = 0, Go = Wo = B = null, qo = !1, Xo = Yo = 0, Zo = null;
	}
	function cs() {
		var e = {
			memoizedState: null,
			baseState: null,
			baseQueue: null,
			queue: null,
			next: null
		};
		return Go === null ? B.memoizedState = Go = e : Go = Go.next = e, Go;
	}
	function ls() {
		if (Wo === null) {
			var e = B.alternate;
			e = e === null ? null : e.memoizedState;
		} else e = Wo.next;
		var t = Go === null ? B.memoizedState : Go.next;
		if (t !== null) Go = t, Wo = e;
		else {
			if (e === null) throw B.alternate === null ? Error(i(467)) : Error(i(310));
			Wo = e, e = {
				memoizedState: Wo.memoizedState,
				baseState: Wo.baseState,
				baseQueue: Wo.baseQueue,
				queue: Wo.queue,
				next: null
			}, Go === null ? B.memoizedState = Go = e : Go = Go.next = e;
		}
		return Go;
	}
	function us() {
		return {
			lastEffect: null,
			events: null,
			stores: null,
			memoCache: null
		};
	}
	function ds(e) {
		var t = Xo;
		return Xo += 1, Zo === null && (Zo = []), e = to(Zo, e, t), t = B, (Go === null ? t.memoizedState : Go.next) === null && (t = t.alternate, N.H = t === null || t.memoizedState === null ? vc : yc), e;
	}
	function fs(e) {
		if (typeof e == "object" && e) {
			if (typeof e.then == "function") return ds(e);
			if (e.$$typeof === M) return;
			if (e.$$typeof === k) return Ea(e);
		}
		throw Error(i(438, String(e)));
	}
	function ps(e) {
		var t = null, n = B.updateQueue;
		if (n !== null && (t = n.memoCache), t == null) {
			var r = B.alternate;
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
		}), n === null && (n = us(), B.updateQueue = n), n.memoCache = t, n = t.data[t.index], n === void 0) for (n = t.data[t.index] = Array(e), r = 0; r < e; r++) n[r] = de;
		return t.index++, n;
	}
	function ms(e, t) {
		return typeof t == "function" ? t(e) : t;
	}
	function hs(e) {
		return gs(ls(), Wo, e);
	}
	function gs(e, t, n) {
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
				if (f === u.lane ? (Uo & f) === f : (G & f) === f) {
					var p = u.revertLane;
					if (p === 0) l !== null && (l = l.next = {
						lane: 0,
						revertLane: 0,
						gesture: null,
						action: u.action,
						hasEagerState: u.hasEagerState,
						eagerState: u.eagerState,
						next: null
					}), f === Ba && (d = !0);
					else if ((Uo & p) === p) {
						u = u.next, p === Ba && (d = !0);
						continue;
					} else f = {
						lane: 0,
						revertLane: u.revertLane,
						gesture: null,
						action: u.action,
						hasEagerState: u.hasEagerState,
						eagerState: u.eagerState,
						next: null
					}, l === null ? (c = l = f, s = o) : l = l.next = f, B.lanes |= p, ud |= p;
					f = u.action, Jo && n(o, f), o = u.hasEagerState ? u.eagerState : n(o, f);
				} else p = {
					lane: f,
					revertLane: u.revertLane,
					gesture: u.gesture,
					action: u.action,
					hasEagerState: u.hasEagerState,
					eagerState: u.eagerState,
					next: null
				}, l === null ? (c = l = p, s = o) : l = l.next = p, B.lanes |= f, ud |= f;
				u = u.next;
			} while (u !== null && u !== t);
			if (l === null ? s = o : l.next = c, !Ur(o, e.memoizedState) && (Ic = !0, d && (n = Va, n !== null))) throw n;
			e.memoizedState = o, e.baseState = s, e.baseQueue = l, r.lastRenderedState = o;
		}
		return a === null && (r.lanes = 0), [e.memoizedState, r.dispatch];
	}
	function _s(e) {
		var t = ls(), n = t.queue;
		if (n === null) throw Error(i(311));
		n.lastRenderedReducer = e;
		var r = n.dispatch, a = n.pending, o = t.memoizedState;
		if (a !== null) {
			n.pending = null;
			var s = a = a.next;
			do
				o = e(o, s.action), s = s.next;
			while (s !== a);
			Ur(o, t.memoizedState) || (Ic = !0), t.memoizedState = o, t.baseQueue === null && (t.baseState = o), n.lastRenderedState = o;
		}
		return [o, r];
	}
	function vs(e, t, n) {
		var r = B, a = ls(), o = z;
		if (o) {
			if (n === void 0) throw Error(i(407));
			n = n();
		} else n = t();
		var s = !Ur((Wo || a).memoizedState, n);
		if (s && (a.memoizedState = n, Ic = !0), a = a.queue, Us(xs.bind(null, r, a, e), [e]), e = a.getSnapshot !== t || s || Go !== null && !!(Go.memoizedState.tag & 1), Rs(e ? 9 : 8, { destroy: void 0 }, bs.bind(null, r, a, n, t), null), e) {
			if (r.flags |= 2048, U === null) throw Error(i(349));
			o || Uo & 127 || ys(r, t, n);
		}
		return n;
	}
	function ys(e, t, n) {
		e.flags |= 16384, e = {
			getSnapshot: t,
			value: n
		}, t = B.updateQueue, t === null ? (t = us(), B.updateQueue = t, t.stores = [e]) : (n = t.stores, n === null ? t.stores = [e] : n.push(e));
	}
	function bs(e, t, n, r) {
		t.value = n, t.getSnapshot = r, Ss(t) && Cs(e);
	}
	function xs(e, t, n) {
		return n(function() {
			Ss(t) && Cs(e);
		});
	}
	function Ss(e) {
		var t = e.getSnapshot;
		e = e.value;
		try {
			var n = t();
			return !Ur(e, n);
		} catch {
			return !0;
		}
	}
	function Cs(e) {
		var t = Oi(e, 2);
		t !== null && Rd(t, e, 2);
	}
	function ws(e) {
		var t = cs();
		if (typeof e == "function") {
			var n = e;
			if (e = n(), Jo) {
				tt(!0);
				try {
					n();
				} finally {
					tt(!1);
				}
			}
		}
		return t.memoizedState = t.baseState = e, t.queue = {
			pending: null,
			lanes: 0,
			dispatch: null,
			lastRenderedReducer: ms,
			lastRenderedState: e
		}, t;
	}
	function Ts(e, t, n, r) {
		return e.baseState = n, gs(e, Wo, typeof r == "function" ? r : ms);
	}
	function Es(e, t, n, r, a) {
		if (mc(e)) throw Error(i(485));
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
			N.T === null ? o.isTransition = !1 : n(!0), r(o), n = t.pending, n === null ? (o.next = t.pending = o, Ds(t, o)) : (o.next = n.next, t.pending = n.next = o);
		}
	}
	function Ds(e, t) {
		var n = t.action, r = t.payload, i = e.state;
		if (t.isTransition) {
			var a = N.T, o = {};
			o.types = a === null ? null : a.types, N.T = o;
			try {
				var s = n(i, r), c = N.S;
				c !== null && c(o, s), Os(e, t, s);
			} catch (n) {
				As(e, t, n);
			} finally {
				a !== null && o.types !== null && (a.types = o.types), N.T = a;
			}
		} else try {
			a = n(i, r), Os(e, t, a);
		} catch (n) {
			As(e, t, n);
		}
	}
	function Os(e, t, n) {
		typeof n == "object" && n && typeof n.then == "function" ? n.then(function(n) {
			ks(e, t, n);
		}, function(n) {
			return As(e, t, n);
		}) : ks(e, t, n);
	}
	function ks(e, t, n) {
		t.status = "fulfilled", t.value = n, js(t), e.state = n, t = e.pending, t !== null && (n = t.next, n === t ? e.pending = null : (n = n.next, t.next = n, Ds(e, n)));
	}
	function As(e, t, n) {
		var r = e.pending;
		if (e.pending = null, r !== null) {
			r = r.next;
			do
				t.status = "rejected", t.reason = n, js(t), t = t.next;
			while (t !== r);
		}
		e.action = null;
	}
	function js(e) {
		e = e.listeners;
		for (var t = 0; t < e.length; t++) (0, e[t])();
	}
	function Ms(e, t) {
		return t;
	}
	function Ns(e, t) {
		if (z) {
			var n = U.formState;
			if (n !== null) {
				e: {
					var r = B;
					if (z) {
						if (aa) {
							t: {
								for (var i = aa, a = sa; i.nodeType !== 8;) if (!a || (i = hm(i.nextSibling), i === null)) {
									i = null;
									break t;
								}
								a = i.data, i = a === "F!" || a === "F" ? i : null;
							}
							if (i) {
								aa = hm(i.nextSibling), r = i.data === "F!";
								break e;
							}
						}
						la(r);
					}
					r = !1;
				}
				r && (t = n[0]);
			}
		}
		return n = cs(), n.memoizedState = n.baseState = t, r = {
			pending: null,
			lanes: 0,
			dispatch: null,
			lastRenderedReducer: Ms,
			lastRenderedState: t
		}, n.queue = r, n = dc.bind(null, B, r), r.dispatch = n, r = ws(!1), a = pc.bind(null, B, !1, r.queue), r = cs(), i = {
			state: t,
			dispatch: null,
			action: e,
			pending: null
		}, r.queue = i, n = Es.bind(null, B, i, a, n), i.dispatch = n, r.memoizedState = e, [
			t,
			n,
			!1
		];
	}
	function Ps(e) {
		return Fs(ls(), Wo, e);
	}
	function Fs(e, t, n) {
		if (t = gs(e, t, Ms)[0], e = hs(ms)[0], typeof t == "object" && t && typeof t.then == "function") try {
			var r = ds(t);
		} catch (e) {
			throw e === Xa ? Qa : e;
		}
		else r = t;
		t = ls();
		var i = t.queue, a = i.dispatch;
		return n !== t.memoizedState && (B.flags |= 2048, Rs(9, { destroy: void 0 }, Is.bind(null, i, n), null)), [
			r,
			a,
			e
		];
	}
	function Is(e, t) {
		e.action = t;
	}
	function Ls(e) {
		var t = ls(), n = Wo;
		if (n !== null) return Fs(t, n, e);
		ls(), t = t.memoizedState, n = ls();
		var r = n.queue.dispatch;
		return n.memoizedState = e, [
			t,
			r,
			!1
		];
	}
	function Rs(e, t, n, r) {
		return e = {
			tag: e,
			create: n,
			deps: r,
			inst: t,
			next: null
		}, t = B.updateQueue, t === null && (t = us(), B.updateQueue = t), n = t.lastEffect, n === null ? t.lastEffect = e.next = e : (r = n.next, n.next = e, e.next = r, t.lastEffect = e), e;
	}
	function zs() {
		return ls().memoizedState;
	}
	function Bs(e, t, n, r) {
		var i = cs();
		B.flags |= e, i.memoizedState = Rs(1 | t, { destroy: void 0 }, n, r === void 0 ? null : r);
	}
	function Vs(e, t, n, r) {
		var i = ls();
		r = r === void 0 ? null : r;
		var a = i.memoizedState.inst;
		Wo !== null && r !== null && es(r, Wo.memoizedState.deps) ? i.memoizedState = Rs(t, a, n, r) : (B.flags |= e, i.memoizedState = Rs(1 | t, a, n, r));
	}
	function Hs(e, t) {
		Bs(8390656, 8, e, t);
	}
	function Us(e, t) {
		Vs(2048, 8, e, t);
	}
	function Ws(e) {
		B.flags |= 4;
		var t = B.updateQueue;
		if (t === null) t = us(), B.updateQueue = t, t.events = [e];
		else {
			var n = t.events;
			n === null ? t.events = [e] : n.push(e);
		}
	}
	function Gs(e) {
		var t = ls().memoizedState;
		return Ws({
			ref: t,
			nextImpl: e
		}), function() {
			if (H & 2) throw Error(i(440));
			return t.impl.apply(void 0, arguments);
		};
	}
	function Ks(e, t) {
		return Vs(4, 2, e, t);
	}
	function qs(e, t) {
		return Vs(4, 4, e, t);
	}
	function Js(e, t) {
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
	function Ys(e, t, n) {
		n = n == null ? null : n.concat([e]), Vs(4, 4, Js.bind(null, t, e), n);
	}
	function Xs() {}
	function Zs(e, t) {
		var n = ls();
		t = t === void 0 ? null : t;
		var r = n.memoizedState;
		return t !== null && es(t, r[1]) ? r[0] : (n.memoizedState = [e, t], e);
	}
	function Qs(e, t) {
		var n = ls();
		t = t === void 0 ? null : t;
		var r = n.memoizedState;
		if (t !== null && es(t, r[1])) return r[0];
		if (r = e(), Jo) {
			tt(!0);
			try {
				e();
			} finally {
				tt(!1);
			}
		}
		return n.memoizedState = [r, t], r;
	}
	function $s(e, t, n) {
		return n === void 0 || Uo & 0x40000000 && !(G & 261930) ? e.memoizedState = t : (e.memoizedState = n, e = Id(), B.lanes |= e, ud |= e, n);
	}
	function ec(e, t, n, r) {
		return Ur(n, t) ? n : Do.current === null ? !(Uo & 106) || Uo & 0x40000000 && !(G & 261930) ? (Ic = !0, e.memoizedState = n) : (e = Id(), B.lanes |= e, ud |= e, t) : (e = $s(e, n, r), Ur(e, t) || (Ic = !0), e);
	}
	function tc(e, t, n, r, i) {
		var a = P.p;
		P.p = a !== 0 && 8 > a ? a : 8;
		var o = N.T, s = {};
		s.types = o === null ? null : o.types, N.T = s, pc(e, !1, t, n);
		try {
			var c = i(), l = N.S;
			l !== null && l(s, c), typeof c == "object" && c && typeof c.then == "function" ? fc(e, t, Wa(c, r), Fd(e)) : fc(e, t, r, Fd(e));
		} catch (n) {
			fc(e, t, {
				then: function() {},
				status: "rejected",
				reason: n
			}, Fd());
		} finally {
			P.p = a, o !== null && s.types !== null && (o.types = s.types), N.T = o;
		}
	}
	function nc() {}
	function rc(e, t, n, r) {
		if (e.tag !== 5) throw Error(i(476));
		tc(e, ic(e).queue, t, ve, n === null ? nc : function() {
			return ac(e), n(r);
		});
	}
	function ic(e) {
		var t = e.memoizedState;
		if (t !== null) return t;
		t = {
			memoizedState: ve,
			baseState: ve,
			baseQueue: null,
			queue: {
				pending: null,
				lanes: 0,
				dispatch: null,
				lastRenderedReducer: ms,
				lastRenderedState: ve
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
				lastRenderedReducer: ms,
				lastRenderedState: n
			},
			next: null
		}, e.memoizedState = t, e = e.alternate, e !== null && (e.memoizedState = t), t;
	}
	function ac(e) {
		var t = ic(e);
		t.next === null && (t = e.alternate.memoizedState), fc(e, t.next.queue, {}, Fd());
	}
	function oc() {
		return Ea(ph);
	}
	function sc() {
		return ls().memoizedState;
	}
	function cc() {
		return ls().memoizedState;
	}
	function lc(e) {
		for (var t = e.return; t !== null;) {
			switch (t.tag) {
				case 24:
				case 3:
					var n = Fd();
					e = vo(n);
					var r = yo(t, e, n);
					r !== null && (Rd(r, t, n), bo(r, t, n)), t = { cache: Na() }, e.payload = t;
					return;
			}
			t = t.return;
		}
	}
	function uc(e, t, n) {
		var r = Fd();
		n = {
			lane: r,
			revertLane: 0,
			gesture: null,
			action: n,
			hasEagerState: !1,
			eagerState: null,
			next: null
		}, mc(e) ? hc(t, n) : (n = Di(e, t, n, r), n !== null && (Rd(n, e, r), gc(n, t, r)));
	}
	function dc(e, t, n) {
		fc(e, t, n, Fd());
	}
	function fc(e, t, n, r) {
		var i = {
			lane: r,
			revertLane: 0,
			gesture: null,
			action: n,
			hasEagerState: !1,
			eagerState: null,
			next: null
		};
		if (mc(e)) hc(t, i);
		else {
			var a = e.alternate;
			if (e.lanes === 0 && (a === null || a.lanes === 0) && (a = t.lastRenderedReducer, a !== null)) try {
				var o = t.lastRenderedState, s = a(o, n);
				if (i.hasEagerState = !0, i.eagerState = s, Ur(s, o)) return Ei(e, t, i, 0), U === null && Ti(), !1;
			} catch {}
			if (n = Di(e, t, i, r), n !== null) return Rd(n, e, r), gc(n, t, r), !0;
		}
		return !1;
	}
	function pc(e, t, n, r) {
		if (r = {
			lane: 2,
			revertLane: zf(),
			gesture: null,
			action: r,
			hasEagerState: !1,
			eagerState: null,
			next: null
		}, mc(e)) {
			if (t) throw Error(i(479));
		} else t = Di(e, n, r, 2), t !== null && Rd(t, e, 2);
	}
	function mc(e) {
		var t = e.alternate;
		return e === B || t !== null && t === B;
	}
	function hc(e, t) {
		qo = Ko = !0;
		var n = e.pending;
		n === null ? t.next = t : (t.next = n.next, n.next = t), e.pending = t;
	}
	function gc(e, t, n) {
		if (n & 4194048) {
			var r = t.lanes;
			r &= e.pendingLanes, n |= r, t.lanes = n, yt(e, n);
		}
	}
	var _c = {
		readContext: Ea,
		use: fs,
		useCallback: $o,
		useContext: $o,
		useEffect: $o,
		useImperativeHandle: $o,
		useLayoutEffect: $o,
		useInsertionEffect: $o,
		useMemo: $o,
		useReducer: $o,
		useRef: $o,
		useState: $o,
		useDebugValue: $o,
		useDeferredValue: $o,
		useTransition: $o,
		useSyncExternalStore: $o,
		useId: $o,
		useHostTransitionStatus: $o,
		useFormState: $o,
		useActionState: $o,
		useOptimistic: $o,
		useMemoCache: $o,
		useCacheRefresh: $o,
		useEffectEvent: $o
	}, vc = {
		readContext: Ea,
		use: fs,
		useCallback: function(e, t) {
			return cs().memoizedState = [e, t === void 0 ? null : t], e;
		},
		useContext: Ea,
		useEffect: Hs,
		useImperativeHandle: function(e, t, n) {
			n = n == null ? null : n.concat([e]), Bs(4194308, 4, Js.bind(null, t, e), n);
		},
		useLayoutEffect: function(e, t) {
			return Bs(4194308, 4, e, t);
		},
		useInsertionEffect: function(e, t) {
			Bs(4, 2, e, t);
		},
		useMemo: function(e, t) {
			var n = cs();
			t = t === void 0 ? null : t;
			var r = e();
			if (Jo) {
				tt(!0);
				try {
					e();
				} finally {
					tt(!1);
				}
			}
			return n.memoizedState = [r, t], r;
		},
		useReducer: function(e, t, n) {
			var r = cs();
			if (n !== void 0) {
				var i = n(t);
				if (Jo) {
					tt(!0);
					try {
						n(t);
					} finally {
						tt(!1);
					}
				}
			} else i = t;
			return r.memoizedState = r.baseState = i, e = {
				pending: null,
				lanes: 0,
				dispatch: null,
				lastRenderedReducer: e,
				lastRenderedState: i
			}, r.queue = e, e = e.dispatch = uc.bind(null, B, e), [r.memoizedState, e];
		},
		useRef: function(e) {
			var t = cs();
			return e = { current: e }, t.memoizedState = e;
		},
		useState: function(e) {
			e = ws(e);
			var t = e.queue, n = dc.bind(null, B, t);
			return t.dispatch = n, [e.memoizedState, n];
		},
		useDebugValue: Xs,
		useDeferredValue: function(e, t) {
			return $s(cs(), e, t);
		},
		useTransition: function() {
			var e = ws(!1);
			return e = tc.bind(null, B, e.queue, !0, !1), cs().memoizedState = e, [!1, e];
		},
		useSyncExternalStore: function(e, t, n) {
			var r = B, a = cs();
			if (z) {
				if (n === void 0) throw Error(i(407));
				n = n();
			} else {
				if (n = t(), U === null) throw Error(i(349));
				G & 127 || ys(r, t, n);
			}
			a.memoizedState = n;
			var o = {
				value: n,
				getSnapshot: t
			};
			return a.queue = o, Hs(xs.bind(null, r, o, e), [e]), r.flags |= 2048, Rs(9, { destroy: void 0 }, bs.bind(null, r, o, n, t), null), n;
		},
		useId: function() {
			var e = cs(), t = U.identifierPrefix;
			if (z) {
				var n = Qi, r = Zi;
				n = (r & ~(1 << 32 - nt(r) - 1)).toString(32) + n, t = "_" + t + "R_" + n, n = Yo++, 0 < n && (t += "H" + n.toString(32)), t += "_";
			} else n = Qo++, t = "_" + t + "r_" + n.toString(32) + "_";
			return e.memoizedState = t;
		},
		useHostTransitionStatus: oc,
		useFormState: Ns,
		useActionState: Ns,
		useOptimistic: function(e) {
			var t = cs();
			t.memoizedState = t.baseState = e;
			var n = {
				pending: null,
				lanes: 0,
				dispatch: null,
				lastRenderedReducer: null,
				lastRenderedState: null
			};
			return t.queue = n, t = pc.bind(null, B, !0, n), n.dispatch = t, [e, t];
		},
		useMemoCache: ps,
		useCacheRefresh: function() {
			return cs().memoizedState = lc.bind(null, B);
		},
		useEffectEvent: function(e) {
			var t = cs(), n = { impl: e };
			return t.memoizedState = n, function() {
				if (H & 2) throw Error(i(440));
				return n.impl.apply(void 0, arguments);
			};
		}
	}, yc = {
		readContext: Ea,
		use: fs,
		useCallback: Zs,
		useContext: Ea,
		useEffect: Us,
		useImperativeHandle: Ys,
		useInsertionEffect: Ks,
		useLayoutEffect: qs,
		useMemo: Qs,
		useReducer: hs,
		useRef: zs,
		useState: function() {
			return hs(ms);
		},
		useDebugValue: Xs,
		useDeferredValue: function(e, t) {
			return ec(ls(), Wo.memoizedState, e, t);
		},
		useTransition: function() {
			var e = hs(ms)[0], t = ls().memoizedState;
			return [typeof e == "boolean" ? e : ds(e), t];
		},
		useSyncExternalStore: vs,
		useId: sc,
		useHostTransitionStatus: oc,
		useFormState: Ps,
		useActionState: Ps,
		useOptimistic: function(e, t) {
			return Ts(ls(), Wo, e, t);
		},
		useMemoCache: ps,
		useCacheRefresh: cc,
		useEffectEvent: Gs
	}, bc = {
		readContext: Ea,
		use: fs,
		useCallback: Zs,
		useContext: Ea,
		useEffect: Us,
		useImperativeHandle: Ys,
		useInsertionEffect: Ks,
		useLayoutEffect: qs,
		useMemo: Qs,
		useReducer: _s,
		useRef: zs,
		useState: function() {
			return _s(ms);
		},
		useDebugValue: Xs,
		useDeferredValue: function(e, t) {
			var n = ls();
			return Wo === null ? $s(n, e, t) : ec(n, Wo.memoizedState, e, t);
		},
		useTransition: function() {
			var e = _s(ms)[0], t = ls().memoizedState;
			return [typeof e == "boolean" ? e : ds(e), t];
		},
		useSyncExternalStore: vs,
		useId: sc,
		useHostTransitionStatus: oc,
		useFormState: Ls,
		useActionState: Ls,
		useOptimistic: function(e, t) {
			var n = ls();
			return Wo === null ? (n.baseState = e, [e, n.queue.dispatch]) : Ts(n, Wo, e, t);
		},
		useMemoCache: ps,
		useCacheRefresh: cc,
		useEffectEvent: Gs
	};
	function xc(e, t, n, r) {
		t = e.memoizedState, n = n(r, t), n = n == null ? t : D({}, t, n), e.memoizedState = n, e.lanes === 0 && (e.updateQueue.baseState = n);
	}
	var Sc = {
		enqueueSetState: function(e, t, n) {
			e = e._reactInternals;
			var r = Fd(), i = vo(r);
			i.payload = t, n != null && (i.callback = n), t = yo(e, i, r), t !== null && (Rd(t, e, r), bo(t, e, r));
		},
		enqueueReplaceState: function(e, t, n) {
			e = e._reactInternals;
			var r = Fd(), i = vo(r);
			i.tag = 1, i.payload = t, n != null && (i.callback = n), t = yo(e, i, r), t !== null && (Rd(t, e, r), bo(t, e, r));
		},
		enqueueForceUpdate: function(e, t) {
			e = e._reactInternals;
			var n = Fd(), r = vo(n);
			r.tag = 2, t != null && (r.callback = t), t = yo(e, r, n), t !== null && (Rd(t, e, n), bo(t, e, n));
		}
	};
	function Cc(e, t, n, r, i, a, o) {
		return e = e.stateNode, typeof e.shouldComponentUpdate == "function" ? e.shouldComponentUpdate(r, a, o) : t.prototype && t.prototype.isPureReactComponent ? !Wr(n, r) || !Wr(i, a) : !0;
	}
	function wc(e, t, n, r) {
		e = t.state, typeof t.componentWillReceiveProps == "function" && t.componentWillReceiveProps(n, r), typeof t.UNSAFE_componentWillReceiveProps == "function" && t.UNSAFE_componentWillReceiveProps(n, r), t.state !== e && Sc.enqueueReplaceState(t, t.state, null);
	}
	function Tc(e, t) {
		var n = t;
		if ("ref" in t) for (var r in n = {}, t) r !== "ref" && (n[r] = t[r]);
		if (e = e.defaultProps) for (var i in n === t && (n = D({}, n)), e) n[i] === void 0 && (n[i] = e[i]);
		return n;
	}
	function Ec(e) {
		xi(e);
	}
	function Dc(e) {
		console.error(e);
	}
	function Oc(e) {
		xi(e);
	}
	function kc(e, t) {
		try {
			(0, e.onUncaughtError)(t.value, { componentStack: t.stack });
		} catch (e) {
			setTimeout(function() {
				throw e;
			});
		}
	}
	function Ac(e, t, n) {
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
	function jc(e, t, n) {
		return n = vo(n), n.tag = 3, n.payload = { element: null }, n.callback = function() {
			kc(e, t);
		}, n;
	}
	function Mc(e) {
		return e = vo(e), e.tag = 3, e;
	}
	function Nc(e, t, n, r) {
		var i = n.type.getDerivedStateFromError;
		if (typeof i == "function") {
			var a = r.value;
			e.payload = function() {
				return i(a);
			}, e.callback = function() {
				Ac(t, n, r);
			};
		}
		var o = n.stateNode;
		o !== null && typeof o.componentDidCatch == "function" && (e.callback = function() {
			Ac(t, n, r), typeof i != "function" && (Sd === null ? Sd = /* @__PURE__ */ new Set([this]) : Sd.add(this));
			var e = r.stack;
			this.componentDidCatch(r.value, { componentStack: e === null ? "" : e });
		});
	}
	function Pc(e, t, n, r, a) {
		if (n.flags |= 32768, typeof r == "object" && r && typeof r.then == "function") {
			if (t = n.alternate, t !== null && Ca(t, n, a, !0), n = Mo.current, n !== null) {
				switch (n.tag) {
					case 31:
					case 13:
					case 19: return No === null ? Xd() : n.alternate === null && ld === 0 && (ld = 3), n.flags &= -257, n.flags |= 65536, n.lanes = a, r === $a ? n.flags |= 16384 : (t = n.updateQueue, t === null ? n.updateQueue = /* @__PURE__ */ new Set([r]) : t.add(r), yf(e, r, a)), !1;
					case 22: return n.flags |= 65536, r === $a ? n.flags |= 16384 : (t = n.updateQueue, t === null ? (t = {
						transitions: null,
						markerInstances: null,
						retryQueue: /* @__PURE__ */ new Set([r])
					}, n.updateQueue = t) : (n = t.retryQueue, n === null ? t.retryQueue = /* @__PURE__ */ new Set([r]) : n.add(r)), yf(e, r, a)), !1;
				}
				throw Error(i(435, n.tag));
			}
			return yf(e, r, a), Xd(), !1;
		}
		if (z) return t = Mo.current, t === null ? (r !== ca && (t = Error(i(423), { cause: r }), ha(Ui(t, n))), e = e.current.alternate, e.flags |= 65536, a &= -a, e.lanes |= a, r = Ui(r, n), a = jc(e.stateNode, r, a), xo(e, a), ld !== 4 && (ld = 2)) : (!(t.flags & 65536) && (t.flags |= 256), t.flags |= 65536, t.lanes = a, r !== ca && (e = Error(i(422), { cause: r }), ha(Ui(e, n)))), !1;
		var o = Error(i(520), { cause: r });
		if (o = Ui(o, n), hd === null ? hd = [o] : hd.push(o), ld !== 4 && (ld = 2), t === null) return !0;
		r = Ui(r, n), n = t;
		do {
			switch (n.tag) {
				case 3: return n.flags |= 65536, e = a & -a, n.lanes |= e, e = jc(n.stateNode, r, e), xo(n, e), !1;
				case 1:
					if (t = n.type, o = n.stateNode, !(n.flags & 128) && (typeof t.getDerivedStateFromError == "function" || o !== null && typeof o.componentDidCatch == "function" && (Sd === null || !Sd.has(o)))) return n.flags |= 65536, a &= -a, n.lanes |= a, a = Mc(a), Nc(a, e, n, r), xo(n, a), !1;
					break;
				case 22: if (n.memoizedState !== null) return n.flags |= 65536, !1;
			}
			n = n.return;
		} while (n !== null);
		return !1;
	}
	var Fc = Error(i(461)), Ic = !1;
	function Lc(e, t, n, r) {
		t.child = e === null ? mo(t, null, n, r) : po(t, e.child, n, r);
	}
	function Rc(e, t, n, r, i) {
		n = n.render;
		var a = t.ref;
		if ("ref" in r) {
			var o = {};
			for (var s in r) s !== "ref" && (o[s] = r[s]);
		} else o = r;
		return Ta(t), r = ts(e, t, n, o, a, i), s = as(), e !== null && !Ic ? (os(e, t, i), fl(e, t, i)) : (z && s && ta(t), t.flags |= 1, Lc(e, t, r, i), t.child);
	}
	function zc(e, t, n, r, i) {
		if (e === null) {
			var a = n.type;
			return typeof a == "function" && !Pi(a) && a.defaultProps === void 0 && n.compare === null ? (t.tag = 15, t.type = a, Bc(e, t, a, r, i)) : (e = Li(n.type, null, r, t, t.mode, i), e.ref = t.ref, e.return = t, t.child = e);
		}
		if (a = e.child, !pl(e, i)) {
			var o = a.memoizedProps;
			if (n = n.compare, n = n === null ? Wr : n, n(o, r) && e.ref === t.ref) return fl(e, t, i);
		}
		return t.flags |= 1, e = Fi(a, r), e.ref = t.ref, e.return = t, t.child = e;
	}
	function Bc(e, t, n, r, i) {
		if (e !== null) {
			var a = e.memoizedProps;
			if (Wr(a, r) && e.ref === t.ref) {
				if (Ic = !1, t.pendingProps = r = a, pl(e, i)) e.flags & 131072 && (Ic = !0);
				else return t.lanes = e.lanes, fl(e, t, i);
			}
		}
		return Jc(e, t, n, r, i);
	}
	function Vc(e, t, n, r) {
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
				return Uc(e, t, a, n, r);
			}
			if (n & 536870912) t.memoizedState = {
				baseLanes: 0,
				cachePool: null
			}, e !== null && Ja(t, a === null ? null : a.cachePool), a === null ? Ao() : ko(t, a), Io(t);
			else return r = t.lanes = 536870912, Uc(e, t, a === null ? n : a.baseLanes | n, n, r);
		} else a === null ? (e !== null && Ja(t, null), Ao(), Lo()) : (Ja(t, a.cachePool), ko(t, a), Lo(), t.memoizedState = null);
		return Lc(e, t, i, n), t.child;
	}
	function Hc(e, t) {
		return e !== null && e.tag === 22 || t.stateNode !== null || (t.stateNode = {
			_visibility: 1,
			_pendingMarkers: null,
			_retryCache: null,
			_transitions: null
		}), t.sibling;
	}
	function Uc(e, t, n, r, i) {
		var a = qa();
		return a = a === null ? null : {
			parent: Ma._currentValue,
			pool: a
		}, t.memoizedState = {
			baseLanes: n,
			cachePool: a
		}, e !== null && Ja(t, null), Ao(), Io(t), e !== null && Ca(e, t, r, !0), t.childLanes = i, null;
	}
	function Wc(e, t) {
		return t = rl({
			mode: t.mode,
			children: t.children
		}, e.mode), t.ref = e.ref, e.child = t, t.return = e, t;
	}
	function Gc(e, t, n) {
		return po(t, e.child, null, n), e = Wc(t, t.pendingProps), e.flags |= 2, Ro(t), t.memoizedState = null, e;
	}
	function Kc(e, t, n) {
		var r = t.pendingProps, a = !!(t.flags & 128);
		if (t.flags &= -129, e === null) {
			if (z) {
				if (r.mode === "hidden") return e = Wc(t, r), t.lanes = 536870912, e.memoizedState = {
					baseLanes: 0,
					cachePool: null
				}, Hc(null, e);
				if (Fo(t), (e = aa) ? (e = dm(e, sa), e = e !== null && e.data === "&" ? e : null, e !== null && (t.memoizedState = {
					dehydrated: e,
					treeContext: Xi === null ? null : {
						id: Zi,
						overflow: Qi
					},
					retryLane: 536870912,
					hydrationErrors: null
				}, n = Bi(e), n.return = t, t.child = n, ia = t, aa = null)) : e = null, e === null) throw la(t);
				return t.lanes = 536870912, null;
			}
			return Wc(t, r);
		}
		var o = e.memoizedState;
		if (o !== null) {
			var s = o.dehydrated;
			if (Fo(t), a) {
				if (t.flags & 256) t.flags &= -257, t = Gc(e, t, n);
				else if (t.memoizedState !== null) t.child = e.child, t.flags |= 128, t = null;
				else throw Error(i(558));
			} else if (Ic || Ca(e, t, n, !1), a = (n & e.childLanes) !== 0, Ic || a) {
				if (Do.current === null) {
					if (r = U, r !== null && (s = bt(r, n), s !== 0 && s !== o.retryLane)) throw o.retryLane = s, Oi(e, s), Rd(r, e, s), Fc;
					Xd();
				}
				t = Gc(e, t, n);
			} else e = o.treeContext, aa = hm(s.nextSibling), ia = t, z = !0, oa = null, sa = !1, e !== null && ra(t, e), t = Wc(t, r), t.flags |= 0x8001000;
			return t;
		}
		return e = Fi(e.child, {
			mode: r.mode,
			children: r.children
		}), e.ref = t.ref, t.child = e, e.return = t, e;
	}
	function qc(e, t) {
		var n = t.ref;
		if (n === null) e !== null && e.ref !== null && (t.flags |= 4194816);
		else {
			if (typeof n != "function" && typeof n != "object") throw Error(i(284));
			(e === null || e.ref !== n) && (t.flags |= 4194816);
		}
	}
	function Jc(e, t, n, r, i) {
		return Ta(t), n = ts(e, t, n, r, void 0, i), r = as(), e !== null && !Ic ? (os(e, t, i), fl(e, t, i)) : (z && r && ta(t), t.flags |= 1, Lc(e, t, n, i), t.child);
	}
	function Yc(e, t, n, r, i, a) {
		return Ta(t), t.updateQueue = null, n = rs(t, r, n, i), ns(e), r = as(), e !== null && !Ic ? (os(e, t, a), fl(e, t, a)) : (z && r && ta(t), t.flags |= 1, Lc(e, t, n, a), t.child);
	}
	function Xc(e, t, n, r, i) {
		if (Ta(t), t.stateNode === null) {
			var a = ji, o = n.contextType;
			typeof o == "object" && o && (a = Ea(o)), a = new n(r, a), t.memoizedState = a.state !== null && a.state !== void 0 ? a.state : null, a.updater = Sc, t.stateNode = a, a._reactInternals = t, a = t.stateNode, a.props = r, a.state = t.memoizedState, a.refs = {}, go(t), o = n.contextType, a.context = typeof o == "object" && o ? Ea(o) : ji, a.state = t.memoizedState, o = n.getDerivedStateFromProps, typeof o == "function" && (xc(t, n, o, r), a.state = t.memoizedState), typeof n.getDerivedStateFromProps == "function" || typeof a.getSnapshotBeforeUpdate == "function" || typeof a.UNSAFE_componentWillMount != "function" && typeof a.componentWillMount != "function" || (o = a.state, typeof a.componentWillMount == "function" && a.componentWillMount(), typeof a.UNSAFE_componentWillMount == "function" && a.UNSAFE_componentWillMount(), o !== a.state && Sc.enqueueReplaceState(a, a.state, null), wo(t, r, a, i), Co(), a.state = t.memoizedState), typeof a.componentDidMount == "function" && (t.flags |= 4194308), r = !0;
		} else if (e === null) {
			a = t.stateNode;
			var s = t.memoizedProps, c = Tc(n, s);
			a.props = c;
			var l = a.context, u = n.contextType;
			o = ji, typeof u == "object" && u && (o = Ea(u));
			var d = n.getDerivedStateFromProps;
			u = typeof d == "function" || typeof a.getSnapshotBeforeUpdate == "function", s = t.pendingProps !== s, u || typeof a.UNSAFE_componentWillReceiveProps != "function" && typeof a.componentWillReceiveProps != "function" || (s || l !== o) && wc(t, a, r, o), ho = !1;
			var f = t.memoizedState;
			a.state = f, wo(t, r, a, i), Co(), l = t.memoizedState, s || f !== l || ho ? (typeof d == "function" && (xc(t, n, d, r), l = t.memoizedState), (c = ho || Cc(t, n, c, r, f, l, o)) ? (u || typeof a.UNSAFE_componentWillMount != "function" && typeof a.componentWillMount != "function" || (typeof a.componentWillMount == "function" && a.componentWillMount(), typeof a.UNSAFE_componentWillMount == "function" && a.UNSAFE_componentWillMount()), typeof a.componentDidMount == "function" && (t.flags |= 4194308)) : (typeof a.componentDidMount == "function" && (t.flags |= 4194308), t.memoizedProps = r, t.memoizedState = l), a.props = r, a.state = l, a.context = o, r = c) : (typeof a.componentDidMount == "function" && (t.flags |= 4194308), r = !1);
		} else {
			a = t.stateNode, _o(e, t), o = t.memoizedProps, u = Tc(n, o), a.props = u, d = t.pendingProps, f = a.context, l = n.contextType, c = ji, typeof l == "object" && l && (c = Ea(l)), s = n.getDerivedStateFromProps, (l = typeof s == "function" || typeof a.getSnapshotBeforeUpdate == "function") || typeof a.UNSAFE_componentWillReceiveProps != "function" && typeof a.componentWillReceiveProps != "function" || (o !== d || f !== c) && wc(t, a, r, c), ho = !1, f = t.memoizedState, a.state = f, wo(t, r, a, i), Co();
			var p = t.memoizedState;
			o !== d || f !== p || ho || e !== null && e.dependencies !== null && wa(e.dependencies) ? (typeof s == "function" && (xc(t, n, s, r), p = t.memoizedState), (u = ho || Cc(t, n, u, r, f, p, c) || e !== null && e.dependencies !== null && wa(e.dependencies)) ? (l || typeof a.UNSAFE_componentWillUpdate != "function" && typeof a.componentWillUpdate != "function" || (typeof a.componentWillUpdate == "function" && a.componentWillUpdate(r, p, c), typeof a.UNSAFE_componentWillUpdate == "function" && a.UNSAFE_componentWillUpdate(r, p, c)), typeof a.componentDidUpdate == "function" && (t.flags |= 4), typeof a.getSnapshotBeforeUpdate == "function" && (t.flags |= 1024)) : (typeof a.componentDidUpdate != "function" || o === e.memoizedProps && f === e.memoizedState || (t.flags |= 4), typeof a.getSnapshotBeforeUpdate != "function" || o === e.memoizedProps && f === e.memoizedState || (t.flags |= 1024), t.memoizedProps = r, t.memoizedState = p), a.props = r, a.state = p, a.context = c, r = u) : (typeof a.componentDidUpdate != "function" || o === e.memoizedProps && f === e.memoizedState || (t.flags |= 4), typeof a.getSnapshotBeforeUpdate != "function" || o === e.memoizedProps && f === e.memoizedState || (t.flags |= 1024), r = !1);
		}
		return a = r, qc(e, t), r = !!(t.flags & 128), a || r ? (a = t.stateNode, n = r && typeof n.getDerivedStateFromError != "function" ? null : a.render(), t.flags |= 1, e !== null && r ? (t.child = po(t, e.child, null, i), t.child = po(t, null, n, i)) : Lc(e, t, n, i), t.memoizedState = a.state, e = t.child) : e = fl(e, t, i), e;
	}
	function Zc(e, t, n, r) {
		return pa(), t.flags |= 256, Lc(e, t, n, r), t.child;
	}
	var Qc = {
		dehydrated: null,
		treeContext: null,
		retryLane: 0,
		hydrationErrors: null
	};
	function $c(e) {
		return {
			baseLanes: e,
			cachePool: Ya()
		};
	}
	function el(e, t, n) {
		return e = e === null ? 0 : e.childLanes & ~n, t && (e |= pd), e;
	}
	function tl(e, t, n) {
		var r = t.pendingProps, i = !1, a = !!(t.flags & 128), o;
		if ((o = a) || (o = e !== null && e.memoizedState === null ? !1 : !!(zo.current & 2)), o && (i = !0, t.flags &= -129), o = !!(t.flags & 32), t.flags &= -33, e === null) {
			if (z) {
				if (i ? Po(t) : Lo(), (e = aa) ? (e = dm(e, sa), e = e !== null && e.data !== "&" ? e : null, e !== null && (t.memoizedState = {
					dehydrated: e,
					treeContext: Xi === null ? null : {
						id: Zi,
						overflow: Qi
					},
					retryLane: 536870912,
					hydrationErrors: null
				}, n = Bi(e), n.return = t, t.child = n, ia = t, aa = null)) : e = null, e === null) throw la(t);
				return t.lanes = pm(e) ? 32 : 536870912, null;
			}
			return a = r.children, r = r.fallback, i ? (Lo(), i = t.mode, a = rl({
				mode: "hidden",
				children: a
			}, i), r = Ri(r, i, n, null), a.return = t, r.return = t, a.sibling = r, t.child = a, r = t.child, r.memoizedState = $c(n), r.childLanes = el(e, o, n), t.memoizedState = Qc, Hc(null, r)) : (Po(t), nl(t, a));
		}
		var s = e.memoizedState;
		if (s !== null) {
			var c = s.dehydrated;
			if (c !== null) return al(e, t, a, o, r, c, s, n);
		}
		return i ? (Lo(), i = r.fallback, a = t.mode, s = e.child, c = s.sibling, r = Fi(s, {
			mode: "hidden",
			children: r.children
		}), r.subtreeFlags = s.subtreeFlags & 0x47f00000, c === null ? (i = Ri(i, a, n, null), i.flags |= 2) : i = Fi(c, i), i.return = t, r.return = t, r.sibling = i, t.child = r, Hc(null, r), r = t.child, i = e.child.memoizedState, i === null ? i = $c(n) : (a = i.cachePool, a === null ? a = Ya() : (s = Ma._currentValue, a = a.parent === s ? a : {
			parent: s,
			pool: s
		}), i = {
			baseLanes: i.baseLanes | n,
			cachePool: a
		}), r.memoizedState = i, r.childLanes = el(e, o, n), t.memoizedState = Qc, Hc(e.child, r)) : (Po(t), n = e.child, e = n.sibling, n = Fi(n, {
			mode: "visible",
			children: r.children
		}), n.return = t, n.sibling = null, e !== null && (o = t.deletions, o === null ? (t.deletions = [e], t.flags |= 16) : o.push(e)), t.child = n, t.memoizedState = null, n);
	}
	function nl(e, t) {
		return t = rl({
			mode: "visible",
			children: t
		}, e.mode), t.return = e, e.child = t;
	}
	function rl(e, t) {
		return e = Ni(22, e, null, t), e.lanes = 0, e;
	}
	function il(e, t, n) {
		return po(t, e.child, null, n), e = nl(t, t.pendingProps.children), e.flags |= 2, t.memoizedState = null, e;
	}
	function al(e, t, n, r, a, o, s, c) {
		if (n) return t.flags & 256 ? (Po(t), t.flags &= -257, il(e, t, c)) : t.memoizedState === null ? (Lo(), o = a.fallback, s = t.mode, a = rl({
			mode: "visible",
			children: a.children
		}, s), o = Ri(o, s, c, null), o.flags |= 2, a.return = t, o.return = t, a.sibling = o, t.child = a, po(t, e.child, null, c), a = t.child, a.memoizedState = $c(c), a.childLanes = el(e, r, c), t.memoizedState = Qc, Hc(null, a)) : (Lo(), t.child = e.child, t.flags |= 128, null);
		if (Po(t), pm(o)) {
			if (r = o.nextSibling && o.nextSibling.dataset) var l = r.dgst;
			return r = l, r !== "" && (a = Error(i(419)), a.stack = "", a.digest = r, ha({
				value: a,
				source: null,
				stack: null
			})), il(e, t, c);
		}
		if (Ic || Ca(e, t, c, !1), r = (c & e.childLanes) !== 0, Ic || r) {
			if (Do.current !== null) return il(e, t, c);
			if (r = U, r !== null && (a = bt(r, c), a !== 0 && a !== s.retryLane)) throw s.retryLane = a, Oi(e, a), Rd(r, e, a), Fc;
			return fm(o) || Xd(), il(e, t, c);
		}
		return fm(o) ? (t.flags |= 192, t.child = e.child, null) : (e = s.treeContext, aa = hm(o.nextSibling), ia = t, z = !0, oa = null, sa = !1, e !== null && ra(t, e), t = nl(t, a.children), t.flags |= 0x8001000, t);
	}
	function ol(e, t, n) {
		e.lanes |= t;
		var r = e.alternate;
		r !== null && (r.lanes |= t), xa(e.return, t, n);
	}
	function sl(e) {
		for (var t = null; e !== null;) {
			var n = e.alternate;
			n !== null && Ho(n) === null && (t = e), e = e.sibling;
		}
		return t;
	}
	function cl(e, t, n, r, i, a) {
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
	function ll(e) {
		var t = e.child;
		for (e.child = null; t !== null;) {
			var n = t.sibling;
			t.sibling = e.child, e.child = t, t = n;
		}
	}
	function ul(e, t, n) {
		var r = t.pendingProps, i = r.revealOrder, a = r.tail;
		r = r.children;
		var o = zo.current;
		if (t.flags & 128) return Bo(t, o), null;
		var s = !!(o & 2);
		if (s ? (o = o & 1 | 2, t.flags |= 128) : o &= 1, Bo(t, o), i === "backwards" && e !== null ? (ll(e), Lc(e, t, r, n), ll(e)) : Lc(e, t, r, n), r = z ? qi : 0, !s && e !== null && e.flags & 128) e: for (e = t.child; e !== null;) {
			if (e.tag === 13) e.memoizedState !== null && ol(e, n, t);
			else if (e.tag === 19) ol(e, n, t);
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
				n = sl(t.child), n === null ? (i = t.child, t.child = null) : (i = n.sibling, n.sibling = null, ll(t)), cl(t, !0, i, null, a, r);
				break;
			case "unstable_legacy-backwards":
				for (n = null, i = t.child, t.child = null; i !== null;) {
					if (e = i.alternate, e !== null && Ho(e) === null) {
						t.child = i;
						break;
					}
					e = i.sibling, i.sibling = n, n = i, i = e;
				}
				cl(t, !0, n, null, a, r);
				break;
			case "together":
				cl(t, !1, null, null, void 0, r);
				break;
			case "independent":
				t.memoizedState = null;
				break;
			default: n = sl(t.child), n === null ? (i = t.child, t.child = null) : (i = n.sibling, n.sibling = null), cl(t, !1, i, n, a, r);
		}
		return t.child;
	}
	function dl(e, t, n) {
		var r = t.pendingProps;
		return ya(t, t.type, r.value), Lc(e, t, r.children, n), t.child;
	}
	function fl(e, t, n) {
		if (e !== null && (t.dependencies = e.dependencies), ud |= t.lanes, (n & t.childLanes) === 0) {
			if (e !== null) {
				if (Ca(e, t, n, !1), (n & t.childLanes) === 0) return null;
			} else return null;
		}
		if (e !== null && t.child !== e.child) throw Error(i(153));
		if (t.child !== null) {
			for (e = t.child, n = Fi(e, e.pendingProps), t.child = n, n.return = t; e.sibling !== null;) e = e.sibling, n = n.sibling = Fi(e, e.pendingProps), n.return = t;
			n.sibling = null;
		}
		return t.child;
	}
	function pl(e, t) {
		return (e.lanes & t) !== 0 || (e = e.dependencies, !!(e !== null && wa(e)));
	}
	function ml(e, t, n) {
		switch (t.tag) {
			case 3:
				Oe(t, t.stateNode.containerInfo), ya(t, Ma, e.memoizedState.cache), pa();
				break;
			case 27:
			case 5:
				Ae(t);
				break;
			case 4:
				Oe(t, t.stateNode.containerInfo);
				break;
			case 10:
				ya(t, t.type, t.memoizedProps.value);
				break;
			case 31:
				if (t.memoizedState !== null) return t.flags |= 128, Fo(t), null;
				break;
			case 13:
				var r = t.memoizedState;
				if (r !== null) {
					if (r.dehydrated !== null) return Po(t), t.flags |= 128, null;
					r = Ca(e, t, n, !1);
					var i = t.child.childLanes;
					return r || (n & i) !== 0 ? tl(e, t, n) : (Po(t), e = fl(e, t, n), e === null ? null : e.sibling);
				}
				Po(t);
				break;
			case 19:
				if (t.flags & 128) return ul(e, t, n);
				if (i = !!(e.flags & 128), r = (n & t.childLanes) !== 0, r || (Ca(e, t, n, !1), r = (n & t.childLanes) !== 0), i) {
					if (r) return ul(e, t, n);
					t.flags |= 128;
				}
				if (i = t.memoizedState, i !== null && (i.rendering = null, i.tail = null, i.lastEffect = null), Bo(t, zo.current), r) break;
				return null;
			case 22: return t.lanes = 0, Vc(e, t, n, t.pendingProps);
			case 24: ya(t, Ma, e.memoizedState.cache);
		}
		return fl(e, t, n);
	}
	function hl(e, t, n) {
		if (e !== null) {
			if (e.memoizedProps !== t.pendingProps) Ic = !0;
			else {
				if (!pl(e, n) && !(t.flags & 128)) return Ic = !1, ml(e, t, n);
				Ic = !!(e.flags & 131072);
			}
		} else Ic = !1, z && t.flags & 1048576 && ea(t, qi, t.index);
		switch (t.lanes = 0, t.tag) {
			case 16:
				e: {
					var r = t.pendingProps;
					if (e = no(t.elementType), t.type = e, typeof e == "function") Pi(e) ? (r = Tc(e, r), t.tag = 1, t = Xc(null, t, e, r, n)) : (t.tag = 0, t = Jc(null, t, e, r, n));
					else {
						if (e != null) {
							var a = e.$$typeof;
							if (a === A) {
								t.tag = 11, t = Rc(null, t, e, r, n);
								break e;
							}
							if (a === ce) {
								t.tag = 14, t = zc(null, t, e, r, n);
								break e;
							}
							if (a === k) {
								t.tag = 10, t.type = e, t = dl(null, t, n);
								break e;
							}
						}
						throw t = ge(e) || e, Error(i(306, t, ""));
					}
				}
				return t;
			case 0: return Jc(e, t, t.type, t.pendingProps, n);
			case 1: return r = t.type, a = Tc(r, t.pendingProps), Xc(e, t, r, a, n);
			case 3:
				e: {
					if (Oe(t, t.stateNode.containerInfo), e === null) throw Error(i(387));
					r = t.pendingProps;
					var o = t.memoizedState;
					a = o.element, _o(e, t), wo(t, r, null, n);
					var s = t.memoizedState;
					if (r = s.cache, ya(t, Ma, r), r !== o.cache && Sa(t, [Ma], n, !0), Co(), r = s.element, o.isDehydrated) {
						if (o = {
							element: r,
							isDehydrated: !1,
							cache: s.cache
						}, t.updateQueue.baseState = o, t.memoizedState = o, t.flags & 256) {
							t = Zc(e, t, r, n);
							break e;
						}
						if (r !== a) {
							a = Ui(Error(i(424)), t), ha(a), t = Zc(e, t, r, n);
							break e;
						}
						for (e = t.stateNode.containerInfo, e = e.nodeType === 9 ? e.body : e.nodeName === "HTML" ? e.ownerDocument.body : e, aa = hm(e.firstChild), ia = t, z = !0, oa = null, sa = !0, n = mo(t, null, r, n), t.child = n; n;) n.flags = n.flags & -3 | 0x8001000, n = n.sibling;
					} else {
						if (pa(), r === a) {
							t = fl(e, t, n);
							break e;
						}
						Lc(e, t, r, n);
					}
					t = t.child;
				}
				return t;
			case 26: return qc(e, t), e === null ? (n = zm(t.type, null, t.pendingProps, null)) ? t.memoizedState = n : z || (t.stateNode = vp(t.type, t.pendingProps, Ee.current, t)) : t.memoizedState = zm(t.type, e.memoizedProps, t.pendingProps, e.memoizedState), null;
			case 27: return Ae(t), e === null && z && (r = t.stateNode = xm(t.type, t.pendingProps, Ee.current), ia = t, sa = !0, a = aa, Op(t.type) ? (gm = a, aa = hm(r.firstChild)) : aa = a), Lc(e, t, t.pendingProps.children, n), qc(e, t), e === null && (t.flags |= 4194304), t.child;
			case 5: return e === null && z && ((a = r = aa) && (r = lm(r, t.type, t.pendingProps, sa), r === null ? a = !1 : (t.stateNode = r, ia = t, aa = hm(r.firstChild), sa = !1, a = !0)), a || la(t)), Ae(t), a = t.type, o = t.pendingProps, s = e === null ? null : e.memoizedProps, r = o.children, yp(a, o) ? r = null : s !== null && yp(a, s) && (t.flags |= 32), t.memoizedState !== null && (a = ts(e, t, is, null, null, n), ph._currentValue = a), qc(e, t), Lc(e, t, r, n), t.child;
			case 6: return e === null && z && ((e = n = aa) && (n = um(n, t.pendingProps, sa), n === null ? e = !1 : (t.stateNode = n, ia = t, aa = null, e = !0)), e || la(t)), null;
			case 13: return tl(e, t, n);
			case 4: return Oe(t, t.stateNode.containerInfo), r = t.pendingProps, e === null ? t.child = po(t, null, r, n) : Lc(e, t, r, n), t.child;
			case 11: return Rc(e, t, t.type, t.pendingProps, n);
			case 7: return r = t.pendingProps, qc(e, t), Lc(e, t, r, n), t.child;
			case 8:
			case 12: return Lc(e, t, t.pendingProps.children, n), t.child;
			case 10: return dl(e, t, n);
			case 9: return a = t.type._context, r = t.pendingProps.children, Ta(t), a = Ea(a), r = r(a), t.flags |= 1, Lc(e, t, r, n), t.child;
			case 14: return zc(e, t, t.type, t.pendingProps, n);
			case 15: return Bc(e, t, t.type, t.pendingProps, n);
			case 19: return ul(e, t, n);
			case 31: return Kc(e, t, n);
			case 22: return Vc(e, t, n, t.pendingProps);
			case 24: return Ta(t), r = Ea(Ma), e === null ? (a = qa(), a === null && (a = U, o = Na(), a.pooledCache = o, o.refCount++, o !== null && (a.pooledCacheLanes |= n), a = o), t.memoizedState = {
				parent: r,
				cache: a
			}, go(t), ya(t, Ma, a)) : ((e.lanes & n) !== 0 && (_o(e, t), wo(t, null, null, n), Co()), a = e.memoizedState, o = t.memoizedState, a.parent === r ? (r = o.cache, ya(t, Ma, r), r !== a.cache && Sa(t, [Ma], n, !0)) : (a = {
				parent: r,
				cache: r
			}, t.memoizedState = a, t.lanes === 0 && (t.memoizedState = t.updateQueue.baseState = a), ya(t, Ma, r))), Lc(e, t, t.pendingProps.children, n), t.child;
			case 30: return t.stateNode === null && (t.stateNode = {
				autoName: null,
				paired: null,
				clones: null,
				ref: null
			}), r = t.pendingProps, r.name != null && r.name !== "auto" ? t.flags |= e === null ? 18882560 : 18874368 : z && ta(t), e !== null && e.memoizedProps.name !== r.name ? t.flags |= 4194816 : qc(e, t), Lc(e, t, r.children, n), t.child;
			case 29: throw t.pendingProps;
		}
		throw Error(i(156, t.tag));
	}
	function gl(e) {
		e.flags |= 4;
	}
	function _l(e, t, n, r, i) {
		var a;
		if ((a = !!(e.mode & 32)) && (a = n === null ? eh(t, r) : eh(t, r) && (r.src !== n.src || r.srcSet !== n.srcSet)), a) {
			if (e.flags |= 16777216, (i & 335544128) === i) {
				if (e.stateNode.complete) e.flags |= 8192;
				else if (qd()) e.flags |= 8192;
				else throw ro = $a, Za;
			}
		} else e.flags &= -16777217;
	}
	function vl(e, t) {
		if (t.type !== "stylesheet" || t.state.loading & 4) e.flags &= -16777217;
		else if (e.flags |= 16777216, !th(t)) {
			if (qd()) e.flags |= 8192;
			else throw ro = $a, Za;
		}
	}
	function yl(e, t) {
		t !== null && (e.flags |= 4), e.flags & 16384 && (t = e.tag === 22 ? 536870912 : mt(), e.lanes |= t, md |= t);
	}
	function bl(e, t) {
		if (!z) switch (e.tailMode) {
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
	function xl(e) {
		var t = e.alternate !== null && e.alternate.child === e.child, n = 0, r = 0;
		if (t) for (var i = e.child; i !== null;) n |= i.lanes | i.childLanes, r |= i.subtreeFlags & 0x47f00000, r |= i.flags & 0x47f00000, i.return = e, i = i.sibling;
		else for (i = e.child; i !== null;) n |= i.lanes | i.childLanes, r |= i.subtreeFlags, r |= i.flags, i.return = e, i = i.sibling;
		return e.subtreeFlags |= r, e.childLanes = n, t;
	}
	function Sl(e, t, n) {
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
			case 1: return xl(t), null;
			case 3: return n = t.stateNode, r = null, e !== null && (r = e.memoizedState.cache), t.memoizedState.cache !== r && (t.flags |= 2048), ba(Ma), ke(), n.pendingContext && (n.context = n.pendingContext, n.pendingContext = null), (e === null || e.child === null) && (fa(t) ? gl(t) : e === null || e.memoizedState.isDehydrated && !(t.flags & 256) || (t.flags |= 1024, ma())), xl(t), null;
			case 26:
				var a = t.type, o = t.memoizedState;
				return e === null ? (gl(t), o === null ? (xl(t), _l(t, a, null, r, n)) : (xl(t), vl(t, o))) : o ? o === e.memoizedState ? (xl(t), t.flags &= -16777217) : (gl(t), xl(t), vl(t, o)) : (e = e.memoizedProps, e !== r && gl(t), xl(t), _l(t, a, e, r, n)), null;
			case 27:
				if (je(t), n = Ee.current, a = t.type, e !== null && t.stateNode != null) e.memoizedProps !== r && gl(t);
				else {
					if (!r) {
						if (t.stateNode === null) throw Error(i(166));
						return xl(t), t.subtreeFlags &= -33554433, null;
					}
					e = we.current, fa(t) ? ua(t, e) : (e = xm(a, r, n), t.stateNode = e, gl(t));
				}
				return xl(t), t.subtreeFlags &= -33554433, null;
			case 5:
				if (je(t), a = t.type, e !== null && t.stateNode != null) e.memoizedProps !== r && gl(t);
				else {
					if (!r) {
						if (t.stateNode === null) throw Error(i(166));
						return xl(t), t.subtreeFlags &= -33554433, null;
					}
					if (o = we.current, fa(t)) ua(t, o);
					else {
						var s = hp(Ee.current);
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
						o[Et] = t, o[Dt] = r;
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
						switch (t.stateNode = o, cp(o, a, r), a) {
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
						r && gl(t);
					}
				}
				return xl(t), t.subtreeFlags &= -33554433, _l(t, t.type, e === null ? null : e.memoizedProps, t.pendingProps, n), null;
			case 6:
				if (e && t.stateNode != null) e.memoizedProps !== r && gl(t);
				else {
					if (typeof r != "string" && t.stateNode === null) throw Error(i(166));
					if (e = Ee.current, fa(t)) {
						if (e = t.stateNode, n = t.memoizedProps, r = null, a = ia, a !== null) switch (a.tag) {
							case 27:
							case 5: r = a.memoizedProps;
						}
						e[Et] = t, e = !!(e.nodeValue === n || r !== null && !0 === r.suppressHydrationWarning || ap(e.nodeValue, n)), e || la(t, !0);
					} else e = hp(e).createTextNode(r), e[Et] = t, t.stateNode = e;
				}
				return xl(t), null;
			case 31:
				if (n = t.memoizedState, e === null || e.memoizedState !== null) {
					if (r = fa(t), n !== null) {
						if (e === null) {
							if (!r) throw Error(i(318));
							if (e = t.memoizedState, e = e === null ? null : e.dehydrated, !e) throw Error(i(557));
							e[Et] = t;
						} else pa(), !(t.flags & 128) && (t.memoizedState = null), t.flags |= 4;
						xl(t), e = !1;
					} else n = ma(), e !== null && e.memoizedState !== null && (e.memoizedState.hydrationErrors = n), e = !0;
					if (!e) return t.flags & 256 ? (Ro(t), t) : (Ro(t), null);
					if (t.flags & 128) throw Error(i(558));
				}
				return xl(t), null;
			case 13:
				if (r = t.memoizedState, e === null || e.memoizedState !== null && e.memoizedState.dehydrated !== null) {
					if (a = fa(t), r !== null && r.dehydrated !== null) {
						if (e === null) {
							if (!a) throw Error(i(318));
							if (a = t.memoizedState, a = a === null ? null : a.dehydrated, !a) throw Error(i(317));
							a[Et] = t;
						} else pa(), !(t.flags & 128) && (t.memoizedState = null), t.flags |= 4;
						xl(t), a = !1;
					} else a = ma(), e !== null && e.memoizedState !== null && (e.memoizedState.hydrationErrors = a), a = !0;
					if (!a) return t.flags & 256 ? (Ro(t), t) : (Ro(t), null);
				}
				return Ro(t), t.flags & 128 ? (t.lanes = n, t) : (n = r !== null, e = e !== null && e.memoizedState !== null, n && (r = t.child, a = null, r.alternate !== null && r.alternate.memoizedState !== null && r.alternate.memoizedState.cachePool !== null && (a = r.alternate.memoizedState.cachePool.pool), o = null, r.memoizedState !== null && r.memoizedState.cachePool !== null && (o = r.memoizedState.cachePool.pool), o !== a && (r.flags |= 2048)), n !== e && n && (t.child.flags |= 8192), yl(t, t.updateQueue), xl(t), null);
			case 4: return ke(), e === null && Yf(t.stateNode.containerInfo), t.flags |= 67108864, xl(t), null;
			case 10: return ba(t.type), xl(t), null;
			case 19:
				if (Vo(t), r = t.memoizedState, r === null) return xl(t), null;
				if (a = !!(t.flags & 128), o = r.rendering, o === null) {
					if (a) bl(r, !1);
					else {
						if (ld !== 0 || e !== null && e.flags & 128) for (e = t.child; e !== null;) {
							if (o = Ho(e), o !== null) {
								for (t.flags |= 128, bl(r, !1), e = o.updateQueue, t.updateQueue = e, yl(t, e), t.subtreeFlags = 0, e = n, n = t.child; n !== null;) Ii(n, e), n = n.sibling;
								return Bo(t, zo.current & 1 | 2), z && $i(t, r.treeForkCount), t.child;
							}
							e = e.sibling;
						}
						r.tail !== null && We() > bd && (t.flags |= 128, a = !0, bl(r, !1), t.lanes = 4194304);
					}
				} else {
					if (!a) {
						if (e = Ho(o), e !== null) {
							if (t.flags |= 128, a = !0, e = e.updateQueue, t.updateQueue = e, yl(t, e), bl(r, !0), r.tail === null && r.tailMode !== "collapsed" && r.tailMode !== "visible" && !o.alternate && !z) return xl(t), null;
						} else 2 * We() - r.renderingStartTime > bd && n !== 536870912 && (t.flags |= 128, a = !0, bl(r, !1), t.lanes = 4194304);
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
					return r.rendering = e, r.tail = e.sibling, r.renderingStartTime = We(), e.sibling = null, o = zo.current, o = a ? o & 1 | 2 : o & 1, r.tailMode === "visible" || r.tailMode === "collapsed" || !n || z ? Bo(t, o) : (n = o, Ce(Mo, t), Ce(zo, n), No === null && (No = t)), z && $i(t, r.treeForkCount), e;
				}
				return xl(t), null;
			case 22:
			case 23: return Ro(t), jo(), r = t.memoizedState !== null, e === null ? r && (t.flags |= 8192) : e.memoizedState !== null !== r && (t.flags |= 8192), r ? n & 536870912 && !(t.flags & 128) && (xl(t), t.subtreeFlags & 6 && (t.flags |= 8192)) : xl(t), n = t.updateQueue, n !== null && yl(t, n.retryQueue), n = null, e !== null && e.memoizedState !== null && e.memoizedState.cachePool !== null && (n = e.memoizedState.cachePool.pool), r = null, t.memoizedState !== null && t.memoizedState.cachePool !== null && (r = t.memoizedState.cachePool.pool), r !== n && (t.flags |= 2048), e !== null && Se(Ka), null;
			case 24: return n = null, e !== null && (n = e.memoizedState.cache), t.memoizedState.cache !== n && (t.flags |= 2048), ba(Ma), xl(t), null;
			case 25: return null;
			case 30: return t.flags |= 33554432, xl(t), null;
		}
		throw Error(i(156, t.tag));
	}
	function Cl(e, t) {
		switch (na(t), t.tag) {
			case 1: return e = t.flags, e & 65536 ? (t.flags = e & -65537 | 128, t) : null;
			case 3: return ba(Ma), ke(), e = t.flags, e & 65536 && !(e & 128) ? (t.flags = e & -65537 | 128, t) : null;
			case 26:
			case 27:
			case 5: return je(t), null;
			case 31:
				if (t.memoizedState !== null) {
					if (Ro(t), t.alternate === null) throw Error(i(340));
					pa();
				}
				return e = t.flags, e & 65536 ? (t.flags = e & -65537 | 128, t) : null;
			case 13:
				if (Ro(t), e = t.memoizedState, e !== null && e.dehydrated !== null) {
					if (t.alternate === null) throw Error(i(340));
					pa();
				}
				return e = t.flags, e & 65536 ? (t.flags = e & -65537 | 128, t) : null;
			case 19: return Vo(t), e = t.flags, e & 65536 ? (t.flags = e & -65537 | 128, e = t.memoizedState, e !== null && (e.rendering = null, e.tail = null), t.flags |= 4, t) : null;
			case 4: return ke(), null;
			case 10: return ba(t.type), null;
			case 22:
			case 23: return Ro(t), jo(), e !== null && Se(Ka), e = t.flags, e & 65536 ? (t.flags = e & -65537 | 128, t) : null;
			case 24: return ba(Ma), null;
			default: return null;
		}
	}
	function wl(e, t) {
		switch (na(t), t.tag) {
			case 3:
				ba(Ma), ke();
				break;
			case 26:
			case 27:
			case 5:
				je(t);
				break;
			case 4:
				ke();
				break;
			case 31:
				t.memoizedState !== null && Ro(t);
				break;
			case 13:
				Ro(t);
				break;
			case 19:
				Vo(t);
				break;
			case 10:
				ba(t.type);
				break;
			case 22:
			case 23:
				Ro(t), jo(), e !== null && Se(Ka);
				break;
			case 24: ba(Ma);
		}
	}
	function Tl(e, t) {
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
			vf(t, t.return, e);
		}
	}
	function El(e, t, n) {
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
								vf(i, c, e);
							}
						}
					}
					r = r.next;
				} while (r !== a);
			}
		} catch (e) {
			vf(t, t.return, e);
		}
	}
	function Dl(e) {
		var t = e.updateQueue;
		if (t !== null) {
			var n = e.stateNode;
			try {
				Eo(t, n);
			} catch (t) {
				vf(e, e.return, t);
			}
		}
	}
	function Ol(e, t, n) {
		n.props = Tc(e.type, e.memoizedProps), n.state = e.memoizedState;
		try {
			n.componentWillUnmount();
		} catch (n) {
			vf(e, t, n);
		}
	}
	function kl(e, t) {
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
						(i.ref === null || i.ref.name !== a) && (i.ref = Bp(a)), r = i.ref;
						break;
					case 7:
						if (e.stateNode === null) {
							var o = new Vp(e);
							p(e.child, !1, im, o, void 0, void 0), e.stateNode = o;
						}
						r = e.stateNode;
						break;
					default: r = e.stateNode;
				}
				typeof n == "function" ? e.refCleanup = n(r) : n.current = r;
			}
		} catch (n) {
			vf(e, t, n);
		}
	}
	function Al(e, t) {
		var n = e.ref, r = e.refCleanup;
		if (n !== null) {
			if (typeof r == "function") try {
				r();
			} catch (n) {
				vf(e, t, n);
			} finally {
				e.refCleanup = null, e = e.alternate, e != null && (e.refCleanup = null);
			}
			else if (typeof n == "function") try {
				n(null);
			} catch (n) {
				vf(e, t, n);
			}
			else n.current = null;
		}
	}
	function jl(e, t) {
		if ((e.tag === 5 || e.tag === 27 || e.tag === 6) && e.alternate === null && t !== null) for (var n = 0; n < t.length; n++) om(e.stateNode, t[n]);
	}
	function Ml(e) {
		for (var t = e.return; t !== null && (Fl(t) && om(e.stateNode, t.stateNode), !Pl(t));) t = t.return;
	}
	function Nl(e) {
		for (var t = e.return; t !== null && (Fl(t) && sm(e.stateNode, t.stateNode), !Pl(t));) t = t.return;
	}
	function Pl(e) {
		return e.tag === 5 || e.tag === 3 || e.tag === 27;
	}
	function Fl(e) {
		return e && e.tag === 7 && e.stateNode !== null;
	}
	function Il(e) {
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
			vf(e, e.return, t);
		}
	}
	function Ll(e, t, n) {
		try {
			var r = e.stateNode;
			up(r, e.type, n, t), r[Dt] = t;
		} catch (t) {
			vf(e, e.return, t);
		}
	}
	function Rl(e) {
		return e.tag === 5 || e.tag === 3 || e.tag === 26 || e.tag === 27 && Op(e.type) || e.tag === 4;
	}
	function zl(e) {
		e: for (;;) {
			for (; e.sibling === null;) {
				if (e.return === null || Rl(e.return)) return null;
				e = e.return;
			}
			for (e.sibling.return = e.return, e = e.sibling; e.tag !== 5 && e.tag !== 6 && e.tag !== 18;) {
				if (e.tag === 27 && Op(e.type) || e.flags & 2 || e.child === null || e.tag === 4) continue e;
				e.child.return = e, e = e.child;
			}
			if (!(e.flags & 2)) return e.stateNode;
		}
	}
	function Bl(e, t, n, r) {
		var i = e.tag;
		if (i === 5 || i === 6) i = e.stateNode, t ? (n.nodeType === 9 ? n.body : n.nodeName === "HTML" ? n.ownerDocument.body : n).insertBefore(i, t) : (t = n.nodeType === 9 ? n.body : n.nodeName === "HTML" ? n.ownerDocument.body : n, t.appendChild(i), n = n._reactRootContainer, n != null || t.onclick !== null || (t.onclick = xn)), jl(e, r), F = !0;
		else if (i !== 4 && (i === 27 && (jl(e, r), r = null, Op(e.type) && (n = e.stateNode, t = null)), e = e.child, e !== null)) for (Bl(e, t, n, r), e = e.sibling; e !== null;) Bl(e, t, n, r), e = e.sibling;
	}
	function Vl(e, t, n, r) {
		var i = e.tag;
		if (i === 5 || i === 6) i = e.stateNode, t ? n.insertBefore(i, t) : n.appendChild(i), jl(e, r), F = !0;
		else if (i !== 4 && (i === 27 && (jl(e, r), r = null, Op(e.type) && (n = e.stateNode)), e = e.child, e !== null)) for (Vl(e, t, n, r), e = e.sibling; e !== null;) Vl(e, t, n, r), e = e.sibling;
	}
	function Hl(e) {
		var t = e.stateNode, n = e.memoizedProps;
		try {
			for (var r = e.type, i = t.attributes; i.length;) t.removeAttributeNode(i[0]);
			cp(t, r, n), t[Et] = e, t[Dt] = n;
		} catch (t) {
			vf(e, e.return, t);
		}
	}
	var Ul = !1, Wl = null;
	function Gl(e) {
		(e.tag === 30 || e.subtreeFlags & 33554432) && (Ul = !0);
	}
	var Kl = null;
	function ql() {
		var e = Kl;
		return Kl = null, e;
	}
	var Jl = 0;
	function Yl(e, t, n, r, i) {
		return Jl = 0, Xl(e.child, t, n, r, i);
	}
	function Xl(e, t, n, r, i) {
		for (var a = !1; e !== null;) {
			if (e.tag === 5) {
				var o = e.stateNode;
				if (r !== null) {
					var s = Pp(o);
					r.push(s), s.view && (a = !0);
				} else a || Pp(o).view && (a = !0);
				Ul = !0, jp(o, Jl === 0 ? t : t + "_" + Jl, n), Jl++;
			} else e.tag === 22 && e.memoizedState !== null || e.tag === 30 && i || Xl(e.child, t, n, r, i) && (a = !0);
			e = e.sibling;
		}
		return a;
	}
	function Zl(e, t) {
		for (; e !== null;) e.tag === 5 ? Mp(e.stateNode, e.memoizedProps) : e.tag === 22 && e.memoizedState !== null || e.tag === 30 && t || Zl(e.child, t), e = e.sibling;
	}
	function Ql(e) {
		if (e.subtreeFlags & 18874368) for (e = e.child; e !== null;) {
			if ((e.tag !== 22 || e.memoizedState === null) && (Ql(e), e.tag === 30 && e.flags & 18874368 && e.stateNode.paired)) {
				var t = e.memoizedProps;
				if (t.name == null || t.name === "auto") throw Error(i(544));
				var n = t.name;
				t = bi(t.default, t.share), t !== "none" && (Yl(e, n, t, null, !1) || Zl(e.child, !1));
			}
			e = e.sibling;
		}
	}
	function $l(e, t) {
		if (e.tag === 30) {
			var n = e.stateNode, r = e.memoizedProps, i = vi(r, n), a = bi(r.default, n.paired ? r.share : r.enter);
			a === "none" ? Ql(e) : Yl(e, i, a, null, !1) ? (Ql(e), n.paired || t || Ld(e, r.onEnter)) : Zl(e.child, !1);
		} else if (e.subtreeFlags & 33554432) for (e = e.child; e !== null;) $l(e, t), e = e.sibling;
		else Ql(e);
	}
	function eu(e) {
		if (Wl !== null && Wl.size !== 0) {
			var t = Wl;
			if (e.subtreeFlags & 18874368) for (e = e.child; e !== null;) {
				if (e.tag !== 22 || e.memoizedState === null) {
					if (e.tag === 30 && e.flags & 18874368) {
						var n = e.memoizedProps, r = n.name;
						if (r != null && r !== "auto") {
							var i = t.get(r);
							if (i !== void 0) {
								var a = bi(n.default, n.share);
								if (a !== "none" && (Yl(e, r, a, null, !1) ? (a = e.stateNode, i.paired = a, a.paired = i, Ld(e, n.onShare)) : Zl(e.child, !1)), t.delete(r), t.size === 0) break;
							}
						}
					}
					eu(e);
				}
				e = e.sibling;
			}
		}
	}
	function tu(e) {
		if (e.tag === 30) {
			var t = e.memoizedProps, n = vi(t, e.stateNode), r = Wl === null ? void 0 : Wl.get(n), i = bi(t.default, r === void 0 ? t.exit : t.share);
			i !== "none" && (Yl(e, n, i, null, !1) ? r === void 0 ? Ld(e, t.onExit) : (i = e.stateNode, r.paired = i, i.paired = r, Wl.delete(n), Ld(e, t.onShare)) : Zl(e.child, !1)), Wl !== null && eu(e);
		} else if (e.subtreeFlags & 33554432) for (e = e.child; e !== null;) tu(e), e = e.sibling;
		else Wl !== null && eu(e);
	}
	function nu(e) {
		for (e = e.child; e !== null;) {
			if (e.tag === 30) {
				var t = e.memoizedProps, n = vi(t, e.stateNode);
				t = bi(t.default, t.update), e.flags &= -5, t !== "none" && Yl(e, n, t, e.memoizedState = [], !1);
			} else e.subtreeFlags & 33554432 && nu(e);
			e = e.sibling;
		}
	}
	function ru(e) {
		if (e.subtreeFlags & 18874368) for (e = e.child; e !== null;) {
			if (e.tag !== 22 || e.memoizedState === null) {
				if (e.tag === 30 && e.flags & 18874368) {
					var t = e.stateNode;
					t.paired !== null && (t.paired = null, Zl(e.child, !1));
				}
				ru(e);
			}
			e = e.sibling;
		}
	}
	function iu(e) {
		if (e.tag === 30) e.stateNode.paired = null, Zl(e.child, !1), ru(e);
		else if (e.subtreeFlags & 33554432) for (e = e.child; e !== null;) iu(e), e = e.sibling;
		else ru(e);
	}
	function au(e) {
		for (e = e.child; e !== null;) e.tag === 30 ? Zl(e.child, !1) : e.subtreeFlags & 33554432 && au(e), e = e.sibling;
	}
	function ou(e, t, n, r, i, a, o) {
		for (var s = !1; t !== null;) {
			if (t.tag === 5) {
				var c = t.stateNode;
				if (a !== null && Jl < a.length) {
					var l = a[Jl], u = Pp(c);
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
				e.flags & 4 && jp(c, Jl === 0 ? n : n + "_" + Jl, i), s && e.flags & 4 || (Kl === null && (Kl = []), Kl.push(c, Jl === 0 ? r : r + "_" + Jl, t.memoizedProps)), Jl++;
			} else (t.tag !== 22 || t.memoizedState === null) && (t.tag === 30 && o ? e.flags |= t.flags & 32 : ou(e, t.child, n, r, i, a, o) && (s = !0));
			t = t.sibling;
		}
		return s;
	}
	function su(e, t) {
		for (e = e.child; e !== null;) {
			if (e.tag === 30) {
				var n = e.memoizedProps, r = e.stateNode, i = vi(n, r), a = bi(n.default, n.update);
				if (t) {
					r = r.clones;
					var o = r === null ? null : r.map(Fp);
				} else o = e.memoizedState, e.memoizedState = null;
				r = e;
				var s = e.child;
				Jl = 0, i = ou(r, s, i, i, a, o, !1), e.flags & 4 && i && (t || Ld(e, n.onUpdate));
			} else e.subtreeFlags & 33554432 && su(e, t);
			e = e.sibling;
		}
	}
	var cu = !1, V = !1, lu = !1, uu = !1, du = typeof WeakSet == "function" ? WeakSet : Set, fu = null, pu = !1, mu = !1, hu = !1, gu = !1;
	function _u(e, t, n) {
		if (e = e.containerInfo, pp = Sh, e = Yr(e), Xr(e)) {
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
		for (mp = {
			focusedElem: e,
			selectionRange: r
		}, Sh = !1, n = (n & 335544064) === n, fu = t, t = n ? 9270 : 1024; fu !== null;) {
			if (e = fu, n && (r = e.deletions, r !== null)) for (a = 0; a < r.length; a++) n && tu(r[a]);
			if (e.alternate === null && e.flags & 2) n && Gl(e), vu(n);
			else {
				if (e.tag === 22) {
					if (r = e.alternate, e.memoizedState !== null) {
						r !== null && r.memoizedState === null && n && tu(r), vu(n);
						continue;
					}
					if (r !== null && r.memoizedState !== null) {
						n && Gl(e), vu(n);
						continue;
					}
				}
				r = e.child, (e.subtreeFlags & t) !== 0 && r !== null ? (r.return = e, fu = r) : (n && nu(e), vu(n));
			}
		}
		Wl = null;
	}
	function vu(e) {
		for (; fu !== null;) {
			var t = fu, n = e, r = t.alternate, a = t.flags;
			switch (t.tag) {
				case 0:
				case 11:
				case 15: break;
				case 1:
					if (a & 1024 && r !== null) {
						n = void 0, a = r.memoizedProps, r = r.memoizedState;
						var o = t.stateNode;
						try {
							var s = Tc(t.type, a);
							n = o.getSnapshotBeforeUpdate(s, r), o.__reactInternalSnapshotBeforeUpdate = n;
						} catch (e) {
							vf(t, t.return, e);
						}
					}
					break;
				case 3:
					if (a & 1024) {
						if (r = t.stateNode.containerInfo, n = r.nodeType, n === 9) cm(r);
						else if (n === 1) switch (r.nodeName) {
							case "HEAD":
							case "HTML":
							case "BODY":
								cm(r);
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
					n && r !== null && (n = vi(r.memoizedProps, r.stateNode), a = t.memoizedProps, a = bi(a.default, a.update), a !== "none" && Yl(r, n, a, r.memoizedState = [], !0));
					break;
				default: if (a & 1024) throw Error(i(163));
			}
			if (r = t.sibling, r !== null) {
				r.return = t.return, fu = r;
				break;
			}
			fu = t.return;
		}
	}
	function yu(e, t, n) {
		var r = n.flags;
		switch (n.tag) {
			case 0:
			case 11:
			case 15:
				zu(e, n), r & 4 && Tl(5, n);
				break;
			case 1:
				if (zu(e, n), r & 4) {
					if (e = n.stateNode, t === null) try {
						e.componentDidMount();
					} catch (e) {
						vf(n, n.return, e);
					}
					else {
						var i = Tc(n.type, t.memoizedProps);
						t = t.memoizedState;
						try {
							e.componentDidUpdate(i, t, e.__reactInternalSnapshotBeforeUpdate);
						} catch (e) {
							vf(n, n.return, e);
						}
					}
				}
				r & 64 && Dl(n), r & 512 && kl(n, n.return);
				break;
			case 3:
				if (zu(e, n), r & 64 && (e = n.updateQueue, e !== null)) {
					if (t = null, n.child !== null) switch (n.child.tag) {
						case 27:
						case 5:
						case 1: t = n.child.stateNode;
					}
					try {
						Eo(e, t);
					} catch (e) {
						vf(n, n.return, e);
					}
				}
				break;
			case 27: t === null && r & 4 && Hl(n);
			case 26:
			case 5:
				zu(e, n), t === null && r & 4 && Il(n), r & 512 && kl(n, n.return);
				break;
			case 12:
				zu(e, n);
				break;
			case 31:
				zu(e, n), r & 4 && Ou(e, n);
				break;
			case 13:
				zu(e, n), r & 4 && ku(e, n), r & 64 && (e = n.memoizedState, e !== null && (e = e.dehydrated, e !== null && (n = Sf.bind(null, n), mm(e, n))));
				break;
			case 22:
				if (r = n.memoizedState !== null || cu, !r) {
					var a = t !== null && t.memoizedState !== null || V;
					t = cu, i = V, cu = r, (V = a) && !i ? (r = 2, n.subtreeFlags & 8772 && (r |= 1), Vu(e, n, r)) : zu(e, n), cu = t, V = i;
				}
				break;
			case 30:
				zu(e, n), r & 512 && kl(n, n.return);
				break;
			case 7: r & 512 && kl(n, n.return);
			default: zu(e, n);
		}
	}
	function bu(e, t) {
		for (e = e.child; e !== null;) xu(e, t), e = e.sibling;
	}
	function xu(e, t) {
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
					vf(e, e.return, t);
				}
				Su(e, t);
				break;
			case 6:
				try {
					e.stateNode.nodeValue = t ? "" : e.memoizedProps, F = !0;
				} catch (t) {
					vf(e, e.return, t);
				}
				break;
			case 18:
				try {
					var s = e.stateNode;
					t ? Ap(s, !0) : Ap(e.stateNode, !1);
				} catch (t) {
					vf(e, e.return, t);
				}
				break;
			case 22:
			case 23:
				e.memoizedState === null && bu(e, t);
				break;
			default: bu(e, t);
		}
	}
	function Su(e, t) {
		if (e.subtreeFlags & 67108864) for (e = e.child; e !== null;) {
			e: {
				var n = e, r = t;
				switch (n.tag) {
					case 4:
						xu(n, r);
						break e;
					case 22:
						n.memoizedState === null && Su(n, r);
						break e;
					default: Su(n, r);
				}
			}
			e = e.sibling;
		}
	}
	function Cu(e) {
		var t = e.alternate;
		t !== null && (e.alternate = null, Cu(t)), e.child = null, e.deletions = null, e.sibling = null, e.tag === 5 && (t = e.stateNode, t !== null && Ft(t)), e.stateNode = null, e.return = null, e.dependencies = null, e.memoizedProps = null, e.memoizedState = null, e.pendingProps = null, e.stateNode = null, e.updateQueue = null;
	}
	var wu = null, Tu = !1;
	function Eu(e, t, n) {
		for (n = n.child; n !== null;) Du(e, t, n), n = n.sibling;
	}
	function Du(e, t, n) {
		if (et && typeof et.onCommitFiberUnmount == "function") try {
			et.onCommitFiberUnmount($e, n);
		} catch {}
		switch (n.tag) {
			case 26:
				V || Al(n, t), Eu(e, t, n), n.memoizedState ? n.memoizedState.count-- : n.stateNode && !V && (n = n.stateNode, n.parentNode.removeChild(n));
				break;
			case 27:
				V || Al(n, t), Nl(n);
				var r = wu, i = Tu;
				Op(n.type) && (wu = n.stateNode, Tu = !1), Eu(e, t, n), Sm(n.stateNode, n.type, n.memoizedProps), wu = r, Tu = i;
				break;
			case 5: V || Al(n, t), Nl(n);
			case 6:
				if (n.tag === 6 && Nl(n), r = wu, i = Tu, wu = null, Eu(e, t, n), wu = r, Tu = i, wu !== null) {
					if (Tu) try {
						(wu.nodeType === 9 ? wu.body : wu.nodeName === "HTML" ? wu.ownerDocument.body : wu).removeChild(n.stateNode), F = !0;
					} catch (e) {
						vf(n, t, e);
					}
					else try {
						wu.removeChild(n.stateNode), F = !0;
					} catch (e) {
						vf(n, t, e);
					}
				}
				break;
			case 18:
				wu !== null && (Tu ? (e = wu, kp(e.nodeType === 9 ? e.body : e.nodeName === "HTML" ? e.ownerDocument.body : e, n.stateNode), Jh(e)) : kp(wu, n.stateNode));
				break;
			case 4:
				r = wu, i = Tu, wu = n.stateNode.containerInfo, Tu = !0, Eu(e, t, n), wu = r, Tu = i;
				break;
			case 0:
			case 11:
			case 14:
			case 15:
				El(2, n, t), V || El(4, n, t), Eu(e, t, n);
				break;
			case 1:
				V || (Al(n, t), r = n.stateNode, typeof r.componentWillUnmount == "function" && Ol(n, t, r)), Eu(e, t, n);
				break;
			case 21:
				Eu(e, t, n);
				break;
			case 22:
				V = (r = V) || n.memoizedState !== null, Eu(e, t, n), V = r;
				break;
			case 30:
				Al(n, t), Eu(e, t, n);
				break;
			case 7:
				V || Al(n, t), Eu(e, t, n);
				break;
			default: Eu(e, t, n);
		}
	}
	function Ou(e, t) {
		if (t.memoizedState === null && (e = t.alternate, e !== null && (e = e.memoizedState, e !== null))) {
			e = e.dehydrated;
			try {
				Jh(e);
			} catch (e) {
				vf(t, t.return, e);
			}
		}
	}
	function ku(e, t) {
		if (t.memoizedState === null && (e = t.alternate, e !== null && (e = e.memoizedState, e !== null && (e = e.dehydrated, e !== null)))) try {
			Jh(e);
		} catch (e) {
			vf(t, t.return, e);
		}
	}
	function Au(e) {
		switch (e.tag) {
			case 31:
			case 13:
			case 19:
				var t = e.stateNode;
				return t === null && (t = e.stateNode = new du()), t;
			case 22: return e = e.stateNode, t = e._retryCache, t === null && (t = e._retryCache = new du()), t;
			default: throw Error(i(435, e.tag));
		}
	}
	function ju(e, t) {
		var n = Au(e);
		t.forEach(function(t) {
			if (!n.has(t)) {
				n.add(t);
				var r = Cf.bind(null, e, t);
				t.then(r, r);
			}
		});
	}
	function Mu(e, t, n) {
		var r = t.deletions;
		if (r !== null) for (var a = 0; a < r.length; a++) {
			var o = r[a], s = e, c = t, l = c;
			e: for (; l !== null;) {
				switch (l.tag) {
					case 27:
						if (Op(l.type)) {
							wu = l.stateNode, Tu = !1;
							break e;
						}
						break;
					case 5:
						wu = l.stateNode, Tu = !1;
						break e;
					case 3:
					case 4:
						wu = l.stateNode.containerInfo, Tu = !0;
						break e;
				}
				l = l.return;
			}
			if (wu === null) throw Error(i(160));
			Du(s, c, o), wu = null, Tu = !1, s = o.alternate, s !== null && (s.return = null), o.return = null;
		}
		if (t.subtreeFlags & 13886) for (t = t.child; t !== null;) Pu(t, e, n), t = t.sibling;
	}
	var Nu = null;
	function Pu(e, t, n) {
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
				Mu(t, e, n), Fu(e), a & 4 && (El(3, e, e.return), Tl(3, e), El(5, e, e.return));
				break;
			case 1:
				Mu(t, e, n), Fu(e), a & 512 && (V || r === null || Al(r, r.return)), a & 64 && cu && (e = e.updateQueue, e !== null && (t = e.callbacks, t !== null && (n = e.shared.hiddenCallbacks, e.shared.hiddenCallbacks = n === null ? t : n.concat(t))));
				break;
			case 26:
				if (o = Nu, Mu(t, e, n), Fu(e), a & 512 && (V || r === null || Al(r, r.return)), a & 4) {
					if (a = r === null ? null : r.memoizedState, n = e.memoizedState, r === null) {
						if (n === null) {
							if (e.stateNode === null) {
								if (cu) e.stateNode = vp(e.type, e.memoizedProps, t.containerInfo, e);
								else {
									e: {
										t = e.type, n = e.memoizedProps, a = o.ownerDocument || o;
										t: switch (t) {
											case "title":
												r = a.getElementsByTagName("title")[0], (!r || r[Nt] || r[Et] || r.namespaceURI === "http://www.w3.org/2000/svg" || r.hasAttribute("itemprop")) && (r = a.createElement(t), a.head.insertBefore(r, a.querySelector("head > title"))), cp(r, t, n), r[Et] = e, Bt(r), t = r;
												break e;
											case "link":
												if (o = Zm("link", "href", a).get(t + (n.href || ""))) {
													for (s = 0; s < o.length; s++) if (r = o[s], r.getAttribute("href") === (n.href == null || n.href === "" ? null : n.href) && r.getAttribute("rel") === (n.rel == null ? null : n.rel) && r.getAttribute("title") === (n.title == null ? null : n.title) && r.getAttribute("crossorigin") === (n.crossOrigin == null ? null : n.crossOrigin)) {
														o.splice(s, 1);
														break t;
													}
												}
												r = a.createElement(t), cp(r, t, n), a.head.appendChild(r);
												break;
											case "meta":
												if (o = Zm("meta", "content", a).get(t + (n.content || ""))) {
													for (s = 0; s < o.length; s++) if (r = o[s], r.getAttribute("content") === (n.content == null ? null : "" + n.content) && r.getAttribute("name") === (n.name == null ? null : n.name) && r.getAttribute("property") === (n.property == null ? null : n.property) && r.getAttribute("http-equiv") === (n.httpEquiv == null ? null : n.httpEquiv) && r.getAttribute("charset") === (n.charSet == null ? null : n.charSet)) {
														o.splice(s, 1);
														break t;
													}
												}
												r = a.createElement(t), cp(r, t, n), a.head.appendChild(r);
												break;
											default: throw Error(i(468, t));
										}
										r[Et] = e, Bt(r), t = r;
									}
									e.stateNode = t;
								}
							} else cu || Qm(o, e.type, e.stateNode);
						} else e.stateNode = Km(o, n, e.memoizedProps);
					} else a === n ? n === null && e.stateNode !== null && Ll(e, e.memoizedProps, r.memoizedProps) : (a === null ? (t = r.stateNode, t === null || V || t.parentNode.removeChild(t)) : a.count--, n === null ? cu || Qm(o, e.type, e.stateNode) : Km(o, n, e.memoizedProps));
				}
				break;
			case 27:
				Mu(t, e, n), Fu(e), a & 512 && (V || r === null || Al(r, r.return)), r !== null && a & 4 && Ll(e, e.memoizedProps, r.memoizedProps);
				break;
			case 5:
				if (o = lu, lu = !1, Mu(t, e, n), lu = o, Fu(e), a & 512 && (V || r === null || Al(r, r.return)), e.flags & 32) {
					t = e.stateNode;
					try {
						pn(t, ""), F = !0;
					} catch (t) {
						vf(e, e.return, t);
					}
				}
				a & 4 && e.stateNode != null && (t = e.memoizedProps, Ll(e, t, r === null ? t : r.memoizedProps)), a & 1024 && (uu = !0);
				break;
			case 6:
				if (Mu(t, e, n), Fu(e), a & 4) {
					if (e.stateNode === null) throw Error(i(162));
					t = e.memoizedProps, n = e.stateNode;
					try {
						n.nodeValue = t, F = !0;
					} catch (t) {
						vf(e, e.return, t);
					}
				}
				break;
			case 3:
				if (F = !1, Xm = null, o = Nu, Nu = Em(t.containerInfo), Mu(t, e, n), Nu = o, Fu(e), a & 4 && r !== null && r.memoizedState.isDehydrated) try {
					Jh(t.containerInfo);
				} catch (t) {
					vf(e, e.return, t);
				}
				uu && (uu = !1, Iu(e)), F = !1;
				break;
			case 4:
				a = lu, lu = cu, r = Xt(), o = Nu, Nu = Em(e.stateNode.containerInfo), Mu(t, e, n), Fu(e), Nu = o, F && mu && (hu = !0), F = r, lu = a;
				break;
			case 12:
				Mu(t, e, n), Fu(e);
				break;
			case 31:
				Mu(t, e, n), Fu(e), a & 4 && (t = e.updateQueue, t !== null && (e.updateQueue = null, ju(e, t)));
				break;
			case 13:
				Mu(t, e, n), Fu(e), e.child.flags & 8192 && e.memoizedState !== null != (r !== null && r.memoizedState !== null) && (vd = We()), a & 4 && (t = e.updateQueue, t !== null && (e.updateQueue = null, ju(e, t)));
				break;
			case 22:
				o = e.memoizedState !== null, s = r !== null && r.memoizedState !== null;
				var c = cu, l = V, u = lu;
				cu = c || o, lu = u || o, V = l || s, Mu(t, e, n), V = l, lu = u, cu = c, Fu(e), a & 8192 && (t = e.stateNode, t._visibility = o ? t._visibility & -2 : t._visibility | 1, !o || r === null || s || cu || V || (t = s || V, n = cu, r = V, cu = o || cu, V = t, Bu(e, 2), cu = n, V = r), !o && lu || bu(e, o)), a & 4 && (t = e.updateQueue, t !== null && (n = t.retryQueue, n !== null && (t.retryQueue = null, ju(e, n))));
				break;
			case 19:
				Mu(t, e, n), Fu(e), a & 4 && (t = e.updateQueue, t !== null && (e.updateQueue = null, ju(e, t)));
				break;
			case 30:
				a & 512 && (V || r === null || Al(r, r.return)), a = Xt(), o = mu, s = (n & 335544064) === n, c = e.memoizedProps, mu = s && bi(c.default, c.update) !== "none", Mu(t, e, n), Fu(e), s && r !== null && F && (e.flags |= 4), mu = o, F = a;
				break;
			case 21: break;
			case 7: a & 512 && (V || r === null || Al(r, r.return)), r && r.stateNode !== null && (r.stateNode._fragmentFiber = e);
			default: Mu(t, e, n), Fu(e);
		}
	}
	function Fu(e) {
		var t = e.flags;
		if (t & 2) {
			try {
				for (var n, r = e.return; r !== null;) {
					if (Rl(r)) {
						n = r;
						break;
					}
					r = r.return;
				}
				r = null;
				for (var a = e.return; a !== null;) {
					if (Fl(a)) {
						var o = a.stateNode;
						r === null ? r = [o] : r.push(o);
					}
					if (Pl(a)) break;
					a = a.return;
				}
				var s = r;
				if (n == null) throw Error(i(160));
				switch (n.tag) {
					case 27:
						var c = n.stateNode;
						Vl(e, zl(e), c, s);
						break;
					case 5:
						var l = n.stateNode;
						n.flags & 32 && (pn(l, ""), n.flags &= -33), Vl(e, zl(e), l, s);
						break;
					case 3:
					case 4:
						var u = n.stateNode.containerInfo;
						Bl(e, zl(e), u, s);
						break;
					default: throw Error(i(161));
				}
			} catch (t) {
				vf(e, e.return, t);
			}
			e.flags &= -3;
		}
		t & 4096 && (e.flags &= -4097);
	}
	function Iu(e) {
		if (e.subtreeFlags & 1024) for (e = e.child; e !== null;) {
			var t = e;
			Iu(t), t.tag === 5 && t.flags & 1024 && (t = t.stateNode, Sh = !0, t.reset(), Sh = !1), e = e.sibling;
		}
	}
	function Lu(e, t) {
		if (t.subtreeFlags & 9270) for (t = t.child; t !== null;) Ru(t, e), t = t.sibling;
		else su(t, !1);
	}
	function Ru(e, t) {
		var n = e.alternate;
		if (n === null) $l(e, !1);
		else switch (e.tag) {
			case 3:
				if (gu = pu = !1, ql(), Lu(t, e), !pu && !hu) {
					if (e = Kl, e !== null) for (var r = 0; r < e.length; r += 3) {
						n = e[r];
						var i = e[r + 1];
						Mp(n, e[r + 2]), n = n.ownerDocument.documentElement, n !== null && n.animate({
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
					})), gu = !0;
				}
				Kl = null;
				break;
			case 5:
				Lu(t, e);
				break;
			case 4:
				r = pu, pu = !1, Lu(t, e), pu && (hu = !0), pu = r;
				break;
			case 22:
				e.memoizedState === null && (n.memoizedState === null ? Lu(t, e) : $l(e, !1));
				break;
			case 30:
				r = pu, i = ql(), pu = !1, Lu(t, e), pu && (e.flags |= 4);
				var a = e.memoizedProps, o = e.stateNode;
				t = vi(a, o), o = vi(n.memoizedProps, o);
				var s = bi(a.default, a.update);
				s === "none" ? t = !1 : (a = n.memoizedState, n.memoizedState = null, n = e.child, Jl = 0, t = ou(e, n, t, o, s, a, !0), Jl !== (a === null ? 0 : a.length) && (e.flags |= 32)), e.flags & 4 && t ? (Ld(e, e.memoizedProps.onUpdate), Kl = i) : i !== null && (i.push.apply(i, Kl), Kl = i), pu = e.flags & 32 ? !0 : r;
				break;
			default: Lu(t, e);
		}
	}
	function zu(e, t) {
		if (t.subtreeFlags & 8772) for (t = t.child; t !== null;) yu(e, t.alternate, t), t = t.sibling;
	}
	function Bu(e, t) {
		for (e = e.child; e !== null;) {
			var n = e, r = t;
			switch (n.tag) {
				case 0:
				case 11:
				case 14:
				case 15:
					El(4, n, n.return), Bu(n, r);
					break;
				case 1:
					Al(n, n.return);
					var i = n.stateNode;
					typeof i.componentWillUnmount == "function" && Ol(n, n.return, i), Bu(n, r);
					break;
				case 27: r & 2 && Sm(n.stateNode, n.type, n.memoizedProps);
				case 5:
					Al(n, n.return), n.tag !== 5 && n.tag !== 27 || Nl(n), Bu(n, r);
					break;
				case 6:
					Nl(n);
					break;
				case 26:
					Al(n, n.return), i = n.stateNode, n.memoizedState !== null || i === null || V || i.parentNode.removeChild(i), Bu(n, r);
					break;
				case 22:
					n.memoizedState === null && Bu(n, r);
					break;
				case 30:
					Al(n, n.return), Bu(n, r);
					break;
				case 7: Al(n, n.return);
				default: Bu(n, r);
			}
			e = e.sibling;
		}
	}
	function Vu(e, t, n) {
		for (n = t.subtreeFlags & 8772 ? n : n & -2, t = t.child; t !== null;) {
			var r = t.alternate, i = e, a = t, o = a.flags, s = !!(n & 1);
			switch (a.tag) {
				case 0:
				case 11:
				case 15:
					Vu(i, a, n), Tl(4, a);
					break;
				case 1:
					if (Vu(i, a, n), r = a, i = r.stateNode, typeof i.componentDidMount == "function") try {
						i.componentDidMount();
					} catch (e) {
						vf(r, r.return, e);
					}
					if (r = a, i = r.updateQueue, i !== null) {
						var c = r.stateNode;
						try {
							var l = i.shared.hiddenCallbacks;
							if (l !== null) for (i.shared.hiddenCallbacks = null, i = 0; i < l.length; i++) To(l[i], c);
						} catch (e) {
							vf(r, r.return, e);
						}
					}
					s && o & 64 && Dl(a), kl(a, a.return);
					break;
				case 27: n & 2 && Hl(a);
				case 5:
					a.tag !== 5 && a.tag !== 27 || Ml(a), Vu(i, a, n), s && r === null && o & 4 && Il(a), kl(a, a.return);
					break;
				case 6:
					Ml(a);
					break;
				case 26:
					c = a.stateNode, a.memoizedState !== null || c === null || cu || Qm(Em(c.ownerDocument), a.type, c), Vu(i, a, n), s && r === null && o & 4 && Il(a), kl(a, a.return);
					break;
				case 12:
					Vu(i, a, n);
					break;
				case 31:
					Vu(i, a, n), s && o & 4 && Ou(i, a);
					break;
				case 13:
					Vu(i, a, n), s && o & 4 && ku(i, a);
					break;
				case 22:
					a.memoizedState === null && Vu(i, a, n), kl(a, a.return);
					break;
				case 30:
					Vu(i, a, n), kl(a, a.return);
					break;
				case 7: kl(a, a.return);
				default: Vu(i, a, n);
			}
			t = t.sibling;
		}
	}
	function Hu(e, t) {
		var n = null;
		e !== null && e.memoizedState !== null && e.memoizedState.cachePool !== null && (n = e.memoizedState.cachePool.pool), e = null, t.memoizedState !== null && t.memoizedState.cachePool !== null && (e = t.memoizedState.cachePool.pool), e !== n && (e != null && e.refCount++, n != null && Pa(n));
	}
	function Uu(e, t) {
		e = null, t.alternate !== null && (e = t.alternate.memoizedState.cache), t = t.memoizedState.cache, t !== e && (t.refCount++, e != null && Pa(e));
	}
	function Wu(e, t, n, r) {
		var i = (n & 335544064) === n;
		if (t.subtreeFlags & (i ? 10262 : 10256)) for (t = t.child; t !== null;) Gu(e, t, n, r), t = t.sibling;
		else i && au(t);
	}
	function Gu(e, t, n, r) {
		var i = (n & 335544064) === n;
		i && t.alternate === null && t.return !== null && t.return.alternate !== null && iu(t);
		var a = t.flags;
		switch (t.tag) {
			case 0:
			case 11:
			case 15:
				Wu(e, t, n, r), a & 2048 && Tl(9, t);
				break;
			case 1:
				Wu(e, t, n, r);
				break;
			case 3:
				Wu(e, t, n, r), i && gu && (e = e.containerInfo, e = e.nodeType === 9 ? e.body : e.nodeName === "HTML" ? e.ownerDocument.body : e, e.style.viewTransitionName === "root" && (e.style.viewTransitionName = ""), e = e.ownerDocument.documentElement, e !== null && e.style.viewTransitionName === "none" && (e.style.viewTransitionName = "")), a & 2048 && (a = null, t.alternate !== null && (a = t.alternate.memoizedState.cache), t = t.memoizedState.cache, t !== a && (t.refCount++, a != null && Pa(a)));
				break;
			case 12:
				if (a & 2048) {
					Wu(e, t, n, r), a = t.stateNode;
					try {
						var o = t.memoizedProps, s = o.id, c = o.onPostCommit;
						typeof c == "function" && c(s, t.alternate === null ? "mount" : "update", a.passiveEffectDuration, -0);
					} catch (e) {
						vf(t, t.return, e);
					}
				} else Wu(e, t, n, r);
				break;
			case 31:
			case 13:
				Wu(e, t, n, r);
				break;
			case 23: break;
			case 22:
				o = t.stateNode, s = t.alternate, t.memoizedState === null ? (i && s !== null && s.memoizedState !== null && iu(t), o._visibility & 2 ? Wu(e, t, n, r) : (o._visibility |= 2, Ku(e, t, n, r, !!(t.subtreeFlags & 10256) || !1))) : (i && s !== null && s.memoizedState === null && iu(s), o._visibility & 2 ? Wu(e, t, n, r) : qu(e, t)), a & 2048 && Hu(s, t);
				break;
			case 24:
				Wu(e, t, n, r), a & 2048 && Uu(t.alternate, t);
				break;
			case 30:
				i && (a = t.alternate, a !== null && (Zl(a.child, !0), Zl(t.child, !0))), Wu(e, t, n, r);
				break;
			default: Wu(e, t, n, r);
		}
	}
	function Ku(e, t, n, r, i) {
		for (i = i && (!!(t.subtreeFlags & 10256) || !1), t = t.child; t !== null;) {
			var a = e, o = t, s = n, c = r, l = o.flags;
			switch (o.tag) {
				case 0:
				case 11:
				case 15:
					Ku(a, o, s, c, i), Tl(8, o);
					break;
				case 23: break;
				case 22:
					var u = o.stateNode;
					o.memoizedState === null ? (u._visibility |= 2, Ku(a, o, s, c, i)) : u._visibility & 2 ? Ku(a, o, s, c, i) : qu(a, o), i && l & 2048 && Hu(o.alternate, o);
					break;
				case 24:
					Ku(a, o, s, c, i), i && l & 2048 && Uu(o.alternate, o);
					break;
				default: Ku(a, o, s, c, i);
			}
			t = t.sibling;
		}
	}
	function qu(e, t) {
		if (t.subtreeFlags & 10256) for (t = t.child; t !== null;) {
			var n = e, r = t, i = r.flags;
			switch (r.tag) {
				case 22:
					qu(n, r), i & 2048 && Hu(r.alternate, r);
					break;
				case 24:
					qu(n, r), i & 2048 && Uu(r.alternate, r);
					break;
				default: qu(n, r);
			}
			t = t.sibling;
		}
	}
	var Ju = 8192;
	function Yu(e, t, n) {
		if (e.subtreeFlags & Ju) for (e = e.child; e !== null;) Xu(e, t, n), e = e.sibling;
	}
	function Xu(e, t, n) {
		switch (e.tag) {
			case 26:
				Yu(e, t, n), e.flags & Ju && (e.memoizedState === null ? (e = e.stateNode, (t & 335544128) === t && rh(n, e)) : ih(n, Nu, e.memoizedState, e.memoizedProps));
				break;
			case 5:
				Yu(e, t, n), e.flags & Ju && (e = e.stateNode, (t & 335544128) === t && rh(n, e));
				break;
			case 3:
			case 4:
				var r = Nu;
				Nu = Em(e.stateNode.containerInfo), Yu(e, t, n), Nu = r;
				break;
			case 22:
				e.memoizedState === null && (r = e.alternate, r !== null && r.memoizedState !== null ? (r = Ju, Ju = 16777216, Yu(e, t, n), Ju = r) : Yu(e, t, n));
				break;
			case 30:
				if ((e.flags & Ju) !== 0 && (r = e.memoizedProps.name, r != null && r !== "auto")) {
					var i = e.stateNode;
					i.paired = null, Wl === null && (Wl = /* @__PURE__ */ new Map()), Wl.set(r, i);
				}
				Yu(e, t, n);
				break;
			default: Yu(e, t, n);
		}
	}
	function Zu(e) {
		var t = e.alternate;
		if (t !== null && (e = t.child, e !== null)) {
			t.child = null;
			do
				t = e.sibling, e.sibling = null, e = t;
			while (e !== null);
		}
	}
	function Qu(e) {
		var t = e.deletions;
		if (e.flags & 16) {
			if (t !== null) for (var n = 0; n < t.length; n++) {
				var r = t[n];
				fu = r, td(r, e);
			}
			Zu(e);
		}
		if (e.subtreeFlags & 10256) for (e = e.child; e !== null;) $u(e), e = e.sibling;
	}
	function $u(e) {
		switch (e.tag) {
			case 0:
			case 11:
			case 15:
				Qu(e), e.flags & 2048 && El(9, e, e.return);
				break;
			case 3:
			case 12:
				Qu(e);
				break;
			case 22:
				var t = e.stateNode;
				e.memoizedState !== null && t._visibility & 2 && (e.return === null || e.return.tag !== 13) ? (t._visibility &= -3, ed(e)) : Qu(e);
				break;
			default: Qu(e);
		}
	}
	function ed(e) {
		var t = e.deletions;
		if (e.flags & 16) {
			if (t !== null) for (var n = 0; n < t.length; n++) {
				var r = t[n];
				fu = r, td(r, e);
			}
			Zu(e);
		}
		for (e = e.child; e !== null;) {
			switch (t = e, t.tag) {
				case 0:
				case 11:
				case 15:
					El(8, t, t.return), ed(t);
					break;
				case 22:
					n = t.stateNode, n._visibility & 2 && (n._visibility &= -3, ed(t));
					break;
				default: ed(t);
			}
			e = e.sibling;
		}
	}
	function td(e, t) {
		for (; fu !== null;) {
			var n = fu;
			switch (n.tag) {
				case 0:
				case 11:
				case 15:
					El(8, n, t);
					break;
				case 23:
				case 22:
					if (n.memoizedState !== null && n.memoizedState.cachePool !== null) {
						var r = n.memoizedState.cachePool.pool;
						r != null && r.refCount++;
					}
					break;
				case 24: Pa(n.memoizedState.cache);
			}
			if (r = n.child, r !== null) r.return = n, fu = r;
			else for (n = e; fu !== null;) {
				r = fu;
				var i = r.sibling, a = r.return;
				if (Cu(r), r === n) {
					fu = null;
					break;
				}
				if (i !== null) {
					i.return = a, fu = i;
					break;
				}
				fu = a;
			}
		}
	}
	var nd = {
		getCacheForType: function(e) {
			var t = Ea(Ma), n = t.data.get(e);
			return n === void 0 && (n = e(), t.data.set(e, n)), n;
		},
		cacheSignal: function() {
			return Ea(Ma).controller.signal;
		}
	}, rd = typeof WeakMap == "function" ? WeakMap : Map, H = 0, U = null, W = null, G = 0, K = 0, id = null, ad = !1, od = !1, sd = !1, cd = 0, ld = 0, ud = 0, dd = 0, fd = 0, pd = 0, md = 0, hd = null, gd = null, _d = !1, vd = 0, yd = 0, bd = 1e400, xd = null, Sd = null, Cd = 0, wd = null, Td = null, Ed = 0, Dd = 0, Od = null, kd = null, Ad = null, jd = null, Md = null, Nd = 0, Pd = null;
	function Fd() {
		return H & 2 && G !== 0 ? G & -G : N.T === null ? Ct() : zf();
	}
	function Id() {
		if (pd === 0) {
			if (!(G & 536870912) || z) {
				var e = st;
				st <<= 1, !(st & 3932160) && (st = 262144), pd = e;
			} else pd = 536870912;
		}
		return e = Mo.current, e !== null && (e.flags |= 32), pd;
	}
	function Ld(e, t) {
		if (t != null) {
			var n = e.stateNode, r = n.ref;
			r === null && (r = n.ref = Bp(vi(e.memoizedProps, n))), jd === null && (jd = []), jd.push(t.bind(null, r));
		}
	}
	function Rd(e, t, n) {
		(e === U && (K === 2 || K === 9) || e.cancelPendingCommit !== null) && (Gd(e, 0), Hd(e, G, pd, !1)), gt(e, n), H & 2 && e === U || (e === U && (!(H & 2) && (dd |= n), ld === 4 && Hd(e, G, pd, !1)), jf(e));
	}
	function zd(e, t, n) {
		if (H & 6) throw Error(i(327));
		var r = !n && !(t & 127) && (t & e.expiredLanes) === 0 || dt(e, t), a = r ? $d(e, t) : Zd(e, t, !0), o = r;
		do {
			if (a === 0) {
				od && !r && Hd(e, t, 0, !1);
				break;
			}
			if (n = e.current.alternate, o && !Vd(n)) a = Zd(e, t, !1), o = !1;
			else {
				if (a === 2) {
					if (o = t, e.errorRecoveryDisabledLanes & o) var s = 0;
					else s = e.pendingLanes & -536870913, s = s === 0 ? s & 536870912 ? 536870912 : 0 : s;
					if (s !== 0) {
						t = s;
						e: {
							var c = e;
							a = hd;
							var l = c.current.memoizedState.isDehydrated;
							if (l && (Gd(c, s).flags |= 256), s = Zd(c, s, !1), s !== 2 && s !== 6) {
								if (sd && !l) {
									c.errorRecoveryDisabledLanes |= o, dd |= o, a = 4;
									break e;
								}
								o = gd, gd = a, o !== null && (gd === null ? gd = o : gd.push.apply(gd, o));
							}
							a = s;
						}
						if (o = !1, a !== 2) continue;
					}
				}
				if (a === 1) {
					Gd(e, 0), Hd(e, t, 0, !0);
					break;
				}
				e: {
					switch (r = e, o = a) {
						case 0:
						case 1: throw Error(i(345));
						case 4: if ((t & 4194048) !== t && (t & 62914560) !== t) break;
						case 6:
							Hd(r, t, pd, !ad);
							break e;
						case 2:
							gd = null;
							break;
						case 3:
						case 5: break;
						default: throw Error(i(329));
					}
					if ((t & 62914560) === t && (a = vd + 300 - We(), 10 < a)) {
						if (Hd(r, t, pd, !ad), ut(r, 0, !0) !== 0) break e;
						Ed = t, r.timeoutHandle = Sp(Bd.bind(null, r, n, gd, xd, _d, t, pd, dd, md, ad, o, "Throttled", -0, 0), a);
						break e;
					}
					Bd(r, n, gd, xd, _d, t, pd, dd, md, ad, o, null, -0, 0);
				}
				break;
			}
		} while (1);
		jf(e);
	}
	function Bd(e, t, n, r, i, a, o, s, c, l, u, d, f, p) {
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
			unsuspend: xn
		}, Wl = null, Xu(t, a, d), h && (m = d, h = e.containerInfo, h = (h.nodeType === 9 ? h : h.ownerDocument).__reactViewTransition, h != null && (m.count++, m.waitingForViewTransition = !0, m = ch.bind(m), h.finished.then(m, m))), m = (a & 62914560) === a ? vd - We() : (a & 4194048) === a ? yd - We() : 0, m = oh(d, m), m !== null) ? (Ed = a, e.cancelPendingCommit = m(sf.bind(null, e, t, a, n, r, i, o, s, c, l, u, d, null, f, p)), Hd(e, a, o, !l)) : sf(e, t, a, n, r, i, o, s, c, l, u, d);
	}
	function Vd(e) {
		for (var t = e;;) {
			var n = t.tag;
			if ((n === 0 || n === 11 || n === 15) && t.flags & 16384 && (n = t.updateQueue, n !== null && (n = n.stores, n !== null))) for (var r = 0; r < n.length; r++) {
				var i = n[r], a = i.getSnapshot;
				i = i.value;
				try {
					if (!Ur(a(), i)) return !1;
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
	function Hd(e, t, n, r) {
		t = ft(e, t), t &= ~fd, t &= ~dd, e.suspendedLanes |= t, e.pingedLanes &= ~t, r && (e.warmLanes |= t), r = e.expirationTimes;
		for (var i = t; 0 < i;) {
			var a = 31 - nt(i), o = 1 << a;
			r[a] = -1, i &= ~o;
		}
		n !== 0 && vt(e, n, t);
	}
	function Ud() {
		return H & 6 ? !0 : (Mf(0, !1), !1);
	}
	function Wd() {
		if (W !== null) {
			if (K === 0) var e = W.return;
			else e = W, va = _a = null, ss(e), oo = null, so = 0, e = W;
			for (; e !== null;) wl(e.alternate, e), e = e.return;
			W = null;
		}
	}
	function Gd(e, t) {
		var n = e.timeoutHandle;
		return n !== -1 && (e.timeoutHandle = -1, Cp(n)), n = e.cancelPendingCommit, n !== null && (e.cancelPendingCommit = null, n()), Ed = 0, Wd(), U = e, W = n = Fi(e.current, null), G = t, K = 0, id = null, ad = !1, od = dt(e, t), sd = !1, md = pd = fd = dd = ud = ld = 0, gd = hd = null, _d = !1, cd = ft(e, t), Ti(), n;
	}
	function Kd(e, t) {
		B = null, N.H = _c, t === Xa || t === Qa ? (t = io(), K = 3) : t === Za ? (t = io(), K = 4) : K = t === Fc ? 8 : typeof t == "object" && t && typeof t.then == "function" ? 6 : 1, id = t, W === null && (ld = 1, kc(e, Ui(t, e.current)));
	}
	function qd() {
		var e = Mo.current;
		return e === null ? !0 : (G & 4194048) === G ? No === null : (G & 62914560) === G || G & 536870912 ? e === No : !1;
	}
	function Jd() {
		var e = N.H;
		return N.H = _c, e === null ? _c : e;
	}
	function Yd() {
		var e = N.A;
		return N.A = nd, e;
	}
	function Xd() {
		ld = 4, ad || (G & 4194048) !== G && Mo.current !== null || (od = !0), !(ud & 0x7ffffff) && !(dd & 0x7ffffff) || U === null || Hd(U, G, pd, !1);
	}
	function Zd(e, t, n) {
		var r = H;
		H |= 2;
		var i = Jd(), a = Yd();
		(U !== e || G !== t) && (xd = null, Gd(e, t)), t = !1;
		var o = ld;
		e: do
			try {
				if (K !== 0 && W !== null) {
					var s = W, c = id;
					switch (K) {
						case 8:
							Wd(), o = 6;
							break e;
						case 3:
						case 2:
						case 9:
						case 6:
							Mo.current === null && (t = !0);
							var l = K;
							if (K = 0, id = null, rf(e, s, c, l), n && od) {
								o = 0;
								break e;
							}
							break;
						default: l = K, K = 0, id = null, rf(e, s, c, l);
					}
				}
				Qd(), o = ld;
				break;
			} catch (t) {
				Kd(e, t);
			}
		while (1);
		return t && e.shellSuspendCounter++, va = _a = null, H = r, N.H = i, N.A = a, W === null && (U = null, G = 0, Ti()), o;
	}
	function Qd() {
		for (; W !== null;) tf(W);
	}
	function $d(e, t) {
		var n = H;
		H |= 2;
		var r = Jd(), a = Yd();
		U !== e || G !== t ? (xd = null, bd = We() + 500, Gd(e, t)) : od = dt(e, t);
		e: do
			try {
				if (K !== 0 && W !== null) {
					t = W;
					var o = id;
					t: switch (K) {
						case 1:
							K = 0, id = null, rf(e, t, o, 1);
							break;
						case 2:
						case 9:
							if (eo(o)) {
								K = 0, id = null, nf(t);
								break;
							}
							t = function() {
								K !== 2 && K !== 9 || U !== e || (K = 7), jf(e);
							}, o.then(t, t);
							break e;
						case 3:
							K = 7;
							break e;
						case 4:
							K = 5;
							break e;
						case 7:
							eo(o) ? (K = 0, id = null, nf(t)) : (K = 0, id = null, rf(e, t, o, 7));
							break;
						case 5:
							var s = null;
							switch (W.tag) {
								case 26: s = W.memoizedState;
								case 5:
								case 27:
									var c = W;
									if (s ? th(s) : c.stateNode.complete) {
										K = 0, id = null;
										var l = c.sibling;
										if (l !== null) W = l;
										else {
											var u = c.return;
											u === null ? W = null : (W = u, af(u));
										}
										break t;
									}
							}
							K = 0, id = null, rf(e, t, o, 5);
							break;
						case 6:
							K = 0, id = null, rf(e, t, o, 6);
							break;
						case 8:
							Wd(), ld = 6;
							break e;
						default: throw Error(i(462));
					}
				}
				ef();
				break;
			} catch (t) {
				Kd(e, t);
			}
		while (1);
		return va = _a = null, N.H = r, N.A = a, H = n, W === null ? (U = null, G = 0, Ti(), ld) : 0;
	}
	function ef() {
		for (; W !== null && !He();) tf(W);
	}
	function tf(e) {
		var t = hl(e.alternate, e, cd);
		e.memoizedProps = e.pendingProps, t === null ? af(e) : W = t;
	}
	function nf(e) {
		var t = e, n = t.alternate;
		switch (t.tag) {
			case 15:
			case 0:
				t = Yc(n, t, t.pendingProps, t.type, void 0, G);
				break;
			case 11:
				t = Yc(n, t, t.pendingProps, t.type.render, t.ref, G);
				break;
			case 5:
				ss(t);
				var r = t;
				r === ia && (z ? (da(r), r.tag === 5 && r.stateNode != null && (aa = r.stateNode)) : (da(r), z = !0));
			default: wl(n, t), t = W = Ii(t, cd), t = hl(n, t, cd);
		}
		e.memoizedProps = e.pendingProps, t === null ? af(e) : W = t;
	}
	function rf(e, t, n, r) {
		va = _a = null, ss(t), oo = null, so = 0;
		var i = t.return;
		try {
			if (Pc(e, i, t, n, G)) {
				ld = 1, kc(e, Ui(n, e.current)), W = null;
				return;
			}
		} catch (t) {
			if (i !== null) throw W = i, t;
			ld = 1, kc(e, Ui(n, e.current)), W = null;
			return;
		}
		t.flags & 32768 ? (z || r === 1 ? e = !0 : od || G & 536870912 ? e = !1 : (ad = e = !0, (r === 2 || r === 9 || r === 3 || r === 6) && (r = Mo.current, r !== null && r.tag === 13 && (r.flags |= 16384))), of(t, e)) : af(t);
	}
	function af(e) {
		var t = e;
		do {
			if (t.flags & 32768) {
				of(t, ad);
				return;
			}
			e = t.return;
			var n = Sl(t.alternate, t, cd);
			if (n !== null) {
				W = n;
				return;
			}
			if (t = t.sibling, t !== null) {
				W = t;
				return;
			}
			W = t = e;
		} while (t !== null);
		ld === 0 && (ld = 5);
	}
	function of(e, t) {
		do {
			var n = Cl(e.alternate, e);
			if (n !== null) {
				n.flags &= 32767, W = n;
				return;
			}
			if (n = e.return, n !== null && (n.flags |= 32768, n.subtreeFlags = 0, n.deletions = null), !t && (e = e.sibling, e !== null)) {
				W = e;
				return;
			}
			W = e = n;
		} while (e !== null);
		ld = 6, W = null;
	}
	function sf(e, t, n, r, a, o, s, c, l, u, d, f) {
		e.cancelPendingCommit = null;
		do
			hf();
		while (Cd !== 0);
		if (H & 6) throw Error(i(327));
		if (t !== null) {
			if (t === e.current) throw Error(i(177));
			e === U && (W = U = null, G = 0), Td = t, wd = e, Ed = n, Od = a, kd = r, cf(e, t, n, s, c, l, f);
		}
	}
	function cf(e, t, n, r, i, a, o) {
		var s = t.lanes | t.childLanes;
		if (Dd = s, s |= wi, _t(e, n, s, r, i, a), jd = null, (n & 335544064) === n ? (Md = La(e), r = 10262) : (Md = null, r = 10256), (t.subtreeFlags & r) !== 0 || (t.flags & r) !== 0 ? (e.callbackNode = null, e.callbackPriority = 0, wf(Je, function() {
			return gf(), null;
		})) : (e.callbackNode = null, e.callbackPriority = 0), Ul = !1, r = !!(t.flags & 13878), t.subtreeFlags & 13878 || r) {
			r = N.T, N.T = null, i = P.p, P.p = 2, a = H, H |= 4;
			try {
				_u(e, t, n);
			} finally {
				H = a, P.p = i, N.T = r;
			}
		}
		Cd = 1, Ul ? Ad = Rp(o, e.containerInfo, Md, df, ff, uf, pf, gf, lf, null, null) : (df(), ff(), pf());
	}
	function lf(e) {
		Cd !== 0 && (0, wd.onRecoverableError)(e, { componentStack: null });
	}
	function uf() {
		Cd === 3 && (Cd = 0, Ru(Td, wd), Cd = 4);
	}
	function df() {
		if (Cd === 1) {
			Cd = 0;
			var e = wd, t = Td, n = Ed, r = !!(t.flags & 13878);
			if (t.subtreeFlags & 13878 || r) {
				r = N.T, N.T = null;
				var i = P.p;
				P.p = 2;
				var a = H;
				H |= 4;
				try {
					mu = hu = !1, Pu(t, e, n), n = mp;
					var o = Yr(e.containerInfo), s = n.focusedElem, c = n.selectionRange;
					if (o !== s && s && s.ownerDocument && Jr(s.ownerDocument.documentElement, s)) {
						if (c !== null && Xr(s)) {
							var l = c.start, u = c.end;
							if (u === void 0 && (u = l), "selectionStart" in s) s.selectionStart = l, s.selectionEnd = Math.min(u, s.value.length);
							else {
								var d = s.ownerDocument || document, f = d && d.defaultView || window;
								if (f.getSelection) {
									var p = f.getSelection(), m = s.textContent.length, h = Math.min(c.start, m), g = c.end === void 0 ? h : Math.min(c.end, m);
									!p.extend && h > g && (o = g, g = h, h = o);
									var _ = qr(s, h), v = qr(s, g);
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
					Sh = !!pp, mp = pp = null;
				} finally {
					H = a, P.p = i, N.T = r;
				}
			}
			e.current = t, Cd = 2;
		}
	}
	function ff() {
		if (Cd === 2) {
			Cd = 0;
			var e = wd, t = Td, n = !!(t.flags & 8772);
			if (t.subtreeFlags & 8772 || n) {
				n = N.T, N.T = null;
				var r = P.p;
				P.p = 2;
				var i = H;
				H |= 4;
				try {
					yu(e, t.alternate, t);
				} finally {
					H = i, P.p = r, N.T = n;
				}
			}
			Cd = 3;
		}
	}
	function pf() {
		if (Cd === 4 || Cd === 3) {
			Cd = 0;
			var e = Ad;
			Ad = null, Ue();
			var t = wd, n = Td, r = Ed, i = kd, a = (r & 335544064) === r ? 10262 : 10256;
			if ((n.subtreeFlags & a) !== 0 || (n.flags & a) !== 0 ? Cd = 5 : (Cd = 0, Td = wd = null, mf(t, t.pendingLanes)), a = t.pendingLanes, a === 0 && (Sd = null), St(r), n = n.stateNode, et && typeof et.onCommitFiberRoot == "function") try {
				et.onCommitFiberRoot($e, n, void 0, (n.current.flags & 128) == 128);
			} catch {}
			if (i !== null) {
				n = N.T, a = P.p, P.p = 2, N.T = null;
				try {
					for (var o = t.onRecoverableError, s = 0; s < i.length; s++) {
						var c = i[s];
						o(c.value, { componentStack: c.stack });
					}
				} finally {
					N.T = n, P.p = a;
				}
			}
			if (i = jd, o = Md, Md = null, i !== null && (jd = null, o === null && (o = []), e !== null)) for (c = 0; c < i.length; c++) n = (0, i[c])(o), n !== void 0 && e.finished.finally(n);
			Ed & 3 && hf(), jf(t), a = t.pendingLanes, r & 261930 && a & 42 ? t === Pd ? Nd++ : (Nd = 0, Pd = t) : (Nd = 0, Pd = null), Mf(0, !1);
		}
	}
	function mf(e, t) {
		(e.pooledCacheLanes &= t) === 0 && (t = e.pooledCache, t != null && (e.pooledCache = null, Pa(t)));
	}
	function hf() {
		return Ad !== null && (Ad.skipTransition(), Ad = null), df(), ff(), pf(), gf();
	}
	function gf() {
		if (Cd !== 5) return !1;
		var e = wd, t = Dd;
		Dd = 0;
		var n = St(Ed), r = N.T, a = P.p;
		try {
			P.p = 32 > n ? 32 : n, N.T = null, n = Od, Od = null;
			var o = wd, s = Ed;
			if (Cd = 0, Td = wd = null, Ed = 0, H & 6) throw Error(i(331));
			var c = H;
			if (H |= 4, $u(o.current), Gu(o, o.current, s, n), H = c, Mf(0, !1), et && typeof et.onPostCommitFiberRoot == "function") try {
				et.onPostCommitFiberRoot($e, o);
			} catch {}
			return !0;
		} finally {
			P.p = a, N.T = r, mf(e, t);
		}
	}
	function _f(e, t, n) {
		t = Ui(n, t), t = jc(e.stateNode, t, 2), e = yo(e, t, 2), e !== null && (gt(e, 2), jf(e));
	}
	function vf(e, t, n) {
		if (e.tag === 3) _f(e, e, n);
		else for (; t !== null;) {
			if (t.tag === 3) {
				_f(t, e, n);
				break;
			}
			if (t.tag === 1) {
				var r = t.stateNode;
				if (typeof t.type.getDerivedStateFromError == "function" || typeof r.componentDidCatch == "function" && (Sd === null || !Sd.has(r))) {
					e = Ui(n, e), n = Mc(2), r = yo(t, n, 2), r !== null && (Nc(n, r, t, e), gt(r, 2), jf(r));
					break;
				}
			}
			t = t.return;
		}
	}
	function yf(e, t, n) {
		var r = e.pingCache;
		if (r === null) {
			r = e.pingCache = new rd();
			var i = /* @__PURE__ */ new Set();
			r.set(t, i);
		} else i = r.get(t), i === void 0 && (i = /* @__PURE__ */ new Set(), r.set(t, i));
		i.has(n) || (sd = !0, i.add(n), e = bf.bind(null, e, t, n), t.then(e, e));
	}
	function bf(e, t, n) {
		var r = e.pingCache;
		r !== null && r.delete(t), e.pingedLanes |= e.suspendedLanes & n, e.warmLanes &= ~n, U === e && (G & n) === n && (ld === 4 || ld === 3 && (G & 62914560) === G && 300 > We() - vd ? H & 2 ? fd |= n : Gd(e, 0) : fd |= n, md === G && (md = 0)), jf(e);
	}
	function xf(e, t) {
		t === 0 && (t = mt()), e = Oi(e, t), e !== null && (gt(e, t), jf(e));
	}
	function Sf(e) {
		var t = e.memoizedState, n = 0;
		t !== null && (n = t.retryLane), xf(e, n);
	}
	function Cf(e, t) {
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
		r !== null && r.delete(t), xf(e, n);
	}
	function wf(e, t) {
		return Be(e, t);
	}
	var Tf = null, Ef = null, Df = !1, Of = !1, kf = !1, Af = 0;
	function jf(e) {
		e !== Ef && e.next === null && (Ef === null ? Tf = Ef = e : Ef = Ef.next = e), Of = !0, Df || (Df = !0, Rf());
	}
	function Mf(e, t) {
		if (!kf && Of) {
			kf = !0;
			do
				for (var n = !1, r = Tf; r !== null;) {
					if (!t) {
						if (e !== 0) {
							var i = r.pendingLanes;
							if (i === 0) var a = 0;
							else {
								var o = r.suspendedLanes, s = r.pingedLanes;
								a = (1 << 31 - nt(42 | e) + 1) - 1, a &= i & ~(o & ~s), a = a & 0xc000095 ? a & 0xc000095 | 1 : a ? a | 2 : 0;
							}
							a !== 0 && (n = !0, Lf(r, a));
						} else a = G, a = ut(r, r === U ? a : 0, r.cancelPendingCommit !== null || r.timeoutHandle !== -1), !(a & 3) || dt(r, a) || (n = !0, Lf(r, a));
					}
					r = r.next;
				}
			while (n);
			kf = !1;
		}
	}
	function Nf() {
		Pf();
	}
	function Pf() {
		Of = Df = !1;
		var e = 0;
		Af !== 0 && xp() && (e = Af);
		for (var t = We(), n = null, r = Tf; r !== null;) {
			var i = r.next, a = Ff(r, t);
			a === 0 ? (r.next = null, n === null ? Tf = i : n.next = i, i === null && (Ef = n)) : (n = r, (e !== 0 || a & 3) && (Of = !0)), r = i;
		}
		Cd !== 0 && Cd !== 5 || Mf(e, !1), Af !== 0 && (Af = 0);
	}
	function Ff(e, t) {
		for (var n = e.suspendedLanes, r = e.pingedLanes, i = e.expirationTimes, a = e.pendingLanes & -62914561; 0 < a;) {
			var o = 31 - nt(a), s = 1 << o, c = i[o];
			c === -1 ? ((s & n) === 0 || (s & r) !== 0) && (i[o] = pt(s, t)) : c <= t && (e.expiredLanes |= s), a &= ~s;
		}
		if (t = U, n = G, n = ut(e, e === t ? n : 0, e.cancelPendingCommit !== null || e.timeoutHandle !== -1), r = e.callbackNode, n === 0 || e === t && (K === 2 || K === 9) || e.cancelPendingCommit !== null) return r !== null && r !== null && Ve(r), e.callbackNode = null, e.callbackPriority = 0;
		if (!(n & 3) || dt(e, n)) {
			if (t = n & -n, t === e.callbackPriority) return t;
			switch (r !== null && Ve(r), St(n)) {
				case 2:
				case 8:
					n = qe;
					break;
				case 32:
					n = Je;
					break;
				case 268435456:
					n = Xe;
					break;
				default: n = Je;
			}
			return r = If.bind(null, e), n = Be(n, r), e.callbackPriority = t, e.callbackNode = n, t;
		}
		return r !== null && r !== null && Ve(r), e.callbackPriority = 2, e.callbackNode = null, 2;
	}
	function If(e, t) {
		if (Cd !== 0 && Cd !== 5) return e.callbackNode = null, e.callbackPriority = 0, null;
		var n = e.callbackNode;
		if (hf() && e.callbackNode !== n) return null;
		var r = G;
		return r = ut(e, e === U ? r : 0, e.cancelPendingCommit !== null || e.timeoutHandle !== -1), r === 0 ? null : (zd(e, r, t), Ff(e, We()), e.callbackNode != null && e.callbackNode === n ? If.bind(null, e) : null);
	}
	function Lf(e, t) {
		if (hf()) return null;
		zd(e, t, !0);
	}
	function Rf() {
		Ep(function() {
			H & 6 ? Be(Ke, Nf) : Pf();
		});
	}
	function zf() {
		if (Af === 0) {
			var e = Ba;
			e === 0 && (e = ot, ot <<= 1, !(ot & 261888) && (ot = 256)), Af = e;
		}
		return Af;
	}
	function Bf(e) {
		return e == null || typeof e == "symbol" || typeof e == "boolean" ? null : typeof e == "function" ? e : bn(e);
	}
	function Vf(e, t, n, r, i) {
		if (t === "submit" && n && n.stateNode === i) {
			var a = Bf((i[Dt] || null).action), o = r.submitter;
			o && (t = (t = o[Dt] || null) ? Bf(t.formAction) : o.getAttribute("formAction"), t !== null && (a = t, o = null));
			var s = new Hn("action", "action", null, r, i);
			e.push({
				event: s,
				listeners: [{
					instance: null,
					listener: function() {
						if (r.defaultPrevented) {
							if (Af !== 0) {
								var e = new FormData(i, o);
								rc(n, {
									pending: !0,
									data: e,
									method: i.method,
									action: a
								}, null, e);
							}
						} else typeof a == "function" && (s.preventDefault(), e = new FormData(i, o), rc(n, {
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
	for (var Hf = 0; Hf < hi.length; Hf++) {
		var Uf = hi[Hf];
		gi(Uf.toLowerCase(), "on" + (Uf[0].toUpperCase() + Uf.slice(1)));
	}
	gi(si, "onAnimationEnd"), gi(ci, "onAnimationIteration"), gi(li, "onAnimationStart"), gi("dblclick", "onDoubleClick"), gi("focusin", "onFocus"), gi("focusout", "onBlur"), gi(ui, "onTransitionRun"), gi(di, "onTransitionStart"), gi(fi, "onTransitionCancel"), gi(pi, "onTransitionEnd"), Gt("onMouseEnter", ["mouseout", "mouseover"]), Gt("onMouseLeave", ["mouseout", "mouseover"]), Gt("onPointerEnter", ["pointerout", "pointerover"]), Gt("onPointerLeave", ["pointerout", "pointerover"]), Wt("onChange", "change click focusin focusout input keydown keyup selectionchange".split(" ")), Wt("onSelect", "focusout contextmenu dragend focusin keydown keyup mousedown mouseup selectionchange".split(" ")), Wt("onBeforeInput", [
		"compositionend",
		"keypress",
		"textInput",
		"paste"
	]), Wt("onCompositionEnd", "compositionend focusout keydown keypress keyup mousedown".split(" ")), Wt("onCompositionStart", "compositionstart focusout keydown keypress keyup mousedown".split(" ")), Wt("onCompositionUpdate", "compositionupdate focusout keydown keypress keyup mousedown".split(" "));
	var Wf = "abort canplay canplaythrough durationchange emptied encrypted ended error loadeddata loadedmetadata loadstart pause play playing progress ratechange resize seeked seeking stalled suspend timeupdate volumechange waiting".split(" "), Gf = new Set("beforetoggle cancel close invalid load scroll scrollend toggle".split(" ").concat(Wf));
	function Kf(e, t) {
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
	function q(e, t) {
		var n = t[kt];
		n === void 0 && (n = t[kt] = /* @__PURE__ */ new Set());
		var r = e + "__bubble";
		n.has(r) || (Xf(t, e, 2, !1), n.add(r));
	}
	function qf(e, t, n) {
		var r = 0;
		t && (r |= 4), Xf(n, e, r, t);
	}
	var Jf = "_reactListening" + Math.random().toString(36).slice(2);
	function Yf(e) {
		if (!e[Jf]) {
			e[Jf] = !0, Ht.forEach(function(t) {
				t !== "selectionchange" && (Gf.has(t) || qf(t, !1, e), qf(t, !0, e));
			});
			var t = e.nodeType === 9 ? e : e.ownerDocument;
			t === null || t[Jf] || (t[Jf] = !0, qf("selectionchange", !1, t));
		}
	}
	function Xf(e, t, n, r) {
		switch (kh(t)) {
			case 2:
				var i = Ch;
				break;
			case 8:
				i = wh;
				break;
			default: i = Th;
		}
		n = i.bind(null, t, n, e), i = void 0, !jn || t !== "touchstart" && t !== "touchmove" && t !== "wheel" || (i = !0), r ? i === void 0 ? e.addEventListener(t, n, !0) : e.addEventListener(t, n, {
			capture: !0,
			passive: i
		}) : i === void 0 ? e.addEventListener(t, n, !1) : e.addEventListener(t, n, { passive: i });
	}
	function Zf(e, t, n, r, i) {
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
					if (s = It(c), s === null) return;
					if (l = s.tag, l === 5 || l === 6 || l === 26 || l === 27) {
						r = a = s;
						continue e;
					}
					c = c.parentNode;
				}
			}
			r = r.return;
		}
		On(function() {
			var r = a, i = Cn(n), s = [];
			e: {
				var c = mi.get(e);
				if (c !== void 0) {
					var l = Hn, u = e;
					switch (e) {
						case "keypress": if (Ln(n) === 0) break e;
						case "keydown":
						case "keyup":
							l = or;
							break;
						case "focusin":
							u = "focus", l = Zn;
							break;
						case "focusout":
							u = "blur", l = Zn;
							break;
						case "beforeblur":
						case "afterblur":
							l = Zn;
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
							l = Yn;
							break;
						case "drag":
						case "dragend":
						case "dragenter":
						case "dragexit":
						case "dragleave":
						case "dragover":
						case "dragstart":
						case "drop":
							l = Xn;
							break;
						case "touchcancel":
						case "touchend":
						case "touchmove":
						case "touchstart":
							l = lr;
							break;
						case si:
						case ci:
						case li:
							l = Qn;
							break;
						case pi:
							l = ur;
							break;
						case "scroll":
						case "scrollend":
							l = Wn;
							break;
						case "wheel":
							l = dr;
							break;
						case "copy":
						case "cut":
						case "paste":
							l = $n;
							break;
						case "gotpointercapture":
						case "lostpointercapture":
						case "pointercancel":
						case "pointerdown":
						case "pointermove":
						case "pointerout":
						case "pointerover":
						case "pointerup":
							l = sr;
							break;
						case "submit":
							l = cr;
							break;
						case "toggle":
						case "beforetoggle": l = fr;
					}
					var d = !!(t & 4), f = !d && (e === "scroll" || e === "scrollend"), p = d ? c === null ? null : c + "Capture" : c;
					d = [];
					for (var m = r, h; m !== null;) {
						var g = m;
						if (h = g.stateNode, g = g.tag, g !== 5 && g !== 26 && g !== 27 || h === null || p === null || (g = kn(m, p), g != null && d.push(Qf(m, g, h))), f) break;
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
					if (l = e === "mouseover" || e === "pointerover", c = e === "mouseout" || e === "pointerout", l && n !== Sn && (u = n.relatedTarget || n.fromElement) && (It(u) || u[Ot])) break e;
					(c || l) && (u = i.window === i ? i : (l = i.ownerDocument) ? l.defaultView || l.parentWindow : window, c ? (l = n.relatedTarget || n.toElement, c = r, l = l ? It(l) : null, l !== null && (f = o(l), d = l.tag, l !== f || d !== 5 && d !== 27 && d !== 6) && (l = null)) : (c = null, l = r), c !== l && (d = Yn, g = "onMouseLeave", p = "onMouseEnter", m = "mouse", (e === "pointerout" || e === "pointerover") && (d = sr, g = "onPointerLeave", p = "onPointerEnter", m = "pointer"), f = c == null ? u : Rt(c), h = l == null ? u : Rt(l), u = new d(g, m + "leave", c, n, i), u.target = f, u.relatedTarget = h, g = null, It(i) === r && (d = new d(p, m + "enter", l, n, i), d.target = h, d.relatedTarget = f, g = d), f = g, d = c && l ? E(c, l, ep) : null, c !== null && tp(s, u, c, d, !1), l !== null && f !== null && tp(s, f, l, d, !0)));
				}
				e: {
					if (c = r ? Rt(r) : window, l = c.nodeName && c.nodeName.toLowerCase(), l === "select" || l === "input" && c.type === "file") var _ = jr;
					else if (Tr(c)) {
						if (Mr) _ = Vr;
						else {
							_ = zr;
							var v = Rr;
						}
					} else l = c.nodeName, !l || l.toLowerCase() !== "input" || c.type !== "checkbox" && c.type !== "radio" ? r && _n(r.elementType) && (_ = jr) : _ = Br;
					if (_ && (_ = _(e, r))) {
						Er(s, _, n, i);
						break e;
					}
					v && v(e, c, r);
				}
				switch (v = r ? Rt(r) : window, e) {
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
					case "selectionchange": if (R) break;
					case "keydown":
					case "keyup": ti(s, n, i);
				}
				var y;
				if (L) e: {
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
				b && (gr && n.locale !== "ko" && (xr || b !== "onCompositionStart" ? b === "onCompositionEnd" && xr && (y = In()) : (Nn = i, Pn = "value" in Nn ? Nn.value : Nn.textContent, xr = !0)), v = $f(r, b), 0 < v.length && (b = new er(b, e, null, n, i), s.push({
					event: b,
					listeners: v
				}), y ? b.data = y : (y = br(n), y !== null && (b.data = y)))), (y = hr ? Sr(e, n) : Cr(e, n)) && (b = $f(r, "onBeforeInput"), 0 < b.length && (v = new er("onBeforeInput", "beforeinput", null, n, i), s.push({
					event: v,
					listeners: b
				}), v.data = y)), Vf(s, e, r, n, i);
			}
			Kf(s, t);
		});
	}
	function Qf(e, t, n) {
		return {
			instance: e,
			listener: t,
			currentTarget: n
		};
	}
	function $f(e, t) {
		for (var n = t + "Capture", r = []; e !== null;) {
			var i = e, a = i.stateNode;
			if (i = i.tag, i !== 5 && i !== 26 && i !== 27 || a === null || (i = kn(e, n), i != null && r.unshift(Qf(e, i, a)), i = kn(e, t), i != null && r.push(Qf(e, i, a))), e.tag === 3) return r;
			e = e.return;
		}
		return [];
	}
	function ep(e) {
		if (e === null) return null;
		do
			e = e.return;
		while (e && e.tag !== 5 && e.tag !== 27);
		return e || null;
	}
	function tp(e, t, n, r, i) {
		for (var a = t._reactName, o = []; n !== null && n !== r;) {
			var s = n, c = s.alternate, l = s.stateNode;
			if (s = s.tag, c !== null && c === r) break;
			s !== 5 && s !== 26 && s !== 27 || l === null || (c = l, i ? (l = kn(n, a), l != null && o.unshift(Qf(n, l, c))) : i || (l = kn(n, a), l != null && o.push(Qf(n, l, c)))), n = n.return;
		}
		o.length !== 0 && e.push({
			event: t,
			listeners: o
		});
	}
	var np = /\r\n?/g, rp = /\u0000|\uFFFD/g;
	function ip(e) {
		return (typeof e == "string" ? e : "" + e).replace(np, "\n").replace(rp, "");
	}
	function ap(e, t) {
		return t = ip(t), ip(e) === t;
	}
	function op(e, t, n, r, a, o) {
		switch (n) {
			case "children":
				if (typeof r == "string") t === "body" || t === "textarea" && r === "" || pn(e, r);
				else if (typeof r == "number" || typeof r == "bigint") t !== "body" && pn(e, "" + r);
				else return;
				break;
			case "className":
				Qt(e, "class", r);
				break;
			case "tabIndex":
				Qt(e, "tabindex", r);
				break;
			case "dir":
			case "role":
			case "viewBox":
			case "width":
			case "height":
				Qt(e, n, r);
				break;
			case "style":
				gn(e, r, o);
				return;
			case "data": if (t !== "object") {
				Qt(e, "data", r);
				break;
			}
			case "src":
			case "href":
				if (r === "" && (t !== "a" || n !== "href") || r == null || typeof r == "function" || typeof r == "symbol" || typeof r == "boolean") {
					e.removeAttribute(n);
					break;
				}
				r = bn(r), e.setAttribute(n, r);
				break;
			case "action":
			case "formAction":
				if (typeof r == "function") {
					e.setAttribute(n, "javascript:throw new Error('A React form was unexpectedly submitted. If you called form.submit() manually, consider using form.requestSubmit() instead. If you\\'re trying to use event.stopPropagation() in a submit event handler, consider also calling event.preventDefault().')");
					break;
				}
				if (typeof o == "function" && (n === "formAction" ? (t !== "input" && op(e, t, "name", a.name, a, null), op(e, t, "formEncType", a.formEncType, a, null), op(e, t, "formMethod", a.formMethod, a, null), op(e, t, "formTarget", a.formTarget, a, null)) : (op(e, t, "encType", a.encType, a, null), op(e, t, "method", a.method, a, null), op(e, t, "target", a.target, a, null))), r == null || typeof r == "symbol" || typeof r == "boolean") {
					e.removeAttribute(n);
					break;
				}
				r = bn(r), e.setAttribute(n, r);
				break;
			case "onClick":
				r != null && (e.onclick = xn);
				return;
			case "onScroll":
				r != null && q("scroll", e);
				return;
			case "onScrollEnd":
				r != null && q("scrollend", e);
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
				n = bn(r), e.setAttributeNS("http://www.w3.org/1999/xlink", "xlink:href", n);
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
				q("beforetoggle", e), q("toggle", e), Zt(e, "popover", r);
				break;
			case "xlinkActuate":
				$t(e, "http://www.w3.org/1999/xlink", "xlink:actuate", r);
				break;
			case "xlinkArcrole":
				$t(e, "http://www.w3.org/1999/xlink", "xlink:arcrole", r);
				break;
			case "xlinkRole":
				$t(e, "http://www.w3.org/1999/xlink", "xlink:role", r);
				break;
			case "xlinkShow":
				$t(e, "http://www.w3.org/1999/xlink", "xlink:show", r);
				break;
			case "xlinkTitle":
				$t(e, "http://www.w3.org/1999/xlink", "xlink:title", r);
				break;
			case "xlinkType":
				$t(e, "http://www.w3.org/1999/xlink", "xlink:type", r);
				break;
			case "xmlBase":
				$t(e, "http://www.w3.org/XML/1998/namespace", "xml:base", r);
				break;
			case "xmlLang":
				$t(e, "http://www.w3.org/XML/1998/namespace", "xml:lang", r);
				break;
			case "xmlSpace":
				$t(e, "http://www.w3.org/XML/1998/namespace", "xml:space", r);
				break;
			case "is":
				Zt(e, "is", r);
				break;
			case "innerText":
			case "textContent": return;
			default: if (!(2 < n.length) || n[0] !== "o" && n[0] !== "O" || n[1] !== "n" && n[1] !== "N") n = vn.get(n) || n, Zt(e, n, r);
			else return;
		}
		F = !0;
	}
	function sp(e, t, n, r, a, o) {
		switch (n) {
			case "style":
				gn(e, r, o);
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
				if (typeof r == "string") pn(e, r);
				else if (typeof r == "number" || typeof r == "bigint") pn(e, "" + r);
				else return;
				break;
			case "onScroll":
				r != null && q("scroll", e);
				return;
			case "onScrollEnd":
				r != null && q("scrollend", e);
				return;
			case "onClick":
				r != null && (e.onclick = xn);
				return;
			case "suppressContentEditableWarning":
			case "suppressHydrationWarning":
			case "innerHTML":
			case "ref":
			case "innerText":
			case "textContent": return;
			default:
				if (!Ut.hasOwnProperty(n)) e: {
					if (n[0] === "o" && n[1] === "n" && (a = n.endsWith("Capture"), o = n.slice(2, a ? n.length - 7 : void 0), t = e[Dt] || null, t = t == null ? null : t[n], typeof t == "function" && e.removeEventListener(o, t, a), typeof r == "function")) {
						typeof t != "function" && t !== null && (n in e ? e[n] = null : e.hasAttribute(n) && e.removeAttribute(n)), e.addEventListener(o, r, a);
						break e;
					}
					F = !0, n in e ? e[n] = r : !0 === r ? e.setAttribute(n, "") : Zt(e, n, r);
				}
				return;
		}
		F = !0;
	}
	function cp(e, t, n) {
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
				q("error", e), q("load", e);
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
						default: op(e, t, o, s, n, null);
					}
				}
				a && op(e, t, "srcSet", n.srcSet, n, null), r && op(e, t, "src", n.src, n, null);
				return;
			case "input":
				q("invalid", e);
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
						default: op(e, t, r, d, n, null);
					}
				}
				ln(e, o, c, l, u, s, a, !1);
				return;
			case "select":
				for (a in q("invalid", e), r = s = o = null, n) if (n.hasOwnProperty(a) && (c = n[a], c != null)) switch (a) {
					case "value":
						o = c;
						break;
					case "defaultValue":
						s = c;
						break;
					case "multiple": r = c;
					default: op(e, t, a, c, n, null);
				}
				t = o, n = s, e.multiple = !!r, t == null ? n != null && dn(e, !!r, n, !0) : dn(e, !!r, t, !1);
				return;
			case "textarea":
				for (s in q("invalid", e), o = a = r = null, n) if (n.hasOwnProperty(s) && (c = n[s], c != null)) switch (s) {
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
					default: op(e, t, s, c, n, null);
				}
				fn(e, r, a, o);
				return;
			case "option":
				for (l in n) n.hasOwnProperty(l) && (r = n[l], r != null) && (l === "selected" ? e.selected = r && typeof r != "function" && typeof r != "symbol" : op(e, t, l, r, n, null));
				return;
			case "dialog":
				q("beforetoggle", e), q("toggle", e), q("cancel", e), q("close", e);
				break;
			case "iframe":
			case "object":
				q("load", e);
				break;
			case "video":
			case "audio":
				for (r = 0; r < Wf.length; r++) q(Wf[r], e);
				break;
			case "image":
				q("error", e), q("load", e);
				break;
			case "details":
				q("toggle", e);
				break;
			case "embed":
			case "source":
			case "link": q("error", e), q("load", e);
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
					default: op(e, t, u, r, n, null);
				}
				return;
			default: if (_n(t)) {
				for (d in n) n.hasOwnProperty(d) && (r = n[d], r !== void 0 && sp(e, t, d, r, n, void 0));
				return;
			}
		}
		for (c in n) n.hasOwnProperty(c) && (r = n[c], r != null && op(e, t, c, r, n, null));
	}
	var lp = {};
	function up(e, t, n, r) {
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
						default: r.hasOwnProperty(m) || op(e, t, m, null, r, f);
					}
				}
				for (var p in r) {
					var m = r[p];
					if (f = n[p], r.hasOwnProperty(p) && (m != null || f != null)) switch (p) {
						case "type":
							m !== f && (F = !0), o = m;
							break;
						case "name":
							m !== f && (F = !0), a = m;
							break;
						case "checked":
							m !== f && (F = !0), u = m;
							break;
						case "defaultChecked":
							m !== f && (F = !0), d = m;
							break;
						case "value":
							m !== f && (F = !0), s = m;
							break;
						case "defaultValue":
							m !== f && (F = !0), c = m;
							break;
						case "children":
						case "dangerouslySetInnerHTML":
							if (m != null) throw Error(i(137, t));
							break;
						default: m !== f && op(e, t, p, m, r, f);
					}
				}
				cn(e, s, c, l, u, d, o, a);
				return;
			case "select":
				for (o in m = s = c = p = null, n) if (l = n[o], n.hasOwnProperty(o) && l != null) switch (o) {
					case "value": break;
					case "multiple": m = l;
					default: r.hasOwnProperty(o) || op(e, t, o, null, r, l);
				}
				for (a in r) if (o = r[a], l = n[a], r.hasOwnProperty(a) && (o != null || l != null)) switch (a) {
					case "value":
						o !== l && (F = !0), p = o;
						break;
					case "defaultValue":
						o !== l && (F = !0), c = o;
						break;
					case "multiple": o !== l && (F = !0), s = o;
					default: o !== l && op(e, t, a, o, r, l);
				}
				t = c, n = s, r = m, p == null ? !!r != !!n && (t == null ? dn(e, !!n, n ? [] : "", !1) : dn(e, !!n, t, !0)) : dn(e, !!n, p, !1);
				return;
			case "textarea":
				for (c in m = p = null, n) if (a = n[c], n.hasOwnProperty(c) && a != null && !r.hasOwnProperty(c)) switch (c) {
					case "value":
					case "children": break;
					default: op(e, t, c, null, r, a);
				}
				for (s in r) if (a = r[s], o = n[s], r.hasOwnProperty(s) && (a != null || o != null)) switch (s) {
					case "value":
						a !== o && (F = !0), p = a;
						break;
					case "defaultValue":
						a !== o && (F = !0), m = a;
						break;
					case "children": break;
					case "dangerouslySetInnerHTML":
						if (a != null) throw Error(i(91));
						break;
					default: a !== o && op(e, t, s, a, r, o);
				}
				I(e, p, m);
				return;
			case "option":
				for (var h in n) p = n[h], n.hasOwnProperty(h) && p != null && !r.hasOwnProperty(h) && (h === "selected" ? e.selected = !1 : op(e, t, h, null, r, p));
				for (l in r) p = r[l], m = n[l], r.hasOwnProperty(l) && p !== m && (p != null || m != null) && (l === "selected" ? (p !== m && (F = !0), e.selected = p && typeof p != "function" && typeof p != "symbol") : op(e, t, l, p, r, m));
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
				for (var g in n) p = n[g], n.hasOwnProperty(g) && p != null && !r.hasOwnProperty(g) && op(e, t, g, null, r, p);
				for (u in r) if (p = r[u], m = n[u], r.hasOwnProperty(u) && p !== m && (p != null || m != null)) switch (u) {
					case "children":
					case "dangerouslySetInnerHTML":
						if (p != null) throw Error(i(137, t));
						break;
					default: op(e, t, u, p, r, m);
				}
				return;
			default: if (_n(t)) {
				for (var _ in n) p = n[_], n.hasOwnProperty(_) && p !== void 0 && !r.hasOwnProperty(_) && sp(e, t, _, void 0, r, p);
				for (d in r) p = r[d], m = n[d], !r.hasOwnProperty(d) || p === m || p === void 0 && m === void 0 || sp(e, t, d, p, r, m);
				return;
			}
		}
		for (var v in n) p = n[v], n.hasOwnProperty(v) && p != null && !r.hasOwnProperty(v) && op(e, t, v, null, r, p);
		for (f in r) p = r[f], m = n[f], !r.hasOwnProperty(f) || p === m || p == null && m == null || op(e, t, f, p, r, m);
	}
	function dp(e) {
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
	function fp() {
		if (typeof performance.getEntriesByType == "function") {
			for (var e = 0, t = 0, n = performance.getEntriesByType("resource"), r = 0; r < n.length; r++) {
				var i = n[r], a = i.transferSize, o = i.initiatorType, s = i.duration;
				if (a && s && dp(o)) {
					for (o = 0, s = i.responseEnd, r += 1; r < n.length; r++) {
						var c = n[r], l = c.startTime;
						if (l > s) break;
						var u = c.transferSize, d = c.initiatorType;
						u && dp(d) && (c = c.responseEnd, o += u * (c < s ? 1 : (s - l) / (c - l)));
					}
					if (--r, t += 8 * (a + o) / (i.duration / 1e3), e++, 10 < e) break;
				}
			}
			if (0 < e) return t / e / 1e6;
		}
		return navigator.connection && (e = navigator.connection.downlink, typeof e == "number") ? e : 5;
	}
	var pp = null, mp = null;
	function hp(e) {
		return e.nodeType === 9 ? e : e.ownerDocument;
	}
	function gp(e) {
		switch (e) {
			case "http://www.w3.org/2000/svg": return 1;
			case "http://www.w3.org/1998/Math/MathML": return 2;
			default: return 0;
		}
	}
	function _p(e, t) {
		if (e === 0) switch (t) {
			case "svg": return 1;
			case "math": return 2;
			default: return 0;
		}
		return e === 1 && t === "foreignObject" ? 0 : e;
	}
	function vp(e, t, n, r) {
		return n = hp(n).createElement(e), n[Et] = r, n[Dt] = t, cp(n, e, t), Bt(n), n;
	}
	function yp(e, t) {
		return e === "textarea" || e === "noscript" || typeof t.children == "string" || typeof t.children == "number" || typeof t.children == "bigint" || typeof t.dangerouslySetInnerHTML == "object" && t.dangerouslySetInnerHTML !== null && t.dangerouslySetInnerHTML.__html != null;
	}
	var bp = null;
	function xp() {
		var e = window.event;
		return e && e.type === "popstate" ? e !== bp && (bp = e, !0) : (bp = null, !1);
	}
	var Sp = typeof setTimeout == "function" ? setTimeout : void 0, Cp = typeof clearTimeout == "function" ? clearTimeout : void 0, wp = typeof Promise == "function" ? Promise : void 0, Tp = typeof requestAnimationFrame == "function" ? requestAnimationFrame : Sp, Ep = typeof queueMicrotask == "function" ? queueMicrotask : wp === void 0 ? Sp : function(e) {
		return wp.resolve(null).then(e).catch(Dp);
	};
	function Dp(e) {
		setTimeout(function() {
			throw e;
		});
	}
	function Op(e) {
		return e === "head";
	}
	function kp(e, t) {
		var n = t, r = 0;
		do {
			var i = n.nextSibling;
			if (e.removeChild(n), i && i.nodeType === 8) {
				if (n = i.data, n === "/$" || n === "/&") {
					if (r === 0) {
						e.removeChild(i), Jh(t);
						return;
					}
					r--;
				} else if (n === "$" || n === "$?" || n === "$~" || n === "$!" || n === "&") r++;
				else if (n === "html") Cm(e.ownerDocument.documentElement);
				else if (n === "head") {
					n = e.ownerDocument.head, Cm(n);
					for (var a = n.firstChild; a;) {
						var o = a.nextSibling, s = a.nodeName;
						a[Nt] || s === "SCRIPT" || s === "STYLE" || s === "LINK" && a.rel.toLowerCase() === "stylesheet" || n.removeChild(a), a = o;
					}
				} else n === "body" && Cm(e.ownerDocument.body);
			}
			n = i;
		} while (n);
		Jh(t);
	}
	function Ap(e, t) {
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
	function jp(e, t, n) {
		if (t = CSS.escape(t) === t ? t : "r-" + btoa(t).replace(/=/g, ""), e.style.viewTransitionName = t, n != null && (e.style.viewTransitionClass = n), n = getComputedStyle(e), n.display === "inline") {
			if (t = e.getClientRects(), t.length === 1) var r = 1;
			else for (var i = r = 0; i < t.length; i++) {
				var a = t[i];
				0 < a.width && 0 < a.height && r++;
			}
			r === 1 && (e = e.style, e.display = t.length === 1 ? "inline-block" : "block", e.marginTop = "-" + n.paddingTop, e.marginBottom = "-" + n.paddingBottom);
		}
	}
	function Mp(e, t) {
		e = e.style, t = t.style;
		var n = t == null ? null : t.hasOwnProperty("viewTransitionName") ? t.viewTransitionName : t.hasOwnProperty("view-transition-name") ? t["view-transition-name"] : null;
		e.viewTransitionName = n == null || typeof n == "boolean" ? "" : ("" + n).trim(), n = t == null ? null : t.hasOwnProperty("viewTransitionClass") ? t.viewTransitionClass : t.hasOwnProperty("view-transition-class") ? t["view-transition-class"] : null, e.viewTransitionClass = n == null || typeof n == "boolean" ? "" : ("" + n).trim(), e.display === "inline-block" && (t == null ? e.display = e.margin = "" : (n = t.display, e.display = n == null || typeof n == "boolean" ? "" : n, n = t.margin, n == null ? (n = t.hasOwnProperty("marginTop") ? t.marginTop : t["margin-top"], e.marginTop = n == null || typeof n == "boolean" ? "" : n, t = t.hasOwnProperty("marginBottom") ? t.marginBottom : t["margin-bottom"], e.marginBottom = t == null || typeof t == "boolean" ? "" : t) : e.margin = n));
	}
	function Np(e, t, n) {
		return n = n.ownerDocument.defaultView, {
			rect: e,
			abs: t.position === "absolute" || t.position === "fixed",
			clip: t.clipPath !== "none" || t.overflow !== "visible" || t.filter !== "none" || t.mask !== "none" || t.mask !== "none" || t.borderRadius !== "0px",
			view: 0 <= e.bottom && 0 <= e.right && e.top <= n.innerHeight && e.left <= n.innerWidth
		};
	}
	function Pp(e) {
		return Np(e.getBoundingClientRect(), getComputedStyle(e), e);
	}
	function Fp(e) {
		var t = e.getBoundingClientRect();
		t = new DOMRect(t.x + 2e4, t.y + 2e4, t.width, t.height);
		var n = getComputedStyle(e);
		return Np(t, n, e);
	}
	function Ip(e) {
		return e.documentElement.clientHeight;
	}
	function Lp(e) {
		this.addEventListener("load", e), this.addEventListener("error", e);
	}
	function Rp(e, t, n, r, i, a, o, s, c) {
		var l = t.nodeType === 9 ? t : t.ownerDocument;
		try {
			var u = l.startViewTransition({
				update: function() {
					var t = l.defaultView, n = t.navigation && t.navigation.transition, o = l.fonts.status;
					r();
					var s = [];
					if (o === "loaded" && (Ip(l), l.fonts.status === "loading" && s.push(l.fonts.ready)), o = s.length, e !== null) for (var c = e.suspenseyImages, u = 0, d = 0; d < c.length; d++) {
						var f = c[d];
						if (!f.complete) {
							var p = f.getBoundingClientRect();
							if (0 < p.bottom && 0 < p.right && p.top < t.innerHeight && p.left < t.innerWidth) {
								if (u += nh(f), u > ah) {
									s.length = o;
									break;
								}
								f = new Promise(Lp.bind(f)), s.push(f);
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
	function zp(e, t) {
		this._scope = document.documentElement, this._selector = "::view-transition-" + e + "(" + t + ")";
	}
	zp.prototype.animate = function(e, t) {
		return t = typeof t == "number" ? { duration: t } : D({}, t), t.pseudoElement = this._selector, this._scope.animate(e, t);
	}, zp.prototype.getAnimations = function() {
		for (var e = this._scope, t = this._selector, n = e.getAnimations({ subtree: !0 }), r = [], i = 0; i < n.length; i++) {
			var a = n[i].effect;
			a !== null && a.target === e && a.pseudoElement === t && r.push(n[i]);
		}
		return r;
	}, zp.prototype.getComputedStyle = function() {
		return getComputedStyle(this._scope, this._selector);
	};
	function Bp(e) {
		return {
			name: e,
			group: new zp("group", e),
			imagePair: new zp("image-pair", e),
			old: new zp("old", e),
			new: new zp("new", e)
		};
	}
	function Vp(e) {
		this._fragmentFiber = e, this._observers = this._eventListeners = null;
	}
	Vp.prototype.addEventListener = function(e, t, n) {
		var r = null, i = null;
		if (!(n != null && typeof n != "boolean" && (r = n.signal || null, r !== null && r.aborted))) {
			this._eventListeners === null && (this._eventListeners = []);
			var a = this._eventListeners;
			if (Kp(a, e, t, n) === -1) {
				var o = this, s = t;
				n != null && typeof n != "boolean" && !0 === n.once && (s = function(r) {
					o.removeEventListener(e, t, n), typeof t == "function" ? t.call(this, r) : t.handleEvent(r);
				}), r !== null && (i = o.removeEventListener.bind(o, e, t, n), r.addEventListener("abort", i, { once: !0 }), i = r.removeEventListener.bind(r, "abort", i)), r = Wp(n), a.push({
					type: e,
					listener: t,
					optionsOrUseCapture: n,
					attachedListener: s,
					cleanup: i
				}), p(this._fragmentFiber.child, !1, Hp, e, s, r);
			}
			this._eventListeners = a;
		}
	};
	function Hp(e, t, n, r) {
		return b(e).addEventListener(t, n, r), !1;
	}
	Vp.prototype.removeEventListener = function(e, t, n) {
		var r = this._eventListeners;
		if (r !== null && (t = Kp(r, e, t, n), t !== -1)) {
			var i = r[t];
			n = i.attachedListener;
			var a = i.cleanup;
			i = Wp(i.optionsOrUseCapture), p(this._fragmentFiber.child, !1, Up, e, n, i), r.splice(t, 1), a !== null && a();
		}
	};
	function Up(e, t, n, r) {
		return b(e).removeEventListener(t, n, r), !1;
	}
	function Wp(e) {
		return e != null && typeof e != "boolean" && (!0 === e.once || e.signal instanceof AbortSignal) ? {
			capture: e.capture,
			passive: e.passive
		} : e;
	}
	function Gp(e) {
		return e == null ? "c=0" : typeof e == "boolean" ? "c=" + (e ? "1" : "0") : "c=" + (e.capture ? "1" : "0");
	}
	function Kp(e, t, n, r) {
		if (e.length === 0) return -1;
		r = Gp(r);
		for (var i = 0; i < e.length; i++) {
			var a = e[i];
			if (a.type === t && a.listener === n && Gp(a.optionsOrUseCapture) === r) return i;
		}
		return -1;
	}
	Vp.prototype.dispatchEvent = function(e) {
		var t = h(this._fragmentFiber);
		if (t === null) return !0;
		t = b(t);
		var n = this._eventListeners;
		if (n !== null && 0 < n.length || !e.bubbles) {
			var r = t.nodeType === 9 ? t.createComment("") : document.createTextNode("");
			if (n) for (var i = 0; i < n.length; i++) {
				var a = n[i];
				r.addEventListener(a.type, a.attachedListener, Wp(a.optionsOrUseCapture));
			}
			if (t.appendChild(r), e = r.dispatchEvent(e), n) for (i = 0; i < n.length; i++) a = n[i], r.removeEventListener(a.type, a.attachedListener, Wp(a.optionsOrUseCapture));
			return t.removeChild(r), e;
		}
		return t.dispatchEvent(e);
	}, Vp.prototype.focus = function(e) {
		p(this._fragmentFiber.child, !0, qp, e, void 0, void 0);
	};
	function qp(e, t) {
		return e.tag !== 6 && (e = b(e), ym(e, t));
	}
	Vp.prototype.focusLast = function(e) {
		var t = [];
		p(this._fragmentFiber.child, !0, Jp, t, void 0, void 0);
		for (var n = t.length - 1; 0 <= n && !qp(t[n], e); n--);
	};
	function Jp(e, t) {
		return t.push(e), !1;
	}
	Vp.prototype.blur = function() {
		var e = h(this._fragmentFiber);
		e !== null && (e = b(e), e = hp(e).activeElement, e !== null && p(this._fragmentFiber.child, !1, Yp, e, void 0, void 0));
	};
	function Yp(e, t) {
		return e.tag !== 6 && (e = b(e), e === t || e.contains(t) ? (t.blur(), !0) : !1);
	}
	Vp.prototype.observeUsing = function(e) {
		this._observers === null && (this._observers = /* @__PURE__ */ new Set()), this._observers.add(e), p(this._fragmentFiber.child, !1, Xp, e, void 0, void 0);
	};
	function Xp(e, t) {
		return e.tag === 6 || (e = b(e), t.observe(e)), !1;
	}
	Vp.prototype.unobserveUsing = function(e) {
		var t = this._observers;
		if (t !== null && t.has(e)) {
			t.delete(e), p(this._fragmentFiber.child, !1, Zp, e, void 0, void 0);
			for (var n = t = 0; n < Qp.length; n++) {
				var r = Qp[n];
				r.fragmentInstance === this && r.observer === e ? e.unobserve(r.instance) : Qp[t++] = r;
			}
			Qp.length = t;
		}
	};
	function Zp(e, t) {
		return e.tag === 6 || (e = b(e), t.unobserve(e)), !1;
	}
	var Qp = [], $p = !1;
	function em(e, t, n) {
		Qp.push({
			fragmentInstance: e,
			observer: t,
			instance: n
		}), $p || ($p = !0, bm(function() {
			$p = !1;
			var e = Qp;
			Qp = [];
			for (var t = 0; t < e.length; t++) {
				var n = e[t];
				n.observer.unobserve(n.instance);
			}
		}));
	}
	Vp.prototype.getClientRects = function() {
		var e = [];
		return p(this._fragmentFiber.child, !1, tm, e, void 0, void 0), e;
	};
	function tm(e, t) {
		if (e.tag === 6) {
			e = e.stateNode;
			var n = e.ownerDocument.createRange();
			n.selectNodeContents(e), t.push.apply(t, n.getClientRects());
		} else e = b(e), t.push.apply(t, e.getClientRects());
		return !1;
	}
	Vp.prototype.getRootNode = function(e) {
		var t = h(this._fragmentFiber);
		return t === null ? this : b(t).getRootNode(e);
	}, Vp.prototype.compareDocumentPosition = function(e) {
		var t = h(this._fragmentFiber);
		if (t === null) return Node.DOCUMENT_POSITION_DISCONNECTED;
		var n = [];
		p(this._fragmentFiber.child, !1, Jp, n, void 0, void 0);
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
		return s = r && a && o & Node.DOCUMENT_POSITION_FOLLOWING && s & Node.DOCUMENT_POSITION_PRECEDING, t = r && t === e || a && i === e || c || s ? Node.DOCUMENT_POSITION_CONTAINED_BY : !r && t === e || !a && i === e ? Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC : o, t & Node.DOCUMENT_POSITION_DISCONNECTED || t & Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC || nm(t, this._fragmentFiber, n[0], n[n.length - 1], e) ? t : Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC;
	};
	function nm(e, t, n, r, i) {
		var a = It(i);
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
				for (a = t, t = h(t); a !== null;) {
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
		return e & Node.DOCUMENT_POSITION_PRECEDING ? ((t = !!a) && !(t = a === n) && (t = E(n, a, T), t === null ? t = !1 : (p(t, !0, C, a, n), a = x, x = null, t = a !== null)), t) : e & Node.DOCUMENT_POSITION_FOLLOWING ? ((t = !!a) && !(t = a === r) && (t = E(r, a, T), t === null ? t = !1 : (p(t, !0, w, a, r), a = x, S = x = null, t = a !== null)), t) : !1;
	}
	function rm(e, t) {
		var n = e.ownerDocument.createRange();
		n.selectNodeContents(e), e = n.getBoundingClientRect(), window.scrollTo(window.scrollX + e.left, t ? window.scrollY + e.top : window.scrollY + e.bottom - window.innerHeight);
	}
	Vp.prototype.scrollIntoView = function(e) {
		if (typeof e == "object") throw Error(i(566));
		var t = [];
		p(this._fragmentFiber.child, !1, Jp, t, void 0, void 0);
		var n = !1 !== e;
		if (t.length === 0) {
			var r = v(this._fragmentFiber);
			if (r = n ? r[1] || r[0] || h(this._fragmentFiber) : r[0] || r[1], r === null) return;
			if (r.tag === 6) {
				e = b(r), rm(e, n);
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
			a.tag === 6 ? (a = b(a), rm(a, n)) : b(a).scrollIntoView(e), r += n ? -1 : 1;
		}
	};
	function im(e, t) {
		return e = b(e), am(e, t), !1;
	}
	function am(e, t) {
		e.reactFragments ?? (e.reactFragments = /* @__PURE__ */ new Set()), e.reactFragments.add(t);
	}
	function om(e, t) {
		var n = t._eventListeners;
		if (n !== null) for (var r = 0; r < n.length; r++) {
			var i = n[r];
			e.addEventListener(i.type, i.attachedListener, Wp(i.optionsOrUseCapture));
		}
		e.nodeType !== 3 && (n = t._observers, n !== null && n.forEach(function(n) {
			for (var r = 0, i = 0; i < Qp.length; i++) {
				var a = Qp[i];
				(a.fragmentInstance !== t || a.observer !== n || a.instance !== e) && (Qp[r++] = a);
			}
			Qp.length = r, n.observe(e);
		}), am(e, t));
	}
	function sm(e, t) {
		var n = t._eventListeners;
		if (n !== null) for (var r = 0; r < n.length; r++) {
			var i = n[r];
			e.removeEventListener(i.type, i.attachedListener, Wp(i.optionsOrUseCapture));
		}
		e.nodeType !== 3 && (n = t._observers, n !== null && n.forEach(function(n) {
			typeof n.rootMargin == "string" ? em(t, n, e) : n.unobserve(e);
		}), e.reactFragments != null && e.reactFragments.delete(t));
	}
	function cm(e) {
		var t = e.firstChild;
		for (t && t.nodeType === 10 && (t = t.nextSibling); t;) {
			var n = t;
			switch (t = t.nextSibling, n.nodeName) {
				case "HTML":
				case "HEAD":
				case "BODY":
					cm(n), Ft(n);
					continue;
				case "SCRIPT":
				case "STYLE": continue;
				case "LINK": if (n.rel.toLowerCase() === "stylesheet") continue;
			}
			e.removeChild(n);
		}
	}
	function lm(e, t, n, r) {
		for (; e.nodeType === 1;) {
			var i = n;
			if (e.nodeName.toLowerCase() !== t.toLowerCase()) {
				if (!r && (e.nodeName !== "INPUT" || e.type !== "hidden")) break;
			} else if (!r) {
				if (t === "input" && e.type === "hidden") {
					var a = i.name == null ? null : "" + i.name;
					if (i.type === "hidden" && e.getAttribute("name") === a) return e;
				} else return e;
			} else if (!e[Nt]) switch (t) {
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
			if (e = hm(e.nextSibling), e === null) break;
		}
		return null;
	}
	function um(e, t, n) {
		if (t === "") return null;
		for (; e.nodeType !== 3;) if ((e.nodeType !== 1 || e.nodeName !== "INPUT" || e.type !== "hidden") && !n || (e = hm(e.nextSibling), e === null)) return null;
		return e;
	}
	function dm(e, t) {
		for (; e.nodeType !== 8;) if ((e.nodeType !== 1 || e.nodeName !== "INPUT" || e.type !== "hidden") && !t || (e = hm(e.nextSibling), e === null)) return null;
		return e;
	}
	function fm(e) {
		return e.data === "$?" || e.data === "$~";
	}
	function pm(e) {
		return e.data === "$!" || e.data === "$?" && e.ownerDocument.readyState !== "loading";
	}
	function mm(e, t) {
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
	function hm(e) {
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
	var gm = null;
	function _m(e) {
		e = e.nextSibling;
		for (var t = 0; e;) {
			if (e.nodeType === 8) {
				var n = e.data;
				if (n === "/$" || n === "/&") {
					if (t === 0) return hm(e.nextSibling);
					t--;
				} else n !== "$" && n !== "$!" && n !== "$?" && n !== "$~" && n !== "&" || t++;
			}
			e = e.nextSibling;
		}
		return null;
	}
	function vm(e) {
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
	function ym(e, t) {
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
	function bm(e) {
		Tp(function() {
			Tp(function(t) {
				return e(t);
			});
		});
	}
	function xm(e, t, n) {
		switch (t = hp(n), e) {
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
	function Sm(e, t, n) {
		for (var r in n) {
			var i = n[r];
			n.hasOwnProperty(r) && i != null && op(e, t, r, null, lp, i);
		}
		n.dangerouslySetInnerHTML != null && (e.textContent = ""), e.onclick === xn && (e.onclick = null), Ft(e);
	}
	function Cm(e) {
		for (var t = e.attributes; t.length;) e.removeAttributeNode(t[0]);
		Ft(e);
	}
	var wm = /* @__PURE__ */ new Map(), Tm = /* @__PURE__ */ new Set();
	function Em(e) {
		if (typeof e.getRootNode == "function") {
			var t = e.getRootNode();
			if (t.nodeType === 9 || t.nodeType === 11) return t;
		}
		return e.nodeType === 9 ? e : e.ownerDocument;
	}
	var Dm = P.d;
	P.d = {
		f: Om,
		r: km,
		D: Mm,
		C: Nm,
		L: Pm,
		m: Fm,
		X: Lm,
		S: Im,
		M: Rm
	};
	function Om() {
		var e = Dm.f(), t = Ud();
		return e || t;
	}
	function km(e) {
		var t = Lt(e);
		t !== null && t.tag === 5 && t.type === "form" ? ac(t) : Dm.r(e);
	}
	var Am = typeof document > "u" ? null : document;
	function jm(e, t, n) {
		var r = Am;
		if (r && typeof t == "string" && t) {
			var i = sn(t);
			i = "link[rel=\"" + e + "\"][href=\"" + i + "\"]", typeof n == "string" && (i += "[crossorigin=\"" + n + "\"]"), Tm.has(i) || (Tm.add(i), e = {
				rel: e,
				crossOrigin: n,
				href: t
			}, r.querySelector(i) === null && (t = r.createElement("link"), cp(t, "link", e), Bt(t), r.head.appendChild(t)));
		}
	}
	function Mm(e) {
		Dm.D(e), jm("dns-prefetch", e, null);
	}
	function Nm(e, t) {
		Dm.C(e, t), jm("preconnect", e, t);
	}
	function Pm(e, t, n) {
		Dm.L(e, t, n);
		var r = Am;
		if (r && e && t) {
			var i = "link[rel=\"preload\"][as=\"" + sn(t) + "\"]";
			t === "image" && n && n.imageSrcSet ? (i += "[imagesrcset=\"" + sn(n.imageSrcSet) + "\"]", typeof n.imageSizes == "string" && (i += "[imagesizes=\"" + sn(n.imageSizes) + "\"]")) : i += "[href=\"" + sn(e) + "\"]";
			var a = i;
			switch (t) {
				case "style":
					a = Bm(e);
					break;
				case "script": a = Wm(e);
			}
			if (!(wm.has(a) || (e = D({
				rel: "preload",
				href: t === "image" && n && n.imageSrcSet ? void 0 : e,
				as: t
			}, n), wm.set(a, e), r.querySelector(i) !== null || t === "style" && r.querySelector(Vm(a)) || t === "script" && r.querySelector(Gm(a))))) {
				var o = r.createElement("link");
				cp(o, "link", e), t === "style" && (o[Pt] = !0, o.onload = o.onerror = function() {
					Vt(o);
				}), Bt(o), r.head.appendChild(o);
			}
		}
	}
	function Fm(e, t) {
		Dm.m(e, t);
		var n = Am;
		if (n && e) {
			var r = t && typeof t.as == "string" ? t.as : "script", i = "link[rel=\"modulepreload\"][as=\"" + sn(r) + "\"][href=\"" + sn(e) + "\"]", a = i;
			switch (r) {
				case "audioworklet":
				case "paintworklet":
				case "serviceworker":
				case "sharedworker":
				case "worker":
				case "script": a = Wm(e);
			}
			if (!wm.has(a) && (e = D({
				rel: "modulepreload",
				href: e
			}, t), wm.set(a, e), n.querySelector(i) === null)) {
				switch (r) {
					case "audioworklet":
					case "paintworklet":
					case "serviceworker":
					case "sharedworker":
					case "worker":
					case "script": if (n.querySelector(Gm(a))) return;
				}
				r = n.createElement("link"), cp(r, "link", e), Bt(r), n.head.appendChild(r);
			}
		}
	}
	function Im(e, t, n) {
		Dm.S(e, t, n);
		var r = Am;
		if (r && e) {
			var i = zt(r).hoistableStyles, a = Bm(e);
			t = t || "default";
			var o = i.get(a);
			if (!o) {
				var s = {
					loading: 0,
					preload: null
				};
				if (o = r.querySelector(Vm(a))) s.loading = 5;
				else {
					e = D({
						rel: "stylesheet",
						href: e,
						"data-precedence": t
					}, n), (n = wm.get(a)) && Jm(e, n);
					var c = o = r.createElement("link");
					Bt(c), cp(c, "link", e), c._p = new Promise(function(e, t) {
						c.onload = e, c.onerror = t;
					}), c.addEventListener("load", function() {
						s.loading |= 1;
					}), c.addEventListener("error", function() {
						s.loading |= 2;
					}), s.loading |= 4, qm(o, t, r);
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
	function Lm(e, t) {
		Dm.X(e, t);
		var n = Am;
		if (n && e) {
			var r = zt(n).hoistableScripts, i = Wm(e), a = r.get(i);
			a || (a = n.querySelector(Gm(i)), a || (e = D({
				src: e,
				async: !0
			}, t), (t = wm.get(i)) && Ym(e, t), a = n.createElement("script"), Bt(a), cp(a, "link", e), n.head.appendChild(a)), a = {
				type: "script",
				instance: a,
				count: 1,
				state: null
			}, r.set(i, a));
		}
	}
	function Rm(e, t) {
		Dm.M(e, t);
		var n = Am;
		if (n && e) {
			var r = zt(n).hoistableScripts, i = Wm(e), a = r.get(i);
			a || (a = n.querySelector(Gm(i)), a || (e = D({
				src: e,
				async: !0,
				type: "module"
			}, t), (t = wm.get(i)) && Ym(e, t), a = n.createElement("script"), Bt(a), cp(a, "link", e), n.head.appendChild(a)), a = {
				type: "script",
				instance: a,
				count: 1,
				state: null
			}, r.set(i, a));
		}
	}
	function zm(e, t, n, r) {
		var a = (a = Ee.current) ? Em(a) : null;
		if (!a) throw Error(i(446));
		switch (e) {
			case "meta":
			case "title": return null;
			case "style": return typeof n.precedence == "string" && typeof n.href == "string" ? (n = Bm(n.href), t = zt(a).hoistableStyles, r = t.get(n), r || (r = {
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
					e = Bm(n.href);
					var o = zt(a).hoistableStyles, s = o.get(e);
					if (s || (a = a.ownerDocument || a, s = {
						type: "stylesheet",
						instance: null,
						count: 0,
						state: {
							loading: 0,
							preload: null
						}
					}, o.set(e, s), (o = a.querySelector(Vm(e))) ? o._p || (s.instance = o, s.state.loading = 5) : (o = wm.get(e), o || (o = {
						rel: "preload",
						as: "style",
						href: n.href,
						crossOrigin: n.crossOrigin,
						integrity: n.integrity,
						media: n.media,
						hrefLang: n.hrefLang,
						referrerPolicy: n.referrerPolicy
					}, wm.set(e, o)), Um(a, e, o, s.state))), t && r === null) throw Error(i(528, ""));
					return s;
				}
				if (t && r !== null) throw Error(i(529, ""));
				return null;
			case "script": return t = n.async, n = n.src, typeof n == "string" && t && typeof t != "function" && typeof t != "symbol" ? (n = Wm(n), t = zt(a).hoistableScripts, r = t.get(n), r || (r = {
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
	function Bm(e) {
		return "href=\"" + sn(e) + "\"";
	}
	function Vm(e) {
		return "link[rel=\"stylesheet\"][" + e + "]";
	}
	function Hm(e) {
		return D({}, e, {
			"data-precedence": e.precedence,
			precedence: null
		});
	}
	function Um(e, t, n, r) {
		if (t = e.querySelector("link[rel=\"preload\"][as=\"style\"][" + t + "]")) {
			if (!0 !== t[Pt]) {
				r.loading = 1;
				return;
			}
		} else t = e.createElement("link"), t[Pt] = !0, t.onload = t.onerror = Vt.bind(null, t), cp(t, "link", n), Bt(t), e.head.appendChild(t);
		r.preload = t, t.addEventListener("load", function() {
			return r.loading |= 1;
		}), t.addEventListener("error", function() {
			return r.loading |= 2;
		});
	}
	function Wm(e) {
		return "[src=\"" + sn(e) + "\"]";
	}
	function Gm(e) {
		return "script[async]" + e;
	}
	function Km(e, t, n) {
		if (t.count++, t.instance === null) switch (t.type) {
			case "style":
				var r = e.querySelector("style[data-href~=\"" + sn(n.href) + "\"]");
				if (r) return t.instance = r, Bt(r), r;
				var a = D({}, n, {
					"data-href": n.href,
					"data-precedence": n.precedence,
					href: null,
					precedence: null
				});
				return r = (e.ownerDocument || e).createElement("style"), Bt(r), cp(r, "style", a), qm(r, n.precedence, e), t.instance = r;
			case "stylesheet":
				a = Bm(n.href);
				var o = e.querySelector(Vm(a));
				if (o) return t.state.loading |= 4, t.instance = o, Bt(o), o;
				r = Hm(n), (a = wm.get(a)) && Jm(r, a), o = (e.ownerDocument || e).createElement("link"), Bt(o);
				var s = o;
				return s._p = new Promise(function(e, t) {
					s.onload = e, s.onerror = t;
				}), cp(o, "link", r), t.state.loading |= 4, qm(o, n.precedence, e), t.instance = o;
			case "script": return o = Wm(n.src), (a = e.querySelector(Gm(o))) ? (t.instance = a, Bt(a), a) : (r = n, (a = wm.get(o)) && (r = D({}, n), Ym(r, a)), e = e.ownerDocument || e, a = e.createElement("script"), Bt(a), cp(a, "link", r), e.head.appendChild(a), t.instance = a);
			case "void": return null;
			default: throw Error(i(443, t.type));
		}
		else t.type === "stylesheet" && !(t.state.loading & 4) && (r = t.instance, t.state.loading |= 4, qm(r, n.precedence, e));
		return t.instance;
	}
	function qm(e, t, n) {
		for (var r = n.querySelectorAll("link[rel=\"stylesheet\"][data-precedence],style[data-precedence]"), i = r.length ? r[r.length - 1] : null, a = i, o = 0; o < r.length; o++) {
			var s = r[o];
			if (s.dataset.precedence === t) a = s;
			else if (a !== i) break;
		}
		a ? a.parentNode.insertBefore(e, a.nextSibling) : (t = n.nodeType === 9 ? n.head : n, t.insertBefore(e, t.firstChild));
	}
	function Jm(e, t) {
		e.crossOrigin ?? (e.crossOrigin = t.crossOrigin), e.referrerPolicy ?? (e.referrerPolicy = t.referrerPolicy), e.title ?? (e.title = t.title);
	}
	function Ym(e, t) {
		e.crossOrigin ?? (e.crossOrigin = t.crossOrigin), e.referrerPolicy ?? (e.referrerPolicy = t.referrerPolicy), e.integrity ?? (e.integrity = t.integrity);
	}
	var Xm = null;
	function Zm(e, t, n) {
		if (Xm === null) {
			var r = /* @__PURE__ */ new Map(), i = Xm = /* @__PURE__ */ new Map();
			i.set(n, r);
		} else i = Xm, r = i.get(n), r || (r = /* @__PURE__ */ new Map(), i.set(n, r));
		if (r.has(e)) return r;
		for (r.set(e, null), n = n.getElementsByTagName(e), i = 0; i < n.length; i++) {
			var a = n[i];
			if (!(a[Nt] || a[Et] || e === "link" && a.getAttribute("rel") === "stylesheet") && a.namespaceURI !== "http://www.w3.org/2000/svg") {
				var o = a.getAttribute(t) || "";
				o = e + o;
				var s = r.get(o);
				s ? s.push(a) : r.set(o, [a]);
			}
		}
		return r;
	}
	function Qm(e, t, n) {
		e = e.ownerDocument || e, e.head.insertBefore(n, t === "title" ? e.querySelector("head > title") : null);
	}
	function $m(e, t, n) {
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
	function eh(e, t) {
		return e === "img" && t.src != null && t.src !== "" && t.onLoad == null && t.loading !== "lazy";
	}
	function th(e) {
		return !(e.type === "stylesheet" && !(e.state.loading & 3));
	}
	function nh(e) {
		return (e.width || 100) * (e.height || 100) * (typeof devicePixelRatio == "number" ? devicePixelRatio : 1) * .25;
	}
	function rh(e, t) {
		typeof t.decode == "function" && (e.imgCount++, t.complete || (e.imgBytes += nh(t), e.suspenseyImages.push(t)), e = lh.bind(e), t.decode().then(e, e));
	}
	function ih(e, t, n, r) {
		if (n.type === "stylesheet" && (typeof r.media != "string" || !1 !== matchMedia(r.media).matches) && !(n.state.loading & 4)) {
			if (n.instance === null) {
				var i = Bm(r.href), a = t.querySelector(Vm(i));
				if (a) {
					t = a._p, typeof t == "object" && t && typeof t.then == "function" && (e.count++, e = ch.bind(e), t.then(e, e)), n.state.loading |= 4, n.instance = a, Bt(a);
					return;
				}
				a = t.ownerDocument || t, r = Hm(r), (i = wm.get(i)) && Jm(r, i), a = a.createElement("link"), Bt(a);
				var o = a;
				o._p = new Promise(function(e, t) {
					o.onload = e, o.onerror = t;
				}), cp(a, "link", r), n.instance = a;
			}
			e.stylesheets === null && (e.stylesheets = /* @__PURE__ */ new Map()), e.stylesheets.set(n, t), (t = n.state.preload) && !(n.state.loading & 3) && (e.count++, n = ch.bind(e), t.addEventListener("load", n), t.addEventListener("error", n));
		}
	}
	var ah = 0;
	function oh(e, t) {
		return e.stylesheets && e.count === 0 && dh(e, e.stylesheets), 0 < e.count || 0 < e.imgCount ? function(n) {
			var r = setTimeout(function() {
				if (e.stylesheets && dh(e, e.stylesheets), e.unsuspend) {
					var t = e.unsuspend;
					e.unsuspend = null, t();
				}
			}, 6e4 + t);
			0 < e.imgBytes && ah === 0 && (ah = 62500 * fp());
			var i = setTimeout(function() {
				if (e.waitingForImages = !1, e.count === 0 && (e.stylesheets && dh(e, e.stylesheets), e.unsuspend)) {
					var t = e.unsuspend;
					e.unsuspend = null, t();
				}
			}, (e.imgBytes > ah ? 50 : 800) + t);
			return e.unsuspend = n, function() {
				e.unsuspend = null, clearTimeout(r), clearTimeout(i);
			};
		} : null;
	}
	function sh(e) {
		if (e.count === 0 && (e.imgCount === 0 || !e.waitingForImages)) {
			if (e.stylesheets) dh(e, e.stylesheets);
			else if (e.unsuspend) {
				var t = e.unsuspend;
				e.unsuspend = null, t();
			}
		}
	}
	function ch() {
		this.count--, sh(this);
	}
	function lh() {
		this.imgCount--, sh(this);
	}
	var uh = null;
	function dh(e, t) {
		e.stylesheets = null, e.unsuspend !== null && (e.count++, uh = /* @__PURE__ */ new Map(), t.forEach(fh, e), uh = null, ch.call(e));
	}
	function fh(e, t) {
		if (!(t.state.loading & 4)) {
			var n = uh.get(e);
			if (n) var r = n.get(null);
			else {
				n = /* @__PURE__ */ new Map(), uh.set(e, n);
				for (var i = e.querySelectorAll("link[data-precedence],style[data-precedence]"), a = 0; a < i.length; a++) {
					var o = i[a];
					(o.nodeName === "LINK" || o.getAttribute("media") !== "not all") && (n.set(o.dataset.precedence, o), r = o);
				}
				r && n.set(null, r);
			}
			i = t.instance, o = i.getAttribute("data-precedence"), a = n.get(o) || r, a === r && n.set(null, i), n.set(o, i), this.count++, r = ch.bind(this), i.addEventListener("load", r), i.addEventListener("error", r), a ? a.parentNode.insertBefore(i, a.nextSibling) : (e = e.nodeType === 9 ? e.head : e, e.insertBefore(i, e.firstChild)), t.state.loading |= 4;
		}
	}
	var ph = {
		$$typeof: k,
		Provider: null,
		Consumer: null,
		_currentValue: ve,
		_currentValue2: ve,
		_threadCount: 0
	};
	function mh(e, t, n, r, i, a, o, s, c) {
		this.tag = 1, this.containerInfo = e, this.pingCache = this.current = this.pendingChildren = null, this.timeoutHandle = -1, this.callbackNode = this.next = this.pendingContext = this.context = this.cancelPendingCommit = null, this.callbackPriority = 0, this.expirationTimes = ht(-1), this.entangledLanes = this.shellSuspendCounter = this.errorRecoveryDisabledLanes = this.expiredLanes = this.warmLanes = this.pingedLanes = this.suspendedLanes = this.pendingLanes = 0, this.entanglements = ht(0), this.hiddenUpdates = ht(null), this.identifierPrefix = r, this.onUncaughtError = i, this.onCaughtError = a, this.onRecoverableError = o, this.pooledCache = null, this.pooledCacheLanes = 0, this.formState = c, this.transitionTypes = null, this.incompleteTransitions = /* @__PURE__ */ new Map();
	}
	function hh(e, t, n, r, i, a, o, s, c, l, u, d) {
		return e = new mh(e, t, n, o, c, l, u, d, s), t = 1, !0 === a && (t |= 24), a = Ni(3, null, null, t), e.current = a, a.stateNode = e, t = Na(), t.refCount++, e.pooledCache = t, t.refCount++, a.memoizedState = {
			element: r,
			isDehydrated: n,
			cache: t
		}, go(a), e;
	}
	function gh(e) {
		return e ? e = ji : ji;
	}
	function _h(e, t, n, r, i, a) {
		i = gh(i), r.context === null ? r.context = i : r.pendingContext = i, r = vo(t), r.payload = { element: n }, a = a === void 0 ? null : a, a !== null && (r.callback = a), n = yo(e, r, t), n !== null && (Rd(n, e, t), bo(n, e, t));
	}
	function vh(e, t) {
		if (e = e.memoizedState, e !== null && e.dehydrated !== null) {
			var n = e.retryLane;
			e.retryLane = n !== 0 && n < t ? n : t;
		}
	}
	function yh(e, t) {
		vh(e, t), (e = e.alternate) && vh(e, t);
	}
	function bh(e) {
		if (e.tag === 13 || e.tag === 31) {
			var t = Oi(e, 67108864);
			t !== null && Rd(t, e, 67108864), yh(e, 67108864);
		}
	}
	function xh(e) {
		if (e.tag === 13 || e.tag === 31) {
			var t = Fd();
			t = xt(t);
			var n = Oi(e, t);
			n !== null && Rd(n, e, t), yh(e, t);
		}
	}
	var Sh = !0;
	function Ch(e, t, n, r) {
		var i = N.T;
		N.T = null;
		var a = P.p;
		try {
			P.p = 2, Th(e, t, n, r);
		} finally {
			P.p = a, N.T = i;
		}
	}
	function wh(e, t, n, r) {
		var i = N.T;
		N.T = null;
		var a = P.p;
		try {
			P.p = 8, Th(e, t, n, r);
		} finally {
			P.p = a, N.T = i;
		}
	}
	function Th(e, t, n, r) {
		if (Sh) {
			var i = Eh(r);
			if (i === null) Zf(e, t, r, Dh, n), Rh(e, r);
			else if (Bh(i, e, t, n, r)) r.stopPropagation();
			else if (Rh(e, r), t & 4 && -1 < Lh.indexOf(e)) {
				for (; i !== null;) {
					var a = Lt(i);
					if (a !== null) switch (a.tag) {
						case 3:
							if (a = a.stateNode, a.current.memoizedState.isDehydrated) {
								var o = lt(a.pendingLanes);
								if (o !== 0) {
									var s = a;
									for (s.pendingLanes |= 2, s.entangledLanes |= 2; o;) {
										var c = 1 << 31 - nt(o);
										s.entanglements[1] |= c, o &= ~c;
									}
									jf(a), !(H & 6) && (bd = We() + 500, Mf(0, !1));
								}
							}
							break;
						case 31:
						case 13: s = Oi(a, 2), s !== null && Rd(s, a, 2), Ud(), yh(a, 2);
					}
					if (a = Eh(r), a === null && Zf(e, t, r, Dh, n), a === i) break;
					i = a;
				}
				i !== null && r.stopPropagation();
			} else Zf(e, t, r, null, n);
		}
	}
	function Eh(e) {
		return e = Cn(e), Oh(e);
	}
	var Dh = null;
	function Oh(e) {
		if (Dh = null, e = It(e), e !== null) {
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
		return Dh = e, null;
	}
	function kh(e) {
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
			case "message": switch (Ge()) {
				case Ke: return 2;
				case qe: return 8;
				case Je:
				case Ye: return 32;
				case Xe: return 268435456;
				default: return 32;
			}
			default: return 32;
		}
	}
	var Ah = !1, jh = null, Mh = null, Nh = null, Ph = /* @__PURE__ */ new Map(), Fh = /* @__PURE__ */ new Map(), Ih = [], Lh = "mousedown mouseup touchcancel touchend touchstart auxclick dblclick pointercancel pointerdown pointerup dragend dragstart drop compositionend compositionstart keydown keypress keyup input textInput copy cut paste click change contextmenu reset".split(" ");
	function Rh(e, t) {
		switch (e) {
			case "focusin":
			case "focusout":
				jh = null;
				break;
			case "dragenter":
			case "dragleave":
				Mh = null;
				break;
			case "mouseover":
			case "mouseout":
				Nh = null;
				break;
			case "pointerover":
			case "pointerout":
				Ph.delete(t.pointerId);
				break;
			case "gotpointercapture":
			case "lostpointercapture": Fh.delete(t.pointerId);
		}
	}
	function zh(e, t, n, r, i, a) {
		return e === null || e.nativeEvent !== a ? (e = {
			blockedOn: t,
			domEventName: n,
			eventSystemFlags: r,
			nativeEvent: a,
			targetContainers: [i]
		}, t !== null && (t = Lt(t), t !== null && bh(t)), e) : (e.eventSystemFlags |= r, t = e.targetContainers, i !== null && t.indexOf(i) === -1 && t.push(i), e);
	}
	function Bh(e, t, n, r, i) {
		switch (t) {
			case "focusin": return jh = zh(jh, e, t, n, r, i), !0;
			case "dragenter": return Mh = zh(Mh, e, t, n, r, i), !0;
			case "mouseover": return Nh = zh(Nh, e, t, n, r, i), !0;
			case "pointerover":
				var a = i.pointerId;
				return Ph.set(a, zh(Ph.get(a) || null, e, t, n, r, i)), !0;
			case "gotpointercapture": return a = i.pointerId, Fh.set(a, zh(Fh.get(a) || null, e, t, n, r, i)), !0;
		}
		return !1;
	}
	function Vh(e) {
		var t = It(e.target);
		if (t !== null) {
			var n = o(t);
			if (n !== null) {
				if (t = n.tag, t === 13) {
					if (t = s(n), t !== null) {
						e.blockedOn = t, wt(e.priority, function() {
							xh(n);
						});
						return;
					}
				} else if (t === 31) {
					if (t = c(n), t !== null) {
						e.blockedOn = t, wt(e.priority, function() {
							xh(n);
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
	function Hh(e) {
		if (e.blockedOn !== null) return !1;
		for (var t = e.targetContainers; 0 < t.length;) {
			var n = Eh(e.nativeEvent);
			if (n === null) {
				n = e.nativeEvent;
				var r = new n.constructor(n.type, n);
				Sn = r, n.target.dispatchEvent(r), Sn = null;
			} else return t = Lt(n), t !== null && bh(t), e.blockedOn = n, !1;
			t.shift();
		}
		return !0;
	}
	function Uh(e, t, n) {
		Hh(e) && n.delete(t);
	}
	function Wh() {
		Ah = !1, jh !== null && Hh(jh) && (jh = null), Mh !== null && Hh(Mh) && (Mh = null), Nh !== null && Hh(Nh) && (Nh = null), Ph.forEach(Uh), Fh.forEach(Uh);
	}
	function Gh(e, n) {
		e.blockedOn === n && (e.blockedOn = null, Ah || (Ah = !0, t.unstable_scheduleCallback(t.unstable_NormalPriority, Wh)));
	}
	var Kh = null;
	function qh(e) {
		Kh !== e && (Kh = e, t.unstable_scheduleCallback(t.unstable_NormalPriority, function() {
			Kh === e && (Kh = null);
			for (var t = 0; t < e.length; t += 3) {
				var n = e[t], r = e[t + 1], i = e[t + 2];
				if (typeof r != "function") {
					if (Oh(r || n) === null) continue;
					break;
				}
				var a = Lt(n);
				a !== null && (e.splice(t, 3), t -= 3, rc(a, {
					pending: !0,
					data: i,
					method: n.method,
					action: r
				}, r, i));
			}
		}));
	}
	function Jh(e) {
		function t(t) {
			return Gh(t, e);
		}
		jh !== null && Gh(jh, e), Mh !== null && Gh(Mh, e), Nh !== null && Gh(Nh, e), Ph.forEach(t), Fh.forEach(t);
		for (var n = 0; n < Ih.length; n++) {
			var r = Ih[n];
			r.blockedOn === e && (r.blockedOn = null);
		}
		for (; 0 < Ih.length && (n = Ih[0], n.blockedOn === null);) Vh(n), n.blockedOn === null && Ih.shift();
		if (n = (e.ownerDocument || e).$$reactFormReplay, n != null) for (r = 0; r < n.length; r += 3) {
			var i = n[r], a = n[r + 1], o = i[Dt] || null;
			if (typeof a == "function") o || qh(n);
			else if (o) {
				var s = null;
				if (a && a.hasAttribute("formAction")) {
					if (i = a, o = a[Dt] || null) s = o.formAction;
					else if (Oh(i) !== null) continue;
				} else s = o.action;
				typeof s == "function" ? n[r + 1] = s : (n.splice(r, 3), r -= 3), qh(n);
			}
		}
	}
	function Yh() {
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
	function Xh(e) {
		this._internalRoot = e;
	}
	Zh.prototype.render = Xh.prototype.render = function(e) {
		var t = this._internalRoot;
		if (t === null) throw Error(i(409));
		_h(t.current, Fd(), e, t, null, null);
	}, Zh.prototype.unmount = Xh.prototype.unmount = function() {
		var e = this._internalRoot;
		if (e !== null) {
			this._internalRoot = null;
			var t = e.containerInfo;
			_h(e.current, 2, null, e, null, null), Ud(), t[Ot] = null;
		}
	};
	function Zh(e) {
		this._internalRoot = e;
	}
	Zh.prototype.unstable_scheduleHydration = function(e) {
		if (e) {
			var t = Ct();
			e = {
				blockedOn: null,
				target: e,
				priority: t
			};
			for (var n = 0; n < Ih.length && t !== 0 && t < Ih[n].priority; n++);
			Ih.splice(n, 0, e), n === 0 && Vh(e);
		}
	};
	var Qh = n.version;
	if (Qh !== "19.3.1") throw Error(i(527, Qh, "19.3.1"));
	P.findDOMNode = function(e) {
		var t = e._reactInternals;
		if (t === void 0) throw typeof e.render == "function" ? Error(i(188)) : (e = Object.keys(e).join(","), Error(i(268, e)));
		return e = u(t), e = e === null ? null : d(e), e = e === null ? null : e.stateNode;
	};
	var $h = {
		bundleType: 0,
		version: "19.3.1",
		rendererPackageName: "react-dom",
		currentDispatcherRef: N,
		reconcilerVersion: "19.3.1"
	};
	if (typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ < "u") {
		var eg = __REACT_DEVTOOLS_GLOBAL_HOOK__;
		if (!eg.isDisabled && eg.supportsFiber) try {
			$e = eg.inject($h), et = eg;
		} catch {}
	}
	e.createRoot = function(e, t) {
		if (!a(e)) throw Error(i(299));
		var n = !1, r = "", o = Ec, s = Dc, c = Oc;
		return t != null && (!0 === t.unstable_strictMode && (n = !0), t.identifierPrefix !== void 0 && (r = t.identifierPrefix), t.onUncaughtError !== void 0 && (o = t.onUncaughtError), t.onCaughtError !== void 0 && (s = t.onCaughtError), t.onRecoverableError !== void 0 && (c = t.onRecoverableError)), t = hh(e, 1, !1, null, null, n, r, null, o, s, c, Yh), e[Ot] = t.current, Yf(e), new Xh(t);
	};
})), v = /* @__PURE__ */ s(((e, t) => {
	function n() {
		if (typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ < "u" && typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE == "function") try {
			__REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(n);
		} catch (e) {
			console.error(e);
		}
	}
	n(), t.exports = _();
})), y = /* @__PURE__ */ u(f(), 1), b = /* @__PURE__ */ u(f()), x = v(), S = (e) => (e.match(/\d+[xX]\d+|[A-Z]?[a-z]+|[A-Z]|\d+/g) ?? []).join("-").toLowerCase();
// node_modules/lucide-react/dist/esm/shared/src/utils/toLucideIconData.mjs
function C(e, t, n = []) {
	if (t == null) throw Error("[lucide]: iconNode is required when icon name is used");
	return {
		name: S(e),
		size: 24,
		node: t,
		...n.length > 0 ? { aliases: n } : {}
	};
}
// node_modules/lucide-react/dist/esm/shared/src/utils/toCamelCase.mjs
var w = (e) => {
	let t = "", n = !1;
	for (let r of e) r === "-" || r === "_" || r <= " " ? n = t.length > 0 : (t.length === 0 ? t += r.toLowerCase() : t += n ? r.toUpperCase() : r, n = !1);
	return t;
}, T = (e) => {
	let t = w(e);
	return t.charAt(0).toUpperCase() + t.slice(1);
}, E = (...e) => {
	let t = /* @__PURE__ */ new Set();
	for (let n of e) if (typeof n == "string") for (let e of n.split(/\s+/)) e && t.add(e);
	return [...t].join(" ");
}, D = {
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
function O(e) {
	return e != null;
}
function ee(e, t = {}) {
	let n = t.attributeNames ?? {}, r = (e) => n[e] ?? e, i = e.size ?? e.width ?? D.width, a = e.size ?? e.height ?? D.height, o = e.aliases?.filter((e) => typeof e == "string" && e.trim() !== "").map((e) => `lucide-${e}`) ?? [], s = [...e.name ? [`lucide-${e.name}`] : [], ...o], c = t.className?.split(" ").filter(Boolean) ?? [], l = t.includeDefaultClasses === !1 ? E(...c) : E("lucide", ...s, ...c), u = t.strokeWidth ?? D["stroke-width"];
	if (t.absoluteStrokeWidth) {
		let n = Number(u) * Number(e.size ?? e.width ?? D.width) / Number(t.size ?? t.width ?? D.width);
		Number.isFinite(n) && (u = n);
	}
	return [
		"svg",
		{
			...Object.entries(D).reduce((e, [t, n]) => (e[r(t)] = n, e), {}),
			..."color" in t && t.color && { [r("stroke")]: t.color },
			..."size" in t && O(t.size) && {
				[r("width")]: t.size,
				[r("height")]: t.size
			},
			..."width" in t && O(t.width) && { [r("width")]: t.width },
			..."height" in t && O(t.height) && { [r("height")]: t.height },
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
function te(e, t = {}) {
	return ee(e, {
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
var ne = (e) => {
	if (typeof e != "object" || !e) return !1;
	for (let t in e) if (Object.prototype.hasOwnProperty.call(e, t) && (t.startsWith("aria-") || t === "role" || t === "title") && e[t] != null) return !0;
	return !1;
}, re = (0, y.createContext)({}), ie = () => (0, y.useContext)(re), ae = (0, y.forwardRef)(({ color: e, size: t, width: n, height: r, strokeWidth: i, absoluteStrokeWidth: a, nonScalingStroke: o, className: s = "", children: c, iconNode: l = [], icon: u = {
	node: l,
	aliases: [],
	size: 24
}, ...d }, f) => {
	let { size: p = 24, strokeWidth: m = 2, absoluteStrokeWidth: h = !1, nonScalingStroke: g = !1, color: _ = "currentColor", className: v = "" } = ie() ?? {}, b = ne(d), [x, S, C = []] = te(u, {
		color: e ?? _,
		width: n ?? t ?? p,
		height: r ?? t ?? p,
		strokeWidth: i ?? m,
		absoluteStrokeWidth: a ?? h,
		nonScalingStroke: o ?? g,
		className: E(v, s),
		hasA11yProp: b,
		attributes: d
	});
	return (0, y.createElement)(x, {
		ref: f,
		...S
	}, [...C.map(([e, t]) => (0, y.createElement)(e, t)), ...Array.isArray(c) ? c : [c]]);
});
// node_modules/lucide-react/dist/esm/createLucideIcon.mjs
function k(e, t = [], n = []) {
	let r = typeof e == "string" ? C(e, t, n) : e, i = (0, y.forwardRef)(({ className: e, ...t }, n) => (0, y.createElement)(ae, {
		ref: n,
		icon: r,
		className: e,
		...t
	}));
	return r.name && (i.displayName = T(r.name)), i;
}
// node_modules/lucide-react/dist/esm/icons/bell.mjs
var A = {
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
A.node;
var oe = k(A), se = {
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
se.node;
var ce = k(se), le = {
	name: "chevron-right",
	size: 24,
	node: [["path", {
		d: "m9 18 6-6-6-6",
		key: "mthhwq"
	}]]
};
le.node;
var j = k(le), ue = {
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
ue.node;
var de = k(ue), fe = {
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
fe.node;
var M = k(fe), pe = {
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
pe.node;
var me = k(pe), he = {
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
he.node;
var ge = k(he), _e = {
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
_e.node;
var N = k(_e), P = Object.defineProperty, ve = (e, t) => P(e, "name", {
	value: t,
	configurable: !0
});
function ye(e, t) {
	if (typeof e == "function") return e(t);
	e != null && (e.current = t);
}
ve(ye, "setRef");
function be(...e) {
	return (t) => {
		let n = !1, r = e.map((e) => {
			let r = ye(e, t);
			return !n && typeof r == "function" && (n = !0), r;
		});
		if (n) return () => {
			for (let t = 0; t < r.length; t++) {
				let n = r[t];
				typeof n == "function" ? n() : ye(e[t], null);
			}
		};
	};
}
ve(be, "composeRefs");
function xe(...e) {
	return y.useCallback(be(...e), e);
}
ve(xe, "useComposedRefs");
// node_modules/@radix-ui/utils/dist/type-checking.mjs
var Se = Object.defineProperty, Ce = (e, t) => Se(e, "name", {
	value: t,
	configurable: !0
});
function we(e) {
	return !(!e || {}.toString.call(e) !== "[object Function]");
}
Ce(we, "isFunction");
function Te(e) {
	return typeof e == "object" && !!e && "then" in e;
}
Ce(Te, "isPromiseLike");
// node_modules/@radix-ui/utils/dist/react.mjs
var Ee = Object.defineProperty, De = (e, t) => Ee(e, "name", {
	value: t,
	configurable: !0
}), Oe = y.use, ke = Symbol.for("react.lazy");
function Ae(e) {
	return typeof e == "object" && !!e && "$$typeof" in e && e.$$typeof === ke && "_payload" in e && Te(e._payload);
}
De(Ae, "isLazyComponent");
function je(e) {
	let t = e;
	for (; Ae(t) && typeof Oe == "function";) t = Oe(t._payload);
	return t;
}
De(je, "useUnwrappedLazy");
// node_modules/@radix-ui/react-slot/dist/index.mjs
var Me = Object.defineProperty, Ne = (e, t) => Me(e, "name", {
	value: t,
	configurable: !0
}), Pe = y.use;
// @__NO_SIDE_EFFECTS__
function Fe(e) {
	let t = y.forwardRef((t, n) => {
		let { children: r, ...i } = t, a = null, o = !1, s = [];
		r = je(r), y.Children.forEach(r, (e) => {
			if (He(e)) {
				o = !0;
				let t = e, n = "child" in t.props ? t.props.child : t.props.children;
				for (; Ae(n) && typeof Pe == "function";) n = Pe(n._payload);
				a = ze(t, n), s.push(a?.props?.children);
			} else s.push(e);
		}), a ? a = y.cloneElement(a, void 0, s) : !o && y.Children.count(r) === 1 && y.isValidElement(r) && (a = r);
		let c = a ? Ve(a) : void 0, l = xe(n, c);
		if (!a) {
			if (r || r === 0) throw Error(o ? Ge(e) : We(e));
			return r;
		}
		let u = Be(i, a.props ?? {});
		return a.type !== y.Fragment && (u.ref = n ? l : c), y.cloneElement(a, u);
	});
	return t.displayName = `${e}.Slot`, t;
}
Ne(Fe, "createSlot");
var Ie = /* @__PURE__ */ Fe("Slot"), Le = Symbol.for("radix.slottable");
// @__NO_SIDE_EFFECTS__
function Re(e) {
	let t = /* @__PURE__ */ Ne((e) => "child" in e ? e.children(e.child) : e.children, "Slottable");
	return t.displayName = `${e}.Slottable`, t.__radixId = Le, t;
}
Ne(Re, "createSlottable");
var ze = /* @__PURE__ */ Ne((e, t) => "child" in e.props ? y.isValidElement(t) ? y.cloneElement(t, void 0, e.props.children(t.props.children)) : null : y.isValidElement(t) ? t : null, "getSlottableElementFromSlottable");
function Be(e, t) {
	let n = { ...t };
	for (let r in t) {
		let i = e[r], a = t[r];
		/^on[A-Z]/.test(r) ? i && a ? n[r] = (...e) => {
			let t = a(...e);
			return i(...e), t;
		} : i && (n[r] = i) : r === "style" ? n[r] = {
			...i,
			...a
		} : r === "className" ? n[r] = [i, a].filter(Boolean).join(" ") : r === "aria-describedby" && (n[r] = Ue(a, i));
	}
	return {
		...e,
		...n
	};
}
Ne(Be, "mergeProps");
function Ve(e) {
	let t = Object.getOwnPropertyDescriptor(e.props, "ref")?.get, n = t && "isReactWarning" in t && t.isReactWarning;
	return n ? e.ref : (t = Object.getOwnPropertyDescriptor(e, "ref")?.get, (n = t && "isReactWarning" in t && t.isReactWarning) ? e.props.ref : e.props.ref || e.ref);
}
Ne(Ve, "getElementRef");
function He(e) {
	return y.isValidElement(e) && typeof e.type == "function" && "__radixId" in e.type && e.type.__radixId === Le;
}
Ne(He, "isSlottable");
function Ue(...e) {
	let t = /* @__PURE__ */ new Set();
	for (let n of e) if (typeof n == "string") for (let e of String(n).trim().split(/\s+/)) e && t.add(e);
	return t.size > 0 ? Array.from(t).join(" ") : void 0;
}
Ne(Ue, "concatAriaDescribedby");
var We = /* @__PURE__ */ Ne((e) => `${e} failed to slot onto its children. Expected a single React element child or \`Slottable\`.`, "createSlotError"), Ge = /* @__PURE__ */ Ne((e) => `${e} failed to slot onto its \`Slottable\`. Expected \`Slottable\` to receive a single React element child.`, "createSlottableError");
// node_modules/clsx/dist/clsx.mjs
function Ke(e) {
	var t, n, r = "";
	if (typeof e == "string" || typeof e == "number") r += e;
	else if (typeof e == "object") {
		if (Array.isArray(e)) {
			var i = e.length;
			for (t = 0; t < i; t++) e[t] && (n = Ke(e[t])) && (r && (r += " "), r += n);
		} else for (n in e) e[n] && (r && (r += " "), r += n);
	}
	return r;
}
function qe() {
	for (var e, t, n = 0, r = "", i = arguments.length; n < i; n++) (e = arguments[n]) && (t = Ke(e)) && (r && (r += " "), r += t);
	return r;
}
// node_modules/class-variance-authority/dist/index.mjs
var Je = (e) => typeof e == "boolean" ? `${e}` : e === 0 ? "0" : e, Ye = qe, Xe = (e, t) => (n) => {
	if (t?.variants == null) return Ye(e, n?.class, n?.className);
	let { variants: r, defaultVariants: i } = t, a = Object.keys(r).map((e) => {
		let t = n?.[e], a = i?.[e];
		if (t === null) return null;
		let o = Je(t) || Je(a);
		return r[e][o];
	}), o = n && Object.entries(n).reduce((e, t) => {
		let [n, r] = t;
		return r === void 0 || (e[n] = r), e;
	}, {});
	return Ye(e, a, t?.compoundVariants?.reduce((e, t) => {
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
}, Ze = /* @__PURE__ */ s(((e) => {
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
})), Qe = /* @__PURE__ */ s(((e, t) => {
	t.exports = Ze();
})), $e, et, tt = o((() => {
	$e = /* @__PURE__ */ u(f(), 1), et = /* @__PURE__ */ (0, $e.createContext)({});
}));
// node_modules/framer-motion/dist/es/utils/use-constant.mjs
function nt(e) {
	let t = (0, y.useRef)(null);
	return t.current === null && (t.current = e()), t.current;
}
// node_modules/framer-motion/dist/es/utils/use-isomorphic-effect.mjs
var rt = typeof window < "u" ? y.useLayoutEffect : y.useEffect, it, at, ot = o((() => {
	it = /* @__PURE__ */ u(f(), 1), at = /* @__PURE__ */ (0, it.createContext)(null);
}));
// node_modules/motion-utils/dist/es/array.mjs
function st(e, t) {
	e.indexOf(t) === -1 && e.push(t);
}
function ct(e, t) {
	let n = e.indexOf(t);
	n > -1 && e.splice(n, 1);
}
var lt, ut = o((() => {
	lt = (e, t, n) => n > t ? t : n < e ? e : n;
}));
// node_modules/motion-utils/dist/es/format-error-message.mjs
function dt(e, t) {
	return t ? `${e}. For more information and steps for solving, visit https://motion.dev/troubleshooting/${t}` : e;
}
var ft, pt = o((() => {
	ft = {};
})), mt, ht = o((() => {
	mt = (e) => /^-?(?:\d+(?:\.\d+)?|\.\d+)(?:e[-+]?\d+)?$/iu.test(e);
})), gt, _t = o((() => {
	gt = (e) => typeof e == "object" && !!e;
})), vt, yt = o((() => {
	vt = (e) => /^0[^.\s]+$/u.test(e);
}));
// node_modules/motion-utils/dist/es/memo.mjs
/*#__NO_SIDE_EFFECTS__*/
function bt(e) {
	let t;
	return () => (t === void 0 && (t = e()), t);
}
var xt, St = o((() => {
	xt = /* @__NO_SIDE_EFFECTS__ */ (e) => e;
})), Ct, wt = o((() => {
	Ct = (...e) => e.reduce((e, t) => (n) => t(e(n)));
})), Tt, Et = o((() => {
	Tt = /* @__NO_SIDE_EFFECTS__ */ (e, t, n) => {
		let r = t - e;
		return r ? (n - e) / r : 1;
	};
})), Dt, Ot = o((() => {
	Dt = class {
		constructor() {
			this.subscriptions = [];
		}
		add(e) {
			return st(this.subscriptions, e), () => this.remove(e);
		}
		remove(e) {
			ct(this.subscriptions, e);
		}
		notify(e, t, n) {
			let r = this.subscriptions.length;
			if (r) {
				if (r === 1) this.subscriptions[0](e, t, n);
				else for (let i = 0; i < r; i++) {
					let r = this.subscriptions[i];
					r && r(e, t, n);
				}
			}
		}
		getSize() {
			return this.subscriptions.length;
		}
		clear() {
			this.subscriptions.length = 0;
		}
	};
})), kt, At, jt = o((() => {
	kt = /* @__NO_SIDE_EFFECTS__ */ (e) => e * 1e3, At = /* @__NO_SIDE_EFFECTS__ */ (e) => e / 1e3;
})), Mt, Nt = o((() => {
	Mt = /* @__NO_SIDE_EFFECTS__ */ (e, t) => t ? 1e3 / t * e : 0;
}));
// node_modules/motion-utils/dist/es/warn-once.mjs
function Pt(e, t, n) {
	e || Ft.has(t) || (console.warn(dt(t, n)), Ft.add(t));
}
var Ft, It = o((() => {
	Ft = /* @__PURE__ */ new Set();
}));
// node_modules/motion-utils/dist/es/easing/cubic-bezier.mjs
/*#__NO_SIDE_EFFECTS__*/
function Lt(e, t, n, r) {
	return e === t && n === r ? xt : (i) => {
		let a = 0, o = 1, s = i;
		for (let t = 0;; t++) {
			s >= a && s <= o || (s = (a + o) / 2);
			let r = Rt(s, e, n) - i;
			if (r * r < 1e-28 || t === 40) break;
			r > 0 ? o = s : a = s, s -= r * 1e-7 / (Rt(s + 1e-7, e, n) - i - r);
		}
		return Rt(s, t, r);
	};
}
var Rt, zt = o((() => {
	St(), Rt = (e, t, n) => e * (3 * (1 - e) * ((1 - e) * t + e * n) + e * e);
})), Bt, Vt = o((() => {
	Bt = /* @__NO_SIDE_EFFECTS__ */ (e) => (t) => t <= .5 ? e(2 * t) / 2 : (2 - e(2 * (1 - t))) / 2;
})), Ht, Ut = o((() => {
	Ht = /* @__NO_SIDE_EFFECTS__ */ (e) => (t) => 1 - e(1 - t);
})), Wt, Gt, Kt, qt = o((() => {
	zt(), Vt(), Ut(), Wt = /*@__PURE__*/ Lt(.33, 1.53, .69, .99), Gt = /*@__PURE__*/ Ht(Wt), Kt = /*@__PURE__*/ Bt(Gt);
})), Jt, Yt = o((() => {
	qt(), Jt = (e) => e >= 1 ? 1 : (e *= 2) < 1 ? .5 * Gt(e) : .5 * (2 - 2 ** (-10 * (e - 1)));
})), F, Xt, Zt, Qt = o((() => {
	Vt(), Ut(), F = (e) => 1 - Math.sin(Math.acos(e)), Xt = /* @__PURE__ */ Ht(F), Zt = /* @__PURE__ */ Bt(F);
})), $t, en, tn, nn = o((() => {
	zt(), $t = /*@__PURE__*/ Lt(.42, 0, 1, 1), en = /*@__PURE__*/ Lt(0, 0, .58, 1), tn = /*@__PURE__*/ Lt(.42, 0, .58, 1);
})), rn, an = o((() => {
	rn = /* @__NO_SIDE_EFFECTS__ */ (e) => Array.isArray(e) && typeof e[0] != "number";
})), on, sn = o((() => {
	on = /* @__NO_SIDE_EFFECTS__ */ (e) => Array.isArray(e) && typeof e[0] == "number";
})), cn, ln, un, dn = o((() => {
	St(), Yt(), qt(), Qt(), zt(), nn(), sn(), cn = {
		linear: xt,
		easeIn: $t,
		easeInOut: tn,
		easeOut: en,
		circIn: F,
		circInOut: Zt,
		circOut: Xt,
		backIn: Gt,
		backInOut: Kt,
		backOut: Wt,
		anticipate: Jt
	}, ln = (e) => typeof e == "string", un = (e) => {
		if (on(e)) {
			let [t, n, r, i] = e;
			return /* @__PURE__ */ Lt(t, n, r, i);
		}
		return ln(e) ? cn[e] : e;
	};
})), I = o((() => {
	ut(), pt(), ht(), _t(), yt(), St(), wt(), Et(), Ot(), jt(), Nt(), It(), Yt(), qt(), Qt(), zt(), nn(), Vt(), Ut(), an(), sn(), dn();
})), fn, pn = o((() => {
	fn = {
		delta: 0,
		timestamp: 0,
		isProcessing: !1
	};
}));
// node_modules/motion-dom/dist/es/frameloop/sync-time.mjs
function mn() {
	hn = void 0;
}
var hn, gn, _n = o((() => {
	I(), pn(), gn = {
		now: () => (hn === void 0 && gn.set(fn.isProcessing || ft.useManualTiming ? fn.timestamp : performance.now()), hn),
		set: (e) => {
			hn = e, queueMicrotask(mn);
		}
	};
})), vn, yn = o((() => {
	vn = (e) => e.startsWith("--");
}));
// node_modules/motion-dom/dist/es/effects/style/output.mjs
function bn(e, t, n) {
	vn(t) ? e.style.setProperty(t, n) : e.style[t] = n;
}
var xn, Sn, Cn = o((() => {
	yn(), xn = (e, t, n) => e.animate(t, n), Sn = (e, t, n) => new Animation(new KeyframeEffect(e, t, n));
})), wn = o((() => {}));
// node_modules/motion-dom/dist/es/animation/keyframes/get-final.mjs
function Tn(e, { repeat: t, repeatType: n = "loop" }, r, i = 1) {
	let a, o, s = 0;
	for (let t = 0; t < e.length; t++) {
		let n = e[t];
		n !== null && (s++ || (a = n), o = n);
	}
	let c = i < 0 || t && n !== "loop" && t % 2 == 1 ? 0 : s - 1;
	return !c || r === void 0 ? c ? o : a : r;
}
var En, Dn = o((() => {
	En = (e, t, n = 10) => {
		let r = "", i = Math.max(Math.round(t / n), 2);
		for (let t = 0; t < i; t++) r += Math.round(e(t / (i - 1)) * 1e4) / 1e4 + ", ";
		return `linear(${r.substring(0, r.length - 2)})`;
	};
}));
// node_modules/motion-dom/dist/es/animation/generators/utils/calc-duration.mjs
function On(e, t = 50, n = kn, r) {
	let i = 0, a = e.next(i);
	for (r?.push(a.value); !a.done && i < n;) i += t, a = e.next(i), r?.push(a.value);
	return i >= n ? 1e400 : i;
}
var kn, An = o((() => {
	kn = 2e4;
}));
// node_modules/motion-dom/dist/es/animation/generators/utils/create-generator-easing.mjs
function jn(e, t = 100, n) {
	let { keyframes: r, velocity: i } = e, a = r && r[r.length - 1] - r[0], o = n({
		...e,
		velocity: i && a ? i * t / a : i,
		keyframes: [0, t]
	}), s = Math.min(On(o), kn);
	return {
		type: "keyframes",
		ease: (e) => o.next(s * e).value / t,
		duration: At(s)
	};
}
var Mn = o((() => {
	I(), An();
}));
// node_modules/motion-dom/dist/es/animation/generators/spring.mjs
function Nn(e, t) {
	if (!(e > 1)) return 1;
	let n = Math.sqrt(e * e - 1), r = e - n, i = e + n, a = 2 * n * Math.exp(-t) * (1 + t);
	return Fn((e) => i * Math.exp(-r * e) - r * Math.exp(-i * e) - a, (e) => Math.exp(-i * e) - Math.exp(-r * e), t) / t;
}
function Pn(e, t) {
	return e * Math.sqrt(1 - t * t);
}
function Fn(e, t, n) {
	let r = n;
	for (let n = 1; n < er; n++) r -= e(r) / t(r);
	return r;
}
function In({ duration: e = Un, bounce: t = Wn }) {
	let n, r, i = $n(t);
	e = lt(Xn, Zn, At(e)), i < 1 ? (n = (t) => {
		let n = t * i, r = n * e, a = Pn(t, i), o = Math.exp(-r);
		return tr - n / a * o;
	}, r = (t) => {
		let r = t * i * e, a = i * i * t * t * e, o = Math.exp(-r), s = Pn(t * t, i);
		return (-n(t) + tr > 0 ? -1 : 1) * -a * o / s;
	}) : (n = (t) => -.001 + Math.exp(-t * e) * (t * e + 1), r = (t) => Math.exp(-t * e) * (-t * (e * e)));
	let a = 5 / e, o = Fn(n, r, a), s = o * Nn(i, o * e), c = s * s;
	return {
		stiffness: c,
		damping: i * 2 * Math.sqrt(c),
		duration: kt(e)
	};
}
function Ln(e, t) {
	if (nr(e, t)) return e;
}
function Rn(e) {
	let t = Ln(e.stiffness), n = Ln(e.damping, !0), r = Ln(e.mass), i = {
		...e,
		stiffness: t ?? Bn,
		damping: n ?? Vn,
		mass: r ?? Hn,
		isResolvedFromDuration: !1,
		isTimeDefined: (t ?? n ?? r) === void 0 && (e.duration !== void 0 || e.bounce !== void 0)
	};
	if (i.isTimeDefined) {
		if (e.visualDuration) {
			let t = $n(e.bounce || 0), n = 2 * Math.PI / (e.visualDuration * 1.2) * Nn(t, 2 * Math.PI / 1.2);
			i.stiffness = n * n, i.damping = 2 * t * Math.sqrt(i.stiffness);
		} else Object.assign(i, In(i)), i.isResolvedFromDuration = !0;
		nr(i.stiffness) && nr(i.damping, !0) || (i.stiffness = Bn, i.damping = Vn);
	}
	return i;
}
function zn(e = Gn, t = Wn) {
	let n = typeof e == "object" ? e : {
		visualDuration: e,
		keyframes: [0, 1],
		bounce: t
	}, r = n.keyframes[0], i = n.keyframes[n.keyframes.length - 1], a = {
		done: !1,
		value: r
	}, { stiffness: o, damping: s, mass: c, duration: l, isResolvedFromDuration: u, isTimeDefined: d } = Rn(n), f = (e) => u ? 0 : -At(e), p = s / (2 * Math.sqrt(o * c)), m = At(Math.sqrt(o / c)), h = p * m, g = {
		target: i,
		delta: i - r,
		velocity: f(n.velocity) || 0,
		restSpeed: 0,
		restDelta: 0
	}, _ = () => {
		let e = Math.abs(g.delta) < 5;
		g.restSpeed = n.restSpeed || (e ? Kn : qn), g.restDelta = n.restDelta || (e ? Jn : Yn);
	};
	_();
	let v, y, b;
	if (p < 1) {
		let e = Pn(m, p), t = {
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
		velocity: (e) => kt(y(e)),
		next: (e) => {
			let t = v(e);
			if (u) a.done = e >= l;
			else {
				let n = kt(y(e));
				a.done = Math.abs(n) <= g.restSpeed && Math.abs(g.target - t) <= g.restDelta;
			}
			return a.value = a.done ? g.target : t, a;
		},
		toString: () => {
			let e = Math.min(On(S), kn), t = En((t) => S.next(e * t).value, e, 30);
			return e + "ms " + t;
		}
	};
	return S;
}
var Bn, Vn, Hn, Un, Wn, Gn, Kn, qn, Jn, Yn, Xn, Zn, Qn, $n, er, tr, nr, rr, ir = o((() => {
	I(), Dn(), An(), Mn(), Bn = 100, Vn = 10, Hn = 1, Un = 800, Wn = .3, Gn = .3, Kn = .01, qn = 2, Jn = .005, Yn = .5, Xn = .01, Zn = 10, Qn = .05, $n = (e) => e < 0 ? 1 / Math.max(1 + e, Qn) : Math.max(1 - e, Qn), er = 12, tr = .001, nr = (e, t) => (t ? e >= 0 : e > 0) && e < 1e400, rr = /* @__PURE__ */ Object.assign(zn, { applyToOptions: (e) => {
		let t = jn(e, 100, zn);
		return e.ease = t.ease, e.duration = kt(t.duration), e.type = "keyframes", e;
	} });
}));
// node_modules/motion-dom/dist/es/animation/generators/inertia.mjs
function ar({ keyframes: e, velocity: t = 0, power: n = .8, timeConstant: r = 325, bounceDamping: i = 10, bounceStiffness: a = 500, modifyTarget: o, min: s, max: c, restDelta: l = .5, restSpeed: u }) {
	let d = e[0], f = {
		done: !1,
		value: d
	}, p = (e) => e < s || e > c, m = (e) => s === void 0 ? c : c === void 0 || Math.abs(s - e) < Math.abs(c - e) ? s : c, h = n * t, g = d + h, _ = o ? o(g) : g;
	_ !== g && (h = _ - d);
	let v = (e) => -h * Math.exp(-e / r), y = (e) => {
		let t = v(e);
		f.done = Math.abs(t) <= l, f.value = f.done ? _ : e ? _ + t : d;
	}, b, x, S = (e) => {
		p(f.value) && (b = e, x = rr({
			keyframes: [f.value, m(f.value)],
			velocity: -v(e) / r * 1e3,
			damping: i,
			stiffness: a,
			restDelta: l,
			restSpeed: u
		}));
	};
	return S(0), {
		calculatedDuration: null,
		next: (e) => {
			let t = !1;
			return !x && b === void 0 && (t = !0, y(e), S(e)), b !== void 0 && e >= b ? x.next(e - b) : (!t && y(e), f);
		}
	};
}
var or = o((() => {
	ir();
})), sr, cr = o((() => {
	sr = [
		"setup",
		"read",
		"resolveKeyframes",
		"preUpdate",
		"update",
		"preRender",
		"render",
		"postRender"
	];
}));
// node_modules/motion-dom/dist/es/frameloop/render-step.mjs
function lr(e) {
	let t = /* @__PURE__ */ new Set(), n = /* @__PURE__ */ new Set(), r = !1, i = !1, a, o = /* @__PURE__ */ new Set(), s;
	function c(t) {
		o.has(t) && (n.add(t), e());
		try {
			(a = t)(s);
		} catch (e) {
			queueMicrotask(() => {
				throw e;
			});
		}
	}
	let l = {
		schedule: (e, i = !1, s = !1) => {
			let c = s && r, l = c ? t : n;
			return i && o.add(e), c && e !== a && l.delete(e), l.add(e), e;
		},
		cancel: (e) => {
			n.delete(e), o.delete(e);
		},
		process: (e) => {
			if (s = e, r) {
				i = !0;
				return;
			}
			r = !0;
			let o = t;
			t = n, n = o, t.forEach(c), t.clear(), a = void 0, r = !1, i && (i = !1, l.process(e));
		}
	};
	return l;
}
// node_modules/motion-dom/dist/es/frameloop/batcher.mjs
function ur(e, t, n = {
	delta: 0,
	timestamp: 0,
	isProcessing: !1
}) {
	let r = !1, i = !0, a = () => r = !0, o = {}, s = {};
	for (let e of sr) {
		let t = o[e] = lr(a);
		s[e] = (e, n = !1, i = !1) => (r || _(), t.schedule(e, n, i));
	}
	let { setup: c, read: l, resolveKeyframes: u, preUpdate: d, update: f, preRender: p, render: m, postRender: h } = o, g = () => {
		let a = ft.useManualTiming, o = a ? n.timestamp : performance.now();
		r = !1, a || (n.delta = i ? 1e3 / 60 : Math.max(Math.min(o - n.timestamp, dr), 1)), n.timestamp = o, n.isProcessing = !0, c.process(n), l.process(n), u.process(n), d.process(n), f.process(n), p.process(n), m.process(n), h.process(n), n.isProcessing = !1, r && t && (i = !1, e(g));
	}, _ = () => {
		r = !0, i = !0, n.isProcessing || e(g);
	};
	return {
		schedule: s,
		cancel: (e) => {
			for (let t = 0; t < sr.length; t++) o[sr[t]].cancel(e);
		},
		state: n,
		steps: o
	};
}
var dr, fr = o((() => {
	I(), cr(), dr = 40;
})), pr, L, mr, hr, gr = o((() => {
	I(), fr(), pn(), pr = /* @__PURE__ */ ur(typeof requestAnimationFrame < "u" ? requestAnimationFrame : xt, !0, fn), L = pr.schedule, mr = pr.cancel, hr = pr.steps;
})), _r, vr = o((() => {
	_n(), pn(), gr(), _r = (e) => {
		let t = ({ timestamp: t }) => e(t);
		return {
			start: (e = !0) => L.update(t, e),
			stop: () => mr(t),
			now: () => fn.isProcessing ? fn.timestamp : gn.now()
		};
	};
})), yr, br = o((() => {
	yr = (e) => Math.round(e * 1e5) / 1e5;
}));
// node_modules/motion-dom/dist/es/animation/utils/is-css-variable.mjs
function xr(e) {
	return typeof e == "string" && e.split("/*")[0].includes("var(--");
}
var Sr, Cr, wr, Tr, Er, Dr = o((() => {
	Sr = (e) => (t) => typeof t == "string" && t.startsWith(e), Cr = /*@__PURE__*/ Sr("--"), wr = /*@__PURE__*/ Sr("var(--"), Tr = (e) => wr(e) ? Er.test(e.split("/*")[0].trim()) : !1, Er = /var\(--(?:[\w-]+\s*|[\w-]+\s*,(?:\s*[^)(\s]|\s*\((?:[^)(]|\([^)(]*\))*\))+\s*)\)$/iu;
})), Or, kr, Ar, jr, Mr = o((() => {
	I(), Or = (e) => typeof e == "number", kr = {
		test: Or,
		parse: parseFloat,
		transform: (e) => e
	}, Ar = {
		test: Or,
		parse: parseFloat,
		transform: (e) => lt(0, 1, e)
	}, jr = {
		test: Or,
		parse: parseFloat,
		transform: (e) => e,
		default: 1
	};
})), Nr, Pr = o((() => {
	Nr = /-?(?:\d+(?:\.\d+)?|\.\d+)(?:e[-+]?\d+)?/giu;
})), Fr, Ir = o((() => {
	Fr = /^(?:#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+(?:e[-+]?\d+)?%?[,\s]+){2}-?[\d.]+(?:e[-+]?\d+)?%?\s*(?:[,/]\s*)?(?:(?:\b\d+(?:\.\d+)?|\.\d+)(?:e[-+]?\d+)?)?%?\))$/iu;
})), Lr, Rr, zr = o((() => {
	Pr(), Ir(), Lr = (e, t) => (n) => !!(typeof n == "string" && Fr.test(n) && n.startsWith(e) || t && n != null && Object.prototype.hasOwnProperty.call(n, t)), Rr = (e, t, n) => (r) => {
		if (typeof r != "string") return r;
		let [i, a, o, s] = r.match(Nr);
		return {
			[e]: parseFloat(i),
			[t]: parseFloat(a),
			[n]: parseFloat(o),
			alpha: s === void 0 ? 1 : parseFloat(s)
		};
	};
})), Br, Vr, Hr, Ur = o((() => {
	I(), Mr(), br(), zr(), Br = {
		test: (e) => typeof e == "number",
		parse: parseFloat,
		transform: (e) => Math.round(lt(0, 255, e))
	}, Vr = ({ red: e, green: t, blue: n, alpha: r = 1 }) => "rgba(" + Br.transform(e) + ", " + Br.transform(t) + ", " + Br.transform(n) + ", " + yr(Ar.transform(r)) + ")", Hr = {
		test: /*@__PURE__*/ Lr("rgb", "red"),
		parse: /*@__PURE__*/ Rr("red", "green", "blue"),
		transform: Vr
	};
}));
// node_modules/motion-dom/dist/es/value/types/color/hex.mjs
function Wr(e) {
	let t = e.length > 5 ? 2 : 1, n = Gr(e, 3, t);
	return {
		red: parseInt(Gr(e, 0, t), 16),
		green: parseInt(Gr(e, 1, t), 16),
		blue: parseInt(Gr(e, 2, t), 16),
		alpha: n ? parseInt(n, 16) / 255 : 1
	};
}
var Gr, Kr, qr = o((() => {
	Ur(), zr(), Gr = (e, t, n) => {
		let r = e.substring(1 + t * n, 1 + (t + 1) * n);
		return n > 1 ? r : r + r;
	}, Kr = {
		test: /*@__PURE__*/ Lr("#"),
		parse: Wr,
		transform: Vr
	};
})), Jr, Yr, Xr, R, Zr, Qr, $r, ei = o((() => {
	Jr = /* @__NO_SIDE_EFFECTS__ */ (e) => ({
		test: (t) => typeof t == "string" && t.endsWith(e) && t.split(" ").length === 1,
		parse: parseFloat,
		transform: (t) => `${t}${e}`
	}), Yr = /*@__PURE__*/ Jr("deg"), Xr = /*@__PURE__*/ Jr("%"), R = /*@__PURE__*/ Jr("px"), Zr = /*@__PURE__*/ Jr("vh"), Qr = /*@__PURE__*/ Jr("vw"), $r = {
		...Xr,
		parse: (e) => Xr.parse(e) / 100,
		transform: (e) => Xr.transform(e * 100)
	};
})), ti, ni = o((() => {
	Mr(), ei(), br(), zr(), ti = {
		test: /*@__PURE__*/ Lr("hsl", "hue"),
		parse: /*@__PURE__*/ Rr("hue", "saturation", "lightness"),
		transform: ({ hue: e, saturation: t, lightness: n, alpha: r = 1 }) => "hsla(" + Math.round(e) + ", " + Xr.transform(yr(t)) + ", " + Xr.transform(yr(n)) + ", " + yr(Ar.transform(r)) + ")"
	};
})), ri, ii = o((() => {
	qr(), ni(), Ur(), ri = {
		test: (e) => Hr.test(e) || Kr.test(e) || ti.test(e),
		parse: (e) => Hr.test(e) ? Hr.parse(e) : ti.test(e) ? ti.parse(e) : Kr.parse(e),
		transform: (e) => typeof e == "string" ? e : e.hasOwnProperty("red") ? Hr.transform(e) : ti.transform(e),
		getAnimatableNone: (e) => {
			let t = ri.parse(e);
			return t.alpha = 0, ri.transform(t);
		}
	};
}));
// node_modules/motion-dom/dist/es/value/types/complex/index.mjs
function ai(e) {
	return isNaN(e) && typeof e == "string" && oi(e);
}
function oi(e) {
	let t = e.toString();
	return fi.test(t) || pi.test(t);
}
function si(e) {
	let t = e.toString(), n = [], r = {
		color: [],
		number: [],
		var: []
	}, i = [], a = 0;
	return {
		values: n,
		split: t.replace(yi, (e) => (ri.test(e) ? (r.color.push(a), i.push(hi), n.push(ri.parse(e))) : e.startsWith(_i) ? (r.var.push(a), i.push(gi), n.push(e)) : (r.number.push(a), i.push(mi), n.push(parseFloat(e))), ++a, vi)).split(vi),
		indexes: r,
		types: i
	};
}
function ci(e) {
	return si(e).values;
}
function li({ split: e, types: t }) {
	let n = e.length;
	return (r) => {
		let i = "";
		for (let a = 0; a < n; a++) if (i += e[a], r[a] !== void 0) {
			let e = t[a];
			i += e === mi ? yr(r[a]) : e === hi ? ri.transform(r[a]) : r[a];
		}
		return i;
	};
}
function ui(e) {
	return li(si(e));
}
function di(e) {
	let t = si(e);
	return li(t)(t.values.map((e, n) => bi(e, t.split[n])));
}
var fi, pi, mi, hi, gi, _i, vi, yi, bi, xi, Si = o((() => {
	ii(), br(), fi = /-?(?:\d+(?:\.\d+)?|\.\d+)(?:e[-+]?\d+)?/, pi = /(?:#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+(?:e[-+]?\d+)?%?[,\s]+){2}-?[\d.]+(?:e[-+]?\d+)?%?\s*(?:[,/]\s*)?(?:(?:\b\d+(?:\.\d+)?|\.\d+)(?:e[-+]?\d+)?)?%?\))/i, mi = "number", hi = "color", gi = "var", _i = "var(", vi = "${}", yi = /var\s*\(\s*--(?:[\w-]+\s*|[\w-]+\s*,(?:\s*[^)(\s]|\s*\((?:[^)(]|\([^)(]*\))*\))+\s*)\)|#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+(?:e[-+]?\d+)?%?[,\s]+){2}-?[\d.]+(?:e[-+]?\d+)?%?\s*(?:[,/]\s*)?(?:(?:\b\d+(?:\.\d+)?|\.\d+)(?:e[-+]?\d+)?)?%?\)|-?(?:\d+(?:\.\d+)?|\.\d+)(?:e[-+]?\d+)?(?![a-z]*\()/giu, bi = (e, t) => typeof e == "number" ? t?.trim().endsWith("/") ? e : 0 : ri.test(e) ? ri.getAnimatableNone(e) : e, xi = {
		test: ai,
		parse: ci,
		createTransformer: ui,
		getAnimatableNone: di
	};
}));
// node_modules/motion-dom/dist/es/value/types/color/hsla-to-rgba.mjs
function Ci(e, t, n) {
	return n < 0 && (n += 1), n > 1 && --n, n < 1 / 6 ? e + (t - e) * 6 * n : n < .5 ? t : n < 2 / 3 ? e + (t - e) * (2 / 3 - n) * 6 : e;
}
function wi({ hue: e, saturation: t, lightness: n, alpha: r }) {
	e /= 360, t /= 100, n /= 100;
	let i = 0, a = 0, o = 0;
	if (!t) i = a = o = n;
	else {
		let r = n < .5 ? n * (1 + t) : n + t - n * t, s = 2 * n - r;
		i = Ci(s, r, e + 1 / 3), a = Ci(s, r, e), o = Ci(s, r, e - 1 / 3);
	}
	return {
		red: Math.round(i * 255),
		green: Math.round(a * 255),
		blue: Math.round(o * 255),
		alpha: r
	};
}
// node_modules/motion-dom/dist/es/utils/mix/immediate.mjs
function Ti(e, t) {
	return (n) => n > 0 ? t : e;
}
var Ei, Di, Oi = o((() => {
	Ei = (e, t, n) => e + (t - e) * n, Di = (e, t) => (n) => Ei(e, t, n);
}));
// node_modules/motion-dom/dist/es/utils/mix/color.mjs
function ki(e) {
	let t = Mi(e);
	if (!t) return !1;
	let n = t.parse(e);
	return t === ti && (n = wi(n)), n;
}
var Ai, ji, Mi, Ni, Pi = o((() => {
	qr(), ni(), Ur(), Oi(), Ai = (e, t, n) => {
		let r = e * e, i = n * (t * t - r) + r;
		return i < 0 ? 0 : Math.sqrt(i);
	}, ji = [
		Kr,
		Hr,
		ti
	], Mi = (e) => ji.find((t) => t.test(e)), Ni = (e, t) => {
		let n = ki(e), r = ki(t);
		if (!n || !r) return Ti(e, t);
		let i = { ...n };
		return (e) => (i.red = Ai(n.red, r.red, e), i.green = Ai(n.green, r.green, e), i.blue = Ai(n.blue, r.blue, e), i.alpha = Ei(n.alpha, r.alpha, e), Hr.transform(i));
	};
}));
// node_modules/motion-dom/dist/es/utils/mix/visibility.mjs
function Fi(e, t) {
	return Ii.has(e) ? (n) => n <= 0 ? e : t : (n) => n >= 1 ? t : e;
}
var Ii, Li = o((() => {
	Ii = /* @__PURE__ */ new Set(["none", "hidden"]);
}));
// node_modules/motion-dom/dist/es/utils/mix/complex.mjs
function Ri(e) {
	return typeof e == "number" ? Di : typeof e == "string" ? Tr(e) ? Ti : ri.test(e) ? Ni : Hi : Array.isArray(e) ? zi : typeof e == "object" ? ri.test(e) ? Ni : Bi : Ti;
}
function zi(e, t) {
	let n = [...e], r = n.length, i = e.map((e, n) => Ri(e)(e, t[n]));
	return (e) => {
		for (let t = 0; t < r; t++) n[t] = i[t](e);
		return n;
	};
}
function Bi(e, t) {
	let n = {
		...e,
		...t
	}, r = {};
	for (let i in n) e[i] !== void 0 && t[i] !== void 0 && (r[i] = Ri(e[i])(e[i], t[i]));
	return (e) => {
		for (let t in r) n[t] = r[t](e);
		return n;
	};
}
function Vi(e, t) {
	let n = [], r = {
		color: 0,
		var: 0,
		number: 0
	};
	for (let i = 0; i < t.values.length; i++) {
		let a = t.types[i], o = e.indexes[a][r[a]], s = e.values[o] ?? 0;
		n[i] = s, r[a]++;
	}
	return n;
}
var Hi, Ui = o((() => {
	I(), Dr(), ii(), Si(), Pi(), Oi(), Li(), Hi = (e, t) => {
		let n = si(e), r = si(t);
		return n.indexes.var.length === r.indexes.var.length && n.indexes.color.length === r.indexes.color.length && n.indexes.number.length >= r.indexes.number.length ? Ii.has(e) && !r.values.length || Ii.has(t) && !n.values.length ? Fi(e, t) : Ct(zi(Vi(n, r), r.values), li(r)) : Ti(e, t);
	};
}));
// node_modules/motion-dom/dist/es/utils/mix/index.mjs
function Wi(e, t) {
	let n = Ki.exec(e);
	if (!n) return;
	let r = Ki.exec(t);
	if (!r || n[2] !== r[2]) return;
	let i = n[2], a = parseFloat(n[1]), o = parseFloat(r[1]);
	return (e) => yr(Ei(a, o, e)) + i;
}
function Gi(e, t, n) {
	if (typeof e == "number" && typeof t == "number" && typeof n == "number") return Ei(e, t, n);
	if (typeof e == "string" && typeof t == "string") {
		let n = Wi(e, t);
		if (n) return n;
	}
	return Ri(e)(e, t);
}
var Ki, qi = o((() => {
	br(), Ui(), Oi(), Ki = /^(-?(?:\d+(?:\.\d*)?|\.\d+))([a-z%]*)$/iu;
}));
// node_modules/motion-dom/dist/es/utils/interpolate.mjs
function Ji(e, t, n) {
	let r = [], i = ft.mix || Gi, a = e.length - 1;
	for (let o = 0; o < a; o++) {
		let a = n?.(e[o], e[o + 1]) || i(e[o], e[o + 1]);
		if (t) {
			let e = Array.isArray(t) ? t[o] || xt : t;
			a = Ct(e, a);
		}
		r.push(a);
	}
	return r;
}
function Yi(e, t, { clamp: n = !0, ease: r, mixer: i } = {}) {
	let a = e.length;
	if (a === 1) return () => t[0];
	if (a === 2 && t[0] === t[1]) return () => t[1];
	let o = e[0] === e[1];
	e[0] > e[a - 1] && (e = [...e].reverse(), t = [...t].reverse());
	let s = Ji(t, r, i), c = s.length, l = (n) => {
		if (o && n < e[0]) return t[0];
		let r = 0;
		if (c > 1) for (; r < e.length - 2 && !(n < e[r + 1]); r++);
		let i = Tt(e[r], e[r + 1], n);
		return s[r](i);
	};
	return n ? (t) => l(lt(e[0], e[a - 1], t)) : l;
}
var Xi = o((() => {
	I(), qi();
}));
// node_modules/motion-dom/dist/es/animation/keyframes/offsets/default.mjs
function Zi(e) {
	let t = [0], n = e.length - 1;
	for (let e = 1; e <= n; e++) t.push(e / n);
	return t;
}
// node_modules/motion-dom/dist/es/animation/keyframes/offsets/time.mjs
function Qi(e, t) {
	return e.map((e) => e * t);
}
// node_modules/motion-dom/dist/es/animation/generators/keyframes.mjs
function $i(e, t) {
	return e.map(() => t || tn).splice(0, e.length - 1);
}
function ea(e) {
	return ta(e, Gi, Yi);
}
function ta({ duration: e = 300, keyframes: t, times: n, ease: r = "easeInOut", mixer: i }, a, o) {
	let s = typeof t[0] == "number" ? void 0 : i, c = rn(r) ? r.map(un) : un(r) || tn, l = {
		done: !1,
		value: t[0]
	}, u = o ? -1 : 0;
	if (o && !s) {
		for (let e = 1; e < t.length; e++) if (t[e] !== t[e - 1]) {
			if (u >= 0) {
				u = -2;
				break;
			}
			u = e - 1;
		}
	}
	let d = n && n.length === t.length ? n : Zi(t);
	if (u >= 0 || !o) {
		let n = d[u] * e, r = d[u + 1] * e, i = t[u], o = t[u + 1], s = Array.isArray(c) ? c[u] : c, f = (ft.mix || a)(i, o), p = t.length - 2;
		return {
			calculatedDuration: e,
			next: (t) => (l.value = u && t < n ? f(0) : u < p && (t >= r || !e) ? typeof o == "number" ? o : f(1) : f(s(t >= r || !e ? 1 : t <= n ? 0 : (t - n) / (r - n))), l.done = t >= e, l)
		};
	}
	let f = o(Qi(d, e), t, {
		ease: Array.isArray(c) ? c : $i(t, c),
		mixer: s
	});
	return {
		calculatedDuration: e,
		next: (t) => (l.value = f(t), l.done = t >= e, l)
	};
}
var na = o((() => {
	I(), Xi(), qi();
}));
// node_modules/motion-dom/dist/es/animation/utils/replace-transition-type.mjs
function ra(e, t) {
	let { type: n } = e;
	typeof n == "string" && (e.type = n === "tween" || n === "keyframes" ? t : ia[n]);
}
var ia, aa = o((() => {
	or(), ir(), ia = {
		decay: ar,
		inertia: ar,
		spring: rr
	};
}));
// node_modules/motion-dom/dist/es/animation/track.mjs
function z(e, t) {
	let { options: n } = e;
	ra(n, ea);
	let { type: r, repeat: i = 0, repeatDelay: a = 0, repeatType: o, velocity: s = 0 } = n, { keyframes: c } = n, l = r || ea;
	if (t && l === ea && o !== "mirror") {
		oa(e, n.duration ?? 300, i, a), e.generator = void 0, e.mixKeyframes = void 0;
		return;
	}
	if (e.mixKeyframes = void 0, l !== ea && typeof c[0] != "number") {
		let t = n.mixer?.(c[0], c[1]) || Gi(c[0], c[1]);
		e.mixKeyframes = (e) => t(e / 100), c = [0, 100];
	}
	let u = l(c === n.keyframes ? n : {
		...n,
		keyframes: c
	});
	o === "mirror" && (e.mirroredGenerator = l({
		...n,
		keyframes: [...c].reverse(),
		velocity: -s
	})), u.calculatedDuration === null && (u.calculatedDuration = On(u)), oa(e, u.calculatedDuration, i, a), e.generator = u;
}
function oa(e, t, n, r) {
	e.calculatedDuration = t, e.resolvedDuration = t + r, e.totalDuration = e.resolvedDuration * (n + 1) - r;
}
function sa(e, t, n) {
	let { generator: r, totalDuration: i, mixKeyframes: a, mirroredGenerator: o, resolvedDuration: s } = e, { keyframes: c, repeat: l, repeatType: u, repeatDelay: d } = e.options;
	if (n) {
		let t = e.delayState || (e.delayState = {
			done: !1,
			value: void 0
		});
		return t.value = c[0], t;
	}
	let f = t, p = r;
	if (l) {
		let e = Math.min(t, i) / s, n = Math.floor(e), r = e % 1;
		!r && e >= 1 && (r = 1), r === 1 && n--, n = Math.min(n, l + 1), n % 2 && (u === "reverse" ? (r = 1 - r, d && (r -= d / s)) : u === "mirror" && (p = o)), f = lt(0, 1, r) * s;
	}
	let m = p.next(f);
	return a && (m.value = a(m.value)), m;
}
var ca = o((() => {
	I(), qi(), na(), An(), aa();
})), la, ua, da = o((() => {
	I(), la = 40, ua = (e, t) => t - e > la && !ft.useManualTiming ? t : e;
}));
// node_modules/motion-dom/dist/es/animation/utils/notify-inspector.mjs
function fa(e, t) {
	return {
		kind: e,
		animation: t,
		timestamp: gn.now(),
		frameTimestamp: fn.timestamp,
		frameIsProcessing: fn.isProcessing
	};
}
function pa(e, t, n) {
	let r = globalThis.__MOTION_INSPECT__;
	if (r) try {
		r({
			...fa("animation-start", e),
			options: n ? {
				...t,
				...n
			} : t
		});
	} catch {}
}
function ma(e, t) {
	let n = globalThis.__MOTION_INSPECT__;
	if (n) try {
		n({
			...fa("layout-animation-start", e),
			node: t
		});
	} catch {}
}
var ha = o((() => {
	pn(), _n();
})), ga, _a = o((() => {
	ga = class {
		constructor() {
			this.isResolved = !1;
		}
		get finished() {
			return this._finished || (this._finished = this.isResolved ? Promise.resolve() : new Promise((e) => {
				this._resolve = e;
			}));
		}
		updateFinished() {
			this._finished = this._resolve = void 0, this.isResolved = !1;
		}
		notifyFinished() {
			this.isResolved = !0, this._resolve?.();
		}
		then(e, t) {
			return this.finished.then(e, t);
		}
	};
})), va, ya, ba = o((() => {
	va = /* @__PURE__ */ new WeakMap(), ya = {};
})), xa, Sa, Ca, wa, Ta, Ea, Da, Oa, ka, Aa, ja, Ma, Na, Pa, Fa, Ia, La, Ra, za, Ba, Va, Ha, Ua, Wa, Ga, Ka, qa, Ja, Ya, Xa, Za, Qa, $a, eo, to, no, ro, io, ao, oo, so = o((() => {
	ba(), gr(), pn(), xa = /* @__PURE__ */ new Set(), Sa = 0, Ca = (e, t) => {
		t ? xa.add(e) : xa.delete(e), Sa = xa.size;
	}, wa = /* @__PURE__ */ new Map(), Ta = /* @__PURE__ */ new Map(), Ea = (e) => e.size >= 6, Da = () => Ea(Ta) || Ea(wa), Oa = (e) => Ea(Ta) && Ta.has(e) || Ea(wa) && wa.has(e), ka = /* @__PURE__ */ new Set(), Aa = 1e3 / 60, ja = Aa, Ma = 0, Na = 0, Pa = 0, Fa = 0, Ia = 0, La = 0, Ra = 0, Ba = () => Fa = performance.now(), Va = 4, Ha = () => {
		let e = performance.now();
		if (!Pa || e - Fa > 500) return Ra = 0;
		La += Math.max(e - Ra - Va - 1, 0), Ra = e, setTimeout(Ha, Va);
	}, Ua = {
		computer: 2e3,
		touch: 100,
		max: 500
	}, Ga = () => typeof matchMedia < "u" && (Wa || (Wa = matchMedia("(pointer:coarse)"))).matches, Ka = (e) => Math.max(Ta.size, wa.size) > e, qa = () => Ka(Ga() ? Ua.touch : Ua.computer), Ja = (e) => ja > Aa * e && Ma > (Ka(Ua.max) && Ga() ? Ka(Ua.max * 2) ? 1e400 : Aa : Math.max(Aa, Na) / 4), Ya = !1, Xa = 0, Za = 0, Qa = 30, $a = (e) => e.schedule(!0), eo = (e) => {
		Ya = e, Xa = 12, Za = 0, e ? (ka.forEach($a), ka.clear()) : xa.forEach(ro);
	}, to = () => {
		let { timestamp: e } = fn;
		if (Pa && e - Pa < 500 && (ja += (Math.min(e - Pa, 100) - ja) * .1, Ma += (Math.max(La - Ia, 0) - Ma) * .1, Na += (Ia - Na) * .1, Aa = Math.max(4, Math.min(Aa, ja))), Pa = e, La = 0, Ia = (Fa = performance.now()) - e, !za && typeof MessageChannel < "u" && typeof requestAnimationFrame < "u") {
			let e = new MessageChannel();
			za = e.port2, e.port1.onmessage = () => {
				Ia += performance.now() - Fa, requestAnimationFrame(Ba);
			};
		}
		Ra || (Ra = Fa, setTimeout(Ha, Va)), za?.postMessage(0), Xa && --Xa || (Ya ? Ja(1.1) ? Za = 0 : ++Za >= Qa && (Qa *= 2, eo(!1)) : Ja(1.25) ? eo(!0) : xa.forEach(ro));
	}, no = (e) => !!(ya.mark = oo) && Da() && !Ya && qa() && !!ka.add(e), ro = (e) => e.isScrolling || no(e) && e.demote(!0), io = (e) => ka.delete(e), ao = () => {
		wa = Ta, Ta = /* @__PURE__ */ new Map(), wa.forEach((e, t) => e?.animation?.state === "running" && Ta.set(t, e)), Da() && qa() ? to() : (eo(!0), Ya = !1, Xa = Pa = Ma = Na = 0, ja = Aa = 1e3 / 60, Qa = 30), wa.size ? L.postRender(ao) : Pa = 0;
	}, oo = (e, t) => {
		Ta.has(e) ? t && Ta.set(e, t) : (Ta.size || L.postRender(ao), Ta.set(e, t));
	};
}));
// node_modules/motion-dom/dist/es/animation/MultiValueAnimation.mjs
function co(e) {
	_o(e.parent, gn.now());
	let t = e.group = e.composition.join(e);
	t.isJS || t.schedule(!1);
}
function lo(e) {
	let { parent: t, group: n } = e;
	e.isDone || t.numDone++, e.isDone = !0, e.notifyFinished(), e.onDone(), e.pooled && io(e), e.plan.transition.onComplete?.(), n && !n.isFinishing && n.release(e), (e.native || n) && Co(t);
}
function uo(e) {
	let { options: t } = e;
	return Tn(t.keyframes, t, t.finalKeyframe, e.parent.playbackSpeed);
}
function fo(e) {
	e.isStopped || (e.parent.state === "idle" || e.options.onStop?.(), e.isStopped = !0, e.resolver?.cancel(), Do(e), Mo(e.parent, e));
}
function po(e, t) {
	return e.holdTime ?? Math.round((t - e.startTime) * e.playbackSpeed * 1e4) / 1e4;
}
function mo(e, t) {
	for (let n of e.tracks) n.isStopped || n.options[t]?.();
}
function ho(e, t, [n, r]) {
	let { name: i, keyframes: a, times: o, delay: s } = e.options, c = Ro = { [i]: a };
	o && (c.offset = o), r && (c.easing = r);
	let l = xn(t, c, {
		...n,
		delay: s
	});
	return Po(e.native = l, e), l;
}
function go(e, t) {
	if (e.isCancelled) return t.cancel();
	e.startTime !== null && (e.state === "paused" ? (t.pause(), t.currentTime = e.holdTime ?? 0) : (t.startTime = _o(e, gn.now()), e.holdTime === null || (t.currentTime = e.holdTime)));
}
function _o(e, t) {
	return e.startTime === e.pendingStartTime && (e.startTime = ua(e.startTime, t)), e.pendingStartTime = void 0, e.startTime;
}
function vo(e, t, n) {
	for (let r of e.tracks) {
		let { native: e } = r;
		e && !r.isStopped && (n || !r.isScrolling) && t(e, r);
	}
}
function yo(e, t) {
	let n = gn.now(), { state: r, playbackSpeed: i } = e.parent, a = t(n);
	return e.value.setWithVelocity(r === "running" && i ? t(n - 10) : a, a, 10), a;
}
function bo(e, { calculatedDuration: t, options: n }, r, i = xo(e)) {
	return i ? r * (t + (n.delay || 0)) / i : r;
}
function xo(e) {
	return e.unfollow && kt(e.iterationDuration);
}
function So(e, t) {
	let n = t.native, r = t.options.pseudoElement;
	t.native = void 0, Po(n, t, !1), Lo?.[3] === n && (Lo = void 0);
	let i = (Bo.get(n) || 1) - 1, a = i > 0;
	if (a && Bo.set(n, i), a && n.effect.setKeyframes(n.effect.getKeyframes().map(({ [t.name]: e, ...n }) => n)), !t.isDone && e.startTime !== null) {
		let e = yo(t, (e) => Vo(t, e));
		r || Ho(t, e);
	}
	r || a || n.cancel();
}
function Co(e) {
	e.numDone < e.tracks.length - e.numOut || (e.startTime !== null && (e.currentTime = e.playbackSpeed < 0 ? 0 : e.totalDuration, Ao(e, "finished")), e.isInterrupted || e.notifyFinished());
}
function wo(e) {
	let { driver: t = _r, startTime: n } = e.options;
	e.driver || (e.driver = t((t) => {
		e.tick(t), e.isOffloaded && e.driver?.stop();
	})), mo(e, "onPlay");
	let r = e.driver.now();
	e.state === "finished" ? (e.updateFinished(), e.startTime = r + (e.playbackSpeed < 0 ? e.calculatedDuration : 0)) : e.holdTime === null ? e.startTime || (e.startTime = n ?? (e.pendingStartTime = r)) : e.startTime = r - e.holdTime / (e.playbackSpeed || 1), e.holdTime = null, e.state = "running", e.driver.start();
}
function To(e) {
	e.state = "paused", e.updateTime(gn.now()), e.holdTime = e.currentTime;
}
function Eo(e, t, n) {
	for (let r of e.tracks) {
		let { group: e } = r;
		!r.composition || !r.isReady || r.isStopped || r.isDone || r.scrollTimeline || (n ? co(r) : e && !e.isJS && e.schedule(!1, t));
	}
}
function Do(e) {
	let { value: t } = e;
	t.animation === e && (t.animation = void 0);
}
function Oo(e) {
	e.tracks.forEach(Do);
}
function ko(e) {
	for (let t of e.tracks) t.group?.release(t);
}
function Ao(e, t = "idle") {
	e.state = t, e.driver?.stop(), e.driver = void 0, e.startTime = e.holdTime = null;
}
function jo(e, t) {
	if (t.pooled && io(t), t.native) So(e, t);
	else if (t.isAccelerated()) t.sync();
	else {
		let n = gn.now();
		t.isReady && !t.isDone && e.startTime !== null && t.value.updatedAt !== n && (t.value.updatedAt = n, t.update(Vo(t, n)));
	}
}
function Mo(e, t) {
	jo(e, t), t.group?.release(t), t.isReady || e.numPending--, t.isDone && (t.isDone = !1, e.numDone--), e.isInterrupted = !0, e.numOut++, e.numOut === e.tracks.length && Ao(e);
}
function No() {
	let e = this.tracks;
	if (Po(this), !e[0].options.pseudoElement) {
		for (let t of e) {
			let e = uo(t);
			t.update(e), Ho(t, e);
		}
		this.cancel();
	}
	e.forEach((e) => e.isStopped || lo(e));
}
function Po(e, t, n = !0) {
	let r = e.tracks || [];
	for (let e of t ? [t] : r) e.pooled && Ca(e, !!t && n);
	r = t ? r.filter((e) => e !== t).concat(n ? t : []) : [], e.tracks = r.length ? r : void 0, e.onfinish = r.length ? No : null;
}
var Fo, Io, Lo, Ro, zo, Bo, Vo, Ho, Uo = o((() => {
	I(), _n(), Cn(), wn(), or(), vr(), ca(), da(), ha(), _a(), so(), Fo = class extends ga {
		constructor(e, t, n, r, i) {
			super(), this.parent = e, this.options = t, this.value = n, this.plan = r, this.onDone = i, this.name = t.name, this.calculatedDuration = this.resolvedDuration = this.totalDuration = 0, this.stop = () => fo(this);
		}
		update(e) {
			this.value.set(e), this.plan.transition.onUpdate?.(e);
		}
		init() {
			this.resolver = void 0, this.isStopped || (this.isReady = !0, this.composition && (this.canAccelerate = this.composition.canAccelerate(this.options)), z(this, this.canAccelerate), this.parent.onTrackReady(this), this.composition && this.parent.state === "running" && co(this));
		}
		at(e) {
			return (this.scrollTimeline && this.group?.scrollTime(this)) ?? bo(this.parent, this, po(this.parent, e));
		}
		sampleAt(e, t) {
			return this.sampleTime(this.at(e), t);
		}
		sampleTime(e, t, n) {
			this.generator || z(this);
			let { options: r, totalDuration: i } = this;
			return e -= r.delay || 0, !n && e >= i && r.type !== ar ? Tn(r.keyframes, r, t ? void 0 : r.finalKeyframe) : sa(this, Math.max(e, 0), e < 0).value;
		}
		isAccelerated() {
			let { group: e } = this;
			return e && !e.isJS && this.canAccelerate && !this.isDone && e.tracks.has(this);
		}
		demote() {
			let { parent: e } = this;
			this.native && (So(e, this), this.generator || z(this), e.state === "running" && e.driver?.start());
		}
		schedule() {
			let { parent: e, pooled: t } = this;
			if (!(this.native || this.isDone || this.isStopped || e.isStopped || e.isCancelled || e.unfollow || !t)) try {
				let n = ho(this, ...t);
				n.playbackRate = e.playbackSpeed, go(e, n);
			} catch {}
		}
		sync() {
			yo(this, (e) => this.sampleAt(e, !0));
		}
		get grouped() {
			return this.parent;
		}
		liveValue() {
			return this.native && !this.isDone || this.isAccelerated() ? this.sampleAt(gn.now()) : void 0;
		}
		get state() {
			return this.isDone ? "finished" : this.isStopped ? "idle" : this.parent.state;
		}
		get startTime() {
			return this.parent.startTime;
		}
		get speed() {
			return this.parent.playbackSpeed;
		}
		set speed(e) {
			this.parent.speed = e;
		}
		complete() {
			this.isDone || (this.update(this.options.type === ar ? this.sampleAt(gn.now()) : uo(this)), lo(this));
		}
	}, Io = class extends ga {
		constructor(e) {
			super(), this.state = "idle", this.playbackSpeed = 1, this.tracks = [], this.startTime = this.holdTime = null, this.calculatedDuration = this.totalDuration = this.currentTime = this.numPending = this.numDone = this.numOut = 0, this.options = { driver: e }, this.stop = () => this.stopAnimation();
		}
		updateTime(e) {
			this.currentTime = this.holdTime ?? Math.round(e - this.startTime) * this.playbackSpeed;
		}
		add(e, t, n, r) {
			let i = new Fo(this, e, t, n, r);
			return this.tracks.push(i), this.numPending++, i;
		}
		onTrackReady(e, t = e) {
			pa(t, e.options), this.numPending--, this.js?.start();
			let { calculatedDuration: n, totalDuration: r, options: i } = e;
			n > this.calculatedDuration && (this.calculatedDuration = n);
			let a = r + (i.delay || 0);
			a > this.totalDuration && (this.totalDuration = a);
		}
		start() {
			wo(this), this.options.autoplay === !1 ? To(this) : Eo(this, !1, !0), vo(this, (e) => go(this, e));
		}
		pool(e, t, n) {
			if (e.name === "transform" && !n[0].pseudoElement && (e.pooled = [t, n], no(e))) return e.init();
			e.resolver = void 0;
			let r = zo(e, n), i;
			r && Lo?.[0] === this && Lo[1] === t && Lo[2] === r ? (Lo[4][e.name] = e.options.keyframes, i = Lo[3], Bo.set(i, (Bo.get(i) || 1) + 1), i.effect.setKeyframes(Lo[4]), Po(e.native = i, e)) : (i = ho(e, t, n), r && i.effect.setKeyframes && (Lo || queueMicrotask(() => Lo = void 0), Lo = [
				this,
				t,
				r,
				i,
				Ro
			]));
			let { duration: a, iterations: o } = n[0];
			e.calculatedDuration = e.resolvedDuration = a, e.totalDuration = a * o, e.isReady = !0, this.onTrackReady(e), go(this, i);
		}
		get js() {
			return this.isOffloaded ? this.driver : void 0;
		}
		tick(e) {
			if (this.startTime === null) return;
			_o(this, e);
			let { playbackSpeed: t, holdTime: n, totalDuration: r, tracks: i } = this;
			t && (this.startTime = Math.min(this.startTime, t > 0 ? e : e - r / t)), this.updateTime(e);
			let a = this.currentTime, o = t >= 0, s = n === null, c = this.state === "finished" && s, l = this.state === "running" && s, u = xo(this), d = this.numPending, f = 0, p = !1;
			for (let e = 0; e < i.length; e++) {
				let t = i[e];
				if (t.isDone || t.isStopped || !t.isReady) continue;
				let { options: n } = t, r = n.delay || 0, s = t.totalDuration, m = bo(this, t, a, u) - (o ? r : -r), h = o ? m < 0 : m > s, g = c ? s : Math.max(m, 0);
				if (p || (p = !0, this.currentTime = g), t.native || !c && !this.isCancelling && t.isAccelerated()) {
					d++, f++;
					continue;
				}
				if (h && !c && t.value.get?.() === n.keyframes[0] && !t.plan.transition.onUpdate && !t.value.passiveEffect) {
					d++;
					continue;
				}
				t.generator || z(t);
				let _ = sa(t, g, h), { value: v } = _, y = !h && (o ? t.calculatedDuration < 1e400 ? g >= s : _.done : g <= 0), b = c || l && y;
				b && n.type !== ar && (v = uo(t)), t.update(v), b ? lo(t) : d++;
			}
			this.numOut && (this.tracks = i.filter((e) => !e.isStopped), this.numOut = 0), this.isOffloaded = d > 0 && d === f, !d && (l || c) && this.finish();
		}
		finish() {
			Ao(this, "finished"), Co(this);
		}
		stopAnimation() {
			for (let e of this.tracks) e.isStopped || jo(this, e);
			this.isStopped = !0, Oo(this), this.state !== "idle" && (Ao(this), mo(this, "onStop")), ko(this);
		}
	}, zo = ({ name: e, plan: t, options: { delay: n, times: r, keyframes: i } }, [a, o]) => e !== "transform" && e !== "opacity" || a.pseudoElement || o || r ? "" : [
		a.duration,
		a.easing,
		a.iterations,
		a.direction,
		n,
		i.length,
		t.base.allowFlatten
	] + "", Bo = /* @__PURE__ */ new WeakMap(), Vo = (e, t) => e.sampleTime(e.at(t), !1, !0), Ho = (e, t) => {
		let n = e.value.owner.current;
		n && bn(n, e.name, t);
	};
})), B, Wo = o((() => {
	B = {};
}));
// node_modules/motion-dom/dist/es/utils/supports/memo.mjs
function Go(e, t) {
	let n = /* @__PURE__ */ bt(e);
	return () => B[t] ?? n();
}
var Ko = o((() => {
	I(), Wo();
}));
// node_modules/motion-dom/dist/es/render/dom/parse-transform.mjs
function qo(e) {
	return +!!e.includes("scale");
}
function Jo(e, t) {
	if (!e || e === "none") return qo(t);
	let n = e.match(/^matrix(3d)?\(([-\d.e\s,]+)\)$/u);
	if (!n) return qo(t);
	let r = (n[1] ? rs : Qo)[t], i = n[2].split(",").map((e) => parseFloat(e));
	return typeof r == "function" ? r(i) : i[r];
}
function Yo(e) {
	is = !0;
	try {
		e();
	} finally {
		is = !1, as = os = void 0;
	}
}
var Xo, Zo, Qo, $o, es, ts, ns, rs, is, as, os, ss, cs = o((() => {
	Xo = (e) => e * 180 / Math.PI, Zo = (e) => {
		let t = Xo(Math.atan2(e[1], e[0]));
		return $o(t);
	}, Qo = {
		x: 4,
		y: 5,
		translateX: 4,
		translateY: 5,
		scaleX: 0,
		scaleY: 3,
		scaleZ: () => 1,
		scale: (e) => (Math.abs(e[0]) + Math.abs(e[3])) / 2,
		rotate: Zo,
		rotateZ: Zo,
		skewX: (e) => Xo(Math.atan(e[1])),
		skewY: (e) => Xo(Math.atan(e[2])),
		skew: (e) => (Math.abs(e[1]) + Math.abs(e[2])) / 2
	}, $o = (e) => (e %= 360, e < 0 && (e += 360), e), es = Zo, ts = (e) => Math.hypot(e[0], e[1]), ns = (e) => Math.hypot(e[4], e[5]), rs = {
		x: 12,
		y: 13,
		z: 14,
		translateX: 12,
		translateY: 13,
		translateZ: 14,
		scaleX: ts,
		scaleY: ns,
		scaleZ: (e) => Math.hypot(e[8], e[9], e[10]),
		scale: (e) => (ts(e) + ns(e)) / 2,
		rotateX: (e) => $o(Xo(Math.atan2(e[6], e[5]))),
		rotateY: (e) => $o(Xo(Math.atan2(-e[2], e[0]))),
		rotateZ: es,
		rotate: es,
		skewX: (e) => Xo(Math.atan(e[4])),
		skewY: (e) => Xo(Math.atan(e[1])),
		skew: (e) => (Math.abs(e[1]) + Math.abs(e[4])) / 2
	}, is = !1, ss = (e, t) => (is && e === as || (as = e, os = getComputedStyle(e).transform || "none"), Jo(os, t));
}));
// node_modules/motion-dom/dist/es/value/types/complex/filter.mjs
function ls(e) {
	let [t, n] = e.slice(0, -1).split("(");
	if (t === "drop-shadow") return e;
	let [r] = n.match(Nr) || [];
	if (!r) return e;
	let i = n.replace(r, ""), a = +!!us.has(t);
	return r !== n && (a *= 100), t + "(" + a + i + ")";
}
var us, ds, fs, ps = o((() => {
	Si(), Pr(), us = /* @__PURE__ */ new Set([
		"brightness",
		"contrast",
		"saturate",
		"opacity"
	]), ds = /\b([a-z-]*)\(.*?\)/gu, fs = /* @__PURE__ */ Object.assign({}, xi, { getAnimatableNone: (e) => {
		let t = e.match(ds);
		return t ? t.map(ls).join(" ") : e;
	} });
})), ms, hs = o((() => {
	Si(), ms = /* @__PURE__ */ Object.assign({}, xi, { getAnimatableNone: (e) => {
		let t = xi.parse(e);
		return xi.createTransformer(e)(t.map((e) => typeof e == "number" ? 0 : typeof e == "object" ? {
			...e,
			alpha: 1
		} : e));
	} });
}));
// node_modules/motion-dom/dist/es/value/types/utils/animatable-none.mjs
function gs(e, t) {
	return e === _s && t === vs || (ys = (e === "filter" || e === "WebkitFilter" ? fs : e === "mask" || e === "WebkitMask" ? ms : xi).getAnimatableNone(t), _s = e, vs = t), ys;
}
var _s, vs, ys, bs = o((() => {
	Si(), ps(), hs();
}));
// node_modules/motion-dom/dist/es/animation/keyframes/utils/fill-wildcards.mjs
function xs(e) {
	for (let t = 1; t < e.length; t++) e[t] ?? (e[t] = e[t - 1]);
}
var Ss, Cs, ws = o((() => {
	Ss = [
		"transformPerspective",
		"x",
		"y",
		"z",
		"translateX",
		"translateY",
		"translateZ",
		"scale",
		"scaleX",
		"scaleY",
		"scaleZ",
		"rotate",
		"rotateX",
		"rotateY",
		"rotateZ",
		"skew",
		"skewX",
		"skewY"
	], Cs = /* @__PURE__ */ new Set([...Ss, "pathRotation"]);
}));
// node_modules/motion-dom/dist/es/animation/keyframes/utils/unit-conversion.mjs
function Ts(e) {
	let t = [];
	return ks.forEach((n) => {
		let r = e.getValue(n);
		if (r !== void 0) {
			let e = r.get(), i = qo(n);
			if (e === i) return;
			t.push([n, e]), r.set(i);
		}
	}), t;
}
function Es(e, t, n, r, i, a) {
	let o = parseFloat(e);
	if (!isNaN(o)) return o;
	let { min: s, max: c } = t()[n], l = c - s;
	return a === "border-box" ? l : l - parseFloat(r) - parseFloat(i);
}
var Ds, Os, ks, As, js, Ms, Ns, Ps = o((() => {
	cs(), ws(), Mr(), ei(), Ds = (e) => e === kr || e === R, Os = /* @__PURE__ */ new Set([
		"x",
		"y",
		"z"
	]), ks = /* @__PURE__ */ Ss.filter((e) => !Os.has(e)), As = /* @__PURE__ */ new Set(["bottom", "right"]), js = ({ transform: e }) => Jo(e, "x"), Ms = ({ transform: e }) => Jo(e, "y"), Ns = {
		width: ({ width: e, paddingLeft: t = "0", paddingRight: n = "0", boxSizing: r }, i) => Es(e, i, "x", t, n, r),
		height: ({ height: e, paddingTop: t = "0", paddingBottom: n = "0", boxSizing: r }, i) => Es(e, i, "y", t, n, r),
		top: ({ top: e }) => parseFloat(e),
		left: ({ left: e }) => parseFloat(e),
		bottom: ({ top: e }, t) => {
			let { y: n } = t();
			return parseFloat(e) + (n.max - n.min);
		},
		right: ({ left: e }, t) => {
			let { x: n } = t();
			return parseFloat(e) + (n.max - n.min);
		},
		x: js,
		y: Ms,
		translateX: js,
		translateY: Ms
	};
}));
// node_modules/motion-dom/dist/es/animation/keyframes/KeyframesResolver.mjs
function Fs() {
	if (Vs) {
		let e = [], t = /* @__PURE__ */ new Set(), n = /* @__PURE__ */ new Set();
		zs.forEach((r) => {
			r.needsMeasurement && (e.push(r), t.add(r.element), As.has(r.name) && n.add(r.element));
		});
		let r = /* @__PURE__ */ new Map();
		n.forEach((e) => {
			let t = Ts(e);
			t.length && (r.set(e, t), e.render());
		}), e.forEach((e) => e.measureInitialState()), t.forEach((e) => {
			e.render();
			let t = r.get(e);
			t && t.forEach(([t, n]) => {
				e.getValue(t)?.set(n);
			});
		}), e.forEach((e) => e.measureEndState()), e.forEach((e) => {
			e.suspendedScrollY !== void 0 && window.scrollTo(0, e.suspendedScrollY);
		});
	}
	Vs = !1, Bs = !1, zs.forEach((e) => e.complete(Hs)), zs.clear();
}
function Is() {
	Yo(() => zs.forEach((e) => {
		e.readKeyframes(), e.needsMeasurement && (Vs = !0);
	}));
}
function Ls(e, t, n) {
	if (typeof e == "string") {
		if (mt(e) || vt(e)) return parseFloat(e);
		if (!xi.test(e) && xi.test(n)) return gs(t, n);
	}
	return e ?? void 0;
}
function Rs(e, t, n, r) {
	e.setCurrent(t), r && n?.latestValues && (n.latestValues[r] = t);
}
var zs, Bs, Vs, Hs, Us, Ws = o((() => {
	I(), cs(), Si(), bs(), Ps(), gr(), zs = /* @__PURE__ */ new Set(), Bs = !1, Vs = !1, Hs = !1, Us = class {
		constructor(e, t, n, r, i, a = !1) {
			this.state = "pending", this.needsMeasurement = !1, this.unresolvedKeyframes = [...e], this.onComplete = t, this.name = n, this.motionValue = r, this.element = i, this.isAsync = a;
		}
		scheduleResolve() {
			this.state = "scheduled", this.isAsync ? (zs.add(this), Bs || (Bs = !0, L.read(Is), L.resolveKeyframes(Fs))) : (this.readKeyframes(), this.complete());
		}
		readKeyframes() {
			let { unresolvedKeyframes: e, name: t, element: n, motionValue: r } = this;
			if (e[0] === null) {
				let i = r?.get(), a = e[e.length - 1];
				if (i !== void 0) e[0] = i;
				else if (n && t) {
					let r = Ls(n.readValue(t, a), t, a);
					r !== void 0 && (e[0] = r);
				}
				if (e[0] === void 0 && (e[0] = a), r && i === void 0) {
					let i = e[0];
					e.some((e) => e !== null && e !== i) ? Rs(r, i, n, t) : r.set(i);
				}
			}
			xs(e);
		}
		measureInitialState() {}
		measureEndState() {}
		complete(e = !1) {
			this.state = "complete", this.onComplete(this.unresolvedKeyframes, this.finalKeyframe, e), zs.delete(this);
		}
		cancel() {
			this.state === "scheduled" && (zs.delete(this), this.state = "pending");
		}
		resume() {
			this.state === "pending" && this.scheduleResolve();
		}
	};
})), Gs, Ks = o((() => {
	Gs = (e, t) => t && typeof e == "number" ? t.transform(e) : e;
})), qs, Js = o((() => {
	qs = {
		test: (e) => typeof e == "number",
		parse: parseFloat,
		transform: Math.round
	};
})), Ys, Xs = o((() => {
	Mr(), ei(), Ys = {
		rotate: Yr,
		pathRotation: Yr,
		rotateX: Yr,
		rotateY: Yr,
		rotateZ: Yr,
		scale: jr,
		scaleX: jr,
		scaleY: jr,
		scaleZ: jr,
		skew: Yr,
		skewX: Yr,
		skewY: Yr,
		distance: R,
		translateX: R,
		translateY: R,
		translateZ: R,
		x: R,
		y: R,
		z: R,
		perspective: R,
		transformPerspective: R,
		opacity: Ar,
		originX: $r,
		originY: $r,
		originZ: R
	};
})), Zs, Qs = o((() => {
	Js(), Mr(), ei(), Xs(), Zs = /* @__PURE__ */ Object.assign({
		borderWidth: R,
		borderTopWidth: R,
		borderRightWidth: R,
		borderBottomWidth: R,
		borderLeftWidth: R,
		borderRadius: R,
		borderTopLeftRadius: R,
		borderTopRightRadius: R,
		borderBottomRightRadius: R,
		borderBottomLeftRadius: R,
		width: R,
		maxWidth: R,
		height: R,
		maxHeight: R,
		top: R,
		right: R,
		bottom: R,
		left: R,
		inset: R,
		insetBlock: R,
		insetBlockStart: R,
		insetBlockEnd: R,
		insetInline: R,
		insetInlineStart: R,
		insetInlineEnd: R,
		padding: R,
		paddingTop: R,
		paddingRight: R,
		paddingBottom: R,
		paddingLeft: R,
		paddingBlock: R,
		paddingBlockStart: R,
		paddingBlockEnd: R,
		paddingInline: R,
		paddingInlineStart: R,
		paddingInlineEnd: R,
		margin: R,
		marginTop: R,
		marginRight: R,
		marginBottom: R,
		marginLeft: R,
		marginBlock: R,
		marginBlockStart: R,
		marginBlockEnd: R,
		marginInline: R,
		marginInlineStart: R,
		marginInlineEnd: R,
		fontSize: R,
		backgroundPositionX: R,
		backgroundPositionY: R
	}, Ys, {
		zIndex: qs,
		fillOpacity: Ar,
		strokeOpacity: Ar,
		numOctaves: qs
	});
}));
// node_modules/motion-dom/dist/es/render/html/utils/build-transform.mjs
function $s(e, t, n, r = Ss) {
	let i = "";
	for (let a = 0; a < r.length; a++) {
		let o = r[a], s = e[o];
		if (s === void 0) continue;
		let c = n && (t[o] = Gs(s, Zs[o]));
		rc(o, s) || (i += (i && " ") + nc(o, s, c || void 0));
	}
	let a = e.pathRotation;
	return a && (i += (i && " ") + nc("rotate", a)), n ? n(t, i) : i || "none";
}
var ec, tc, nc, rc, ic = o((() => {
	Ks(), Qs(), Xs(), ws(), ec = {
		x: "translateX",
		y: "translateY",
		z: "translateZ",
		transformPerspective: "perspective"
	}, tc = {}, nc = (e, t, n = Gs(t, Ys[e])) => (tc[e] || (tc[e] = (ec[e] || e) + "(")) + n + ")", rc = (e, t) => (typeof t == "number" ? t : parseFloat(t)) === +!!e.startsWith("scale");
})), ac, oc = o((() => {
	ac = ([e, t, n, r]) => `cubic-bezier(${e}, ${t}, ${n}, ${r})`;
})), sc, cc = o((() => {
	oc(), sc = {
		linear: "linear",
		ease: "ease",
		easeIn: "ease-in",
		easeOut: "ease-out",
		easeInOut: "ease-in-out",
		circIn: /*@__PURE__*/ ac([
			0,
			.65,
			.55,
			1
		]),
		circOut: /*@__PURE__*/ ac([
			.55,
			0,
			1,
			.45
		]),
		backIn: /*@__PURE__*/ ac([
			.31,
			.01,
			.66,
			-.59
		]),
		backOut: /*@__PURE__*/ ac([
			.33,
			1.53,
			.69,
			.99
		])
	};
})), lc, uc = o((() => {
	lc = /* @__PURE__ */ new Set([
		"opacity",
		"clipPath",
		"filter",
		"transform"
	]);
})), dc, fc, pc = o((() => {
	dc = /^(?:oklch|oklab|lab|lch|color|color-mix|light-dark)\(/, fc = (e) => e.some((e) => typeof e == "string" && dc.test(e));
})), mc, hc = o((() => {
	mc = ({ mixer: e, keyframes: t }) => e && typeof t[0] != "number" && t.some((n, r) => r && e(t[r - 1], n));
}));
// node_modules/motion-dom/dist/es/animation/waapi/supports/waapi.mjs
function gc(e, t) {
	let { onUpdate: n, transformTemplate: r } = e.motionValue.owner.getProps();
	return !n && !e.hasOnUpdate && (!t || !r) && e.type !== "inertia" && !mc(e);
}
function _c(e) {
	let { motionValue: t, name: n, repeatDelay: r, repeatType: i, damping: a, keyframes: o } = e, s = !!(n && lc.has(n));
	if (!s && !(n && vc.has(n))) return !1;
	let c = t?.owner?.current;
	return !(c instanceof HTMLElement) && !(c instanceof SVGElement) ? !1 : yc() && (s || fc(o)) && !r && i !== "mirror" && a !== 0 && gc(e, n === "transform");
}
var vc, yc, bc = o((() => {
	I(), uc(), pc(), hc(), vc = /* @__PURE__ */ new Set([
		"color",
		"backgroundColor",
		"outlineColor",
		"fill",
		"stroke",
		"borderColor",
		"borderTopColor",
		"borderRightColor",
		"borderBottomColor",
		"borderLeftColor"
	]), yc = () => !ft.useManualTiming && Object.hasOwnProperty.call(Element.prototype, "animate");
})), xc, Sc = o((() => {
	Ko(), xc = /*@__PURE__*/ Go(() => {
		try {
			document.createElement("div").animate({ opacity: 0 }, { easing: "linear(0, 1)" });
		} catch {
			return !1;
		}
		return !0;
	}, "linearEasing");
}));
// node_modules/motion-dom/dist/es/animation/waapi/transforms/TransformAnimation.mjs
function Cc(e) {
	let t = Lc(e);
	return (Hc(t, "transform") || "none") === "none" && !Hc(t, "pathRotation") && !t.projection?.isProjecting() && gc(e, !0);
}
function wc(e, t) {
	let { startTime: n, calculatedDuration: r, resolvedDuration: i, totalDuration: a, options: o } = e, { speed: s } = e, { keyframes: c, repeat: l, repeatType: u, repeatDelay: d, type: f, delay: p } = o, m = lt(2, Oc, Math.ceil(r / 10)), { ease: h, times: g } = o, _ = g || Zi(c), v;
	if (!(i < 1e400) || !s || u === "mirror" || t && l || _.length !== c.length || _[0] || _[_.length - 1] !== 1 || _.some((e, t) => t && e <= _[t - 1])) return;
	if (f === ea) h ?? (h = "easeInOut"), v = _.slice(1).map((e, t) => Fc(rn(h) ? h[t] || "linear" : h, m));
	else {
		let t = parseFloat(c[0]), n = parseFloat(c[1]) - t;
		if (!(Math.abs(n) > 0)) return;
		_ = [0, 1], v = [En((i) => (parseFloat(e.sampleTime(p + i * r, !0)) - t) / n, m + 1, 1)];
	}
	let y = c, b = n + p / s, x = l ? i : a, S = l + 1, C = u === "reverse", w = () => {
		_.unshift(0), y = [y[0], ...y], v.unshift("linear");
	};
	if (t) {
		if (p) {
			let e = a / (p + a);
			_ = _.map((t) => 1 - e + t * e), w();
		}
		b = x = 0, S = s = 1;
	} else if (l && d) {
		let e = r / i, t = C ? (1 - e) / 2 : 0;
		_ = [..._.map((n) => t + n * e), 1], y = [...y, y[y.length - 1]], v.push("linear"), C && (w(), b -= t * i / s), S -= 1 - e - t;
	}
	return [
		b,
		x,
		S,
		l && C ? "alternate" : "normal",
		s,
		_,
		y,
		v
	];
}
function Tc(e) {
	let t = Lc(e.options), n = Rc(t.current) || Ec(t);
	return n.tracks.add(e), n;
}
function Ec(e) {
	let t = e.current, n = /* @__PURE__ */ new Set(), r = {}, i = [], a = [], o = /* @__PURE__ */ new Set(), s = /* @__PURE__ */ new Map(), c, l = () => ce(!0), u = (e) => {
		clearTimeout(c), e === void 0 || (c = setTimeout(l, e));
	}, d, f, p, m = 0, h = 0, g = !1, _ = !1, v, y = !1, b = !1, x = !1, S = !1, C = !1, w = -1e400, T = (e) => {
		for (let t of n) if (t.name === e) return !0;
	}, E = () => {
		let n = {}, r;
		for (let t of Ss) {
			let i = Hc(e, t);
			i !== void 0 && (r = n[t] = i);
		}
		o.forEach((n) => {
			let r = Hc(e, n);
			r !== void 0 && bn(t, n, r);
		}), r !== void 0 && bn(t, "transform", $s(n, {}));
	}, D = (e = !0) => {
		e && E(), clearTimeout(c), v?.(), d = void 0, f && (f.onfinish = f.oncancel = null, f.cancel(), f = p = void 0, j.isScrolling = !1, Ca(j, !1));
	}, O = (t) => {
		let s = {};
		r = {}, a = [];
		for (let e of n) {
			let { name: n } = e;
			s[n] = e, Cs.has(n) || (a.push(n), o.add(n), Bc(e) && (r[n] = e.sampleAt(t)));
		}
		return i = Ss.filter((n) => {
			let i = s[n];
			if (i && !Bc(i)) return !0;
			let a = r[n] = i ? i.sampleAt(t) : Hc(e, n);
			return a !== void 0 && !rc(n, a);
		}), s;
	}, ee = () => {
		let e = i.length ? { transform: [] } : {};
		for (let t of a) e[t] = [];
		return e;
	}, te = (e, n) => {
		let r = Sn(t, e, n);
		return r.oncancel = () => f === r && le(), f || Ca(j, !0), f = r;
	}, ne = (e, t) => {
		let n = {}, o, s = !1, c = [], l = i.concat(a), u = {};
		for (let r of l) {
			let i = e[r];
			if (!i || Bc(i)) continue;
			let a = wc(i, t);
			if (!a) return;
			n[r] = a;
			let { curve: o } = i.options;
			o && !(u[o]?.[1] >= a[1]) && (u[o] = a);
		}
		for (let t in n) {
			let r = n[t], i = u[e[t].options.curve];
			if (i && (r[1] = i[1], r[7] = i[7]), o) {
				if (r[2] !== o[2] || r[3] !== o[3] || r[4] !== o[4]) return;
				s || (s = Math.abs(r[0] - o[0]) > 1 || Math.abs(r[1] - o[1]) > 1);
			}
			o || (o = r);
		}
		if (!o) return null;
		let { 0: d, 1: f, 2: p, 3: m, 4: h } = o, g = Object.values(n);
		if (s) {
			if (p !== 1 || !(h > 0)) return;
			d = Math.min(...g.map((e) => e[0])), f = Math.max(...g.map(([e, t]) => (e - d) * h + t));
			let e = d;
			for (let [t, n] of [...g].sort((e, t) => e[0] - t[0])) {
				if (t > e + 1) return;
				e = Math.max(e, t + n / h);
			}
			for (let e of g) {
				let t = (e[0] - d) * h;
				e[5] = e[5].map((n) => (t + n * e[1]) / f);
			}
		}
		for (let e of g) for (let t of e[5]) c.includes(t) || c.push(t);
		if (c.sort(Ic), g.every((e) => e[5].length === c.length)) {
			let e = [], t = ee(), i = !0;
			for (let a = 0; a < c.length; a++) {
				let o = {}, s;
				for (let e of l) {
					let c = n[e], l = c ? c[6][a] : r[e];
					c && l !== c[6][a + 1] && (s && s !== c[7][a] && (i = !1), s = c[7][a]), t[e] ? t[e].push(l) : o[e] = l;
				}
				t.transform?.push(Uc(o)), a < c.length - 1 && e.push(s || "linear");
			}
			if (i) return [
				d,
				f,
				p,
				m,
				h,
				c,
				t,
				e
			];
		}
		let _ = p === 1 && !t, v = (e) => d + e * f / h, b = (e, t) => {
			let n = e.length - 1, r = e.indexOf(t);
			return r >= 0 || t > e[n] ? r >= 0 ? r : n : e.findIndex((e) => e > t) - 1;
		}, x = (e, t) => t >= 0 && t < e.length - 1 && e[t] !== e[t + 1], S = c.slice(1).map((e, r) => {
			let i = "linear", a, o = !0;
			for (let s in n) {
				let { 5: l, 6: u, 7: d } = n[s], f = b(l, c[r]);
				if (!x(u, f)) continue;
				let p = d[f];
				((l[f] !== c[r] || l[f + 1] !== e) && (t || p !== "linear") || a && a !== p) && (o = !1), i = a = p;
			}
			if (o) return i;
		}), C = 0;
		if (S.forEach((e, t) => e === void 0 && (C += c[t + 1] - c[t])), C && !_) return;
		let w = Math.max(32 * h / f, 2 * C / Oc), T = [], E = [], D = ee(), O = (t, i, a) => {
			let o = {};
			for (let s of l) {
				let l = r[s];
				if (n[s]) {
					let { 5: r, 6: o } = n[s], u = b(r, c[i]);
					if (l = o[Math.max(u, 0)], x(o, u) && (a || r[u] !== t)) {
						let n = l;
						if (l = e[s].sampleAt(v(t)), typeof l != typeof n) return !0;
					}
				}
				D[s] ? D[s].push(l) : o[s] = l;
			}
			D.transform?.push(Uc(o)), T.push(t);
		};
		for (let e = 0; e < c.length; e++) {
			if (O(c[e], e)) return;
			if (e < S.length) {
				let t = S[e];
				if (t === void 0) {
					for (let t = c[e] + w; t < c[e + 1] - w / 2; t += w) if (E.push("linear"), O(t, e, !0)) return;
				}
				E.push(t || "linear");
			}
		}
		return y = s, [
			d,
			f,
			p,
			m,
			h,
			T,
			D,
			E
		];
	}, re = (e, t) => {
		let n = [
			t,
			i + "",
			a + ""
		];
		for (let t of i.concat(a)) {
			let i = e[t];
			if (i && !Bc(i)) {
				let { delay: e, velocity: t, times: r, keyframes: a } = i.options;
				n.push(i.plan, i.startTime, i.speed, e, t, r + "", a.length, ...a);
			} else n.push(r[t]);
		}
		let o;
		if (Kc && qc(Kc[0], n)) [, o, y] = Kc;
		else {
			if (o = ne(e), !o) return o;
			Kc || L.postRender(() => Kc = void 0), Kc = [
				n,
				o,
				y
			];
		}
		let s = [...o];
		return s[6] = { ...o[6] }, s;
	}, ie = (e, t) => {
		let o = 1e400, s = [], c = [];
		for (let e of n) {
			if (e.speed < 0) return;
			Bc(e) || (c.push(e), o = Math.min(o, Vc(e)));
		}
		if (!(o < 1e400)) return;
		let l = o - t, u = Math.max(jc, l / Oc);
		for (let e = t; e < o; e += u) s.push(e);
		s.push(o);
		for (let e of c) {
			let { startTime: n, speed: r, resolvedDuration: i, options: a } = e, { delay: c, repeat: l, repeatType: u } = a;
			if (!l || u !== "loop") continue;
			let d = n + c / r, f = i / r;
			for (let e = d + f * Math.ceil((t - d) / f); e < o; e += f) e > t && s.push(e, e + .01);
		}
		s.sort(Ic);
		let d = (t, n) => {
			let i = e[t];
			return i && !Bc(i) ? i.sampleAt(n) : r[t];
		}, f = ee();
		for (let e of s) {
			let t = {};
			for (let n of i) t[n] = d(n, e);
			f.transform?.push(Uc(t));
			for (let t of a) f[t].push(d(t, e));
		}
		return [
			t,
			l,
			1,
			"normal",
			1,
			s.map((e) => (e - t) / l),
			f
		];
	}, ae = (e) => {
		x = !1, s.clear();
		for (let t of n) s.set(t, [
			t.at(e),
			t.speed,
			Bc(t)
		]);
		let t = O(e);
		y = !1;
		let r = re(t, e);
		if (r === void 0 && (r = ie(t, e)), D(!1), r === null) return E(), !0;
		if (!r) return;
		let [i, a, o, c, f, p, g, _] = r, v = 0;
		if (o === 1 && f > 0) {
			let t = Object.values(g), r = (e) => t.map((t) => t[e]) + "", o = 0, s = p.length - 1;
			for (; o < s && r(o + 1) === r(o);) o++;
			for (; s > o && r(s - 1) === r(s);) s--;
			if (o < s) {
				let t = p[o], r = p[s] - t;
				i += t * a / f, v = (1 - p[s]) * a, a *= r, p = p.slice(o, s + 1).map((e) => (e - t) / r);
				for (let e in g) g[e] = g[e].slice(o, s + 1);
				_ && (_ = _.slice(o, s));
				let c = Math.floor((i - Yc) / Yc) * Yc - e;
				if (c > 0) return n.forEach((e) => e.sync()), u(d = c), !0;
			}
		}
		let b = null, S = !1;
		for (let e in g) {
			let t = g[e];
			t.some((e) => e !== t[0]) ? (b || (b = {}))[e] = t : S = !0;
		}
		S && E(), b && p.length > 2 && (b.offset = p, _?.some((e) => e !== "linear") && (b.easing = _)), m = i - e, h = a * o + v;
		let C = te(b, {
			duration: a,
			iterations: o,
			direction: c,
			endDelay: v,
			easing: p.length > 2 ? "linear" : _?.[0] || "linear",
			fill: "both"
		});
		return f !== 1 && (C.playbackRate = f), C.startTime = gn.now() + m, o < 1e400 && (C.onfinish = l), !0;
	}, k = (e) => {
		s.clear();
		let t = ne(O(gn.now()), !0);
		if (D(!1), !t) return t === null ? E() : le(!0);
		let n = t[6];
		n.offset = t[5], n.easing = t[7];
		let r = te(n, {
			duration: 1e3,
			fill: "both"
		});
		r.timeline = e.timeline, e.onAttach ? e.onAttach(r) : r.play(), p = r, j.isScrolling = !0, io(j);
	}, A = () => !n.size && (S = !0, io(j), Rc(t) === j && va.delete(t), j.isJS || D(), !0), oe = () => {
		let t = gn.now();
		if (j.isJS || (j.isFinishing = !0, n.forEach((n) => {
			if (n.state !== "running" || n.scrollTimeline) return;
			let { speed: i } = n;
			(i > 0 ? Vc(n) <= t + 1 : i < 0 && n.at(t) <= 1) && (n.complete(), r[n.name] = Hc(e, n.name), s.has(n) || (g = !0));
		}), j.isFinishing = !1), _ = !1, S || (n.forEach((e) => zc(e) && n.delete(e)), A())) return;
		let i = !1;
		for (let e of n) {
			let { scrollTimeline: t } = e;
			if (!e.canAccelerate || i !== !1 && t !== i) return le(!0);
			i = t;
		}
		if (!i && no(j)) return le(!0);
		j.isJS && (j.isJS = !1, g = !0);
		let a = g, o = C, c = b && f;
		if (g = C = b = !1, i) return k(i);
		if (x || (x = !!c), !c && (a || x || !Dc.retime?.(n, s, f, d, m, h, u, t, o))) {
			if (o) {
				if (t - w < Mc) return le();
				w = t;
			}
			if (!ae(t)) return le(!0);
		} else if (d !== void 0 && !o) return;
		se(t), n.forEach((e) => Bc(e) && e.sync());
	}, se = (e) => {
		if (v?.(), !f || !y) return;
		let t = 1e400, r = 0;
		for (let i of n) {
			if (Bc(i) || i.speed <= 0) continue;
			let n = Vc(i);
			n > e + 1 && (t = Math.min(t, n)), r = Math.max(r, n);
		}
		t < r - 1 && (v = Ac(t, e, () => {
			let e = _;
			ce(!1), b = !e;
		}));
	}, ce = (e, t) => {
		S || (b = !1, g || (g = e), C || (C = !!t), _ || (_ = !0, fn.isProcessing ? L.render(oe, !1, !0) : Xc(oe)));
	}, le = (e) => {
		if (!(j.isJS || S)) return n.forEach((t) => {
			t.isAccelerated() && t.sync(), e || (t.canAccelerate = !1);
		}), j.isJS = !0, s.clear(), D(), n.forEach((e) => zc(e) || e.parent.js?.start()), n.forEach((e) => e.scrollTimeline && e.observe()), !0;
	}, j = {
		tracks: n,
		isJS: !1,
		isFinishing: !1,
		schedule: ce,
		demote: le,
		scrollTime(e) {
			let t = !j.isJS && p?.effect?.getComputedTiming().progress;
			return typeof t == "number" ? t * e.iterationDuration * 1e3 : void 0;
		},
		release(e) {
			zc(e) && n.delete(e), A() || ce(!0);
		},
		check() {
			if (!j.isJS) {
				for (let t in r) if (Hc(e, t) !== r[t] && !T(t)) return ce(!0, !0);
			}
		}
	};
	return va.set(t, j), j;
}
var Dc, Oc, kc, Ac, jc, Mc, Nc, Pc, Fc, Ic, Lc, Rc, zc, Bc, Vc, Hc, Uc, Wc, Gc, Kc, qc, Jc, Yc, Xc, Zc = o((() => {
	I(), gr(), pn(), _n(), ic(), ws(), na(), wn(), oc(), cc(), bc(), Cn(), uc(), Dn(), Sc(), so(), ba(), Dc = {}, Oc = 50, kc = /* @__PURE__ */ new Map(), Ac = (e, t, n) => {
		e = Math.ceil(e);
		let r = kc.get(e);
		if (!r) {
			let n = r = /* @__PURE__ */ new Set();
			kc.set(e, r), setTimeout(() => {
				kc.delete(e), n.forEach((e) => e());
			}, e - t);
		}
		return r.add(n), () => r.delete(n);
	}, jc = 16, Mc = 100, Nc = /* @__PURE__ */ new WeakMap(), Pc = (e, t) => {
		let n = Nc.get(e);
		return n?.[0] !== t && Nc.set(e, n = [t, En(e, t + 1, 1)]), n[1];
	}, Fc = (e, t) => {
		if (on(e)) return ac(e);
		let n = typeof e == "string" && sc[e];
		return n && n[0] !== "c" ? n : Pc(un(e), t);
	}, Ic = (e, t) => e - t, Lc = (e) => e.motionValue.owner, Rc = (e) => va.get(e), zc = ({ state: e }) => e === "idle" || e === "finished", Bc = (e) => !e.scrollTimeline && (e.parent.holdTime !== null || !e.speed), Vc = (e) => e.startTime + ((e.options.delay || 0) + e.totalDuration) / e.speed, Hc = (e, t) => {
		let n = e.getValue(t);
		return n ? n.get() : e.latestValues?.[t];
	}, Uc = (e) => {
		let t = "";
		for (let n in e) t += nc(n, e[n]) + " ";
		return t || "none";
	}, Wc = {
		canAccelerate: Cc,
		join: Tc
	}, Gc = (e, t, n) => (e !== "pathRotation" && Cs.has(e) || n && e !== "transform" && lc.has(e)) && t.owner?.current instanceof HTMLElement && yc() && xc() ? Wc : void 0, qc = (e, t) => e.length === t.length && e.every((e, n) => e === t[n]), Yc = 100, Xc = (e) => {
		Jc || queueMicrotask(() => {
			let e = Jc;
			Jc = void 0, e.forEach((e) => e());
		}), (Jc || (Jc = [])).push(e);
	};
}));
// node_modules/motion-dom/dist/es/animation/waapi/easing/map-easing.mjs
function Qc(e, t) {
	if (e) return typeof e == "function" ? xc() ? En(e, t) : "ease-out" : on(e) ? ac(e) : Array.isArray(e) ? e.map((e) => Qc(e, t) || sc.easeOut) : sc[e];
}
var $c = o((() => {
	I(), Sc(), Dn(), oc(), cc();
}));
// node_modules/motion-dom/dist/es/animation/generators/utils/is-generator.mjs
function el(e) {
	return typeof e == "function" && "applyToOptions" in e;
}
// node_modules/motion-dom/dist/es/animation/utils/calc-child-stagger.mjs
function tl(e, t, n, r = 0, i = 1, a) {
	let o = typeof n == "function";
	if (!o && !r) return 0;
	let s = (a || nl(e)).indexOf(t), c = e.size;
	return o ? n(s, c) : i === 1 ? s * r : (c - 1 - s) * r;
}
var nl, rl = o((() => {
	nl = (e) => Array.from(e).sort((e, t) => e.sortNodePosition(t));
}));
// node_modules/motion-dom/dist/es/value/index.mjs
function il(e, t) {
	return new cl(e, t);
}
var al, ol, sl, cl, ll = o((() => {
	I(), _n(), gr(), al = 30, ol = (e) => !isNaN(parseFloat(e)), sl = { current: void 0 }, cl = class {
		constructor(e, t = {}) {
			this.canTrackVelocity = null, this.hasAnimated = !1, this.setCurrent(e), this.owner = t.owner;
		}
		setCurrent(e) {
			this.current = e, this.updatedAt = gn.now(), this.canTrackVelocity === null && e !== void 0 && (this.canTrackVelocity = ol(this.current));
		}
		setPrevFrameValue(e = this.current) {
			this.prevFrameValue = e, this.prevUpdatedAt = this.updatedAt;
		}
		onChange(e) {
			return this.on("change", e);
		}
		on(e, t) {
			var n;
			return e === "change" ? (this.addChangeSubscriber(t), () => this.removeChangeSubscriber(t)) : ((n = this.events || (this.events = {}))[e] || (n[e] = new Dt())).add(t);
		}
		addChangeSubscriber(e) {
			var t;
			if (!this.events?.change && !this.changeSubscriber) this.changeSubscriber = e;
			else {
				let n = (t = this.events || (this.events = {})).change || (t.change = new Dt());
				this.changeSubscriber && (n.add(this.changeSubscriber), this.changeSubscriber = void 0), n.add(e);
			}
		}
		removeChangeSubscriber(e) {
			this.changeSubscriber === e ? this.changeSubscriber = void 0 : this.events?.change?.remove(e), this.stopIfUnobserved();
		}
		stopIfUnobserved() {
			L.read(() => {
				!this.changeSubscriber && !this.events?.change?.getSize() && this.stop();
			});
		}
		clearListeners() {
			this.changeSubscriber = void 0;
			for (let e in this.events) this.events[e].clear();
		}
		attach(e, t) {
			this.passiveEffect = e, this.stopPassiveEffect = t;
		}
		set(e) {
			this.passiveEffect ? this.passiveEffect(e, this.boundUpdateAndNotify || (this.boundUpdateAndNotify = (e) => this.updateAndNotify(e))) : this.updateAndNotify(e);
		}
		setWithVelocity(e, t, n) {
			this.set(t), this.prev = void 0, this.prevFrameValue = e, this.prevUpdatedAt = this.updatedAt - n;
		}
		jump(e, t = !0) {
			t && (this.updatedAt = gn.now(), this.stop()), this.updateAndNotify(e), this.prev = e, this.prevUpdatedAt = this.prevFrameValue = void 0, this.stopPassiveEffect?.();
		}
		dirty() {
			let { current: e, changeSubscriber: t } = this;
			t ? t(e) : this.events?.change?.notify(e);
		}
		addDependent(e) {
			(this.dependents || (this.dependents = /* @__PURE__ */ new Set())).add(e);
		}
		removeDependent(e) {
			this.dependents?.delete(e);
		}
		updateAndNotify(e) {
			let t = gn.now(), n = this.prev = this.current;
			if (this.updatedAt !== t && (this.prevFrameValue = n, this.prevUpdatedAt = this.updatedAt), this.current = e, this.updatedAt = t, this.canTrackVelocity === null && e !== void 0 && (this.canTrackVelocity = ol(e)), e !== n && (this.dirty(), this.dependents)) for (let e of this.dependents) e.dirty();
		}
		get() {
			sl.current?.push(this);
			let e = this.animation?.liveValue?.();
			return e === void 0 ? this.current : e;
		}
		getCurrent() {
			return this.current;
		}
		getPrevious() {
			return this.prev;
		}
		getVelocity() {
			let e = gn.now();
			if (!this.canTrackVelocity || this.prevFrameValue === void 0 || e - this.updatedAt > al) return 0;
			let t = Math.min(this.updatedAt - this.prevUpdatedAt, al), { current: n, prevFrameValue: r } = this;
			return Mt(typeof n == "number" && typeof r == "number" ? n - r : parseFloat(n) - parseFloat(r), t);
		}
		start(e) {
			return new Promise((t) => this.run(e, t));
		}
		run(e, t) {
			this.stop(), this.hasAnimated = !0;
			let n = !1, r;
			r = e(() => {
				n = !0, this.events?.animationComplete?.notify(), this.animation === r && (this.animation = void 0), t?.();
			}), n || (this.animation = r), this.events?.animationStart?.notify();
		}
		stop() {
			this.animation && (this.animation.stop(), this.events?.animationCancel?.notify()), this.animation = void 0;
		}
		isAnimating() {
			return !!this.animation;
		}
		destroy() {
			this.dependents?.clear(), this.events?.destroy?.notify(), this.clearListeners(), this.stop(), this.stopPassiveEffect?.();
		}
	};
})), ul, dl = o((() => {
	Si(), ul = (e, t) => t !== "zIndex" && !!(typeof e == "number" || Array.isArray(e) || typeof e == "string" && (xi.test(e) || e === "0") && !e.startsWith("url("));
}));
// node_modules/motion-dom/dist/es/animation/utils/can-animate.mjs
function fl(e) {
	let t = e[0];
	if (e.length === 1) return !0;
	for (let n = 0; n < e.length; n++) if (e[n] !== t) return !0;
}
function pl(e, t, n, r) {
	let i = e[0];
	if (i === null) return !1;
	if (t === "display" || t === "visibility") return !0;
	let a = e[e.length - 1], o = ul(i, t), s = ul(a, t);
	return !o || !s ? !1 : fl(e) || (n === "spring" || el(n)) && r;
}
var ml = o((() => {
	dl();
})), hl, gl, _l, vl, yl, bl = o((() => {
	ws(), hl = {
		type: "spring",
		stiffness: 500,
		damping: 25,
		restSpeed: 10
	}, gl = (e) => ({
		type: "spring",
		stiffness: 550,
		damping: e === 0 ? 2 * Math.sqrt(550) : 30,
		restSpeed: 10
	}), _l = {
		type: "keyframes",
		duration: .8
	}, vl = {
		type: "keyframes",
		ease: [
			.25,
			.1,
			.35,
			1
		],
		duration: .3
	}, yl = (e, { keyframes: t }) => t.length > 2 ? _l : Cs.has(e) ? e.startsWith("scale") ? gl(t[1]) : hl : vl;
}));
// node_modules/motion-dom/dist/es/animation/utils/resolve-transition.mjs
function xl(e, t) {
	if (e?.inherit && t) {
		let { inherit: n, ...r } = e;
		return {
			...t,
			...r
		};
	}
	return e;
}
// node_modules/motion-dom/dist/es/animation/utils/get-value-transition.mjs
function Sl(e, t) {
	let n = e?.[t] ?? e?.default ?? e;
	return n === e ? n : xl(n, e);
}
var Cl = o((() => {}));
// node_modules/motion-dom/dist/es/animation/utils/is-transition-defined.mjs
function wl(e) {
	for (let t in e) if (!Tl.has(t)) return !0;
	return !1;
}
var Tl, El = o((() => {
	Tl = /* @__PURE__ */ new Set([
		"when",
		"delay",
		"delayChildren",
		"staggerChildren",
		"staggerDirection",
		"repeat",
		"repeatType",
		"repeatDelay",
		"from",
		"elapsed",
		"out",
		"mixer"
	]);
}));
// node_modules/motion-dom/dist/es/animation/utils/make-animation-instant.mjs
function Dl(e) {
	e.duration = 0, e.type = "keyframes";
}
// node_modules/motion-dom/dist/es/animation/utils/resolved-options.mjs
function Ol(e) {
	e.autoplay ?? (e.autoplay = !0), e.delay ?? (e.delay = 0), e.type ?? (e.type = "keyframes"), e.repeat ?? (e.repeat = 0), e.repeatDelay ?? (e.repeatDelay = 0), e.repeatType ?? (e.repeatType = "loop");
}
var kl = o((() => {}));
// node_modules/motion-dom/dist/es/animation/animate/multi-value.mjs
function Al(e, t) {
	if (e === t) return !0;
	let n = 0;
	for (let r in e) {
		if (r !== "delay" && r !== "times" && !Rl(e[r], t[r])) return !1;
		n++;
	}
	for (let e in t) n--;
	return n === 0;
}
function jl(e, t, n, r) {
	let i = {
		ease: "easeOut",
		...t,
		name: e,
		element: r,
		hasOnUpdate: !!t.onUpdate
	};
	i.onUpdate = i.onComplete = i.velocity = void 0, wl(t) || Object.assign(i, yl(e, { keyframes: n })), i.duration && (i.duration = kt(i.duration)), i.repeatDelay && (i.repeatDelay = kt(i.repeatDelay));
	let a = i.type === !1 || i.duration === 0 && !i.repeatDelay, o = !!(ft.instantAnimations || ft.skipAnimations || r?.shouldSkipAnimations || t.skipAnimations);
	return (a || o) && Dl(i), i.allowFlatten = !t.type && !t.ease, Ol(i), {
		transition: t,
		base: i,
		isInstant: a,
		isSkipped: o,
		isLong: n.length > 2,
		target: n[1]
	};
}
function Ml(e) {
	if (!("ease" in e)) {
		let { ease: t } = e.base;
		e.ease = rn(t) ? t : un(t);
	}
	return e.ease;
}
function Nl(e, t, n, r, i) {
	let a = e.plans || (e.plans = {}), o = a[t];
	return o && Al(o.transition, n) && o.isLong === r.length > 2 && (o.target === r[1] || o.target !== 0 && r[1] !== 0) && o.base.element?.shouldSkipAnimations === i?.shouldSkipAnimations || (o = a[t] = jl(t, n, r, i)), o;
}
function Pl(e, t) {
	let { type: n, repeat: r = 0, repeatType: i, pseudoElement: a } = e, { duration: o = 300 } = e;
	if (el(n)) xc() && ({duration: o, ease: t} = n.applyToOptions({ ...e }));
	else if (n !== ea) return !1;
	let s = Qc(t === "anticipate" || t === "backInOut" || t === "circInOut" ? un(t) : t, o), c = Array.isArray(s);
	return [{
		duration: o,
		easing: c ? "linear" : s,
		fill: "both",
		iterations: r + 1,
		direction: i === "reverse" ? "alternate" : "normal",
		pseudoElement: a
	}, c ? s : void 0];
}
function Fl(e, t) {
	let n = [...e];
	if (n[0] === null) {
		let e = t.get();
		n[0] = e ?? n[n.length - 1], e === void 0 && t.set(n[0]);
	}
	return xs(n), n;
}
function Il(e, t) {
	let { keyframes: n } = e, r = Math.abs(parseFloat(n[1]) - parseFloat(n[0])) || 100, i = [
		e.stiffness,
		e.damping,
		e.mass,
		e.duration,
		e.bounce,
		e.visualDuration,
		e.restDelta,
		e.restSpeed
	] + "", a = i + r;
	if (!t[a]) {
		let n = jn(e, r, rr);
		t[a] = {
			ease: n.ease,
			duration: kt(n.duration),
			type: ea,
			curve: i
		};
	}
	Object.assign(e, t[a]);
}
function Ll(e, t, n, r, i) {
	let { options: a } = e, o = (r, o) => {
		let { name: s, type: c, velocity: l, delay: u } = a, d = pl(r, s, c, l);
		if (d || ((ft.instantAnimations || !u) && e.update(Tn(r, a, o)), r[0] = r[r.length - 1], Dl(a), a.repeat = 0), a.finalKeyframe = o, a.keyframes = r, i && d && Il(a, i), d && !e.composition && _c(a)) {
			ra(a, ea);
			let { plan: r } = e, i = a.type === ea ? r.waapi ?? (r.waapi = Pl(a, r.base.ease)) : Pl(a, r.base.ease);
			if (e.isStopped || t.isStopped) return;
			if (i) try {
				return t.pool(e, n.owner.current, i);
			} catch {}
		}
		e.init();
	}, s = r && (r.KeyframeResolver || Us);
	if (s) {
		let t = new s(a.keyframes, o, a.name, n, r);
		e.resolver = t, t.scheduleResolve();
	} else o(Fl(a.keyframes, n));
}
var Rl, zl, Bl = o((() => {
	I(), Uo(), Ws(), ml(), bl(), Cl(), El(), kl(), bc(), Sc(), aa(), $c(), na(), ir(), Mn(), gr(), Rl = (e, t) => e === t || Array.isArray(e) && Array.isArray(t) && e.length === t.length && e.every((e, n) => e === t[n]), zl = (e, t, n, r, i = {}, a, o, s, c) => (l) => {
		let u = e || {}, d = Sl(i, t) || {}, f = Array.isArray(r) ? r : [null, r], p = Nl(u, t, d, f, o), { base: m } = p, h = p.isSkipped ? 0 : -((i.elapsed || 0) - kt(d.delay || i.delay || 0));
		if (m.from !== void 0 && (f[0] = m.from), (p.isSkipped || p.isInstant && !h) && !c && n.get() !== void 0) {
			let e = Tn(f, d);
			if (e !== void 0) {
				L.update(() => {
					n.set(e), d.onUpdate?.(e), l(), d.onComplete?.();
				});
				return;
			}
		}
		let g = "velocity" in d ? d.velocity : n.getVelocity(), _ = a?.(t, n, s), v = u.animation || (u.animation = new Io(m.driver)), y = v.options;
		m.autoplay === !1 && (y.autoplay = !1), y.startTime ?? (y.startTime = m.startTime);
		let b = c || m.isSync ? void 0 : o, x = {
			...m,
			element: b,
			ease: _ ? m.ease : Ml(p),
			keyframes: f,
			times: d.times,
			delay: h,
			velocity: g,
			motionValue: n
		}, { type: S } = x, C = _ && (S === "spring" || S === rr) && !g && (u.springs || (u.springs = {})), w = v.add(x, n, p, l);
		return w.composition = _, Ll(w, v, n, b, C), e || v.start(), w;
	};
}));
// node_modules/motion-dom/dist/es/animation/utils/css-variables-conversion.mjs
function Vl(e) {
	let t = Ul.exec(e);
	if (!t) return [,];
	let [, n, r, i] = t;
	return [`--${n ?? r}`, i];
}
function Hl(e, t, n = 1) {
	let [r, i] = Vl(e);
	if (!r) return;
	let a = window.getComputedStyle(t).getPropertyValue(r);
	if (a) {
		let e = a.trim();
		return mt(e) ? parseFloat(e) : e;
	}
	return Tr(i) ? Hl(i, t, n + 1) : i;
}
var Ul, Wl = o((() => {
	I(), Dr(), Ul = /^var\(--(?:([\w-]+)|([\w-]+), ?([a-zA-Z\d ()%#.,-]+))\)/u;
})), Gl, Kl = o((() => {
	Bl(), Zc(), Gl = (e, t, n, r, i, a) => zl(void 0, e, t, n, r, Gc, i, !1, a);
})), ql, Jl = o((() => {
	ws(), ql = /* @__PURE__ */ new Set([
		"width",
		"height",
		"top",
		"left",
		"right",
		"bottom",
		...Ss
	]);
}));
// node_modules/motion-dom/dist/es/render/utils/resolve-variants.mjs
function Yl(e) {
	let t = [{}, {}];
	return e?.values.forEach((e, n) => {
		t[0][n] = e.get(), t[1][n] = e.getVelocity();
	}), t;
}
function Xl(e, t, n, r) {
	let i = (t) => typeof t == "function" ? t(n === void 0 ? e.custom : n, ...Yl(r)) : t;
	return t = i(t), typeof t == "string" && (t = e.variants && e.variants[t]), i(t);
}
// node_modules/motion-dom/dist/es/render/utils/resolve-dynamic-variants.mjs
function Zl(e, t, n) {
	return Xl(e.getProps(), t, n, e);
}
var Ql, $l = o((() => {
	Ql = (e, t) => t === "exit" ? e.presenceContext?.custom : void 0;
})), eu, tu = o((() => {
	eu = (e) => Array.isArray(e);
}));
// node_modules/motion-dom/dist/es/render/utils/setters.mjs
function nu(e, t, n) {
	e.hasValue(t) ? e.getValue(t).set(n) : e.addValue(t, il(n));
}
function ru(e) {
	return eu(e) ? e[e.length - 1] || 0 : e;
}
function iu(e, t) {
	let { transitionEnd: n = {}, transition: r = {}, ...i } = Zl(e, t) || {};
	i = {
		...i,
		...n
	};
	for (let t in i) nu(e, t, ru(i[t]));
}
var au = o((() => {
	ll(), $l(), tu();
})), ou, su = o((() => {
	ou = (e) => !!(e && e.getVelocity);
}));
// node_modules/motion-dom/dist/es/value/will-change/is.mjs
function cu(e) {
	return !!(ou(e) && e.add);
}
var V = o((() => {
	su();
}));
// node_modules/motion-dom/dist/es/value/will-change/add-will-change.mjs
function lu(e, t) {
	let n = e.getValue("willChange");
	if (cu(n)) return n.add(t);
	if (!n && ft.WillChange) {
		let n = new ft.WillChange("auto");
		e.addValue("willChange", n), n.add(t);
	}
}
var uu = o((() => {
	I(), V();
})), du, fu = o((() => {
	du = "data-framer-appear-id";
}));
// node_modules/motion-dom/dist/es/animation/optimized-appear/get-appear-id.mjs
function pu(e) {
	return e.props[du];
}
var mu = o((() => {
	fu();
}));
// node_modules/motion-dom/dist/es/animation/interfaces/visual-element-target.mjs
function hu({ protectedKeys: e, needsAnimating: t }, n) {
	let r = n in e && !t[n];
	return t[n] = !1, r;
}
function gu(e, t, { delay: n = 0, transitionOverride: r, type: i } = {}) {
	let { transition: a, transitionEnd: o, ...s } = t, c = e.getDefaultTransition();
	a = a ? xl(a, c) : c;
	let l = a?.reduceMotion, u = a?.skipAnimations;
	r && (a = r);
	let d = [], f = {}, p = {}, m = i && e.animationState?.getState()[i], h = a?.path;
	h && (h.animateValues ? h.animateValues((t) => e.getValue(t, e.latestValues[t] ?? 0), s, a, n, d) : h.animateVisualElement?.(e, s, a, n, d));
	for (let t in s) {
		let r = e.getValue(t, e.latestValues[t] ?? null), i = s[t];
		if (i === void 0 || m && hu(m, t)) continue;
		let o = {
			delay: n,
			...Sl(m?.out[t] || a, t)
		};
		u && (o.skipAnimations = !0);
		let c = r.get();
		if (c !== void 0 && !r.isAnimating() && !Array.isArray(i) && i === c && !o.velocity) {
			L.update(() => r.set(i));
			continue;
		}
		let h = !1;
		if (_u && window.MotionHandoffAnimation) {
			let n = pu(e);
			if (n) {
				let e = window.MotionHandoffAnimation(n, t, L);
				e !== null && (o.startTime = e, h = !0);
			}
		}
		lu(e, t);
		let g = l ?? e.shouldReduceMotion;
		r.run(zl(h ? p : f, t, r, i, g && ql.has(t) ? { type: !1 } : o, Gc, e, !1, h));
		let _ = r.animation;
		_ && d.push(_);
	}
	if (f.animation?.start(), p.animation?.start(), o) {
		let t = () => L.update(() => iu(e, o));
		d.length ? Promise.all(d).then(t) : t();
	}
	return d;
}
var _u, vu = o((() => {
	Cl(), Jl(), au(), uu(), mu(), Bl(), Zc(), gr(), _u = typeof window < "u";
}));
// node_modules/motion-dom/dist/es/animation/interfaces/visual-element-variant.mjs
function yu(e, t, n = {}) {
	let r = Zl(e, t, Ql(e, n.type)), i = n.transitionOverride || (r?.transition ?? (e.getDefaultTransition() || {})), a = () => Promise.all(r ? gu(e, r, n) : []), o = (r = 0) => {
		let { variantChildren: a } = e, { delayChildren: o = 0, staggerChildren: s, staggerDirection: c } = i, l = [], u = a && (typeof o == "function" || s) && nl(a);
		return a?.forEach((e) => {
			e.notify("AnimationStart", t), l.push(yu(e, t, {
				...n,
				delay: r + (typeof o == "function" ? 0 : o) + tl(a, e, o, s, c, u || void 0)
			}).then(() => e.notify("AnimationComplete", t)));
		}), Promise.all(l);
	}, { when: s } = i;
	return s ? s === "beforeChildren" ? a().then(() => o()) : o().then(a) : Promise.all([a(), o(n.delay)]);
}
var bu = o((() => {
	$l(), rl(), vu();
}));
// node_modules/motion-dom/dist/es/animation/interfaces/visual-element.mjs
function xu(e, t, n = {}) {
	return e.notify("AnimationStart", t), (Array.isArray(t) ? Promise.all(t.map((t) => yu(e, t, n))) : typeof t == "string" ? yu(e, t, n) : Promise.all(gu(e, Zl(e, t, n.custom), n))).then(() => {
		e.notify("AnimationComplete", t);
	});
}
var Su = o((() => {
	$l(), vu(), bu();
})), Cu, wu = o((() => {
	Cu = {
		test: (e) => e === "auto",
		parse: (e) => e
	};
})), Tu, Eu = o((() => {
	Tu = (e) => (t) => t.test(e);
})), Du, Ou, ku = o((() => {
	wu(), Mr(), ei(), Eu(), Du = [
		kr,
		R,
		Xr,
		Yr,
		Qr,
		Zr,
		Cu
	], Ou = (e) => Du.find(Tu(e));
}));
// node_modules/motion-dom/dist/es/animation/keyframes/utils/is-none.mjs
function Au(e) {
	return typeof e == "number" ? e === 0 : e === null || e === "none" || e === "0" || vt(e);
}
var ju = o((() => {
	I();
}));
// node_modules/motion-dom/dist/es/animation/keyframes/utils/make-none-animatable.mjs
function Mu(e, t, n) {
	let r = 0, i;
	for (; r < e.length && !i;) {
		let t = e[r];
		typeof t == "string" && !Nu.has(t) && oi(t) && (i = e[r]), r++;
	}
	if (i && n) for (let r of t) e[r] !== i && (e[r] = gs(n, i));
}
var Nu, Pu = o((() => {
	Si(), bs(), Nu = /* @__PURE__ */ new Set([
		"auto",
		"none",
		"0"
	]);
})), Fu, Iu = o((() => {
	Jl(), ku(), Wl(), Dr(), Ws(), ju(), Pu(), Ps(), Fu = class extends Us {
		constructor(e, t, n, r, i) {
			super(e, t, n, r, i, !0);
		}
		scheduleResolve() {
			if (this.canReadNow() && (this.readKeyframes(), !this.needsMeasurement)) return this.complete();
			super.scheduleResolve();
		}
		canReadNow() {
			let { unresolvedKeyframes: e, element: t, motionValue: n } = this, r = e[0] ?? n?.get();
			if (!t?.current || r === void 0) return !1;
			for (let t = 0; t < e.length; t++) if (xr(t ? e[t] : r)) return !1;
			return !0;
		}
		readKeyframes() {
			let { unresolvedKeyframes: e, element: t, name: n } = this;
			if (!t?.current) return;
			super.readKeyframes();
			for (let n = 0; n < e.length; n++) {
				let r = e[n];
				if (typeof r == "string" && (r = r.trim(), Tr(r))) {
					let i = Hl(r, t.current);
					i !== void 0 && (e[n] = i), n === e.length - 1 && (this.finalKeyframe = r);
				}
			}
			if (this.resolveNoneKeyframes(), !ql.has(n) || e.length !== 2) return;
			let [r, i] = e;
			if (typeof r == "number" && typeof i == "number") return;
			let a = Ou(r), o = Ou(i);
			if (xr(r) !== xr(i) && Ns[n]) this.needsMeasurement = !0;
			else if (a !== o) {
				if (Ds(a) && Ds(o)) for (let t = 0; t < e.length; t++) {
					let n = e[t];
					typeof n == "string" && (e[t] = parseFloat(n));
				}
				else Ns[n] && (this.needsMeasurement = !0);
			}
		}
		resolveNoneKeyframes() {
			let { unresolvedKeyframes: e, name: t } = this, n = [];
			for (let t = 0; t < e.length; t++) (e[t] === null || Au(e[t])) && n.push(t);
			n.length && Mu(e, n, t);
		}
		measure() {
			let { element: e, name: t } = this;
			return Ns[t](window.getComputedStyle(e.current), () => e.measureViewportBox());
		}
		measureInitialState() {
			let { element: e, unresolvedKeyframes: t, name: n } = this;
			if (!e?.current) return;
			n === "height" && (this.suspendedScrollY = window.pageYOffset), this.measuredOrigin = this.measure(), t[0] = this.measuredOrigin;
			let r = t[t.length - 1];
			r !== void 0 && this.motionValue?.jump(r, !1);
		}
		measureEndState() {
			let { element: e, unresolvedKeyframes: t } = this;
			if (!e?.current) return;
			this.motionValue?.jump(this.measuredOrigin, !1);
			let n = t.length - 1, r = t[n];
			t[n] = this.measure(), r !== null && this.finalKeyframe === void 0 && (this.finalKeyframe = r), this.resolveNoneKeyframes();
		}
	};
})), Lu, Ru = o((() => {
	Lu = /* @__PURE__ */ new WeakMap();
}));
// node_modules/motion-dom/dist/es/utils/is-html-element.mjs
function zu(e) {
	return gt(e) && "offsetHeight" in e && !("ownerSVGElement" in e);
}
var Bu = o((() => {
	I();
}));
// node_modules/motion-dom/dist/es/utils/is-svg-element.mjs
function Vu(e) {
	return gt(e) && "ownerSVGElement" in e;
}
var Hu = o((() => {
	I();
}));
// node_modules/motion-dom/dist/es/scope/active.mjs
function Uu(e) {
	return Wu.current?.add(e), e;
}
var Wu, Gu, Ku = o((() => {
	Wu = {}, Gu = (e) => Wu.current ? Wu.current.bind(e) : e;
}));
// node_modules/motion-dom/dist/es/utils/resolve-elements.mjs
function qu(e, t, n) {
	if (e == null) return [];
	if (e instanceof EventTarget) return [e];
	if (typeof e == "string") {
		let r = t ? t.current : Wu.current?.root || document, i = n?.[e] ?? r.querySelectorAll(e);
		return i ? Array.from(i) : [];
	}
	return Array.from(e).filter((e) => e != null);
}
var Ju = o((() => {
	Ku();
})), Yu, Xu, Zu, Qu, $u = o((() => {
	Yu = () => ({
		translate: 0,
		scale: 1,
		origin: 0,
		originPoint: 0
	}), Xu = () => ({
		x: Yu(),
		y: Yu()
	}), Zu = () => ({
		min: 0,
		max: 0
	}), Qu = () => ({
		x: Zu(),
		y: Zu()
	});
}));
// node_modules/motion-dom/dist/es/node/MotionNode.mjs
function ed(e) {
	let t = nd.get(e);
	if (!t) {
		let n = {
			nodes: [],
			flush: () => {
				let { nodes: t } = n;
				n.nodes = [];
				for (let e = 0; e < t.length; e++) t[e].flush();
				n.nodes.length && e(n.flush);
			}
		};
		nd.set(e, t = n);
	}
	return t;
}
var td, nd, rd, H = o((() => {
	gr(), pn(), $u(), ll(), td = {}, nd = /* @__PURE__ */ new Map(), rd = class {
		constructor(e = L.render, t) {
			this.step = e, this.isSync = t, this.current = null, this.latestValues = {}, this.values = /* @__PURE__ */ new Map(), this.bindings = {}, this.pending = [], this.numPending = 0, this.batch = ed(e);
		}
		set(e, t, n) {
			this.unbind(e);
			let { latestValues: r, isSync: i, onChange: a } = this, o = {
				render: n,
				value: t,
				onChange: void 0
			};
			if (this.bindings[e] = o, t) {
				this.values.set(e, t);
				let s = t.get();
				s !== void 0 && (r[e] = s, n && !this.isSilent && this.schedule(n)), t.addChangeSubscriber(o.onChange = (t) => {
					i && fn.isProcessing ? n?.(t) : (r[e] = t, a?.call(this, e), n && this.schedule(n));
				});
			} else n && this.schedule(n);
			return () => {
				this.bindings[e] === o && (this.unbind(e), this.values.delete(e));
			};
		}
		unbind(e) {
			let t = this.bindings[e];
			if (!t) return;
			let { render: n } = t;
			if (this.stop(t), n) {
				if (n.shared) this.schedule(n);
				else {
					let { pending: e } = this;
					for (let t = 0; t < this.numPending; t++) e[t] === n && (e[t] = e[--this.numPending]);
				}
			}
			this.bindings[e] = void 0;
		}
		stop({ value: e, onChange: t, stop: n }) {
			t && e.removeChangeSubscriber(t), n?.();
		}
		bindValue(e, t) {
			this.bind ? this.bind(this.current, this, e, t) : this.set(e, t);
		}
		addValue(e, t) {
			if (t === this.values.get(e)) return;
			if (this.current) return this.bindValue(e, t);
			this.unbind(e), this.values.set(e, t);
			let n = t.get();
			n !== void 0 && (this.latestValues[e] = n);
		}
		removeValue(e) {
			this.unbind(e), this.values.delete(e), delete this.latestValues[e];
		}
		getValue(e, t) {
			let n = this.values.get(e);
			return !n && t !== void 0 && (n = il(t ?? this.getDefaultValue?.(e), { owner: this }), this.addValue(e, n)), n;
		}
		readValue(e, t) {
			return this.latestValues[e] ?? (this.current && this.read?.(this.current, e, t));
		}
		queue(e) {
			let { pending: t, numPending: n } = this;
			for (let r = 0; r < n; r++) if (t[r] === e) return;
			t[this.numPending++] = e;
		}
		requestFlush() {
			if (this.isScheduled) return;
			this.isScheduled = !0;
			let { batch: e } = this;
			e.nodes.length || this.step(e.flush, !1, !0), e.nodes.push(this);
		}
		schedule(e) {
			this.requestFlush(), this.queue(e);
		}
		flush() {
			this.isScheduled = !1, this.isAllPending && (this.isAllPending = !1, this.queueAll());
			let { pending: e, numPending: t } = this;
			this.numPending = 0;
			for (let n = 0; n < t; n++) e[n]();
		}
		queueAll(e) {
			let { bindings: t, latestValues: n } = this;
			for (let r in t) {
				let i = t[r]?.render;
				i && n[r] !== void 0 && (!e || e(r)) && this.queue(i);
			}
		}
		render() {
			this.current && (this.isAllPending = !0, this.flush());
		}
		measureViewportBox() {
			return Qu();
		}
		getProps() {
			return td;
		}
	};
})), U, W, G, K, id, ad, od, sd, cd, ld = o((() => {
	ba(), yn(), uc(), cs(), ic(), ws(), Qs(), ei(), Ks(), Cn(), U = (e, t, n) => {
		let r = e.shared || (e.shared = {});
		return r[t] || (r[t] = Object.assign(n(), { shared: !0 }));
	}, W = /^(c[xy]|r[xy]?)$/, G = (e, t) => Gs(e.latestValues[t], Zs[t] || (W.test(t) ? R : void 0)), K = {}, id = (e, t, n) => {
		let r = U(t, "transform", () => {
			let n = [], r = (e) => t.values?.get(e)?.isAnimating(), i = t.scheduleRender ? void 0 : n, { style: a } = e, o = e.ownerSVGElement !== void 0 && e.tagName !== "svg", s = () => {
				va.get(e)?.check();
				let { latestValues: c } = t;
				if (c.transform) return;
				let { transformTemplate: l } = t.getProps(), u = $s(c, l ? {} : K, l, i), d = u === "none" && a.transform && a.transform !== "none" && n.some(r);
				a.transform = d ? "translateX(0px)" : u, d && t.schedule?.(s), o && (a.transformOrigin || (a.transformOrigin = "50% 50%"), a.transformBox || (a.transformBox = c.transformBox || t.getProps().style?.transformBox || "fill-box"));
			};
			return Object.assign(s, { keys: n });
		}), { keys: i } = r, a = n ? Ss.indexOf(n) : -1;
		if (a >= 0 && !i.includes(n)) {
			let e = i.length;
			for (; e && Ss.indexOf(i[e - 1]) > a;) e--;
			i.splice(e, 0, n);
		}
		return r;
	}, ad = (e, t, n) => Cs.has(n) ? id(e, t, n) : n.startsWith("origin") ? U(t, "origin", () => () => {
		e.style.transformOrigin = `${G(t, "originX") ?? "50%"} ${G(t, "originY") ?? "50%"} ${G(t, "originZ") ?? 0}`;
	}) : od(e, t, n), od = (e, t, n) => {
		let r = lc.has(n);
		return () => {
			if (!r) {
				let r = t.values?.get(n);
				r?.isAnimating() && ya.mark?.(e, r);
			}
			bn(e, n, G(t, n));
		};
	}, sd = (e, t, n, r) => t.set(n, r, ad(e, t, n)), cd = (e, t) => {
		if (Cs.has(t)) return ss(e, t);
		let n = getComputedStyle(e), r = vn(t) ? n.getPropertyValue(t) : n[t];
		return typeof r == "string" && r.trim() || 0;
	};
}));
// node_modules/motion-dom/dist/es/render/dom/utils/camel-to-dash.mjs
function ud(e) {
	return e.replace(/([A-Z])/g, (e) => `-${e.toLowerCase()}`);
}
var dd, fd = o((() => {
	dd = [
		"transform",
		"opacity",
		"clipPath",
		"filter",
		"offsetDistance",
		"offsetPath",
		"offsetRotate",
		"offsetAnchor"
	];
}));
// node_modules/motion-dom/dist/es/effects/attr/index.mjs
function pd(e, t) {
	if (!(t in e)) return !1;
	let n = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(e), t) || Object.getOwnPropertyDescriptor(e, t);
	return n && typeof n.set == "function";
}
var md, hd = o((() => {
	Qs(), Ks(), md = (e, { latestValues: t }, n, r = n) => {
		let i = pd(e, r);
		!i && (r.startsWith("data") || r.startsWith("aria")) && (r = ud(r));
		let a = Zs[n] || Zs[r];
		return i ? () => {
			e[r] = Gs(t[n], Zs[n]);
		} : () => {
			let i = Gs(t[n], a);
			i == null ? e.removeAttribute(r) : e.setAttribute(r, String(i));
		};
	};
}));
// node_modules/motion-dom/dist/es/effects/svg/index.mjs
function gd(e) {
	return e.replace(/^attr([A-Z])/, (e, t) => t.toLowerCase());
}
var _d, vd, yd, bd, xd = o((() => {
	yn(), fd(), ws(), Qs(), hd(), ld(), _d = (e) => Cs.has(e) || e.startsWith("origin") || vn(e), vd = (e, t, n) => {
		let { latestValues: r } = t;
		return n.startsWith("path") && !Cs.has(n) ? n === "pathOffset" ? () => {
			e.setAttribute("pathLength", "1"), e.setAttribute("stroke-dashoffset", `${-r.pathOffset}`);
		} : U(t, "dash", () => () => {
			let { pathLength: t = 1, pathSpacing: n } = r;
			e.setAttribute("pathLength", "1"), e.setAttribute("stroke-dasharray", `${t} ${n ?? 1 - Number(t)}`);
		}) : n.startsWith("attr") ? md(e, t, n, gd(n)) : n === "d" ? () => {
			let t = r.d?.replace(/path\(|["')]/g, "");
			t === void 0 ? e.removeAttribute(n) : e.setAttribute(n, t);
		} : (_d(n) || n in e.style && (n !== "offset" || e.tagName !== "stop") ? ad : md)(e, t, n);
	}, yd = (e, t, n, r) => t.set(n, r, vd(e, t, n)), bd = (e, t) => Cs.has(t) ? Zs[t]?.default || 0 : vn(t) || dd.includes(t) ? cd(e, t) || e.getAttribute(ud(t)) || 0 : (t = gd(t), e.getAttribute(ud(t)) ?? e.getAttribute(t) ?? void 0);
}));
// node_modules/motion-dom/dist/es/projection/geometry/conversion.mjs
function Sd({ top: e, left: t, right: n, bottom: r }) {
	return {
		x: {
			min: t,
			max: n
		},
		y: {
			min: e,
			max: r
		}
	};
}
function Cd({ x: e, y: t }) {
	return {
		top: t.min,
		right: e.max,
		bottom: t.max,
		left: e.min
	};
}
function wd(e, t) {
	if (!t) return e;
	let n = t({
		x: e.left,
		y: e.top
	}), r = t({
		x: e.right,
		y: e.bottom
	});
	return {
		top: n.y,
		left: n.x,
		bottom: r.y,
		right: r.x
	};
}
// node_modules/motion-dom/dist/es/projection/utils/measure-viewport-box.mjs
function Td(e, t) {
	return Sd(wd(e.getBoundingClientRect(), t));
}
var Ed = o((() => {})), Dd, Od, kd = o((() => {
	fr(), Dd = /* @__PURE__ */ ur(queueMicrotask, !1), Od = Dd.schedule;
}));
// node_modules/motion-dom/dist/es/frameloop/flush-frame.mjs
function Ad() {
	let e = gn.now();
	fn.delta = lt(0, 1e3 / 60, e - fn.timestamp), fn.timestamp = e, fn.isProcessing = !0, hr.update.process(fn), hr.preRender.process(fn), hr.render.process(fn), fn.isProcessing = !1;
}
var jd = o((() => {
	I(), gr(), pn(), _n();
})), Md, Nd = o((() => {
	Md = {};
})), Pd, Fd = o((() => {
	Pd = {
		value: null,
		addProjectionMetrics: null,
		countProjection: void 0
	};
}));
// node_modules/motion-dom/dist/es/utils/delay.mjs
function Id(e, t) {
	let n = gn.now();
	e = Gu(e);
	let r = ({ timestamp: i }) => {
		let a = i - n;
		a >= t && (mr(r), e(a - t));
	};
	return L.setup(r, !0), Uu(() => mr(r));
}
var Ld = o((() => {
	_n(), Ku(), gr();
}));
// node_modules/motion-dom/dist/es/utils/is-ref-object.mjs
function Rd(e) {
	return e && typeof e == "object" && Object.prototype.hasOwnProperty.call(e, "current");
}
// node_modules/motion-dom/dist/es/utils/is-svg-svg-element.mjs
function zd(e) {
	return Vu(e) && e.tagName === "svg";
}
var Bd = o((() => {
	Hu();
}));
// node_modules/motion-dom/dist/es/value/utils/resolve-motion-value.mjs
function Vd(e) {
	return ou(e) ? e.get() : e;
}
var Hd = o((() => {
	su();
})), Ud, Wd = o((() => {
	Ud = [
		"borderTopLeftRadius",
		"borderTopRightRadius",
		"borderBottomRightRadius",
		"borderBottomLeftRadius"
	];
})), Gd, Kd = o((() => {
	Gd = (e) => typeof e == "number" ? e : parseFloat(e);
}));
// node_modules/motion-dom/dist/es/projection/utils/has-transform.mjs
function qd(e) {
	return e === void 0 || e === 1;
}
function Jd({ scale: e, scaleX: t, scaleY: n }) {
	return !qd(e) || !qd(t) || !qd(n);
}
function Yd(e) {
	return Jd(e) || Zd(e) || Xd(e);
}
function Xd(e) {
	return e.z || e.rotate || e.rotateX || e.rotateY || e.rotateZ || e.skewX || e.skewY;
}
function Zd(e) {
	return Qd(e.x) || Qd(e.y);
}
function Qd(e) {
	return e && e !== "0%";
}
var $d, ef = o((() => {
	$d = [
		"rotate",
		"rotateX",
		"rotateY",
		"rotateZ",
		"skewX",
		"skewY"
	];
}));
// node_modules/motion-dom/dist/es/projection/animation/mix-values.mjs
function tf(e, t, n, r, i, a) {
	i ? (e.opacity = Ei(0, n.opacity ?? 1, of(r)), e.opacityExit = Ei(t.opacity ?? 1, 0, sf(r))) : a && (e.opacity = Ei(t.opacity ?? 1, n.opacity ?? 1, r));
	for (let i = 0; i < Ud.length; i++) {
		let a = Ud[i], o = nf(t, a), s = nf(n, a);
		(o !== void 0 || s !== void 0) && (o || (o = 0), s || (s = 0), o === 0 || s === 0 || af(o) === af(s) ? (e[a] = Math.max(Ei(Gd(o), Gd(s), r), 0), (Xr.test(s) || Xr.test(o)) && (e[a] += "%")) : e[a] = s);
	}
	for (let i = 0; i < $d.length; i++) {
		let a = $d[i];
		(t[a] || n[a]) && (e[a] = Ei(t[a] || 0, n[a] || 0, r));
	}
}
function nf(e, t) {
	return e[t] === void 0 ? e.borderRadius : e[t];
}
function rf(e, t, n) {
	return (r) => r < e ? 0 : r > t ? 1 : n(Tt(e, t, r));
}
var af, of, sf, cf = o((() => {
	Oi(), ei(), I(), Wd(), Kd(), ef(), af = (e) => typeof e == "number" || R.test(e), of = /*@__PURE__*/ rf(0, .5, Xt), sf = /*@__PURE__*/ rf(.5, .95, xt);
})), lf, uf, df = o((() => {
	I(), ir(), lf = (e, t, { x: n, y: r }) => {
		let i = e * e + t * t;
		return i < 1 ? 0 : -1e3 * (n * e + r * t) / i;
	}, uf = (e, t = 300) => {
		let n = lt(.25, 2, t / 300), { stiffness: r, damping: i } = Rn({
			...e,
			duration: e.duration && kt(e.duration)
		});
		return {
			...e,
			stiffness: r,
			damping: i * Math.sqrt(n),
			mass: n
		};
	};
}));
// node_modules/motion-dom/dist/es/projection/geometry/copy.mjs
function ff(e, t) {
	e.min = t.min, e.max = t.max;
}
function pf(e, t) {
	ff(e.x, t.x), ff(e.y, t.y);
}
function mf(e, t) {
	e.translate = t.translate, e.scale = t.scale, e.originPoint = t.originPoint, e.origin = t.origin;
}
// node_modules/motion-dom/dist/es/projection/geometry/delta-apply.mjs
function hf(e, t, n) {
	return n + t * (e - n);
}
function gf(e, t, n, r, i) {
	return i !== void 0 && (e = hf(e, i, r)), hf(e, n, r) + t;
}
function _f(e, t = 0, n = 1, r, i) {
	e.min = gf(e.min, t, n, r, i), e.max = gf(e.max, t, n, r, i);
}
function vf(e, { x: t, y: n }) {
	_f(e.x, t.translate, t.scale, t.originPoint), _f(e.y, n.translate, n.scale, n.originPoint);
}
function yf(e, t, n, r = !1) {
	let i = n.length;
	if (!i) return;
	t.x = t.y = 1;
	let a, o;
	for (let s = 0; s < i; s++) a = n[s], o = a.projectionDelta, a.options.visualElement?.props.style?.display !== "contents" && (r === !0 && a.options.layoutScroll && a.scroll && a !== a.root && (bf(e.x, -a.scroll.offset.x), bf(e.y, -a.scroll.offset.y)), o && (t.x *= o.x.scale, t.y *= o.y.scale, vf(e, o)), r && (r.path?.[s] || r) !== a && Yd(a.latestValues) && Cf(e, a.latestValues, a.layout?.layoutBox));
	t.x < Tf && t.x > wf && (t.x = 1), t.y < Tf && t.y > wf && (t.y = 1);
}
function bf(e, t) {
	e.min += t, e.max += t;
}
function xf(e, t, n, r, i = .5) {
	_f(e, t, n, Ei(e.min, e.max, i), r);
}
function Sf(e, t) {
	return typeof e == "string" ? parseFloat(e) / 100 * (t.max - t.min) : e;
}
function Cf(e, t, n) {
	let r = n ?? e;
	xf(e.x, Sf(t.x, r.x), t.scaleX, t.scale, t.originX), xf(e.y, Sf(t.y, r.y), t.scaleY, t.scale, t.originY);
}
var wf, Tf, Ef = o((() => {
	Oi(), ef(), wf = .999999999999, Tf = 1.0000000000001;
}));
// node_modules/motion-dom/dist/es/projection/geometry/delta-calc.mjs
function Df(e) {
	return e.max - e.min;
}
function Of(e, t, n) {
	return Math.abs(e - t) <= n;
}
function kf(e, t, n, r = .5) {
	e.origin = r, e.originPoint = Ei(t.min, t.max, e.origin), e.scale = Df(n) / Df(t), e.translate = Ei(n.min, n.max, e.origin) - e.originPoint, (e.scale >= Ff && e.scale <= If || isNaN(e.scale)) && (e.scale = 1), (e.translate >= Lf && e.translate <= Rf || isNaN(e.translate)) && (e.translate = 0);
}
function Af(e, t, n, r) {
	kf(e.x, t.x, n.x, r?.originX), kf(e.y, t.y, n.y, r?.originY);
}
function jf(e, t, n, r = 0) {
	e.min = (r ? Ei(n.min, n.max, r) : n.min) + t.min, e.max = e.min + Df(t);
}
function Mf(e, t, n, r) {
	jf(e.x, t.x, n.x, r?.x), jf(e.y, t.y, n.y, r?.y);
}
function Nf(e, t, n, r = 0) {
	let i = r ? Ei(n.min, n.max, r) : n.min;
	e.min = t.min - i, e.max = e.min + Df(t);
}
function Pf(e, t, n, r) {
	Nf(e.x, t.x, n.x, r?.x), Nf(e.y, t.y, n.y, r?.y);
}
var Ff, If, Lf, Rf, zf = o((() => {
	Oi(), Ff = .9999, If = 1.0001, Lf = -.01, Rf = .01;
}));
// node_modules/motion-dom/dist/es/projection/geometry/delta-remove.mjs
function Bf(e, t, n, r, i) {
	return e -= t, e = hf(e, 1 / n, r), i !== void 0 && (e = hf(e, 1 / i, r)), e;
}
function Vf(e, t = 0, n = 1, r = .5, i, a = e, o = e) {
	if (Xr.test(t) && (t = parseFloat(t), t = Ei(o.min, o.max, t / 100) - o.min), typeof t != "number") return;
	let s = Ei(a.min, a.max, r);
	e === a && (s -= t), e.min = Bf(e.min, t, n, s, i), e.max = Bf(e.max, t, n, s, i);
}
function Hf(e, t, [n, r, i], a, o) {
	Vf(e, t[n], t[r], t[i], t.scale, a, o);
}
function Uf(e, t, n, r) {
	Hf(e.x, t, Wf, n?.x, r?.x), Hf(e.y, t, Gf, n?.y, r?.y);
}
var Wf, Gf, Kf = o((() => {
	Oi(), ei(), Ef(), Wf = [
		"x",
		"scaleX",
		"originX"
	], Gf = [
		"y",
		"scaleY",
		"originY"
	];
}));
// node_modules/motion-dom/dist/es/projection/geometry/round.mjs
function q(e, t) {
	e.min = t(e.min), e.max = t(e.max);
}
function qf(e) {
	Yf ?? (Yf = Jf("applewebkit/") && !Jf("chrome/") ? Math.round : xt), q(e.x, Yf), q(e.y, Yf);
}
var Jf, Yf, Xf = o((() => {
	I(), Jf = (e) => typeof navigator < "u" && navigator.userAgent && navigator.userAgent.toLowerCase().includes(e);
}));
// node_modules/motion-dom/dist/es/projection/geometry/utils.mjs
function Zf(e) {
	return e.translate === 0 && e.scale === 1;
}
function Qf(e) {
	return Zf(e.x) && Zf(e.y);
}
function $f(e, t) {
	return e.min === t.min && e.max === t.max;
}
function ep(e, t) {
	return $f(e.x, t.x) && $f(e.y, t.y);
}
function tp(e, t) {
	return Math.round(e.min) === Math.round(t.min) && Math.round(e.max) === Math.round(t.max);
}
function np(e, t) {
	return tp(e.x, t.x) && tp(e.y, t.y);
}
function rp(e) {
	return Df(e.x) / Df(e.y);
}
function ip(e, t) {
	return e.translate === t.translate && e.scale === t.scale && e.originPoint === t.originPoint;
}
var ap = o((() => {
	zf();
})), op, sp = o((() => {
	I(), op = class {
		constructor() {
			this.members = [];
		}
		add(e) {
			st(this.members, e);
			for (let t = this.members.length - 1; t >= 0; t--) {
				let n = this.members[t];
				if (n === e || n === this.lead || n === this.prevLead) continue;
				let r = n.instance;
				r && r.isConnected !== !1 || n.snapshot || (ct(this.members, n), n.unmount());
			}
			e.scheduleRender();
		}
		remove(e) {
			if (ct(this.members, e), e === this.prevLead && (this.prevLead = void 0), e === this.lead) {
				let e = this.members[this.members.length - 1];
				e && this.promote(e);
			}
		}
		relegate(e) {
			for (let t = this.members.indexOf(e) - 1; t >= 0; t--) {
				let e = this.members[t];
				if (e.isPresent !== !1 && e.instance?.isConnected !== !1) return this.promote(e), !0;
			}
			return !1;
		}
		promote(e, t) {
			let n = this.lead;
			if (e !== n && (this.prevLead = n, this.lead = e, e.show(), n)) {
				n.updateSnapshot(), e.scheduleRender();
				let { layoutDependency: r } = n.options, { layoutDependency: i } = e.options;
				(r === void 0 || r !== i) && (e.resumeFrom = n, t && (n.preserveOpacity = !0), n.snapshot && (e.snapshot = n.snapshot, e.snapshot.latestValues = n.animationValues || n.latestValues), e.root?.isUpdating && (e.isLayoutDirty = !0)), e.options.crossfade === !1 && n.hide();
			}
		}
		exitAnimationComplete() {
			this.members.forEach((e) => {
				e.options.onExitComplete?.(), e.resumingFrom?.options.onExitComplete?.();
			});
		}
		scheduleRender() {
			this.members.forEach((e) => e.instance && e.scheduleRender(!1));
		}
		removeLeadSnapshot() {
			this.lead?.snapshot && (this.lead.snapshot = void 0);
		}
	};
}));
// node_modules/motion-dom/dist/es/projection/styles/scale-border-radius.mjs
function cp(e, t) {
	return t.max === t.min ? 0 : e / (t.max - t.min) * 100;
}
var lp, up = o((() => {
	ei(), lp = { correct: (e, t) => {
		if (!t.target) return e;
		if (typeof e == "string") {
			if (R.test(e)) e = parseFloat(e);
			else return e;
		}
		return `${cp(e, t.target.x)}% ${cp(e, t.target.y)}%`;
	} };
})), dp, fp, pp, mp, hp = o((() => {
	Si(), Oi(), mp = { correct: (e, { treeScale: t, projectionDelta: n }) => {
		if (e !== dp) {
			let t = si(e);
			dp = e, fp = t.values, pp = li(t);
		}
		if (fp.length > 5) return e;
		let r = fp.slice(), i = pp, a = typeof r[0] == "number" ? 0 : 1, o = n.x.scale * t.x, s = n.y.scale * t.y;
		r[0 + a] /= o, r[1 + a] /= s;
		let c = Ei(o, s, .5);
		return typeof r[2 + a] == "number" && (r[2 + a] /= c), typeof r[3 + a] == "number" && (r[3 + a] /= c), i(r);
	} };
})), gp, _p = o((() => {
	Wd(), up(), hp(), gp = {
		borderRadius: /* @__PURE__ */ Object.assign({}, lp, { applyTo: /* @__PURE__ */ Ud.slice() }),
		borderTopLeftRadius: lp,
		borderTopRightRadius: lp,
		borderBottomLeftRadius: lp,
		borderBottomRightRadius: lp,
		boxShadow: mp
	};
}));
// node_modules/motion-dom/dist/es/projection/styles/transform.mjs
function vp(e, t, n) {
	let r = "", i = e.x.translate / t.x, a = e.y.translate / t.y, o = n?.z || 0;
	o ? r = `translate3d(${i}px, ${a}px, ${o}px) ` : (i || a) && (r = `translate(${i}px, ${a}px) `);
	let s = "";
	if (n) {
		let { transformPerspective: e } = n;
		e && (r = `perspective(${e}px) ${r}`);
		for (let e = 0; e < $d.length; e++) {
			let t = $d[e], r = n[t];
			r && (s += `${t}(${r}deg) `), !e && n.pathRotation && (s += `rotate(${n.pathRotation}deg) `);
		}
	}
	if (s) {
		(t.x !== 1 || t.y !== 1) && (r += `scale(${1 / t.x}, ${1 / t.y}) `), r += s;
		let n = e.x.scale * t.x, i = e.y.scale * t.y;
		(n !== 1 || i !== 1) && (r += `scale(${n}, ${i})`);
	} else e.x.scale !== 1 || e.y.scale !== 1 ? r += `scale(${e.x.scale}, ${e.y.scale})` : r || t.x === 1 && t.y === 1 || (r = "scale(1, 1)");
	return r || "none";
}
var yp = o((() => {
	ef();
}));
// node_modules/motion-dom/dist/es/projection/utils/each-axis.mjs
function bp(e) {
	return [e("x"), e("y")];
}
var xp, Sp = o((() => {
	xp = (e, t) => e.depth - t.depth;
})), Cp, wp = o((() => {
	Sp(), Cp = class {
		constructor() {
			this.children = /* @__PURE__ */ new Set();
		}
		add(e) {
			this.children.add(e), this.sorted = void 0;
		}
		remove(e) {
			this.children.delete(e) && (this.sorted = void 0);
		}
		forEach(e) {
			let { children: t } = this, n = this.sorted || (this.sorted = [...t].sort(xp));
			for (let r = 0; r < n.length; r++) {
				let i = n[r];
				(n === this.sorted || t.has(i)) && e(i);
			}
		}
	};
})), Tp, Ep = o((() => {
	Tp = {
		hasAnimatedSinceResize: !0,
		hasEverUpdated: !1
	};
}));
// node_modules/motion-dom/dist/es/projection/node/create-projection-node.mjs
function Dp(e) {
	if (e.hasCheckedOptimisedAppear = !0, e.root === e) return;
	let { visualElement: t } = e.options;
	if (!t) return;
	let n = pu(t);
	if (window.MotionHasOptimisedAnimation(n, "transform")) {
		let { layout: t, layoutId: r } = e.options;
		window.MotionCancelOptimisedAnimation(n, "transform", L, !(t || r));
	}
	let { parent: r } = e;
	r && !r.hasCheckedOptimisedAppear && Dp(r);
}
function Op(e) {
	if (e) return e.options.allowProjection !== !1 && !e.projection?.isMeasureOnly ? e.projection : Op(e.parent);
}
function kp({ attachResizeListener: e, defaultParent: t, measureScroll: n, checkIsScrollRoot: r, resetTransform: i }) {
	return Object.assign(Md, {
		...gp,
		...Md
	}), class {
		static create(e, t, n) {
			let r = e.projection;
			if (r && !r.isMeasureOnly) return;
			let { layoutId: i, layout: a, drag: o, dragConstraints: s, layoutScroll: c, layoutRoot: l, layoutAnchor: u, layoutCrossfade: d } = t, f = e.projection = new this(e.latestValues, t["data-framer-portal-id"] ? void 0 : Op(e.parent));
			f.setOptions({
				layoutId: i,
				layout: a,
				alwaysMeasureLayout: !!o || s && Rd(s),
				visualElement: e,
				animationType: typeof a == "string" ? a : "both",
				initialPromotionConfig: n,
				crossfade: d,
				layoutScroll: c,
				layoutRoot: l,
				layoutAnchor: u
			}), r?.isMeasureOnly && r.upgrade?.([f]), e.current && !f.instance && f.mount(e.current);
			let p = f.getStack()?.lead;
			p && !f.root.isUpdateBlocked() && (p.willUpdate(), p.scheduleCheckAfterUnmount());
		}
		constructor(e = {}, n = t?.()) {
			this.id = hm++, this.animationId = 0, this.animationCommitId = 0, this.children = /* @__PURE__ */ new Set(), this.options = {}, this.isTreeAnimating = !1, this.isAnimationBlocked = !1, this.isLayoutDirty = !1, this.isProjectionDirty = !1, this.isSharedProjectionDirty = !1, this.isTransformDirty = !1, this.updateManuallyBlocked = !1, this.updateBlockedByResize = !1, this.isUpdating = !1, this.isSVG = !1, this.needsReset = !1, this.shouldResetTransform = !1, this.hasCheckedOptimisedAppear = !1, this.treeScale = {
				x: 1,
				y: 1
			}, this.eventHandlers = /* @__PURE__ */ new Map(), this.hasTreeAnimated = !1, this.updateScheduled = !1, this.scheduleUpdate = () => this.update(), this.projectionUpdateScheduled = !1, this.checkUpdateFailed = () => {
				this.isUpdating && (this.isUpdating = !1, this.clearAllSnapshots());
			}, this.updateProjection = () => {
				if (this.projectionUpdateScheduled = !1, this.nodes.forEach(Np), this.nodes.forEach(Kp), this.nodes.forEach(qp), this.nodes.forEach(Pp), sm = Sa, this.nodes.forEach(dm), cm.length) {
					let { x: e, y: t } = this.scroll?.offset || {
						x: 0,
						y: 0
					}, { innerWidth: n, innerHeight: r } = window, i = cm.filter((i) => i.hasLayer = mm(i, e, t, n, r));
					sm + i.length > om() && i.forEach((e) => e.hasLayer = !1), cm.length = 0;
				}
				Pd.countProjection?.();
			}, this.resolvedRelativeTargetAt = 0, this.hasProjected = !1, this.written = {}, this.isVisible = !0, this.animationProgress = 0, this.sharedNodes = /* @__PURE__ */ new Map(), this.stacksChanged = 0, this.latestValues = e, this.root = n ? n.root || n : this, this.path = n ? [...n.path, n] : [], this.parent = n, this.depth = n ? n.depth + 1 : 0;
			for (let e = 0; e < this.path.length; e++) this.path[e].shouldResetTransform = !0;
			this.root === this && (this.nodes = new Cp());
		}
		addEventListener(e, t) {
			return this.eventHandlers.has(e) || this.eventHandlers.set(e, new Dt()), this.eventHandlers.get(e).add(t);
		}
		notifyListeners(e, ...t) {
			this.eventHandlers.get(e)?.notify(...t);
		}
		hasListeners(e) {
			return this.eventHandlers.has(e);
		}
		mount(t) {
			if (this.instance) return;
			this.isSVG = Vu(t) && !zd(t), this.instance = t, this.written = {};
			let { layoutId: n, layout: r, visualElement: i } = this.options;
			if (i && !i.current && i.mount(t), this.inTree ? this.root.nodes.add(this) : Ap(this), this.parent?.children.add(this), this.root.hasTreeAnimated && (r || n) && (this.isLayoutDirty = !0), e) {
				let n, r = 0, i = () => this.root.updateBlockedByResize = !1;
				L.read(() => {
					r = window.innerWidth;
				}), e(t, () => {
					let e = window.innerWidth;
					e !== r && (r = e, this.root.updateBlockedByResize = !0, n?.(), n = Id(i, 250), Tp.hasAnimatedSinceResize && (Tp.hasAnimatedSinceResize = !1, this.nodes.forEach(Gp)));
				});
			}
			n && this.root.registerSharedNode(n, this), this.addLayoutListener();
		}
		addLayoutListener() {
			let { layoutId: e, layout: t, visualElement: n, animate: r } = this.options;
			this.instance && !this.hasLayoutListener && r !== !1 && n && (e || t) && (this.hasLayoutListener = !0, this.addEventListener("didUpdate", ({ delta: e, hasLayoutChanged: t, hasRelativeLayoutChanged: r, layout: i }) => {
				if (this.isAnimationBlocked) {
					this.target = void 0, this.relativeTarget = void 0;
					return;
				}
				let a = this.options.transition || n.getDefaultTransition() || ym, { onLayoutAnimationStart: o, onLayoutAnimationComplete: s } = n.getProps(), c = !this.targetLayout || !np(this.targetLayout, i), l = !t && r;
				if (this.options.layoutRoot || this.resumeFrom || l || t && (c || !this.currentAnimation)) {
					this.resumeFrom && (this.resumingFrom = this.resumeFrom, this.resumingFrom.resumingFrom = void 0);
					let t = {
						...Sl(a, "layout"),
						onPlay: o,
						onComplete: s
					};
					(n.shouldReduceMotion || this.options.layoutRoot) && (t.delay = 0, t.type = !1), this.startAnimation(t), this.setAnimationOrigin(e, l, t.path);
				} else t || Gp(this), this.isLead() && this.options.onExitComplete?.();
				this.targetLayout = i;
			}));
		}
		unmount() {
			this.options.layoutId && this.willUpdate(!0, !0), this.root.nodes.remove(this), this.getStack()?.remove(this), this.parent?.children.delete(this), this.instance = void 0, this.eventHandlers.clear(), this.hasLayoutListener = !1, mr(this.updateProjection);
		}
		blockUpdate() {
			this.updateManuallyBlocked = !0;
		}
		unblockUpdate() {
			this.updateManuallyBlocked = !1;
		}
		isUpdateBlocked() {
			return this.updateManuallyBlocked || this.updateBlockedByResize;
		}
		startUpdate(e) {
			this.isUpdateBlocked() || (this.isUpdating = !0, this.pageBoxes = /* @__PURE__ */ new Map(), this.nodes?.forEach(Jp), this.animationId++, e || this.nodes?.forEach(Vp));
		}
		getTransformTemplate() {
			let { visualElement: e } = this.options;
			return e?.getProps().transformTemplate;
		}
		willUpdate(e = !0, t) {
			if (this.root.hasTreeAnimated = !0, Ap(this, !0), this.root.isUpdateBlocked()) {
				this.options.onExitComplete?.();
				return;
			}
			if (window.MotionCancelOptimisedAnimation && !this.hasCheckedOptimisedAppear && Dp(this), !this.root.isUpdating && this.root.startUpdate(t), t && (this.root.pageBoxes = void 0), this.isLayoutDirty) return;
			gm(this), this.isLayoutDirty = !0;
			for (let e = 0; e < this.path.length; e++) {
				let t = this.path[e];
				Bp(t), t.options.layoutRoot && t.willUpdate(!1), t.isAnimationBlocked && (t.dragSnapshot || (t.dragSnapshot = t.measure()), this.dragAncestor = t);
			}
			let { layoutId: n, layout: r } = this.options;
			if (n === void 0 && !r) return;
			let i = this.getTransformTemplate();
			this.prevTransformTemplateValue = i ? i(this.latestValues, "") : void 0, this.updateSnapshot(), e && this.notifyListeners("willUpdate");
		}
		update() {
			if (this.updateScheduled = !1, this.pageBoxes = void 0, this.isUpdateBlocked()) {
				let e = this.updateBlockedByResize;
				this.unblockUpdate(), this.updateBlockedByResize = !1, this.clearAllSnapshots(), e && this.nodes.forEach(Lp), this.nodes.forEach(Ip);
			} else this.animationId <= this.animationCommitId ? this.nodes.forEach(Rp) : (this.animationCommitId = this.animationId, this.isUpdating ? (this.isUpdating = !1, this.nodes.forEach(Hp), this.nodes.forEach(Up), this.nodes.forEach(Wp), this.pageBoxes = /* @__PURE__ */ new Map(), this.nodes.forEach(jp), this.pageBoxes = void 0, this.nodes.forEach(Mp)) : this.nodes.forEach(Rp), this.clearAllSnapshots(), Ad());
		}
		didUpdate() {
			this.updateScheduled || (this.updateScheduled = !0, Od.read(this.scheduleUpdate));
		}
		clearAllSnapshots() {
			this.pageBoxes = void 0, this.nodes.forEach(Fp), this.sharedNodes.forEach((e, t) => e.members.length ? e.removeLeadSnapshot() : this.sharedNodes.delete(t) && this.stacksChanged++);
		}
		scheduleUpdateProjection() {
			this.projectionUpdateScheduled || (this.projectionUpdateScheduled = !0, L.preRender(this.updateProjection, !1, !0));
		}
		scheduleCheckAfterUnmount() {
			L.postRender(() => {
				this.isLayoutDirty ? this.root.didUpdate() : this.root.checkUpdateFailed();
			});
		}
		updateSnapshot() {
			if (this.snapshot || !this.instance) return;
			let e = this.measure(), { x: t, y: n } = e.measuredBox;
			if (this.snapshot = Df(t) || Df(n) ? e : void 0, this.snapshot) {
				let { visualElement: e } = this.options, t = this.currentAnimation?.state === "running", n = t && this.animationEdges;
				t && this.relativeTarget && (this.snapshot.relativeVelocity = this.relativeVelocity?.slice() || []);
				let r = this.motionValue, i = n && (r.current - r.prevFrameValue) / (r.updatedAt - r.prevUpdatedAt) || 0, a = [
					0,
					1,
					2,
					3,
					4,
					5
				].map((t) => (t < 4 ? n && (this.edgeValues ? this.edgeVelocity(t) : -n[t] * i) : e?.getValue(t < 5 ? "x" : "y")?.getVelocity()) || 0);
				a.some(Boolean) && (this.snapshot.velocity = a);
			}
		}
		updateLayout() {
			if (!this.instance || (this.updateScroll(), !(this.options.alwaysMeasureLayout && this.isLead()) && !this.isLayoutDirty)) return;
			if (this.resumeFrom && !this.resumeFrom.instance) for (let e = 0; e < this.path.length; e++) this.path[e].updateScroll();
			let e = this.layout;
			this.layout = this.measure(!1), this.layoutCorrected || (this.layoutCorrected = Qu()), this.isLayoutDirty = !1, this.projectionDelta = void 0, this.notifyListeners("measure", this.layout.layoutBox);
			let { visualElement: t } = this.options;
			t?.notify("LayoutMeasure", this.layout.layoutBox, e?.layoutBox);
		}
		updateScroll(e = "measure") {
			let { scroll: t, instance: i } = this, { animationId: a } = this.root;
			if (this.options.layoutScroll && i && !(t && t.animationId === a && t.phase === e)) {
				let o = r(i);
				this.scroll = {
					animationId: a,
					phase: e,
					isRoot: o,
					offset: n(i),
					wasRoot: t ? t.isRoot : o
				};
			}
		}
		resetTransform() {
			if (!i) return;
			let e = this.isLayoutDirty || this.shouldResetTransform || this.options.alwaysMeasureLayout;
			e && gm(this);
			let t = this.projectionDelta && !Qf(this.projectionDelta), n = this.getTransformTemplate(), r = n ? n(this.latestValues, "") : void 0, a = r !== this.prevTransformTemplateValue;
			e && this.instance && (t || Yd(this.latestValues) || a) && (i(this.instance, r), this.shouldResetTransform = !1, this.scheduleRender());
		}
		measure(e = !0) {
			let t = this.measurePageBox(), n = this.removeElementScroll(t);
			return e && (n = this.removeTransform(n)), qf(n), {
				animationId: this.root.animationId,
				measuredBox: t,
				layoutBox: n,
				latestValues: {},
				source: this.id
			};
		}
		measurePageBox() {
			let { visualElement: e } = this.options;
			if (!e) return Qu();
			let t = e.measureViewportBox();
			if (!(this.scroll?.wasRoot || this.path.some(im))) {
				let { scroll: e } = this.root;
				e && (bf(t.x, e.offset.x), bf(t.y, e.offset.y));
			}
			return t;
		}
		removeElementScroll(e) {
			let t = Qu();
			if (pf(t, e), this.scroll?.wasRoot) return t;
			for (let n = 0; n < this.path.length; n++) {
				let r = this.path[n], { scroll: i, options: a } = r;
				r !== this.root && i && a.layoutScroll && (i.wasRoot && pf(t, e), bf(t.x, i.offset.x), bf(t.y, i.offset.y));
			}
			return t;
		}
		applyTransform(e, t = !1, n, r, i = 0) {
			let a = n || Qu();
			pf(a, e);
			for (let e = i; e < this.path.length; e++) {
				let n = this.path[e];
				!t && n.options.layoutScroll && n.scroll && n !== n.root && (bf(a.x, -n.scroll.offset.x), bf(a.y, -n.scroll.offset.y)), Yd(n.latestValues) && Cf(a, n.latestValues, n.layout?.layoutBox);
			}
			return !r && Yd(this.latestValues) && Cf(a, this.latestValues, this.layout?.layoutBox), a;
		}
		removeTransform(e) {
			let t = Qu();
			pf(t, e);
			for (let e = 0; e < this.path.length; e++) {
				let n = this.path[e];
				if (!Yd(n.latestValues)) continue;
				let r;
				if (n.instance) {
					Jd(n.latestValues) && n.updateSnapshot();
					let { pageBoxes: e } = this.root;
					r = e?.get(n), r || (r = Qu(), pf(r, n.measurePageBox()), e?.set(n, r));
				}
				Uf(t, n.latestValues, n.snapshot?.layoutBox, r);
			}
			return Yd(this.latestValues) && Uf(t, this.latestValues), t;
		}
		setTargetDelta(e) {
			this.targetDelta = e, this.root.scheduleUpdateProjection(), this.isProjectionDirty = !0;
		}
		setOptions(e) {
			this.options = {
				...this.options,
				...e
			}, this.addLayoutListener(), Ap(this);
		}
		clearMeasurements() {
			this.scroll = void 0, this.layout = void 0, this.snapshot = void 0, this.prevTransformTemplateValue = void 0, this.targetDelta = void 0, this.target = void 0, this.isLayoutDirty = !1;
		}
		forceRelativeParentToResolveTarget() {
			let { relativeParent: e } = this;
			e && e.resolvedRelativeTargetAt !== fn.timestamp && e.resolveTargetDelta(!0);
		}
		resolveTargetDelta(e = !1) {
			let t = this.getLead();
			this.isProjectionDirty || (this.isProjectionDirty = t.isProjectionDirty), this.isTransformDirty || (this.isTransformDirty = t.isTransformDirty), this.isSharedProjectionDirty || (this.isSharedProjectionDirty = t.isSharedProjectionDirty);
			let n = !!this.resumingFrom || this !== t;
			if (!(e || n && this.isSharedProjectionDirty || this.isProjectionDirty || this.parent?.isProjectionDirty || this.attemptToResolveRelativeTarget || this.root.updateBlockedByResize)) return;
			let { layout: r, layoutId: i } = this.options;
			if (!this.layout || !(r || i)) return;
			this.resolvedRelativeTargetAt = fn.timestamp;
			let a = this.getClosestProjectingParent();
			!this.targetDelta && !this.relativeTarget && (this.options.layoutAnchor !== !1 && a?.layout ? this.createRelativeTarget(a, this.layout.layoutBox, a.layout.layoutBox) : this.removeRelativeTarget()), (this.relativeTarget || this.targetDelta) && (this.target || (this.target = Qu(), this.targetWithTransforms = Qu()), this.relativeTarget && this.relativeTargetOrigin && this.relativeParent?.target ? (this.forceRelativeParentToResolveTarget(), Mf(this.target, this.relativeTarget, this.relativeParent.target, this.options.layoutAnchor || void 0)) : this.targetDelta ? (this.resumingFrom ? this.applyTransform(this.layout.layoutBox, !1, this.target, !0) : pf(this.target, this.layout.layoutBox), vf(this.target, this.targetDelta)) : pf(this.target, this.layout.layoutBox), this.attemptToResolveRelativeTarget && (this.attemptToResolveRelativeTarget = !1, this.options.layoutAnchor !== !1 && a && (!a.resumingFrom == !this.resumingFrom || a.options.layoutRoot && !a.resumingFrom) && !a.options.layoutScroll && a.target && this.animationProgress !== 1 ? this.createRelativeTarget(a, this.target, a.target) : this.relativeParent = this.relativeTarget = void 0), Pd.countProjection?.(1));
		}
		getClosestProjectingParent() {
			if (!(!this.parent || Jd(this.parent.latestValues) || Zd(this.parent.latestValues))) return this.parent.isProjecting() ? this.parent : this.parent.getClosestProjectingParent();
		}
		isProjecting() {
			return !!((this.relativeTarget || this.targetDelta || this.options.layoutRoot) && this.layout);
		}
		createRelativeTarget(e, t, n) {
			this.relativeParent = e, this.forceRelativeParentToResolveTarget(), this.relativeTarget = Qu(), this.relativeTargetOrigin = Qu(), Pf(this.relativeTargetOrigin, t, n, this.options.layoutAnchor || void 0), pf(this.relativeTarget, this.relativeTargetOrigin);
		}
		removeRelativeTarget() {
			this.relativeParent = this.relativeTarget = void 0;
		}
		prepareFlush(e) {
			e.isProjectionPending && (e.isProjectionPending = !1, e.isAllPending || e.queueAll(_m)), (e.numPending || e.isAllPending) && (this.written = {});
		}
		calcProjection() {
			let e = this.getLead(), t = !!this.resumingFrom || this !== e;
			if (!(this.isProjectionDirty || this.parent?.isProjectionDirty || t && (this.isSharedProjectionDirty || this.isTransformDirty) || this.resolvedRelativeTargetAt === fn.timestamp)) return;
			let { layout: n, layoutId: r } = this.options;
			if (this.isTreeAnimating = !!(this.parent?.isTreeAnimating || this.currentAnimation || this.pendingAnimation), this.isTreeAnimating || (this.targetDelta = this.relativeTarget = void 0), !this.layout || !(n || r)) return;
			pf(this.layoutCorrected, this.layout.layoutBox);
			let i = this.treeScale.x, a = this.treeScale.y;
			yf(this.layoutCorrected, this.treeScale, this.path, t && (e.relativeTarget && !e.relativeParent.resumingFrom ? e.relativeParent : !0)), e.layout && !e.target && (this.treeScale.x !== 1 || this.treeScale.y !== 1) && (e.target = e.layout.layoutBox, e.targetWithTransforms = Qu());
			let { target: o } = e;
			o ? (!this.projectionDelta || !this.prevProjectionDelta ? this.createProjectionDeltas() : (mf(this.prevProjectionDelta.x, this.projectionDelta.x), mf(this.prevProjectionDelta.y, this.projectionDelta.y)), Af(this.projectionDelta, this.layoutCorrected, o, this.latestValues), this.treeScale.x === i && this.treeScale.y === a && ip(this.projectionDelta.x, this.prevProjectionDelta.x) && ip(this.projectionDelta.y, this.prevProjectionDelta.y) || (this.hasProjected = !0, this.scheduleRender(), this.notifyListeners("projectionUpdate", o)), Pd.countProjection?.(2)) : this.prevProjectionDelta && (this.createProjectionDeltas(), this.scheduleRender());
		}
		hide() {
			this.isVisible = !1;
		}
		show() {
			this.isVisible = !0;
		}
		scheduleRender(e = !0) {
			let t = this.options.visualElement;
			t?.current && (t.isProjectionPending = !0, t.requestFlush()), e && this.getStack()?.scheduleRender(), this.resumingFrom && !this.resumingFrom.instance && (this.resumingFrom = void 0);
		}
		createProjectionDeltas() {
			this.prevProjectionDelta = Xu(), this.projectionDelta = Xu(), this.projectionDeltaWithTransform = Xu();
		}
		setAnimationOrigin(e, t = !1, n) {
			let r = this.snapshot, i = r ? r.latestValues : {}, a = { ...this.latestValues }, o = Xu();
			this.relativeParent?.options.layoutRoot || (this.relativeTarget = this.relativeTargetOrigin = void 0), this.attemptToResolveRelativeTarget = !t;
			let s = Qu(), c = r?.source !== this.layout?.source, l = this.getStack(), u = !l || l.members.length <= 1, d = c && !u && this.options.crossfade !== !1 && !this.path.some(tm);
			this.animationProgress = 0;
			let f, p = n?.interpolateProjection(e), m = this.layout?.layoutBox, h = m && [
				m.x.min,
				m.x.max,
				m.y.min,
				m.y.max
			].map((t, n) => {
				let { translate: r, scale: i, originPoint: a } = e[n < 2 ? "x" : "y"];
				return (t - a) * (i - 1) + r;
			});
			h?.every(isFinite) || (h = void 0), this.animationEdges = h, this.edgeValues = this.startVelocity = this.impulse = this.relativeVelocity = this.relativeStart = void 0;
			let g = r?.velocity, _ = r?.relativeVelocity || g;
			if (_?.slice(0, 4).some(Boolean) && this.getClosestProjectingParent() && (this.relativeStart = _), g && h) {
				let t = g.slice(0, 4).map((e, t) => e + (c ? g[4 + (t >> 1)] : 0));
				t.some(Boolean) && (this.startVelocity = p ? lf(e.x.translate, e.y.translate, {
					x: (t[0] + t[1]) / 2,
					y: (t[2] + t[3]) / 2
				}) : t);
			}
			this.mixTargetDelta = (t) => {
				let n = t / 1e3, r = p?.(n), l = this.edgeValues;
				for (let t = 0; t < 2; t++) {
					let r = t ? "y" : "x";
					l ? Yp(o[r], e[r], this.layout.layoutBox[r], l[t * 2], l[t * 2 + 1]) : Xp(o[r], e[r], n);
				}
				if (r && (o.x.translate = r.x, o.y.translate = r.y), this.setTargetDelta(o), this.relativeTarget && this.relativeTargetOrigin && this.layout && this.relativeParent?.layout) {
					Pf(s, this.layout.layoutBox, this.relativeParent.layout.layoutBox, this.options.layoutAnchor || void 0);
					let e = this.relativeTargetOrigin, t = s;
					if (Qp(this.relativeTarget, e, t, n), this.isSpringLayout) {
						let e = this.relativeTarget, t = this.impulse || 0, n = this.relativeStart, r = gn.now(), i = (r - this.relativeTime) / 1e3;
						this.relativeTime = r;
						let a = this.relativeVelocity || (this.relativeVelocity = [
							0,
							0,
							0,
							0
						]);
						for (let r = 0; r < 4; r++) {
							let o = r < 2 ? "x" : "y", s = r & 1 ? "max" : "min";
							n && (e[o][s] += n[r] * t), f && i > 0 && (a[r] = (e[o][s] - f[o][s]) / i);
						}
					}
					f && ep(this.relativeTarget, f) && (this.isProjectionDirty = !1), f || (f = Qu()), pf(f, this.relativeTarget);
				}
				c && (this.animationValues = a, tf(a, i, this.latestValues, n, d, u)), r?.rotate !== void 0 && (this.animationValues || (this.animationValues = a), this.animationValues.pathRotation = r.rotate), this.animationValues && this.scheduleRender(), this.animationProgress = n;
			}, this.mixTargetDelta(this.options.layoutRoot ? 1e3 : 0);
		}
		startAnimation(e) {
			this.notifyListeners("animationStart");
			let t = this.isSpringLayout = e.type === "spring", { transition: n } = this.options;
			this.currentAnimation?.stop(), this.resumingFrom?.currentAnimation?.stop(), this.resumingFrom && (this.resumingFrom.edgeValues = void 0), this.pendingAnimation && mr(this.pendingAnimation), this.pendingAnimation = L.update(() => {
				Tp.hasAnimatedSinceResize = !0, this.motionValue || (this.motionValue = il(0)), this.motionValue.jump(0, !1);
				let r = this.startVelocity;
				this.startVelocity = void 0;
				let i = e, a = 0;
				if (t) {
					if (e.mass === "auto") {
						let t = this.layout?.layoutBox;
						i = uf(e, t && Math.sqrt(Df(t.x) * Df(t.y)));
					}
					let t = this.relativeStart;
					if ((r || t) && !e.repeat) {
						if (typeof r == "number") a = r;
						else {
							let e = r && this.animationEdges;
							i = {
								...i,
								type: (n) => {
									let i = [n.velocity, ...r || []].map((t, r) => rr({
										...n,
										keyframes: r ? [e[r - 1], 0] : n.keyframes,
										velocity: t
									})), a = i.length;
									t && i.push(rr({
										...n,
										keyframes: [0, 0],
										velocity: 1e3,
										restDelta: .5,
										restSpeed: 5
									}));
									let o = 0, s = [], c = {
										calculatedDuration: null,
										next: (t) => {
											o = t;
											let n = i[0].next(t), r = n.done;
											for (let e = 1; e < i.length; e++) {
												let { value: n, done: o } = i[e].next(t);
												e < a ? s[e - 1] = n : this.impulse = n / 1e3, r = r && o;
											}
											return e && (this.edgeValues = s), n.done = r, n;
										}
									};
									return c.calculatedDuration = On(c), c.next(0), this.edgeVelocity = (e) => i[e + 1].velocity(o), c;
								}
							};
						}
					}
				}
				this.motionValue.run(zl($p(n), "", this.motionValue, [0, 1e3], {
					...i,
					velocity: a,
					isSync: !0,
					onUpdate: (t) => {
						this.mixTargetDelta(t), e.onUpdate && e.onUpdate(t);
					},
					onComplete: () => {
						e.onComplete && e.onComplete(), this.completeAnimation();
					}
				})), this.currentAnimation = this.motionValue.animation, ma(this.currentAnimation, this), this.resumingFrom && (this.resumingFrom.currentAnimation = this.currentAnimation), this.pendingAnimation = void 0;
			});
		}
		completeAnimation() {
			this.resumingFrom && (this.resumingFrom.currentAnimation = void 0, this.resumingFrom.preserveOpacity = void 0), this.getStack()?.exitAnimationComplete(), this.resumingFrom = this.currentAnimation = this.animationValues = this.edgeValues = this.edgeVelocity = this.impulse = void 0, this.notifyListeners("animationComplete");
		}
		finishAnimation() {
			this.currentAnimation && (this.edgeValues = this.impulse = void 0, this.mixTargetDelta?.(am), this.currentAnimation.stop()), this.completeAnimation();
		}
		applyTransformsToTarget() {
			let e = this.getLead(), { targetWithTransforms: t, layout: n, latestValues: r } = e, { target: i } = e;
			if (t && i && n) {
				if (this !== e && this.layout && rm(this.options.animationType, this.layout.layoutBox, n.layoutBox)) {
					let { layoutBox: e } = this.layout, t = i;
					i = this.target || Qu(), nm(i.x, t.x, e.x), nm(i.y, t.y, e.y);
				}
				pf(t, i), Cf(t, r), Af(this.projectionDeltaWithTransform, this.layoutCorrected, t, r);
			}
		}
		registerSharedNode(e, t) {
			this.sharedNodes.has(e) || (this.sharedNodes.set(e, new op()), this.stacksChanged++), this.sharedNodes.get(e).add(t);
			let n = t.options.initialPromotionConfig;
			t.promote({
				transition: n?.transition,
				preserveFollowOpacity: n?.shouldPreserveFollowOpacity ? n.shouldPreserveFollowOpacity(t) : void 0
			});
		}
		isLead() {
			let e = this.getStack();
			return !e || e.lead === this;
		}
		getLead() {
			return this.getStack()?.lead || this;
		}
		getPrevLead() {
			return this.getStack()?.prevLead;
		}
		getStack() {
			let { layoutId: e } = this.options;
			if (!e) return;
			let { root: t } = this, n = t.stacksChanged + ":" + e;
			return this.stackFor !== n && (this.stack = t.sharedNodes.get(e), this.stackFor = n), this.stack;
		}
		promote({ needsReset: e, transition: t, preserveFollowOpacity: n } = {}) {
			this.getStack()?.promote(this, n), e && (this.projectionDelta = void 0, this.needsReset = !0), t && this.setOptions({ transition: t });
		}
		relegate() {
			return this.getStack()?.relegate(this) || !1;
		}
		resetSkewAndRotation() {
			let { visualElement: e } = this.options;
			if (!e) return;
			let { latestValues: t } = e;
			if (!Xd(t)) return;
			let n = {};
			[
				"z",
				"skew",
				"skewZ",
				...$d
			].forEach((r) => {
				t[r] && (n[r] = t[r], e.setStaticValue(r, 0), this.animationValues && (this.animationValues[r] = 0));
			}), e.render();
			for (let t in n) e.setStaticValue(t, n[t]), this.animationValues && (this.animationValues[t] = n[t]);
			e.scheduleRender();
		}
		applyProjectionStyles(e, t) {
			if (!this.instance || this.isSVG) return;
			let { written: n } = this, r = (t, r) => {
				n[t] !== r && (e[t] = n[t] = r);
			}, i = this.getLead(), a = (e) => {
				(e || this.wroteLayer) && !t?.willChange && !this.latestValues.willChange && (this.wroteLayer = e, r("willChange", e ? "transform" : ""));
			};
			if (!this.isVisible && i !== this) {
				r("visibility", "hidden"), a();
				return;
			}
			let o = this.getTransformTemplate();
			if (this.needsReset) {
				this.needsReset = !1, r("visibility", ""), r("opacity", ""), r("pointerEvents", Vd(t?.pointerEvents) || ""), e.transform = o ? o(this.latestValues, "") : "none", a();
				return;
			}
			if (!this.projectionDelta || !this.layout || !i.target) {
				(this.options.layoutId || this.needsShow) && (this.needsShow = !1, r("visibility", ""), r("opacity", this.latestValues.opacity === void 0 ? 1 : this.latestValues.opacity), r("pointerEvents", Vd(t?.pointerEvents) || "")), this.hasProjected && !Yd(this.latestValues) && (e.transform = o ? o({}, "") : "none", this.hasProjected = !1), a();
				return;
			}
			r("visibility", "");
			let s = i.animationValues || i.latestValues, c = vp(i !== this || Jd(this.latestValues) || Zd(this.latestValues) ? (this.applyTransformsToTarget(), this.projectionDeltaWithTransform) : this.projectionDelta, this.treeScale, s);
			a(c !== "none" && this.hasLayer), o && (c = o(s, c)), e.transform = c;
			let { x: l, y: u } = this.projectionDelta;
			r("transformOrigin", `${l.origin * 100}% ${u.origin * 100}% 0`), r("opacity", i.animationValues ? i === this ? s.opacity ?? this.latestValues.opacity ?? 1 : this.preserveOpacity ? this.latestValues.opacity : s.opacityExit : i === this ? s.opacity === void 0 ? "" : s.opacity : s.opacityExit === void 0 ? 0 : s.opacityExit);
			for (let t in Md) {
				if (s[t] === void 0) continue;
				let { correct: n, applyTo: r, isCSSVariable: a } = Md[t], o = c === "none" ? s[t] : n(s[t], i);
				if (r) {
					let t = r.length;
					for (let n = 0; n < t; n++) e[r[n]] = o;
				} else a ? e.setProperty(t, o) : e[t] = o;
			}
			this.options.layoutId && r("pointerEvents", i === this ? Vd(t?.pointerEvents) || "" : "none");
		}
		clearSnapshot() {
			this.resumeFrom = this.snapshot = this.dragSnapshot = this.dragAncestor = void 0;
		}
		resetTree() {
			this.root.nodes.forEach((e) => e.currentAnimation?.stop()), this.root.nodes.forEach(Ip), this.root.sharedNodes.clear(), this.root.stacksChanged++;
		}
	};
}
function Ap(e, t) {
	let { options: n } = e;
	!e.inTree && (t || n.layout || n.layoutId || n.alwaysMeasureLayout || !e.parent || n.visualElement?.getProps().onBeforeLayoutMeasure) && (e.inTree = !0, e.parent && Ap(e.parent, !0), e.instance && (e.root.nodes.add(e), t && e.root.isUpdating && e.resetSkewAndRotation()));
}
function jp(e) {
	e.updateLayout(), zp(e);
}
function Mp(e) {
	let t = e.resumeFrom?.snapshot || e.snapshot;
	if (e.isLead() && e.layout && t && e.hasListeners("didUpdate")) {
		let { layoutBox: n, measuredBox: r } = e.layout, { animationType: i } = e.options, a = t.source !== e.layout.source, o = (r, a) => {
			if (i === "size") bp((e) => {
				let t = Df(r[e]);
				r[e].min = a[e].min, r[e].max = r[e].min + t;
			});
			else if (i === "x" || i === "y") {
				let e = i === "x" ? "y" : "x";
				ff(r[e], a[e]);
			} else rm(i, t.layoutBox, n) && bp((t) => {
				let n = Df(a[t]);
				r[t].max = r[t].min + n, e.relativeTarget && !e.currentAnimation && (e.isProjectionDirty = !0, e.relativeTarget[t].max = e.relativeTarget[t].min + n);
			});
		}, s = a ? t.measuredBox : t.layoutBox;
		o(s, n);
		let c = Xu();
		Af(c, n, t.layoutBox);
		let l = Xu();
		Af(l, a ? e.applyTransform(r, !0) : n, s);
		let u = !Qf(c), d = !1, f = e.getClosestProjectingParent();
		if ((!a || f?.options.layoutRoot && e.resumeFrom?.path.includes(f)) && f && !f.resumeFrom) {
			let { snapshot: r, layout: i } = f;
			if (r && i) {
				let s = e.options.layoutAnchor || void 0, c = Qu();
				Pf(c, a ? e.resumeFrom.applyTransform(t.layoutBox, !0, void 0, !0, f.depth + 1) : t.layoutBox, r.layoutBox, s);
				let l = Qu();
				Pf(l, n, i.layoutBox, s), a && o(c, l), np(c, l) || (d = !0), f.options.layoutRoot && (e.relativeTarget = l, e.relativeTargetOrigin = c, e.relativeParent = f);
			}
		}
		e.notifyListeners("didUpdate", {
			layout: n,
			snapshot: t,
			delta: l,
			layoutDelta: c,
			hasLayoutChanged: u,
			hasRelativeLayoutChanged: d
		});
	} else e.isLead() && e.options.onExitComplete?.();
	e.options.transition = void 0;
}
function Np(e) {
	Pd.countProjection?.(0), e.parent && (e.isProjecting() || (e.isProjectionDirty = e.parent.isProjectionDirty), e.isSharedProjectionDirty || (e.isSharedProjectionDirty = !!(e.isProjectionDirty || e.parent.isProjectionDirty || e.parent.isSharedProjectionDirty)), e.isTransformDirty || (e.isTransformDirty = e.parent.isTransformDirty));
}
function Pp(e) {
	e.isProjectionDirty = e.isSharedProjectionDirty = e.isTransformDirty = !1;
}
function Fp(e) {
	e.clearSnapshot();
}
function Ip(e) {
	e.clearMeasurements();
}
function Lp(e) {
	e.isLayoutDirty = !0, e.updateLayout();
}
function Rp(e) {
	e.isLayoutDirty = !1;
}
function zp(e) {
	let { snapshot: t, dragAncestor: n } = e, r = n?.isAnimationBlocked && n.layout;
	if (!t || !r || e.resumeFrom || e.isAnimationBlocked) return;
	let i = n.dragSnapshot;
	bp((e) => bf(t.layoutBox[e], r.layoutBox[e].min - i.layoutBox[e].min));
}
function Bp(e) {
	e.shouldResetTransform = !0, gm(e), (typeof e.latestValues.x == "string" || typeof e.latestValues.y == "string") && (e.isLayoutDirty = !0), e.updateScroll("snapshot");
}
function Vp(e) {
	e.isAnimationBlocked && e.layout && (e.path.forEach(Bp), gm(e), e.dragSnapshot = e.measure());
}
function Hp(e) {
	e.isAnimationBlocked && e.layout && !e.isLayoutDirty && (e.snapshot = e.dragSnapshot || e.layout, e.isLayoutDirty = !0);
}
function Up(e) {
	e.relativeTarget && e.relativeParent?.isLayoutDirty && (e.currentAnimation ? e.isLayoutDirty = !0 : (e.targetDelta = void 0, e.removeRelativeTarget()));
}
function Wp(e) {
	let { visualElement: t } = e.options;
	t?.getProps().onBeforeLayoutMeasure && t.notify("BeforeLayoutMeasure"), e.resetTransform();
}
function Gp(e) {
	e.finishAnimation(), e.targetDelta = e.relativeTarget = e.target = void 0, e.isProjectionDirty = !0;
}
function Kp(e) {
	e.resolveTargetDelta();
}
function qp(e) {
	e.calcProjection();
}
function Jp(e) {
	e.resetSkewAndRotation();
}
function Yp(e, t, n, r, i) {
	let a = n.max - n.min, o = a ? Math.max(0, (a + i - r) / a) : 1, s = e.originPoint = t.originPoint;
	e.origin = t.origin, e.scale = o, e.translate = n.min + r - (s + (n.min - s) * o);
}
function Xp(e, t, n) {
	e.translate = Ei(t.translate, 0, n), e.scale = Ei(t.scale, 1, n), e.origin = t.origin, e.originPoint = t.originPoint;
}
function Zp(e, t, n, r) {
	e.min = Ei(t.min, n.min, r), e.max = Ei(t.max, n.max, r);
}
function Qp(e, t, n, r) {
	Zp(e.x, t.x, n.x, r), Zp(e.y, t.y, n.y, r);
}
function $p(e) {
	vm || (vm = /* @__PURE__ */ new Map(), L.update(em, !1, !0));
	let t = vm.get(e);
	return t || vm.set(e, t = {}), t;
}
function em() {
	let e = vm;
	vm = void 0, e.forEach((e) => e.animation?.start());
}
function tm(e) {
	return e.animationValues?.opacityExit !== void 0;
}
function nm(e, t, n) {
	e.max = Df(n) + (e.min = t.min);
}
function rm(e, t, n) {
	return e === "position" || e === "preserve-aspect" && !Of(rp(t), rp(n), .2);
}
function im(e) {
	return e !== e.root && e.scroll?.wasRoot;
}
var am, om, sm, cm, lm, um, dm, fm, pm, mm, hm, gm, _m, vm, ym, bm = o((() => {
	I(), Bl(), ir(), An(), ha(), mu(), Cl(), jd(), kd(), _n(), ws(), Nd(), Fd(), Ld(), Hu(), Bd(), Oi(), ll(), Hd(), cf(), df(), so(), Ef(), zf(), Kf(), Xf(), $u(), ap(), sp(), _p(), yp(), wp(), ef(), Ep(), ba(), gr(), pn(), am = 1e3, om = () => window.matchMedia?.("(pointer: coarse)").matches ? 100 : 300, sm = 0, cm = [], lm = (e) => {
		let { projectionDelta: t, treeScale: n } = e;
		if (t.x.scale * n.x !== 1 || t.y.scale * n.y !== 1) {
			let t = e.animationValues || e.latestValues;
			for (let e in Md) if (t[e] !== void 0) return !0;
		}
	}, um = (e) => lm(e) || Oa(e.instance), dm = (e) => {
		let { projectionDelta: t, treeScale: n } = e;
		(e.relativeTarget || e.targetDelta) && e.layout && t ? e.hasLayer ? um(e) ? e.hasLayer = !1 : sm++ : e.hasLayer !== void 0 || Qf(t) && n.x === 1 && n.y === 1 || (um(e) ? e.hasLayer = !1 : cm.push(e)) : e.hasLayer = void 0;
	}, fm = (e) => !!(e.scroll?.wasRoot || e.options.layoutScroll || Yd(e.latestValues)), pm = (e, t, n, r) => Math.max(e.max, t.max) > n - r && Math.min(e.min, t.min) < n + r * 2, mm = (e, t, n, r, i) => !e.target || fm(e) || e.path.some((e, t) => !!t && fm(e)) || pm(e.target.x, e.layout.layoutBox.x, t, r) && pm(e.target.y, e.layout.layoutBox.y, n, i), hm = 0, gm = (e) => e.instance && va.get(e.instance)?.demote() && e.resetSkewAndRotation(), _m = (e) => Cs.has(e) || !!Md[e] || /^(transform|origin|opacity|visibility|pointerEvents)/.test(e), ym = {
		duration: .45,
		ease: [
			.4,
			0,
			.1,
			1
		]
	};
}));
// node_modules/motion-dom/dist/es/events/add-dom-event.mjs
function xm(e, t, n, r = { passive: !0 }) {
	return e.addEventListener(t, n, r), () => e.removeEventListener(t, n, r);
}
// node_modules/motion-dom/dist/es/projection/utils/measure.mjs
function Sm(e, t, n) {
	let r = Td(e, n), { scroll: i } = t;
	return i && (bf(r.x, i.offset.x), bf(r.y, i.offset.y)), r;
}
var Cm, wm = o((() => {
	Ef(), Ed(), Cm = () => ({
		x: document.documentElement.scrollLeft || document.body?.scrollLeft || 0,
		y: document.documentElement.scrollTop || document.body?.scrollTop || 0
	});
})), Tm, Em = o((() => {
	wm(), bm(), Tm = /* @__PURE__ */ kp({
		attachResizeListener: (e, t) => xm(e, "resize", t),
		measureScroll: () => {
			let e = Cm(), { body: t } = document, n = t && getComputedStyle(t);
			if (n?.position === "fixed") {
				let { left: r, top: i } = t.getBoundingClientRect();
				e.x || (e.x = Math.max(0, parseFloat(n.marginLeft) - r)), e.y || (e.y = Math.max(0, parseFloat(n.marginTop) - i));
			}
			return e;
		},
		checkIsScrollRoot: () => !0
	});
})), Dm, Om = o((() => {
	Dm = { current: void 0 };
})), km, Am = o((() => {
	bm(), Em(), Om(), km = /* @__PURE__ */ kp({
		measureScroll: (e) => ({
			x: e.scrollLeft,
			y: e.scrollTop
		}),
		defaultParent: () => {
			if (!Dm.current) {
				let e = new Tm({});
				e.mount(window), e.setOptions({ layoutScroll: !0 }), Dm.current = e;
			}
			return Dm.current;
		},
		resetTransform: (e, t) => {
			e.style.transform = t === void 0 ? "none" : t;
		},
		checkIsScrollRoot: (e) => window.getComputedStyle(e).position === "fixed"
	});
})), jm, Mm, Nm = o((() => {
	jm = { current: null }, Mm = { current: !1 };
}));
// node_modules/motion-dom/dist/es/render/utils/reduced-motion/index.mjs
function Pm() {
	if (Mm.current = !0, Fm) {
		if (window.matchMedia) {
			let e = window.matchMedia("(prefers-reduced-motion)"), t = () => jm.current = e.matches;
			e.addEventListener("change", t), t();
		} else jm.current = !1;
	}
}
var Fm, Im = o((() => {
	Nm(), Fm = typeof window < "u";
}));
// node_modules/motion-dom/dist/es/gestures/drag/measure-node.mjs
function Lm(e, t, n) {
	let r = {
		measure: new Dt(),
		didUpdate: new Dt()
	}, i, a = [], o = {
		instance: t,
		root: Rm,
		path: [Rm],
		options: {},
		isMeasureOnly: !0,
		setOptions: (e) => {
			o.options = {
				...o.options,
				...e
			}, i?.setOptions(e);
		},
		isProjecting: xt,
		applyProjectionStyles: xt,
		prepareFlush: xt,
		removeElementScroll: (e) => e,
		mount: (e) => {
			o.instance = e;
		},
		updateLayout: () => {
			let { instance: t } = o;
			if (!t) return;
			let { style: n } = t, { transform: i } = n, { transformTemplate: a } = e.getProps();
			n.transform = a ? a({}, "") : "none";
			let s = Sm(t, Rm, e.getTransformPagePoint());
			n.transform = i, qf(s), o.layout = { layoutBox: s }, r.measure.notify();
		},
		addEventListener: (e, t) => i ? i.addEventListener(e, t) : r[e]?.add(t) || xt,
		upgrade: ([e, t]) => {
			n?.delete(o), i = e, e.setOptions(o.options), o.isAnimationBlocked && (e.isAnimationBlocked = !0), a = ["measure", "didUpdate"].map((t) => e.addEventListener(t, (...e) => r[t].notify(...e))), t && a.push(t);
		},
		unmount: () => {
			o.instance = void 0;
		}
	};
	return e.projection = o, n?.add(o), [o, () => {
		n?.delete(o), a.forEach((e) => e()), o.unmount(), e.projection === o && (e.projection = void 0);
	}];
}
var Rm, zm = o((() => {
	I(), Xf(), wm(), Rm = { updateScroll: () => {
		Rm.scroll || (Rm.scroll = { offset: Cm() });
	} };
})), Bm, Vm = o((() => {
	Bm = (e) => e.pointerType === "mouse" ? typeof e.button != "number" || e.button <= 0 : e.isPrimary !== !1;
}));
// node_modules/motion-dom/dist/es/events/event-info.mjs
function Hm(e) {
	return { point: {
		x: e.pageX,
		y: e.pageY
	} };
}
var Um, Wm = o((() => {
	Vm(), Um = (e) => (t) => Bm(t) && e(t, Hm(t));
}));
// node_modules/motion-dom/dist/es/events/add-pointer-event.mjs
function Gm(e, t, n, r) {
	return xm(e, t, Um(n), r);
}
var Km = o((() => {
	Wm();
}));
// node_modules/motion-dom/dist/es/gestures/pan/PanSession.mjs
function qm(e, t) {
	return t ? { point: t(e.point) } : e;
}
function Jm(e, t) {
	return {
		x: e.x - t.x,
		y: e.y - t.y
	};
}
function Ym({ point: e }, t) {
	return {
		point: e,
		delta: Jm(e, Zm(t)),
		offset: Jm(e, Xm(t)),
		velocity: Qm(t, .1)
	};
}
function Xm(e) {
	return e[0];
}
function Zm(e) {
	return e[e.length - 1];
}
function Qm(e, t) {
	if (e.length < 2) return {
		x: 0,
		y: 0
	};
	let n = e.length - 1, r, i = Zm(e);
	for (; n >= 0 && (r = e[n], !(i.timestamp - r.timestamp > kt(t)));) n--;
	r === e[0] && e.length > 2 && i.timestamp - r.timestamp > kt(t) * 2 && (r = e[1]);
	let a = At(i.timestamp - r.timestamp);
	if (a === 0) return {
		x: 0,
		y: 0
	};
	let o = {
		x: (i.x - r.x) / a,
		y: (i.y - r.y) / a
	};
	return o.x === 1e400 && (o.x = 0), o.y === 1e400 && (o.y = 0), o;
}
var $m, eh, th, nh = o((() => {
	Km(), Wm(), gr(), _n(), Vm(), I(), $m = /*#__PURE__*/ new Set(["auto", "scroll"]), eh = class {
		constructor(e, t, { transformPagePoint: n, contextWindow: r, dragSnapToOrigin: i = !1, distanceThreshold: a = 3, element: o, immediate: s } = {}) {
			if (this.handlers = {}, this.scrollPositions = /* @__PURE__ */ new Map(), this.isOtherPointer = ({ pointerId: e }) => this.pointerId != null && e != null && e !== this.pointerId, this.updatePoint = () => {
				if (!(this.lastMoveEvent && this.lastMoveEventInfo)) return;
				this.hasPendingMove = !1, this.lastRawMoveEventInfo && (this.lastMoveEventInfo = qm(this.lastRawMoveEventInfo, this.transformPagePoint));
				let e = Ym(this.lastMoveEventInfo, this.history), t = !!this.startEvent, { point: n, offset: r } = e;
				if (!t && !(Math.sqrt(r.x ** 2 + r.y ** 2) >= this.distanceThreshold)) return;
				this.history.push({
					...n,
					timestamp: gn.now()
				});
				let { onStart: i, onMove: a } = this.handlers;
				t || (i?.(this.lastMoveEvent, e), this.startEvent = this.lastMoveEvent), a?.(this.lastMoveEvent, e);
			}, this.handlePointerMove = (e, t, n) => {
				this.isOtherPointer(e) || (n && e.preventDefault(), this.handleScroll(window), this.lastMoveEvent = e, this.lastRawMoveEventInfo = t, this.lastMoveEventInfo = qm(t, this.transformPagePoint), this.hasPendingMove = !0, L.update(this.updatePoint, !0));
			}, this.handlePointerUp = (e, t) => {
				if (this.isOtherPointer(e)) return;
				this.hasPendingMove && this.updatePoint(), this.end();
				let { onEnd: n, onSessionEnd: r, resumeAnimation: i } = this.handlers;
				if ((this.dragSnapToOrigin || !this.startEvent) && i?.(), !(this.lastMoveEvent && this.lastMoveEventInfo)) return;
				let a = Ym(e.type === "pointercancel" ? this.lastMoveEventInfo : qm(t, this.transformPagePoint), this.history);
				this.startEvent && n?.(e, a), r?.(e, a);
			}, !Bm(e)) return;
			this.pointerId = e.pointerId, this.dragSnapToOrigin = i, this.handlers = t, this.transformPagePoint = n, this.distanceThreshold = s ? 0 : a;
			let c = r || window, l = Hm(e), u = qm(l, this.transformPagePoint), { point: d } = u;
			this.history = [{
				...d,
				timestamp: gn.now()
			}];
			let { onSessionStart: f } = t;
			if (f && f(e, Ym(u, this.history)), o) {
				let e = o.parentElement;
				for (; e;) {
					let t = getComputedStyle(e);
					($m.has(t.overflowX) || $m.has(t.overflowY)) && this.scrollPositions.set(e, th(e)), e = e.parentElement;
				}
				this.scrollPositions.set(window, th(window)), this.removeScrollListeners = Ct(xm(window, "scroll", (e) => this.handleScroll(e.target), { capture: !0 }), xm(window, "scroll", () => this.handleScroll(window), {}));
			}
			let p = e.pointerType === "mouse" && this.scrollPositions.size > 1, m = {
				passive: !p,
				capture: !0
			};
			this.removeListeners = Ct(Gm(c, "pointermove", (e, t) => this.handlePointerMove(e, t, p), m), Gm(c, "pointerup", this.handlePointerUp, m), Gm(c, "pointercancel", this.handlePointerUp, m)), s && (this.handlePointerMove(e, l), this.updatePoint());
		}
		handleScroll(e) {
			let t = this.scrollPositions.get(e);
			if (!t) return;
			let n = e === window, r = th(e), i = {
				x: r.x - t.x,
				y: r.y - t.y
			};
			(i.x !== 0 || i.y !== 0) && (n ? this.lastMoveEventInfo && (this.lastMoveEventInfo.point.x += i.x, this.lastMoveEventInfo.point.y += i.y) : (this.history[0].x -= i.x, this.history[0].y -= i.y), this.scrollPositions.set(e, r), L.update(this.updatePoint, !0));
		}
		updateHandlers(e) {
			this.handlers = e;
		}
		end() {
			this.removeListeners?.(), this.removeScrollListeners?.(), this.scrollPositions.clear(), mr(this.updatePoint);
		}
	}, th = (e) => e === window ? {
		x: window.scrollX,
		y: window.scrollY
	} : {
		x: e.scrollLeft,
		y: e.scrollTop
	};
}));
// node_modules/motion-dom/dist/es/gestures/press/utils/is-text-input.mjs
function rh(e) {
	return ih.has(e.tagName) || e.isContentEditable === !0;
}
var ih, ah = o((() => {
	ih = /* @__PURE__ */ new Set([
		"INPUT",
		"SELECT",
		"TEXTAREA"
	]);
})), oh, sh = o((() => {
	oh = /* @__PURE__ */ new WeakMap();
}));
// node_modules/motion-dom/dist/es/gestures/drag/state/is-active.mjs
function ch() {
	return lh.x || lh.y;
}
var lh, uh = o((() => {
	lh = {
		x: !1,
		y: !1
	};
}));
// node_modules/motion-dom/dist/es/gestures/drag/state/set-active.mjs
function dh(e) {
	return e === "x" || e === "y" ? lh[e] ? null : (lh[e] = !0, () => {
		lh[e] = !1;
	}) : lh.x || lh.y ? null : (lh.x = lh.y = !0, () => {
		lh.x = lh.y = !1;
	});
}
var fh = o((() => {
	uh();
}));
// node_modules/motion-dom/dist/es/gestures/drag/utils/constraints.mjs
function ph(e, { min: t, max: n }, r) {
	return t !== void 0 && e < t ? e = r ? Ei(t, e, r.min) : Math.max(e, t) : n !== void 0 && e > n && (e = r ? Ei(n, e, r.max) : Math.min(e, n)), e;
}
function mh(e, t) {
	let n = {};
	return e !== void 0 && (n.min = e), t !== void 0 && (n.max = t), n;
}
function hh(e, t) {
	let n = t.min - e.min, r = t.max - e.max;
	return t.max - t.min < e.max - e.min && ([n, r] = [r, n]), {
		min: n,
		max: r
	};
}
function gh(e, t) {
	return {
		x: hh(e.x, t.x),
		y: hh(e.y, t.y)
	};
}
function _h(e, t) {
	let n = .5, r = Df(e), i = Df(t);
	return i > r ? n = Tt(t.min, t.max - r, e.min) : r > i && (n = Tt(e.min, e.max - i, t.min)), lt(0, 1, n);
}
function vh(e = xh) {
	return e === !1 ? e = 0 : e === !0 && (e = xh), {
		x: yh(e, "left", "right"),
		y: yh(e, "top", "bottom")
	};
}
function yh(e, t, n) {
	return {
		min: bh(e, t),
		max: bh(e, n)
	};
}
function bh(e, t) {
	return typeof e == "number" ? e : e[t] || 0;
}
var xh, Sh = o((() => {
	zf(), Oi(), I(), xh = .35;
}));
// node_modules/motion-dom/dist/es/gestures/drag/VisualElementDragControls.mjs
function Ch(e) {
	let t = "";
	for (let n of e.path) {
		n.scroll = void 0, n.updateScroll();
		let { scroll: r } = n;
		n !== e.root && r && (t += r.offset.x + "," + r.offset.y + ",");
	}
	return t;
}
function wh(e) {
	return !!e && typeof e == "object" && ("current" in e || "nodeType" in e);
}
function Th(e, t, n) {
	if (typeof ResizeObserver > "u") return xt;
	let r = /* @__PURE__ */ new Set([e, t]), i = new ResizeObserver((e) => e.forEach(({ target: e }) => r.delete(e) || n()));
	return r.forEach((e) => i.observe(e)), Uu(() => i.disconnect());
}
function Eh(e, t, n) {
	return (t === !0 || t === e) && (n === null || n === e);
}
var Dh, Oh, kh, Ah = o((() => {
	I(), Wl(), Dr(), Km(), gr(), zf(), $u(), wm(), Ku(), Oi(), ei(), uu(), nh(), ah(), sh(), fh(), Sh(), Dh = class {
		constructor(e, t, n = () => e.getProps()) {
			this.releaseAxis = t, this.isDragging = !1, this.currentDirection = null, this.originPoint = {
				x: 0,
				y: 0
			}, this.constraints = !1, this.elastic = Qu(), this.press = (e) => {
				let t = this.visualElement.current, { drag: n, dragListener: r = !0 } = this.getProps(), i = e.target, a = i !== t && rh(i);
				n && r && !a && this.start(e);
			}, this.visualElement = e, this.readProps = n;
		}
		start(e, t = {}) {
			if (this.visualElement.presenceContext?.isPresent === !1) return;
			let n = (e) => {
				t.snapToCursor && this.snapToCursor(e), this.stopAnimation();
			}, r = (e, t) => {
				let { drag: n, dragConstraints: r, dragPropagation: i, onDragStart: a } = this.getProps();
				if (n && !i && (this.openDragLock?.(), this.openDragLock = dh(n), !this.openDragLock)) return;
				this.latestPointerEvent = e, this.latestPanInfo = t, this.isDragging = !0, this.currentDirection = null;
				let { projection: o } = this.visualElement;
				o?.isMeasureOnly && (Ch(o), o.updateLayout()), this.resolveConstraints(), o && (o.isAnimationBlocked = !0, o.target = void 0), bp((e) => {
					let t = this.getAxisMotionValue(e).get() || 0;
					if (Tr(t) && (t = Hl(t, this.visualElement.current) || 0), R.test(t)) t = parseFloat(t);
					else if (Xr.test(t)) {
						let n = o?.layout?.layoutBox[e];
						n && (t = Df(n) * (parseFloat(t) / 100));
					}
					this.originPoint[e] = t;
				}), this.point = typeof r == "function" && r(this), a && L.update(() => a(e, t), !1, !0), lu(this.visualElement, "transform"), this.visualElement.animationState?.setActive("whileDrag", !0);
			}, i = (e, t) => {
				this.latestPointerEvent = e, this.latestPanInfo = t;
				let { dragPropagation: n, dragDirectionLock: r, onDirectionLock: i, onDrag: a } = this.getProps();
				if (!n && !this.openDragLock) return;
				let { offset: o } = t;
				if (r && this.currentDirection === null) {
					if (this.currentDirection = kh(o), this.currentDirection === null) return;
					i && i(this.currentDirection);
				}
				this.updateAxis("x", o), this.updateAxis("y", o), this.point && this.point.move(), this.visualElement.render(), a && L.update(() => a(e, t), !1, !0);
			}, a = (e, t) => {
				this.stop(e, t), this.latestPointerEvent = this.latestPanInfo = null;
			}, o = () => {
				let { dragSnapToOrigin: e } = this.getProps();
				(e || this.constraints || this.point) && this.startAnimation({
					x: 0,
					y: 0
				});
			}, { dragSnapToOrigin: s } = this.getProps();
			this.panSession && this.stop(), this.panSession = new eh(e, {
				onSessionStart: n,
				onStart: r,
				onMove: i,
				onSessionEnd: a,
				resumeAnimation: o
			}, {
				...t,
				transformPagePoint: this.visualElement.getTransformPagePoint(),
				dragSnapToOrigin: s,
				contextWindow: this.visualElement.current?.ownerDocument.defaultView,
				element: this.visualElement.current
			});
		}
		stop(e, t, n) {
			let r = e || this.latestPointerEvent, i = t || this.latestPanInfo, a = this.isDragging;
			if (this.cancel(), !a || !i || !r) return;
			let { velocity: o } = i;
			this.startAnimation(o, n);
			let { onDragEnd: s } = this.getProps();
			s && L.postRender(() => s(r, i));
		}
		cancel() {
			this.isDragging = !1;
			let { projection: e, animationState: t } = this.visualElement;
			e && (e.isAnimationBlocked = !1), this.endPanSession(), !this.getProps().dragPropagation && this.openDragLock && (this.openDragLock(), this.openDragLock = null), t?.setActive("whileDrag", !1);
		}
		endPanSession() {
			this.panSession?.end(), this.panSession = void 0;
		}
		updateAxis(e, t) {
			let { drag: n } = this.readProps();
			if (!t || !Eh(e, n, this.currentDirection)) return;
			let r = this.getAxisMotionValue(e), i = this.originPoint[e] + t[e], a = this.constraints && this.constraints[e];
			a && (i = ph(i, a, this.elastic[e])), this.point ? this.point[e] = i : r.set(i);
		}
		resolveConstraints() {
			let { dragConstraints: e, dragElastic: t } = this.getProps();
			if (wh(e)) this.constraints && this.scroll === Ch(this.visualElement.projection) || (this.constraints = this.resolveRefConstraints());
			else if (e && typeof e == "object") {
				let { top: t, left: n, bottom: r, right: i } = e;
				this.constraints = {
					x: mh(n, i),
					y: mh(t, r)
				};
			} else this.constraints = !1;
			this.elastic = vh(t);
		}
		resolveRefConstraints() {
			let { dragConstraints: e, onMeasureDragConstraints: t } = this.getProps();
			if (!wh(e)) return !1;
			let n = Oh(e), { projection: r } = this.visualElement;
			if (!r || !r.layout) return !1;
			this.scroll = Ch(r);
			let i = Sm(n, r.root, this.visualElement.getTransformPagePoint()), a = gh(r.layout.layoutBox, r.removeElementScroll(i));
			if (t) {
				let e = t(Cd(a));
				e && (a = Sd(e));
			}
			return a;
		}
		startAnimation(e, t) {
			let { drag: n, dragMomentum: r, dragElastic: i, dragTransition: a, dragSnapToOrigin: o, onDragTransitionEnd: s } = this.getProps(), c = {
				bounceStiffness: i ? 200 : 1e6,
				bounceDamping: i ? 40 : 1e7,
				timeConstant: 750,
				restDelta: 1,
				restSpeed: 10,
				...a
			}, l = (i) => r && !(this.point && o) && Eh(i, t || n, this.currentDirection) ? e[i] : 0;
			if (this.point && !o) return this.point.release({
				x: l("x"),
				y: l("y")
			}, c).then(s);
			let u = this.constraints || {}, d = bp((e) => {
				if (!Eh(e, t || n, this.currentDirection)) return;
				let r = u[e] || {};
				(o === !0 || o === e) && (r = {
					min: 0,
					max: 0
				});
				let i = {
					type: "inertia",
					velocity: l(e),
					...c,
					...r
				}, a = this.getAxisMotionValue(e);
				return lu(this.visualElement, e), this.releaseAxis(e, a, i, this.visualElement);
			});
			return Promise.all(d).then(s);
		}
		stopAnimation() {
			bp((e) => this.getAxisMotionValue(e).stop());
		}
		getAxisMotionValue(e) {
			let t = `_drag${e.toUpperCase()}`;
			return this.readProps()[t] || this.visualElement.getValue(e, this.visualElement.latestValues[e] ?? 0);
		}
		snapToCursor({ clientX: e, clientY: t }) {
			let { drag: n } = this.getProps(), r = {
				x: e,
				y: t
			}, i = this.visualElement.getTransformPagePoint()?.(r) || r, a = this.visualElement.measureViewportBox();
			bp((e) => {
				if (!Eh(e, n, this.currentDirection)) return;
				let t = this.getAxisMotionValue(e), { min: r, max: o } = a[e];
				t.set((t.get() || 0) + i[e] - Ei(r, o, .5));
			});
		}
		scalePositionWithinConstraints() {
			if (!this.visualElement.current) return;
			let { drag: e, dragConstraints: t } = this.getProps(), { projection: n } = this.visualElement;
			if (!wh(t) || !n || !this.constraints) return;
			this.stopAnimation();
			let r = this.constraints, i = {
				x: 0,
				y: 0
			};
			bp((e) => {
				let t = this.getAxisMotionValue(e).get();
				i[e] = _h({
					min: t,
					max: t
				}, r[e]);
			});
			let { transformTemplate: a } = this.visualElement.getProps();
			this.visualElement.current.style.transform = a ? a({}, "") : "none", n.root?.updateScroll(), n.updateLayout(), this.constraints = !1, this.resolveConstraints(), bp((t) => {
				let n = this.getAxisMotionValue(t);
				if (!Eh(t, e, null) || !n.get()) return;
				let { min: r, max: a } = this.constraints[t];
				n.set(Ei(r, a, i[t]));
			}), this.visualElement.render();
		}
		addListeners() {
			if (!this.visualElement.current) return;
			oh.set(this.visualElement, this);
			let e = this.visualElement.current, t = Gm(e, "pointerdown", this.press), n, r = () => {
				let { dragConstraints: t } = this.getProps(), r = wh(t) && Oh(t);
				r && (this.constraints = this.resolveRefConstraints(), n || (n = Th(e, r, () => this.scalePositionWithinConstraints())));
			}, { projection: i } = this.visualElement, a = i.addEventListener("measure", r);
			i.layout || (i.root?.updateScroll(), i.updateLayout()), L.read(r);
			let o = xm(window, "resize", () => this.scalePositionWithinConstraints()), s = i.addEventListener("didUpdate", (({ delta: e, hasLayoutChanged: t }) => {
				this.isDragging && t && (bp((t) => {
					if (!Eh(t, this.getProps().drag, this.currentDirection)) return;
					let n = this.getAxisMotionValue(t);
					this.originPoint[t] += e[t].translate, n.set(n.get() + e[t].translate);
				}), this.visualElement.render());
			}));
			return () => {
				o(), t(), a(), s(), n?.();
			};
		}
		getProps() {
			let e = this.readProps(), { dragElastic: t = xh, dragMomentum: n = !0 } = e;
			return {
				...e,
				dragElastic: t,
				dragMomentum: n
			};
		}
	}, Oh = (e) => "current" in e ? e.current : e, kh = (e, t = 10) => Math.abs(e.y) > t ? "y" : Math.abs(e.x) > t ? "x" : null;
})), jh, Mh, Nh = o((() => {
	Kl(), Ah(), jh = (e, t, n, r) => t.start(Gl(e, t, 0, n, r, !1)), Mh = class extends Dh {
		constructor(e, t) {
			super(e, jh, t);
		}
	};
}));
// node_modules/motion-dom/dist/es/gestures/utils/setup.mjs
function Ph(e, t) {
	let n = qu(e), r = new AbortController();
	return [
		n,
		{
			passive: !0,
			...t,
			signal: r.signal
		},
		Uu(() => r.abort())
	];
}
var Fh = o((() => {
	Ju(), Ku();
}));
// node_modules/motion-dom/dist/es/gestures/hover.mjs
function Ih(e) {
	return !(e.pointerType === "touch" || ch());
}
function Lh(e, t, n = {}) {
	t = Gu(t);
	let [r, i, a] = Ph(e, n);
	return r.forEach((e) => {
		let n = !1, r = !1, a, o = () => {
			e.removeEventListener("pointerleave", u);
		}, s = (e) => {
			a && (a(e), a = void 0), o();
		}, c = (e) => {
			n = !1, window.removeEventListener("pointerup", c), window.removeEventListener("pointercancel", c), r && (r = !1, s(e));
		}, l = () => {
			n = !0, window.addEventListener("pointerup", c, i), window.addEventListener("pointercancel", c, i);
		}, u = (e) => {
			e.pointerType !== "touch" && (n ? r = !0 : s(e));
		};
		e.addEventListener("pointerenter", (n) => {
			if (!Ih(n)) return;
			r = !1;
			let o = t(e, n);
			typeof o == "function" && (a = o, e.addEventListener("pointerleave", u, i));
		}, i), e.addEventListener("pointerdown", l, i);
	}), a;
}
var Rh = o((() => {
	Ku(), uh(), Fh();
})), zh, Bh = o((() => {
	zh = (e, t) => t ? e === t || zh(e, t.parentElement) : !1;
}));
// node_modules/motion-dom/dist/es/gestures/press/utils/is-keyboard-accessible.mjs
function Vh(e) {
	return Hh.has(e.tagName) || e.isContentEditable === !0;
}
var Hh, Uh = o((() => {
	Hh = /* @__PURE__ */ new Set([
		"BUTTON",
		"INPUT",
		"SELECT",
		"TEXTAREA",
		"A"
	]);
})), Wh, Gh = o((() => {
	Wh = /* @__PURE__ */ new WeakSet();
}));
// node_modules/motion-dom/dist/es/gestures/press/utils/keyboard.mjs
function Kh(e) {
	return (t) => {
		t.key === "Enter" && e(t);
	};
}
function qh(e, t) {
	e.dispatchEvent(new PointerEvent("pointer" + t, {
		isPrimary: !0,
		bubbles: !0
	}));
}
var Jh, Yh = o((() => {
	Gh(), Jh = (e, t) => {
		let n = !1, r = Kh(() => {
			n || Wh.has(e) || (n = !0, qh(e, "down"));
		}), i = Kh(() => {
			n && (n = !1, qh(e, "up"));
		});
		e.addEventListener("keydown", r, t), e.addEventListener("keyup", i, t), e.addEventListener("blur", () => {
			e.removeEventListener("keydown", r), e.removeEventListener("keyup", i), n && qh(e, "cancel");
		}, {
			...t,
			once: !0
		});
	};
}));
// node_modules/motion-dom/dist/es/gestures/press/index.mjs
function Xh(e) {
	return Bm(e) && !ch();
}
function Zh(e, t, n = {}) {
	t = Gu(t);
	let [r, i, a] = Ph(e, n), o = /* @__PURE__ */ new WeakMap(), s = (e) => {
		let r = e.currentTarget;
		if (!Xh(e) || Qh.has(e)) return;
		n.stopPropagation && Qh.add(e);
		let { count: a = 1, countTimeout: s = .3, hold: c = 0, repeat: l } = n, u = gn.now(), d = kt(c), f = kt(s), p = o.get(r);
		p?.expire(tg(p.event, e, $h)) ? p = void 0 : p && (mr(p.expire), o.delete(r));
		let m = p ? p.count + 1 : 1, h = m >= a, g = h && (c || l), _ = !c, v = 0, y;
		if (Wh.add(r), p) y = p.handlers;
		else {
			let n = t(r, e);
			y = typeof n == "function" ? { onComplete: n } : n || {};
		}
		h && _ && y.onActive?.();
		let b = kt(l), x = d || b, S = u + x, C = !0, w = () => {
			if (i.signal.aborted) return mr(w);
			let e = Math.min(1 - (S - gn.now()) / x, 1);
			C && e < 1 && (e = 0), C = !1, y.onHold?.(e), e < 1 || (_ ? y.onRepeat?.(++v) : (_ = !0, y.onActive?.()), l ? (C = !0, S += x = b) : mr(w));
		}, T = {
			...i,
			capture: !0
		}, E = (t, n) => {
			if (Bm(t)) {
				if (window.removeEventListener("pointerup", D, T), window.removeEventListener("pointercancel", O, T), window.removeEventListener("pointermove", ee, T), r.removeEventListener("contextmenu", ng), mr(w), Wh.delete(r), ch() && (n = !1), n && !h) {
					let n = gn.now(), a = (e) => {
						let s = i.signal.aborted;
						if (s || e === !0 || gn.now() - n > f) return mr(a), o.delete(r), s || y.onComplete?.(t, { success: !1 }), !0;
					};
					o.set(r, {
						count: m,
						event: e,
						handlers: y,
						expire: a
					}), L.update(a, !0);
				} else y.onComplete?.(t, { success: n && _ });
			}
		}, D = (e) => {
			E(e, r === window || r === document || n.useGlobalTarget || zh(r, e.target));
		}, O = (e) => {
			E(e, !1);
		}, ee = (t) => {
			Bm(t) && ((l || !_) && tg(e, t, eg) || a > 1 && ch()) && O(t);
		};
		window.addEventListener("pointerup", D, T), window.addEventListener("pointercancel", O, T), (g || a > 1) && window.addEventListener("pointermove", ee, T), g && (L.update(w, !0), r.addEventListener("contextmenu", ng, {
			...i,
			passive: !1
		}));
	};
	return r.forEach((e) => {
		(n.useGlobalTarget ? window : e).addEventListener("pointerdown", s, i), zu(e) && (e.addEventListener("focus", () => Jh(e, i), i), !Vh(e) && !e.hasAttribute("tabindex") && (e.tabIndex = 0));
	}), a;
}
var Qh, $h, eg, tg, ng, rg = o((() => {
	I(), gr(), _n(), Ku(), Bu(), uh(), Bh(), Vm(), Fh(), Uh(), Yh(), Gh(), Qh = /* @__PURE__ */ new WeakSet(), $h = 100, eg = 8, tg = (e, t, n) => Math.hypot(e.clientX - t.clientX, e.clientY - t.clientY) > n, ng = (e) => e.preventDefault();
}));
// node_modules/motion-dom/dist/es/render/feature-definitions.mjs
function ig(e) {
	og = e;
}
function ag() {
	return og;
}
var og, sg = o((() => {
	og = {};
}));
// node_modules/motion-dom/dist/es/render/utils/is-animation-controls.mjs
function cg(e) {
	return typeof e == "object" && !!e && typeof e.start == "function";
}
// node_modules/motion-dom/dist/es/render/utils/is-variant-label.mjs
function lg(e) {
	return typeof e == "string" || Array.isArray(e);
}
var ug, dg, fg = o((() => {
	ug = [
		"animate",
		"whileInView",
		"whileFocus",
		"whileHover",
		"whileTap",
		"whileDrag",
		"whilePinch",
		"exit"
	], dg = /* @__PURE__ */ ["initial"].concat(ug);
}));
// node_modules/motion-dom/dist/es/render/utils/is-controlling-variants.mjs
function pg(e) {
	if (cg(e.animate)) return !0;
	for (let t = 0; t < dg.length; t++) if (lg(e[dg[t]])) return !0;
	return !1;
}
function mg(e) {
	return !!(pg(e) || e.variants);
}
var hg = o((() => {
	fg();
}));
// node_modules/motion-dom/dist/es/render/utils/motion-values.mjs
function gg(e, t, n) {
	for (let r in t) {
		let i = t[r], a = n[r];
		if (ou(i)) e.addValue(r, i);
		else if (ou(a)) e.addValue(r, il(i, { owner: e }));
		else if (a !== i) {
			if (e.hasValue(r)) {
				let t = e.getValue(r);
				t.liveStyle === !0 ? t.jump(i) : t.hasAnimated || t.set(i);
			} else {
				let t = e.getStaticValue(r);
				e.addValue(r, il(t === void 0 ? i : t, { owner: e }));
			}
		}
	}
	for (let r in n) t[r] === void 0 && e.removeValue(r);
	return t;
}
var _g = o((() => {
	ll(), su();
})), vg, yg, bg = o((() => {
	I(), H(), uc(), ba(), kd(), $u(), Si(), bs(), su(), sg(), Ru(), hg(), ws(), _g(), Im(), Nm(), gr(), vg = [
		"AnimationStart",
		"AnimationComplete",
		"Update",
		"BeforeLayoutMeasure",
		"LayoutMeasure",
		"LayoutAnimationStart",
		"LayoutAnimationComplete"
	], yg = class extends rd {
		scrapeMotionValuesFromProps(e, t, n) {
			return {};
		}
		constructor({ parent: e, props: t, presenceContext: n, reducedMotionConfig: r, skipAnimations: i, blockInitialAnimation: a, visualState: o }, s = {}) {
			super(), this.children = /* @__PURE__ */ new Set(), this.shouldReduceMotion = null, this.shouldSkipAnimations = !1, this.features = {}, this.prevMotionValues = {}, this.events = {}, this.propEventSubscriptions = {}, this.scheduleRender = () => {
				this.current && (this.requestFlush(), this.isAllPending = !0);
			}, this.notifyUpdate = () => this.notify("Update", this.latestValues), this.renderNow = () => this.render();
			let { latestValues: c, motionValues: l } = o;
			this.latestValues = c, this.baseTarget = { ...c }, this.initialValues = t.initial ? { ...c } : {}, this.parent = e, this.props = t, this.presenceContext = n, this.depth = e ? e.depth + 1 : 0, this.reducedMotionConfig = r, this.skipAnimationsConfig = i, this.options = s, this.blockInitialAnimation = !!a, this.isControllingVariants = pg(t), this.isVariantNode = mg(t), this.isVariantNode && (this.variantChildren = /* @__PURE__ */ new Set()), this.manuallyAnimateOnMount = !!(e && e.current);
			let u = this.scrapeMotionValuesFromProps(t, {}, this);
			for (let e in u) {
				let t = u[e];
				e !== "willChange" && c[e] !== void 0 && ou(t) && (l && t.get() !== l[e] ? c[e] = t.get() : t.set(c[e]));
			}
		}
		mount(e) {
			let t = this.presenceContext;
			if (this.hasBeenMounted && t?.isPresent !== !1 && !t?.keepValuesOnRemount) for (let e in this.initialValues) this.values.get(e)?.jump(this.initialValues[e]), this.latestValues[e] = this.initialValues[e];
			if (this.current = e, Lu.set(e, this), this.projection?.instance || this.projection?.mount(e), this.isVariantNode && !this.isControllingVariants) {
				let e = this;
				do
					e = e.props.inherit !== !1 && e.parent;
				while (e && !e.isVariantNode);
				if (e) {
					let { variantChildren: t } = e;
					t.add(this), this.removeFromVariantTree = () => t.delete(this);
				}
			}
			this.values.forEach((e, t) => this.bindValue(t, e)), this.hasBeenMounted && this.scheduleRender();
			let { reducedMotionConfig: n } = this;
			this.shouldReduceMotion = n !== "never" && (n === "always" || (Mm.current || Pm(), jm.current)), this.shouldSkipAnimations = this.skipAnimationsConfig ?? !1, this.parent?.addChild(this), this.update(this.props, this.presenceContext), this.hasBeenMounted = !0;
		}
		unmount() {
			this.projection?.unmount(), mr(this.notifyUpdate);
			for (let e in this.bindings) {
				let t = this.bindings[e];
				t && this.stop(t);
			}
			this.bindings = {}, this.shared = void 0, this.numPending = 0, this.isAllPending = !1, this.removeFromVariantTree?.(), this.parent?.removeChild(this);
			for (let e in this.events) this.events[e].clear();
			for (let e in this.features) {
				let t = this.features[e];
				t && (t.unmount(), t.isMounted = !1);
			}
			this.current = null;
		}
		addChild(e) {
			this.children.add(e), (this.enteringChildren || (this.enteringChildren = /* @__PURE__ */ new Set())).add(e);
		}
		removeChild(e) {
			this.children.delete(e), this.enteringChildren?.delete(e);
		}
		bindValue(e, t) {
			let n = t?.accelerate;
			if (n?.bind && lc.has(e) && this.current instanceof HTMLElement) {
				this.unbind(e), this.values.set(e, t);
				let r = t.get();
				r !== void 0 && (this.latestValues[e] = r), this.bindings[e] = { stop: n.bind(this.current, e, n) };
			} else if (this.isSilent = !0, super.bindValue(e, t), this.isSilent = !1, t && typeof window < "u" && window.MotionCheckAppearSync) {
				let n = this.bindings[e];
				if (n) {
					let { stop: r } = n, i = window.MotionCheckAppearSync(this, e, t);
					n.stop = () => {
						r?.(), i?.();
					};
				}
			}
		}
		hasValue(e) {
			return this.values.has(e);
		}
		getStaticValue(e) {
			return this.latestValues[e];
		}
		setStaticValue(e, t) {
			this.latestValues[e] = t;
		}
		queueAll(e) {
			if (!e) for (let e in this.latestValues) this.bindings[e] || this.bindValue(e);
			super.queueAll(e);
		}
		onChange(e) {
			this.props.onUpdate && L.preRender(this.notifyUpdate), this.projection && Cs.has(e) && (this.projection.isTransformDirty = !0);
		}
		sortNodePosition(e) {
			return !this.current || !e.current || !this.sortInstanceNodePosition || this.type !== e.type ? 0 : this.sortInstanceNodePosition(this.current, e.current);
		}
		updateFeatures() {
			let e = "animation";
			for (e in og) {
				let t = og[e];
				if (!t) continue;
				let { isEnabled: n, Feature: r } = t;
				if (!this.features[e] && r && n(this.props) && (this.features[e] = new r(this)), this.features[e]) {
					let t = this.features[e];
					t.isMounted ? t.update() : (t.mount(), t.isMounted = !0);
				}
			}
		}
		measureViewportBox() {
			return this.current ? this.measureInstanceViewportBox(this.current, this.props) : Qu();
		}
		update(e, t) {
			let { transformTemplate: n, onUpdate: r } = this.props;
			(e.transformTemplate || n) && this.current && (this.requestFlush(), this.queueAll()), (e.transformTemplate && !n || e.onUpdate && !r) && va.get(this.current)?.demote(), this.prevProps = this.props, this.props = e, this.prevPresenceContext = this.presenceContext, this.presenceContext = t;
			for (let t = 0; t < vg.length; t++) {
				let n = vg[t], r = e["on" + n];
				this.propEventSubscriptions[n]?.(), this.propEventSubscriptions[n] = r ? this.on(n, r) : void 0;
			}
			this.prevMotionValues = gg(this, this.scrapeMotionValuesFromProps(e, this.prevProps || {}, this), this.prevMotionValues), this.handleChildMotionValue?.();
		}
		getProps() {
			return this.props;
		}
		getVariant(e) {
			return this.props.variants?.[e];
		}
		getDefaultTransition() {
			return this.props.transition;
		}
		getTransformPagePoint() {
			return this.props.transformPagePoint;
		}
		getValue(e, t) {
			return this.props.values?.[e] || super.getValue(e, t);
		}
		readValue(e, t) {
			let n = this.latestValues[e] !== void 0 || !this.current ? this.latestValues[e] : this.getBaseTargetFromProps(this.props, e) ?? this.readValueFromInstance(this.current, e, this.options);
			return n != null && (typeof n == "string" && (mt(n) || vt(n)) ? n = parseFloat(n) : typeof n != "number" && !xi.test(n) && xi.test(t) && (n = gs(e, t)), this.setBaseTarget(e, ou(n) ? n.get() : n)), ou(n) ? n.get() : n;
		}
		setBaseTarget(e, t) {
			this.baseTarget[e] = t;
		}
		on(e, t) {
			return (this.events[e] || (this.events[e] = new Dt())).add(t);
		}
		notify(e, ...t) {
			this.events[e]?.notify(...t);
		}
		scheduleRenderMicrotask() {
			Od.render(this.renderNow);
		}
	};
})), xg, Sg = o((() => {
	su(), Iu(), ld(), bg(), xg = class extends yg {
		constructor(e, t) {
			super(e, t), this.KeyframeResolver = Fu;
		}
		sortInstanceNodePosition(e, t) {
			return e.compareDocumentPosition(t) & 2 ? 1 : -1;
		}
		getBaseTargetFromProps(e, t) {
			let n = e.style;
			return n ? n[t] : void 0;
		}
		queueAll(e) {
			super.queueAll(e), this.props.transformTemplate && this.queue(id(this.current, this));
		}
		flush() {
			this.projection?.prepareFlush(this), super.flush(), this.current && this.projection?.applyProjectionStyles(this.current.style, this.props.style);
		}
		handleChildMotionValue() {
			this.childSubscription && (this.childSubscription(), delete this.childSubscription);
			let { children: e } = this.props;
			ou(e) && (this.childSubscription = e.on("change", (e) => {
				this.current && (this.current.textContent = `${e}`);
			}));
		}
	};
})), Cg, wg = o((() => {
	Cg = class {
		constructor(e) {
			this.isMounted = !1, this.node = e;
		}
		update() {}
	};
}));
// node_modules/motion-dom/dist/es/render/utils/is-forced-motion-value.mjs
function Tg(e, { layout: t, layoutId: n }) {
	return Cs.has(e) || e.startsWith("origin") || (t || n !== void 0) && (!!Md[e] || e === "opacity");
}
var Eg = o((() => {
	ws(), Nd();
}));
// node_modules/motion-dom/dist/es/render/html/utils/scrape-motion-values.mjs
function Dg(e, t, n) {
	let r = e.style, i = t?.style, a = {};
	if (!r) return a;
	for (let t in r) (ou(r[t]) || i && ou(i[t]) || Tg(t, e) || n?.getValue(t)?.liveStyle !== void 0) && (a[t] = r[t]);
	return a;
}
var Og = o((() => {
	su(), Eg();
}));
// node_modules/motion-dom/dist/es/render/html/HTMLVisualElement.mjs
function kg(e) {
	return window.getComputedStyle(e);
}
var Ag, jg = o((() => {
	Dr(), ws(), cs(), Ed(), Sg(), ld(), Og(), Ag = class extends xg {
		constructor(e, t) {
			super(e, t), this.type = "html", this.bind = sd;
		}
		mount(e) {
			super.mount(e);
		}
		readValueFromInstance(e, t) {
			if (Cs.has(t)) return this.projection?.isProjecting ? qo(t) : ss(e, t);
			{
				let n = kg(e), r = (Cr(t) ? n.getPropertyValue(t) : n[t]) || 0;
				return typeof r == "string" ? r.trim() : r;
			}
		}
		measureInstanceViewportBox(e, { transformPagePoint: t }) {
			return Td(e, t);
		}
		scrapeMotionValuesFromProps(e, t, n) {
			return Dg(e, t, n);
		}
	};
}));
// node_modules/motion-dom/dist/es/render/svg/utils/scrape-motion-values.mjs
function Mg(e, t, n) {
	let r = Dg(e, t, n);
	for (let n in e) if (n !== "children" && (ou(e[n]) || ou(t[n]))) {
		let t = Ss.indexOf(n) === -1 ? n : "attr" + n.charAt(0).toUpperCase() + n.substring(1);
		r[t] = e[n];
	}
	return r;
}
var Ng = o((() => {
	su(), ws(), Og();
})), Pg, Fg = o((() => {
	ws(), $u(), xd(), Sg(), cs(), Ng(), Pg = class extends xg {
		constructor(e, t) {
			super(e, t), this.type = "svg", this.measureInstanceViewportBox = Qu, this.bind = yd;
		}
		getBaseTargetFromProps(e, t) {
			return Cs.has(t) ? super.getBaseTargetFromProps(e, t) ?? qo(t) : e[t];
		}
		getDefaultValue(e) {
			return Cs.has(e) ? this.latestValues[e] ?? qo(e) : void 0;
		}
		readValueFromInstance(e, t) {
			return bd(e, t);
		}
		scrapeMotionValuesFromProps(e, t, n) {
			return Mg(e, t, n);
		}
	};
}));
// node_modules/motion-dom/dist/es/render/utils/shallow-compare.mjs
function Ig(e, t) {
	if (!Array.isArray(t)) return !1;
	let n = t.length;
	if (n !== e.length) return !1;
	for (let r = 0; r < n; r++) if (t[r] !== e[r]) return !1;
	return !0;
}
// node_modules/motion-dom/dist/es/render/utils/animation-state.mjs
function Lg(e) {
	let t = (t) => Promise.all(t.map(({ animation: t, options: n }) => xu(e, t, n))), n = zg(), r = !0, i = !1;
	function a(a) {
		let { props: o, parent: s, manuallyAnimateOnMount: c } = e, { initial: l } = o, u = r || i, d = [], f = (t = l) => typeof t != "boolean" && Zl(e, Array.isArray(t) ? t[0] : t, e.presenceContext?.custom) || void 0, p, m = {}, h = 1e400, g = e;
		do
			g = g.props.inherit !== !1 && g.parent;
		while (g && !g.isControllingVariants);
		let _ = u && Hg(f(l ?? (g && g.props.initial))?.transition);
		if (Bg.forEach((t, r) => {
			let i = n[t], l = o[t], f = g && g.props[t], v = l === void 0 ? lg(f) || f === !1 ? f : void 0 : l, y = lg(v), b = t === a ? i.isActive : null, x = y && l === void 0 && !(u && c);
			if (i.protectedKeys = m, !i.isActive && b === null || !v && !i.prevProp || cg(v) || typeof v == "boolean") return;
			if (b === !1 && (h = r), t === "exit" && i.isActive && b !== !0) {
				m = {
					...m,
					...i.prevResolvedValues
				};
				return;
			}
			let S = Rg(i.prevProp, v), C = S || y && (b && !x || r > h), w = !1, T = Array.isArray(v) ? v : [v], E = {}, D;
			if (b !== !1) for (let n of T) {
				let { transition: r, transitionEnd: i, ...a } = Zl(e, n, Ql(e, t)) || {};
				Object.assign(E, a, i), D = Hg(r) || D;
			}
			let { prevResolvedValues: O } = i;
			i.protectedKeys = { ...m };
			for (let t in {
				...O,
				...E
			}) {
				if (t in m) continue;
				let n = E[t], r = O[t], a = Array.isArray(n) && Array.isArray(r) ? !Ig(n, r) || S : n !== r, o;
				if (a && n == null) p || (p = /* @__PURE__ */ new Map()), p.has(t) || p.set(t, i.prevOut);
				else if (a || n !== void 0 && p?.has(t)) {
					C = !0, o = p?.get(t) || _, p?.delete(t) && (w = !0), i.needsAnimating[t] = !0;
					let n = e.getValue(t);
					n && (n.liveStyle = !1);
				} else i.protectedKeys[t] = !0;
				i.out[t] = o;
			}
			if (i.prevProp = v, i.prevResolvedValues = E, i.prevOut = D, i.isActive && (m = {
				...m,
				...E
			}), C && (!(x && S) || w)) for (let n of T) {
				let r = { type: t };
				if (typeof n == "string" && u && c && s?.enteringChildren) {
					let t = Zl(s, n)?.transition?.delayChildren;
					r.delay = tl(s.enteringChildren, e, t);
				}
				d.push({
					animation: n,
					options: r
				});
			}
		}), p?.size) {
			let t = {}, n = f(), r = n?.transition;
			p.forEach((i, a) => {
				i && (r = {
					...r || e.getDefaultTransition(),
					[a]: i
				});
				let s = e.getValue(a);
				s && (s.liveStyle = !0);
				let c = n && !Array.isArray(l) ? n[a] : void 0, u = e.getBaseTargetFromProps(o, a);
				t[a] = (c === void 0 ? u !== void 0 && !ou(u) ? u : e.initialValues[a] === void 0 ? e.baseTarget[a] : void 0 : c) ?? null;
			}), r && (t.transition = r), d.push({ animation: t });
		}
		let v = u && e.blockInitialAnimation || r && !c && (o.initial === !1 || o.initial === o.animate);
		return r = i = !1, !v && d.length ? t(d) : Promise.resolve();
	}
	function o(t, r) {
		if (n[t].isActive === r) return Promise.resolve();
		e.variantChildren?.forEach((e) => e.animationState?.setActive(t, r)), n[t].isActive = r;
		let i = a(t);
		for (let e in n) n[e].protectedKeys = Vg;
		return i;
	}
	return {
		animateVisualElement: xu,
		setTarget: iu,
		animateChanges: a,
		setActive: o,
		setAnimateFunction: (n) => {
			t = n(e);
		},
		getState: () => n,
		reset: () => {
			n = zg(), i = !0;
		}
	};
}
function Rg(e, t) {
	return typeof t == "string" ? t !== e : Array.isArray(t) ? !Ig(t, e) : !1;
}
function zg() {
	let e = {};
	for (let t of ug) e[t] = {
		isActive: t === "animate",
		protectedKeys: Vg,
		needsAnimating: {},
		prevResolvedValues: Vg,
		out: {}
	};
	return e;
}
var Bg, Vg, Hg, Ug = o((() => {
	Su(), rl(), su(), $l(), au(), fg(), Bg = /* @__PURE__ */ [...ug].reverse(), Vg = {}, Hg = (e) => e?.out === !0 ? e : e?.out;
}));
// node_modules/motion-dom/dist/es/render/utils/build-props.mjs
function Wg(e, t, n, r) {
	let i = {}, a = {
		style: Object.create(Gg),
		attrs: i,
		tagName: r,
		ownerSVGElement: r && null,
		setAttribute: (e, t) => i[e.replace(/^stroke-d/, "strokeD")] = t,
		removeAttribute: (e) => delete i[e]
	}, o = {
		latestValues: t,
		getProps: () => n
	};
	for (let n in t) {
		let t = e(a, o, n);
		t.shared || t();
	}
	n.transformTemplate && id(a, o);
	for (let e in o.shared) o.shared[e]();
	return a;
}
var Gg, Kg = o((() => {
	ld(), Gg = { setProperty(e, t) {
		this[e] = t;
	} };
})), qg, Jg = o((() => {
	ld(), xd(), fd(), qg = (e, t, n) => (e.tagName === "svg" ? n !== "viewBox" : dd.includes(n)) ? ad(e, t, n) : vd(e, t, n);
})), Yg = o((() => {
	_n(), I(), Uo(), ca(), Ko(), Ws(), Zc(), Cn(), _a(), ha(), $c(), Sc(), rl(), ll(), Bl(), Cl(), Wl(), bl(), Dr(), El(), Kl(), vu(), Su(), bu(), fu(), mu(), or(), na(), ir(), An(), Mn(), Iu(), Oi(), oc(), cc(), bc(), Dn(), uc(), Jl(), ws(), so(), gr(), ld(), xd(), H(), Ed(), Ru(), Hu(), Ku(), ba(), hd(), fr(), kd(), pn(), jd(), Am(), ef(), cs(), Im(), Nm(), Ju(), zm(), da(), Nh(), Ah(), sh(), uh(), fh(), Rh(), nh(), Sh(), rg(), Uh(), ah(), Bh(), Vm(), yn(), tu(), Fd(), Xi(), Bu(), Bd(), qi(), Pi(), Ui(), Li(), Wo(), aa(), Kd(), su(), ii(), qr(), ni(), Ur(), Si(), ku(), ps(), hs(), Qs(), Xs(), Mr(), ei(), Eu(), bs(), Ks(), uu(), V(), Wd(), Sg(), wg(), jg(), $u(), bg(), Fg(), sg(), Ug(), fg(), hg(), Eg(), _g(), $l(), au(), Ef(), zf(), Kf(), ap(), wm(), up(), hp(), yp(), cf(), Km(), Wm(), Sp(), wp(), Ld(), Hd(), bm(), Em(), Om(), Ep(), sp(), ic(), Kg(), Jg(), Og(), fd(), Ng(), cr(), Nd();
}));
// node_modules/framer-motion/dist/es/motion/features/definitions.mjs
Yg();
var Xg = !1;
function Zg(e) {
	return !!this[e];
}
function Qg() {
	if (Xg) return ag();
	let e = {
		animation: ["variants", ...ug],
		exit: ["exit"],
		drag: ["drag", "dragControls"],
		focus: ["whileFocus"],
		hover: [
			"whileHover",
			"onHoverStart",
			"onHoverEnd"
		],
		tap: [
			"whileTap",
			"onTap",
			"onTapStart",
			"onTapCancel"
		],
		pan: [
			"onPan",
			"onPanStart",
			"onPanSessionStart",
			"onPanEnd"
		],
		inView: [
			"whileInView",
			"onViewportEnter",
			"onViewportLeave"
		],
		layout: ["layout", "layoutId"]
	}, t = {};
	for (let n in e) {
		let r = e[n];
		t[n] = { isEnabled: (e) => r.some(Zg, e) };
	}
	return ig(t), Xg = !0, t;
}
// node_modules/framer-motion/dist/es/motion/features/load-features.mjs
function $g(e) {
	let t = Qg();
	for (let n in e) t[n] = {
		...t[n],
		...e[n]
	};
}
// node_modules/framer-motion/dist/es/context/MotionConfigContext.mjs
var e_ = /* @__PURE__ */ (0, y.createContext)({
	transformPagePoint: (e) => e,
	isStatic: !1,
	reducedMotion: "never"
});
// node_modules/framer-motion/dist/es/components/AnimatePresence/use-presence.mjs
function t_(e = !0) {
	let t = (0, n_.useContext)(at);
	if (t === null) return [!0, null];
	let { isPresent: n, onExitComplete: r, register: i } = t, a = (0, n_.useId)();
	(0, n_.useEffect)(() => {
		if (e) return i(a);
	}, [e]);
	let o = (0, n_.useCallback)(() => e && r && r(a), [
		a,
		r,
		e
	]);
	return !n && r ? [!1, o] : [!0];
}
var n_, r_ = o((() => {
	n_ = /* @__PURE__ */ u(f(), 1), ot();
})), i_ = /* @__PURE__ */ (0, y.createContext)({ strict: !1 }), J = Qe();
Yg();
function a_({ children: e, ...t }) {
	let n = (0, y.useContext)(e_);
	t = {
		...n,
		...t
	}, t.transition = xl(t.transition, n.transition), t.isStatic = nt(() => t.isStatic);
	let r = (0, y.useMemo)(() => t, [
		JSON.stringify(t.transition),
		t.transformPagePoint,
		t.reducedMotion,
		t.skipAnimations,
		t.isValidProp
	]);
	return (0, J.jsx)(e_.Provider, {
		value: r,
		children: e
	});
}
// node_modules/framer-motion/dist/es/context/MotionContext/index.mjs
var o_ = /* @__PURE__ */ (0, y.createContext)({});
// node_modules/framer-motion/dist/es/context/MotionContext/utils.mjs
Yg();
function s_(e, t) {
	if (pg(e)) {
		let { initial: t, animate: n } = e;
		return {
			initial: t === !1 || lg(t) ? t : void 0,
			animate: lg(n) ? n : void 0
		};
	}
	return e.inherit === !1 ? {} : t;
}
// node_modules/framer-motion/dist/es/context/MotionContext/create.mjs
function c_(e) {
	let { initial: t, animate: n } = s_(e, (0, y.useContext)(o_));
	return (0, y.useMemo)(() => ({
		initial: t,
		animate: n
	}), [l_(t), l_(n)]);
}
function l_(e) {
	return Array.isArray(e) ? e.join(" ") : e;
}
// node_modules/framer-motion/dist/es/render/html/use-props.mjs
Yg();
function u_(e, t, n) {
	for (let r in t) !ou(t[r]) && !Tg(r, n) && (e[r] = t[r]);
}
function d_(e, t) {
	return (0, y.useMemo)(() => ({ ...Wg(ad, t, e).style }), [t]);
}
function f_(e, t) {
	let n = e.style || {}, r = {};
	return u_(r, n, e), Object.assign(r, d_(e, t)), r;
}
function p_(e, t) {
	let n = {}, r = f_(e, t);
	return e.drag && e.dragListener !== !1 && (n.draggable = !1, r.userSelect = r.WebkitUserSelect = r.WebkitTouchCallout = "none", r.touchAction = e.drag === !0 ? "none" : `pan-${e.drag === "x" ? "y" : "x"}`), e.tabIndex === void 0 && (e.onTap || e.onTapStart || e.whileTap) && (n.tabIndex = 0), n.style = r, n;
}
// node_modules/framer-motion/dist/es/render/svg/use-props.mjs
Yg();
function m_(e, t, n, r) {
	let i = (0, y.useMemo)(() => {
		let { attrs: n, style: i } = Wg(qg, t, e, r);
		return {
			...n,
			style: { ...i }
		};
	}, [t]);
	if (e.style) {
		let t = {};
		return u_(t, e.style, e), {
			...i,
			style: {
				...t,
				...i.style
			}
		};
	}
	return i;
}
// node_modules/framer-motion/dist/es/motion/utils/valid-prop.mjs
var h_ = /* @__PURE__ */ new Set(/* @__PURE__ */ "animate.exit.variants.initial.style.values.transition.transformTemplate.custom.inherit.onBeforeLayoutMeasure.onAnimationStart.onAnimationComplete.onUpdate.onDragStart.onDrag.onDragEnd.onMeasureDragConstraints.onDirectionLock.onDragTransitionEnd._dragX._dragY.onHoverStart.onHoverEnd.onViewportEnter.onViewportLeave.globalTapTarget.tap.propagate.ignoreStrict.viewport.pinch".split("."));
function g_(e) {
	return e.startsWith("while") || e.startsWith("drag") && e !== "draggable" || e.startsWith("layout") || e.startsWith("onTap") || e.startsWith("onPan") || e.startsWith("onLayout") || h_.has(e);
}
// node_modules/framer-motion/dist/es/render/dom/utils/filter-props.mjs
Yg();
function __(e, t) {
	return e.startsWith("on") ? !g_(e) : t?.(e) ?? !g_(e);
}
function v_(e, t, n, r) {
	let i = {};
	for (let a in e) a === "values" && typeof e.values == "object" || ou(e[a]) || (a === "fx" ? e.fx && (i.fx = "") : (__(a, r) || n === !0 && g_(a) || !t && !g_(a) || e.draggable && a.startsWith("onDrag")) && (i[a] = e[a]));
	return i;
}
// node_modules/framer-motion/dist/es/render/svg/lowercase-elements.mjs
var y_ = [
	"animate",
	"circle",
	"defs",
	"desc",
	"ellipse",
	"g",
	"image",
	"line",
	"filter",
	"marker",
	"mask",
	"metadata",
	"path",
	"pattern",
	"polygon",
	"polyline",
	"rect",
	"stop",
	"switch",
	"symbol",
	"svg",
	"text",
	"tspan",
	"use",
	"view"
];
// node_modules/framer-motion/dist/es/render/dom/utils/is-svg-component.mjs
function b_(e) {
	return typeof e != "string" || e.includes("-") ? !1 : !!(y_.indexOf(e) > -1 || /[A-Z]/u.test(e));
}
// node_modules/framer-motion/dist/es/render/dom/use-render.mjs
Yg();
function x_(e, t, n, { latestValues: r }, i, a = !1, o, s) {
	let c = (o ?? b_(e) ? m_ : p_)(t, r, i, e), l = v_(t, typeof e == "string", a, s), { children: u } = t, d = (0, y.useMemo)(() => ou(u) ? u.get() : u, [u]);
	return (0, y.createElement)(e, e === y.Fragment ? { children: d } : {
		...l,
		...c,
		ref: n,
		children: d
	});
}
Yg(), ot();
function S_({ scrapeMotionValuesFromProps: e }, t, n, r) {
	let i = {};
	return {
		latestValues: C_(t, n, r, e, i),
		motionValues: i
	};
}
function C_(e, t, n, r, i) {
	let a = {}, o = r(e, {});
	for (let e in o) a[e] = i[e] = Vd(o[e]);
	let { initial: s, animate: c } = e, l = pg(e), u = mg(e);
	t && u && !l && e.inherit !== !1 && (s === void 0 && (s = t.initial), c === void 0 && (c = t.animate));
	let d = n ? n.initial === !1 : !1;
	d = d || s === !1;
	let f = d ? c : s;
	if (f && typeof f != "boolean" && !cg(f)) {
		let t = Array.isArray(f) ? f : [f];
		for (let n = 0; n < t.length; n++) {
			let r = Xl(e, t[n]);
			if (r) {
				let { transitionEnd: e, transition: t, ...n } = r;
				for (let e in n) {
					let t = n[e];
					if (Array.isArray(t)) {
						let e = d ? t.length - 1 : 0;
						t = t[e];
					}
					t !== null && (a[e] = e === "opacity" && t === 0 && !d && !o.opacity ? .001 : t);
				}
				for (let t in e) a[t] = e[t];
			}
		}
	}
	return a;
}
var w_ = (e) => (t, n) => {
	let r = (0, y.useContext)(o_), i = (0, y.useContext)(at), a = () => S_(e, t, r, i);
	return n ? a() : nt(a);
};
// node_modules/framer-motion/dist/es/render/html/use-html-visual-state.mjs
Yg();
var T_ = /*@__PURE__*/ w_({ scrapeMotionValuesFromProps: Dg });
// node_modules/framer-motion/dist/es/render/svg/use-svg-visual-state.mjs
Yg();
var E_ = /*@__PURE__*/ w_({ scrapeMotionValuesFromProps: Mg });
// node_modules/framer-motion/dist/es/utils/is-shallow-equal.mjs
function D_(e, t, n = (e, t) => e === t) {
	if (e === t) return !0;
	let r = e?.constructor;
	if (!t || r !== t.constructor || r !== Object && r !== Array) return !1;
	let i = 0;
	for (let r in t) if (i++, !n(e[r], t[r])) return !1;
	for (let t in e) i--;
	return !i;
}
// node_modules/framer-motion/dist/es/motion/utils/symbol.mjs
var O_ = /* @__PURE__ */ Symbol.for("motionComponentSymbol");
// node_modules/framer-motion/dist/es/motion/utils/use-motion-ref.mjs
function k_(e, t, n) {
	let r = (0, y.useRef)(n);
	(0, y.useInsertionEffect)(() => {
		r.current = n;
	});
	let i = (0, y.useRef)(null);
	return (0, y.useCallback)((n) => {
		n && e.onMount?.(n), t && (n ? t.mount(n) : t.unmount());
		let a = r.current;
		if (typeof a == "function") {
			if (n) {
				let e = a(n);
				typeof e == "function" && (i.current = e);
			} else i.current ? (i.current(), i.current = null) : a(n);
		} else a && (a.current = n);
	}, [t]);
}
// node_modules/framer-motion/dist/es/context/SwitchLayoutGroupContext.mjs
var A_, j_, M_ = o((() => {
	A_ = /* @__PURE__ */ u(f(), 1), j_ = /* @__PURE__ */ (0, A_.createContext)({});
}));
Yg(), ot(), M_();
function N_(e, t, n, r, i, a) {
	let { visualElement: o, project: s } = (0, y.useContext)(o_), c = (0, y.useContext)(i_), l = (0, y.useContext)(at), u = (0, y.useContext)(e_), d = u.reducedMotion, f = u.skipAnimations, p = (0, y.useRef)(null), m = (0, y.useRef)(!1);
	r = r || c.renderer, !p.current && r && (p.current = r(e, {
		visualState: t,
		parent: o,
		props: n,
		presenceContext: l,
		blockInitialAnimation: l ? l.initial === !1 : !1,
		reducedMotionConfig: d,
		skipAnimations: f,
		isSVG: a
	}), m.current && p.current && (p.current.manuallyAnimateOnMount = !0));
	let h = p.current, g = (0, y.useContext)(j_);
	h && i && (h.type === "html" || h.type === "svg") && (s?.(), i.create(h, n, g)), (0, y.useInsertionEffect)(() => {
		h && h.props !== n && h.update(n, l);
	});
	let _ = n[du], v = (0, y.useRef)(!!_ && typeof window < "u" && !window.MotionHandoffIsComplete?.(_) && window.MotionHasOptimisedAnimation?.(_));
	return rt(() => {
		m.current && h && (h.animationState?.animateChanges(), h.enteringChildren = void 0);
	}, []), rt(() => {
		m.current = !0, h && (window.MotionIsMounted = !0, h.updateFeatures(), h.scheduleRenderMicrotask(), v.current && h.animationState?.animateChanges());
	}), (0, y.useEffect)(() => {
		h && (v.current || h.animationState?.animateChanges(), v.current && (queueMicrotask(() => {
			window.MotionHandoffMarkAsComplete?.(_);
		}), v.current = !1), h.enteringChildren = void 0);
	}), h;
}
Yg(), tt();
function P_(e, { forwardMotionProps: t = !1, type: n } = {}, r, i, a) {
	r && $g(r);
	let o = n ? n === "svg" : b_(e), s = o ? E_ : T_;
	function c(n, r) {
		let c, l = L_(n);
		nt(() => !!Dm.current?.sharedNodes.get(l)?.lead && n.initial) && (n = {
			...n,
			initial: !1
		});
		let u = {
			...(0, y.useContext)(e_),
			...n,
			layoutId: l
		}, { isStatic: d, isValidProp: f } = u, p = c_(n), m = s(n, d);
		if (d && F_(n), !d && typeof window < "u") {
			let t = a?.(u, p), n = (0, y.useRef)(void 0), r = R_(u);
			p.visualElement = N_(e, m, u, i, r.ProjectionNode, o), (r.isEnabled || p.visualElement?.projection?.options.layoutId) && (c = n.current || (n.current = t || r.MeasureLayout));
		}
		return (0, J.jsxs)(o_.Provider, {
			value: p,
			children: [c && p.visualElement ? (0, J.jsx)(c, {
				visualElement: p.visualElement,
				...u
			}) : null, x_(e, n, k_(m, p.visualElement, r), m, d, t, o, f)]
		});
	}
	c.displayName = `motion.${typeof e == "string" ? e : `create(${e.displayName ?? e.name ?? ""})`}`;
	let l = (0, y.forwardRef)(c), u = typeof e == "string" ? (0, y.memo)(l, I_) : l;
	return u[O_] = e, u;
}
function F_(e) {
	let [, t] = (0, y.useReducer)((e) => e + 1, 0);
	(0, y.useEffect)(() => {
		let n = [], r = () => queueMicrotask(t), i = (e = {}) => {
			for (let t in e) {
				let i = e[t];
				ou(i) && n.push(i.on("change", r));
			}
		};
		return i(e), i(e.style), () => n.forEach((e) => e());
	});
}
var I_ = (e, t) => !t.layout && t.layoutId === void 0 && !t.drag && D_(e, t, D_);
function L_({ layoutId: e }) {
	let t = (0, y.useContext)(et).id;
	return t && e !== void 0 ? t + "-" + e : e;
}
function R_(e) {
	let { drag: t, layout: n } = Qg();
	return {
		...t,
		...n,
		isEnabled: t?.isEnabled(e) || n?.isEnabled(e)
	};
}
// node_modules/framer-motion/dist/es/render/components/create-proxy.mjs
function z_(e, t, n) {
	if (typeof Proxy > "u") return P_;
	let r = /* @__PURE__ */ new Map(), i = (r, i) => P_(r, i, e, t, n);
	return new Proxy(i, { get: (e, t) => t === "create" ? i : (r.has(t) || r.set(t, i(t)), r.get(t)) });
}
// node_modules/framer-motion/dist/es/render/dom/create-visual-element.mjs
Yg();
var B_ = (e, t) => t.isSVG ?? b_(e) ? new Pg(t) : new Ag(t, { allowProjection: e !== y.Fragment });
// node_modules/framer-motion/dist/es/motion/features/animation/index.mjs
Yg();
var V_ = class extends Cg {
	constructor(e) {
		super(e), e.animationState || (e.animationState = Lg(e));
	}
	updateAnimationControlsSubscription() {
		let { animate: e } = this.node.getProps();
		cg(e) && (this.unmountControls = e.subscribe(this.node));
	}
	mount() {
		this.updateAnimationControlsSubscription();
	}
	update() {
		this.node.getProps().animate !== this.node.prevProps?.animate && this.updateAnimationControlsSubscription();
	}
	unmount() {
		this.node.animationState.reset(), this.unmountControls?.();
	}
};
// node_modules/framer-motion/dist/es/gestures/drag/early-press.mjs
function H_() {
	return typeof window > "u" ? G_ : (q_("addEventListener"), () => {
		q_("removeEventListener"), G_();
	});
}
var U_, W_, G_, K_, q_, J_ = o((() => {
	Yg(), W_ = (e) => {
		U_ = Bm(e) ? e : void 0;
	}, G_ = () => {
		U_ = void 0;
	}, K_ = {
		pointerdown: W_,
		pointerup: G_,
		pointercancel: G_
	}, q_ = (e) => {
		for (let t in K_) window[e](t, K_[t], !0);
	};
})), Y_, X_ = o((() => {
	Yg(), I(), J_(), Y_ = class extends Cg {
		constructor(e) {
			super(e), this.removeGroupControls = xt, this.removeListeners = xt, this.controls = new Mh(e);
		}
		mount() {
			let { dragControls: e } = this.node.getProps();
			e && (this.removeGroupControls = e.subscribe(this.controls)), this.removeListeners = this.controls.addListeners() || xt;
			let { current: t } = this.node;
			U_ && t?.contains(U_.target) && this.controls.press(U_);
		}
		update() {
			let { dragControls: e, drag: t } = this.node.getProps(), { dragControls: n, drag: r } = this.node.prevProps || {};
			e !== n && (this.removeGroupControls(), e && (this.removeGroupControls = e.subscribe(this.controls))), r && !t && this.controls.stop(void 0, void 0, r);
		}
		unmount() {
			this.removeGroupControls(), this.removeListeners(), this.controls.isDragging || this.controls.endPanSession();
		}
	};
})), Z_, Q_, $_ = o((() => {
	Yg(), Z_ = (e) => (t, n) => {
		e && L.update(() => e(t, n), !1, !0);
	}, Q_ = class extends Cg {
		onPointerDown(e) {
			this.session = new eh(e, this.createPanHandlers(), {
				transformPagePoint: this.node.getTransformPagePoint(),
				contextWindow: this.node.current?.ownerDocument.defaultView
			});
		}
		createPanHandlers() {
			let { onPanSessionStart: e, onPanStart: t, onPan: n, onPanEnd: r } = this.node.getProps();
			return {
				onSessionStart: Z_(e),
				onStart: Z_(t),
				onMove: Z_(n),
				onEnd: (e, t) => {
					delete this.session, r && L.postRender(() => r(e, t));
				}
			};
		}
		mount() {
			this.removePointerDownListener = Gm(this.node.current, "pointerdown", (e) => this.onPointerDown(e));
		}
		update() {
			this.session?.updateHandlers(this.createPanHandlers());
		}
		unmount() {
			this.removePointerDownListener(), this.session?.end();
		}
	};
})), e1, t1 = o((() => {
	X_(), $_(), e1 = {
		pan: { Feature: Q_ },
		drag: { Feature: Y_ }
	};
}));
// node_modules/framer-motion/dist/es/gestures/hover.mjs
Yg();
function n1(e, t, n, r, i) {
	let { props: a } = e, o = "while" + n;
	!i && e.animationState && a[o] && e.animationState.setActive(o, r === "Start");
	let s = a["on" + n + r];
	s && L.postRender(() => s(t, Hm(t)));
}
var r1 = class extends Cg {
	mount() {
		let { current: e } = this.node;
		e && (this.unmount = Lh(e, (e, t) => (n1(this.node, t, "Hover", "Start"), (e) => n1(this.node, e, "Hover", "End"))));
	}
	unmount() {}
};
Yg(), I();
var i1 = class extends Cg {
	onFocus() {
		let e = !1;
		try {
			e = this.node.current.matches(":focus-visible");
		} catch {
			e = !0;
		}
		e && this.node.animationState && (this.node.animationState.setActive("whileFocus", !0), this.isActive = !0);
	}
	onBlur() {
		this.isActive && this.node.animationState && (this.node.animationState.setActive("whileFocus", !1), this.isActive = !1);
	}
	mount() {
		this.unmount = Ct(xm(this.node.current, "focus", () => this.onFocus()), xm(this.node.current, "blur", () => this.onBlur()));
	}
	unmount() {}
};
// node_modules/framer-motion/dist/es/gestures/press.mjs
Yg();
function a1(e, t, n, r) {
	e.current instanceof HTMLButtonElement && e.current.disabled || n1(e, t, "Tap", n, r);
}
var o1 = class extends Cg {
	constructor() {
		super(...arguments), this.options = {};
	}
	mount() {
		let { current: e } = this.node;
		e && (this.update(), this.unmount = Zh(e, (e, t) => (a1(this.node, t, "Start"), {
			onComplete: (e, { success: t }) => a1(this.node, e, t ? "" : "Cancel"),
			onRepeat: () => a1(this.node, t, "", !0)
		}), this.options));
	}
	update() {
		let { options: e, node: t } = this, { globalTapTarget: n, propagate: r, tap: i } = t.props;
		for (let t in e) delete e[t];
		Object.assign(e, i, {
			useGlobalTarget: n,
			stopPropagation: r?.tap === !1
		});
	}
	unmount() {}
}, s1 = /* @__PURE__ */ new WeakMap();
function c1({ root: e, ...t }) {
	let n = e || document, r = s1.get(n);
	r || s1.set(n, r = {});
	let i = JSON.stringify(t);
	if (!r[i]) {
		let n = /* @__PURE__ */ new WeakMap();
		r[i] = {
			handlers: n,
			observer: new IntersectionObserver((e) => {
				for (let t = 0; t < e.length; t++) {
					let r = e[t], i = n.get(r.target);
					typeof i == "function" ? i(r) : i?.forEach((e) => e(r));
				}
			}, {
				root: e,
				...t
			})
		};
	}
	return r[i];
}
function l1({ observer: e, handlers: t }, n, r) {
	let i = t.get(n);
	i ? (e.unobserve(n), typeof i == "function" ? t.set(n, /* @__PURE__ */ new Set([i, r])) : i.add(r)) : t.set(n, r), e.observe(n);
}
function u1({ observer: e, handlers: t }, n, r) {
	let i = t.get(n);
	if (i) {
		if (typeof i == "function") {
			if (i !== r) return;
		} else if (!i.delete(r) || i.size) return;
		t.delete(n), e.unobserve(n);
	}
}
function d1(e, t, n) {
	let r = c1(t);
	return l1(r, e, n), () => u1(r, e, n);
}
// node_modules/framer-motion/dist/es/motion/features/viewport/index.mjs
Yg();
var f1 = {
	some: 0,
	all: 1
};
function p1({ viewport: e = {} }, { viewport: t = {} } = {}) {
	return (n) => e[n] !== t[n];
}
// node_modules/framer-motion/dist/es/motion/features/gestures.mjs
var m1 = {
	inView: { Feature: class extends Cg {
		startObserver() {
			this.stopObserver?.();
			let { viewport: e = {} } = this.node.getProps(), { root: t, margin: n, amount: r = "some", once: i } = e;
			if (i && this.hasEnteredView) return;
			let a = {
				root: t ? t.current : void 0,
				rootMargin: n,
				threshold: typeof r == "number" ? r : f1[r]
			}, o = (e) => {
				let { isIntersecting: t } = e;
				if (!this.isInView == !t || (this.isInView = t, i && !t && this.hasEnteredView)) return;
				t && (this.hasEnteredView = !0, i && this.stopObserver?.()), this.node.animationState?.setActive("whileInView", t);
				let { onViewportEnter: n, onViewportLeave: r } = this.node.getProps();
				(t ? n : r)?.(e);
			};
			this.stopObserver = d1(this.node.current, a, o);
		}
		mount() {
			this.startObserver();
		}
		update() {
			if (typeof IntersectionObserver > "u") return;
			let { props: e, prevProps: t } = this.node;
			[
				"amount",
				"margin",
				"root"
			].some(p1(e, t)) && this.startObserver();
		}
		unmount() {
			this.stopObserver?.(), this.hasEnteredView = !1, this.isInView = !1;
		}
	} },
	tap: { Feature: o1 },
	focus: { Feature: i1 },
	hover: { Feature: r1 }
}, h1, g1, _1, v1, y1, b1, x1 = o((() => {
	Qe(), Yg(), h1 = /* @__PURE__ */ u(f(), 1), g1 = !1, _1 = ({ layout: e, layoutDependency: t, layoutAnchor: n }) => ({
		layout: e,
		layoutDependency: t,
		layoutAnchor: n,
		animationType: typeof e == "string" ? e : "both"
	}), v1 = (e, t) => {
		let { snapshot: n } = e, r = e.getStack();
		r?.remove(e);
		let i = r?.lead;
		if (r?.prevLead === e && i.resumeFrom === e && (i.resumeFrom = i.currentAnimation = e.resumingFrom = void 0), e.options.layoutId = t, !t) e.needsShow = !0;
		else return e.root.registerSharedNode(t, e), () => {
			let { resumeFrom: t } = e;
			t?.isPresent !== !1 && e.getStack().members.includes(t) && (t.hide(), e.resumeFrom = void 0, e.snapshot = n);
		};
	}, y1 = ({ projection: e }) => e?.isMeasureOnly ? void 0 : e, b1 = class extends h1.Component {
		componentDidMount() {
			this.attach();
		}
		attach() {
			let { visualElement: e, layoutGroup: t, switchLayoutGroup: n, layoutId: r } = this.props, i = y1(e);
			Tp.hasEverUpdated = !0, i && i !== this.node && (this.node = i, t.group?.add(i), r && n?.register?.(i), g1 && i.root.didUpdate(), i.options.layoutId !== r && v1(i, r)?.(), i.addEventListener("animationComplete", () => this.safeToRemove()), i.setOptions({
				..._1(this.props),
				onExitComplete: () => this.safeToRemove()
			}));
		}
		getSnapshotBeforeUpdate(e) {
			let { layoutDependency: t, layoutId: n, drag: r, isPresent: i } = this.props;
			this.attach();
			let a = this.node;
			return a && (a.isPresent = i, this.takeOver = e.layoutId === n ? void 0 : (a.willUpdate(), v1(a, n)), a.setOptions(_1(this.props)), g1 = !0, r || e.layoutDependency !== t || t === void 0 || e.isPresent !== i ? a.willUpdate() : this.safeToRemove(), e.isPresent !== i && (i ? a.promote() : a.relegate() || L.postRender(() => {
				a.getStack()?.members.length || this.safeToRemove();
			}))), null;
		}
		componentDidUpdate() {
			let e = this.node;
			e && (this.takeOver?.(), e.root.didUpdate(), Od.postRender(() => {
				!e.currentAnimation && e.isLead() && this.safeToRemove();
			}));
		}
		componentWillUnmount() {
			let { layoutGroup: e, switchLayoutGroup: t } = this.props, n = this.node;
			g1 = !0, n && (n.scheduleCheckAfterUnmount(), e.group?.remove(n), t?.deregister?.(n), this.node = void 0);
		}
		safeToRemove() {
			this.props.safeToRemove?.();
		}
		render() {
			return null;
		}
	};
})), S1 = /* @__PURE__ */ c({ dragMeasure: () => C1 }), C1, w1 = o((() => {
	Yg(), X_(), t1(), C1 = /* @__PURE__ */ Object.assign({}, e1, { drag: {
		Feature: Y_,
		ProjectionNode: { create(e, t) {
			!e.projection && (t.drag || t.dragControls) && Lm(e, e.current || void 0);
		} }
	} });
}));
// node_modules/framer-motion/dist/es/motion/utils/is-motion-component.mjs
function T1(e) {
	return typeof e == "object" && !!e && O_ in e;
}
Yg(), r_(), tt(), M_();
var E1 = /* @__PURE__ */ new WeakMap(), D1 = () => ag().layout?.Lifecycle?.prototype, O1 = class extends y.Component {
	componentDidMount() {
		E1.set(this.props.visualElement, this), this.attach(), this.release();
	}
	attach() {
		D1()?.attach.call(this);
	}
	getSnapshotBeforeUpdate(e) {
		return D1()?.getSnapshotBeforeUpdate.call(this, e) || null;
	}
	componentDidUpdate() {
		D1()?.componentDidUpdate.call(this), this.release();
	}
	release() {
		this.node || this.props.isPresent || queueMicrotask(() => this.safeToRemove());
	}
	componentWillUnmount() {
		E1.delete(this.props.visualElement), D1()?.componentWillUnmount.call(this);
	}
	safeToRemove() {
		this.props.safeToRemove?.();
	}
	render() {
		return null;
	}
};
function k1(e) {
	let [t, n] = t_(), r = (0, y.useContext)(et);
	return (0, J.jsx)(O1, {
		...e,
		layoutGroup: r,
		switchLayoutGroup: (0, y.useContext)(j_),
		isPresent: t,
		safeToRemove: n
	});
}
I(), M_();
var A1 = /* @__PURE__ */ new WeakMap(), j1 = /* @__PURE__ */ new Set();
function M1(e, t, n) {
	let { projection: r } = e || {};
	if (!e || r && !r.isMeasureOnly) return;
	M1(e.parent, t, n);
	let { current: i } = e;
	e.current = n ? null : i, t.create(e, e.props, A1.get(e)?.promotion), e.current = i, e.projection !== r && (n ? n.push(e) : N1(e));
}
var N1 = (e) => {
	e.current && e.projection.mount(e.current), E1.get(e)?.attach();
}, P1 = (e, t) => {
	let { visualElement: n } = e.context, { layout: r, drag: i } = Qg(), a = r?.ProjectionNode || i?.ProjectionNode;
	n && A1.set(n, e), a && M1(n, a, t);
}, F1 = (e) => {
	let t = Qg(), n = [];
	for (let e of j1) P1(e, n);
	n.forEach(N1);
	for (let { context: n } of j1) {
		let r = n.visualElement;
		r.current && e.some((e) => t[e]?.isEnabled(r.props)) && r.updateFeatures();
	}
}, I1 = () => {
	let e = { mount: () => (j1.add(e), P1(e), () => j1.delete(e)) };
	return e;
}, L1 = 5e3, R1 = (e, t) => {
	let n = e[t];
	if (n.promise) return n.promise;
	let r = n.whileLoading?.();
	return n.promise = n.load().then((e) => {
		$g(e), n.isLoaded = !0;
	}, (e) => {
		throw n.promise = void 0, n.failedAt = Date.now(), Pt(!1, `${t} failed to load. A page reload may be needed: ${e}`), e;
	}), n.promise.then(() => F1(n.keys), xt).finally(r), n.promise;
};
function z1(e, t, n) {
	let r = nt(I1), i = (0, y.useContext)(o_);
	r.promotion = (0, y.useContext)(j_), t.visualElement || (t.visualElement = r.context?.visualElement), r.context = t, t.project || (t.project = () => P1(r)), rt(r.mount, []);
	let a = Qg();
	for (let t in n) {
		let r = n[t], i = a[r.keys[0]];
		i.Feature || i.ProjectionNode ? r.isLoaded || (r.isLoaded = !0, queueMicrotask(() => F1(r.keys))) : r.promise || r.failedAt > Date.now() - L1 || !r.keys.some((t) => a[t]?.isEnabled(e)) || R1(n, t).catch(xt);
	}
	let o = a.layout?.ProjectionNode || a.drag?.ProjectionNode;
	return i.project ? i.project() : o && M1(i.visualElement, o), P1(r), k1;
}
// node_modules/framer-motion/dist/es/motion/features/layout-fetched.mjs
var B1 = /* @__PURE__ */ c({ layout: () => V1 }), V1, H1 = o((() => {
	Yg(), x1(), V1 = { layout: {
		ProjectionNode: km,
		Lifecycle: b1
	} };
}));
// node_modules/framer-motion/dist/es/render/components/motion-async/loaders.mjs
J_();
var U1 = {
	layout: {
		keys: ["layout"],
		load: () => Promise.resolve().then(() => (H1(), B1)).then((e) => e.layout)
	},
	drag: {
		keys: ["drag", "pan"],
		whileLoading: H_,
		load: () => Promise.resolve().then(() => (w1(), S1)).then((e) => e.dragMeasure)
	}
}, W1 = /*@__PURE__*/ z_(/*@__PURE__*/ Object.assign({
	animation: { Feature: V_ },
	layout: { MeasureLayout: k1 }
}, m1), B_, (e, t) => z1(e, t, U1));
// node_modules/@animate-ui/react/dist/primitives/slot/index.js
function G1(...e) {
	return (t) => {
		e.forEach((e) => {
			e && (typeof e == "function" ? e(t) : e.current = t);
		});
	};
}
function K1(e, t) {
	let n = {
		...e,
		...t
	};
	for (let r in t) {
		let i = t[r], a = e[r];
		/^on[A-Z]/.test(r) && typeof i == "function" && typeof a == "function" && (n[r] = (...e) => {
			a(...e), i(...e);
		});
	}
	return (e.className || t.className) && (n.className = [e.className, t.className].filter(Boolean).join(" ")), (e.style || t.style) && (n.style = {
		...e.style,
		...t.style
	}), n;
}
function q1({ children: e, ref: t, ...n }) {
	let r = y.isValidElement(e) ? e : null, i = r?.type, a = typeof i == "object" && !!i && T1(i), o = y.useMemo(() => i === void 0 ? null : a ? i : W1.create(i), [a, i]);
	if (!r || !o) return null;
	let { ref: s, ...c } = r.props, l = K1(c, n);
	return /* @__PURE__ */ (0, J.jsx)(o, {
		...l,
		ref: G1(s, t)
	});
}
// node_modules/@animate-ui/react/dist/utils/motion/index.js
Mn(), Dn(), ir();
var J1 = {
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
}, Y1 = {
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
}, X1 = {
	menu: {
		duration: .22,
		ease: J1.soft
	},
	overlay: {
		duration: .4,
		ease: J1.soft
	},
	dialogFade: {
		duration: .4,
		ease: J1.soft
	},
	fade: {
		duration: .2,
		ease: J1.out
	},
	color: {
		duration: .2,
		ease: J1.color
	},
	reveal: {
		duration: .3,
		ease: J1.out
	},
	disclosure: {
		duration: .35,
		ease: J1.soft
	},
	panelOut: {
		duration: .15,
		ease: J1.leave
	},
	panelIn: {
		duration: .3,
		ease: J1.enter
	},
	tooltipIn: {
		duration: .34,
		ease: J1.enter
	},
	tooltipOut: {
		duration: .13,
		ease: J1.leave
	},
	panelHeight: {
		duration: .45,
		ease: J1.resize
	},
	check: {
		duration: .3,
		delay: .2,
		ease: J1.draw
	},
	uncheck: {
		duration: .3,
		ease: J1.draw
	},
	fill: {
		duration: .3,
		ease: J1.fill
	},
	popOut: {
		duration: .15,
		ease: J1.out
	},
	swap: {
		duration: .15,
		ease: J1.out
	},
	spin: {
		duration: .3,
		ease: J1.out
	},
	handoffOut: {
		duration: .22,
		ease: J1.soft
	},
	handoffIn: {
		duration: .26,
		ease: J1.arrive
	},
	dismiss: {
		duration: .2,
		ease: J1.away
	},
	shake: {
		duration: .4,
		ease: J1.inOut
	},
	drawerOut: {
		duration: .16,
		ease: J1.in
	},
	drawer: {
		duration: .4,
		ease: J1.drawer
	},
	sheet: {
		duration: .4,
		ease: J1.soft
	},
	collapse: {
		duration: .28,
		ease: J1.inOut
	},
	collapseLabel: {
		duration: .14,
		ease: J1.out
	},
	instant: { duration: 0 }
}, Z1 = {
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
}, Q1 = {
	icon: "blur(2px)",
	tooltip: "blur(6px)",
	disclosure: "blur(2px)",
	surface: "blur(4px)",
	panel: "blur(5px)"
}, $1 = { icon: 90 }, e0 = {
	handoff: 6,
	navigation: 24,
	tabs: 12,
	step: 24,
	tooltip: 40,
	shake: 3
}, t0 = { stack: .03 };
function n0(e = 1) {
	let t = (t) => e === 1 ? t : Object.fromEntries(Object.entries(t).map(([t, n]) => [t, o0(n, e)]));
	return {
		tempo: e,
		ease: J1,
		scale: Z1,
		blur: Q1,
		rotate: $1,
		shift: e0,
		stagger: e === 1 ? t0 : Object.fromEntries(Object.entries(t0).map(([t, n]) => [t, n * e])),
		spring: t(Y1),
		transition: t(X1)
	};
}
var r0 = n0(), i0 = y.createContext(r0), a0 = [
	"duration",
	"visualDuration",
	"delay",
	"repeatDelay",
	"delayChildren"
];
function o0(e, t) {
	if (!e || t === 1 || typeof e != "object") return e;
	let n = {};
	for (let [r, i] of Object.entries(e)) n[r] = typeof i == "number" && a0.includes(r) ? i * t : typeof i == "number" && r === "stiffness" ? i / (t * t) : typeof i == "number" && r === "damping" ? i / t : i && typeof i == "object" && !Array.isArray(i) ? o0(i, t) : i;
	return n;
}
function s0(e) {
	let { tempo: t } = y.use(i0);
	return o0(e, t);
}
y.createContext("draw");
var c0 = {
	linear: "linear",
	easeIn: "cubic-bezier(0.42, 0, 1, 1)",
	easeOut: "cubic-bezier(0, 0, 0.58, 1)",
	easeInOut: "cubic-bezier(0.42, 0, 0.58, 1)",
	circIn: "cubic-bezier(0, 0.65, 0.55, 1)",
	circOut: "cubic-bezier(0.55, 0, 1, 0.45)",
	backIn: "cubic-bezier(0.31, 0.01, 0.66, -0.59)",
	backOut: "cubic-bezier(0.33, 1.53, 0.69, 0.99)"
}, l0 = [
	"stiffness",
	"damping",
	"mass",
	"bounce",
	"visualDuration"
];
function u0(e) {
	return Array.isArray(e) && e.length === 4 && e.every(Number.isFinite) ? `cubic-bezier(${e.join(", ")})` : typeof e == "string" ? c0[e] ?? "ease" : c0.easeInOut;
}
function d0(e) {
	let t = e;
	if (t.type === "spring" || l0.some((e) => e in t)) {
		let { duration: e, ease: n } = jn(typeof t.duration == "number" ? {
			...t,
			duration: t.duration * 1e3
		} : t, 100, rr), r = Math.round(e * 1e3);
		return {
			duration: r,
			easing: En(n, r)
		};
	}
	let n = typeof t.duration == "number" ? t.duration : .3;
	return {
		duration: Math.round(n * 1e3),
		easing: u0(t.ease)
	};
}
var f0 = y.createContext("user");
function p0() {
	let e = y.use(f0), { reducedMotion: t } = y.use(e_);
	return t === "always" ? "always" : e;
}
function m0({ children: e, remount: t }) {
	let n = p0();
	return /* @__PURE__ */ (0, J.jsx)(a_, {
		reducedMotion: n,
		children: t ? /* @__PURE__ */ (0, J.jsx)(h0, { children: e }) : e
	});
}
function h0({ children: e }) {
	let t = v0();
	return /* @__PURE__ */ (0, J.jsx)(y.Fragment, { children: e }, t ? "reduce" : "full");
}
var g0 = "(prefers-reduced-motion: reduce)";
function _0(e) {
	let t = window.matchMedia(g0);
	return t.addEventListener("change", e), () => t.removeEventListener("change", e);
}
function v0() {
	let e = p0(), t = y.useSyncExternalStore(_0, () => window.matchMedia(g0).matches, () => !1);
	return e === "never" ? !1 : e === "always" || t;
}
// node_modules/@animate-ui/react/dist/primitives/buttons/_button.js
var y0 = r0.spring.press, b0 = r0.scale.press;
// node_modules/@animate-ui/react/dist/primitives/buttons/button/index.js
function x0(e) {
	return /* @__PURE__ */ (0, J.jsx)(m0, { children: /* @__PURE__ */ (0, J.jsx)(S0, { ...e }) });
}
function S0({ hoverScale: e = 1, tapScale: t = b0, asChild: n = !1, transition: r, ...i }) {
	let a = v0(), o = s0(y0), s = n ? q1 : W1.button;
	return /* @__PURE__ */ (0, J.jsx)(s, {
		"data-slot": "button",
		initial: a ? void 0 : { transform: "scale(1)" },
		whileTap: a ? void 0 : { transform: `scale(${t})` },
		whileHover: a || e === 1 ? void 0 : { transform: `scale(${e})` },
		transition: r ?? o,
		...i
	});
}
// node_modules/tailwind-merge/dist/bundle-mjs.mjs
var C0 = (e, t) => {
	let n = Array(e.length + t.length);
	for (let t = 0; t < e.length; t++) n[t] = e[t];
	for (let r = 0; r < t.length; r++) n[e.length + r] = t[r];
	return n;
}, w0 = (e, t) => ({
	classGroupId: e,
	validator: t
}), T0 = (e = /* @__PURE__ */ new Map(), t = null, n) => ({
	nextPart: e,
	validators: t,
	classGroupId: n
}), E0 = "-", D0 = [], O0 = "arbitrary..", k0 = (e) => {
	let t = M0(e), { conflictingClassGroups: n, conflictingClassGroupModifiers: r } = e;
	return {
		getClassGroupId: (e) => {
			if (e.startsWith("[") && e.endsWith("]")) return j0(e);
			let n = e.split(E0);
			return A0(n, +(n[0] === "" && n.length > 1), t);
		},
		getConflictingClassGroupIds: (e, t) => {
			if (t) {
				let t = r[e], i = n[e];
				return t ? i ? C0(i, t) : t : i || D0;
			}
			return n[e] || D0;
		}
	};
}, A0 = (e, t, n) => {
	if (e.length - t === 0) return n.classGroupId;
	let r = e[t], i = n.nextPart.get(r);
	if (i) {
		let n = A0(e, t + 1, i);
		if (n) return n;
	}
	let a = n.validators;
	if (a === null) return;
	let o = t === 0 ? e.join(E0) : e.slice(t).join(E0), s = a.length;
	for (let e = 0; e < s; e++) {
		let t = a[e];
		if (t.validator(o)) return t.classGroupId;
	}
}, j0 = (e) => e.slice(1, -1).indexOf(":") === -1 ? void 0 : (() => {
	let t = e.slice(1, -1), n = t.indexOf(":"), r = t.slice(0, n);
	return r ? O0 + r : void 0;
})(), M0 = (e) => {
	let { theme: t, classGroups: n } = e;
	return N0(n, t);
}, N0 = (e, t) => {
	let n = T0();
	for (let r in e) P0(e[r], n, r, t);
	return n;
}, P0 = (e, t, n, r) => {
	let i = e.length;
	for (let a = 0; a < i; a++) F0(e[a], t, n, r);
}, F0 = (e, t, n, r) => {
	typeof e == "string" ? I0(e, t, n) : typeof e == "function" ? L0(e, t, n, r) : R0(e, t, n, r);
}, I0 = (e, t, n) => {
	let r = e === "" ? t : z0(t, e);
	r.classGroupId = n;
}, L0 = (e, t, n, r) => {
	B0(e) ? P0(e(r), t, n, r) : (t.validators === null && (t.validators = []), t.validators.push(w0(n, e)));
}, R0 = (e, t, n, r) => {
	let i = Object.entries(e), a = i.length;
	for (let e = 0; e < a; e++) {
		let [a, o] = i[e];
		P0(o, z0(t, a), n, r);
	}
}, z0 = (e, t) => {
	let n = e, r = t.split(E0), i = r.length;
	for (let e = 0; e < i; e++) {
		let t = r[e], i = n.nextPart.get(t);
		i || (i = T0(), n.nextPart.set(t, i)), n = i;
	}
	return n;
}, B0 = (e) => "isThemeGetter" in e && e.isThemeGetter === !0, V0 = (e) => {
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
}, H0 = "!", U0 = ":", W0 = [], G0 = (e, t, n, r, i) => ({
	modifiers: e,
	hasImportantModifier: t,
	baseClassName: n,
	maybePostfixModifierPosition: r,
	isExternal: i
}), K0 = (e) => {
	let { prefix: t, experimentalParseClassName: n } = e, r = (e) => {
		let t = [], n = 0, r = 0, i = 0, a, o = e.length;
		for (let s = 0; s < o; s++) {
			let c = e[s];
			if (n === 0 && r === 0) {
				if (c === U0) {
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
		s.endsWith(H0) ? (c = s.slice(0, -1), l = !0) : s.startsWith(H0) && (c = s.slice(1), l = !0);
		let u = l && s.startsWith(H0) ? 1 : 0, d = a && a > i ? a - i - u : void 0;
		return G0(t, l, c, d);
	};
	if (t) {
		let e = t + U0, n = r;
		r = (t) => t.startsWith(e) ? n(t.slice(e.length)) : G0(W0, !1, t, void 0, !0);
	}
	if (n) {
		let e = r;
		r = (t) => n({
			className: t,
			parseClassName: e
		});
	}
	return r;
}, q0 = (e) => {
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
}, J0 = (e) => ({
	cache: V0(e.cacheSize),
	parseClassName: K0(e),
	sortModifiers: q0(e),
	postfixLookupClassGroupIds: Y0(e),
	...k0(e)
}), Y0 = (e) => {
	let t = Object.create(null), n = e.postfixLookupClassGroups;
	if (n) for (let e = 0; e < n.length; e++) t[n[e]] = !0;
	return t;
}, X0 = /\s+/, Z0 = (e, t) => {
	let { parseClassName: n, getClassGroupId: r, getConflictingClassGroupIds: i, sortModifiers: a, postfixLookupClassGroupIds: o } = t, s = [], c = e.trim().split(X0), l = "";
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
		let _ = d.length === 0 ? "" : d.length === 1 ? d[0] : a(d).join(":"), v = f ? _ + H0 : _, y = v + g;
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
}, Q0 = (...e) => {
	let t = 0, n, r, i = "";
	for (; t < e.length;) (n = e[t++]) && (r = $0(n)) && (i && (i += " "), i += r);
	return i;
}, $0 = (e) => {
	if (typeof e == "string") return e;
	let t, n = "";
	for (let r = 0; r < e.length; r++) e[r] && (t = $0(e[r])) && (n && (n += " "), n += t);
	return n;
}, ev = (e, ...t) => {
	let n, r, i, a, o = (o) => (n = J0(t.reduce((e, t) => t(e), e())), r = n.cache.get, i = n.cache.set, a = s, s(o)), s = (e) => {
		let t = r(e);
		if (t) return t;
		let a = Z0(e, n);
		return i(e, a), a;
	};
	return a = o, (...e) => a(Q0(...e));
}, tv = [], nv = (e) => {
	let t = (t) => t[e] || tv;
	return t.isThemeGetter = !0, t.themeKey = e, t;
}, rv = /^\[(?:(\w[\w-]*):)?(.+)\]$/i, iv = /^\((?:(\w[\w-]*):)?(.+)\)$/i, av = /^\d+(?:\.\d+)?\/\d+(?:\.\d+)?$/, ov = /^(\d+(\.\d+)?)?(xs|sm|md|lg|xl)$/, sv = /\d+(%|px|r?em|[sdl]?v([hwib]|min|max)|pt|pc|in|cm|mm|Q|cap|ch|ex|r?lh|cq(w|h|i|b|min|max))|\b(calc|min|max|clamp)\(.+\)|^--spacing\(.+\)|^0$/, cv = /^[+-]?(?:\d*\.)?\d+(?:[eE][+-]?\d+)?(?:r?ic|r(?:cap|ch|ex))$/, lv = /^(rgba?|hsla?|hwb|(ok)?(lab|lch)|color-mix|color|light-dark|contrast-color|device-cmyk|--alpha)\(.+\)$/i, uv = /^(?:_*[+-]?(?:\d|\.\d)|[\w-]+\(|_*(?:inherit|initial|revert(?:-layer)?|unset)_*$)/i, dv = /^(inset_)?-?((\d+)?\.?(\d+)[a-z]+|0)_-?((\d+)?\.?(\d+)[a-z]+|0)/, fv = /^(url|image|image-set|cross-fade|element|(repeating-)?(linear|radial|conic)-gradient)\(.+\)$/, pv = (e) => av.test(e), Y = (e) => !!e && !Number.isNaN(Number(e)), mv = (e) => !!e && Number.isInteger(Number(e)), hv = (e) => e.endsWith("%") && Y(e.slice(0, -1)), gv = (e) => ov.test(e), _v = () => !0, vv = (e) => (sv.test(e) || cv.test(e)) && !lv.test(e), yv = (e) => uv.test(e) && !lv.test(e), bv = () => !1, xv = (e) => dv.test(e), Sv = (e) => fv.test(e), Cv = (e) => !X(e) && !Z(e), wv = (e) => e.startsWith("@container") && (e[10] === "/" && e[11] !== void 0 || e[11] === "s" && e[16] !== void 0 && e.startsWith("-size/", 10) || e[11] === "n" && e[18] !== void 0 && e.startsWith("-normal/", 10)), Tv = (e) => Hv(e, Kv, bv), X = (e) => rv.test(e), Ev = (e) => Hv(e, qv, vv), Dv = (e) => Hv(e, Jv, yv), Ov = (e) => Hv(e, Yv, Y), kv = (e) => Hv(e, Zv, _v), Av = (e) => Hv(e, Xv, bv), jv = (e) => Hv(e, Wv, bv), Mv = (e) => Hv(e, Gv, Sv), Nv = (e) => Hv(e, Qv, xv), Z = (e) => iv.test(e), Pv = (e) => Uv(e, qv), Fv = (e) => Uv(e, Jv, !0), Iv = (e) => Uv(e, Xv), Lv = (e) => Uv(e, Wv), Rv = (e) => Uv(e, Kv), zv = (e) => Uv(e, Gv), Bv = (e) => Uv(e, Qv, !0), Vv = (e) => Uv(e, Zv, !0), Hv = (e, t, n) => {
	let r = rv.exec(e);
	return r ? r[1] ? t(r[1]) : n(r[2]) : !1;
}, Uv = (e, t, n = !1) => {
	let r = iv.exec(e);
	return r ? r[1] ? t(r[1]) : n : !1;
}, Wv = (e) => e === "position" || e === "percentage", Gv = (e) => e === "image" || e === "url", Kv = (e) => e === "length" || e === "size" || e === "bg-size", qv = (e) => e === "length", Jv = (e) => e !== "color", Yv = (e) => e === "number", Xv = (e) => e === "family-name", Zv = (e) => e === "number" || e === "weight", Qv = (e) => e === "shadow", $v = /*#__PURE__*/ ev(() => {
	let e = nv("color"), t = nv("font"), n = nv("text"), r = nv("font-weight"), i = nv("tracking"), a = nv("leading"), o = nv("breakpoint"), s = nv("container"), c = nv("spacing"), l = nv("radius"), u = nv("shadow"), d = nv("inset-shadow"), f = nv("text-shadow"), p = nv("drop-shadow"), m = nv("blur"), h = nv("perspective"), g = nv("aspect"), _ = nv("ease"), v = nv("animate"), y = () => [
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
		Z,
		X
	], S = () => [
		"auto",
		"hidden",
		"clip",
		"visible",
		"scroll"
	], C = () => [
		"auto",
		"contain",
		"none"
	], w = () => [
		Z,
		X,
		c
	], T = () => [
		pv,
		"full",
		"auto",
		...w()
	], E = () => [
		mv,
		"none",
		"subgrid",
		Z,
		X
	], D = () => [
		"auto",
		{ span: [
			"full",
			mv,
			Z,
			X
		] },
		mv,
		Z,
		X
	], O = () => [
		mv,
		"auto",
		Z,
		X
	], ee = () => [
		"auto",
		"min",
		"max",
		"fr",
		Y,
		Z,
		X
	], te = () => [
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
	], ne = () => [
		"start",
		"end",
		"center",
		"stretch",
		"center-safe",
		"end-safe"
	], re = () => ["auto", ...w()], ie = () => [
		pv,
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
		...w()
	], ae = () => [
		s,
		pv,
		"screen",
		"full",
		"dvw",
		"lvw",
		"svw",
		"min",
		"max",
		"fit",
		...w()
	], k = () => [
		pv,
		"screen",
		"full",
		"lh",
		"dvh",
		"lvh",
		"svh",
		"min",
		"max",
		"fit",
		...w()
	], A = () => [
		e,
		Z,
		X
	], oe = () => [
		...b(),
		Lv,
		jv,
		{ position: [Z, X] }
	], se = () => ["no-repeat", { repeat: [
		"",
		"x",
		"y",
		"space",
		"round"
	] }], ce = () => [
		"auto",
		"cover",
		"contain",
		Rv,
		Tv,
		{ size: [Z, X] }
	], le = () => [
		hv,
		Pv,
		Ev
	], j = () => [
		"",
		"none",
		"full",
		l,
		Z,
		X
	], ue = () => [
		"",
		Y,
		Pv,
		Ev
	], de = () => [
		"solid",
		"dashed",
		"dotted",
		"double"
	], fe = () => [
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
	], M = () => [
		Y,
		hv,
		Fv,
		Dv
	], pe = () => [
		"",
		"none",
		m,
		Z,
		X
	], me = () => [
		"none",
		Y,
		Z,
		X
	], he = () => [
		"none",
		Y,
		Z,
		X
	], ge = () => [
		Y,
		Z,
		X
	], _e = () => [
		pv,
		"full",
		...w()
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
			blur: [gv],
			breakpoint: [gv],
			color: [_v],
			container: [gv],
			"drop-shadow": [gv],
			ease: [
				"in",
				"out",
				"in-out"
			],
			font: [Cv],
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
			"inset-shadow": [gv],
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
			radius: [gv],
			shadow: [gv],
			spacing: ["px", Y],
			text: [gv],
			"text-shadow": [gv],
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
				pv,
				X,
				Z,
				g
			] }],
			container: ["container"],
			"container-type": [{ "@container": [
				"",
				"normal",
				"size",
				Z,
				X
			] }],
			"container-named": [wv],
			columns: [{ columns: [
				Y,
				"auto",
				X,
				Z,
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
				Z,
				X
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
			overscroll: [{ overscroll: C() }],
			"overscroll-x": [{ "overscroll-x": C() }],
			"overscroll-y": [{ "overscroll-y": C() }],
			position: [
				"static",
				"fixed",
				"absolute",
				"relative",
				"sticky"
			],
			inset: [{ inset: T() }],
			"inset-x": [{ "inset-x": T() }],
			"inset-y": [{ "inset-y": T() }],
			start: [{
				"inset-s": T(),
				start: T()
			}],
			end: [{
				"inset-e": T(),
				end: T()
			}],
			"inset-bs": [{ "inset-bs": T() }],
			"inset-be": [{ "inset-be": T() }],
			top: [{ top: T() }],
			right: [{ right: T() }],
			bottom: [{ bottom: T() }],
			left: [{ left: T() }],
			visibility: [
				"visible",
				"invisible",
				"collapse"
			],
			z: [{ z: [
				mv,
				"auto",
				Z,
				X
			] }],
			basis: [{ basis: [
				pv,
				"full",
				"auto",
				s,
				...w()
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
				Y,
				pv,
				"auto",
				"initial",
				"none",
				Z,
				X
			] }],
			grow: [{ grow: [
				"",
				Y,
				Z,
				X
			] }],
			shrink: [{ shrink: [
				"",
				Y,
				Z,
				X
			] }],
			order: [{ order: [
				mv,
				"first",
				"last",
				"none",
				Z,
				X
			] }],
			"grid-cols": [{ "grid-cols": E() }],
			"col-start-end": [{ col: D() }],
			"col-start": [{ "col-start": O() }],
			"col-end": [{ "col-end": O() }],
			"grid-rows": [{ "grid-rows": E() }],
			"row-start-end": [{ row: D() }],
			"row-start": [{ "row-start": O() }],
			"row-end": [{ "row-end": O() }],
			"grid-flow": [{ "grid-flow": [
				"row",
				"col",
				"dense",
				"row-dense",
				"col-dense"
			] }],
			"auto-cols": [{ "auto-cols": ee() }],
			"auto-rows": [{ "auto-rows": ee() }],
			gap: [{ gap: w() }],
			"gap-x": [{ "gap-x": w() }],
			"gap-y": [{ "gap-y": w() }],
			"justify-content": [{ justify: [...te(), "normal"] }],
			"justify-items": [{ "justify-items": [...ne(), "normal"] }],
			"justify-self": [{ "justify-self": ["auto", ...ne()] }],
			"align-content": [{ content: ["normal", ...te()] }],
			"align-items": [{ items: [...ne(), { baseline: ["", "last"] }] }],
			"align-self": [{ self: [
				"auto",
				...ne(),
				{ baseline: ["", "last"] }
			] }],
			"place-content": [{ "place-content": te() }],
			"place-items": [{ "place-items": [...ne(), "baseline"] }],
			"place-self": [{ "place-self": ["auto", ...ne()] }],
			p: [{ p: w() }],
			px: [{ px: w() }],
			py: [{ py: w() }],
			ps: [{ ps: w() }],
			pe: [{ pe: w() }],
			pbs: [{ pbs: w() }],
			pbe: [{ pbe: w() }],
			pt: [{ pt: w() }],
			pr: [{ pr: w() }],
			pb: [{ pb: w() }],
			pl: [{ pl: w() }],
			m: [{ m: re() }],
			mx: [{ mx: re() }],
			my: [{ my: re() }],
			ms: [{ ms: re() }],
			me: [{ me: re() }],
			mbs: [{ mbs: re() }],
			mbe: [{ mbe: re() }],
			mt: [{ mt: re() }],
			mr: [{ mr: re() }],
			mb: [{ mb: re() }],
			ml: [{ ml: re() }],
			"space-x": [{ "space-x": w() }],
			"space-x-reverse": ["space-x-reverse"],
			"space-y": [{ "space-y": w() }],
			"space-y-reverse": ["space-y-reverse"],
			size: [{ size: ie() }],
			"inline-size": [{ inline: ["auto", ...ae()] }],
			"min-inline-size": [{ "min-inline": ["auto", ...ae()] }],
			"max-inline-size": [{ "max-inline": ["none", ...ae()] }],
			"block-size": [{ block: ["auto", ...k()] }],
			"min-block-size": [{ "min-block": ["auto", ...k()] }],
			"max-block-size": [{ "max-block": ["none", ...k()] }],
			w: [{ w: [
				s,
				"screen",
				...ie()
			] }],
			"min-w": [{ "min-w": [
				s,
				"screen",
				"none",
				...ie()
			] }],
			"max-w": [{ "max-w": [
				s,
				"screen",
				"none",
				"prose",
				{ screen: [o] },
				...ie()
			] }],
			h: [{ h: [
				"screen",
				"lh",
				...ie()
			] }],
			"min-h": [{ "min-h": [
				"screen",
				"lh",
				"none",
				...ie()
			] }],
			"max-h": [{ "max-h": [
				"screen",
				"lh",
				"none",
				...ie()
			] }],
			"font-size": [{ text: [
				"base",
				n,
				Pv,
				Ev
			] }],
			"font-smoothing": ["antialiased", "subpixel-antialiased"],
			"font-style": ["italic", "not-italic"],
			"font-weight": [{ font: [
				r,
				Vv,
				kv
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
				hv,
				Z,
				X
			] }],
			"font-family": [{ font: [
				Iv,
				Av,
				t
			] }],
			"font-features": [{ "font-features": [Z, X] }],
			"fvn-normal": ["normal-nums"],
			"fvn-ordinal": ["ordinal"],
			"fvn-slashed-zero": ["slashed-zero"],
			"fvn-figure": ["lining-nums", "oldstyle-nums"],
			"fvn-spacing": ["proportional-nums", "tabular-nums"],
			"fvn-fraction": ["diagonal-fractions", "stacked-fractions"],
			tracking: [{ tracking: [
				i,
				Z,
				X
			] }],
			"line-clamp": [{ "line-clamp": [
				Y,
				"none",
				Z,
				X
			] }],
			leading: [{ leading: [
				"none",
				a,
				...w()
			] }],
			"list-image": [{ "list-image": [
				"none",
				Z,
				X
			] }],
			"list-style-position": [{ list: ["inside", "outside"] }],
			"list-style-type": [{ list: [
				"disc",
				"decimal",
				"none",
				Z,
				X
			] }],
			"text-alignment": [{ text: [
				"left",
				"center",
				"right",
				"justify",
				"start",
				"end"
			] }],
			"placeholder-color": [{ placeholder: A() }],
			"text-color": [{ text: A() }],
			"text-decoration": [
				"underline",
				"overline",
				"line-through",
				"no-underline"
			],
			"text-decoration-style": [{ decoration: [...de(), "wavy"] }],
			"text-decoration-thickness": [{ decoration: [
				Y,
				"from-font",
				"auto",
				Pv,
				Lv,
				Ev
			] }],
			"text-decoration-color": [{ decoration: A() }],
			"underline-offset": [{ "underline-offset": [
				Y,
				"auto",
				Z,
				X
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
			indent: [{ indent: w() }],
			"tab-size": [{ tab: [
				mv,
				Z,
				X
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
				Z,
				X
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
				Z,
				X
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
			"bg-position": [{ bg: oe() }],
			"bg-repeat": [{ bg: se() }],
			"bg-size": [{ bg: ce() }],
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
						mv,
						Z,
						X
					],
					radial: [
						"",
						Z,
						X
					],
					conic: [
						"",
						mv,
						Z,
						X
					]
				},
				zv,
				Mv
			] }],
			"bg-color": [{ bg: A() }],
			"gradient-from-pos": [{ from: le() }],
			"gradient-via-pos": [{ via: le() }],
			"gradient-to-pos": [{ to: le() }],
			"gradient-from": [{ from: A() }],
			"gradient-via": [{ via: A() }],
			"gradient-to": [{ to: A() }],
			rounded: [{ rounded: j() }],
			"rounded-s": [{ "rounded-s": j() }],
			"rounded-e": [{ "rounded-e": j() }],
			"rounded-t": [{ "rounded-t": j() }],
			"rounded-r": [{ "rounded-r": j() }],
			"rounded-b": [{ "rounded-b": j() }],
			"rounded-l": [{ "rounded-l": j() }],
			"rounded-ss": [{ "rounded-ss": j() }],
			"rounded-se": [{ "rounded-se": j() }],
			"rounded-ee": [{ "rounded-ee": j() }],
			"rounded-es": [{ "rounded-es": j() }],
			"rounded-tl": [{ "rounded-tl": j() }],
			"rounded-tr": [{ "rounded-tr": j() }],
			"rounded-br": [{ "rounded-br": j() }],
			"rounded-bl": [{ "rounded-bl": j() }],
			"border-w": [{ border: ue() }],
			"border-w-x": [{ "border-x": ue() }],
			"border-w-y": [{ "border-y": ue() }],
			"border-w-s": [{ "border-s": ue() }],
			"border-w-e": [{ "border-e": ue() }],
			"border-w-bs": [{ "border-bs": ue() }],
			"border-w-be": [{ "border-be": ue() }],
			"border-w-t": [{ "border-t": ue() }],
			"border-w-r": [{ "border-r": ue() }],
			"border-w-b": [{ "border-b": ue() }],
			"border-w-l": [{ "border-l": ue() }],
			"divide-x": [{ "divide-x": ue() }],
			"divide-x-reverse": ["divide-x-reverse"],
			"divide-y": [{ "divide-y": ue() }],
			"divide-y-reverse": ["divide-y-reverse"],
			"border-style": [{ border: [
				...de(),
				"hidden",
				"none"
			] }],
			"divide-style": [{ divide: [
				...de(),
				"hidden",
				"none"
			] }],
			"border-color": [{ border: A() }],
			"border-color-x": [{ "border-x": A() }],
			"border-color-y": [{ "border-y": A() }],
			"border-color-s": [{ "border-s": A() }],
			"border-color-e": [{ "border-e": A() }],
			"border-color-bs": [{ "border-bs": A() }],
			"border-color-be": [{ "border-be": A() }],
			"border-color-t": [{ "border-t": A() }],
			"border-color-r": [{ "border-r": A() }],
			"border-color-b": [{ "border-b": A() }],
			"border-color-l": [{ "border-l": A() }],
			"divide-color": [{ divide: A() }],
			"outline-style": [{ outline: [
				...de(),
				"none",
				"hidden"
			] }],
			"outline-offset": [{ "outline-offset": [
				Y,
				Z,
				X
			] }],
			"outline-w": [{ outline: [
				"",
				Y,
				Pv,
				Ev
			] }],
			"outline-color": [{ outline: A() }],
			shadow: [{ shadow: [
				"",
				"inner",
				"none",
				u,
				Bv,
				Nv
			] }],
			"shadow-color": [{ shadow: A() }],
			"inset-shadow": [{ "inset-shadow": [
				"none",
				d,
				Bv,
				Nv
			] }],
			"inset-shadow-color": [{ "inset-shadow": A() }],
			"ring-w": [{ ring: ue() }],
			"ring-w-inset": ["ring-inset"],
			"ring-color": [{ ring: A() }],
			"ring-offset-w": [{ "ring-offset": [Y, Ev] }],
			"ring-offset-color": [{ "ring-offset": A() }],
			"inset-ring-w": [{ "inset-ring": ue() }],
			"inset-ring-color": [{ "inset-ring": A() }],
			"text-shadow": [{ "text-shadow": [
				"none",
				f,
				Bv,
				Nv
			] }],
			"text-shadow-color": [{ "text-shadow": A() }],
			opacity: [{ opacity: [
				Y,
				Z,
				X
			] }],
			"mix-blend": [{ "mix-blend": [
				...fe(),
				"plus-darker",
				"plus-lighter"
			] }],
			"bg-blend": [{ "bg-blend": fe() }],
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
				Y,
				Z,
				X
			] }],
			"mask-image-linear-from-pos": [{ "mask-linear-from": M() }],
			"mask-image-linear-to-pos": [{ "mask-linear-to": M() }],
			"mask-image-linear-from-color": [{ "mask-linear-from": A() }],
			"mask-image-linear-to-color": [{ "mask-linear-to": A() }],
			"mask-image-t-from-pos": [{ "mask-t-from": M() }],
			"mask-image-t-to-pos": [{ "mask-t-to": M() }],
			"mask-image-t-from-color": [{ "mask-t-from": A() }],
			"mask-image-t-to-color": [{ "mask-t-to": A() }],
			"mask-image-r-from-pos": [{ "mask-r-from": M() }],
			"mask-image-r-to-pos": [{ "mask-r-to": M() }],
			"mask-image-r-from-color": [{ "mask-r-from": A() }],
			"mask-image-r-to-color": [{ "mask-r-to": A() }],
			"mask-image-b-from-pos": [{ "mask-b-from": M() }],
			"mask-image-b-to-pos": [{ "mask-b-to": M() }],
			"mask-image-b-from-color": [{ "mask-b-from": A() }],
			"mask-image-b-to-color": [{ "mask-b-to": A() }],
			"mask-image-l-from-pos": [{ "mask-l-from": M() }],
			"mask-image-l-to-pos": [{ "mask-l-to": M() }],
			"mask-image-l-from-color": [{ "mask-l-from": A() }],
			"mask-image-l-to-color": [{ "mask-l-to": A() }],
			"mask-image-x-from-pos": [{ "mask-x-from": M() }],
			"mask-image-x-to-pos": [{ "mask-x-to": M() }],
			"mask-image-x-from-color": [{ "mask-x-from": A() }],
			"mask-image-x-to-color": [{ "mask-x-to": A() }],
			"mask-image-y-from-pos": [{ "mask-y-from": M() }],
			"mask-image-y-to-pos": [{ "mask-y-to": M() }],
			"mask-image-y-from-color": [{ "mask-y-from": A() }],
			"mask-image-y-to-color": [{ "mask-y-to": A() }],
			"mask-image-radial": [{ "mask-radial": [Z, X] }],
			"mask-image-radial-from-pos": [{ "mask-radial-from": M() }],
			"mask-image-radial-to-pos": [{ "mask-radial-to": M() }],
			"mask-image-radial-from-color": [{ "mask-radial-from": A() }],
			"mask-image-radial-to-color": [{ "mask-radial-to": A() }],
			"mask-image-radial-shape": [{ mask: ["circle", "ellipse"] }],
			"mask-image-radial-size": [{ "mask-radial": [{
				closest: ["side", "corner"],
				farthest: ["side", "corner"]
			}] }],
			"mask-image-radial-pos": [{ "mask-radial-at": x() }],
			"mask-image-conic-pos": [{ "mask-conic": [
				Y,
				Z,
				X
			] }],
			"mask-image-conic-from-pos": [{ "mask-conic-from": M() }],
			"mask-image-conic-to-pos": [{ "mask-conic-to": M() }],
			"mask-image-conic-from-color": [{ "mask-conic-from": A() }],
			"mask-image-conic-to-color": [{ "mask-conic-to": A() }],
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
			"mask-position": [{ mask: oe() }],
			"mask-repeat": [{ mask: se() }],
			"mask-size": [{ mask: ce() }],
			"mask-type": [{ "mask-type": ["alpha", "luminance"] }],
			"mask-image": [{ mask: [
				"none",
				Z,
				X
			] }],
			filter: [{ filter: [
				"",
				"none",
				Z,
				X
			] }],
			blur: [{ blur: pe() }],
			brightness: [{ brightness: [
				Y,
				Z,
				X
			] }],
			contrast: [{ contrast: [
				Y,
				Z,
				X
			] }],
			"drop-shadow": [{ "drop-shadow": [
				"",
				"none",
				p,
				Bv,
				Nv
			] }],
			"drop-shadow-color": [{ "drop-shadow": A() }],
			grayscale: [{ grayscale: [
				"",
				Y,
				Z,
				X
			] }],
			"hue-rotate": [{ "hue-rotate": [
				Y,
				Z,
				X
			] }],
			invert: [{ invert: [
				"",
				Y,
				Z,
				X
			] }],
			saturate: [{ saturate: [
				Y,
				Z,
				X
			] }],
			sepia: [{ sepia: [
				"",
				Y,
				Z,
				X
			] }],
			"backdrop-filter": [{ "backdrop-filter": [
				"",
				"none",
				Z,
				X
			] }],
			"backdrop-blur": [{ "backdrop-blur": pe() }],
			"backdrop-brightness": [{ "backdrop-brightness": [
				Y,
				Z,
				X
			] }],
			"backdrop-contrast": [{ "backdrop-contrast": [
				Y,
				Z,
				X
			] }],
			"backdrop-grayscale": [{ "backdrop-grayscale": [
				"",
				Y,
				Z,
				X
			] }],
			"backdrop-hue-rotate": [{ "backdrop-hue-rotate": [
				Y,
				Z,
				X
			] }],
			"backdrop-invert": [{ "backdrop-invert": [
				"",
				Y,
				Z,
				X
			] }],
			"backdrop-opacity": [{ "backdrop-opacity": [
				Y,
				Z,
				X
			] }],
			"backdrop-saturate": [{ "backdrop-saturate": [
				Y,
				Z,
				X
			] }],
			"backdrop-sepia": [{ "backdrop-sepia": [
				"",
				Y,
				Z,
				X
			] }],
			"border-collapse": [{ border: ["collapse", "separate"] }],
			"border-spacing": [{ "border-spacing": w() }],
			"border-spacing-x": [{ "border-spacing-x": w() }],
			"border-spacing-y": [{ "border-spacing-y": w() }],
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
				Z,
				X
			] }],
			"transition-behavior": [{ transition: ["normal", "discrete"] }],
			duration: [{ duration: [
				Y,
				"initial",
				Z,
				X
			] }],
			ease: [{ ease: [
				"linear",
				"initial",
				_,
				Z,
				X
			] }],
			delay: [{ delay: [
				Y,
				Z,
				X
			] }],
			animate: [{ animate: [
				"none",
				v,
				Z,
				X
			] }],
			backface: [{ backface: ["hidden", "visible"] }],
			perspective: [{ perspective: [
				h,
				Z,
				X
			] }],
			"perspective-origin": [{ "perspective-origin": x() }],
			rotate: [{ rotate: me() }],
			"rotate-x": [{ "rotate-x": me() }],
			"rotate-y": [{ "rotate-y": me() }],
			"rotate-z": [{ "rotate-z": me() }],
			scale: [{ scale: he() }],
			"scale-x": [{ "scale-x": he() }],
			"scale-y": [{ "scale-y": he() }],
			"scale-z": [{ "scale-z": he() }],
			"scale-3d": ["scale-3d"],
			skew: [{ skew: ge() }],
			"skew-x": [{ "skew-x": ge() }],
			"skew-y": [{ "skew-y": ge() }],
			transform: [{ transform: [
				Z,
				X,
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
			translate: [{ translate: _e() }],
			"translate-x": [{ "translate-x": _e() }],
			"translate-y": [{ "translate-y": _e() }],
			"translate-z": [{ "translate-z": _e() }],
			"translate-none": ["translate-none"],
			"translate-3d": ["translate-3d"],
			zoom: [{ zoom: [
				mv,
				Z,
				X
			] }],
			accent: [{ accent: A() }],
			appearance: [{ appearance: ["none", "auto"] }],
			"caret-color": [{ caret: A() }],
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
				Z,
				X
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
			"scrollbar-thumb-color": [{ "scrollbar-thumb": A() }],
			"scrollbar-track-color": [{ "scrollbar-track": A() }],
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
			"scroll-m": [{ "scroll-m": w() }],
			"scroll-mx": [{ "scroll-mx": w() }],
			"scroll-my": [{ "scroll-my": w() }],
			"scroll-ms": [{ "scroll-ms": w() }],
			"scroll-me": [{ "scroll-me": w() }],
			"scroll-mbs": [{ "scroll-mbs": w() }],
			"scroll-mbe": [{ "scroll-mbe": w() }],
			"scroll-mt": [{ "scroll-mt": w() }],
			"scroll-mr": [{ "scroll-mr": w() }],
			"scroll-mb": [{ "scroll-mb": w() }],
			"scroll-ml": [{ "scroll-ml": w() }],
			"scroll-p": [{ "scroll-p": w() }],
			"scroll-px": [{ "scroll-px": w() }],
			"scroll-py": [{ "scroll-py": w() }],
			"scroll-ps": [{ "scroll-ps": w() }],
			"scroll-pe": [{ "scroll-pe": w() }],
			"scroll-pbs": [{ "scroll-pbs": w() }],
			"scroll-pbe": [{ "scroll-pbe": w() }],
			"scroll-pt": [{ "scroll-pt": w() }],
			"scroll-pr": [{ "scroll-pr": w() }],
			"scroll-pb": [{ "scroll-pb": w() }],
			"scroll-pl": [{ "scroll-pl": w() }],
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
				Z,
				X
			] }],
			fill: [{ fill: ["none", ...A()] }],
			"stroke-w": [{ stroke: [
				Y,
				Pv,
				Ev,
				Ov
			] }],
			stroke: [{ stroke: ["none", ...A()] }],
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
function ey(...e) {
	return $v(qe(e));
}
// src/components/ui/button.jsx
var ty = Xe("inline-flex cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50", {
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
}), ny = b.forwardRef(({ className: e, variant: t, size: n, asChild: r = !1, ...i }, a) => {
	let o = ey(ty({
		variant: t,
		size: n,
		className: e
	}));
	return r ? /* @__PURE__ */ (0, J.jsx)(Ie, {
		ref: a,
		className: o || void 0,
		...i
	}) : /* @__PURE__ */ (0, J.jsx)(x0, {
		ref: a,
		"data-slot": "button",
		className: o || void 0,
		...i
	});
});
ny.displayName = "Button";
// src/components/ui/input.jsx
var ry = b.forwardRef(({ className: e, type: t, ...n }, r) => {
	let i = ey("flex h-10 w-full min-w-0 rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground shadow-xs transition-colors placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50 file:border-0 file:bg-transparent file:text-sm file:font-medium", e);
	return /* @__PURE__ */ (0, J.jsx)("input", {
		ref: r,
		type: t,
		className: i || void 0,
		...n
	});
});
ry.displayName = "Input";
// src/components/ui/label.jsx
var iy = b.forwardRef(({ className: e, ...t }, n) => /* @__PURE__ */ (0, J.jsx)("label", {
	ref: n,
	className: ey("block text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70", e),
	...t
}));
iy.displayName = "Label";
// src/components/ui/badge.jsx
var ay = Xe("inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors", {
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
function oy({ className: e, variant: t, ...n }) {
	return /* @__PURE__ */ (0, J.jsx)("span", {
		className: ey(ay({ variant: t }), e),
		...n
	});
}
// node_modules/@animate-ui/react/dist/utils/strict-context/index.js
function sy(e) {
	let t = y.createContext(void 0);
	return [({ value: e, children: n }) => /* @__PURE__ */ (0, J.jsx)(t.Provider, {
		value: e,
		children: n
	}), () => {
		let n = y.useContext(t);
		if (n === void 0) throw Error(`useContext must be used within ${e ?? "a Provider"}`);
		return n;
	}];
}
// node_modules/@animate-ui/react/dist/internal/momentum.js
Mn(), Dn(), ir();
var cy = {
	duration: 0,
	easing: "linear",
	at: () => 1,
	speed: () => 0,
	initial: 0
}, ly = .002, uy = [
	"stiffness",
	"damping",
	"mass",
	"bounce",
	"visualDuration"
], dy = (e) => e.type === "spring" || uy.some((t) => t in e);
function fy(e, t) {
	let n = e;
	if (!dy(n)) return null;
	let { ease: r, duration: i } = jn({
		...n,
		...typeof n.duration == "number" ? { duration: n.duration * 1e3 } : null,
		velocity: t * 1e5
	}, 100, rr), a = Math.round(i * 1e3), o = 1, s = 0;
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
function py(e, t = 0) {
	let n = fy(e, t);
	if (!n) {
		let { duration: t, easing: n } = d0(e);
		return {
			duration: t,
			easing: n,
			at: (e) => e >= t ? 1 : Math.max(0, e / t),
			speed: () => 0,
			initial: 0
		};
	}
	let { ease: r, duration: i } = n;
	if (i === 0) return cy;
	let a = .5;
	return {
		duration: i,
		easing: En(r, i),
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
function my(e, t) {
	let n = e.curve.speed(t);
	return e.offset.map((e) => -e * n);
}
function hy(e, t, n) {
	let r = 0, i = 0;
	t.forEach((e, t) => {
		r += e * e, i += e * (n[t] ?? 0);
	});
	let a = r < .25 ? 0 : -i / r, o = fy(e, 0);
	if (!o || a <= 0) return 0;
	let s = (t) => {
		let n = fy(e, a * t);
		return n.trough >= -.002 && n.peak <= Math.max(o.peak, 1) + ly;
	};
	if (s(1)) return a;
	let c = 0, l = 1;
	for (let e = 0; e < 8; e++) {
		let e = (c + l) / 2;
		s(e) ? c = e : l = e;
	}
	return a * c;
}
function gy(e, t, n) {
	return py(e, hy(e, t, n));
}
// node_modules/@animate-ui/react/dist/internal/sliding-indicator.js
var _y = /^data-(slot|testid|animate-ui-.*|hovered|pressed|focused|focus-visible|highlighted|rac|react-aria-.*|key|radix-.*|composite-.*)$/, vy = (e) => !e || e === "none";
function yy(e) {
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
function by(e, t) {
	let { width: n, height: r } = yy(e);
	return {
		x: n && Math.abs(t.width - n) > .01 ? t.width / n : 1,
		y: r && Math.abs(t.height - r) > .01 ? t.height / r : 1
	};
}
function xy(e, t) {
	return e.endsWith("%") ? parseFloat(e) / 100 * t : e.endsWith("px") || /^-?[\d.]+$/.test(e) ? parseFloat(e) : null;
}
function Sy(e, t) {
	let n = getComputedStyle(e);
	if (vy(n.translate) && vy(n.scale) && vy(n.transform) || !vy(n.rotate)) return t;
	let [r, i, a, o] = [
		1,
		1,
		0,
		0
	];
	if (!vy(n.transform)) {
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
	let s = vy(n.scale) ? [] : n.scale.split(/\s+/).map(Number), c = s[0] ?? 1, l = s[1] ?? c, [u, d] = [c * r, l * i];
	if (!u || !d || ![u, d].every(Number.isFinite)) return t;
	let f = t.width / u, p = t.height / d, [m = "0px", h = "0px"] = vy(n.translate) ? [] : n.translate.split(/\s+(?![^(]*\))/), g = xy(m, f), _ = xy(h, p), [v = "0px", y = "0px"] = n.transformOrigin.split(/\s+/), b = xy(v, f), x = xy(y, p);
	return g === null || _ === null || b === null || x === null ? t : {
		x: t.x - b - g - c * (a - r * b),
		y: t.y - x - _ - l * (o - i * x),
		width: f,
		height: p
	};
}
function Cy(e, t, n = !1) {
	let r = e.getBoundingClientRect(), i = t.getBoundingClientRect(), a = by(e, r), o = {
		x: (i.left - r.left) / a.x - e.clientLeft + e.scrollLeft,
		y: (i.top - r.top) / a.y - e.clientTop + e.scrollTop,
		width: i.width / a.x,
		height: i.height / a.y
	};
	return n ? Sy(t, o) : o;
}
function wy(e) {
	let t = e.getBoundingClientRect(), { width: n, height: r } = yy(e);
	return Math.abs(t.width - n) > .01 || Math.abs(t.height - r) > .01;
}
var Ty = (e, t) => Math.abs(e.x - t.x) < .01 && Math.abs(e.y - t.y) < .01 && Math.abs(e.width - t.width) < .01 && Math.abs(e.height - t.height) < .01;
function Ey(e, t, { copy: n, boxOf: r, config: i }) {
	let a = i.findActive(e);
	if (!a) return null;
	let o = Cy(e, r?.(a, e) ?? a, i.untransformed), s = {};
	if (n) for (let { name: e, value: t } of a.attributes) e.startsWith("data-") && !_y.test(e) && (s[e] = t);
	let c = n ? a.getAttribute("class") ?? "" : "";
	return t && t.item === a && Ty(t, o) && t.className === c && JSON.stringify(t.attributes) === JSON.stringify(s) ? t : {
		version: t && t.item !== a ? t.version + 1 : t?.version ?? 0,
		item: a,
		...o,
		className: c,
		attributes: s
	};
}
var Dy = (e, t) => e instanceof Element && e.closest(`[data-slot="${t}"]`) !== null, Oy = (e) => e !== void 0 && e.playState !== "finished" && e.playState !== "idle", ky = (e) => Number(e?.currentTime) || 0;
function Ay(e) {
	return e.startTime = performance.now(), e;
}
function jy({ animations: e, run: t, to: n }) {
	let r = 1 - t.curve.at(ky(e[0])), [i = 0, a = 0, o = 0, s = 0] = t.offset;
	return {
		x: n.x + i * r,
		y: n.y + a * r,
		width: n.width + o * r,
		height: n.height + s * r
	};
}
function My(e) {
	let t = requestAnimationFrame(e);
	return () => cancelAnimationFrame(t);
}
var Ny = "data-animate-ui-sliding", Py = "data-animate-ui-leaving", Fy = (e, t, n = "none") => ({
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
function Iy(e) {
	for (let [t, n] of e.copies) n.cancel(), t.remove();
	e.copies.clear(), e.fadeIn?.cancel(), e.fadeIn = null;
}
var Ly = r0.spring.selection;
function Ry(e, t, { enabled: n = !0, transition: r, surface: i, boxOf: a } = {}) {
	let [o, s] = y.useState(null), c = !i, l = i?.slot ?? t.slot, u = y.useRef(a), d = y.useRef(t);
	y.useLayoutEffect(() => {
		u.current = a, d.current = t;
	}), y.useLayoutEffect(() => {
		if (!e || !n) return;
		getComputedStyle(e).position === "static" && (e.style.position = "relative"), e.style.isolation = "isolate";
		let t = 0, r = 0, i = () => {
			s((t) => Ey(e, t, {
				copy: c,
				boxOf: u.current,
				config: d.current
			})), wy(e) ? t || ++r > 90 || (t = requestAnimationFrame(() => {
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
			e.every((e) => Dy(e.target, l)) || (o(), i());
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
	let f = e && n ? o : null, p = s0(r ?? Ly), m = d0(s0(r0.transition.fade)), h = d0(s0(r0.transition.color)), g = v0(), _ = y.useRef({
		slideTransition: p,
		fade: m,
		reduce: g,
		copy: c,
		slot: l,
		surface: i
	});
	y.useLayoutEffect(() => {
		_.current = {
			slideTransition: p,
			fade: m,
			reduce: g,
			copy: c,
			slot: l,
			surface: i
		};
	});
	let v = y.useRef(null), b = y.useRef(null), x = y.useRef({
		copies: /* @__PURE__ */ new Map(),
		fadeIn: null
	}), S = y.useRef(null), C = y.useRef(!1);
	y.useLayoutEffect(() => My(() => C.current = !0), []), y.useLayoutEffect(() => {
		let e = v.current, t = b.current, n = () => {
			t?.animations.forEach((e) => e.cancel()), b.current = null, e?.removeAttribute(Ny);
		};
		if (!e || !f) {
			n(), Iy(x.current), S.current = null;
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
		let a = t !== null && Oy(t.animations[0]);
		if (!i || !C.current || f.version === i.version && !a) {
			n();
			return;
		}
		let o = a ? jy(t) : i.box, s = a ? my(t.run, ky(t.animations[0])) : [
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
		let { slideTransition: u, fade: p, reduce: m, copy: h, slot: g, surface: y } = _.current;
		if (m && d.current.reducedMotion === "fade") {
			let t = x.current;
			if (p.duration <= 0) {
				Iy(t);
				return;
			}
			let n = Oy(t.fadeIn ?? void 0) ? Number(getComputedStyle(e).opacity) : 1;
			t.fadeIn?.cancel();
			let r = document.createElement("span");
			r.setAttribute("aria-hidden", "true");
			for (let [e, t] of Object.entries(i.attributes)) r.setAttribute(e, t);
			r.setAttribute("data-slot", g), r.setAttribute(Py, ""), h ? r.className = i.className : y?.className && (r.className = y.className), Object.assign(r.style, y?.style), r.style.cssText += `;position:absolute;left:${o.x}px;top:${o.y}px;right:auto;bottom:auto;width:${o.width}px;height:${o.height}px;margin:0;box-sizing:border-box;z-index:${d.current.zIndex ?? -1};pointer-events:none;transition:none`, e.before(r);
			let a = Ay(r.animate([{ opacity: n }, { opacity: 0 }], {
				duration: p.duration * n,
				easing: p.easing,
				fill: "both"
			}));
			t.copies.set(r, a), a.onfinish = () => {
				r.remove(), t.copies.delete(r);
			}, t.fadeIn = Ay(e.animate([{ opacity: 0 }, { opacity: 1 }], {
				duration: p.duration,
				easing: p.easing,
				fill: "backwards"
			}));
			return;
		}
		let w = m ? cy : gy(u, l, s);
		if (w.duration <= 0) return;
		let T = {
			duration: w.duration,
			easing: w.easing,
			fill: "backwards"
		}, E = getComputedStyle(e).translate, [D = 0, O = 0] = vy(E) ? [] : E.split(/\s+/).map((e) => e.endsWith("px") ? parseFloat(e) : NaN), ee = Number.isFinite(D) && Number.isFinite(O), te = [e.animate(ee ? [{ translate: `${l[0] + D}px ${l[1] + O}px` }, { translate: `${D}px ${O}px` }] : [{ translate: `${l[0]}px ${l[1]}px` }, { translate: "0px 0px" }], {
			...T,
			composite: ee ? "replace" : "add"
		})];
		(Math.abs(l[2]) >= .5 || Math.abs(l[3]) >= .5) && te.push(e.animate([{
			width: `${o.width}px`,
			height: `${o.height}px`
		}, {
			width: `${r.width}px`,
			height: `${r.height}px`
		}], T));
		for (let e of te) e.startTime = c;
		let ne = {
			animations: te,
			run: {
				offset: l,
				curve: w
			},
			to: r
		};
		b.current = ne, e.setAttribute(Ny, ""), te[0].finished.then(() => {
			b.current === ne && e.removeAttribute(Ny);
		}, () => {});
	}, [f]), y.useEffect(() => () => {
		b.current?.animations.forEach((e) => e.cancel()), Iy(x.current);
	}, []);
	let w = !!(f && c), [T, E] = y.useState(!1), [D, O] = y.useState(w);
	return w !== D && (O(w), w || E(!1)), y.useLayoutEffect(() => {
		if (w && !T) return My(() => E(!0));
	}, [w, T]), {
		indicator: f ? /* @__PURE__ */ (0, J.jsxs)(J.Fragment, { children: [c && /* @__PURE__ */ (0, J.jsx)("style", {
			href: t.style.href,
			precedence: "animate-ui",
			children: t.style.css
		}), /* @__PURE__ */ (0, J.jsx)("span", {
			ref: v,
			"aria-hidden": !0,
			...f.attributes,
			"data-slot": l,
			className: c ? f.className : i?.className,
			style: {
				...i?.style,
				...Fy(f, t.zIndex ?? -1, t.fadeBackground ? `background-color ${h.duration}ms ${h.easing}` : "none")
			}
		})] }) : null,
		ready: w,
		settling: w && !T
	};
}
// node_modules/@animate-ui/react/dist/internal/tabs.js
var zy = /* @__PURE__ */ u(g(), 1), By = "data-animate-ui-tab", Vy = "data-animate-ui-indicator", Hy = "data-animate-ui-indicator-settling", Uy = "--animate-ui-tab-color-duration", Wy = "--animate-ui-tab-color-easing", Gy = [
	`[${Vy}] [${By}][aria-selected="true"]{background-color:transparent;background-image:none}`,
	`[${Vy}] [${By}][aria-selected="true"]:not(:focus-visible){border-color:transparent;box-shadow:none}`,
	`[${Vy}] [${By}][aria-selected="true"]::after{opacity:0}`,
	`[${Vy}] [${By}]{transition-property:color,background-color,border-color,outline-color,text-decoration-color,fill,stroke;transition-duration:var(${Uy},.2s);transition-timing-function:var(${Wy},ease)}`,
	`[${Hy}] [${By}][aria-selected="true"]{transition:none}`
].join("");
function Ky(e) {
	for (let t of e.querySelectorAll(`[${By}]`)) if (t.getAttribute("aria-selected") === "true" && t.closest("[role=\"tablist\"]") === e) return t;
	return null;
}
var qy = {
	findActive: Ky,
	items: `[${By}]`,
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
		css: Gy
	},
	slot: "tabs-indicator"
};
function Jy(e, t = {}) {
	let { enabled: n = !0, surface: r } = t, i = !r, { indicator: a, ready: o, settling: s } = Ry(e, qy, t), c = d0(s0(r0.transition.color));
	return y.useLayoutEffect(() => {
		e && n && i && (e.style.setProperty(Uy, `${c.duration}ms`), e.style.setProperty(Wy, c.easing));
	}, [
		e,
		n,
		i,
		c.duration,
		c.easing
	]), {
		indicator: a,
		listProps: {
			[Vy]: o ? "" : void 0,
			[Hy]: s ? "" : void 0
		}
	};
}
var Yy = "--animate-ui-tab-leaving", Xy = /* @__PURE__ */ new WeakMap();
function Zy(e) {
	let t = Xy.get(e);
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
		My(() => n.painted = !0), Xy.set(e, n), t = n;
	}
	return t;
}
function Qy(e, t) {
	if (e.current === t) {
		e.current = null;
		for (let t of [...e.waiting]) t();
	}
}
var $y = /^transparent$|[,/]\s*0(?:\.0*)?\s*\)$/, e2 = [
	"Top",
	"Right",
	"Bottom",
	"Left"
];
function t2(e) {
	return e2.some((t) => parseFloat(e[`border${t}Width`]) > 0 && e[`border${t}Style`] !== "none" && !$y.test(e[`border${t}Color`])) || !$y.test(e.backgroundColor) || e.backgroundImage !== "none" || e.boxShadow !== "none";
}
var n2 = (e) => Array.from(e.childNodes).some((e) => e.nodeType === Node.TEXT_NODE && e.textContent?.trim());
function r2(e) {
	let t = e;
	for (;;) {
		if (!(t instanceof HTMLElement)) return null;
		if (t2(getComputedStyle(t))) return n2(t) ? null : t;
		let [e] = t.children;
		if (t.children.length !== 1 || !e || n2(t)) return null;
		t = e;
	}
}
var i2 = [
	...e2.flatMap((e) => [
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
function a2(e) {
	let t = getComputedStyle(e);
	return i2.map((e) => t.getPropertyValue(e)).join("|");
}
var o2 = /* @__PURE__ */ new WeakMap();
function s2(e) {
	let t = o2.get(e);
	return t || (t = {
		fades: /* @__PURE__ */ new Map(),
		targets: [],
		frame: null,
		leaving: !1
	}, o2.set(e, t)), t;
}
function c2(e) {
	let t = o2.get(e);
	if (t) {
		for (let e of t.fades.values()) e.cancel();
		t.hold?.cancel(), t.height?.cancel(), t.follow?.disconnect(), o2.delete(e);
	}
}
function l2(e, t, n) {
	if (!t?.isConnected || !n?.isConnected || t === n) return null;
	let r = t.compareDocumentPosition(n) & Node.DOCUMENT_POSITION_FOLLOWING ? 1 : -1, i = null;
	for (let t = e; t && !i;) [i, t] = [t.querySelector("[role=\"tablist\"]"), t.parentElement];
	return i?.getAttribute("aria-orientation") === "vertical" || i?.getAttribute("data-orientation") === "vertical" ? [0, r] : [getComputedStyle(i ?? e).direction === "rtl" ? -r : r, 0];
}
function u2(e, t, n) {
	let r = getComputedStyle(e), i = { opacity: r.opacity };
	return t && (i.filter = r.filter === "none" ? "blur(0px)" : r.filter), n && (i.translate = r.translate === "none" ? "0px 0px" : r.translate), i;
}
function d2(e, t) {
	let n = { opacity: 0 };
	if (e && (n.filter = r0.blur.panel), t) {
		let [e, r] = t.map((e) => e * r0.shift.tabs);
		n.translate = `${e}px ${r}px`;
	}
	return n;
}
var f2 = ["absolute", "fixed"];
function p2(e) {
	if (getComputedStyle(e).position !== "static") return !1;
	let t = [e];
	for (; t.length;) {
		let e = t.pop();
		for (let t of ["::before", "::after"]) if (f2.includes(getComputedStyle(e, t).position)) return !0;
		for (let n of e.children) {
			let e = getComputedStyle(n).position;
			if (f2.includes(e)) return !0;
			e === "static" && t.push(n);
		}
	}
	return !1;
}
function m2(e, t) {
	let n = p2(e);
	return {
		blur: t.blur && !n,
		move: t.shift && !n
	};
}
var h2 = (e, t) => t ? Array.from(t.children) : [e];
function g2(e, t, n, r, i, a) {
	let o = s2(e), s = t.map(r);
	t.forEach((e, t) => {
		o.fades.get(e)?.cancel(), o.fades.set(e, Ay(e.animate(s[t], i)));
	}), o.targets = t, o.frame = n, o.leaving = a;
}
function _2(e, t, n, r, i) {
	let a = s2(e);
	a.hold?.cancel(), a.hold = void 0, g2(e, t, n, (e) => {
		let { blur: t, move: n } = m2(e, r);
		return [{
			...i ? d2(t, n ? i.way : null) : u2(e, t, n),
			offset: 0
		}];
	}, {
		duration: r.in.duration,
		easing: r.in.easing,
		fill: "backwards"
	}, !1);
}
function v2(e, t, n, r, i) {
	g2(e, t, n, (e) => {
		let { blur: t, move: n } = m2(e, r), a = n && i ? [-i[0], -i[1]] : null;
		return [u2(e, t, n), d2(t, a)];
	}, {
		duration: r.out.duration,
		easing: r.out.easing,
		fill: "both"
	}, !0);
}
var y2 = (e, t) => Math.max(e, t, 0) + Math.min(e, t, 0);
function b2(e) {
	let t = getComputedStyle(e), n = parseFloat(t.marginBottom) || 0;
	if (parseFloat(t.paddingBottom) > 0 || parseFloat(t.borderBottomWidth) > 0) return n;
	let r = e.getAttribute("style"), i = e.getBoundingClientRect().height;
	e.style.setProperty("transition", "none", "important"), e.style.setProperty("padding-bottom", "1px", "important");
	let a = e.getBoundingClientRect().height;
	e.style.setProperty("padding-bottom", "2px", "important");
	let o = e.getBoundingClientRect().height;
	return e.style.removeProperty("padding-bottom"), getComputedStyle(e).paddingBottom, r === null ? e.removeAttribute("style") : e.setAttribute("style", r), Math.abs(o - a - 1) > .25 ? n : y2(n, a - 1 - i);
}
function x2(e) {
	let t = e.getBoundingClientRect().height, n = yy(e).height;
	return Math.abs(t - n) < .01 ? t : n;
}
var S2 = (e) => ({
	height: x2(e),
	margin: b2(e)
});
function C2(e, t, n, r, i) {
	let a = s2(e);
	a.height?.cancel(), a.height = void 0, a.follow?.disconnect(), a.follow = void 0;
	let o = S2(t);
	if (!(o.height > 0)) return;
	let s = r.delay ?? 0, c = getComputedStyle(t), l = parseFloat(c.marginBottom) || 0, u = c.boxSizing === "border-box" ? 0 : parseFloat(c.paddingTop) + parseFloat(c.paddingBottom) + parseFloat(c.borderTopWidth) + parseFloat(c.borderBottomWidth), d = c.overflowY === "visible" ? { overflowY: ["clip", "clip"] } : {}, f = (e, n, r) => {
		let i = [`${e.height - u}px`, `${n.height - u}px`], o = Math.abs(e.margin - l) > .5 || Math.abs(n.margin - l) > .5 ? { marginBottom: [`${e.margin}px`, `${n.margin}px`] } : {}, s = Ay(t.animate({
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
			let i = S2(t);
			p(i, m) || (m = i), h = f(n, m, r), h.startTime = e, g = h;
			return;
		}
		let e = m, o = 0, c = 0, l = !!h && h.playState !== "finished";
		if (h && l) {
			c = Number(h.currentTime ?? 0), e = {
				height: x2(t),
				margin: parseFloat(getComputedStyle(t).marginBottom) || 0
			};
			let n = Math.min(c, 8);
			h.currentTime = c - n, o = n > 0 ? (e.height - x2(t)) / n : 0, h.cancel();
		}
		let u = S2(t);
		if (p(u, m)) {
			h && l && (h.play(), h.currentTime = c);
			return;
		}
		let d = performance.now();
		if (d - _ < 50) return a.height = void 0, S.disconnect();
		l || (_ = d), m = u;
		let v = gy(i, [e.height - u.height], [o]);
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
	let x = setTimeout(() => S.disconnect(), s + r.duration + d0(i).duration), S = { disconnect() {
		clearTimeout(x), y.disconnect(), b.disconnect();
	} };
	a.follow = S;
}
var w2 = (e, t) => [...e.panels].find(([e, n]) => e !== t && n.selected)?.[1].element ?? null;
function T2(e, t) {
	let n = o2.get(e);
	if (n && !n.frame && [...n.fades.values()].some(Oy)) return null;
	let r = r2(e);
	if (!r) return null;
	let i = t ? r2(t) : null;
	return i && a2(i) === a2(r) ? r : null;
}
var E2 = (e) => e.getClientRects().length > 0;
function D2(e, { transition: t, exitTransition: n, heightTransition: r } = {}) {
	let i = y.useRef(null), [a] = y.useState(() => ({})), [o, s] = y.useState(e ? "open" : "closed"), [c, l] = y.useState(!1);
	e && o !== "open" && s("open"), !e && o === "open" && s(c ? "closed" : "leaving"), !e && c && l(!1);
	let u = v0(), d = s0(t ?? r0.transition.panelIn), f = s0(n ?? r0.transition.panelOut), p = s0(t?.height ?? r ?? t ?? r0.transition.panelHeight), m = s0(r0.transition.fade), h = s0(r0.spring.morph), g = {
		in: d0(u ? m : d),
		out: d0(f),
		height: d0(p),
		follow: h,
		blur: !0,
		glide: !u,
		shift: !u
	}, _ = y.useRef(g);
	y.useLayoutEffect(() => {
		_.current = g;
	});
	let v = y.useRef(null);
	return y.useLayoutEffect(() => {
		let t = i.current, n = t?.parentElement;
		if (!t || !n) return;
		let r = Zy(n);
		return r.panels.set(a, {
			element: t,
			selected: e
		}), () => {
			r.panels.delete(a);
		};
	}), y.useLayoutEffect(() => {
		let t = i.current, n = t?.parentElement;
		if (!e || !t || !n) return;
		let r = Zy(n);
		if (v.current = r, c) {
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
			let e = o2.get(t);
			e?.leaving && _2(t, e.targets, e.frame, o, null);
			return;
		}
		r.current = a;
		let s = l2(n, r.last, t);
		r.last = t;
		let u = r.shown && r.painted;
		r.shown = !0;
		let d = r.frame;
		if (r.frame = null, !u || typeof t.animate != "function") return;
		let f = d ? r2(t) : null, p = d && f && a2(f) === d.look ? f : null;
		_2(t, h2(t, p), p, o, { way: s }), o.glide && (p && d ? C2(t, p, d.extent, o.height, o.follow) : r.height !== void 0 && C2(t, t, r.height, o.height, o.follow));
	}, [
		e,
		c,
		a
	]), y.useLayoutEffect(() => {
		let e = i.current;
		if (o !== "leaving") return;
		let t = v.current, n = !1, r = () => {
			s("closed"), t && Qy(t, a);
		};
		if (!e || !t || t.current !== a || !t.painted || !E2(e) || typeof e.animate != "function") {
			e && c2(e), t?.current === a && (t.height = void 0, t.frame = null), r();
			return;
		}
		let c = _.current, l = s2(e);
		l.hold?.cancel();
		let u = Ay(e.animate({ [Yy]: ["1", "1"] }, { duration: c.out.duration }));
		return l.hold = u, queueMicrotask(() => {
			if (n) return;
			let r = w2(t, a), i = T2(e, r), o = e.parentElement ? l2(e.parentElement, e, r) : null;
			v2(e, h2(e, i), i, c, o);
		}), u.finished.then(() => {
			if (n) return;
			let i = o2.get(e)?.frame ?? null;
			t.height = S2(e), t.frame = i ? {
				look: a2(i),
				extent: S2(i)
			} : null, (0, zy.flushSync)(r), c2(e);
		}, () => {}), () => {
			n = !0;
		};
	}, [o, a]), y.useLayoutEffect(() => () => {
		let e = v.current;
		e && Qy(e, a), i.current && c2(i.current);
	}, [a]), {
		ref: i,
		waiting: e && c,
		leaving: o === "leaving"
	};
}
// node_modules/@radix-ui/react-primitive/dist/index.mjs
var O2 = Object.defineProperty, k2 = (e, t) => O2(e, "name", {
	value: t,
	configurable: !0
}), A2 = [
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
	let n = /* @__PURE__ */ Fe(`Primitive.${t}`), r = y.forwardRef((e, r) => {
		let { asChild: i, ...a } = e, o = i ? n : t;
		return typeof window < "u" && (window[Symbol.for("radix-ui")] = !0), /* @__PURE__ */ (0, J.jsx)(o, {
			...a,
			ref: r
		});
	});
	return r.displayName = `Primitive.${t}`, {
		...e,
		[t]: r
	};
}, {});
function j2(e, t) {
	e && zy.flushSync(() => e.dispatchEvent(t));
}
k2(j2, "dispatchDiscreteCustomEvent");
// node_modules/@radix-ui/react-context/dist/index.mjs
var M2 = Object.defineProperty, N2 = (e, t) => M2(e, "name", {
	value: t,
	configurable: !0
});
// @__NO_SIDE_EFFECTS__
function P2(e, t) {
	let n = y.createContext(t);
	n.displayName = e + "Context";
	let r = /* @__PURE__ */ N2((e) => {
		let { children: t, ...r } = e, i = y.useMemo(() => r, Object.values(r));
		return /* @__PURE__ */ (0, J.jsx)(n.Provider, {
			value: i,
			children: t
		});
	}, "Provider");
	r.displayName = e + "Provider";
	function i(r, i = {}) {
		let { optional: a = !1 } = i, o = y.useContext(n);
		if (o) return o;
		if (t !== void 0) return t;
		if (!a) throw Error(`\`${r}\` must be used within \`${e}\``);
	}
	return N2(i, "useContext"), [r, i];
}
N2(P2, "createContext");
// @__NO_SIDE_EFFECTS__
function F2(e, t = []) {
	let n = [];
	function r(t, r) {
		let i = y.createContext(r);
		i.displayName = t + "Context";
		let a = n.length;
		n = [...n, r];
		let o = /* @__PURE__ */ N2((t) => {
			let { scope: n, children: r, ...o } = t, s = n?.[e]?.[a] || i, c = y.useMemo(() => o, Object.values(o));
			return /* @__PURE__ */ (0, J.jsx)(s.Provider, {
				value: c,
				children: r
			});
		}, "Provider");
		o.displayName = t + "Provider";
		function s(n, o, s = {}) {
			let { optional: c = !1 } = s, l = o?.[e]?.[a] || i, u = y.useContext(l);
			if (u) return u;
			if (r !== void 0) return r;
			if (!c) throw Error(`\`${n}\` must be used within \`${t}\``);
		}
		return N2(s, "useContext"), [o, s];
	}
	N2(r, "createContext");
	let i = /* @__PURE__ */ N2(() => {
		let t = n.map((e) => y.createContext(e));
		return /* @__PURE__ */ N2(function(n) {
			let r = n?.[e] || t;
			return y.useMemo(() => ({ [`__scope${e}`]: {
				...n,
				[e]: r
			} }), [n, r]);
		}, "useScope");
	}, "createScope");
	return i.scopeName = e, [r, I2(i, ...t)];
}
N2(F2, "createContextScope");
function I2(...e) {
	let t = e[0];
	if (e.length === 1) return t;
	let n = /* @__PURE__ */ N2(() => {
		let n = e.map((e) => ({
			useScope: e(),
			scopeName: e.scopeName
		}));
		return /* @__PURE__ */ N2(function(e) {
			let r = n.reduce((t, { useScope: n, scopeName: r }) => {
				let i = n(e)[`__scope${r}`];
				return {
					...t,
					...i
				};
			}, {});
			return y.useMemo(() => ({ [`__scope${t.scopeName}`]: r }), [r]);
		}, "useComposedScopes");
	}, "createScope");
	return n.scopeName = t.scopeName, n;
}
N2(I2, "composeContextScopes");
// \0@oxc-project+runtime@0.162.0/helpers/esm/checkPrivateRedeclaration.js
function L2(e, t) {
	if (t.has(e)) throw TypeError("Cannot initialize the same private elements twice on an object");
}
// \0@oxc-project+runtime@0.162.0/helpers/esm/classPrivateFieldInitSpec.js
function R2(e, t, n) {
	L2(e, t), t.set(e, n);
}
// \0@oxc-project+runtime@0.162.0/helpers/esm/assertClassBrand.js
function z2(e, t, n) {
	if (typeof e == "function" ? e === t : e.has(t)) return arguments.length < 3 ? t : n;
	throw TypeError("Private element is not present on this object");
}
// \0@oxc-project+runtime@0.162.0/helpers/esm/classPrivateFieldSet2.js
function B2(e, t, n) {
	return e.set(z2(e, t), n), n;
}
// \0@oxc-project+runtime@0.162.0/helpers/esm/classPrivateFieldGet2.js
function V2(e, t) {
	return e.get(z2(e, t));
}
// node_modules/@radix-ui/react-use-layout-effect/dist/index.mjs
var H2 = globalThis?.document ? y.useLayoutEffect : () => {}, U2, W2, G2 = Object.defineProperty, K2 = (e, t) => G2(e, "name", {
	value: t,
	configurable: !0
});
// @__NO_SIDE_EFFECTS__
function q2(e) {
	let t = e + "CollectionProvider", [n, r] = /* @__PURE__ */ F2(t), [i, a] = n(t, {
		collectionRef: { current: null },
		itemMap: /* @__PURE__ */ new Map()
	}), o = /* @__PURE__ */ K2((e) => {
		let { scope: t, children: n } = e, r = y.useRef(null), a = y.useRef(/* @__PURE__ */ new Map()).current;
		return /* @__PURE__ */ (0, J.jsx)(i, {
			scope: t,
			itemMap: a,
			collectionRef: r,
			children: n
		});
	}, "CollectionProvider");
	o.displayName = t;
	let s = e + "CollectionSlot", c = /* @__PURE__ */ Fe(s), l = y.forwardRef((e, t) => {
		let { scope: n, children: r } = e, i = xe(t, a(s, n).collectionRef);
		return /* @__PURE__ */ (0, J.jsx)(c, {
			ref: i,
			children: r
		});
	});
	l.displayName = s;
	let u = e + "CollectionItemSlot", d = "data-radix-collection-item", f = /* @__PURE__ */ Fe(u), p = y.forwardRef((e, t) => {
		let { scope: n, children: r, ...i } = e, o = y.useRef(null), s = xe(t, o), c = a(u, n);
		return y.useEffect(() => (c.itemMap.set(o, {
			ref: o,
			...i
		}), () => void c.itemMap.delete(o))), /* @__PURE__ */ (0, J.jsx)(f, {
			[d]: "",
			ref: s,
			children: r
		});
	});
	p.displayName = u;
	function m(t) {
		let n = a(e + "CollectionConsumer", t);
		return y.useCallback(() => {
			let e = n.collectionRef.current;
			if (!e) return [];
			let t = Array.from(e.querySelectorAll(`[${d}]`));
			return Array.from(n.itemMap.values()).sort((e, n) => t.indexOf(e.ref.current) - t.indexOf(n.ref.current));
		}, [n.collectionRef, n.itemMap]);
	}
	return K2(m, "useCollection"), [
		{
			Provider: o,
			Slot: l,
			ItemSlot: p
		},
		m,
		r
	];
}
K2(q2, "createCollection");
var J2 = /* @__PURE__ */ new WeakMap(), Y2 = (U2 = /* @__PURE__ */ new WeakMap(), W2 = class e extends Map {
	constructor(e) {
		super(e), R2(this, U2, void 0), B2(U2, this, [...super.keys()]), J2.set(this, !0);
	}
	set(e, t) {
		return J2.get(this) && !this.has(e) && V2(U2, this).push(e), super.set(e, t), this;
	}
	insert(e, t, n) {
		let r = this.has(t), i = r ? this.size : this.size + 1, a = Q2(e), o = a >= 0 ? Math.min(a, i - 1) : Math.max(i + a, 0);
		if (r ? V2(U2, this).indexOf(t) === o : o === this.size) return this.set(t, n), this;
		let s = V2(U2, this).filter((e) => e !== t);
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
		let t = V2(U2, this).indexOf(e) - 1;
		if (!(t < 0)) return this.entryAt(t);
	}
	setBefore(e, t, n) {
		let r = V2(U2, this).indexOf(e);
		if (r === -1) return this;
		let i = V2(U2, this).indexOf(t), a = i !== -1 && i < r ? r - 1 : r;
		return this.insert(a, t, n);
	}
	after(e) {
		let t = V2(U2, this).indexOf(e);
		if (t = t === -1 || t === this.size - 1 ? -1 : t + 1, t !== -1) return this.entryAt(t);
	}
	setAfter(e, t, n) {
		let r = V2(U2, this).indexOf(e);
		if (r === -1) return this;
		let i = V2(U2, this).indexOf(t), a = i !== -1 && i <= r ? r : r + 1;
		return this.insert(a, t, n);
	}
	first() {
		return this.entryAt(0);
	}
	last() {
		return this.entryAt(-1);
	}
	clear() {
		return B2(U2, this, []), super.clear();
	}
	delete(e) {
		let t = super.delete(e);
		return t && V2(U2, this).splice(V2(U2, this).indexOf(e), 1), t;
	}
	deleteAt(e) {
		let t = this.keyAt(e);
		return t !== void 0 && this.delete(t);
	}
	at(e) {
		let t = X2(V2(U2, this), e);
		if (t !== void 0) return this.get(t);
	}
	entryAt(e) {
		let t = X2(V2(U2, this), e);
		if (t !== void 0) return [t, this.get(t)];
	}
	indexOf(e) {
		return V2(U2, this).indexOf(e);
	}
	keyAt(e) {
		return X2(V2(U2, this), e);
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
		for (let e of V2(U2, this).slice(t, n)) r.set(e, this.get(e));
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
}, K2(W2, "OrderedDict"), W2);
function X2(e, t) {
	if ("at" in Array.prototype) return Array.prototype.at.call(e, t);
	let n = Z2(e, t);
	return n === -1 ? void 0 : e[n];
}
K2(X2, "at");
function Z2(e, t) {
	let n = e.length, r = Q2(t), i = r >= 0 ? r : n + r;
	return i < 0 || i >= n ? -1 : i;
}
K2(Z2, "toSafeIndex");
function Q2(e) {
	return e !== e || e === 0 ? 0 : Math.trunc(e);
}
K2(Q2, "toSafeInteger");
// @__NO_SIDE_EFFECTS__
function $2(e) {
	let t = e + "CollectionProvider", [n, r] = /* @__PURE__ */ F2(t), [i, a] = n(t);
	i.displayName = e + "CollectionStableContextProvider";
	let [o, s] = n(t);
	o.displayName = e + "CollectionStatefulContextProvider";
	let c = /* @__PURE__ */ K2(({ state: e, ...t }) => e ? /* @__PURE__ */ (0, J.jsx)(u, {
		...t,
		state: e
	}) : /* @__PURE__ */ (0, J.jsx)(l, { ...t }), "CollectionProvider");
	c.displayName = t;
	let l = /* @__PURE__ */ K2((e) => {
		let t = _();
		return /* @__PURE__ */ (0, J.jsx)(u, {
			...e,
			state: t
		});
	}, "CollectionInit");
	l.displayName = e + "CollectionInit";
	let u = /* @__PURE__ */ K2((e) => {
		let { scope: t, children: n, state: r } = e, a = y.useRef(null), [s, c] = y.useState(null), l = xe(a, c), [u, d] = r, f = y.useRef(new Y2()), p = y.useCallback(() => {
			let e = f.current;
			return n4(e) || e.sort(r4), e;
		}, []);
		return y.useEffect(() => {
			if (!s) return;
			let e = i4(() => {
				d((e) => {
					let t = e.toSorted(r4);
					return t.some(([t], n) => e.keyAt(n) !== t) ? t : e;
				});
			});
			return e.observe(s, {
				childList: !0,
				subtree: !0
			}), () => {
				e.disconnect();
			};
		}, [s, d]), /* @__PURE__ */ (0, J.jsx)(i, {
			scope: t,
			collectionElementRef: l,
			collectionElementRefObject: a,
			getCollection: p,
			setCollection: d,
			registryRef: f,
			children: /* @__PURE__ */ (0, J.jsx)(o, {
				scope: t,
				collectionElement: s,
				collection: u,
				children: n
			})
		});
	}, "CollectionProviderImpl");
	u.displayName = e + "CollectionProviderImpl";
	let d = e + "CollectionSlot", f = /* @__PURE__ */ Fe(d), p = y.forwardRef((e, t) => {
		let { scope: n, children: r } = e, i = xe(t, a(d, n).collectionElementRef);
		return /* @__PURE__ */ (0, J.jsx)(f, {
			ref: i,
			children: r
		});
	});
	p.displayName = d;
	let m = e + "CollectionItemSlot", h = /* @__PURE__ */ Fe(m), g = y.forwardRef((e, t) => {
		let { scope: n, children: r, ...i } = e, o = y.useRef(null), { setCollection: s, registryRef: c } = a(m, n), l = y.useRef(i);
		e4(l.current, i) || (l.current = i);
		let u = l.current, d = xe(t, y.useCallback((e) => {
			let t = c.current;
			e ? t.set(e, {
				...l.current,
				element: e
			}) : o.current && t.delete(o.current);
		}, [c]), o);
		H2(() => {
			let e = o.current, t = c.current;
			e && t.has(e) && t.set(e, {
				...u,
				element: e
			});
		}, [u, c]);
		let f = y.useRef(null);
		return y.useEffect(() => {
			let e = o.current, t = f.current;
			((t?.element ?? null) !== e || e && t?.itemData !== u) && (f.current = e ? {
				element: e,
				itemData: u
			} : null, s((n) => {
				let r = new Y2(n);
				return t && t.element !== e && r.delete(t.element), e && r.set(e, {
					...u,
					element: e
				}), r.sort(r4);
			}));
		}), y.useEffect(() => () => {
			let e = f.current;
			f.current = null, e && s((t) => {
				if (!t.has(e.element)) return t;
				let n = new Y2(t);
				return n.delete(e.element), n;
			});
		}, [s]), /* @__PURE__ */ (0, J.jsx)(h, {
			"data-radix-collection-item": "",
			ref: d,
			children: r
		});
	});
	g.displayName = m;
	function _() {
		return y.useState(new Y2());
	}
	K2(_, "useInitCollection");
	function v(t) {
		let { collection: n } = s(e + "CollectionConsumer", t);
		return n;
	}
	K2(v, "useCollection");
	function b(t) {
		let { getCollection: n } = a(e + "CollectionConsumer", t);
		return n;
	}
	return K2(b, "useGetCollection"), [{
		Provider: c,
		Slot: p,
		ItemSlot: g
	}, {
		createCollectionScope: r,
		useCollection: v,
		useGetCollection: b,
		useInitCollection: _
	}];
}
K2($2, "createCollection");
function e4(e, t) {
	if (e === t) return !0;
	if (typeof e != "object" || typeof t != "object" || e == null || t == null) return !1;
	let n = Object.keys(e), r = Object.keys(t);
	if (n.length !== r.length) return !1;
	for (let r of n) if (!Object.prototype.hasOwnProperty.call(t, r) || e[r] !== t[r]) return !1;
	return !0;
}
K2(e4, "shallowEqual");
function t4(e, t) {
	return !!(t.compareDocumentPosition(e) & Node.DOCUMENT_POSITION_PRECEDING);
}
K2(t4, "isElementPreceding");
function n4(e) {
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
K2(n4, "isInDocumentOrder");
function r4(e, t) {
	return !e[1].element || !t[1].element ? 0 : t4(e[1].element, t[1].element) ? -1 : 1;
}
K2(r4, "sortByDocumentPosition");
function i4(e) {
	return new MutationObserver((t) => {
		for (let n of t) if (n.type === "childList") {
			e();
			return;
		}
	});
}
K2(i4, "getChildListObserver");
// node_modules/@radix-ui/utils/dist/can-use-dom.mjs
var a4 = !!(typeof window < "u" && window.document && window.document.createElement), o4 = Object.defineProperty, s4 = (e, t) => o4(e, "name", {
	value: t,
	configurable: !0
});
function c4(e, t, { checkForDefaultPrevented: n = !0 } = {}) {
	return /* @__PURE__ */ s4(function(r) {
		if (e?.(r), n === !1 || !r || !r.defaultPrevented) return t?.(r);
	}, "handleEvent");
}
s4(c4, "composeEventHandlers");
function l4(e) {
	if (!a4) throw Error("Cannot access window outside of the DOM");
	return e?.ownerDocument?.defaultView ?? window;
}
s4(l4, "getOwnerWindow");
function u4(e) {
	if (!a4) throw Error("Cannot access document outside of the DOM");
	return e?.ownerDocument ?? document;
}
s4(u4, "getOwnerDocument");
function d4(e, t = !1) {
	let { activeElement: n } = u4(e);
	if (!n?.nodeName) return null;
	if (f4(n) && n.contentDocument) return d4(n.contentDocument.body, t);
	if (t) {
		let e = n.getAttribute("aria-activedescendant");
		if (e) {
			let t = u4(n).getElementById(e);
			if (t) return t;
		}
	}
	return n;
}
s4(d4, "getActiveElement");
function f4(e) {
	return e.tagName === "IFRAME";
}
s4(f4, "isFrame");
// node_modules/@radix-ui/react-use-effect-event/dist/index.mjs
var p4 = Object.defineProperty, m4 = (e, t) => p4(e, "name", {
	value: t,
	configurable: !0
}), h4 = y.useEffectEvent, g4 = y.useInsertionEffect;
function _4(e) {
	if (typeof h4 == "function") return h4(e);
	let t = y.useRef(() => {
		throw Error("Cannot call an event handler while rendering.");
	});
	return typeof g4 == "function" ? g4(() => {
		t.current = e;
	}) : H2(() => {
		t.current = e;
	}), y.useMemo(() => ((...e) => t.current?.(...e)), []);
}
m4(_4, "useEffectEvent");
// node_modules/@radix-ui/react-use-controllable-state/dist/index.mjs
var v4 = Object.defineProperty, y4 = (e, t) => v4(e, "name", {
	value: t,
	configurable: !0
}), b4 = y.useInsertionEffect || H2;
function x4({ prop: e, defaultProp: t, onChange: n = /* @__PURE__ */ y4(() => {}, "onChange"), caller: r }) {
	let [i, a, o] = S4({
		defaultProp: t,
		onChange: n
	}), s = e !== void 0;
	return [s ? e : i, y.useCallback((t) => {
		if (s) {
			let n = C4(t) ? t(e) : t;
			n !== e && o.current?.(n);
		} else a(t);
	}, [
		s,
		e,
		a,
		o
	])];
}
y4(x4, "useControllableState");
function S4({ defaultProp: e, onChange: t }) {
	let [n, r] = y.useState(e), i = y.useRef(n), a = y.useRef(t);
	return b4(() => {
		a.current = t;
	}, [t]), y.useEffect(() => {
		i.current !== n && (a.current?.(n), i.current = n);
	}, [n, i]), [
		n,
		r,
		a
	];
}
y4(S4, "useUncontrolledState");
function C4(e) {
	return typeof e == "function";
}
y4(C4, "isFunction");
var w4 = Symbol("RADIX:SYNC_STATE");
function T4(e, t, n, r) {
	let { prop: i, defaultProp: a, onChange: o, caller: s } = t, c = i !== void 0, l = _4(o), u = [{
		...n,
		state: a
	}];
	r && u.push(r);
	let [d, f] = y.useReducer((t, n) => {
		if (n.type === w4) return {
			...t,
			state: n.state
		};
		let r = e(t, n);
		return c && !Object.is(r.state, t.state) && l(r.state), r;
	}, ...u), p = d.state, m = y.useRef(p);
	y.useEffect(() => {
		m.current !== p && (m.current = p, c || l(p));
	}, [
		p,
		m,
		c
	]);
	let h = y.useMemo(() => i === void 0 ? d : {
		...d,
		state: i
	}, [d, i]);
	return y.useEffect(() => {
		c && !Object.is(i, d.state) && f({
			type: w4,
			state: i
		});
	}, [
		i,
		d.state,
		c
	]), [h, f];
}
y4(T4, "useControllableStateReducer");
// node_modules/@radix-ui/react-presence/dist/index.mjs
var E4 = Object.defineProperty, D4 = (e, t) => E4(e, "name", {
	value: t,
	configurable: !0
});
function O4(e, t) {
	return y.useReducer((e, n) => t[e][n] ?? e, e);
}
D4(O4, "useStateMachine");
var k4 = /* @__PURE__ */ D4((e) => {
	let { present: t, children: n } = e, r = A4(t), i = typeof n == "function" ? n({ present: r.isPresent }) : y.Children.only(n), a = M4(r.ref, P4(i));
	return typeof n == "function" || r.isPresent ? y.cloneElement(i, { ref: a }) : null;
}, "Presence");
function A4(e) {
	let [t, n] = y.useState(), r = y.useRef(null), i = y.useRef(e), a = y.useRef("none"), o = y.useRef(void 0), [s, c] = O4(e ? "mounted" : "unmounted", {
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
	return y.useEffect(() => {
		s === "mounted" ? (a.current = o.current ?? N4(r.current), o.current = void 0) : a.current = "none";
	}, [s]), H2(() => {
		let t = r.current, n = i.current;
		if (n !== e) {
			let r = a.current, s = N4(t);
			e ? (o.current = s, c("MOUNT")) : s === "none" || t?.display === "none" ? c("UNMOUNT") : c(n && r !== s ? "ANIMATION_OUT" : "UNMOUNT"), i.current = e;
		}
	}, [e, c]), H2(() => {
		if (t) {
			let e, n = t.ownerDocument.defaultView ?? window, o = /* @__PURE__ */ D4((a) => {
				let o = N4(r.current).includes(CSS.escape(a.animationName));
				if (a.target === t && o && (c("ANIMATION_END"), !i.current)) {
					let r = t.style.animationFillMode;
					t.style.animationFillMode = "forwards", e = n.setTimeout(() => {
						t.style.animationFillMode === "forwards" && (t.style.animationFillMode = r);
					});
				}
			}, "handleAnimationEnd"), s = /* @__PURE__ */ D4((e) => {
				e.target === t && (a.current = N4(r.current));
			}, "handleAnimationStart");
			return t.addEventListener("animationstart", s), t.addEventListener("animationcancel", o), t.addEventListener("animationend", o), () => {
				n.clearTimeout(e), t.removeEventListener("animationstart", s), t.removeEventListener("animationcancel", o), t.removeEventListener("animationend", o);
			};
		}
		c("ANIMATION_END");
	}, [t, c]), {
		isPresent: ["mounted", "unmountSuspended"].includes(s),
		ref: y.useCallback((e) => {
			if (e) {
				let t = getComputedStyle(e);
				r.current = t, o.current = N4(t);
			} else r.current = null;
			n(e);
		}, [])
	};
}
D4(A4, "usePresence");
function j4(e, t) {
	if (typeof e == "function") return e(t);
	e != null && (e.current = t);
}
D4(j4, "setRef");
function M4(...e) {
	let t = y.useRef(e);
	return t.current = e, y.useCallback((e) => {
		let n = t.current, r = !1, i = n.map((t) => {
			let n = j4(t, e);
			return !r && typeof n == "function" && (r = !0), n;
		});
		if (r) return () => {
			for (let e = 0; e < i.length; e++) {
				let t = i[e];
				typeof t == "function" ? t() : j4(n[e], null);
			}
		};
	}, []);
}
D4(M4, "useStableComposedRefs");
function N4(e) {
	return e?.animationName || "none";
}
D4(N4, "getAnimationName");
function P4(e) {
	let t = Object.getOwnPropertyDescriptor(e.props, "ref")?.get, n = t && "isReactWarning" in t && t.isReactWarning;
	return n ? e.ref : (t = Object.getOwnPropertyDescriptor(e, "ref")?.get, (n = t && "isReactWarning" in t && t.isReactWarning) ? e.props.ref : e.props.ref || e.ref);
}
D4(P4, "getElementRef");
// node_modules/@radix-ui/react-id/dist/index.mjs
var F4 = Object.defineProperty, I4 = (e, t) => F4(e, "name", {
	value: t,
	configurable: !0
}), L4 = y.useId || (() => void 0), R4 = 0;
function z4(e) {
	let [t, n] = y.useState(L4());
	return H2(() => {
		e || n((e) => e ?? String(R4++));
	}, [e]), e || (t ? `radix-${t}` : "");
}
I4(z4, "useId");
// node_modules/@radix-ui/react-direction/dist/index.mjs
var B4 = Object.defineProperty, V4 = (e, t) => B4(e, "name", {
	value: t,
	configurable: !0
}), H4 = {
	LTR: "ltr",
	RTL: "rtl"
}, U4 = y.createContext(void 0);
function W4(e) {
	let t = y.useContext(U4);
	return e || t || H4.LTR;
}
V4(W4, "useDirection");
// node_modules/@radix-ui/react-use-callback-ref/dist/index.mjs
var G4 = Object.defineProperty, K4 = (e, t) => G4(e, "name", {
	value: t,
	configurable: !0
}), q4 = y.useInsertionEffect;
function J4(e) {
	let t = y.useRef(e);
	return typeof q4 == "function" ? q4(() => {
		t.current = e;
	}) : H2(() => {
		t.current = e;
	}), y.useMemo(() => ((...e) => t.current?.(...e)), []);
}
K4(J4, "useCallbackRef");
// node_modules/@radix-ui/react-use-is-hydrated/dist/index.mjs
var Y4 = Object.defineProperty, X4 = (e, t) => Y4(e, "name", {
	value: t,
	configurable: !0
}), Z4 = !1;
function Q4() {
	let [e, t] = y.useState(Z4);
	return y.useEffect(() => {
		Z4 || (Z4 = !0, t(!0));
	}, []), e;
}
X4(Q4, "useIsHydrated");
var $4 = y.useSyncExternalStore;
function e3() {
	return () => {};
}
X4(e3, "subscribe");
function t3() {
	return $4(e3, () => !0, () => !1);
}
X4(t3, "useIsHydratedModern");
var n3 = typeof $4 == "function" ? t3 : Q4, r3 = Object.defineProperty, i3 = (e, t) => r3(e, "name", {
	value: t,
	configurable: !0
}), a3 = "rovingFocusGroup.onEntryFocus", o3 = {
	bubbles: !1,
	cancelable: !0
}, s3 = "RovingFocusGroup", [c3, l3, u3] = /* @__PURE__ */ q2(s3), [d3, f3] = /* @__PURE__ */ F2(s3, [u3]), p3 = {
	Vertical: "vertical",
	Horizontal: "horizontal"
}, m3 = {
	LTR: "ltr",
	RTL: "rtl"
}, [h3, g3] = d3(s3), _3 = /* @__PURE__ */ y.forwardRef(/* @__PURE__ */ i3(function(e, t) {
	return /* @__PURE__ */ (0, J.jsx)(c3.Provider, {
		scope: e.__scopeRovingFocusGroup,
		children: /* @__PURE__ */ (0, J.jsx)(c3.Slot, {
			scope: e.__scopeRovingFocusGroup,
			children: /* @__PURE__ */ (0, J.jsx)(v3, {
				...e,
				ref: t
			})
		})
	});
}, "RovingFocusGroup")), v3 = /* @__PURE__ */ y.forwardRef(/* @__PURE__ */ i3(function(e, t) {
	let { __scopeRovingFocusGroup: n, orientation: r, loop: i = !1, dir: a, currentTabStopId: o, defaultCurrentTabStopId: s, onCurrentTabStopIdChange: c, onEntryFocus: l, preventScrollOnEntryFocus: u = !1, ...d } = e, f = y.useRef(null), p = xe(t, f), m = W4(a), [h, g] = x4({
		prop: o,
		defaultProp: s ?? null,
		onChange: c,
		caller: s3
	}), [_, v] = y.useState(!1), b = J4(l), x = l3(n), S = y.useRef(!1), [C, w] = y.useState(0);
	return y.useEffect(() => {
		let e = f.current;
		if (e) return e.addEventListener(a3, b), () => e.removeEventListener(a3, b);
	}, [b]), /* @__PURE__ */ (0, J.jsx)(h3, {
		scope: n,
		orientation: r,
		dir: m,
		loop: i,
		currentTabStopId: h,
		onItemFocus: y.useCallback((e) => g(e), [g]),
		onItemShiftTab: y.useCallback(() => v(!0), []),
		onFocusableItemAdd: y.useCallback(() => w((e) => e + 1), []),
		onFocusableItemRemove: y.useCallback(() => w((e) => e - 1), []),
		children: /* @__PURE__ */ (0, J.jsx)(A2.div, {
			tabIndex: _ || C === 0 ? -1 : 0,
			"data-orientation": r,
			...d,
			ref: p,
			style: {
				outline: "none",
				...e.style
			},
			onMouseDown: c4(e.onMouseDown, () => {
				S.current = !0;
			}),
			onFocus: c4(e.onFocus, (e) => {
				let t = !S.current;
				if (e.target === e.currentTarget && t && !_) {
					let t = new CustomEvent(a3, o3);
					if (e.currentTarget.dispatchEvent(t), !t.defaultPrevented) {
						let e = x().filter((e) => e.focusable);
						w3([
							e.find((e) => e.active),
							e.find((e) => e.id === h),
							...e
						].filter(Boolean).map((e) => e.ref.current), u);
					}
				}
				S.current = !1;
			}),
			onBlur: c4(e.onBlur, () => v(!1))
		})
	});
}, "RovingFocusGroupImpl")), y3 = "RovingFocusGroupItem", b3 = /* @__PURE__ */ y.forwardRef(/* @__PURE__ */ i3(function(e, t) {
	let { __scopeRovingFocusGroup: n, focusable: r = !0, active: i = !1, tabStopId: a, children: o, ...s } = e, c = z4(), l = a || c, u = g3(y3, n), d = u.currentTabStopId === l, f = l3(n), { onFocusableItemAdd: p, onFocusableItemRemove: m, currentTabStopId: h } = u, g = n3();
	return H2(() => {
		if (g && r) return p(), () => m();
	}, [
		g,
		r,
		p,
		m
	]), y.useEffect(() => {
		if (!g && r) return p(), () => m();
	}, [
		g,
		r,
		p,
		m
	]), /* @__PURE__ */ (0, J.jsx)(c3.ItemSlot, {
		scope: n,
		id: l,
		focusable: r,
		active: i,
		children: /* @__PURE__ */ (0, J.jsx)(A2.span, {
			tabIndex: d ? 0 : -1,
			"data-orientation": u.orientation,
			...s,
			ref: t,
			onMouseDown: c4(e.onMouseDown, (e) => {
				r ? u.onItemFocus(l) : e.preventDefault();
			}),
			onFocus: c4(e.onFocus, () => u.onItemFocus(l)),
			onKeyDown: c4(e.onKeyDown, (e) => {
				if (e.key === "Tab" && e.shiftKey) {
					u.onItemShiftTab();
					return;
				}
				if (e.target !== e.currentTarget) return;
				let t = C3(e, u.orientation, u.dir);
				if (t !== void 0) {
					if (e.metaKey || e.ctrlKey || e.altKey || e.shiftKey) return;
					e.preventDefault();
					let n = f().filter((e) => e.focusable).map((e) => e.ref.current);
					if (t === "last") n.reverse();
					else if (t === "prev" || t === "next") {
						t === "prev" && n.reverse();
						let r = n.indexOf(e.currentTarget);
						n = u.loop ? T3(n, r + 1) : n.slice(r + 1);
					}
					setTimeout(() => w3(n));
				}
			}),
			children: typeof o == "function" ? o({
				isCurrentTabStop: d,
				hasTabStop: h != null
			}) : o
		})
	});
}, "RovingFocusGroupItem")), x3 = {
	ArrowLeft: "prev",
	ArrowUp: "prev",
	ArrowRight: "next",
	ArrowDown: "next",
	PageUp: "first",
	Home: "first",
	PageDown: "last",
	End: "last"
};
function S3(e, t) {
	return t === m3.RTL ? e === "ArrowLeft" ? "ArrowRight" : e === "ArrowRight" ? "ArrowLeft" : e : e;
}
i3(S3, "getDirectionAwareKey");
function C3(e, t, n) {
	let r = S3(e.key, n);
	if (!(t === p3.Vertical && ["ArrowLeft", "ArrowRight"].includes(r)) && !(t === p3.Horizontal && ["ArrowUp", "ArrowDown"].includes(r))) return x3[r];
}
i3(C3, "getFocusIntent");
function w3(e, t = !1) {
	let n = document.activeElement;
	for (let r of e) if (r === n || (r.focus({ preventScroll: t }), document.activeElement !== n)) return;
}
i3(w3, "focusFirst");
function T3(e, t) {
	return e.map((n, r) => e[(t + r) % e.length]);
}
i3(T3, "wrapArray");
// node_modules/@radix-ui/react-tabs/dist/index.mjs
var E3 = Object.defineProperty, D3 = (e, t) => E3(e, "name", {
	value: t,
	configurable: !0
}), O3 = {
	Automatic: "automatic",
	Manual: "manual"
}, k3 = "Tabs", [A3, j3] = /* @__PURE__ */ F2(k3, [f3]), M3 = f3(), [N3, P3] = A3(k3), F3 = /* @__PURE__ */ y.forwardRef(/* @__PURE__ */ D3(function(e, t) {
	let { __scopeTabs: n, value: r, onValueChange: i, defaultValue: a, orientation: o = "horizontal", dir: s, activationMode: c = O3.Automatic, ...l } = e, u = W4(s), [d, f] = x4({
		prop: r,
		onChange: i,
		defaultProp: a ?? "",
		caller: k3
	});
	return /* @__PURE__ */ (0, J.jsx)(N3, {
		scope: n,
		baseId: z4(),
		value: d,
		onValueChange: f,
		orientation: o,
		dir: u,
		activationMode: c,
		children: /* @__PURE__ */ (0, J.jsx)(A2.div, {
			dir: u,
			"data-orientation": o,
			...l,
			ref: t
		})
	});
}, "Tabs")), I3 = "TabsList", L3 = /* @__PURE__ */ y.forwardRef(/* @__PURE__ */ D3(function(e, t) {
	let { __scopeTabs: n, loop: r = !0, ...i } = e, a = P3(I3, n), o = M3(n);
	return /* @__PURE__ */ (0, J.jsx)(_3, {
		asChild: !0,
		...o,
		orientation: a.orientation,
		dir: a.dir,
		loop: r,
		children: /* @__PURE__ */ (0, J.jsx)(A2.div, {
			role: "tablist",
			"aria-orientation": a.orientation,
			...i,
			ref: t
		})
	});
}, "TabsList")), R3 = "TabsTrigger", z3 = /* @__PURE__ */ y.forwardRef(/* @__PURE__ */ D3(function(e, t) {
	let { __scopeTabs: n, value: r, disabled: i = !1, ...a } = e, o = P3(R3, n), s = M3(n), c = H3(o.baseId, r), l = U3(o.baseId, r), u = r === o.value;
	return /* @__PURE__ */ (0, J.jsx)(b3, {
		asChild: !0,
		...s,
		focusable: !i,
		active: u,
		children: /* @__PURE__ */ (0, J.jsx)(A2.button, {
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
			onMouseDown: c4(e.onMouseDown, (e) => {
				!i && e.button === 0 && e.ctrlKey === !1 ? (e.currentTarget.focus(), o.onValueChange(r)) : e.preventDefault();
			}),
			onKeyDown: c4(e.onKeyDown, (e) => {
				i || e.target !== e.currentTarget || [" ", "Enter"].includes(e.key) && o.onValueChange(r);
			}),
			onFocus: c4(e.onFocus, () => {
				let e = o.activationMode !== O3.Manual;
				!u && !i && e && o.onValueChange(r);
			})
		})
	});
}, "TabsTrigger")), B3 = "TabsContent", V3 = /* @__PURE__ */ y.forwardRef(/* @__PURE__ */ D3(function(e, t) {
	let { __scopeTabs: n, value: r, forceMount: i, children: a, ...o } = e, s = P3(B3, n), c = H3(s.baseId, r), l = U3(s.baseId, r), u = r === s.value, d = y.useRef(u);
	return y.useEffect(() => {
		let e = requestAnimationFrame(() => d.current = !1);
		return () => cancelAnimationFrame(e);
	}, []), /* @__PURE__ */ (0, J.jsx)(k4, {
		present: i || u,
		children: ({ present: n }) => /* @__PURE__ */ (0, J.jsx)(A2.div, {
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
function H3(e, t) {
	return `${e}-trigger-${t}`;
}
D3(H3, "makeTriggerId");
function U3(e, t) {
	return `${e}-content-${t}`;
}
D3(U3, "makeContentId");
// node_modules/@animate-ui/react/dist/primitives/radix-ui/tabs/tabs.js
var [W3, G3] = sy("Tabs.Root");
function K3({ value: e, defaultValue: t, onValueChange: n, ...r }) {
	let i = e !== void 0, [a, o] = y.useState(t), s = i ? e : a, c = (e) => {
		i || o(e), n?.(e);
	};
	return /* @__PURE__ */ (0, J.jsx)(W3, {
		value: { value: s },
		children: /* @__PURE__ */ (0, J.jsx)(m0, { children: /* @__PURE__ */ (0, J.jsx)(F3, {
			...r,
			value: s ?? "",
			onValueChange: c
		}) })
	});
}
function q3({ ref: e, transition: t, children: n, ...r }) {
	let [i, a] = y.useState(null), { indicator: o, listProps: s } = Jy(i, {
		transition: t,
		enabled: !r.asChild
	});
	return /* @__PURE__ */ (0, J.jsx)(L3, {
		...r,
		...s,
		ref: (t) => {
			if (a(t), typeof e == "function") return e(t);
			e && (e.current = t);
		},
		children: r.asChild ? n : /* @__PURE__ */ (0, J.jsxs)(J.Fragment, { children: [o, n] })
	});
}
function J3(e) {
	return /* @__PURE__ */ (0, J.jsx)(z3, {
		[By]: "",
		...e
	});
}
function Y3({ ref: e, forceMount: t, hidden: n, inert: r, transition: i, exitTransition: a, ...o }) {
	let { value: s } = G3(), c = s === o.value, { ref: l, waiting: u, leaving: d } = D2(c, {
		transition: i,
		exitTransition: a
	});
	return /* @__PURE__ */ (0, J.jsx)(V3, {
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
K3.displayName = "Tabs", q3.displayName = "TabsList", J3.displayName = "TabsTrigger", Y3.displayName = "TabsContent";
// src/components/ui/tabs.jsx
var X3 = K3, Z3 = b.forwardRef(({ className: e, ...t }, n) => /* @__PURE__ */ (0, J.jsx)(q3, {
	ref: n,
	className: ey("inline-flex h-9 items-center justify-center rounded-lg bg-muted p-1 text-muted-foreground", e),
	...t
}));
Z3.displayName = q3.displayName;
var Q3 = b.forwardRef(({ className: e, ...t }, n) => /* @__PURE__ */ (0, J.jsx)(J3, {
	ref: n,
	className: ey("inline-flex cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-md px-3 py-1.5 text-sm font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50 data-[state=active]:bg-background data-[state=active]:text-foreground data-[state=active]:shadow-sm", e),
	...t
}));
Q3.displayName = J3.displayName;
var $3 = b.forwardRef(({ className: e, ...t }, n) => /* @__PURE__ */ (0, J.jsx)(Y3, {
	ref: n,
	className: ey("mt-2 focus-visible:outline-none", e),
	...t
}));
$3.displayName = Y3.displayName;
// src/admin/lib.js
var e6 = "https://muovi-bologna-push.zeno-astolfi12.workers.dev", t6 = "tperzc_admin_v1", n6 = [
	"panoramica",
	"config",
	"servizi",
	"notifica",
	"dati"
], r6 = 3e5, i6 = [
	["notizie", "Notizie TPER"],
	["deviazioni", "Deviazioni"],
	["serviziSpeciali", "Servizi speciali"],
	["meteo", "Meteo nel percorso"],
	["zone", "Zone tariffarie"],
	["voce", "Voce di navigazione"],
	["accessibilita", "Accessibilità"]
];
function Q(e) {
	return Number(e) || 0;
}
function a6(e, t, n) {
	return e === 1 ? t : n;
}
function o6(e) {
	let t = new Date(Number(e));
	return Number.isNaN(t.getTime()) ? "–" : t.toLocaleString("it-IT", {
		day: "2-digit",
		month: "2-digit",
		hour: "2-digit",
		minute: "2-digit"
	});
}
function s6(e) {
	let t = new Date(Number(e));
	return Number.isNaN(t.getTime()) ? "–" : t.toLocaleTimeString("it-IT", {
		hour: "2-digit",
		minute: "2-digit"
	});
}
function c6(e) {
	let t = String(e || "").split("-");
	return t.length === 3 ? t[2] + "/" + t[1] + "/" + t[0] : "–";
}
function l6(e) {
	let t = Q(e);
	return t < 1024 ? t + " B" : t < 1048576 ? (t / 1024).toFixed(1).replace(".", ",") + " KB" : (t / 1048576).toFixed(1).replace(".", ",") + " MB";
}
function u6() {
	try {
		return sessionStorage.getItem("tperzc_admin_v1") || "";
	} catch {
		return "";
	}
}
function d6(e) {
	try {
		e ? sessionStorage.setItem(t6, e) : sessionStorage.removeItem(t6);
	} catch {}
}
function f6(e) {
	return e === 0 ? "Worker non raggiungibile. Controlla la rete." : e === 401 ? "Password errata." : e === 403 ? "Origine non consentita: controlla ORIGIN nel Worker." : e === 404 ? "Risorsa non disponibile." : e === 429 ? "Troppi tentativi. Aspetta cinque minuti." : e === 503 ? "Worker non configurato: manca la password di amministrazione." : e === 502 ? "Servizi non leggibili: controlla ORIGIN nel Worker e che l'app sia online." : "Errore " + e + ".";
}
async function p6(e, t) {
	let n = t || {}, r = new AbortController(), i = setTimeout(() => r.abort(), n.timeout || 2e4), a = {};
	n.corpo && (a["content-type"] = "application/json");
	let o = n.password == null ? u6() : n.password;
	o && (a.authorization = "Bearer " + o);
	try {
		let t = await fetch(e6 + e, {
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
function m6() {
	let e = String(location.hash || "").replace(/^#/, "");
	return n6.indexOf(e) === -1 ? "panoramica" : e;
}
function h6() {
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
function g6(e) {
	let t = e || {}, n = t.banner || {}, r = t.manutenzione || {}, i = t.funzioni || {}, a = t.predefiniti || {}, o = h6();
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
	}, i6.forEach(([e]) => {
		o.funzioni[e] = i[e] !== !1;
	}), o.predefiniti = {
		tema: a.tema || "auto",
		testo: a.testo || "normale",
		contrasto: a.contrasto || "auto"
	}, o;
}
function _6(e) {
	let t = {};
	i6.forEach(([n]) => {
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
var v6 = {
	info: "Informazione",
	avviso: "Avviso",
	urgente: "Urgente"
};
function y6(e) {
	return !e || e.stops === "all" ? "all" : Array.isArray(e.stops) ? e.stops.join(", ") : "all";
}
function b6(e) {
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
		stops: y6(t),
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
function x6(e) {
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
function S6(e) {
	return (Array.isArray(e) ? e : []).map(x6);
}
function C6(e) {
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
function w6(e) {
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
function T6(e) {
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
function E6(e) {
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
	}), Q(t.conErrori) > 0 && a.push({
		livello: "attenzione",
		titolo: Q(t.conErrori) + " iscritti con errori",
		testo: "Alcune consegne recenti non sono andate a buon fine.",
		azione: "panoramica"
	}), r.giorni == null ? a.push({
		livello: "attenzione",
		titolo: "Data del dataset assente",
		testo: "Il quadro non riesce a leggere l'età dei dati pubblicati.",
		azione: "dati"
	}) : Q(r.giorni) > 5 ? a.push({
		livello: "urgente",
		titolo: "Dataset fermo da " + Q(r.giorni) + " giorni",
		testo: "Controlla il workflow di aggiornamento dei dati.",
		azione: "dati"
	}) : Q(r.giorni) > 2 && a.push({
		livello: "attenzione",
		titolo: "Dataset non aggiornato da " + Q(r.giorni) + " giorni",
		testo: "Il prossimo aggiornamento dovrebbe arrivare a breve.",
		azione: "dati"
	}), Q(i.lineeSenzaCorse) > 0) {
		let e = Q(i.lineeSenzaCorse);
		a.push({
			livello: "attenzione",
			titolo: e + " " + a6(e, "linea senza corse", "linee senza corse"),
			testo: "Il report segnala linee presenti senza corse collegate.",
			azione: "dati"
		});
	}
	return Q(i.lineeGtfsAssenti) > 0 && a.push({
		livello: "attenzione",
		titolo: Q(i.lineeGtfsAssenti) + " linee GTFS assenti",
		testo: "Alcune linee del dataset non hanno una corrispondenza GTFS.",
		azione: "dati"
	}), Q(i.differenze) > 0 && a.push({
		livello: "attenzione",
		titolo: Q(i.differenze) + " differenze nelle fermate",
		testo: "Il confronto tra le fonti delle fermate non è vuoto.",
		azione: "dati"
	}), a;
}
function D6(e) {
	if (!e) return [];
	let t = e.dati || {}, n = e.sistema || {}, r = t.salute || {}, i = [];
	return n.admin && n.vapid || i.push("urgente"), t.giorni == null || Q(t.giorni) > 5 ? i.push("urgente") : Q(t.giorni) > 2 && i.push("attenzione"), (Q(r.differenze) || Q(r.lineeSenzaCorse) || Q(r.lineeGtfsAssenti)) && i.push("attenzione"), i;
}
// src/admin/ui.jsx
function O6({ occhiello: e, titolo: t, children: n, azione: r }) {
	return /* @__PURE__ */ (0, J.jsxs)("div", {
		className: "mb-5 flex flex-wrap items-start justify-between gap-3",
		children: [/* @__PURE__ */ (0, J.jsxs)("div", {
			className: "min-w-0",
			children: [
				/* @__PURE__ */ (0, J.jsx)("p", {
					className: "mb-1 text-[11px] font-bold uppercase tracking-[0.11em] text-rosso",
					children: e
				}),
				/* @__PURE__ */ (0, J.jsx)("h2", {
					className: "text-xl font-semibold tracking-tight",
					children: t
				}),
				n
			]
		}), r]
	});
}
function k6({ children: e, className: t }) {
	return /* @__PURE__ */ (0, J.jsx)("p", {
		className: ey("mt-1.5 text-[12.5px] text-muted-foreground", t),
		children: e
	});
}
function A6({ id: e, esito: t, className: n }) {
	let r = t && t.testo ? t.testo : "", i = !!(t && t.errore);
	return /* @__PURE__ */ (0, J.jsx)("p", {
		id: e,
		role: "status",
		className: ey("min-h-[1.25rem] text-sm", r && !i && "font-medium text-ok", i && "font-medium text-destructive", n),
		children: r
	});
}
function j6({ elenco: e }) {
	return e == null ? /* @__PURE__ */ (0, J.jsx)("span", {
		className: "text-[13px] text-muted-foreground",
		children: "Caricamento…"
	}) : e.length ? /* @__PURE__ */ (0, J.jsx)("div", {
		className: "space-y-2",
		children: e.map((e, t) => {
			let n = [
				"inviati " + Q(e.inviati),
				"falliti " + Q(e.falliti),
				"rimossi " + Q(e.rimossi)
			];
			return e.linea && n.push("linea " + e.linea), e.fermata && n.push("fermata " + e.fermata), /* @__PURE__ */ (0, J.jsxs)("div", {
				className: "voce rounded-lg border bg-card px-3 py-2.5",
				children: [
					/* @__PURE__ */ (0, J.jsxs)("div", {
						className: "voce-testa flex flex-wrap items-baseline justify-between gap-2",
						children: [/* @__PURE__ */ (0, J.jsx)("b", {
							className: "text-sm font-semibold",
							children: e.titolo || "Senza titolo"
						}), /* @__PURE__ */ (0, J.jsx)("span", {
							className: "text-xs text-muted-foreground",
							children: o6(e.quando)
						})]
					}),
					/* @__PURE__ */ (0, J.jsx)("div", {
						className: "voce-meta text-xs text-muted-foreground",
						children: n.join(" · ")
					}),
					e.corpo ? /* @__PURE__ */ (0, J.jsx)("div", {
						className: "voce-meta text-xs text-muted-foreground",
						children: e.corpo
					}) : null
				]
			}, e.id || t);
		})
	}) : /* @__PURE__ */ (0, J.jsx)("span", {
		className: "text-[13px] text-muted-foreground",
		children: "Nessun invio registrato."
	});
}
function M6({ voci: e }) {
	return /* @__PURE__ */ (0, J.jsx)("div", {
		className: "grid grid-cols-2 gap-x-5 sm:grid-cols-3",
		children: e.map((e) => /* @__PURE__ */ (0, J.jsxs)("div", {
			className: "flex flex-col border-t py-2",
			children: [/* @__PURE__ */ (0, J.jsx)("b", {
				className: "text-sm font-semibold tabular-nums",
				children: e[1] == null ? "–" : e[1]
			}), /* @__PURE__ */ (0, J.jsx)("span", {
				className: "text-xs text-muted-foreground",
				children: e[0]
			})]
		}, e[0]))
	});
}
function $({ label: e, extra: t, children: n }) {
	return /* @__PURE__ */ (0, J.jsxs)("label", {
		className: "block",
		children: [/* @__PURE__ */ (0, J.jsxs)("span", {
			className: "mb-1.5 flex items-baseline justify-between gap-2 text-sm font-medium",
			children: [/* @__PURE__ */ (0, J.jsx)("span", { children: e }), t]
		}), n]
	});
}
var N6 = "size-4 shrink-0 cursor-pointer rounded-sm border border-input accent-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50", P6 = b.forwardRef(({ className: e, ...t }, n) => /* @__PURE__ */ (0, J.jsx)("div", {
	ref: n,
	className: ey("rounded-xl border bg-card text-card-foreground shadow-xs", e),
	...t
}));
P6.displayName = "Card";
var F6 = b.forwardRef(({ className: e, ...t }, n) => /* @__PURE__ */ (0, J.jsx)("div", {
	ref: n,
	className: ey("flex flex-col gap-1.5 p-5", e),
	...t
}));
F6.displayName = "CardHeader";
var I6 = b.forwardRef(({ className: e, ...t }, n) => /* @__PURE__ */ (0, J.jsx)("h3", {
	ref: n,
	className: ey("text-base font-semibold leading-none tracking-tight", e),
	...t
}));
I6.displayName = "CardTitle";
var L6 = b.forwardRef(({ className: e, ...t }, n) => /* @__PURE__ */ (0, J.jsx)("p", {
	ref: n,
	className: ey("text-xs text-muted-foreground", e),
	...t
}));
L6.displayName = "CardDescription";
var R6 = b.forwardRef(({ className: e, ...t }, n) => /* @__PURE__ */ (0, J.jsx)("div", {
	ref: n,
	className: ey("p-5 pt-0", e),
	...t
}));
R6.displayName = "CardContent";
var z6 = b.forwardRef(({ className: e, ...t }, n) => /* @__PURE__ */ (0, J.jsx)("div", {
	ref: n,
	className: ey("flex items-center p-5 pt-0", e),
	...t
}));
z6.displayName = "CardFooter";
// src/admin/Panoramica.jsx
function B6({ etichetta: e, id: t, idCard: n, valore: r, nota: i, idNota: a, attenzione: o, testoLungo: s }) {
	return /* @__PURE__ */ (0, J.jsxs)("div", {
		id: n,
		className: ey("kpi flex min-w-0 flex-col gap-1 rounded-xl border bg-card p-4 text-card-foreground shadow-xs", o && "attenzione border-att-bordo bg-att-sfondo"),
		children: [
			/* @__PURE__ */ (0, J.jsx)("span", {
				className: "kpi-etichetta text-[11px] font-medium uppercase tracking-wide text-muted-foreground",
				children: e
			}),
			/* @__PURE__ */ (0, J.jsx)("b", {
				id: t,
				className: ey("font-semibold leading-tight tabular-nums", s ? "break-words text-base" : "text-2xl"),
				children: r
			}),
			/* @__PURE__ */ (0, J.jsx)("span", {
				id: a,
				className: "kpi-nota text-xs text-muted-foreground",
				children: i
			})
		]
	});
}
function V6({ id: e, elenco: t, caricamento: n }) {
	let r = Array.isArray(t) ? t : [], i = Math.max(1, ...r.map((e) => Q(e.n)));
	return /* @__PURE__ */ (0, J.jsx)("div", {
		id: e,
		className: "classifica mt-3",
		children: n ? /* @__PURE__ */ (0, J.jsx)("span", {
			className: "vuoto text-[13px] text-muted-foreground",
			children: "Caricamento…"
		}) : r.length ? /* @__PURE__ */ (0, J.jsx)("div", {
			className: "space-y-1.5",
			children: r.map((e, t) => {
				let n = Q(e.n);
				return /* @__PURE__ */ (0, J.jsxs)("div", {
					className: "voce-classifica grid grid-cols-[minmax(52px,auto)_minmax(0,1fr)_2.5rem] items-center gap-2 text-sm",
					children: [
						/* @__PURE__ */ (0, J.jsx)("span", {
							className: "truncate font-medium",
							children: e.nome || "–"
						}),
						/* @__PURE__ */ (0, J.jsx)("span", {
							className: "h-2 overflow-hidden rounded-full bg-muted",
							children: /* @__PURE__ */ (0, J.jsx)("span", {
								className: "block h-full rounded-full bg-primary",
								style: { width: Math.max(3, Math.round(n / i * 100)) + "%" }
							})
						}),
						/* @__PURE__ */ (0, J.jsx)("b", {
							className: "text-right tabular-nums",
							children: n
						})
					]
				}, t);
			})
		}) : /* @__PURE__ */ (0, J.jsx)("span", {
			className: "vuoto text-[13px] text-muted-foreground",
			children: "Nessun dato disponibile."
		})
	});
}
function H6({ quadro: e, problemi: t, notifiche: n, onVai: r, esitoStato: i }) {
	let a = e && e.push || {}, o = e && e.sistema || {}, s = e && e.dati || {}, c = Array.isArray(a.giorni) ? a.giorni : [], l = Math.max(1, ...c.map((e) => Q(e.n))), u = e ? o.vapid ? "Sì" : "No" : "–", d = e ? o.configAggiornato ? o6(o.configAggiornato) : "Mai salvata" : "–", f = e ? o.serviziAggiornato ? o6(o.serviziAggiornato) : "File incluso" : "–", p = t.some((e) => e.livello === "urgente");
	return /* @__PURE__ */ (0, J.jsxs)("section", { children: [
		/* @__PURE__ */ (0, J.jsx)(O6, {
			occhiello: "Panoramica",
			titolo: "Il servizio in un colpo d'occhio",
			children: /* @__PURE__ */ (0, J.jsx)("p", {
				id: "panoramica-sottotitolo",
				className: "sottotitolo mt-1.5 text-[13px] text-muted-foreground",
				children: e ? Q(a.iscritti) + " iscritti · " + Q(a.nuovi7) + " nuovi negli ultimi 7 giorni · dataset " + (s.data ? c6(s.data) : "non disponibile") : "Caricamento…"
			})
		}),
		/* @__PURE__ */ (0, J.jsx)(A6, {
			id: "stato-esito",
			esito: i,
			className: "mb-3"
		}),
		/* @__PURE__ */ (0, J.jsxs)("div", {
			className: "griglia-kpi grid grid-cols-2 gap-3 lg:grid-cols-4",
			children: [
				/* @__PURE__ */ (0, J.jsx)(B6, {
					etichetta: "Iscritti",
					id: "stato-iscritti",
					valore: e ? Q(a.iscritti) : "–",
					nota: "alle notifiche push"
				}),
				/* @__PURE__ */ (0, J.jsx)(B6, {
					etichetta: "Promemoria",
					id: "stato-promemoria",
					valore: e ? Q(a.conPromemoria) : "–",
					nota: "iscritti con un promemoria attivo"
				}),
				/* @__PURE__ */ (0, J.jsx)(B6, {
					etichetta: "Consegne",
					id: "stato-consegne",
					valore: e ? Q(a.consegne) : "–",
					nota: "notifiche consegnate in totale"
				}),
				/* @__PURE__ */ (0, J.jsx)(B6, {
					etichetta: "Errori",
					id: "stato-errori",
					idCard: "kpi-errori",
					valore: e ? Q(a.conErrori) : "–",
					nota: "iscritti con errori di consegna",
					attenzione: e ? Q(a.conErrori) > 0 : !1
				}),
				/* @__PURE__ */ (0, J.jsx)(B6, {
					etichetta: "Nuovi · 7 giorni",
					id: "stato-nuovi7",
					valore: e ? Q(a.nuovi7) : "–",
					nota: "iscrizioni recenti"
				}),
				/* @__PURE__ */ (0, J.jsx)(B6, {
					etichetta: "Nuovi · 30 giorni",
					id: "stato-nuovi30",
					valore: e ? Q(a.nuovi30) : "–",
					nota: "iscrizioni negli ultimi 30 giorni"
				}),
				/* @__PURE__ */ (0, J.jsx)(B6, {
					etichetta: "Ultimo invio",
					id: "stato-ultimo-invio",
					valore: e ? a.ultimoInvio ? o6(a.ultimoInvio) : "Nessuno" : "–",
					nota: "notifica più recente",
					testoLungo: !0
				}),
				/* @__PURE__ */ (0, J.jsx)(B6, {
					etichetta: "Dataset",
					id: "stato-dataset",
					valore: e ? s.giorni == null ? "–" : Q(s.giorni) : "–",
					idNota: "stato-dataset-nota",
					nota: e ? s.giorni == null ? "data non disponibile" : Q(s.giorni) === 0 ? "aggiornato oggi" : "giorni dall'aggiornamento" : "giorni dall'aggiornamento"
				})
			]
		}),
		/* @__PURE__ */ (0, J.jsxs)("div", {
			className: "mt-4 grid gap-4 lg:grid-cols-2",
			children: [/* @__PURE__ */ (0, J.jsxs)(P6, {
				className: "p-5",
				children: [/* @__PURE__ */ (0, J.jsxs)("div", {
					className: "mb-3 flex items-center justify-between gap-2",
					children: [/* @__PURE__ */ (0, J.jsx)("h3", {
						className: "text-sm font-semibold",
						children: "Da controllare"
					}), /* @__PURE__ */ (0, J.jsx)(oy, {
						id: "conteggio-problemi",
						variant: p ? "neutro-urgente" : t.length ? "neutro-attenzione" : "neutro",
						children: t.length
					})]
				}), /* @__PURE__ */ (0, J.jsx)("div", {
					id: "da-controllare",
					className: "elenco-problemi space-y-2",
					children: e ? t.length ? t.map((e, t) => /* @__PURE__ */ (0, J.jsxs)("div", {
						className: ey("problema flex items-center gap-3 rounded-lg border bg-card px-3 py-2.5", e.livello === "urgente" && "urgente", e.livello === "attenzione" && "attenzione"),
						children: [
							/* @__PURE__ */ (0, J.jsx)("span", {
								className: ey("segno size-2 shrink-0 rounded-full", e.livello === "urgente" ? "bg-destructive" : "bg-att"),
								"aria-hidden": "true"
							}),
							/* @__PURE__ */ (0, J.jsxs)("div", {
								className: "min-w-0 flex-1",
								children: [/* @__PURE__ */ (0, J.jsx)("b", {
									className: "block text-sm font-semibold",
									children: e.titolo
								}), /* @__PURE__ */ (0, J.jsx)("span", {
									className: "text-xs text-muted-foreground",
									children: e.testo
								})]
							}),
							/* @__PURE__ */ (0, J.jsx)(ny, {
								type: "button",
								variant: "secondary",
								size: "sm",
								"data-vai": e.azione,
								onClick: () => r(e.azione),
								children: "Apri"
							})
						]
					}, t)) : /* @__PURE__ */ (0, J.jsxs)("div", {
						className: "problema vuoto flex items-start gap-2.5 rounded-lg border border-ok-bordo bg-ok-sfondo px-3 py-2.5",
						children: [/* @__PURE__ */ (0, J.jsx)("span", {
							className: "segno mt-1.5 size-2 shrink-0 rounded-full bg-ok",
							"aria-hidden": "true"
						}), /* @__PURE__ */ (0, J.jsxs)("div", { children: [/* @__PURE__ */ (0, J.jsx)("b", {
							className: "block text-sm font-semibold",
							children: "Nessun problema rilevato"
						}), /* @__PURE__ */ (0, J.jsx)("span", {
							className: "text-xs text-muted-foreground",
							children: "I controlli automatici non hanno trovato cose da sistemare."
						})] })]
					}) : /* @__PURE__ */ (0, J.jsx)("span", {
						className: "vuoto text-[13px] text-muted-foreground",
						children: "Caricamento…"
					})
				})]
			}), /* @__PURE__ */ (0, J.jsxs)(P6, {
				className: "p-5",
				children: [/* @__PURE__ */ (0, J.jsx)("h3", {
					className: "mb-3 text-sm font-semibold",
					children: "Stato tecnico"
				}), /* @__PURE__ */ (0, J.jsxs)("div", {
					className: "stato-tecnico space-y-0.5",
					children: [
						/* @__PURE__ */ (0, J.jsxs)("div", {
							className: "flex items-center justify-between gap-3 border-b py-2 text-sm last:border-b-0",
							children: [/* @__PURE__ */ (0, J.jsx)("span", {
								className: "text-muted-foreground",
								children: "VAPID"
							}), /* @__PURE__ */ (0, J.jsx)("b", {
								id: "stato-vapid",
								className: "font-semibold",
								children: u
							})]
						}),
						/* @__PURE__ */ (0, J.jsxs)("div", {
							className: "flex items-center justify-between gap-3 border-b py-2 text-sm last:border-b-0",
							children: [/* @__PURE__ */ (0, J.jsx)("span", {
								className: "text-muted-foreground",
								children: "Servizi speciali"
							}), /* @__PURE__ */ (0, J.jsx)("b", {
								id: "stato-servizi",
								className: "font-semibold",
								children: f
							})]
						}),
						/* @__PURE__ */ (0, J.jsxs)("div", {
							className: "flex items-center justify-between gap-3 border-b py-2 text-sm last:border-b-0",
							children: [/* @__PURE__ */ (0, J.jsx)("span", {
								className: "text-muted-foreground",
								children: "Configurazione"
							}), /* @__PURE__ */ (0, J.jsx)("b", {
								id: "stato-config",
								className: "font-semibold",
								children: d
							})]
						})
					]
				})]
			})]
		}),
		/* @__PURE__ */ (0, J.jsxs)(P6, {
			className: "mt-4 p-5",
			children: [
				/* @__PURE__ */ (0, J.jsxs)("div", {
					className: "mb-3 flex flex-wrap items-center justify-between gap-2",
					children: [/* @__PURE__ */ (0, J.jsx)("h3", {
						className: "text-sm font-semibold",
						children: "Nuovi iscritti"
					}), /* @__PURE__ */ (0, J.jsx)(oy, {
						variant: "soft",
						children: "Ultimi 14 giorni"
					})]
				}),
				/* @__PURE__ */ (0, J.jsx)("div", {
					id: "grafico-iscritti",
					className: "grafico flex h-[116px] items-end gap-1",
					"aria-label": "Nuovi iscritti per giorno",
					children: e ? c.length ? c.map((e, t) => {
						let n = Q(e.n), r = n ? Math.max(4, Math.round(n / l * 100)) : 2, i = String(e.giorno || "").slice(8, 10) + "/" + String(e.giorno || "").slice(5, 7);
						return /* @__PURE__ */ (0, J.jsxs)("div", {
							className: "giorno flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-1",
							title: i + ": " + n + " nuovi",
							children: [/* @__PURE__ */ (0, J.jsx)("div", {
								className: "barra w-full max-w-[18px] rounded-t-sm bg-primary/80",
								style: { height: r + "%" }
							}), /* @__PURE__ */ (0, J.jsx)("span", {
								className: "text-[9px] leading-none text-muted-foreground",
								children: i
							})]
						}, t);
					}) : /* @__PURE__ */ (0, J.jsx)("span", {
						className: "vuoto text-[13px] text-muted-foreground",
						children: "Nessun dato disponibile."
					}) : null
				}),
				/* @__PURE__ */ (0, J.jsx)("p", {
					id: "grafico-nota",
					className: "nota-piccola mt-2 text-xs text-muted-foreground",
					children: e ? a.campione ? "Calcolato su " + Q(a.letti) + " iscritti su " + Q(a.iscritti) + ": il resto non è stato letto per non consumare il limite del piano." : "Calcolato su " + Q(a.letti) + " iscritti." : "Caricamento…"
				})
			]
		}),
		/* @__PURE__ */ (0, J.jsxs)("div", {
			className: "mt-4 grid gap-4 lg:grid-cols-2",
			children: [/* @__PURE__ */ (0, J.jsxs)(P6, {
				className: "p-5",
				children: [/* @__PURE__ */ (0, J.jsx)("h3", {
					className: "text-sm font-semibold",
					children: "Linee preferite"
				}), /* @__PURE__ */ (0, J.jsx)(V6, {
					id: "top-linee",
					elenco: a.linee,
					caricamento: !e
				})]
			}), /* @__PURE__ */ (0, J.jsxs)(P6, {
				className: "p-5",
				children: [/* @__PURE__ */ (0, J.jsx)("h3", {
					className: "text-sm font-semibold",
					children: "Fermate preferite"
				}), /* @__PURE__ */ (0, J.jsx)(V6, {
					id: "top-fermate",
					elenco: a.fermate,
					caricamento: !e
				})]
			})]
		}),
		/* @__PURE__ */ (0, J.jsxs)(P6, {
			className: "mt-4 p-5",
			children: [/* @__PURE__ */ (0, J.jsx)("h3", {
				className: "mb-3 text-sm font-semibold",
				children: "Ultime notifiche"
			}), /* @__PURE__ */ (0, J.jsx)("div", {
				id: "notifiche-recenti",
				className: "storico",
				children: /* @__PURE__ */ (0, J.jsx)(j6, { elenco: n })
			})]
		})
	] });
}
// src/components/ui/select.jsx
var U6 = b.forwardRef(({ className: e, children: t, ...n }, r) => {
	let i = ey("flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground shadow-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50", e);
	return /* @__PURE__ */ (0, J.jsx)("select", {
		ref: r,
		className: i || void 0,
		...n,
		children: t
	});
});
U6.displayName = "Select";
// src/components/ui/textarea.jsx
var W6 = b.forwardRef(({ className: e, ...t }, n) => /* @__PURE__ */ (0, J.jsx)("textarea", {
	ref: n,
	className: ey("flex min-h-[84px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground shadow-xs transition-colors placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50", e),
	...t
}));
W6.displayName = "Textarea";
// src/admin/Configurazione.jsx
function G6({ config: e, setConfig: t, modificata: n, salvando: r, esito: i, onSalva: a, onAnnulla: o }) {
	let s = _6(e).banner, c = (e, n, r) => {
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
	}, u = s.attivo && /^https?:\/\//i.test(s.link), d = s.attivo ? s.etichetta || v6[s.tipo] || "Informazione" : "Messaggio non attivo", f = s.attivo ? s.testo || "Scrivi il testo del messaggio." : "Il messaggio non è attivo.";
	return /* @__PURE__ */ (0, J.jsxs)("section", { children: [
		/* @__PURE__ */ (0, J.jsx)(O6, {
			occhiello: "Configurazione",
			titolo: "Messaggi e funzioni dell'app",
			azione: /* @__PURE__ */ (0, J.jsx)(oy, {
				id: "config-modifiche",
				variant: n ? "soft-attenzione" : "soft",
				children: n ? "Modifiche non salvate" : "Nessuna modifica"
			}),
			children: /* @__PURE__ */ (0, J.jsx)(k6, { children: "Le modifiche valgono alla prossima apertura dell'app. Le preferenze già salvate sul telefono non cambiano." })
		}),
		/* @__PURE__ */ (0, J.jsxs)("div", {
			className: "grid gap-4 lg:grid-cols-2",
			children: [/* @__PURE__ */ (0, J.jsxs)("div", {
				className: "space-y-4",
				children: [/* @__PURE__ */ (0, J.jsxs)(P6, {
					className: "space-y-3 p-5",
					children: [
						/* @__PURE__ */ (0, J.jsx)("h3", {
							className: "text-sm font-semibold",
							children: "Messaggio globale"
						}),
						/* @__PURE__ */ (0, J.jsx)(k6, {
							className: "mt-0",
							children: "Compare in cima al pannello dell'app, sopra i percorsi."
						}),
						/* @__PURE__ */ (0, J.jsxs)("label", {
							className: "flex min-h-8 items-center gap-2 text-sm font-medium",
							children: [/* @__PURE__ */ (0, J.jsx)("input", {
								type: "checkbox",
								id: "config-banner-attivo",
								className: N6,
								checked: e.banner.attivo === !0,
								onChange: (e) => c("banner", "attivo", e.target.checked)
							}), "Mostra il messaggio"]
						}),
						/* @__PURE__ */ (0, J.jsx)($, {
							label: "Testo",
							extra: /* @__PURE__ */ (0, J.jsxs)("span", {
								id: "config-banner-conteggio",
								className: "text-xs font-normal tabular-nums text-muted-foreground",
								children: [e.banner.testo.length, "/180"]
							}),
							children: /* @__PURE__ */ (0, J.jsx)(ry, {
								id: "config-banner-testo",
								maxLength: 180,
								placeholder: "es. Domenica 14 dicembre la linea 20 devia per la maratona.",
								value: e.banner.testo,
								onChange: (e) => c("banner", "testo", e.target.value)
							})
						}),
						/* @__PURE__ */ (0, J.jsxs)("div", {
							className: "grid gap-3 sm:grid-cols-2",
							children: [/* @__PURE__ */ (0, J.jsx)($, {
								label: "Tipo",
								children: /* @__PURE__ */ (0, J.jsxs)(U6, {
									id: "config-banner-tipo",
									value: e.banner.tipo,
									onChange: (e) => c("banner", "tipo", e.target.value),
									children: [
										/* @__PURE__ */ (0, J.jsx)("option", {
											value: "info",
											children: "Informazione"
										}),
										/* @__PURE__ */ (0, J.jsx)("option", {
											value: "avviso",
											children: "Avviso"
										}),
										/* @__PURE__ */ (0, J.jsx)("option", {
											value: "urgente",
											children: "Urgente"
										})
									]
								})
							}), /* @__PURE__ */ (0, J.jsx)($, {
								label: "Etichetta (facoltativa)",
								children: /* @__PURE__ */ (0, J.jsx)(ry, {
									id: "config-banner-etichetta",
									maxLength: 30,
									placeholder: "es. Servizio",
									value: e.banner.etichetta,
									onChange: (e) => c("banner", "etichetta", e.target.value)
								})
							})]
						}),
						/* @__PURE__ */ (0, J.jsx)($, {
							label: "Link https (facoltativo)",
							children: /* @__PURE__ */ (0, J.jsx)(ry, {
								id: "config-banner-link",
								type: "url",
								maxLength: 300,
								placeholder: "https://www.tper.it/...",
								value: e.banner.link,
								onChange: (e) => c("banner", "link", e.target.value)
							})
						})
					]
				}), /* @__PURE__ */ (0, J.jsxs)(P6, {
					className: "space-y-3 p-5",
					children: [
						/* @__PURE__ */ (0, J.jsx)("h3", {
							className: "text-sm font-semibold",
							children: "Manutenzione"
						}),
						/* @__PURE__ */ (0, J.jsx)(k6, {
							className: "mt-0",
							children: "Un avviso persistente. Non blocca l'app: chi ha già un percorso aperto può continuare a leggerlo."
						}),
						/* @__PURE__ */ (0, J.jsxs)("label", {
							className: "flex min-h-8 items-center gap-2 text-sm font-medium",
							children: [/* @__PURE__ */ (0, J.jsx)("input", {
								type: "checkbox",
								id: "config-manutenzione-attiva",
								className: N6,
								checked: e.manutenzione.attiva === !0,
								onChange: (e) => c("manutenzione", "attiva", e.target.checked)
							}), "Mostra l'avviso di manutenzione"]
						}),
						/* @__PURE__ */ (0, J.jsx)($, {
							label: "Testo",
							extra: /* @__PURE__ */ (0, J.jsxs)("span", {
								id: "config-manutenzione-conteggio",
								className: "text-xs font-normal tabular-nums text-muted-foreground",
								children: [e.manutenzione.testo.length, "/220"]
							}),
							children: /* @__PURE__ */ (0, J.jsx)(W6, {
								id: "config-manutenzione-testo",
								maxLength: 220,
								placeholder: "es. Aggiornamento dei dati in corso. Riprova tra poco.",
								value: e.manutenzione.testo,
								onChange: (e) => c("manutenzione", "testo", e.target.value)
							})
						}),
						/* @__PURE__ */ (0, J.jsx)($, {
							label: "Fino a (facoltativo)",
							children: /* @__PURE__ */ (0, J.jsx)(ry, {
								id: "config-manutenzione-fino",
								maxLength: 40,
								placeholder: "es. oggi alle 18:00",
								value: e.manutenzione.finoA,
								onChange: (e) => c("manutenzione", "finoA", e.target.value)
							})
						})
					]
				})]
			}), /* @__PURE__ */ (0, J.jsxs)("div", {
				className: "space-y-4",
				children: [/* @__PURE__ */ (0, J.jsxs)(P6, {
					className: "space-y-3 p-5",
					children: [
						/* @__PURE__ */ (0, J.jsx)("h3", {
							className: "text-sm font-semibold",
							children: "Anteprima nell'app"
						}),
						/* @__PURE__ */ (0, J.jsxs)("div", {
							id: "config-anteprima",
							className: ey("anteprima-banner rounded-xl border px-4 py-3", s.tipo === "avviso" ? "avviso border-att-bordo bg-att-sfondo text-att" : s.tipo === "urgente" ? "urgente border-err-bordo bg-err-sfondo text-err" : "border-info-bordo bg-info-sfondo text-info"),
							children: [
								/* @__PURE__ */ (0, J.jsx)("span", {
									id: "config-anteprima-etichetta",
									className: "anteprima-etichetta block text-[11px] font-semibold uppercase tracking-wide opacity-80",
									children: d
								}),
								/* @__PURE__ */ (0, J.jsx)("span", {
									id: "config-anteprima-testo",
									className: ey("block text-sm font-medium", (!s.attivo || !s.testo) && "anteprima-vuota text-muted-foreground italic"),
									children: f
								}),
								/* @__PURE__ */ (0, J.jsx)("a", {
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
						/* @__PURE__ */ (0, J.jsx)(k6, { children: "È solo un'anteprima: il messaggio compare nella posizione stabilita dall'app." })
					]
				}), /* @__PURE__ */ (0, J.jsxs)(P6, {
					className: "space-y-3 p-5",
					children: [
						/* @__PURE__ */ (0, J.jsx)("h3", {
							className: "text-sm font-semibold",
							children: "Funzioni accese"
						}),
						/* @__PURE__ */ (0, J.jsx)(k6, {
							className: "mt-0",
							children: "Spegnere una funzione la nasconde nell'app. I dati restano sul telefono e tornano quando la riaccendi."
						}),
						/* @__PURE__ */ (0, J.jsx)("div", {
							className: "griglia-interruttori grid gap-x-4 gap-y-1 sm:grid-cols-2",
							children: i6.map(([t, n]) => /* @__PURE__ */ (0, J.jsxs)("label", {
								className: "flex min-h-8 items-center gap-2 text-sm font-medium",
								children: [/* @__PURE__ */ (0, J.jsx)("input", {
									type: "checkbox",
									"data-config-funzione": t,
									className: N6,
									checked: e.funzioni[t] !== !1,
									onChange: (e) => l(t, e.target.checked)
								}), n]
							}, t))
						})
					]
				})]
			})]
		}),
		/* @__PURE__ */ (0, J.jsxs)(P6, {
			className: "mt-4 space-y-3 p-5",
			children: [
				/* @__PURE__ */ (0, J.jsx)("h3", {
					className: "text-sm font-semibold",
					children: "Valori predefiniti per i nuovi utenti"
				}),
				/* @__PURE__ */ (0, J.jsx)(k6, {
					className: "mt-0",
					children: "Valgono solo se la persona non ha ancora scelto. Le preferenze già salvate non cambiano."
				}),
				/* @__PURE__ */ (0, J.jsxs)("div", {
					className: "grid gap-3 sm:grid-cols-3",
					children: [
						/* @__PURE__ */ (0, J.jsx)($, {
							label: "Tema",
							children: /* @__PURE__ */ (0, J.jsxs)(U6, {
								id: "config-predefinito-tema",
								value: e.predefiniti.tema,
								onChange: (e) => c("predefiniti", "tema", e.target.value),
								children: [
									/* @__PURE__ */ (0, J.jsx)("option", {
										value: "auto",
										children: "Segui il sistema"
									}),
									/* @__PURE__ */ (0, J.jsx)("option", {
										value: "chiaro",
										children: "Chiaro"
									}),
									/* @__PURE__ */ (0, J.jsx)("option", {
										value: "scuro",
										children: "Scuro"
									})
								]
							})
						}),
						/* @__PURE__ */ (0, J.jsx)($, {
							label: "Dimensione testo",
							children: /* @__PURE__ */ (0, J.jsxs)(U6, {
								id: "config-predefinito-testo",
								value: e.predefiniti.testo,
								onChange: (e) => c("predefiniti", "testo", e.target.value),
								children: [
									/* @__PURE__ */ (0, J.jsx)("option", {
										value: "normale",
										children: "Normale"
									}),
									/* @__PURE__ */ (0, J.jsx)("option", {
										value: "grande",
										children: "Grande"
									}),
									/* @__PURE__ */ (0, J.jsx)("option", {
										value: "molto-grande",
										children: "Molto grande"
									})
								]
							})
						}),
						/* @__PURE__ */ (0, J.jsx)($, {
							label: "Contrasto",
							children: /* @__PURE__ */ (0, J.jsxs)(U6, {
								id: "config-predefinito-contrasto",
								value: e.predefiniti.contrasto,
								onChange: (e) => c("predefiniti", "contrasto", e.target.value),
								children: [
									/* @__PURE__ */ (0, J.jsx)("option", {
										value: "auto",
										children: "Segui il sistema"
									}),
									/* @__PURE__ */ (0, J.jsx)("option", {
										value: "normale",
										children: "Normale"
									}),
									/* @__PURE__ */ (0, J.jsx)("option", {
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
		/* @__PURE__ */ (0, J.jsxs)("div", {
			className: "barra-salva mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-card px-4 py-3 shadow-md",
			children: [/* @__PURE__ */ (0, J.jsx)("span", {
				id: "config-stato-modifiche",
				className: ey("text-sm", n ? "modificato font-medium text-att" : "text-muted-foreground"),
				children: n ? "Ci sono modifiche da salvare" : "Nessuna modifica da salvare"
			}), /* @__PURE__ */ (0, J.jsxs)("span", {
				className: "flex flex-wrap items-center gap-2",
				children: [/* @__PURE__ */ (0, J.jsx)(ny, {
					type: "button",
					variant: "secondary",
					id: "config-annulla",
					onClick: o,
					children: "Annulla"
				}), /* @__PURE__ */ (0, J.jsx)(ny, {
					type: "button",
					id: "config-salva",
					disabled: r || !n,
					onClick: a,
					children: "Salva configurazione"
				})]
			})]
		}),
		/* @__PURE__ */ (0, J.jsx)(A6, {
			id: "config-esito",
			esito: i,
			className: "mt-2.5"
		})
	] });
}
// src/admin/Servizi.jsx
function K6({ servizi: e, setServizi: t, filtro: n, setFiltro: r, originale: i, origine: a, salvando: o, esito: s, onSalva: c, onRicarica: l, onAggiungi: u }) {
	let d = i !== null && JSON.stringify(S6(e)) !== i, f = e.filter((e) => e.enabled === !0).length, p = e.reduce((e, t) => e + (Array.isArray(t.runs) ? t.runs.length : 0), 0), m = e.length + " " + a6(e.length, "servizio", "servizi") + " · " + f + " " + a6(f, "attivo", "attivi") + " · " + p + " " + a6(p, "corsa", "corse"), h = n.trim().toLowerCase(), g = e.filter((e) => !h || T6(e).indexOf(h) !== -1).length, _ = h ? g ? g + " di " + e.length + " servizi corrispondono alla ricerca." : "Nessun servizio corrisponde alla ricerca." : "", v = (e, n, r) => {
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
	return /* @__PURE__ */ (0, J.jsxs)("section", { children: [
		/* @__PURE__ */ (0, J.jsx)(O6, {
			occhiello: "Servizi speciali",
			titolo: "Servizi e corse simboliche",
			azione: /* @__PURE__ */ (0, J.jsx)(ny, {
				type: "button",
				variant: "secondary",
				size: "sm",
				id: "servizio-aggiungi",
				onClick: u,
				children: "Aggiungi servizio"
			}),
			children: /* @__PURE__ */ (0, J.jsx)(k6, { children: "Il salvataggio crea una copia sul Worker. L'app la usa al posto del file incluso." })
		}),
		/* @__PURE__ */ (0, J.jsxs)(P6, {
			className: "p-5",
			children: [
				/* @__PURE__ */ (0, J.jsxs)("div", {
					className: "strumenti-servizi flex flex-wrap items-center gap-2",
					children: [
						/* @__PURE__ */ (0, J.jsx)(ry, {
							id: "servizi-cerca",
							type: "search",
							placeholder: "Cerca per nome, ID o badge…",
							"aria-label": "Cerca servizi speciali",
							value: n,
							onChange: (e) => r(e.target.value),
							className: "h-9 max-w-xs flex-1"
						}),
						/* @__PURE__ */ (0, J.jsx)(oy, {
							id: "servizi-conteggio",
							variant: "neutro",
							className: "min-h-8 px-2.5",
							children: m
						}),
						/* @__PURE__ */ (0, J.jsx)(ny, {
							type: "button",
							variant: "secondary",
							size: "sm",
							id: "servizi-ricarica",
							onClick: l,
							children: "Ricarica"
						})
					]
				}),
				/* @__PURE__ */ (0, J.jsx)("p", {
					id: "servizi-origine",
					className: "mt-2.5 text-[12.5px] text-muted-foreground",
					children: a
				}),
				/* @__PURE__ */ (0, J.jsx)("p", {
					id: "servizi-cerca-nota",
					className: "mt-1 text-[12.5px] text-muted-foreground",
					children: _
				}),
				/* @__PURE__ */ (0, J.jsx)("div", {
					id: "servizi-lista",
					className: "mt-3 space-y-3",
					children: e.length ? e.map((e, t) => {
						let n = !!h && T6(e).indexOf(h) === -1;
						return /* @__PURE__ */ (0, J.jsxs)("details", {
							className: "servizio group rounded-xl border bg-card shadow-xs",
							"data-indice": t,
							hidden: n,
							children: [/* @__PURE__ */ (0, J.jsxs)("summary", {
								className: "flex cursor-pointer list-none items-center gap-3 px-4 py-3 select-none [&::-webkit-details-marker]:hidden",
								children: [
									/* @__PURE__ */ (0, J.jsx)(j, {
										className: "size-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-90",
										"aria-hidden": "true"
									}),
									/* @__PURE__ */ (0, J.jsx)("span", {
										className: "badge inline-grid size-7 shrink-0 place-items-center rounded-md text-xs font-bold text-white",
										style: { backgroundColor: e.color },
										children: e.badge
									}),
									/* @__PURE__ */ (0, J.jsx)("span", {
										className: "spazio min-w-0 flex-1 truncate text-sm font-medium",
										children: e.name
									}),
									e.enabled ? null : /* @__PURE__ */ (0, J.jsx)("span", {
										className: "spento text-xs font-medium text-destructive",
										children: "spento"
									})
								]
							}), /* @__PURE__ */ (0, J.jsxs)("div", {
								className: "corpo space-y-3 border-t px-4 py-4",
								children: [
									/* @__PURE__ */ (0, J.jsxs)("div", {
										className: "grid grid-cols-2 items-end gap-3 sm:grid-cols-4",
										children: [
											/* @__PURE__ */ (0, J.jsxs)("label", {
												className: "flex min-h-10 items-center gap-2 text-sm font-medium",
												children: [/* @__PURE__ */ (0, J.jsx)("input", {
													type: "checkbox",
													"data-campo": "enabled",
													className: N6,
													checked: e.enabled === !0,
													onChange: (e) => v(t, "enabled", e.target.checked)
												}), "Attivo"]
											}),
											/* @__PURE__ */ (0, J.jsx)($, {
												label: "ID",
												children: /* @__PURE__ */ (0, J.jsx)(ry, {
													"data-campo": "id",
													maxLength: 32,
													value: e.id,
													onChange: (e) => v(t, "id", e.target.value)
												})
											}),
											/* @__PURE__ */ (0, J.jsx)($, {
												label: "Badge",
												children: /* @__PURE__ */ (0, J.jsx)(ry, {
													"data-campo": "badge",
													maxLength: 2,
													value: e.badge,
													onChange: (e) => v(t, "badge", e.target.value)
												})
											}),
											/* @__PURE__ */ (0, J.jsx)($, {
												label: "Colore",
												children: /* @__PURE__ */ (0, J.jsx)("input", {
													"data-campo": "color",
													type: "color",
													value: e.color,
													onChange: (e) => v(t, "color", e.target.value),
													className: "h-10 w-full cursor-pointer rounded-md border border-input bg-background p-1 shadow-xs"
												})
											})
										]
									}),
									/* @__PURE__ */ (0, J.jsx)($, {
										label: "Nome",
										children: /* @__PURE__ */ (0, J.jsx)(ry, {
											"data-campo": "name",
											maxLength: 60,
											value: e.name,
											onChange: (e) => v(t, "name", e.target.value)
										})
									}),
									/* @__PURE__ */ (0, J.jsxs)("div", {
										className: "grid gap-3 sm:grid-cols-2",
										children: [/* @__PURE__ */ (0, J.jsx)($, {
											label: "Dal (MM-GG)",
											children: /* @__PURE__ */ (0, J.jsx)(ry, {
												"data-campo": "from",
												maxLength: 5,
												value: e.from,
												onChange: (e) => v(t, "from", e.target.value)
											})
										}), /* @__PURE__ */ (0, J.jsx)($, {
											label: "Al (MM-GG)",
											children: /* @__PURE__ */ (0, J.jsx)(ry, {
												"data-campo": "to",
												maxLength: 5,
												value: e.to,
												onChange: (e) => v(t, "to", e.target.value)
											})
										})]
									}),
									/* @__PURE__ */ (0, J.jsx)($, {
										label: "Nota pubblica",
										children: /* @__PURE__ */ (0, J.jsx)(W6, {
											"data-campo": "note",
											maxLength: 220,
											value: e.note,
											onChange: (e) => v(t, "note", e.target.value)
										})
									}),
									/* @__PURE__ */ (0, J.jsxs)("div", {
										className: "grid gap-3 sm:grid-cols-3",
										children: [
											/* @__PURE__ */ (0, J.jsx)($, {
												label: "Destinazione",
												children: /* @__PURE__ */ (0, J.jsx)(ry, {
													"data-campo": "destination",
													maxLength: 80,
													value: e.destination,
													onChange: (e) => v(t, "destination", e.target.value)
												})
											}),
											/* @__PURE__ */ (0, J.jsx)($, {
												label: "Origine",
												children: /* @__PURE__ */ (0, J.jsx)(ry, {
													"data-campo": "origin",
													maxLength: 80,
													value: e.origin,
													onChange: (e) => v(t, "origin", e.target.value)
												})
											}),
											/* @__PURE__ */ (0, J.jsx)($, {
												label: "Fermata di origine",
												children: /* @__PURE__ */ (0, J.jsx)(ry, {
													"data-campo": "originStop",
													maxLength: 24,
													value: e.originStop,
													onChange: (e) => v(t, "originStop", e.target.value)
												})
											})
										]
									}),
									/* @__PURE__ */ (0, J.jsx)($, {
										label: "Parole chiave (separate da virgola)",
										children: /* @__PURE__ */ (0, J.jsx)(ry, {
											"data-campo": "keywords",
											value: e.keywords,
											onChange: (e) => v(t, "keywords", e.target.value)
										})
									}),
									/* @__PURE__ */ (0, J.jsx)($, {
										label: "Fermate: «all» oppure ID separati da virgola",
										children: /* @__PURE__ */ (0, J.jsx)(ry, {
											"data-campo": "stops",
											value: e.stops,
											onChange: (e) => v(t, "stops", e.target.value)
										})
									}),
									/* @__PURE__ */ (0, J.jsxs)("details", {
										className: "avanzate rounded-lg border bg-muted/30 px-3 py-2",
										children: [/* @__PURE__ */ (0, J.jsx)("summary", {
											className: "cursor-pointer py-1 text-sm text-muted-foreground",
											children: "Fermata di destinazione (facoltativa)"
										}), /* @__PURE__ */ (0, J.jsxs)("div", {
											className: "mt-2 space-y-3",
											children: [/* @__PURE__ */ (0, J.jsxs)("div", {
												className: "grid gap-3 sm:grid-cols-4",
												children: [
													/* @__PURE__ */ (0, J.jsx)($, {
														label: "ID fermata",
														children: /* @__PURE__ */ (0, J.jsx)(ry, {
															"data-ds": "id",
															maxLength: 32,
															value: e.dsId,
															onChange: (e) => v(t, "dsId", e.target.value)
														})
													}),
													/* @__PURE__ */ (0, J.jsx)($, {
														label: "Nome",
														children: /* @__PURE__ */ (0, J.jsx)(ry, {
															"data-ds": "nome",
															maxLength: 80,
															value: e.dsNome,
															onChange: (e) => v(t, "dsNome", e.target.value)
														})
													}),
													/* @__PURE__ */ (0, J.jsx)($, {
														label: "Tipo",
														children: /* @__PURE__ */ (0, J.jsxs)(U6, {
															"data-ds": "tipo",
															value: e.dsTipo,
															onChange: (e) => v(t, "dsTipo", e.target.value),
															children: [
																/* @__PURE__ */ (0, J.jsx)("option", {
																	value: "bus",
																	children: "Bus"
																}),
																/* @__PURE__ */ (0, J.jsx)("option", {
																	value: "treno",
																	children: "Treno"
																}),
																/* @__PURE__ */ (0, J.jsx)("option", {
																	value: "entrambi",
																	children: "Entrambi"
																})
															]
														})
													}),
													/* @__PURE__ */ (0, J.jsx)($, {
														label: "Zona",
														children: /* @__PURE__ */ (0, J.jsx)(ry, {
															"data-ds": "zona",
															maxLength: 8,
															value: e.dsZona,
															onChange: (e) => v(t, "dsZona", e.target.value)
														})
													})
												]
											}), /* @__PURE__ */ (0, J.jsxs)("div", {
												className: "grid gap-3 sm:grid-cols-3",
												children: [
													/* @__PURE__ */ (0, J.jsx)($, {
														label: "Latitudine",
														children: /* @__PURE__ */ (0, J.jsx)(ry, {
															"data-ds": "lat",
															inputMode: "decimal",
															value: e.dsLat,
															onChange: (e) => v(t, "dsLat", e.target.value)
														})
													}),
													/* @__PURE__ */ (0, J.jsx)($, {
														label: "Longitudine",
														children: /* @__PURE__ */ (0, J.jsx)(ry, {
															"data-ds": "lon",
															inputMode: "decimal",
															value: e.dsLon,
															onChange: (e) => v(t, "dsLon", e.target.value)
														})
													}),
													/* @__PURE__ */ (0, J.jsx)($, {
														label: "Indirizzo",
														children: /* @__PURE__ */ (0, J.jsx)(ry, {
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
									/* @__PURE__ */ (0, J.jsxs)("div", {
										className: "corse rounded-lg border p-3",
										children: [/* @__PURE__ */ (0, J.jsxs)("div", {
											className: "flex items-center justify-between gap-2",
											children: [/* @__PURE__ */ (0, J.jsx)("b", {
												className: "text-sm",
												children: "Corse simboliche"
											}), /* @__PURE__ */ (0, J.jsx)(ny, {
												type: "button",
												variant: "secondary",
												size: "sm",
												"data-aggiungi-corsa": !0,
												onClick: () => b(t),
												children: "+ Corsa"
											})]
										}), /* @__PURE__ */ (0, J.jsx)("div", {
											"data-corse": !0,
											className: "space-y-3",
											children: (e.runs || []).map((e, n) => /* @__PURE__ */ (0, J.jsxs)("div", {
												className: ey("corsa mt-3 space-y-2 rounded-lg border bg-card p-3"),
												"data-corsa": n,
												children: [
													/* @__PURE__ */ (0, J.jsxs)("div", {
														className: "flex items-center justify-between gap-2",
														children: [/* @__PURE__ */ (0, J.jsxs)("span", {
															className: "text-xs font-medium text-muted-foreground",
															children: ["Corsa ", n + 1]
														}), /* @__PURE__ */ (0, J.jsx)(ny, {
															type: "button",
															variant: "ghost",
															size: "sm",
															className: "text-destructive hover:bg-destructive/10 hover:text-destructive",
															"data-rimuovi-corsa": !0,
															onClick: () => x(t, n),
															children: "Rimuovi"
														})]
													}),
													/* @__PURE__ */ (0, J.jsxs)("div", {
														className: "grid gap-3 sm:grid-cols-2",
														children: [/* @__PURE__ */ (0, J.jsx)($, {
															label: "Partenza (MM-GGTHH:MM)",
															children: /* @__PURE__ */ (0, J.jsx)(ry, {
																"data-corsa-campo": "departure",
																maxLength: 11,
																value: e.departure,
																onChange: (e) => y(t, n, "departure", e.target.value)
															})
														}), /* @__PURE__ */ (0, J.jsx)($, {
															label: "Arrivo (HH:MM)",
															children: /* @__PURE__ */ (0, J.jsx)(ry, {
																"data-corsa-campo": "arrivo",
																maxLength: 5,
																value: e.arrivo,
																onChange: (e) => y(t, n, "arrivo", e.target.value)
															})
														})]
													}),
													/* @__PURE__ */ (0, J.jsx)($, {
														label: "Nota corsa",
														children: /* @__PURE__ */ (0, J.jsx)(ry, {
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
									/* @__PURE__ */ (0, J.jsx)("p", { children: /* @__PURE__ */ (0, J.jsx)(ny, {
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
					}) : /* @__PURE__ */ (0, J.jsx)("p", {
						className: "text-[12.5px] text-muted-foreground",
						children: "Nessun servizio. Aggiungine uno per iniziare."
					})
				})
			]
		}),
		/* @__PURE__ */ (0, J.jsxs)("div", {
			className: "barra-salva mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-card px-4 py-3 shadow-md",
			children: [/* @__PURE__ */ (0, J.jsx)("span", {
				id: "servizi-modifiche",
				className: ey("text-sm", d ? "modificato font-medium text-att" : "text-muted-foreground"),
				children: d ? "Ci sono modifiche da salvare" : "Nessuna modifica da salvare"
			}), /* @__PURE__ */ (0, J.jsx)("span", {
				className: "barra-salva-azioni flex flex-wrap items-center gap-2",
				children: /* @__PURE__ */ (0, J.jsx)(ny, {
					type: "button",
					id: "servizi-salva",
					disabled: o || !d,
					onClick: c,
					children: "Salva servizi"
				})
			})]
		}),
		/* @__PURE__ */ (0, J.jsx)(A6, {
			id: "servizi-esito",
			esito: s,
			className: "mt-2.5"
		})
	] });
}
// src/admin/Notifica.jsx
function q6({ notifica: e, setNotifica: t, quadro: n, notifiche: r, esito: i, inviando: a, onInvia: o, onAggiorna: s, onSvuota: c }) {
	let l = !n || !!(n.sistema && n.sistema.vapid), u = n ? Q(n.push && n.push.iscritti) : null, d = e.titolo.trim(), f = e.testo.trim(), p = e.linea.trim(), m = e.fermata.trim(), h = [];
	p && h.push("Linea " + p), m && h.push("Fermata " + m);
	let g = (h.length ? h.join(" · ") + " · " : "") + "Muovi Bologna · adesso", _ = (e, n) => {
		t((t) => ({
			...t,
			[e]: n
		}));
	};
	return /* @__PURE__ */ (0, J.jsxs)("section", { children: [
		/* @__PURE__ */ (0, J.jsx)(O6, {
			occhiello: "Notifica a tutti",
			titolo: "Invia un messaggio ai telefoni",
			azione: /* @__PURE__ */ (0, J.jsx)(oy, {
				id: "notifica-destinatari",
				variant: "soft",
				children: u == null ? "Destinatari: –" : "Destinatari: " + u
			}),
			children: /* @__PURE__ */ (0, J.jsx)(k6, { children: "Il testo arriva a ogni telefono iscritto, anche ad app chiusa. Parte subito: non si può annullare." })
		}),
		/* @__PURE__ */ (0, J.jsxs)("div", {
			className: "grid gap-4 lg:grid-cols-2",
			children: [/* @__PURE__ */ (0, J.jsxs)(P6, {
				className: "p-5",
				children: [
					/* @__PURE__ */ (0, J.jsx)("h3", {
						className: "text-sm font-semibold",
						children: "Componi il messaggio"
					}),
					/* @__PURE__ */ (0, J.jsxs)("form", {
						id: "form-notifica",
						className: "mt-3 space-y-3",
						onSubmit: o,
						children: [
							/* @__PURE__ */ (0, J.jsx)($, {
								label: "Titolo",
								extra: /* @__PURE__ */ (0, J.jsxs)("span", {
									id: "notifica-titolo-conteggio",
									className: "text-xs font-normal tabular-nums text-muted-foreground",
									children: [e.titolo.length, "/120"]
								}),
								children: /* @__PURE__ */ (0, J.jsx)(ry, {
									id: "notifica-titolo",
									maxLength: 120,
									required: !0,
									value: e.titolo,
									onChange: (e) => _("titolo", e.target.value)
								})
							}),
							/* @__PURE__ */ (0, J.jsx)($, {
								label: "Testo",
								extra: /* @__PURE__ */ (0, J.jsxs)("span", {
									id: "notifica-testo-conteggio",
									className: "text-xs font-normal tabular-nums text-muted-foreground",
									children: [e.testo.length, "/220"]
								}),
								children: /* @__PURE__ */ (0, J.jsx)(W6, {
									id: "notifica-testo",
									maxLength: 220,
									value: e.testo,
									onChange: (e) => _("testo", e.target.value)
								})
							}),
							/* @__PURE__ */ (0, J.jsxs)("div", {
								className: "grid gap-3 sm:grid-cols-2",
								children: [/* @__PURE__ */ (0, J.jsx)($, {
									label: "Fermata (facoltativa)",
									children: /* @__PURE__ */ (0, J.jsx)(ry, {
										id: "notifica-fermata",
										maxLength: 24,
										placeholder: "es. 100",
										value: e.fermata,
										onChange: (e) => _("fermata", e.target.value)
									})
								}), /* @__PURE__ */ (0, J.jsx)($, {
									label: "Linea (facoltativa)",
									children: /* @__PURE__ */ (0, J.jsx)(ry, {
										id: "notifica-linea",
										maxLength: 8,
										placeholder: "es. 25",
										value: e.linea,
										onChange: (e) => _("linea", e.target.value)
									})
								})]
							}),
							/* @__PURE__ */ (0, J.jsx)("p", {
								className: "pt-1",
								children: /* @__PURE__ */ (0, J.jsx)(ny, {
									type: "submit",
									id: "notifica-invia",
									disabled: !l || a,
									children: "Invia a tutti"
								})
							})
						]
					}),
					/* @__PURE__ */ (0, J.jsx)(A6, {
						id: "notifica-esito",
						esito: i,
						className: "mt-2"
					})
				]
			}), /* @__PURE__ */ (0, J.jsxs)(P6, {
				className: "p-5",
				children: [
					/* @__PURE__ */ (0, J.jsx)("h3", {
						className: "text-sm font-semibold",
						children: "Anteprima sul telefono"
					}),
					/* @__PURE__ */ (0, J.jsxs)("div", {
						className: "anteprima-push mt-3 flex gap-3 rounded-xl border bg-muted p-3.5",
						children: [/* @__PURE__ */ (0, J.jsx)("div", {
							className: "push-icona grid size-10 shrink-0 place-items-center rounded-lg bg-primary text-sm font-bold text-primary-foreground",
							children: "MB"
						}), /* @__PURE__ */ (0, J.jsxs)("div", {
							className: "min-w-0",
							children: [
								/* @__PURE__ */ (0, J.jsx)("b", {
									id: "notifica-anteprima-titolo",
									className: "block text-sm font-semibold",
									children: d || "Titolo della notifica"
								}),
								/* @__PURE__ */ (0, J.jsx)("p", {
									id: "notifica-anteprima-testo",
									className: "text-sm text-muted-foreground",
									children: f || "Qui compare il testo del messaggio."
								}),
								/* @__PURE__ */ (0, J.jsx)("span", {
									id: "notifica-anteprima-meta",
									className: "meta text-xs text-muted-foreground",
									children: g
								})
							]
						})]
					}),
					/* @__PURE__ */ (0, J.jsx)(k6, { children: "L'anteprima non viene inviata. Il messaggio reale parte solo con «Invia a tutti»." }),
					/* @__PURE__ */ (0, J.jsx)("p", {
						id: "notifica-avviso",
						hidden: l,
						className: "avviso mt-3 rounded-xl border border-att-bordo bg-att-sfondo px-3 py-2 text-sm text-att",
						children: l ? "" : "Le notifiche push non sono configurate: manca la chiave VAPID nel Worker. L'invio non può partire."
					})
				]
			})]
		}),
		/* @__PURE__ */ (0, J.jsxs)(P6, {
			className: "mt-4 p-5",
			children: [/* @__PURE__ */ (0, J.jsxs)("div", {
				className: "testa-sezione flex flex-wrap items-center justify-between gap-2",
				children: [/* @__PURE__ */ (0, J.jsx)("h3", {
					className: "text-sm font-semibold",
					children: "Storico invii"
				}), /* @__PURE__ */ (0, J.jsxs)("span", {
					className: "flex flex-wrap items-center gap-2",
					children: [/* @__PURE__ */ (0, J.jsx)(ny, {
						type: "button",
						variant: "secondary",
						size: "sm",
						id: "storico-aggiorna",
						onClick: s,
						children: "Aggiorna"
					}), /* @__PURE__ */ (0, J.jsx)(ny, {
						type: "button",
						variant: "secondary",
						size: "sm",
						id: "storico-svuota",
						onClick: c,
						children: "Vuota"
					})]
				})]
			}), /* @__PURE__ */ (0, J.jsx)("div", {
				id: "notifiche-storico",
				className: "storico mt-3",
				children: /* @__PURE__ */ (0, J.jsx)(j6, { elenco: r })
			})]
		})
	] });
}
// src/admin/Dati.jsx
function J6({ quadro: e }) {
	let t = e || {}, n = t.dati || {}, r = n.conteggi || {}, i = t.sistema || {}, a = n.salute || {}, o = D6(e), s = o.indexOf("urgente") !== -1, c = e ? s ? "Da controllare" : o.length ? "Da verificare" : "Dati in ordine" : "Caricamento…", l = e ? s ? "urgente" : o.length ? "attenzione" : "ok" : "ok", u = [
		["Versione dataset", n.versione || "–"],
		["Data dataset", n.data ? c6(n.data) : "–"],
		["Giorni dall'aggiornamento", n.giorni == null ? "–" : n.giorni],
		["Fermate", r.fermate],
		["Linee", r.linee],
		["Corse", r.corse],
		["Forme", r.forme],
		["Indirizzi", r.indirizzi],
		["File pubblicati", n.file && n.file.totale],
		["Byte totali", l6(n.file && n.file.byte)]
	], d = [
		["Differenze fermate", a.differenze],
		["Linee senza corse", a.lineeSenzaCorse],
		["Linee GTFS assenti", a.lineeGtfsAssenti],
		["Avvisi attivi", n.avvisi && n.avvisi.totale],
		["Notizie", n.notizie && n.notizie.totale],
		["Accessibilità note", n.accessibilita && n.accessibilita.noti],
		["Accessibilità sconosciute", n.accessibilita && n.accessibilita.sconosciute],
		["Stati accessibilità live", n.accessibilitaLive && n.accessibilitaLive.totale]
	].map((e) => [e[0], Q(e[1])]), f = [
		["VAPID", i.vapid ? "Configurate" : "Mancanti"],
		["Password admin", i.admin ? "Configurata" : "Mancante"],
		["Origini consentite", Array.isArray(i.origin) ? i.origin.join(", ") || "Nessuna" : "–"],
		["Configurazione salvata", i.configAggiornato ? o6(i.configAggiornato) : "Mai"],
		["Servizi salvati", i.serviziAggiornato ? o6(i.serviziAggiornato) : "File incluso"]
	];
	return /* @__PURE__ */ (0, J.jsxs)("section", { children: [
		/* @__PURE__ */ (0, J.jsx)(O6, {
			occhiello: "Dati e sistema",
			titolo: "Salute della piattaforma",
			azione: /* @__PURE__ */ (0, J.jsxs)(oy, {
				id: "dati-giudizio",
				variant: l,
				className: "min-h-[30px] px-2.5 text-xs",
				children: [/* @__PURE__ */ (0, J.jsx)("span", {
					className: "inline-block size-1.5 rounded-full bg-current",
					"aria-hidden": "true"
				}), c]
			}),
			children: /* @__PURE__ */ (0, J.jsx)(k6, { children: "Conteggi, pubblicazione e controlli automatici. I valori arrivano dal Worker e dai file pubblicati." })
		}),
		/* @__PURE__ */ (0, J.jsxs)("div", {
			className: "grid gap-4 lg:grid-cols-2",
			children: [/* @__PURE__ */ (0, J.jsxs)(P6, {
				className: "p-5",
				children: [
					/* @__PURE__ */ (0, J.jsx)("h3", {
						className: "text-sm font-semibold",
						children: "Dataset"
					}),
					/* @__PURE__ */ (0, J.jsx)("div", {
						id: "dati-stato",
						className: "dettagli mt-2.5",
						children: e ? /* @__PURE__ */ (0, J.jsx)(M6, { voci: u }) : null
					}),
					/* @__PURE__ */ (0, J.jsx)(k6, { children: "La data è quella dell'ultimo aggiornamento del dataset." })
				]
			}), /* @__PURE__ */ (0, J.jsxs)(P6, {
				className: "p-5",
				children: [
					/* @__PURE__ */ (0, J.jsx)("h3", {
						className: "text-sm font-semibold",
						children: "Salute del dataset"
					}),
					/* @__PURE__ */ (0, J.jsx)("div", {
						id: "dati-salute",
						className: "dettagli mt-2.5",
						children: e ? /* @__PURE__ */ (0, J.jsx)(M6, { voci: d }) : null
					}),
					/* @__PURE__ */ (0, J.jsxs)(k6, { children: [
						"«Linee senza corse» e «linee GTFS assenti» sono controlli del report generato da",
						" ",
						/* @__PURE__ */ (0, J.jsx)("code", {
							className: "rounded bg-muted px-1 py-0.5 font-mono text-[11px]",
							children: "scripts/verifica-linee.js"
						}),
						"."
					] })
				]
			})]
		}),
		/* @__PURE__ */ (0, J.jsxs)(P6, {
			className: "mt-4 p-5",
			children: [/* @__PURE__ */ (0, J.jsx)("h3", {
				className: "text-sm font-semibold",
				children: "Sistema"
			}), /* @__PURE__ */ (0, J.jsx)("div", {
				id: "sistema-dettagli",
				className: "dettagli mt-2.5",
				children: e ? /* @__PURE__ */ (0, J.jsx)(M6, { voci: f }) : null
			})]
		})
	] });
}
// src/admin/AdminApp.jsx
var Y6 = [
	{
		id: "panoramica",
		etichetta: "Panoramica",
		Icona: M
	},
	{
		id: "config",
		etichetta: "Configurazione",
		Icona: N
	},
	{
		id: "servizi",
		etichetta: "Servizi speciali",
		Icona: ce
	},
	{
		id: "notifica",
		etichetta: "Notifica a tutti",
		Icona: oe
	},
	{
		id: "dati",
		etichetta: "Dati e sistema",
		Icona: de
	}
], X6 = {
	testo: "",
	errore: !1
};
function Z6() {
	let [e, t] = b.useState(!1), [n, r] = b.useState(() => m6()), [i, a] = b.useState(null), [o, s] = b.useState({
		accesso: X6,
		stato: X6,
		config: X6,
		servizi: X6,
		notifica: X6
	}), [c, l] = b.useState({
		valore: "",
		mostra: !1,
		controllo: !1
	}), [u, d] = b.useState(!1), [f, p] = b.useState(h6), [m, h] = b.useState(null), [g, _] = b.useState(!1), [v, y] = b.useState([]), [x, S] = b.useState(null), [C, w] = b.useState("Caricamento…"), [T, E] = b.useState(""), [D, O] = b.useState(!1), [ee, te] = b.useState({
		titolo: "",
		testo: "",
		fermata: "",
		linea: ""
	}), [ne, re] = b.useState(!1), [ie, ae] = b.useState(null), k = b.useRef(0), A = b.useRef({
		quadro: null,
		config: null,
		servizi: null
	}), oe = b.useRef(0), se = m !== null && JSON.stringify(_6(f)) !== m, ce = x !== null && JSON.stringify(S6(v)) !== x, le = E6(i), j = le.some((e) => e.livello === "urgente"), ue = le.some((e) => e.livello === "attenzione"), de = i ? j ? "Da controllare" : ue ? "Attenzione" : "Tutto ok" : "Caricamento…", fe = i ? j ? "urgente" : ue ? "attenzione" : "ok" : "ok", M = (e, t, n) => {
		s((r) => ({
			...r,
			[e]: {
				testo: t || "",
				errore: !!n
			}
		}));
	};
	function pe(e) {
		d6(""), k.current += 1, A.current = {
			quadro: null,
			config: null,
			servizi: null
		}, oe.current += 1, t(!1), a(null), p(h6()), h(null), _(!1), y([]), S(null), w("Caricamento…"), E(""), O(!1), te({
			titolo: "",
			testo: "",
			fermata: "",
			linea: ""
		}), re(!1), ae(null), d(!1), l({
			valore: "",
			mostra: !1,
			controllo: !1
		}), s({
			accesso: {
				testo: e || "",
				errore: !1
			},
			stato: X6,
			config: X6,
			servizi: X6,
			notifica: X6
		});
	}
	function he(e) {
		if (r(e), location.hash !== "#" + e) try {
			history.replaceState(null, "", "#" + e);
		} catch {}
	}
	function _e(e, t) {
		n6.indexOf(e) === -1 && (e = "panoramica"), he(e), t && ((e === "panoramica" || e === "dati") && ye(), e === "config" && !se && m === null && be(), e === "servizi" && !ce && x === null && xe(), e === "notifica" && Se());
	}
	function N(e) {
		_e(e, !0), window.setTimeout(() => {
			let t = document.getElementById("tab-" + e);
			t && t.focus();
		}, 0);
	}
	function P() {
		k.current += 1, t(!0), he(m6()), ve();
	}
	async function ve() {
		d(!0);
		try {
			await Promise.all([
				ye(),
				be(),
				xe(),
				Se()
			]);
		} finally {
			d(!1);
		}
	}
	async function ye() {
		if (A.current.quadro) return;
		let e = {};
		A.current.quadro = e;
		let t = k.current;
		try {
			let e = await p6("/admin/quadro", { timeout: 3e4 });
			if (t !== k.current) return;
			if (e.stato === 401) {
				pe("Password non più valida: rientra.");
				return;
			}
			if (e.stato !== 200 || !e.dati) {
				M("stato", f6(e.stato), !0);
				return;
			}
			a(e.dati), M("stato", "");
		} finally {
			A.current.quadro === e && (A.current.quadro = null);
		}
	}
	async function be() {
		if (A.current.config) return;
		let e = {};
		A.current.config = e;
		let t = k.current;
		try {
			let e = await p6("/admin/config");
			if (t !== k.current) return;
			if (e.stato === 401) {
				pe("Password non più valida: rientra.");
				return;
			}
			if (e.stato !== 200 || !e.dati) {
				M("config", f6(e.stato), !0);
				return;
			}
			let n = g6(e.dati.config || e.dati);
			p(n), h(JSON.stringify(_6(n))), M("config", "");
		} finally {
			A.current.config === e && (A.current.config = null);
		}
	}
	async function xe() {
		if (A.current.servizi) return;
		let e = {};
		A.current.servizi = e;
		let t = k.current;
		try {
			let e = await p6("/admin/servizi");
			if (t !== k.current) return;
			if (e.stato === 401) {
				pe("Password non più valida: rientra.");
				return;
			}
			if (e.stato !== 200 || !e.dati) {
				w(f6(e.stato));
				return;
			}
			let n = Array.isArray(e.dati.servizi) ? e.dati.servizi : [], r = n.map(b6);
			y(r), w((e.dati.origine === "admin" ? "Salvati da questa pagina" + (e.dati.aggiornato ? " il " + o6(e.dati.aggiornato) : "") : "File incluso nell'app: il primo salvataggio crea la copia modificabile") + " · " + n.length + " " + a6(n.length, "servizio", "servizi")), S(JSON.stringify(S6(r))), M("servizi", "");
		} finally {
			A.current.servizi === e && (A.current.servizi = null);
		}
	}
	async function Se() {
		let e = ++oe.current, t = k.current, n = await p6("/admin/notifiche");
		t === k.current && e === oe.current && (n.stato === 401 ? pe("Password non più valida: rientra.") : n.stato === 200 && n.dati && ae(Array.isArray(n.dati.notifiche) ? n.dati.notifiche : []));
	}
	async function Ce(e) {
		e.preventDefault();
		let t = c.valore.trim();
		if (!t) return;
		l((e) => ({
			...e,
			controllo: !0
		})), M("accesso", "Controllo…");
		let n = await p6("/admin/login", {
			metodo: "POST",
			corpo: { password: t },
			password: ""
		});
		l((e) => ({
			...e,
			controllo: !1
		})), n.stato === 200 ? (d6(t), M("accesso", ""), P()) : M("accesso", f6(n.stato), !0);
	}
	function we() {
		(!se && !ce || window.confirm("Ci sono modifiche non salvate. Ricaricare i dati e perderle?")) && ve();
	}
	async function Te() {
		let e = _6(f);
		if (e.banner.attivo && !e.banner.testo) {
			M("config", "Scrivi il testo del messaggio globale.", !0);
			return;
		}
		if (e.manutenzione.attiva && !e.manutenzione.testo) {
			M("config", "Scrivi il testo della manutenzione.", !0);
			return;
		}
		_(!0), M("config", "Salvo…");
		let t = k.current;
		try {
			let n = await p6("/admin/config", {
				metodo: "PUT",
				corpo: { config: e }
			});
			if (t !== k.current) return;
			if (n.stato === 401) {
				pe("Password non più valida: rientra.");
				return;
			}
			if (n.stato !== 200) {
				M("config", f6(n.stato), !0);
				return;
			}
			let r = g6(n.dati && n.dati.config ? n.dati.config : e);
			p(r), h(JSON.stringify(_6(r))), M("config", "Salvato. L'app lo applica alla prossima apertura."), ye();
		} finally {
			_(!1);
		}
	}
	function Ee() {
		if (!se || window.confirm("Annullare le modifiche non salvate?")) {
			if (m !== null) try {
				p(JSON.parse(m));
			} catch {
				p(h6());
			}
			else {
				let e = h6();
				p(e), h(JSON.stringify(_6(e)));
			}
			M("config", "");
		}
	}
	async function De() {
		let e = S6(v);
		if (!C6(e)) {
			M("servizi", "Controlla ID univoci, date MM-GG, corse MM-GGTHH:MM e coordinate della fermata.", !0);
			return;
		}
		O(!0), M("servizi", "Salvo…");
		let t = k.current;
		try {
			let n = await p6("/admin/servizi", {
				metodo: "PUT",
				corpo: { servizi: e }
			});
			if (t !== k.current) return;
			if (n.stato === 401) {
				pe("Password non più valida: rientra.");
				return;
			}
			if (n.stato !== 200) {
				M("servizi", f6(n.stato), !0);
				return;
			}
			S(JSON.stringify(e)), M("servizi", "Salvato. L'app lo usa alla prossima apertura."), ye();
		} finally {
			O(!1);
		}
	}
	function Oe() {
		(!ce || window.confirm("Ci sono modifiche non salvate. Ricaricare i servizi e perderle?")) && xe();
	}
	function ke() {
		y((e) => [...e, w6(e)]);
	}
	function Ae(e) {
		e.preventDefault();
		let t = ee.titolo.trim();
		t && (i && i.sistema && !i.sistema.vapid ? M("notifica", "Le notifiche push non sono configurate: manca la chiave VAPID.", !0) : window.confirm("Inviare la notifica a tutti gli iscritti? Non si può annullare.") && je({
			titolo: t,
			corpo: ee.testo.trim(),
			fermata: ee.fermata.trim(),
			linea: ee.linea.trim()
		}));
	}
	async function je(e) {
		re(!0);
		let t = "admin-" + Date.now(), n = k.current, r = 0, i = 0, a = 0, o = null, s = 0;
		try {
			do {
				let c = Object.assign({ tag: t }, e);
				o && (c.cursore = o);
				let l = await p6("/admin/notifica", {
					metodo: "POST",
					corpo: c
				});
				if (n !== k.current) return;
				if (l.stato === 401) {
					pe("Password non più valida: rientra.");
					return;
				}
				if (l.stato !== 200 || !l.dati) {
					M("notifica", f6(l.stato), !0);
					return;
				}
				r += l.dati.inviati || 0, i += l.dati.falliti || 0, a += l.dati.rimossi || 0, o = l.dati.cursore || null, s += 1, M("notifica", "Inviati " + r + "…");
			} while (o && s < 200);
			if (M("notifica", "Fatto: " + r + " inviate, " + i + " fallite" + (a ? ", " + a + " iscrizioni scadute rimosse" : "") + "." + (o ? " Restano altri iscritti: premi di nuovo per continuare." : "")), te({
				titolo: "",
				testo: "",
				fermata: "",
				linea: ""
			}), await p6("/admin/notifiche", {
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
			}), n !== k.current) return;
			Se(), ye();
		} finally {
			re(!1);
		}
	}
	async function Me() {
		if (!window.confirm("Svuotare lo storico delle notifiche? I telefoni non cambiano.")) return;
		let e = k.current, t = await p6("/admin/notifiche", { metodo: "DELETE" });
		e === k.current && (t.stato === 401 ? pe("Password non più valida: rientra.") : t.stato === 200 ? (ae([]), M("notifica", "Storico svuotato.")) : M("notifica", f6(t.stato), !0));
	}
	return b.useEffect(() => {
		if (!u6()) return;
		let e = !0;
		return (async () => {
			let t = await p6("/admin/stato");
			e && (t.stato === 200 ? P() : t.stato === 401 ? pe("La password non è più valida: rientra.") : t.stato === 0 && M("accesso", f6(0), !0));
		})(), () => {
			e = !1;
		};
	}, []), b.useEffect(() => {
		if (!e || n !== "panoramica") return;
		let t = window.setInterval(() => {
			document.visibilityState === "visible" && ye();
		}, r6);
		return () => window.clearInterval(t);
	}, [e, n]), /* @__PURE__ */ (0, J.jsxs)(J.Fragment, { children: [/* @__PURE__ */ (0, J.jsx)("header", {
		className: "barra-superiore sticky top-0 z-30 border-b bg-card text-card-foreground",
		children: /* @__PURE__ */ (0, J.jsxs)("div", {
			className: "mx-auto flex max-w-[1220px] flex-wrap items-center justify-between gap-4 px-5 py-2.5",
			children: [/* @__PURE__ */ (0, J.jsxs)("div", {
				className: "marchio flex min-w-0 items-center gap-3",
				children: [/* @__PURE__ */ (0, J.jsx)("a", {
					className: "marchio-logo grid size-10 shrink-0 place-items-center rounded-md bg-primary text-sm font-extrabold tracking-wide text-primary-foreground no-underline",
					href: "./",
					"aria-label": "Torna all'app",
					children: "MB"
				}), /* @__PURE__ */ (0, J.jsxs)("div", {
					className: "min-w-0",
					children: [/* @__PURE__ */ (0, J.jsx)("a", {
						className: "marchio-app inline-flex min-h-6 items-center text-xs font-semibold text-muted-foreground no-underline hover:text-foreground",
						href: "./",
						children: "Muovi Bologna"
					}), /* @__PURE__ */ (0, J.jsx)("h1", {
						className: "mt-0.5 text-[19px] font-semibold leading-tight tracking-tight",
						children: "Centro di controllo"
					})]
				})]
			}), /* @__PURE__ */ (0, J.jsxs)("div", {
				id: "barra-azioni",
				hidden: !e,
				className: "barra-azioni flex flex-wrap items-center justify-end gap-2",
				children: [
					/* @__PURE__ */ (0, J.jsxs)(oy, {
						id: "stato-generale",
						role: "status",
						variant: fe,
						className: "min-h-[30px] px-2.5 text-xs",
						children: [/* @__PURE__ */ (0, J.jsx)("span", {
							className: "inline-block size-1.5 rounded-full bg-current",
							"aria-hidden": "true"
						}), de]
					}),
					/* @__PURE__ */ (0, J.jsx)("span", {
						id: "ultimo-aggiornamento",
						className: "ultimo-aggiornamento whitespace-nowrap text-[11.5px] text-muted-foreground",
						children: i && i.generato ? "Controllato alle " + s6(i.generato) : "Mai aggiornato"
					}),
					/* @__PURE__ */ (0, J.jsxs)(ny, {
						type: "button",
						variant: "secondary",
						size: "sm",
						id: "aggiorna-tutto",
						disabled: u,
						onClick: we,
						children: [/* @__PURE__ */ (0, J.jsx)(ge, {
							className: "size-3.5",
							"aria-hidden": "true"
						}), u ? "Aggiorno…" : "Aggiorna tutto"]
					}),
					/* @__PURE__ */ (0, J.jsxs)(ny, {
						type: "button",
						variant: "secondary",
						size: "sm",
						id: "esci",
						onClick: () => pe("Sei uscito."),
						children: [/* @__PURE__ */ (0, J.jsx)(me, {
							className: "size-3.5",
							"aria-hidden": "true"
						}), "Esci"]
					})
				]
			})]
		})
	}), /* @__PURE__ */ (0, J.jsxs)("main", {
		className: "contenitore mx-auto w-full max-w-[1220px] px-5 pb-12 pt-[22px]",
		children: [/* @__PURE__ */ (0, J.jsxs)("section", {
			id: "accesso",
			hidden: e,
			className: "accesso mx-auto mt-[7vh] w-full max-w-[440px] rounded-xl border bg-card p-6 text-card-foreground shadow-xs",
			children: [
				/* @__PURE__ */ (0, J.jsx)("div", {
					className: "accesso-marchio mb-4 grid size-11 place-items-center rounded-md bg-primary text-[15px] font-extrabold text-primary-foreground",
					children: "MB"
				}),
				/* @__PURE__ */ (0, J.jsx)("p", {
					className: "occhiello mb-1 text-[11px] font-bold uppercase tracking-[0.11em] text-rosso",
					children: "Area riservata"
				}),
				/* @__PURE__ */ (0, J.jsx)("h2", {
					className: "text-2xl font-semibold tracking-tight",
					children: "Centro di controllo"
				}),
				/* @__PURE__ */ (0, J.jsx)("p", {
					className: "nota mt-2 border-l-[3px] border-border pl-3 text-[13px] text-muted-foreground",
					children: "Qui puoi seguire il servizio, configurare l'app e inviare notifiche. La password è controllata dal Worker e non è scritta in questa pagina."
				}),
				/* @__PURE__ */ (0, J.jsxs)("form", {
					id: "form-accesso",
					autoComplete: "on",
					onSubmit: Ce,
					className: "mt-4",
					children: [
						/* @__PURE__ */ (0, J.jsx)(iy, {
							htmlFor: "password",
							className: "mb-1.5",
							children: "Password"
						}),
						/* @__PURE__ */ (0, J.jsxs)("div", {
							className: "campo-password flex items-stretch gap-2",
							children: [/* @__PURE__ */ (0, J.jsx)(ry, {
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
							}), /* @__PURE__ */ (0, J.jsx)(ny, {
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
						/* @__PURE__ */ (0, J.jsx)(k6, { children: "La password resta solo in questa scheda del browser. Alla chiusura sparisce." }),
						/* @__PURE__ */ (0, J.jsx)("p", {
							className: "mt-3.5",
							children: /* @__PURE__ */ (0, J.jsx)(ny, {
								type: "submit",
								id: "entra",
								disabled: c.controllo,
								children: "Entra"
							})
						})
					]
				}),
				/* @__PURE__ */ (0, J.jsx)(A6, {
					id: "esito-accesso",
					esito: o.accesso,
					className: "mt-3"
				})
			]
		}), e ? /* @__PURE__ */ (0, J.jsx)("div", {
			id: "pannello",
			children: /* @__PURE__ */ (0, J.jsx)(X3, {
				value: n,
				onValueChange: (e) => _e(e, !0),
				orientation: "vertical",
				children: /* @__PURE__ */ (0, J.jsxs)("div", {
					className: "guscio grid items-start gap-[22px] md:grid-cols-[205px_minmax(0,1fr)]",
					children: [/* @__PURE__ */ (0, J.jsxs)("aside", {
						className: "laterale min-w-0 md:sticky md:top-[74px]",
						children: [
							/* @__PURE__ */ (0, J.jsx)("p", {
								className: "etichetta-laterale mb-1.5 px-2 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground",
								children: "Sezioni"
							}),
							/* @__PURE__ */ (0, J.jsx)(Z3, {
								"aria-label": "Sezioni",
								className: "tabs flex h-auto w-full flex-col items-stretch gap-1 rounded-xl bg-muted p-1.5 max-md:grid max-md:grid-cols-2",
								children: Y6.map(({ id: e, etichetta: t, Icona: n }) => /* @__PURE__ */ (0, J.jsxs)(Q3, {
									id: "tab-" + e,
									"data-scheda": e,
									"aria-controls": "scheda-" + e,
									value: e,
									className: "h-auto w-full justify-start gap-2 rounded-md px-2.5 py-2 text-left text-[13.5px] font-semibold data-[state=active]:bg-background data-[state=active]:text-primary data-[state=active]:shadow-xs",
									children: [/* @__PURE__ */ (0, J.jsx)(n, {
										className: "size-4",
										"aria-hidden": "true"
									}), t]
								}, e))
							}),
							/* @__PURE__ */ (0, J.jsxs)("div", {
								className: "laterale-piede mt-4 hidden border-t pt-3 md:block",
								children: [/* @__PURE__ */ (0, J.jsx)("span", {
									className: "block text-[11px] text-muted-foreground",
									children: "Accesso rapido"
								}), /* @__PURE__ */ (0, J.jsx)("a", {
									href: "./",
									target: "_blank",
									rel: "noopener",
									className: "inline-flex min-h-8 items-center text-[12.5px] font-medium text-rosso",
									children: "Apri l'app ↗"
								})]
							})
						]
					}), /* @__PURE__ */ (0, J.jsxs)("div", {
						className: "contenuto min-w-0",
						children: [
							/* @__PURE__ */ (0, J.jsx)($3, {
								value: "panoramica",
								id: "scheda-panoramica",
								"aria-labelledby": "tab-panoramica",
								className: "mt-0",
								children: /* @__PURE__ */ (0, J.jsx)(H6, {
									quadro: i,
									problemi: le,
									notifiche: ie,
									onVai: N,
									esitoStato: o.stato
								})
							}),
							/* @__PURE__ */ (0, J.jsx)($3, {
								value: "config",
								id: "scheda-config",
								"aria-labelledby": "tab-config",
								className: "mt-0",
								children: /* @__PURE__ */ (0, J.jsx)(G6, {
									config: f,
									setConfig: p,
									modificata: se,
									salvando: g,
									esito: o.config,
									onSalva: Te,
									onAnnulla: Ee
								})
							}),
							/* @__PURE__ */ (0, J.jsx)($3, {
								value: "servizi",
								id: "scheda-servizi",
								"aria-labelledby": "tab-servizi",
								className: "mt-0",
								children: /* @__PURE__ */ (0, J.jsx)(K6, {
									servizi: v,
									setServizi: y,
									filtro: T,
									setFiltro: E,
									originale: x,
									origine: C,
									salvando: D,
									esito: o.servizi,
									onSalva: De,
									onRicarica: Oe,
									onAggiungi: ke
								})
							}),
							/* @__PURE__ */ (0, J.jsx)($3, {
								value: "notifica",
								id: "scheda-notifica",
								"aria-labelledby": "tab-notifica",
								className: "mt-0",
								children: /* @__PURE__ */ (0, J.jsx)(q6, {
									notifica: ee,
									setNotifica: te,
									quadro: i,
									notifiche: ie,
									esito: o.notifica,
									inviando: ne,
									onInvia: Ae,
									onAggiorna: Se,
									onSvuota: Me
								})
							}),
							/* @__PURE__ */ (0, J.jsx)($3, {
								value: "dati",
								id: "scheda-dati",
								"aria-labelledby": "tab-dati",
								className: "mt-0",
								children: /* @__PURE__ */ (0, J.jsx)(J6, { quadro: i })
							})
						]
					})]
				})
			})
		}) : null]
	})] });
}
// src/admin/main.jsx
var Q6 = document.getElementById("radice-admin");
Q6 && (0, x.createRoot)(Q6).render(/* @__PURE__ */ (0, J.jsx)(Z6, {}));
