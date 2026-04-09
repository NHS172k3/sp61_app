import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
  Platform,
} from 'react-native';
import { Text, TextInput, Button, Snackbar } from 'react-native-paper';
import DateTimePicker from '@react-native-community/datetimepicker';
import * as ImagePicker from 'expo-image-picker';
import { useNavigation } from '@react-navigation/native';
import { useAuth } from '../context/AuthContext';
import { createTask } from '../services/taskService';
import { colors, radii, shadows, spacing } from '../theme/tokens';

export default function AddTaskScreen() {
  const { firebaseUser, userProfile } = useAuth();
  const navigation = useNavigation();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [block, setBlock] = useState(userProfile?.block ?? 'Block 412');
  const [payment, setPayment] = useState('');
  const [date, setDate] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  async function pickImage() {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.7,
    });
    if (!result.canceled && result.assets.length > 0) {
      setImageUri(result.assets[0].uri);
    }
  }

  async function handleSubmit() {
    if (!title.trim()) {
      setErrorMsg('Please enter a task title.');
      return;
    }
    if (!payment || Number.isNaN(Number(payment))) {
      setErrorMsg('Please enter a valid payment amount.');
      return;
    }
    if (!firebaseUser) {
      setErrorMsg('Not signed in yet. Please wait.');
      return;
    }

    setSubmitting(true);
    try {
      await createTask({
        title: title.trim(),
        description: description.trim(),
        imageUri,
        block,
        scheduledDate: date,
        paymentAmount: Number(payment),
        creatorId: firebaseUser.uid,
        creatorName: userProfile?.displayName || 'Anonymous',
      });
      navigation.goBack();
    } catch (e: any) {
      setErrorMsg(e.message ?? 'Failed to create task.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.title}>Post a new task</Text>
      <Text style={styles.subtitle}>Share what you need and set a fair payout.</Text>

      <TouchableOpacity style={styles.imagePicker} onPress={pickImage}>
        {imageUri ? (
          <Image source={{ uri: imageUri }} style={styles.imagePreview} />
        ) : (
          <View style={styles.imagePlaceholder}>
            <Text style={styles.imagePlaceholderIcon}>📷</Text>
            <Text style={styles.imagePlaceholderText}>Tap to add a photo</Text>
          </View>
        )}
      </TouchableOpacity>

      <View style={styles.formCard}>
        <TextInput
          label="Task Title *"
          value={title}
          onChangeText={setTitle}
          style={styles.input}
          mode="outlined"
          placeholder="e.g. Fix Fan, Water Plants"
          outlineColor={colors.border}
          activeOutlineColor={colors.primary}
        />

        <TextInput
          label="Description"
          value={description}
          onChangeText={setDescription}
          style={styles.input}
          mode="outlined"
          multiline
          numberOfLines={3}
          placeholder="Describe what needs to be done..."
          outlineColor={colors.border}
          activeOutlineColor={colors.primary}
        />

        <TextInput
          label="Block / Location *"
          value={block}
          onChangeText={setBlock}
          style={styles.input}
          mode="outlined"
          placeholder="e.g. Block 412 #03-45"
          outlineColor={colors.border}
          activeOutlineColor={colors.primary}
        />

        <TouchableOpacity
          style={styles.dateButton}
          onPress={() => setShowDatePicker(true)}
        >
          <Text style={styles.dateLabel}>Date</Text>
          <Text style={styles.dateValue}>
            {date.toLocaleDateString('en-SG', {
              day: 'numeric',
              month: 'long',
              year: 'numeric',
            })}
          </Text>
        </TouchableOpacity>

        {showDatePicker && (
          <DateTimePicker
            value={date}
            mode="date"
            display={Platform.OS === 'ios' ? 'inline' : 'default'}
            minimumDate={new Date()}
            onChange={(_, selected) => {
              setShowDatePicker(false);
              if (selected) setDate(selected);
            }}
          />
        )}

        <TextInput
          label="Payment Amount (SGD) *"
          value={payment}
          onChangeText={setPayment}
          style={styles.input}
          mode="outlined"
          keyboardType="numeric"
          left={<TextInput.Affix text="$" />}
          placeholder="10"
          outlineColor={colors.border}
          activeOutlineColor={colors.primary}
        />
      </View>

      <Button
        mode="contained"
        onPress={handleSubmit}
        loading={submitting}
        disabled={submitting}
        style={styles.submitBtn}
        labelStyle={styles.submitLabel}
        buttonColor={colors.primaryDark}
      >
        Post Task
      </Button>

      <Snackbar
        visible={!!errorMsg}
        onDismiss={() => setErrorMsg('')}
        duration={3000}
      >
        {errorMsg}
      </Snackbar>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  content: { padding: spacing.l, paddingBottom: 40 },
  title: {
    fontSize: 28,
    color: colors.text,
    fontWeight: '800',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 15,
    color: colors.textMuted,
    marginBottom: spacing.m,
  },
  imagePicker: {
    borderRadius: radii.l,
    overflow: 'hidden',
    marginBottom: spacing.m,
    backgroundColor: '#EAF6EF',
    borderWidth: 1,
    borderColor: '#C9E0D2',
    borderStyle: 'dashed',
    ...shadows.soft,
  },
  imagePreview: { width: '100%', height: 200 },
  imagePlaceholder: {
    height: 160,
    alignItems: 'center',
    justifyContent: 'center',
  },
  imagePlaceholderIcon: { fontSize: 42 },
  imagePlaceholderText: { fontSize: 16, color: colors.textMuted, marginTop: 8 },
  formCard: {
    backgroundColor: colors.surface,
    borderRadius: radii.l,
    padding: spacing.m,
    borderWidth: 1,
    borderColor: colors.border,
    ...shadows.soft,
  },
  input: { marginBottom: 12, backgroundColor: colors.surface },
  dateButton: {
    backgroundColor: colors.surfaceAlt,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.m,
    padding: 14,
    marginBottom: 12,
  },
  dateLabel: { fontSize: 13, color: colors.textMuted, fontWeight: '700', textTransform: 'uppercase' },
  dateValue: { fontSize: 16, color: colors.text, fontWeight: '700', marginTop: 3 },
  submitBtn: {
    marginTop: spacing.l,
    borderRadius: radii.m,
    paddingVertical: 6,
  },
  submitLabel: { fontSize: 17, fontWeight: '800', letterSpacing: 0.4 },
});
