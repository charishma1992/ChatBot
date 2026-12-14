
import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
} from "react";

import AsyncStorage from "@react-native-async-storage/async-storage";

export type ChatMessage = {
  id: string;
  text: string;
  sender: "user" | "bot";
};

export type Conversation = {
  id: string;
  title: string;
  messages: ChatMessage[];
  updatedAt: number;
};

type ConversationContextType = {
  conversations: Conversation[];
  activeConversationId: string;
  activeConversation: Conversation | undefined;
  createConversation: () => string;
  selectConversation: (id: string) => void;
  addMessage: (message: ChatMessage) => void;
  renameConversation: (id: string, title: string) => void;
  deleteConversation: (id: string) => void;
};

const STORAGE_KEY = "@ai_engineering_assistant_conversations";

const WELCOME_MESSAGE: ChatMessage = {
  id: "welcome",
  text: "Hello! I'm your AI Engineering Assistant. How can I help you today?",
  sender: "bot",
};

const createInitialConversation = (): Conversation => ({
  id: `${Date.now()}-${Math.random()}`,
  title: "New Chat",
  messages: [{ ...WELCOME_MESSAGE }],
  updatedAt: Date.now(),
});

const ConversationContext =
  createContext<ConversationContextType | undefined>(undefined);

export function ConversationProvider({
  children,
}: {
  children: ReactNode;
}) {
  const initialConversation = createInitialConversation();

  const [conversations, setConversations] = useState<Conversation[]>([
    initialConversation,
  ]);

  const [activeConversationId, setActiveConversationId] =
    useState(initialConversation.id);

  const [isLoaded, setIsLoaded] = useState(false);

  // 1. Load saved conversations when the app starts
  useEffect(() => {
    const loadConversations = async () => {
      try {
        const savedData = await AsyncStorage.getItem(STORAGE_KEY);

        if (savedData) {
          const parsedData = JSON.parse(savedData);

          if (
            Array.isArray(parsedData.conversations) &&
            parsedData.conversations.length > 0
          ) {
            const savedConversations: Conversation[] =
              parsedData.conversations;

            const savedActiveId = parsedData.activeConversationId;

            const activeExists = savedConversations.some(
              (conversation) => conversation.id === savedActiveId
            );

            setConversations(savedConversations);

            setActiveConversationId(
              activeExists
                ? savedActiveId
                : savedConversations[0].id
            );
          }
        }
      } catch (error) {
        console.error("Error loading conversations:", error);
      } finally {
        setIsLoaded(true);
      }
    };

    loadConversations();
  }, []);

  // 2. Save conversations whenever they change
  useEffect(() => {
    if (!isLoaded) return;

    const saveConversations = async () => {
      try {
        const dataToSave = {
          conversations,
          activeConversationId,
        };

        await AsyncStorage.setItem(
          STORAGE_KEY,
          JSON.stringify(dataToSave)
        );
      } catch (error) {
        console.error("Error saving conversations:", error);
      }
    };

    saveConversations();
  }, [conversations, activeConversationId, isLoaded]);

  // 3. Get currently selected conversation
  const activeConversation = conversations.find(
    (conversation) => conversation.id === activeConversationId
  );

  // 4. Create a new conversation
  const createConversation = () => {
    const id = `${Date.now()}-${Math.random()}`;

    const newConversation: Conversation = {
      id,
      title: "New Chat",
      messages: [
        {
          ...WELCOME_MESSAGE,
          id: `${id}-welcome`,
        },
      ],
      updatedAt: Date.now(),
    };

    setConversations((previous) => [
      newConversation,
      ...previous,
    ]);

    setActiveConversationId(id);

    return id;
  };

  // 5. Select an existing conversation
  const selectConversation = (id: string) => {
    setActiveConversationId(id);
  };

  // 6. Add a message to the active conversation
  const addMessage = (message: ChatMessage) => {
    setConversations((previous) =>
      previous.map((conversation) => {
        if (conversation.id !== activeConversationId) {
          return conversation;
        }

        const isFirstUserMessage =
          message.sender === "user" &&
          !conversation.messages.some(
            (item) => item.sender === "user"
          );

        return {
          ...conversation,

          title: isFirstUserMessage
            ? message.text.slice(0, 40)
            : conversation.title,

          messages: [
            ...conversation.messages,
            message,
          ],

          updatedAt: Date.now(),
        };
      })
    );
  };

  // 7. Rename a conversation
  const renameConversation = (id: string, title: string) => {
    const trimmedTitle = title.trim();

    if (!trimmedTitle) return;

    setConversations((previous) =>
      previous.map((conversation) =>
        conversation.id === id
          ? {
              ...conversation,
              title: trimmedTitle,
              updatedAt: Date.now(),
            }
          : conversation
      )
    );
  };

  // 8. Delete a conversation
  const deleteConversation = (id: string) => {
    const remaining = conversations.filter(
      (conversation) => conversation.id !== id
    );

    if (remaining.length === 0) {
      const replacement = createInitialConversation();

      setConversations([replacement]);
      setActiveConversationId(replacement.id);
      return;
    }

    setConversations(remaining);

    if (activeConversationId === id) {
      setActiveConversationId(remaining[0].id);
    }
  };

  return (
    <ConversationContext.Provider
      value={{
        conversations,
        activeConversationId,
        activeConversation,
        createConversation,
        selectConversation,
        addMessage,
        renameConversation,
        deleteConversation,
      }}
    >
      {children}
    </ConversationContext.Provider>
  );
}

export function useConversation() {
  const context = useContext(ConversationContext);

  if (!context) {
    throw new Error(
      "useConversation must be used inside ConversationProvider"
    );
  }

  return context;
}
