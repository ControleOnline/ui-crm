/*
 * @agents "Foto da IA" (ui-crm#154, app-community#2141): the AI of a kind of request is a person of the
 * company (`ai_people`, TicketAttendanceService); its photo is that person's avatar (people_media of
 * type "avatar"), the same relation as the user's profile photo (ui-people ProfileHeader). The product
 * assistant (ui-ppc#138) shows this photo on the floating button and in its header.
 */
import React, {useCallback, useEffect, useState} from 'react';
import {ActivityIndicator, Text, TouchableOpacity, View} from 'react-native';
import {useStore} from '@store';
import UserAvatar from '@controleonline/ui-common/src/react/components/UserAvatar';
import {resolveFileImageUrl} from '@controleonline/ui-common/src/react/utils/fileUrl';
import DefaultUpload from '@controleonline/ui-default/src/react/components/upload/DefaultUpload';
import {extractFileId} from '@controleonline/ui-default/src/react/components/upload/fileUpload';
import {aiPhotoText as tx} from './aiPhotoTexts';

const idOf = value => {
  const id = Number(String(value?.id || value?.['@id'] || value || '').replace(/\D+/g, ''));
  return id > 0 ? id : null;
};

const firstOf = result => (Array.isArray(result) ? result : result?.member || result?.['hydra:member'] || [])[0] || null;

export default function AiPhotoField({aiPeopleId, aiName, palette, styles}) {
  const peopleStore = useStore('people');
  const peopleActions = peopleStore?.actions;
  const company = peopleStore?.getters?.currentCompany;
  const peopleId = idOf(aiPeopleId);
  const [mediaType, setMediaType] = useState(null);
  const [media, setMedia] = useState(null);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    if (!peopleId || !peopleActions?.getPeopleMedia) return null;
    const [types, current] = await Promise.all([
      peopleActions.getMediaTypes?.({type: 'avatar', peopleType: 'F', itemsPerPage: 1}).catch(() => []),
      peopleActions.getPeopleMedia({people: `/people/${peopleId}`, 'mediaType.type': 'avatar', itemsPerPage: 1}).catch(() => []),
    ]);
    setMediaType(firstOf(types));
    const next = firstOf(current);
    setMedia(next);
    return next;
  }, [peopleActions, peopleId]);

  useEffect(() => {
    void load();
  }, [load]);

  const mediaTypeId = idOf(mediaType);
  const imageUrl = media?.file ? resolveFileImageUrl(media.file, {company}) : '';

  const uploadFile = useCallback(async ({file}) => {
    const type = String(file?.type || '').toLowerCase();
    const name = String(file?.name || '').toLowerCase();
    if (!type.startsWith('image/') && !/\.(png|jpe?g|webp)$/.test(name)) {
      throw new Error(tx('message', 'aiPhotoInvalidType'));
    }
    if (!mediaTypeId) throw new Error(tx('message', 'aiPhotoUploadError'));
    return peopleActions.uploadPeopleMedia({people: `/people/${peopleId}`, mediaTypeId, file});
  }, [mediaTypeId, peopleActions, peopleId]);

  const attachFile = useCallback(async file => {
    const fileId = extractFileId(file);
    if (!fileId || !mediaTypeId) throw new Error(tx('message', 'aiPhotoAttachError'));
    return peopleActions.savePeopleMedia({
      id: media?.id || media?.['@id'],
      people: `/people/${peopleId}`,
      mediaType: `/media_types/${mediaTypeId}`,
      file: `/files/${fileId}`,
    });
  }, [media, mediaTypeId, peopleActions, peopleId]);

  if (!peopleId) {
    return <Text style={styles.hint || {color: palette.textMuted}}>{tx('message', 'aiPhotoSaveNameFirst')}</Text>;
  }

  return (
    <View style={{flexDirection: 'row', alignItems: 'center', gap: 12}}>
      <UserAvatar
        imageUrl={imageUrl}
        name={aiName || tx('label', 'aiFallback')}
        size={56}
        backgroundColor={palette.badgeBackground || palette.cardBackground}
        borderColor={palette.primary}
        borderWidth={2}
        textColor={palette.badgeText || palette.textPrimary}
        useGravatar={false}
      />
      <DefaultUpload
        relationStoreName="people"
        relationField="people"
        relationResource="people"
        entityId={peopleId}
        companyId={idOf(company)}
        context="people_media"
        libraryContexts={['people_media']}
        attachments={media ? [media] : []}
        acceptedTypes="image/png,image/jpeg,image/webp,.png,.jpg,.jpeg,.webp"
        fileType="image"
        fileTypeLabel={tx('label', 'aiPhotoFileType')}
        title={tx('label', 'aiPhotoNoun')}
        triggerLabel={tx('button', 'aiPhotoSendLong')}
        managerTitle={tx('title', 'aiPhoto')}
        searchPlaceholder={tx('label', 'aiPhotoSearch')}
        uploadButtonLabel={tx('button', 'aiPhotoUploadNew')}
        emptyAttachmentLabel={tx('label', 'aiPhotoNoneLinked')}
        emptyLibraryLabel={tx('label', 'aiPhotoNoImages')}
        uploadSuccessMessage={tx('message', 'aiPhotoUpdated')}
        attachSuccessMessage={tx('message', 'aiPhotoLinked')}
        removeSuccessMessage={tx('message', 'aiPhotoRemoved')}
        showInlineContent={false}
        uploadResultAlreadyAttached
        onAttachFile={attachFile}
        onUploadFile={uploadFile}
        onRemoveAttachment={async relation => {
          await peopleActions.deletePeopleMedia({mediaId: relation?.id || relation?.['@id']});
        }}
        onChanged={() => load().catch(e => setError(String(e?.message || e)))}
        renderTrigger={({disabled, openManager, uploading}) => (
          <TouchableOpacity
            accessibilityRole="button"
            accessibilityLabel={tx('button', 'aiPhotoSendLong')}
            disabled={disabled}
            onPress={openManager}
            style={{paddingVertical: 8, paddingHorizontal: 14, borderRadius: 10, borderWidth: 1, borderColor: palette.cardBorder || palette.primary}}>
            {uploading ? (
              <ActivityIndicator size="small" color={palette.primary} />
            ) : (
              <Text style={{color: palette.linkText || palette.primary, fontWeight: '700'}}>{media ? tx('button', 'aiPhotoChange') : tx('button', 'aiPhotoSend')}</Text>
            )}
          </TouchableOpacity>
        )}
      />
      {error ? <Text style={{color: palette.textDanger || palette.error}}>{error}</Text> : null}
    </View>
  );
}
