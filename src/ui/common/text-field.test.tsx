import { fireEvent, render, screen } from '@testing-library/react-native';

import { TextField } from '../text-field';

describe('<TextField />', () => {
    it('muestra label y error', async () => {
        await render(
            <TextField label="Correo" error="Requerido" value="" onChangeText={() => {}} />,
        );

        expect(screen.getByText('Correo')).toBeTruthy();
        expect(screen.getByText('Requerido')).toBeTruthy();
    });

    it('propaga onChangeText', async () => {
        const onChangeText = jest.fn();

        await render(<TextField label="Correo" value="" onChangeText={onChangeText} />);
        fireEvent.changeText(screen.getByLabelText('Correo'), 'ana@istsucua.edu.ec');

        expect(onChangeText).toHaveBeenCalledWith('ana@istsucua.edu.ec');
    });
});
