import React, { useCallback, useState } from 'react';
import { UploadCloud, FileText, X, AlertCircle } from 'lucide-react';
import { FileData, UploadStatus } from '../types';
import { MAX_FILE_SIZE_MB } from '../constants';

interface FileUploaderProps {
  onFileSelect: (fileData: FileData) => void;
  onReset: () => void;
  status: UploadStatus;
  file: FileData | null;
}

export const FileUploader: React.FC<FileUploaderProps> = ({ onFileSelect, onReset, status, file }) => {
  const [dragActive, setDragActive] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  }, []);

  const processFile = useCallback((file: File) => {
    setError(null);
    
    if (file.type !== 'application/pdf') {
      setError('Only PDF files are supported.');
      return;
    }

    if (file.size > MAX_FILE_SIZE_MB * 1024 * 1024) {
      setError(`File size must be less than ${MAX_FILE_SIZE_MB}MB.`);
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const result = e.target?.result as string;
      // Extract base64 part
      const base64 = result.split(',')[1];
      onFileSelect({
        name: file.name,
        size: file.size,
        type: file.type,
        base64: base64
      });
    };
    reader.onerror = () => setError("Failed to read file.");
    reader.readAsDataURL(file);
  }, [onFileSelect]);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  }, [processFile]);

  const handleChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  }, [processFile]);

  if (file) {
    return (
      <div className="w-full p-4 bg-white rounded-xl border border-indigo-100 shadow-sm flex items-center justify-between animate-fade-in">
        <div className="flex items-center space-x-4 overflow-hidden">
          <div className="bg-indigo-50 p-3 rounded-lg">
            <FileText className="w-6 h-6 text-primary" />
          </div>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-gray-900 truncate">{file.name}</p>
            <p className="text-xs text-gray-500">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
          </div>
        </div>
        <button 
          onClick={onReset}
          className="p-2 hover:bg-red-50 text-gray-400 hover:text-red-500 rounded-full transition-colors"
          title="Remove file"
        >
          <X className="w-5 h-5" />
        </button>
      </div>
    );
  }

  return (
    <div className="w-full">
      <div 
        className={`
          relative flex flex-col items-center justify-center w-full h-48 rounded-xl border-2 border-dashed transition-all duration-200 ease-in-out
          ${dragActive ? 'border-primary bg-indigo-50/50' : 'border-gray-200 bg-gray-50 hover:bg-gray-100/50 hover:border-gray-300'}
          ${error ? 'border-red-300 bg-red-50' : ''}
        `}
        onDragEnter={handleDrag} 
        onDragLeave={handleDrag} 
        onDragOver={handleDrag} 
        onDrop={handleDrop}
      >
        <input 
          type="file" 
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10" 
          onChange={handleChange}
          accept="application/pdf"
        />
        
        <div className="text-center space-y-3 pointer-events-none">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-white shadow-sm">
            {error ? <AlertCircle className="w-6 h-6 text-red-500" /> : <UploadCloud className="w-6 h-6 text-primary" />}
          </div>
          <div className="space-y-1">
            <p className="text-sm font-medium text-gray-900">
              {error ? <span className="text-red-600">{error}</span> : "Click to upload or drag and drop"}
            </p>
            <p className="text-xs text-gray-500">
              PDF (Max {MAX_FILE_SIZE_MB}MB)
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};