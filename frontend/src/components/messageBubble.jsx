import { Children, createContext, isValidElement, useContext, useState, useEffect } from 'react';
import { RiCodeSSlashLine, RiRobot2Line, RiCloseLine, RiExternalLinkLine, RiFilePdf2Line, RiFilePpt2Line, RiFileTextLine } from 'react-icons/ri';
import { IoCopyOutline, IoCheckmarkOutline } from 'react-icons/io5';
import ReactMarkdown from 'react-markdown';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';
import remarkGfm from 'remark-gfm';
import rehypeHighlight from 'rehype-highlight';
import 'highlight.js/styles/github-dark.css';

const CodeBlockContext = createContext(false);

const getPlainText = (node) => {
  if (typeof node === 'string' || typeof node === 'number') return String(node);
  if (Array.isArray(node)) return node.map(getPlainText).join('');
  if (isValidElement(node)) return getPlainText(node.props.children);
  return '';
};

const CodeBlock = ({ children }) => {
  const [copied, setCopied] = useState(false);
  const codeElement = Children.toArray(children).find(isValidElement);
  const className = codeElement?.props?.className || '';
  const codeContent = codeElement?.props?.children ?? children;
  const codeText = getPlainText(codeContent).replace(/\n$/, '');
  const rawLanguage = /language-([\w+-]+)/.exec(className)?.[1] || 'code';
  const language = {
    js: 'JavaScript',
    javascript: 'JavaScript',
    jsx: 'JavaScript',
    ts: 'TypeScript',
    typescript: 'TypeScript',
    tsx: 'TypeScript',
  }[rawLanguage.toLowerCase()] || rawLanguage.charAt(0).toUpperCase() + rawLanguage.slice(1);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(codeText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      console.error('Failed to copy code:', error);
    }
  };

  return (
    <div className="my-5 overflow-hidden rounded-3xl border border-[#303030] bg-[#171717]">
      <div className="flex items-center justify-between px-6 pb-3 pt-5">
        <div className="flex items-center gap-2.5 text-sm font-semibold text-[#ececf1]">
          <RiCodeSSlashLine size={18} className="text-[#c5c5d2]" />
          <span>{language}</span>
        </div>
        <button
          type="button"
          onClick={handleCopy}
          className="flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs text-[#8e8ea0] transition-colors hover:bg-[#2f2f2f] hover:text-white"
          aria-label={copied ? 'Code copied' : 'Copy code'}
        >
          {copied ? <IoCheckmarkOutline size={14} /> : <IoCopyOutline size={14} />}
          {copied ? 'Copied' : 'Copy'}
        </button>
      </div>
      <pre className="m-0 overflow-x-auto px-6 pb-6 text-[14px] leading-7">
        <code className={className}>{codeContent}</code>
      </pre>
    </div>
  );
};

const MarkdownCode = ({ className, children }) => {
  const isBlockCode = useContext(CodeBlockContext);
  if (isBlockCode) return <code className={className}>{children}</code>;

  return (
    <code className="rounded bg-[#3f3f3f] px-1.5 py-0.5 font-mono text-[0.9em] text-[#e5e7eb]">
      {children}
    </code>
  );
};

