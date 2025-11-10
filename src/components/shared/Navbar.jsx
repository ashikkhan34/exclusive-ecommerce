"use client";
import Link from "next/link";
import { CiHeart, CiSearch, CiUser } from "react-icons/ci";
import { HiOutlineShoppingCart } from "react-icons/hi2";
import { usePathname, useRouter } from "next/navigation";
import { useState, useRef, useEffect } from "react";
import { useSelector } from "react-redux";
import Image from "next/image";
import axios from "axios";
import { useSession, signOut } from "next-auth/react"; // ✅ NextAuth hook

const Navbar = () => {
  const pathname = usePathname();
  const router = useRouter();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchPopupOpen, setSearchPopupOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [localUser, setLocalUser] = useState(null);

  const userMenuRef = useRef(null);
  const searchRef = useRef(null);

  // Redux states
  const cartItems = useSelector((state) => state.addToCart.items || []);
  const favoriteItems = useSelector((state) => state.addToFavorite.items || []);
  const products = useSelector((state) => state.products.items || []);

  // ✅ NextAuth session
  const { data: session } = useSession();

  // ✅ Load local user (manual login)
  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (storedUser) setLocalUser(JSON.parse(storedUser));
  }, []);

  // ✅ Close popups if clicked outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target)) {
        setUserMenuOpen(false);
      }
      if (searchRef.current && !searchRef.current.contains(e.target)) {
        setSearchPopupOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // ✅ Search filtering
  const handleSearchChange = (e) => {
    const term = e.target.value;
    setSearchTerm(term);
    if (term.trim().length >= 2) {
      setSearchPopupOpen(true);
    } else {
      setSearchPopupOpen(false);
    }
  };

  const filteredProducts =
    searchTerm.length >= 2
      ? products.filter((p) =>
          p.name.toLowerCase().includes(searchTerm.toLowerCase())
        )
      : [];

  // ✅ Manual Logout
  const handleLogout = async () => {
    try {
      await axios.post(
        "http://localhost:4000/api/auth/logout",
        {},
        { withCredentials: true }
      );
      localStorage.removeItem("user");
      setLocalUser(null);
      router.push("/login");
    } catch (err) {
      console.error("Logout failed", err);
    }
  };

  // ✅ Decide which user is logged in
  const activeUser = session?.user || localUser;

  // ✅ Links
  const links = [
    { name: "Home", href: "/" },
    { name: "Product", href: "/product" },
    { name: "About", href: "/about" },
    { name: "Contact", href: "/contact" },
  ];

  return (
    <header className="w-full border-b border-gray-200">
      {/* Top Bar */}
      <div className="bg-black text-white text-sm py-2">
        <div className="container mx-auto px-4 md:px-24 flex justify-between">
          <p>Free shipping on orders over $50</p>
          <div className="hidden md:flex gap-6">
            <Link href="/track-order">Track Order</Link>
            <Link href="/about-us">About Us</Link>
            <Link href="/contact-us">Contact Us</Link>
          </div>
        </div>
      </div>

      {/* Main Navbar */}
      <div className="bg-white relative py-3">
        <div className="container mx-auto px-4 md:px-24 flex items-center justify-between">
          {/* Logo */}
          <Link href="/" className="text-3xl font-bold text-black">
            Exclusive
          </Link>

          {/* Desktop Menu */}
          <nav className="hidden md:flex gap-8 items-center">
            {links.map((link) => (
              <Link
                key={link.name}
                href={link.href}
                className={`font-medium ${
                  pathname === link.href ? "text-red-600" : "text-black"
                } hover:text-red-600`}
              >
                {link.name}
              </Link>
            ))}
          </nav>

          {/* Desktop Icons */}
          <div className="hidden md:flex items-center gap-4" ref={userMenuRef}>
            {/* Search */}
            <div className="relative" ref={searchRef}>
              <input
                type="text"
                value={searchTerm}
                onChange={handleSearchChange}
                placeholder="Search products..."
                className="px-4 py-1 border rounded-md w-[230px] focus:outline-none"
              />
              <CiSearch className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 text-lg cursor-pointer" />

              {searchPopupOpen && filteredProducts.length > 0 && (
                <div className="absolute top-full left-0 w-full bg-white border rounded-md shadow-md z-50 max-h-60 overflow-y-auto mt-1">
                  {filteredProducts.map((p) => (
                    <Link
                      key={p.id}
                      href={`/product/${p.id}`}
                      onClick={() => setSearchPopupOpen(false)}
                      className="flex items-center gap-2 px-3 py-2 hover:bg-gray-100 cursor-pointer"
                    >
                      <Image
                        src={p.image}
                        width={40}
                        height={40}
                        alt={p.name}
                        className="object-contain"
                      />
                      <span className="text-sm">{p.name}</span>
                    </Link>
                  ))}
                </div>
              )}
            </div>

            {/* Favorites */}
            <Link href="/favorite" className="relative">
              <CiHeart className="text-2xl" />
              {favoriteItems.length > 0 && (
                <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs w-5 h-5 flex items-center justify-center rounded-full">
                  {favoriteItems.length}
                </span>
              )}
            </Link>

            {/* Cart */}
            <Link href="/add-to-cart" className="relative">
              <HiOutlineShoppingCart className="text-2xl" />
              {cartItems.length > 0 && (
                <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs w-5 h-5 flex items-center justify-center rounded-full">
                  {cartItems.length}
                </span>
              )}
            </Link>

            {/* User */}
            {activeUser ? (
              <div className="flex items-center gap-2">
                <span className="font-medium">
                  {activeUser.name || activeUser.email}
                </span>
                <button
                  onClick={() => {
                    if (session) signOut(); // ✅ NextAuth logout
                    else handleLogout(); // ✅ Manual logout
                  }}
                  className="bg-red-500 text-white text-xs px-2 py-1 rounded hover:bg-red-600"
                >
                  Logout
                </button>
              </div>
            ) : (
              <Link href="/login">
                <CiUser className="text-2xl cursor-pointer" />
              </Link>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            className="md:hidden text-black"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            <svg
              className="w-6 h-6"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d={
                  mobileMenuOpen
                    ? "M6 18L18 6M6 6l12 12"
                    : "M4 6h16M4 12h16M4 18h16"
                }
              />
            </svg>
          </button>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden px-4 pb-3 flex flex-col gap-2">
            {links.map((link) => (
              <Link
                key={link.name}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className={`py-2 px-3 rounded font-medium ${
                  pathname === link.href
                    ? "text-red-600"
                    : "text-black hover:text-red-600"
                }`}
              >
                {link.name}
              </Link>
            ))}

            {/* Mobile Login / Logout */}
            <div className="mt-2">
              {activeUser ? (
                <div className="flex items-center justify-between">
                  <span className="font-medium">
                    {activeUser.name || activeUser.email}
                  </span>
                  <button
                    onClick={() => {
                      if (session) signOut();
                      else handleLogout();
                    }}
                    className="bg-red-500 text-white text-xs px-2 py-1 rounded hover:bg-red-600"
                  >
                    Logout
                  </button>
                </div>
              ) : (
                <Link href="/login" className="text-black font-medium">
                  Login
                </Link>
              )}
            </div>
          </div>
        )}
      </div>
    </header>
  );
};

export default Navbar;
