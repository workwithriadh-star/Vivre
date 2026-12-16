import { useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { Redirect } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { useAuth } from "../../features/auth/AuthProvider";
import { colors, radius, spacing } from "../../theme/tokens";

export default function AuthScreen() {
  const { configured, loading, session, signIn, signUp } = useAuth();
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  if (session) return <Redirect href="/(tabs)" />;

  async function handleSubmit() {
    setError(null);
    setNotice(null);

    const cleanEmail = email.trim();
    if (!cleanEmail || !password) {
      setError("Renseigne ton adresse e-mail et ton mot de passe.");
      return;
    }
    if (mode === "signup" && !displayName.trim()) {
      setError("Comment tes amis doivent-ils t’appeler ?");
      return;
    }
    if (mode === "signup" && password.length < 8) {
      setError("Choisis un mot de passe d’au moins 8 caractères.");
      return;
    }

    setBusy(true);
    try {
      if (mode === "signup") {
        const hasSession = await signUp(cleanEmail, password, displayName);
        if (!hasSession) {
          setNotice("Vérifie ta boîte mail pour confirmer ton adresse, puis connecte-toi.");
        }
      } else {
        await signIn(cleanEmail, password);
      }
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : "Une erreur est survenue. Réessaie.",
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <View style={styles.content}>
          <View style={styles.brand}>
            <View style={styles.brandMark}>
              <Text style={styles.brandMarkText}>V</Text>
            </View>
            <Text style={styles.wordmark}>VIVRE</Text>
            <Text style={styles.tagline}>Build a life in French.</Text>
          </View>

          <View style={styles.card}>
            <Text style={styles.eyebrow}>VOTRE PETIT MONDE</Text>
            <Text style={styles.title}>
              {mode === "signup" ? "Bienvenue dans le quartier." : "Content de te revoir."}
            </Text>
            <Text style={styles.subtitle}>
              {mode === "signup"
                ? "Fais connaissance avec tes voisins. La conversation commence ici."
                : "Retrouvons Camille, Thomas et les autres."}
            </Text>

            {mode === "signup" ? (
              <View style={styles.field}>
                <Text style={styles.label}>Prénom ou surnom</Text>
                <TextInput
                  value={displayName}
                  onChangeText={setDisplayName}
                  placeholder="Comment t’appelle-t-on ?"
                  placeholderTextColor={colors.muted}
                  autoCapitalize="words"
                  maxLength={40}
                  style={styles.input}
                  editable={!busy}
                />
              </View>
            ) : null}

            <View style={styles.field}>
              <Text style={styles.label}>Adresse e-mail</Text>
              <TextInput
                value={email}
                onChangeText={setEmail}
                placeholder="toi@exemple.com"
                placeholderTextColor={colors.muted}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                textContentType="emailAddress"
                style={styles.input}
                editable={!busy}
              />
            </View>

            <View style={styles.field}>
              <Text style={styles.label}>Mot de passe</Text>
              <TextInput
                value={password}
                onChangeText={setPassword}
                placeholder="Au moins 8 caractères"
                placeholderTextColor={colors.muted}
                secureTextEntry
                autoCapitalize="none"
                textContentType={mode === "signup" ? "newPassword" : "password"}
                style={styles.input}
                editable={!busy}
                onSubmitEditing={() => void handleSubmit()}
              />
            </View>

            {error ? <Text style={styles.error}>{error}</Text> : null}
            {notice ? <Text style={styles.notice}>{notice}</Text> : null}

            <Pressable
              onPress={() => void handleSubmit()}
              disabled={busy || loading || !configured}
              style={({ pressed }) => [
                styles.primaryButton,
                (busy || !configured) && styles.disabledButton,
                pressed && !busy && styles.pressed,
              ]}
            >
              {busy ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={styles.primaryButtonText}>
                  {mode === "signup" ? "Rejoindre VIVRE" : "Se connecter"}
                </Text>
              )}
            </Pressable>

            <Pressable
              onPress={() => {
                setMode(mode === "signup" ? "signin" : "signup");
                setError(null);
                setNotice(null);
              }}
              disabled={busy}
              style={styles.switchMode}
            >
              <Text style={styles.switchModeText}>
                {mode === "signup"
                  ? "Déjà un compte ? Se connecter"
                  : "Nouveau dans le quartier ? Créer un compte"}
              </Text>
            </Pressable>
          </View>

          {!configured ? (
            <Text style={styles.configNote}>
              Le projet Supabase VIVRE n’est pas encore configuré. Le mode aperçu reste disponible.
            </Text>
          ) : (
            <Text style={styles.footer}>Tes personnages sont des personnages IA fictifs.</Text>
          )}
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.paper },
  flex: { flex: 1 },
  content: {
    flex: 1,
    justifyContent: "center",
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.xl,
    gap: spacing.xl,
  },
  brand: { alignItems: "center", gap: 7 },
  brandMark: {
    width: 42,
    height: 42,
    borderRadius: 13,
    backgroundColor: colors.forest,
    alignItems: "center",
    justifyContent: "center",
  },
  brandMarkText: { color: "#FFFFFF", fontSize: 25, fontWeight: "800" },
  wordmark: { color: colors.ink, fontFamily: "Georgia", fontSize: 25, fontWeight: "400", letterSpacing: 3 },
  tagline: { color: colors.secondary, fontSize: 12 },
  card: {
    backgroundColor: "transparent",
    borderRadius: 0,
    paddingHorizontal: 0,
    paddingVertical: spacing.lg,
    gap: spacing.md,
  },
  eyebrow: { color: colors.forest, fontSize: 10, fontWeight: "800", letterSpacing: 1.2 },
  title: { color: colors.ink, fontFamily: "Georgia", fontSize: 30, lineHeight: 37, fontWeight: "400", letterSpacing: -0.5 },
  subtitle: { color: colors.secondary, fontSize: 13, lineHeight: 20, marginBottom: 5 },
  field: { gap: 7 },
  label: { color: colors.ink, fontSize: 12, fontWeight: "700" },
  input: {
    minHeight: 48,
    backgroundColor: "#EFEEE8",
    borderRadius: 9,
    borderWidth: 0,
    borderColor: colors.line,
    paddingHorizontal: 13,
    color: colors.ink,
    fontSize: 14,
  },
  error: { color: colors.danger, fontSize: 12, lineHeight: 18 },
  notice: { color: colors.forest, fontSize: 12, lineHeight: 18 },
  primaryButton: {
    minHeight: 49,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.forest,
    borderRadius: 10,
    marginTop: 3,
  },
  disabledButton: { opacity: 0.45 },
  pressed: { opacity: 0.8 },
  primaryButtonText: { color: "#FFFFFF", fontWeight: "700", fontSize: 14 },
  switchMode: { alignItems: "center", paddingVertical: 5 },
  switchModeText: { color: colors.forest, fontSize: 12, fontWeight: "700", textAlign: "center" },
  configNote: { color: colors.muted, fontSize: 11, textAlign: "center", lineHeight: 17 },
  footer: { color: colors.muted, fontSize: 10, textAlign: "center" },
});
