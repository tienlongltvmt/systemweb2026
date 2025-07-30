import { icons } from '@assets';
import React from 'react';
import ButtonActions from '@helpers/ButtonAction';
import { styles } from './styles';

const DeleteButton = (props) => {
    const { onClick,title,iconDelete }= props
    return <ButtonActions
    style={styles.buttonDelete}
    icon={iconDelete ? iconDelete :icons.iconTrash}
    title={title? title : 'Xóa'} 
    titleStyles={styles.titleDelete}
    onClick={onClick}
  />
};

export default DeleteButton;