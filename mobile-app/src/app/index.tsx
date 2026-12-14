
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from "react-native";

import { router } from "expo-router";
import Markdown from "react-native-markdown-display";
import { useState, useRef, useEffect } from "react";

import { Colors } from "@/constants/theme";
import {
  useConversation,
  ChatMessage,
} from "@/context/ConversationContext";

const theme = Colors.light;

export default function HomeScreen() {
  const [question, setQuestion] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const {
    conversations,
    activeConversation,
    createConversation,
    selectConversation,
    addMessage,
  } = useConversation();

  const messages: ChatMessage[] = activeConversation?.messages ?? [];

  const flatListRef = useRef<FlatList<ChatMessage>>(null);

  // Send message to FastAPI backend
  const sendMessage = async () => {
    const currentQuestion = question.trim();

    if (!currentQuestion || isLoading) return;

    // Make sure an active conversation exists
    if (!activeConversation) {
      createConversation();
      return;
    }

    const userMessage: ChatMessage = {
      id: `${Date.now()}-user`,
      text: currentQuestion,
      sender: "user",
    };

    // Save user message in shared conversation state
    addMessage(userMessage);

    setQuestion("");
    setIsLoading(true);

    try {
      const response = await fetch("https://chatbot-8weg.onrender.com/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          question: currentQuestion,
        }),
      });

      if (!response.ok) {
        throw new Error(`API error: ${response.status}`);
      }

      const data = await response.json();

      const botMessage: ChatMessage = {
        id: `${Date.now()}-bot`,
        text: data.answer ?? "I received an empty response.",
        sender: "bot",
      };

      // Save AI response in shared conversation state
      addMessage(botMessage);
    } catch (error) {
      console.error("Chat error:", error);

      const errorMessage: ChatMessage = {
        id: `${Date.now()}-error`,
        text: "Sorry, I couldn't connect to Gemini. Please try again.",
        sender: "bot",
      };

      addMessage(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  // Start a new conversation or reuse an existing empty one
  const handleNewChat = () => {
    if (isLoading) return;

    const activeHasUserMessages = messages.some(
      (message) => message.sender === "user"
    );

    if (!activeHasUserMessages) {
      return;
    }

    const existingEmptyConversation = conversations.find(
      (conversation) =>
        !conversation.messages.some(
          (message) => message.sender === "user"
        )
    );

    if (existingEmptyConversation) {
      selectConversation(existingEmptyConversation.id);
    } else {
      createConversation();
    }

    setQuestion("");
  };

  useEffect(() => {
    flatListRef.current?.scrollToEnd({ animated: true });
  }, [messages, isLoading]);

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerBrand}>
          <View style={styles.logo}>
            <Text style={styles.logoText}>AI</Text>
          </View>

          <View>
            <Text style={styles.title}>AI Assistant</Text>
            <Text style={styles.subtitle}>Powered by Gemini</Text>
          </View>
        </View>

        <View style={styles.headerActions}>
          <TouchableOpacity
            style={styles.historyButton}
            onPress={() => router.push("/history")}
          >
            <Text style={styles.historyButtonText}>History</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.clearButton}
            onPress={handleNewChat}
            disabled={isLoading}
          >
            <Text style={styles.clearButtonText}>+ New Chat</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Chat Messages */}
      <FlatList
        ref={flatListRef}
        style={styles.chat}
        contentContainerStyle={styles.chatContent}
        data={messages}
        keyExtractor={(item) => item.id}
        keyboardShouldPersistTaps="handled"
        renderItem={({ item }) => (
          <View
            style={[
              styles.message,
              item.sender === "user"
                ? styles.userMessage
                : styles.botMessage,
            ]}
          >
            {item.sender === "bot" ? (
              <Markdown style={markdownStyles}>
                {item.text}
              </Markdown>
            ) : (
              <Text style={styles.messageText}>
                {item.text}
              </Text>
            )}
          </View>
        )}
      />

      {/* Loading Indicator */}
      {isLoading && (
        <View style={styles.loadingContainer}>
          <ActivityIndicator
            size="small"
            color={theme.primary}
          />
          <Text style={styles.loadingText}>
            Gemini is thinking...
          </Text>
        </View>
      )}

      {/* Message Input */}
      <View style={styles.inputOuterContainer}>
        <View style={styles.inputContainer}>
          <TextInput
            style={styles.input}
            placeholder="Ask me anything..."
            placeholderTextColor={theme.muted}
            value={question}
            onChangeText={setQuestion}
            multiline
            maxLength={5000}
            editable={!isLoading}
          />

          <TouchableOpacity
            style={[
              styles.sendButton,
              (!question.trim() || isLoading) &&
                styles.sendButtonDisabled,
            ]}
            onPress={sendMessage}
            disabled={!question.trim() || isLoading}
          >
            <Text style={styles.sendText}>
              {isLoading ? "..." : "Send"}
            </Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.footerText}>
          AI can make mistakes. Verify important information.
        </Text>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.background,
  },

  header: {
    backgroundColor: theme.surface,
    paddingHorizontal: 20,
    paddingTop: Platform.OS === "web" ? 20 : 55,
    paddingBottom: 16,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderBottomWidth: 1,
    borderBottomColor: theme.border,
  },

  headerBrand: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },

  logo: {
    width: 42,
    height: 42,
    borderRadius: 13,
    backgroundColor: theme.primary,
    justifyContent: "center",
    alignItems: "center",
  },

  logoText: {
    color: "#FFFFFF",
    fontSize: 17,
    fontWeight: "bold",
  },

  title: {
    color: theme.textPrimary,
    fontSize: 19,
    fontWeight: "700",
  },

  subtitle: {
    color: theme.textSecondary,
    fontSize: 12,
    marginTop: 3,
  },

  clearButton: {
    backgroundColor: theme.primaryLight,
    paddingHorizontal: 13,
    paddingVertical: 9,
    borderRadius: 10,
  },

  clearButtonText: {
    color: theme.primary,
    fontSize: 13,
    fontWeight: "600",
  },

  chat: {
    flex: 1,
  },

  chatContent: {
    padding: 16,
    paddingBottom: 24,
  },

  message: {
    padding: 15,
    borderRadius: 16,
    marginBottom: 14,
    maxWidth: "88%",
  },

  userMessage: {
    backgroundColor: theme.userBubble,
    alignSelf: "flex-end",
    borderBottomRightRadius: 5,
  },

  botMessage: {
    backgroundColor: theme.aiBubble,
    alignSelf: "flex-start",
    borderBottomLeftRadius: 5,
    borderWidth: 1,
    borderColor: theme.border,
    width: "88%",
  },

  messageText: {
    fontSize: 15,
    color: theme.textPrimary,
    lineHeight: 23,
  },

  loadingContainer: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 12,
    gap: 10,
  },

  loadingText: {
    fontSize: 13,
    color: theme.textSecondary,
  },

  inputOuterContainer: {
    backgroundColor: theme.surface,
    paddingHorizontal: 14,
    paddingTop: 12,
    paddingBottom: Platform.OS === "web" ? 12 : 18,
    borderTopWidth: 1,
    borderTopColor: theme.border,
  },

  inputContainer: {
    flexDirection: "row",
    alignItems: "flex-end",
    backgroundColor: theme.inputBackground,
    borderWidth: 1,
    borderColor: theme.border,
    borderRadius: 16,
    padding: 7,
  },

  input: {
    flex: 1,
    fontSize: 15,
    color: theme.textPrimary,
    paddingHorizontal: 10,
    paddingVertical: 10,
    maxHeight: 110,
    minHeight: 42,
    outlineStyle: "none",
  } as any,

  sendButton: {
    backgroundColor: theme.primary,
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderRadius: 12,
    marginLeft: 6,
  },

  sendButtonDisabled: {
    opacity: 0.45,
  },

  sendText: {
    color: "#FFFFFF",
    fontWeight: "600",
    fontSize: 14,
  },

  footerText: {
    textAlign: "center",
    color: theme.muted,
    fontSize: 11,
    marginTop: 9,
  },

  headerActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },

  historyButton: {
    backgroundColor: theme.backgroundSelected,
    paddingHorizontal: 13,
    paddingVertical: 9,
    borderRadius: 10,
  },

  historyButtonText: {
    color: theme.textPrimary,
    fontSize: 13,
    fontWeight: "600",
  },
});

const markdownStyles = StyleSheet.create({
  body: {
    color: theme.textPrimary,
    fontSize: 15,
    lineHeight: 23,
  },

  heading1: {
    fontSize: 22,
    fontWeight: "700",
    color: theme.textPrimary,
  },

  heading2: {
    fontSize: 19,
    fontWeight: "700",
    color: theme.textPrimary,
  },

  heading3: {
    fontSize: 17,
    fontWeight: "600",
    color: theme.textPrimary,
  },

  strong: {
    fontWeight: "700",
    color: theme.textPrimary,
  },

  paragraph: {
    marginTop: 4,
    marginBottom: 10,
  },

  code_inline: {
    backgroundColor: theme.backgroundElement,
    color: theme.primary,
    borderRadius: 4,
  },

  code_block: {
    backgroundColor: "#EEF1F5",
    color: "#1F2937",
    padding: 12,
    borderRadius: 8,
  },

  fence: {
    backgroundColor: "#EEF1F5",
    color: "#1F2937",
    padding: 12,
    borderRadius: 8,
  },

  bullet_list: {
    marginVertical: 5,
  },

  ordered_list: {
    marginVertical: 5,
  },

  link: {
    color: theme.primary,
  },
});
