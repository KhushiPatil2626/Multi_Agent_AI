import { Children, createContext, isValidElement, useContext, useState } from 'react';
import { RiCodeSSlashLine, RiRobot2Line } from 'react-icons/ri';
import { IoCopyOutline, IoCheckmarkOutline } from 'react-icons/io5';
import ReactMarkdown from 'react-markdown';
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

const MessageBubble = ({ role, content, userData, images = [] }) => {
  const isUser = role === 'user';

  return (
    <div className="w-full border-b border-[#3f3f3f] bg-[#212121]">
      <div className={`mx-auto flex max-w-3xl px-4 py-6 ${isUser ? 'justify-end' : 'justify-start'}`}>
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

          <div className={`min-w-0 ${isUser ? 'rounded-3xl bg-[#2f2f2f] px-5 py-3.5' : 'flex-1 py-1'}`}>
            {!isUser && (
              <div className="mb-1.5 text-sm font-semibold text-[#ececf1]">
                AgentX
              </div>
            )}

            {/* Images Display */}
            {images && images.length > 0 && (
              <div className="mb-3 flex flex-wrap gap-2">
                {images.map((img, index) => (
                  <div key={index} className="relative group/img">
                    <img
                      src={typeof img === 'string' ? img : URL.createObjectURL(img)}
                      alt={`Attachment ${index + 1}`}
                      className="max-w-xs rounded-lg border border-[#3f3f3f] object-cover cursor-pointer hover:opacity-90 transition-opacity"
                      onClick={() => window.open(typeof img === 'string' ? img : URL.createObjectURL(img), '_blank')}
                      style={{ maxHeight: '300px' }}
                    />
                  </div>
                ))}
              </div>
            )}

            {isUser ? (
              <p className="whitespace-pre-wrap break-words text-[15px] leading-7 text-[#ececf1]">
                {String(content ?? '')}
              </p>
            ) : (
              <div className="markdown-content min-w-0 text-[15px] leading-7 text-[#ececf1]">
                <ReactMarkdown
                  remarkPlugins={[remarkGfm]}
                  rehypePlugins={[rehypeHighlight]}
                  components={{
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
                      return <strong className="font-semibold text-white">{children}</strong>;
                    },
                    em({ children }) {
                      return <em className="italic">{children}</em>;
                    },
                    h1({ children }) {
                      return <h1 className="mb-3 mt-6 text-2xl font-bold first:mt-0">{children}</h1>;
                    },
                    h2({ children }) {
                      return <h2 className="mb-2 mt-5 text-xl font-semibold first:mt-0">{children}</h2>;
                    },
                    h3({ children }) {
                      return <h3 className="mb-2 mt-4 text-lg font-semibold first:mt-0">{children}</h3>;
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
                        <a href={href} target="_blank" rel="noopener noreferrer" className="text-[#7ab8f5] underline-offset-4 hover:underline">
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
                      return <th className="border border-[#3f3f3f] px-3 py-2 text-left font-semibold">{children}</th>;
                    },
                    td({ children }) {
                      return <td className="border border-[#3f3f3f] px-3 py-2 align-top">{children}</td>;
                    },
                    hr() {
                      return <hr className="my-5 border-[#3f3f3f]" />;
                    },
                  }}
                >
                  {String(content ?? '')}
                </ReactMarkdown>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default MessageBubble;
