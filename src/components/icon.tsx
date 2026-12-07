import { Ionicons, type IoniconsIconName } from '@react-native-vector-icons/ionicons';
import type { ColorValue } from 'react-native';
import { useResolveClassNames } from 'uniwind';

type IconProps = {
    name: IoniconsIconName;
    size?: number;
    /** Clases de color, por ejemplo `text-brand-navy dark:text-white`. */
    className?: string;
    color?: ColorValue;
};

export function Icon({
    name,
    size = 20,
    className = 'text-ink dark:text-ink-dark',
    color,
}: IconProps) {
    const resolved = useResolveClassNames(className) as { color?: string };

    return <Ionicons name={name} size={size} color={color ?? resolved.color} />;
}
