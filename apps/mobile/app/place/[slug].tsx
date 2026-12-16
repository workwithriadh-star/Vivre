import { useLocalSearchParams, router } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { ScreenShell } from "../../components/ScreenShell";
import { colors, radius, spacing } from "../../theme/tokens";

type Place = {
  name: string;
  category: string;
  description: string;
  atmosphere: string;
  activity: string;
  detail: string;
  regulars: string[];
  color: string;
};

const places: Record<string, Place> = {
  appartement: {
    name: "L'appartement",
    category: "LE POINT DE RENDEZ-VOUS",
    description: "Un appartement vivant, un peu encombré, où les soirées commencent souvent par « juste un verre » et finissent autour d'un dîner.",
    atmosphere: "Familier · animé · imparfait",
    activity: "Dîners, discussions, soirées improvisées",
    detail: "Une cuisine qui sert de quartier général, un salon avec des chaises dépareillées et un petit balcon. C'est le point de rencontre du groupe, pas forcément le domicile de tout le monde.",
    regulars: ["Camille", "Thomas", "Sarah", "Mehdi", "Inès"],
    color: colors.peach,
  },
  "cafe-des-amis": {
    name: "Café des Amis",
    category: "CAFÉ DE QUARTIER",
    description: "Quelques tables dehors, un comptoir familier et des habitués qui finissent par se reconnaître.",
    atmosphere: "Vivant · simple · convivial",
    activity: "Café, petites pauses, rencontres imprévues",
    detail: "On y passe pour dix minutes et on finit parfois par rester une heure. L'endroit est animé à midi et plus tranquille en fin d'après-midi.",
    regulars: ["Camille", "Mehdi", "Sarah", "Thomas"],
    color: colors.lime,
  },
  "atelier-17": {
    name: "Atelier 17",
    category: "ESPACE DE COWORKING",
    description: "Un ancien local transformé en espace de travail partagé, avec une grande table et un tableau rempli d'affiches.",
    atmosphere: "Créatif · concentré · détendu",
    activity: "Travail, projets créatifs, pauses déjeuner",
    detail: "Le matin, chacun avance sur ses projets. À midi, les discussions débordent souvent de la petite cuisine.",
    regulars: ["Sarah", "Camille", "Inès"],
    color: colors.lavender,
  },
  marche: {
    name: "Le marché des Tilleuls",
    category: "MARCHÉ DE QUARTIER",
    description: "Un petit marché en plein air où l'on vient acheter de quoi cuisiner et prendre des nouvelles du quartier.",
    atmosphere: "Animé · gourmand · matinal",
    activity: "Courses, produits frais, discussions",
    detail: "Les étals de fruits, de légumes, de pain et de fromage attirent du monde le matin. Le marché n'a lieu que certains jours.",
    regulars: ["Camille", "Thomas", "Sarah"],
    color: colors.forestSoft,
  },
  "place-des-tilleuls": {
    name: "Place des Tilleuls",
    category: "PLACE PUBLIQUE",
    description: "Une petite place arborée avec des bancs et un muret en pierre où les gens s'arrêtent discuter.",
    atmosphere: "Calme · ouverte · sociale",
    activity: "Rencontres, pauses, petits événements",
    detail: "C'est un point de passage naturel entre le café, le marché et les rues voisines. Inès aime observer la lumière et les façades.",
    regulars: ["Inès", "Mehdi", "Camille"],
    color: "#F0E4C9",
  },
};

export default function PlaceScreen() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const place = places[slug ?? ""];

  if (!place) {
    return (
      <ScreenShell eyebrow="Le quartier" title="Lieu introuvable">
        <Text style={styles.body}>Ce lieu n'existe pas dans le quartier pour le moment.</Text>
        <Pressable style={styles.back} onPress={() => router.back()}>
          <Text style={styles.backText}>Retour au quartier</Text>
        </Pressable>
      </ScreenShell>
    );
  }

  return (
    <ScreenShell eyebrow="Le quartier · Lyon" title={place.name} subtitle={place.description}>
      <View style={[styles.hero, { backgroundColor: place.color }]}>
        <Text style={styles.category}>{place.category}</Text>
        <Text style={styles.heroTitle}>{place.name}</Text>
        <Text style={styles.heroMeta}>{place.atmosphere}</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Ce qui s'y passe</Text>
        <Text style={styles.body}>{place.activity}</Text>
        <Text style={styles.detail}>{place.detail}</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>On peut y croiser</Text>
        <View style={styles.people}>
          {place.regulars.map((name) => (
            <View key={name} style={styles.person}>
              <Text style={styles.personName}>{name}</Text>
            </View>
          ))}
        </View>
        <Text style={styles.detail}>Leur présence dépend de leurs habitudes et de ce qui se passe dans le quartier.</Text>
      </View>

      <Pressable style={styles.back} onPress={() => router.back()}>
        <Text style={styles.backText}>← Retour au quartier</Text>
      </Pressable>
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  hero: { minHeight: 170, borderRadius: radius.md, padding: spacing.xl, justifyContent: "flex-end", gap: 9 },
  category: { color: colors.forest, fontSize: 10, fontWeight: "800", letterSpacing: 1.2 },
  heroTitle: { color: colors.ink, fontFamily: "Georgia", fontSize: 31, fontWeight: "400" },
  heroMeta: { color: colors.secondary, fontSize: 13 },
  section: { backgroundColor: "transparent", borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.line, paddingVertical: spacing.lg, paddingHorizontal: 0, gap: 10 },
  sectionTitle: { color: colors.ink, fontSize: 17, fontWeight: "700" },
  body: { color: colors.secondary, fontSize: 14, lineHeight: 22 },
  detail: { color: colors.muted, fontSize: 12, lineHeight: 19 },
  people: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  person: { backgroundColor: colors.forestSoft, borderRadius: radius.pill, paddingHorizontal: 13, paddingVertical: 8 },
  personName: { color: colors.forest, fontSize: 12, fontWeight: "700" },
  back: { minHeight: 48, justifyContent: "center", alignItems: "center", borderRadius: radius.sm, backgroundColor: colors.forest },
  backText: { color: "#FFFFFF", fontSize: 14, fontWeight: "700" },
});
