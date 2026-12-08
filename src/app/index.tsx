import { useSession } from '@/stores/session';
import { Redirect } from 'expo-router';

export default function Index() {
    const user = useSession((state) => state.user);

    return <Redirect href={user ? '/users' : '/login'} />;
}
