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
    } = props;
    const typeWorkEnum = {
        task: 'Mã công việc',
        cms: 'Mã hồ sơ',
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
    };
    const typeWork =
        dataSource && dataSource?.display_type ? typeWorkEnum[dataSource?.display_type] : '';
    const typeWorkParent =
        dataSource && dataSource?.parent_id?.id ? typeWorkEnum[dataSource?.type?.code] : '';
    const classes = useStyles();
    const history = useHistory();
    const changePage = (value) => {
        window.open(
            `${process.env.REDIRECT_URL}${PATH_ROUTE.detailRequestNew.slice(1)}/${value}`,
            '_blank'
        );
    };

    const isShowStateComponent = [
        'approved_request_request',
        'approved_request_request',
        'refuse_request_request',
        'save_request_request',
        'refuse_after_approved_request_request',
    ].includes(dataSource?.state?.code);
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
        <Box display={'flex'} justifyContent={'space-between'} alignItems={'center'}>
            <Box>
                <Typography
                    style={{
                        fontSize: 14,
                        fontWeight: 600,
                        marginBottom: 8,
                        display: 'flex',
                        alignItems: 'center',
                        gap: 4,
                    }}
                >
                    {dataSource && dataSource?.name_request ? `${dataSource.name_request} ` : ''}
                    {dataSource && <PrioritizedComponent {...dataSource} />}
                </Typography>
                {id && (
                    <Box className={classes.rootStatus}>
                        {isShowStateComponent ? (
                            <StateComponent state={dataSource?.state} />
                        ) : (
                            <div>
                                <img src={icons[dataSource?.state?.code]}></img>
                            </div>
                        )}
                        <Box className={classes.headingCreateUser}>
                            {dataSource?.parent_id?.id && (
                                <Box style={{ display: 'flex' }}>
                                    <Typography style={{ fontSize: '12px' }}>
                                        {`${typeWorkParent}:`}&nbsp;
                                    </Typography>
                                    <Typography
                                        style={{
                                            fontSize: '12px',
                                            fontWeight: 'bold',
                                            cursor: 'pointer',
                                        }}
                                        onClick={() => changePage(dataSource?.root_request_id?.id)}
                                    >
                                        {`${dataSource?.root_request_id?.name} |`}
                                    </Typography>
                                </Box>
                            )}
                            {dataSource && dataSource?.name && (
                                <Box style={{ display: 'flex' }}>
                                    <Typography style={{ fontSize: '12px' }}>
                                        &nbsp;{`${typeWork}: `}&nbsp;
                                    </Typography>
                                    <Typography
                                        style={{
                                            fontSize: '12px',
                                            fontWeight: 'bold',
                                            cursor: 'pointer',
                                        }}
                                    >
                                        {`${dataSource.name} |`}&nbsp;
                                    </Typography>
                                </Box>
                            )}
                        </Box>
                        <Box style={{ paddingTop: '4px' }}>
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
            <Box>
                {isEdit && dataSource?.is_private ? (
                    <CustomizedCheckedLabel label='Private' readOnly checked={true} />
                ) : null}
                {id && dataSource?.state?.code === 'draft' && (
                    <ButtonAccept
                        title={'Luồng xử lý'}
                        styleCustom={styleCustom}
                        type={isEdit ? '' : 'submit'}
                        onClick={() => setCheckProcessWorkFlow(true)}
                    />
                )}
            </Box>
        </Box>
    );
};
export default memo(HeaderDetail);
