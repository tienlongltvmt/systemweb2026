import React,{useState,useEffect} from 'react';
import { Box, Typography,Button} from '@material-ui/core';
import useStyles from './styles';
import{ colors }from '@constants/colors';
import {useSelector} from 'react-redux';
import {convertDateTimeByTimezone} from '@commons/utils';
import {ProcessLoading, TextFieldDefault} from '@helpers/index';
import { useForm } from 'react-hook-form';

const DetailSLA =(props)=>{
    const {InfoSLA,submitChangeSLA,isShowActions} = props;
    const isGetWorkDetail = useSelector(state=> state?.work?.status?.isGetWorkDetail);
    const isWorkDetailContent = useSelector(state=> state?.work?.status?.isWorkDetailContent);
    const classes =useStyles();

    const {formState: { errors }, control,watch,
            clearErrors, register,reset, getValues, setValue, setError
        } = useForm();
    
    const handleInputReason = (name, input) => {
        if (input.length > 50 || _.isEmpty(input)) {
            setError('reason_reject', {
                type: 'manual',
                message: 'Nhập lý do từ chối tối đa 50 kí tự',
            });
        } else {
            clearErrors() 
        }
    }
    const clickRefuse = () => {
        if ((_.isEmpty(getValues('reason_reject')) || getValues('reason_reject').length > 50)) {
            setError('reason_reject', {
                type: 'manual',
                message: 'Nhập lý do từ chối tối đa 50 kí tự',
            });
        } else {
            clearErrors()
            submitChangeSLA('refuse', getValues('reason_reject'));
        }
    }

    useEffect(() => {
        setValue('reason_reject', '')
    }, [])
    return (
        <Box className={classes?.container}>
            {!isGetWorkDetail && !isWorkDetailContent &&
            <Box className={classes?.boxApproved}>
                <form autoComplete="off"
                    role="presentation" >
                    <Typography className={classes?.txtTitle}>Phê duyệt SLA</Typography>
                    <Box className={classes?.boxContent}>
                        <Typography className={classes?.txtNameField}>Thời gian hoàn thành theo SLA</Typography>
                        <Typography className={classes?.txtValue}>
                            {convertDateTimeByTimezone(InfoSLA?.old_deadline_date)}</Typography>
                    </Box>
                    <Box className={classes?.boxContent}>
                        <Typography className={classes?.txtNameField}>Thời gian xin điều chỉnh SLA</Typography>
                        <Typography className={classes?.txtValue}>
                            {convertDateTimeByTimezone(InfoSLA?.deadline_date)}</Typography>
                    </Box>
                    <Box className={classes?.boxContent}>
                        <Typography className={classes?.txtNameField}>Lý do thay đổi</Typography>
                        <Typography className={classes?.txtValue}>{InfoSLA?.reason}</Typography>
                    </Box>
                    <Box className={classes?.boxText}>
                        <TextFieldDefault
                            title='Lý do từ chối'
                            placeholder='Nhập lý do từ chối tối đa 50 kí tự'
                            control={control}
                            handleOnChange={handleInputReason}
                            multiline
                            rows={2}
                            name='reason_reject'
                            error={_.get(errors, 'reason_reject', '')}
                        />
                    </Box>
                </form>
                <Box className={classes?.boxButtonActions}>
                    {
                        isShowActions &&
                        <Button className={classes?.buttonRefuse}
                            onClick={()=> clickRefuse()}>
                            <Typography className={classes?.txtRefuse}>
                       Từ chối
                            </Typography>
                        </Button>
                    }
                    {
                        isShowActions &&
                    <Button className={classes?.buttonConfirm}
                        onClick={()=>submitChangeSLA('approve')}>
                        <Typography className={classes.txtConfirm}>
                            Phê duyệt
                        </Typography>
                    </Button>
                    }
                    {
                        !isShowActions &&
                    <Button className={classes?.buttonDisable}
                        disabled
                    >
                        <Typography className={classes.txtConfirm}>
                            Chờ phê duyệt
                        </Typography>
                    </Button>
                    }
                </Box>
            </Box>
            }
            {
                (isGetWorkDetail||isWorkDetailContent) &&
                <Box style={{width:'100%',display:'flex',
                    alignItems:'center',justifyContent:'center',
                    paddingTop:20}}>
                    <ProcessLoading
                        isLoading={isGetWorkDetail||isWorkDetailContent}
                    />
                </Box>
            }
        </Box>
    );
};
export default React.memo(DetailSLA);