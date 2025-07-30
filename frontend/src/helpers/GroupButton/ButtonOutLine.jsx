import ButtonActions from '@helpers/ButtonAction';
import { Box } from '@material-ui/core';
import React from 'react';
import { styles } from './styles';
export default function ButtonOutLine(props) {

    const {onClick,styleCustom,title,icon}=props

    return (
        <>
      <ButtonActions
        onClick={onClick}
        style={{...styles.ButtonOutLine,...styleCustom?.button}}
        title={title? title : 'Tạo Mới'} 
        icon={icon}
        titleStyles={{...styles.titleOutLine,...styleCustom?.title}}
      />
    </>
    )
}
