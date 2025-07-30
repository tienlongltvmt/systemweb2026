import React, { useEffect, useMemo, useState } from 'react';
import Typography from '@material-ui/core/Typography';
import { Box, FormHelperText } from '@material-ui/core';
import { useStyles } from './style';
import { commonApi } from '@services/apis/common';
import { toastFail } from '@commons/utils';
import AutoSelect from '@commons/AutoSelect';
import { getUserInfoAruze } from '@commons/storage';
import * as _ from 'lodash';
import { convertDataListDescription, formatDataValueToId } from '@constants/shared';
import { useTranslation } from 'react-i18next';

const ListRequestType = (props) => {
    const classes = useStyles();
    const { department, handleOnChangeValue, require, idDepartment, listDepartmentRating } = props;
    const userInfo = getUserInfoAruze();
    const { t } = useTranslation();
    //  list request
    const [listRequest, setListRequest] = useState([]);
    const [dataSearch, setDataSearch] = useState({
        isSuccess: false,
        list: [],
    });

    // lấy danh sách dịch vụ yêu thích / ghét
    const getListInternal = async (id, keyword) => {
        const payload = {
            data: {
                login: userInfo.login,
                id: +id,
                params: {
                    limit: 200,
                    page: 1,
                    keyword: keyword ?? '',
                },
            },
            key: 'hr.department',
            method: 'get_internal_request_types',
        };

        const response = await commonApi(payload);
        if (
            response?.data?.result?.RESULT === 'SUCCESS' &&
            response?.data?.result?.STATUS_CODE === '00'
        ) {
            const data = response?.data?.result?.DATA.records;
            const newList =
                data?.length > 0
                    ? data?.map((item) => {
                          const description =
                              item?.code && item?.name
                                  ? `[${item?.code?.slice(-2)}] - ${item?.name}`
                                  : item?.name;
                          return {
                              id: item.id,
                              value: item.id,
                              label:
                                  item?.code && item?.name
                                      ? `[${item?.code?.slice(-2)}] - ${
                                            item?.name
                                        }&&&${description}`
                                      : `${item?.name}&&&${description}`,
                          };
                      })
                    : [];
            if (keyword) {
                setDataSearch({
                    isSuccess: true,
                    list: newList,
                });
            } else {
                setListRequest(newList);
            }
        } else {
            toastFail(
                response?.data?.result?.MESSAGE ?? t('lay_danh_sach_dich_vu_khong_thanh_cong')
            );
        }
    };

    useEffect(() => {
        if (idDepartment) {
            const id = listDepartmentRating.find((d) => d.id === idDepartment)?.target_department_id
                ?.id;
            setListRequest([]);
            getListInternal(id);
        }
    }, [idDepartment]);

    const onChangeSearch = (params) => {
        if (!_.isEmpty(params)) {
            getListInternal(department?.target_department_id?.id, params);
        }

        if (_.isEmpty(params)) {
            setDataSearch({
                isSuccess: false,
                list: [],
            });
        }
    };
    const showDetail = (data = []) => {
        if (data?.length <= 0) return 'Không có';
        if (data?.length > 0) {
            return data
                .map((item) => {
                    if (item?.code && item?.name) {
                        return `[${item.code}] - ${item.name}`;
                    }
                    return item?.name;
                })
                .join(', ');
        }
    };
    // list options
    const dataOption = dataSearch?.list && dataSearch.isSuccess ? dataSearch?.list : listRequest;

    const optionsGoodType = useMemo(() => {
        const badIds = department?.bad_request_type_ids?.map((i) => i.id);
        return dataOption?.filter((i) => !badIds.includes(i?.id)) || [];
    }, [dataOption, department?.bad_request_type_ids]);

    const optionsBadType = useMemo(() => {
        const badIds = department?.good_request_type_ids?.map((i) => i.id);
        return dataOption?.filter((i) => !badIds.includes(i?.id)) || [];
    }, [dataOption, department?.good_request_type_ids]);

    //
    const isError = Boolean(
        department?.field_error?.[`bad_request_type_ids-${department?.target_department_id?.id}`]
    );
    const isErrorGoodType = Boolean(
        department?.field_error?.[`good_request_type_ids-${department?.target_department_id?.id}`]
    );

    const handleChange = (value, name, item) => {
        const options = name === 'good_request_type_ids' ? optionsGoodType : optionsBadType;
        const valueIds = formatDataValueToId(value.filter((i) => i.id !== 0));
        const dataIds = formatDataValueToId(options);
        const isEqual = _.isEqual(valueIds, dataIds);

        if (item?.id === 0 && !isEqual) {
            return handleOnChangeValue(options, name);
        }

        if (item?.id === 0 && isEqual) {
            return handleOnChangeValue([], name);
        }
        handleOnChangeValue(value, name);
    };

    return (
        <Box display='flex' style={{ gap: 16, marginTop: 8 }}>
            <Box className={classes.boxSelectField}>
                <div style={{ display: 'flex', flexDirection: 'column', width: '100%' }}>
                    <Typography className={classes.titleField}>
                        {t('lua_chon_1_3_dich_vu_hai_long_nhat')}
                        {/* {require ? <span className={classes.requireText}>&nbsp;*</span> : null}{' '} */}
                    </Typography>
                    {department?.locked ? (
                        showDetail(department?.good_request_type_ids)
                    ) : (
                        <AutoSelect
                            dataOption={optionsGoodType}
                            listSelected={department?.good_request_type_ids ?? []}
                            setListSelected={(value, item) =>
                                handleChange(value, 'good_request_type_ids', item)
                            }
                            placeholder='Chọn dịch vụ hài lòng nhất'
                            handleChangeSearch={_.debounce(onChangeSearch, 700)}
                            error={isErrorGoodType}
                        />
                    )}
                    {isErrorGoodType && (
                        <FormHelperText className={classes.textErrorForm}>
                            {t(
                                department?.field_error?.[
                                    `good_request_type_ids-${department?.target_department_id?.id}`
                                ]
                            )}
                        </FormHelperText>
                    )}
                </div>
            </Box>
            <Box className={classes.boxSelectField}>
                <div style={{ display: 'flex', flexDirection: 'column', width: '100%' }}>
                    <Typography className={classes.titleField}>
                        {t('lua_chon_1_3_dich_vu_khong_hai_long_nhat')}
                        {/* {require ? <span className={classes.requireText}>&nbsp;*</span> : null}{' '} */}
                    </Typography>
                    {department?.locked ? (
                        showDetail(department?.bad_request_type_ids)
                    ) : (
                        <AutoSelect
                            dataOption={optionsBadType}
                            listSelected={department?.bad_request_type_ids ?? []}
                            setListSelected={(value, item) =>
                                handleChange(value, 'bad_request_type_ids', item)
                            }
                            placeholder={t('chon_dich_vu_khong_hai_long_nhat')}
                            handleChangeSearch={_.debounce(onChangeSearch, 700)}
                            error={isError}
                        />
                    )}
                    {isError && (
                        <FormHelperText className={classes.textErrorForm}>
                            {t(
                                department?.field_error?.[
                                    `bad_request_type_ids-${department?.target_department_id?.id}`
                                ]
                            )}
                        </FormHelperText>
                    )}
                </div>
            </Box>
        </Box>
    );
};

export default ListRequestType;
