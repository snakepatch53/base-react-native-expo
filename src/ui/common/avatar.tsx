import { Text } from '@/ui/common/text';
import { View } from 'react-native';

import { getInitials } from '@/lib/format';

type AvatarProps = {
    name: string;
    size?: number;
};

export function Avatar({ name, size = 44 }: AvatarProps) {
    return (
        <View
            className="items-center justify-center rounded-full bg-brand-green-soft dark:bg-white/10"
            style={{ width: size, height: size }}
            accessibilityLabel={`Avatar de ${name}`}
        >
            <Text className="text-sm font-bold text-brand-green-dark dark:text-brand-green-soft">
                {getInitials(name)}
            </Text>
        </View>
    );
}
