import React, { useState } from 'react';
import { Link, Plus, X } from 'lucide-react';

interface UrlInputProps {
  urls: string[];
  onAddUrl: (url: string) => void;
  onRemoveUrl: (index: number) => void;
  disabled?: boolean;
}

const UrlInput: React.FC<UrlInputProps> = ({ urls, onAddUrl, onRemoveUrl, disabled }) => {
  const [inputValue, setInputValue] = useState('');

  const handleAdd = () => {
    if (!inputValue.trim()) return;
    try {
      new URL(inputValue); // Validate URL
      onAddUrl(inputValue.trim());
      setInputValue('');
    } catch (e) {
      alert("Please enter a valid URL (e.g., https://example.com)");
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleAdd();
    }
  };

  return (
    <div className="w-full">
      <div className="flex gap-2">
        <div className="relative flex-1">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Link className="h-5 w-5 text-gray-400" />
          </div>
          <input
            type="url"
            className="block w-full pl-10 pr-3 py-2.5 border border-gray-300 rounded-lg leading-5 bg-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
            placeholder="Paste a website URL here..."
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={handleKeyDown}
            disabled={disabled}
          />
        </div>
        <button
          onClick={handleAdd}
          disabled={disabled || !inputValue.trim()}
          className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-lg shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 disabled:bg-gray-300 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
        >
          <Plus className="w-5 h-5" />
        </button>
      </div>

      {urls.length > 0 && (
        <div className="mt-3 space-y-2">
          {urls.map((url, index) => (
            <div key={index} className="flex items-center justify-between bg-white p-2.5 rounded-md border border-gray-200 text-sm">
              <span className="truncate text-gray-600 flex-1 mr-2">{url}</span>
              {!disabled && (
                <button
                  onClick={() => onRemoveUrl(index)}
                  className="text-gray-400 hover:text-red-500 transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default UrlInput;
