import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
} from 'react-native';
import { Text, TextInput, Button, Snackbar, Divider } from 'react-native-paper';
import { useAuth } from '../context/AuthContext';
import { updateUserProfile } from '../services/userService';
import SkillBadge from '../components/SkillBadge';
import { colors, radii, shadows, spacing } from '../theme/tokens';

const PRESET_SKILLS = [
  { label: 'Baking', icon: '🍞' },
  { label: 'Sewing', icon: '🧵' },
  { label: 'Digital', icon: '💻' },
  { label: 'Repairs', icon: '🔧' },
  { label: 'Cooking', icon: '🍳' },
  { label: 'Gardening', icon: '🌱' },
];

const PRESET_ATTRIBUTES = [
  { label: 'Can Walk', icon: '🚶' },
  { label: 'Like Chats', icon: '💬' },
  { label: 'Can Carry', icon: '💪' },
  { label: 'Morning', icon: '🌅' },
  { label: 'Evening', icon: '🌆' },
];

export default function ProfileScreen() {
  const { firebaseUser, userProfile, refreshProfile, logout } = useAuth();
  const [name, setName] = useState(userProfile?.displayName ?? '');
  const [block, setBlock] = useState(userProfile?.block ?? 'Block 412');
  const [skills, setSkills] = useState<string[]>(userProfile?.skills ?? []);
  const [attributes, setAttributes] = useState<string[]>(userProfile?.attributes ?? []);
  const [saving, setSaving] = useState(false);
  const [snackMsg, setSnackMsg] = useState('');

  function toggleSkill(label: string) {
    setSkills((prev) =>
      prev.includes(label) ? prev.filter((s) => s !== label) : [...prev, label]
    );
  }

  function toggleAttr(label: string) {
    setAttributes((prev) =>
      prev.includes(label) ? prev.filter((a) => a !== label) : [...prev, label]
    );
  }

  async function handleSave() {
    if (!firebaseUser) return;
    if (!name.trim()) {
      setSnackMsg('Please enter your name.');
      return;
    }
    setSaving(true);
    try {
      await updateUserProfile(firebaseUser.uid, {
        displayName: name.trim(),
        block,
        skills,
        attributes,
      });
      await refreshProfile();
      setSnackMsg('Profile saved!');
    } catch {
      setSnackMsg('Failed to save. Please try again.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Avatar */}
      <View style={styles.avatarContainer}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>
            {name ? name[0].toUpperCase() : '?'}
          </Text>
        </View>
      </View>

      <Text style={styles.headerTitle}>Your Profile</Text>
      <Text style={styles.headerSub}>Tell your neighbours how you can help.</Text>
      <Text style={styles.roleLine}>
        Signed in as {userProfile?.displayName || 'Demo User'}
      </Text>

      <View style={styles.formCard}>
        <TextInput
          label="Your Name *"
          value={name}
          onChangeText={setName}
          style={styles.input}
          mode="outlined"
          placeholder="e.g. Mdm Tan"
          outlineColor={colors.border}
          activeOutlineColor={colors.primary}
        />

        <TextInput
          label="Your Block"
          value={block}
          onChangeText={setBlock}
          style={styles.input}
          mode="outlined"
          placeholder="e.g. Block 412"
          outlineColor={colors.border}
          activeOutlineColor={colors.primary}
        />
      </View>

      <Divider style={styles.divider} />

      <View style={styles.sectionBlock}>
        <Text style={styles.sectionTitle}>My Skills</Text>
        <Text style={styles.sectionSubtitle}>Tap to select what you can help with</Text>
        <View style={styles.grid}>
          {PRESET_SKILLS.map((s) => (
            <SkillBadge
              key={s.label}
              label={s.label}
              icon={s.icon}
              selected={skills.includes(s.label)}
              onToggle={() => toggleSkill(s.label)}
            />
          ))}
        </View>
      </View>

      <Divider style={styles.divider} />

      <View style={styles.sectionBlock}>
        <Text style={styles.sectionTitle}>About Me</Text>
        <Text style={styles.sectionSubtitle}>Tell others what you're like</Text>
        <View style={styles.grid}>
          {PRESET_ATTRIBUTES.map((a) => (
            <SkillBadge
              key={a.label}
              label={a.label}
              icon={a.icon}
              selected={attributes.includes(a.label)}
              onToggle={() => toggleAttr(a.label)}
            />
          ))}
        </View>
      </View>

      <Button
        mode="contained"
        onPress={handleSave}
        loading={saving}
        disabled={saving}
        buttonColor="#4CAF50"
        style={styles.saveBtn}
        labelStyle={styles.saveBtnLabel}
        icon="content-save"
      >
        Save Profile
      </Button>

      <Button
        mode="outlined"
        onPress={logout}
        style={styles.switchBtn}
        labelStyle={styles.switchBtnLabel}
        textColor={colors.text}
        icon="swap-horizontal"
      >
        Switch User
      </Button>

      <Snackbar
        visible={!!snackMsg}
        onDismiss={() => setSnackMsg('')}
        duration={3000}
      >
        {snackMsg}
      </Snackbar>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  content: { padding: spacing.l, paddingBottom: 64 },
  avatarContainer: { alignItems: 'center', marginTop: 8, marginBottom: 8 },
  avatar: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: '#D1EADA',
    ...shadows.soft,
  },
  avatarText: { fontSize: 36, color: '#fff', fontWeight: '700' },
  headerTitle: {
    fontSize: 28,
    color: colors.text,
    fontWeight: '800',
    textAlign: 'center',
    marginTop: 6,
  },
  headerSub: {
    fontSize: 14,
    color: colors.textMuted,
    textAlign: 'center',
    marginTop: 4,
    marginBottom: spacing.m,
  },
  formCard: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: radii.l,
    padding: spacing.m,
    ...shadows.soft,
  },
  input: { marginBottom: 12, backgroundColor: colors.surface },
  divider: { marginVertical: 20, backgroundColor: colors.border },
  sectionBlock: {
    marginBottom: 6,
  },
  sectionTitle: { fontSize: 22, fontWeight: '800', color: colors.text, marginBottom: 4 },
  sectionSubtitle: { fontSize: 14, color: colors.textMuted, marginBottom: 12 },
  roleLine: {
    fontSize: 13,
    color: colors.textMuted,
    textAlign: 'center',
    marginBottom: spacing.m,
    fontWeight: '600',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'flex-start',
    marginHorizontal: -4,
  },
  saveBtn: { marginTop: 24, borderRadius: radii.m, paddingVertical: 6, backgroundColor: colors.primaryDark },
  saveBtnLabel: { fontSize: 17, fontWeight: '800' },
  switchBtn: {
    marginTop: spacing.s,
    borderRadius: radii.m,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  switchBtnLabel: {
    fontSize: 15,
    fontWeight: '700',
  },
});
