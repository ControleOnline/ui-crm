import React, { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';
import { View } from 'react-native';
import Icon from 'react-native-vector-icons/FontAwesome';
import { useNavigation } from '@react-navigation/native';

import OpportunityFormModal from './components/OpportunityFormModal';
import ProviderSelectModal from './components/ProviderSelectModal';
import SelectModal from './components/SelectModal';
import useCrmData from './hooks/useCrmData';
import useOpportunityForms from './hooks/useOpportunityForms';
import useToastMessage from '@controleonline/ui-tasks/src/react/hooks/useToastMessage';
import { getDaysArray, getMonthsArray } from '../../utils/opportunityDate';

/**
 * @agents Create / edit an opportunity (relationship request) — the forms of the old Oportunidades list,
 * now hosted by the unified requests screen (TicketFunnelPage, app-community#1774): `ref.openAdd()`,
 * `ref.openEdit(task)`; `onChanged` runs after a save so the screen reloads.
 */
const OpportunityEditorHost = forwardRef(function OpportunityEditorHost({ onChanged }, ref) {
  const { showSuccess, showError } = useToastMessage();
  const navigation = useNavigation();
  const data = useCrmData({ iconComponent: Icon, navigation, showError });

  const productCategories = data.categories.filter(
    cat => cat.context === 'relationship',
  );
  const criticalityCategories = data.categories.filter(
    cat => cat.context === 'relationship-criticality',
  );
  const reasonCategories = data.categories.filter(
    cat => cat.context === 'relationship-reason',
  );

  const forms = useOpportunityForms({
    buildOpportunityParams: data.buildOpportunityParams,
    currentCompany: data.currentCompany,
    opportunitiesActions: data.opportunitiesActions,
    setCurrentPage: data.setCurrentPage,
    showError,
    showSuccess,
    statusOptions: data.status,
    categoryOptions: productCategories,
    criticalityOptions: criticalityCategories,
    reasonOptions: reasonCategories,
  });

  const activeOpportunity = forms.editModalVisible
    ? forms.editingOpportunity
    : forms.newOpportunity;
  const setActiveOpportunity = forms.editModalVisible
    ? forms.setEditingOpportunity
    : forms.setNewOpportunity;

  const setActiveOpportunityField = (field, value) => {
    setActiveOpportunity(prev => ({ ...prev, [field]: value }));
  };

  const selectModalProps = {
    getOptionIdentity: data.getOptionIdentity,
    getStatusFilterLabel: data.getStatusFilterLabel,
    isQuestionLikeIcon: data.isQuestionLikeIcon,
    isValidFontAwesomeIcon: data.isValidFontAwesomeIcon,
  };

  useImperativeHandle(ref, () => ({
    openAdd: () => forms.openAddOpportunity(),
    openEdit: task => forms.handleEditOpportunity(task),
  }));

  // A save closes the modal: the hosting screen reloads its list.
  const wasOpen = useRef(false);
  const open = forms.addModalVisible || forms.editModalVisible;
  useEffect(() => {
    if (wasOpen.current && !open) onChanged?.();
    wasOpen.current = open;
  }, [open, onChanged]);

  return (
    <View>
      <OpportunityFormModal
        isEdit
        isQuestionLikeIcon={data.isQuestionLikeIcon}
        isValidFontAwesomeIcon={data.isValidFontAwesomeIcon}
        getProviderName={data.getProviderName}
        getStatusFilterLabel={data.getStatusFilterLabel}
        onAddPhone={forms.addPhoneInput}
        onClose={() => forms.setEditModalVisible(false)}
        onRemovePhone={forms.removePhoneInput}
        onSave={forms.handleSaveEdit}
        onUpdatePhone={forms.updatePhoneInput}
        opportunity={forms.editingOpportunity}
        setCategoryPickerVisible={forms.setCategoryPickerVisible}
        setCriticalityPickerVisible={forms.setCriticalityPickerVisible}
        setDueDateDayPickerVisible={forms.setDueDateDayPickerVisible}
        setDueDateMonthPickerVisible={forms.setDueDateMonthPickerVisible}
        setOpportunity={forms.setEditingOpportunity}
        setProviderPickerVisible={data.setProviderPickerVisible}
        setReasonPickerVisible={forms.setReasonPickerVisible}
        setStatusPickerVisible={forms.setStatusPickerVisible}
        visible={forms.editModalVisible}
      />

      <OpportunityFormModal
        isEdit={false}
        isQuestionLikeIcon={data.isQuestionLikeIcon}
        isValidFontAwesomeIcon={data.isValidFontAwesomeIcon}
        getProviderName={data.getProviderName}
        getStatusFilterLabel={data.getStatusFilterLabel}
        onAddPhone={forms.addPhoneInput}
        onClose={() => forms.setAddModalVisible(false)}
        onRemovePhone={forms.removePhoneInput}
        onSave={forms.handleSaveNewOpportunity}
        onUpdatePhone={forms.updatePhoneInput}
        opportunity={forms.newOpportunity}
        setCategoryPickerVisible={forms.setCategoryPickerVisible}
        setCriticalityPickerVisible={forms.setCriticalityPickerVisible}
        setDueDateDayPickerVisible={forms.setDueDateDayPickerVisible}
        setDueDateMonthPickerVisible={forms.setDueDateMonthPickerVisible}
        setOpportunity={forms.setNewOpportunity}
        setProviderPickerVisible={data.setProviderPickerVisible}
        setReasonPickerVisible={forms.setReasonPickerVisible}
        setStatusPickerVisible={forms.setStatusPickerVisible}
        visible={forms.addModalVisible}
      />

      <SelectModal
        {...selectModalProps}
        title={global.t?.t('people', 'modal', 'selectStatus')}
        items={data.status}
        selectedItem={activeOpportunity?.taskStatus}
        onSelect={item => setActiveOpportunityField('taskStatus', item)}
        visible={forms.statusPickerVisible}
        setVisible={forms.setStatusPickerVisible}
        renderKey="status"
      />
      <SelectModal
        {...selectModalProps}
        title={global.t?.t('people', 'modal', 'selectCategory')}
        items={productCategories}
        selectedItem={activeOpportunity?.category}
        onSelect={item => setActiveOpportunityField('category', item)}
        visible={forms.categoryPickerVisible}
        setVisible={forms.setCategoryPickerVisible}
        renderKey="name"
      />
      <SelectModal
        {...selectModalProps}
        title={global.t?.t('people', 'modal', 'selectCriticality')}
        items={criticalityCategories}
        selectedItem={activeOpportunity?.criticality}
        onSelect={item => setActiveOpportunityField('criticality', item)}
        visible={forms.criticalityPickerVisible}
        setVisible={forms.setCriticalityPickerVisible}
        renderKey="name"
      />
      <SelectModal
        {...selectModalProps}
        title={global.t?.t('people', 'modal', 'selectReason')}
        items={reasonCategories}
        selectedItem={activeOpportunity?.reason}
        onSelect={item => setActiveOpportunityField('reason', item)}
        visible={forms.reasonPickerVisible}
        setVisible={forms.setReasonPickerVisible}
        renderKey="name"
      />
      <SelectModal
        {...selectModalProps}
        title={global.t?.t('people', 'modal', 'selectDay')}
        items={getDaysArray()}
        selectedItem={{ id: activeOpportunity?.dueDateDay }}
        onSelect={item => setActiveOpportunityField('dueDateDay', item.id)}
        visible={forms.dueDateDayPickerVisible}
        setVisible={forms.setDueDateDayPickerVisible}
        renderKey="name"
      />
      <SelectModal
        {...selectModalProps}
        title={global.t?.t('people', 'modal', 'selectMonth')}
        items={getMonthsArray()}
        selectedItem={{ id: activeOpportunity?.dueDateMonth }}
        onSelect={item => setActiveOpportunityField('dueDateMonth', item.id)}
        visible={forms.dueDateMonthPickerVisible}
        setVisible={forms.setDueDateMonthPickerVisible}
        renderKey="name"
      />
      <SelectModal
        {...selectModalProps}
        title={global.t?.t('people', 'modal', 'selectDay')}
        items={getDaysArray()}
        selectedItem={{ id: activeOpportunity?.alterDateDay }}
        onSelect={item => setActiveOpportunityField('alterDateDay', item.id)}
        visible={forms.alterDateDayPickerVisible}
        setVisible={forms.setAlterDateDayPickerVisible}
        renderKey="name"
      />
      <SelectModal
        {...selectModalProps}
        title={global.t?.t('people', 'modal', 'selectMonth')}
        items={getMonthsArray()}
        selectedItem={{ id: activeOpportunity?.alterDateMonth }}
        onSelect={item => setActiveOpportunityField('alterDateMonth', item.id)}
        visible={forms.alterDateMonthPickerVisible}
        setVisible={forms.setAlterDateMonthPickerVisible}
        renderKey="name"
      />

      <ProviderSelectModal
        closeProviderPicker={data.closeProviderPicker}
        editModalVisible={forms.editModalVisible}
        editingOpportunity={forms.editingOpportunity}
        isProviderSearchLoading={data.isProviderSearchLoading}
        newOpportunity={forms.newOpportunity}
        providerOptions={data.providerOptions}
        providerPickerVisible={data.providerPickerVisible}
        providerSearchText={data.providerSearchText}
        setEditingOpportunity={forms.setEditingOpportunity}
        setNewOpportunity={forms.setNewOpportunity}
        setProviderSearchText={data.setProviderSearchText}
      />
    </View>
  );
});

export default OpportunityEditorHost;
