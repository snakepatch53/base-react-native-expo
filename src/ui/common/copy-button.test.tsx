import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import * as Clipboard from 'expo-clipboard';

import { CopyButton } from './copy-button';

jest.mock('@/components/common/icon', () => ({
    Icon: () => null,
}));

jest.mock('expo-clipboard', () => ({
    setStringAsync: jest.fn(),
}));

const setStringAsync = Clipboard.setStringAsync as jest.Mock;

describe('<CopyButton />', () => {
    beforeEach(() => {
        setStringAsync.mockReset();
        setStringAsync.mockResolvedValue(true);
    });

    it('copia el valor y muestra el feedback', async () => {
        await render(<CopyButton value="ana@istsucua.edu.ec" accessibilityLabel="Copiar correo" />);

        fireEvent.press(screen.getByRole('button', { name: 'Copiar correo' }));

        expect(setStringAsync).toHaveBeenCalledWith('ana@istsucua.edu.ec', undefined);
        await waitFor(() => expect(screen.getByText('Copiado')).toBeTruthy());
    });

    it('marca la contraseña como sensible en Android', async () => {
        await render(
            <CopyButton value="demo123" accessibilityLabel="Copiar contraseña" sensitive />,
        );

        fireEvent.press(screen.getByRole('button', { name: 'Copiar contraseña' }));

        expect(setStringAsync).toHaveBeenCalledWith('demo123', {
            android: { isSensitive: true },
        });
        await waitFor(() => expect(screen.getByText('Copiado')).toBeTruthy());
    });
});
