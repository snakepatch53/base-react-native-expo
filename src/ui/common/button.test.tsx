import { fireEvent, render, screen } from '@testing-library/react-native';

import { Button } from '../button';

describe('<Button />', () => {
    it('renderiza el texto y responde al press', async () => {
        const onPress = jest.fn();

        await render(<Button onPress={onPress}>Guardar</Button>);
        fireEvent.press(screen.getByRole('button', { name: 'Guardar' }));

        expect(onPress).toHaveBeenCalledTimes(1);
    });

    it('no dispara onPress cuando está deshabilitado', async () => {
        const onPress = jest.fn();

        await render(
            <Button onPress={onPress} disabled>
                Guardar
            </Button>,
        );
        fireEvent.press(screen.getByRole('button', { name: 'Guardar' }));

        expect(onPress).not.toHaveBeenCalled();
    });
});
