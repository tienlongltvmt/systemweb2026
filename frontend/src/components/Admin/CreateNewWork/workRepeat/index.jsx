// fix bug fe by van dao 04/04/2020;
import borderCheckBox from '@assets/icon/borderCheckBox.svg';
import iconChecked from '@assets/icon/iconChecked.svg';
import { convertDateToShow } from '@constants/shared';
import { DatePickerHelper } from '@helpers/';
import SelectFieldDefault from '@helpers/SelectFieldDefault';
import { Box, Checkbox, Collapse, FormControlLabel, Grid, Typography } from '@material-ui/core';
import moment from 'moment';
import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useLocation } from 'react-router';
import useStyles from '../styles';

const listOptionAction = [
    {
        value: 'day',
        label: 'hang_ngay',
    },
    {
        value: 'week',
        label: 'hang_tuan',
    },
    {
        value: 'month',
        label: 'hang_thang',
    },
];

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
    if(i < 12){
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
    isProject
}) {
    // use location get type on state
    const {t} = useTranslation();
    const location = useLocation();
    const { state } = location
    useEffect(()=>{
        if(_.isEmpty(state)) return
        if(state?.type === 'schedule' ){
            setIsCreateFrequence(true);
            setValue('isFrequency',true);
        }
    },[state])
    //
    const [isOpenFrequense, setIsOpenFrequense] = useState(hasInitValue);
    const [listDayOfWeekSelect, setListDayOfWeekSelect] = useState([]);
    const [listMonthSelect, setListMothSelect] = useState([]);
    const [typeFrequence, setTypeFreqence] = useState();
    const [typeDateStart, setTypeDateStart] = useState();
    const [listDaySelectInMonth, setListDaySelectInMonth] = useState([]);
    const [minDate,setMinDate] = useState(null);
    const [maxDate,setMaxDate] = useState(null);
    const classes = useStyles();
    useEffect(()=>{
        if (hasInitValue && state?.type === 'schedule'  ) {
            setIsOpenFrequense(true);  
        }
    },[hasInitValue,state])
    const handleChangeFrequence = (e) => {
        setValue('isFrequency', !isOpenFrequense);
        setIsOpenFrequense(!isOpenFrequense);
        setIsCreateFrequence(!isCreateFrequence);
    };

    const handleSelectDayOfWeek = (e, nameOfDay) => {
        const isChecked = e.target.checked;
        if(!isDisable){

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
        if(!isDisable){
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
    }, [])
    useEffect(() => {
        if(hasInitValue && dataInit){
            if(dataInit.selected_week_day?.length > 0){
                setListDayOfWeekSelect(dataInit.selected_week_day);
                setValue('selected_week_day', dataInit.selected_week_day);
            } else {
                setListDayOfWeekSelect([]);
            }
            if(dataInit.selected_month?.length > 0){
                setListMothSelect(dataInit.selected_month);
                setValue('selected_month', dataInit.selected_month);

            } else {
                setListMothSelect([]);
            }
            if(dataInit.selected_day_in_month?.length > 0){
                setListDaySelectInMonth(dataInit.selected_day_in_month)
                setValue('selected_day_in_month', dataInit.selected_day_in_month);
                setValue('typeDateStart', listOptionSelectDay[0]);
                setTypeDateStart(listOptionSelectDay[0].value);

            } else {
                setListDaySelectInMonth([]);
            }
            if(dataInit.last_working_day_of_month){
                setValue('typeDateStart', listOptionSelectDay[2]);
                setTypeDateStart(listOptionSelectDay[2].value);

            } else if(dataInit.last_month_day){
                setValue('typeDateStart', listOptionSelectDay[1]);
                setTypeDateStart(listOptionSelectDay[1].value);
        
            } else {
                setValue('typeDateStart', listOptionSelectDay[0]);
            }
            if(dataInit.is_daily){
                setTypeFreqence(listOptionAction[0]);
                setValue('frequency', listOptionAction[0]);
              } else {
                  const type = listOptionAction.find(item => item.value === dataInit.type);
                  setTypeFreqence(type);
                  setValue('frequency', type);
              }
            setValue('start_date',convertDateToShow(dataInit.start_date));
            setValue('end_date', dataInit.end_date ? moment(dataInit.end_date).format('DD/MM/YYYY') : false);

        } 
    }, [ dataInit, hasInitValue,listOptionSelectDay]);

    useEffect(() => {
        if(typeFrequence && !dataInit?.type){
            setValue('frequency', typeFrequence);
        } 
        if (currentDate && !dataInit?.start_date) {
            setValue('start_date', moment(Date.now()).format('DD/MM/YYYY'));
        }
    }, [currentDate, typeFrequence])

    useEffect(() => {
        setListMothSelect(months.map(item => item.value));
    }, [])
    useEffect(() => {
        setValue('selected_month', listMonthSelect);
    }, [listMonthSelect])

    const handleChangeStartDate = (date) => {
        const dateCreate = moment(date).format('DD/MM/YYYY');
        setValue('start_date', dateCreate)
        setMinDate(date)
    }
    const handleChangeEndDate = (date) => {
        const dateCreate = moment(date).format('DD/MM/YYYY');
        setValue('end_date', dateCreate)
        setMaxDate(date)
    }

    const handleChangeTypeDateStart = (type) => {
        setTypeDateStart(type.value);
        if (type.value === listOptionSelectDay[0].value) {
            setValue('selected_day_in_month', listDaySelectInMonth);
            setValue('last_working_day_of_month', false);
        } else {
            setValue('selected_day_in_month', []);
            setValue('last_working_day_of_month', true);
        }
    }

    const handleSelectDayInMonth = (day) => {
        if(!isDisable){
            if (listDaySelectInMonth.includes(day.value)) {
                let listDayNew = listDaySelectInMonth.filter(item => item !== day.value);
                setListDaySelectInMonth(listDayNew)
                setValue('selected_day_in_month', listDayNew);
            } else {
                setListDaySelectInMonth([...listDaySelectInMonth, day.value]);
                setValue('selected_day_in_month', [...listDaySelectInMonth, day.value]);
            }
        }
    }
    return (
        <Box>
            <Box style={{ display: 'flex' }} className={isProject ? classes.disabled : ''}>
                {hasInitValue && dataInit && !dataInit?.type_init ? t('cong_viec_dinh_ky') : <FormControlLabel
                    className={classes.checkedCustom}
                    onClick={(e) => !isProject ? handleChangeFrequence(e) : false}
                    checked={isOpenFrequense}
                    defaultChecked={hasInitValue}
                    name='isFrequency'
                    control={isProject ? <Checkbox disabled
                    />:<Checkbox
                        icon={<img src={borderCheckBox} alt='' />}
                        checkedIcon={<img src={iconChecked} alt='' />} />}
                    label={t('tao_cong_viec_dinh_ky')}
                 
                />}
            </Box>
            <Collapse in={isOpenFrequense} timeout={800} >
                <Box className={classes.boxFirst}>
                    <Grid item container style={{ borderRadius: 16, background: '#FFFF', padding: 10 }}>
                        <Grid md={12} xs={12}>
                            <Box style={{ padding: 6 }}>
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
                                            minHeight: 40
                                        }),
                                    }}
                                />
                            </Box>
                        </Grid>

                        <Grid md={6} xs={12}>
                            <Box style={{ padding: 6 }}>
                                <DatePickerHelper
                                    require
                                    requireSignal
                                    label={t('hieu_luc_tu')}
                                    placeholder={t('hieu_luc_tu')}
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
                            <Box style={{ padding: 6 }}>
                                <DatePickerHelper
                                    id="end_date"
                                    require
                                    requireSignal
                                    isNoLabel={false}
                                    label={t('hieu_luc_den')}
                                    placeholder={t('hieu_luc_den')}
                                    title={t('hieu_luc_den')}
                                    control={control}
                                    name='end_date'
                                    error={_.get(errors, 'end_date', '')}
                                    defaultValue={getValues('end_date')}
                                    handleChangeDate={(e) => handleChangeEndDate(e)}
                                    disabled={isDisable}
                                    customPosition='top'
                                    minDate={minDate ? minDate: new Date()}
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
                <Collapse in={typeFrequence?.value === 'week'} timeout={800} >
                    <Grid item container style={{ borderRadius: 16, background: '#FFFF', padding: 10, marginTop: 12 }}>
                        <Box>
                            <FormControlLabel
                                className={classes.checkedCustom}
                                onClick={(e) => handleSelectDayOfWeek(e, 'all')}
                                checked={listDayOfWeekSelect.length === dayOfWeek.length}
                                name='isAllWeek'
                                control={<Checkbox
                                    icon={<img src={borderCheckBox} alt='' />}
                                    checkedIcon={<img src={iconChecked} alt='' />} />}
                                label={t('tat_ca_cac_ngay_trong_tuan')}
                            />
                        </Box>

                        <Box style={{ display: 'flex', gap: '2rem' }}>
                            {dayOfWeek.map(item => {
                                return <FormControlLabel
                                    className={classes.checkedCustom}
                                    onClick={(e) => handleSelectDayOfWeek(e, item.value)}
                                    checked={listDayOfWeekSelect.includes(item.value)}
                                    name='selected_week_day'
                                    control={<Checkbox
                                        icon={<img src={borderCheckBox} alt='' />}
                                        checkedIcon={<img src={iconChecked} alt='' />} />}
                                    label={t(item.label)}
                                />;
                            })}
                        </Box>
                        {errors?.isAllWeek && <span style={{ color: 'red' }}>{errors.isAllWeek?.message}</span>}
                    </Grid>
                </Collapse>
                <Collapse in={typeFrequence?.value === 'month'} timeout={800} >
                    <Grid item container style={{ borderRadius: 16, background: '#FFFF', padding: 10, marginTop: 12 }}>
                        <Grid md={6} xs={12} style={{ paddingTop: 8 }}>
                            <Box display="flex">
                                <Typography
                                    className={classes.titleVertical}
                                >{t('thang')}</Typography>
                                <Typography className={classes.required}> &nbsp;*</Typography>
                            </Box>
                            <Box>
                                <FormControlLabel
                                    className={classes.checkedCustom}
                                    onClick={(e) => handleSelectMonth(e, 'all')}
                                    checked={listMonthSelect.length === months.length}
                                    name='isAllMonth'
                                    control={<Checkbox
                                        icon={<img src={borderCheckBox} alt='' />}
                                        checkedIcon={<img src={iconChecked} alt='' />} />}
                                    label={t('tat_ca')}
                                />
                            </Box>
                            <Grid item container>
                                {months.map(item => {
                                    return <Grid md={3} xs={6}>
                                        <FormControlLabel
                                            className={classes.checkedCustom}
                                            onClick={(e) => handleSelectMonth(e, item.value)}
                                            checked={listMonthSelect.includes(item.value)}
                                            name='selected_month'
                                            control={<Checkbox
                                                icon={<img src={borderCheckBox} alt='' />}
                                                checkedIcon={<img src={iconChecked} alt='' />} />}
                                            label={item.label}
                                        />
                                    </Grid>;
                                })
                                }
                            </Grid>
                            {errors?.selected_month && <span style={{ color: 'red' }}>{errors.selected_month?.message}</span>}
                        </Grid>
                        <Grid md={6} xs={12}>
                            <Box style={{ padding: 6 }}>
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
                                />
                            </Box>
                            <Collapse in={typeDateStart === listOptionSelectDay[0].value} timeout={800} >
                                <div className={classes.groupSelectDay}>

                                    {dayInMonth.map(item => {
                                        return <Box className={listDaySelectInMonth?.includes(item.value) ?
                                            classes.boxSelectDayActive : classes.boxSelectDay}
                                            onClick={() => handleSelectDayInMonth(item)}>
                                            {item.value}
                                        </Box>
                                    })}
                                </div>
                            </Collapse>

                        </Grid>
                    </Grid>
                </Collapse>
            </Collapse>
        </Box>
    );
}

export default WorkRepeat;