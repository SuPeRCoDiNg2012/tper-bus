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
	}, ee = Object.prototype.hasOwnProperty;
	function E(e, n, r) {
		var i = r.ref;
		return {
			$$typeof: t,
			type: e,
			key: n,
			ref: i === void 0 ? null : i,
			props: r
		};
	}
	function te(e, t) {
		return E(e.type, t, e.props);
	}
	function ne(e) {
		return typeof e == "object" && !!e && e.$$typeof === t;
	}
	function re(e) {
		var t = {
			"=": "=0",
			":": "=2"
		};
		return "$" + e.replace(/[=:]/g, function(e) {
			return t[e];
		});
	}
	var ie = /\/+/g;
	function ae(e, t) {
		return typeof e == "object" && e && e.key != null ? re("" + e.key) : t.toString(36);
	}
	function oe(e) {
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
	function se(e, r, i, a, o) {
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
				case d: return c = e._init, se(c(e._payload), r, i, a, o);
			}
		}
		if (c) return o = o(e), c = a === "" ? "." + ae(e, 0) : a, C(o) ? (i = "", c != null && (i = c.replace(ie, "$&/") + "/"), se(o, r, i, "", function(e) {
			return e;
		})) : o != null && (ne(o) && (o = te(o, i + (o.key == null || e && e.key === o.key ? "" : ("" + o.key).replace(ie, "$&/") + "/") + c)), r.push(o)), 1;
		c = 0;
		var l = a === "" ? "." : a + ":";
		if (C(e)) for (var u = 0; u < e.length; u++) a = e[u], s = l + ae(a, u), c += se(a, r, i, s, o);
		else if (u = h(e), typeof u == "function") for (e = u.call(e), u = 0; !(a = e.next()).done;) a = a.value, s = l + ae(a, u++), c += se(a, r, i, s, o);
		else if (s === "object") {
			if (typeof e.then == "function") return se(oe(e), r, i, a, o);
			throw r = String(e), Error("Objects are not valid as a React child (found: " + (r === "[object Object]" ? "object with keys {" + Object.keys(e).join(", ") + "}" : r) + "). If you meant to render a collection of children, use an array instead.");
		}
		return c;
	}
	function ce(e, t, n) {
		if (e == null) return e;
		var r = [], i = 0;
		return se(e, r, "", "", function(e) {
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
		var t = T.T, n = {};
		n.types = t === null ? null : t.types, T.T = n;
		try {
			var r = e(), i = T.S;
			i !== null && i(n, r), typeof r == "object" && r && typeof r.then == "function" && r.then(w, le);
		} catch (e) {
			le(e);
		} finally {
			t !== null && n.types !== null && (t.types = n.types), T.T = t;
		}
	}
	function de(e) {
		var t = T.T;
		if (t !== null) {
			var n = t.types;
			n === null ? t.types = [e] : n.indexOf(e) === -1 && n.push(e);
		} else ue(de.bind(null, e));
	}
	var fe = {
		map: ce,
		forEach: function(e, t, n) {
			ce(e, function() {
				t.apply(this, arguments);
			}, n);
		},
		count: function(e) {
			var t = 0;
			return ce(e, function() {
				t++;
			}), t;
		},
		toArray: function(e) {
			return ce(e, function(e) {
				return e;
			}) || [];
		},
		only: function(e) {
			if (!ne(e)) throw Error("React.Children.only expected to receive a single React element child.");
			return e;
		}
	};
	e.Activity = f, e.Children = fe, e.Component = y, e.Fragment = r, e.Profiler = a, e.PureComponent = x, e.StrictMode = i, e.Suspense = l, e.ViewTransition = p, e.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE = T, e.__COMPILER_RUNTIME = {
		__proto__: null,
		c: function(e) {
			return T.H.useMemoCache(e);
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
		if (t != null) for (a in t.key !== void 0 && (i = "" + t.key), t) !ee.call(t, a) || a === "key" || a === "__self" || a === "__source" || a === "ref" && t.ref === void 0 || (r[a] = t[a]);
		var a = arguments.length - 2;
		if (a === 1) r.children = n;
		else if (1 < a) {
			for (var o = Array(a), s = 0; s < a; s++) o[s] = arguments[s + 2];
			r.children = o;
		}
		return E(e.type, i, r);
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
		if (t != null) for (r in t.key !== void 0 && (a = "" + t.key), t) ee.call(t, r) && r !== "key" && r !== "__self" && r !== "__source" && (i[r] = t[r]);
		var o = arguments.length - 2;
		if (o === 1) i.children = n;
		else if (1 < o) {
			for (var s = Array(o), c = 0; c < o; c++) s[c] = arguments[c + 2];
			i.children = s;
		}
		if (e && e.defaultProps) for (r in o = e.defaultProps, o) i[r] === void 0 && (i[r] = o[r]);
		return E(e, a, i);
	}, e.createRef = function() {
		return { current: null };
	}, e.forwardRef = function(e) {
		return {
			$$typeof: c,
			render: e
		};
	}, e.isValidElement = ne, e.lazy = function(e) {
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
			if (n(c) !== null) m = !0, S || (S = !0, te());
			else {
				var t = n(l);
				t !== null && ie(x, t.startTime - e);
			}
		}
	}
	var S = !1, C = -1, w = 5, T = -1;
	function ee() {
		return g ? !0 : !(e.unstable_now() - T < w);
	}
	function E() {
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
							for (b(t), d = n(c); d !== null && !(d.expirationTime > t && ee());) {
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
								u !== null && ie(x, u.startTime - t), i = !1;
							}
						}
						break e;
					} finally {
						d = null, f = a, p = !1;
					}
					i = void 0;
				}
			} finally {
				i ? te() : S = !1;
			}
		}
	}
	var te;
	if (typeof y == "function") te = function() {
		y(E);
	};
	else if (typeof MessageChannel < "u") {
		var ne = new MessageChannel(), re = ne.port2;
		ne.port1.onmessage = E, te = function() {
			re.postMessage(null);
		};
	} else te = function() {
		_(E, 0);
	};
	function ie(t, n) {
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
		}, a > o ? (r.sortIndex = a, t(l, r), n(c) === null && r === n(l) && (h ? (v(C), C = -1) : h = !0, ie(x, a - o))) : (r.sortIndex = s, t(c, r), m || p || (m = !0, S || (S = !0, te()))), r;
	}, e.unstable_shouldYield = ee, e.unstable_wrapCallback = function(e) {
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
	function ee(e, t, n) {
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
	var E = Object.assign, te = Symbol.for("react.element"), ne = Symbol.for("react.transitional.element"), re = Symbol.for("react.portal"), ie = Symbol.for("react.fragment"), ae = Symbol.for("react.strict_mode"), oe = Symbol.for("react.profiler"), se = Symbol.for("react.consumer"), ce = Symbol.for("react.context"), D = Symbol.for("react.forward_ref"), le = Symbol.for("react.suspense"), ue = Symbol.for("react.suspense_list"), de = Symbol.for("react.memo"), fe = Symbol.for("react.lazy"), O = Symbol.for("react.activity"), pe = Symbol.for("react.legacy_hidden"), me = Symbol.for("react.memo_cache_sentinel"), he = Symbol.for("react.view_transition"), ge = Symbol.for("react.recoverable"), _e = Symbol.iterator;
	function ve(e) {
		return typeof e != "object" || !e ? null : (e = _e && e[_e] || e["@@iterator"], typeof e == "function" ? e : null);
	}
	var ye = Symbol.for("react.client.reference");
	function be(e) {
		if (e == null) return null;
		if (typeof e == "function") return e.$$typeof === ye ? null : e.displayName || e.name || null;
		if (typeof e == "string") return e;
		switch (e) {
			case ie: return "Fragment";
			case oe: return "Profiler";
			case ae: return "StrictMode";
			case le: return "Suspense";
			case ue: return "SuspenseList";
			case O: return "Activity";
			case he: return "ViewTransition";
		}
		if (typeof e == "object") switch (e.$$typeof) {
			case re: return "Portal";
			case ce: return e.displayName || "Context";
			case se: return (e._context.displayName || "Context") + ".Consumer";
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
	function j(e, t) {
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
	function Ve(e) {
		try {
			var t = "", n = null;
			do
				t += j(e, n), n = e, e = e.return;
			while (e);
			return t;
		} catch (e) {
			return "\nError generating stack: " + e.message + "\n" + e.stack;
		}
	}
	var He = Object.prototype.hasOwnProperty, Ue = t.unstable_scheduleCallback, We = t.unstable_cancelCallback, Ge = t.unstable_shouldYield, Ke = t.unstable_requestPaint, qe = t.unstable_now, Je = t.unstable_getCurrentPriorityLevel, Ye = t.unstable_ImmediatePriority, Xe = t.unstable_UserBlockingPriority, Ze = t.unstable_NormalPriority, Qe = t.unstable_LowPriority, M = t.unstable_IdlePriority, $e = t.log, et = t.unstable_setDisableYieldValue, tt = null, nt = null;
	function rt(e) {
		if (typeof $e == "function" && et(e), nt && typeof nt.setStrictMode == "function") try {
			nt.setStrictMode(tt, e);
		} catch {}
	}
	var it = Math.clz32 ? Math.clz32 : N, at = Math.log, ot = Math.LN2;
	function N(e) {
		return e >>>= 0, e === 0 ? 32 : 31 - (at(e) / ot | 0) | 0;
	}
	var st = 256, ct = 262144, lt = 4194304;
	function ut(e) {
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
	function dt(e, t, n) {
		var r = e.pendingLanes;
		if (r === 0) return 0;
		var i = 0, a = e.suspendedLanes, o = e.pingedLanes;
		e = e.warmLanes;
		var s = r & 0x7ffffff;
		return s === 0 ? (s = r & ~a, s === 0 ? o === 0 ? n || (n = r & ~e, n !== 0 && (i = ut(n))) : i = ut(o) : i = ut(s)) : (r = s & ~a, r === 0 ? (o &= s, o === 0 ? n || (n = s & ~e, n !== 0 && (i = ut(n))) : i = ut(o)) : i = ut(r)), i === 0 ? 0 : t !== 0 && t !== i && (t & a) === 0 && (a = i & -i, n = t & -t, a >= n || a === 32 && n & 4194048) ? t : i;
	}
	function ft(e, t) {
		return (e.pendingLanes & ~(e.suspendedLanes & ~e.pingedLanes) & t) === 0;
	}
	function pt(e, t) {
		t & 8 && (t |= t & 32);
		var n = e.entangledLanes;
		if (n !== 0) for (e = e.entanglements, n &= t; 0 < n;) {
			var r = 31 - it(n), i = 1 << r;
			t |= e[r], n &= ~i;
		}
		return t;
	}
	function mt(e, t) {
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
	function ht() {
		var e = lt;
		return lt <<= 1, !(lt & 62914560) && (lt = 4194304), e;
	}
	function gt(e) {
		for (var t = [], n = 0; 31 > n; n++) t.push(e);
		return t;
	}
	function _t(e, t) {
		e.pendingLanes |= t, t !== 268435456 && (e.suspendedLanes = 0, e.pingedLanes = 0, e.warmLanes = 0);
	}
	function vt(e, t, n, r, i, a) {
		var o = e.pendingLanes;
		e.pendingLanes = n, e.suspendedLanes = 0, e.pingedLanes = 0, e.warmLanes = 0, e.expiredLanes &= n, e.entangledLanes &= n, e.errorRecoveryDisabledLanes &= n, e.shellSuspendCounter = 0;
		var s = e.entanglements, c = e.expirationTimes, l = e.hiddenUpdates;
		for (n = o & ~n; 0 < n;) {
			var u = 31 - it(n), d = 1 << u;
			s[u] = 0, c[u] = -1;
			var f = l[u];
			if (f !== null) for (l[u] = null, u = 0; u < f.length; u++) {
				var p = f[u];
				p !== null && (p.lane &= -536870913);
			}
			n &= ~d;
		}
		r !== 0 && yt(e, r, 0), a !== 0 && i === 0 && e.tag !== 0 && (e.suspendedLanes |= a & ~(o & ~t));
	}
	function yt(e, t, n) {
		e.pendingLanes |= t, e.suspendedLanes &= ~t;
		var r = 31 - it(t);
		e.entangledLanes |= t, e.entanglements[r] = e.entanglements[r] | 0x40000000 | n & 261930;
	}
	function bt(e, t) {
		var n = e.entangledLanes |= t;
		for (e = e.entanglements; n;) {
			var r = 31 - it(n), i = 1 << r;
			i & t | e[r] & t && (e[r] |= t), n &= ~i;
		}
	}
	function xt(e, t) {
		var n = t & -t;
		return n = n & 42 ? 1 : St(n), (n & (e.suspendedLanes | t)) === 0 ? n : 0;
	}
	function St(e) {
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
	function Ct(e) {
		return e &= -e, 2 < e ? 8 < e ? e & 0x7ffffff ? 32 : 268435456 : 8 : 2;
	}
	function wt() {
		var e = A.p;
		return e === 0 ? (e = window.event, e === void 0 ? 32 : Ch(e.type)) : e;
	}
	function Tt(e, t) {
		var n = A.p;
		try {
			return A.p = e, t();
		} finally {
			A.p = n;
		}
	}
	var Et = Math.random().toString(36).slice(2), Dt = "__reactFiber$" + Et, Ot = "__reactProps$" + Et, kt = "__reactContainer$" + Et, P = "__reactEvents$" + Et, At = "__reactListeners$" + Et, jt = "__reactHandles$" + Et, Mt = "__reactResources$" + Et, Nt = "__reactMarker$" + Et, Pt = "__reactLoad$" + Et;
	function Ft(e) {
		delete e[Dt], delete e[Ot], delete e[At], delete e[jt];
	}
	function It(e) {
		var t;
		if (t = e[Dt]) return t;
		for (var n = e.parentNode; n;) {
			if (t = n[kt] || n[Dt]) {
				if (n = t.alternate, t.child !== null || n !== null && n.child !== null) for (e = fm(e); e !== null;) {
					if (n = e[Dt]) return n;
					e = fm(e);
				}
				return t;
			}
			e = n, n = e.parentNode;
		}
		return null;
	}
	function Lt(e) {
		if (e = e[Dt] || e[kt]) {
			var t = e.tag;
			if (t === 5 || t === 6 || t === 13 || t === 31 || t === 26 || t === 27 || t === 3) return e;
		}
		return null;
	}
	function F(e) {
		var t = e.tag;
		if (t === 5 || t === 26 || t === 27 || t === 6) return e.stateNode;
		throw Error(i(33));
	}
	function Rt(e) {
		var t = e[Mt];
		return t || (t = e[Mt] = {
			hoistableStyles: /* @__PURE__ */ new Map(),
			hoistableScripts: /* @__PURE__ */ new Map()
		}), t;
	}
	function zt(e) {
		e[Nt] = !0;
	}
	function Bt(e) {
		e[Pt] = void 0;
	}
	var Vt = /* @__PURE__ */ new Set(), Ht = {};
	function Ut(e, t) {
		Wt(e, t), Wt(e + "Capture", t);
	}
	function Wt(e, t) {
		for (Ht[e] = t, e = 0; e < t.length; e++) Vt.add(t[e]);
	}
	var Gt = RegExp("^[:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD][:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD\\-.0-9\\u00B7\\u0300-\\u036F\\u203F-\\u2040]*$"), Kt = {}, qt = {};
	function Jt(e) {
		return He.call(qt, e) ? !0 : He.call(Kt, e) ? !1 : Gt.test(e) ? qt[e] = !0 : (Kt[e] = !0, !1);
	}
	var I = !1;
	function Yt() {
		var e = I;
		return I = !1, e;
	}
	function Xt(e, t, n) {
		if (Jt(t)) {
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
	function Zt(e, t, n) {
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
	function Qt(e, t, n, r) {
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
	function $t(e) {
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
	function en(e) {
		var t = e.type;
		return (e = e.nodeName) && e.toLowerCase() === "input" && (t === "checkbox" || t === "radio");
	}
	function tn(e, t, n) {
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
	function nn(e) {
		if (!e._valueTracker) {
			var t = en(e) ? "checked" : "value";
			e._valueTracker = tn(e, t, "" + e[t]);
		}
	}
	function rn(e) {
		if (!e) return !1;
		var t = e._valueTracker;
		if (!t) return !0;
		var n = t.getValue(), r = "";
		return e && (r = en(e) ? e.checked ? "true" : "false" : e.value), e = r, e !== n && (t.setValue(e), !0);
	}
	var an = /[\n"\\]/g;
	function on(e) {
		return e.replace(an, function(e) {
			return "\\" + e.charCodeAt(0).toString(16) + " ";
		});
	}
	function sn(e, t, n, r, i, a, o, s) {
		e.name = "", o != null && typeof o != "function" && typeof o != "symbol" && typeof o != "boolean" ? e.type = o : e.removeAttribute("type"), t == null ? o !== "submit" && o !== "reset" || e.removeAttribute("value") : o === "number" ? (t === 0 && e.value === "" || e.value != t) && (e.value = "" + $t(t)) : e.value !== "" + $t(t) && (e.value = "" + $t(t)), t == null ? n == null ? r != null && e.removeAttribute("value") : ln(e, $t(n)) : o === "number" && e.value == t ? ln(e, $t(e.value)) : ln(e, $t(t)), i == null && a != null && (e.defaultChecked = !!a), i != null && (e.checked = i && typeof i != "function" && typeof i != "symbol"), s != null && typeof s != "function" && typeof s != "symbol" && typeof s != "boolean" ? e.name = "" + $t(s) : e.removeAttribute("name");
	}
	function cn(e, t, n, r, i, a, o, s) {
		if (a != null && typeof a != "function" && typeof a != "symbol" && typeof a != "boolean" && (e.type = a), t != null || n != null) {
			if (!(a !== "submit" && a !== "reset" || t != null)) {
				nn(e);
				return;
			}
			n = n == null ? "" : "" + $t(n), t = t == null ? n : "" + $t(t), s || t === e.value || (e.value = t), e.defaultValue = t;
		}
		r = r ?? i, r = typeof r != "function" && typeof r != "symbol" && !!r, e.checked = s ? e.checked : !!r, e.defaultChecked = !!r, o != null && typeof o != "function" && typeof o != "symbol" && typeof o != "boolean" && (e.name = o), nn(e);
	}
	function ln(e, t) {
		e.defaultValue !== "" + t && (e.defaultValue = "" + t);
	}
	function un(e, t, n, r) {
		if (e = e.options, t) {
			t = {};
			for (var i = 0; i < n.length; i++) t["$" + n[i]] = !0;
			for (n = 0; n < e.length; n++) i = t.hasOwnProperty("$" + e[n].value), e[n].selected !== i && (e[n].selected = i), i && r && (e[n].defaultSelected = !0);
		} else {
			for (n = "" + $t(n), t = null, i = 0; i < e.length; i++) {
				if (e[i].value === n) {
					e[i].selected = !0, r && (e[i].defaultSelected = !0);
					return;
				}
				t !== null || e[i].disabled || (t = e[i]);
			}
			t !== null && (t.selected = !0);
		}
	}
	function dn(e, t, n) {
		t != null && (t = "" + $t(t), t !== e.value && (e.value = t), n == null) ? e.defaultValue !== t && (e.defaultValue = t) : e.defaultValue = n == null ? "" : "" + $t(n);
	}
	function fn(e, t, n, r) {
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
		n = $t(t), e.defaultValue = n, r = e.textContent, r === n && r !== "" && r !== null && (e.value = r), nn(e);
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
			for (var r in n) !n.hasOwnProperty(r) || t != null && t.hasOwnProperty(r) || (r.indexOf("--") === 0 ? e.setProperty(r, "") : r === "float" ? e.cssFloat = "" : e[r] = "", I = !0);
			for (var a in t) r = t[a], t.hasOwnProperty(a) && n[a] !== r && (hn(e, a, r), I = !0);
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
			var n = e[Ot] || null;
			switch (e = t.stateNode, t.type) {
				case "input":
					if (sn(e, n.value, n.defaultValue, n.defaultValue, n.checked, n.defaultChecked, n.type, n.name), t = n.name, n.type === "radio" && t != null) {
						for (n = e; n.parentNode;) n = n.parentNode;
						for (n = n.querySelectorAll("input[name=\"" + on("" + t) + "\"][type=\"radio\"]"), t = 0; t < n.length; t++) {
							var r = n[t];
							if (r !== e && r.form === e.form) {
								var a = r[Ot] || null;
								if (!a) throw Error(i(90));
								sn(r, a.value, a.defaultValue, a.defaultValue, a.checked, a.defaultChecked, a.type, a.name);
							}
						}
						for (t = 0; t < n.length; t++) r = n[t], r.form === e.form && rn(r);
					}
					break;
				case "textarea":
					dn(e, n.value, n.defaultValue);
					break;
				case "select": t = n.value, t != null && un(e, !!n.multiple, t, !1);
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
			if (Dn = !1, (wn !== null || Tn !== null) && (zd(), wn && (t = wn, e = Tn, Tn = wn = null, En(t), e))) for (t = 0; t < e.length; t++) En(e[t]);
		}
	}
	function kn(e, t) {
		var n = e.stateNode;
		if (n === null) return null;
		var r = n[Ot] || null;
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
		return E(t.prototype, {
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
	}, Hn = Bn(Vn), Un = E({}, Vn, {
		view: 0,
		detail: 0
	}), Wn = Bn(Un), Gn, Kn, qn, Jn = E({}, Un, {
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
	}), Yn = Bn(Jn), Xn = Bn(E({}, Jn, { dataTransfer: 0 })), Zn = Bn(E({}, Un, { relatedTarget: 0 })), Qn = Bn(E({}, Vn, {
		animationName: 0,
		elapsedTime: 0,
		pseudoElement: 0
	})), $n = Bn(E({}, Vn, { clipboardData: function(e) {
		return "clipboardData" in e ? e.clipboardData : window.clipboardData;
	} })), er = Bn(E({}, Vn, { data: 0 })), tr = {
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
	var or = Bn(E({}, Un, {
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
	})), sr = Bn(E({}, Jn, {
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
	})), cr = Bn(E({}, Vn, { submitter: 0 })), lr = Bn(E({}, Un, {
		touches: 0,
		targetTouches: 0,
		changedTouches: 0,
		altKey: 0,
		metaKey: 0,
		ctrlKey: 0,
		shiftKey: 0,
		getModifierState: ar
	})), ur = Bn(E({}, Vn, {
		propertyName: 0,
		elapsedTime: 0,
		pseudoElement: 0
	})), dr = Bn(E({}, Jn, {
		deltaX: function(e) {
			return "deltaX" in e ? e.deltaX : "wheelDeltaX" in e ? -e.wheelDeltaX : 0;
		},
		deltaY: function(e) {
			return "deltaY" in e ? e.deltaY : "wheelDeltaY" in e ? -e.wheelDeltaY : "wheelDelta" in e ? -e.wheelDelta : 0;
		},
		deltaZ: 0,
		deltaMode: 0
	})), fr = Bn(E({}, Vn, {
		newState: 0,
		oldState: 0,
		source: 0
	})), pr = [
		9,
		13,
		27,
		32
	], mr = An && "CompositionEvent" in window, hr = null;
	An && "documentMode" in document && (hr = document.documentMode);
	var gr = An && "TextEvent" in window && !hr, _r = An && (!mr || hr && 8 < hr && 11 >= hr), vr = " ", yr = !1;
	function br(e, t) {
		switch (e) {
			case "keyup": return pr.indexOf(t.keyCode) !== -1;
			case "keydown": return t.keyCode !== 229;
			case "keypress":
			case "mousedown":
			case "focusout": return !0;
			default: return !1;
		}
	}
	function xr(e) {
		return e = e.detail, typeof e == "object" && "data" in e ? e.data : null;
	}
	var Sr = !1;
	function Cr(e, t) {
		switch (e) {
			case "compositionend": return xr(t);
			case "keypress": return t.which === 32 ? (yr = !0, vr) : null;
			case "textInput": return e = t.data, e === vr && yr ? null : e;
			default: return null;
		}
	}
	function wr(e, t) {
		if (Sr) return e === "compositionend" || !mr && br(e, t) ? (e = In(), Fn = Pn = Nn = null, Sr = !1, e) : null;
		switch (e) {
			case "paste": return null;
			case "keypress":
				if (!(t.ctrlKey || t.altKey || t.metaKey) || t.ctrlKey && t.altKey) {
					if (t.char && 1 < t.char.length) return t.char;
					if (t.which) return String.fromCharCode(t.which);
				}
				return null;
			case "compositionend": return _r && t.locale !== "ko" ? null : t.data;
			default: return null;
		}
	}
	var Tr = {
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
	function L(e) {
		var t = e && e.nodeName && e.nodeName.toLowerCase();
		return t === "input" ? !!Tr[e.type] : t === "textarea";
	}
	function Er(e, t, n, r) {
		wn ? Tn ? Tn.push(r) : Tn = [r] : wn = r, t = Jf(t, "onChange"), 0 < t.length && (n = new Hn("onChange", "change", null, n, r), e.push({
			event: n,
			listeners: t
		}));
	}
	var Dr = null, Or = null;
	function kr(e) {
		Vf(e, 0);
	}
	function R(e) {
		if (rn(F(e))) return e;
	}
	function Ar(e, t) {
		if (e === "change") return t;
	}
	var jr = !1;
	if (An) {
		var Mr;
		if (An) {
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
		Dr && (Dr.detachEvent("onpropertychange", Ir), Or = Dr = null);
	}
	function Ir(e) {
		if (e.propertyName === "value" && R(Or)) {
			var t = [];
			Er(t, Or, e, Cn(e)), On(kr, t);
		}
	}
	function Lr(e, t, n) {
		e === "focusin" ? (Fr(), Dr = t, Or = n, Dr.attachEvent("onpropertychange", Ir)) : e === "focusout" && Fr();
	}
	function Rr(e) {
		if (e === "selectionchange" || e === "keyup" || e === "keydown") return R(Or);
	}
	function zr(e, t) {
		if (e === "click") return R(t);
	}
	function Br(e, t) {
		if (e === "input" || e === "change") return R(t);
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
			if (!He.call(t, i) || !Hr(e[i], t[i])) return !1;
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
	var Xr = An && "documentMode" in document && 11 >= document.documentMode, Zr = null, Qr = null, $r = null, ei = !1;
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
		}), $r && Ur($r, r) || ($r = r, r = Jf(Qr, "onSelect"), 0 < r.length && (t = new Hn("onSelect", "select", null, t, n), e.push({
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
		mi.set(e, t), Ut(t, [e]);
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
			a !== 0 && Oi(n, i, a);
		}
	}
	function Ei(e, t, n, r) {
		Si[Ci++] = e, Si[Ci++] = t, Si[Ci++] = n, Si[Ci++] = r, wi |= r, e.lanes |= r, e = e.alternate, e !== null && (e.lanes |= r);
	}
	function z(e, t, n, r) {
		return Ei(e, t, n, r), ki(e);
	}
	function Di(e, t) {
		return Ei(e, null, null, t), ki(e);
	}
	function Oi(e, t, n) {
		e.lanes |= n;
		var r = e.alternate;
		r !== null && (r.lanes |= n);
		for (var i = !1, a = e.return; a !== null;) a.childLanes |= n, r = a.alternate, r !== null && (r.childLanes |= n), a.tag === 22 && (e = a.stateNode, e === null || e._visibility & 1 || (i = !0)), e = a, a = a.return;
		return e.tag === 3 ? (a = e.stateNode, i && t !== null && (i = 31 - it(n), e = a.hiddenUpdates, r = e[i], r === null ? e[i] = [t] : r.push(t), t.lane = n | 536870912), a) : null;
	}
	function ki(e) {
		if (50 < kd) throw kd = 0, Ad = null, Error(i(185));
		for (var t = e.return; t !== null;) e = t, t = e.return;
		return e.tag === 3 ? e.stateNode : null;
	}
	var Ai = {};
	function ji(e, t, n, r) {
		this.tag = e, this.key = n, this.sibling = this.child = this.return = this.stateNode = this.type = this.elementType = null, this.index = 0, this.refCleanup = this.ref = null, this.pendingProps = t, this.dependencies = this.memoizedState = this.updateQueue = this.memoizedProps = null, this.mode = r, this.subtreeFlags = this.flags = 0, this.deletions = null, this.childLanes = this.lanes = 0, this.alternate = null;
	}
	function Mi(e, t, n, r) {
		return new ji(e, t, n, r);
	}
	function Ni(e) {
		return e = e.prototype, !(!e || !e.isReactComponent);
	}
	function Pi(e, t) {
		var n = e.alternate;
		return n === null ? (n = Mi(e.tag, t, e.key, e.mode), n.elementType = e.elementType, n.type = e.type, n.stateNode = e.stateNode, n.alternate = e, e.alternate = n) : (n.pendingProps = t, n.type = e.type, n.flags = 0, n.subtreeFlags = 0, n.deletions = null), n.flags = e.flags & 0x47f00000, n.childLanes = e.childLanes, n.lanes = e.lanes, n.child = e.child, n.memoizedProps = e.memoizedProps, n.memoizedState = e.memoizedState, n.updateQueue = e.updateQueue, t = e.dependencies, n.dependencies = t === null ? null : {
			lanes: t.lanes,
			firstContext: t.firstContext
		}, n.sibling = e.sibling, n.index = e.index, n.ref = e.ref, n.refCleanup = e.refCleanup, n;
	}
	function Fi(e, t) {
		e.flags &= 0x47f00002;
		var n = e.alternate;
		return n === null ? (e.childLanes = 0, e.lanes = t, e.child = null, e.subtreeFlags = 0, e.memoizedProps = null, e.memoizedState = null, e.updateQueue = null, e.dependencies = null, e.stateNode = null) : (e.childLanes = n.childLanes, e.lanes = n.lanes, e.child = n.child, e.subtreeFlags = 0, e.deletions = null, e.memoizedProps = n.memoizedProps, e.memoizedState = n.memoizedState, e.updateQueue = n.updateQueue, e.type = n.type, t = n.dependencies, e.dependencies = t === null ? null : {
			lanes: t.lanes,
			firstContext: t.firstContext
		}), e;
	}
	function Ii(e, t, n, r, a, o) {
		var s = 0;
		if (r = e, typeof r == "function") Ni(r) && (s = 1);
		else if (typeof r == "string") s = qm(e, n, Oe.current) ? 26 : e === "html" || e === "head" || e === "body" ? 27 : 5;
		else e: switch (r) {
			case O: return e = Mi(31, n, t, a), e.elementType = O, e.lanes = o, e;
			case ie: return Li(n.children, a, o, t);
			case ae:
				s = 8, a |= 24;
				break;
			case oe: return e = Mi(12, n, t, a | 2), e.elementType = oe, e.lanes = o, e;
			case le: return e = Mi(13, n, t, a), e.elementType = le, e.lanes = o, e;
			case ue: return e = Mi(19, n, t, a), e.elementType = ue, e.lanes = o, e;
			case pe:
			case he: return e = a | 32, e = Mi(30, n, t, e), e.elementType = he, e.lanes = o, e.stateNode = {
				autoName: null,
				paired: null,
				clones: null,
				ref: null
			}, e;
			default:
				if (typeof r == "object" && r) switch (r.$$typeof) {
					case ce:
						s = 10;
						break e;
					case se:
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
		return t = Mi(s, n, t, a), t.elementType = e, t.type = r, t.lanes = o, t;
	}
	function Li(e, t, n, r) {
		return e = Mi(7, e, r, t), e.lanes = n, e;
	}
	function Ri(e, t, n) {
		return e = Mi(6, e, null, t), e.lanes = n, e;
	}
	function zi(e) {
		var t = Mi(18, null, null, 0);
		return t.stateNode = e, t;
	}
	function Bi(e, t, n) {
		return t = Mi(4, e.children === null ? [] : e.children, e.key, t), t.lanes = n, t.stateNode = {
			containerInfo: e.containerInfo,
			pendingChildren: null,
			implementation: e.implementation
		}, t;
	}
	var Vi = /* @__PURE__ */ new WeakMap();
	function Hi(e, t) {
		if (typeof e == "object" && e) {
			var n = Vi.get(e);
			return n === void 0 ? (t = {
				value: e,
				source: t,
				stack: Ve(t)
			}, Vi.set(e, t), t) : n;
		}
		return {
			value: e,
			source: t,
			stack: Ve(t)
		};
	}
	var Ui = [], Wi = 0, Gi = null, Ki = 0, qi = [], Ji = 0, Yi = null, Xi = 1, Zi = "";
	function Qi(e, t) {
		Ui[Wi++] = Ki, Ui[Wi++] = Gi, Gi = e, Ki = t;
	}
	function $i(e, t, n) {
		qi[Ji++] = Xi, qi[Ji++] = Zi, qi[Ji++] = Yi, Yi = e;
		var r = Xi;
		e = Zi;
		var i = 32 - it(r) - 1;
		r &= ~(1 << i), n += 1;
		var a = 32 - it(t) + i;
		if (30 < a) {
			var o = i - i % 5;
			a = (r & (1 << o) - 1).toString(32), r >>= o, i -= o, Xi = 1 << 32 - it(t) + i | n << i | r, Zi = a + e;
		} else Xi = 1 << a | n << i | r, Zi = e;
	}
	function ea(e) {
		e.return !== null && (Qi(e, 1), $i(e, 1, 0));
	}
	function ta(e) {
		for (; e === Gi;) Gi = Ui[--Wi], Ui[Wi] = null, Ki = Ui[--Wi], Ui[Wi] = null;
		for (; e === Yi;) Yi = qi[--Ji], qi[Ji] = null, Zi = qi[--Ji], qi[Ji] = null, Xi = qi[--Ji], qi[Ji] = null;
	}
	function na(e, t) {
		qi[Ji++] = Xi, qi[Ji++] = Zi, qi[Ji++] = Yi, Xi = t.id, Zi = t.overflow, Yi = e;
	}
	var ra = null, B = null, V = !1, ia = null, aa = !1, oa = Error(i(519));
	function sa(e) {
		throw fa(Hi(Error(i(418, 1 < arguments.length && arguments[1] !== void 0 && arguments[1] ? "text" : "HTML", "")), e)), oa;
	}
	function H(e) {
		var t = e.stateNode, n = e.type, r = e.memoizedProps;
		switch (t[Dt] = e, t[Ot] = r, n) {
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
				Q("invalid", t), cn(t, r.value, r.defaultValue, r.checked, r.defaultChecked, r.type, r.name, !0);
				break;
			case "select":
				Q("invalid", t);
				break;
			case "textarea": Q("invalid", t), fn(t, r.value, r.defaultValue, r.children);
		}
		n = r.children, typeof n != "string" && typeof n != "number" && typeof n != "bigint" || t.textContent === "" + n || !0 === r.suppressHydrationWarning || ep(t.textContent, n) ? (r.popover != null && (Q("beforetoggle", t), Q("toggle", t)), r.onScroll != null && Q("scroll", t), r.onScrollEnd != null && Q("scrollend", t), r.onClick != null && (t.onclick = xn), t = !0) : t = !1, t || sa(e, !0);
	}
	function ca(e) {
		for (ra = e.return; ra;) switch (ra.tag) {
			case 5:
			case 31:
			case 13:
				aa = !1;
				return;
			case 27:
			case 3:
				aa = !0;
				return;
			default: ra = ra.return;
		}
	}
	function la(e) {
		if (e !== ra) return !1;
		if (!V) return ca(e), V = !0, !1;
		var t = e.tag, n;
		if ((n = t !== 3 && t !== 27) && ((n = t === 5) && (n = e.type, n = n === "form" || n === "button" || pp(e.type, e.memoizedProps)), n = !n), n && B && sa(e), ca(e), t === 13) {
			if (e = e.memoizedState, e = e === null ? null : e.dehydrated, !e) throw Error(i(317));
			B = dm(e);
		} else if (t === 31) {
			if (e = e.memoizedState, e = e === null ? null : e.dehydrated, !e) throw Error(i(317));
			B = dm(e);
		} else t === 27 ? (t = B, Sp(e.type) ? (e = um, um = null, B = e) : B = t) : B = ra ? lm(e.stateNode.nextSibling) : null;
		return !0;
	}
	function ua() {
		B = ra = null, V = !1;
	}
	function da() {
		var e = ia;
		return e !== null && (fd === null ? fd = e : fd.push.apply(fd, e), ia = null), e;
	}
	function fa(e) {
		ia === null ? ia = [e] : ia.push(e);
	}
	var pa = Te(null), ma = null, ha = null;
	function ga(e, t, n) {
		De(pa, t._currentValue), t._currentValue = n;
	}
	function _a(e) {
		e._currentValue = pa.current, Ee(pa);
	}
	function va(e, t, n) {
		for (; e !== null;) {
			var r = e.alternate;
			if ((e.childLanes & t) === t ? r !== null && (r.childLanes & t) !== t && (r.childLanes |= t) : (e.childLanes |= t, r !== null && (r.childLanes |= t)), e === n) break;
			e = e.return;
		}
	}
	function ya(e, t, n, r) {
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
						o.lanes |= n, c = o.alternate, c !== null && (c.lanes |= n), va(o.return, n, e), r || (s = null);
						break e;
					}
					o = c.next;
				}
			} else if (a.tag === 18) {
				if (s = a.return, s === null) throw Error(i(341));
				s.lanes |= n, o = s.alternate, o !== null && (o.lanes |= n), va(s, n, e), s = null;
			} else a.tag === 13 && a.memoizedState !== null && a.memoizedState.dehydrated === null ? (a.lanes |= n, s = a.alternate, s !== null && (s.lanes |= n), va(a.return, n, e), s = a.child, s = s === null ? null : s.sibling) : s = a.child;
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
	function ba(e, t, n, r) {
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
		return e !== null && ya(t, e, n, r), t.flags |= 262144, e !== null;
	}
	function xa(e) {
		for (e = e.firstContext; e !== null;) {
			if (!Hr(e.context._currentValue, e.memoizedValue)) return !0;
			e = e.next;
		}
		return !1;
	}
	function Sa(e) {
		ma = e, ha = null, e = e.dependencies, e !== null && (e.firstContext = null);
	}
	function Ca(e) {
		return Ta(ma, e);
	}
	function wa(e, t) {
		return ma === null && Sa(e), Ta(e, t);
	}
	function Ta(e, t) {
		var n = t._currentValue;
		if (t = {
			context: t,
			memoizedValue: n,
			next: null
		}, ha === null) {
			if (e === null) throw Error(i(308));
			ha = t, e.dependencies = {
				lanes: 0,
				firstContext: t
			}, e.flags |= 524288;
		} else ha = ha.next = t;
		return n;
	}
	var Ea = typeof AbortController < "u" ? AbortController : function() {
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
	}, Da = t.unstable_scheduleCallback, Oa = t.unstable_NormalPriority, ka = {
		$$typeof: ce,
		Consumer: null,
		Provider: null,
		_currentValue: null,
		_currentValue2: null,
		_threadCount: 0
	};
	function Aa() {
		return {
			controller: new Ea(),
			data: /* @__PURE__ */ new Map(),
			refCount: 0
		};
	}
	function ja(e) {
		e.refCount--, e.refCount === 0 && Da(Oa, function() {
			e.controller.abort();
		});
	}
	function Ma(e, t) {
		if (e.pendingLanes & 4194048) {
			var n = e.transitionTypes;
			for (n === null && (n = e.transitionTypes = []), e = 0; e < t.length; e++) {
				var r = t[e];
				n.indexOf(r) === -1 && n.push(r);
			}
		}
	}
	var Na = null;
	function Pa(e) {
		var t = e.transitionTypes;
		return e.transitionTypes = null, t;
	}
	var Fa = null, Ia = 0, U = 0, La = null;
	function Ra(e, t) {
		if (Fa === null) {
			var n = Fa = [];
			Ia = 0, U = Pf(), La = {
				status: "pending",
				value: void 0,
				then: function(e) {
					n.push(e);
				}
			};
		}
		return Ia++, t.then(za, za), t;
	}
	function za() {
		if (--Ia === 0 && (Na = null, Fa !== null)) {
			La !== null && (La.status = "fulfilled");
			var e = Fa;
			Fa = null, U = 0, La = null;
			for (var t = 0; t < e.length; t++) (0, e[t])();
		}
	}
	function Ba(e, t) {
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
	var Va = k.S;
	k.S = function(e, t) {
		if (hd = qe(), typeof t == "object" && t && typeof t.then == "function" && Ra(e, t), Na !== null) for (var n = bf; n !== null;) Ma(n, Na), n = n.next;
		if (n = e.types, n !== null) {
			for (var r = bf; r !== null;) Ma(r, n), r = r.next;
			if (U !== 0) {
				r = Na, r === null && (r = Na = []);
				for (var i = 0; i < n.length; i++) {
					var a = n[i];
					r.indexOf(a) === -1 && r.push(a);
				}
			}
		}
		Va !== null && Va(e, t);
	};
	var Ha = Te(null);
	function Ua() {
		var e = Ha.current;
		return e === null ? $u.pooledCache : e;
	}
	function Wa(e, t) {
		t === null ? De(Ha, Ha.current) : De(Ha, t.pool);
	}
	function Ga() {
		var e = Ua();
		return e === null ? null : {
			parent: ka._currentValue,
			pool: e
		};
	}
	var Ka = Error(i(460)), qa = Error(i(474)), Ja = Error(i(542)), Ya = { then: function() {} };
	function Xa(e) {
		return e = e.status, e === "fulfilled" || e === "rejected";
	}
	function Za(e, t, n) {
		switch (n = e[n], n === void 0 ? e.push(t) : n !== t && (t.then(xn, xn), t = n), t.status) {
			case "fulfilled": return t.value;
			case "rejected": throw e = t.reason, to(e), e === void 0 && !("reason" in t) ? Error(i(600)) : e;
			default:
				if (typeof t.status == "string") t.then(xn, xn);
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
					case "rejected": throw e = t.reason, to(e), e;
				}
				throw $a = t, Ka;
		}
	}
	function Qa(e) {
		try {
			return (0, e._init)(e._payload);
		} catch (e) {
			throw typeof e == "object" && e && typeof e.then == "function" ? ($a = e, Ka) : e;
		}
	}
	var $a = null;
	function eo() {
		if ($a === null) throw Error(i(459));
		var e = $a;
		return $a = null, e;
	}
	function to(e) {
		if (e === Ka || e === Ja) throw Error(i(483));
	}
	var no = null, ro = 0;
	function io(e) {
		var t = ro;
		return ro += 1, no === null && (no = []), Za(no, e, t);
	}
	function ao(e, t) {
		t = t.props.ref, e.ref = t === void 0 ? null : t;
	}
	function oo(e, t) {
		throw t.$$typeof === te ? Error(i(525)) : (e = Object.prototype.toString.call(t), Error(i(31, e === "[object Object]" ? "object with keys {" + Object.keys(t).join(", ") + "}" : e)));
	}
	function so(e) {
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
			return e = Pi(e, t), e.index = 0, e.sibling = null, e;
		}
		function o(t, n, r) {
			return t.index = r, e ? (r = t.alternate, r === null ? (t.flags |= 0x8000002, n) : (r = r.index, r < n ? (t.flags |= 2, n) : r)) : (t.flags |= 1048576, n);
		}
		function s(t) {
			return e && t.alternate === null && (t.flags |= 0x8000002), t;
		}
		function c(e, t, n, r) {
			return t === null || t.tag !== 6 ? (t = Ri(n, e.mode, r), t.return = e, t) : (t = a(t, n), t.return = e, t);
		}
		function l(e, t, n, r) {
			var i = n.type;
			return i === ie ? (e = d(e, t, n.props.children, r, n.key), ao(e, n), e) : t !== null && (t.elementType === i || typeof i == "object" && i && i.$$typeof === fe && Qa(i) === t.type) ? (t = a(t, n.props), ao(t, n), t.return = e, t) : (t = Ii(n.type, n.key, n.props, null, e.mode, r), ao(t, n), t.return = e, t);
		}
		function u(e, t, n, r) {
			return t === null || t.tag !== 4 || t.stateNode.containerInfo !== n.containerInfo || t.stateNode.implementation !== n.implementation ? (t = Bi(n, e.mode, r), t.return = e, t) : (t = a(t, n.children || []), t.return = e, t);
		}
		function d(e, t, n, r, i) {
			return t === null || t.tag !== 7 ? (t = Li(n, e.mode, r, i), t.return = e, t) : (t = a(t, n), t.return = e, t);
		}
		function f(e, t, n) {
			if (typeof t == "string" && t !== "" || typeof t == "number" || typeof t == "bigint") return t = Ri("" + t, e.mode, n), t.return = e, t;
			if (typeof t == "object" && t) {
				switch (t.$$typeof) {
					case ne: return n = Ii(t.type, t.key, t.props, null, e.mode, n), ao(n, t), n.return = e, n;
					case re: return t = Bi(t, e.mode, n), t.return = e, t;
					case fe: return t = Qa(t), f(e, t, n);
				}
				if (xe(t) || ve(t)) return t = Li(t, e.mode, n, null), t.return = e, t;
				if (typeof t.then == "function") return f(e, io(t), n);
				if (t.$$typeof === ce) return f(e, wa(e, t), n);
				oo(e, t);
			}
			return null;
		}
		function p(e, t, n, r) {
			var i = t === null ? null : t.key;
			if (typeof n == "string" && n !== "" || typeof n == "number" || typeof n == "bigint") return i === null ? c(e, t, "" + n, r) : null;
			if (typeof n == "object" && n) {
				switch (n.$$typeof) {
					case ne: return n.key === i ? l(e, t, n, r) : null;
					case re: return n.key === i ? u(e, t, n, r) : null;
					case fe: return n = Qa(n), p(e, t, n, r);
				}
				if (xe(n) || ve(n)) return i === null ? d(e, t, n, r, null) : null;
				if (typeof n.then == "function") return p(e, t, io(n), r);
				if (n.$$typeof === ce) return p(e, t, wa(e, n), r);
				oo(e, n);
			}
			return null;
		}
		function m(e, t, n, r, i) {
			if (typeof r == "string" && r !== "" || typeof r == "number" || typeof r == "bigint") return e = e.get(n) || null, c(t, e, "" + r, i);
			if (typeof r == "object" && r) {
				switch (r.$$typeof) {
					case ne: return e = e.get(r.key === null ? n : r.key) || null, l(t, e, r, i);
					case re: return e = e.get(r.key === null ? n : r.key) || null, u(t, e, r, i);
					case fe: return r = Qa(r), m(e, t, n, r, i);
				}
				if (xe(r) || ve(r)) return e = e.get(n) || null, d(t, e, r, i, null);
				if (typeof r.then == "function") return m(e, t, n, io(r), i);
				if (r.$$typeof === ce) return m(e, t, n, wa(t, r), i);
				oo(t, r);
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
			if (h === s.length) return n(i, d), V && Qi(i, h), l;
			if (d === null) {
				for (; h < s.length; h++) d = f(i, s[h], c), d !== null && (a = o(d, a, h), u === null ? l = d : u.sibling = d, u = d);
				return V && Qi(i, h), l;
			}
			for (d = r(d); h < s.length; h++) g = m(d, i, h, s[h], c), g !== null && (e && (_ = g.alternate, _ !== null && d.delete(_.key === null ? h : _.key)), a = o(g, a, h), u === null ? l = g : u.sibling = g, u = g);
			return e && d.forEach(function(e) {
				return t(i, e);
			}), V && Qi(i, h), l;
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
			if (v.done) return n(a, h), V && Qi(a, g), u;
			if (h === null) {
				for (; !v.done; g++, v = c.next()) v = f(a, v.value, l), v !== null && (s = o(v, s, g), d === null ? u = v : d.sibling = v, d = v);
				return V && Qi(a, g), u;
			}
			for (h = r(h); !v.done; g++, v = c.next()) v = m(h, a, g, v.value, l), v !== null && (e && (_ = v.alternate, _ !== null && h.delete(_.key === null ? g : _.key)), s = o(v, s, g), d === null ? u = v : d.sibling = v, d = v);
			return e && h.forEach(function(e) {
				return t(a, e);
			}), V && Qi(a, g), u;
		}
		function _(e, r, o, c) {
			if (typeof o == "object" && o && o.type === ie && o.key === null && o.props.ref === void 0 && (o = o.props.children), typeof o == "object" && o) {
				switch (o.$$typeof) {
					case ne:
						e: {
							for (var l = o.key; r !== null;) {
								if (r.key === l) {
									if (l = o.type, l === ie) {
										if (r.tag === 7) {
											n(e, r.sibling), c = a(r, o.props.children), ao(c, o), c.return = e, e = c;
											break e;
										}
									} else if (r.elementType === l || typeof l == "object" && l && l.$$typeof === fe && Qa(l) === r.type) {
										n(e, r.sibling), c = a(r, o.props), ao(c, o), c.return = e, e = c;
										break e;
									}
									n(e, r);
									break;
								}
								t(e, r), r = r.sibling;
							}
							o.type === ie ? (c = Li(o.props.children, e.mode, c, o.key), ao(c, o), c.return = e, e = c) : (c = Ii(o.type, o.key, o.props, null, e.mode, c), ao(c, o), c.return = e, e = c);
						}
						return s(e);
					case re:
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
							c = Bi(o, e.mode, c), c.return = e, e = c;
						}
						return s(e);
					case fe: return o = Qa(o), _(e, r, o, c);
				}
				if (xe(o)) return h(e, r, o, c);
				if (ve(o)) {
					if (l = ve(o), typeof l != "function") throw Error(i(150));
					return o = l.call(o), g(e, r, o, c);
				}
				if (typeof o.then == "function") return _(e, r, io(o), c);
				if (o.$$typeof === ce) return _(e, r, wa(e, o), c);
				oo(e, o);
			}
			return typeof o == "string" && o !== "" || typeof o == "number" || typeof o == "bigint" ? (o = "" + o, r !== null && r.tag === 6 ? (n(e, r.sibling), c = a(r, o), c.return = e, e = c) : (n(e, r), c = Ri(o, e.mode, c), c.return = e, e = c), s(e)) : n(e, r);
		}
		return function(e, t, n, r) {
			try {
				ro = 0;
				var i = _(e, t, n, r);
				return no = null, i;
			} catch (t) {
				if (t === Ka || t === Ja) throw t;
				var a = Mi(29, t, null, e.mode);
				return a.lanes = r, a.return = e, a;
			}
		};
	}
	var co = so(!0), lo = so(!1), uo = !1;
	function fo(e) {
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
	function po(e, t) {
		e = e.updateQueue, t.updateQueue === e && (t.updateQueue = {
			baseState: e.baseState,
			firstBaseUpdate: e.firstBaseUpdate,
			lastBaseUpdate: e.lastBaseUpdate,
			shared: e.shared,
			callbacks: null
		});
	}
	function mo(e) {
		return {
			lane: e,
			tag: 0,
			payload: null,
			callback: null,
			next: null
		};
	}
	function ho(e, t, n) {
		var r = e.updateQueue;
		if (r === null) return null;
		if (r = r.shared, q & 2) {
			var i = r.pending;
			return i === null ? t.next = t : (t.next = i.next, i.next = t), r.pending = t, t = ki(e), Oi(e, null, n), t;
		}
		return Ei(e, r, t, n), ki(e);
	}
	function go(e, t, n) {
		if (t = t.updateQueue, t !== null && (t = t.shared, n & 4194048)) {
			var r = t.lanes;
			r &= e.pendingLanes, n |= r, t.lanes = n, bt(e, n);
		}
	}
	function _o(e, t) {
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
	var vo = !1;
	function yo() {
		if (vo) {
			var e = La;
			if (e !== null) throw e;
		}
	}
	function bo(e, t, n, r) {
		vo = !1;
		var i = e.updateQueue;
		uo = !1;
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
					f !== 0 && f === U && (vo = !0), u !== null && (u = u.next = {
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
								d = E({}, d, f);
								break e;
							case 2: uo = !0;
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
	function xo(e, t) {
		if (typeof e != "function") throw Error(i(191, e));
		e.call(t);
	}
	function So(e, t) {
		var n = e.callbacks;
		if (n !== null) for (e.callbacks = null, e = 0; e < n.length; e++) xo(n[e], t);
	}
	var Co = Te(null), wo = Te(0);
	function To(e, t) {
		e = id, De(wo, e), De(Co, t), id = e | t.baseLanes;
	}
	function Eo() {
		De(wo, id), De(Co, Co.current);
	}
	function Do() {
		id = wo.current, Ee(Co), Ee(wo);
	}
	var Oo = Te(null), ko = null;
	function Ao(e) {
		var t = e.alternate;
		De(Fo, Fo.current & 1), De(Oo, e), ko === null && (t === null || Co.current !== null || t.memoizedState !== null) && (ko = e);
	}
	function jo(e) {
		De(Fo, Fo.current), De(Oo, e), ko === null && (ko = e);
	}
	function Mo(e) {
		e.tag === 22 ? (De(Fo, Fo.current), De(Oo, e), ko === null && (ko = e)) : No();
	}
	function No() {
		De(Fo, Fo.current), De(Oo, Oo.current);
	}
	function Po(e) {
		Ee(Oo), ko === e && (ko = null), Ee(Fo);
	}
	var Fo = Te(0);
	function Io(e, t) {
		De(Oo, Oo.current), De(Fo, t);
	}
	function Lo(e) {
		Ee(Fo), Ee(Oo), ko === e && (ko = null);
	}
	function Ro(e) {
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
	var zo = 0, W = null, G = null, Bo = null, Vo = !1, Ho = !1, Uo = !1, Wo = 0, Go = 0, Ko = null, qo = 0;
	function Jo() {
		throw Error(i(321));
	}
	function Yo(e, t) {
		if (t === null) return !1;
		for (var n = 0; n < t.length && n < e.length; n++) if (!Hr(e[n], t[n])) return !1;
		return !0;
	}
	function Xo(e, t, n, r, i, a) {
		return zo = a, W = t, t.memoizedState = null, t.updateQueue = null, t.lanes = 0, k.H = e === null || e.memoizedState === null ? pc : mc, Uo = !1, a = n(r, i), Uo = !1, Ho && (a = Qo(t, n, r, i)), Zo(e), a;
	}
	function Zo(e) {
		k.H = fc;
		var t = G !== null && G.next !== null;
		if (zo = 0, Bo = G = W = null, Vo = !1, Go = 0, Ko = null, t) throw Error(i(300));
		e === null || jc || (e = e.dependencies, e !== null && xa(e) && (jc = !0));
	}
	function Qo(e, t, n, r) {
		W = e;
		var a = 0;
		do {
			if (Ho && (Ko = null), Go = 0, Ho = !1, 25 <= a) throw Error(i(301));
			if (a += 1, Bo = G = null, e.updateQueue != null) {
				var o = e.updateQueue;
				o.lastEffect = null, o.events = null, o.stores = null, o.memoCache != null && (o.memoCache.index = 0);
			}
			k.H = hc, o = t(n, r);
		} while (Ho);
		return o;
	}
	function $o() {
		var e = k.H, t = e.useState()[0];
		return t = typeof t.then == "function" ? os(t) : t, e = e.useState()[0], (G === null ? null : G.memoizedState) !== e && (W.flags |= 1024), t;
	}
	function es() {
		var e = Wo !== 0;
		return Wo = 0, e;
	}
	function ts(e, t, n) {
		t.updateQueue = e.updateQueue, t.flags &= -2053, e.lanes &= ~n;
	}
	function ns(e) {
		if (Vo) {
			for (e = e.memoizedState; e !== null;) {
				var t = e.queue;
				t !== null && (t.pending = null), e = e.next;
			}
			Vo = !1;
		}
		zo = 0, Bo = G = W = null, Ho = !1, Go = Wo = 0, Ko = null;
	}
	function rs() {
		var e = {
			memoizedState: null,
			baseState: null,
			baseQueue: null,
			queue: null,
			next: null
		};
		return Bo === null ? W.memoizedState = Bo = e : Bo = Bo.next = e, Bo;
	}
	function is() {
		if (G === null) {
			var e = W.alternate;
			e = e === null ? null : e.memoizedState;
		} else e = G.next;
		var t = Bo === null ? W.memoizedState : Bo.next;
		if (t !== null) Bo = t, G = e;
		else {
			if (e === null) throw W.alternate === null ? Error(i(467)) : Error(i(310));
			G = e, e = {
				memoizedState: G.memoizedState,
				baseState: G.baseState,
				baseQueue: G.baseQueue,
				queue: G.queue,
				next: null
			}, Bo === null ? W.memoizedState = Bo = e : Bo = Bo.next = e;
		}
		return Bo;
	}
	function as() {
		return {
			lastEffect: null,
			events: null,
			stores: null,
			memoCache: null
		};
	}
	function os(e) {
		var t = Go;
		return Go += 1, Ko === null && (Ko = []), e = Za(Ko, e, t), t = W, (Bo === null ? t.memoizedState : Bo.next) === null && (t = t.alternate, k.H = t === null || t.memoizedState === null ? pc : mc), e;
	}
	function ss(e) {
		if (typeof e == "object" && e) {
			if (typeof e.then == "function") return os(e);
			if (e.$$typeof === ge) return;
			if (e.$$typeof === ce) return Ca(e);
		}
		throw Error(i(438, String(e)));
	}
	function cs(e) {
		var t = null, n = W.updateQueue;
		if (n !== null && (t = n.memoCache), t == null) {
			var r = W.alternate;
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
		}), n === null && (n = as(), W.updateQueue = n), n.memoCache = t, n = t.data[t.index], n === void 0) for (n = t.data[t.index] = Array(e), r = 0; r < e; r++) n[r] = me;
		return t.index++, n;
	}
	function ls(e, t) {
		return typeof t == "function" ? t(e) : t;
	}
	function us(e) {
		return ds(is(), G, e);
	}
	function ds(e, t, n) {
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
				if (f === u.lane ? (zo & f) === f : (Y & f) === f) {
					var p = u.revertLane;
					if (p === 0) l !== null && (l = l.next = {
						lane: 0,
						revertLane: 0,
						gesture: null,
						action: u.action,
						hasEagerState: u.hasEagerState,
						eagerState: u.eagerState,
						next: null
					}), f === U && (d = !0);
					else if ((zo & p) === p) {
						u = u.next, p === U && (d = !0);
						continue;
					} else f = {
						lane: 0,
						revertLane: u.revertLane,
						gesture: null,
						action: u.action,
						hasEagerState: u.hasEagerState,
						eagerState: u.eagerState,
						next: null
					}, l === null ? (c = l = f, s = o) : l = l.next = f, W.lanes |= p, od |= p;
					f = u.action, Uo && n(o, f), o = u.hasEagerState ? u.eagerState : n(o, f);
				} else p = {
					lane: f,
					revertLane: u.revertLane,
					gesture: u.gesture,
					action: u.action,
					hasEagerState: u.hasEagerState,
					eagerState: u.eagerState,
					next: null
				}, l === null ? (c = l = p, s = o) : l = l.next = p, W.lanes |= f, od |= f;
				u = u.next;
			} while (u !== null && u !== t);
			if (l === null ? s = o : l.next = c, !Hr(o, e.memoizedState) && (jc = !0, d && (n = La, n !== null))) throw n;
			e.memoizedState = o, e.baseState = s, e.baseQueue = l, r.lastRenderedState = o;
		}
		return a === null && (r.lanes = 0), [e.memoizedState, r.dispatch];
	}
	function fs(e) {
		var t = is(), n = t.queue;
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
	function ps(e, t, n) {
		var r = W, a = is(), o = V;
		if (o) {
			if (n === void 0) throw Error(i(407));
			n = n();
		} else n = t();
		var s = !Hr((G || a).memoizedState, n);
		if (s && (a.memoizedState = n, jc = !0), a = a.queue, Rs(gs.bind(null, r, a, e), [e]), e = a.getSnapshot !== t || s || Bo !== null && !!(Bo.memoizedState.tag & 1), Ns(e ? 9 : 8, { destroy: void 0 }, hs.bind(null, r, a, n, t), null), e) {
			if (r.flags |= 2048, $u === null) throw Error(i(349));
			o || zo & 127 || ms(r, t, n);
		}
		return n;
	}
	function ms(e, t, n) {
		e.flags |= 16384, e = {
			getSnapshot: t,
			value: n
		}, t = W.updateQueue, t === null ? (t = as(), W.updateQueue = t, t.stores = [e]) : (n = t.stores, n === null ? t.stores = [e] : n.push(e));
	}
	function hs(e, t, n, r) {
		t.value = n, t.getSnapshot = r, _s(t) && vs(e);
	}
	function gs(e, t, n) {
		return n(function() {
			_s(t) && vs(e);
		});
	}
	function _s(e) {
		var t = e.getSnapshot;
		e = e.value;
		try {
			var n = t();
			return !Hr(e, n);
		} catch {
			return !0;
		}
	}
	function vs(e) {
		var t = Di(e, 2);
		t !== null && Pd(t, e, 2);
	}
	function ys(e) {
		var t = rs();
		if (typeof e == "function") {
			var n = e;
			if (e = n(), Uo) {
				rt(!0);
				try {
					n();
				} finally {
					rt(!1);
				}
			}
		}
		return t.memoizedState = t.baseState = e, t.queue = {
			pending: null,
			lanes: 0,
			dispatch: null,
			lastRenderedReducer: ls,
			lastRenderedState: e
		}, t;
	}
	function bs(e, t, n, r) {
		return e.baseState = n, ds(e, G, typeof r == "function" ? r : ls);
	}
	function xs(e, t, n, r, a) {
		if (lc(e)) throw Error(i(485));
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
			k.T === null ? o.isTransition = !1 : n(!0), r(o), n = t.pending, n === null ? (o.next = t.pending = o, Ss(t, o)) : (o.next = n.next, t.pending = n.next = o);
		}
	}
	function Ss(e, t) {
		var n = t.action, r = t.payload, i = e.state;
		if (t.isTransition) {
			var a = k.T, o = {};
			o.types = a === null ? null : a.types, k.T = o;
			try {
				var s = n(i, r), c = k.S;
				c !== null && c(o, s), Cs(e, t, s);
			} catch (n) {
				Ts(e, t, n);
			} finally {
				a !== null && o.types !== null && (a.types = o.types), k.T = a;
			}
		} else try {
			a = n(i, r), Cs(e, t, a);
		} catch (n) {
			Ts(e, t, n);
		}
	}
	function Cs(e, t, n) {
		typeof n == "object" && n && typeof n.then == "function" ? n.then(function(n) {
			ws(e, t, n);
		}, function(n) {
			return Ts(e, t, n);
		}) : ws(e, t, n);
	}
	function ws(e, t, n) {
		t.status = "fulfilled", t.value = n, Es(t), e.state = n, t = e.pending, t !== null && (n = t.next, n === t ? e.pending = null : (n = n.next, t.next = n, Ss(e, n)));
	}
	function Ts(e, t, n) {
		var r = e.pending;
		if (e.pending = null, r !== null) {
			r = r.next;
			do
				t.status = "rejected", t.reason = n, Es(t), t = t.next;
			while (t !== r);
		}
		e.action = null;
	}
	function Es(e) {
		e = e.listeners;
		for (var t = 0; t < e.length; t++) (0, e[t])();
	}
	function Ds(e, t) {
		return t;
	}
	function Os(e, t) {
		if (V) {
			var n = $u.formState;
			if (n !== null) {
				e: {
					var r = W;
					if (V) {
						if (B) {
							t: {
								for (var i = B, a = aa; i.nodeType !== 8;) if (!a || (i = lm(i.nextSibling), i === null)) {
									i = null;
									break t;
								}
								a = i.data, i = a === "F!" || a === "F" ? i : null;
							}
							if (i) {
								B = lm(i.nextSibling), r = i.data === "F!";
								break e;
							}
						}
						sa(r);
					}
					r = !1;
				}
				r && (t = n[0]);
			}
		}
		return n = rs(), n.memoizedState = n.baseState = t, r = {
			pending: null,
			lanes: 0,
			dispatch: null,
			lastRenderedReducer: Ds,
			lastRenderedState: t
		}, n.queue = r, n = oc.bind(null, W, r), r.dispatch = n, r = ys(!1), a = cc.bind(null, W, !1, r.queue), r = rs(), i = {
			state: t,
			dispatch: null,
			action: e,
			pending: null
		}, r.queue = i, n = xs.bind(null, W, i, a, n), i.dispatch = n, r.memoizedState = e, [
			t,
			n,
			!1
		];
	}
	function ks(e) {
		return As(is(), G, e);
	}
	function As(e, t, n) {
		if (t = ds(e, t, Ds)[0], e = us(ls)[0], typeof t == "object" && t && typeof t.then == "function") try {
			var r = os(t);
		} catch (e) {
			throw e === Ka ? Ja : e;
		}
		else r = t;
		t = is();
		var i = t.queue, a = i.dispatch;
		return n !== t.memoizedState && (W.flags |= 2048, Ns(9, { destroy: void 0 }, js.bind(null, i, n), null)), [
			r,
			a,
			e
		];
	}
	function js(e, t) {
		e.action = t;
	}
	function Ms(e) {
		var t = is(), n = G;
		if (n !== null) return As(t, n, e);
		is(), t = t.memoizedState, n = is();
		var r = n.queue.dispatch;
		return n.memoizedState = e, [
			t,
			r,
			!1
		];
	}
	function Ns(e, t, n, r) {
		return e = {
			tag: e,
			create: n,
			deps: r,
			inst: t,
			next: null
		}, t = W.updateQueue, t === null && (t = as(), W.updateQueue = t), n = t.lastEffect, n === null ? t.lastEffect = e.next = e : (r = n.next, n.next = e, e.next = r, t.lastEffect = e), e;
	}
	function Ps() {
		return is().memoizedState;
	}
	function Fs(e, t, n, r) {
		var i = rs();
		W.flags |= e, i.memoizedState = Ns(1 | t, { destroy: void 0 }, n, r === void 0 ? null : r);
	}
	function Is(e, t, n, r) {
		var i = is();
		r = r === void 0 ? null : r;
		var a = i.memoizedState.inst;
		G !== null && r !== null && Yo(r, G.memoizedState.deps) ? i.memoizedState = Ns(t, a, n, r) : (W.flags |= e, i.memoizedState = Ns(1 | t, a, n, r));
	}
	function Ls(e, t) {
		Fs(8390656, 8, e, t);
	}
	function Rs(e, t) {
		Is(2048, 8, e, t);
	}
	function zs(e) {
		W.flags |= 4;
		var t = W.updateQueue;
		if (t === null) t = as(), W.updateQueue = t, t.events = [e];
		else {
			var n = t.events;
			n === null ? t.events = [e] : n.push(e);
		}
	}
	function Bs(e) {
		var t = is().memoizedState;
		return zs({
			ref: t,
			nextImpl: e
		}), function() {
			if (q & 2) throw Error(i(440));
			return t.impl.apply(void 0, arguments);
		};
	}
	function Vs(e, t) {
		return Is(4, 2, e, t);
	}
	function Hs(e, t) {
		return Is(4, 4, e, t);
	}
	function Us(e, t) {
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
	function Ws(e, t, n) {
		n = n == null ? null : n.concat([e]), Is(4, 4, Us.bind(null, t, e), n);
	}
	function Gs() {}
	function Ks(e, t) {
		var n = is();
		t = t === void 0 ? null : t;
		var r = n.memoizedState;
		return t !== null && Yo(t, r[1]) ? r[0] : (n.memoizedState = [e, t], e);
	}
	function qs(e, t) {
		var n = is();
		t = t === void 0 ? null : t;
		var r = n.memoizedState;
		if (t !== null && Yo(t, r[1])) return r[0];
		if (r = e(), Uo) {
			rt(!0);
			try {
				e();
			} finally {
				rt(!1);
			}
		}
		return n.memoizedState = [r, t], r;
	}
	function Js(e, t, n) {
		return n === void 0 || zo & 0x40000000 && !(Y & 261930) ? e.memoizedState = t : (e.memoizedState = n, e = Md(), W.lanes |= e, od |= e, n);
	}
	function Ys(e, t, n, r) {
		return Hr(n, t) ? n : Co.current === null ? !(zo & 106) || zo & 0x40000000 && !(Y & 261930) ? (jc = !0, e.memoizedState = n) : (e = Md(), W.lanes |= e, od |= e, t) : (e = Js(e, n, r), Hr(e, t) || (jc = !0), e);
	}
	function Xs(e, t, n, r, i) {
		var a = A.p;
		A.p = a !== 0 && 8 > a ? a : 8;
		var o = k.T, s = {};
		s.types = o === null ? null : o.types, k.T = s, cc(e, !1, t, n);
		try {
			var c = i(), l = k.S;
			l !== null && l(s, c), typeof c == "object" && c && typeof c.then == "function" ? sc(e, t, Ba(c, r), jd(e)) : sc(e, t, r, jd(e));
		} catch (n) {
			sc(e, t, {
				then: function() {},
				status: "rejected",
				reason: n
			}, jd());
		} finally {
			A.p = a, o !== null && s.types !== null && (o.types = s.types), k.T = o;
		}
	}
	function Zs() {}
	function Qs(e, t, n, r) {
		if (e.tag !== 5) throw Error(i(476));
		Xs(e, $s(e).queue, t, Se, n === null ? Zs : function() {
			return ec(e), n(r);
		});
	}
	function $s(e) {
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
				lastRenderedReducer: ls,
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
				lastRenderedReducer: ls,
				lastRenderedState: n
			},
			next: null
		}, e.memoizedState = t, e = e.alternate, e !== null && (e.memoizedState = t), t;
	}
	function ec(e) {
		var t = $s(e);
		t.next === null && (t = e.alternate.memoizedState), sc(e, t.next.queue, {}, jd());
	}
	function tc() {
		return Ca(sh);
	}
	function nc() {
		return is().memoizedState;
	}
	function rc() {
		return is().memoizedState;
	}
	function ic(e) {
		for (var t = e.return; t !== null;) {
			switch (t.tag) {
				case 24:
				case 3:
					var n = jd();
					e = mo(n);
					var r = ho(t, e, n);
					r !== null && (Pd(r, t, n), go(r, t, n)), t = { cache: Aa() }, e.payload = t;
					return;
			}
			t = t.return;
		}
	}
	function ac(e, t, n) {
		var r = jd();
		n = {
			lane: r,
			revertLane: 0,
			gesture: null,
			action: n,
			hasEagerState: !1,
			eagerState: null,
			next: null
		}, lc(e) ? uc(t, n) : (n = z(e, t, n, r), n !== null && (Pd(n, e, r), dc(n, t, r)));
	}
	function oc(e, t, n) {
		sc(e, t, n, jd());
	}
	function sc(e, t, n, r) {
		var i = {
			lane: r,
			revertLane: 0,
			gesture: null,
			action: n,
			hasEagerState: !1,
			eagerState: null,
			next: null
		};
		if (lc(e)) uc(t, i);
		else {
			var a = e.alternate;
			if (e.lanes === 0 && (a === null || a.lanes === 0) && (a = t.lastRenderedReducer, a !== null)) try {
				var o = t.lastRenderedState, s = a(o, n);
				if (i.hasEagerState = !0, i.eagerState = s, Hr(s, o)) return Ei(e, t, i, 0), $u === null && Ti(), !1;
			} catch {}
			if (n = z(e, t, i, r), n !== null) return Pd(n, e, r), dc(n, t, r), !0;
		}
		return !1;
	}
	function cc(e, t, n, r) {
		if (r = {
			lane: 2,
			revertLane: Pf(),
			gesture: null,
			action: r,
			hasEagerState: !1,
			eagerState: null,
			next: null
		}, lc(e)) {
			if (t) throw Error(i(479));
		} else t = z(e, n, r, 2), t !== null && Pd(t, e, 2);
	}
	function lc(e) {
		var t = e.alternate;
		return e === W || t !== null && t === W;
	}
	function uc(e, t) {
		Ho = Vo = !0;
		var n = e.pending;
		n === null ? t.next = t : (t.next = n.next, n.next = t), e.pending = t;
	}
	function dc(e, t, n) {
		if (n & 4194048) {
			var r = t.lanes;
			r &= e.pendingLanes, n |= r, t.lanes = n, bt(e, n);
		}
	}
	var fc = {
		readContext: Ca,
		use: ss,
		useCallback: Jo,
		useContext: Jo,
		useEffect: Jo,
		useImperativeHandle: Jo,
		useLayoutEffect: Jo,
		useInsertionEffect: Jo,
		useMemo: Jo,
		useReducer: Jo,
		useRef: Jo,
		useState: Jo,
		useDebugValue: Jo,
		useDeferredValue: Jo,
		useTransition: Jo,
		useSyncExternalStore: Jo,
		useId: Jo,
		useHostTransitionStatus: Jo,
		useFormState: Jo,
		useActionState: Jo,
		useOptimistic: Jo,
		useMemoCache: Jo,
		useCacheRefresh: Jo,
		useEffectEvent: Jo
	}, pc = {
		readContext: Ca,
		use: ss,
		useCallback: function(e, t) {
			return rs().memoizedState = [e, t === void 0 ? null : t], e;
		},
		useContext: Ca,
		useEffect: Ls,
		useImperativeHandle: function(e, t, n) {
			n = n == null ? null : n.concat([e]), Fs(4194308, 4, Us.bind(null, t, e), n);
		},
		useLayoutEffect: function(e, t) {
			return Fs(4194308, 4, e, t);
		},
		useInsertionEffect: function(e, t) {
			Fs(4, 2, e, t);
		},
		useMemo: function(e, t) {
			var n = rs();
			t = t === void 0 ? null : t;
			var r = e();
			if (Uo) {
				rt(!0);
				try {
					e();
				} finally {
					rt(!1);
				}
			}
			return n.memoizedState = [r, t], r;
		},
		useReducer: function(e, t, n) {
			var r = rs();
			if (n !== void 0) {
				var i = n(t);
				if (Uo) {
					rt(!0);
					try {
						n(t);
					} finally {
						rt(!1);
					}
				}
			} else i = t;
			return r.memoizedState = r.baseState = i, e = {
				pending: null,
				lanes: 0,
				dispatch: null,
				lastRenderedReducer: e,
				lastRenderedState: i
			}, r.queue = e, e = e.dispatch = ac.bind(null, W, e), [r.memoizedState, e];
		},
		useRef: function(e) {
			var t = rs();
			return e = { current: e }, t.memoizedState = e;
		},
		useState: function(e) {
			e = ys(e);
			var t = e.queue, n = oc.bind(null, W, t);
			return t.dispatch = n, [e.memoizedState, n];
		},
		useDebugValue: Gs,
		useDeferredValue: function(e, t) {
			return Js(rs(), e, t);
		},
		useTransition: function() {
			var e = ys(!1);
			return e = Xs.bind(null, W, e.queue, !0, !1), rs().memoizedState = e, [!1, e];
		},
		useSyncExternalStore: function(e, t, n) {
			var r = W, a = rs();
			if (V) {
				if (n === void 0) throw Error(i(407));
				n = n();
			} else {
				if (n = t(), $u === null) throw Error(i(349));
				Y & 127 || ms(r, t, n);
			}
			a.memoizedState = n;
			var o = {
				value: n,
				getSnapshot: t
			};
			return a.queue = o, Ls(gs.bind(null, r, o, e), [e]), r.flags |= 2048, Ns(9, { destroy: void 0 }, hs.bind(null, r, o, n, t), null), n;
		},
		useId: function() {
			var e = rs(), t = $u.identifierPrefix;
			if (V) {
				var n = Zi, r = Xi;
				n = (r & ~(1 << 32 - it(r) - 1)).toString(32) + n, t = "_" + t + "R_" + n, n = Wo++, 0 < n && (t += "H" + n.toString(32)), t += "_";
			} else n = qo++, t = "_" + t + "r_" + n.toString(32) + "_";
			return e.memoizedState = t;
		},
		useHostTransitionStatus: tc,
		useFormState: Os,
		useActionState: Os,
		useOptimistic: function(e) {
			var t = rs();
			t.memoizedState = t.baseState = e;
			var n = {
				pending: null,
				lanes: 0,
				dispatch: null,
				lastRenderedReducer: null,
				lastRenderedState: null
			};
			return t.queue = n, t = cc.bind(null, W, !0, n), n.dispatch = t, [e, t];
		},
		useMemoCache: cs,
		useCacheRefresh: function() {
			return rs().memoizedState = ic.bind(null, W);
		},
		useEffectEvent: function(e) {
			var t = rs(), n = { impl: e };
			return t.memoizedState = n, function() {
				if (q & 2) throw Error(i(440));
				return n.impl.apply(void 0, arguments);
			};
		}
	}, mc = {
		readContext: Ca,
		use: ss,
		useCallback: Ks,
		useContext: Ca,
		useEffect: Rs,
		useImperativeHandle: Ws,
		useInsertionEffect: Vs,
		useLayoutEffect: Hs,
		useMemo: qs,
		useReducer: us,
		useRef: Ps,
		useState: function() {
			return us(ls);
		},
		useDebugValue: Gs,
		useDeferredValue: function(e, t) {
			return Ys(is(), G.memoizedState, e, t);
		},
		useTransition: function() {
			var e = us(ls)[0], t = is().memoizedState;
			return [typeof e == "boolean" ? e : os(e), t];
		},
		useSyncExternalStore: ps,
		useId: nc,
		useHostTransitionStatus: tc,
		useFormState: ks,
		useActionState: ks,
		useOptimistic: function(e, t) {
			return bs(is(), G, e, t);
		},
		useMemoCache: cs,
		useCacheRefresh: rc,
		useEffectEvent: Bs
	}, hc = {
		readContext: Ca,
		use: ss,
		useCallback: Ks,
		useContext: Ca,
		useEffect: Rs,
		useImperativeHandle: Ws,
		useInsertionEffect: Vs,
		useLayoutEffect: Hs,
		useMemo: qs,
		useReducer: fs,
		useRef: Ps,
		useState: function() {
			return fs(ls);
		},
		useDebugValue: Gs,
		useDeferredValue: function(e, t) {
			var n = is();
			return G === null ? Js(n, e, t) : Ys(n, G.memoizedState, e, t);
		},
		useTransition: function() {
			var e = fs(ls)[0], t = is().memoizedState;
			return [typeof e == "boolean" ? e : os(e), t];
		},
		useSyncExternalStore: ps,
		useId: nc,
		useHostTransitionStatus: tc,
		useFormState: Ms,
		useActionState: Ms,
		useOptimistic: function(e, t) {
			var n = is();
			return G === null ? (n.baseState = e, [e, n.queue.dispatch]) : bs(n, G, e, t);
		},
		useMemoCache: cs,
		useCacheRefresh: rc,
		useEffectEvent: Bs
	};
	function gc(e, t, n, r) {
		t = e.memoizedState, n = n(r, t), n = n == null ? t : E({}, t, n), e.memoizedState = n, e.lanes === 0 && (e.updateQueue.baseState = n);
	}
	var _c = {
		enqueueSetState: function(e, t, n) {
			e = e._reactInternals;
			var r = jd(), i = mo(r);
			i.payload = t, n != null && (i.callback = n), t = ho(e, i, r), t !== null && (Pd(t, e, r), go(t, e, r));
		},
		enqueueReplaceState: function(e, t, n) {
			e = e._reactInternals;
			var r = jd(), i = mo(r);
			i.tag = 1, i.payload = t, n != null && (i.callback = n), t = ho(e, i, r), t !== null && (Pd(t, e, r), go(t, e, r));
		},
		enqueueForceUpdate: function(e, t) {
			e = e._reactInternals;
			var n = jd(), r = mo(n);
			r.tag = 2, t != null && (r.callback = t), t = ho(e, r, n), t !== null && (Pd(t, e, n), go(t, e, n));
		}
	};
	function vc(e, t, n, r, i, a, o) {
		return e = e.stateNode, typeof e.shouldComponentUpdate == "function" ? e.shouldComponentUpdate(r, a, o) : t.prototype && t.prototype.isPureReactComponent ? !Ur(n, r) || !Ur(i, a) : !0;
	}
	function yc(e, t, n, r) {
		e = t.state, typeof t.componentWillReceiveProps == "function" && t.componentWillReceiveProps(n, r), typeof t.UNSAFE_componentWillReceiveProps == "function" && t.UNSAFE_componentWillReceiveProps(n, r), t.state !== e && _c.enqueueReplaceState(t, t.state, null);
	}
	function bc(e, t) {
		var n = t;
		if ("ref" in t) for (var r in n = {}, t) r !== "ref" && (n[r] = t[r]);
		if (e = e.defaultProps) for (var i in n === t && (n = E({}, n)), e) n[i] === void 0 && (n[i] = e[i]);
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
		return n = mo(n), n.tag = 3, n.payload = { element: null }, n.callback = function() {
			wc(e, t);
		}, n;
	}
	function Dc(e) {
		return e = mo(e), e.tag = 3, e;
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
			if (t = n.alternate, t !== null && ba(t, n, a, !0), n = Oo.current, n !== null) {
				switch (n.tag) {
					case 31:
					case 13:
					case 19: return ko === null ? Kd() : n.alternate === null && ad === 0 && (ad = 3), n.flags &= -257, n.flags |= 65536, n.lanes = a, r === Ya ? n.flags |= 16384 : (t = n.updateQueue, t === null ? n.updateQueue = /* @__PURE__ */ new Set([r]) : t.add(r), mf(e, r, a)), !1;
					case 22: return n.flags |= 65536, r === Ya ? n.flags |= 16384 : (t = n.updateQueue, t === null ? (t = {
						transitions: null,
						markerInstances: null,
						retryQueue: /* @__PURE__ */ new Set([r])
					}, n.updateQueue = t) : (n = t.retryQueue, n === null ? t.retryQueue = /* @__PURE__ */ new Set([r]) : n.add(r)), mf(e, r, a)), !1;
				}
				throw Error(i(435, n.tag));
			}
			return mf(e, r, a), Kd(), !1;
		}
		if (V) return t = Oo.current, t === null ? (r !== oa && (t = Error(i(423), { cause: r }), fa(Hi(t, n))), e = e.current.alternate, e.flags |= 65536, a &= -a, e.lanes |= a, r = Hi(r, n), a = Ec(e.stateNode, r, a), _o(e, a), ad !== 4 && (ad = 2)) : (!(t.flags & 65536) && (t.flags |= 256), t.flags |= 65536, t.lanes = a, r !== oa && (e = Error(i(422), { cause: r }), fa(Hi(e, n)))), !1;
		var o = Error(i(520), { cause: r });
		if (o = Hi(o, n), dd === null ? dd = [o] : dd.push(o), ad !== 4 && (ad = 2), t === null) return !0;
		r = Hi(r, n), n = t;
		do {
			switch (n.tag) {
				case 3: return n.flags |= 65536, e = a & -a, n.lanes |= e, e = Ec(n.stateNode, r, e), _o(n, e), !1;
				case 1:
					if (t = n.type, o = n.stateNode, !(n.flags & 128) && (typeof t.getDerivedStateFromError == "function" || o !== null && typeof o.componentDidCatch == "function" && (vd === null || !vd.has(o)))) return n.flags |= 65536, a &= -a, n.lanes |= a, a = Dc(a), Oc(a, e, n, r), _o(n, a), !1;
					break;
				case 22: if (n.memoizedState !== null) return n.flags |= 65536, !1;
			}
			n = n.return;
		} while (n !== null);
		return !1;
	}
	var Ac = Error(i(461)), jc = !1;
	function Mc(e, t, n, r) {
		t.child = e === null ? lo(t, null, n, r) : co(t, e.child, n, r);
	}
	function Nc(e, t, n, r, i) {
		n = n.render;
		var a = t.ref;
		if ("ref" in r) {
			var o = {};
			for (var s in r) s !== "ref" && (o[s] = r[s]);
		} else o = r;
		return Sa(t), r = Xo(e, t, n, o, a, i), s = es(), e !== null && !jc ? (ts(e, t, i), sl(e, t, i)) : (V && s && ea(t), t.flags |= 1, Mc(e, t, r, i), t.child);
	}
	function Pc(e, t, n, r, i) {
		if (e === null) {
			var a = n.type;
			return typeof a == "function" && !Ni(a) && a.defaultProps === void 0 && n.compare === null ? (t.tag = 15, t.type = a, Fc(e, t, a, r, i)) : (e = Ii(n.type, null, r, t, t.mode, i), e.ref = t.ref, e.return = t, t.child = e);
		}
		if (a = e.child, !cl(e, i)) {
			var o = a.memoizedProps;
			if (n = n.compare, n = n === null ? Ur : n, n(o, r) && e.ref === t.ref) return sl(e, t, i);
		}
		return t.flags |= 1, e = Pi(a, r), e.ref = t.ref, e.return = t, t.child = e;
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
			}, e !== null && Wa(t, a === null ? null : a.cachePool), a === null ? Eo() : To(t, a), Mo(t);
			else return r = t.lanes = 536870912, Rc(e, t, a === null ? n : a.baseLanes | n, n, r);
		} else a === null ? (e !== null && Wa(t, null), Eo(), No()) : (Wa(t, a.cachePool), To(t, a), No(), t.memoizedState = null);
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
		var a = Ua();
		return a = a === null ? null : {
			parent: ka._currentValue,
			pool: a
		}, t.memoizedState = {
			baseLanes: n,
			cachePool: a
		}, e !== null && Wa(t, null), Eo(), Mo(t), e !== null && ba(e, t, r, !0), t.childLanes = i, null;
	}
	function zc(e, t) {
		return t = Qc({
			mode: t.mode,
			children: t.children
		}, e.mode), t.ref = e.ref, e.child = t, t.return = e, t;
	}
	function Bc(e, t, n) {
		return co(t, e.child, null, n), e = zc(t, t.pendingProps), e.flags |= 2, Po(t), t.memoizedState = null, e;
	}
	function Vc(e, t, n) {
		var r = t.pendingProps, a = !!(t.flags & 128);
		if (t.flags &= -129, e === null) {
			if (V) {
				if (r.mode === "hidden") return e = zc(t, r), t.lanes = 536870912, e.memoizedState = {
					baseLanes: 0,
					cachePool: null
				}, Lc(null, e);
				if (jo(t), (e = B) ? (e = am(e, aa), e = e !== null && e.data === "&" ? e : null, e !== null && (t.memoizedState = {
					dehydrated: e,
					treeContext: Yi === null ? null : {
						id: Xi,
						overflow: Zi
					},
					retryLane: 536870912,
					hydrationErrors: null
				}, n = zi(e), n.return = t, t.child = n, ra = t, B = null)) : e = null, e === null) throw sa(t);
				return t.lanes = 536870912, null;
			}
			return zc(t, r);
		}
		var o = e.memoizedState;
		if (o !== null) {
			var s = o.dehydrated;
			if (jo(t), a) {
				if (t.flags & 256) t.flags &= -257, t = Bc(e, t, n);
				else if (t.memoizedState !== null) t.child = e.child, t.flags |= 128, t = null;
				else throw Error(i(558));
			} else if (jc || ba(e, t, n, !1), a = (n & e.childLanes) !== 0, jc || a) {
				if (Co.current === null) {
					if (r = $u, r !== null && (s = xt(r, n), s !== 0 && s !== o.retryLane)) throw o.retryLane = s, Di(e, s), Pd(r, e, s), Ac;
					Kd();
				}
				t = Bc(e, t, n);
			} else e = o.treeContext, B = lm(s.nextSibling), ra = t, V = !0, ia = null, aa = !1, e !== null && na(t, e), t = zc(t, r), t.flags |= 0x8001000;
			return t;
		}
		return e = Pi(e.child, {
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
		return Sa(t), n = Xo(e, t, n, r, void 0, i), r = es(), e !== null && !jc ? (ts(e, t, i), sl(e, t, i)) : (V && r && ea(t), t.flags |= 1, Mc(e, t, n, i), t.child);
	}
	function Wc(e, t, n, r, i, a) {
		return Sa(t), t.updateQueue = null, n = Qo(t, r, n, i), Zo(e), r = es(), e !== null && !jc ? (ts(e, t, a), sl(e, t, a)) : (V && r && ea(t), t.flags |= 1, Mc(e, t, n, a), t.child);
	}
	function Gc(e, t, n, r, i) {
		if (Sa(t), t.stateNode === null) {
			var a = Ai, o = n.contextType;
			typeof o == "object" && o && (a = Ca(o)), a = new n(r, a), t.memoizedState = a.state !== null && a.state !== void 0 ? a.state : null, a.updater = _c, t.stateNode = a, a._reactInternals = t, a = t.stateNode, a.props = r, a.state = t.memoizedState, a.refs = {}, fo(t), o = n.contextType, a.context = typeof o == "object" && o ? Ca(o) : Ai, a.state = t.memoizedState, o = n.getDerivedStateFromProps, typeof o == "function" && (gc(t, n, o, r), a.state = t.memoizedState), typeof n.getDerivedStateFromProps == "function" || typeof a.getSnapshotBeforeUpdate == "function" || typeof a.UNSAFE_componentWillMount != "function" && typeof a.componentWillMount != "function" || (o = a.state, typeof a.componentWillMount == "function" && a.componentWillMount(), typeof a.UNSAFE_componentWillMount == "function" && a.UNSAFE_componentWillMount(), o !== a.state && _c.enqueueReplaceState(a, a.state, null), bo(t, r, a, i), yo(), a.state = t.memoizedState), typeof a.componentDidMount == "function" && (t.flags |= 4194308), r = !0;
		} else if (e === null) {
			a = t.stateNode;
			var s = t.memoizedProps, c = bc(n, s);
			a.props = c;
			var l = a.context, u = n.contextType;
			o = Ai, typeof u == "object" && u && (o = Ca(u));
			var d = n.getDerivedStateFromProps;
			u = typeof d == "function" || typeof a.getSnapshotBeforeUpdate == "function", s = t.pendingProps !== s, u || typeof a.UNSAFE_componentWillReceiveProps != "function" && typeof a.componentWillReceiveProps != "function" || (s || l !== o) && yc(t, a, r, o), uo = !1;
			var f = t.memoizedState;
			a.state = f, bo(t, r, a, i), yo(), l = t.memoizedState, s || f !== l || uo ? (typeof d == "function" && (gc(t, n, d, r), l = t.memoizedState), (c = uo || vc(t, n, c, r, f, l, o)) ? (u || typeof a.UNSAFE_componentWillMount != "function" && typeof a.componentWillMount != "function" || (typeof a.componentWillMount == "function" && a.componentWillMount(), typeof a.UNSAFE_componentWillMount == "function" && a.UNSAFE_componentWillMount()), typeof a.componentDidMount == "function" && (t.flags |= 4194308)) : (typeof a.componentDidMount == "function" && (t.flags |= 4194308), t.memoizedProps = r, t.memoizedState = l), a.props = r, a.state = l, a.context = o, r = c) : (typeof a.componentDidMount == "function" && (t.flags |= 4194308), r = !1);
		} else {
			a = t.stateNode, po(e, t), o = t.memoizedProps, u = bc(n, o), a.props = u, d = t.pendingProps, f = a.context, l = n.contextType, c = Ai, typeof l == "object" && l && (c = Ca(l)), s = n.getDerivedStateFromProps, (l = typeof s == "function" || typeof a.getSnapshotBeforeUpdate == "function") || typeof a.UNSAFE_componentWillReceiveProps != "function" && typeof a.componentWillReceiveProps != "function" || (o !== d || f !== c) && yc(t, a, r, c), uo = !1, f = t.memoizedState, a.state = f, bo(t, r, a, i), yo();
			var p = t.memoizedState;
			o !== d || f !== p || uo || e !== null && e.dependencies !== null && xa(e.dependencies) ? (typeof s == "function" && (gc(t, n, s, r), p = t.memoizedState), (u = uo || vc(t, n, u, r, f, p, c) || e !== null && e.dependencies !== null && xa(e.dependencies)) ? (l || typeof a.UNSAFE_componentWillUpdate != "function" && typeof a.componentWillUpdate != "function" || (typeof a.componentWillUpdate == "function" && a.componentWillUpdate(r, p, c), typeof a.UNSAFE_componentWillUpdate == "function" && a.UNSAFE_componentWillUpdate(r, p, c)), typeof a.componentDidUpdate == "function" && (t.flags |= 4), typeof a.getSnapshotBeforeUpdate == "function" && (t.flags |= 1024)) : (typeof a.componentDidUpdate != "function" || o === e.memoizedProps && f === e.memoizedState || (t.flags |= 4), typeof a.getSnapshotBeforeUpdate != "function" || o === e.memoizedProps && f === e.memoizedState || (t.flags |= 1024), t.memoizedProps = r, t.memoizedState = p), a.props = r, a.state = p, a.context = c, r = u) : (typeof a.componentDidUpdate != "function" || o === e.memoizedProps && f === e.memoizedState || (t.flags |= 4), typeof a.getSnapshotBeforeUpdate != "function" || o === e.memoizedProps && f === e.memoizedState || (t.flags |= 1024), r = !1);
		}
		return a = r, Hc(e, t), r = !!(t.flags & 128), a || r ? (a = t.stateNode, n = r && typeof n.getDerivedStateFromError != "function" ? null : a.render(), t.flags |= 1, e !== null && r ? (t.child = co(t, e.child, null, i), t.child = co(t, null, n, i)) : Mc(e, t, n, i), t.memoizedState = a.state, e = t.child) : e = sl(e, t, i), e;
	}
	function Kc(e, t, n, r) {
		return ua(), t.flags |= 256, Mc(e, t, n, r), t.child;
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
			cachePool: Ga()
		};
	}
	function Yc(e, t, n) {
		return e = e === null ? 0 : e.childLanes & ~n, t && (e |= ld), e;
	}
	function Xc(e, t, n) {
		var r = t.pendingProps, i = !1, a = !!(t.flags & 128), o;
		if ((o = a) || (o = e !== null && e.memoizedState === null ? !1 : !!(Fo.current & 2)), o && (i = !0, t.flags &= -129), o = !!(t.flags & 32), t.flags &= -33, e === null) {
			if (V) {
				if (i ? Ao(t) : No(), (e = B) ? (e = am(e, aa), e = e !== null && e.data !== "&" ? e : null, e !== null && (t.memoizedState = {
					dehydrated: e,
					treeContext: Yi === null ? null : {
						id: Xi,
						overflow: Zi
					},
					retryLane: 536870912,
					hydrationErrors: null
				}, n = zi(e), n.return = t, t.child = n, ra = t, B = null)) : e = null, e === null) throw sa(t);
				return t.lanes = sm(e) ? 32 : 536870912, null;
			}
			return a = r.children, r = r.fallback, i ? (No(), i = t.mode, a = Qc({
				mode: "hidden",
				children: a
			}, i), r = Li(r, i, n, null), a.return = t, r.return = t, a.sibling = r, t.child = a, r = t.child, r.memoizedState = Jc(n), r.childLanes = Yc(e, o, n), t.memoizedState = qc, Lc(null, r)) : (Ao(t), Zc(t, a));
		}
		var s = e.memoizedState;
		if (s !== null) {
			var c = s.dehydrated;
			if (c !== null) return el(e, t, a, o, r, c, s, n);
		}
		return i ? (No(), i = r.fallback, a = t.mode, s = e.child, c = s.sibling, r = Pi(s, {
			mode: "hidden",
			children: r.children
		}), r.subtreeFlags = s.subtreeFlags & 0x47f00000, c === null ? (i = Li(i, a, n, null), i.flags |= 2) : i = Pi(c, i), i.return = t, r.return = t, r.sibling = i, t.child = r, Lc(null, r), r = t.child, i = e.child.memoizedState, i === null ? i = Jc(n) : (a = i.cachePool, a === null ? a = Ga() : (s = ka._currentValue, a = a.parent === s ? a : {
			parent: s,
			pool: s
		}), i = {
			baseLanes: i.baseLanes | n,
			cachePool: a
		}), r.memoizedState = i, r.childLanes = Yc(e, o, n), t.memoizedState = qc, Lc(e.child, r)) : (Ao(t), n = e.child, e = n.sibling, n = Pi(n, {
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
		return e = Mi(22, e, null, t), e.lanes = 0, e;
	}
	function $c(e, t, n) {
		return co(t, e.child, null, n), e = Zc(t, t.pendingProps.children), e.flags |= 2, t.memoizedState = null, e;
	}
	function el(e, t, n, r, a, o, s, c) {
		if (n) return t.flags & 256 ? (Ao(t), t.flags &= -257, $c(e, t, c)) : t.memoizedState === null ? (No(), o = a.fallback, s = t.mode, a = Qc({
			mode: "visible",
			children: a.children
		}, s), o = Li(o, s, c, null), o.flags |= 2, a.return = t, o.return = t, a.sibling = o, t.child = a, co(t, e.child, null, c), a = t.child, a.memoizedState = Jc(c), a.childLanes = Yc(e, r, c), t.memoizedState = qc, Lc(null, a)) : (No(), t.child = e.child, t.flags |= 128, null);
		if (Ao(t), sm(o)) {
			if (r = o.nextSibling && o.nextSibling.dataset) var l = r.dgst;
			return r = l, r !== "" && (a = Error(i(419)), a.stack = "", a.digest = r, fa({
				value: a,
				source: null,
				stack: null
			})), $c(e, t, c);
		}
		if (jc || ba(e, t, c, !1), r = (c & e.childLanes) !== 0, jc || r) {
			if (Co.current !== null) return $c(e, t, c);
			if (r = $u, r !== null && (a = xt(r, c), a !== 0 && a !== s.retryLane)) throw s.retryLane = a, Di(e, a), Pd(r, e, a), Ac;
			return om(o) || Kd(), $c(e, t, c);
		}
		return om(o) ? (t.flags |= 192, t.child = e.child, null) : (e = s.treeContext, B = lm(o.nextSibling), ra = t, V = !0, ia = null, aa = !1, e !== null && na(t, e), t = Zc(t, a.children), t.flags |= 0x8001000, t);
	}
	function tl(e, t, n) {
		e.lanes |= t;
		var r = e.alternate;
		r !== null && (r.lanes |= t), va(e.return, t, n);
	}
	function nl(e) {
		for (var t = null; e !== null;) {
			var n = e.alternate;
			n !== null && Ro(n) === null && (t = e), e = e.sibling;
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
		var o = Fo.current;
		if (t.flags & 128) return Io(t, o), null;
		var s = !!(o & 2);
		if (s ? (o = o & 1 | 2, t.flags |= 128) : o &= 1, Io(t, o), i === "backwards" && e !== null ? (il(e), Mc(e, t, r, n), il(e)) : Mc(e, t, r, n), r = V ? Ki : 0, !s && e !== null && e.flags & 128) e: for (e = t.child; e !== null;) {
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
					if (e = i.alternate, e !== null && Ro(e) === null) {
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
		return ga(t, t.type, r.value), Mc(e, t, r.children, n), t.child;
	}
	function sl(e, t, n) {
		if (e !== null && (t.dependencies = e.dependencies), od |= t.lanes, (n & t.childLanes) === 0) {
			if (e !== null) {
				if (ba(e, t, n, !1), (n & t.childLanes) === 0) return null;
			} else return null;
		}
		if (e !== null && t.child !== e.child) throw Error(i(153));
		if (t.child !== null) {
			for (e = t.child, n = Pi(e, e.pendingProps), t.child = n, n.return = t; e.sibling !== null;) e = e.sibling, n = n.sibling = Pi(e, e.pendingProps), n.return = t;
			n.sibling = null;
		}
		return t.child;
	}
	function cl(e, t) {
		return (e.lanes & t) !== 0 || (e = e.dependencies, !!(e !== null && xa(e)));
	}
	function ll(e, t, n) {
		switch (t.tag) {
			case 3:
				Me(t, t.stateNode.containerInfo), ga(t, ka, e.memoizedState.cache), ua();
				break;
			case 27:
			case 5:
				Pe(t);
				break;
			case 4:
				Me(t, t.stateNode.containerInfo);
				break;
			case 10:
				ga(t, t.type, t.memoizedProps.value);
				break;
			case 31:
				if (t.memoizedState !== null) return t.flags |= 128, jo(t), null;
				break;
			case 13:
				var r = t.memoizedState;
				if (r !== null) {
					if (r.dehydrated !== null) return Ao(t), t.flags |= 128, null;
					r = ba(e, t, n, !1);
					var i = t.child.childLanes;
					return r || (n & i) !== 0 ? Xc(e, t, n) : (Ao(t), e = sl(e, t, n), e === null ? null : e.sibling);
				}
				Ao(t);
				break;
			case 19:
				if (t.flags & 128) return al(e, t, n);
				if (i = !!(e.flags & 128), r = (n & t.childLanes) !== 0, r || (ba(e, t, n, !1), r = (n & t.childLanes) !== 0), i) {
					if (r) return al(e, t, n);
					t.flags |= 128;
				}
				if (i = t.memoizedState, i !== null && (i.rendering = null, i.tail = null, i.lastEffect = null), Io(t, Fo.current), r) break;
				return null;
			case 22: return t.lanes = 0, Ic(e, t, n, t.pendingProps);
			case 24: ga(t, ka, e.memoizedState.cache);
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
		} else jc = !1, V && t.flags & 1048576 && $i(t, Ki, t.index);
		switch (t.lanes = 0, t.tag) {
			case 16:
				e: {
					var r = t.pendingProps;
					if (e = Qa(t.elementType), t.type = e, typeof e == "function") Ni(e) ? (r = bc(e, r), t.tag = 1, t = Gc(null, t, e, r, n)) : (t.tag = 0, t = Uc(null, t, e, r, n));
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
							if (a === ce) {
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
					a = o.element, po(e, t), bo(t, r, null, n);
					var s = t.memoizedState;
					if (r = s.cache, ga(t, ka, r), r !== o.cache && ya(t, [ka], n, !0), yo(), r = s.element, o.isDehydrated) {
						if (o = {
							element: r,
							isDehydrated: !1,
							cache: s.cache
						}, t.updateQueue.baseState = o, t.memoizedState = o, t.flags & 256) {
							t = Kc(e, t, r, n);
							break e;
						}
						if (r !== a) {
							a = Hi(Error(i(424)), t), fa(a), t = Kc(e, t, r, n);
							break e;
						}
						for (e = t.stateNode.containerInfo, e = e.nodeType === 9 ? e.body : e.nodeName === "HTML" ? e.ownerDocument.body : e, B = lm(e.firstChild), ra = t, V = !0, ia = null, aa = !0, n = lo(t, null, r, n), t.child = n; n;) n.flags = n.flags & -3 | 0x8001000, n = n.sibling;
					} else {
						if (ua(), r === a) {
							t = sl(e, t, n);
							break e;
						}
						Mc(e, t, r, n);
					}
					t = t.child;
				}
				return t;
			case 26: return Hc(e, t), e === null ? (n = Nm(t.type, null, t.pendingProps, null)) ? t.memoizedState = n : V || (t.stateNode = fp(t.type, t.pendingProps, Ae.current, t)) : t.memoizedState = Nm(t.type, e.memoizedProps, t.pendingProps, e.memoizedState), null;
			case 27: return Pe(t), e === null && V && (r = t.stateNode = hm(t.type, t.pendingProps, Ae.current), ra = t, aa = !0, a = B, Sp(t.type) ? (um = a, B = lm(r.firstChild)) : B = a), Mc(e, t, t.pendingProps.children, n), Hc(e, t), e === null && (t.flags |= 4194304), t.child;
			case 5: return e === null && V && ((a = r = B) && (r = rm(r, t.type, t.pendingProps, aa), r === null ? a = !1 : (t.stateNode = r, ra = t, B = lm(r.firstChild), aa = !1, a = !0)), a || sa(t)), Pe(t), a = t.type, o = t.pendingProps, s = e === null ? null : e.memoizedProps, r = o.children, pp(a, o) ? r = null : s !== null && pp(a, s) && (t.flags |= 32), t.memoizedState !== null && (a = Xo(e, t, $o, null, null, n), sh._currentValue = a), Hc(e, t), Mc(e, t, r, n), t.child;
			case 6: return e === null && V && ((e = n = B) && (n = im(n, t.pendingProps, aa), n === null ? e = !1 : (t.stateNode = n, ra = t, B = null, e = !0)), e || sa(t)), null;
			case 13: return Xc(e, t, n);
			case 4: return Me(t, t.stateNode.containerInfo), r = t.pendingProps, e === null ? t.child = co(t, null, r, n) : Mc(e, t, r, n), t.child;
			case 11: return Nc(e, t, t.type, t.pendingProps, n);
			case 7: return r = t.pendingProps, Hc(e, t), Mc(e, t, r, n), t.child;
			case 8:
			case 12: return Mc(e, t, t.pendingProps.children, n), t.child;
			case 10: return ol(e, t, n);
			case 9: return a = t.type._context, r = t.pendingProps.children, Sa(t), a = Ca(a), r = r(a), t.flags |= 1, Mc(e, t, r, n), t.child;
			case 14: return Pc(e, t, t.type, t.pendingProps, n);
			case 15: return Fc(e, t, t.type, t.pendingProps, n);
			case 19: return al(e, t, n);
			case 31: return Vc(e, t, n);
			case 22: return Ic(e, t, n, t.pendingProps);
			case 24: return Sa(t), r = Ca(ka), e === null ? (a = Ua(), a === null && (a = $u, o = Aa(), a.pooledCache = o, o.refCount++, o !== null && (a.pooledCacheLanes |= n), a = o), t.memoizedState = {
				parent: r,
				cache: a
			}, fo(t), ga(t, ka, a)) : ((e.lanes & n) !== 0 && (po(e, t), bo(t, null, null, n), yo()), a = e.memoizedState, o = t.memoizedState, a.parent === r ? (r = o.cache, ga(t, ka, r), r !== a.cache && ya(t, [ka], n, !0)) : (a = {
				parent: r,
				cache: r
			}, t.memoizedState = a, t.lanes === 0 && (t.memoizedState = t.updateQueue.baseState = a), ga(t, ka, r))), Mc(e, t, t.pendingProps.children, n), t.child;
			case 30: return t.stateNode === null && (t.stateNode = {
				autoName: null,
				paired: null,
				clones: null,
				ref: null
			}), r = t.pendingProps, r.name != null && r.name !== "auto" ? t.flags |= e === null ? 18882560 : 18874368 : V && ea(t), e !== null && e.memoizedProps.name !== r.name ? t.flags |= 4194816 : Hc(e, t), Mc(e, t, r.children, n), t.child;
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
				else throw $a = Ya, qa;
			}
		} else e.flags &= -16777217;
	}
	function pl(e, t) {
		if (t.type !== "stylesheet" || t.state.loading & 4) e.flags &= -16777217;
		else if (e.flags |= 16777216, !Ym(t)) {
			if (Ud()) e.flags |= 8192;
			else throw $a = Ya, qa;
		}
	}
	function ml(e, t) {
		t !== null && (e.flags |= 4), e.flags & 16384 && (t = e.tag === 22 ? 536870912 : ht(), e.lanes |= t, ud |= t);
	}
	function hl(e, t) {
		if (!V) switch (e.tailMode) {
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
		switch (ta(t), t.tag) {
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
			case 3: return n = t.stateNode, r = null, e !== null && (r = e.memoizedState.cache), t.memoizedState.cache !== r && (t.flags |= 2048), _a(ka), Ne(), n.pendingContext && (n.context = n.pendingContext, n.pendingContext = null), (e === null || e.child === null) && (la(t) ? dl(t) : e === null || e.memoizedState.isDehydrated && !(t.flags & 256) || (t.flags |= 1024, da())), gl(t), null;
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
					e = Oe.current, la(t) ? H(t, e) : (e = hm(a, r, n), t.stateNode = e, dl(t));
				}
				return gl(t), t.subtreeFlags &= -33554433, null;
			case 5:
				if (Fe(t), a = t.type, e !== null && t.stateNode != null) e.memoizedProps !== r && dl(t);
				else {
					if (!r) {
						if (t.stateNode === null) throw Error(i(166));
						return gl(t), t.subtreeFlags &= -33554433, null;
					}
					if (o = Oe.current, la(t)) H(t, o);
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
						o[Dt] = t, o[Ot] = r;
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
					if (e = Ae.current, la(t)) {
						if (e = t.stateNode, n = t.memoizedProps, r = null, a = ra, a !== null) switch (a.tag) {
							case 27:
							case 5: r = a.memoizedProps;
						}
						e[Dt] = t, e = !!(e.nodeValue === n || r !== null && !0 === r.suppressHydrationWarning || ep(e.nodeValue, n)), e || sa(t, !0);
					} else e = lp(e).createTextNode(r), e[Dt] = t, t.stateNode = e;
				}
				return gl(t), null;
			case 31:
				if (n = t.memoizedState, e === null || e.memoizedState !== null) {
					if (r = la(t), n !== null) {
						if (e === null) {
							if (!r) throw Error(i(318));
							if (e = t.memoizedState, e = e === null ? null : e.dehydrated, !e) throw Error(i(557));
							e[Dt] = t;
						} else ua(), !(t.flags & 128) && (t.memoizedState = null), t.flags |= 4;
						gl(t), e = !1;
					} else n = da(), e !== null && e.memoizedState !== null && (e.memoizedState.hydrationErrors = n), e = !0;
					if (!e) return t.flags & 256 ? (Po(t), t) : (Po(t), null);
					if (t.flags & 128) throw Error(i(558));
				}
				return gl(t), null;
			case 13:
				if (r = t.memoizedState, e === null || e.memoizedState !== null && e.memoizedState.dehydrated !== null) {
					if (a = la(t), r !== null && r.dehydrated !== null) {
						if (e === null) {
							if (!a) throw Error(i(318));
							if (a = t.memoizedState, a = a === null ? null : a.dehydrated, !a) throw Error(i(317));
							a[Dt] = t;
						} else ua(), !(t.flags & 128) && (t.memoizedState = null), t.flags |= 4;
						gl(t), a = !1;
					} else a = da(), e !== null && e.memoizedState !== null && (e.memoizedState.hydrationErrors = a), a = !0;
					if (!a) return t.flags & 256 ? (Po(t), t) : (Po(t), null);
				}
				return Po(t), t.flags & 128 ? (t.lanes = n, t) : (n = r !== null, e = e !== null && e.memoizedState !== null, n && (r = t.child, a = null, r.alternate !== null && r.alternate.memoizedState !== null && r.alternate.memoizedState.cachePool !== null && (a = r.alternate.memoizedState.cachePool.pool), o = null, r.memoizedState !== null && r.memoizedState.cachePool !== null && (o = r.memoizedState.cachePool.pool), o !== a && (r.flags |= 2048)), n !== e && n && (t.child.flags |= 8192), ml(t, t.updateQueue), gl(t), null);
			case 4: return Ne(), e === null && Wf(t.stateNode.containerInfo), t.flags |= 67108864, gl(t), null;
			case 10: return _a(t.type), gl(t), null;
			case 19:
				if (Lo(t), r = t.memoizedState, r === null) return gl(t), null;
				if (a = !!(t.flags & 128), o = r.rendering, o === null) {
					if (a) hl(r, !1);
					else {
						if (ad !== 0 || e !== null && e.flags & 128) for (e = t.child; e !== null;) {
							if (o = Ro(e), o !== null) {
								for (t.flags |= 128, hl(r, !1), e = o.updateQueue, t.updateQueue = e, ml(t, e), t.subtreeFlags = 0, e = n, n = t.child; n !== null;) Fi(n, e), n = n.sibling;
								return Io(t, Fo.current & 1 | 2), V && Qi(t, r.treeForkCount), t.child;
							}
							e = e.sibling;
						}
						r.tail !== null && qe() > gd && (t.flags |= 128, a = !0, hl(r, !1), t.lanes = 4194304);
					}
				} else {
					if (!a) {
						if (e = Ro(o), e !== null) {
							if (t.flags |= 128, a = !0, e = e.updateQueue, t.updateQueue = e, ml(t, e), hl(r, !0), r.tail === null && r.tailMode !== "collapsed" && r.tailMode !== "visible" && !o.alternate && !V) return gl(t), null;
						} else 2 * qe() - r.renderingStartTime > gd && n !== 536870912 && (t.flags |= 128, a = !0, hl(r, !1), t.lanes = 4194304);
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
					return r.rendering = e, r.tail = e.sibling, r.renderingStartTime = qe(), e.sibling = null, o = Fo.current, o = a ? o & 1 | 2 : o & 1, r.tailMode === "visible" || r.tailMode === "collapsed" || !n || V ? Io(t, o) : (n = o, De(Oo, t), De(Fo, n), ko === null && (ko = t)), V && Qi(t, r.treeForkCount), e;
				}
				return gl(t), null;
			case 22:
			case 23: return Po(t), Do(), r = t.memoizedState !== null, e === null ? r && (t.flags |= 8192) : e.memoizedState !== null !== r && (t.flags |= 8192), r ? n & 536870912 && !(t.flags & 128) && (gl(t), t.subtreeFlags & 6 && (t.flags |= 8192)) : gl(t), n = t.updateQueue, n !== null && ml(t, n.retryQueue), n = null, e !== null && e.memoizedState !== null && e.memoizedState.cachePool !== null && (n = e.memoizedState.cachePool.pool), r = null, t.memoizedState !== null && t.memoizedState.cachePool !== null && (r = t.memoizedState.cachePool.pool), r !== n && (t.flags |= 2048), e !== null && Ee(Ha), null;
			case 24: return n = null, e !== null && (n = e.memoizedState.cache), t.memoizedState.cache !== n && (t.flags |= 2048), _a(ka), gl(t), null;
			case 25: return null;
			case 30: return t.flags |= 33554432, gl(t), null;
		}
		throw Error(i(156, t.tag));
	}
	function vl(e, t) {
		switch (ta(t), t.tag) {
			case 1: return e = t.flags, e & 65536 ? (t.flags = e & -65537 | 128, t) : null;
			case 3: return _a(ka), Ne(), e = t.flags, e & 65536 && !(e & 128) ? (t.flags = e & -65537 | 128, t) : null;
			case 26:
			case 27:
			case 5: return Fe(t), null;
			case 31:
				if (t.memoizedState !== null) {
					if (Po(t), t.alternate === null) throw Error(i(340));
					ua();
				}
				return e = t.flags, e & 65536 ? (t.flags = e & -65537 | 128, t) : null;
			case 13:
				if (Po(t), e = t.memoizedState, e !== null && e.dehydrated !== null) {
					if (t.alternate === null) throw Error(i(340));
					ua();
				}
				return e = t.flags, e & 65536 ? (t.flags = e & -65537 | 128, t) : null;
			case 19: return Lo(t), e = t.flags, e & 65536 ? (t.flags = e & -65537 | 128, e = t.memoizedState, e !== null && (e.rendering = null, e.tail = null), t.flags |= 4, t) : null;
			case 4: return Ne(), null;
			case 10: return _a(t.type), null;
			case 22:
			case 23: return Po(t), Do(), e !== null && Ee(Ha), e = t.flags, e & 65536 ? (t.flags = e & -65537 | 128, t) : null;
			case 24: return _a(ka), null;
			default: return null;
		}
	}
	function yl(e, t) {
		switch (ta(t), t.tag) {
			case 3:
				_a(ka), Ne();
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
				t.memoizedState !== null && Po(t);
				break;
			case 13:
				Po(t);
				break;
			case 19:
				Lo(t);
				break;
			case 10:
				_a(t.type);
				break;
			case 22:
			case 23:
				Po(t), Do(), e !== null && Ee(Ha);
				break;
			case 24: _a(ka);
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
				So(t, n);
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
							p(e.child, !1, Qp, o, void 0, void 0), e.stateNode = o;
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
			ip(r, e.type, n, t), r[Ot] = t;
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
		if (i === 5 || i === 6) i = e.stateNode, t ? (n.nodeType === 9 ? n.body : n.nodeName === "HTML" ? n.ownerDocument.body : n).insertBefore(i, t) : (t = n.nodeType === 9 ? n.body : n.nodeName === "HTML" ? n.ownerDocument.body : n, t.appendChild(i), n = n._reactRootContainer, n != null || t.onclick !== null || (t.onclick = xn)), El(e, r), I = !0;
		else if (i !== 4 && (i === 27 && (El(e, r), r = null, Sp(e.type) && (n = e.stateNode, t = null)), e = e.child, e !== null)) for (Fl(e, t, n, r), e = e.sibling; e !== null;) Fl(e, t, n, r), e = e.sibling;
	}
	function Il(e, t, n, r) {
		var i = e.tag;
		if (i === 5 || i === 6) i = e.stateNode, t ? n.insertBefore(i, t) : n.appendChild(i), El(e, r), I = !0;
		else if (i !== 4 && (i === 27 && (El(e, r), r = null, Sp(e.type) && (n = e.stateNode)), e = e.child, e !== null)) for (Il(e, t, n, r), e = e.sibling; e !== null;) Il(e, t, n, r), e = e.sibling;
	}
	function Ll(e) {
		var t = e.stateNode, n = e.memoizedProps;
		try {
			for (var r = e.type, i = t.attributes; i.length;) t.removeAttributeNode(i[0]);
			np(t, r, n), t[Dt] = e, t[Ot] = n;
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
						So(e, t);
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
					e.stateNode.nodeValue = t ? "" : e.memoizedProps, I = !0;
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
		t !== null && (e.alternate = null, vu(t)), e.child = null, e.deletions = null, e.sibling = null, e.tag === 5 && (t = e.stateNode, t !== null && Ft(t)), e.stateNode = null, e.return = null, e.dependencies = null, e.memoizedProps = null, e.memoizedState = null, e.pendingProps = null, e.stateNode = null, e.updateQueue = null;
	}
	var yu = null, bu = !1;
	function xu(e, t, n) {
		for (n = n.child; n !== null;) Su(e, t, n), n = n.sibling;
	}
	function Su(e, t, n) {
		if (nt && typeof nt.onCommitFiberUnmount == "function") try {
			nt.onCommitFiberUnmount(tt, n);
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
						(yu.nodeType === 9 ? yu.body : yu.nodeName === "HTML" ? yu.ownerDocument.body : yu).removeChild(n.stateNode), I = !0;
					} catch (e) {
						Z(n, t, e);
					}
					else try {
						yu.removeChild(n.stateNode), I = !0;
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
												r = a.getElementsByTagName("title")[0], (!r || r[Nt] || r[Dt] || r.namespaceURI === "http://www.w3.org/2000/svg" || r.hasAttribute("itemprop")) && (r = a.createElement(t), a.head.insertBefore(r, a.querySelector("head > title"))), np(r, t, n), r[Dt] = e, zt(r), t = r;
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
										r[Dt] = e, zt(r), t = r;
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
						pn(t, ""), I = !0;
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
						n.nodeValue = t, I = !0;
					} catch (t) {
						Z(e, e.return, t);
					}
				}
				break;
			case 3:
				if (I = !1, Wm = null, o = Ou, Ou = bm(t.containerInfo), Du(t, e, n), Ou = o, Au(e), a & 4 && r !== null && r.memoizedState.isDehydrated) try {
					Hh(t.containerInfo);
				} catch (t) {
					Z(e, e.return, t);
				}
				au && (au = !1, ju(e)), I = !1;
				break;
			case 4:
				a = iu, iu = ru, r = Yt(), o = Ou, Ou = bm(e.stateNode.containerInfo), Du(t, e, n), Au(e), Ou = o, I && lu && (uu = !0), I = r, iu = a;
				break;
			case 12:
				Du(t, e, n), Au(e);
				break;
			case 31:
				Du(t, e, n), Au(e), a & 4 && (t = e.updateQueue, t !== null && (e.updateQueue = null, Eu(e, t)));
				break;
			case 13:
				Du(t, e, n), Au(e), e.child.flags & 8192 && e.memoizedState !== null != (r !== null && r.memoizedState !== null) && (md = qe()), a & 4 && (t = e.updateQueue, t !== null && (e.updateQueue = null, Eu(e, t)));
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
				a & 512 && (K || r === null || Tl(r, r.return)), a = Yt(), o = lu, s = (n & 335544064) === n, c = e.memoizedProps, lu = s && bi(c.default, c.update) !== "none", Du(t, e, n), Au(e), s && r !== null && I && (e.flags |= 4), lu = o, I = a;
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
						n.flags & 32 && (pn(l, ""), n.flags &= -33), Il(e, Pl(e), l, s);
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
							if (l !== null) for (i.shared.hiddenCallbacks = null, i = 0; i < l.length; i++) xo(l[i], c);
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
		e !== null && e.memoizedState !== null && e.memoizedState.cachePool !== null && (n = e.memoizedState.cachePool.pool), e = null, t.memoizedState !== null && t.memoizedState.cachePool !== null && (e = t.memoizedState.cachePool.pool), e !== n && (e != null && e.refCount++, n != null && ja(n));
	}
	function Ru(e, t) {
		e = null, t.alternate !== null && (e = t.alternate.memoizedState.cache), t = t.memoizedState.cache, t !== e && (t.refCount++, e != null && ja(e));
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
				zu(e, t, n, r), i && du && (e = e.containerInfo, e = e.nodeType === 9 ? e.body : e.nodeName === "HTML" ? e.ownerDocument.body : e, e.style.viewTransitionName === "root" && (e.style.viewTransitionName = ""), e = e.ownerDocument.documentElement, e !== null && e.style.viewTransitionName === "none" && (e.style.viewTransitionName = "")), a & 2048 && (a = null, t.alternate !== null && (a = t.alternate.memoizedState.cache), t = t.memoizedState.cache, t !== a && (t.refCount++, a != null && ja(a)));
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
				case 24: ja(n.memoizedState.cache);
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
			var t = Ca(ka), n = t.data.get(e);
			return n === void 0 && (n = e(), t.data.set(e, n)), n;
		},
		cacheSignal: function() {
			return Ca(ka).controller.signal;
		}
	}, Qu = typeof WeakMap == "function" ? WeakMap : Map, q = 0, $u = null, J = null, Y = 0, X = 0, ed = null, td = !1, nd = !1, rd = !1, id = 0, ad = 0, od = 0, sd = 0, cd = 0, ld = 0, ud = 0, dd = null, fd = null, pd = !1, md = 0, hd = 0, gd = 1e400, _d = null, vd = null, yd = 0, bd = null, xd = null, Sd = 0, Cd = 0, wd = null, Td = null, Ed = null, Dd = null, Od = null, kd = 0, Ad = null;
	function jd() {
		return q & 2 && Y !== 0 ? Y & -Y : k.T === null ? wt() : Pf();
	}
	function Md() {
		if (ld === 0) {
			if (!(Y & 536870912) || V) {
				var e = ct;
				ct <<= 1, !(ct & 3932160) && (ct = 262144), ld = e;
			} else ld = 536870912;
		}
		return e = Oo.current, e !== null && (e.flags |= 32), ld;
	}
	function Nd(e, t) {
		if (t != null) {
			var n = e.stateNode, r = n.ref;
			r === null && (r = n.ref = Pp(vi(e.memoizedProps, n))), Dd === null && (Dd = []), Dd.push(t.bind(null, r));
		}
	}
	function Pd(e, t, n) {
		(e === $u && (X === 2 || X === 9) || e.cancelPendingCommit !== null) && (Vd(e, 0), Rd(e, Y, ld, !1)), _t(e, n), q & 2 && e === $u || (e === $u && (!(q & 2) && (sd |= n), ad === 4 && Rd(e, Y, ld, !1)), Ef(e));
	}
	function Fd(e, t, n) {
		if (q & 6) throw Error(i(327));
		var r = !n && !(t & 127) && (t & e.expiredLanes) === 0 || ft(e, t), a = r ? Yd(e, t) : qd(e, t, !0), o = r;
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
					if ((t & 62914560) === t && (a = md + 300 - qe(), 10 < a)) {
						if (Rd(r, t, ld, !td), dt(r, 0, !0) !== 0) break e;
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
			unsuspend: xn
		}, zl = null, Gu(t, a, d), h && (m = d, h = e.containerInfo, h = (h.nodeType === 9 ? h : h.ownerDocument).__reactViewTransition, h != null && (m.count++, m.waitingForViewTransition = !0, m = nh.bind(m), h.finished.then(m, m))), m = (a & 62914560) === a ? md - qe() : (a & 4194048) === a ? hd - qe() : 0, m = eh(d, m), m !== null) ? (Sd = a, e.cancelPendingCommit = m(nf.bind(null, e, t, a, n, r, i, o, s, c, l, u, d, null, f, p)), Rd(e, a, o, !l)) : nf(e, t, a, n, r, i, o, s, c, l, u, d);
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
		t = pt(e, t), t &= ~cd, t &= ~sd, e.suspendedLanes |= t, e.pingedLanes &= ~t, r && (e.warmLanes |= t), r = e.expirationTimes;
		for (var i = t; 0 < i;) {
			var a = 31 - it(i), o = 1 << a;
			r[a] = -1, i &= ~o;
		}
		n !== 0 && yt(e, n, t);
	}
	function zd() {
		return q & 6 ? !0 : (Df(0, !1), !1);
	}
	function Bd() {
		if (J !== null) {
			if (X === 0) var e = J.return;
			else e = J, ha = ma = null, ns(e), no = null, ro = 0, e = J;
			for (; e !== null;) yl(e.alternate, e), e = e.return;
			J = null;
		}
	}
	function Vd(e, t) {
		var n = e.timeoutHandle;
		return n !== -1 && (e.timeoutHandle = -1, _p(n)), n = e.cancelPendingCommit, n !== null && (e.cancelPendingCommit = null, n()), Sd = 0, Bd(), $u = e, J = n = Pi(e.current, null), Y = t, X = 0, ed = null, td = !1, nd = ft(e, t), rd = !1, ud = ld = cd = sd = od = ad = 0, fd = dd = null, pd = !1, id = pt(e, t), Ti(), n;
	}
	function Hd(e, t) {
		W = null, k.H = fc, t === Ka || t === Ja ? (t = eo(), X = 3) : t === qa ? (t = eo(), X = 4) : X = t === Ac ? 8 : typeof t == "object" && t && typeof t.then == "function" ? 6 : 1, ed = t, J === null && (ad = 1, wc(e, Hi(t, e.current)));
	}
	function Ud() {
		var e = Oo.current;
		return e === null ? !0 : (Y & 4194048) === Y ? ko === null : (Y & 62914560) === Y || Y & 536870912 ? e === ko : !1;
	}
	function Wd() {
		var e = k.H;
		return k.H = fc, e === null ? fc : e;
	}
	function Gd() {
		var e = k.A;
		return k.A = Zu, e;
	}
	function Kd() {
		ad = 4, td || (Y & 4194048) !== Y && Oo.current !== null || (nd = !0), !(od & 0x7ffffff) && !(sd & 0x7ffffff) || $u === null || Rd($u, Y, ld, !1);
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
							Oo.current === null && (t = !0);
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
		return t && e.shellSuspendCounter++, ha = ma = null, q = r, k.H = i, k.A = a, J === null && ($u = null, Y = 0, Ti()), o;
	}
	function Jd() {
		for (; J !== null;) Zd(J);
	}
	function Yd(e, t) {
		var n = q;
		q |= 2;
		var r = Wd(), a = Gd();
		$u !== e || Y !== t ? (_d = null, gd = qe() + 500, Vd(e, t)) : nd = ft(e, t);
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
							if (Xa(o)) {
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
							Xa(o) ? (X = 0, ed = null, Qd(t)) : (X = 0, ed = null, $d(e, t, o, 7));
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
		return ha = ma = null, k.H = r, k.A = a, q = n, J === null ? ($u = null, Y = 0, Ti(), ad) : 0;
	}
	function Xd() {
		for (; J !== null && !Ge();) Zd(J);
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
				ns(t);
				var r = t;
				r === ra && (V ? (ca(r), r.tag === 5 && r.stateNode != null && (B = r.stateNode)) : (ca(r), V = !0));
			default: yl(n, t), t = J = Fi(t, id), t = ul(n, t, id);
		}
		e.memoizedProps = e.pendingProps, t === null ? ef(e) : J = t;
	}
	function $d(e, t, n, r) {
		ha = ma = null, ns(t), no = null, ro = 0;
		var i = t.return;
		try {
			if (kc(e, i, t, n, Y)) {
				ad = 1, wc(e, Hi(n, e.current)), J = null;
				return;
			}
		} catch (t) {
			if (i !== null) throw J = i, t;
			ad = 1, wc(e, Hi(n, e.current)), J = null;
			return;
		}
		t.flags & 32768 ? (V || r === 1 ? e = !0 : nd || Y & 536870912 ? e = !1 : (td = e = !0, (r === 2 || r === 9 || r === 3 || r === 6) && (r = Oo.current, r !== null && r.tag === 13 && (r.flags |= 16384))), tf(t, e)) : ef(t);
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
		if (Cd = s, s |= wi, vt(e, n, s, r, i, a), Dd = null, (n & 335544064) === n ? (Od = Pa(e), r = 10262) : (Od = null, r = 10256), (t.subtreeFlags & r) !== 0 || (t.flags & r) !== 0 ? (e.callbackNode = null, e.callbackPriority = 0, yf(Ze, function() {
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
			Ed = null, Ke();
			var t = bd, n = xd, r = Sd, i = Td, a = (r & 335544064) === r ? 10262 : 10256;
			if ((n.subtreeFlags & a) !== 0 || (n.flags & a) !== 0 ? yd = 5 : (yd = 0, xd = bd = null, uf(t, t.pendingLanes)), a = t.pendingLanes, a === 0 && (vd = null), Ct(r), n = n.stateNode, nt && typeof nt.onCommitFiberRoot == "function") try {
				nt.onCommitFiberRoot(tt, n, void 0, (n.current.flags & 128) == 128);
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
		(e.pooledCacheLanes &= t) === 0 && (t = e.pooledCache, t != null && (e.pooledCache = null, ja(t)));
	}
	function df() {
		return Ed !== null && (Ed.skipTransition(), Ed = null), sf(), cf(), lf(), ff();
	}
	function ff() {
		if (yd !== 5) return !1;
		var e = bd, t = Cd;
		Cd = 0;
		var n = Ct(Sd), r = k.T, a = A.p;
		try {
			A.p = 32 > n ? 32 : n, k.T = null, n = wd, wd = null;
			var o = bd, s = Sd;
			if (yd = 0, xd = bd = null, Sd = 0, q & 6) throw Error(i(331));
			var c = q;
			if (q |= 4, Ju(o.current), Bu(o, o.current, s, n), q = c, Df(0, !1), nt && typeof nt.onPostCommitFiberRoot == "function") try {
				nt.onPostCommitFiberRoot(tt, o);
			} catch {}
			return !0;
		} finally {
			A.p = a, k.T = r, uf(e, t);
		}
	}
	function pf(e, t, n) {
		t = Hi(n, t), t = Ec(e.stateNode, t, 2), e = ho(e, t, 2), e !== null && (_t(e, 2), Ef(e));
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
					e = Hi(n, e), n = Dc(2), r = ho(t, n, 2), r !== null && (Oc(n, r, t, e), _t(r, 2), Ef(r));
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
		r !== null && r.delete(t), e.pingedLanes |= e.suspendedLanes & n, e.warmLanes &= ~n, $u === e && (Y & n) === n && (ad === 4 || ad === 3 && (Y & 62914560) === Y && 300 > qe() - md ? q & 2 ? cd |= n : Vd(e, 0) : cd |= n, ud === Y && (ud = 0)), Ef(e);
	}
	function gf(e, t) {
		t === 0 && (t = ht()), e = Di(e, t), e !== null && (_t(e, t), Ef(e));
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
		return Ue(e, t);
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
								a = (1 << 31 - it(42 | e) + 1) - 1, a &= i & ~(o & ~s), a = a & 0xc000095 ? a & 0xc000095 | 1 : a ? a | 2 : 0;
							}
							a !== 0 && (n = !0, Mf(r, a));
						} else a = Y, a = dt(r, r === $u ? a : 0, r.cancelPendingCommit !== null || r.timeoutHandle !== -1), !(a & 3) || ft(r, a) || (n = !0, Mf(r, a));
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
		for (var t = qe(), n = null, r = bf; r !== null;) {
			var i = r.next, a = Af(r, t);
			a === 0 ? (r.next = null, n === null ? bf = i : n.next = i, i === null && (xf = n)) : (n = r, (e !== 0 || a & 3) && (Cf = !0)), r = i;
		}
		yd !== 0 && yd !== 5 || Df(e, !1), Tf !== 0 && (Tf = 0);
	}
	function Af(e, t) {
		for (var n = e.suspendedLanes, r = e.pingedLanes, i = e.expirationTimes, a = e.pendingLanes & -62914561; 0 < a;) {
			var o = 31 - it(a), s = 1 << o, c = i[o];
			c === -1 ? ((s & n) === 0 || (s & r) !== 0) && (i[o] = mt(s, t)) : c <= t && (e.expiredLanes |= s), a &= ~s;
		}
		if (t = $u, n = Y, n = dt(e, e === t ? n : 0, e.cancelPendingCommit !== null || e.timeoutHandle !== -1), r = e.callbackNode, n === 0 || e === t && (X === 2 || X === 9) || e.cancelPendingCommit !== null) return r !== null && r !== null && We(r), e.callbackNode = null, e.callbackPriority = 0;
		if (!(n & 3) || ft(e, n)) {
			if (t = n & -n, t === e.callbackPriority) return t;
			switch (r !== null && We(r), Ct(n)) {
				case 2:
				case 8:
					n = Xe;
					break;
				case 32:
					n = Ze;
					break;
				case 268435456:
					n = M;
					break;
				default: n = Ze;
			}
			return r = jf.bind(null, e), n = Ue(n, r), e.callbackPriority = t, e.callbackNode = n, t;
		}
		return r !== null && r !== null && We(r), e.callbackPriority = 2, e.callbackNode = null, 2;
	}
	function jf(e, t) {
		if (yd !== 0 && yd !== 5) return e.callbackNode = null, e.callbackPriority = 0, null;
		var n = e.callbackNode;
		if (df() && e.callbackNode !== n) return null;
		var r = Y;
		return r = dt(e, e === $u ? r : 0, e.cancelPendingCommit !== null || e.timeoutHandle !== -1), r === 0 ? null : (Fd(e, r, t), Af(e, qe()), e.callbackNode != null && e.callbackNode === n ? jf.bind(null, e) : null);
	}
	function Mf(e, t) {
		if (df()) return null;
		Fd(e, t, !0);
	}
	function Nf() {
		bp(function() {
			q & 6 ? Ue(Ye, Of) : kf();
		});
	}
	function Pf() {
		if (Tf === 0) {
			var e = U;
			e === 0 && (e = st, st <<= 1, !(st & 261888) && (st = 256)), Tf = e;
		}
		return Tf;
	}
	function Ff(e) {
		return e == null || typeof e == "symbol" || typeof e == "boolean" ? null : typeof e == "function" ? e : bn(e);
	}
	function If(e, t, n, r, i) {
		if (t === "submit" && n && n.stateNode === i) {
			var a = Ff((i[Ot] || null).action), o = r.submitter;
			o && (t = (t = o[Ot] || null) ? Ff(t.formAction) : o.getAttribute("formAction"), t !== null && (a = t, o = null));
			var s = new Hn("action", "action", null, r, i);
			e.push({
				event: s,
				listeners: [{
					instance: null,
					listener: function() {
						if (r.defaultPrevented) {
							if (Tf !== 0) {
								var e = new FormData(i, o);
								Qs(n, {
									pending: !0,
									data: e,
									method: i.method,
									action: a
								}, null, e);
							}
						} else typeof a == "function" && (s.preventDefault(), e = new FormData(i, o), Qs(n, {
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
	gi(si, "onAnimationEnd"), gi(ci, "onAnimationIteration"), gi(li, "onAnimationStart"), gi("dblclick", "onDoubleClick"), gi("focusin", "onFocus"), gi("focusout", "onBlur"), gi(ui, "onTransitionRun"), gi(di, "onTransitionStart"), gi(fi, "onTransitionCancel"), gi(pi, "onTransitionEnd"), Wt("onMouseEnter", ["mouseout", "mouseover"]), Wt("onMouseLeave", ["mouseout", "mouseover"]), Wt("onPointerEnter", ["pointerout", "pointerover"]), Wt("onPointerLeave", ["pointerout", "pointerover"]), Ut("onChange", "change click focusin focusout input keydown keyup selectionchange".split(" ")), Ut("onSelect", "focusout contextmenu dragend focusin keydown keyup mousedown mouseup selectionchange".split(" ")), Ut("onBeforeInput", [
		"compositionend",
		"keypress",
		"textInput",
		"paste"
	]), Ut("onCompositionEnd", "compositionend focusout keydown keypress keyup mousedown".split(" ")), Ut("onCompositionStart", "compositionstart focusout keydown keypress keyup mousedown".split(" ")), Ut("onCompositionUpdate", "compositionupdate focusout keydown keypress keyup mousedown".split(" "));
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
		var n = t[P];
		n === void 0 && (n = t[P] = /* @__PURE__ */ new Set());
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
			e[Uf] = !0, Vt.forEach(function(t) {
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
		n = i.bind(null, t, n, e), i = void 0, !jn || t !== "touchstart" && t !== "touchmove" && t !== "wheel" || (i = !0), r ? i === void 0 ? e.addEventListener(t, n, !0) : e.addEventListener(t, n, {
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
						if (h = g.stateNode, g = g.tag, g !== 5 && g !== 26 && g !== 27 || h === null || p === null || (g = kn(m, p), g != null && d.push(qf(m, g, h))), f) break;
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
					if (l = e === "mouseover" || e === "pointerover", c = e === "mouseout" || e === "pointerout", l && n !== Sn && (u = n.relatedTarget || n.fromElement) && (It(u) || u[kt])) break e;
					(c || l) && (u = i.window === i ? i : (l = i.ownerDocument) ? l.defaultView || l.parentWindow : window, c ? (l = n.relatedTarget || n.toElement, c = r, l = l ? It(l) : null, l !== null && (f = o(l), d = l.tag, l !== f || d !== 5 && d !== 27 && d !== 6) && (l = null)) : (c = null, l = r), c !== l && (d = Yn, g = "onMouseLeave", p = "onMouseEnter", m = "mouse", (e === "pointerout" || e === "pointerover") && (d = sr, g = "onPointerLeave", p = "onPointerEnter", m = "pointer"), f = c == null ? u : F(c), h = l == null ? u : F(l), u = new d(g, m + "leave", c, n, i), u.target = f, u.relatedTarget = h, g = null, It(i) === r && (d = new d(p, m + "enter", l, n, i), d.target = h, d.relatedTarget = f, g = d), f = g, d = c && l ? ee(c, l, Yf) : null, c !== null && Xf(s, u, c, d, !1), l !== null && f !== null && Xf(s, f, l, d, !0)));
				}
				e: {
					if (c = r ? F(r) : window, l = c.nodeName && c.nodeName.toLowerCase(), l === "select" || l === "input" && c.type === "file") var _ = Ar;
					else if (L(c)) {
						if (jr) _ = Br;
						else {
							_ = Rr;
							var v = Lr;
						}
					} else l = c.nodeName, !l || l.toLowerCase() !== "input" || c.type !== "checkbox" && c.type !== "radio" ? r && _n(r.elementType) && (_ = Ar) : _ = zr;
					if (_ && (_ = _(e, r))) {
						Er(s, _, n, i);
						break e;
					}
					v && v(e, c, r);
				}
				switch (v = r ? F(r) : window, e) {
					case "focusin":
						(L(v) || v.contentEditable === "true") && (Zr = v, Qr = r, $r = null);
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
				if (mr) e: {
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
				else Sr ? br(e, n) && (b = "onCompositionEnd") : e === "keydown" && n.keyCode === 229 && (b = "onCompositionStart");
				b && (_r && n.locale !== "ko" && (Sr || b !== "onCompositionStart" ? b === "onCompositionEnd" && Sr && (y = In()) : (Nn = i, Pn = "value" in Nn ? Nn.value : Nn.textContent, Sr = !0)), v = Jf(r, b), 0 < v.length && (b = new er(b, e, null, n, i), s.push({
					event: b,
					listeners: v
				}), y ? b.data = y : (y = xr(n), y !== null && (b.data = y)))), (y = gr ? Cr(e, n) : wr(e, n)) && (b = Jf(r, "onBeforeInput"), 0 < b.length && (v = new er("onBeforeInput", "beforeinput", null, n, i), s.push({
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
			if (i = i.tag, i !== 5 && i !== 26 && i !== 27 || a === null || (i = kn(e, n), i != null && r.unshift(qf(e, i, a)), i = kn(e, t), i != null && r.push(qf(e, i, a))), e.tag === 3) return r;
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
			s !== 5 && s !== 26 && s !== 27 || l === null || (c = l, i ? (l = kn(n, a), l != null && o.unshift(qf(n, l, c))) : i || (l = kn(n, a), l != null && o.push(qf(n, l, c)))), n = n.return;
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
				if (typeof r == "string") t === "body" || t === "textarea" && r === "" || pn(e, r);
				else if (typeof r == "number" || typeof r == "bigint") t !== "body" && pn(e, "" + r);
				else return;
				break;
			case "className":
				Zt(e, "class", r);
				break;
			case "tabIndex":
				Zt(e, "tabindex", r);
				break;
			case "dir":
			case "role":
			case "viewBox":
			case "width":
			case "height":
				Zt(e, n, r);
				break;
			case "style":
				gn(e, r, o);
				return;
			case "data": if (t !== "object") {
				Zt(e, "data", r);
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
				if (typeof o == "function" && (n === "formAction" ? (t !== "input" && $(e, t, "name", a.name, a, null), $(e, t, "formEncType", a.formEncType, a, null), $(e, t, "formMethod", a.formMethod, a, null), $(e, t, "formTarget", a.formTarget, a, null)) : ($(e, t, "encType", a.encType, a, null), $(e, t, "method", a.method, a, null), $(e, t, "target", a.target, a, null))), r == null || typeof r == "symbol" || typeof r == "boolean") {
					e.removeAttribute(n);
					break;
				}
				r = bn(r), e.setAttribute(n, r);
				break;
			case "onClick":
				r != null && (e.onclick = xn);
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
				Q("beforetoggle", e), Q("toggle", e), Xt(e, "popover", r);
				break;
			case "xlinkActuate":
				Qt(e, "http://www.w3.org/1999/xlink", "xlink:actuate", r);
				break;
			case "xlinkArcrole":
				Qt(e, "http://www.w3.org/1999/xlink", "xlink:arcrole", r);
				break;
			case "xlinkRole":
				Qt(e, "http://www.w3.org/1999/xlink", "xlink:role", r);
				break;
			case "xlinkShow":
				Qt(e, "http://www.w3.org/1999/xlink", "xlink:show", r);
				break;
			case "xlinkTitle":
				Qt(e, "http://www.w3.org/1999/xlink", "xlink:title", r);
				break;
			case "xlinkType":
				Qt(e, "http://www.w3.org/1999/xlink", "xlink:type", r);
				break;
			case "xmlBase":
				Qt(e, "http://www.w3.org/XML/1998/namespace", "xml:base", r);
				break;
			case "xmlLang":
				Qt(e, "http://www.w3.org/XML/1998/namespace", "xml:lang", r);
				break;
			case "xmlSpace":
				Qt(e, "http://www.w3.org/XML/1998/namespace", "xml:space", r);
				break;
			case "is":
				Xt(e, "is", r);
				break;
			case "innerText":
			case "textContent": return;
			default: if (!(2 < n.length) || n[0] !== "o" && n[0] !== "O" || n[1] !== "n" && n[1] !== "N") n = vn.get(n) || n, Xt(e, n, r);
			else return;
		}
		I = !0;
	}
	function tp(e, t, n, r, a, o) {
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
				r != null && Q("scroll", e);
				return;
			case "onScrollEnd":
				r != null && Q("scrollend", e);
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
				if (!Ht.hasOwnProperty(n)) e: {
					if (n[0] === "o" && n[1] === "n" && (a = n.endsWith("Capture"), o = n.slice(2, a ? n.length - 7 : void 0), t = e[Ot] || null, t = t == null ? null : t[n], typeof t == "function" && e.removeEventListener(o, t, a), typeof r == "function")) {
						typeof t != "function" && t !== null && (n in e ? e[n] = null : e.hasAttribute(n) && e.removeAttribute(n)), e.addEventListener(o, r, a);
						break e;
					}
					I = !0, n in e ? e[n] = r : !0 === r ? e.setAttribute(n, "") : Xt(e, n, r);
				}
				return;
		}
		I = !0;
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
				cn(e, o, c, l, u, s, a, !1);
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
				t = o, n = s, e.multiple = !!r, t == null ? n != null && un(e, !!r, n, !0) : un(e, !!r, t, !1);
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
				fn(e, r, a, o);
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
			default: if (_n(t)) {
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
							m !== f && (I = !0), o = m;
							break;
						case "name":
							m !== f && (I = !0), a = m;
							break;
						case "checked":
							m !== f && (I = !0), u = m;
							break;
						case "defaultChecked":
							m !== f && (I = !0), d = m;
							break;
						case "value":
							m !== f && (I = !0), s = m;
							break;
						case "defaultValue":
							m !== f && (I = !0), c = m;
							break;
						case "children":
						case "dangerouslySetInnerHTML":
							if (m != null) throw Error(i(137, t));
							break;
						default: m !== f && $(e, t, p, m, r, f);
					}
				}
				sn(e, s, c, l, u, d, o, a);
				return;
			case "select":
				for (o in m = s = c = p = null, n) if (l = n[o], n.hasOwnProperty(o) && l != null) switch (o) {
					case "value": break;
					case "multiple": m = l;
					default: r.hasOwnProperty(o) || $(e, t, o, null, r, l);
				}
				for (a in r) if (o = r[a], l = n[a], r.hasOwnProperty(a) && (o != null || l != null)) switch (a) {
					case "value":
						o !== l && (I = !0), p = o;
						break;
					case "defaultValue":
						o !== l && (I = !0), c = o;
						break;
					case "multiple": o !== l && (I = !0), s = o;
					default: o !== l && $(e, t, a, o, r, l);
				}
				t = c, n = s, r = m, p == null ? !!r != !!n && (t == null ? un(e, !!n, n ? [] : "", !1) : un(e, !!n, t, !0)) : un(e, !!n, p, !1);
				return;
			case "textarea":
				for (c in m = p = null, n) if (a = n[c], n.hasOwnProperty(c) && a != null && !r.hasOwnProperty(c)) switch (c) {
					case "value":
					case "children": break;
					default: $(e, t, c, null, r, a);
				}
				for (s in r) if (a = r[s], o = n[s], r.hasOwnProperty(s) && (a != null || o != null)) switch (s) {
					case "value":
						a !== o && (I = !0), p = a;
						break;
					case "defaultValue":
						a !== o && (I = !0), m = a;
						break;
					case "children": break;
					case "dangerouslySetInnerHTML":
						if (a != null) throw Error(i(91));
						break;
					default: a !== o && $(e, t, s, a, r, o);
				}
				dn(e, p, m);
				return;
			case "option":
				for (var h in n) p = n[h], n.hasOwnProperty(h) && p != null && !r.hasOwnProperty(h) && (h === "selected" ? e.selected = !1 : $(e, t, h, null, r, p));
				for (l in r) p = r[l], m = n[l], r.hasOwnProperty(l) && p !== m && (p != null || m != null) && (l === "selected" ? (p !== m && (I = !0), e.selected = p && typeof p != "function" && typeof p != "symbol") : $(e, t, l, p, r, m));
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
			default: if (_n(t)) {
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
		return n = lp(n).createElement(e), n[Dt] = r, n[Ot] = t, np(n, e, t), zt(n), n;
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
						a[Nt] || s === "SCRIPT" || s === "STYLE" || s === "LINK" && a.rel.toLowerCase() === "stylesheet" || n.removeChild(a), a = o;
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
		return t = typeof t == "number" ? { duration: t } : E({}, t), t.pseudoElement = this._selector, this._scope.animate(e, t);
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
				}), p(this._fragmentFiber.child, !1, Ip, e, s, r);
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
			i = Rp(i.optionsOrUseCapture), p(this._fragmentFiber.child, !1, Lp, e, n, i), r.splice(t, 1), a !== null && a();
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
		var t = h(this._fragmentFiber);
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
		p(this._fragmentFiber.child, !0, Vp, e, void 0, void 0);
	};
	function Vp(e, t) {
		return e.tag !== 6 && (e = b(e), pm(e, t));
	}
	Fp.prototype.focusLast = function(e) {
		var t = [];
		p(this._fragmentFiber.child, !0, Hp, t, void 0, void 0);
		for (var n = t.length - 1; 0 <= n && !Vp(t[n], e); n--);
	};
	function Hp(e, t) {
		return t.push(e), !1;
	}
	Fp.prototype.blur = function() {
		var e = h(this._fragmentFiber);
		e !== null && (e = b(e), e = lp(e).activeElement, e !== null && p(this._fragmentFiber.child, !1, Up, e, void 0, void 0));
	};
	function Up(e, t) {
		return e.tag !== 6 && (e = b(e), e === t || e.contains(t) ? (t.blur(), !0) : !1);
	}
	Fp.prototype.observeUsing = function(e) {
		this._observers === null && (this._observers = /* @__PURE__ */ new Set()), this._observers.add(e), p(this._fragmentFiber.child, !1, Wp, e, void 0, void 0);
	};
	function Wp(e, t) {
		return e.tag === 6 || (e = b(e), t.observe(e)), !1;
	}
	Fp.prototype.unobserveUsing = function(e) {
		var t = this._observers;
		if (t !== null && t.has(e)) {
			t.delete(e), p(this._fragmentFiber.child, !1, Gp, e, void 0, void 0);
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
		return p(this._fragmentFiber.child, !1, Yp, e, void 0, void 0), e;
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
		var t = h(this._fragmentFiber);
		return t === null ? this : b(t).getRootNode(e);
	}, Fp.prototype.compareDocumentPosition = function(e) {
		var t = h(this._fragmentFiber);
		if (t === null) return Node.DOCUMENT_POSITION_DISCONNECTED;
		var n = [];
		p(this._fragmentFiber.child, !1, Hp, n, void 0, void 0);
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
		return e & Node.DOCUMENT_POSITION_PRECEDING ? ((t = !!a) && !(t = a === n) && (t = ee(n, a, T), t === null ? t = !1 : (p(t, !0, C, a, n), a = x, x = null, t = a !== null)), t) : e & Node.DOCUMENT_POSITION_FOLLOWING ? ((t = !!a) && !(t = a === r) && (t = ee(r, a, T), t === null ? t = !1 : (p(t, !0, w, a, r), a = x, S = x = null, t = a !== null)), t) : !1;
	}
	function Zp(e, t) {
		var n = e.ownerDocument.createRange();
		n.selectNodeContents(e), e = n.getBoundingClientRect(), window.scrollTo(window.scrollX + e.left, t ? window.scrollY + e.top : window.scrollY + e.bottom - window.innerHeight);
	}
	Fp.prototype.scrollIntoView = function(e) {
		if (typeof e == "object") throw Error(i(566));
		var t = [];
		p(this._fragmentFiber.child, !1, Hp, t, void 0, void 0);
		var n = !1 !== e;
		if (t.length === 0) {
			var r = v(this._fragmentFiber);
			if (r = n ? r[1] || r[0] || h(this._fragmentFiber) : r[0] || r[1], r === null) return;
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
					nm(n), Ft(n);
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
		n.dangerouslySetInnerHTML != null && (e.textContent = ""), e.onclick === xn && (e.onclick = null), Ft(e);
	}
	function _m(e) {
		for (var t = e.attributes; t.length;) e.removeAttributeNode(t[0]);
		Ft(e);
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
		var t = Lt(e);
		t !== null && t.tag === 5 && t.type === "form" ? ec(t) : xm.r(e);
	}
	var wm = typeof document > "u" ? null : document;
	function Tm(e, t, n) {
		var r = wm;
		if (r && typeof t == "string" && t) {
			var i = on(t);
			i = "link[rel=\"" + e + "\"][href=\"" + i + "\"]", typeof n == "string" && (i += "[crossorigin=\"" + n + "\"]"), ym.has(i) || (ym.add(i), e = {
				rel: e,
				crossOrigin: n,
				href: t
			}, r.querySelector(i) === null && (t = r.createElement("link"), np(t, "link", e), zt(t), r.head.appendChild(t)));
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
			var i = "link[rel=\"preload\"][as=\"" + on(t) + "\"]";
			t === "image" && n && n.imageSrcSet ? (i += "[imagesrcset=\"" + on(n.imageSrcSet) + "\"]", typeof n.imageSizes == "string" && (i += "[imagesizes=\"" + on(n.imageSizes) + "\"]")) : i += "[href=\"" + on(e) + "\"]";
			var a = i;
			switch (t) {
				case "style":
					a = Pm(e);
					break;
				case "script": a = Rm(e);
			}
			if (!(vm.has(a) || (e = E({
				rel: "preload",
				href: t === "image" && n && n.imageSrcSet ? void 0 : e,
				as: t
			}, n), vm.set(a, e), r.querySelector(i) !== null || t === "style" && r.querySelector(Fm(a)) || t === "script" && r.querySelector(zm(a))))) {
				var o = r.createElement("link");
				np(o, "link", e), t === "style" && (o[Pt] = !0, o.onload = o.onerror = function() {
					Bt(o);
				}), zt(o), r.head.appendChild(o);
			}
		}
	}
	function km(e, t) {
		xm.m(e, t);
		var n = wm;
		if (n && e) {
			var r = t && typeof t.as == "string" ? t.as : "script", i = "link[rel=\"modulepreload\"][as=\"" + on(r) + "\"][href=\"" + on(e) + "\"]", a = i;
			switch (r) {
				case "audioworklet":
				case "paintworklet":
				case "serviceworker":
				case "sharedworker":
				case "worker":
				case "script": a = Rm(e);
			}
			if (!vm.has(a) && (e = E({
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
				r = n.createElement("link"), np(r, "link", e), zt(r), n.head.appendChild(r);
			}
		}
	}
	function Am(e, t, n) {
		xm.S(e, t, n);
		var r = wm;
		if (r && e) {
			var i = Rt(r).hoistableStyles, a = Pm(e);
			t = t || "default";
			var o = i.get(a);
			if (!o) {
				var s = {
					loading: 0,
					preload: null
				};
				if (o = r.querySelector(Fm(a))) s.loading = 5;
				else {
					e = E({
						rel: "stylesheet",
						href: e,
						"data-precedence": t
					}, n), (n = vm.get(a)) && Hm(e, n);
					var c = o = r.createElement("link");
					zt(c), np(c, "link", e), c._p = new Promise(function(e, t) {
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
			var r = Rt(n).hoistableScripts, i = Rm(e), a = r.get(i);
			a || (a = n.querySelector(zm(i)), a || (e = E({
				src: e,
				async: !0
			}, t), (t = vm.get(i)) && Um(e, t), a = n.createElement("script"), zt(a), np(a, "link", e), n.head.appendChild(a)), a = {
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
			var r = Rt(n).hoistableScripts, i = Rm(e), a = r.get(i);
			a || (a = n.querySelector(zm(i)), a || (e = E({
				src: e,
				async: !0,
				type: "module"
			}, t), (t = vm.get(i)) && Um(e, t), a = n.createElement("script"), zt(a), np(a, "link", e), n.head.appendChild(a)), a = {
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
			case "style": return typeof n.precedence == "string" && typeof n.href == "string" ? (n = Pm(n.href), t = Rt(a).hoistableStyles, r = t.get(n), r || (r = {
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
					var o = Rt(a).hoistableStyles, s = o.get(e);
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
			case "script": return t = n.async, n = n.src, typeof n == "string" && t && typeof t != "function" && typeof t != "symbol" ? (n = Rm(n), t = Rt(a).hoistableScripts, r = t.get(n), r || (r = {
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
		return "href=\"" + on(e) + "\"";
	}
	function Fm(e) {
		return "link[rel=\"stylesheet\"][" + e + "]";
	}
	function Im(e) {
		return E({}, e, {
			"data-precedence": e.precedence,
			precedence: null
		});
	}
	function Lm(e, t, n, r) {
		if (t = e.querySelector("link[rel=\"preload\"][as=\"style\"][" + t + "]")) {
			if (!0 !== t[Pt]) {
				r.loading = 1;
				return;
			}
		} else t = e.createElement("link"), t[Pt] = !0, t.onload = t.onerror = Bt.bind(null, t), np(t, "link", n), zt(t), e.head.appendChild(t);
		r.preload = t, t.addEventListener("load", function() {
			return r.loading |= 1;
		}), t.addEventListener("error", function() {
			return r.loading |= 2;
		});
	}
	function Rm(e) {
		return "[src=\"" + on(e) + "\"]";
	}
	function zm(e) {
		return "script[async]" + e;
	}
	function Bm(e, t, n) {
		if (t.count++, t.instance === null) switch (t.type) {
			case "style":
				var r = e.querySelector("style[data-href~=\"" + on(n.href) + "\"]");
				if (r) return t.instance = r, zt(r), r;
				var a = E({}, n, {
					"data-href": n.href,
					"data-precedence": n.precedence,
					href: null,
					precedence: null
				});
				return r = (e.ownerDocument || e).createElement("style"), zt(r), np(r, "style", a), Vm(r, n.precedence, e), t.instance = r;
			case "stylesheet":
				a = Pm(n.href);
				var o = e.querySelector(Fm(a));
				if (o) return t.state.loading |= 4, t.instance = o, zt(o), o;
				r = Im(n), (a = vm.get(a)) && Hm(r, a), o = (e.ownerDocument || e).createElement("link"), zt(o);
				var s = o;
				return s._p = new Promise(function(e, t) {
					s.onload = e, s.onerror = t;
				}), np(o, "link", r), t.state.loading |= 4, Vm(o, n.precedence, e), t.instance = o;
			case "script": return o = Rm(n.src), (a = e.querySelector(zm(o))) ? (t.instance = a, zt(a), a) : (r = n, (a = vm.get(o)) && (r = E({}, n), Um(r, a)), e = e.ownerDocument || e, a = e.createElement("script"), zt(a), np(a, "link", r), e.head.appendChild(a), t.instance = a);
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
			if (!(a[Nt] || a[Dt] || e === "link" && a.getAttribute("rel") === "stylesheet") && a.namespaceURI !== "http://www.w3.org/2000/svg") {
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
					t = a._p, typeof t == "object" && t && typeof t.then == "function" && (e.count++, e = nh.bind(e), t.then(e, e)), n.state.loading |= 4, n.instance = a, zt(a);
					return;
				}
				a = t.ownerDocument || t, r = Im(r), (i = vm.get(i)) && Hm(r, i), a = a.createElement("link"), zt(a);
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
		$$typeof: ce,
		Provider: null,
		Consumer: null,
		_currentValue: Se,
		_currentValue2: Se,
		_threadCount: 0
	};
	function ch(e, t, n, r, i, a, o, s, c) {
		this.tag = 1, this.containerInfo = e, this.pingCache = this.current = this.pendingChildren = null, this.timeoutHandle = -1, this.callbackNode = this.next = this.pendingContext = this.context = this.cancelPendingCommit = null, this.callbackPriority = 0, this.expirationTimes = gt(-1), this.entangledLanes = this.shellSuspendCounter = this.errorRecoveryDisabledLanes = this.expiredLanes = this.warmLanes = this.pingedLanes = this.suspendedLanes = this.pendingLanes = 0, this.entanglements = gt(0), this.hiddenUpdates = gt(null), this.identifierPrefix = r, this.onUncaughtError = i, this.onCaughtError = a, this.onRecoverableError = o, this.pooledCache = null, this.pooledCacheLanes = 0, this.formState = c, this.transitionTypes = null, this.incompleteTransitions = /* @__PURE__ */ new Map();
	}
	function lh(e, t, n, r, i, a, o, s, c, l, u, d) {
		return e = new ch(e, t, n, o, c, l, u, d, s), t = 1, !0 === a && (t |= 24), a = Mi(3, null, null, t), e.current = a, a.stateNode = e, t = Aa(), t.refCount++, e.pooledCache = t, t.refCount++, a.memoizedState = {
			element: r,
			isDehydrated: n,
			cache: t
		}, fo(a), e;
	}
	function uh(e) {
		return e ? e = Ai : Ai;
	}
	function dh(e, t, n, r, i, a) {
		i = uh(i), r.context === null ? r.context = i : r.pendingContext = i, r = mo(t), r.payload = { element: n }, a = a === void 0 ? null : a, a !== null && (r.callback = a), n = ho(e, r, t), n !== null && (Pd(n, e, t), go(n, e, t));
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
			var t = Di(e, 67108864);
			t !== null && Pd(t, e, 67108864), ph(e, 67108864);
		}
	}
	function hh(e) {
		if (e.tag === 13 || e.tag === 31) {
			var t = jd();
			t = St(t);
			var n = Di(e, t);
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
					var a = Lt(i);
					if (a !== null) switch (a.tag) {
						case 3:
							if (a = a.stateNode, a.current.memoizedState.isDehydrated) {
								var o = ut(a.pendingLanes);
								if (o !== 0) {
									var s = a;
									for (s.pendingLanes |= 2, s.entangledLanes |= 2; o;) {
										var c = 1 << 31 - it(o);
										s.entanglements[1] |= c, o &= ~c;
									}
									Ef(a), !(q & 6) && (gd = qe() + 500, Df(0, !1));
								}
							}
							break;
						case 31:
						case 13: s = Di(a, 2), s !== null && Pd(s, a, 2), zd(), ph(a, 2);
					}
					if (a = bh(r), a === null && Kf(e, t, r, xh, n), a === i) break;
					i = a;
				}
				i !== null && r.stopPropagation();
			} else Kf(e, t, r, null, n);
		}
	}
	function bh(e) {
		return e = Cn(e), Sh(e);
	}
	var xh = null;
	function Sh(e) {
		if (xh = null, e = It(e), e !== null) {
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
			case "message": switch (Je()) {
				case Ye: return 2;
				case Xe: return 8;
				case Ze:
				case Qe: return 32;
				case M: return 268435456;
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
		}, t !== null && (t = Lt(t), t !== null && mh(t)), e) : (e.eventSystemFlags |= r, t = e.targetContainers, i !== null && t.indexOf(i) === -1 && t.push(i), e);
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
		var t = It(e.target);
		if (t !== null) {
			var n = o(t);
			if (n !== null) {
				if (t = n.tag, t === 13) {
					if (t = s(n), t !== null) {
						e.blockedOn = t, Tt(e.priority, function() {
							hh(n);
						});
						return;
					}
				} else if (t === 31) {
					if (t = c(n), t !== null) {
						e.blockedOn = t, Tt(e.priority, function() {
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
				Sn = r, n.target.dispatchEvent(r), Sn = null;
			} else return t = Lt(n), t !== null && mh(t), e.blockedOn = n, !1;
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
				var a = Lt(n);
				a !== null && (e.splice(t, 3), t -= 3, Qs(a, {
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
			var i = n[r], a = n[r + 1], o = i[Ot] || null;
			if (typeof a == "function") o || Vh(n);
			else if (o) {
				var s = null;
				if (a && a.hasAttribute("formAction")) {
					if (i = a, o = a[Ot] || null) s = o.formAction;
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
			dh(e.current, 2, null, e, null, null), zd(), t[kt] = null;
		}
	};
	function Gh(e) {
		this._internalRoot = e;
	}
	Gh.prototype.unstable_scheduleHydration = function(e) {
		if (e) {
			var t = wt();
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
		return e = u(t), e = e === null ? null : d(e), e = e === null ? null : e.stateNode;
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
			tt = Jh.inject(qh), nt = Jh;
		} catch {}
	}
	e.createRoot = function(e, t) {
		if (!a(e)) throw Error(i(299));
		var n = !1, r = "", o = xc, s = Sc, c = Cc;
		return t != null && (!0 === t.unstable_strictMode && (n = !0), t.identifierPrefix !== void 0 && (r = t.identifierPrefix), t.onUncaughtError !== void 0 && (o = t.onUncaughtError), t.onCaughtError !== void 0 && (s = t.onCaughtError), t.onRecoverableError !== void 0 && (c = t.onRecoverableError)), t = lh(e, 1, !1, null, null, n, r, null, o, s, c, Uh), e[kt] = t.current, Wf(e), new Wh(t);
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
})), y = /* @__PURE__ */ u(f()), b = /* @__PURE__ */ u(f(), 1), x = v();
// node_modules/clsx/dist/clsx.mjs
function S(e) {
	var t, n, r = "";
	if (typeof e == "string" || typeof e == "number") r += e;
	else if (typeof e == "object") {
		if (Array.isArray(e)) {
			var i = e.length;
			for (t = 0; t < i; t++) e[t] && (n = S(e[t])) && (r && (r += " "), r += n);
		} else for (n in e) e[n] && (r && (r += " "), r += n);
	}
	return r;
}
function C() {
	for (var e, t, n = 0, r = "", i = arguments.length; n < i; n++) (e = arguments[n]) && (t = S(e)) && (r && (r += " "), r += t);
	return r;
}
// node_modules/class-variance-authority/dist/index.mjs
var w = (e) => typeof e == "boolean" ? `${e}` : e === 0 ? "0" : e, T = C, ee = (e, t) => (n) => {
	if (t?.variants == null) return T(e, n?.class, n?.className);
	let { variants: r, defaultVariants: i } = t, a = Object.keys(r).map((e) => {
		let t = n?.[e], a = i?.[e];
		if (t === null) return null;
		let o = w(t) || w(a);
		return r[e][o];
	}), o = n && Object.entries(n).reduce((e, t) => {
		let [n, r] = t;
		return r === void 0 || (e[n] = r), e;
	}, {});
	return T(e, a, t?.compoundVariants?.reduce((e, t) => {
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
}, E = (e, t) => {
	let n = Array(e.length + t.length);
	for (let t = 0; t < e.length; t++) n[t] = e[t];
	for (let r = 0; r < t.length; r++) n[e.length + r] = t[r];
	return n;
}, te = (e, t) => ({
	classGroupId: e,
	validator: t
}), ne = (e = /* @__PURE__ */ new Map(), t = null, n) => ({
	nextPart: e,
	validators: t,
	classGroupId: n
}), re = "-", ie = [], ae = "arbitrary..", oe = (e) => {
	let t = D(e), { conflictingClassGroups: n, conflictingClassGroupModifiers: r } = e;
	return {
		getClassGroupId: (e) => {
			if (e.startsWith("[") && e.endsWith("]")) return ce(e);
			let n = e.split(re);
			return se(n, +(n[0] === "" && n.length > 1), t);
		},
		getConflictingClassGroupIds: (e, t) => {
			if (t) {
				let t = r[e], i = n[e];
				return t ? i ? E(i, t) : t : i || ie;
			}
			return n[e] || ie;
		}
	};
}, se = (e, t, n) => {
	if (e.length - t === 0) return n.classGroupId;
	let r = e[t], i = n.nextPart.get(r);
	if (i) {
		let n = se(e, t + 1, i);
		if (n) return n;
	}
	let a = n.validators;
	if (a === null) return;
	let o = t === 0 ? e.join(re) : e.slice(t).join(re), s = a.length;
	for (let e = 0; e < s; e++) {
		let t = a[e];
		if (t.validator(o)) return t.classGroupId;
	}
}, ce = (e) => e.slice(1, -1).indexOf(":") === -1 ? void 0 : (() => {
	let t = e.slice(1, -1), n = t.indexOf(":"), r = t.slice(0, n);
	return r ? ae + r : void 0;
})(), D = (e) => {
	let { theme: t, classGroups: n } = e;
	return le(n, t);
}, le = (e, t) => {
	let n = ne();
	for (let r in e) ue(e[r], n, r, t);
	return n;
}, ue = (e, t, n, r) => {
	let i = e.length;
	for (let a = 0; a < i; a++) de(e[a], t, n, r);
}, de = (e, t, n, r) => {
	typeof e == "string" ? fe(e, t, n) : typeof e == "function" ? O(e, t, n, r) : pe(e, t, n, r);
}, fe = (e, t, n) => {
	let r = e === "" ? t : me(t, e);
	r.classGroupId = n;
}, O = (e, t, n, r) => {
	he(e) ? ue(e(r), t, n, r) : (t.validators === null && (t.validators = []), t.validators.push(te(n, e)));
}, pe = (e, t, n, r) => {
	let i = Object.entries(e), a = i.length;
	for (let e = 0; e < a; e++) {
		let [a, o] = i[e];
		ue(o, me(t, a), n, r);
	}
}, me = (e, t) => {
	let n = e, r = t.split(re), i = r.length;
	for (let e = 0; e < i; e++) {
		let t = r[e], i = n.nextPart.get(t);
		i || (i = ne(), n.nextPart.set(t, i)), n = i;
	}
	return n;
}, he = (e) => "isThemeGetter" in e && e.isThemeGetter === !0, ge = (e) => {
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
}, _e = "!", ve = ":", ye = [], be = (e, t, n, r, i) => ({
	modifiers: e,
	hasImportantModifier: t,
	baseClassName: n,
	maybePostfixModifierPosition: r,
	isExternal: i
}), xe = (e) => {
	let { prefix: t, experimentalParseClassName: n } = e, r = (e) => {
		let t = [], n = 0, r = 0, i = 0, a, o = e.length;
		for (let s = 0; s < o; s++) {
			let c = e[s];
			if (n === 0 && r === 0) {
				if (c === ve) {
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
		s.endsWith(_e) ? (c = s.slice(0, -1), l = !0) : s.startsWith(_e) && (c = s.slice(1), l = !0);
		let u = l && s.startsWith(_e) ? 1 : 0, d = a && a > i ? a - i - u : void 0;
		return be(t, l, c, d);
	};
	if (t) {
		let e = t + ve, n = r;
		r = (t) => t.startsWith(e) ? n(t.slice(e.length)) : be(ye, !1, t, void 0, !0);
	}
	if (n) {
		let e = r;
		r = (t) => n({
			className: t,
			parseClassName: e
		});
	}
	return r;
}, k = (e) => {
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
}, A = (e) => ({
	cache: ge(e.cacheSize),
	parseClassName: xe(e),
	sortModifiers: k(e),
	postfixLookupClassGroupIds: Se(e),
	...oe(e)
}), Se = (e) => {
	let t = Object.create(null), n = e.postfixLookupClassGroups;
	if (n) for (let e = 0; e < n.length; e++) t[n[e]] = !0;
	return t;
}, Ce = /\s+/, we = (e, t) => {
	let { parseClassName: n, getClassGroupId: r, getConflictingClassGroupIds: i, sortModifiers: a, postfixLookupClassGroupIds: o } = t, s = [], c = e.trim().split(Ce), l = "";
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
		let _ = d.length === 0 ? "" : d.length === 1 ? d[0] : a(d).join(":"), v = f ? _ + _e : _, y = v + g;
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
}, Te = (...e) => {
	let t = 0, n, r, i = "";
	for (; t < e.length;) (n = e[t++]) && (r = Ee(n)) && (i && (i += " "), i += r);
	return i;
}, Ee = (e) => {
	if (typeof e == "string") return e;
	let t, n = "";
	for (let r = 0; r < e.length; r++) e[r] && (t = Ee(e[r])) && (n && (n += " "), n += t);
	return n;
}, De = (e, ...t) => {
	let n, r, i, a, o = (o) => (n = A(t.reduce((e, t) => t(e), e())), r = n.cache.get, i = n.cache.set, a = s, s(o)), s = (e) => {
		let t = r(e);
		if (t) return t;
		let a = we(e, n);
		return i(e, a), a;
	};
	return a = o, (...e) => a(Te(...e));
}, Oe = [], ke = (e) => {
	let t = (t) => t[e] || Oe;
	return t.isThemeGetter = !0, t.themeKey = e, t;
}, Ae = /^\[(?:(\w[\w-]*):)?(.+)\]$/i, je = /^\((?:(\w[\w-]*):)?(.+)\)$/i, Me = /^\d+(?:\.\d+)?\/\d+(?:\.\d+)?$/, Ne = /^(\d+(\.\d+)?)?(xs|sm|md|lg|xl)$/, Pe = /\d+(%|px|r?em|[sdl]?v([hwib]|min|max)|pt|pc|in|cm|mm|Q|cap|ch|ex|r?lh|cq(w|h|i|b|min|max))|\b(calc|min|max|clamp)\(.+\)|^--spacing\(.+\)|^0$/, Fe = /^[+-]?(?:\d*\.)?\d+(?:[eE][+-]?\d+)?(?:r?ic|r(?:cap|ch|ex))$/, Ie = /^(rgba?|hsla?|hwb|(ok)?(lab|lch)|color-mix|color|light-dark|contrast-color|device-cmyk|--alpha)\(.+\)$/i, Le = /^(?:_*[+-]?(?:\d|\.\d)|[\w-]+\(|_*(?:inherit|initial|revert(?:-layer)?|unset)_*$)/i, Re = /^(inset_)?-?((\d+)?\.?(\d+)[a-z]+|0)_-?((\d+)?\.?(\d+)[a-z]+|0)/, ze = /^(url|image|image-set|cross-fade|element|(repeating-)?(linear|radial|conic)-gradient)\(.+\)$/, Be = (e) => Me.test(e), j = (e) => !!e && !Number.isNaN(Number(e)), Ve = (e) => !!e && Number.isInteger(Number(e)), He = (e) => e.endsWith("%") && j(e.slice(0, -1)), Ue = (e) => Ne.test(e), We = () => !0, Ge = (e) => (Pe.test(e) || Fe.test(e)) && !Ie.test(e), Ke = (e) => Le.test(e) && !Ie.test(e), qe = () => !1, Je = (e) => Re.test(e), Ye = (e) => ze.test(e), Xe = (e) => !M(e) && !N(e), Ze = (e) => e.startsWith("@container") && (e[10] === "/" && e[11] !== void 0 || e[11] === "s" && e[16] !== void 0 && e.startsWith("-size/", 10) || e[11] === "n" && e[18] !== void 0 && e.startsWith("-normal/", 10)), Qe = (e) => ht(e, yt, qe), M = (e) => Ae.test(e), $e = (e) => ht(e, bt, Ge), et = (e) => ht(e, xt, Ke), tt = (e) => ht(e, St, j), nt = (e) => ht(e, wt, We), rt = (e) => ht(e, Ct, qe), it = (e) => ht(e, _t, qe), at = (e) => ht(e, vt, Ye), ot = (e) => ht(e, Tt, Je), N = (e) => je.test(e), st = (e) => gt(e, bt), ct = (e) => gt(e, xt, !0), lt = (e) => gt(e, Ct), ut = (e) => gt(e, _t), dt = (e) => gt(e, yt), ft = (e) => gt(e, vt), pt = (e) => gt(e, Tt, !0), mt = (e) => gt(e, wt, !0), ht = (e, t, n) => {
	let r = Ae.exec(e);
	return r ? r[1] ? t(r[1]) : n(r[2]) : !1;
}, gt = (e, t, n = !1) => {
	let r = je.exec(e);
	return r ? r[1] ? t(r[1]) : n : !1;
}, _t = (e) => e === "position" || e === "percentage", vt = (e) => e === "image" || e === "url", yt = (e) => e === "length" || e === "size" || e === "bg-size", bt = (e) => e === "length", xt = (e) => e !== "color", St = (e) => e === "number", Ct = (e) => e === "family-name", wt = (e) => e === "number" || e === "weight", Tt = (e) => e === "shadow", Et = /*#__PURE__*/ De(() => {
	let e = ke("color"), t = ke("font"), n = ke("text"), r = ke("font-weight"), i = ke("tracking"), a = ke("leading"), o = ke("breakpoint"), s = ke("container"), c = ke("spacing"), l = ke("radius"), u = ke("shadow"), d = ke("inset-shadow"), f = ke("text-shadow"), p = ke("drop-shadow"), m = ke("blur"), h = ke("perspective"), g = ke("aspect"), _ = ke("ease"), v = ke("animate"), y = () => [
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
		N,
		M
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
		N,
		M,
		c
	], T = () => [
		Be,
		"full",
		"auto",
		...w()
	], ee = () => [
		Ve,
		"none",
		"subgrid",
		N,
		M
	], E = () => [
		"auto",
		{ span: [
			"full",
			Ve,
			N,
			M
		] },
		Ve,
		N,
		M
	], te = () => [
		Ve,
		"auto",
		N,
		M
	], ne = () => [
		"auto",
		"min",
		"max",
		"fr",
		j,
		N,
		M
	], re = () => [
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
	], ie = () => [
		"start",
		"end",
		"center",
		"stretch",
		"center-safe",
		"end-safe"
	], ae = () => ["auto", ...w()], oe = () => [
		Be,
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
	], se = () => [
		s,
		Be,
		"screen",
		"full",
		"dvw",
		"lvw",
		"svw",
		"min",
		"max",
		"fit",
		...w()
	], ce = () => [
		Be,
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
	], D = () => [
		e,
		N,
		M
	], le = () => [
		...b(),
		ut,
		it,
		{ position: [N, M] }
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
		dt,
		Qe,
		{ size: [N, M] }
	], fe = () => [
		He,
		st,
		$e
	], O = () => [
		"",
		"none",
		"full",
		l,
		N,
		M
	], pe = () => [
		"",
		j,
		st,
		$e
	], me = () => [
		"solid",
		"dashed",
		"dotted",
		"double"
	], he = () => [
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
	], ge = () => [
		j,
		He,
		ct,
		et
	], _e = () => [
		"",
		"none",
		m,
		N,
		M
	], ve = () => [
		"none",
		j,
		N,
		M
	], ye = () => [
		"none",
		j,
		N,
		M
	], be = () => [
		j,
		N,
		M
	], xe = () => [
		Be,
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
			blur: [Ue],
			breakpoint: [Ue],
			color: [We],
			container: [Ue],
			"drop-shadow": [Ue],
			ease: [
				"in",
				"out",
				"in-out"
			],
			font: [Xe],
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
			"inset-shadow": [Ue],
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
			radius: [Ue],
			shadow: [Ue],
			spacing: ["px", j],
			text: [Ue],
			"text-shadow": [Ue],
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
				Be,
				M,
				N,
				g
			] }],
			container: ["container"],
			"container-type": [{ "@container": [
				"",
				"normal",
				"size",
				N,
				M
			] }],
			"container-named": [Ze],
			columns: [{ columns: [
				j,
				"auto",
				M,
				N,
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
				N,
				M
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
				Ve,
				"auto",
				N,
				M
			] }],
			basis: [{ basis: [
				Be,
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
				j,
				Be,
				"auto",
				"initial",
				"none",
				N,
				M
			] }],
			grow: [{ grow: [
				"",
				j,
				N,
				M
			] }],
			shrink: [{ shrink: [
				"",
				j,
				N,
				M
			] }],
			order: [{ order: [
				Ve,
				"first",
				"last",
				"none",
				N,
				M
			] }],
			"grid-cols": [{ "grid-cols": ee() }],
			"col-start-end": [{ col: E() }],
			"col-start": [{ "col-start": te() }],
			"col-end": [{ "col-end": te() }],
			"grid-rows": [{ "grid-rows": ee() }],
			"row-start-end": [{ row: E() }],
			"row-start": [{ "row-start": te() }],
			"row-end": [{ "row-end": te() }],
			"grid-flow": [{ "grid-flow": [
				"row",
				"col",
				"dense",
				"row-dense",
				"col-dense"
			] }],
			"auto-cols": [{ "auto-cols": ne() }],
			"auto-rows": [{ "auto-rows": ne() }],
			gap: [{ gap: w() }],
			"gap-x": [{ "gap-x": w() }],
			"gap-y": [{ "gap-y": w() }],
			"justify-content": [{ justify: [...re(), "normal"] }],
			"justify-items": [{ "justify-items": [...ie(), "normal"] }],
			"justify-self": [{ "justify-self": ["auto", ...ie()] }],
			"align-content": [{ content: ["normal", ...re()] }],
			"align-items": [{ items: [...ie(), { baseline: ["", "last"] }] }],
			"align-self": [{ self: [
				"auto",
				...ie(),
				{ baseline: ["", "last"] }
			] }],
			"place-content": [{ "place-content": re() }],
			"place-items": [{ "place-items": [...ie(), "baseline"] }],
			"place-self": [{ "place-self": ["auto", ...ie()] }],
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
			m: [{ m: ae() }],
			mx: [{ mx: ae() }],
			my: [{ my: ae() }],
			ms: [{ ms: ae() }],
			me: [{ me: ae() }],
			mbs: [{ mbs: ae() }],
			mbe: [{ mbe: ae() }],
			mt: [{ mt: ae() }],
			mr: [{ mr: ae() }],
			mb: [{ mb: ae() }],
			ml: [{ ml: ae() }],
			"space-x": [{ "space-x": w() }],
			"space-x-reverse": ["space-x-reverse"],
			"space-y": [{ "space-y": w() }],
			"space-y-reverse": ["space-y-reverse"],
			size: [{ size: oe() }],
			"inline-size": [{ inline: ["auto", ...se()] }],
			"min-inline-size": [{ "min-inline": ["auto", ...se()] }],
			"max-inline-size": [{ "max-inline": ["none", ...se()] }],
			"block-size": [{ block: ["auto", ...ce()] }],
			"min-block-size": [{ "min-block": ["auto", ...ce()] }],
			"max-block-size": [{ "max-block": ["none", ...ce()] }],
			w: [{ w: [
				s,
				"screen",
				...oe()
			] }],
			"min-w": [{ "min-w": [
				s,
				"screen",
				"none",
				...oe()
			] }],
			"max-w": [{ "max-w": [
				s,
				"screen",
				"none",
				"prose",
				{ screen: [o] },
				...oe()
			] }],
			h: [{ h: [
				"screen",
				"lh",
				...oe()
			] }],
			"min-h": [{ "min-h": [
				"screen",
				"lh",
				"none",
				...oe()
			] }],
			"max-h": [{ "max-h": [
				"screen",
				"lh",
				"none",
				...oe()
			] }],
			"font-size": [{ text: [
				"base",
				n,
				st,
				$e
			] }],
			"font-smoothing": ["antialiased", "subpixel-antialiased"],
			"font-style": ["italic", "not-italic"],
			"font-weight": [{ font: [
				r,
				mt,
				nt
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
				He,
				N,
				M
			] }],
			"font-family": [{ font: [
				lt,
				rt,
				t
			] }],
			"font-features": [{ "font-features": [N, M] }],
			"fvn-normal": ["normal-nums"],
			"fvn-ordinal": ["ordinal"],
			"fvn-slashed-zero": ["slashed-zero"],
			"fvn-figure": ["lining-nums", "oldstyle-nums"],
			"fvn-spacing": ["proportional-nums", "tabular-nums"],
			"fvn-fraction": ["diagonal-fractions", "stacked-fractions"],
			tracking: [{ tracking: [
				i,
				N,
				M
			] }],
			"line-clamp": [{ "line-clamp": [
				j,
				"none",
				N,
				M
			] }],
			leading: [{ leading: [
				"none",
				a,
				...w()
			] }],
			"list-image": [{ "list-image": [
				"none",
				N,
				M
			] }],
			"list-style-position": [{ list: ["inside", "outside"] }],
			"list-style-type": [{ list: [
				"disc",
				"decimal",
				"none",
				N,
				M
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
			"text-decoration-style": [{ decoration: [...me(), "wavy"] }],
			"text-decoration-thickness": [{ decoration: [
				j,
				"from-font",
				"auto",
				st,
				ut,
				$e
			] }],
			"text-decoration-color": [{ decoration: D() }],
			"underline-offset": [{ "underline-offset": [
				j,
				"auto",
				N,
				M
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
				Ve,
				N,
				M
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
				N,
				M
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
				N,
				M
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
						Ve,
						N,
						M
					],
					radial: [
						"",
						N,
						M
					],
					conic: [
						"",
						Ve,
						N,
						M
					]
				},
				ft,
				at
			] }],
			"bg-color": [{ bg: D() }],
			"gradient-from-pos": [{ from: fe() }],
			"gradient-via-pos": [{ via: fe() }],
			"gradient-to-pos": [{ to: fe() }],
			"gradient-from": [{ from: D() }],
			"gradient-via": [{ via: D() }],
			"gradient-to": [{ to: D() }],
			rounded: [{ rounded: O() }],
			"rounded-s": [{ "rounded-s": O() }],
			"rounded-e": [{ "rounded-e": O() }],
			"rounded-t": [{ "rounded-t": O() }],
			"rounded-r": [{ "rounded-r": O() }],
			"rounded-b": [{ "rounded-b": O() }],
			"rounded-l": [{ "rounded-l": O() }],
			"rounded-ss": [{ "rounded-ss": O() }],
			"rounded-se": [{ "rounded-se": O() }],
			"rounded-ee": [{ "rounded-ee": O() }],
			"rounded-es": [{ "rounded-es": O() }],
			"rounded-tl": [{ "rounded-tl": O() }],
			"rounded-tr": [{ "rounded-tr": O() }],
			"rounded-br": [{ "rounded-br": O() }],
			"rounded-bl": [{ "rounded-bl": O() }],
			"border-w": [{ border: pe() }],
			"border-w-x": [{ "border-x": pe() }],
			"border-w-y": [{ "border-y": pe() }],
			"border-w-s": [{ "border-s": pe() }],
			"border-w-e": [{ "border-e": pe() }],
			"border-w-bs": [{ "border-bs": pe() }],
			"border-w-be": [{ "border-be": pe() }],
			"border-w-t": [{ "border-t": pe() }],
			"border-w-r": [{ "border-r": pe() }],
			"border-w-b": [{ "border-b": pe() }],
			"border-w-l": [{ "border-l": pe() }],
			"divide-x": [{ "divide-x": pe() }],
			"divide-x-reverse": ["divide-x-reverse"],
			"divide-y": [{ "divide-y": pe() }],
			"divide-y-reverse": ["divide-y-reverse"],
			"border-style": [{ border: [
				...me(),
				"hidden",
				"none"
			] }],
			"divide-style": [{ divide: [
				...me(),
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
				...me(),
				"none",
				"hidden"
			] }],
			"outline-offset": [{ "outline-offset": [
				j,
				N,
				M
			] }],
			"outline-w": [{ outline: [
				"",
				j,
				st,
				$e
			] }],
			"outline-color": [{ outline: D() }],
			shadow: [{ shadow: [
				"",
				"inner",
				"none",
				u,
				pt,
				ot
			] }],
			"shadow-color": [{ shadow: D() }],
			"inset-shadow": [{ "inset-shadow": [
				"none",
				d,
				pt,
				ot
			] }],
			"inset-shadow-color": [{ "inset-shadow": D() }],
			"ring-w": [{ ring: pe() }],
			"ring-w-inset": ["ring-inset"],
			"ring-color": [{ ring: D() }],
			"ring-offset-w": [{ "ring-offset": [j, $e] }],
			"ring-offset-color": [{ "ring-offset": D() }],
			"inset-ring-w": [{ "inset-ring": pe() }],
			"inset-ring-color": [{ "inset-ring": D() }],
			"text-shadow": [{ "text-shadow": [
				"none",
				f,
				pt,
				ot
			] }],
			"text-shadow-color": [{ "text-shadow": D() }],
			opacity: [{ opacity: [
				j,
				N,
				M
			] }],
			"mix-blend": [{ "mix-blend": [
				...he(),
				"plus-darker",
				"plus-lighter"
			] }],
			"bg-blend": [{ "bg-blend": he() }],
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
				N,
				M
			] }],
			"mask-image-linear-from-pos": [{ "mask-linear-from": ge() }],
			"mask-image-linear-to-pos": [{ "mask-linear-to": ge() }],
			"mask-image-linear-from-color": [{ "mask-linear-from": D() }],
			"mask-image-linear-to-color": [{ "mask-linear-to": D() }],
			"mask-image-t-from-pos": [{ "mask-t-from": ge() }],
			"mask-image-t-to-pos": [{ "mask-t-to": ge() }],
			"mask-image-t-from-color": [{ "mask-t-from": D() }],
			"mask-image-t-to-color": [{ "mask-t-to": D() }],
			"mask-image-r-from-pos": [{ "mask-r-from": ge() }],
			"mask-image-r-to-pos": [{ "mask-r-to": ge() }],
			"mask-image-r-from-color": [{ "mask-r-from": D() }],
			"mask-image-r-to-color": [{ "mask-r-to": D() }],
			"mask-image-b-from-pos": [{ "mask-b-from": ge() }],
			"mask-image-b-to-pos": [{ "mask-b-to": ge() }],
			"mask-image-b-from-color": [{ "mask-b-from": D() }],
			"mask-image-b-to-color": [{ "mask-b-to": D() }],
			"mask-image-l-from-pos": [{ "mask-l-from": ge() }],
			"mask-image-l-to-pos": [{ "mask-l-to": ge() }],
			"mask-image-l-from-color": [{ "mask-l-from": D() }],
			"mask-image-l-to-color": [{ "mask-l-to": D() }],
			"mask-image-x-from-pos": [{ "mask-x-from": ge() }],
			"mask-image-x-to-pos": [{ "mask-x-to": ge() }],
			"mask-image-x-from-color": [{ "mask-x-from": D() }],
			"mask-image-x-to-color": [{ "mask-x-to": D() }],
			"mask-image-y-from-pos": [{ "mask-y-from": ge() }],
			"mask-image-y-to-pos": [{ "mask-y-to": ge() }],
			"mask-image-y-from-color": [{ "mask-y-from": D() }],
			"mask-image-y-to-color": [{ "mask-y-to": D() }],
			"mask-image-radial": [{ "mask-radial": [N, M] }],
			"mask-image-radial-from-pos": [{ "mask-radial-from": ge() }],
			"mask-image-radial-to-pos": [{ "mask-radial-to": ge() }],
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
				N,
				M
			] }],
			"mask-image-conic-from-pos": [{ "mask-conic-from": ge() }],
			"mask-image-conic-to-pos": [{ "mask-conic-to": ge() }],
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
				N,
				M
			] }],
			filter: [{ filter: [
				"",
				"none",
				N,
				M
			] }],
			blur: [{ blur: _e() }],
			brightness: [{ brightness: [
				j,
				N,
				M
			] }],
			contrast: [{ contrast: [
				j,
				N,
				M
			] }],
			"drop-shadow": [{ "drop-shadow": [
				"",
				"none",
				p,
				pt,
				ot
			] }],
			"drop-shadow-color": [{ "drop-shadow": D() }],
			grayscale: [{ grayscale: [
				"",
				j,
				N,
				M
			] }],
			"hue-rotate": [{ "hue-rotate": [
				j,
				N,
				M
			] }],
			invert: [{ invert: [
				"",
				j,
				N,
				M
			] }],
			saturate: [{ saturate: [
				j,
				N,
				M
			] }],
			sepia: [{ sepia: [
				"",
				j,
				N,
				M
			] }],
			"backdrop-filter": [{ "backdrop-filter": [
				"",
				"none",
				N,
				M
			] }],
			"backdrop-blur": [{ "backdrop-blur": _e() }],
			"backdrop-brightness": [{ "backdrop-brightness": [
				j,
				N,
				M
			] }],
			"backdrop-contrast": [{ "backdrop-contrast": [
				j,
				N,
				M
			] }],
			"backdrop-grayscale": [{ "backdrop-grayscale": [
				"",
				j,
				N,
				M
			] }],
			"backdrop-hue-rotate": [{ "backdrop-hue-rotate": [
				j,
				N,
				M
			] }],
			"backdrop-invert": [{ "backdrop-invert": [
				"",
				j,
				N,
				M
			] }],
			"backdrop-opacity": [{ "backdrop-opacity": [
				j,
				N,
				M
			] }],
			"backdrop-saturate": [{ "backdrop-saturate": [
				j,
				N,
				M
			] }],
			"backdrop-sepia": [{ "backdrop-sepia": [
				"",
				j,
				N,
				M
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
				N,
				M
			] }],
			"transition-behavior": [{ transition: ["normal", "discrete"] }],
			duration: [{ duration: [
				j,
				"initial",
				N,
				M
			] }],
			ease: [{ ease: [
				"linear",
				"initial",
				_,
				N,
				M
			] }],
			delay: [{ delay: [
				j,
				N,
				M
			] }],
			animate: [{ animate: [
				"none",
				v,
				N,
				M
			] }],
			backface: [{ backface: ["hidden", "visible"] }],
			perspective: [{ perspective: [
				h,
				N,
				M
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
				N,
				M,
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
				Ve,
				N,
				M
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
				N,
				M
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
				N,
				M
			] }],
			fill: [{ fill: ["none", ...D()] }],
			"stroke-w": [{ stroke: [
				j,
				st,
				$e,
				tt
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
function Dt(...e) {
	return Et(C(e));
}
// node_modules/react/cjs/react-jsx-runtime.production.js
var Ot = /* @__PURE__ */ s(((e) => {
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
})), kt = /* @__PURE__ */ s(((e, t) => {
	t.exports = Ot();
})), P = kt(), At = ee("inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors", {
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
function jt({ className: e, variant: t, ...n }) {
	return /* @__PURE__ */ (0, P.jsx)("span", {
		className: Dt(At({ variant: t }), e),
		...n
	});
}
// src/components/ui/card.jsx
var Mt = y.forwardRef(({ className: e, ...t }, n) => /* @__PURE__ */ (0, P.jsx)("div", {
	ref: n,
	className: Dt("rounded-xl border bg-card text-card-foreground shadow-xs", e),
	...t
}));
Mt.displayName = "Card";
var Nt = y.forwardRef(({ className: e, ...t }, n) => /* @__PURE__ */ (0, P.jsx)("div", {
	ref: n,
	className: Dt("flex flex-col gap-1.5 p-5", e),
	...t
}));
Nt.displayName = "CardHeader";
var Pt = y.forwardRef(({ className: e, ...t }, n) => /* @__PURE__ */ (0, P.jsx)("h3", {
	ref: n,
	className: Dt("text-base font-semibold leading-none tracking-tight", e),
	...t
}));
Pt.displayName = "CardTitle";
var Ft = y.forwardRef(({ className: e, ...t }, n) => /* @__PURE__ */ (0, P.jsx)("p", {
	ref: n,
	className: Dt("text-xs text-muted-foreground", e),
	...t
}));
Ft.displayName = "CardDescription";
var It = y.forwardRef(({ className: e, ...t }, n) => /* @__PURE__ */ (0, P.jsx)("div", {
	ref: n,
	className: Dt("p-5 pt-0", e),
	...t
}));
It.displayName = "CardContent";
var Lt = y.forwardRef(({ className: e, ...t }, n) => /* @__PURE__ */ (0, P.jsx)("div", {
	ref: n,
	className: Dt("flex items-center p-5 pt-0", e),
	...t
}));
Lt.displayName = "CardFooter";
// src/pannelli/testo.js
function F(e) {
	if (typeof e != "string" || !e) return e;
	let t = typeof window < "u" ? window.Lingua : null;
	return !t || typeof t.traduci != "function" || typeof t.lingua == "function" && t.lingua() !== "en" ? e : t.traduci(e);
}
// src/pannelli/StatoServizio.jsx
var Rt = {
	ok: "ok",
	ko: "urgente",
	degradato: "neutro-attenzione",
	vecchio: "neutro-attenzione"
};
function zt({ caricamento: e, voci: t }) {
	return e ? /* @__PURE__ */ (0, P.jsx)("p", {
		className: "menu-nota-notifiche",
		children: F("Controllo in corso…")
	}) : /* @__PURE__ */ (0, P.jsxs)("div", { children: [/* @__PURE__ */ (0, P.jsx)(Mt, {
		className: "mb-1 overflow-hidden",
		children: /* @__PURE__ */ (0, P.jsx)("ul", {
			className: "stato-servizio m-0 list-none p-0",
			children: (Array.isArray(t) ? t : []).map((e) => /* @__PURE__ */ (0, P.jsxs)("li", {
				className: "flex items-center gap-3 border-b border-solid border-border px-4 py-3 text-[13px] text-foreground last:border-b-0",
				children: [/* @__PURE__ */ (0, P.jsxs)("span", {
					className: "spazio flex-1",
					children: [F(e.nome), e.dettagli && e.dettagli.length > 0 ? /* @__PURE__ */ (0, P.jsx)("small", {
						className: "mt-0.5 block text-[11px] leading-snug text-muted-foreground",
						children: F(e.dettagli.join(" · "))
					}) : null]
				}), /* @__PURE__ */ (0, P.jsx)(jt, {
					variant: Rt[e.classe] || "outline",
					className: "esito " + e.classe + " shrink-0",
					children: e.simbolo + F(e.etichetta)
				})]
			}, e.id))
		})
	}), /* @__PURE__ */ (0, P.jsx)("p", {
		className: "menu-nota-notifiche",
		children: F("Se un servizio è offline restano orari programmati, percorsi e dati già salvati. Riprova più tardi: l'app non inventa dati per riempire il vuoto.")
	})] });
}
// node_modules/lucide-react/dist/esm/shared/src/utils/toKebabCase.mjs
var Bt = (e) => (e.match(/\d+[xX]\d+|[A-Z]?[a-z]+|[A-Z]|\d+/g) ?? []).join("-").toLowerCase();
// node_modules/lucide-react/dist/esm/shared/src/utils/toLucideIconData.mjs
function Vt(e, t, n = []) {
	if (t == null) throw Error("[lucide]: iconNode is required when icon name is used");
	return {
		name: Bt(e),
		size: 24,
		node: t,
		...n.length > 0 ? { aliases: n } : {}
	};
}
// node_modules/lucide-react/dist/esm/shared/src/utils/toCamelCase.mjs
var Ht = (e) => {
	let t = "", n = !1;
	for (let r of e) r === "-" || r === "_" || r <= " " ? n = t.length > 0 : (t.length === 0 ? t += r.toLowerCase() : t += n ? r.toUpperCase() : r, n = !1);
	return t;
}, Ut = (e) => {
	let t = Ht(e);
	return t.charAt(0).toUpperCase() + t.slice(1);
}, Wt = (...e) => {
	let t = /* @__PURE__ */ new Set();
	for (let n of e) if (typeof n == "string") for (let e of n.split(/\s+/)) e && t.add(e);
	return [...t].join(" ");
}, Gt = {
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
function Kt(e) {
	return e != null;
}
function qt(e, t = {}) {
	let n = t.attributeNames ?? {}, r = (e) => n[e] ?? e, i = e.size ?? e.width ?? Gt.width, a = e.size ?? e.height ?? Gt.height, o = e.aliases?.filter((e) => typeof e == "string" && e.trim() !== "").map((e) => `lucide-${e}`) ?? [], s = [...e.name ? [`lucide-${e.name}`] : [], ...o], c = t.className?.split(" ").filter(Boolean) ?? [], l = t.includeDefaultClasses === !1 ? Wt(...c) : Wt("lucide", ...s, ...c), u = t.strokeWidth ?? Gt["stroke-width"];
	if (t.absoluteStrokeWidth) {
		let n = Number(u) * Number(e.size ?? e.width ?? Gt.width) / Number(t.size ?? t.width ?? Gt.width);
		Number.isFinite(n) && (u = n);
	}
	return [
		"svg",
		{
			...Object.entries(Gt).reduce((e, [t, n]) => (e[r(t)] = n, e), {}),
			..."color" in t && t.color && { [r("stroke")]: t.color },
			..."size" in t && Kt(t.size) && {
				[r("width")]: t.size,
				[r("height")]: t.size
			},
			..."width" in t && Kt(t.width) && { [r("width")]: t.width },
			..."height" in t && Kt(t.height) && { [r("height")]: t.height },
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
function Jt(e, t = {}) {
	return qt(e, {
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
var I = (e) => {
	if (typeof e != "object" || !e) return !1;
	for (let t in e) if (Object.prototype.hasOwnProperty.call(e, t) && (t.startsWith("aria-") || t === "role" || t === "title") && e[t] != null) return !0;
	return !1;
}, Yt = (0, b.createContext)({}), Xt = () => (0, b.useContext)(Yt), Zt = (0, b.forwardRef)(({ color: e, size: t, width: n, height: r, strokeWidth: i, absoluteStrokeWidth: a, nonScalingStroke: o, className: s = "", children: c, iconNode: l = [], icon: u = {
	node: l,
	aliases: [],
	size: 24
}, ...d }, f) => {
	let { size: p = 24, strokeWidth: m = 2, absoluteStrokeWidth: h = !1, nonScalingStroke: g = !1, color: _ = "currentColor", className: v = "" } = Xt() ?? {}, y = I(d), [x, S, C = []] = Jt(u, {
		color: e ?? _,
		width: n ?? t ?? p,
		height: r ?? t ?? p,
		strokeWidth: i ?? m,
		absoluteStrokeWidth: a ?? h,
		nonScalingStroke: o ?? g,
		className: Wt(v, s),
		hasA11yProp: y,
		attributes: d
	});
	return (0, b.createElement)(x, {
		ref: f,
		...S
	}, [...C.map(([e, t]) => (0, b.createElement)(e, t)), ...Array.isArray(c) ? c : [c]]);
});
// node_modules/lucide-react/dist/esm/createLucideIcon.mjs
function Qt(e, t = [], n = []) {
	let r = typeof e == "string" ? Vt(e, t, n) : e, i = (0, b.forwardRef)(({ className: e, ...t }, n) => (0, b.createElement)(Zt, {
		ref: n,
		icon: r,
		className: e,
		...t
	}));
	return r.name && (i.displayName = Ut(r.name)), i;
}
// node_modules/lucide-react/dist/esm/icons/chevron-down.mjs
var $t = {
	name: "chevron-down",
	size: 24,
	node: [["path", {
		d: "m6 9 6 6 6-6",
		key: "qrunsl"
	}]]
};
$t.node;
var en = Qt($t), tn = {
	name: "chevron-right",
	size: 24,
	node: [["path", {
		d: "m9 18 6-6-6-6",
		key: "mthhwq"
	}]]
};
tn.node;
var nn = Qt(tn), rn = {
	name: "search",
	size: 24,
	node: [["path", {
		d: "m21 21-4.34-4.34",
		key: "14j7rj"
	}], ["circle", {
		cx: "11",
		cy: "11",
		r: "8",
		key: "4ej97u"
	}]]
};
rn.node;
var an = Qt(rn), on = {
	name: "star",
	size: 24,
	node: [["path", {
		d: "M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.12 2.12 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.12 2.12 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.12 2.12 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.12 2.12 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.12 2.12 0 0 0 1.597-1.16z",
		key: "1ijqcx"
	}]]
};
on.node;
var sn = Qt(on), cn = {
	name: "triangle-exclamation-point",
	size: 24,
	node: [
		["path", {
			d: "m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3",
			key: "wmoenq"
		}],
		["path", {
			d: "M12 9v4",
			key: "juzpu7"
		}],
		["path", {
			d: "M12 17h.01",
			key: "p32p05"
		}]
	],
	aliases: ["alert-triangle", "triangle-alert"]
};
cn.node;
var ln = Qt(cn), un = {
	name: "volume-2",
	size: 24,
	node: [
		["path", {
			d: "M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z",
			key: "uqj9uw"
		}],
		["path", {
			d: "M16 9a5 5 0 0 1 0 6",
			key: "1q6k2b"
		}],
		["path", {
			d: "M19.364 18.364a9 9 0 0 0 0-12.728",
			key: "ijwkga"
		}]
	]
};
un.node;
var dn = Qt(un), fn = y.forwardRef(({ className: e, type: t, shell: n = !1, ...r }, i) => {
	let a = n ? Dt(e) : Dt("flex h-10 w-full min-w-0 rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground shadow-xs transition-colors placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50 file:border-0 file:bg-transparent file:text-sm file:font-medium", e);
	return /* @__PURE__ */ (0, P.jsx)("input", {
		ref: i,
		type: t,
		className: a || void 0,
		...r
	});
});
fn.displayName = "Input";
// node_modules/framer-motion/dist/es/context/LayoutGroupContext.mjs
var pn, mn, hn = o((() => {
	pn = /* @__PURE__ */ u(f(), 1), mn = /* @__PURE__ */ (0, pn.createContext)({});
}));
// node_modules/framer-motion/dist/es/utils/use-constant.mjs
function gn(e) {
	let t = (0, b.useRef)(null);
	return t.current === null && (t.current = e()), t.current;
}
// node_modules/framer-motion/dist/es/utils/use-isomorphic-effect.mjs
var _n = typeof window < "u" ? b.useLayoutEffect : b.useEffect, vn, yn, bn = o((() => {
	vn = /* @__PURE__ */ u(f(), 1), yn = /* @__PURE__ */ (0, vn.createContext)(null);
}));
// node_modules/motion-utils/dist/es/array.mjs
function xn(e, t) {
	e.indexOf(t) === -1 && e.push(t);
}
function Sn(e, t) {
	let n = e.indexOf(t);
	n > -1 && e.splice(n, 1);
}
var Cn, wn = o((() => {
	Cn = (e, t, n) => n > t ? t : n < e ? e : n;
}));
// node_modules/motion-utils/dist/es/format-error-message.mjs
function Tn(e, t) {
	return t ? `${e}. For more information and steps for solving, visit https://motion.dev/troubleshooting/${t}` : e;
}
var En, Dn = o((() => {
	En = {};
})), On, kn = o((() => {
	On = (e) => /^-?(?:\d+(?:\.\d+)?|\.\d+)(?:e[-+]?\d+)?$/iu.test(e);
})), An, jn = o((() => {
	An = (e) => typeof e == "object" && !!e;
})), Mn, Nn = o((() => {
	Mn = (e) => /^0[^.\s]+$/u.test(e);
}));
// node_modules/motion-utils/dist/es/memo.mjs
/*#__NO_SIDE_EFFECTS__*/
function Pn(e) {
	let t;
	return () => (t === void 0 && (t = e()), t);
}
var Fn, In = o((() => {
	Fn = /* @__NO_SIDE_EFFECTS__ */ (e) => e;
})), Ln, Rn = o((() => {
	Ln = (...e) => e.reduce((e, t) => (n) => t(e(n)));
})), zn, Bn = o((() => {
	zn = /* @__NO_SIDE_EFFECTS__ */ (e, t, n) => {
		let r = t - e;
		return r ? (n - e) / r : 1;
	};
})), Vn, Hn = o((() => {
	Vn = class {
		constructor() {
			this.subscriptions = [];
		}
		add(e) {
			return xn(this.subscriptions, e), () => this.remove(e);
		}
		remove(e) {
			Sn(this.subscriptions, e);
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
})), Un, Wn, Gn = o((() => {
	Un = /* @__NO_SIDE_EFFECTS__ */ (e) => e * 1e3, Wn = /* @__NO_SIDE_EFFECTS__ */ (e) => e / 1e3;
})), Kn, qn = o((() => {
	Kn = /* @__NO_SIDE_EFFECTS__ */ (e, t) => t ? 1e3 / t * e : 0;
}));
// node_modules/motion-utils/dist/es/warn-once.mjs
function Jn(e, t, n) {
	e || Yn.has(t) || (console.warn(Tn(t, n)), Yn.add(t));
}
var Yn, Xn = o((() => {
	Yn = /* @__PURE__ */ new Set();
}));
// node_modules/motion-utils/dist/es/easing/cubic-bezier.mjs
/*#__NO_SIDE_EFFECTS__*/
function Zn(e, t, n, r) {
	return e === t && n === r ? Fn : (i) => {
		let a = 0, o = 1, s = i;
		for (let t = 0;; t++) {
			s >= a && s <= o || (s = (a + o) / 2);
			let r = Qn(s, e, n) - i;
			if (r * r < 1e-28 || t === 40) break;
			r > 0 ? o = s : a = s, s -= r * 1e-7 / (Qn(s + 1e-7, e, n) - i - r);
		}
		return Qn(s, t, r);
	};
}
var Qn, $n = o((() => {
	In(), Qn = (e, t, n) => e * (3 * (1 - e) * ((1 - e) * t + e * n) + e * e);
})), er, tr = o((() => {
	er = /* @__NO_SIDE_EFFECTS__ */ (e) => (t) => t <= .5 ? e(2 * t) / 2 : (2 - e(2 * (1 - t))) / 2;
})), nr, rr = o((() => {
	nr = /* @__NO_SIDE_EFFECTS__ */ (e) => (t) => 1 - e(1 - t);
})), ir, ar, or, sr = o((() => {
	$n(), tr(), rr(), ir = /*@__PURE__*/ Zn(.33, 1.53, .69, .99), ar = /*@__PURE__*/ nr(ir), or = /*@__PURE__*/ er(ar);
})), cr, lr = o((() => {
	sr(), cr = (e) => e >= 1 ? 1 : (e *= 2) < 1 ? .5 * ar(e) : .5 * (2 - 2 ** (-10 * (e - 1)));
})), ur, dr, fr, pr = o((() => {
	tr(), rr(), ur = (e) => 1 - Math.sin(Math.acos(e)), dr = /* @__PURE__ */ nr(ur), fr = /* @__PURE__ */ er(ur);
})), mr, hr, gr, _r = o((() => {
	$n(), mr = /*@__PURE__*/ Zn(.42, 0, 1, 1), hr = /*@__PURE__*/ Zn(0, 0, .58, 1), gr = /*@__PURE__*/ Zn(.42, 0, .58, 1);
})), vr, yr = o((() => {
	vr = /* @__NO_SIDE_EFFECTS__ */ (e) => Array.isArray(e) && typeof e[0] != "number";
})), br, xr = o((() => {
	br = /* @__NO_SIDE_EFFECTS__ */ (e) => Array.isArray(e) && typeof e[0] == "number";
})), Sr, Cr, wr, Tr = o((() => {
	In(), lr(), sr(), pr(), $n(), _r(), xr(), Sr = {
		linear: Fn,
		easeIn: mr,
		easeInOut: gr,
		easeOut: hr,
		circIn: ur,
		circInOut: fr,
		circOut: dr,
		backIn: ar,
		backInOut: or,
		backOut: ir,
		anticipate: cr
	}, Cr = (e) => typeof e == "string", wr = (e) => {
		if (br(e)) {
			let [t, n, r, i] = e;
			return /* @__PURE__ */ Zn(t, n, r, i);
		}
		return Cr(e) ? Sr[e] : e;
	};
})), L = o((() => {
	wn(), Dn(), kn(), jn(), Nn(), In(), Rn(), Bn(), Hn(), Gn(), qn(), Xn(), lr(), sr(), pr(), $n(), _r(), tr(), rr(), yr(), xr(), Tr();
})), Er, Dr = o((() => {
	Er = {
		delta: 0,
		timestamp: 0,
		isProcessing: !1
	};
}));
// node_modules/motion-dom/dist/es/frameloop/sync-time.mjs
function Or() {
	kr = void 0;
}
var kr, R, Ar = o((() => {
	L(), Dr(), R = {
		now: () => (kr === void 0 && R.set(Er.isProcessing || En.useManualTiming ? Er.timestamp : performance.now()), kr),
		set: (e) => {
			kr = e, queueMicrotask(Or);
		}
	};
})), jr, Mr = o((() => {
	jr = (e) => e.startsWith("--");
}));
// node_modules/motion-dom/dist/es/effects/style/output.mjs
function Nr(e, t, n) {
	jr(t) ? e.style.setProperty(t, n) : e.style[t] = n;
}
var Pr, Fr, Ir = o((() => {
	Mr(), Pr = (e, t, n) => e.animate(t, n), Fr = (e, t, n) => new Animation(new KeyframeEffect(e, t, n));
})), Lr = o((() => {}));
// node_modules/motion-dom/dist/es/animation/keyframes/get-final.mjs
function Rr(e, { repeat: t, repeatType: n = "loop" }, r, i = 1) {
	let a, o, s = 0;
	for (let t = 0; t < e.length; t++) {
		let n = e[t];
		n !== null && (s++ || (a = n), o = n);
	}
	let c = i < 0 || t && n !== "loop" && t % 2 == 1 ? 0 : s - 1;
	return !c || r === void 0 ? c ? o : a : r;
}
var zr, Br = o((() => {
	zr = (e, t, n = 10) => {
		let r = "", i = Math.max(Math.round(t / n), 2);
		for (let t = 0; t < i; t++) r += Math.round(e(t / (i - 1)) * 1e4) / 1e4 + ", ";
		return `linear(${r.substring(0, r.length - 2)})`;
	};
}));
// node_modules/motion-dom/dist/es/animation/generators/utils/calc-duration.mjs
function Vr(e, t = 50, n = Hr, r) {
	let i = 0, a = e.next(i);
	for (r?.push(a.value); !a.done && i < n;) i += t, a = e.next(i), r?.push(a.value);
	return i >= n ? 1e400 : i;
}
var Hr, Ur = o((() => {
	Hr = 2e4;
}));
// node_modules/motion-dom/dist/es/animation/generators/utils/create-generator-easing.mjs
function Wr(e, t = 100, n) {
	let { keyframes: r, velocity: i } = e, a = r && r[r.length - 1] - r[0], o = n({
		...e,
		velocity: i && a ? i * t / a : i,
		keyframes: [0, t]
	}), s = Math.min(Vr(o), Hr);
	return {
		type: "keyframes",
		ease: (e) => o.next(s * e).value / t,
		duration: Wn(s)
	};
}
var Gr = o((() => {
	L(), Ur();
}));
// node_modules/motion-dom/dist/es/animation/generators/spring.mjs
function Kr(e, t) {
	if (!(e > 1)) return 1;
	let n = Math.sqrt(e * e - 1), r = e - n, i = e + n, a = 2 * n * Math.exp(-t) * (1 + t);
	return Jr((e) => i * Math.exp(-r * e) - r * Math.exp(-i * e) - a, (e) => Math.exp(-i * e) - Math.exp(-r * e), t) / t;
}
function qr(e, t) {
	return e * Math.sqrt(1 - t * t);
}
function Jr(e, t, n) {
	let r = n;
	for (let n = 1; n < pi; n++) r -= e(r) / t(r);
	return r;
}
function Yr({ duration: e = ni, bounce: t = ri }) {
	let n, r, i = fi(t);
	e = Cn(li, ui, Wn(e)), i < 1 ? (n = (t) => {
		let n = t * i, r = n * e, a = qr(t, i), o = Math.exp(-r);
		return mi - n / a * o;
	}, r = (t) => {
		let r = t * i * e, a = i * i * t * t * e, o = Math.exp(-r), s = qr(t * t, i);
		return (-n(t) + mi > 0 ? -1 : 1) * -a * o / s;
	}) : (n = (t) => -.001 + Math.exp(-t * e) * (t * e + 1), r = (t) => Math.exp(-t * e) * (-t * (e * e)));
	let a = 5 / e, o = Jr(n, r, a), s = o * Kr(i, o * e), c = s * s;
	return {
		stiffness: c,
		damping: i * 2 * Math.sqrt(c),
		duration: Un(e)
	};
}
function Xr(e, t) {
	if (hi(e, t)) return e;
}
function Zr(e) {
	let t = Xr(e.stiffness), n = Xr(e.damping, !0), r = Xr(e.mass), i = {
		...e,
		stiffness: t ?? $r,
		damping: n ?? ei,
		mass: r ?? ti,
		isResolvedFromDuration: !1,
		isTimeDefined: (t ?? n ?? r) === void 0 && (e.duration !== void 0 || e.bounce !== void 0)
	};
	if (i.isTimeDefined) {
		if (e.visualDuration) {
			let t = fi(e.bounce || 0), n = 2 * Math.PI / (e.visualDuration * 1.2) * Kr(t, 2 * Math.PI / 1.2);
			i.stiffness = n * n, i.damping = 2 * t * Math.sqrt(i.stiffness);
		} else Object.assign(i, Yr(i)), i.isResolvedFromDuration = !0;
		hi(i.stiffness) && hi(i.damping, !0) || (i.stiffness = $r, i.damping = ei);
	}
	return i;
}
function Qr(e = ii, t = ri) {
	let n = typeof e == "object" ? e : {
		visualDuration: e,
		keyframes: [0, 1],
		bounce: t
	}, r = n.keyframes[0], i = n.keyframes[n.keyframes.length - 1], a = {
		done: !1,
		value: r
	}, { stiffness: o, damping: s, mass: c, duration: l, isResolvedFromDuration: u, isTimeDefined: d } = Zr(n), f = (e) => u ? 0 : -Wn(e), p = s / (2 * Math.sqrt(o * c)), m = Wn(Math.sqrt(o / c)), h = p * m, g = {
		target: i,
		delta: i - r,
		velocity: f(n.velocity) || 0,
		restSpeed: 0,
		restDelta: 0
	}, _ = () => {
		let e = Math.abs(g.delta) < 5;
		g.restSpeed = n.restSpeed || (e ? ai : oi), g.restDelta = n.restDelta || (e ? si : ci);
	};
	_();
	let v, y, b;
	if (p < 1) {
		let e = qr(m, p), t = {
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
		velocity: (e) => Un(y(e)),
		next: (e) => {
			let t = v(e);
			if (u) a.done = e >= l;
			else {
				let n = Un(y(e));
				a.done = Math.abs(n) <= g.restSpeed && Math.abs(g.target - t) <= g.restDelta;
			}
			return a.value = a.done ? g.target : t, a;
		},
		toString: () => {
			let e = Math.min(Vr(S), Hr), t = zr((t) => S.next(e * t).value, e, 30);
			return e + "ms " + t;
		}
	};
	return S;
}
var $r, ei, ti, ni, ri, ii, ai, oi, si, ci, li, ui, di, fi, pi, mi, hi, gi, _i = o((() => {
	L(), Br(), Ur(), Gr(), $r = 100, ei = 10, ti = 1, ni = 800, ri = .3, ii = .3, ai = .01, oi = 2, si = .005, ci = .5, li = .01, ui = 10, di = .05, fi = (e) => e < 0 ? 1 / Math.max(1 + e, di) : Math.max(1 - e, di), pi = 12, mi = .001, hi = (e, t) => (t ? e >= 0 : e > 0) && e < 1e400, gi = /* @__PURE__ */ Object.assign(Qr, { applyToOptions: (e) => {
		let t = Wr(e, 100, Qr);
		return e.ease = t.ease, e.duration = Un(t.duration), e.type = "keyframes", e;
	} });
}));
// node_modules/motion-dom/dist/es/animation/generators/inertia.mjs
function vi({ keyframes: e, velocity: t = 0, power: n = .8, timeConstant: r = 325, bounceDamping: i = 10, bounceStiffness: a = 500, modifyTarget: o, min: s, max: c, restDelta: l = .5, restSpeed: u }) {
	let d = e[0], f = {
		done: !1,
		value: d
	}, p = (e) => e < s || e > c, m = (e) => s === void 0 ? c : c === void 0 || Math.abs(s - e) < Math.abs(c - e) ? s : c, h = n * t, g = d + h, _ = o ? o(g) : g;
	_ !== g && (h = _ - d);
	let v = (e) => -h * Math.exp(-e / r), y = (e) => {
		let t = v(e);
		f.done = Math.abs(t) <= l, f.value = f.done ? _ : e ? _ + t : d;
	}, b, x, S = (e) => {
		p(f.value) && (b = e, x = gi({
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
var yi = o((() => {
	_i();
})), bi, xi = o((() => {
	bi = [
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
function Si(e) {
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
function Ci(e, t, n = {
	delta: 0,
	timestamp: 0,
	isProcessing: !1
}) {
	let r = !1, i = !0, a = () => r = !0, o = {}, s = {};
	for (let e of bi) {
		let t = o[e] = Si(a);
		s[e] = (e, n = !1, i = !1) => (r || _(), t.schedule(e, n, i));
	}
	let { setup: c, read: l, resolveKeyframes: u, preUpdate: d, update: f, preRender: p, render: m, postRender: h } = o, g = () => {
		let a = En.useManualTiming, o = a ? n.timestamp : performance.now();
		r = !1, a || (n.delta = i ? 1e3 / 60 : Math.max(Math.min(o - n.timestamp, wi), 1)), n.timestamp = o, n.isProcessing = !0, c.process(n), l.process(n), u.process(n), d.process(n), f.process(n), p.process(n), m.process(n), h.process(n), n.isProcessing = !1, r && t && (i = !1, e(g));
	}, _ = () => {
		r = !0, i = !0, n.isProcessing || e(g);
	};
	return {
		schedule: s,
		cancel: (e) => {
			for (let t = 0; t < bi.length; t++) o[bi[t]].cancel(e);
		},
		state: n,
		steps: o
	};
}
var wi, Ti = o((() => {
	L(), xi(), wi = 40;
})), Ei, z, Di, Oi, ki = o((() => {
	L(), Ti(), Dr(), Ei = /* @__PURE__ */ Ci(typeof requestAnimationFrame < "u" ? requestAnimationFrame : Fn, !0, Er), z = Ei.schedule, Di = Ei.cancel, Oi = Ei.steps;
})), Ai, ji = o((() => {
	Ar(), Dr(), ki(), Ai = (e) => {
		let t = ({ timestamp: t }) => e(t);
		return {
			start: (e = !0) => z.update(t, e),
			stop: () => Di(t),
			now: () => Er.isProcessing ? Er.timestamp : R.now()
		};
	};
})), Mi, Ni = o((() => {
	Mi = (e) => Math.round(e * 1e5) / 1e5;
}));
// node_modules/motion-dom/dist/es/animation/utils/is-css-variable.mjs
function Pi(e) {
	return typeof e == "string" && e.split("/*")[0].includes("var(--");
}
var Fi, Ii, Li, Ri, zi, Bi = o((() => {
	Fi = (e) => (t) => typeof t == "string" && t.startsWith(e), Ii = /*@__PURE__*/ Fi("--"), Li = /*@__PURE__*/ Fi("var(--"), Ri = (e) => Li(e) ? zi.test(e.split("/*")[0].trim()) : !1, zi = /var\(--(?:[\w-]+\s*|[\w-]+\s*,(?:\s*[^)(\s]|\s*\((?:[^)(]|\([^)(]*\))*\))+\s*)\)$/iu;
})), Vi, Hi, Ui, Wi, Gi = o((() => {
	L(), Vi = (e) => typeof e == "number", Hi = {
		test: Vi,
		parse: parseFloat,
		transform: (e) => e
	}, Ui = {
		test: Vi,
		parse: parseFloat,
		transform: (e) => Cn(0, 1, e)
	}, Wi = {
		test: Vi,
		parse: parseFloat,
		transform: (e) => e,
		default: 1
	};
})), Ki, qi = o((() => {
	Ki = /-?(?:\d+(?:\.\d+)?|\.\d+)(?:e[-+]?\d+)?/giu;
})), Ji, Yi = o((() => {
	Ji = /^(?:#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+(?:e[-+]?\d+)?%?[,\s]+){2}-?[\d.]+(?:e[-+]?\d+)?%?\s*(?:[,/]\s*)?(?:(?:\b\d+(?:\.\d+)?|\.\d+)(?:e[-+]?\d+)?)?%?\))$/iu;
})), Xi, Zi, Qi = o((() => {
	qi(), Yi(), Xi = (e, t) => (n) => !!(typeof n == "string" && Ji.test(n) && n.startsWith(e) || t && n != null && Object.prototype.hasOwnProperty.call(n, t)), Zi = (e, t, n) => (r) => {
		if (typeof r != "string") return r;
		let [i, a, o, s] = r.match(Ki);
		return {
			[e]: parseFloat(i),
			[t]: parseFloat(a),
			[n]: parseFloat(o),
			alpha: s === void 0 ? 1 : parseFloat(s)
		};
	};
})), $i, ea, ta, na = o((() => {
	L(), Gi(), Ni(), Qi(), $i = {
		test: (e) => typeof e == "number",
		parse: parseFloat,
		transform: (e) => Math.round(Cn(0, 255, e))
	}, ea = ({ red: e, green: t, blue: n, alpha: r = 1 }) => "rgba(" + $i.transform(e) + ", " + $i.transform(t) + ", " + $i.transform(n) + ", " + Mi(Ui.transform(r)) + ")", ta = {
		test: /*@__PURE__*/ Xi("rgb", "red"),
		parse: /*@__PURE__*/ Zi("red", "green", "blue"),
		transform: ea
	};
}));
// node_modules/motion-dom/dist/es/value/types/color/hex.mjs
function ra(e) {
	let t = e.length > 5 ? 2 : 1, n = B(e, 3, t);
	return {
		red: parseInt(B(e, 0, t), 16),
		green: parseInt(B(e, 1, t), 16),
		blue: parseInt(B(e, 2, t), 16),
		alpha: n ? parseInt(n, 16) / 255 : 1
	};
}
var B, V, ia = o((() => {
	na(), Qi(), B = (e, t, n) => {
		let r = e.substring(1 + t * n, 1 + (t + 1) * n);
		return n > 1 ? r : r + r;
	}, V = {
		test: /*@__PURE__*/ Xi("#"),
		parse: ra,
		transform: ea
	};
})), aa, oa, sa, H, ca, la, ua, da = o((() => {
	aa = /* @__NO_SIDE_EFFECTS__ */ (e) => ({
		test: (t) => typeof t == "string" && t.endsWith(e) && t.split(" ").length === 1,
		parse: parseFloat,
		transform: (t) => `${t}${e}`
	}), oa = /*@__PURE__*/ aa("deg"), sa = /*@__PURE__*/ aa("%"), H = /*@__PURE__*/ aa("px"), ca = /*@__PURE__*/ aa("vh"), la = /*@__PURE__*/ aa("vw"), ua = {
		...sa,
		parse: (e) => sa.parse(e) / 100,
		transform: (e) => sa.transform(e * 100)
	};
})), fa, pa = o((() => {
	Gi(), da(), Ni(), Qi(), fa = {
		test: /*@__PURE__*/ Xi("hsl", "hue"),
		parse: /*@__PURE__*/ Zi("hue", "saturation", "lightness"),
		transform: ({ hue: e, saturation: t, lightness: n, alpha: r = 1 }) => "hsla(" + Math.round(e) + ", " + sa.transform(Mi(t)) + ", " + sa.transform(Mi(n)) + ", " + Mi(Ui.transform(r)) + ")"
	};
})), ma, ha = o((() => {
	ia(), pa(), na(), ma = {
		test: (e) => ta.test(e) || V.test(e) || fa.test(e),
		parse: (e) => ta.test(e) ? ta.parse(e) : fa.test(e) ? fa.parse(e) : V.parse(e),
		transform: (e) => typeof e == "string" ? e : e.hasOwnProperty("red") ? ta.transform(e) : fa.transform(e),
		getAnimatableNone: (e) => {
			let t = ma.parse(e);
			return t.alpha = 0, ma.transform(t);
		}
	};
}));
// node_modules/motion-dom/dist/es/value/types/complex/index.mjs
function ga(e) {
	return isNaN(e) && typeof e == "string" && _a(e);
}
function _a(e) {
	let t = e.toString();
	return Ca.test(t) || wa.test(t);
}
function va(e) {
	let t = e.toString(), n = [], r = {
		color: [],
		number: [],
		var: []
	}, i = [], a = 0;
	return {
		values: n,
		split: t.replace(Aa, (e) => (ma.test(e) ? (r.color.push(a), i.push(Ea), n.push(ma.parse(e))) : e.startsWith(Oa) ? (r.var.push(a), i.push(Da), n.push(e)) : (r.number.push(a), i.push(Ta), n.push(parseFloat(e))), ++a, ka)).split(ka),
		indexes: r,
		types: i
	};
}
function ya(e) {
	return va(e).values;
}
function ba({ split: e, types: t }) {
	let n = e.length;
	return (r) => {
		let i = "";
		for (let a = 0; a < n; a++) if (i += e[a], r[a] !== void 0) {
			let e = t[a];
			i += e === Ta ? Mi(r[a]) : e === Ea ? ma.transform(r[a]) : r[a];
		}
		return i;
	};
}
function xa(e) {
	return ba(va(e));
}
function Sa(e) {
	let t = va(e);
	return ba(t)(t.values.map((e, n) => ja(e, t.split[n])));
}
var Ca, wa, Ta, Ea, Da, Oa, ka, Aa, ja, Ma, Na = o((() => {
	ha(), Ni(), Ca = /-?(?:\d+(?:\.\d+)?|\.\d+)(?:e[-+]?\d+)?/, wa = /(?:#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+(?:e[-+]?\d+)?%?[,\s]+){2}-?[\d.]+(?:e[-+]?\d+)?%?\s*(?:[,/]\s*)?(?:(?:\b\d+(?:\.\d+)?|\.\d+)(?:e[-+]?\d+)?)?%?\))/i, Ta = "number", Ea = "color", Da = "var", Oa = "var(", ka = "${}", Aa = /var\s*\(\s*--(?:[\w-]+\s*|[\w-]+\s*,(?:\s*[^)(\s]|\s*\((?:[^)(]|\([^)(]*\))*\))+\s*)\)|#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+(?:e[-+]?\d+)?%?[,\s]+){2}-?[\d.]+(?:e[-+]?\d+)?%?\s*(?:[,/]\s*)?(?:(?:\b\d+(?:\.\d+)?|\.\d+)(?:e[-+]?\d+)?)?%?\)|-?(?:\d+(?:\.\d+)?|\.\d+)(?:e[-+]?\d+)?(?![a-z]*\()/giu, ja = (e, t) => typeof e == "number" ? t?.trim().endsWith("/") ? e : 0 : ma.test(e) ? ma.getAnimatableNone(e) : e, Ma = {
		test: ga,
		parse: ya,
		createTransformer: xa,
		getAnimatableNone: Sa
	};
}));
// node_modules/motion-dom/dist/es/value/types/color/hsla-to-rgba.mjs
function Pa(e, t, n) {
	return n < 0 && (n += 1), n > 1 && --n, n < 1 / 6 ? e + (t - e) * 6 * n : n < .5 ? t : n < 2 / 3 ? e + (t - e) * (2 / 3 - n) * 6 : e;
}
function Fa({ hue: e, saturation: t, lightness: n, alpha: r }) {
	e /= 360, t /= 100, n /= 100;
	let i = 0, a = 0, o = 0;
	if (!t) i = a = o = n;
	else {
		let r = n < .5 ? n * (1 + t) : n + t - n * t, s = 2 * n - r;
		i = Pa(s, r, e + 1 / 3), a = Pa(s, r, e), o = Pa(s, r, e - 1 / 3);
	}
	return {
		red: Math.round(i * 255),
		green: Math.round(a * 255),
		blue: Math.round(o * 255),
		alpha: r
	};
}
// node_modules/motion-dom/dist/es/utils/mix/immediate.mjs
function Ia(e, t) {
	return (n) => n > 0 ? t : e;
}
var U, La, Ra = o((() => {
	U = (e, t, n) => e + (t - e) * n, La = (e, t) => (n) => U(e, t, n);
}));
// node_modules/motion-dom/dist/es/utils/mix/color.mjs
function za(e) {
	let t = Ha(e);
	if (!t) return !1;
	let n = t.parse(e);
	return t === fa && (n = Fa(n)), n;
}
var Ba, Va, Ha, Ua, Wa = o((() => {
	ia(), pa(), na(), Ra(), Ba = (e, t, n) => {
		let r = e * e, i = n * (t * t - r) + r;
		return i < 0 ? 0 : Math.sqrt(i);
	}, Va = [
		V,
		ta,
		fa
	], Ha = (e) => Va.find((t) => t.test(e)), Ua = (e, t) => {
		let n = za(e), r = za(t);
		if (!n || !r) return Ia(e, t);
		let i = { ...n };
		return (e) => (i.red = Ba(n.red, r.red, e), i.green = Ba(n.green, r.green, e), i.blue = Ba(n.blue, r.blue, e), i.alpha = U(n.alpha, r.alpha, e), ta.transform(i));
	};
}));
// node_modules/motion-dom/dist/es/utils/mix/visibility.mjs
function Ga(e, t) {
	return Ka.has(e) ? (n) => n <= 0 ? e : t : (n) => n >= 1 ? t : e;
}
var Ka, qa = o((() => {
	Ka = /* @__PURE__ */ new Set(["none", "hidden"]);
}));
// node_modules/motion-dom/dist/es/utils/mix/complex.mjs
function Ja(e) {
	return typeof e == "number" ? La : typeof e == "string" ? Ri(e) ? Ia : ma.test(e) ? Ua : Qa : Array.isArray(e) ? Ya : typeof e == "object" ? ma.test(e) ? Ua : Xa : Ia;
}
function Ya(e, t) {
	let n = [...e], r = n.length, i = e.map((e, n) => Ja(e)(e, t[n]));
	return (e) => {
		for (let t = 0; t < r; t++) n[t] = i[t](e);
		return n;
	};
}
function Xa(e, t) {
	let n = {
		...e,
		...t
	}, r = {};
	for (let i in n) e[i] !== void 0 && t[i] !== void 0 && (r[i] = Ja(e[i])(e[i], t[i]));
	return (e) => {
		for (let t in r) n[t] = r[t](e);
		return n;
	};
}
function Za(e, t) {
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
var Qa, $a = o((() => {
	L(), Bi(), ha(), Na(), Wa(), Ra(), qa(), Qa = (e, t) => {
		let n = va(e), r = va(t);
		return n.indexes.var.length === r.indexes.var.length && n.indexes.color.length === r.indexes.color.length && n.indexes.number.length >= r.indexes.number.length ? Ka.has(e) && !r.values.length || Ka.has(t) && !n.values.length ? Ga(e, t) : Ln(Ya(Za(n, r), r.values), ba(r)) : Ia(e, t);
	};
}));
// node_modules/motion-dom/dist/es/utils/mix/index.mjs
function eo(e, t) {
	let n = no.exec(e);
	if (!n) return;
	let r = no.exec(t);
	if (!r || n[2] !== r[2]) return;
	let i = n[2], a = parseFloat(n[1]), o = parseFloat(r[1]);
	return (e) => Mi(U(a, o, e)) + i;
}
function to(e, t, n) {
	if (typeof e == "number" && typeof t == "number" && typeof n == "number") return U(e, t, n);
	if (typeof e == "string" && typeof t == "string") {
		let n = eo(e, t);
		if (n) return n;
	}
	return Ja(e)(e, t);
}
var no, ro = o((() => {
	Ni(), $a(), Ra(), no = /^(-?(?:\d+(?:\.\d*)?|\.\d+))([a-z%]*)$/iu;
}));
// node_modules/motion-dom/dist/es/utils/interpolate.mjs
function io(e, t, n) {
	let r = [], i = En.mix || to, a = e.length - 1;
	for (let o = 0; o < a; o++) {
		let a = n?.(e[o], e[o + 1]) || i(e[o], e[o + 1]);
		if (t) {
			let e = Array.isArray(t) ? t[o] || Fn : t;
			a = Ln(e, a);
		}
		r.push(a);
	}
	return r;
}
function ao(e, t, { clamp: n = !0, ease: r, mixer: i } = {}) {
	let a = e.length;
	if (a === 1) return () => t[0];
	if (a === 2 && t[0] === t[1]) return () => t[1];
	let o = e[0] === e[1];
	e[0] > e[a - 1] && (e = [...e].reverse(), t = [...t].reverse());
	let s = io(t, r, i), c = s.length, l = (n) => {
		if (o && n < e[0]) return t[0];
		let r = 0;
		if (c > 1) for (; r < e.length - 2 && !(n < e[r + 1]); r++);
		let i = zn(e[r], e[r + 1], n);
		return s[r](i);
	};
	return n ? (t) => l(Cn(e[0], e[a - 1], t)) : l;
}
var oo = o((() => {
	L(), ro();
}));
// node_modules/motion-dom/dist/es/animation/keyframes/offsets/default.mjs
function so(e) {
	let t = [0], n = e.length - 1;
	for (let e = 1; e <= n; e++) t.push(e / n);
	return t;
}
// node_modules/motion-dom/dist/es/animation/keyframes/offsets/time.mjs
function co(e, t) {
	return e.map((e) => e * t);
}
// node_modules/motion-dom/dist/es/animation/generators/keyframes.mjs
function lo(e, t) {
	return e.map(() => t || gr).splice(0, e.length - 1);
}
function uo(e) {
	return fo(e, to, ao);
}
function fo({ duration: e = 300, keyframes: t, times: n, ease: r = "easeInOut", mixer: i }, a, o) {
	let s = typeof t[0] == "number" ? void 0 : i, c = vr(r) ? r.map(wr) : wr(r) || gr, l = {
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
	let d = n && n.length === t.length ? n : so(t);
	if (u >= 0 || !o) {
		let n = d[u] * e, r = d[u + 1] * e, i = t[u], o = t[u + 1], s = Array.isArray(c) ? c[u] : c, f = (En.mix || a)(i, o), p = t.length - 2;
		return {
			calculatedDuration: e,
			next: (t) => (l.value = u && t < n ? f(0) : u < p && (t >= r || !e) ? typeof o == "number" ? o : f(1) : f(s(t >= r || !e ? 1 : t <= n ? 0 : (t - n) / (r - n))), l.done = t >= e, l)
		};
	}
	let f = o(co(d, e), t, {
		ease: Array.isArray(c) ? c : lo(t, c),
		mixer: s
	});
	return {
		calculatedDuration: e,
		next: (t) => (l.value = f(t), l.done = t >= e, l)
	};
}
var po = o((() => {
	L(), oo(), ro();
}));
// node_modules/motion-dom/dist/es/animation/utils/replace-transition-type.mjs
function mo(e, t) {
	let { type: n } = e;
	typeof n == "string" && (e.type = n === "tween" || n === "keyframes" ? t : ho[n]);
}
var ho, go = o((() => {
	yi(), _i(), ho = {
		decay: vi,
		inertia: vi,
		spring: gi
	};
}));
// node_modules/motion-dom/dist/es/animation/track.mjs
function _o(e, t) {
	let { options: n } = e;
	mo(n, uo);
	let { type: r, repeat: i = 0, repeatDelay: a = 0, repeatType: o, velocity: s = 0 } = n, { keyframes: c } = n, l = r || uo;
	if (t && l === uo && o !== "mirror") {
		vo(e, n.duration ?? 300, i, a), e.generator = void 0, e.mixKeyframes = void 0;
		return;
	}
	if (e.mixKeyframes = void 0, l !== uo && typeof c[0] != "number") {
		let t = n.mixer?.(c[0], c[1]) || to(c[0], c[1]);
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
	})), u.calculatedDuration === null && (u.calculatedDuration = Vr(u)), vo(e, u.calculatedDuration, i, a), e.generator = u;
}
function vo(e, t, n, r) {
	e.calculatedDuration = t, e.resolvedDuration = t + r, e.totalDuration = e.resolvedDuration * (n + 1) - r;
}
function yo(e, t, n) {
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
		!r && e >= 1 && (r = 1), r === 1 && n--, n = Math.min(n, l + 1), n % 2 && (u === "reverse" ? (r = 1 - r, d && (r -= d / s)) : u === "mirror" && (p = o)), f = Cn(0, 1, r) * s;
	}
	let m = p.next(f);
	return a && (m.value = a(m.value)), m;
}
var bo = o((() => {
	L(), ro(), po(), Ur(), go();
})), xo, So, Co = o((() => {
	L(), xo = 40, So = (e, t) => t - e > xo && !En.useManualTiming ? t : e;
}));
// node_modules/motion-dom/dist/es/animation/utils/notify-inspector.mjs
function wo(e, t) {
	return {
		kind: e,
		animation: t,
		timestamp: R.now(),
		frameTimestamp: Er.timestamp,
		frameIsProcessing: Er.isProcessing
	};
}
function To(e, t, n) {
	let r = globalThis.__MOTION_INSPECT__;
	if (r) try {
		r({
			...wo("animation-start", e),
			options: n ? {
				...t,
				...n
			} : t
		});
	} catch {}
}
function Eo(e, t) {
	let n = globalThis.__MOTION_INSPECT__;
	if (n) try {
		n({
			...wo("layout-animation-start", e),
			node: t
		});
	} catch {}
}
var Do = o((() => {
	Dr(), Ar();
})), Oo, ko = o((() => {
	Oo = class {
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
})), Ao, jo, Mo = o((() => {
	Ao = /* @__PURE__ */ new WeakMap(), jo = {};
})), No, Po, Fo, Io, Lo, Ro, zo, W, G, Bo, Vo, Ho, Uo, Wo, Go, Ko, qo, Jo, Yo, Xo, Zo, Qo, $o, es, ts, ns, rs, is, as, os, ss, cs, ls, us, ds, fs, ps, ms, hs, gs, _s = o((() => {
	Mo(), ki(), Dr(), No = /* @__PURE__ */ new Set(), Po = 0, Fo = (e, t) => {
		t ? No.add(e) : No.delete(e), Po = No.size;
	}, Io = /* @__PURE__ */ new Map(), Lo = /* @__PURE__ */ new Map(), Ro = (e) => e.size >= 6, zo = () => Ro(Lo) || Ro(Io), W = (e) => Ro(Lo) && Lo.has(e) || Ro(Io) && Io.has(e), G = /* @__PURE__ */ new Set(), Bo = 1e3 / 60, Vo = Bo, Ho = 0, Uo = 0, Wo = 0, Go = 0, Ko = 0, qo = 0, Jo = 0, Xo = () => Go = performance.now(), Zo = 4, Qo = () => {
		let e = performance.now();
		if (!Wo || e - Go > 500) return Jo = 0;
		qo += Math.max(e - Jo - Zo - 1, 0), Jo = e, setTimeout(Qo, Zo);
	}, $o = {
		computer: 2e3,
		touch: 100,
		max: 500
	}, ts = () => typeof matchMedia < "u" && (es || (es = matchMedia("(pointer:coarse)"))).matches, ns = (e) => Math.max(Lo.size, Io.size) > e, rs = () => ns(ts() ? $o.touch : $o.computer), is = (e) => Vo > Bo * e && Ho > (ns($o.max) && ts() ? ns($o.max * 2) ? 1e400 : Bo : Math.max(Bo, Uo) / 4), as = !1, os = 0, ss = 0, cs = 30, ls = (e) => e.schedule(!0), us = (e) => {
		as = e, os = 12, ss = 0, e ? (G.forEach(ls), G.clear()) : No.forEach(ps);
	}, ds = () => {
		let { timestamp: e } = Er;
		if (Wo && e - Wo < 500 && (Vo += (Math.min(e - Wo, 100) - Vo) * .1, Ho += (Math.max(qo - Ko, 0) - Ho) * .1, Uo += (Ko - Uo) * .1, Bo = Math.max(4, Math.min(Bo, Vo))), Wo = e, qo = 0, Ko = (Go = performance.now()) - e, !Yo && typeof MessageChannel < "u" && typeof requestAnimationFrame < "u") {
			let e = new MessageChannel();
			Yo = e.port2, e.port1.onmessage = () => {
				Ko += performance.now() - Go, requestAnimationFrame(Xo);
			};
		}
		Jo || (Jo = Go, setTimeout(Qo, Zo)), Yo?.postMessage(0), os && --os || (as ? is(1.1) ? ss = 0 : ++ss >= cs && (cs *= 2, us(!1)) : is(1.25) ? us(!0) : No.forEach(ps));
	}, fs = (e) => !!(jo.mark = gs) && zo() && !as && rs() && !!G.add(e), ps = (e) => e.isScrolling || fs(e) && e.demote(!0), ms = (e) => G.delete(e), hs = () => {
		Io = Lo, Lo = /* @__PURE__ */ new Map(), Io.forEach((e, t) => e?.animation?.state === "running" && Lo.set(t, e)), zo() && rs() ? ds() : (us(!0), as = !1, os = Wo = Ho = Uo = 0, Vo = Bo = 1e3 / 60, cs = 30), Io.size ? z.postRender(hs) : Wo = 0;
	}, gs = (e, t) => {
		Lo.has(e) ? t && Lo.set(e, t) : (Lo.size || z.postRender(hs), Lo.set(e, t));
	};
}));
// node_modules/motion-dom/dist/es/animation/MultiValueAnimation.mjs
function vs(e) {
	Es(e.parent, R.now());
	let t = e.group = e.composition.join(e);
	t.isJS || t.schedule(!1);
}
function ys(e) {
	let { parent: t, group: n } = e;
	e.isDone || t.numDone++, e.isDone = !0, e.notifyFinished(), e.onDone(), e.pooled && ms(e), e.plan.transition.onComplete?.(), n && !n.isFinishing && n.release(e), (e.native || n) && Ms(t);
}
function bs(e) {
	let { options: t } = e;
	return Rr(t.keyframes, t, t.finalKeyframe, e.parent.playbackSpeed);
}
function xs(e) {
	e.isStopped || (e.parent.state === "idle" || e.options.onStop?.(), e.isStopped = !0, e.resolver?.cancel(), Is(e), Vs(e.parent, e));
}
function Ss(e, t) {
	return e.holdTime ?? Math.round((t - e.startTime) * e.playbackSpeed * 1e4) / 1e4;
}
function Cs(e, t) {
	for (let n of e.tracks) n.isStopped || n.options[t]?.();
}
function ws(e, t, [n, r]) {
	let { name: i, keyframes: a, times: o, delay: s } = e.options, c = qs = { [i]: a };
	o && (c.offset = o), r && (c.easing = r);
	let l = Pr(t, c, {
		...n,
		delay: s
	});
	return Us(e.native = l, e), l;
}
function Ts(e, t) {
	if (e.isCancelled) return t.cancel();
	e.startTime !== null && (e.state === "paused" ? (t.pause(), t.currentTime = e.holdTime ?? 0) : (t.startTime = Es(e, R.now()), e.holdTime === null || (t.currentTime = e.holdTime)));
}
function Es(e, t) {
	return e.startTime === e.pendingStartTime && (e.startTime = So(e.startTime, t)), e.pendingStartTime = void 0, e.startTime;
}
function Ds(e, t, n) {
	for (let r of e.tracks) {
		let { native: e } = r;
		e && !r.isStopped && (n || !r.isScrolling) && t(e, r);
	}
}
function Os(e, t) {
	let n = R.now(), { state: r, playbackSpeed: i } = e.parent, a = t(n);
	return e.value.setWithVelocity(r === "running" && i ? t(n - 10) : a, a, 10), a;
}
function ks(e, { calculatedDuration: t, options: n }, r, i = As(e)) {
	return i ? r * (t + (n.delay || 0)) / i : r;
}
function As(e) {
	return e.unfollow && Un(e.iterationDuration);
}
function js(e, t) {
	let n = t.native, r = t.options.pseudoElement;
	t.native = void 0, Us(n, t, !1), Ks?.[3] === n && (Ks = void 0);
	let i = (Ys.get(n) || 1) - 1, a = i > 0;
	if (a && Ys.set(n, i), a && n.effect.setKeyframes(n.effect.getKeyframes().map(({ [t.name]: e, ...n }) => n)), !t.isDone && e.startTime !== null) {
		let e = Os(t, (e) => Xs(t, e));
		r || Zs(t, e);
	}
	r || a || n.cancel();
}
function Ms(e) {
	e.numDone < e.tracks.length - e.numOut || (e.startTime !== null && (e.currentTime = e.playbackSpeed < 0 ? 0 : e.totalDuration, zs(e, "finished")), e.isInterrupted || e.notifyFinished());
}
function Ns(e) {
	let { driver: t = Ai, startTime: n } = e.options;
	e.driver || (e.driver = t((t) => {
		e.tick(t), e.isOffloaded && e.driver?.stop();
	})), Cs(e, "onPlay");
	let r = e.driver.now();
	e.state === "finished" ? (e.updateFinished(), e.startTime = r + (e.playbackSpeed < 0 ? e.calculatedDuration : 0)) : e.holdTime === null ? e.startTime || (e.startTime = n ?? (e.pendingStartTime = r)) : e.startTime = r - e.holdTime / (e.playbackSpeed || 1), e.holdTime = null, e.state = "running", e.driver.start();
}
function Ps(e) {
	e.state = "paused", e.updateTime(R.now()), e.holdTime = e.currentTime;
}
function Fs(e, t, n) {
	for (let r of e.tracks) {
		let { group: e } = r;
		!r.composition || !r.isReady || r.isStopped || r.isDone || r.scrollTimeline || (n ? vs(r) : e && !e.isJS && e.schedule(!1, t));
	}
}
function Is(e) {
	let { value: t } = e;
	t.animation === e && (t.animation = void 0);
}
function Ls(e) {
	e.tracks.forEach(Is);
}
function Rs(e) {
	for (let t of e.tracks) t.group?.release(t);
}
function zs(e, t = "idle") {
	e.state = t, e.driver?.stop(), e.driver = void 0, e.startTime = e.holdTime = null;
}
function Bs(e, t) {
	if (t.pooled && ms(t), t.native) js(e, t);
	else if (t.isAccelerated()) t.sync();
	else {
		let n = R.now();
		t.isReady && !t.isDone && e.startTime !== null && t.value.updatedAt !== n && (t.value.updatedAt = n, t.update(Xs(t, n)));
	}
}
function Vs(e, t) {
	Bs(e, t), t.group?.release(t), t.isReady || e.numPending--, t.isDone && (t.isDone = !1, e.numDone--), e.isInterrupted = !0, e.numOut++, e.numOut === e.tracks.length && zs(e);
}
function Hs() {
	let e = this.tracks;
	if (Us(this), !e[0].options.pseudoElement) {
		for (let t of e) {
			let e = bs(t);
			t.update(e), Zs(t, e);
		}
		this.cancel();
	}
	e.forEach((e) => e.isStopped || ys(e));
}
function Us(e, t, n = !0) {
	let r = e.tracks || [];
	for (let e of t ? [t] : r) e.pooled && Fo(e, !!t && n);
	r = t ? r.filter((e) => e !== t).concat(n ? t : []) : [], e.tracks = r.length ? r : void 0, e.onfinish = r.length ? Hs : null;
}
var Ws, Gs, Ks, qs, Js, Ys, Xs, Zs, Qs = o((() => {
	L(), Ar(), Ir(), Lr(), yi(), ji(), bo(), Co(), Do(), ko(), _s(), Ws = class extends Oo {
		constructor(e, t, n, r, i) {
			super(), this.parent = e, this.options = t, this.value = n, this.plan = r, this.onDone = i, this.name = t.name, this.calculatedDuration = this.resolvedDuration = this.totalDuration = 0, this.stop = () => xs(this);
		}
		update(e) {
			this.value.set(e), this.plan.transition.onUpdate?.(e);
		}
		init() {
			this.resolver = void 0, this.isStopped || (this.isReady = !0, this.composition && (this.canAccelerate = this.composition.canAccelerate(this.options)), _o(this, this.canAccelerate), this.parent.onTrackReady(this), this.composition && this.parent.state === "running" && vs(this));
		}
		at(e) {
			return (this.scrollTimeline && this.group?.scrollTime(this)) ?? ks(this.parent, this, Ss(this.parent, e));
		}
		sampleAt(e, t) {
			return this.sampleTime(this.at(e), t);
		}
		sampleTime(e, t, n) {
			this.generator || _o(this);
			let { options: r, totalDuration: i } = this;
			return e -= r.delay || 0, !n && e >= i && r.type !== vi ? Rr(r.keyframes, r, t ? void 0 : r.finalKeyframe) : yo(this, Math.max(e, 0), e < 0).value;
		}
		isAccelerated() {
			let { group: e } = this;
			return e && !e.isJS && this.canAccelerate && !this.isDone && e.tracks.has(this);
		}
		demote() {
			let { parent: e } = this;
			this.native && (js(e, this), this.generator || _o(this), e.state === "running" && e.driver?.start());
		}
		schedule() {
			let { parent: e, pooled: t } = this;
			if (!(this.native || this.isDone || this.isStopped || e.isStopped || e.isCancelled || e.unfollow || !t)) try {
				let n = ws(this, ...t);
				n.playbackRate = e.playbackSpeed, Ts(e, n);
			} catch {}
		}
		sync() {
			Os(this, (e) => this.sampleAt(e, !0));
		}
		get grouped() {
			return this.parent;
		}
		liveValue() {
			return this.native && !this.isDone || this.isAccelerated() ? this.sampleAt(R.now()) : void 0;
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
			this.isDone || (this.update(this.options.type === vi ? this.sampleAt(R.now()) : bs(this)), ys(this));
		}
	}, Gs = class extends Oo {
		constructor(e) {
			super(), this.state = "idle", this.playbackSpeed = 1, this.tracks = [], this.startTime = this.holdTime = null, this.calculatedDuration = this.totalDuration = this.currentTime = this.numPending = this.numDone = this.numOut = 0, this.options = { driver: e }, this.stop = () => this.stopAnimation();
		}
		updateTime(e) {
			this.currentTime = this.holdTime ?? Math.round(e - this.startTime) * this.playbackSpeed;
		}
		add(e, t, n, r) {
			let i = new Ws(this, e, t, n, r);
			return this.tracks.push(i), this.numPending++, i;
		}
		onTrackReady(e, t = e) {
			To(t, e.options), this.numPending--, this.js?.start();
			let { calculatedDuration: n, totalDuration: r, options: i } = e;
			n > this.calculatedDuration && (this.calculatedDuration = n);
			let a = r + (i.delay || 0);
			a > this.totalDuration && (this.totalDuration = a);
		}
		start() {
			Ns(this), this.options.autoplay === !1 ? Ps(this) : Fs(this, !1, !0), Ds(this, (e) => Ts(this, e));
		}
		pool(e, t, n) {
			if (e.name === "transform" && !n[0].pseudoElement && (e.pooled = [t, n], fs(e))) return e.init();
			e.resolver = void 0;
			let r = Js(e, n), i;
			r && Ks?.[0] === this && Ks[1] === t && Ks[2] === r ? (Ks[4][e.name] = e.options.keyframes, i = Ks[3], Ys.set(i, (Ys.get(i) || 1) + 1), i.effect.setKeyframes(Ks[4]), Us(e.native = i, e)) : (i = ws(e, t, n), r && i.effect.setKeyframes && (Ks || queueMicrotask(() => Ks = void 0), Ks = [
				this,
				t,
				r,
				i,
				qs
			]));
			let { duration: a, iterations: o } = n[0];
			e.calculatedDuration = e.resolvedDuration = a, e.totalDuration = a * o, e.isReady = !0, this.onTrackReady(e), Ts(this, i);
		}
		get js() {
			return this.isOffloaded ? this.driver : void 0;
		}
		tick(e) {
			if (this.startTime === null) return;
			Es(this, e);
			let { playbackSpeed: t, holdTime: n, totalDuration: r, tracks: i } = this;
			t && (this.startTime = Math.min(this.startTime, t > 0 ? e : e - r / t)), this.updateTime(e);
			let a = this.currentTime, o = t >= 0, s = n === null, c = this.state === "finished" && s, l = this.state === "running" && s, u = As(this), d = this.numPending, f = 0, p = !1;
			for (let e = 0; e < i.length; e++) {
				let t = i[e];
				if (t.isDone || t.isStopped || !t.isReady) continue;
				let { options: n } = t, r = n.delay || 0, s = t.totalDuration, m = ks(this, t, a, u) - (o ? r : -r), h = o ? m < 0 : m > s, g = c ? s : Math.max(m, 0);
				if (p || (p = !0, this.currentTime = g), t.native || !c && !this.isCancelling && t.isAccelerated()) {
					d++, f++;
					continue;
				}
				if (h && !c && t.value.get?.() === n.keyframes[0] && !t.plan.transition.onUpdate && !t.value.passiveEffect) {
					d++;
					continue;
				}
				t.generator || _o(t);
				let _ = yo(t, g, h), { value: v } = _, y = !h && (o ? t.calculatedDuration < 1e400 ? g >= s : _.done : g <= 0), b = c || l && y;
				b && n.type !== vi && (v = bs(t)), t.update(v), b ? ys(t) : d++;
			}
			this.numOut && (this.tracks = i.filter((e) => !e.isStopped), this.numOut = 0), this.isOffloaded = d > 0 && d === f, !d && (l || c) && this.finish();
		}
		finish() {
			zs(this, "finished"), Ms(this);
		}
		stopAnimation() {
			for (let e of this.tracks) e.isStopped || Bs(this, e);
			this.isStopped = !0, Ls(this), this.state !== "idle" && (zs(this), Cs(this, "onStop")), Rs(this);
		}
	}, Js = ({ name: e, plan: t, options: { delay: n, times: r, keyframes: i } }, [a, o]) => e !== "transform" && e !== "opacity" || a.pseudoElement || o || r ? "" : [
		a.duration,
		a.easing,
		a.iterations,
		a.direction,
		n,
		i.length,
		t.base.allowFlatten
	] + "", Ys = /* @__PURE__ */ new WeakMap(), Xs = (e, t) => e.sampleTime(e.at(t), !1, !0), Zs = (e, t) => {
		let n = e.value.owner.current;
		n && Nr(n, e.name, t);
	};
})), $s, ec = o((() => {
	$s = {};
}));
// node_modules/motion-dom/dist/es/utils/supports/memo.mjs
function tc(e, t) {
	let n = /* @__PURE__ */ Pn(e);
	return () => $s[t] ?? n();
}
var nc = o((() => {
	L(), ec();
}));
// node_modules/motion-dom/dist/es/render/dom/parse-transform.mjs
function rc(e) {
	return +!!e.includes("scale");
}
function ic(e, t) {
	if (!e || e === "none") return rc(t);
	let n = e.match(/^matrix(3d)?\(([-\d.e\s,]+)\)$/u);
	if (!n) return rc(t);
	let r = (n[1] ? pc : cc)[t], i = n[2].split(",").map((e) => parseFloat(e));
	return typeof r == "function" ? r(i) : i[r];
}
function ac(e) {
	mc = !0;
	try {
		e();
	} finally {
		mc = !1, hc = gc = void 0;
	}
}
var oc, sc, cc, lc, uc, dc, fc, pc, mc, hc, gc, _c, vc = o((() => {
	oc = (e) => e * 180 / Math.PI, sc = (e) => {
		let t = oc(Math.atan2(e[1], e[0]));
		return lc(t);
	}, cc = {
		x: 4,
		y: 5,
		translateX: 4,
		translateY: 5,
		scaleX: 0,
		scaleY: 3,
		scaleZ: () => 1,
		scale: (e) => (Math.abs(e[0]) + Math.abs(e[3])) / 2,
		rotate: sc,
		rotateZ: sc,
		skewX: (e) => oc(Math.atan(e[1])),
		skewY: (e) => oc(Math.atan(e[2])),
		skew: (e) => (Math.abs(e[1]) + Math.abs(e[2])) / 2
	}, lc = (e) => (e %= 360, e < 0 && (e += 360), e), uc = sc, dc = (e) => Math.hypot(e[0], e[1]), fc = (e) => Math.hypot(e[4], e[5]), pc = {
		x: 12,
		y: 13,
		z: 14,
		translateX: 12,
		translateY: 13,
		translateZ: 14,
		scaleX: dc,
		scaleY: fc,
		scaleZ: (e) => Math.hypot(e[8], e[9], e[10]),
		scale: (e) => (dc(e) + fc(e)) / 2,
		rotateX: (e) => lc(oc(Math.atan2(e[6], e[5]))),
		rotateY: (e) => lc(oc(Math.atan2(-e[2], e[0]))),
		rotateZ: uc,
		rotate: uc,
		skewX: (e) => oc(Math.atan(e[4])),
		skewY: (e) => oc(Math.atan(e[1])),
		skew: (e) => (Math.abs(e[1]) + Math.abs(e[4])) / 2
	}, mc = !1, _c = (e, t) => (mc && e === hc || (hc = e, gc = getComputedStyle(e).transform || "none"), ic(gc, t));
}));
// node_modules/motion-dom/dist/es/value/types/complex/filter.mjs
function yc(e) {
	let [t, n] = e.slice(0, -1).split("(");
	if (t === "drop-shadow") return e;
	let [r] = n.match(Ki) || [];
	if (!r) return e;
	let i = n.replace(r, ""), a = +!!bc.has(t);
	return r !== n && (a *= 100), t + "(" + a + i + ")";
}
var bc, xc, Sc, Cc = o((() => {
	Na(), qi(), bc = /* @__PURE__ */ new Set([
		"brightness",
		"contrast",
		"saturate",
		"opacity"
	]), xc = /\b([a-z-]*)\(.*?\)/gu, Sc = /* @__PURE__ */ Object.assign({}, Ma, { getAnimatableNone: (e) => {
		let t = e.match(xc);
		return t ? t.map(yc).join(" ") : e;
	} });
})), wc, Tc = o((() => {
	Na(), wc = /* @__PURE__ */ Object.assign({}, Ma, { getAnimatableNone: (e) => {
		let t = Ma.parse(e);
		return Ma.createTransformer(e)(t.map((e) => typeof e == "number" ? 0 : typeof e == "object" ? {
			...e,
			alpha: 1
		} : e));
	} });
}));
// node_modules/motion-dom/dist/es/value/types/utils/animatable-none.mjs
function Ec(e, t) {
	return e === Dc && t === Oc || (kc = (e === "filter" || e === "WebkitFilter" ? Sc : e === "mask" || e === "WebkitMask" ? wc : Ma).getAnimatableNone(t), Dc = e, Oc = t), kc;
}
var Dc, Oc, kc, Ac = o((() => {
	Na(), Cc(), Tc();
}));
// node_modules/motion-dom/dist/es/animation/keyframes/utils/fill-wildcards.mjs
function jc(e) {
	for (let t = 1; t < e.length; t++) e[t] ?? (e[t] = e[t - 1]);
}
var Mc, Nc, Pc = o((() => {
	Mc = [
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
	], Nc = /* @__PURE__ */ new Set([...Mc, "pathRotation"]);
}));
// node_modules/motion-dom/dist/es/animation/keyframes/utils/unit-conversion.mjs
function Fc(e) {
	let t = [];
	return zc.forEach((n) => {
		let r = e.getValue(n);
		if (r !== void 0) {
			let e = r.get(), i = rc(n);
			if (e === i) return;
			t.push([n, e]), r.set(i);
		}
	}), t;
}
function Ic(e, t, n, r, i, a) {
	let o = parseFloat(e);
	if (!isNaN(o)) return o;
	let { min: s, max: c } = t()[n], l = c - s;
	return a === "border-box" ? l : l - parseFloat(r) - parseFloat(i);
}
var Lc, Rc, zc, Bc, Vc, Hc, Uc, Wc = o((() => {
	vc(), Pc(), Gi(), da(), Lc = (e) => e === Hi || e === H, Rc = /* @__PURE__ */ new Set([
		"x",
		"y",
		"z"
	]), zc = /* @__PURE__ */ Mc.filter((e) => !Rc.has(e)), Bc = /* @__PURE__ */ new Set(["bottom", "right"]), Vc = ({ transform: e }) => ic(e, "x"), Hc = ({ transform: e }) => ic(e, "y"), Uc = {
		width: ({ width: e, paddingLeft: t = "0", paddingRight: n = "0", boxSizing: r }, i) => Ic(e, i, "x", t, n, r),
		height: ({ height: e, paddingTop: t = "0", paddingBottom: n = "0", boxSizing: r }, i) => Ic(e, i, "y", t, n, r),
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
		x: Vc,
		y: Hc,
		translateX: Vc,
		translateY: Hc
	};
}));
// node_modules/motion-dom/dist/es/animation/keyframes/KeyframesResolver.mjs
function Gc() {
	if (Zc) {
		let e = [], t = /* @__PURE__ */ new Set(), n = /* @__PURE__ */ new Set();
		Yc.forEach((r) => {
			r.needsMeasurement && (e.push(r), t.add(r.element), Bc.has(r.name) && n.add(r.element));
		});
		let r = /* @__PURE__ */ new Map();
		n.forEach((e) => {
			let t = Fc(e);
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
	Zc = !1, Xc = !1, Yc.forEach((e) => e.complete(Qc)), Yc.clear();
}
function Kc() {
	ac(() => Yc.forEach((e) => {
		e.readKeyframes(), e.needsMeasurement && (Zc = !0);
	}));
}
function qc(e, t, n) {
	if (typeof e == "string") {
		if (On(e) || Mn(e)) return parseFloat(e);
		if (!Ma.test(e) && Ma.test(n)) return Ec(t, n);
	}
	return e ?? void 0;
}
function Jc(e, t, n, r) {
	e.setCurrent(t), r && n?.latestValues && (n.latestValues[r] = t);
}
var Yc, Xc, Zc, Qc, $c, el = o((() => {
	L(), vc(), Na(), Ac(), Wc(), ki(), Yc = /* @__PURE__ */ new Set(), Xc = !1, Zc = !1, Qc = !1, $c = class {
		constructor(e, t, n, r, i, a = !1) {
			this.state = "pending", this.needsMeasurement = !1, this.unresolvedKeyframes = [...e], this.onComplete = t, this.name = n, this.motionValue = r, this.element = i, this.isAsync = a;
		}
		scheduleResolve() {
			this.state = "scheduled", this.isAsync ? (Yc.add(this), Xc || (Xc = !0, z.read(Kc), z.resolveKeyframes(Gc))) : (this.readKeyframes(), this.complete());
		}
		readKeyframes() {
			let { unresolvedKeyframes: e, name: t, element: n, motionValue: r } = this;
			if (e[0] === null) {
				let i = r?.get(), a = e[e.length - 1];
				if (i !== void 0) e[0] = i;
				else if (n && t) {
					let r = qc(n.readValue(t, a), t, a);
					r !== void 0 && (e[0] = r);
				}
				if (e[0] === void 0 && (e[0] = a), r && i === void 0) {
					let i = e[0];
					e.some((e) => e !== null && e !== i) ? Jc(r, i, n, t) : r.set(i);
				}
			}
			jc(e);
		}
		measureInitialState() {}
		measureEndState() {}
		complete(e = !1) {
			this.state = "complete", this.onComplete(this.unresolvedKeyframes, this.finalKeyframe, e), Yc.delete(this);
		}
		cancel() {
			this.state === "scheduled" && (Yc.delete(this), this.state = "pending");
		}
		resume() {
			this.state === "pending" && this.scheduleResolve();
		}
	};
})), tl, nl = o((() => {
	tl = (e, t) => t && typeof e == "number" ? t.transform(e) : e;
})), rl, il = o((() => {
	rl = {
		test: (e) => typeof e == "number",
		parse: parseFloat,
		transform: Math.round
	};
})), al, ol = o((() => {
	Gi(), da(), al = {
		rotate: oa,
		pathRotation: oa,
		rotateX: oa,
		rotateY: oa,
		rotateZ: oa,
		scale: Wi,
		scaleX: Wi,
		scaleY: Wi,
		scaleZ: Wi,
		skew: oa,
		skewX: oa,
		skewY: oa,
		distance: H,
		translateX: H,
		translateY: H,
		translateZ: H,
		x: H,
		y: H,
		z: H,
		perspective: H,
		transformPerspective: H,
		opacity: Ui,
		originX: ua,
		originY: ua,
		originZ: H
	};
})), sl, cl = o((() => {
	il(), Gi(), da(), ol(), sl = /* @__PURE__ */ Object.assign({
		borderWidth: H,
		borderTopWidth: H,
		borderRightWidth: H,
		borderBottomWidth: H,
		borderLeftWidth: H,
		borderRadius: H,
		borderTopLeftRadius: H,
		borderTopRightRadius: H,
		borderBottomRightRadius: H,
		borderBottomLeftRadius: H,
		width: H,
		maxWidth: H,
		height: H,
		maxHeight: H,
		top: H,
		right: H,
		bottom: H,
		left: H,
		inset: H,
		insetBlock: H,
		insetBlockStart: H,
		insetBlockEnd: H,
		insetInline: H,
		insetInlineStart: H,
		insetInlineEnd: H,
		padding: H,
		paddingTop: H,
		paddingRight: H,
		paddingBottom: H,
		paddingLeft: H,
		paddingBlock: H,
		paddingBlockStart: H,
		paddingBlockEnd: H,
		paddingInline: H,
		paddingInlineStart: H,
		paddingInlineEnd: H,
		margin: H,
		marginTop: H,
		marginRight: H,
		marginBottom: H,
		marginLeft: H,
		marginBlock: H,
		marginBlockStart: H,
		marginBlockEnd: H,
		marginInline: H,
		marginInlineStart: H,
		marginInlineEnd: H,
		fontSize: H,
		backgroundPositionX: H,
		backgroundPositionY: H
	}, al, {
		zIndex: rl,
		fillOpacity: Ui,
		strokeOpacity: Ui,
		numOctaves: rl
	});
}));
// node_modules/motion-dom/dist/es/render/html/utils/build-transform.mjs
function ll(e, t, n, r = Mc) {
	let i = "";
	for (let a = 0; a < r.length; a++) {
		let o = r[a], s = e[o];
		if (s === void 0) continue;
		let c = n && (t[o] = tl(s, sl[o]));
		pl(o, s) || (i += (i && " ") + fl(o, s, c || void 0));
	}
	let a = e.pathRotation;
	return a && (i += (i && " ") + fl("rotate", a)), n ? n(t, i) : i || "none";
}
var ul, dl, fl, pl, ml = o((() => {
	nl(), cl(), ol(), Pc(), ul = {
		x: "translateX",
		y: "translateY",
		z: "translateZ",
		transformPerspective: "perspective"
	}, dl = {}, fl = (e, t, n = tl(t, al[e])) => (dl[e] || (dl[e] = (ul[e] || e) + "(")) + n + ")", pl = (e, t) => (typeof t == "number" ? t : parseFloat(t)) === +!!e.startsWith("scale");
})), hl, gl = o((() => {
	hl = ([e, t, n, r]) => `cubic-bezier(${e}, ${t}, ${n}, ${r})`;
})), _l, vl = o((() => {
	gl(), _l = {
		linear: "linear",
		ease: "ease",
		easeIn: "ease-in",
		easeOut: "ease-out",
		easeInOut: "ease-in-out",
		circIn: /*@__PURE__*/ hl([
			0,
			.65,
			.55,
			1
		]),
		circOut: /*@__PURE__*/ hl([
			.55,
			0,
			1,
			.45
		]),
		backIn: /*@__PURE__*/ hl([
			.31,
			.01,
			.66,
			-.59
		]),
		backOut: /*@__PURE__*/ hl([
			.33,
			1.53,
			.69,
			.99
		])
	};
})), yl, bl = o((() => {
	yl = /* @__PURE__ */ new Set([
		"opacity",
		"clipPath",
		"filter",
		"transform"
	]);
})), xl, Sl, Cl = o((() => {
	xl = /^(?:oklch|oklab|lab|lch|color|color-mix|light-dark)\(/, Sl = (e) => e.some((e) => typeof e == "string" && xl.test(e));
})), wl, Tl = o((() => {
	wl = ({ mixer: e, keyframes: t }) => e && typeof t[0] != "number" && t.some((n, r) => r && e(t[r - 1], n));
}));
// node_modules/motion-dom/dist/es/animation/waapi/supports/waapi.mjs
function El(e, t) {
	let { onUpdate: n, transformTemplate: r } = e.motionValue.owner.getProps();
	return !n && !e.hasOnUpdate && (!t || !r) && e.type !== "inertia" && !wl(e);
}
function Dl(e) {
	let { motionValue: t, name: n, repeatDelay: r, repeatType: i, damping: a, keyframes: o } = e, s = !!(n && yl.has(n));
	if (!s && !(n && Ol.has(n))) return !1;
	let c = t?.owner?.current;
	return !(c instanceof HTMLElement) && !(c instanceof SVGElement) ? !1 : kl() && (s || Sl(o)) && !r && i !== "mirror" && a !== 0 && El(e, n === "transform");
}
var Ol, kl, Al = o((() => {
	L(), bl(), Cl(), Tl(), Ol = /* @__PURE__ */ new Set([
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
	]), kl = () => !En.useManualTiming && Object.hasOwnProperty.call(Element.prototype, "animate");
})), jl, Ml = o((() => {
	nc(), jl = /*@__PURE__*/ tc(() => {
		try {
			document.createElement("div").animate({ opacity: 0 }, { easing: "linear(0, 1)" });
		} catch {
			return !1;
		}
		return !0;
	}, "linearEasing");
}));
// node_modules/motion-dom/dist/es/animation/waapi/transforms/TransformAnimation.mjs
function Nl(e) {
	let t = ql(e);
	return (Ql(t, "transform") || "none") === "none" && !Ql(t, "pathRotation") && !t.projection?.isProjecting() && El(e, !0);
}
function Pl(e, t) {
	let { startTime: n, calculatedDuration: r, resolvedDuration: i, totalDuration: a, options: o } = e, { speed: s } = e, { keyframes: c, repeat: l, repeatType: u, repeatDelay: d, type: f, delay: p } = o, m = Cn(2, Rl, Math.ceil(r / 10)), { ease: h, times: g } = o, _ = g || so(c), v;
	if (!(i < 1e400) || !s || u === "mirror" || t && l || _.length !== c.length || _[0] || _[_.length - 1] !== 1 || _.some((e, t) => t && e <= _[t - 1])) return;
	if (f === uo) h ?? (h = "easeInOut"), v = _.slice(1).map((e, t) => Gl(vr(h) ? h[t] || "linear" : h, m));
	else {
		let t = parseFloat(c[0]), n = parseFloat(c[1]) - t;
		if (!(Math.abs(n) > 0)) return;
		_ = [0, 1], v = [zr((i) => (parseFloat(e.sampleTime(p + i * r, !0)) - t) / n, m + 1, 1)];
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
function Fl(e) {
	let t = ql(e.options), n = Jl(t.current) || Il(t);
	return n.tracks.add(e), n;
}
function Il(e) {
	let t = e.current, n = /* @__PURE__ */ new Set(), r = {}, i = [], a = [], o = /* @__PURE__ */ new Set(), s = /* @__PURE__ */ new Map(), c, l = () => de(!0), u = (e) => {
		clearTimeout(c), e === void 0 || (c = setTimeout(l, e));
	}, d, f, p, m = 0, h = 0, g = !1, _ = !1, v, y = !1, b = !1, x = !1, S = !1, C = !1, w = -1e400, T = (e) => {
		for (let t of n) if (t.name === e) return !0;
	}, ee = () => {
		let n = {}, r;
		for (let t of Mc) {
			let i = Ql(e, t);
			i !== void 0 && (r = n[t] = i);
		}
		o.forEach((n) => {
			let r = Ql(e, n);
			r !== void 0 && Nr(t, n, r);
		}), r !== void 0 && Nr(t, "transform", ll(n, {}));
	}, E = (e = !0) => {
		e && ee(), clearTimeout(c), v?.(), d = void 0, f && (f.onfinish = f.oncancel = null, f.cancel(), f = p = void 0, O.isScrolling = !1, Fo(O, !1));
	}, te = (t) => {
		let s = {};
		r = {}, a = [];
		for (let e of n) {
			let { name: n } = e;
			s[n] = e, Nc.has(n) || (a.push(n), o.add(n), Xl(e) && (r[n] = e.sampleAt(t)));
		}
		return i = Mc.filter((n) => {
			let i = s[n];
			if (i && !Xl(i)) return !0;
			let a = r[n] = i ? i.sampleAt(t) : Ql(e, n);
			return a !== void 0 && !pl(n, a);
		}), s;
	}, ne = () => {
		let e = i.length ? { transform: [] } : {};
		for (let t of a) e[t] = [];
		return e;
	}, re = (e, n) => {
		let r = Fr(t, e, n);
		return r.oncancel = () => f === r && fe(), f || Fo(O, !0), f = r;
	}, ie = (e, t) => {
		let n = {}, o, s = !1, c = [], l = i.concat(a), u = {};
		for (let r of l) {
			let i = e[r];
			if (!i || Xl(i)) continue;
			let a = Pl(i, t);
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
		if (c.sort(Kl), g.every((e) => e[5].length === c.length)) {
			let e = [], t = ne(), i = !0;
			for (let a = 0; a < c.length; a++) {
				let o = {}, s;
				for (let e of l) {
					let c = n[e], l = c ? c[6][a] : r[e];
					c && l !== c[6][a + 1] && (s && s !== c[7][a] && (i = !1), s = c[7][a]), t[e] ? t[e].push(l) : o[e] = l;
				}
				t.transform?.push($l(o)), a < c.length - 1 && e.push(s || "linear");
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
		let w = Math.max(32 * h / f, 2 * C / Rl), T = [], ee = [], E = ne(), te = (t, i, a) => {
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
				E[s] ? E[s].push(l) : o[s] = l;
			}
			E.transform?.push($l(o)), T.push(t);
		};
		for (let e = 0; e < c.length; e++) {
			if (te(c[e], e)) return;
			if (e < S.length) {
				let t = S[e];
				if (t === void 0) {
					for (let t = c[e] + w; t < c[e + 1] - w / 2; t += w) if (ee.push("linear"), te(t, e, !0)) return;
				}
				ee.push(t || "linear");
			}
		}
		return y = s, [
			d,
			f,
			p,
			m,
			h,
			T,
			E,
			ee
		];
	}, ae = (e, t) => {
		let n = [
			t,
			i + "",
			a + ""
		];
		for (let t of i.concat(a)) {
			let i = e[t];
			if (i && !Xl(i)) {
				let { delay: e, velocity: t, times: r, keyframes: a } = i.options;
				n.push(i.plan, i.startTime, i.speed, e, t, r + "", a.length, ...a);
			} else n.push(r[t]);
		}
		let o;
		if (nu && ru(nu[0], n)) [, o, y] = nu;
		else {
			if (o = ie(e), !o) return o;
			nu || z.postRender(() => nu = void 0), nu = [
				n,
				o,
				y
			];
		}
		let s = [...o];
		return s[6] = { ...o[6] }, s;
	}, oe = (e, t) => {
		let o = 1e400, s = [], c = [];
		for (let e of n) {
			if (e.speed < 0) return;
			Xl(e) || (c.push(e), o = Math.min(o, Zl(e)));
		}
		if (!(o < 1e400)) return;
		let l = o - t, u = Math.max(Vl, l / Rl);
		for (let e = t; e < o; e += u) s.push(e);
		s.push(o);
		for (let e of c) {
			let { startTime: n, speed: r, resolvedDuration: i, options: a } = e, { delay: c, repeat: l, repeatType: u } = a;
			if (!l || u !== "loop") continue;
			let d = n + c / r, f = i / r;
			for (let e = d + f * Math.ceil((t - d) / f); e < o; e += f) e > t && s.push(e, e + .01);
		}
		s.sort(Kl);
		let d = (t, n) => {
			let i = e[t];
			return i && !Xl(i) ? i.sampleAt(n) : r[t];
		}, f = ne();
		for (let e of s) {
			let t = {};
			for (let n of i) t[n] = d(n, e);
			f.transform?.push($l(t));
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
	}, se = (e) => {
		x = !1, s.clear();
		for (let t of n) s.set(t, [
			t.at(e),
			t.speed,
			Xl(t)
		]);
		let t = te(e);
		y = !1;
		let r = ae(t, e);
		if (r === void 0 && (r = oe(t, e)), E(!1), r === null) return ee(), !0;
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
				let c = Math.floor((i - iu) / iu) * iu - e;
				if (c > 0) return n.forEach((e) => e.sync()), u(d = c), !0;
			}
		}
		let b = null, S = !1;
		for (let e in g) {
			let t = g[e];
			t.some((e) => e !== t[0]) ? (b || (b = {}))[e] = t : S = !0;
		}
		S && ee(), b && p.length > 2 && (b.offset = p, _?.some((e) => e !== "linear") && (b.easing = _)), m = i - e, h = a * o + v;
		let C = re(b, {
			duration: a,
			iterations: o,
			direction: c,
			endDelay: v,
			easing: p.length > 2 ? "linear" : _?.[0] || "linear",
			fill: "both"
		});
		return f !== 1 && (C.playbackRate = f), C.startTime = R.now() + m, o < 1e400 && (C.onfinish = l), !0;
	}, ce = (e) => {
		s.clear();
		let t = ie(te(R.now()), !0);
		if (E(!1), !t) return t === null ? ee() : fe(!0);
		let n = t[6];
		n.offset = t[5], n.easing = t[7];
		let r = re(n, {
			duration: 1e3,
			fill: "both"
		});
		r.timeline = e.timeline, e.onAttach ? e.onAttach(r) : r.play(), p = r, O.isScrolling = !0, ms(O);
	}, D = () => !n.size && (S = !0, ms(O), Jl(t) === O && Ao.delete(t), O.isJS || E(), !0), le = () => {
		let t = R.now();
		if (O.isJS || (O.isFinishing = !0, n.forEach((n) => {
			if (n.state !== "running" || n.scrollTimeline) return;
			let { speed: i } = n;
			(i > 0 ? Zl(n) <= t + 1 : i < 0 && n.at(t) <= 1) && (n.complete(), r[n.name] = Ql(e, n.name), s.has(n) || (g = !0));
		}), O.isFinishing = !1), _ = !1, S || (n.forEach((e) => Yl(e) && n.delete(e)), D())) return;
		let i = !1;
		for (let e of n) {
			let { scrollTimeline: t } = e;
			if (!e.canAccelerate || i !== !1 && t !== i) return fe(!0);
			i = t;
		}
		if (!i && fs(O)) return fe(!0);
		O.isJS && (O.isJS = !1, g = !0);
		let a = g, o = C, c = b && f;
		if (g = C = b = !1, i) return ce(i);
		if (x || (x = !!c), !c && (a || x || !Ll.retime?.(n, s, f, d, m, h, u, t, o))) {
			if (o) {
				if (t - w < Hl) return fe();
				w = t;
			}
			if (!se(t)) return fe(!0);
		} else if (d !== void 0 && !o) return;
		ue(t), n.forEach((e) => Xl(e) && e.sync());
	}, ue = (e) => {
		if (v?.(), !f || !y) return;
		let t = 1e400, r = 0;
		for (let i of n) {
			if (Xl(i) || i.speed <= 0) continue;
			let n = Zl(i);
			n > e + 1 && (t = Math.min(t, n)), r = Math.max(r, n);
		}
		t < r - 1 && (v = Bl(t, e, () => {
			let e = _;
			de(!1), b = !e;
		}));
	}, de = (e, t) => {
		S || (b = !1, g || (g = e), C || (C = !!t), _ || (_ = !0, Er.isProcessing ? z.render(le, !1, !0) : au(le)));
	}, fe = (e) => {
		if (!(O.isJS || S)) return n.forEach((t) => {
			t.isAccelerated() && t.sync(), e || (t.canAccelerate = !1);
		}), O.isJS = !0, s.clear(), E(), n.forEach((e) => Yl(e) || e.parent.js?.start()), n.forEach((e) => e.scrollTimeline && e.observe()), !0;
	}, O = {
		tracks: n,
		isJS: !1,
		isFinishing: !1,
		schedule: de,
		demote: fe,
		scrollTime(e) {
			let t = !O.isJS && p?.effect?.getComputedTiming().progress;
			return typeof t == "number" ? t * e.iterationDuration * 1e3 : void 0;
		},
		release(e) {
			Yl(e) && n.delete(e), D() || de(!0);
		},
		check() {
			if (!O.isJS) {
				for (let t in r) if (Ql(e, t) !== r[t] && !T(t)) return de(!0, !0);
			}
		}
	};
	return Ao.set(t, O), O;
}
var Ll, Rl, zl, Bl, Vl, Hl, Ul, Wl, Gl, Kl, ql, Jl, Yl, Xl, Zl, Ql, $l, eu, tu, nu, ru, K, iu, au, ou = o((() => {
	L(), ki(), Dr(), Ar(), ml(), Pc(), po(), Lr(), gl(), vl(), Al(), Ir(), bl(), Br(), Ml(), _s(), Mo(), Ll = {}, Rl = 50, zl = /* @__PURE__ */ new Map(), Bl = (e, t, n) => {
		e = Math.ceil(e);
		let r = zl.get(e);
		if (!r) {
			let n = r = /* @__PURE__ */ new Set();
			zl.set(e, r), setTimeout(() => {
				zl.delete(e), n.forEach((e) => e());
			}, e - t);
		}
		return r.add(n), () => r.delete(n);
	}, Vl = 16, Hl = 100, Ul = /* @__PURE__ */ new WeakMap(), Wl = (e, t) => {
		let n = Ul.get(e);
		return n?.[0] !== t && Ul.set(e, n = [t, zr(e, t + 1, 1)]), n[1];
	}, Gl = (e, t) => {
		if (br(e)) return hl(e);
		let n = typeof e == "string" && _l[e];
		return n && n[0] !== "c" ? n : Wl(wr(e), t);
	}, Kl = (e, t) => e - t, ql = (e) => e.motionValue.owner, Jl = (e) => Ao.get(e), Yl = ({ state: e }) => e === "idle" || e === "finished", Xl = (e) => !e.scrollTimeline && (e.parent.holdTime !== null || !e.speed), Zl = (e) => e.startTime + ((e.options.delay || 0) + e.totalDuration) / e.speed, Ql = (e, t) => {
		let n = e.getValue(t);
		return n ? n.get() : e.latestValues?.[t];
	}, $l = (e) => {
		let t = "";
		for (let n in e) t += fl(n, e[n]) + " ";
		return t || "none";
	}, eu = {
		canAccelerate: Nl,
		join: Fl
	}, tu = (e, t, n) => (e !== "pathRotation" && Nc.has(e) || n && e !== "transform" && yl.has(e)) && t.owner?.current instanceof HTMLElement && kl() && jl() ? eu : void 0, ru = (e, t) => e.length === t.length && e.every((e, n) => e === t[n]), iu = 100, au = (e) => {
		K || queueMicrotask(() => {
			let e = K;
			K = void 0, e.forEach((e) => e());
		}), (K || (K = [])).push(e);
	};
}));
// node_modules/motion-dom/dist/es/animation/waapi/easing/map-easing.mjs
function su(e, t) {
	if (e) return typeof e == "function" ? jl() ? zr(e, t) : "ease-out" : br(e) ? hl(e) : Array.isArray(e) ? e.map((e) => su(e, t) || _l.easeOut) : _l[e];
}
var cu = o((() => {
	L(), Ml(), Br(), gl(), vl();
}));
// node_modules/motion-dom/dist/es/animation/generators/utils/is-generator.mjs
function lu(e) {
	return typeof e == "function" && "applyToOptions" in e;
}
// node_modules/motion-dom/dist/es/animation/utils/calc-child-stagger.mjs
function uu(e, t, n, r = 0, i = 1, a) {
	let o = typeof n == "function";
	if (!o && !r) return 0;
	let s = (a || du(e)).indexOf(t), c = e.size;
	return o ? n(s, c) : i === 1 ? s * r : (c - 1 - s) * r;
}
var du, fu = o((() => {
	du = (e) => Array.from(e).sort((e, t) => e.sortNodePosition(t));
}));
// node_modules/motion-dom/dist/es/value/index.mjs
function pu(e, t) {
	return new _u(e, t);
}
var mu, hu, gu, _u, vu = o((() => {
	L(), Ar(), ki(), mu = 30, hu = (e) => !isNaN(parseFloat(e)), gu = { current: void 0 }, _u = class {
		constructor(e, t = {}) {
			this.canTrackVelocity = null, this.hasAnimated = !1, this.setCurrent(e), this.owner = t.owner;
		}
		setCurrent(e) {
			this.current = e, this.updatedAt = R.now(), this.canTrackVelocity === null && e !== void 0 && (this.canTrackVelocity = hu(this.current));
		}
		setPrevFrameValue(e = this.current) {
			this.prevFrameValue = e, this.prevUpdatedAt = this.updatedAt;
		}
		onChange(e) {
			return this.on("change", e);
		}
		on(e, t) {
			var n;
			return e === "change" ? (this.addChangeSubscriber(t), () => this.removeChangeSubscriber(t)) : ((n = this.events || (this.events = {}))[e] || (n[e] = new Vn())).add(t);
		}
		addChangeSubscriber(e) {
			var t;
			if (!this.events?.change && !this.changeSubscriber) this.changeSubscriber = e;
			else {
				let n = (t = this.events || (this.events = {})).change || (t.change = new Vn());
				this.changeSubscriber && (n.add(this.changeSubscriber), this.changeSubscriber = void 0), n.add(e);
			}
		}
		removeChangeSubscriber(e) {
			this.changeSubscriber === e ? this.changeSubscriber = void 0 : this.events?.change?.remove(e), this.stopIfUnobserved();
		}
		stopIfUnobserved() {
			z.read(() => {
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
			t && (this.updatedAt = R.now(), this.stop()), this.updateAndNotify(e), this.prev = e, this.prevUpdatedAt = this.prevFrameValue = void 0, this.stopPassiveEffect?.();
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
			let t = R.now(), n = this.prev = this.current;
			if (this.updatedAt !== t && (this.prevFrameValue = n, this.prevUpdatedAt = this.updatedAt), this.current = e, this.updatedAt = t, this.canTrackVelocity === null && e !== void 0 && (this.canTrackVelocity = hu(e)), e !== n && (this.dirty(), this.dependents)) for (let e of this.dependents) e.dirty();
		}
		get() {
			gu.current?.push(this);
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
			let e = R.now();
			if (!this.canTrackVelocity || this.prevFrameValue === void 0 || e - this.updatedAt > mu) return 0;
			let t = Math.min(this.updatedAt - this.prevUpdatedAt, mu), { current: n, prevFrameValue: r } = this;
			return Kn(typeof n == "number" && typeof r == "number" ? n - r : parseFloat(n) - parseFloat(r), t);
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
})), yu, bu = o((() => {
	Na(), yu = (e, t) => t !== "zIndex" && !!(typeof e == "number" || Array.isArray(e) || typeof e == "string" && (Ma.test(e) || e === "0") && !e.startsWith("url("));
}));
// node_modules/motion-dom/dist/es/animation/utils/can-animate.mjs
function xu(e) {
	let t = e[0];
	if (e.length === 1) return !0;
	for (let n = 0; n < e.length; n++) if (e[n] !== t) return !0;
}
function Su(e, t, n, r) {
	let i = e[0];
	if (i === null) return !1;
	if (t === "display" || t === "visibility") return !0;
	let a = e[e.length - 1], o = yu(i, t), s = yu(a, t);
	return !o || !s ? !1 : xu(e) || (n === "spring" || lu(n)) && r;
}
var Cu = o((() => {
	bu();
})), wu, Tu, Eu, Du, Ou, ku = o((() => {
	Pc(), wu = {
		type: "spring",
		stiffness: 500,
		damping: 25,
		restSpeed: 10
	}, Tu = (e) => ({
		type: "spring",
		stiffness: 550,
		damping: e === 0 ? 2 * Math.sqrt(550) : 30,
		restSpeed: 10
	}), Eu = {
		type: "keyframes",
		duration: .8
	}, Du = {
		type: "keyframes",
		ease: [
			.25,
			.1,
			.35,
			1
		],
		duration: .3
	}, Ou = (e, { keyframes: t }) => t.length > 2 ? Eu : Nc.has(e) ? e.startsWith("scale") ? Tu(t[1]) : wu : Du;
}));
// node_modules/motion-dom/dist/es/animation/utils/resolve-transition.mjs
function Au(e, t) {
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
function ju(e, t) {
	let n = e?.[t] ?? e?.default ?? e;
	return n === e ? n : Au(n, e);
}
var Mu = o((() => {}));
// node_modules/motion-dom/dist/es/animation/utils/is-transition-defined.mjs
function Nu(e) {
	for (let t in e) if (!Pu.has(t)) return !0;
	return !1;
}
var Pu, Fu = o((() => {
	Pu = /* @__PURE__ */ new Set([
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
function Iu(e) {
	e.duration = 0, e.type = "keyframes";
}
// node_modules/motion-dom/dist/es/animation/utils/resolved-options.mjs
function Lu(e) {
	e.autoplay ?? (e.autoplay = !0), e.delay ?? (e.delay = 0), e.type ?? (e.type = "keyframes"), e.repeat ?? (e.repeat = 0), e.repeatDelay ?? (e.repeatDelay = 0), e.repeatType ?? (e.repeatType = "loop");
}
var Ru = o((() => {}));
// node_modules/motion-dom/dist/es/animation/animate/multi-value.mjs
function zu(e, t) {
	if (e === t) return !0;
	let n = 0;
	for (let r in e) {
		if (r !== "delay" && r !== "times" && !qu(e[r], t[r])) return !1;
		n++;
	}
	for (let e in t) n--;
	return n === 0;
}
function Bu(e, t, n, r) {
	let i = {
		ease: "easeOut",
		...t,
		name: e,
		element: r,
		hasOnUpdate: !!t.onUpdate
	};
	i.onUpdate = i.onComplete = i.velocity = void 0, Nu(t) || Object.assign(i, Ou(e, { keyframes: n })), i.duration && (i.duration = Un(i.duration)), i.repeatDelay && (i.repeatDelay = Un(i.repeatDelay));
	let a = i.type === !1 || i.duration === 0 && !i.repeatDelay, o = !!(En.instantAnimations || En.skipAnimations || r?.shouldSkipAnimations || t.skipAnimations);
	return (a || o) && Iu(i), i.allowFlatten = !t.type && !t.ease, Lu(i), {
		transition: t,
		base: i,
		isInstant: a,
		isSkipped: o,
		isLong: n.length > 2,
		target: n[1]
	};
}
function Vu(e) {
	if (!("ease" in e)) {
		let { ease: t } = e.base;
		e.ease = vr(t) ? t : wr(t);
	}
	return e.ease;
}
function Hu(e, t, n, r, i) {
	let a = e.plans || (e.plans = {}), o = a[t];
	return o && zu(o.transition, n) && o.isLong === r.length > 2 && (o.target === r[1] || o.target !== 0 && r[1] !== 0) && o.base.element?.shouldSkipAnimations === i?.shouldSkipAnimations || (o = a[t] = Bu(t, n, r, i)), o;
}
function Uu(e, t) {
	let { type: n, repeat: r = 0, repeatType: i, pseudoElement: a } = e, { duration: o = 300 } = e;
	if (lu(n)) jl() && ({duration: o, ease: t} = n.applyToOptions({ ...e }));
	else if (n !== uo) return !1;
	let s = su(t === "anticipate" || t === "backInOut" || t === "circInOut" ? wr(t) : t, o), c = Array.isArray(s);
	return [{
		duration: o,
		easing: c ? "linear" : s,
		fill: "both",
		iterations: r + 1,
		direction: i === "reverse" ? "alternate" : "normal",
		pseudoElement: a
	}, c ? s : void 0];
}
function Wu(e, t) {
	let n = [...e];
	if (n[0] === null) {
		let e = t.get();
		n[0] = e ?? n[n.length - 1], e === void 0 && t.set(n[0]);
	}
	return jc(n), n;
}
function Gu(e, t) {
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
		let n = Wr(e, r, gi);
		t[a] = {
			ease: n.ease,
			duration: Un(n.duration),
			type: uo,
			curve: i
		};
	}
	Object.assign(e, t[a]);
}
function Ku(e, t, n, r, i) {
	let { options: a } = e, o = (r, o) => {
		let { name: s, type: c, velocity: l, delay: u } = a, d = Su(r, s, c, l);
		if (d || ((En.instantAnimations || !u) && e.update(Rr(r, a, o)), r[0] = r[r.length - 1], Iu(a), a.repeat = 0), a.finalKeyframe = o, a.keyframes = r, i && d && Gu(a, i), d && !e.composition && Dl(a)) {
			mo(a, uo);
			let { plan: r } = e, i = a.type === uo ? r.waapi ?? (r.waapi = Uu(a, r.base.ease)) : Uu(a, r.base.ease);
			if (e.isStopped || t.isStopped) return;
			if (i) try {
				return t.pool(e, n.owner.current, i);
			} catch {}
		}
		e.init();
	}, s = r && (r.KeyframeResolver || $c);
	if (s) {
		let t = new s(a.keyframes, o, a.name, n, r);
		e.resolver = t, t.scheduleResolve();
	} else o(Wu(a.keyframes, n));
}
var qu, Ju, Yu = o((() => {
	L(), Qs(), el(), Cu(), ku(), Mu(), Fu(), Ru(), Al(), Ml(), go(), cu(), po(), _i(), Gr(), ki(), qu = (e, t) => e === t || Array.isArray(e) && Array.isArray(t) && e.length === t.length && e.every((e, n) => e === t[n]), Ju = (e, t, n, r, i = {}, a, o, s, c) => (l) => {
		let u = e || {}, d = ju(i, t) || {}, f = Array.isArray(r) ? r : [null, r], p = Hu(u, t, d, f, o), { base: m } = p, h = p.isSkipped ? 0 : -((i.elapsed || 0) - Un(d.delay || i.delay || 0));
		if (m.from !== void 0 && (f[0] = m.from), (p.isSkipped || p.isInstant && !h) && !c && n.get() !== void 0) {
			let e = Rr(f, d);
			if (e !== void 0) {
				z.update(() => {
					n.set(e), d.onUpdate?.(e), l(), d.onComplete?.();
				});
				return;
			}
		}
		let g = "velocity" in d ? d.velocity : n.getVelocity(), _ = a?.(t, n, s), v = u.animation || (u.animation = new Gs(m.driver)), y = v.options;
		m.autoplay === !1 && (y.autoplay = !1), y.startTime ?? (y.startTime = m.startTime);
		let b = c || m.isSync ? void 0 : o, x = {
			...m,
			element: b,
			ease: _ ? m.ease : Vu(p),
			keyframes: f,
			times: d.times,
			delay: h,
			velocity: g,
			motionValue: n
		}, { type: S } = x, C = _ && (S === "spring" || S === gi) && !g && (u.springs || (u.springs = {})), w = v.add(x, n, p, l);
		return w.composition = _, Ku(w, v, n, b, C), e || v.start(), w;
	};
}));
// node_modules/motion-dom/dist/es/animation/utils/css-variables-conversion.mjs
function Xu(e) {
	let t = Qu.exec(e);
	if (!t) return [,];
	let [, n, r, i] = t;
	return [`--${n ?? r}`, i];
}
function Zu(e, t, n = 1) {
	let [r, i] = Xu(e);
	if (!r) return;
	let a = window.getComputedStyle(t).getPropertyValue(r);
	if (a) {
		let e = a.trim();
		return On(e) ? parseFloat(e) : e;
	}
	return Ri(i) ? Zu(i, t, n + 1) : i;
}
var Qu, q = o((() => {
	L(), Bi(), Qu = /^var\(--(?:([\w-]+)|([\w-]+), ?([a-zA-Z\d ()%#.,-]+))\)/u;
})), $u, J = o((() => {
	Yu(), ou(), $u = (e, t, n, r, i, a) => Ju(void 0, e, t, n, r, tu, i, !1, a);
})), Y, X = o((() => {
	Pc(), Y = /* @__PURE__ */ new Set([
		"width",
		"height",
		"top",
		"left",
		"right",
		"bottom",
		...Mc
	]);
}));
// node_modules/motion-dom/dist/es/render/utils/resolve-variants.mjs
function ed(e) {
	let t = [{}, {}];
	return e?.values.forEach((e, n) => {
		t[0][n] = e.get(), t[1][n] = e.getVelocity();
	}), t;
}
function td(e, t, n, r) {
	let i = (t) => typeof t == "function" ? t(n === void 0 ? e.custom : n, ...ed(r)) : t;
	return t = i(t), typeof t == "string" && (t = e.variants && e.variants[t]), i(t);
}
// node_modules/motion-dom/dist/es/render/utils/resolve-dynamic-variants.mjs
function nd(e, t, n) {
	return td(e.getProps(), t, n, e);
}
var rd, id = o((() => {
	rd = (e, t) => t === "exit" ? e.presenceContext?.custom : void 0;
})), ad, od = o((() => {
	ad = (e) => Array.isArray(e);
}));
// node_modules/motion-dom/dist/es/render/utils/setters.mjs
function sd(e, t, n) {
	e.hasValue(t) ? e.getValue(t).set(n) : e.addValue(t, pu(n));
}
function cd(e) {
	return ad(e) ? e[e.length - 1] || 0 : e;
}
function ld(e, t) {
	let { transitionEnd: n = {}, transition: r = {}, ...i } = nd(e, t) || {};
	i = {
		...i,
		...n
	};
	for (let t in i) sd(e, t, cd(i[t]));
}
var ud = o((() => {
	vu(), id(), od();
})), dd, fd = o((() => {
	dd = (e) => !!(e && e.getVelocity);
}));
// node_modules/motion-dom/dist/es/value/will-change/is.mjs
function pd(e) {
	return !!(dd(e) && e.add);
}
var md = o((() => {
	fd();
}));
// node_modules/motion-dom/dist/es/value/will-change/add-will-change.mjs
function hd(e, t) {
	let n = e.getValue("willChange");
	if (pd(n)) return n.add(t);
	if (!n && En.WillChange) {
		let n = new En.WillChange("auto");
		e.addValue("willChange", n), n.add(t);
	}
}
var gd = o((() => {
	L(), md();
})), _d, vd = o((() => {
	_d = "data-framer-appear-id";
}));
// node_modules/motion-dom/dist/es/animation/optimized-appear/get-appear-id.mjs
function yd(e) {
	return e.props[_d];
}
var bd = o((() => {
	vd();
}));
// node_modules/motion-dom/dist/es/animation/interfaces/visual-element-target.mjs
function xd({ protectedKeys: e, needsAnimating: t }, n) {
	let r = n in e && !t[n];
	return t[n] = !1, r;
}
function Sd(e, t, { delay: n = 0, transitionOverride: r, type: i } = {}) {
	let { transition: a, transitionEnd: o, ...s } = t, c = e.getDefaultTransition();
	a = a ? Au(a, c) : c;
	let l = a?.reduceMotion, u = a?.skipAnimations;
	r && (a = r);
	let d = [], f = {}, p = {}, m = i && e.animationState?.getState()[i], h = a?.path;
	h && (h.animateValues ? h.animateValues((t) => e.getValue(t, e.latestValues[t] ?? 0), s, a, n, d) : h.animateVisualElement?.(e, s, a, n, d));
	for (let t in s) {
		let r = e.getValue(t, e.latestValues[t] ?? null), i = s[t];
		if (i === void 0 || m && xd(m, t)) continue;
		let o = {
			delay: n,
			...ju(m?.out[t] || a, t)
		};
		u && (o.skipAnimations = !0);
		let c = r.get();
		if (c !== void 0 && !r.isAnimating() && !Array.isArray(i) && i === c && !o.velocity) {
			z.update(() => r.set(i));
			continue;
		}
		let h = !1;
		if (Cd && window.MotionHandoffAnimation) {
			let n = yd(e);
			if (n) {
				let e = window.MotionHandoffAnimation(n, t, z);
				e !== null && (o.startTime = e, h = !0);
			}
		}
		hd(e, t);
		let g = l ?? e.shouldReduceMotion;
		r.run(Ju(h ? p : f, t, r, i, g && Y.has(t) ? { type: !1 } : o, tu, e, !1, h));
		let _ = r.animation;
		_ && d.push(_);
	}
	if (f.animation?.start(), p.animation?.start(), o) {
		let t = () => z.update(() => ld(e, o));
		d.length ? Promise.all(d).then(t) : t();
	}
	return d;
}
var Cd, wd = o((() => {
	Mu(), X(), ud(), gd(), bd(), Yu(), ou(), ki(), Cd = typeof window < "u";
}));
// node_modules/motion-dom/dist/es/animation/interfaces/visual-element-variant.mjs
function Td(e, t, n = {}) {
	let r = nd(e, t, rd(e, n.type)), i = n.transitionOverride || (r?.transition ?? (e.getDefaultTransition() || {})), a = () => Promise.all(r ? Sd(e, r, n) : []), o = (r = 0) => {
		let { variantChildren: a } = e, { delayChildren: o = 0, staggerChildren: s, staggerDirection: c } = i, l = [], u = a && (typeof o == "function" || s) && du(a);
		return a?.forEach((e) => {
			e.notify("AnimationStart", t), l.push(Td(e, t, {
				...n,
				delay: r + (typeof o == "function" ? 0 : o) + uu(a, e, o, s, c, u || void 0)
			}).then(() => e.notify("AnimationComplete", t)));
		}), Promise.all(l);
	}, { when: s } = i;
	return s ? s === "beforeChildren" ? a().then(() => o()) : o().then(a) : Promise.all([a(), o(n.delay)]);
}
var Ed = o((() => {
	id(), fu(), wd();
}));
// node_modules/motion-dom/dist/es/animation/interfaces/visual-element.mjs
function Dd(e, t, n = {}) {
	return e.notify("AnimationStart", t), (Array.isArray(t) ? Promise.all(t.map((t) => Td(e, t, n))) : typeof t == "string" ? Td(e, t, n) : Promise.all(Sd(e, nd(e, t, n.custom), n))).then(() => {
		e.notify("AnimationComplete", t);
	});
}
var Od = o((() => {
	id(), wd(), Ed();
})), kd, Ad = o((() => {
	kd = {
		test: (e) => e === "auto",
		parse: (e) => e
	};
})), jd, Md = o((() => {
	jd = (e) => (t) => t.test(e);
})), Nd, Pd, Fd = o((() => {
	Ad(), Gi(), da(), Md(), Nd = [
		Hi,
		H,
		sa,
		oa,
		la,
		ca,
		kd
	], Pd = (e) => Nd.find(jd(e));
}));
// node_modules/motion-dom/dist/es/animation/keyframes/utils/is-none.mjs
function Id(e) {
	return typeof e == "number" ? e === 0 : e === null || e === "none" || e === "0" || Mn(e);
}
var Ld = o((() => {
	L();
}));
// node_modules/motion-dom/dist/es/animation/keyframes/utils/make-none-animatable.mjs
function Rd(e, t, n) {
	let r = 0, i;
	for (; r < e.length && !i;) {
		let t = e[r];
		typeof t == "string" && !zd.has(t) && _a(t) && (i = e[r]), r++;
	}
	if (i && n) for (let r of t) e[r] !== i && (e[r] = Ec(n, i));
}
var zd, Bd = o((() => {
	Na(), Ac(), zd = /* @__PURE__ */ new Set([
		"auto",
		"none",
		"0"
	]);
})), Vd, Hd = o((() => {
	X(), Fd(), q(), Bi(), el(), Ld(), Bd(), Wc(), Vd = class extends $c {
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
			for (let t = 0; t < e.length; t++) if (Pi(t ? e[t] : r)) return !1;
			return !0;
		}
		readKeyframes() {
			let { unresolvedKeyframes: e, element: t, name: n } = this;
			if (!t?.current) return;
			super.readKeyframes();
			for (let n = 0; n < e.length; n++) {
				let r = e[n];
				if (typeof r == "string" && (r = r.trim(), Ri(r))) {
					let i = Zu(r, t.current);
					i !== void 0 && (e[n] = i), n === e.length - 1 && (this.finalKeyframe = r);
				}
			}
			if (this.resolveNoneKeyframes(), !Y.has(n) || e.length !== 2) return;
			let [r, i] = e;
			if (typeof r == "number" && typeof i == "number") return;
			let a = Pd(r), o = Pd(i);
			if (Pi(r) !== Pi(i) && Uc[n]) this.needsMeasurement = !0;
			else if (a !== o) {
				if (Lc(a) && Lc(o)) for (let t = 0; t < e.length; t++) {
					let n = e[t];
					typeof n == "string" && (e[t] = parseFloat(n));
				}
				else Uc[n] && (this.needsMeasurement = !0);
			}
		}
		resolveNoneKeyframes() {
			let { unresolvedKeyframes: e, name: t } = this, n = [];
			for (let t = 0; t < e.length; t++) (e[t] === null || Id(e[t])) && n.push(t);
			n.length && Rd(e, n, t);
		}
		measure() {
			let { element: e, name: t } = this;
			return Uc[t](window.getComputedStyle(e.current), () => e.measureViewportBox());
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
})), Ud, Wd = o((() => {
	Ud = /* @__PURE__ */ new WeakMap();
}));
// node_modules/motion-dom/dist/es/utils/is-html-element.mjs
function Gd(e) {
	return An(e) && "offsetHeight" in e && !("ownerSVGElement" in e);
}
var Kd = o((() => {
	L();
}));
// node_modules/motion-dom/dist/es/utils/is-svg-element.mjs
function qd(e) {
	return An(e) && "ownerSVGElement" in e;
}
var Jd = o((() => {
	L();
}));
// node_modules/motion-dom/dist/es/scope/active.mjs
function Yd(e) {
	return Xd.current?.add(e), e;
}
var Xd, Zd, Qd = o((() => {
	Xd = {}, Zd = (e) => Xd.current ? Xd.current.bind(e) : e;
}));
// node_modules/motion-dom/dist/es/utils/resolve-elements.mjs
function $d(e, t, n) {
	if (e == null) return [];
	if (e instanceof EventTarget) return [e];
	if (typeof e == "string") {
		let r = t ? t.current : Xd.current?.root || document, i = n?.[e] ?? r.querySelectorAll(e);
		return i ? Array.from(i) : [];
	}
	return Array.from(e).filter((e) => e != null);
}
var ef = o((() => {
	Qd();
})), tf, nf, rf, af, of = o((() => {
	tf = () => ({
		translate: 0,
		scale: 1,
		origin: 0,
		originPoint: 0
	}), nf = () => ({
		x: tf(),
		y: tf()
	}), rf = () => ({
		min: 0,
		max: 0
	}), af = () => ({
		x: rf(),
		y: rf()
	});
}));
// node_modules/motion-dom/dist/es/node/MotionNode.mjs
function sf(e) {
	let t = lf.get(e);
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
		lf.set(e, t = n);
	}
	return t;
}
var cf, lf, uf, df = o((() => {
	ki(), Dr(), of(), vu(), cf = {}, lf = /* @__PURE__ */ new Map(), uf = class {
		constructor(e = z.render, t) {
			this.step = e, this.isSync = t, this.current = null, this.latestValues = {}, this.values = /* @__PURE__ */ new Map(), this.bindings = {}, this.pending = [], this.numPending = 0, this.batch = sf(e);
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
					i && Er.isProcessing ? n?.(t) : (r[e] = t, a?.call(this, e), n && this.schedule(n));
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
			return !n && t !== void 0 && (n = pu(t ?? this.getDefaultValue?.(e), { owner: this }), this.addValue(e, n)), n;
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
			return af();
		}
		getProps() {
			return cf;
		}
	};
})), ff, pf, Z, mf, hf, gf, _f, vf, yf, bf = o((() => {
	Mo(), Mr(), bl(), vc(), ml(), Pc(), cl(), da(), nl(), Ir(), ff = (e, t, n) => {
		let r = e.shared || (e.shared = {});
		return r[t] || (r[t] = Object.assign(n(), { shared: !0 }));
	}, pf = /^(c[xy]|r[xy]?)$/, Z = (e, t) => tl(e.latestValues[t], sl[t] || (pf.test(t) ? H : void 0)), mf = {}, hf = (e, t, n) => {
		let r = ff(t, "transform", () => {
			let n = [], r = (e) => t.values?.get(e)?.isAnimating(), i = t.scheduleRender ? void 0 : n, { style: a } = e, o = e.ownerSVGElement !== void 0 && e.tagName !== "svg", s = () => {
				Ao.get(e)?.check();
				let { latestValues: c } = t;
				if (c.transform) return;
				let { transformTemplate: l } = t.getProps(), u = ll(c, l ? {} : mf, l, i), d = u === "none" && a.transform && a.transform !== "none" && n.some(r);
				a.transform = d ? "translateX(0px)" : u, d && t.schedule?.(s), o && (a.transformOrigin || (a.transformOrigin = "50% 50%"), a.transformBox || (a.transformBox = c.transformBox || t.getProps().style?.transformBox || "fill-box"));
			};
			return Object.assign(s, { keys: n });
		}), { keys: i } = r, a = n ? Mc.indexOf(n) : -1;
		if (a >= 0 && !i.includes(n)) {
			let e = i.length;
			for (; e && Mc.indexOf(i[e - 1]) > a;) e--;
			i.splice(e, 0, n);
		}
		return r;
	}, gf = (e, t, n) => Nc.has(n) ? hf(e, t, n) : n.startsWith("origin") ? ff(t, "origin", () => () => {
		e.style.transformOrigin = `${Z(t, "originX") ?? "50%"} ${Z(t, "originY") ?? "50%"} ${Z(t, "originZ") ?? 0}`;
	}) : _f(e, t, n), _f = (e, t, n) => {
		let r = yl.has(n);
		return () => {
			if (!r) {
				let r = t.values?.get(n);
				r?.isAnimating() && jo.mark?.(e, r);
			}
			Nr(e, n, Z(t, n));
		};
	}, vf = (e, t, n, r) => t.set(n, r, gf(e, t, n)), yf = (e, t) => {
		if (Nc.has(t)) return _c(e, t);
		let n = getComputedStyle(e), r = jr(t) ? n.getPropertyValue(t) : n[t];
		return typeof r == "string" && r.trim() || 0;
	};
}));
// node_modules/motion-dom/dist/es/render/dom/utils/camel-to-dash.mjs
function xf(e) {
	return e.replace(/([A-Z])/g, (e) => `-${e.toLowerCase()}`);
}
var Sf, Cf = o((() => {
	Sf = [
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
function wf(e, t) {
	if (!(t in e)) return !1;
	let n = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(e), t) || Object.getOwnPropertyDescriptor(e, t);
	return n && typeof n.set == "function";
}
var Tf, Ef = o((() => {
	cl(), nl(), Tf = (e, { latestValues: t }, n, r = n) => {
		let i = wf(e, r);
		!i && (r.startsWith("data") || r.startsWith("aria")) && (r = xf(r));
		let a = sl[n] || sl[r];
		return i ? () => {
			e[r] = tl(t[n], sl[n]);
		} : () => {
			let i = tl(t[n], a);
			i == null ? e.removeAttribute(r) : e.setAttribute(r, String(i));
		};
	};
}));
// node_modules/motion-dom/dist/es/effects/svg/index.mjs
function Df(e) {
	return e.replace(/^attr([A-Z])/, (e, t) => t.toLowerCase());
}
var Of, kf, Af, jf, Mf = o((() => {
	Mr(), Cf(), Pc(), cl(), Ef(), bf(), Of = (e) => Nc.has(e) || e.startsWith("origin") || jr(e), kf = (e, t, n) => {
		let { latestValues: r } = t;
		return n.startsWith("path") && !Nc.has(n) ? n === "pathOffset" ? () => {
			e.setAttribute("pathLength", "1"), e.setAttribute("stroke-dashoffset", `${-r.pathOffset}`);
		} : ff(t, "dash", () => () => {
			let { pathLength: t = 1, pathSpacing: n } = r;
			e.setAttribute("pathLength", "1"), e.setAttribute("stroke-dasharray", `${t} ${n ?? 1 - Number(t)}`);
		}) : n.startsWith("attr") ? Tf(e, t, n, Df(n)) : n === "d" ? () => {
			let t = r.d?.replace(/path\(|["')]/g, "");
			t === void 0 ? e.removeAttribute(n) : e.setAttribute(n, t);
		} : (Of(n) || n in e.style && (n !== "offset" || e.tagName !== "stop") ? gf : Tf)(e, t, n);
	}, Af = (e, t, n, r) => t.set(n, r, kf(e, t, n)), jf = (e, t) => Nc.has(t) ? sl[t]?.default || 0 : jr(t) || Sf.includes(t) ? yf(e, t) || e.getAttribute(xf(t)) || 0 : (t = Df(t), e.getAttribute(xf(t)) ?? e.getAttribute(t) ?? void 0);
}));
// node_modules/motion-dom/dist/es/projection/geometry/conversion.mjs
function Nf({ top: e, left: t, right: n, bottom: r }) {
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
function Pf({ x: e, y: t }) {
	return {
		top: t.min,
		right: e.max,
		bottom: t.max,
		left: e.min
	};
}
function Ff(e, t) {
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
function If(e, t) {
	return Nf(Ff(e.getBoundingClientRect(), t));
}
var Lf = o((() => {})), Rf, zf, Bf = o((() => {
	Ti(), Rf = /* @__PURE__ */ Ci(queueMicrotask, !1), zf = Rf.schedule;
}));
// node_modules/motion-dom/dist/es/frameloop/flush-frame.mjs
function Vf() {
	let e = R.now();
	Er.delta = Cn(0, 1e3 / 60, e - Er.timestamp), Er.timestamp = e, Er.isProcessing = !0, Oi.update.process(Er), Oi.preRender.process(Er), Oi.render.process(Er), Er.isProcessing = !1;
}
var Q = o((() => {
	L(), ki(), Dr(), Ar();
})), Hf, Uf = o((() => {
	Hf = {};
})), Wf, Gf = o((() => {
	Wf = {
		value: null,
		addProjectionMetrics: null,
		countProjection: void 0
	};
}));
// node_modules/motion-dom/dist/es/utils/delay.mjs
function Kf(e, t) {
	let n = R.now();
	e = Zd(e);
	let r = ({ timestamp: i }) => {
		let a = i - n;
		a >= t && (Di(r), e(a - t));
	};
	return z.setup(r, !0), Yd(() => Di(r));
}
var qf = o((() => {
	Ar(), Qd(), ki();
}));
// node_modules/motion-dom/dist/es/utils/is-ref-object.mjs
function Jf(e) {
	return e && typeof e == "object" && Object.prototype.hasOwnProperty.call(e, "current");
}
// node_modules/motion-dom/dist/es/utils/is-svg-svg-element.mjs
function Yf(e) {
	return qd(e) && e.tagName === "svg";
}
var Xf = o((() => {
	Jd();
}));
// node_modules/motion-dom/dist/es/value/utils/resolve-motion-value.mjs
function Zf(e) {
	return dd(e) ? e.get() : e;
}
var Qf = o((() => {
	fd();
})), $f, ep = o((() => {
	$f = [
		"borderTopLeftRadius",
		"borderTopRightRadius",
		"borderBottomRightRadius",
		"borderBottomLeftRadius"
	];
})), $, tp = o((() => {
	$ = (e) => typeof e == "number" ? e : parseFloat(e);
}));
// node_modules/motion-dom/dist/es/projection/utils/has-transform.mjs
function np(e) {
	return e === void 0 || e === 1;
}
function rp({ scale: e, scaleX: t, scaleY: n }) {
	return !np(e) || !np(t) || !np(n);
}
function ip(e) {
	return rp(e) || op(e) || ap(e);
}
function ap(e) {
	return e.z || e.rotate || e.rotateX || e.rotateY || e.rotateZ || e.skewX || e.skewY;
}
function op(e) {
	return sp(e.x) || sp(e.y);
}
function sp(e) {
	return e && e !== "0%";
}
var cp, lp = o((() => {
	cp = [
		"rotate",
		"rotateX",
		"rotateY",
		"rotateZ",
		"skewX",
		"skewY"
	];
}));
// node_modules/motion-dom/dist/es/projection/animation/mix-values.mjs
function up(e, t, n, r, i, a) {
	i ? (e.opacity = U(0, n.opacity ?? 1, mp(r)), e.opacityExit = U(t.opacity ?? 1, 0, hp(r))) : a && (e.opacity = U(t.opacity ?? 1, n.opacity ?? 1, r));
	for (let i = 0; i < $f.length; i++) {
		let a = $f[i], o = dp(t, a), s = dp(n, a);
		(o !== void 0 || s !== void 0) && (o || (o = 0), s || (s = 0), o === 0 || s === 0 || pp(o) === pp(s) ? (e[a] = Math.max(U($(o), $(s), r), 0), (sa.test(s) || sa.test(o)) && (e[a] += "%")) : e[a] = s);
	}
	for (let i = 0; i < cp.length; i++) {
		let a = cp[i];
		(t[a] || n[a]) && (e[a] = U(t[a] || 0, n[a] || 0, r));
	}
}
function dp(e, t) {
	return e[t] === void 0 ? e.borderRadius : e[t];
}
function fp(e, t, n) {
	return (r) => r < e ? 0 : r > t ? 1 : n(zn(e, t, r));
}
var pp, mp, hp, gp = o((() => {
	Ra(), da(), L(), ep(), tp(), lp(), pp = (e) => typeof e == "number" || H.test(e), mp = /*@__PURE__*/ fp(0, .5, dr), hp = /*@__PURE__*/ fp(.5, .95, Fn);
})), _p, vp, yp = o((() => {
	L(), _i(), _p = (e, t, { x: n, y: r }) => {
		let i = e * e + t * t;
		return i < 1 ? 0 : -1e3 * (n * e + r * t) / i;
	}, vp = (e, t = 300) => {
		let n = Cn(.25, 2, t / 300), { stiffness: r, damping: i } = Zr({
			...e,
			duration: e.duration && Un(e.duration)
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
function bp(e, t) {
	e.min = t.min, e.max = t.max;
}
function xp(e, t) {
	bp(e.x, t.x), bp(e.y, t.y);
}
function Sp(e, t) {
	e.translate = t.translate, e.scale = t.scale, e.originPoint = t.originPoint, e.origin = t.origin;
}
// node_modules/motion-dom/dist/es/projection/geometry/delta-apply.mjs
function Cp(e, t, n) {
	return n + t * (e - n);
}
function wp(e, t, n, r, i) {
	return i !== void 0 && (e = Cp(e, i, r)), Cp(e, n, r) + t;
}
function Tp(e, t = 0, n = 1, r, i) {
	e.min = wp(e.min, t, n, r, i), e.max = wp(e.max, t, n, r, i);
}
function Ep(e, { x: t, y: n }) {
	Tp(e.x, t.translate, t.scale, t.originPoint), Tp(e.y, n.translate, n.scale, n.originPoint);
}
function Dp(e, t, n, r = !1) {
	let i = n.length;
	if (!i) return;
	t.x = t.y = 1;
	let a, o;
	for (let s = 0; s < i; s++) a = n[s], o = a.projectionDelta, a.options.visualElement?.props.style?.display !== "contents" && (r === !0 && a.options.layoutScroll && a.scroll && a !== a.root && (Op(e.x, -a.scroll.offset.x), Op(e.y, -a.scroll.offset.y)), o && (t.x *= o.x.scale, t.y *= o.y.scale, Ep(e, o)), r && (r.path?.[s] || r) !== a && ip(a.latestValues) && jp(e, a.latestValues, a.layout?.layoutBox));
	t.x < Np && t.x > Mp && (t.x = 1), t.y < Np && t.y > Mp && (t.y = 1);
}
function Op(e, t) {
	e.min += t, e.max += t;
}
function kp(e, t, n, r, i = .5) {
	Tp(e, t, n, U(e.min, e.max, i), r);
}
function Ap(e, t) {
	return typeof e == "string" ? parseFloat(e) / 100 * (t.max - t.min) : e;
}
function jp(e, t, n) {
	let r = n ?? e;
	kp(e.x, Ap(t.x, r.x), t.scaleX, t.scale, t.originX), kp(e.y, Ap(t.y, r.y), t.scaleY, t.scale, t.originY);
}
var Mp, Np, Pp = o((() => {
	Ra(), lp(), Mp = .999999999999, Np = 1.0000000000001;
}));
// node_modules/motion-dom/dist/es/projection/geometry/delta-calc.mjs
function Fp(e) {
	return e.max - e.min;
}
function Ip(e, t, n) {
	return Math.abs(e - t) <= n;
}
function Lp(e, t, n, r = .5) {
	e.origin = r, e.originPoint = U(t.min, t.max, e.origin), e.scale = Fp(n) / Fp(t), e.translate = U(n.min, n.max, e.origin) - e.originPoint, (e.scale >= Up && e.scale <= Wp || isNaN(e.scale)) && (e.scale = 1), (e.translate >= Gp && e.translate <= Kp || isNaN(e.translate)) && (e.translate = 0);
}
function Rp(e, t, n, r) {
	Lp(e.x, t.x, n.x, r?.originX), Lp(e.y, t.y, n.y, r?.originY);
}
function zp(e, t, n, r = 0) {
	e.min = (r ? U(n.min, n.max, r) : n.min) + t.min, e.max = e.min + Fp(t);
}
function Bp(e, t, n, r) {
	zp(e.x, t.x, n.x, r?.x), zp(e.y, t.y, n.y, r?.y);
}
function Vp(e, t, n, r = 0) {
	let i = r ? U(n.min, n.max, r) : n.min;
	e.min = t.min - i, e.max = e.min + Fp(t);
}
function Hp(e, t, n, r) {
	Vp(e.x, t.x, n.x, r?.x), Vp(e.y, t.y, n.y, r?.y);
}
var Up, Wp, Gp, Kp, qp = o((() => {
	Ra(), Up = .9999, Wp = 1.0001, Gp = -.01, Kp = .01;
}));
// node_modules/motion-dom/dist/es/projection/geometry/delta-remove.mjs
function Jp(e, t, n, r, i) {
	return e -= t, e = Cp(e, 1 / n, r), i !== void 0 && (e = Cp(e, 1 / i, r)), e;
}
function Yp(e, t = 0, n = 1, r = .5, i, a = e, o = e) {
	if (sa.test(t) && (t = parseFloat(t), t = U(o.min, o.max, t / 100) - o.min), typeof t != "number") return;
	let s = U(a.min, a.max, r);
	e === a && (s -= t), e.min = Jp(e.min, t, n, s, i), e.max = Jp(e.max, t, n, s, i);
}
function Xp(e, t, [n, r, i], a, o) {
	Yp(e, t[n], t[r], t[i], t.scale, a, o);
}
function Zp(e, t, n, r) {
	Xp(e.x, t, Qp, n?.x, r?.x), Xp(e.y, t, $p, n?.y, r?.y);
}
var Qp, $p, em = o((() => {
	Ra(), da(), Pp(), Qp = [
		"x",
		"scaleX",
		"originX"
	], $p = [
		"y",
		"scaleY",
		"originY"
	];
}));
// node_modules/motion-dom/dist/es/projection/geometry/round.mjs
function tm(e, t) {
	e.min = t(e.min), e.max = t(e.max);
}
function nm(e) {
	im ?? (im = rm("applewebkit/") && !rm("chrome/") ? Math.round : Fn), tm(e.x, im), tm(e.y, im);
}
var rm, im, am = o((() => {
	L(), rm = (e) => typeof navigator < "u" && navigator.userAgent && navigator.userAgent.toLowerCase().includes(e);
}));
// node_modules/motion-dom/dist/es/projection/geometry/utils.mjs
function om(e) {
	return e.translate === 0 && e.scale === 1;
}
function sm(e) {
	return om(e.x) && om(e.y);
}
function cm(e, t) {
	return e.min === t.min && e.max === t.max;
}
function lm(e, t) {
	return cm(e.x, t.x) && cm(e.y, t.y);
}
function um(e, t) {
	return Math.round(e.min) === Math.round(t.min) && Math.round(e.max) === Math.round(t.max);
}
function dm(e, t) {
	return um(e.x, t.x) && um(e.y, t.y);
}
function fm(e) {
	return Fp(e.x) / Fp(e.y);
}
function pm(e, t) {
	return e.translate === t.translate && e.scale === t.scale && e.originPoint === t.originPoint;
}
var mm = o((() => {
	qp();
})), hm, gm = o((() => {
	L(), hm = class {
		constructor() {
			this.members = [];
		}
		add(e) {
			xn(this.members, e);
			for (let t = this.members.length - 1; t >= 0; t--) {
				let n = this.members[t];
				if (n === e || n === this.lead || n === this.prevLead) continue;
				let r = n.instance;
				r && r.isConnected !== !1 || n.snapshot || (Sn(this.members, n), n.unmount());
			}
			e.scheduleRender();
		}
		remove(e) {
			if (Sn(this.members, e), e === this.prevLead && (this.prevLead = void 0), e === this.lead) {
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
function _m(e, t) {
	return t.max === t.min ? 0 : e / (t.max - t.min) * 100;
}
var vm, ym = o((() => {
	da(), vm = { correct: (e, t) => {
		if (!t.target) return e;
		if (typeof e == "string") {
			if (H.test(e)) e = parseFloat(e);
			else return e;
		}
		return `${_m(e, t.target.x)}% ${_m(e, t.target.y)}%`;
	} };
})), bm, xm, Sm, Cm, wm = o((() => {
	Na(), Ra(), Cm = { correct: (e, { treeScale: t, projectionDelta: n }) => {
		if (e !== bm) {
			let t = va(e);
			bm = e, xm = t.values, Sm = ba(t);
		}
		if (xm.length > 5) return e;
		let r = xm.slice(), i = Sm, a = typeof r[0] == "number" ? 0 : 1, o = n.x.scale * t.x, s = n.y.scale * t.y;
		r[0 + a] /= o, r[1 + a] /= s;
		let c = U(o, s, .5);
		return typeof r[2 + a] == "number" && (r[2 + a] /= c), typeof r[3 + a] == "number" && (r[3 + a] /= c), i(r);
	} };
})), Tm, Em = o((() => {
	ep(), ym(), wm(), Tm = {
		borderRadius: /* @__PURE__ */ Object.assign({}, vm, { applyTo: /* @__PURE__ */ $f.slice() }),
		borderTopLeftRadius: vm,
		borderTopRightRadius: vm,
		borderBottomLeftRadius: vm,
		borderBottomRightRadius: vm,
		boxShadow: Cm
	};
}));
// node_modules/motion-dom/dist/es/projection/styles/transform.mjs
function Dm(e, t, n) {
	let r = "", i = e.x.translate / t.x, a = e.y.translate / t.y, o = n?.z || 0;
	o ? r = `translate3d(${i}px, ${a}px, ${o}px) ` : (i || a) && (r = `translate(${i}px, ${a}px) `);
	let s = "";
	if (n) {
		let { transformPerspective: e } = n;
		e && (r = `perspective(${e}px) ${r}`);
		for (let e = 0; e < cp.length; e++) {
			let t = cp[e], r = n[t];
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
var Om = o((() => {
	lp();
}));
// node_modules/motion-dom/dist/es/projection/utils/each-axis.mjs
function km(e) {
	return [e("x"), e("y")];
}
var Am, jm = o((() => {
	Am = (e, t) => e.depth - t.depth;
})), Mm, Nm = o((() => {
	jm(), Mm = class {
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
			let { children: t } = this, n = this.sorted || (this.sorted = [...t].sort(Am));
			for (let r = 0; r < n.length; r++) {
				let i = n[r];
				(n === this.sorted || t.has(i)) && e(i);
			}
		}
	};
})), Pm, Fm = o((() => {
	Pm = {
		hasAnimatedSinceResize: !0,
		hasEverUpdated: !1
	};
}));
// node_modules/motion-dom/dist/es/projection/node/create-projection-node.mjs
function Im(e) {
	if (e.hasCheckedOptimisedAppear = !0, e.root === e) return;
	let { visualElement: t } = e.options;
	if (!t) return;
	let n = yd(t);
	if (window.MotionHasOptimisedAnimation(n, "transform")) {
		let { layout: t, layoutId: r } = e.options;
		window.MotionCancelOptimisedAnimation(n, "transform", z, !(t || r));
	}
	let { parent: r } = e;
	r && !r.hasCheckedOptimisedAppear && Im(r);
}
function Lm(e) {
	if (e) return e.options.allowProjection !== !1 && !e.projection?.isMeasureOnly ? e.projection : Lm(e.parent);
}
function Rm({ attachResizeListener: e, defaultParent: t, measureScroll: n, checkIsScrollRoot: r, resetTransform: i }) {
	return Object.assign(Hf, {
		...Tm,
		...Hf
	}), class {
		static create(e, t, n) {
			let r = e.projection;
			if (r && !r.isMeasureOnly) return;
			let { layoutId: i, layout: a, drag: o, dragConstraints: s, layoutScroll: c, layoutRoot: l, layoutAnchor: u, layoutCrossfade: d } = t, f = e.projection = new this(e.latestValues, t["data-framer-portal-id"] ? void 0 : Lm(e.parent));
			f.setOptions({
				layoutId: i,
				layout: a,
				alwaysMeasureLayout: !!o || s && Jf(s),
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
			this.id = wh++, this.animationId = 0, this.animationCommitId = 0, this.children = /* @__PURE__ */ new Set(), this.options = {}, this.isTreeAnimating = !1, this.isAnimationBlocked = !1, this.isLayoutDirty = !1, this.isProjectionDirty = !1, this.isSharedProjectionDirty = !1, this.isTransformDirty = !1, this.updateManuallyBlocked = !1, this.updateBlockedByResize = !1, this.isUpdating = !1, this.isSVG = !1, this.needsReset = !1, this.shouldResetTransform = !1, this.hasCheckedOptimisedAppear = !1, this.treeScale = {
				x: 1,
				y: 1
			}, this.eventHandlers = /* @__PURE__ */ new Map(), this.hasTreeAnimated = !1, this.updateScheduled = !1, this.scheduleUpdate = () => this.update(), this.projectionUpdateScheduled = !1, this.checkUpdateFailed = () => {
				this.isUpdating && (this.isUpdating = !1, this.clearAllSnapshots());
			}, this.updateProjection = () => {
				if (this.projectionUpdateScheduled = !1, this.nodes.forEach(Hm), this.nodes.forEach(th), this.nodes.forEach(nh), this.nodes.forEach(Um), gh = Po, this.nodes.forEach(bh), _h.length) {
					let { x: e, y: t } = this.scroll?.offset || {
						x: 0,
						y: 0
					}, { innerWidth: n, innerHeight: r } = window, i = _h.filter((i) => i.hasLayer = Ch(i, e, t, n, r));
					gh + i.length > hh() && i.forEach((e) => e.hasLayer = !1), _h.length = 0;
				}
				Wf.countProjection?.();
			}, this.resolvedRelativeTargetAt = 0, this.hasProjected = !1, this.written = {}, this.isVisible = !0, this.animationProgress = 0, this.sharedNodes = /* @__PURE__ */ new Map(), this.stacksChanged = 0, this.latestValues = e, this.root = n ? n.root || n : this, this.path = n ? [...n.path, n] : [], this.parent = n, this.depth = n ? n.depth + 1 : 0;
			for (let e = 0; e < this.path.length; e++) this.path[e].shouldResetTransform = !0;
			this.root === this && (this.nodes = new Mm());
		}
		addEventListener(e, t) {
			return this.eventHandlers.has(e) || this.eventHandlers.set(e, new Vn()), this.eventHandlers.get(e).add(t);
		}
		notifyListeners(e, ...t) {
			this.eventHandlers.get(e)?.notify(...t);
		}
		hasListeners(e) {
			return this.eventHandlers.has(e);
		}
		mount(t) {
			if (this.instance) return;
			this.isSVG = qd(t) && !Yf(t), this.instance = t, this.written = {};
			let { layoutId: n, layout: r, visualElement: i } = this.options;
			if (i && !i.current && i.mount(t), this.inTree ? this.root.nodes.add(this) : zm(this), this.parent?.children.add(this), this.root.hasTreeAnimated && (r || n) && (this.isLayoutDirty = !0), e) {
				let n, r = 0, i = () => this.root.updateBlockedByResize = !1;
				z.read(() => {
					r = window.innerWidth;
				}), e(t, () => {
					let e = window.innerWidth;
					e !== r && (r = e, this.root.updateBlockedByResize = !0, n?.(), n = Kf(i, 250), Pm.hasAnimatedSinceResize && (Pm.hasAnimatedSinceResize = !1, this.nodes.forEach(eh)));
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
				let a = this.options.transition || n.getDefaultTransition() || Oh, { onLayoutAnimationStart: o, onLayoutAnimationComplete: s } = n.getProps(), c = !this.targetLayout || !dm(this.targetLayout, i), l = !t && r;
				if (this.options.layoutRoot || this.resumeFrom || l || t && (c || !this.currentAnimation)) {
					this.resumeFrom && (this.resumingFrom = this.resumeFrom, this.resumingFrom.resumingFrom = void 0);
					let t = {
						...ju(a, "layout"),
						onPlay: o,
						onComplete: s
					};
					(n.shouldReduceMotion || this.options.layoutRoot) && (t.delay = 0, t.type = !1), this.startAnimation(t), this.setAnimationOrigin(e, l, t.path);
				} else t || eh(this), this.isLead() && this.options.onExitComplete?.();
				this.targetLayout = i;
			}));
		}
		unmount() {
			this.options.layoutId && this.willUpdate(!0, !0), this.root.nodes.remove(this), this.getStack()?.remove(this), this.parent?.children.delete(this), this.instance = void 0, this.eventHandlers.clear(), this.hasLayoutListener = !1, Di(this.updateProjection);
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
			this.isUpdateBlocked() || (this.isUpdating = !0, this.pageBoxes = /* @__PURE__ */ new Map(), this.nodes?.forEach(rh), this.animationId++, e || this.nodes?.forEach(Xm));
		}
		getTransformTemplate() {
			let { visualElement: e } = this.options;
			return e?.getProps().transformTemplate;
		}
		willUpdate(e = !0, t) {
			if (this.root.hasTreeAnimated = !0, zm(this, !0), this.root.isUpdateBlocked()) {
				this.options.onExitComplete?.();
				return;
			}
			if (window.MotionCancelOptimisedAnimation && !this.hasCheckedOptimisedAppear && Im(this), !this.root.isUpdating && this.root.startUpdate(t), t && (this.root.pageBoxes = void 0), this.isLayoutDirty) return;
			Th(this), this.isLayoutDirty = !0;
			for (let e = 0; e < this.path.length; e++) {
				let t = this.path[e];
				Ym(t), t.options.layoutRoot && t.willUpdate(!1), t.isAnimationBlocked && (t.dragSnapshot || (t.dragSnapshot = t.measure()), this.dragAncestor = t);
			}
			let { layoutId: n, layout: r } = this.options;
			if (n === void 0 && !r) return;
			let i = this.getTransformTemplate();
			this.prevTransformTemplateValue = i ? i(this.latestValues, "") : void 0, this.updateSnapshot(), e && this.notifyListeners("willUpdate");
		}
		update() {
			if (this.updateScheduled = !1, this.pageBoxes = void 0, this.isUpdateBlocked()) {
				let e = this.updateBlockedByResize;
				this.unblockUpdate(), this.updateBlockedByResize = !1, this.clearAllSnapshots(), e && this.nodes.forEach(Km), this.nodes.forEach(Gm);
			} else this.animationId <= this.animationCommitId ? this.nodes.forEach(qm) : (this.animationCommitId = this.animationId, this.isUpdating ? (this.isUpdating = !1, this.nodes.forEach(Zm), this.nodes.forEach(Qm), this.nodes.forEach($m), this.pageBoxes = /* @__PURE__ */ new Map(), this.nodes.forEach(Bm), this.pageBoxes = void 0, this.nodes.forEach(Vm)) : this.nodes.forEach(qm), this.clearAllSnapshots(), Vf());
		}
		didUpdate() {
			this.updateScheduled || (this.updateScheduled = !0, zf.read(this.scheduleUpdate));
		}
		clearAllSnapshots() {
			this.pageBoxes = void 0, this.nodes.forEach(Wm), this.sharedNodes.forEach((e, t) => e.members.length ? e.removeLeadSnapshot() : this.sharedNodes.delete(t) && this.stacksChanged++);
		}
		scheduleUpdateProjection() {
			this.projectionUpdateScheduled || (this.projectionUpdateScheduled = !0, z.preRender(this.updateProjection, !1, !0));
		}
		scheduleCheckAfterUnmount() {
			z.postRender(() => {
				this.isLayoutDirty ? this.root.didUpdate() : this.root.checkUpdateFailed();
			});
		}
		updateSnapshot() {
			if (this.snapshot || !this.instance) return;
			let e = this.measure(), { x: t, y: n } = e.measuredBox;
			if (this.snapshot = Fp(t) || Fp(n) ? e : void 0, this.snapshot) {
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
			this.layout = this.measure(!1), this.layoutCorrected || (this.layoutCorrected = af()), this.isLayoutDirty = !1, this.projectionDelta = void 0, this.notifyListeners("measure", this.layout.layoutBox);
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
			e && Th(this);
			let t = this.projectionDelta && !sm(this.projectionDelta), n = this.getTransformTemplate(), r = n ? n(this.latestValues, "") : void 0, a = r !== this.prevTransformTemplateValue;
			e && this.instance && (t || ip(this.latestValues) || a) && (i(this.instance, r), this.shouldResetTransform = !1, this.scheduleRender());
		}
		measure(e = !0) {
			let t = this.measurePageBox(), n = this.removeElementScroll(t);
			return e && (n = this.removeTransform(n)), nm(n), {
				animationId: this.root.animationId,
				measuredBox: t,
				layoutBox: n,
				latestValues: {},
				source: this.id
			};
		}
		measurePageBox() {
			let { visualElement: e } = this.options;
			if (!e) return af();
			let t = e.measureViewportBox();
			if (!(this.scroll?.wasRoot || this.path.some(ph))) {
				let { scroll: e } = this.root;
				e && (Op(t.x, e.offset.x), Op(t.y, e.offset.y));
			}
			return t;
		}
		removeElementScroll(e) {
			let t = af();
			if (xp(t, e), this.scroll?.wasRoot) return t;
			for (let n = 0; n < this.path.length; n++) {
				let r = this.path[n], { scroll: i, options: a } = r;
				r !== this.root && i && a.layoutScroll && (i.wasRoot && xp(t, e), Op(t.x, i.offset.x), Op(t.y, i.offset.y));
			}
			return t;
		}
		applyTransform(e, t = !1, n, r, i = 0) {
			let a = n || af();
			xp(a, e);
			for (let e = i; e < this.path.length; e++) {
				let n = this.path[e];
				!t && n.options.layoutScroll && n.scroll && n !== n.root && (Op(a.x, -n.scroll.offset.x), Op(a.y, -n.scroll.offset.y)), ip(n.latestValues) && jp(a, n.latestValues, n.layout?.layoutBox);
			}
			return !r && ip(this.latestValues) && jp(a, this.latestValues, this.layout?.layoutBox), a;
		}
		removeTransform(e) {
			let t = af();
			xp(t, e);
			for (let e = 0; e < this.path.length; e++) {
				let n = this.path[e];
				if (!ip(n.latestValues)) continue;
				let r;
				if (n.instance) {
					rp(n.latestValues) && n.updateSnapshot();
					let { pageBoxes: e } = this.root;
					r = e?.get(n), r || (r = af(), xp(r, n.measurePageBox()), e?.set(n, r));
				}
				Zp(t, n.latestValues, n.snapshot?.layoutBox, r);
			}
			return ip(this.latestValues) && Zp(t, this.latestValues), t;
		}
		setTargetDelta(e) {
			this.targetDelta = e, this.root.scheduleUpdateProjection(), this.isProjectionDirty = !0;
		}
		setOptions(e) {
			this.options = {
				...this.options,
				...e
			}, this.addLayoutListener(), zm(this);
		}
		clearMeasurements() {
			this.scroll = void 0, this.layout = void 0, this.snapshot = void 0, this.prevTransformTemplateValue = void 0, this.targetDelta = void 0, this.target = void 0, this.isLayoutDirty = !1;
		}
		forceRelativeParentToResolveTarget() {
			let { relativeParent: e } = this;
			e && e.resolvedRelativeTargetAt !== Er.timestamp && e.resolveTargetDelta(!0);
		}
		resolveTargetDelta(e = !1) {
			let t = this.getLead();
			this.isProjectionDirty || (this.isProjectionDirty = t.isProjectionDirty), this.isTransformDirty || (this.isTransformDirty = t.isTransformDirty), this.isSharedProjectionDirty || (this.isSharedProjectionDirty = t.isSharedProjectionDirty);
			let n = !!this.resumingFrom || this !== t;
			if (!(e || n && this.isSharedProjectionDirty || this.isProjectionDirty || this.parent?.isProjectionDirty || this.attemptToResolveRelativeTarget || this.root.updateBlockedByResize)) return;
			let { layout: r, layoutId: i } = this.options;
			if (!this.layout || !(r || i)) return;
			this.resolvedRelativeTargetAt = Er.timestamp;
			let a = this.getClosestProjectingParent();
			!this.targetDelta && !this.relativeTarget && (this.options.layoutAnchor !== !1 && a?.layout ? this.createRelativeTarget(a, this.layout.layoutBox, a.layout.layoutBox) : this.removeRelativeTarget()), (this.relativeTarget || this.targetDelta) && (this.target || (this.target = af(), this.targetWithTransforms = af()), this.relativeTarget && this.relativeTargetOrigin && this.relativeParent?.target ? (this.forceRelativeParentToResolveTarget(), Bp(this.target, this.relativeTarget, this.relativeParent.target, this.options.layoutAnchor || void 0)) : this.targetDelta ? (this.resumingFrom ? this.applyTransform(this.layout.layoutBox, !1, this.target, !0) : xp(this.target, this.layout.layoutBox), Ep(this.target, this.targetDelta)) : xp(this.target, this.layout.layoutBox), this.attemptToResolveRelativeTarget && (this.attemptToResolveRelativeTarget = !1, this.options.layoutAnchor !== !1 && a && (!a.resumingFrom == !this.resumingFrom || a.options.layoutRoot && !a.resumingFrom) && !a.options.layoutScroll && a.target && this.animationProgress !== 1 ? this.createRelativeTarget(a, this.target, a.target) : this.relativeParent = this.relativeTarget = void 0), Wf.countProjection?.(1));
		}
		getClosestProjectingParent() {
			if (!(!this.parent || rp(this.parent.latestValues) || op(this.parent.latestValues))) return this.parent.isProjecting() ? this.parent : this.parent.getClosestProjectingParent();
		}
		isProjecting() {
			return !!((this.relativeTarget || this.targetDelta || this.options.layoutRoot) && this.layout);
		}
		createRelativeTarget(e, t, n) {
			this.relativeParent = e, this.forceRelativeParentToResolveTarget(), this.relativeTarget = af(), this.relativeTargetOrigin = af(), Hp(this.relativeTargetOrigin, t, n, this.options.layoutAnchor || void 0), xp(this.relativeTarget, this.relativeTargetOrigin);
		}
		removeRelativeTarget() {
			this.relativeParent = this.relativeTarget = void 0;
		}
		prepareFlush(e) {
			e.isProjectionPending && (e.isProjectionPending = !1, e.isAllPending || e.queueAll(Eh)), (e.numPending || e.isAllPending) && (this.written = {});
		}
		calcProjection() {
			let e = this.getLead(), t = !!this.resumingFrom || this !== e;
			if (!(this.isProjectionDirty || this.parent?.isProjectionDirty || t && (this.isSharedProjectionDirty || this.isTransformDirty) || this.resolvedRelativeTargetAt === Er.timestamp)) return;
			let { layout: n, layoutId: r } = this.options;
			if (this.isTreeAnimating = !!(this.parent?.isTreeAnimating || this.currentAnimation || this.pendingAnimation), this.isTreeAnimating || (this.targetDelta = this.relativeTarget = void 0), !this.layout || !(n || r)) return;
			xp(this.layoutCorrected, this.layout.layoutBox);
			let i = this.treeScale.x, a = this.treeScale.y;
			Dp(this.layoutCorrected, this.treeScale, this.path, t && (e.relativeTarget && !e.relativeParent.resumingFrom ? e.relativeParent : !0)), e.layout && !e.target && (this.treeScale.x !== 1 || this.treeScale.y !== 1) && (e.target = e.layout.layoutBox, e.targetWithTransforms = af());
			let { target: o } = e;
			o ? (!this.projectionDelta || !this.prevProjectionDelta ? this.createProjectionDeltas() : (Sp(this.prevProjectionDelta.x, this.projectionDelta.x), Sp(this.prevProjectionDelta.y, this.projectionDelta.y)), Rp(this.projectionDelta, this.layoutCorrected, o, this.latestValues), this.treeScale.x === i && this.treeScale.y === a && pm(this.projectionDelta.x, this.prevProjectionDelta.x) && pm(this.projectionDelta.y, this.prevProjectionDelta.y) || (this.hasProjected = !0, this.scheduleRender(), this.notifyListeners("projectionUpdate", o)), Wf.countProjection?.(2)) : this.prevProjectionDelta && (this.createProjectionDeltas(), this.scheduleRender());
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
			this.prevProjectionDelta = nf(), this.projectionDelta = nf(), this.projectionDeltaWithTransform = nf();
		}
		setAnimationOrigin(e, t = !1, n) {
			let r = this.snapshot, i = r ? r.latestValues : {}, a = { ...this.latestValues }, o = nf();
			this.relativeParent?.options.layoutRoot || (this.relativeTarget = this.relativeTargetOrigin = void 0), this.attemptToResolveRelativeTarget = !t;
			let s = af(), c = r?.source !== this.layout?.source, l = this.getStack(), u = !l || l.members.length <= 1, d = c && !u && this.options.crossfade !== !1 && !this.path.some(uh);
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
				t.some(Boolean) && (this.startVelocity = p ? _p(e.x.translate, e.y.translate, {
					x: (t[0] + t[1]) / 2,
					y: (t[2] + t[3]) / 2
				}) : t);
			}
			this.mixTargetDelta = (t) => {
				let n = t / 1e3, r = p?.(n), l = this.edgeValues;
				for (let t = 0; t < 2; t++) {
					let r = t ? "y" : "x";
					l ? ih(o[r], e[r], this.layout.layoutBox[r], l[t * 2], l[t * 2 + 1]) : ah(o[r], e[r], n);
				}
				if (r && (o.x.translate = r.x, o.y.translate = r.y), this.setTargetDelta(o), this.relativeTarget && this.relativeTargetOrigin && this.layout && this.relativeParent?.layout) {
					Hp(s, this.layout.layoutBox, this.relativeParent.layout.layoutBox, this.options.layoutAnchor || void 0);
					let e = this.relativeTargetOrigin, t = s;
					if (sh(this.relativeTarget, e, t, n), this.isSpringLayout) {
						let e = this.relativeTarget, t = this.impulse || 0, n = this.relativeStart, r = R.now(), i = (r - this.relativeTime) / 1e3;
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
					f && lm(this.relativeTarget, f) && (this.isProjectionDirty = !1), f || (f = af()), xp(f, this.relativeTarget);
				}
				c && (this.animationValues = a, up(a, i, this.latestValues, n, d, u)), r?.rotate !== void 0 && (this.animationValues || (this.animationValues = a), this.animationValues.pathRotation = r.rotate), this.animationValues && this.scheduleRender(), this.animationProgress = n;
			}, this.mixTargetDelta(this.options.layoutRoot ? 1e3 : 0);
		}
		startAnimation(e) {
			this.notifyListeners("animationStart");
			let t = this.isSpringLayout = e.type === "spring", { transition: n } = this.options;
			this.currentAnimation?.stop(), this.resumingFrom?.currentAnimation?.stop(), this.resumingFrom && (this.resumingFrom.edgeValues = void 0), this.pendingAnimation && Di(this.pendingAnimation), this.pendingAnimation = z.update(() => {
				Pm.hasAnimatedSinceResize = !0, this.motionValue || (this.motionValue = pu(0)), this.motionValue.jump(0, !1);
				let r = this.startVelocity;
				this.startVelocity = void 0;
				let i = e, a = 0;
				if (t) {
					if (e.mass === "auto") {
						let t = this.layout?.layoutBox;
						i = vp(e, t && Math.sqrt(Fp(t.x) * Fp(t.y)));
					}
					let t = this.relativeStart;
					if ((r || t) && !e.repeat) {
						if (typeof r == "number") a = r;
						else {
							let e = r && this.animationEdges;
							i = {
								...i,
								type: (n) => {
									let i = [n.velocity, ...r || []].map((t, r) => gi({
										...n,
										keyframes: r ? [e[r - 1], 0] : n.keyframes,
										velocity: t
									})), a = i.length;
									t && i.push(gi({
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
									return c.calculatedDuration = Vr(c), c.next(0), this.edgeVelocity = (e) => i[e + 1].velocity(o), c;
								}
							};
						}
					}
				}
				this.motionValue.run(Ju(ch(n), "", this.motionValue, [0, 1e3], {
					...i,
					velocity: a,
					isSync: !0,
					onUpdate: (t) => {
						this.mixTargetDelta(t), e.onUpdate && e.onUpdate(t);
					},
					onComplete: () => {
						e.onComplete && e.onComplete(), this.completeAnimation();
					}
				})), this.currentAnimation = this.motionValue.animation, Eo(this.currentAnimation, this), this.resumingFrom && (this.resumingFrom.currentAnimation = this.currentAnimation), this.pendingAnimation = void 0;
			});
		}
		completeAnimation() {
			this.resumingFrom && (this.resumingFrom.currentAnimation = void 0, this.resumingFrom.preserveOpacity = void 0), this.getStack()?.exitAnimationComplete(), this.resumingFrom = this.currentAnimation = this.animationValues = this.edgeValues = this.edgeVelocity = this.impulse = void 0, this.notifyListeners("animationComplete");
		}
		finishAnimation() {
			this.currentAnimation && (this.edgeValues = this.impulse = void 0, this.mixTargetDelta?.(mh), this.currentAnimation.stop()), this.completeAnimation();
		}
		applyTransformsToTarget() {
			let e = this.getLead(), { targetWithTransforms: t, layout: n, latestValues: r } = e, { target: i } = e;
			if (t && i && n) {
				if (this !== e && this.layout && fh(this.options.animationType, this.layout.layoutBox, n.layoutBox)) {
					let { layoutBox: e } = this.layout, t = i;
					i = this.target || af(), dh(i.x, t.x, e.x), dh(i.y, t.y, e.y);
				}
				xp(t, i), jp(t, r), Rp(this.projectionDeltaWithTransform, this.layoutCorrected, t, r);
			}
		}
		registerSharedNode(e, t) {
			this.sharedNodes.has(e) || (this.sharedNodes.set(e, new hm()), this.stacksChanged++), this.sharedNodes.get(e).add(t);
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
			if (!ap(t)) return;
			let n = {};
			[
				"z",
				"skew",
				"skewZ",
				...cp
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
				this.needsReset = !1, r("visibility", ""), r("opacity", ""), r("pointerEvents", Zf(t?.pointerEvents) || ""), e.transform = o ? o(this.latestValues, "") : "none", a();
				return;
			}
			if (!this.projectionDelta || !this.layout || !i.target) {
				(this.options.layoutId || this.needsShow) && (this.needsShow = !1, r("visibility", ""), r("opacity", this.latestValues.opacity === void 0 ? 1 : this.latestValues.opacity), r("pointerEvents", Zf(t?.pointerEvents) || "")), this.hasProjected && !ip(this.latestValues) && (e.transform = o ? o({}, "") : "none", this.hasProjected = !1), a();
				return;
			}
			r("visibility", "");
			let s = i.animationValues || i.latestValues, c = Dm(i !== this || rp(this.latestValues) || op(this.latestValues) ? (this.applyTransformsToTarget(), this.projectionDeltaWithTransform) : this.projectionDelta, this.treeScale, s);
			a(c !== "none" && this.hasLayer), o && (c = o(s, c)), e.transform = c;
			let { x: l, y: u } = this.projectionDelta;
			r("transformOrigin", `${l.origin * 100}% ${u.origin * 100}% 0`), r("opacity", i.animationValues ? i === this ? s.opacity ?? this.latestValues.opacity ?? 1 : this.preserveOpacity ? this.latestValues.opacity : s.opacityExit : i === this ? s.opacity === void 0 ? "" : s.opacity : s.opacityExit === void 0 ? 0 : s.opacityExit);
			for (let t in Hf) {
				if (s[t] === void 0) continue;
				let { correct: n, applyTo: r, isCSSVariable: a } = Hf[t], o = c === "none" ? s[t] : n(s[t], i);
				if (r) {
					let t = r.length;
					for (let n = 0; n < t; n++) e[r[n]] = o;
				} else a ? e.setProperty(t, o) : e[t] = o;
			}
			this.options.layoutId && r("pointerEvents", i === this ? Zf(t?.pointerEvents) || "" : "none");
		}
		clearSnapshot() {
			this.resumeFrom = this.snapshot = this.dragSnapshot = this.dragAncestor = void 0;
		}
		resetTree() {
			this.root.nodes.forEach((e) => e.currentAnimation?.stop()), this.root.nodes.forEach(Gm), this.root.sharedNodes.clear(), this.root.stacksChanged++;
		}
	};
}
function zm(e, t) {
	let { options: n } = e;
	!e.inTree && (t || n.layout || n.layoutId || n.alwaysMeasureLayout || !e.parent || n.visualElement?.getProps().onBeforeLayoutMeasure) && (e.inTree = !0, e.parent && zm(e.parent, !0), e.instance && (e.root.nodes.add(e), t && e.root.isUpdating && e.resetSkewAndRotation()));
}
function Bm(e) {
	e.updateLayout(), Jm(e);
}
function Vm(e) {
	let t = e.resumeFrom?.snapshot || e.snapshot;
	if (e.isLead() && e.layout && t && e.hasListeners("didUpdate")) {
		let { layoutBox: n, measuredBox: r } = e.layout, { animationType: i } = e.options, a = t.source !== e.layout.source, o = (r, a) => {
			if (i === "size") km((e) => {
				let t = Fp(r[e]);
				r[e].min = a[e].min, r[e].max = r[e].min + t;
			});
			else if (i === "x" || i === "y") {
				let e = i === "x" ? "y" : "x";
				bp(r[e], a[e]);
			} else fh(i, t.layoutBox, n) && km((t) => {
				let n = Fp(a[t]);
				r[t].max = r[t].min + n, e.relativeTarget && !e.currentAnimation && (e.isProjectionDirty = !0, e.relativeTarget[t].max = e.relativeTarget[t].min + n);
			});
		}, s = a ? t.measuredBox : t.layoutBox;
		o(s, n);
		let c = nf();
		Rp(c, n, t.layoutBox);
		let l = nf();
		Rp(l, a ? e.applyTransform(r, !0) : n, s);
		let u = !sm(c), d = !1, f = e.getClosestProjectingParent();
		if ((!a || f?.options.layoutRoot && e.resumeFrom?.path.includes(f)) && f && !f.resumeFrom) {
			let { snapshot: r, layout: i } = f;
			if (r && i) {
				let s = e.options.layoutAnchor || void 0, c = af();
				Hp(c, a ? e.resumeFrom.applyTransform(t.layoutBox, !0, void 0, !0, f.depth + 1) : t.layoutBox, r.layoutBox, s);
				let l = af();
				Hp(l, n, i.layoutBox, s), a && o(c, l), dm(c, l) || (d = !0), f.options.layoutRoot && (e.relativeTarget = l, e.relativeTargetOrigin = c, e.relativeParent = f);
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
function Hm(e) {
	Wf.countProjection?.(0), e.parent && (e.isProjecting() || (e.isProjectionDirty = e.parent.isProjectionDirty), e.isSharedProjectionDirty || (e.isSharedProjectionDirty = !!(e.isProjectionDirty || e.parent.isProjectionDirty || e.parent.isSharedProjectionDirty)), e.isTransformDirty || (e.isTransformDirty = e.parent.isTransformDirty));
}
function Um(e) {
	e.isProjectionDirty = e.isSharedProjectionDirty = e.isTransformDirty = !1;
}
function Wm(e) {
	e.clearSnapshot();
}
function Gm(e) {
	e.clearMeasurements();
}
function Km(e) {
	e.isLayoutDirty = !0, e.updateLayout();
}
function qm(e) {
	e.isLayoutDirty = !1;
}
function Jm(e) {
	let { snapshot: t, dragAncestor: n } = e, r = n?.isAnimationBlocked && n.layout;
	if (!t || !r || e.resumeFrom || e.isAnimationBlocked) return;
	let i = n.dragSnapshot;
	km((e) => Op(t.layoutBox[e], r.layoutBox[e].min - i.layoutBox[e].min));
}
function Ym(e) {
	e.shouldResetTransform = !0, Th(e), (typeof e.latestValues.x == "string" || typeof e.latestValues.y == "string") && (e.isLayoutDirty = !0), e.updateScroll("snapshot");
}
function Xm(e) {
	e.isAnimationBlocked && e.layout && (e.path.forEach(Ym), Th(e), e.dragSnapshot = e.measure());
}
function Zm(e) {
	e.isAnimationBlocked && e.layout && !e.isLayoutDirty && (e.snapshot = e.dragSnapshot || e.layout, e.isLayoutDirty = !0);
}
function Qm(e) {
	e.relativeTarget && e.relativeParent?.isLayoutDirty && (e.currentAnimation ? e.isLayoutDirty = !0 : (e.targetDelta = void 0, e.removeRelativeTarget()));
}
function $m(e) {
	let { visualElement: t } = e.options;
	t?.getProps().onBeforeLayoutMeasure && t.notify("BeforeLayoutMeasure"), e.resetTransform();
}
function eh(e) {
	e.finishAnimation(), e.targetDelta = e.relativeTarget = e.target = void 0, e.isProjectionDirty = !0;
}
function th(e) {
	e.resolveTargetDelta();
}
function nh(e) {
	e.calcProjection();
}
function rh(e) {
	e.resetSkewAndRotation();
}
function ih(e, t, n, r, i) {
	let a = n.max - n.min, o = a ? Math.max(0, (a + i - r) / a) : 1, s = e.originPoint = t.originPoint;
	e.origin = t.origin, e.scale = o, e.translate = n.min + r - (s + (n.min - s) * o);
}
function ah(e, t, n) {
	e.translate = U(t.translate, 0, n), e.scale = U(t.scale, 1, n), e.origin = t.origin, e.originPoint = t.originPoint;
}
function oh(e, t, n, r) {
	e.min = U(t.min, n.min, r), e.max = U(t.max, n.max, r);
}
function sh(e, t, n, r) {
	oh(e.x, t.x, n.x, r), oh(e.y, t.y, n.y, r);
}
function ch(e) {
	Dh || (Dh = /* @__PURE__ */ new Map(), z.update(lh, !1, !0));
	let t = Dh.get(e);
	return t || Dh.set(e, t = {}), t;
}
function lh() {
	let e = Dh;
	Dh = void 0, e.forEach((e) => e.animation?.start());
}
function uh(e) {
	return e.animationValues?.opacityExit !== void 0;
}
function dh(e, t, n) {
	e.max = Fp(n) + (e.min = t.min);
}
function fh(e, t, n) {
	return e === "position" || e === "preserve-aspect" && !Ip(fm(t), fm(n), .2);
}
function ph(e) {
	return e !== e.root && e.scroll?.wasRoot;
}
var mh, hh, gh, _h, vh, yh, bh, xh, Sh, Ch, wh, Th, Eh, Dh, Oh, kh = o((() => {
	L(), Yu(), _i(), Ur(), Do(), bd(), Mu(), Q(), Bf(), Ar(), Pc(), Uf(), Gf(), qf(), Jd(), Xf(), Ra(), vu(), Qf(), gp(), yp(), _s(), Pp(), qp(), em(), am(), of(), mm(), gm(), Em(), Om(), Nm(), lp(), Fm(), Mo(), ki(), Dr(), mh = 1e3, hh = () => window.matchMedia?.("(pointer: coarse)").matches ? 100 : 300, gh = 0, _h = [], vh = (e) => {
		let { projectionDelta: t, treeScale: n } = e;
		if (t.x.scale * n.x !== 1 || t.y.scale * n.y !== 1) {
			let t = e.animationValues || e.latestValues;
			for (let e in Hf) if (t[e] !== void 0) return !0;
		}
	}, yh = (e) => vh(e) || W(e.instance), bh = (e) => {
		let { projectionDelta: t, treeScale: n } = e;
		(e.relativeTarget || e.targetDelta) && e.layout && t ? e.hasLayer ? yh(e) ? e.hasLayer = !1 : gh++ : e.hasLayer !== void 0 || sm(t) && n.x === 1 && n.y === 1 || (yh(e) ? e.hasLayer = !1 : _h.push(e)) : e.hasLayer = void 0;
	}, xh = (e) => !!(e.scroll?.wasRoot || e.options.layoutScroll || ip(e.latestValues)), Sh = (e, t, n, r) => Math.max(e.max, t.max) > n - r && Math.min(e.min, t.min) < n + r * 2, Ch = (e, t, n, r, i) => !e.target || xh(e) || e.path.some((e, t) => !!t && xh(e)) || Sh(e.target.x, e.layout.layoutBox.x, t, r) && Sh(e.target.y, e.layout.layoutBox.y, n, i), wh = 0, Th = (e) => e.instance && Ao.get(e.instance)?.demote() && e.resetSkewAndRotation(), Eh = (e) => Nc.has(e) || !!Hf[e] || /^(transform|origin|opacity|visibility|pointerEvents)/.test(e), Oh = {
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
function Ah(e, t, n, r = { passive: !0 }) {
	return e.addEventListener(t, n, r), () => e.removeEventListener(t, n, r);
}
// node_modules/motion-dom/dist/es/projection/utils/measure.mjs
function jh(e, t, n) {
	let r = If(e, n), { scroll: i } = t;
	return i && (Op(r.x, i.offset.x), Op(r.y, i.offset.y)), r;
}
var Mh, Nh = o((() => {
	Pp(), Lf(), Mh = () => ({
		x: document.documentElement.scrollLeft || document.body?.scrollLeft || 0,
		y: document.documentElement.scrollTop || document.body?.scrollTop || 0
	});
})), Ph, Fh = o((() => {
	Nh(), kh(), Ph = /* @__PURE__ */ Rm({
		attachResizeListener: (e, t) => Ah(e, "resize", t),
		measureScroll: () => {
			let e = Mh(), { body: t } = document, n = t && getComputedStyle(t);
			if (n?.position === "fixed") {
				let { left: r, top: i } = t.getBoundingClientRect();
				e.x || (e.x = Math.max(0, parseFloat(n.marginLeft) - r)), e.y || (e.y = Math.max(0, parseFloat(n.marginTop) - i));
			}
			return e;
		},
		checkIsScrollRoot: () => !0
	});
})), Ih, Lh = o((() => {
	Ih = { current: void 0 };
})), Rh, zh = o((() => {
	kh(), Fh(), Lh(), Rh = /* @__PURE__ */ Rm({
		measureScroll: (e) => ({
			x: e.scrollLeft,
			y: e.scrollTop
		}),
		defaultParent: () => {
			if (!Ih.current) {
				let e = new Ph({});
				e.mount(window), e.setOptions({ layoutScroll: !0 }), Ih.current = e;
			}
			return Ih.current;
		},
		resetTransform: (e, t) => {
			e.style.transform = t === void 0 ? "none" : t;
		},
		checkIsScrollRoot: (e) => window.getComputedStyle(e).position === "fixed"
	});
})), Bh, Vh, Hh = o((() => {
	Bh = { current: null }, Vh = { current: !1 };
}));
// node_modules/motion-dom/dist/es/render/utils/reduced-motion/index.mjs
function Uh() {
	if (Vh.current = !0, Wh) {
		if (window.matchMedia) {
			let e = window.matchMedia("(prefers-reduced-motion)"), t = () => Bh.current = e.matches;
			e.addEventListener("change", t), t();
		} else Bh.current = !1;
	}
}
var Wh, Gh = o((() => {
	Hh(), Wh = typeof window < "u";
}));
// node_modules/motion-dom/dist/es/gestures/drag/measure-node.mjs
function Kh(e, t, n) {
	let r = {
		measure: new Vn(),
		didUpdate: new Vn()
	}, i, a = [], o = {
		instance: t,
		root: qh,
		path: [qh],
		options: {},
		isMeasureOnly: !0,
		setOptions: (e) => {
			o.options = {
				...o.options,
				...e
			}, i?.setOptions(e);
		},
		isProjecting: Fn,
		applyProjectionStyles: Fn,
		prepareFlush: Fn,
		removeElementScroll: (e) => e,
		mount: (e) => {
			o.instance = e;
		},
		updateLayout: () => {
			let { instance: t } = o;
			if (!t) return;
			let { style: n } = t, { transform: i } = n, { transformTemplate: a } = e.getProps();
			n.transform = a ? a({}, "") : "none";
			let s = jh(t, qh, e.getTransformPagePoint());
			n.transform = i, nm(s), o.layout = { layoutBox: s }, r.measure.notify();
		},
		addEventListener: (e, t) => i ? i.addEventListener(e, t) : r[e]?.add(t) || Fn,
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
var qh, Jh = o((() => {
	L(), am(), Nh(), qh = { updateScroll: () => {
		qh.scroll || (qh.scroll = { offset: Mh() });
	} };
})), Yh, Xh = o((() => {
	Yh = (e) => e.pointerType === "mouse" ? typeof e.button != "number" || e.button <= 0 : e.isPrimary !== !1;
}));
// node_modules/motion-dom/dist/es/events/event-info.mjs
function Zh(e) {
	return { point: {
		x: e.pageX,
		y: e.pageY
	} };
}
var Qh, $h = o((() => {
	Xh(), Qh = (e) => (t) => Yh(t) && e(t, Zh(t));
}));
// node_modules/motion-dom/dist/es/events/add-pointer-event.mjs
function eg(e, t, n, r) {
	return Ah(e, t, Qh(n), r);
}
var tg = o((() => {
	$h();
}));
// node_modules/motion-dom/dist/es/gestures/pan/PanSession.mjs
function ng(e, t) {
	return t ? { point: t(e.point) } : e;
}
function rg(e, t) {
	return {
		x: e.x - t.x,
		y: e.y - t.y
	};
}
function ig({ point: e }, t) {
	return {
		point: e,
		delta: rg(e, og(t)),
		offset: rg(e, ag(t)),
		velocity: sg(t, .1)
	};
}
function ag(e) {
	return e[0];
}
function og(e) {
	return e[e.length - 1];
}
function sg(e, t) {
	if (e.length < 2) return {
		x: 0,
		y: 0
	};
	let n = e.length - 1, r, i = og(e);
	for (; n >= 0 && (r = e[n], !(i.timestamp - r.timestamp > Un(t)));) n--;
	r === e[0] && e.length > 2 && i.timestamp - r.timestamp > Un(t) * 2 && (r = e[1]);
	let a = Wn(i.timestamp - r.timestamp);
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
var cg, lg, ug, dg = o((() => {
	tg(), $h(), ki(), Ar(), Xh(), L(), cg = /*#__PURE__*/ new Set(["auto", "scroll"]), lg = class {
		constructor(e, t, { transformPagePoint: n, contextWindow: r, dragSnapToOrigin: i = !1, distanceThreshold: a = 3, element: o, immediate: s } = {}) {
			if (this.handlers = {}, this.scrollPositions = /* @__PURE__ */ new Map(), this.isOtherPointer = ({ pointerId: e }) => this.pointerId != null && e != null && e !== this.pointerId, this.updatePoint = () => {
				if (!(this.lastMoveEvent && this.lastMoveEventInfo)) return;
				this.hasPendingMove = !1, this.lastRawMoveEventInfo && (this.lastMoveEventInfo = ng(this.lastRawMoveEventInfo, this.transformPagePoint));
				let e = ig(this.lastMoveEventInfo, this.history), t = !!this.startEvent, { point: n, offset: r } = e;
				if (!t && !(Math.sqrt(r.x ** 2 + r.y ** 2) >= this.distanceThreshold)) return;
				this.history.push({
					...n,
					timestamp: R.now()
				});
				let { onStart: i, onMove: a } = this.handlers;
				t || (i?.(this.lastMoveEvent, e), this.startEvent = this.lastMoveEvent), a?.(this.lastMoveEvent, e);
			}, this.handlePointerMove = (e, t, n) => {
				this.isOtherPointer(e) || (n && e.preventDefault(), this.handleScroll(window), this.lastMoveEvent = e, this.lastRawMoveEventInfo = t, this.lastMoveEventInfo = ng(t, this.transformPagePoint), this.hasPendingMove = !0, z.update(this.updatePoint, !0));
			}, this.handlePointerUp = (e, t) => {
				if (this.isOtherPointer(e)) return;
				this.hasPendingMove && this.updatePoint(), this.end();
				let { onEnd: n, onSessionEnd: r, resumeAnimation: i } = this.handlers;
				if ((this.dragSnapToOrigin || !this.startEvent) && i?.(), !(this.lastMoveEvent && this.lastMoveEventInfo)) return;
				let a = ig(e.type === "pointercancel" ? this.lastMoveEventInfo : ng(t, this.transformPagePoint), this.history);
				this.startEvent && n?.(e, a), r?.(e, a);
			}, !Yh(e)) return;
			this.pointerId = e.pointerId, this.dragSnapToOrigin = i, this.handlers = t, this.transformPagePoint = n, this.distanceThreshold = s ? 0 : a;
			let c = r || window, l = Zh(e), u = ng(l, this.transformPagePoint), { point: d } = u;
			this.history = [{
				...d,
				timestamp: R.now()
			}];
			let { onSessionStart: f } = t;
			if (f && f(e, ig(u, this.history)), o) {
				let e = o.parentElement;
				for (; e;) {
					let t = getComputedStyle(e);
					(cg.has(t.overflowX) || cg.has(t.overflowY)) && this.scrollPositions.set(e, ug(e)), e = e.parentElement;
				}
				this.scrollPositions.set(window, ug(window)), this.removeScrollListeners = Ln(Ah(window, "scroll", (e) => this.handleScroll(e.target), { capture: !0 }), Ah(window, "scroll", () => this.handleScroll(window), {}));
			}
			let p = e.pointerType === "mouse" && this.scrollPositions.size > 1, m = {
				passive: !p,
				capture: !0
			};
			this.removeListeners = Ln(eg(c, "pointermove", (e, t) => this.handlePointerMove(e, t, p), m), eg(c, "pointerup", this.handlePointerUp, m), eg(c, "pointercancel", this.handlePointerUp, m)), s && (this.handlePointerMove(e, l), this.updatePoint());
		}
		handleScroll(e) {
			let t = this.scrollPositions.get(e);
			if (!t) return;
			let n = e === window, r = ug(e), i = {
				x: r.x - t.x,
				y: r.y - t.y
			};
			(i.x !== 0 || i.y !== 0) && (n ? this.lastMoveEventInfo && (this.lastMoveEventInfo.point.x += i.x, this.lastMoveEventInfo.point.y += i.y) : (this.history[0].x -= i.x, this.history[0].y -= i.y), this.scrollPositions.set(e, r), z.update(this.updatePoint, !0));
		}
		updateHandlers(e) {
			this.handlers = e;
		}
		end() {
			this.removeListeners?.(), this.removeScrollListeners?.(), this.scrollPositions.clear(), Di(this.updatePoint);
		}
	}, ug = (e) => e === window ? {
		x: window.scrollX,
		y: window.scrollY
	} : {
		x: e.scrollLeft,
		y: e.scrollTop
	};
}));
// node_modules/motion-dom/dist/es/gestures/press/utils/is-text-input.mjs
function fg(e) {
	return pg.has(e.tagName) || e.isContentEditable === !0;
}
var pg, mg = o((() => {
	pg = /* @__PURE__ */ new Set([
		"INPUT",
		"SELECT",
		"TEXTAREA"
	]);
})), hg, gg = o((() => {
	hg = /* @__PURE__ */ new WeakMap();
}));
// node_modules/motion-dom/dist/es/gestures/drag/state/is-active.mjs
function _g() {
	return vg.x || vg.y;
}
var vg, yg = o((() => {
	vg = {
		x: !1,
		y: !1
	};
}));
// node_modules/motion-dom/dist/es/gestures/drag/state/set-active.mjs
function bg(e) {
	return e === "x" || e === "y" ? vg[e] ? null : (vg[e] = !0, () => {
		vg[e] = !1;
	}) : vg.x || vg.y ? null : (vg.x = vg.y = !0, () => {
		vg.x = vg.y = !1;
	});
}
var xg = o((() => {
	yg();
}));
// node_modules/motion-dom/dist/es/gestures/drag/utils/constraints.mjs
function Sg(e, { min: t, max: n }, r) {
	return t !== void 0 && e < t ? e = r ? U(t, e, r.min) : Math.max(e, t) : n !== void 0 && e > n && (e = r ? U(n, e, r.max) : Math.min(e, n)), e;
}
function Cg(e, t) {
	let n = {};
	return e !== void 0 && (n.min = e), t !== void 0 && (n.max = t), n;
}
function wg(e, t) {
	let n = t.min - e.min, r = t.max - e.max;
	return t.max - t.min < e.max - e.min && ([n, r] = [r, n]), {
		min: n,
		max: r
	};
}
function Tg(e, t) {
	return {
		x: wg(e.x, t.x),
		y: wg(e.y, t.y)
	};
}
function Eg(e, t) {
	let n = .5, r = Fp(e), i = Fp(t);
	return i > r ? n = zn(t.min, t.max - r, e.min) : r > i && (n = zn(e.min, e.max - i, t.min)), Cn(0, 1, n);
}
function Dg(e = Ag) {
	return e === !1 ? e = 0 : e === !0 && (e = Ag), {
		x: Og(e, "left", "right"),
		y: Og(e, "top", "bottom")
	};
}
function Og(e, t, n) {
	return {
		min: kg(e, t),
		max: kg(e, n)
	};
}
function kg(e, t) {
	return typeof e == "number" ? e : e[t] || 0;
}
var Ag, jg = o((() => {
	qp(), Ra(), L(), Ag = .35;
}));
// node_modules/motion-dom/dist/es/gestures/drag/VisualElementDragControls.mjs
function Mg(e) {
	let t = "";
	for (let n of e.path) {
		n.scroll = void 0, n.updateScroll();
		let { scroll: r } = n;
		n !== e.root && r && (t += r.offset.x + "," + r.offset.y + ",");
	}
	return t;
}
function Ng(e) {
	return !!e && typeof e == "object" && ("current" in e || "nodeType" in e);
}
function Pg(e, t, n) {
	if (typeof ResizeObserver > "u") return Fn;
	let r = /* @__PURE__ */ new Set([e, t]), i = new ResizeObserver((e) => e.forEach(({ target: e }) => r.delete(e) || n()));
	return r.forEach((e) => i.observe(e)), Yd(() => i.disconnect());
}
function Fg(e, t, n) {
	return (t === !0 || t === e) && (n === null || n === e);
}
var Ig, Lg, Rg, zg = o((() => {
	L(), q(), Bi(), tg(), ki(), qp(), of(), Nh(), Qd(), Ra(), da(), gd(), dg(), mg(), gg(), xg(), jg(), Ig = class {
		constructor(e, t, n = () => e.getProps()) {
			this.releaseAxis = t, this.isDragging = !1, this.currentDirection = null, this.originPoint = {
				x: 0,
				y: 0
			}, this.constraints = !1, this.elastic = af(), this.press = (e) => {
				let t = this.visualElement.current, { drag: n, dragListener: r = !0 } = this.getProps(), i = e.target, a = i !== t && fg(i);
				n && r && !a && this.start(e);
			}, this.visualElement = e, this.readProps = n;
		}
		start(e, t = {}) {
			if (this.visualElement.presenceContext?.isPresent === !1) return;
			let n = (e) => {
				t.snapToCursor && this.snapToCursor(e), this.stopAnimation();
			}, r = (e, t) => {
				let { drag: n, dragConstraints: r, dragPropagation: i, onDragStart: a } = this.getProps();
				if (n && !i && (this.openDragLock?.(), this.openDragLock = bg(n), !this.openDragLock)) return;
				this.latestPointerEvent = e, this.latestPanInfo = t, this.isDragging = !0, this.currentDirection = null;
				let { projection: o } = this.visualElement;
				o?.isMeasureOnly && (Mg(o), o.updateLayout()), this.resolveConstraints(), o && (o.isAnimationBlocked = !0, o.target = void 0), km((e) => {
					let t = this.getAxisMotionValue(e).get() || 0;
					if (Ri(t) && (t = Zu(t, this.visualElement.current) || 0), H.test(t)) t = parseFloat(t);
					else if (sa.test(t)) {
						let n = o?.layout?.layoutBox[e];
						n && (t = Fp(n) * (parseFloat(t) / 100));
					}
					this.originPoint[e] = t;
				}), this.point = typeof r == "function" && r(this), a && z.update(() => a(e, t), !1, !0), hd(this.visualElement, "transform"), this.visualElement.animationState?.setActive("whileDrag", !0);
			}, i = (e, t) => {
				this.latestPointerEvent = e, this.latestPanInfo = t;
				let { dragPropagation: n, dragDirectionLock: r, onDirectionLock: i, onDrag: a } = this.getProps();
				if (!n && !this.openDragLock) return;
				let { offset: o } = t;
				if (r && this.currentDirection === null) {
					if (this.currentDirection = Rg(o), this.currentDirection === null) return;
					i && i(this.currentDirection);
				}
				this.updateAxis("x", o), this.updateAxis("y", o), this.point && this.point.move(), this.visualElement.render(), a && z.update(() => a(e, t), !1, !0);
			}, a = (e, t) => {
				this.stop(e, t), this.latestPointerEvent = this.latestPanInfo = null;
			}, o = () => {
				let { dragSnapToOrigin: e } = this.getProps();
				(e || this.constraints || this.point) && this.startAnimation({
					x: 0,
					y: 0
				});
			}, { dragSnapToOrigin: s } = this.getProps();
			this.panSession && this.stop(), this.panSession = new lg(e, {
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
			s && z.postRender(() => s(r, i));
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
			if (!t || !Fg(e, n, this.currentDirection)) return;
			let r = this.getAxisMotionValue(e), i = this.originPoint[e] + t[e], a = this.constraints && this.constraints[e];
			a && (i = Sg(i, a, this.elastic[e])), this.point ? this.point[e] = i : r.set(i);
		}
		resolveConstraints() {
			let { dragConstraints: e, dragElastic: t } = this.getProps();
			if (Ng(e)) this.constraints && this.scroll === Mg(this.visualElement.projection) || (this.constraints = this.resolveRefConstraints());
			else if (e && typeof e == "object") {
				let { top: t, left: n, bottom: r, right: i } = e;
				this.constraints = {
					x: Cg(n, i),
					y: Cg(t, r)
				};
			} else this.constraints = !1;
			this.elastic = Dg(t);
		}
		resolveRefConstraints() {
			let { dragConstraints: e, onMeasureDragConstraints: t } = this.getProps();
			if (!Ng(e)) return !1;
			let n = Lg(e), { projection: r } = this.visualElement;
			if (!r || !r.layout) return !1;
			this.scroll = Mg(r);
			let i = jh(n, r.root, this.visualElement.getTransformPagePoint()), a = Tg(r.layout.layoutBox, r.removeElementScroll(i));
			if (t) {
				let e = t(Pf(a));
				e && (a = Nf(e));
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
			}, l = (i) => r && !(this.point && o) && Fg(i, t || n, this.currentDirection) ? e[i] : 0;
			if (this.point && !o) return this.point.release({
				x: l("x"),
				y: l("y")
			}, c).then(s);
			let u = this.constraints || {}, d = km((e) => {
				if (!Fg(e, t || n, this.currentDirection)) return;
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
				return hd(this.visualElement, e), this.releaseAxis(e, a, i, this.visualElement);
			});
			return Promise.all(d).then(s);
		}
		stopAnimation() {
			km((e) => this.getAxisMotionValue(e).stop());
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
			km((e) => {
				if (!Fg(e, n, this.currentDirection)) return;
				let t = this.getAxisMotionValue(e), { min: r, max: o } = a[e];
				t.set((t.get() || 0) + i[e] - U(r, o, .5));
			});
		}
		scalePositionWithinConstraints() {
			if (!this.visualElement.current) return;
			let { drag: e, dragConstraints: t } = this.getProps(), { projection: n } = this.visualElement;
			if (!Ng(t) || !n || !this.constraints) return;
			this.stopAnimation();
			let r = this.constraints, i = {
				x: 0,
				y: 0
			};
			km((e) => {
				let t = this.getAxisMotionValue(e).get();
				i[e] = Eg({
					min: t,
					max: t
				}, r[e]);
			});
			let { transformTemplate: a } = this.visualElement.getProps();
			this.visualElement.current.style.transform = a ? a({}, "") : "none", n.root?.updateScroll(), n.updateLayout(), this.constraints = !1, this.resolveConstraints(), km((t) => {
				let n = this.getAxisMotionValue(t);
				if (!Fg(t, e, null) || !n.get()) return;
				let { min: r, max: a } = this.constraints[t];
				n.set(U(r, a, i[t]));
			}), this.visualElement.render();
		}
		addListeners() {
			if (!this.visualElement.current) return;
			hg.set(this.visualElement, this);
			let e = this.visualElement.current, t = eg(e, "pointerdown", this.press), n, r = () => {
				let { dragConstraints: t } = this.getProps(), r = Ng(t) && Lg(t);
				r && (this.constraints = this.resolveRefConstraints(), n || (n = Pg(e, r, () => this.scalePositionWithinConstraints())));
			}, { projection: i } = this.visualElement, a = i.addEventListener("measure", r);
			i.layout || (i.root?.updateScroll(), i.updateLayout()), z.read(r);
			let o = Ah(window, "resize", () => this.scalePositionWithinConstraints()), s = i.addEventListener("didUpdate", (({ delta: e, hasLayoutChanged: t }) => {
				this.isDragging && t && (km((t) => {
					if (!Fg(t, this.getProps().drag, this.currentDirection)) return;
					let n = this.getAxisMotionValue(t);
					this.originPoint[t] += e[t].translate, n.set(n.get() + e[t].translate);
				}), this.visualElement.render());
			}));
			return () => {
				o(), t(), a(), s(), n?.();
			};
		}
		getProps() {
			let e = this.readProps(), { dragElastic: t = Ag, dragMomentum: n = !0 } = e;
			return {
				...e,
				dragElastic: t,
				dragMomentum: n
			};
		}
	}, Lg = (e) => "current" in e ? e.current : e, Rg = (e, t = 10) => Math.abs(e.y) > t ? "y" : Math.abs(e.x) > t ? "x" : null;
})), Bg, Vg, Hg = o((() => {
	J(), zg(), Bg = (e, t, n, r) => t.start($u(e, t, 0, n, r, !1)), Vg = class extends Ig {
		constructor(e, t) {
			super(e, Bg, t);
		}
	};
}));
// node_modules/motion-dom/dist/es/gestures/utils/setup.mjs
function Ug(e, t) {
	let n = $d(e), r = new AbortController();
	return [
		n,
		{
			passive: !0,
			...t,
			signal: r.signal
		},
		Yd(() => r.abort())
	];
}
var Wg = o((() => {
	ef(), Qd();
}));
// node_modules/motion-dom/dist/es/gestures/hover.mjs
function Gg(e) {
	return !(e.pointerType === "touch" || _g());
}
function Kg(e, t, n = {}) {
	t = Zd(t);
	let [r, i, a] = Ug(e, n);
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
			if (!Gg(n)) return;
			r = !1;
			let o = t(e, n);
			typeof o == "function" && (a = o, e.addEventListener("pointerleave", u, i));
		}, i), e.addEventListener("pointerdown", l, i);
	}), a;
}
var qg = o((() => {
	Qd(), yg(), Wg();
})), Jg, Yg = o((() => {
	Jg = (e, t) => t ? e === t || Jg(e, t.parentElement) : !1;
}));
// node_modules/motion-dom/dist/es/gestures/press/utils/is-keyboard-accessible.mjs
function Xg(e) {
	return Zg.has(e.tagName) || e.isContentEditable === !0;
}
var Zg, Qg = o((() => {
	Zg = /* @__PURE__ */ new Set([
		"BUTTON",
		"INPUT",
		"SELECT",
		"TEXTAREA",
		"A"
	]);
})), $g, e_ = o((() => {
	$g = /* @__PURE__ */ new WeakSet();
}));
// node_modules/motion-dom/dist/es/gestures/press/utils/keyboard.mjs
function t_(e) {
	return (t) => {
		t.key === "Enter" && e(t);
	};
}
function n_(e, t) {
	e.dispatchEvent(new PointerEvent("pointer" + t, {
		isPrimary: !0,
		bubbles: !0
	}));
}
var r_, i_ = o((() => {
	e_(), r_ = (e, t) => {
		let n = !1, r = t_(() => {
			n || $g.has(e) || (n = !0, n_(e, "down"));
		}), i = t_(() => {
			n && (n = !1, n_(e, "up"));
		});
		e.addEventListener("keydown", r, t), e.addEventListener("keyup", i, t), e.addEventListener("blur", () => {
			e.removeEventListener("keydown", r), e.removeEventListener("keyup", i), n && n_(e, "cancel");
		}, {
			...t,
			once: !0
		});
	};
}));
// node_modules/motion-dom/dist/es/gestures/press/index.mjs
function a_(e) {
	return Yh(e) && !_g();
}
function o_(e, t, n = {}) {
	t = Zd(t);
	let [r, i, a] = Ug(e, n), o = /* @__PURE__ */ new WeakMap(), s = (e) => {
		let r = e.currentTarget;
		if (!a_(e) || s_.has(e)) return;
		n.stopPropagation && s_.add(e);
		let { count: a = 1, countTimeout: s = .3, hold: c = 0, repeat: l } = n, u = R.now(), d = Un(c), f = Un(s), p = o.get(r);
		p?.expire(u_(p.event, e, c_)) ? p = void 0 : p && (Di(p.expire), o.delete(r));
		let m = p ? p.count + 1 : 1, h = m >= a, g = h && (c || l), _ = !c, v = 0, y;
		if ($g.add(r), p) y = p.handlers;
		else {
			let n = t(r, e);
			y = typeof n == "function" ? { onComplete: n } : n || {};
		}
		h && _ && y.onActive?.();
		let b = Un(l), x = d || b, S = u + x, C = !0, w = () => {
			if (i.signal.aborted) return Di(w);
			let e = Math.min(1 - (S - R.now()) / x, 1);
			C && e < 1 && (e = 0), C = !1, y.onHold?.(e), e < 1 || (_ ? y.onRepeat?.(++v) : (_ = !0, y.onActive?.()), l ? (C = !0, S += x = b) : Di(w));
		}, T = {
			...i,
			capture: !0
		}, ee = (t, n) => {
			if (Yh(t)) {
				if (window.removeEventListener("pointerup", E, T), window.removeEventListener("pointercancel", te, T), window.removeEventListener("pointermove", ne, T), r.removeEventListener("contextmenu", d_), Di(w), $g.delete(r), _g() && (n = !1), n && !h) {
					let n = R.now(), a = (e) => {
						let s = i.signal.aborted;
						if (s || e === !0 || R.now() - n > f) return Di(a), o.delete(r), s || y.onComplete?.(t, { success: !1 }), !0;
					};
					o.set(r, {
						count: m,
						event: e,
						handlers: y,
						expire: a
					}), z.update(a, !0);
				} else y.onComplete?.(t, { success: n && _ });
			}
		}, E = (e) => {
			ee(e, r === window || r === document || n.useGlobalTarget || Jg(r, e.target));
		}, te = (e) => {
			ee(e, !1);
		}, ne = (t) => {
			Yh(t) && ((l || !_) && u_(e, t, l_) || a > 1 && _g()) && te(t);
		};
		window.addEventListener("pointerup", E, T), window.addEventListener("pointercancel", te, T), (g || a > 1) && window.addEventListener("pointermove", ne, T), g && (z.update(w, !0), r.addEventListener("contextmenu", d_, {
			...i,
			passive: !1
		}));
	};
	return r.forEach((e) => {
		(n.useGlobalTarget ? window : e).addEventListener("pointerdown", s, i), Gd(e) && (e.addEventListener("focus", () => r_(e, i), i), !Xg(e) && !e.hasAttribute("tabindex") && (e.tabIndex = 0));
	}), a;
}
var s_, c_, l_, u_, d_, f_ = o((() => {
	L(), ki(), Ar(), Qd(), Kd(), yg(), Yg(), Xh(), Wg(), Qg(), i_(), e_(), s_ = /* @__PURE__ */ new WeakSet(), c_ = 100, l_ = 8, u_ = (e, t, n) => Math.hypot(e.clientX - t.clientX, e.clientY - t.clientY) > n, d_ = (e) => e.preventDefault();
}));
// node_modules/motion-dom/dist/es/render/feature-definitions.mjs
function p_(e) {
	h_ = e;
}
function m_() {
	return h_;
}
var h_, g_ = o((() => {
	h_ = {};
}));
// node_modules/motion-dom/dist/es/render/utils/is-animation-controls.mjs
function __(e) {
	return typeof e == "object" && !!e && typeof e.start == "function";
}
// node_modules/motion-dom/dist/es/render/utils/is-variant-label.mjs
function v_(e) {
	return typeof e == "string" || Array.isArray(e);
}
var y_, b_, x_ = o((() => {
	y_ = [
		"animate",
		"whileInView",
		"whileFocus",
		"whileHover",
		"whileTap",
		"whileDrag",
		"whilePinch",
		"exit"
	], b_ = /* @__PURE__ */ ["initial"].concat(y_);
}));
// node_modules/motion-dom/dist/es/render/utils/is-controlling-variants.mjs
function S_(e) {
	if (__(e.animate)) return !0;
	for (let t = 0; t < b_.length; t++) if (v_(e[b_[t]])) return !0;
	return !1;
}
function C_(e) {
	return !!(S_(e) || e.variants);
}
var w_ = o((() => {
	x_();
}));
// node_modules/motion-dom/dist/es/render/utils/motion-values.mjs
function T_(e, t, n) {
	for (let r in t) {
		let i = t[r], a = n[r];
		if (dd(i)) e.addValue(r, i);
		else if (dd(a)) e.addValue(r, pu(i, { owner: e }));
		else if (a !== i) {
			if (e.hasValue(r)) {
				let t = e.getValue(r);
				t.liveStyle === !0 ? t.jump(i) : t.hasAnimated || t.set(i);
			} else {
				let t = e.getStaticValue(r);
				e.addValue(r, pu(t === void 0 ? i : t, { owner: e }));
			}
		}
	}
	for (let r in n) t[r] === void 0 && e.removeValue(r);
	return t;
}
var E_ = o((() => {
	vu(), fd();
})), D_, O_, k_ = o((() => {
	L(), df(), bl(), Mo(), Bf(), of(), Na(), Ac(), fd(), g_(), Wd(), w_(), Pc(), E_(), Gh(), Hh(), ki(), D_ = [
		"AnimationStart",
		"AnimationComplete",
		"Update",
		"BeforeLayoutMeasure",
		"LayoutMeasure",
		"LayoutAnimationStart",
		"LayoutAnimationComplete"
	], O_ = class extends uf {
		scrapeMotionValuesFromProps(e, t, n) {
			return {};
		}
		constructor({ parent: e, props: t, presenceContext: n, reducedMotionConfig: r, skipAnimations: i, blockInitialAnimation: a, visualState: o }, s = {}) {
			super(), this.children = /* @__PURE__ */ new Set(), this.shouldReduceMotion = null, this.shouldSkipAnimations = !1, this.features = {}, this.prevMotionValues = {}, this.events = {}, this.propEventSubscriptions = {}, this.scheduleRender = () => {
				this.current && (this.requestFlush(), this.isAllPending = !0);
			}, this.notifyUpdate = () => this.notify("Update", this.latestValues), this.renderNow = () => this.render();
			let { latestValues: c, motionValues: l } = o;
			this.latestValues = c, this.baseTarget = { ...c }, this.initialValues = t.initial ? { ...c } : {}, this.parent = e, this.props = t, this.presenceContext = n, this.depth = e ? e.depth + 1 : 0, this.reducedMotionConfig = r, this.skipAnimationsConfig = i, this.options = s, this.blockInitialAnimation = !!a, this.isControllingVariants = S_(t), this.isVariantNode = C_(t), this.isVariantNode && (this.variantChildren = /* @__PURE__ */ new Set()), this.manuallyAnimateOnMount = !!(e && e.current);
			let u = this.scrapeMotionValuesFromProps(t, {}, this);
			for (let e in u) {
				let t = u[e];
				e !== "willChange" && c[e] !== void 0 && dd(t) && (l && t.get() !== l[e] ? c[e] = t.get() : t.set(c[e]));
			}
		}
		mount(e) {
			let t = this.presenceContext;
			if (this.hasBeenMounted && t?.isPresent !== !1 && !t?.keepValuesOnRemount) for (let e in this.initialValues) this.values.get(e)?.jump(this.initialValues[e]), this.latestValues[e] = this.initialValues[e];
			if (this.current = e, Ud.set(e, this), this.projection?.instance || this.projection?.mount(e), this.isVariantNode && !this.isControllingVariants) {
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
			this.shouldReduceMotion = n !== "never" && (n === "always" || (Vh.current || Uh(), Bh.current)), this.shouldSkipAnimations = this.skipAnimationsConfig ?? !1, this.parent?.addChild(this), this.update(this.props, this.presenceContext), this.hasBeenMounted = !0;
		}
		unmount() {
			this.projection?.unmount(), Di(this.notifyUpdate);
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
			if (n?.bind && yl.has(e) && this.current instanceof HTMLElement) {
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
			this.props.onUpdate && z.preRender(this.notifyUpdate), this.projection && Nc.has(e) && (this.projection.isTransformDirty = !0);
		}
		sortNodePosition(e) {
			return !this.current || !e.current || !this.sortInstanceNodePosition || this.type !== e.type ? 0 : this.sortInstanceNodePosition(this.current, e.current);
		}
		updateFeatures() {
			let e = "animation";
			for (e in h_) {
				let t = h_[e];
				if (!t) continue;
				let { isEnabled: n, Feature: r } = t;
				if (!this.features[e] && r && n(this.props) && (this.features[e] = new r(this)), this.features[e]) {
					let t = this.features[e];
					t.isMounted ? t.update() : (t.mount(), t.isMounted = !0);
				}
			}
		}
		measureViewportBox() {
			return this.current ? this.measureInstanceViewportBox(this.current, this.props) : af();
		}
		update(e, t) {
			let { transformTemplate: n, onUpdate: r } = this.props;
			(e.transformTemplate || n) && this.current && (this.requestFlush(), this.queueAll()), (e.transformTemplate && !n || e.onUpdate && !r) && Ao.get(this.current)?.demote(), this.prevProps = this.props, this.props = e, this.prevPresenceContext = this.presenceContext, this.presenceContext = t;
			for (let t = 0; t < D_.length; t++) {
				let n = D_[t], r = e["on" + n];
				this.propEventSubscriptions[n]?.(), this.propEventSubscriptions[n] = r ? this.on(n, r) : void 0;
			}
			this.prevMotionValues = T_(this, this.scrapeMotionValuesFromProps(e, this.prevProps || {}, this), this.prevMotionValues), this.handleChildMotionValue?.();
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
			return n != null && (typeof n == "string" && (On(n) || Mn(n)) ? n = parseFloat(n) : typeof n != "number" && !Ma.test(n) && Ma.test(t) && (n = Ec(e, t)), this.setBaseTarget(e, dd(n) ? n.get() : n)), dd(n) ? n.get() : n;
		}
		setBaseTarget(e, t) {
			this.baseTarget[e] = t;
		}
		on(e, t) {
			return (this.events[e] || (this.events[e] = new Vn())).add(t);
		}
		notify(e, ...t) {
			this.events[e]?.notify(...t);
		}
		scheduleRenderMicrotask() {
			zf.render(this.renderNow);
		}
	};
})), A_, j_ = o((() => {
	fd(), Hd(), bf(), k_(), A_ = class extends O_ {
		constructor(e, t) {
			super(e, t), this.KeyframeResolver = Vd;
		}
		sortInstanceNodePosition(e, t) {
			return e.compareDocumentPosition(t) & 2 ? 1 : -1;
		}
		getBaseTargetFromProps(e, t) {
			let n = e.style;
			return n ? n[t] : void 0;
		}
		queueAll(e) {
			super.queueAll(e), this.props.transformTemplate && this.queue(hf(this.current, this));
		}
		flush() {
			this.projection?.prepareFlush(this), super.flush(), this.current && this.projection?.applyProjectionStyles(this.current.style, this.props.style);
		}
		handleChildMotionValue() {
			this.childSubscription && (this.childSubscription(), delete this.childSubscription);
			let { children: e } = this.props;
			dd(e) && (this.childSubscription = e.on("change", (e) => {
				this.current && (this.current.textContent = `${e}`);
			}));
		}
	};
})), M_, N_ = o((() => {
	M_ = class {
		constructor(e) {
			this.isMounted = !1, this.node = e;
		}
		update() {}
	};
}));
// node_modules/motion-dom/dist/es/render/utils/is-forced-motion-value.mjs
function P_(e, { layout: t, layoutId: n }) {
	return Nc.has(e) || e.startsWith("origin") || (t || n !== void 0) && (!!Hf[e] || e === "opacity");
}
var F_ = o((() => {
	Pc(), Uf();
}));
// node_modules/motion-dom/dist/es/render/html/utils/scrape-motion-values.mjs
function I_(e, t, n) {
	let r = e.style, i = t?.style, a = {};
	if (!r) return a;
	for (let t in r) (dd(r[t]) || i && dd(i[t]) || P_(t, e) || n?.getValue(t)?.liveStyle !== void 0) && (a[t] = r[t]);
	return a;
}
var L_ = o((() => {
	fd(), F_();
}));
// node_modules/motion-dom/dist/es/render/html/HTMLVisualElement.mjs
function R_(e) {
	return window.getComputedStyle(e);
}
var z_, B_ = o((() => {
	Bi(), Pc(), vc(), Lf(), j_(), bf(), L_(), z_ = class extends A_ {
		constructor(e, t) {
			super(e, t), this.type = "html", this.bind = vf;
		}
		mount(e) {
			super.mount(e);
		}
		readValueFromInstance(e, t) {
			if (Nc.has(t)) return this.projection?.isProjecting ? rc(t) : _c(e, t);
			{
				let n = R_(e), r = (Ii(t) ? n.getPropertyValue(t) : n[t]) || 0;
				return typeof r == "string" ? r.trim() : r;
			}
		}
		measureInstanceViewportBox(e, { transformPagePoint: t }) {
			return If(e, t);
		}
		scrapeMotionValuesFromProps(e, t, n) {
			return I_(e, t, n);
		}
	};
}));
// node_modules/motion-dom/dist/es/render/svg/utils/scrape-motion-values.mjs
function V_(e, t, n) {
	let r = I_(e, t, n);
	for (let n in e) if (n !== "children" && (dd(e[n]) || dd(t[n]))) {
		let t = Mc.indexOf(n) === -1 ? n : "attr" + n.charAt(0).toUpperCase() + n.substring(1);
		r[t] = e[n];
	}
	return r;
}
var H_ = o((() => {
	fd(), Pc(), L_();
})), U_, W_ = o((() => {
	Pc(), of(), Mf(), j_(), vc(), H_(), U_ = class extends A_ {
		constructor(e, t) {
			super(e, t), this.type = "svg", this.measureInstanceViewportBox = af, this.bind = Af;
		}
		getBaseTargetFromProps(e, t) {
			return Nc.has(t) ? super.getBaseTargetFromProps(e, t) ?? rc(t) : e[t];
		}
		getDefaultValue(e) {
			return Nc.has(e) ? this.latestValues[e] ?? rc(e) : void 0;
		}
		readValueFromInstance(e, t) {
			return jf(e, t);
		}
		scrapeMotionValuesFromProps(e, t, n) {
			return V_(e, t, n);
		}
	};
}));
// node_modules/motion-dom/dist/es/render/utils/shallow-compare.mjs
function G_(e, t) {
	if (!Array.isArray(t)) return !1;
	let n = t.length;
	if (n !== e.length) return !1;
	for (let r = 0; r < n; r++) if (t[r] !== e[r]) return !1;
	return !0;
}
// node_modules/motion-dom/dist/es/render/utils/animation-state.mjs
function K_(e) {
	let t = (t) => Promise.all(t.map(({ animation: t, options: n }) => Dd(e, t, n))), n = J_(), r = !0, i = !1;
	function a(a) {
		let { props: o, parent: s, manuallyAnimateOnMount: c } = e, { initial: l } = o, u = r || i, d = [], f = (t = l) => typeof t != "boolean" && nd(e, Array.isArray(t) ? t[0] : t, e.presenceContext?.custom) || void 0, p, m = {}, h = 1e400, g = e;
		do
			g = g.props.inherit !== !1 && g.parent;
		while (g && !g.isControllingVariants);
		let _ = u && Z_(f(l ?? (g && g.props.initial))?.transition);
		if (Y_.forEach((t, r) => {
			let i = n[t], l = o[t], f = g && g.props[t], v = l === void 0 ? v_(f) || f === !1 ? f : void 0 : l, y = v_(v), b = t === a ? i.isActive : null, x = y && l === void 0 && !(u && c);
			if (i.protectedKeys = m, !i.isActive && b === null || !v && !i.prevProp || __(v) || typeof v == "boolean") return;
			if (b === !1 && (h = r), t === "exit" && i.isActive && b !== !0) {
				m = {
					...m,
					...i.prevResolvedValues
				};
				return;
			}
			let S = q_(i.prevProp, v), C = S || y && (b && !x || r > h), w = !1, T = Array.isArray(v) ? v : [v], ee = {}, E;
			if (b !== !1) for (let n of T) {
				let { transition: r, transitionEnd: i, ...a } = nd(e, n, rd(e, t)) || {};
				Object.assign(ee, a, i), E = Z_(r) || E;
			}
			let { prevResolvedValues: te } = i;
			i.protectedKeys = { ...m };
			for (let t in {
				...te,
				...ee
			}) {
				if (t in m) continue;
				let n = ee[t], r = te[t], a = Array.isArray(n) && Array.isArray(r) ? !G_(n, r) || S : n !== r, o;
				if (a && n == null) p || (p = /* @__PURE__ */ new Map()), p.has(t) || p.set(t, i.prevOut);
				else if (a || n !== void 0 && p?.has(t)) {
					C = !0, o = p?.get(t) || _, p?.delete(t) && (w = !0), i.needsAnimating[t] = !0;
					let n = e.getValue(t);
					n && (n.liveStyle = !1);
				} else i.protectedKeys[t] = !0;
				i.out[t] = o;
			}
			if (i.prevProp = v, i.prevResolvedValues = ee, i.prevOut = E, i.isActive && (m = {
				...m,
				...ee
			}), C && (!(x && S) || w)) for (let n of T) {
				let r = { type: t };
				if (typeof n == "string" && u && c && s?.enteringChildren) {
					let t = nd(s, n)?.transition?.delayChildren;
					r.delay = uu(s.enteringChildren, e, t);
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
				t[a] = (c === void 0 ? u !== void 0 && !dd(u) ? u : e.initialValues[a] === void 0 ? e.baseTarget[a] : void 0 : c) ?? null;
			}), r && (t.transition = r), d.push({ animation: t });
		}
		let v = u && e.blockInitialAnimation || r && !c && (o.initial === !1 || o.initial === o.animate);
		return r = i = !1, !v && d.length ? t(d) : Promise.resolve();
	}
	function o(t, r) {
		if (n[t].isActive === r) return Promise.resolve();
		e.variantChildren?.forEach((e) => e.animationState?.setActive(t, r)), n[t].isActive = r;
		let i = a(t);
		for (let e in n) n[e].protectedKeys = X_;
		return i;
	}
	return {
		animateVisualElement: Dd,
		setTarget: ld,
		animateChanges: a,
		setActive: o,
		setAnimateFunction: (n) => {
			t = n(e);
		},
		getState: () => n,
		reset: () => {
			n = J_(), i = !0;
		}
	};
}
function q_(e, t) {
	return typeof t == "string" ? t !== e : Array.isArray(t) ? !G_(t, e) : !1;
}
function J_() {
	let e = {};
	for (let t of y_) e[t] = {
		isActive: t === "animate",
		protectedKeys: X_,
		needsAnimating: {},
		prevResolvedValues: X_,
		out: {}
	};
	return e;
}
var Y_, X_, Z_, Q_ = o((() => {
	Od(), fu(), fd(), id(), ud(), x_(), Y_ = /* @__PURE__ */ [...y_].reverse(), X_ = {}, Z_ = (e) => e?.out === !0 ? e : e?.out;
}));
// node_modules/motion-dom/dist/es/render/utils/build-props.mjs
function $_(e, t, n, r) {
	let i = {}, a = {
		style: Object.create(e1),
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
	n.transformTemplate && hf(a, o);
	for (let e in o.shared) o.shared[e]();
	return a;
}
var e1, t1 = o((() => {
	bf(), e1 = { setProperty(e, t) {
		this[e] = t;
	} };
})), n1, r1 = o((() => {
	bf(), Mf(), Cf(), n1 = (e, t, n) => (e.tagName === "svg" ? n !== "viewBox" : Sf.includes(n)) ? gf(e, t, n) : kf(e, t, n);
})), i1 = o((() => {
	Ar(), L(), Qs(), bo(), nc(), el(), ou(), Ir(), ko(), Do(), cu(), Ml(), fu(), vu(), Yu(), Mu(), q(), ku(), Bi(), Fu(), J(), wd(), Od(), Ed(), vd(), bd(), yi(), po(), _i(), Ur(), Gr(), Hd(), Ra(), gl(), vl(), Al(), Br(), bl(), X(), Pc(), _s(), ki(), bf(), Mf(), df(), Lf(), Wd(), Jd(), Qd(), Mo(), Ef(), Ti(), Bf(), Dr(), Q(), zh(), lp(), vc(), Gh(), Hh(), ef(), Jh(), Co(), Hg(), zg(), gg(), yg(), xg(), qg(), dg(), jg(), f_(), Qg(), mg(), Yg(), Xh(), Mr(), od(), Gf(), oo(), Kd(), Xf(), ro(), Wa(), $a(), qa(), ec(), go(), tp(), fd(), ha(), ia(), pa(), na(), Na(), Fd(), Cc(), Tc(), cl(), ol(), Gi(), da(), Md(), Ac(), nl(), gd(), md(), ep(), j_(), N_(), B_(), of(), k_(), W_(), g_(), Q_(), x_(), w_(), F_(), E_(), id(), ud(), Pp(), qp(), em(), mm(), Nh(), ym(), wm(), Om(), gp(), tg(), $h(), jm(), Nm(), qf(), Qf(), kh(), Fh(), Lh(), Fm(), gm(), ml(), t1(), r1(), L_(), Cf(), H_(), xi(), Uf();
}));
// node_modules/framer-motion/dist/es/motion/features/definitions.mjs
i1();
var a1 = !1;
function o1(e) {
	return !!this[e];
}
function s1() {
	if (a1) return m_();
	let e = {
		animation: ["variants", ...y_],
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
		t[n] = { isEnabled: (e) => r.some(o1, e) };
	}
	return p_(t), a1 = !0, t;
}
// node_modules/framer-motion/dist/es/motion/features/load-features.mjs
function c1(e) {
	let t = s1();
	for (let n in e) t[n] = {
		...t[n],
		...e[n]
	};
}
// node_modules/framer-motion/dist/es/motion/features/animation/exit.mjs
i1();
var l1 = 0, u1 = class extends M_ {
	constructor() {
		super(...arguments), this.id = l1++;
	}
	update() {
		let { presenceContext: e, animationState: t } = this.node;
		if (!e || !t) return;
		this.stop || (this.stop = e.register?.(this.id, this.node));
		let { isPresent: n, onExitComplete: r } = e;
		if (n === !this.exit) return;
		if (n) {
			if (this.exit === !0) {
				let { initial: e } = this.node.getProps();
				if (e && !Array.isArray(e)) {
					let { transition: t, transitionEnd: n, ...r } = nd(this.node, e) || {};
					for (let e in r) this.node.getValue(e)?.jump(r[e]);
				}
				this.node.blockInitialAnimation = !1, t.reset(), t.animateChanges();
			} else t.setActive("exit", !1);
			this.exit = void 0;
			return;
		}
		let i = this.exit = t.setActive("exit", !0);
		r && i.then(() => {
			this.exit === i && (this.exit = !0, r(this.id));
		});
	}
	mount() {
		this.update();
	}
	unmount() {
		this.stop?.(), this.stop = void 0;
	}
}, d1 = !1, f1 = () => {
	d1 || (d1 = !0, c1({ exit: { Feature: u1 } }));
}, p1 = /* @__PURE__ */ (0, b.createContext)({
	transformPagePoint: (e) => e,
	isStatic: !1,
	reducedMotion: "never"
});
// node_modules/framer-motion/dist/es/utils/use-composed-ref.mjs
function m1(e, t) {
	if (typeof e == "function") return e(t);
	e != null && (e.current = t);
}
function h1(...e) {
	return (t) => {
		let n = !1, r = e.map((e) => {
			let r = m1(e, t);
			return !n && typeof r == "function" && (n = !0), r;
		});
		if (n) return () => {
			for (let t = 0; t < r.length; t++) {
				let n = r[t];
				typeof n == "function" ? n() : m1(e[t], null);
			}
		};
	};
}
function g1(...e) {
	return b.useCallback(h1(...e), e);
}
// node_modules/framer-motion/dist/es/components/AnimatePresence/PopChild.mjs
i1();
var _1 = (e) => {
	let { width: t, height: n } = e?.getBoundingClientRect() || {};
	return [t / e?.offsetWidth || 1, n / e?.offsetHeight || 1];
}, v1 = (e) => {
	let { left: t, top: n } = e.getBoundingClientRect(), r = e;
	for (; r = r.parentElement || r.parentNode?.host;) {
		let { scrollLeft: e, scrollTop: i } = r;
		if (e || i) {
			let [a, o] = _1(r);
			t += e * a, n += i * o;
		}
		if (getComputedStyle(r).position === "fixed") break;
	}
	let [i, a] = _1(e.offsetParent);
	return [t / i, n / a];
}, y1 = class extends b.Component {
	getSnapshotBeforeUpdate(e) {
		let t = this.props.getElement();
		if (Gd(t) && e.isPresent && !this.props.isPresent && this.props.pop !== !1) {
			let e = t.offsetParent, n = Gd(e) && e.offsetWidth || 0, r = Gd(e) && e.offsetHeight || 0, i = getComputedStyle(t), a = this.props.sizeRef.current;
			a.height = parseFloat(i.height), a.width = parseFloat(i.width), a.top = t.offsetTop, a.left = t.offsetLeft, a.right = n - a.width - a.left, a.bottom = r - a.height - a.top, a.direction = i.direction, a.point = v1(t);
		}
		return null;
	}
	componentDidUpdate() {}
	render() {
		return this.props.children;
	}
};
function b1({ children: e, isPresent: t, anchorX: n, anchorY: r, root: i, pop: a, popNode: o }) {
	let s = (0, b.useId)(), c = (0, b.useRef)(null), l = (0, b.useRef)({
		width: 0,
		height: 0,
		top: 0,
		left: 0,
		right: 0,
		bottom: 0,
		direction: "ltr"
	}), { nonce: u } = (0, b.useContext)(p1), d = g1(c, a === !1 ? void 0 : e.props?.ref ?? e?.ref), f = () => c.current || o?.current?.current, p = (e) => {
		let { width: t, height: i, top: a, left: o, right: c, bottom: u, direction: d } = l.current, f = d === "rtl", p = n === "left" ? f ? `right:${c}` : `left:${o}` : f ? `left:${o}` : `right:${c}`, m = r === "bottom" ? `bottom:${u}` : `top:${a}`;
		e?.insertRule(`[data-motion-pop-id="${s}"]{position:absolute!important;width:${t}px!important;height:${i}px!important;${p}px!important;${m}px!important}`);
	};
	return (0, b.useInsertionEffect)(() => {
		let { width: e, height: n } = l.current, r = f();
		if (t || !r) return;
		let o = r.hasAttribute("inert"), c = () => {
			o || r.removeAttribute("inert");
		};
		if (r.setAttribute("inert", ""), a === !1 || !e || !n) return c;
		r.dataset.motionPopId = s;
		let d = r.ownerDocument, m = d.createElement("style");
		u && (m.nonce = u);
		let h = i ?? d.head;
		h.appendChild(m), p(m.sheet);
		let g = 0, _ = 0;
		return zf.setup(() => {
			let [e, t] = v1(r);
			g = l.current.point[0] - e, _ = l.current.point[1] - t;
		}), zf.read(() => {
			let { sheet: e } = m;
			if (!e || !g && !_) return;
			let t = l.current;
			t.left += g, t.right -= g, t.top += _, t.bottom -= _, e.deleteRule(0), p(e);
		}), () => {
			c(), r.removeAttribute("data-motion-pop-id"), h.contains(m) && h.removeChild(m);
		};
	}, [t]), (0, P.jsx)(y1, {
		isPresent: t,
		getElement: f,
		sizeRef: l,
		pop: a,
		children: a === !1 ? e : b.cloneElement(e, { ref: d })
	});
}
// node_modules/framer-motion/dist/es/components/AnimatePresence/PresenceChild.mjs
bn();
var x1 = ({ children: e, initial: t, isPresent: n, onExitComplete: r, custom: i, presenceAffectsLayout: a, mode: o, anchorX: s, anchorY: c, root: l }) => {
	f1();
	let u = gn(S1), d = (0, b.useId)(), f = (0, b.useRef)(), p = (0, b.useRef)(n), m = (0, b.useRef)(r);
	_n(() => {
		p.current = n, m.current = r;
	});
	let h = !0, g = (0, b.useMemo)(() => (h = !1, {
		id: d,
		initial: t,
		isPresent: n,
		custom: i,
		onExitComplete: (e) => {
			u.set(e, !0);
			for (let e of u.values()) if (!e) return;
			r && r();
		},
		register: (e, t) => (u.set(e, !1), t && t.parent?.presenceContext?.id !== d && (f.current = t), () => {
			u.delete(e), !p.current && !u.size && m.current?.();
		})
	}), [
		n,
		u,
		r
	]);
	return a && h && (g = { ...g }), (0, b.useMemo)(() => {
		u.forEach((e, t) => u.set(t, !1));
	}, [n]), b.useEffect(() => {
		!n && !u.size && r && r();
	}, [n]), e = (0, P.jsx)(b1, {
		pop: o === "popLayout",
		isPresent: n,
		anchorX: s,
		anchorY: c,
		root: l,
		popNode: f,
		children: e
	}), (0, P.jsx)(yn.Provider, {
		value: g,
		children: e
	});
};
function S1() {
	return /* @__PURE__ */ new Map();
}
// node_modules/framer-motion/dist/es/components/AnimatePresence/use-presence.mjs
function C1(e = !0) {
	let t = (0, w1.useContext)(yn);
	if (t === null) return [!0, null];
	let { isPresent: n, onExitComplete: r, register: i } = t, a = (0, w1.useId)();
	(0, w1.useEffect)(() => {
		if (e) return i(a);
	}, [e]);
	let o = (0, w1.useCallback)(() => e && r && r(a), [
		a,
		r,
		e
	]);
	return !n && r ? [!1, o] : [!0];
}
var w1, T1 = o((() => {
	w1 = /* @__PURE__ */ u(f(), 1), bn();
})), E1 = (e) => e.key || "";
function D1(e) {
	let t = [];
	return b.Children.forEach(e, (e) => {
		(0, b.isValidElement)(e) && t.push(e);
	}), t;
}
hn(), T1();
var O1 = ({ children: e, custom: t, initial: n = !0, onExitComplete: r, presenceAffectsLayout: i = !0, mode: a = "sync", propagate: o = !1, anchorX: s = "left", anchorY: c = "top", root: l }) => {
	let [u, d] = C1(o), f = (0, b.useMemo)(() => D1(e), [e]), p = o && !u ? [] : f.map(E1), m = (0, b.useRef)(!0), h = gn(() => /* @__PURE__ */ new Map()), g = (0, b.useRef)(/* @__PURE__ */ new Set()), [_, v] = (0, b.useState)(f), [y, x] = (0, b.useState)(f);
	_n(() => {
		o && !u && !y.length && d?.();
	}, [
		u,
		o,
		y.length,
		d
	]);
	let S = (0, b.useRef)();
	(0, b.useEffect)(() => () => {
		let e = S.current;
		S.current = void 0, e?.();
	}, [y]), _n(() => {
		m.current = !1;
		for (let e = 0; e < y.length; e++) {
			let t = E1(y[e]);
			p.includes(t) ? (h.delete(t), g.current.delete(t)) : h.get(t) !== !0 && h.set(t, !1);
		}
	}, [
		y,
		p.length,
		p.join("-")
	]);
	let C = [];
	if (f !== _) {
		let e = [...f], t = 0;
		for (let n of y) {
			let r = p.indexOf(E1(n));
			r === -1 ? (e.splice(t++, 0, n), C.push(n)) : t = r + C.length + 1;
		}
		return C.every((e) => h.get(E1(e))) ? e = f : a === "wait" && (e = C), x(D1(e)), v(f), null;
	}
	let { forceRender: w } = (0, b.useContext)(mn);
	return (0, P.jsx)(P.Fragment, { children: y.map((e) => {
		let _ = E1(e), b = o && !u ? !1 : f === y || p.includes(_);
		return (0, P.jsx)(x1, {
			isPresent: b,
			initial: !m.current || n ? void 0 : !1,
			custom: t,
			presenceAffectsLayout: i,
			mode: a,
			root: l,
			onExitComplete: b ? void 0 : () => {
				if (g.current.has(_)) return;
				if (h.has(_)) g.current.add(_), h.set(_, !0);
				else return;
				let e = !0;
				h.forEach((t) => {
					t || (e = !1);
				}), e && (w?.(), v([]), o && d?.(), S.current = r);
			},
			anchorX: s,
			anchorY: c,
			children: e
		}, _);
	}) });
}, k1 = /* @__PURE__ */ (0, b.createContext)({ strict: !1 });
// node_modules/framer-motion/dist/es/components/MotionConfig/index.mjs
i1();
function A1({ children: e, ...t }) {
	let n = (0, b.useContext)(p1);
	t = {
		...n,
		...t
	}, t.transition = Au(t.transition, n.transition), t.isStatic = gn(() => t.isStatic);
	let r = (0, b.useMemo)(() => t, [
		JSON.stringify(t.transition),
		t.transformPagePoint,
		t.reducedMotion,
		t.skipAnimations,
		t.isValidProp
	]);
	return (0, P.jsx)(p1.Provider, {
		value: r,
		children: e
	});
}
// node_modules/framer-motion/dist/es/context/MotionContext/index.mjs
var j1 = /* @__PURE__ */ (0, b.createContext)({});
// node_modules/framer-motion/dist/es/context/MotionContext/utils.mjs
i1();
function M1(e, t) {
	if (S_(e)) {
		let { initial: t, animate: n } = e;
		return {
			initial: t === !1 || v_(t) ? t : void 0,
			animate: v_(n) ? n : void 0
		};
	}
	return e.inherit === !1 ? {} : t;
}
// node_modules/framer-motion/dist/es/context/MotionContext/create.mjs
function N1(e) {
	let { initial: t, animate: n } = M1(e, (0, b.useContext)(j1));
	return (0, b.useMemo)(() => ({
		initial: t,
		animate: n
	}), [P1(t), P1(n)]);
}
function P1(e) {
	return Array.isArray(e) ? e.join(" ") : e;
}
// node_modules/framer-motion/dist/es/render/html/use-props.mjs
i1();
function F1(e, t, n) {
	for (let r in t) !dd(t[r]) && !P_(r, n) && (e[r] = t[r]);
}
function I1(e, t) {
	return (0, b.useMemo)(() => ({ ...$_(gf, t, e).style }), [t]);
}
function L1(e, t) {
	let n = e.style || {}, r = {};
	return F1(r, n, e), Object.assign(r, I1(e, t)), r;
}
function R1(e, t) {
	let n = {}, r = L1(e, t);
	return e.drag && e.dragListener !== !1 && (n.draggable = !1, r.userSelect = r.WebkitUserSelect = r.WebkitTouchCallout = "none", r.touchAction = e.drag === !0 ? "none" : `pan-${e.drag === "x" ? "y" : "x"}`), e.tabIndex === void 0 && (e.onTap || e.onTapStart || e.whileTap) && (n.tabIndex = 0), n.style = r, n;
}
// node_modules/framer-motion/dist/es/render/svg/use-props.mjs
i1();
function z1(e, t, n, r) {
	let i = (0, b.useMemo)(() => {
		let { attrs: n, style: i } = $_(n1, t, e, r);
		return {
			...n,
			style: { ...i }
		};
	}, [t]);
	if (e.style) {
		let t = {};
		return F1(t, e.style, e), {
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
var B1 = /* @__PURE__ */ new Set(/* @__PURE__ */ "animate.exit.variants.initial.style.values.transition.transformTemplate.custom.inherit.onBeforeLayoutMeasure.onAnimationStart.onAnimationComplete.onUpdate.onDragStart.onDrag.onDragEnd.onMeasureDragConstraints.onDirectionLock.onDragTransitionEnd._dragX._dragY.onHoverStart.onHoverEnd.onViewportEnter.onViewportLeave.globalTapTarget.tap.propagate.ignoreStrict.viewport.pinch".split("."));
function V1(e) {
	return e.startsWith("while") || e.startsWith("drag") && e !== "draggable" || e.startsWith("layout") || e.startsWith("onTap") || e.startsWith("onPan") || e.startsWith("onLayout") || B1.has(e);
}
// node_modules/framer-motion/dist/es/render/dom/utils/filter-props.mjs
i1();
function H1(e, t) {
	return e.startsWith("on") ? !V1(e) : t?.(e) ?? !V1(e);
}
function U1(e, t, n, r) {
	let i = {};
	for (let a in e) a === "values" && typeof e.values == "object" || dd(e[a]) || (a === "fx" ? e.fx && (i.fx = "") : (H1(a, r) || n === !0 && V1(a) || !t && !V1(a) || e.draggable && a.startsWith("onDrag")) && (i[a] = e[a]));
	return i;
}
// node_modules/framer-motion/dist/es/render/svg/lowercase-elements.mjs
var W1 = [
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
function G1(e) {
	return typeof e != "string" || e.includes("-") ? !1 : !!(W1.indexOf(e) > -1 || /[A-Z]/u.test(e));
}
// node_modules/framer-motion/dist/es/render/dom/use-render.mjs
i1();
function K1(e, t, n, { latestValues: r }, i, a = !1, o, s) {
	let c = (o ?? G1(e) ? z1 : R1)(t, r, i, e), l = U1(t, typeof e == "string", a, s), { children: u } = t, d = (0, b.useMemo)(() => dd(u) ? u.get() : u, [u]);
	return (0, b.createElement)(e, e === b.Fragment ? { children: d } : {
		...l,
		...c,
		ref: n,
		children: d
	});
}
i1(), bn();
function q1({ scrapeMotionValuesFromProps: e }, t, n, r) {
	let i = {};
	return {
		latestValues: J1(t, n, r, e, i),
		motionValues: i
	};
}
function J1(e, t, n, r, i) {
	let a = {}, o = r(e, {});
	for (let e in o) a[e] = i[e] = Zf(o[e]);
	let { initial: s, animate: c } = e, l = S_(e), u = C_(e);
	t && u && !l && e.inherit !== !1 && (s === void 0 && (s = t.initial), c === void 0 && (c = t.animate));
	let d = n ? n.initial === !1 : !1;
	d = d || s === !1;
	let f = d ? c : s;
	if (f && typeof f != "boolean" && !__(f)) {
		let t = Array.isArray(f) ? f : [f];
		for (let n = 0; n < t.length; n++) {
			let r = td(e, t[n]);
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
var Y1 = (e) => (t, n) => {
	let r = (0, b.useContext)(j1), i = (0, b.useContext)(yn), a = () => q1(e, t, r, i);
	return n ? a() : gn(a);
};
// node_modules/framer-motion/dist/es/render/html/use-html-visual-state.mjs
i1();
var X1 = /*@__PURE__*/ Y1({ scrapeMotionValuesFromProps: I_ });
// node_modules/framer-motion/dist/es/render/svg/use-svg-visual-state.mjs
i1();
var Z1 = /*@__PURE__*/ Y1({ scrapeMotionValuesFromProps: V_ });
// node_modules/framer-motion/dist/es/utils/is-shallow-equal.mjs
function Q1(e, t, n = (e, t) => e === t) {
	if (e === t) return !0;
	let r = e?.constructor;
	if (!t || r !== t.constructor || r !== Object && r !== Array) return !1;
	let i = 0;
	for (let r in t) if (i++, !n(e[r], t[r])) return !1;
	for (let t in e) i--;
	return !i;
}
// node_modules/framer-motion/dist/es/motion/utils/symbol.mjs
var $1 = /* @__PURE__ */ Symbol.for("motionComponentSymbol");
// node_modules/framer-motion/dist/es/motion/utils/use-motion-ref.mjs
function e0(e, t, n) {
	let r = (0, b.useRef)(n);
	(0, b.useInsertionEffect)(() => {
		r.current = n;
	});
	let i = (0, b.useRef)(null);
	return (0, b.useCallback)((n) => {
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
var t0, n0, r0 = o((() => {
	t0 = /* @__PURE__ */ u(f(), 1), n0 = /* @__PURE__ */ (0, t0.createContext)({});
}));
i1(), bn(), r0();
function i0(e, t, n, r, i, a) {
	let { visualElement: o, project: s } = (0, b.useContext)(j1), c = (0, b.useContext)(k1), l = (0, b.useContext)(yn), u = (0, b.useContext)(p1), d = u.reducedMotion, f = u.skipAnimations, p = (0, b.useRef)(null), m = (0, b.useRef)(!1);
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
	let h = p.current, g = (0, b.useContext)(n0);
	h && i && (h.type === "html" || h.type === "svg") && (s?.(), i.create(h, n, g)), (0, b.useInsertionEffect)(() => {
		h && h.props !== n && h.update(n, l);
	});
	let _ = n[_d], v = (0, b.useRef)(!!_ && typeof window < "u" && !window.MotionHandoffIsComplete?.(_) && window.MotionHasOptimisedAnimation?.(_));
	return _n(() => {
		m.current && h && (h.animationState?.animateChanges(), h.enteringChildren = void 0);
	}, []), _n(() => {
		m.current = !0, h && (window.MotionIsMounted = !0, h.updateFeatures(), h.scheduleRenderMicrotask(), v.current && h.animationState?.animateChanges());
	}), (0, b.useEffect)(() => {
		h && (v.current || h.animationState?.animateChanges(), v.current && (queueMicrotask(() => {
			window.MotionHandoffMarkAsComplete?.(_);
		}), v.current = !1), h.enteringChildren = void 0);
	}), h;
}
i1(), hn();
function a0(e, { forwardMotionProps: t = !1, type: n } = {}, r, i, a) {
	r && c1(r);
	let o = n ? n === "svg" : G1(e), s = o ? Z1 : X1;
	function c(n, r) {
		let c, l = c0(n);
		gn(() => !!Ih.current?.sharedNodes.get(l)?.lead && n.initial) && (n = {
			...n,
			initial: !1
		});
		let u = {
			...(0, b.useContext)(p1),
			...n,
			layoutId: l
		}, { isStatic: d, isValidProp: f } = u, p = N1(n), m = s(n, d);
		if (d && o0(n), !d && typeof window < "u") {
			let t = a?.(u, p), n = (0, b.useRef)(void 0), r = l0(u);
			p.visualElement = i0(e, m, u, i, r.ProjectionNode, o), (r.isEnabled || p.visualElement?.projection?.options.layoutId) && (c = n.current || (n.current = t || r.MeasureLayout));
		}
		return (0, P.jsxs)(j1.Provider, {
			value: p,
			children: [c && p.visualElement ? (0, P.jsx)(c, {
				visualElement: p.visualElement,
				...u
			}) : null, K1(e, n, e0(m, p.visualElement, r), m, d, t, o, f)]
		});
	}
	c.displayName = `motion.${typeof e == "string" ? e : `create(${e.displayName ?? e.name ?? ""})`}`;
	let l = (0, b.forwardRef)(c), u = typeof e == "string" ? (0, b.memo)(l, s0) : l;
	return u[$1] = e, u;
}
function o0(e) {
	let [, t] = (0, b.useReducer)((e) => e + 1, 0);
	(0, b.useEffect)(() => {
		let n = [], r = () => queueMicrotask(t), i = (e = {}) => {
			for (let t in e) {
				let i = e[t];
				dd(i) && n.push(i.on("change", r));
			}
		};
		return i(e), i(e.style), () => n.forEach((e) => e());
	});
}
var s0 = (e, t) => !t.layout && t.layoutId === void 0 && !t.drag && Q1(e, t, Q1);
function c0({ layoutId: e }) {
	let t = (0, b.useContext)(mn).id;
	return t && e !== void 0 ? t + "-" + e : e;
}
function l0(e) {
	let { drag: t, layout: n } = s1();
	return {
		...t,
		...n,
		isEnabled: t?.isEnabled(e) || n?.isEnabled(e)
	};
}
// node_modules/framer-motion/dist/es/render/components/create-proxy.mjs
function u0(e, t, n) {
	if (typeof Proxy > "u") return a0;
	let r = /* @__PURE__ */ new Map(), i = (r, i) => a0(r, i, e, t, n);
	return new Proxy(i, { get: (e, t) => t === "create" ? i : (r.has(t) || r.set(t, i(t)), r.get(t)) });
}
// node_modules/framer-motion/dist/es/render/dom/create-visual-element.mjs
i1();
var d0 = (e, t) => t.isSVG ?? G1(e) ? new U_(t) : new z_(t, { allowProjection: e !== b.Fragment });
// node_modules/framer-motion/dist/es/motion/features/animation/index.mjs
i1();
var f0 = class extends M_ {
	constructor(e) {
		super(e), e.animationState || (e.animationState = K_(e));
	}
	updateAnimationControlsSubscription() {
		let { animate: e } = this.node.getProps();
		__(e) && (this.unmountControls = e.subscribe(this.node));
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
function p0() {
	return typeof window > "u" ? g0 : (v0("addEventListener"), () => {
		v0("removeEventListener"), g0();
	});
}
var m0, h0, g0, _0, v0, y0 = o((() => {
	i1(), h0 = (e) => {
		m0 = Yh(e) ? e : void 0;
	}, g0 = () => {
		m0 = void 0;
	}, _0 = {
		pointerdown: h0,
		pointerup: g0,
		pointercancel: g0
	}, v0 = (e) => {
		for (let t in _0) window[e](t, _0[t], !0);
	};
})), b0, x0 = o((() => {
	i1(), L(), y0(), b0 = class extends M_ {
		constructor(e) {
			super(e), this.removeGroupControls = Fn, this.removeListeners = Fn, this.controls = new Vg(e);
		}
		mount() {
			let { dragControls: e } = this.node.getProps();
			e && (this.removeGroupControls = e.subscribe(this.controls)), this.removeListeners = this.controls.addListeners() || Fn;
			let { current: t } = this.node;
			m0 && t?.contains(m0.target) && this.controls.press(m0);
		}
		update() {
			let { dragControls: e, drag: t } = this.node.getProps(), { dragControls: n, drag: r } = this.node.prevProps || {};
			e !== n && (this.removeGroupControls(), e && (this.removeGroupControls = e.subscribe(this.controls))), r && !t && this.controls.stop(void 0, void 0, r);
		}
		unmount() {
			this.removeGroupControls(), this.removeListeners(), this.controls.isDragging || this.controls.endPanSession();
		}
	};
})), S0, C0, w0 = o((() => {
	i1(), S0 = (e) => (t, n) => {
		e && z.update(() => e(t, n), !1, !0);
	}, C0 = class extends M_ {
		onPointerDown(e) {
			this.session = new lg(e, this.createPanHandlers(), {
				transformPagePoint: this.node.getTransformPagePoint(),
				contextWindow: this.node.current?.ownerDocument.defaultView
			});
		}
		createPanHandlers() {
			let { onPanSessionStart: e, onPanStart: t, onPan: n, onPanEnd: r } = this.node.getProps();
			return {
				onSessionStart: S0(e),
				onStart: S0(t),
				onMove: S0(n),
				onEnd: (e, t) => {
					delete this.session, r && z.postRender(() => r(e, t));
				}
			};
		}
		mount() {
			this.removePointerDownListener = eg(this.node.current, "pointerdown", (e) => this.onPointerDown(e));
		}
		update() {
			this.session?.updateHandlers(this.createPanHandlers());
		}
		unmount() {
			this.removePointerDownListener(), this.session?.end();
		}
	};
})), T0, E0 = o((() => {
	x0(), w0(), T0 = {
		pan: { Feature: C0 },
		drag: { Feature: b0 }
	};
}));
// node_modules/framer-motion/dist/es/gestures/hover.mjs
i1();
function D0(e, t, n, r, i) {
	let { props: a } = e, o = "while" + n;
	!i && e.animationState && a[o] && e.animationState.setActive(o, r === "Start");
	let s = a["on" + n + r];
	s && z.postRender(() => s(t, Zh(t)));
}
var O0 = class extends M_ {
	mount() {
		let { current: e } = this.node;
		e && (this.unmount = Kg(e, (e, t) => (D0(this.node, t, "Hover", "Start"), (e) => D0(this.node, e, "Hover", "End"))));
	}
	unmount() {}
};
i1(), L();
var k0 = class extends M_ {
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
		this.unmount = Ln(Ah(this.node.current, "focus", () => this.onFocus()), Ah(this.node.current, "blur", () => this.onBlur()));
	}
	unmount() {}
};
// node_modules/framer-motion/dist/es/gestures/press.mjs
i1();
function A0(e, t, n, r) {
	e.current instanceof HTMLButtonElement && e.current.disabled || D0(e, t, "Tap", n, r);
}
var j0 = class extends M_ {
	constructor() {
		super(...arguments), this.options = {};
	}
	mount() {
		let { current: e } = this.node;
		e && (this.update(), this.unmount = o_(e, (e, t) => (A0(this.node, t, "Start"), {
			onComplete: (e, { success: t }) => A0(this.node, e, t ? "" : "Cancel"),
			onRepeat: () => A0(this.node, t, "", !0)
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
}, M0 = /* @__PURE__ */ new WeakMap();
function N0({ root: e, ...t }) {
	let n = e || document, r = M0.get(n);
	r || M0.set(n, r = {});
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
function P0({ observer: e, handlers: t }, n, r) {
	let i = t.get(n);
	i ? (e.unobserve(n), typeof i == "function" ? t.set(n, /* @__PURE__ */ new Set([i, r])) : i.add(r)) : t.set(n, r), e.observe(n);
}
function F0({ observer: e, handlers: t }, n, r) {
	let i = t.get(n);
	if (i) {
		if (typeof i == "function") {
			if (i !== r) return;
		} else if (!i.delete(r) || i.size) return;
		t.delete(n), e.unobserve(n);
	}
}
function I0(e, t, n) {
	let r = N0(t);
	return P0(r, e, n), () => F0(r, e, n);
}
// node_modules/framer-motion/dist/es/motion/features/viewport/index.mjs
i1();
var L0 = {
	some: 0,
	all: 1
};
function R0({ viewport: e = {} }, { viewport: t = {} } = {}) {
	return (n) => e[n] !== t[n];
}
// node_modules/framer-motion/dist/es/motion/features/gestures.mjs
var z0 = {
	inView: { Feature: class extends M_ {
		startObserver() {
			this.stopObserver?.();
			let { viewport: e = {} } = this.node.getProps(), { root: t, margin: n, amount: r = "some", once: i } = e;
			if (i && this.hasEnteredView) return;
			let a = {
				root: t ? t.current : void 0,
				rootMargin: n,
				threshold: typeof r == "number" ? r : L0[r]
			}, o = (e) => {
				let { isIntersecting: t } = e;
				if (!this.isInView == !t || (this.isInView = t, i && !t && this.hasEnteredView)) return;
				t && (this.hasEnteredView = !0, i && this.stopObserver?.()), this.node.animationState?.setActive("whileInView", t);
				let { onViewportEnter: n, onViewportLeave: r } = this.node.getProps();
				(t ? n : r)?.(e);
			};
			this.stopObserver = I0(this.node.current, a, o);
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
			].some(R0(e, t)) && this.startObserver();
		}
		unmount() {
			this.stopObserver?.(), this.hasEnteredView = !1, this.isInView = !1;
		}
	} },
	tap: { Feature: j0 },
	focus: { Feature: k0 },
	hover: { Feature: O0 }
}, B0, V0, H0, U0, W0, G0, K0 = o((() => {
	kt(), i1(), B0 = /* @__PURE__ */ u(f(), 1), V0 = !1, H0 = ({ layout: e, layoutDependency: t, layoutAnchor: n }) => ({
		layout: e,
		layoutDependency: t,
		layoutAnchor: n,
		animationType: typeof e == "string" ? e : "both"
	}), U0 = (e, t) => {
		let { snapshot: n } = e, r = e.getStack();
		r?.remove(e);
		let i = r?.lead;
		if (r?.prevLead === e && i.resumeFrom === e && (i.resumeFrom = i.currentAnimation = e.resumingFrom = void 0), e.options.layoutId = t, !t) e.needsShow = !0;
		else return e.root.registerSharedNode(t, e), () => {
			let { resumeFrom: t } = e;
			t?.isPresent !== !1 && e.getStack().members.includes(t) && (t.hide(), e.resumeFrom = void 0, e.snapshot = n);
		};
	}, W0 = ({ projection: e }) => e?.isMeasureOnly ? void 0 : e, G0 = class extends B0.Component {
		componentDidMount() {
			this.attach();
		}
		attach() {
			let { visualElement: e, layoutGroup: t, switchLayoutGroup: n, layoutId: r } = this.props, i = W0(e);
			Pm.hasEverUpdated = !0, i && i !== this.node && (this.node = i, t.group?.add(i), r && n?.register?.(i), V0 && i.root.didUpdate(), i.options.layoutId !== r && U0(i, r)?.(), i.addEventListener("animationComplete", () => this.safeToRemove()), i.setOptions({
				...H0(this.props),
				onExitComplete: () => this.safeToRemove()
			}));
		}
		getSnapshotBeforeUpdate(e) {
			let { layoutDependency: t, layoutId: n, drag: r, isPresent: i } = this.props;
			this.attach();
			let a = this.node;
			return a && (a.isPresent = i, this.takeOver = e.layoutId === n ? void 0 : (a.willUpdate(), U0(a, n)), a.setOptions(H0(this.props)), V0 = !0, r || e.layoutDependency !== t || t === void 0 || e.isPresent !== i ? a.willUpdate() : this.safeToRemove(), e.isPresent !== i && (i ? a.promote() : a.relegate() || z.postRender(() => {
				a.getStack()?.members.length || this.safeToRemove();
			}))), null;
		}
		componentDidUpdate() {
			let e = this.node;
			e && (this.takeOver?.(), e.root.didUpdate(), zf.postRender(() => {
				!e.currentAnimation && e.isLead() && this.safeToRemove();
			}));
		}
		componentWillUnmount() {
			let { layoutGroup: e, switchLayoutGroup: t } = this.props, n = this.node;
			V0 = !0, n && (n.scheduleCheckAfterUnmount(), e.group?.remove(n), t?.deregister?.(n), this.node = void 0);
		}
		safeToRemove() {
			this.props.safeToRemove?.();
		}
		render() {
			return null;
		}
	};
})), q0 = /* @__PURE__ */ c({ dragMeasure: () => J0 }), J0, Y0 = o((() => {
	i1(), x0(), E0(), J0 = /* @__PURE__ */ Object.assign({}, T0, { drag: {
		Feature: b0,
		ProjectionNode: { create(e, t) {
			!e.projection && (t.drag || t.dragControls) && Kh(e, e.current || void 0);
		} }
	} });
}));
// node_modules/framer-motion/dist/es/motion/utils/is-motion-component.mjs
function X0(e) {
	return typeof e == "object" && !!e && $1 in e;
}
i1(), T1(), hn(), r0();
var Z0 = /* @__PURE__ */ new WeakMap(), Q0 = () => m_().layout?.Lifecycle?.prototype, $0 = class extends b.Component {
	componentDidMount() {
		Z0.set(this.props.visualElement, this), this.attach(), this.release();
	}
	attach() {
		Q0()?.attach.call(this);
	}
	getSnapshotBeforeUpdate(e) {
		return Q0()?.getSnapshotBeforeUpdate.call(this, e) || null;
	}
	componentDidUpdate() {
		Q0()?.componentDidUpdate.call(this), this.release();
	}
	release() {
		this.node || this.props.isPresent || queueMicrotask(() => this.safeToRemove());
	}
	componentWillUnmount() {
		Z0.delete(this.props.visualElement), Q0()?.componentWillUnmount.call(this);
	}
	safeToRemove() {
		this.props.safeToRemove?.();
	}
	render() {
		return null;
	}
};
function ev(e) {
	let [t, n] = C1(), r = (0, b.useContext)(mn);
	return (0, P.jsx)($0, {
		...e,
		layoutGroup: r,
		switchLayoutGroup: (0, b.useContext)(n0),
		isPresent: t,
		safeToRemove: n
	});
}
L(), r0();
var tv = /* @__PURE__ */ new WeakMap(), nv = /* @__PURE__ */ new Set();
function rv(e, t, n) {
	let { projection: r } = e || {};
	if (!e || r && !r.isMeasureOnly) return;
	rv(e.parent, t, n);
	let { current: i } = e;
	e.current = n ? null : i, t.create(e, e.props, tv.get(e)?.promotion), e.current = i, e.projection !== r && (n ? n.push(e) : iv(e));
}
var iv = (e) => {
	e.current && e.projection.mount(e.current), Z0.get(e)?.attach();
}, av = (e, t) => {
	let { visualElement: n } = e.context, { layout: r, drag: i } = s1(), a = r?.ProjectionNode || i?.ProjectionNode;
	n && tv.set(n, e), a && rv(n, a, t);
}, ov = (e) => {
	let t = s1(), n = [];
	for (let e of nv) av(e, n);
	n.forEach(iv);
	for (let { context: n } of nv) {
		let r = n.visualElement;
		r.current && e.some((e) => t[e]?.isEnabled(r.props)) && r.updateFeatures();
	}
}, sv = () => {
	let e = { mount: () => (nv.add(e), av(e), () => nv.delete(e)) };
	return e;
}, cv = 5e3, lv = (e, t) => {
	let n = e[t];
	if (n.promise) return n.promise;
	let r = n.whileLoading?.();
	return n.promise = n.load().then((e) => {
		c1(e), n.isLoaded = !0;
	}, (e) => {
		throw n.promise = void 0, n.failedAt = Date.now(), Jn(!1, `${t} failed to load. A page reload may be needed: ${e}`), e;
	}), n.promise.then(() => ov(n.keys), Fn).finally(r), n.promise;
};
function uv(e, t, n) {
	let r = gn(sv), i = (0, b.useContext)(j1);
	r.promotion = (0, b.useContext)(n0), t.visualElement || (t.visualElement = r.context?.visualElement), r.context = t, t.project || (t.project = () => av(r)), _n(r.mount, []);
	let a = s1();
	for (let t in n) {
		let r = n[t], i = a[r.keys[0]];
		i.Feature || i.ProjectionNode ? r.isLoaded || (r.isLoaded = !0, queueMicrotask(() => ov(r.keys))) : r.promise || r.failedAt > Date.now() - cv || !r.keys.some((t) => a[t]?.isEnabled(e)) || lv(n, t).catch(Fn);
	}
	let o = a.layout?.ProjectionNode || a.drag?.ProjectionNode;
	return i.project ? i.project() : o && rv(i.visualElement, o), av(r), ev;
}
// node_modules/framer-motion/dist/es/motion/features/layout-fetched.mjs
var dv = /* @__PURE__ */ c({ layout: () => fv }), fv, pv = o((() => {
	i1(), K0(), fv = { layout: {
		ProjectionNode: Rh,
		Lifecycle: G0
	} };
}));
// node_modules/framer-motion/dist/es/render/components/motion-async/loaders.mjs
y0();
var mv = {
	layout: {
		keys: ["layout"],
		load: () => Promise.resolve().then(() => (pv(), dv)).then((e) => e.layout)
	},
	drag: {
		keys: ["drag", "pan"],
		whileLoading: p0,
		load: () => Promise.resolve().then(() => (Y0(), q0)).then((e) => e.dragMeasure)
	}
}, hv = /*@__PURE__*/ u0(/*@__PURE__*/ Object.assign({
	animation: { Feature: f0 },
	layout: { MeasureLayout: ev }
}, z0), d0, (e, t) => uv(e, t, mv)), gv = {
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
}, _v = {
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
}, vv = {
	menu: {
		duration: .22,
		ease: gv.soft
	},
	overlay: {
		duration: .4,
		ease: gv.soft
	},
	dialogFade: {
		duration: .4,
		ease: gv.soft
	},
	fade: {
		duration: .2,
		ease: gv.out
	},
	color: {
		duration: .2,
		ease: gv.color
	},
	reveal: {
		duration: .3,
		ease: gv.out
	},
	disclosure: {
		duration: .35,
		ease: gv.soft
	},
	panelOut: {
		duration: .15,
		ease: gv.leave
	},
	panelIn: {
		duration: .3,
		ease: gv.enter
	},
	tooltipIn: {
		duration: .34,
		ease: gv.enter
	},
	tooltipOut: {
		duration: .13,
		ease: gv.leave
	},
	panelHeight: {
		duration: .45,
		ease: gv.resize
	},
	check: {
		duration: .3,
		delay: .2,
		ease: gv.draw
	},
	uncheck: {
		duration: .3,
		ease: gv.draw
	},
	fill: {
		duration: .3,
		ease: gv.fill
	},
	popOut: {
		duration: .15,
		ease: gv.out
	},
	swap: {
		duration: .15,
		ease: gv.out
	},
	spin: {
		duration: .3,
		ease: gv.out
	},
	handoffOut: {
		duration: .22,
		ease: gv.soft
	},
	handoffIn: {
		duration: .26,
		ease: gv.arrive
	},
	dismiss: {
		duration: .2,
		ease: gv.away
	},
	shake: {
		duration: .4,
		ease: gv.inOut
	},
	drawerOut: {
		duration: .16,
		ease: gv.in
	},
	drawer: {
		duration: .4,
		ease: gv.drawer
	},
	sheet: {
		duration: .4,
		ease: gv.soft
	},
	collapse: {
		duration: .28,
		ease: gv.inOut
	},
	collapseLabel: {
		duration: .14,
		ease: gv.out
	},
	instant: { duration: 0 }
}, yv = {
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
}, bv = {
	icon: "blur(2px)",
	tooltip: "blur(6px)",
	disclosure: "blur(2px)",
	surface: "blur(4px)",
	panel: "blur(5px)"
}, xv = { icon: 90 }, Sv = {
	handoff: 6,
	navigation: 24,
	tabs: 12,
	step: 24,
	tooltip: 40,
	shake: 3
}, Cv = { stack: .03 };
function wv(e = 1) {
	let t = (t) => e === 1 ? t : Object.fromEntries(Object.entries(t).map(([t, n]) => [t, Ov(n, e)]));
	return {
		tempo: e,
		ease: gv,
		scale: yv,
		blur: bv,
		rotate: xv,
		shift: Sv,
		stagger: e === 1 ? Cv : Object.fromEntries(Object.entries(Cv).map(([t, n]) => [t, n * e])),
		spring: t(_v),
		transition: t(vv)
	};
}
var Tv = wv(), Ev = b.createContext(Tv), Dv = [
	"duration",
	"visualDuration",
	"delay",
	"repeatDelay",
	"delayChildren"
];
function Ov(e, t) {
	if (!e || t === 1 || typeof e != "object") return e;
	let n = {};
	for (let [r, i] of Object.entries(e)) n[r] = typeof i == "number" && Dv.includes(r) ? i * t : typeof i == "number" && r === "stiffness" ? i / (t * t) : typeof i == "number" && r === "damping" ? i / t : i && typeof i == "object" && !Array.isArray(i) ? Ov(i, t) : i;
	return n;
}
function kv(e) {
	let { tempo: t } = b.use(Ev);
	return Ov(e, t);
}
b.createContext("draw");
var Av = b.createContext("user");
function jv() {
	let e = b.use(Av), { reducedMotion: t } = b.use(p1);
	return t === "always" ? "always" : e;
}
function Mv({ children: e, remount: t }) {
	let n = jv();
	return /* @__PURE__ */ (0, P.jsx)(A1, {
		reducedMotion: n,
		children: t ? /* @__PURE__ */ (0, P.jsx)(Nv, { children: e }) : e
	});
}
function Nv({ children: e }) {
	let t = Iv();
	return /* @__PURE__ */ (0, P.jsx)(b.Fragment, { children: e }, t ? "reduce" : "full");
}
var Pv = "(prefers-reduced-motion: reduce)";
function Fv(e) {
	let t = window.matchMedia(Pv);
	return t.addEventListener("change", e), () => t.removeEventListener("change", e);
}
function Iv() {
	let e = jv(), t = b.useSyncExternalStore(Fv, () => window.matchMedia(Pv).matches, () => !1);
	return e === "never" ? !1 : e === "always" || t;
}
// node_modules/@animate-ui/react/dist/utils/strict-context/index.js
function Lv(e) {
	let t = b.createContext(void 0);
	return [({ value: e, children: n }) => /* @__PURE__ */ (0, P.jsx)(t.Provider, {
		value: e,
		children: n
	}), () => {
		let n = b.useContext(t);
		if (n === void 0) throw Error(`useContext must be used within ${e ?? "a Provider"}`);
		return n;
	}];
}
// node_modules/@animate-ui/react/dist/internal/disclosure-panel.js
var Rv = /* @__PURE__ */ u(g(), 1), zv = {
	height: 0,
	marginTop: "var(--animate-ui-panel-shut-margin, 0px)",
	opacity: 0,
	filter: Tv.blur.disclosure
}, Bv = {
	height: "auto",
	marginTop: "var(--animate-ui-panel-margin, 0px)",
	opacity: 1,
	filter: "blur(0px)",
	transitionEnd: { filter: "none" }
}, Vv = "--animate-ui-panel-content", Hv = "--animate-ui-panel-margin", Uv = "--animate-ui-panel-shut-margin", Wv = `linear-gradient(to bottom, black max(100% - 16px, 200% - var(${Vv}, 100%)), transparent)`, Gv = {
	overflow: "hidden",
	maskImage: Wv,
	WebkitMaskImage: Wv
};
function Kv(e) {
	e?.style.setProperty(Vv, `${e.scrollHeight}px`);
}
function qv(e) {
	e?.style.removeProperty(Vv);
}
function Jv(e) {
	let t = e?.parentElement;
	if (!e || !t) return;
	let n = getComputedStyle(t), r = (n.display.endsWith("grid") || n.display.endsWith("flex") && n.flexDirection.startsWith("column")) && t.childElementCount > 1 && parseFloat(n.rowGap) || 0, i = e.style.marginTop;
	e.style.marginTop = "";
	let a = parseFloat(getComputedStyle(e).marginTop) || 0;
	e.style.marginTop = i, e.style.setProperty(Hv, `${a}px`), e.style.setProperty(Uv, `${a - r}px`);
}
var Yv = Tv.transition.disclosure, Xv = { duration: 0 };
function Zv(e, t, n = !1) {
	let r = Iv(), i = kv(e ?? Yv), a = kv(t ?? e ?? Yv), o = (e) => r ? {
		...e,
		height: Xv,
		marginTop: Xv
	} : e;
	return {
		enter: n ? Xv : o(i),
		exit: o(a)
	};
}
Tv.transition.overlay, Tv.spring.dialog, Tv.transition.dismiss, Tv.transition.drawerOut, Tv.transition.dialogFade, Tv.spring.toast, Tv.transition.drawer, Tv.transition.sheet;
var Qv = /* @__PURE__ */ new WeakMap();
function $v(e) {
	if (typeof e == "string") return hv[e];
	let t = Qv.get(e);
	return t || (t = hv.create(e), Qv.set(e, t)), t;
}
function ey(...e) {
	return (t) => {
		for (let n of e) typeof n == "function" ? n(t) : n && (n.current = t);
	};
}
function ty(e, t) {
	let n = e.props;
	return b.createElement($v(e.type), {
		...n,
		...t,
		ref: ey(n.ref, t.ref),
		style: {
			...n.style,
			...t.style
		}
	});
}
function ny(e, t) {
	let n = e && b.isValidElement(t) ? t : null;
	return {
		element: n,
		inner: n ? n.props.children : t
	};
}
function ry({ element: e, as: t = "div", children: n, ...r }) {
	return e ? ty(b.cloneElement(e, void 0, n), r) : b.createElement($v(t), r, n);
}
// node_modules/@radix-ui/react-compose-refs/dist/index.mjs
var iy = Object.defineProperty, ay = (e, t) => iy(e, "name", {
	value: t,
	configurable: !0
});
function oy(e, t) {
	if (typeof e == "function") return e(t);
	e != null && (e.current = t);
}
ay(oy, "setRef");
function sy(...e) {
	return (t) => {
		let n = !1, r = e.map((e) => {
			let r = oy(e, t);
			return !n && typeof r == "function" && (n = !0), r;
		});
		if (n) return () => {
			for (let t = 0; t < r.length; t++) {
				let n = r[t];
				typeof n == "function" ? n() : oy(e[t], null);
			}
		};
	};
}
ay(sy, "composeRefs");
function cy(...e) {
	return b.useCallback(sy(...e), e);
}
ay(cy, "useComposedRefs");
// node_modules/@radix-ui/utils/dist/type-checking.mjs
var ly = Object.defineProperty, uy = (e, t) => ly(e, "name", {
	value: t,
	configurable: !0
});
function dy(e) {
	return !(!e || {}.toString.call(e) !== "[object Function]");
}
uy(dy, "isFunction");
function fy(e) {
	return typeof e == "object" && !!e && "then" in e;
}
uy(fy, "isPromiseLike");
// node_modules/@radix-ui/utils/dist/react.mjs
var py = Object.defineProperty, my = (e, t) => py(e, "name", {
	value: t,
	configurable: !0
}), hy = b.use, gy = Symbol.for("react.lazy");
function _y(e) {
	return typeof e == "object" && !!e && "$$typeof" in e && e.$$typeof === gy && "_payload" in e && fy(e._payload);
}
my(_y, "isLazyComponent");
function vy(e) {
	let t = e;
	for (; _y(t) && typeof hy == "function";) t = hy(t._payload);
	return t;
}
my(vy, "useUnwrappedLazy");
// node_modules/@radix-ui/react-slot/dist/index.mjs
var yy = Object.defineProperty, by = (e, t) => yy(e, "name", {
	value: t,
	configurable: !0
}), xy = b.use;
// @__NO_SIDE_EFFECTS__
function Sy(e) {
	let t = b.forwardRef((t, n) => {
		let { children: r, ...i } = t, a = null, o = !1, s = [];
		r = vy(r), b.Children.forEach(r, (e) => {
			if (ky(e)) {
				o = !0;
				let t = e, n = "child" in t.props ? t.props.child : t.props.children;
				for (; _y(n) && typeof xy == "function";) n = xy(n._payload);
				a = Ey(t, n), s.push(a?.props?.children);
			} else s.push(e);
		}), a ? a = b.cloneElement(a, void 0, s) : !o && b.Children.count(r) === 1 && b.isValidElement(r) && (a = r);
		let c = a ? Oy(a) : void 0, l = cy(n, c);
		if (!a) {
			if (r || r === 0) throw Error(o ? My(e) : jy(e));
			return r;
		}
		let u = Dy(i, a.props ?? {});
		return a.type !== b.Fragment && (u.ref = n ? l : c), b.cloneElement(a, u);
	});
	return t.displayName = `${e}.Slot`, t;
}
by(Sy, "createSlot");
var Cy = /* @__PURE__ */ Sy("Slot"), wy = Symbol.for("radix.slottable");
// @__NO_SIDE_EFFECTS__
function Ty(e) {
	let t = /* @__PURE__ */ by((e) => "child" in e ? e.children(e.child) : e.children, "Slottable");
	return t.displayName = `${e}.Slottable`, t.__radixId = wy, t;
}
by(Ty, "createSlottable");
var Ey = /* @__PURE__ */ by((e, t) => "child" in e.props ? b.isValidElement(t) ? b.cloneElement(t, void 0, e.props.children(t.props.children)) : null : b.isValidElement(t) ? t : null, "getSlottableElementFromSlottable");
function Dy(e, t) {
	let n = { ...t };
	for (let r in t) {
		let i = e[r], a = t[r];
		/^on[A-Z]/.test(r) ? i && a ? n[r] = (...e) => {
			let t = a(...e);
			return i(...e), t;
		} : i && (n[r] = i) : r === "style" ? n[r] = {
			...i,
			...a
		} : r === "className" ? n[r] = [i, a].filter(Boolean).join(" ") : r === "aria-describedby" && (n[r] = Ay(a, i));
	}
	return {
		...e,
		...n
	};
}
by(Dy, "mergeProps");
function Oy(e) {
	let t = Object.getOwnPropertyDescriptor(e.props, "ref")?.get, n = t && "isReactWarning" in t && t.isReactWarning;
	return n ? e.ref : (t = Object.getOwnPropertyDescriptor(e, "ref")?.get, (n = t && "isReactWarning" in t && t.isReactWarning) ? e.props.ref : e.props.ref || e.ref);
}
by(Oy, "getElementRef");
function ky(e) {
	return b.isValidElement(e) && typeof e.type == "function" && "__radixId" in e.type && e.type.__radixId === wy;
}
by(ky, "isSlottable");
function Ay(...e) {
	let t = /* @__PURE__ */ new Set();
	for (let n of e) if (typeof n == "string") for (let e of String(n).trim().split(/\s+/)) e && t.add(e);
	return t.size > 0 ? Array.from(t).join(" ") : void 0;
}
by(Ay, "concatAriaDescribedby");
var jy = /* @__PURE__ */ by((e) => `${e} failed to slot onto its children. Expected a single React element child or \`Slottable\`.`, "createSlotError"), My = /* @__PURE__ */ by((e) => `${e} failed to slot onto its \`Slottable\`. Expected \`Slottable\` to receive a single React element child.`, "createSlottableError"), Ny = Object.defineProperty, Py = (e, t) => Ny(e, "name", {
	value: t,
	configurable: !0
}), Fy = [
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
	let n = /* @__PURE__ */ Sy(`Primitive.${t}`), r = b.forwardRef((e, r) => {
		let { asChild: i, ...a } = e, o = i ? n : t;
		return typeof window < "u" && (window[Symbol.for("radix-ui")] = !0), /* @__PURE__ */ (0, P.jsx)(o, {
			...a,
			ref: r
		});
	});
	return r.displayName = `Primitive.${t}`, {
		...e,
		[t]: r
	};
}, {});
function Iy(e, t) {
	e && Rv.flushSync(() => e.dispatchEvent(t));
}
Py(Iy, "dispatchDiscreteCustomEvent");
// node_modules/@radix-ui/react-context/dist/index.mjs
var Ly = Object.defineProperty, Ry = (e, t) => Ly(e, "name", {
	value: t,
	configurable: !0
});
// @__NO_SIDE_EFFECTS__
function zy(e, t) {
	let n = b.createContext(t);
	n.displayName = e + "Context";
	let r = /* @__PURE__ */ Ry((e) => {
		let { children: t, ...r } = e, i = b.useMemo(() => r, Object.values(r));
		return /* @__PURE__ */ (0, P.jsx)(n.Provider, {
			value: i,
			children: t
		});
	}, "Provider");
	r.displayName = e + "Provider";
	function i(r, i = {}) {
		let { optional: a = !1 } = i, o = b.useContext(n);
		if (o) return o;
		if (t !== void 0) return t;
		if (!a) throw Error(`\`${r}\` must be used within \`${e}\``);
	}
	return Ry(i, "useContext"), [r, i];
}
Ry(zy, "createContext");
// @__NO_SIDE_EFFECTS__
function By(e, t = []) {
	let n = [];
	function r(t, r) {
		let i = b.createContext(r);
		i.displayName = t + "Context";
		let a = n.length;
		n = [...n, r];
		let o = /* @__PURE__ */ Ry((t) => {
			let { scope: n, children: r, ...o } = t, s = n?.[e]?.[a] || i, c = b.useMemo(() => o, Object.values(o));
			return /* @__PURE__ */ (0, P.jsx)(s.Provider, {
				value: c,
				children: r
			});
		}, "Provider");
		o.displayName = t + "Provider";
		function s(n, o, s = {}) {
			let { optional: c = !1 } = s, l = o?.[e]?.[a] || i, u = b.useContext(l);
			if (u) return u;
			if (r !== void 0) return r;
			if (!c) throw Error(`\`${n}\` must be used within \`${t}\``);
		}
		return Ry(s, "useContext"), [o, s];
	}
	Ry(r, "createContext");
	let i = /* @__PURE__ */ Ry(() => {
		let t = n.map((e) => b.createContext(e));
		return /* @__PURE__ */ Ry(function(n) {
			let r = n?.[e] || t;
			return b.useMemo(() => ({ [`__scope${e}`]: {
				...n,
				[e]: r
			} }), [n, r]);
		}, "useScope");
	}, "createScope");
	return i.scopeName = e, [r, Vy(i, ...t)];
}
Ry(By, "createContextScope");
function Vy(...e) {
	let t = e[0];
	if (e.length === 1) return t;
	let n = /* @__PURE__ */ Ry(() => {
		let n = e.map((e) => ({
			useScope: e(),
			scopeName: e.scopeName
		}));
		return /* @__PURE__ */ Ry(function(e) {
			let r = n.reduce((t, { useScope: n, scopeName: r }) => {
				let i = n(e)[`__scope${r}`];
				return {
					...t,
					...i
				};
			}, {});
			return b.useMemo(() => ({ [`__scope${t.scopeName}`]: r }), [r]);
		}, "useComposedScopes");
	}, "createScope");
	return n.scopeName = t.scopeName, n;
}
Ry(Vy, "composeContextScopes");
// \0@oxc-project+runtime@0.162.0/helpers/esm/checkPrivateRedeclaration.js
function Hy(e, t) {
	if (t.has(e)) throw TypeError("Cannot initialize the same private elements twice on an object");
}
// \0@oxc-project+runtime@0.162.0/helpers/esm/classPrivateFieldInitSpec.js
function Uy(e, t, n) {
	Hy(e, t), t.set(e, n);
}
// \0@oxc-project+runtime@0.162.0/helpers/esm/assertClassBrand.js
function Wy(e, t, n) {
	if (typeof e == "function" ? e === t : e.has(t)) return arguments.length < 3 ? t : n;
	throw TypeError("Private element is not present on this object");
}
// \0@oxc-project+runtime@0.162.0/helpers/esm/classPrivateFieldSet2.js
function Gy(e, t, n) {
	return e.set(Wy(e, t), n), n;
}
// \0@oxc-project+runtime@0.162.0/helpers/esm/classPrivateFieldGet2.js
function Ky(e, t) {
	return e.get(Wy(e, t));
}
// node_modules/@radix-ui/react-use-layout-effect/dist/index.mjs
var qy = globalThis?.document ? b.useLayoutEffect : () => {}, Jy, Yy, Xy = Object.defineProperty, Zy = (e, t) => Xy(e, "name", {
	value: t,
	configurable: !0
});
// @__NO_SIDE_EFFECTS__
function Qy(e) {
	let t = e + "CollectionProvider", [n, r] = /* @__PURE__ */ By(t), [i, a] = n(t, {
		collectionRef: { current: null },
		itemMap: /* @__PURE__ */ new Map()
	}), o = /* @__PURE__ */ Zy((e) => {
		let { scope: t, children: n } = e, r = b.useRef(null), a = b.useRef(/* @__PURE__ */ new Map()).current;
		return /* @__PURE__ */ (0, P.jsx)(i, {
			scope: t,
			itemMap: a,
			collectionRef: r,
			children: n
		});
	}, "CollectionProvider");
	o.displayName = t;
	let s = e + "CollectionSlot", c = /* @__PURE__ */ Sy(s), l = b.forwardRef((e, t) => {
		let { scope: n, children: r } = e, i = cy(t, a(s, n).collectionRef);
		return /* @__PURE__ */ (0, P.jsx)(c, {
			ref: i,
			children: r
		});
	});
	l.displayName = s;
	let u = e + "CollectionItemSlot", d = "data-radix-collection-item", f = /* @__PURE__ */ Sy(u), p = b.forwardRef((e, t) => {
		let { scope: n, children: r, ...i } = e, o = b.useRef(null), s = cy(t, o), c = a(u, n);
		return b.useEffect(() => (c.itemMap.set(o, {
			ref: o,
			...i
		}), () => void c.itemMap.delete(o))), /* @__PURE__ */ (0, P.jsx)(f, {
			[d]: "",
			ref: s,
			children: r
		});
	});
	p.displayName = u;
	function m(t) {
		let n = a(e + "CollectionConsumer", t);
		return b.useCallback(() => {
			let e = n.collectionRef.current;
			if (!e) return [];
			let t = Array.from(e.querySelectorAll(`[${d}]`));
			return Array.from(n.itemMap.values()).sort((e, n) => t.indexOf(e.ref.current) - t.indexOf(n.ref.current));
		}, [n.collectionRef, n.itemMap]);
	}
	return Zy(m, "useCollection"), [
		{
			Provider: o,
			Slot: l,
			ItemSlot: p
		},
		m,
		r
	];
}
Zy(Qy, "createCollection");
var $y = /* @__PURE__ */ new WeakMap(), e2 = (Jy = /* @__PURE__ */ new WeakMap(), Yy = class e extends Map {
	constructor(e) {
		super(e), Uy(this, Jy, void 0), Gy(Jy, this, [...super.keys()]), $y.set(this, !0);
	}
	set(e, t) {
		return $y.get(this) && !this.has(e) && Ky(Jy, this).push(e), super.set(e, t), this;
	}
	insert(e, t, n) {
		let r = this.has(t), i = r ? this.size : this.size + 1, a = r2(e), o = a >= 0 ? Math.min(a, i - 1) : Math.max(i + a, 0);
		if (r ? Ky(Jy, this).indexOf(t) === o : o === this.size) return this.set(t, n), this;
		let s = Ky(Jy, this).filter((e) => e !== t);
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
		let t = Ky(Jy, this).indexOf(e) - 1;
		if (!(t < 0)) return this.entryAt(t);
	}
	setBefore(e, t, n) {
		let r = Ky(Jy, this).indexOf(e);
		if (r === -1) return this;
		let i = Ky(Jy, this).indexOf(t), a = i !== -1 && i < r ? r - 1 : r;
		return this.insert(a, t, n);
	}
	after(e) {
		let t = Ky(Jy, this).indexOf(e);
		if (t = t === -1 || t === this.size - 1 ? -1 : t + 1, t !== -1) return this.entryAt(t);
	}
	setAfter(e, t, n) {
		let r = Ky(Jy, this).indexOf(e);
		if (r === -1) return this;
		let i = Ky(Jy, this).indexOf(t), a = i !== -1 && i <= r ? r : r + 1;
		return this.insert(a, t, n);
	}
	first() {
		return this.entryAt(0);
	}
	last() {
		return this.entryAt(-1);
	}
	clear() {
		return Gy(Jy, this, []), super.clear();
	}
	delete(e) {
		let t = super.delete(e);
		return t && Ky(Jy, this).splice(Ky(Jy, this).indexOf(e), 1), t;
	}
	deleteAt(e) {
		let t = this.keyAt(e);
		return t !== void 0 && this.delete(t);
	}
	at(e) {
		let t = t2(Ky(Jy, this), e);
		if (t !== void 0) return this.get(t);
	}
	entryAt(e) {
		let t = t2(Ky(Jy, this), e);
		if (t !== void 0) return [t, this.get(t)];
	}
	indexOf(e) {
		return Ky(Jy, this).indexOf(e);
	}
	keyAt(e) {
		return t2(Ky(Jy, this), e);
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
		for (let e of Ky(Jy, this).slice(t, n)) r.set(e, this.get(e));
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
}, Zy(Yy, "OrderedDict"), Yy);
function t2(e, t) {
	if ("at" in Array.prototype) return Array.prototype.at.call(e, t);
	let n = n2(e, t);
	return n === -1 ? void 0 : e[n];
}
Zy(t2, "at");
function n2(e, t) {
	let n = e.length, r = r2(t), i = r >= 0 ? r : n + r;
	return i < 0 || i >= n ? -1 : i;
}
Zy(n2, "toSafeIndex");
function r2(e) {
	return e !== e || e === 0 ? 0 : Math.trunc(e);
}
Zy(r2, "toSafeInteger");
// @__NO_SIDE_EFFECTS__
function i2(e) {
	let t = e + "CollectionProvider", [n, r] = /* @__PURE__ */ By(t), [i, a] = n(t);
	i.displayName = e + "CollectionStableContextProvider";
	let [o, s] = n(t);
	o.displayName = e + "CollectionStatefulContextProvider";
	let c = /* @__PURE__ */ Zy(({ state: e, ...t }) => e ? /* @__PURE__ */ (0, P.jsx)(u, {
		...t,
		state: e
	}) : /* @__PURE__ */ (0, P.jsx)(l, { ...t }), "CollectionProvider");
	c.displayName = t;
	let l = /* @__PURE__ */ Zy((e) => {
		let t = _();
		return /* @__PURE__ */ (0, P.jsx)(u, {
			...e,
			state: t
		});
	}, "CollectionInit");
	l.displayName = e + "CollectionInit";
	let u = /* @__PURE__ */ Zy((e) => {
		let { scope: t, children: n, state: r } = e, a = b.useRef(null), [s, c] = b.useState(null), l = cy(a, c), [u, d] = r, f = b.useRef(new e2()), p = b.useCallback(() => {
			let e = f.current;
			return s2(e) || e.sort(c2), e;
		}, []);
		return b.useEffect(() => {
			if (!s) return;
			let e = l2(() => {
				d((e) => {
					let t = e.toSorted(c2);
					return t.some(([t], n) => e.keyAt(n) !== t) ? t : e;
				});
			});
			return e.observe(s, {
				childList: !0,
				subtree: !0
			}), () => {
				e.disconnect();
			};
		}, [s, d]), /* @__PURE__ */ (0, P.jsx)(i, {
			scope: t,
			collectionElementRef: l,
			collectionElementRefObject: a,
			getCollection: p,
			setCollection: d,
			registryRef: f,
			children: /* @__PURE__ */ (0, P.jsx)(o, {
				scope: t,
				collectionElement: s,
				collection: u,
				children: n
			})
		});
	}, "CollectionProviderImpl");
	u.displayName = e + "CollectionProviderImpl";
	let d = e + "CollectionSlot", f = /* @__PURE__ */ Sy(d), p = b.forwardRef((e, t) => {
		let { scope: n, children: r } = e, i = cy(t, a(d, n).collectionElementRef);
		return /* @__PURE__ */ (0, P.jsx)(f, {
			ref: i,
			children: r
		});
	});
	p.displayName = d;
	let m = e + "CollectionItemSlot", h = /* @__PURE__ */ Sy(m), g = b.forwardRef((e, t) => {
		let { scope: n, children: r, ...i } = e, o = b.useRef(null), { setCollection: s, registryRef: c } = a(m, n), l = b.useRef(i);
		a2(l.current, i) || (l.current = i);
		let u = l.current, d = cy(t, b.useCallback((e) => {
			let t = c.current;
			e ? t.set(e, {
				...l.current,
				element: e
			}) : o.current && t.delete(o.current);
		}, [c]), o);
		qy(() => {
			let e = o.current, t = c.current;
			e && t.has(e) && t.set(e, {
				...u,
				element: e
			});
		}, [u, c]);
		let f = b.useRef(null);
		return b.useEffect(() => {
			let e = o.current, t = f.current;
			((t?.element ?? null) !== e || e && t?.itemData !== u) && (f.current = e ? {
				element: e,
				itemData: u
			} : null, s((n) => {
				let r = new e2(n);
				return t && t.element !== e && r.delete(t.element), e && r.set(e, {
					...u,
					element: e
				}), r.sort(c2);
			}));
		}), b.useEffect(() => () => {
			let e = f.current;
			f.current = null, e && s((t) => {
				if (!t.has(e.element)) return t;
				let n = new e2(t);
				return n.delete(e.element), n;
			});
		}, [s]), /* @__PURE__ */ (0, P.jsx)(h, {
			"data-radix-collection-item": "",
			ref: d,
			children: r
		});
	});
	g.displayName = m;
	function _() {
		return b.useState(new e2());
	}
	Zy(_, "useInitCollection");
	function v(t) {
		let { collection: n } = s(e + "CollectionConsumer", t);
		return n;
	}
	Zy(v, "useCollection");
	function y(t) {
		let { getCollection: n } = a(e + "CollectionConsumer", t);
		return n;
	}
	return Zy(y, "useGetCollection"), [{
		Provider: c,
		Slot: p,
		ItemSlot: g
	}, {
		createCollectionScope: r,
		useCollection: v,
		useGetCollection: y,
		useInitCollection: _
	}];
}
Zy(i2, "createCollection");
function a2(e, t) {
	if (e === t) return !0;
	if (typeof e != "object" || typeof t != "object" || e == null || t == null) return !1;
	let n = Object.keys(e), r = Object.keys(t);
	if (n.length !== r.length) return !1;
	for (let r of n) if (!Object.prototype.hasOwnProperty.call(t, r) || e[r] !== t[r]) return !1;
	return !0;
}
Zy(a2, "shallowEqual");
function o2(e, t) {
	return !!(t.compareDocumentPosition(e) & Node.DOCUMENT_POSITION_PRECEDING);
}
Zy(o2, "isElementPreceding");
function s2(e) {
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
Zy(s2, "isInDocumentOrder");
function c2(e, t) {
	return !e[1].element || !t[1].element ? 0 : o2(e[1].element, t[1].element) ? -1 : 1;
}
Zy(c2, "sortByDocumentPosition");
function l2(e) {
	return new MutationObserver((t) => {
		for (let n of t) if (n.type === "childList") {
			e();
			return;
		}
	});
}
Zy(l2, "getChildListObserver");
// node_modules/@radix-ui/utils/dist/can-use-dom.mjs
var u2 = !!(typeof window < "u" && window.document && window.document.createElement), d2 = Object.defineProperty, f2 = (e, t) => d2(e, "name", {
	value: t,
	configurable: !0
});
function p2(e, t, { checkForDefaultPrevented: n = !0 } = {}) {
	return /* @__PURE__ */ f2(function(r) {
		if (e?.(r), n === !1 || !r || !r.defaultPrevented) return t?.(r);
	}, "handleEvent");
}
f2(p2, "composeEventHandlers");
function m2(e) {
	if (!u2) throw Error("Cannot access window outside of the DOM");
	return e?.ownerDocument?.defaultView ?? window;
}
f2(m2, "getOwnerWindow");
function h2(e) {
	if (!u2) throw Error("Cannot access document outside of the DOM");
	return e?.ownerDocument ?? document;
}
f2(h2, "getOwnerDocument");
function g2(e, t = !1) {
	let { activeElement: n } = h2(e);
	if (!n?.nodeName) return null;
	if (_2(n) && n.contentDocument) return g2(n.contentDocument.body, t);
	if (t) {
		let e = n.getAttribute("aria-activedescendant");
		if (e) {
			let t = h2(n).getElementById(e);
			if (t) return t;
		}
	}
	return n;
}
f2(g2, "getActiveElement");
function _2(e) {
	return e.tagName === "IFRAME";
}
f2(_2, "isFrame");
// node_modules/@radix-ui/react-use-effect-event/dist/index.mjs
var v2 = Object.defineProperty, y2 = (e, t) => v2(e, "name", {
	value: t,
	configurable: !0
}), b2 = b.useEffectEvent, x2 = b.useInsertionEffect;
function S2(e) {
	if (typeof b2 == "function") return b2(e);
	let t = b.useRef(() => {
		throw Error("Cannot call an event handler while rendering.");
	});
	return typeof x2 == "function" ? x2(() => {
		t.current = e;
	}) : qy(() => {
		t.current = e;
	}), b.useMemo(() => ((...e) => t.current?.(...e)), []);
}
y2(S2, "useEffectEvent");
// node_modules/@radix-ui/react-use-controllable-state/dist/index.mjs
var C2 = Object.defineProperty, w2 = (e, t) => C2(e, "name", {
	value: t,
	configurable: !0
}), T2 = b.useInsertionEffect || qy;
function E2({ prop: e, defaultProp: t, onChange: n = /* @__PURE__ */ w2(() => {}, "onChange"), caller: r }) {
	let [i, a, o] = D2({
		defaultProp: t,
		onChange: n
	}), s = e !== void 0;
	return [s ? e : i, b.useCallback((t) => {
		if (s) {
			let n = O2(t) ? t(e) : t;
			n !== e && o.current?.(n);
		} else a(t);
	}, [
		s,
		e,
		a,
		o
	])];
}
w2(E2, "useControllableState");
function D2({ defaultProp: e, onChange: t }) {
	let [n, r] = b.useState(e), i = b.useRef(n), a = b.useRef(t);
	return T2(() => {
		a.current = t;
	}, [t]), b.useEffect(() => {
		i.current !== n && (a.current?.(n), i.current = n);
	}, [n, i]), [
		n,
		r,
		a
	];
}
w2(D2, "useUncontrolledState");
function O2(e) {
	return typeof e == "function";
}
w2(O2, "isFunction");
var k2 = Symbol("RADIX:SYNC_STATE");
function A2(e, t, n, r) {
	let { prop: i, defaultProp: a, onChange: o, caller: s } = t, c = i !== void 0, l = S2(o), u = [{
		...n,
		state: a
	}];
	r && u.push(r);
	let [d, f] = b.useReducer((t, n) => {
		if (n.type === k2) return {
			...t,
			state: n.state
		};
		let r = e(t, n);
		return c && !Object.is(r.state, t.state) && l(r.state), r;
	}, ...u), p = d.state, m = b.useRef(p);
	b.useEffect(() => {
		m.current !== p && (m.current = p, c || l(p));
	}, [
		p,
		m,
		c
	]);
	let h = b.useMemo(() => i === void 0 ? d : {
		...d,
		state: i
	}, [d, i]);
	return b.useEffect(() => {
		c && !Object.is(i, d.state) && f({
			type: k2,
			state: i
		});
	}, [
		i,
		d.state,
		c
	]), [h, f];
}
w2(A2, "useControllableStateReducer");
// node_modules/@radix-ui/react-presence/dist/index.mjs
var j2 = Object.defineProperty, M2 = (e, t) => j2(e, "name", {
	value: t,
	configurable: !0
});
function N2(e, t) {
	return b.useReducer((e, n) => t[e][n] ?? e, e);
}
M2(N2, "useStateMachine");
var P2 = /* @__PURE__ */ M2((e) => {
	let { present: t, children: n } = e, r = F2(t), i = typeof n == "function" ? n({ present: r.isPresent }) : b.Children.only(n), a = L2(r.ref, z2(i));
	return typeof n == "function" || r.isPresent ? b.cloneElement(i, { ref: a }) : null;
}, "Presence");
function F2(e) {
	let [t, n] = b.useState(), r = b.useRef(null), i = b.useRef(e), a = b.useRef("none"), o = b.useRef(void 0), [s, c] = N2(e ? "mounted" : "unmounted", {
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
	return b.useEffect(() => {
		s === "mounted" ? (a.current = o.current ?? R2(r.current), o.current = void 0) : a.current = "none";
	}, [s]), qy(() => {
		let t = r.current, n = i.current;
		if (n !== e) {
			let r = a.current, s = R2(t);
			e ? (o.current = s, c("MOUNT")) : s === "none" || t?.display === "none" ? c("UNMOUNT") : c(n && r !== s ? "ANIMATION_OUT" : "UNMOUNT"), i.current = e;
		}
	}, [e, c]), qy(() => {
		if (t) {
			let e, n = t.ownerDocument.defaultView ?? window, o = /* @__PURE__ */ M2((a) => {
				let o = R2(r.current).includes(CSS.escape(a.animationName));
				if (a.target === t && o && (c("ANIMATION_END"), !i.current)) {
					let r = t.style.animationFillMode;
					t.style.animationFillMode = "forwards", e = n.setTimeout(() => {
						t.style.animationFillMode === "forwards" && (t.style.animationFillMode = r);
					});
				}
			}, "handleAnimationEnd"), s = /* @__PURE__ */ M2((e) => {
				e.target === t && (a.current = R2(r.current));
			}, "handleAnimationStart");
			return t.addEventListener("animationstart", s), t.addEventListener("animationcancel", o), t.addEventListener("animationend", o), () => {
				n.clearTimeout(e), t.removeEventListener("animationstart", s), t.removeEventListener("animationcancel", o), t.removeEventListener("animationend", o);
			};
		}
		c("ANIMATION_END");
	}, [t, c]), {
		isPresent: ["mounted", "unmountSuspended"].includes(s),
		ref: b.useCallback((e) => {
			if (e) {
				let t = getComputedStyle(e);
				r.current = t, o.current = R2(t);
			} else r.current = null;
			n(e);
		}, [])
	};
}
M2(F2, "usePresence");
function I2(e, t) {
	if (typeof e == "function") return e(t);
	e != null && (e.current = t);
}
M2(I2, "setRef");
function L2(...e) {
	let t = b.useRef(e);
	return t.current = e, b.useCallback((e) => {
		let n = t.current, r = !1, i = n.map((t) => {
			let n = I2(t, e);
			return !r && typeof n == "function" && (r = !0), n;
		});
		if (r) return () => {
			for (let e = 0; e < i.length; e++) {
				let t = i[e];
				typeof t == "function" ? t() : I2(n[e], null);
			}
		};
	}, []);
}
M2(L2, "useStableComposedRefs");
function R2(e) {
	return e?.animationName || "none";
}
M2(R2, "getAnimationName");
function z2(e) {
	let t = Object.getOwnPropertyDescriptor(e.props, "ref")?.get, n = t && "isReactWarning" in t && t.isReactWarning;
	return n ? e.ref : (t = Object.getOwnPropertyDescriptor(e, "ref")?.get, (n = t && "isReactWarning" in t && t.isReactWarning) ? e.props.ref : e.props.ref || e.ref);
}
M2(z2, "getElementRef");
// node_modules/@radix-ui/react-id/dist/index.mjs
var B2 = Object.defineProperty, V2 = (e, t) => B2(e, "name", {
	value: t,
	configurable: !0
}), H2 = b.useId || (() => void 0), U2 = 0;
function W2(e) {
	let [t, n] = b.useState(H2());
	return qy(() => {
		e || n((e) => e ?? String(U2++));
	}, [e]), e || (t ? `radix-${t}` : "");
}
V2(W2, "useId");
// node_modules/@radix-ui/react-collapsible/dist/index.mjs
var G2 = Object.defineProperty, K2 = (e, t) => G2(e, "name", {
	value: t,
	configurable: !0
}), q2 = "Collapsible", [J2, Y2] = /* @__PURE__ */ By(q2), [X2, Z2] = J2(q2), Q2 = /* @__PURE__ */ b.forwardRef(/* @__PURE__ */ K2(function(e, t) {
	let { __scopeCollapsible: n, open: r, defaultOpen: i, disabled: a, onOpenChange: o, ...s } = e, [c, l] = E2({
		prop: r,
		defaultProp: i ?? !1,
		onChange: o,
		caller: q2
	});
	return /* @__PURE__ */ (0, P.jsx)(X2, {
		scope: n,
		disabled: a,
		contentId: W2(),
		open: c,
		onOpenToggle: b.useCallback(() => l((e) => !e), [l]),
		children: /* @__PURE__ */ (0, P.jsx)(Fy.div, {
			"data-state": i4(c),
			"data-disabled": a ? "" : void 0,
			...s,
			ref: t
		})
	});
}, "Collapsible")), $2 = "CollapsibleTrigger", e4 = /* @__PURE__ */ b.forwardRef(/* @__PURE__ */ K2(function(e, t) {
	let { __scopeCollapsible: n, ...r } = e, i = Z2($2, n);
	return /* @__PURE__ */ (0, P.jsx)(Fy.button, {
		type: "button",
		"aria-controls": i.open ? i.contentId : void 0,
		"aria-expanded": i.open || !1,
		"data-state": i4(i.open),
		"data-disabled": i.disabled ? "" : void 0,
		disabled: i.disabled,
		...r,
		ref: t,
		onClick: p2(e.onClick, i.onOpenToggle)
	});
}, "CollapsibleTrigger")), t4 = "CollapsibleContent", n4 = /* @__PURE__ */ b.forwardRef(/* @__PURE__ */ K2(function(e, t) {
	let { forceMount: n, ...r } = e, i = Z2(t4, e.__scopeCollapsible);
	return /* @__PURE__ */ (0, P.jsx)(P2, {
		present: n || i.open,
		children: ({ present: e }) => /* @__PURE__ */ (0, P.jsx)(r4, {
			...r,
			ref: t,
			present: e
		})
	});
}, "CollapsibleContent")), r4 = /* @__PURE__ */ b.forwardRef(/* @__PURE__ */ K2(function(e, t) {
	let { __scopeCollapsible: n, present: r, children: i, ...a } = e, o = Z2(t4, n), [s, c] = b.useState(r), l = b.useRef(null), u = cy(t, l), d = b.useRef(0), f = d.current, p = b.useRef(0), m = p.current, h = o.open || s, g = b.useRef(h), _ = b.useRef(void 0);
	return b.useEffect(() => {
		let e = requestAnimationFrame(() => g.current = !1);
		return () => cancelAnimationFrame(e);
	}, []), qy(() => {
		let e = l.current;
		if (e) {
			_.current = _.current || {
				transitionDuration: e.style.transitionDuration,
				animationName: e.style.animationName
			}, e.style.transitionDuration = "0s", e.style.animationName = "none";
			let t = e.getBoundingClientRect();
			d.current = t.height, p.current = t.width, g.current || (e.style.transitionDuration = _.current.transitionDuration, e.style.animationName = _.current.animationName), c(r);
		}
	}, [o.open, r]), /* @__PURE__ */ (0, P.jsx)(Fy.div, {
		"data-state": i4(o.open),
		"data-disabled": o.disabled ? "" : void 0,
		id: o.contentId,
		hidden: !h,
		...a,
		ref: u,
		style: {
			"--radix-collapsible-content-height": f ? `${f}px` : void 0,
			"--radix-collapsible-content-width": m ? `${m}px` : void 0,
			...e.style
		},
		children: h && i
	});
}, "CollapsibleContentImpl"));
function i4(e) {
	return e ? "open" : "closed";
}
K2(i4, "getState");
// node_modules/@radix-ui/react-direction/dist/index.mjs
var a4 = Object.defineProperty, o4 = (e, t) => a4(e, "name", {
	value: t,
	configurable: !0
}), s4 = {
	LTR: "ltr",
	RTL: "rtl"
}, c4 = b.createContext(void 0);
function l4(e) {
	let t = b.useContext(c4);
	return e || t || s4.LTR;
}
o4(l4, "useDirection");
// node_modules/@radix-ui/react-accordion/dist/index.mjs
var u4 = Object.defineProperty, d4 = (e, t) => u4(e, "name", {
	value: t,
	configurable: !0
}), f4 = {
	Single: "single",
	Multiple: "multiple"
}, p4 = {
	Vertical: "vertical",
	Horizontal: "horizontal"
}, m4 = {
	LTR: "ltr",
	RTL: "rtl"
}, h4 = "Accordion", g4 = [
	"Home",
	"End",
	"ArrowDown",
	"ArrowUp",
	"ArrowLeft",
	"ArrowRight"
], [_4, { useGetCollection: v4, createCollectionScope: y4 }] = /* @__PURE__ */ i2(h4), [b4, x4] = /* @__PURE__ */ By(h4, [y4, Y2]), S4 = Y2(), C4 = /* @__PURE__ */ b.forwardRef(/* @__PURE__ */ d4(function(e, t) {
	let { type: n, ...r } = e, i = r, a = r;
	return /* @__PURE__ */ (0, P.jsx)(_4.Provider, {
		scope: e.__scopeAccordion,
		children: n === f4.Multiple ? /* @__PURE__ */ (0, P.jsx)(k4, {
			...a,
			ref: t
		}) : /* @__PURE__ */ (0, P.jsx)(O4, {
			...i,
			ref: t
		})
	});
}, "Accordion")), [w4, T4] = b4(h4), [E4, D4] = b4(h4, { collapsible: !1 }), O4 = /* @__PURE__ */ b.forwardRef(/* @__PURE__ */ d4(function(e, t) {
	let { value: n, defaultValue: r, onValueChange: i = /* @__PURE__ */ d4(() => {}, "onValueChange"), collapsible: a = !1, ...o } = e, [s, c] = E2({
		prop: n,
		defaultProp: r ?? "",
		onChange: i,
		caller: h4
	});
	return /* @__PURE__ */ (0, P.jsx)(w4, {
		scope: e.__scopeAccordion,
		value: b.useMemo(() => s ? [s] : [], [s]),
		onItemOpen: c,
		onItemClose: b.useCallback(() => a && c(""), [a, c]),
		children: /* @__PURE__ */ (0, P.jsx)(E4, {
			scope: e.__scopeAccordion,
			collapsible: a,
			children: /* @__PURE__ */ (0, P.jsx)(M4, {
				...o,
				ref: t
			})
		})
	});
}, "AccordionImplSingle")), k4 = /* @__PURE__ */ b.forwardRef(/* @__PURE__ */ d4(function(e, t) {
	let { value: n, defaultValue: r, onValueChange: i = /* @__PURE__ */ d4(() => {}, "onValueChange"), ...a } = e, [o, s] = E2({
		prop: n,
		defaultProp: r ?? [],
		onChange: i,
		caller: h4
	}), c = b.useCallback((e) => s((t = []) => [...t, e]), [s]), l = b.useCallback((e) => s((t = []) => t.filter((t) => t !== e)), [s]);
	return /* @__PURE__ */ (0, P.jsx)(w4, {
		scope: e.__scopeAccordion,
		value: o,
		onItemOpen: c,
		onItemClose: l,
		children: /* @__PURE__ */ (0, P.jsx)(E4, {
			scope: e.__scopeAccordion,
			collapsible: !0,
			children: /* @__PURE__ */ (0, P.jsx)(M4, {
				...a,
				ref: t
			})
		})
	});
}, "AccordionImplMultiple")), [A4, j4] = b4(h4), M4 = /* @__PURE__ */ b.forwardRef(/* @__PURE__ */ d4(function(e, t) {
	let { __scopeAccordion: n, disabled: r, dir: i, orientation: a = p4.Vertical, ...o } = e, s = cy(b.useRef(null), t), c = v4(n), l = l4(i) === m4.LTR, u = p2(e.onKeyDown, (e) => {
		if (!g4.includes(e.key)) return;
		let t = c(), n = e.target, r = t.filter(([, e]) => !e.element.disabled), i = r.findIndex(([, e]) => e.element === n), o = r.size;
		if (i === -1) return;
		e.preventDefault();
		let s = i, u = o - 1, d = /* @__PURE__ */ d4(() => {
			s = i + 1, s > u && (s = 0);
		}, "moveNext"), f = /* @__PURE__ */ d4(() => {
			s = i - 1, s < 0 && (s = u);
		}, "movePrev");
		switch (e.key) {
			case "Home":
				s = 0;
				break;
			case "End":
				s = u;
				break;
			case "ArrowRight":
				a === p4.Horizontal && (l ? d() : f());
				break;
			case "ArrowDown":
				a === p4.Vertical && d();
				break;
			case "ArrowLeft":
				a === p4.Horizontal && (l ? f() : d());
				break;
			case "ArrowUp": a === p4.Vertical && f();
		}
		let p = s % o;
		r.at(p)?.element.focus();
	});
	return /* @__PURE__ */ (0, P.jsx)(A4, {
		scope: n,
		disabled: r,
		direction: i,
		orientation: a,
		children: /* @__PURE__ */ (0, P.jsx)(_4.Slot, {
			scope: n,
			children: /* @__PURE__ */ (0, P.jsx)(Fy.div, {
				...o,
				"data-orientation": a,
				ref: s,
				onKeyDown: r ? void 0 : u
			})
		})
	});
}, "AccordionImpl")), N4 = "AccordionItem", [P4, F4] = b4(N4), I4 = /* @__PURE__ */ b.forwardRef(/* @__PURE__ */ d4(function(e, t) {
	let { __scopeAccordion: n, value: r, ...i } = e, a = j4(N4, n), o = T4(N4, n), s = S4(n), c = W2(), l = r && o.value.includes(r) || !1, u = a.disabled || e.disabled;
	return /* @__PURE__ */ (0, P.jsx)(P4, {
		scope: n,
		open: l,
		disabled: u,
		triggerId: c,
		children: /* @__PURE__ */ (0, P.jsx)(Q2, {
			"data-orientation": a.orientation,
			"data-state": U4(l),
			...s,
			...i,
			ref: t,
			disabled: u,
			open: l,
			onOpenChange: (e) => {
				e ? o.onItemOpen(r) : o.onItemClose(r);
			}
		})
	});
}, "AccordionItem")), L4 = "AccordionHeader", R4 = /* @__PURE__ */ b.forwardRef(/* @__PURE__ */ d4(function(e, t) {
	let { __scopeAccordion: n, ...r } = e, i = j4(h4, n), a = F4(L4, n);
	return /* @__PURE__ */ (0, P.jsx)(Fy.h3, {
		"data-orientation": i.orientation,
		"data-state": U4(a.open),
		"data-disabled": a.disabled ? "" : void 0,
		...r,
		ref: t
	});
}, "AccordionHeader")), z4 = "AccordionTrigger", B4 = /* @__PURE__ */ b.forwardRef(/* @__PURE__ */ d4(function(e, t) {
	let { __scopeAccordion: n, ...r } = e, i = j4(h4, n), a = F4(z4, n), o = D4(z4, n), s = S4(n);
	return /* @__PURE__ */ (0, P.jsx)(_4.ItemSlot, {
		scope: n,
		children: /* @__PURE__ */ (0, P.jsx)(e4, {
			"aria-disabled": a.open && !o.collapsible || void 0,
			"data-orientation": i.orientation,
			id: a.triggerId,
			...s,
			...r,
			ref: t
		})
	});
}, "AccordionTrigger")), V4 = "AccordionContent", H4 = /* @__PURE__ */ b.forwardRef(/* @__PURE__ */ d4(function(e, t) {
	let { __scopeAccordion: n, ...r } = e, i = j4(h4, n), a = F4(V4, n), o = S4(n);
	return /* @__PURE__ */ (0, P.jsx)(n4, {
		role: "region",
		"aria-labelledby": a.triggerId,
		"data-orientation": i.orientation,
		...o,
		...r,
		ref: t,
		style: {
			"--radix-accordion-content-height": "var(--radix-collapsible-content-height)",
			"--radix-accordion-content-width": "var(--radix-collapsible-content-width)",
			...e.style
		}
	});
}, "AccordionContent"));
function U4(e) {
	return e ? "open" : "closed";
}
d4(U4, "getState");
// node_modules/@animate-ui/react/dist/primitives/radix-ui/accordion/accordion.js
var [W4, G4] = Lv("Accordion.Root"), [K4, q4] = Lv("Accordion.Item");
function J4(e) {
	let t = e.value !== void 0, [n, r] = b.useState(e.defaultValue), i = t ? e.value : n, a = (n) => {
		t || r(n), e.onValueChange?.(n);
	};
	return /* @__PURE__ */ (0, P.jsx)(W4, {
		value: { value: i },
		children: /* @__PURE__ */ (0, P.jsx)(Mv, { children: /* @__PURE__ */ (0, P.jsx)(C4, {
			...e,
			onValueChange: a
		}) })
	});
}
function Y4(e) {
	let { value: t } = G4(), n = Array.isArray(t) ? t.includes(e.value) : t === e.value;
	return /* @__PURE__ */ (0, P.jsx)(K4, {
		value: { open: n },
		children: /* @__PURE__ */ (0, P.jsx)(I4, { ...e })
	});
}
var X4 = R4, Z4 = B4;
function Q4({ forceMount: e, asChild: t, children: n, transition: r, exitTransition: i, ...a }) {
	let { open: o } = q4(), { enter: s, exit: c } = Zv(r, i), l = b.useRef(null);
	b.useLayoutEffect(() => Jv(l.current), [o]);
	let u = ny(t, n);
	return /* @__PURE__ */ (0, P.jsx)(O1, { children: (o || e) && /* @__PURE__ */ (0, P.jsx)(H4, {
		...a,
		forceMount: !0,
		asChild: !0,
		children: /* @__PURE__ */ (0, P.jsx)(ry, {
			element: u.element,
			ref: l,
			initial: zv,
			animate: o ? {
				...Bv,
				transition: s
			} : {
				...zv,
				transition: c
			},
			exit: {
				...zv,
				transition: c
			},
			onAnimationStart: () => Kv(l.current),
			onAnimationComplete: () => {
				o && qv(l.current);
			},
			inert: !o,
			style: {
				...Gv,
				"--radix-collapsible-content-height": "auto",
				"--radix-accordion-content-height": "auto"
			},
			children: u.inner
		})
	}) });
}
J4.displayName = "Accordion", Y4.displayName = "AccordionItem", Q4.displayName = "AccordionContent";
// src/components/ui/accordion.jsx
var $4 = J4, e3 = y.forwardRef(({ className: e, ...t }, n) => /* @__PURE__ */ (0, P.jsx)(Y4, {
	ref: n,
	className: Dt("border-b border-solid border-border last:border-b-0", e),
	...t
}));
e3.displayName = "AccordionItem";
var t3 = y.forwardRef(({ className: e, children: t, ...n }, r) => /* @__PURE__ */ (0, P.jsx)(X4, {
	className: "flex",
	children: /* @__PURE__ */ (0, P.jsxs)(Z4, {
		ref: r,
		className: Dt("group flex flex-1 cursor-pointer items-center justify-between gap-3 rounded-md py-3.5 text-left text-[14px] font-medium text-foreground transition-colors hover:text-rosso focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 [&[data-state=open]>svg]:rotate-180", e),
		...n,
		children: [t, /* @__PURE__ */ (0, P.jsx)(en, {
			className: "pointer-events-none size-4 shrink-0 text-muted-foreground transition-transform duration-200",
			"aria-hidden": "true"
		})]
	})
}));
t3.displayName = "AccordionTrigger";
var n3 = y.forwardRef(({ className: e, children: t, ...n }, r) => /* @__PURE__ */ (0, P.jsx)(Q4, {
	ref: r,
	className: Dt("overflow-hidden text-[13px]", e),
	...n,
	children: /* @__PURE__ */ (0, P.jsx)("div", {
		className: "pb-4 pt-0 leading-relaxed text-muted-foreground",
		children: t
	})
}));
n3.displayName = "AccordionContent";
// src/pannelli/Faq.jsx
var r3 = [
	["L'app è ufficiale TPER?", "No: è un progetto indipendente che usa i dati aperti di TPER. Per comunicazioni ufficiali vale tper.it."],
	["Come segnalo un problema?", "Apri una segnalazione su GitHub (voce Contatti nel menu del browser) indicando linea, fermata e ora: senza account non possiamo risalire a te, quindi serve che la scriva tu."],
	["Perché a volte il tempo reale non risponde?", "Le previsioni dei bus arrivano da HelloBus, che non espone CORS: passiamo da un relay. Le posizioni GPS dei bus e i ritardi dei treni arrivano dai feed GTFS-RT pubblicati da BusOne. Se un servizio è giù restano gli orari programmati, senza ritardi o posizioni inventati."],
	["I miei dati sono al sicuro?", "Sì: preferiti, viaggi e impostazioni restano nel telefono. Non c'è tracking, non c'è analytics, non c'è pubblicità."],
	["Perché manca la linea che cerco?", "Gli orari coprono il bacino bolognese. Le fermate di altri bacini (Ferrara, Ravenna) possono non avere orari programmati: lì si vede solo il tempo reale, quando disponibile."],
	["Posso usarla offline?", "Sì per fermate, orari e preferiti già scaricati. La mappa ha bisogno della rete, salvo le tessere già viste."],
	["Come la installo?", "Android: menu del browser → Installa app. iPhone: Condividi → Aggiungi alla schermata Home."],
	["Come attivo le notifiche?", "Menu → Notifiche. Su iPhone servono iOS 16.4 o successivo e l'app aggiunta alla Home."],
	["Come cambio lingua o dimensione del testo?", "Menu → Impostazioni → Aspetto: lingua, dimensione, alto contrasto, caratteri leggibili."],
	["Perché non ci sono scooter o taxi?", "L'app è nata per il trasporto pubblico di Bologna: aggiungere altri modi significherebbe dati che non possiamo verificare."]
];
function i3() {
	let [e, t] = y.useState(""), n = y.useRef(null);
	y.useEffect(() => {
		n.current && n.current.focus();
	}, []);
	let r = e.trim().toLowerCase(), i = r3.map(([e, t]) => {
		let n = [F(e), F(t)], i = (n.join(" ") + " " + e + " " + t).toLowerCase();
		return {
			domanda: n[0],
			risposta: n[1],
			mostra: !r || i.includes(r)
		};
	}), a = i.some((e) => e.mostra);
	return /* @__PURE__ */ (0, P.jsxs)("div", { children: [
		/* @__PURE__ */ (0, P.jsxs)("div", {
			className: "relative mb-3",
			children: [/* @__PURE__ */ (0, P.jsx)(an, {
				size: 16,
				className: "pointer-events-none absolute left-3 top-1/2 z-10 -translate-y-1/2 text-muted-foreground",
				"aria-hidden": "true"
			}), /* @__PURE__ */ (0, P.jsx)(fn, {
				ref: n,
				id: "faq-cerca",
				type: "search",
				value: e,
				onChange: (e) => t(e.target.value),
				placeholder: F("Cerca nelle domande"),
				"aria-label": F("Cerca nelle domande frequenti"),
				className: "border-solid pl-9"
			})]
		}),
		/* @__PURE__ */ (0, P.jsx)(Mt, {
			className: "mb-1 px-4",
			children: /* @__PURE__ */ (0, P.jsx)($4, {
				type: "single",
				collapsible: !0,
				id: "faq-elenco",
				className: "w-full",
				children: i.map((e, t) => /* @__PURE__ */ (0, P.jsxs)(e3, {
					value: "voce-" + t,
					hidden: !e.mostra,
					"data-voce": t,
					children: [/* @__PURE__ */ (0, P.jsx)(t3, { children: e.domanda }), /* @__PURE__ */ (0, P.jsx)(n3, { children: /* @__PURE__ */ (0, P.jsx)("p", { children: e.risposta }) })]
				}, t))
			})
		}),
		/* @__PURE__ */ (0, P.jsx)("p", {
			className: "menu-nota-notifiche",
			id: "faq-vuoto",
			hidden: a,
			children: F("Nessun risultato.")
		})
	] });
}
// node_modules/@animate-ui/react/dist/primitives/slot/index.js
function a3(...e) {
	return (t) => {
		e.forEach((e) => {
			e && (typeof e == "function" ? e(t) : e.current = t);
		});
	};
}
function o3(e, t) {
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
function s3({ children: e, ref: t, ...n }) {
	let r = b.isValidElement(e) ? e : null, i = r?.type, a = typeof i == "object" && !!i && X0(i), o = b.useMemo(() => i === void 0 ? null : a ? i : hv.create(i), [a, i]);
	if (!r || !o) return null;
	let { ref: s, ...c } = r.props, l = o3(c, n);
	return /* @__PURE__ */ (0, P.jsx)(o, {
		...l,
		ref: a3(s, t)
	});
}
// node_modules/@animate-ui/react/dist/primitives/buttons/_button.js
var c3 = Tv.spring.press, l3 = Tv.scale.press;
// node_modules/@animate-ui/react/dist/primitives/buttons/button/index.js
function u3(e) {
	return /* @__PURE__ */ (0, P.jsx)(Mv, { children: /* @__PURE__ */ (0, P.jsx)(d3, { ...e }) });
}
function d3({ hoverScale: e = 1, tapScale: t = l3, asChild: n = !1, transition: r, ...i }) {
	let a = Iv(), o = kv(c3), s = n ? s3 : hv.button;
	return /* @__PURE__ */ (0, P.jsx)(s, {
		"data-slot": "button",
		initial: a ? void 0 : { transform: "scale(1)" },
		whileTap: a ? void 0 : { transform: `scale(${t})` },
		whileHover: a || e === 1 ? void 0 : { transform: `scale(${e})` },
		transition: r ?? o,
		...i
	});
}
// src/components/ui/button.jsx
var f3 = ee("inline-flex cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50", {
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
			icon: "size-9 [&_svg]:size-4 [&_svg]:shrink-0",
			shell: ""
		}
	},
	defaultVariants: {
		variant: "default",
		size: "default"
	}
}), p3 = y.forwardRef(({ className: e, variant: t, size: n, asChild: r = !1, ...i }, a) => {
	let o = Dt(n === "shell" ? e : f3({
		variant: t,
		size: n,
		className: e
	}));
	return r ? /* @__PURE__ */ (0, P.jsx)(Cy, {
		ref: a,
		className: o || void 0,
		...i
	}) : /* @__PURE__ */ (0, P.jsx)(u3, {
		ref: a,
		"data-slot": "button",
		className: o || void 0,
		...i
	});
});
p3.displayName = "Button";
// src/pannelli/Dati.jsx
function m3({ chiavi: e, onEsporta: t, onCancella: n }) {
	let r = Array.isArray(e) ? e : [];
	return /* @__PURE__ */ (0, P.jsxs)("div", { children: [
		/* @__PURE__ */ (0, P.jsx)("p", {
			className: "menu-nota-notifiche",
			children: F("Queste sono tutte le chiavi che l'app scrive nel tuo telefono: preferiti, viaggi, storico ritardi, impostazioni. Nessuna di queste è inviata a un server di terze parti, e l'app non ha analytics né tracking.")
		}),
		/* @__PURE__ */ (0, P.jsx)(Mt, {
			className: "mb-1 overflow-hidden",
			children: /* @__PURE__ */ (0, P.jsx)("ul", {
				className: "stato-servizio m-0 list-none p-0",
				children: r.length > 0 ? r.map((e) => /* @__PURE__ */ (0, P.jsxs)("li", {
					className: "flex items-center gap-2 border-b border-solid border-border px-4 py-3 text-[13px] text-foreground last:border-b-0",
					children: [/* @__PURE__ */ (0, P.jsx)("span", {
						className: "spazio flex-1 break-all",
						children: e.nome
					}), /* @__PURE__ */ (0, P.jsxs)("span", {
						className: "esito shrink-0 text-[12px] tabular-nums text-muted-foreground",
						children: [e.byte, " byte"]
					})]
				}, e.nome)) : /* @__PURE__ */ (0, P.jsx)("li", {
					className: "flex items-center gap-2 px-4 py-3 text-[13px] text-foreground",
					children: /* @__PURE__ */ (0, P.jsx)("span", {
						className: "spazio flex-1",
						children: F("Niente salvato")
					})
				})
			})
		}),
		/* @__PURE__ */ (0, P.jsxs)("div", {
			className: "dati-azioni mt-3.5 flex gap-2",
			children: [/* @__PURE__ */ (0, P.jsx)(p3, {
				type: "button",
				id: "dati-esporta",
				variant: "outline",
				className: "min-h-11 flex-1 border-solid",
				onClick: t,
				children: F("Esporta (JSON)")
			}), /* @__PURE__ */ (0, P.jsx)(p3, {
				type: "button",
				id: "dati-cancella",
				variant: "outline",
				className: "pericolo min-h-11 flex-1 border-solid border-rosso text-rosso hover:text-rosso",
				onClick: n,
				children: F("Cancella tutto")
			})]
		}),
		/* @__PURE__ */ (0, P.jsx)("p", {
			className: "menu-nota-notifiche",
			children: F("La cancellazione toglie preferiti, viaggi e impostazioni da questo telefono: non si può annullare. Esporta prima, se ti servono.")
		})
	] });
}
// src/pannelli/ElencoAvvisi.jsx
var h3 = [
	["", "Tutte le città"],
	["bologna", "Bologna"],
	["ferrara", "Ferrara"]
];
function g3({ riga: e, indice: t, onLinea: n, onTieni: r, onAscolta: i }) {
	let { chiave: a, titolo: o, href: s, sommario: c, meta: l, linee: u, scaduta: d, tenuta: f } = e;
	return /* @__PURE__ */ (0, P.jsxs)("li", {
		className: "avviso-card scheda-entra" + (d ? " avviso-scaduta" : ""),
		style: { "--ritardo": t * 45 + "ms" },
		children: [
			/* @__PURE__ */ (0, P.jsxs)("div", {
				className: "avviso-testa",
				children: [
					/* @__PURE__ */ (0, P.jsx)(ln, {
						size: 22,
						className: "avviso-ico",
						"aria-hidden": "true"
					}),
					s ? /* @__PURE__ */ (0, P.jsx)("a", {
						className: "avviso-titolo",
						href: s,
						target: "_blank",
						rel: "noopener noreferrer",
						children: o
					}) : /* @__PURE__ */ (0, P.jsx)("span", {
						className: "avviso-titolo",
						children: o
					}),
					s ? /* @__PURE__ */ (0, P.jsx)(nn, {
						size: 18,
						className: "avviso-freccia",
						"aria-hidden": "true"
					}) : null
				]
			}),
			c ? /* @__PURE__ */ (0, P.jsx)("p", {
				className: "avviso-testo",
				children: c
			}) : null,
			u.length > 0 ? /* @__PURE__ */ (0, P.jsx)("div", {
				className: "avviso-linee",
				children: u.map((e) => /* @__PURE__ */ (0, P.jsx)(p3, {
					type: "button",
					variant: "ghost",
					size: "sm",
					className: "avviso-linea",
					"data-linea": e.nome,
					"aria-label": F("Apri la linea " + e.nome),
					style: e.sfondo ? {
						background: e.sfondo,
						color: e.inchiostro
					} : void 0,
					onClick: () => n(e.nome),
					children: e.nome
				}, e.nome))
			}) : null,
			/* @__PURE__ */ (0, P.jsxs)("div", {
				className: "avviso-piede",
				children: [/* @__PURE__ */ (0, P.jsxs)("span", {
					className: "avviso-meta",
					children: [l.testo ? /* @__PURE__ */ (0, P.jsx)("time", {
						dateTime: l.iso,
						children: F(l.testo)
					}) : null, l.fonte ? /* @__PURE__ */ (0, P.jsxs)(P.Fragment, { children: [/* @__PURE__ */ (0, P.jsx)("span", { children: "·" }), /* @__PURE__ */ (0, P.jsx)("span", { children: F(l.fonte) })] }) : null]
				}), /* @__PURE__ */ (0, P.jsxs)("span", {
					className: "avviso-azioni",
					children: [
						/* @__PURE__ */ (0, P.jsx)(p3, {
							type: "button",
							variant: "outline",
							size: "icon",
							className: "avviso-azione",
							"data-ascolta": a,
							"aria-label": F("Ascolta questa voce"),
							onClick: () => i(a),
							children: /* @__PURE__ */ (0, P.jsx)(dn, {
								size: 18,
								"aria-hidden": "true"
							})
						}),
						/* @__PURE__ */ (0, P.jsx)(p3, {
							type: "button",
							variant: "outline",
							size: "icon",
							className: "avviso-azione avviso-tieni",
							"data-tieni": a,
							"aria-pressed": f ? "true" : "false",
							"aria-label": F(f ? "Togli dai tenuti" : "Tieni questa"),
							onClick: () => r(a),
							children: /* @__PURE__ */ (0, P.jsx)(sn, {
								size: 18,
								fill: f ? "currentColor" : "none",
								"aria-hidden": "true"
							})
						}),
						d ? /* @__PURE__ */ (0, P.jsx)(jt, {
							variant: "soft",
							className: "avviso-tipo avviso-tipo-scaduta",
							children: F("Scaduta")
						}) : u.length > 0 ? /* @__PURE__ */ (0, P.jsx)(jt, {
							variant: "soft",
							className: "avviso-tipo",
							children: F("Bus")
						}) : null
					]
				})]
			})
		]
	});
}
function _3({ id: e, filtri: t, stato: n, righe: r, vuoto: i, riepilogo: a, focusTieni: o, onCerca: s, onMie: c, onCitta: l, onTutte: u, onRiprova: d, onTieni: f, onAscolta: p, onLinea: m, onFocusFatto: h }) {
	let g = y.useRef(null);
	return y.useEffect(() => {
		if (!o || !g.current) return;
		let e = g.current.querySelector("[data-tieni=\"" + o.replace(/\"/g, "\\\"") + "\"]");
		e && e.focus(), h && h();
	}, [
		o,
		r,
		h
	]), /* @__PURE__ */ (0, P.jsxs)("div", {
		ref: g,
		children: [
			/* @__PURE__ */ (0, P.jsxs)("div", {
				className: "avvisi-filtri",
				id: e + "-filtri",
				children: [
					/* @__PURE__ */ (0, P.jsxs)("div", {
						className: "relative mb-2",
						children: [/* @__PURE__ */ (0, P.jsx)(an, {
							size: 16,
							className: "pointer-events-none absolute left-3 top-1/2 z-10 -translate-y-1/2 text-muted-foreground",
							"aria-hidden": "true"
						}), /* @__PURE__ */ (0, P.jsx)(fn, {
							type: "search",
							className: "avvisi-cerca border-solid",
							id: e + "-cerca",
							placeholder: F("Cerca via, linea o quartiere"),
							"aria-label": F("Cerca nelle voci"),
							value: t.cercaTesto,
							onChange: (e) => s(e.target.value)
						})]
					}),
					/* @__PURE__ */ (0, P.jsxs)("div", {
						className: "avvisi-scelte",
						role: "group",
						"aria-label": F("Filtri delle voci"),
						children: [t.mieCount > 0 ? /* @__PURE__ */ (0, P.jsx)(p3, {
							type: "button",
							variant: t.mie ? "default" : "outline",
							size: "sm",
							className: "chip-avviso",
							"data-mie": "1",
							"aria-pressed": t.mie ? "true" : "false",
							onClick: c,
							children: F("Le mie linee (" + t.mieCount + ")")
						}) : null, h3.map(([e, n]) => /* @__PURE__ */ (0, P.jsx)(p3, {
							type: "button",
							variant: t.citta === e ? "default" : "outline",
							size: "sm",
							className: "chip-avviso",
							"data-citta": e,
							"aria-pressed": t.citta === e ? "true" : "false",
							onClick: () => l(e),
							children: F(n)
						}, e || "tutte"))]
					}),
					t.mieCount > 0 ? null : /* @__PURE__ */ (0, P.jsx)("p", {
						className: "menu-nota-notifiche",
						children: F("Aggiungi un preferito, una linea da evitare o salva un viaggio per usare «Le mie linee».")
					})
				]
			}),
			/* @__PURE__ */ (0, P.jsx)("p", {
				className: "menu-nota-notifiche",
				id: e + "-stato",
				"aria-live": "polite",
				children: n.caricamento ? F(n.testoCarico) : n.errore ? /* @__PURE__ */ (0, P.jsxs)(P.Fragment, { children: [
					F(n.testoErrore),
					" ",
					/* @__PURE__ */ (0, P.jsx)(p3, {
						type: "button",
						variant: "link",
						size: "sm",
						className: "notizie-riprova",
						id: e + "-riprova",
						onClick: d,
						children: F("Riprova")
					})
				] }) : /* @__PURE__ */ (0, P.jsxs)(P.Fragment, { children: [
					n.quando ? /* @__PURE__ */ (0, P.jsx)("span", {
						className: "avvisi-quando",
						children: F(n.quando)
					}) : null,
					n.nota ? /* @__PURE__ */ (0, P.jsxs)(P.Fragment, { children: [" ", /* @__PURE__ */ (0, P.jsx)("span", {
						className: "avvisi-nota",
						children: F(n.nota)
					})] }) : null,
					n.lettura ? /* @__PURE__ */ (0, P.jsxs)(P.Fragment, { children: [" ", /* @__PURE__ */ (0, P.jsx)("span", {
						className: "avvisi-lettura",
						children: F("letto " + n.lettura)
					})] }) : null,
					" ",
					/* @__PURE__ */ (0, P.jsx)(p3, {
						type: "button",
						variant: "link",
						size: "sm",
						className: "notizie-riprova",
						"data-riprova-pannello": "1",
						"aria-label": F("Riprova ad aggiornare"),
						onClick: d,
						children: F("Riprova")
					})
				] })
			}),
			/* @__PURE__ */ (0, P.jsx)("p", {
				className: "avvisi-riepilogo",
				"aria-live": "polite",
				hidden: !a,
				children: a ? /* @__PURE__ */ (0, P.jsxs)(P.Fragment, { children: [
					F(a),
					" ",
					/* @__PURE__ */ (0, P.jsx)(p3, {
						type: "button",
						variant: "outline",
						size: "sm",
						className: "avvisi-mostra-tutte",
						"data-tutte": "1",
						onClick: u,
						children: F("Torna a tutte")
					})
				] }) : null
			}),
			/* @__PURE__ */ (0, P.jsx)("ul", {
				className: "notizie-elenco avvisi-elenco",
				id: e + "-elenco",
				children: i ? /* @__PURE__ */ (0, P.jsx)("li", {
					className: "notizia",
					children: /* @__PURE__ */ (0, P.jsx)("p", {
						className: "notizia-testo",
						children: F(i)
					})
				}) : r.map((e, t) => /* @__PURE__ */ (0, P.jsx)(g3, {
					riga: e,
					indice: t,
					onLinea: m,
					onTieni: f,
					onAscolta: p
				}, e.chiave))
			}),
			/* @__PURE__ */ (0, P.jsx)("p", {
				className: "menu-nota-notifiche",
				children: F("Pubblicate da TPER. Restano salvate sul telefono per leggerle anche senza rete.")
			})
		]
	});
}
// src/pannelli/AvvisiServizio.jsx
function v3({ errore: e, vuoto: t, elenco: n }) {
	let r = Array.isArray(n) ? n : [];
	return e ? /* @__PURE__ */ (0, P.jsx)(Mt, {
		className: "box",
		children: F("Avvisi di servizio non disponibili: nessuna copia salvata e rete non raggiungibile. Riprova più tardi.")
	}) : r.length ? /* @__PURE__ */ (0, P.jsx)("div", {
		className: "avvisi-elenco",
		children: r.map((e, t) => /* @__PURE__ */ (0, P.jsxs)("article", {
			className: "avviso-dettaglio scheda-entra" + (e.grave ? " grave" : ""),
			style: { "--ritardo": t * 45 + "ms" },
			children: [
				/* @__PURE__ */ (0, P.jsxs)("div", {
					className: "avviso-dettaglio-testa",
					children: [
						/* @__PURE__ */ (0, P.jsx)("h3", { children: e.titolo }),
						e.perTe ? /* @__PURE__ */ (0, P.jsx)(jt, {
							variant: "outline",
							className: "avviso-verifica avviso-per-te",
							children: F("Per te")
						}) : null,
						e.daVerificare ? /* @__PURE__ */ (0, P.jsx)(jt, {
							variant: "soft",
							className: "avviso-verifica",
							children: F("da verificare")
						}) : null
					]
				}),
				e.testo ? /* @__PURE__ */ (0, P.jsx)("p", { children: e.testo }) : null,
				e.linee.length ? /* @__PURE__ */ (0, P.jsxs)("p", {
					className: "avviso-linee",
					children: [
						F("Linee:"),
						" ",
						/* @__PURE__ */ (0, P.jsx)("b", { children: e.linee.join(" · ") })
					]
				}) : null,
				e.fermate.length ? /* @__PURE__ */ (0, P.jsxs)("p", {
					className: "avviso-linee",
					children: [
						F("Fermate:"),
						" ",
						/* @__PURE__ */ (0, P.jsx)("b", { children: e.fermate.join(" · ") })
					]
				}) : null,
				/* @__PURE__ */ (0, P.jsx)("p", {
					className: "avviso-meta",
					children: F(e.meta)
				}),
				e.nota ? /* @__PURE__ */ (0, P.jsx)("p", {
					className: "avviso-nota",
					children: e.nota
				}) : null,
				e.link ? /* @__PURE__ */ (0, P.jsx)(p3, {
					asChild: !0,
					variant: "link",
					size: "sm",
					className: "avviso-link",
					children: /* @__PURE__ */ (0, P.jsx)("a", {
						href: e.link,
						target: "_blank",
						rel: "noopener noreferrer",
						children: F("Apri la notizia TPER")
					})
				}) : null
			]
		}, e.id))
	}) : /* @__PURE__ */ (0, P.jsx)(Mt, {
		className: "box",
		children: F(t || "Nessun avviso attivo per oggi.")
	});
}
// src/pannelli/StatoApp.jsx
function y3({ parti: e, mostraAzione: t, onControlla: n }) {
	return /* @__PURE__ */ (0, P.jsxs)("div", {
		className: "stato-dettagli",
		children: [(Array.isArray(e) ? e : []).map((e, t) => /* @__PURE__ */ (0, P.jsx)("p", {
			className: "stato-dettaglio",
			children: F(e)
		}, t)), t ? /* @__PURE__ */ (0, P.jsx)(p3, {
			type: "button",
			variant: "secondary",
			onClick: n,
			children: F("Controlla i servizi")
		}) : null]
	});
}
// src/pannelli/Interruzioni.jsx
function b3({ elenco: e }) {
	let t = Array.isArray(e) ? e : [];
	return t.length ? /* @__PURE__ */ (0, P.jsxs)(P.Fragment, { children: [/* @__PURE__ */ (0, P.jsx)("p", {
		className: "nota-piccola",
		children: F("Solo avvisi verificati con gravità alta e una parola di interruzione nel testo: non sono tutte le notizie TPER.")
	}), /* @__PURE__ */ (0, P.jsx)("div", {
		className: "interruzioni-elenco",
		children: t.map((e, t) => /* @__PURE__ */ (0, P.jsxs)("article", {
			className: "interruzione scheda-entra",
			style: { "--ritardo": t * 45 + "ms" },
			children: [
				/* @__PURE__ */ (0, P.jsx)("h3", { children: e.titolo }),
				e.testo ? /* @__PURE__ */ (0, P.jsx)("p", { children: e.testo }) : null,
				e.linee.length ? /* @__PURE__ */ (0, P.jsx)("p", {
					className: "interruzione-linee",
					children: F("Linee: " + e.linee.join(" · "))
				}) : null,
				e.fermate.length ? /* @__PURE__ */ (0, P.jsxs)("p", {
					className: "interruzione-fermate",
					children: [
						F("Fermate:"),
						" ",
						e.fermate.map((e, t) => /* @__PURE__ */ (0, P.jsxs)(y.Fragment, { children: [t > 0 ? " " : "", /* @__PURE__ */ (0, P.jsx)(p3, {
							type: "button",
							variant: "secondary",
							size: "sm",
							className: "chip-pref",
							"data-interruzione-fermata": e.id,
							children: e.nome
						})] }, e.id))
					]
				}) : null,
				/* @__PURE__ */ (0, P.jsx)("p", {
					className: "interruzione-meta",
					children: F(e.meta)
				}),
				/* @__PURE__ */ (0, P.jsxs)("div", {
					className: "interruzione-azioni",
					children: [e.lineaAlternativa ? /* @__PURE__ */ (0, P.jsx)(p3, {
						type: "button",
						className: "min-h-11 text-[13px]",
						"data-interruzione-alternativa": e.lineaAlternativa,
						children: F("Cerca alternativa senza " + e.lineaAlternativa)
					}) : null, e.fonteUrl ? /* @__PURE__ */ (0, P.jsx)(p3, {
						asChild: !0,
						variant: "outline",
						className: "min-h-11 text-[13px]",
						children: /* @__PURE__ */ (0, P.jsx)("a", {
							href: e.fonteUrl,
							target: "_blank",
							rel: "noopener noreferrer",
							children: F("Fonte")
						})
					}) : null]
				})
			]
		}, e.chiave))
	})] }) : /* @__PURE__ */ (0, P.jsx)(Mt, {
		className: "box",
		children: F("Nessuna interruzione verificata e attiva oggi. Gli avvisi non verificati restano separati.")
	});
}
// src/pannelli/main.jsx
var x3 = /* @__PURE__ */ new WeakMap();
function S3(e, t) {
	let n = x3.get(e);
	if (n) {
		n.render(t);
		return;
	}
	let r = (0, x.createRoot)(e);
	x3.set(e, r), r.render(t);
}
function C3(e) {
	let t = x3.get(e);
	t && (t.unmount(), x3.delete(e), e.replaceChildren());
}
window.Pannelli = {
	smonta: C3,
	statoServizio(e, t) {
		S3(e, /* @__PURE__ */ (0, P.jsx)(zt, { ...t || {} }));
	},
	faq(e) {
		S3(e, /* @__PURE__ */ (0, P.jsx)(i3, {}));
	},
	dati(e, t) {
		S3(e, /* @__PURE__ */ (0, P.jsx)(m3, { ...t || {} }));
	},
	elencoAvvisi(e, t) {
		S3(e, /* @__PURE__ */ (0, P.jsx)(_3, { ...t || {} }));
	},
	avvisiServizio(e, t) {
		S3(e, /* @__PURE__ */ (0, P.jsx)(v3, { ...t || {} }));
	},
	statoApp(e, t) {
		S3(e, /* @__PURE__ */ (0, P.jsx)(y3, { ...t || {} }));
	},
	interruzioni(e, t) {
		S3(e, /* @__PURE__ */ (0, P.jsx)(b3, { ...t || {} }));
	}
};
