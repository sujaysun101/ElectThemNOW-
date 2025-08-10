import React from 'react';
import { motion } from 'framer-motion';

const AboutPage = () => {
  const team = [
    {
      name: 'Data Science Team',
      role: 'Polling Aggregation & Analytics',
      description: 'Expert statisticians and data scientists ensuring accuracy.',
    },
    {
      name: 'Engineering Team',
      role: 'Platform Development',
      description: 'Full-stack developers building scalable infrastructure.',
    },
    {
      name: 'Political Research Team',
      role: 'Electoral Analysis',
      description: 'Political scientists providing context and insights.',
    }
  ];

  const values = [
    {
      title: 'Transparency',
      description: 'Open-source methodology with full visibility into our processes.',
      icon: '🔍'
    },
    {
      title: 'Accuracy',
      description: 'Rigorous statistical methods and quality assurance.',
      icon: '🎯'
    },
    {
      title: 'Timeliness',
      description: 'Daily updates ensure you have the latest information.',
      icon: '⏱️'
    },
    {
      title: 'Accessibility',
      description: 'Complex data made simple and understandable for everyone.',
      icon: '👥'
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
            About ElectThemNOW!
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            We're building the most comprehensive, transparent, and accessible 
            platform for understanding American electoral politics through data.
          </p>
        </motion.div>

        {/* Mission Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          {...({ className: "mb-16" } as any)}
        >
          <div className="card">
            <div className="text-center">
              <h2 className="text-3xl font-bold text-gray-900 mb-6">Our Mission</h2>
              <p className="text-lg text-gray-700 leading-relaxed max-w-4xl mx-auto">
                In an era of information overload and political polarization, we believe 
                democracy works best when citizens have access to transparent, accurate, 
                and comprehensive electoral data. ElectThemNOW! aggregates polling information 
                from every level of American government—from presidential races to local 
                elections—and presents it in an interactive, easy-to-understand format.
              </p>
            </div>
          </div>
        </motion.div>

        {/* Values Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          {...({ className: "mb-16" } as any)}
        >
          <h2 className="text-3xl font-bold text-gray-900 text-center mb-12">
            Our Values
          </h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {values.map((value, index) => (
              <motion.div
                key={value.title}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6 + index * 0.1 }}
                {...({ className: "card text-center" } as any)}
              >
                <div className="text-4xl mb-4">{value.icon}</div>
                <h3 className="text-lg font-semibold text-gray-900 mb-3">
                  {value.title}
                </h3>
                <p className="text-gray-600 text-sm">
                  {value.description}
                </p>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* What Makes Us Different */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8 }}
          {...({ className: "mb-16" } as any)}
        >
          <div className="card">
            <h2 className="text-3xl font-bold text-gray-900 mb-8 text-center">
              What Makes Us Different
            </h2>
            <div className="grid md:grid-cols-2 gap-8">
              <div>
                <h3 className="text-xl font-semibold text-gray-900 mb-4">
                  Comprehensive Coverage
                </h3>
                <p className="text-gray-700 mb-6">
                  Unlike other platforms that focus on just presidential or major races, 
                  we aggregate polling data from every level of American government. 
                  From Senate seats to mayoral races, we provide a complete picture 
                  of the political landscape.
                </p>
                
                <h3 className="text-xl font-semibold text-gray-900 mb-4">
                  Advanced Aggregation
                </h3>
                <p className="text-gray-700">
                  Our statistical models weight polls based on recency, sample size, 
                  pollster rating, and methodology. This produces more accurate 
                  aggregations than simple averages.
                </p>
              </div>
              <div>
                <h3 className="text-xl font-semibold text-gray-900 mb-4">
                  Real-time Updates
                </h3>
                <p className="text-gray-700 mb-6">
                  Our automated systems scan for new polling data 24/7, with daily 
                  updates at 9 AM EST. You'll always have the most current information 
                  available.
                </p>
                
                <h3 className="text-xl font-semibold text-gray-900 mb-4">
                  Open Source Transparency
                </h3>
                <p className="text-gray-700">
                  Our aggregation methodology is completely open source. You can 
                  examine our code, understand our weighting decisions, and even 
                  contribute improvements.
                </p>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Team Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.0 }}
          {...({ className: "mb-16" } as any)}
        >
          <h2 className="text-3xl font-bold text-gray-900 text-center mb-12">
            Our Team
          </h2>
          <div className="grid md:grid-cols-3 gap-8">
            {team.map((member, index) => (
              <motion.div
                key={member.name}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 1.2 + index * 0.1 }}
                {...({ className: "card text-center" } as any)}
              >
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  {member.name}
                </h3>
                <p className="text-blue-democrat-600 font-medium mb-3">
                  {member.role}
                </p>
                <p className="text-gray-600 text-sm">
                  {member.description}
                </p>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Contact Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.4 }}
          {...({ className: "text-center" } as any)}
        >
          <div className="card bg-blue-democrat-50">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">
              Get in Touch
            </h2>
            <p className="text-gray-700 mb-6">
              Have questions about our methodology? Want to contribute to the project? 
              Found an error in our data? We'd love to hear from you.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button className="btn-primary">
                Contact Us
              </button>
              <button className="btn-secondary">
                View on GitHub
              </button>
            </div>
          </div>
        </motion.div>

      </div>
    </div>
  );
};

export default AboutPage;
