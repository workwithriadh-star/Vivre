import { Pressable, StyleSheet, Text, View } from "react-native";
import { router } from "expo-router";
import { ScreenShell } from "../../../components/ScreenShell";
import { CharacterAvatar } from "../../../components/CharacterAvatar";
import { WorldSubnav } from "../../../components/WorldSubnav";
import { colors, radius, spacing } from "../../../theme/tokens";

const places = [
  { name: "L’appartement", detail: "Dîners et soirées improvisées", mark: "01", tint: colors.peach, slug: "appartement" },
  { name: "Café des Amis", detail: "Café, habitués et rencontres", mark: "02", tint: colors.lime, slug: "cafe-des-amis" },
  { name: "Atelier 17", detail: "Travail et projets créatifs", mark: "03", tint: colors.lavender, slug: "atelier-17" },
  { name: "Le marché des Tilleuls", detail: "Produits frais et discussions", mark: "04", tint: colors.forestSoft, slug: "marche" },
  { name: "Place des Tilleuls", detail: "Bancs, arbres et rencontres", mark: "05", tint: "#F0E4C9", slug: "place-des-tilleuls" },
];

const characters = [
  { name: "Camille", role: "Coordination événementielle", initials: "C", color: colors.peach },
  { name: "Thomas", role: "Technicien son · DJ", initials: "T", color: colors.lime },
  { name: "Sarah", role: "Graphiste indépendante", initials: "S", color: colors.lavender },
  { name: "Mehdi", role: "Libraire", initials: "M", color: colors.forestSoft },
  { name: "Inès", role: "Photographe · Illustratrice", initials: "I", color: "#F0E4C9" },
];

export default function NeighbourhoodScreen() {
  return (
    <ScreenShell eyebrow="Votre quartier" title="The neighbourhood" subtitle="A few familiar places. A lot can happen here.">
      <WorldSubnav active="neighbourhood" />
      <View style={styles.hero}>
        <Text style={styles.heroLabel}>LYON · FRANCE</Text>
        <Text style={styles.heroTitle}>A slower kind of city life.</Text>
        <Text style={styles.heroBody}>
          Your world is just beginning. Get to know the places your friends keep talking about.
        </Text>
        <View style={styles.street}>
          <View style={styles.streetLine} />
          <View style={styles.streetDotOne} />
          <View style={styles.streetDotTwo} />
          <View style={styles.streetDotThree} />
        </View>
        <Text style={styles.mapCaption}>NEIGHBOURHOOD MAP · COMING TO LIFE</Text>
      </View>

      <Text style={styles.sectionTitle}>Places you know</Text>
      <View style={styles.placeList}>
        {places.map((place) => (
          <Pressable
            key={place.name}
            style={styles.place}
            onPress={() => router.push({ pathname: "/place/[slug]", params: { slug: place.slug } })}
          >
            <View style={[styles.placeMark, { backgroundColor: place.tint }]}>
              <Text style={styles.placeNumber}>{place.mark}</Text>
            </View>
            <View style={styles.placeCopy}>
              <Text style={styles.placeName}>{place.name}</Text>
              <Text style={styles.placeDetail}>{place.detail}</Text>
            </View>
            <Text style={styles.chevron}>↗</Text>
          </Pressable>
        ))}
      </View>
      <Text style={styles.sectionTitle}>Les habitants</Text>
      <View style={styles.peopleList}>
        {characters.map((character, index) => (
          <View
            key={character.name}
            style={[
              styles.person,
              index === characters.length - 1 && styles.lastPerson,
            ]}
          >
            <CharacterAvatar
              name={character.name}
              initials={character.initials}
              color={character.color}
              size={48}
            />
            <View style={styles.personCopy}>
              <Text style={styles.personName}>{character.name}</Text>
              <Text style={styles.personRole}>{character.role}</Text>
            </View>
          </View>
        ))}
      </View>
      <Text style={styles.note}>
        Découvre les lieux du quartier. Les activités et les présences évolueront avec les événements.
      </Text>
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  hero: { minHeight: 230, backgroundColor: colors.forest, borderRadius: radius.lg, padding: spacing.lg, overflow: "hidden", justifyContent: "space-between" },
  heroLabel: { color: colors.lime, letterSpacing: 1.4, fontSize: 10, fontWeight: "700" },
  heroTitle: { color: "#FFFFFF", fontSize: 26, lineHeight: 31, fontWeight: "700", maxWidth: 230 },
  heroBody: { color: "#E6EEE8", lineHeight: 20, fontSize: 13, maxWidth: 280 },
  street: { height: 45, marginTop: 14, justifyContent: "center" },
  streetLine: { height: 2, backgroundColor: "rgba(255,255,255,0.35)", position: "absolute", left: 15, right: 15 },
  streetDotOne: { width: 13, height: 13, borderRadius: 7, backgroundColor: colors.lime, position: "absolute", left: "18%" },
  streetDotTwo: { width: 18, height: 18, borderRadius: 9, backgroundColor: "#FFFFFF", position: "absolute", left: "55%" },
  streetDotThree: { width: 13, height: 13, borderRadius: 7, backgroundColor: colors.peach, position: "absolute", right: "12%" },
  mapCaption: { color: "#D9E5DC", fontSize: 9, letterSpacing: 1.1, fontWeight: "600" },
  sectionTitle: { color: colors.ink, fontSize: 19, fontWeight: "700" },
  placeList: { backgroundColor: colors.surface, borderRadius: radius.lg, paddingHorizontal: spacing.md },
  place: { flexDirection: "row", alignItems: "center", gap: spacing.md, paddingVertical: 14, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.line },
  placeMark: { width: 44, height: 44, borderRadius: 14, justifyContent: "center", alignItems: "center" },
  placeNumber: { color: colors.ink, fontSize: 12, fontWeight: "700" },
  placeCopy: { flex: 1, gap: 4 },
  placeName: { color: colors.ink, fontSize: 14, fontWeight: "700" },
  placeDetail: { color: colors.secondary, fontSize: 12 },
  chevron: { color: colors.muted, fontSize: 17 },
  peopleList: { backgroundColor: colors.surface, borderRadius: radius.lg, paddingHorizontal: spacing.md },
  person: { minHeight: 72, flexDirection: "row", alignItems: "center", gap: spacing.md, paddingVertical: 11, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.line },
  lastPerson: { borderBottomWidth: 0 },
  personCopy: { flex: 1, gap: 4 },
  personName: { color: colors.ink, fontSize: 14, fontWeight: "700" },
  personRole: { color: colors.secondary, fontSize: 12 },
  note: { color: colors.muted, fontSize: 11, lineHeight: 17 },
});
