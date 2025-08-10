import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';

const HomePage = () => {
  const features = [
    {
      title: 'Interactive U.S. Map',
      description: 'Zoom from state level to districts to counties with detailed polling breakdowns.',
      icon: '🗺️'
    },
    {
      title: 'Real-time Aggregation',
      description: 'Data from all major polling organizations, updated daily at 9 AM EST.',
      icon: '📊'
    },
    {
      title: 'Multi-layer Elections',
      description: 'Presidential, Senate, House, and local races all in one place.',
      icon: '🏛️'
    },
    {
      title: 'Transparent Methodology',
      description: 'Open source aggregation logic with full poll metadata visibility.',
      icon: '🔍'
    }
  ];

  const stats = [
    { label: 'Polling Organizations', value: '50+' },
    { label: 'Daily Updates', value: '365' },
    { label: 'Electoral Geographies', value: '3,000+' },
    { label: 'Historical Elections', value: '10+' }
  ];

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <div className="bg-gradient-to-br from-blue-democrat-50 to-red-republican-50 py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            {...({ className: "text-center" } as any)}
          >
            <h1 className="text-4xl md:text-6xl font-bold text-gray-900 mb-6">
              <span className="text-blue-democrat-600">Elect</span>
              <span className="text-purple-tossup-600">Them</span>
              <span className="text-red-republican-600">NOW!</span>
            </h1>
            <p className="text-xl md:text-2xl text-gray-600 mb-8 max-w-3xl mx-auto">
              Real-time polling data visualization across all U.S. electoral geographies. 
              From presidential races to local elections, get transparent, data-driven insights.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                to="/map"
                className="btn-primary text-lg px-8 py-3 inline-flex items-center justify-center"
              >
                View Interactive Map
                <span className="ml-2">→</span>
              </Link>
              <Link
                to="/methodology"
                className="btn-secondary text-lg px-8 py-3 inline-flex items-center justify-center"
              >
                Learn Our Methodology
              </Link>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Stats Section */}
      <div className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                {...({ className: "text-center" } as any)}
              >
                <div className="text-3xl font-bold text-blue-democrat-600 mb-2">
                  {stat.value}
                </div>
                <div className="text-sm text-gray-600 uppercase tracking-wide">
                  {stat.label}
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            {...({ className: "text-center mb-16" } as any)}
          >
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Why ElectThemNOW! is Different
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Unlike fragmented political coverage, we provide a comprehensive, 
              transparent view of American electoral politics in real-time.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: index * 0.2 }}
                {...({ className: "card text-center hover:shadow-lg transition-shadow duration-300" } as any)}
              >
                <div className="text-4xl mb-4">{feature.icon}</div>
                <h3 className="text-lg font-semibold text-gray-900 mb-3">
                  {feature.title}
                </h3>
                <p className="text-gray-600 text-sm">
                  {feature.description}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </div>

      {/* CTA Section */}
      <div className="py-20 bg-blue-democrat-600">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-6">
              Ready to Explore?
            </h2>
            <p className="text-xl text-blue-democrat-100 mb-8 max-w-2xl mx-auto">
              Dive into our interactive map and discover the latest polling trends 
              across every corner of America.
            </p>
            <Link
              to="/map"
              className="bg-white text-blue-democrat-600 hover:bg-gray-100 font-semibold py-3 px-8 rounded-lg transition-colors duration-200 inline-flex items-center"
            >
              Start Exploring
              <span className="ml-2">🚀</span>
            </Link>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default HomePage;