const markdownComponents = {
  code: MarkdownCode,
  pre({ children }) {
    return (
      <CodeBlockContext.Provider value>
        <CodeBlock>{children}</CodeBlock>
      </CodeBlockContext.Provider>
    );
  },
  p({ children }) {
    return <p className="mb-3 last:mb-0 leading-7">{children}</p>;
  },
  ul({ children }) {
    return <ul className="my-3 ml-6 list-disc space-y-1.5">{children}</ul>;
  },
  ol({ children }) {
    return <ol className="my-3 ml-6 list-decimal space-y-1.5">{children}</ol>;
  },
  li({ children }) {
    return <li className="pl-1 leading-7">{children}</li>;
  },
  strong({ children }) {
    return <strong className="font-bold text-white">{children}</strong>;
  },
  em({ children }) {
    return <em className="italic">{children}</em>;
  },
  h1({ children }) {
    return <h1 className="mb-3 mt-6 text-2xl font-bold first:mt-0">{children}</h1>;
  },
  h2({ children }) {
    return <h2 className="mb-2 mt-5 text-xl font-bold first:mt-0">{children}</h2>;
  },
  h3({ children }) {
    return <h3 className="mb-2 mt-4 text-lg font-bold first:mt-0">{children}</h3>;
  },
  blockquote({ children }) {
    return (
      <blockquote className="my-4 border-l-2 border-[#19c37d] pl-4 text-[#c5c5d2]">
        {children}
      </blockquote>
    );
  },
  a({ children, href }) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className="font-semibold text-[#7ab8f5] underline-offset-4 hover:underline">
        {children}
      </a>
    );
  },
  table({ children }) {
    return (
      <div className="my-4 overflow-x-auto">
        <table className="min-w-full border-collapse border border-[#3f3f3f]">
          {children}
        </table>
      </div>
    );
  },
  thead({ children }) {
    return <thead className="bg-[#2f2f2f]">{children}</thead>;
  },
  th({ children }) {
    return <th className="border border-[#3f3f3f] px-3 py-2 text-left font-bold">{children}</th>;
  },
  td({ children }) {
    return <td className="border border-[#3f3f3f] px-3 py-2 align-top">{children}</td>;
  },
  hr() {
    return <hr className="my-5 border-[#3f3f3f]" />;
  },
};

const MarkdownResponse = ({ content }) => (
  <ReactMarkdown
    remarkPlugins={[remarkGfm]}
    rehypePlugins={[rehypeHighlight]}
    components={markdownComponents}
  >
    {content}
  </ReactMarkdown>
);

// Image component with skeleton loading and modal viewer
const ImageWithLoading = ({ src, alt, onClick }) => {
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);

  const handleLoad = () => {
    setIsLoading(false);
  };

  const handleError = () => {
    setIsLoading(false);
    setHasError(true);
  };

  if (hasError) {
    return (
      <div className="flex aspect-[4/3] w-full items-center justify-center rounded-2xl border border-[#3f3f3f] bg-[#2f2f2f] text-[#8e8ea0]">
        <span className="text-sm">Failed to load image</span>
      </div>
    );
  }

  return (
    <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl border border-[#3f3f3f] bg-[#171717]">
      {isLoading && (
        <div className="absolute inset-0 animate-pulse bg-gradient-to-r from-[#2f2f2f] via-[#3f3f3f] to-[#2f2f2f] bg-[length:200%_100%]">
          <style>{`
            @keyframes shimmer {
              0% { background-position: -200% 0; }
              100% { background-position: 200% 0; }
            }
            .animate-pulse {
              animation: shimmer 1.5s infinite;
            }
          `}</style>
        </div>
      )}
      <img
        src={src}
        alt={alt}
        onLoad={handleLoad}
        onError={handleError}
        onClick={onClick}
        loading="lazy"
        className={`h-full w-full cursor-pointer object-cover transition-all hover:opacity-90 hover:scale-105 ${
          isLoading ? 'opacity-0' : 'opacity-100'
        }`}
      />
    </div>
  );
};

const FileAttachment = ({ attachment }) => {
  const extension = attachment.name.split('.').pop()?.toLowerCase();
  const Icon = extension === 'pdf'
    ? RiFilePdf2Line
    : ['ppt', 'pptx'].includes(extension)
      ? RiFilePpt2Line
      : RiFileTextLine;
  const sizeLabel = Number.isFinite(attachment.size) && attachment.size > 0
    ? `${Math.max(1, Math.round(attachment.size / 1024))} KB`
    : '';

  return (
    <div className="flex min-w-0 items-center gap-3 rounded-xl border border-[#565656] bg-[#252525] px-3 py-2.5">
      <Icon size={22} className={extension === 'pdf' ? 'flex-shrink-0 text-red-400' : 'flex-shrink-0 text-orange-400'} />
      <div className="min-w-0">
        <p className="truncate text-sm font-medium text-[#ececf1]" title={attachment.name}>
          {attachment.name}
        </p>
        <p className="text-xs uppercase text-[#8e8ea0]">
          {[extension, sizeLabel].filter(Boolean).join(' · ')}
        </p>
      </div>
    </div>
  );
};

