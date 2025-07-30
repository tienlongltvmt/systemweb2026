import React, { useEffect, useState } from 'react'
import { Typography, Grid, Box, Button, FormHelperText } from '@material-ui/core';
import DialogComponent from '@helpers/DialogComponent';
import SelectFieldDefaultHasValue from '@helpers/SelectFieldDefault/selectFieldDefaultHasValue';
import { TextFieldDefault } from '@helpers/';
import {getListCodeApi} from '../../../../services/apis/assignCode'
import { getTokenAzure,getUserInfoAruze } from '@commons/storage';
import { colors } from '@constants/colors';
import * as mappingAction from '@services/actions/mapping';
import { useDispatch, useSelector } from 'react-redux';

function EmployeeChange(props) {
    const {handleUpdateEmployee,onCloseDialog,openEmployee, classes, dataOption, control, getValues, setValue, selected} = props;
    const userInfo = getUserInfoAruze();
    const [employee, setEmployee] = useState({});
    const [assignCode,setAssignCode] = useState(null);
    const [error,setError] = useState('');
    const dispatch = useDispatch();

    const handleChooseOptions = async (key,value) => {
        if (value) {
            setError('')
        }
        setAssignCode(value?.id);
        if (value !== null) {     
            const payload = {
                login: userInfo?.login,
                filter_condition: {
                    keyword: value?.value
                }
            }
            let data = await getListCodeApi(payload);
            setEmployee(data.data.result.DATA[0]?.employee);
        }else {
            setEmployee({});
        }
    }

    useEffect(()=>{
        setValue('name_employee', employee?.name);
        setValue('email', employee?.email);
    },[employee])

    // useEffect(()=>{
    //     if (openEmployee) {
    //         setEmployee({});
    //         setAssignCode(null);
    //         setError('');
    //     }
    // },[openEmployee])

    const handleUpdate = ()=>{
        if (!assignCode) {
            setError('Chọn mã giao việc')
            return;
        }
        const payload = {
            login: userInfo?.login,
            data:{
                ids: selected,
                assignment_code_id: assignCode,
            }
        }
        dispatch(mappingAction.updateActiveMapping(payload));
        setValue('assignment_code','')
        setError('');
        // let data = await updateActiveMapping(payload);
        // console.log(data,'selected');
    }

    const styles = {
        textErrorForm: {
            fontStyle: 'italic',
            color: colors.pink,
            fontSize: 12,
            marginTop: 0,
        },
        titleVertical:{
            color: '#000000',
            fontWeight: 500,
            fontSize: 14,
        },
        required: {
            color: '#F64E60',
        }
    }

    return (
        <DialogComponent
        className={classes.Modal}
        openDialog={openEmployee}
        handleSubmit={()=>{}}
        onCloseDialog={()=>{
            setEmployee({});
            setAssignCode(null);
            setError('');
            setValue('assignment_code','')
            onCloseDialog()
        }}
        dialogTitle="Cập nhật nhân sự"
        actionBottom={false}
        >
            <Grid item container spacing={1} className={classes.boxChangeEmployee} >
                <Grid md={12} xs={12} item>
                    <Box className={classes?.boxSearch} style={{flexDirection:'column'}}>
                        <Box display="flex">
                            <Typography
                                style={styles.titleVertical}
                            >Mã giao việc</Typography>
                            <Typography style={styles.required}> &nbsp;*</Typography>
                        </Box>
                        <SelectFieldDefaultHasValue
                            name={'assignment_code'}
                            label="Mã giao việc"
                            control={control}
                            placeholder="Mã giao việc"
                            dataOption={dataOption}
                            require
                            handleChange={(event) =>
                                handleChooseOptions('assignment_code', event)
                            }
                            value={getValues('assignment_code')}
                            error={error}
                            isNoLabel={true}
                            customRequired={true}
                        />
                            {!assignCode &&
                                <FormHelperText style={styles.textErrorForm}>
                                    {error}
                                </FormHelperText>
                            }
                    </Box>
                    <Box style={{marginTop:40}}>
                        <TextFieldDefault
                            isNoLabel={false}
                            title="Tên nhân viên"
                            placeholder="Tên nhân viên"
                            control={control}
                            name="name_employee"
                            disabled={true}
                            defaultValue={employee?.name}
                            value={employee?.name}
                            // error={_.get(errors, 'name_request', '')}
                            // require
                            // requireSignal
                            // isCountLength={true}
                            // maxLength={100}
                            // handleOnChange={handleOnChange}
                            // disabled={!isDisabled && id}
                        />
                    </Box>
                    <Box style={{marginTop:10}}>
                        <TextFieldDefault
                            isNoLabel={false}
                            title="Email"
                            placeholder="Email"
                            control={control}
                            name="email"
                            disabled={true}
                            defaultValue={employee?.email}
                            // error={_.get(errors, 'name_request', '')}
                            // require
                            // requireSignal
                            // isCountLength={true}
                            // maxLength={100}
                            // handleOnChange={handleOnChange}
                            // disabled={!isDisabled && id}
                        />
                    </Box>
                    <Box style={{textAlign:'center'}}>
                        <Button className={classes.cancel} onClick={()=>{
                            setEmployee({});
                            setAssignCode(null);
                            setValue('assignment_code','')
                            setError('');
                            onCloseDialog()
                        }}>
                            Hủy bỏ
                        </Button>
                        <Button
                            className={classes.submitActionBottom}
                            onClick={handleUpdate}
                            // onClick={submitFile}
                            // disabled={!assignCode}
                        >
                            Lưu
                        </Button>
                    </Box>
                </Grid>
            </Grid>
        </DialogComponent>
    )
}

export default EmployeeChange
{/* <CreateButton /> */}
 