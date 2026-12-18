import React, { useCallback, useEffect, useRef, useState } from "react";
import ConversationList from "./ConversationList";
import MessageThread from "./message-thread";
import ChatContactPanel from "./ChatContactPanel";
import { useChat } from "./hooks/useChat";
import { Grid } from "antd";

const { useBreakpoint } = Grid;

// Debounce utility
function useDebounce(fn: () => void, delay: number) {
  const timer = useRef<ReturnType<typeof setTimeout>>(null);
  return useCallback(() => {
    clearTimeout(timer.current);
    timer.current = setTimeout(fn, delay);
  }, [fn, delay]);
}

// 3 view cho mobile: "list" | "thread" | "contact"
type MobileView = "list" | "thread" | "contact";

const ChatPage: React.FC = () => {
  const {
    conversations,
    selectedConvId,
    selectedConv,
    messages,
    loadingConvs,
    loadingMsgs,
    sendingMsg,
    searchQuery,
    fetchConversations,
    selectConversation,
    sendMessage,
    setSearchQuery,
    setAccountFilter,
    subscribeToMessages,
    unsubscribeFromMessages,
  } = useChat();

  const screens = useBreakpoint();
  // md = ≥768px (tablet+), sm = ≥576px
  const isMobile = !screens.md;
  const isTablet = screens.md && !screens.lg; // 768–992px
  // const isDesktop = !!screens.lg; // ≥992px

  const [showContactPanel, setShowContactPanel] = useState(false);
  const [mobileView, setMobileView] = useState<MobileView>("list");

  // Debounced search → refetch
  const debouncedFetch = useDebounce(fetchConversations, 300);
  const prevSearch = useRef(searchQuery);
  useEffect(() => {
    if (prevSearch.current !== searchQuery) {
      prevSearch.current = searchQuery;
      debouncedFetch();
    }
  }, [searchQuery, debouncedFetch]);

  useEffect(() => {
    fetchConversations();
    subscribeToMessages();
    return () => {
      unsubscribeFromMessages();
    };
  }, [fetchConversations, subscribeToMessages, unsubscribeFromMessages]);

  const handleFilterAccount = (id: string | null) => {
    setAccountFilter(id);
    fetchConversations();
  };

  const handleSelectConversation = (id: string) => {
    selectConversation(id);
    if (isMobile) setMobileView("thread");
  };

  const handleToggleContactPanel = () => {
    if (isMobile) {
      setMobileView((v) => (v === "contact" ? "thread" : "contact"));
    } else {
      setShowContactPanel((v) => !v);
    }
  };

  const handleBack = () => {
    if (mobileView === "contact") setMobileView("thread");
    else setMobileView("list");
  };

  const showContact =
    (isMobile ? mobileView === "contact" : showContactPanel) &&
    !!selectedConv?.lead;

  // ─── MOBILE: render 1 panel tại 1 thời điểm ───────────────────────────
  if (isMobile) {
    return (
      <div
        style={{
          height: "calc(100vh - 90px)",
          overflow: "hidden",
          display: "flex",
          flexDirection: "column",
        }}
      >
        {mobileView === "list" && (
          <ConversationList
            conversations={conversations}
            selectedId={selectedConvId}
            loading={loadingConvs}
            search={searchQuery}
            onSearch={setSearchQuery}
            onSelect={handleSelectConversation}
            onFilterAccount={handleFilterAccount}
          />
        )}

        {mobileView === "thread" && (
          <MessageThread
            conversation={selectedConv}
            messages={messages}
            loading={loadingMsgs}
            sending={sendingMsg}
            showContactPanel={false}
            onSend={sendMessage}
            onToggleContactPanel={handleToggleContactPanel}
            onBack={handleBack}
          />
        )}

        {mobileView === "contact" && selectedConv?.lead && (
          <ChatContactPanel
            leadId={selectedConv.lead.id}
            lead={selectedConv.lead}
            onClose={handleBack}
            onSaved={fetchConversations}
          />
        )}
      </div>
    );
  }

  // ─── TABLET: list ẩn khi đang xem contact panel ───────────────────────
  if (isTablet) {
    return (
      <div
        style={{
          height: "calc(100vh - 120px)",
          overflow: "hidden",
          display: "flex",
          gap: 0,
        }}
      >
        {/* Ẩn conversation list khi contact panel mở để không bị chật */}
        {!showContactPanel && (
          <div
            style={{
              width: 280,
              flexShrink: 0,
              borderRight: "0.5px solid rgba(0,0,0,0.08)",
            }}
          >
            <ConversationList
              conversations={conversations}
              selectedId={selectedConvId}
              loading={loadingConvs}
              search={searchQuery}
              onSearch={setSearchQuery}
              onSelect={selectConversation}
              onFilterAccount={handleFilterAccount}
            />
          </div>
        )}

        <div style={{ flex: 1, minWidth: 0, overflow: "hidden" }}>
          <MessageThread
            conversation={selectedConv}
            messages={messages}
            loading={loadingMsgs}
            sending={sendingMsg}
            showContactPanel={showContactPanel}
            onSend={sendMessage}
            onToggleContactPanel={() => setShowContactPanel((v) => !v)}
          />
        </div>

        {showContact && (
          <div
            style={{
              width: 280,
              flexShrink: 0,
              borderLeft: "0.5px solid rgba(0,0,0,0.08)",
            }}
          >
            <ChatContactPanel
              leadId={selectedConv!.lead!.id}
              lead={selectedConv!.lead!}
              onClose={() => setShowContactPanel(false)}
              onSaved={fetchConversations}
            />
          </div>
        )}
      </div>
    );
  }

  // ─── DESKTOP: 3 cột cố định ───────────────────────────────────────────
  return (
    <div
      style={{
        height: "calc(100vh - 120px)",
        overflow: "hidden",
        display: "flex",
        gap: 0,
      }}
    >
      <div
        style={{
          width: 320,
          flexShrink: 0,
          borderRight: "0.5px solid rgba(0,0,0,0.08)",
        }}
      >
        <ConversationList
          conversations={conversations}
          selectedId={selectedConvId}
          loading={loadingConvs}
          search={searchQuery}
          onSearch={setSearchQuery}
          onSelect={selectConversation}
          onFilterAccount={handleFilterAccount}
        />
      </div>

      <div style={{ flex: 1, minWidth: 0, overflow: "hidden" }}>
        <MessageThread
          conversation={selectedConv}
          messages={messages}
          loading={loadingMsgs}
          sending={sendingMsg}
          showContactPanel={showContactPanel}
          onSend={sendMessage}
          onToggleContactPanel={() => setShowContactPanel((v) => !v)}
        />
      </div>

      {showContact && (
        <div
          style={{
            width: 320,
            flexShrink: 0,
            borderLeft: "0.5px solid rgba(0,0,0,0.08)",
          }}
        >
          <ChatContactPanel
            leadId={selectedConv!.lead!.id}
            lead={selectedConv!.lead!}
            onClose={() => setShowContactPanel(false)}
            onSaved={fetchConversations}
          />
        </div>
      )}
    </div>
  );
};

export default ChatPage;
