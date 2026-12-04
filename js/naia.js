// Naia – nedideli interaktyvūs elementai
(function () {
  // Meniu mažame ekrane
  var juosta = document.querySelector(".juosta");
  var mygt = document.querySelector(".meniu-mygt");
  if (mygt) mygt.addEventListener("click", function () {
    var atv = juosta.classList.toggle("atidaryta");
    mygt.setAttribute("aria-expanded", atv ? "true" : "false");
  });

  // Švelnus pasirodymas slenkant
  var elem = document.querySelectorAll(".atsiranda");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (ir) {
      ir.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("matomas"); io.unobserve(e.target); } });
    }, { threshold: 0.12 });
    elem.forEach(function (e) { io.observe(e); });
  } else elem.forEach(function (e) { e.classList.add("matomas"); });

  // Fotosesijos kainos skaičiuoklė
  var sk = document.getElementById("skaiciuokle");
  if (sk) {
    var kiekis = sk.querySelector("#kiekis"), rodo = sk.querySelector("#kiekis-rodo");
    var suma = document.getElementById("suma"), sud = document.getElementById("sudetis");
    var skaiciuoti = function () {
      var n = parseInt(kiekis.value, 10), s = 200, d = ["fotosesija ir 20 nuotraukų – 200 Eur"];
      rodo.textContent = n;
      if (n > 20) { s += (n - 20) * 10; d.push((n - 20) + " papild. nuotr. – " + (n - 20) * 10 + " Eur"); }
      sk.querySelectorAll("input[type=checkbox]:checked").forEach(function (c) {
        s += parseInt(c.value, 10); d.push(c.dataset.pav + " – " + (c.dataset.nuo ? "nuo " : "") + c.value + " Eur");
      });
      var nuo = sk.querySelector("input[data-nuo]:checked") ? "nuo " : "";
      suma.textContent = nuo + s + " Eur";
      sud.textContent = d.join(" · ");
      var l = document.getElementById("uzsakyti-skaic");
      if (l) l.href = "kontaktai.html?nuotraukos=" + n + "&suma=" + s;
    };
    sk.addEventListener("input", skaiciuoti);
    sk.addEventListener("change", skaiciuoti);
    skaiciuoti();
  }

  // Užsakymo eigos taškai – tiksliai ant bangos linijos
  var eiga = document.querySelector(".eiga");
  if (eiga) {
    var dedam = function () {
      var svg = eiga.querySelector("svg"), path = svg.querySelector("path");
      if (!svg.getBoundingClientRect().width) return;
      var r = svg.getBoundingClientRect(), sx = r.width / 1240, sy = r.height / 120, L = path.getTotalLength();
      eiga.querySelectorAll("li").forEach(function (li) {
        var x = (li.getBoundingClientRect().left - r.left + 7) / sx, lo = 0, hi = L;
        for (var k = 0; k < 30; k++) { var mid = (lo + hi) / 2; if (path.getPointAtLength(mid).x < x) lo = mid; else hi = mid; }
        li.style.setProperty("--y", (path.getPointAtLength(lo).y * sy) + "px");
      });
    };
    dedam(); window.addEventListener("resize", dedam);
  }

  // Nuotraukų peržiūra galerijoje
  var gal = document.querySelectorAll(".galerija button");
  var pz = document.querySelector(".perziura");
  if (gal.length && pz) {
    var img = pz.querySelector("img"), ap = pz.querySelector("p"), dab = 0;
    var rodyti = function (i) {
      dab = (i + gal.length) % gal.length;
      var b = gal[dab], m = b.querySelector("img");
      img.src = b.dataset.didele; img.alt = m.alt; ap.textContent = m.alt + " · " + (dab + 1) + " / " + gal.length;
    };
    var uzdaryti = function () { pz.classList.remove("atvira"); gal[dab].focus(); };
    gal.forEach(function (b, i) { b.addEventListener("click", function () { rodyti(i); pz.classList.add("atvira"); pz.querySelector(".uzd").focus(); }); });
    pz.querySelector(".uzd").addEventListener("click", uzdaryti);
    pz.querySelector(".ank").addEventListener("click", function () { rodyti(dab - 1); });
    pz.querySelector(".kit").addEventListener("click", function () { rodyti(dab + 1); });
    pz.addEventListener("click", function (e) { if (e.target === pz) uzdaryti(); });
    document.addEventListener("keydown", function (e) {
      if (!pz.classList.contains("atvira")) return;
      if (e.key === "Escape") uzdaryti();
      if (e.key === "ArrowLeft") rodyti(dab - 1);
      if (e.key === "ArrowRight") rodyti(dab + 1);
    });
  }

  // Užklausos forma: paruošia el. laišką su užpildytais duomenimis
  var forma = document.getElementById("uzklausa");
  if (forma) {
    var q = new URLSearchParams(location.search);
    if (q.get("paketas")) { var p = forma.querySelector("#paketas"); if (p) p.value = q.get("paketas"); }
    if (q.get("nuotraukos")) {
      var z = forma.querySelector("#zinute");
      z.value = "Domina fotosesija su " + q.get("nuotraukos") + " nuotraukų (skaičiuoklės kaina – " + q.get("suma") + " Eur).\n";
    }
    forma.addEventListener("submit", function (e) {
      e.preventDefault();
      var pr = forma.querySelector(".pranesimas");
      if (!forma.checkValidity()) { pr.textContent = "Įrašykite vardą, el. paštą ir trumpai, ką norite fotografuoti."; forma.reportValidity(); return; }
      var v = function (id) { var x = forma.querySelector("#" + id); return x ? x.value.trim() : ""; };
      var tipai = []; forma.querySelectorAll("input[name=tipas]:checked").forEach(function (c) { tipai.push(c.value); });
      var tekstas = "Vardas: " + v("vardas") + "\nVerslas: " + v("verslas") + "\nEl. paštas: " + v("pastas") + "\nTelefonas: " + v("tel") +
        "\nKą fotografuojame: " + (tipai.join(", ") || "–") + "\nPaketas: " + v("paketas") + "\nPageidaujama data: " + v("data") + "\n\n" + v("zinute");
      location.href = "mailto:inazieniute@vdu.lt?subject=" + encodeURIComponent("Naia užklausa – " + (v("verslas") || v("vardas"))) + "&body=" + encodeURIComponent(tekstas);
      pr.textContent = "Atidaromas el. laiškas su jūsų užklausa. Atsakysiu per 1 darbo dieną.";
    });
  }
})();
