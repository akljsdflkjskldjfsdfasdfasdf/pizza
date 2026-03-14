"use client";
import React, { useEffect, useRef, useState, useLayoutEffect } from "react";
import { gsap } from "gsap";
import { ScrollToPlugin } from "gsap/ScrollToPlugin";
import { SplitText } from "gsap/SplitText";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import pb from "../lib/pocketbase";
import fallbackMenuData from "../lib/fallbackMenu";
import CartModal from "../components/CartModal";
import AdminModal from "../components/AdminModal";

gsap.registerPlugin(ScrollToPlugin, SplitText, ScrollTrigger);

type Category = "classic" | "vegan" | "drinks";

interface MenuItem {
  id: string;
  name: string;
  desc: string;
  img: string;
  price: number;
  category?: Category;
  qty?: number;
}
type MenuData = {
  classic: MenuItem[];
  vegan: MenuItem[];
  drinks: MenuItem[];
};
const RestoranPizza = () => {
  const containerRef = useRef(null);

  const [isAdminOpen, setIsAdminOpen] = useState(false);

  const [showCart, setShowCart] = useState(false);

  const [menuData, setMenuData] = useState<MenuData>(
    fallbackMenuData as MenuData,
  );
  const [activeCategory, setActiveCategory] = useState<Category | null>(null);
  const [cart, setCart] = useState<MenuItem[]>([]);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    const loadMenu = async () => {
      try {
        const records = await pb
          .collection("menu_items")
          .getFullList({ filter: "available = true" });
        if (records.length > 0) {
          const grouped: MenuData = { classic: [], vegan: [], drinks: [] };
          records.forEach((item) => {
            if (grouped[item.category as Category]) {
              grouped[item.category as Category].push({
                id: item.id,
                name: item.name,
                desc: item.desc,
                img: item.img,
                price: item.price,
                category: item.category,
              });
            }
          });
          setMenuData(grouped);
        }
      } catch (err) {
        console.warn("PocketBase nije dostupan, koristim lokalni meni:");
      }
    };
    loadMenu();
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.shiftKey && (e.key === "z" || e.key === "Z")) {
        setIsAdminOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const addToCart = (item: MenuItem) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.id === item.id);
      if (existing)
        return prev.map((i) =>
          i.id === item.id ? { ...i, qty: (i.qty || 0) + 1 } : i,
        );
      return [...prev, { ...item, qty: 1 }];
    });

    setTimeout(() => setToast(null), 1400);
    setToast(`${item.name} je dodato u korpu! 🍕`);
  };

  const cartTotalQty = cart.reduce((a, b) => a + (b.qty || 0), 0);

  const menuContainerRef = useRef(null);
  useLayoutEffect(() => {
    let ctx = gsap.context(() => {
      if (activeCategory) {
        gsap.fromTo(
          ".menu-item-card",
          { y: 50, opacity: 0, scale: 0.5 },
          {
            y: 0,
            opacity: 1,
            scale: 1,
            duration: 0.5,
            stagger: 0.1,
            ease: "back.out(1.2)",
          },
        );
        gsap.fromTo(
          ".back-btn",
          { x: -20, opacity: 0 },
          { x: 0, opacity: 1, duration: 0.5, delay: 0.2 },
        );
      } else {
        gsap.fromTo(
          ".category-card",
          { y: 20, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.6,
            stagger: 0.15,
            ease: "power2.out",
          },
        );
        gsap.to(".pizza-outer", {
          rotation: 360,
          duration: 25,
          repeat: -1,
          ease: "linear",
        });
      }
    }, menuContainerRef);
    return () => ctx.revert();
  }, [activeCategory]);

  useEffect(() => {
    window.history.scrollRestoration = "manual";
    window.scrollTo(0, 0);
    let ctx = gsap.context(() => {
      ["#section", "#section1", "#section2", "#section3"].forEach(
        (sectionId) => {
          gsap.fromTo(
            sectionId,
            { x: 1800, opacity: 1 },
            {
              x: 0,
              opacity: 1,
              duration: 1.2,
              ease: "power2",
              scrollTrigger: {
                trigger: sectionId,
                start: "top 85%",
                toggleActions: "play none play reverse",
              },
            },
          );
        },
      );
      const pizzaTl = gsap.timeline();
      pizzaTl
        .fromTo(
          ".pizza-img",
          { scale: 0.3, opacity: 0, rotation: -15 },
          {
            scale: 1,
            opacity: 1,
            rotation: 0,
            duration: 2.8,
            ease: "elastic.out(1, 0.75)",
            delay: 0.4,
          },
        )
        .to(".pizza-img", {
          y: 20,
          duration: 2,
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut",
        });
      gsap.from(".naslov", {
        duration: 1.5,
        y: 50,
        opacity: 0,
        ease: "power4.out",
        delay: 0.5,
      });
      gsap.from(".krugovi ", {
        duration: 1.5,
        y: 50,
        opacity: 0,
        ease: "power4.out",
        delay: 0.5,
      });
      gsap.from(".celapizza", {
        rotation: 360,
        duration: 25,
        repeat: -1,
        ease: "linear",
      });
      const split = new SplitText(".hero-title", { type: "chars, words" });
      gsap.from(split.chars, {
        smartWrap: true,
        autoSplit: true,
        duration: 1,
        y: 25,
        autoAlpha: 0,
        stagger: 0.04,
        repeat: -1,
        repeatDelay: 1.5,
        ease: "elastic.inOut",
      });
      gsap.to(".strelica-unutar-kruga", {
        y: 10,
        duration: 0.8,
        repeat: -1,
        yoyo: true,
        ease: "power1.inOut",
        stagger: 0.2,
      });
      gsap.to(".pizza-outer", {
        rotation: 360,
        duration: 25,
        repeat: -1,
        ease: "linear",
      });
    }, containerRef);
    return () => ctx.revert();
  }, []);

  const handleScroll = (id: string) => {
    const element = document.querySelector(id);
    if (element)
      gsap.to(window, {
        duration: 2,
        scrollTo: { y: element, offsetY: 100 },
        ease: "power3.inOut",
      });
  };

  const bgStyle = {
    backgroundImage: `url(/images/background.jpeg)`,
    backgroundPosition: "center",
    minHeight: "100vh",
    backgroundAttachment: "fixed",
  };

  const handleCategoryClick = (category: Category) => {
    setActiveCategory(category);
    setTimeout(
      () =>
        gsap.to(window, {
          duration: 1.2,
          scrollTo: { y: "#section1", offsetY: 80 },
          ease: "power3.inOut",
        }),

      50,
    );
  };
  const handleBackToMenu = () => {
    setActiveCategory(null);
    setTimeout(
      () =>
        gsap.to(window, {
          duration: 1.2,
          scrollTo: { y: "#section1", offsetY: 80 },
          ease: "power3.inOut",
        }),
      50,
    );
  };

  return (
    <div ref={containerRef}>
      <AdminModal isOpen={isAdminOpen} onClose={() => setIsAdminOpen(false)} />
      {showCart && (
        <CartModal
          cart={cart}
          setCart={setCart}
          onClose={() => setShowCart(false)}
        />
      )}
      {toast && (
        <div className="fixed top-0 left-1/2 -translate-x-1/2 z-[300] bg-white text-black px-8 py-4 rounded-3xl shadow-2xl flex items-center gap-4 border-4 border-red-600 animate-[slideIn_0.4s_ease-out_forwards]">
          <div className="text-4xl">🛒</div>
          <div>
            <p className="font-black text-xl ">{toast}</p>
            <p className="text-xs text-gray-600">Pogledaj korpu gore desno</p>
          </div>
        </div>
      )}

      <header className="fixed top-0 left-0 w-full z-50 text-2xl md:text-4xl font-mono text-white h-25 backdrop-blur-md bg-black/50 shadow-2xl shadow-amber-50/20 flex items-center justify-around px-7 md:px-18 lg:px-24">
        <div className="flex-1">
          <div className="w-20 hover:text-red-500">
            <a
              href="#section1"
              className="hover:shadow-2xs hover:shadow-amber-50"
              onClick={(e) => {
                e.preventDefault();
                handleScroll("#section1");
              }}
            >
              Meni
            </a>
          </div>
        </div>
        <div className="flex-initial">
          <a
            href="#section"
            className="text-white hover:text-gray-400"
            onClick={(e) => {
              e.preventDefault();
              handleScroll("#section");
            }}
          >
            <img
              className="size-20 hidden md:inline-block md:mr-15 lg:mr-0"
              src="/images/gojkoIkona.png"
            />
          </a>
        </div>
        <nav className="flex-3 md:flex-1 md:text-4xl flex justify-end gap-6 text-center items-center">
          <div className="hover:shadow-2xs hover:shadow-amber-50 hover:text-red-500">
            <a
              href="#section2"
              className="text-white hidden lg:block hover:text-red-500 sm:text-[25px]! md:text-4xl!"
              onClick={(e) => {
                e.preventDefault();
                handleScroll("#section2");
              }}
            >
              O nama
            </a>
          </div>
          <div className="hover:text-red-500 hover:shadow-2xs hover:shadow-amber-50">
            <a
              href="#section3"
              className="text-white hover:text-red-500"
              onClick={(e) => {
                e.preventDefault();
                handleScroll("#section3");
              }}
            >
              Kontakt
            </a>
          </div>
          <button
            onClick={() => setShowCart(true)}
            className="relative hover:text-red-500 transition-colors"
            title="Vaša korpa"
          >
            <svg
              className="w-9 h-9 md:w-10 md:h-10"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z"
              />
            </svg>
            {cartTotalQty > 0 && (
              <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs font-black rounded-full w-5 h-5 flex items-center justify-center animate-pulse">
                {cartTotalQty}
              </span>
            )}
          </button>
        </nav>
      </header>

      <main style={bgStyle}>
        <section id="section" className="!pt-30 h-[100vh]">
          <div>
            <img
              className="pizza-img mx-auto w-[60%] md:w-[50%] lg:w-[23%] w-2xs inset-0 object-cover object-center"
              src="/images/pizza.png"
              alt="Pizza na drva"
            />
            <h1 className="naslov p-5 tracking-wider !font-black block text-center w-[90vw] notable-regular rounded-b-4xl !mx-auto bg-red-800 hero-title text-yellow-300 uppercase text-center !text-shadow-black !text-shadow-md !text-4xl md:!text-7xl">
              Welcome to Pizzeria Gojko
            </h1>
            <div className="flex justify-center gap-10 sm:mt-10">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="krugovi w-20 h-20 rounded-full border-4 bg-red-800 border-amber-300 flex items-center justify-center"
                >
                  <svg
                    className="strelica-unutar-kruga w-10 h-10 text-amber-300"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="3"
                      d="M19 14l-7 7m0 0l-7-7m7 7V3"
                    />
                  </svg>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section
          id="section1"
          ref={menuContainerRef}
          className="!min-h-[80vh] mt-20 sm:mt-10 md:mt-5 lg:mt-0 opacity-0 p-4 flex flex-col gap-4 max-w-7xl mx-auto !overflow-hidden!"
        >
          {!activeCategory && (
            <>
              <div className="flex-1 flex flex-col md:flex-row gap-4">
                <div
                  onClick={() => handleCategoryClick("classic")}
                  className="text-shadow-lg text-shadow-black category-card min-h-[250px] group relative flex-5 bg-red-700/40 rounded-3xl overflow-hidden flex items-center justify-center cursor-pointer transition-transform hover:scale-[1.02] duration-300 border border-red-500/30"
                >
                  <div className="absolute inset-0 bg-gradient-to-br from-red-600 to-black opacity-40" />
                  <div className="absolute inset-0 flex items-center justify-center opacity-50 group-hover:opacity-70 transition-opacity">
                    <img
                      src="https://png.pngtree.com/png-clipart/20230412/original/pngtree-modern-kitchen-food-boxed-cheese-lunch-pizza-png-image_9048155.png"
                      className="pizza-outer w-[60%] absolute"
                      alt=""
                    />
                  </div>
                  <div className="relative z-10 text-center">
                    <h2 className="!text-2xl md:text-7xl font-black text-white uppercase italic drop-shadow-2xl">
                      Classic
                    </h2>
                    <p className="text-yellow-400 text-3xl font-bold mt-2 tracking-widest uppercase">
                      Standardni izbor
                    </p>
                  </div>
                </div>
                <div
                  onClick={() => handleCategoryClick("vegan")}
                  className="text-shadow-lg text-shadow-black category-card group min-h-[250px] relative flex-5 bg-green-800/80 rounded-3xl overflow-hidden flex items-center justify-center cursor-pointer transition-transform hover:scale-[1.02] duration-0 border border-green-500/30"
                >
                  <div className="absolute inset-0 bg-gradient-to-br from-green-700 to-black opacity-40" />
                  <div className="absolute inset-0 flex items-center justify-center opacity-50 group-hover:opacity-70 transition-opacity">
                    <img
                      src="https://png.pngtree.com/png-clipart/20230412/original/pngtree-modern-kitchen-food-boxed-cheese-lunch-pizza-png-image_9048155.png"
                      className="pizza-outer w-[60%] absolute"
                      alt=""
                    />
                  </div>
                  <div className="relative z-10 text-center">
                    <h2 className="!text-2xl md:text-7xl font-black text-white uppercase italic drop-shadow-2xl">
                      Vegan
                    </h2>
                    <p className="text-green-300 font-bold text-3xl mt-2 tracking-widest uppercase">
                      Posno
                    </p>
                  </div>
                </div>
              </div>
              <div
                onClick={() => handleCategoryClick("drinks")}
                id="drinks"
                className="category-card z-50! overflow-hidden group relative mx-auto w-[100%]! md:w-[70%] min-h-[250px] bg-black/30 backdrop-blur-sm rounded-3xl border border-white/10 flex flex-col md:flex-row items-center justify-center md:justify-between p-8 md:px-20 cursor-pointer transition-all hover:scale-[1.02]"
              >
                <div className="z-10 text-left">
                  <h3 className="text-4xl md:text-6xl font-black text-white uppercase italic tracking-tighter">
                    Žedan?
                  </h3>
                  <p className="text-gray-400 text-2xl uppercase tracking-widest">
                    Izbor hladnih pića →
                  </p>
                </div>
                <div className="relative md:absolute md:right-0 h-40 md:h-full w-full md:w-1/2 flex items-center justify-center md:justify-end mt-4 md:mt-0">
                  <div className="absolute w-40 h-40 bg-red-600 rounded-full blur-[80px] opacity-20 group-hover:opacity-40 transition-opacity" />
                  <img
                    src="https://www.shutterstock.com/shutterstock/videos/1065268699/thumb/1.jpg?ip=x480"
                    className="!h-8/9 object-contain transition-transform duration-500 group-hover:scale-110"
                    alt="Coca Cola"
                  />
                </div>
              </div>
            </>
          )}

          {activeCategory && (
            <div className="relative w-full min-h-[500px] flex flex-col ">
              <div className="flex justify-between items-center mb-6 px-4 bg-mist-500/60 rounded-4xl">
                <h2 className="rounded-3xl p-5 !text-4xl !text-shadow-lg !text-red-500 drop-shadow-2xl drop-shadow-black rounded-4xl md:text-6xl font-black text-white uppercase italic drop-shadow-lg">
                  {activeCategory} <span className="text-yellow-300">Menu</span>
                </h2>
                <button
                  onClick={handleBackToMenu}
                  className="back-btn group flex items-center justify-center w-12 h-12 md:w-16 md:h-16 rounded-full !bg-red-500/80 hover:bg-white/20 backdrop-blur-md border border-white/20 transition-all hover:scale-110"
                >
                  <svg
                    className="w-6 h-6 md:w-8 md:h-8 text-white group-hover:text-black"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="3"
                      d="M6 18L18 6M6 6l12 12"
                    />
                  </svg>
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 px-2">
                {menuData[activeCategory as Category].map((item: MenuItem) => (
                  <div
                    key={item.id}
                    className="menu-item-card group bg-black/40 backdrop-blur-xl border border-white/10 rounded-3xl p-6 flex flex-col items-center gap-4 hover:border-red-500/50 transition-colors group h-full"
                  >
                    <div className="relative w-full h-48 flex items-center justify-center shrink-0">
                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent rounded-2xl z-0" />
                      <img
                        src={item.img}
                        alt={item.name}
                        className="relative z-10 max-h-full max-w-full object-contain drop-shadow-2xl transform group-hover:scale-110 group-hover:scale-105 transition-all duration-500"
                      />
                    </div>
                    <div className="text-center z-10 flex flex-col flex-1">
                      <h3 className="text-2xl font-bold text-white uppercase italic mb-2 line-clamp-1">
                        {item.name}
                      </h3>
                      <p className="text-white text-sm font-mono leading-relaxed line-clamp-3">
                        {item.desc}
                      </p>
                      {/* CENA */}
                      <p className="mt-3 text-white text-2xl font-black tracking-wide">
                        {item.price ? `${item.price} RSD` : ""}
                      </p>
                    </div>
                    <button
                      onClick={() => addToCart(item)}
                      className="mt-4 px-6 py-2 bg-red-600 cursor-pointer !text-3xl text-white font-bold uppercase tracking-wider rounded-full transition-all group-hover:shadow-lg group-hover:shadow-green-600 transform !active:scale-95 shrink-0"
                    >
                      Dodaj 🛒
                    </button>
                  </div>
                ))}
              </div>
              <div className="mt-4 text-center ">
                <button
                  onClick={handleBackToMenu}
                  className="text-black cursor-pointer shadow-lg drop-shadow-xl drop-shadow-yellow-500 drop-shadow-black rounded-4xl !p-3 text-center hover:text-white hover:bg-black underline uppercase tracking-widest !text-lg font-black bg-white "
                >
                  ← Back to Categories
                </button>
              </div>
            </div>
          )}
        </section>

        <section
          id="section2"
          className="opacity-0 mt-20 sm:mt-0 md:mt-25 w-[80vw] h-[130vh] md:h-[120vh] lg:h-[100vh] mx-auto "
        >
          <div className="flex flex-col lg:flex-row justify-between items-center h-full flex-1 text-center">
            <div className="rounded-3xl bg-black/30 backdrop-blur-sm flex-1 h-[75%] md:h-[65%] w-full flex flex-col justify-center p-10 md:p-16 border-b-4 md:border-b-0 md:border-r-4 border-amber-50/20">
              <h2 className="bricolage-font text-yellow-300 text-4xl md:text-6xl uppercase italic font-black mb-6 leading-tight">
                Naša Priča <br />
                <span className="text-white text-2xl md:text-3xl not-italic font-light">
                  Od 1990. godine
                </span>
              </h2>
              <p className="font-semibold text-gray-200 md:!text-2xl md:text-xl leading-relaxed mb-8">
                U{" "}
                <span className="text-red-500 text-2xl md:text-3xl italic font-serif">
                  Pizzeriji Gojko
                </span>
                , pica nije samo hrana – to je tradicija koja se peče na pravoj
                bukovoj vatri. Svako testo mesimo ručno, ostavljajući ga da
                sazri 48 sati za savršenu hrskavost.
              </p>
              <div className="flex flex-col lg:flex-row gap-4 font-mono">
                <div className="flex items-center gap-3">
                  <span className="text-red-500 text-2xl">🔥</span>
                  <p className="text-white font-bold uppercase tracking-tighter">
                    Peć na drva (Bukova drva)
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-red-500 text-2xl">🍅</span>
                  <p className="text-white font-bold uppercase tracking-tighter">
                    Originalni Italijanski sastojci
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-red-500 text-2xl">👨‍🍳</span>
                  <p className="text-white font-bold uppercase tracking-tighter">
                    Recept čuvan generacijama
                  </p>
                </div>
              </div>
            </div>
            <div className="flex-1 flex justify-center items-center h-full">
              <img
                src="/images/celaPizza.png"
                alt="big pizza"
                className="mx-auto celapizza object-contain"
              />
            </div>
          </div>
        </section>

        <section
          id="section3"
          className="h-[100vh] relative grid place-items-center"
        >
          <div className="w-[80vw] mx-auto bg-black/30 backdrop-blur-sm rounded-3xl overflow-hidden border border-white/10">
            <div className="flex flex-col md:flex-row">
              <div className="p-10 md:w-1/3 flex flex-col justify-center">
                <h2 className="text-4xl font-black text-yellow-300 uppercase italic mb-4">
                  Gde smo?
                </h2>
                <p className="text-white text-lg mb-2">
                  📍 Adresa Restorana 123
                </p>
                <p className="text-white text-lg mb-2">📞 +381 11 123 456</p>
                <p className="text-gray-400 mt-4 italic">
                  Svratite na najbolju picu u gradu!
                </p>
              </div>
              <div className="md:w-2/3 h-[400px] w-full">
                <iframe
                  title="Google Map"
                  src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d2830.1!2d20.4!3d44.8!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2zNDTCsDQ4JzAwLjAiTiAyMMKwMjQnMDAuMCJF!5e0!3m2!1ssr!2srs!4v1700000000000!5m2!1ssr!2srs"
                  width="100%"
                  height="100%"
                  style={{ border: 0 }}
                  allowFullScreen
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                ></iframe>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="bg-zinc-950 border-t border-red-900/50 py-12 text-white">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex flex-col md:flex-row justify-between items-center gap-8 text-center md:text-left">
            <div className="flex items-center justify-center md:justify-start gap-4">
              <img
                src="/images/gojkoIkona.png"
                alt="Gojko Logo"
                className="h-14 w-14"
              />
              <div>
                <p className="text-3xl font-black tracking-[3px] text-red-500">
                  GOJKO
                </p>
                <p className="text-xs uppercase tracking-widest text-gray-400">
                  Pizzeria since 1990
                </p>
              </div>
            </div>
            <div className="flex gap-8 text-sm font-medium">
              <a
                href="#section1"
                className="hover:text-red-500 transition-colors"
              >
                Meni
              </a>
              <a
                href="#section2"
                className="hover:text-red-500 transition-colors"
              >
                O nama
              </a>
              <a
                href="#section3"
                className="hover:text-red-500 transition-colors"
              >
                Kontakt
              </a>
            </div>
            <div className="text-xs text-gray-400">
              © {new Date().getFullYear()} Pizzeria Gojko • Beograd
              <br />
              Sva prava zadržana • Napravljeno sa ❤️ i puno sira
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default RestoranPizza;
