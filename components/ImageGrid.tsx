import React from 'react';
import { ImageResult } from '../types';

interface ImageGridProps {
  images: ImageResult[];
  onImageClick: (image: ImageResult) => void;
}

const ImageGrid: React.FC<ImageGridProps> = ({ images, onImageClick }) => {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
      {images.map((image) => (
        <div
          key={image.id}
          className="aspect-[9/16] bg-slate-200 rounded-lg overflow-hidden cursor-pointer group relative transition-transform duration-300 ease-in-out hover:scale-105"
          onClick={() => onImageClick(image)}
        >
          <img
            src={`data:image/jpeg;base64,${image.base64}`}
            alt="Generated wallpaper"
            className="w-full h-full object-cover transition-opacity duration-300 group-hover:opacity-80"
          />
          <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-40 transition-all duration-300 flex items-center justify-center">
            <p className="text-white text-lg font-bold opacity-0 group-hover:opacity-100 transition-opacity duration-300">View</p>
          </div>
        </div>
      ))}
    </div>
  );
};

export default ImageGrid;