import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { useState } from 'react';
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

import { Chip, Field, Header, PrimaryButton, RecipeImage, Screen } from '@/components/ui';
import { useApp } from '@/lib/store';
import { fonts } from '@/lib/theme';
import type { Difficulty, Ingredient, Recipe, RecipeInput, RecipeStep } from '@/lib/types';
import { uid } from '@/lib/utils';

const units = ['gram', 'ml', 'tbsp', 'tsp', 'pcs', 'cloves', 'slices', 'sheets', 'plates', 'to taste'];
const difficulties: Difficulty[] = ['Easy', 'Medium', 'Hard'];

async function pickImage() {
  const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (!permission.granted) {
    Alert.alert('Permission needed', 'Allow gallery access to choose a food photo.');
    return undefined;
  }
  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ['images'],
    allowsEditing: true,
    aspect: [4, 3],
    quality: 0.85,
  });
  return result.canceled ? undefined : result.assets[0].uri;
}

export function RecipeForm({
  initial,
  title,
  submitTitle,
  onSubmit,
}: {
  initial?: Recipe;
  title: string;
  submitTitle: string;
  onSubmit: (input: RecipeInput) => Promise<void>;
}) {
  const { colors, categories } = useApp();
  const [step, setStep] = useState(1);
  const [saving, setSaving] = useState(false);
  const [imageUrl, setImageUrl] = useState(initial?.imageUrl ?? '');
  const [name, setName] = useState(initial?.title ?? '');
  const [description, setDescription] = useState(initial?.description ?? '');
  const [categoryId, setCategoryId] = useState(initial?.categoryId ?? '');
  const [prep, setPrep] = useState(String(initial?.prepMinutes ?? 10));
  const [cook, setCook] = useState(String(initial?.cookMinutes ?? 20));
  const [servings, setServings] = useState(initial?.servings ?? 2);
  const [difficulty, setDifficulty] = useState<Difficulty>(initial?.difficulty ?? 'Easy');
  const [ingredients, setIngredients] = useState<Ingredient[]>(
    initial?.ingredients ?? [{ id: uid(), name: '', quantity: '', unit: 'gram', sortOrder: 1 }],
  );
  const [steps, setSteps] = useState<RecipeStep[]>(
    initial?.steps ?? [{ id: uid(), description: '', sortOrder: 1 }],
  );
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [openUnitId, setOpenUnitId] = useState<string | null>(null);

  const validateFirst = () => {
    const next: Record<string, string> = {};
    if (!imageUrl) next.image = 'A recipe photo is required.';
    if (!name.trim()) next.name = 'Recipe name is required.';
    if (!description.trim()) next.description = 'Short description is required.';
    if (!categoryId) next.category = 'Please choose a category.';
    if (!Number(prep) || Number(prep) < 0) next.prep = 'Enter a valid prep time.';
    if (!Number(cook) || Number(cook) <= 0) next.cook = 'Enter a valid cook time.';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const validateSecond = () => {
    const next: Record<string, string> = {};
    if (!ingredients.some((item) => item.name.trim() && item.quantity.trim())) {
      next.ingredients = 'Add at least one ingredient with its quantity.';
    }
    if (!steps.some((item) => item.description.trim())) {
      next.steps = 'Add at least one cooking step.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const move = <T,>(items: T[], index: number, direction: -1 | 1, setter: (items: T[]) => void) => {
    const target = index + direction;
    if (target < 0 || target >= items.length) return;
    const copy = [...items];
    [copy[index], copy[target]] = [copy[target], copy[index]];
    setter(copy);
  };

  const submit = async () => {
    if (!validateSecond()) return;
    setSaving(true);
    try {
      await onSubmit({
        title: name.trim(),
        description: description.trim(),
        imageUrl,
        categoryId,
        prepMinutes: Number(prep),
        cookMinutes: Number(cook),
        servings,
        difficulty,
        ingredients: ingredients
          .filter((item) => item.name.trim())
          .map((item, index) => ({ ...item, sortOrder: index + 1 })),
        steps: steps
          .filter((item) => item.description.trim())
          .map((item, index) => ({ ...item, sortOrder: index + 1 })),
      });
    } catch (error) {
      Alert.alert('Failed to save', error instanceof Error ? error.message : 'Please try again.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Screen>
      <Header title={step === 1 ? title : 'Ingredients & Steps'} subtitle={`${step} / 2`} />
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <View style={styles.progress}>
            {[1, 2].map((item) => (
              <View
                key={item}
                style={[
                  styles.progressBar,
                  { backgroundColor: step >= item ? colors.primary : colors.border },
                ]}
              />
            ))}
          </View>

          {step === 1 ? (
            <View style={styles.section}>
              <Text style={[styles.sectionTitle, { color: colors.text }]}>Recipe Photo</Text>
              <Pressable
                onPress={async () => {
                  const uri = await pickImage();
                  if (uri) setImageUrl(uri);
                }}
                style={[
                  styles.upload,
                  {
                    backgroundColor: colors.surface,
                    borderColor: errors.image ? colors.error : colors.border,
                  },
                ]}>
                {imageUrl ? (
                  <>
                    <RecipeImage uri={imageUrl} style={styles.uploadImage} />
                    <View style={styles.changePhoto}>
                      <Ionicons name="camera-outline" size={17} color="#FFFFFF" />
                      <Text style={styles.changePhotoText}>Change Photo</Text>
                    </View>
                  </>
                ) : (
                  <>
                    <Ionicons name="image-outline" size={38} color={colors.primary} />
                    <Text style={[styles.uploadTitle, { color: colors.text }]}>Tap to add a recipe photo</Text>
                    <Text style={[styles.meta, { color: colors.muted }]}>
                      Use a bright, clear photo of your dish
                    </Text>
                  </>
                )}
              </Pressable>
              {errors.image ? <Text style={{ color: colors.error }}>{errors.image}</Text> : null}

              <Field
                label="Recipe Name"
                placeholder="e.g. Grandma's Soto Ayam"
                value={name}
                onChangeText={setName}
                error={errors.name}
              />
              <Field
                label="Short Description"
                placeholder="Tell the community what makes this dish special..."
                value={description}
                onChangeText={setDescription}
                error={errors.description}
                multiline
                textAlignVertical="top"
                style={{ minHeight: 86 }}
              />

              <View style={{ gap: 9 }}>
                <Text style={[styles.label, { color: colors.text }]}>Category</Text>
                <View style={styles.chips}>
                  {categories.map((category) => (
                    <Chip
                      key={category.id}
                      label={category.name}
                      active={categoryId === category.id}
                      onPress={() => setCategoryId(category.id)}
                    />
                  ))}
                </View>
                {errors.category ? <Text style={{ color: colors.error }}>{errors.category}</Text> : null}
              </View>

              <View style={styles.twoColumns}>
                <View style={{ flex: 1 }}>
                  <Field
                    label="Prep Time (min)"
                    keyboardType="number-pad"
                    value={prep}
                    onChangeText={setPrep}
                    error={errors.prep}
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <Field
                    label="Cook Time (min)"
                    keyboardType="number-pad"
                    value={cook}
                    onChangeText={setCook}
                    error={errors.cook}
                  />
                </View>
              </View>

              <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                <Text style={[styles.label, { color: colors.text }]}>Servings</Text>
                <View style={styles.stepper}>
                  <Pressable
                    onPress={() => setServings(Math.max(1, servings - 1))}
                    style={[styles.stepperButton, { borderColor: colors.border }]}>
                    <Ionicons name="remove" size={20} color={colors.text} />
                  </Pressable>
                  <Text style={[styles.servings, { color: colors.text }]}>{servings} servings</Text>
                  <Pressable
                    onPress={() => setServings(Math.min(50, servings + 1))}
                    style={[styles.stepperButton, { borderColor: colors.border }]}>
                    <Ionicons name="add" size={20} color={colors.text} />
                  </Pressable>
                </View>
              </View>

              <View style={{ gap: 9 }}>
                <Text style={[styles.label, { color: colors.text }]}>Difficulty</Text>
                <View style={styles.chips}>
                  {difficulties.map((item) => (
                    <Chip
                      key={item}
                      label={item}
                      active={difficulty === item}
                      onPress={() => setDifficulty(item)}
                    />
                  ))}
                </View>
              </View>

              <PrimaryButton
                title="Next: Ingredients & Steps"
                icon="arrow-forward"
                onPress={() => validateFirst() && setStep(2)}
              />
            </View>
          ) : (
            <View style={styles.section}>
              <Text style={[styles.sectionTitle, { color: colors.text }]}>Ingredients ({ingredients.length})</Text>
              {ingredients.map((item, index) => (
                <View
                  key={item.id}
                  style={[styles.itemCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                  <View style={styles.itemHeader}>
                    <Ionicons name="reorder-three-outline" size={22} color={colors.muted} />
                    <Text style={[styles.itemTitle, { color: colors.text }]}>Ingredient {index + 1}</Text>
                    <Pressable onPress={() => move(ingredients, index, -1, setIngredients)}>
                      <Ionicons name="chevron-up" size={20} color={colors.muted} />
                    </Pressable>
                    <Pressable onPress={() => move(ingredients, index, 1, setIngredients)}>
                      <Ionicons name="chevron-down" size={20} color={colors.muted} />
                    </Pressable>
                    <Pressable
                      onPress={() =>
                        setIngredients(
                          ingredients.length === 1
                            ? [{ id: uid(), name: '', quantity: '', unit: 'gram', sortOrder: 1 }]
                            : ingredients.filter((ingredient) => ingredient.id !== item.id),
                        )
                      }>
                      <Ionicons name="trash-outline" size={20} color={colors.error} />
                    </Pressable>
                  </View>
                  <TextInput
                    value={item.name}
                    onChangeText={(value) =>
                      setIngredients(
                        ingredients.map((ingredient) =>
                          ingredient.id === item.id ? { ...ingredient, name: value } : ingredient,
                        ),
                      )
                    }
                    placeholder="Ingredient name"
                    placeholderTextColor={colors.muted}
                    style={[styles.smallInput, { color: colors.text, borderColor: colors.border }]}
                  />
                  <View style={styles.twoColumns}>
                    <TextInput
                      value={item.quantity}
                      onChangeText={(value) =>
                        setIngredients(
                          ingredients.map((ingredient) =>
                            ingredient.id === item.id
                              ? { ...ingredient, quantity: value }
                              : ingredient,
                          ),
                        )
                      }
                      placeholder="Qty"
                      keyboardType="decimal-pad"
                      placeholderTextColor={colors.muted}
                      style={[
                        styles.smallInput,
                        { flex: 1, color: colors.text, borderColor: colors.border },
                      ]}
                    />
                    <Pressable
                      onPress={() => setOpenUnitId(openUnitId === item.id ? null : item.id)}
                      style={[styles.unitButton, { borderColor: colors.border }]}>
                      <Text style={{ color: colors.text, fontFamily: fonts.semibold }}>{item.unit}</Text>
                      <Ionicons name="chevron-down" size={16} color={colors.muted} />
                    </Pressable>
                  </View>
                  {openUnitId === item.id ? (
                    <View style={[styles.dropdownMenu, { borderColor: colors.border, backgroundColor: colors.surface }]}>
                      <ScrollView nestedScrollEnabled style={styles.dropdownScroll}>
                        {units.map((unit) => {
                          const selected = item.unit === unit;
                          return (
                            <Pressable
                              key={unit}
                              onPress={() => {
                                setIngredients(
                                  ingredients.map((ingredient) =>
                                    ingredient.id === item.id ? { ...ingredient, unit } : ingredient,
                                  ),
                                );
                                setOpenUnitId(null);
                              }}
                              style={[styles.dropdownOption, { borderBottomColor: colors.border }]}>
                              <Text
                                style={{
                                  color: selected ? colors.primary : colors.text,
                                  fontFamily: selected ? fonts.bold : fonts.regular,
                                }}>
                                {unit}
                              </Text>
                              {selected ? (
                                <Ionicons name="checkmark" size={18} color={colors.primary} />
                              ) : null}
                            </Pressable>
                          );
                        })}
                      </ScrollView>
                    </View>
                  ) : null}
                </View>
              ))}
              {errors.ingredients ? (
                <Text style={{ color: colors.error }}>{errors.ingredients}</Text>
              ) : null}
              <PrimaryButton
                title="Add ingredient"
                variant="secondary"
                icon="add"
                onPress={() =>
                  setIngredients([
                    ...ingredients,
                    { id: uid(), name: '', quantity: '', unit: 'gram', sortOrder: ingredients.length + 1 },
                  ])
                }
              />

              <Text style={[styles.sectionTitle, { color: colors.text, marginTop: 12 }]}>
                Cooking Steps ({steps.length})
              </Text>
              {steps.map((item, index) => (
                <View
                  key={item.id}
                  style={[styles.itemCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                  <View style={styles.itemHeader}>
                    <View style={[styles.stepNumber, { backgroundColor: colors.primary }]}>
                      <Text style={{ color: colors.onPrimary, fontFamily: fonts.bold }}>{index + 1}</Text>
                    </View>
                    <Text style={[styles.itemTitle, { color: colors.text }]}>Step {index + 1}</Text>
                    <Pressable onPress={() => move(steps, index, -1, setSteps)}>
                      <Ionicons name="chevron-up" size={20} color={colors.muted} />
                    </Pressable>
                    <Pressable onPress={() => move(steps, index, 1, setSteps)}>
                      <Ionicons name="chevron-down" size={20} color={colors.muted} />
                    </Pressable>
                    <Pressable
                      onPress={() =>
                        setSteps(
                          steps.length === 1
                            ? [{ id: uid(), description: '', sortOrder: 1 }]
                            : steps.filter((stepItem) => stepItem.id !== item.id),
                        )
                      }>
                      <Ionicons name="trash-outline" size={20} color={colors.error} />
                    </Pressable>
                  </View>
                  <TextInput
                    value={item.description}
                    onChangeText={(value) =>
                      setSteps(
                        steps.map((stepItem) =>
                          stepItem.id === item.id ? { ...stepItem, description: value } : stepItem,
                        ),
                      )
                    }
                    placeholder="Describe this step..."
                    placeholderTextColor={colors.muted}
                    multiline
                    textAlignVertical="top"
                    style={[
                      styles.smallInput,
                      { minHeight: 78, color: colors.text, borderColor: colors.border },
                    ]}
                  />
                  <Pressable
                    onPress={async () => {
                      const uri = await pickImage();
                      if (uri) {
                        setSteps(
                          steps.map((stepItem) =>
                            stepItem.id === item.id ? { ...stepItem, imageUrl: uri } : stepItem,
                          ),
                        );
                      }
                    }}
                    style={[styles.stepPhoto, { borderColor: colors.border }]}>
                    {item.imageUrl ? (
                      <RecipeImage uri={item.imageUrl} style={styles.stepPhotoImage} />
                    ) : (
                      <>
                        <Ionicons name="image-outline" size={20} color={colors.primary} />
                        <Text style={{ color: colors.primary, fontFamily: fonts.semibold }}>
                          Add optional photo
                        </Text>
                      </>
                    )}
                  </Pressable>
                </View>
              ))}
              {errors.steps ? <Text style={{ color: colors.error }}>{errors.steps}</Text> : null}
              <PrimaryButton
                title="Add step"
                variant="secondary"
                icon="add"
                onPress={() =>
                  setSteps([...steps, { id: uid(), description: '', sortOrder: steps.length + 1 }])
                }
              />
              <View style={styles.twoColumns}>
                <View style={{ flex: 1 }}>
                  <PrimaryButton title="Back" variant="secondary" onPress={() => setStep(1)} />
                </View>
                <View style={{ flex: 1.4 }}>
                  <PrimaryButton title={submitTitle} loading={saving} onPress={submit} />
                </View>
              </View>
            </View>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { padding: 20, paddingBottom: 40, gap: 20 },
  progress: { flexDirection: 'row', gap: 8 },
  progressBar: { flex: 1, height: 5, borderRadius: 3 },
  section: { gap: 16 },
  sectionTitle: { fontFamily: fonts.display, fontSize: 24 },
  upload: {
    minHeight: 190,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderRadius: 22,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
  },
  uploadImage: { width: '100%', height: 220 },
  changePhoto: {
    position: 'absolute',
    right: 12,
    bottom: 12,
    backgroundColor: 'rgba(43,24,12,0.88)',
    borderRadius: 999,
    paddingHorizontal: 13,
    paddingVertical: 8,
    flexDirection: 'row',
    gap: 6,
    alignItems: 'center',
  },
  changePhotoText: { color: '#FFFFFF', fontFamily: fonts.semibold, fontSize: 12 },
  uploadTitle: { fontFamily: fonts.bold, fontSize: 15 },
  meta: { fontFamily: fonts.regular, fontSize: 12 },
  label: { fontFamily: fonts.semibold, fontSize: 13 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  twoColumns: { flexDirection: 'row', gap: 12 },
  card: { borderWidth: 1, borderRadius: 18, padding: 16, gap: 12 },
  stepper: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  stepperButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  servings: { fontFamily: fonts.bold, fontSize: 16 },
  itemCard: { borderWidth: 1, borderRadius: 18, padding: 14, gap: 11 },
  itemHeader: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  itemTitle: { flex: 1, fontFamily: fonts.bold, fontSize: 14 },
  smallInput: {
    borderWidth: 1,
    borderRadius: 13,
    paddingHorizontal: 13,
    paddingVertical: 11,
    fontFamily: fonts.regular,
    fontSize: 14,
  },
  dropdownMenu: {
    width: 180,
    maxHeight: 220,
    alignSelf: 'flex-end',
    borderWidth: 1,
    borderRadius: 13,
    overflow: 'hidden',
    marginTop: -4,
  },
  dropdownScroll: { maxHeight: 220 },
  dropdownOption: {
    paddingVertical: 12,
    paddingHorizontal: 13,
    borderBottomWidth: StyleSheet.hairlineWidth,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  unitButton: {
    minWidth: 112,
    borderWidth: 1,
    borderRadius: 13,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 6,
  },
  stepNumber: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepPhoto: {
    minHeight: 52,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 8,
    overflow: 'hidden',
  },
  stepPhotoImage: { width: '100%', height: 150 },
});
