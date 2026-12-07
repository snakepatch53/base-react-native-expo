import { Redirect } from 'expo-router';

import { useSession } from '@/stores/session';

export default function Index() {
    const user = useSession((state) => state.user);

    return <Redirect href={user ? '/users' : '/login'} />;
}
