import React, { useEffect, useState } from "react";
import {Button, Typography} from '@material-ui/core';
import {colors} from '@constants/colors';
import ReAssignButton from "@helpers/GroupButton/ReAssignButton";
import DialogActionComponent from '@helpers/DialogActionComponent';
import { toastSuccess,toastFail} from '@commons/utils';
import { getTokenAzure,getUserInfoAruze } from '@commons/storage';
import DialogHandle from "../NewCreateProFileComponentNew/DialogHandle";
import ReassignDialogComponent from "../NewCreateProFileComponentNew/DialogHandle/ReassignDialogComponent";

const styles = {
    buttonAdd: {
        width: 120,
        height:32,
        backgroundColor: colors?.lightYellow,
        padding: 0, paddingLeft: 4,
        borderRadius:5,
        alignItems: 'center',
        justifyContent:'center'
    },
    titleStyles: {
        fontSize: 14, fontWeight: '500',
        color: colors?.white,
        padding:0
    },
    
};

const ReAssigned = (props) => {
    const {isShowList,setIsShowList, selected, setCheckView, setSelected} = props;
    const [openEdit, setOpenEdit] = useState(false);
    const userId = getUserInfoAruze().id;

    const handleCloseReAssignButton = () => {
        setOpenEdit(false);
    };
    let checkResult = [];
    let childTask = [];

    const checkStatusWork = (selectedArr) => {
        selectedArr.forEach(item => {
            if (item?.children?.length) {
                childTask.push(item)
            }else if (item?.started) {
                if (userId == item?.user_id) {
                    return true;
                }
                return true
            }else if(!item?.waiting_done && !item?.refuse_done && !item?.closed && !item?.flag_active && !item?.flag_reject && !item?.flag_cancel) {
                return true
            }else {
                checkResult.push(item)
            }
        });
        return {checkResult, childTask};
    }

    useEffect(()=>{
        checkStatusWork(selected)
    },[selected])
    
    const showTaskCodeError = (errorList) => {
        return errorList.map(e=>e.name).toString();
    }

    const handleClickReAssigned = () => {
        if (isShowList !== 'flat') {
            setIsShowList('flat')
            setCheckView('flat')
            return;
        } 
        if (!selected.length || childTask.length || checkResult.length) {
            if (!selected.length){
                toastFail('Vui lòng chọn ít nhất một công việc để phân công lại!');
            }
            if(childTask.length){
                toastFail(`Công việc ${showTaskCodeError(childTask)} không được phân công lại`);
            }
            if(checkResult.length){
                toastFail(`Công việc ${showTaskCodeError(checkResult)} không thuộc trạng thái được phân công lại`);
            } 
            return;
        }else {
            setOpenEdit(!openEdit);
        }
    }
    const ids = selected && selected?.length > 0 ? selected.map(i=>i.id) : []
    return (
        <>
            <ReAssignButton
                title="Phân công lại"
                styleProps={{ height: 32, marginLeft:15, padding:'6px 0!important', paddingTop:'6px!important' }}
                onClick={handleClickReAssigned}
            />
            <ReassignDialogComponent
                typeDialog={'action_reassign'}
                openDialog={openEdit}
                closeDialog={handleCloseReAssignButton}
                id={ids}
                setSelected={setSelected}
                dataNew={selected}
            />
        </>
    )
}

export default ReAssigned;