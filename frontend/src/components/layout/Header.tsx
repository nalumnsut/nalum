import { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { PreloadLink } from "@/components/PreloadLink";
import { navDropdownPaths, preloadPaths } from "@/lib/preloadRoutes";
import { useAuth } from "@/context/AuthContext";
import { useContributionPopup } from "@/context/ContributionPopupContext";
import { ChevronDown, Menu, X } from "lucide-react";
import nsutLogo from "@/assets/nsut-logo.svg";

const navItemClass =
  "relative whitespace-nowrap py-1 text-[15px] xl:text-base font-medium text-gray-800 transition-colors hover:text-nsut-maroon focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-nsut-maroon focus-visible:ring-offset-4 rounded-sm";
const loginButtonClass =
  "items-center justify-center rounded-lg border border-nsut-maroon bg-white px-4 py-2 text-sm font-semibold text-nsut-maroon transition-colors hover:bg-red-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-nsut-maroon focus-visible:ring-offset-2";
const registerButtonClass =
  "items-center justify-center rounded-lg border border-nsut-maroon bg-nsut-maroon px-4 py-2 text-sm font-semibold text-white transition-colors hover:border-[#990000] hover:bg-[#990000] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-nsut-maroon focus-visible:ring-offset-2";

interface HeaderProps {
  setHeaderHeight: (height: number) => void;
}

const Header = ({ setHeaderHeight }: HeaderProps) => {
  const openContributionPopup = useContributionPopup();
  const { isAuthenticated } = useAuth();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const [scrolled, setScrolled] = useState(false);
  const [localHeaderHeight, setLocalHeaderHeight] = useState(0);
  const headerRef = useRef<HTMLDivElement>(null);
  const logoRef = useRef<HTMLImageElement>(null);
  // --- Hardcoded Nav Links ---
  const navLinks = {
    "Communities": [
      "Clubs",
      "Industries",
    ],
    Benefits: [
      "Career",
      "Learning",
      "Alumni Directory",
    ],
    Events: [],
    Contribute: [],
    Stories: ["Notable Alumni", "Alumni Stories", "Giving Stories", "Campus News"],
  };

  // --- Handle scroll effects and dynamic height ---
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 200); // Increased scroll threshold
    };

    const updateHeight = () => {
      if (headerRef.current) {
        const height = headerRef.current.offsetHeight;
        setHeaderHeight(height);
        setLocalHeaderHeight(height);
      }
    };

    window.addEventListener("scroll", handleScroll);
    window.addEventListener("resize", updateHeight);

    // Update height initially and after transitions
    updateHeight();
    const timer = setTimeout(updateHeight, 300); // Allow transition to finish

    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", updateHeight);
      clearTimeout(timer);
    };
  }, [scrolled, setHeaderHeight]);

  return (
    <>
      <header
        id="site-header"
        ref={headerRef}
        className="w-full fixed top-0 z-50 bg-white/95 backdrop-blur-md shadow-sm transition-all duration-300"
      >

        {/* === MAIN NAVBAR === */}
        <div className="container mx-auto px-4 md:px-8 py-3.5 flex justify-between items-center">
          {/* Logo */}
          <PreloadLink
            to="/"
            className="flex items-center gap-2.5 sm:gap-3"
          >
            <img
              ref={logoRef}
              src={nsutLogo}
              alt="NSUT Official Logo"
              width="50"
              height="50"
              className="h-11 md:h-12 w-auto object-contain"
            />
            <span className="text-[15px] font-bold leading-tight tracking-tight text-gray-900 sm:text-lg">
              <span className="text-nsut-maroon">N</span>SUT <span className="text-nsut-maroon">Alum</span>ni <span className="block xl:inline">Association</span>
            </span>
          </PreloadLink>

          {/* Nav Links */}
          <div className="hidden lg:flex items-center gap-7 xl:gap-9">
            {Object.entries(navLinks).map(([title, sublinks]) => (
              (title === "Giving" || title === "Events") ? (
                <PreloadLink
                  key={title}
                  to={`/${title.toLowerCase()}`}
                  className={navItemClass}
                >
                  {title}
                </PreloadLink>
              ) : title === "Contribute" ? (
                <button
                  key={title}
                  type="button"
                  onClick={openContributionPopup}
                  className={navItemClass}
                >
                  {title}
                </button>
              ) : (
                <div
                  key={title}
                  className="relative"
                  onMouseEnter={() => {
                    setOpenMenu(title);
                    const paths = navDropdownPaths[title];
                    if (paths) preloadPaths(paths);
                  }}
                  onMouseLeave={() => setOpenMenu(null)}
                  onBlur={(e) => {
                    if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setOpenMenu(null);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Escape") setOpenMenu(null);
                  }}
                >
                  <button
                    type="button"
                    aria-expanded={openMenu === title}
                    onClick={() => setOpenMenu(title)}
                    className={`${navItemClass} inline-flex items-center gap-1 ${openMenu === title ? "text-nsut-maroon" : ""}`}
                  >
                    {title}
                    <ChevronDown
                      aria-hidden
                      className={`h-4 w-4 transition-transform duration-200 ${openMenu === title ? "rotate-180" : ""}`}
                    />
                  </button>
                  {/* Padding, not margin, so the pointer never leaves the menu on its way down */}
                  <div
                    className={`absolute top-full z-[100] w-52 pt-3 transition-opacity duration-150 ${openMenu === title ? "visible opacity-100" : "invisible opacity-0"} ${title === "Stories" ? "right-0" : "left-0"}`}
                  >
                    <div className="rounded-lg border border-gray-200 bg-white py-2 shadow-overlay">
                      {sublinks.map((link) => (
                        <PreloadLink
                          key={link}
                          to={`/${title.toLowerCase()}/${link.toLowerCase().replace(/ /g, "-")}`}
                          onClick={() => setOpenMenu(null)}
                          className="block px-4 py-2.5 text-sm text-gray-700 transition-colors hover:bg-red-50 hover:text-nsut-maroon focus-visible:bg-red-50 focus-visible:text-nsut-maroon focus-visible:outline-none"
                        >
                          {link}
                        </PreloadLink>
                      ))}
                    </div>
                  </div>
                </div>
              )
            ))}
          </div>

          {/* Right side CTA / Mobile Toggle */}
          <div className="flex items-center gap-3">
            <div className="hidden items-center gap-2 lg:flex">
              {isAuthenticated ? (
                <PreloadLink to="/dashboard" className={`inline-flex ${registerButtonClass}`}>
                  Dashboard
                </PreloadLink>
              ) : (
                <>
                  <PreloadLink to="/login" className={`inline-flex ${loginButtonClass}`}>
                    Login
                  </PreloadLink>
                  <PreloadLink to="/signup" className={`inline-flex ${registerButtonClass}`}>
                    Register
                  </PreloadLink>
                </>
              )}
            </div>

            {/* Mobile Menu Toggle */}
            <div className="flex items-center gap-1 sm:gap-2 lg:hidden">
              <button
                type="button"
                onClick={openContributionPopup}
                className="min-h-10 rounded-md bg-nsut-maroon px-2.5 py-2 text-xs font-bold text-white shadow-sm transition-colors hover:bg-[#6e0000] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-nsut-maroon focus-visible:ring-offset-2 sm:px-3 sm:text-sm"
              >
                Contribute
              </button>
              <button
                onClick={() => setIsMobileMenuOpen(true)}
                className="text-gray-700 hover:text-nsut-maroon p-1.5 transition-colors"
                aria-label="Open mobile menu"
              >
                <Menu size={26} />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* === MOBILE MENU (Portal) === */}
      {isMobileMenuOpen && createPortal(
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[60] lg:hidden transition-opacity duration-300"
          onClick={() => setIsMobileMenuOpen(false)}
        >
          <div
            className="fixed inset-y-0 right-0 w-80 bg-white shadow-2xl z-[70] transform transition-transform duration-300 overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header with Logo */}
            <div className="sticky top-0 bg-white border-b-2 border-nsut-maroon p-4 shadow-lg z-10">
              <div className="flex items-center justify-between mb-3">
                <PreloadLink
                  to="/"
                  className="flex items-center gap-2"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  <img
                    src={nsutLogo}
                    alt="NSUT Logo"
                    className="h-12 w-12 object-contain"
                  />
                  <span className="text-base font-bold leading-tight tracking-tight text-gray-900">
                    <span className="text-nsut-maroon">N</span>SUT <span className="text-nsut-maroon">Alum</span>ni <span className="block">Association</span>
                  </span>
                </PreloadLink>
                <button
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="text-gray-600 hover:text-nsut-maroon transition-colors duration-200 p-2 hover:bg-gray-100 rounded-full"
                  aria-label="Close mobile menu"
                >
                  <X size={24} />
                </button>
              </div>

              {/* Quick Action Buttons */}
              <div className="flex gap-2">
                {isAuthenticated ? (
                  <PreloadLink
                    to="/dashboard"
                    className={`flex flex-1 ${registerButtonClass}`}
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    Dashboard
                  </PreloadLink>
                ) : (
                  <>
                    <PreloadLink
                      to="/login"
                      className={`flex flex-1 ${loginButtonClass}`}
                      onClick={() => setIsMobileMenuOpen(false)}
                    >
                      Login
                    </PreloadLink>
                    <PreloadLink
                      to="/signup"
                      className={`flex flex-1 ${registerButtonClass}`}
                      onClick={() => setIsMobileMenuOpen(false)}
                    >
                      Register
                    </PreloadLink>
                  </>
                )}
              </div>
            </div>

            {/* Navigation Links */}
            <nav className="p-4 space-y-1">
              {Object.entries(navLinks).map(([title, sublinks]) => (
                <div key={title} className="mb-4">
                  {title === "Contribute" ? (
                    <button
                      type="button"
                      className="block w-full py-3 px-4 text-left font-serif text-base font-semibold text-nsut-maroon bg-gradient-to-r from-amber-50 to-transparent rounded-lg hover:from-amber-100 transition-all duration-200"
                      onClick={() => {
                        setIsMobileMenuOpen(false);
                        openContributionPopup();
                      }}
                    >
                      {title}
                    </button>
                  ) : title === "Events" && sublinks.length === 0 ? (
                    <PreloadLink
                      to={`/${title.toLowerCase()}`}
                      className="block py-3 px-4 font-serif text-base font-semibold text-nsut-maroon bg-gradient-to-r from-amber-50 to-transparent rounded-lg hover:from-amber-100 transition-all duration-200"
                      onClick={() => setIsMobileMenuOpen(false)}
                    >
                      {title}
                    </PreloadLink>
                  ) : (
                    <>
                      <h3 className="font-serif text-base font-semibold text-nsut-maroon px-4 py-2 bg-gray-50 rounded-lg mb-2">
                        {title}
                      </h3>
                      <div className="space-y-1 pl-2">
                        {sublinks.map((link) => (
                        <PreloadLink
                            key={link}
                            to={`/${title
                              .toLowerCase()
                              .replace(/ & /g, "-")}/${link
                                .toLowerCase()
                                .replace(/ /g, "-")}`}
                            className="block py-2 px-4 text-sm text-gray-700 hover:bg-gradient-to-r hover:from-nsut-beige hover:to-transparent hover:text-nsut-maroon hover:translate-x-1 transition-all duration-200 rounded-lg border-l-2 border-transparent hover:border-nsut-maroon"
                            onClick={() => setIsMobileMenuOpen(false)}
                          >
                            {link}
                          </PreloadLink>
                        ))}
                      </div>
                    </>
                  )}
                </div>
              ))}

              {/* About Link */}
              <div className="pt-4 border-t border-gray-200">
                <PreloadLink
                  to="/about"
                  className="block py-3 px-4 text-gray-700 hover:bg-gradient-to-r hover:from-nsut-beige hover:to-transparent hover:text-nsut-maroon font-medium rounded-lg transition-all duration-200"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  About
                </PreloadLink>
              </div>
            </nav>

            {/* Footer */}
            <div className="sticky bottom-0 bg-gray-50 p-4 border-t border-gray-200">
              <a
                href="https://www.nsut.ac.in/"
                target="_blank"
                rel="noopener noreferrer"
                className="block text-xs text-gray-600 hover:text-nsut-maroon transition-colors text-center"
              >
                Netaji Subhas University of Technology
              </a>
            </div>
          </div>
        </div>,
        document.body
      )}
    </>
  );
};

export default Header;
