// src/pannelli/main.jsx
function e(e, t, n) {
	window.Interfaccia && window.Interfaccia.monta(e, t, n || {});
}
function t(e) {
	window.Interfaccia && window.Interfaccia.smonta(e);
}
window.Pannelli = {
	smonta: t,
	statoServizio(t, n) {
		e(t, "PannelloStatoServizio", n);
	},
	faq(t) {
		e(t, "PannelloFaq", {});
	},
	dati(t, n) {
		e(t, "PannelloDati", n);
	},
	elencoAvvisi(t, n) {
		e(t, "PannelloElencoAvvisi", n);
	},
	avvisiServizio(t, n) {
		e(t, "PannelloAvvisiServizio", n);
	},
	statoApp(t, n) {
		e(t, "PannelloStatoApp", n);
	},
	interruzioni(t, n) {
		e(t, "PannelloInterruzioni", n);
	}
};
