import { useState } from "react";
import { Image, StyleSheet, Text, View } from "react-native";

const CAMILLE_AVATAR = require("../assets/characters/camille.webp") as number;

const AVATARS: Record<string, string> = {
  thomas: "https://randomuser.me/api/portraits/men/32.jpg",
  sarah: "https://randomuser.me/api/portraits/women/68.jpg",
  mehdi: "https://randomuser.me/api/portraits/men/45.jpg",
  ines: "https://randomuser.me/api/portraits/women/12.jpg",
};

function keyFor(name: string) {
  return name.trim().toLocaleLowerCase("fr").normalize("NFD").replace(/[\\u0300-\\u036f]/g, "");
}

export function characterAvatarUri(name: string) {
  return AVATARS[keyFor(name)];
}

export function CharacterAvatar({
  name,
  initials,
  color = "#EEE9FA",
  size = 42,
}: {
  name: string;
  initials?: string;
  color?: string;
  size?: number;
}) {
  const uri = characterAvatarUri(name);
  const isCamille = keyFor(name) === "camille";
  const [imageFailed, setImageFailed] = useState(false);
  const imageSource = isCamille ? CAMILLE_AVATAR : uri ? { uri } : null;

  return (
    <View style={[styles.frame, { width: size, height: size, borderRadius: size / 2, backgroundColor: color }]}>
      {imageSource && !imageFailed ? (
        <Image
          source={imageSource}
          style={{ width: size, height: size, borderRadius: size / 2 }}
          resizeMode="cover"
          onError={() => setImageFailed(true)}
        />
      ) : (
        <Text style={[styles.initials, { fontSize: size * 0.34 }]}>{initials ?? name.slice(0, 1).toUpperCase()}</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  frame: { overflow: "hidden", alignItems: "center", justifyContent: "center" },
  initials: { color: "#342A50", fontWeight: "800" },
});
