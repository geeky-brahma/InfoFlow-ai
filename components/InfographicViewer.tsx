import React, { useEffect, useRef } from 'react';

interface InfographicViewerProps {
  htmlContent: string;
}

const InfographicViewer: React.FC<InfographicViewerProps> = ({ htmlContent }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const shadowRootRef = useRef<ShadowRoot | null>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    // Create shadow root if it doesn't exist
    if (!shadowRootRef.current) {
      shadowRootRef.current = containerRef.current.attachShadow({ mode: 'open' });
    }

    // Write content to shadow root
    if (shadowRootRef.current) {
      shadowRootRef.current.innerHTML = `
        <style>
          :host {
            display: block;
            width: 100%;
            overflow-x: hidden;
            background-color: white;
            border-radius: 0.75rem;
            box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
          }
        </style>
        ${htmlContent}
      `;
    }
  }, [htmlContent]);

  return <div ref={containerRef} className="w-full h-full min-h-[600px]" />;
};

export default InfographicViewer;
