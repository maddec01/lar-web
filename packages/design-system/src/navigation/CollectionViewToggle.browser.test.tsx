// The view toggle in a real browser: its buttons fit its track, so picking a view never scrolls the group.
import '../styles.css';

import { render, screen } from '@testing-library/react';
import { useState } from 'react';
import { expect, it } from 'vite-plus/test';
import { userEvent } from 'vite-plus/test/browser/context';

import { DesignSystemProvider } from '../foundations/DesignSystemProvider';
import { CollectionViewToggle, type CollectionView } from './CollectionViewToggle';

function Toggle() {
    const [view, setView] = useState<CollectionView>('grid');

    return <CollectionViewToggle label="View" gridLabel="Grid" tableLabel="Table" value={view} onChange={setView} />;
}

it('fits its buttons in its track, whichever view is picked', async () => {
    render(
        <DesignSystemProvider>
            <Toggle />
        </DesignSystemProvider>,
    );

    const group = screen.getByRole('group', { name: 'View' });

    for (const name of ['Table', 'Grid', 'Table']) {
        await userEvent.click(screen.getByRole('button', { name }));
        await expect.poll(() => screen.getByRole('button', { name }).getAttribute('aria-pressed')).toBe('true');
        expect(group.scrollWidth).toBe(group.clientWidth);
        expect(group.scrollHeight).toBe(group.clientHeight);
        expect(group.scrollLeft).toBe(0);
    }
});
