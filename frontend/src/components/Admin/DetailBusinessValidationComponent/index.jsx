import React, { memo, useEffect, useState } from 'react';
import { Box, Typography, FormControlLabel, Checkbox } from '@material-ui/core';
import PageComponent from '@helpers/PageComponent';
import useStyles from './styles';
import HeaderComponent from './HeaderComponent';
import './style.css';
import TabListComponent from './TabListComponent';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import validate from './validate';
import GroupButton from '@helpers/GroupButton';
import iconChecked from '@assets/icon/iconChecked.svg';
import borderCheckBox from '@assets/icon/borderCheckBox.svg';
import { useSelector } from 'react-redux';
import RefuseApprovedDialog from '../DetailBusinessApproved/RefuseApprovedDialog';
import ConfirmApprovedDiaLog from '../DetailBusinessApproved/ConfirmApprovedDiaLog';
import { useParams } from 'react-router';

const DetailBusinessValidationComponent = (props) => {
  const { visibleDialog , typeDialog , closeDialog , handleCancelWork , handleRejectWork , handleDoneWork ,handleActionsWork} = props;
  const classes = useStyles();
  const [selected, setSelected] = useState(0);
  const { ButtonOutLine, ButtonAccept } = GroupButton;
  const [isSaveTemplate, setIsSaveTemplate] = React.useState(false);

  const {
    values,
    formState: { errors },
    handleSubmit,
    control,
    watch,
    register,
    reset,
    methods,
    getValues,
    setValue,
    clearErrors,
    setError,
  } = useForm({
    resolver: yupResolver(validate),
  });
  const { id } = useParams()
  const [keyLoadMore, setKeyLoadMore] = useState(['']);
  const detailWorkV2 = useSelector((state) => state?.work?.dataWorkDetailV2);
  const processWork = useSelector((state) => state?.work?.dataWorkDetail);
  const handleLoadMore = (key) => {
    const index = keyLoadMore.findIndex((item) => item === key);
    if (index >= 0) {
      const currentKey = [...keyLoadMore];
      keyLoadMore[index] = '';
      setKeyLoadMore(currentKey);
    } else {
      const currentKey = [...keyLoadMore];
      currentKey.push(key);
      setKeyLoadMore(currentKey);
    }
  };

  const styleCustom = {
    button: {
      background: 'rgb(255, 194, 14)',
    },
    title: {
      color: '#ffffff',
    },
  };
  const styleCustomSubmit = {
    button: {
      background: '#FFFFFF',
      border: '1px solid #4C8BFF',
    },
    title: {
      color: '#4C8BFF',
    },
  };
  const styleCustomOutline = {
    button: {
      paddingRight: 4,
      border: '1px solid #EB5757',
    },
    title: {
      color: '#EB5757',
    },
  };
  const renderGroupButton = () => {
    return (
      <>
      {
        !processWork.closed && !(processWork.flag_approved || processWork.flag_reject) && 
        <>
       <ButtonOutLine title="Từ chối" styleCustom={styleCustomOutline} onClick={()=>handleActionsWork('expertise',id)}/>
        <ButtonAccept title={'Phê duyệt'} styleCustom={styleCustom} onClick={()=>handleActionsWork('confirmApproved',id)}/>
        </>
      }
       
      </>
    );
  };

  const handleSaveTemplate = (e) => {
    setIsSaveTemplate(!isSaveTemplate);
    setValue('isSaveTemplate', !isSaveTemplate);
  };

  useEffect(() => {
    if (processWork) return handleSetValueDetail(processWork);
  }, [processWork]);
  const handleSetValueDetail = (data) => {
    setValue('name_request', data?.name_request);
    setValue('request_text', data?.request_text_html);
  };

  return (
    <PageComponent showall>
      <Box className={classes.root}>
        <HeaderComponent />
        <TabListComponent
          setSelected={setSelected}
          selected={selected} 
          control={control}
          errors={errors}
          keyLoadMore={keyLoadMore}
          handleLoadMore={handleLoadMore}
          setValue={setValue}
        />
      </Box>
      <div className={classes.footer}>
        <div className={classes.checkboxFooter}>
          <FormControlLabel
            className={classes.checkedCustom}
            control={
              <Checkbox
                icon={<img src={borderCheckBox} alt="" />}
                onClick={(e) => handleSaveTemplate(e)}
                checked={isSaveTemplate}
                checkedIcon={<img src={iconChecked} alt="" />}
              />
            }
            label="Lưu bản mẫu"
          />
        </div>
        <Box className={classes.groupButton}>{renderGroupButton()}</Box>
      </div>
            <RefuseApprovedDialog
                openDialog={visibleDialog && typeDialog=='expertise'}
                onCloseDialog={closeDialog}
                handleCancelWork={handleCancelWork}
                handleRejectWork={handleRejectWork}
            />
            <ConfirmApprovedDiaLog
                openDialog={visibleDialog && typeDialog=='confirmApproved'}
                onCloseDialog={closeDialog}
                handleDoneWork={handleDoneWork}
            />
    </PageComponent>
  );
};

export default memo(DetailBusinessValidationComponent);
