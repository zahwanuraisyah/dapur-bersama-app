import AsyncStorage from '@react-native-async-storage/async-storage';
import { useColorScheme } from 'react-native';
import {
  createContext,
  PropsWithChildren,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

import { categories as seedCategories, seedComments, seedProfiles, seedRecipes } from '@/data/seed';
import { isSupabaseConfigured, supabase, uploadImage } from './supabase';
import { darkColors, lightColors, ThemeColors } from './theme';
import type {
  Category,
  Preferences,
  Profile,
  Recipe,
  RecipeComment,
  RecipeInput,
} from './types';
import { simpleHash, uid } from './utils';

interface DemoAccount {
  email: string;
  passwordHash: string;
  profileId: string;
}

interface PersistedState {
  profiles: Profile[];
  recipes: Recipe[];
  comments: RecipeComment[];
  accounts: DemoAccount[];
  currentUserId: string | null;
  likedRecipeIds: string[];
  bookmarkedRecipeIds: string[];
  followedProfileIds: string[];
  preferences: Preferences;
}

interface AppContextValue {
  ready: boolean;
  loadingRemote: boolean;
  remoteError: string | null;
  isSupabaseConfigured: boolean;
  colors: ThemeColors;
  currentUser: Profile | null;
  profiles: Profile[];
  categories: Category[];
  recipes: Recipe[];
  comments: RecipeComment[];
  likedRecipeIds: string[];
  bookmarkedRecipeIds: string[];
  followedProfileIds: string[];
  isDark: boolean;
  preferences: Preferences;
  toast: string | null;
  showToast: (message: string) => void;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (fullName: string, email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  updateProfile: (input: Pick<Profile, 'fullName' | 'username' | 'city' | 'bio' | 'avatarUrl'>) => Promise<void>;
  changePassword: (currentPassword: string, newPassword: string) => Promise<void>;
  setPreferences: (next: Partial<Preferences>) => void;
  toggleLike: (recipeId: string) => Promise<void>;
  toggleBookmark: (recipeId: string) => Promise<void>;
  toggleFollow: (profileId: string) => Promise<void>;
  saveRecipe: (input: RecipeInput, recipeId?: string) => Promise<string>;
  deleteRecipe: (recipeId: string) => Promise<void>;
  addComment: (recipeId: string, body: string) => Promise<void>;
  updateComment: (commentId: string, body: string) => Promise<void>;
  deleteComment: (commentId: string) => Promise<void>;
  refreshRemote: () => Promise<void>;
  profileById: (id: string) => Profile | undefined;
  categoryById: (id: string) => Category | undefined;
}

const defaultPreferences: Preferences = {
  appearance: 'light',
  notifications: true,
  showLikeCount: true,
  confirmDelete: true,
  defaultSort: 'newest',
};

const initialState: PersistedState = {
  profiles: seedProfiles,
  recipes: seedRecipes,
  comments: seedComments,
  accounts: [
    {
      email: 'nadia@dapurbersama.id',
      passwordHash: simpleHash('demo123'),
      profileId: 'user-nadia',
    },
  ],
  currentUserId: null,
  likedRecipeIds: ['creamy-garlic-butter-salmon', 'warm-dark-chocolate-lava-cake'],
  bookmarkedRecipeIds: ['nasi-goreng-kampung-spesial', 'creamy-garlic-butter-salmon', 'warm-dark-chocolate-lava-cake'],
  followedProfileIds: [],
  preferences: defaultPreferences,
};

const STORAGE_KEY = 'dapur-bersama-state-v1';
const AppContext = createContext<AppContextValue | null>(null);

function mapRemoteRecipe(row: any): Recipe {
  return {
    id: row.id,
    authorId: row.author_id,
    categoryId: row.category_id,
    title: row.title,
    description: row.description,
    imageUrl: row.image_url ?? undefined,
    prepMinutes: row.prep_minutes,
    cookMinutes: row.cook_minutes,
    servings: row.servings,
    difficulty: row.difficulty,
    ingredients: (row.recipe_ingredients ?? [])
      .sort((a: any, b: any) => a.sort_order - b.sort_order)
      .map((item: any) => ({
        id: item.id,
        name: item.name,
        quantity: item.quantity,
        unit: item.unit,
        sortOrder: item.sort_order,
      })),
    steps: (row.recipe_steps ?? [])
      .sort((a: any, b: any) => a.sort_order - b.sort_order)
      .map((item: any) => ({
        id: item.id,
        description: item.description,
        imageUrl: item.image_url ?? undefined,
        sortOrder: item.sort_order,
      })),
    likesCount: row.recipe_likes?.[0]?.count ?? 0,
    savesCount: row.recipe_bookmarks?.[0]?.count ?? 0,
    rating: row.rating ? Number(row.rating) : undefined,
    commentsCount: row.recipe_comments?.[0]?.count ?? 0,
    createdAt: row.created_at,
    recommended: Boolean(row.is_recommended),
  };
}

export function AppProvider({ children }: PropsWithChildren) {
  const systemScheme = useColorScheme();
  const [state, setState] = useState<PersistedState>(initialState);
  const [categories, setCategories] = useState<Category[]>(seedCategories);
  const [ready, setReady] = useState(false);
  const [loadingRemote, setLoadingRemote] = useState(false);
  const [remoteError, setRemoteError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const hydrated = useRef(false);

  const showToast = useCallback((message: string) => {
    setToast(message);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 2600);
  }, []);

  const refreshRemote = useCallback(async () => {
    if (!supabase) return;
    setLoadingRemote(true);
    setRemoteError(null);
    try {
      const [categoryResult, profileResult, recipeResult, commentResult] = await Promise.all([
        supabase.from('categories').select('*').order('sort_order'),
        supabase.from('profiles').select('*'),
        supabase
          .from('recipes')
          .select(
            '*, recipe_ingredients(*), recipe_steps(*), recipe_likes(count), recipe_bookmarks(count), recipe_comments(count)',
          )
          .order('created_at', { ascending: false }),
        supabase.from('recipe_comments').select('*').order('created_at'),
      ]);

      const firstError =
        categoryResult.error || profileResult.error || recipeResult.error || commentResult.error;
      if (firstError) throw firstError;

      if (categoryResult.data?.length) {
        setCategories(
          categoryResult.data.map((item: any) => ({
            id: item.id,
            name: item.name,
            icon: item.icon || 'restaurant-outline',
          })),
        );
      }

      const {
        data: { user },
      } = await supabase.auth.getUser();

      let liked: string[] = [];
      let bookmarked: string[] = [];
      let followed: string[] = [];
      if (user) {
        const [likeResult, bookmarkResult, followResult] = await Promise.all([
          supabase.from('recipe_likes').select('recipe_id').eq('user_id', user.id),
          supabase.from('recipe_bookmarks').select('recipe_id').eq('user_id', user.id),
          supabase.from('profile_follows').select('following_id').eq('follower_id', user.id),
        ]);
        liked = (likeResult.data ?? []).map((item: any) => item.recipe_id);
        bookmarked = (bookmarkResult.data ?? []).map((item: any) => item.recipe_id);
        followed = (followResult.data ?? []).map((item: any) => item.following_id);
      }

      setState((prev) => ({
        ...prev,
        profiles: (profileResult.data ?? []).map((item: any) => ({
          id: item.id,
          email: item.email,
          fullName: item.full_name,
          username: item.username ?? undefined,
          city: item.city ?? undefined,
          bio: item.bio ?? '',
          avatarUrl: item.avatar_url ?? undefined,
        })),
        recipes: (recipeResult.data ?? []).map(mapRemoteRecipe),
        comments: (commentResult.data ?? []).map((item: any) => ({
          id: item.id,
          recipeId: item.recipe_id,
          authorId: item.author_id,
          body: item.body,
          createdAt: item.created_at,
          updatedAt: item.updated_at,
        })),
        currentUserId: user?.id ?? null,
        likedRecipeIds: liked,
        bookmarkedRecipeIds: bookmarked,
        followedProfileIds: followed,
      }));
    } catch (error) {
      setRemoteError(error instanceof Error ? error.message : 'Failed to load data from Supabase.');
    } finally {
      setLoadingRemote(false);
    }
  }, []);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        if (raw && mounted) {
          const parsed = JSON.parse(raw) as PersistedState;
          setState({ ...initialState, ...parsed, preferences: { ...defaultPreferences, ...parsed.preferences } });
        }
      } finally {
        hydrated.current = true;
        if (mounted) setReady(true);
      }

      if (supabase) {
        await refreshRemote();
        const {
          data: { subscription },
        } = supabase.auth.onAuthStateChange(() => {
          refreshRemote();
        });
        return () => subscription.unsubscribe();
      }
      return undefined;
    })();

    return () => {
      mounted = false;
    };
  }, [refreshRemote]);

  useEffect(() => {
    if (!hydrated.current || isSupabaseConfigured) return;
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(state)).catch(() => undefined);
  }, [state]);

  const currentUser = useMemo(
    () => state.profiles.find((profile) => profile.id === state.currentUserId) ?? null,
    [state.currentUserId, state.profiles],
  );

  const signIn = useCallback(
    async (email: string, password: string) => {
      const normalized = email.trim().toLowerCase();
      if (supabase) {
        const { error } = await supabase.auth.signInWithPassword({
          email: normalized,
          password,
        });
        if (error) throw new Error('Email or password is incorrect.');
        await refreshRemote();
        return;
      }

      const account = state.accounts.find((item) => item.email === normalized);
      if (!account || account.passwordHash !== simpleHash(password)) {
        throw new Error('Email or password is incorrect.');
      }
      setState((prev) => ({ ...prev, currentUserId: account.profileId }));
    },
    [refreshRemote, state.accounts],
  );

  const signUp = useCallback(
    async (fullName: string, email: string, password: string) => {
      const normalized = email.trim().toLowerCase();
      if (supabase) {
        const { data, error } = await supabase.auth.signUp({
          email: normalized,
          password,
          options: { data: { full_name: fullName.trim() } },
        });
        if (error) throw new Error(error.message);
        if (!data.session) {
          throw new Error(
            'Account created. Please check your email to confirm, then log in to Dapur Bersama.',
          );
        }
        await refreshRemote();
        return;
      }

      if (state.accounts.some((item) => item.email === normalized)) {
        throw new Error('This email is already registered. Please log in.');
      }
      const id = uid();
      const profile: Profile = {
        id,
        email: normalized,
        fullName: fullName.trim(),
        username: normalized.split('@')[0],
        city: '',
        bio: 'Home cook sharing everyday recipes with the community.',
      };
      setState((prev) => ({
        ...prev,
        profiles: [...prev.profiles, profile],
        accounts: [
          ...prev.accounts,
          { email: normalized, passwordHash: simpleHash(password), profileId: id },
        ],
        currentUserId: id,
        likedRecipeIds: [],
        bookmarkedRecipeIds: [],
        followedProfileIds: [],
      }));
    },
    [refreshRemote, state.accounts],
  );

  const signOut = useCallback(async () => {
    if (supabase) await supabase.auth.signOut();
    setState((prev) => ({ ...prev, currentUserId: null }));
  }, []);

  const updateProfile = useCallback(
    async (input: Pick<Profile, 'fullName' | 'username' | 'city' | 'bio' | 'avatarUrl'>) => {
      if (!currentUser) throw new Error('You need to log in first.');
      let avatarUrl = input.avatarUrl;
      if (supabase && avatarUrl) {
        avatarUrl = await uploadImage(avatarUrl, 'avatars', currentUser.id);
        const { error } = await supabase
          .from('profiles')
          .update({ full_name: input.fullName, username: input.username, city: input.city, bio: input.bio, avatar_url: avatarUrl })
          .eq('id', currentUser.id);
        if (error) throw error;
      }
      setState((prev) => ({
        ...prev,
        profiles: prev.profiles.map((profile) =>
          profile.id === currentUser.id ? { ...profile, ...input, avatarUrl } : profile,
        ),
      }));
    },
    [currentUser],
  );

  const changePassword = useCallback(
    async (currentPassword: string, newPassword: string) => {
      if (!currentUser) throw new Error('You need to log in first.');
      if (supabase) {
        const { error: signInError } = await supabase.auth.signInWithPassword({
          email: currentUser.email,
          password: currentPassword,
        });
        if (signInError) throw new Error('Current password is incorrect.');
        const { error } = await supabase.auth.updateUser({ password: newPassword });
        if (error) throw error;
        return;
      }

      const account = state.accounts.find((item) => item.profileId === currentUser.id);
      if (!account || account.passwordHash !== simpleHash(currentPassword)) {
        throw new Error('Current password is incorrect.');
      }
      setState((prev) => ({
        ...prev,
        accounts: prev.accounts.map((item) =>
          item.profileId === currentUser.id
            ? { ...item, passwordHash: simpleHash(newPassword) }
            : item,
        ),
      }));
    },
    [currentUser, state.accounts],
  );

  const setPreferences = useCallback((next: Partial<Preferences>) => {
    setState((prev) => ({ ...prev, preferences: { ...prev.preferences, ...next } }));
  }, []);

  const toggleLike = useCallback(
    async (recipeId: string) => {
      if (!currentUser) return;
      const active = state.likedRecipeIds.includes(recipeId);
      setState((prev) => ({
        ...prev,
        likedRecipeIds: active
          ? prev.likedRecipeIds.filter((id) => id !== recipeId)
          : [...prev.likedRecipeIds, recipeId],
        recipes: prev.recipes.map((recipe) =>
          recipe.id === recipeId
            ? { ...recipe, likesCount: Math.max(0, recipe.likesCount + (active ? -1 : 1)) }
            : recipe,
        ),
      }));
      if (supabase) {
        const query = active
          ? supabase
              .from('recipe_likes')
              .delete()
              .eq('recipe_id', recipeId)
              .eq('user_id', currentUser.id)
          : supabase.from('recipe_likes').insert({ recipe_id: recipeId, user_id: currentUser.id });
        const { error } = await query;
        if (error) {
          showToast('Failed to update like. Please try again.');
          refreshRemote();
        }
      }
    },
    [currentUser, refreshRemote, showToast, state.likedRecipeIds],
  );

  const toggleBookmark = useCallback(
    async (recipeId: string) => {
      if (!currentUser) return;
      const active = state.bookmarkedRecipeIds.includes(recipeId);
      setState((prev) => ({
        ...prev,
        bookmarkedRecipeIds: active
          ? prev.bookmarkedRecipeIds.filter((id) => id !== recipeId)
          : [...prev.bookmarkedRecipeIds, recipeId],
      }));
      showToast(active ? 'Removed from favorites' : 'Saved to favorites');
      if (supabase) {
        const query = active
          ? supabase
              .from('recipe_bookmarks')
              .delete()
              .eq('recipe_id', recipeId)
              .eq('user_id', currentUser.id)
          : supabase
              .from('recipe_bookmarks')
              .insert({ recipe_id: recipeId, user_id: currentUser.id });
        const { error } = await query;
        if (error) {
          showToast('Failed to update favorites. Please try again.');
          refreshRemote();
        }
      }
    },
    [currentUser, refreshRemote, showToast, state.bookmarkedRecipeIds],
  );


  const toggleFollow = useCallback(
    async (profileId: string) => {
      if (!currentUser || profileId === currentUser.id) return;
      const active = state.followedProfileIds.includes(profileId);
      setState((prev) => ({
        ...prev,
        followedProfileIds: active
          ? prev.followedProfileIds.filter((id) => id !== profileId)
          : [...prev.followedProfileIds, profileId],
      }));
      showToast(active ? 'Unfollowed chef' : 'Following chef');
      if (supabase) {
        const query = active
          ? supabase
              .from('profile_follows')
              .delete()
              .eq('follower_id', currentUser.id)
              .eq('following_id', profileId)
          : supabase
              .from('profile_follows')
              .insert({ follower_id: currentUser.id, following_id: profileId });
        const { error } = await query;
        if (error) {
          showToast('Failed to update follow. Please try again.');
          refreshRemote();
        }
      }
    },
    [currentUser, refreshRemote, showToast, state.followedProfileIds],
  );

  const saveRecipe = useCallback(
    async (input: RecipeInput, recipeId?: string) => {
      if (!currentUser) throw new Error('You need to log in first.');

      if (supabase) {
        const imageUrl = input.imageUrl
          ? await uploadImage(input.imageUrl, 'recipe-images', currentUser.id)
          : null;
        const payload = {
          author_id: currentUser.id,
          category_id: input.categoryId,
          title: input.title,
          description: input.description,
          image_url: imageUrl,
          prep_minutes: input.prepMinutes,
          cook_minutes: input.cookMinutes,
          servings: input.servings,
          difficulty: input.difficulty,
        };

        let id = recipeId;
        if (id) {
          const { error } = await supabase.from('recipes').update(payload).eq('id', id);
          if (error) throw error;
          await supabase.from('recipe_ingredients').delete().eq('recipe_id', id);
          await supabase.from('recipe_steps').delete().eq('recipe_id', id);
        } else {
          const { data, error } = await supabase.from('recipes').insert(payload).select('id').single();
          if (error) throw error;
          id = data.id;
        }

        const stepRows = await Promise.all(
          input.steps.map(async (step, index) => ({
            recipe_id: id,
            description: step.description,
            image_url: step.imageUrl
              ? await uploadImage(step.imageUrl, 'recipe-step-images', currentUser.id)
              : null,
            sort_order: index + 1,
          })),
        );

        const { error: ingredientError } = await supabase.from('recipe_ingredients').insert(
          input.ingredients.map((item, index) => ({
            recipe_id: id,
            name: item.name,
            quantity: item.quantity,
            unit: item.unit,
            sort_order: index + 1,
          })),
        );
        if (ingredientError) throw ingredientError;
        const { error: stepError } = await supabase.from('recipe_steps').insert(stepRows);
        if (stepError) throw stepError;
        await refreshRemote();
        return id!;
      }

      const id = recipeId ?? uid();
      const existing = state.recipes.find((recipe) => recipe.id === id);
      const recipe: Recipe = {
        id,
        authorId: currentUser.id,
        ...input,
        likesCount: existing?.likesCount ?? 0,
        commentsCount: existing?.commentsCount ?? 0,
        createdAt: existing?.createdAt ?? new Date().toISOString(),
        recommended: existing?.recommended,
      };
      setState((prev) => ({
        ...prev,
        recipes: existing
          ? prev.recipes.map((item) => (item.id === id ? recipe : item))
          : [recipe, ...prev.recipes],
      }));
      return id;
    },
    [currentUser, refreshRemote, state.recipes],
  );

  const deleteRecipe = useCallback(
    async (recipeId: string) => {
      if (supabase) {
        const { error } = await supabase.from('recipes').delete().eq('id', recipeId);
        if (error) throw error;
      }
      setState((prev) => ({
        ...prev,
        recipes: prev.recipes.filter((recipe) => recipe.id !== recipeId),
        comments: prev.comments.filter((comment) => comment.recipeId !== recipeId),
        likedRecipeIds: prev.likedRecipeIds.filter((id) => id !== recipeId),
        bookmarkedRecipeIds: prev.bookmarkedRecipeIds.filter((id) => id !== recipeId),
      }));
    },
    [],
  );

  const addComment = useCallback(
    async (recipeId: string, body: string) => {
      if (!currentUser) throw new Error('You need to log in first.');
      let comment: RecipeComment = {
        id: uid(),
        recipeId,
        authorId: currentUser.id,
        body: body.trim(),
        createdAt: new Date().toISOString(),
      };
      if (supabase) {
        const { data, error } = await supabase
          .from('recipe_comments')
          .insert({ recipe_id: recipeId, author_id: currentUser.id, body: body.trim() })
          .select('*')
          .single();
        if (error) throw error;
        comment = {
          id: data.id,
          recipeId: data.recipe_id,
          authorId: data.author_id,
          body: data.body,
          createdAt: data.created_at,
        };
      }
      setState((prev) => ({
        ...prev,
        comments: [...prev.comments, comment],
        recipes: prev.recipes.map((recipe) =>
          recipe.id === recipeId
            ? { ...recipe, commentsCount: recipe.commentsCount + 1 }
            : recipe,
        ),
      }));
    },
    [currentUser],
  );

  const updateComment = useCallback(async (commentId: string, body: string) => {
    if (supabase) {
      const { error } = await supabase
        .from('recipe_comments')
        .update({ body: body.trim(), updated_at: new Date().toISOString() })
        .eq('id', commentId);
      if (error) throw error;
    }
    setState((prev) => ({
      ...prev,
      comments: prev.comments.map((comment) =>
        comment.id === commentId
          ? { ...comment, body: body.trim(), updatedAt: new Date().toISOString() }
          : comment,
      ),
    }));
  }, []);

  const deleteComment = useCallback(async (commentId: string) => {
    const comment = state.comments.find((item) => item.id === commentId);
    if (supabase) {
      const { error } = await supabase.from('recipe_comments').delete().eq('id', commentId);
      if (error) throw error;
    }
    setState((prev) => ({
      ...prev,
      comments: prev.comments.filter((item) => item.id !== commentId),
      recipes: prev.recipes.map((recipe) =>
        recipe.id === comment?.recipeId
          ? { ...recipe, commentsCount: Math.max(0, recipe.commentsCount - 1) }
          : recipe,
      ),
    }));
  }, [state.comments]);

  const value: AppContextValue = {
    ready,
    loadingRemote,
    remoteError,
    isSupabaseConfigured,
    colors:
      state.preferences.appearance === 'dark' ||
      (state.preferences.appearance === 'system' && systemScheme === 'dark')
        ? darkColors
        : lightColors,
    isDark:
      state.preferences.appearance === 'dark' ||
      (state.preferences.appearance === 'system' && systemScheme === 'dark'),
    currentUser,
    profiles: state.profiles,
    categories,
    recipes: state.recipes,
    comments: state.comments,
    // Guests never see another account's likes/saves/follows.
    likedRecipeIds: currentUser ? state.likedRecipeIds : [],
    bookmarkedRecipeIds: currentUser ? state.bookmarkedRecipeIds : [],
    followedProfileIds: currentUser ? state.followedProfileIds : [],
    preferences: state.preferences,
    toast,
    showToast,
    signIn,
    signUp,
    signOut,
    updateProfile,
    changePassword,
    setPreferences,
    toggleLike,
    toggleBookmark,
    toggleFollow,
    saveRecipe,
    deleteRecipe,
    addComment,
    updateComment,
    deleteComment,
    refreshRemote,
    profileById: (id) => state.profiles.find((profile) => profile.id === id),
    categoryById: (id) => categories.find((category) => category.id === id),
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const value = useContext(AppContext);
  if (!value) throw new Error('useApp must be used within AppProvider');
  return value;
}
