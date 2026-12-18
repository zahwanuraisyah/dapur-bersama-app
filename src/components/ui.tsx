import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { PropsWithChildren, ReactNode } from 'react';
import {
  ActivityIndicator,
  Image,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useApp } from '@/lib/store';
import { fonts } from '@/lib/theme';
import type { Recipe } from '@/lib/types';

export function Screen({ children }: PropsWithChildren) {
  const { colors } = useApp();
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }} edges={['top']}>
      {children}
    </SafeAreaView>
  );
}

export function BrandMark({ size = 44 }: { size?: number }) {
  const { colors } = useApp();
  return (
    <View
      style={{
        width: size, height: size, borderRadius: size * 0.28,
        backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center',
      }}>
      <Ionicons name="restaurant" size={size * 0.55} color="#FFFFFF" />
    </View>
  );
}

export function Header({
  title,
  subtitle,
  right,
  back = true,
}: {
  title: string;
  subtitle?: string;
  right?: ReactNode;
  back?: boolean;
}) {
  const { colors } = useApp();
  return (
    <View style={styles.header}>
      {back ? (
        <Pressable
          accessibilityLabel="Back"
          onPress={() => router.back()}
          style={[styles.iconButton, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Ionicons name="arrow-back" size={21} color={colors.text} />
        </Pressable>
      ) : (
        <View style={styles.iconButton} />
      )}
      <View style={{ flex: 1, alignItems: 'center' }}>
        <Text style={[styles.headerTitle, { color: colors.text }]}>{title}</Text>
        {subtitle ? <Text style={[styles.small, { color: colors.muted }]}>{subtitle}</Text> : null}
      </View>
      <View style={styles.headerRight}>{right}</View>
    </View>
  );
}

export function PrimaryButton({
  title,
  onPress,
  loading,
  disabled,
  variant = 'primary',
  icon,
}: {
  title: string;
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
  variant?: 'primary' | 'secondary' | 'danger';
  icon?: keyof typeof Ionicons.glyphMap;
}) {
  const { colors } = useApp();
  const background =
    variant === 'primary' ? colors.primary : variant === 'danger' ? colors.error : colors.surface;
  const color = variant === 'secondary' ? colors.primary : colors.onPrimary;
  return (
    <Pressable
      disabled={disabled || loading}
      onPress={onPress}
      style={({ pressed }) => [
        styles.primaryButton,
        {
          backgroundColor: background,
          borderColor: variant === 'secondary' ? colors.border : background,
          opacity: disabled ? 0.45 : pressed ? 0.86 : 1,
        },
      ]}>
      {loading ? (
        <ActivityIndicator color={color} />
      ) : (
        <>
          {icon ? <Ionicons name={icon} size={19} color={color} /> : null}
          <Text style={[styles.buttonText, { color }]}>{title}</Text>
        </>
      )}
    </Pressable>
  );
}

export function Field({
  label,
  error,
  icon,
  ...props
}: TextInputProps & {
  label: string;
  error?: string;
  icon?: keyof typeof Ionicons.glyphMap;
}) {
  const { colors } = useApp();
  return (
    <View style={{ gap: 7 }}>
      <Text style={[styles.label, { color: colors.text }]}>{label}</Text>
      <View
        style={[
          styles.inputWrap,
          {
            backgroundColor: colors.surface,
            borderColor: error ? colors.error : colors.border,
          },
        ]}>
        {icon ? <Ionicons name={icon} size={19} color={colors.muted} /> : null}
        <TextInput
          {...props}
          placeholderTextColor={colors.muted}
          style={[styles.input, { color: colors.text }, props.style]}
        />
      </View>
      {error ? <Text style={[styles.errorText, { color: colors.error }]}>{error}</Text> : null}
    </View>
  );
}

export function Chip({
  label,
  active,
  onPress,
}: {
  label: string;
  active?: boolean;
  onPress: () => void;
}) {
  const { colors } = useApp();
  return (
    <Pressable
      onPress={onPress}
      style={[
        styles.chip,
        {
          backgroundColor: active ? colors.primary : colors.surface,
          borderColor: active ? colors.primary : colors.border,
        },
      ]}>
      <Text style={[styles.chipText, { color: active ? colors.onPrimary : colors.text }]}>
        {label}
      </Text>
    </Pressable>
  );
}

export function Avatar({
  uri,
  name,
  size = 44,
}: {
  uri?: string;
  name: string;
  size?: number;
}) {
  const { colors } = useApp();
  if (uri) {
    return (
      <Image
        source={{ uri }}
        style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: colors.sage }}
      />
    );
  }
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: colors.sage,
        alignItems: 'center',
        justifyContent: 'center',
      }}>
      <Text style={{ fontFamily: fonts.bold, color: colors.primary, fontSize: size * 0.38 }}>
        {name.trim().charAt(0).toUpperCase() || 'D'}
      </Text>
    </View>
  );
}

