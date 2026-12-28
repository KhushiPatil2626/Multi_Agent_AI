import { useEffect, useMemo, useRef, useState } from 'react';
import { RiCloseLine, RiCodeSSlashLine, RiFileTextLine, RiImageLine, RiPresentationLine, RiDownloadLine, RiFileCopyLine, RiCheckLine, RiFolderLine, RiEyeLine } from 'react-icons/ri';
import { HiOutlineSparkles } from 'react-icons/hi2';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';

const getFileExtension = (filename = '') => filename.split('.').pop()?.toLowerCase();
const getPreviewHtmlFile = (files) => (
  files.find((file) => /(?:^|\/)(?:preview|live-preview|demo)\.html?$/i.test(file.name || ''))
  || files.find((file) => getFileExtension(file.name) === 'html')
);
const getReferencedFilename = (reference = '') => (
  reference.split(/[?#]/)[0].replace(/\\/g, '/').split('/').filter(Boolean).pop()?.toLowerCase()
);

const createPreviewDocument = (artifact) => {
  const files = Array.isArray(artifact?.files) ? artifact.files : [];
  const htmlFile = getPreviewHtmlFile(files);
  if (!htmlFile || typeof htmlFile.content !== 'string') return null;
  const hasDedicatedPreview = /(?:^|\/)(?:preview|live-preview|demo)\.html?$/i.test(htmlFile.name || '');
  const hasReactSource = files.some((file) => ['jsx', 'tsx'].includes(getFileExtension(file.name)));
  if (hasReactSource && !hasDedicatedPreview) return null;

  const document = new DOMParser().parseFromString(htmlFile.content, 'text/html');
  const cssFiles = files.filter((file) => getFileExtension(file.name) === 'css');
  const jsFiles = files.filter((file) => getFileExtension(file.name) === 'js');
  const usedCssFiles = new Set();
  const usedJsFiles = new Set();
  const findFile = (reference, candidates) => {
    const filename = getReferencedFilename(reference);
    return candidates.find((file) => getReferencedFilename(file.name) === filename);
  };

  document.querySelectorAll('link[rel~="stylesheet"][href]').forEach((link) => {
    const file = findFile(link.getAttribute('href'), cssFiles);
    if (file) {
      const style = document.createElement('style');
      style.textContent = file.content || '';
      link.replaceWith(style);
      usedCssFiles.add(file);
    } else {
      link.remove();
    }
  });

  cssFiles.filter((file) => !hasDedicatedPreview && !usedCssFiles.has(file)).forEach((file) => {
    const style = document.createElement('style');
    style.textContent = file.content || '';
    document.head.append(style);
  });

  document.querySelectorAll('script[src]').forEach((script) => {
    const file = findFile(script.getAttribute('src'), jsFiles);
    if (file) {
      script.removeAttribute('src');
      script.textContent = file.content || '';
      usedJsFiles.add(file);
    } else {
      script.remove();
    }
  });

  jsFiles.filter((file) => !hasDedicatedPreview && !usedJsFiles.has(file)).forEach((file) => {
    const script = document.createElement('script');
    script.textContent = file.content || '';
    document.body.append(script);
  });

  const contentPolicy = document.createElement('meta');
  contentPolicy.httpEquiv = 'Content-Security-Policy';
  contentPolicy.content = "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data: blob:; font-src data:; connect-src 'none'; form-action 'none'; base-uri 'none'; frame-src 'none'";
  document.head.prepend(contentPolicy);

  return `<!doctype html>${document.documentElement.outerHTML}`;
};

const getInitialPanelWidth = () => {
  const maxWidth = window.innerWidth < 640
    ? window.innerWidth
    : Math.min(960, window.innerWidth * 0.75);
  const minWidth = Math.min(360, maxWidth);
  return Math.min(maxWidth, Math.max(minWidth, window.innerWidth * 0.48));
};

const Artifact = ({ artifact, onClose }) => {
  const [copied, setCopied] = useState(false);
  const [selectedFile, setSelectedFile] = useState(0);
  const [activeTab, setActiveTab] = useState('preview');
  const [panelWidth, setPanelWidth] = useState(getInitialPanelWidth);
  const [isResizing, setIsResizing] = useState(false);
  const resizeStart = useRef(null);
  const previewDocument = useMemo(() => createPreviewDocument(artifact), [artifact]);
  const files = Array.isArray(artifact?.files) ? artifact.files : [];
  const hasReactSourceFiles = files.some((file) => ['jsx', 'tsx'].includes(getFileExtension(file.name)));
  const activeFileIndex = Math.min(selectedFile, Math.max(0, files.length - 1));
  const activeFile = files[activeFileIndex];
  const isMobile = window.innerWidth < 640;

  useEffect(() => {
    const handleViewportResize = () => {
      setPanelWidth((width) => {
        const maxWidth = window.innerWidth < 640
          ? window.innerWidth
          : Math.min(960, window.innerWidth * 0.75);
        const minWidth = Math.min(360, maxWidth);
        return Math.min(maxWidth, Math.max(minWidth, width));
      });
    };

    window.addEventListener('resize', handleViewportResize);
    return () => window.removeEventListener('resize', handleViewportResize);
  }, []);

  const handleResizePointerDown = (event) => {
    if (isMobile) return;
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    resizeStart.current = { pointerId: event.pointerId, x: event.clientX, width: panelWidth };
    setIsResizing(true);
  };

  const handleResizePointerMove = (event) => {
    if (!resizeStart.current || resizeStart.current.pointerId !== event.pointerId) return;
    const maxWidth = Math.min(960, window.innerWidth * 0.75);
    const minWidth = Math.min(360, maxWidth);
    const nextWidth = resizeStart.current.width + resizeStart.current.x - event.clientX;
    setPanelWidth(Math.min(maxWidth, Math.max(minWidth, nextWidth)));
  };

  const stopResizing = () => {
    resizeStart.current = null;
    setIsResizing(false);
  };

  const handleResizeKeyDown = (event) => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    const maxWidth = Math.min(960, window.innerWidth * 0.75);
    const minWidth = Math.min(360, maxWidth);
    const adjustment = event.key === 'ArrowLeft' ? 24 : -24;
    setPanelWidth((width) => Math.min(maxWidth, Math.max(minWidth, width + adjustment)));
  };

  const handleCopy = () => {
    let contentToCopy = '';
    
    if (files.length > 0) {
      // Copy the selected file content
      contentToCopy = files[activeFileIndex]?.content || '';
    } else if (artifact?.content) {
      contentToCopy = artifact.content;
    }
    
    if (contentToCopy) {
      navigator.clipboard.writeText(contentToCopy);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleOpenPreview = () => {
    if (!previewDocument) return;

    const previewSource = JSON.stringify(previewDocument).replace(/</g, '\\u003c');
    const previewWindowDocument = `<!doctype html>
      <html lang="en">
        <head>
          <meta charset="UTF-8">
          <meta name="viewport" content="width=device-width, initial-scale=1">
          <title>Generated project preview</title>
          <style>html,body,iframe{width:100%;height:100%;margin:0;border:0}body{overflow:hidden;background:#fff}</style>
        </head>
        <body>
          <iframe id="preview" title="Generated project preview" sandbox="allow-scripts"></iframe>
          <script>document.getElementById('preview').srcdoc=${previewSource};</script>
        </body>
      </html>`;
    const previewUrl = URL.createObjectURL(new Blob([previewWindowDocument], { type: 'text/html' }));
    const link = document.createElement('a');
    link.href = previewUrl;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(previewUrl), 60000);
  };

  const handleDownload = () => {
    if (files.length > 0) {
      const file = files[activeFileIndex];
      const blob = new Blob([file.content || ''], { type: 'text/plain' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = file.name || `file-${activeFileIndex + 1}.txt`;
      a.click();
      URL.revokeObjectURL(url);
    } else if (artifact?.content) {
      const blob = new Blob([artifact.content], { type: 'text/plain' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = artifact.title || 'artifact.txt';
      a.click();
      URL.revokeObjectURL(url);
    }
  };

  const getLanguageFromFilename = (filename) => {
    if (!filename) return 'javascript';
    const ext = filename.split('.').pop()?.toLowerCase();
    const langMap = {
      'js': 'javascript',
      'jsx': 'jsx',
      'ts': 'typescript',
      'tsx': 'tsx',
      'py': 'python',
      'java': 'java',
      'cpp': 'cpp',
      'c': 'c',
      'cs': 'csharp',
      'go': 'go',
      'rs': 'rust',
      'php': 'php',
      'rb': 'ruby',
      'swift': 'swift',
      'kt': 'kotlin',
      'html': 'html',
      'css': 'css',
      'scss': 'scss',
      'json': 'json',
      'xml': 'xml',
      'yaml': 'yaml',
      'yml': 'yaml',
      'md': 'markdown',
      'sql': 'sql',
      'sh': 'bash',
      'bash': 'bash',
    };
    return langMap[ext] || 'javascript';
  };

  const getIcon = (type) => {
    switch (type) {
      case 'code':
      case 'Code':
        return <RiCodeSSlashLine size={20} />;
      case 'Project':
        return <RiFolderLine size={20} />;
      case 'document':
        return <RiFileTextLine size={20} />;
      case 'image':
        return <RiImageLine size={20} />;
      case 'presentation':
        return <RiPresentationLine size={20} />;
      default:
        return <HiOutlineSparkles size={20} />;
    }
  };

  const hasMultipleFiles = files.length > 1;

  if (!artifact) {
    return (
      <div className="flex h-full shrink-0 flex-col border-l border-[#2f2f2f] bg-[#212121]" style={{ width: panelWidth }}>
        <div className="flex h-full flex-col items-center justify-center p-6">
          <div className="relative mb-4">
            <div className="absolute inset-0 rounded-full bg-blue-500/20 blur-xl" />
            <div className="relative flex h-16 w-16 items-center justify-center rounded-full border border-white/10 bg-blue-600/10">
              <HiOutlineSparkles size={32} className="text-blue-400" />
            </div>
          </div>
          <h3 className="mb-2 text-lg font-semibold text-white">No Artifact</h3>
          <p className="text-center text-sm text-gray-500">
            Generated content will appear here
          </p>
        </div>
      </div>
    );
  }

  return (
    <aside
      className={`relative flex h-full min-w-0 shrink-0 flex-col border-l border-[#2f2f2f] bg-[#212121] ${
        isResizing ? '' : 'transition-[width] duration-150 ease-out'
      }`}
      style={{ width: panelWidth }}
    >
      {!isMobile && (
        <div
          role="separator"
          tabIndex={0}
          aria-label="Resize artifact panel"
          aria-orientation="vertical"
          aria-valuemin={Math.min(360, Math.min(960, window.innerWidth * 0.75))}
          aria-valuemax={Math.min(960, window.innerWidth * 0.75)}
          aria-valuenow={Math.round(panelWidth)}
          title="Drag to resize artifact panel"
          onPointerDown={handleResizePointerDown}
          onPointerMove={handleResizePointerMove}
          onPointerUp={stopResizing}
          onPointerCancel={stopResizing}
          onKeyDown={handleResizeKeyDown}
          className={`group absolute -left-1.5 top-0 z-20 h-full w-3 cursor-col-resize touch-none outline-none transition-colors focus-visible:bg-[#19c37d]/10 ${
            isResizing ? 'bg-[#19c37d]/70' : 'hover:bg-[#19c37d]/60'
          }`}
        >
          <span
            aria-hidden="true"
            className={`absolute left-1/2 top-0 h-full w-px -translate-x-1/2 transition-colors ${
              isResizing ? 'bg-[#19c37d]' : 'bg-[#3f3f3f] group-hover:bg-[#19c37d]'
            }`}
          />
        </div>
      )}
      
      {/* Header */}
      <div className="flex items-center justify-between border-b border-[#2f2f2f] bg-[#212121] px-4 py-4">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#19c37d]/20 bg-[#19c37d]/10 text-[#19c37d]">
            {getIcon(artifact.type)}
          </div>
          <div>
            <h3 className="text-sm font-semibold text-white">
              {artifact.title || (files.length > 0 ? 'Generated project' : 'Generated content')}
            </h3>
            <p className="text-xs text-[#8e8ea0] capitalize">{artifact.type || 'Artifact'}</p>
          </div>
        </div>
        <button
          onClick={onClose}
          className="flex h-8 w-8 items-center justify-center rounded-lg text-[#8e8ea0] transition-colors hover:bg-[#2f2f2f] hover:text-white"
          aria-label="Close artifact"
        >
          <RiCloseLine size={20} />
        </button>
      </div>

      {previewDocument && (
        <div className="flex items-center justify-between border-b border-[#2f2f2f] px-4 py-2.5">
          <div className="inline-flex rounded-lg border border-[#3f3f3f] bg-[#171717] p-1">
            <button
              type="button"
              onClick={() => {
                setActiveTab('preview');
                handleOpenPreview();
              }}
              className={`flex items-center gap-2 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                activeTab === 'preview' ? 'bg-[#2f2f2f] text-[#ececf1]' : 'text-[#8e8ea0] hover:text-white'
              }`}
              title="Show the preview here and open it in a new tab"
            >
              <RiEyeLine size={15} />
              Preview
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('code')}
              className={`flex items-center gap-2 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                activeTab === 'code' ? 'bg-[#2f2f2f] text-[#ececf1]' : 'text-[#8e8ea0] hover:text-white'
              }`}
            >
              <RiCodeSSlashLine size={15} />
              Files
            </button>
          </div>
          <span className="text-xs text-[#8e8ea0]">{files.length} files</span>
        </div>
      )}

      {/* File tabs - only show if multiple files */}
      {hasMultipleFiles && (!previewDocument || activeTab === 'code') && (
        <div className="border-b border-[#2f2f2f] bg-[#212121] px-2 py-2">
          <div className="flex gap-1 overflow-x-auto">
            {files.map((file, index) => (
              <button
                key={index}
                onClick={() => setSelectedFile(index)}
                className={`flex-shrink-0 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                  selectedFile === index
                    ? 'bg-[#19c37d]/10 text-[#19c37d] ring-1 ring-[#19c37d]/30'
                    : 'text-[#8e8ea0] hover:bg-[#2f2f2f] hover:text-[#ececf1]'
                }`}
              >
                {file.name || `File ${index + 1}`}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Content */}
      <div className="min-h-0 flex-1 overflow-auto p-4">
        {previewDocument && activeTab === 'preview' ? (
          <div className="flex h-full min-h-[20rem] flex-col overflow-hidden rounded-xl border border-[#3f3f3f] bg-white shadow-xl">
            <div className="flex h-9 shrink-0 items-center gap-2 border-b border-[#e5e7eb] bg-[#f3f4f6] px-3">
              <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#febc2e]" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#28c840]" />
              <span className="ml-2 truncate rounded-md bg-white px-2 py-1 text-[11px] text-gray-500">
                {getPreviewHtmlFile(files)?.name || 'index.html'}
              </span>
              <span className="ml-auto text-[11px] font-medium text-[#16835a]">Live preview</span>
            </div>
            <iframe
              title={`${artifact.title || 'Generated project'} live preview`}
              srcDoc={previewDocument}
              sandbox="allow-scripts"
              referrerPolicy="no-referrer"
              className="h-full w-full flex-1 border-0 bg-white"
            />
          </div>
        ) : files.length > 0 ? (
          // Display code files with syntax highlighting
          <div className="space-y-3">
            {hasReactSourceFiles && !previewDocument && (
              <p
                role="status"
                className="rounded-xl border border-[#3f3f3f] bg-[#2a2a2a] p-3 text-xs leading-relaxed text-[#c5c5d2]"
              >
                This React artifact has no sandbox-ready preview file. Regenerate the project to include a live preview.
              </p>
            )}
            <div className="overflow-hidden rounded-xl border border-[#3f3f3f] bg-[#171717] shadow-xl">
              <div className="flex items-center justify-between border-b border-[#2f2f2f] bg-[#212121] px-4 py-2">
                <span className="text-xs font-medium text-[#ececf1]">
                  {activeFile?.name || `File ${activeFileIndex + 1}`}
                </span>
                <span className="text-xs uppercase text-[#8e8ea0]">
                  {getLanguageFromFilename(activeFile?.name)}
                </span>
              </div>
              <div className="overflow-x-auto">
                <SyntaxHighlighter
                  language={getLanguageFromFilename(activeFile?.name)}
                  style={vscDarkPlus}
                  customStyle={{
                    margin: 0,
                    padding: '1rem',
                    background: '#1e1e1e',
                    fontSize: '13px',
                    lineHeight: '1.6',
                  }}
                  showLineNumbers
                  wrapLines
                >
                  {activeFile?.content || ''}
                </SyntaxHighlighter>
              </div>
            </div>
          </div>
        ) : artifact.type === 'code' || artifact.type === 'Code' ? (
          <div className="overflow-hidden rounded-xl border border-[#3f3f3f] bg-[#171717] shadow-xl">
            <div className="overflow-x-auto">
              <SyntaxHighlighter
                language="javascript"
                style={vscDarkPlus}
                customStyle={{
                  margin: 0,
                  padding: '1rem',
                  background: '#1e1e1e',
                  fontSize: '13px',
                  lineHeight: '1.6',
                }}
                showLineNumbers
              >
                {artifact.content || ''}
              </SyntaxHighlighter>
            </div>
          </div>
        ) : artifact.type === 'image' ? (
          <div className="overflow-hidden rounded-xl border border-white/10 shadow-xl">
            <img
              src={artifact.content}
              alt={artifact.title}
              className="h-auto w-full object-contain"
            />
          </div>
        ) : (
          <div className="space-y-3">
            <div className="rounded-xl border border-[#3f3f3f] bg-[#2a2a2a] p-4 shadow-xl">
              <p className="whitespace-pre-wrap text-sm leading-relaxed text-gray-300">
                {artifact.content}
              </p>
            </div>

            {artifact.metadata && (
              <div className="rounded-xl border border-[#3f3f3f] bg-[#2a2a2a] p-3 shadow-xl">
                <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-500">
                  Metadata
                </p>
                <div className="space-y-1 text-xs text-gray-400">
                  {Object.entries(artifact.metadata).map(([key, value]) => (
                    <div key={key} className="flex justify-between">
                      <span className="text-gray-500">{key}:</span>
                      <span className="text-gray-300">{value}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Actions */}
      <div className="border-t border-[#2f2f2f] bg-[#212121] p-3">
        <div className="flex justify-center gap-2">
          <button
            onClick={handleCopy}
            className="flex max-w-48 flex-1 items-center justify-center gap-2 rounded-lg border border-[#3f3f3f] bg-[#2a2a2a] px-3 py-2.5 text-sm font-medium text-white transition-all hover:border-[#565869] hover:bg-[#323232]"
          >
            {copied ? (
              <>
                <RiCheckLine size={18} className="text-green-400" />
                Copied!
              </>
            ) : (
              <>
                <RiFileCopyLine size={18} />
                Copy
              </>
            )}
          </button>
          <button
            onClick={handleDownload}
            className="flex max-w-48 flex-1 items-center justify-center gap-2 rounded-lg bg-[#19c37d] px-3 py-2.5 text-sm font-medium text-white shadow-lg transition-colors hover:bg-[#17b071]"
          >
            <RiDownloadLine size={18} />
            Download
          </button>
        </div>
      </div>
    </aside>
  );
};

export default Artifact;