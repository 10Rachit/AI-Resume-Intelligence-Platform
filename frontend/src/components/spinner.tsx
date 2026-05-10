import React from 'react';

export const Spinner: React.FC = () => (
  <div className="flex items-center justify-center py-4">
    <div className="h-5 w-5 border-2 border-primary-500 border-t-transparent rounded-full animate-spin" />
  </div>
);