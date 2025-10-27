import React, { useCallback, useEffect, useState } from 'react';
import { ImageResult } from '../types';
import { DownloadIcon, MagicWandIcon, CloseIcon } from './icons';
import { editWallpaper } from '../services/geminiService';
import LoadingSpinner from './LoadingSpinner';

interface FullScreenViewProps {
  image: ImageResult;
  onClose: () => void;
  onImageUpdate: (imageId: string, newBase64: string) => void;
}

const FullScreenView: React.FC<FullScreenViewProps> = ({ image, onClose, onImageUpdate }) => {
  const [currentImage, setCurrentImage] = useState(image);
  const [editPrompt, setEditPrompt] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [error, setError] = useState('');

  const handleDownload = () => {
    const link = document.createElement('a');
    link.href = `data:image/jpeg;base64,${currentImage.base64}`;
    link.download = `wallmuse-${currentImage.id.substring(0, 8)}.jpeg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleEdit = async () => {
    if (!editPrompt) return;
    setIsEditing(true);
    setError('');
    try {
        const newBase64 = await editWallpaper(currentImage.base64, editPrompt);
        const updatedImage = { ...currentImage, base64: newBase64 };
        setCurrentImage(updatedImage);
        onImageUpdate(currentImage.id, newBase64);
        setEditPrompt('');
    } catch (err) {
        setError('Could not edit the image. Please try again.');
    } finally {
        setIsEditing(false);
    }
  };

  const handleKeyDown = useCallback((event: KeyboardEvent) => {
    if (event.key === 'Escape') onClose();
  }, [onClose]);

  useEffect(() => {
    document.addEventListener('keydown', handleKeyDown);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'auto';
    };
  }, [handleKeyDown]);

  return (
    <div className="fixed inset-0 bg-black bg-opacity-80 flex flex-col items-center justify-center z-50 p-4 animate-fade-in" onClick={onClose}>
      <div className="relative w-full h-full max-w-md max-h-[70vh] sm:max-h-[85vh] flex items-center justify-center" onClick={(e) => e.stopPropagation()}>
        {isEditing && <div className="absolute inset-0 bg-black/70 flex items-center justify-center rounded-lg z-20"><LoadingSpinner/></div>}
        <img
          src={`data:image/jpeg;base64,${currentImage.base64}`}
          alt="Full screen wallpaper"
          className="max-w-full max-h-full object-contain rounded-lg shadow-2xl"
        />
      </div>

      <div className="w-full max-w-md mt-4 flex flex-col gap-3" onClick={(e) => e.stopPropagation()}>
        {error && <p className="text-red-400 text-center text-sm">{error}</p>}
        <div className="flex items-center w-full bg-slate-700/50 rounded-full border border-slate-600 focus-within:border-blue-400 focus-within:ring-2 focus-within:ring-blue-400/50 transition-all backdrop-blur-sm">
            <input 
                type="text" 
                value={editPrompt}
                onChange={e => setEditPrompt(e.target.value)}
                placeholder="Describe an edit... (e.g., 'add a cat')"
                className="w-full bg-transparent p-3 text-white placeholder-slate-300 focus:outline-none rounded-l-full"
                disabled={isEditing}
            />
            <button onClick={handleEdit} disabled={!editPrompt || isEditing} className="p-3 text-white disabled:opacity-50 hover:text-blue-300 transition-colors">
                <MagicWandIcon className="h-5 w-5" />
            </button>
        </div>
        <div className="flex justify-center space-x-4">
            <button onClick={handleDownload} className="flex items-center space-x-2 bg-white/20 hover:bg-white/30 text-white font-semibold py-2 px-4 rounded-full backdrop-blur-md transition-all">
                <DownloadIcon className="h-5 w-5" />
                <span>Download</span>
            </button>
        </div>
      </div>

       <button onClick={onClose} aria-label="Close" className="absolute top-4 right-4 text-white bg-black/30 hover:bg-black/50 rounded-full p-2 transition-colors">
            <CloseIcon className="h-6 w-6" />
        </button>
    </div>
  );
};

export default FullScreenView;