import React from 'react';
import { Twitter, Github, Linkedin, ArrowRight, Shield, Hexagon } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-[#050505] border-t border-white/5 pt-16 pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Partners Section */}
        <div className="border-b border-white/5 pb-16 mb-16">
          <p className="text-center text-xs font-medium text-gray-500 uppercase tracking-[0.3em] mb-10">
            Trusted by Industry Leaders
          </p>
          <div className="flex flex-wrap justify-center items-center gap-x-12 md:gap-x-20 gap-y-10">
            
            {/* Binance */}
            <div className="flex items-center gap-2 opacity-40 grayscale hover:opacity-100 hover:grayscale-0 hover:scale-110 hover:drop-shadow-[0_0_15px_rgba(243,186,47,0.4)] transition-all duration-500 cursor-pointer text-white hover:text-[#F3BA2F]">
              <svg viewBox="0 0 24 24" fill="currentColor" className="w-7 h-7">
                <path d="M12 3l-3.5 3.5 3.5 3.5 3.5-3.5L12 3zm-7 7l-3.5 3.5 3.5 3.5 3.5-3.5L5 10zm14 0l-3.5 3.5 3.5 3.5 3.5-3.5L19 10zm-7 0l-3.5 3.5 3.5 3.5 3.5-3.5L12 10zm0 7l-3.5 3.5 3.5 3.5 3.5-3.5L12 17z" />
              </svg>
              <span className="text-xl font-bold tracking-wider">BINANCE</span>
            </div>

            {/* Trust Wallet */}
            <div className="flex items-center gap-2 opacity-40 grayscale hover:opacity-100 hover:grayscale-0 hover:scale-110 hover:drop-shadow-[0_0_15px_rgba(51,117,187,0.4)] transition-all duration-500 cursor-pointer text-white hover:text-[#3375BB]">
              <Shield className="w-6 h-6 fill-current" />
              <span className="text-xl font-bold tracking-tight">Trust Wallet</span>
            </div>

            {/* MetaMask */}
            <div className="flex items-center gap-2 opacity-40 grayscale hover:opacity-100 hover:grayscale-0 hover:scale-110 hover:drop-shadow-[0_0_15px_rgba(246,133,27,0.4)] transition-all duration-500 cursor-pointer text-white hover:text-[#F6851B]">
              <Hexagon className="w-6 h-6 fill-current" />
              <span className="text-xl font-bold tracking-tighter">METAMASK</span>
            </div>

            {/* Bloomberg */}
            <div className="flex items-center opacity-40 grayscale hover:opacity-100 hover:grayscale-0 hover:scale-110 hover:drop-shadow-[0_0_15px_rgba(255,255,255,0.4)] transition-all duration-500 cursor-pointer text-white">
              <span className="text-2xl font-serif font-bold tracking-tighter">Bloomberg</span>
            </div>

            {/* Exness */}
            <div className="flex items-center opacity-40 grayscale hover:opacity-100 hover:grayscale-0 hover:scale-110 hover:drop-shadow-[0_0_15px_rgba(255,209,0,0.4)] transition-all duration-500 cursor-pointer text-white hover:text-[#FFD100]">
              <span className="text-2xl font-bold tracking-tighter lowercase">exness</span>
            </div>

            {/* Pepperstone */}
            <div className="flex items-center opacity-40 grayscale hover:opacity-100 hover:grayscale-0 hover:scale-110 hover:drop-shadow-[0_0_15px_rgba(255,74,0,0.4)] transition-all duration-500 cursor-pointer text-white hover:text-[#FF4A00]">
              <span className="text-xl font-bold tracking-tight">Pepperstone</span>
            </div>

            {/* OctaFX */}
            <div className="flex items-center opacity-40 grayscale hover:opacity-100 hover:grayscale-0 hover:scale-110 hover:drop-shadow-[0_0_15px_rgba(0,82,255,0.4)] transition-all duration-500 cursor-pointer text-white hover:text-[#0052FF]">
              <span className="text-xl font-bold tracking-tighter">Octa<span className="text-current">FX</span></span>
            </div>

          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 lg:gap-8 mb-16">
          
          {/* Brand & Newsletter */}
          <div className="lg:col-span-2">
            <a href="#" className="text-2xl font-display font-bold text-white tracking-tighter mb-6 inline-block">
              Crypto<span className="text-emerald-400">X</span>
            </a>
            <p className="text-gray-400 mb-8 max-w-sm">
              Next-generation AI trading infrastructure. Institutional-grade tools for the modern investor.
            </p>
            
            <form className="flex max-w-md">
              <input 
                type="email" 
                placeholder="Subscribe to our newsletter" 
                className="bg-white/5 border border-white/10 rounded-l-xl px-4 py-3 w-full text-white placeholder-gray-500 focus:outline-none focus:border-emerald-500 transition-colors"
              />
              <button 
                type="submit"
                className="bg-emerald-500 hover:bg-emerald-400 text-white px-6 py-3 rounded-r-xl font-medium transition-all duration-300 hover:scale-105 hover:shadow-[0_0_25px_rgba(16,185,129,0.6)] active:scale-95 flex items-center group"
              >
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </button>
            </form>
          </div>

          {/* Links */}
          <div>
            <h4 className="text-white font-bold mb-6 font-display">Products</h4>
            <ul className="space-y-4">
              <li><a href="#" className="text-gray-400 hover:text-emerald-400 inline-block hover:translate-x-2 transition-all duration-300 text-sm font-medium">AI Trading Bot</a></li>
              <li><a href="#" className="text-gray-400 hover:text-emerald-400 inline-block hover:translate-x-2 transition-all duration-300 text-sm font-medium">Automated Vaults</a></li>
              <li><a href="#" className="text-gray-400 hover:text-emerald-400 inline-block hover:translate-x-2 transition-all duration-300 text-sm font-medium">Market Data API</a></li>
              <li><a href="#" className="text-gray-400 hover:text-emerald-400 inline-block hover:translate-x-2 transition-all duration-300 text-sm font-medium">Institutional</a></li>
            </ul>
          </div>

          <div>
            <h4 className="text-white font-bold mb-6 font-display">Company</h4>
            <ul className="space-y-4">
              <li><a href="#" className="text-gray-400 hover:text-emerald-400 inline-block hover:translate-x-2 transition-all duration-300 text-sm font-medium">About Us</a></li>
              <li><a href="#" className="text-gray-400 hover:text-emerald-400 inline-block hover:translate-x-2 transition-all duration-300 text-sm font-medium">Careers</a></li>
              <li><a href="#" className="text-gray-400 hover:text-emerald-400 inline-block hover:translate-x-2 transition-all duration-300 text-sm font-medium">Blog</a></li>
              <li><a href="#" className="text-gray-400 hover:text-emerald-400 inline-block hover:translate-x-2 transition-all duration-300 text-sm font-medium">Contact</a></li>
            </ul>
          </div>

        </div>

        <div className="flex flex-col md:flex-row items-center justify-between pt-8 border-t border-white/5">
          <p className="text-gray-500 text-sm mb-4 md:mb-0">
            © {new Date().getFullYear()} Crypto<span className="text-emerald-400">X</span>. All rights reserved.
          </p>
          
          <div className="flex space-x-6">
            <a href="#" className="text-gray-500 hover:text-emerald-400 hover:-translate-y-2 hover:scale-125 transition-all duration-300">
              <Twitter className="w-5 h-5" />
            </a>
            <a href="#" className="text-gray-500 hover:text-emerald-400 hover:-translate-y-2 hover:scale-125 transition-all duration-300">
              <Github className="w-5 h-5" />
            </a>
            <a href="#" className="text-gray-500 hover:text-emerald-400 hover:-translate-y-2 hover:scale-125 transition-all duration-300">
              <Linkedin className="w-5 h-5" />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
