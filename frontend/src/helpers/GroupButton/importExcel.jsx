import importIcon from '@assets/icon/configuration/importV2.svg';
import { Box } from '@material-ui/core';
import React from 'react';
import { styles } from './styles';
import ButtonActions from '@helpers/ButtonAction';

const ImportExcel = (props) => {
  const { iconDowload, title, onClick } = props;
  return (
    <Box>
      <ButtonActions
        onClick={onClick}
        style={styles.buttonImport}
        icon={iconDowload ? iconDowload : importIcon}
        title={title ? title : ' Import excel'}
        titleStyles={styles.titleImport}
      />
    </Box>
  );
};

export default ImportExcel;
