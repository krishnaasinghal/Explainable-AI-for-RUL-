import React from 'react';
import { AlertTriangle } from 'lucide-react';

export const ErrorMessage: React.FC<{ message: string }> = ({ message }) => {
  return (
    <div className="flex flex-col items-center justify-center p-8 text-red-400 bg-red-950/20 rounded-lg border border-red-900/50">
      <AlertTriangle className="w-8 h-8 mb-2" />
      <p>{message}</p>
    </div>
  );
};
export default ErrorMessage;
