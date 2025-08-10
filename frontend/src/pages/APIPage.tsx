import React, { useState } from 'react';
import { motion } from 'framer-motion';

const APIPage = () => {
  const [selectedEndpoint, setSelectedEndpoint] = useState('races');
  const [apiKey, setApiKey] = useState('your-api-key-here');

  const endpoints = [
    {
      id: 'races',
      method: 'GET',
      path: '/api/v1/races',
      description: 'Get all current race data with polling aggregations',
      params: [
        { name: 'state', type: 'string', required: false, description: 'Filter by state code (e.g., "CA")' },
        { name: 'race_type', type: 'string', required: false, description: 'Filter by race type: "presidential", "senate", "house", "local"' },
        { name: 'limit', type: 'integer', required: false, description: 'Number of results to return (default: 50)' }
      ]
    },
    {
      id: 'race',
      method: 'GET', 
      path: '/api/v1/races/{race_id}',
      description: 'Get detailed information for a specific race',
      params: [
        { name: 'race_id', type: 'string', required: true, description: 'Unique race identifier' }
      ]
    },
    {
      id: 'polls',
      method: 'GET',
      path: '/api/v1/polls',
      description: 'Get raw polling data with metadata',
      params: [
        { name: 'race_id', type: 'string', required: false, description: 'Filter by race ID' },
        { name: 'pollster', type: 'string', required: false, description: 'Filter by pollster name' },
        { name: 'date_from', type: 'date', required: false, description: 'Start date (YYYY-MM-DD)' },
        { name: 'date_to', type: 'date', required: false, description: 'End date (YYYY-MM-DD)' }
      ]
    },
    {
      id: 'states',
      method: 'GET',
      path: '/api/v1/states',
      description: 'Get aggregated data for all states',
      params: [
        { name: 'race_type', type: 'string', required: false, description: 'Filter by race type' }
      ]
    }
  ];

  const exampleResponses = {
    races: {
      data: [
        {
          id: "2024-president-national",
          name: "2024 Presidential Election",
          race_type: "presidential",
          state: null,
          district: null,
          candidates: [
            {
              name: "Democratic Candidate",
              party: "Democrat",
              polling_average: 48.5,
              trend: "+1.2"
            },
            {
              name: "Republican Candidate", 
              party: "Republican",
              polling_average: 46.8,
              trend: "-0.8"
            }
          ],
          aggregation: {
            total_polls: 156,
            last_updated: "2024-08-02T14:00:00Z",
            confidence_interval: "±2.1%",
            tossup: true
          }
        }
      ],
      meta: {
        total: 435,
        page: 1,
        per_page: 50
      }
    },
    race: {
      id: "2024-president-national",
      name: "2024 Presidential Election",
      race_type: "presidential",
      state: null,
      district: null,
      candidates: [
        {
          name: "Democratic Candidate",
          party: "Democrat",
          polling_average: 48.5,
          trend: "+1.2",
          historical_data: [
            { date: "2024-08-01", average: 47.3 },
            { date: "2024-07-31", average: 47.8 }
          ]
        }
      ],
      recent_polls: [
        {
          id: "poll-123",
          pollster: "CNN/SSRS",
          date: "2024-08-01",
          sample_size: 1004,
          methodology: "Live Phone",
          results: {
            "Democratic Candidate": 49,
            "Republican Candidate": 45
          }
        }
      ]
    }
  };

  const codeExamples = {
    javascript: `// Using fetch API
const response = await fetch('https://api.electthemnow.com${endpoints.find(e => e.id === selectedEndpoint)?.path}', {
  headers: {
    'Authorization': \`Bearer \${apiKey}\`,
    'Content-Type': 'application/json'
  }
});
const data = await response.json();
console.log(data);`,
    
    python: `# Using requests library
import requests

headers = {
    'Authorization': f'Bearer {apiKey}',
    'Content-Type': 'application/json'
}

response = requests.get(
    'https://api.electthemnow.com${endpoints.find(e => e.id === selectedEndpoint)?.path}',
    headers=headers
)
data = response.json()
print(data)`,
    
    curl: `curl -X GET "https://api.electthemnow.com${endpoints.find(e => e.id === selectedEndpoint)?.path}" \\
  -H "Authorization: Bearer ${apiKey}" \\
  -H "Content-Type: application/json"`
  };

  const [selectedLanguage, setSelectedLanguage] = useState('javascript');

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
            API Documentation
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Access our polling data programmatically with our RESTful API. 
            Get real-time aggregations, historical trends, and raw poll data.
          </p>
        </motion.div>

        <div className="grid lg:grid-cols-4 gap-8">
          
          {/* Sidebar - Endpoints */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            {...({ className: "lg:col-span-1" } as any)}
          >
            <div className="card sticky top-8">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Endpoints</h3>
              <div className="space-y-2">
                {endpoints.map((endpoint) => (
                  <button
                    key={endpoint.id}
                    onClick={() => setSelectedEndpoint(endpoint.id)}
                    className={`w-full text-left p-3 rounded-lg transition-colors duration-200 ${
                      selectedEndpoint === endpoint.id
                        ? 'bg-blue-democrat-100 text-blue-democrat-700 border border-blue-democrat-200'
                        : 'hover:bg-gray-50 text-gray-700'
                    }`}
                  >
                    <div className="flex items-center space-x-2">
                      <span className={`text-xs px-2 py-1 rounded font-mono ${
                        endpoint.method === 'GET' ? 'bg-green-100 text-green-700' : 'bg-blue-100 text-blue-700'
                      }`}>
                        {endpoint.method}
                      </span>
                    </div>
                    <div className="font-mono text-sm mt-1">{endpoint.path}</div>
                  </button>
                ))}
              </div>
            </div>
          </motion.div>

          {/* Main Content */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.4 }}
            {...({ className: "lg:col-span-3 space-y-8" } as any)}
          >
            
            {/* API Key Section */}
            <div className="card">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Authentication</h3>
              <p className="text-gray-700 mb-4">
                All API requests require authentication using an API key. Include your key in the Authorization header.
              </p>
              <div className="bg-gray-100 p-4 rounded-lg">
                <div className="flex items-center justify-between mb-2">
                  <label className="text-sm font-medium text-gray-700">Your API Key:</label>
                  <button className="text-blue-democrat-600 text-sm hover:text-blue-democrat-700">
                    Get API Key
                  </button>
                </div>
                <input
                  type="text"
                  value={apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                  className="w-full font-mono text-sm p-2 border border-gray-300 rounded"
                  placeholder="Enter your API key"
                />
              </div>
            </div>

            {/* Selected Endpoint Details */}
            {(() => {
              const endpoint = endpoints.find(e => e.id === selectedEndpoint);
              if (!endpoint) return null;

              return (
                <>
                  <div className="card">
                    <div className="flex items-center space-x-3 mb-4">
                      <span className={`text-xs px-3 py-1 rounded font-mono ${
                        endpoint.method === 'GET' ? 'bg-green-100 text-green-700' : 'bg-blue-100 text-blue-700'
                      }`}>
                        {endpoint.method}
                      </span>
                      <span className="font-mono text-lg">{endpoint.path}</span>
                    </div>
                    <p className="text-gray-700 mb-6">{endpoint.description}</p>

                    {/* Parameters */}
                    {endpoint.params.length > 0 && (
                      <div>
                        <h4 className="font-semibold text-gray-900 mb-3">Parameters</h4>
                        <div className="overflow-x-auto">
                          <table className="w-full text-sm">
                            <thead className="bg-gray-50">
                              <tr>
                                <th className="text-left p-3 font-medium text-gray-700">Name</th>
                                <th className="text-left p-3 font-medium text-gray-700">Type</th>
                                <th className="text-left p-3 font-medium text-gray-700">Required</th>
                                <th className="text-left p-3 font-medium text-gray-700">Description</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200">
                              {endpoint.params.map((param) => (
                                <tr key={param.name}>
                                  <td className="p-3 font-mono text-blue-democrat-600">{param.name}</td>
                                  <td className="p-3 font-mono text-gray-600">{param.type}</td>
                                  <td className="p-3">
                                    {param.required ? (
                                      <span className="text-red-republican-600 font-medium">Yes</span>
                                    ) : (
                                      <span className="text-gray-500">No</span>
                                    )}
                                  </td>
                                  <td className="p-3 text-gray-700">{param.description}</td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Code Examples */}
                  <div className="card">
                    <h4 className="font-semibold text-gray-900 mb-4">Code Examples</h4>
                    <div className="flex space-x-2 mb-4">
                      {Object.keys(codeExamples).map((lang) => (
                        <button
                          key={lang}
                          onClick={() => setSelectedLanguage(lang)}
                          className={`px-3 py-1 rounded text-sm font-medium transition-colors ${
                            selectedLanguage === lang
                              ? 'bg-blue-democrat-600 text-white'
                              : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                          }`}
                        >
                          {lang === 'javascript' ? 'JavaScript' : lang === 'python' ? 'Python' : 'cURL'}
                        </button>
                      ))}
                    </div>
                    <div className="bg-gray-900 text-gray-100 p-4 rounded-lg overflow-x-auto">
                      <pre className="text-sm">
                        <code>{codeExamples[selectedLanguage as keyof typeof codeExamples]}</code>
                      </pre>
                    </div>
                  </div>

                  {/* Example Response */}
                  <div className="card">
                    <h4 className="font-semibold text-gray-900 mb-4">Example Response</h4>
                    <div className="bg-gray-50 p-4 rounded-lg overflow-x-auto">
                      <pre className="text-sm text-gray-800">
                        <code>
                          {JSON.stringify(
                            exampleResponses[selectedEndpoint as keyof typeof exampleResponses] || {}, 
                            null, 
                            2
                          )}
                        </code>
                      </pre>
                    </div>
                  </div>
                </>
              );
            })()}

            {/* Rate Limits */}
            <div className="card bg-yellow-50">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Rate Limits</h3>
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <h4 className="font-medium text-gray-900 mb-2">Free Tier</h4>
                  <ul className="text-gray-700 text-sm space-y-1">
                    <li>• 1,000 requests per hour</li>
                    <li>• 10,000 requests per day</li>
                    <li>• Basic support</li>
                  </ul>
                </div>
                <div>
                  <h4 className="font-medium text-gray-900 mb-2">Pro Tier</h4>
                  <ul className="text-gray-700 text-sm space-y-1">
                    <li>• 10,000 requests per hour</li>
                    <li>• 100,000 requests per day</li>
                    <li>• Priority support</li>
                    <li>• Webhook notifications</li>
                  </ul>
                </div>
              </div>
            </div>

          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default APIPage;
