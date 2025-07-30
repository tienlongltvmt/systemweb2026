import deleteIcon from '@assets/icon/iconTrashTable.svg';
import { Box } from '@material-ui/core';
import React from 'react';
import { styles } from './styles';
import ButtonActions from '@helpers/ButtonAction';

const ButtonDelete = (props) => {
  const { iconDowload, title, onClick } = props;
  return (
    <Box>
      <ButtonActions
        onClick={onClick}
        style={styles.buttonDeleteProject}
        icon={iconDowload ? iconDowload : deleteIcon}
        title={title ? title : ' Xóa'}
        titleStyles={styles.titleDeleteProject}
      />
    </Box>
  );
};

export default ButtonDelete;
