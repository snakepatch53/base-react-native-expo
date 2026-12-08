import { render, screen } from '@testing-library/react-native';

import { Avatar } from '../avatar';

describe('<Avatar />', () => {
    it('muestra las iniciales del nombre', async () => {
        await render(<Avatar name="Ana Torres" />);

        expect(screen.getByText('AT')).toBeTruthy();
    });
});
