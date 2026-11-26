import React from 'react';
import { Loader2 } from 'lucide-react';

export const LoadingSpinner: React.FC = () => {
  return (
    <div className="flex items-center justify-center p-8 w-full h-full">
      <Loader2 className="w-8 h-8 text-cyan-500 animate-spin" />
    </div>
  );
};
export default LoadingSpinner;
