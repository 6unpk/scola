import { Image, type ImageSourcePropType } from 'react-native';
import { colors } from '../config';

const AVATARS: Record<string, ImageSourcePropType> = {
  shark: require('../../assets/avatars/shark.png'),
  towel: require('../../assets/avatars/towel.png'),
  bucket: require('../../assets/avatars/bucket.png'),
  milk: require('../../assets/avatars/milk.png'),
  hourglass: require('../../assets/avatars/hourglass.png'),
  gauge: require('../../assets/avatars/gauge.png'),
  egg: require('../../assets/avatars/egg.png'),
  mitt: require('../../assets/avatars/mitt.png'),
};

export default function UserAvatar({ avatar, size = 28 }: { avatar?: string | null; size?: number }) {
  return (
    <Image
      source={avatar?.startsWith('https://') ? { uri: avatar } : (avatar && AVATARS[avatar]) || AVATARS.shark}
      style={{ width: size, height: size, borderRadius: size / 2, borderWidth: 1, borderColor: colors.gray100 }}
    />
  );
}
