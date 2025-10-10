// fix bug fe by van dao 04/04/2020;
import borderCheckBox from '@assets/icon/borderCheckBox.svg';
import iconChecked from '@assets/icon/iconChecked.svg';
import { convertDateToShow } from '@constants/shared';
import { DatePickerHelper } from '@helpers/';
import SelectFieldDefault from '@helpers/SelectFieldDefault';
import { Box, Collapse, FormControlLabel, Grid, Typography } from '@material-ui/core';
import Checkbox from '@newCommon/Checkbox';
import SelectFieldSearch from '@commons/SelectFieldSearch';
import moment from 'moment';
import React, { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useLocation } from 'react-router';
import useStyles from '../styles';
import * as _ from 'lodash';
import { listOptionAction } from '@constants/defaultValue';

export const listOptionSelectDay = [
    {
        value: 'calender',
        label: 'chon_tu_lich',
    },
    {
        value: 'lastDayOfMonth',
        label: 'ngay_cuoi_cung_cua_thang',
    },
    {
        value: 'lastWorkDayOfMonth',
        label: 'ngay_lam_viec_cuoi_cung_cua_thang',
    },
];
export const dayOfWeek = [
    {
        value: 'monday',
        label: 'thu_2',
    },
    {
        value: 'tuesday',
        label: 'thu_3',
    },
    {
        value: 'wednesday',
        label: 'thu_4',
    },
    {
        value: 'thursday',
        label: 'thu_5',
    },
    {
        value: 'friday',
        label: 'thu_6',
    },
    {
        value: 'saturday',
        label: 'thu_7',
    },
    {
        value: 'sunday',
        label: 'chu_nhat',
    },
];


let months = [];

