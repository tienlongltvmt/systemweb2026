import React, { memo, useEffect } from 'react';
import PropTypes from 'prop-types';
import { Box, Grid, Typography } from '@material-ui/core';
import * as _ from 'lodash';
import useStyles from './styles';
import { TextFieldDefault } from '@helpers/';
import { useSelector } from 'react-redux';
import { convertDataListDescription } from '@constants/shared';
import SelectFieldDefault from '@helpers/SelectFieldDefault';
import { getUserInfoAruze } from '@commons/storage';
import { useTranslation } from 'react-i18next';

function Additional(props) {
    const { t } = useTranslation();
    const classes = useStyles();
    const {
        control,
        handleChangeFilterProfile,
        isSearching,
        setValue,
        fullWidth = false,
        title = t('phong_ban_trinh'),
        placeHolder = t('chon_phong_ban_trinh'),
    } = props;
    const processWork = useSelector((state) => state?.work?.dataWorkDetail);
    const dataSearch = useSelector((state) => state.search.dataSearch);
    const statusSearch = useSelector((state) => state.search.status);
    const userProfile = getUserInfoAruze();
    const listDepartment = useSelector((state) => state.department.dataListDepartment) || [];
    const listConvertDepartment =
        listDepartment && convertDataListDescription(listDepartment, true);
    const listConvertDataSearchDepartment =
        !_.isEmpty(dataSearch) && statusSearch.iSearchDepartment
            ? convertDataListDescription(dataSearch, true)
            : listConvertDepartment;
    useEffect(() => {
        if (
            processWork &&
            processWork?.author_department_id &&
            processWork?.author_department_name
        ) {
            const data = {
                id: processWork?.author_department_id,
                label: processWork?.author_department_name,
                value: processWork?.author_department_id,
            };
            handleSetValue(data);
        } else {
            if (userProfile && userProfile?.department_id && userProfile?.department_name) {
                const data = {
                    id: userProfile?.department_id,
                    label: userProfile?.department_name,
                    value: userProfile?.department_id,
                };
                handleSetValue(data);
            }
        }
    }, [processWork, userProfile]);

    const handleSetValue = (data) => {
        setValue('partner_department_id1', data);
    };
    return fullWidth ? (
        <Box className={classes.boxSelect}>
            <SelectFieldDefault
                readOnly={true}
                label={title}
                placeholder={placeHolder}
                handleChange={(event) => handleChangeFilterProfile('partner_department_id1', event)}
                isSearching={isSearching}
                control={control}
                dataOption={isSearching ? [] : listConvertDataSearchDepartment}
                name='partner_department_id1'
                disabled={true}
                isDisable={true}
                styles={{
                    control: (base, state) => ({
                        ...base,
                        marginTop: 12,
                        borderRadius: 8,
                        minHeight: 40,
                    }),
                }}
            />
        </Box>
    ) : (
        <Box className={classes.root}>
            {/* <Typography className={classes.heading}>
        Thông tin hồ sơ bổ sung
      </Typography> */}
            <Grid item container className={classes.listInfomation}>
                <Grid md={4} xs={12}>
                    <Box className={classes.boxSelect}>
                        <SelectFieldDefault
                            readOnly={true}
                            label={t('phong_ban_trinh')}
                            placeholder={t('chon_phong_ban_trinh')}
                            handleChange={(event) =>
                                handleChangeFilterProfile('partner_department_id1', event)
                            }
                            // onChangeSearch={_.debounce(onChangeSearch, 100)}
                            isSearching={isSearching}
                            control={control}
                            dataOption={isSearching ? [] : listConvertDataSearchDepartment}
                            name='partner_department_id1'
                            disabled={true}
                            isDisable={true}
                            styles={{
                                control: (base, state) => ({
                                    ...base,
                                    marginTop: 12,
                                    borderRadius: 8,
                                    minHeight: 40,
                                }),
                            }}
                        />
                    </Box>
                </Grid>
            </Grid>
        </Box>
    );
}

Additional.propTypes = {};

export default memo(Additional);
