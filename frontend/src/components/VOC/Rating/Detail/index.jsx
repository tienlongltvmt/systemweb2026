import { yupResolver } from '@hookform/resolvers/yup';
import { Box, Grid, Typography } from '@material-ui/core';
import React, { useEffect, useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import useStyles from './styles';
import PageComponent from '@commons/PageComponent';
import { getUserInfoAruze } from '@commons/storage';
import CollapseTaskComponent from '@helpers/CollapseTaskComponent';
import { commonApi } from '@services/apis/common';
import { useHistory, useLocation, useParams } from 'react-router';
import { toastFail, toastSuccess } from '@commons/utils';
import { LoadingHelper } from '@helpers/';
import { validateVoc } from './validate';
import BlockRatingDeparment, { handleCheckRated } from './BlockRatingDeparment';
import RatingDepartment from './RatingDepartment';
import ButtonContainer from '@commons/Button/ButtonContainer';
import icons from '@assets/icon';
import PopupConfirm from './PopupConfirm';
import { PATH_ROUTE } from '@constants/pathRoute';
import { convertDataList } from '@constants/shared';
import PopupWarningError from './PopupWarningError';
import * as _ from 'lodash';
import PopupWarningSuccess from './PopupWarningSuccess';
import { useTranslation } from 'react-i18next';
import InfoRatingDepartment from './InfoRatingDepartment';

function DetailVocRating(props) {
    const {
        formState: { errors },
        control,
        handleSubmit,
        reset,
        setValue,
    } = useForm({});
    const { t } = useTranslation();

    const classes = useStyles();
    const userInfo = getUserInfoAruze();
    const history = useHistory();
    const { id } = useParams();
    const [dataSource, setDataSource] = useState(null);

    const [isLoadingGetData, setIsLoadingGetData] = useState(false);
    const [idDepartment, setIdDepartment] = useState('');
    const [listDepartmentRating, setListDepartmentRating] = useState([]);
    const [openPopup, setOpenPopup] = useState(false);
    const [openPopupWarningError, setOpenPopupWarningError] = useState(false);
    const [openPopupWarningSuccess, setOpenPopupWarningSuccess] = useState(false);

    const handleOnChangeValue = (value, name) => {
        const index = listDepartmentRating.findIndex((item) => item.id === idDepartment);

        const currentData = [...listDepartmentRating];
        if (name === 'ignore') {
            currentData[index].score_attitude = 0;
            currentData[index].score_performance = 0;
            currentData[index].score_quality = 0;
        }
        currentData[index][name] = value;
        delete currentData[index].error;
        delete currentData[index].field_error;
        // const newList = currentData.map((data) => {
        //     delete data.error;
        //     delete data.field_error;
        //     return data;
        // });

        setListDepartmentRating(currentData);
    };

    useEffect(() => {
        if (id) {
            getInfoAssessmentDetail(id);
        }
    }, [id]);

    const getInfoAssessmentDetail = (id) => {
        const payload = {
            data: {
                login: userInfo.login,
                params: {
                    assessment_id: +id,
                },
            },
            key: 'voc.assessment',
            method: 'get_assessment_details',
        };
        setIsLoadingGetData(true);

        commonApi(payload)
            .then((res) => {
                if (
                    res?.data?.result?.RESULT === 'SUCCESS' &&
                    res?.data?.result?.STATUS_CODE === '00'
                ) {
                    const data = res?.data?.result?.DATA;
                    setDataSource(data);
                    const newData =
                        data?.detail_ids?.length > 0
                            ? data?.detail_ids?.map((item) => {
                                  return {
                                      ...item,
                                      good_request_type_ids: convertDataList(
                                          item.good_request_type_ids,
                                          false,
                                          -2
                                      ),
                                      bad_request_type_ids: convertDataList(
                                          item.bad_request_type_ids,
                                          false,
                                          -2
                                      ),
                                      dataView: item,
                                  };
                              })
                            : [];
                    setListDepartmentRating(newData ?? []);
                    if (data?.detail_ids?.length > 0) {
                        setIdDepartment(data?.detail_ids[0]?.id);
                    }
                } else {
                    toastFail(
                        res?.data?.result?.MESSAGE ??
                            t('da_co_loi_xay_ra_khi_lay_thong_tin_chi_tiet')
                    );
                }
            })
            .catch((error) => {
                toastFail(error?.data?.MESSAGE ?? t('da_co_loi_xay_ra_khi_lay_thong_tin_chi_tiet'));
            })
            .finally(() => {
                setIsLoadingGetData(false);
            });
    };
    const onClickSave = () => {};

    const onHandleActionRight = () => {};

    const handleClick = () => {
        const { data, error } = validateVoc(listDepartmentRating);
        if (error?.length > 0) {
            const firstItemError = error[0];
            setIdDepartment(firstItemError?.id);
            handleScrollToBlockError(firstItemError);
            setOpenPopupWarningError(true);
            setListDepartmentRating(data);
            return;
        }
        handleRatingDepartment();
    };

    const handleScrollToBlockError = (item) => {
        var myElement = document.getElementById(`box-department-${item.id}`);
        if (myElement) {
            myElement.scrollIntoView();
        }
    };

    //  list incomplete assessment
    const listIncompleteAssessment =
        listDepartmentRating?.filter((item) => {
            const isRated = handleCheckRated(item);
            return !isRated;
        }) ?? [];

    const handleRatingDepartment = () => {
        const data = listDepartmentRating?.map((item) => {
            delete item.period_id;
            delete item.response_department_id;
            return {
                ...item,
                bad_request_type_ids:
                    item?.bad_request_type_ids?.length > 0
                        ? item?.bad_request_type_ids.map((item) => +item.id)
                        : [],
                good_request_type_ids:
                    item?.good_request_type_ids?.length > 0
                        ? item?.good_request_type_ids.map((item) => +item.id)
                        : [],
            };
        });
        setIsLoadingGetData(true);
        const payload = {
            data: {
                login: userInfo.login,
                params: {
                    data,
                },
            },
            key: 'voc.assessment',
            method: 'submit_assessment_details',
        };
        commonApi(payload)
            .then((response) => {
                if (response?.data?.result?.RESULT === 'SUCCESS') {
                    toastSuccess(
                        response?.data?.result?.MESSAGE ?? t('danh_gia_phong_ban_thanh_cong')
                    );
                    getInfoAssessmentDetail(id);
                    if (listIncompleteAssessment?.length > 0) {
                        setOpenPopupWarningSuccess(true);
                    }
                } else {
                    toastFail(
                        response?.data?.result?.MESSAGE ?? t('danh_gia_phong_ban_khong_thanh_cong')
                    );
                    setIsLoadingGetData(false);
                }
            })
            .catch((error) => {
                console.error(error, '<<<<<<---error');
                toastFail(t('danh_gia_phong_ban_khong_thanh_cong'));
            });
    };

    const closeDialog = () => setOpenPopup(false);
    const isLocked = listDepartmentRating?.every((i) => i?.locked);

    const goHelpRating = () => {
        window.open('', '_blank');
    };
    const closeDialogWarning = () => setOpenPopupWarningError(false);
    const closeDialogSuccess = () => setOpenPopupWarningSuccess(false);
    const isDoneRated = listDepartmentRating.every((i) => handleCheckRated(i));
    return (
        <PageComponent onClickSave={onClickSave} handleSubmit={handleSubmit}>
            <LoadingHelper
                openDialog={isLoadingGetData}
                onCloseDialog={() => setIsLoadingGetData(false)}
            />
            {openPopup && (
                <PopupConfirm
                    handleRatingDepartment={handleRatingDepartment}
                    openDialog={openPopup}
                    closeDialog={closeDialog}
                    listDepartmentRating={listDepartmentRating}
                />
            )}
            {openPopupWarningError && (
                <PopupWarningError
                    openDialog={openPopupWarningError}
                    closeDialog={closeDialogWarning}
                    listDepartmentRating={listDepartmentRating}
                />
            )}
            {openPopupWarningSuccess && (
                <PopupWarningSuccess
                    openDialog={openPopupWarningSuccess}
                    closeDialog={closeDialogSuccess}
                    listIncompleteAssessment={listIncompleteAssessment}
                />
            )}

            <Box style={{ paddingTop: 1 }}>
                <Box className={classes.root}>
                    <Box bgcolor='#FFFFFF' borderRadius='10px' py={1} px={2} mb={2} mt={2}>
                        <CollapseTaskComponent
                            title={t('thong_tin_chung')}
                            defaultShow={false}
                            actionsRight
                            titleActions={
                                <Box
                                    style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: 16,
                                    }}
                                >
                                    <Box className={classes.boxHelp} onClick={goHelpRating}>
                                        <img src={icons.Question} alt='' />
                                        <Typography className={classes.titleHelp}>
                                            {t('huong_dan_danh_gia')}
                                        </Typography>
                                    </Box>
                                    <Box className={classes.headingStatus}>
                                        <Typography className={classes.titleStatus}>
                                            {isDoneRated &&
                                            dataSource?.state?.value === 'in_progress'
                                                ? 'Đã đánh giá'
                                                : dataSource?.state?.string || ''}
                                        </Typography>
                                    </Box>
                                </Box>
                            }
                        >
                            <Grid container spacing={1} style={{ paddingTop: '10px' }}>
                                <Grid item md={6} xs={12}>
                                    <Box style={{ display: 'flex' }}>
                                        <Typography style={{ flexBasis: '45%' }}>
                                            {t('don_vi_thuc_hien_danh_gia')}:
                                        </Typography>
                                        <Typography style={{ fontWeight: 500, flexBasis: '55%' }}>
                                            {dataSource?.department_id?.name &&
                                            dataSource?.department_id?.code
                                                ? `[${dataSource?.department_id?.code}] - ${dataSource?.department_id?.name}`
                                                : dataSource?.department_id?.name}
                                        </Typography>
                                    </Box>
                                </Grid>
                                <Grid item md={6} xs={12}>
                                    <Box style={{ display: 'flex' }}>
                                        <Typography style={{ flexBasis: '45%' }}>
                                            {t('ky_danh_gia')}:
                                        </Typography>
                                        <Typography style={{ fontWeight: 500, flexBasis: '55%' }}>
                                            {dataSource?.period_id?.name}
                                        </Typography>
                                    </Box>
                                </Grid>
                                <Grid item md={6} xs={12}>
                                    <Box style={{ display: 'flex' }}>
                                        <Typography style={{ flexBasis: '45%' }}>
                                            {t('nguoi_dai_dien')}:
                                        </Typography>
                                        <Typography style={{ fontWeight: 500, flexBasis: '55%' }}>
                                            {dataSource?.employee_id?.name}
                                        </Typography>
                                    </Box>
                                </Grid>
                                <Grid item md={6} xs={12}>
                                    <Box style={{ display: 'flex' }}>
                                        <Typography style={{ flexBasis: '45%' }}>
                                            {t('loai_phieu')}:
                                        </Typography>
                                        <Typography style={{ fontWeight: 500, flexBasis: '55%' }}>
                                            {dataSource?.level?.string}
                                        </Typography>
                                    </Box>
                                </Grid>
                            </Grid>
                        </CollapseTaskComponent>
                    </Box>
                    <Box bgcolor='#FFFFFF' borderRadius='10px' py={1} px={2} mb={2}>
                        <CollapseTaskComponent
                            title={t('danh_gia_don_vi')}
                            defaultShow={true}
                            actionsRight={true}
                            titleActions={
                                !isLocked && (
                                    <Box className={classes.buttonRating}>
                                        <ButtonContainer
                                            style={styleBtn}
                                            title={t('luu')}
                                            onClick={handleClick}
                                        />
                                    </Box>
                                )
                            }
                        >
                            <InfoRatingDepartment dataValue={listDepartmentRating} />
                            <Box className={classes.ratingDepartment}>
                                <Grid container spacing={1} style={{ paddingTop: '10px' }}>
                                    <Grid item className={classes.md3} xs={12}>
                                        <Box className={classes.ratingSelect}>
                                            {listDepartmentRating?.length > 0 &&
                                                listDepartmentRating.map((item, index) => {
                                                    return (
                                                        <BlockRatingDeparment
                                                            dataDepartment={item}
                                                            idDepartment={idDepartment}
                                                            setIdDepartment={setIdDepartment}
                                                            dataView={item?.dataView}
                                                        />
                                                    );
                                                })}
                                        </Box>
                                    </Grid>
                                    <Grid item className={classes.md7} xs={12}>
                                        <RatingDepartment
                                            control={control}
                                            department={listDepartmentRating.find(
                                                (d) => d.id === idDepartment
                                            )}
                                            handleOnChangeValue={handleOnChangeValue}
                                            idDepartment={idDepartment}
                                            listDepartmentRating={listDepartmentRating}
                                            allowIgnore={dataSource?.allow_ignore}
                                        />
                                    </Grid>
                                </Grid>
                            </Box>
                        </CollapseTaskComponent>
                    </Box>
                </Box>
            </Box>
        </PageComponent>
    );
}

export default DetailVocRating;

const styleBtn = {
    backgroundColor: '#007FFF',
    width: 96,
    height: 36,
    color: 'rgb(255, 255, 255)',
    fontWeight: 500,
    fontSize: '14px',
    padding: '8px 16px',
    borderRadius: 8,
};