// Image Modal Viewer
const ImageModal = ({ src, alt, onClose }) => {
  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, [onClose]);

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4"
      onClick={onClose}
    >
      <button
        onClick={onClose}
        className="absolute top-4 right-4 flex h-10 w-10 items-center justify-center rounded-full bg-[#2f2f2f] text-white transition-colors hover:bg-[#3f3f3f]"
        aria-label="Close image"
      >
        <RiCloseLine size={24} />
      </button>
      <img
        src={src}
        alt={alt}
        className="max-h-[90vh] max-w-[90vw] rounded-lg object-contain"
        onClick={(e) => e.stopPropagation()}
      />
    </div>
  );
};

// Typing animation component
const TypingText = ({ text }) => {
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    if (currentIndex >= text.length) return undefined;

    const charactersPerTick = Math.max(1, Math.ceil(text.length / 200));
    const timeout = setTimeout(() => {
      setCurrentIndex((index) => Math.min(index + charactersPerTick, text.length));
    }, charactersPerTick * 3);
    return () => clearTimeout(timeout);
  }, [currentIndex, text]);

  return <MarkdownResponse content={text.slice(0, currentIndex)} />;
};

const getCodeLanguage = (filename = '') => {
  const extension = filename.split('.').pop()?.toLowerCase();
  const languages = {
    c: 'c',
    cpp: 'cpp',
    css: 'css',
    html: 'html',
    java: 'java',
    js: 'javascript',
    json: 'json',
    jsx: 'jsx',
    md: 'markdown',
    py: 'python',
    ts: 'typescript',
    tsx: 'tsx',
  };
  return languages[extension] || 'javascript';
};

const GeneratedArtifact = ({ artifact, onOpenArtifact }) => {
  const files = Array.isArray(artifact.files) ? artifact.files : [];
  const [selectedFile, setSelectedFile] = useState(0);
  const activeFile = files[Math.min(selectedFile, Math.max(0, files.length - 1))];

  if (files.length === 0) return null;

  return (
    <section className="mt-5 overflow-hidden rounded-2xl border border-[#3f3f3f] bg-[#171717]">
      <div className="flex items-center justify-between gap-3 border-b border-[#3f3f3f] px-4 py-3">
        <div className="flex min-w-0 items-center gap-2 text-sm font-medium text-[#ececf1]">
          <RiCodeSSlashLine size={17} className="flex-shrink-0 text-[#19c37d]" />
          <span className="truncate">{artifact.title || 'Generated files'}</span>
          <span className="flex-shrink-0 text-xs text-[#8e8ea0]">{files.length} files</span>
        </div>
        <button
          type="button"
          onClick={() => onOpenArtifact?.(artifact)}
          className="flex flex-shrink-0 items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-[#8e8ea0] transition-colors hover:bg-[#2f2f2f] hover:text-white"
          aria-label="Open generated files in artifact viewer"
        >
          <RiExternalLinkLine size={14} />
          Open viewer
        </button>
      </div>

      {files.length > 1 && (
        <div className="flex gap-1 overflow-x-auto border-b border-[#3f3f3f] px-2 py-2">
          {files.map((file, index) => (
            <button
              key={file.name || index}
              type="button"
              onClick={() => setSelectedFile(index)}
              className={`flex-shrink-0 rounded-lg px-3 py-1.5 text-xs transition-colors ${
                selectedFile === index
                  ? 'bg-[#2f2f2f] text-[#ececf1]'
                  : 'text-[#8e8ea0] hover:bg-[#2f2f2f] hover:text-white'
              }`}
            >
              {file.name || `File ${index + 1}`}
            </button>
          ))}
        </div>
      )}

      <div className="max-h-96 overflow-auto">
        <SyntaxHighlighter
          language={getCodeLanguage(activeFile?.name)}
          style={vscDarkPlus}
          customStyle={{
            margin: 0,
            padding: '1rem',
            background: '#171717',
            fontSize: '13px',
            lineHeight: '1.6',
          }}
          showLineNumbers
          wrapLongLines
        >
          {activeFile?.content || ''}
        </SyntaxHighlighter>
      </div>
    </section>
  );
};

