import React from 'react';
import { Brain } from 'lucide-react';

const LoadingSpinner = () => {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-white to-purple-50">
      <div className="text-center">
        <div className="animate-spin mb-4">
          <Brain className="w-16 h-16 text-blue-600 mx-auto" />
        </div>
        <p className="text-xl text-gray-600">Loading your career insights...</p>
      </div>
    </div>
  );
};

export default LoadingSpinner;