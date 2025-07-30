

import DialogComponent from '@helpers/DialogComponent';
import React, { memo } from 'react';
import ItemFile from './ItemFile';

const DiaLogListFile = (props) => {
  const { files, handleClickFile, isLoading, onCloseDialog, openDialog } = props;

  return (

    <DialogComponent
      openDialog={openDialog}
      onCloseDialog={onCloseDialog}
      dialogTitle="Danh sách File đính kèm"
      children={<ItemFile {...props}/>}
      actionBottom={false}
      width={806}
      height={300}
      loading={isLoading}
      type='file'
    />
  )
}

export default memo(DiaLogListFile)
