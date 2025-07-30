import React, { useEffect, useState } from 'react'
import { Typography, Grid, Box, Button, FormHelperText } from '@material-ui/core';
import DialogComponent from '@helpers/DialogComponent';
import TextFieldDefault from "@commons/TextFieldDefault";
import { colors } from '@constants/colors';
import SelectFieldSearch from "@commons/SelectFieldSearch";
import { yupResolver } from '@hookform/resolvers/yup';
import { useForm } from 'react-hook-form';
import { getListCodeApi } from '@services/apis/assignCode';
import { getUserInfoAruze } from '@commons/storage';

function EmployeeChange(props) {
    const {handleUpdate,onCloseDialog,openEmployee,classes , dataOption, error, handleChooseOptions, employee , 
        assignCodePopUp, setAssignCodePopUp, setEmployee} = props;
    const {
        formState: { errors },
        handleSubmit,
        control,
    } = useForm({
        resolver: yupResolver({}),
    });
    const userInfo = getUserInfoAruze();
    const [isSearch, setIsSearch] = useState(false);
    const [valueTextSearchAssignCode,setValueTextSearchAssignCode] = useState('');
    const [listDataSearchAssignCode,setListDataSearchAssignCode] = useState([]);

    useEffect(() => {
        const timeOutId = setTimeout(() => {
            if(valueTextSearchAssignCode) setIsSearch(true);
            else setIsSearch(false);
            if (valueTextSearchAssignCode) {
                const payload = {
                    login: userInfo?.login,
                    filter_condition: { 
                      keyword: valueTextSearchAssignCode
                     },
                    limit: 20,
                    page: 1,
                };
                getListCodeApi(payload)
                .then((response)=>{
                const { status, data } = response;
                    if (status === 200 && _.isEmpty(data.error)) {
                        const listAssignCode = data?.result;
                        setListDataSearchAssignCode(listAssignCode?.DATA);
                    }
                })
                .catch(err => {
                console.error(err)
                })
                .finally(()=>{
                })
            }
        }, 1000);
        return () => clearTimeout(timeOutId);
    }, [valueTextSearchAssignCode]);

    const listConvertAssignCode = dataOption && dataOption?.length > 0 ? dataOption.map(item => {
        return {
            id: item?.id,
            value: item?.id,
            label: `[${item.code}] - ${item?.employee?.name}`,
            employee: item?.employee
        }
    }) : []
    const listConvertAssignCodeSearch = listDataSearchAssignCode && listDataSearchAssignCode?.length > 0 ? listDataSearchAssignCode.map(item => {
        return {
            id: item?.id,
            value: item?.id,
            label: `[${item.code}] - ${item?.employee?.name}`,
            employee: item?.employee
        }
    }) : []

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
        onCloseDialog={()=>{onCloseDialog()}}
        dialogTitle="Cập nhật nhân sự"
        actionBottom={false}
        >
            <Grid item container spacing={1} className={classes.boxChangeEmployee} >
                <Grid md={12} xs={12} item>
                    <Box className={classes?.boxSearch} style={{flexDirection:'column'}}>
                        <SelectFieldSearch
                            name={'assignment_code_employee'}
                            placeholder="Mã giao việc"
                            label="Mã giao việc"
                            control={control}
                            error={error}
                            dataOption={isSearch ? listConvertAssignCodeSearch : listConvertAssignCode}
                            value={assignCodePopUp}
                            setValue={setAssignCodePopUp}
                            isClearable={true}
                            handleChange={(event) =>
                                handleChooseOptions('assignment_code_employee', event)
                            }
                            require
                            onChangeSearch={value => setValueTextSearchAssignCode(value?.inputValue || '')}
                        />
                        {!assignCodePopUp &&
                            <FormHelperText style={styles.textErrorForm}>
                                {error}
                            </FormHelperText>
                        }
                    </Box>
                    <Box style={{marginTop:10}}>
                        <TextFieldDefault
                            isNoLabel={false}
                            title="Tên nhân viên"
                            placeholder="Tên nhân viên"
                            control={control}
                            name="name_employee"
                            disabled={true}
                            value={employee?.name || ''}
                            setValue={setEmployee}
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
                            value={employee?.email || ''}
                            setValue={setEmployee}
                        />
                    </Box>
                    <Box style={{textAlign:'center'}}>
                        <Button className={classes.cancel} onClick={()=>{onCloseDialog()}}>
                            Hủy bỏ
                        </Button>
                        <Button
                            className={classes.submitActionBottom}
                            onClick={handleUpdate}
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
 