import React, { useCallback } from 'react';
import { Upload, FileText, X } from 'lucide-react';

interface DropZoneProps {
  files: File[];
  onFilesAdded: (files: File[]) => void;
  onFileRemove: (index: number) => void;
  disabled?: boolean;
}

const DropZone: React.FC<DropZoneProps> = ({ files, onFilesAdded, onFileRemove, disabled }) => {
  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (disabled) return;

    const droppedFiles = Array.from(e.dataTransfer.files).filter(
      (file: File) => file.type === 'application/pdf' || file.type === 'text/plain'
    );
    
    if (droppedFiles.length > 0) {
      onFilesAdded(droppedFiles);
    } else {
      alert("Only PDF and TXT files are currently supported for direct text extraction.");
    }
  }, [onFilesAdded, disabled]);

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && !disabled) {
      const selectedFiles = Array.from(e.target.files).filter(
         (file: File) => file.type === 'application/pdf' || file.type === 'text/plain'
      );
      onFilesAdded(selectedFiles);
    }
  };

  return (
    <div className="w-full">
      <div
        onDragOver={handleDragOver}
        onDrop={handleDrop}
        className={`border-2 border-dashed rounded-xl p-8 transition-colors text-center ${
          disabled ? 'opacity-50 cursor-not-allowed border-gray-300' : 'border-indigo-300 hover:border-indigo-500 hover:bg-indigo-50 cursor-pointer'
        }`}
      >
        <input
          type="file"
          id="fileInput"
          multiple
          accept=".pdf,.txt"
          onChange={handleFileInput}
          className="hidden"
          disabled={disabled}
        />
        <label htmlFor="fileInput" className="cursor-pointer flex flex-col items-center">
          <div className="bg-indigo-100 p-3 rounded-full mb-3">
            <Upload className="w-6 h-6 text-indigo-600" />
          </div>
          <p className="text-gray-700 font-medium">Click to upload or drag & drop</p>
          <p className="text-gray-500 text-sm mt-1">PDF or TXT files supported</p>
        </label>
      </div>

      {files.length > 0 && (
        <div className="mt-4 space-y-2">
          {files.map((file, index) => (
            <div key={`${file.name}-${index}`} className="flex items-center justify-between bg-white p-3 rounded-lg border border-gray-200 shadow-sm">
              <div className="flex items-center gap-3">
                <FileText className="w-5 h-5 text-indigo-500" />
                <span className="text-sm text-gray-700 truncate max-w-xs">{file.name}</span>
                <span className="text-xs text-gray-400">({(file.size / 1024).toFixed(1)} KB)</span>
              </div>
              {!disabled && (
                <button
                  onClick={() => onFileRemove(index)}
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

export default DropZone;