export function RecipeImage({ uri, style }: { uri?: string; style: any }) {
  const { colors } = useApp();
  if (!uri) {
    return (
      <View
        style={[
          style,
          { backgroundColor: colors.sageSoft, alignItems: 'center', justifyContent: 'center' },
        ]}>
        <Ionicons name="restaurant-outline" size={34} color={colors.primary} />
      </View>
    );
  }
  return <Image source={{ uri }} style={[style, { backgroundColor: colors.sageSoft }]} />;
}

export function RecipeActions({ recipe, compact = false }: { recipe: Recipe; compact?: boolean }) {
  const {
    colors, currentUser, likedRecipeIds, bookmarkedRecipeIds,
    toggleLike, toggleBookmark, preferences,
  } = useApp();
  const like = () =>
    currentUser ? toggleLike(recipe.id) : promptLogin(`/recipe/${recipe.id}`);
  const bookmark = () =>
    currentUser ? toggleBookmark(recipe.id) : promptLogin(`/recipe/${recipe.id}`);
  const liked = likedRecipeIds.includes(recipe.id);
  const bookmarked = bookmarkedRecipeIds.includes(recipe.id);
  return (
    <View style={styles.actions}>
      <Pressable
        accessibilityLabel={liked ? 'Unlike recipe' : 'Like recipe'}
        onPress={like}
        style={styles.action}>
        <Ionicons
          name={liked ? 'heart' : 'heart-outline'}
          size={compact ? 18 : 20}
          color={liked ? colors.error : colors.muted}
        />
        {preferences.showLikeCount ? (
          <Text style={[styles.meta, { color: colors.muted }]}>{recipe.likesCount}</Text>
        ) : null}
      </Pressable>
      <View style={styles.action}>
        <Ionicons name="chatbubble-outline" size={compact ? 17 : 19} color={colors.muted} />
        <Text style={[styles.meta, { color: colors.muted }]}>{recipe.commentsCount}</Text>
      </View>
      <Pressable
        accessibilityLabel={bookmarked ? 'Remove from favorites' : 'Save to favorites'}
        onPress={bookmark}
        style={styles.action}>
        <Ionicons
          name={bookmarked ? 'bookmark' : 'bookmark-outline'}
          size={compact ? 18 : 20}
          color={bookmarked ? colors.primary : colors.muted}
        />
      </Pressable>
    </View>
  );
}

