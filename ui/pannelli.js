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
	var Ue = Object.prototype.hasOwnProperty, j = t.unstable_scheduleCallback, We = t.unstable_cancelCallback, Ge = t.unstable_shouldYield, Ke = t.unstable_requestPaint, qe = t.unstable_now, Je = t.unstable_getCurrentPriorityLevel, Ye = t.unstable_ImmediatePriority, Xe = t.unstable_UserBlockingPriority, Ze = t.unstable_NormalPriority, Qe = t.unstable_LowPriority, $e = t.unstable_IdlePriority, et = t.log, tt = t.unstable_setDisableYieldValue, M = null, nt = null;
	function rt(e) {
		if (typeof et == "function" && tt(e), nt && typeof nt.setStrictMode == "function") try {
			nt.setStrictMode(M, e);
		} catch {}
	}
	var it = Math.clz32 ? Math.clz32 : st, at = Math.log, ot = Math.LN2;
	function st(e) {
		return e >>>= 0, e === 0 ? 32 : 31 - (at(e) / ot | 0) | 0;
	}
	var ct = 256, lt = 262144, N = 4194304;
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
		var e = N;
		return N <<= 1, !(N & 62914560) && (N = 4194304), e;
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
	var Et = Math.random().toString(36).slice(2), Dt = "__reactFiber$" + Et, Ot = "__reactProps$" + Et, kt = "__reactContainer$" + Et, At = "__reactEvents$" + Et, jt = "__reactListeners$" + Et, Mt = "__reactHandles$" + Et, Nt = "__reactResources$" + Et, Pt = "__reactMarker$" + Et, Ft = "__reactLoad$" + Et;
	function It(e) {
		delete e[Dt], delete e[Ot], delete e[jt], delete e[Mt];
	}
	function Lt(e) {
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
	function Rt(e) {
		if (e = e[Dt] || e[kt]) {
			var t = e.tag;
			if (t === 5 || t === 6 || t === 13 || t === 31 || t === 26 || t === 27 || t === 3) return e;
		}
		return null;
	}
	function zt(e) {
		var t = e.tag;
		if (t === 5 || t === 26 || t === 27 || t === 6) return e.stateNode;
		throw Error(i(33));
	}
	function Bt(e) {
		var t = e[Nt];
		return t || (t = e[Nt] = {
			hoistableStyles: /* @__PURE__ */ new Map(),
			hoistableScripts: /* @__PURE__ */ new Map()
		}), t;
	}
	function Vt(e) {
		e[Pt] = !0;
	}
	function Ht(e) {
		e[Ft] = void 0;
	}
	var Ut = /* @__PURE__ */ new Set(), Wt = {};
	function Gt(e, t) {
		Kt(e, t), Kt(e + "Capture", t);
	}
	function Kt(e, t) {
		for (Wt[e] = t, e = 0; e < t.length; e++) Ut.add(t[e]);
	}
	var qt = RegExp("^[:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD][:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD\\-.0-9\\u00B7\\u0300-\\u036F\\u203F-\\u2040]*$"), Jt = {}, Yt = {};
	function Xt(e) {
		return Ue.call(Yt, e) ? !0 : Ue.call(Jt, e) ? !1 : qt.test(e) ? Yt[e] = !0 : (Jt[e] = !0, !1);
	}
	var P = !1;
	function Zt() {
		var e = P;
		return P = !1, e;
	}
	function Qt(e, t, n) {
		if (Xt(t)) {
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
	function $t(e, t, n) {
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
	function en(e, t, n, r) {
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
	function tn(e) {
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
	function nn(e) {
		var t = e.type;
		return (e = e.nodeName) && e.toLowerCase() === "input" && (t === "checkbox" || t === "radio");
	}
	function rn(e, t, n) {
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
	function an(e) {
		if (!e._valueTracker) {
			var t = nn(e) ? "checked" : "value";
			e._valueTracker = rn(e, t, "" + e[t]);
		}
	}
	function on(e) {
		if (!e) return !1;
		var t = e._valueTracker;
		if (!t) return !0;
		var n = t.getValue(), r = "";
		return e && (r = nn(e) ? e.checked ? "true" : "false" : e.value), e = r, e !== n && (t.setValue(e), !0);
	}
	var sn = /[\n"\\]/g;
	function cn(e) {
		return e.replace(sn, function(e) {
			return "\\" + e.charCodeAt(0).toString(16) + " ";
		});
	}
	function ln(e, t, n, r, i, a, o, s) {
		e.name = "", o != null && typeof o != "function" && typeof o != "symbol" && typeof o != "boolean" ? e.type = o : e.removeAttribute("type"), t == null ? o !== "submit" && o !== "reset" || e.removeAttribute("value") : o === "number" ? (t === 0 && e.value === "" || e.value != t) && (e.value = "" + tn(t)) : e.value !== "" + tn(t) && (e.value = "" + tn(t)), t == null ? n == null ? r != null && e.removeAttribute("value") : dn(e, tn(n)) : o === "number" && e.value == t ? dn(e, tn(e.value)) : dn(e, tn(t)), i == null && a != null && (e.defaultChecked = !!a), i != null && (e.checked = i && typeof i != "function" && typeof i != "symbol"), s != null && typeof s != "function" && typeof s != "symbol" && typeof s != "boolean" ? e.name = "" + tn(s) : e.removeAttribute("name");
	}
	function un(e, t, n, r, i, a, o, s) {
		if (a != null && typeof a != "function" && typeof a != "symbol" && typeof a != "boolean" && (e.type = a), t != null || n != null) {
			if (!(a !== "submit" && a !== "reset" || t != null)) {
				an(e);
				return;
			}
			n = n == null ? "" : "" + tn(n), t = t == null ? n : "" + tn(t), s || t === e.value || (e.value = t), e.defaultValue = t;
		}
		r = r ?? i, r = typeof r != "function" && typeof r != "symbol" && !!r, e.checked = s ? e.checked : !!r, e.defaultChecked = !!r, o != null && typeof o != "function" && typeof o != "symbol" && typeof o != "boolean" && (e.name = o), an(e);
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
			for (n = "" + tn(n), t = null, i = 0; i < e.length; i++) {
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
		t != null && (t = "" + tn(t), t !== e.value && (e.value = t), n == null) ? e.defaultValue !== t && (e.defaultValue = t) : e.defaultValue = n == null ? "" : "" + tn(n);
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
		n = tn(t), e.defaultValue = n, r = e.textContent, r === n && r !== "" && r !== null && (e.value = r), an(e);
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
			for (var r in n) !n.hasOwnProperty(r) || t != null && t.hasOwnProperty(r) || (r.indexOf("--") === 0 ? e.setProperty(r, "") : r === "float" ? e.cssFloat = "" : e[r] = "", P = !0);
			for (var a in t) r = t[a], t.hasOwnProperty(a) && n[a] !== r && (_n(e, a, r), P = !0);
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
		var t = Rt(e);
		if (t && (e = t.stateNode)) {
			var n = e[Ot] || null;
			switch (e = t.stateNode, t.type) {
				case "input":
					if (ln(e, n.value, n.defaultValue, n.defaultValue, n.checked, n.defaultChecked, n.type, n.name), t = n.name, n.type === "radio" && t != null) {
						for (n = e; n.parentNode;) n = n.parentNode;
						for (n = n.querySelectorAll("input[name=\"" + cn("" + t) + "\"][type=\"radio\"]"), t = 0; t < n.length; t++) {
							var r = n[t];
							if (r !== e && r.form === e.form) {
								var a = r[Ot] || null;
								if (!a) throw Error(i(90));
								ln(r, a.value, a.defaultValue, a.defaultValue, a.checked, a.defaultChecked, a.type, a.name);
							}
						}
						for (t = 0; t < n.length; t++) r = n[t], r.form === e.form && on(r);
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
	function jn(e, t) {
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
	var Mn = typeof window < "u" && window.document !== void 0 && window.document.createElement !== void 0, Nn = !1;
	if (Mn) try {
		var Pn = {};
		Object.defineProperty(Pn, "passive", { get: function() {
			Nn = !0;
		} }), window.addEventListener("test", Pn, Pn), window.removeEventListener("test", Pn, Pn);
	} catch {
		Nn = !1;
	}
	var Fn = null, In = null, Ln = null;
	function Rn() {
		if (Ln) return Ln;
		var e, t = In, n = t.length, r, i = "value" in Fn ? Fn.value : Fn.textContent, a = i.length;
		for (e = 0; e < n && t[e] === i[e]; e++);
		var o = n - e;
		for (r = 1; r <= o && t[n - r] === i[a - r]; r++);
		return Ln = i.slice(e, 1 < r ? 1 - r : void 0);
	}
	function zn(e) {
		var t = e.keyCode;
		return "charCode" in e ? (e = e.charCode, e === 0 && t === 13 && (e = 13)) : e = t, e === 10 && (e = 13), 32 <= e || e === 13 ? e : 0;
	}
	function Bn() {
		return !0;
	}
	function Vn() {
		return !1;
	}
	function Hn(e) {
		function t(t, n, r, i, a) {
			for (var o in this._reactName = t, this._targetInst = r, this.type = n, this.nativeEvent = i, this.target = a, this.currentTarget = null, e) e.hasOwnProperty(o) && (t = e[o], this[o] = t ? t(i) : i[o]);
			return this.isDefaultPrevented = (i.defaultPrevented == null ? !1 === i.returnValue : i.defaultPrevented) ? Bn : Vn, this.isPropagationStopped = Vn, this;
		}
		return E(t.prototype, {
			preventDefault: function() {
				this.defaultPrevented = !0;
				var e = this.nativeEvent;
				e && (e.preventDefault ? e.preventDefault() : typeof e.returnValue != "unknown" && (e.returnValue = !1), this.isDefaultPrevented = Bn);
			},
			stopPropagation: function() {
				var e = this.nativeEvent;
				e && (e.stopPropagation ? e.stopPropagation() : typeof e.cancelBubble != "unknown" && (e.cancelBubble = !0), this.isPropagationStopped = Bn);
			},
			persist: function() {},
			isPersistent: Bn
		}), t;
	}
	var Un = {
		eventPhase: 0,
		bubbles: 0,
		cancelable: 0,
		timeStamp: function(e) {
			return e.timeStamp || Date.now();
		},
		defaultPrevented: 0,
		isTrusted: 0
	}, Wn = Hn(Un), F = E({}, Un, {
		view: 0,
		detail: 0
	}), Gn = Hn(F), Kn, qn, Jn, I = E({}, F, {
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
			return "movementX" in e ? e.movementX : (e !== Jn && (Jn && e.type === "mousemove" ? (Kn = e.screenX - Jn.screenX, qn = e.screenY - Jn.screenY) : qn = Kn = 0, Jn = e), Kn);
		},
		movementY: function(e) {
			return "movementY" in e ? e.movementY : qn;
		}
	}), Yn = Hn(I), Xn = Hn(E({}, I, { dataTransfer: 0 })), Zn = Hn(E({}, F, { relatedTarget: 0 })), Qn = Hn(E({}, Un, {
		animationName: 0,
		elapsedTime: 0,
		pseudoElement: 0
	})), $n = Hn(E({}, Un, { clipboardData: function(e) {
		return "clipboardData" in e ? e.clipboardData : window.clipboardData;
	} })), er = Hn(E({}, Un, { data: 0 })), tr = {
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
	var or = Hn(E({}, F, {
		key: function(e) {
			if (e.key) {
				var t = tr[e.key] || e.key;
				if (t !== "Unidentified") return t;
			}
			return e.type === "keypress" ? (e = zn(e), e === 13 ? "Enter" : String.fromCharCode(e)) : e.type === "keydown" || e.type === "keyup" ? nr[e.keyCode] || "Unidentified" : "";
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
			return e.type === "keypress" ? zn(e) : 0;
		},
		keyCode: function(e) {
			return e.type === "keydown" || e.type === "keyup" ? e.keyCode : 0;
		},
		which: function(e) {
			return e.type === "keypress" ? zn(e) : e.type === "keydown" || e.type === "keyup" ? e.keyCode : 0;
		}
	})), sr = Hn(E({}, I, {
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
	})), cr = Hn(E({}, Un, { submitter: 0 })), lr = Hn(E({}, F, {
		touches: 0,
		targetTouches: 0,
		changedTouches: 0,
		altKey: 0,
		metaKey: 0,
		ctrlKey: 0,
		shiftKey: 0,
		getModifierState: ar
	})), ur = Hn(E({}, Un, {
		propertyName: 0,
		elapsedTime: 0,
		pseudoElement: 0
	})), dr = Hn(E({}, I, {
		deltaX: function(e) {
			return "deltaX" in e ? e.deltaX : "wheelDeltaX" in e ? -e.wheelDeltaX : 0;
		},
		deltaY: function(e) {
			return "deltaY" in e ? e.deltaY : "wheelDeltaY" in e ? -e.wheelDeltaY : "wheelDelta" in e ? -e.wheelDelta : 0;
		},
		deltaZ: 0,
		deltaMode: 0
	})), fr = Hn(E({}, Un, {
		newState: 0,
		oldState: 0,
		source: 0
	})), pr = [
		9,
		13,
		27,
		32
	], mr = Mn && "CompositionEvent" in window, hr = null;
	Mn && "documentMode" in document && (hr = document.documentMode);
	var gr = Mn && "TextEvent" in window && !hr, _r = Mn && (!mr || hr && 8 < hr && 11 >= hr), vr = " ", yr = !1;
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
		if (Sr) return e === "compositionend" || !mr && br(e, t) ? (e = Rn(), Ln = In = Fn = null, Sr = !1, e) : null;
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
	function Er(e) {
		var t = e && e.nodeName && e.nodeName.toLowerCase();
		return t === "input" ? !!Tr[e.type] : t === "textarea";
	}
	function Dr(e, t, n, r) {
		En ? Dn ? Dn.push(r) : Dn = [r] : En = r, t = Jf(t, "onChange"), 0 < t.length && (n = new Wn("onChange", "change", null, n, r), e.push({
			event: n,
			listeners: t
		}));
	}
	var Or = null, kr = null;
	function Ar(e) {
		Vf(e, 0);
	}
	function jr(e) {
		if (on(zt(e))) return e;
	}
	function Mr(e, t) {
		if (e === "change") return t;
	}
	var Nr = !1;
	if (Mn) {
		var Pr;
		if (Mn) {
			var Fr = "oninput" in document;
			if (!Fr) {
				var Ir = document.createElement("div");
				Ir.setAttribute("oninput", "return;"), Fr = typeof Ir.oninput == "function";
			}
			Pr = Fr;
		} else Pr = !1;
		Nr = Pr && (!document.documentMode || 9 < document.documentMode);
	}
	function Lr() {
		Or && (Or.detachEvent("onpropertychange", Rr), kr = Or = null);
	}
	function Rr(e) {
		if (e.propertyName === "value" && jr(kr)) {
			var t = [];
			Dr(t, kr, e, Tn(e)), An(Ar, t);
		}
	}
	function zr(e, t, n) {
		e === "focusin" ? (Lr(), Or = t, kr = n, Or.attachEvent("onpropertychange", Rr)) : e === "focusout" && Lr();
	}
	function Br(e) {
		if (e === "selectionchange" || e === "keyup" || e === "keydown") return jr(kr);
	}
	function Vr(e, t) {
		if (e === "click") return jr(t);
	}
	function Hr(e, t) {
		if (e === "input" || e === "change") return jr(t);
	}
	function Ur(e, t) {
		return e === t && (e !== 0 || 1 / e == 1 / t) || e !== e && t !== t;
	}
	var Wr = typeof Object.is == "function" ? Object.is : Ur;
	function Gr(e, t) {
		if (Wr(e, t)) return !0;
		if (typeof e != "object" || !e || typeof t != "object" || !t) return !1;
		var n = Object.keys(e), r = Object.keys(t);
		if (n.length !== r.length) return !1;
		for (r = 0; r < n.length; r++) {
			var i = n[r];
			if (!Ue.call(t, i) || !Wr(e[i], t[i])) return !1;
		}
		return !0;
	}
	function L(e) {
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
		for (var t = L(e.document); t instanceof e.HTMLIFrameElement;) {
			try {
				var n = typeof t.contentWindow.location.href == "string";
			} catch {
				n = !1;
			}
			if (n) e = t.contentWindow;
			else break;
			t = L(e.document);
		}
		return t;
	}
	function Xr(e) {
		var t = e && e.nodeName && e.nodeName.toLowerCase();
		return t && (t === "input" && (e.type === "text" || e.type === "search" || e.type === "tel" || e.type === "url" || e.type === "password") || t === "textarea" || e.contentEditable === "true");
	}
	var Zr = Mn && "documentMode" in document && 11 >= document.documentMode, Qr = null, $r = null, ei = null, ti = !1;
	function ni(e, t, n) {
		var r = n.window === n ? n.document : n.nodeType === 9 ? n : n.ownerDocument;
		ti || Qr == null || Qr !== L(r) || (r = Qr, "selectionStart" in r && Xr(r) ? r = {
			start: r.selectionStart,
			end: r.selectionEnd
		} : (r = (r.ownerDocument && r.ownerDocument.defaultView || window).getSelection(), r = {
			anchorNode: r.anchorNode,
			anchorOffset: r.anchorOffset,
			focusNode: r.focusNode,
			focusOffset: r.focusOffset
		}), ei && Gr(ei, r) || (ei = r, r = Jf($r, "onSelect"), 0 < r.length && (t = new Wn("onSelect", "select", null, t, n), e.push({
			event: t,
			listeners: r
		}), t.target = Qr)));
	}
	function ri(e, t) {
		var n = {};
		return n[e.toLowerCase()] = t.toLowerCase(), n["Webkit" + e] = "webkit" + t, n["Moz" + e] = "moz" + t, n;
	}
	var ii = {
		animationend: ri("Animation", "AnimationEnd"),
		animationiteration: ri("Animation", "AnimationIteration"),
		animationstart: ri("Animation", "AnimationStart"),
		transitionrun: ri("Transition", "TransitionRun"),
		transitionstart: ri("Transition", "TransitionStart"),
		transitioncancel: ri("Transition", "TransitionCancel"),
		transitionend: ri("Transition", "TransitionEnd")
	}, ai = {}, oi = {};
	Mn && (oi = document.createElement("div").style, "AnimationEvent" in window || (delete ii.animationend.animation, delete ii.animationiteration.animation, delete ii.animationstart.animation), "TransitionEvent" in window || delete ii.transitionend.transition);
	function si(e) {
		if (ai[e]) return ai[e];
		if (!ii[e]) return e;
		var t = ii[e], n;
		for (n in t) if (t.hasOwnProperty(n) && n in oi) return ai[e] = t[n];
		return e;
	}
	var ci = si("animationend"), li = si("animationiteration"), ui = si("animationstart"), di = si("transitionrun"), fi = si("transitionstart"), pi = si("transitioncancel"), mi = si("transitionend"), hi = /* @__PURE__ */ new Map(), gi = "abort auxClick beforeToggle cancel canPlay canPlayThrough click close contextMenu copy cut drag dragEnd dragEnter dragExit dragLeave dragOver dragStart drop durationChange emptied encrypted ended error fullscreenChange fullscreenError gotPointerCapture input invalid keyDown keyPress keyUp load loadedData loadedMetadata loadStart lostPointerCapture mouseDown mouseMove mouseOut mouseOver mouseUp paste pause play playing pointerCancel pointerDown pointerMove pointerOut pointerOver pointerUp progress rateChange reset resize seeked seeking stalled submit suspend timeUpdate touchCancel touchEnd touchStart volumeChange scroll toggle touchMove waiting wheel".split(" ");
	gi.push("scrollEnd");
	function _i(e, t) {
		hi.set(e, t), Gt(t, [e]);
	}
	var vi = 0;
	function yi(e, t) {
		if (e.name != null && e.name !== "auto") return e.name;
		if (t.autoName !== null) return t.autoName;
		e = bd.identifierPrefix;
		var n = vi++;
		return e = "_" + e + "t_" + n.toString(32) + "_", t.autoName = e;
	}
	function bi(e) {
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
	function xi(e, t) {
		return e = bi(e), t = bi(t), t == null ? e === "auto" ? null : e : t === "auto" ? null : t;
	}
	var Si = typeof reportError == "function" ? reportError : function(e) {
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
	}, Ci = [], wi = 0, Ti = 0;
	function Ei() {
		for (var e = wi, t = Ti = wi = 0; t < e;) {
			var n = Ci[t];
			Ci[t++] = null;
			var r = Ci[t];
			Ci[t++] = null;
			var i = Ci[t];
			Ci[t++] = null;
			var a = Ci[t];
			if (Ci[t++] = null, r !== null && i !== null) {
				var o = r.pending;
				o === null ? i.next = i : (i.next = o.next, o.next = i), r.pending = i;
			}
			a !== 0 && ki(n, i, a);
		}
	}
	function Di(e, t, n, r) {
		Ci[wi++] = e, Ci[wi++] = t, Ci[wi++] = n, Ci[wi++] = r, Ti |= r, e.lanes |= r, e = e.alternate, e !== null && (e.lanes |= r);
	}
	function Oi(e, t, n, r) {
		return Di(e, t, n, r), Ai(e);
	}
	function R(e, t) {
		return Di(e, null, null, t), Ai(e);
	}
	function ki(e, t, n) {
		e.lanes |= n;
		var r = e.alternate;
		r !== null && (r.lanes |= n);
		for (var i = !1, a = e.return; a !== null;) a.childLanes |= n, r = a.alternate, r !== null && (r.childLanes |= n), a.tag === 22 && (e = a.stateNode, e === null || e._visibility & 1 || (i = !0)), e = a, a = a.return;
		return e.tag === 3 ? (a = e.stateNode, i && t !== null && (i = 31 - it(n), e = a.hiddenUpdates, r = e[i], r === null ? e[i] = [t] : r.push(t), t.lane = n | 536870912), a) : null;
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
			case O: return e = Ni(31, n, t, a), e.elementType = O, e.lanes = o, e;
			case ie: return Ri(n.children, a, o, t);
			case ae:
				s = 8, a |= 24;
				break;
			case oe: return e = Ni(12, n, t, a | 2), e.elementType = oe, e.lanes = o, e;
			case le: return e = Ni(13, n, t, a), e.elementType = le, e.lanes = o, e;
			case ue: return e = Ni(19, n, t, a), e.elementType = ue, e.lanes = o, e;
			case pe:
			case he: return e = a | 32, e = Ni(30, n, t, e), e.elementType = he, e.lanes = o, e.stateNode = {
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
		var i = 32 - it(r) - 1;
		r &= ~(1 << i), n += 1;
		var a = 32 - it(t) + i;
		if (30 < a) {
			var o = i - i % 5;
			a = (r & (1 << o) - 1).toString(32), r >>= o, i -= o, Zi = 1 << 32 - it(t) + i | n << i | r, Qi = a + e;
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
	var z = null, ia = null, B = !1, aa = null, oa = !1, sa = Error(i(519));
	function ca(e) {
		throw ma(Ui(Error(i(418, 1 < arguments.length && arguments[1] !== void 0 && arguments[1] ? "text" : "HTML", "")), e)), sa;
	}
	function la(e) {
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
				Q("invalid", t), un(t, r.value, r.defaultValue, r.checked, r.defaultChecked, r.type, r.name, !0);
				break;
			case "select":
				Q("invalid", t);
				break;
			case "textarea": Q("invalid", t), mn(t, r.value, r.defaultValue, r.children);
		}
		n = r.children, typeof n != "string" && typeof n != "number" && typeof n != "bigint" || t.textContent === "" + n || !0 === r.suppressHydrationWarning || ep(t.textContent, n) ? (r.popover != null && (Q("beforetoggle", t), Q("toggle", t)), r.onScroll != null && Q("scroll", t), r.onScrollEnd != null && Q("scrollend", t), r.onClick != null && (t.onclick = Cn), t = !0) : t = !1, t || ca(e, !0);
	}
	function ua(e) {
		for (z = e.return; z;) switch (z.tag) {
			case 5:
			case 31:
			case 13:
				oa = !1;
				return;
			case 27:
			case 3:
				oa = !0;
				return;
			default: z = z.return;
		}
	}
	function da(e) {
		if (e !== z) return !1;
		if (!B) return ua(e), B = !0, !1;
		var t = e.tag, n;
		if ((n = t !== 3 && t !== 27) && ((n = t === 5) && (n = e.type, n = n === "form" || n === "button" || pp(e.type, e.memoizedProps)), n = !n), n && ia && ca(e), ua(e), t === 13) {
			if (e = e.memoizedState, e = e === null ? null : e.dehydrated, !e) throw Error(i(317));
			ia = dm(e);
		} else if (t === 31) {
			if (e = e.memoizedState, e = e === null ? null : e.dehydrated, !e) throw Error(i(317));
			ia = dm(e);
		} else t === 27 ? (t = ia, Sp(e.type) ? (e = um, um = null, ia = e) : ia = t) : ia = z ? lm(e.stateNode.nextSibling) : null;
		return !0;
	}
	function fa() {
		ia = z = null, B = !1;
	}
	function pa() {
		var e = aa;
		return e !== null && (pd === null ? pd = e : pd.push.apply(pd, e), aa = null), e;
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
					Wr(a.pendingProps.value, s.value) || (e === null ? e = [c] : e.push(c));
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
			if (!Wr(e.context._currentValue, e.memoizedValue)) return !0;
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
	}, ka = t.unstable_scheduleCallback, Aa = t.unstable_NormalPriority, ja = {
		$$typeof: ce,
		Consumer: null,
		Provider: null,
		_currentValue: null,
		_currentValue2: null,
		_threadCount: 0
	};
	function Ma() {
		return {
			controller: new Oa(),
			data: /* @__PURE__ */ new Map(),
			refCount: 0
		};
	}
	function Na(e) {
		e.refCount--, e.refCount === 0 && ka(Aa, function() {
			e.controller.abort();
		});
	}
	function Pa(e, t) {
		if (e.pendingLanes & 4194048) {
			var n = e.transitionTypes;
			for (n === null && (n = e.transitionTypes = []), e = 0; e < t.length; e++) {
				var r = t[e];
				n.indexOf(r) === -1 && n.push(r);
			}
		}
	}
	var Fa = null;
	function Ia(e) {
		var t = e.transitionTypes;
		return e.transitionTypes = null, t;
	}
	var La = null, Ra = 0, za = 0, Ba = null;
	function Va(e, t) {
		if (La === null) {
			var n = La = [];
			Ra = 0, za = Pf(), Ba = {
				status: "pending",
				value: void 0,
				then: function(e) {
					n.push(e);
				}
			};
		}
		return Ra++, t.then(Ha, Ha), t;
	}
	function Ha() {
		if (--Ra === 0 && (Fa = null, La !== null)) {
			Ba !== null && (Ba.status = "fulfilled");
			var e = La;
			La = null, za = 0, Ba = null;
			for (var t = 0; t < e.length; t++) (0, e[t])();
		}
	}
	function Ua(e, t) {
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
	var Wa = k.S;
	k.S = function(e, t) {
		if (gd = qe(), typeof t == "object" && t && typeof t.then == "function" && Va(e, t), Fa !== null) for (var n = bf; n !== null;) Pa(n, Fa), n = n.next;
		if (n = e.types, n !== null) {
			for (var r = bf; r !== null;) Pa(r, n), r = r.next;
			if (za !== 0) {
				r = Fa, r === null && (r = Fa = []);
				for (var i = 0; i < n.length; i++) {
					var a = n[i];
					r.indexOf(a) === -1 && r.push(a);
				}
			}
		}
		Wa !== null && Wa(e, t);
	};
	var Ga = Te(null);
	function Ka() {
		var e = Ga.current;
		return e === null ? K.pooledCache : e;
	}
	function qa(e, t) {
		t === null ? De(Ga, Ga.current) : De(Ga, t.pool);
	}
	function Ja() {
		var e = Ka();
		return e === null ? null : {
			parent: ja._currentValue,
			pool: e
		};
	}
	var Ya = Error(i(460)), Xa = Error(i(474)), Za = Error(i(542)), Qa = { then: function() {} };
	function $a(e) {
		return e = e.status, e === "fulfilled" || e === "rejected";
	}
	function eo(e, t, n) {
		switch (n = e[n], n === void 0 ? e.push(t) : n !== t && (t.then(Cn, Cn), t = n), t.status) {
			case "fulfilled": return t.value;
			case "rejected": throw e = t.reason, io(e), e === void 0 && !("reason" in t) ? Error(i(600)) : e;
			default:
				if (typeof t.status == "string") t.then(Cn, Cn);
				else {
					if (e = K, e !== null && 100 < e.shellSuspendCounter) throw Error(i(482));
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
					case "rejected": throw e = t.reason, io(e), e;
				}
				throw no = t, Ya;
		}
	}
	function to(e) {
		try {
			return (0, e._init)(e._payload);
		} catch (e) {
			throw typeof e == "object" && e && typeof e.then == "function" ? (no = e, Ya) : e;
		}
	}
	var no = null;
	function ro() {
		if (no === null) throw Error(i(459));
		var e = no;
		return no = null, e;
	}
	function io(e) {
		if (e === Ya || e === Za) throw Error(i(483));
	}
	var ao = null, oo = 0;
	function so(e) {
		var t = oo;
		return oo += 1, ao === null && (ao = []), eo(ao, e, t);
	}
	function co(e, t) {
		t = t.props.ref, e.ref = t === void 0 ? null : t;
	}
	function lo(e, t) {
		throw t.$$typeof === te ? Error(i(525)) : (e = Object.prototype.toString.call(t), Error(i(31, e === "[object Object]" ? "object with keys {" + Object.keys(t).join(", ") + "}" : e)));
	}
	function uo(e) {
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
			return i === ie ? (e = d(e, t, n.props.children, r, n.key), co(e, n), e) : t !== null && (t.elementType === i || typeof i == "object" && i && i.$$typeof === fe && to(i) === t.type) ? (t = a(t, n.props), co(t, n), t.return = e, t) : (t = Li(n.type, n.key, n.props, null, e.mode, r), co(t, n), t.return = e, t);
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
					case ne: return n = Li(t.type, t.key, t.props, null, e.mode, n), co(n, t), n.return = e, n;
					case re: return t = Vi(t, e.mode, n), t.return = e, t;
					case fe: return t = to(t), f(e, t, n);
				}
				if (xe(t) || ve(t)) return t = Ri(t, e.mode, n, null), t.return = e, t;
				if (typeof t.then == "function") return f(e, so(t), n);
				if (t.$$typeof === ce) return f(e, Ea(e, t), n);
				lo(e, t);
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
					case fe: return n = to(n), p(e, t, n, r);
				}
				if (xe(n) || ve(n)) return i === null ? d(e, t, n, r, null) : null;
				if (typeof n.then == "function") return p(e, t, so(n), r);
				if (n.$$typeof === ce) return p(e, t, Ea(e, n), r);
				lo(e, n);
			}
			return null;
		}
		function m(e, t, n, r, i) {
			if (typeof r == "string" && r !== "" || typeof r == "number" || typeof r == "bigint") return e = e.get(n) || null, c(t, e, "" + r, i);
			if (typeof r == "object" && r) {
				switch (r.$$typeof) {
					case ne: return e = e.get(r.key === null ? n : r.key) || null, l(t, e, r, i);
					case re: return e = e.get(r.key === null ? n : r.key) || null, u(t, e, r, i);
					case fe: return r = to(r), m(e, t, n, r, i);
				}
				if (xe(r) || ve(r)) return e = e.get(n) || null, d(t, e, r, i, null);
				if (typeof r.then == "function") return m(e, t, n, so(r), i);
				if (r.$$typeof === ce) return m(e, t, n, Ea(t, r), i);
				lo(t, r);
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
			if (typeof o == "object" && o && o.type === ie && o.key === null && o.props.ref === void 0 && (o = o.props.children), typeof o == "object" && o) {
				switch (o.$$typeof) {
					case ne:
						e: {
							for (var l = o.key; r !== null;) {
								if (r.key === l) {
									if (l = o.type, l === ie) {
										if (r.tag === 7) {
											n(e, r.sibling), c = a(r, o.props.children), co(c, o), c.return = e, e = c;
											break e;
										}
									} else if (r.elementType === l || typeof l == "object" && l && l.$$typeof === fe && to(l) === r.type) {
										n(e, r.sibling), c = a(r, o.props), co(c, o), c.return = e, e = c;
										break e;
									}
									n(e, r);
									break;
								}
								t(e, r), r = r.sibling;
							}
							o.type === ie ? (c = Ri(o.props.children, e.mode, c, o.key), co(c, o), c.return = e, e = c) : (c = Li(o.type, o.key, o.props, null, e.mode, c), co(c, o), c.return = e, e = c);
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
							c = Vi(o, e.mode, c), c.return = e, e = c;
						}
						return s(e);
					case fe: return o = to(o), _(e, r, o, c);
				}
				if (xe(o)) return h(e, r, o, c);
				if (ve(o)) {
					if (l = ve(o), typeof l != "function") throw Error(i(150));
					return o = l.call(o), g(e, r, o, c);
				}
				if (typeof o.then == "function") return _(e, r, so(o), c);
				if (o.$$typeof === ce) return _(e, r, Ea(e, o), c);
				lo(e, o);
			}
			return typeof o == "string" && o !== "" || typeof o == "number" || typeof o == "bigint" ? (o = "" + o, r !== null && r.tag === 6 ? (n(e, r.sibling), c = a(r, o), c.return = e, e = c) : (n(e, r), c = zi(o, e.mode, c), c.return = e, e = c), s(e)) : n(e, r);
		}
		return function(e, t, n, r) {
			try {
				oo = 0;
				var i = _(e, t, n, r);
				return ao = null, i;
			} catch (t) {
				if (t === Ya || t === Za) throw t;
				var a = Ni(29, t, null, e.mode);
				return a.lanes = r, a.return = e, a;
			}
		};
	}
	var fo = uo(!0), po = uo(!1), mo = !1;
	function ho(e) {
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
	function go(e, t) {
		e = e.updateQueue, t.updateQueue === e && (t.updateQueue = {
			baseState: e.baseState,
			firstBaseUpdate: e.firstBaseUpdate,
			lastBaseUpdate: e.lastBaseUpdate,
			shared: e.shared,
			callbacks: null
		});
	}
	function _o(e) {
		return {
			lane: e,
			tag: 0,
			payload: null,
			callback: null,
			next: null
		};
	}
	function vo(e, t, n) {
		var r = e.updateQueue;
		if (r === null) return null;
		if (r = r.shared, G & 2) {
			var i = r.pending;
			return i === null ? t.next = t : (t.next = i.next, i.next = t), r.pending = t, t = Ai(e), ki(e, null, n), t;
		}
		return Di(e, r, t, n), Ai(e);
	}
	function yo(e, t, n) {
		if (t = t.updateQueue, t !== null && (t = t.shared, n & 4194048)) {
			var r = t.lanes;
			r &= e.pendingLanes, n |= r, t.lanes = n, bt(e, n);
		}
	}
	function bo(e, t) {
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
	var xo = !1;
	function So() {
		if (xo) {
			var e = Ba;
			if (e !== null) throw e;
		}
	}
	function Co(e, t, n, r) {
		xo = !1;
		var i = e.updateQueue;
		mo = !1;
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
				if (p ? (J & f) === f : (r & f) === f) {
					f !== 0 && f === za && (xo = !0), u !== null && (u = u.next = {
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
							case 2: mo = !0;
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
			u === null && (c = d), i.baseState = c, i.firstBaseUpdate = l, i.lastBaseUpdate = u, a === null && (i.shared.lanes = 0), sd |= o, e.lanes = o, e.memoizedState = d;
		}
	}
	function wo(e, t) {
		if (typeof e != "function") throw Error(i(191, e));
		e.call(t);
	}
	function To(e, t) {
		var n = e.callbacks;
		if (n !== null) for (e.callbacks = null, e = 0; e < n.length; e++) wo(n[e], t);
	}
	var Eo = Te(null), Do = Te(0);
	function Oo(e, t) {
		e = ad, De(Do, e), De(Eo, t), ad = e | t.baseLanes;
	}
	function ko() {
		De(Do, ad), De(Eo, Eo.current);
	}
	function Ao() {
		ad = Do.current, Ee(Eo), Ee(Do);
	}
	var jo = Te(null), Mo = null;
	function No(e) {
		var t = e.alternate;
		De(Ro, Ro.current & 1), De(jo, e), Mo === null && (t === null || Eo.current !== null || t.memoizedState !== null) && (Mo = e);
	}
	function Po(e) {
		De(Ro, Ro.current), De(jo, e), Mo === null && (Mo = e);
	}
	function Fo(e) {
		e.tag === 22 ? (De(Ro, Ro.current), De(jo, e), Mo === null && (Mo = e)) : Io();
	}
	function Io() {
		De(Ro, Ro.current), De(jo, jo.current);
	}
	function Lo(e) {
		Ee(jo), Mo === e && (Mo = null), Ee(Ro);
	}
	var Ro = Te(0);
	function zo(e, t) {
		De(jo, jo.current), De(Ro, t);
	}
	function Bo(e) {
		Ee(Ro), Ee(jo), Mo === e && (Mo = null);
	}
	function Vo(e) {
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
	var Ho = 0, V = null, H = null, Uo = null, Wo = !1, Go = !1, Ko = !1, qo = 0, Jo = 0, Yo = null, Xo = 0;
	function Zo() {
		throw Error(i(321));
	}
	function Qo(e, t) {
		if (t === null) return !1;
		for (var n = 0; n < t.length && n < e.length; n++) if (!Wr(e[n], t[n])) return !1;
		return !0;
	}
	function $o(e, t, n, r, i, a) {
		return Ho = a, V = t, t.memoizedState = null, t.updateQueue = null, t.lanes = 0, k.H = e === null || e.memoizedState === null ? gc : _c, Ko = !1, a = n(r, i), Ko = !1, Go && (a = ts(t, n, r, i)), es(e), a;
	}
	function es(e) {
		k.H = hc;
		var t = H !== null && H.next !== null;
		if (Ho = 0, Uo = H = V = null, Wo = !1, Jo = 0, Yo = null, t) throw Error(i(300));
		e === null || Pc || (e = e.dependencies, e !== null && Ca(e) && (Pc = !0));
	}
	function ts(e, t, n, r) {
		V = e;
		var a = 0;
		do {
			if (Go && (Yo = null), Jo = 0, Go = !1, 25 <= a) throw Error(i(301));
			if (a += 1, Uo = H = null, e.updateQueue != null) {
				var o = e.updateQueue;
				o.lastEffect = null, o.events = null, o.stores = null, o.memoCache != null && (o.memoCache.index = 0);
			}
			k.H = vc, o = t(n, r);
		} while (Go);
		return o;
	}
	function ns() {
		var e = k.H, t = e.useState()[0];
		return t = typeof t.then == "function" ? ls(t) : t, e = e.useState()[0], (H === null ? null : H.memoizedState) !== e && (V.flags |= 1024), t;
	}
	function rs() {
		var e = qo !== 0;
		return qo = 0, e;
	}
	function is(e, t, n) {
		t.updateQueue = e.updateQueue, t.flags &= -2053, e.lanes &= ~n;
	}
	function as(e) {
		if (Wo) {
			for (e = e.memoizedState; e !== null;) {
				var t = e.queue;
				t !== null && (t.pending = null), e = e.next;
			}
			Wo = !1;
		}
		Ho = 0, Uo = H = V = null, Go = !1, Jo = qo = 0, Yo = null;
	}
	function os() {
		var e = {
			memoizedState: null,
			baseState: null,
			baseQueue: null,
			queue: null,
			next: null
		};
		return Uo === null ? V.memoizedState = Uo = e : Uo = Uo.next = e, Uo;
	}
	function ss() {
		if (H === null) {
			var e = V.alternate;
			e = e === null ? null : e.memoizedState;
		} else e = H.next;
		var t = Uo === null ? V.memoizedState : Uo.next;
		if (t !== null) Uo = t, H = e;
		else {
			if (e === null) throw V.alternate === null ? Error(i(467)) : Error(i(310));
			H = e, e = {
				memoizedState: H.memoizedState,
				baseState: H.baseState,
				baseQueue: H.baseQueue,
				queue: H.queue,
				next: null
			}, Uo === null ? V.memoizedState = Uo = e : Uo = Uo.next = e;
		}
		return Uo;
	}
	function cs() {
		return {
			lastEffect: null,
			events: null,
			stores: null,
			memoCache: null
		};
	}
	function ls(e) {
		var t = Jo;
		return Jo += 1, Yo === null && (Yo = []), e = eo(Yo, e, t), t = V, (Uo === null ? t.memoizedState : Uo.next) === null && (t = t.alternate, k.H = t === null || t.memoizedState === null ? gc : _c), e;
	}
	function us(e) {
		if (typeof e == "object" && e) {
			if (typeof e.then == "function") return ls(e);
			if (e.$$typeof === ge) return;
			if (e.$$typeof === ce) return Ta(e);
		}
		throw Error(i(438, String(e)));
	}
	function ds(e) {
		var t = null, n = V.updateQueue;
		if (n !== null && (t = n.memoCache), t == null) {
			var r = V.alternate;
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
		}), n === null && (n = cs(), V.updateQueue = n), n.memoCache = t, n = t.data[t.index], n === void 0) for (n = t.data[t.index] = Array(e), r = 0; r < e; r++) n[r] = me;
		return t.index++, n;
	}
	function fs(e, t) {
		return typeof t == "function" ? t(e) : t;
	}
	function ps(e) {
		return ms(ss(), H, e);
	}
	function ms(e, t, n) {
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
				if (f === u.lane ? (Ho & f) === f : (J & f) === f) {
					var p = u.revertLane;
					if (p === 0) l !== null && (l = l.next = {
						lane: 0,
						revertLane: 0,
						gesture: null,
						action: u.action,
						hasEagerState: u.hasEagerState,
						eagerState: u.eagerState,
						next: null
					}), f === za && (d = !0);
					else if ((Ho & p) === p) {
						u = u.next, p === za && (d = !0);
						continue;
					} else f = {
						lane: 0,
						revertLane: u.revertLane,
						gesture: null,
						action: u.action,
						hasEagerState: u.hasEagerState,
						eagerState: u.eagerState,
						next: null
					}, l === null ? (c = l = f, s = o) : l = l.next = f, V.lanes |= p, sd |= p;
					f = u.action, Ko && n(o, f), o = u.hasEagerState ? u.eagerState : n(o, f);
				} else p = {
					lane: f,
					revertLane: u.revertLane,
					gesture: u.gesture,
					action: u.action,
					hasEagerState: u.hasEagerState,
					eagerState: u.eagerState,
					next: null
				}, l === null ? (c = l = p, s = o) : l = l.next = p, V.lanes |= f, sd |= f;
				u = u.next;
			} while (u !== null && u !== t);
			if (l === null ? s = o : l.next = c, !Wr(o, e.memoizedState) && (Pc = !0, d && (n = Ba, n !== null))) throw n;
			e.memoizedState = o, e.baseState = s, e.baseQueue = l, r.lastRenderedState = o;
		}
		return a === null && (r.lanes = 0), [e.memoizedState, r.dispatch];
	}
	function hs(e) {
		var t = ss(), n = t.queue;
		if (n === null) throw Error(i(311));
		n.lastRenderedReducer = e;
		var r = n.dispatch, a = n.pending, o = t.memoizedState;
		if (a !== null) {
			n.pending = null;
			var s = a = a.next;
			do
				o = e(o, s.action), s = s.next;
			while (s !== a);
			Wr(o, t.memoizedState) || (Pc = !0), t.memoizedState = o, t.baseQueue === null && (t.baseState = o), n.lastRenderedState = o;
		}
		return [o, r];
	}
	function gs(e, t, n) {
		var r = V, a = ss(), o = B;
		if (o) {
			if (n === void 0) throw Error(i(407));
			n = n();
		} else n = t();
		var s = !Wr((H || a).memoizedState, n);
		if (s && (a.memoizedState = n, Pc = !0), a = a.queue, Vs(ys.bind(null, r, a, e), [e]), e = a.getSnapshot !== t || s || Uo !== null && !!(Uo.memoizedState.tag & 1), Is(e ? 9 : 8, { destroy: void 0 }, vs.bind(null, r, a, n, t), null), e) {
			if (r.flags |= 2048, K === null) throw Error(i(349));
			o || Ho & 127 || _s(r, t, n);
		}
		return n;
	}
	function _s(e, t, n) {
		e.flags |= 16384, e = {
			getSnapshot: t,
			value: n
		}, t = V.updateQueue, t === null ? (t = cs(), V.updateQueue = t, t.stores = [e]) : (n = t.stores, n === null ? t.stores = [e] : n.push(e));
	}
	function vs(e, t, n, r) {
		t.value = n, t.getSnapshot = r, bs(t) && xs(e);
	}
	function ys(e, t, n) {
		return n(function() {
			bs(t) && xs(e);
		});
	}
	function bs(e) {
		var t = e.getSnapshot;
		e = e.value;
		try {
			var n = t();
			return !Wr(e, n);
		} catch {
			return !0;
		}
	}
	function xs(e) {
		var t = R(e, 2);
		t !== null && Pd(t, e, 2);
	}
	function Ss(e) {
		var t = os();
		if (typeof e == "function") {
			var n = e;
			if (e = n(), Ko) {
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
			lastRenderedReducer: fs,
			lastRenderedState: e
		}, t;
	}
	function Cs(e, t, n, r) {
		return e.baseState = n, ms(e, H, typeof r == "function" ? r : fs);
	}
	function ws(e, t, n, r, a) {
		if (fc(e)) throw Error(i(485));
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
			k.T === null ? o.isTransition = !1 : n(!0), r(o), n = t.pending, n === null ? (o.next = t.pending = o, Ts(t, o)) : (o.next = n.next, t.pending = n.next = o);
		}
	}
	function Ts(e, t) {
		var n = t.action, r = t.payload, i = e.state;
		if (t.isTransition) {
			var a = k.T, o = {};
			o.types = a === null ? null : a.types, k.T = o;
			try {
				var s = n(i, r), c = k.S;
				c !== null && c(o, s), Es(e, t, s);
			} catch (n) {
				Os(e, t, n);
			} finally {
				a !== null && o.types !== null && (a.types = o.types), k.T = a;
			}
		} else try {
			a = n(i, r), Es(e, t, a);
		} catch (n) {
			Os(e, t, n);
		}
	}
	function Es(e, t, n) {
		typeof n == "object" && n && typeof n.then == "function" ? n.then(function(n) {
			Ds(e, t, n);
		}, function(n) {
			return Os(e, t, n);
		}) : Ds(e, t, n);
	}
	function Ds(e, t, n) {
		t.status = "fulfilled", t.value = n, ks(t), e.state = n, t = e.pending, t !== null && (n = t.next, n === t ? e.pending = null : (n = n.next, t.next = n, Ts(e, n)));
	}
	function Os(e, t, n) {
		var r = e.pending;
		if (e.pending = null, r !== null) {
			r = r.next;
			do
				t.status = "rejected", t.reason = n, ks(t), t = t.next;
			while (t !== r);
		}
		e.action = null;
	}
	function ks(e) {
		e = e.listeners;
		for (var t = 0; t < e.length; t++) (0, e[t])();
	}
	function As(e, t) {
		return t;
	}
	function js(e, t) {
		if (B) {
			var n = K.formState;
			if (n !== null) {
				e: {
					var r = V;
					if (B) {
						if (ia) {
							t: {
								for (var i = ia, a = oa; i.nodeType !== 8;) if (!a || (i = lm(i.nextSibling), i === null)) {
									i = null;
									break t;
								}
								a = i.data, i = a === "F!" || a === "F" ? i : null;
							}
							if (i) {
								ia = lm(i.nextSibling), r = i.data === "F!";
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
		return n = os(), n.memoizedState = n.baseState = t, r = {
			pending: null,
			lanes: 0,
			dispatch: null,
			lastRenderedReducer: As,
			lastRenderedState: t
		}, n.queue = r, n = lc.bind(null, V, r), r.dispatch = n, r = Ss(!1), a = dc.bind(null, V, !1, r.queue), r = os(), i = {
			state: t,
			dispatch: null,
			action: e,
			pending: null
		}, r.queue = i, n = ws.bind(null, V, i, a, n), i.dispatch = n, r.memoizedState = e, [
			t,
			n,
			!1
		];
	}
	function Ms(e) {
		return Ns(ss(), H, e);
	}
	function Ns(e, t, n) {
		if (t = ms(e, t, As)[0], e = ps(fs)[0], typeof t == "object" && t && typeof t.then == "function") try {
			var r = ls(t);
		} catch (e) {
			throw e === Ya ? Za : e;
		}
		else r = t;
		t = ss();
		var i = t.queue, a = i.dispatch;
		return n !== t.memoizedState && (V.flags |= 2048, Is(9, { destroy: void 0 }, Ps.bind(null, i, n), null)), [
			r,
			a,
			e
		];
	}
	function Ps(e, t) {
		e.action = t;
	}
	function Fs(e) {
		var t = ss(), n = H;
		if (n !== null) return Ns(t, n, e);
		ss(), t = t.memoizedState, n = ss();
		var r = n.queue.dispatch;
		return n.memoizedState = e, [
			t,
			r,
			!1
		];
	}
	function Is(e, t, n, r) {
		return e = {
			tag: e,
			create: n,
			deps: r,
			inst: t,
			next: null
		}, t = V.updateQueue, t === null && (t = cs(), V.updateQueue = t), n = t.lastEffect, n === null ? t.lastEffect = e.next = e : (r = n.next, n.next = e, e.next = r, t.lastEffect = e), e;
	}
	function Ls() {
		return ss().memoizedState;
	}
	function Rs(e, t, n, r) {
		var i = os();
		V.flags |= e, i.memoizedState = Is(1 | t, { destroy: void 0 }, n, r === void 0 ? null : r);
	}
	function zs(e, t, n, r) {
		var i = ss();
		r = r === void 0 ? null : r;
		var a = i.memoizedState.inst;
		H !== null && r !== null && Qo(r, H.memoizedState.deps) ? i.memoizedState = Is(t, a, n, r) : (V.flags |= e, i.memoizedState = Is(1 | t, a, n, r));
	}
	function Bs(e, t) {
		Rs(8390656, 8, e, t);
	}
	function Vs(e, t) {
		zs(2048, 8, e, t);
	}
	function Hs(e) {
		V.flags |= 4;
		var t = V.updateQueue;
		if (t === null) t = cs(), V.updateQueue = t, t.events = [e];
		else {
			var n = t.events;
			n === null ? t.events = [e] : n.push(e);
		}
	}
	function Us(e) {
		var t = ss().memoizedState;
		return Hs({
			ref: t,
			nextImpl: e
		}), function() {
			if (G & 2) throw Error(i(440));
			return t.impl.apply(void 0, arguments);
		};
	}
	function Ws(e, t) {
		return zs(4, 2, e, t);
	}
	function Gs(e, t) {
		return zs(4, 4, e, t);
	}
	function Ks(e, t) {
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
	function qs(e, t, n) {
		n = n == null ? null : n.concat([e]), zs(4, 4, Ks.bind(null, t, e), n);
	}
	function Js() {}
	function Ys(e, t) {
		var n = ss();
		t = t === void 0 ? null : t;
		var r = n.memoizedState;
		return t !== null && Qo(t, r[1]) ? r[0] : (n.memoizedState = [e, t], e);
	}
	function Xs(e, t) {
		var n = ss();
		t = t === void 0 ? null : t;
		var r = n.memoizedState;
		if (t !== null && Qo(t, r[1])) return r[0];
		if (r = e(), Ko) {
			rt(!0);
			try {
				e();
			} finally {
				rt(!1);
			}
		}
		return n.memoizedState = [r, t], r;
	}
	function Zs(e, t, n) {
		return n === void 0 || Ho & 0x40000000 && !(J & 261930) ? e.memoizedState = t : (e.memoizedState = n, e = Md(), V.lanes |= e, sd |= e, n);
	}
	function Qs(e, t, n, r) {
		return Wr(n, t) ? n : Eo.current === null ? !(Ho & 106) || Ho & 0x40000000 && !(J & 261930) ? (Pc = !0, e.memoizedState = n) : (e = Md(), V.lanes |= e, sd |= e, t) : (e = Zs(e, n, r), Wr(e, t) || (Pc = !0), e);
	}
	function $s(e, t, n, r, i) {
		var a = A.p;
		A.p = a !== 0 && 8 > a ? a : 8;
		var o = k.T, s = {};
		s.types = o === null ? null : o.types, k.T = s, dc(e, !1, t, n);
		try {
			var c = i(), l = k.S;
			l !== null && l(s, c), typeof c == "object" && c && typeof c.then == "function" ? uc(e, t, Ua(c, r), jd(e)) : uc(e, t, r, jd(e));
		} catch (n) {
			uc(e, t, {
				then: function() {},
				status: "rejected",
				reason: n
			}, jd());
		} finally {
			A.p = a, o !== null && s.types !== null && (o.types = s.types), k.T = o;
		}
	}
	function ec() {}
	function tc(e, t, n, r) {
		if (e.tag !== 5) throw Error(i(476));
		$s(e, nc(e).queue, t, Se, n === null ? ec : function() {
			return rc(e), n(r);
		});
	}
	function nc(e) {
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
				lastRenderedReducer: fs,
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
				lastRenderedReducer: fs,
				lastRenderedState: n
			},
			next: null
		}, e.memoizedState = t, e = e.alternate, e !== null && (e.memoizedState = t), t;
	}
	function rc(e) {
		var t = nc(e);
		t.next === null && (t = e.alternate.memoizedState), uc(e, t.next.queue, {}, jd());
	}
	function ic() {
		return Ta(sh);
	}
	function ac() {
		return ss().memoizedState;
	}
	function oc() {
		return ss().memoizedState;
	}
	function sc(e) {
		for (var t = e.return; t !== null;) {
			switch (t.tag) {
				case 24:
				case 3:
					var n = jd();
					e = _o(n);
					var r = vo(t, e, n);
					r !== null && (Pd(r, t, n), yo(r, t, n)), t = { cache: Ma() }, e.payload = t;
					return;
			}
			t = t.return;
		}
	}
	function cc(e, t, n) {
		var r = jd();
		n = {
			lane: r,
			revertLane: 0,
			gesture: null,
			action: n,
			hasEagerState: !1,
			eagerState: null,
			next: null
		}, fc(e) ? pc(t, n) : (n = Oi(e, t, n, r), n !== null && (Pd(n, e, r), mc(n, t, r)));
	}
	function lc(e, t, n) {
		uc(e, t, n, jd());
	}
	function uc(e, t, n, r) {
		var i = {
			lane: r,
			revertLane: 0,
			gesture: null,
			action: n,
			hasEagerState: !1,
			eagerState: null,
			next: null
		};
		if (fc(e)) pc(t, i);
		else {
			var a = e.alternate;
			if (e.lanes === 0 && (a === null || a.lanes === 0) && (a = t.lastRenderedReducer, a !== null)) try {
				var o = t.lastRenderedState, s = a(o, n);
				if (i.hasEagerState = !0, i.eagerState = s, Wr(s, o)) return Di(e, t, i, 0), K === null && Ei(), !1;
			} catch {}
			if (n = Oi(e, t, i, r), n !== null) return Pd(n, e, r), mc(n, t, r), !0;
		}
		return !1;
	}
	function dc(e, t, n, r) {
		if (r = {
			lane: 2,
			revertLane: Pf(),
			gesture: null,
			action: r,
			hasEagerState: !1,
			eagerState: null,
			next: null
		}, fc(e)) {
			if (t) throw Error(i(479));
		} else t = Oi(e, n, r, 2), t !== null && Pd(t, e, 2);
	}
	function fc(e) {
		var t = e.alternate;
		return e === V || t !== null && t === V;
	}
	function pc(e, t) {
		Go = Wo = !0;
		var n = e.pending;
		n === null ? t.next = t : (t.next = n.next, n.next = t), e.pending = t;
	}
	function mc(e, t, n) {
		if (n & 4194048) {
			var r = t.lanes;
			r &= e.pendingLanes, n |= r, t.lanes = n, bt(e, n);
		}
	}
	var hc = {
		readContext: Ta,
		use: us,
		useCallback: Zo,
		useContext: Zo,
		useEffect: Zo,
		useImperativeHandle: Zo,
		useLayoutEffect: Zo,
		useInsertionEffect: Zo,
		useMemo: Zo,
		useReducer: Zo,
		useRef: Zo,
		useState: Zo,
		useDebugValue: Zo,
		useDeferredValue: Zo,
		useTransition: Zo,
		useSyncExternalStore: Zo,
		useId: Zo,
		useHostTransitionStatus: Zo,
		useFormState: Zo,
		useActionState: Zo,
		useOptimistic: Zo,
		useMemoCache: Zo,
		useCacheRefresh: Zo,
		useEffectEvent: Zo
	}, gc = {
		readContext: Ta,
		use: us,
		useCallback: function(e, t) {
			return os().memoizedState = [e, t === void 0 ? null : t], e;
		},
		useContext: Ta,
		useEffect: Bs,
		useImperativeHandle: function(e, t, n) {
			n = n == null ? null : n.concat([e]), Rs(4194308, 4, Ks.bind(null, t, e), n);
		},
		useLayoutEffect: function(e, t) {
			return Rs(4194308, 4, e, t);
		},
		useInsertionEffect: function(e, t) {
			Rs(4, 2, e, t);
		},
		useMemo: function(e, t) {
			var n = os();
			t = t === void 0 ? null : t;
			var r = e();
			if (Ko) {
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
			var r = os();
			if (n !== void 0) {
				var i = n(t);
				if (Ko) {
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
			}, r.queue = e, e = e.dispatch = cc.bind(null, V, e), [r.memoizedState, e];
		},
		useRef: function(e) {
			var t = os();
			return e = { current: e }, t.memoizedState = e;
		},
		useState: function(e) {
			e = Ss(e);
			var t = e.queue, n = lc.bind(null, V, t);
			return t.dispatch = n, [e.memoizedState, n];
		},
		useDebugValue: Js,
		useDeferredValue: function(e, t) {
			return Zs(os(), e, t);
		},
		useTransition: function() {
			var e = Ss(!1);
			return e = $s.bind(null, V, e.queue, !0, !1), os().memoizedState = e, [!1, e];
		},
		useSyncExternalStore: function(e, t, n) {
			var r = V, a = os();
			if (B) {
				if (n === void 0) throw Error(i(407));
				n = n();
			} else {
				if (n = t(), K === null) throw Error(i(349));
				J & 127 || _s(r, t, n);
			}
			a.memoizedState = n;
			var o = {
				value: n,
				getSnapshot: t
			};
			return a.queue = o, Bs(ys.bind(null, r, o, e), [e]), r.flags |= 2048, Is(9, { destroy: void 0 }, vs.bind(null, r, o, n, t), null), n;
		},
		useId: function() {
			var e = os(), t = K.identifierPrefix;
			if (B) {
				var n = Qi, r = Zi;
				n = (r & ~(1 << 32 - it(r) - 1)).toString(32) + n, t = "_" + t + "R_" + n, n = qo++, 0 < n && (t += "H" + n.toString(32)), t += "_";
			} else n = Xo++, t = "_" + t + "r_" + n.toString(32) + "_";
			return e.memoizedState = t;
		},
		useHostTransitionStatus: ic,
		useFormState: js,
		useActionState: js,
		useOptimistic: function(e) {
			var t = os();
			t.memoizedState = t.baseState = e;
			var n = {
				pending: null,
				lanes: 0,
				dispatch: null,
				lastRenderedReducer: null,
				lastRenderedState: null
			};
			return t.queue = n, t = dc.bind(null, V, !0, n), n.dispatch = t, [e, t];
		},
		useMemoCache: ds,
		useCacheRefresh: function() {
			return os().memoizedState = sc.bind(null, V);
		},
		useEffectEvent: function(e) {
			var t = os(), n = { impl: e };
			return t.memoizedState = n, function() {
				if (G & 2) throw Error(i(440));
				return n.impl.apply(void 0, arguments);
			};
		}
	}, _c = {
		readContext: Ta,
		use: us,
		useCallback: Ys,
		useContext: Ta,
		useEffect: Vs,
		useImperativeHandle: qs,
		useInsertionEffect: Ws,
		useLayoutEffect: Gs,
		useMemo: Xs,
		useReducer: ps,
		useRef: Ls,
		useState: function() {
			return ps(fs);
		},
		useDebugValue: Js,
		useDeferredValue: function(e, t) {
			return Qs(ss(), H.memoizedState, e, t);
		},
		useTransition: function() {
			var e = ps(fs)[0], t = ss().memoizedState;
			return [typeof e == "boolean" ? e : ls(e), t];
		},
		useSyncExternalStore: gs,
		useId: ac,
		useHostTransitionStatus: ic,
		useFormState: Ms,
		useActionState: Ms,
		useOptimistic: function(e, t) {
			return Cs(ss(), H, e, t);
		},
		useMemoCache: ds,
		useCacheRefresh: oc,
		useEffectEvent: Us
	}, vc = {
		readContext: Ta,
		use: us,
		useCallback: Ys,
		useContext: Ta,
		useEffect: Vs,
		useImperativeHandle: qs,
		useInsertionEffect: Ws,
		useLayoutEffect: Gs,
		useMemo: Xs,
		useReducer: hs,
		useRef: Ls,
		useState: function() {
			return hs(fs);
		},
		useDebugValue: Js,
		useDeferredValue: function(e, t) {
			var n = ss();
			return H === null ? Zs(n, e, t) : Qs(n, H.memoizedState, e, t);
		},
		useTransition: function() {
			var e = hs(fs)[0], t = ss().memoizedState;
			return [typeof e == "boolean" ? e : ls(e), t];
		},
		useSyncExternalStore: gs,
		useId: ac,
		useHostTransitionStatus: ic,
		useFormState: Fs,
		useActionState: Fs,
		useOptimistic: function(e, t) {
			var n = ss();
			return H === null ? (n.baseState = e, [e, n.queue.dispatch]) : Cs(n, H, e, t);
		},
		useMemoCache: ds,
		useCacheRefresh: oc,
		useEffectEvent: Us
	};
	function yc(e, t, n, r) {
		t = e.memoizedState, n = n(r, t), n = n == null ? t : E({}, t, n), e.memoizedState = n, e.lanes === 0 && (e.updateQueue.baseState = n);
	}
	var bc = {
		enqueueSetState: function(e, t, n) {
			e = e._reactInternals;
			var r = jd(), i = _o(r);
			i.payload = t, n != null && (i.callback = n), t = vo(e, i, r), t !== null && (Pd(t, e, r), yo(t, e, r));
		},
		enqueueReplaceState: function(e, t, n) {
			e = e._reactInternals;
			var r = jd(), i = _o(r);
			i.tag = 1, i.payload = t, n != null && (i.callback = n), t = vo(e, i, r), t !== null && (Pd(t, e, r), yo(t, e, r));
		},
		enqueueForceUpdate: function(e, t) {
			e = e._reactInternals;
			var n = jd(), r = _o(n);
			r.tag = 2, t != null && (r.callback = t), t = vo(e, r, n), t !== null && (Pd(t, e, n), yo(t, e, n));
		}
	};
	function xc(e, t, n, r, i, a, o) {
		return e = e.stateNode, typeof e.shouldComponentUpdate == "function" ? e.shouldComponentUpdate(r, a, o) : t.prototype && t.prototype.isPureReactComponent ? !Gr(n, r) || !Gr(i, a) : !0;
	}
	function Sc(e, t, n, r) {
		e = t.state, typeof t.componentWillReceiveProps == "function" && t.componentWillReceiveProps(n, r), typeof t.UNSAFE_componentWillReceiveProps == "function" && t.UNSAFE_componentWillReceiveProps(n, r), t.state !== e && bc.enqueueReplaceState(t, t.state, null);
	}
	function Cc(e, t) {
		var n = t;
		if ("ref" in t) for (var r in n = {}, t) r !== "ref" && (n[r] = t[r]);
		if (e = e.defaultProps) for (var i in n === t && (n = E({}, n)), e) n[i] === void 0 && (n[i] = e[i]);
		return n;
	}
	function wc(e) {
		Si(e);
	}
	function Tc(e) {
		console.error(e);
	}
	function Ec(e) {
		Si(e);
	}
	function Dc(e, t) {
		try {
			(0, e.onUncaughtError)(t.value, { componentStack: t.stack });
		} catch (e) {
			setTimeout(function() {
				throw e;
			});
		}
	}
	function Oc(e, t, n) {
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
	function kc(e, t, n) {
		return n = _o(n), n.tag = 3, n.payload = { element: null }, n.callback = function() {
			Dc(e, t);
		}, n;
	}
	function Ac(e) {
		return e = _o(e), e.tag = 3, e;
	}
	function jc(e, t, n, r) {
		var i = n.type.getDerivedStateFromError;
		if (typeof i == "function") {
			var a = r.value;
			e.payload = function() {
				return i(a);
			}, e.callback = function() {
				Oc(t, n, r);
			};
		}
		var o = n.stateNode;
		o !== null && typeof o.componentDidCatch == "function" && (e.callback = function() {
			Oc(t, n, r), typeof i != "function" && (yd === null ? yd = /* @__PURE__ */ new Set([this]) : yd.add(this));
			var e = r.stack;
			this.componentDidCatch(r.value, { componentStack: e === null ? "" : e });
		});
	}
	function Mc(e, t, n, r, a) {
		if (n.flags |= 32768, typeof r == "object" && r && typeof r.then == "function") {
			if (t = n.alternate, t !== null && Sa(t, n, a, !0), n = jo.current, n !== null) {
				switch (n.tag) {
					case 31:
					case 13:
					case 19: return Mo === null ? Kd() : n.alternate === null && od === 0 && (od = 3), n.flags &= -257, n.flags |= 65536, n.lanes = a, r === Qa ? n.flags |= 16384 : (t = n.updateQueue, t === null ? n.updateQueue = /* @__PURE__ */ new Set([r]) : t.add(r), mf(e, r, a)), !1;
					case 22: return n.flags |= 65536, r === Qa ? n.flags |= 16384 : (t = n.updateQueue, t === null ? (t = {
						transitions: null,
						markerInstances: null,
						retryQueue: /* @__PURE__ */ new Set([r])
					}, n.updateQueue = t) : (n = t.retryQueue, n === null ? t.retryQueue = /* @__PURE__ */ new Set([r]) : n.add(r)), mf(e, r, a)), !1;
				}
				throw Error(i(435, n.tag));
			}
			return mf(e, r, a), Kd(), !1;
		}
		if (B) return t = jo.current, t === null ? (r !== sa && (t = Error(i(423), { cause: r }), ma(Ui(t, n))), e = e.current.alternate, e.flags |= 65536, a &= -a, e.lanes |= a, r = Ui(r, n), a = kc(e.stateNode, r, a), bo(e, a), od !== 4 && (od = 2)) : (!(t.flags & 65536) && (t.flags |= 256), t.flags |= 65536, t.lanes = a, r !== sa && (e = Error(i(422), { cause: r }), ma(Ui(e, n)))), !1;
		var o = Error(i(520), { cause: r });
		if (o = Ui(o, n), fd === null ? fd = [o] : fd.push(o), od !== 4 && (od = 2), t === null) return !0;
		r = Ui(r, n), n = t;
		do {
			switch (n.tag) {
				case 3: return n.flags |= 65536, e = a & -a, n.lanes |= e, e = kc(n.stateNode, r, e), bo(n, e), !1;
				case 1:
					if (t = n.type, o = n.stateNode, !(n.flags & 128) && (typeof t.getDerivedStateFromError == "function" || o !== null && typeof o.componentDidCatch == "function" && (yd === null || !yd.has(o)))) return n.flags |= 65536, a &= -a, n.lanes |= a, a = Ac(a), jc(a, e, n, r), bo(n, a), !1;
					break;
				case 22: if (n.memoizedState !== null) return n.flags |= 65536, !1;
			}
			n = n.return;
		} while (n !== null);
		return !1;
	}
	var Nc = Error(i(461)), Pc = !1;
	function Fc(e, t, n, r) {
		t.child = e === null ? po(t, null, n, r) : fo(t, e.child, n, r);
	}
	function Ic(e, t, n, r, i) {
		n = n.render;
		var a = t.ref;
		if ("ref" in r) {
			var o = {};
			for (var s in r) s !== "ref" && (o[s] = r[s]);
		} else o = r;
		return wa(t), r = $o(e, t, n, o, a, i), s = rs(), e !== null && !Pc ? (is(e, t, i), ul(e, t, i)) : (B && s && ta(t), t.flags |= 1, Fc(e, t, r, i), t.child);
	}
	function Lc(e, t, n, r, i) {
		if (e === null) {
			var a = n.type;
			return typeof a == "function" && !Pi(a) && a.defaultProps === void 0 && n.compare === null ? (t.tag = 15, t.type = a, Rc(e, t, a, r, i)) : (e = Li(n.type, null, r, t, t.mode, i), e.ref = t.ref, e.return = t, t.child = e);
		}
		if (a = e.child, !dl(e, i)) {
			var o = a.memoizedProps;
			if (n = n.compare, n = n === null ? Gr : n, n(o, r) && e.ref === t.ref) return ul(e, t, i);
		}
		return t.flags |= 1, e = Fi(a, r), e.ref = t.ref, e.return = t, t.child = e;
	}
	function Rc(e, t, n, r, i) {
		if (e !== null) {
			var a = e.memoizedProps;
			if (Gr(a, r) && e.ref === t.ref) {
				if (Pc = !1, t.pendingProps = r = a, dl(e, i)) e.flags & 131072 && (Pc = !0);
				else return t.lanes = e.lanes, ul(e, t, i);
			}
		}
		return Kc(e, t, n, r, i);
	}
	function zc(e, t, n, r) {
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
				return Vc(e, t, a, n, r);
			}
			if (n & 536870912) t.memoizedState = {
				baseLanes: 0,
				cachePool: null
			}, e !== null && qa(t, a === null ? null : a.cachePool), a === null ? ko() : Oo(t, a), Fo(t);
			else return r = t.lanes = 536870912, Vc(e, t, a === null ? n : a.baseLanes | n, n, r);
		} else a === null ? (e !== null && qa(t, null), ko(), Io()) : (qa(t, a.cachePool), Oo(t, a), Io(), t.memoizedState = null);
		return Fc(e, t, i, n), t.child;
	}
	function Bc(e, t) {
		return e !== null && e.tag === 22 || t.stateNode !== null || (t.stateNode = {
			_visibility: 1,
			_pendingMarkers: null,
			_retryCache: null,
			_transitions: null
		}), t.sibling;
	}
	function Vc(e, t, n, r, i) {
		var a = Ka();
		return a = a === null ? null : {
			parent: ja._currentValue,
			pool: a
		}, t.memoizedState = {
			baseLanes: n,
			cachePool: a
		}, e !== null && qa(t, null), ko(), Fo(t), e !== null && Sa(e, t, r, !0), t.childLanes = i, null;
	}
	function Hc(e, t) {
		return t = tl({
			mode: t.mode,
			children: t.children
		}, e.mode), t.ref = e.ref, e.child = t, t.return = e, t;
	}
	function Uc(e, t, n) {
		return fo(t, e.child, null, n), e = Hc(t, t.pendingProps), e.flags |= 2, Lo(t), t.memoizedState = null, e;
	}
	function Wc(e, t, n) {
		var r = t.pendingProps, a = !!(t.flags & 128);
		if (t.flags &= -129, e === null) {
			if (B) {
				if (r.mode === "hidden") return e = Hc(t, r), t.lanes = 536870912, e.memoizedState = {
					baseLanes: 0,
					cachePool: null
				}, Bc(null, e);
				if (Po(t), (e = ia) ? (e = am(e, oa), e = e !== null && e.data === "&" ? e : null, e !== null && (t.memoizedState = {
					dehydrated: e,
					treeContext: Xi === null ? null : {
						id: Zi,
						overflow: Qi
					},
					retryLane: 536870912,
					hydrationErrors: null
				}, n = Bi(e), n.return = t, t.child = n, z = t, ia = null)) : e = null, e === null) throw ca(t);
				return t.lanes = 536870912, null;
			}
			return Hc(t, r);
		}
		var o = e.memoizedState;
		if (o !== null) {
			var s = o.dehydrated;
			if (Po(t), a) {
				if (t.flags & 256) t.flags &= -257, t = Uc(e, t, n);
				else if (t.memoizedState !== null) t.child = e.child, t.flags |= 128, t = null;
				else throw Error(i(558));
			} else if (Pc || Sa(e, t, n, !1), a = (n & e.childLanes) !== 0, Pc || a) {
				if (Eo.current === null) {
					if (r = K, r !== null && (s = xt(r, n), s !== 0 && s !== o.retryLane)) throw o.retryLane = s, R(e, s), Pd(r, e, s), Nc;
					Kd();
				}
				t = Uc(e, t, n);
			} else e = o.treeContext, ia = lm(s.nextSibling), z = t, B = !0, aa = null, oa = !1, e !== null && ra(t, e), t = Hc(t, r), t.flags |= 0x8001000;
			return t;
		}
		return e = Fi(e.child, {
			mode: r.mode,
			children: r.children
		}), e.ref = t.ref, t.child = e, e.return = t, e;
	}
	function Gc(e, t) {
		var n = t.ref;
		if (n === null) e !== null && e.ref !== null && (t.flags |= 4194816);
		else {
			if (typeof n != "function" && typeof n != "object") throw Error(i(284));
			(e === null || e.ref !== n) && (t.flags |= 4194816);
		}
	}
	function Kc(e, t, n, r, i) {
		return wa(t), n = $o(e, t, n, r, void 0, i), r = rs(), e !== null && !Pc ? (is(e, t, i), ul(e, t, i)) : (B && r && ta(t), t.flags |= 1, Fc(e, t, n, i), t.child);
	}
	function qc(e, t, n, r, i, a) {
		return wa(t), t.updateQueue = null, n = ts(t, r, n, i), es(e), r = rs(), e !== null && !Pc ? (is(e, t, a), ul(e, t, a)) : (B && r && ta(t), t.flags |= 1, Fc(e, t, n, a), t.child);
	}
	function Jc(e, t, n, r, i) {
		if (wa(t), t.stateNode === null) {
			var a = ji, o = n.contextType;
			typeof o == "object" && o && (a = Ta(o)), a = new n(r, a), t.memoizedState = a.state !== null && a.state !== void 0 ? a.state : null, a.updater = bc, t.stateNode = a, a._reactInternals = t, a = t.stateNode, a.props = r, a.state = t.memoizedState, a.refs = {}, ho(t), o = n.contextType, a.context = typeof o == "object" && o ? Ta(o) : ji, a.state = t.memoizedState, o = n.getDerivedStateFromProps, typeof o == "function" && (yc(t, n, o, r), a.state = t.memoizedState), typeof n.getDerivedStateFromProps == "function" || typeof a.getSnapshotBeforeUpdate == "function" || typeof a.UNSAFE_componentWillMount != "function" && typeof a.componentWillMount != "function" || (o = a.state, typeof a.componentWillMount == "function" && a.componentWillMount(), typeof a.UNSAFE_componentWillMount == "function" && a.UNSAFE_componentWillMount(), o !== a.state && bc.enqueueReplaceState(a, a.state, null), Co(t, r, a, i), So(), a.state = t.memoizedState), typeof a.componentDidMount == "function" && (t.flags |= 4194308), r = !0;
		} else if (e === null) {
			a = t.stateNode;
			var s = t.memoizedProps, c = Cc(n, s);
			a.props = c;
			var l = a.context, u = n.contextType;
			o = ji, typeof u == "object" && u && (o = Ta(u));
			var d = n.getDerivedStateFromProps;
			u = typeof d == "function" || typeof a.getSnapshotBeforeUpdate == "function", s = t.pendingProps !== s, u || typeof a.UNSAFE_componentWillReceiveProps != "function" && typeof a.componentWillReceiveProps != "function" || (s || l !== o) && Sc(t, a, r, o), mo = !1;
			var f = t.memoizedState;
			a.state = f, Co(t, r, a, i), So(), l = t.memoizedState, s || f !== l || mo ? (typeof d == "function" && (yc(t, n, d, r), l = t.memoizedState), (c = mo || xc(t, n, c, r, f, l, o)) ? (u || typeof a.UNSAFE_componentWillMount != "function" && typeof a.componentWillMount != "function" || (typeof a.componentWillMount == "function" && a.componentWillMount(), typeof a.UNSAFE_componentWillMount == "function" && a.UNSAFE_componentWillMount()), typeof a.componentDidMount == "function" && (t.flags |= 4194308)) : (typeof a.componentDidMount == "function" && (t.flags |= 4194308), t.memoizedProps = r, t.memoizedState = l), a.props = r, a.state = l, a.context = o, r = c) : (typeof a.componentDidMount == "function" && (t.flags |= 4194308), r = !1);
		} else {
			a = t.stateNode, go(e, t), o = t.memoizedProps, u = Cc(n, o), a.props = u, d = t.pendingProps, f = a.context, l = n.contextType, c = ji, typeof l == "object" && l && (c = Ta(l)), s = n.getDerivedStateFromProps, (l = typeof s == "function" || typeof a.getSnapshotBeforeUpdate == "function") || typeof a.UNSAFE_componentWillReceiveProps != "function" && typeof a.componentWillReceiveProps != "function" || (o !== d || f !== c) && Sc(t, a, r, c), mo = !1, f = t.memoizedState, a.state = f, Co(t, r, a, i), So();
			var p = t.memoizedState;
			o !== d || f !== p || mo || e !== null && e.dependencies !== null && Ca(e.dependencies) ? (typeof s == "function" && (yc(t, n, s, r), p = t.memoizedState), (u = mo || xc(t, n, u, r, f, p, c) || e !== null && e.dependencies !== null && Ca(e.dependencies)) ? (l || typeof a.UNSAFE_componentWillUpdate != "function" && typeof a.componentWillUpdate != "function" || (typeof a.componentWillUpdate == "function" && a.componentWillUpdate(r, p, c), typeof a.UNSAFE_componentWillUpdate == "function" && a.UNSAFE_componentWillUpdate(r, p, c)), typeof a.componentDidUpdate == "function" && (t.flags |= 4), typeof a.getSnapshotBeforeUpdate == "function" && (t.flags |= 1024)) : (typeof a.componentDidUpdate != "function" || o === e.memoizedProps && f === e.memoizedState || (t.flags |= 4), typeof a.getSnapshotBeforeUpdate != "function" || o === e.memoizedProps && f === e.memoizedState || (t.flags |= 1024), t.memoizedProps = r, t.memoizedState = p), a.props = r, a.state = p, a.context = c, r = u) : (typeof a.componentDidUpdate != "function" || o === e.memoizedProps && f === e.memoizedState || (t.flags |= 4), typeof a.getSnapshotBeforeUpdate != "function" || o === e.memoizedProps && f === e.memoizedState || (t.flags |= 1024), r = !1);
		}
		return a = r, Gc(e, t), r = !!(t.flags & 128), a || r ? (a = t.stateNode, n = r && typeof n.getDerivedStateFromError != "function" ? null : a.render(), t.flags |= 1, e !== null && r ? (t.child = fo(t, e.child, null, i), t.child = fo(t, null, n, i)) : Fc(e, t, n, i), t.memoizedState = a.state, e = t.child) : e = ul(e, t, i), e;
	}
	function Yc(e, t, n, r) {
		return fa(), t.flags |= 256, Fc(e, t, n, r), t.child;
	}
	var Xc = {
		dehydrated: null,
		treeContext: null,
		retryLane: 0,
		hydrationErrors: null
	};
	function Zc(e) {
		return {
			baseLanes: e,
			cachePool: Ja()
		};
	}
	function Qc(e, t, n) {
		return e = e === null ? 0 : e.childLanes & ~n, t && (e |= ud), e;
	}
	function $c(e, t, n) {
		var r = t.pendingProps, i = !1, a = !!(t.flags & 128), o;
		if ((o = a) || (o = e !== null && e.memoizedState === null ? !1 : !!(Ro.current & 2)), o && (i = !0, t.flags &= -129), o = !!(t.flags & 32), t.flags &= -33, e === null) {
			if (B) {
				if (i ? No(t) : Io(), (e = ia) ? (e = am(e, oa), e = e !== null && e.data !== "&" ? e : null, e !== null && (t.memoizedState = {
					dehydrated: e,
					treeContext: Xi === null ? null : {
						id: Zi,
						overflow: Qi
					},
					retryLane: 536870912,
					hydrationErrors: null
				}, n = Bi(e), n.return = t, t.child = n, z = t, ia = null)) : e = null, e === null) throw ca(t);
				return t.lanes = sm(e) ? 32 : 536870912, null;
			}
			return a = r.children, r = r.fallback, i ? (Io(), i = t.mode, a = tl({
				mode: "hidden",
				children: a
			}, i), r = Ri(r, i, n, null), a.return = t, r.return = t, a.sibling = r, t.child = a, r = t.child, r.memoizedState = Zc(n), r.childLanes = Qc(e, o, n), t.memoizedState = Xc, Bc(null, r)) : (No(t), el(t, a));
		}
		var s = e.memoizedState;
		if (s !== null) {
			var c = s.dehydrated;
			if (c !== null) return rl(e, t, a, o, r, c, s, n);
		}
		return i ? (Io(), i = r.fallback, a = t.mode, s = e.child, c = s.sibling, r = Fi(s, {
			mode: "hidden",
			children: r.children
		}), r.subtreeFlags = s.subtreeFlags & 0x47f00000, c === null ? (i = Ri(i, a, n, null), i.flags |= 2) : i = Fi(c, i), i.return = t, r.return = t, r.sibling = i, t.child = r, Bc(null, r), r = t.child, i = e.child.memoizedState, i === null ? i = Zc(n) : (a = i.cachePool, a === null ? a = Ja() : (s = ja._currentValue, a = a.parent === s ? a : {
			parent: s,
			pool: s
		}), i = {
			baseLanes: i.baseLanes | n,
			cachePool: a
		}), r.memoizedState = i, r.childLanes = Qc(e, o, n), t.memoizedState = Xc, Bc(e.child, r)) : (No(t), n = e.child, e = n.sibling, n = Fi(n, {
			mode: "visible",
			children: r.children
		}), n.return = t, n.sibling = null, e !== null && (o = t.deletions, o === null ? (t.deletions = [e], t.flags |= 16) : o.push(e)), t.child = n, t.memoizedState = null, n);
	}
	function el(e, t) {
		return t = tl({
			mode: "visible",
			children: t
		}, e.mode), t.return = e, e.child = t;
	}
	function tl(e, t) {
		return e = Ni(22, e, null, t), e.lanes = 0, e;
	}
	function nl(e, t, n) {
		return fo(t, e.child, null, n), e = el(t, t.pendingProps.children), e.flags |= 2, t.memoizedState = null, e;
	}
	function rl(e, t, n, r, a, o, s, c) {
		if (n) return t.flags & 256 ? (No(t), t.flags &= -257, nl(e, t, c)) : t.memoizedState === null ? (Io(), o = a.fallback, s = t.mode, a = tl({
			mode: "visible",
			children: a.children
		}, s), o = Ri(o, s, c, null), o.flags |= 2, a.return = t, o.return = t, a.sibling = o, t.child = a, fo(t, e.child, null, c), a = t.child, a.memoizedState = Zc(c), a.childLanes = Qc(e, r, c), t.memoizedState = Xc, Bc(null, a)) : (Io(), t.child = e.child, t.flags |= 128, null);
		if (No(t), sm(o)) {
			if (r = o.nextSibling && o.nextSibling.dataset) var l = r.dgst;
			return r = l, r !== "" && (a = Error(i(419)), a.stack = "", a.digest = r, ma({
				value: a,
				source: null,
				stack: null
			})), nl(e, t, c);
		}
		if (Pc || Sa(e, t, c, !1), r = (c & e.childLanes) !== 0, Pc || r) {
			if (Eo.current !== null) return nl(e, t, c);
			if (r = K, r !== null && (a = xt(r, c), a !== 0 && a !== s.retryLane)) throw s.retryLane = a, R(e, a), Pd(r, e, a), Nc;
			return om(o) || Kd(), nl(e, t, c);
		}
		return om(o) ? (t.flags |= 192, t.child = e.child, null) : (e = s.treeContext, ia = lm(o.nextSibling), z = t, B = !0, aa = null, oa = !1, e !== null && ra(t, e), t = el(t, a.children), t.flags |= 0x8001000, t);
	}
	function il(e, t, n) {
		e.lanes |= t;
		var r = e.alternate;
		r !== null && (r.lanes |= t), ba(e.return, t, n);
	}
	function al(e) {
		for (var t = null; e !== null;) {
			var n = e.alternate;
			n !== null && Vo(n) === null && (t = e), e = e.sibling;
		}
		return t;
	}
	function ol(e, t, n, r, i, a) {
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
	function sl(e) {
		var t = e.child;
		for (e.child = null; t !== null;) {
			var n = t.sibling;
			t.sibling = e.child, e.child = t, t = n;
		}
	}
	function cl(e, t, n) {
		var r = t.pendingProps, i = r.revealOrder, a = r.tail;
		r = r.children;
		var o = Ro.current;
		if (t.flags & 128) return zo(t, o), null;
		var s = !!(o & 2);
		if (s ? (o = o & 1 | 2, t.flags |= 128) : o &= 1, zo(t, o), i === "backwards" && e !== null ? (sl(e), Fc(e, t, r, n), sl(e)) : Fc(e, t, r, n), r = B ? qi : 0, !s && e !== null && e.flags & 128) e: for (e = t.child; e !== null;) {
			if (e.tag === 13) e.memoizedState !== null && il(e, n, t);
			else if (e.tag === 19) il(e, n, t);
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
				n = al(t.child), n === null ? (i = t.child, t.child = null) : (i = n.sibling, n.sibling = null, sl(t)), ol(t, !0, i, null, a, r);
				break;
			case "unstable_legacy-backwards":
				for (n = null, i = t.child, t.child = null; i !== null;) {
					if (e = i.alternate, e !== null && Vo(e) === null) {
						t.child = i;
						break;
					}
					e = i.sibling, i.sibling = n, n = i, i = e;
				}
				ol(t, !0, n, null, a, r);
				break;
			case "together":
				ol(t, !1, null, null, void 0, r);
				break;
			case "independent":
				t.memoizedState = null;
				break;
			default: n = al(t.child), n === null ? (i = t.child, t.child = null) : (i = n.sibling, n.sibling = null), ol(t, !1, i, n, a, r);
		}
		return t.child;
	}
	function ll(e, t, n) {
		var r = t.pendingProps;
		return va(t, t.type, r.value), Fc(e, t, r.children, n), t.child;
	}
	function ul(e, t, n) {
		if (e !== null && (t.dependencies = e.dependencies), sd |= t.lanes, (n & t.childLanes) === 0) {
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
	function dl(e, t) {
		return (e.lanes & t) !== 0 || (e = e.dependencies, !!(e !== null && Ca(e)));
	}
	function fl(e, t, n) {
		switch (t.tag) {
			case 3:
				Me(t, t.stateNode.containerInfo), va(t, ja, e.memoizedState.cache), fa();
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
				if (t.memoizedState !== null) return t.flags |= 128, Po(t), null;
				break;
			case 13:
				var r = t.memoizedState;
				if (r !== null) {
					if (r.dehydrated !== null) return No(t), t.flags |= 128, null;
					r = Sa(e, t, n, !1);
					var i = t.child.childLanes;
					return r || (n & i) !== 0 ? $c(e, t, n) : (No(t), e = ul(e, t, n), e === null ? null : e.sibling);
				}
				No(t);
				break;
			case 19:
				if (t.flags & 128) return cl(e, t, n);
				if (i = !!(e.flags & 128), r = (n & t.childLanes) !== 0, r || (Sa(e, t, n, !1), r = (n & t.childLanes) !== 0), i) {
					if (r) return cl(e, t, n);
					t.flags |= 128;
				}
				if (i = t.memoizedState, i !== null && (i.rendering = null, i.tail = null, i.lastEffect = null), zo(t, Ro.current), r) break;
				return null;
			case 22: return t.lanes = 0, zc(e, t, n, t.pendingProps);
			case 24: va(t, ja, e.memoizedState.cache);
		}
		return ul(e, t, n);
	}
	function pl(e, t, n) {
		if (e !== null) {
			if (e.memoizedProps !== t.pendingProps) Pc = !0;
			else {
				if (!dl(e, n) && !(t.flags & 128)) return Pc = !1, fl(e, t, n);
				Pc = !!(e.flags & 131072);
			}
		} else Pc = !1, B && t.flags & 1048576 && ea(t, qi, t.index);
		switch (t.lanes = 0, t.tag) {
			case 16:
				e: {
					var r = t.pendingProps;
					if (e = to(t.elementType), t.type = e, typeof e == "function") Pi(e) ? (r = Cc(e, r), t.tag = 1, t = Jc(null, t, e, r, n)) : (t.tag = 0, t = Kc(null, t, e, r, n));
					else {
						if (e != null) {
							var a = e.$$typeof;
							if (a === D) {
								t.tag = 11, t = Ic(null, t, e, r, n);
								break e;
							}
							if (a === de) {
								t.tag = 14, t = Lc(null, t, e, r, n);
								break e;
							}
							if (a === ce) {
								t.tag = 10, t.type = e, t = ll(null, t, n);
								break e;
							}
						}
						throw t = be(e) || e, Error(i(306, t, ""));
					}
				}
				return t;
			case 0: return Kc(e, t, t.type, t.pendingProps, n);
			case 1: return r = t.type, a = Cc(r, t.pendingProps), Jc(e, t, r, a, n);
			case 3:
				e: {
					if (Me(t, t.stateNode.containerInfo), e === null) throw Error(i(387));
					r = t.pendingProps;
					var o = t.memoizedState;
					a = o.element, go(e, t), Co(t, r, null, n);
					var s = t.memoizedState;
					if (r = s.cache, va(t, ja, r), r !== o.cache && xa(t, [ja], n, !0), So(), r = s.element, o.isDehydrated) {
						if (o = {
							element: r,
							isDehydrated: !1,
							cache: s.cache
						}, t.updateQueue.baseState = o, t.memoizedState = o, t.flags & 256) {
							t = Yc(e, t, r, n);
							break e;
						}
						if (r !== a) {
							a = Ui(Error(i(424)), t), ma(a), t = Yc(e, t, r, n);
							break e;
						}
						for (e = t.stateNode.containerInfo, e = e.nodeType === 9 ? e.body : e.nodeName === "HTML" ? e.ownerDocument.body : e, ia = lm(e.firstChild), z = t, B = !0, aa = null, oa = !0, n = po(t, null, r, n), t.child = n; n;) n.flags = n.flags & -3 | 0x8001000, n = n.sibling;
					} else {
						if (fa(), r === a) {
							t = ul(e, t, n);
							break e;
						}
						Fc(e, t, r, n);
					}
					t = t.child;
				}
				return t;
			case 26: return Gc(e, t), e === null ? (n = Nm(t.type, null, t.pendingProps, null)) ? t.memoizedState = n : B || (t.stateNode = fp(t.type, t.pendingProps, Ae.current, t)) : t.memoizedState = Nm(t.type, e.memoizedProps, t.pendingProps, e.memoizedState), null;
			case 27: return Pe(t), e === null && B && (r = t.stateNode = hm(t.type, t.pendingProps, Ae.current), z = t, oa = !0, a = ia, Sp(t.type) ? (um = a, ia = lm(r.firstChild)) : ia = a), Fc(e, t, t.pendingProps.children, n), Gc(e, t), e === null && (t.flags |= 4194304), t.child;
			case 5: return e === null && B && ((a = r = ia) && (r = rm(r, t.type, t.pendingProps, oa), r === null ? a = !1 : (t.stateNode = r, z = t, ia = lm(r.firstChild), oa = !1, a = !0)), a || ca(t)), Pe(t), a = t.type, o = t.pendingProps, s = e === null ? null : e.memoizedProps, r = o.children, pp(a, o) ? r = null : s !== null && pp(a, s) && (t.flags |= 32), t.memoizedState !== null && (a = $o(e, t, ns, null, null, n), sh._currentValue = a), Gc(e, t), Fc(e, t, r, n), t.child;
			case 6: return e === null && B && ((e = n = ia) && (n = im(n, t.pendingProps, oa), n === null ? e = !1 : (t.stateNode = n, z = t, ia = null, e = !0)), e || ca(t)), null;
			case 13: return $c(e, t, n);
			case 4: return Me(t, t.stateNode.containerInfo), r = t.pendingProps, e === null ? t.child = fo(t, null, r, n) : Fc(e, t, r, n), t.child;
			case 11: return Ic(e, t, t.type, t.pendingProps, n);
			case 7: return r = t.pendingProps, Gc(e, t), Fc(e, t, r, n), t.child;
			case 8:
			case 12: return Fc(e, t, t.pendingProps.children, n), t.child;
			case 10: return ll(e, t, n);
			case 9: return a = t.type._context, r = t.pendingProps.children, wa(t), a = Ta(a), r = r(a), t.flags |= 1, Fc(e, t, r, n), t.child;
			case 14: return Lc(e, t, t.type, t.pendingProps, n);
			case 15: return Rc(e, t, t.type, t.pendingProps, n);
			case 19: return cl(e, t, n);
			case 31: return Wc(e, t, n);
			case 22: return zc(e, t, n, t.pendingProps);
			case 24: return wa(t), r = Ta(ja), e === null ? (a = Ka(), a === null && (a = K, o = Ma(), a.pooledCache = o, o.refCount++, o !== null && (a.pooledCacheLanes |= n), a = o), t.memoizedState = {
				parent: r,
				cache: a
			}, ho(t), va(t, ja, a)) : ((e.lanes & n) !== 0 && (go(e, t), Co(t, null, null, n), So()), a = e.memoizedState, o = t.memoizedState, a.parent === r ? (r = o.cache, va(t, ja, r), r !== a.cache && xa(t, [ja], n, !0)) : (a = {
				parent: r,
				cache: r
			}, t.memoizedState = a, t.lanes === 0 && (t.memoizedState = t.updateQueue.baseState = a), va(t, ja, r))), Fc(e, t, t.pendingProps.children, n), t.child;
			case 30: return t.stateNode === null && (t.stateNode = {
				autoName: null,
				paired: null,
				clones: null,
				ref: null
			}), r = t.pendingProps, r.name != null && r.name !== "auto" ? t.flags |= e === null ? 18882560 : 18874368 : B && ta(t), e !== null && e.memoizedProps.name !== r.name ? t.flags |= 4194816 : Gc(e, t), Fc(e, t, r.children, n), t.child;
			case 29: throw t.pendingProps;
		}
		throw Error(i(156, t.tag));
	}
	function ml(e) {
		e.flags |= 4;
	}
	function hl(e, t, n, r, i) {
		var a;
		if ((a = !!(e.mode & 32)) && (a = n === null ? Jm(t, r) : Jm(t, r) && (r.src !== n.src || r.srcSet !== n.srcSet)), a) {
			if (e.flags |= 16777216, (i & 335544128) === i) {
				if (e.stateNode.complete) e.flags |= 8192;
				else if (Ud()) e.flags |= 8192;
				else throw no = Qa, Xa;
			}
		} else e.flags &= -16777217;
	}
	function gl(e, t) {
		if (t.type !== "stylesheet" || t.state.loading & 4) e.flags &= -16777217;
		else if (e.flags |= 16777216, !Ym(t)) {
			if (Ud()) e.flags |= 8192;
			else throw no = Qa, Xa;
		}
	}
	function _l(e, t) {
		t !== null && (e.flags |= 4), e.flags & 16384 && (t = e.tag === 22 ? 536870912 : ht(), e.lanes |= t, dd |= t);
	}
	function vl(e, t) {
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
	function U(e) {
		var t = e.alternate !== null && e.alternate.child === e.child, n = 0, r = 0;
		if (t) for (var i = e.child; i !== null;) n |= i.lanes | i.childLanes, r |= i.subtreeFlags & 0x47f00000, r |= i.flags & 0x47f00000, i.return = e, i = i.sibling;
		else for (i = e.child; i !== null;) n |= i.lanes | i.childLanes, r |= i.subtreeFlags, r |= i.flags, i.return = e, i = i.sibling;
		return e.subtreeFlags |= r, e.childLanes = n, t;
	}
	function yl(e, t, n) {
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
			case 1: return U(t), null;
			case 3: return n = t.stateNode, r = null, e !== null && (r = e.memoizedState.cache), t.memoizedState.cache !== r && (t.flags |= 2048), ya(ja), Ne(), n.pendingContext && (n.context = n.pendingContext, n.pendingContext = null), (e === null || e.child === null) && (da(t) ? ml(t) : e === null || e.memoizedState.isDehydrated && !(t.flags & 256) || (t.flags |= 1024, pa())), U(t), null;
			case 26:
				var a = t.type, o = t.memoizedState;
				return e === null ? (ml(t), o === null ? (U(t), hl(t, a, null, r, n)) : (U(t), gl(t, o))) : o ? o === e.memoizedState ? (U(t), t.flags &= -16777217) : (ml(t), U(t), gl(t, o)) : (e = e.memoizedProps, e !== r && ml(t), U(t), hl(t, a, e, r, n)), null;
			case 27:
				if (Fe(t), n = Ae.current, a = t.type, e !== null && t.stateNode != null) e.memoizedProps !== r && ml(t);
				else {
					if (!r) {
						if (t.stateNode === null) throw Error(i(166));
						return U(t), t.subtreeFlags &= -33554433, null;
					}
					e = Oe.current, da(t) ? la(t, e) : (e = hm(a, r, n), t.stateNode = e, ml(t));
				}
				return U(t), t.subtreeFlags &= -33554433, null;
			case 5:
				if (Fe(t), a = t.type, e !== null && t.stateNode != null) e.memoizedProps !== r && ml(t);
				else {
					if (!r) {
						if (t.stateNode === null) throw Error(i(166));
						return U(t), t.subtreeFlags &= -33554433, null;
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
						r && ml(t);
					}
				}
				return U(t), t.subtreeFlags &= -33554433, hl(t, t.type, e === null ? null : e.memoizedProps, t.pendingProps, n), null;
			case 6:
				if (e && t.stateNode != null) e.memoizedProps !== r && ml(t);
				else {
					if (typeof r != "string" && t.stateNode === null) throw Error(i(166));
					if (e = Ae.current, da(t)) {
						if (e = t.stateNode, n = t.memoizedProps, r = null, a = z, a !== null) switch (a.tag) {
							case 27:
							case 5: r = a.memoizedProps;
						}
						e[Dt] = t, e = !!(e.nodeValue === n || r !== null && !0 === r.suppressHydrationWarning || ep(e.nodeValue, n)), e || ca(t, !0);
					} else e = lp(e).createTextNode(r), e[Dt] = t, t.stateNode = e;
				}
				return U(t), null;
			case 31:
				if (n = t.memoizedState, e === null || e.memoizedState !== null) {
					if (r = da(t), n !== null) {
						if (e === null) {
							if (!r) throw Error(i(318));
							if (e = t.memoizedState, e = e === null ? null : e.dehydrated, !e) throw Error(i(557));
							e[Dt] = t;
						} else fa(), !(t.flags & 128) && (t.memoizedState = null), t.flags |= 4;
						U(t), e = !1;
					} else n = pa(), e !== null && e.memoizedState !== null && (e.memoizedState.hydrationErrors = n), e = !0;
					if (!e) return t.flags & 256 ? (Lo(t), t) : (Lo(t), null);
					if (t.flags & 128) throw Error(i(558));
				}
				return U(t), null;
			case 13:
				if (r = t.memoizedState, e === null || e.memoizedState !== null && e.memoizedState.dehydrated !== null) {
					if (a = da(t), r !== null && r.dehydrated !== null) {
						if (e === null) {
							if (!a) throw Error(i(318));
							if (a = t.memoizedState, a = a === null ? null : a.dehydrated, !a) throw Error(i(317));
							a[Dt] = t;
						} else fa(), !(t.flags & 128) && (t.memoizedState = null), t.flags |= 4;
						U(t), a = !1;
					} else a = pa(), e !== null && e.memoizedState !== null && (e.memoizedState.hydrationErrors = a), a = !0;
					if (!a) return t.flags & 256 ? (Lo(t), t) : (Lo(t), null);
				}
				return Lo(t), t.flags & 128 ? (t.lanes = n, t) : (n = r !== null, e = e !== null && e.memoizedState !== null, n && (r = t.child, a = null, r.alternate !== null && r.alternate.memoizedState !== null && r.alternate.memoizedState.cachePool !== null && (a = r.alternate.memoizedState.cachePool.pool), o = null, r.memoizedState !== null && r.memoizedState.cachePool !== null && (o = r.memoizedState.cachePool.pool), o !== a && (r.flags |= 2048)), n !== e && n && (t.child.flags |= 8192), _l(t, t.updateQueue), U(t), null);
			case 4: return Ne(), e === null && Wf(t.stateNode.containerInfo), t.flags |= 67108864, U(t), null;
			case 10: return ya(t.type), U(t), null;
			case 19:
				if (Bo(t), r = t.memoizedState, r === null) return U(t), null;
				if (a = !!(t.flags & 128), o = r.rendering, o === null) {
					if (a) vl(r, !1);
					else {
						if (od !== 0 || e !== null && e.flags & 128) for (e = t.child; e !== null;) {
							if (o = Vo(e), o !== null) {
								for (t.flags |= 128, vl(r, !1), e = o.updateQueue, t.updateQueue = e, _l(t, e), t.subtreeFlags = 0, e = n, n = t.child; n !== null;) Ii(n, e), n = n.sibling;
								return zo(t, Ro.current & 1 | 2), B && $i(t, r.treeForkCount), t.child;
							}
							e = e.sibling;
						}
						r.tail !== null && qe() > _d && (t.flags |= 128, a = !0, vl(r, !1), t.lanes = 4194304);
					}
				} else {
					if (!a) {
						if (e = Vo(o), e !== null) {
							if (t.flags |= 128, a = !0, e = e.updateQueue, t.updateQueue = e, _l(t, e), vl(r, !0), r.tail === null && r.tailMode !== "collapsed" && r.tailMode !== "visible" && !o.alternate && !B) return U(t), null;
						} else 2 * qe() - r.renderingStartTime > _d && n !== 536870912 && (t.flags |= 128, a = !0, vl(r, !1), t.lanes = 4194304);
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
					return r.rendering = e, r.tail = e.sibling, r.renderingStartTime = qe(), e.sibling = null, o = Ro.current, o = a ? o & 1 | 2 : o & 1, r.tailMode === "visible" || r.tailMode === "collapsed" || !n || B ? zo(t, o) : (n = o, De(jo, t), De(Ro, n), Mo === null && (Mo = t)), B && $i(t, r.treeForkCount), e;
				}
				return U(t), null;
			case 22:
			case 23: return Lo(t), Ao(), r = t.memoizedState !== null, e === null ? r && (t.flags |= 8192) : e.memoizedState !== null !== r && (t.flags |= 8192), r ? n & 536870912 && !(t.flags & 128) && (U(t), t.subtreeFlags & 6 && (t.flags |= 8192)) : U(t), n = t.updateQueue, n !== null && _l(t, n.retryQueue), n = null, e !== null && e.memoizedState !== null && e.memoizedState.cachePool !== null && (n = e.memoizedState.cachePool.pool), r = null, t.memoizedState !== null && t.memoizedState.cachePool !== null && (r = t.memoizedState.cachePool.pool), r !== n && (t.flags |= 2048), e !== null && Ee(Ga), null;
			case 24: return n = null, e !== null && (n = e.memoizedState.cache), t.memoizedState.cache !== n && (t.flags |= 2048), ya(ja), U(t), null;
			case 25: return null;
			case 30: return t.flags |= 33554432, U(t), null;
		}
		throw Error(i(156, t.tag));
	}
	function bl(e, t) {
		switch (na(t), t.tag) {
			case 1: return e = t.flags, e & 65536 ? (t.flags = e & -65537 | 128, t) : null;
			case 3: return ya(ja), Ne(), e = t.flags, e & 65536 && !(e & 128) ? (t.flags = e & -65537 | 128, t) : null;
			case 26:
			case 27:
			case 5: return Fe(t), null;
			case 31:
				if (t.memoizedState !== null) {
					if (Lo(t), t.alternate === null) throw Error(i(340));
					fa();
				}
				return e = t.flags, e & 65536 ? (t.flags = e & -65537 | 128, t) : null;
			case 13:
				if (Lo(t), e = t.memoizedState, e !== null && e.dehydrated !== null) {
					if (t.alternate === null) throw Error(i(340));
					fa();
				}
				return e = t.flags, e & 65536 ? (t.flags = e & -65537 | 128, t) : null;
			case 19: return Bo(t), e = t.flags, e & 65536 ? (t.flags = e & -65537 | 128, e = t.memoizedState, e !== null && (e.rendering = null, e.tail = null), t.flags |= 4, t) : null;
			case 4: return Ne(), null;
			case 10: return ya(t.type), null;
			case 22:
			case 23: return Lo(t), Ao(), e !== null && Ee(Ga), e = t.flags, e & 65536 ? (t.flags = e & -65537 | 128, t) : null;
			case 24: return ya(ja), null;
			default: return null;
		}
	}
	function xl(e, t) {
		switch (na(t), t.tag) {
			case 3:
				ya(ja), Ne();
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
				t.memoizedState !== null && Lo(t);
				break;
			case 13:
				Lo(t);
				break;
			case 19:
				Bo(t);
				break;
			case 10:
				ya(t.type);
				break;
			case 22:
			case 23:
				Lo(t), Ao(), e !== null && Ee(Ga);
				break;
			case 24: ya(ja);
		}
	}
	function Sl(e, t) {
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
	function Cl(e, t, n) {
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
	function wl(e) {
		var t = e.updateQueue;
		if (t !== null) {
			var n = e.stateNode;
			try {
				To(t, n);
			} catch (t) {
				Z(e, e.return, t);
			}
		}
	}
	function Tl(e, t, n) {
		n.props = Cc(e.type, e.memoizedProps), n.state = e.memoizedState;
		try {
			n.componentWillUnmount();
		} catch (n) {
			Z(e, t, n);
		}
	}
	function El(e, t) {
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
						var i = e.stateNode, a = yi(e.memoizedProps, i);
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
	function Dl(e, t) {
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
	function Ol(e, t) {
		if ((e.tag === 5 || e.tag === 27 || e.tag === 6) && e.alternate === null && t !== null) for (var n = 0; n < t.length; n++) em(e.stateNode, t[n]);
	}
	function kl(e) {
		for (var t = e.return; t !== null && (Ml(t) && em(e.stateNode, t.stateNode), !jl(t));) t = t.return;
	}
	function Al(e) {
		for (var t = e.return; t !== null && (Ml(t) && tm(e.stateNode, t.stateNode), !jl(t));) t = t.return;
	}
	function jl(e) {
		return e.tag === 5 || e.tag === 3 || e.tag === 27;
	}
	function Ml(e) {
		return e && e.tag === 7 && e.stateNode !== null;
	}
	function Nl(e) {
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
	function Pl(e, t, n) {
		try {
			var r = e.stateNode;
			ip(r, e.type, n, t), r[Ot] = t;
		} catch (t) {
			Z(e, e.return, t);
		}
	}
	function Fl(e) {
		return e.tag === 5 || e.tag === 3 || e.tag === 26 || e.tag === 27 && Sp(e.type) || e.tag === 4;
	}
	function Il(e) {
		e: for (;;) {
			for (; e.sibling === null;) {
				if (e.return === null || Fl(e.return)) return null;
				e = e.return;
			}
			for (e.sibling.return = e.return, e = e.sibling; e.tag !== 5 && e.tag !== 6 && e.tag !== 18;) {
				if (e.tag === 27 && Sp(e.type) || e.flags & 2 || e.child === null || e.tag === 4) continue e;
				e.child.return = e, e = e.child;
			}
			if (!(e.flags & 2)) return e.stateNode;
		}
	}
	function Ll(e, t, n, r) {
		var i = e.tag;
		if (i === 5 || i === 6) i = e.stateNode, t ? (n.nodeType === 9 ? n.body : n.nodeName === "HTML" ? n.ownerDocument.body : n).insertBefore(i, t) : (t = n.nodeType === 9 ? n.body : n.nodeName === "HTML" ? n.ownerDocument.body : n, t.appendChild(i), n = n._reactRootContainer, n != null || t.onclick !== null || (t.onclick = Cn)), Ol(e, r), P = !0;
		else if (i !== 4 && (i === 27 && (Ol(e, r), r = null, Sp(e.type) && (n = e.stateNode, t = null)), e = e.child, e !== null)) for (Ll(e, t, n, r), e = e.sibling; e !== null;) Ll(e, t, n, r), e = e.sibling;
	}
	function Rl(e, t, n, r) {
		var i = e.tag;
		if (i === 5 || i === 6) i = e.stateNode, t ? n.insertBefore(i, t) : n.appendChild(i), Ol(e, r), P = !0;
		else if (i !== 4 && (i === 27 && (Ol(e, r), r = null, Sp(e.type) && (n = e.stateNode)), e = e.child, e !== null)) for (Rl(e, t, n, r), e = e.sibling; e !== null;) Rl(e, t, n, r), e = e.sibling;
	}
	function zl(e) {
		var t = e.stateNode, n = e.memoizedProps;
		try {
			for (var r = e.type, i = t.attributes; i.length;) t.removeAttributeNode(i[0]);
			np(t, r, n), t[Dt] = e, t[Ot] = n;
		} catch (t) {
			Z(e, e.return, t);
		}
	}
	var Bl = !1, Vl = null;
	function Hl(e) {
		(e.tag === 30 || e.subtreeFlags & 33554432) && (Bl = !0);
	}
	var Ul = null;
	function Wl() {
		var e = Ul;
		return Ul = null, e;
	}
	var Gl = 0;
	function Kl(e, t, n, r, i) {
		return Gl = 0, ql(e.child, t, n, r, i);
	}
	function ql(e, t, n, r, i) {
		for (var a = !1; e !== null;) {
			if (e.tag === 5) {
				var o = e.stateNode;
				if (r !== null) {
					var s = Op(o);
					r.push(s), s.view && (a = !0);
				} else a || Op(o).view && (a = !0);
				Bl = !0, Tp(o, Gl === 0 ? t : t + "_" + Gl, n), Gl++;
			} else e.tag === 22 && e.memoizedState !== null || e.tag === 30 && i || ql(e.child, t, n, r, i) && (a = !0);
			e = e.sibling;
		}
		return a;
	}
	function Jl(e, t) {
		for (; e !== null;) e.tag === 5 ? Ep(e.stateNode, e.memoizedProps) : e.tag === 22 && e.memoizedState !== null || e.tag === 30 && t || Jl(e.child, t), e = e.sibling;
	}
	function Yl(e) {
		if (e.subtreeFlags & 18874368) for (e = e.child; e !== null;) {
			if ((e.tag !== 22 || e.memoizedState === null) && (Yl(e), e.tag === 30 && e.flags & 18874368 && e.stateNode.paired)) {
				var t = e.memoizedProps;
				if (t.name == null || t.name === "auto") throw Error(i(544));
				var n = t.name;
				t = xi(t.default, t.share), t !== "none" && (Kl(e, n, t, null, !1) || Jl(e.child, !1));
			}
			e = e.sibling;
		}
	}
	function Xl(e, t) {
		if (e.tag === 30) {
			var n = e.stateNode, r = e.memoizedProps, i = yi(r, n), a = xi(r.default, n.paired ? r.share : r.enter);
			a === "none" ? Yl(e) : Kl(e, i, a, null, !1) ? (Yl(e), n.paired || t || Nd(e, r.onEnter)) : Jl(e.child, !1);
		} else if (e.subtreeFlags & 33554432) for (e = e.child; e !== null;) Xl(e, t), e = e.sibling;
		else Yl(e);
	}
	function Zl(e) {
		if (Vl !== null && Vl.size !== 0) {
			var t = Vl;
			if (e.subtreeFlags & 18874368) for (e = e.child; e !== null;) {
				if (e.tag !== 22 || e.memoizedState === null) {
					if (e.tag === 30 && e.flags & 18874368) {
						var n = e.memoizedProps, r = n.name;
						if (r != null && r !== "auto") {
							var i = t.get(r);
							if (i !== void 0) {
								var a = xi(n.default, n.share);
								if (a !== "none" && (Kl(e, r, a, null, !1) ? (a = e.stateNode, i.paired = a, a.paired = i, Nd(e, n.onShare)) : Jl(e.child, !1)), t.delete(r), t.size === 0) break;
							}
						}
					}
					Zl(e);
				}
				e = e.sibling;
			}
		}
	}
	function Ql(e) {
		if (e.tag === 30) {
			var t = e.memoizedProps, n = yi(t, e.stateNode), r = Vl === null ? void 0 : Vl.get(n), i = xi(t.default, r === void 0 ? t.exit : t.share);
			i !== "none" && (Kl(e, n, i, null, !1) ? r === void 0 ? Nd(e, t.onExit) : (i = e.stateNode, r.paired = i, i.paired = r, Vl.delete(n), Nd(e, t.onShare)) : Jl(e.child, !1)), Vl !== null && Zl(e);
		} else if (e.subtreeFlags & 33554432) for (e = e.child; e !== null;) Ql(e), e = e.sibling;
		else Vl !== null && Zl(e);
	}
	function $l(e) {
		for (e = e.child; e !== null;) {
			if (e.tag === 30) {
				var t = e.memoizedProps, n = yi(t, e.stateNode);
				t = xi(t.default, t.update), e.flags &= -5, t !== "none" && Kl(e, n, t, e.memoizedState = [], !1);
			} else e.subtreeFlags & 33554432 && $l(e);
			e = e.sibling;
		}
	}
	function eu(e) {
		if (e.subtreeFlags & 18874368) for (e = e.child; e !== null;) {
			if (e.tag !== 22 || e.memoizedState === null) {
				if (e.tag === 30 && e.flags & 18874368) {
					var t = e.stateNode;
					t.paired !== null && (t.paired = null, Jl(e.child, !1));
				}
				eu(e);
			}
			e = e.sibling;
		}
	}
	function tu(e) {
		if (e.tag === 30) e.stateNode.paired = null, Jl(e.child, !1), eu(e);
		else if (e.subtreeFlags & 33554432) for (e = e.child; e !== null;) tu(e), e = e.sibling;
		else eu(e);
	}
	function nu(e) {
		for (e = e.child; e !== null;) e.tag === 30 ? Jl(e.child, !1) : e.subtreeFlags & 33554432 && nu(e), e = e.sibling;
	}
	function ru(e, t, n, r, i, a, o) {
		for (var s = !1; t !== null;) {
			if (t.tag === 5) {
				var c = t.stateNode;
				if (a !== null && Gl < a.length) {
					var l = a[Gl], u = Op(c);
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
				e.flags & 4 && Tp(c, Gl === 0 ? n : n + "_" + Gl, i), s && e.flags & 4 || (Ul === null && (Ul = []), Ul.push(c, Gl === 0 ? r : r + "_" + Gl, t.memoizedProps)), Gl++;
			} else (t.tag !== 22 || t.memoizedState === null) && (t.tag === 30 && o ? e.flags |= t.flags & 32 : ru(e, t.child, n, r, i, a, o) && (s = !0));
			t = t.sibling;
		}
		return s;
	}
	function iu(e, t) {
		for (e = e.child; e !== null;) {
			if (e.tag === 30) {
				var n = e.memoizedProps, r = e.stateNode, i = yi(n, r), a = xi(n.default, n.update);
				if (t) {
					r = r.clones;
					var o = r === null ? null : r.map(kp);
				} else o = e.memoizedState, e.memoizedState = null;
				r = e;
				var s = e.child;
				Gl = 0, i = ru(r, s, i, i, a, o, !1), e.flags & 4 && i && (t || Nd(e, n.onUpdate));
			} else e.subtreeFlags & 33554432 && iu(e, t);
			e = e.sibling;
		}
	}
	var au = !1, W = !1, ou = !1, su = !1, cu = typeof WeakSet == "function" ? WeakSet : Set, lu = null, uu = !1, du = !1, fu = !1, pu = !1;
	function mu(e, t, n) {
		if (e = e.containerInfo, sp = gh, e = Yr(e), Xr(e)) {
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
		}, gh = !1, n = (n & 335544064) === n, lu = t, t = n ? 9270 : 1024; lu !== null;) {
			if (e = lu, n && (r = e.deletions, r !== null)) for (a = 0; a < r.length; a++) n && Ql(r[a]);
			if (e.alternate === null && e.flags & 2) n && Hl(e), hu(n);
			else {
				if (e.tag === 22) {
					if (r = e.alternate, e.memoizedState !== null) {
						r !== null && r.memoizedState === null && n && Ql(r), hu(n);
						continue;
					}
					if (r !== null && r.memoizedState !== null) {
						n && Hl(e), hu(n);
						continue;
					}
				}
				r = e.child, (e.subtreeFlags & t) !== 0 && r !== null ? (r.return = e, lu = r) : (n && $l(e), hu(n));
			}
		}
		Vl = null;
	}
	function hu(e) {
		for (; lu !== null;) {
			var t = lu, n = e, r = t.alternate, a = t.flags;
			switch (t.tag) {
				case 0:
				case 11:
				case 15: break;
				case 1:
					if (a & 1024 && r !== null) {
						n = void 0, a = r.memoizedProps, r = r.memoizedState;
						var o = t.stateNode;
						try {
							var s = Cc(t.type, a);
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
					n && r !== null && (n = yi(r.memoizedProps, r.stateNode), a = t.memoizedProps, a = xi(a.default, a.update), a !== "none" && Kl(r, n, a, r.memoizedState = [], !0));
					break;
				default: if (a & 1024) throw Error(i(163));
			}
			if (r = t.sibling, r !== null) {
				r.return = t.return, lu = r;
				break;
			}
			lu = t.return;
		}
	}
	function gu(e, t, n) {
		var r = n.flags;
		switch (n.tag) {
			case 0:
			case 11:
			case 15:
				Iu(e, n), r & 4 && Sl(5, n);
				break;
			case 1:
				if (Iu(e, n), r & 4) {
					if (e = n.stateNode, t === null) try {
						e.componentDidMount();
					} catch (e) {
						Z(n, n.return, e);
					}
					else {
						var i = Cc(n.type, t.memoizedProps);
						t = t.memoizedState;
						try {
							e.componentDidUpdate(i, t, e.__reactInternalSnapshotBeforeUpdate);
						} catch (e) {
							Z(n, n.return, e);
						}
					}
				}
				r & 64 && wl(n), r & 512 && El(n, n.return);
				break;
			case 3:
				if (Iu(e, n), r & 64 && (e = n.updateQueue, e !== null)) {
					if (t = null, n.child !== null) switch (n.child.tag) {
						case 27:
						case 5:
						case 1: t = n.child.stateNode;
					}
					try {
						To(e, t);
					} catch (e) {
						Z(n, n.return, e);
					}
				}
				break;
			case 27: t === null && r & 4 && zl(n);
			case 26:
			case 5:
				Iu(e, n), t === null && r & 4 && Nl(n), r & 512 && El(n, n.return);
				break;
			case 12:
				Iu(e, n);
				break;
			case 31:
				Iu(e, n), r & 4 && Tu(e, n);
				break;
			case 13:
				Iu(e, n), r & 4 && Eu(e, n), r & 64 && (e = n.memoizedState, e !== null && (e = e.dehydrated, e !== null && (n = _f.bind(null, n), cm(e, n))));
				break;
			case 22:
				if (r = n.memoizedState !== null || au, !r) {
					var a = t !== null && t.memoizedState !== null || W;
					t = au, i = W, au = r, (W = a) && !i ? (r = 2, n.subtreeFlags & 8772 && (r |= 1), Ru(e, n, r)) : Iu(e, n), au = t, W = i;
				}
				break;
			case 30:
				Iu(e, n), r & 512 && El(n, n.return);
				break;
			case 7: r & 512 && El(n, n.return);
			default: Iu(e, n);
		}
	}
	function _u(e, t) {
		for (e = e.child; e !== null;) vu(e, t), e = e.sibling;
	}
	function vu(e, t) {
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
				yu(e, t);
				break;
			case 6:
				try {
					e.stateNode.nodeValue = t ? "" : e.memoizedProps, P = !0;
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
				e.memoizedState === null && _u(e, t);
				break;
			default: _u(e, t);
		}
	}
	function yu(e, t) {
		if (e.subtreeFlags & 67108864) for (e = e.child; e !== null;) {
			e: {
				var n = e, r = t;
				switch (n.tag) {
					case 4:
						vu(n, r);
						break e;
					case 22:
						n.memoizedState === null && yu(n, r);
						break e;
					default: yu(n, r);
				}
			}
			e = e.sibling;
		}
	}
	function bu(e) {
		var t = e.alternate;
		t !== null && (e.alternate = null, bu(t)), e.child = null, e.deletions = null, e.sibling = null, e.tag === 5 && (t = e.stateNode, t !== null && It(t)), e.stateNode = null, e.return = null, e.dependencies = null, e.memoizedProps = null, e.memoizedState = null, e.pendingProps = null, e.stateNode = null, e.updateQueue = null;
	}
	var xu = null, Su = !1;
	function Cu(e, t, n) {
		for (n = n.child; n !== null;) wu(e, t, n), n = n.sibling;
	}
	function wu(e, t, n) {
		if (nt && typeof nt.onCommitFiberUnmount == "function") try {
			nt.onCommitFiberUnmount(M, n);
		} catch {}
		switch (n.tag) {
			case 26:
				W || Dl(n, t), Cu(e, t, n), n.memoizedState ? n.memoizedState.count-- : n.stateNode && !W && (n = n.stateNode, n.parentNode.removeChild(n));
				break;
			case 27:
				W || Dl(n, t), Al(n);
				var r = xu, i = Su;
				Sp(n.type) && (xu = n.stateNode, Su = !1), Cu(e, t, n), gm(n.stateNode, n.type, n.memoizedProps), xu = r, Su = i;
				break;
			case 5: W || Dl(n, t), Al(n);
			case 6:
				if (n.tag === 6 && Al(n), r = xu, i = Su, xu = null, Cu(e, t, n), xu = r, Su = i, xu !== null) {
					if (Su) try {
						(xu.nodeType === 9 ? xu.body : xu.nodeName === "HTML" ? xu.ownerDocument.body : xu).removeChild(n.stateNode), P = !0;
					} catch (e) {
						Z(n, t, e);
					}
					else try {
						xu.removeChild(n.stateNode), P = !0;
					} catch (e) {
						Z(n, t, e);
					}
				}
				break;
			case 18:
				xu !== null && (Su ? (e = xu, Cp(e.nodeType === 9 ? e.body : e.nodeName === "HTML" ? e.ownerDocument.body : e, n.stateNode), Hh(e)) : Cp(xu, n.stateNode));
				break;
			case 4:
				r = xu, i = Su, xu = n.stateNode.containerInfo, Su = !0, Cu(e, t, n), xu = r, Su = i;
				break;
			case 0:
			case 11:
			case 14:
			case 15:
				Cl(2, n, t), W || Cl(4, n, t), Cu(e, t, n);
				break;
			case 1:
				W || (Dl(n, t), r = n.stateNode, typeof r.componentWillUnmount == "function" && Tl(n, t, r)), Cu(e, t, n);
				break;
			case 21:
				Cu(e, t, n);
				break;
			case 22:
				W = (r = W) || n.memoizedState !== null, Cu(e, t, n), W = r;
				break;
			case 30:
				Dl(n, t), Cu(e, t, n);
				break;
			case 7:
				W || Dl(n, t), Cu(e, t, n);
				break;
			default: Cu(e, t, n);
		}
	}
	function Tu(e, t) {
		if (t.memoizedState === null && (e = t.alternate, e !== null && (e = e.memoizedState, e !== null))) {
			e = e.dehydrated;
			try {
				Hh(e);
			} catch (e) {
				Z(t, t.return, e);
			}
		}
	}
	function Eu(e, t) {
		if (t.memoizedState === null && (e = t.alternate, e !== null && (e = e.memoizedState, e !== null && (e = e.dehydrated, e !== null)))) try {
			Hh(e);
		} catch (e) {
			Z(t, t.return, e);
		}
	}
	function Du(e) {
		switch (e.tag) {
			case 31:
			case 13:
			case 19:
				var t = e.stateNode;
				return t === null && (t = e.stateNode = new cu()), t;
			case 22: return e = e.stateNode, t = e._retryCache, t === null && (t = e._retryCache = new cu()), t;
			default: throw Error(i(435, e.tag));
		}
	}
	function Ou(e, t) {
		var n = Du(e);
		t.forEach(function(t) {
			if (!n.has(t)) {
				n.add(t);
				var r = vf.bind(null, e, t);
				t.then(r, r);
			}
		});
	}
	function ku(e, t, n) {
		var r = t.deletions;
		if (r !== null) for (var a = 0; a < r.length; a++) {
			var o = r[a], s = e, c = t, l = c;
			e: for (; l !== null;) {
				switch (l.tag) {
					case 27:
						if (Sp(l.type)) {
							xu = l.stateNode, Su = !1;
							break e;
						}
						break;
					case 5:
						xu = l.stateNode, Su = !1;
						break e;
					case 3:
					case 4:
						xu = l.stateNode.containerInfo, Su = !0;
						break e;
				}
				l = l.return;
			}
			if (xu === null) throw Error(i(160));
			wu(s, c, o), xu = null, Su = !1, s = o.alternate, s !== null && (s.return = null), o.return = null;
		}
		if (t.subtreeFlags & 13886) for (t = t.child; t !== null;) ju(t, e, n), t = t.sibling;
	}
	var Au = null;
	function ju(e, t, n) {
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
				ku(t, e, n), Mu(e), a & 4 && (Cl(3, e, e.return), Sl(3, e), Cl(5, e, e.return));
				break;
			case 1:
				ku(t, e, n), Mu(e), a & 512 && (W || r === null || Dl(r, r.return)), a & 64 && au && (e = e.updateQueue, e !== null && (t = e.callbacks, t !== null && (n = e.shared.hiddenCallbacks, e.shared.hiddenCallbacks = n === null ? t : n.concat(t))));
				break;
			case 26:
				if (o = Au, ku(t, e, n), Mu(e), a & 512 && (W || r === null || Dl(r, r.return)), a & 4) {
					if (a = r === null ? null : r.memoizedState, n = e.memoizedState, r === null) {
						if (n === null) {
							if (e.stateNode === null) {
								if (au) e.stateNode = fp(e.type, e.memoizedProps, t.containerInfo, e);
								else {
									e: {
										t = e.type, n = e.memoizedProps, a = o.ownerDocument || o;
										t: switch (t) {
											case "title":
												r = a.getElementsByTagName("title")[0], (!r || r[Pt] || r[Dt] || r.namespaceURI === "http://www.w3.org/2000/svg" || r.hasAttribute("itemprop")) && (r = a.createElement(t), a.head.insertBefore(r, a.querySelector("head > title"))), np(r, t, n), r[Dt] = e, Vt(r), t = r;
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
										r[Dt] = e, Vt(r), t = r;
									}
									e.stateNode = t;
								}
							} else au || Km(o, e.type, e.stateNode);
						} else e.stateNode = Bm(o, n, e.memoizedProps);
					} else a === n ? n === null && e.stateNode !== null && Pl(e, e.memoizedProps, r.memoizedProps) : (a === null ? (t = r.stateNode, t === null || W || t.parentNode.removeChild(t)) : a.count--, n === null ? au || Km(o, e.type, e.stateNode) : Bm(o, n, e.memoizedProps));
				}
				break;
			case 27:
				ku(t, e, n), Mu(e), a & 512 && (W || r === null || Dl(r, r.return)), r !== null && a & 4 && Pl(e, e.memoizedProps, r.memoizedProps);
				break;
			case 5:
				if (o = ou, ou = !1, ku(t, e, n), ou = o, Mu(e), a & 512 && (W || r === null || Dl(r, r.return)), e.flags & 32) {
					t = e.stateNode;
					try {
						hn(t, ""), P = !0;
					} catch (t) {
						Z(e, e.return, t);
					}
				}
				a & 4 && e.stateNode != null && (t = e.memoizedProps, Pl(e, t, r === null ? t : r.memoizedProps)), a & 1024 && (su = !0);
				break;
			case 6:
				if (ku(t, e, n), Mu(e), a & 4) {
					if (e.stateNode === null) throw Error(i(162));
					t = e.memoizedProps, n = e.stateNode;
					try {
						n.nodeValue = t, P = !0;
					} catch (t) {
						Z(e, e.return, t);
					}
				}
				break;
			case 3:
				if (P = !1, Wm = null, o = Au, Au = bm(t.containerInfo), ku(t, e, n), Au = o, Mu(e), a & 4 && r !== null && r.memoizedState.isDehydrated) try {
					Hh(t.containerInfo);
				} catch (t) {
					Z(e, e.return, t);
				}
				su && (su = !1, Nu(e)), P = !1;
				break;
			case 4:
				a = ou, ou = au, r = Zt(), o = Au, Au = bm(e.stateNode.containerInfo), ku(t, e, n), Mu(e), Au = o, P && du && (fu = !0), P = r, ou = a;
				break;
			case 12:
				ku(t, e, n), Mu(e);
				break;
			case 31:
				ku(t, e, n), Mu(e), a & 4 && (t = e.updateQueue, t !== null && (e.updateQueue = null, Ou(e, t)));
				break;
			case 13:
				ku(t, e, n), Mu(e), e.child.flags & 8192 && e.memoizedState !== null != (r !== null && r.memoizedState !== null) && (hd = qe()), a & 4 && (t = e.updateQueue, t !== null && (e.updateQueue = null, Ou(e, t)));
				break;
			case 22:
				o = e.memoizedState !== null, s = r !== null && r.memoizedState !== null;
				var c = au, l = W, u = ou;
				au = c || o, ou = u || o, W = l || s, ku(t, e, n), W = l, ou = u, au = c, Mu(e), a & 8192 && (t = e.stateNode, t._visibility = o ? t._visibility & -2 : t._visibility | 1, !o || r === null || s || au || W || (t = s || W, n = au, r = W, au = o || au, W = t, Lu(e, 2), au = n, W = r), !o && ou || _u(e, o)), a & 4 && (t = e.updateQueue, t !== null && (n = t.retryQueue, n !== null && (t.retryQueue = null, Ou(e, n))));
				break;
			case 19:
				ku(t, e, n), Mu(e), a & 4 && (t = e.updateQueue, t !== null && (e.updateQueue = null, Ou(e, t)));
				break;
			case 30:
				a & 512 && (W || r === null || Dl(r, r.return)), a = Zt(), o = du, s = (n & 335544064) === n, c = e.memoizedProps, du = s && xi(c.default, c.update) !== "none", ku(t, e, n), Mu(e), s && r !== null && P && (e.flags |= 4), du = o, P = a;
				break;
			case 21: break;
			case 7: a & 512 && (W || r === null || Dl(r, r.return)), r && r.stateNode !== null && (r.stateNode._fragmentFiber = e);
			default: ku(t, e, n), Mu(e);
		}
	}
	function Mu(e) {
		var t = e.flags;
		if (t & 2) {
			try {
				for (var n, r = e.return; r !== null;) {
					if (Fl(r)) {
						n = r;
						break;
					}
					r = r.return;
				}
				r = null;
				for (var a = e.return; a !== null;) {
					if (Ml(a)) {
						var o = a.stateNode;
						r === null ? r = [o] : r.push(o);
					}
					if (jl(a)) break;
					a = a.return;
				}
				var s = r;
				if (n == null) throw Error(i(160));
				switch (n.tag) {
					case 27:
						var c = n.stateNode;
						Rl(e, Il(e), c, s);
						break;
					case 5:
						var l = n.stateNode;
						n.flags & 32 && (hn(l, ""), n.flags &= -33), Rl(e, Il(e), l, s);
						break;
					case 3:
					case 4:
						var u = n.stateNode.containerInfo;
						Ll(e, Il(e), u, s);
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
	function Nu(e) {
		if (e.subtreeFlags & 1024) for (e = e.child; e !== null;) {
			var t = e;
			Nu(t), t.tag === 5 && t.flags & 1024 && (t = t.stateNode, gh = !0, t.reset(), gh = !1), e = e.sibling;
		}
	}
	function Pu(e, t) {
		if (t.subtreeFlags & 9270) for (t = t.child; t !== null;) Fu(t, e), t = t.sibling;
		else iu(t, !1);
	}
	function Fu(e, t) {
		var n = e.alternate;
		if (n === null) Xl(e, !1);
		else switch (e.tag) {
			case 3:
				if (pu = uu = !1, Wl(), Pu(t, e), !uu && !fu) {
					if (e = Ul, e !== null) for (var r = 0; r < e.length; r += 3) {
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
					})), pu = !0;
				}
				Ul = null;
				break;
			case 5:
				Pu(t, e);
				break;
			case 4:
				r = uu, uu = !1, Pu(t, e), uu && (fu = !0), uu = r;
				break;
			case 22:
				e.memoizedState === null && (n.memoizedState === null ? Pu(t, e) : Xl(e, !1));
				break;
			case 30:
				r = uu, i = Wl(), uu = !1, Pu(t, e), uu && (e.flags |= 4);
				var a = e.memoizedProps, o = e.stateNode;
				t = yi(a, o), o = yi(n.memoizedProps, o);
				var s = xi(a.default, a.update);
				s === "none" ? t = !1 : (a = n.memoizedState, n.memoizedState = null, n = e.child, Gl = 0, t = ru(e, n, t, o, s, a, !0), Gl !== (a === null ? 0 : a.length) && (e.flags |= 32)), e.flags & 4 && t ? (Nd(e, e.memoizedProps.onUpdate), Ul = i) : i !== null && (i.push.apply(i, Ul), Ul = i), uu = e.flags & 32 ? !0 : r;
				break;
			default: Pu(t, e);
		}
	}
	function Iu(e, t) {
		if (t.subtreeFlags & 8772) for (t = t.child; t !== null;) gu(e, t.alternate, t), t = t.sibling;
	}
	function Lu(e, t) {
		for (e = e.child; e !== null;) {
			var n = e, r = t;
			switch (n.tag) {
				case 0:
				case 11:
				case 14:
				case 15:
					Cl(4, n, n.return), Lu(n, r);
					break;
				case 1:
					Dl(n, n.return);
					var i = n.stateNode;
					typeof i.componentWillUnmount == "function" && Tl(n, n.return, i), Lu(n, r);
					break;
				case 27: r & 2 && gm(n.stateNode, n.type, n.memoizedProps);
				case 5:
					Dl(n, n.return), n.tag !== 5 && n.tag !== 27 || Al(n), Lu(n, r);
					break;
				case 6:
					Al(n);
					break;
				case 26:
					Dl(n, n.return), i = n.stateNode, n.memoizedState !== null || i === null || W || i.parentNode.removeChild(i), Lu(n, r);
					break;
				case 22:
					n.memoizedState === null && Lu(n, r);
					break;
				case 30:
					Dl(n, n.return), Lu(n, r);
					break;
				case 7: Dl(n, n.return);
				default: Lu(n, r);
			}
			e = e.sibling;
		}
	}
	function Ru(e, t, n) {
		for (n = t.subtreeFlags & 8772 ? n : n & -2, t = t.child; t !== null;) {
			var r = t.alternate, i = e, a = t, o = a.flags, s = !!(n & 1);
			switch (a.tag) {
				case 0:
				case 11:
				case 15:
					Ru(i, a, n), Sl(4, a);
					break;
				case 1:
					if (Ru(i, a, n), r = a, i = r.stateNode, typeof i.componentDidMount == "function") try {
						i.componentDidMount();
					} catch (e) {
						Z(r, r.return, e);
					}
					if (r = a, i = r.updateQueue, i !== null) {
						var c = r.stateNode;
						try {
							var l = i.shared.hiddenCallbacks;
							if (l !== null) for (i.shared.hiddenCallbacks = null, i = 0; i < l.length; i++) wo(l[i], c);
						} catch (e) {
							Z(r, r.return, e);
						}
					}
					s && o & 64 && wl(a), El(a, a.return);
					break;
				case 27: n & 2 && zl(a);
				case 5:
					a.tag !== 5 && a.tag !== 27 || kl(a), Ru(i, a, n), s && r === null && o & 4 && Nl(a), El(a, a.return);
					break;
				case 6:
					kl(a);
					break;
				case 26:
					c = a.stateNode, a.memoizedState !== null || c === null || au || Km(bm(c.ownerDocument), a.type, c), Ru(i, a, n), s && r === null && o & 4 && Nl(a), El(a, a.return);
					break;
				case 12:
					Ru(i, a, n);
					break;
				case 31:
					Ru(i, a, n), s && o & 4 && Tu(i, a);
					break;
				case 13:
					Ru(i, a, n), s && o & 4 && Eu(i, a);
					break;
				case 22:
					a.memoizedState === null && Ru(i, a, n), El(a, a.return);
					break;
				case 30:
					Ru(i, a, n), El(a, a.return);
					break;
				case 7: El(a, a.return);
				default: Ru(i, a, n);
			}
			t = t.sibling;
		}
	}
	function zu(e, t) {
		var n = null;
		e !== null && e.memoizedState !== null && e.memoizedState.cachePool !== null && (n = e.memoizedState.cachePool.pool), e = null, t.memoizedState !== null && t.memoizedState.cachePool !== null && (e = t.memoizedState.cachePool.pool), e !== n && (e != null && e.refCount++, n != null && Na(n));
	}
	function Bu(e, t) {
		e = null, t.alternate !== null && (e = t.alternate.memoizedState.cache), t = t.memoizedState.cache, t !== e && (t.refCount++, e != null && Na(e));
	}
	function Vu(e, t, n, r) {
		var i = (n & 335544064) === n;
		if (t.subtreeFlags & (i ? 10262 : 10256)) for (t = t.child; t !== null;) Hu(e, t, n, r), t = t.sibling;
		else i && nu(t);
	}
	function Hu(e, t, n, r) {
		var i = (n & 335544064) === n;
		i && t.alternate === null && t.return !== null && t.return.alternate !== null && tu(t);
		var a = t.flags;
		switch (t.tag) {
			case 0:
			case 11:
			case 15:
				Vu(e, t, n, r), a & 2048 && Sl(9, t);
				break;
			case 1:
				Vu(e, t, n, r);
				break;
			case 3:
				Vu(e, t, n, r), i && pu && (e = e.containerInfo, e = e.nodeType === 9 ? e.body : e.nodeName === "HTML" ? e.ownerDocument.body : e, e.style.viewTransitionName === "root" && (e.style.viewTransitionName = ""), e = e.ownerDocument.documentElement, e !== null && e.style.viewTransitionName === "none" && (e.style.viewTransitionName = "")), a & 2048 && (a = null, t.alternate !== null && (a = t.alternate.memoizedState.cache), t = t.memoizedState.cache, t !== a && (t.refCount++, a != null && Na(a)));
				break;
			case 12:
				if (a & 2048) {
					Vu(e, t, n, r), a = t.stateNode;
					try {
						var o = t.memoizedProps, s = o.id, c = o.onPostCommit;
						typeof c == "function" && c(s, t.alternate === null ? "mount" : "update", a.passiveEffectDuration, -0);
					} catch (e) {
						Z(t, t.return, e);
					}
				} else Vu(e, t, n, r);
				break;
			case 31:
			case 13:
				Vu(e, t, n, r);
				break;
			case 23: break;
			case 22:
				o = t.stateNode, s = t.alternate, t.memoizedState === null ? (i && s !== null && s.memoizedState !== null && tu(t), o._visibility & 2 ? Vu(e, t, n, r) : (o._visibility |= 2, Uu(e, t, n, r, !!(t.subtreeFlags & 10256) || !1))) : (i && s !== null && s.memoizedState === null && tu(s), o._visibility & 2 ? Vu(e, t, n, r) : Wu(e, t)), a & 2048 && zu(s, t);
				break;
			case 24:
				Vu(e, t, n, r), a & 2048 && Bu(t.alternate, t);
				break;
			case 30:
				i && (a = t.alternate, a !== null && (Jl(a.child, !0), Jl(t.child, !0))), Vu(e, t, n, r);
				break;
			default: Vu(e, t, n, r);
		}
	}
	function Uu(e, t, n, r, i) {
		for (i = i && (!!(t.subtreeFlags & 10256) || !1), t = t.child; t !== null;) {
			var a = e, o = t, s = n, c = r, l = o.flags;
			switch (o.tag) {
				case 0:
				case 11:
				case 15:
					Uu(a, o, s, c, i), Sl(8, o);
					break;
				case 23: break;
				case 22:
					var u = o.stateNode;
					o.memoizedState === null ? (u._visibility |= 2, Uu(a, o, s, c, i)) : u._visibility & 2 ? Uu(a, o, s, c, i) : Wu(a, o), i && l & 2048 && zu(o.alternate, o);
					break;
				case 24:
					Uu(a, o, s, c, i), i && l & 2048 && Bu(o.alternate, o);
					break;
				default: Uu(a, o, s, c, i);
			}
			t = t.sibling;
		}
	}
	function Wu(e, t) {
		if (t.subtreeFlags & 10256) for (t = t.child; t !== null;) {
			var n = e, r = t, i = r.flags;
			switch (r.tag) {
				case 22:
					Wu(n, r), i & 2048 && zu(r.alternate, r);
					break;
				case 24:
					Wu(n, r), i & 2048 && Bu(r.alternate, r);
					break;
				default: Wu(n, r);
			}
			t = t.sibling;
		}
	}
	var Gu = 8192;
	function Ku(e, t, n) {
		if (e.subtreeFlags & Gu) for (e = e.child; e !== null;) qu(e, t, n), e = e.sibling;
	}
	function qu(e, t, n) {
		switch (e.tag) {
			case 26:
				Ku(e, t, n), e.flags & Gu && (e.memoizedState === null ? (e = e.stateNode, (t & 335544128) === t && Zm(n, e)) : Qm(n, Au, e.memoizedState, e.memoizedProps));
				break;
			case 5:
				Ku(e, t, n), e.flags & Gu && (e = e.stateNode, (t & 335544128) === t && Zm(n, e));
				break;
			case 3:
			case 4:
				var r = Au;
				Au = bm(e.stateNode.containerInfo), Ku(e, t, n), Au = r;
				break;
			case 22:
				e.memoizedState === null && (r = e.alternate, r !== null && r.memoizedState !== null ? (r = Gu, Gu = 16777216, Ku(e, t, n), Gu = r) : Ku(e, t, n));
				break;
			case 30:
				if ((e.flags & Gu) !== 0 && (r = e.memoizedProps.name, r != null && r !== "auto")) {
					var i = e.stateNode;
					i.paired = null, Vl === null && (Vl = /* @__PURE__ */ new Map()), Vl.set(r, i);
				}
				Ku(e, t, n);
				break;
			default: Ku(e, t, n);
		}
	}
	function Ju(e) {
		var t = e.alternate;
		if (t !== null && (e = t.child, e !== null)) {
			t.child = null;
			do
				t = e.sibling, e.sibling = null, e = t;
			while (e !== null);
		}
	}
	function Yu(e) {
		var t = e.deletions;
		if (e.flags & 16) {
			if (t !== null) for (var n = 0; n < t.length; n++) {
				var r = t[n];
				lu = r, Qu(r, e);
			}
			Ju(e);
		}
		if (e.subtreeFlags & 10256) for (e = e.child; e !== null;) Xu(e), e = e.sibling;
	}
	function Xu(e) {
		switch (e.tag) {
			case 0:
			case 11:
			case 15:
				Yu(e), e.flags & 2048 && Cl(9, e, e.return);
				break;
			case 3:
			case 12:
				Yu(e);
				break;
			case 22:
				var t = e.stateNode;
				e.memoizedState !== null && t._visibility & 2 && (e.return === null || e.return.tag !== 13) ? (t._visibility &= -3, Zu(e)) : Yu(e);
				break;
			default: Yu(e);
		}
	}
	function Zu(e) {
		var t = e.deletions;
		if (e.flags & 16) {
			if (t !== null) for (var n = 0; n < t.length; n++) {
				var r = t[n];
				lu = r, Qu(r, e);
			}
			Ju(e);
		}
		for (e = e.child; e !== null;) {
			switch (t = e, t.tag) {
				case 0:
				case 11:
				case 15:
					Cl(8, t, t.return), Zu(t);
					break;
				case 22:
					n = t.stateNode, n._visibility & 2 && (n._visibility &= -3, Zu(t));
					break;
				default: Zu(t);
			}
			e = e.sibling;
		}
	}
	function Qu(e, t) {
		for (; lu !== null;) {
			var n = lu;
			switch (n.tag) {
				case 0:
				case 11:
				case 15:
					Cl(8, n, t);
					break;
				case 23:
				case 22:
					if (n.memoizedState !== null && n.memoizedState.cachePool !== null) {
						var r = n.memoizedState.cachePool.pool;
						r != null && r.refCount++;
					}
					break;
				case 24: Na(n.memoizedState.cache);
			}
			if (r = n.child, r !== null) r.return = n, lu = r;
			else for (n = e; lu !== null;) {
				r = lu;
				var i = r.sibling, a = r.return;
				if (bu(r), r === n) {
					lu = null;
					break;
				}
				if (i !== null) {
					i.return = a, lu = i;
					break;
				}
				lu = a;
			}
		}
	}
	var $u = {
		getCacheForType: function(e) {
			var t = Ta(ja), n = t.data.get(e);
			return n === void 0 && (n = e(), t.data.set(e, n)), n;
		},
		cacheSignal: function() {
			return Ta(ja).controller.signal;
		}
	}, ed = typeof WeakMap == "function" ? WeakMap : Map, G = 0, K = null, q = null, J = 0, Y = 0, td = null, nd = !1, rd = !1, id = !1, ad = 0, od = 0, sd = 0, cd = 0, ld = 0, ud = 0, dd = 0, fd = null, pd = null, md = !1, hd = 0, gd = 0, _d = 1e400, vd = null, yd = null, X = 0, bd = null, xd = null, Sd = 0, Cd = 0, wd = null, Td = null, Ed = null, Dd = null, Od = null, kd = 0, Ad = null;
	function jd() {
		return G & 2 && J !== 0 ? J & -J : k.T === null ? wt() : Pf();
	}
	function Md() {
		if (ud === 0) {
			if (!(J & 536870912) || B) {
				var e = lt;
				lt <<= 1, !(lt & 3932160) && (lt = 262144), ud = e;
			} else ud = 536870912;
		}
		return e = jo.current, e !== null && (e.flags |= 32), ud;
	}
	function Nd(e, t) {
		if (t != null) {
			var n = e.stateNode, r = n.ref;
			r === null && (r = n.ref = Pp(yi(e.memoizedProps, n))), Dd === null && (Dd = []), Dd.push(t.bind(null, r));
		}
	}
	function Pd(e, t, n) {
		(e === K && (Y === 2 || Y === 9) || e.cancelPendingCommit !== null) && (Vd(e, 0), Rd(e, J, ud, !1)), _t(e, n), G & 2 && e === K || (e === K && (!(G & 2) && (cd |= n), od === 4 && Rd(e, J, ud, !1)), Ef(e));
	}
	function Fd(e, t, n) {
		if (G & 6) throw Error(i(327));
		var r = !n && !(t & 127) && (t & e.expiredLanes) === 0 || ft(e, t), a = r ? Yd(e, t) : qd(e, t, !0), o = r;
		do {
			if (a === 0) {
				rd && !r && Rd(e, t, 0, !1);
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
							a = fd;
							var l = c.current.memoizedState.isDehydrated;
							if (l && (Vd(c, s).flags |= 256), s = qd(c, s, !1), s !== 2 && s !== 6) {
								if (id && !l) {
									c.errorRecoveryDisabledLanes |= o, cd |= o, a = 4;
									break e;
								}
								o = pd, pd = a, o !== null && (pd === null ? pd = o : pd.push.apply(pd, o));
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
							Rd(r, t, ud, !nd);
							break e;
						case 2:
							pd = null;
							break;
						case 3:
						case 5: break;
						default: throw Error(i(329));
					}
					if ((t & 62914560) === t && (a = hd + 300 - qe(), 10 < a)) {
						if (Rd(r, t, ud, !nd), dt(r, 0, !0) !== 0) break e;
						Sd = t, r.timeoutHandle = gp(Id.bind(null, r, n, pd, vd, md, t, ud, cd, dd, nd, o, "Throttled", -0, 0), a);
						break e;
					}
					Id(r, n, pd, vd, md, t, ud, cd, dd, nd, o, null, -0, 0);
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
		}, Vl = null, qu(t, a, d), h && (m = d, h = e.containerInfo, h = (h.nodeType === 9 ? h : h.ownerDocument).__reactViewTransition, h != null && (m.count++, m.waitingForViewTransition = !0, m = nh.bind(m), h.finished.then(m, m))), m = (a & 62914560) === a ? hd - qe() : (a & 4194048) === a ? gd - qe() : 0, m = eh(d, m), m !== null) ? (Sd = a, e.cancelPendingCommit = m(nf.bind(null, e, t, a, n, r, i, o, s, c, l, u, d, null, f, p)), Rd(e, a, o, !l)) : nf(e, t, a, n, r, i, o, s, c, l, u, d);
	}
	function Ld(e) {
		for (var t = e;;) {
			var n = t.tag;
			if ((n === 0 || n === 11 || n === 15) && t.flags & 16384 && (n = t.updateQueue, n !== null && (n = n.stores, n !== null))) for (var r = 0; r < n.length; r++) {
				var i = n[r], a = i.getSnapshot;
				i = i.value;
				try {
					if (!Wr(a(), i)) return !1;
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
		t = pt(e, t), t &= ~ld, t &= ~cd, e.suspendedLanes |= t, e.pingedLanes &= ~t, r && (e.warmLanes |= t), r = e.expirationTimes;
		for (var i = t; 0 < i;) {
			var a = 31 - it(i), o = 1 << a;
			r[a] = -1, i &= ~o;
		}
		n !== 0 && yt(e, n, t);
	}
	function zd() {
		return G & 6 ? !0 : (Df(0, !1), !1);
	}
	function Bd() {
		if (q !== null) {
			if (Y === 0) var e = q.return;
			else e = q, _a = ga = null, as(e), ao = null, oo = 0, e = q;
			for (; e !== null;) xl(e.alternate, e), e = e.return;
			q = null;
		}
	}
	function Vd(e, t) {
		var n = e.timeoutHandle;
		return n !== -1 && (e.timeoutHandle = -1, _p(n)), n = e.cancelPendingCommit, n !== null && (e.cancelPendingCommit = null, n()), Sd = 0, Bd(), K = e, q = n = Fi(e.current, null), J = t, Y = 0, td = null, nd = !1, rd = ft(e, t), id = !1, dd = ud = ld = cd = sd = od = 0, pd = fd = null, md = !1, ad = pt(e, t), Ei(), n;
	}
	function Hd(e, t) {
		V = null, k.H = hc, t === Ya || t === Za ? (t = ro(), Y = 3) : t === Xa ? (t = ro(), Y = 4) : Y = t === Nc ? 8 : typeof t == "object" && t && typeof t.then == "function" ? 6 : 1, td = t, q === null && (od = 1, Dc(e, Ui(t, e.current)));
	}
	function Ud() {
		var e = jo.current;
		return e === null ? !0 : (J & 4194048) === J ? Mo === null : (J & 62914560) === J || J & 536870912 ? e === Mo : !1;
	}
	function Wd() {
		var e = k.H;
		return k.H = hc, e === null ? hc : e;
	}
	function Gd() {
		var e = k.A;
		return k.A = $u, e;
	}
	function Kd() {
		od = 4, nd || (J & 4194048) !== J && jo.current !== null || (rd = !0), !(sd & 0x7ffffff) && !(cd & 0x7ffffff) || K === null || Rd(K, J, ud, !1);
	}
	function qd(e, t, n) {
		var r = G;
		G |= 2;
		var i = Wd(), a = Gd();
		(K !== e || J !== t) && (vd = null, Vd(e, t)), t = !1;
		var o = od;
		e: do
			try {
				if (Y !== 0 && q !== null) {
					var s = q, c = td;
					switch (Y) {
						case 8:
							Bd(), o = 6;
							break e;
						case 3:
						case 2:
						case 9:
						case 6:
							jo.current === null && (t = !0);
							var l = Y;
							if (Y = 0, td = null, $d(e, s, c, l), n && rd) {
								o = 0;
								break e;
							}
							break;
						default: l = Y, Y = 0, td = null, $d(e, s, c, l);
					}
				}
				Jd(), o = od;
				break;
			} catch (t) {
				Hd(e, t);
			}
		while (1);
		return t && e.shellSuspendCounter++, _a = ga = null, G = r, k.H = i, k.A = a, q === null && (K = null, J = 0, Ei()), o;
	}
	function Jd() {
		for (; q !== null;) Zd(q);
	}
	function Yd(e, t) {
		var n = G;
		G |= 2;
		var r = Wd(), a = Gd();
		K !== e || J !== t ? (vd = null, _d = qe() + 500, Vd(e, t)) : rd = ft(e, t);
		e: do
			try {
				if (Y !== 0 && q !== null) {
					t = q;
					var o = td;
					t: switch (Y) {
						case 1:
							Y = 0, td = null, $d(e, t, o, 1);
							break;
						case 2:
						case 9:
							if ($a(o)) {
								Y = 0, td = null, Qd(t);
								break;
							}
							t = function() {
								Y !== 2 && Y !== 9 || K !== e || (Y = 7), Ef(e);
							}, o.then(t, t);
							break e;
						case 3:
							Y = 7;
							break e;
						case 4:
							Y = 5;
							break e;
						case 7:
							$a(o) ? (Y = 0, td = null, Qd(t)) : (Y = 0, td = null, $d(e, t, o, 7));
							break;
						case 5:
							var s = null;
							switch (q.tag) {
								case 26: s = q.memoizedState;
								case 5:
								case 27:
									var c = q;
									if (s ? Ym(s) : c.stateNode.complete) {
										Y = 0, td = null;
										var l = c.sibling;
										if (l !== null) q = l;
										else {
											var u = c.return;
											u === null ? q = null : (q = u, ef(u));
										}
										break t;
									}
							}
							Y = 0, td = null, $d(e, t, o, 5);
							break;
						case 6:
							Y = 0, td = null, $d(e, t, o, 6);
							break;
						case 8:
							Bd(), od = 6;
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
		return _a = ga = null, k.H = r, k.A = a, G = n, q === null ? (K = null, J = 0, Ei(), od) : 0;
	}
	function Xd() {
		for (; q !== null && !Ge();) Zd(q);
	}
	function Zd(e) {
		var t = pl(e.alternate, e, ad);
		e.memoizedProps = e.pendingProps, t === null ? ef(e) : q = t;
	}
	function Qd(e) {
		var t = e, n = t.alternate;
		switch (t.tag) {
			case 15:
			case 0:
				t = qc(n, t, t.pendingProps, t.type, void 0, J);
				break;
			case 11:
				t = qc(n, t, t.pendingProps, t.type.render, t.ref, J);
				break;
			case 5:
				as(t);
				var r = t;
				r === z && (B ? (ua(r), r.tag === 5 && r.stateNode != null && (ia = r.stateNode)) : (ua(r), B = !0));
			default: xl(n, t), t = q = Ii(t, ad), t = pl(n, t, ad);
		}
		e.memoizedProps = e.pendingProps, t === null ? ef(e) : q = t;
	}
	function $d(e, t, n, r) {
		_a = ga = null, as(t), ao = null, oo = 0;
		var i = t.return;
		try {
			if (Mc(e, i, t, n, J)) {
				od = 1, Dc(e, Ui(n, e.current)), q = null;
				return;
			}
		} catch (t) {
			if (i !== null) throw q = i, t;
			od = 1, Dc(e, Ui(n, e.current)), q = null;
			return;
		}
		t.flags & 32768 ? (B || r === 1 ? e = !0 : rd || J & 536870912 ? e = !1 : (nd = e = !0, (r === 2 || r === 9 || r === 3 || r === 6) && (r = jo.current, r !== null && r.tag === 13 && (r.flags |= 16384))), tf(t, e)) : ef(t);
	}
	function ef(e) {
		var t = e;
		do {
			if (t.flags & 32768) {
				tf(t, nd);
				return;
			}
			e = t.return;
			var n = yl(t.alternate, t, ad);
			if (n !== null) {
				q = n;
				return;
			}
			if (t = t.sibling, t !== null) {
				q = t;
				return;
			}
			q = t = e;
		} while (t !== null);
		od === 0 && (od = 5);
	}
	function tf(e, t) {
		do {
			var n = bl(e.alternate, e);
			if (n !== null) {
				n.flags &= 32767, q = n;
				return;
			}
			if (n = e.return, n !== null && (n.flags |= 32768, n.subtreeFlags = 0, n.deletions = null), !t && (e = e.sibling, e !== null)) {
				q = e;
				return;
			}
			q = e = n;
		} while (e !== null);
		od = 6, q = null;
	}
	function nf(e, t, n, r, a, o, s, c, l, u, d, f) {
		e.cancelPendingCommit = null;
		do
			df();
		while (X !== 0);
		if (G & 6) throw Error(i(327));
		if (t !== null) {
			if (t === e.current) throw Error(i(177));
			e === K && (q = K = null, J = 0), xd = t, bd = e, Sd = n, wd = a, Td = r, rf(e, t, n, s, c, l, f);
		}
	}
	function rf(e, t, n, r, i, a, o) {
		var s = t.lanes | t.childLanes;
		if (Cd = s, s |= Ti, vt(e, n, s, r, i, a), Dd = null, (n & 335544064) === n ? (Od = Ia(e), r = 10262) : (Od = null, r = 10256), (t.subtreeFlags & r) !== 0 || (t.flags & r) !== 0 ? (e.callbackNode = null, e.callbackPriority = 0, yf(Ze, function() {
			return ff(), null;
		})) : (e.callbackNode = null, e.callbackPriority = 0), Bl = !1, r = !!(t.flags & 13878), t.subtreeFlags & 13878 || r) {
			r = k.T, k.T = null, i = A.p, A.p = 2, a = G, G |= 4;
			try {
				mu(e, t, n);
			} finally {
				G = a, A.p = i, k.T = r;
			}
		}
		X = 1, Bl ? Ed = Mp(o, e.containerInfo, Od, sf, cf, of, lf, ff, af, null, null) : (sf(), cf(), lf());
	}
	function af(e) {
		X !== 0 && (0, bd.onRecoverableError)(e, { componentStack: null });
	}
	function of() {
		X === 3 && (X = 0, Fu(xd, bd), X = 4);
	}
	function sf() {
		if (X === 1) {
			X = 0;
			var e = bd, t = xd, n = Sd, r = !!(t.flags & 13878);
			if (t.subtreeFlags & 13878 || r) {
				r = k.T, k.T = null;
				var i = A.p;
				A.p = 2;
				var a = G;
				G |= 4;
				try {
					du = fu = !1, ju(t, e, n), n = cp;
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
					gh = !!sp, cp = sp = null;
				} finally {
					G = a, A.p = i, k.T = r;
				}
			}
			e.current = t, X = 2;
		}
	}
	function cf() {
		if (X === 2) {
			X = 0;
			var e = bd, t = xd, n = !!(t.flags & 8772);
			if (t.subtreeFlags & 8772 || n) {
				n = k.T, k.T = null;
				var r = A.p;
				A.p = 2;
				var i = G;
				G |= 4;
				try {
					gu(e, t.alternate, t);
				} finally {
					G = i, A.p = r, k.T = n;
				}
			}
			X = 3;
		}
	}
	function lf() {
		if (X === 4 || X === 3) {
			X = 0;
			var e = Ed;
			Ed = null, Ke();
			var t = bd, n = xd, r = Sd, i = Td, a = (r & 335544064) === r ? 10262 : 10256;
			if ((n.subtreeFlags & a) !== 0 || (n.flags & a) !== 0 ? X = 5 : (X = 0, xd = bd = null, uf(t, t.pendingLanes)), a = t.pendingLanes, a === 0 && (yd = null), Ct(r), n = n.stateNode, nt && typeof nt.onCommitFiberRoot == "function") try {
				nt.onCommitFiberRoot(M, n, void 0, (n.current.flags & 128) == 128);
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
		(e.pooledCacheLanes &= t) === 0 && (t = e.pooledCache, t != null && (e.pooledCache = null, Na(t)));
	}
	function df() {
		return Ed !== null && (Ed.skipTransition(), Ed = null), sf(), cf(), lf(), ff();
	}
	function ff() {
		if (X !== 5) return !1;
		var e = bd, t = Cd;
		Cd = 0;
		var n = Ct(Sd), r = k.T, a = A.p;
		try {
			A.p = 32 > n ? 32 : n, k.T = null, n = wd, wd = null;
			var o = bd, s = Sd;
			if (X = 0, xd = bd = null, Sd = 0, G & 6) throw Error(i(331));
			var c = G;
			if (G |= 4, Xu(o.current), Hu(o, o.current, s, n), G = c, Df(0, !1), nt && typeof nt.onPostCommitFiberRoot == "function") try {
				nt.onPostCommitFiberRoot(M, o);
			} catch {}
			return !0;
		} finally {
			A.p = a, k.T = r, uf(e, t);
		}
	}
	function pf(e, t, n) {
		t = Ui(n, t), t = kc(e.stateNode, t, 2), e = vo(e, t, 2), e !== null && (_t(e, 2), Ef(e));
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
				if (typeof t.type.getDerivedStateFromError == "function" || typeof r.componentDidCatch == "function" && (yd === null || !yd.has(r))) {
					e = Ui(n, e), n = Ac(2), r = vo(t, n, 2), r !== null && (jc(n, r, t, e), _t(r, 2), Ef(r));
					break;
				}
			}
			t = t.return;
		}
	}
	function mf(e, t, n) {
		var r = e.pingCache;
		if (r === null) {
			r = e.pingCache = new ed();
			var i = /* @__PURE__ */ new Set();
			r.set(t, i);
		} else i = r.get(t), i === void 0 && (i = /* @__PURE__ */ new Set(), r.set(t, i));
		i.has(n) || (id = !0, i.add(n), e = hf.bind(null, e, t, n), t.then(e, e));
	}
	function hf(e, t, n) {
		var r = e.pingCache;
		r !== null && r.delete(t), e.pingedLanes |= e.suspendedLanes & n, e.warmLanes &= ~n, K === e && (J & n) === n && (od === 4 || od === 3 && (J & 62914560) === J && 300 > qe() - hd ? G & 2 ? ld |= n : Vd(e, 0) : ld |= n, dd === J && (dd = 0)), Ef(e);
	}
	function gf(e, t) {
		t === 0 && (t = ht()), e = R(e, t), e !== null && (_t(e, t), Ef(e));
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
		return j(e, t);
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
						} else a = J, a = dt(r, r === K ? a : 0, r.cancelPendingCommit !== null || r.timeoutHandle !== -1), !(a & 3) || ft(r, a) || (n = !0, Mf(r, a));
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
		X !== 0 && X !== 5 || Df(e, !1), Tf !== 0 && (Tf = 0);
	}
	function Af(e, t) {
		for (var n = e.suspendedLanes, r = e.pingedLanes, i = e.expirationTimes, a = e.pendingLanes & -62914561; 0 < a;) {
			var o = 31 - it(a), s = 1 << o, c = i[o];
			c === -1 ? ((s & n) === 0 || (s & r) !== 0) && (i[o] = mt(s, t)) : c <= t && (e.expiredLanes |= s), a &= ~s;
		}
		if (t = K, n = J, n = dt(e, e === t ? n : 0, e.cancelPendingCommit !== null || e.timeoutHandle !== -1), r = e.callbackNode, n === 0 || e === t && (Y === 2 || Y === 9) || e.cancelPendingCommit !== null) return r !== null && r !== null && We(r), e.callbackNode = null, e.callbackPriority = 0;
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
					n = $e;
					break;
				default: n = Ze;
			}
			return r = jf.bind(null, e), n = j(n, r), e.callbackPriority = t, e.callbackNode = n, t;
		}
		return r !== null && r !== null && We(r), e.callbackPriority = 2, e.callbackNode = null, 2;
	}
	function jf(e, t) {
		if (X !== 0 && X !== 5) return e.callbackNode = null, e.callbackPriority = 0, null;
		var n = e.callbackNode;
		if (df() && e.callbackNode !== n) return null;
		var r = J;
		return r = dt(e, e === K ? r : 0, e.cancelPendingCommit !== null || e.timeoutHandle !== -1), r === 0 ? null : (Fd(e, r, t), Af(e, qe()), e.callbackNode != null && e.callbackNode === n ? jf.bind(null, e) : null);
	}
	function Mf(e, t) {
		if (df()) return null;
		Fd(e, t, !0);
	}
	function Nf() {
		bp(function() {
			G & 6 ? j(Ye, Of) : kf();
		});
	}
	function Pf() {
		if (Tf === 0) {
			var e = za;
			e === 0 && (e = ct, ct <<= 1, !(ct & 261888) && (ct = 256)), Tf = e;
		}
		return Tf;
	}
	function Ff(e) {
		return e == null || typeof e == "symbol" || typeof e == "boolean" ? null : typeof e == "function" ? e : Sn(e);
	}
	function If(e, t, n, r, i) {
		if (t === "submit" && n && n.stateNode === i) {
			var a = Ff((i[Ot] || null).action), o = r.submitter;
			o && (t = (t = o[Ot] || null) ? Ff(t.formAction) : o.getAttribute("formAction"), t !== null && (a = t, o = null));
			var s = new Wn("action", "action", null, r, i);
			e.push({
				event: s,
				listeners: [{
					instance: null,
					listener: function() {
						if (r.defaultPrevented) {
							if (Tf !== 0) {
								var e = new FormData(i, o);
								tc(n, {
									pending: !0,
									data: e,
									method: i.method,
									action: a
								}, null, e);
							}
						} else typeof a == "function" && (s.preventDefault(), e = new FormData(i, o), tc(n, {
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
	for (var Lf = 0; Lf < gi.length; Lf++) {
		var Rf = gi[Lf];
		_i(Rf.toLowerCase(), "on" + (Rf[0].toUpperCase() + Rf.slice(1)));
	}
	_i(ci, "onAnimationEnd"), _i(li, "onAnimationIteration"), _i(ui, "onAnimationStart"), _i("dblclick", "onDoubleClick"), _i("focusin", "onFocus"), _i("focusout", "onBlur"), _i(di, "onTransitionRun"), _i(fi, "onTransitionStart"), _i(pi, "onTransitionCancel"), _i(mi, "onTransitionEnd"), Kt("onMouseEnter", ["mouseout", "mouseover"]), Kt("onMouseLeave", ["mouseout", "mouseover"]), Kt("onPointerEnter", ["pointerout", "pointerover"]), Kt("onPointerLeave", ["pointerout", "pointerover"]), Gt("onChange", "change click focusin focusout input keydown keyup selectionchange".split(" ")), Gt("onSelect", "focusout contextmenu dragend focusin keydown keyup mousedown mouseup selectionchange".split(" ")), Gt("onBeforeInput", [
		"compositionend",
		"keypress",
		"textInput",
		"paste"
	]), Gt("onCompositionEnd", "compositionend focusout keydown keypress keyup mousedown".split(" ")), Gt("onCompositionStart", "compositionstart focusout keydown keypress keyup mousedown".split(" ")), Gt("onCompositionUpdate", "compositionupdate focusout keydown keypress keyup mousedown".split(" "));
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
						Si(e);
					}
					i.currentTarget = null, a = c;
				}
				else for (o = 0; o < r.length; o++) {
					if (s = r[o], c = s.instance, l = s.currentTarget, s = s.listener, c !== a && i.isPropagationStopped()) break e;
					a = s, i.currentTarget = l;
					try {
						a(i);
					} catch (e) {
						Si(e);
					}
					i.currentTarget = null, a = c;
				}
			}
		}
	}
	function Q(e, t) {
		var n = t[At];
		n === void 0 && (n = t[At] = /* @__PURE__ */ new Set());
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
			e[Uf] = !0, Ut.forEach(function(t) {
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
		n = i.bind(null, t, n, e), i = void 0, !Nn || t !== "touchstart" && t !== "touchmove" && t !== "wheel" || (i = !0), r ? i === void 0 ? e.addEventListener(t, n, !0) : e.addEventListener(t, n, {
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
					if (s = Lt(c), s === null) return;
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
				var c = hi.get(e);
				if (c !== void 0) {
					var l = Wn, u = e;
					switch (e) {
						case "keypress": if (zn(n) === 0) break e;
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
						case ci:
						case li:
						case ui:
							l = Qn;
							break;
						case mi:
							l = ur;
							break;
						case "scroll":
						case "scrollend":
							l = Gn;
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
						if (h = g.stateNode, g = g.tag, g !== 5 && g !== 26 && g !== 27 || h === null || p === null || (g = jn(m, p), g != null && d.push(qf(m, g, h))), f) break;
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
					if (l = e === "mouseover" || e === "pointerover", c = e === "mouseout" || e === "pointerout", l && n !== wn && (u = n.relatedTarget || n.fromElement) && (Lt(u) || u[kt])) break e;
					(c || l) && (u = i.window === i ? i : (l = i.ownerDocument) ? l.defaultView || l.parentWindow : window, c ? (l = n.relatedTarget || n.toElement, c = r, l = l ? Lt(l) : null, l !== null && (f = o(l), d = l.tag, l !== f || d !== 5 && d !== 27 && d !== 6) && (l = null)) : (c = null, l = r), c !== l && (d = Yn, g = "onMouseLeave", p = "onMouseEnter", m = "mouse", (e === "pointerout" || e === "pointerover") && (d = sr, g = "onPointerLeave", p = "onPointerEnter", m = "pointer"), f = c == null ? u : zt(c), h = l == null ? u : zt(l), u = new d(g, m + "leave", c, n, i), u.target = f, u.relatedTarget = h, g = null, Lt(i) === r && (d = new d(p, m + "enter", l, n, i), d.target = h, d.relatedTarget = f, g = d), f = g, d = c && l ? ee(c, l, Yf) : null, c !== null && Xf(s, u, c, d, !1), l !== null && f !== null && Xf(s, f, l, d, !0)));
				}
				e: {
					if (c = r ? zt(r) : window, l = c.nodeName && c.nodeName.toLowerCase(), l === "select" || l === "input" && c.type === "file") var _ = Mr;
					else if (Er(c)) {
						if (Nr) _ = Hr;
						else {
							_ = Br;
							var v = zr;
						}
					} else l = c.nodeName, !l || l.toLowerCase() !== "input" || c.type !== "checkbox" && c.type !== "radio" ? r && yn(r.elementType) && (_ = Mr) : _ = Vr;
					if (_ && (_ = _(e, r))) {
						Dr(s, _, n, i);
						break e;
					}
					v && v(e, c, r);
				}
				switch (v = r ? zt(r) : window, e) {
					case "focusin":
						(Er(v) || v.contentEditable === "true") && (Qr = v, $r = r, ei = null);
						break;
					case "focusout":
						ei = $r = Qr = null;
						break;
					case "mousedown":
						ti = !0;
						break;
					case "contextmenu":
					case "mouseup":
					case "dragend":
						ti = !1, ni(s, n, i);
						break;
					case "selectionchange": if (Zr) break;
					case "keydown":
					case "keyup": ni(s, n, i);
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
				b && (_r && n.locale !== "ko" && (Sr || b !== "onCompositionStart" ? b === "onCompositionEnd" && Sr && (y = Rn()) : (Fn = i, In = "value" in Fn ? Fn.value : Fn.textContent, Sr = !0)), v = Jf(r, b), 0 < v.length && (b = new er(b, e, null, n, i), s.push({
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
			if (i = i.tag, i !== 5 && i !== 26 && i !== 27 || a === null || (i = jn(e, n), i != null && r.unshift(qf(e, i, a)), i = jn(e, t), i != null && r.push(qf(e, i, a))), e.tag === 3) return r;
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
			s !== 5 && s !== 26 && s !== 27 || l === null || (c = l, i ? (l = jn(n, a), l != null && o.unshift(qf(n, l, c))) : i || (l = jn(n, a), l != null && o.push(qf(n, l, c)))), n = n.return;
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
				$t(e, "class", r);
				break;
			case "tabIndex":
				$t(e, "tabindex", r);
				break;
			case "dir":
			case "role":
			case "viewBox":
			case "width":
			case "height":
				$t(e, n, r);
				break;
			case "style":
				vn(e, r, o);
				return;
			case "data": if (t !== "object") {
				$t(e, "data", r);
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
				Q("beforetoggle", e), Q("toggle", e), Qt(e, "popover", r);
				break;
			case "xlinkActuate":
				en(e, "http://www.w3.org/1999/xlink", "xlink:actuate", r);
				break;
			case "xlinkArcrole":
				en(e, "http://www.w3.org/1999/xlink", "xlink:arcrole", r);
				break;
			case "xlinkRole":
				en(e, "http://www.w3.org/1999/xlink", "xlink:role", r);
				break;
			case "xlinkShow":
				en(e, "http://www.w3.org/1999/xlink", "xlink:show", r);
				break;
			case "xlinkTitle":
				en(e, "http://www.w3.org/1999/xlink", "xlink:title", r);
				break;
			case "xlinkType":
				en(e, "http://www.w3.org/1999/xlink", "xlink:type", r);
				break;
			case "xmlBase":
				en(e, "http://www.w3.org/XML/1998/namespace", "xml:base", r);
				break;
			case "xmlLang":
				en(e, "http://www.w3.org/XML/1998/namespace", "xml:lang", r);
				break;
			case "xmlSpace":
				en(e, "http://www.w3.org/XML/1998/namespace", "xml:space", r);
				break;
			case "is":
				Qt(e, "is", r);
				break;
			case "innerText":
			case "textContent": return;
			default: if (!(2 < n.length) || n[0] !== "o" && n[0] !== "O" || n[1] !== "n" && n[1] !== "N") n = bn.get(n) || n, Qt(e, n, r);
			else return;
		}
		P = !0;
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
				if (!Wt.hasOwnProperty(n)) e: {
					if (n[0] === "o" && n[1] === "n" && (a = n.endsWith("Capture"), o = n.slice(2, a ? n.length - 7 : void 0), t = e[Ot] || null, t = t == null ? null : t[n], typeof t == "function" && e.removeEventListener(o, t, a), typeof r == "function")) {
						typeof t != "function" && t !== null && (n in e ? e[n] = null : e.hasAttribute(n) && e.removeAttribute(n)), e.addEventListener(o, r, a);
						break e;
					}
					P = !0, n in e ? e[n] = r : !0 === r ? e.setAttribute(n, "") : Qt(e, n, r);
				}
				return;
		}
		P = !0;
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
				un(e, o, c, l, u, s, a, !1);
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
							m !== f && (P = !0), o = m;
							break;
						case "name":
							m !== f && (P = !0), a = m;
							break;
						case "checked":
							m !== f && (P = !0), u = m;
							break;
						case "defaultChecked":
							m !== f && (P = !0), d = m;
							break;
						case "value":
							m !== f && (P = !0), s = m;
							break;
						case "defaultValue":
							m !== f && (P = !0), c = m;
							break;
						case "children":
						case "dangerouslySetInnerHTML":
							if (m != null) throw Error(i(137, t));
							break;
						default: m !== f && $(e, t, p, m, r, f);
					}
				}
				ln(e, s, c, l, u, d, o, a);
				return;
			case "select":
				for (o in m = s = c = p = null, n) if (l = n[o], n.hasOwnProperty(o) && l != null) switch (o) {
					case "value": break;
					case "multiple": m = l;
					default: r.hasOwnProperty(o) || $(e, t, o, null, r, l);
				}
				for (a in r) if (o = r[a], l = n[a], r.hasOwnProperty(a) && (o != null || l != null)) switch (a) {
					case "value":
						o !== l && (P = !0), p = o;
						break;
					case "defaultValue":
						o !== l && (P = !0), c = o;
						break;
					case "multiple": o !== l && (P = !0), s = o;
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
						a !== o && (P = !0), p = a;
						break;
					case "defaultValue":
						a !== o && (P = !0), m = a;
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
				for (l in r) p = r[l], m = n[l], r.hasOwnProperty(l) && p !== m && (p != null || m != null) && (l === "selected" ? (p !== m && (P = !0), e.selected = p && typeof p != "function" && typeof p != "symbol") : $(e, t, l, p, r, m));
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
		return n = lp(n).createElement(e), n[Dt] = r, n[Ot] = t, np(n, e, t), Vt(n), n;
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
						a[Pt] || s === "SCRIPT" || s === "STYLE" || s === "LINK" && a.rel.toLowerCase() === "stylesheet" || n.removeChild(a), a = o;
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
		var a = Lt(i);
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
					nm(n), It(n);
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
			} else if (!e[Pt]) switch (t) {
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
		n.dangerouslySetInnerHTML != null && (e.textContent = ""), e.onclick === Cn && (e.onclick = null), It(e);
	}
	function _m(e) {
		for (var t = e.attributes; t.length;) e.removeAttributeNode(t[0]);
		It(e);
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
		var t = Rt(e);
		t !== null && t.tag === 5 && t.type === "form" ? rc(t) : xm.r(e);
	}
	var wm = typeof document > "u" ? null : document;
	function Tm(e, t, n) {
		var r = wm;
		if (r && typeof t == "string" && t) {
			var i = cn(t);
			i = "link[rel=\"" + e + "\"][href=\"" + i + "\"]", typeof n == "string" && (i += "[crossorigin=\"" + n + "\"]"), ym.has(i) || (ym.add(i), e = {
				rel: e,
				crossOrigin: n,
				href: t
			}, r.querySelector(i) === null && (t = r.createElement("link"), np(t, "link", e), Vt(t), r.head.appendChild(t)));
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
			var i = "link[rel=\"preload\"][as=\"" + cn(t) + "\"]";
			t === "image" && n && n.imageSrcSet ? (i += "[imagesrcset=\"" + cn(n.imageSrcSet) + "\"]", typeof n.imageSizes == "string" && (i += "[imagesizes=\"" + cn(n.imageSizes) + "\"]")) : i += "[href=\"" + cn(e) + "\"]";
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
				np(o, "link", e), t === "style" && (o[Ft] = !0, o.onload = o.onerror = function() {
					Ht(o);
				}), Vt(o), r.head.appendChild(o);
			}
		}
	}
	function km(e, t) {
		xm.m(e, t);
		var n = wm;
		if (n && e) {
			var r = t && typeof t.as == "string" ? t.as : "script", i = "link[rel=\"modulepreload\"][as=\"" + cn(r) + "\"][href=\"" + cn(e) + "\"]", a = i;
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
				r = n.createElement("link"), np(r, "link", e), Vt(r), n.head.appendChild(r);
			}
		}
	}
	function Am(e, t, n) {
		xm.S(e, t, n);
		var r = wm;
		if (r && e) {
			var i = Bt(r).hoistableStyles, a = Pm(e);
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
					Vt(c), np(c, "link", e), c._p = new Promise(function(e, t) {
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
			var r = Bt(n).hoistableScripts, i = Rm(e), a = r.get(i);
			a || (a = n.querySelector(zm(i)), a || (e = E({
				src: e,
				async: !0
			}, t), (t = vm.get(i)) && Um(e, t), a = n.createElement("script"), Vt(a), np(a, "link", e), n.head.appendChild(a)), a = {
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
			var r = Bt(n).hoistableScripts, i = Rm(e), a = r.get(i);
			a || (a = n.querySelector(zm(i)), a || (e = E({
				src: e,
				async: !0,
				type: "module"
			}, t), (t = vm.get(i)) && Um(e, t), a = n.createElement("script"), Vt(a), np(a, "link", e), n.head.appendChild(a)), a = {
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
			case "style": return typeof n.precedence == "string" && typeof n.href == "string" ? (n = Pm(n.href), t = Bt(a).hoistableStyles, r = t.get(n), r || (r = {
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
					var o = Bt(a).hoistableStyles, s = o.get(e);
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
			case "script": return t = n.async, n = n.src, typeof n == "string" && t && typeof t != "function" && typeof t != "symbol" ? (n = Rm(n), t = Bt(a).hoistableScripts, r = t.get(n), r || (r = {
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
		return "href=\"" + cn(e) + "\"";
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
			if (!0 !== t[Ft]) {
				r.loading = 1;
				return;
			}
		} else t = e.createElement("link"), t[Ft] = !0, t.onload = t.onerror = Ht.bind(null, t), np(t, "link", n), Vt(t), e.head.appendChild(t);
		r.preload = t, t.addEventListener("load", function() {
			return r.loading |= 1;
		}), t.addEventListener("error", function() {
			return r.loading |= 2;
		});
	}
	function Rm(e) {
		return "[src=\"" + cn(e) + "\"]";
	}
	function zm(e) {
		return "script[async]" + e;
	}
	function Bm(e, t, n) {
		if (t.count++, t.instance === null) switch (t.type) {
			case "style":
				var r = e.querySelector("style[data-href~=\"" + cn(n.href) + "\"]");
				if (r) return t.instance = r, Vt(r), r;
				var a = E({}, n, {
					"data-href": n.href,
					"data-precedence": n.precedence,
					href: null,
					precedence: null
				});
				return r = (e.ownerDocument || e).createElement("style"), Vt(r), np(r, "style", a), Vm(r, n.precedence, e), t.instance = r;
			case "stylesheet":
				a = Pm(n.href);
				var o = e.querySelector(Fm(a));
				if (o) return t.state.loading |= 4, t.instance = o, Vt(o), o;
				r = Im(n), (a = vm.get(a)) && Hm(r, a), o = (e.ownerDocument || e).createElement("link"), Vt(o);
				var s = o;
				return s._p = new Promise(function(e, t) {
					s.onload = e, s.onerror = t;
				}), np(o, "link", r), t.state.loading |= 4, Vm(o, n.precedence, e), t.instance = o;
			case "script": return o = Rm(n.src), (a = e.querySelector(zm(o))) ? (t.instance = a, Vt(a), a) : (r = n, (a = vm.get(o)) && (r = E({}, n), Um(r, a)), e = e.ownerDocument || e, a = e.createElement("script"), Vt(a), np(a, "link", r), e.head.appendChild(a), t.instance = a);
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
			if (!(a[Pt] || a[Dt] || e === "link" && a.getAttribute("rel") === "stylesheet") && a.namespaceURI !== "http://www.w3.org/2000/svg") {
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
					t = a._p, typeof t == "object" && t && typeof t.then == "function" && (e.count++, e = nh.bind(e), t.then(e, e)), n.state.loading |= 4, n.instance = a, Vt(a);
					return;
				}
				a = t.ownerDocument || t, r = Im(r), (i = vm.get(i)) && Hm(r, i), a = a.createElement("link"), Vt(a);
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
		return e = new ch(e, t, n, o, c, l, u, d, s), t = 1, !0 === a && (t |= 24), a = Ni(3, null, null, t), e.current = a, a.stateNode = e, t = Ma(), t.refCount++, e.pooledCache = t, t.refCount++, a.memoizedState = {
			element: r,
			isDehydrated: n,
			cache: t
		}, ho(a), e;
	}
	function uh(e) {
		return e ? e = ji : ji;
	}
	function dh(e, t, n, r, i, a) {
		i = uh(i), r.context === null ? r.context = i : r.pendingContext = i, r = _o(t), r.payload = { element: n }, a = a === void 0 ? null : a, a !== null && (r.callback = a), n = vo(e, r, t), n !== null && (Pd(n, e, t), yo(n, e, t));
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
			var t = R(e, 67108864);
			t !== null && Pd(t, e, 67108864), ph(e, 67108864);
		}
	}
	function hh(e) {
		if (e.tag === 13 || e.tag === 31) {
			var t = jd();
			t = St(t);
			var n = R(e, t);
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
					var a = Rt(i);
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
									Ef(a), !(G & 6) && (_d = qe() + 500, Df(0, !1));
								}
							}
							break;
						case 31:
						case 13: s = R(a, 2), s !== null && Pd(s, a, 2), zd(), ph(a, 2);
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
		if (xh = null, e = Lt(e), e !== null) {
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
				case $e: return 268435456;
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
		}, t !== null && (t = Rt(t), t !== null && mh(t)), e) : (e.eventSystemFlags |= r, t = e.targetContainers, i !== null && t.indexOf(i) === -1 && t.push(i), e);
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
		var t = Lt(e.target);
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
				wn = r, n.target.dispatchEvent(r), wn = null;
			} else return t = Rt(n), t !== null && mh(t), e.blockedOn = n, !1;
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
				var a = Rt(n);
				a !== null && (e.splice(t, 3), t -= 3, tc(a, {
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
			M = Jh.inject(qh), nt = Jh;
		} catch {}
	}
	e.createRoot = function(e, t) {
		if (!a(e)) throw Error(i(299));
		var n = !1, r = "", o = wc, s = Tc, c = Ec;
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
// src/pannelli/testo.js
function S(e) {
	if (typeof e != "string" || !e) return e;
	let t = typeof window < "u" ? window.Lingua : null;
	return !t || typeof t.traduci != "function" || typeof t.lingua == "function" && t.lingua() !== "en" ? e : t.traduci(e);
}
// node_modules/react/cjs/react-jsx-runtime.production.js
var C = /* @__PURE__ */ s(((e) => {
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
})), w = /* @__PURE__ */ s(((e, t) => {
	t.exports = C();
})), T = w(), ee = {
	ok: "text-ok",
	ko: "text-rosso",
	degradato: "text-[var(--attenzione-testo)]",
	vecchio: "text-[var(--attenzione-testo)]"
};
function E({ caricamento: e, voci: t }) {
	return e ? /* @__PURE__ */ (0, T.jsx)("p", {
		className: "menu-nota-notifiche",
		children: S("Controllo in corso…")
	}) : /* @__PURE__ */ (0, T.jsxs)("div", { children: [/* @__PURE__ */ (0, T.jsx)("ul", {
		className: "stato-servizio m-0 list-none p-0",
		children: (Array.isArray(t) ? t : []).map((e) => /* @__PURE__ */ (0, T.jsxs)("li", {
			className: "flex items-center gap-2 border-b border-solid border-border py-3 text-[13px] text-foreground last:border-b-0",
			children: [/* @__PURE__ */ (0, T.jsxs)("span", {
				className: "spazio flex-1",
				children: [S(e.nome), e.dettagli && e.dettagli.length > 0 ? /* @__PURE__ */ (0, T.jsx)("small", {
					className: "mt-0.5 block text-[11px] leading-snug text-muted-foreground",
					children: S(e.dettagli.join(" · "))
				}) : null]
			}), /* @__PURE__ */ (0, T.jsx)("span", {
				className: `esito ${e.classe} shrink-0 text-[13px] ${ee[e.classe] || "text-muted-foreground"}`,
				children: e.simbolo + S(e.etichetta)
			})]
		}, e.id))
	}), /* @__PURE__ */ (0, T.jsx)("p", {
		className: "menu-nota-notifiche",
		children: S("Se un servizio è offline restano orari programmati, percorsi e dati già salvati. Riprova più tardi: l'app non inventa dati per riempire il vuoto.")
	})] });
}
// node_modules/clsx/dist/clsx.mjs
function te(e) {
	var t, n, r = "";
	if (typeof e == "string" || typeof e == "number") r += e;
	else if (typeof e == "object") {
		if (Array.isArray(e)) {
			var i = e.length;
			for (t = 0; t < i; t++) e[t] && (n = te(e[t])) && (r && (r += " "), r += n);
		} else for (n in e) e[n] && (r && (r += " "), r += n);
	}
	return r;
}
function ne() {
	for (var e, t, n = 0, r = "", i = arguments.length; n < i; n++) (e = arguments[n]) && (t = te(e)) && (r && (r += " "), r += t);
	return r;
}
// node_modules/tailwind-merge/dist/bundle-mjs.mjs
var re = (e, t) => {
	let n = Array(e.length + t.length);
	for (let t = 0; t < e.length; t++) n[t] = e[t];
	for (let r = 0; r < t.length; r++) n[e.length + r] = t[r];
	return n;
}, ie = (e, t) => ({
	classGroupId: e,
	validator: t
}), ae = (e = /* @__PURE__ */ new Map(), t = null, n) => ({
	nextPart: e,
	validators: t,
	classGroupId: n
}), oe = "-", se = [], ce = "arbitrary..", D = (e) => {
	let t = de(e), { conflictingClassGroups: n, conflictingClassGroupModifiers: r } = e;
	return {
		getClassGroupId: (e) => {
			if (e.startsWith("[") && e.endsWith("]")) return ue(e);
			let n = e.split(oe);
			return le(n, +(n[0] === "" && n.length > 1), t);
		},
		getConflictingClassGroupIds: (e, t) => {
			if (t) {
				let t = r[e], i = n[e];
				return t ? i ? re(i, t) : t : i || se;
			}
			return n[e] || se;
		}
	};
}, le = (e, t, n) => {
	if (e.length - t === 0) return n.classGroupId;
	let r = e[t], i = n.nextPart.get(r);
	if (i) {
		let n = le(e, t + 1, i);
		if (n) return n;
	}
	let a = n.validators;
	if (a === null) return;
	let o = t === 0 ? e.join(oe) : e.slice(t).join(oe), s = a.length;
	for (let e = 0; e < s; e++) {
		let t = a[e];
		if (t.validator(o)) return t.classGroupId;
	}
}, ue = (e) => e.slice(1, -1).indexOf(":") === -1 ? void 0 : (() => {
	let t = e.slice(1, -1), n = t.indexOf(":"), r = t.slice(0, n);
	return r ? ce + r : void 0;
})(), de = (e) => {
	let { theme: t, classGroups: n } = e;
	return fe(n, t);
}, fe = (e, t) => {
	let n = ae();
	for (let r in e) O(e[r], n, r, t);
	return n;
}, O = (e, t, n, r) => {
	let i = e.length;
	for (let a = 0; a < i; a++) pe(e[a], t, n, r);
}, pe = (e, t, n, r) => {
	typeof e == "string" ? me(e, t, n) : typeof e == "function" ? he(e, t, n, r) : ge(e, t, n, r);
}, me = (e, t, n) => {
	let r = e === "" ? t : _e(t, e);
	r.classGroupId = n;
}, he = (e, t, n, r) => {
	ve(e) ? O(e(r), t, n, r) : (t.validators === null && (t.validators = []), t.validators.push(ie(n, e)));
}, ge = (e, t, n, r) => {
	let i = Object.entries(e), a = i.length;
	for (let e = 0; e < a; e++) {
		let [a, o] = i[e];
		O(o, _e(t, a), n, r);
	}
}, _e = (e, t) => {
	let n = e, r = t.split(oe), i = r.length;
	for (let e = 0; e < i; e++) {
		let t = r[e], i = n.nextPart.get(t);
		i || (i = ae(), n.nextPart.set(t, i)), n = i;
	}
	return n;
}, ve = (e) => "isThemeGetter" in e && e.isThemeGetter === !0, ye = (e) => {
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
}, be = "!", xe = ":", k = [], A = (e, t, n, r, i) => ({
	modifiers: e,
	hasImportantModifier: t,
	baseClassName: n,
	maybePostfixModifierPosition: r,
	isExternal: i
}), Se = (e) => {
	let { prefix: t, experimentalParseClassName: n } = e, r = (e) => {
		let t = [], n = 0, r = 0, i = 0, a, o = e.length;
		for (let s = 0; s < o; s++) {
			let c = e[s];
			if (n === 0 && r === 0) {
				if (c === xe) {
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
		s.endsWith(be) ? (c = s.slice(0, -1), l = !0) : s.startsWith(be) && (c = s.slice(1), l = !0);
		let u = l && s.startsWith(be) ? 1 : 0, d = a && a > i ? a - i - u : void 0;
		return A(t, l, c, d);
	};
	if (t) {
		let e = t + xe, n = r;
		r = (t) => t.startsWith(e) ? n(t.slice(e.length)) : A(k, !1, t, void 0, !0);
	}
	if (n) {
		let e = r;
		r = (t) => n({
			className: t,
			parseClassName: e
		});
	}
	return r;
}, Ce = (e) => {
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
}, we = (e) => ({
	cache: ye(e.cacheSize),
	parseClassName: Se(e),
	sortModifiers: Ce(e),
	postfixLookupClassGroupIds: Te(e),
	...D(e)
}), Te = (e) => {
	let t = Object.create(null), n = e.postfixLookupClassGroups;
	if (n) for (let e = 0; e < n.length; e++) t[n[e]] = !0;
	return t;
}, Ee = /\s+/, De = (e, t) => {
	let { parseClassName: n, getClassGroupId: r, getConflictingClassGroupIds: i, sortModifiers: a, postfixLookupClassGroupIds: o } = t, s = [], c = e.trim().split(Ee), l = "";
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
		let _ = d.length === 0 ? "" : d.length === 1 ? d[0] : a(d).join(":"), v = f ? _ + be : _, y = v + g;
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
}, Oe = (...e) => {
	let t = 0, n, r, i = "";
	for (; t < e.length;) (n = e[t++]) && (r = ke(n)) && (i && (i += " "), i += r);
	return i;
}, ke = (e) => {
	if (typeof e == "string") return e;
	let t, n = "";
	for (let r = 0; r < e.length; r++) e[r] && (t = ke(e[r])) && (n && (n += " "), n += t);
	return n;
}, Ae = (e, ...t) => {
	let n, r, i, a, o = (o) => (n = we(t.reduce((e, t) => t(e), e())), r = n.cache.get, i = n.cache.set, a = s, s(o)), s = (e) => {
		let t = r(e);
		if (t) return t;
		let a = De(e, n);
		return i(e, a), a;
	};
	return a = o, (...e) => a(Oe(...e));
}, je = [], Me = (e) => {
	let t = (t) => t[e] || je;
	return t.isThemeGetter = !0, t.themeKey = e, t;
}, Ne = /^\[(?:(\w[\w-]*):)?(.+)\]$/i, Pe = /^\((?:(\w[\w-]*):)?(.+)\)$/i, Fe = /^\d+(?:\.\d+)?\/\d+(?:\.\d+)?$/, Ie = /^(\d+(\.\d+)?)?(xs|sm|md|lg|xl)$/, Le = /\d+(%|px|r?em|[sdl]?v([hwib]|min|max)|pt|pc|in|cm|mm|Q|cap|ch|ex|r?lh|cq(w|h|i|b|min|max))|\b(calc|min|max|clamp)\(.+\)|^--spacing\(.+\)|^0$/, Re = /^[+-]?(?:\d*\.)?\d+(?:[eE][+-]?\d+)?(?:r?ic|r(?:cap|ch|ex))$/, ze = /^(rgba?|hsla?|hwb|(ok)?(lab|lch)|color-mix|color|light-dark|contrast-color|device-cmyk|--alpha)\(.+\)$/i, Be = /^(?:_*[+-]?(?:\d|\.\d)|[\w-]+\(|_*(?:inherit|initial|revert(?:-layer)?|unset)_*$)/i, Ve = /^(inset_)?-?((\d+)?\.?(\d+)[a-z]+|0)_-?((\d+)?\.?(\d+)[a-z]+|0)/, He = /^(url|image|image-set|cross-fade|element|(repeating-)?(linear|radial|conic)-gradient)\(.+\)$/, Ue = (e) => Fe.test(e), j = (e) => !!e && !Number.isNaN(Number(e)), We = (e) => !!e && Number.isInteger(Number(e)), Ge = (e) => e.endsWith("%") && j(e.slice(0, -1)), Ke = (e) => Ie.test(e), qe = () => !0, Je = (e) => (Le.test(e) || Re.test(e)) && !ze.test(e), Ye = (e) => Be.test(e) && !ze.test(e), Xe = () => !1, Ze = (e) => Ve.test(e), Qe = (e) => He.test(e), $e = (e) => !M(e) && !N(e), et = (e) => e.startsWith("@container") && (e[10] === "/" && e[11] !== void 0 || e[11] === "s" && e[16] !== void 0 && e.startsWith("-size/", 10) || e[11] === "n" && e[18] !== void 0 && e.startsWith("-normal/", 10)), tt = (e) => vt(e, St, Xe), M = (e) => Ne.test(e), nt = (e) => vt(e, Ct, Je), rt = (e) => vt(e, wt, Ye), it = (e) => vt(e, Tt, j), at = (e) => vt(e, Dt, qe), ot = (e) => vt(e, Et, Xe), st = (e) => vt(e, bt, Xe), ct = (e) => vt(e, xt, Qe), lt = (e) => vt(e, Ot, Ze), N = (e) => Pe.test(e), ut = (e) => yt(e, Ct), dt = (e) => yt(e, wt, !0), ft = (e) => yt(e, Et), pt = (e) => yt(e, bt), mt = (e) => yt(e, St), ht = (e) => yt(e, xt), gt = (e) => yt(e, Ot, !0), _t = (e) => yt(e, Dt, !0), vt = (e, t, n) => {
	let r = Ne.exec(e);
	return r ? r[1] ? t(r[1]) : n(r[2]) : !1;
}, yt = (e, t, n = !1) => {
	let r = Pe.exec(e);
	return r ? r[1] ? t(r[1]) : n : !1;
}, bt = (e) => e === "position" || e === "percentage", xt = (e) => e === "image" || e === "url", St = (e) => e === "length" || e === "size" || e === "bg-size", Ct = (e) => e === "length", wt = (e) => e !== "color", Tt = (e) => e === "number", Et = (e) => e === "family-name", Dt = (e) => e === "number" || e === "weight", Ot = (e) => e === "shadow", kt = /*#__PURE__*/ Ae(() => {
	let e = Me("color"), t = Me("font"), n = Me("text"), r = Me("font-weight"), i = Me("tracking"), a = Me("leading"), o = Me("breakpoint"), s = Me("container"), c = Me("spacing"), l = Me("radius"), u = Me("shadow"), d = Me("inset-shadow"), f = Me("text-shadow"), p = Me("drop-shadow"), m = Me("blur"), h = Me("perspective"), g = Me("aspect"), _ = Me("ease"), v = Me("animate"), y = () => [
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
		Ue,
		"full",
		"auto",
		...w()
	], ee = () => [
		We,
		"none",
		"subgrid",
		N,
		M
	], E = () => [
		"auto",
		{ span: [
			"full",
			We,
			N,
			M
		] },
		We,
		N,
		M
	], te = () => [
		We,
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
		Ue,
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
		Ue,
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
		Ue,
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
		pt,
		st,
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
		mt,
		tt,
		{ size: [N, M] }
	], fe = () => [
		Ge,
		ut,
		nt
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
		ut,
		nt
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
		Ge,
		dt,
		rt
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
		Ue,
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
			blur: [Ke],
			breakpoint: [Ke],
			color: [qe],
			container: [Ke],
			"drop-shadow": [Ke],
			ease: [
				"in",
				"out",
				"in-out"
			],
			font: [$e],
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
			"inset-shadow": [Ke],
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
			radius: [Ke],
			shadow: [Ke],
			spacing: ["px", j],
			text: [Ke],
			"text-shadow": [Ke],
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
				Ue,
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
			"container-named": [et],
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
				We,
				"auto",
				N,
				M
			] }],
			basis: [{ basis: [
				Ue,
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
				Ue,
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
				We,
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
				ut,
				nt
			] }],
			"font-smoothing": ["antialiased", "subpixel-antialiased"],
			"font-style": ["italic", "not-italic"],
			"font-weight": [{ font: [
				r,
				_t,
				at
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
				Ge,
				N,
				M
			] }],
			"font-family": [{ font: [
				ft,
				ot,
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
				ut,
				pt,
				nt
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
				We,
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
						We,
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
						We,
						N,
						M
					]
				},
				ht,
				ct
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
				ut,
				nt
			] }],
			"outline-color": [{ outline: D() }],
			shadow: [{ shadow: [
				"",
				"inner",
				"none",
				u,
				gt,
				lt
			] }],
			"shadow-color": [{ shadow: D() }],
			"inset-shadow": [{ "inset-shadow": [
				"none",
				d,
				gt,
				lt
			] }],
			"inset-shadow-color": [{ "inset-shadow": D() }],
			"ring-w": [{ ring: pe() }],
			"ring-w-inset": ["ring-inset"],
			"ring-color": [{ ring: D() }],
			"ring-offset-w": [{ "ring-offset": [j, nt] }],
			"ring-offset-color": [{ "ring-offset": D() }],
			"inset-ring-w": [{ "inset-ring": pe() }],
			"inset-ring-color": [{ "inset-ring": D() }],
			"text-shadow": [{ "text-shadow": [
				"none",
				f,
				gt,
				lt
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
				gt,
				lt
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
				We,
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
				ut,
				nt,
				it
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
function At(...e) {
	return kt(ne(e));
}
// src/components/ui/input.jsx
var jt = y.forwardRef(({ className: e, type: t, ...n }, r) => /* @__PURE__ */ (0, T.jsx)("input", {
	ref: r,
	type: t,
	className: At("flex h-10 w-full min-w-0 rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground shadow-xs transition-colors placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50 file:border-0 file:bg-transparent file:text-sm file:font-medium", e),
	...n
}));
jt.displayName = "Input";
// node_modules/framer-motion/dist/es/context/LayoutGroupContext.mjs
var Mt, Nt, Pt = o((() => {
	Mt = /* @__PURE__ */ u(f(), 1), Nt = /* @__PURE__ */ (0, Mt.createContext)({});
}));
// node_modules/framer-motion/dist/es/utils/use-constant.mjs
function Ft(e) {
	let t = (0, b.useRef)(null);
	return t.current === null && (t.current = e()), t.current;
}
// node_modules/framer-motion/dist/es/utils/use-isomorphic-effect.mjs
var It = typeof window < "u" ? b.useLayoutEffect : b.useEffect, Lt, Rt, zt = o((() => {
	Lt = /* @__PURE__ */ u(f(), 1), Rt = /* @__PURE__ */ (0, Lt.createContext)(null);
}));
// node_modules/motion-utils/dist/es/array.mjs
function Bt(e, t) {
	e.indexOf(t) === -1 && e.push(t);
}
function Vt(e, t) {
	let n = e.indexOf(t);
	n > -1 && e.splice(n, 1);
}
var Ht, Ut = o((() => {
	Ht = (e, t, n) => n > t ? t : n < e ? e : n;
}));
// node_modules/motion-utils/dist/es/format-error-message.mjs
function Wt(e, t) {
	return t ? `${e}. For more information and steps for solving, visit https://motion.dev/troubleshooting/${t}` : e;
}
var Gt, Kt = o((() => {
	Gt = {};
})), qt, Jt = o((() => {
	qt = (e) => /^-?(?:\d+(?:\.\d+)?|\.\d+)(?:e[-+]?\d+)?$/iu.test(e);
})), Yt, Xt = o((() => {
	Yt = (e) => typeof e == "object" && !!e;
})), P, Zt = o((() => {
	P = (e) => /^0[^.\s]+$/u.test(e);
}));
// node_modules/motion-utils/dist/es/memo.mjs
/*#__NO_SIDE_EFFECTS__*/
function Qt(e) {
	let t;
	return () => (t === void 0 && (t = e()), t);
}
var $t, en = o((() => {
	$t = /* @__NO_SIDE_EFFECTS__ */ (e) => e;
})), tn, nn = o((() => {
	tn = (...e) => e.reduce((e, t) => (n) => t(e(n)));
})), rn, an = o((() => {
	rn = /* @__NO_SIDE_EFFECTS__ */ (e, t, n) => {
		let r = t - e;
		return r ? (n - e) / r : 1;
	};
})), on, sn = o((() => {
	on = class {
		constructor() {
			this.subscriptions = [];
		}
		add(e) {
			return Bt(this.subscriptions, e), () => this.remove(e);
		}
		remove(e) {
			Vt(this.subscriptions, e);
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
})), cn, ln, un = o((() => {
	cn = /* @__NO_SIDE_EFFECTS__ */ (e) => e * 1e3, ln = /* @__NO_SIDE_EFFECTS__ */ (e) => e / 1e3;
})), dn, fn = o((() => {
	dn = /* @__NO_SIDE_EFFECTS__ */ (e, t) => t ? 1e3 / t * e : 0;
}));
// node_modules/motion-utils/dist/es/warn-once.mjs
function pn(e, t, n) {
	e || mn.has(t) || (console.warn(Wt(t, n)), mn.add(t));
}
var mn, hn = o((() => {
	mn = /* @__PURE__ */ new Set();
}));
// node_modules/motion-utils/dist/es/easing/cubic-bezier.mjs
/*#__NO_SIDE_EFFECTS__*/
function gn(e, t, n, r) {
	return e === t && n === r ? $t : (i) => {
		let a = 0, o = 1, s = i;
		for (let t = 0;; t++) {
			s >= a && s <= o || (s = (a + o) / 2);
			let r = _n(s, e, n) - i;
			if (r * r < 1e-28 || t === 40) break;
			r > 0 ? o = s : a = s, s -= r * 1e-7 / (_n(s + 1e-7, e, n) - i - r);
		}
		return _n(s, t, r);
	};
}
var _n, vn = o((() => {
	en(), _n = (e, t, n) => e * (3 * (1 - e) * ((1 - e) * t + e * n) + e * e);
})), yn, bn = o((() => {
	yn = /* @__NO_SIDE_EFFECTS__ */ (e) => (t) => t <= .5 ? e(2 * t) / 2 : (2 - e(2 * (1 - t))) / 2;
})), xn, Sn = o((() => {
	xn = /* @__NO_SIDE_EFFECTS__ */ (e) => (t) => 1 - e(1 - t);
})), Cn, wn, Tn, En = o((() => {
	vn(), bn(), Sn(), Cn = /*@__PURE__*/ gn(.33, 1.53, .69, .99), wn = /*@__PURE__*/ xn(Cn), Tn = /*@__PURE__*/ yn(wn);
})), Dn, On = o((() => {
	En(), Dn = (e) => e >= 1 ? 1 : (e *= 2) < 1 ? .5 * wn(e) : .5 * (2 - 2 ** (-10 * (e - 1)));
})), kn, An, jn, Mn = o((() => {
	bn(), Sn(), kn = (e) => 1 - Math.sin(Math.acos(e)), An = /* @__PURE__ */ xn(kn), jn = /* @__PURE__ */ yn(kn);
})), Nn, Pn, Fn, In = o((() => {
	vn(), Nn = /*@__PURE__*/ gn(.42, 0, 1, 1), Pn = /*@__PURE__*/ gn(0, 0, .58, 1), Fn = /*@__PURE__*/ gn(.42, 0, .58, 1);
})), Ln, Rn = o((() => {
	Ln = /* @__NO_SIDE_EFFECTS__ */ (e) => Array.isArray(e) && typeof e[0] != "number";
})), zn, Bn = o((() => {
	zn = /* @__NO_SIDE_EFFECTS__ */ (e) => Array.isArray(e) && typeof e[0] == "number";
})), Vn, Hn, Un, Wn = o((() => {
	en(), On(), En(), Mn(), vn(), In(), Bn(), Vn = {
		linear: $t,
		easeIn: Nn,
		easeInOut: Fn,
		easeOut: Pn,
		circIn: kn,
		circInOut: jn,
		circOut: An,
		backIn: wn,
		backInOut: Tn,
		backOut: Cn,
		anticipate: Dn
	}, Hn = (e) => typeof e == "string", Un = (e) => {
		if (zn(e)) {
			let [t, n, r, i] = e;
			return /* @__PURE__ */ gn(t, n, r, i);
		}
		return Hn(e) ? Vn[e] : e;
	};
})), F = o((() => {
	Ut(), Kt(), Jt(), Xt(), Zt(), en(), nn(), an(), sn(), un(), fn(), hn(), On(), En(), Mn(), vn(), In(), bn(), Sn(), Rn(), Bn(), Wn();
})), Gn, Kn = o((() => {
	Gn = {
		delta: 0,
		timestamp: 0,
		isProcessing: !1
	};
}));
// node_modules/motion-dom/dist/es/frameloop/sync-time.mjs
function qn() {
	Jn = void 0;
}
var Jn, I, Yn = o((() => {
	F(), Kn(), I = {
		now: () => (Jn === void 0 && I.set(Gn.isProcessing || Gt.useManualTiming ? Gn.timestamp : performance.now()), Jn),
		set: (e) => {
			Jn = e, queueMicrotask(qn);
		}
	};
})), Xn, Zn = o((() => {
	Xn = (e) => e.startsWith("--");
}));
// node_modules/motion-dom/dist/es/effects/style/output.mjs
function Qn(e, t, n) {
	Xn(t) ? e.style.setProperty(t, n) : e.style[t] = n;
}
var $n, er, tr = o((() => {
	Zn(), $n = (e, t, n) => e.animate(t, n), er = (e, t, n) => new Animation(new KeyframeEffect(e, t, n));
})), nr = o((() => {}));
// node_modules/motion-dom/dist/es/animation/keyframes/get-final.mjs
function rr(e, { repeat: t, repeatType: n = "loop" }, r, i = 1) {
	let a, o, s = 0;
	for (let t = 0; t < e.length; t++) {
		let n = e[t];
		n !== null && (s++ || (a = n), o = n);
	}
	let c = i < 0 || t && n !== "loop" && t % 2 == 1 ? 0 : s - 1;
	return !c || r === void 0 ? c ? o : a : r;
}
var ir, ar = o((() => {
	ir = (e, t, n = 10) => {
		let r = "", i = Math.max(Math.round(t / n), 2);
		for (let t = 0; t < i; t++) r += Math.round(e(t / (i - 1)) * 1e4) / 1e4 + ", ";
		return `linear(${r.substring(0, r.length - 2)})`;
	};
}));
// node_modules/motion-dom/dist/es/animation/generators/utils/calc-duration.mjs
function or(e, t = 50, n = sr, r) {
	let i = 0, a = e.next(i);
	for (r?.push(a.value); !a.done && i < n;) i += t, a = e.next(i), r?.push(a.value);
	return i >= n ? 1e400 : i;
}
var sr, cr = o((() => {
	sr = 2e4;
}));
// node_modules/motion-dom/dist/es/animation/generators/utils/create-generator-easing.mjs
function lr(e, t = 100, n) {
	let { keyframes: r, velocity: i } = e, a = r && r[r.length - 1] - r[0], o = n({
		...e,
		velocity: i && a ? i * t / a : i,
		keyframes: [0, t]
	}), s = Math.min(or(o), sr);
	return {
		type: "keyframes",
		ease: (e) => o.next(s * e).value / t,
		duration: ln(s)
	};
}
var ur = o((() => {
	F(), cr();
}));
// node_modules/motion-dom/dist/es/animation/generators/spring.mjs
function dr(e, t) {
	if (!(e > 1)) return 1;
	let n = Math.sqrt(e * e - 1), r = e - n, i = e + n, a = 2 * n * Math.exp(-t) * (1 + t);
	return pr((e) => i * Math.exp(-r * e) - r * Math.exp(-i * e) - a, (e) => Math.exp(-i * e) - Math.exp(-r * e), t) / t;
}
function fr(e, t) {
	return e * Math.sqrt(1 - t * t);
}
function pr(e, t, n) {
	let r = n;
	for (let n = 1; n < Mr; n++) r -= e(r) / t(r);
	return r;
}
function mr({ duration: e = xr, bounce: t = Sr }) {
	let n, r, i = jr(t);
	e = Ht(Or, kr, ln(e)), i < 1 ? (n = (t) => {
		let n = t * i, r = n * e, a = fr(t, i), o = Math.exp(-r);
		return Nr - n / a * o;
	}, r = (t) => {
		let r = t * i * e, a = i * i * t * t * e, o = Math.exp(-r), s = fr(t * t, i);
		return (-n(t) + Nr > 0 ? -1 : 1) * -a * o / s;
	}) : (n = (t) => -.001 + Math.exp(-t * e) * (t * e + 1), r = (t) => Math.exp(-t * e) * (-t * (e * e)));
	let a = 5 / e, o = pr(n, r, a), s = o * dr(i, o * e), c = s * s;
	return {
		stiffness: c,
		damping: i * 2 * Math.sqrt(c),
		duration: cn(e)
	};
}
function hr(e, t) {
	if (Pr(e, t)) return e;
}
function gr(e) {
	let t = hr(e.stiffness), n = hr(e.damping, !0), r = hr(e.mass), i = {
		...e,
		stiffness: t ?? vr,
		damping: n ?? yr,
		mass: r ?? br,
		isResolvedFromDuration: !1,
		isTimeDefined: (t ?? n ?? r) === void 0 && (e.duration !== void 0 || e.bounce !== void 0)
	};
	if (i.isTimeDefined) {
		if (e.visualDuration) {
			let t = jr(e.bounce || 0), n = 2 * Math.PI / (e.visualDuration * 1.2) * dr(t, 2 * Math.PI / 1.2);
			i.stiffness = n * n, i.damping = 2 * t * Math.sqrt(i.stiffness);
		} else Object.assign(i, mr(i)), i.isResolvedFromDuration = !0;
		Pr(i.stiffness) && Pr(i.damping, !0) || (i.stiffness = vr, i.damping = yr);
	}
	return i;
}
function _r(e = Cr, t = Sr) {
	let n = typeof e == "object" ? e : {
		visualDuration: e,
		keyframes: [0, 1],
		bounce: t
	}, r = n.keyframes[0], i = n.keyframes[n.keyframes.length - 1], a = {
		done: !1,
		value: r
	}, { stiffness: o, damping: s, mass: c, duration: l, isResolvedFromDuration: u, isTimeDefined: d } = gr(n), f = (e) => u ? 0 : -ln(e), p = s / (2 * Math.sqrt(o * c)), m = ln(Math.sqrt(o / c)), h = p * m, g = {
		target: i,
		delta: i - r,
		velocity: f(n.velocity) || 0,
		restSpeed: 0,
		restDelta: 0
	}, _ = () => {
		let e = Math.abs(g.delta) < 5;
		g.restSpeed = n.restSpeed || (e ? wr : Tr), g.restDelta = n.restDelta || (e ? Er : Dr);
	};
	_();
	let v, y, b;
	if (p < 1) {
		let e = fr(m, p), t = {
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
		velocity: (e) => cn(y(e)),
		next: (e) => {
			let t = v(e);
			if (u) a.done = e >= l;
			else {
				let n = cn(y(e));
				a.done = Math.abs(n) <= g.restSpeed && Math.abs(g.target - t) <= g.restDelta;
			}
			return a.value = a.done ? g.target : t, a;
		},
		toString: () => {
			let e = Math.min(or(S), sr), t = ir((t) => S.next(e * t).value, e, 30);
			return e + "ms " + t;
		}
	};
	return S;
}
var vr, yr, br, xr, Sr, Cr, wr, Tr, Er, Dr, Or, kr, Ar, jr, Mr, Nr, Pr, Fr, Ir = o((() => {
	F(), ar(), cr(), ur(), vr = 100, yr = 10, br = 1, xr = 800, Sr = .3, Cr = .3, wr = .01, Tr = 2, Er = .005, Dr = .5, Or = .01, kr = 10, Ar = .05, jr = (e) => e < 0 ? 1 / Math.max(1 + e, Ar) : Math.max(1 - e, Ar), Mr = 12, Nr = .001, Pr = (e, t) => (t ? e >= 0 : e > 0) && e < 1e400, Fr = /* @__PURE__ */ Object.assign(_r, { applyToOptions: (e) => {
		let t = lr(e, 100, _r);
		return e.ease = t.ease, e.duration = cn(t.duration), e.type = "keyframes", e;
	} });
}));
// node_modules/motion-dom/dist/es/animation/generators/inertia.mjs
function Lr({ keyframes: e, velocity: t = 0, power: n = .8, timeConstant: r = 325, bounceDamping: i = 10, bounceStiffness: a = 500, modifyTarget: o, min: s, max: c, restDelta: l = .5, restSpeed: u }) {
	let d = e[0], f = {
		done: !1,
		value: d
	}, p = (e) => e < s || e > c, m = (e) => s === void 0 ? c : c === void 0 || Math.abs(s - e) < Math.abs(c - e) ? s : c, h = n * t, g = d + h, _ = o ? o(g) : g;
	_ !== g && (h = _ - d);
	let v = (e) => -h * Math.exp(-e / r), y = (e) => {
		let t = v(e);
		f.done = Math.abs(t) <= l, f.value = f.done ? _ : e ? _ + t : d;
	}, b, x, S = (e) => {
		p(f.value) && (b = e, x = Fr({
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
var Rr = o((() => {
	Ir();
})), zr, Br = o((() => {
	zr = [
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
function Vr(e) {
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
function Hr(e, t, n = {
	delta: 0,
	timestamp: 0,
	isProcessing: !1
}) {
	let r = !1, i = !0, a = () => r = !0, o = {}, s = {};
	for (let e of zr) {
		let t = o[e] = Vr(a);
		s[e] = (e, n = !1, i = !1) => (r || _(), t.schedule(e, n, i));
	}
	let { setup: c, read: l, resolveKeyframes: u, preUpdate: d, update: f, preRender: p, render: m, postRender: h } = o, g = () => {
		let a = Gt.useManualTiming, o = a ? n.timestamp : performance.now();
		r = !1, a || (n.delta = i ? 1e3 / 60 : Math.max(Math.min(o - n.timestamp, Ur), 1)), n.timestamp = o, n.isProcessing = !0, c.process(n), l.process(n), u.process(n), d.process(n), f.process(n), p.process(n), m.process(n), h.process(n), n.isProcessing = !1, r && t && (i = !1, e(g));
	}, _ = () => {
		r = !0, i = !0, n.isProcessing || e(g);
	};
	return {
		schedule: s,
		cancel: (e) => {
			for (let t = 0; t < zr.length; t++) o[zr[t]].cancel(e);
		},
		state: n,
		steps: o
	};
}
var Ur, Wr = o((() => {
	F(), Br(), Ur = 40;
})), Gr, L, Kr, qr, Jr = o((() => {
	F(), Wr(), Kn(), Gr = /* @__PURE__ */ Hr(typeof requestAnimationFrame < "u" ? requestAnimationFrame : $t, !0, Gn), L = Gr.schedule, Kr = Gr.cancel, qr = Gr.steps;
})), Yr, Xr = o((() => {
	Yn(), Kn(), Jr(), Yr = (e) => {
		let t = ({ timestamp: t }) => e(t);
		return {
			start: (e = !0) => L.update(t, e),
			stop: () => Kr(t),
			now: () => Gn.isProcessing ? Gn.timestamp : I.now()
		};
	};
})), Zr, Qr = o((() => {
	Zr = (e) => Math.round(e * 1e5) / 1e5;
}));
// node_modules/motion-dom/dist/es/animation/utils/is-css-variable.mjs
function $r(e) {
	return typeof e == "string" && e.split("/*")[0].includes("var(--");
}
var ei, ti, ni, ri, ii, ai = o((() => {
	ei = (e) => (t) => typeof t == "string" && t.startsWith(e), ti = /*@__PURE__*/ ei("--"), ni = /*@__PURE__*/ ei("var(--"), ri = (e) => ni(e) ? ii.test(e.split("/*")[0].trim()) : !1, ii = /var\(--(?:[\w-]+\s*|[\w-]+\s*,(?:\s*[^)(\s]|\s*\((?:[^)(]|\([^)(]*\))*\))+\s*)\)$/iu;
})), oi, si, ci, li, ui = o((() => {
	F(), oi = (e) => typeof e == "number", si = {
		test: oi,
		parse: parseFloat,
		transform: (e) => e
	}, ci = {
		test: oi,
		parse: parseFloat,
		transform: (e) => Ht(0, 1, e)
	}, li = {
		test: oi,
		parse: parseFloat,
		transform: (e) => e,
		default: 1
	};
})), di, fi = o((() => {
	di = /-?(?:\d+(?:\.\d+)?|\.\d+)(?:e[-+]?\d+)?/giu;
})), pi, mi = o((() => {
	pi = /^(?:#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+(?:e[-+]?\d+)?%?[,\s]+){2}-?[\d.]+(?:e[-+]?\d+)?%?\s*(?:[,/]\s*)?(?:(?:\b\d+(?:\.\d+)?|\.\d+)(?:e[-+]?\d+)?)?%?\))$/iu;
})), hi, gi, _i = o((() => {
	fi(), mi(), hi = (e, t) => (n) => !!(typeof n == "string" && pi.test(n) && n.startsWith(e) || t && n != null && Object.prototype.hasOwnProperty.call(n, t)), gi = (e, t, n) => (r) => {
		if (typeof r != "string") return r;
		let [i, a, o, s] = r.match(di);
		return {
			[e]: parseFloat(i),
			[t]: parseFloat(a),
			[n]: parseFloat(o),
			alpha: s === void 0 ? 1 : parseFloat(s)
		};
	};
})), vi, yi, bi, xi = o((() => {
	F(), ui(), Qr(), _i(), vi = {
		test: (e) => typeof e == "number",
		parse: parseFloat,
		transform: (e) => Math.round(Ht(0, 255, e))
	}, yi = ({ red: e, green: t, blue: n, alpha: r = 1 }) => "rgba(" + vi.transform(e) + ", " + vi.transform(t) + ", " + vi.transform(n) + ", " + Zr(ci.transform(r)) + ")", bi = {
		test: /*@__PURE__*/ hi("rgb", "red"),
		parse: /*@__PURE__*/ gi("red", "green", "blue"),
		transform: yi
	};
}));
// node_modules/motion-dom/dist/es/value/types/color/hex.mjs
function Si(e) {
	let t = e.length > 5 ? 2 : 1, n = Ci(e, 3, t);
	return {
		red: parseInt(Ci(e, 0, t), 16),
		green: parseInt(Ci(e, 1, t), 16),
		blue: parseInt(Ci(e, 2, t), 16),
		alpha: n ? parseInt(n, 16) / 255 : 1
	};
}
var Ci, wi, Ti = o((() => {
	xi(), _i(), Ci = (e, t, n) => {
		let r = e.substring(1 + t * n, 1 + (t + 1) * n);
		return n > 1 ? r : r + r;
	}, wi = {
		test: /*@__PURE__*/ hi("#"),
		parse: Si,
		transform: yi
	};
})), Ei, Di, Oi, R, ki, Ai, ji, Mi = o((() => {
	Ei = /* @__NO_SIDE_EFFECTS__ */ (e) => ({
		test: (t) => typeof t == "string" && t.endsWith(e) && t.split(" ").length === 1,
		parse: parseFloat,
		transform: (t) => `${t}${e}`
	}), Di = /*@__PURE__*/ Ei("deg"), Oi = /*@__PURE__*/ Ei("%"), R = /*@__PURE__*/ Ei("px"), ki = /*@__PURE__*/ Ei("vh"), Ai = /*@__PURE__*/ Ei("vw"), ji = {
		...Oi,
		parse: (e) => Oi.parse(e) / 100,
		transform: (e) => Oi.transform(e * 100)
	};
})), Ni, Pi = o((() => {
	ui(), Mi(), Qr(), _i(), Ni = {
		test: /*@__PURE__*/ hi("hsl", "hue"),
		parse: /*@__PURE__*/ gi("hue", "saturation", "lightness"),
		transform: ({ hue: e, saturation: t, lightness: n, alpha: r = 1 }) => "hsla(" + Math.round(e) + ", " + Oi.transform(Zr(t)) + ", " + Oi.transform(Zr(n)) + ", " + Zr(ci.transform(r)) + ")"
	};
})), Fi, Ii = o((() => {
	Ti(), Pi(), xi(), Fi = {
		test: (e) => bi.test(e) || wi.test(e) || Ni.test(e),
		parse: (e) => bi.test(e) ? bi.parse(e) : Ni.test(e) ? Ni.parse(e) : wi.parse(e),
		transform: (e) => typeof e == "string" ? e : e.hasOwnProperty("red") ? bi.transform(e) : Ni.transform(e),
		getAnimatableNone: (e) => {
			let t = Fi.parse(e);
			return t.alpha = 0, Fi.transform(t);
		}
	};
}));
// node_modules/motion-dom/dist/es/value/types/complex/index.mjs
function Li(e) {
	return isNaN(e) && typeof e == "string" && Ri(e);
}
function Ri(e) {
	let t = e.toString();
	return Wi.test(t) || Gi.test(t);
}
function zi(e) {
	let t = e.toString(), n = [], r = {
		color: [],
		number: [],
		var: []
	}, i = [], a = 0;
	return {
		values: n,
		split: t.replace(Zi, (e) => (Fi.test(e) ? (r.color.push(a), i.push(qi), n.push(Fi.parse(e))) : e.startsWith(Yi) ? (r.var.push(a), i.push(Ji), n.push(e)) : (r.number.push(a), i.push(Ki), n.push(parseFloat(e))), ++a, Xi)).split(Xi),
		indexes: r,
		types: i
	};
}
function Bi(e) {
	return zi(e).values;
}
function Vi({ split: e, types: t }) {
	let n = e.length;
	return (r) => {
		let i = "";
		for (let a = 0; a < n; a++) if (i += e[a], r[a] !== void 0) {
			let e = t[a];
			i += e === Ki ? Zr(r[a]) : e === qi ? Fi.transform(r[a]) : r[a];
		}
		return i;
	};
}
function Hi(e) {
	return Vi(zi(e));
}
function Ui(e) {
	let t = zi(e);
	return Vi(t)(t.values.map((e, n) => Qi(e, t.split[n])));
}
var Wi, Gi, Ki, qi, Ji, Yi, Xi, Zi, Qi, $i, ea = o((() => {
	Ii(), Qr(), Wi = /-?(?:\d+(?:\.\d+)?|\.\d+)(?:e[-+]?\d+)?/, Gi = /(?:#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+(?:e[-+]?\d+)?%?[,\s]+){2}-?[\d.]+(?:e[-+]?\d+)?%?\s*(?:[,/]\s*)?(?:(?:\b\d+(?:\.\d+)?|\.\d+)(?:e[-+]?\d+)?)?%?\))/i, Ki = "number", qi = "color", Ji = "var", Yi = "var(", Xi = "${}", Zi = /var\s*\(\s*--(?:[\w-]+\s*|[\w-]+\s*,(?:\s*[^)(\s]|\s*\((?:[^)(]|\([^)(]*\))*\))+\s*)\)|#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+(?:e[-+]?\d+)?%?[,\s]+){2}-?[\d.]+(?:e[-+]?\d+)?%?\s*(?:[,/]\s*)?(?:(?:\b\d+(?:\.\d+)?|\.\d+)(?:e[-+]?\d+)?)?%?\)|-?(?:\d+(?:\.\d+)?|\.\d+)(?:e[-+]?\d+)?(?![a-z]*\()/giu, Qi = (e, t) => typeof e == "number" ? t?.trim().endsWith("/") ? e : 0 : Fi.test(e) ? Fi.getAnimatableNone(e) : e, $i = {
		test: Li,
		parse: Bi,
		createTransformer: Hi,
		getAnimatableNone: Ui
	};
}));
// node_modules/motion-dom/dist/es/value/types/color/hsla-to-rgba.mjs
function ta(e, t, n) {
	return n < 0 && (n += 1), n > 1 && --n, n < 1 / 6 ? e + (t - e) * 6 * n : n < .5 ? t : n < 2 / 3 ? e + (t - e) * (2 / 3 - n) * 6 : e;
}
function na({ hue: e, saturation: t, lightness: n, alpha: r }) {
	e /= 360, t /= 100, n /= 100;
	let i = 0, a = 0, o = 0;
	if (!t) i = a = o = n;
	else {
		let r = n < .5 ? n * (1 + t) : n + t - n * t, s = 2 * n - r;
		i = ta(s, r, e + 1 / 3), a = ta(s, r, e), o = ta(s, r, e - 1 / 3);
	}
	return {
		red: Math.round(i * 255),
		green: Math.round(a * 255),
		blue: Math.round(o * 255),
		alpha: r
	};
}
// node_modules/motion-dom/dist/es/utils/mix/immediate.mjs
function ra(e, t) {
	return (n) => n > 0 ? t : e;
}
var z, ia, B = o((() => {
	z = (e, t, n) => e + (t - e) * n, ia = (e, t) => (n) => z(e, t, n);
}));
// node_modules/motion-dom/dist/es/utils/mix/color.mjs
function aa(e) {
	let t = ca(e);
	if (!t) return !1;
	let n = t.parse(e);
	return t === Ni && (n = na(n)), n;
}
var oa, sa, ca, la, ua = o((() => {
	Ti(), Pi(), xi(), B(), oa = (e, t, n) => {
		let r = e * e, i = n * (t * t - r) + r;
		return i < 0 ? 0 : Math.sqrt(i);
	}, sa = [
		wi,
		bi,
		Ni
	], ca = (e) => sa.find((t) => t.test(e)), la = (e, t) => {
		let n = aa(e), r = aa(t);
		if (!n || !r) return ra(e, t);
		let i = { ...n };
		return (e) => (i.red = oa(n.red, r.red, e), i.green = oa(n.green, r.green, e), i.blue = oa(n.blue, r.blue, e), i.alpha = z(n.alpha, r.alpha, e), bi.transform(i));
	};
}));
// node_modules/motion-dom/dist/es/utils/mix/visibility.mjs
function da(e, t) {
	return fa.has(e) ? (n) => n <= 0 ? e : t : (n) => n >= 1 ? t : e;
}
var fa, pa = o((() => {
	fa = /* @__PURE__ */ new Set(["none", "hidden"]);
}));
// node_modules/motion-dom/dist/es/utils/mix/complex.mjs
function ma(e) {
	return typeof e == "number" ? ia : typeof e == "string" ? ri(e) ? ra : Fi.test(e) ? la : va : Array.isArray(e) ? ha : typeof e == "object" ? Fi.test(e) ? la : ga : ra;
}
function ha(e, t) {
	let n = [...e], r = n.length, i = e.map((e, n) => ma(e)(e, t[n]));
	return (e) => {
		for (let t = 0; t < r; t++) n[t] = i[t](e);
		return n;
	};
}
function ga(e, t) {
	let n = {
		...e,
		...t
	}, r = {};
	for (let i in n) e[i] !== void 0 && t[i] !== void 0 && (r[i] = ma(e[i])(e[i], t[i]));
	return (e) => {
		for (let t in r) n[t] = r[t](e);
		return n;
	};
}
function _a(e, t) {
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
var va, ya = o((() => {
	F(), ai(), Ii(), ea(), ua(), B(), pa(), va = (e, t) => {
		let n = zi(e), r = zi(t);
		return n.indexes.var.length === r.indexes.var.length && n.indexes.color.length === r.indexes.color.length && n.indexes.number.length >= r.indexes.number.length ? fa.has(e) && !r.values.length || fa.has(t) && !n.values.length ? da(e, t) : tn(ha(_a(n, r), r.values), Vi(r)) : ra(e, t);
	};
}));
// node_modules/motion-dom/dist/es/utils/mix/index.mjs
function ba(e, t) {
	let n = Sa.exec(e);
	if (!n) return;
	let r = Sa.exec(t);
	if (!r || n[2] !== r[2]) return;
	let i = n[2], a = parseFloat(n[1]), o = parseFloat(r[1]);
	return (e) => Zr(z(a, o, e)) + i;
}
function xa(e, t, n) {
	if (typeof e == "number" && typeof t == "number" && typeof n == "number") return z(e, t, n);
	if (typeof e == "string" && typeof t == "string") {
		let n = ba(e, t);
		if (n) return n;
	}
	return ma(e)(e, t);
}
var Sa, Ca = o((() => {
	Qr(), ya(), B(), Sa = /^(-?(?:\d+(?:\.\d*)?|\.\d+))([a-z%]*)$/iu;
}));
// node_modules/motion-dom/dist/es/utils/interpolate.mjs
function wa(e, t, n) {
	let r = [], i = Gt.mix || xa, a = e.length - 1;
	for (let o = 0; o < a; o++) {
		let a = n?.(e[o], e[o + 1]) || i(e[o], e[o + 1]);
		if (t) {
			let e = Array.isArray(t) ? t[o] || $t : t;
			a = tn(e, a);
		}
		r.push(a);
	}
	return r;
}
function Ta(e, t, { clamp: n = !0, ease: r, mixer: i } = {}) {
	let a = e.length;
	if (a === 1) return () => t[0];
	if (a === 2 && t[0] === t[1]) return () => t[1];
	let o = e[0] === e[1];
	e[0] > e[a - 1] && (e = [...e].reverse(), t = [...t].reverse());
	let s = wa(t, r, i), c = s.length, l = (n) => {
		if (o && n < e[0]) return t[0];
		let r = 0;
		if (c > 1) for (; r < e.length - 2 && !(n < e[r + 1]); r++);
		let i = rn(e[r], e[r + 1], n);
		return s[r](i);
	};
	return n ? (t) => l(Ht(e[0], e[a - 1], t)) : l;
}
var Ea = o((() => {
	F(), Ca();
}));
// node_modules/motion-dom/dist/es/animation/keyframes/offsets/default.mjs
function Da(e) {
	let t = [0], n = e.length - 1;
	for (let e = 1; e <= n; e++) t.push(e / n);
	return t;
}
// node_modules/motion-dom/dist/es/animation/keyframes/offsets/time.mjs
function Oa(e, t) {
	return e.map((e) => e * t);
}
// node_modules/motion-dom/dist/es/animation/generators/keyframes.mjs
function ka(e, t) {
	return e.map(() => t || Fn).splice(0, e.length - 1);
}
function Aa(e) {
	return ja(e, xa, Ta);
}
function ja({ duration: e = 300, keyframes: t, times: n, ease: r = "easeInOut", mixer: i }, a, o) {
	let s = typeof t[0] == "number" ? void 0 : i, c = Ln(r) ? r.map(Un) : Un(r) || Fn, l = {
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
	let d = n && n.length === t.length ? n : Da(t);
	if (u >= 0 || !o) {
		let n = d[u] * e, r = d[u + 1] * e, i = t[u], o = t[u + 1], s = Array.isArray(c) ? c[u] : c, f = (Gt.mix || a)(i, o), p = t.length - 2;
		return {
			calculatedDuration: e,
			next: (t) => (l.value = u && t < n ? f(0) : u < p && (t >= r || !e) ? typeof o == "number" ? o : f(1) : f(s(t >= r || !e ? 1 : t <= n ? 0 : (t - n) / (r - n))), l.done = t >= e, l)
		};
	}
	let f = o(Oa(d, e), t, {
		ease: Array.isArray(c) ? c : ka(t, c),
		mixer: s
	});
	return {
		calculatedDuration: e,
		next: (t) => (l.value = f(t), l.done = t >= e, l)
	};
}
var Ma = o((() => {
	F(), Ea(), Ca();
}));
// node_modules/motion-dom/dist/es/animation/utils/replace-transition-type.mjs
function Na(e, t) {
	let { type: n } = e;
	typeof n == "string" && (e.type = n === "tween" || n === "keyframes" ? t : Pa[n]);
}
var Pa, Fa = o((() => {
	Rr(), Ir(), Pa = {
		decay: Lr,
		inertia: Lr,
		spring: Fr
	};
}));
// node_modules/motion-dom/dist/es/animation/track.mjs
function Ia(e, t) {
	let { options: n } = e;
	Na(n, Aa);
	let { type: r, repeat: i = 0, repeatDelay: a = 0, repeatType: o, velocity: s = 0 } = n, { keyframes: c } = n, l = r || Aa;
	if (t && l === Aa && o !== "mirror") {
		La(e, n.duration ?? 300, i, a), e.generator = void 0, e.mixKeyframes = void 0;
		return;
	}
	if (e.mixKeyframes = void 0, l !== Aa && typeof c[0] != "number") {
		let t = n.mixer?.(c[0], c[1]) || xa(c[0], c[1]);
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
	})), u.calculatedDuration === null && (u.calculatedDuration = or(u)), La(e, u.calculatedDuration, i, a), e.generator = u;
}
function La(e, t, n, r) {
	e.calculatedDuration = t, e.resolvedDuration = t + r, e.totalDuration = e.resolvedDuration * (n + 1) - r;
}
function Ra(e, t, n) {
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
		!r && e >= 1 && (r = 1), r === 1 && n--, n = Math.min(n, l + 1), n % 2 && (u === "reverse" ? (r = 1 - r, d && (r -= d / s)) : u === "mirror" && (p = o)), f = Ht(0, 1, r) * s;
	}
	let m = p.next(f);
	return a && (m.value = a(m.value)), m;
}
var za = o((() => {
	F(), Ca(), Ma(), cr(), Fa();
})), Ba, Va, Ha = o((() => {
	F(), Ba = 40, Va = (e, t) => t - e > Ba && !Gt.useManualTiming ? t : e;
}));
// node_modules/motion-dom/dist/es/animation/utils/notify-inspector.mjs
function Ua(e, t) {
	return {
		kind: e,
		animation: t,
		timestamp: I.now(),
		frameTimestamp: Gn.timestamp,
		frameIsProcessing: Gn.isProcessing
	};
}
function Wa(e, t, n) {
	let r = globalThis.__MOTION_INSPECT__;
	if (r) try {
		r({
			...Ua("animation-start", e),
			options: n ? {
				...t,
				...n
			} : t
		});
	} catch {}
}
function Ga(e, t) {
	let n = globalThis.__MOTION_INSPECT__;
	if (n) try {
		n({
			...Ua("layout-animation-start", e),
			node: t
		});
	} catch {}
}
var Ka = o((() => {
	Kn(), Yn();
})), qa, Ja = o((() => {
	qa = class {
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
})), Ya, Xa, Za = o((() => {
	Ya = /* @__PURE__ */ new WeakMap(), Xa = {};
})), Qa, $a, eo, to, no, ro, io, ao, oo, so, co, lo, uo, fo, po, mo, ho, go, _o, vo, yo, bo, xo, So, Co, wo, To, Eo, Do, Oo, ko, Ao, jo, Mo, No, Po, Fo, Io, Lo, Ro, zo = o((() => {
	Za(), Jr(), Kn(), Qa = /* @__PURE__ */ new Set(), $a = 0, eo = (e, t) => {
		t ? Qa.add(e) : Qa.delete(e), $a = Qa.size;
	}, to = /* @__PURE__ */ new Map(), no = /* @__PURE__ */ new Map(), ro = (e) => e.size >= 6, io = () => ro(no) || ro(to), ao = (e) => ro(no) && no.has(e) || ro(to) && to.has(e), oo = /* @__PURE__ */ new Set(), so = 1e3 / 60, co = so, lo = 0, uo = 0, fo = 0, po = 0, mo = 0, ho = 0, go = 0, vo = () => po = performance.now(), yo = 4, bo = () => {
		let e = performance.now();
		if (!fo || e - po > 500) return go = 0;
		ho += Math.max(e - go - yo - 1, 0), go = e, setTimeout(bo, yo);
	}, xo = {
		computer: 2e3,
		touch: 100,
		max: 500
	}, Co = () => typeof matchMedia < "u" && (So || (So = matchMedia("(pointer:coarse)"))).matches, wo = (e) => Math.max(no.size, to.size) > e, To = () => wo(Co() ? xo.touch : xo.computer), Eo = (e) => co > so * e && lo > (wo(xo.max) && Co() ? wo(xo.max * 2) ? 1e400 : so : Math.max(so, uo) / 4), Do = !1, Oo = 0, ko = 0, Ao = 30, jo = (e) => e.schedule(!0), Mo = (e) => {
		Do = e, Oo = 12, ko = 0, e ? (oo.forEach(jo), oo.clear()) : Qa.forEach(Fo);
	}, No = () => {
		let { timestamp: e } = Gn;
		if (fo && e - fo < 500 && (co += (Math.min(e - fo, 100) - co) * .1, lo += (Math.max(ho - mo, 0) - lo) * .1, uo += (mo - uo) * .1, so = Math.max(4, Math.min(so, co))), fo = e, ho = 0, mo = (po = performance.now()) - e, !_o && typeof MessageChannel < "u" && typeof requestAnimationFrame < "u") {
			let e = new MessageChannel();
			_o = e.port2, e.port1.onmessage = () => {
				mo += performance.now() - po, requestAnimationFrame(vo);
			};
		}
		go || (go = po, setTimeout(bo, yo)), _o?.postMessage(0), Oo && --Oo || (Do ? Eo(1.1) ? ko = 0 : ++ko >= Ao && (Ao *= 2, Mo(!1)) : Eo(1.25) ? Mo(!0) : Qa.forEach(Fo));
	}, Po = (e) => !!(Xa.mark = Ro) && io() && !Do && To() && !!oo.add(e), Fo = (e) => e.isScrolling || Po(e) && e.demote(!0), Io = (e) => oo.delete(e), Lo = () => {
		to = no, no = /* @__PURE__ */ new Map(), to.forEach((e, t) => e?.animation?.state === "running" && no.set(t, e)), io() && To() ? No() : (Mo(!0), Do = !1, Oo = fo = lo = uo = 0, co = so = 1e3 / 60, Ao = 30), to.size ? L.postRender(Lo) : fo = 0;
	}, Ro = (e, t) => {
		no.has(e) ? t && no.set(e, t) : (no.size || L.postRender(Lo), no.set(e, t));
	};
}));
// node_modules/motion-dom/dist/es/animation/MultiValueAnimation.mjs
function Bo(e) {
	Ko(e.parent, I.now());
	let t = e.group = e.composition.join(e);
	t.isJS || t.schedule(!1);
}
function Vo(e) {
	let { parent: t, group: n } = e;
	e.isDone || t.numDone++, e.isDone = !0, e.notifyFinished(), e.onDone(), e.pooled && Io(e), e.plan.transition.onComplete?.(), n && !n.isFinishing && n.release(e), (e.native || n) && Qo(t);
}
function Ho(e) {
	let { options: t } = e;
	return rr(t.keyframes, t, t.finalKeyframe, e.parent.playbackSpeed);
}
function V(e) {
	e.isStopped || (e.parent.state === "idle" || e.options.onStop?.(), e.isStopped = !0, e.resolver?.cancel(), ns(e), ss(e.parent, e));
}
function H(e, t) {
	return e.holdTime ?? Math.round((t - e.startTime) * e.playbackSpeed * 1e4) / 1e4;
}
function Uo(e, t) {
	for (let n of e.tracks) n.isStopped || n.options[t]?.();
}
function Wo(e, t, [n, r]) {
	let { name: i, keyframes: a, times: o, delay: s } = e.options, c = ps = { [i]: a };
	o && (c.offset = o), r && (c.easing = r);
	let l = $n(t, c, {
		...n,
		delay: s
	});
	return ls(e.native = l, e), l;
}
function Go(e, t) {
	if (e.isCancelled) return t.cancel();
	e.startTime !== null && (e.state === "paused" ? (t.pause(), t.currentTime = e.holdTime ?? 0) : (t.startTime = Ko(e, I.now()), e.holdTime === null || (t.currentTime = e.holdTime)));
}
function Ko(e, t) {
	return e.startTime === e.pendingStartTime && (e.startTime = Va(e.startTime, t)), e.pendingStartTime = void 0, e.startTime;
}
function qo(e, t, n) {
	for (let r of e.tracks) {
		let { native: e } = r;
		e && !r.isStopped && (n || !r.isScrolling) && t(e, r);
	}
}
function Jo(e, t) {
	let n = I.now(), { state: r, playbackSpeed: i } = e.parent, a = t(n);
	return e.value.setWithVelocity(r === "running" && i ? t(n - 10) : a, a, 10), a;
}
function Yo(e, { calculatedDuration: t, options: n }, r, i = Xo(e)) {
	return i ? r * (t + (n.delay || 0)) / i : r;
}
function Xo(e) {
	return e.unfollow && cn(e.iterationDuration);
}
function Zo(e, t) {
	let n = t.native, r = t.options.pseudoElement;
	t.native = void 0, ls(n, t, !1), fs?.[3] === n && (fs = void 0);
	let i = (hs.get(n) || 1) - 1, a = i > 0;
	if (a && hs.set(n, i), a && n.effect.setKeyframes(n.effect.getKeyframes().map(({ [t.name]: e, ...n }) => n)), !t.isDone && e.startTime !== null) {
		let e = Jo(t, (e) => gs(t, e));
		r || _s(t, e);
	}
	r || a || n.cancel();
}
function Qo(e) {
	e.numDone < e.tracks.length - e.numOut || (e.startTime !== null && (e.currentTime = e.playbackSpeed < 0 ? 0 : e.totalDuration, as(e, "finished")), e.isInterrupted || e.notifyFinished());
}
function $o(e) {
	let { driver: t = Yr, startTime: n } = e.options;
	e.driver || (e.driver = t((t) => {
		e.tick(t), e.isOffloaded && e.driver?.stop();
	})), Uo(e, "onPlay");
	let r = e.driver.now();
	e.state === "finished" ? (e.updateFinished(), e.startTime = r + (e.playbackSpeed < 0 ? e.calculatedDuration : 0)) : e.holdTime === null ? e.startTime || (e.startTime = n ?? (e.pendingStartTime = r)) : e.startTime = r - e.holdTime / (e.playbackSpeed || 1), e.holdTime = null, e.state = "running", e.driver.start();
}
function es(e) {
	e.state = "paused", e.updateTime(I.now()), e.holdTime = e.currentTime;
}
function ts(e, t, n) {
	for (let r of e.tracks) {
		let { group: e } = r;
		!r.composition || !r.isReady || r.isStopped || r.isDone || r.scrollTimeline || (n ? Bo(r) : e && !e.isJS && e.schedule(!1, t));
	}
}
function ns(e) {
	let { value: t } = e;
	t.animation === e && (t.animation = void 0);
}
function rs(e) {
	e.tracks.forEach(ns);
}
function is(e) {
	for (let t of e.tracks) t.group?.release(t);
}
function as(e, t = "idle") {
	e.state = t, e.driver?.stop(), e.driver = void 0, e.startTime = e.holdTime = null;
}
function os(e, t) {
	if (t.pooled && Io(t), t.native) Zo(e, t);
	else if (t.isAccelerated()) t.sync();
	else {
		let n = I.now();
		t.isReady && !t.isDone && e.startTime !== null && t.value.updatedAt !== n && (t.value.updatedAt = n, t.update(gs(t, n)));
	}
}
function ss(e, t) {
	os(e, t), t.group?.release(t), t.isReady || e.numPending--, t.isDone && (t.isDone = !1, e.numDone--), e.isInterrupted = !0, e.numOut++, e.numOut === e.tracks.length && as(e);
}
function cs() {
	let e = this.tracks;
	if (ls(this), !e[0].options.pseudoElement) {
		for (let t of e) {
			let e = Ho(t);
			t.update(e), _s(t, e);
		}
		this.cancel();
	}
	e.forEach((e) => e.isStopped || Vo(e));
}
function ls(e, t, n = !0) {
	let r = e.tracks || [];
	for (let e of t ? [t] : r) e.pooled && eo(e, !!t && n);
	r = t ? r.filter((e) => e !== t).concat(n ? t : []) : [], e.tracks = r.length ? r : void 0, e.onfinish = r.length ? cs : null;
}
var us, ds, fs, ps, ms, hs, gs, _s, vs = o((() => {
	F(), Yn(), tr(), nr(), Rr(), Xr(), za(), Ha(), Ka(), Ja(), zo(), us = class extends qa {
		constructor(e, t, n, r, i) {
			super(), this.parent = e, this.options = t, this.value = n, this.plan = r, this.onDone = i, this.name = t.name, this.calculatedDuration = this.resolvedDuration = this.totalDuration = 0, this.stop = () => V(this);
		}
		update(e) {
			this.value.set(e), this.plan.transition.onUpdate?.(e);
		}
		init() {
			this.resolver = void 0, this.isStopped || (this.isReady = !0, this.composition && (this.canAccelerate = this.composition.canAccelerate(this.options)), Ia(this, this.canAccelerate), this.parent.onTrackReady(this), this.composition && this.parent.state === "running" && Bo(this));
		}
		at(e) {
			return (this.scrollTimeline && this.group?.scrollTime(this)) ?? Yo(this.parent, this, H(this.parent, e));
		}
		sampleAt(e, t) {
			return this.sampleTime(this.at(e), t);
		}
		sampleTime(e, t, n) {
			this.generator || Ia(this);
			let { options: r, totalDuration: i } = this;
			return e -= r.delay || 0, !n && e >= i && r.type !== Lr ? rr(r.keyframes, r, t ? void 0 : r.finalKeyframe) : Ra(this, Math.max(e, 0), e < 0).value;
		}
		isAccelerated() {
			let { group: e } = this;
			return e && !e.isJS && this.canAccelerate && !this.isDone && e.tracks.has(this);
		}
		demote() {
			let { parent: e } = this;
			this.native && (Zo(e, this), this.generator || Ia(this), e.state === "running" && e.driver?.start());
		}
		schedule() {
			let { parent: e, pooled: t } = this;
			if (!(this.native || this.isDone || this.isStopped || e.isStopped || e.isCancelled || e.unfollow || !t)) try {
				let n = Wo(this, ...t);
				n.playbackRate = e.playbackSpeed, Go(e, n);
			} catch {}
		}
		sync() {
			Jo(this, (e) => this.sampleAt(e, !0));
		}
		get grouped() {
			return this.parent;
		}
		liveValue() {
			return this.native && !this.isDone || this.isAccelerated() ? this.sampleAt(I.now()) : void 0;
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
			this.isDone || (this.update(this.options.type === Lr ? this.sampleAt(I.now()) : Ho(this)), Vo(this));
		}
	}, ds = class extends qa {
		constructor(e) {
			super(), this.state = "idle", this.playbackSpeed = 1, this.tracks = [], this.startTime = this.holdTime = null, this.calculatedDuration = this.totalDuration = this.currentTime = this.numPending = this.numDone = this.numOut = 0, this.options = { driver: e }, this.stop = () => this.stopAnimation();
		}
		updateTime(e) {
			this.currentTime = this.holdTime ?? Math.round(e - this.startTime) * this.playbackSpeed;
		}
		add(e, t, n, r) {
			let i = new us(this, e, t, n, r);
			return this.tracks.push(i), this.numPending++, i;
		}
		onTrackReady(e, t = e) {
			Wa(t, e.options), this.numPending--, this.js?.start();
			let { calculatedDuration: n, totalDuration: r, options: i } = e;
			n > this.calculatedDuration && (this.calculatedDuration = n);
			let a = r + (i.delay || 0);
			a > this.totalDuration && (this.totalDuration = a);
		}
		start() {
			$o(this), this.options.autoplay === !1 ? es(this) : ts(this, !1, !0), qo(this, (e) => Go(this, e));
		}
		pool(e, t, n) {
			if (e.name === "transform" && !n[0].pseudoElement && (e.pooled = [t, n], Po(e))) return e.init();
			e.resolver = void 0;
			let r = ms(e, n), i;
			r && fs?.[0] === this && fs[1] === t && fs[2] === r ? (fs[4][e.name] = e.options.keyframes, i = fs[3], hs.set(i, (hs.get(i) || 1) + 1), i.effect.setKeyframes(fs[4]), ls(e.native = i, e)) : (i = Wo(e, t, n), r && i.effect.setKeyframes && (fs || queueMicrotask(() => fs = void 0), fs = [
				this,
				t,
				r,
				i,
				ps
			]));
			let { duration: a, iterations: o } = n[0];
			e.calculatedDuration = e.resolvedDuration = a, e.totalDuration = a * o, e.isReady = !0, this.onTrackReady(e), Go(this, i);
		}
		get js() {
			return this.isOffloaded ? this.driver : void 0;
		}
		tick(e) {
			if (this.startTime === null) return;
			Ko(this, e);
			let { playbackSpeed: t, holdTime: n, totalDuration: r, tracks: i } = this;
			t && (this.startTime = Math.min(this.startTime, t > 0 ? e : e - r / t)), this.updateTime(e);
			let a = this.currentTime, o = t >= 0, s = n === null, c = this.state === "finished" && s, l = this.state === "running" && s, u = Xo(this), d = this.numPending, f = 0, p = !1;
			for (let e = 0; e < i.length; e++) {
				let t = i[e];
				if (t.isDone || t.isStopped || !t.isReady) continue;
				let { options: n } = t, r = n.delay || 0, s = t.totalDuration, m = Yo(this, t, a, u) - (o ? r : -r), h = o ? m < 0 : m > s, g = c ? s : Math.max(m, 0);
				if (p || (p = !0, this.currentTime = g), t.native || !c && !this.isCancelling && t.isAccelerated()) {
					d++, f++;
					continue;
				}
				if (h && !c && t.value.get?.() === n.keyframes[0] && !t.plan.transition.onUpdate && !t.value.passiveEffect) {
					d++;
					continue;
				}
				t.generator || Ia(t);
				let _ = Ra(t, g, h), { value: v } = _, y = !h && (o ? t.calculatedDuration < 1e400 ? g >= s : _.done : g <= 0), b = c || l && y;
				b && n.type !== Lr && (v = Ho(t)), t.update(v), b ? Vo(t) : d++;
			}
			this.numOut && (this.tracks = i.filter((e) => !e.isStopped), this.numOut = 0), this.isOffloaded = d > 0 && d === f, !d && (l || c) && this.finish();
		}
		finish() {
			as(this, "finished"), Qo(this);
		}
		stopAnimation() {
			for (let e of this.tracks) e.isStopped || os(this, e);
			this.isStopped = !0, rs(this), this.state !== "idle" && (as(this), Uo(this, "onStop")), is(this);
		}
	}, ms = ({ name: e, plan: t, options: { delay: n, times: r, keyframes: i } }, [a, o]) => e !== "transform" && e !== "opacity" || a.pseudoElement || o || r ? "" : [
		a.duration,
		a.easing,
		a.iterations,
		a.direction,
		n,
		i.length,
		t.base.allowFlatten
	] + "", hs = /* @__PURE__ */ new WeakMap(), gs = (e, t) => e.sampleTime(e.at(t), !1, !0), _s = (e, t) => {
		let n = e.value.owner.current;
		n && Qn(n, e.name, t);
	};
})), ys, bs = o((() => {
	ys = {};
}));
// node_modules/motion-dom/dist/es/utils/supports/memo.mjs
function xs(e, t) {
	let n = /* @__PURE__ */ Qt(e);
	return () => ys[t] ?? n();
}
var Ss = o((() => {
	F(), bs();
}));
// node_modules/motion-dom/dist/es/render/dom/parse-transform.mjs
function Cs(e) {
	return +!!e.includes("scale");
}
function ws(e, t) {
	if (!e || e === "none") return Cs(t);
	let n = e.match(/^matrix(3d)?\(([-\d.e\s,]+)\)$/u);
	if (!n) return Cs(t);
	let r = (n[1] ? Ns : Os)[t], i = n[2].split(",").map((e) => parseFloat(e));
	return typeof r == "function" ? r(i) : i[r];
}
function Ts(e) {
	Ps = !0;
	try {
		e();
	} finally {
		Ps = !1, Fs = Is = void 0;
	}
}
var Es, Ds, Os, ks, As, js, Ms, Ns, Ps, Fs, Is, Ls, Rs = o((() => {
	Es = (e) => e * 180 / Math.PI, Ds = (e) => {
		let t = Es(Math.atan2(e[1], e[0]));
		return ks(t);
	}, Os = {
		x: 4,
		y: 5,
		translateX: 4,
		translateY: 5,
		scaleX: 0,
		scaleY: 3,
		scaleZ: () => 1,
		scale: (e) => (Math.abs(e[0]) + Math.abs(e[3])) / 2,
		rotate: Ds,
		rotateZ: Ds,
		skewX: (e) => Es(Math.atan(e[1])),
		skewY: (e) => Es(Math.atan(e[2])),
		skew: (e) => (Math.abs(e[1]) + Math.abs(e[2])) / 2
	}, ks = (e) => (e %= 360, e < 0 && (e += 360), e), As = Ds, js = (e) => Math.hypot(e[0], e[1]), Ms = (e) => Math.hypot(e[4], e[5]), Ns = {
		x: 12,
		y: 13,
		z: 14,
		translateX: 12,
		translateY: 13,
		translateZ: 14,
		scaleX: js,
		scaleY: Ms,
		scaleZ: (e) => Math.hypot(e[8], e[9], e[10]),
		scale: (e) => (js(e) + Ms(e)) / 2,
		rotateX: (e) => ks(Es(Math.atan2(e[6], e[5]))),
		rotateY: (e) => ks(Es(Math.atan2(-e[2], e[0]))),
		rotateZ: As,
		rotate: As,
		skewX: (e) => Es(Math.atan(e[4])),
		skewY: (e) => Es(Math.atan(e[1])),
		skew: (e) => (Math.abs(e[1]) + Math.abs(e[4])) / 2
	}, Ps = !1, Ls = (e, t) => (Ps && e === Fs || (Fs = e, Is = getComputedStyle(e).transform || "none"), ws(Is, t));
}));
// node_modules/motion-dom/dist/es/value/types/complex/filter.mjs
function zs(e) {
	let [t, n] = e.slice(0, -1).split("(");
	if (t === "drop-shadow") return e;
	let [r] = n.match(di) || [];
	if (!r) return e;
	let i = n.replace(r, ""), a = +!!Bs.has(t);
	return r !== n && (a *= 100), t + "(" + a + i + ")";
}
var Bs, Vs, Hs, Us = o((() => {
	ea(), fi(), Bs = /* @__PURE__ */ new Set([
		"brightness",
		"contrast",
		"saturate",
		"opacity"
	]), Vs = /\b([a-z-]*)\(.*?\)/gu, Hs = /* @__PURE__ */ Object.assign({}, $i, { getAnimatableNone: (e) => {
		let t = e.match(Vs);
		return t ? t.map(zs).join(" ") : e;
	} });
})), Ws, Gs = o((() => {
	ea(), Ws = /* @__PURE__ */ Object.assign({}, $i, { getAnimatableNone: (e) => {
		let t = $i.parse(e);
		return $i.createTransformer(e)(t.map((e) => typeof e == "number" ? 0 : typeof e == "object" ? {
			...e,
			alpha: 1
		} : e));
	} });
}));
// node_modules/motion-dom/dist/es/value/types/utils/animatable-none.mjs
function Ks(e, t) {
	return e === qs && t === Js || (Ys = (e === "filter" || e === "WebkitFilter" ? Hs : e === "mask" || e === "WebkitMask" ? Ws : $i).getAnimatableNone(t), qs = e, Js = t), Ys;
}
var qs, Js, Ys, Xs = o((() => {
	ea(), Us(), Gs();
}));
// node_modules/motion-dom/dist/es/animation/keyframes/utils/fill-wildcards.mjs
function Zs(e) {
	for (let t = 1; t < e.length; t++) e[t] ?? (e[t] = e[t - 1]);
}
var Qs, $s, ec = o((() => {
	Qs = [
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
	], $s = /* @__PURE__ */ new Set([...Qs, "pathRotation"]);
}));
// node_modules/motion-dom/dist/es/animation/keyframes/utils/unit-conversion.mjs
function tc(e) {
	let t = [];
	return ac.forEach((n) => {
		let r = e.getValue(n);
		if (r !== void 0) {
			let e = r.get(), i = Cs(n);
			if (e === i) return;
			t.push([n, e]), r.set(i);
		}
	}), t;
}
function nc(e, t, n, r, i, a) {
	let o = parseFloat(e);
	if (!isNaN(o)) return o;
	let { min: s, max: c } = t()[n], l = c - s;
	return a === "border-box" ? l : l - parseFloat(r) - parseFloat(i);
}
var rc, ic, ac, oc, sc, cc, lc, uc = o((() => {
	Rs(), ec(), ui(), Mi(), rc = (e) => e === si || e === R, ic = /* @__PURE__ */ new Set([
		"x",
		"y",
		"z"
	]), ac = /* @__PURE__ */ Qs.filter((e) => !ic.has(e)), oc = /* @__PURE__ */ new Set(["bottom", "right"]), sc = ({ transform: e }) => ws(e, "x"), cc = ({ transform: e }) => ws(e, "y"), lc = {
		width: ({ width: e, paddingLeft: t = "0", paddingRight: n = "0", boxSizing: r }, i) => nc(e, i, "x", t, n, r),
		height: ({ height: e, paddingTop: t = "0", paddingBottom: n = "0", boxSizing: r }, i) => nc(e, i, "y", t, n, r),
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
		x: sc,
		y: cc,
		translateX: sc,
		translateY: cc
	};
}));
// node_modules/motion-dom/dist/es/animation/keyframes/KeyframesResolver.mjs
function dc() {
	if (_c) {
		let e = [], t = /* @__PURE__ */ new Set(), n = /* @__PURE__ */ new Set();
		hc.forEach((r) => {
			r.needsMeasurement && (e.push(r), t.add(r.element), oc.has(r.name) && n.add(r.element));
		});
		let r = /* @__PURE__ */ new Map();
		n.forEach((e) => {
			let t = tc(e);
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
	_c = !1, gc = !1, hc.forEach((e) => e.complete(vc)), hc.clear();
}
function fc() {
	Ts(() => hc.forEach((e) => {
		e.readKeyframes(), e.needsMeasurement && (_c = !0);
	}));
}
function pc(e, t, n) {
	if (typeof e == "string") {
		if (qt(e) || P(e)) return parseFloat(e);
		if (!$i.test(e) && $i.test(n)) return Ks(t, n);
	}
	return e ?? void 0;
}
function mc(e, t, n, r) {
	e.setCurrent(t), r && n?.latestValues && (n.latestValues[r] = t);
}
var hc, gc, _c, vc, yc, bc = o((() => {
	F(), Rs(), ea(), Xs(), uc(), Jr(), hc = /* @__PURE__ */ new Set(), gc = !1, _c = !1, vc = !1, yc = class {
		constructor(e, t, n, r, i, a = !1) {
			this.state = "pending", this.needsMeasurement = !1, this.unresolvedKeyframes = [...e], this.onComplete = t, this.name = n, this.motionValue = r, this.element = i, this.isAsync = a;
		}
		scheduleResolve() {
			this.state = "scheduled", this.isAsync ? (hc.add(this), gc || (gc = !0, L.read(fc), L.resolveKeyframes(dc))) : (this.readKeyframes(), this.complete());
		}
		readKeyframes() {
			let { unresolvedKeyframes: e, name: t, element: n, motionValue: r } = this;
			if (e[0] === null) {
				let i = r?.get(), a = e[e.length - 1];
				if (i !== void 0) e[0] = i;
				else if (n && t) {
					let r = pc(n.readValue(t, a), t, a);
					r !== void 0 && (e[0] = r);
				}
				if (e[0] === void 0 && (e[0] = a), r && i === void 0) {
					let i = e[0];
					e.some((e) => e !== null && e !== i) ? mc(r, i, n, t) : r.set(i);
				}
			}
			Zs(e);
		}
		measureInitialState() {}
		measureEndState() {}
		complete(e = !1) {
			this.state = "complete", this.onComplete(this.unresolvedKeyframes, this.finalKeyframe, e), hc.delete(this);
		}
		cancel() {
			this.state === "scheduled" && (hc.delete(this), this.state = "pending");
		}
		resume() {
			this.state === "pending" && this.scheduleResolve();
		}
	};
})), xc, Sc = o((() => {
	xc = (e, t) => t && typeof e == "number" ? t.transform(e) : e;
})), Cc, wc = o((() => {
	Cc = {
		test: (e) => typeof e == "number",
		parse: parseFloat,
		transform: Math.round
	};
})), Tc, Ec = o((() => {
	ui(), Mi(), Tc = {
		rotate: Di,
		pathRotation: Di,
		rotateX: Di,
		rotateY: Di,
		rotateZ: Di,
		scale: li,
		scaleX: li,
		scaleY: li,
		scaleZ: li,
		skew: Di,
		skewX: Di,
		skewY: Di,
		distance: R,
		translateX: R,
		translateY: R,
		translateZ: R,
		x: R,
		y: R,
		z: R,
		perspective: R,
		transformPerspective: R,
		opacity: ci,
		originX: ji,
		originY: ji,
		originZ: R
	};
})), Dc, Oc = o((() => {
	wc(), ui(), Mi(), Ec(), Dc = /* @__PURE__ */ Object.assign({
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
	}, Tc, {
		zIndex: Cc,
		fillOpacity: ci,
		strokeOpacity: ci,
		numOctaves: Cc
	});
}));
// node_modules/motion-dom/dist/es/render/html/utils/build-transform.mjs
function kc(e, t, n, r = Qs) {
	let i = "";
	for (let a = 0; a < r.length; a++) {
		let o = r[a], s = e[o];
		if (s === void 0) continue;
		let c = n && (t[o] = xc(s, Dc[o]));
		Nc(o, s) || (i += (i && " ") + Mc(o, s, c || void 0));
	}
	let a = e.pathRotation;
	return a && (i += (i && " ") + Mc("rotate", a)), n ? n(t, i) : i || "none";
}
var Ac, jc, Mc, Nc, Pc = o((() => {
	Sc(), Oc(), Ec(), ec(), Ac = {
		x: "translateX",
		y: "translateY",
		z: "translateZ",
		transformPerspective: "perspective"
	}, jc = {}, Mc = (e, t, n = xc(t, Tc[e])) => (jc[e] || (jc[e] = (Ac[e] || e) + "(")) + n + ")", Nc = (e, t) => (typeof t == "number" ? t : parseFloat(t)) === +!!e.startsWith("scale");
})), Fc, Ic = o((() => {
	Fc = ([e, t, n, r]) => `cubic-bezier(${e}, ${t}, ${n}, ${r})`;
})), Lc, Rc = o((() => {
	Ic(), Lc = {
		linear: "linear",
		ease: "ease",
		easeIn: "ease-in",
		easeOut: "ease-out",
		easeInOut: "ease-in-out",
		circIn: /*@__PURE__*/ Fc([
			0,
			.65,
			.55,
			1
		]),
		circOut: /*@__PURE__*/ Fc([
			.55,
			0,
			1,
			.45
		]),
		backIn: /*@__PURE__*/ Fc([
			.31,
			.01,
			.66,
			-.59
		]),
		backOut: /*@__PURE__*/ Fc([
			.33,
			1.53,
			.69,
			.99
		])
	};
})), zc, Bc = o((() => {
	zc = /* @__PURE__ */ new Set([
		"opacity",
		"clipPath",
		"filter",
		"transform"
	]);
})), Vc, Hc, Uc = o((() => {
	Vc = /^(?:oklch|oklab|lab|lch|color|color-mix|light-dark)\(/, Hc = (e) => e.some((e) => typeof e == "string" && Vc.test(e));
})), Wc, Gc = o((() => {
	Wc = ({ mixer: e, keyframes: t }) => e && typeof t[0] != "number" && t.some((n, r) => r && e(t[r - 1], n));
}));
// node_modules/motion-dom/dist/es/animation/waapi/supports/waapi.mjs
function Kc(e, t) {
	let { onUpdate: n, transformTemplate: r } = e.motionValue.owner.getProps();
	return !n && !e.hasOnUpdate && (!t || !r) && e.type !== "inertia" && !Wc(e);
}
function qc(e) {
	let { motionValue: t, name: n, repeatDelay: r, repeatType: i, damping: a, keyframes: o } = e, s = !!(n && zc.has(n));
	if (!s && !(n && Jc.has(n))) return !1;
	let c = t?.owner?.current;
	return !(c instanceof HTMLElement) && !(c instanceof SVGElement) ? !1 : Yc() && (s || Hc(o)) && !r && i !== "mirror" && a !== 0 && Kc(e, n === "transform");
}
var Jc, Yc, Xc = o((() => {
	F(), Bc(), Uc(), Gc(), Jc = /* @__PURE__ */ new Set([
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
	]), Yc = () => !Gt.useManualTiming && Object.hasOwnProperty.call(Element.prototype, "animate");
})), Zc, Qc = o((() => {
	Ss(), Zc = /*@__PURE__*/ xs(() => {
		try {
			document.createElement("div").animate({ opacity: 0 }, { easing: "linear(0, 1)" });
		} catch {
			return !1;
		}
		return !0;
	}, "linearEasing");
}));
// node_modules/motion-dom/dist/es/animation/waapi/transforms/TransformAnimation.mjs
function $c(e) {
	let t = pl(e);
	return (vl(t, "transform") || "none") === "none" && !vl(t, "pathRotation") && !t.projection?.isProjecting() && Kc(e, !0);
}
function el(e, t) {
	let { startTime: n, calculatedDuration: r, resolvedDuration: i, totalDuration: a, options: o } = e, { speed: s } = e, { keyframes: c, repeat: l, repeatType: u, repeatDelay: d, type: f, delay: p } = o, m = Ht(2, il, Math.ceil(r / 10)), { ease: h, times: g } = o, _ = g || Da(c), v;
	if (!(i < 1e400) || !s || u === "mirror" || t && l || _.length !== c.length || _[0] || _[_.length - 1] !== 1 || _.some((e, t) => t && e <= _[t - 1])) return;
	if (f === Aa) h ?? (h = "easeInOut"), v = _.slice(1).map((e, t) => dl(Ln(h) ? h[t] || "linear" : h, m));
	else {
		let t = parseFloat(c[0]), n = parseFloat(c[1]) - t;
		if (!(Math.abs(n) > 0)) return;
		_ = [0, 1], v = [ir((i) => (parseFloat(e.sampleTime(p + i * r, !0)) - t) / n, m + 1, 1)];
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
function tl(e) {
	let t = pl(e.options), n = ml(t.current) || nl(t);
	return n.tracks.add(e), n;
}
function nl(e) {
	let t = e.current, n = /* @__PURE__ */ new Set(), r = {}, i = [], a = [], o = /* @__PURE__ */ new Set(), s = /* @__PURE__ */ new Map(), c, l = () => de(!0), u = (e) => {
		clearTimeout(c), e === void 0 || (c = setTimeout(l, e));
	}, d, f, p, m = 0, h = 0, g = !1, _ = !1, v, y = !1, b = !1, x = !1, S = !1, C = !1, w = -1e400, T = (e) => {
		for (let t of n) if (t.name === e) return !0;
	}, ee = () => {
		let n = {}, r;
		for (let t of Qs) {
			let i = vl(e, t);
			i !== void 0 && (r = n[t] = i);
		}
		o.forEach((n) => {
			let r = vl(e, n);
			r !== void 0 && Qn(t, n, r);
		}), r !== void 0 && Qn(t, "transform", kc(n, {}));
	}, E = (e = !0) => {
		e && ee(), clearTimeout(c), v?.(), d = void 0, f && (f.onfinish = f.oncancel = null, f.cancel(), f = p = void 0, O.isScrolling = !1, eo(O, !1));
	}, te = (t) => {
		let s = {};
		r = {}, a = [];
		for (let e of n) {
			let { name: n } = e;
			s[n] = e, $s.has(n) || (a.push(n), o.add(n), gl(e) && (r[n] = e.sampleAt(t)));
		}
		return i = Qs.filter((n) => {
			let i = s[n];
			if (i && !gl(i)) return !0;
			let a = r[n] = i ? i.sampleAt(t) : vl(e, n);
			return a !== void 0 && !Nc(n, a);
		}), s;
	}, ne = () => {
		let e = i.length ? { transform: [] } : {};
		for (let t of a) e[t] = [];
		return e;
	}, re = (e, n) => {
		let r = er(t, e, n);
		return r.oncancel = () => f === r && fe(), f || eo(O, !0), f = r;
	}, ie = (e, t) => {
		let n = {}, o, s = !1, c = [], l = i.concat(a), u = {};
		for (let r of l) {
			let i = e[r];
			if (!i || gl(i)) continue;
			let a = el(i, t);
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
		if (c.sort(fl), g.every((e) => e[5].length === c.length)) {
			let e = [], t = ne(), i = !0;
			for (let a = 0; a < c.length; a++) {
				let o = {}, s;
				for (let e of l) {
					let c = n[e], l = c ? c[6][a] : r[e];
					c && l !== c[6][a + 1] && (s && s !== c[7][a] && (i = !1), s = c[7][a]), t[e] ? t[e].push(l) : o[e] = l;
				}
				t.transform?.push(U(o)), a < c.length - 1 && e.push(s || "linear");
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
		let w = Math.max(32 * h / f, 2 * C / il), T = [], ee = [], E = ne(), te = (t, i, a) => {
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
			E.transform?.push(U(o)), T.push(t);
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
			if (i && !gl(i)) {
				let { delay: e, velocity: t, times: r, keyframes: a } = i.options;
				n.push(i.plan, i.startTime, i.speed, e, t, r + "", a.length, ...a);
			} else n.push(r[t]);
		}
		let o;
		if (xl && Sl(xl[0], n)) [, o, y] = xl;
		else {
			if (o = ie(e), !o) return o;
			xl || L.postRender(() => xl = void 0), xl = [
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
			gl(e) || (c.push(e), o = Math.min(o, _l(e)));
		}
		if (!(o < 1e400)) return;
		let l = o - t, u = Math.max(sl, l / il);
		for (let e = t; e < o; e += u) s.push(e);
		s.push(o);
		for (let e of c) {
			let { startTime: n, speed: r, resolvedDuration: i, options: a } = e, { delay: c, repeat: l, repeatType: u } = a;
			if (!l || u !== "loop") continue;
			let d = n + c / r, f = i / r;
			for (let e = d + f * Math.ceil((t - d) / f); e < o; e += f) e > t && s.push(e, e + .01);
		}
		s.sort(fl);
		let d = (t, n) => {
			let i = e[t];
			return i && !gl(i) ? i.sampleAt(n) : r[t];
		}, f = ne();
		for (let e of s) {
			let t = {};
			for (let n of i) t[n] = d(n, e);
			f.transform?.push(U(t));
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
			gl(t)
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
				let c = Math.floor((i - wl) / wl) * wl - e;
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
		return f !== 1 && (C.playbackRate = f), C.startTime = I.now() + m, o < 1e400 && (C.onfinish = l), !0;
	}, ce = (e) => {
		s.clear();
		let t = ie(te(I.now()), !0);
		if (E(!1), !t) return t === null ? ee() : fe(!0);
		let n = t[6];
		n.offset = t[5], n.easing = t[7];
		let r = re(n, {
			duration: 1e3,
			fill: "both"
		});
		r.timeline = e.timeline, e.onAttach ? e.onAttach(r) : r.play(), p = r, O.isScrolling = !0, Io(O);
	}, D = () => !n.size && (S = !0, Io(O), ml(t) === O && Ya.delete(t), O.isJS || E(), !0), le = () => {
		let t = I.now();
		if (O.isJS || (O.isFinishing = !0, n.forEach((n) => {
			if (n.state !== "running" || n.scrollTimeline) return;
			let { speed: i } = n;
			(i > 0 ? _l(n) <= t + 1 : i < 0 && n.at(t) <= 1) && (n.complete(), r[n.name] = vl(e, n.name), s.has(n) || (g = !0));
		}), O.isFinishing = !1), _ = !1, S || (n.forEach((e) => hl(e) && n.delete(e)), D())) return;
		let i = !1;
		for (let e of n) {
			let { scrollTimeline: t } = e;
			if (!e.canAccelerate || i !== !1 && t !== i) return fe(!0);
			i = t;
		}
		if (!i && Po(O)) return fe(!0);
		O.isJS && (O.isJS = !1, g = !0);
		let a = g, o = C, c = b && f;
		if (g = C = b = !1, i) return ce(i);
		if (x || (x = !!c), !c && (a || x || !rl.retime?.(n, s, f, d, m, h, u, t, o))) {
			if (o) {
				if (t - w < cl) return fe();
				w = t;
			}
			if (!se(t)) return fe(!0);
		} else if (d !== void 0 && !o) return;
		ue(t), n.forEach((e) => gl(e) && e.sync());
	}, ue = (e) => {
		if (v?.(), !f || !y) return;
		let t = 1e400, r = 0;
		for (let i of n) {
			if (gl(i) || i.speed <= 0) continue;
			let n = _l(i);
			n > e + 1 && (t = Math.min(t, n)), r = Math.max(r, n);
		}
		t < r - 1 && (v = ol(t, e, () => {
			let e = _;
			de(!1), b = !e;
		}));
	}, de = (e, t) => {
		S || (b = !1, g || (g = e), C || (C = !!t), _ || (_ = !0, Gn.isProcessing ? L.render(le, !1, !0) : Tl(le)));
	}, fe = (e) => {
		if (!(O.isJS || S)) return n.forEach((t) => {
			t.isAccelerated() && t.sync(), e || (t.canAccelerate = !1);
		}), O.isJS = !0, s.clear(), E(), n.forEach((e) => hl(e) || e.parent.js?.start()), n.forEach((e) => e.scrollTimeline && e.observe()), !0;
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
			hl(e) && n.delete(e), D() || de(!0);
		},
		check() {
			if (!O.isJS) {
				for (let t in r) if (vl(e, t) !== r[t] && !T(t)) return de(!0, !0);
			}
		}
	};
	return Ya.set(t, O), O;
}
var rl, il, al, ol, sl, cl, ll, ul, dl, fl, pl, ml, hl, gl, _l, vl, U, yl, bl, xl, Sl, Cl, wl, Tl, El = o((() => {
	F(), Jr(), Kn(), Yn(), Pc(), ec(), Ma(), nr(), Ic(), Rc(), Xc(), tr(), Bc(), ar(), Qc(), zo(), Za(), rl = {}, il = 50, al = /* @__PURE__ */ new Map(), ol = (e, t, n) => {
		e = Math.ceil(e);
		let r = al.get(e);
		if (!r) {
			let n = r = /* @__PURE__ */ new Set();
			al.set(e, r), setTimeout(() => {
				al.delete(e), n.forEach((e) => e());
			}, e - t);
		}
		return r.add(n), () => r.delete(n);
	}, sl = 16, cl = 100, ll = /* @__PURE__ */ new WeakMap(), ul = (e, t) => {
		let n = ll.get(e);
		return n?.[0] !== t && ll.set(e, n = [t, ir(e, t + 1, 1)]), n[1];
	}, dl = (e, t) => {
		if (zn(e)) return Fc(e);
		let n = typeof e == "string" && Lc[e];
		return n && n[0] !== "c" ? n : ul(Un(e), t);
	}, fl = (e, t) => e - t, pl = (e) => e.motionValue.owner, ml = (e) => Ya.get(e), hl = ({ state: e }) => e === "idle" || e === "finished", gl = (e) => !e.scrollTimeline && (e.parent.holdTime !== null || !e.speed), _l = (e) => e.startTime + ((e.options.delay || 0) + e.totalDuration) / e.speed, vl = (e, t) => {
		let n = e.getValue(t);
		return n ? n.get() : e.latestValues?.[t];
	}, U = (e) => {
		let t = "";
		for (let n in e) t += Mc(n, e[n]) + " ";
		return t || "none";
	}, yl = {
		canAccelerate: $c,
		join: tl
	}, bl = (e, t, n) => (e !== "pathRotation" && $s.has(e) || n && e !== "transform" && zc.has(e)) && t.owner?.current instanceof HTMLElement && Yc() && Zc() ? yl : void 0, Sl = (e, t) => e.length === t.length && e.every((e, n) => e === t[n]), wl = 100, Tl = (e) => {
		Cl || queueMicrotask(() => {
			let e = Cl;
			Cl = void 0, e.forEach((e) => e());
		}), (Cl || (Cl = [])).push(e);
	};
}));
// node_modules/motion-dom/dist/es/animation/waapi/easing/map-easing.mjs
function Dl(e, t) {
	if (e) return typeof e == "function" ? Zc() ? ir(e, t) : "ease-out" : zn(e) ? Fc(e) : Array.isArray(e) ? e.map((e) => Dl(e, t) || Lc.easeOut) : Lc[e];
}
var Ol = o((() => {
	F(), Qc(), ar(), Ic(), Rc();
}));
// node_modules/motion-dom/dist/es/animation/generators/utils/is-generator.mjs
function kl(e) {
	return typeof e == "function" && "applyToOptions" in e;
}
// node_modules/motion-dom/dist/es/animation/utils/calc-child-stagger.mjs
function Al(e, t, n, r = 0, i = 1, a) {
	let o = typeof n == "function";
	if (!o && !r) return 0;
	let s = (a || jl(e)).indexOf(t), c = e.size;
	return o ? n(s, c) : i === 1 ? s * r : (c - 1 - s) * r;
}
var jl, Ml = o((() => {
	jl = (e) => Array.from(e).sort((e, t) => e.sortNodePosition(t));
}));
// node_modules/motion-dom/dist/es/value/index.mjs
function Nl(e, t) {
	return new Ll(e, t);
}
var Pl, Fl, Il, Ll, Rl = o((() => {
	F(), Yn(), Jr(), Pl = 30, Fl = (e) => !isNaN(parseFloat(e)), Il = { current: void 0 }, Ll = class {
		constructor(e, t = {}) {
			this.canTrackVelocity = null, this.hasAnimated = !1, this.setCurrent(e), this.owner = t.owner;
		}
		setCurrent(e) {
			this.current = e, this.updatedAt = I.now(), this.canTrackVelocity === null && e !== void 0 && (this.canTrackVelocity = Fl(this.current));
		}
		setPrevFrameValue(e = this.current) {
			this.prevFrameValue = e, this.prevUpdatedAt = this.updatedAt;
		}
		onChange(e) {
			return this.on("change", e);
		}
		on(e, t) {
			var n;
			return e === "change" ? (this.addChangeSubscriber(t), () => this.removeChangeSubscriber(t)) : ((n = this.events || (this.events = {}))[e] || (n[e] = new on())).add(t);
		}
		addChangeSubscriber(e) {
			var t;
			if (!this.events?.change && !this.changeSubscriber) this.changeSubscriber = e;
			else {
				let n = (t = this.events || (this.events = {})).change || (t.change = new on());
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
			t && (this.updatedAt = I.now(), this.stop()), this.updateAndNotify(e), this.prev = e, this.prevUpdatedAt = this.prevFrameValue = void 0, this.stopPassiveEffect?.();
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
			let t = I.now(), n = this.prev = this.current;
			if (this.updatedAt !== t && (this.prevFrameValue = n, this.prevUpdatedAt = this.updatedAt), this.current = e, this.updatedAt = t, this.canTrackVelocity === null && e !== void 0 && (this.canTrackVelocity = Fl(e)), e !== n && (this.dirty(), this.dependents)) for (let e of this.dependents) e.dirty();
		}
		get() {
			Il.current?.push(this);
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
			let e = I.now();
			if (!this.canTrackVelocity || this.prevFrameValue === void 0 || e - this.updatedAt > Pl) return 0;
			let t = Math.min(this.updatedAt - this.prevUpdatedAt, Pl), { current: n, prevFrameValue: r } = this;
			return dn(typeof n == "number" && typeof r == "number" ? n - r : parseFloat(n) - parseFloat(r), t);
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
})), zl, Bl = o((() => {
	ea(), zl = (e, t) => t !== "zIndex" && !!(typeof e == "number" || Array.isArray(e) || typeof e == "string" && ($i.test(e) || e === "0") && !e.startsWith("url("));
}));
// node_modules/motion-dom/dist/es/animation/utils/can-animate.mjs
function Vl(e) {
	let t = e[0];
	if (e.length === 1) return !0;
	for (let n = 0; n < e.length; n++) if (e[n] !== t) return !0;
}
function Hl(e, t, n, r) {
	let i = e[0];
	if (i === null) return !1;
	if (t === "display" || t === "visibility") return !0;
	let a = e[e.length - 1], o = zl(i, t), s = zl(a, t);
	return !o || !s ? !1 : Vl(e) || (n === "spring" || kl(n)) && r;
}
var Ul = o((() => {
	Bl();
})), Wl, Gl, Kl, ql, Jl, Yl = o((() => {
	ec(), Wl = {
		type: "spring",
		stiffness: 500,
		damping: 25,
		restSpeed: 10
	}, Gl = (e) => ({
		type: "spring",
		stiffness: 550,
		damping: e === 0 ? 2 * Math.sqrt(550) : 30,
		restSpeed: 10
	}), Kl = {
		type: "keyframes",
		duration: .8
	}, ql = {
		type: "keyframes",
		ease: [
			.25,
			.1,
			.35,
			1
		],
		duration: .3
	}, Jl = (e, { keyframes: t }) => t.length > 2 ? Kl : $s.has(e) ? e.startsWith("scale") ? Gl(t[1]) : Wl : ql;
}));
// node_modules/motion-dom/dist/es/animation/utils/resolve-transition.mjs
function Xl(e, t) {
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
function Zl(e, t) {
	let n = e?.[t] ?? e?.default ?? e;
	return n === e ? n : Xl(n, e);
}
var Ql = o((() => {}));
// node_modules/motion-dom/dist/es/animation/utils/is-transition-defined.mjs
function $l(e) {
	for (let t in e) if (!eu.has(t)) return !0;
	return !1;
}
var eu, tu = o((() => {
	eu = /* @__PURE__ */ new Set([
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
function nu(e) {
	e.duration = 0, e.type = "keyframes";
}
// node_modules/motion-dom/dist/es/animation/utils/resolved-options.mjs
function ru(e) {
	e.autoplay ?? (e.autoplay = !0), e.delay ?? (e.delay = 0), e.type ?? (e.type = "keyframes"), e.repeat ?? (e.repeat = 0), e.repeatDelay ?? (e.repeatDelay = 0), e.repeatType ?? (e.repeatType = "loop");
}
var iu = o((() => {}));
// node_modules/motion-dom/dist/es/animation/animate/multi-value.mjs
function au(e, t) {
	if (e === t) return !0;
	let n = 0;
	for (let r in e) {
		if (r !== "delay" && r !== "times" && !fu(e[r], t[r])) return !1;
		n++;
	}
	for (let e in t) n--;
	return n === 0;
}
function W(e, t, n, r) {
	let i = {
		ease: "easeOut",
		...t,
		name: e,
		element: r,
		hasOnUpdate: !!t.onUpdate
	};
	i.onUpdate = i.onComplete = i.velocity = void 0, $l(t) || Object.assign(i, Jl(e, { keyframes: n })), i.duration && (i.duration = cn(i.duration)), i.repeatDelay && (i.repeatDelay = cn(i.repeatDelay));
	let a = i.type === !1 || i.duration === 0 && !i.repeatDelay, o = !!(Gt.instantAnimations || Gt.skipAnimations || r?.shouldSkipAnimations || t.skipAnimations);
	return (a || o) && nu(i), i.allowFlatten = !t.type && !t.ease, ru(i), {
		transition: t,
		base: i,
		isInstant: a,
		isSkipped: o,
		isLong: n.length > 2,
		target: n[1]
	};
}
function ou(e) {
	if (!("ease" in e)) {
		let { ease: t } = e.base;
		e.ease = Ln(t) ? t : Un(t);
	}
	return e.ease;
}
function su(e, t, n, r, i) {
	let a = e.plans || (e.plans = {}), o = a[t];
	return o && au(o.transition, n) && o.isLong === r.length > 2 && (o.target === r[1] || o.target !== 0 && r[1] !== 0) && o.base.element?.shouldSkipAnimations === i?.shouldSkipAnimations || (o = a[t] = W(t, n, r, i)), o;
}
function cu(e, t) {
	let { type: n, repeat: r = 0, repeatType: i, pseudoElement: a } = e, { duration: o = 300 } = e;
	if (kl(n)) Zc() && ({duration: o, ease: t} = n.applyToOptions({ ...e }));
	else if (n !== Aa) return !1;
	let s = Dl(t === "anticipate" || t === "backInOut" || t === "circInOut" ? Un(t) : t, o), c = Array.isArray(s);
	return [{
		duration: o,
		easing: c ? "linear" : s,
		fill: "both",
		iterations: r + 1,
		direction: i === "reverse" ? "alternate" : "normal",
		pseudoElement: a
	}, c ? s : void 0];
}
function lu(e, t) {
	let n = [...e];
	if (n[0] === null) {
		let e = t.get();
		n[0] = e ?? n[n.length - 1], e === void 0 && t.set(n[0]);
	}
	return Zs(n), n;
}
function uu(e, t) {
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
		let n = lr(e, r, Fr);
		t[a] = {
			ease: n.ease,
			duration: cn(n.duration),
			type: Aa,
			curve: i
		};
	}
	Object.assign(e, t[a]);
}
function du(e, t, n, r, i) {
	let { options: a } = e, o = (r, o) => {
		let { name: s, type: c, velocity: l, delay: u } = a, d = Hl(r, s, c, l);
		if (d || ((Gt.instantAnimations || !u) && e.update(rr(r, a, o)), r[0] = r[r.length - 1], nu(a), a.repeat = 0), a.finalKeyframe = o, a.keyframes = r, i && d && uu(a, i), d && !e.composition && qc(a)) {
			Na(a, Aa);
			let { plan: r } = e, i = a.type === Aa ? r.waapi ?? (r.waapi = cu(a, r.base.ease)) : cu(a, r.base.ease);
			if (e.isStopped || t.isStopped) return;
			if (i) try {
				return t.pool(e, n.owner.current, i);
			} catch {}
		}
		e.init();
	}, s = r && (r.KeyframeResolver || yc);
	if (s) {
		let t = new s(a.keyframes, o, a.name, n, r);
		e.resolver = t, t.scheduleResolve();
	} else o(lu(a.keyframes, n));
}
var fu, pu, mu = o((() => {
	F(), vs(), bc(), Ul(), Yl(), Ql(), tu(), iu(), Xc(), Qc(), Fa(), Ol(), Ma(), Ir(), ur(), Jr(), fu = (e, t) => e === t || Array.isArray(e) && Array.isArray(t) && e.length === t.length && e.every((e, n) => e === t[n]), pu = (e, t, n, r, i = {}, a, o, s, c) => (l) => {
		let u = e || {}, d = Zl(i, t) || {}, f = Array.isArray(r) ? r : [null, r], p = su(u, t, d, f, o), { base: m } = p, h = p.isSkipped ? 0 : -((i.elapsed || 0) - cn(d.delay || i.delay || 0));
		if (m.from !== void 0 && (f[0] = m.from), (p.isSkipped || p.isInstant && !h) && !c && n.get() !== void 0) {
			let e = rr(f, d);
			if (e !== void 0) {
				L.update(() => {
					n.set(e), d.onUpdate?.(e), l(), d.onComplete?.();
				});
				return;
			}
		}
		let g = "velocity" in d ? d.velocity : n.getVelocity(), _ = a?.(t, n, s), v = u.animation || (u.animation = new ds(m.driver)), y = v.options;
		m.autoplay === !1 && (y.autoplay = !1), y.startTime ?? (y.startTime = m.startTime);
		let b = c || m.isSync ? void 0 : o, x = {
			...m,
			element: b,
			ease: _ ? m.ease : ou(p),
			keyframes: f,
			times: d.times,
			delay: h,
			velocity: g,
			motionValue: n
		}, { type: S } = x, C = _ && (S === "spring" || S === Fr) && !g && (u.springs || (u.springs = {})), w = v.add(x, n, p, l);
		return w.composition = _, du(w, v, n, b, C), e || v.start(), w;
	};
}));
// node_modules/motion-dom/dist/es/animation/utils/css-variables-conversion.mjs
function hu(e) {
	let t = _u.exec(e);
	if (!t) return [,];
	let [, n, r, i] = t;
	return [`--${n ?? r}`, i];
}
function gu(e, t, n = 1) {
	let [r, i] = hu(e);
	if (!r) return;
	let a = window.getComputedStyle(t).getPropertyValue(r);
	if (a) {
		let e = a.trim();
		return qt(e) ? parseFloat(e) : e;
	}
	return ri(i) ? gu(i, t, n + 1) : i;
}
var _u, vu = o((() => {
	F(), ai(), _u = /^var\(--(?:([\w-]+)|([\w-]+), ?([a-zA-Z\d ()%#.,-]+))\)/u;
})), yu, bu = o((() => {
	mu(), El(), yu = (e, t, n, r, i, a) => pu(void 0, e, t, n, r, bl, i, !1, a);
})), xu, Su = o((() => {
	ec(), xu = /* @__PURE__ */ new Set([
		"width",
		"height",
		"top",
		"left",
		"right",
		"bottom",
		...Qs
	]);
}));
// node_modules/motion-dom/dist/es/render/utils/resolve-variants.mjs
function Cu(e) {
	let t = [{}, {}];
	return e?.values.forEach((e, n) => {
		t[0][n] = e.get(), t[1][n] = e.getVelocity();
	}), t;
}
function wu(e, t, n, r) {
	let i = (t) => typeof t == "function" ? t(n === void 0 ? e.custom : n, ...Cu(r)) : t;
	return t = i(t), typeof t == "string" && (t = e.variants && e.variants[t]), i(t);
}
// node_modules/motion-dom/dist/es/render/utils/resolve-dynamic-variants.mjs
function Tu(e, t, n) {
	return wu(e.getProps(), t, n, e);
}
var Eu, Du = o((() => {
	Eu = (e, t) => t === "exit" ? e.presenceContext?.custom : void 0;
})), Ou, ku = o((() => {
	Ou = (e) => Array.isArray(e);
}));
// node_modules/motion-dom/dist/es/render/utils/setters.mjs
function Au(e, t, n) {
	e.hasValue(t) ? e.getValue(t).set(n) : e.addValue(t, Nl(n));
}
function ju(e) {
	return Ou(e) ? e[e.length - 1] || 0 : e;
}
function Mu(e, t) {
	let { transitionEnd: n = {}, transition: r = {}, ...i } = Tu(e, t) || {};
	i = {
		...i,
		...n
	};
	for (let t in i) Au(e, t, ju(i[t]));
}
var Nu = o((() => {
	Rl(), Du(), ku();
})), Pu, Fu = o((() => {
	Pu = (e) => !!(e && e.getVelocity);
}));
// node_modules/motion-dom/dist/es/value/will-change/is.mjs
function Iu(e) {
	return !!(Pu(e) && e.add);
}
var Lu = o((() => {
	Fu();
}));
// node_modules/motion-dom/dist/es/value/will-change/add-will-change.mjs
function Ru(e, t) {
	let n = e.getValue("willChange");
	if (Iu(n)) return n.add(t);
	if (!n && Gt.WillChange) {
		let n = new Gt.WillChange("auto");
		e.addValue("willChange", n), n.add(t);
	}
}
var zu = o((() => {
	F(), Lu();
})), Bu, Vu = o((() => {
	Bu = "data-framer-appear-id";
}));
// node_modules/motion-dom/dist/es/animation/optimized-appear/get-appear-id.mjs
function Hu(e) {
	return e.props[Bu];
}
var Uu = o((() => {
	Vu();
}));
// node_modules/motion-dom/dist/es/animation/interfaces/visual-element-target.mjs
function Wu({ protectedKeys: e, needsAnimating: t }, n) {
	let r = n in e && !t[n];
	return t[n] = !1, r;
}
function Gu(e, t, { delay: n = 0, transitionOverride: r, type: i } = {}) {
	let { transition: a, transitionEnd: o, ...s } = t, c = e.getDefaultTransition();
	a = a ? Xl(a, c) : c;
	let l = a?.reduceMotion, u = a?.skipAnimations;
	r && (a = r);
	let d = [], f = {}, p = {}, m = i && e.animationState?.getState()[i], h = a?.path;
	h && (h.animateValues ? h.animateValues((t) => e.getValue(t, e.latestValues[t] ?? 0), s, a, n, d) : h.animateVisualElement?.(e, s, a, n, d));
	for (let t in s) {
		let r = e.getValue(t, e.latestValues[t] ?? null), i = s[t];
		if (i === void 0 || m && Wu(m, t)) continue;
		let o = {
			delay: n,
			...Zl(m?.out[t] || a, t)
		};
		u && (o.skipAnimations = !0);
		let c = r.get();
		if (c !== void 0 && !r.isAnimating() && !Array.isArray(i) && i === c && !o.velocity) {
			L.update(() => r.set(i));
			continue;
		}
		let h = !1;
		if (Ku && window.MotionHandoffAnimation) {
			let n = Hu(e);
			if (n) {
				let e = window.MotionHandoffAnimation(n, t, L);
				e !== null && (o.startTime = e, h = !0);
			}
		}
		Ru(e, t);
		let g = l ?? e.shouldReduceMotion;
		r.run(pu(h ? p : f, t, r, i, g && xu.has(t) ? { type: !1 } : o, bl, e, !1, h));
		let _ = r.animation;
		_ && d.push(_);
	}
	if (f.animation?.start(), p.animation?.start(), o) {
		let t = () => L.update(() => Mu(e, o));
		d.length ? Promise.all(d).then(t) : t();
	}
	return d;
}
var Ku, qu = o((() => {
	Ql(), Su(), Nu(), zu(), Uu(), mu(), El(), Jr(), Ku = typeof window < "u";
}));
// node_modules/motion-dom/dist/es/animation/interfaces/visual-element-variant.mjs
function Ju(e, t, n = {}) {
	let r = Tu(e, t, Eu(e, n.type)), i = n.transitionOverride || (r?.transition ?? (e.getDefaultTransition() || {})), a = () => Promise.all(r ? Gu(e, r, n) : []), o = (r = 0) => {
		let { variantChildren: a } = e, { delayChildren: o = 0, staggerChildren: s, staggerDirection: c } = i, l = [], u = a && (typeof o == "function" || s) && jl(a);
		return a?.forEach((e) => {
			e.notify("AnimationStart", t), l.push(Ju(e, t, {
				...n,
				delay: r + (typeof o == "function" ? 0 : o) + Al(a, e, o, s, c, u || void 0)
			}).then(() => e.notify("AnimationComplete", t)));
		}), Promise.all(l);
	}, { when: s } = i;
	return s ? s === "beforeChildren" ? a().then(() => o()) : o().then(a) : Promise.all([a(), o(n.delay)]);
}
var Yu = o((() => {
	Du(), Ml(), qu();
}));
// node_modules/motion-dom/dist/es/animation/interfaces/visual-element.mjs
function Xu(e, t, n = {}) {
	return e.notify("AnimationStart", t), (Array.isArray(t) ? Promise.all(t.map((t) => Ju(e, t, n))) : typeof t == "string" ? Ju(e, t, n) : Promise.all(Gu(e, Tu(e, t, n.custom), n))).then(() => {
		e.notify("AnimationComplete", t);
	});
}
var Zu = o((() => {
	Du(), qu(), Yu();
})), Qu, $u = o((() => {
	Qu = {
		test: (e) => e === "auto",
		parse: (e) => e
	};
})), ed, G = o((() => {
	ed = (e) => (t) => t.test(e);
})), K, q, J = o((() => {
	$u(), ui(), Mi(), G(), K = [
		si,
		R,
		Oi,
		Di,
		Ai,
		ki,
		Qu
	], q = (e) => K.find(ed(e));
}));
// node_modules/motion-dom/dist/es/animation/keyframes/utils/is-none.mjs
function Y(e) {
	return typeof e == "number" ? e === 0 : e === null || e === "none" || e === "0" || P(e);
}
var td = o((() => {
	F();
}));
// node_modules/motion-dom/dist/es/animation/keyframes/utils/make-none-animatable.mjs
function nd(e, t, n) {
	let r = 0, i;
	for (; r < e.length && !i;) {
		let t = e[r];
		typeof t == "string" && !rd.has(t) && Ri(t) && (i = e[r]), r++;
	}
	if (i && n) for (let r of t) e[r] !== i && (e[r] = Ks(n, i));
}
var rd, id = o((() => {
	ea(), Xs(), rd = /* @__PURE__ */ new Set([
		"auto",
		"none",
		"0"
	]);
})), ad, od = o((() => {
	Su(), J(), vu(), ai(), bc(), td(), id(), uc(), ad = class extends yc {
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
			for (let t = 0; t < e.length; t++) if ($r(t ? e[t] : r)) return !1;
			return !0;
		}
		readKeyframes() {
			let { unresolvedKeyframes: e, element: t, name: n } = this;
			if (!t?.current) return;
			super.readKeyframes();
			for (let n = 0; n < e.length; n++) {
				let r = e[n];
				if (typeof r == "string" && (r = r.trim(), ri(r))) {
					let i = gu(r, t.current);
					i !== void 0 && (e[n] = i), n === e.length - 1 && (this.finalKeyframe = r);
				}
			}
			if (this.resolveNoneKeyframes(), !xu.has(n) || e.length !== 2) return;
			let [r, i] = e;
			if (typeof r == "number" && typeof i == "number") return;
			let a = q(r), o = q(i);
			if ($r(r) !== $r(i) && lc[n]) this.needsMeasurement = !0;
			else if (a !== o) {
				if (rc(a) && rc(o)) for (let t = 0; t < e.length; t++) {
					let n = e[t];
					typeof n == "string" && (e[t] = parseFloat(n));
				}
				else lc[n] && (this.needsMeasurement = !0);
			}
		}
		resolveNoneKeyframes() {
			let { unresolvedKeyframes: e, name: t } = this, n = [];
			for (let t = 0; t < e.length; t++) (e[t] === null || Y(e[t])) && n.push(t);
			n.length && nd(e, n, t);
		}
		measure() {
			let { element: e, name: t } = this;
			return lc[t](window.getComputedStyle(e.current), () => e.measureViewportBox());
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
})), sd, cd = o((() => {
	sd = /* @__PURE__ */ new WeakMap();
}));
// node_modules/motion-dom/dist/es/utils/is-html-element.mjs
function ld(e) {
	return Yt(e) && "offsetHeight" in e && !("ownerSVGElement" in e);
}
var ud = o((() => {
	F();
}));
// node_modules/motion-dom/dist/es/utils/is-svg-element.mjs
function dd(e) {
	return Yt(e) && "ownerSVGElement" in e;
}
var fd = o((() => {
	F();
}));
// node_modules/motion-dom/dist/es/scope/active.mjs
function pd(e) {
	return md.current?.add(e), e;
}
var md, hd, gd = o((() => {
	md = {}, hd = (e) => md.current ? md.current.bind(e) : e;
}));
// node_modules/motion-dom/dist/es/utils/resolve-elements.mjs
function _d(e, t, n) {
	if (e == null) return [];
	if (e instanceof EventTarget) return [e];
	if (typeof e == "string") {
		let r = t ? t.current : md.current?.root || document, i = n?.[e] ?? r.querySelectorAll(e);
		return i ? Array.from(i) : [];
	}
	return Array.from(e).filter((e) => e != null);
}
var vd = o((() => {
	gd();
})), yd, X, bd, xd, Sd = o((() => {
	yd = () => ({
		translate: 0,
		scale: 1,
		origin: 0,
		originPoint: 0
	}), X = () => ({
		x: yd(),
		y: yd()
	}), bd = () => ({
		min: 0,
		max: 0
	}), xd = () => ({
		x: bd(),
		y: bd()
	});
}));
// node_modules/motion-dom/dist/es/node/MotionNode.mjs
function Cd(e) {
	let t = Td.get(e);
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
		Td.set(e, t = n);
	}
	return t;
}
var wd, Td, Ed, Dd = o((() => {
	Jr(), Kn(), Sd(), Rl(), wd = {}, Td = /* @__PURE__ */ new Map(), Ed = class {
		constructor(e = L.render, t) {
			this.step = e, this.isSync = t, this.current = null, this.latestValues = {}, this.values = /* @__PURE__ */ new Map(), this.bindings = {}, this.pending = [], this.numPending = 0, this.batch = Cd(e);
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
					i && Gn.isProcessing ? n?.(t) : (r[e] = t, a?.call(this, e), n && this.schedule(n));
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
			return !n && t !== void 0 && (n = Nl(t ?? this.getDefaultValue?.(e), { owner: this }), this.addValue(e, n)), n;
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
			return xd();
		}
		getProps() {
			return wd;
		}
	};
})), Od, kd, Ad, jd, Md, Nd, Pd, Fd, Id, Ld = o((() => {
	Za(), Zn(), Bc(), Rs(), Pc(), ec(), Oc(), Mi(), Sc(), tr(), Od = (e, t, n) => {
		let r = e.shared || (e.shared = {});
		return r[t] || (r[t] = Object.assign(n(), { shared: !0 }));
	}, kd = /^(c[xy]|r[xy]?)$/, Ad = (e, t) => xc(e.latestValues[t], Dc[t] || (kd.test(t) ? R : void 0)), jd = {}, Md = (e, t, n) => {
		let r = Od(t, "transform", () => {
			let n = [], r = (e) => t.values?.get(e)?.isAnimating(), i = t.scheduleRender ? void 0 : n, { style: a } = e, o = e.ownerSVGElement !== void 0 && e.tagName !== "svg", s = () => {
				Ya.get(e)?.check();
				let { latestValues: c } = t;
				if (c.transform) return;
				let { transformTemplate: l } = t.getProps(), u = kc(c, l ? {} : jd, l, i), d = u === "none" && a.transform && a.transform !== "none" && n.some(r);
				a.transform = d ? "translateX(0px)" : u, d && t.schedule?.(s), o && (a.transformOrigin || (a.transformOrigin = "50% 50%"), a.transformBox || (a.transformBox = c.transformBox || t.getProps().style?.transformBox || "fill-box"));
			};
			return Object.assign(s, { keys: n });
		}), { keys: i } = r, a = n ? Qs.indexOf(n) : -1;
		if (a >= 0 && !i.includes(n)) {
			let e = i.length;
			for (; e && Qs.indexOf(i[e - 1]) > a;) e--;
			i.splice(e, 0, n);
		}
		return r;
	}, Nd = (e, t, n) => $s.has(n) ? Md(e, t, n) : n.startsWith("origin") ? Od(t, "origin", () => () => {
		e.style.transformOrigin = `${Ad(t, "originX") ?? "50%"} ${Ad(t, "originY") ?? "50%"} ${Ad(t, "originZ") ?? 0}`;
	}) : Pd(e, t, n), Pd = (e, t, n) => {
		let r = zc.has(n);
		return () => {
			if (!r) {
				let r = t.values?.get(n);
				r?.isAnimating() && Xa.mark?.(e, r);
			}
			Qn(e, n, Ad(t, n));
		};
	}, Fd = (e, t, n, r) => t.set(n, r, Nd(e, t, n)), Id = (e, t) => {
		if ($s.has(t)) return Ls(e, t);
		let n = getComputedStyle(e), r = Xn(t) ? n.getPropertyValue(t) : n[t];
		return typeof r == "string" && r.trim() || 0;
	};
}));
// node_modules/motion-dom/dist/es/render/dom/utils/camel-to-dash.mjs
function Rd(e) {
	return e.replace(/([A-Z])/g, (e) => `-${e.toLowerCase()}`);
}
var zd, Bd = o((() => {
	zd = [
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
function Vd(e, t) {
	if (!(t in e)) return !1;
	let n = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(e), t) || Object.getOwnPropertyDescriptor(e, t);
	return n && typeof n.set == "function";
}
var Hd, Ud = o((() => {
	Oc(), Sc(), Hd = (e, { latestValues: t }, n, r = n) => {
		let i = Vd(e, r);
		!i && (r.startsWith("data") || r.startsWith("aria")) && (r = Rd(r));
		let a = Dc[n] || Dc[r];
		return i ? () => {
			e[r] = xc(t[n], Dc[n]);
		} : () => {
			let i = xc(t[n], a);
			i == null ? e.removeAttribute(r) : e.setAttribute(r, String(i));
		};
	};
}));
// node_modules/motion-dom/dist/es/effects/svg/index.mjs
function Wd(e) {
	return e.replace(/^attr([A-Z])/, (e, t) => t.toLowerCase());
}
var Gd, Kd, qd, Jd, Yd = o((() => {
	Zn(), Bd(), ec(), Oc(), Ud(), Ld(), Gd = (e) => $s.has(e) || e.startsWith("origin") || Xn(e), Kd = (e, t, n) => {
		let { latestValues: r } = t;
		return n.startsWith("path") && !$s.has(n) ? n === "pathOffset" ? () => {
			e.setAttribute("pathLength", "1"), e.setAttribute("stroke-dashoffset", `${-r.pathOffset}`);
		} : Od(t, "dash", () => () => {
			let { pathLength: t = 1, pathSpacing: n } = r;
			e.setAttribute("pathLength", "1"), e.setAttribute("stroke-dasharray", `${t} ${n ?? 1 - Number(t)}`);
		}) : n.startsWith("attr") ? Hd(e, t, n, Wd(n)) : n === "d" ? () => {
			let t = r.d?.replace(/path\(|["')]/g, "");
			t === void 0 ? e.removeAttribute(n) : e.setAttribute(n, t);
		} : (Gd(n) || n in e.style && (n !== "offset" || e.tagName !== "stop") ? Nd : Hd)(e, t, n);
	}, qd = (e, t, n, r) => t.set(n, r, Kd(e, t, n)), Jd = (e, t) => $s.has(t) ? Dc[t]?.default || 0 : Xn(t) || zd.includes(t) ? Id(e, t) || e.getAttribute(Rd(t)) || 0 : (t = Wd(t), e.getAttribute(Rd(t)) ?? e.getAttribute(t) ?? void 0);
}));
// node_modules/motion-dom/dist/es/projection/geometry/conversion.mjs
function Xd({ top: e, left: t, right: n, bottom: r }) {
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
function Zd({ x: e, y: t }) {
	return {
		top: t.min,
		right: e.max,
		bottom: t.max,
		left: e.min
	};
}
function Qd(e, t) {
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
function $d(e, t) {
	return Xd(Qd(e.getBoundingClientRect(), t));
}
var ef = o((() => {})), tf, nf, rf = o((() => {
	Wr(), tf = /* @__PURE__ */ Hr(queueMicrotask, !1), nf = tf.schedule;
}));
// node_modules/motion-dom/dist/es/frameloop/flush-frame.mjs
function af() {
	let e = I.now();
	Gn.delta = Ht(0, 1e3 / 60, e - Gn.timestamp), Gn.timestamp = e, Gn.isProcessing = !0, qr.update.process(Gn), qr.preRender.process(Gn), qr.render.process(Gn), Gn.isProcessing = !1;
}
var of = o((() => {
	F(), Jr(), Kn(), Yn();
})), sf, cf = o((() => {
	sf = {};
})), lf, uf = o((() => {
	lf = {
		value: null,
		addProjectionMetrics: null,
		countProjection: void 0
	};
}));
// node_modules/motion-dom/dist/es/utils/delay.mjs
function df(e, t) {
	let n = I.now();
	e = hd(e);
	let r = ({ timestamp: i }) => {
		let a = i - n;
		a >= t && (Kr(r), e(a - t));
	};
	return L.setup(r, !0), pd(() => Kr(r));
}
var ff = o((() => {
	Yn(), gd(), Jr();
}));
// node_modules/motion-dom/dist/es/utils/is-ref-object.mjs
function pf(e) {
	return e && typeof e == "object" && Object.prototype.hasOwnProperty.call(e, "current");
}
// node_modules/motion-dom/dist/es/utils/is-svg-svg-element.mjs
function Z(e) {
	return dd(e) && e.tagName === "svg";
}
var mf = o((() => {
	fd();
}));
// node_modules/motion-dom/dist/es/value/utils/resolve-motion-value.mjs
function hf(e) {
	return Pu(e) ? e.get() : e;
}
var gf = o((() => {
	Fu();
})), _f, vf = o((() => {
	_f = [
		"borderTopLeftRadius",
		"borderTopRightRadius",
		"borderBottomRightRadius",
		"borderBottomLeftRadius"
	];
})), yf, bf = o((() => {
	yf = (e) => typeof e == "number" ? e : parseFloat(e);
}));
// node_modules/motion-dom/dist/es/projection/utils/has-transform.mjs
function xf(e) {
	return e === void 0 || e === 1;
}
function Sf({ scale: e, scaleX: t, scaleY: n }) {
	return !xf(e) || !xf(t) || !xf(n);
}
function Cf(e) {
	return Sf(e) || Tf(e) || wf(e);
}
function wf(e) {
	return e.z || e.rotate || e.rotateX || e.rotateY || e.rotateZ || e.skewX || e.skewY;
}
function Tf(e) {
	return Ef(e.x) || Ef(e.y);
}
function Ef(e) {
	return e && e !== "0%";
}
var Df, Of = o((() => {
	Df = [
		"rotate",
		"rotateX",
		"rotateY",
		"rotateZ",
		"skewX",
		"skewY"
	];
}));
// node_modules/motion-dom/dist/es/projection/animation/mix-values.mjs
function kf(e, t, n, r, i, a) {
	i ? (e.opacity = z(0, n.opacity ?? 1, Nf(r)), e.opacityExit = z(t.opacity ?? 1, 0, Pf(r))) : a && (e.opacity = z(t.opacity ?? 1, n.opacity ?? 1, r));
	for (let i = 0; i < _f.length; i++) {
		let a = _f[i], o = Af(t, a), s = Af(n, a);
		(o !== void 0 || s !== void 0) && (o || (o = 0), s || (s = 0), o === 0 || s === 0 || Mf(o) === Mf(s) ? (e[a] = Math.max(z(yf(o), yf(s), r), 0), (Oi.test(s) || Oi.test(o)) && (e[a] += "%")) : e[a] = s);
	}
	for (let i = 0; i < Df.length; i++) {
		let a = Df[i];
		(t[a] || n[a]) && (e[a] = z(t[a] || 0, n[a] || 0, r));
	}
}
function Af(e, t) {
	return e[t] === void 0 ? e.borderRadius : e[t];
}
function jf(e, t, n) {
	return (r) => r < e ? 0 : r > t ? 1 : n(rn(e, t, r));
}
var Mf, Nf, Pf, Ff = o((() => {
	B(), Mi(), F(), vf(), bf(), Of(), Mf = (e) => typeof e == "number" || R.test(e), Nf = /*@__PURE__*/ jf(0, .5, An), Pf = /*@__PURE__*/ jf(.5, .95, $t);
})), If, Lf, Rf = o((() => {
	F(), Ir(), If = (e, t, { x: n, y: r }) => {
		let i = e * e + t * t;
		return i < 1 ? 0 : -1e3 * (n * e + r * t) / i;
	}, Lf = (e, t = 300) => {
		let n = Ht(.25, 2, t / 300), { stiffness: r, damping: i } = gr({
			...e,
			duration: e.duration && cn(e.duration)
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
function zf(e, t) {
	e.min = t.min, e.max = t.max;
}
function Bf(e, t) {
	zf(e.x, t.x), zf(e.y, t.y);
}
function Vf(e, t) {
	e.translate = t.translate, e.scale = t.scale, e.originPoint = t.originPoint, e.origin = t.origin;
}
// node_modules/motion-dom/dist/es/projection/geometry/delta-apply.mjs
function Q(e, t, n) {
	return n + t * (e - n);
}
function Hf(e, t, n, r, i) {
	return i !== void 0 && (e = Q(e, i, r)), Q(e, n, r) + t;
}
function Uf(e, t = 0, n = 1, r, i) {
	e.min = Hf(e.min, t, n, r, i), e.max = Hf(e.max, t, n, r, i);
}
function Wf(e, { x: t, y: n }) {
	Uf(e.x, t.translate, t.scale, t.originPoint), Uf(e.y, n.translate, n.scale, n.originPoint);
}
function Gf(e, t, n, r = !1) {
	let i = n.length;
	if (!i) return;
	t.x = t.y = 1;
	let a, o;
	for (let s = 0; s < i; s++) a = n[s], o = a.projectionDelta, a.options.visualElement?.props.style?.display !== "contents" && (r === !0 && a.options.layoutScroll && a.scroll && a !== a.root && (Kf(e.x, -a.scroll.offset.x), Kf(e.y, -a.scroll.offset.y)), o && (t.x *= o.x.scale, t.y *= o.y.scale, Wf(e, o)), r && (r.path?.[s] || r) !== a && Cf(a.latestValues) && Yf(e, a.latestValues, a.layout?.layoutBox));
	t.x < Zf && t.x > Xf && (t.x = 1), t.y < Zf && t.y > Xf && (t.y = 1);
}
function Kf(e, t) {
	e.min += t, e.max += t;
}
function qf(e, t, n, r, i = .5) {
	Uf(e, t, n, z(e.min, e.max, i), r);
}
function Jf(e, t) {
	return typeof e == "string" ? parseFloat(e) / 100 * (t.max - t.min) : e;
}
function Yf(e, t, n) {
	let r = n ?? e;
	qf(e.x, Jf(t.x, r.x), t.scaleX, t.scale, t.originX), qf(e.y, Jf(t.y, r.y), t.scaleY, t.scale, t.originY);
}
var Xf, Zf, Qf = o((() => {
	B(), Of(), Xf = .999999999999, Zf = 1.0000000000001;
}));
// node_modules/motion-dom/dist/es/projection/geometry/delta-calc.mjs
function $f(e) {
	return e.max - e.min;
}
function ep(e, t, n) {
	return Math.abs(e - t) <= n;
}
function $(e, t, n, r = .5) {
	e.origin = r, e.originPoint = z(t.min, t.max, e.origin), e.scale = $f(n) / $f(t), e.translate = z(n.min, n.max, e.origin) - e.originPoint, (e.scale >= op && e.scale <= sp || isNaN(e.scale)) && (e.scale = 1), (e.translate >= cp && e.translate <= lp || isNaN(e.translate)) && (e.translate = 0);
}
function tp(e, t, n, r) {
	$(e.x, t.x, n.x, r?.originX), $(e.y, t.y, n.y, r?.originY);
}
function np(e, t, n, r = 0) {
	e.min = (r ? z(n.min, n.max, r) : n.min) + t.min, e.max = e.min + $f(t);
}
function rp(e, t, n, r) {
	np(e.x, t.x, n.x, r?.x), np(e.y, t.y, n.y, r?.y);
}
function ip(e, t, n, r = 0) {
	let i = r ? z(n.min, n.max, r) : n.min;
	e.min = t.min - i, e.max = e.min + $f(t);
}
function ap(e, t, n, r) {
	ip(e.x, t.x, n.x, r?.x), ip(e.y, t.y, n.y, r?.y);
}
var op, sp, cp, lp, up = o((() => {
	B(), op = .9999, sp = 1.0001, cp = -.01, lp = .01;
}));
// node_modules/motion-dom/dist/es/projection/geometry/delta-remove.mjs
function dp(e, t, n, r, i) {
	return e -= t, e = Q(e, 1 / n, r), i !== void 0 && (e = Q(e, 1 / i, r)), e;
}
function fp(e, t = 0, n = 1, r = .5, i, a = e, o = e) {
	if (Oi.test(t) && (t = parseFloat(t), t = z(o.min, o.max, t / 100) - o.min), typeof t != "number") return;
	let s = z(a.min, a.max, r);
	e === a && (s -= t), e.min = dp(e.min, t, n, s, i), e.max = dp(e.max, t, n, s, i);
}
function pp(e, t, [n, r, i], a, o) {
	fp(e, t[n], t[r], t[i], t.scale, a, o);
}
function mp(e, t, n, r) {
	pp(e.x, t, hp, n?.x, r?.x), pp(e.y, t, gp, n?.y, r?.y);
}
var hp, gp, _p = o((() => {
	B(), Mi(), Qf(), hp = [
		"x",
		"scaleX",
		"originX"
	], gp = [
		"y",
		"scaleY",
		"originY"
	];
}));
// node_modules/motion-dom/dist/es/projection/geometry/round.mjs
function vp(e, t) {
	e.min = t(e.min), e.max = t(e.max);
}
function yp(e) {
	xp ?? (xp = bp("applewebkit/") && !bp("chrome/") ? Math.round : $t), vp(e.x, xp), vp(e.y, xp);
}
var bp, xp, Sp = o((() => {
	F(), bp = (e) => typeof navigator < "u" && navigator.userAgent && navigator.userAgent.toLowerCase().includes(e);
}));
// node_modules/motion-dom/dist/es/projection/geometry/utils.mjs
function Cp(e) {
	return e.translate === 0 && e.scale === 1;
}
function wp(e) {
	return Cp(e.x) && Cp(e.y);
}
function Tp(e, t) {
	return e.min === t.min && e.max === t.max;
}
function Ep(e, t) {
	return Tp(e.x, t.x) && Tp(e.y, t.y);
}
function Dp(e, t) {
	return Math.round(e.min) === Math.round(t.min) && Math.round(e.max) === Math.round(t.max);
}
function Op(e, t) {
	return Dp(e.x, t.x) && Dp(e.y, t.y);
}
function kp(e) {
	return $f(e.x) / $f(e.y);
}
function Ap(e, t) {
	return e.translate === t.translate && e.scale === t.scale && e.originPoint === t.originPoint;
}
var jp = o((() => {
	up();
})), Mp, Np = o((() => {
	F(), Mp = class {
		constructor() {
			this.members = [];
		}
		add(e) {
			Bt(this.members, e);
			for (let t = this.members.length - 1; t >= 0; t--) {
				let n = this.members[t];
				if (n === e || n === this.lead || n === this.prevLead) continue;
				let r = n.instance;
				r && r.isConnected !== !1 || n.snapshot || (Vt(this.members, n), n.unmount());
			}
			e.scheduleRender();
		}
		remove(e) {
			if (Vt(this.members, e), e === this.prevLead && (this.prevLead = void 0), e === this.lead) {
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
function Pp(e, t) {
	return t.max === t.min ? 0 : e / (t.max - t.min) * 100;
}
var Fp, Ip = o((() => {
	Mi(), Fp = { correct: (e, t) => {
		if (!t.target) return e;
		if (typeof e == "string") {
			if (R.test(e)) e = parseFloat(e);
			else return e;
		}
		return `${Pp(e, t.target.x)}% ${Pp(e, t.target.y)}%`;
	} };
})), Lp, Rp, zp, Bp, Vp = o((() => {
	ea(), B(), Bp = { correct: (e, { treeScale: t, projectionDelta: n }) => {
		if (e !== Lp) {
			let t = zi(e);
			Lp = e, Rp = t.values, zp = Vi(t);
		}
		if (Rp.length > 5) return e;
		let r = Rp.slice(), i = zp, a = typeof r[0] == "number" ? 0 : 1, o = n.x.scale * t.x, s = n.y.scale * t.y;
		r[0 + a] /= o, r[1 + a] /= s;
		let c = z(o, s, .5);
		return typeof r[2 + a] == "number" && (r[2 + a] /= c), typeof r[3 + a] == "number" && (r[3 + a] /= c), i(r);
	} };
})), Hp, Up = o((() => {
	vf(), Ip(), Vp(), Hp = {
		borderRadius: /* @__PURE__ */ Object.assign({}, Fp, { applyTo: /* @__PURE__ */ _f.slice() }),
		borderTopLeftRadius: Fp,
		borderTopRightRadius: Fp,
		borderBottomLeftRadius: Fp,
		borderBottomRightRadius: Fp,
		boxShadow: Bp
	};
}));
// node_modules/motion-dom/dist/es/projection/styles/transform.mjs
function Wp(e, t, n) {
	let r = "", i = e.x.translate / t.x, a = e.y.translate / t.y, o = n?.z || 0;
	o ? r = `translate3d(${i}px, ${a}px, ${o}px) ` : (i || a) && (r = `translate(${i}px, ${a}px) `);
	let s = "";
	if (n) {
		let { transformPerspective: e } = n;
		e && (r = `perspective(${e}px) ${r}`);
		for (let e = 0; e < Df.length; e++) {
			let t = Df[e], r = n[t];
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
var Gp = o((() => {
	Of();
}));
// node_modules/motion-dom/dist/es/projection/utils/each-axis.mjs
function Kp(e) {
	return [e("x"), e("y")];
}
var qp, Jp = o((() => {
	qp = (e, t) => e.depth - t.depth;
})), Yp, Xp = o((() => {
	Jp(), Yp = class {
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
			let { children: t } = this, n = this.sorted || (this.sorted = [...t].sort(qp));
			for (let r = 0; r < n.length; r++) {
				let i = n[r];
				(n === this.sorted || t.has(i)) && e(i);
			}
		}
	};
})), Zp, Qp = o((() => {
	Zp = {
		hasAnimatedSinceResize: !0,
		hasEverUpdated: !1
	};
}));
// node_modules/motion-dom/dist/es/projection/node/create-projection-node.mjs
function $p(e) {
	if (e.hasCheckedOptimisedAppear = !0, e.root === e) return;
	let { visualElement: t } = e.options;
	if (!t) return;
	let n = Hu(t);
	if (window.MotionHasOptimisedAnimation(n, "transform")) {
		let { layout: t, layoutId: r } = e.options;
		window.MotionCancelOptimisedAnimation(n, "transform", L, !(t || r));
	}
	let { parent: r } = e;
	r && !r.hasCheckedOptimisedAppear && $p(r);
}
function em(e) {
	if (e) return e.options.allowProjection !== !1 && !e.projection?.isMeasureOnly ? e.projection : em(e.parent);
}
function tm({ attachResizeListener: e, defaultParent: t, measureScroll: n, checkIsScrollRoot: r, resetTransform: i }) {
	return Object.assign(sf, {
		...Hp,
		...sf
	}), class {
		static create(e, t, n) {
			let r = e.projection;
			if (r && !r.isMeasureOnly) return;
			let { layoutId: i, layout: a, drag: o, dragConstraints: s, layoutScroll: c, layoutRoot: l, layoutAnchor: u, layoutCrossfade: d } = t, f = e.projection = new this(e.latestValues, t["data-framer-portal-id"] ? void 0 : em(e.parent));
			f.setOptions({
				layoutId: i,
				layout: a,
				alwaysMeasureLayout: !!o || s && pf(s),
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
			this.id = Vm++, this.animationId = 0, this.animationCommitId = 0, this.children = /* @__PURE__ */ new Set(), this.options = {}, this.isTreeAnimating = !1, this.isAnimationBlocked = !1, this.isLayoutDirty = !1, this.isProjectionDirty = !1, this.isSharedProjectionDirty = !1, this.isTransformDirty = !1, this.updateManuallyBlocked = !1, this.updateBlockedByResize = !1, this.isUpdating = !1, this.isSVG = !1, this.needsReset = !1, this.shouldResetTransform = !1, this.hasCheckedOptimisedAppear = !1, this.treeScale = {
				x: 1,
				y: 1
			}, this.eventHandlers = /* @__PURE__ */ new Map(), this.hasTreeAnimated = !1, this.updateScheduled = !1, this.scheduleUpdate = () => this.update(), this.projectionUpdateScheduled = !1, this.checkUpdateFailed = () => {
				this.isUpdating && (this.isUpdating = !1, this.clearAllSnapshots());
			}, this.updateProjection = () => {
				if (this.projectionUpdateScheduled = !1, this.nodes.forEach(am), this.nodes.forEach(vm), this.nodes.forEach(ym), this.nodes.forEach(om), Nm = $a, this.nodes.forEach(Lm), Pm.length) {
					let { x: e, y: t } = this.scroll?.offset || {
						x: 0,
						y: 0
					}, { innerWidth: n, innerHeight: r } = window, i = Pm.filter((i) => i.hasLayer = Bm(i, e, t, n, r));
					Nm + i.length > Mm() && i.forEach((e) => e.hasLayer = !1), Pm.length = 0;
				}
				lf.countProjection?.();
			}, this.resolvedRelativeTargetAt = 0, this.hasProjected = !1, this.written = {}, this.isVisible = !0, this.animationProgress = 0, this.sharedNodes = /* @__PURE__ */ new Map(), this.stacksChanged = 0, this.latestValues = e, this.root = n ? n.root || n : this, this.path = n ? [...n.path, n] : [], this.parent = n, this.depth = n ? n.depth + 1 : 0;
			for (let e = 0; e < this.path.length; e++) this.path[e].shouldResetTransform = !0;
			this.root === this && (this.nodes = new Yp());
		}
		addEventListener(e, t) {
			return this.eventHandlers.has(e) || this.eventHandlers.set(e, new on()), this.eventHandlers.get(e).add(t);
		}
		notifyListeners(e, ...t) {
			this.eventHandlers.get(e)?.notify(...t);
		}
		hasListeners(e) {
			return this.eventHandlers.has(e);
		}
		mount(t) {
			if (this.instance) return;
			this.isSVG = dd(t) && !Z(t), this.instance = t, this.written = {};
			let { layoutId: n, layout: r, visualElement: i } = this.options;
			if (i && !i.current && i.mount(t), this.inTree ? this.root.nodes.add(this) : nm(this), this.parent?.children.add(this), this.root.hasTreeAnimated && (r || n) && (this.isLayoutDirty = !0), e) {
				let n, r = 0, i = () => this.root.updateBlockedByResize = !1;
				L.read(() => {
					r = window.innerWidth;
				}), e(t, () => {
					let e = window.innerWidth;
					e !== r && (r = e, this.root.updateBlockedByResize = !0, n?.(), n = df(i, 250), Zp.hasAnimatedSinceResize && (Zp.hasAnimatedSinceResize = !1, this.nodes.forEach(_m)));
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
				let a = this.options.transition || n.getDefaultTransition() || Gm, { onLayoutAnimationStart: o, onLayoutAnimationComplete: s } = n.getProps(), c = !this.targetLayout || !Op(this.targetLayout, i), l = !t && r;
				if (this.options.layoutRoot || this.resumeFrom || l || t && (c || !this.currentAnimation)) {
					this.resumeFrom && (this.resumingFrom = this.resumeFrom, this.resumingFrom.resumingFrom = void 0);
					let t = {
						...Zl(a, "layout"),
						onPlay: o,
						onComplete: s
					};
					(n.shouldReduceMotion || this.options.layoutRoot) && (t.delay = 0, t.type = !1), this.startAnimation(t), this.setAnimationOrigin(e, l, t.path);
				} else t || _m(this), this.isLead() && this.options.onExitComplete?.();
				this.targetLayout = i;
			}));
		}
		unmount() {
			this.options.layoutId && this.willUpdate(!0, !0), this.root.nodes.remove(this), this.getStack()?.remove(this), this.parent?.children.delete(this), this.instance = void 0, this.eventHandlers.clear(), this.hasLayoutListener = !1, Kr(this.updateProjection);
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
			this.isUpdateBlocked() || (this.isUpdating = !0, this.pageBoxes = /* @__PURE__ */ new Map(), this.nodes?.forEach(bm), this.animationId++, e || this.nodes?.forEach(pm));
		}
		getTransformTemplate() {
			let { visualElement: e } = this.options;
			return e?.getProps().transformTemplate;
		}
		willUpdate(e = !0, t) {
			if (this.root.hasTreeAnimated = !0, nm(this, !0), this.root.isUpdateBlocked()) {
				this.options.onExitComplete?.();
				return;
			}
			if (window.MotionCancelOptimisedAnimation && !this.hasCheckedOptimisedAppear && $p(this), !this.root.isUpdating && this.root.startUpdate(t), t && (this.root.pageBoxes = void 0), this.isLayoutDirty) return;
			Hm(this), this.isLayoutDirty = !0;
			for (let e = 0; e < this.path.length; e++) {
				let t = this.path[e];
				fm(t), t.options.layoutRoot && t.willUpdate(!1), t.isAnimationBlocked && (t.dragSnapshot || (t.dragSnapshot = t.measure()), this.dragAncestor = t);
			}
			let { layoutId: n, layout: r } = this.options;
			if (n === void 0 && !r) return;
			let i = this.getTransformTemplate();
			this.prevTransformTemplateValue = i ? i(this.latestValues, "") : void 0, this.updateSnapshot(), e && this.notifyListeners("willUpdate");
		}
		update() {
			if (this.updateScheduled = !1, this.pageBoxes = void 0, this.isUpdateBlocked()) {
				let e = this.updateBlockedByResize;
				this.unblockUpdate(), this.updateBlockedByResize = !1, this.clearAllSnapshots(), e && this.nodes.forEach(lm), this.nodes.forEach(cm);
			} else this.animationId <= this.animationCommitId ? this.nodes.forEach(um) : (this.animationCommitId = this.animationId, this.isUpdating ? (this.isUpdating = !1, this.nodes.forEach(mm), this.nodes.forEach(hm), this.nodes.forEach(gm), this.pageBoxes = /* @__PURE__ */ new Map(), this.nodes.forEach(rm), this.pageBoxes = void 0, this.nodes.forEach(im)) : this.nodes.forEach(um), this.clearAllSnapshots(), af());
		}
		didUpdate() {
			this.updateScheduled || (this.updateScheduled = !0, nf.read(this.scheduleUpdate));
		}
		clearAllSnapshots() {
			this.pageBoxes = void 0, this.nodes.forEach(sm), this.sharedNodes.forEach((e, t) => e.members.length ? e.removeLeadSnapshot() : this.sharedNodes.delete(t) && this.stacksChanged++);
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
			if (this.snapshot = $f(t) || $f(n) ? e : void 0, this.snapshot) {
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
			this.layout = this.measure(!1), this.layoutCorrected || (this.layoutCorrected = xd()), this.isLayoutDirty = !1, this.projectionDelta = void 0, this.notifyListeners("measure", this.layout.layoutBox);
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
			e && Hm(this);
			let t = this.projectionDelta && !wp(this.projectionDelta), n = this.getTransformTemplate(), r = n ? n(this.latestValues, "") : void 0, a = r !== this.prevTransformTemplateValue;
			e && this.instance && (t || Cf(this.latestValues) || a) && (i(this.instance, r), this.shouldResetTransform = !1, this.scheduleRender());
		}
		measure(e = !0) {
			let t = this.measurePageBox(), n = this.removeElementScroll(t);
			return e && (n = this.removeTransform(n)), yp(n), {
				animationId: this.root.animationId,
				measuredBox: t,
				layoutBox: n,
				latestValues: {},
				source: this.id
			};
		}
		measurePageBox() {
			let { visualElement: e } = this.options;
			if (!e) return xd();
			let t = e.measureViewportBox();
			if (!(this.scroll?.wasRoot || this.path.some(Am))) {
				let { scroll: e } = this.root;
				e && (Kf(t.x, e.offset.x), Kf(t.y, e.offset.y));
			}
			return t;
		}
		removeElementScroll(e) {
			let t = xd();
			if (Bf(t, e), this.scroll?.wasRoot) return t;
			for (let n = 0; n < this.path.length; n++) {
				let r = this.path[n], { scroll: i, options: a } = r;
				r !== this.root && i && a.layoutScroll && (i.wasRoot && Bf(t, e), Kf(t.x, i.offset.x), Kf(t.y, i.offset.y));
			}
			return t;
		}
		applyTransform(e, t = !1, n, r, i = 0) {
			let a = n || xd();
			Bf(a, e);
			for (let e = i; e < this.path.length; e++) {
				let n = this.path[e];
				!t && n.options.layoutScroll && n.scroll && n !== n.root && (Kf(a.x, -n.scroll.offset.x), Kf(a.y, -n.scroll.offset.y)), Cf(n.latestValues) && Yf(a, n.latestValues, n.layout?.layoutBox);
			}
			return !r && Cf(this.latestValues) && Yf(a, this.latestValues, this.layout?.layoutBox), a;
		}
		removeTransform(e) {
			let t = xd();
			Bf(t, e);
			for (let e = 0; e < this.path.length; e++) {
				let n = this.path[e];
				if (!Cf(n.latestValues)) continue;
				let r;
				if (n.instance) {
					Sf(n.latestValues) && n.updateSnapshot();
					let { pageBoxes: e } = this.root;
					r = e?.get(n), r || (r = xd(), Bf(r, n.measurePageBox()), e?.set(n, r));
				}
				mp(t, n.latestValues, n.snapshot?.layoutBox, r);
			}
			return Cf(this.latestValues) && mp(t, this.latestValues), t;
		}
		setTargetDelta(e) {
			this.targetDelta = e, this.root.scheduleUpdateProjection(), this.isProjectionDirty = !0;
		}
		setOptions(e) {
			this.options = {
				...this.options,
				...e
			}, this.addLayoutListener(), nm(this);
		}
		clearMeasurements() {
			this.scroll = void 0, this.layout = void 0, this.snapshot = void 0, this.prevTransformTemplateValue = void 0, this.targetDelta = void 0, this.target = void 0, this.isLayoutDirty = !1;
		}
		forceRelativeParentToResolveTarget() {
			let { relativeParent: e } = this;
			e && e.resolvedRelativeTargetAt !== Gn.timestamp && e.resolveTargetDelta(!0);
		}
		resolveTargetDelta(e = !1) {
			let t = this.getLead();
			this.isProjectionDirty || (this.isProjectionDirty = t.isProjectionDirty), this.isTransformDirty || (this.isTransformDirty = t.isTransformDirty), this.isSharedProjectionDirty || (this.isSharedProjectionDirty = t.isSharedProjectionDirty);
			let n = !!this.resumingFrom || this !== t;
			if (!(e || n && this.isSharedProjectionDirty || this.isProjectionDirty || this.parent?.isProjectionDirty || this.attemptToResolveRelativeTarget || this.root.updateBlockedByResize)) return;
			let { layout: r, layoutId: i } = this.options;
			if (!this.layout || !(r || i)) return;
			this.resolvedRelativeTargetAt = Gn.timestamp;
			let a = this.getClosestProjectingParent();
			!this.targetDelta && !this.relativeTarget && (this.options.layoutAnchor !== !1 && a?.layout ? this.createRelativeTarget(a, this.layout.layoutBox, a.layout.layoutBox) : this.removeRelativeTarget()), (this.relativeTarget || this.targetDelta) && (this.target || (this.target = xd(), this.targetWithTransforms = xd()), this.relativeTarget && this.relativeTargetOrigin && this.relativeParent?.target ? (this.forceRelativeParentToResolveTarget(), rp(this.target, this.relativeTarget, this.relativeParent.target, this.options.layoutAnchor || void 0)) : this.targetDelta ? (this.resumingFrom ? this.applyTransform(this.layout.layoutBox, !1, this.target, !0) : Bf(this.target, this.layout.layoutBox), Wf(this.target, this.targetDelta)) : Bf(this.target, this.layout.layoutBox), this.attemptToResolveRelativeTarget && (this.attemptToResolveRelativeTarget = !1, this.options.layoutAnchor !== !1 && a && (!a.resumingFrom == !this.resumingFrom || a.options.layoutRoot && !a.resumingFrom) && !a.options.layoutScroll && a.target && this.animationProgress !== 1 ? this.createRelativeTarget(a, this.target, a.target) : this.relativeParent = this.relativeTarget = void 0), lf.countProjection?.(1));
		}
		getClosestProjectingParent() {
			if (!(!this.parent || Sf(this.parent.latestValues) || Tf(this.parent.latestValues))) return this.parent.isProjecting() ? this.parent : this.parent.getClosestProjectingParent();
		}
		isProjecting() {
			return !!((this.relativeTarget || this.targetDelta || this.options.layoutRoot) && this.layout);
		}
		createRelativeTarget(e, t, n) {
			this.relativeParent = e, this.forceRelativeParentToResolveTarget(), this.relativeTarget = xd(), this.relativeTargetOrigin = xd(), ap(this.relativeTargetOrigin, t, n, this.options.layoutAnchor || void 0), Bf(this.relativeTarget, this.relativeTargetOrigin);
		}
		removeRelativeTarget() {
			this.relativeParent = this.relativeTarget = void 0;
		}
		prepareFlush(e) {
			e.isProjectionPending && (e.isProjectionPending = !1, e.isAllPending || e.queueAll(Um)), (e.numPending || e.isAllPending) && (this.written = {});
		}
		calcProjection() {
			let e = this.getLead(), t = !!this.resumingFrom || this !== e;
			if (!(this.isProjectionDirty || this.parent?.isProjectionDirty || t && (this.isSharedProjectionDirty || this.isTransformDirty) || this.resolvedRelativeTargetAt === Gn.timestamp)) return;
			let { layout: n, layoutId: r } = this.options;
			if (this.isTreeAnimating = !!(this.parent?.isTreeAnimating || this.currentAnimation || this.pendingAnimation), this.isTreeAnimating || (this.targetDelta = this.relativeTarget = void 0), !this.layout || !(n || r)) return;
			Bf(this.layoutCorrected, this.layout.layoutBox);
			let i = this.treeScale.x, a = this.treeScale.y;
			Gf(this.layoutCorrected, this.treeScale, this.path, t && (e.relativeTarget && !e.relativeParent.resumingFrom ? e.relativeParent : !0)), e.layout && !e.target && (this.treeScale.x !== 1 || this.treeScale.y !== 1) && (e.target = e.layout.layoutBox, e.targetWithTransforms = xd());
			let { target: o } = e;
			o ? (!this.projectionDelta || !this.prevProjectionDelta ? this.createProjectionDeltas() : (Vf(this.prevProjectionDelta.x, this.projectionDelta.x), Vf(this.prevProjectionDelta.y, this.projectionDelta.y)), tp(this.projectionDelta, this.layoutCorrected, o, this.latestValues), this.treeScale.x === i && this.treeScale.y === a && Ap(this.projectionDelta.x, this.prevProjectionDelta.x) && Ap(this.projectionDelta.y, this.prevProjectionDelta.y) || (this.hasProjected = !0, this.scheduleRender(), this.notifyListeners("projectionUpdate", o)), lf.countProjection?.(2)) : this.prevProjectionDelta && (this.createProjectionDeltas(), this.scheduleRender());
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
			this.prevProjectionDelta = X(), this.projectionDelta = X(), this.projectionDeltaWithTransform = X();
		}
		setAnimationOrigin(e, t = !1, n) {
			let r = this.snapshot, i = r ? r.latestValues : {}, a = { ...this.latestValues }, o = X();
			this.relativeParent?.options.layoutRoot || (this.relativeTarget = this.relativeTargetOrigin = void 0), this.attemptToResolveRelativeTarget = !t;
			let s = xd(), c = r?.source !== this.layout?.source, l = this.getStack(), u = !l || l.members.length <= 1, d = c && !u && this.options.crossfade !== !1 && !this.path.some(Dm);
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
				t.some(Boolean) && (this.startVelocity = p ? If(e.x.translate, e.y.translate, {
					x: (t[0] + t[1]) / 2,
					y: (t[2] + t[3]) / 2
				}) : t);
			}
			this.mixTargetDelta = (t) => {
				let n = t / 1e3, r = p?.(n), l = this.edgeValues;
				for (let t = 0; t < 2; t++) {
					let r = t ? "y" : "x";
					l ? xm(o[r], e[r], this.layout.layoutBox[r], l[t * 2], l[t * 2 + 1]) : Sm(o[r], e[r], n);
				}
				if (r && (o.x.translate = r.x, o.y.translate = r.y), this.setTargetDelta(o), this.relativeTarget && this.relativeTargetOrigin && this.layout && this.relativeParent?.layout) {
					ap(s, this.layout.layoutBox, this.relativeParent.layout.layoutBox, this.options.layoutAnchor || void 0);
					let e = this.relativeTargetOrigin, t = s;
					if (wm(this.relativeTarget, e, t, n), this.isSpringLayout) {
						let e = this.relativeTarget, t = this.impulse || 0, n = this.relativeStart, r = I.now(), i = (r - this.relativeTime) / 1e3;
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
					f && Ep(this.relativeTarget, f) && (this.isProjectionDirty = !1), f || (f = xd()), Bf(f, this.relativeTarget);
				}
				c && (this.animationValues = a, kf(a, i, this.latestValues, n, d, u)), r?.rotate !== void 0 && (this.animationValues || (this.animationValues = a), this.animationValues.pathRotation = r.rotate), this.animationValues && this.scheduleRender(), this.animationProgress = n;
			}, this.mixTargetDelta(this.options.layoutRoot ? 1e3 : 0);
		}
		startAnimation(e) {
			this.notifyListeners("animationStart");
			let t = this.isSpringLayout = e.type === "spring", { transition: n } = this.options;
			this.currentAnimation?.stop(), this.resumingFrom?.currentAnimation?.stop(), this.resumingFrom && (this.resumingFrom.edgeValues = void 0), this.pendingAnimation && Kr(this.pendingAnimation), this.pendingAnimation = L.update(() => {
				Zp.hasAnimatedSinceResize = !0, this.motionValue || (this.motionValue = Nl(0)), this.motionValue.jump(0, !1);
				let r = this.startVelocity;
				this.startVelocity = void 0;
				let i = e, a = 0;
				if (t) {
					if (e.mass === "auto") {
						let t = this.layout?.layoutBox;
						i = Lf(e, t && Math.sqrt($f(t.x) * $f(t.y)));
					}
					let t = this.relativeStart;
					if ((r || t) && !e.repeat) {
						if (typeof r == "number") a = r;
						else {
							let e = r && this.animationEdges;
							i = {
								...i,
								type: (n) => {
									let i = [n.velocity, ...r || []].map((t, r) => Fr({
										...n,
										keyframes: r ? [e[r - 1], 0] : n.keyframes,
										velocity: t
									})), a = i.length;
									t && i.push(Fr({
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
									return c.calculatedDuration = or(c), c.next(0), this.edgeVelocity = (e) => i[e + 1].velocity(o), c;
								}
							};
						}
					}
				}
				this.motionValue.run(pu(Tm(n), "", this.motionValue, [0, 1e3], {
					...i,
					velocity: a,
					isSync: !0,
					onUpdate: (t) => {
						this.mixTargetDelta(t), e.onUpdate && e.onUpdate(t);
					},
					onComplete: () => {
						e.onComplete && e.onComplete(), this.completeAnimation();
					}
				})), this.currentAnimation = this.motionValue.animation, Ga(this.currentAnimation, this), this.resumingFrom && (this.resumingFrom.currentAnimation = this.currentAnimation), this.pendingAnimation = void 0;
			});
		}
		completeAnimation() {
			this.resumingFrom && (this.resumingFrom.currentAnimation = void 0, this.resumingFrom.preserveOpacity = void 0), this.getStack()?.exitAnimationComplete(), this.resumingFrom = this.currentAnimation = this.animationValues = this.edgeValues = this.edgeVelocity = this.impulse = void 0, this.notifyListeners("animationComplete");
		}
		finishAnimation() {
			this.currentAnimation && (this.edgeValues = this.impulse = void 0, this.mixTargetDelta?.(jm), this.currentAnimation.stop()), this.completeAnimation();
		}
		applyTransformsToTarget() {
			let e = this.getLead(), { targetWithTransforms: t, layout: n, latestValues: r } = e, { target: i } = e;
			if (t && i && n) {
				if (this !== e && this.layout && km(this.options.animationType, this.layout.layoutBox, n.layoutBox)) {
					let { layoutBox: e } = this.layout, t = i;
					i = this.target || xd(), Om(i.x, t.x, e.x), Om(i.y, t.y, e.y);
				}
				Bf(t, i), Yf(t, r), tp(this.projectionDeltaWithTransform, this.layoutCorrected, t, r);
			}
		}
		registerSharedNode(e, t) {
			this.sharedNodes.has(e) || (this.sharedNodes.set(e, new Mp()), this.stacksChanged++), this.sharedNodes.get(e).add(t);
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
			if (!wf(t)) return;
			let n = {};
			[
				"z",
				"skew",
				"skewZ",
				...Df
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
				this.needsReset = !1, r("visibility", ""), r("opacity", ""), r("pointerEvents", hf(t?.pointerEvents) || ""), e.transform = o ? o(this.latestValues, "") : "none", a();
				return;
			}
			if (!this.projectionDelta || !this.layout || !i.target) {
				(this.options.layoutId || this.needsShow) && (this.needsShow = !1, r("visibility", ""), r("opacity", this.latestValues.opacity === void 0 ? 1 : this.latestValues.opacity), r("pointerEvents", hf(t?.pointerEvents) || "")), this.hasProjected && !Cf(this.latestValues) && (e.transform = o ? o({}, "") : "none", this.hasProjected = !1), a();
				return;
			}
			r("visibility", "");
			let s = i.animationValues || i.latestValues, c = Wp(i !== this || Sf(this.latestValues) || Tf(this.latestValues) ? (this.applyTransformsToTarget(), this.projectionDeltaWithTransform) : this.projectionDelta, this.treeScale, s);
			a(c !== "none" && this.hasLayer), o && (c = o(s, c)), e.transform = c;
			let { x: l, y: u } = this.projectionDelta;
			r("transformOrigin", `${l.origin * 100}% ${u.origin * 100}% 0`), r("opacity", i.animationValues ? i === this ? s.opacity ?? this.latestValues.opacity ?? 1 : this.preserveOpacity ? this.latestValues.opacity : s.opacityExit : i === this ? s.opacity === void 0 ? "" : s.opacity : s.opacityExit === void 0 ? 0 : s.opacityExit);
			for (let t in sf) {
				if (s[t] === void 0) continue;
				let { correct: n, applyTo: r, isCSSVariable: a } = sf[t], o = c === "none" ? s[t] : n(s[t], i);
				if (r) {
					let t = r.length;
					for (let n = 0; n < t; n++) e[r[n]] = o;
				} else a ? e.setProperty(t, o) : e[t] = o;
			}
			this.options.layoutId && r("pointerEvents", i === this ? hf(t?.pointerEvents) || "" : "none");
		}
		clearSnapshot() {
			this.resumeFrom = this.snapshot = this.dragSnapshot = this.dragAncestor = void 0;
		}
		resetTree() {
			this.root.nodes.forEach((e) => e.currentAnimation?.stop()), this.root.nodes.forEach(cm), this.root.sharedNodes.clear(), this.root.stacksChanged++;
		}
	};
}
function nm(e, t) {
	let { options: n } = e;
	!e.inTree && (t || n.layout || n.layoutId || n.alwaysMeasureLayout || !e.parent || n.visualElement?.getProps().onBeforeLayoutMeasure) && (e.inTree = !0, e.parent && nm(e.parent, !0), e.instance && (e.root.nodes.add(e), t && e.root.isUpdating && e.resetSkewAndRotation()));
}
function rm(e) {
	e.updateLayout(), dm(e);
}
function im(e) {
	let t = e.resumeFrom?.snapshot || e.snapshot;
	if (e.isLead() && e.layout && t && e.hasListeners("didUpdate")) {
		let { layoutBox: n, measuredBox: r } = e.layout, { animationType: i } = e.options, a = t.source !== e.layout.source, o = (r, a) => {
			if (i === "size") Kp((e) => {
				let t = $f(r[e]);
				r[e].min = a[e].min, r[e].max = r[e].min + t;
			});
			else if (i === "x" || i === "y") {
				let e = i === "x" ? "y" : "x";
				zf(r[e], a[e]);
			} else km(i, t.layoutBox, n) && Kp((t) => {
				let n = $f(a[t]);
				r[t].max = r[t].min + n, e.relativeTarget && !e.currentAnimation && (e.isProjectionDirty = !0, e.relativeTarget[t].max = e.relativeTarget[t].min + n);
			});
		}, s = a ? t.measuredBox : t.layoutBox;
		o(s, n);
		let c = X();
		tp(c, n, t.layoutBox);
		let l = X();
		tp(l, a ? e.applyTransform(r, !0) : n, s);
		let u = !wp(c), d = !1, f = e.getClosestProjectingParent();
		if ((!a || f?.options.layoutRoot && e.resumeFrom?.path.includes(f)) && f && !f.resumeFrom) {
			let { snapshot: r, layout: i } = f;
			if (r && i) {
				let s = e.options.layoutAnchor || void 0, c = xd();
				ap(c, a ? e.resumeFrom.applyTransform(t.layoutBox, !0, void 0, !0, f.depth + 1) : t.layoutBox, r.layoutBox, s);
				let l = xd();
				ap(l, n, i.layoutBox, s), a && o(c, l), Op(c, l) || (d = !0), f.options.layoutRoot && (e.relativeTarget = l, e.relativeTargetOrigin = c, e.relativeParent = f);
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
function am(e) {
	lf.countProjection?.(0), e.parent && (e.isProjecting() || (e.isProjectionDirty = e.parent.isProjectionDirty), e.isSharedProjectionDirty || (e.isSharedProjectionDirty = !!(e.isProjectionDirty || e.parent.isProjectionDirty || e.parent.isSharedProjectionDirty)), e.isTransformDirty || (e.isTransformDirty = e.parent.isTransformDirty));
}
function om(e) {
	e.isProjectionDirty = e.isSharedProjectionDirty = e.isTransformDirty = !1;
}
function sm(e) {
	e.clearSnapshot();
}
function cm(e) {
	e.clearMeasurements();
}
function lm(e) {
	e.isLayoutDirty = !0, e.updateLayout();
}
function um(e) {
	e.isLayoutDirty = !1;
}
function dm(e) {
	let { snapshot: t, dragAncestor: n } = e, r = n?.isAnimationBlocked && n.layout;
	if (!t || !r || e.resumeFrom || e.isAnimationBlocked) return;
	let i = n.dragSnapshot;
	Kp((e) => Kf(t.layoutBox[e], r.layoutBox[e].min - i.layoutBox[e].min));
}
function fm(e) {
	e.shouldResetTransform = !0, Hm(e), (typeof e.latestValues.x == "string" || typeof e.latestValues.y == "string") && (e.isLayoutDirty = !0), e.updateScroll("snapshot");
}
function pm(e) {
	e.isAnimationBlocked && e.layout && (e.path.forEach(fm), Hm(e), e.dragSnapshot = e.measure());
}
function mm(e) {
	e.isAnimationBlocked && e.layout && !e.isLayoutDirty && (e.snapshot = e.dragSnapshot || e.layout, e.isLayoutDirty = !0);
}
function hm(e) {
	e.relativeTarget && e.relativeParent?.isLayoutDirty && (e.currentAnimation ? e.isLayoutDirty = !0 : (e.targetDelta = void 0, e.removeRelativeTarget()));
}
function gm(e) {
	let { visualElement: t } = e.options;
	t?.getProps().onBeforeLayoutMeasure && t.notify("BeforeLayoutMeasure"), e.resetTransform();
}
function _m(e) {
	e.finishAnimation(), e.targetDelta = e.relativeTarget = e.target = void 0, e.isProjectionDirty = !0;
}
function vm(e) {
	e.resolveTargetDelta();
}
function ym(e) {
	e.calcProjection();
}
function bm(e) {
	e.resetSkewAndRotation();
}
function xm(e, t, n, r, i) {
	let a = n.max - n.min, o = a ? Math.max(0, (a + i - r) / a) : 1, s = e.originPoint = t.originPoint;
	e.origin = t.origin, e.scale = o, e.translate = n.min + r - (s + (n.min - s) * o);
}
function Sm(e, t, n) {
	e.translate = z(t.translate, 0, n), e.scale = z(t.scale, 1, n), e.origin = t.origin, e.originPoint = t.originPoint;
}
function Cm(e, t, n, r) {
	e.min = z(t.min, n.min, r), e.max = z(t.max, n.max, r);
}
function wm(e, t, n, r) {
	Cm(e.x, t.x, n.x, r), Cm(e.y, t.y, n.y, r);
}
function Tm(e) {
	Wm || (Wm = /* @__PURE__ */ new Map(), L.update(Em, !1, !0));
	let t = Wm.get(e);
	return t || Wm.set(e, t = {}), t;
}
function Em() {
	let e = Wm;
	Wm = void 0, e.forEach((e) => e.animation?.start());
}
function Dm(e) {
	return e.animationValues?.opacityExit !== void 0;
}
function Om(e, t, n) {
	e.max = $f(n) + (e.min = t.min);
}
function km(e, t, n) {
	return e === "position" || e === "preserve-aspect" && !ep(kp(t), kp(n), .2);
}
function Am(e) {
	return e !== e.root && e.scroll?.wasRoot;
}
var jm, Mm, Nm, Pm, Fm, Im, Lm, Rm, zm, Bm, Vm, Hm, Um, Wm, Gm, Km = o((() => {
	F(), mu(), Ir(), cr(), Ka(), Uu(), Ql(), of(), rf(), Yn(), ec(), cf(), uf(), ff(), fd(), mf(), B(), Rl(), gf(), Ff(), Rf(), zo(), Qf(), up(), _p(), Sp(), Sd(), jp(), Np(), Up(), Gp(), Xp(), Of(), Qp(), Za(), Jr(), Kn(), jm = 1e3, Mm = () => window.matchMedia?.("(pointer: coarse)").matches ? 100 : 300, Nm = 0, Pm = [], Fm = (e) => {
		let { projectionDelta: t, treeScale: n } = e;
		if (t.x.scale * n.x !== 1 || t.y.scale * n.y !== 1) {
			let t = e.animationValues || e.latestValues;
			for (let e in sf) if (t[e] !== void 0) return !0;
		}
	}, Im = (e) => Fm(e) || ao(e.instance), Lm = (e) => {
		let { projectionDelta: t, treeScale: n } = e;
		(e.relativeTarget || e.targetDelta) && e.layout && t ? e.hasLayer ? Im(e) ? e.hasLayer = !1 : Nm++ : e.hasLayer !== void 0 || wp(t) && n.x === 1 && n.y === 1 || (Im(e) ? e.hasLayer = !1 : Pm.push(e)) : e.hasLayer = void 0;
	}, Rm = (e) => !!(e.scroll?.wasRoot || e.options.layoutScroll || Cf(e.latestValues)), zm = (e, t, n, r) => Math.max(e.max, t.max) > n - r && Math.min(e.min, t.min) < n + r * 2, Bm = (e, t, n, r, i) => !e.target || Rm(e) || e.path.some((e, t) => !!t && Rm(e)) || zm(e.target.x, e.layout.layoutBox.x, t, r) && zm(e.target.y, e.layout.layoutBox.y, n, i), Vm = 0, Hm = (e) => e.instance && Ya.get(e.instance)?.demote() && e.resetSkewAndRotation(), Um = (e) => $s.has(e) || !!sf[e] || /^(transform|origin|opacity|visibility|pointerEvents)/.test(e), Gm = {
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
function qm(e, t, n, r = { passive: !0 }) {
	return e.addEventListener(t, n, r), () => e.removeEventListener(t, n, r);
}
// node_modules/motion-dom/dist/es/projection/utils/measure.mjs
function Jm(e, t, n) {
	let r = $d(e, n), { scroll: i } = t;
	return i && (Kf(r.x, i.offset.x), Kf(r.y, i.offset.y)), r;
}
var Ym, Xm = o((() => {
	Qf(), ef(), Ym = () => ({
		x: document.documentElement.scrollLeft || document.body?.scrollLeft || 0,
		y: document.documentElement.scrollTop || document.body?.scrollTop || 0
	});
})), Zm, Qm = o((() => {
	Xm(), Km(), Zm = /* @__PURE__ */ tm({
		attachResizeListener: (e, t) => qm(e, "resize", t),
		measureScroll: () => {
			let e = Ym(), { body: t } = document, n = t && getComputedStyle(t);
			if (n?.position === "fixed") {
				let { left: r, top: i } = t.getBoundingClientRect();
				e.x || (e.x = Math.max(0, parseFloat(n.marginLeft) - r)), e.y || (e.y = Math.max(0, parseFloat(n.marginTop) - i));
			}
			return e;
		},
		checkIsScrollRoot: () => !0
	});
})), $m, eh = o((() => {
	$m = { current: void 0 };
})), th, nh = o((() => {
	Km(), Qm(), eh(), th = /* @__PURE__ */ tm({
		measureScroll: (e) => ({
			x: e.scrollLeft,
			y: e.scrollTop
		}),
		defaultParent: () => {
			if (!$m.current) {
				let e = new Zm({});
				e.mount(window), e.setOptions({ layoutScroll: !0 }), $m.current = e;
			}
			return $m.current;
		},
		resetTransform: (e, t) => {
			e.style.transform = t === void 0 ? "none" : t;
		},
		checkIsScrollRoot: (e) => window.getComputedStyle(e).position === "fixed"
	});
})), rh, ih, ah = o((() => {
	rh = { current: null }, ih = { current: !1 };
}));
// node_modules/motion-dom/dist/es/render/utils/reduced-motion/index.mjs
function oh() {
	if (ih.current = !0, sh) {
		if (window.matchMedia) {
			let e = window.matchMedia("(prefers-reduced-motion)"), t = () => rh.current = e.matches;
			e.addEventListener("change", t), t();
		} else rh.current = !1;
	}
}
var sh, ch = o((() => {
	ah(), sh = typeof window < "u";
}));
// node_modules/motion-dom/dist/es/gestures/drag/measure-node.mjs
function lh(e, t, n) {
	let r = {
		measure: new on(),
		didUpdate: new on()
	}, i, a = [], o = {
		instance: t,
		root: uh,
		path: [uh],
		options: {},
		isMeasureOnly: !0,
		setOptions: (e) => {
			o.options = {
				...o.options,
				...e
			}, i?.setOptions(e);
		},
		isProjecting: $t,
		applyProjectionStyles: $t,
		prepareFlush: $t,
		removeElementScroll: (e) => e,
		mount: (e) => {
			o.instance = e;
		},
		updateLayout: () => {
			let { instance: t } = o;
			if (!t) return;
			let { style: n } = t, { transform: i } = n, { transformTemplate: a } = e.getProps();
			n.transform = a ? a({}, "") : "none";
			let s = Jm(t, uh, e.getTransformPagePoint());
			n.transform = i, yp(s), o.layout = { layoutBox: s }, r.measure.notify();
		},
		addEventListener: (e, t) => i ? i.addEventListener(e, t) : r[e]?.add(t) || $t,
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
var uh, dh = o((() => {
	F(), Sp(), Xm(), uh = { updateScroll: () => {
		uh.scroll || (uh.scroll = { offset: Ym() });
	} };
})), fh, ph = o((() => {
	fh = (e) => e.pointerType === "mouse" ? typeof e.button != "number" || e.button <= 0 : e.isPrimary !== !1;
}));
// node_modules/motion-dom/dist/es/events/event-info.mjs
function mh(e) {
	return { point: {
		x: e.pageX,
		y: e.pageY
	} };
}
var hh, gh = o((() => {
	ph(), hh = (e) => (t) => fh(t) && e(t, mh(t));
}));
// node_modules/motion-dom/dist/es/events/add-pointer-event.mjs
function _h(e, t, n, r) {
	return qm(e, t, hh(n), r);
}
var vh = o((() => {
	gh();
}));
// node_modules/motion-dom/dist/es/gestures/pan/PanSession.mjs
function yh(e, t) {
	return t ? { point: t(e.point) } : e;
}
function bh(e, t) {
	return {
		x: e.x - t.x,
		y: e.y - t.y
	};
}
function xh({ point: e }, t) {
	return {
		point: e,
		delta: bh(e, Ch(t)),
		offset: bh(e, Sh(t)),
		velocity: wh(t, .1)
	};
}
function Sh(e) {
	return e[0];
}
function Ch(e) {
	return e[e.length - 1];
}
function wh(e, t) {
	if (e.length < 2) return {
		x: 0,
		y: 0
	};
	let n = e.length - 1, r, i = Ch(e);
	for (; n >= 0 && (r = e[n], !(i.timestamp - r.timestamp > cn(t)));) n--;
	r === e[0] && e.length > 2 && i.timestamp - r.timestamp > cn(t) * 2 && (r = e[1]);
	let a = ln(i.timestamp - r.timestamp);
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
var Th, Eh, Dh, Oh = o((() => {
	vh(), gh(), Jr(), Yn(), ph(), F(), Th = /*#__PURE__*/ new Set(["auto", "scroll"]), Eh = class {
		constructor(e, t, { transformPagePoint: n, contextWindow: r, dragSnapToOrigin: i = !1, distanceThreshold: a = 3, element: o, immediate: s } = {}) {
			if (this.handlers = {}, this.scrollPositions = /* @__PURE__ */ new Map(), this.isOtherPointer = ({ pointerId: e }) => this.pointerId != null && e != null && e !== this.pointerId, this.updatePoint = () => {
				if (!(this.lastMoveEvent && this.lastMoveEventInfo)) return;
				this.hasPendingMove = !1, this.lastRawMoveEventInfo && (this.lastMoveEventInfo = yh(this.lastRawMoveEventInfo, this.transformPagePoint));
				let e = xh(this.lastMoveEventInfo, this.history), t = !!this.startEvent, { point: n, offset: r } = e;
				if (!t && !(Math.sqrt(r.x ** 2 + r.y ** 2) >= this.distanceThreshold)) return;
				this.history.push({
					...n,
					timestamp: I.now()
				});
				let { onStart: i, onMove: a } = this.handlers;
				t || (i?.(this.lastMoveEvent, e), this.startEvent = this.lastMoveEvent), a?.(this.lastMoveEvent, e);
			}, this.handlePointerMove = (e, t, n) => {
				this.isOtherPointer(e) || (n && e.preventDefault(), this.handleScroll(window), this.lastMoveEvent = e, this.lastRawMoveEventInfo = t, this.lastMoveEventInfo = yh(t, this.transformPagePoint), this.hasPendingMove = !0, L.update(this.updatePoint, !0));
			}, this.handlePointerUp = (e, t) => {
				if (this.isOtherPointer(e)) return;
				this.hasPendingMove && this.updatePoint(), this.end();
				let { onEnd: n, onSessionEnd: r, resumeAnimation: i } = this.handlers;
				if ((this.dragSnapToOrigin || !this.startEvent) && i?.(), !(this.lastMoveEvent && this.lastMoveEventInfo)) return;
				let a = xh(e.type === "pointercancel" ? this.lastMoveEventInfo : yh(t, this.transformPagePoint), this.history);
				this.startEvent && n?.(e, a), r?.(e, a);
			}, !fh(e)) return;
			this.pointerId = e.pointerId, this.dragSnapToOrigin = i, this.handlers = t, this.transformPagePoint = n, this.distanceThreshold = s ? 0 : a;
			let c = r || window, l = mh(e), u = yh(l, this.transformPagePoint), { point: d } = u;
			this.history = [{
				...d,
				timestamp: I.now()
			}];
			let { onSessionStart: f } = t;
			if (f && f(e, xh(u, this.history)), o) {
				let e = o.parentElement;
				for (; e;) {
					let t = getComputedStyle(e);
					(Th.has(t.overflowX) || Th.has(t.overflowY)) && this.scrollPositions.set(e, Dh(e)), e = e.parentElement;
				}
				this.scrollPositions.set(window, Dh(window)), this.removeScrollListeners = tn(qm(window, "scroll", (e) => this.handleScroll(e.target), { capture: !0 }), qm(window, "scroll", () => this.handleScroll(window), {}));
			}
			let p = e.pointerType === "mouse" && this.scrollPositions.size > 1, m = {
				passive: !p,
				capture: !0
			};
			this.removeListeners = tn(_h(c, "pointermove", (e, t) => this.handlePointerMove(e, t, p), m), _h(c, "pointerup", this.handlePointerUp, m), _h(c, "pointercancel", this.handlePointerUp, m)), s && (this.handlePointerMove(e, l), this.updatePoint());
		}
		handleScroll(e) {
			let t = this.scrollPositions.get(e);
			if (!t) return;
			let n = e === window, r = Dh(e), i = {
				x: r.x - t.x,
				y: r.y - t.y
			};
			(i.x !== 0 || i.y !== 0) && (n ? this.lastMoveEventInfo && (this.lastMoveEventInfo.point.x += i.x, this.lastMoveEventInfo.point.y += i.y) : (this.history[0].x -= i.x, this.history[0].y -= i.y), this.scrollPositions.set(e, r), L.update(this.updatePoint, !0));
		}
		updateHandlers(e) {
			this.handlers = e;
		}
		end() {
			this.removeListeners?.(), this.removeScrollListeners?.(), this.scrollPositions.clear(), Kr(this.updatePoint);
		}
	}, Dh = (e) => e === window ? {
		x: window.scrollX,
		y: window.scrollY
	} : {
		x: e.scrollLeft,
		y: e.scrollTop
	};
}));
// node_modules/motion-dom/dist/es/gestures/press/utils/is-text-input.mjs
function kh(e) {
	return Ah.has(e.tagName) || e.isContentEditable === !0;
}
var Ah, jh = o((() => {
	Ah = /* @__PURE__ */ new Set([
		"INPUT",
		"SELECT",
		"TEXTAREA"
	]);
})), Mh, Nh = o((() => {
	Mh = /* @__PURE__ */ new WeakMap();
}));
// node_modules/motion-dom/dist/es/gestures/drag/state/is-active.mjs
function Ph() {
	return Fh.x || Fh.y;
}
var Fh, Ih = o((() => {
	Fh = {
		x: !1,
		y: !1
	};
}));
// node_modules/motion-dom/dist/es/gestures/drag/state/set-active.mjs
function Lh(e) {
	return e === "x" || e === "y" ? Fh[e] ? null : (Fh[e] = !0, () => {
		Fh[e] = !1;
	}) : Fh.x || Fh.y ? null : (Fh.x = Fh.y = !0, () => {
		Fh.x = Fh.y = !1;
	});
}
var Rh = o((() => {
	Ih();
}));
// node_modules/motion-dom/dist/es/gestures/drag/utils/constraints.mjs
function zh(e, { min: t, max: n }, r) {
	return t !== void 0 && e < t ? e = r ? z(t, e, r.min) : Math.max(e, t) : n !== void 0 && e > n && (e = r ? z(n, e, r.max) : Math.min(e, n)), e;
}
function Bh(e, t) {
	let n = {};
	return e !== void 0 && (n.min = e), t !== void 0 && (n.max = t), n;
}
function Vh(e, t) {
	let n = t.min - e.min, r = t.max - e.max;
	return t.max - t.min < e.max - e.min && ([n, r] = [r, n]), {
		min: n,
		max: r
	};
}
function Hh(e, t) {
	return {
		x: Vh(e.x, t.x),
		y: Vh(e.y, t.y)
	};
}
function Uh(e, t) {
	let n = .5, r = $f(e), i = $f(t);
	return i > r ? n = rn(t.min, t.max - r, e.min) : r > i && (n = rn(e.min, e.max - i, t.min)), Ht(0, 1, n);
}
function Wh(e = qh) {
	return e === !1 ? e = 0 : e === !0 && (e = qh), {
		x: Gh(e, "left", "right"),
		y: Gh(e, "top", "bottom")
	};
}
function Gh(e, t, n) {
	return {
		min: Kh(e, t),
		max: Kh(e, n)
	};
}
function Kh(e, t) {
	return typeof e == "number" ? e : e[t] || 0;
}
var qh, Jh = o((() => {
	up(), B(), F(), qh = .35;
}));
// node_modules/motion-dom/dist/es/gestures/drag/VisualElementDragControls.mjs
function Yh(e) {
	let t = "";
	for (let n of e.path) {
		n.scroll = void 0, n.updateScroll();
		let { scroll: r } = n;
		n !== e.root && r && (t += r.offset.x + "," + r.offset.y + ",");
	}
	return t;
}
function Xh(e) {
	return !!e && typeof e == "object" && ("current" in e || "nodeType" in e);
}
function Zh(e, t, n) {
	if (typeof ResizeObserver > "u") return $t;
	let r = /* @__PURE__ */ new Set([e, t]), i = new ResizeObserver((e) => e.forEach(({ target: e }) => r.delete(e) || n()));
	return r.forEach((e) => i.observe(e)), pd(() => i.disconnect());
}
function Qh(e, t, n) {
	return (t === !0 || t === e) && (n === null || n === e);
}
var $h, eg, tg, ng = o((() => {
	F(), vu(), ai(), vh(), Jr(), up(), Sd(), Xm(), gd(), B(), Mi(), zu(), Oh(), jh(), Nh(), Rh(), Jh(), $h = class {
		constructor(e, t, n = () => e.getProps()) {
			this.releaseAxis = t, this.isDragging = !1, this.currentDirection = null, this.originPoint = {
				x: 0,
				y: 0
			}, this.constraints = !1, this.elastic = xd(), this.press = (e) => {
				let t = this.visualElement.current, { drag: n, dragListener: r = !0 } = this.getProps(), i = e.target, a = i !== t && kh(i);
				n && r && !a && this.start(e);
			}, this.visualElement = e, this.readProps = n;
		}
		start(e, t = {}) {
			if (this.visualElement.presenceContext?.isPresent === !1) return;
			let n = (e) => {
				t.snapToCursor && this.snapToCursor(e), this.stopAnimation();
			}, r = (e, t) => {
				let { drag: n, dragConstraints: r, dragPropagation: i, onDragStart: a } = this.getProps();
				if (n && !i && (this.openDragLock?.(), this.openDragLock = Lh(n), !this.openDragLock)) return;
				this.latestPointerEvent = e, this.latestPanInfo = t, this.isDragging = !0, this.currentDirection = null;
				let { projection: o } = this.visualElement;
				o?.isMeasureOnly && (Yh(o), o.updateLayout()), this.resolveConstraints(), o && (o.isAnimationBlocked = !0, o.target = void 0), Kp((e) => {
					let t = this.getAxisMotionValue(e).get() || 0;
					if (ri(t) && (t = gu(t, this.visualElement.current) || 0), R.test(t)) t = parseFloat(t);
					else if (Oi.test(t)) {
						let n = o?.layout?.layoutBox[e];
						n && (t = $f(n) * (parseFloat(t) / 100));
					}
					this.originPoint[e] = t;
				}), this.point = typeof r == "function" && r(this), a && L.update(() => a(e, t), !1, !0), Ru(this.visualElement, "transform"), this.visualElement.animationState?.setActive("whileDrag", !0);
			}, i = (e, t) => {
				this.latestPointerEvent = e, this.latestPanInfo = t;
				let { dragPropagation: n, dragDirectionLock: r, onDirectionLock: i, onDrag: a } = this.getProps();
				if (!n && !this.openDragLock) return;
				let { offset: o } = t;
				if (r && this.currentDirection === null) {
					if (this.currentDirection = tg(o), this.currentDirection === null) return;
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
			this.panSession && this.stop(), this.panSession = new Eh(e, {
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
			if (!t || !Qh(e, n, this.currentDirection)) return;
			let r = this.getAxisMotionValue(e), i = this.originPoint[e] + t[e], a = this.constraints && this.constraints[e];
			a && (i = zh(i, a, this.elastic[e])), this.point ? this.point[e] = i : r.set(i);
		}
		resolveConstraints() {
			let { dragConstraints: e, dragElastic: t } = this.getProps();
			if (Xh(e)) this.constraints && this.scroll === Yh(this.visualElement.projection) || (this.constraints = this.resolveRefConstraints());
			else if (e && typeof e == "object") {
				let { top: t, left: n, bottom: r, right: i } = e;
				this.constraints = {
					x: Bh(n, i),
					y: Bh(t, r)
				};
			} else this.constraints = !1;
			this.elastic = Wh(t);
		}
		resolveRefConstraints() {
			let { dragConstraints: e, onMeasureDragConstraints: t } = this.getProps();
			if (!Xh(e)) return !1;
			let n = eg(e), { projection: r } = this.visualElement;
			if (!r || !r.layout) return !1;
			this.scroll = Yh(r);
			let i = Jm(n, r.root, this.visualElement.getTransformPagePoint()), a = Hh(r.layout.layoutBox, r.removeElementScroll(i));
			if (t) {
				let e = t(Zd(a));
				e && (a = Xd(e));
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
			}, l = (i) => r && !(this.point && o) && Qh(i, t || n, this.currentDirection) ? e[i] : 0;
			if (this.point && !o) return this.point.release({
				x: l("x"),
				y: l("y")
			}, c).then(s);
			let u = this.constraints || {}, d = Kp((e) => {
				if (!Qh(e, t || n, this.currentDirection)) return;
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
				return Ru(this.visualElement, e), this.releaseAxis(e, a, i, this.visualElement);
			});
			return Promise.all(d).then(s);
		}
		stopAnimation() {
			Kp((e) => this.getAxisMotionValue(e).stop());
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
			Kp((e) => {
				if (!Qh(e, n, this.currentDirection)) return;
				let t = this.getAxisMotionValue(e), { min: r, max: o } = a[e];
				t.set((t.get() || 0) + i[e] - z(r, o, .5));
			});
		}
		scalePositionWithinConstraints() {
			if (!this.visualElement.current) return;
			let { drag: e, dragConstraints: t } = this.getProps(), { projection: n } = this.visualElement;
			if (!Xh(t) || !n || !this.constraints) return;
			this.stopAnimation();
			let r = this.constraints, i = {
				x: 0,
				y: 0
			};
			Kp((e) => {
				let t = this.getAxisMotionValue(e).get();
				i[e] = Uh({
					min: t,
					max: t
				}, r[e]);
			});
			let { transformTemplate: a } = this.visualElement.getProps();
			this.visualElement.current.style.transform = a ? a({}, "") : "none", n.root?.updateScroll(), n.updateLayout(), this.constraints = !1, this.resolveConstraints(), Kp((t) => {
				let n = this.getAxisMotionValue(t);
				if (!Qh(t, e, null) || !n.get()) return;
				let { min: r, max: a } = this.constraints[t];
				n.set(z(r, a, i[t]));
			}), this.visualElement.render();
		}
		addListeners() {
			if (!this.visualElement.current) return;
			Mh.set(this.visualElement, this);
			let e = this.visualElement.current, t = _h(e, "pointerdown", this.press), n, r = () => {
				let { dragConstraints: t } = this.getProps(), r = Xh(t) && eg(t);
				r && (this.constraints = this.resolveRefConstraints(), n || (n = Zh(e, r, () => this.scalePositionWithinConstraints())));
			}, { projection: i } = this.visualElement, a = i.addEventListener("measure", r);
			i.layout || (i.root?.updateScroll(), i.updateLayout()), L.read(r);
			let o = qm(window, "resize", () => this.scalePositionWithinConstraints()), s = i.addEventListener("didUpdate", (({ delta: e, hasLayoutChanged: t }) => {
				this.isDragging && t && (Kp((t) => {
					if (!Qh(t, this.getProps().drag, this.currentDirection)) return;
					let n = this.getAxisMotionValue(t);
					this.originPoint[t] += e[t].translate, n.set(n.get() + e[t].translate);
				}), this.visualElement.render());
			}));
			return () => {
				o(), t(), a(), s(), n?.();
			};
		}
		getProps() {
			let e = this.readProps(), { dragElastic: t = qh, dragMomentum: n = !0 } = e;
			return {
				...e,
				dragElastic: t,
				dragMomentum: n
			};
		}
	}, eg = (e) => "current" in e ? e.current : e, tg = (e, t = 10) => Math.abs(e.y) > t ? "y" : Math.abs(e.x) > t ? "x" : null;
})), rg, ig, ag = o((() => {
	bu(), ng(), rg = (e, t, n, r) => t.start(yu(e, t, 0, n, r, !1)), ig = class extends $h {
		constructor(e, t) {
			super(e, rg, t);
		}
	};
}));
// node_modules/motion-dom/dist/es/gestures/utils/setup.mjs
function og(e, t) {
	let n = _d(e), r = new AbortController();
	return [
		n,
		{
			passive: !0,
			...t,
			signal: r.signal
		},
		pd(() => r.abort())
	];
}
var sg = o((() => {
	vd(), gd();
}));
// node_modules/motion-dom/dist/es/gestures/hover.mjs
function cg(e) {
	return !(e.pointerType === "touch" || Ph());
}
function lg(e, t, n = {}) {
	t = hd(t);
	let [r, i, a] = og(e, n);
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
			if (!cg(n)) return;
			r = !1;
			let o = t(e, n);
			typeof o == "function" && (a = o, e.addEventListener("pointerleave", u, i));
		}, i), e.addEventListener("pointerdown", l, i);
	}), a;
}
var ug = o((() => {
	gd(), Ih(), sg();
})), dg, fg = o((() => {
	dg = (e, t) => t ? e === t || dg(e, t.parentElement) : !1;
}));
// node_modules/motion-dom/dist/es/gestures/press/utils/is-keyboard-accessible.mjs
function pg(e) {
	return mg.has(e.tagName) || e.isContentEditable === !0;
}
var mg, hg = o((() => {
	mg = /* @__PURE__ */ new Set([
		"BUTTON",
		"INPUT",
		"SELECT",
		"TEXTAREA",
		"A"
	]);
})), gg, _g = o((() => {
	gg = /* @__PURE__ */ new WeakSet();
}));
// node_modules/motion-dom/dist/es/gestures/press/utils/keyboard.mjs
function vg(e) {
	return (t) => {
		t.key === "Enter" && e(t);
	};
}
function yg(e, t) {
	e.dispatchEvent(new PointerEvent("pointer" + t, {
		isPrimary: !0,
		bubbles: !0
	}));
}
var bg, xg = o((() => {
	_g(), bg = (e, t) => {
		let n = !1, r = vg(() => {
			n || gg.has(e) || (n = !0, yg(e, "down"));
		}), i = vg(() => {
			n && (n = !1, yg(e, "up"));
		});
		e.addEventListener("keydown", r, t), e.addEventListener("keyup", i, t), e.addEventListener("blur", () => {
			e.removeEventListener("keydown", r), e.removeEventListener("keyup", i), n && yg(e, "cancel");
		}, {
			...t,
			once: !0
		});
	};
}));
// node_modules/motion-dom/dist/es/gestures/press/index.mjs
function Sg(e) {
	return fh(e) && !Ph();
}
function Cg(e, t, n = {}) {
	t = hd(t);
	let [r, i, a] = og(e, n), o = /* @__PURE__ */ new WeakMap(), s = (e) => {
		let r = e.currentTarget;
		if (!Sg(e) || wg.has(e)) return;
		n.stopPropagation && wg.add(e);
		let { count: a = 1, countTimeout: s = .3, hold: c = 0, repeat: l } = n, u = I.now(), d = cn(c), f = cn(s), p = o.get(r);
		p?.expire(Dg(p.event, e, Tg)) ? p = void 0 : p && (Kr(p.expire), o.delete(r));
		let m = p ? p.count + 1 : 1, h = m >= a, g = h && (c || l), _ = !c, v = 0, y;
		if (gg.add(r), p) y = p.handlers;
		else {
			let n = t(r, e);
			y = typeof n == "function" ? { onComplete: n } : n || {};
		}
		h && _ && y.onActive?.();
		let b = cn(l), x = d || b, S = u + x, C = !0, w = () => {
			if (i.signal.aborted) return Kr(w);
			let e = Math.min(1 - (S - I.now()) / x, 1);
			C && e < 1 && (e = 0), C = !1, y.onHold?.(e), e < 1 || (_ ? y.onRepeat?.(++v) : (_ = !0, y.onActive?.()), l ? (C = !0, S += x = b) : Kr(w));
		}, T = {
			...i,
			capture: !0
		}, ee = (t, n) => {
			if (fh(t)) {
				if (window.removeEventListener("pointerup", E, T), window.removeEventListener("pointercancel", te, T), window.removeEventListener("pointermove", ne, T), r.removeEventListener("contextmenu", Og), Kr(w), gg.delete(r), Ph() && (n = !1), n && !h) {
					let n = I.now(), a = (e) => {
						let s = i.signal.aborted;
						if (s || e === !0 || I.now() - n > f) return Kr(a), o.delete(r), s || y.onComplete?.(t, { success: !1 }), !0;
					};
					o.set(r, {
						count: m,
						event: e,
						handlers: y,
						expire: a
					}), L.update(a, !0);
				} else y.onComplete?.(t, { success: n && _ });
			}
		}, E = (e) => {
			ee(e, r === window || r === document || n.useGlobalTarget || dg(r, e.target));
		}, te = (e) => {
			ee(e, !1);
		}, ne = (t) => {
			fh(t) && ((l || !_) && Dg(e, t, Eg) || a > 1 && Ph()) && te(t);
		};
		window.addEventListener("pointerup", E, T), window.addEventListener("pointercancel", te, T), (g || a > 1) && window.addEventListener("pointermove", ne, T), g && (L.update(w, !0), r.addEventListener("contextmenu", Og, {
			...i,
			passive: !1
		}));
	};
	return r.forEach((e) => {
		(n.useGlobalTarget ? window : e).addEventListener("pointerdown", s, i), ld(e) && (e.addEventListener("focus", () => bg(e, i), i), !pg(e) && !e.hasAttribute("tabindex") && (e.tabIndex = 0));
	}), a;
}
var wg, Tg, Eg, Dg, Og, kg = o((() => {
	F(), Jr(), Yn(), gd(), ud(), Ih(), fg(), ph(), sg(), hg(), xg(), _g(), wg = /* @__PURE__ */ new WeakSet(), Tg = 100, Eg = 8, Dg = (e, t, n) => Math.hypot(e.clientX - t.clientX, e.clientY - t.clientY) > n, Og = (e) => e.preventDefault();
}));
// node_modules/motion-dom/dist/es/render/feature-definitions.mjs
function Ag(e) {
	Mg = e;
}
function jg() {
	return Mg;
}
var Mg, Ng = o((() => {
	Mg = {};
}));
// node_modules/motion-dom/dist/es/render/utils/is-animation-controls.mjs
function Pg(e) {
	return typeof e == "object" && !!e && typeof e.start == "function";
}
// node_modules/motion-dom/dist/es/render/utils/is-variant-label.mjs
function Fg(e) {
	return typeof e == "string" || Array.isArray(e);
}
var Ig, Lg, Rg = o((() => {
	Ig = [
		"animate",
		"whileInView",
		"whileFocus",
		"whileHover",
		"whileTap",
		"whileDrag",
		"whilePinch",
		"exit"
	], Lg = /* @__PURE__ */ ["initial"].concat(Ig);
}));
// node_modules/motion-dom/dist/es/render/utils/is-controlling-variants.mjs
function zg(e) {
	if (Pg(e.animate)) return !0;
	for (let t = 0; t < Lg.length; t++) if (Fg(e[Lg[t]])) return !0;
	return !1;
}
function Bg(e) {
	return !!(zg(e) || e.variants);
}
var Vg = o((() => {
	Rg();
}));
// node_modules/motion-dom/dist/es/render/utils/motion-values.mjs
function Hg(e, t, n) {
	for (let r in t) {
		let i = t[r], a = n[r];
		if (Pu(i)) e.addValue(r, i);
		else if (Pu(a)) e.addValue(r, Nl(i, { owner: e }));
		else if (a !== i) {
			if (e.hasValue(r)) {
				let t = e.getValue(r);
				t.liveStyle === !0 ? t.jump(i) : t.hasAnimated || t.set(i);
			} else {
				let t = e.getStaticValue(r);
				e.addValue(r, Nl(t === void 0 ? i : t, { owner: e }));
			}
		}
	}
	for (let r in n) t[r] === void 0 && e.removeValue(r);
	return t;
}
var Ug = o((() => {
	Rl(), Fu();
})), Wg, Gg, Kg = o((() => {
	F(), Dd(), Bc(), Za(), rf(), Sd(), ea(), Xs(), Fu(), Ng(), cd(), Vg(), ec(), Ug(), ch(), ah(), Jr(), Wg = [
		"AnimationStart",
		"AnimationComplete",
		"Update",
		"BeforeLayoutMeasure",
		"LayoutMeasure",
		"LayoutAnimationStart",
		"LayoutAnimationComplete"
	], Gg = class extends Ed {
		scrapeMotionValuesFromProps(e, t, n) {
			return {};
		}
		constructor({ parent: e, props: t, presenceContext: n, reducedMotionConfig: r, skipAnimations: i, blockInitialAnimation: a, visualState: o }, s = {}) {
			super(), this.children = /* @__PURE__ */ new Set(), this.shouldReduceMotion = null, this.shouldSkipAnimations = !1, this.features = {}, this.prevMotionValues = {}, this.events = {}, this.propEventSubscriptions = {}, this.scheduleRender = () => {
				this.current && (this.requestFlush(), this.isAllPending = !0);
			}, this.notifyUpdate = () => this.notify("Update", this.latestValues), this.renderNow = () => this.render();
			let { latestValues: c, motionValues: l } = o;
			this.latestValues = c, this.baseTarget = { ...c }, this.initialValues = t.initial ? { ...c } : {}, this.parent = e, this.props = t, this.presenceContext = n, this.depth = e ? e.depth + 1 : 0, this.reducedMotionConfig = r, this.skipAnimationsConfig = i, this.options = s, this.blockInitialAnimation = !!a, this.isControllingVariants = zg(t), this.isVariantNode = Bg(t), this.isVariantNode && (this.variantChildren = /* @__PURE__ */ new Set()), this.manuallyAnimateOnMount = !!(e && e.current);
			let u = this.scrapeMotionValuesFromProps(t, {}, this);
			for (let e in u) {
				let t = u[e];
				e !== "willChange" && c[e] !== void 0 && Pu(t) && (l && t.get() !== l[e] ? c[e] = t.get() : t.set(c[e]));
			}
		}
		mount(e) {
			let t = this.presenceContext;
			if (this.hasBeenMounted && t?.isPresent !== !1 && !t?.keepValuesOnRemount) for (let e in this.initialValues) this.values.get(e)?.jump(this.initialValues[e]), this.latestValues[e] = this.initialValues[e];
			if (this.current = e, sd.set(e, this), this.projection?.instance || this.projection?.mount(e), this.isVariantNode && !this.isControllingVariants) {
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
			this.shouldReduceMotion = n !== "never" && (n === "always" || (ih.current || oh(), rh.current)), this.shouldSkipAnimations = this.skipAnimationsConfig ?? !1, this.parent?.addChild(this), this.update(this.props, this.presenceContext), this.hasBeenMounted = !0;
		}
		unmount() {
			this.projection?.unmount(), Kr(this.notifyUpdate);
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
			if (n?.bind && zc.has(e) && this.current instanceof HTMLElement) {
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
			this.props.onUpdate && L.preRender(this.notifyUpdate), this.projection && $s.has(e) && (this.projection.isTransformDirty = !0);
		}
		sortNodePosition(e) {
			return !this.current || !e.current || !this.sortInstanceNodePosition || this.type !== e.type ? 0 : this.sortInstanceNodePosition(this.current, e.current);
		}
		updateFeatures() {
			let e = "animation";
			for (e in Mg) {
				let t = Mg[e];
				if (!t) continue;
				let { isEnabled: n, Feature: r } = t;
				if (!this.features[e] && r && n(this.props) && (this.features[e] = new r(this)), this.features[e]) {
					let t = this.features[e];
					t.isMounted ? t.update() : (t.mount(), t.isMounted = !0);
				}
			}
		}
		measureViewportBox() {
			return this.current ? this.measureInstanceViewportBox(this.current, this.props) : xd();
		}
		update(e, t) {
			let { transformTemplate: n, onUpdate: r } = this.props;
			(e.transformTemplate || n) && this.current && (this.requestFlush(), this.queueAll()), (e.transformTemplate && !n || e.onUpdate && !r) && Ya.get(this.current)?.demote(), this.prevProps = this.props, this.props = e, this.prevPresenceContext = this.presenceContext, this.presenceContext = t;
			for (let t = 0; t < Wg.length; t++) {
				let n = Wg[t], r = e["on" + n];
				this.propEventSubscriptions[n]?.(), this.propEventSubscriptions[n] = r ? this.on(n, r) : void 0;
			}
			this.prevMotionValues = Hg(this, this.scrapeMotionValuesFromProps(e, this.prevProps || {}, this), this.prevMotionValues), this.handleChildMotionValue?.();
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
			return n != null && (typeof n == "string" && (qt(n) || P(n)) ? n = parseFloat(n) : typeof n != "number" && !$i.test(n) && $i.test(t) && (n = Ks(e, t)), this.setBaseTarget(e, Pu(n) ? n.get() : n)), Pu(n) ? n.get() : n;
		}
		setBaseTarget(e, t) {
			this.baseTarget[e] = t;
		}
		on(e, t) {
			return (this.events[e] || (this.events[e] = new on())).add(t);
		}
		notify(e, ...t) {
			this.events[e]?.notify(...t);
		}
		scheduleRenderMicrotask() {
			nf.render(this.renderNow);
		}
	};
})), qg, Jg = o((() => {
	Fu(), od(), Ld(), Kg(), qg = class extends Gg {
		constructor(e, t) {
			super(e, t), this.KeyframeResolver = ad;
		}
		sortInstanceNodePosition(e, t) {
			return e.compareDocumentPosition(t) & 2 ? 1 : -1;
		}
		getBaseTargetFromProps(e, t) {
			let n = e.style;
			return n ? n[t] : void 0;
		}
		queueAll(e) {
			super.queueAll(e), this.props.transformTemplate && this.queue(Md(this.current, this));
		}
		flush() {
			this.projection?.prepareFlush(this), super.flush(), this.current && this.projection?.applyProjectionStyles(this.current.style, this.props.style);
		}
		handleChildMotionValue() {
			this.childSubscription && (this.childSubscription(), delete this.childSubscription);
			let { children: e } = this.props;
			Pu(e) && (this.childSubscription = e.on("change", (e) => {
				this.current && (this.current.textContent = `${e}`);
			}));
		}
	};
})), Yg, Xg = o((() => {
	Yg = class {
		constructor(e) {
			this.isMounted = !1, this.node = e;
		}
		update() {}
	};
}));
// node_modules/motion-dom/dist/es/render/utils/is-forced-motion-value.mjs
function Zg(e, { layout: t, layoutId: n }) {
	return $s.has(e) || e.startsWith("origin") || (t || n !== void 0) && (!!sf[e] || e === "opacity");
}
var Qg = o((() => {
	ec(), cf();
}));
// node_modules/motion-dom/dist/es/render/html/utils/scrape-motion-values.mjs
function $g(e, t, n) {
	let r = e.style, i = t?.style, a = {};
	if (!r) return a;
	for (let t in r) (Pu(r[t]) || i && Pu(i[t]) || Zg(t, e) || n?.getValue(t)?.liveStyle !== void 0) && (a[t] = r[t]);
	return a;
}
var e_ = o((() => {
	Fu(), Qg();
}));
// node_modules/motion-dom/dist/es/render/html/HTMLVisualElement.mjs
function t_(e) {
	return window.getComputedStyle(e);
}
var n_, r_ = o((() => {
	ai(), ec(), Rs(), ef(), Jg(), Ld(), e_(), n_ = class extends qg {
		constructor(e, t) {
			super(e, t), this.type = "html", this.bind = Fd;
		}
		mount(e) {
			super.mount(e);
		}
		readValueFromInstance(e, t) {
			if ($s.has(t)) return this.projection?.isProjecting ? Cs(t) : Ls(e, t);
			{
				let n = t_(e), r = (ti(t) ? n.getPropertyValue(t) : n[t]) || 0;
				return typeof r == "string" ? r.trim() : r;
			}
		}
		measureInstanceViewportBox(e, { transformPagePoint: t }) {
			return $d(e, t);
		}
		scrapeMotionValuesFromProps(e, t, n) {
			return $g(e, t, n);
		}
	};
}));
// node_modules/motion-dom/dist/es/render/svg/utils/scrape-motion-values.mjs
function i_(e, t, n) {
	let r = $g(e, t, n);
	for (let n in e) if (n !== "children" && (Pu(e[n]) || Pu(t[n]))) {
		let t = Qs.indexOf(n) === -1 ? n : "attr" + n.charAt(0).toUpperCase() + n.substring(1);
		r[t] = e[n];
	}
	return r;
}
var a_ = o((() => {
	Fu(), ec(), e_();
})), o_, s_ = o((() => {
	ec(), Sd(), Yd(), Jg(), Rs(), a_(), o_ = class extends qg {
		constructor(e, t) {
			super(e, t), this.type = "svg", this.measureInstanceViewportBox = xd, this.bind = qd;
		}
		getBaseTargetFromProps(e, t) {
			return $s.has(t) ? super.getBaseTargetFromProps(e, t) ?? Cs(t) : e[t];
		}
		getDefaultValue(e) {
			return $s.has(e) ? this.latestValues[e] ?? Cs(e) : void 0;
		}
		readValueFromInstance(e, t) {
			return Jd(e, t);
		}
		scrapeMotionValuesFromProps(e, t, n) {
			return i_(e, t, n);
		}
	};
}));
// node_modules/motion-dom/dist/es/render/utils/shallow-compare.mjs
function c_(e, t) {
	if (!Array.isArray(t)) return !1;
	let n = t.length;
	if (n !== e.length) return !1;
	for (let r = 0; r < n; r++) if (t[r] !== e[r]) return !1;
	return !0;
}
// node_modules/motion-dom/dist/es/render/utils/animation-state.mjs
function l_(e) {
	let t = (t) => Promise.all(t.map(({ animation: t, options: n }) => Xu(e, t, n))), n = d_(), r = !0, i = !1;
	function a(a) {
		let { props: o, parent: s, manuallyAnimateOnMount: c } = e, { initial: l } = o, u = r || i, d = [], f = (t = l) => typeof t != "boolean" && Tu(e, Array.isArray(t) ? t[0] : t, e.presenceContext?.custom) || void 0, p, m = {}, h = 1e400, g = e;
		do
			g = g.props.inherit !== !1 && g.parent;
		while (g && !g.isControllingVariants);
		let _ = u && m_(f(l ?? (g && g.props.initial))?.transition);
		if (f_.forEach((t, r) => {
			let i = n[t], l = o[t], f = g && g.props[t], v = l === void 0 ? Fg(f) || f === !1 ? f : void 0 : l, y = Fg(v), b = t === a ? i.isActive : null, x = y && l === void 0 && !(u && c);
			if (i.protectedKeys = m, !i.isActive && b === null || !v && !i.prevProp || Pg(v) || typeof v == "boolean") return;
			if (b === !1 && (h = r), t === "exit" && i.isActive && b !== !0) {
				m = {
					...m,
					...i.prevResolvedValues
				};
				return;
			}
			let S = u_(i.prevProp, v), C = S || y && (b && !x || r > h), w = !1, T = Array.isArray(v) ? v : [v], ee = {}, E;
			if (b !== !1) for (let n of T) {
				let { transition: r, transitionEnd: i, ...a } = Tu(e, n, Eu(e, t)) || {};
				Object.assign(ee, a, i), E = m_(r) || E;
			}
			let { prevResolvedValues: te } = i;
			i.protectedKeys = { ...m };
			for (let t in {
				...te,
				...ee
			}) {
				if (t in m) continue;
				let n = ee[t], r = te[t], a = Array.isArray(n) && Array.isArray(r) ? !c_(n, r) || S : n !== r, o;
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
					let t = Tu(s, n)?.transition?.delayChildren;
					r.delay = Al(s.enteringChildren, e, t);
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
				t[a] = (c === void 0 ? u !== void 0 && !Pu(u) ? u : e.initialValues[a] === void 0 ? e.baseTarget[a] : void 0 : c) ?? null;
			}), r && (t.transition = r), d.push({ animation: t });
		}
		let v = u && e.blockInitialAnimation || r && !c && (o.initial === !1 || o.initial === o.animate);
		return r = i = !1, !v && d.length ? t(d) : Promise.resolve();
	}
	function o(t, r) {
		if (n[t].isActive === r) return Promise.resolve();
		e.variantChildren?.forEach((e) => e.animationState?.setActive(t, r)), n[t].isActive = r;
		let i = a(t);
		for (let e in n) n[e].protectedKeys = p_;
		return i;
	}
	return {
		animateVisualElement: Xu,
		setTarget: Mu,
		animateChanges: a,
		setActive: o,
		setAnimateFunction: (n) => {
			t = n(e);
		},
		getState: () => n,
		reset: () => {
			n = d_(), i = !0;
		}
	};
}
function u_(e, t) {
	return typeof t == "string" ? t !== e : Array.isArray(t) ? !c_(t, e) : !1;
}
function d_() {
	let e = {};
	for (let t of Ig) e[t] = {
		isActive: t === "animate",
		protectedKeys: p_,
		needsAnimating: {},
		prevResolvedValues: p_,
		out: {}
	};
	return e;
}
var f_, p_, m_, h_ = o((() => {
	Zu(), Ml(), Fu(), Du(), Nu(), Rg(), f_ = /* @__PURE__ */ [...Ig].reverse(), p_ = {}, m_ = (e) => e?.out === !0 ? e : e?.out;
}));
// node_modules/motion-dom/dist/es/render/utils/build-props.mjs
function g_(e, t, n, r) {
	let i = {}, a = {
		style: Object.create(__),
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
	n.transformTemplate && Md(a, o);
	for (let e in o.shared) o.shared[e]();
	return a;
}
var __, v_ = o((() => {
	Ld(), __ = { setProperty(e, t) {
		this[e] = t;
	} };
})), y_, b_ = o((() => {
	Ld(), Yd(), Bd(), y_ = (e, t, n) => (e.tagName === "svg" ? n !== "viewBox" : zd.includes(n)) ? Nd(e, t, n) : Kd(e, t, n);
})), x_ = o((() => {
	Yn(), F(), vs(), za(), Ss(), bc(), El(), tr(), Ja(), Ka(), Ol(), Qc(), Ml(), Rl(), mu(), Ql(), vu(), Yl(), ai(), tu(), bu(), qu(), Zu(), Yu(), Vu(), Uu(), Rr(), Ma(), Ir(), cr(), ur(), od(), B(), Ic(), Rc(), Xc(), ar(), Bc(), Su(), ec(), zo(), Jr(), Ld(), Yd(), Dd(), ef(), cd(), fd(), gd(), Za(), Ud(), Wr(), rf(), Kn(), of(), nh(), Of(), Rs(), ch(), ah(), vd(), dh(), Ha(), ag(), ng(), Nh(), Ih(), Rh(), ug(), Oh(), Jh(), kg(), hg(), jh(), fg(), ph(), Zn(), ku(), uf(), Ea(), ud(), mf(), Ca(), ua(), ya(), pa(), bs(), Fa(), bf(), Fu(), Ii(), Ti(), Pi(), xi(), ea(), J(), Us(), Gs(), Oc(), Ec(), ui(), Mi(), G(), Xs(), Sc(), zu(), Lu(), vf(), Jg(), Xg(), r_(), Sd(), Kg(), s_(), Ng(), h_(), Rg(), Vg(), Qg(), Ug(), Du(), Nu(), Qf(), up(), _p(), jp(), Xm(), Ip(), Vp(), Gp(), Ff(), vh(), gh(), Jp(), Xp(), ff(), gf(), Km(), Qm(), eh(), Qp(), Np(), Pc(), v_(), b_(), e_(), Bd(), a_(), Br(), cf();
}));
// node_modules/framer-motion/dist/es/motion/features/definitions.mjs
x_();
var S_ = !1;
function C_(e) {
	return !!this[e];
}
function w_() {
	if (S_) return jg();
	let e = {
		animation: ["variants", ...Ig],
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
		t[n] = { isEnabled: (e) => r.some(C_, e) };
	}
	return Ag(t), S_ = !0, t;
}
// node_modules/framer-motion/dist/es/motion/features/load-features.mjs
function T_(e) {
	let t = w_();
	for (let n in e) t[n] = {
		...t[n],
		...e[n]
	};
}
// node_modules/framer-motion/dist/es/motion/features/animation/exit.mjs
x_();
var E_ = 0, D_ = class extends Yg {
	constructor() {
		super(...arguments), this.id = E_++;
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
					let { transition: t, transitionEnd: n, ...r } = Tu(this.node, e) || {};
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
}, O_ = !1, k_ = () => {
	O_ || (O_ = !0, T_({ exit: { Feature: D_ } }));
}, A_ = /* @__PURE__ */ (0, b.createContext)({
	transformPagePoint: (e) => e,
	isStatic: !1,
	reducedMotion: "never"
});
// node_modules/framer-motion/dist/es/utils/use-composed-ref.mjs
function j_(e, t) {
	if (typeof e == "function") return e(t);
	e != null && (e.current = t);
}
function M_(...e) {
	return (t) => {
		let n = !1, r = e.map((e) => {
			let r = j_(e, t);
			return !n && typeof r == "function" && (n = !0), r;
		});
		if (n) return () => {
			for (let t = 0; t < r.length; t++) {
				let n = r[t];
				typeof n == "function" ? n() : j_(e[t], null);
			}
		};
	};
}
function N_(...e) {
	return b.useCallback(M_(...e), e);
}
// node_modules/framer-motion/dist/es/components/AnimatePresence/PopChild.mjs
x_();
var P_ = (e) => {
	let { width: t, height: n } = e?.getBoundingClientRect() || {};
	return [t / e?.offsetWidth || 1, n / e?.offsetHeight || 1];
}, F_ = (e) => {
	let { left: t, top: n } = e.getBoundingClientRect(), r = e;
	for (; r = r.parentElement || r.parentNode?.host;) {
		let { scrollLeft: e, scrollTop: i } = r;
		if (e || i) {
			let [a, o] = P_(r);
			t += e * a, n += i * o;
		}
		if (getComputedStyle(r).position === "fixed") break;
	}
	let [i, a] = P_(e.offsetParent);
	return [t / i, n / a];
}, I_ = class extends b.Component {
	getSnapshotBeforeUpdate(e) {
		let t = this.props.getElement();
		if (ld(t) && e.isPresent && !this.props.isPresent && this.props.pop !== !1) {
			let e = t.offsetParent, n = ld(e) && e.offsetWidth || 0, r = ld(e) && e.offsetHeight || 0, i = getComputedStyle(t), a = this.props.sizeRef.current;
			a.height = parseFloat(i.height), a.width = parseFloat(i.width), a.top = t.offsetTop, a.left = t.offsetLeft, a.right = n - a.width - a.left, a.bottom = r - a.height - a.top, a.direction = i.direction, a.point = F_(t);
		}
		return null;
	}
	componentDidUpdate() {}
	render() {
		return this.props.children;
	}
};
function L_({ children: e, isPresent: t, anchorX: n, anchorY: r, root: i, pop: a, popNode: o }) {
	let s = (0, b.useId)(), c = (0, b.useRef)(null), l = (0, b.useRef)({
		width: 0,
		height: 0,
		top: 0,
		left: 0,
		right: 0,
		bottom: 0,
		direction: "ltr"
	}), { nonce: u } = (0, b.useContext)(A_), d = N_(c, a === !1 ? void 0 : e.props?.ref ?? e?.ref), f = () => c.current || o?.current?.current, p = (e) => {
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
		return nf.setup(() => {
			let [e, t] = F_(r);
			g = l.current.point[0] - e, _ = l.current.point[1] - t;
		}), nf.read(() => {
			let { sheet: e } = m;
			if (!e || !g && !_) return;
			let t = l.current;
			t.left += g, t.right -= g, t.top += _, t.bottom -= _, e.deleteRule(0), p(e);
		}), () => {
			c(), r.removeAttribute("data-motion-pop-id"), h.contains(m) && h.removeChild(m);
		};
	}, [t]), (0, T.jsx)(I_, {
		isPresent: t,
		getElement: f,
		sizeRef: l,
		pop: a,
		children: a === !1 ? e : b.cloneElement(e, { ref: d })
	});
}
// node_modules/framer-motion/dist/es/components/AnimatePresence/PresenceChild.mjs
zt();
var R_ = ({ children: e, initial: t, isPresent: n, onExitComplete: r, custom: i, presenceAffectsLayout: a, mode: o, anchorX: s, anchorY: c, root: l }) => {
	k_();
	let u = Ft(z_), d = (0, b.useId)(), f = (0, b.useRef)(), p = (0, b.useRef)(n), m = (0, b.useRef)(r);
	It(() => {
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
	}, [n]), e = (0, T.jsx)(L_, {
		pop: o === "popLayout",
		isPresent: n,
		anchorX: s,
		anchorY: c,
		root: l,
		popNode: f,
		children: e
	}), (0, T.jsx)(Rt.Provider, {
		value: g,
		children: e
	});
};
function z_() {
	return /* @__PURE__ */ new Map();
}
// node_modules/framer-motion/dist/es/components/AnimatePresence/use-presence.mjs
function B_(e = !0) {
	let t = (0, V_.useContext)(Rt);
	if (t === null) return [!0, null];
	let { isPresent: n, onExitComplete: r, register: i } = t, a = (0, V_.useId)();
	(0, V_.useEffect)(() => {
		if (e) return i(a);
	}, [e]);
	let o = (0, V_.useCallback)(() => e && r && r(a), [
		a,
		r,
		e
	]);
	return !n && r ? [!1, o] : [!0];
}
var V_, H_ = o((() => {
	V_ = /* @__PURE__ */ u(f(), 1), zt();
})), U_ = (e) => e.key || "";
function W_(e) {
	let t = [];
	return b.Children.forEach(e, (e) => {
		(0, b.isValidElement)(e) && t.push(e);
	}), t;
}
Pt(), H_();
var G_ = ({ children: e, custom: t, initial: n = !0, onExitComplete: r, presenceAffectsLayout: i = !0, mode: a = "sync", propagate: o = !1, anchorX: s = "left", anchorY: c = "top", root: l }) => {
	let [u, d] = B_(o), f = (0, b.useMemo)(() => W_(e), [e]), p = o && !u ? [] : f.map(U_), m = (0, b.useRef)(!0), h = Ft(() => /* @__PURE__ */ new Map()), g = (0, b.useRef)(/* @__PURE__ */ new Set()), [_, v] = (0, b.useState)(f), [y, x] = (0, b.useState)(f);
	It(() => {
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
	}, [y]), It(() => {
		m.current = !1;
		for (let e = 0; e < y.length; e++) {
			let t = U_(y[e]);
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
			let r = p.indexOf(U_(n));
			r === -1 ? (e.splice(t++, 0, n), C.push(n)) : t = r + C.length + 1;
		}
		return C.every((e) => h.get(U_(e))) ? e = f : a === "wait" && (e = C), x(W_(e)), v(f), null;
	}
	let { forceRender: w } = (0, b.useContext)(Nt);
	return (0, T.jsx)(T.Fragment, { children: y.map((e) => {
		let _ = U_(e), b = o && !u ? !1 : f === y || p.includes(_);
		return (0, T.jsx)(R_, {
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
}, K_ = /* @__PURE__ */ (0, b.createContext)({ strict: !1 });
// node_modules/framer-motion/dist/es/components/MotionConfig/index.mjs
x_();
function q_({ children: e, ...t }) {
	let n = (0, b.useContext)(A_);
	t = {
		...n,
		...t
	}, t.transition = Xl(t.transition, n.transition), t.isStatic = Ft(() => t.isStatic);
	let r = (0, b.useMemo)(() => t, [
		JSON.stringify(t.transition),
		t.transformPagePoint,
		t.reducedMotion,
		t.skipAnimations,
		t.isValidProp
	]);
	return (0, T.jsx)(A_.Provider, {
		value: r,
		children: e
	});
}
// node_modules/framer-motion/dist/es/context/MotionContext/index.mjs
var J_ = /* @__PURE__ */ (0, b.createContext)({});
// node_modules/framer-motion/dist/es/context/MotionContext/utils.mjs
x_();
function Y_(e, t) {
	if (zg(e)) {
		let { initial: t, animate: n } = e;
		return {
			initial: t === !1 || Fg(t) ? t : void 0,
			animate: Fg(n) ? n : void 0
		};
	}
	return e.inherit === !1 ? {} : t;
}
// node_modules/framer-motion/dist/es/context/MotionContext/create.mjs
function X_(e) {
	let { initial: t, animate: n } = Y_(e, (0, b.useContext)(J_));
	return (0, b.useMemo)(() => ({
		initial: t,
		animate: n
	}), [Z_(t), Z_(n)]);
}
function Z_(e) {
	return Array.isArray(e) ? e.join(" ") : e;
}
// node_modules/framer-motion/dist/es/render/html/use-props.mjs
x_();
function Q_(e, t, n) {
	for (let r in t) !Pu(t[r]) && !Zg(r, n) && (e[r] = t[r]);
}
function $_(e, t) {
	return (0, b.useMemo)(() => ({ ...g_(Nd, t, e).style }), [t]);
}
function e1(e, t) {
	let n = e.style || {}, r = {};
	return Q_(r, n, e), Object.assign(r, $_(e, t)), r;
}
function t1(e, t) {
	let n = {}, r = e1(e, t);
	return e.drag && e.dragListener !== !1 && (n.draggable = !1, r.userSelect = r.WebkitUserSelect = r.WebkitTouchCallout = "none", r.touchAction = e.drag === !0 ? "none" : `pan-${e.drag === "x" ? "y" : "x"}`), e.tabIndex === void 0 && (e.onTap || e.onTapStart || e.whileTap) && (n.tabIndex = 0), n.style = r, n;
}
// node_modules/framer-motion/dist/es/render/svg/use-props.mjs
x_();
function n1(e, t, n, r) {
	let i = (0, b.useMemo)(() => {
		let { attrs: n, style: i } = g_(y_, t, e, r);
		return {
			...n,
			style: { ...i }
		};
	}, [t]);
	if (e.style) {
		let t = {};
		return Q_(t, e.style, e), {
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
var r1 = /* @__PURE__ */ new Set(/* @__PURE__ */ "animate.exit.variants.initial.style.values.transition.transformTemplate.custom.inherit.onBeforeLayoutMeasure.onAnimationStart.onAnimationComplete.onUpdate.onDragStart.onDrag.onDragEnd.onMeasureDragConstraints.onDirectionLock.onDragTransitionEnd._dragX._dragY.onHoverStart.onHoverEnd.onViewportEnter.onViewportLeave.globalTapTarget.tap.propagate.ignoreStrict.viewport.pinch".split("."));
function i1(e) {
	return e.startsWith("while") || e.startsWith("drag") && e !== "draggable" || e.startsWith("layout") || e.startsWith("onTap") || e.startsWith("onPan") || e.startsWith("onLayout") || r1.has(e);
}
// node_modules/framer-motion/dist/es/render/dom/utils/filter-props.mjs
x_();
function a1(e, t) {
	return e.startsWith("on") ? !i1(e) : t?.(e) ?? !i1(e);
}
function o1(e, t, n, r) {
	let i = {};
	for (let a in e) a === "values" && typeof e.values == "object" || Pu(e[a]) || (a === "fx" ? e.fx && (i.fx = "") : (a1(a, r) || n === !0 && i1(a) || !t && !i1(a) || e.draggable && a.startsWith("onDrag")) && (i[a] = e[a]));
	return i;
}
// node_modules/framer-motion/dist/es/render/svg/lowercase-elements.mjs
var s1 = [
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
function c1(e) {
	return typeof e != "string" || e.includes("-") ? !1 : !!(s1.indexOf(e) > -1 || /[A-Z]/u.test(e));
}
// node_modules/framer-motion/dist/es/render/dom/use-render.mjs
x_();
function l1(e, t, n, { latestValues: r }, i, a = !1, o, s) {
	let c = (o ?? c1(e) ? n1 : t1)(t, r, i, e), l = o1(t, typeof e == "string", a, s), { children: u } = t, d = (0, b.useMemo)(() => Pu(u) ? u.get() : u, [u]);
	return (0, b.createElement)(e, e === b.Fragment ? { children: d } : {
		...l,
		...c,
		ref: n,
		children: d
	});
}
x_(), zt();
function u1({ scrapeMotionValuesFromProps: e }, t, n, r) {
	let i = {};
	return {
		latestValues: d1(t, n, r, e, i),
		motionValues: i
	};
}
function d1(e, t, n, r, i) {
	let a = {}, o = r(e, {});
	for (let e in o) a[e] = i[e] = hf(o[e]);
	let { initial: s, animate: c } = e, l = zg(e), u = Bg(e);
	t && u && !l && e.inherit !== !1 && (s === void 0 && (s = t.initial), c === void 0 && (c = t.animate));
	let d = n ? n.initial === !1 : !1;
	d = d || s === !1;
	let f = d ? c : s;
	if (f && typeof f != "boolean" && !Pg(f)) {
		let t = Array.isArray(f) ? f : [f];
		for (let n = 0; n < t.length; n++) {
			let r = wu(e, t[n]);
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
var f1 = (e) => (t, n) => {
	let r = (0, b.useContext)(J_), i = (0, b.useContext)(Rt), a = () => u1(e, t, r, i);
	return n ? a() : Ft(a);
};
// node_modules/framer-motion/dist/es/render/html/use-html-visual-state.mjs
x_();
var p1 = /*@__PURE__*/ f1({ scrapeMotionValuesFromProps: $g });
// node_modules/framer-motion/dist/es/render/svg/use-svg-visual-state.mjs
x_();
var m1 = /*@__PURE__*/ f1({ scrapeMotionValuesFromProps: i_ });
// node_modules/framer-motion/dist/es/utils/is-shallow-equal.mjs
function h1(e, t, n = (e, t) => e === t) {
	if (e === t) return !0;
	let r = e?.constructor;
	if (!t || r !== t.constructor || r !== Object && r !== Array) return !1;
	let i = 0;
	for (let r in t) if (i++, !n(e[r], t[r])) return !1;
	for (let t in e) i--;
	return !i;
}
// node_modules/framer-motion/dist/es/motion/utils/symbol.mjs
var g1 = /* @__PURE__ */ Symbol.for("motionComponentSymbol");
// node_modules/framer-motion/dist/es/motion/utils/use-motion-ref.mjs
function _1(e, t, n) {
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
var v1, y1, b1 = o((() => {
	v1 = /* @__PURE__ */ u(f(), 1), y1 = /* @__PURE__ */ (0, v1.createContext)({});
}));
x_(), zt(), b1();
function x1(e, t, n, r, i, a) {
	let { visualElement: o, project: s } = (0, b.useContext)(J_), c = (0, b.useContext)(K_), l = (0, b.useContext)(Rt), u = (0, b.useContext)(A_), d = u.reducedMotion, f = u.skipAnimations, p = (0, b.useRef)(null), m = (0, b.useRef)(!1);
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
	let h = p.current, g = (0, b.useContext)(y1);
	h && i && (h.type === "html" || h.type === "svg") && (s?.(), i.create(h, n, g)), (0, b.useInsertionEffect)(() => {
		h && h.props !== n && h.update(n, l);
	});
	let _ = n[Bu], v = (0, b.useRef)(!!_ && typeof window < "u" && !window.MotionHandoffIsComplete?.(_) && window.MotionHasOptimisedAnimation?.(_));
	return It(() => {
		m.current && h && (h.animationState?.animateChanges(), h.enteringChildren = void 0);
	}, []), It(() => {
		m.current = !0, h && (window.MotionIsMounted = !0, h.updateFeatures(), h.scheduleRenderMicrotask(), v.current && h.animationState?.animateChanges());
	}), (0, b.useEffect)(() => {
		h && (v.current || h.animationState?.animateChanges(), v.current && (queueMicrotask(() => {
			window.MotionHandoffMarkAsComplete?.(_);
		}), v.current = !1), h.enteringChildren = void 0);
	}), h;
}
x_(), Pt();
function S1(e, { forwardMotionProps: t = !1, type: n } = {}, r, i, a) {
	r && T_(r);
	let o = n ? n === "svg" : c1(e), s = o ? m1 : p1;
	function c(n, r) {
		let c, l = T1(n);
		Ft(() => !!$m.current?.sharedNodes.get(l)?.lead && n.initial) && (n = {
			...n,
			initial: !1
		});
		let u = {
			...(0, b.useContext)(A_),
			...n,
			layoutId: l
		}, { isStatic: d, isValidProp: f } = u, p = X_(n), m = s(n, d);
		if (d && C1(n), !d && typeof window < "u") {
			let t = a?.(u, p), n = (0, b.useRef)(void 0), r = E1(u);
			p.visualElement = x1(e, m, u, i, r.ProjectionNode, o), (r.isEnabled || p.visualElement?.projection?.options.layoutId) && (c = n.current || (n.current = t || r.MeasureLayout));
		}
		return (0, T.jsxs)(J_.Provider, {
			value: p,
			children: [c && p.visualElement ? (0, T.jsx)(c, {
				visualElement: p.visualElement,
				...u
			}) : null, l1(e, n, _1(m, p.visualElement, r), m, d, t, o, f)]
		});
	}
	c.displayName = `motion.${typeof e == "string" ? e : `create(${e.displayName ?? e.name ?? ""})`}`;
	let l = (0, b.forwardRef)(c), u = typeof e == "string" ? (0, b.memo)(l, w1) : l;
	return u[g1] = e, u;
}
function C1(e) {
	let [, t] = (0, b.useReducer)((e) => e + 1, 0);
	(0, b.useEffect)(() => {
		let n = [], r = () => queueMicrotask(t), i = (e = {}) => {
			for (let t in e) {
				let i = e[t];
				Pu(i) && n.push(i.on("change", r));
			}
		};
		return i(e), i(e.style), () => n.forEach((e) => e());
	});
}
var w1 = (e, t) => !t.layout && t.layoutId === void 0 && !t.drag && h1(e, t, h1);
function T1({ layoutId: e }) {
	let t = (0, b.useContext)(Nt).id;
	return t && e !== void 0 ? t + "-" + e : e;
}
function E1(e) {
	let { drag: t, layout: n } = w_();
	return {
		...t,
		...n,
		isEnabled: t?.isEnabled(e) || n?.isEnabled(e)
	};
}
// node_modules/framer-motion/dist/es/render/components/create-proxy.mjs
function D1(e, t, n) {
	if (typeof Proxy > "u") return S1;
	let r = /* @__PURE__ */ new Map(), i = (r, i) => S1(r, i, e, t, n);
	return new Proxy(i, { get: (e, t) => t === "create" ? i : (r.has(t) || r.set(t, i(t)), r.get(t)) });
}
// node_modules/framer-motion/dist/es/render/dom/create-visual-element.mjs
x_();
var O1 = (e, t) => t.isSVG ?? c1(e) ? new o_(t) : new n_(t, { allowProjection: e !== b.Fragment });
// node_modules/framer-motion/dist/es/motion/features/animation/index.mjs
x_();
var k1 = class extends Yg {
	constructor(e) {
		super(e), e.animationState || (e.animationState = l_(e));
	}
	updateAnimationControlsSubscription() {
		let { animate: e } = this.node.getProps();
		Pg(e) && (this.unmountControls = e.subscribe(this.node));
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
function A1() {
	return typeof window > "u" ? N1 : (F1("addEventListener"), () => {
		F1("removeEventListener"), N1();
	});
}
var j1, M1, N1, P1, F1, I1 = o((() => {
	x_(), M1 = (e) => {
		j1 = fh(e) ? e : void 0;
	}, N1 = () => {
		j1 = void 0;
	}, P1 = {
		pointerdown: M1,
		pointerup: N1,
		pointercancel: N1
	}, F1 = (e) => {
		for (let t in P1) window[e](t, P1[t], !0);
	};
})), L1, R1 = o((() => {
	x_(), F(), I1(), L1 = class extends Yg {
		constructor(e) {
			super(e), this.removeGroupControls = $t, this.removeListeners = $t, this.controls = new ig(e);
		}
		mount() {
			let { dragControls: e } = this.node.getProps();
			e && (this.removeGroupControls = e.subscribe(this.controls)), this.removeListeners = this.controls.addListeners() || $t;
			let { current: t } = this.node;
			j1 && t?.contains(j1.target) && this.controls.press(j1);
		}
		update() {
			let { dragControls: e, drag: t } = this.node.getProps(), { dragControls: n, drag: r } = this.node.prevProps || {};
			e !== n && (this.removeGroupControls(), e && (this.removeGroupControls = e.subscribe(this.controls))), r && !t && this.controls.stop(void 0, void 0, r);
		}
		unmount() {
			this.removeGroupControls(), this.removeListeners(), this.controls.isDragging || this.controls.endPanSession();
		}
	};
})), z1, B1, V1 = o((() => {
	x_(), z1 = (e) => (t, n) => {
		e && L.update(() => e(t, n), !1, !0);
	}, B1 = class extends Yg {
		onPointerDown(e) {
			this.session = new Eh(e, this.createPanHandlers(), {
				transformPagePoint: this.node.getTransformPagePoint(),
				contextWindow: this.node.current?.ownerDocument.defaultView
			});
		}
		createPanHandlers() {
			let { onPanSessionStart: e, onPanStart: t, onPan: n, onPanEnd: r } = this.node.getProps();
			return {
				onSessionStart: z1(e),
				onStart: z1(t),
				onMove: z1(n),
				onEnd: (e, t) => {
					delete this.session, r && L.postRender(() => r(e, t));
				}
			};
		}
		mount() {
			this.removePointerDownListener = _h(this.node.current, "pointerdown", (e) => this.onPointerDown(e));
		}
		update() {
			this.session?.updateHandlers(this.createPanHandlers());
		}
		unmount() {
			this.removePointerDownListener(), this.session?.end();
		}
	};
})), H1, U1 = o((() => {
	R1(), V1(), H1 = {
		pan: { Feature: B1 },
		drag: { Feature: L1 }
	};
}));
// node_modules/framer-motion/dist/es/gestures/hover.mjs
x_();
function W1(e, t, n, r, i) {
	let { props: a } = e, o = "while" + n;
	!i && e.animationState && a[o] && e.animationState.setActive(o, r === "Start");
	let s = a["on" + n + r];
	s && L.postRender(() => s(t, mh(t)));
}
var G1 = class extends Yg {
	mount() {
		let { current: e } = this.node;
		e && (this.unmount = lg(e, (e, t) => (W1(this.node, t, "Hover", "Start"), (e) => W1(this.node, e, "Hover", "End"))));
	}
	unmount() {}
};
x_(), F();
var K1 = class extends Yg {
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
		this.unmount = tn(qm(this.node.current, "focus", () => this.onFocus()), qm(this.node.current, "blur", () => this.onBlur()));
	}
	unmount() {}
};
// node_modules/framer-motion/dist/es/gestures/press.mjs
x_();
function q1(e, t, n, r) {
	e.current instanceof HTMLButtonElement && e.current.disabled || W1(e, t, "Tap", n, r);
}
var J1 = class extends Yg {
	constructor() {
		super(...arguments), this.options = {};
	}
	mount() {
		let { current: e } = this.node;
		e && (this.update(), this.unmount = Cg(e, (e, t) => (q1(this.node, t, "Start"), {
			onComplete: (e, { success: t }) => q1(this.node, e, t ? "" : "Cancel"),
			onRepeat: () => q1(this.node, t, "", !0)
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
}, Y1 = /* @__PURE__ */ new WeakMap();
function X1({ root: e, ...t }) {
	let n = e || document, r = Y1.get(n);
	r || Y1.set(n, r = {});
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
function Z1({ observer: e, handlers: t }, n, r) {
	let i = t.get(n);
	i ? (e.unobserve(n), typeof i == "function" ? t.set(n, /* @__PURE__ */ new Set([i, r])) : i.add(r)) : t.set(n, r), e.observe(n);
}
function Q1({ observer: e, handlers: t }, n, r) {
	let i = t.get(n);
	if (i) {
		if (typeof i == "function") {
			if (i !== r) return;
		} else if (!i.delete(r) || i.size) return;
		t.delete(n), e.unobserve(n);
	}
}
function $1(e, t, n) {
	let r = X1(t);
	return Z1(r, e, n), () => Q1(r, e, n);
}
// node_modules/framer-motion/dist/es/motion/features/viewport/index.mjs
x_();
var e0 = {
	some: 0,
	all: 1
};
function t0({ viewport: e = {} }, { viewport: t = {} } = {}) {
	return (n) => e[n] !== t[n];
}
// node_modules/framer-motion/dist/es/motion/features/gestures.mjs
var n0 = {
	inView: { Feature: class extends Yg {
		startObserver() {
			this.stopObserver?.();
			let { viewport: e = {} } = this.node.getProps(), { root: t, margin: n, amount: r = "some", once: i } = e;
			if (i && this.hasEnteredView) return;
			let a = {
				root: t ? t.current : void 0,
				rootMargin: n,
				threshold: typeof r == "number" ? r : e0[r]
			}, o = (e) => {
				let { isIntersecting: t } = e;
				if (!this.isInView == !t || (this.isInView = t, i && !t && this.hasEnteredView)) return;
				t && (this.hasEnteredView = !0, i && this.stopObserver?.()), this.node.animationState?.setActive("whileInView", t);
				let { onViewportEnter: n, onViewportLeave: r } = this.node.getProps();
				(t ? n : r)?.(e);
			};
			this.stopObserver = $1(this.node.current, a, o);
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
			].some(t0(e, t)) && this.startObserver();
		}
		unmount() {
			this.stopObserver?.(), this.hasEnteredView = !1, this.isInView = !1;
		}
	} },
	tap: { Feature: J1 },
	focus: { Feature: K1 },
	hover: { Feature: G1 }
}, r0, i0, a0, o0, s0, c0, l0 = o((() => {
	w(), x_(), r0 = /* @__PURE__ */ u(f(), 1), i0 = !1, a0 = ({ layout: e, layoutDependency: t, layoutAnchor: n }) => ({
		layout: e,
		layoutDependency: t,
		layoutAnchor: n,
		animationType: typeof e == "string" ? e : "both"
	}), o0 = (e, t) => {
		let { snapshot: n } = e, r = e.getStack();
		r?.remove(e);
		let i = r?.lead;
		if (r?.prevLead === e && i.resumeFrom === e && (i.resumeFrom = i.currentAnimation = e.resumingFrom = void 0), e.options.layoutId = t, !t) e.needsShow = !0;
		else return e.root.registerSharedNode(t, e), () => {
			let { resumeFrom: t } = e;
			t?.isPresent !== !1 && e.getStack().members.includes(t) && (t.hide(), e.resumeFrom = void 0, e.snapshot = n);
		};
	}, s0 = ({ projection: e }) => e?.isMeasureOnly ? void 0 : e, c0 = class extends r0.Component {
		componentDidMount() {
			this.attach();
		}
		attach() {
			let { visualElement: e, layoutGroup: t, switchLayoutGroup: n, layoutId: r } = this.props, i = s0(e);
			Zp.hasEverUpdated = !0, i && i !== this.node && (this.node = i, t.group?.add(i), r && n?.register?.(i), i0 && i.root.didUpdate(), i.options.layoutId !== r && o0(i, r)?.(), i.addEventListener("animationComplete", () => this.safeToRemove()), i.setOptions({
				...a0(this.props),
				onExitComplete: () => this.safeToRemove()
			}));
		}
		getSnapshotBeforeUpdate(e) {
			let { layoutDependency: t, layoutId: n, drag: r, isPresent: i } = this.props;
			this.attach();
			let a = this.node;
			return a && (a.isPresent = i, this.takeOver = e.layoutId === n ? void 0 : (a.willUpdate(), o0(a, n)), a.setOptions(a0(this.props)), i0 = !0, r || e.layoutDependency !== t || t === void 0 || e.isPresent !== i ? a.willUpdate() : this.safeToRemove(), e.isPresent !== i && (i ? a.promote() : a.relegate() || L.postRender(() => {
				a.getStack()?.members.length || this.safeToRemove();
			}))), null;
		}
		componentDidUpdate() {
			let e = this.node;
			e && (this.takeOver?.(), e.root.didUpdate(), nf.postRender(() => {
				!e.currentAnimation && e.isLead() && this.safeToRemove();
			}));
		}
		componentWillUnmount() {
			let { layoutGroup: e, switchLayoutGroup: t } = this.props, n = this.node;
			i0 = !0, n && (n.scheduleCheckAfterUnmount(), e.group?.remove(n), t?.deregister?.(n), this.node = void 0);
		}
		safeToRemove() {
			this.props.safeToRemove?.();
		}
		render() {
			return null;
		}
	};
})), u0 = /* @__PURE__ */ c({ dragMeasure: () => d0 }), d0, f0 = o((() => {
	x_(), R1(), U1(), d0 = /* @__PURE__ */ Object.assign({}, H1, { drag: {
		Feature: L1,
		ProjectionNode: { create(e, t) {
			!e.projection && (t.drag || t.dragControls) && lh(e, e.current || void 0);
		} }
	} });
}));
x_(), H_(), Pt(), b1();
var p0 = /* @__PURE__ */ new WeakMap(), m0 = () => jg().layout?.Lifecycle?.prototype, h0 = class extends b.Component {
	componentDidMount() {
		p0.set(this.props.visualElement, this), this.attach(), this.release();
	}
	attach() {
		m0()?.attach.call(this);
	}
	getSnapshotBeforeUpdate(e) {
		return m0()?.getSnapshotBeforeUpdate.call(this, e) || null;
	}
	componentDidUpdate() {
		m0()?.componentDidUpdate.call(this), this.release();
	}
	release() {
		this.node || this.props.isPresent || queueMicrotask(() => this.safeToRemove());
	}
	componentWillUnmount() {
		p0.delete(this.props.visualElement), m0()?.componentWillUnmount.call(this);
	}
	safeToRemove() {
		this.props.safeToRemove?.();
	}
	render() {
		return null;
	}
};
function g0(e) {
	let [t, n] = B_(), r = (0, b.useContext)(Nt);
	return (0, T.jsx)(h0, {
		...e,
		layoutGroup: r,
		switchLayoutGroup: (0, b.useContext)(y1),
		isPresent: t,
		safeToRemove: n
	});
}
F(), b1();
var _0 = /* @__PURE__ */ new WeakMap(), v0 = /* @__PURE__ */ new Set();
function y0(e, t, n) {
	let { projection: r } = e || {};
	if (!e || r && !r.isMeasureOnly) return;
	y0(e.parent, t, n);
	let { current: i } = e;
	e.current = n ? null : i, t.create(e, e.props, _0.get(e)?.promotion), e.current = i, e.projection !== r && (n ? n.push(e) : b0(e));
}
var b0 = (e) => {
	e.current && e.projection.mount(e.current), p0.get(e)?.attach();
}, x0 = (e, t) => {
	let { visualElement: n } = e.context, { layout: r, drag: i } = w_(), a = r?.ProjectionNode || i?.ProjectionNode;
	n && _0.set(n, e), a && y0(n, a, t);
}, S0 = (e) => {
	let t = w_(), n = [];
	for (let e of v0) x0(e, n);
	n.forEach(b0);
	for (let { context: n } of v0) {
		let r = n.visualElement;
		r.current && e.some((e) => t[e]?.isEnabled(r.props)) && r.updateFeatures();
	}
}, C0 = () => {
	let e = { mount: () => (v0.add(e), x0(e), () => v0.delete(e)) };
	return e;
}, w0 = 5e3, T0 = (e, t) => {
	let n = e[t];
	if (n.promise) return n.promise;
	let r = n.whileLoading?.();
	return n.promise = n.load().then((e) => {
		T_(e), n.isLoaded = !0;
	}, (e) => {
		throw n.promise = void 0, n.failedAt = Date.now(), pn(!1, `${t} failed to load. A page reload may be needed: ${e}`), e;
	}), n.promise.then(() => S0(n.keys), $t).finally(r), n.promise;
};
function E0(e, t, n) {
	let r = Ft(C0), i = (0, b.useContext)(J_);
	r.promotion = (0, b.useContext)(y1), t.visualElement || (t.visualElement = r.context?.visualElement), r.context = t, t.project || (t.project = () => x0(r)), It(r.mount, []);
	let a = w_();
	for (let t in n) {
		let r = n[t], i = a[r.keys[0]];
		i.Feature || i.ProjectionNode ? r.isLoaded || (r.isLoaded = !0, queueMicrotask(() => S0(r.keys))) : r.promise || r.failedAt > Date.now() - w0 || !r.keys.some((t) => a[t]?.isEnabled(e)) || T0(n, t).catch($t);
	}
	let o = a.layout?.ProjectionNode || a.drag?.ProjectionNode;
	return i.project ? i.project() : o && y0(i.visualElement, o), x0(r), g0;
}
// node_modules/framer-motion/dist/es/motion/features/layout-fetched.mjs
var D0 = /* @__PURE__ */ c({ layout: () => O0 }), O0, k0 = o((() => {
	x_(), l0(), O0 = { layout: {
		ProjectionNode: th,
		Lifecycle: c0
	} };
}));
// node_modules/framer-motion/dist/es/render/components/motion-async/loaders.mjs
I1();
var A0 = {
	layout: {
		keys: ["layout"],
		load: () => Promise.resolve().then(() => (k0(), D0)).then((e) => e.layout)
	},
	drag: {
		keys: ["drag", "pan"],
		whileLoading: A1,
		load: () => Promise.resolve().then(() => (f0(), u0)).then((e) => e.dragMeasure)
	}
}, j0 = /*@__PURE__*/ D1(/*@__PURE__*/ Object.assign({
	animation: { Feature: k1 },
	layout: { MeasureLayout: g0 }
}, n0), O1, (e, t) => E0(e, t, A0)), M0 = {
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
}, N0 = {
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
}, P0 = {
	menu: {
		duration: .22,
		ease: M0.soft
	},
	overlay: {
		duration: .4,
		ease: M0.soft
	},
	dialogFade: {
		duration: .4,
		ease: M0.soft
	},
	fade: {
		duration: .2,
		ease: M0.out
	},
	color: {
		duration: .2,
		ease: M0.color
	},
	reveal: {
		duration: .3,
		ease: M0.out
	},
	disclosure: {
		duration: .35,
		ease: M0.soft
	},
	panelOut: {
		duration: .15,
		ease: M0.leave
	},
	panelIn: {
		duration: .3,
		ease: M0.enter
	},
	tooltipIn: {
		duration: .34,
		ease: M0.enter
	},
	tooltipOut: {
		duration: .13,
		ease: M0.leave
	},
	panelHeight: {
		duration: .45,
		ease: M0.resize
	},
	check: {
		duration: .3,
		delay: .2,
		ease: M0.draw
	},
	uncheck: {
		duration: .3,
		ease: M0.draw
	},
	fill: {
		duration: .3,
		ease: M0.fill
	},
	popOut: {
		duration: .15,
		ease: M0.out
	},
	swap: {
		duration: .15,
		ease: M0.out
	},
	spin: {
		duration: .3,
		ease: M0.out
	},
	handoffOut: {
		duration: .22,
		ease: M0.soft
	},
	handoffIn: {
		duration: .26,
		ease: M0.arrive
	},
	dismiss: {
		duration: .2,
		ease: M0.away
	},
	shake: {
		duration: .4,
		ease: M0.inOut
	},
	drawerOut: {
		duration: .16,
		ease: M0.in
	},
	drawer: {
		duration: .4,
		ease: M0.drawer
	},
	sheet: {
		duration: .4,
		ease: M0.soft
	},
	collapse: {
		duration: .28,
		ease: M0.inOut
	},
	collapseLabel: {
		duration: .14,
		ease: M0.out
	},
	instant: { duration: 0 }
}, F0 = {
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
}, I0 = {
	icon: "blur(2px)",
	tooltip: "blur(6px)",
	disclosure: "blur(2px)",
	surface: "blur(4px)",
	panel: "blur(5px)"
}, L0 = { icon: 90 }, R0 = {
	handoff: 6,
	navigation: 24,
	tabs: 12,
	step: 24,
	tooltip: 40,
	shake: 3
}, z0 = { stack: .03 };
function B0(e = 1) {
	let t = (t) => e === 1 ? t : Object.fromEntries(Object.entries(t).map(([t, n]) => [t, W0(n, e)]));
	return {
		tempo: e,
		ease: M0,
		scale: F0,
		blur: I0,
		rotate: L0,
		shift: R0,
		stagger: e === 1 ? z0 : Object.fromEntries(Object.entries(z0).map(([t, n]) => [t, n * e])),
		spring: t(N0),
		transition: t(P0)
	};
}
var V0 = B0(), H0 = b.createContext(V0), U0 = [
	"duration",
	"visualDuration",
	"delay",
	"repeatDelay",
	"delayChildren"
];
function W0(e, t) {
	if (!e || t === 1 || typeof e != "object") return e;
	let n = {};
	for (let [r, i] of Object.entries(e)) n[r] = typeof i == "number" && U0.includes(r) ? i * t : typeof i == "number" && r === "stiffness" ? i / (t * t) : typeof i == "number" && r === "damping" ? i / t : i && typeof i == "object" && !Array.isArray(i) ? W0(i, t) : i;
	return n;
}
function G0(e) {
	let { tempo: t } = b.use(H0);
	return W0(e, t);
}
b.createContext("draw");
var K0 = b.createContext("user");
function q0() {
	let e = b.use(K0), { reducedMotion: t } = b.use(A_);
	return t === "always" ? "always" : e;
}
function J0({ children: e, remount: t }) {
	let n = q0();
	return /* @__PURE__ */ (0, T.jsx)(q_, {
		reducedMotion: n,
		children: t ? /* @__PURE__ */ (0, T.jsx)(Y0, { children: e }) : e
	});
}
function Y0({ children: e }) {
	let t = Q0();
	return /* @__PURE__ */ (0, T.jsx)(b.Fragment, { children: e }, t ? "reduce" : "full");
}
var X0 = "(prefers-reduced-motion: reduce)";
function Z0(e) {
	let t = window.matchMedia(X0);
	return t.addEventListener("change", e), () => t.removeEventListener("change", e);
}
function Q0() {
	let e = q0(), t = b.useSyncExternalStore(Z0, () => window.matchMedia(X0).matches, () => !1);
	return e === "never" ? !1 : e === "always" || t;
}
// node_modules/@animate-ui/react/dist/utils/strict-context/index.js
function $0(e) {
	let t = b.createContext(void 0);
	return [({ value: e, children: n }) => /* @__PURE__ */ (0, T.jsx)(t.Provider, {
		value: e,
		children: n
	}), () => {
		let n = b.useContext(t);
		if (n === void 0) throw Error(`useContext must be used within ${e ?? "a Provider"}`);
		return n;
	}];
}
// node_modules/@animate-ui/react/dist/internal/disclosure-panel.js
var ev = /* @__PURE__ */ u(g(), 1), tv = {
	height: 0,
	marginTop: "var(--animate-ui-panel-shut-margin, 0px)",
	opacity: 0,
	filter: V0.blur.disclosure
}, nv = {
	height: "auto",
	marginTop: "var(--animate-ui-panel-margin, 0px)",
	opacity: 1,
	filter: "blur(0px)",
	transitionEnd: { filter: "none" }
}, rv = "--animate-ui-panel-content", iv = "--animate-ui-panel-margin", av = "--animate-ui-panel-shut-margin", ov = `linear-gradient(to bottom, black max(100% - 16px, 200% - var(${rv}, 100%)), transparent)`, sv = {
	overflow: "hidden",
	maskImage: ov,
	WebkitMaskImage: ov
};
function cv(e) {
	e?.style.setProperty(rv, `${e.scrollHeight}px`);
}
function lv(e) {
	e?.style.removeProperty(rv);
}
function uv(e) {
	let t = e?.parentElement;
	if (!e || !t) return;
	let n = getComputedStyle(t), r = (n.display.endsWith("grid") || n.display.endsWith("flex") && n.flexDirection.startsWith("column")) && t.childElementCount > 1 && parseFloat(n.rowGap) || 0, i = e.style.marginTop;
	e.style.marginTop = "";
	let a = parseFloat(getComputedStyle(e).marginTop) || 0;
	e.style.marginTop = i, e.style.setProperty(iv, `${a}px`), e.style.setProperty(av, `${a - r}px`);
}
var dv = V0.transition.disclosure, fv = { duration: 0 };
function pv(e, t, n = !1) {
	let r = Q0(), i = G0(e ?? dv), a = G0(t ?? e ?? dv), o = (e) => r ? {
		...e,
		height: fv,
		marginTop: fv
	} : e;
	return {
		enter: n ? fv : o(i),
		exit: o(a)
	};
}
V0.transition.overlay, V0.spring.dialog, V0.transition.dismiss, V0.transition.drawerOut, V0.transition.dialogFade, V0.spring.toast, V0.transition.drawer, V0.transition.sheet;
var mv = /* @__PURE__ */ new WeakMap();
function hv(e) {
	if (typeof e == "string") return j0[e];
	let t = mv.get(e);
	return t || (t = j0.create(e), mv.set(e, t)), t;
}
function gv(...e) {
	return (t) => {
		for (let n of e) typeof n == "function" ? n(t) : n && (n.current = t);
	};
}
function _v(e, t) {
	let n = e.props;
	return b.createElement(hv(e.type), {
		...n,
		...t,
		ref: gv(n.ref, t.ref),
		style: {
			...n.style,
			...t.style
		}
	});
}
function vv(e, t) {
	let n = e && b.isValidElement(t) ? t : null;
	return {
		element: n,
		inner: n ? n.props.children : t
	};
}
function yv({ element: e, as: t = "div", children: n, ...r }) {
	return e ? _v(b.cloneElement(e, void 0, n), r) : b.createElement(hv(t), r, n);
}
// node_modules/@radix-ui/react-compose-refs/dist/index.mjs
var bv = Object.defineProperty, xv = (e, t) => bv(e, "name", {
	value: t,
	configurable: !0
});
function Sv(e, t) {
	if (typeof e == "function") return e(t);
	e != null && (e.current = t);
}
xv(Sv, "setRef");
function Cv(...e) {
	return (t) => {
		let n = !1, r = e.map((e) => {
			let r = Sv(e, t);
			return !n && typeof r == "function" && (n = !0), r;
		});
		if (n) return () => {
			for (let t = 0; t < r.length; t++) {
				let n = r[t];
				typeof n == "function" ? n() : Sv(e[t], null);
			}
		};
	};
}
xv(Cv, "composeRefs");
function wv(...e) {
	return b.useCallback(Cv(...e), e);
}
xv(wv, "useComposedRefs");
// node_modules/@radix-ui/utils/dist/type-checking.mjs
var Tv = Object.defineProperty, Ev = (e, t) => Tv(e, "name", {
	value: t,
	configurable: !0
});
function Dv(e) {
	return !(!e || {}.toString.call(e) !== "[object Function]");
}
Ev(Dv, "isFunction");
function Ov(e) {
	return typeof e == "object" && !!e && "then" in e;
}
Ev(Ov, "isPromiseLike");
// node_modules/@radix-ui/utils/dist/react.mjs
var kv = Object.defineProperty, Av = (e, t) => kv(e, "name", {
	value: t,
	configurable: !0
}), jv = b.use, Mv = Symbol.for("react.lazy");
function Nv(e) {
	return typeof e == "object" && !!e && "$$typeof" in e && e.$$typeof === Mv && "_payload" in e && Ov(e._payload);
}
Av(Nv, "isLazyComponent");
function Pv(e) {
	let t = e;
	for (; Nv(t) && typeof jv == "function";) t = jv(t._payload);
	return t;
}
Av(Pv, "useUnwrappedLazy");
// node_modules/@radix-ui/react-slot/dist/index.mjs
var Fv = Object.defineProperty, Iv = (e, t) => Fv(e, "name", {
	value: t,
	configurable: !0
}), Lv = b.use;
// @__NO_SIDE_EFFECTS__
function Rv(e) {
	let t = b.forwardRef((t, n) => {
		let { children: r, ...i } = t, a = null, o = !1, s = [];
		r = Pv(r), b.Children.forEach(r, (e) => {
			if (Gv(e)) {
				o = !0;
				let t = e, n = "child" in t.props ? t.props.child : t.props.children;
				for (; Nv(n) && typeof Lv == "function";) n = Lv(n._payload);
				a = Hv(t, n), s.push(a?.props?.children);
			} else s.push(e);
		}), a ? a = b.cloneElement(a, void 0, s) : !o && b.Children.count(r) === 1 && b.isValidElement(r) && (a = r);
		let c = a ? Wv(a) : void 0, l = wv(n, c);
		if (!a) {
			if (r || r === 0) throw Error(o ? Jv(e) : qv(e));
			return r;
		}
		let u = Uv(i, a.props ?? {});
		return a.type !== b.Fragment && (u.ref = n ? l : c), b.cloneElement(a, u);
	});
	return t.displayName = `${e}.Slot`, t;
}
Iv(Rv, "createSlot");
var zv = /* @__PURE__ */ Rv("Slot"), Bv = Symbol.for("radix.slottable");
// @__NO_SIDE_EFFECTS__
function Vv(e) {
	let t = /* @__PURE__ */ Iv((e) => "child" in e ? e.children(e.child) : e.children, "Slottable");
	return t.displayName = `${e}.Slottable`, t.__radixId = Bv, t;
}
Iv(Vv, "createSlottable");
var Hv = /* @__PURE__ */ Iv((e, t) => "child" in e.props ? b.isValidElement(t) ? b.cloneElement(t, void 0, e.props.children(t.props.children)) : null : b.isValidElement(t) ? t : null, "getSlottableElementFromSlottable");
function Uv(e, t) {
	let n = { ...t };
	for (let r in t) {
		let i = e[r], a = t[r];
		/^on[A-Z]/.test(r) ? i && a ? n[r] = (...e) => {
			let t = a(...e);
			return i(...e), t;
		} : i && (n[r] = i) : r === "style" ? n[r] = {
			...i,
			...a
		} : r === "className" ? n[r] = [i, a].filter(Boolean).join(" ") : r === "aria-describedby" && (n[r] = Kv(a, i));
	}
	return {
		...e,
		...n
	};
}
Iv(Uv, "mergeProps");
function Wv(e) {
	let t = Object.getOwnPropertyDescriptor(e.props, "ref")?.get, n = t && "isReactWarning" in t && t.isReactWarning;
	return n ? e.ref : (t = Object.getOwnPropertyDescriptor(e, "ref")?.get, (n = t && "isReactWarning" in t && t.isReactWarning) ? e.props.ref : e.props.ref || e.ref);
}
Iv(Wv, "getElementRef");
function Gv(e) {
	return b.isValidElement(e) && typeof e.type == "function" && "__radixId" in e.type && e.type.__radixId === Bv;
}
Iv(Gv, "isSlottable");
function Kv(...e) {
	let t = /* @__PURE__ */ new Set();
	for (let n of e) if (typeof n == "string") for (let e of String(n).trim().split(/\s+/)) e && t.add(e);
	return t.size > 0 ? Array.from(t).join(" ") : void 0;
}
Iv(Kv, "concatAriaDescribedby");
var qv = /* @__PURE__ */ Iv((e) => `${e} failed to slot onto its children. Expected a single React element child or \`Slottable\`.`, "createSlotError"), Jv = /* @__PURE__ */ Iv((e) => `${e} failed to slot onto its \`Slottable\`. Expected \`Slottable\` to receive a single React element child.`, "createSlottableError"), Yv = Object.defineProperty, Xv = (e, t) => Yv(e, "name", {
	value: t,
	configurable: !0
}), Zv = [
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
	let n = /* @__PURE__ */ Rv(`Primitive.${t}`), r = b.forwardRef((e, r) => {
		let { asChild: i, ...a } = e, o = i ? n : t;
		return typeof window < "u" && (window[Symbol.for("radix-ui")] = !0), /* @__PURE__ */ (0, T.jsx)(o, {
			...a,
			ref: r
		});
	});
	return r.displayName = `Primitive.${t}`, {
		...e,
		[t]: r
	};
}, {});
function Qv(e, t) {
	e && ev.flushSync(() => e.dispatchEvent(t));
}
Xv(Qv, "dispatchDiscreteCustomEvent");
// node_modules/@radix-ui/react-context/dist/index.mjs
var $v = Object.defineProperty, ey = (e, t) => $v(e, "name", {
	value: t,
	configurable: !0
});
// @__NO_SIDE_EFFECTS__
function ty(e, t) {
	let n = b.createContext(t);
	n.displayName = e + "Context";
	let r = /* @__PURE__ */ ey((e) => {
		let { children: t, ...r } = e, i = b.useMemo(() => r, Object.values(r));
		return /* @__PURE__ */ (0, T.jsx)(n.Provider, {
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
	return ey(i, "useContext"), [r, i];
}
ey(ty, "createContext");
// @__NO_SIDE_EFFECTS__
function ny(e, t = []) {
	let n = [];
	function r(t, r) {
		let i = b.createContext(r);
		i.displayName = t + "Context";
		let a = n.length;
		n = [...n, r];
		let o = /* @__PURE__ */ ey((t) => {
			let { scope: n, children: r, ...o } = t, s = n?.[e]?.[a] || i, c = b.useMemo(() => o, Object.values(o));
			return /* @__PURE__ */ (0, T.jsx)(s.Provider, {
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
		return ey(s, "useContext"), [o, s];
	}
	ey(r, "createContext");
	let i = /* @__PURE__ */ ey(() => {
		let t = n.map((e) => b.createContext(e));
		return /* @__PURE__ */ ey(function(n) {
			let r = n?.[e] || t;
			return b.useMemo(() => ({ [`__scope${e}`]: {
				...n,
				[e]: r
			} }), [n, r]);
		}, "useScope");
	}, "createScope");
	return i.scopeName = e, [r, ry(i, ...t)];
}
ey(ny, "createContextScope");
function ry(...e) {
	let t = e[0];
	if (e.length === 1) return t;
	let n = /* @__PURE__ */ ey(() => {
		let n = e.map((e) => ({
			useScope: e(),
			scopeName: e.scopeName
		}));
		return /* @__PURE__ */ ey(function(e) {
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
ey(ry, "composeContextScopes");
// \0@oxc-project+runtime@0.162.0/helpers/esm/checkPrivateRedeclaration.js
function iy(e, t) {
	if (t.has(e)) throw TypeError("Cannot initialize the same private elements twice on an object");
}
// \0@oxc-project+runtime@0.162.0/helpers/esm/classPrivateFieldInitSpec.js
function ay(e, t, n) {
	iy(e, t), t.set(e, n);
}
// \0@oxc-project+runtime@0.162.0/helpers/esm/assertClassBrand.js
function oy(e, t, n) {
	if (typeof e == "function" ? e === t : e.has(t)) return arguments.length < 3 ? t : n;
	throw TypeError("Private element is not present on this object");
}
// \0@oxc-project+runtime@0.162.0/helpers/esm/classPrivateFieldSet2.js
function sy(e, t, n) {
	return e.set(oy(e, t), n), n;
}
// \0@oxc-project+runtime@0.162.0/helpers/esm/classPrivateFieldGet2.js
function cy(e, t) {
	return e.get(oy(e, t));
}
// node_modules/@radix-ui/react-use-layout-effect/dist/index.mjs
var ly = globalThis?.document ? b.useLayoutEffect : () => {}, uy, dy, fy = Object.defineProperty, py = (e, t) => fy(e, "name", {
	value: t,
	configurable: !0
});
// @__NO_SIDE_EFFECTS__
function my(e) {
	let t = e + "CollectionProvider", [n, r] = /* @__PURE__ */ ny(t), [i, a] = n(t, {
		collectionRef: { current: null },
		itemMap: /* @__PURE__ */ new Map()
	}), o = /* @__PURE__ */ py((e) => {
		let { scope: t, children: n } = e, r = b.useRef(null), a = b.useRef(/* @__PURE__ */ new Map()).current;
		return /* @__PURE__ */ (0, T.jsx)(i, {
			scope: t,
			itemMap: a,
			collectionRef: r,
			children: n
		});
	}, "CollectionProvider");
	o.displayName = t;
	let s = e + "CollectionSlot", c = /* @__PURE__ */ Rv(s), l = b.forwardRef((e, t) => {
		let { scope: n, children: r } = e, i = wv(t, a(s, n).collectionRef);
		return /* @__PURE__ */ (0, T.jsx)(c, {
			ref: i,
			children: r
		});
	});
	l.displayName = s;
	let u = e + "CollectionItemSlot", d = "data-radix-collection-item", f = /* @__PURE__ */ Rv(u), p = b.forwardRef((e, t) => {
		let { scope: n, children: r, ...i } = e, o = b.useRef(null), s = wv(t, o), c = a(u, n);
		return b.useEffect(() => (c.itemMap.set(o, {
			ref: o,
			...i
		}), () => void c.itemMap.delete(o))), /* @__PURE__ */ (0, T.jsx)(f, {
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
	return py(m, "useCollection"), [
		{
			Provider: o,
			Slot: l,
			ItemSlot: p
		},
		m,
		r
	];
}
py(my, "createCollection");
var hy = /* @__PURE__ */ new WeakMap(), gy = (uy = /* @__PURE__ */ new WeakMap(), dy = class e extends Map {
	constructor(e) {
		super(e), ay(this, uy, void 0), sy(uy, this, [...super.keys()]), hy.set(this, !0);
	}
	set(e, t) {
		return hy.get(this) && !this.has(e) && cy(uy, this).push(e), super.set(e, t), this;
	}
	insert(e, t, n) {
		let r = this.has(t), i = r ? this.size : this.size + 1, a = yy(e), o = a >= 0 ? Math.min(a, i - 1) : Math.max(i + a, 0);
		if (r ? cy(uy, this).indexOf(t) === o : o === this.size) return this.set(t, n), this;
		let s = cy(uy, this).filter((e) => e !== t);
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
		let t = cy(uy, this).indexOf(e) - 1;
		if (!(t < 0)) return this.entryAt(t);
	}
	setBefore(e, t, n) {
		let r = cy(uy, this).indexOf(e);
		if (r === -1) return this;
		let i = cy(uy, this).indexOf(t), a = i !== -1 && i < r ? r - 1 : r;
		return this.insert(a, t, n);
	}
	after(e) {
		let t = cy(uy, this).indexOf(e);
		if (t = t === -1 || t === this.size - 1 ? -1 : t + 1, t !== -1) return this.entryAt(t);
	}
	setAfter(e, t, n) {
		let r = cy(uy, this).indexOf(e);
		if (r === -1) return this;
		let i = cy(uy, this).indexOf(t), a = i !== -1 && i <= r ? r : r + 1;
		return this.insert(a, t, n);
	}
	first() {
		return this.entryAt(0);
	}
	last() {
		return this.entryAt(-1);
	}
	clear() {
		return sy(uy, this, []), super.clear();
	}
	delete(e) {
		let t = super.delete(e);
		return t && cy(uy, this).splice(cy(uy, this).indexOf(e), 1), t;
	}
	deleteAt(e) {
		let t = this.keyAt(e);
		return t !== void 0 && this.delete(t);
	}
	at(e) {
		let t = _y(cy(uy, this), e);
		if (t !== void 0) return this.get(t);
	}
	entryAt(e) {
		let t = _y(cy(uy, this), e);
		if (t !== void 0) return [t, this.get(t)];
	}
	indexOf(e) {
		return cy(uy, this).indexOf(e);
	}
	keyAt(e) {
		return _y(cy(uy, this), e);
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
		for (let e of cy(uy, this).slice(t, n)) r.set(e, this.get(e));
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
}, py(dy, "OrderedDict"), dy);
function _y(e, t) {
	if ("at" in Array.prototype) return Array.prototype.at.call(e, t);
	let n = vy(e, t);
	return n === -1 ? void 0 : e[n];
}
py(_y, "at");
function vy(e, t) {
	let n = e.length, r = yy(t), i = r >= 0 ? r : n + r;
	return i < 0 || i >= n ? -1 : i;
}
py(vy, "toSafeIndex");
function yy(e) {
	return e !== e || e === 0 ? 0 : Math.trunc(e);
}
py(yy, "toSafeInteger");
// @__NO_SIDE_EFFECTS__
function by(e) {
	let t = e + "CollectionProvider", [n, r] = /* @__PURE__ */ ny(t), [i, a] = n(t);
	i.displayName = e + "CollectionStableContextProvider";
	let [o, s] = n(t);
	o.displayName = e + "CollectionStatefulContextProvider";
	let c = /* @__PURE__ */ py(({ state: e, ...t }) => e ? /* @__PURE__ */ (0, T.jsx)(u, {
		...t,
		state: e
	}) : /* @__PURE__ */ (0, T.jsx)(l, { ...t }), "CollectionProvider");
	c.displayName = t;
	let l = /* @__PURE__ */ py((e) => {
		let t = _();
		return /* @__PURE__ */ (0, T.jsx)(u, {
			...e,
			state: t
		});
	}, "CollectionInit");
	l.displayName = e + "CollectionInit";
	let u = /* @__PURE__ */ py((e) => {
		let { scope: t, children: n, state: r } = e, a = b.useRef(null), [s, c] = b.useState(null), l = wv(a, c), [u, d] = r, f = b.useRef(new gy()), p = b.useCallback(() => {
			let e = f.current;
			return Cy(e) || e.sort(wy), e;
		}, []);
		return b.useEffect(() => {
			if (!s) return;
			let e = Ty(() => {
				d((e) => {
					let t = e.toSorted(wy);
					return t.some(([t], n) => e.keyAt(n) !== t) ? t : e;
				});
			});
			return e.observe(s, {
				childList: !0,
				subtree: !0
			}), () => {
				e.disconnect();
			};
		}, [s, d]), /* @__PURE__ */ (0, T.jsx)(i, {
			scope: t,
			collectionElementRef: l,
			collectionElementRefObject: a,
			getCollection: p,
			setCollection: d,
			registryRef: f,
			children: /* @__PURE__ */ (0, T.jsx)(o, {
				scope: t,
				collectionElement: s,
				collection: u,
				children: n
			})
		});
	}, "CollectionProviderImpl");
	u.displayName = e + "CollectionProviderImpl";
	let d = e + "CollectionSlot", f = /* @__PURE__ */ Rv(d), p = b.forwardRef((e, t) => {
		let { scope: n, children: r } = e, i = wv(t, a(d, n).collectionElementRef);
		return /* @__PURE__ */ (0, T.jsx)(f, {
			ref: i,
			children: r
		});
	});
	p.displayName = d;
	let m = e + "CollectionItemSlot", h = /* @__PURE__ */ Rv(m), g = b.forwardRef((e, t) => {
		let { scope: n, children: r, ...i } = e, o = b.useRef(null), { setCollection: s, registryRef: c } = a(m, n), l = b.useRef(i);
		xy(l.current, i) || (l.current = i);
		let u = l.current, d = wv(t, b.useCallback((e) => {
			let t = c.current;
			e ? t.set(e, {
				...l.current,
				element: e
			}) : o.current && t.delete(o.current);
		}, [c]), o);
		ly(() => {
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
				let r = new gy(n);
				return t && t.element !== e && r.delete(t.element), e && r.set(e, {
					...u,
					element: e
				}), r.sort(wy);
			}));
		}), b.useEffect(() => () => {
			let e = f.current;
			f.current = null, e && s((t) => {
				if (!t.has(e.element)) return t;
				let n = new gy(t);
				return n.delete(e.element), n;
			});
		}, [s]), /* @__PURE__ */ (0, T.jsx)(h, {
			"data-radix-collection-item": "",
			ref: d,
			children: r
		});
	});
	g.displayName = m;
	function _() {
		return b.useState(new gy());
	}
	py(_, "useInitCollection");
	function v(t) {
		let { collection: n } = s(e + "CollectionConsumer", t);
		return n;
	}
	py(v, "useCollection");
	function y(t) {
		let { getCollection: n } = a(e + "CollectionConsumer", t);
		return n;
	}
	return py(y, "useGetCollection"), [{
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
py(by, "createCollection");
function xy(e, t) {
	if (e === t) return !0;
	if (typeof e != "object" || typeof t != "object" || e == null || t == null) return !1;
	let n = Object.keys(e), r = Object.keys(t);
	if (n.length !== r.length) return !1;
	for (let r of n) if (!Object.prototype.hasOwnProperty.call(t, r) || e[r] !== t[r]) return !1;
	return !0;
}
py(xy, "shallowEqual");
function Sy(e, t) {
	return !!(t.compareDocumentPosition(e) & Node.DOCUMENT_POSITION_PRECEDING);
}
py(Sy, "isElementPreceding");
function Cy(e) {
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
py(Cy, "isInDocumentOrder");
function wy(e, t) {
	return !e[1].element || !t[1].element ? 0 : Sy(e[1].element, t[1].element) ? -1 : 1;
}
py(wy, "sortByDocumentPosition");
function Ty(e) {
	return new MutationObserver((t) => {
		for (let n of t) if (n.type === "childList") {
			e();
			return;
		}
	});
}
py(Ty, "getChildListObserver");
// node_modules/@radix-ui/utils/dist/can-use-dom.mjs
var Ey = !!(typeof window < "u" && window.document && window.document.createElement), Dy = Object.defineProperty, Oy = (e, t) => Dy(e, "name", {
	value: t,
	configurable: !0
});
function ky(e, t, { checkForDefaultPrevented: n = !0 } = {}) {
	return /* @__PURE__ */ Oy(function(r) {
		if (e?.(r), n === !1 || !r || !r.defaultPrevented) return t?.(r);
	}, "handleEvent");
}
Oy(ky, "composeEventHandlers");
function Ay(e) {
	if (!Ey) throw Error("Cannot access window outside of the DOM");
	return e?.ownerDocument?.defaultView ?? window;
}
Oy(Ay, "getOwnerWindow");
function jy(e) {
	if (!Ey) throw Error("Cannot access document outside of the DOM");
	return e?.ownerDocument ?? document;
}
Oy(jy, "getOwnerDocument");
function My(e, t = !1) {
	let { activeElement: n } = jy(e);
	if (!n?.nodeName) return null;
	if (Ny(n) && n.contentDocument) return My(n.contentDocument.body, t);
	if (t) {
		let e = n.getAttribute("aria-activedescendant");
		if (e) {
			let t = jy(n).getElementById(e);
			if (t) return t;
		}
	}
	return n;
}
Oy(My, "getActiveElement");
function Ny(e) {
	return e.tagName === "IFRAME";
}
Oy(Ny, "isFrame");
// node_modules/@radix-ui/react-use-effect-event/dist/index.mjs
var Py = Object.defineProperty, Fy = (e, t) => Py(e, "name", {
	value: t,
	configurable: !0
}), Iy = b.useEffectEvent, Ly = b.useInsertionEffect;
function Ry(e) {
	if (typeof Iy == "function") return Iy(e);
	let t = b.useRef(() => {
		throw Error("Cannot call an event handler while rendering.");
	});
	return typeof Ly == "function" ? Ly(() => {
		t.current = e;
	}) : ly(() => {
		t.current = e;
	}), b.useMemo(() => ((...e) => t.current?.(...e)), []);
}
Fy(Ry, "useEffectEvent");
// node_modules/@radix-ui/react-use-controllable-state/dist/index.mjs
var zy = Object.defineProperty, By = (e, t) => zy(e, "name", {
	value: t,
	configurable: !0
}), Vy = b.useInsertionEffect || ly;
function Hy({ prop: e, defaultProp: t, onChange: n = /* @__PURE__ */ By(() => {}, "onChange"), caller: r }) {
	let [i, a, o] = Uy({
		defaultProp: t,
		onChange: n
	}), s = e !== void 0;
	return [s ? e : i, b.useCallback((t) => {
		if (s) {
			let n = Wy(t) ? t(e) : t;
			n !== e && o.current?.(n);
		} else a(t);
	}, [
		s,
		e,
		a,
		o
	])];
}
By(Hy, "useControllableState");
function Uy({ defaultProp: e, onChange: t }) {
	let [n, r] = b.useState(e), i = b.useRef(n), a = b.useRef(t);
	return Vy(() => {
		a.current = t;
	}, [t]), b.useEffect(() => {
		i.current !== n && (a.current?.(n), i.current = n);
	}, [n, i]), [
		n,
		r,
		a
	];
}
By(Uy, "useUncontrolledState");
function Wy(e) {
	return typeof e == "function";
}
By(Wy, "isFunction");
var Gy = Symbol("RADIX:SYNC_STATE");
function Ky(e, t, n, r) {
	let { prop: i, defaultProp: a, onChange: o, caller: s } = t, c = i !== void 0, l = Ry(o), u = [{
		...n,
		state: a
	}];
	r && u.push(r);
	let [d, f] = b.useReducer((t, n) => {
		if (n.type === Gy) return {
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
			type: Gy,
			state: i
		});
	}, [
		i,
		d.state,
		c
	]), [h, f];
}
By(Ky, "useControllableStateReducer");
// node_modules/@radix-ui/react-presence/dist/index.mjs
var qy = Object.defineProperty, Jy = (e, t) => qy(e, "name", {
	value: t,
	configurable: !0
});
function Yy(e, t) {
	return b.useReducer((e, n) => t[e][n] ?? e, e);
}
Jy(Yy, "useStateMachine");
var Xy = /* @__PURE__ */ Jy((e) => {
	let { present: t, children: n } = e, r = Zy(t), i = typeof n == "function" ? n({ present: r.isPresent }) : b.Children.only(n), a = $y(r.ref, t2(i));
	return typeof n == "function" || r.isPresent ? b.cloneElement(i, { ref: a }) : null;
}, "Presence");
function Zy(e) {
	let [t, n] = b.useState(), r = b.useRef(null), i = b.useRef(e), a = b.useRef("none"), o = b.useRef(void 0), [s, c] = Yy(e ? "mounted" : "unmounted", {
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
		s === "mounted" ? (a.current = o.current ?? e2(r.current), o.current = void 0) : a.current = "none";
	}, [s]), ly(() => {
		let t = r.current, n = i.current;
		if (n !== e) {
			let r = a.current, s = e2(t);
			e ? (o.current = s, c("MOUNT")) : s === "none" || t?.display === "none" ? c("UNMOUNT") : c(n && r !== s ? "ANIMATION_OUT" : "UNMOUNT"), i.current = e;
		}
	}, [e, c]), ly(() => {
		if (t) {
			let e, n = t.ownerDocument.defaultView ?? window, o = /* @__PURE__ */ Jy((a) => {
				let o = e2(r.current).includes(CSS.escape(a.animationName));
				if (a.target === t && o && (c("ANIMATION_END"), !i.current)) {
					let r = t.style.animationFillMode;
					t.style.animationFillMode = "forwards", e = n.setTimeout(() => {
						t.style.animationFillMode === "forwards" && (t.style.animationFillMode = r);
					});
				}
			}, "handleAnimationEnd"), s = /* @__PURE__ */ Jy((e) => {
				e.target === t && (a.current = e2(r.current));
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
				r.current = t, o.current = e2(t);
			} else r.current = null;
			n(e);
		}, [])
	};
}
Jy(Zy, "usePresence");
function Qy(e, t) {
	if (typeof e == "function") return e(t);
	e != null && (e.current = t);
}
Jy(Qy, "setRef");
function $y(...e) {
	let t = b.useRef(e);
	return t.current = e, b.useCallback((e) => {
		let n = t.current, r = !1, i = n.map((t) => {
			let n = Qy(t, e);
			return !r && typeof n == "function" && (r = !0), n;
		});
		if (r) return () => {
			for (let e = 0; e < i.length; e++) {
				let t = i[e];
				typeof t == "function" ? t() : Qy(n[e], null);
			}
		};
	}, []);
}
Jy($y, "useStableComposedRefs");
function e2(e) {
	return e?.animationName || "none";
}
Jy(e2, "getAnimationName");
function t2(e) {
	let t = Object.getOwnPropertyDescriptor(e.props, "ref")?.get, n = t && "isReactWarning" in t && t.isReactWarning;
	return n ? e.ref : (t = Object.getOwnPropertyDescriptor(e, "ref")?.get, (n = t && "isReactWarning" in t && t.isReactWarning) ? e.props.ref : e.props.ref || e.ref);
}
Jy(t2, "getElementRef");
// node_modules/@radix-ui/react-id/dist/index.mjs
var n2 = Object.defineProperty, r2 = (e, t) => n2(e, "name", {
	value: t,
	configurable: !0
}), i2 = b.useId || (() => void 0), a2 = 0;
function o2(e) {
	let [t, n] = b.useState(i2());
	return ly(() => {
		e || n((e) => e ?? String(a2++));
	}, [e]), e || (t ? `radix-${t}` : "");
}
r2(o2, "useId");
// node_modules/@radix-ui/react-collapsible/dist/index.mjs
var s2 = Object.defineProperty, c2 = (e, t) => s2(e, "name", {
	value: t,
	configurable: !0
}), l2 = "Collapsible", [u2, d2] = /* @__PURE__ */ ny(l2), [f2, p2] = u2(l2), m2 = /* @__PURE__ */ b.forwardRef(/* @__PURE__ */ c2(function(e, t) {
	let { __scopeCollapsible: n, open: r, defaultOpen: i, disabled: a, onOpenChange: o, ...s } = e, [c, l] = Hy({
		prop: r,
		defaultProp: i ?? !1,
		onChange: o,
		caller: l2
	});
	return /* @__PURE__ */ (0, T.jsx)(f2, {
		scope: n,
		disabled: a,
		contentId: o2(),
		open: c,
		onOpenToggle: b.useCallback(() => l((e) => !e), [l]),
		children: /* @__PURE__ */ (0, T.jsx)(Zv.div, {
			"data-state": b2(c),
			"data-disabled": a ? "" : void 0,
			...s,
			ref: t
		})
	});
}, "Collapsible")), h2 = "CollapsibleTrigger", g2 = /* @__PURE__ */ b.forwardRef(/* @__PURE__ */ c2(function(e, t) {
	let { __scopeCollapsible: n, ...r } = e, i = p2(h2, n);
	return /* @__PURE__ */ (0, T.jsx)(Zv.button, {
		type: "button",
		"aria-controls": i.open ? i.contentId : void 0,
		"aria-expanded": i.open || !1,
		"data-state": b2(i.open),
		"data-disabled": i.disabled ? "" : void 0,
		disabled: i.disabled,
		...r,
		ref: t,
		onClick: ky(e.onClick, i.onOpenToggle)
	});
}, "CollapsibleTrigger")), _2 = "CollapsibleContent", v2 = /* @__PURE__ */ b.forwardRef(/* @__PURE__ */ c2(function(e, t) {
	let { forceMount: n, ...r } = e, i = p2(_2, e.__scopeCollapsible);
	return /* @__PURE__ */ (0, T.jsx)(Xy, {
		present: n || i.open,
		children: ({ present: e }) => /* @__PURE__ */ (0, T.jsx)(y2, {
			...r,
			ref: t,
			present: e
		})
	});
}, "CollapsibleContent")), y2 = /* @__PURE__ */ b.forwardRef(/* @__PURE__ */ c2(function(e, t) {
	let { __scopeCollapsible: n, present: r, children: i, ...a } = e, o = p2(_2, n), [s, c] = b.useState(r), l = b.useRef(null), u = wv(t, l), d = b.useRef(0), f = d.current, p = b.useRef(0), m = p.current, h = o.open || s, g = b.useRef(h), _ = b.useRef(void 0);
	return b.useEffect(() => {
		let e = requestAnimationFrame(() => g.current = !1);
		return () => cancelAnimationFrame(e);
	}, []), ly(() => {
		let e = l.current;
		if (e) {
			_.current = _.current || {
				transitionDuration: e.style.transitionDuration,
				animationName: e.style.animationName
			}, e.style.transitionDuration = "0s", e.style.animationName = "none";
			let t = e.getBoundingClientRect();
			d.current = t.height, p.current = t.width, g.current || (e.style.transitionDuration = _.current.transitionDuration, e.style.animationName = _.current.animationName), c(r);
		}
	}, [o.open, r]), /* @__PURE__ */ (0, T.jsx)(Zv.div, {
		"data-state": b2(o.open),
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
function b2(e) {
	return e ? "open" : "closed";
}
c2(b2, "getState");
// node_modules/@radix-ui/react-direction/dist/index.mjs
var x2 = Object.defineProperty, S2 = (e, t) => x2(e, "name", {
	value: t,
	configurable: !0
}), C2 = {
	LTR: "ltr",
	RTL: "rtl"
}, w2 = b.createContext(void 0);
function T2(e) {
	let t = b.useContext(w2);
	return e || t || C2.LTR;
}
S2(T2, "useDirection");
// node_modules/@radix-ui/react-accordion/dist/index.mjs
var E2 = Object.defineProperty, D2 = (e, t) => E2(e, "name", {
	value: t,
	configurable: !0
}), O2 = {
	Single: "single",
	Multiple: "multiple"
}, k2 = {
	Vertical: "vertical",
	Horizontal: "horizontal"
}, A2 = {
	LTR: "ltr",
	RTL: "rtl"
}, j2 = "Accordion", M2 = [
	"Home",
	"End",
	"ArrowDown",
	"ArrowUp",
	"ArrowLeft",
	"ArrowRight"
], [N2, { useGetCollection: P2, createCollectionScope: F2 }] = /* @__PURE__ */ by(j2), [I2, L2] = /* @__PURE__ */ ny(j2, [F2, d2]), R2 = d2(), z2 = /* @__PURE__ */ b.forwardRef(/* @__PURE__ */ D2(function(e, t) {
	let { type: n, ...r } = e, i = r, a = r;
	return /* @__PURE__ */ (0, T.jsx)(N2.Provider, {
		scope: e.__scopeAccordion,
		children: n === O2.Multiple ? /* @__PURE__ */ (0, T.jsx)(G2, {
			...a,
			ref: t
		}) : /* @__PURE__ */ (0, T.jsx)(W2, {
			...i,
			ref: t
		})
	});
}, "Accordion")), [B2, V2] = I2(j2), [H2, U2] = I2(j2, { collapsible: !1 }), W2 = /* @__PURE__ */ b.forwardRef(/* @__PURE__ */ D2(function(e, t) {
	let { value: n, defaultValue: r, onValueChange: i = /* @__PURE__ */ D2(() => {}, "onValueChange"), collapsible: a = !1, ...o } = e, [s, c] = Hy({
		prop: n,
		defaultProp: r ?? "",
		onChange: i,
		caller: j2
	});
	return /* @__PURE__ */ (0, T.jsx)(B2, {
		scope: e.__scopeAccordion,
		value: b.useMemo(() => s ? [s] : [], [s]),
		onItemOpen: c,
		onItemClose: b.useCallback(() => a && c(""), [a, c]),
		children: /* @__PURE__ */ (0, T.jsx)(H2, {
			scope: e.__scopeAccordion,
			collapsible: a,
			children: /* @__PURE__ */ (0, T.jsx)(J2, {
				...o,
				ref: t
			})
		})
	});
}, "AccordionImplSingle")), G2 = /* @__PURE__ */ b.forwardRef(/* @__PURE__ */ D2(function(e, t) {
	let { value: n, defaultValue: r, onValueChange: i = /* @__PURE__ */ D2(() => {}, "onValueChange"), ...a } = e, [o, s] = Hy({
		prop: n,
		defaultProp: r ?? [],
		onChange: i,
		caller: j2
	}), c = b.useCallback((e) => s((t = []) => [...t, e]), [s]), l = b.useCallback((e) => s((t = []) => t.filter((t) => t !== e)), [s]);
	return /* @__PURE__ */ (0, T.jsx)(B2, {
		scope: e.__scopeAccordion,
		value: o,
		onItemOpen: c,
		onItemClose: l,
		children: /* @__PURE__ */ (0, T.jsx)(H2, {
			scope: e.__scopeAccordion,
			collapsible: !0,
			children: /* @__PURE__ */ (0, T.jsx)(J2, {
				...a,
				ref: t
			})
		})
	});
}, "AccordionImplMultiple")), [K2, q2] = I2(j2), J2 = /* @__PURE__ */ b.forwardRef(/* @__PURE__ */ D2(function(e, t) {
	let { __scopeAccordion: n, disabled: r, dir: i, orientation: a = k2.Vertical, ...o } = e, s = wv(b.useRef(null), t), c = P2(n), l = T2(i) === A2.LTR, u = ky(e.onKeyDown, (e) => {
		if (!M2.includes(e.key)) return;
		let t = c(), n = e.target, r = t.filter(([, e]) => !e.element.disabled), i = r.findIndex(([, e]) => e.element === n), o = r.size;
		if (i === -1) return;
		e.preventDefault();
		let s = i, u = o - 1, d = /* @__PURE__ */ D2(() => {
			s = i + 1, s > u && (s = 0);
		}, "moveNext"), f = /* @__PURE__ */ D2(() => {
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
				a === k2.Horizontal && (l ? d() : f());
				break;
			case "ArrowDown":
				a === k2.Vertical && d();
				break;
			case "ArrowLeft":
				a === k2.Horizontal && (l ? f() : d());
				break;
			case "ArrowUp": a === k2.Vertical && f();
		}
		let p = s % o;
		r.at(p)?.element.focus();
	});
	return /* @__PURE__ */ (0, T.jsx)(K2, {
		scope: n,
		disabled: r,
		direction: i,
		orientation: a,
		children: /* @__PURE__ */ (0, T.jsx)(N2.Slot, {
			scope: n,
			children: /* @__PURE__ */ (0, T.jsx)(Zv.div, {
				...o,
				"data-orientation": a,
				ref: s,
				onKeyDown: r ? void 0 : u
			})
		})
	});
}, "AccordionImpl")), Y2 = "AccordionItem", [X2, Z2] = I2(Y2), Q2 = /* @__PURE__ */ b.forwardRef(/* @__PURE__ */ D2(function(e, t) {
	let { __scopeAccordion: n, value: r, ...i } = e, a = q2(Y2, n), o = V2(Y2, n), s = R2(n), c = o2(), l = r && o.value.includes(r) || !1, u = a.disabled || e.disabled;
	return /* @__PURE__ */ (0, T.jsx)(X2, {
		scope: n,
		open: l,
		disabled: u,
		triggerId: c,
		children: /* @__PURE__ */ (0, T.jsx)(m2, {
			"data-orientation": a.orientation,
			"data-state": a4(l),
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
}, "AccordionItem")), $2 = "AccordionHeader", e4 = /* @__PURE__ */ b.forwardRef(/* @__PURE__ */ D2(function(e, t) {
	let { __scopeAccordion: n, ...r } = e, i = q2(j2, n), a = Z2($2, n);
	return /* @__PURE__ */ (0, T.jsx)(Zv.h3, {
		"data-orientation": i.orientation,
		"data-state": a4(a.open),
		"data-disabled": a.disabled ? "" : void 0,
		...r,
		ref: t
	});
}, "AccordionHeader")), t4 = "AccordionTrigger", n4 = /* @__PURE__ */ b.forwardRef(/* @__PURE__ */ D2(function(e, t) {
	let { __scopeAccordion: n, ...r } = e, i = q2(j2, n), a = Z2(t4, n), o = U2(t4, n), s = R2(n);
	return /* @__PURE__ */ (0, T.jsx)(N2.ItemSlot, {
		scope: n,
		children: /* @__PURE__ */ (0, T.jsx)(g2, {
			"aria-disabled": a.open && !o.collapsible || void 0,
			"data-orientation": i.orientation,
			id: a.triggerId,
			...s,
			...r,
			ref: t
		})
	});
}, "AccordionTrigger")), r4 = "AccordionContent", i4 = /* @__PURE__ */ b.forwardRef(/* @__PURE__ */ D2(function(e, t) {
	let { __scopeAccordion: n, ...r } = e, i = q2(j2, n), a = Z2(r4, n), o = R2(n);
	return /* @__PURE__ */ (0, T.jsx)(v2, {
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
function a4(e) {
	return e ? "open" : "closed";
}
D2(a4, "getState");
// node_modules/@animate-ui/react/dist/primitives/radix-ui/accordion/accordion.js
var [o4, s4] = $0("Accordion.Root"), [c4, l4] = $0("Accordion.Item");
function u4(e) {
	let t = e.value !== void 0, [n, r] = b.useState(e.defaultValue), i = t ? e.value : n, a = (n) => {
		t || r(n), e.onValueChange?.(n);
	};
	return /* @__PURE__ */ (0, T.jsx)(o4, {
		value: { value: i },
		children: /* @__PURE__ */ (0, T.jsx)(J0, { children: /* @__PURE__ */ (0, T.jsx)(z2, {
			...e,
			onValueChange: a
		}) })
	});
}
function d4(e) {
	let { value: t } = s4(), n = Array.isArray(t) ? t.includes(e.value) : t === e.value;
	return /* @__PURE__ */ (0, T.jsx)(c4, {
		value: { open: n },
		children: /* @__PURE__ */ (0, T.jsx)(Q2, { ...e })
	});
}
var f4 = e4, p4 = n4;
function m4({ forceMount: e, asChild: t, children: n, transition: r, exitTransition: i, ...a }) {
	let { open: o } = l4(), { enter: s, exit: c } = pv(r, i), l = b.useRef(null);
	b.useLayoutEffect(() => uv(l.current), [o]);
	let u = vv(t, n);
	return /* @__PURE__ */ (0, T.jsx)(G_, { children: (o || e) && /* @__PURE__ */ (0, T.jsx)(i4, {
		...a,
		forceMount: !0,
		asChild: !0,
		children: /* @__PURE__ */ (0, T.jsx)(yv, {
			element: u.element,
			ref: l,
			initial: tv,
			animate: o ? {
				...nv,
				transition: s
			} : {
				...tv,
				transition: c
			},
			exit: {
				...tv,
				transition: c
			},
			onAnimationStart: () => cv(l.current),
			onAnimationComplete: () => {
				o && lv(l.current);
			},
			inert: !o,
			style: {
				...sv,
				"--radix-collapsible-content-height": "auto",
				"--radix-accordion-content-height": "auto"
			},
			children: u.inner
		})
	}) });
}
u4.displayName = "Accordion", d4.displayName = "AccordionItem", m4.displayName = "AccordionContent";
// node_modules/lucide-react/dist/esm/shared/src/utils/toKebabCase.mjs
var h4 = (e) => (e.match(/\d+[xX]\d+|[A-Z]?[a-z]+|[A-Z]|\d+/g) ?? []).join("-").toLowerCase();
// node_modules/lucide-react/dist/esm/shared/src/utils/toLucideIconData.mjs
function g4(e, t, n = []) {
	if (t == null) throw Error("[lucide]: iconNode is required when icon name is used");
	return {
		name: h4(e),
		size: 24,
		node: t,
		...n.length > 0 ? { aliases: n } : {}
	};
}
// node_modules/lucide-react/dist/esm/shared/src/utils/toCamelCase.mjs
var _4 = (e) => {
	let t = "", n = !1;
	for (let r of e) r === "-" || r === "_" || r <= " " ? n = t.length > 0 : (t.length === 0 ? t += r.toLowerCase() : t += n ? r.toUpperCase() : r, n = !1);
	return t;
}, v4 = (e) => {
	let t = _4(e);
	return t.charAt(0).toUpperCase() + t.slice(1);
}, y4 = (...e) => {
	let t = /* @__PURE__ */ new Set();
	for (let n of e) if (typeof n == "string") for (let e of n.split(/\s+/)) e && t.add(e);
	return [...t].join(" ");
}, b4 = {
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
function x4(e) {
	return e != null;
}
function S4(e, t = {}) {
	let n = t.attributeNames ?? {}, r = (e) => n[e] ?? e, i = e.size ?? e.width ?? b4.width, a = e.size ?? e.height ?? b4.height, o = e.aliases?.filter((e) => typeof e == "string" && e.trim() !== "").map((e) => `lucide-${e}`) ?? [], s = [...e.name ? [`lucide-${e.name}`] : [], ...o], c = t.className?.split(" ").filter(Boolean) ?? [], l = t.includeDefaultClasses === !1 ? y4(...c) : y4("lucide", ...s, ...c), u = t.strokeWidth ?? b4["stroke-width"];
	if (t.absoluteStrokeWidth) {
		let n = Number(u) * Number(e.size ?? e.width ?? b4.width) / Number(t.size ?? t.width ?? b4.width);
		Number.isFinite(n) && (u = n);
	}
	return [
		"svg",
		{
			...Object.entries(b4).reduce((e, [t, n]) => (e[r(t)] = n, e), {}),
			..."color" in t && t.color && { [r("stroke")]: t.color },
			..."size" in t && x4(t.size) && {
				[r("width")]: t.size,
				[r("height")]: t.size
			},
			..."width" in t && x4(t.width) && { [r("width")]: t.width },
			..."height" in t && x4(t.height) && { [r("height")]: t.height },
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
function C4(e, t = {}) {
	return S4(e, {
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
var w4 = (e) => {
	if (typeof e != "object" || !e) return !1;
	for (let t in e) if (Object.prototype.hasOwnProperty.call(e, t) && (t.startsWith("aria-") || t === "role" || t === "title") && e[t] != null) return !0;
	return !1;
}, T4 = (0, b.createContext)({}), E4 = () => (0, b.useContext)(T4), D4 = (0, b.forwardRef)(({ color: e, size: t, width: n, height: r, strokeWidth: i, absoluteStrokeWidth: a, nonScalingStroke: o, className: s = "", children: c, iconNode: l = [], icon: u = {
	node: l,
	aliases: [],
	size: 24
}, ...d }, f) => {
	let { size: p = 24, strokeWidth: m = 2, absoluteStrokeWidth: h = !1, nonScalingStroke: g = !1, color: _ = "currentColor", className: v = "" } = E4() ?? {}, y = w4(d), [x, S, C = []] = C4(u, {
		color: e ?? _,
		width: n ?? t ?? p,
		height: r ?? t ?? p,
		strokeWidth: i ?? m,
		absoluteStrokeWidth: a ?? h,
		nonScalingStroke: o ?? g,
		className: y4(v, s),
		hasA11yProp: y,
		attributes: d
	});
	return (0, b.createElement)(x, {
		ref: f,
		...S
	}, [...C.map(([e, t]) => (0, b.createElement)(e, t)), ...Array.isArray(c) ? c : [c]]);
});
// node_modules/lucide-react/dist/esm/createLucideIcon.mjs
function O4(e, t = [], n = []) {
	let r = typeof e == "string" ? g4(e, t, n) : e, i = (0, b.forwardRef)(({ className: e, ...t }, n) => (0, b.createElement)(D4, {
		ref: n,
		icon: r,
		className: e,
		...t
	}));
	return r.name && (i.displayName = v4(r.name)), i;
}
// node_modules/lucide-react/dist/esm/icons/chevron-down.mjs
var k4 = {
	name: "chevron-down",
	size: 24,
	node: [["path", {
		d: "m6 9 6 6 6-6",
		key: "qrunsl"
	}]]
};
k4.node;
var A4 = O4(k4), j4 = {
	name: "chevron-right",
	size: 24,
	node: [["path", {
		d: "m9 18 6-6-6-6",
		key: "mthhwq"
	}]]
};
j4.node;
var M4 = O4(j4), N4 = {
	name: "star",
	size: 24,
	node: [["path", {
		d: "M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.12 2.12 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.12 2.12 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.12 2.12 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.12 2.12 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.12 2.12 0 0 0 1.597-1.16z",
		key: "1ijqcx"
	}]]
};
N4.node;
var P4 = O4(N4), F4 = {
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
F4.node;
var I4 = O4(F4), L4 = {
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
L4.node;
var R4 = O4(L4), z4 = u4, B4 = y.forwardRef(({ className: e, ...t }, n) => /* @__PURE__ */ (0, T.jsx)(d4, {
	ref: n,
	className: At("border-b border-solid border-border last:border-b-0", e),
	...t
}));
B4.displayName = "AccordionItem";
var V4 = y.forwardRef(({ className: e, children: t, ...n }, r) => /* @__PURE__ */ (0, T.jsx)(f4, {
	className: "flex",
	children: /* @__PURE__ */ (0, T.jsxs)(p4, {
		ref: r,
		className: At("group flex flex-1 cursor-pointer items-center justify-between gap-3 rounded-md py-3.5 text-left text-[14px] font-medium text-foreground transition-colors hover:text-rosso focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 [&[data-state=open]>svg]:rotate-180", e),
		...n,
		children: [t, /* @__PURE__ */ (0, T.jsx)(A4, {
			className: "pointer-events-none size-4 shrink-0 text-muted-foreground transition-transform duration-200",
			"aria-hidden": "true"
		})]
	})
}));
V4.displayName = "AccordionTrigger";
var H4 = y.forwardRef(({ className: e, children: t, ...n }, r) => /* @__PURE__ */ (0, T.jsx)(m4, {
	ref: r,
	className: At("overflow-hidden text-[13px]", e),
	...n,
	children: /* @__PURE__ */ (0, T.jsx)("div", {
		className: "pb-4 pt-0 leading-relaxed text-muted-foreground",
		children: t
	})
}));
H4.displayName = "AccordionContent";
// src/pannelli/Faq.jsx
var U4 = [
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
function W4() {
	let [e, t] = y.useState(""), n = y.useRef(null);
	y.useEffect(() => {
		n.current && n.current.focus();
	}, []);
	let r = e.trim().toLowerCase(), i = U4.map(([e, t]) => {
		let n = [S(e), S(t)], i = (n.join(" ") + " " + e + " " + t).toLowerCase();
		return {
			domanda: n[0],
			risposta: n[1],
			mostra: !r || i.includes(r)
		};
	}), a = i.some((e) => e.mostra);
	return /* @__PURE__ */ (0, T.jsxs)("div", { children: [
		/* @__PURE__ */ (0, T.jsx)(jt, {
			ref: n,
			id: "faq-cerca",
			type: "search",
			value: e,
			onChange: (e) => t(e.target.value),
			placeholder: S("Cerca nelle domande"),
			"aria-label": S("Cerca nelle domande frequenti"),
			className: "mb-3 border-solid"
		}),
		/* @__PURE__ */ (0, T.jsx)(z4, {
			type: "single",
			collapsible: !0,
			id: "faq-elenco",
			className: "w-full",
			children: i.map((e, t) => /* @__PURE__ */ (0, T.jsxs)(B4, {
				value: "voce-" + t,
				hidden: !e.mostra,
				"data-voce": t,
				children: [/* @__PURE__ */ (0, T.jsx)(V4, { children: e.domanda }), /* @__PURE__ */ (0, T.jsx)(H4, { children: /* @__PURE__ */ (0, T.jsx)("p", { children: e.risposta }) })]
			}, t))
		}),
		/* @__PURE__ */ (0, T.jsx)("p", {
			className: "menu-nota-notifiche",
			id: "faq-vuoto",
			hidden: a,
			children: S("Nessun risultato.")
		})
	] });
}
// node_modules/class-variance-authority/dist/index.mjs
var G4 = (e) => typeof e == "boolean" ? `${e}` : e === 0 ? "0" : e, K4 = ne, q4 = ((e, t) => (n) => {
	if (t?.variants == null) return K4(e, n?.class, n?.className);
	let { variants: r, defaultVariants: i } = t, a = Object.keys(r).map((e) => {
		let t = n?.[e], a = i?.[e];
		if (t === null) return null;
		let o = G4(t) || G4(a);
		return r[e][o];
	}), o = n && Object.entries(n).reduce((e, t) => {
		let [n, r] = t;
		return r === void 0 || (e[n] = r), e;
	}, {});
	return K4(e, a, t?.compoundVariants?.reduce((e, t) => {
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
})("inline-flex cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50 [&_svg]:size-4 [&_svg]:shrink-0", {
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
			default: "h-10 px-4 py-2",
			sm: "h-8 rounded-md px-3 text-xs",
			lg: "h-11 rounded-md px-8",
			icon: "size-9"
		}
	},
	defaultVariants: {
		variant: "default",
		size: "default"
	}
}), J4 = y.forwardRef(({ className: e, variant: t, size: n, asChild: r = !1, ...i }, a) => /* @__PURE__ */ (0, T.jsx)(r ? zv : "button", {
	ref: a,
	className: At(q4({
		variant: t,
		size: n,
		className: e
	})),
	...i
}));
J4.displayName = "Button";
// src/pannelli/Dati.jsx
function Y4({ chiavi: e, onEsporta: t, onCancella: n }) {
	let r = Array.isArray(e) ? e : [];
	return /* @__PURE__ */ (0, T.jsxs)("div", { children: [
		/* @__PURE__ */ (0, T.jsx)("p", {
			className: "menu-nota-notifiche",
			children: S("Queste sono tutte le chiavi che l'app scrive nel tuo telefono: preferiti, viaggi, storico ritardi, impostazioni. Nessuna di queste è inviata a un server di terze parti, e l'app non ha analytics né tracking.")
		}),
		/* @__PURE__ */ (0, T.jsx)("ul", {
			className: "stato-servizio m-0 list-none p-0",
			children: r.length > 0 ? r.map((e) => /* @__PURE__ */ (0, T.jsxs)("li", {
				className: "flex items-center gap-2 border-b border-solid border-border py-3 text-[13px] text-foreground last:border-b-0",
				children: [/* @__PURE__ */ (0, T.jsx)("span", {
					className: "spazio flex-1 break-all",
					children: e.nome
				}), /* @__PURE__ */ (0, T.jsxs)("span", {
					className: "esito shrink-0 text-[13px] text-muted-foreground",
					children: [e.byte, " byte"]
				})]
			}, e.nome)) : /* @__PURE__ */ (0, T.jsx)("li", {
				className: "flex items-center gap-2 border-b border-solid border-border py-3 text-[13px] text-foreground",
				children: /* @__PURE__ */ (0, T.jsx)("span", {
					className: "spazio flex-1",
					children: S("Niente salvato")
				})
			})
		}),
		/* @__PURE__ */ (0, T.jsxs)("div", {
			className: "dati-azioni mt-3.5 flex gap-2",
			children: [/* @__PURE__ */ (0, T.jsx)(J4, {
				type: "button",
				id: "dati-esporta",
				variant: "outline",
				className: "flex-1 border-solid",
				onClick: t,
				children: S("Esporta (JSON)")
			}), /* @__PURE__ */ (0, T.jsx)(J4, {
				type: "button",
				id: "dati-cancella",
				variant: "outline",
				className: "pericolo flex-1 border-solid border-rosso text-rosso hover:text-rosso",
				onClick: n,
				children: S("Cancella tutto")
			})]
		}),
		/* @__PURE__ */ (0, T.jsx)("p", {
			className: "menu-nota-notifiche",
			children: S("La cancellazione toglie preferiti, viaggi e impostazioni da questo telefono: non si può annullare. Esporta prima, se ti servono.")
		})
	] });
}
// src/pannelli/ElencoAvvisi.jsx
var X4 = [
	["", "Tutte le città"],
	["bologna", "Bologna"],
	["ferrara", "Ferrara"]
];
function Z4({ riga: e, onLinea: t, onTieni: n, onAscolta: r }) {
	let { chiave: i, titolo: a, href: o, sommario: s, meta: c, linee: l, scaduta: u, tenuta: d } = e;
	return /* @__PURE__ */ (0, T.jsxs)("li", {
		className: "avviso-card" + (u ? " avviso-scaduta" : ""),
		children: [
			/* @__PURE__ */ (0, T.jsxs)("div", {
				className: "avviso-testa",
				children: [
					/* @__PURE__ */ (0, T.jsx)(I4, {
						size: 22,
						className: "avviso-ico",
						"aria-hidden": "true"
					}),
					o ? /* @__PURE__ */ (0, T.jsx)("a", {
						className: "avviso-titolo",
						href: o,
						target: "_blank",
						rel: "noopener noreferrer",
						children: a
					}) : /* @__PURE__ */ (0, T.jsx)("span", {
						className: "avviso-titolo",
						children: a
					}),
					o ? /* @__PURE__ */ (0, T.jsx)(M4, {
						size: 18,
						className: "avviso-freccia",
						"aria-hidden": "true"
					}) : null
				]
			}),
			s ? /* @__PURE__ */ (0, T.jsx)("p", {
				className: "avviso-testo",
				children: s
			}) : null,
			l.length > 0 ? /* @__PURE__ */ (0, T.jsx)("div", {
				className: "avviso-linee",
				children: l.map((e) => /* @__PURE__ */ (0, T.jsx)("button", {
					type: "button",
					className: "avviso-linea",
					"data-linea": e.nome,
					"aria-label": S("Apri la linea " + e.nome),
					style: e.sfondo ? {
						background: e.sfondo,
						color: e.inchiostro
					} : void 0,
					onClick: () => t(e.nome),
					children: e.nome
				}, e.nome))
			}) : null,
			/* @__PURE__ */ (0, T.jsxs)("div", {
				className: "avviso-piede",
				children: [/* @__PURE__ */ (0, T.jsxs)("span", {
					className: "avviso-meta",
					children: [c.testo ? /* @__PURE__ */ (0, T.jsx)("time", {
						dateTime: c.iso,
						children: S(c.testo)
					}) : null, c.fonte ? /* @__PURE__ */ (0, T.jsxs)(T.Fragment, { children: [/* @__PURE__ */ (0, T.jsx)("span", { children: "·" }), /* @__PURE__ */ (0, T.jsx)("span", { children: S(c.fonte) })] }) : null]
				}), /* @__PURE__ */ (0, T.jsxs)("span", {
					className: "avviso-azioni",
					children: [
						/* @__PURE__ */ (0, T.jsx)("button", {
							type: "button",
							className: "avviso-azione",
							"data-ascolta": i,
							"aria-label": S("Ascolta questa voce"),
							onClick: () => r(i),
							children: /* @__PURE__ */ (0, T.jsx)(R4, {
								size: 18,
								"aria-hidden": "true"
							})
						}),
						/* @__PURE__ */ (0, T.jsx)("button", {
							type: "button",
							className: "avviso-azione avviso-tieni",
							"data-tieni": i,
							"aria-pressed": d ? "true" : "false",
							"aria-label": S(d ? "Togli dai tenuti" : "Tieni questa"),
							onClick: () => n(i),
							children: /* @__PURE__ */ (0, T.jsx)(P4, {
								size: 18,
								fill: d ? "currentColor" : "none",
								"aria-hidden": "true"
							})
						}),
						u ? /* @__PURE__ */ (0, T.jsx)("span", {
							className: "avviso-tipo avviso-tipo-scaduta",
							children: S("Scaduta")
						}) : l.length > 0 ? /* @__PURE__ */ (0, T.jsx)("span", {
							className: "avviso-tipo",
							children: S("Bus")
						}) : null
					]
				})]
			})
		]
	});
}
function Q4({ id: e, filtri: t, stato: n, righe: r, vuoto: i, riepilogo: a, focusTieni: o, onCerca: s, onMie: c, onCitta: l, onTutte: u, onRiprova: d, onTieni: f, onAscolta: p, onLinea: m, onFocusFatto: h }) {
	let g = y.useRef(null);
	return y.useEffect(() => {
		if (!o || !g.current) return;
		let e = g.current.querySelector("[data-tieni=\"" + o.replace(/"/g, "\\\"") + "\"]");
		e && e.focus(), h && h();
	}, [
		o,
		r,
		h
	]), /* @__PURE__ */ (0, T.jsxs)("div", {
		ref: g,
		children: [
			/* @__PURE__ */ (0, T.jsxs)("div", {
				className: "avvisi-filtri",
				id: e + "-filtri",
				children: [
					/* @__PURE__ */ (0, T.jsx)("input", {
						type: "search",
						className: "avvisi-cerca",
						id: e + "-cerca",
						placeholder: S("Cerca via, linea o quartiere"),
						"aria-label": S("Cerca nelle voci"),
						value: t.cercaTesto,
						onChange: (e) => s(e.target.value)
					}),
					/* @__PURE__ */ (0, T.jsxs)("div", {
						className: "avvisi-scelte",
						role: "group",
						"aria-label": S("Filtri delle voci"),
						children: [t.mieCount > 0 ? /* @__PURE__ */ (0, T.jsx)("button", {
							type: "button",
							className: "chip-avviso",
							"data-mie": "1",
							"aria-pressed": t.mie ? "true" : "false",
							onClick: c,
							children: S("Le mie linee (" + t.mieCount + ")")
						}) : null, X4.map(([e, n]) => /* @__PURE__ */ (0, T.jsx)("button", {
							type: "button",
							className: "chip-avviso",
							"data-citta": e,
							"aria-pressed": t.citta === e ? "true" : "false",
							onClick: () => l(e),
							children: S(n)
						}, e || "tutte"))]
					}),
					t.mieCount > 0 ? null : /* @__PURE__ */ (0, T.jsx)("p", {
						className: "menu-nota-notifiche",
						children: S("Aggiungi un preferito, una linea da evitare o salva un viaggio per usare «Le mie linee».")
					})
				]
			}),
			/* @__PURE__ */ (0, T.jsx)("p", {
				className: "menu-nota-notifiche",
				id: e + "-stato",
				"aria-live": "polite",
				children: n.caricamento ? S(n.testoCarico) : n.errore ? /* @__PURE__ */ (0, T.jsxs)(T.Fragment, { children: [
					S(n.testoErrore),
					" ",
					/* @__PURE__ */ (0, T.jsx)("button", {
						type: "button",
						className: "notizie-riprova",
						id: e + "-riprova",
						onClick: d,
						children: S("Riprova")
					})
				] }) : /* @__PURE__ */ (0, T.jsxs)(T.Fragment, { children: [
					n.quando ? /* @__PURE__ */ (0, T.jsx)("span", {
						className: "avvisi-quando",
						children: S(n.quando)
					}) : null,
					n.nota ? /* @__PURE__ */ (0, T.jsxs)(T.Fragment, { children: [" ", /* @__PURE__ */ (0, T.jsx)("span", {
						className: "avvisi-nota",
						children: S(n.nota)
					})] }) : null,
					n.lettura ? /* @__PURE__ */ (0, T.jsxs)(T.Fragment, { children: [" ", /* @__PURE__ */ (0, T.jsx)("span", {
						className: "avvisi-lettura",
						children: S("letto " + n.lettura)
					})] }) : null,
					" ",
					/* @__PURE__ */ (0, T.jsx)("button", {
						type: "button",
						className: "notizie-riprova",
						"data-riprova-pannello": "1",
						"aria-label": S("Riprova ad aggiornare"),
						onClick: d,
						children: S("Riprova")
					})
				] })
			}),
			/* @__PURE__ */ (0, T.jsx)("p", {
				className: "avvisi-riepilogo",
				"aria-live": "polite",
				hidden: !a,
				children: a ? /* @__PURE__ */ (0, T.jsxs)(T.Fragment, { children: [
					S(a),
					" ",
					/* @__PURE__ */ (0, T.jsx)("button", {
						type: "button",
						className: "avvisi-mostra-tutte",
						"data-tutte": "1",
						onClick: u,
						children: S("Torna a tutte")
					})
				] }) : null
			}),
			/* @__PURE__ */ (0, T.jsx)("ul", {
				className: "notizie-elenco avvisi-elenco",
				id: e + "-elenco",
				children: i ? /* @__PURE__ */ (0, T.jsx)("li", {
					className: "notizia",
					children: /* @__PURE__ */ (0, T.jsx)("p", {
						className: "notizia-testo",
						children: S(i)
					})
				}) : r.map((e) => /* @__PURE__ */ (0, T.jsx)(Z4, {
					riga: e,
					onLinea: m,
					onTieni: f,
					onAscolta: p
				}, e.chiave))
			}),
			/* @__PURE__ */ (0, T.jsx)("p", {
				className: "menu-nota-notifiche",
				children: S("Pubblicate da TPER. Restano salvate sul telefono per leggerle anche senza rete.")
			})
		]
	});
}
// src/pannelli/AvvisiServizio.jsx
function $4({ errore: e, vuoto: t, elenco: n }) {
	let r = Array.isArray(n) ? n : [];
	return e ? /* @__PURE__ */ (0, T.jsx)("p", {
		className: "box",
		children: S("Avvisi di servizio non disponibili: nessuna copia salvata e rete non raggiungibile. Riprova più tardi.")
	}) : r.length ? /* @__PURE__ */ (0, T.jsx)("div", {
		className: "avvisi-elenco",
		children: r.map((e) => /* @__PURE__ */ (0, T.jsxs)("article", {
			className: "avviso-dettaglio" + (e.grave ? " grave" : ""),
			children: [
				/* @__PURE__ */ (0, T.jsxs)("div", {
					className: "avviso-dettaglio-testa",
					children: [
						/* @__PURE__ */ (0, T.jsx)("h3", { children: e.titolo }),
						e.perTe ? /* @__PURE__ */ (0, T.jsx)("span", {
							className: "avviso-verifica avviso-per-te",
							children: S("Per te")
						}) : null,
						e.daVerificare ? /* @__PURE__ */ (0, T.jsx)("span", {
							className: "avviso-verifica",
							children: S("da verificare")
						}) : null
					]
				}),
				e.testo ? /* @__PURE__ */ (0, T.jsx)("p", { children: e.testo }) : null,
				e.linee.length ? /* @__PURE__ */ (0, T.jsxs)("p", {
					className: "avviso-linee",
					children: [
						S("Linee:"),
						" ",
						/* @__PURE__ */ (0, T.jsx)("b", { children: e.linee.join(" · ") })
					]
				}) : null,
				e.fermate.length ? /* @__PURE__ */ (0, T.jsxs)("p", {
					className: "avviso-linee",
					children: [
						S("Fermate:"),
						" ",
						/* @__PURE__ */ (0, T.jsx)("b", { children: e.fermate.join(" · ") })
					]
				}) : null,
				/* @__PURE__ */ (0, T.jsx)("p", {
					className: "avviso-meta",
					children: S(e.meta)
				}),
				e.nota ? /* @__PURE__ */ (0, T.jsx)("p", {
					className: "avviso-nota",
					children: e.nota
				}) : null,
				e.link ? /* @__PURE__ */ (0, T.jsx)("a", {
					className: "avviso-link",
					href: e.link,
					target: "_blank",
					rel: "noopener noreferrer",
					children: S("Apri la notizia TPER")
				}) : null
			]
		}, e.id))
	}) : /* @__PURE__ */ (0, T.jsx)("p", {
		className: "box",
		children: S(t || "Nessun avviso attivo per oggi.")
	});
}
// src/pannelli/StatoApp.jsx
function e3({ parti: e, mostraAzione: t, onControlla: n }) {
	return /* @__PURE__ */ (0, T.jsxs)("div", {
		className: "stato-dettagli",
		children: [(Array.isArray(e) ? e : []).map((e, t) => /* @__PURE__ */ (0, T.jsx)("p", {
			className: "stato-dettaglio",
			children: S(e)
		}, t)), t ? /* @__PURE__ */ (0, T.jsx)("button", {
			type: "button",
			className: "btn btn-tenue",
			onClick: n,
			children: S("Controlla i servizi")
		}) : null]
	});
}
// src/pannelli/Interruzioni.jsx
function t3({ elenco: e }) {
	let t = Array.isArray(e) ? e : [];
	return t.length ? /* @__PURE__ */ (0, T.jsxs)(T.Fragment, { children: [/* @__PURE__ */ (0, T.jsx)("p", {
		className: "nota-piccola",
		children: S("Solo avvisi verificati con gravità alta e una parola di interruzione nel testo: non sono tutte le notizie TPER.")
	}), /* @__PURE__ */ (0, T.jsx)("div", {
		className: "interruzioni-elenco",
		children: t.map((e) => /* @__PURE__ */ (0, T.jsxs)("article", {
			className: "interruzione",
			children: [
				/* @__PURE__ */ (0, T.jsx)("h3", { children: e.titolo }),
				e.testo ? /* @__PURE__ */ (0, T.jsx)("p", { children: e.testo }) : null,
				e.linee.length ? /* @__PURE__ */ (0, T.jsx)("p", {
					className: "interruzione-linee",
					children: S("Linee: " + e.linee.join(" · "))
				}) : null,
				e.fermate.length ? /* @__PURE__ */ (0, T.jsxs)("p", {
					className: "interruzione-fermate",
					children: [
						S("Fermate:"),
						" ",
						e.fermate.map((e, t) => /* @__PURE__ */ (0, T.jsxs)(y.Fragment, { children: [t > 0 ? " " : "", /* @__PURE__ */ (0, T.jsx)("button", {
							type: "button",
							className: "chip-pref",
							"data-interruzione-fermata": e.id,
							children: e.nome
						})] }, e.id))
					]
				}) : null,
				/* @__PURE__ */ (0, T.jsx)("p", {
					className: "interruzione-meta",
					children: S(e.meta)
				}),
				/* @__PURE__ */ (0, T.jsxs)("div", {
					className: "interruzione-azioni",
					children: [e.lineaAlternativa ? /* @__PURE__ */ (0, T.jsx)("button", {
						type: "button",
						className: "btn btn-primario",
						"data-interruzione-alternativa": e.lineaAlternativa,
						children: S("Cerca alternativa senza " + e.lineaAlternativa)
					}) : null, e.fonteUrl ? /* @__PURE__ */ (0, T.jsx)("a", {
						className: "btn btn-tenue",
						href: e.fonteUrl,
						target: "_blank",
						rel: "noopener noreferrer",
						children: S("Fonte")
					}) : null]
				})
			]
		}, e.chiave))
	})] }) : /* @__PURE__ */ (0, T.jsx)("p", {
		className: "box",
		children: S("Nessuna interruzione verificata e attiva oggi. Gli avvisi non verificati restano separati.")
	});
}
// src/pannelli/main.jsx
var n3 = /* @__PURE__ */ new WeakMap();
function r3(e, t) {
	let n = n3.get(e);
	if (n) {
		n.render(t);
		return;
	}
	let r = (0, x.createRoot)(e);
	n3.set(e, r), r.render(t);
}
function i3(e) {
	let t = n3.get(e);
	t && (t.unmount(), n3.delete(e), e.replaceChildren());
}
window.Pannelli = {
	smonta: i3,
	statoServizio(e, t) {
		r3(e, /* @__PURE__ */ (0, T.jsx)(E, { ...t || {} }));
	},
	faq(e) {
		r3(e, /* @__PURE__ */ (0, T.jsx)(W4, {}));
	},
	dati(e, t) {
		r3(e, /* @__PURE__ */ (0, T.jsx)(Y4, { ...t || {} }));
	},
	elencoAvvisi(e, t) {
		r3(e, /* @__PURE__ */ (0, T.jsx)(Q4, { ...t || {} }));
	},
	avvisiServizio(e, t) {
		r3(e, /* @__PURE__ */ (0, T.jsx)($4, { ...t || {} }));
	},
	statoApp(e, t) {
		r3(e, /* @__PURE__ */ (0, T.jsx)(e3, { ...t || {} }));
	},
	interruzioni(e, t) {
		r3(e, /* @__PURE__ */ (0, T.jsx)(t3, { ...t || {} }));
	}
};