let dayInMonth = [];
for (let i = 0; i < 31; i++) {
    dayInMonth.push({
        value: `${i + 1}`,
        label: i + 1
    });
    if (i < 12) {
        months.push({
            value: `${i + 1}`,
            label: 'Tháng ' + (i + 1)
        });
    }
}
function WorkRepeat({
    isSearching,
    setIsCreateFrequence,
    isCreateFrequence,
    control,
    errors,
    getValues,
    setValue,
    setError,
    hasInitValue,
    dataInit,
    isDisable,
    isProject,
    showTitleOrCheckBox = true
}) {
    console.log('dataInit', dataInit)
    // use location get type on state
    const { t } = useTranslation();
    const location = useLocation();
    const { state } = location;
    useEffect(() => {
        if (_.isEmpty(state)) return;
        if (state?.type === 'schedule') {
            setIsCreateFrequence(true);
            setValue('isFrequency', true);
        }
    }, [state]);
    //
    const [isOpenFrequense, setIsOpenFrequense] = useState(hasInitValue);
    const [listDayOfWeekSelect, setListDayOfWeekSelect] = useState([]);
    const [listMonthSelect, setListMothSelect] = useState([]);
    const [typeFrequence, setTypeFreqence] = useState();
    const [typeDateStart, setTypeDateStart] = useState();
    const [listDaySelectInMonth, setListDaySelectInMonth] = useState([]);
    const [selectedDayValue, setSelectedDayValue] = useState(null);
    const [minDate, setMinDate] = useState(null);
    const [maxDate, setMaxDate] = useState(null);
    const classes = useStyles();
    const selectedMonthsOptions = useMemo(
        () => months.filter(m => listMonthSelect.includes(m.value)),
        [listMonthSelect]
    );
    const dayOptions = useMemo(
        () => [
            ...dayInMonth,
        ],
        [t]
    );
    const selectedDayOption = useMemo(
        () => dayOptions.find(opt => opt.value === selectedDayValue) || null,
        [dayOptions, selectedDayValue]
    );
    const selectedDayOptions = useMemo(
        () => dayOptions.filter(opt => listDaySelectInMonth.includes(opt.value)),
        [dayOptions, listDaySelectInMonth]
    );
    const weekOptions = useMemo(
        () => [
            { value: 'all', label: t('tat_ca_cac_ngay_trong_tuan') },
            ...dayOfWeek,
        ],
        [t]
    );
    const selectedWeekOptions = useMemo(
        () => {
            if (listDayOfWeekSelect.includes('all')) {
                return [weekOptions[0]];
            }
            return weekOptions.filter(d => listDayOfWeekSelect.includes(d.value));
        },
        [listDayOfWeekSelect, weekOptions]
    );
    useEffect(() => {
        if (hasInitValue && state?.type === 'schedule') {
            setIsOpenFrequense(true);
        }
    }, [hasInitValue, state]);
    const handleChangeFrequence = (e) => {
        setValue('isFrequency', !isOpenFrequense);
        setIsOpenFrequense(!isOpenFrequense);
        setIsCreateFrequence(!isCreateFrequence);
    };

    const handleSelectDayOfWeek = (e, nameOfDay) => {
        const isChecked = e.target.checked;
        if (!isDisable) {

            if (nameOfDay === 'all') {
                if (isChecked) {
                    setListDayOfWeekSelect(dayOfWeek.map(item => item.value));
                    setValue('selected_week_day', dayOfWeek.map(item => item.value));
                } else {
                    setListDayOfWeekSelect([]);
                    setValue('selected_week_day', []);

                }
            } else {
                if (isChecked) {
                    setListDayOfWeekSelect([...listDayOfWeekSelect, nameOfDay]);
                    setValue('selected_week_day', [...listDayOfWeekSelect, nameOfDay]);
                } else {
                    const listDay = listDayOfWeekSelect.filter(item => item !== nameOfDay);
                    setValue('selected_week_day', listDay);
                    setListDayOfWeekSelect(listDay);
                }
            }
        }

    };

    const handleChangeTypeFrequence = (value) => {
        setTypeFreqence(value);
        setValue('frequency', value);
    };

    const handleSelectMonth = (e, month) => {
        const isChecked = e.target.checked;
        if (!isDisable) {
            if (month === 'all') {
                if (isChecked) {
                    setListMothSelect(months.map(item => item.value));
                } else {
                    setListMothSelect([]);

                }
            } else {
                if (isChecked) {
                    setListMothSelect([...listMonthSelect, month]);
                } else {
                    const listMonth = listMonthSelect.filter(item => item !== month);
                    setListMothSelect(listMonth);
                }
            }
        }

    };
    let currentDate = moment(Date.now()).format('DD/MM/YYYY');
    useEffect(() => {
        setTypeFreqence(listOptionAction[0]);
        setTypeDateStart(listOptionSelectDay[0].value);
    }, []);
    useEffect(() => {
        if (hasInitValue && dataInit) {
            if (dataInit.selected_week_day?.length > 0) {
                const allWeekValues = dayOfWeek.map(d => d.value);
                const isAllWeek =
                    dataInit.selected_week_day.length === allWeekValues.length &&
                    allWeekValues.every(v => dataInit.selected_week_day.includes(v));
                setListDayOfWeekSelect(isAllWeek ? ['all'] : dataInit.selected_week_day);
                setValue('selected_week_day', dataInit.selected_week_day);
            } else {
                setListDayOfWeekSelect([]);
            }
            if (dataInit.selected_month?.length > 0) {
                setListMothSelect(dataInit.selected_month);
                setValue('selected_month', dataInit.selected_month);

            } else {
                setListMothSelect([]);
            }
            if (dataInit.selected_day_in_month?.length > 0) {
                const selectedDays = dataInit.selected_day_in_month.map(item => String(item));
                setListDaySelectInMonth(selectedDays);
                setValue('selected_day_in_month', selectedDays);
                setSelectedDayValue(String(dataInit.selected_day_in_month[0]));
                setValue('typeDateStart', listOptionSelectDay[0]);
                setTypeDateStart(listOptionSelectDay[0].value);
                setValue('last_month_day', false);
                setValue('last_working_day_of_month', false);
            } else if (dataInit.last_working_day_of_month) {
                setSelectedDayValue(listOptionSelectDay[2].value);
                setValue('typeDateStart', listOptionSelectDay[2]);
                setTypeDateStart(listOptionSelectDay[2].value);
                setValue('last_working_day_of_month', true);
                setValue('last_month_day', false);
                setValue('selected_day_in_month', []);
            } else if (dataInit.last_month_day) {
                setSelectedDayValue(listOptionSelectDay[1].value);
                setValue('typeDateStart', listOptionSelectDay[1]);
                setTypeDateStart(listOptionSelectDay[1].value);
                setValue('last_month_day', true);
                setValue('last_working_day_of_month', false);
                setValue('selected_day_in_month', []);
            } else {
                setListDaySelectInMonth([]);
                setValue('typeDateStart', listOptionSelectDay[0]);
                setTypeDateStart(listOptionSelectDay[0].value);
                setValue('last_month_day', false);
                setValue('last_working_day_of_month', false);
            }
            if (dataInit.is_daily) {
                setTypeFreqence(listOptionAction[0]);
                setValue('frequency', listOptionAction[0]);
            } else {
                const type = listOptionAction.find(item => item.value === dataInit.type);
                setTypeFreqence(type);
                setValue('frequency', type);
                console.log('frequency', getValues('frequency'));
            }
            setValue('start_date', convertDateToShow(dataInit.start_date));
            setValue('end_date', dataInit.end_date ? moment(dataInit.end_date).format('DD/MM/YYYY') : false);

        }
    }, [
        dataInit?.selected_week_day,
        dataInit?.selected_month,
        dataInit?.selected_day_in_month,
        dataInit?.last_working_day_of_month,
        dataInit?.last_month_day,
        dataInit?.is_daily,
        dataInit?.type,
        dataInit?.start_date,
        dataInit?.end_date,
        hasInitValue,
        listOptionSelectDay,
    ]);

    useEffect(() => {
        if (typeFrequence && !dataInit?.type) {
            setValue('frequency', typeFrequence);
        }
        // Removed auto-setting start_date to current date (SUAP-456)
        // if (currentDate && !dataInit?.start_date) {
        //     setValue('start_date', moment(Date.now()).format('DD/MM/YYYY'));
        // }
    }, [currentDate, typeFrequence]);

    useEffect(() => {
        setListMothSelect(months.map(item => item.value));
    }, []);
    useEffect(() => {
        setValue('selected_month', listMonthSelect);
    }, [listMonthSelect]);

    const handleChangeStartDate = (date) => {
        const dateCreate = moment(date).format('DD/MM/YYYY');
        setValue('start_date', dateCreate);
        setMinDate(date);
    };
    const handleChangeEndDate = (date) => {
        const dateCreate = moment(date).format('DD/MM/YYYY');
        setValue('end_date', dateCreate);
        setMaxDate(date);
    };

    const handleChangeTypeDateStart = (type) => {
        setTypeDateStart(type.value);
        if (type.value === listOptionSelectDay[0].value) {
            setValue('selected_day_in_month', listDaySelectInMonth);
            setValue('last_working_day_of_month', false);
        } else {
            setValue('selected_day_in_month', []);
            setValue('last_working_day_of_month', true);
        }
    };

    const handleSelectDayInMonth = (day) => {
        if (!isDisable) {
            if (listDaySelectInMonth.includes(day.value)) {
                let listDayNew = listDaySelectInMonth.filter(item => item !== day.value);
                setListDaySelectInMonth(listDayNew);
                setValue('selected_day_in_month', listDayNew);
            } else {
                setListDaySelectInMonth([day.value]);
                setValue('selected_day_in_month', [day.value]);
            }
        }
    };
    const handleChangeMonths = (selected) => {
        const values = Array.isArray(selected) ? selected.map(item => item.value) : [];
        setListMothSelect(values);
    };
    const handleChangeSelectedDay = (option) => {
        if (!option) return;
        const value = option.map(item => item.value);
        setSelectedDayValue(value);
        setListDaySelectInMonth(value);
        setValue('selected_day_in_month', value);
        setValue('last_working_day_of_month', false);
        setValue('last_month_day', false);
    };
    const handleChangeWeekDays = (selected) => {
        if (isDisable) return;
        let values = Array.isArray(selected) ? selected.map(item => item.value) : [];
        let uiValues = values;
        if (values.includes('all')) {
            uiValues = ['all'];
            const submitValues = dayOfWeek.map(d => d.value);
            setListDayOfWeekSelect(uiValues);
            setValue('selected_week_day', submitValues);
            return;
        }
        uiValues = values.filter(v => v !== 'all');
        uiValues = Array.from(new Set(uiValues));
        setListDayOfWeekSelect(uiValues);
        setValue('selected_week_day', uiValues);
    };
    return (
        <Box>
            <Box style={{ display: 'flex' }} className={isProject ? classes.disabled : ''}>
                {
                    showTitleOrCheckBox ?
                        hasInitValue && dataInit && !dataInit?.type_init ? t('cong_viec_dinh_ky') : <FormControlLabel
                            className={classes.checkedCustom}
                            onClick={(e) => !isProject ? handleChangeFrequence(e) : false}
                            checked={isOpenFrequense}
                            defaultChecked={hasInitValue}
                            name='isFrequency'
                            control={isProject ? <Checkbox disabled
                            /> : <Checkbox
                            />}
                            label={t('tao_cong_viec_dinh_ky')}

                        />
                        : <></>
                }
            </Box>

            <Collapse in={isOpenFrequense} timeout={800} >
                <Box className={classes.boxFirst}>
                    <Grid item container style={{ borderRadius: 16, background: '#FFFF', padding: showTitleOrCheckBox ? 10 : 0 }}>
                        <Grid md={typeFrequence?.value == 'day' ? 12 : 6} xs={12}>
                            <Box style={{ padding: showTitleOrCheckBox ? 6 : 0 }}>
                                <SelectFieldDefault
                                    name={'frequency'}
                                    label={t('tan_suat')}
                                    require
                                    control={control}
                                    placeholder={t('tan_suat')}
                                    dataOption={listOptionAction || []}
                                    handleChange={handleChangeTypeFrequence
                                    }
                                    // defaultValue={listOptionAction[0]}
                                    isDisable={isDisable}
                                    error={_.get(errors, 'frequency', '')}
                                    isNoLabel={false}
                                    styles={{
                                        control: (base, state) => ({
                                            ...base,
                                            marginTop: 12,
                                            borderRadius: 8,
                                            minHeight: 40,
                                            boxShadow: 'none'
                                        }),
                                        singleValue: (base) => ({
                                            ...base,
                                            fontSize: '14px',
                                            fontWeight: '400',
                                            color: '#333333',
                                        }),
                                    }}
                                />
                            </Box>
                        </Grid>
                        {
                            (typeFrequence?.value === 'month' || typeFrequence?.value === 'week') &&
                            <Grid md={6} xs={12}>
                                <Box style={{
                                    padding: showTitleOrCheckBox ?
                                        typeFrequence?.value === 'month' ? 6
                                            : 0
                                        : '0 0 6px 6px'
                                }}>
                                    {
                                        typeFrequence?.value === 'month' &&
                                        <SelectFieldDefault
                                            name={'typeDateStart'}
                                            label={t('ngay')}
                                            require
                                            control={control}
                                            placeholder={t('chon_ngay')}
                                            dataOption={listOptionSelectDay || []}
                                            handleChange={handleChangeTypeDateStart
                                            }
                                            error={_.get(errors, 'typeDateStart', '')}
                                            defaultValue={listOptionSelectDay[0]}
                                            isDisable={isDisable}
                                            styles={{
                                                control: (base, state) => ({
                                                    ...base,
                                                    marginTop: 12,
                                                    borderRadius: 8,
                                                    minHeight: 40
                                                }),
                                            }}
                                        />
                                    }

                                    {
                                        typeFrequence?.value === 'week' &&
                                        <Grid md={12} xs={12}>
                                            <Box style={{ padding: showTitleOrCheckBox ? 6 : 0 }}>
                                                <Box display="flex">
                                                    <Typography className={classes.titleVertical}>
                                                        Chọn ngày trong tuần
                                                    </Typography>
                                                    <Typography className={classes.required}> &nbsp;*</Typography>
                                                </Box>
                                                <SelectFieldSearch
                                                    isMulti
                                                    name='selected_week_day'
                                                    error={_.get(errors, 'selected_week_day', '')}
                                                    control={control}
                                                    placeholder={'Chọn thứ'}
                                                    value={selectedWeekOptions}
                                                    setValue={handleChangeWeekDays}
                                                    dataOption={weekOptions}
                                                    labelMarginBottom={12}
                                                    isClearable={false}
                                                />
                                            </Box>
                                        </Grid>
                                    }
                                </Box>
                            </Grid>
                        }


                        {
                            typeFrequence?.value === 'month' &&
                            <Grid item container style={{
                                borderRadius: 16, background: '#FFFF',
                                padding: showTitleOrCheckBox ? 10 : 0,
                            }}>
                                <Grid md={typeDateStart == 'calender' ? 6 : 12}
                                    xs={12}
                                    style={{ padding: showTitleOrCheckBox ? 6 : '12px 6px 0 0' }}>
                                    <Box display="flex">
                                        <Typography
                                            className={classes.titleVertical}
                                        >{t('thang')}</Typography>
                                        <Typography className={classes.required}> &nbsp;*</Typography>
                                    </Box>
                                    <Box>
                                        <SelectFieldSearch
                                            isMulti
                                            name='selected_month'
                                            error={_.get(errors, 'selected_month', '')}
                                            control={control}
                                            placeholder={t('tat_ca')}
                                            value={selectedMonthsOptions}
                                            setValue={handleChangeMonths}
                                            dataOption={months}
                                            labelMarginBottom={12}
                                            isClearable={false}
                                        />
                                    </Box>
                                    {/* {errors?.selected_month && (
                                        <span style={{ color: 'red' }}>
                                            {errors.selected_month?.message}
                                        </span>
                                    )} */}
                                </Grid>
                                {
                                    typeDateStart == 'calender' &&
                                    <Grid md={6} xs={12}>
                                        <Box style={{ padding: showTitleOrCheckBox ? 6 : '12px 0 0 6px' }}>
                                            <Box display="flex" style={{
                                                gap: showTitleOrCheckBox ? 0 : 12
                                            }}>
                                                <Typography
                                                    className={classes.titleVertical}
                                                >{t('ngay')}</Typography>
                                                <Typography className={classes.required}> &nbsp;*</Typography>
                                            </Box>
                                            <SelectFieldSearch
                                                name='selected_day_in_month'
                                                isMulti
                                                error={_.get(errors, 'selected_day_in_month', '')}
                                                control={control}
                                                placeholder={t('chon_ngay')}
                                                value={selectedDayOptions}
                                                setValue={handleChangeSelectedDay}
                                                dataOption={dayOptions}
                                                labelMarginBottom={12}
                                                isClearable={false}
                                            />
                                        </Box>
                                    </Grid>
                                }
                            </Grid>
                        }
                        <Grid md={6} xs={12}>
                            <Box style={{ padding: showTitleOrCheckBox ? 6 : '12px 6px 0 0' }}>
                                <DatePickerHelper
                                    require
                                    requireSignal
                                    label={t('hieu_luc_tu')}
                                    placeholder='dd/mm/yyyy'
                                    title={t('hieu_luc_tu')}
                                    control={control}
                                    name='start_date'
                                    error={_.get(errors, 'start_date', '')}
                                    customPosition='top'
                                    minDate={new Date()}
                                    FormatDateConfig="DD/MM/YYYY"
                                    isNoLabel={false}
                                    isTitleNotMarginBot={true}
                                    defaultValue={getValues().start_date ?? ''}
                                    handleChangeDate={(e) => handleChangeStartDate(e)}
                                    disabled={isDisable}
                                    maxDate={maxDate}
                                    isShowIcon={true}
                                    styleTitle={{ marginBottom: 12 }}
                                    textFieldStyle={{ minHeight: 40, padding: '7px 0 7px 15px' }}
                                />
                            </Box>
                        </Grid>

                        <Grid md={6} xs={12}>
                            <Box style={{ padding: showTitleOrCheckBox ? 6 : '12px 0 0 6px' }}>
                                <DatePickerHelper
                                    id="end_date"
                                    require
                                    requireSignal
                                    isNoLabel={false}
                                    label={t('hieu_luc_den')}
                                    placeholder='dd/mm/yyyy'
                                    title={t('hieu_luc_den')}
                                    control={control}
                                    name='end_date'
                                    error={_.get(errors, 'end_date', '')}
                                    defaultValue={getValues('end_date')}
                                    handleChangeDate={(e) => handleChangeEndDate(e)}
                                    disabled={isDisable}
                                    customPosition='top'
                                    minDate={minDate ? minDate : new Date()}
                                    FormatDateConfig="DD/MM/YYYY"
                                    isTitleNotMarginBot={true}
                                    isShowIcon={true}
                                    styleTitle={{ marginBottom: 12 }}
                                    textFieldStyle={{ minHeight: 40, padding: '7px 0 7px 15px' }}
                                />
                            </Box>
                        </Grid>

                    </Grid>
                </Box>
            </Collapse>
        </Box>
    );
}

export default WorkRepeat;