import ButtonActions from '@helpers/ButtonAction';
import { Box } from '@material-ui/core';
import React from 'react';
import { styles } from './styles';
export default function ButtonReject(props) {

    const {onClick,styleCustom,title,icon}=props

    return (
        <Box>
      <ButtonActions
        onClick={onClick}
        style={{...styles.ButtonReject,...styleCustom?.button}}
        title={title? title : 'Tạo Mới'} 
        icon={icon}
        titleStyles={{...styles.titleReject,...styleCustom?.title}}
      />
    </Box>
    )
}