export function CompactRecipeCard({ recipe }: { recipe: Recipe }) {
  const { colors, profileById, categoryById } = useApp();
  const author = profileById(recipe.authorId);
  const category = categoryById(recipe.categoryId);
  return (
    <Pressable
      onPress={() => router.push(`/recipe/${recipe.id}`)}
      style={[
        styles.compactCard,
        { backgroundColor: colors.surface, borderColor: colors.border },
      ]}>
      <RecipeImage uri={recipe.imageUrl} style={styles.compactImage} />
      <View style={{ flex: 1, gap: 3 }}>
        {category ? (
          <Text style={[styles.meta, { color: colors.primary, fontFamily: fonts.bold }]}>
            {category.name}
          </Text>
        ) : null}
        <Text numberOfLines={2} style={[styles.cardTitle, { color: colors.text }]}>
          {recipe.title}
        </Text>
        <Text numberOfLines={1} style={[styles.meta, { color: colors.muted }]}>
          {author?.fullName ?? 'Dapur Bersama chef'}
          {recipe.rating ? `  ★ ${recipe.rating.toFixed(1)}` : ''}
        </Text>
        <Text style={[styles.meta, { color: colors.muted }]}>
          {recipe.prepMinutes + recipe.cookMinutes} min • {recipe.difficulty}
        </Text>
        <RecipeActions recipe={recipe} compact />
      </View>
    </Pressable>
  );
}

export function FeaturedRecipeCard({ recipe }: { recipe: Recipe }) {
  const { colors, currentUser, profileById, bookmarkedRecipeIds, toggleBookmark, preferences } =
    useApp();
  const author = profileById(recipe.authorId);
  const bookmarked = bookmarkedRecipeIds.includes(recipe.id);
  return (
    <Pressable
      onPress={() => router.push(`/recipe/${recipe.id}`)}
      style={[
        styles.featuredCard,
        { backgroundColor: colors.surface, borderColor: colors.border },
      ]}>
      <View>
        <RecipeImage uri={recipe.imageUrl} style={styles.featuredImage} />
        <View style={[styles.featuredBadge, { backgroundColor: colors.primary }]}>
          <Text style={{ color: '#FFFFFF', fontFamily: fonts.bold, fontSize: 9 }}>
            {recipe.recommended ? 'POPULAR' : 'NEW'}
          </Text>
        </View>
        <Pressable
          accessibilityLabel="Save recipe"
          onPress={() =>
            currentUser ? toggleBookmark(recipe.id) : promptLogin(`/recipe/${recipe.id}`)
          }
          style={styles.bookmarkFloating}>
          <Ionicons
            name={bookmarked ? 'bookmark' : 'bookmark-outline'}
            size={18}
            color={colors.primary}
          />
        </Pressable>
      </View>
      <View style={{ padding: 12, gap: 5 }}>
        <Text numberOfLines={2} style={[styles.featuredTitle, { color: colors.text }]}>
          {recipe.title}
        </Text>
        <Text numberOfLines={1} style={[styles.meta, { color: colors.muted }]}>
          {author?.fullName}
          {recipe.rating ? `  ★ ${recipe.rating.toFixed(1)}` : ''}
        </Text>
        <Text style={[styles.meta, { color: colors.muted }]}>
          {recipe.prepMinutes + recipe.cookMinutes} min • {recipe.difficulty}
        </Text>
        <View style={styles.actions}>
          <Ionicons name="heart" size={15} color={colors.error} />
          {preferences.showLikeCount ? (
            <Text style={[styles.meta, { color: colors.muted }]}>{recipe.likesCount}</Text>
          ) : null}
          <Ionicons name="chatbubble-outline" size={15} color={colors.muted} />
          <Text style={[styles.meta, { color: colors.muted }]}>{recipe.commentsCount}</Text>
        </View>
      </View>
    </Pressable>
  );
}

export function EmptyState({
  icon,
  title,
  description,
  actionTitle,
  onAction,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  description: string;
  actionTitle?: string;
  onAction?: () => void;
}) {
  const { colors } = useApp();
  return (
    <View style={styles.empty}>
      <View style={[styles.emptyIcon, { backgroundColor: colors.sageSoft }]}>
        <Ionicons name={icon} size={34} color={colors.primary} />
      </View>
      <Text style={[styles.emptyTitle, { color: colors.text }]}>{title}</Text>
      <Text style={[styles.emptyDescription, { color: colors.muted }]}>{description}</Text>
      {actionTitle && onAction ? (
        <View style={{ width: '100%', maxWidth: 280 }}>
          <PrimaryButton title={actionTitle} onPress={onAction} />
        </View>
      ) : null}
    </View>
  );
}

