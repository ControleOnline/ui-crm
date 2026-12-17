import React from 'react';
import {TouchableOpacity} from 'react-native';
import Icon from 'react-native-vector-icons/FontAwesome';

import useCompact from '../../../hooks/useCompact';
import styles from '../index.styles';

/** Close button of the opportunity modals; on phones the touch area grows to 44 px. */
const ModalCloseButton = ({onPress}) => {
  const compact = useCompact();
  return (
    <TouchableOpacity
      accessibilityRole="button"
      accessibilityLabel="Fechar"
      onPress={onPress}
      style={[styles.closeButton, compact ? styles.closeButtonCompact : null]}>
      <Icon name="times" size={20} color="#7f8c8d" />
    </TouchableOpacity>
  );
};

export default ModalCloseButton;
