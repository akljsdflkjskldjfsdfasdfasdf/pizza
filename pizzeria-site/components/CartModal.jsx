"use client";
import React, { useState } from "react";
import pb from "../lib/pocketbase";

const CartModal = ({ cart, setCart, onClose }) => {
  const [step, setStep] = useState("cart"); // cart | form | success
  const [orderType, setOrderType] = useState("pickup");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [street, setStreet] = useState("");
  const [floorNote, setFloorNote] = useState("");
  const [tableNumber, setTableNumber] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  const updateQty = (id, delta) => {
    setCart((prev) =>
      prev
        .map((i) => (i.id === id ? { ...i, qty: i.qty + delta } : i))
        .filter((i) => i.qty > 0),
    );
  };

  const removeItem = (id) => setCart((prev) => prev.filter((i) => i.id !== id));

  // Ukupna cena
  const totalPrice = cart.reduce(
    (sum, item) => sum + (item.price || 0) * item.qty,
    0,
  );

  const handleSubmit = async () => {
    if (!name.trim() || !phone.trim()) {
      setError("Molimo unesite ime i broj telefona!");
      return;
    }
    if (orderType === "delivery" && !street.trim()) {
      setError("Molimo unesite adresu dostave!");
      return;
    }
    setError("");
    setIsSubmitting(true);

    const orderData = {
      customer_name: name.trim(),
      phone: phone.trim(),
      order_type: orderType,
      items: cart.map((i) => ({
        id: i.id,
        name: i.name,
        qty: i.qty,
        price: i.price || 0,
      })),
      street: orderType === "delivery" ? street.trim() : "",
      floor_note: orderType === "delivery" ? floorNote.trim() : "",
      table_number: orderType === "pickup" ? tableNumber.trim() : "",
      status: "new",
      total_price: totalPrice,
    };

    try {
      await pb.collection("orders").create(orderData);
      setStep("success");
      setCart([]);
    } catch (err) {
      console.error("Greška pri slanju narudžbine:", err);
      setError("Greška pri slanju narudžbine. Pokušajte ponovo.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[200] bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-gray-900 border border-red-500/50 rounded-3xl w-full max-w-lg max-h-[90vh] overflow-y-auto text-white p-6">
        {/* STEP: CART */}
        {step === "cart" && (
          <>
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-black text-red-500 uppercase">
                🛒 Vaša Korpa
              </h2>
              <button onClick={onClose} className="text-2xl hover:text-red-500">
                ✕
              </button>
            </div>
            {cart.length === 0 ? (
              <p className="text-gray-400 text-center py-10">
                Korpa je prazna.
              </p>
            ) : (
              <>
                <div className="space-y-3 mb-6">
                  {cart.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center gap-3 bg-gray-800 rounded-2xl p-3"
                    >
                      <img
                        src={item.img}
                        alt={item.name}
                        className="w-14 h-14 object-contain rounded-xl bg-black/30"
                      />
                      <div className="flex-1">
                        <p className="font-bold text-sm uppercase">
                          {item.name}
                        </p>
                        {item.price ? (
                          <p className="text-yellow-300 text-xs font-mono">
                            {item.price} RSD / kom
                          </p>
                        ) : null}
                        <p className="text-yellow-400 text-xs font-black">
                          {item.price ? `= ${item.price * item.qty} RSD` : ""}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => updateQty(item.id, -1)}
                          className="w-7 h-7 rounded-full bg-gray-700 hover:bg-red-600 font-black text-sm transition-colors"
                        ></button>
                        <span className="w-6 text-center font-bold">
                          {item.qty}
                        </span>
                        <button
                          onClick={() => updateQty(item.id, 1)}
                          className="w-7 h-7 rounded-full bg-gray-700 hover:bg-green-600 font-black text-sm transition-colors"
                        >
                          +
                        </button>
                      </div>
                      <button
                        onClick={() => removeItem(item.id)}
                        className="text-red-500 hover:text-red-500  font-black !text-md md:text-lg "
                      >
                        X
                      </button>
                    </div>
                  ))}
                </div>

                {/* UKUPNA CENA */}
                <div className="border-t border-white/10 pt-4 mb-6">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-300 text-lg uppercase tracking-wider font-bold">
                      Ukupno:
                    </span>
                    <span className="text-yellow-300 text-3xl font-black">
                      {totalPrice} RSD
                    </span>
                  </div>
                </div>

                <button
                  onClick={() => setStep("form")}
                  className="w-full bg-red-600 hover:bg-red-500 text-white font-black text-xl py-4 rounded-2xl uppercase tracking-wider transition-all hover:scale-[1.02]"
                >
                  Naruči →
                </button>
              </>
            )}
          </>
        )}

        {/* STEP: FORM */}
        {step === "form" && (
          <>
            <div className="flex justify-between items-center mb-6">
              <button
                onClick={() => setStep("cart")}
                className="text-white text-shadow-2xs text-shadow-amber-200 hover:text-white text-sm"
              >
                ← Nazad
              </button>
              <h2 className="text-xl font-black text-red-500 uppercase">
                Podaci o narudžbini
              </h2>
              <button onClick={onClose} className="text-xl hover:text-red-500">
                ✕
              </button>
            </div>

            {/* Order type */}
            <div className="flex  gap-3 mb-5">
              <button
                onClick={() => setOrderType("pickup")}
                className={`flex-1 py-3 rounded-2xl font-bold uppercase text-sm transition-all ${orderType === "pickup" ? "bg-red-600 text-white" : "bg-gray-800 text-gray-400 hover:bg-gray-700"}`}
              >
                🏃 Pickup
              </button>
              <button
                onClick={() => setOrderType("delivery")}
                className={`flex-1 py-3 rounded-2xl font-bold uppercase text-sm transition-all ${orderType === "delivery" ? "bg-blue-600 text-white" : "bg-gray-800 text-gray-400 hover:bg-gray-700"}`}
              >
                🛵 Dostava
              </button>
            </div>

            <input
              type="text"
              placeholder="Vaše ime *"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-black border border-gray-600 p-3 rounded-xl mb-3 text-white placeholder-gray-500"
            />
            <input
              type="tel"
              placeholder="Broj telefona *"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full bg-black border border-gray-600 p-3 rounded-xl mb-3 text-white placeholder-gray-500"
            />

            {orderType === "delivery" && (
              <>
                <input
                  type="text"
                  placeholder="Ulica i broj *"
                  value={street}
                  onChange={(e) => setStreet(e.target.value)}
                  className="w-full bg-black border border-gray-600 p-3 rounded-xl mb-3 text-white placeholder-gray-500"
                />
                <input
                  type="text"
                  placeholder="Sprat / Napomena (opciono)"
                  value={floorNote}
                  onChange={(e) => setFloorNote(e.target.value)}
                  className="w-full bg-black border border-gray-600 p-3 rounded-xl mb-3 text-white placeholder-gray-500"
                />
              </>
            )}

            {orderType === "pickup" && (
              <input
                type="text"
                placeholder="Rezervacija stola za koliko osoba (opciono)"
                value={tableNumber}
                onChange={(e) => setTableNumber(e.target.value)}
                className="w-full bg-black border border-gray-600 p-3 rounded-xl mb-3 text-white placeholder-gray-500"
              />
            )}

            {error && (
              <p className="text-red-400 text-sm mb-3 text-center">{error}</p>
            )}

            {/* Ukupno na formi */}
            <div className="flex justify-between items-center bg-gray-800 rounded-2xl px-5 py-3 mb-5">
              <span className="text-gray-300 font-bold uppercase tracking-wider">
                Ukupno:
              </span>
              <span className="text-yellow-300 text-2xl font-black">
                {totalPrice} RSD
              </span>
            </div>

            <button
              onClick={handleSubmit}
              disabled={isSubmitting}
              className="w-full bg-green-600 hover:bg-green-500 disabled:bg-gray-700 text-white font-black text-xl py-4 rounded-2xl uppercase tracking-wider transition-all"
            >
              {isSubmitting ? "Slanje..." : "✅ Potvrdi narudžbinu"}
            </button>
          </>
        )}

        {/* STEP: SUCCESS */}
        {step === "success" && (
          <div className="text-center py-10">
            <div className="text-7xl mb-4">🎉</div>
            <h2 className="text-3xl font-black text-green-400 mb-3 uppercase">
              Narudžbina primljena!
            </h2>
            <p className="text-gray-300 mb-2">Hvala {name}!</p>
            <p className="text-gray-400 text-sm mb-8">
              {orderType === "delivery"
                ? "Dostavljamo vam uskoro 🛵"
                : "Možete preuzeti za ~20 min 🏃"}
            </p>
            <button
              onClick={onClose}
              className="bg-red-600 hover:bg-red-500 text-white font-black px-10 py-3 rounded-2xl uppercase tracking-wider transition-all"
            >
              Zatvori
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default CartModal;
