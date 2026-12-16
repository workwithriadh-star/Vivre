import { useState } from "react";
import { Image, StyleSheet, Text, View } from "react-native";

const AVATARS: Record<string, string> = {
  camille: "https://randomuser.me/api/portraits/women/44.jpg",
  thomas: "https://randomuser.me/api/portraits/men/32.jpg",
  sarah: "https://randomuser.me/api/portraits/women/68.jpg",
  mehdi: "https://randomuser.me/api/portraits/men/45.jpg",
  ines: "https://randomuser.me/api/portraits/women/12.jpg",
};

function keyFor(name: string) {
  return name.trim().toLocaleLowerCase("fr").normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

export function characterAvatarUri(name: string) {
  return AVATARS[keyFor(name)];
}

export function CharacterAvatar({
  name,
  initials,
  color = "#E5EEE8",
  size = 42,
}: {
  name: string;
  initials?: string;
  color?: string;
  size?: number;
}) {
  const uri = characterAvatarUri(name);
  const [imageFailed, setImageFailed] = useState(false);
  return (
    <View style={[styles.frame, { width: size, height: size, borderRadius: size / 2, backgroundColor: color }]}>
      {uri && !imageFailed ? (
        <Image
          source={{ uri }}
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
  initials: { color: "#202820", fontWeight: "800" },
});
