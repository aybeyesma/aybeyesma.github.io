(function () {
  "use strict";
  var EPOSTA = "autora@autoraapp.com";
  var kok = document.documentElement;

  // --- Kaydırınca hafifçe belirme (hareket azaltılmışsa ya da destek yoksa içerik olduğu gibi görünür) ---
  var hareketAz = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var ogeler = document.querySelectorAll("[data-belir]");
  if ("IntersectionObserver" in window && !hareketAz && ogeler.length) {
    kok.classList.add("belir-hazir");
    var izleyici = new IntersectionObserver(function (girdiler) {
      girdiler.forEach(function (g) {
        if (g.isIntersecting) { g.target.classList.add("belirdi"); izleyici.unobserve(g.target); }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    ogeler.forEach(function (o) { izleyici.observe(o); });
  }

  // --- Başlığı kelimelere ayır (kelime kelime belirme). Noktayı son kelimeye bağlar ki tek başına alt satıra düşmesin ---
  var h1 = document.querySelector("h1");
  if (h1 && !hareketAz) {
    var dugumler = Array.prototype.slice.call(h1.childNodes);
    var yeni = document.createDocumentFragment(), sayac = 0, sonKelime = null;
    dugumler.forEach(function (d) {
      if (d.nodeType === 3) {
        d.textContent.split(/(\s+)/).forEach(function (parca) {
          if (!parca) return;
          if (/^\s+$/.test(parca)) { yeni.appendChild(document.createTextNode(" ")); sonKelime = null; return; }
          var s = document.createElement("span");
          s.className = "kelime"; s.style.setProperty("--i", sayac++); s.textContent = parca;
          yeni.appendChild(s); sonKelime = s;
        });
      } else if (sonKelime) { sonKelime.appendChild(d); } else { yeni.appendChild(d); }
    });
    h1.setAttribute("aria-label", h1.textContent);
    h1.textContent = ""; h1.appendChild(yeni); h1.classList.add("kelimeli");
  }

  // --- Okuma ilerleme çizgisi ve menüde bulunulan bölüm ---
  var ust = document.querySelector(".ust");
  var cizgi = document.createElement("span");
  cizgi.className = "ilerleme"; cizgi.setAttribute("aria-hidden", "true");
  ust.appendChild(cizgi);
  var bekliyor = false;
  function ilerlemeGuncelle() {
    var h = document.documentElement.scrollHeight - window.innerHeight;
    cizgi.style.setProperty("--ilerleme", h > 0 ? Math.min(1, window.scrollY / h).toFixed(4) : 0);
    bekliyor = false;
  }
  window.addEventListener("scroll", function () { if (!bekliyor) { bekliyor = true; requestAnimationFrame(ilerlemeGuncelle); } }, { passive: true });
  ilerlemeGuncelle();

  if ("IntersectionObserver" in window) {
    var menuBag = {};
    document.querySelectorAll(".menu a").forEach(function (a) { menuBag[a.getAttribute("href").slice(1)] = a; });
    var bolumIzle = new IntersectionObserver(function (girdiler) {
      girdiler.forEach(function (g) {
        var a = menuBag[g.target.id];
        if (!a) return;
        if (g.isIntersecting) {
          Object.keys(menuBag).forEach(function (k) { menuBag[k].classList.remove("aktif"); menuBag[k].removeAttribute("aria-current"); });
          a.classList.add("aktif"); a.setAttribute("aria-current", "true");
        }
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    Object.keys(menuBag).forEach(function (id) { var b = document.getElementById(id); if (b) bolumIzle.observe(b); });
  }

  // --- Bildirim ---
  var bildirim = document.getElementById("bildirim");
  var bildirimZaman;
  function bildir(metin) {
    bildirim.textContent = metin;
    bildirim.classList.add("goster");
    clearTimeout(bildirimZaman);
    bildirimZaman = setTimeout(function () { bildirim.classList.remove("goster"); }, 2600);
  }

  // --- Koyu tema ---
  var karanlikSorgu = window.matchMedia("(prefers-color-scheme: dark)");
  function koyuMu() {
    var t = kok.dataset.theme;
    return t ? t === "dark" : karanlikSorgu.matches;
  }
  var temaDugme = document.getElementById("tema-dugme");
  function temaRengi() {
    var koyu = koyuMu();
    temaDugme.setAttribute("aria-pressed", String(koyu));
    temaDugme.setAttribute("aria-label", koyu ? "Aydınlık temaya geç" : "Karanlık temaya geç");
    var m = document.querySelector('meta[name="theme-color"]');
    if (m) m.setAttribute("content", koyu ? "#0A0F1B" : "#E6ECF3");
  }
  karanlikSorgu.addEventListener && karanlikSorgu.addEventListener("change", temaRengi);
  temaDugme.addEventListener("click", function () {
    var yeni = koyuMu() ? "light" : "dark";
    kok.dataset.theme = yeni;
    try { localStorage.setItem("tema", yeni); } catch (e) {}
    temaRengi();
  });
  temaRengi();

  // --- Telefon menüsü ---
  var menuDugme = document.getElementById("menu-dugme");
  var mobilMenu = document.getElementById("mobil-menu");
  function menuAyarla(acik) {
    mobilMenu.hidden = !acik;
    menuDugme.setAttribute("aria-expanded", String(acik));
    menuDugme.setAttribute("aria-label", acik ? "Menüyü kapat" : "Menüyü aç");
  }
  menuDugme.addEventListener("click", function () { menuAyarla(mobilMenu.hidden); });
  mobilMenu.addEventListener("click", function (e) { if (e.target.closest("a")) menuAyarla(false); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !mobilMenu.hidden) { menuAyarla(false); menuDugme.focus(); } });

  // --- E-postayı kopyala ---
  var kopyalaYazi = document.getElementById("kopyala-yazi");
  function eskiYolKopyala() {
    var onceki = document.activeElement;
    var t = document.createElement("textarea");
    t.value = EPOSTA; t.setAttribute("readonly", ""); t.style.position = "fixed"; t.style.opacity = "0";
    document.body.appendChild(t); t.select();
    var oldu = false;
    try { oldu = document.execCommand("copy"); } catch (e) {}
    document.body.removeChild(t);
    if (onceki && onceki.focus) onceki.focus();
    return oldu;
  }
  function sonuc(oldu) {
    kopyalaYazi.textContent = oldu ? "Kopyalandı" : "Kopyalanamadı";
    bildir(oldu ? "E-posta adresi kopyalandı" : "Kopyalanamadı, adresi elle seçebilirsiniz");
    setTimeout(function () { kopyalaYazi.textContent = "Kopyala"; }, 2000);
  }
  document.getElementById("kopyala").addEventListener("click", function () {
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(EPOSTA).then(function () { sonuc(true); }, function () { sonuc(eskiYolKopyala()); });
    } else {
      sonuc(eskiYolKopyala());
    }
  });

  // --- İletişim formu: e-posta programında açar ---
  var form = document.getElementById("form");
  var uyari = document.getElementById("form-uyari");
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var alanlar = [
      [document.getElementById("f-ad"), "adınızı"],
      [document.getElementById("f-eposta"), "geçerli bir e-posta adresi"],
      [document.getElementById("f-mesaj"), "mesajınızı"]
    ];
    var eksik = [];
    alanlar.forEach(function (a) {
      var gecerli = a[0].value.trim() !== "" && a[0].checkValidity();
      a[0].setAttribute("aria-invalid", String(!gecerli));
      if (!gecerli) eksik.push(a);
    });
    if (eksik.length) {
      uyari.textContent = "Lütfen " + eksik.map(function (a) { return a[1]; }).join(", ") + " yazın.";
      uyari.hidden = false;
      eksik[0][0].focus();
      return;
    }
    uyari.hidden = true;
    var ad = alanlar[0][0].value.trim();
    var konu = document.getElementById("f-konu").value + " — " + ad;
    var govde = "Merhaba Esma Nur,\n\n" + alanlar[2][0].value.trim() +
      "\n\n" + ad + "\n" + alanlar[1][0].value.trim();
    window.location.href = "mailto:" + EPOSTA + "?subject=" + encodeURIComponent(konu) + "&body=" + encodeURIComponent(govde.replace(/\n/g, "\r\n"));
    bildir("E-posta programınız açılıyor. Açılmazsa adresi kopyalayıp yazabilirsiniz.");
  });
  form.addEventListener("input", function (e) {
    if (e.target.getAttribute("aria-invalid") === "true" && e.target.value.trim() !== "" && e.target.checkValidity()) {
      e.target.setAttribute("aria-invalid", "false");
    }
  });
})();
