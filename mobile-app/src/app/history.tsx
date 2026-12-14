
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  Modal,
} from "react-native";

import { useState } from "react";
import { router } from "expo-router";
import { Colors } from "@/constants/theme";
import { useConversation } from "@/context/ConversationContext";

const theme = Colors.light;

export default function HistoryScreen() {
  const [search, setSearch] = useState("");

  const {
    conversations,
    createConversation,
    selectConversation,
    renameConversation,
    deleteConversation,
  } = useConversation();

  const [selectedConversationId, setSelectedConversationId] =
    useState<string | null>(null);

  const [menuVisible, setMenuVisible] = useState(false);
  const [renameMode, setRenameMode] = useState(false);
  const [deleteMode, setDeleteMode] = useState(false);
  const [newTitle, setNewTitle] = useState("");

  const selectedConversation = conversations.find(
    (conversation) => conversation.id === selectedConversationId
  );

  const filteredConversations = conversations.filter(
    (conversation) =>
      conversation.title.toLowerCase().includes(search.toLowerCase()) ||
      conversation.messages.some((message) =>
        message.text.toLowerCase().includes(search.toLowerCase())
      )
  );

  const closeMenu = () => {
    setMenuVisible(false);
    setRenameMode(false);
    setDeleteMode(false);
    setSelectedConversationId(null);
  };

  const openMenu = (id: string, title: string) => {
    setSelectedConversationId(id);
    setNewTitle(title);
    setRenameMode(false);
    setDeleteMode(false);
    setMenuVisible(true);
  };

  const handleRename = () => {
    if (!selectedConversationId || !newTitle.trim()) return;

    renameConversation(selectedConversationId, newTitle);
    closeMenu();
  };

  const handleDelete = () => {
    if (!selectedConversationId) return;

    deleteConversation(selectedConversationId);
    closeMenu();
  };

  // Reuse an existing empty chat instead of creating duplicates.
  const handleNewChat = () => {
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

    router.replace("/");
  };

  const handleSelectConversation = (id: string) => {
    selectConversation(id);
    router.replace("/");
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <Text style={styles.backText}>‹</Text>
        </TouchableOpacity>

        <Text style={styles.headerTitle}>Chat History</Text>

        <TouchableOpacity onPress={handleNewChat}>
          <Text style={styles.newChat}>+ New</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.searchContainer}>
        <Text style={styles.searchIcon}>⌕</Text>

        <TextInput
          style={styles.searchInput}
          placeholder="Search conversations..."
          placeholderTextColor={theme.muted}
          value={search}
          onChangeText={setSearch}
        />
      </View>

      <FlatList
        data={filteredConversations}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        keyboardShouldPersistTaps="handled"
        ListEmptyComponent={
          <Text style={styles.emptyText}>
            {search
              ? "No conversations found."
              : "No conversations yet. Start a new chat!"}
          </Text>
        }
        renderItem={({ item }) => {
          const lastMessage = item.messages[item.messages.length - 1];
          const preview = lastMessage?.text ?? "No messages yet";
          const date = new Date(item.updatedAt).toLocaleDateString();

          return (
            <View style={styles.conversationCard}>
              <TouchableOpacity
                style={styles.conversationContent}
                onPress={() => handleSelectConversation(item.id)}
              >
                <View style={styles.conversationIcon}>
                  <Text style={styles.iconText}>AI</Text>
                </View>

                <View style={styles.conversationDetails}>
                  <Text
                    style={styles.conversationTitle}
                    numberOfLines={1}
                  >
                    {item.title}
                  </Text>

                  <Text style={styles.preview} numberOfLines={1}>
                    {preview}
                  </Text>

                  <Text style={styles.date}>{date}</Text>
                </View>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.moreButton}
                onPress={() => openMenu(item.id, item.title)}
              >
                <Text style={styles.moreIcon}>•••</Text>
              </TouchableOpacity>
            </View>
          );
        }}
      />

      <Modal
        visible={menuVisible}
        transparent
        animationType="slide"
        onRequestClose={closeMenu}
      >
        <View style={styles.modalOverlay}>
          <TouchableOpacity
            style={styles.modalBackdrop}
            activeOpacity={1}
            onPress={closeMenu}
          />

          <View style={styles.bottomSheet}>
            <View style={styles.sheetHandle} />

            {renameMode ? (
              <>
                <Text style={styles.sheetTitle}>
                  Rename conversation
                </Text>

                <TextInput
                  style={styles.renameInput}
                  value={newTitle}
                  onChangeText={setNewTitle}
                  placeholder="Enter conversation name"
                  placeholderTextColor={theme.muted}
                  autoFocus
                  maxLength={100}
                />

                <TouchableOpacity
                  style={[
                    styles.sheetPrimaryButton,
                    !newTitle.trim() && styles.disabledButton,
                  ]}
                  onPress={handleRename}
                  disabled={!newTitle.trim()}
                >
                  <Text style={styles.sheetPrimaryText}>Save</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.cancelButton}
                  onPress={closeMenu}
                >
                  <Text style={styles.cancelText}>Cancel</Text>
                </TouchableOpacity>
              </>
            ) : deleteMode ? (
              <>
                <Text style={styles.sheetTitle}>
                  Delete conversation?
                </Text>

                <Text style={styles.deleteDescription}>
                  Are you sure you want to delete{" "}
                  "{selectedConversation?.title}"?
                </Text>

                <TouchableOpacity
                  style={styles.deleteConfirmButton}
                  onPress={handleDelete}
                >
                  <Text style={styles.sheetPrimaryText}>
                    Delete conversation
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.cancelButton}
                  onPress={closeMenu}
                >
                  <Text style={styles.cancelText}>Cancel</Text>
                </TouchableOpacity>
              </>
            ) : (
              <>
                <Text style={styles.sheetTitle}>
                  {selectedConversation?.title}
                </Text>

                <TouchableOpacity
                  style={styles.sheetAction}
                  onPress={() => setRenameMode(true)}
                >
                  <Text style={styles.sheetActionText}>
                    ✏️ Rename
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.sheetAction}
                  onPress={() => setDeleteMode(true)}
                >
                  <Text style={styles.deleteActionText}>
                    🗑 Delete
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.cancelButton}
                  onPress={closeMenu}
                >
                  <Text style={styles.cancelText}>Cancel</Text>
                </TouchableOpacity>
              </>
            )}
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.background,
  },

  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingTop: 55,
    paddingBottom: 18,
    backgroundColor: theme.surface,
    borderBottomWidth: 1,
    borderBottomColor: theme.border,
  },

  backButton: {
    width: 38,
    height: 38,
    justifyContent: "center",
  },

  backText: {
    fontSize: 32,
    color: theme.textPrimary,
  },

  headerTitle: {
    fontSize: 19,
    fontWeight: "700",
    color: theme.textPrimary,
  },

  newChat: {
    color: theme.primary,
    fontWeight: "600",
  },

  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    margin: 16,
    paddingHorizontal: 14,
    backgroundColor: theme.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: theme.border,
  },

  searchIcon: {
    fontSize: 23,
    color: theme.textSecondary,
  },

  searchInput: {
    flex: 1,
    padding: 13,
    fontSize: 14,
    color: theme.textPrimary,
  },

  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 24,
    flexGrow: 1,
  },

  conversationCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: theme.surface,
    borderRadius: 14,
    padding: 15,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: theme.border,
  },

  conversationContent: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
  },

  conversationIcon: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: theme.primaryLight,
    justifyContent: "center",
    alignItems: "center",
  },

  iconText: {
    color: theme.primary,
    fontWeight: "700",
  },

  conversationDetails: {
    flex: 1,
    marginLeft: 12,
  },

  conversationTitle: {
    fontSize: 15,
    fontWeight: "600",
    color: theme.textPrimary,
  },

  preview: {
    fontSize: 12,
    color: theme.textSecondary,
    marginTop: 5,
  },

  date: {
    fontSize: 11,
    color: theme.muted,
    marginTop: 5,
  },

  moreButton: {
    padding: 12,
    marginLeft: 5,
  },

  moreIcon: {
    color: theme.textSecondary,
    fontWeight: "700",
  },

  emptyText: {
    textAlign: "center",
    color: theme.textSecondary,
    marginTop: 40,
    paddingHorizontal: 20,
  },

  modalOverlay: {
    flex: 1,
    justifyContent: "flex-end",
  },

  modalBackdrop: {
    ...StyleSheet.absoluteFill,
    backgroundColor: "rgba(20, 30, 45, 0.35)",
  },

  bottomSheet: {
    backgroundColor: theme.surface,
    paddingHorizontal: 22,
    paddingTop: 12,
    paddingBottom: 30,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
  },

  sheetHandle: {
    width: 42,
    height: 5,
    borderRadius: 5,
    backgroundColor: theme.border,
    alignSelf: "center",
    marginBottom: 20,
  },

  sheetTitle: {
    fontSize: 17,
    fontWeight: "700",
    color: theme.textPrimary,
    marginBottom: 18,
  },

  sheetAction: {
    paddingVertical: 17,
    borderBottomWidth: 1,
    borderBottomColor: theme.border,
  },

  sheetActionText: {
    fontSize: 15,
    color: theme.textPrimary,
  },

  deleteActionText: {
    fontSize: 15,
    color: "#DC4545",
  },

  deleteDescription: {
    color: theme.textSecondary,
    fontSize: 14,
    lineHeight: 21,
    marginBottom: 18,
  },

  deleteConfirmButton: {
    backgroundColor: "#DC4545",
    padding: 14,
    borderRadius: 12,
    alignItems: "center",
  },

  cancelButton: {
    marginTop: 16,
    padding: 15,
    borderRadius: 12,
    backgroundColor: theme.backgroundSelected,
    alignItems: "center",
  },

  cancelText: {
    color: theme.textPrimary,
    fontWeight: "600",
  },

  renameInput: {
    borderWidth: 1,
    borderColor: theme.border,
    backgroundColor: theme.inputBackground,
    borderRadius: 10,
    padding: 13,
    color: theme.textPrimary,
    marginBottom: 15,
  },

  sheetPrimaryButton: {
    backgroundColor: theme.primary,
    padding: 14,
    borderRadius: 12,
    alignItems: "center",
  },

  disabledButton: {
    opacity: 0.45,
  },

  sheetPrimaryText: {
    color: "#FFFFFF",
    fontWeight: "600",
  },
});
