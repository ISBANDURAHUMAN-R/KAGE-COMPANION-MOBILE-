import React, { useEffect } from 'react';
import { Image, ImageSourcePropType, StyleSheet, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { normalizeState } from '../engine/characterStates';
import { CharacterId } from '../types/companion';

const KAGE_SPRITES: Record<string, ImageSourcePropType> = {
  idle: require('../../assets/characters/kage/state-idle.png'),
  happy: require('../../assets/characters/kage/state-happy.png'),
  angry: require('../../assets/characters/kage/state-angry.png'),
  sad: require('../../assets/characters/kage/state-sad.png'),
  sleepy: require('../../assets/characters/kage/state-sleepy.png'),
  sleeping: require('../../assets/characters/kage/state-sleeping.png'),
  curious: require('../../assets/characters/kage/state-curious.png'),
  teasing: require('../../assets/characters/kage/state-teasing.png'),
  excited: require('../../assets/characters/kage/state-excited.png'),
  blushing: require('../../assets/characters/kage/state-blushing.png'),
  bored: require('../../assets/characters/kage/state-bored.png'),
  coding: require('../../assets/characters/kage/state-coding.png'),
  coffee: require('../../assets/characters/kage/state-coffee.png'),
  crying: require('../../assets/characters/kage/state-crying.png'),
  demon: require('../../assets/characters/kage/state-demon.png'),
  fireball: require('../../assets/characters/kage/state-fireball.png'),
  gaming: require('../../assets/characters/kage/state-gaming.png'),
  hacking: require('../../assets/characters/kage/state-hacking.png'),
  idea: require('../../assets/characters/kage/state-idea.png'),
  love: require('../../assets/characters/kage/state-love.png'),
  music: require('../../assets/characters/kage/state-music.png'),
  scared: require('../../assets/characters/kage/state-scared.png'),
  shield: require('../../assets/characters/kage/state-shield.png'),
  snack: require('../../assets/characters/kage/state-snack.png'),
  sunglasses: require('../../assets/characters/kage/state-sunglasses.png'),
  surprised: require('../../assets/characters/kage/state-surprised.png'),
  thinking: require('../../assets/characters/kage/state-thinking.png'),
  walking: require('../../assets/characters/kage/state-walking.png'),
};

const KAGE_CHAN_SPRITES: Record<string, ImageSourcePropType> = {
  idle: require('../../assets/characters/kage-chan/state-idle.png'),
  happy: require('../../assets/characters/kage-chan/state-happy.png'),
  angry: require('../../assets/characters/kage-chan/state-angry.png'),
  'angry-mode': require('../../assets/characters/kage-chan/state-angry-mode.png'),
  sad: require('../../assets/characters/kage-chan/state-sad.png'),
  sleepy: require('../../assets/characters/kage-chan/state-sleepy.png'),
  sleeping: require('../../assets/characters/kage-chan/state-sleeping.png'),
  curious: require('../../assets/characters/kage-chan/state-curious.png'),
  teasing: require('../../assets/characters/kage-chan/state-teasing.png'),
  excited: require('../../assets/characters/kage-chan/state-excited.png'),
  blushing: require('../../assets/characters/kage-chan/state-blushing.png'),
  coding: require('../../assets/characters/kage-chan/state-coding.png'),
  coffee: require('../../assets/characters/kage-chan/state-coffee.png'),
  gaming: require('../../assets/characters/kage-chan/state-gaming.png'),
  love: require('../../assets/characters/kage-chan/state-love.png'),
  music: require('../../assets/characters/kage-chan/state-music.png'),
  shocked: require('../../assets/characters/kage-chan/state-shocked.png'),
  sitting: require('../../assets/characters/kage-chan/state-sitting.png'),
  sunglasses: require('../../assets/characters/kage-chan/state-sunglasses.png'),
  surprised: require('../../assets/characters/kage-chan/state-surprised.png'),
  walking: require('../../assets/characters/kage-chan/state-walking.png'),
};

interface CharacterSpriteProps {
  characterId: CharacterId;
  state: string;
  scale?: number;
  size?: number;
}

export const CharacterSprite: React.FC<CharacterSpriteProps> = ({
  characterId,
  state,
  scale = 1.0,
  size = 200,
}) => {
  const floatY = useSharedValue(0);

  useEffect(() => {
    floatY.value = withRepeat(
      withSequence(
        withTiming(-6, { duration: 1800 }),
        withTiming(0, { duration: 1800 })
      ),
      -1,
      true
    );
  }, [floatY]);

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: floatY.value }, { scale }],
  }));

  const normalized = normalizeState(characterId, state);
  const map = characterId === 'kage' ? KAGE_SPRITES : KAGE_CHAN_SPRITES;
  const source = map[normalized] || map.idle;

  return (
    <View style={[styles.container, { width: size, height: size }]}>
      <Animated.View style={animStyle}>
        <Image
          source={source}
          style={{ width: size, height: size }}
          resizeMode="contain"
          accessibilityLabel={`${characterId} in ${normalized} state`}
        />
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
