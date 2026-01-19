import React, { useState, useEffect } from 'react';

// Configure your backend API URL
const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

export default function AcronymFinder() {
  const [acronym, setAcronym] = useState('');
  const [fullForm, setFullForm] = useState('');
  const [acronyms, setAcronyms] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Load all acronyms on component mount
  useEffect(() => {
    loadAcronyms();
  }, []);

  const loadAcronyms = async () => {
    try {
      const response = await fetch(`${API_URL}/acronyms`);
      const data = await response.json();
      
      if (data.success) {
        setAcronyms(data.data);
      } else {
        setError('Failed to load acronyms');
      }
    } catch (error) {
      console.error('Error loading acronyms:', error);
      setError('Failed to connect to server');
    }
  };

  const handleGetAcronym = async () => {
    if (!acronym.trim()) {
      alert('Please enter an acronym');
      return;
    }

    setLoading(true);
    setError('');
    
    try {
      const response = await fetch(`${API_URL}/acronym/${acronym.toUpperCase()}`);
      const data = await response.json();
      
      if (data.success) {
        setFullForm(data.data.fullform);
      } else {
        setFullForm(data.message || 'Acronym not found in database');
      }
    } catch (error) {
      console.error('Error fetching acronym:', error);
      setFullForm('Error connecting to server');
    }
    
    setLoading(false);
  };

  const handleShowFullForm = () => {
    if (fullForm) {
      alert(`Full Form: ${fullForm}`);
    } else {
      alert('Please get an acronym first');
    }
  };

  const handleAddSampleData = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/seed`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        }
      });
      
      const data = await response.json();
      
      if (data.success) {
        alert(`Successfully added ${data.count} sample acronyms!`);
        loadAcronyms();
      } else {
        alert('Failed to add sample data');
      }
    } catch (error) {
      console.error('Error adding sample data:', error);
      alert('Error connecting to server');
    }
    setLoading(false);
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleGetAcronym();
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="bg-blue-600 text-white rounded-t-3xl p-6 shadow-lg">
          <h1 className="text-4xl font-bold text-center">
            Task 4 → Tell me the Full Form
          </h1>
        </div>

        {/* Error Message */}
        {error && (
          <div className="mt-4 bg-red-50 border-l-4 border-red-400 p-4 rounded-lg">
            <p className="text-red-700">{error}</p>
          </div>
        )}

        <div className="grid md:grid-cols-2 gap-8 mt-8">
          {/* Left Panel - Input Section */}
          <div className="bg-white rounded-2xl shadow-xl p-8 border-2 border-gray-200">
            <div className="space-y-6">
              <button
                onClick={handleGetAcronym}
                disabled={loading}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-4 px-6 rounded-xl transition duration-200 shadow-md disabled:bg-blue-400 disabled:cursor-not-allowed"
              >
                {loading ? 'Loading...' : 'Get the acronym'}
              </button>

              <input
                type="text"
                value={acronym}
                onChange={(e) => setAcronym(e.target.value.toUpperCase())}
                onKeyPress={handleKeyPress}
                placeholder="Enter acronym (e.g., RAM)"
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-blue-500 text-lg"
              />

              <button
                onClick={handleShowFullForm}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-4 px-6 rounded-xl transition duration-200 shadow-md"
              >
                Show the full form
              </button>

              <div className="min-h-[80px] px-4 py-3 border-2 border-gray-300 rounded-lg bg-gray-50 flex items-center justify-center">
                {loading ? (
                  <div className="text-gray-500 italic">Loading...</div>
                ) : fullForm ? (
                  <div className="text-lg font-medium text-gray-800">{fullForm}</div>
                ) : (
                  <div className="text-gray-400 italic">Full form will appear here</div>
                )}
              </div>

              {/* Add Sample Data Button */}
              <button
                onClick={handleAddSampleData}
                disabled={loading}
                className="w-full bg-green-600 hover:bg-green-700 text-white font-semibold py-3 px-6 rounded-xl transition duration-200 shadow-md text-sm disabled:bg-green-400 disabled:cursor-not-allowed"
              >
                Add Sample Data to Firebase
              </button>
            </div>
          </div>

          {/* Right Panel - Table */}
          <div className="bg-white rounded-2xl shadow-xl overflow-hidden border-2 border-gray-200">
            <div className="bg-blue-600 text-white p-4">
              <h2 className="text-2xl font-bold text-center">Acronym Database</h2>
            </div>
            
            <div className="overflow-x-auto max-h-[500px] overflow-y-auto">
              <table className="w-full">
                <thead className="bg-gray-100 sticky top-0">
                  <tr>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700 border-b-2">
                      id
                    </th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700 border-b-2">
                      acronym
                    </th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700 border-b-2">
                      fullform
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {acronyms.length > 0 ? (
                    acronyms.map((item) => (
                      <tr key={item.id} className="border-b hover:bg-gray-50">
                        <td className="px-6 py-4 text-sm text-gray-900">{item.id}</td>
                        <td className="px-6 py-4 text-sm font-medium text-gray-900">
                          {item.acronym}
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-700">
                          {item.fullform}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="3" className="px-6 py-8 text-center text-gray-500 italic">
                        {loading ? 'Loading acronyms...' : 'No acronyms in database. Click "Add Sample Data" to populate.'}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Instructions */}
        <div className="mt-8 bg-blue-50 border-l-4 border-blue-400 p-6 rounded-lg">
          <h3 className="text-lg font-semibold text-blue-800 mb-2">How to Use:</h3>
          <ul className="list-disc list-inside space-y-2 text-blue-700">
            <li>Enter an acronym in the input field (e.g., RAM, CPU, GPU)</li>
            <li>Click "Get the acronym" or press Enter to search</li>
            <li>The full form will appear in the box below</li>
            <li>Click "Show the full form" to display it in an alert</li>
            <li>View all available acronyms in the table on the right</li>
          </ul>
        </div>
      </div>
    </div>
  );
}