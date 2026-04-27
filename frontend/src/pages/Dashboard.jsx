import React, { useState, useEffect, useRef } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import LccbLogo from "../assets/Lccb-logo.jpeg";

export default function Dashboard() {
  const navigate = useNavigate();
  const location = useLocation();

  const [user, setUser] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [checkoutItems, setCheckoutItems] = useState({});
  const [cash, setCash] = useState("");
  const [change, setChange] = useState(0);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [notifications, setNotifications] = useState([]);

  const [showReceipt, setShowReceipt] = useState(false);
  const [receiptId, setReceiptId] = useState(null);
  const [receiptItems, setReceiptItems] = useState([]);
  const [receiptTotal, setReceiptTotal] = useState(0);
  const [receiptCash, setReceiptCash] = useState(0);
  const [receiptChange, setReceiptChange] = useState(0);

  const barcodeRef = useRef("");

  const closeSidebar = () => setSidebarOpen(false);
  const isAdmin = user?.role === "admin";

  // ADD TO CHECKOUT
  const addToCheckout = (product) => {
    setCheckoutItems((prev) => {
      const existing = prev[product.id];
      return {
        ...prev,
        [product.id]: existing
          ? {
              ...existing,
              qty: existing.qty + 1,
            }
          : {
              id: product.id,
              name: product.name,
              price: Number(product.price),
              size: product.size || null,
              barcode: product.barcode,
              qty: 1,
            },
      };
    });
  };


  // REMOVE ITEM
  const removeFromCheckout = (id) => {
    setCheckoutItems((prev) => {
      const updated = { ...prev };
      delete updated[id];
      return updated;
    });
  };


  // DECREASE QTY
  const decreaseQuantity = (id) => {
    setCheckoutItems((prev) => {
      const item = prev[id];
      if (!item) return prev;


      if (item.qty <= 1) {
        const updated = { ...prev };
        delete updated[id];
        return updated;
      }


      return {
        ...prev,
        [id]: {
          ...item,
          qty: item.qty - 1,
        },
      };
    });
  };


  // FILTER PRODUCTS
  const filtered = products.filter((p) => {
    const matchSearch = p.name
      .toLowerCase()
      .includes(search.toLowerCase());


    const matchCategory = categoryFilter
      ? p.category === categoryFilter
      : true;


    return matchSearch && matchCategory;
  });
  // CALCULATED TOTAL
  const total = Object.values(checkoutItems).reduce(
    (sum, it) => sum + (Number(it.price) || 0) * (it.qty || 0),
    0
  );

  // keep change in sync when cash or total changes
  useEffect(() => {
    const cashNum = Number(cash) || 0;
    setChange(Math.max(0, cashNum - total));
  }, [cash, total]);

  // load products (and derive categories) on mount
  useEffect(() => {
    fetch("http://localhost:5000/api/products")
      .then((res) => res.json())
      .then((data) => {
        if (data?.success) {
          setProducts(data.products || []);
          const cats = Array.from(
            new Set((data.products || []).map((p) => p.category).filter(Boolean))
          );
          setCategories(cats);
        }
      })
      .catch((err) => console.error("Failed to load products", err));
  }, []);

  // handle scanning a barcode (find product and add to checkout)
  const handleBarcodeScan = (barcode) => {
    const prod = products.find((p) => String(p.barcode) === String(barcode));
    if (prod) {
      addToCheckout(prod);
    } else {
      // optionally notify user
      console.warn("Product with barcode not found:", barcode);
    }
  };

  // handle payment and create receipt
  const handlePay = () => {
    if (total <= 0) {
      alert("No items in checkout");
      return;
    }

    const cashNum = Number(cash) || 0;
    if (cashNum < total) {
      alert("Insufficient cash");
      return;
    }

    const items = Object.values(checkoutItems).map((it) => ({
      name: it.name,
      size: it.size,
      price: Number(it.price) * it.qty,
    }));

    const changeNum = cashNum - total;
    setReceiptId(Date.now());
    setReceiptItems(items);
    setReceiptTotal(total);
    setReceiptCash(cashNum);
    setReceiptChange(changeNum);
    setShowReceipt(true);

    // clear checkout and reset cash/change
    setCheckoutItems({});
    setCash("");
    setChange(0);
  };
 

const linkClass = (path) =>
  `block px-3 py-2 rounded ${
    location.pathname === path
      ? "bg-blue-500 text-white"
      : "text-white hover:bg-blue-600"
  }`;
  return (
    <div className="relative flex h-screen w-screen bg-white overflow-hidden">

      {/* BACKDROP */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/40 z-40"
          onClick={closeSidebar}
        />
      )}

      {/* SIDEBAR */}
      <div
        className={`fixed top-0 left-0 h-full w-64 bg-blue-700 p-5 z-50 transform transition-transform duration-300 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <h2 className="text-xl font-bold text-white mb-6">Menu</h2>

        <Link onClick={closeSidebar} to="/dashboard" className={linkClass("/dashboard")}>
          Home
        </Link>

        {isAdmin && (
          <Link onClick={closeSidebar} to="/stock" className={linkClass("/stock")}>
            Inventory
          </Link>
        )}

        <Link onClick={closeSidebar} to="/sales" className={linkClass("/sales")}>
          Sales
        </Link>

        <button
          onClick={() => {
            localStorage.removeItem("user");
            navigate("/");
          }}
          className="mt-6 w-full bg-white text-blue-600 py-2 rounded font-semibold"
        >
          Logout
        </button>
      </div>

      {/* MAIN */}
      <div className="flex flex-col flex-1">

        {/* HEADER */}
        <header className="flex items-center justify-between bg-blue-600 text-white px-4 py-3 shadow">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="text-2xl transition relative -top-[7px]"
            >
              ☰
            </button>

            <div className="flex items-center gap-2">
              <img src={LccbLogo} className="h-10 w-10 rounded" />
              <h1 className="text-xl font-bold">LCCB Bookstore</h1>
            </div>
          </div>
        </header>

        {/* CONTENT */}
        <div className="flex flex-1 p-4 gap-4 overflow-hidden">

          {/* PRODUCTS */}
          <div className="flex-1 bg-white shadow p-4 overflow-auto rounded">

            <div className="flex gap-2 mb-3">
              <input
                placeholder="Search..."
                className="border p-2 flex-1 rounded"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />

              <select
                className="border p-2 rounded"
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
              >
                <option value="">All</option>
                {categories.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
              {filtered.map((p) => (
                <div key={p.id} className="border p-3 rounded shadow-sm">

                  <img
                    src={`http://localhost:5000${p.image}`}
                    className="h-20 w-full object-contain mb-2"
                  />

                  <p>{p.name}</p>

                  <p className="text-sm text-gray-500">
                    Size: {p.size || "N/A"}
                  </p>

                  <p className="text-sm text-gray-500">
                    Stock: {p.stock ?? 0}
                  </p>

                  {p.stock <= 5 && (
                    <p className="text-xs text-red-500 font-bold">
                      Low Stock
                    </p>
                  )}

                  <p>₱{p.price}</p>

                  <button
                    onClick={() => handleBarcodeScan(p.barcode)}
                    className="bg-blue-600 text-white w-full mt-2 py-1 rounded"
                  >
                    Add
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* CHECKOUT */}
          <div className="w-80 bg-white shadow p-4 flex flex-col rounded">

            <h2 className="font-bold mb-3">Checkout</h2>

            <div className="flex-1 overflow-auto">
          {Object.values(checkoutItems).map((item) => (
             <div key={item.id} className="flex justify-between border-b py-1">

       <div>
      <span>{item.name}</span>

     <p className="text-xs text-gray-500">
      Qty: {item.qty}
     </p>

      <p className="text-xs text-gray-500">
    Size: {item.size || "N/A"}
         </p>
         </div>

         <span>₱{(item.price * item.qty).toFixed(2)}</span>

<div className="flex gap-2 items-center">
  <button
    onClick={() => decreaseQuantity(item.id)}
    className="text-blue-500 font-bold px-2 transition relative -top-[7px]"
  >
    -
  </button>

      <span className="text-sm font-medium">
        {item.qty}
         </span>

         <button
          onClick={() => removeFromCheckout(item.id)}
          className="text-red-500 font-bold text-lg px-2 hover:text-red-700 transition relative -top-[7px]"
          title="Remove item"> × </button>
             </div>

                </div>
              ))}
            </div>

            <div className="mt-2 font-semibold">
              Subtotal: ₱{total.toFixed(2)}
            </div>

            <input
              type="number"
              placeholder="Cash"
              className="border p-2 mt-2 rounded"
              value={cash}
              onChange={(e) => setCash(e.target.value)}
            />

            <div className="text-green-600 font-bold">
              Change: ₱{change.toFixed(2)}
            </div>

            <button
              onClick={handlePay}
              className="bg-green-600 text-white py-2 mt-3 rounded"
            >
              Pay
            </button>

            {showReceipt && (
              <div className="mt-4 border-t pt-3 text-sm">
                <p className="font-bold">Receipt #{receiptId}</p>

                {receiptItems.map((item, i) => (
                  <p key={i}>
                    {item.name} ({item.size || "N/A"}) - ₱{item.price.toFixed(2)}
                  </p>
                ))}

                <p>Subtotal: ₱{receiptTotal.toFixed(2)}</p>
                <p>Cash: ₱{receiptCash}</p>
                <p>Change: ₱{receiptChange.toFixed(2)}</p>
              </div>
            )}

          </div>
        </div>
      </div>
    </div>
  );
}