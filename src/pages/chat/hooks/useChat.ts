import { useEffect, useRef, useCallback } from "react";
import {
  useList,
  useCreate,
  useCustomMutation,
  useApiUrl,
} from "@refinedev/core";
import { create } from "zustand";
import { getZaloSocket } from "../../../libs/zalo-socket";
import type { Conversation, Message } from "../types/chat";

// ---------------------------------------------------------------------------
// Zustand store — holds all chat UI state
// ---------------------------------------------------------------------------
interface ChatStore {
  selectedConvId: string | null;
  messages: Message[];
  loadingMsgs: boolean;
  sendingMsg: boolean;
  searchQuery: string;
  accountFilter: string | null;
  setSelectedConvId: (id: string | null) => void;
  setMessages: (msgs: Message[]) => void;
  setLoadingMsgs: (v: boolean) => void;
  setSendingMsg: (v: boolean) => void;
  setSearchQuery: (q: string) => void;
  setAccountFilter: (id: string | null) => void;
  addMessage: (msg: Message) => void;
}

export const useChatStore = create<ChatStore>((set) => ({
  selectedConvId: null,
  messages: [],
  loadingMsgs: false,
  sendingMsg: false,
  searchQuery: "",
  accountFilter: null,
  setSelectedConvId: (id) => set({ selectedConvId: id }),
  setMessages: (msgs) => set({ messages: msgs }),
  setLoadingMsgs: (v) => set({ loadingMsgs: v }),
  setSendingMsg: (v) => set({ sendingMsg: v }),
  setSearchQuery: (q) => set({ searchQuery: q }),
  setAccountFilter: (id) => set({ accountFilter: id }),
  addMessage: (msg) => set((s) => ({ messages: [...s.messages, msg] })),
}));

// ---------------------------------------------------------------------------
// The hook
// ---------------------------------------------------------------------------
export function useChat() {
  const {
    selectedConvId,
    messages,
    loadingMsgs,
    sendingMsg,
    searchQuery,
    accountFilter,
    setSelectedConvId,
    setMessages,
    setLoadingMsgs,
    setSendingMsg,
    setSearchQuery,
    setAccountFilter,
    addMessage,
  } = useChatStore();

  const socket = getZaloSocket();
  const apiUrl = useApiUrl();
  // Conversations list
  const { query: convData } = useList<Conversation>({
    resource: "conversations",
    meta: {
      join: [{ field: "lead" }, { field: "lead.status" }],
    },
    sorters: [{ field: "lastMessageAt", order: "desc" }],
    filters: [
      ...(searchQuery
        ? [
            {
              field: "search",
              operator: "contains" as const,
              value: searchQuery,
            },
          ]
        : []),
      ...(accountFilter
        ? [
            {
              field: "zaloAccountId",
              operator: "eq" as const,
              value: accountFilter,
            },
          ]
        : []),
    ],
    pagination: { pageSize: 100 },
  });

  const conversations: Conversation[] = convData?.data?.data ?? [];
  const selectedConv =
    conversations.find((c) => c.id === selectedConvId) ?? null;

  const { mutate: markRead } = useCustomMutation();

  // FIX 1: Bỏ hoàn toàn `select` callback — không setState trong select
  const { query: messagesQuery } = useList<Message>({
    resource: `conversations/${selectedConvId}/messages`,
    queryOptions: {
      enabled: false, // vẫn manual trigger
    },
    pagination: { pageSize: 200 },
  });

  // FIX 2: Dùng useRef để giữ stable reference cho refetch
  const fetchMessagesRef = useRef(messagesQuery.refetch);
  useEffect(() => {
    fetchMessagesRef.current = messagesQuery.refetch;
  }, [messagesQuery.refetch]);

  // FIX 3: loadMessages chỉ phụ thuộc selectedConvId — không còn fetchMessages trong deps
  const loadMessages = useCallback(async () => {
    if (!selectedConvId) return;
    setLoadingMsgs(true);
    setMessages([]);
    const result = await fetchMessagesRef.current();
    // FIX 1 tiếp: xử lý data ở đây thay vì trong select
    const msgs = (result?.data?.data as Message[]) ?? [];
    setMessages(msgs);
    setLoadingMsgs(false);
  }, [selectedConvId, setLoadingMsgs, setMessages]);

  useEffect(() => {
    loadMessages();
  }, [loadMessages]);

  // Send message
  const { mutate: createMessage } = useCreate<Message>();

  const sendMessage = useCallback(
    (content: string) => {
      if (!selectedConvId) return;
      setSendingMsg(true);
      createMessage(
        {
          resource: `conversations/${selectedConvId}/messages`,
          values: { content },
        },
        {
          onSuccess: (data) => {
            addMessage(data.data as unknown as Message);
            setSendingMsg(false);
          },
          onError: () => setSendingMsg(false),
        },
      );
    },
    [selectedConvId, createMessage, addMessage, setSendingMsg],
  );

  const selectConversation = useCallback(
    (id: string) => {
      setSelectedConvId(id);
      markRead({
        url: `${apiUrl}/conversations/${id}/mark-read`,
        method: "post",
        values: {},
      });
      const conv = conversations.find((c) => c.id === id);
      if (conv) {
        conv.unreadCount = 0;
      }
    },
    [setSelectedConvId, conversations, markRead, apiUrl],
  );

  // FIX 4: Dùng useRef để giữ stable reference cho convData.refetch
  const refetchConvsRef = useRef(convData.refetch);
  useEffect(() => {
    refetchConvsRef.current = convData.refetch;
  }, [convData.refetch]);

  const subscribeToMessages = useCallback(() => {
    socket.on(
      "chat:message",
      (data: { message: Message; conversationId: string }) => {
        console.log({ selectedConvId });
        if (data.conversationId === selectedConvId) {
          // Avoid duplicates
          console.log("Received message via socket:", data.message);
          if (!messages.find((m) => m.id === data.message.id)) {
            addMessage(data.message);
          }
        }
      },
    );

    // socket.on("conversation_update", () => {
    //   refetchConvsRef.current();
    // });
  }, [addMessage, socket, messages, selectedConvId]); // addMessage từ Zustand — stable

  const unsubscribeFromMessages = useCallback(() => {
    socket.off("chat:message");
  }, [socket]);

  return {
    conversations,
    selectedConvId,
    selectedConv,
    messages,
    loadingConvs: convData.isLoading,
    loadingMsgs,
    sendingMsg,
    searchQuery,
    accountFilter,
    fetchConversations: convData.refetch,
    selectConversation,
    sendMessage,
    setSearchQuery,
    setAccountFilter,
    subscribeToMessages,
    unsubscribeFromMessages,
  };
}