const MessageBubble = ({ role, content, userData, images = [], attachments = [], artifacts = [], onArtifactSelect, animateTyping = false }) => {
  const isUser = role === 'user';
  const messageText = String(content ?? '');
  const [selectedImage, setSelectedImage] = useState(null);

  const fileAttachments = attachments.filter((attachment) => (
    attachment && typeof attachment.name === 'string' && attachment.name
  ));
  const imageSources = images
    .map((image) => typeof image === 'string' ? image : image?.url)
    .filter((src) => typeof src === 'string' && src.length > 0);
  const imageGallery = imageSources.length > 0 && (
    <div className="mb-4">
      <div className="mb-3 flex items-center gap-2 text-xs font-medium text-[#8e8ea0]">
        <span className="rounded-full bg-[#3f3f3f] px-2 py-1">
          🖼️ {imageSources.length} image{imageSources.length > 1 ? 's' : ''}
        </span>
      </div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {imageSources.map((imageSrc, index) => (
          <ImageWithLoading
            key={`${imageSrc}-${index}`}
            src={imageSrc}
            alt={`${isUser ? 'Uploaded' : 'Search result'} image ${index + 1}`}
            onClick={() => setSelectedImage({ src: imageSrc, alt: `Image ${index + 1}` })}
          />
        ))}
      </div>
    </div>
  );

  return (
    <>
      {selectedImage && (
        <ImageModal
          src={selectedImage.src}
          alt={selectedImage.alt}
          onClose={() => setSelectedImage(null)}
        />
      )}
      <div className="w-full bg-[#212121] py-6">
        <div className={`mx-auto flex max-w-3xl px-4 ${isUser ? 'justify-end' : 'justify-start'}`}>
          <div className={`flex min-w-0 items-start gap-3 ${isUser ? 'w-fit max-w-[88%] flex-row-reverse' : 'w-full'}`}>
            <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center">
              {isUser ? (
                <div className="h-8 w-8 overflow-hidden rounded-full border border-[#565869]">
                  {userData?.avatar ? (
                    <img
                      src={userData.avatar}
                      alt={userData.name || 'User'}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-[#5436da] text-sm font-semibold text-white">
                      {userData?.name?.charAt(0).toUpperCase() || 'U'}
                    </div>
                  )}
                </div>
              ) : (
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#19c37d]">
                  <RiRobot2Line size={17} className="text-white" />
                </div>
              )}
            </div>

            <div className={`min-w-0 ${isUser ? 'rounded-3xl bg-[#2f2f2f] px-5 py-3.5 shadow-sm' : 'flex-1 py-1'}`}>
              {!isUser && (
                <div className="mb-1.5 text-sm font-bold text-[#ececf1]">
                  AgentX
                </div>
              )}

              {isUser && imageGallery}
              {isUser && fileAttachments.length > 0 && (
                <div className="mb-3 space-y-2">
                  {fileAttachments.map((attachment, index) => (
                    <FileAttachment
                      key={`${attachment.name || 'attachment'}-${index}`}
                      attachment={attachment}
                    />
                  ))}
                </div>
              )}
              {isUser ? (
                <p className="whitespace-pre-wrap break-words text-[15px] leading-7 text-[#ececf1]">
                  {String(content ?? '')}
                </p>
              ) : (
                <div className="markdown-content min-w-0 text-[15px] leading-7 text-[#ececf1]">
                  {animateTyping
                    ? <TypingText key={messageText} text={messageText} />
                    : <MarkdownResponse content={messageText} />}
                </div>
              )}
              {!isUser && imageGallery}
              {!isUser && artifacts.map((artifact, index) => (
                <GeneratedArtifact
                  key={artifact.id || `${artifact.type || 'artifact'}-${index}`}
                  artifact={artifact}
                  onOpenArtifact={onArtifactSelect}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default MessageBubble;