/** Send a guest to Login, remembering where to return after auth. */
export function promptLogin(redirect: string) {
  router.push({ pathname: '/login', params: { redirect } });
}

/**
 * Friendly full-screen prompt shown to guests on account-only tabs
 * (Favorites, Create, Profile). Login returns to `redirect` afterwards.
 */
export function GuestPrompt({
  icon,
  title,
  description,
  redirect,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  description: string;
  redirect: string;
}) {
  const { colors } = useApp();
  return (
    <View style={styles.guestPrompt}>
      <View style={[styles.emptyIcon, { backgroundColor: colors.sageSoft }]}>
        <Ionicons name={icon} size={34} color={colors.primary} />
      </View>
      <Text style={[styles.emptyTitle, { color: colors.text }]}>{title}</Text>
      <Text style={[styles.emptyDescription, { color: colors.muted }]}>{description}</Text>
      <View style={{ width: '100%', maxWidth: 300, gap: 10 }}>
        <PrimaryButton title="Log In" onPress={() => promptLogin(redirect)} />
        <PrimaryButton
          title="Create Account"
          variant="secondary"
          onPress={() => router.push({ pathname: '/register', params: { redirect } })}
        />
      </View>
      <Pressable onPress={() => router.replace('/(tabs)')}>
        <Text style={{ color: colors.muted, fontFamily: fonts.semibold, fontSize: 13 }}>
          Continue as Guest
        </Text>
      </Pressable>
    </View>
  );
}

export function LoadingSkeleton() {
  const { colors } = useApp();
  return (
    <View style={{ padding: 20, gap: 16 }}>
      {[0, 1, 2, 3].map((item) => (
        <View
          key={item}
          style={[
            styles.skeleton,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}>
          <View style={[styles.skeletonImage, { backgroundColor: colors.surfaceMuted }]} />
          <View style={{ flex: 1, gap: 10 }}>
            <View style={[styles.skeletonLine, { backgroundColor: colors.surfaceMuted, width: '82%' }]} />
            <View style={[styles.skeletonLine, { backgroundColor: colors.surfaceMuted, width: '55%' }]} />
            <View style={[styles.skeletonLine, { backgroundColor: colors.surfaceMuted, width: '68%' }]} />
          </View>
        </View>
      ))}
    </View>
  );
}

export function ConfirmDialog({
  visible,
  title,
  description,
  confirmTitle,
  destructive = true,
  onCancel,
  onConfirm,
}: {
  visible: boolean;
  title: string;
  description: string;
  confirmTitle: string;
  destructive?: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  const { colors } = useApp();
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onCancel}>
      <View style={styles.modalBackdrop}>
        <View style={[styles.dialog, { backgroundColor: colors.surface }]}>
          <View
            style={[
              styles.dialogIcon,
              { backgroundColor: destructive ? '#FDECEC' : colors.sageSoft },
            ]}>
            <Ionicons
              name={destructive ? 'trash-outline' : 'log-out-outline'}
              size={28}
              color={destructive ? colors.error : colors.primary}
            />
          </View>
          <Text style={[styles.dialogTitle, { color: colors.text }]}>{title}</Text>
          <Text style={[styles.dialogDescription, { color: colors.muted }]}>{description}</Text>
          <View style={styles.dialogButtons}>
            <View style={{ flex: 1 }}>
              <PrimaryButton title="Cancel" variant="secondary" onPress={onCancel} />
            </View>
            <View style={{ flex: 1 }}>
              <PrimaryButton
                title={confirmTitle}
                variant={destructive ? 'danger' : 'primary'}
                onPress={onConfirm}
              />
            </View>
          </View>
        </View>
      </View>
    </Modal>
  );
}

