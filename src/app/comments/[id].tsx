import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { Avatar, ConfirmDialog, EmptyState, Header, PrimaryButton, promptLogin, Screen } from '@/components/ui';
import { useApp } from '@/lib/store';
import { fonts } from '@/lib/theme';
import { relativeTime } from '@/lib/utils';

export default function CommentsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const {
    colors,
    comments,
    recipes,
    profileById,
    currentUser,
    addComment,
    updateComment,
    deleteComment,
    preferences,
    showToast,
  } = useApp();
  const [body, setBody] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const recipe = recipes.find((item) => item.id === id);
  const recipeComments = useMemo(
    () =>
      comments
        .filter((comment) => comment.recipeId === id)
        .sort((a, b) => +new Date(a.createdAt) - +new Date(b.createdAt)),
    [comments, id],
  );

  const submit = async () => {
    if (!body.trim() || sending) return;
    setSending(true);
    try {
      if (editingId) {
        await updateComment(editingId, body);
        showToast('Comment updated');
      } else {
        await addComment(id, body);
        showToast('Comment posted');
      }
      setBody('');
      setEditingId(null);
    } catch (error) {
      Alert.alert('Failed to post', error instanceof Error ? error.message : 'Please try again.');
    } finally {
      setSending(false);
    }
  };

  const remove = async () => {
    if (!deleteId) return;
    try {
      await deleteComment(deleteId);
      showToast('Comment deleted');
    } catch (error) {
      Alert.alert('Failed to delete', error instanceof Error ? error.message : 'Please try again.');
    } finally {
      setDeleteId(null);
    }
  };

  return (
    <Screen>
      <Header title={`Comments (${recipeComments.length})`} subtitle={recipe?.title} />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.content}>
          {recipeComments.length ? (
            recipeComments.map((comment) => {
              const author = profileById(comment.authorId);
              const own = comment.authorId === currentUser?.id;
              return (
                <View
                  key={comment.id}
                  style={[
                    styles.comment,
                    {
                      backgroundColor: editingId === comment.id ? colors.sageSoft : colors.surface,
                      borderColor: colors.border,
                    },
                  ]}>
                  <Avatar uri={author?.avatarUrl} name={author?.fullName ?? 'D'} size={42} />
                  <View style={{ flex: 1 }}>
                    <View style={styles.commentHeader}>
                      <Text style={[styles.name, { color: colors.text }]}>
                        {author?.fullName}
                        {own ? (
                          <Text style={{ color: colors.primary, fontSize: 10 }}>  YOU</Text>
                        ) : null}
                      </Text>
                      <Text style={[styles.time, { color: colors.muted }]}>
                        {relativeTime(comment.createdAt)}
                      </Text>
                    </View>
                    <Text style={[styles.body, { color: colors.muted }]}>{comment.body}</Text>
                    {own ? (
                      <View style={styles.ownActions}>
                        <Pressable
                          onPress={() => {
                            setEditingId(comment.id);
                            setBody(comment.body);
                          }}>
                          <Text style={{ color: colors.muted, fontFamily: fonts.semibold, fontSize: 12 }}>
                            Edit
                          </Text>
                        </Pressable>
                        <Pressable
                          onPress={() =>
                            preferences.confirmDelete
                              ? setDeleteId(comment.id)
                              : deleteComment(comment.id)
                          }>
                          <Text style={{ color: colors.muted, fontFamily: fonts.semibold, fontSize: 12 }}>
                            Delete
                          </Text>
                        </Pressable>
                      </View>
                    ) : null}
                    {editingId === comment.id ? (
                      <Text style={{ color: colors.primary, fontFamily: fonts.bold, fontSize: 11, marginTop: 6 }}>
                        Editing
                      </Text>
                    ) : null}
                  </View>
                  {own ? (
                    <Pressable
                      accessibilityLabel="Comment menu"
                      onPress={() =>
                        Alert.alert('My Comment', 'Choose an action for this comment.', [
                          {
                            text: 'Edit',
                            onPress: () => {
                              setEditingId(comment.id);
                              setBody(comment.body);
                            },
                          },
                          {
                            text: 'Delete',
                            style: 'destructive',
                            onPress: () =>
                              preferences.confirmDelete
                                ? setDeleteId(comment.id)
                                : deleteComment(comment.id),
                          },
                          { text: 'Cancel', style: 'cancel' },
                        ])
                      }>
                      <Ionicons name="ellipsis-vertical" size={20} color={colors.muted} />
                    </Pressable>
                  ) : null}
                </View>
              );
            })
          ) : (
            <EmptyState
              icon="chatbubble-outline"
              title="No comments yet"
              description="Be the first to share your thoughts on this recipe."
            />
          )}
        </ScrollView>

        {!currentUser ? (
          <View style={[styles.guestComposer, { backgroundColor: colors.surface, borderTopColor: colors.border }]}>
            <Text style={{ flex: 1, color: colors.muted, fontFamily: fonts.regular, fontSize: 13 }}>
              Log in to join the conversation.
            </Text>
            <View style={{ width: 120 }}>
              <PrimaryButton title="Log In" onPress={() => promptLogin(`/comments/${id}`)} />
            </View>
          </View>
        ) : (
        <View style={[styles.composer, { backgroundColor: colors.surface, borderTopColor: colors.border }]}>
          {editingId ? (
            <Pressable
              onPress={() => {
                setEditingId(null);
                setBody('');
              }}>
              <Text style={{ color: colors.error, fontFamily: fonts.bold }}>Cancel</Text>
            </Pressable>
          ) : (
            <Avatar uri={currentUser?.avatarUrl} name={currentUser?.fullName ?? 'D'} size={40} />
          )}
          <TextInput
            value={body}
            onChangeText={setBody}
            placeholder="Add a cooking tip or comment..."
            placeholderTextColor={colors.muted}
            multiline
            style={[styles.input, { color: colors.text, backgroundColor: colors.background }]}
          />
          <Pressable
            disabled={!body.trim() || sending}
            onPress={submit}
            style={[
              styles.send,
              { backgroundColor: colors.primary, opacity: !body.trim() || sending ? 0.45 : 1 },
            ]}>
            <Ionicons name={editingId ? 'checkmark' : 'send'} size={19} color={colors.onPrimary} />
          </Pressable>
        </View>
        )}
      </KeyboardAvoidingView>
      <ConfirmDialog
        visible={Boolean(deleteId)}
        title="Delete this comment?"
        description="Deleted comments cannot be restored."
        confirmTitle="Delete"
        onCancel={() => setDeleteId(null)}
        onConfirm={remove}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { padding: 20, paddingBottom: 30, gap: 12 },
  comment: { borderWidth: 1, borderRadius: 18, padding: 14, flexDirection: 'row', gap: 12 },
  commentHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
  name: { fontFamily: fonts.bold, fontSize: 14 },
  time: { fontFamily: fonts.medium, fontSize: 11 },
  body: { fontFamily: fonts.regular, fontSize: 14, lineHeight: 21, marginTop: 4 },
  ownActions: { flexDirection: 'row', gap: 16, marginTop: 8 },
  guestComposer: {
    borderTopWidth: 1,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  composer: {
    borderTopWidth: 1,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  input: {
    flex: 1,
    minHeight: 48,
    maxHeight: 110,
    borderRadius: 24,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontFamily: fonts.regular,
    fontSize: 14,
  },
  send: { width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center' },
});
