import React from 'react';
import { Link } from 'react-router-dom';

const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-gray-900 text-white">
      <div className="max-w-7xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          
          {/* Brand section */}
          <div className="col-span-1 md:col-span-2">
            <div className="flex items-center mb-4">
              <div className="w-8 h-8 bg-gradient-to-br from-blue-democrat-500 to-red-republican-500 rounded-lg mr-3"></div>
              <span className="font-bold text-xl">ElectThemNOW!</span>
            </div>
            <p className="text-gray-300 text-sm mb-4">
              Real-time polling data visualization across all U.S. electoral geographies. 
              Transparent, data-driven insights for informed democratic participation.
            </p>
            <div className="flex items-center space-x-2 text-xs text-gray-400">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
              <span>Updated daily at 9:00 AM EST</span>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-sm font-semibold text-gray-100 tracking-wider uppercase mb-4">
              Quick Links
            </h3>
            <ul className="space-y-2">
              <li>
                <Link to="/map" className="text-gray-300 hover:text-white text-sm transition-colors">
                  Interactive Map
                </Link>
              </li>
              <li>
                <Link to="/methodology" className="text-gray-300 hover:text-white text-sm transition-colors">
                  Methodology
                </Link>
              </li>
              <li>
                <Link to="/api" className="text-gray-300 hover:text-white text-sm transition-colors">
                  API Documentation
                </Link>
              </li>
              <li>
                <Link to="/about" className="text-gray-300 hover:text-white text-sm transition-colors">
                  About Us
                </Link>
              </li>
            </ul>
          </div>

          {/* Data Sources */}
          <div>
            <h3 className="text-sm font-semibold text-gray-100 tracking-wider uppercase mb-4">
              Data Sources
            </h3>
            <ul className="space-y-2 text-sm text-gray-300">
              <li>FiveThirtyEight</li>
              <li>RealClearPolitics</li>
              <li>CNN/SSRS</li>
              <li>AP VoteCast</li>
              <li>Local News Outlets</li>
            </ul>
          </div>
        </div>

        {/* Bottom section */}
        <div className="mt-8 pt-8 border-t border-gray-700">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <div className="flex items-center space-x-6 text-sm text-gray-400">
              <span>© {currentYear} ElectThemNOW!. All rights reserved.</span>
              <a href="#" className="hover:text-white transition-colors">Privacy Policy</a>
              <a href="#" className="hover:text-white transition-colors">Terms of Service</a>
            </div>
            <div className="mt-4 md:mt-0">
              <p className="text-xs text-gray-500">
                Built with ❤️ for transparent democracy
              </p>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
