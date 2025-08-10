import React from 'react';
import { motion } from 'framer-motion';

const MethodologyPage = () => {
  const steps = [
    {
      step: '1',
      title: 'Data Collection',
      description: 'Automated scraping from 50+ polling organizations daily',
      details: [
        'FiveThirtyEight polling database',
        'RealClearPolitics race pages',
        'CNN/SSRS poll releases', 
        'Local news outlet polling',
        'University research centers'
      ]
    },
    {
      step: '2',
      title: 'Quality Filtering',
      description: 'Validation and standardization of raw polling data',
      details: [
        'Minimum sample size requirements',
        'Date range validation',
        'Methodology verification',
        'Duplicate detection and removal',
        'Outlier identification'
      ]
    },
    {
      step: '3',
      title: 'Statistical Weighting',
      description: 'Advanced algorithms assign weights based on multiple factors',
      details: [
        'Recency weighting (exponential decay)',
        'Sample size adjustment',
        'Pollster rating integration',
        'Methodology quality scoring',
        'Historical accuracy tracking'
      ]
    },
    {
      step: '4',
      title: 'Aggregation',
      description: 'Weighted average calculation with uncertainty estimates',
      details: [
        'Bayesian aggregation models',
        'Confidence interval calculation',
        'Trend analysis and smoothing',
        'Toss-up threshold determination',
        'Historical comparison metrics'
      ]
    }
  ];

  const weightingFactors = [
    {
      factor: 'Recency',
      weight: '40%',
      description: 'More recent polls receive higher weight with exponential decay',
      formula: 'w_time = e^(-λ * days_old)'
    },
    {
      factor: 'Sample Size',
      weight: '25%',
      description: 'Larger sample sizes increase poll reliability',
      formula: 'w_size = √(n) / max(√(n_all))'
    },
    {
      factor: 'Pollster Rating',
      weight: '20%',
      description: 'Historical accuracy and methodology quality',
      formula: 'w_pollster = rating / max_rating'
    },
    {
      factor: 'Methodology',
      weight: '15%',
      description: 'Live caller, online, or automated phone interviews',
      formula: 'w_method = method_score / max_score'
    }
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          {...({ className: "text-center mb-16" } as any)}
        >
          <h1 className="text-4xl font-bold text-gray-900 mb-6">
            Our Methodology
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Complete transparency in how we collect, process, and aggregate 
            polling data to provide the most accurate electoral insights.
          </p>
        </motion.div>

        {/* Overview */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          {...({ className: "mb-16" } as any)}
        >
          <div className="card">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Overview</h2>
            <p className="text-gray-700 leading-relaxed mb-6">
              ElectThemNOW! uses a sophisticated statistical aggregation system that 
              combines polling data from multiple sources to produce more accurate 
              predictions than any single poll. Our methodology is based on established 
              statistical principles and is continuously refined based on real-world performance.
            </p>
            <div className="bg-blue-democrat-50 p-6 rounded-lg">
              <h3 className="font-semibold text-gray-900 mb-3">Key Principles:</h3>
              <ul className="list-disc list-inside space-y-2 text-gray-700">
                <li>Transparency in all statistical methods and data sources</li>
                <li>Rigorous quality control and outlier detection</li>
                <li>Continuous model validation against election outcomes</li>
                <li>Open source code available for public review</li>
              </ul>
            </div>
          </div>
        </motion.div>

        {/* Process Steps */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          {...({ className: "mb-16" } as any)}
        >
          <h2 className="text-3xl font-bold text-gray-900 text-center mb-12">
            Aggregation Process
          </h2>
          <div className="space-y-8">
            {steps.map((step, index) => (
              <motion.div
                key={step.step}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.6 + index * 0.2 }}
                {...({ className: "flex gap-6" } as any)}
              >
                <div className="flex-shrink-0">
                  <div className="w-12 h-12 bg-blue-democrat-600 text-white rounded-full flex items-center justify-center font-bold text-lg">
                    {step.step}
                  </div>
                </div>
                <div className="card flex-1">
                  <h3 className="text-xl font-semibold text-gray-900 mb-3">
                    {step.title}
                  </h3>
                  <p className="text-gray-700 mb-4">
                    {step.description}
                  </p>
                  <ul className="list-disc list-inside space-y-1 text-sm text-gray-600">
                    {step.details.map((detail, i) => (
                      <li key={i}>{detail}</li>
                    ))}
                  </ul>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Weighting System */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.2 }}
          {...({ className: "mb-16" } as any)}
        >
          <h2 className="text-3xl font-bold text-gray-900 text-center mb-12">
            Weighting System
          </h2>
          <div className="grid md:grid-cols-2 gap-8">
            {weightingFactors.map((factor, index) => (
              <motion.div
                key={factor.factor}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 1.4 + index * 0.1 }}
                {...({ className: "card" } as any)}
              >
                <div className="flex justify-between items-start mb-3">
                  <h3 className="text-lg font-semibold text-gray-900">
                    {factor.factor}
                  </h3>
                  <span className="bg-blue-democrat-100 text-blue-democrat-700 px-2 py-1 rounded text-sm font-medium">
                    {factor.weight}
                  </span>
                </div>
                <p className="text-gray-700 text-sm mb-4">
                  {factor.description}
                </p>
                <div className="bg-gray-100 p-3 rounded font-mono text-sm">
                  {factor.formula}
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Technical Details */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.8 }}
          {...({ className: "mb-16" } as any)}
        >
          <div className="card">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">
              Technical Implementation
            </h2>
            <div className="grid md:grid-cols-2 gap-8">
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Data Pipeline</h3>
                <ul className="space-y-2 text-gray-700 text-sm">
                  <li>• <strong>Collection:</strong> Python scrapers with BeautifulSoup and Selenium</li>
                  <li>• <strong>Storage:</strong> PostgreSQL with time-series optimization</li>
                  <li>• <strong>Processing:</strong> Pandas and NumPy for data manipulation</li>
                  <li>• <strong>Aggregation:</strong> Custom statistical models in Python</li>
                  <li>• <strong>Caching:</strong> Redis for fast API responses</li>
                </ul>
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Quality Assurance</h3>
                <ul className="space-y-2 text-gray-700 text-sm">
                  <li>• <strong>Validation:</strong> Automated data quality checks</li>
                  <li>• <strong>Testing:</strong> Comprehensive unit and integration tests</li>
                  <li>• <strong>Monitoring:</strong> Real-time error detection and alerting</li>
                  <li>• <strong>Auditing:</strong> Complete data lineage tracking</li>
                  <li>• <strong>Verification:</strong> Cross-validation with known results</li>
                </ul>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Limitations */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 2.0 }}
          {...({ className: "mb-16" } as any)}
        >
          <div className="card bg-yellow-50">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">
              Limitations & Disclaimers
            </h2>
            <div className="space-y-4 text-gray-700">
              <p>
                <strong>Polling Uncertainty:</strong> All polls have margins of error, 
                and aggregations cannot eliminate this fundamental uncertainty.
              </p>
              <p>
                <strong>Turnout Modeling:</strong> Polls may not accurately reflect 
                actual voter turnout patterns on election day.
              </p>
              <p>
                <strong>Late Shifts:</strong> Electoral sentiment can change rapidly, 
                especially in the final days before an election.
              </p>
              <p>
                <strong>Local Races:</strong> Fewer polls available for local races 
                means higher uncertainty in aggregations.
              </p>
            </div>
          </div>
        </motion.div>

        {/* Open Source */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 2.2 }}
          {...({ className: "text-center" } as any)}
        >
          <div className="card bg-blue-democrat-50">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">
              Open Source & Reproducible
            </h2>
            <p className="text-gray-700 mb-6">
              Our entire methodology is implemented in open source code. 
              You can examine our algorithms, suggest improvements, or even 
              run your own instance of the aggregation system.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button className="btn-primary">
                View Source Code
              </button>
              <button className="btn-secondary">
                Technical Documentation
              </button>
            </div>
          </div>
        </motion.div>

      </div>
    </div>
  );
};

export default MethodologyPage;
