import { Box, Button, Typography } from '@material-ui/core';
import React from 'react';
import activeIcon from '@assets/icon/configuration/calendar-tick.svg';
import { styles } from './styles';
import ButtonActions from '@helpers/ButtonAction';


const OpenActiveButton = (props) => {
    const {title,iconOpenActive,onClick} = props
    return <Box>
      
        <ButtonActions
        onClick={onClick}
        style={styles.buttonOpen}
        icon={iconOpenActive ? iconOpenActive : activeIcon}
        title={title? title : 'Mở hiệu lực'} 
        titleStyles={styles.titleActive}
      />
    </Box>;
};

export default OpenActiveButton;