import { render, screen } from '@testing-library/react-native';

import { Text } from './text';

describe('<Text />', () => {
    it('renderiza el contenido', async () => {
        await render(<Text>Hola</Text>);

        expect(screen.getByText('Hola')).toBeTruthy();
    });
});
