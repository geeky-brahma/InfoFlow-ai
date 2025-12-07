import React, { useState } from 'react';
import { Sparkles, ArrowRight, Activity, FileCheck, BrainCircuit, PenTool } from 'lucide-react';
import DropZone from './components/DropZone';
import UrlInput from './components/UrlInput';
import InfographicViewer from './components/InfographicViewer';
import InfographicChat from './components/InfographicChat';
import { ProcessingStatus } from './types';
import { extractTextFromFile } from './services/fileProcessing';
import { generateInfographicHtml } from './services/gemini';

const App: React.FC = () => {
  const [files, setFiles] = useState<File[]>([]);
  const [urls, setUrls] = useState<string[]>([]);
  const [prompt, setPrompt] = useState('');
  const [status, setStatus] = useState<ProcessingStatus>(ProcessingStatus.IDLE);
  const [generatedHtml, setGeneratedHtml] = useState<string | null>(null);
  const [sourceText, setSourceText] = useState<string>('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleGenerate = async () => {
    if (files.length === 0 && urls.length === 0 && !prompt.trim()) {
      setErrorMsg("Please provide at least one file, URL, or text prompt.");
      return;
    }

    try {
      setErrorMsg(null);
      setStatus(ProcessingStatus.EXTRACTING);

      // 1. Extract Text
      let allText = "";
      if (files.length > 0) {
        const fileResults = await Promise.all(files.map(extractTextFromFile));
        allText = fileResults.map(f => `File: ${f.file.name}\n${f.content}`).join('\n\n');
      }
      
      // Store complete context for the chat
      const context = `
        ${allText}
        ${urls.length > 0 ? `URLs: ${urls.join(', ')}` : ''}
        ${prompt ? `User Prompt: ${prompt}` : ''}
      `;
      setSourceText(context);

      // 2. Analyze & Generate
      setStatus(ProcessingStatus.ANALYZING);
      await new Promise(r => setTimeout(r, 800)); 
      
      setStatus(ProcessingStatus.GENERATING);
      const html = await generateInfographicHtml(allText, urls, prompt);
      
      setGeneratedHtml(html);
      setStatus(ProcessingStatus.COMPLETED);
    } catch (err: any) {
      console.error(err);
      setStatus(ProcessingStatus.ERROR);
      setErrorMsg(err.message || "An unexpected error occurred.");
    }
  };

  const reset = () => {
    setFiles([]);
    setUrls([]);
    setPrompt('');
    setGeneratedHtml(null);
    setSourceText('');
    setStatus(ProcessingStatus.IDLE);
    setErrorMsg(null);
  };

  const handlePrint = () => {
    if (!generatedHtml) return;
    
    // Create a new window for printing the specific content
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      alert("Please allow popups to print the infographic.");
      return;
    }

    const printContent = `
      <!DOCTYPE html>
      <html lang="en">
        <head>
          <meta charset="UTF-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Infographic Print View</title>
          <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=Patrick+Hand&family=Permanent+Marker&family=Kalam:wght@300;400;700&display=swap" rel="stylesheet">
          <style>
            body { 
              margin: 0; 
              padding: 20px; 
              font-family: 'Inter', sans-serif;
              background-color: white;
            }
            /* Force background graphics to show up in print */
            * {
              -webkit-print-color-adjust: exact !important;
              print-color-adjust: exact !important;
              color-adjust: exact !important;
            }
            @page {
              margin: 0.5cm;
            }
          </style>
        </head>
        <body>
          ${generatedHtml}
          <script>
            // Wait for fonts to load before printing
            document.fonts.ready.then(() => {
              setTimeout(() => {
                window.focus();
                window.print();
              }, 800);
            });
          </script>
        </body>
      </html>
    `;

    printWindow.document.write(printContent);
    printWindow.document.close();
  };

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 pb-20 font-['Inter']">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-2">
              <div className="bg-indigo-600 p-2 rounded-lg">
                <Sparkles className="w-5 h-5 text-white" />
              </div>
              <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-purple-600">
                InfoFlow AI
              </h1>
            </div>
            {status === ProcessingStatus.COMPLETED && (
              <button
                onClick={reset}
                className="text-sm font-medium text-gray-600 hover:text-indigo-600 transition-colors"
              >
                Create New
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Input Section - Only show if not completed or generating */}
        {status !== ProcessingStatus.COMPLETED && (
          <div className={`transition-all duration-500 ${status !== ProcessingStatus.IDLE ? 'opacity-50 pointer-events-none' : ''}`}>
            <div className="max-w-3xl mx-auto space-y-8">
              <div className="text-center space-y-2">
                <h2 className="text-3xl font-bold text-gray-900">Turn complexity into clarity.</h2>
                <p className="text-lg text-gray-500">Upload documents, paste links, or type a topic to generate an interactive infographic.</p>
              </div>

              <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
                <div className="p-6 space-y-6">
                  {/* Files */}
                  <div className="space-y-3">
                    <label className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                      <FileCheck className="w-4 h-4 text-indigo-500" /> Source Documents
                    </label>
                    <DropZone
                      files={files}
                      onFilesAdded={(newFiles) => setFiles(prev => [...prev, ...newFiles])}
                      onFileRemove={(index) => setFiles(prev => prev.filter((_, i) => i !== index))}
                      disabled={status !== ProcessingStatus.IDLE}
                    />
                  </div>

                  {/* URLs */}
                  <div className="space-y-3">
                    <label className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                      <BrainCircuit className="w-4 h-4 text-pink-500" /> Web Sources
                    </label>
                    <UrlInput
                      urls={urls}
                      onAddUrl={(url) => setUrls(prev => [...prev, url])}
                      onRemoveUrl={(index) => setUrls(prev => prev.filter((_, i) => i !== index))}
                      disabled={status !== ProcessingStatus.IDLE}
                    />
                  </div>

                  {/* Prompt */}
                  <div className="space-y-3">
                    <label className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                      <PenTool className="w-4 h-4 text-emerald-500" /> Custom Instructions (Optional)
                    </label>
                    <textarea
                      value={prompt}
                      onChange={(e) => setPrompt(e.target.value)}
                      placeholder="E.g., 'Summarize this for a 5th grader' or 'Focus on the timeline of events'"
                      className="block w-full rounded-lg border-gray-300 border p-3 focus:ring-indigo-500 focus:border-indigo-500 shadow-sm sm:text-sm resize-none h-24 bg-white text-gray-900 placeholder-gray-500"
                      disabled={status !== ProcessingStatus.IDLE}
                    />
                  </div>
                </div>

                {/* Footer Action */}
                <div className="bg-gray-50 px-6 py-4 flex justify-between items-center border-t border-gray-100">
                  <div className="text-sm text-gray-500">
                    {files.length} files, {urls.length} links selected
                  </div>
                  <button
                    onClick={handleGenerate}
                    disabled={status !== ProcessingStatus.IDLE}
                    className="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-xl shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:bg-gray-400 disabled:cursor-not-allowed transition-all transform active:scale-95"
                  >
                    {status === ProcessingStatus.IDLE ? (
                      <>Generate Infographic <ArrowRight className="ml-2 w-5 h-5" /></>
                    ) : (
                      <>Processing...</>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Loading State Overlay */}
        {status !== ProcessingStatus.IDLE && status !== ProcessingStatus.COMPLETED && status !== ProcessingStatus.ERROR && (
          <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-white/80 backdrop-blur-sm">
            <div className="w-full max-w-md p-8 bg-white rounded-2xl shadow-xl border border-gray-100 text-center space-y-6">
              <div className="relative w-20 h-20 mx-auto">
                <div className="absolute inset-0 border-4 border-gray-100 rounded-full"></div>
                <div className="absolute inset-0 border-4 border-indigo-600 rounded-full border-t-transparent animate-spin"></div>
                <Activity className="absolute inset-0 m-auto text-indigo-600 w-8 h-8 animate-pulse" />
              </div>
              <div className="space-y-2">
                <h3 className="text-xl font-bold text-gray-900">Creating your visual story</h3>
                <p className="text-gray-500">
                  {status === ProcessingStatus.EXTRACTING && "Reading documents..."}
                  {status === ProcessingStatus.ANALYZING && "Analyzing patterns and key points..."}
                  {status === ProcessingStatus.GENERATING && "Designing infographic layout..."}
                </p>
              </div>
              <div className="w-full bg-gray-100 rounded-full h-2 overflow-hidden">
                <div 
                  className="h-full bg-indigo-600 transition-all duration-1000 ease-out"
                  style={{
                    width: status === ProcessingStatus.EXTRACTING ? '30%' : 
                           status === ProcessingStatus.ANALYZING ? '60%' : '90%'
                  }}
                />
              </div>
            </div>
          </div>
        )}

        {/* Error State */}
        {status === ProcessingStatus.ERROR && (
           <div className="max-w-2xl mx-auto mt-8 p-6 bg-red-50 border border-red-200 rounded-xl text-center">
             <h3 className="text-lg font-bold text-red-800 mb-2">Oops! Something went wrong.</h3>
             <p className="text-red-600 mb-4">{errorMsg}</p>
             <button onClick={reset} className="text-indigo-600 font-medium hover:underline">Try again</button>
           </div>
        )}

        {/* Result View */}
        {status === ProcessingStatus.COMPLETED && generatedHtml && (
          <div className="animate-in fade-in slide-in-from-bottom-8 duration-700">
            <div className="flex justify-between items-center mb-6">
               <h2 className="text-2xl font-bold text-gray-900">Your Infographic</h2>
               <div className="flex gap-2">
                 <button onClick={handlePrint} className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50">
                   Print / PDF
                 </button>
                 <button onClick={reset} className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700">
                   Start Over
                 </button>
               </div>
            </div>
            
            <InfographicViewer htmlContent={generatedHtml} />
            <InfographicChat sourceText={sourceText} />
          </div>
        )}

      </main>
    </div>
  );
};

export default App;