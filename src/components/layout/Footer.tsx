import Link from "next/link";
import Image from "next/image";

export default function Footer() {
  return (
    <footer className="bg-black text-white relative z-30">
      {/* Newsletter Section */}
      <section className="py-20 border-b border-gray-800">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-light tracking-[0.3em] uppercase mb-8">
            Sign up for secrète Updates
          </h2>
          <p className="text-gray-300 mb-8 max-w-2xl mx-auto leading-relaxed">
            Get exclusive updates on the collection's launch, personalised
            communication and the House's latest news.
          </p>
          <div className="mb-8">
            <button className="text-sm font-medium tracking-[0.1em] uppercase border-b border-white pb-1 hover:border-gray-300 transition-colors">
              + Subscribe
            </button>
          </div>
        </div>
      </section>

      {/* Main Footer Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12">
          {/* May We Help You */}
          <div>
            <h3 className="text-sm font-medium tracking-[0.1em] uppercase text-gray-400 mb-8">
              May We Help You?
            </h3>
            <ul className="space-y-4">
              <li>
                <Link
                  href="/contact"
                  className="text-sm text-white hover:text-gray-300 transition-colors underline"
                >
                  Contact Us
                </Link>
              </li>
              <li>
                <Link
                  href="/orders"
                  className="text-sm text-white hover:text-gray-300 transition-colors underline"
                >
                  My Order
                </Link>
              </li>
              <li>
                <Link
                  href="/faq"
                  className="text-sm text-white hover:text-gray-300 transition-colors underline"
                >
                  FAQs
                </Link>
              </li>
              <li>
                <Link
                  href="/unsubscribe"
                  className="text-sm text-white hover:text-gray-300 transition-colors underline"
                >
                  Email Unsubscribe
                </Link>
              </li>
              <li>
                <Link
                  href="/sitemap"
                  className="text-sm text-white hover:text-gray-300 transition-colors underline"
                >
                  Sitemap
                </Link>
              </li>
            </ul>
          </div>

          {/* The Company */}
          <div>
            <h3 className="text-sm font-medium tracking-[0.1em] uppercase text-gray-400 mb-8">
              The Company
            </h3>
            <ul className="space-y-4">
              <li>
                <Link
                  href="/about"
                  className="text-sm text-white hover:text-gray-300 transition-colors underline"
                >
                  About secrète
                </Link>
              </li>
              <li>
                <Link
                  href="/equilibrium"
                  className="text-sm text-white hover:text-gray-300 transition-colors underline"
                >
                  secrète Equilibrium
                </Link>
              </li>
              <li>
                <Link
                  href="/ethics"
                  className="text-sm text-white hover:text-gray-300 transition-colors underline"
                >
                  Code of Ethics
                </Link>
              </li>
              <li>
                <Link
                  href="/careers"
                  className="text-sm text-white hover:text-gray-300 transition-colors underline"
                >
                  Careers
                </Link>
              </li>
              <li>
                <Link
                  href="/legal"
                  className="text-sm text-white hover:text-gray-300 transition-colors underline"
                >
                  Legal
                </Link>
              </li>
              <li>
                <Link
                  href="/privacy"
                  className="text-sm text-white hover:text-gray-300 transition-colors underline"
                >
                  Privacy & Cookie Policy
                </Link>
              </li>
              <li>
                <Link
                  href="/corporate"
                  className="text-sm text-white hover:text-gray-300 transition-colors underline"
                >
                  Corporate Information
                </Link>
              </li>
            </ul>
          </div>

          {/* Store Locator & Newsletter */}
          <div>
            <h3 className="text-sm font-medium tracking-[0.1em] uppercase text-gray-400 mb-8">
              Store Locator
            </h3>
            <div className="mb-8">
              <div className="border-b border-gray-700 pb-3 mb-6">
                <span className="text-sm text-white">Country/Region, City</span>
                <span className="float-right text-white">&gt;</span>
              </div>
            </div>

            <h3 className="text-sm font-medium tracking-[0.1em] uppercase text-gray-400 mb-8">
              Sign up for secrète Updates
            </h3>
            <p className="text-xs text-gray-400 mb-6 leading-relaxed">
              By entering your email address below, you consent to receiving our
              newsletter with access to our latest collections, events and
              initiatives. More details on this are provided in our{" "}
              <Link href="/privacy" className="underline">
                Privacy Policy
              </Link>
            </p>
            <div className="border-b border-gray-700 pb-3 mb-8">
              <span className="text-sm text-white">E-Mail</span>
              <span className="float-right text-white">&gt;</span>
            </div>

            <div className="mb-8">
              <h4 className="text-xs font-medium tracking-[0.1em] uppercase text-gray-400 mb-4">
                Language
              </h4>
              <div className="border-b border-gray-700 pb-3">
                <span className="text-sm text-white underline">English</span>
                <span className="float-right text-white">v</span>
              </div>
            </div>

            <div>
              <h4 className="text-xs font-medium tracking-[0.1em] uppercase text-gray-400 mb-4">
                Country/Region
              </h4>
              <div className="border-b border-gray-700 pb-3">
                <span className="text-sm text-white underline">Turkey</span>
              </div>
            </div>
          </div>

          {/* secrète Services */}
          <div>
            <h3 className="text-sm font-medium tracking-[0.1em] uppercase text-gray-400 mb-8">
              secrète Services
            </h3>
            <ul className="space-y-4">
              <li>
                <Link
                  href="/services"
                  className="text-sm text-white hover:text-gray-300 transition-colors underline"
                >
                  Discover our services
                </Link>
              </li>
              <li>
                <Link
                  href="/appointment"
                  className="text-sm text-white hover:text-gray-300 transition-colors underline"
                >
                  Book an Appointment
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Brand Logos */}
        <div className="mt-16 pt-8 border-t border-gray-800">
          <div className="flex items-center justify-start space-x-8 mb-8">
            <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center">
              <span className="text-black text-xs font-bold">secrète</span>
            </div>
            <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center">
              <span className="text-black text-xs font-bold">S</span>
            </div>
            <div className="text-white text-sm tracking-[0.2em] uppercase">
              secrète
            </div>
            <div className="text-white text-sm tracking-[0.2em] uppercase">
              secrète Osteria
            </div>
          </div>

          <p className="text-xs text-gray-400 mb-16">
            © 2016 - 2025 secrète S.p.A. - All rights reserved. SIAE LICENCE #
            2294/I/1936 and 5647/I/1936
          </p>

          {/* Large secrète Logo */}
          <div>
            <Image
              src={"/assets/images/secreteWhite.png"}
              width={600}
              height={200}
              alt="secrete"
            />
          </div>
        </div>
      </div>
    </footer>
  );
}
