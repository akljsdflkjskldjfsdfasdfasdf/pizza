"use client";
import React, { useState, useEffect } from "react";
import pb from "../lib/pocketbase";

const AdminModal = ({ isOpen, onClose }) => {
  const [isLoggedIn, setIsLoggedIn] = useState(pb.authStore.isValid);
  const [email, setEmail] = useState("");
  const [pass, setPass] = useState("");
  const [loginError, setLoginError] = useState("");
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [orders, setOrders] = useState([]);
  const [loadingData, setLoadingData] = useState(false);

  useEffect(() => {
    if (!isLoggedIn || !isOpen) return;

    const loadData = async () => {
      setLoadingData(true);
      try {
        const o = await pb
          .collection("orders")
          .getFullList({ sort: "-created" });
        setOrders(o);
      } catch (err) {
        console.error("Greška pri učitavanju podataka:", err);
      } finally {
        setLoadingData(false);
      }
    };
    loadData();
  }, [isLoggedIn, isOpen]);

  useEffect(() => {
    if (!isLoggedIn || !isOpen) return;

    const orderHandler = (e) => {
      if (e.action === "create") setOrders((prev) => [e.record, ...prev]);
      else if (e.action === "update")
        setOrders((prev) =>
          prev.map((o) => (o.id === e.record.id ? e.record : o)),
        );
      else if (e.action === "delete")
        setOrders((prev) => prev.filter((o) => o.id !== e.record.id));
    };

    pb.collection("orders").subscribe("*", orderHandler);

    return () => {
      pb.collection("orders").unsubscribe();
    };
  }, [isLoggedIn, isOpen]);

  const handleLogin = async () => {
    if (!email || !pass) {
      setLoginError("Unesite email i lozinku!");
      return;
    }
    setIsLoggingIn(true);
    setLoginError("");
    try {
      await pb.collection("users").authWithPassword(email, pass);
      setIsLoggedIn(true);
    } catch (err) {
      setLoginError("Pogrešan email ili lozinka!");
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleLogout = () => {
    pb.authStore.clear();
    setIsLoggedIn(false);
    setOrders([]);
  };

  const updateOrderStatus = async (id, newStatus) => {
    try {
      await pb.collection("orders").update(id, { status: newStatus });
      setOrders((prev) =>
        prev.map((o) => (o.id === id ? { ...o, status: newStatus } : o)),
      );
    } catch (err) {
      alert("Greška pri ažuriranju statusa!");
    }
  };

  const deleteOrder = async (id) => {
    if (!confirm("Da li ste sigurni da želite da obrišete ovu narudžbinu?"))
      return;
    try {
      await pb.collection("orders").delete(id);
      setOrders((prev) => prev.filter((o) => o.id !== id));
    } catch (err) {
      alert("Greška pri brisanju narudžbine!");
    }
  };

  if (!isOpen) return null;

  if (!isLoggedIn) {
    return (
      <div className="fixed inset-0 z-[100] bg-black/90 backdrop-blur-xl flex items-center justify-center p-4">
        <div className="bg-gray-900 border border-red-500 rounded-3xl p-8 w-full max-w-sm text-white">
          <h2 className="text-2xl font-mono font-bold text-red-500 mb-2">
            🔐 Admin Login
          </h2>
          <p className="text-gray-400 text-sm mb-6">
            Samo ovlašćeni admini mogu pristupiti ovom panelu.
          </p>
          <input
            type="email"
            placeholder="Email adresa"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleLogin()}
            className="w-full bg-black border border-gray-600 p-3 rounded-xl mb-3 text-white placeholder-gray-500"
          />
          <input
            type="password"
            placeholder="Lozinka"
            value={pass}
            onChange={(e) => setPass(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleLogin()}
            className="w-full bg-black border border-gray-600 p-3 rounded-xl mb-3 text-white placeholder-gray-500"
          />
          {loginError && (
            <p className="text-red-400 text-sm mb-3 text-center">
              {loginError}
            </p>
          )}
          <button
            onClick={handleLogin}
            disabled={isLoggingIn}
            className="w-full bg-red-600 hover:bg-red-500 disabled:bg-gray-700 text-white font-bold py-3 rounded-xl mb-3 transition-all"
          >
            {isLoggingIn ? "Prijava u toku..." : "Uloguj se"}
          </button>
          <button
            onClick={onClose}
            className="w-full text-gray-500 hover:text-white text-sm py-2"
          >
            Zatvori
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-[100] bg-black/90 backdrop-blur-xl flex items-center justify-center p-4">
      <div className="bg-gray-900 border border-red-500 w-full max-w-5xl max-h-[90vh] overflow-y-auto rounded-3xl p-6 text-white">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h2 className="text-2xl font-mono text-red-500 font-bold">
              🍕 Admin Panel
            </h2>
            <p className="text-gray-400 text-xs mt-1">
              Ulogovan kao: {pb.authStore.model?.email}
            </p>
          </div>
          <div className="flex gap-3 items-center">
            <button
              onClick={handleLogout}
              className="text-sm text-gray-400 hover:text-red-400 border border-gray-700 px-3 py-1 rounded-lg"
            >
              Odjavi se
            </button>
            <button onClick={onClose} className="text-2xl hover:text-red-500">
              ✕
            </button>
          </div>
        </div>

        <div className="mb-4">
          <span className="px-5 py-2 rounded-xl font-bold uppercase tracking-wider text-sm bg-red-600 text-white">
            📦 Narudžbine ({orders.length})
          </span>
        </div>

        {loadingData && (
          <div className="text-center py-10 text-gray-400">
            <div className="text-3xl mb-2">⏳</div>Učitavam podatke...
          </div>
        )}

        {!loadingData && (
          <div className="space-y-4">
            {orders.length === 0 ? (
              <p className="text-gray-500 text-center py-10">
                Nema narudžbina.
              </p>
            ) : (
              orders.map((order) => {
                let items = [];
                try {
                  items = order.items;
                } catch {}

                // Računaj ukupno ako nije sačuvano
                const totalPrice =
                  order.total_price ||
                  items.reduce(
                    (sum, item) => sum + (item.price || 0) * (item.qty || 1),
                    0,
                  );

                return (
                  <div
                    key={order.id}
                    className="bg-gray-800 rounded-2xl p-4 border border-gray-700"
                  >
                    <div className="flex flex-wrap justify-between items-start gap-2 mb-3">
                      <div>
                        <p className="font-bold text-lg">
                          <span className="text-red-600">Ime:</span>{" "}
                          {order.customer_name}
                        </p>
                        <p className="text-gray-400 text-sm">
                          📞 {order.phone}
                        </p>
                        <p className="text-gray-500 text-xs mt-1">
                          {new Date(order.created).toLocaleString("sr-RS")}
                        </p>
                      </div>
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-black uppercase ${order.status === "new" ? "bg-red-700 text-red-100" : order.status === "preparing" ? "bg-yellow-600 text-yellow-100" : "bg-green-700 text-green-100"}`}
                      >
                        {order.status === "new"
                          ? "Nova"
                          : order.status === "preparing"
                            ? "Priprema se"
                            : "Završena"}
                      </span>
                    </div>
                    <div className="mb-3">
                      {order.order_type === "delivery" ? (
                        <p className="text-blue-300 font-bold text-md">
                          🛵 Dostava: {order.street}
                          {order.floor_note
                            ? ` — ${order.floor_note}`
                            : ""}
                        </p>
                      ) : (
                        <p className="text-green-300 font-bold text-md">
                          🏃 Pickup
                          {order.table_number
                            ? ` — Sto ${order.table_number}`
                            : ""}
                        </p>
                      )}
                    </div>
                    <div className="bg-gray-900 rounded-xl p-3 mb-3">
                      <p className="text-gray-400 text-xs uppercase tracking-wider mb-2">
                        Naručeno:
                      </p>
                      {items.map((item, idx) => (
                        <div key={idx} className="flex justify-between items-center">
                          <p className="text-white text-sm">
                            • {item.name}{" "}
                            <span className="text-yellow-400">x{item.qty}</span>
                          </p>
                          {item.price ? (
                            <p className="text-yellow-300 text-xs font-mono">
                              {item.price * item.qty} RSD
                            </p>
                          ) : null}
                        </div>
                      ))}
                      {/* UKUPNO U ADMINU */}
                      <div className="border-t border-gray-700 mt-3 pt-3 flex justify-between items-center">
                        <span className="text-gray-400 text-sm uppercase tracking-wider font-bold">Ukupno:</span>
                        <span className="text-yellow-300 text-xl font-black">{totalPrice} RSD</span>
                      </div>
                    </div>
                    <div className="flex gap-2 flex-wrap items-center">
                      <button
                        onClick={() => updateOrderStatus(order.id, "new")}
                        disabled={order.status === "new"}
                        className="px-3 py-1 rounded-lg text-xs font-bold bg-red-900 hover:bg-red-700 disabled:opacity-40 transition-all"
                      >
                        Nova
                      </button>
                      <button
                        onClick={() => updateOrderStatus(order.id, "preparing")}
                        disabled={order.status === "preparing"}
                        className="px-3 py-1 rounded-lg text-xs font-bold bg-yellow-700 hover:bg-yellow-600 disabled:opacity-40 transition-all"
                      >
                        Priprema se
                      </button>
                      <button
                        onClick={() => updateOrderStatus(order.id, "done")}
                        disabled={order.status === "done"}
                        className="px-3 py-1 rounded-lg text-xs font-bold bg-green-800 hover:bg-green-600 disabled:opacity-40 transition-all"
                      >
                        Završena ✓
                      </button>
                      <button
                        onClick={() => deleteOrder(order.id)}
                        className="ml-auto px-3 py-1 rounded-lg text-xs font-bold bg-gray-700 hover:bg-red-800 text-gray-300 hover:text-white transition-all"
                      >
                        🗑️ Obriši
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminModal;