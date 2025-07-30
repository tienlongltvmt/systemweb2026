import ButtonActions from '@helpers/ButtonAction';
import { Box } from '@material-ui/core';
import React from 'react';
import { styles } from './styles';

const ButtonAccept = (props) => {
  const { title,onClick,styleCustom,type } = props
  return (
    <>
      <ButtonActions
        onClick={onClick}
        type={type ?type : 'button'}
        style={{...styles.buttonAccept,...styleCustom?.button}}
        title={title? title : 'Tạo Mới'} 
        titleStyles={{...styles.titleDialog,...styleCustom?.title}}
      />
    </>
  );
};

export default ButtonAccept;
