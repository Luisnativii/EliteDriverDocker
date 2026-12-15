import test from 'node:test';
import assert from 'node:assert/strict';
import { matchesResponsiveImageSource } from '../src/utils/responsiveImageSource.js';

const origin = 'http://127.0.0.1:15173';
const importedUrl = '/assets/SUVOptionDetailPage-DOgTHZsw.webp';
const filename = 'SUVOptionDetailPage.webp';

test('matches imported originals and known same-origin catalog fixture URLs', () => {
  assert.equal(matchesResponsiveImageSource(importedUrl, importedUrl, filename, origin), true);

  const fixtures = [
    ['PickupDetailOption-CNLzRfbx.jpg', 'PickupDetailOption.jpg'],
    ['SedanOptionDetailMain-D2JUuRL4.png', 'SedanOptionDetailMain.png'],
    ['SUVOptionDetailPage-DOgTHZsw.webp', 'SUVOptionDetailPage.webp'],
    ['CarroInfoPrincipal-BEM4De_Y.jpg', 'CarroInfoPrincipal.jpg'],
  ];

  for (const [assetPath, assetFilename] of fixtures) {
    const differentImportedHash = `/assets/${assetFilename.replace(/(\.[^.]+)$/, '-Other123$1')}`;
    assert.equal(
      matchesResponsiveImageSource(
        `${origin}/assets/${assetPath}`,
        differentImportedHash,
        assetFilename,
        origin
      ),
      true,
      assetPath
    );
  }
});

test('does not map external inventory or unrelated local image URLs', () => {
  assert.equal(
    matchesResponsiveImageSource(
      'https://inventory.example/SUVOptionDetailPage-DOgTHZsw.webp',
      importedUrl,
      filename,
      origin
    ),
    false
  );
  assert.equal(
    matchesResponsiveImageSource(
      `${origin}/uploads/SUVOptionDetailPage-DOgTHZsw.webp`,
      importedUrl,
      filename,
      origin
    ),
    false
  );
  assert.equal(
    matchesResponsiveImageSource(
      `${origin}/assets/OtherVehicle-DOgTHZsw.webp`,
      importedUrl,
      filename,
      origin
    ),
    false
  );
});
