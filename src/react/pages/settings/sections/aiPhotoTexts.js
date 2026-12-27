/*
 * @agents Texts of "Foto da IA" in the service settings (ui-crm#154, app-community#2141). They come from the
 * `configs` translation store (rows in api-platform-integration); the pt-BR defaults below only apply while
 * a row is missing, so the screen never shows the raw key or the Title Case English auto-created by
 * /translates/resolve.
 */
export const AI_PHOTO_DEFAULTS = {
  title: {
    aiPhoto: 'Foto da IA',
  },
  label: {
    aiPhotoNoun: 'foto da IA',
    aiPhotoFileType: 'imagem',
    aiPhotoSearch: 'Buscar imagem',
    aiPhotoNoneLinked: 'Nenhuma foto vinculada.',
    aiPhotoNoImages: 'Nenhuma imagem encontrada.',
    aiFallback: 'IA',
  },
  button: {
    aiPhotoSend: 'Enviar foto',
    aiPhotoChange: 'Trocar foto',
    aiPhotoSendLong: 'Enviar foto da IA',
    aiPhotoUploadNew: 'Enviar nova',
  },
  message: {
    aiPhotoSaveNameFirst: 'Salve o nome da IA para poder enviar a foto.',
    aiPhotoInvalidType: 'Escolha uma imagem (PNG, JPG ou WEBP).',
    aiPhotoUploadError: 'Não foi possível enviar a foto da IA.',
    aiPhotoAttachError: 'Não foi possível vincular a foto da IA.',
    aiPhotoUpdated: 'Foto da IA atualizada.',
    aiPhotoLinked: 'Foto da IA vinculada.',
    aiPhotoRemoved: 'Foto da IA removida.',
  },
};

// `global.t.t` answers the formatted key ("Ai Photo Send") when the row is missing: compare without
// spaces/case so any formatting variant falls back to the pt-BR default.
const squash = value =>
  String(value ?? '')
    .replace(/[\s_-]+/g, '')
    .toLowerCase();

export const aiPhotoText = (type, key, translate = global.t?.t) => {
  const fallback = AI_PHOTO_DEFAULTS[type]?.[key] || key;
  const value = typeof translate === 'function' ? translate('configs', type, key) : null;
  if (!value || squash(value) === squash(key)) {
    return fallback;
  }

  return value;
};
