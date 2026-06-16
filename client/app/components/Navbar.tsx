"use client";

import { Button } from "@/components/ui/button";
import { useEffect, useRef, useState } from "react";
import { Menu, X } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { logout } from "@/services/logout.service";
import { toast } from "sonner";
import { useAuthStore } from "@/store/auth.store";

const sections = ["home", "about", "features", "contact"];

export default function Navbar() {
  const [active, setActive] = useState("home");
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  const navRef = useRef<HTMLDivElement>(null);
  const indicatorRef = useRef<HTMLSpanElement>(null);

  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const loading = useAuthStore((state) => state.loading);
  const clearAuth = useAuthStore((state) => state.clearAuth);

  const router = useRouter();
  const pathname = usePathname();

  const isVaultPage = pathname === "/vault";

  /**
   * Sync active state based on route
   */
  useEffect(() => {
    if (isVaultPage) {
      setActive("vault");
    }
  }, [isVaultPage]);

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (!el) return;

    const yOffset = -60;
    const y = el.getBoundingClientRect().top + window.pageYOffset + yOffset;

    window.scrollTo({
      top: y,
      behavior: "smooth",
    });

    setActive(id);
  };

  const goToVault = () => {
    router.push("/vault");
    setOpen(false);
    setActive("vault");
  };

  const goToHome = () => {
    router.push("/");
    setOpen(false);
    setActive("home");
  };

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  /**
   * Section observer ONLY on home page
   */
  useEffect(() => {
    if (isVaultPage) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);

        if (visible.length > 0) {
          setActive(visible[0].target.id);
        }
      },
      {
        rootMargin: "-40% 0px -50% 0px",
        threshold: 0,
      }
    );

    sections.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [isVaultPage]);

  /**
   * Indicator animation (only homepage)
   */
  useEffect(() => {
    if (isVaultPage) return;

    const activeEl = document.querySelector(`[data-id="${active}"]`);
    if (activeEl && indicatorRef.current) {
      const rect = activeEl.getBoundingClientRect();
      const parentRect = navRef.current?.getBoundingClientRect();

      if (!parentRect) return;

      indicatorRef.current.style.width = `${rect.width}px`;
      indicatorRef.current.style.transform = `translateX(${
        rect.left - parentRect.left
      }px)`;
    }
  }, [active, isVaultPage]);

  function loginHandler() {
    router.push("/login");
  }

  function signupHandler() {
    router.push("/signup");
  }

  function profileHandler() {
    router.push("/profile");
  }

  async function logoutHandler() {
    try {
      await logout();
      clearAuth();
      router.push("/");
      router.refresh();
    } catch (error: any) {
      toast.error(error.message);
    }
  }

  if (loading) return <nav>Loading...</nav>;

  return (
    <nav className="fixed top-6 z-50 w-full flex justify-center px-4">
      <div
        className={`w-full max-w-6xl px-6 py-3 rounded-full border transition-all duration-300 relative
        ${
          scrolled
            ? "bg-white/10 backdrop-blur-2xl border-white/20 shadow-lg shadow-black/40"
            : "bg-white/5 backdrop-blur-md border-white/10"
        }`}
      >
        <div className="flex items-center justify-between">
          {/* Logo */}
          <div
            onClick={goToHome}
            className="text-lg font-semibold cursor-pointer"
          >
            <span className="bg-linear-to-r from-cyan-200 to-cyan-400 bg-clip-text text-transparent">
              VaultX
            </span>
          </div>

          {/* Desktop Links */}
          <div
            ref={navRef}
            className="hidden md:flex items-center gap-8 relative"
          >
            {sections.map((sec) => (
              <button
                key={sec}
                data-id={sec}
                onClick={() =>
                  isVaultPage ? router.push("/") : scrollToSection(sec)
                }
                className={`font-medium capitalize transition
                ${
                  active === sec
                    ? "text-white"
                    : "text-gray-400 hover:text-white"
                }`}
              >
                {sec}
              </button>
            ))}

            {/* Vault always visible */}
            <button
              onClick={goToVault}
              data-id="vault"
              className={`font-medium transition
              ${
                active === "vault"
                  ? "text-white"
                  : "text-gray-400 hover:text-white"
              }`}
            >
              Vault
            </button>

            <span
              ref={indicatorRef}
              className="absolute -bottom-1 h-0.5 bg-cyan-400 rounded-full transition-all duration-300"
              style={{ width: 0 }}
            />
          </div>

          {/* Auth Buttons */}
          {isAuthenticated ? (
            <div className="hidden md:flex items-center gap-2">
              <Button variant="ghost" onClick={profileHandler}>
                Profile
              </Button>
              <Button
                className="bg-cyan-500 hover:bg-cyan-600 text-black"
                onClick={logoutHandler}
              >
                Logout
              </Button>
            </div>
          ) : (
            <div className="hidden md:flex items-center gap-2">
              <Button variant="ghost" onClick={loginHandler}>
                Login
              </Button>
              <Button
                className="bg-cyan-500 hover:bg-cyan-600 text-black"
                onClick={signupHandler}
              >
                Sign up
              </Button>
            </div>
          )}

          {/* Mobile */}
          <button
            className="md:hidden text-white"
            onClick={() => setOpen(!open)}
          >
            {open ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {open && (
        <div
          className="absolute top-20 w-[92%] max-w-md mx-auto 
        bg-black/90 backdrop-blur-2xl border border-white/10 
        rounded-2xl p-6 flex flex-col gap-6 md:hidden"
        >
          {sections.map((sec) => (
            <button
              key={sec}
              onClick={() => {
                isVaultPage ? router.push("/") : scrollToSection(sec);
                setOpen(false);
              }}
              className="text-lg text-gray-300 hover:text-white capitalize"
            >
              {sec}
            </button>
          ))}

          <button
            onClick={goToVault}
            className="text-lg text-gray-300 hover:text-white"
          >
            Vault
          </button>

          {isAuthenticated ? (
            <div className="flex flex-col gap-2 pt-4 border-t border-white/10">
              <Button variant="ghost" onClick={profileHandler}>
                Profile
              </Button>
              <Button
                className="bg-cyan-500 text-black"
                onClick={logoutHandler}
              >
                Logout
              </Button>
            </div>
          ) : (
            <div className="flex flex-col gap-2 pt-4 border-t border-white/10">
              <Button variant="ghost" onClick={loginHandler}>
                Login
              </Button>
              <Button
                className="bg-cyan-500 text-black"
                onClick={signupHandler}
              >
                Sign up
              </Button>
            </div>
          )}
        </div>
      )}
    </nav>
  );
}
