import { RiRobot2Line } from 'react-icons/ri';
import { IoCopyOutline, IoCheckmarkOutline } from 'react-icons/io5';
import { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeHighlight from 'rehype-highlight';
import rehypeRaw from 'rehype-raw';
import 'highlight.js/styles/github-dark.css';

const CodeBlock = ({ className, children }) => {
  const [copied, setCopied] = useState(false);
  const match = /language-(\w+)/.exec(className || '');
  const codeString = String(children).replace(/\n$/, '');

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(codeString);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  return (
    <div className="relative my-3 rounded-lg bg-[#1e1e1e] overflow-hidden group">
      <div className="flex items-center justify-between bg-[#2d2d2d] px-4 py-2 text-xs text-gray-400">
        <span className="font-medium">{match ? match[1] : 'code'}</span>
        <button
          onClick={handleCopy}
          className="flex items-center gap-1.5 px-2.5 py-1 rounded bg-[#3d3d3d] hover:bg-[#4d4d4d] text-gray-300 transition-all duration-200"
          title={copied ? 'Copied!' : 'Copy code'}
        >
          {copied ? (
            <>
              <IoCheckmarkOutline size={14} className="text-green-400" />
              <span className="text-xs text-green-400">Copied!</span>
            </>
          ) : (
            <>
              <IoCopyOutline size={14} />
              <span className="text-xs">Copy</span>
            </>
          )}
        </button>
      </div>
      <pre className="!my-0 !bg-[#1e1e1e] overflow-x-auto">
        <code className={className}>
          {children}
        </code>
      </pre>
    </div>
  );
};

const MessageBubble = ({ role, content, userData }) => {
  const isUser = role === 'user';

  return (
    <div className={`flex gap-4 ${isUser ? 'justify-end' : 'justify-start'}`}>
      {!isUser && (
        <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-violet-500 via-purple-600 to-blue-600 shadow-lg">
          <RiRobot2Line size={20} className="text-white" />
        </div>
      )}

      <div
        className={`max-w-[75%] rounded-2xl px-5 py-3.5 shadow-xl ${
          isUser
            ? 'bg-gradient-to-r from-violet-600 to-blue-600 text-white shadow-violet-500/20'
            : 'border border-white/10 bg-[#0F1015] text-gray-200'
        }`}
      >
        <p className="mb-1 text-xs font-semibold opacity-70">{isUser ? 'You' : 'AgentX'}</p>
        
        {isUser ? (
          <p className="whitespace-pre-wrap break-words text-[15px] leading-relaxed">
            {String(content ?? '')}
          </p>
        ) : (
          <div className="prose prose-invert prose-sm max-w-none markdown-content">
            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              rehypePlugins={[rehypeHighlight, rehypeRaw]}
              components={{
                code({ node, inline, className, children, ...props }) {
                  return !inline ? (
                    <CodeBlock className={className}>
                      {children}
                    </CodeBlock>
                  ) : (
                    <code className="bg-purple-500/20 text-purple-300 px-1.5 py-0.5 rounded text-sm" {...props}>
                      {children}
                    </code>
                  );
                },
                pre({ children }) {
                  return <>{children}</>;
                },
                p({ children }) {
                  return <p className="mb-3 last:mb-0 text-[15px] leading-relaxed">{children}</p>;
                },
                ul({ children }) {
                  return <ul className="my-3 ml-4 space-y-1 list-disc">{children}</ul>;
                },
                ol({ children }) {
                  return <ol className="my-3 ml-4 space-y-1 list-decimal">{children}</ol>;
                },
                li({ children }) {
                  return <li className="text-[15px] leading-relaxed">{children}</li>;
                },
                h1({ children }) {
                  return <h1 className="text-xl font-bold mb-3 mt-4 first:mt-0 text-purple-300">{children}</h1>;
                },
                h2({ children }) {
                  return <h2 className="text-lg font-semibold mb-2 mt-3 first:mt-0 text-purple-300">{children}</h2>;
                },
                h3({ children }) {
                  return <h3 className="text-base font-semibold mb-2 mt-3 first:mt-0 text-purple-400">{children}</h3>;
                },
                blockquote({ children }) {
                  return (
                    <blockquote className="border-l-4 border-purple-500 pl-4 py-1 my-3 italic text-gray-300">
                      {children}
                    </blockquote>
                  );
                },
                a({ children, href }) {
                  return (
                    <a href={href} target="_blank" rel="noopener noreferrer" className="text-blue-400 hover:text-blue-300 underline">
                      {children}
                    </a>
                  );
                },
                table({ children }) {
                  return (
                    <div className="overflow-x-auto my-3">
                      <table className="min-w-full border border-gray-700">{children}</table>
                    </div>
                  );
                },
                th({ children }) {
                  return <th className="border border-gray-700 bg-gray-800 px-3 py-2 text-left">{children}</th>;
                },
                td({ children }) {
                  return <td className="border border-gray-700 px-3 py-2">{children}</td>;
                },
              }}
            >
              {String(content ?? '')}
            </ReactMarkdown>
          </div>
        )}
      </div>

      {isUser && (
        <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-purple-500/30 shadow-lg">
          {userData?.avatar ? (
            <img
              src={userData.avatar}
              alt={userData.name || 'Your profile'}
              className="h-full w-full object-cover"
            />
          ) : (
            <span className="text-sm font-semibold text-purple-300">
              {userData?.name?.charAt(0).toUpperCase() || 'U'}
            </span>
          )}
        </div>
      )}
    </div>
  );
};

export default MessageBubble;
