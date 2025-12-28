
import React from 'react';
import { MediaType, MediaFile } from '../types';

interface MediaUploaderProps {
  onMediaSelect: (media: MediaFile) => void;
  disabled?: boolean;
}

export const MediaUploader: React.FC<MediaUploaderProps> = ({ onMediaSelect, disabled }) => {
  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const type = file.type.startsWith('image/') ? MediaType.IMAGE : MediaType.VIDEO;
    
    // File size safety check (approx 25MB for browser base64 comfort)
    if (file.size > 25 * 1024 * 1024) {
      alert("File is too large. Please select a file smaller than 25MB for this demo.");
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      const base64 = (reader.result as string).split(',')[1];
      onMediaSelect({
        file,
        previewUrl: URL.createObjectURL(file),
        type,
        base64
      });
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="w-full">
      <label 
        className={`flex flex-col items-center justify-center w-full h-64 border-2 border-dashed rounded-2xl cursor-pointer transition-all
          ${disabled ? 'opacity-50 cursor-not-allowed border-slate-700' : 'border-slate-700 hover:border-indigo-500 bg-slate-900/50 hover:bg-slate-900'}
        `}
      >
        <div className="flex flex-col items-center justify-center pt-5 pb-6">
          <svg className="w-12 h-12 mb-4 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
          </svg>
          <p className="mb-2 text-sm text-slate-300">
            <span className="font-semibold">Click to upload</span> or drag and drop
          </p>
          <p className="text-xs text-slate-500">Supports Images (JPG, PNG) and Videos (MP4, WebM)</p>
        </div>
        <input 
          type="file" 
          className="hidden" 
          accept="image/*,video/*" 
          onChange={handleFileChange}
          disabled={disabled}
        />
      </label>
    </div>
  );
};
