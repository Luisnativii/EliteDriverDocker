export const matchesResponsiveImageSource = (src, originalUrl, filename, origin) => {
  if (src === originalUrl) return true;
  if (typeof src !== 'string' || !origin) return false;

  let url;
  try {
    url = new URL(src, origin);
  } catch {
    return false;
  }

  if (url.origin !== origin) return false;

  const extensionIndex = filename.lastIndexOf('.');
  const basename = filename.slice(0, extensionIndex);
  const extension = filename.slice(extensionIndex + 1);
  const generatedAssetPath = new RegExp(
    `^/assets/${basename}-[A-Za-z0-9_-]{8}\\.${extension}$`
  );

  return generatedAssetPath.test(url.pathname);
};