export function Toast() {
  const { toast, colors } = useApp();
  if (!toast) return null;
  return (
    <View pointerEvents="none" style={styles.toastWrap}>
      <View style={[styles.toast, { backgroundColor: colors.primaryDark }]}>
        <Ionicons name="checkmark-circle" size={20} color="#FFFFFF" />
        <Text style={styles.toastText}>{toast}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    minHeight: 64,
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  headerTitle: { fontFamily: fonts.display, fontSize: 21 },
  headerRight: { width: 44, alignItems: 'flex-end' },
  iconButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryButton: {
    minHeight: 52,
    borderRadius: 999,
    borderWidth: 1,
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  buttonText: { fontFamily: fonts.bold, fontSize: 15 },
  label: { fontFamily: fonts.semibold, fontSize: 13 },
  inputWrap: {
    minHeight: 54,
    borderWidth: 1,
    borderRadius: 16,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  input: { flex: 1, fontFamily: fonts.regular, fontSize: 15, paddingVertical: 12 },
  errorText: { fontFamily: fonts.medium, fontSize: 12 },
  small: { fontFamily: fonts.regular, fontSize: 12 },
  chip: {
    minHeight: 38,
    borderRadius: 999,
    borderWidth: 1,
    paddingHorizontal: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipText: { fontFamily: fonts.semibold, fontSize: 13 },
  compactCard: {
    borderWidth: 1,
    borderRadius: 20,
    padding: 10,
    flexDirection: 'row',
    gap: 12,
  },
  compactImage: { width: 82, height: 82, borderRadius: 14 },
  cardTitle: { fontFamily: fonts.bold, fontSize: 15, lineHeight: 20 },
  meta: { fontFamily: fonts.medium, fontSize: 12 },
  actions: { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 2 },
  action: { minHeight: 28, flexDirection: 'row', alignItems: 'center', gap: 4 },
  featuredCard: {
    width: '100%',
    borderWidth: 1,
    borderRadius: 20,
    overflow: 'hidden',
  },
  featuredImage: { width: '100%', height: 118 },
  featuredTitle: { fontFamily: fonts.display, fontSize: 16, lineHeight: 21, minHeight: 42 },
  featuredBadge: {
    position: 'absolute', top: 9, left: 9, borderRadius: 999,
    paddingHorizontal: 8, paddingVertical: 4,
  },
  bookmarkFloating: {
    position: 'absolute',
    top: 9,
    right: 9,
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: 'rgba(255,255,255,0.94)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  empty: { alignItems: 'center', padding: 32, gap: 12 },
  guestPrompt: {
    flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32, gap: 14,
  },
  emptyIcon: {
    width: 76,
    height: 76,
    borderRadius: 38,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyTitle: { fontFamily: fonts.display, fontSize: 22, textAlign: 'center' },
  emptyDescription: {
    fontFamily: fonts.regular,
    fontSize: 14,
    lineHeight: 21,
    textAlign: 'center',
    maxWidth: 320,
  },
  skeleton: { borderWidth: 1, borderRadius: 18, padding: 12, flexDirection: 'row', gap: 12 },
  skeletonImage: { width: 82, height: 82, borderRadius: 14 },
  skeletonLine: { height: 13, borderRadius: 7 },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(43,24,12,0.48)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  dialog: { width: '100%', maxWidth: 390, borderRadius: 24, padding: 24, alignItems: 'center', gap: 12 },
  dialogIcon: { width: 64, height: 64, borderRadius: 32, alignItems: 'center', justifyContent: 'center' },
  dialogTitle: { fontFamily: fonts.display, fontSize: 23, textAlign: 'center' },
  dialogDescription: { fontFamily: fonts.regular, fontSize: 14, lineHeight: 21, textAlign: 'center' },
  dialogButtons: { flexDirection: 'row', gap: 12, width: '100%', marginTop: 8 },
  toastWrap: { position: 'absolute', left: 20, right: 20, bottom: 96, alignItems: 'center' },
  toast: {
    maxWidth: 420,
    borderRadius: 999,
    paddingHorizontal: 16,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  toastText: { color: '#FFFFFF', fontFamily: fonts.semibold, fontSize: 13 },
});
