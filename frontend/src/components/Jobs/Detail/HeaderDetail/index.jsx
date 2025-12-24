import { Box, CircularProgress, Grid, Typography } from '@material-ui/core';
import React, { memo } from 'react';
import useStyles from './styles';
import { icons } from '@assets/index';
import { useHistory } from 'react-router';
import { PATH_ROUTE } from '@constants/pathRoute';
import DropListFollower from '../DropListFollower';
import ButtonAccept from '@helpers/GroupButton/ButtonAccept';
import CustomizedCheckedLabel from '@commons/Checked/CustomizedCheckedLabel';
import PrioritizedComponent from '@commons/PrioritzedComponent';
import StateComponent from '../StateComponent';
import { colors } from '@constants/colors';
import Button from '@newCommon/Button';

const HeaderDetail = (props) => {
  const {
    control,
    dataSource,
    id,
    setReload,
    addFollowerRef,
    setCheckProcessWorkFlow,
    isEdit,
    loading,
    listActions,
    setTypeDialog,
    setVisibleDialog,
    handleUpdateProgress,
    viewData
  } = props;
  const typeWorkEnum = {
    task: 'Mã công việc',
    cms: 'Mã tờ trình',
    service_desk: 'Mã dịch vụ',
  };

  const styleCustom = {
    button: {
      padding: '10px 16px !important',
      border: 'none',
      outline: 'none',
      width: 120,
      height: 36,
      marginLeft: 0,
      background: '#007FFF',
      borderRadius: '10px',
    },
    title: {
      color: '#343434',
      fontWeight: 500,
      fontSize: 14,
      lineHeight: '20px',
    },
    nameRequest: {
      color: colors.systemBlack,
      textOverflow: 'ellipsis',
      fontSize: 24,
      fontStyle: 'normal',
      fontWeight: 600,
      lineHeight: '120%',
      wordBreak: 'break-word'
    }
  };
  const typeWork =
    dataSource && dataSource?.display_type ? typeWorkEnum[dataSource?.display_type] : '';
  const typeWorkParent =
    dataSource && dataSource?.parent_id?.id ? typeWorkEnum[dataSource?.parent_id?.type?.code] : '';
  const classes = useStyles();
  const history = useHistory();
  const changePage = (value) => {
    window.open(
      `${process.env.REDIRECT_URL}${PATH_ROUTE.detailRequestNew.slice(1)}/${value}`,
      '_blank'
    );
  };

  // const isShowStateComponent = [
  //   'approved_request_request',
  //   'approved_request_request',
  //   'refuse_request_request',
  //   'save_request_request',
  //   'refuse_after_approved_request_request',
  // ].includes(dataSource?.state?.code);
  if (loading)
    return (
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <CircularProgress />
      </div>
    );
  return (
    <Grid container spacing={6}>
        <Grid item xs={8}>
            <Box>
                <Typography
                style={{
                    marginBottom: 12.5,
                    display: 'flex',
                    alignItems: 'start',
                    gap: 16,
                }}
                >
                <p style={styleCustom.nameRequest}>
                    {dataSource && dataSource?.name_request ? `${dataSource.name_request} ` : ''}
                </p>
                {dataSource && <PrioritizedComponent {...dataSource} />}
                </Typography>
                {id && (
                <Box className={`${classes.rootStatus}`}>
                    <div style={{
                    backgroundColor: dataSource?.state?.light_mode?.bg_color,
                    color: dataSource?.state?.light_mode?.label_color,
                    borderRadius: 8,
                    padding: '6px 12px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    }}>
                    <p style={{
                        fontSize: 14,
                        lineHeight: '150%'
                    }}>{dataSource?.state?.name}</p>
                    </div>
                    <Box className={classes.headingCreateUser}>
                    {dataSource?.parent_id?.id && (
                        <Box style={{ display: 'flex', alignItems: 'center' }}>
                        <Typography className={`type-of-work ${classes.typeOfWork}`}>
                            {`${typeWorkParent}:`}&nbsp;
                        </Typography>
                        <Typography className={classes.codeOfWork}
                        style={{borderRight: 'unset'}}
                            onClick={() => changePage(dataSource?.root_request_id?.id)}
                        >
                            {`${dataSource?.root_request_id?.name}`}
                        </Typography>
                        </Box>
                    )}
                    {dataSource && dataSource?.name && (
                        <Box style={{ display: 'flex', alignItems: 'center' }}>
                        <Typography className={classes.typeOfWork} style={{marginLeft: 0}}>
                            &nbsp;{`${typeWork}: `}
                        </Typography>
                        <span className={classes.codeOfWork}>
                            {`${dataSource.name}`}
                        </span>
                        </Box>
                    )}
                    </Box>
                    <Box style={{ display: 'flex', alignItems: 'center' }}>
                    {dataSource?.follower_ids && (
                        <DropListFollower
                        control={control}
                        dataSource={dataSource}
                        setReload={setReload}
                        ref={addFollowerRef}
                        />
                    )}
                    </Box>
                </Box>
                )}
            </Box>
        </Grid>

        <Grid item xs={4}>
            <Box style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'flex-end',
                gap: '16px',
            }}>
                {isEdit && dataSource?.is_private ? (
                <CustomizedCheckedLabel label='Private' readOnly checked={true} />
                ) : null}
                {
                listActions?.find(ele => ele.key == 'download_report') && (
                    <Button
                    variant='outline'
                    onClick={() => {
                        setTypeDialog('download_report');
                        setVisibleDialog(true);
                    }}
                    icon={icons.ExportExcelV2}
                    >
                    Tải tờ trình
                    </Button>
                )
                }
                {id && dataSource?.state?.code === 'draft' && (
                <Button
                    type={isEdit ? '' : 'submit'}
                    onClick={() => setCheckProcessWorkFlow(true)}
                >
                    {'Luồng xử lý'}
                </Button>
                )}

                {viewData?.buttons?.find(btn => btn.key === 'update_progress') && (
                    <Button
                        variant='outline'
                        onClick={handleUpdateProgress}
                    >
                        Cập nhật tiến độ
                    </Button>
                )}
            </Box>
        </Grid>
    </Grid>
  );
};
export default memo(HeaderDetail);
