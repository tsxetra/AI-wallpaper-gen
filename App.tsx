import React, { useState, useCallback, FormEvent, useEffect } from 'react';
import { generateWallpapers } from './services/geminiService';
import { ImageResult, AspectRatio } from './types';
import ImageGrid from './components/ImageGrid';
import FullScreenView from './components/FullScreenView';
import LoadingSpinner from './components/LoadingSpinner';
import { GenerateIcon, MicrophoneIcon } from './components/icons';
import { useSpeechRecognition } from './hooks/useSpeechRecognition';

const AspectRatioSelector: React.FC<{ value: AspectRatio; onChange: (value: AspectRatio) => void }> = ({ value, onChange }) => {
    const ratios: AspectRatio[] = ["9:16", "16:9", "1:1", "4:3", "3:4"];
    return (
        <div className="flex items-center bg-white/80 rounded-full border border-slate-300 p-1 shadow-sm">
            {ratios.map(ratio => (
                <button
                    key={ratio}
                    onClick={() => onChange(ratio)}
                    className={`px-3 py-1 text-xs sm:text-sm font-medium rounded-full transition-colors ${
                        value === ratio ? 'bg-blue-600 text-white' : 'text-slate-600 hover:bg-slate-200'
                    }`}
                >
                    {ratio}
                </button>
            ))}
        </div>
    );
};


const App: React.FC = () => {
  const [prompt, setPrompt] = useState<string>('');
  const [images, setImages] = useState<ImageResult[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedImage, setSelectedImage] = useState<ImageResult | null>(null);
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>('9:16');
  
  const {
    transcript,
    isListening,
    startListening,
    stopListening,
    hasRecognitionSupport,
    error: speechError,
  } = useSpeechRecognition();

  useEffect(() => {
      setPrompt(transcript);
  }, [transcript]);

  const handleGenerate = useCallback(async (currentPrompt: string) => {
    if (!currentPrompt) {
      setError("Please enter a vibe to generate a wallpaper.");
      return;
    }
    setIsLoading(true);
    setError(null);
    setImages([]);

    try {
      const base64Images = await generateWallpapers(currentPrompt, aspectRatio);
      const imageResults = base64Images.map(base64 => ({
        id: crypto.randomUUID(),
        base64
      }));
      setImages(imageResults);
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("An unexpected error occurred.");
      }
    } finally {
      setIsLoading(false);
    }
  }, [aspectRatio]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    handleGenerate(prompt);
  };
  
  const handleImageUpdate = (imageId: string, newBase64: string) => {
    setImages(prevImages =>
      prevImages.map(img =>
        img.id === imageId ? { ...img, base64: newBase64 } : img
      )
    );
  };

  const WelcomeScreen = () => (
    <div className="text-center pt-16 sm:pt-24 text-slate-500">
      <h2 className="text-3xl font-bold text-slate-800 mb-2">Wallpaper Generator</h2>
      <p>Describe your vibe, and let AI create your next wallpaper.</p>
      <p className="mt-4 text-sm">e.g., "enchanted forest at twilight", "retro 80s synthwave sunset", or "cozy cyberpunk ramen shop"</p>
    </div>
  );

  return (
    <div className="bg-slate-100 text-slate-800 min-h-screen font-sans">
      <main className="container mx-auto p-4 pb-32 sm:pb-40">
        <header className="text-center mb-6">
          <h1 className="text-4xl sm:text-5xl font-bold text-blue-600">
            Wall Muse
          </h1>
        </header>

        {speechError && <div className="text-center text-yellow-800 bg-yellow-100 p-3 rounded-lg my-4 border border-yellow-200 text-sm">{speechError}</div>}

        {isLoading ? (
          <div className="flex justify-center pt-16"><LoadingSpinner /></div>
        ) : error ? (
          <div className="text-center text-red-600 bg-red-100 p-4 rounded-lg mt-4 border border-red-200">{error}</div>
        ) : images.length > 0 ? (
          <ImageGrid images={images} onImageClick={setSelectedImage} />
        ) : (
          <WelcomeScreen />
        )}
      </main>

      <footer className="fixed bottom-0 left-0 right-0 bg-slate-100/80 backdrop-blur-sm border-t border-slate-200 p-3 sm:p-4">
        <div className="container mx-auto max-w-3xl">
          <form onSubmit={handleSubmit} className="flex flex-col gap-3">
            <div className="flex items-center w-full bg-white rounded-full border border-slate-300 focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-500/50 transition-all shadow-sm">
              <input
                type="text"
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="Type or say your vibe... (e.g., rainy cyberpunk)"
                className="w-full bg-transparent pl-4 pr-2 py-3 sm:p-4 text-slate-800 placeholder-slate-400 focus:outline-none rounded-l-full"
                disabled={isLoading}
              />
              {hasRecognitionSupport && (
                <button
                    type="button"
                    onClick={() => isListening ? stopListening() : startListening()}
                    className="p-2 text-slate-500 hover:text-blue-600 transition-colors"
                    aria-label={isListening ? 'Stop listening' : 'Start listening'}
                    disabled={isLoading}
                >
                    <MicrophoneIcon className={`h-6 w-6 ${isListening ? 'text-red-500 animate-pulse-mic' : ''}`} />
                </button>
              )}
              <button
                type="submit"
                disabled={isLoading || !prompt}
                className="m-1.5 p-2 bg-blue-600 text-white rounded-full disabled:opacity-50 disabled:cursor-not-allowed hover:bg-blue-700 transition-all transform hover:scale-105"
                aria-label="Generate images"
              >
                <GenerateIcon className="h-6 w-6" />
              </button>
            </div>
             <div className="flex justify-center">
                <AspectRatioSelector value={aspectRatio} onChange={setAspectRatio} />
            </div>
          </form>
        </div>
      </footer>

      {selectedImage && (
        <FullScreenView
          image={selectedImage}
          onClose={() => setSelectedImage(null)}
          onImageUpdate={handleImageUpdate}
        />
      )}
    </div>
  );
};

export default App;