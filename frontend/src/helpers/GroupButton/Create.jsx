import createProject from '@assets/icon/createProject.svg';
import ButtonActions from '@helpers/ButtonAction';
import { Box, Button, Typography } from '@material-ui/core';
import React from 'react';
import { styles } from './styles';

const CreateButton = (props) => {
  const { title, iconCreate, onClick, isProject } = props;
  return (
    <Box>
      <ButtonActions
        onClick={onClick}
        style={isProject ? styles.buttonCreateProject : styles.buttonAdd}
        icon={isProject ? createProject : iconCreate} //comment follow BA
        title={title ? title : 'Tạo Mới'}
        titleStyles={isProject ? styles.titleCreateProject : styles.titleCreate}
      />
    </Box>
  );
};

export default CreateButton;
