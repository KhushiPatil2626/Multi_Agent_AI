import { useState } from 'react';
import { RiRobot2Line, RiAddLine, RiMessage3Line, RiMenuFoldLine, RiMenuUnfoldLine, RiSettings4Line, RiLogoutBoxLine } from 'react-icons/ri';
import { HiOutlineSparkles } from 'react-icons/hi2';
import { TbSquareRoundedPlus } from 'react-icons/tb';

const SideBar = ({ conversations = [], activeConversationId, onNewChat, onSelectConversation, onLogout, userData }) => {
  const [isCollapsed, setIsCollapsed] = useState(false);

  return (
    <div className={`flex h-full flex-col border-r border-white/10 bg-[#0A0B10] transition-all duration-300 ${
      isCollapsed ? 'w-14' : 'w-72'
    }`}>
      
      {isCollapsed ? (
        // Collapsed Sidebar - Icon-only vertical layout
        <div className="flex h-full flex-col items-center gap-1 py-3">
          {/* Logo */}
          <button
            onClick={() => setIsCollapsed(false)}
            className="mb-2 flex h-10 w-10 items-center justify-center rounded-lg bg-white/5 text-white transition-colors hover:bg-white/10"
            title="Expand sidebar"
            aria-label="Expand sidebar"
          >
            <RiMenuUnfoldLine size={20} />
          </button>

          {/* New Chat */}
          <button
            onClick={onNewChat}
            className="flex h-10 w-10 items-center justify-center rounded-lg text-gray-400 transition-colors hover:bg-white/10 hover:text-white"
            title="New chat"
          >
            <TbSquareRoundedPlus size={22} />
          </button>

          {/* Recent Conversations */}
          <div className="my-2 flex w-full flex-1 flex-col items-center gap-1 overflow-y-auto">
            {conversations.map((conv) => (
              <button
                key={conv._id}
                onClick={() => onSelectConversation(conv._id)}
                className={`flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg transition-colors ${
                  activeConversationId === conv._id
                    ? 'bg-violet-500/20 text-violet-300'
                    : 'text-gray-400 hover:bg-white/10 hover:text-white'
                }`}
                title={conv.title || 'New Chat'}
                aria-label={`Open conversation: ${conv.title || 'New Chat'}`}
              >
                <RiMessage3Line size={20} />
              </button>
            ))}
          </div>

          {/* User Avatar */}
          <div className="mt-2 flex h-10 w-10 items-center justify-center rounded-full" title={userData?.name || 'User'}>
            {userData?.avatar ? (
              <img
                src={userData.avatar}
                alt={userData.name}
                className="h-10 w-10 rounded-full border-2 border-purple-500/30 object-cover"
              />
            ) : (
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-violet-500 to-purple-600 text-sm font-semibold text-white">
                {userData?.name?.charAt(0).toUpperCase() || 'U'}
              </div>
            )}
          </div>

          {/* Bottom Actions */}
          <button className="flex h-10 w-10 items-center justify-center rounded-lg text-gray-400 transition-colors hover:bg-white/10 hover:text-white" title="Settings" aria-label="Settings">
            <RiSettings4Line size={20} />
          </button>
          <button
            onClick={onLogout}
            className="flex h-10 w-10 items-center justify-center rounded-lg text-gray-400 transition-colors hover:bg-white/10 hover:text-red-400"
            title="Logout"
            aria-label="Logout"
          >
            <RiLogoutBoxLine size={20} />
          </button>
        </div>
      ) : (
        // Expanded Sidebar - Full layout
        <>
          {/* Header with Logo and Toggle */}
          <div className="flex items-center justify-between border-b border-white/10 px-4 py-5">
            <div className="flex items-center gap-3">
              <div className="relative flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-violet-500 via-purple-600 to-blue-600">
                <RiRobot2Line size={22} className="text-white" />
              </div>
              <div>
                <h2 className="text-lg font-bold bg-gradient-to-r from-violet-400 via-purple-400 to-blue-400 bg-clip-text text-transparent">
                  AgentX
                </h2>
                <p className="text-xs text-gray-500">AI Workspace</p>
              </div>
            </div>

            <button
              onClick={() => setIsCollapsed(true)}
              className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg text-gray-400 transition-colors hover:bg-white/10 hover:text-white"
              aria-label="Collapse sidebar"
            >
              <RiMenuFoldLine size={20} />
            </button>
          </div>

          {/* New Chat Button */}
          <div className="p-4">
            <button
              onClick={onNewChat}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-blue-600 px-4 py-3 text-sm font-semibold text-white shadow-lg transition-all hover:shadow-purple-500/25 hover:scale-[1.02] active:scale-[0.98]"
            >
              <RiAddLine size={20} className="flex-shrink-0" />
              New Chat
            </button>
          </div>

          {/* Conversations List */}
          <div className="flex-1 overflow-y-auto px-3 py-2">
            <div className="mb-2 px-3 text-xs font-semibold uppercase tracking-wider text-gray-500">
              Recent
            </div>

            {conversations.length === 0 ? (
              <div className="mt-8 text-center">
                <HiOutlineSparkles size={32} className="mx-auto mb-3 text-gray-600" />
                <p className="text-sm text-gray-500">No conversations yet</p>
                <p className="mt-1 text-xs text-gray-600">Start a new chat to begin</p>
              </div>
            ) : (
              <div className="space-y-1">
                {conversations.map((conv) => (
                  <button
                    key={conv._id}
                    onClick={() => onSelectConversation(conv._id)}
                    className={`group flex w-full items-center gap-3 rounded-lg px-3 py-3 text-left transition-all ${
                      activeConversationId === conv._id
                        ? 'bg-white/10 shadow-sm'
                        : 'hover:bg-white/5'
                    }`}
                  >
                    <RiMessage3Line
                      size={18}
                      className={`flex-shrink-0 ${
                        activeConversationId === conv._id ? 'text-purple-400' : 'text-gray-500'
                      }`}
                    />
                    <div className="flex-1 overflow-hidden">
                      <p className={`truncate text-sm font-medium ${
                        activeConversationId === conv._id ? 'text-white' : 'text-gray-300'
                      }`}>
                        {conv.title || "New Chat"}
                      </p>
                      <p className="truncate text-xs text-gray-500">
                        {new Date(conv.updatedAt || conv.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* User Profile & Actions */}
          <div className="border-t border-white/10 p-3">
            {/* User Profile */}
            {userData && (
              <div className="mb-2 flex items-center gap-3 rounded-lg px-3 py-2.5">
                {userData.avatar ? (
                  <img
                    src={userData.avatar}
                    alt={userData.name}
                    className="h-8 w-8 flex-shrink-0 rounded-full border-2 border-purple-500/50"
                  />
                ) : (
                  <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-violet-500 to-blue-600 text-sm font-semibold text-white">
                    {userData.name?.charAt(0).toUpperCase() || 'U'}
                  </div>
                )}
                <div className="flex-1 overflow-hidden">
                  <p className="truncate text-sm font-medium text-white">{userData.name}</p>
                  <p className="truncate text-xs text-gray-500">{userData.email}</p>
                </div>
              </div>
            )}

            {/* Settings Button */}
            <button className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-gray-400 transition-all hover:bg-white/5 hover:text-white">
              <RiSettings4Line size={20} className="flex-shrink-0" />
              Settings
            </button>

            {/* Logout Button */}
            <button
              onClick={onLogout}
              className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-gray-400 transition-all hover:bg-white/5 hover:text-red-400"
            >
              <RiLogoutBoxLine size={20} className="flex-shrink-0" />
              Logout
            </button>
          </div>
        </>
      )}
    </div>
  );
};

export default SideBar;