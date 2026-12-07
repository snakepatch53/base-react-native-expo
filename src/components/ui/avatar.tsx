import { Text, View } from 'react-native';

function initials(name: string) {
    return name
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0]?.toUpperCase() ?? '')
        .join('');
}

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
                {initials(name)}
            </Text>
        </View>
    );
}
